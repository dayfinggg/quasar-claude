---
name: building-and-deploying
description: Holds the rules for building software and running it on the user's own machines and servers. Use before the first file of every task that writes or changes a Dockerfile, a Compose file, a build or test pipeline, a systemd unit, a reverse proxy or TLS setup, a deploy or rollback script, backups, or logging and monitoring, also for one small file, because a setup that starts can still lose data, leak a secret, or fill the disk.
---

# Building and deploying

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A deployment is done when the service survives a restart, a full disk, a bad release, and a lost server. So each file here states where the data lives, where the secrets come from, how the service is checked, and how the last release comes back. Everything runs on the user's own machines, so choose no managed cloud service unless the user names one.

## Steps

1. Find what the project needs to run, in its README and its code, which means the version of the runtime, the ports, the environment variables, the secrets, and every path it writes to.
2. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/images.md` for a Dockerfile or a container image
   - `references/compose.md` for a Compose file or services that run together
   - `references/pipelines.md` for a pipeline that builds, tests, or deploys, in GitHub Actions, Gitea, Forgejo, GitLab, or Woodpecker
   - `references/server.md` for a Linux server, a systemd unit, a reverse proxy, TLS, or a firewall
   - `references/releases.md` for a deploy, a rollback, a migration during a release, or configuration for several environments
   - `references/operations.md` for backups, logs, monitoring, updates, and secrets on the server
3. Write the files by the rules you read, and follow what the project already has.
4. Check each file with the tool that reads it, such as `docker build`, `docker compose config`, `hadolint`, `actionlint`, `systemd-analyze verify`, `caddy validate`, or `nginx -t`. When the tool is not installed, say in the report that the file was not run.
5. In the report name what the user must do on the server, such as the values of secrets, the DNS record, the open ports, and the first backup.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
