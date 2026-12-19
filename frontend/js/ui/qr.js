import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
/** Render the qr specimen in the component library. */
export default function renderExample() {
  return h`<img width="124" height="124" src="assets/icons/sample.svg" alt="${t("qrText")}" loading="lazy" decoding="async">`;
}
