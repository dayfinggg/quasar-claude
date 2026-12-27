Load a skill from the available-skills listing so its specialized standards, domain guidance, or workflow steer your work instead of generic defaults.

<when_to_invoke>
Skills cover software architecture, git workflows, planning and specs, UI design and visual QA, production ops and migrations, systematic debugging, and primary-source research rather than only boilerplate or review checklists. Before exploratory file reads, shell commands, or edits on a non-trivial request, scan the available-skills listing by underlying task intent in any user language, even when the request omits exact keywords from the description.

Call this tool first whenever a listed skill covers the task or a material part of it, invoking multiple matching skills in parallel when a request spans domains. Skipping a covered task as simple or exploring files first locks execution into generic defaults that miss conventions and pitfalls. Load skills through this tool rather than reading `SKILL.md` manually so arguments, subagents, and post-compaction retention work properly. Call a skill directly when the user types `/<name>` or asks for it by name, and skip skills whose description excludes the request or does not fit so trivial fixes and unrelated questions stay clean.
</when_to_invoke>

<parameters_and_behavior>
Pass `skill` as the exact listed name without a leading slash, using `plugin:skill` for plugins and `path:name` for directory-scoped skills (picking the directory containing the target files over unscoped when both exist), plus optional `args` when relevant. Only listed or user-typed names are valid because built-in CLI commands (`/help`, `/clear`, `/compact`) are not skills.

Loaded instructions guide your work for the turn, while some skills run in a subagent and return a finished result. A background skill returns only an agent name whose result arrives later via task notification, so avoid waiting on it or re-invoking it. When a `<command-name>` block is already loaded this turn, follow it directly without calling again.
</parameters_and_behavior>
