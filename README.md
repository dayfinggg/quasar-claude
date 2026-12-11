# quasar-claude

A Claude Code plugin that replaces parts of the system prompt with short rules. With it Claude answers in short plain prose in the user's language, checks facts and searches the web when a detail may be out of date, keeps to the task it was given, and checks commands and results before it reports. It also sets rules for clean code and brings the skill `writing-clean-code`, which Claude loads before it writes or changes code and which leads it to short rule files on design, errors, security, performance, tests, and the language in use. The skill `working-with-git` sets how Claude splits work into commits, writes messages in the Conventional Commits format, and branches, merges, and undoes changes. Six more skills hold the rules for one kind of work each, and Claude loads the one that fits before it starts. They are `working-with-databases`, `debugging-failures`, `writing-tests`, `designing-apis`, `building-and-deploying`, and `building-interfaces`, and they keep everything on the user's own machines and servers. Five further skills are `writing-documentation`, `optimizing-performance`, `upgrading-dependencies`, `working-on-servers` for work over SSH, and `recalling-past-sessions` for finding what an earlier session did and decided.

## Install

Type this at the prompt of a Claude Code terminal session, answer `y` to add the marketplace, and press Enter to pick the user scope:

```
/plugin install quasar --marketplace dayfinggg/quasar-claude
```
