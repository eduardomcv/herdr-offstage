import { View, div } from "gpui-kit";
import { agents, checking, setBadge, shared, theme } from "herdr";

// Keeps the Dock badge current from a 1px block at the strip's end, where it only continues the strip's line.
export default class Badge extends View {
  init() {
    this.text = undefined;
  }

  render() {
    const blocked = agents().filter((a) => a.status === "blocked").length;
    const text = blocked ? String(blocked) : null;
    if (text !== this.text && !checking()) {
      this.text = text;
      setBadge(text);
    }
    return div().relative().size_full()
      .when(shared("strip.line") === true, (el) => el.child(div().absolute().left(0).right(0).bottom(0).h(1).bg(theme().border)));
  }

  async close() {
    setBadge(null);
  }
}
