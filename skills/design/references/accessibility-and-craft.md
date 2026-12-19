# Accessibility, web interface craft, and anti-slop

## WCAG 2.2 numeric floors

Verify every interface against these exact WCAG 2.2 thresholds before calling visual work complete. WCAG 2.2 (W3C Recommendation) remains the enforceable compliance standard; WCAG 3.0 is still a W3C Working Draft and must not be cited as a compliance target.

| Criterion | Level | Exact requirement | Common failure |
| --- | --- | --- | --- |
| 1.4.3 Contrast (Minimum) | AA | Normal text >= `4.5:1`; large text (>= 18 pt / 24 px regular or >= 14 pt / 18.67 px bold) >= `3:1` | Muted gray placeholder or secondary copy on tinted surfaces |
| 1.4.6 Contrast (Enhanced) | AAA | Normal text >= `7:1`; large text >= `4.5:1` | Low-contrast dark-mode body copy |
| 1.4.11 Non-text Contrast | AA | UI component boundaries, states, and meaningful icons or graphics >= `3:1` against adjacent colors | Faint `1px` input borders or icon buttons blending into cards |
| 1.4.4 Resize Text | AA | Text scales up to `200%` without loss of content or functionality | Fixed-height buttons or pure `vw` `clamp()` blocking zoom |
| 1.4.10 Reflow | AA | Single-axis scroll at `320 CSS px` width (400% zoom on 1280 px) or `256 CSS px` height for horizontal content; 2D scroll allowed only where essential (data tables, maps, diagrams) | Rigid toolbars or uncontained flex rows triggering page-wide horizontal scroll |
| 1.4.12 Text Spacing | AA | No clipped or overlapping content when overridden to line-height `1.5x`, paragraph spacing `2x`, letter-spacing `0.12x`, and word-spacing `0.16x` font size | Fixed-height containers with `overflow: hidden` around text |
| 2.4.11 / 2.4.12 Focus Not Obscured | AA / AAA | AA: focused element not entirely hidden by author overlays; AAA: no part hidden | Sticky headers or floating bars covering focused controls (add `scroll-margin-top` and `scroll-padding-top`) |
| 2.4.13 Focus Appearance | AAA | Focus indicator area >= area of a `2 CSS px` thick perimeter of the unfocused component (`4w + 4h` CSS px squared for rectangles) and >= `3:1` contrast between focused and unfocused pixels | Subtle 1 px faint ring or `outline: none` without replacement |
| 2.5.8 / 2.5.5 Target Size | AA / AAA | AA: >= `24x24 CSS px`, or undersized targets spaced so centered 24 px diameter circles do not intersect other targets or circles; AAA: >= `44x44 CSS px` | Crowded 16 px table action icons placed side by side |
| 2.5.7 Dragging Movements | AA | Every drag interaction provides a single-pointer non-drag alternative unless dragging is essential | Drag-only list reordering or range handles with no click control |

## Web interface engineering checklist

Apply these rules from Vercel's Web Interface Guidelines across interactive web surfaces so markup, forms, focus, and edge cases behave cleanly.

Use native `<button>` for actions, `<a>` for navigation (keeping Cmd/Ctrl-click and middle-click), and `<label>` and `<table>` before ARIA. Give icon-only buttons `aria-label`, hide decorative icons with `aria-hidden="true"`, keep sequential `<h1>`–`<h6>` headings, add a skip link, and announce async toasts or validation via `aria-live="polite"`. Style `:focus-visible` over `:focus` so clicks avoid stray rings while keyboard focus stays clear, use `:focus-within` on compound controls, and never strip `outline` without a replacement.

Bind every input to a clickable `<label>` with no dead zones on checkboxes or radios. Set accurate `type` (`email`, `tel`, `url`, `number`), `inputmode`, and `autocomplete` (`autocomplete="off"` on non-auth fields to block password managers), disable `spellcheck` on emails, usernames, and codes, never block `paste`, keep submit enabled until submission starts (showing progress), place inline errors beside fields focusing the first error, and warn on unsaved navigation.

Use `font-variant-numeric: tabular-nums` on numbers, dates, and table columns so digits align. Use real ellipsis `…` (`"Saving…"`), typographic quotes where appropriate, and non-breaking spaces in units and shortcuts (`10&nbsp;MB`, `⌘&nbsp;K`). Write specific active-voice actions (`"Save changes"`, not `"Submit"`) matching confirmation toasts (`"Changes saved"`), and keep error and empty states actionable without apologizing.

- Overflow and scrolling: set `min-width: 0` on truncating flex children, handle empty arrays and extreme user lengths, virtualize lists past ~50 items (`content-visibility: auto` or a virtualizer), and set `touch-action: manipulation` and `overscroll-behavior: contain` on modals and drawers (apply `overscroll-behavior: none` on `<html>` only inside `@media (pointer: fine)` when suppressing desktop rubber-banding, testing hybrid touch devices because `none` also blocks scroll chaining and swipe navigation).
- Platform and theme polish: apply `env(safe-area-inset-*)` on full-bleed views, set `color-scheme: dark` with matching `<meta name="theme-color">`, and style native `<select>` `background-color` and `color` for Windows dark mode.
- State and internationalization: sync filters, tabs, and pagination to URL params, guard destructive actions with confirmation or undo, format via `Intl.DateTimeFormat` and `Intl.NumberFormat`, and mark brand names and code tokens `translate="no"`.
- Media and motion: provide captions, transcripts, or descriptions plus keyboard controls on meaningful media, and prefer `<video autoplay muted loop playsinline>` (or a `<picture>` H.264 MP4 source gated on `prefers-reduced-motion: no-preference` with a still image fallback) over GIFs. Animate only `transform` and `opacity` (never `transition: all`), keep animations interruptible, and add pause or stop controls for autoplay motion over 5 seconds.

## Recognizing and replacing AI-generated UI tells

When designing a greenfield interface without an existing product system, models converge on repetitive statistical defaults. Spot these tells during planning and screenshot review and replace each with a choice rooted in the actual subject matter (when the brief or existing product explicitly specifies one of these looks, follow the brief).

| Converged AI tell | Why it reads as templated | Intentional replacement |
| --- | --- | --- |
| Inter, Roboto, Arial, or Space Grotesk by default | Statistical center of scraped templates | Match the product's font stack, or choose one subject-appropriate typeface family (or two clearly distinct families) with an intentional scale and under 80-character line measure |
| Warm cream (`#F4F1EA`) + thin serif + terracotta (`#D97757`), near-black + acid-green or vermilion, or purple-to-blue hero gradients | Common generative palette defaults applied regardless of domain | Define 4–6 semantic tokens rooted in the subject matter: one dominant surface hierarchy and one disciplined accent |
| SaaS-card kit: three identical rounded cards (`rounded-xl`), soft gray `rgba(0,0,0,.1)` shadows, cards nested in cards, rounded-square icon tiles above every heading | Uniform card grids erase visual hierarchy | Vary layout rhythm with direct typography, asymmetric spans, hairline structure, and whitespace instead of boxing every group |
| Broadsheet hairline grids with `0px` radius on unrelated topics | Over-correction away from rounded SaaS cards into a second cliché | Derive corner radius and border weight from the product's density and tone |
| Template chrome: tracked uppercase eyebrow labels above every heading, `A · B · C` middle-dot strings, `WORD — fragment` labels, `01 / 02 / 03` on non-sequences, `→` on every button or link, monospace for tiny decorative labels | Decorative chrome pretending to encode information | Keep labels, dividers, and numbering strictly when they represent real structure or sequence; use plain sentence-case headings |
| Single word italicized or recolored inside headlines | Overused generative emphasis trick | Let scale, weight, placement, and concise wording carry the headline |
| Fade-and-slide-up entrances on every section and hover lift on every card | Scattered decorative motion with no functional meaning | Reserve motion for state feedback (open, expand, confirm) or at most one focused entry moment |

Work in two passes on greenfield work: draft a compact token plan (palette, type roles, alignment concept, single focal point), audit it to replace any default that would fit an unrelated brief, and remove one unnecessary decorative element during screenshot review. Enforce anti-slop and reuse deterministically in CI where the repository uses linters (Stylelint `color-no-hex` and allowed custom-property scales, ESLint rules blocking raw palette classes like `bg-indigo-*` / `bg-purple-*`, arbitrary spacing brackets `p-[13px]`, `transition-all`, unlayered CSS overriding `@layer`, and glass or backdrop-blur effects placed on primary content surfaces).
