# Remote SSH, safe file edits, rsync, and secrets

## OpenSSH for automated deploys

Use explicit client options so remote commands fail fast instead of hanging on prompts, dead TCP links, or broken tunnels, and never mutate global `~/.ssh/config` for one-off tasks.

| Option | Safe value | Reason |
| --- | --- | --- |
| `BatchMode` | `yes` | Disables password and host-key prompts; exits immediately on missing auth |
| `StrictHostKeyChecking` | `yes` or `accept-new` | Rejects changed host keys; use `accept-new` only for a newly provisioned user-named host |
| `ConnectTimeout` | `10` | Caps initial TCP hang |
| `ServerAliveInterval` / `ServerAliveCountMax` | `15` / `3` | Tears down stalled sessions within ~45 seconds |
| `IdentitiesOnly` | `yes` | Uses only the specified key when `ssh-agent` holds many identities |
| `ExitOnForwardFailure` | `yes` | Aborts when `-L`/`-R`/`-D` port binding fails instead of continuing silently |
| `ProxyJump` (`-J`) | `bastion.example.com` | Chains through jump hosts via TCP forwarding without copying private keys onto the bastion |

When running multiple remote steps against the same host, multiplex over one master socket in a user-private directory (`0700`) using `%C` (or `%h_%p_%r`) so sessions stay isolated, then close the master explicitly at task end:

```bash
ctrl_dir=$(mktemp -d)
chmod 700 "$ctrl_dir"
trap 'ssh -S "$ctrl_dir/%C" -O exit deploy@app.example.com 2>/dev/null || true; rm -rf "$ctrl_dir"' EXIT
ssh_opts=(-o BatchMode=yes -o ConnectTimeout=10 -o ServerAliveInterval=15 -o ServerAliveCountMax=3 -o ControlMaster=auto -o "ControlPath=$ctrl_dir/%C" -o ControlPersist=60)
```

Pass `-n` when invoking `ssh` inside a loop reading stdin so `ssh` does not consume the loop's input stream.

## Safe remote file editing and workspace cleanup

Blind `sed` or substring-replace scripts break on remote hosts when the expected block is missing, formatted differently, or duplicated. Edit remote files through a four-step verify-stage-backup-swap flow:

1. Read the current file and capture its `sha256sum` before generating the new version.
2. Upload the full rendered replacement to a temporary file on the same filesystem so `mv` is an atomic rename, and inspect `diff -u` against the live file.
3. Verify the live file's `sha256sum` still matches the pre-edit hash so concurrent edits are never overwritten, then copy the live file to a timestamped backup with `cp -p`.
4. Atomically move the staged file into place with preserved permissions and owner, validate with the daemon's syntax checker, and reload; if validation fails, restore the backup immediately.

```bash
target=/etc/nginx/conf.d/app.conf
expected_sha=$(ssh "${ssh_opts[@]}" deploy@app.example.com "sha256sum '$target'" | awk '{print $1}')
stage=$(ssh "${ssh_opts[@]}" deploy@app.example.com "mktemp '$(dirname "$target")/.edit.XXXXXX'")
ssh "${ssh_opts[@]}" deploy@app.example.com "cat > '$stage'" < ./app.conf
ssh "${ssh_opts[@]}" deploy@app.example.com bash -s -- "$target" "$stage" "$expected_sha" <<'EOF'
set -euo pipefail
target=$1
stage=$2
expected_sha=$3
trap 'rm -f "$stage"' EXIT
current_sha=$(sha256sum "$target" | awk '{print $1}')
if [[ "$current_sha" != "$expected_sha" ]]; then
  printf 'checksum mismatch on %s\n' "$target" >&2
  exit 1
fi
diff -u "$target" "$stage" || true
cp -p "$target" "${target}.bak.$(date -u +%Y%m%dT%H%M%SZ)"
chmod --reference="$target" "$stage"
mv -f "$stage" "$target"
EOF
```

For remote builds or repository checkouts, always allocate a temporary directory with `mktemp -d` and remove it on `EXIT`, or deploy into a versioned release directory (`/srv/app/releases/<release_id>`) and prune old releases after cutover so stray clones never accumulate in `/tmp` or home directories.

## File synchronization with rsync

Always run over SSH (the default for `host:path`); avoid unencrypted `host::module` or `rsync://` daemon paths for sensitive data or deployments. Always preview destructive syncs with `--dry-run --itemize-changes` (`-ni`) before applying.

Trailing-slash semantics on the source are a frequent cause of nested directories or accidental deletions: `rsync -a /src/app /dest` creates `/dest/app`, whereas `rsync -a /src/app/ /dest/` copies the contents of `/src/app` directly into `/dest`.

| Flag | Behavior and trap |
| --- | --- |
| `-a` (`--archive`) | Equals `-rlptgoD`; does not preserve ACLs (`-A`), xattrs (`-X`), or hard links (`-H`) |
| `--dry-run -i` | Previews exact transfers and deletions with per-file reason codes without modifying disk |
| `--delay-updates` | Stages updated files in `.~tmp~` and renames them together at transfer end; closer to atomic, conflicts with `--inplace` |
| `--delete-delay` | Computes deletions during transfer and removes extraneous files only after updates succeed; safer than `--delete-before` or `--delete-during` |
| `--max-delete=NUM` | Caps deletions and exits `25` if exceeded, preventing a wrong path or empty source from wiping a host |
| `--checksum` (`-c`) | Compares file checksums instead of size and 1-second mtime; use when files can change within the same second |
| `--link-dest=DIR` | Hard-links unchanged files (matching all preserved attributes) from a prior release directory (up to 20 dirs) for instant space-efficient release trees |
| `--inplace` | Writes directly over destination files; breaks hard links, crashes running binaries, and leaves half-written files on interruption |
| `--safe-links` | Ignores symlinks pointing outside the copied tree; rsync also refuses untrusted symlinks in operator paths unless `--insecure-links` is forced |
| `--mkpath` | Creates missing destination parent directories without a prior `mkdir -p` |

For atomic zero-downtime static or release deploys, sync into a new release directory using `--link-dest` against the previous release, then atomically flip the `current` symlink via `ln -sfn` plus `mv -T`:

```bash
rsync -az --checksum --delete-delay --delay-updates --max-delete=500 \
  --link-dest=/srv/app/releases/prev \
  -e "ssh -o BatchMode=yes -o ConnectTimeout=10" \
  ./dist/ deploy@app.example.com:/srv/app/releases/next/
```

## Secrets on servers

Store config that varies across deploys (database URIs, API keys, TLS private keys, hostnames) outside code and version control; if the repository were published publicly, zero credentials should leak. Never pass secrets in CLI flags (`-psecret`), remote Git URLs, or container build args, because they appear in `ps`, shell history, `.git/config`, and image layers.

Deliver runtime secrets through environment files owned by the service user with mode `0600`, systemd `EnvironmentFile=` or credential stores, or orchestrator secret mounts. Restrict temporary files holding rendered secrets with `umask 077` inside a `0700` `mktemp -d` directory removed on `EXIT`, and never print secret values into deployment logs or release records.
