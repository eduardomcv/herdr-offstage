#!/bin/sh
# For agents: prints the id of the browser in this tab's panel, for terminal-browser's --browser. Starts one if there is
# none, opens the url in it if given, and shows the panel if the person is looking at this tab.
# Usage: sh open.sh [url or html file]

fail() { echo "$1" >&2; exit 1; }

# A sub-agent has no tab of its own, so look at who started it.
terminal=$HC_TERMINAL_ID tab=
while [ -n "$terminal" ] && [ -z "$tab" ]; do
  facts=$(hc get "$terminal" --json 2>/dev/null)
  tab=$(printf '%s' "$facts" | sed -n 's/.*"herdr\.tab":"\([^"]*\)".*/\1/p')
  terminal=$(printf '%s' "$facts" | sed -n 's/.*"parent":"\([^"]*\)".*/\1/p')
done
[ -n "$tab" ] || fail "This isn't running in a Herdr tab. Use terminal-browser open --headless."

id=
address=$(hc ls --json --label "offstage.tab=$tab" | sed -n 's/.*"address":"\([^"]*\)".*/\1/p')
if [ -n "$address" ]; then
  facts=$(hc get "$address" --json)
  id=$(printf '%s' "$facts" | sed -n 's/.*"offstage\.browser":"\([^"]*\)".*/\1/p')
  if [ -z "$id" ]; then
    # Opened by the person. terminal-browser has its own ids, and the tty is what both sides know.
    tty=$(ps -o tty= -p "$(printf '%s' "$facts" | sed -n 's/.*"pid":\([0-9]*\).*/\1/p')" | tr -d ' ')
    id=$(terminal-browser ls --all --json | awk -F'"' -v tty="/dev/$tty" '$2 == "key" { key = $4 } $2 == "tty" && $4 == tty { print key; exit }')
  fi
  [ -n "$id" ] || fail "The browser in this tab's panel is still starting. Try again in a few seconds."
  if [ -n "$1" ]; then terminal-browser new-tab --browser "$id" "$1" >&2 || exit 1; fi
else
  # A browser can't start in a terminal nobody sees, so start it headless and let the panel attach to it once it is drawn:
  # until then the terminal has herdr-core's 200x120.
  id=$(terminal-browser open --headless ${1:+"$1"} | sed -n 's/^browser id: //p')
  [ -n "$id" ] || fail "terminal-browser didn't start."
  hc run --bg --rm --no-parent --label "offstage.tab=$tab" --label "offstage.browser=$id" -- sh -c '
    while [ "$(stty size)" = "120 200" ]; do sleep 0.2; done
    exec terminal-browser attach "$1"' sh "$id" >/dev/null || fail "Herdr couldn't add the browser to the panel."
fi

# The panel is the window's, not the tab's, so leave it alone while the person is in another tab.
if herdr-app status 2>/dev/null | grep -q "^  \"tab\": \"$tab\""; then
  herdr-app do layout.select --stack panel-body --child browser >/dev/null && herdr-app do layout.show --id panel >/dev/null ||
    echo "The panel didn't open. Is the Offstage layout in use?" >&2
else
  echo "The person is looking at another tab. They see the page once they open this tab's browser panel." >&2
fi
echo "$id"
