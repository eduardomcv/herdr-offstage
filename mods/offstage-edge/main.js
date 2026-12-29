import { View, div } from "gpui-kit";
import { props, settings, theme, window } from "herdr";

// One side of the window's outline, for Linux only: macOS and Windows draw their own, and the layout can't vary by system.
export default class OffstageEdge extends View {
  render() {
    const w = window();
    if (w?.platform !== "linux" || !w.buttons || w.maximized || w.fullscreen) return div().size_full();
    const side = props()?.side;
    // System borders don't follow the app's zoom, but the layout's px do.
    const width = 1 / Math.max(1, Number(settings()?.zoom) || 1);
    const line = div().absolute().bg(theme().dim).opacity(0.5);
    return div().size_full().relative().child(
      side === "left" ? line.left(0).top(0).bottom(0).w(width)
        : side === "right" ? line.right(0).top(0).bottom(0).w(width)
        : side === "bottom" ? line.bottom(0).left(0).right(0).h(width)
        : line.top(0).left(0).right(0).h(width));
  }
}
