# Forms

These rules apply to every input and form.

## The form

- Wrap the fields in a `form` with a `method` and an `action`. A form without a method sends its fields in the address, where a password ends up in the history and in logs, so a form with a secret or a change uses `method="post"`.
- Let the form work through the plain submit of the browser, and add script on top of it where the project uses script.
- Give every field a `name`, and end the form with a `button` of `type="submit"` whose text says what happens, such as "Save changes".
- Ask only for what the task needs.

## Labels and hints

- Give every field a visible `label` tied to it with `for`. A placeholder is not a label, because it goes away at the first key.
- Group radio buttons and related checkboxes in a `fieldset` with a `legend`.
- Put a hint about the expected value under the label, before the field is used, and tie it to the field with `aria-describedby`.
- Mark the fields that are optional with the word "optional" in the label when most fields are required.

## Types and autofill

- Set the `type` that fits, such as `email`, `tel`, `url`, `password`, `date`, and `search`. Use `number` only for an amount, and `inputmode="numeric"` for a code or a card number.
- Set `autocomplete` on every field of personal data, with tokens such as `name`, `email`, `tel`, `street-address`, `new-password`, `current-password`, and `one-time-code`, so the browser and a password manager can fill it.
- Allow paste into every field, the password included.
- State the rules of a value, such as the smallest length, as attributes like `required`, `minlength`, and `maxlength`. The server checks every value again, since a client check can be bypassed.

## Errors

- Check a field when the user leaves it or submits the form. A check on every key marks the value wrong before it is typed.
- Show the message as text beside the field, and say what is wrong and how to put it right.
- Tie the message to the field with `aria-describedby`, and set `aria-invalid="true"` on the field. Colour alone does not reach everyone.
- After a failed submit keep every value the user typed, and move the focus to the first wrong field or to a summary of the errors that links to each field.
- Show a message that comes later, such as an answer of the server, in an element with `role="alert"`.

## Submitting

- While the request runs, show that it runs and block a second submit. Do not keep the button disabled before that, since a disabled button says nothing about what is missing.
- After a success say what happened, or move to the page that shows it.
- Set the font size of the fields to at least 16 pixels, because a phone browser zooms into a smaller field.
