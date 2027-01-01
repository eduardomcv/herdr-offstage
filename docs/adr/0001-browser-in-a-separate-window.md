# The browser is a separate window kept over the panel

terminal-browser draws in a terminal, and in Herdr only a layout block or a window can show one. We put it in a frameless Herdr
window, kept exactly over the browser view, because Herdr deletes a layout's `terminal` block from the layout's file when its
terminal ends: quitting the browser would change the layout for good.

## Consequences

- The window's place is worked out from the right and bottom edges of Herdr's window, so the panel has to stay there.
- A mod can't resize a window. It closes while the panel's edge is dragged, and reopens after.
- A mod can't give a window the keyboard, so the webpage needs a click before typing.
