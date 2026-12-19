---
name: design
description: "Guides pixel-accurate UI implementation, design-system reuse, current web/platform standards, anti-AI-slop craft, WCAG 2.2 AA accessibility, and zoomed visual verification across web, iOS, macOS, and Android. Triggers when building, styling, or reviewing UI, layouts, components, styles, mockups, or screenshots."
---

# Design

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Pair `source-of-truth-and-figma.md` with `visual-verification.md` and `accessibility-and-craft.md` on every UI change.

| Task involves | Read |
| --- | --- |
| Figma Dev Mode/MCP, sibling audits, DTCG `2025.10`, reuse audits | [references/source-of-truth-and-figma.md](references/source-of-truth-and-figma.md) |
| Spacing scales, grids, optical alignment, modern CSS, CLS | [references/grid-layout-and-css.md](references/grid-layout-and-css.md) |
| 2x zoomed crops, Playwright/pixelmatch/odiff, overlays, edge states | [references/visual-verification.md](references/visual-verification.md) |
| WCAG 2.2 AA/AAA table, web UI craft, anti-AI-slop | [references/accessibility-and-craft.md](references/accessibility-and-craft.md) |
| Apple HIG, Liquid Glass, SF Symbols, Android M3, Fluent 2 | [references/platform-guidelines.md](references/platform-guidelines.md) |

## Baseline

- Inspect linked Figma specs, the design system, and the nearest shipped sibling page before writing markup or styles.
- Reuse existing primitives verbatim, report missing tokens instead of inventing substitutes, and scan the diff for stray literals.
- Verify live CSS Baseline support and inspect rendered 2x screenshots (including zoomed seam crops) on desktop and mobile.
- Meet WCAG 2.2 AA as a hard floor for contrast, target size, unobstructed focus, 320 px reflow, and reduced motion.

## Related skills

Use `web` for HTTP caching, CSP, SEO, and fonts, and `debug` for browser console or network failures.
