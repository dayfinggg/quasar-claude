---
name: building-interfaces
description: Holds the rules for building a user interface for the web. Use before the first markup of every task that creates or changes a page, a form, a component, a layout, or styles, in plain HTML and CSS or in any framework, also for one small page, because a page that looks right can still fail with a keyboard, a phone, a slow network, or a wrong input.
---

# Building interfaces

The rules of this skill live in the files under `references/`, and this file only says which of them to read. An interface is done when a person can finish the task on it with a mouse, a keyboard, a screen reader, and a phone. At each moment the person can see what the page is doing. Everything is served by the project itself, so load no script, font, or style from another host unless the user names one.

## Steps

1. Look at the interface that exists before you add to it, which means its components, its styles, its design tokens, and its library of components. New work uses them first.
2. Read `references/structure.md` in full before the first markup.
3. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/forms.md` for every input, form, sign-in, or search field
   - `references/accessibility.md` for a control that is more than a link, a button, or a plain input, such as a dialog, a menu, tabs, or a custom widget, and for colour and motion
   - `references/layout.md` for the layout of a page, responsive behaviour, type, spacing, and themes
   - `references/states.md` for a view that loads data, an action that takes time, and empty and failed results
   - `references/design.md` for a new page or component whose look is not given by an existing design
   - `references/performance.md` for images, fonts, scripts, and a page that loads or reacts slowly
4. Build the interface by the rules you read.
5. Check it in a browser when one is at hand. Go through it with the keyboard alone, at a width of 320 pixels, at 200 percent zoom, and in the dark theme, and submit each form empty and with wrong input. When no browser is at hand, say in the report that the page was not opened.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
