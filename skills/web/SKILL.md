---
name: web
description: "Guides web performance, HTTP caching, compression, SEO, hreflang, strict CSP, Trusted Types, cookies, Consent Mode v2, and web accessibility. Use when editing web pages, templates, meta tags, headers, caching, images, fonts, sitemaps, feeds, consent banners, or analytics."
---

# Web

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

| Task involves | Read |
| --- | --- |
| LCP, INP, CLS, `fetchpriority`, lazy load, bfcache, Speculation Rules | [references/performance.md](references/performance.md) |
| AVIF/WebP/JXL, `srcset`, WOFF2, `Cache-Control`, `br`/`zstd` | [references/media-fonts-caching.md](references/media-fonts-caching.md) |
| WCAG 2.2 deltas, keyboard/focus, `<dialog>`, consent UI | [references/accessibility.md](references/accessibility.md) |
| Canonicals, locales, `hreflang`, `robots.txt`, JSON-LD, feeds | [references/seo-i18n-feeds.md](references/seo-i18n-feeds.md) |
| Strict CSP, Trusted Types, headers, Nginx/Apache, cookies, Consent Mode v2 | [references/security-cookies-consent.md](references/security-cookies-consent.md) |
| Lighthouse, LHCI, `web-vitals`, `curl` headers, XML audits | [references/verification.md](references/verification.md) |

## Baseline

- Target p75 CWV (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1), bfcache-safe HTML (`pagehide`), explicit `Cache-Control`/`Vary`.
- Meet WCAG 2.2 AA with semantic HTML, no positive `tabindex`, paste-safe auth (`3.3.8`), focus-managed modals.
- Emit HTTPS self-canonicals, distinct locale URLs with reciprocal `hreflang`, never block CSS/JS/`noindex` in `robots.txt`.
- Enforce HTTP nonce/hash CSP, Trusted Types, `__Host-` `HttpOnly; Secure; SameSite` cookies, Consent Mode v2.

## Related skills

Use `design` for the WCAG 2.2 visual contrast, reflow, and target-size table.
