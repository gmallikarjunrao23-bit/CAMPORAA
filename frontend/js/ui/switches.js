import { html as h } from "../core/dom.js";
import { choice as c } from "./controls.js";
/** Render the switches specimen in the component library. */
export default function renderExample() {
  return h`${c("switch", "on", true)}${c("switch", "off")}`;
}
