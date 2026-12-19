# bash and zsh on Linux and macOS

## Shell and tool matrix

| System | Login shell | `/bin/bash` | Core tools |
| --- | --- | --- | --- |
| Debian, Ubuntu, Fedora, RHEL | bash | 5.x (`/bin/sh` is dash on Debian/Ubuntu) | GNU |
| Alpine, minimal containers | ash (BusyBox) | often absent | BusyBox |
| macOS 10.15+ | zsh | 3.2 (no assoc arrays, `mapfile`, `${var,,}`, `wait -n`) | BSD |
| Git Bash on Windows | bash 5.3 | `/usr/bin/bash` | GNU (MSYS2) |

Commands passed to `ssh` or `docker exec ctr sh -c` run in the remote login shell or `/bin/sh`, not bash.

## Strict mode and its holes

```bash
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit
```

`shopt -s inherit_errexit` (bash 4.4+) propagates `-e` into `$(...)`. Use `${VAR:-}` for intentionally unset variables under `-u`, `trap 'echo "failed at line $LINENO" >&2' ERR` for failure lines, and `trap 'rm -rf "$tmp"' EXIT` after `tmp=$(mktemp -d)`.

| Context where `-e` is disabled | Trap | Safe form |
| --- | --- | --- |
| `if`, `while`, `until`, `!`, left of `&&`/`\|\|` | functions called inside also lose `-e` completely | check statuses explicitly inside the function |
| `cmd && other` at function end | non-zero `cmd` returns non-zero from function | `if cmd; then other; fi` |
| `local`/`export`/`declare` with `$(...)` | `local out=$(cmd)` hides `cmd` exit code behind `0` | `local out; out=$(cmd)` |
| Expected non-zero (`grep`, `rg`, `diff`) | exit `1` aborts script under `-e` | `rc=0; cmd \|\| rc=$?` or `cmd \|\| true` |

Quoting edge cases: `<<'EOF'` disables expansion while `<<EOF` expands locally, `<<-EOF` strips leading tabs only (not spaces), `[[ ... ]]` is bash/zsh only (POSIX `sh` needs `[ ... ]` with quoted operands), and `echo` varies on `-n`/`-e` (use `printf '%s\n' "$var"`).

## zsh differences and zsh 5.10

When bash-style one-liners run in zsh (such as over SSH to macOS), unquoted `$var` does not word-split (use arrays, `${=files}`, or `setopt SH_WORD_SPLIT`), unmatched globs error with `no matches found` (quote tool globs like `find . -name '*.log'`, `pip install 'pkg[extra]'`, and `git log 'HEAD^'`), arrays are 1-indexed, `read -p` is absent, and `echo` expands backslashes by default.

Zsh 5.10 added non-forking command substitutions `${ ... }`, `${| ... }` (returns `$REPLY`), and `${{param} ... }` (returns `$param`), aligned `ERR_EXIT`/`ERR_RETURN` with POSIX-2017 `set -e` (`! func` no longer triggers exit, and functions/`eval`/`.`/`source` no longer suppress `ERR_EXIT`), added `zparseopts -G` (`--opt=arg`), `ZSH_EXEPATH`, PCRE2 in `zsh/pcre`, preserved `COLUMNS`/`LINES` non-interactively, and removed restricted mode (`-r`).

## GNU and BSD tool differences

| Task | GNU (Linux, Git Bash) | BSD (macOS) | Portable |
| --- | --- | --- | --- |
| In-place edit | `sed -i 's/a/b/' f` | `sed -i '' 's/a/b/' f` | `perl -pi -e 's/a/b/' f` |
| Parse date | `date -d '2024-01-01' +%s` | `date -j -f %Y-%m-%d 2024-01-01 +%s` | `perl -MTime::Piece` |
| Relative date | `date -d '-1 day'` | `date -v-1d` | `perl -MTime::Piece` |
| PCRE search | `grep -P` | absent | `grep -E` or `rg` |
| Canonical path | `readlink -f p` | `realpath p` (recent macOS) | `cd "$(dirname p)" && pwd -P` |
| File size | `stat -c %s f` | `stat -f %z f` | `wc -c < f` |
| Base64 decode | `base64 -d` | `base64 -D` (newer also `-d`) | `openssl base64 -d` |
| Empty `xargs` | `xargs -P 4 -r` | no `-r` | ensure non-empty input |

GNU `sed -i` requires an attached suffix (`-i.bak`), so `sed -i '' ...` fails on GNU, whereas BSD `sed -i` consumes the next argument as suffix, so `sed -i 's/a/b/' f` fails on macOS.

## Remote commands over SSH

```bash
ssh -o BatchMode=yes -o ConnectTimeout=10 user@host 'bash -s -- "$1"' "$arg" <<'EOF'
set -euo pipefail
cd /srv/app
git pull --ff-only
sudo -n systemctl restart app
EOF
```

SSH joins remote arguments into one string parsed by the remote login shell. Single-quote one-liners to keep `$` remote, stream multi-line scripts via `bash -s` with `<<'EOF'`, and pass local values positionally after `--`. `ssh` returns the remote exit code or `255` on transport error. Omit `-t` in non-interactive calls to avoid TTY warnings and interactive modes.

## Command transport and final state

Every added parser layer (`ssh host '...'`, `bash -c`, `docker exec sh -c`, or a JSON string) re-parses quoting and escapes, which is the most common source of silent truncation and syntax bugs. Send quoted or multi-line commands as a script file or over standard input instead of nesting quotes.

Probe the target before sending a script, because the remote side often differs from the local one: `command -v` for each tool, `python3 --version` before modern syntax, and `python3 -c 'import name'` before relying on a module. Keep one purpose per call and run independent checks as separate parallel calls, so one non-zero exit does not hide the result of the others. An exit code of `0` proves only that the program returned, so confirm the state the command was meant to produce (the file, the row, the service answer). Inside a wrapper with `set -e`, guard an expected non-zero (`grep` without a match, `diff` with a difference) with `|| true`, or the wrapper reports its own failure in place of the real one.

## Standard commands before inline scripts

Inline `python -c`, `python - <<'PY'`, `node -e`, and `php -r` are a reflex from training data. They cost more output tokens than a command, hide file changes from the user's diff view, fail silently more often than an edit tool, and break on quoting. Use the file tools to read, search, and edit local files and the standard program for the rest, without decorative `echo "==="` separators or a `cd dir &&` prefix where an absolute path works.

| Job | Standard command |
| --- | --- |
| Query JSON | `jq -r '.items[] \| select(.ok) \| .name' data.json` |
| Filter columns, count, rank | `awk -F, 'NR>1 && $3=="err" {print $1}' log.csv`, `sort \| uniq -c \| sort -nr`, `wc -l` |
| HTTP call or status check | `curl -fsS -o /dev/null -w '%{http_code}\n' URL`, credentials through `-u "$USER:$PASS"` or `--netrc-file` |
| SQL | `psql -X -At -c 'select ...'`, `sqlite3 file 'select ...'`, `mysql -N -e '...'`, password through `PGPASSWORD` or a service file |
| Compare files or trees | `diff -u old new`, `git diff --no-index`, `comm`, `rsync -rcn --itemize-changes` |
| Hash, encode, timestamp | `sha256sum` (`shasum -a 256` on macOS), `base64 -d`, `date -u +%FT%TZ` |
| Replace text on a remote host | `sed -i 's/old/new/' file` after `grep -c` confirms one match |

A script is the right tool for mass edits across many files, large tables, formats without a standard reader (PDF, XLSX, nested YAML), browser or image work, and logic with branches or loops. Write it to a file in the scratch folder, run it, and delete it, instead of a long `python -c` or a heredoc with nested quotes.

## New in bash 5.3

Check `BASH_VERSINFO` before using bash 5.3 (shipped in Git for Windows) features on older servers. Current-shell command substitutions `${ cmd; }` (captures stdout) and `${|cmd;}` (expands to `REPLY`) avoid forking, so variable changes inside persist. `GLOBSORT` controls glob sort order (`name`, `size`, `mtime`, `numeric`, `none`), `source -p PATH file` searches a custom path, `BASH_MONOSECONDS` exposes a monotonic clock, a null `PATH` behaves as `.`, and `test` with more than four arguments changed parenthesized parsing (prefer `[[ ]]`).
