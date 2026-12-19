# JavaScript and TypeScript

## Vitest 5

Vitest 5.1.2 is current (requires Vite 6.4+ and Node.js 22.12+, with `vite` as a required peer dependency). Plain `vitest` enters watch mode in a TTY; always use `vitest run` for one-shot execution. Vitest detects AI coding agents and uses the compact `minimal` reporter (failures only) unless `reporters` is customized.

| Need | Command |
| --- | --- |
| Single file / exact line | `vitest run src/cart.test.ts` / `vitest run src/cart.test.ts:42` (full filename required, no ranges) |
| By test name / tag (4.1+) | `vitest run src/cart.test.ts -t "applies discount"` (matches ` > `-joined full name) / `--tags-filter="unit && !slow"` |
| Changed vs Git / related files | `vitest run --changed origin/main` / `vitest related src/cart.ts --run` |
| Changed since last run, no Git | `vitest run --since-last-run` (5.1, experimental; tracks dynamic imports, mocks, setup, snapshots via mtime) |
| Only previous failures | `vitest run --last-failed` (5.1; combinable with `-t`) |
| Stop early / project / list | `--bail 1` / `-p api` (`--project api`) / `vitest list --json` |

Pair `-t` or `--tags-filter` with a file filter or `-p` in large repos because Vitest executes every matched test file to evaluate per-test filters.

Key Vitest 4 and 5 traps:
- `clearMocks` defaults to `true` in 5.0 (clears call history before each test), while `restoreMocks` and `mockReset` default to `false`. Since 4.0, `vi.restoreAllMocks()` restores only `vi.spyOn` spies, not automocks.
- `vi.mock`, `vi.unmock`, and `vi.hoisted` throw in 5.0 unless at module top level; use `vi.doMock` dynamically. Use `vi.mock(path, { spy: true })` to spy on real modules and `vi.when(spy).calledWith(...).thenReturn(...)` (5.0) for argument-specific stubs.
- `vi.fn` and `vi.spyOn` support `new` constructors since 4.0; arrow functions fail as constructor mocks.
- `vi.useFakeTimers()` mocks `Temporal` alongside `Date` in 5.0 when global `Temporal` exists.
- Unawaited async assertions (`resolves`, `rejects`, `toMatchFileSnapshot`) fail the test in 5.0.
- Builder fixtures (`test.extend('k', async ({}, { onCleanup }) => ...)`) and `test.aroundEach` (4.1) wrap tests cleanly; `expect.schemaMatching(schema)` (4.0) validates Standard Schema objects.
- Coverage reports only imported files unless `coverage.include` is set (5.0 matches relative paths strictly). Reports write under `.vitest/` since 5.0. Use `--detect-async-leaks` (4.1) for open handles and `vitest doctor` (5.0) to benchmark pool settings.

## node:test

Active LTS lines: Node.js v26 (26.15), v24 (24.24), v22 (22.24). TypeScript type stripping is stable (default since 22.18, stable since 24.12 / 25.2): erasable syntax only (no `enum`, runtime `namespace`, parameter properties, or `.tsx`), explicit `.ts` import extensions required, and no type checking (run `tsc --noEmit` separately).

| Need | Command |
| --- | --- |
| Run all / glob | `node --test` / `node --test "src/**/*.test.ts"` |
| Filter / skip by name | `--test-name-pattern="discount"`, `--test-skip-pattern="slow"` |
| Rerun failures / global setup | `--test-rerun-failures .test-state.json` (24.7+) / `--test-global-setup=./setup.js` |
| Randomize / forbid `.only` | `--test-randomize`, `--test-random-seed=<n>` (26.1+) / `--test-forbid-only` (26.14+) |
| Force exit / shard / coverage | `--test-force-exit` / `--test-shard=1/3` / `--experimental-test-coverage` (`--test-coverage-include-all` 26.7+) |
| Config file | `--config-file=node.config.json` (renamed in 26.12; `=` required, space-separated unsupported) |

Use `t.mock` and `t.assert` from the test context so mocks auto-restore and assertions count toward `t.plan`. `t.assert.snapshot`, `t.assert.fileSnapshot`, `t.waitFor(fn)`, and `expectFailure` are built in; `mock.module` still requires `--experimental-test-module-mocks`.

## Jest 30

Jest 30.5 is current. Breaking CLI changes: `--testPathPattern` renamed to `--testPathPatterns` (accepts multiple space-separated regexes), flags requiring values error if empty, and `jest --init` was removed (`npm init jest@latest`). Use `jest path.test.ts -t "name"`, `--onlyChanged`, `--changedSince=origin/main`, `--findRelatedTests <files>`, `--ci`, `--bail`, and `--detectOpenHandles`.

## Playwright Test 1.66

| Need | Command |
| --- | --- |
| One test / title / last failed | `npx playwright test cart.spec.ts:42` / `-g "title"` / `--last-failed` |
| Changed / flakiness / trace | `--only-changed=origin/main` / `--repeat-each 50 --shuffle` (1.64+) / `--trace retain-on-failure` |
| Bun runtime (1.65+) | `bunx --bun playwright test` (`--bun` required so Bun executes instead of Node) |

Use user-facing locators (`getByRole`, `getByLabel`) and web-first assertions (`await expect(loc).toHaveText(...)`) rather than `page.waitForTimeout`. Key 1.63 to 1.66 features: named test locks (`{ lock: "user-settings" }`, 1.63) serialize only tests sharing a resource; `testProject.webServer` (1.66) boots a server only when that project runs; `test.use({ locateOnlyVisible: true })` (1.66) restricts locators to visible elements; `retries` (1.66) supports error-regex rules and `retryStrategy: "deferred"`.

```ts
export default defineConfig({
  retryStrategy: "deferred",
  retries: [
    { count: 1 },
    { count: 3, condition: /Target crashed|worker process exited unexpectedly/ },
  ],
});
```

## Outdated patterns

| Outdated | Current |
| --- | --- |
| Vitest `poolOptions`, `maxThreads`, `maxForks`, `coverage.all` | top-level options, `maxWorkers`, `coverage.include` (4.0+) |
| Vitest `basic` reporter / `test.sequential` | `['default', { summary: false }]` / `{ concurrent: false }` (5.0+) |
| `vi.mock` inside a test or function | top-level `vi.mock`, or `vi.doMock` (5.0+) |
| Jest `--testPathPattern`, `jest --init` | `--testPathPatterns`, `npm init jest@latest` (30+) |
| `ts-node` for plain Node TS tests / `--experimental-test-snapshots` | built-in type stripping / stable snapshots |
| `--experimental-config-file` | `--config-file=path` (Node 26.12+) |
| Playwright `page.waitForTimeout`, markup CSS selectors | role/label locators and web-first assertions |
