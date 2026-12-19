# Resolving conflicts

## Previewing conflicts cleanly

Test whether two branches merge cleanly without modifying the working tree or index with `git merge-tree --write-tree --quiet <branch1> <branch2>` (exits 0 if clean, non-zero on conflict; `--quiet` skips writing most merge objects and exits early).

## Resolution steps

List unmerged paths with `git diff --name-only --diff-filter=U`. Rewrite conflict markers with the common base using `git restore --conflict=zdiff3 <path>` (also resets a bad edit back to markers), and read full stage versions via `git show :1:<path>` (base), `:2:<path>` (ours), and `:3:<path>` (theirs). Inspect both sides' commits with `git log --merge -p -- <path>` so the edit keeps both intents.

After editing, check for leftover markers with `git diff --check`, run the build and tests, stage with `git add --resolved` on Git 2.56+ (stages only unmerged paths without markers, aborts if any markers remain, incompatible with `-u` and `-A`) or explicit `git add <path>` on older Git, and continue (`GIT_EDITOR=true git rebase --continue`, `git commit --no-edit`, or `GIT_EDITOR=true git cherry-pick --continue`).

## Ours and theirs inversion

| Operation | `--ours` / stage 2 | `--theirs` / stage 3 |
| --- | --- | --- |
| `git merge topic` | Current branch | `topic` |
| `git rebase main` | `main` plus replayed commits | Commit being replayed (your work) |
| `git cherry-pick X` | Current branch | `X` |
| `git stash pop` | Current branch | Stash |

## Special cases and rerere

Never hand-merge lock or generated files; pick either side with `git restore --ours` or `--theirs`, regenerate with the owning tool, and stage the result. For binary files, pick one side and record which side won and why. For modify/delete (`UD` or `DU`), check `git log --merge -- <path>` to see whether content moved elsewhere, then apply the change there and `git rm <path>` or restore with `git add <path>`.

Enable rerere per command during repeated rebases (`git -c rerere.enabled=true rebase origin/main`), review auto-applied diffs before staging, and discard bad recordings with `git rerere forget <path>`. Abort with `--abort` and report when a conflict contradicts outside the task scope or breaks tests for unclear reasons.
