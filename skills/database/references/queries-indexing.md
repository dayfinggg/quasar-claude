# Queries and indexing

## Execution plans by engine

Test plans on production-like row counts and skew (use `generate_series` in PostgreSQL to synthesize volume when production data is unavailable). Wrap `EXPLAIN ANALYZE` on DML inside a rolled-back transaction because it executes the statement.

| Engine | Command | Key things to check |
| --- | --- | --- |
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS, VERBOSE)` | PG 18 includes `BUFFERS` and index lookup counts by default; PG 19 adds `IO` for async I/O |
| MySQL 8.0.18+ | `EXPLAIN ANALYZE` or `EXPLAIN FORMAT=TREE` | Actual rows and time per iterator |
| MariaDB | `ANALYZE FORMAT=JSON` | Actual rows, filtered ratio, filesort |
| SQLite | `EXPLAIN QUERY PLAN` | `SCAN` (full scan) vs `SEARCH ... USING INDEX` |
| MongoDB | `explain("executionStats")` | `totalKeysExamined` and `totalDocsExamined` near `nReturned`, no `SORT` stage |
| ClickHouse | `EXPLAIN indexes = 1` | Parts and granules pruned by primary and skipping indexes |

## Plan signals and fixes

| PostgreSQL signal | Likely cause | Fix |
| --- | --- | --- |
| Estimated vs actual rows off by 10x+ | Stale stats or correlated columns | `ANALYZE`, raise column stats target, or `CREATE STATISTICS` |
| `Rows Removed by Filter` much larger than returned | Index narrows too little | Reorder composite columns (equality, range, sort) or add a partial index |
| `Sort` with `external merge` | Sort spilled to disk | Index in sort order, or higher per-transaction `work_mem` |
| `Nested Loop` with thousands of loops on inner scan | Missing inner index or bad row estimate | Index inner join key or fix stats for hash join |
| `Heap Fetches` high on index-only scan | Visibility map stale | Tune autovacuum; PG 19 query scans also mark pages all-visible |

## Top queries and index hygiene

Optimize queries with the largest `total_exec_time` (mean time multiplied by calls), not the slowest single call. Use `pg_stat_statements` and `auto_explain` in PostgreSQL, `performance_schema.events_statements_summary_by_digest` in MySQL, and the profiler or `$queryStats` in MongoDB.

```sql
SELECT queryid, calls, round(total_exec_time) AS total_ms, round(mean_exec_time, 2) AS mean_ms, rows, query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 20;
```

PostgreSQL does not auto-index referencing foreign-key columns (InnoDB does). Audit unused non-unique indexes (`idx_scan = 0` over a full business cycle across primary and replicas) and unindexed foreign keys:

```sql
SELECT s.schemaname, s.relname AS table_name, s.indexrelname AS index_name,
       pg_size_pretty(pg_relation_size(s.indexrelid)) AS index_size
FROM pg_stat_user_indexes AS s
JOIN pg_index AS i ON i.indexrelid = s.indexrelid
WHERE s.idx_scan = 0 AND NOT i.indisunique
ORDER BY pg_relation_size(s.indexrelid) DESC;

SELECT c.conrelid::regclass AS table_name, c.conname AS constraint_name
FROM pg_constraint AS c
WHERE c.contype = 'f'
  AND NOT EXISTS (
      SELECT 1 FROM pg_index AS i
      WHERE i.indrelid = c.conrelid
        AND (i.indkey::int2[])[0:cardinality(c.conkey) - 1] @> c.conkey
  );
```

In MySQL inspect `sys.schema_unused_indexes` and `sys.schema_redundant_indexes`, and mark suspect indexes `INVISIBLE` (`IGNORED` in MariaDB) before dropping so a regression reverses instantly.

## Engine-specific indexing traps

Normalize to 3NF by default and denormalize only for measured bottlenecks with an explicit sync mechanism. Enforce invariants in the database (`NOT NULL`, `CHECK`, `UNIQUE`, foreign keys with explicit `ON DELETE`, exclusion or temporal keys) and scope soft-delete uniqueness with a partial index (`WHERE deleted_at IS NULL`).

PostgreSQL HOT updates fail whenever an `UPDATE` modifies any indexed column, so indexing hot fields like `last_seen_at` multiplies write cost and bloat. PostgreSQL 18 B-tree skip scan can use a composite index without a predicate on a low-cardinality leading column, though matching leading columns remains faster for hot paths. Partial indexes require a query predicate that statically implies the index `WHERE` clause (generic prepared plans with `status = $1` may miss it); MySQL lacks partial indexes, while SQLite 3.55+ allows partial indexes to be covering.

Use PostgreSQL `INCLUDE` to store narrow non-key columns in leaf pages for index-only scans without altering uniqueness or order. Pick GIN with `jsonb_path_ops` for `@>`-only JSONB containment, GIN with `gin_trgm_ops` (`pg_trgm`) for `LIKE '%term%'`, GiST for ranges/exclusion/PostGIS, and BRIN only when physical order tracks the column (append-only timestamps). MySQL functional key parts (8.0.13+) require double parentheses (`CREATE INDEX idx ON t ((lower(email)))`). Filtered ANN vector queries (`pgvector`, MariaDB `VECTOR INDEX`) can return fewer rows than `LIMIT` after post-filtering, so measure recall with real filters.

## Keyset pagination, batching, and backfills

Keyset pagination requires a unique tiebreaker and matching index so pages stay fast and stable under writes. In MySQL and MariaDB verify the plan uses a range scan for row-value comparisons, expanding to `published_at < ? OR (published_at = ? AND id < ?)` if not. Return opaque cursors, fetch multiple one-to-many relations via separate batched `= ANY($1::bigint[])` queries rather than multiplicative joins, and prefer `EXISTS` or capped counts (`LIMIT 1001`) over exact large `COUNT(*)`.

```sql
SELECT id, title, published_at
FROM post
WHERE (published_at, id) < ($1, $2)
ORDER BY published_at DESC, id DESC
LIMIT 50;

INSERT INTO metric (device_id, taken_at, reading)
SELECT * FROM unnest($1::bigint[], $2::timestamptz[], $3::double precision[]);
```

Use `unnest` arrays (or `COPY`/`LOAD DATA`) so varying list lengths do not fragment statement caches. In MySQL 8.0.19+, replace deprecated `VALUES(col)` in `ON DUPLICATE KEY UPDATE` with row aliases (`AS new`). Run large backfills in resumable committed key-range chunks, pausing when replication lag climbs:

```sql
WITH batch AS (
    SELECT id FROM customer
    WHERE id > $1 AND normalized_email IS NULL
    ORDER BY id
    LIMIT 5000
)
UPDATE customer AS c
SET normalized_email = lower(c.email)
FROM batch
WHERE c.id = batch.id
RETURNING c.id;
```

## Plan stability and timeouts

Set role-level `statement_timeout` and `idle_in_transaction_session_timeout`. PostgreSQL prepared statements switch to a generic plan after five executions when cost looks comparable; on skewed columns set `plan_cache_mode = force_custom_plan` for that query or role. PostgreSQL 19 converts `NOT IN` to an anti-join when provably non-null (still prefer `NOT EXISTS` when nulls can appear) and adds `pg_plan_advice`/`pg_stash_advice` as a last resort after fixing statistics.
