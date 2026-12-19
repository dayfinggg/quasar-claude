# Safe migrations

## Ground rules and expand-and-contract

Never edit a migration that has run in any shared environment; add a new migration so environments stay aligned. Keep one logical change per migration and separate slow backfills from DDL so catalog locks never span data rewrites. PostgreSQL and SQLite run DDL inside transactions, whereas MySQL and MariaDB commit implicitly on each DDL statement, so keep MySQL migrations to one DDL statement each or make them rerunnable.

For breaking changes (renames, type changes, drops) under rolling deploys, run expand-and-contract across releases: add compatible schema, deploy dual-write code, backfill in committed chunks, switch reads and validate constraints, stop reading and writing old columns (set `ignored_columns` in ActiveRecord or remove the Django model field before dropping because ORMs select all mapped columns), and drop old columns in a later release.

## PostgreSQL lock-safe recipes

Set a short `lock_timeout` (`SET LOCAL` inside transactional migrations) and retry on timeout so a blocked DDL fails fast instead of queuing all table traffic behind an `ACCESS EXCLUSIVE` request:

```sql
SET lock_timeout = '3s';
SET statement_timeout = '15min';
```

Adding a nullable column or one with a constant default is metadata-only since PostgreSQL 11, while volatile defaults (`gen_random_uuid()`, `clock_timestamp()`) rewrite the table under lock; add without default, backfill in batches, then `SET DEFAULT`. Most `ALTER COLUMN TYPE` statements rewrite the table and indexes, except widening `varchar(n)`, changing `varchar(n)` to `text`, and raising `numeric` precision with unchanged scale; use expand-and-contract for everything else.

`CREATE INDEX CONCURRENTLY` cannot run inside a transaction block; disable transaction wrapping (`disable_ddl_transaction!` in Rails, `atomic = False` in Django, non-transactional file in Alembic/Flyway). A failed build leaves an `INVALID` index that still slows writes; clean it up with `DROP INDEX CONCURRENTLY` and retry, or rebuild with `REINDEX INDEX CONCURRENTLY`. Attach a unique constraint to a concurrent unique index without rescanning:

```sql
CREATE UNIQUE INDEX CONCURRENTLY customer_email_key ON customer (email);
ALTER TABLE customer ADD CONSTRAINT customer_email_key UNIQUE USING INDEX customer_email_key;
```

Index referencing FK columns first, then add and validate constraints in separate migrations so scans run under `SHARE UPDATE EXCLUSIVE`:

```sql
ALTER TABLE invoice ADD CONSTRAINT invoice_customer_id_fkey
    FOREIGN KEY (customer_id) REFERENCES customer (id) NOT VALID;
ALTER TABLE invoice VALIDATE CONSTRAINT invoice_customer_id_fkey;
```

On PostgreSQL 18+, add `NOT NULL` directly as `NOT VALID` and validate with `VALIDATE CONSTRAINT` (do not validate via `SET NOT NULL`, which scans under `ACCESS EXCLUSIVE`):

```sql
ALTER TABLE invoice ADD CONSTRAINT invoice_total_not_null NOT NULL total NOT VALID;
ALTER TABLE invoice VALIDATE CONSTRAINT invoice_total_not_null;
```

On PostgreSQL 12 through 17, add `CHECK (col IS NOT NULL) NOT VALID`, run `VALIDATE CONSTRAINT`, run `ALTER COLUMN col SET NOT NULL` (skips scan because the validated check proves no nulls), and drop the helper check.

Remove bloat online with `REPACK (CONCURRENTLY) table_name` on PostgreSQL 19+ (refuses tables with invalid indexes; not a substitute for `VACUUM` against wraparound) or `pg_repack` earlier. Before `ATTACH PARTITION`, add a matching `CHECK` constraint on the child table so attach skips its validation scan; detach with `DETACH PARTITION ... CONCURRENTLY`.

## MySQL and MariaDB

Declare `ALGORITHM` and `LOCK` explicitly so DDL errors instead of silently falling back to a blocking copy, and cap metadata-lock waits:

```sql
SET SESSION lock_wait_timeout = 5;
ALTER TABLE invoice ADD COLUMN paid_at DATETIME(6) NULL, ALGORITHM=INSTANT;
ALTER TABLE invoice ADD INDEX invoice_customer_idx (customer_id), ALGORITHM=INPLACE, LOCK=NONE;
```

InnoDB supports `ALGORITHM=INSTANT` for adding, dropping, and renaming columns up to 255 instant row versions per table; exceeding the limit raises `ERROR 4092` until a rebuild (`ALGORITHM=INPLACE` or `COPY`) resets the counter. For table-rebuilding changes on large tables, use `gh-ost` or `pt-online-schema-change` and check their foreign-key caveats.

## SQLite, MongoDB, and ClickHouse

In SQLite, check `SELECT sqlite_version()` from application code because bundled libraries often lag behind the system CLI. SQLite 3.53+ supports `ALTER TABLE ... ALTER COLUMN col SET/DROP NOT NULL` and `ADD/DROP CONSTRAINT name CHECK (...)`; for type, FK, or PK changes follow the 12-step table rebuild order in `references/sqlite.md`.

In MongoDB, bump a `schemaVersion` field, read all versions in code, backfill in batches, then tighten `$jsonSchema`, finishing with `validationLevel: "constraint"` on 9.0+ once every document complies. In ClickHouse, adding columns or skipping indexes is metadata-only (run `ALTER TABLE ... MATERIALIZE INDEX` to index existing parts), while changing `ORDER BY` beyond appending columns requires a new table and `INSERT ... SELECT`.

## Reviewing ORM-generated migrations

Inspect generated SQL before committing (`prisma migrate diff`, `python manage.py sqlmigrate`, `alembic upgrade --sql`, Rails `structure.sql`). Reject and split drop-and-add renames, indexes missing `CONCURRENTLY`, single-step FKs or `NOT NULL`, blocking `ALTER COLUMN TYPE`, and mixed DDL holding one transaction's strongest lock. Lint migrations with `squawk` (PostgreSQL SQL), `strong_migrations` (Rails), or `django-pg-zero-downtime-migrations` (Django).
