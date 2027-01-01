# Offstage

A terminal-first layout for the Herdr desktop app. The terminal fills the window, and everything else stays hidden until it's
called.

## Language

### The window

**Offstage**:
The layout itself. Only a name, never a description of something put away.

**Strip**:
The thin row above the terminal, always there, that holds the tabs and the panel buttons.
_Avoid_: Line, top bar, tab bar

**Line**:
A 1px rule that separates or outlines parts of the window.
_Avoid_: Border, divider

**Sidebar**:
The column left of the terminal that lists spaces and agents.
_Avoid_: Left panel, panel

**Panel**:
The column right of the terminal that shows one view at a time.
_Avoid_: Right panel, side panel, drawer, pane

**View**:
What the panel shows: Files, Changes or the browser view.
_Avoid_: Pane, tab

**Hidden**:
Said of the sidebar or the panel when it is put away. What it holds keeps its state.
_Avoid_: Offstage, closed

**Focus mode**:
The window with the sidebar and the panel hidden, leaving only the strip and the shown tab. A name for that state, not a setting.
_Avoid_: At rest, focused (alone)

### The browser

**Browser**:
The web browser a space owns, shared by the space's tabs and agents. It keeps running while its view is hidden.

**Browser view**:
The browser's place in the panel.
_Avoid_: Browser panel, browser pane

**Webpage**:
One page open in a browser. An agent works on webpages of its own.
_Avoid_: Browser tab, tab, page (alone)

**System browser**:
The browser the person uses outside Herdr.
_Avoid_: Usual browser, external browser

**terminal-browser**:
The program that browsers run on. Always written in full.

### Agents

**Working**:
An agent that is busy with its task.

**Blocked**:
An agent that can't continue until the person responds. "Needs you" is only its label on screen.
_Avoid_: Waiting, needs attention

**Done**:
An agent that finished while the person wasn't looking. It becomes idle once they look.
_Avoid_: Finished, completed

**Idle**:
An agent with nothing to do and nothing new to show.

### From Herdr

**Space**:
A named set of tabs for one piece of work, on one machine.
_Avoid_: Workspace, project

**Tab**:
A Herdr tab: one or more panes in a space. Never a webpage.

**Pane**:
One division of a tab, usually a terminal. Never part of the panel.
_Avoid_: Split, panel

**Focused pane**:
The pane that has the keyboard. Says nothing about focus mode.

**Machine**:
A computer that spaces run on, this one or another.
_Avoid_: Host, remote
