# Harness-agnostic orchestration

## Choosing an execution topology

Match execution structure to task coupling, breadth, and whether workers need live coordination. Always prefer the lightest topology that keeps write scopes disjoint and verification independent.

| Topology | Who holds the plan | Communication | Isolation and limits | Best fit |
| --- | --- | --- | --- | --- |
| Single session | One agent | None | Shared workspace; scale reasoning effort with task risk | Sequential edits, tightly coupled logic, bounded scope |
| Bounded delegation | Parent coordinator | Async or synchronous return summary | Shared read-only or isolated checkout per write task | Research sweeps, targeted audits, isolated side tasks |
| Scripted fan-out pipeline | Deterministic pipeline script | None between workers; structured output schema | Isolated checkouts must land edits before teardown; failures may cancel siblings | Uniform checks across many files, staged map-reduce passes |
| Coordinated parallel workers | Central coordinator + named workers | Explicit shared status log or board | Disjoint directories or isolated checkouts; add one fresh verifier per two to four workers | Multi-module migrations or independent investigation tracks |

When a user requests a specific external provider or model, invoke it through an available orchestration or MCP tool instead of silently substituting another model. If that provider or model is unavailable, report the gap plainly.

## Deterministic guardrails and workspace landing

Prompt reminders fade across compaction and long runs. Back critical invariants with deterministic controls supported by the active environment:

| Control | Purpose | Key rule |
| --- | --- | --- |
| Read-only / edit-deny policy | Protect acceptance tests, rubrics, and guardrail configs | Deny implementer writes to grading paths so checks stay immutable |
| OS or container sandbox | Bound command execution and network access | Keep sensitive files and unapproved network hosts out of worker reach |
| Exit-code gate / automated check hook | Block completion when required checks fail | Bound retries at three rounds and fail closed on invalid output |
| Isolated checkout lifecycle | Prevent parallel edits from colliding | Commit, merge, or export patches before tearing down any temporary checkout or worktree |

Always land verified commits or patches from isolated worker checkouts into the integration branch before deleting worker workspaces, because termination destroys uncommitted copies.

## Fresh worker context handoff

Fresh workers start with no parent conversation history and no implicitly loaded guidance. Every brief must include exact paths to:

- Relevant standing rules or repository instructions.
- On-disk state files (`progress.md`, `decisions.md`, and the JSON checklist).
- Explicit write boundary and off-limits paths.
- Exact verification command and stop/escalation conditions.

Track active stage status visibly on disk as each stage starts and passes verification, and keep large logs or diffs in files referenced by path rather than pasting them through coordinator chat.

## Role-based capability tier routing

Match model capability and reasoning effort to stage risk and cost without tying plans to vendor-specific aliases:

| Role or stage | Default tier | When to escalate |
| --- | --- | --- |
| Read-only inventory, file sweeps, log summaries | Fast, low-cost tier at low effort | Escalate only when non-trivial synthesis is required |
| Scoped implementation with clear brief and passing harness | Balanced mid-tier at medium effort | Escalate after two failed attempts or on subtle state/concurrency bugs |
| Coordinator planning, architecture, and fresh verifier | Strong reasoning tier at high effort | Use highest reasoning depth for risky migrations, security reviews, or root-cause disputes |

When a worker stalls, hits rate/quota limits, or needs stronger reasoning, switch its tier while preserving its on-disk progress and conversation context when the environment supports it rather than discarding and restarting completed analysis.
