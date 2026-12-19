# Verification and automated audits

## Lab vs field measurement

Lighthouse evaluates LCP, load-time CLS, accessibility, SEO, best practices, `bf-cache`, and `no-unload-listeners` in a synthetic browser run, but it cannot measure real INP because it does not perform user interactions; check Total Blocking Time (TBT) in Lighthouse as the lab proxy for INP. Verify real-user Core Web Vitals against CrUX (PageSpeed Insights, Chrome DevTools live metrics, Google Search Console) and collect RUM telemetry with the `web-vitals` library (`onLCP`, `onINP`, `onCLS`, which handles bfcache restores and prerender activations since v3.1.0).

## Lighthouse CLI and Lighthouse CI

Run a single local audit with Chrome installed and an LTS Node.js runtime:

```bash
lighthouse https://example.com --output json --output-path ./lighthouse-report.json --chrome-flags="--headless=new"
```

For automated CI regression gates, use Lighthouse CI (`@lhci/cli`). `lhci autorun` executes `collect` (default `numberOfRuns: 3`, using either `staticDistDir` or `startServerCommand` with `url`), `assert`, and `upload` (`target`: `'filesystem'`, `'temporary-public-storage'`, or `'lhci'`). Place configuration in `lighthouserc.js` or `.lighthouserc.json` at the working directory (LHCI does not traverse parent directories; pass `--config=<path>` otherwise) and use `=` syntax when overriding options on `autorun` (for example `lhci autorun --collect.numberOfRuns=5`).

```json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000/", "http://localhost:3000/news/sample"],
      "startServerCommand": "npm run start",
      "numberOfRuns": 3
    },
    "assert": {
      "preset": "lighthouse:no-pwa",
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:seo": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.95 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "total-blocking-time": ["warn", { "maxNumericValue": 200 }]
      }
    },
    "upload": {
      "target": "filesystem",
      "outputDir": "./lhci-reports"
    }
  }
}
```

Use `aggregationMethod` (`median`, `pessimistic`, `optimistic`, or `median-run`) to control multi-run assertions, `maxLength` to cap failing audit items, and `assertMatrix` with `matchingUrlPattern` regexes when routes need different budgets.

## HTTP headers, caching, compression, and routing checks

Inspect response headers, cookies, compression negotiation, and redirects non-interactively with `curl`. Check both HTML pages and error responses (`404`/`500`) to verify Nginx `always` or Apache `always set` header rules did not drop security headers.

```bash
curl -sSI -H "Accept-Encoding: br, zstd, gzip" https://example.com/
curl -sSI -H "Accept-Encoding: br, zstd, gzip" https://example.com/nonexistent-path
curl -sSI -H "Sec-Purpose: prefetch;prerender" https://example.com/logout
```

Verify each response against this checklist:

| Check | Expected observation |
| --- | --- |
| Strict CSP | `Content-Security-Policy` uses per-response nonce or hash + `'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, no `'unsafe-eval'` |
| Nonce caching safety | Two consecutive requests to a nonced HTML URL return different nonces and `Cache-Control` includes `private` or `no-store` |
| Core security headers | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP present; `X-Powered-By`, `X-XSS-Protection`, `Expect-CT`, `Public-Key-Pins` absent |
| Cookie attributes | Session cookies include `HttpOnly`, `Secure`, explicit `SameSite`, and `__Host-` or `__Host-Http-` prefix without `Domain` |
| Caching and compression | Hashed static assets send `max-age=31536000, immutable`; text responses send `Content-Encoding: br` or `zstd` (or `gzip`) and `Vary: Accept-Encoding` |
| Redirects and site moves | Old URLs return `301` or `308` directly to the final canonical HTTPS URL in one hop; removed URLs return `404` or `410`, not a homepage redirect |
| Multi-domain locale switch (when applicable) | Valid domain+locale pairs return `200` with self-canonical and reciprocal `hreflang`; switching to a domain lacking the current locale routes to a valid fallback rather than `404` |

## Sitemaps, feeds, structured data, and browser checks

Validate XML sitemaps, and (when publishing news or feeds) news sitemaps and RSS 2.0 / Atom 1.0 feeds per domain and language for well-formed XML, UTF-8 encoding, canonical absolute URLs, and valid dates (W3C Datetime with timezone in sitemaps, RFC 822 with 4-digit year in RSS 2.0, RFC 3339 in Atom 1.0). Confirm each domain's `/robots.txt` is under 500 KiB, references only that domain's sitemaps, and does not disallow CSS/JS or `noindex` pages. For news sites, confirm news sitemaps contain only articles from the last 2 days and at most 1,000 entries.

Verify interactive browser behaviors before release:

| Area | Tool and what to confirm |
| --- | --- |
| Consent gating | DevTools Network tab (fresh incognito profile): zero analytics/ad requests before clicking accept in Basic mode, or `denied` defaults firing before `config`/`event` in Advanced mode; verify preferences persist on reload and revocation stops tracking |
| Zero-CLS banner and focus | DevTools Rendering > Layout Shift Regions + keyboard-only `Tab` walkthrough: consent banner causes zero layout shift, does not obscure focused elements (`2.4.11`), traps focus in preference modals, and works with zero CSP console violations |
| bfcache and Speculation Rules | DevTools Application > Back-forward Cache (test back/forward navigation) and Speculation Rules panel (verify active rules, excluded routes, and `activationStart` handling) |
| Structured data and indexing | Google Rich Results Test for `NewsArticle`/`Article` JSON-LD and Search Console URL Inspection for canonical selection, rendered HTML, and `hreflang` |
| CSP and header grading | CSP Evaluator (check for script bypasses) and Mozilla Observatory / OWASP header audit |
