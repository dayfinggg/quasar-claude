---
name: deploy
description: "Guides safe remote server work, zero-downtime releases, DNS/TLS cutovers, file sync, parity checks, and rollbacks across SSH, nginx, systemd, rsync, and PostgreSQL. Use when deploying code, editing remote configs, switching domains, migrating data, configuring nginx or systemd, or verifying rollouts."
---

# Deployment and server operations

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Read every row that matches the release, host, traffic, or data layer you touch.

| Task involves | Read |
| --- | --- |
| SSH multiplexing, staged edits, `mktemp -d`, `rsync`, secrets | [references/remote-ssh-rsync.md](references/remote-ssh-rsync.md) |
| Domain/DNS cutovers, TTLs, Cloudflare, ACME, ARI | [references/dns-tls-cutover.md](references/dns-tls-cutover.md) |
| `nginx` checks/upgrades, `systemd` reloads, bounded `journalctl` | [references/nginx-systemd.md](references/nginx-systemd.md) |
| Blue-green, canary, toggles, rolling, Kubernetes probes | [references/release-strategies.md](references/release-strategies.md) |
| `pg_dump`, logical replication, `pg_upgrade`, parity, rollbacks | [references/data-migration-rollback.md](references/data-migration-rollback.md) |
| Host parity inventories, log replay, user flows, bake time | [references/cutover-parity.md](references/cutover-parity.md) |

## Baseline

- Promote one immutable artifact from staging to production; never hand-patch live hosts or modify remote configs via blind replace.
- Stage config edits with `sha256sum` checks, timestamped backups, atomic rename, and native validator checks before reloading.
- Write rollback steps, trigger thresholds, and the point of no return before touching production; verify live health and bounded logs afterward.

## Related skills

Use `containers` for Dockerfiles, Compose healthchecks, and container rollouts, and `database` for schema DDL rules.
