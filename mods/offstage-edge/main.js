import { View, div } from "gpui-kit";
import { theme, window } from "herdr";

// One side of the window's outline. The layout can't vary by system, and macOS outlines its windows itself.
export default class OffstageEdge extends View {
  render() {
    const w = window();
    return div().size_full().when(Boolean(w?.buttons) && !w.maximized && !w.fullscreen, (el) => el.bg(theme().dim).opacity(0.6));
  }
}
