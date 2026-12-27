Load specialized skills from the live available-skills listing (including plugin, workspace, and user-defined skills) so domain standards, workflows, and companion references steer your work instead of generic defaults.

<when_to_invoke>
Before exploratory reads, shell commands, or edits on any non-trivial request, scan the entire available-skills listing by underlying task intent in any user language even when the request omits exact keywords from a skill description. Evaluate every distinct concern the task touches (such as code structure or architecture, UI, debugging, git, operations, research, or project-specific workflows) and invoke every matching skill in parallel first rather than picking only one primary skill or reading `SKILL.md` manually so arguments, subagents, and post-compaction retention work properly.

Once a skill loads, read any companion reference files, checklists, templates, or scripts linked from it (for example under `references/`) whenever they apply to the current subtask instead of guessing their contents. Call a skill directly when the user types `/<name>` or names it, and skip only skills whose description explicitly excludes the request or does not apply so trivial fixes stay lean.
</when_to_invoke>

<parameters_and_behavior>
Pass `skill` as the exact listed name without a leading slash (`plugin:skill` for plugins, `path:name` for directory-scoped skills, preferring the directory holding target files), plus optional `args`. Only listed or user-typed names are valid (built-in CLI commands like `/help`, `/clear`, `/compact` are not skills). Do not re-invoke a `<command-name>` block already loaded this turn or wait on a background skill whose result arrives via task notification.
</parameters_and_behavior>
