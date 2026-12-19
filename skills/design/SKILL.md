---
name: design
description: "Guides pixel-accurate UI implementation, design-system reuse, current web/platform standards, anti-AI-slop craft, WCAG 2.2 AA accessibility, and zoomed visual verification across web, iOS, macOS, and Android. Triggers when building, styling, or reviewing UI, layouts, components, styles, mockups, or screenshots."
---

# Design

## Lock the source of truth and current standards first

Inspect the highest-priority source of truth before writing markup or styles so tokens, spacing, and components stay native to the product. Follow strict precedence: a linked Figma file, Dev Mode spec, or exported mockup with Code Connect first; then the product's design system, token files (`.tokens`, `.tokens.json`, `.resolver.json`, CSS `@theme`, CSS custom properties, theme config), and UI or icon packages; finally the nearest shipped sibling page (table, form, detail view, or shell).

Before authoring new patterns, layouts, or platform UI, verify current official standards, CSS Baseline support, design-system terms, and platform guidance online rather than relying on stale training memory. Record exact values before coding rather than reconstructing styles by eye: component imports, utility or CSS classes, icon names and wrappers, spacing tokens, typography roles (family, size, weight, line-height, casing), radii, borders, elevation, widgets (tooltips, popovers, dialogs, badges), and the controls that sibling pages carry (search, filters, sorting, paging).

## Reuse first and never duplicate product primitives

Search existing components, layouts, CSS classes, tokens, and icons across the repository before creating any new rule or wrapper, and reuse product primitives verbatim. Never write custom table CSS, duplicate helper classes, inline raw `<svg>` icons, or native HTML `title` tooltips when the product ships reusable components, an icon set, or a tooltip primitive.

When the source of truth omits a needed component, icon, color, spacing step, font, copy string, or data field, stop inventing substitutes and report the exact gap instead of fabricating tokens, placeholder text, or synthetic metrics. After editing, scan changed files for hardcoded hex/rgb/oklch literals, arbitrary bracket values (`p-[13px]`, `text-[#...]`), duplicate wrappers, raw `<svg>` icons, native `title=` attributes, `transition: all`, and unlayered CSS overriding design-system `@layer` rules.

## Align to grid, guides, and key lines

Anchor layout to the product's base unit (4 px or 8 px, or platform `pt` and `dp`) with explicit columns, gutters, and margins rather than arbitrary nudges. Align elements to shared key lines, trim extra font vertical box padding (`text-box` / `text-box-trim` where supported), align text against container padding edges, match multi-column copy to a baseline grid, and keep nested corner radii concentric (`outer = inner + padding`). Use optical alignment only where geometric centering looks off.

## Verify rendered pixels, zoomed seams, and states

Never sign off on a UI change from code inspection alone; spacing drift, font fallback, clipped text, and obscured focus rings only appear in rendered pixels. Render in an available browser automation environment (DevTools or Figma integration, or headless Playwright) and open every saved PNG or WebP screenshot directly for visual inspection.

Capture fixed viewports (320 px reflow, mobile, tablet, desktop) at 1x and 2x pixel density with animations off, carets hidden, web fonts ready, fixed clock/data, and the pointer parked off-page. Always take close-up cropped captures at `deviceScaleFactor: 2` (`scale: 'device'`) zoomed into tight seams (icon-to-label gaps, button padding, 1 px borders, nested corner concentricity, badge baselines, focus-ring clearance) because scaled full-page screenshots hide 1-2 px spacing bugs. Compare against mockups or sibling pages via `pixelmatch`, `odiff`, or Playwright `toHaveScreenshot`, inspect temporary grid-and-guide overlays, and audit subpixel `getBoundingClientRect()` key lines and `getComputedStyle()` font and color values. Check hover, active, `:focus-visible`, disabled, loading, empty, error, overflow and long-string, dark-theme, 200% zoom, and RTL or expanded-locale states, then exercise every control while checking console and network errors.

## Quality floor and anti-slop craft

Meet WCAG 2.2 AA as a hard floor: 4.5:1 normal text contrast, 3:1 large text and UI boundaries or icons, 24x24 CSS px target size (44x44 px or 48x48 dp on touch), unobstructed `:focus-visible` rings, 320 px single-axis reflow, and `prefers-reduced-motion` support. Keep CLS at or below 0.1 with explicit media dimensions, reserved async space, and compositor-only `transform` and `opacity` motion (never `transition: all`).

On greenfield UI without an existing system, reject converged AI defaults: Inter, Roboto, or Space Grotesk by reflex, purple-to-blue hero gradients, warm cream with terracotta accents, identical three-card rows with soft gray shadows, glass/blur placed on primary content surfaces, uppercase eyebrow labels above every heading, single-word italic headline accents, decorative `01 / 02 / 03` numbering on non-sequences, and scroll-reveal fades on every section. Ground palette, type scale, and rhythm in the subject matter and spend emphasis in one focal area.

## Reference files

| File | Read when |
| --- | --- |
| [references/source-of-truth-and-figma.md](references/source-of-truth-and-figma.md) | Extracting Figma Dev Mode or MCP specs, mapping Auto Layout, Layout Guides, Variables, DTCG `2025.10` Format and Resolver modules, or running changed-file reuse audits |
| [references/grid-layout-and-css.md](references/grid-layout-and-css.md) | Choosing spacing scales, column grids, optical alignment, modern CSS (`subgrid`, container queries, `anchor-positioning`, `text-box`, `@scope`, `light-dark()`, `field-sizing`, `@layer`, `clamp()`, `oklch()`, `color-mix()`, logical properties, view transitions), or fixing CLS |
| [references/visual-verification.md](references/visual-verification.md) | Capturing full-page and zoomed close-up crops at 2x, running Playwright `toHaveScreenshot`, `pixelmatch`, or `odiff`, overlaying grids and guides, or auditing computed subpixel geometry and edge states |
| [references/accessibility-and-craft.md](references/accessibility-and-craft.md) | Checking the WCAG 2.2 AA/AAA numeric floor table, web interface craft rules, forms, focus, typography polish, or replacing and linting against AI-slop defaults |
| [references/platform-guidelines.md](references/platform-guidelines.md) | Applying platform rules across web, iOS/iPadOS/macOS 26-27 (Apple HIG, Liquid Glass, SF Symbols), Android (Compose Material 3 and M3 Expressive), or Fluent 2 |
