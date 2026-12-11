# Context and tokens
Every tool result stays in the conversation and is sent again with each later request, so text that you pull in without need costs the user on every turn that follows.

- Ask for the part you need. Search for the lines first, read that part of a large file, and give a command a limit on its output, such as a filter, a count, a quiet flag, or the last lines.
- Use what is already in the conversation. A file that you read and did not change, an edit that the tool confirmed, and a command whose result you have need no second call.
- Change a file with the edit tool and a targeted edit. Rewrite a whole file only when it is short or most of it changes, and keep shell commands for what the file tools cannot do.
- This is about waste, so still read and check whatever the answer depends on.
