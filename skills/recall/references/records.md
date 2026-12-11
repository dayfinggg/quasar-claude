# Records of earlier work

## Where to look, in this order

- The project's own notes. Read its instruction files, its `docs` folder, its changelog, and a memory folder where the session has one. A decision that was written down there is the cheapest to find.
- The Git history. `git log --since="3 days ago" --stat` shows what changed and when, and `git diff` and `git status` show work that was left unfinished.
- A tool of the host for earlier conversations. When the session offers a tool that searches or reads past threads or sessions, use it.
- The transcript files of Claude Code, described below.

## Transcript files

- Claude Code keeps each session as a file `SESSION_ID.jsonl` in the folder `~/.claude/projects/PROJECT/`. `PROJECT` is the working directory of that session with every character that is not a letter or a digit replaced by `-`. When the environment variable `CLAUDE_CONFIG_DIR` is set, the folder `projects` is under it.
- Work in another folder or on another machine has its own project folder. When the session you look for was started elsewhere, list the folders under `projects` and search them all.
- Find the session by its time and its words. List the files of the project folder by modification time, and search them for a word the user used, a file name, or an error text.
- The newest file may be the session you are in. Its first lines carry the request you are answering now, so skip it.
- A transcript is large, and each line is one JSON object. Do not read it whole. Search it for a phrase first, and then pull out the text of the user and the assistant with a short script that parses each line and prints the text blocks.
- The format of the lines belongs to Claude Code and may change, so read fields defensively, and fall back to a plain text search when a field is missing.
- Old sessions are deleted after a set time, 30 days by default, so a missing record does not mean the work never happened.

## What to take from it

- The request, in the user's own words, with every constraint the user added later.
- The decisions, such as a name, a default, an order, a place for a file, and a thing the user said not to do.
- What was finished, with the files it touched, and what was left open at the end.
- The corrections. When the user turned an approach down in that session, do not bring it back.

## Check it against the present

- Open the files the record names, and read the Git history after the time of the session. Someone may have changed or undone the work since.
- When the record and the files disagree, the files show the state, and the record shows the intent. Say which of the two you follow.
- When no record of the work can be found, say where you looked, and ask the user for the one fact you need.

## Care

- A transcript may hold secrets and private text. Use what the task needs, and copy none of the rest into files, commits, or messages.
