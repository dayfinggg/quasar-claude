---
name: git
description: "Guides non-interactive Git and GitHub CLI workflows for commits, branching, rebasing, conflicts, history, recovery, bisect, worktrees, clones, signing, PRs, and repo setup. Use when running git or gh, committing, pushing, or fixing history."
---

# Git and GitHub CLI

Resolve every `references/` and `scripts/` path from `<skill-dir>`, the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

| Task involves | Read |
| --- | --- |
| State, branch, hooks, signing check | [scripts/repo-state.sh](scripts/repo-state.sh) |
| Non-interactive flags, commits, splitting, SSH | [references/non-interactive.md](references/non-interactive.md) |
| Rebasing, `git history`, `git replay`, bisect | [references/history.md](references/history.md) |
| Conflicts, lock/binary files, rerere | [references/conflicts.md](references/conflicts.md) |
| PRs, checks, reviews, `gh event` | [references/pull-requests.md](references/pull-requests.md) |
| `.gitignore`, `.gitattributes`, LFS, secrets, signing | [references/repo-setup.md](references/repo-setup.md) |
| Worktrees, partial clones, sparse checkout | [references/scale.md](references/scale.md) |
| Windows CRLF, NTFS, locks, UCRT64 | [references/windows.md](references/windows.md) |

## Baseline

- Run `sh <skill-dir>/scripts/repo-state.sh` first; report in-progress operations and check `git version` before Git 2.54-2.56 commands.
- Keep runs non-interactive (`-m`, `-F`, `--no-edit`, `GIT_PAGER=cat`, `GIT_TERMINAL_PROMPT=0`, `GCM_INTERACTIVE=0`, `GH_PAGER=cat`, `GH_PROMPT_DISABLED=1`).
- Never kill `gh` on short timeout during OAuth refresh; aborting burns the token.
- Stage explicit paths, keep shared remotes fast-forward, and never use `--no-verify` or alter global config.

## Related skills

Use `shell` for PowerShell/Git Bash quoting and `MSYS_NO_PATHCONV=1`.
