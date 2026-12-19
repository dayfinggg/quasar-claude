# SQLite

## Versions and the WAL-reset corruption bug

Check `SELECT sqlite_version()` from application code rather than the OS `sqlite3` CLI, because language runtimes and drivers bundle their own SQLite builds. Release 3.52.0 was withdrawn and shipped as 3.53.0 (2026-04-09); 3.54.0 shipped 2026-10-09 and 3.55.0 on 2026-12-07.

A WAL-mode corruption race (triggered when two or more connections write or checkpoint the same file simultaneously) affects SQLite 3.7.0 through 3.51.2. Upgrade any bundled library in that range to 3.51.3+ (backports exist in 3.44.6 and 3.50.7).

| Version | Change |
| --- | --- |
| 3.46 | `PRAGMA optimize` became the recommended `ANALYZE` path with automatic analysis limit |
| 3.53 | `ALTER TABLE ... ALTER COLUMN col SET/DROP NOT NULL`, `ADD/DROP CONSTRAINT name CHECK (...)`, `REINDEX EXPRESSIONS`, `json_array_insert()`/`jsonb_array_insert()`, bare trailing semicolons on dot-commands ignored |
| 3.54 | `.diskused` / `diskused()` replaces deprecated `sqlite3_analyzer`; `ALTER TABLE` rejects columns named `ROWID`, `_ROWID_`, or `OID`; legacy `go`/`/` terminators removed |
| 3.55 | Partial indexes can be covering indexes; `PRAGMA integrity_check` detects surplus partial index entries; `PRAGMA quick_check` checks `WITHOUT ROWID` PK order; default `SQLITE_MAX_MMAP_SIZE` raised to 64 GiB; `SQLITE_LIMIT_CTES` added; DDL blocked mid-write or during `sqlite3_prepare()` on the same connection |

## Required per-connection setup

Defaults favor backward compatibility over integrity, and `foreign_keys` is a no-op inside a transaction, so run these immediately on every new connection:

```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;
PRAGMA synchronous = NORMAL;
```

`journal_mode = WAL` persists on the file and allows concurrent readers with one writer; it fails on network filesystems, and long-running readers prevent WAL checkpoints (auto-checkpoint triggers at 1000 pages) so the WAL grows unbounded. `synchronous = NORMAL` is corruption-safe in WAL mode (only recent commits can be lost on power loss; use `FULL` for strict durability).

## Concurrency and locking traps

A deferred `BEGIN` that reads first and upgrades to a write lock fails immediately with `SQLITE_BUSY` without honoring `busy_timeout` if another writer committed meanwhile, because waiting could deadlock. Start every write transaction with `BEGIN IMMEDIATE` so it acquires the write lock up front and waits through `busy_timeout`. Batch small writes into one transaction, and serialize writes through a single writer connection or process queue in web apps.

## STRICT tables, keys, and JSON

Standard tables accept any type in any column. Declare `STRICT` (requires SQLite 3.37+) to enforce `INT`, `INTEGER`, `REAL`, `TEXT`, `BLOB`, or `ANY` (`SQLITE_CONSTRAINT_DATATYPE` on mismatch). Use `INTEGER PRIMARY KEY` (rowid alias) without `AUTOINCREMENT` unless preventing reuse of deleted maximum IDs is required. Reserve `WITHOUT ROWID` for small rows (under ~1/20 of a page) with non-integer or composite PKs when `last_insert_rowid()` is unused. Store UTC instants consistently as ISO 8601 text or Unix epoch integers, money as integer minor units, and booleans as `INTEGER CHECK (flag IN (0, 1))`.

Prefer `jsonb_*` functions when JSON columns are read and updated frequently, because binary JSONB avoids reparsing. Index JSON paths via expression indexes on `json_extract(data, '$.field')` or generated columns, matching the exact expression in queries.

## Schema changes and safe table rebuild

On SQLite 3.53+, use `ALTER TABLE ... ALTER COLUMN` for `NOT NULL` and `ADD/DROP CONSTRAINT` for `CHECK`. Still note `ADD COLUMN` cannot add `PRIMARY KEY`, `UNIQUE`, parenthesized expressions like `DEFAULT (CURRENT_TIMESTAMP)`, or `NOT NULL` without a non-null default, and `DROP COLUMN` fails if referenced by an index, constraint, view, trigger, or generated column.

For type, FK, or PK changes, follow the official rebuild order (create new table first and rename into place; renaming the old table first corrupts references in views, triggers, and FKs):

1. Run `PRAGMA foreign_keys = OFF` outside any transaction.
2. Start a transaction and read existing index, trigger, and view definitions from `sqlite_schema`.
3. Create `new_t`, copy data with `INSERT INTO new_t (...) SELECT ... FROM t`, drop `t`, rename `new_t` to `t`, and recreate indexes, triggers, and views.
4. Run `PRAGMA foreign_key_check` and abort on any returned row, commit, then run `PRAGMA foreign_keys = ON`.

## Statistics

Run `PRAGMA optimize=0x10002` once when opening long-lived connections, run `PRAGMA optimize` periodically (or before closing short-lived connections), and always run `PRAGMA optimize` after adding indexes or changing schemas.

## Sources

- [SQLite release history](https://sqlite.org/changes.html)
- [WAL mode and WAL-reset bug](https://sqlite.org/wal.html)
- [ALTER TABLE](https://www.sqlite.org/lang_altertable.html), [PRAGMA statements](https://www.sqlite.org/pragma.html), [STRICT tables](https://sqlite.org/stricttables.html)
