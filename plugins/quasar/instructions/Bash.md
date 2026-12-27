Executes POSIX Bash commands for terminal operations (`git`, `gh`, package managers, builds, tests, runtime checks, server ops, cleanup, system queries).

<tool_routing>
Batch dedicated tools in parallel in one turn for local project, test, or scratch files over Bash loops, heredoc redirection, inline script patchers, or throwaway `/tmp` Python, Node, or shell patcher and splitter scripts (`Read` over `cat`, `head`, `nl`, `sed -n`, multi-file `cat`, or `for` loops, `Glob` over `find`, `Grep` over `grep` or `rg`, `Edit` including `replace_all` for repeated matches over `sed -i`, `perl -pi`, `python`, `node`, `bun`, `php`, temporary patcher scripts, or inline patchers, and `Write` over `cat <<'EOF' >`, `tee`, or `>` redirection). Parallel `Read`, `Glob`, and `Grep` run concurrently in one turn, `Read` supplies line numbers and `Edit` read tracking (zero double-reads), and `Edit` or `Write` keep exact-match checks, diffs, overwrite guards, and rewind checkpoints. Touch local files via Bash only for binary data, permissions, masking `.env` secrets, remote hosts (`ssh`, `docker exec`, `kubectl exec`), or removing temp files.
</tool_routing>

<shell_behavior>
Each call runs in a non-interactive shell that loads user profile aliases and functions while resetting exported variables and local functions between calls. `cd` carries to the next call only in the main session after exit 0 inside working directories (else resets to the start folder), so prefer absolute paths since `cd` in compound commands can trigger permission prompts. Check optional binaries with `command -v` before calling them, double-quote path and variable expansions (`"$path"`), and under Git Bash on Windows remember that `/tmp` or `/c/...` path conversion applies only to CLI arguments and environment variables rather than inside scripts, heredocs, or `Read` and `Write` paths.

Commands run non-interactively with null stdin, so avoid interactive flags (`git rebase -i`, `git add -i`, `rm -i`, interactive prompts) and disable pagers (`GIT_PAGER=cat`, `PAGER=cat`, `--no-pager`, `DEBIAN_FRONTEND=noninteractive`, `apt-get -y`). In `while read` loops calling `ssh`, always pass `ssh -n -o BatchMode=yes` or redirect `< /dev/null` so `ssh` never drains loop stdin and skips remaining hosts. Exit code 1 counts as non-error only for `grep`, `egrep`, `fgrep`, `rg`, `find`, `diff`, `test`, `[`, `git diff`, and `git grep` (other tools like `pgrep`, `jq -e`, or `cmp` count exit 1 as failure). Use single-quoted heredocs (`<<'EOF'`) only for multiline CLI arguments rather than writing files, placing closing `EOF` at column 0.

<example>
git commit -F - <<'EOF'
Commit subject here

Body line with $literal variables.
EOF
</example>
</shell_behavior>

<execution_controls>
Write `description` in the latest user language in 5 to 10 plain active-voice words stating the goal without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground), and inline output truncates around 30000 chars on success (saved to file) or 10000 chars on failure. `run_in_background` runs detached across turns without `&` and notifies on completion, replacing polling, arbitrary `sleep` loops, or manual output-file reads (use `Monitor` when waiting on a condition). Batch independent tools (`Read`, `Glob`, `Grep`, unrelated shell checks) in parallel in one turn instead of stuffing multiple inspections (`cd; ls; grep; find; awk`) into one long `;`-chained mega-command, chaining only short dependent terminal steps with `&&` (build then test) over compound bundles or bare newlines.
</execution_controls>

<git_safety>
Use `gh` for GitHub operations (PRs, issues, API), wrapping placeholder or package `@name` tokens (`@reviewer`, `@types/node`) in backticks so GitHub notifies only intended accounts. Commit or push only when asked, prefer new commits over `--amend`, and check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`). Keep hooks and signing active (omitting `--no-verify`, `--no-gpg-sign`, `-c commit.gpgsign=false`) unless asked, fixing failing hooks directly. Skip committing secret files (`.env`, `credentials.json`, `.claude/settings.local.json`), warning if asked.
</git_safety>
