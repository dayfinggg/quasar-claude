# PowerShell 7 and Windows PowerShell 5.1

## Editions and version differences

`powershell.exe` is Windows PowerShell 5.1 (`Desktop`, .NET Framework), while `pwsh` is PowerShell 7 (`Core`, 7.6 LTS on .NET 10 or 7.7 on .NET 11). Detect editions with `$PSVersionTable.PSEdition` and `$PSVersionTable.PSVersion`, because `$IsWindows`, `$IsLinux`, and `$IsMacOS` are `$null` in 5.1 (`$onWindows = $PSVersionTable.PSEdition -eq 'Desktop' -or $IsWindows`).

| Feature or change | Version | 5.1 fallback or impact |
| --- | --- | --- |
| `&&`, `\|\|`, `? :`, `??`, `??=`, `ForEach-Object -Parallel` | 7.0+ | `a; if ($?) { b }`, explicit `if`, `Start-Job` |
| `$obj?.Prop` | 7.1+ | explicit null check |
| UTF-8 without BOM default | 6.0+ | `-Encoding` or .NET `WriteAllText` in 5.1 |
| Embedded `"` preserved in native args | 7.3+ | stripped in 5.1; use `--arg` or `-f` file |
| `$PSNativeCommandUseErrorActionPreference`, raw byte pipes, `Install-PSResource` | 7.4+ | check `$LASTEXITCODE` manually; `2>&1` reverts raw pipes to text |
| `pwsh -CommandWithArgs` (`-cwa`) | 7.5+ | write script and call `-File` |
| Native `~` expansion on Windows, `> variable:out`, `NO_COLOR` on stderr | 7.6+ | expand `$HOME` manually on older releases |
| `$PSApplicationOutputEncoding`, `New-TemporaryDirectory`, `New-Guid` UUID v7 | 7.7+ | use `[guid]::NewGuid()` for random v4; `Export-Csv -NoTypeInformation` is obsolete |

Keep dual-version scripts in 5.1 syntax and ASCII, or save non-ASCII 5.1 scripts as UTF-8 with BOM because 5.1 reads BOM-less scripts as ANSI.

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

## Aliases that shadow real programs

PowerShell resolves aliases before external executables, so Unix names hit cmdlets with incompatible switches.

| Typed | 5.1 (Windows) | 7 (Windows) | Trap |
| --- | --- | --- | --- |
| `curl`, `wget` | `Invoke-WebRequest` | external binary | 5.1 rejects curl flags; call `curl.exe` |
| `sc` | `Set-Content` | no alias | call `sc.exe` for Service Control |
| `ls`, `dir`, `rm`, `del`, `cat`, `type`, `sort`, `where`, `echo`, `diff`, `tee` | cmdlet alias | cmdlet alias | Unix flags fail; call `where.exe` or full cmdlet names |

On Linux and macOS, PowerShell 7 drops aliases that collide with system binaries (`ls`, `cat`, `rm`, `sort`), so unexpanded aliases behave differently by OS. Check resolution with `Get-Command name -All` and test for real binaries with `Get-Command name -CommandType Application`.

## Native programs and quoting traps

`$PSNativeCommandArgumentPassing` (7.3+) defaults to `Windows` on Windows and `Standard` on Unix. `Standard` preserves embedded quotes and empty strings; `Windows` uses `Legacy` mode (always active in 5.1, dropping embedded `"` and empty `''`) for `cmd.exe`, `cscript.exe`, `wscript.exe`, and `.bat`, `.cmd`, `.js`, `.vbs`, `.wsf` files.

```powershell
'{"a":"x"}' | jq -c '{b: .a, c: "lit"}'
```

This succeeds in 7.x and fails in 5.1 (`lit/0 is not defined`); escaping `\"lit\"` fixes 5.1 and breaks 7.x. Pass dynamic values via tool flags (`--arg`) and complex filters via files (`-f`). Batch shims (`npm.cmd`, `npx.cmd`, `yarn.cmd`, `pnpm.cmd`) pass arguments as raw strings through `cmd.exe`, so never splice untrusted text into them. The Windows stop-parsing token `--%` forwards text verbatim until newline or `|`, expands only `%VAR%`, and passes redirection operators as literal arguments.

String traps differing from bash: the escape character is backtick (`` ` ``) not backslash, single quotes escape by doubling (`'don''t'`), property access inside double quotes needs `"$($item.Name)"`, a variable before a colon needs `"${name}: done"`, curly quotes act as real string delimiters, and here-strings require `@'` at line end and `'@` at column zero.

## Strict mode, errors, and exit codes

```powershell
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$PSNativeCommandUseErrorActionPreference = $true
```

`$PSNativeCommandUseErrorActionPreference` (7.4+) defaults to `$false`, so without it failing native commands let the script proceed. Override it in a local script block for tools with non-zero success codes:

```powershell
& {
    $PSNativeCommandUseErrorActionPreference = $false
    robocopy $source $target /MIR
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed with $LASTEXITCODE" }
}
```

In 5.1, check `$LASTEXITCODE` after native calls and avoid `2>&1` under `$ErrorActionPreference = 'Stop'` because stderr warnings can throw `NativeCommandError`; redirect stderr to a file instead. In 7.x, native stderr text alone never flips `$?`.

## Calling PowerShell from another shell

```bash
pwsh -NoProfile -NonInteractive -Command 'Get-ChildItem -File | Select-Object -ExpandProperty Name; exit $LASTEXITCODE'
pwsh -NoProfile -NonInteractive -CommandWithArgs '$args -join "|"' 'a "b"' 'c'
pwsh -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ./script.ps1 -Name value
```

`-File` is the default positional parameter in `pwsh` (while `-Command` is the default in `powershell.exe` 5.1), so always pass `-Command` for inline code. `-Command` converts any non-zero exit code from the last native program to `1`, so append `; exit $LASTEXITCODE` to preserve it. From bash, single-quote the `-Command` string so `$` is not expanded locally, and add `MSYS_NO_PATHCONV=1` in Git Bash when arguments start with `/`. Use `-CommandWithArgs` (7.5+), `-File`, or `-EncodedCommand` (UTF-16LE Base64) rather than nesting quotes.

## Structured output and noise control

`Format-Table` and default console formatting truncate output to terminal width; use `ConvertTo-Json -Depth 10` (default `-Depth` is 2, collapsing nested objects to type names), CSV, or `Select-Object -ExpandProperty`. Set `$ProgressPreference = 'SilentlyContinue'` to suppress progress noise and severe slowdowns in 5.1 `Invoke-WebRequest`. `NO_COLOR=1` sets `$PSStyle.OutputRendering` to `PlainText`, though bash redirecting `pwsh -Command` can still capture ANSI codes when PowerShell does not see redirection.

## Cmdlets before inline scripts

Use a cmdlet or a standard program before an inline Python or Node script, and keep a script file for real logic.

| Job | Cmdlet or program |
| --- | --- |
| Query JSON | `(Get-Content data.json -Raw \| ConvertFrom-Json).items \| Where-Object ok` |
| Filter CSV | `Import-Csv log.csv \| Where-Object status -eq 'err'` |
| Count, rank | `Measure-Object -Line`, `Group-Object \| Sort-Object Count -Descending` |
| HTTP call | `Invoke-RestMethod -Uri $url`, `curl.exe -fsS $url` |
| Hash, archive | `Get-FileHash -Algorithm SHA256`, `Expand-Archive`, `Compress-Archive` |
| Compare | `Compare-Object (Get-Content old) (Get-Content new)`, `git diff --no-index` |
