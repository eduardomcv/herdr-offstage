# A space owns its browser

Files and Changes follow the focused pane to its repo, but the browser stays the same across a space's panes. Files and Changes
show the folder you're in, while a webpage is often something you watch while working in another repo, such as a web app while
you restart its API. The panel's header names the space, so it's clear what the browser belongs to.

## Considered options

- **A browser per repo, across spaces:** the webpage would disappear on a move to a pane in another repo, and the agents of two
  spaces on one checkout would share a browser.
- **A browser per repo in each space:** keeps spaces apart, but the webpage would still disappear. Worktrees already get their
  own browser when they have their own space.
