# Non-interactive flags, background daemons, waits, and timeouts

## General guards and package managers

Attach `</dev/null` in bash so unexpected prompts hit EOF immediately, and set `CI=true`, `NO_COLOR=1`, `PAGER=cat`, `MANPAGER=cat`, `TERM=dumb`, or `pwsh -NonInteractive` to turn prompts, pagers, and watch modes into plain non-interactive runs or immediate errors.

| Tool | Non-interactive form | Remaining traps |
| --- | --- | --- |
| `apt-get` | `sudo -n env DEBIAN_FRONTEND=noninteractive apt-get install -y -q pkg` | avoid `apt` (unstable CLI); add `-o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold` for conffile prompts; `-y` still aborts on held or essential packages |
| `dnf`, `apk`, `brew` | `dnf install -y pkg`, `apk add --no-cache pkg`, `HOMEBREW_NO_AUTO_UPDATE=1 brew install pkg` | casks with installer packages may still prompt for a password |
| `winget` | `winget install --id Pkg.Id -e --accept-source-agreements --accept-package-agreements --disable-interactivity --silent` | ambiguous names prompt (always pass `--id -e`); elevation triggers a blocking UAC dialog (prefer `--scope user`) |
| `choco`, `npm`, `npx` | `choco install pkg -y --no-progress`, `npm ci`, `npm install --no-audit --no-fund`, `npx --yes pkg` | `choco` needs an elevated shell; `npx` prompts without `--yes`; lifecycle scripts can prompt |
| `pnpm`, `yarn`, `pip`, `uv` | `CI=true pnpm install --frozen-lockfile`, `yarn install --immutable`, `PIP_NO_INPUT=1 pip install --no-input pkg`, `UV_NO_PROGRESS=1 uv sync` | pass `--exists-action` in `pip` for existing checkouts |
| PowerShell modules | `Install-PSResource Name -TrustRepository -Scope CurrentUser` (7.4+) | 5.1 `Install-Module -Force` prompts for NuGet unless `Install-PackageProvider NuGet -Force -Scope CurrentUser` runs first |

## git, gh, ssh, sudo, containers, and PowerShell cmdlets

| Tool | Non-interactive form | Trap prevented |
| --- | --- | --- |
| `git` | `git --no-pager`, `GIT_PAGER=cat`, `GIT_TERMINAL_PROMPT=0`, `GIT_EDITOR=true` | pager hang, auth prompt, and editor launch (`git rebase --continue` opens an editor without `GIT_EDITOR=true`) |
| `git merge` / `rebase` | `git merge --no-edit` (`GIT_MERGE_AUTOEDIT=no`), `git pull --ff-only`, `git rebase --autosquash base` | skips merge and rebase-todo editors; never pass `-p`/`-i` to `add`/`checkout`/`reset` |
| `git` / `ssh` / `rsync` | `ssh -o BatchMode=yes -o ConnectTimeout=10`, `GIT_SSH_COMMAND='ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new'`, `rsync -e 'ssh -o BatchMode=yes'` | fails fast on missing auth; `accept-new` accepts first-contact keys while rejecting changed ones |
| `gh` | `GH_PROMPT_DISABLED=1 GH_PAGER=cat` with `GH_TOKEN` and explicit `--title`/`--body`/`--base` | prevents interactive prompts, editor launch, and paging |
| `sudo`, `systemd` | `sudo -n cmd`, `systemctl --no-pager --no-ask-password`, `journalctl -u app -n 200 --no-pager` | prevents password, polkit, pager, and unbounded-log hangs |
| `docker`, `compose` | `docker exec` without `-t` (`-i` only when piping), `docker build --progress=plain .`, `docker compose up -d --wait --wait-timeout 120`, `docker compose logs --no-color --tail 200` | `-t` fails without TTY; BuildKit live redraws corrupt logs; `-f` never exits |
| PowerShell | `Remove-Item path -Recurse -Force`, `-Confirm:$false`, `Invoke-WebRequest -UseBasicParsing` (5.1), `pwsh -ExecutionPolicy Bypass -File` | non-empty folders prompt even with `-Confirm:$false`; 5.1 triggers IE first-run dialog without `-UseBasicParsing` |
| Tests / IaC / cloud | `vitest run`, `jest --ci`, `terraform apply -auto-approve -input=false`, `gcloud --quiet`, `DOTNET_NOLOGO=1` | disables watch modes, approvals, and confirmations |

## Detaching long-lived servers

A bare `&` keeps stdout/stderr pipes open and can block the tool or kill the server on shell exit. Redirect all three streams and record the PID. On Linux, `setsid` creates a new session so parent signals do not kill it and `kill -- -"$pid"` stops its whole process group:

```bash
setsid npm run dev > dev.log 2>&1 < /dev/null &
echo $! > dev.pid
```

Use `nohup` on macOS where `setsid` is absent. In PowerShell on Windows:

```powershell
$p = Start-Process -FilePath node -ArgumentList 'server.js' -RedirectStandardOutput server.out.log -RedirectStandardError server.err.log -NoNewWindow -PassThru
$p.Id | Set-Content server.pid
```

PowerShell `Start-Process` traps: `-RedirectStandardOutput` and `-RedirectStandardError` must name different files, `-PassThru` is required for `$p.Id`, and `.cmd` shims (`npm`, `npx`, `pnpm`) fail with "is not a valid Win32 application" under redirection (launch `cmd.exe -ArgumentList '/c', 'npm run dev'` or run `node` directly). `Start-Job` and `Start-ThreadJob` die with the session. In Git Bash on Windows, call `pwsh -NoProfile -Command 'Start-Process ...'` to detach cleanly from the console.

## Readiness waits and timeouts

Prefer native deadline waits: `curl -fsS --retry 30 --retry-connrefused --retry-delay 1 --max-time 5 http://localhost:3000/health` (`--retry` skips refused connections without `--retry-connrefused`; add `--retry-all-errors` for non-transient boot errors), `docker compose up -d --wait --wait-timeout 120`, `kubectl wait --for=condition=Ready pod/x --timeout=120s`, `pg_isready -h localhost -t 60`, or `Wait-Process -Id $serverPid -Timeout 300`.

Otherwise run one bounded loop that checks process liveness so startup crashes print logs immediately:

```bash
deadline=$((SECONDS + 120))
until curl -fsS http://localhost:3000/health > /dev/null 2>&1; do
  if (( SECONDS >= deadline )); then echo "not ready after 120s" >&2; tail -n 50 dev.log >&2; exit 1; fi
  if ! kill -0 "$(cat dev.pid)" 2> /dev/null; then echo "server exited" >&2; tail -n 50 dev.log >&2; exit 1; fi
  sleep 1
done
```

```powershell
$deadline = (Get-Date).AddSeconds(120)
$serverPid = [int](Get-Content server.pid)
while ($true) {
    try { Invoke-WebRequest http://localhost:3000/health -UseBasicParsing -TimeoutSec 5 | Out-Null; break } catch { }
    if (-not (Get-Process -Id $serverPid -ErrorAction Ignore)) { Get-Content server.err.log -Tail 50; throw 'server exited' }
    if ((Get-Date) -gt $deadline) { Get-Content server.out.log -Tail 50; throw 'not ready after 120s' }
    Start-Sleep -Seconds 1
}
```

`$PID` in PowerShell is read-only (the shell's own PID), so use another name like `$serverPid`. `/dev/tcp/127.0.0.1/5432` is bash-only (absent in `sh` and zsh); `Test-NetConnection` is Windows-only and slow on closed ports.

GNU `timeout -k 10 300 cmd` sends TERM then KILL 10 s later (exit `124` TERM, `137` KILL, `125` timeout error, `126`/`127` exec error). macOS lacks `timeout` (use Homebrew `gtimeout` or `perl -e 'alarm shift; exec @ARGV' 300 cmd`). Windows `timeout.exe` waits for a keypress, while Git Bash ships GNU `timeout`. Guard network stalls with `ssh -o ServerAliveInterval=15 -o ServerAliveCountMax=3` and `GIT_HTTP_LOW_SPEED_LIMIT=1000 GIT_HTTP_LOW_SPEED_TIME=30`.

## Stopping process trees

Stop only processes started for the current task. Child bundlers or browsers keep ports and file locks open if only the parent dies.

| Environment | Stop process tree | Port-based last resort |
| --- | --- | --- |
| bash (`setsid`) | `kill -- -"$(cat dev.pid)"` | `fuser -k 3000/tcp` or `kill "$(lsof -t -i :3000)"` |
| bash (generic) | `pkill -P "$pid"; kill "$pid"` | same as above |
| PowerShell | `taskkill /PID $serverPid /T /F` | `Get-NetTCPConnection -LocalPort 3000 -State Listen \| Select-Object -ExpandProperty OwningProcess \| ForEach-Object { Stop-Process -Id $_ -Force }` |
| Git Bash | `taskkill //PID "$pid" //T //F` | call PowerShell snippet above |
