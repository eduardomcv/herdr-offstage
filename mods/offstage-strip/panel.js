import { layout, run } from "herdr";

export const findNode = (node, id) =>
  node?.id === id ? node : (node?.children ?? []).reduce((found, child) => found ?? findNode(child, id), null);

export const shownPanel = (root) => {
  const panel = findNode(root, "panel");
  return panel && !panel.hidden ? findNode(root, "panel-body")?.active : null;
};

export function showPanel(child) {
  run("layout.select", { stack: "panel-body", child });
  run("layout.show", { id: "panel" });
}

export function togglePanel(child) {
  if (shownPanel(layout()) === child) return run("layout.hide", { id: "panel" });
  showPanel(child);
}
