import { layoutOptions } from "herdr";
import { installed, openInBrowser } from "./browser.js";

// Local webpages open beside the terminal they were clicked in. The rest goes on to the system browser.
export async function handleLink({ link, source }) {
  if (layoutOptions().local_links === "system") return "pass";
  if (link.kind !== "url" || source.machine || !source.pane || !source.tab || !(await installed())) return "pass";
  await openInBrowser(link.url, source);
  return "handled";
}
