# A service that is down or failing

Users wait while the service is down, so the order of the work is to see the failure, bring the service back, and then remove the cause.

## See it

- Repeat the failure from outside with `curl -sS -o /dev/null -w '%{http_code} %{time_total}\n' URL`, and note what it returns. A report that the site is down may mean one page, one host, or one user.
- Find the time of the first failure in the logs. Read the error log of the application, the error log of the web server, and `journalctl -u SERVICE --since "1 hour ago"` for a systemd service.
- Read the first error of the burst. The lines after it often only repeat it.

## What changed

- A service that worked and now fails was changed by something. Look at what happened just before the first failure.
- Check the last deploys and commits with `git log`, the files changed lately with `find . -mmin -120 -type f`, and the scheduled jobs that ran then.
- Check the machine itself, which is a full disk with `df -h`, memory with `free -m`, the state of the service with `systemctl status`, a process killed for memory with `dmesg`, and an expired certificate.
- Check what the service depends on, which is the database, the cache, and outside services.

## Bring it back

- Take the smallest step that restores the service. Often that is the last change undone, such as the previous version of one file or of the release.
- Keep the evidence before you restart or roll back. Copy the lines of the log and note the state, since a restart can remove the trace of the cause.
- Do not change several things at once to see which helps. With several changes nobody knows which one worked, and the others stay as new risks.
- Check from outside that the service answers again.

## Afterwards

- Find the cause, which is the reason the bad state could arise, and fix that or name it in the report.
- Tell the user what failed, since when, what you changed, and what remains open, in that order.
- When someone else's change caused the failure, name the commit or the file. Do not revert more of their work than the service needs.
