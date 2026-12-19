# Data migration, verification, and rollback boundaries

## Contents

- Coordinating schema and data moves
- PostgreSQL migration methods
- Four-layer data verification
- Rollback plans and points of no return

## Coordinating schema and data moves

Apply parallel change (expand, migrate, contract) whenever moving data or changing schemas under live traffic: expand the target schema or destination store, dual-write or replicate and backfill, verify parity, switch reads and writes, and contract legacy structures only in a subsequent release after the rollback window closes. Keep lock-safe schema DDL mechanics in the `database` skill; this file covers cross-instance data cutover, upgrade mechanics, and verification.

## PostgreSQL migration methods

Sequence replication notes below apply to PostgreSQL 19+; older supported majors require manual sequence sync after write freeze.

### Logical dump and restore (`pg_dump` and `pg_restore`)

Use custom (`-Fc`) or directory (`-Fd`) formats rather than plain SQL so `pg_restore` can reorder objects, filter items, and parallelize loads.

- Parallel dump (`pg_dump -Fd -j <n>`) requires `n + 1` connections and synchronized snapshots. A concurrent exclusive lock (`ALTER TABLE`, `TRUNCATE`) on any queued table aborts the dump because workers take `ACCESS SHARE` with `NOWAIT` to prevent deadlocks; schedule parallel dumps outside DDL windows.
- `pg_restore` continues past errors by default and only prints an error count at the end. Always pass `--exit-on-error` (or `--single-transaction`, which implies `--exit-on-error` and guarantees all-or-nothing atomicity, though it cannot combine with `--jobs` or `--create`).
- Pass `--no-owner` (`-O`) when restoring as a non-superuser role, and combine `--clean --if-exists` only when intentionally replacing objects in an existing database.

```bash
pg_dump -Fd -j 4 --no-owner -f /var/tmp/migration_dump "$SRC_URI"
pg_restore -d "$DST_URI" --single-transaction --no-owner /var/tmp/migration_dump
```

### Logical replication cutover

Logical replication streams row changes transactionally across different major versions or operating systems with minimal cutover downtime.

1. Export and load schema first (`pg_dump --schema-only`) because DDL is not replicated. Apply additive DDL on the subscriber before the publisher during the migration window to avoid apply errors.
2. Confirm restrictions before choosing logical replication: large objects, views, materialized views, and foreign tables are not replicated; `TRUNCATE` fails on the subscriber if cascaded foreign-key tables sit outside the subscription; `REPLICA IDENTITY FULL` cannot apply `UPDATE`/`DELETE` on columns lacking default B-tree or Hash operator classes (ensure primary keys or unique replica identities exist).
3. Handle sequences explicitly because incremental sequence increments are never replicated. On PostgreSQL 19+ publishers, publish sequences with `CREATE PUBLICATION ... FOR ALL SEQUENCES` and run `ALTER SUBSCRIPTION <sub_name> REFRESH SEQUENCES` right after freezing writes on the publisher. Do not trust LSN equality (`pg_subscription_rel.srsublsn` vs `pg_get_sequence_data`) alone to skip a refresh: sequences cache values in memory (typically 32) before advancing WAL LSN, so small drift is invisible to LSN checks. On publishers older than 19, copy sequence values manually via SQL or `pg_dump` after write freeze.
4. When upgrading an existing logical replication cluster with `pg_upgrade`, all members must be 17.0 or later (older logical slots and subscription dependencies are silently ignored). Disable subscriptions (`ALTER SUBSCRIPTION ... DISABLE`) before upgrading the publisher, drain all pending transactions, verify `pg_replication_slots.conflicting` is `false`, and ensure subscriber tables in `pg_subscription_rel` are in state `i` or `r`.

### In-place major upgrade (`pg_upgrade`)

Always run the new version's `pg_upgrade` binary with `--check` first, passing the exact transfer flag (`--link`, `--clone`, `--copy-file-range`, or `--swap`) so mode-specific checks execute while the old server can still run (use distinct `-p` and `-P` ports when checking a live old cluster).

| Mode | Speed / space | Old cluster safety and revert rule |
| --- | --- | --- |
| `--copy` (default) | Slowest / 2x disk | Old cluster stays untouched; restart old cluster to revert |
| `--clone` | Near-instant / CoW | Uses reflinks (Linux 4.5+ Btrfs/XFS, macOS APFS); old cluster stays untouched |
| `--link` (`-k`) | Near-instant / 1x disk | Appends `.old` to old `pg_control`; safe to rename back only before starting new cluster; once new cluster starts, restore from backup |
| `--swap` | Fastest on many relations | Destructively moves data dirs once transfer starts; pair with `--sync-method=fsync`; restore from backup if it passes the destructive notice |

After starting the new cluster, run every generated rebuild script before serving traffic to affected tables. Although `pg_upgrade` transfers most optimizer statistics, run `vacuumdb --all --analyze-in-stages --missing-stats-only --jobs=<n>` first and then `vacuumdb --all --analyze-only --jobs=<n>` to refresh missing and cumulative statistics. For link-mode streaming standbys, upgrade standbys without running `pg_upgrade` there by running `rsync --archive --delete --hard-links --size-only --no-inc-recursive` from the primary against both old and new cluster dirs (and tablespaces) before starting either server.

## Four-layer data verification

Never cut over production traffic on exit code `0` alone. Verify migrated data across four layers:

1. Schema and object parity: compare table lists, row-level constraints, indexes, triggers, sequences, and grants between source and destination.
2. Exact row counts: compare `COUNT(*)` per table across source and destination (inside a consistent snapshot or after write freeze).
3. Content checksums: compute deterministic aggregate hashes over ordered primary-key chunks (for example `md5(string_agg(t::text, '' ORDER BY id))` or per-chunk column hashes) to catch encoding, truncation, timezone, or float rounding drift.
4. Stratified sample and parallel run: spot-check boundary records (oldest, newest, NULL-heavy, Unicode, multi-tenant edge cases) and run read-only application smoke or shadow queries against the destination before enabling writes.

## Rollback plans and points of no return

Document the trigger thresholds (error rate, p99 latency, failed smoke checks, data mismatch), exact rollback commands, and owner before starting cutover.

| Operation | Reversible rollback | Point of no return |
| --- | --- | --- |
| App release / blue-green / symlink | Flip router or symlink back to prior release ID | Incompatible data written to shared store by new code |
| `nginx` binary upgrade | `HUP` old master + `QUIT` new master | Sending `QUIT` to old master |
| DNS cutover (low TTL) | Restore old A/AAAA/CNAME values | Cached old/new split writes if both origins accept writes |
| Schema migration | Roll back app while expanded schema stays compatible | Contract release dropping old columns/tables |
| `pg_upgrade --link` | Remove `.old` from old `pg_control` | Starting the new PostgreSQL cluster |
| `pg_upgrade --swap` | Restart old cluster if aborted pre-transfer | Transfer phase begins (destructive modification notice) |
| Data consolidation of several systems | Switch traffic back before new writes | First production write committed exclusively on new database |

Never pass a point of no return without a verified, restorable backup (or PITR WAL target) and explicit acceptance on staging or read-only production verification.
