# Worktrees, partial clones, sparse checkout, and maintenance

## Worktrees

Use `git worktree add -b <topic> ../<dir> origin/<default>` (after `git fetch origin`) instead of stashing or duplicate clones so parallel tasks keep separate working trees and builds while sharing one object store.

Place worktrees outside the main tree (or in an ignored path) so tools do not scan them. Each worktree needs its own dependency install, shares `.git/info/exclude` with the main repo, and cannot check out a branch active in another worktree. Use `--relative-paths` when paths may move (for example in containers). Check `git -C <dir> status` before `git worktree remove --force`, and run `git worktree prune` after manual directory removal.

## Clone types and shallow CI

| Type | Command | Use for |
| --- | --- | --- |
| Blobless | `git clone --filter=blob:none <url>` | Large repos for dev; keeps full commit/tree graph for log and merge-base |
| Treeless | `git clone --filter=tree:0 <url>` | Throwaway CI needing commit history; avoid for dev (`log -- <path>` and `blame` crawl) |
| Shallow | `git clone --depth=1 --single-branch --branch <b> <url>` | One-off CI needing one commit's files only |

Detect shallow CI checkouts with `git rev-parse --is-shallow-repository` and run `git fetch --unshallow` before `log`, `blame`, `merge-base`, `describe`, or rebases.

## Sparse checkout, backfill, and maintenance

For monorepos, pair `--filter=blob:none --sparse` with cone-mode `git sparse-checkout set <dirs...>` (default; non-cone mode is deprecated) and widen the cone before cross-directory builds or searches. Run `git sparse-checkout clean` (Git 2.52, requires cone mode) to remove leftover tracked files outside the cone.

Before history-heavy work (`blame`, `log -p`) in a blobless clone, batch-fetch missing blobs with `git backfill main~100..main -- '*.c'` (Git 2.49 experimental; ranges and pathspecs in 2.54; `--include-edges` default in 2.55; respects `--sparse`). In `blob:limit=` partial clones, `git repack --drop-filtered` (Git 2.56) drops local promisor blobs exceeding the limit.

Run `git maintenance run` (defaults to `geometric` for manual runs since Git 2.54) instead of manual `git gc`, and test thresholds with `git maintenance is-needed --auto` (Git 2.53; exits 0 if needed, 1 otherwise). Run `git maintenance start` only when asked because it installs a persistent OS scheduler job (`stop` and `unregister` undo it).
