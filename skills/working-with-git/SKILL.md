---
name: working-with-git
description: Holds the rules for work in Git. Use before every commit, branch, merge, rebase, push, pull request, conflict, or undo in a Git repository, also for one small commit, because these rules are stated nowhere else in the session. Leads to short rule files on splitting work into commits, commit messages in the Conventional Commits format, branches and pull requests, merging and rebasing with conflict resolution, undoing and recovery, and repository setup with ignore files, hooks, and secrets.
---

# Working with Git

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A good history is a series of small commits that each do one thing and say why, on short branches that reach the main branch fast, so a reviewer reads each change in minutes and any commit can be found, reverted, or released alone.

## Steps

1. Read `references/commits.md` in full before the first commit of a task. It holds the rules for what goes into one commit and for the commit message.
2. Check the task against every line below, and read the file of each line that fits, in full, before you run the first command of that kind.
   - `references/branches.md` for a new branch, a push, a pull request, a merge method, a tag, or a release
   - `references/integration.md` for a merge, a rebase, a cherry-pick, a pull, or a conflict
   - `references/undo.md` for undoing a change, rewriting commits, recovering lost work, or finding the commit that broke something
   - `references/setup.md` for ignore files, attributes, hooks, secrets, configuration, or a large repository
3. Run `git status` and `git log --oneline -10` before the first change, so you know the branch, its state, and the language of the earlier commit messages.
4. Do the work by the rules you read.
5. Check the result with `git status` and `git log`, and for a rewrite compare the old and the new tree.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. Write every commit message in the format of `references/commits.md`, and take from the project's earlier commits only the language they are written in.
