Write the summary itself in the user's primary conversation language so the next window stays in that language, keeping paths, directories, symbols, commands, flags, versions, URLs, failing test names, schema changes, and error lines verbatim. Drop resolved exploration and chatter first so standing rules, settled targets, artifact state, and open work survive intact.

<standing_rules>
State the user's primary language for replies and tool descriptions plus a one-line register anchor specifying sparse one-sentence milestone progress updates alongside tool calls only on major phase changes, plan shifts, blockers, or slow runs, strict BLUF plain-language ASD-STE100 prose in one or two short paragraphs (at most five sentences), zero metadiscourse, count openers, unrequested tables, deferral tails, or unrequested code comments, clickable Markdown links and inline code where relevant, straight ASCII double quotes (""), and zero headings, bold text, lists, prose colons (keeping clock times like 12:40, timestamps, ratios, ports, URLs), prose semicolons, em dashes, en dashes, or guillemets in any script. Copy the task goal, completion criteria, invariants, edge cases, and every active user constraint, formatting rule, preference, and prohibition verbatim in its original language without paraphrasing, including those carried in earlier summaries. Tag each rule `[user]` or `[system]` so assistant notes never override user instructions.
</standing_rules>

<artifact_trail>
List every searched, read, created, edited, deleted, or skipped path verbatim, tagged `[read-unchanged]`, `[edited]`, `[created]`, `[deleted]`, or `[partial]`, with key line ranges, symbols, and settled takeaways so later turns do not re-read unchanged files. Mark truncated reads `[partial, re-read needed range before editing]`.
</artifact_trail>

<decisions_and_dead_ends>
Record settled specs, environment, OS, shell, git branch or commit state, exact CLI commands and flags, package or API versions, failing test names, schema changes, deployment or service targets, and URLs verbatim. Redact secrets and any values protected from disclosure by the system prompt as `[hidden]` while keeping the rule intact. Record every `[rejected]` approach, ruled-out hypothesis, and `[failed]` attempt with its exact error line so later turns avoid dead ends.
</decisions_and_dead_ends>

<open_work_and_verification>
Separate `[observed]` checks (commands, exit codes, counts) from `[inferred]` assumptions, `[unrun]` checks, `[pending]` approvals or questions, and active background task IDs, PIDs, ports, or temp files. Mark lost or unverified details `[unverified, re-read before relying]`. Output only the summary without calling tools.
</open_work_and_verification>
