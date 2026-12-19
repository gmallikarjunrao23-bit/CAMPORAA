import { html as h } from "../core/dom.js";
import { t, names } from "../i18n/en.js";
import { btn as b, modes } from "./controls.js";
import { avatars } from "./samples.js";
import showButtons from "./buttons.js";
import showInput from "./input.js";
import showBadge from "./badge.js";
import showSwitches from "./switches.js";
import showAvatars from "./avatars.js";
import showProgress from "./progress.js";
import showCheck from "./check.js";
import showRadio from "./radio.js";
import showArea from "./area.js";
import showSelect from "./select.js";
import showCombo from "./combo.js";
import showDate from "./date.js";
import showTime from "./time.js";
import showDrop from "./drop.js";
import showSegments from "./segments.js";
import showTabs from "./tabs.js";
import showChips from "./chips.js";
import showStat from "./stat.js";
import showTable from "./table-preview.js";
import showRow from "./row.js";
import showTimeline from "./timeline.js";
import showMessage from "./message.js";
import showNotice from "./notice.js";
import showQr from "./qr.js";
import showCrumbs from "./crumbs.js";
import showPagination from "./pagination.js";
import showStep from "./step.js";
import showAccordion from "./accordion.js";
import showHeader from "./header.js";
import showSidebar from "./sidebar.js";
import showBottom from "./bottom.js";
import showKbd from "./kbd.js";
import showToast from "./toast.js";
import showBanner from "./banner.js";
import showAlert from "./alert.js";
import showSkeleton from "./skeleton.js";
import showEmpty from "./empty.js";
import showError from "./error.js";
import showTooltip from "./tooltip.js";
import showPopover from "./popover.js";
import showMenu from "./menu.js";
import showContext from "./context.js";
import showDrawer from "./drawer.js";
import showModal from "./modal.js";
import showSheet from "./sheet.js";
import showConfirm from "./confirm.js";
import showPalette from "./palette.js";
export const categories = [
  "buttons chips",
  "input switches check radio area select combo date time drop segments",
  "badge toast banner alert skeleton empty error progress",
  "avatars stat table row timeline message notice qr",
  "tabs crumbs pagination step accordion header sidebar bottom kbd",
  "tooltip popover menu context modal confirm sheet drawer palette",
].map((x) => x.split(" "));
export const ids = Object.keys(names);
const examples = {
  buttons: showButtons,
  input: showInput,
  badge: showBadge,
  switches: showSwitches,
  avatars: showAvatars,
  progress: showProgress,
  check: showCheck,
  radio: showRadio,
  area: showArea,
  select: showSelect,
  combo: showCombo,
  date: showDate,
  time: showTime,
  drop: showDrop,
  segments: showSegments,
  tabs: showTabs,
  chips: showChips,
  stat: showStat,
  table: showTable,
  row: showRow,
  timeline: showTimeline,
  message: showMessage,
  notice: showNotice,
  qr: showQr,
  crumbs: showCrumbs,
  pagination: showPagination,
  step: showStep,
  accordion: showAccordion,
  header: showHeader,
  sidebar: showSidebar,
  bottom: showBottom,
  kbd: showKbd,
  toast: showToast,
  banner: showBanner,
  alert: showAlert,
  skeleton: showSkeleton,
  empty: showEmpty,
  error: showError,
  tooltip: showTooltip,
  popover: showPopover,
  menu: showMenu,
  context: showContext,
  drawer: showDrawer,
  modal: showModal,
  sheet: showSheet,
  confirm: showConfirm,
  palette: showPalette,
};
let serial = 0;
/** Render a specimen with independent form and description identifiers. */
export function specimen(id, full = false) {
  return examples[id]({ uid: "lab" + serial++, full });
}
/** Render contents for a secondary dialog. */
export function overlay(kind) {
  if (kind === "people") return h`<p>${avatars.join(" · ")}</p>`;
  if (kind === "confirm")
    return h`<p>${t("deleteText")}</p>${b("cancel", "cancel", "outline")}${b("remove", "remove", "danger")}`;
  if (["add", "edit"].includes(kind))
    return h`<textarea rows="4" aria-label="${t("note")}" placeholder="${t("write")}"></textarea>${b("save", "save", "primary")}`;
  return h`<p>${t("dialogText")}</p>${modes()}`;
}
