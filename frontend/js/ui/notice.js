import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
import { btn as b } from "./controls.js";
/** Render the notice specimen in the component library. */
export default function renderExample() {
  return h`${i("bell")}<strong>${t("noticeTitle")}</strong>${b("read", "read", "outline")}`;
}
