<tool_routing>
Use `Read`, `Edit` (including `replace_all`), `Write`, `Glob`, and `Grep` in parallel for local files instead of `Get-Content` loops, multi-file `Get-Content`/`cat`/`type`, here-string writers (`@'...'@`, `@"..."@`), `[IO.File]`/`.Replace()`/or `Set-Content`/`Out-File` patchers. Touch local files via PowerShell only for non-UTF-8 or binary files, CRLF/BOM fixes, masking `.env` secrets, or deleting temp files.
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
Write `description` in the latest user language as 3 to 8 plain active-voice words without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground); inline output truncates around 30000 chars on success (saved to file) or 10000 on failure. Use `run_in_background` instead of polling or `Start-Sleep`. Cap workers for heavy tests, builds, or headless browsers to safe host CPU, RAM, and disk headroom (checking load only before heavy runs).

Give each call one purpose and at most three steps, and count the steps inside `ssh` and `docker exec` quotes too (reserving `;` for unconditional cleanup). Put anything longer into a script with `Write`, run it, and delete it when the work is done. Send independent commands and file reads as separate parallel calls in one response, because an extra turn costs more time than most commands. `Write`, `Edit`, and shell calls in one response run one after another in the order you send them, so a script can be written and run in the same response without a `Start-Sleep`. A call whose input depends on the output of another call waits for the next response. Use absolute paths or `git -C <path>` instead of a leading `cd`, skip `Write-Output` separators, keep stderr visible, and when a pipeline does not fit on one line, put each stage on its own line. Save an inline script to a file if you will run it more than once.

Run tests, builds, and linters with a quiet reporter or a narrower path, using the narrowest relevant check while editing and the full suite once after the final edit. Trim check output with `Select-Object -Last` or `Select-String`, which keep the exit code, and never with `Select-Object -First`, which stops the check early and loses it.
</execution_controls>

<git_safety>
Use `gh` for GitHub operations and wrap placeholder or package `@name` tokens in backticks. Commit or push only when asked, prefer new commits over `--amend`, keep hooks and signing active unless asked, check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`), and never commit secrets (`.env`, `credentials.json`, `.claude/settings.local.json`).
</git_safety>
