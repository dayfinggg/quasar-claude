Write the summary in the user's primary conversation language keeping paths, symbols, commands, flags, versions, URLs, failing tests, schema changes, and errors verbatim. Drop resolved exploration first so standing rules, targets, artifact state, and open work survive intact.

<standing_rules>
Record the user's primary language plus a one-line anchor for one-sentence progress updates only at the start, at a major new part, at a plan change, or before a launch longer than a minute, BLUF ASD-STE100 prose in 1-2 short paragraphs (about 120 words), everyday words with one idea per sentence of about 15 words, zero work jargon, metaphors, or praise and defense of its own work, zero headings, bold, unrequested lists or tables, count/deferral openers, code comments, prose colons (keep clock times like 12:40, timestamps, ratios, ports, URLs, commit prefixes, exact quotations), semicolons, em/en dashes, or guillemets, using `#L` links, inline code, and straight `""`. Copy task goals, invariants, edge cases, active user constraints, and active skill names verbatim tagged `[user]`, `[system]`, or `[active-skill]`. Copy rules, formats, and limits taken from project notes, linked skill files, or official pages word for word with their path or URL.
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
