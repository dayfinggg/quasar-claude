# Non-interactive Git and gh

## Environment variables

Set per command or shell session, never in global config, so the user's interactive defaults stay intact.

| Variable | Effect |
| --- | --- |
| `GIT_PAGER=cat` (or `git --no-pager`) | Disables pagers for `log`, `diff`, `show` |
| `GH_PAGER=cat` | Disables pagers for `gh` when a TTY is allocated |
| `GIT_TERMINAL_PROMPT=0` | Fails instead of prompting for HTTP credentials |
| `GCM_INTERACTIVE=0` | Makes Git Credential Manager error instead of opening a prompt |
| `GIT_ADVICE=0` | Suppresses terminal hint blocks |
| `GH_PROMPT_DISABLED=1` | Makes `gh` fail instead of prompting when a TTY is allocated |

In non-TTY shells `gh` already skips pagers, strips color, and fails fast; do not pass `--no-pager` to `gh` (that flag belongs to `git`, not `gh`), and use `GH_PAGER=cat` when a TTY could be allocated. Use `GIT_EDITOR=true` only per command to confirm a prepared message (`git rebase --continue`, `git cherry-pick --continue`), not globally, or `git commit` without a message fails with an empty-message error.

## Messages and editorless commits

Each `-m` starts a new paragraph; for multi-line bodies use `-F <file>` or `-F -` with a quoted heredoc (see the `shell` skill for PowerShell here-strings). Pass `--no-edit` on `git commit --amend`, `git merge`, and `git revert`.

## Rewording, editing, and dropping older commits

On Git 2.54+, `git history reword` rewrites a commit message and updates descendant branches; pass a prepared message via `GIT_EDITOR`. On older Git, `--fixup=reword:<commit>` and `--fixup=amend:<commit>` reject `-m` and `-F`, so `GIT_EDITOR` is the only non-interactive route and the file must begin with `amend! <exact target subject>`:

```sh
printf '%s\n' "New subject" "" "Body." > msg.txt
GIT_EDITOR="cp msg.txt" git history reword <commit>

printf '%s\n' "amend! Old subject" "" "New subject" "" "Body." > msg.txt
GIT_EDITOR="cp msg.txt" git commit --fixup=reword:<commit>
git rebase --autosquash <commit>~
```

`git rebase --autosquash` and `git rebase --exec` run without `-i`. For other todo-list edits, rewrite the todo file with `GIT_SEQUENCE_EDITOR` using the abbreviated hash from `git log -n1 --format=%h <commit>` (Git 2.55 `git history fixup` and Git 2.56 `git history drop` avoid todo lists when no merges, conflicts, or hooks apply):

```sh
t=$(git log -n1 --format=%h <commit>)
GIT_SEQUENCE_EDITOR="sed -i -e 's/^pick $t/drop $t/'" git rebase -i <base>
GIT_SEQUENCE_EDITOR="sed -i -e 's/^pick $t/edit $t/'" git rebase -i <base>
```

## Splitting commits and partial staging

`git history split` and `git add -p` require terminal prompts. Split `HEAD` with `git reset HEAD~1`, commit each subset by explicit path, and reuse the original message on the remainder with `git commit -C ORIG_HEAD` (for an older commit, stop a rebase with `edit`, split, then `GIT_EDITOR=true git rebase --continue`).

Stage selected hunks without `git add -p` by writing the intermediate file state, committing, and then writing the final state, or by editing `git diff -- <path>` and applying with `git apply --cached --recount part.patch`.

## SSH host keys and hung commands

Never put tokens in remote URLs because they persist in `.git/config` and logs. Make SSH fail on passphrases or unknown host keys with `GIT_SSH_COMMAND="ssh -o BatchMode=yes"`; add `-o StrictHostKeyChecking=accept-new` only for a host the user named.

Stop a silently hung Git command and rerun with the missing non-interactive setting above. Exception: do not kill `gh` (or Git using `gh` as credential helper) on a short timeout, because `gh` 2.103+ (default in 2.108) may be refreshing an expiring OAuth token and interrupting it invalidates the refresh token.
