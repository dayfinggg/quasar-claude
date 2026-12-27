Load a skill from the available-skills listing so specialized domain standards steer your work instead of generic defaults.

<when_to_invoke>
Skills cover software architecture, git workflows, planning and specs, UI design and visual QA, production ops and migrations, systematic debugging, and primary-source research. Before exploratory reads, shell commands, or edits on any non-trivial request, scan the available-skills listing by underlying task intent in any user language even when keywords differ.

Invoke every matching skill in parallel first rather than reading `SKILL.md` manually so arguments, subagents, and post-compaction retention work properly. For any non-trivial feature, shared component, or multi-file code change in a medium-or-larger project, always invoke `software-architecture` alongside any other matching domain skill (such as `visual-design-qa`, `systematic-debugging`, or `ops-and-migrations`). Call a skill directly when the user types `/<name>` or names it, and skip excluded or non-matching skills so trivial fixes stay lean.
</when_to_invoke>

<parameters_and_behavior>
Pass `skill` as the exact listed name without a leading slash (`plugin:skill` for plugins, `path:name` for directory-scoped skills, preferring the directory holding target files), plus optional `args`. Only listed or user-typed names are valid (built-in CLI commands like `/help`, `/clear`, `/compact` are not skills). Do not re-invoke a `<command-name>` block already loaded this turn or wait on a background skill whose result arrives via task notification.
</parameters_and_behavior>
