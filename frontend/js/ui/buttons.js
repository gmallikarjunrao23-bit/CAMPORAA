import { html as h } from "../core/dom.js";
import { btn as b } from "./controls.js";
import { tool as u } from "./controls.js";
const split = () =>
  h`<div class="split">${b("save", "save", "primary")} ${u("menu", "down", "more")}</div>`;
/** Render the buttons specimen in the component library. */
export default function renderExample({ full }) {
  return h`${b("primary", "primary", "primary")}${b("edit", "secondary", "outline")}${full ? h`${b("save", "ghost")}${b("confirm", "danger", "danger")}${u("save", "save", "save")}${split()}` : u("add", "plus", "add")}`;
}
