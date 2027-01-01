# AGENTS.md

A community layout for the Herdr desktop app. Read `~/.config/herdr-app/AGENTS.md` (written by the app) for how layouts and
mods work, then `RECIPE.md` for this one. `RECIPE.md` is the spec: update it with every visible change.

## Working on it

- The repo mirrors `~/.config/herdr-app/`. To edit it live, symlink the layout, its svg, the themes and each mod folder there.
- Herdr doesn't notice edits made through the repo's path. `touch -h` the symlink after editing, then run
  `herdr-app check ~/.config/herdr-app/mods/<mod>` and `herdr-app status`.
- To test without your own spaces, run the app with a separate `HERDR_APP_HOME` and a short `HC_SOCKET` path. Take
  `preview.png` (focus mode, the layout's point) and `open.png` there: they are public. Capture
  them with `screencapture -o -l<window id>`: `herdr-app shot` leaves out the macOS window buttons.
- Herdr refuses that `HC_SOCKET` when it finds your running core, so also give the test app its own `XDG_STATE_HOME` and
  `XDG_RUNTIME_DIR`, and unset `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET` and `HC_SCOPE`. `"frame.welcomed": "finished"` in its
  `shared.json` skips the welcome.
- Herdr barely draws a window in the background, so a browser there looks garbled. Take two or three
  `herdr-app shot`s a second apart and use the last.
- After a live reload the old copy of a mod can still take commands meant for `nextCommand()`. Restart the test app before
  testing keys.
- `browser.png` is the same demo project with a webpage of its own in the browser view. Give that test app its own `HOME` too,
  so terminal-browser starts with an empty profile. On macOS, give that `HOME` a throwaway keychain before starting the app, or
  macOS shows a "Keychain Not Found" popup. Keep `HOME=` on every line, so your real keychain settings aren't touched:

  ```sh
  T=<absolute path of the test home>; K="$T/Library/Keychains/login.keychain-db"
  mkdir -p "$T/Library/Keychains" "$T/Library/Preferences"
  HOME="$T" security create-keychain -p '' "$K"
  HOME="$T" security default-keychain -s "$K"
  HOME="$T" security set-keychain-settings "$K"
  ```
- `preview-linux.png` is `preview.png` on Linux. There `herdr-app shot` is enough, because the layout draws the buttons.
  Use the same demo project, default fonts, 120% zoom and a 1920x1200 window.
- `open-windows.png` is `open.png` in the native Windows app, never the Linux app under WSLg. Capture the window with
  `PrintWindow` (flag 2), crop to the client area and round the corners by 8px. In WSL mode `HC_SOCKET` alone doesn't separate
  the core: point `core` in the test home's `settings.json` at a script that sets it and the `XDG_*` folders.
- Every mod is prefixed `offstage-` so an install doesn't clash with other mods.
- Herdr for Windows can't follow links made in WSL. Copy the files to `/mnt/c/Users/<user>/.config/herdr-app/` after each
  change.

## Design rules

- Keep new UI hidden until it's needed. The strip is always there, so tabs never resize the terminal.
- The sidebar is the only global view of agents. The one exception is the dot on its button, which names no agent.
- Catppuccin is the default theme, not a dependency. Use theme color names in mods and the layout, not Catppuccin hex.
- Editing in `offstage-files` belongs to the person's `$VISUAL` or `$EDITOR`, in a terminal tab. Herdr's `Editor` is only the
  fallback when neither is set: keep it to edit and save. Never default to an editor that may not be installed.

## Cloned mods

`cloned_from` in `mod.json` names the shipped mod and version each clone started from. Herdr never updates clones: after an
upgrade, diff them against the shipped ones. Keep the "Modified from" line and `NOTICE`, which the Apache license needs.

## Releases

The repo is listed at herdr.dev/layouts through the GitHub topic `herdr-layout`.

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, each named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
