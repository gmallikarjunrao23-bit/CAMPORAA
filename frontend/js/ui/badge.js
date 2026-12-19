import { badge } from "./controls.js";
import { statuses } from "./samples.js";
/** Render the badge specimen in the component library. */
export default function renderExample() {
  return statuses.map(badge);
}
