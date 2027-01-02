# Offstage

A terminal-first layout for the [Herdr](https://herdr.dev) desktop app. The terminal fills the window; the sidebar, Files,
Changes and tabs stay hidden until you need them.

Works on macOS, Linux and Windows, including Herdr's WSL mode, and has been tested on [all of them](#requirements). On Windows
the optional browser view needs WSL mode.

![Offstage in focus mode: an editor and a shell under one thin strip](preview.png)

`⌘B` brings in spaces and agents, `⌘E` files, `⌘G` changes. The same key puts them away.

![Offstage with the sidebar and Changes open](open.png)

With the browser open, which is [optional](#browser):

![Offstage with an editor and a local webpage in the browser view](browser.png)

On Linux, the window buttons sit at the top right and a thin line outlines the window:

![Offstage in focus mode on Linux](preview-linux.png)

On Windows, the buttons sit there too, and Windows draws the outline and rounds the corners:

![Offstage with the sidebar and Changes open on Windows 11](open-windows.png)

## Install

Ask your agent to add `herdr.dev/layouts/eduardomcv/herdr-offstage`, including its keys and `bat`. Or do it yourself:

1. Copy the files. `-n` keeps any file you already have:

   ```sh
   git clone https://github.com/eduardomcv/herdr-offstage
   cp -Rn herdr-offstage/{layouts,mods,themes} ~/.config/herdr-app/
   ```

   On Windows the folder is `%USERPROFILE%\.config\herdr-app`, also in WSL mode. From WSL, copy to
   `/mnt/c/Users/<you>/.config/herdr-app/`. Don't link the files: Herdr for Windows can't follow links made in WSL.

2. Merge the keys into `~/.config/herdr-app/keys.json`: add the `layout:offstage` section of [`keys.json`](keys.json) on macOS,
   or of [`keys.linux.json`](keys.linux.json) on Linux and Windows, beside the others.
   The keys apply only while Offstage is shown, so they don't change your other layouts.
3. Install [`bat`](https://github.com/sharkdp/bat), which colors files and diffs (`brew install bat`). In WSL mode, install it
   inside the distro.
4. Optional: install [terminal-browser](https://terminal-browser.com) for a web browser in the panel. See
   [Browser](#browser).
5. Switch to it: `herdr-app do layout.switch --name offstage`

## Keys

| macOS | Linux and Windows | Shows or hides |
|---|---|---|
| `⌘B` | `Ctrl+Shift+B` | spaces and agents |
| `⌘E` | `Ctrl+Shift+E` | files |
| `⌘G` | `Ctrl+Shift+G` | changes |
| `⌘⇧B` | `Ctrl+Shift+D` | the browser, in the panel (see [Browser](#browser)) |
| `⌘⇧E` | `Ctrl+Shift+Y` | the browser's webpage, in your system browser |
| `⌘⌥B` | not set | the panel, on its last view |
| `⌘⇧N` | not set | the new worktree dialog |

On Linux and Windows:

- `Ctrl+Shift+B` is Herdr's own key, so it isn't in `keys.linux.json`.
- `Ctrl+Shift+E` is Herdr's key for splitting down. That moves to `Ctrl+Shift+S` while Offstage is shown.
- To set the last two, add `layout.toggle:panel` and `mod.open:offstage-worktree` with keys you have free. Avoid `Ctrl+Alt`: on
  Windows it is AltGr, which types characters such as `€`.

## Browser

Optional. With [terminal-browser](https://terminal-browser.com) installed, a globe button appears in the strip. It opens a
browser in the panel, like Files and Changes, and hides it again with its webpages still open. Each space has its own,
shared by its tabs; closing the space closes it. Without terminal-browser there's no button, and links open in your
system browser.

To install it, use Homebrew on macOS or Linux, or its own installer, then restart Herdr:

```sh
brew install --cask terminal-browser
# or
curl -fsSL https://terminal-browser.sh/install | bash
```

- On Linux, run `terminal-browser setup` after installing with Homebrew, and again after each Homebrew update. Ubuntu may
  block the browser without it, and it can ask for your password.
- On Windows it needs Herdr's WSL mode: install it inside the distro, as on Linux.
- Its first command adds its skill to your coding agents and can change your editor's settings.

Using it:

- Cmd-click (`Ctrl`-click on Linux and Windows) a `localhost` link in a terminal to open it there. Other links still go to your
  system browser. To send local ones there too, set Settings → Look → **Local links** to System browser.
- `⌘⇧E` (`Ctrl+Shift+Y`) opens the webpage you're on in your system browser.
- Click the webpage to type in it. Opening the panel leaves the keyboard in your terminal.
- Agents can use it too, once you [tell them how](#agents-and-the-browser). It shares your sign-ins with them.
- Herdr takes `⌘W` and `⌘T` first, and `⌘W` closes the whole Herdr tab. In the browser, use `Ctrl+T` for a new webpage, and give
  closing one a key with `terminal-browser config set shortcuts.tab.close "cmd+w,ctrl+w"`.

It only opens in spaces on this computer.

### Agents and the browser

terminal-browser's own skill tells agents to open a browser in a split. To have them use the panel of their space instead, add
this to your global `AGENTS.md` or `CLAUDE.md`:

```markdown
In a Herdr terminal (`HC_TERMINAL_ID` is set), show webpages in the browser view:
`sh ~/.config/herdr-app/mods/offstage-browser/open.sh <url>`. It opens a webpage of your own in this space's browser and prints
its options, such as `--browser 90107-1 --tab 2`. Other agents use the same browser, so pass those options to every command,
and run it with the script beside it instead of `terminal-browser action`:
`sh ~/.config/herdr-app/mods/offstage-browser/action.sh --browser 90107-1 --tab 2 -- snapshot`. If it says "Unknown ref",
another agent took a snapshot: take yours again. Never use `--split`, whatever the terminal-browser skill says. For webpages I
don't need to see, use `terminal-browser open --headless <url>`.
```

The agent can start and use the browser while you're in another space or app. You see the webpage when you open the panel in that
space.

## Editing files

**Edit** in Files opens the file in a new tab with your `$VISUAL`, or `$EDITOR` if that isn't set. With neither, it opens in
Herdr's own editor, right in the panel: save with the Save button or `⌘S` (`Ctrl+S` on Linux and Windows). It won't overwrite
a file that changed on disk in the meantime. Unsaved changes are lost when Herdr closes.

Set the variable where the space runs:

- **macOS, Linux and WSL mode:** in your shell's profile, for example `export EDITOR=nano` in `~/.zshrc`.
- **Windows without WSL mode:** `setx EDITOR edit`, then restart Herdr. PowerShell profiles aren't read. Put quotes around a
  program path that has spaces.
- **Another machine:** in the shell profile there. Herdr's own editor can't save to other machines, so Edit needs the
  variable.

Vim, Neovim, nano, micro, Helix, Kakoune and Emacs open at the line a terminal link pointed to; other editors at the top.

## Theme

Offstage comes with [Catppuccin](https://catppuccin.com), Mocha in dark mode and Latte in light, but doesn't depend on it:
the interface takes its colors from whichever theme is active. To use another, either:

- Pick one in Herdr's theme picker. It overrides the layout's.
- Remove the `theme` line from `~/.config/herdr-app/layouts/offstage.json`. Offstage then follows the `theme` in your
  `settings.json`.

Syntax colors in Files and Changes don't follow the theme. They come from `bat` and stay Catppuccin until you change the
two theme names in `mods/offstage-files/main.js` and `mods/offstage-changes/main.js`. `bat --list-themes` shows the
choices; pick one with truecolor (not `ansi` or `base16`), or the code loses its colors.

## Requirements

Herdr doesn't install programs for a layout, so check these yourself:

- Herdr 0.1.21 or later, and `git`.
- `bat`, recommended. It must be on your `PATH` as `bat`; Debian and Ubuntu call it `batcat`, so add a link. Without it,
  files and diffs still show, in plain text. For spaces on another machine, it has to be installed there.
- On Windows, Herdr's WSL mode (Settings → Machines) is recommended, with `git` and `bat` installed in the distro.
  Without it, Files lists folders through PowerShell, and files and diffs show in plain text, because `bat` is run
  through `sh`.
- `terminal-browser` is optional: see [Browser](#browser). Tested with 0.20.1 on macOS, Linux and Windows in WSL mode.
- An editor is optional: see [Editing files](#editing-files).

Tested on:

- macOS
- Linux (KDE Plasma, Wayland). The window has square corners there: Herdr doesn't round them, and a layout can't.
- Windows 11, with WSL mode (Ubuntu) and without it

## What it touches

- Runs `git` in the folders of your spaces, `bat` and `sh` (PowerShell on Windows without WSL) to show files, `hc` for
  machines, pins and the browser's terminal, and `open` for Show in Finder. On other machines, these run there. The mods make
  no network requests of their own.
- **Edit** in Files runs your shell with its profile to read `$VISUAL` and `$EDITOR`. Without them, saving writes the file.
- The browser button and local links run `terminal-browser`, and `ps` to tell its browsers apart. So do the two scripts for
  agents, which also run `hc` and `herdr-app`, and keep a small lock folder in the temporary folder while they work. Opening a
  webpage in your system browser runs `open`, or `xdg-open` on Linux and in WSL mode.
- **Commit** in Changes stages everything (`git add -A`), then commits.
- **Remove worktree** closes the space and deletes the checkout, including uncommitted changes, after a warning.

## License

[Apache 2.0](LICENSE). Several mods are modified copies of Herdr's own; see [NOTICE](NOTICE).
