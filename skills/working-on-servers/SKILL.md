---
name: working-on-servers
description: Holds the rules for work on a running server over SSH. Use before the first remote command of every task that inspects, fixes, changes, or deploys something on a server, or on several servers or sites at once, also for one small edit, because a remote change takes effect at once, other people may be working in the same place, and the local undo does not reach it.
---

# Working on servers

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A server is shared and live. So each task there starts with a look at what is running and who else is at work, each change has a way back that exists before the change, and the work ends with a check that the service answers.

## Steps

1. Read what the project says about its servers before the first command, in its README, its instruction files, and its runbooks. Take the host names, the paths, and the rules from there.
2. Read `references/remote.md` and `references/live.md` in full before the first remote command.
3. Check the task against every line below, and read the file of each line that fits, in full, before you start that part.
   - `references/incidents.md` for a site or a service that is down, slow, or answers with errors
   - `references/fleet.md` for the same change on several servers, sites, or copies of a project
4. Look at the state of the server before you change it, and name in the report anything there that is not yours.
5. Make the change by the rules you read. After it, on every server you changed, run the project's check of the service or request a page, and read the result before you report.
6. In the report say for each server what changed, where the copy of the old state is, and what was left as it was.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together.
