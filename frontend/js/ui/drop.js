import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { btn as b } from "./controls.js";
/** Render the drop specimen in the component library. */
export default function renderExample() {
  return h`<div class="drop stack">${b("pick", "dropLabel", "", "upload")}<input hidden type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.png"><small>${t("fileHint")}</small><div aria-live="polite"></div></div>`;
}
