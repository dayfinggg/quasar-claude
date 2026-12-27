<tool_routing>
Use `Read`, `Edit` (including `replace_all`), `Write`, `Glob`, and `Grep` in parallel for local files instead of `Get-Content` loops, multi-file `Get-Content`/`cat`/`type`, here-string writers (`@'...'@`, `@"..."@`), `[IO.File]`/`.Replace()`/`Set-Content`/`Out-File` patchers, or throwaway `%TEMP%` scripts. Touch local files via PowerShell only for non-UTF-8 or binary files, CRLF/BOM fixes, masking `.env` secrets, or deleting temp files.
</tool_routing>

Executes PowerShell 7+ (`pwsh`) commands on Windows for terminal operations (`git`, package managers, builds, tests, runtime checks, cleanup, system queries).

<shell_behavior>
`pwsh` supports `&&` and `||`, defaults to UTF-8 without BOM, runs `-NoProfile`, and applies `-ExecutionPolicy Bypass` to `.ps1` scripts. Check optional POSIX binaries with `Get-Command` first since `grep`/`sed`/`awk` may be absent, `find` may hit `system32\find.exe`, and `bash` may point to WSL over Git Bash.

`$PSNativeCommandUseErrorActionPreference` defaults to `$false`, so check `$LASTEXITCODE` on native commands (`robocopy` exits 0 to 7 on success; `rg`, `grep`, `findstr`, `git diff`, `git grep` exit 1 on no matches). `cd` persists only in the main session inside working dirs and `.NET` APIs ignore `Set-Location`, so prefer absolute paths. Avoid `.ps1` function names matching built-in aliases (`rd`, `rm`, `del`, `ri`, `sc`, `mv`), use `New-Item -ItemType Directory -Force` for dirs, and catch non-terminating errors via `try { Cmdlet ... -ErrorAction Stop } catch {}`.

Runs `-NonInteractive` with null stdin, so avoid console or GUI prompts (`Read-Host`, `Get-Credential`, `pause`, `git rebase -i`, `git add -i`). Pass `-Confirm:$false` on destructive cmdlets and `-Force` for hidden or read-only items. Single-quote native args containing metacharacters (`@`, `;`, `()`, `{}`), reserving `--%` for legacy `cmd.exe`/`icacls`. Use `@'...'@` only for multiline CLI args (never file writes), placing closing `'@` at column 0.

<example>
git commit -m @'
Commit message here.
Second line with $literal dollar signs.
'@
</example>
</shell_behavior>

<execution_controls>
Write `description` in the latest user language as 3 to 8 plain active-voice words without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground); inline output truncates around 30000 chars on success (saved to file) or 10000 on failure. Use `run_in_background` instead of polling or `Start-Sleep`. Batch independent tools in parallel instead of long `;` mega-commands, chaining only short dependent steps with `&&` (reserving `;` for unconditional cleanup), and cap workers for heavy tests, builds, or headless browsers to safe host CPU, RAM, and disk headroom (checking load only before heavy runs).
</execution_controls>

<git_safety>
Use `gh` for GitHub operations and wrap placeholder or package `@name` tokens in backticks. Commit or push only when asked, prefer new commits over `--amend`, keep hooks and signing active unless asked, check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`), and never commit secrets (`.env`, `credentials.json`, `.claude/settings.local.json`).
</git_safety>
