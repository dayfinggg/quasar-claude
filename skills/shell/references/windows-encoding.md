# Windows, Git Bash, encodings, and line endings

## Git Bash path conversion

Git Bash (MSYS2) rewrites arguments and env vars that look like POSIX paths before launching native Windows binaries (`cmd`, `pwsh`, `node`, `python`, `docker`, `adb`).

| Typed in Git Bash | Received by Windows binary |
| --- | --- |
| `cmd /c dir` | `cmd C:/ dir`, opening interactive `cmd` that hangs |
| `node app.js --root=/` | `--root=C:/Program Files/Git/` (introduces space) |
| `--dir=/foo:/bar` | `--dir=C:\Program Files\Git\foo;C:\Program Files\Git\bar` |
| `adb push f /sdcard/` | Windows host path instead of device path |

Stop conversion narrowly or convert real paths explicitly with `cygpath` (`-w` Windows, `-m` mixed forward-slash, `-u` POSIX):

```bash
cmd //c dir
MSYS_NO_PATHCONV=1 cmd /c dir
MSYS2_ARG_CONV_EXCL='--root=;/sdcard' node app.js --root=/
MSYS2_ENV_CONV_EXCL='MYVAR' MYVAR=/opt/x node app.js
cygpath -m "$PWD"
```

Doubling the leading slash (`//c`) passes one slash. `MSYS2_ARG_CONV_EXCL` and `MSYS2_ENV_CONV_EXCL` take `;`-separated prefixes or `*`. Arguments inside `@response` files are never converted.

## Cross-shell quoting on Windows

PowerShell interprets braces, commas, `@`, and backticks, so single-quote revisions, lists, and literal strings; in `cmd.exe`, prefer `HEAD~1` over `HEAD^` because `^` is the escape character.

| Purpose | Git Bash | PowerShell |
| --- | --- | --- |
| Upstream range | `git log @{u}..HEAD` | `git log '@{u}..HEAD'` |
| Reflog or stash | `git reset --keep HEAD@{1}` | `git reset --keep 'HEAD@{1}'` |
| Comma values | `gh pr view --json a,b` | `gh pr view --json 'a,b'` |
| Multi-line stdin | quoted heredoc `<<'EOF'` | single-quoted here-string `@'` ... `'@` piped in |
| Scoped env var | `VAR=val cmd` | `$env:VAR='val'; try { cmd } finally { Remove-Item Env:VAR }` |

## Cross-shell paths and invocation

| Form | Git Bash | PowerShell | cmd |
| --- | --- | --- | --- |
| `C:/Users/me/f.txt` | works | works | works in most binaries, not some built-ins |
| `C:\Users\me\f.txt` | must quote (`\` escapes) | works | works |
| `/c/Users/me/f.txt` | works | fails | fails |
| `~/f.txt` | `$HOME/f.txt` | cmdlets always; native binaries from 7.6 | fails |
| `/tmp` | user `%TEMP%` | `C:\tmp` on current drive | fails |
| `/dev/null` | works | fails (`$null`) | fails (`NUL`) |

Use mixed forward-slash paths (`C:/...`) across shells and quote paths with spaces. `bash -c '...'` from PowerShell often launches `C:\Windows\System32\bash.exe` (WSL); call `C:/Program Files/Git/bin/bash.exe` explicitly for Git Bash. Run `.cmd`/`.bat` directly in PowerShell (`& ./build.cmd`) or via `cmd //c` in Git Bash.

## Stubs, PATH, locks, and Git for Windows

`python3` (and sometimes `python`) on Windows can resolve to the Microsoft Store App Execution Alias in `%LOCALAPPDATA%\Microsoft\WindowsApps`, exiting `9009` in PowerShell and `49` in Git Bash (`9009 mod 256`). Use `py` or a verified `python` path after checking `--version`.

Check colliding Windows executables with `where.exe` (PowerShell `where` is `Where-Object`) or `type -a` in Git Bash: `System32\find.exe` searches text instead of files, `timeout.exe` waits for a keypress and fails without a console, and Windows `sort`/`tar` differ from GNU flags.

Never edit `PATH` with `setx` (truncates at 1024 chars); use `[Environment]::SetEnvironmentVariable('NAME', 'value', 'User')`. After `winget` or MSI installs (winget portable links go to `%LOCALAPPDATA%\Microsoft\WinGet\Links`), reload `PATH` in PowerShell:

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
```

Open-file locks (`being used by another process`, Node `EBUSY`/`EPERM`) block delete/rename until the owning PID stops; retry briefly only for antivirus locks. Reserved names (`NUL`, `CON`, `PRN`, `AUX`, `COM1`..`9`, `LPT1`..`9`) fail as filenames, and `cmd 2>nul` in Git Bash creates a literal `nul` file removable via `rm ./nul`. Paths past 260 chars (`MAX_PATH`) need `LongPathsEnabled=1` plus `git config set --global core.longpaths true` (or `git clone -c core.longpaths=true`). Symlinks need Developer Mode or elevation (`core.symlinks=true`).

Git for Windows 2.56+ switched from MINGW64 to UCRT64, removing `/mingw64/bin/git.exe`; use `/cmd/git.exe` in Git Bash or `C:/Program Files/Git/cmd/git.exe` outside it. `git svn` is not included in 2.56+.

## File and stream encodings

| Writer | Windows PowerShell 5.1 | PowerShell 7 | bash |
| --- | --- | --- | --- |
| `>`, `>>`, `Out-File` | UTF-16LE with BOM | UTF-8 no BOM | raw bytes |
| `Set-Content`, `Add-Content` (new) | ANSI code page | UTF-8 no BOM | n/a |
| `Export-Csv` | ASCII | UTF-8 no BOM | n/a |
| `-Encoding utf8` | UTF-8 with BOM | UTF-8 no BOM | n/a |

In 5.1, `>>` appends UTF-16LE into existing UTF-8 files, and no switch writes UTF-8 without BOM; write via .NET with a full path (because .NET CWD can differ from `$PWD`):

```powershell
[System.IO.File]::WriteAllText((Join-Path $PWD 'out.json'), $text, [System.Text.UTF8Encoding]::new($false))
```

PowerShell reads native output with `[Console]::OutputEncoding` (console OEM code page by default) and writes native stdin with `$OutputEncoding` (ASCII in 5.1, turning non-ASCII into `?`). Set both to `[System.Text.UTF8Encoding]::new($false)` for UTF-8 tools, while keeping console defaults for OEM tools (`cmd /c dir`, `ipconfig`, `net`). In PowerShell 7.7+, use scoped `$PSApplicationOutputEncoding` inside a script block instead of mutating `[Console]::OutputEncoding` globally (for example, `wsl.exe` always emits UTF-16LE `[System.Text.Encoding]::Unicode`, and `winget.exe` always emits UTF-8):

```powershell
$wslList = & { $PSApplicationOutputEncoding = [System.Text.Encoding]::Unicode; wsl.exe --list }
```

Use `PYTHONUTF8=1` on Windows and `LANG=C.UTF-8` in minimal Linux containers (`C`/`POSIX` locale). In PowerShell 7.4+, `>` and `|` between native binaries keep raw bytes unless `2>&1` forces text decoding; in 5.1 write binary output with `curl.exe -o` or `Invoke-WebRequest -OutFile`.

## Line endings and symptom fixes

Enforce line endings in `.gitattributes` (`* text=auto`, `*.sh text eol=lf`, `*.ps1`/`*.cmd`/`*.bat text eol=crlf`, `*.png -text`) because it overrides `core.autocrlf`, then run `git add --renormalize .`. PowerShell `Set-Content`/`Out-File` write CRLF on Windows, `WriteAllText` writes verbatim, and here-strings inherit script EOLs.

| Symptom | Cause | Fix |
| --- | --- | --- |
| `$'\r': command not found` or `bad interpreter: /bin/bash^M` | CRLF in bash script/shebang | `sed -i 's/\r$//' script.sh` and `*.sh text eol=lf` |
| NUL bytes between chars, `grep` misses | UTF-16LE from 5.1 `>` | rewrite as UTF-8 without BOM |
| `EF BB BF` bytes or JSON error at byte 0 | UTF-8 BOM | write without BOM or strip first 3 bytes |
| Garbled multi-byte chars (mojibake) | UTF-8 read as single-byte code page | UTF-8 `[Console]::OutputEncoding` / `$PSApplicationOutputEncoding`, `PYTHONUTF8=1` |
| `?` replacing non-ASCII piped to native tool | 5.1 ASCII `$OutputEncoding` | `$OutputEncoding = [System.Text.UTF8Encoding]::new($false)` |
| Whole-file `git diff` | EOL flip | confirm via `git diff --ignore-cr-at-eol`, fix `.gitattributes` |
