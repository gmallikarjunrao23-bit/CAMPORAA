import { html as h } from "../core/dom.js";
import { choice as c } from "./controls.js";
/** Render the radio specimen in the component library. */
export default function renderExample({ uid }) {
  return h`${c("radio", "day", true, uid)}${c("radio", "week", false, uid)}`;
}
