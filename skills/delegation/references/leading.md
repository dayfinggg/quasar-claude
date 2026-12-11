# Leading agents and checking their work

## While they run

- Start the agents that do not depend on each other in one message, so they run together.
- Do not do the delegated task yourself in the meantime. Work on a part that does not overlap, or wait.
- Wait for the notice that an agent has finished. Asking again and again costs tokens and tells you nothing new.
- Look at a long-running agent at natural points. When it has taken a wrong turn, stop it early, and start again with a corrected brief. An hour of work in the wrong direction is not saved by a late hint.
- Send a correction to the same agent, which still holds its context, and state the whole correction in one message.
- Stop an agent whose result is no longer needed.

## A report is a claim

- An agent that failed often reports success in a confident tone, and another model that reads the report is fooled by the tone. Take the report as a pointer to what to check.
- Check the result against the world. Read the diff, run the tests or the command yourself, and open the files and lines the report cites.
- Check what the agent was not asked to touch. Look at the list of changed files for changes outside its task, and see that no test was removed, skipped, or weakened to get a pass.
- Check the thing that was asked for, and not only its check. An agent can satisfy a test while the feature itself is missing or sits in the wrong place.
- Do not hand the output of one agent to the next one unchecked. An error that passes through several agents grows at each step.
- When two agents disagree, find out which is right from the files. Do not average their answers.

## Bringing results together

- Take the results in one at a time, and run the project's tests after each.
- Resolve what the pieces decided differently yourself, and do not ask the agents to negotiate.
- Remove the checkouts, branches, and temporary files of agents that are done.

## When an agent fails

- Read your brief first. Most failures of delegated work come from the task as it was given, such as a missing fact, an unclear target, or no stated check.
- Correct the brief and start a fresh agent. After a second failure do the task yourself, or change the approach.
- Limit the rounds of review and repair to three. A loop that has not converged by then needs another plan.
- Do not accept a partial result as done because the agent called it done.

## Work that outlasts a session

- Work that must go on in another session needs its state outside the conversation. Commit each finished piece, and keep the plan and the open items where the project or the user keeps such notes. Write a new file for them only when the work cannot be continued without one.
- After the conversation was compacted, read that state and the Git log before you start another agent. A lead that trusts its memory there starts finished work again.
- Write a handover for the next agent that holds the goal, the state, the open questions, and the next step.

## Your report

- You answer for the result, so report it in your own words. Say what you checked yourself and what rests on an agent's word alone.
