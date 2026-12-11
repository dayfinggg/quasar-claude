# Access by keyboard and screen reader

These rules follow WCAG 2.2 at level AA and the ARIA Authoring Practices Guide of the W3C.

## Keyboard and focus

- Everything that works with a mouse works with the keyboard, with Tab and Shift+Tab to move, Enter and Space to act, the arrow keys inside a widget, and Escape to close.
- Keep the order of focus the same as the order on the screen. Use `tabindex="0"` to add an element to the order and `tabindex="-1"` for focus set by script, and no positive value.
- Keep the focus visible. Style it with `:focus-visible`, and do not remove the outline without a replacement that stands out as well.
- Keep the focused element from hiding under a fixed header, with `scroll-padding` on the page.
- Focus can always leave a part of the page with the keyboard.

## Seeing and pointing

- Text has a contrast of at least 4.5 to 1 against its background, and large text of at least 3 to 1. The edge of a control and the focus mark have at least 3 to 1. Work the ratio out from the two colours, in each theme.
- Do not carry meaning by colour alone. Add text or an icon.
- A target for a pointer is at least 24 by 24 CSS pixels, and 44 by 44 where it is used by touch.
- The page works at 200 percent zoom and at a width of 320 CSS pixels with no sideways scrolling. Size text in `rem`, and give no fixed height to a box of text.
- Honour `prefers-reduced-motion` by removing movement that is not needed. Nothing flashes more than three times in a second.

## Names and changes

- Every control has an accessible name that contains its visible text.
- Announce a change that happens without a move of focus through a live region, which is `role="status"` for news and `role="alert"` for an error.
- When a view changes without a page load, move the focus to its heading or its main region.

## Widgets

- Build a modal dialog with the `dialog` element and `showModal()`. The browser then keeps the focus inside, closes on Escape, and makes the rest of the page inert. Name the dialog by its heading, and return the focus to the control that opened it.
- Use the `popover` attribute for a panel that opens over the page and is not modal.
- A control that shows and hides a region is a `button` with `aria-expanded`, and with `aria-controls` that points to the region.
- Tabs, a menu, a combobox, and a tree each have a pattern in the ARIA Authoring Practices Guide with its roles and keys. Follow that pattern in full, or use a tested library of unstyled components that the project has or accepts, such as React Aria or Radix.
- What appears on hover also appears on focus, stays while the pointer is on it, and closes with Escape.

## Check

- Go through the page with the keyboard alone and finish the main task.
- Run an automated check such as axe or Lighthouse where one is installed. It finds a part of the faults, so the pass with the keyboard stays.
