# MySQL and MariaDB

Check the server and its version with `SELECT VERSION()`, because MySQL and MariaDB have drifted apart and a feature of one may be missing in the other.

## Tables

- Use InnoDB for every table. It stores the rows inside the primary key, and every other index carries a copy of that key, so keep the primary key short and growing, such as a `BIGINT AUTO_INCREMENT`. A random UUID as text makes every index large and every insert scattered.
- Use the `utf8mb4` character set for the database, the tables, and the connection. The name `utf8` means a three-byte form that cannot hold every character.
- The default collations ignore case, so `'A' = 'a'` in a comparison and in a unique index. Choose a case-sensitive collation for a column where case matters.
- Keep strict SQL mode on, which is `STRICT_TRANS_TABLES`. Without it a value that does not fit is cut or replaced with a warning only.
- Store a moment in UTC, in `DATETIME(6)` or `TIMESTAMP`, and set the time zone of the connection to UTC.

## Schema changes

- A schema statement commits at once and cannot be rolled back. Put one schema statement into one migration, and write it so that it can run again after a failure.
- Say how the change must run, as in `ALTER TABLE t ADD COLUMN c INT, ALGORITHM=INSTANT` or `ALGORITHM=INPLACE, LOCK=NONE`. The statement then fails when the server would copy the table under a lock.
- For a change that must copy a very large table, use an online schema change tool such as gh-ost or pt-online-schema-change.

## Plans

- Read a plan with `EXPLAIN`, and with `EXPLAIN ANALYZE` where the version has it. `type: ALL` is a full scan, and `Using filesort` and `Using temporary` mark a sort and a temporary table.
- `Using index` in the plan means the query is answered from the index alone.
- Turn on the slow query log to find the queries that need work.

## Transactions

- The default isolation level is repeatable read, with locks on the gaps between rows. Two transactions that touch rows in a different order can deadlock, and the server ends one of them with error 1213.
- Run a transaction again after a deadlock, and touch rows in the same order everywhere.

## Server and backups

- Give the application its own account with rights on its own database only, and bind the server to localhost or a private address.
- Dump InnoDB tables without blocking writers with `mysqldump --single-transaction --routines --triggers`, or `mariadb-dump` on MariaDB. Use the dump utilities of MySQL Shell for a large server.
- Keep the binary log when the loss of the hours since the last dump matters, since it allows recovery to a point in time.
