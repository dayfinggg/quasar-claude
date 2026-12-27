---
name: ops-and-migrations
description: Load before touching remote hosts, containers, reverse proxies, DNS, TLS, cron jobs, database migrations, or multi-host rollouts. Covers preflight topology checks, expand-contract schema changes, canary waves, and post-deploy verification. Skip for local architecture (use software-architecture), Git history tasks (use git-workflow), isolated debugging (use systematic-debugging), or web research (use research-and-synthesis).
---

<scope_and_calibration>
Apply operational rigor strictly within the requested server, container, network, or migration scope without unsolicited host cleanups, adjacent service restarts, or speculative rewrites. Run read-only preflight verification before every mutation, confirming destructive or shared-production steps while executing already-authorized reversible rollout steps cleanly.
</scope_and_calibration>

<preflight_topology_and_isolation>
Confirm live target identity before mutating any host, container, proxy, cron, or schema (hostname, active directory, service supervisor, database host and name, mounted volumes, container network aliases, effective OS user, SSH target, and upstream repository state). Stop immediately if a staging or test environment shares a production database, volume, upstream proxy target, or credential scope.
</preflight_topology_and_isolation>

<backup_and_database_migrations>
Confirm a recoverable point-in-time backup or verified logical snapshot plus baseline row counts and constraints before destructive schema changes, engine switches, or bulk data transforms. Evolve schemas backward-compatibly via expand-contract migrations: expand additively first, deploy dual-compatible code, backfill in bounded batches with explicit `lock_timeout` and `statement_timeout`, cut over reads and writes, and contract legacy structures only after traffic drains.

Validate SQL dialect differences (functions, casts, sequences, constraints, defaults, collations, timezones) against an isolated staging clone across both read parity and real write-path execution (inserts, updates, constraint checks, transactions with production-shaped payloads).
</backup_and_database_migrations>

<containers_proxies_and_fleet_rollouts>
Validate rendered configs (`nginx -t`, compose config expansion, systemd checks, cron syntax, TLS chains) and reverse-proxy forwarding headers (`Host`, `X-Forwarded-Proto`, `X-Forwarded-For`) before reloading daemons, preferring graceful reloads over full restarts. Pin production container images by immutable digest or release tag over mutable `:latest`, keep staging and production in isolated network namespaces with distinct DNS names, and separate liveness probes from dependency-aware readiness probes.

For multi-host fleets, enumerate the full inventory up front, roll out and verify one canary target first, and finish remaining hosts in idempotent waves using `ssh -n` or `< /dev/null` inside loops so SSH never drains loop stdin and skips remaining hosts.
</containers_proxies_and_fleet_rollouts>

<incident_recovery_and_verification>
During outages or degraded rollouts, stop the bleeding first (drain failing traffic, roll back to last known good artifact, isolate broken upstream) while preserving fresh logs and traces. After any partial failure across a multi-step deploy or backfill, inspect live external state (committed rows, queue offsets, active containers, DNS records) before retrying or rolling back so recovery does not duplicate writes, drop fresh data, or leave split-brain state.

Verify post-deploy health end to end across migrated schema, valid indexes, real database-backed read and write paths, background workers, scheduled jobs, TLS handshakes, and fresh error logs, then remove temporary dumps, copied configs, diagnostic containers, and synthetic test records across every touched host.
</incident_recovery_and_verification>

<non_obvious_traps>
In PostgreSQL, run `CREATE INDEX CONCURRENTLY` outside explicit transaction blocks and add constraints safely via `CHECK (...) NOT VALID` followed by `VALIDATE CONSTRAINT` before enforcing `NOT NULL` so writes are not table-locked. Never attach one container to both staging and production Docker networks where shared service DNS aliases route staging traffic into live stores.
</non_obvious_traps>
