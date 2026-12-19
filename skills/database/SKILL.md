---
name: database
description: "Guides schema design, query tuning, transactions, security, and lock-safe migrations for PostgreSQL, MySQL, MariaDB, SQLite, MongoDB, Redis, and ClickHouse. Triggers when editing tables, indexes, SQL or ORM queries, migrations, backfills, pools, roles, or RLS policies."
---

# Database

## Establish engine and version first

Confirm the engine and major version from lockfiles, container tags, migration history, or a live `SELECT version()` query before writing SQL, and stick to the project's existing migration tool and data access layer. Check official release notes when a change depends on a newer engine release.

## Core rules

- Normalize to 3NF by default and denormalize only for measured bottlenecks with an explicit sync mechanism. Enforce invariants in the database (`NOT NULL`, `CHECK`, `UNIQUE`, foreign keys with explicit `ON DELETE`, exclusion or temporal keys) with precise types (`timestamptz` or UTC `DATETIME(6)`, exact decimal or integer minor units for money, 16-byte `uuid`/`UUID`/`BINARY(16)`, PostgreSQL `jsonb`).
- Scope soft-delete uniqueness with a partial index (`WHERE deleted_at IS NULL`). Lead shared-schema multi-tenant keys and indexes with `tenant_id` and enforce row-level security.
- Index referencing FK columns where engines skip them (PostgreSQL, SQLite) and order composite B-trees as equality, range, then sort. Prove query changes with real execution plans (`EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL, `EXPLAIN ANALYZE` in MySQL) on realistic volume, rolling back explained DML.
- Eliminate N+1 with eager loading or batched `= ANY`/`IN` queries, use keyset pagination instead of `OFFSET` on large lists, and backfill in committed key-range chunks.
- Keep transactions free of network calls and slow work. Guard read-modify-write paths against lost updates (atomic `UPDATE`, `FOR UPDATE`, optimistic version, or serializable) and retry full transactions with jittered backoff on deadlocks, serialization errors, and MariaDB `ER_CHECKREAD`.
- Run production DDL via expand-and-contract across releases, set a short `lock_timeout` (`lock_wait_timeout` in MySQL) so blocked DDL fails fast, and review ORM-generated SQL before applying it.
- Parameterize values, allowlist dynamic identifiers, connect apps via a non-owner least-privilege role over `verify-full` TLS, and size pools so `instances * workers * pool_size` stays below server limits. Verify migrations forward (and rerun if idempotent) against the production engine and major version.

## Older habits and current replacements

| Older habit | Current practice | Keep old only when |
| --- | --- | --- |
| `serial`/`bigserial` in PostgreSQL | `bigint GENERATED ALWAYS AS IDENTITY` | Never for new tables |
| Random UUIDv4 primary keys | UUIDv7 (`uuidv7()` PG 18+, `UUID_v7()` MariaDB 11.7+, or app) | Creation time must stay hidden |
| `OFFSET` on large lists | Keyset pagination on a unique sort key | Small bounded lists needing page numbers |
| `VACUUM FULL` / `CLUSTER` | `REPACK (CONCURRENTLY)` (PG 19+) or `pg_repack` earlier | Offline maintenance windows |
| MD5 passwords in PostgreSQL | SCRAM-SHA-256 (MD5 deprecated in 18, warns in 19) | Never |
| `mysql_native_password` | `caching_sha2_password` (native off by default in 8.4+) | Legacy clients during migration |
| `utf8`/`utf8mb3` in MySQL/MariaDB | `utf8mb4` | Never |
| ClickHouse `ALTER TABLE ... UPDATE` | `ReplacingMergeTree`/`CollapsingMergeTree`, lightweight `DELETE`, or beta lightweight `UPDATE` | Rare large rewrites |
| SQLite rebuild for `NOT NULL`/`CHECK` | `ALTER TABLE ... ALTER COLUMN` / `ADD CONSTRAINT` (3.53+) | Older bundled SQLite |
| Redis Lua for lock release or rate limit | `DELEX key IFEQ token` (8.4+) and `INCREX` (8.8+) | Older Redis or Valkey without them |

## Reference files

Open only the file matching the topic or engine.

| File | Read when |
| --- | --- |
| [references/queries-indexing.md](references/queries-indexing.md) | Auditing indexes, reading plans, fixing slow queries or N+1, keyset pagination, or backfills |
| [references/transactions-locking.md](references/transactions-locking.md) | Concurrent writes, isolation differences, retries, deadlocks, `SKIP LOCKED`, advisory locks, outbox, or PG DDL locks |
| [references/migrations.md](references/migrations.md) | Lock-safe DDL, expand-and-contract migrations, backfills, or ORM-generated schema changes |
| [references/security-operations.md](references/security-operations.md) | Roles, PostgreSQL RLS, raw-SQL safety, TLS, or backup and PITR tools |
| [references/connections-orm.md](references/connections-orm.md) | Pool sizing, PgBouncer or serverless poolers, or ORM eager-loading, bulk, locking, and N+1 APIs |
| [references/postgresql.md](references/postgresql.md) | PostgreSQL or a PostgreSQL-compatible service |
| [references/mysql-mariadb.md](references/mysql-mariadb.md) | MySQL, MariaDB, or a compatible service |
| [references/sqlite.md](references/sqlite.md) | SQLite, including embedded and edge deployments |
| [references/mongodb.md](references/mongodb.md) | MongoDB or Mongoose |
| [references/redis.md](references/redis.md) | Redis as a cache, queue, lock, rate limiter, or store |
| [references/clickhouse.md](references/clickhouse.md) | ClickHouse or analytical event tables |
