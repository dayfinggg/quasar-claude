---
name: shell
description: Prevents shell failures across PowerShell 5.1 and 7, Git Bash, bash, and zsh on Windows, Linux, and macOS. Covers quoting, path conversion, non-interactive flags, pagers, encodings, line endings, readiness waits, and native CLI tools like rg, fd, jq, sqlite3, and curl. Use before running shell commands or scripts.
---

# Shell commands

## Identify the shell first

Windows exposes PowerShell and Git Bash side by side, and SSH runs the remote login shell (bash on Linux, zsh on macOS since 10.15). On an unfamiliar host, run `bash scripts/probe.sh` ([scripts/probe.sh](scripts/probe.sh)) or `pwsh -NoProfile -File scripts/probe.ps1` ([scripts/probe.ps1](scripts/probe.ps1), or `powershell.exe`) to inspect OS, shell, aliases, encodings, and tools once.

Treat `powershell.exe` (5.1, Desktop) and `pwsh` (7.6 LTS or 7.7) as distinct shells. Version 5.1 lacks `&&`, `||`, `? :`, `??`, and `$PSNativeCommandUseErrorActionPreference`, aliases `curl`, `wget`, and `sc` to cmdlets, writes UTF-16LE or ANSI by default, and drops embedded `"` in native args.

## Syntax traps across shells

| Task | bash, zsh, Git Bash | PowerShell 7 | Windows PowerShell 5.1 |
| --- | --- | --- | --- |
| Run b on success | `a && b` | `a && b` | `a; if ($?) { b }` |
| One-shot env var | `VAR=x cmd` | `$env:VAR='x'; try { cmd } finally { Remove-Item Env:VAR }` | same as 7 |
| Discard output | `>/dev/null 2>&1` | `*> $null` | `*> $null` |
| Native exit code | `$?` | `$LASTEXITCODE` | `$LASTEXITCODE` |
| Real binary check | `command -v rg` | `Get-Command rg -CommandType Application` | same as 7 |
| Literal multi-line | `<<'EOF'` ... `EOF` | `@'` ... `'@` | same as 7 |

In PowerShell, `2>/dev/null` tries to create `C:\dev\null`, `export` fails, `$env:` persists for the session, and `rm -rf`, `ls -la`, `sort -u`, `where`, and `sc` hit cmdlets or aliases with different flags. Here-strings require `@'` at line end and `'@` at column zero.

## Non-interactive execution, waits, and exit codes

Pass non-interactive flags or attach `</dev/null` instead of hanging on prompts or pagers: `CI=true`, `NO_COLOR=1`, `PAGER=cat`, `MANPAGER=cat`, `GIT_PAGER=cat`, `GH_PAGER=cat`, `GIT_TERMINAL_PROMPT=0`, `GIT_EDITOR=true`, `ssh -o BatchMode=yes -o ConnectTimeout=10`, `sudo -n`, `pwsh -NonInteractive`, `docker exec` without `-t`, and never invoke `less` or `more`. PowerShell `Remove-Item` prompts on non-empty folders even with `-Confirm:$false` without `-Recurse`.

Use readiness waits instead of `sleep` (`docker compose up -d --wait --wait-timeout 120`, `curl -fsS --retry 30 --retry-connrefused --retry-delay 1 --max-time 5`, `pg_isready`, `kubectl wait`, or a bounded liveness-checked loop) and cap hanging commands with GNU `timeout -k 10 300` (exit `124` TERM, `137` KILL).

Enable strict mode (`set -euo pipefail` + `shopt -s inherit_errexit` in bash 4.4+; `$ErrorActionPreference = 'Stop'`, `Set-StrictMode -Version Latest`, and `$PSNativeCommandUseErrorActionPreference = $true` in PowerShell 7.4+). `pwsh -Command` flattens non-zero native exit codes to `1` unless ended with `; exit $LASTEXITCODE`. Non-error exit codes: `grep`/`rg`/`diff` `1`, `jq -e` `1` or `4`, `robocopy` `0` to `7`, `timeout` `124`.

## Windows quoting, path conversion, and native CLIs

PowerShell parses braces, commas, `@`, and backticks, so single-quote args like `'@{u}..HEAD'`, `'HEAD@{1}'`, and `'a,b'`; in `cmd.exe`, prefer `HEAD~1` over `HEAD^` (`^` escapes). Git Bash rewrites POSIX-like args for Windows binaries (`cmd /c dir` becomes `cmd C:/ dir` and hangs); prevent it with `MSYS_NO_PATHCONV=1`, doubled slashes (`//c`), or `cygpath -m`. Forward-slash paths (`C:/Users/me/f.txt`) work in Git Bash, PowerShell, and Windows binaries. Avoid nested cross-shell quoting by running script files or streaming over stdin (`ssh host 'bash -s -- arg1' <<'EOF'`, `pwsh -CommandWithArgs`).

Windows `python3` is often a Store stub exiting `9009` in PowerShell and `49` in Git Bash; use `py` or a verified `python`. Prefer native CLIs (`jq`, `rg`, `fd`, `sqlite3`, `curl`, `awk`, `diff`) over ad-hoc Python or Node one-liners; macOS ships BSD tools (`sed -i ''`, no `date -d`, no `grep -P`) and `/bin/bash` 3.2.

| Tool | Verified flags and version traps |
| --- | --- |
| `rg` (16.0) | Skips `.gitignore`, hidden, binary (`-uu`, `-uuu`); no look-around without `-P`; `-r` is `--replace`; leading `-` needs `-e`/`--`. 16.0 added `-G`/`--glob-not`, `--in`/`--in0`, and `--max-bytes`; on older `rg`, keep `-g '!...'`. |
| `fd` (10.5) | Binary is `fdfind` on Debian/Ubuntu; skips hidden/ignored (`-u` = `-HI`). 10.5 added `--exact` (whole-name literal match, incompatible with `--glob`/`--fixed-strings`) and fires path-separator diagnostics for `/` in patterns (including `--and`). |
| `jq` (1.8) | Pass values via `--arg`/`--argjson` and filters via `-f` (avoids 5.1 quote stripping). 1.8 changed `index`/`indices`/`rindex` to Unicode code points, rejected whitespace in `tonumber` (use `trim`), errored on non-strings in `ltrimstr`/`rtrimstr` and negative `limit`, and stopped `--indent 0` from implying `-c`. |

## Reference files

| File | Read when |
| --- | --- |
| [references/powershell.md](references/powershell.md) | Writing PowerShell, calling native tools or `pwsh` across shells, or supporting 5.1 and 7.x |
| [references/windows-encoding.md](references/windows-encoding.md) | Windows quoting, Git Bash path conversion, cross-shell paths, locks, long paths, encodings, or CRLF bugs |
| [references/bash-zsh.md](references/bash-zsh.md) | Writing bash or zsh scripts, strict-mode holes, macOS BSD tools, zsh 5.10, or SSH scripts |
| [references/non-interactive-processes.md](references/non-interactive-processes.md) | Package managers, non-interactive git/gh/ssh/sudo/docker, detaching servers, waits, timeouts, or killing process trees |
