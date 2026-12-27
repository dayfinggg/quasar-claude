---
name: git-workflow
description: Load before staging, committing, rebasing, merging, opening pull requests, bisecting regressions, untangling branches, or inspecting large repository diffs and logs. Covers atomic commits, conflict resolution, recovery, worktrees, and releases. Skip for normal code edits, architecture design (use software-architecture), or debugging without Git history ops (use systematic-debugging).
---

<scope_and_calibration>
Apply this guidance strictly within the requested Git, branch, PR, conflict, release, or history task without unsolicited cleanups, history rewrites, or global config edits. Match repository conventions for branch naming, commit format, merge method, and governance before defaults.
</scope_and_calibration>

<token_efficient_inspection>
Inspect repository state progressively from compact summaries to targeted hunks (`git status --short --branch`, `git log --oneline -n 20`, `git diff --stat`, `git diff --staged --stat`, `git diff --name-status`, `git show --stat`, adding `--no-pager`). Drill into target files via `--` pathspecs, `-L` line ranges, or negative pathspecs excluding lockfiles and generated artifacts before reading full patches. Use `--diff-algorithm=histogram` when default diffs scramble moved blocks or braces, and skip back-to-back `git status` polls when nothing mutated.
</token_efficient_inspection>

<atomic_commits_and_staging>
Stage explicit file paths instead of blind whole-tree adds (`git add -A` or `git add .`) and verify `git status --short` plus `git diff --staged --stat` before committing so scratch files, build outputs, lockfile drift, and secrets stay out of history. Keep each commit atomic around one logical concern that builds and passes checks, separating mechanical refactors from behavioral fixes.

Match repo commit conventions, defaulting to Conventional Commits (imperative subject under 72 chars without trailing period; optional wrapped body explaining motivation and trade-offs rather than narrating the diff). Run Git non-interactively with `-m`, `-F`, or `--no-edit`, passing multiline messages via single-quoted PowerShell here-strings or quoted POSIX heredocs.
</atomic_commits_and_staging>

<branching_integration_and_worktrees>
Keep branches short-lived and single-concern. Use stacked diffs only for genuinely sequential layers, aligning dependent local branches with `git rebase --update-refs` (noting branches checked out in linked worktrees do not auto-update). Match repo merge policy (squash, rebase/fast-forward noting remote rebases drop author commit signatures where enforced, `--no-ff`, or merge queues).

Rewrite only unshared local commits and use `git revert` on shared or reviewed branches, pairing `--force-with-lease` with `--force-if-includes` on approved personal force-pushes so fetched remote commits cannot be overwritten. Prefer `git switch` (`-c` to create) and `git restore` (`--staged`, `--worktree`, `--source`) over `git checkout`. Isolate parallel work in `git worktree` checkouts (accounting for unshared gitignored `.env` files and local deps) and remove them with `git worktree remove` and `git worktree prune`.
</branching_integration_and_worktrees>

<conflicts_recovery_and_forensics>
Start merges, rebases, and cherry-picks from a clean tree after `git fetch` or `git pull --ff-only`. Resolve conflicts with `zdiff3` three-way ancestor markers and `rerere`, testing resolved files before staging rather than blindly picking `--ours` or `--theirs` outside binary or generated assets.

Use `git reflog` to recover after bad resets, rebases, or deleted branches by cutting a backup branch at the recorded `HEAD` first, create a branch with `git switch -c` before committing from detached `HEAD`, prefer `git stash apply` over `git stash pop` (avoiding `git stash -u` in shared dirty worktrees where unrelated untracked files sit alongside yours), and check for active Git processes before removing `.git/index.lock`. Automate regression hunting with `git bisect run` (closing with `git bisect reset`), trace origins with `git blame -w -C -C -C` honoring `.git-blame-ignore-revs`, and search symbol changes with `git log --follow -S` or `-G`.
</conflicts_recovery_and_forensics>

<non_obvious_traps>
Never run `git commit --amend` after a failed `pre-commit` hook because failed hooks create no commit, so `--amend` silently rewrites the prior commit. Treat any already-pushed credential as compromised and advise immediate rotation alongside history cleanup. Use signed or annotated tags (`git tag -s` or `-a`) for releases.
</non_obvious_traps>
