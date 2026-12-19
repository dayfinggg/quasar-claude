# Stage decomposition and durable state

## Work breakdown and dependency order

Decompose multi-hour or multi-file tasks into vertical, independently verifiable stages before writing production code, because monolithic passes exhaust context mid-edit and leave broken intermediate state that later turns must reverse-engineer.

Apply established decomposition patterns where they fit rather than inventing ad-hoc orderings:

| Pattern | Apply when | Why |
| --- | --- | --- |
| Walking Skeleton | Building a new service, pipeline, or integration from scratch | Proves wiring, build, and deployment path end to end before adding breadth |
| Strangler Fig | Replacing a legacy system route by route or module by module | Shifts traffic or features incrementally beside working behavior so rollback stays local |
| Dependency DAG | Coordinating parallel work across modules, packages, or services | Separates critical-path prerequisites (shared schema, config, contracts) from independent parallel branches |
| Incremental clean state | Any session spanning multiple turns, handoffs, or compactions | Guarantees each finished stage compiles, passes checks, and merges cleanly without unfinished debris |

Size each stage so one worker can finish and verify it in a single bounded run without overflowing context. Split oversized tasks recursively when a stage uncovers unexpected subproblems, keeping every leaf tied to one concrete deliverable and one check.

## Definition of Done and pre-edit acceptance checks

Establish a shared Definition of Done before edits begin so every worker and verifier judges completion against the same bar rather than subjective impressions. Follow Acceptance Test-Driven Development by writing small, black-box acceptance checks from the user's perspective before changing implementation code, because reviewing ten acceptance tests up front is faster and more reliable than auditing hundreds of changed lines afterward.

Choose checks by what they catch, keeping fast feedback early per the Test Pyramid while ensuring at least one high-signal behavioral check guards every stage:

| Check type | Best use | Blind spot it closes |
| --- | --- | --- |
| Fast unit, type, and lint checks | After every edit and before handing off | Catches syntax, type, and local logic regressions in seconds |
| End-to-end (E2E) flow check | Driving the real app, CLI, API, or browser | Proves the wired system works; unit tests can pass while the feature is broken |
| Property-based test | Parsers, serializers, financial rules, idempotent migrations | Generates inputs outside the author's assumptions to test round-trip, invariant, and idempotency properties |
| Differential test | Rewrites, platform moves, and data migrations | Sends identical or sampled inputs to old and new systems and flags every unapproved behavioral diff |

Keep checks deterministic and fast enough to run repeatedly; flaky tests train agents to retry instead of diagnosing root causes, and slow checks encourage batching too many edits between runs. Freeze acceptance checks before implementation (via commit, read-only scope, or edit-deny policy) so a worker cannot make a failing check pass by deleting or loosening assertions.

## Compaction-safe on-disk state

Chat history compresses across compaction and disappears across fresh workers. Keep durable working state in three small, focused files inside a dedicated working directory (or temporary plan folder removed at completion if it should not land in the repository).

Use JSON rather than Markdown for the stage checklist, because models are less likely to overwrite or delete criteria in structured JSON when updating only the `passes` boolean:

```json
{
  "goal": "Move the invoices, refunds, and payouts modules to the new payments client",
  "stages": [
    {
      "id": "S1",
      "title": "Shared payments client and config skeleton",
      "depends_on": [],
      "owner": "platform",
      "write_scope": ["config/", "src/payments/"],
      "verification": "npm run test:payments && ./scripts/smoke.sh",
      "rollback": "git revert <commit>",
      "passes": false
    },
    {
      "id": "S2",
      "title": "Invoices differential parity and switch",
      "depends_on": ["S1"],
      "owner": "invoices",
      "write_scope": ["src/invoices/"],
      "verification": "./scripts/diff-module.sh invoices",
      "rollback": "git revert <commit>",
      "passes": false
    }
  ]
}
```

Maintain an append-only `progress.md` handoff log updated at the end of every verified stage or before stopping, so a resumed session or replacement agent understands current state without re-reading the entire workspace:

```markdown
### YYYY-MM-DD Stage S1 verified
- Commit: 9a4c21e
- Evidence: npm run test:payments (14 passed), smoke.sh exit 0
- Active next: S2 (invoices) and S3 (refunds) in parallel
- Open risks: retry behavior of the legacy gateway for payouts still unverified
```

Record architecturally significant choices (data layout, interfaces, migration trade-offs, external constraints) as lightweight Architecture Decision Records in `decisions.md`, because future turns or fresh agents otherwise blindly accept stale choices or blindly reverse load-bearing ones. Number entries monotonically and mark reversed decisions as `Superseded by ADR-NNN` instead of deleting them:

```markdown
### ADR-001 One payments client for all modules
- Status: Accepted
- Context: Three modules call the legacy gateway with separate retry and timeout settings.
- Decision: Route every call through one client with declarative settings per operation.
- Consequences: Removes divergent retry behavior; requires gateway fixtures in local E2E checks.
```

## Cold-start boot sequence and rollback checkpoints

Require every resumed session, post-compaction continuation, or freshly spawned implementer to follow the same cold-start routine before touching files:

1. Confirm working directory, branch, and clean `git status`.
2. Read `progress.md`, `decisions.md`, and the stage checklist JSON.
3. Inspect recent commits (`git log --oneline -20`) to verify disk matches recorded state.
4. Run a fast baseline smoke check before starting new edits so pre-existing breakage is fixed before compounding it.

Commit each verified stage to Git (when commits are allowed) before starting dependent work and record the commit hash in `progress.md`; otherwise save a diff patch next to the progress log. Git commits serve as authoritative rollback checkpoints across parallel workers and session restarts. If a later change breaks checks unexpectedly, inspect `git diff` and revert cleanly to the last green checkpoint instead of stacking speculative patches on broken state.
