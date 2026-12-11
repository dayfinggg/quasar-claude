# States and feedback

These rules apply to a view that loads data and to an action that takes time. A user sees one state at a time, so each state is designed, and the loaded one is only one of them.

## States of a view

- Give every view that loads data its loading state, its empty state, its error state, and its loaded state.
- The loading state keeps the shape of the content, so nothing jumps when the data arrives.
- The empty state says that there is nothing yet and offers the next step.
- The error state says in plain words what failed and offers a retry. It shows no code and no stack trace.
- Check the loaded state with real extremes, which are no item, one item, very many items, a very long name, and a missing image.

## Feedback on an action

- Answer every action at once with a visible change, such as a pressed state or a progress mark.
- While an action runs, show that it runs and block a second start of it.
- Confirm the result in words, near the place where the user acted.
- Offer an undo after a destructive action where that is possible, and ask for confirmation where it is not.
- When an action fails, keep what the user entered and say how to try again.
- Style every state of a control, which are rest, hover, focus, pressed, disabled, and busy.

## The address holds the state

- Keep the state of a view that a user would share or come back to in the address, such as the filter, the sort, the page, and the open tab. The back button and a reload then return to the same view.
- Give every view its own address, and move between views with real links.

## Slow and long

- Set a time limit on every request, and show a message with a retry when it passes.
- Show progress for a long operation, and let the user leave the page while it runs.
- Show a long list in pages or render only the rows on screen, and keep the scroll position when the user comes back.

## Text and numbers

- Leave room for a text to grow by a third in another language, and put no text into an image.
- Format dates, numbers, and money with the `Intl` functions of the browser for the locale of the user.
