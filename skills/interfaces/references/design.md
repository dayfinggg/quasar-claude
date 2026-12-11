# Visual design

These rules apply to a new page or component whose look is not given by an existing design. Where the project has a design system or a library of components, use it and stop here.

## Start from the task

- Name the one thing a user comes to this screen to do, and make its control the most prominent one. Every other control is quieter.
- Use real content from the start, with real names, real lengths, and real numbers. A layout made for placeholder text breaks on real text.
- Match the density to the use. A tool that people work in all day shows much at once, and a page that is read once has room.

## Hierarchy

- Show what matters more with size, weight, and space, and less often with colour. More boxes, borders, and shadows make every part equally loud.
- Align everything to a few lines, and keep one radius, one border, and one or two shadows across the interface.
- Give the page enough empty space that its groups can be told apart at a glance.

## Colour

- Build the palette from one scale of neutral greys, one accent colour, and the colours for danger, warning, and success.
- Keep the accent for actions and for the current selection, so it keeps its meaning.
- Use the colours of meaning only for that meaning.

## A look of its own

- Choose the type, the colours, and the shapes for this product and its users. Interfaces written by language models tend to look the same, with a purple gradient, a centred card with a large shadow, large rounded corners everywhere, and emoji in place of icons. Use such an element only where this product calls for it.
- Use one set of icons, as inline SVG served by the project, with one line weight. Hide a decorative icon from screen readers with `aria-hidden="true"`.

## Words

- Write labels and messages in plain words and in sentence case, with a verb on every button.
- Keep one word for one thing across the interface.
