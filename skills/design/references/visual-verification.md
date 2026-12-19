# Visual verification, overlays, and pixel diffing

## Deterministic capture setup

Render and visually inspect every UI change before finishing, because specificity clashes, font fallback shifts, clipped labels, and misaligned key lines rarely appear in code diffs. Use whatever browser automation, DevTools, or Figma integration is available in the environment, falling back to headless Playwright, and open every saved PNG or WebP screenshot directly to inspect the rendered pixels.

Stabilize the viewport before capturing so pixel diffs reflect real regressions rather than render jitter. Capture at fixed viewports matching the spec and responsive edges (`320x800` reflow, `390x844` mobile, `768x1024` or `840x1024` tablet, `1280x800` or `1440x900` desktop) plus `deviceScaleFactor: 2` when verifying retina crispness, thin borders, and icons. Freeze time (`page.clock.setFixedTime`), mock dynamic network payloads, wait for `document.fonts.ready`, decoded images, and settled network requests, park the pointer outside interactive targets (`await page.mouse.move(-1, -1)`), disable animations (`animations: 'disabled'`), and hide text carets (`caret: 'hide'`). Compare baselines generated on the same OS, browser version, and render mode (ideally inside the official Playwright Docker container) because font hinting and subpixel anti-aliasing vary across platforms and hardware.

## Close-up zoomed crop inspection

Full-page screenshots scaled to fit a preview hide 1-2 px padding drift, icon-to-label misalignment, uneven borders, broken corner concentricity, and clipped focus rings. Always capture zoomed locator screenshots (`expect(locator).toHaveScreenshot()` or `locator.screenshot()`) or explicit `clip: { x, y, width, height }` crops at `deviceScaleFactor: 2` with `scale: 'device'` around tight seams (button padding, icon + label rows, table headers and numeric cells, card borders and nested radii, form validation edges, and `:focus-visible` rings), keeping the container's bounds frozen so layout shifts do not crop the wrong region. Open every close-up PNG directly to inspect spacing symmetry and alignment seams pixel by pixel.

## Playwright visual assertions

Playwright Test's `expect(page).toHaveScreenshot()` waits until two consecutive frames match before comparing via its bundled comparator (which computes `threshold` in the YIQ color space, default `0.2`), storing golden baselines beside the test file (update intentionally with `npx playwright test --update-snapshots`). Note that Playwright's YIQ `threshold` is not numerically interchangeable with standalone `pixelmatch` v8's OKLab + HyAB `threshold` (default `0.1`).

| Option | Default | Use it for |
| --- | --- | --- |
| `threshold` | `0.2` | Per-pixel perceptual YIQ color tolerance (`0` strict to `1` lax); tighten to `0.05`–`0.1` for mockup fidelity |
| `maxDiffPixels` / `maxDiffPixelRatio` | unset | Cap total differing pixels or fraction (`0` to `1`) for strict regression gates |
| `animations` | `'disabled'` | Fast-forwards finite CSS and Web animations to completion and resets infinite animations to initial state |
| `caret` | `'hide'` | Suppresses blinking input cursor noise |
| `scale` | `'css'` | `'css'` saves 1 px per CSS pixel; use `'device'` when verifying 2x or 3x high-DPI rendering |
| `mask` / `maskColor` | none / `#FF00FF` | Covers dynamic regions (timestamps, charts, avatars) with solid boxes before diffing; filter to visible locators because masks also apply to invisible matches |
| `stylePath` | none | Injects a screenshot-only stylesheet (piercing Shadow DOM and iframes) to hide volatile elements deterministically |
| `.webp` filename or `type: 'webp'` | PNG | Stores lossless WebP baselines when smaller snapshot files matter |

```ts
await page.mouse.move(-1, -1);
await expect(page).toHaveScreenshot('settings-desktop.png', {
  animations: 'disabled',
  caret: 'hide',
  scale: 'css',
  threshold: 0.1,
  maxDiffPixelRatio: 0.002,
  mask: [page.locator('[data-testid="live-clock"]')],
});
```

## Standalone pixel diffing with `pixelmatch` and `odiff`

Use standalone diff tools when comparing a live render directly against a Figma export or sibling-page screenshot outside Playwright Test.

| Tool | Color metric and strengths | Key flags and options |
| --- | --- | --- |
| `pixelmatch` | OKLab + HyAB perceptual distance, zero-dependency JS and CLI, anti-aliasing detector, checkerboard alpha blending (`checkerboard: true` default) | `threshold` (`0.1` default, per-pixel color delta, not image share), `includeAA` (`false` default), `windowSize: N` (max differing pixels in any `N`x`N` sliding square, separating compact regressions from scattered AA or GPU dithering), `ignoreMask` (`Uint8Array` of `width * height`), `diffColorAlt` (distinguishes added vs removed). CLI `pixelmatch a.png b.png diff.png 0.1` exits `0` match, `66` differ, `65` dimension mismatch, `64` usage |
| `odiff` (`odiff-bin`) | Native Zig + SIMD (SSE2, AVX2, AVX512, NEON), roughly 6x faster on large pages, cross-format `.png`, `.jpg`, `.webp`, `.tiff` comparison | `odiff base.png actual.png diff.png` with `threshold` (`0`–`1`), `antialiasing`, `failOnLayoutDiff`, `diffOverlay`, `ignoreRegions` (`x1,y1,x2,y2`), `captureDiffLines` and `captureDiffCols` (exact bounding box of pixel drift), `odiff --server` stdio JSON mode, and `playwright-odiff` integration |

When a diff exceeds tolerance, open `diff.png` directly as an image alongside a 50%-opacity composite of reference and actual images so you distinguish font-metric differences from spacing, border, or vertical alignment errors.

## Overlaying grids, guides, and auditing computed geometry

Visual review catches hierarchy issues while overlays and computed box audits prove exact pixel alignment. In Chrome DevTools, click the `grid`, `subgrid`, or `flex` badge in Elements or open the Layout pane, turning on Extend grid lines to check key lines across the whole viewport and Show track sizes to compare `[authored size] - [computed size]`. In Device Mode, turn on Show rulers (pixel marks along top and left edges), Show media queries (blue `max-width` and orange `min-width` bars), and DPR selection.

For automated checks, inject a temporary `pointer-events: none` debug overlay before capturing an alignment PNG (removing it before the final screenshot): draw an 8 px grid, vertical column tracks matching the spec's margins and gutters, horizontal key lines at section edges, or a `50%`-opacity `mix-blend-mode: difference` image of the Figma export so 1 px shifts glow immediately. Pair overlays with an in-page Playwright evaluation of `getBoundingClientRect()` and `getComputedStyle()` to verify that the intended web font loaded (not a fallback), font sizes, weights, line heights, and colors match tokens, boxes snap to 4 px or 8 px steps, sibling left and top key lines match, horizontal overflow is zero (`scrollWidth <= innerWidth`), and no elements overlap unintentionally.

```js
const audit = await page.evaluate(() => {
  const els = [...document.querySelectorAll('h1, h2, table, th, td, button, input, a')];
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: Number(r.x.toFixed(2)),
      y: Number(r.y.toFixed(2)),
      w: Number(r.width.toFixed(2)),
      h: Number(r.height.toFixed(2)),
    };
  };
  return {
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    items: els.slice(0, 60).map((el) => {
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        cls: el.className,
        box: rect(el),
        font: `${cs.fontFamily} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`,
        color: cs.color,
        bg: cs.backgroundColor,
      };
    }),
  };
});
```

## Required state and edge-case matrix

Verify every changed screen or component across all applicable states, removing temporary overlays and scratch screenshots before finishing.

| Category | States to render and check |
| --- | --- |
| Interaction | Resting, `:hover`, `:active`, `:focus-visible` (unobstructed by sticky bars), disabled, selected or checked |
| Data lifecycle | Loading skeleton (zero CLS on resolve), empty state (actionable, not broken), populated normal, inline error or validation |
| Content stress | Very short values, long multi-line titles, unbroken strings, URLs, or IDs (`min-width: 0` on flex children), large row counts |
| Environment | Light and dark themes (including scrollbars and native `<select>`), 200% browser text zoom, 320 px width reflow, `prefers-reduced-motion: reduce`, RTL (`dir="rtl"`), and ~30% longer translated labels |

## Functional pass

Screenshots prove appearance only. Before sign-off, drive every control the change adds or touches the way a user will: submit and save each form, reopen the saved record, search, filter, sort, and switch context, while collecting `console` errors, `pageerror` events, and failed requests.
