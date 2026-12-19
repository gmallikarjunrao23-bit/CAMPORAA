import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { strip } from "./controls.js";
/** Render the segments specimen in the component library. */
export default function renderExample() {
  return h`<div class="stack">${strip(["day", "week", "month"], "segments")}<output role="${"status"}">${t("day")}</output></div>`;
}
