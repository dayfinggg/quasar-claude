# Loading speed

These rules apply to images, fonts, scripts, and a page that loads or reacts slowly. The three Core Web Vitals give the targets, measured for three quarters of the visits. The largest element paints within 2.5 seconds, the page answers an interaction within 200 milliseconds, and the layout shift stays under 0.1.

## Measure

- Measure the page with Lighthouse or the performance panel of the browser before and after a change, and state both numbers.
- Fix what the measurement names. A change made by guess often moves nothing.

## Images

- Serve an image in the size it is shown, in AVIF or WebP, with `srcset` and `sizes` for several widths.
- Write `width` and `height` on every image, so its space is reserved.
- Load an image below the first screen with `loading="lazy"`. Do not lazy-load the largest image of the first screen, and give it `fetchpriority="high"`.

## Fonts

- The fonts of the system cost nothing. For a font of your own serve a WOFF2 file from the project, with only the characters in use.
- Set `font-display: swap`, and preload the one font of the first screen.

## Scripts and styles

- Ship less script. Before you add a library, check whether the browser already does the job, as with `dialog`, `popover`, `details`, date inputs, and `Intl`.
- Load a script with `defer` or as a module, and load the code of a view only when the view is opened.
- Keep one small stylesheet, without unused rules of a framework.
- Split work that takes more than 50 milliseconds into pieces, so the page can answer input in between.

## Delivery

- Give built files a hash in their name and a long cache time with `Cache-Control: public, max-age=31536000, immutable`, and let the HTML be checked again on each visit.
- Compress text files with Brotli or gzip at the proxy.
