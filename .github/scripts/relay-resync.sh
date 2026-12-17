#!/usr/bin/env bash
set -euo pipefail

mode=${1:?start, poll or promote}
repo="repos/$GITHUB_REPOSITORY"
context=relay/resync-from-genesis
if [[ -n ${SANDBOX_INSTANCE:-} ]]; then
  [[ $mode == start || $mode == poll ]]
  context=relay/sandbox-resync
fi
sha=$(gh api "$repo/git/ref/heads/relay/sdk-upgrade" --jq .object.sha)
[[ $sha =~ ^[0-9a-f]{40}$ ]]
echo "sha=$sha" >> "$GITHUB_OUTPUT"
url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"

runner() {
  curl -fsS --max-time 60 -H @<(printf 'Authorization: Bearer %s\n' "$RUNNER_TOKEN") "$@"
}

publish() {
  gh api "$repo/statuses/$sha" -f context="$context" -f state="$1" \
    -f description="$2" -f target_url="$url" --silent
  echo "$sha / $2 / $1" >> "$GITHUB_STEP_SUMMARY"
}

sandbox_request() {
  local params command
  params=$(jq -cn --arg s "$sha" --arg m "${main:-$sha}" --arg r "$1" '{Candidate:[$s],Main:[$m],Request:[$r]}')
  command=$(aws ssm send-command --instance-ids "$SANDBOX_INSTANCE" --document-name RelaySandboxResync \
    --parameters "$params" --query Command.CommandId --output text) || return 1
  if [[ -z $command || $command == None ]]; then
    echo "SSM returned no command ID for $SANDBOX_INSTANCE" >&2
    return 1
  fi
  echo "Sandbox SSM command $command" >&2
  aws ssm wait command-executed --instance-id "$SANDBOX_INSTANCE" --command-id "$command" || return 1
  aws ssm get-command-invocation --instance-id "$SANDBOX_INSTANCE" --command-id "$command" --query StandardOutputContent --output text
}

latest=$(gh api "$repo/commits/$sha/statuses?per_page=100" |
  jq -c --arg ctx "$context" 'map(select(.context == $ctx))[0]')
state=$(jq -r .state <<<"$latest")
if [[ $mode == start ]]; then
  main=$(gh api "$repo/git/ref/heads/relay/main" --jq .object.sha)
  body=$(jq -n --arg s "$sha" --arg m "$main" '{sdk_upgrade_sha:$s,relay_main_sha:$m}')
  if [[ $state == success ]]; then
    publish error "Revalidation requested"
  fi
  if [[ -n ${SANDBOX_INSTANCE:-} ]]; then
    response=$(sandbox_request start)
  else
    response=$(runner "${RUNNER_URL%/}/relay-resync" -H 'Content-Type: application/json' --data "$body")
  fi
  id=$(jq -er --arg sha "$sha" 'select(.sha == $sha) | .run_id' <<<"$response")
  [[ $id =~ ^[a-f0-9]{12}-resync-[0-9]{8}-[0-9]{6}$ && $id == "${sha:0:12}"-* ]]
  publish pending "$id"
  exit 0
fi

case "$mode" in
  poll) [[ $state == pending ]] || exit 0 ;;
  promote) [[ $state == success ]] || { echo "No successful resync for $sha"; exit 1; } ;;
  *) exit 2 ;;
esac
id=$(jq -er 'select(.creator.login == "github-actions[bot]") | .description' <<<"$latest")
[[ $id =~ ^[a-f0-9]{12}-resync-[0-9]{8}-[0-9]{6}$ && $id == "${sha:0:12}"-* ]]
if [[ -n ${SANDBOX_INSTANCE:-} ]]; then
  result=$(sandbox_request "$id")
else
  result=$(runner "${RUNNER_URL%/}/relay-resync/$id")
fi
ack=$(jq -er --arg id "$id" --arg sha "$sha" '
  select(.sha == $sha and .run_id == $id) |
  select(.state != "success" or (.finished_at != null and
    ([.head.first_observed_da_height,.head.synced_da_height,.head.live_da_height,.head.matched_slot] | all(type == "number")))) |
  .state' <<<"$result")
jq -c '{sha,run_id,state,finished_at,head}' <<<"$result" >> "$GITHUB_STEP_SUMMARY"
if [[ $mode == promote ]]; then
  main=$(gh api "$repo/git/ref/heads/relay/main" --jq .object.sha)
  relation=$(gh api "$repo/compare/$main...$sha" --jq .status)
  [[ $relation == ahead ]] || { echo "Candidate must be ahead of relay/main"; exit 1; }
  [[ $ack == success ]] || { echo "Runner did not confirm $id"; exit 1; }
  exit 0
fi
case "$ack" in
  pending) ;;
  success) publish success "$id" ;;
  failure) publish failure "$id"; exit 1 ;;
  *) exit 1 ;;
esac
