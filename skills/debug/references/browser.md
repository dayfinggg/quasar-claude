# Browser and front-end diagnostics

Playwright 1.66 baseline ([release notes](https://playwright.dev/docs/release-notes)). Drive browsers headlessly so console errors, failed network requests, DOM snapshots, and traces return as text.

## Chrome DevTools MCP and CLI

`chrome-devtools-mcp` runs as an MCP server (`npx -y chrome-devtools-mcp@latest`) or a standalone terminal CLI (`npm i -g chrome-devtools-mcp@latest`, then `chrome-devtools <tool> ...` and `chrome-devtools stop`) ([repository](https://github.com/ChromeDevTools/chrome-devtools-mcp), [tool reference](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/tool-reference.md)).

| Need | Tools |
| --- | --- |
| Console and network | `list_console_messages`, `get_console_message`, `list_network_requests`, `get_network_request` |
| Page state and logpoints | `take_snapshot`, `take_screenshot`, `evaluate_script`, `get_css_styles`, `set_logpoints` |
| Performance and audits | `performance_start_trace`, `performance_stop_trace`, `performance_analyze_insight`, `lighthouse_audit` |
| Heap leaks | `take_heapsnapshot`, `compare_heapsnapshots`, `get_heapsnapshot_retainers`, `get_heapsnapshot_retaining_paths` |

Useful flags: `--headless`, `--isolated`, `--no-usage-statistics` (telemetry defaults on unless `CI` is set), and `--no-performance-crux` (disables sending trace URLs to CrUX). Attach to an existing session via `--browser-url http://127.0.0.1:9222` when Chrome runs with `--remote-debugging-port=9222` and a separate `--user-data-dir`; bind strictly to localhost because it grants full browser control.

## Playwright non-interactive debugging

```sh
npx playwright test tests/checkout.spec.ts:42 --trace on --workers 1
npx playwright test --last-failed -x
npx playwright test --repeat-each 20 --fail-on-flaky-tests
DEBUG=pw:api npx playwright test tests/checkout.spec.ts
```

Avoid bare `--debug` without a GUI because it opens the graphical inspector. Playwright 1.59+ adds CLI workflows:
- `npx playwright test --debug=cli` pauses for `playwright-cli` attachment instead of the GUI inspector.
- `npx playwright trace open <trace.zip>`, `actions`, `action <n>`, `snapshot <n>`, and `close` inspect traces from the terminal.

Use `--trace retain-on-failure` on suites, and `tracing.startHar()` / `tracing.stopHar()` (1.60+) to capture HAR and WebSocket frames. In probe scripts, `page.consoleMessages()`, `page.pageErrors()`, and `page.requests()` (1.56+) read buffered logs and requests at the end without pre-registering listeners (pair with `page.on("requestfailed", ...)` for failure text).

## Puppeteer, raw Chrome, and performance

In Puppeteer, set `dumpio: true` in launch options and `NODE_DEBUG="puppeteer:*"` for protocol traffic ([debugging](https://pptr.dev/guides/debugging)); scrub protocol logs before reporting because they may contain cookies and tokens. For browser startup crashes, pass `--enable-logging=stderr --v=1`.

Run Lighthouse headlessly to JSON:

```sh
npx lighthouse http://localhost:3000 --output json --output-path ./lh.json --only-categories=performance --chrome-flags="--headless"
```

`web-vitals` v5 measures LCP (< 2.5 s), INP (< 200 ms, replacing FID), and CLS (< 0.1); import `web-vitals/attribution` to pinpoint the responsible element or interaction ([web-vitals](https://github.com/GoogleChrome/web-vitals)). Throttle CPU in traces or Lighthouse so fast developer hardware does not hide long tasks.
