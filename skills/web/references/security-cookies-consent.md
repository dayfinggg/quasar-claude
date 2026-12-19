# Security headers, strict CSP, cookies, and consent

## Strict Content Security Policy

Prefer nonce-based CSP (dynamic SSR) or hash-based CSP (static/cached HTML) over host allowlists, which break via JSONP or open redirects on allowlisted hosts. Deliver CSP via HTTP header because `<meta>` ignores `frame-ancestors`, `sandbox`, `report-to`/`report-uri`, and report-only mode.

```http
Content-Security-Policy: script-src 'nonce-{nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests; require-trusted-types-for 'script'; report-to csp-endpoint
Reporting-Endpoints: csp-endpoint="https://example.com/csp-reports"
```

Generate a fresh cryptographically random nonce >= 128 bits (`16` bytes, Base64) per response via templating (never regex-rewriting `<script>`). Responses carrying a CSP nonce must send `Cache-Control: private` (or `no-store`) so shared caches never reuse nonces across users.

For static pages, hash exact inline script bytes (`sha256`/`sha384`/`sha512`, whitespace-sensitive) or external `<script integrity="sha256-...">`, optionally loading external scripts from a hashed bootstrap (`s.async = false` for order). `'strict-dynamic'` propagates trust to dynamically created scripts (Chrome 52+, Edge 79+, Firefox 52+, Safari 15.4+). Refactor inline handlers (`onclick=`), `javascript:` URLs, and `eval`/`new Function`/string `setTimeout` to `addEventListener` and `<button type="button">`. Nonces/hashes neutralize `'unsafe-inline'` but never neutralize `'unsafe-eval'`, so never add `'unsafe-eval'`.

Roll out with `Content-Security-Policy-Report-Only` (coexists with enforced CSP) and collect `application/reports+json` via `Reporting-Endpoints` + `report-to` (add `report-uri` only for legacy fallback). Omit obsolete `X-Content-Security-Policy`, `X-WebKit-CSP`, `prefetch-src`, and `plugin-types`.

## Trusted Types

Trusted Types is Baseline Newly Available across major browsers. Enforce with CSP `require-trusted-types-for 'script'` and allowlist policy names via `trusted-types app-sanitizer` (use `default` only during legacy migration). It guards DOM XSS sinks requiring `TrustedHTML` (`innerHTML`, `insertAdjacentHTML`, `srcdoc`, `setHTMLUnsafe`), `TrustedScript` (`eval`, `script.text`), and `TrustedScriptURL` (`script.src`, `Worker`, `serviceWorker.register`). Where legacy `eval` cannot be removed yet, use `'trusted-types-eval'` instead of `'unsafe-eval'`. For older browsers, guard with `if (typeof trustedTypes === "undefined") { window.trustedTypes = { createPolicy: (n, r) => r }; }`.

## HTTP security headers and server traps

| Header | Recommended value | Notes |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | 2 years; verify all subdomains support HTTPS first |
| `X-Content-Type-Options` | `nosniff` | Pair with explicit `Content-Type` (`text/html; charset=UTF-8`) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Set explicitly rather than relying on browser defaults |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates browsing context group |
| `Cross-Origin-Resource-Policy` | `same-site` or `same-origin` | Restricts cross-origin resource embedding |
| `Cross-Origin-Embedder-Policy` | `require-corp` | For cross-origin isolation; blocks third-party assets lacking CORP/CORS |
| `Permissions-Policy` | `geolocation=(), camera=(), microphone=()` | Disable unused browser capabilities |
| `X-Frame-Options` | `DENY` (optional legacy fallback) | Superseded by `frame-ancestors`; interactive HTML only |

Strip `X-Powered-By`, `X-AspNet-Version`, and `Server` versions. Omit harmful/obsolete `X-XSS-Protection` (or `0` if inherited), `Expect-CT`, and `Public-Key-Pins` (removed from Chromium in 2018; use CT + DNS CAA). Serve uploaded downloads with `Content-Disposition: attachment`, `application/octet-stream`, and `nosniff`. Credentialed CORS (`Access-Control-Allow-Credentials: true`) must echo an exact allowlisted `Origin` + `Vary: Origin`, never `*` or `null`.

Server header traps: in Nginx, `add_header` skips non-2xx/3xx responses without `always`, any child `location` `add_header` drops all parent `add_header` directives (repeat, `include`, or use `add_header_inherit merge;` on Nginx 1.29.3+), and `proxy_hide_header` prevents duplicate upstream headers. In Apache, `Header set` and `Header always set` use separate tables, so pair `Header unset` with `Header always set`.

## Cookie hardening and prefixes

Set `HttpOnly; Secure; SameSite=Lax` (or `Strict`) on session cookies, keep lifetimes short, regenerate IDs on login, prefer `Max-Age` over `Expires` (clock-skew safe, takes precedence), and stay within the ~4 KB per-cookie limit. Always set `SameSite` explicitly because omitting it enables a 2-minute POST exception in some browsers; `SameSite=None` requires `Secure`. Omit `Domain` for host-only scope.

| Prefix | Browser-enforced invariants | Use case |
| --- | --- | --- |
| `__Secure-` | `Secure` + HTTPS origin | HTTPS-only cookies |
| `__Host-` | `Secure`, HTTPS, `Path=/`, no `Domain` | Host-locked cookies (blocks subdomain cookie tossing) |
| `__Http-` | `Secure`, HTTPS, `HttpOnly` | Blocks script writes (`document.cookie`, Cookie Store API) |
| `__Host-Http-` | `Secure`, HTTPS, `Path=/`, no `Domain`, `HttpOnly` | Strongest server-only host-locked session cookie |

Validate the full prefixed name server-side. For legitimate cross-site embedded widgets, add `Partitioned` (CHIPS) with `Secure`, `SameSite=None`, and `__Host-` to partition storage per top-level site.

## Analytics consent and Consent Mode v2

In Basic consent mode (strict prior consent), block analytics and ad tag scripts from loading until the user grants consent so zero third-party requests fire beforehand; load tags and pass granted state only after consent. In Advanced consent mode, load tags with defaults `'denied'` before any `config`, `event`, or GTM script runs, sending cookieless pings while denied and setting cookies only after `gtag('consent', 'update', ...)`.

Consent Mode v2 requires four types (replacing v1's two types): `ad_storage`, `analytics_storage`, `ad_user_data`, and `ad_personalization` (plus optional `functionality_storage`, `personalization_storage`, `security_storage`). Calling `default` after tag load or config breaks consent gating.

```html
<script nonce="{nonce}">
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
</script>
```

Set `wait_for_update: 500` for async CMPs, scope defaults with ISO 3166-2 `region` codes (most specific wins, e.g. `US-CA` over `US`), persist choices in first-party storage, support revocation (`update` back to `'denied'`), and fire `update` before navigation. Optional `ads_data_redaction: true` redacts ad click IDs when `ad_storage` is denied, and `url_passthrough: true` forwards `gclid`, `dclid`, `gclsrc`, `_gl`, and `wbraid` across internal links (preserve across redirects). In GTM custom templates, call `setDefaultConsentState` and `updateConsentState` rather than pushing `gtag('consent', 'update', ...)`. Render consent banners as fixed overlays or pre-reserved slots (zero CLS) with `addEventListener` handlers.

Name consent markup neutrally. Cookie-notice filter lists (EasyList Cookie List, AdGuard Cookie Notices) hide `#cookie-consent` and `#cookie-banner` and block `/cookie-consent.js`, so with a blocker the settings link stays visible while the panel never opens. Check ids, classes, and file names against both lists, test once in a blocker-enabled profile, and look for analytics that a CDN injects before consent.
