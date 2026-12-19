---
name: shell
description: "Prevents shell failures across PowerShell 5.1/7, Git Bash, bash, and zsh on Windows, Linux, and macOS covering quoting, path conversion, non-interactive flags, encodings, waits, and CLI tools like rg, fd, and jq. Use before running shell commands or scripts."
---

# Shell commands

Resolve every `references/` and `scripts/` path from `<skill-dir>`, the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

| Task involves | Read |
| --- | --- |
| Probing host, shell, tools (POSIX) | [scripts/probe.sh](scripts/probe.sh) |
| Probing host, PowerShell, tools (Windows) | [scripts/probe.ps1](scripts/probe.ps1) |
| PowerShell 5.1/7.x syntax, aliases, `pwsh` | [references/powershell.md](references/powershell.md) |
| Windows quoting, MSYS paths, encodings, CRLF | [references/windows-encoding.md](references/windows-encoding.md) |
| bash/zsh strict mode, BSD tools, SSH | [references/bash-zsh.md](references/bash-zsh.md) |
| Non-interactive flags, daemons, waits, timeouts | [references/non-interactive-processes.md](references/non-interactive-processes.md) |
| `rg`, `fd`, `jq` traps and exit codes | [references/cli-tools.md](references/cli-tools.md) |

## Baseline

- Probe unfamiliar hosts once via `bash <skill-dir>/scripts/probe.sh` or `pwsh -NoProfile -File <skill-dir>/scripts/probe.ps1` (or `powershell.exe`); separate 5.1 from 7.x.
- Run non-interactively (`</dev/null`), enable strict mode, and replace `sleep` with bounded waits and `timeout`.
- Pass complex quoting via files or stdin, prefer native CLIs, and skip Windows `python3` Store stubs.
- Stop only task-owned process trees and verify produced state beyond exit code `0`.

## Related skills

Use `git` for Git/gh flags and `containers` for Docker Compose rollouts.
