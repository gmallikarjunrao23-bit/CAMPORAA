import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { tool as u } from "./controls.js";
/** Render the bottom specimen in the component library. */
export default function renderExample() {
  return h`<div role="group" aria-label="${t("bottom")}" class="inline">${["home", "book", "calendar"].map((icon, n) => u("jump", icon, ["overview", "notes", "schedule"][n], ["buttons", "row", "date"][n]))}</div>`;
}
