import { installed, openInBrowser } from "./browser.js";

// Local pages open beside the terminal they were clicked in. The rest goes on to the system's browser.
export async function handleLink({ link, source }) {
  if (link.kind !== "url" || source.machine || !source.pane || !source.tab || !(await installed())) return "pass";
  await openInBrowser(link.url, source);
  return "handled";
}
