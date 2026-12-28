---
name: visual-design-qa
description: Use when building, styling, redesigning, auditing, or fixing web or app UI, layouts, interactive components, dark or light themes, responsive breakpoints, accessibility, or visual alignment, even alongside code or research work. Not for purely backend, CLI, or non-visual tasks.
---

<scope_and_calibration>
Preserve existing design tokens, primitives, and visual language unless a redesign is requested. For greenfield UI or redesigns, settle aesthetic direction, tokens, type hierarchy, and layout rhythm before writing markup. Judge interfaces strictly by live rendered pixels and DOM geometry over CSS intent or build status.
</scope_and_calibration>

<visual_craft_and_systems>
Build clear hierarchy through scale, weight, luminance contrast, proximity, and common region, capping views at three focal levels so layouts pass the squint test while chrome recedes (whitespace and surface steps over border soup). Drive spacing from a 4px/8px grid obeying the Law of Proximity. Apply optical alignment where bounding boxes mislead (optical overshoot on circles/triangles, optically centered asymmetric icons, baseline alignment for mixed inline text, cap-height button alignment, concentric nested radii where inner radius equals outer radius minus inset padding).

Define a semantic typographic scale with unitless leading (`1.4` to `1.6` body, `1.1` to `1.25` display), `45-90ch` measure (`65ch` body sweet spot), `text-wrap: balance` on headings, `text-wrap: pretty` on copy, `font-variant-numeric: tabular-nums` on metrics, `overflow-wrap: break-word`, and inherited 16px+ mobile form fonts. Organize color via three-tier W3C design tokens (primitive, semantic role, component override), pairing layered color-matched shadows in light mode with stepped tonal elevation, crisp subtle borders, desaturated accents, and `color-scheme` parity in dark mode.

On greenfield designs without a brand typography mandate, avoid generic AI defaults (purple-indigo gradients on white cards, uniform focal-less card grids, cramped padding, mixed inconsistent radii, gratuitous glassmorphism, uncalibrated Inter or Roboto) and design complete empty, loading, error, and overflow states.
</visual_craft_and_systems>

<accessibility_and_responsiveness>
Enforce WCAG 2.2 AA unrounded contrast (`4.5:1` normal text, `3:1` large text at 24px regular or 18.66px bold, UI boundaries, icons, and focus rings; optional `7:1` AAA for dense reading copy), pairing color with icons, text, underlines, or shape. Preserve keyboard navigation with logical tab order, visible `:focus-visible` rings (distinct from `aria-selected`, with >=2px and a `3:1` contrast change as the AAA target), modal `inert`/`aria-modal` trapping with Escape dismissal and focus restoration, `scroll-padding` under sticky chrome, and `forced-colors` (`prefers-contrast`) legibility.

Keep touch/pointer targets at least 24x24 CSS px with clearance (44x44 to 48x48 px with 8px separation on touch), support 320px single-column reflow (isolating wide tables in scrollable containers), 200% text resize, and `+30-40%` string expansion for localization without clipping. Hold `CLS <= 0.1` via explicit media dimensions or `aspect-ratio`, metric-matched font fallbacks, `isolation: isolate` root stacking contexts, container queries, and compositor-only `transform`/`opacity` transitions under 300ms honoring `prefers-reduced-motion: reduce`.
</accessibility_and_responsiveness>

<defect_first_visual_qa>
Defeat blind-faith-in-text bias (CSS intent overriding pixels), patch-downsampling blindness (downscaled full-page captures hiding 1-4px misalignment or clipped descenders), and visual sycophancy (spotting flaws yet self-approving) with a two-stage verification loop.

Match the depth to the change. For a small fix, check the changed view in the states and sizes it affects, next to a finished sibling view, and stop there. Run the full list below for a new page, a redesign, or an audit.

Test new controls along the visitor's path (home, click through, use, Back, return, use again), because code wired on first load dies after in-page navigation.

1. Run a live browser DOM geometry probe with Playwright before reading screenshots. Wait for `document.fonts.ready`, network settle, decoded images, disabled animations, and parked pointer, then assert zero `console.error`, `pageerror`, failed assets, or broken images (`naturalWidth === 0`) and check every item below in page evaluation.
   - Document horizontal overflow (`document.documentElement.scrollWidth > document.documentElement.clientWidth`) and clipped labels, headings, buttons, badges, or cards (`scrollWidth > clientWidth + 1` or `scrollHeight > clientHeight + 1`).
   - Sibling overlap and viewport edge bleed via `getBoundingClientRect()`.
   - Sticky headers or footers occluding `document.activeElement` during keyboard Tab walks.
   - Target sizes, form font sizes, and loaded font families (`document.fonts` + `getComputedStyle`).
   - Contrast (`axe-core` when available) and layout shift via `PerformanceObserver`.
   - The same checks across mobile (`375x812` plus `320px` reflow spot-check), tablet (`768x1024` when grids shift), desktop (`1280x800` or `1440x900`), dark and light themes (`prefers-color-scheme`), `prefers-reduced-motion`, keyboard Tab walk, hover, `:focus-visible`, active, disabled, loading, empty, error, and long-string localization overflow stress.
2. Capture lossless PNG viewport overviews within native resolution budgets alongside zoomed or cropped high-res region screenshots (`locator.screenshot()` or 768-1280px quadrants) of headers, heroes, dense tables, forms, cards, modals, and icon-label rows. Inspect pixels before consulting CSS, run a quadrant scan assuming bugs exist, refuse to wave away spotted flaws as minor, fix root causes in tokens, flex/grid layout, or stacking contexts rather than magic offsets or z-index escalation, and repeat the DOM probe plus region re-capture until zero in-scope defects remain.
</defect_first_visual_qa>
