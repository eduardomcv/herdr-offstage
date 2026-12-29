import { View, div } from "gpui-kit";
import { theme, window } from "herdr";

// One side of the window's outline, for Linux only: macOS and Windows draw their own, and the layout can't vary by system.
export default class OffstageEdge extends View {
  render() {
    const w = window();
    return div().size_full().when(w?.platform === "linux" && Boolean(w.buttons) && !w.maximized && !w.fullscreen, (el) => el.bg(theme().dim).opacity(0.6));
  }
}
