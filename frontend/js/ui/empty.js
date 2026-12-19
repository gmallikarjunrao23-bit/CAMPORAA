import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { btn as b } from "./controls.js";
/** Render the empty specimen in the component library. */
export default function renderExample({ uid }) {
  return h`<div class="stack center"><svg width="64" height="44" viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="${uid}"><stop stop-color="var(--wash)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs><path d="M6 6h20l6 6h24v26H6z" fill="url(#${uid})" stroke="var(--link)" stroke-width="2"/></svg>${t("emptyText")}${b("jump", "upload", "primary", "upload", "drop")}</div>`;
}
