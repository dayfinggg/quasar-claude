# Bisection and reduction

## Automated git bisect

Keep the check script outside the repository so checkouts during bisection cannot modify or delete it.

```sh
git bisect start <bad> <good> --
git bisect run sh -c "npm ci --silent || exit 125; npx vitest run test/parser.test.ts"
git bisect log > ../bisect.log
git bisect reset
```

Treat the first bad commit as a lead, not automatic proof, because a commit often exposes a pre-existing bug.

| Option or command | When to use |
| --- | --- |
| `--reset-when-found[=original\|found]` | Git 2.56+; ends bisection automatically and checks out the starting branch (`original`, default) or the culprit (`found`). Incompatible with `--no-checkout`. |
| `--first-parent` | PR-merged main branches where commits inside feature branches do not build alone. |
| `--no-checkout` | Moves `BISECT_HEAD` without touching the working tree for build-free object checks. |
| `--term-old broken --term-new fixed` | Finds the commit that fixed a bug (check exits `0` for broken, `1` for fixed). |
| `git bisect replay <log>` | Replays an edited `git bisect log` after reset to fix a misclassified step. |
| `git worktree add -d ../probe <rev>` | Compares an older revision alongside the active tree without disturbing edits. |

## Exit codes and timeout trap

| Code | Meaning in `git bisect run` |
| --- | --- |
| `0` | Old (good) |
| `1` to `127` except `125` | New (bad) |
| `125` | Skip untestable revision (use for build/setup failures) |
| Above `127` or signal | Abort bisection |

Match the exact target error message rather than any non-zero exit so unrelated historical breakage does not misclassify commits. Because `timeout` returns `124`, `git bisect run` treats a hang as bad unless mapped to `125`:

```sh
#!/bin/sh
make -j8 >/dev/null 2>&1 || exit 125
timeout 60 ./build/app --input ../case.txt 2>&1 | grep -q "checksum mismatch" && exit 1
exit 0
```

## Lockfiles, configuration, and input reduction

After dependency or config updates, read package changelogs first; if unclear, halve the lockfile or config diff against the known-good state instead of bisecting source commits.

Reduce oversized inputs via delta debugging (`ddmin`, halving then quartering chunks) using a predicate tied to the exact target error. When property-based tests fail (Hypothesis, fast-check, proptest), start from the shrunk counterexample they emit.

## Hypothesis discipline, probes, and upstream bugs

- Probe data-handoff boundaries with values, types, and identities tagged with a unique marker (such as `DBG-7f3`), writing to stderr or a file because runners buffer stdout. Place midpoint assertions in long pipelines to binary-search state corruption.
- After three consecutive failed hypotheses, audit base assumptions: fresh build output, actual loaded file or shadowed package path, no stale server on the port, matching env vars and cwd, and exact test filter.
- Keep a short hypothesis log in a scratch file during long investigations and search sibling call sites for the same defect once proven.
- Null checks for impossible states, broad catches, retries, sleeps, raised timeouts, pinned dependencies, and loosened assertions hide defects; use them only as explicit mitigations when the cause lies outside the codebase, stating what they mask. When a minimal case still fails on the latest dependency or runtime, check changelogs and issue trackers, cite the upstream issue or release, and preserve the minimal reproducer.
