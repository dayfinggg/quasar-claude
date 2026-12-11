# SQLite

SQLite is a library inside the application and a database in one file, so each setting below belongs to the code that opens the connection. Read that code first, and check the version with `SELECT sqlite_version()`.

## Settings of a connection

- SQLite ignores foreign keys unless the connection runs `PRAGMA foreign_keys = ON`, and the setting is lost when the connection closes. Find the code that opens the connection and check that it runs the pragma, and add it there when it does not. When the project has no such code, say in the report that the foreign keys are declared and are not enforced until the connecting code runs the pragma.
- Turn on the write-ahead log once with `PRAGMA journal_mode = WAL`, which stays in the file. With it readers and the writer do not block each other. Pair it with `PRAGMA synchronous = NORMAL`.
- Set `PRAGMA busy_timeout = 5000` on every connection. The default is zero, so a second writer fails at once with `SQLITE_BUSY`.
- Start a transaction that will write with `BEGIN IMMEDIATE`, so it takes the write lock at the start and waits for it.
- Only one connection writes at a time. Keep write transactions short, and split a bulk change into batches.

## Types

- A column of an ordinary table stores a value of any type, so `seats INTEGER CHECK (seats BETWEEN 1 AND 9)` accepts `2.5`. Declare a new table as `STRICT` on version 3.37 or newer, as in `CREATE TABLE booking (...) STRICT`, and the engine refuses a value of the wrong type.
- In a table that is not strict, add the type to the check, as in `CHECK (typeof(seats) = 'integer' AND seats BETWEEN 1 AND 9)`.
- `INTEGER PRIMARY KEY` is the row identifier itself. Add `AUTOINCREMENT` only when an identifier must never be reused after a delete.
- SQLite has no date type. Store a moment as ISO 8601 text in UTC or as integer seconds, in one format for the whole column, because comparison is done on the text.

## Changing a table

- `ALTER TABLE` can rename a table, rename a column, add a column, and drop a column. Every other change, such as a new constraint or a new type, needs a rebuild of the table.
- Rebuild in this order inside one transaction. Create the new table under a new name, copy the rows, drop the old table, and rename the new table to the old name. Then create the indexes, triggers, and views again.
- Do not rename the old table first, because a rename rewrites the foreign keys of other tables to follow it.
- Turn foreign keys off before the transaction of a rebuild, run `PRAGMA foreign_key_check` before the commit, and turn them on again after it.

## Plans and upkeep

- Read a plan with `EXPLAIN QUERY PLAN`. `SCAN` on a large table is a full read, and `SEARCH ... USING INDEX` or `USING COVERING INDEX` is an index lookup.
- Run `PRAGMA optimize` before a long-lived connection closes and after a schema change, and `ANALYZE` after a bulk load.

## Files and backups

- Copy a database that is in use with `VACUUM INTO 'copy.db'`, with `.backup` of the `sqlite3` program, or with the backup function of the driver. A plain file copy of a live database can be torn, and in WAL mode it misses the `-wal` file.
- Keep the database file on a local disk. The write-ahead log does not work on a network file system.
- Move to a server database when several hosts must write, or when writers wait on each other in spite of short transactions.
