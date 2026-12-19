# Grid, layout, and modern CSS

## Spatial scales across mature design systems

Use the product's existing spacing scale verbatim. When starting a new system or auditing off-grid pixel drift, benchmark against established 4 px and 8 px ramps.

| Design system | Base unit | Core ramp and micro-steps | Columns, gutters, and breakpoints |
| --- | --- | --- | --- |
| Microsoft Fluent 2 | 4 px / pt / dp | `sizeNone` (0), `size20` (2), `size40` (4), `size60` (6), `size80` (8), `size100` (10), `size120` (12), `size160` (16) to `size560` (56); 2, 6, and 10 align icons with built-in padding to the 4 px grid | 12-column grid; small 320–479, medium 480–639, large 640–1023, x-large 1024–1365, xx-large 1366–1919, xxx-large 1920+ px |
| IBM Carbon 2x Grid | 8 px mini-unit | `$spacing-01` (2 px / 0.125 rem) through `$spacing-13` (160 px / 10 rem) in multiples of 2, 4, and 8 | Small 320 (4 cols, 0 margin), Medium 672 (8 cols, 16 px margin), Large 1056 and X-Large 1312 (16 cols, 16 px margin), Max 1584 px (16 cols, 24 px margin); 16 px box padding, 32 px gutters (or gutterless for tight groups) |
| Atlassian Design System | 8 px (`space.100`) | `space.0` (0) to `space.1000` (80 px), plus `space.025` (2), `space.050` (4), `space.075` (6), `space.150` (12), `space.250` (20) and negative tokens (`-2` to `-32 px`) | Role ranges: 0–8 px intra-component, 12–24 px cards and controls, 32–80 px page sections |
| Material Design 3 | 8 dp (4 dp fine steps) | 4 dp and 8 dp increments with density-aware spacing | Width classes: Compact `< 600`, Medium `600–839`, Expanded `840–1199`, Large `1200–1599`, Extra-large `>= 1600 dp` |

Pick fluid column grids when users want wider content inside each module (dashboards, editorial, data tables) and fixed tiling boxes when wider screens should reveal more items per row (toolbars, media tiles). Use hybrid boxes when one axis stays fixed in base units and the other scales with the grid (headers, side panels, data tables).

## Key lines, baseline rhythm, and optical alignment

Visible vertical and horizontal key lines unify a screen more cleanly than decorative borders or extra cards. Align primary copy directly against container padding edges rather than floating it inside nested boxes, and trim extra font vertical half-leading with `text-box` (`text-box: trim-both cap alphabetic;`, Baseline Newly available since August 2026) so text edges snap onto the grid and match button or badge padding. Establish vertical rhythm with a baseline grid (4 px or 8 px line-height multiples) across multi-column regions so adjacent columns read along shared horizontal tracks, and keep nested corner radii concentric (`outer radius = inner radius + padding`).

Group related controls by proximity, keeping internal gaps smaller than external gaps so whitespace replaces redundant divider lines. Apply optical alignment where geometric bounds look unbalanced: in icon-and-label lists, center icons inside a fixed horizontal slot while left-aligning text along one vertical key line, and nudge asymmetric glyphs (play triangles, circular icons, badged symbols) by 1–2 px or negative side margins so visual centers match.

## Modern CSS layout and color primitives

Prefer native CSS primitives over JavaScript resize listeners, duplicated viewport breakpoints, or hand-picked hex variants, because browsers resolve them without layout thrashing while preserving zoom and writing-mode adaptation.

### Subgrid, container queries, `@layer`, and `@scope`

Use `grid-template-columns: subgrid` or `grid-template-rows: subgrid` (Baseline Widely available) when nested headers, bodies, and footers must line up across sibling cards in a parent grid. Inside a subgrid, line numbers restart at `1`, parent `gap` inherits unless overridden, and named parent lines pass through.

Use container queries (Baseline Widely available) instead of viewport `@media` queries for reusable components placed in both main regions and narrow sidebars. Declare `container-type: inline-size` (prefer `inline-size` over `size` so block height still grows with content) and an optional `container-name` on the wrapper, then style descendants with `@container`. Wrap base tokens, component defaults, and utilities inside `@layer` (Baseline Widely available) so unlayered rules never silently clobber design-system layers, and use `@scope` (Baseline Newly available since March 2026) to bound component styles with lower boundaries instead of deep selector chains:

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: 1.5rem;
}

.card-slot {
  container-type: inline-size;
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}

@container (width > 26rem) {
  .card-header {
    display: flex;
    justify-content: space-between;
  }
}
```

### Fluid sizing with `clamp()` and typographic wrapping

Use `clamp(min, preferred, max)` to scale display type or fluid spacing without extra breakpoints. Surround `+` and `-` with spaces inside math expressions, include a `rem` term in the preferred expression (such as `clamp(1.5rem, 1rem + 2vw, 3rem)`) so 200% browser text zoom still scales the font, and avoid percentage math on CSS table tracks where browsers may fall back to `auto`.

Apply `text-wrap: balance` (Baseline Widely available) on headings, captions, and short callouts to eliminate single-word last lines; browsers cap balancing at short blocks (up to 6 lines in Chromium and 10 lines in Firefox), keeping layout cost negligible. Use `text-wrap: stable` (Baseline Newly available) on `contenteditable` fields so earlier lines stay still while typing, and treat `text-wrap: pretty` as progressive enhancement only (Limited availability in Chromium and Safari, not yet in Firefox).

### Perceptual color with `oklch()`, `color-mix()`, and `light-dark()`

Use `oklch(L C H / A)` (Baseline Widely available) for semantic palettes and state ramps because `L` represents perceived lightness uniformly across hues, unlike `hsl()` where yellow and blue at identical `L` have starkly different contrast. Remember percentage chroma in `oklch()` maps `100%` to `0.4`, not `1`. Derive hover, active, and subtle surface tints from tokens using relative color syntax (`oklch(from var(--accent) calc(l - 0.08) c h)`, Baseline Newly available) or `color-mix()` (Baseline Widely available), and pair semantic dual-theme tokens with `light-dark()` (Baseline Widely available, requires `color-scheme: light dark`) rather than duplicating theme override blocks.

`color-mix()` defaults to perceptually uniform `oklab`; choose `in oklch` to keep chroma vibrant across hue mixes (with `shorter hue` default, or `longer`, `increasing`, `decreasing hue`), and avoid `in srgb` unless reproducing legacy sRGB blending because sRGB interpolation muddies midtones into gray.

### Anchor Positioning, `field-sizing`, logical properties, and View Transitions

Pair CSS Anchor Positioning (`anchor-name`, `position-anchor`, `position-area`, `@position-try`, `anchor()`, `anchor-size()`, Baseline Newly available since December 2026) with the native `popover` API (Baseline Newly available) for tooltips, menus, and floating panels without third-party geometry libraries. Use `field-sizing: content` (Baseline Newly available since June 2026) for auto-growing inputs and `<textarea>` controls without JavaScript resize handlers, and verify current Baseline status online when targeting older enterprise browser floors.

Write flow-relative logical properties (`inline-size`, `block-size`, `padding-inline`, `margin-block`, `inset-inline-start`, `border-start-start-radius`, `text-align: start`) instead of physical `left`, `right`, `width`, and `height` so RTL and vertical scripts mirror automatically.

Use the View Transition API (`document.startViewTransition()` for same-document updates, Baseline Newly available since October 2025, and `@view-transition { navigation: auto; }` for cross-document navigations, Baseline Newly available since December 2026, paired with `view-transition-name`, `view-transition-class`, and `view-transition-scope`) for coherent layout transitions rather than custom cloned overlays, and skip or fade transitions under `prefers-reduced-motion: reduce`.

## Preventing Cumulative Layout Shift (CLS)

Keep CLS at or below `0.1` at the 75th percentile of mobile and desktop page loads (above `0.25` is poor). CLS tracks the largest session-window burst (shifts under 1 second apart, up to 5 seconds total) of unexpected `layout-shift` entries (`impact fraction * distance fraction`), excluding only shifts within 500 ms of discrete input (`click`, `tap`, `keydown`, never scroll, drag, or pinch).

Eliminate shifts by setting explicit `width` and `height` (or `aspect-ratio`) on every `<img>`, `<video>`, SVG, and media slot, reserving vertical space with fixed or minimum block sizes and skeletons for async banners, filters, and tables, preloading critical web fonts with metric-matched fallbacks (`font-display: swap`), and animating via `transform: translate()` and `transform: scale()` instead of `top`, `left`, `width`, or `height`. Inspect `layout-shift` entries through `PerformanceObserver` when diagnosing regressions.
