# A Linux server

These rules apply to a service on a Linux server, with systemd, a reverse proxy, TLS, and a firewall.

## A systemd unit

- Run a service that is not in a container as a systemd unit, under its own user with `User=`, or with `DynamicUser=yes`.
- Set `Restart=on-failure` with a `RestartSec=`, and a `TimeoutStopSec=` as long as the service needs to finish its requests.
- Read secrets from an `EnvironmentFile=` that only root can read, and write the full path of the program in `ExecStart=`.
- Confine the service with `NoNewPrivileges=yes`, `ProtectSystem=strict`, `ProtectHome=yes`, and `PrivateTmp=yes`, and name each path it writes to in `ReadWritePaths=`.
- Check the unit with `systemd-analyze verify`, review its exposure with `systemd-analyze security`, and read its log with `journalctl -u`.
- Schedule a job with a timer unit and `OnCalendar=`. With `Persistent=true` a run that was missed while the machine was off happens at the next start.

## Reverse proxy and TLS

- Put a reverse proxy in front of every service that is reached from outside. The proxy ends TLS, and the service listens on the loopback address or on an internal network.
- Caddy gets and renews certificates by itself for a public host name. With nginx add an ACME client such as certbot and its renewal timer.
- A certificate from Let's Encrypt needs a public DNS name and port 80 reachable, or the DNS challenge, which also serves wildcard names. Try a new setup against the staging environment first, because the production one limits the number of requests.
- For a host that is not reachable from the internet use a certificate of your own authority, such as `tls internal` in Caddy.
- In the proxy pass the host and the address of the client on to the service, set timeouts and a largest body size, and redirect HTTP to HTTPS.
- Check the configuration with `caddy validate` or `nginx -t` before a reload, and reload without a restart.

## Access to the server

- Refuse incoming traffic by default, and open only SSH and the ports of the proxy.
- A port published by Docker goes around `ufw` and `firewalld`, so check what listens with `ss -ltnp`.
- Sign in over SSH with keys, with password sign-in and root sign-in turned off.
- Turn on automatic security updates of the operating system.

## Reproducible

- Keep unit files, proxy configuration, and setup scripts in the repository. A change made by hand on the server is lost with the server.
