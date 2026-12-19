# Security and operations

## Parameterized SQL and escape hatches

Injection risks sit in escape hatches rather than standard ORM queries. Prisma's tagged template `$queryRaw` parameterizes interpolations, whereas `$queryRawUnsafe` with string concatenation does not. SQLAlchemy `text()` is safe with `:name` bind parameters and unsafe with f-strings. Django `raw()` and `cursor.execute()` require a separate parameter list. Inside PostgreSQL dynamic SQL functions, use `format()` with `%I` (identifiers) and `%L` (literals) or `EXECUTE ... USING`. Map dynamic identifiers (`ORDER BY` columns) through a fixed allowlist in code and escape `%` and `_` in user-supplied `LIKE` patterns.

## Roles and least privilege

Separate owner (migrations only), application (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, sequence `USAGE`), and read-only roles, assigning logins to group roles so credential rotation adds and drops logins without re-granting privileges. Since PostgreSQL 15, non-owners cannot create objects in `public` by default. Never connect the application as superuser or table owner, because owners bypass row-level security unless forced.

```sql
CREATE ROLE app_owner NOLOGIN;
CREATE ROLE app_rw NOLOGIN;
CREATE ROLE app_ro NOLOGIN;

GRANT USAGE ON SCHEMA app TO app_rw, app_ro;
ALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA app
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA app
    GRANT USAGE, SELECT ON SEQUENCES TO app_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA app
    GRANT SELECT ON TABLES TO app_ro;

CREATE ROLE app_service LOGIN IN ROLE app_rw;
```

In MySQL and MariaDB, scope grants to `app_db.*` with host restrictions and withhold `SUPER`, `FILE`, `PROCESS`, and `GRANT OPTION`. In MongoDB use `readWrite` scoped to one database, and in Redis configure ACL users with narrow command categories and key patterns.

## PostgreSQL row-level security

```sql
ALTER TABLE project ENABLE ROW LEVEL SECURITY;
ALTER TABLE project FORCE ROW LEVEL SECURITY;

CREATE POLICY project_tenant_isolation ON project
    USING (tenant_id = current_setting('app.tenant_id')::uuid)
    WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```

Set tenant context per transaction with `SET LOCAL` or `set_config('app.tenant_id', $1, true)` so pooled connections in transaction mode cannot leak tenants between requests. Include both `USING` (reads) and `WITH CHECK` (writes), because omitting `WITH CHECK` permits cross-tenant inserts. `FORCE` applies policies to the table owner, while superusers and `BYPASSRLS` roles always bypass policies and must never be used by applications. Omitting the second `true` argument on `current_setting` fails closed with an error when unset, whereas `current_setting('app.tenant_id', true)` returns `NULL` and matches zero rows. Lead query indexes with `tenant_id`, mark helper functions in policies `STABLE`, and test isolation as the application role. MySQL, MariaDB, and SQLite lack RLS; ClickHouse provides `CREATE ROW POLICY`.

## Auth, TLS, and encryption pitfalls

Require certificate verification (`sslmode=verify-full` in libpq drivers), because `sslmode=require` encrypts without checking server identity. Hash application user passwords (Argon2id or bcrypt) in application code rather than SQL (`pgcrypto`) so plaintext secrets and keys stay out of logs and `pg_stat_statements`. Use SCRAM-SHA-256 in PostgreSQL (MD5 deprecated in 18, warns on login in 19; RADIUS removed in 19) and `caching_sha2_password` in MySQL 8.4+. For searchable app-encrypted fields store a keyed HMAC alongside the ciphertext; MongoDB 9.0 Queryable Encryption supports GA prefix, suffix, and substring queries on encrypted strings.

## Backups and point-in-time recovery

| Engine | Point-in-time recovery | Logical export |
| --- | --- | --- |
| PostgreSQL | Base backup + WAL archive (`pgBackRest`, `Barman`, `pg_basebackup`; incremental + `pg_combinebackup` since 17) | `pg_dump -Fc` or `-Fd` with `pg_restore` |
| MySQL | MySQL Enterprise Backup or Percona XtraBackup + binary logs | `mysqldump`, or MySQL Shell dump utilities at scale |
| MariaDB | `mariadb-backup` + binary logs | `mariadb-dump` |
| SQLite | Online backup API, `VACUUM INTO`, or Litestream | `.dump` in CLI |
| MongoDB | Atlas continuous backup, or Ops Manager / Cloud Manager | `mongodump` (small deployments) |
| Redis | RDB + AOF (`BACKUP` node-side MP-AOF in 8.10+) | Not applicable |
| ClickHouse | `BACKUP ... TO` disk or S3 (`base_backup` for incrementals) | `SELECT ... INTO OUTFILE` or `clickhouse-client` |

Never file-copy a live SQLite database while open, because it can miss WAL frames or tear pages. Record a verified backup timestamp and WAL position before risky migrations.
