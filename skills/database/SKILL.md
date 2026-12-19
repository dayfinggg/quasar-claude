---
name: database
description: "Guides schema design, query tuning, transactions, security, and lock-safe migrations for PostgreSQL, MySQL, MariaDB, SQLite, MongoDB, Redis, and ClickHouse. Triggers when editing tables, indexes, SQL or ORM queries, migrations, backfills, pools, roles, or RLS policies."
---

# Database

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Read the matching engine file together with every relevant topic file below.

| Task involves | Read |
| --- | --- |
| Indexes, plans, slow queries, N+1, pagination, backfills | [references/queries-indexing.md](references/queries-indexing.md) |
| Isolation, retries, deadlocks, `SKIP LOCKED`, outbox, DDL locks | [references/transactions-locking.md](references/transactions-locking.md) |
| Lock-safe DDL, expand-and-contract, ORM migrations | [references/migrations.md](references/migrations.md) |
| Roles, RLS, raw-SQL safety, TLS, backups, PITR | [references/security-operations.md](references/security-operations.md) |
| Pool sizing, PgBouncer, ORM APIs | [references/connections-orm.md](references/connections-orm.md) |
| PostgreSQL or compatible | [references/postgresql.md](references/postgresql.md) |
| MySQL or MariaDB | [references/mysql-mariadb.md](references/mysql-mariadb.md) |
| SQLite (embedded or edge) | [references/sqlite.md](references/sqlite.md) |
| MongoDB or Mongoose | [references/mongodb.md](references/mongodb.md) |
| Redis | [references/redis.md](references/redis.md) |
| ClickHouse | [references/clickhouse.md](references/clickhouse.md) |

## Baseline

- Confirm the engine and major version from lockfiles, containers, or live `SELECT version()` before writing SQL or migrations.
- Keep transactions free of network calls, parameterize values, allowlist identifiers, and use least-privilege non-owner roles over verified TLS.
- Ship breaking DDL via expand-and-contract with short `lock_timeout`, and prove query changes with real execution plans on realistic volume.

## Related skills

Use `deploy` for cross-instance data cutovers and `pg_upgrade`, and `code` for application boundaries.
