# The brief

The brief is the whole world of the agent. It does not see this conversation, the user's words, the files you read, or the choices already made. A short or vague brief is the most common reason a delegated task fails, and an agent that lacks a fact fills the gap with a guess and reports success.

## What every brief holds

- The goal, and what the result is for. An agent that knows the purpose makes the small choices the way you would.
- The context it lacks. Give the facts you already found, what you ruled out, the decisions that are fixed, and the names, paths, and versions it needs. Choose them for this task. A dump of the whole conversation helps less than a few chosen facts, and no context at all is worse still.
- The exact target. Name the files, the folder, the branch, the server, or the function. An unnamed target is where agents most often act on the wrong thing or on too much.
- The limits. Say what it may change and what it must leave alone, and whether it may write at all. Pass on each condition of the user in the user's own words, since a paraphrase loses the detail that mattered.
- What done means. Give a check that can be run or seen, such as a command and the output it should print.
- What to send back, and in which form. Ask for the result first, then the evidence for it, such as file and line or the output of a command, then what was not done and what is uncertain. Ask for a long result as a file and for its path.
- How far to go. Say whether a quick look or a full sweep is wanted, and when to stop and report. Tell the agent to report back when something is unclear, since an agent left alone with a gap guesses.

## How to write it

- Write the whole brief at once. A task that reaches the agent in pieces over several messages is done worse than the same task given in one piece.
- Give one task to one agent. Two goals in one brief get one of them done.
- Write full sentences in plain words, with the reason beside a rule. Leave out capital letters for emphasis and repeated warnings.
- Say what you want and not only what you fear, since a list of bans does not tell the agent what to do.
- Leave out what the agent gets anyway. It loads the project's instruction files and skills by itself, so do not copy them into the brief.
- Point to material by its path. A specification, a diff, or notes go to the agent as files to read, and the history of this session does not go into the brief at all.
- For a review or a second opinion, give the material and the question, and keep your own conclusion out. An agent that is handed a conclusion tends to confirm it.
- Give a reviewer the exact change to read, such as one diff, and the fixed requirements of the project. Do not tell a reviewer what to pass over.
- Let the length follow the task. A lookup needs a few sentences, and a change in unfamiliar code needs several paragraphs.

## Before you send it

- Read the brief as a capable engineer who has never seen this conversation. Ask whether that person could do the right thing from this text alone, and add what they would have to ask.
- Check that every name in it exists, which means each path, command, and branch.
- Check that the brief does not ask for more than the user asked of you.
