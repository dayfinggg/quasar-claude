# Operating systems, images, and database servers

These rules apply to an upgrade on a server. Such an upgrade cannot be undone by a revert of a commit, so the way back is prepared before the first command.

## The way back

- Take a backup that you have seen restore, and a snapshot of the machine or the volume where the host offers one.
- Check the free disk space before the start, since an upgrade that fills the disk stops half way.
- Try the upgrade on a copy of the server or of the data first, and time it.
- Run a long upgrade inside `tmux` or `screen`, so a lost connection does not end it.
- Write down the commands of the rollback before the start, and say in the report what was upgraded, from which version to which, and how to go back.

## The operating system

- Install security updates automatically with `unattended-upgrades` on Debian and Ubuntu, and set whether and when it may restart the machine.
- Move from one release to the next one, never across two. Debian asks for a change of the package sources and then `apt upgrade --without-new-pkgs` followed by `apt full-upgrade`. Ubuntu has `do-release-upgrade`.
- Read the release notes of the new release for what it removes and what it changes in the services the server runs.
- Restart the services that use an updated library, or the machine when the kernel changed.

## Container images

- Name an image by a version tag, and by its digest where the same image must come back. The tag `latest` moves, so neither the upgrade nor the way back is defined with it.
- Upgrade by changing the tag in the file and starting the service again. The way back is the old tag, as long as the data was not changed by the new version.
- Read the release notes of the image for changes of paths, users, and environment variables.

## A database server

- A minor version is a change of the program only. Install it and restart the server.
- A major version changes the stored data. Take a full dump first, and restore that dump on the new version as a test.
- PostgreSQL moves to a new major version with `pg_upgrade`, with a dump and a restore, or with logical replication. Run `pg_upgrade --check` first, and prefer the copy mode to the link mode, because the link mode leaves no usable old cluster once the new one has started. Run `vacuumdb --all --analyze-in-stages` afterwards.
- MySQL and MariaDB do not go back to an older major version in place. The way back is the old version installed again and the dump restored.
- A database in a container needs the same steps. A new major image tag on an old data volume does not start.
- After the upgrade run the tests of the application against the new server, and watch its log for errors and for queries that became slow.
