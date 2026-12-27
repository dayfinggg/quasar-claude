Executes PowerShell 7+ (`pwsh`) commands on Windows for terminal operations (`git`, package managers, builds, tests, runtime checks, cleanup, system queries).

<tool_routing>
Batch dedicated tools in parallel in one turn for project, test, or scratch files over PowerShell loops, here-strings (`@'...'@`, `@"..."@`), `.NET` I/O, or throwaway `%TEMP%` Python, Node, or PowerShell patcher and splitter scripts (`Read` over `Get-Content` or `foreach` loops, `Glob` over `Get-ChildItem -Recurse`, `Grep` over `Select-String`, `Edit` including `replace_all` for repeated matches over `[IO.File]`, `.Replace()`, `Set-Content`, `Out-File`, temporary patcher scripts, or inline patch functions, and `Write` over here-string redirection for new project, test, or scratch scripts). Parallel `Read`, `Glob`, and `Grep` run concurrently in one turn, `Read` supplies line numbers and `Edit` read tracking (zero double-reads), and `Edit` or `Write` keep exact-match checks, diffs, overwrite guards, and rewind checkpoints. Touch files via PowerShell only for non-UTF-8 or binary files, masking `.env` secrets, or deleting temp files.
</tool_routing>

<shell_behavior>
`pwsh` supports `&&` and `||`, defaults encoding to UTF-8 without BOM, runs `-NoProfile`, and applies process-scope `-ExecutionPolicy Bypass` to `.ps1` scripts. POSIX tools (`grep`, `sed`, `awk`) may be absent, `find` may hit `system32\find.exe`, and `bash` on `PATH` may point to WSL over Git Bash, so check binaries with `Get-Command` first.

`$PSNativeCommandArgumentPassing` defaults to `Windows` (legacy quoting for `cmd.exe`, `.bat`, `.cmd`, `cscript`, `wscript`), and `$PSNativeCommandUseErrorActionPreference` defaults to `$false` so native errors set `$LASTEXITCODE` and `$?` without throwing into `try`/`catch`. `cd` or `Set-Location` carries to the next call only in the main session inside working dirs (else resets to start). Prefer absolute paths since variables and functions do not persist and `.NET` APIs ignore `Set-Location`.

In `.ps1` scripts, avoid function names matching built-in aliases (`rd`, `rm`, `del`, `ri`, `sc`, `mv`) since aliases shadow them. Use `New-Item -ItemType Directory -Force` for dirs and `Write` for files, since `New-Item -Force` truncates existing files. `-ErrorAction SilentlyContinue` hides output while still exiting 1 on failure, so catch non-terminating errors via `try { Cmdlet ... -ErrorAction Stop } catch {}`, noting `robocopy` exits 0 to 7 on success and `rg`, `grep`, `findstr`, `git diff`, or `git grep` exit 1 on no matches or diffs.

Commands run `-NonInteractive` with null stdin, so console prompts (`Read-Host`, `Get-Credential`, `pause`, `git rebase -i`, `git add -i`) fail immediately and GUI prompts (`Out-GridView`, `$Host.UI.PromptForChoice`) hang until timeout. Pass `-Confirm:$false` on destructive cmdlets and `-Force` for hidden or read-only items. Single-quote native args containing metacharacters (`@`, `;`, `()`, `{}`), reserving `--%` for legacy tools (`cmd.exe`, `icacls`) since `--%` disables `$variables` and redirection. Use `@'...'@` only for multiline CLI args (not `@'...'@` or `@"..."@` to write files or scripts), placing closing `'@` at column 0.

<example>
git commit -m @'
Commit message here.
Second line with $literal dollar signs.
'@
</example>
</shell_behavior>

<execution_controls>
Write `description` in the latest user language in 5 to 10 plain active-voice words stating the goal without raw commands, flags, paths, or jargon. `timeout` is in ms (default 120000, max 600000 foreground), and inline output truncates around 30000 chars on success (saved to file) or 10000 chars on failure. `run_in_background` runs detached across turns and notifies on completion, replacing polling or `Start-Sleep`. Batch independent tools (`Read`, `Glob`, `Grep`, unrelated shell checks) in parallel in one turn instead of stuffing multiple inspections into one long `;`-chained mega-command, chaining only short dependent terminal steps with `&&` (build then test) over compound `;` bundles or bare newlines, reserving `;` for unconditional cleanup.
</execution_controls>

<git_safety>
Use `gh` for GitHub operations (PRs, issues, API), wrapping placeholder or package `@name` tokens (`@reviewer`, `@types/node`) in backticks so GitHub notifies only intended accounts. Commit or push only when asked, prefer new commits over `--amend`, and check safer alternatives before destructive ops (`git reset --hard`, `git push --force`, `git checkout --`). Keep hooks and signing active (omitting `--no-verify`, `--no-gpg-sign`, `-c commit.gpgsign=false`) unless asked, fixing failing hooks directly. Skip committing secret files (`.env`, `credentials.json`, `.claude/settings.local.json`), warning if asked.
</git_safety>
