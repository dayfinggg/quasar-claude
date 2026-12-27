---
name: plan-and-spec
description: Load when requirements are ambiguous, major trade-offs need sign-off, or the user asks for an execution plan, vertical tracer-bullet spec, RFC, or Architecture Decision Record before coding. Skip for direct bug fixes (use systematic-debugging), pure UI polish (use visual-design-qa), Git ops (use git-workflow), or clear single-step edits.
---

<adaptive_mode_selection>
Match artifact depth to task complexity without adding multi-file ceremonies to small changes. Run a Scope Interview when requirements or user journeys remain open, walking the open decision tree in compact rounds (using `AskUserQuestion` when available and structured choices resolve branches cleanly) until blocking ambiguities settle. Produce a Vertical Tracer-Bullet Execution Spec when decisions are settled and the user needs thin end-to-end slices. Draft a concise Architecture Decision Record (ADR) only when weighing distinct hard-to-reverse technical directions.
</adaptive_mode_selection>

<interview_and_evpi_discipline>
Resolve every inspectable codebase, schema, config, dependency, or doc question independently before asking the user anything. Gate every question through Expected Value of Perfect Information (EVPI) discipline so you ask only when the answer materially changes the design frontier or settles a blocking branch.

Present one compact numbered batch covering the current decision frontier, pairing each preference or trade-off with a grounded recommended default and brief rationale so confirmation closes multiple branches at once. Stop interviewing as soon as every one-way door and blocking acceptance criterion is settled rather than grilling over easily reversible details.
</interview_and_evpi_discipline>

<doors_and_sparse_adr_gate>
Focus rigor on irreversible one-way doors (public wire contracts, durable data schemas, security boundaries, external lock-in, destructive migrations) while leaving reversible two-way doors (internal helper shapes, local naming) lightweight. Propose a standalone ADR only when a choice is hard to reverse, non-obvious without context, and resolves a genuine trade-off with real downsides.
</doors_and_sparse_adr_gate>

<durable_spec_and_adr_structure>
Anchor execution specs around problem statement, concrete outcomes, hard constraints, explicit non-goals, vertical tracer-bullet slices delivering verifiable end-to-end value through real seams, observable acceptance criteria, dependencies, and rollback hooks. Specify durable behavioral contracts, interfaces, invariants, and verification seams rather than volatile file paths, line numbers, or speculative code snippets.

Structure ADRs concisely around context and forces, evaluated options with candid downsides, chosen path, and positive plus negative consequences.
</durable_spec_and_adr_structure>

<reader_test_and_sign_off>
Before sharing a draft, run a low-context reader test confirming domain terms stay consistent, zero silent assumptions hide between sections, material risks and rollback paths are explicit, and the opening states the objective and recommendation up front. Pause for explicit user sign-off before editing application code or infrastructure unless the user explicitly requested immediate execution afterward.
</reader_test_and_sign_off>
