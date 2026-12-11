# React

These rules add to `core.md` and `typescript.md` for React components and hooks.

## Components

- Keep a component and a hook pure during render. The same props, state, and context give the same output, and render changes nothing outside.
- Call hooks only at the top level of a component or a custom hook, never inside a condition, a loop, or after an early return.
- Keep a component to one job. Extract a child when a part has its own state or repeats, and extract a custom hook when stateful logic is shared.
- Give each list item a stable `key` from the data. The array index fails as a key when the list can reorder.
- Treat props and state as immutable, and produce a new object or array for every update.

## State

- Store the minimum. A value that can be computed from props or other state is computed during render, and `useMemo` wraps it only when a measurement shows the computation is slow.
- Group state that changes together, and shape it so that contradictory combinations cannot exist, with one status field in place of several booleans.
- Keep state as local as it can be, and lift it to the nearest common parent when two components need it. Reach for context or a store when many distant components read the same value.
- Reset the state of a subtree by giving it a different `key`.

## Effects

- An effect synchronizes the component with something outside React, such as a subscription, a timer, or a browser interface. Code that reacts to a user action belongs in the event handler.
- Do not use an effect to derive state from props or to pass data to a parent.
- List every reactive value that the effect reads in its dependencies, and return a cleanup function for whatever the effect starts.
- When an effect fetches data, ignore or abort a reply that arrives after the inputs have changed. Prefer the data layer of the framework or the project's query library to a hand-written fetch in an effect.

## Rendering and access

- Render user content as text. `dangerouslySetInnerHTML` needs sanitized input.
- Use the semantic element, as in `button` for an action and `a` for navigation, label every form control, and keep everything reachable by keyboard.
- With server components, fetch data on the server, keep secrets there, and mark as client only the components that need state, effects, or browser interfaces.
- Add `memo`, `useCallback`, and `useMemo` after a profile shows a slow render.

## Tools

Use what the project has configured. The usual set adds the React hooks lint rules to ESLint, and tests components through what the user sees with React Testing Library.
