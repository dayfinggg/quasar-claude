# Connections, pools, and ORMs

## Pool sizing and PgBouncer transaction-mode traps

Keep each pool small so active connections stay near server CPU and disk concurrency, and count every process (`instances * worker_processes * pool_size`), job runner, and migration against `max_connections` with admin and replication headroom. Set connect, acquire, and statement timeouts, and cap connection lifetime below firewall, load-balancer, or database idle cutoffs so connections recycle before silent drops.

Serverless and autoscaled workloads need an external pooler (PgBouncer, RDS Proxy, or a provider HTTP/WebSocket driver). In PgBouncer transaction pooling, a server connection is assigned for one transaction only, so session state breaks across transactions: use `SET LOCAL` or `set_config(..., true)` instead of session `SET`, use `pg_advisory_xact_lock` instead of session advisory locks, avoid `LISTEN`/`NOTIFY`, session-lived temporary tables, and `WITH HOLD` cursors, and run migrations on a direct connection. Protocol-level prepared statements work in PgBouncer 1.21+ when `max_prepared_statements > 0` (older versions must disable prepared statements in the driver); run PgBouncer 1.26.2+ to cover CVE-2026-145678 through CVE-2026-145687 (prepared-statement double-free in 1.21.0 through 1.26.1 and `auth_query`/`scram-sha-256` auth bypasses).

## ORM control and quick reference

Log SQL in development and tests, assert query counts on hot paths, select narrow columns on wide tables, disable change tracking for read-only lists, note that bulk APIs usually skip hooks and validations, and drop to the query builder or parameterized raw SQL for complex queries. Verify exact signatures against the installed ORM version.

| ORM | Eager loading | Bulk and set-based writes | Row locking | N+1 and read guards |
| --- | --- | --- | --- | --- |
| Django | `select_related` (FK), `prefetch_related` (many) | `bulk_create`, `bulk_update`, `QuerySet.update` with `F()` | `select_for_update(skip_locked=True)` | `assertNumQueries`, `only`/`defer` |
| SQLAlchemy 2.x | `selectinload`, `joinedload` | `insert()` list of dicts, `update()` statements | `with_for_update(skip_locked=True)` | `raiseload` loader option |
| Prisma | `include`, `select` | `createMany`, `updateMany`, `upsert` | Parameterized `$queryRaw` with `FOR UPDATE` | `query` event logging |
| Drizzle | Relational queries with `with` | Multi-row `insert().values([...])`, `onConflictDoUpdate` | `.for('update', { skipLocked: true })` | `logger` option |
| ActiveRecord | `includes`, `preload`, `eager_load` | `insert_all`, `upsert_all`, `update_all`, `in_batches` | `lock("FOR UPDATE SKIP LOCKED")` | `strict_loading` |
| Hibernate / JPA | `JOIN FETCH`, entity graphs, `@BatchSize` | `hibernate.jdbc.batch_size`, JPQL bulk `UPDATE` | `LockModeType.PESSIMISTIC_WRITE` + skip-locked hint | Statistics and query-count assertions |
| Entity Framework Core | `Include`, `ThenInclude`, `AsSplitQuery` | `ExecuteUpdate`, `ExecuteDelete`, batched `AddRange` | Parameterized raw SQL | `AsNoTracking`, `LogTo` |
| GORM | `Preload`, `Joins` | `CreateInBatches`, `Updates` with `gorm.Expr` | `Clauses(clause.Locking{Strength: "UPDATE", Options: "SKIP LOCKED"})` | Info-level logger in dev |
| Mongoose | `populate` or aggregation `$lookup` | `insertMany`, `bulkWrite`, `updateMany` | Atomic filtered update operators | `lean()`, `mongoose.set('debug', true)` |
