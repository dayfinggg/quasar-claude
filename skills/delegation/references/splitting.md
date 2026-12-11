# Whether to delegate and how to split

An agent costs a full session of its own, and it returns a summary in which detail is lost. Several agents use several times the tokens of one, and their benefit shows only where the work really divides.

## When an agent pays off

- Pieces of work that do not depend on each other, so they can run at the same time.
- A search or an exploration whose output would fill your context, where you need only the conclusion.
- Work that is larger than one context.
- A check by fresh eyes, such as a review of a finished change, where your own view is anchored on what you wrote.
- A side task the user asks for while the main work goes on.

## When to do it yourself

- A lookup or a handful of tool calls. The brief and the wait cost more than the work.
- Steps where each one needs the result of the one before. A chain of agents is slower and worse here than one agent.
- Work that needs most of what this conversation holds. The brief cannot carry it all.
- A task you cannot yet describe clearly. Find out more first, since an unclear task makes an unclear brief.
- Do not delegate because a tool for it exists. When the user asks for a subagent, use one.
- Do not add an agent whose only job is to pass a task on or to rephrase a result. Each such layer costs tokens and loses detail.

## Dividing the work

- Decide the shared parts yourself before you split. Fix the names, the interfaces, and the data shapes that the pieces must agree on, and put them into every brief. Agents that each decide these alone decide them differently.
- Run reading in parallel and writing with care. Agents that only read, search, or review can work side by side.
- Give each writing agent files that no other agent touches, and say so in each brief. Where two pieces need the same file, run them one after the other, or give each agent its own checkout or branch. Telling agents about each other does not prevent the clash.
- Make each piece a unit with one clear result, such as a function, a test file, or a report. A piece too small costs more to hand over than to do, and a piece too large runs long without a look from you.
- Start as few agents as the work has independent pieces. Two to five serve most tasks, and more of them add cost and coordination faster than speed.
- Keep the plan, the hard decisions, and the final check with yourself. A weak plan cannot be repaired by good workers.
