# Sourced by open.sh and action.sh. lock <name> waits until no other script holds that name, then holds it until this one
# ends. There is no flock on macOS.
lock() {
  held="${TMPDIR:-/tmp}/offstage-browser-$1" waited=0
  until mkdir "$held" 2>/dev/null; do
    owner=$(cat "$held/pid" 2>/dev/null)
    # Killed before it could let go.
    if [ -n "$owner" ] && ! kill -0 "$owner" 2>/dev/null; then
      rm -f "$held/pid"
      rmdir "$held" 2>/dev/null
      continue
    fi
    [ $waited -lt 600 ] || { echo "Another agent has been using the browser for a minute. Try again later." >&2; exit 1; }
    sleep 0.1
    waited=$((waited + 1))
  done
  echo $$ > "$held/pid"
  trap 'rm -f "$held/pid"; rmdir "$held" 2>/dev/null' EXIT
}
