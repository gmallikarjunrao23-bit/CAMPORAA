import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the message specimen in the component library. */
export default function renderExample() {
  return h`<div class="stack messages"><span>${t("question")}</span><span>${t("answer")}</span></div>`;
}
