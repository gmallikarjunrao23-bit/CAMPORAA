import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the timeline specimen in the component library. */
export default function renderExample() {
  return h`<ol class="timeline"><li>${t("yesterday")} · ${t("sent")}</li><li>${t("today")} · ${t("review")}</li></ol>`;
}
