#!/bin/sh
# For agents: terminal-browser action, one command at a time per browser. It switches to the page and then runs the command,
# so those of two agents at once would end up on each other's pages.
# Usage: sh action.sh --browser <id> --tab <id> -- <command>

[ "$1" = --browser ] && [ "$3" = --tab ] && [ -n "$4" ] || {
  echo "Usage: sh action.sh --browser <id> --tab <id> -- <command>, with the options open.sh printed" >&2
  exit 1
}
. "$(dirname "$0")/lock.sh"
lock "$2"
terminal-browser action "$@"
