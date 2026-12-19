# History, rewriting, recovery, and bisect

## Rebase options and trailers

Rebase onto `origin/<default>` after `git fetch origin`, not a possibly stale local branch. Use `git pull --ff-only` or `--rebase`, rebase private branches, and merge shared branches. Use `git rebase --onto origin/main <old-base> <topic>` to move a branch off the wrong base, and `--rebase-merges` when merge commits must survive.

Fold fixes with `--fixup=<commit>` (content only), `--fixup=amend:<commit>` (content and message), or `--fixup=reword:<commit>` (message only), then `git rebase --autosquash <base>` (no `-i`). Check every commit builds with `git rebase --exec "<cmd>" origin/main` (runs once per squashed group). Append trailers across a rebased series with `git rebase --trailer="Key: value" <base>` (Git 2.54; implies `--force-rebase`).

Rebase stacked local branches (`a` -> `b`) from the top branch with `git rebase --update-refs origin/main` (skips branches checked out in other worktrees); inspect printed ref updates so unrelated branches do not move unexpectedly. Pass `--autosquash` and `--update-refs` per command rather than changing user config.

## git history and git replay

Experimental `git history` (Git 2.54 to 2.56) edits single commits without a todo list and updates all descendant local branches by default (`--update-refs=head` restricts to `HEAD`; `--dry-run` previews ref updates):

| Subcommand | Version | Notes |
| --- | --- | --- |
| `git history reword <c>` | 2.54 | Replaces message via `GIT_EDITOR` |
| `git history split <c>` | 2.54 | Interactive hunk prompt; avoid in non-interactive runs |
| `git history fixup <c>` | 2.55 | Applies staged changes; `--reedit-message`, `--empty=(drop\|keep\|abort)` |
| `git history drop <c>` | 2.56 | Drops commit and replays descendants |

Limits: aborts on any conflict, rejects histories with merges, cannot drop the root commit, and runs no hooks. Use `git rebase` when conflicts, merges, or hooks matter.

Experimental `git replay` replays commits in a ref transaction without touching the working tree (default since Git 2.53), supports `--revert`, root commits, and dropping newly empty commits (Git 2.54), and adds `--linearize` to drop merges (Git 2.56).

## Range-diff and safe force pushes

Verify pushed rewrites commit by commit (`=` unchanged, `!` diff of diffs, `<`/`>` one-sided):

```sh
git range-diff origin/main ORIG_HEAD HEAD
git range-diff origin/main origin/topic topic
```

Background fetches (from editors or `git maintenance`) update remote-tracking refs and can defeat plain `--force-with-lease`. Pair it with `--force-if-includes` (checks local reflog integration) or pin the expected SHA:

```sh
git push --force-with-lease --force-if-includes origin topic
git push --force-with-lease=topic:<expected-sha> origin topic
```

If rejected, fetch and inspect `git log topic..origin/topic` before integrating.

## Remote branch-chain parity

When a repository promotes commits across chained remotes (for example dev, bare, and prod), treat the chain as one linear history rather than independent targets:

1. Fetch from every upstream or downstream remote before advancing so divergence is caught before pushing.
2. Promote strictly by fast-forward push (`git push <remote> <branch>` without `--force`); never rewrite or force-push commits already published to bare or prod remotes.
3. Keep fixes flowing forward from one shared tip, and confirm parity afterward by comparing `git rev-parse <branch>` against `git ls-remote --heads <remote> <branch>` across every remote in the chain.

## Merge reverts, cherry-pick, cleanup, and inspection

Undo shared merges with `git revert --no-edit -m 1 <merge-commit>` (first parent is the target branch). Re-merging the same branch later will not re-apply those changes unless you revert the revert first. Backport with `git cherry-pick -x <commit>` to record the source hash; note `git cherry-pick --no-commit` intentionally skips `CHERRY_PICK_HEAD` even on conflicts (Git 2.56).

Preview merged-branch cleanup with `git branch --delete-merged 'origin/*' --dry-run` (Git 2.56); it deletes local branches reachable from a matching configured upstream while skipping missing upstreams, worktree checkouts, push-identical upstreams, local bases of kept branches, and `branch.<name>.deleteMerged=false`.

Modern inspection shortcuts: `git last-modified` (Git 2.52, experimental) reports the last commit per path in one pass; `git log -L <range>:<file>` supports `-S`, `-G`, `--diff-filter`, and `--name-only` (Git 2.55); `git log --max-count-oldest=<n>` (Git 2.55) returns the oldest `n` commits in a range.

## Reflog recovery and automated bisect

Unreachable commits stay in reflogs for 30 days by default (90 days reachable). Prefer `git reset --keep` over `--hard` so uncommitted edits are not overwritten.

| Situation | Recovery |
| --- | --- |
| Undo last rebase, reset, or merge | `git reset --keep ORIG_HEAD` (overwritten by next such command) |
| Undo older rewrite or deleted branch | `git reflog show <branch>`, then `git reset --keep <hash>` or `git branch <name> <hash>` |
| Recover staged blobs after hard reset | `git fsck --lost-found`, inspect `.git/lost-found/other/` |
| Recover dropped stash | `git fsck --no-reflogs --unreachable \| awk '/commit/{print $3}' \| xargs git log --merges --no-walk --format='%h %ci %s'`, then `git stash apply <hash>` |

Run automated binary search with an untracked test script (a tracked script changes across checkouts):

```sh
git bisect start --reset-when-found HEAD v1.8.0
git bisect run /tmp/check.sh
```

Script exit codes: `0` good, `1` to `127` except `125` bad, `125` skip untestable commit. `--reset-when-found[=original|found]` (Git 2.56, also on `git bisect run`, incompatible with `--no-checkout`) resets automatically; on older Git run `git bisect reset`. Add `--first-parent` to follow main-line merges only.
