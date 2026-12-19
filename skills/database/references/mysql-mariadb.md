# MySQL and MariaDB

## Divergence between MySQL and MariaDB

Check `SELECT VERSION()` first (MariaDB includes `MariaDB` in the string) and never assume syntax crosses over. MariaDB stores `JSON` as `LONGTEXT` with a validity check while MySQL uses a binary format. MariaDB provides `INSERT`/`DELETE ... RETURNING`, `CREATE SEQUENCE`, system-versioned tables, native `UUID`, and native `VECTOR INDEX`; MySQL provides JSON duality views and the hypergraph optimizer.

## MySQL versions and key changes

MySQL separates LTS releases (five years premier plus three years extended support, no removals within an LTS line) from Innovation releases (supported only until the next Innovation release, no in-place downgrade). Current LTS series are 8.4 and 9.7 (9.7.0 shipped 2026-04-21), while Innovation releases switched to calendar versioning (`26.7`, `26.10`, `27.1` Early Access). Upgrade between consecutive LTS series (8.4 to 9.7) because skipping an LTS line is unsupported. From 9.7.4 and 26.10, four-part release identity (`MAJOR.MINOR.PATCH.UPDATE`) is exposed via `VERSION_WITH_UPDATE()`, `version_with_update`, and `--version-with-update`, while `VERSION()` stays three-part.

| Since | Change | Impact |
| --- | --- | --- |
| 8.0.13 / 8.0.16 / 8.0.18 | Functional key parts `((expr))`, enforced `CHECK`, `EXPLAIN ANALYZE` | Earlier versions parsed and ignored `CHECK` |
| 8.0 | Invisible indexes, `SKIP LOCKED`/`NOWAIT`, window functions, recursive CTEs | Safe index drop testing (`ALTER INDEX ... INVISIBLE`) |
| 8.4 LTS | `mysql_native_password` disabled by default (`--mysql-native-password=ON` to restore) | Upgrade clients to `caching_sha2_password` |
| 8.4 LTS | `ANALYZE TABLE ... UPDATE HISTOGRAM ... AUTO UPDATE`; `restrict_fk_on_non_standard_key=ON` | Auto-refresh histograms; FKs must reference PK or full unique key |
| 8.4 LTS | InnoDB defaults changed (`innodb_adaptive_hash_index=OFF`, Linux `innodb_flush_method=O_DIRECT`); `expire_logs_days` removed | Use `binlog_expire_logs_seconds`; recheck 8.0 tuning |
| 9.0 | `VECTOR` type | `DISTANCE()` exists only in HeatWave and MySQL AI, not Community or Commercial |
| 9.7 LTS | Hypergraph optimizer in Community (`optimizer_switch='hypergraph_optimizer=on'`) | Test complex joins before enabling globally |
| 9.7 LTS | Community DML on JSON duality views; `enable_cascade_triggers` (default `OFF`); PBKDF2 format for `caching_sha2_password` | Writable duality views; optional cascade triggers |
| 26.10 | `CHECK`/`NO CHECK` and `UPDATE`/`NO UPDATE` in `JSON_DUALITY_OBJECT()` | Granular ETAG and mutability control on duality views |

In 9.7, `ALGORITHM=INSTANT` handles adding, dropping, and renaming columns up to 255 instant row versions (`ERROR 4092` when exceeded); secondary index builds run with `ALGORITHM=INPLACE, LOCK=NONE`.

## MariaDB versions and key changes

MariaDB 12.3 is the current LTS series (maintained until June 2029, first GA 12.3.2), following 11.8 LTS. When upgrading from 11.8 to 12.3, check three breaking shifts: `innodb_snapshot_isolation` defaults to `ON` (under `REPEATABLE READ`, modifying a row changed after the snapshot raises `ER_CHECKREAD` / `DB_RECORD_CHANGED` and rolls back, requiring transaction retries like deadlocks), `CONVERSION` and `TO_DATE` are newly reserved words, and `big_tables`, `storage_engine` (use `default_storage_engine`), and `large_page_size` were removed in 12.0.

| Since | Feature | Use it for |
| --- | --- | --- |
| 10.3 / 10.5 / 10.6 | `CREATE SEQUENCE`, `WITH SYSTEM VERSIONING`, `INSERT`/`DELETE ... RETURNING`, `SKIP LOCKED` | Row history (`FOR SYSTEM_TIME AS OF`), queues, returning generated keys |
| 10.7 / 11.7 | Native `UUID` type; `UUID_v7()` (unsafe for statement-based replication) | Compact time-ordered UUIDs with row-based replication |
| 11.7 (GA 11.8) | `VECTOR(n)`, `VECTOR INDEX ... DISTANCE=cosine\|euclidean`, `VEC_DISTANCE_*` | In-database ANN search; query distance function must match index `DISTANCE` |
| 12.3 LTS | Optimizer hints (`QB_NAME`, `JOIN_ORDER`, `NO_ICP`, `MAX_EXECUTION_TIME`), `UPDATE`/`DELETE` from CTE, `IS JSON`, `SET SESSION AUTHORIZATION`, `caching_sha2_password` | Per-statement plan fixes, CTE DML, MySQL auth compatibility |

```sql
CREATE TABLE document_chunk (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    body TEXT NOT NULL,
    embedding VECTOR(768) NOT NULL,
    VECTOR INDEX (embedding) M=16 DISTANCE=cosine
);

SELECT id, body FROM document_chunk
ORDER BY VEC_DISTANCE_COSINE(embedding, VEC_FromText(?))
LIMIT 10;
```

## Shared InnoDB and schema traps

Use `utf8mb4` everywhere because legacy `utf8` aliases 3-byte `utf8mb3` and rejects emoji and many CJK characters. InnoDB clusters rows by primary key and appends the PK to every secondary index, so random `CHAR(36)` UUIDs fragment writes and bloat all indexes; use `BIGINT AUTO_INCREMENT`, time-ordered `BINARY(16)` in MySQL, or native `UUID` in MariaDB. Store UTC instants in `DATETIME(6)` with UTC session time zone because `TIMESTAMP` ends in 2038. Verify `STRICT_TRANS_TABLES` remains enabled in `sql_mode`, remember DDL commits implicitly, and index `WHERE` columns of `UPDATE`/`DELETE` because repeatable read places next-key/gap locks on scanned ranges.

## Sources

- [MySQL 9.7 release notes](https://dev.mysql.com/doc/relnotes/mysql/9.7/en/news-9-7-0.html), [MySQL 26.10 what is new](https://dev.mysql.com/doc/refman/26.10/en/mysql-nutshell.html), [MySQL 8.4 what is new](https://dev.mysql.com/doc/refman/8.4/en/mysql-nutshell.html)
- [MySQL release model](https://dev.mysql.com/doc/refman/9.7/en/mysql-releases.html), [Online DDL](https://dev.mysql.com/doc/refman/9.7/en/innodb-online-ddl-operations.html), [VECTOR functions](https://dev.mysql.com/doc/refman/9.7/en/vector-functions.html)
- [MariaDB 12.3 LTS announcement](https://mariadb.org/mariadb-server-12-3-lts-released/), [12.3 changes](https://mariadb.com/docs/release-notes/community-server/12.3/mariadb-12.3-changes-and-improvements/), [11.8 to 12.3 upgrade](https://mariadb.com/docs/server/server-management/install-and-upgrade-mariadb/upgrading/mariadb-community-server-upgrade-paths/upgrading-from-mariadb-11-8-to-mariadb-12-3)
- [MariaDB InnoDB variables](https://mariadb.com/docs/server/server-usage/storage-engines/innodb/innodb-system-variables), [Vector overview](https://mariadb.com/docs/server/reference/sql-structure/vectors/vector-overview), [UUID_v7](https://mariadb.com/docs/server/reference/sql-functions/secondary-functions/miscellaneous-functions/uuid_v7)
