import { html as h } from "../core/dom.js";
import { tool as u } from "./controls.js";
/** Render the pagination specimen in the component library. */
export default function renderExample() {
  return h`${u("prev", "left", "previous")}<output>1 / 3</output>${u("next", "right", "next")}`;
}
