import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { gauge } from "./controls.js";
/** Render the progress specimen in the component library. */
export default function renderExample({ full }) {
  return h`${gauge(72)}<div class="stack bar"><div class="between"><strong>${t("progressTitle")}</strong>72%</div><progress max="100" value="72" aria-label="${t("bar")}"></progress></div>${full ? h`<input type="range" aria-label="${t("percent")}" value="72">` : ""}`;
}
