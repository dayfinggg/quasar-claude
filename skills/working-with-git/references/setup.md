# Repository setup

These rules cover ignore files, attributes, hooks, secrets, configuration, and large repositories. Change the configuration of a user's repository or machine only when the task asks for it.

## Ignore files and attributes

- List build output, dependencies, caches, local environment files, and logs in the `.gitignore` of the project. Editor and system files that only one person has belong in that person's global ignore file.
- An ignore rule does not untrack a file that is already committed. Remove it from the index with `git rm --cached <path>` and commit that.
- Commit a `.gitattributes` with `* text=auto`, so line endings are the same for everyone, and mark binary files as `binary`.
- Keep large binary files out of plain Git. Use Git LFS for them when the project must version them.

## Secrets

- Read the staged diff for keys, tokens, passwords, and private URLs before every commit.
- Keep secrets in the environment or a secret store, and commit an example file with empty values, such as `.env.example`.
- Add a secret scanner such as gitleaks as a pre-commit hook and in the pipeline, when the task is to set the repository up.

## Hooks

- Share hooks through a tool the project versions, such as the pre-commit framework with pinned revisions, because the `.git/hooks` directory is not cloned.
- Check the message format with a commit-msg hook such as commitlint when the project wants Conventional Commits enforced.
- Keep hooks fast. A hook that takes a minute gets bypassed.

## Configuration worth setting

Each line names a setting and what it gives. Set them with `git config set --global <name> <value>`.

- `pull.rebase true` keeps `git pull` from adding merge commits.
- `fetch.prune true` removes remote branches that were deleted.
- `push.autoSetupRemote true` sets the upstream on the first push of a branch.
- `rebase.autoSquash true` and `rebase.autoStash true` apply fixup commits and stash local edits around a rebase.
- `rebase.updateRefs true` moves stacked branches together.
- `merge.conflictStyle zdiff3` shows the common ancestor inside a conflict.
- `rerere.enabled true` remembers how a conflict was resolved and applies it the next time.
- `diff.algorithm histogram` gives clearer diffs of moved code.
- `init.defaultBranch main` names the first branch of a new repository.
- `commit.verbose true` shows the diff while a message is written.

## Signing

- Sign commits and tags where the project requires verified commits. An SSH key is the simplest setup, with `gpg.format ssh`, `user.signingKey <path to the public key>`, and `commit.gpgSign true`.

## Large repositories

- Clone without file contents through `git clone --filter=blob:none <url>` and fetch the contents on demand.
- Check out only the needed directories with `git sparse-checkout set <dir>...`.
- Run `git maintenance start` once, so Git keeps the repository fast in the background.
- Use a shallow clone only in a pipeline that needs no history.
