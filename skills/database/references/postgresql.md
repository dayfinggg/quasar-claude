# PostgreSQL

## Versions and lifecycle

PostgreSQL 19.0 shipped on 2026-11-19 and PostgreSQL 18 on 2025-09-25; major versions receive five years of support (14 reached end of life in November 2026). Confirm `SELECT version()` or `SHOW server_version_num` before using version-gated features.

## Features by version worth using

| Version | Feature | Use it for |
| --- | --- | --- |
| 15 | `MERGE`, `UNIQUE NULLS NOT DISTINCT` | Multi-branch upserts; unique keys where `NULL` counts as one value |
| 16 | `pg_stat_io` | I/O counters by backend type |
| 17 | `pg_basebackup --incremental` + `pg_combinebackup`, `JSON_TABLE`, `MERGE ... RETURNING` | Faster physical backups; SQL/JSON row extraction; merge output |
| 18 | `uuidv7()`, virtual generated columns (now default; use `STORED` when reads dominate) | Time-ordered UUIDs; zero-storage derived columns |
| 18 | Async I/O (`io_method`, default `worker`), B-tree skip scan | Faster scans and vacuum; composite index use without leading predicate |
| 18 | `OLD`/`NEW` in `RETURNING`, `WITHOUT OVERLAPS`/`PERIOD`, `NOT NULL ... NOT VALID`, `NOT ENFORCED` | Before/after deltas; temporal keys; lock-safe `NOT NULL`; unenforced constraints |
| 18 | `pg_upgrade` retains optimizer stats; `EXPLAIN ANALYZE` includes `BUFFERS`; OAuth; MD5 deprecated | Faster upgrades; buffer visibility; SSO |
| 19 | `REPACK` and `REPACK (CONCURRENTLY)` (parentheses required; needs `MAINTAIN`; refuses invalid indexes) | Online bloat removal and clustering, replacing `VACUUM FULL` and `CLUSTER` |
| 19 | `INSERT ... ON CONFLICT DO SELECT [FOR UPDATE \| SHARE] RETURNING` | Race-free get-or-create without dummy updates |
| 19 | `WAIT FOR LSN 'lsn' [WITH (MODE 'standby_replay', TIMEOUT '...', NO_THROW)]` | Read-your-writes consistency on standbys |
| 19 | Logical replication enabled without restart on `wal_level = replica`; logical sequence replication | Simpler CDC and zero-downtime upgrades |
| 19 | `IGNORE NULLS`/`RESPECT NULLS` window clauses; `NOT IN` anti-join when provably non-null | Carry-forward analytics; faster anti-joins |
| 19 | `COPY ... ON_ERROR SET_NULL`, `COPY TO` JSON (`FORCE_ARRAY`), `COPY TO` on partitioned tables | Tolerant loads and direct partition or JSON exports |
| 19 | `pg_plan_advice`/`pg_stash_advice`; parallel index autovacuum; query scans mark all-visible | Plan pinning; faster maintenance; lower index-only `Heap Fetches` |
| 19 | `EXPLAIN (ANALYZE, IO)`, `pg_stat_lock`, `pg_stat_recovery`, `pg_stat_progress_repack` | Async I/O, lock, recovery, and repack observability |

Exact syntax for `RETURNING` aliases (18+) and temporal primary keys (18+, needs `btree_gist` for scalar columns):

```sql
UPDATE product SET price_cents = price_cents * 110 / 100
WHERE category_id = $1
RETURNING id, old.price_cents AS previous_price, new.price_cents AS current_price;

CREATE TABLE price_period (
    product_id bigint NOT NULL,
    valid_during daterange NOT NULL,
    price_cents bigint NOT NULL,
    PRIMARY KEY (product_id, valid_during WITHOUT OVERLAPS)
);
```

## Upgrade traps in PostgreSQL 19

RADIUS authentication was removed and MD5 logins now emit warnings (`md5_password_warnings`). `standard_conforming_strings` is forced on, so pre-19 `pg_dump` files generated with it off do not load cleanly. `pg_upgrade` rejects clusters with `btree_gist` `inet`/`cidr` indexes (default moved to core GiST) or CR/LF in database, role, or tablespace names. `json_array()` over zero rows now returns `[]` instead of `NULL`, and `READ ONLY` and `DEFERRABLE` propagate to `postgres_fdw` sessions.

`JIT` is now disabled by default (enable explicitly for heavy analytical workloads), `default_toast_compression` defaults to `lz4`, and `log_lock_waits` defaults to on. `max_locks_per_transaction` doubled from 64 to 128 due to lock-size changes, so double custom settings to retain prior capacity. `io_workers` was replaced by `io_min_workers`, `io_max_workers`, `io_worker_idle_timeout`, and `io_worker_launch_interval`. FTS and `pg_trgm` now use the database locale provider rather than libc, so reindex them after upgrading on ICU or builtin locales.

## Settings, vacuum, and diagnostics

For new tables, use `bigint GENERATED ALWAYS AS IDENTITY` instead of `serial`/`bigserial`, `timestamptz` for instants, `jsonb` for structured documents, exact `numeric` or integer minor units for money, and `uuidv7()` (falling back to random UUIDv4 only when creation time must stay hidden).

Unquoted identifiers fold to lowercase, so use unquoted `snake_case`. Raise `work_mem` per role or transaction rather than globally because it multiplies per sort or hash node per connection, and set `statement_timeout`, `lock_timeout`, and `idle_in_transaction_session_timeout` per role via `ALTER ROLE ... SET`. Bloat usually traces to long transactions, idle-in-transaction sessions, or inactive replication slots holding back the cleanup horizon; lower per-table `autovacuum_vacuum_scale_factor` on huge tables and lower `fillfactor` on update-heavy tables to preserve HOT updates. Use `VACUUM`, not `REPACK`, to prevent wraparound.

```sql
SELECT waiting.pid AS waiting_pid, waiting.query AS waiting_query,
       blocking.pid AS blocking_pid, blocking.query AS blocking_query,
       now() - blocking.xact_start AS blocking_xact_age
FROM pg_stat_activity AS waiting
JOIN LATERAL unnest(pg_blocking_pids(waiting.pid)) AS b(pid) ON true
JOIN pg_stat_activity AS blocking ON blocking.pid = b.pid;

SELECT pid, state, now() - xact_start AS xact_age, query
FROM pg_stat_activity WHERE xact_start IS NOT NULL
ORDER BY xact_start LIMIT 10;

SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal
FROM pg_replication_slots;
```

Common extensions (verify managed-provider availability first): `pg_stat_statements` (enable everywhere), `auto_explain`, `pg_trgm`, `btree_gist`/`btree_gin` (exclusion and temporal keys), `pgvector`, `pg_repack` (pre-19), `pg_partman`, `postgis`.

## Sources

- [PostgreSQL 19 release notes](https://www.postgresql.org/docs/19/release-19.html), [PostgreSQL 18 release notes](https://www.postgresql.org/docs/18/release-18.html), [Versioning policy](https://www.postgresql.org/support/versioning/)
- [REPACK](https://www.postgresql.org/docs/19/sql-repack.html), [INSERT](https://www.postgresql.org/docs/19/sql-insert.html), [WAIT](https://www.postgresql.org/docs/19/sql-wait.html), [ALTER TABLE](https://www.postgresql.org/docs/19/sql-altertable.html)
