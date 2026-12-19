import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render the input specimen in the component library. */
export default function renderExample({ uid, full }) {
  return h`<div class="field"><label>${i("mail", 18)}<input type="email" autocomplete="off" placeholder=" " required aria-describedby="${uid}"><span>${t("email")}</span><span class="suffix"></span></label><small id="${uid}">${full ? t("hint") : ""}</small></div>`;
}
