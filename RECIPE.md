# Offstage

A terminal-first window. In focus mode there is only the terminal and a 30px strip above it: a sidebar button, the space's name,
the tabs, and buttons for the browser, Files and Changes. Splits are separated by a 1px line, with no headers or frames, and the
panes you aren't using fade. The sidebar and the panel slide the terminal aside only when
called, each with one key: `cmd-b` for spaces and agents, `cmd-e` for files, `cmd-g` for changes.

![Offstage in focus mode](preview.png)

With the sidebar and Changes open:

![Offstage open](open.png)

With the browser open, if terminal-browser is installed:

![Offstage with the browser view](browser.png)

In focus mode on Linux:

![Offstage in focus mode on Linux](preview-linux.png)

With the sidebar and Changes open on Windows:

![Offstage open on Windows 11](open-windows.png)

## What you see

Left to right, three full-height columns. The first and last start hidden.

- **Sidebar**, 268px (200 to 480). A 30px top row holds the macOS window buttons and the sidebar button. Below: a "Search
  or run" row that opens the palette (not in fullscreen), Spaces, Agents, and a 32px footer with the machine switcher
  and Settings. Spaces are 30px rows with an 18px colored square and letter (or a color dot, a layout option), and show
  their repo, branch and ahead/behind only when the name doesn't already say so. Worktree spaces nest under their repo's.
- **Space**: the strip, then the shown tab's terminals. Terminal padding is 14px at the sides and 4px above and below.
- **Panel**, 760px (280 to 1400). A 30px header with the view's name, its details and the view buttons, then
  Files, Changes or the browser. The details are the repo's name for Files, the number of files and lines and the repo's
  name for Changes, and the space's name for the browser. A 1px line runs along the header's bottom edge. In Files and Changes,
  from 560px wide the list sits beside the content, 260px wide and draggable; narrower, it stacks above.

Every line you can drag is 1px in the `border` color and turns accent under the pointer: the edges of the sidebar and the
panel, the one between Spaces and Agents, and the one between the panel's list and its content.

In the strip:

- A 1px line in the `border` color runs along its bottom edge while the shown tab is split or the panel is open, level with
  the panel header's, so the lines between panes end on it. A lone or zoomed pane with the panel closed has none. It is
  drawn inside the strip, so the terminal doesn't resize.
- Tabs are 24px high with 6px corners, 13px text, labels up to 200px. Each has a 16px slot for its program's icon or its
  agent's status, and a slot at the end for the pane count, which becomes the close button on hover.
- A lone tab isn't drawn, unless one of its panes is zoomed. Tabs that don't fit fade at the edge, with a count
  (`2 ›`) that lists them.
- The space's name shows, in the accent color, when there are several spaces and the sidebar is closed.
- The panel buttons sit at the right end, in the same place whether the panel is open or closed.
- On Linux and Windows, minimize, maximize and close follow them, always in the window's top right corner.

On Linux a faint 1px line outlines the window, except when it is maximized or fullscreen. It ignores zoom, as system
borders do. macOS and Windows draw their own.

Colors are Catppuccin Mocha (`#1e1e2e`, accent `#cba6f7`) in dark mode and Latte (`#eff1f5`, accent `#8839ef`) in light
mode. That is only the default: the mods read theme colors by name, so the theme picker, or removing the layout's `theme`
to follow `settings.json`, recolors everything but syntax colors (see Watch out) and the fixed space mark colors. All
chrome sits on the terminal's own background. Fonts and sizes are the person's.

## How it behaves

| Status | In a tab | In the agents list |
|---|---|---|
| working | spinner, turning every 900ms, `working` color | the same spinner |
| blocked | `!` on a tinted square, `blocked` color | "Needs you" section on top, `!` |
| done | 7px dot, `done` color | the same dot |
| idle | the program's icon | hollow dot, in a section folded by default |

The keys are part of the layout: without them, everything hidden needs the mouse. They are in `keys.json` for
macOS, shown here, and in `keys.linux.json` for Linux and Windows, under `layout:offstage`, so they apply only while the
layout is shown:

| Key | Action | What it does |
|---|---|---|
| `cmd-b` | `layout.toggle:sidebar` | shows or hides spaces and agents |
| `cmd-e` | `offstage-strip.files` | opens Files, switches to it, or closes the panel if it is already shown |
| `cmd-g` | `offstage-strip.changes` | the same for Changes |
| `cmd-shift-b` | `offstage-strip.browser` | the same for the browser, starting one if the space has none |
| `cmd-shift-e` | `offstage-strip.system-browser` | opens the browser's webpage in the system browser |
| `cmd-alt-b` | `layout.toggle:panel` | shows or hides the panel on its last view |
| `cmd-shift-n` | `mod.open:offstage-worktree` | opens the new worktree dialog |

- While the sidebar is hidden, its button gets a dot in the `blocked` color if an agent outside the shown tab is blocked;
  the tooltip counts them. The macOS Dock badge shows the number of blocked agents.
- The Changes button gets an accent dot when the focused pane's repo has uncommitted changes. It checks at most every 3s,
  less often in slow repos, and only while the window is active.
- **Tabs:** click selects, double-click renames, drag reorders, middle-click closes, right-click opens Herdr's tab menu.
  The wheel scrolls them.
- **Space name:** click opens Herdr's space picker, right-click the space menu.
- **Spaces:** click selects, drag reorders within a machine, right-click or the row's kebab opens the menu (rename,
  worktrees, color, close).
- **Agents:** click focuses. Hover shows a pin. The clock button sorts by priority or by space.
- **Panel buttons:** the lit one closes the panel; the others switch view.
- **Browser** (optional, needs terminal-browser): the globe button is a panel button like the other two. Each space has its
  own browser, shared by its tabs, so unlike Files and Changes it doesn't follow the focused pane. It keeps running while the
  panel is closed or shows something else, and is ended within 5s of its space closing. Opening the panel with the button or
  key starts one if the space has none. Switching to a space without one, or quitting the browser, leaves "No browser in this
  space" and a button to open it. The globe shows only if `terminal-browser` is installed and the space is on this computer.
- Agents run `mods/offstage-browser/open.sh [url]`, which opens a webpage in the browser of the space they run in, starting it
  if needed, shows the panel if that space is in view, and prints `--browser <id> --tab <id>`. A sub-agent gets its parent's space.
  It never changes the space or tab the person is looking at. They drive their webpage with `action.sh` and those options.
- Cmd-clicking a `localhost`, `*.localhost`, `127.0.0.1`, `0.0.0.0` or `[::1]` link opens it in the space's browser, beside
  any webpages already open there. Other links go to the system browser, and so do these when the layout option `local_links`
  is `system`. Herdr doesn't pass the held modifiers to a link handler, so there is no second click for it.
- Opening the browser's webpage in the system browser takes only web addresses and HTML files, because the webpage sets the
  address and the opener would launch anything.
- **Files:** the tree starts at the root of the focused pane's repo, opened down to its folder. The filter searches what
  git doesn't ignore. Edit opens `$VISUAL` or `$EDITOR` in a new tab. With neither set, the preview becomes Herdr's
  `Editor`, with Save (also `⌘S` / `Ctrl+S`) and Discard, or Close when nothing changed. On another machine it asks for
  the variable instead. Unsaved changes keep other files from opening. Cmd-click shows the file in Finder.
- **Changes:** files beside their diff, and a commit box that stages everything. "View file" and "View diff" jump
  between the views.
- Cmd-clicking a path of a local text file in a terminal opens it in Files, at its line.
- Notifications stack at the top right, under the strip: 8s for errors, 5s for the rest unless they set their own time.
- The strip and the panel's header drag the window by their empty parts.

## Built from

```
root (column, titlebar none, traffic_lights [14, 10])
├─ edge-top (1px)                         offstage-edge
├─ middle (row): edge-left (1px), columns, edge-right (1px)
└─ edge-bottom (1px)                      offstage-edge

columns (row, 1px divider: border, accent on hover)
├─ sidebar (column, hidden)
│  ├─ sidebar-top (30px, window_drag)     offstage-strip {part: "sidebar"}
│  ├─ sidebar-body (column)
│  │  ├─ spaces                           offstage-sidebar {part: "spaces"}
│  │  └─ agents                           offstage-sidebar {part: "agents"}
│  └─ sidebar-footer (32px)               offstage-sidebar {part: "foot"}
├─ space (column)
│  ├─ strip (row, 30px, window_drag)
│  │  ├─ tabs                             offstage-strip {part: "tabs"}
│  │  └─ badge (1px)                      offstage-badge
│  └─ main                                {tab: "active"}, gap 1, veil 0.45, no lone frame
└─ panel (column, hidden)
   ├─ panel-top (30px, window_drag)       offstage-strip {part: "panel"}
   └─ panel-body (stack)                  files: offstage-files, changes: offstage-changes,
                                          browser: offstage-browser
```

`main` has the `border` color behind its panes, so the 1px gap is the line between splits.

| Mod | Role | Started from |
|---|---|---|
| `offstage-strip` | strip, sidebar top and panel header; takes the commands `files`, `changes`, `browser` and `system-browser`; `browser.js` starts, places and ends the browsers, `link.js` opens local links | original |
| `offstage-browser` | the browser's place in the panel, with the texts for when there is none or it is resizing; `open.sh` and `action.sh` are for agents, `lock.sh` is theirs | original |
| `offstage-edge` | one side of the window's outline on Linux; empty on macOS and Windows | original |
| `offstage-badge` | keeps the Dock badge current; draws only the last pixel of the strip's line | original |
| `offstage-sidebar` | spaces, agents, footer; its menus with `{menu: "space", space}` or `{menu: "machines"}` | `sheet-side` |
| `offstage-files` | tree and preview; `link.js` opens terminal links | `files` |
| `offstage-changes` | changed files, diff, commit | `changes` |
| `offstage-tabs` | popup of the tabs out of view, `{hidden: [ids]}` | `sheet-tabs` |
| `offstage-toast` | notifications, the layout's `toast` | `toast` |
| `offstage-worktree` | new, open and remove worktree dialogs, `{space, action}`; without props, new for the active space | `worktree` |

- **Shipped mods it opens or takes icons from:** `menu`, `picker`, `agents` (its sort menu), `machine-add`,
  `workspace-chrome`, `pane`, `files`, `tabs` (the window buttons' icons).
- **Shared state:** `changes.summary` and `files.root` feed the panel's header, `changes.dirty` the dot. `browser.installed`
  shows the browser button, and `browser.size` is the room its window gets. `strip.height` is where notifications start,
  `strip.line` whether the strip has its line. `files.open` (`{on, file, line?}`) and `changes.open` (`{on, file}`) ask a
  view for an absolute path; the view clears them. If another mod sets `prefix.open` to true, tabs show their numbers.
- **Programs:** `git`, `sh` (PowerShell lists folders on Windows without WSL mode), `hc` and `open` (macOS), and `herdr-app`
  in `open.sh`; `bat` for syntax colors; the program in `$VISUAL` or `$EDITOR` for Edit, if set; `terminal-browser` and `ps`
  for the browser, and `open` or `xdg-open` for its webpage. Nothing installs them. When adding the layout, check for `bat` and
  offer to install it.
- **Offer `terminal-browser` as an optional extra**, and install it only if the person says yes: it's a large app, it shares
  their sign-ins with agents, and its first command installs agent skills and edits editor settings. The README's Browser
  section has the commands, and the lines for their agents' instructions. Look for it with `command -v`, never by running it. Everything else works without it.
- **Files outside `mods/` and `layouts/offstage.json`:** `keys.json` on macOS or `keys.linux.json` on Linux and Windows,
  to merge into the person's `keys.json`, asking before replacing a key they changed. `themes/catppuccin-mocha.json` and `themes/catppuccin-latte.json`,
  named by the layout's `theme`, and `layouts/offstage.svg`, its picture in Settings. Copy these too.

On Linux and Windows, Herdr's own `ctrl-shift-b` toggles the sidebar. `keys.linux.json` has `ctrl-shift-e` for files,
`ctrl-shift-g` for changes, `ctrl-shift-d` for the browser and `ctrl-shift-y` for its webpage. Ask which free keys to use for
the other two. `ctrl-shift-e` is Herdr's split down, so always bind `ctrl-shift-s` to `pane.split:down` with it. Don't use
`ctrl-alt` keys: on Windows that is AltGr, and where it types a character, as `ctrl-alt-e` does on many European keyboards, a
focused terminal gets the character and the key does nothing.

## Watch out

- Renaming a mod means changing more than the layout: mods open each other by name and use their own `mods/<name>/` paths.
  `link_handlers`, `toast` and the keys name mods too.
- Keep the ids `sidebar`, `panel`, `panel-body`, `files`, `changes`, `browser`, `strip`, `edge-top`, `edge-right` and
  `edge-bottom`: the mods and keys use them.
- The strip has 9px of right padding, not 10, because the 1px badge block follows it. Otherwise the panel buttons shift
  when the panel opens.
- macOS doesn't zoom its window buttons. Below 113% zoom `offstage-strip` makes the strip, the sidebar's top row and the
  panel's header taller than 30px (34px at 100%), so the buttons stay centered. In fullscreen they stay 30px.
- `h_resizable` measures in window px, not zoomed ones: `offstage-files` and `offstage-changes` convert the list's width.
- Herdr tells mods how many panes a tab has, not how they're arranged, so splits above each other get the strip's line too.
- Hidden mods don't start until first shown, so `offstage-strip` runs its own `git status` for the dot rather than asking
  `offstage-changes`.
- Herdr puts each notification at the bottom right. Each copy of `offstage-toast` hands its content to one window at the
  top right and closes.
- Without `bat`, or where it is named `batcat` (Debian, Ubuntu), files and diffs show in plain text and nothing says why.
- `bat`'s themes are fixed to Catppuccin Mocha and Latte. With another theme, change the names in `offstage-files`
  and `offstage-changes`, to truecolor themes: the mods ignore the 16-color codes of `ansi` and `base16`.
- Mods can't share code: the row and `bat` code is the same in `offstage-files` and `offstage-changes`. Change both.
- The browser is a terminal without a pane, in a frameless Herdr window that `offstage-strip` keeps exactly over
  `offstage-browser`. Don't use a layout's `terminal` block for it: when that terminal ends, Herdr deletes the block from the
  layout's file. The place is worked out from the window's right and bottom edges, so the panel has to stay there.
- A window can't be resized or given the keyboard by a mod. It closes while the panel's edge is dragged, leaving
  "Resizing the browser…" in its place, and reopens after. The webpage needs a click before typing.
- The browser's terminal has the label `offstage.space`, not Herdr's `herdr.space`, which would give it a pane. So
  terminal-browser doesn't count it as in the tab: its `ls` leaves it out, and its commands need `--browser <id>`.
- terminal-browser quits if it starts before something draws its terminal. `browser.js` waits for the panel to resize it from
  herdr-core's 200x120, which a Herdr window out of view doesn't do. An agent can't wait for that, so `open.sh` starts the
  browser headless and the panel attaches to it. Its id is in the label `offstage.browser`.
- `terminal-browser action` switches to the webpage and then runs the command, in two steps, and all agents share that one
  current webpage. Without a lock, a quarter of the commands of two agents at once went to the other's webpage, so `action.sh`
  lets one through at a time. A snapshot still makes the refs of other webpages unknown.
- terminal-browser can draw garbled while the Herdr window is in the background, until Herdr draws a few frames.
- Don't check for terminal-browser by running it: its first command installs agent skills and edits editor settings.
- Limits: 500 entries per folder and 5,000 in the tree, 1,000 changed files, 1,500 diff lines, 400,000 characters per file.
- Herdr doesn't see a bare filename as a link. Only paths with a folder in them open in Files.
- At 760px the panel leaves little room for the terminal in a small window. Drag its edge; Herdr remembers it.
- On Windows the app's folder is `%USERPROFILE%\.config\herdr-app`, also in WSL mode, and it can't follow links made in WSL:
  copy the files there. In WSL mode the programs run in the distro, so install `bat` and set `$EDITOR` there.
- Mods don't see variables a shell profile exports, so `offstage-files` asks the login shell for `$VISUAL` and `$EDITOR`. On
  Windows without WSL mode it reads the app's environment, so a change needs a restart.
- `writeTextFile` only writes on this computer (the distro in WSL mode), hence no built-in editor for other machines.
- On Windows without WSL mode there is no `sh`, so files and diffs show in plain text even with `bat` installed.
- Built on Herdr 0.1.21. Tested on macOS, on Linux (KDE Plasma, Wayland) and on Windows 11, with and without
  WSL mode. The browser view is tested on all three, on Windows in WSL mode, with terminal-browser 0.20.1.
- The layout can't round the window's corners on Linux. A transparent `background` with a root `radius` gets close, but
  full-screen programs such as Neovim fill the bottom corners, the radius stays when maximized, and the line between
  splits is lost. Herdr would have to clip the window itself.

## Done when

- `herdr-app check` passes for all ten mods, and `herdr-app status` lists no errors with the layout shown.
- With one space and one tab, only the terminal, the sidebar button and the panel buttons show: Files, Changes and, with
  `terminal-browser` installed, the browser.
- `cmd-b`, `cmd-e` and `cmd-g` each open their part and close it again.
- Splitting draws a 1px line that meets another under the strip, and the unfocused pane fades. Zooming a pane or closing the
  split removes the strip's line, and nothing in the strip moves.
- With the panel open, the line runs unbroken from the strip into the panel's header.
- A second tab makes both appear in the strip without resizing the terminal.
- Opening the sidebar or the panel leaves their buttons where they were.
- With the sidebar hidden, a blocked agent in another tab puts a dot on its button and a notification at the top right.
- Editing a tracked file puts a dot on the Changes button within a few seconds. Opening Changes shows its diff, colored if
  `bat` is installed.
- With `terminal-browser` installed, `cmd-shift-b` opens a browser in the panel, hides it, and shows it with the same webpage.
  An agent's `open.sh <url>` shows the webpage there, without a split.
  The panes beside it stay as they were, `cmd-e` swaps it for Files, another tab shows the same webpage, and another
  space doesn't.
  Cmd-clicking `http://localhost:3000` in a terminal opens it there, and `cmd-shift-e` opens it in the system browser.
- Switching the system between light and dark changes the whole window, code included.
