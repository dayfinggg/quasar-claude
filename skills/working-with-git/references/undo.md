# Undoing, rewriting, and recovering

These rules cover undoing a change, rewriting commits, recovering lost work, and finding the commit that broke something. The first question is always whether the commits are pushed, because shared history is corrected with new commits and private history may be rewritten.

## Which command undoes what

- An edit that is not staged is discarded with `git restore <file>`. The edit cannot be brought back, so read `git diff <file>` first.
- A staged file is unstaged with `git restore --staged <file>`, and its content stays.
- The last commit, not pushed, is corrected with `git commit --amend`.
- The last commit, not pushed, is taken apart with `git reset --soft HEAD~1`, which keeps its changes staged.
- A pushed commit is undone with `git revert <hash>`, which adds a commit that reverses it. For a merge commit add `-m 1`.
- A file is brought back from another commit with `git restore --source=<hash> <file>`.
- Work in progress is set aside with `git stash push -u -m "<label>"` and brought back with `git stash pop`.

## Rewriting commits that are not pushed

- Rewrite only commits that nobody else has. Once a commit is pushed to a shared branch, correct it with a new commit.
- Mark the current tip with `git branch backup/<name>` before a rewrite, and delete that branch when the result is checked.
- Fold a correction into an earlier commit with `git commit --fixup=<hash>` and `git rebase --autosquash <base>`.
- Rebuild a messy series from scratch with `git reset --soft <base>`, then `git restore --staged .`, then one commit for each logical change by the rules of `commits.md`.
- After a rewrite the content must be the same. `git diff backup/<name> HEAD` prints nothing when it is.

## Commands that destroy work

- `git reset --hard`, `git clean -fd`, `git restore .`, `git checkout -- .`, `git branch -D`, `git stash drop`, and a forced push delete work that may exist nowhere else. Run `git status` first, and ask the user before you run one on work you did not create in this task.
- Do not use one of them to get past an obstacle. An unknown file in the working tree may be the user's unfinished work.

## Recovering

- A commit that seems lost is still in the reflog for weeks. Find it with `git reflog` and bring it back with `git switch -c <name> <hash>`.
- A branch deleted by mistake is restored the same way, from the hash in `git reflog`.
- A stash dropped by mistake is found with `git fsck --lost-found`.

## Finding the commit that broke something

- Search with `git bisect start`, `git bisect bad`, and `git bisect good <hash>`, and let Git run the check with `git bisect run <command>`, where the command exits with zero on a good commit.
- Mark a commit that cannot be tested with `git bisect skip`, and end with `git bisect reset`.
- Find who last changed a line with `git blame -w -C <file>`, and the history of a function with `git log -L :<function>:<file>`.

## A secret in the history

- Revoke the secret first. A secret that was pushed is compromised even after it is removed.
- Remove it from the history with `git filter-repo`, since `git filter-branch` is no longer recommended, and tell everyone who has a clone.
