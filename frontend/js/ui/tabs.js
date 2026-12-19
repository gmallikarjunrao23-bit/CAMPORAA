import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { strip } from "./controls.js";
/** Render the tabs specimen in the component library. */
export default function renderExample() {
  return h`<div class="stack">${strip(["day", "week", "month"], "tabs")}<output role="${"tabpanel"}">${t("day")}</output></div>`;
}
