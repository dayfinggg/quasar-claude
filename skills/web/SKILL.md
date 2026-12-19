---
name: web
description: Guides web performance, HTTP caching, compression, SEO, hreflang, strict CSP, Trusted Types, cookies, Consent Mode v2, and web accessibility checks. Use when building or editing web pages, templates, meta tags, headers, caching, images, fonts, sitemaps, feeds, consent banners, or analytics.
---

# Web

## Core rules

Hit 75th percentile Core Web Vitals on mobile and desktop: LCP <= 2.5s, INP <= 200ms, and CLS <= 0.1. Keep the LCP image discoverable in initial HTML with `fetchpriority="high"` and never `loading="lazy"`; lazy-load only below-the-fold media with explicit `width` and `height`. Keep pages bfcache-eligible (`pagehide` over `unload`, avoid `Cache-Control: no-store` on public HTML) and use Speculation Rules for fast navigations. Set explicit `Cache-Control` and `Vary` headers, compress text with `br` or `zstd` (`gzip` fallback), serve WOFF2 subsets with `font-display` and metric-override fallbacks, and serve AVIF/WebP with `srcset` and `sizes`.

Meet WCAG 2.2 Level AA and WAI-ARIA Authoring Practices. Use the `design` skill for the full WCAG 2.2 contrast, reflow, text-spacing, focus-obscured, and target-size numeric table; `web` adds semantic landmarks, keyboard navigation (no positive `tabindex`, roving `tabindex` or `aria-activedescendant`), auth/paste compliance (`3.3.8`), modal focus trapping, and consent-dialog accessibility.

Emit one self-referential absolute HTTPS `rel="canonical"` per indexable page, give each locale a distinct URL without cookie or `Accept-Language` auto-redirects, and publish reciprocal `hreflang` links plus `x-default`. Never block CSS, JS, or `noindex` pages in `robots.txt`; emit JSON-LD structured data; and keep `301`/`308` site-move redirects for at least a year. On publishing/news sites or shared multi-domain installs only, emit per-domain/per-language XML sitemaps, news sitemaps (last 2 days, max 1,000 entries), and canonical RSS 2.0 or Atom 1.0 feeds, and validate target-domain locale support on domain switches instead of routing to a missing locale `404`.

Enforce a strict nonce-based or hash-based CSP via HTTP header (`'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, no `'unsafe-eval'`, no inline handlers) plus Trusted Types. Send `Cache-Control: private` (or `no-store`) on nonced HTML so shared caches never reuse nonces. Pair CSP with HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and COOP/CORP/COEP. Harden session cookies with `HttpOnly`, `Secure`, explicit `SameSite`, and `__Host-`/`__Host-Http-` prefixes (`Partitioned` for cross-site embeds). Gate analytics behind prior consent (Basic script blocking or Consent Mode v2 with `'denied'` defaults before tags run) and render consent banners as fixed overlays or in reserved space for zero CLS.

## Older habits and current replacements

| Older habit | Current practice | Keep old only when |
| --- | --- | --- |
| Optimizing for FID | Optimize for INP (<= 200ms p75; TBT in lab) | Never |
| `unload` listeners | `pagehide` and `pageshow` (`event.persisted`) | Never |
| `<link rel="prerender">` | Speculation Rules API | Browsers without support |
| Host-allowlist CSP + `'unsafe-inline'` | Nonce/hash strict CSP + `'strict-dynamic'` | Migrating via Report-Only |
| `X-Frame-Options` alone | CSP `frame-ancestors` (optional `DENY` fallback) | Ancient browsers |
| `X-XSS-Protection`, `Expect-CT`, `Public-Key-Pins` | Omit (`X-XSS-Protection: 0` if inherited) | Never |
| `report-uri` alone in CSP | `Reporting-Endpoints` + `report-to` | Pair `report-uri` for legacy |
| `Pragma` / `Expires` caching | Explicit `Cache-Control` (RFC 9111) + `Vary` | HTTP/1.0 proxies |
| `Cache-Control: no-store` on public HTML | `Cache-Control: no-cache` + `ETag` (keeps bfcache) | Sensitive auth pages |
| WOFF/TTF and icon fonts | Subsetted WOFF2 + `size-adjust`; inline SVG | Never |
| JS lazy-load libraries for `<img>` | Native `loading="lazy"` + `width`/`height` | Non-image custom behavior |
| `<priority>` / `<changefreq>` in sitemaps | Accurate W3C Datetime `<lastmod>` with timezone | Never for Google Search |
| WCAG 2.1 `4.1.1 Parsing` | WCAG 2.2 AA (`2.4.11`, `2.5.7`, `2.5.8`, `3.3.8`) | Never |
| Consent Mode v1 (2 types) | Consent Mode v2 (4 types) or Basic script blocking | Never |

## Reference files

| File | Read when |
| --- | --- |
| [references/performance.md](references/performance.md) | Tuning LCP, INP, or CLS, `fetchpriority`, `loading="lazy"`, bfcache, or Speculation Rules |
| [references/media-fonts-caching.md](references/media-fonts-caching.md) | AVIF/WebP/JXL images, `srcset`/`sizes`, WOFF2 fonts, `font-display`, `size-adjust`, `Cache-Control`, `Vary`, or `br`/`zstd` |
| [references/accessibility.md](references/accessibility.md) | Web-specific WCAG 2.2 deltas (`3.2.6`, `3.3.7`, `3.3.8`), keyboard/focus patterns, `<dialog>` modals, or consent dialogs |
| [references/seo-i18n-feeds.md](references/seo-i18n-feeds.md) | Canonicals, multilingual routing, `hreflang`, `robots.txt`, JSON-LD, site moves, plus conditional publishing-site sitemaps and feeds |
| [references/security-cookies-consent.md](references/security-cookies-consent.md) | Strict CSP, Trusted Types, security headers, Nginx/Apache traps, cookie prefixes, Consent Mode v2, or zero-CLS banners |
| [references/verification.md](references/verification.md) | Lighthouse, Lighthouse CI, `web-vitals` RUM, `curl` header checks, XML validation, or consent and bfcache audits |
