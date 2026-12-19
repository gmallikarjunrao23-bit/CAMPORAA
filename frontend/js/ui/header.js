import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { btn as b } from "./controls.js";
/** Render the header specimen in the component library. */
export default function renderExample() {
  return h`<div class="between wide"><h3>${t("notes")}</h3>${b("add", "add", "primary", "plus")}</div>`;
}
