# ClickHouse

## Versions and breaking changes

ClickHouse releases monthly (`YY.M`) with two LTS releases per year (26.3 and 26.8 in 2026; 26.11 shipped 2026-11-24). Check `SELECT version()` and inspect every intermediate changelog entry before upgrading.

| Version | Change | Impact |
| --- | --- | --- |
| 25.3 | `JSON` type production ready | Typed subcolumns per path; declare hot paths and promote key filter fields to `ORDER BY` columns |
| 26.3 LTS | `async_insert` enabled by default | Keep `wait_for_async_insert = 1` (default); `0` is very risky because clients lose errors and backpressure |
| 26.8 LTS | Fused `GROUP BY` + `ORDER BY ... LIMIT` for any read order | Faster top-N aggregations with lower memory |
| 26.9 | Query analyzer mandatory (`enable_analyzer = 0` rejected); `APPEND INCREMENTAL` refreshable MVs; `CREATE TOKEN` | Validation runs before optimization, breaking invalid legacy queries; incremental scheduled MVs and expiring tokens |
| 26.11 | `INSERT ... RETURNING`; `KILL QUERY`/`KILL MUTATION` throw on empty match (`kill_throw_if_noop = true`); `toStartOfInterval` keeps argument type; temp tables reject `ReplicatedMergeTree`/`EmbeddedRocksDB`/`KeeperMap`; `clickhouse-local` persists under `$XDG_DATA_HOME/clickhouse-local` | Update cleanup scripts, interval type expectations, and temp table engines (`Memory`) |

## Table design, types, and compression

ClickHouse is an append-oriented OLAP column store without multi-statement row-locked transactions or foreign keys. The `MergeTree` `ORDER BY` key defines physical sort order and the sparse primary index, and later changes can only append columns; lead with the most-filtered columns ordered low-to-high cardinality (four or five columns usually suffice).

```sql
CREATE TABLE page_view
(
    tenant_id UInt32,
    event_date Date,
    event_time DateTime64(3, 'UTC'),
    url_path LowCardinality(String),
    country LowCardinality(String),
    user_id UInt64,
    duration_ms UInt32
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_date)
ORDER BY (tenant_id, event_date, url_path, user_id);
```

Partitioning manages data lifecycle (dropping or moving old ranges), not query speed, so keep partitions coarse (monthly, under a few hundred to a thousand total) to avoid "Too many parts". Use `ReplacingMergeTree(version)`, `CollapsingMergeTree`, or `AggregatingMergeTree` for mutable or pre-aggregated state, and still deduplicate at query time with `FINAL` or `argMax`/`GROUP BY` because merges run asynchronously. Data skipping indexes (`minmax`, `set`, `bloom_filter`, text) prune blocks only when values correlate with sort order or are rare; verify with `EXPLAIN indexes = 1`. Use narrow types and `LowCardinality(String)` below ~10,000 distinct values, avoid `Nullable` unless absence differs from a default (adds a hidden mask column), and rely on default compression (`LZ4` under 100 MiB, `ZSTD(3)` for larger parts) unless measured codecs (`CODEC(Delta, ZSTD)`) win on real data.

## Inserts, updates, and deletes

Batch synchronous inserts (thousands to 100,000 rows, roughly one insert per second per table) or rely on async inserts (default in 26.3+) with `wait_for_async_insert = 1` so flush errors and backpressure reach clients. Retry identical batches for deduplication (26.11 fixed silent data loss when coalesced async inserts with distinct `insert_deduplication_token` values wrote to disjoint partitions).

Avoid routine `ALTER TABLE ... UPDATE`/`DELETE` mutations (they rewrite whole parts; watch `system.mutations`) and routine `OPTIMIZE TABLE ... FINAL` (rewrites full partitions ignoring merge limits). Lightweight `DELETE FROM t WHERE ...` hides rows immediately (default mask-column mutation; `lightweight_delete_mode` selects patch parts) and is blocked on tables with projections unless `lightweight_mutation_projection_mode` permits it. Lightweight `UPDATE t SET ... WHERE ...` (beta) writes patch parts for small updates (up to ~10% of rows), requires `enable_block_number_column` and `enable_block_offset_column`, cannot update primary/partition/TTL columns, and needs an explicit `IN PARTITION` clause on non-replicated `MergeTree` tables to limit scope.

## Queries, materialized views, and projections

Filter on leading `ORDER BY` columns, place the smaller table on the right of joins (or use dictionaries for dimension lookups), keep automatic `PREWHERE` unless plans show poor choices, and use approximate aggregates (`uniq`, `quantileTDigest`) where exactness is unnecessary. Use incremental materialized views into `AggregatingMergeTree` (`-State`/`-Merge`) for live rollups, refreshable MVs (`APPEND INCREMENTAL` in 26.9+) for scheduled joins or transforms, and projections for an alternate sort order inside the same table.

## Sources

- [ClickHouse 2026 changelog](https://clickhouse.com/docs/resources/changelogs/oss/2026)
- [26.3](https://clickhouse.com/blog/clickhouse-release-26-03), [26.8 LTS](https://clickhouse.com/blog/clickhouse-release-26-08), [26.9](https://clickhouse.com/blog/clickhouse-release-26-09), [26.11](https://clickhouse.com/blog/clickhouse-release-26-11)
- [Analyzer](https://clickhouse.com/docs/operations/analyzer), [Compression](https://clickhouse.com/docs/data-compression/compression-in-clickhouse), [JSON type](https://clickhouse.com/docs/sql-reference/data-types/newjson), [Insert strategy](https://clickhouse.com/docs/concepts/best-practices/selecting-an-insert-strategy)
- [Lightweight UPDATE](https://clickhouse.com/docs/reference/statements/update), [Lightweight DELETE](https://clickhouse.com/docs/concepts/features/operations/delete/lightweight-delete)
