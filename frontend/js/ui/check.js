import { html as h } from "../core/dom.js";
import { choice as c } from "./controls.js";
/** Render the check specimen in the component library. */
export default function renderExample() {
  return h`${c("checkbox", "required", true)}${c("checkbox", "optional")}`;
}
