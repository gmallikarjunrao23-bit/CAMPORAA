import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render the row specimen in the component library. */
export default function renderExample() {
  return h`<button class="wide" data-act="popover">${i("file")}${t("noteTitle")}${i("right")}</button>`;
}
