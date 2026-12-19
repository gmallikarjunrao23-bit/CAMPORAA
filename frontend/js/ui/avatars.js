import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { avatars } from "./samples.js";
/** Render the avatars specimen in the component library. */
export default function renderExample({ full }) {
  return h`${full ? h`<div class="avatars"><span>AK</span></div>` : ""}<div class="avatars">${avatars.slice(0, 4).map((x) => h`<span>${x}</span>`)}<button data-act="people" aria-label="+2 ${t("morePeople")}">+2</button></div>`;
}
