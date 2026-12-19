import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render the alert specimen in the component library. */
export default function renderExample() {
  return h`<div class="banner late" role="alert">${i("alert")}${t("required")}</div>`;
}
