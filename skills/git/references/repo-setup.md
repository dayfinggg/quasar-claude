# Repository setup, large files, secrets, and SSH signing

## Ignore rules, untracking, and .gitattributes

Keep `.gitignore` project-only; put personal patterns in `.git/info/exclude` (shared across linked worktrees, documented in Git 2.55) or `core.excludesFile` (default `~/.config/git/ignore`). Debug matches with `git check-ignore -v <path>`. Untrack already committed files without deleting local copies via `git rm --cached <path>` in the same commit as `.gitignore`, and warn in the commit body for local config files because other clones delete them on pull.

Enforce line endings in `.gitattributes` instead of `core.autocrlf` (`* text=auto`, `*.sh text eol=lf`, `*.bat text eol=crlf`, `binary`, `-diff`, `linguist-generated`, `export-ignore`). After changing `text` rules, run `git add --renormalize .`, inspect `git status --short` so misdetected binaries get a `binary` rule first, and commit normalization separately.

## Large files, secrets, and config hooks

GitHub warns over 50 MiB and rejects pushes over 100 MiB. Use Git LFS (`git lfs track "<pattern>"` plus `.gitattributes`) only when `filter=lfs` is already present or requested, because enabling LFS changes every clone and `git lfs migrate import` rewrites history. Remove an unpushed accidental binary with `git rm --cached <path>` and `git commit --amend --no-edit`.

Strip an unpushed secret by amending or rebasing and verify with `git log -p`. If GitHub push protection blocks a push, remove the secret from every listed commit and never use the bypass link yourself. Treat any pushed secret as leaked and report it at once for rotation; `git filter-repo --sensitive-data-removal` is only for unrotatable data with user coordination because it rewrites history and leaves forks and caches untouched.

Since Git 2.54 (parallel execution in Git 2.55), hooks can also live in Git config (`hook.<name>.event`, `hook.<name>.command`); `repo-state.sh` reports both file and config hooks.

## SSH signing

When signing fails, report the error instead of disabling `commit.gpgSign`, because protected branches reject unsigned commits.

| Error | Cause |
| --- | --- |
| `Couldn't load public key` or `No such file` | `user.signingKey` points to a missing file |
| `agent refused operation` or passphrase prompt | Protected key is not loaded in `ssh-agent` |
| `gpg failed to sign the data` | `gpg.format` is unset, so Git invokes GPG |

Configure SSH signing only when requested (mutates global config). Register the key separately as a signing key on GitHub, and set `gpg.ssh.allowedSignersFile` (`user@example.com namespaces="git" ssh-ed25519 ...`) so local `git verify-commit` and `git verify-tag` do not fail with no matching principal:

```sh
git config set --global gpg.format ssh
git config set --global user.signingKey ~/.ssh/id_ed25519.pub
git config set --global commit.gpgSign true
git config set --global tag.gpgSign true
git config set --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
gh ssh-key add ~/.ssh/id_ed25519.pub --type signing --title "Signing key"
```

Rewriting commits (rebase, amend, cherry-pick, `git history`) replaces their signatures with yours or drops them if signing is off.
