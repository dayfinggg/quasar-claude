# Merges, rebases, and conflicts

These rules cover a merge, a rebase, a cherry-pick, a pull, and a conflict. Rebasing rewrites commits and merging records that two lines of work met, so the choice depends on who else has the commits.

## Merge or rebase

- Rebase commits that only you have, onto the fresh main branch, with `git fetch` and `git rebase origin/main`. The branch then reads as if it started from today's main branch.
- Merge when the commits are already shared. Never rebase commits that others have based work on, because their copies and yours then diverge.
- Bring the main branch into a branch that others also use with `git merge origin/main`.
- Update a local branch with `git pull --rebase` when you have local commits and with `git pull --ff-only` when you have none. A plain `git pull` adds a merge commit that says nothing.
- Start from a clean working tree. Commit the work in progress or set it aside with `git stash push -u -m "<label>"`.
- Copy a single commit to another branch with `git cherry-pick -x <hash>`, which records where it came from.

## Resolving a conflict

- Read both sides and their common ancestor before you edit. `git status` lists the files, `git diff` shows the conflict, and `git log --merge -p <file>` shows the commits that collide.
- Keep the intent of both changes. Taking one side whole with `--ours`, `--theirs`, or `-X ours` throws away the other change, so do that only when the other change is truly obsolete.
- During a rebase the names are swapped. "Ours" is the branch you rebase onto and "theirs" is your own commit.
- Do not merge a lockfile or a generated file by hand. Take one side and run the tool that produces the file.
- After the edit, check that no marker is left with `git diff --check`, run the tests, stage the files with `git add`, and finish with `git merge --continue` or `git rebase --continue`.
- When the resolution goes wrong, return to the state before with `git merge --abort` or `git rebase --abort` and start again.
- Compare a rebased branch with its old version through `git range-diff <old-base>..<old-tip> <new-base>..<new-tip>` before you push it.

## Commands that wait for an editor

- A command that opens an editor hangs in a session without a keyboard. Set `GIT_EDITOR=true` for `git merge --continue`, `git rebase --continue`, and `git revert`, or pass `--no-edit` where the command has it.
- Do not run `git rebase -i`. Mark fixes with `git commit --fixup=<hash>` and apply them with `git rebase --autosquash <base>`, which needs no editor.
