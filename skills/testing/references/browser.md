# Tests through a browser

These rules apply to tests of a page or a component through what the user sees, with Playwright or Testing Library.

## Finding elements

- Find an element the way a user does, by its role and its accessible name, as in `getByRole('button', { name: 'Save' })`, then by its label, then by its text.
- Use a test identifier only where no role, label, or text fits. A CSS class or a path through the markup breaks with every restyling.
- When an element cannot be found by role and name, the page has an accessibility fault. Fix the page.

## Waiting

- Use the assertions that wait, such as `await expect(locator).toBeVisible()` in Playwright and `findBy` queries in Testing Library. They retry until the condition holds or the time runs out.
- Do not wait for a fixed time, as with `waitForTimeout`. It is slow when the page is fast and fails when the page is slow.

## What to check

- Check what the user can see or do after an action, such as a message, a new row, or a changed address. Do not check the inner state of a component or a snapshot of a whole tree.
- Act as a user does, with `user-event` in Testing Library in place of `fireEvent`.
- Keep the tests that drive the whole application few, on the main journeys such as sign-in and the main purchase or save.

## Isolation

- Each test starts from a clean browser context and creates its own data.
- Run against the application started locally with seeded data. Stand in for a third-party service with a routed answer, and leave your own backend real.
- Record a trace on the first retry of a failed test, so the failure can be read afterwards.

## Accessibility

- Add an automated accessibility scan to the tests of the main pages, such as `@axe-core/playwright`. It finds a part of the faults, so it does not replace a pass with the keyboard.
