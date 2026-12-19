import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render the select specimen in the component library. */
export default function renderExample() {
  return h`<button class="outline wide" data-act="select" aria-haspopup="listbox" aria-expanded="false"><span>${t("chooseRole")}</span>${i("down")}</button>`;
}
