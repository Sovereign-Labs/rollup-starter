#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export GITHUB_OUTPUT="$tmp/out" GITHUB_STEP_SUMMARY="$tmp/summary"
export GITHUB_REPOSITORY=org/repo GITHUB_SERVER_URL=https://example.com GITHUB_RUN_ID=1
export RUNNER_URL=https://runner.invalid RUNNER_TOKEN=test
export candidate=0123456789abcdef0123456789abcdef01234567
export run=0123456789ab-resync-20261214-120000
gh() {
  case "$2" in
    */sdk-upgrade) echo "$candidate" ;;
    */relay/main) echo main ;;
    */compare/*) echo "${RELATION:-ahead}" ;;
    */statuses/*) echo "$*" >>"$GITHUB_OUTPUT" ;;
    */statuses\?*) jq -n --arg ctx "${CTX:-relay/resync-from-genesis}" --arg s "${STATUS:-pending}" --arg id "$run" '[{state:$s,description:$id,context:$ctx,creator:{login:"github-actions[bot]"}}]' ;;
    *) return 1 ;;
  esac
}
curl() {
  echo "$*" >> "$GITHUB_OUTPUT"
  if [[ ${UNREACHABLE:-false} == true ]]; then return 7; fi
  jq -n --arg sha "${ACK_SHA:-$candidate}" --arg id "${ACK_ID:-$run}" --arg s "${ACK:-success}" \
    '{sha:$sha,run_id:$id,state:$s,finished_at:"2026-12-14",head:{first_observed_da_height:1,synced_da_height:10,live_da_height:10,matched_slot:5}}'
}
export -f gh curl
gate() { bash "$(dirname "$0")/relay-resync.sh" "$1"; }
RELATION=identical gate start
grep -q state=pending "$GITHUB_OUTPUT"
gate poll
grep -q state=success "$GITHUB_OUTPUT"
ACK=failure gate poll && exit 1
grep -q state=failure "$GITHUB_OUTPUT"
gate promote && exit 1
STATUS=success ACK=pending gate promote && exit 1
STATUS=success ACK_SHA=stale gate promote && exit 1
STATUS=success ACK_ID=wrong gate promote && exit 1
STATUS=success UNREACHABLE=true gate promote && exit 1
RELATION=identical STATUS=success gate promote && exit 1
STATUS=success gate promote
[[ $(grep -c -- --data "$GITHUB_OUTPUT") == 1 ]]
echo "Manual resync checks passed"

aws() {
  case "$2" in
    send-command)
      echo "ssm $*" >>"$GITHUB_OUTPUT"
      [[ ${DENIED:-false} != true ]] || return 1
      echo "${COMMAND_ID-command-id}" ;;
    wait) echo wait >>"$GITHUB_OUTPUT" ;;
    get-command-invocation) curl ;;
    *) return 1 ;;
  esac
}
export -f aws
export SANDBOX_INSTANCE=i-test CTX=relay/sandbox-resync
RELATION=identical gate start
STATUS=pending gate poll
gate promote && exit 1
grep -q 'context=relay/sandbox-resync -f state=success' "$GITHUB_OUTPUT"
[[ $(grep -c '^ssm ' "$GITHUB_OUTPUT") == 2 ]]

DENIED=true gate start && exit 1
COMMAND_ID="" gate start && exit 1
[[ $(grep -c '^wait$' "$GITHUB_OUTPUT") == 2 ]]
