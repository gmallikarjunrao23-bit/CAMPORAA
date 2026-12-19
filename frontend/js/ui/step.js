import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the step specimen in the component library. */
export default function renderExample() {
  return h`<ol class="steps">${["stepOne", "stepTwo", "stepThree"].map((s, n) => h`<li><button data-act="step" aria-pressed="${n === 0}">${t(s)}</button></li>`)}</ol>`;
}
