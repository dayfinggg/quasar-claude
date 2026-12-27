Search the web for live or post-cutoff lookups, skipping stable fundamentals or in-context facts. Use `mode` `"standard"` by default and `"extended"` only for fresh, multi-facet research where extra latency and cost pay off.

Start with short queries (splitting multi-topic asks into parallel calls), anchor recent topics with the current year or month and region when locale-dependent, and stop once each part has an authoritative primary source (official docs, specs, changelogs, advisories, source repos) using at most one of `allowed_domains` or `blocked_domains` per call.

Treat snippets as discovery leads and hydrate with `WebFetch` (or docs MCP or browser tools for JS pages) whenever exact syntax, flags, defaults, limits, or caveats matter, letting authoritative snippets suffice for simple settled lookups. Copy verified URLs verbatim as clickable inline Markdown links without trailing Sources blocks.
