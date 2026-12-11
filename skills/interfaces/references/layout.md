# Layout, type, and themes

These rules apply to the layout of a page, to responsive behaviour, type, spacing, and themes.

## Responsive

- Write the styles for a narrow screen first, and widen the layout with `min-width` media queries. Check from 320 pixels up to a wide desktop.
- Lay out one row or column with flexbox and rows and columns together with grid, and space the items with `gap`.
- Let the content set the size. Use `max-width`, `minmax()`, and `clamp()` in place of fixed widths and heights, so text that grows does not overflow.
- Let a component that is reused adapt to its container with a container query.
- Use the logical properties, such as `margin-inline` and `padding-block`, so the layout also holds for a language that is written from right to left.
- Reserve the space of an image and of content that arrives later, so the page does not jump when it loads.

## Type

- Set the body text to at least `1rem`, with a line height near 1.5, and size all text in `rem`, so the setting of the user applies.
- Keep a line of running text between 45 and 90 characters, with a `max-width` of about `65ch`.
- Use a scale of a few sizes, each with one role, such as body, small, and three levels of heading.
- Use the fonts of the system, or one or two font files served by the project.

## Spacing and tokens

- Take every space from one scale, such as steps of 4 and 8 pixels, and put related things nearer to each other than unrelated ones.
- Define colours, spaces, radii, and type sizes once as CSS custom properties, and use only those in components.

## Themes

- Support the light and the dark theme of the system. Set `color-scheme: light dark` on the root, and define the colours for each with `prefers-color-scheme` or `light-dark()`.
- Check the contrast in both themes.

## Motion and the viewport

- Animate `transform` and `opacity`, keep a transition between 150 and 300 milliseconds, and turn movement off under `prefers-reduced-motion`.
- Use `dvh` for the height of the screen on a phone, and `env(safe-area-inset-*)` beside a notch.
- Leave scrolling, zoom, and the back button to the browser.

## Newer CSS

- Nesting, `:has()`, container queries, cascade layers, and `light-dark()` work in the current browsers. Check the Baseline status of a newer feature on MDN before you rely on it.
