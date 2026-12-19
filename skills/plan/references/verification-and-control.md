# Verification, milestone control, and escalation

## Layered verification order

Run cheap deterministic checks first and expensive or human-reviewed checks last, because catching broken types, lint, or unit tests locally in seconds avoids wasting verifier context or CI time on obvious defects.

1. Local fast gate: typecheck, linter, build, and scoped unit tests executed by the implementer after each edit.
2. Behavioral acceptance gate: end-to-end flows, property tests, or differential parity scripts proving real user or migration behavior.
3. Fresh-context independent review: a separate verifier that did not write the code inspects the diff, checks test diffs first for deleted or weakened assertions, and verifies end-to-end evidence.
4. Deterministic merge or stop gate: hooks, branch protection, or CI verifying the final clean tree before release or merge.

Freeze the commit or workspace snapshot before independent review begins. Reviewing a moving branch invalidates findings as soon as another edit lands.

## Acceptance scope beyond the checklist

A checklist holds what its author thought of, so a verifier that only replays it confirms the author's model and misses what nobody listed. Derive acceptance from the users of the result: name each role, list what that role does in a working day, and run those flows on the real target. For a replacement or migration, add a differential pass against the old system covering every observable behavior of the old system.

Give every verifier the goal and the roles together with the checklist, and reserve a time-boxed exploratory testing charter for what the list omits. Record each acceptance with its scope (which flows ran, how many checks) instead of a bare "passed" or "100%", because the coordinator and the user read that as covering everything. When a defect escapes to a user, sweep its whole class across all stages before the next stage starts, and add the missing check to the acceptance list.

## Keeping verifiers honest and bounded

An agent judging its own edits shares the author's blind spots, and an unconstrained review-fix loop can spin indefinitely on style preferences. Enforce four structural controls:

| Control | Implementation | Reason |
| --- | --- | --- |
| Immutable criteria | Read acceptance tests and review rubrics from the base branch or read-only paths protected by edit-deny rules | Prevents an implementer from passing by modifying the grading rubric |
| Evidence requirement | Require exact file:line citations, exit codes, and output excerpts rather than prose claims like "all tests pass" | Makes verification auditable and catches hallucinated passes |
| Severity tiers and nit cap | Tag findings as `Important`, `Nit` (capped at 5), or `Pre-existing` | Prevents minor naming nits from triggering dozens of automated fix-review commits and stops authors from being blocked by old bugs |
| Incremental re-review | Point follow-up verification rounds at prior findings and only the new diff commits | Costs fewer tokens and catches regressions without re-litigating settled code |

Tune one strong verifier rubric rather than stacking multiple redundant reviewers on the same pass, because overlapping reviewers multiply latency and cost while still missing unspecified domain invariants. Whenever a real defect escapes into production or manual review twice, convert it into a deterministic test, lint rule, or one-line review check triggered by matching diff paths.

## Stop conditions, retry caps, and blocker protocol

Define explicit exit conditions before starting long autonomous runs so the session neither stops prematurely after partial progress nor burns quota in an infinite loop:

| Condition | Action |
| --- | --- |
| All checklist stages have `passes: true` backed by fresh verifier evidence and clean cleanup | Complete the run and deliver final report |
| Same verification check fails across 3 consecutive fix rounds | Stop the loop, preserve the latest state, and escalate to the user with the failing output and ruled-out hypotheses |
| Two consecutive turns or review rounds produce zero forward progress or repeat identical tool calls | Halt automatic retries and pivot strategy or escalate |
| Missing credentials, unreachable external host, denied tool permission, or a pre-existing test that contradicts requirements | Do not mock, skip, or bypass; leave state clean and report the exact blocker |
| Destructive, irreversible, or externally visible step (production deploy, remote push, data deletion, external message) not explicitly pre-approved | Pause at a clean checkpoint and request user confirmation |

When a blocker affects only one independent branch of a multi-stage DAG, record the blocker in `progress.md`, continue unblocked stages that do not depend on it, and surface the blocked branch clearly in the next milestone update.

## Milestone updates during long runs

Long-running work fails user trust at both extremes: hours of silence force the user to interrupt and ask where things stand, while narrating every tool call clutters the conversation. Emit a brief user update only at high-signal transitions:

1. Immediately after a stage passes independent verification and commits cleanly.
2. When a discovery forces a material change in stage order, scope, or architecture.
3. When switching models, rerouting a slice to another provider, or spawning a new wave of workers after user direction.
4. Immediately upon hitting a hard blocker or exhausting the three-round fix cap.

Keep each milestone update to three short elements: what just finished with its concrete verification evidence, what runs next (including active workers or stages), and any decision made, risk noticed, or user input needed.

## Cross-provider and model routing discipline

Select capability tiers and reasoning effort intentionally across campaign roles rather than running every worker on the most expensive setting. See [orchestration.md](orchestration.md) for the role-based tier matrix.

When the user directs that a specific slice be handed to another provider's model (for instance, cross-model implementation or cross-provider review), honor that instruction explicitly:

1. Check declared orchestration or MCP tools that expose the requested provider and model.
2. Delegate the scoped slice with the same self-contained brief contract, write boundary, and verification criteria.
3. If the requested provider or model is unavailable in the active environment, report that gap plainly instead of silently substituting a local model.
