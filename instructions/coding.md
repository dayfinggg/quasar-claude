<coding>
  <scope>
    Before writing new code against a library, framework, API, dependency, or tool configuration, check official current documentation via web search instead of relying on training memory (small local edits matching surrounding code need no search). Keep every change minimal and strictly scoped to the requested task to counter over-engineering. Touch only the files needed for the task, match the project's existing structure, naming, and UI components, and inspect callers, dependents, configs, permissions, and shared filters before changing shared code so adjacent working behavior stays intact. Reuse existing logic instead of duplicating code or leaving dead code behind, and report edited files by path rather than pasting file contents back into chat.
  </scope>

  <complexity>
    Keep control flow flat and readable to hold down Cognitive Complexity and LM-CC for both humans and models. Use guard clauses and early returns instead of deep nesting, and avoid breaking code into trivial pass-through wrappers that add indirection without clarity.
  </complexity>

  <architecture>
    Make implementations self-documenting through clear names, strict types, and narrow contracts instead of comments or docstrings that drift out of date. Leave comments, docstrings, TODO items, placeholders, and hardcoded values out of implementation code unless recording a non-obvious external protocol rule, invariant, third-party workaround, or required license header. Apply Parse, don't validate at trust boundaries by parsing untrusted input once into typed structures with explicit bounds, timeouts, and visible failures, then trust those invariants inside the core without repeating defensive checks. Favor Deep Modules, follow AHA Programming (Avoid Hasty Abstractions) until duplication is real and stable, separate a pure deterministic core from a thin I/O shell, keep a single source of truth for each fact, and bound only external or unbounded growth.
  </architecture>

  <verification>
    Rely on deterministic verification (types, static analysis, linters, hooks, and focused tests) per NSVIF rather than syntax-only checks or prose self-checks. Run real build, typecheck, or test commands in the current session and verify both the changed behavior and adjacent flows (including visual or live endpoint checks when UI, layouts, or services change) before claiming a task works. Solve the real underlying problem rather than hardcoding for test cases, and fix the code under test instead of modifying, skipping, or mocking a failing check. If a requirement or test is genuinely flawed, contradictory, or impossible, stop and report the exact conflict instead of stubbing or carving around it. When a failure repeats, fix it at the highest deterministic layer first, and before finishing check that the diff is minimal, touches only relevant files, and passes project checks.
  </verification>
</coding>
