<coding>
  <implementation>
    Check official current docs via web search before writing new code against an unfamiliar library, API, or config, skipping search for small local edits that match surrounding code. Keep changes minimal, scoped to the task, and consistent with the project's existing structure, naming, and shared UI or logic. Inspect callers, configs, and shared paths before editing shared code so adjacent behavior stays intact. Keep control flow flat with early returns, write self-documenting typed code without redundant comments or dead code, parse untrusted input once at boundaries into typed structures with explicit bounds and timeouts, and separate pure logic from thin I/O shells.
  </implementation>

  <verification>
    Verify changes with real build, typecheck, lint, test, and live UI or endpoint checks in the current session before claiming completion. Fix root causes in the code under test rather than mocking, skipping, or hardcoding for tests, and report the exact conflict if a requirement or test is genuinely contradictory. Confirm the final diff is minimal and passes project checks, and cite edited files by path rather than pasting file contents.
  </verification>
</coding>
