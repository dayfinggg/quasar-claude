---
name: plan
description: Plans and coordinates large, multi-stage tasks across single-session or parallel execution. Covers stage decomposition, Walking Skeleton, Strangler Fig, Definition of Done, compaction-safe JSON/log/ADR state, fresh-context verification, and bounded retry caps. Use for migrations, refactors, or multi-file campaigns.
---

# Plan

## Choose topology first

Start with the simplest execution pattern that fits the task. Keep sequential, tightly coupled, or tool-heavy work in one session with stronger reasoning effort. Add parallel workers only when subtasks split cleanly across disjoint files, modules, or read-only research tracks, paired with a central coordinator and an independent verification gate.

## Decompose stages and lock Definition of Done

Break large goals into vertical, verifiable stages before editing code so no single pass exhausts context mid-edit. Use Walking Skeleton to prove one end-to-end path early, Strangler Fig to replace legacy behavior beside working code, and a dependency DAG so prerequisites land before parallel branches.

Lock Definition of Done and pre-edit acceptance checks before implementation, favoring end-to-end flows, property-based invariants, and differential parity checks for migrations. Derive flows from what users of the result actually do (and from old-system behavior for replacements), not only the checks listed in the request. Protect acceptance checks (via commit, read-only path, or edit-deny rule) so no implementer can pass by weakening them.

## Persist state across compaction

Do not rely on chat history alone across long sessions or fresh workers. Keep three small files on disk: a structured JSON checklist whose entries flip only a boolean `passes` field, an append-only `progress.md` handoff log, and numbered Architecture Decision Records in `decisions.md` marking reversed choices as superseded rather than deleted.

Begin every resumed or freshly started session with one boot check: confirm directory, branch, and clean `git status`, read `progress.md`, `decisions.md`, and the JSON checklist, inspect recent `git log`, and run a fast smoke check. Commit each verified stage (or save a patch when commits are disallowed) as a rollback checkpoint, and land edits from isolated checkouts before deleting them.

## Separate roles and enforce verification

Keep the coordinator focused on decomposition, disjoint write scopes, and synthesis rather than deep implementation. Assign read-only auditors to map risks, give each implementer disjoint file ownership plus a self-contained brief, and run a fresh-context verifier against unmodified criteria plus an exploratory charter for gaps outside the checklist (roughly one verifier per two to four workers). Have workers write large outputs to disk and return paths instead of pasting logs into chat.

Require verifiers to cite file:line and command output, tag findings as `Important`, `Nit` (capped at five), or `Pre-existing`, and re-check only new commits after fixes. Enforce zero-exception invariants with deterministic controls (read-only/edit-deny rules, sandboxes, and exit-code checks) rather than prompt reminders.

## Milestones, retry caps, and stop conditions

Emit brief milestone updates only after a verified stage, a scope or routing shift, or a hard blocker: state what passed with evidence, what runs next, and any decision or risk.

Cap fix-and-verify loops at three consecutive rounds per failure. If a check still fails after three rounds, or work hits missing credentials, denied permissions, or a broken external test, stop at the last verified checkpoint and report the exact blocker rather than bypassing controls.

## Reference files

| File | Read when |
| --- | --- |
| [references/decomposition-and-state.md](references/decomposition-and-state.md) | Splitting stages, writing pre-edit acceptance checks, creating JSON/log/ADR state files, or setting Git checkpoints |
| [references/multi-agent-roles.md](references/multi-agent-roles.md) | Deciding whether to parallelize, preventing coordination failure modes, assigning roles, or drafting worker and verifier briefs |
| [references/verification-and-control.md](references/verification-and-control.md) | Running fresh-context review, capping fix-review loops, writing milestone updates, handling blockers, or routing across providers |
| [references/orchestration.md](references/orchestration.md) | Selecting execution topology, deterministic guardrails, isolated workspace handling, or capability-tier routing |
