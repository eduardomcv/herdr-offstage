import { View, div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { checking, run, setShared, spaces, terminals, theme } from "herdr";

// The place for the browser, whose window offstage-strip keeps over it: Herdr doesn't run a hidden view, so this one
// couldn't close the window. What it draws shows only while the space has no browser, or its window is gone for a resize.
export default class OffstageBrowser extends View {
  init() {
    this.resizes = 0;
  }

  resized({ width, height }, cx) {
    if (checking()) return;
    setShared("browser.size", { width, height });
    const count = ++this.resizes;
    // One change alone is the sidebar or the panel opening, too short for a message.
    if (count === 2) cx.notify();
    cx.timer.after(300, (cx) => {
      if (this.resizes !== count) return;
      this.resizes = 0;
      cx.notify();
    });
  }

  render() {
    const t = theme(), space = spaces().find((s) => s.active);
    const empty = Boolean(space) && !terminals().some((x) => x.state === "live" && x.labels?.["offstage.space"] === space.id);
    return v_flex().id("offstage-browser").size_full().items_center().justify_center().gap(10).text_size(12.5).text_color(t.muted)
      .on_size_change((size, cx) => this.resized(size, cx))
      .when(!empty && this.resizes > 1, (el) => el.child("Resizing the browser…"))
      .when(empty && Boolean(space.machine), (el) => el.child("The browser only opens in spaces on this computer."))
      .when(empty && !space.machine, (el) => el
        .child("No browser in this space.")
        .child(div().id("open-browser").px(10).py(4).rounded(4).bg(t.raised).text_color(t.foreground).hover((s) => s.bg(t.hover))
          .accessibility_label("Open a browser")
          .on_click(() => run("offstage-strip.open-browser")).child("Open a browser")));
  }
}
