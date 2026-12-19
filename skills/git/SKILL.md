---
name: git
description: Guides non-interactive Git and GitHub CLI workflows covering commits, branching, rebasing, merging, conflicts, history rewriting, recovery, bisect, worktrees, partial clones, signing, PRs, and repo setup. Use when running git or gh, committing, pushing, managing PRs, resolving conflicts, or fixing repo history.
---

# Git and GitHub CLI

Check `git version` from the state script before using experimental Git 2.54-2.56 commands (`git history`, `git replay`, `git add --resolved`, `git branch --delete-merged`, `git bisect start --reset-when-found`, `git config set`), and fall back on older Git.

## State first

Run `sh scripts/repo-state.sh` from this skill directory inside the target repository ([scripts/repo-state.sh](scripts/repo-state.sh)) before the first change to inspect branch, upstream, operations in progress, file counts, hooks, signing, line endings, and recent subjects. Finish or report any in-progress operation before new work, leave unrelated edits unstaged, and take only the commit message language from recent subjects.

## Non-interactive execution

Pass inputs via flags (`-m`, `-F <file>`, `--no-edit`) and prefix `--continue` steps with `GIT_EDITOR=true` so no editor hangs. Pass `--no-pager` or set `GIT_PAGER=cat`, `GH_PAGER=cat`, `GIT_TERMINAL_PROMPT=0`, `GCM_INTERACTIVE=0`, `GIT_ADVICE=0`, and `GH_PROMPT_DISABLED=1` to fail fast without paging or prompts. Avoid interactive commands (`git add -p`, `git rebase -i` without `GIT_SEQUENCE_EDITOR`, `git history split`, `git mergetool`).

Do not kill `gh` (or Git when `gh` is the credential helper) on a short timeout, because interrupting an expiring OAuth token refresh (default since `gh` 2.108) burns the refresh token and forces re-login.

## Modern commands

| Replace | Use | Version or note |
| --- | --- | --- |
| `git checkout <branch>`, `-b` | `git switch`, `git switch -c` | Stable since 2.51 |
| `git checkout -- <f>`, `reset HEAD <f>` | `git restore <f>`, `--staged <f>` | Avoids accidental branch switch |
| `git push --force` | `git push --force-with-lease --force-if-includes` | Safe after background fetches |
| `git rebase -i` for fixes | `git commit --fixup=<c>`, `git rebase --autosquash <base>` | Editorless folding |
| `git rebase -i` for one commit | `git history reword\|fixup\|drop` | 2.54-2.56, experimental |
| Per-branch stack rebase | `git rebase --update-refs` | Moves stacked branches together |
| `git add -u` after conflicts | `git add --resolved` | 2.56+, aborts on markers |
| Scripted merged-branch delete | `git branch --delete-merged 'origin/*' --dry-run` | 2.56+, protects active work |
| `git bisect` plus manual reset | `git bisect start --reset-when-found` | 2.56+, auto-resets on finish |
| `git config -l`, `<k> <v>` | `git config list`, `git config set <k> <v>` | Official syntax since 2.54 |
| `git whatchanged`, `filter-branch` | `git log --raw`, `git filter-repo` | Deprecated / replaced |
| `--depth=1` clone for dev | `git clone --filter=blob:none` plus cone sparse checkout | Preserves full history |
| `-s recursive`, manual `git gc` | omit `-s` (`ort`), `git maintenance run` | `geometric` default since 2.54 |

## Commits, branches, and remote parity

Keep atomic commits that build and pass tests; stage explicit paths and inspect `git diff --cached` before committing. Write an imperative, capitalized subject without a trailing period (<=50 chars, 72 hard cap), a 72-char wrapped body explaining why when non-obvious, and no type prefix unless a hook or CI requires it. Match recent commit language, or English when empty or mixed.

Branch from updated remote default with `git fetch origin` and `git switch -c <topic> --no-track origin/<default>`. Use `git pull --ff-only` or `--rebase`, rebase private branches, merge shared branches, and verify pushed rewrites with `git range-diff origin/<default> ORIG_HEAD HEAD`. Preserve remote branch-chain parity across multi-remote setups (such as dev, bare, and prod): keep histories strictly fast-forward aligned from one shared tip, never force-push or diverge published remotes, and confirm matching SHAs after promotion. Do not bypass hooks (`--no-verify`), disable signing, or edit global or system config; use `git -c` or env vars instead.

For PowerShell and Git Bash quoting, here-strings, and `MSYS_NO_PATHCONV=1` path conversion, use the `shell` skill.

## Reference files

| Read when | File |
| --- | --- |
| Rewording, splitting, dropping, partial staging, SSH host keys, or hung commands | [references/non-interactive.md](references/non-interactive.md) |
| Rebasing, `git history`, `git replay`, safe force push, remote parity, reflog, or `git bisect` | [references/history.md](references/history.md) |
| Resolving conflicts, lock or binary files, rerere, or `git merge-tree` checks | [references/conflicts.md](references/conflicts.md) |
| PRs, checks, `gh event listen`, review comments, `--attach`, `--worktree`, or `gh repo read-file` | [references/pull-requests.md](references/pull-requests.md) |
| `.gitignore`, `.git/info/exclude`, `.gitattributes`, LFS, secrets, or SSH signing | [references/repo-setup.md](references/repo-setup.md) |
| `git worktree`, partial clones, cone sparse checkout, `git backfill`, or `git maintenance` | [references/scale.md](references/scale.md) |
| Windows CRLF, NTFS traps, file locks, `index.lock`, or Git for Windows UCRT64 paths | [references/windows.md](references/windows.md) |
