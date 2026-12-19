import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
import { tool as u } from "./controls.js";
/** Render the banner specimen in the component library. */
export default function renderExample() {
  return h`<div class="banner">${i("info")}${t("noticeText")}${u("dismiss", "close", "dismiss")}</div>`;
}
