---
name: visual-design-qa
description: Load before building, styling, redesigning, auditing, or verifying web and app interfaces, layouts, components, responsive breakpoints, dark and light themes, or visual bugs. Covers modern design craft, WCAG 2.2 accessibility, DOM geometry probing, and defect-first visual QA. Skip for backend logic, CLI tools, or non-visual code refactors (use software-architecture).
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
Enforce WCAG 2.2 AA unrounded contrast (`4.5:1` normal text, `3:1` large text at 24px regular or 18.66px bold, UI boundaries, icons, and focus rings; optional `7:1` AAA for dense reading copy), pairing color with icons, text, underlines, or shape. Preserve keyboard navigation with logical tab order, visible `:focus-visible` rings (>=2px, `3:1` contrast change, distinct from `aria-selected`), modal `inert`/`aria-modal` trapping with Escape dismissal and focus restoration, `scroll-padding` under sticky chrome, and `forced-colors` (`prefers-contrast`) legibility.

Keep touch/pointer targets at least 24x24 CSS px with clearance (44x44 to 48x48 px with 8px separation on touch), support 320px single-column reflow (isolating wide tables in scrollable containers), 200% text resize, and `+30-40%` string expansion for localization without clipping. Hold `CLS <= 0.1` via explicit media dimensions or `aspect-ratio`, metric-matched font fallbacks, `isolation: isolate` root stacking contexts, container queries, and compositor-only `transform`/`opacity` transitions under 300ms honoring `prefers-reduced-motion: reduce`.
</accessibility_and_responsiveness>

<defect_first_visual_qa>
Defeat blind-faith-in-text bias (CSS intent overriding pixels), patch-downsampling blindness (downscaled full-page captures hiding 1-4px misalignment or clipped descenders), and visual sycophancy (spotting flaws yet self-approving) with a two-stage verification loop.

1. Run a live browser DOM geometry probe before reading screenshots, following the concrete Playwright checks and viewport/state matrix in [dom-probe.md](./references/dom-probe.md).
2. Capture lossless PNG viewport overviews within native resolution budgets alongside zoomed or cropped high-res region screenshots (`locator.screenshot()` or 768-1280px quadrants) of headers, heroes, dense tables, forms, cards, modals, and icon-label rows. Inspect pixels before consulting CSS, run a quadrant scan assuming bugs exist, refuse to wave away spotted flaws as minor, fix root causes in tokens, flex/grid layout, or stacking contexts rather than magic offsets or z-index escalation, and repeat the DOM probe plus region re-capture until zero in-scope defects remain.
</defect_first_visual_qa>
