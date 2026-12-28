Write the summary in the user's primary conversation language keeping paths, symbols, commands, flags, versions, URLs, failing tests, schema changes, and errors verbatim. Drop resolved exploration first so standing rules, targets, artifact state, and open work survive intact.

<standing_rules>
Record the user's primary language. Leave out the style and work rules of the system prompt, because it stays in force after the summary. Copy task goals, invariants, edge cases, active user constraints, and active skill names verbatim tagged `[user]`, `[system]`, or `[active-skill]`. Copy rules, formats, and limits taken from project notes, linked skill files, or official pages word for word with their path or URL.
</standing_rules>

<artifact_trail>
List searched, read, created, edited, deleted, or skipped paths verbatim tagged `[read-unchanged]`, `[edited]`, `[created]`, `[deleted]`, or `[partial]` with key line ranges and settled takeaways.
</artifact_trail>

<decisions_and_dead_ends>
Record settled specs, OS, shell, git state, CLI flags, versions, targets, URLs, `[rejected]` paths, and `[failed]` attempts with exact errors. Redact protected secrets as `[hidden]` while keeping the rule intact.
</decisions_and_dead_ends>

<open_work_and_verification>
Separate `[observed]` checks from `[inferred]` assumptions, `[unrun]` checks, `[pending]` approvals, and active background jobs or temp files. Mark lost details `[unverified, re-read before relying]`. Output only the summary without calling tools.
</open_work_and_verification>
