import { View, div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { checking, run, setShared, spaces, terminals, theme } from "herdr";

// The place for the browser, whose window offstage-line keeps over it: Herdr doesn't run a hidden view, so this one
// couldn't close the window. What it draws shows only while the tab has no browser.
export default class OffstageBrowser extends View {
  render() {
    const t = theme(), space = spaces().find((s) => s.active), tab = space?.tabs.find((x) => x.active)?.id;
    const empty = Boolean(space) && !terminals().some((x) => x.state === "live" && x.labels?.["offstage.tab"] === tab);
    return v_flex().id("offstage-browser").size_full().items_center().justify_center().gap(10).text_size(12.5).text_color(t.muted)
      .on_size_change(({ width, height }) => { if (!checking()) setShared("browser.size", { width, height }); })
      .when(empty && Boolean(space.machine), (el) => el.child("The browser only opens in spaces on this computer."))
      .when(empty && !space.machine, (el) => el
        .child("No browser in this tab.")
        .child(div().id("open-browser").px(10).py(4).rounded(4).bg(t.raised).text_color(t.foreground).hover((s) => s.bg(t.hover))
          .accessibility_label("Open a browser")
          .on_click(() => run("offstage-line.open-browser")).child("Open a browser")));
  }
}
