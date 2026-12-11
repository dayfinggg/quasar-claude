# Guides, reference, and explanation

Documentation has four kinds, after the Diataxis framework, and a page is one of them. A page that mixes them serves none of its readers, so put the other kind on its own page and link to it.

## Which kind

- A tutorial teaches a newcomer by doing. The reader follows it from start to end and learns how the thing works.
- A how-to guide helps a person who knows the basics to reach one goal, such as "rotate the access keys".
- A reference states facts for a person at work, such as every option of a command or every field of a response.
- An explanation gives the background, which is why the design is this way and what was weighed.

## A tutorial

- Lead to one small result that works, and show after each step what the reader should see.
- Keep to one path, with no choices and no branches.
- Try every step on a clean machine or in a fresh folder, in the order of the page.

## A how-to guide

- Name the goal in the title, in the words a person would search for.
- State what must be in place before the first step.
- Give the steps as a numbered list, one action in each step, with the command and the expected result.
- Give the one safe way. Mention an alternative only where the reader must choose.
- End with how to check that it worked, and how to undo it where that is possible.

## A reference

- Follow the structure of the thing described, one entry for each command, option, function, or field, each in the same form.
- State the type, the default, the allowed values, and the effect, and leave instruction and opinion out.
- Generate a reference from the code where the project has a tool for it, such as the doc comments of the language or an OpenAPI description, and write by hand what a tool cannot know.
- Cover every public item. A reference with gaps cannot be trusted for what it does list.

## An explanation

- Say what problem the design solves, which ways were considered, and why this one was taken.
- State the limits and the costs of the design as plainly as its gains.
