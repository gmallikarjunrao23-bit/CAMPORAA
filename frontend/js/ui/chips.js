import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { statuses } from "./samples.js";
/** Render the chips specimen in the component library. */
export default function renderExample() {
  return statuses.map(
    (k) =>
      h`<button aria-pressed="${k === "sent"}" class="chip" data-act="chip">${t(k)}</button>`,
  );
}
