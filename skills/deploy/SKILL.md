---
name: deploy
description: Guides safe remote server work, zero-downtime releases, DNS/TLS cutovers, file sync, parity checks, and rollbacks across SSH, nginx, systemd, rsync, and PostgreSQL. Use when deploying code, editing remote configs, switching domains, migrating data, configuring nginx or systemd, or verifying rollouts.
---

# Deployment and server operations

## Environment discipline and release record

Keep development, staging, and production separate with parity across backing service engines and versions. Treat production as read-only until changes pass staging and are approved for release.

Build one immutable artifact from a pinned commit, pair it with runtime config per deploy, and promote that artifact instead of rebuilding per host. Never hand-patch running code in place without tracking it in source control. Record each release with environment, commit SHA, release ID, timestamp, migration state, and verification result.

## Safe remote operations

Run remote commands non-interactively and idempotently so retries converge without hanging or duplicating side effects. Stream multi-line remote scripts over stdin with a quoted heredoc rather than nesting quotes inside `ssh` strings. Reuse connections with SSH multiplexing (`ControlMaster`/`ControlPath` in a `0700` `mktemp -d` dir) and fail fast on auth or forwarding errors.

Never run blind search-and-replace on remote configs. Capture the file's `sha256sum` first, write the full updated content to a staged sibling file on the same filesystem, inspect `diff -u`, confirm the live checksum still matches, save a timestamped `cp -p` backup, atomically rename into place, and run the native config validator before reloading.

Create remote scratch workspaces with `mktemp -d` and remove them via an `EXIT` trap. Keep secrets out of Git, container layers, CLI flags, and remote URLs; deliver them via runtime environment variables or `0600` files.

## Cutover, parity, and rollback

Before touching production, write down rollback steps, trigger thresholds, and the point of no return (router flip or symlink swap versus schema contraction, `pg_upgrade --link` after starting the new cluster, or irreversible rewrites). Capture a verified backup or WAL target before risky changes.

| Strategy | Apply when | Core guard |
| --- | --- | --- |
| Blue-green | Full cutover with instant router rollback | Decouple schema changes first; handle in-flight writes |
| Canary | Live traffic validation with bounded error budget | Run one canary at a time; split metrics by version |
| Rolling | Stateless fleets behind health-checked balancers | Enforce readiness probes and `maxUnavailable` bounds |
| Feature toggles | Decoupling code deploy from feature exposure | Retire short-lived release and ops toggles promptly |
| Expand and contract | Breaking schema or API changes | Ship across separate releases; keep DDL rules in `database` |

Before replacing or moving a live host, inventory the old system and diff by content (not presence): runtime versions, config fingerprints, identity and access, file permissions and out-of-repo state, cron and systemd timers, CSP and security headers, caches, DNS/TLS, integrations, and routes from access logs. Cut over one unit first and hold a bake time before the next. For Dockerfile hardening, Compose healthchecks, and bounded container logs, use the `containers` skill.

Verify every release before signing off: run live smoke checks (status codes, TLS chain, version marker), inspect bounded service logs from the release timestamp for new errors, and compare error rate and latency against baseline. Keep the previous release warm until checks pass.

## Reference files

| File | Read when |
| --- | --- |
| [references/remote-ssh-rsync.md](references/remote-ssh-rsync.md) | SSH multiplexing, jump hosts, staged `sha256sum` edits, `mktemp -d` cleanup, `rsync`, or server secrets |
| [references/dns-tls-cutover.md](references/dns-tls-cutover.md) | Zero-downtime domain/DNS cutovers, TTLs, Cloudflare proxy transitions, ACME/Let's Encrypt, or ARI |
| [references/nginx-systemd.md](references/nginx-systemd.md) | `nginx` validation, signals, live binary upgrades, `systemd` units/reloads, or bounded `journalctl` triage |
| [references/release-strategies.md](references/release-strategies.md) | Blue-green, canary, feature-toggle, rolling, or Kubernetes rollouts and probe pitfalls |
| [references/data-migration-rollback.md](references/data-migration-rollback.md) | `pg_dump`, `pg_restore`, logical replication, `pg_upgrade`, four-layer data parity, or rollback boundaries |
| [references/cutover-parity.md](references/cutover-parity.md) | Parity inventories (permissions, CSP, cron, caches), access-log route replay, user-flow acceptance, or bake time |
