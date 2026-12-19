# SEO, multilingual architecture, sitemaps, and feeds

## Canonical URLs

Google weighs canonical signals in strength order: permanent redirects (`301`/`308`) > `rel="canonical"` > sitemaps. Emit one self-referential absolute HTTPS `<link rel="canonical" href="https://...">` in a valid `<head>` per indexable HTML page, or HTTP `Link: <https://...>; rel="canonical"` for non-HTML files like PDFs (choose one method per URL). Never use relative URLs or `#fragment`, never mix `rel="canonical"` with `hreflang`/`media`/`lang`/`type`, and never use `robots.txt` or `noindex` to canonicalize. In client-side rendered apps, emit the canonical in initial HTML and do not mutate it with JS. Each localized page must canonicalize to itself in the same language, never across languages.

## Multi-domain and multilingual sites

Assign distinct URLs per language or region (ccTLD, subdomain, or subdirectory). Avoid query parameters (`?lang=`) and never switch language on one URL via cookies or auto-redirect by IP or `Accept-Language`, because Googlebot crawls mainly from the US without `Accept-Language` and misses other locales. Keep one primary language per page; Google detects language from visible text and ignores `<html lang>` and `geo.*` meta tags. Google treats generic ccTLDs (`.ai`, `.co`, `.io`, `.me`, `.tv`, `.cc`, `.fm`, `.eu`, `.asia`) as gTLDs.

Only on shared multi-domain publishing installs, maintain an explicit per-domain locale map so domain and language switchers link only to locales supported on the target domain. When a visitor switches from `example.org/fr/story` to a domain that does not serve `fr`, route to the mapped article in the target domain's default locale (or that domain's localized homepage) rather than swapping only the hostname and returning `404`.

Declare alternates with `hreflang` using one method: HTML `<link rel="alternate" hreflang="..." href="...">`, HTTP `Link` headers, or XML sitemap `<xhtml:link>` (`xmlns:xhtml="http://www.w3.org/1999/xhtml"`). Cross-domain `hreflang` is supported. Every URL must list itself and all alternates with absolute URLs, and links must be bidirectional (reciprocal) or Google ignores them. Use ISO 639-1 language + optional ISO 15924 script (`zh-Hans`, `zh-Hant`) + optional ISO 3166-1 Alpha 2 region (`en-GB`, `de-CH`). Never use region-only codes (`be` is Belarusian, not Belgium) or ignored reserved codes (`UK`, `EU`, `UN`, `es-419`). Include a language-only catchall (`en`) alongside regional variants plus `x-default`.

## Sitemaps and news sitemaps

Standard XML sitemaps max out at 50 MB uncompressed or 50,000 URLs (gzip allowed); split larger sets with a sitemap index. Use UTF-8, XML-escaped canonical absolute URLs hosted at the site root. For multi-domain sites, generate per-domain (and per-language) sitemaps listing only that domain's canonical URLs and declare them in each domain's `robots.txt` (`Sitemap: https://...`). Google ignores `<priority>` and `<changefreq>` and uses `<lastmod>` only when consistently accurate in W3C Datetime format (`YYYY-MM-DD` or `YYYY-MM-DDTHH:MM:SS+00:00`).

Only for news and publishing sites (omit for general apps or non-news marketing sites), news sitemaps (`xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"`) include only articles published in the last 2 days and at most 1,000 `<news:news>` entries. Update in place (an empty news sitemap is valid when no articles are under 2 days old). Required child tags are `<news:publication>` (`<news:name>` matching the publication without parentheticals, `<news:language>` ISO 639 2/3-letter except `zh-cn`/`zh-tw`), `<news:publication_date>` (W3C Datetime), and `<news:title>` (headline only).

## Robots rules and meta directives

Serve `/robots.txt` (RFC 9309) at host+scheme+port root in UTF-8 within 500 KiB (truncated beyond). Google supports `user-agent`, `allow`, `disallow`, and `sitemap` (`crawl-delay` ignored). Longest matching path wins, `allow` wins ties, `*` and `$` wildcards work, and a specific `user-agent` block overrides `*`. A `4xx` (except `429`) means unrestricted crawling; `5xx` or `429` pauses crawling 12 hours then falls back to the cached copy up to 30 days. Never block CSS/JS needed for rendering, and never disallow URLs in `robots.txt` when relying on `noindex`, because blocked crawlers never read `noindex`.

Robots meta (`<meta name="robots">`) and `X-Robots-Tag` support `noindex`, `nofollow`, `none`, `nosnippet`, `indexifembedded` (only with `noindex`), `max-snippet:[n]`, `max-image-preview:none|standard|large`, `max-video-preview:[n]`, `notranslate`, `noimageindex`, and `unavailable_after:[date]`; most restrictive wins. Google ignores `noarchive`, `nocache`, and `nositelinkssearchbox`. Exclude inline HTML sections from snippets with boolean `data-nosnippet` on `span`, `div`, or `section` in initial HTML.

## Structured data and site moves

Emit JSON-LD (`<script type="application/ld+json">`, non-executable under CSP) using `NewsArticle`, `Article`, or `BlogPosting` with `headline`, crawlable `image` URLs (>= 50,000 px area in `16:9`, `4:3`, `1:1`), `datePublished`/`dateModified` (ISO 8601 with timezone offset), `publisher`, `inLanguage` (BCP 47), `articleSection`, and an `author` array (`Person`/`Organization`, clean `name` without honorifics or titles; put titles in `jobTitle` and profiles in `url`/`sameAs`).

For URL-changing site moves, map every page and asset URL, update internal links, canonicals, `hreflang`, and sitemaps before cutover, and serve `301`/`308` redirects directly to final URLs (keep chains <= 3, avoid 5+; Googlebot stops at 10). Return `404`/`410` for removed URLs instead of bulk-redirecting to the homepage (soft 404). Keep redirects >= 1 year, clear staging `noindex`/`robots.txt` blocks, submit Change of Address in Search Console across domain variants, and keep the old sitemap temporarily to monitor index transfer.

## IndexNow and RSS/Atom feeds

For IndexNow, host UTF-8 `https://<host>/<key>.txt` at the host root with an 8-to-128-char `[a-zA-Z0-9-]` key (`keyLocation` in a subdir restricts scope to that subdir). Submit one URL via `GET https://<engine>/indexnow?url=<encoded>&key=<key>` or up to 10,000 URLs via `POST` JSON (`host`, `key`, `urlList`). Statuses: `200` OK, `202` pending key check, `400` bad format, `403` invalid key, `422` host/schema mismatch, `429` rate limited.

Publish per-domain and per-language RSS 2.0 (`application/rss+xml`) or Atom 1.0 (`application/atom+xml`, RFC 4287) feeds with canonical URLs, linked via `<link rel="alternate">`. RSS 2.0 requires channel `title`/`link`/`description`, item `title` or `description`, stable `<guid isPermaLink="true|false">`, and RFC 822 dates with 4-digit years. Atom 1.0 requires `xmlns="http://www.w3.org/2005/Atom"`, `xml:lang`, feed `id`/`title`/`updated` (RFC 3339, no surrounding whitespace)/`author`, `<link rel="self">` and `rel="alternate"`, and entry `id`/`title`/`updated`. Google accepts both as sitemaps for recent URLs (pair with WebSub).
