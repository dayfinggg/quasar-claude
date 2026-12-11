# Compose

These rules apply to a Compose file and to services that run together on one host.

## The file

- Name the file `compose.yaml`, which is the name Docker prefers. Leave out the top-level `version` key, which is obsolete.
- Pin every image to a version tag, and tag your own image with the commit or the release.
- Read the merged result with `docker compose config` before the first start.

## Services

- Give every long-running service `restart: unless-stopped`. The default never restarts a container that crashed.
- Give every service a health check, and let a service that depends on another wait with `depends_on` and `condition: service_healthy`. Without the condition Compose waits only for the start of the container.
- Run a migration as its own service that ends, and let the application wait for it with `condition: service_completed_successfully`.
- Set a `stop_grace_period` as long as the service needs to finish its requests.

## Data

- Mount a named volume at every path where a service keeps data. Data inside the container goes away with it.
- Say in the report which volumes hold data that must be backed up.
- Use a bind mount for a configuration file, and for source code only in development.

## Secrets and configuration

- Take secret values from an `.env` file that stays out of version control, or from Compose `secrets`, which appear as files under `/run/secrets`.
- Commit an `.env.example` with every variable name and no real value.
- Make a missing value fail the start with `${NAME:?message}`.

## Ports

- Publish only the ports that must be reached from outside the host. A published port goes around the rules of `ufw` and `firewalld`, so it is open to the network even when the firewall says otherwise.
- When a reverse proxy on the host fronts the service, publish on the loopback address, as in `127.0.0.1:3000:3000`. When the proxy is a service of the same file, publish only the ports of the proxy.
- A database and a cache publish no port. Other services reach them by the service name.

## Logs and limits

- Limit the size of the logs. The default driver `json-file` keeps every line forever, so set the driver `local`, or `json-file` with `max-size` and `max-file`.
- Set a memory limit for each service, so one leak does not take the host down.
- Where the service allows it, add `read_only: true` with a `tmpfs` for scratch files, `cap_drop: [ALL]`, and `security_opt: ["no-new-privileges:true"]`.

## Development and production

- Keep the base in `compose.yaml` and what differs for development in `compose.override.yaml`. Production gets no bind mount of the source.
- Put optional tools under a profile, so the plain start runs the service alone.
- Start and update with `docker compose up -d --wait`, which returns once the services are healthy.
