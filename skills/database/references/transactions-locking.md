# Transactions, isolation, and locking

## Isolation defaults and gotchas by engine

| Engine | Default | Crucial behavior | Stronger option |
| --- | --- | --- | --- |
| PostgreSQL | Read committed | Each statement gets a new snapshot; read-modify-write can lose updates | Repeatable read (snapshot, aborts on concurrent update), serializable (SSI) |
| MySQL InnoDB | Repeatable read | Plain reads use snapshot, but locking reads and writes see latest committed rows and take next-key/gap locks on scanned ranges | Serializable (plain reads take shared locks) |
| MariaDB InnoDB | Repeatable read | `innodb_snapshot_isolation` defaults to `ON` in 12.3 LTS: writing a row modified after snapshot fails with `ER_CHECKREAD` (`DB_RECORD_CHANGED`) and rolls back | Serializable |
| SQLite | Serializable | Single writer per database; `BEGIN` fails immediately on write upgrade without honoring `busy_timeout`, so use `BEGIN IMMEDIATE` | Already strongest |
| MongoDB | Read concern `local` | Single-document ops are atomic; multi-document reads can see partial writes | Multi-document transactions with snapshot read and majority write concern |

Check `SELECT @@innodb_snapshot_isolation` on MariaDB before assuming MySQL-like repeatable read behavior. Under InnoDB repeatable read, unindexed `UPDATE`/`DELETE` predicates lock scanned gaps and cause insert deadlocks; index `WHERE` columns or use read committed for workloads hit by gap-lock deadlocks.

## Retrying transactions

Retry the entire transaction from its first statement with bounded attempts and jittered backoff, ensuring no external side effects run inside the transaction.

| Engine | Retry on |
| --- | --- |
| PostgreSQL | SQLSTATE `40001` (serialization failure), `40P01` (deadlock detected) |
| MySQL / MariaDB | Error 1213 (deadlock), error 1205 (lock wait timeout; rolls back statement only unless `innodb_rollback_on_timeout=ON`), MariaDB `ER_CHECKREAD` |
| SQLite | `SQLITE_BUSY` after `busy_timeout` expires |
| MongoDB | `TransientTransactionError` label, and `UnknownTransactionCommitResult` for commit only (handled by driver `withTransaction`) |

Prevent lost updates in order of preference: atomic SQL `UPDATE ... WHERE ... RETURNING`, `SELECT ... FOR UPDATE`, optimistic version check (`WHERE id = $1 AND version = $2`), or serializable isolation (required for multi-row write skew when no single lock or constraint covers the invariant). Reduce deadlocks by locking rows in a consistent key order and locking parent rows before children.

## Job queues with SKIP LOCKED

Supported in PostgreSQL, MySQL 8.0+, and MariaDB 10.6+. Pair with a partial index on `(run_at) WHERE status = 'pending'`, a lease timeout for crashed workers, and an attempt cap.

```sql
WITH next_job AS (
    SELECT id FROM job
    WHERE status = 'pending' AND run_at <= now()
    ORDER BY run_at
    LIMIT 10
    FOR UPDATE SKIP LOCKED
)
UPDATE job SET status = 'running', locked_at = now(), attempts = attempts + 1
FROM next_job
WHERE job.id = next_job.id
RETURNING job.id, job.payload;
```

## Advisory locks, idempotency, and outbox

Use transaction-scoped `pg_advisory_xact_lock` / `pg_try_advisory_xact_lock` in PostgreSQL rather than session-scoped advisory locks (`pg_advisory_lock` or MySQL `GET_LOCK`), because session locks leak across clients under transaction pooling.

Enforce idempotency keys with a unique constraint in the same transaction as the write. On PostgreSQL 19+, return either the inserted or existing row in one statement without a dummy update:

```sql
INSERT INTO payment_request (idempotency_key, amount, currency)
VALUES ($1, $2, $3)
ON CONFLICT (idempotency_key) DO SELECT
RETURNING id, status;
```

Use a transactional outbox table (inserted in the same transaction, relayed asynchronously or via CDC) whenever a commit must emit a message, and make consumers deduplicate because relays provide at-least-once delivery.

## PostgreSQL DDL lock queue trap

An `ACCESS EXCLUSIVE` DDL statement waiting behind one long transaction blocks every subsequent query queued behind it, causing a full table outage even when the DDL itself takes milliseconds. Always set a short `lock_timeout` before DDL on live tables (see [migrations.md](migrations.md)).

| Statement | Lock | Blocks reads | Blocks writes |
| --- | --- | --- | --- |
| `CREATE INDEX CONCURRENTLY`, `VALIDATE CONSTRAINT`, `REPACK (CONCURRENTLY)` | `SHARE UPDATE EXCLUSIVE` | No | No |
| `CREATE INDEX` | `SHARE` | No | Yes |
| `ADD FOREIGN KEY ... NOT VALID` | `SHARE ROW EXCLUSIVE` (both tables, briefly) | No | Yes, briefly |
| `ADD COLUMN`, `DROP COLUMN`, `SET NOT NULL`, `ALTER TYPE`, `RENAME` | `ACCESS EXCLUSIVE` | Yes | Yes |
| `TRUNCATE`, `DROP TABLE`, `VACUUM FULL`, `CLUSTER`, plain `REPACK` | `ACCESS EXCLUSIVE` | Yes | Yes |

PostgreSQL 19 enables `log_lock_waits` by default and adds `pg_stat_lock`. On any version, inspect blocking chains with `pg_blocking_pids(pid)` against `pg_stat_activity` (query in [postgresql.md](postgresql.md)).
