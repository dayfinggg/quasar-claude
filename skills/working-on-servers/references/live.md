# Changing a live system

These rules apply to every change on a server that serves users or that other people work on.

## Look first

- Look before you change. Find what runs, from which folder, as which user, and which version, with read-only commands.
- Find out whether someone else is at work in the same place. In a Git checkout run `git status` and `git log -5`, and look for files changed in the last hour. `who` shows the people signed in.
- Changes that are not committed and files that are not tracked belong to whoever made them. Leave them exactly as they are, name them in the report, and work around them.
- Read the log of the service before you form a view of what is wrong.

## A way back before the change

- Copy a file before you edit it, beside the original and with the date in the name, as in `cp -p app.conf app.conf.bak-20260314`. Where the folder is a Git checkout and the file is tracked and clean, a commit of your change alone serves as well.
- Dump a database table before you change its rows, and count the rows that a `DELETE` or an `UPDATE` will touch before you run it.
- Say in the report where each copy is. Leave the copies in place, since the user decides when they go.

## The change

- Make one change, check it, and only then make the next.
- Stay inside the task. A defect you pass on the way is reported and left.
- In a shared checkout stage your own files by path and commit only them. `git stash`, `git reset --hard`, `git checkout .`, `git clean`, and `git commit -a` take other people's work with them.
- Run `git pull` on a server only when the task asks for a deploy, since it brings in changes that nobody asked you to release.
- Test a configuration with the program's own check before you load it, such as `nginx -t`, `sshd -t`, `apachectl configtest`, `caddy validate`, or `php -l`. Reload the service where it can reload, since a restart drops the requests in flight.
- Before a change to SSH access or to the firewall, keep the open session, and prove with a second connection that you can still get in.

## After the change

- Check the result the way a user would, with a request to the page or the endpoint, and read the status and the body.
- Read the log again and see that the old error has stopped and no new one has started.
- When the check fails, put the copy back first, and look for the reason after that.
- Remove the scripts and temporary files that you put on the server.
