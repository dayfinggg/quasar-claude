---
name: plan
description: "Plans multi-stage tasks across single-session or parallel runs using decomposition, Definition of Done, JSON/log/ADR state, fresh-context verification, and bounded retries. Use for migrations, refactors, or multi-file campaigns."
---

# Plan

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

| Task involves | Read |
| --- | --- |
| Stages, acceptance checks, JSON/log/ADR state, checkpoints | [references/decomposition-and-state.md](references/decomposition-and-state.md) |
| Parallelism, failure modes, roles, briefs | [references/multi-agent-roles.md](references/multi-agent-roles.md) |
| Fresh review, retry caps, milestones, blockers | [references/verification-and-control.md](references/verification-and-control.md) |
| Topology, guardrails, isolated checkouts, tiers | [references/orchestration.md](references/orchestration.md) |

## Baseline

- Choose the simplest topology; parallelize only disjoint write scopes with a coordinator and fresh verifier.
- Lock immutable pre-edit acceptance checks from real user flows before editing code.
- Track state on disk (JSON checklist, `progress.md`, ADRs in `decisions.md`) and smoke-check on resume.
- Cap fix-verify loops at three rounds; land isolated checkout edits before deleting workspaces.

## Related skills

Use `git` for checkpoints/worktrees and `tests` for acceptance and differential tests.
