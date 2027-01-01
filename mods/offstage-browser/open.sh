#!/bin/sh
# For agents: opens the url as a new webpage in the browser of this space's panel, and prints the options that point
# terminal-browser at that webpage: --browser <id> --tab <id>. Without a url it prints those of the webpage in front.
# Starts the browser if there is none, and shows the panel if the person is in this space.
# Usage: sh open.sh [url or html file]

fail() { echo "$1" >&2; exit 1; }

# A sub-agent has no pane, so no space of its own: look at who started it.
terminal=$HC_TERMINAL_ID space=
while [ -n "$terminal" ] && [ -z "$space" ]; do
  facts=$(hc get "$terminal" --json 2>/dev/null)
  space=$(printf '%s' "$facts" | sed -n 's/.*"herdr\.space":"\([^"]*\)".*/\1/p')
  terminal=$(printf '%s' "$facts" | sed -n 's/.*"parent":"\([^"]*\)".*/\1/p')
done
[ -n "$space" ] || fail "This isn't running in a Herdr space. Use terminal-browser open --headless."

# Two agents must not both start one.
. "$(dirname "$0")/lock.sh"
lock "$space"

id= page=
address=$(hc ls --json --label "offstage.space=$space" | sed -n 's/.*"address":"\([^"]*\)".*/\1/p')
if [ -n "$address" ]; then
  facts=$(hc get "$address" --json)
  id=$(printf '%s' "$facts" | sed -n 's/.*"offstage\.browser":"\([^"]*\)".*/\1/p')
  if [ -z "$id" ]; then
    # Opened by the person. terminal-browser has its own ids, and the tty is what both sides know.
    tty=$(ps -o tty= -p "$(printf '%s' "$facts" | sed -n 's/.*"pid":\([0-9]*\).*/\1/p')" | tr -d ' ')
    id=$(terminal-browser ls --all --json | awk -F'"' -v tty="/dev/$tty" '$2 == "key" { key = $4 } $2 == "tty" && $4 == tty { print key; exit }')
  fi
  [ -n "$id" ] || fail "The browser in this space's panel is still starting. Try again in a few seconds."
  if [ -n "$1" ]; then
    page=$(terminal-browser new-tab --browser "$id" "$1" | sed -n 's/^opened tab \([0-9]*\) .*/\1/p')
    [ -n "$page" ] || fail "terminal-browser didn't open the webpage."
  fi
else
  # A browser can't start in a terminal nobody sees, so start it headless and let the panel attach to it once it is drawn:
  # until then the terminal has herdr-core's 200x120.
  id=$(terminal-browser open --headless ${1:+"$1"} | sed -n 's/^browser id: //p')
  [ -n "$id" ] || fail "terminal-browser didn't start."
  hc run --bg --rm --no-parent --label "offstage.space=$space" --label "offstage.browser=$id" -- sh -c '
    while [ "$(stty size)" = "120 200" ]; do sleep 0.2; done
    exec terminal-browser attach "$1"' sh "$id" >/dev/null || fail "Herdr couldn't add the browser to the panel."
fi

# The webpage in front. A browser that has just started takes a moment to list it.
tries=0
while [ -z "$page" ] && [ $tries -lt 25 ]; do
  [ $tries -eq 0 ] || sleep 0.2
  tries=$((tries + 1))
  page=$(terminal-browser ls --all --json | awk -F'"' -v id="$id" '
  $2 == "key" { here = $4 == id } here && $2 == "id" { n = $3; gsub(/[^0-9]/, "", n) } here && $2 == "active" && $3 ~ /true/ { print n; exit }')
done

# The panel is the window's, not the space's, so leave it alone while the person is in another space.
if herdr-app status 2>/dev/null | grep -q "^  \"space\": \"$space\""; then
  herdr-app do layout.select --stack panel-body --child browser >/dev/null && herdr-app do layout.show --id panel >/dev/null ||
    echo "The panel didn't open. Is the Offstage layout in use?" >&2
else
  echo "The person is in another space. They see the webpage once they open the browser view in this one." >&2
fi
echo "--browser $id${page:+ --tab $page}"
