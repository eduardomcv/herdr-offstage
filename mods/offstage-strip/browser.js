import { closeOverlay, exec, hc, home, layout, notify, openOverlay, run, settings, shared, spaces, terminals, window } from "herdr";
import { findNode, showPanel, shownPanel, togglePanel } from "./panel.js";

// The space a browser belongs to. The panel shows the one of the active space.
const SPACE_LABEL = "offstage.space";
// terminal-browser's id of a browser that an agent started with offstage-browser/open.sh.
const ID_LABEL = "offstage.browser";

const browsers = () => terminals().filter((t) => t.state === "live" && t.labels?.[SPACE_LABEL]);
const browserIn = (space) => browsers().find((t) => t.labels[SPACE_LABEL] === space?.id);
const activeSpace = () => spaces().find((s) => s.active);

// terminal-browser quits if nothing answers that it can draw images, so wait until the panel has resized the terminal from
// herdr-core's 200x120. That takes until Herdr's window is next in view.
const START = `n=0
while [ "$(stty size)" = "120 200" ] && [ $n -lt 6000 ]; do sleep 0.1; n=$((n+1)); done
exec terminal-browser open "$@"`;

// Not `terminal-browser --version`: any first command sets up skills and editors.
export const installed = () =>
  exec("sh", ["-c", "command -v terminal-browser"]).then((r) => r.code === 0, () => false);

async function start(space, ...url) {
  const r = await hc(["run", "--bg", "--rm", "--no-parent", "--cwd", home(), "--label", `${SPACE_LABEL}=${space.id}`, "--", "sh", "-c", START, "sh", ...url]);
  if (r.code !== 0) throw new Error(r.stderr.trim() || "the browser didn't start");
}

export async function openBrowser() {
  const space = activeSpace();
  if (!space) return;
  if (space.machine) return notify({ title: "No browser here", body: "It only opens in spaces on this computer.", timeout: 4000 });
  if (!browserIn(space)) {
    if (!(await installed())) return notify({ title: "terminal-browser isn't installed", body: "Get it from terminal-browser.com, then try again.", timeout: 5000 });
    await start(space);
  }
  showPanel("browser");
}

export const toggleBrowser = async () => shownPanel(layout()) === "browser" ? togglePanel("browser") : openBrowser();

// Where the browser's window goes: over offstage-browser, which ends at the window's right and bottom edge blocks.
export function browserWindow(root) {
  const size = shared("browser.size"), terminal = shownPanel(root) === "browser" ? browserIn(activeSpace())?.address : null;
  if (!size || !terminal) return null;
  const zoom = settings().zoom ?? 1, view = globalThis.window.viewport_size();
  const edge = (id) => (findNode(root, id)?.size?.px ?? 0) * zoom;
  return {
    terminal, width: size.width / zoom, height: size.height / zoom,
    at: { x: view.width - edge("edge-right") - size.width, y: view.height - edge("edge-bottom") - size.height },
  };
}

// Only a layout block or a window can show a terminal, and Herdr deletes a block from the layout's file when its
// terminal ends. So the browser is in a window without a frame.
// Kept on globalThis, because an edit to the mod reloads this module and leaves the window open.
const placed = globalThis.offstageBrowser ??= { key: "null", overlay: null };
export function placeBrowser(target) {
  const key = JSON.stringify(target);
  if (key === placed.key) return;
  placed.key = key;
  if (placed.overlay) closeOverlay(placed.overlay);
  const { terminal, ...place } = target ?? {};
  placed.overlay = target && openOverlay({
    kind: "window", frame: "none", ...place,
    layout: { type: "block", background: "background", content: { terminal } },
  });
}

export function closeOrphans() {
  const all = spaces();
  if (!all.length) return;
  const ids = new Set(all.map((s) => s.id));
  for (const t of browsers()) {
    if (ids.has(t.labels[SPACE_LABEL])) continue;
    run("terminal.kill", { terminal: t.address });
    // It was only attached, and would go on without a window.
    if (t.labels[ID_LABEL]) exec("terminal-browser", ["close", t.labels[ID_LABEL]]).catch(() => null);
  }
}

// terminal-browser names its browsers by its own ids. The tty is what both sides know.
async function record({ pid, labels }) {
  const [tty, list] = await Promise.all([
    exec("ps", ["-o", "tty=", "-p", String(pid)]),
    exec("terminal-browser", ["ls", "--all", "--json"]),
  ]);
  if (tty.code !== 0 || list.code !== 0) return null;
  const { browsers: all } = JSON.parse(list.stdout);
  return all.find((b) => labels[ID_LABEL] ? b.key === labels[ID_LABEL] : b.tty === `/dev/${tty.stdout.trim()}`) ?? null;
}

export async function openInBrowser(url, { tab }) {
  const space = spaces().find((s) => s.tabs.some((x) => x.id === tab)), browser = browserIn(space);
  if (!browser) await start(space, url);
  showPanel("browser");
  if (!browser) return;
  const id = (await record(browser))?.key;
  const added = id ? await exec("terminal-browser", ["new-tab", "--browser", id, url]) : null;
  if (added?.code !== 0) throw new Error(added?.stderr.trim() || "terminal-browser couldn't open the link");
}

// The address comes from a webpage, and the system opener would launch apps and other files too.
const isPage = (url) => /^https?:\/\//i.test(url) || /^file:\/\/[^?#]*\.html?([?#]|$)/i.test(url);

export async function openOutside() {
  const browser = browserIn(activeSpace());
  const url = browser && (await record(browser))?.tabs.find((x) => x.active)?.url;
  if (!url || !isPage(url)) return notify({ title: "No webpage to open", body: "Show a webpage in this space's browser first.", timeout: 4000 });
  const opened = window()?.platform === "macos"
    ? await exec("open", [url])
    // xdg-open can last as long as the browser it starts, and exec would end it after 30s.
    : await exec("sh", ["-c", 'command -v xdg-open >/dev/null || exit 1; xdg-open "$1" >/dev/null 2>&1 &', "sh", url]);
  if (opened.code !== 0) notify({ title: "Couldn't open the webpage", body: opened.stderr.trim() || "xdg-open isn't installed.", level: "error" });
}
