import { exec, focused, hc, notify, panes, run, spaces, terminals } from "herdr";

// On a hidden browser's terminal: parking it drops Herdr's own tab label.
const TAB_LABEL = "offstage.tab";

// Linux cuts process names at 15 characters.
const isBrowser = (t) =>
  [t?.foreground?.name, t?.foreground?.argv?.[0]?.split(/[\\/]/).pop()].some((name) => name?.startsWith("terminal-browse"));

const browsers = () => terminals().filter((t) => t.state === "live" && isBrowser(t));

export function shownBrowsers(tab) {
  const here = new Set(panes().filter((p) => p.tab === tab).map((p) => p.terminal));
  return browsers().filter((t) => here.has(t.address));
}

function hiddenBrowsers() {
  const shown = new Set(panes().map((p) => p.terminal));
  return browsers().filter((t) => t.labels?.[TAB_LABEL] && !shown.has(t.address));
}

const hiddenIn = (tab) => hiddenBrowsers().filter((t) => t.labels[TAB_LABEL] === tab);

const show = (list) => list.forEach((t) => run("terminal.keep", { terminal: t.address, place: "right" }));

const open = (pane, ...url) => run("pane.split", { pane, direction: "right", argv: ["terminal-browser", "open", ...url] });

// Not `terminal-browser --version`: any first command sets up skills and editors.
export const installed = () =>
  exec("sh", ["-c", "command -v terminal-browser"]).then((r) => r.code === 0, () => false);

export async function toggleBrowser() {
  const space = spaces().find((s) => s.active), tab = space?.tabs.find((x) => x.active)?.id;
  if (!tab) return;
  if (space.machine) return notify({ title: "No browser here", body: "It only opens in spaces on this computer.", timeout: 4000 });
  const shown = shownBrowsers(tab);
  if (shown.length) {
    // Without another pane the tab would close with it.
    if (panes().filter((p) => p.tab === tab).length === shown.length) return;
    for (const { address } of shown) {
      const labeled = await hc(["label", address, `${TAB_LABEL}=${tab}`]);
      if (labeled.code === 0) run("terminal.park", { terminal: address });
    }
    return;
  }
  const hidden = hiddenIn(tab);
  if (hidden.length) return show(hidden);
  if (await installed()) return open(focused()?.pane ?? undefined);
  notify({ title: "terminal-browser isn't installed", body: "Get it from terminal-browser.com, then try again.", timeout: 5000 });
}

// Nothing can bring back a hidden browser once its tab is closed.
export function closeOrphans() {
  const all = spaces();
  if (!all.length) return;
  const tabs = new Set(all.flatMap((s) => s.tabs.map((x) => x.id)));
  for (const t of hiddenBrowsers()) if (!tabs.has(t.labels[TAB_LABEL])) run("terminal.kill", { terminal: t.address });
}

// terminal-browser names its browsers by its own ids. The tty is what both sides know.
async function browserId({ pid }) {
  const [tty, list] = await Promise.all([
    exec("ps", ["-o", "tty=", "-p", String(pid)]),
    exec("terminal-browser", ["ls", "--all", "--json"]),
  ]);
  if (tty.code !== 0 || list.code !== 0) return null;
  return JSON.parse(list.stdout).browsers.find((b) => b.tty === `/dev/${tty.stdout.trim()}`)?.key ?? null;
}

export async function openInBrowser(url, { pane, tab }) {
  const [shown] = shownBrowsers(tab), hidden = hiddenIn(tab);
  const browser = shown ?? hidden[0];
  const id = browser && await browserId(browser);
  if (!id) return open(pane, url);
  if (!shown) {
    run("pane.focus", { pane });
    show(hidden);
  }
  const added = await exec("terminal-browser", ["new-tab", "--browser", id, url]);
  if (added.code !== 0) throw new Error(added.stderr.trim() || "terminal-browser couldn't open the link");
  run("pane.focus", { terminal: browser.address });
}
