# Backups, logs, and monitoring

These rules apply to the upkeep of a service on the user's own server.

## Backups

- List what must survive, which is each database, each volume with data, uploaded files, and the configuration. Keep the secrets in a separate safe place.
- Back up a database with its own dump tool. A copy of the files of a running database can be torn.
- Keep three copies on two kinds of storage with one off the server, made by an encrypting tool such as restic or BorgBackup, and keep its password away from the server.
- Run the backup from a timer, and thin old copies by a stated plan, as in `restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune`.
- Check the repository with `restic check`, and restore the newest backup to a scratch place on a schedule. A backup counts once a restore from it has worked.

## Logs

- Let the service write its log to standard output, one event in each line, with the time, the level, and the identifier of the request. Keep secrets and personal data out of it.
- Limit the size of every log, which means `SystemMaxUse=` for journald, the options of the logging driver for Docker, and `logrotate` for a log file.

## Monitoring

- Check from another machine that the service answers, with a tool such as Uptime Kuma or a small script on a timer. A check on the same server stops with the server.
- Alert on what users feel and on what fills up, which is the error rate, the response time, free disk space, memory, the days until a certificate expires, and the age of the last backup.
- Send an alert only when someone must act, and say in it what to do.
- For more than a few machines collect metrics with Prometheus and show them in Grafana.

## Updates and secrets

- Rebuild the images on a schedule, so fixes of the base image arrive, and let an update tool raise the versions of dependencies.
- Keep a secret in a file that only the service can read or in a Docker secret. Keep it out of the repository, the image, and the log of the pipeline.
- Replace a secret at once after it showed up in any of those places.

## The runbook

- Write down in the repository how to deploy, how to roll back, and how to restore from a backup, as commands that can be run.
