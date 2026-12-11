# Remote commands

These rules are about running commands over SSH from a session that cannot answer a prompt.

## The connection

- Use the host names from the user's SSH configuration and from the project's documents, and add no host of your own guess.
- Run every command so that it cannot wait for input. Pass `-o BatchMode=yes`, which fails where a password or a confirmation would be asked, and `-o ConnectTimeout=10`.
- Read the exit code. `ssh` returns the code of the remote command, and 255 for a failure of the connection itself.
- Use `sudo -n`, which fails where a password is needed. When it fails, tell the user, and do not look for a way around it.

## Several commands in one call

- Each call opens a connection, so send the commands that belong together in one call. Ten lookups in one script cost one round trip.
- Send a script on standard input, as in `ssh HOST bash -s < script.sh`, or through a heredoc whose delimiter is quoted, as in `ssh HOST bash -s <<'EOF'`. The local shell then leaves the text alone, and no quote has to be escaped twice.
- Start such a script with `set -eu`, so it stops at the first failed command.
- Print a marker line before each part of a long script, so the output can be read.
- Keep a single short command inline, in single quotes.

## Files

- Copy a file with `scp`, and a folder with `rsync -a`. Run `rsync` with `--dry-run --itemize-changes` first and read what it would change, a deletion above all.
- To change a remote file, edit it in place with a command that states the change, or copy it down, edit it, and copy it back. Compare the result with the old version by `diff` on the server.
- Write a remote file with a heredoc or a copy. A string pushed through several layers of quotes loses its dollar signs and backslashes.

## Long work

- Start a job that runs for more than a minute detached, in `tmux`, or with `nohup` and its output in a log file, and come back to read the log. A job tied to the connection dies with it.
- Give a command that may hang a limit with `timeout`.

## Secrets

- Do not print a file of secrets or the environment of a process into the session. Check that a value is set without showing it, as in `test -n "$TOKEN"`.
- Leave keys and passwords on the server where they are, and copy none of them to the local machine.
