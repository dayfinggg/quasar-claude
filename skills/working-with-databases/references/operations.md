# Running a database on your own machine

These rules apply to backups, restores, accounts, network access, containers, and upgrades of a database that the user hosts.

## Backups

- Make each backup with the dump or copy command from the engine's file. A plain copy of the data files of a running server can be torn.
- Keep three copies on two kinds of storage with one of them off the machine, and encrypt the copy that leaves it, with a tool such as restic or BorgBackup.
- Run backups on a schedule from a systemd timer or cron, and keep daily, weekly, and monthly copies for a stated time.
- A backup counts once a restore from it has worked. Restore the newest one into an empty database on a schedule, and run a query that counts the rows of a main table.
- Take a fresh backup before a migration that changes existing data, before an upgrade, and before a manual fix.

## Manual work on real data

- Run a manual change inside a transaction, read the number of affected rows, and commit only when the number is the expected one.
- Work as an account that has only the rights the job needs, and keep the superuser for administration.

## Access

- Give each application its own account with rights on its own database. Read the password from the environment or a secret file, and keep it out of the repository.
- Let the server listen on localhost or a private address. Open it to another host through a firewall rule for that host or through a tunnel.

## In a container

- Keep the data directory in a named volume, or the data goes away with the container.
- Pin the image to a major version tag, because a new major version cannot read the old data directory.
- Do not publish the port of the database. Other services reach it by its service name on the Compose network, and when the host needs it, publish it on `127.0.0.1` only.
- Give the service a health check with the engine's own tool, such as `pg_isready`, and let dependent services wait for it.

## Upkeep

- Watch the free disk space, the number of connections, and the slow query log.
- Apply minor releases soon, since they carry security fixes. Before a major upgrade, restore a dump on the new version and run the tests against it.
- Develop and test on the engine that production uses. Tests on SQLite for an application on PostgreSQL miss the differences in types, locks, and SQL.
