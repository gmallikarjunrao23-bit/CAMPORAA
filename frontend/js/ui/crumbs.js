import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
import { btn as b } from "./controls.js";
/** Render the crumbs specimen in the component library. */
export default function renderExample() {
  return h`<div role="group" aria-label="${t("crumbs")}" class="inline">${b("home", "library")}${i("right", 16)}${t("example")}</div>`;
}
