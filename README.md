Quasar is a runtime optimization and workflow plugin for Claude Code. It trims noisy startup prompt sections and unused built-in listings, enforces native file tools through linear-time shell guards, keeps the exit code of piped Bash tests, builds, and linters in `bypassPermissions` mode, replaces leftover sentence colons, semicolons, long dashes, and typographic quotes in replies while code, quotes, links, and tables stay untouched (`fixReplyPunctuation` in `config.json`), delivers changed rules to conversations that were already open, routes subagents by task complexity and cost, preserves subagent rules across compaction, and ships seven auto-invoked domain skills (`git-workflow`, `ops-and-migrations`, `plan-and-spec`, `research-and-synthesis`, `software-architecture`, `systematic-debugging`, `visual-design-qa`).

> [!IMPORTANT]
> Apply the recommended `settings.example.json` into `~/.claude/settings.json` for stable behavior, and verify that no other plugins overwrite system prompt sections or conflict with your `CLAUDE.md` or `AGENTS.md` files. Claude Code function hooks do not run in Desktop SSH or WSL remote sessions for locally installed user mods, and Team or Enterprise accounts with managed mod restrictions may skip user-installed mods unless installed by an administrator.

Install the plugin from this marketplace.

```bash
claude plugin marketplace add dayfinggg/quasar-claude
claude plugin install --scope user quasar@quasar-marketplace
claude plugin list
```

Update an existing user-scope installation after new releases.

```bash
claude plugin marketplace update quasar-marketplace
claude plugin update --scope user quasar@quasar-marketplace
```

Recommended user settings are provided in [settings.example.json](settings.example.json). They configure `bypassPermissions` mode, `high` default effort, empty commit and PR attribution, `subagentPromptCacheTtl: "1h"`, disabled bundled skills and cloud connectors, and MCP discovery caching. On Linux or macOS servers, set `"defaultShell": "bash"`.
