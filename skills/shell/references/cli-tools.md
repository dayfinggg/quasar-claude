# Native CLI tools and syntax reference

Prefer native CLIs (`jq`, `rg`, `fd`, `sqlite3`, `curl`, `awk`, `diff`) over ad-hoc Python or Node one-liners.

## Verified flags and version traps

| Tool | Verified flags and version traps |
| --- | --- |
| `rg` (16.0) | Skips `.gitignore`, hidden, binary (`-uu`, `-uuu`); no look-around without `-P`; `-r` is `--replace`; leading `-` needs `-e`/`--`. 16.0 added `-G`/`--glob-not`, `--in`/`--in0`, and `--max-bytes`; on older `rg`, keep `-g '!...'`. |
| `fd` (10.5) | Binary is `fdfind` on Debian/Ubuntu; skips hidden/ignored (`-u` = `-HI`). 10.5 added `--exact` (whole-name literal match, incompatible with `--glob`/`--fixed-strings`) and fires path-separator diagnostics for `/` in patterns (including `--and`). |
| `jq` (1.8) | Pass values via `--arg`/`--argjson` and filters via `-f` (avoids 5.1 quote stripping). 1.8 changed `index`/`indices`/`rindex` to Unicode code points, rejected whitespace in `tonumber` (use `trim`), errored on non-strings in `ltrimstr`/`rtrimstr` and negative `limit`, and stopped `--indent 0` from implying `-c`. |

## Non-error exit codes

| Tool | Non-error or expected exit codes |
| --- | --- |
| `grep`, `rg`, `diff` | `1` (no match / files differ) |
| `jq -e` | `1` (false/null output) or `4` (no output) |
| `robocopy` | `0` to `7` (success / copied / extras; `>= 8` is failure) |
| `timeout` | `124` (TERM on deadline), `137` (KILL after `-k`) |
