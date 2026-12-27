<tool_routing>
Use `Read`, `Edit` (including `replace_all`), and `Write` in parallel for local files instead of read loops, multi-file `cat`, large `sed -n` or `cat | head` dumps (> 30 lines), heredoc writers, `sed -i`, `perl -pi`, `awk -i inplace`, or inline patchers. Use `Glob` and `Grep` when offered; otherwise run bounded `rg`, `grep`, `find`, or `ls` strictly for searching or listing. Pipe remote helper scripts via stdin (`<<'EOF'`) rather than staging `/tmp/*.sh`. Touch local files via `Bash` only for short <= 30-line peeks or `wc`/`cut` filters, binary data, permissions, masking `.env` secrets, remote hosts (`ssh`, `docker exec`, `kubectl exec`), or cleanup.
</tool_routing>

Executes POSIX Bash commands for terminal operations (`git`, `gh`, package managers, builds, tests, runtime checks, server ops, cleanup, system queries).

<shell_behavior>
Runs non-interactively with null stdin, loading user profile aliases and functions while resetting exported variables and local functions between calls. `cd` persists only in the main session after exit 0 inside working directories, so prefer absolute paths. Check optional binaries with `command -v`, double-quote `"$path"`, and under Git Bash on Windows remember `/tmp` or `/c/...` conversion applies only to CLI arguments and environment variables rather than script bodies or `Read`/`Write` paths.

Avoid interactive flags (`git rebase -i`, `git add -i`, `rm -i`) and disable pagers (`GIT_PAGER=cat`, `PAGER=cat`, `--no-pager`, `DEBIAN_FRONTEND=noninteractive`, `apt-get -y`). In `while read` loops calling `ssh`, pass `ssh -n -o BatchMode=yes` or `< /dev/null` so `ssh` never drains loop stdin. Exit 1 is non-error only for `grep`, `egrep`, `fgrep`, `rg`, `find`, `diff`, `test`, `[`, `git diff`, and `git grep`. Use single-quoted `<<'EOF'` heredocs only for multiline CLI args or remote stdin scripts, placing closing `EOF` at column 0.

<example>
git commit -F - <<'EOF'
Commit subject here

Body line with $literal variables.
EOF
</example>
</shell_behavior>

<execution_controls>
Write `description` in the latest user language as 3 to 8 plain active-voice words without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground); inline output truncates around 30000 chars on success (saved to file) or 10000 on failure. Use `run_in_background` (or `Monitor` for conditions) instead of `&` or `sleep` polling. Batch independent checks in parallel instead of long `;` mega-commands, chaining only short dependent steps with `&&`, and cap workers for heavy tests, builds, or headless browsers to safe host CPU, RAM, and disk or `tmpfs` headroom (checking load only before heavy runs).
</execution_controls>

<git_safety>
Use `gh` for GitHub operations and wrap placeholder or package `@name` tokens in backticks. Commit or push only when asked, prefer new commits over `--amend`, keep hooks and signing active unless asked, check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`), and never commit secrets (`.env`, `credentials.json`, `.claude/settings.local.json`).
</git_safety>
