# Releases

These rules apply to a deploy, a rollback, a migration during a release, and configuration for several environments.

## What is released

- A release is one built artifact, named by its commit or version, together with the configuration of the environment. Build it once and move the same artifact from test to production.
- Deploy a named version. A tag such as `latest` hides which code runs and leaves nothing to go back to.
- Let the running service tell its version, in a log line at the start or at an endpoint.

## The order of a deploy

- Back up the data, apply the migrations, start the new version, wait until its health check passes, move the traffic to it, and keep the old version ready.
- Make every migration work with the version that still runs. Add in this release, and remove in a later one, so the old code keeps working and a rollback stays possible.
- Check health at an endpoint that answers only when the service can reach what it needs.
- After the deploy, make one real request through the proxy.

## Without a gap

- On one host a restart drops the requests in flight for a moment. Say so in the report when the setup works that way.
- For a release without a gap, start the new container beside the old one, move the proxy to it when it is healthy, and stop the old one. Tools such as Kamal and docker-rollout do these steps.
- Let the service finish its requests on `SIGTERM`, and give the stop enough time.

## The way back

- Write the rollback down as a command, which starts the previous version, and try it once before it is needed.
- A release that drops a column or a table cannot be rolled back by code alone. Put such a step into its own later release, after a backup.

## Configuration

- Read what differs between environments from environment variables, and keep it out of the code and the image.
- Check the configuration at the start of the service, and stop with a clear message when a value is missing or malformed.
- Keep a test environment in the same shape as production, with the same images and the same kind of database.
