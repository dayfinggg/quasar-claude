# Git on Windows

For PowerShell and Git Bash quoting, revision ranges, here-strings, scoped env vars, and `MSYS_NO_PATHCONV=1` or `cygpath` path conversion, use the `shell` skill instead of duplicating those rules here.

## Line endings

Git for Windows defaults to `core.autocrlf=true` in system config (stores LF, writes CRLF). `LF will be replaced by CRLF` is a notice, not an error. Leave `core.autocrlf` untouched and use `.gitattributes` (`*.sh text eol=lf` prevents `$'\r': command not found` in Bash). When a diff marks every line changed, check `git diff --ignore-cr-at-eol` and rewrite with the repository's expected endings instead of committing CRLF churn.

## NTFS traps, file locks, and credentials

| Trap | Handling |
| --- | --- |
| Case-insensitive names | Use `git mv Old.md OLD.md` for case-only renames; avoid two paths differing only in case |
| No executable bit (`core.fileMode=false`) | Set the bit in the index with `git add --chmod=+x script.sh` |
| Symbolic links | Disabled without Developer Mode (checked out as text files); pass `-c core.symlinks=true` when supported |
| Paths over 260 chars | Disabled by default; use `-c core.longPaths=true` or local config, noting some Windows tools still fail |
| Reserved and 8.3 names | Rename `con`, `aux`, `nul`, or `mydocu~1.txt` in the repository |

Windows blocks unlinking files held by editors, watchers, antivirus, or builds (`unable to unlink` / `Permission denied`); wait briefly and retry or stop the holder. Before deleting `.git/index.lock`, verify no Git process is running (`Get-Process git` in PowerShell or `ps` in Git Bash) so an active index write is not corrupted. Set `GCM_INTERACTIVE=0` so Git Credential Manager fails fast instead of opening a GUI sign-in prompt.

Git for Windows 2.56+ uses UCRT64 instead of MINGW64, so `/mingw64/bin/git.exe` is gone; call `/cmd/git.exe` in Git Bash or `C:/Program Files/Git/cmd/git.exe` outside it.
