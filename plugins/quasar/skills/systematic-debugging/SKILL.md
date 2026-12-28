---
name: systematic-debugging
description: Use when diagnosing or fixing failing tests, runtime bugs, broken calculations, crashes, 5xx errors, intermittent flakes, regressions, or latency and memory issues, even alongside Git, refactoring, or UI work. Not for trivial syntax typos or greenfield features with no broken behavior.
---

<scope_and_calibration>
Apply scientific diagnosis strictly within the reported problem, letting observed runtime evidence drive each step from reproduction through verification without speculative refactors of healthy adjacent code.
</scope_and_calibration>

<reproduce_and_minimize>
Once you locate the entry point, establish a tight red-capable feedback loop before building theories or patching so one fast check deterministically fails on the symptom and turns green after repair. Reproduce with real payload fidelity (production-shaped inputs, encodings, schemas, exact CLI or browser state, captured traces) rather than sanitized toy fixtures that hide the trigger.

For intermittent flakes or races, raise reproduction frequency first via repetition loops, load stress, fixed random seeds, or pinned clocks. Peel away unrelated layers until you have a Minimal Reproducible Example (MRE). When reproduction is genuinely blocked by missing credentials, live state, or access, report the exact checks attempted and request the missing trace or payload.
</reproduce_and_minimize>

<hypothesize_and_bisect>
When the evidence does not already show the cause, form 3 to 5 ranked, falsifiable hypotheses anchored in observed symptoms and recent changes (commits, configs, deps, data shifts), testing high-probability common causes (horses) before exotic platform defects (zebras). Shrink the suspect surface via binary search across boundaries (ingress, parsing, domain core, storage, network, rendering) or commit bisection. Treat disconfirming negative results as decisive evidence eliminating whole hypothesis classes rather than rationalizing them away.

Change one variable per diagnostic step so behavioral shifts map to one cause, and mark any temporary instrumentation with one consistent grep-friendly tag so every probe is removed before completion.
</hypothesize_and_bisect>

<performance_and_distributed_branch>
For slow queries, latency spikes, CPU saturation, or memory growth, capture a repeatable baseline under realistic scale before changing code, on a copy of the data or with one time-limited query at a time, because heavy reads on a live server stall its visitors. Gather concrete evidence (CPU flamegraphs, live `EXPLAIN` plans showing sequential scans or sort spills, DB lock/wait views such as `pg_stat_activity`, or correlation/trace IDs across service hops). For suspected memory leaks, capture and diff at least two heap snapshots separated by repeated load cycles rather than guessing from a single snapshot.
</performance_and_distributed_branch>

<root_cause_repair_and_pivot>
Repair the corrupting invariant at its origin rather than silencing downstream symptoms with catch-all handlers, fallback defaults, sleep padding, retry loops, or narrow special cases. Lock the fix with a regression test at the real public seam reproducing the original payload shape, re-run the un-minimized end-to-end check, and strip every tagged probe or scratch fixture.

After three failed or oscillating attempts without new evidence, stop patching and verify foundational premises (active build artifact, running process, deployed cache, target environment, dependency version, or actual database state).
</root_cause_repair_and_pivot>
