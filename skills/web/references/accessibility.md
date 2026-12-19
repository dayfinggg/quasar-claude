# Accessibility (WCAG 2.2 and WAI-ARIA)

## WCAG 2.2 web-interaction deltas

For the full WCAG 2.2 AA/AAA numeric floor table (contrast `1.4.3`/`1.4.6`/`1.4.11`, resize `1.4.4`, reflow `1.4.10`, text spacing `1.4.12`, focus obscured/appearance `2.4.11`–`2.4.13`, target size `2.5.8`/`2.5.5`, and dragging `2.5.7`), use the `design` skill's `references/accessibility-and-craft.md`. WCAG 2.2 removed obsolete criterion `4.1.1 Parsing`; apply these additional web-interaction criteria on top of the visual floors:

| Criterion | Level | Requirement and implementation rule |
| --- | --- | --- |
| `3.2.6` Consistent Help | A | Repeated help links or contact mechanisms appear in the same relative serialized order across pages |
| `3.3.7` Redundant Entry | A | Auto-populate or allow selecting previously entered session data in multi-step flows unless re-entry is essential |
| `3.3.8` Accessible Authentication (Minimum) | AA | Avoid cognitive function tests (memorized passwords or puzzles without help); never block paste on password or OTP inputs, and support password managers, passkeys, or email magic links |

Always set `<html lang="...">` with the accurate BCP 47 language code so screen readers select the correct voice and hyphenation rules (even though search engines detect page language from body text). Use semantic landmarks (`header`, `nav`, `main`, `footer`), ordered headings (`h1` through `h6`), and native interactive elements (`<button>`, `<a href>`, `<input>`, `<select>`, `<dialog>`) before reaching for ARIA roles because native elements carry built-in keyboard handling and state semantics.

## Keyboard navigation and focus management

Follow WAI-ARIA Authoring Practices for every custom interactive pattern so keyboard users can reach and operate every control predictably. Never use positive `tabindex` values (`tabindex="1"` or higher) because they override natural order and create fragile tab traps. Use `tabindex="0"` only to add a custom interactive element to the natural DOM tab sequence, and `tabindex="-1"` only for programmatic focus targets (such as headings after route transitions or dialog containers). Keep DOM source order aligned with visual reading order instead of reordering interactive elements solely with CSS `order` or floats.

Give each composite widget (tabs, radio groups, menus, listboxes, toolbars, grids, trees) a single Tab stop in the page tab sequence and move focus internally with arrow keys (plus `Home`/`End` where applicable). Choose between the two standard focus-management mechanisms based on DOM structure:

| Technique | How it works | When to prefer |
| --- | --- | --- |
| Roving `tabindex` | Active child has `tabindex="0"`, all others `tabindex="-1"`; arrow handler swaps values and calls `.focus()` | Default choice; browser automatically scrolls the focused item into view |
| `aria-activedescendant` | Container holds DOM focus (`tabindex="0"`) and updates `aria-activedescendant="<child-id>"` | Comboboxes, virtualized lists, or trees where focus stays on an input or container; referenced element must be a DOM descendant or linked via `aria-owns`/`aria-controls`, and your code must style and scroll it into view |

Distinguish DOM focus (`document.activeElement`) from selection (`aria-selected="true"`). In tablists and listboxes, allow selection to follow focus automatically only when activating the item is instantaneous in the DOM; when switching triggers a network request, heavy render, or page navigation, move focus with arrow keys and require `Enter` or `Space` to activate. Use `aria-disabled="true"` (keeping the control focusable while ignoring activation) inside menus, toolbars, tabs, and listboxes when users need to discover unavailable options, and reserve native `disabled` for controls whose absence is obvious from context.

Do not steal initial focus on page load except in dedicated single-purpose tools (such as a standalone search page). Avoid keyboard shortcuts that collide with OS (`Modifier+Tab`, `Modifier+Enter`, `Modifier+Space`, `Modifier+Esc`, `Meta+key`, `Alt+Fn`), assistive technology (`CapsLock+*`, `Insert+*`, `ScrollLock+*`, macOS `Ctrl+Option+*`), or browser navigation keys.

## Modal dialogs and consent banners

Build modal dialogs with native `<dialog>` (`showModal()`) or `role="dialog"` with `aria-modal="true"` and an accessible name via `aria-labelledby` (or `aria-label`). Mark background content inert (`inert` attribute or native `showModal()`), trap `Tab` and `Shift+Tab` inside the modal, close on `Escape`, and provide a visible close button. Move initial focus to the first interactive element inside the dialog, or to a `tabindex="-1"` heading or container when the dialog begins with long or structured text so scrolling does not skip the top. Restore focus to the invoking control when the dialog closes. Avoid `aria-describedby` when dialog content includes multiple paragraphs, lists, or tables because screen readers flatten `aria-describedby` into one unnavigable string.

Apply these rules directly to cookie consent banners and preference modals. A non-modal consent banner should use a named landmark (`role="region"` or `<aside aria-label="...">`) so keyboard users can reach it without trapping focus, never obscure focused controls underneath (`2.4.11`), and restore focus cleanly after dismissal. A consent preference modal must trap focus, support `Escape`, offer `>= 24x24 CSS px` controls (`2.5.8`), and bind click handlers through JavaScript `addEventListener` rather than inline `onclick` attributes so it works under strict CSP.
