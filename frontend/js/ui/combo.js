import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render the combo specimen in the component library. */
export default function renderExample() {
  return h`<label class="box">${i("search")}<input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-label="${t("chooseRole")}" placeholder="${t("chooseRole")}"></label>`;
}
