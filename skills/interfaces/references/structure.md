# Structure

These rules hold for every page and component. The markup says what each part is, and browsers, screen readers, and search engines act on that.

## The document

- Start a page with `<!doctype html>`, the language in `<html lang>`, the character set, a `<title>` that names the page, and `<meta name="viewport" content="width=device-width, initial-scale=1">`. Do not switch off zoom.
- Mark the regions with `header`, `nav`, `main`, and `footer`, with one `main` on a page.
- Give the page one `h1`, and order the headings below it without a skipped level. Choose a heading for its level and style it with CSS.
- Mark a list as a list and tabular data as a `table` with `th` cells.

## The right element

- Use `button` for an action and `a` with an `href` for a move to another address. A `div` with a click handler cannot be reached with the keyboard and has no role.
- Give a `button` outside a form `type="button"`, since the default type submits.
- Use the native control before a custom one, which covers `input`, `select`, `textarea`, `details`, and `dialog`. The browser gives it focus, keys, and a role.
- Add an ARIA attribute only where no native element does the job, and do not change the meaning of a native element with a role. A wrong ARIA attribute is worse than none.

## Names and text

- Give every image an `alt` text that says what the image is for, and an empty `alt` when it is decoration.
- Give a button that shows only an icon a name with `aria-label`.
- Write a link text that says where the link goes, so it makes sense read alone.
- Write the text of the interface in the language of its users, in plain words, with the same word for the same thing on every page.

## Assets and code

- Serve scripts, styles, fonts, and images from the project itself. A file from another host can change or vanish, and it tells that host about every visitor.
- Put styles and scripts where the project keeps them, which is in files of their own or inside the `style` and `script` elements of a page that is one file. Load a script file with `defer` or as a module. Write no handler into an attribute such as `onclick`, and no styles into a `style` attribute.
- Put text from a user into the page as text, through the escaping of the framework or `textContent`.
