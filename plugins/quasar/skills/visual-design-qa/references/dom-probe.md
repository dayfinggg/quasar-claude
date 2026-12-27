<dom_geometry_probe>
Wait for `document.fonts.ready`, network settle, decoded images, disabled animations, and parked pointer, then assert zero `console.error`, `pageerror`, failed assets, or broken images (`naturalWidth === 0`).

Run a programmatic page evaluation checking every item below before viewing screenshots.

- Document horizontal overflow (`document.documentElement.scrollWidth > document.documentElement.clientWidth`) and clipped labels, headings, buttons, badges, or cards (`scrollWidth > clientWidth + 1` or `scrollHeight > clientHeight + 1`).
- Sibling overlap and viewport edge bleed via `getBoundingClientRect()`.
- Sticky headers or footers occluding `document.activeElement` during keyboard Tab walks.
- Interactive target bounds (`>= 24x24` CSS px desktop floor, `>= 44x44` CSS px touch) and loaded font families (`document.fonts` + `getComputedStyle`).
- Unrounded contrast (`axe-core` WCAG 2.0/2.1/2.2 A/AA when available) and layout shift via `PerformanceObserver` (`CLS <= 0.1`).

Cover the responsive and state matrix across mobile (`375x812` plus `320px` reflow spot-check), tablet (`768x1024` when grids shift), desktop (`1280x800` or `1440x900`), dark and light themes (`prefers-color-scheme`), `prefers-reduced-motion`, keyboard Tab walk, hover, `:focus-visible`, active, disabled, loading, empty, error, and long-string localization overflow stress.
</dom_geometry_probe>
