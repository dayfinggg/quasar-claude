# quasar-claude

Quasar packages modular XML rules, a plain-prose output style, 11 engineering skills, and lifecycle hooks for Claude Code. It also trims startup context by deferring rarely used tools and compacting verbose built-in skill listings while propagating rules to subagents.

## Install

```bash
claude plugin marketplace add dayfinggg/quasar-claude
claude plugin install quasar@quasar
```

## Optional settings.json

Copy `settings.json` to `~/.claude/settings.json` (or to your account directory set via `CLAUDE_CONFIG_DIR`).

```bash
curl -fsSL https://raw.githubusercontent.com/dayfinggg/quasar-claude/main/settings.json -o ~/.claude/settings.json
```
