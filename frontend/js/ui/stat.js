import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the stat specimen in the component library. */
export default function renderExample() {
  return h`<div class="between wide"><div class="stack">${t("attendance")}<strong class="numeric">82%</strong><small>↑ 4%</small></div><svg width="98" height="48" role="img" aria-label="62%, 74%, 67%, 79%, 78%, 82%" viewBox="0 0 100 48"><path d="M2 42L21 18 40 32 59 8 78 10 98 2" stroke="var(--link)" stroke-linejoin="round" stroke-width="3" fill="none"/></svg></div><details><summary>${t("showData")}</summary><table><tbody>${[62, 74, 67, 79, 78, 82].map((v, n) => h`<tr><th>${n + 1}</th><td>${v}%</td></tr>`)}</tbody></table></details>`;
}
