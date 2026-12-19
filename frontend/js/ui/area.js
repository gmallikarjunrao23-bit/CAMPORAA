import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the area specimen in the component library. */
export default function renderExample() {
  return h`<textarea aria-label="${t("note")}" placeholder="${t("write")}" rows="2"></textarea>`;
}
