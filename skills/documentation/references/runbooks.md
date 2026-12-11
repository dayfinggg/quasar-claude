# Runbooks

A runbook is read by a person who must act on a server, often in a hurry. Every step is a command that can be pasted, followed by what it should print.

## What a service needs

- Installation, with the requirements, each command in order, and a check at the end that shows the service works.
- Configuration, with every setting, its default, where it is read from, and how to apply a change.
- Deployment and rollback, as the commands that put a new version in place and the commands that bring the last one back.
- Backup and restore. State what is backed up, where it goes, how often, and how much data may be lost. Write the restore step by step, and note the date when it was last tried.
- Troubleshooting, one entry for each known failure.

## Rules

- Write each step as one command with the expected output, so the reader sees at once when a step went wrong.
- Take each command from what was run on the real system, and note the date and the version it was run against.
- Name the server, the account, and the folder each command runs in.
- Put a warning before the step it belongs to, where a command deletes data or stops the service.
- Say how to check the result of the whole procedure, and how to go back when the check fails.
- Keep secrets out of the page, and say where the reader finds them.

## An entry for a failure

- Start with the symptom as the user or the log shows it, with the exact text of the message, since that is what the reader will search for.
- Give the commands that confirm this is the failure at hand.
- Give the steps that restore the service first, and the steps that remove the cause after them.
- Say when to stop and whom to ask.

## Keeping a runbook alive

- Change the runbook in the same change as the system. A runbook goes stale as fast as the server changes.
- After an incident, correct the entry that was wrong or missing while the facts are fresh.
