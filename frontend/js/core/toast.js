import { t as translate } from "../i18n/en.js";
import { html as h, render } from "./dom.js";
import { icon } from "../ui/icons.js";
/** Show a bounded, dismissible live message with optional undo. */
export function toast(message, undo) {
  const host =
    document.querySelector("dialog[open] .live") ||
    document.querySelector("#toasts");
  if (host.children.length >= 3) host.firstElementChild.remove();
  const item = document.createElement("div");
  item.className = "toast";
  render(
    item,
    h`<span>${message}</span>${undo ? h`<button data-undo>${translate("app.undo")}</button>` : ""}<button aria-label="${translate("app.dismiss")}" title="${translate("app.dismiss")}" class="tool">${icon("close")}</button>`,
  );
  host.append(item);
  const timer = setTimeout(() => item.remove(), 6000);
  item.onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    clearTimeout(timer);
    item.remove();
    if (b.hasAttribute("data-undo"))
      try {
        await undo();
      } catch (err) {
        toast(err.message);
      }
  };
}
