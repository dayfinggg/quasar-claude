# Performance, loading, bfcache, and Speculation Rules

## Core Web Vitals thresholds and optimization

Core Web Vitals are measured at the 75th percentile of field page loads, segmented across mobile and desktop.

| Metric | Good | Needs improvement | Poor | Focus |
| --- | --- | --- | --- | --- |
| LCP | <= 2.5s | 2.5s to 4.0s | > 4.0s | Loading speed of largest above-the-fold element |
| INP | <= 200ms | 200ms to 500ms | > 500ms | Responsiveness across all interactions (replaced FID in 2024) |
| CLS | <= 0.1 | 0.1 to 0.25 | > 0.25 | Visual stability across the full page lifecycle |

Diagnose LCP across four subparts: TTFB (~40% budget), resource load delay (<10%), resource load duration (~40%), and element render delay (<10%). Keep the LCP image URL in initial HTML so the preload scanner discovers it before scripts execute; if CSS or JS renders the LCP asset, add `<link rel="preload" as="image" href="..." fetchpriority="high">` in `<head>`. Never set `loading="lazy"` on the LCP image.

Diagnose INP across input delay, processing duration, and presentation delay, using Total Blocking Time (TBT) as the lab proxy in Lighthouse. In heavy interaction callbacks, update visible UI first and yield to the main thread before non-critical work (`requestAnimationFrame` followed by `setTimeout(..., 0)`), avoid forced synchronous layout (reading geometry right after DOM writes), keep DOM size small, and apply `content-visibility: auto` to offscreen sections.

Layout shifts within 500ms of a qualifying click, tap, or keypress are excluded from CLS; hover and scroll shifts still count. Set `width` and `height` on `<img>`, `<video>`, and `<source>` inside `<picture>` with CSS `max-width: 100%; height: auto;` so browsers compute intrinsic aspect ratio before decode. Reserve `min-height` or `aspect-ratio` for dynamic embeds and ads without collapsing empty slots. Render consent banners out of document flow as fixed overlays (or inside pre-reserved space) for zero CLS, and animate only composited properties like `transform`.

## Fetch priority and native lazy loading

`fetchpriority` (`"high"`, `"low"`, `"auto"`) works in Chrome 102+, Edge 102+, Safari 17.2+, and Firefox 132+. Browsers start images at Low priority (in Chrome 117+, the first five images larger than 10,000 px^2 start Medium) and boost visible ones to High only after layout; `fetchpriority="high"` starts the LCP image High immediately. Limit `fetchpriority="high"` to one or two critical hero assets. Use `fetchpriority="low"` on offscreen carousel slides, non-urgent preloads, and `fetch(url, { priority: "low" })`, and combine `async` with `fetchpriority="high"` for interactive scripts. `<link rel="preload">` forces early discovery, whereas `fetchpriority` only hints relative priority.

Native `loading="lazy"` works for images in Chrome 77+, Edge 79+, Firefox 75+, and Safari 15.4+, and for iframes in Chrome 77+, Edge 79+, Firefox 121+, and Safari 16.4+ (`loading="auto"` is deprecated). Chrome begins loading lazy assets within 1250px of the viewport on 4G and 2500px on 3G or slower (including horizontal carousels since Chrome 121). Always pair `loading="lazy"` with `width` and `height` so unloaded 0x0 images do not all appear in-viewport and fetch eagerly. Inside `<picture>`, place `loading="lazy"` on the fallback `<img>`.

## Back/forward cache (bfcache)

bfcache restores pages instantaneously on history navigation in Chrome 96+, Firefox, and Safari. Never register `unload` listeners (deprecated in Chrome, breaks bfcache in Firefox); use `pagehide` instead and optionally send `Permissions-Policy: unload=()` on Chromium. Attach `beforeunload` only while unsaved edits exist and remove it on save. Avoid `Cache-Control: no-store` on non-sensitive HTML because it blocks bfcache; use `Cache-Control: no-cache` for revalidated HTML instead. Close IndexedDB transactions and release locks in `pagehide`, and refresh stale or auth state in `pageshow` when `event.persisted` is true. Chrome 149+ and Safari allow bfcache with open WebSockets, while other browsers still require closing sockets in `pagehide`. Inspect blockers via `performance.getEntriesByType("navigation")[0].notRestoredReasons`.

## Speculation Rules API

Replace legacy `<link rel="prerender">` with Speculation Rules for document navigations. Chrome and Edge support it from 109+ (`eagerness` and `Speculation-Rules` header in 121+, `tag` in 136+, `target_hint` and `Clear-Site-Data` cancel in 138+, `No-Vary-Search` in Chrome/Edge 141+ and Firefox 154+); Safari 27.3+ supports Speculation Rules, `eagerness`, `Speculation-Rules`, and `tag`. Omit obsolete `"source"` because `"urls"` vs `"where"` implies it.

| Eagerness | Trigger | Chrome active limit |
| --- | --- | --- |
| `conservative` | Pointer/touch down (default for document rules) | 2 |
| `moderate` | 200ms hover desktop; viewport heuristic mobile | 2 desktop; 6 prefetch (Chrome 150+) / 2 prerender mobile (FIFO) |
| `eager` | 10ms hover desktop (Chrome 143+); 50ms mobile heuristic | Same as `moderate` |
| `immediate` | Immediately when observed (default for list rules) | 50 prefetch; 10 prerender |

Exclude state-changing routes (`/logout`, cart actions, `[rel~=nofollow]`). Under strict CSP, attach a nonce/hash to `<script type="speculationrules">`, add `'inline-speculation-rules'` in `script-src` for JS-injected rules, or deliver via `Speculation-Rules: "/rules.json"` with `Content-Type: application/speculationrules+json`.

```html
<script type="speculationrules" nonce="{nonce}">
{
  "prerender": [{
    "where": {
      "and": [
        { "href_matches": "/*" },
        { "not": { "href_matches": "/logout" } },
        { "not": { "selector_matches": "[rel~=nofollow]" } }
      ]
    },
    "eagerness": "moderate"
  }]
}
</script>
```

Detect speculative requests server-side via `Sec-Purpose` (`prefetch;prerender` or `prefetch`) and return a non-2xx status such as `503` to opt out. Guard client-side analytics or stateful scripts with `document.prerendering` and `prerenderingchange` (and `PerformanceNavigationTiming.activationStart > 0`), and invalidate stale caches on auth or cart mutations with `Clear-Site-Data: "prefetchCache", "prerenderCache"`.
