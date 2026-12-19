import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the skeleton specimen in the component library. */
export default function renderExample({ full }) {
  return h`<div class="bones" role="status" aria-label="${t("loadingText")}"><b></b><span></span><span></span></div>${full ? h`<div class="bones cardBone"></div><div class="bones rowBone"><span></span><span></span><span></span></div>` : ""}`;
}
