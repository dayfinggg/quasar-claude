# Multi-agent roles, failure modes, and briefs

## When to parallelize and when to stay single-agent

Adding parallel workers introduces coordination overhead, context fragmentation, and extra verification work. Choose topology by task structure:

| Task pattern | Recommended topology | Planning rule |
| --- | --- | --- |
| Decomposable parallel tasks | Multiple focused workers | Parallelize read-only exploration, independent module migrations, and separate audits |
| Inherently sequential planning | Single session or ordered stages | Keep tightly ordered state-dependent work in one context rather than splitting it |
| High single-agent baseline | Single session with higher effort | Raise reasoning effort or strengthen verification before adding more workers |
| Tool-heavy workflows | Narrow scoped workers | Give each worker a small, distinct tool and file scope instead of duplicating broad setups |
| Parallel implementation | Central coordinator + fresh verifier | Pair parallel workers with one coordinator and an explicit verification gate |
| High-risk investigation or review | Independent reviewers | Keep investigators independent before sharing conclusions to avoid premature convergence |

Scale worker count to task breadth: one agent for bounded or sequential edits, two to four workers for independent modules or comparisons, and scripted fan-out when processing dozens of uniform items. Three focused workers with disjoint ownership outperform larger groups with overlapping scopes.

## Common multi-agent failure modes and defenses

Multi-agent executions typically fail across three recurring clusters. Design every multi-agent plan to block them structurally:

| Failure cluster | Concrete failure modes | Structural prevention |
| --- | --- | --- |
| System design and specification | Disobeying task or role specs, step repetition, lost conversation history, unawareness of termination conditions | Explicit written brief with role boundaries, stop criteria, and on-disk checklist + progress log |
| Inter-agent misalignment | Conversation resets, failing to ask for clarification, task derailment, withholding findings, ignoring peer input, reasoning-action mismatch | Shared progress log, mandatory artifact paths on disk, explicit escalation rule on ambiguity, coordinator evidence spot-checks |
| Task verification and termination | Premature termination, missing or incomplete verification, incorrect verification | Fresh-context verifier, immutable pre-edit acceptance checks, deterministic exit gates requiring command output |

Two recurring anti-patterns deserve explicit guardrails. First, agents often misjudge hard milestones as infeasible early on or declare premature victory after finishing a subset; keeping an explicit checklist of remaining items with objective pass/fail checks prevents both. Second, passing long outputs back through a coordinator's chat creates a "game of telephone" that drops details and bloats context; have workers write deliverables, patches, or reports directly to disk and return concise file paths plus summary metrics.

## Role separation and write boundaries

Assign distinct roles with non-overlapping responsibilities so verification remains independent and parallel edits cannot collide:

| Role | Responsibility | Write boundary |
| --- | --- | --- |
| Coordinator | Breaks down stages, maintains on-disk plan state, assigns disjoint scopes, judges evidence, updates user | Plan state files and final integration merges only; avoids deep implementation while active workers run |
| Auditor or Explorer | Maps existing behavior, dependencies, hidden coupling, or security/migration risks | Read-only; writes only to designated report file if requested |
| Implementer | Executes one scoped stage, runs local checks, commits or writes staged outputs | Strictly disjoint directory, module, or isolated worktree; never modifies acceptance rubrics or sibling scopes |
| Independent Verifier | Fresh context; inspects diffs, runs acceptance and regression checks, audits test integrity | Read-only on production and test code; reports pass/fail verdict with evidence (roughly 1 verifier per 2 to 4 workers) |
| Stall Monitor | Checks whether active multi-agent work has gone silent or deadlocked without completion | Read-only; pings only the stalled member or alerts the coordinator |

Partition write scopes by directory, package, service, or isolated Git checkout before launching parallel implementers. Never assign two workers to edit the same file concurrently without isolated workspaces and an explicit integration step owned by the coordinator.

## Worker and verifier brief templates

Fresh workers and verifiers start without the coordinator's conversation history. Supply a self-contained brief so no agent guesses scope, modifies another worker's files, or stops without evidence.

Implementer brief template:

```text
Role: Implementer for stage S2 (invoices module)
Goal: Move the invoices module to the new payments client with parity against legacy responses.
Inputs: Read plan/progress.md, plan/decisions.md (ADR-001), and src/invoices/README.md. Ruled out: changing the shared client config.
Write boundary: Edit only files under src/invoices/ and tests/invoices/.
Off-limits: Do not edit tests/acceptance/, scripts/diff-module.sh, config/, or other src/* directories.
Done when: ./scripts/diff-module.sh invoices exits 0 and unit tests for src/invoices/ pass.
Stop and escalate when: Any acceptance test looks wrong, a required credential or host is unreachable, or the same check fails three rounds.
Return: Changed file paths, exact verification commands with pass/fail output, commit hash or patch summary, and any discovered risks in under 250 words.
```

Independent verifier brief template:

```text
Role: Independent Verifier for stage S2
Goal: Verify that stage S2 meets Definition of Done without regressions or weakened tests.
Inputs: Stage S2 entry in plan/checklist.json, base-branch acceptance tests under tests/acceptance/, and git diff main...HEAD.
Write boundary: Read-only. Do not edit source, config, or test files.
Checks to run: Run ./scripts/diff-module.sh invoices and the full regression suite; inspect git diff on test files first to confirm no assertions were removed or loosened.
Classification: Tag each finding as Important, Nit (at most 5), or Pre-existing. Every claim requires file:line or command output as evidence.
Return: Verdict (pass or fail), executed commands with exit codes and key output lines, and categorized findings in under 300 words.
```
