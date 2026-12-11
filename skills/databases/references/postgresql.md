# PostgreSQL

Check the version with `SELECT version()` before you use a feature, and read the release notes of that version when a statement fails.

## Types and habits

- Use `text` for strings, and add a length check only where the length is a real rule. `varchar(n)` and `char(n)` bring no gain.
- Use `timestamptz` for a moment. A plain `timestamp` drops the time zone and shifts with the session.
- Generate keys with `bigint GENERATED ALWAYS AS IDENTITY`. `serial` is the older form and brings a separate sequence with its own permissions.
- Use `numeric` for money and `jsonb` for JSON. The `money` type depends on the locale, and `json` keeps the raw text without the operators and the GIN index of `jsonb`.

## Plans

- Read a plan with `EXPLAIN (ANALYZE, BUFFERS)`. It runs the statement, so wrap a write in a transaction and roll it back.
- Compare the estimated rows with the actual rows at each node. A wide gap means stale statistics, so run `ANALYZE` on the table.
- The default index is a B-tree. Use GIN for `jsonb`, arrays, and full-text search, and BRIN for a very large table whose rows arrive in time order.
- Find the queries that cost most with the `pg_stat_statements` extension, sorted by `total_exec_time`.

## Changes on a live table

- Most forms of `ALTER TABLE` take a lock that blocks reads and writes. Set `lock_timeout` in the migration session, as in `SET lock_timeout = '5s'`, so a blocked statement fails. A waiting one makes every later query queue behind it.
- Build an index with `CREATE INDEX CONCURRENTLY`, outside a transaction. A failed build leaves an invalid index, which you drop before the next try.
- Add a foreign key or a check as `NOT VALID`, and run `VALIDATE CONSTRAINT` as a second statement, which lets reads and writes go on.
- Make a column of a large table `NOT NULL` in three steps, which are a `CHECK (col IS NOT NULL) NOT VALID`, its validation, and then `SET NOT NULL`, which uses the validated check to skip the scan.
- A new column with a constant default is added at once. A volatile default, such as `clock_timestamp()`, rewrites the whole table.

## Transactions and connections

- The default isolation level is read committed. Under `REPEATABLE READ` or `SERIALIZABLE` a transaction can fail with SQLSTATE `40001`, and the code must run it again.
- Lock the rows you are about to change with `SELECT ... FOR UPDATE`, and take jobs from a queue table with `FOR UPDATE SKIP LOCKED`.
- Each connection is a server process. Keep a pool in the application, and put PgBouncer in front when many clients connect.
- PgBouncer in transaction mode gives a connection for one transaction only, so session `SET`, `LISTEN`, and session advisory locks do not work through it. Use `SET LOCAL`, and a direct connection for migrations.

## Server

- Connect the application as its own role that is not a superuser and that owns only its schema.
- In `pg_hba.conf` use `scram-sha-256`, and remember that the first matching line wins. Listen on localhost or a private address.
- Leave autovacuum on. `VACUUM FULL` rewrites the table under a lock that blocks everything, so keep it off a live table.

## Backups

- Dump one database with `pg_dump -Fc`, dump roles with `pg_dumpall --globals-only`, and restore with `pg_restore` into an empty database.
- When the loss of the hours since the last dump matters, add a base backup with archived write-ahead log, through pgBackRest or `pg_basebackup`, which allows recovery to a point in time.
- Move to a new major version by a restore of a dump on that version first, as a test, before `pg_upgrade` or a dump and restore of the real data.
