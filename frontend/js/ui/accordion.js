import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the accordion specimen in the component library. */
export default function renderExample() {
  return h`<details><summary>${t("question")}</summary>${t("answer")}</details>`;
}
