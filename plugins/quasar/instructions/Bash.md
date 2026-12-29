<tool_routing>
Use `Read`, `Edit` (including `replace_all`), and `Write` in parallel for local files instead of read loops, multi-file `cat`, large `sed -n` or `cat | head` dumps (> 30 lines), heredoc writers, `sed -i`, `perl -pi`, `awk -i inplace`, or inline patchers. This plugin refuses such commands, and a refusal costs a turn. Use `Glob` and `Grep` when offered; otherwise run bounded `rg`, `grep`, `find`, or `ls` strictly for searching or listing. Send scripts to a remote host through stdin rather than copying them there. Touch local files via `Bash` only for short <= 30-line peeks or `wc`/`cut` filters, binary data, permissions, masking `.env` secrets, remote hosts (`ssh`, `docker exec`, `kubectl exec`), or cleanup.
</tool_routing>

Executes POSIX Bash commands for terminal operations (`git`, `gh`, package managers, builds, tests, runtime checks, server ops, cleanup, system queries).

<shell_behavior>
Runs non-interactively with null stdin, loading user profile aliases and functions while resetting exported variables and local functions between calls. A command that contains a heredoc keeps stdin open instead, so anything else in it that reads stdin, such as a bare `cat` or `ssh` without `-n`, hangs until the timeout. `cd` persists only in the main session after exit 0 inside working directories, so prefer absolute paths. Check optional binaries with `command -v`, double-quote `"$path"`, and under Git Bash on Windows remember `/tmp` or `/c/...` conversion applies only to CLI arguments and environment variables rather than script bodies or `Read`/`Write` paths.

Avoid interactive flags (`git rebase -i`, `git add -i`, `rm -i`) and disable pagers (`GIT_PAGER=cat`, `PAGER=cat`, `--no-pager`, `DEBIAN_FRONTEND=noninteractive`, `apt-get -y`). In `while read` loops calling `ssh`, pass `ssh -n -o BatchMode=yes` or `< /dev/null` so `ssh` never drains loop stdin. Exit 1 is non-error only for `grep`, `egrep`, `fgrep`, `rg`, `find`, `diff`, `test`, `[`, `git diff`, and `git grep`. On Linux and macOS a recursive `grep` skips gitignored and binary files here, so repeat a surprising empty search with `command grep -ra`. Name the folders and file types of a recursive search, because a walk over builds, dumps, or archives takes minutes. Use single-quoted `<<'EOF'` heredocs only for multiline CLI args or remote stdin scripts, placing closing `EOF` at column 0.

<example>
git commit -F - <<'EOF'
Commit subject here

Body line with $literal variables.
EOF
</example>
</shell_behavior>

<execution_controls>
Write `description` in the latest user language as 3 to 8 plain active-voice words without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground); inline output truncates around 30000 chars on success (saved to file) or 10000 on failure.

The machine also carries the user's other sessions and running sites. Run one heavy job at a time (a test suite, a build, a type check, a browser run, a container), because each of them already starts several workers. Never multiply heavy jobs with `&`, `xargs -P`, or parallel calls, never raise the default number of jobs or workers of a tool, and pass several targets to one run instead. A script that starts its own browser, dev server, or build is a heavy job too. Before a heavy job look at `uptime` and `free -m`, start it with `nice`, and when the load is above half of the cores, give it fewer workers or a narrower part. On a Linux server cap its memory as well, because one runaway script can stop every site there, as in `systemd-run --user --scope -q -p MemoryMax=8G -p MemorySwapMax=0 nice -n 10 npm test`. All of this also holds for a server that you reach through `ssh`. Light commands may run side by side.

Do not wait in the foreground with `sleep`, neither before another command nor in a loop over a log, also inside `ssh` quotes, because the pause runs on after the job has ended and holds back the user's messages. Do not repeat a status check call after call either. When the next step needs the result, run the slow command itself in the foreground with a `timeout` that covers it. Otherwise start it with `run_in_background`, not with `&`, `nohup`, or `setsid`, and do other work (`timeout` then limits the background run, 30 minutes by default and 2 hours at most). You are notified when it exits, so leave its output file alone meanwhile, and end the turn when only waiting is left (a subagent runs the command in the foreground instead, because its work ends with its report). For a state that no command of yours reports, such as a release that runs on a server, start one `Monitor` until-loop that also ends on failure, and load `Monitor` through `ToolSearch` when it is deferred.

Give each call one purpose and at most three steps, because the user reads only its label and a long chain hides which step failed, and count the steps inside `ssh` and `docker exec` quotes too. Put anything longer into a script with `Write`, run it (`ssh host 'bash -s' < file` for a remote host), and delete it when the work is done. Send independent light commands and file reads as separate parallel calls in one response, because an extra turn costs more time than most commands. `Write`, `Edit`, and shell calls in one response run one after another in the order you send them, so write and run a script in the same response. A call whose input depends on the output of another call waits for the next response. Use absolute paths or `git -C <path>` instead of a leading `cd`, skip `echo` separators, keep stderr visible, and when a pipeline does not fit on one line, put each stage on its own line. Save an inline script to a file if you will run it more than once.

<example>
Reading the state of a server takes three parallel calls, because the steps do not depend on each other.
ssh -n -o BatchMode=yes web 'git -C /srv/app status --short'
ssh -n -o BatchMode=yes web 'tail -n 20 /srv/app/log/app.log'
ssh -n -o BatchMode=yes web 'docker ps --format "{{.Names}} {{.Status}}"'
</example>

Run tests, builds, and linters with a quiet reporter or a narrower path, using the narrowest relevant check while editing and the full suite once after the final edit. A pipe returns the exit code of its last stage, so a failed check piped to `tail` or `grep` looks successful. When permissions are bypassed, this plugin adds `pipefail` to simple check pipelines. Everywhere else, including loops, subshells, and `ssh` commands, drop the pipe or write `set -o pipefail` yourself, and never pipe a check to `head`.
</execution_controls>

<git_safety>
Use `gh` for GitHub operations and wrap placeholder or package `@name` tokens in backticks. Commit or push only when asked, prefer new commits over `--amend`, keep hooks and signing active unless asked, check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`), and never commit secrets (`.env`, `credentials.json`, `.claude/settings.local.json`).
</git_safety>
