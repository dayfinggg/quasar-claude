# TypeScript and JavaScript

Baseline targets: TypeScript 7.0.2 (6.0.3 bridge, 7.1-rc), Node.js 26.15 LTS / 24 LTS / 22 LTS, Deno 2.9.9, Bun 1.4.5, ESLint 10.17, Biome 2.6.11, Vitest 5.1, pnpm 12.29.

## Target detection and current state

Read `package.json` (`type`, `engines.node`, `packageManager`, `imports`, `exports`), `tsconfig*.json` (follow `extends` and `references`), `.nvmrc`/`.node-version`/`mise.toml`, the single active lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock`, `deno.lock`), `deno.json`/`bunfig.toml`, and `eslint.config.*`/`biome.json`.

- TypeScript 7.0 (July 2026) is the native Go compiler (`tsc`, ~8-12x faster full builds). TS 6.0 changed defaults and 7.0 enforces them: `strict` on, `module: esnext`, `target` newest stable ES, `types: []` (list `"node"` explicitly), `rootDir` at config folder. Removed or error in 7.0: `target: es5`, `downlevelIteration`, `moduleResolution: node`/`classic`, `amd`/`umd`/`systemjs`, `baseUrl`, `outFile`, `assert` import assertions.
- `typescript-eslint` initially required TypeScript `>=4.8.4 <6.1.0` while TypeScript 7 lacked a stable programmatic API. Keep TypeScript 6.x (or alias it via `@typescript/typescript6`) where type-aware ESLint rules run; check current release notes before upgrading `typescript` to 7.x.
- TypeScript 7.1-rc adds `--target es2026`, ambient import attributes and a new programmatic API; do not rely on 7.1 unless pinned.
- Node.js 26 LTS ("Lithium", EOL Apr 2029) enables `Temporal` by default (V8 14.6) and removes `--experimental-transform-types`. Node 24 LTS ("Krypton", V8 13.6) ships `using` and `RegExp.escape`; Node 22 LTS ("Jod") ends Apr 2027; Node 20 and 25 are EOL.
- Native type stripping in Node is stable (25.2+, 24.12+) and default (23.6+, 22.18+); Node strips without type-checking, so still run `tsc --noEmit` in CI. Node refuses `.ts` inside `node_modules` (unless `--experimental-strip-private-modules` for private packages), so published packages emit JS.

## `tsconfig` traps and baseline

```json
{
  "compilerOptions": {
    "target": "es2025",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  }
}
```

- Use `module: nodenext` when Node executes output or source, and `moduleResolution: bundler` with `module: esnext`/`preserve` for bundlers or Vite; mixing them compiles code that breaks at runtime.
- `erasableSyntaxOnly` (TS 5.8) forbids `enum`, runtime `namespace` and parameter properties so files run directly in Node, Deno and Bun type strippers.
- `rewriteRelativeImportExtensions` (TS 5.7) lets source import `./a.ts` while emitting `./a.js`. For libraries emitting `.d.ts`, enable `isolatedDeclarations` (TS 5.5).
- Do not use `tsconfig` `paths` for code run directly by Node (strippers ignore `tsconfig`); use `package.json` `imports` with `#` (or `#/` on TS 6 + supporting Node).

## Outdated patterns and replacements

Confirm the project's runtime and browser floor before adopting ES2025-2027 APIs.

| Old | Modern | Notes |
| --- | --- | --- |
| `enum Color { Red, Blue }` | `const Color = { Red: "red", Blue: "blue" } as const; type Color = (typeof Color)[keyof typeof Color]` | Required under `erasableSyntaxOnly` and Node type stripping |
| `constructor(private x: number)` | Explicit field plus assignment | Strippers reject parameter properties |
| `ts-node`, `nodemon` | Native stripping / `tsx`, `node --watch` | `--watch` stable since Node 22.0 |
| `dotenv` | `node --env-file=.env` or `process.loadEnvFile()` | Stable since Node 24.10 / 22.21 |
| `node-fetch`, `axios` (basic calls) | Global `fetch`, global `WebSocket` | `WebSocket` stable since Node 22.4 |
| `require()` + `__dirname` | ESM (`"type": "module"`), `import.meta.dirname`, `import.meta.resolve`, `node:` prefix | Synchronous ESM is `require()`-able without flag since Node 22.12 (stable 25.4); avoid dual builds unless required |
| `import d from "./a.json" assert { type: "json" }` | `with { type: "json" }` | `assert` dropped in Node 22 and errors in TS 7 |
| `readable.pipe(writable)` | `pipeline` from `node:stream/promises` | `pipe` leaks destination on source errors |
| `arr.slice().sort()` / `reverse` / `splice` | `toSorted`, `toReversed`, `toSpliced`, `with` | Non-mutating (Baseline 2023) |
| `reduce` into groups / manual Set ops | `Object.groupBy`, `Map.groupBy`, `Set.intersection`/`union`/`difference` | Baseline 2024 |
| `if (!m.has(k)) m.set(k, v())` | `m.getOrInsert(k, v)`, `getOrInsertComputed(k, fn)` | ES2026 (Node 26 / V8 14.6, TS 6 lib) |
| `new Date()` math, `moment` | `Temporal` | Default in Node 26; otherwise keep existing date lib |
| `Buffer.from(x).toString("base64")` | `Uint8Array` base64 methods | ES2026; check runtime floor |
| `try/finally` cleanup for handles | `using` / `await using` (`Symbol.dispose`) | Node 24+ (V8 13.6); limited browser support, keep `try/finally` for browsers |
| `new Promise((res, rej) => ...)` capture | `Promise.withResolvers()`, `Promise.try(fn)` | `Promise.try` catches sync throws (ES2025) |
| `instanceof Error` cross-realm | `Error.isError(v)` | ES2026 |
| `str.replace(/x/g, ...)` | `str.replaceAll`, `RegExp.escape` | `RegExp.escape` in ES2025 / Node 24+ |

## Type system, async and runtime traps

- `JSON.parse` and `Response.json()` return `any`; assign to `unknown` and parse with a schema library (such as Zod 4.6) deriving types via `z.infer`.
- TS 5.5+ infers type predicates on simple `.filter(x => x !== undefined)` callbacks; use `satisfies` to validate without widening, `NoInfer<T>` (TS 5.4) to block inference, and explicit return types on exported functions to keep checking fast.
- Enable type-aware `no-floating-promises` and `no-misused-promises`; Node throws on unhandled rejections by default. Use `AbortSignal.timeout(ms)` and `AbortSignal.any([...])` for deadlines, and `Array.fromAsync` plus iterator helpers (`.map`, `.filter`, `.take`) to avoid intermediate arrays.
- Performance and security traps specific to JS/TS: spreading inside `reduce` (`{ ...acc, [k]: v }`) is O(n^2); barrel `index.ts` re-exports hurt cold starts, tests and tree-shaking; `Object.assign` or deep merge on untrusted JSON enables `__proto__`/`constructor` prototype pollution (use `Object.create(null)` or `Map`); Node's `--permission` model is a safety belt, not a hostile-code sandbox; in Deno `--allow-run` and `--allow-ffi` effectively bypass the sandbox.
- Runtimes: Deno 2.9 uses `deno.json`, `deno check` for type-checking, real `.ts` extensions, and `minimumDependencyAge` in `deno.json`. Bun 1.4.5 runs `.ts` directly and ships `bun fmt` (Prettier-compatible, reads Prettier/oxfmt configs, added in 1.4.4); keep shared libraries on web standard APIs. `node:sqlite` remains release candidate (stability 1.2) in Node 26.

## Tooling and supply chain

- ESLint 10 reads flat config (`eslint.config.*`) only and ignores `.eslintrc.*`; configure `typescript-eslint` with `projectService: true` and `strictTypeChecked`/`recommendedTypeChecked`. Never run Biome alongside Prettier or overlapping ESLint rules.
- pnpm 12 blocks install scripts unless listed in `allowBuilds` (`strictDepBuilds` on by default) and blocks git/tarball transitive deps (`blockExoticSubdeps`). Set `minimumReleaseAge` (default 1440 min / 1 day; 10080 for 1 week) and `trustPolicy: no-downgrade` in `pnpm-workspace.yaml`. For publishing, use npm trusted publishing (OIDC, npm CLI 11.5.1+ and Node 22.14+).
- New test suites default to Vitest 5 (reads `vite.config.*`) or `node --test`; run `tsc --noEmit` over test files too since type strippers skip type-checking.
