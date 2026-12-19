# Images, fonts, HTTP caching, and compression

## Responsive images and modern formats

Use SVG for icons, logos, and diagrams. For raster media, serve AVIF and WebP inside `<picture>` with a JPEG or PNG `<img>` fallback so modern browsers save bandwidth without breaking older clients.

| Format | MIME type | Key properties and support |
| --- | --- | --- |
| AVIF | `image/avif` | ~50% smaller than JPEG; no progressive decode; Chrome 85+, Edge 121+, Firefox 93+ (113+ animated), Safari 16.1+ |
| WebP | `image/webp` | 25-35% smaller lossy than JPEG, ~26% smaller lossless than PNG; max 16,383x16,383 px; Chrome, Edge, Firefox, Safari 14+ (macOS 11+) |
| JPEG XL | `image/jxl` | Chrome 155+, Firefox 158+, Safari 17+; keep `<picture>` fallback until universal |

Use `srcset` with `w` descriptors plus `sizes` for resolution switching across viewport widths. Order media conditions in `sizes` from most specific to fallback because browsers pick the first match, never use `%` in slot widths, and include `<meta name="viewport" content="width=device-width">`. Use `x` descriptors only for fixed-width DPR variants, and use `<picture>` with `<source media>` strictly for art direction (do not mix `<source media>` with media conditions inside `sizes`).

## Font loading and metric overrides

Serve WOFF2 only (~30% smaller than WOFF) and split fonts per script with `unicode-range` so Latin pages (~100-1000 glyphs) skip unused script subsets. Because `@font-face` fetches only when matched by active page styles while `<link rel="preload" as="font">` ignores `unicode-range`, preload fonts sparingly and always include `crossorigin` on both `preconnect` and `preload` (font requests always run in CORS mode). Replace icon fonts with inline SVG.

| `font-display` | Block period | Swap period | Best use |
| --- | --- | --- | --- |
| `optional` | ~100ms | None | Body copy where zero font-swap CLS is highest priority |
| `swap` | 0ms | Infinite | Headings or brand faces paired with fallback metric overrides |
| `fallback` | ~100ms | ~3s | Balanced fallback when a brief swap window is acceptable |
| `block` | 2-3s | Infinite | Avoid for readable copy; risks invisible text (FOIT) |

Eliminate CLS during `font-display: swap` by defining a local fallback `@font-face` using `size-adjust`, `ascent-override`, `descent-override`, and `line-gap-override` matched against `local("Arial")` or `local("Times New Roman")` on desktop and `local("Roboto")` on Android.

## HTTP caching (RFC 9111)

Always send an explicit `Cache-Control` header because RFC 9111 lets caches apply heuristic freshness (typically ~10% of age since `Last-Modified`) when freshness directives are omitted, even on URLs with query strings. `Pragma` and `Expires` are superseded by `Cache-Control` (keep only for HTTP/1.0 proxies), and `Warning` is obsoleted by RFC 9111.

| Response type | Recommended `Cache-Control` | Reason |
| --- | --- | --- |
| Content-hashed static assets | `public, max-age=31536000, immutable` | Safe year-long caching with zero revalidation |
| Public HTML / changing pages | `no-cache` (with `ETag`) | Stores and revalidates via `304`, keeping bfcache eligible |
| CDN-cached public HTML | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | Fresh shared cache (`s-maxage` affects shared caches only) with fast browser revalidation |
| Personalized or CSP-nonced HTML | `private, no-cache` | Stops shared caches from leaking user state or reusing CSP nonces |
| Strictly sensitive pages | `no-store` | Prevents any storage; overrides `no-cache`/`max-age=0` and disables bfcache |

Shared caches do not automatically bypass responses carrying `Set-Cookie` (RFC 9111 section 7.3) or CSP nonces, so mark them `private` or `no-store` explicitly. Send an accurate `Vary` header (such as `Vary: Accept-Encoding`, or `Vary: Origin` for dynamic CORS) on every variant including the default response, and never send `Vary: *` on cacheable resources.

## HTTP compression

Negotiate text compression from `Accept-Encoding` using `br` (Brotli, RFC 7932) or `zstd` (Zstandard, RFC 8878) with `gzip` fallback, plus `dcb` or `dcz` when deploying Compression Dictionary Transport. Always pair `Content-Encoding` with `Vary: Accept-Encoding` so caches do not serve compressed bytes to incompatible clients. Skip compression on already-compressed assets (JPEG, WebP, AVIF, WOFF2, ZIP), where recompression wastes CPU and can enlarge payloads.
