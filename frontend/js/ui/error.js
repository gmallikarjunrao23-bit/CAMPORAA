import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
import { btn as b } from "./controls.js";
/** Render the error specimen in the component library. */
export default function renderExample({ uid }) {
  return h`<div class="stack center">${i("alert", 24)}${t("errorText")}<small>${t("errorHint")} · ID ${uid}</small>${b("retry", "retry", "outline", "refresh")}</div>`;
}
