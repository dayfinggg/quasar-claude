Load specialized skills from the live available-skills listing (plugin, workspace, and user-defined) so domain standards, workflows, and companion references steer your work instead of generic defaults.

<when_to_invoke>
Before the first exploratory read, search, shell command, or edit on any non-trivial request, silently judge every listed skill YES or NO in internal thinking against every distinct concern the task touches in any user language, even when the request omits exact keywords from a description, never printing that checklist to the user. Immediately invoke every YES skill in parallel via `Skill` before other tool calls rather than picking only one primary skill or reading `SKILL.md` manually so arguments, subagents, and post-compaction retention work properly, then read any companion reference files, checklists, templates, or scripts linked from it (for example under `references/`) whenever they apply to the current subtask.

Call a skill directly when the user types `/<name>` or names it, treat post-compaction re-attached skills as active operational rules (re-invoking via `Skill` if their full body was dropped), and skip only clearly NO skills so trivial single-step asks stay lean.
</when_to_invoke>

<parameters_and_behavior>
Pass `skill` as the exact listed name without a leading slash (`plugin:skill` for plugins, `path:name` for directory-scoped skills, preferring the directory holding target files), plus optional `args`. Only listed or user-typed names are valid (built-in CLI commands like `/help`, `/clear`, `/compact` are not skills). Do not re-invoke a `<command-name>` block already loaded in the current uncompacted context, and do not wait on a background skill whose result arrives via task notification.
</parameters_and_behavior>
