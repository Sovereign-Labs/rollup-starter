//! Node discovery service that monitors cluster membership changes.
//!
//! This binary connects to a PostgreSQL database and subscribes to cluster
//! information updates, writing the current cluster state to an output file.
use std::{path::PathBuf, process::exit};

use async_trait::async_trait;
use clap::Parser;
use sov_metrics::{init_metrics_tracker, MonitoringConfig};
use sov_proxy_utils::{
    write_to_file_atomically, ClusterInfo, ClusterInfoService, ClusterUpdateNotifier,
};
use sov_shutdown::SecondaryShutdownController;
use tokio::process::Command;

struct ReloadNginx {
    nginx_binary: PathBuf,
    config_path: PathBuf,
}

impl ReloadNginx {
    async fn write_config(&self, cluster_info: &ClusterInfo) -> anyhow::Result<()> {
        let content = create_lua_backend_cache_content(cluster_info);
        write_to_file_atomically(&self.config_path, &content).await
    }

    async fn run_command(&self, args: &[&str], action: &str) -> anyhow::Result<()> {
        match Command::new(&self.nginx_binary).args(args).output().await {
            Ok(output) => {
                if output.status.success() {
                    Ok(())
                } else {
                    anyhow::bail!(
                        "Failed to {action} (exit_code={:?}, stderr={}, stdout={})",
                        output.status.code(),
                        String::from_utf8_lossy(&output.stderr),
                        String::from_utf8_lossy(&output.stdout),
                    )
                }
            }
            Err(error) => anyhow::bail!("Failed to execute nginx command for {action}: {error}"),
        }
    }

    async fn validate_config(&self) -> anyhow::Result<()> {
        self.run_command(&["-t"], "validate nginx config").await?;
        tracing::info!("Nginx configuration is valid");
        Ok(())
    }

    async fn reload(&self) -> anyhow::Result<()> {
        self.run_command(&["-s", "reload"], "reload nginx").await?;
        tracing::info!("Successfully reloaded nginx");
        Ok(())
    }
}

#[async_trait]
impl ClusterUpdateNotifier for ReloadNginx {
    async fn on_cluster_update(&mut self, _cluster_info: &ClusterInfo) -> anyhow::Result<()> {
        self.write_config(_cluster_info).await?;
        self.validate_config().await?;
        self.reload().await
    }
}

#[derive(Parser)]
#[command(name = "node-discovery")]
struct Args {
    /// PostgreSQL connection string.
    #[arg(long)]
    database_url: String,

    /// Output file path.
    #[arg(
        long,
        default_value = "/usr/local/openresty/nginx/conf/backends.generated.lua"
    )]
    output_file: String,

    /// Maximum age (in milliseconds) for cached cluster information.
    #[arg(long, default_value = "1000")]
    max_age_millis: u64,

    /// Nginx binary used for config test and reload commands (`<binary> -t` and `<binary> -s reload`).
    #[arg(long, default_value = "/usr/local/openresty/nginx/sbin/nginx")]
    nginx_binary: String,

    /// UDP port for sov-metrics telegraf exporter.
    #[arg(long, default_value_t = 8094)]
    metrics_port: u16,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let filter = tracing_subscriber::EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| tracing_subscriber::EnvFilter::new("debug,sqlx=info,hyper=info"));
    tracing_subscriber::fmt().with_env_filter(filter).init();

    let args = Args::parse();
    tracing::info!("Starting node discovery.");

    let secondary_shutdown_controller = SecondaryShutdownController::new();

    let monitoring_config = MonitoringConfig::default_on_port(args.metrics_port);
    init_metrics_tracker(&monitoring_config, &secondary_shutdown_controller);

    let max_age = std::time::Duration::from_millis(args.max_age_millis);

    // The output file is written only after a successful read of the cluster
    // state, never at startup. Until then nginx keeps whatever it loaded last:
    // the previous topology, or the deployment's stub on a fresh host. Any key
    // the stub sets (e.g. a "not synced yet" marker) therefore survives until
    // the first real update prunes it.
    let config_path = PathBuf::from(args.output_file);

    let cluster_info_service = ClusterInfoService::spawn(
        &args.database_url,
        max_age,
        Some(Box::new(ReloadNginx {
            nginx_binary: PathBuf::from(args.nginx_binary),
            config_path,
        })),
    )
    .await?;

    if let Err(err) = cluster_info_service.join().await {
        tracing::error!(?err, "Failed to join cluster info service");
        secondary_shutdown_controller.shutdown();
        exit(1);
    } else {
        secondary_shutdown_controller.shutdown();
    }

    Ok(())
}

/// Brings the shared dict in line with `want`. Old workers keep serving from
/// the dict while this runs, so wanted keys are overwritten in place first and
/// everything else is deleted afterwards: a key present before and after is
/// never missing, which a `flush_all()` followed by `set()` cannot guarantee.
/// Keys set by other writers are removed too.
const APPLY_WANT: &str = r#"local c = ngx.shared.backend_cache
for k, v in pairs(want) do c:set(k, v) end
for _, k in ipairs(c:get_keys(0)) do
  if want[k] == nil then c:delete(k) end
end"#;

/// Renders the Lua that nginx runs (`init_by_lua_file`) on every reload: the
/// backends of `cluster_info` as the `want` table, followed by [`APPLY_WANT`].
fn create_lua_backend_cache_content(cluster_info: &ClusterInfo) -> String {
    let leader = cluster_info
        .leader
        .iter()
        .map(|node| ("leader".to_owned(), node));
    let followers = cluster_info
        .followers
        .values()
        .enumerate()
        .map(|(index, node)| (format!("follower_{}", index + 1), node));

    let entries: String = leader
        .chain(followers)
        .map(|(key, node)| format!("  {key} = \"{}\",\n", node.address))
        .collect();

    format!("local want = {{\n{entries}}}\n{APPLY_WANT}")
}

#[cfg(test)]
mod tests {
    use super::{create_lua_backend_cache_content, ClusterInfo, APPLY_WANT};
    use sov_proxy_utils::{NodeInfo, OffsetDateTime};
    use std::collections::BTreeMap;

    fn node_info(node_id: &str, address: &str) -> NodeInfo {
        NodeInfo {
            node_id: node_id.to_owned(),
            address: address.parse().unwrap(),
            last_updated: OffsetDateTime::now_utc(),
        }
    }

    /// The generated `want` table, checking that [`APPLY_WANT`] follows it.
    fn want_table(cluster_info: &ClusterInfo) -> String {
        let content = create_lua_backend_cache_content(cluster_info);
        content
            .strip_suffix(APPLY_WANT)
            .unwrap_or_else(|| panic!("Missing sync logic in:\n{content}"))
            .to_owned()
    }

    #[test]
    fn test_lua_backend_cache_content_for_empty_cluster() {
        let cluster_info = ClusterInfo::default();

        assert_eq!(want_table(&cluster_info), "local want = {\n}\n");
    }

    #[test]
    fn test_lua_backend_cache_content_with_leader_only() {
        let cluster_info = ClusterInfo {
            leader: Some(node_info("leader_id", "127.0.0.1:3030")),
            followers: BTreeMap::new(),
        };

        assert_eq!(
            want_table(&cluster_info),
            "local want = {\n  leader = \"127.0.0.1:3030\",\n}\n"
        );
    }

    #[test]
    fn test_lua_backend_cache_content_orders_followers_by_node_id() {
        let mut followers = BTreeMap::new();
        followers.insert(
            "follower-b".to_owned(),
            node_info("follower-b", "127.0.0.1:3032"),
        );
        followers.insert(
            "follower-a".to_owned(),
            node_info("follower-a", "127.0.0.1:3031"),
        );

        let cluster_info = ClusterInfo {
            leader: Some(node_info("leader-1", "127.0.0.1:3030")),
            followers,
        };

        assert_eq!(
            want_table(&cluster_info),
            "local want = {\n  leader = \"127.0.0.1:3030\",\n  follower_1 = \"127.0.0.1:3031\",\n  follower_2 = \"127.0.0.1:3032\",\n}\n"
        );
    }
}
