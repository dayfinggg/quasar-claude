---
name: delegation
description: Holds the rules for handing work to other agents and for leading several of them. Use before you start a subagent, an agent team, a background agent, a workflow, or a task for another model, provider, or account, and before you write a prompt for any other agent, also for one small task, because the agent sees nothing but its brief, so the result is only as good as that brief and the check you make of what comes back.
---

# Delegation

The rules of this skill live in the files under `references/`, and this file only says which of them to read. An agent you start knows nothing of this conversation. It has the brief you write and the files it can open, and it sends back a summary that you cannot watch being made. So the work stands on two things, which are a brief that a capable stranger could act on, and your own check of the result before you use it or report it. You stay responsible for the outcome.

## Steps

1. Read `references/brief.md` in full before you write the first brief.
2. Check the task against every line below, and read the file of each line that fits, in full, before that part.
   - `references/splitting.md` when you decide whether to delegate at all, how many agents to start, and how to divide the work between them
   - `references/agents.md` when the host offers a choice of agent types, models, effort levels, providers, accounts, tools, or isolated checkouts
   - `references/leading.md` when an agent runs in the background or for long, when several run at once, and when a result comes back
3. Learn what the host offers before you choose, which means its tools for starting agents and the agent types, models, and accounts they list.
4. Write each brief by the rules you read, and start the agents that do not depend on each other together.
5. When a result comes back, check it against the files and by running the check yourself, before you build on it or report it.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together.
