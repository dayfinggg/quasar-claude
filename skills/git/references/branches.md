# Branches, pushes, and pull requests

These rules cover a new branch, a push, a pull request, a merge method, a tag, and a release. Short branches that merge fast cause few conflicts, and a long-lived branch drifts from the main branch a little more every day.

## Branches

- Start each piece of work on its own branch, cut from the fresh main branch with `git fetch` and `git switch -c <name> origin/main`. Use `git switch` to move between branches and `git restore` to bring back files.
- Name a branch by type and purpose in lower case with hyphens, as in `feat/csv-export` or `fix/total-rounding`, and add the issue number when there is one, as in `fix/412-total-rounding`.
- Keep a branch to one purpose and merge it within a day or two. A branch that waits longer gets the main branch brought in every day.
- Split a large task into branches that each leave the main branch working, and hide an unfinished feature behind a flag in place of keeping it on a branch for weeks.
- Stack a branch on another only when the second change needs the first, and move the whole stack with `git rebase --update-refs`.
- Work on two branches at once through `git worktree add <path> <branch>`, which gives each branch its own directory.
- Delete a branch after it is merged, with `git branch -d` locally and `git push origin --delete <name>` on the remote.

## Pushing

- Push a new branch with `git push -u origin <name>`.
- Push to a shared branch only by fast-forward. When the push is rejected, fetch and integrate first.
- After you rewrite commits of your own pushed branch, push with `git push --force-with-lease --force-if-includes`. That pair refuses the push when the remote holds commits you have not seen, and a plain `--force` deletes them.
- Never force-push the main branch or a branch that others work on.

## Pull requests

- Keep a pull request to one purpose and small. About a hundred changed lines review well, and a thousand are too many, so split what grows past a few hundred.
- Write the title in the Conventional Commits format, since a squash merge turns it into the commit subject.
- Say in the description what changes and why, how it was checked, and which issue it closes, and point out what a reviewer should look at first.
- Bring in the fresh main branch and run the project's checks right before you open or update a pull request, because a pull request that conflicts or fails its checks is rarely merged.
- Read your own diff before you ask for review, and open a draft while the work is unfinished.
- Answer review comments with new commits while the review runs, so the reviewer sees what changed, and tidy the commits before the merge.

## Merge method

- Follow the method that the repository has configured, and choose by the shape of the branch where the choice is free.
- Squash a branch whose commits are steps of one change. The result is one commit with the title of the pull request.
- Rebase or fast-forward a branch whose commits are each a clean change of its own, so every commit lands on the main branch.
- Make a merge commit with `git merge --no-ff` where the branch as a unit must stay visible, as with a release branch or a long-lived integration branch.

## Tags and releases

- Mark a release with an annotated tag in Semantic Versioning form, as in `git tag -a v1.4.0 -m "v1.4.0"`, and push it with `git push origin v1.4.0`.
- Derive the version from the commits since the last tag. A breaking change raises the major number, a `feat` raises the minor number, and a `fix` raises the patch number.
- Never move or reuse a pushed tag. Publish a new version.
