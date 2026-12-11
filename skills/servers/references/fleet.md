# The same change in several places

These rules apply to one change that goes to several servers, sites, or copies of a project. The places are meant to be alike, and in practice each has drifted in its own way.

## Take stock first

- Before any change, read the state of every place with one read-only pass. Print the lines or the versions that the change concerns, each under the name of its place.
- Compare the places. Where one differs from the rest, in a value, a version, a layout, or a note left by a person, treat it as its own case.
- A place that carries a local value or a warning is changed only after the user has seen the difference, unless the task named that very place and that very value. Change the others, leave this one, and name it first in the report.

## Roll out in steps

- Apply the change to one place, check it there with a real request, and only then go on to the rest.
- Write the change as one script that takes the place as its argument, and run the same script everywhere. A step typed by hand differs from place to place.
- Make the script safe to run twice. It checks whether the change is already there, and it changes nothing in that case.
- Make the change match the exact old value, and check after the run that it did match. A replacement that finds nothing reports no error, so the place stays as it was while the run looks complete.
- Stop at the first place that fails, and do not go on with the others until the reason is known.
- Keep a copy of the old state in each place.

## Report

- List every place with its result, which is changed, already as asked, left as it was with the reason, or failed.
- Count them. Say how many places there were and how many were changed, so a place that was missed stands out.
- Do not report the rollout as done while one place is open.
