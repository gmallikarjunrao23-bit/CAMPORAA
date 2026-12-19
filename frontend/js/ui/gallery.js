import { html as h } from "../core/dom.js";
import { t, names } from "../i18n/en.js";
import { icon as i } from "./icons.js";
import {
  btn as b,
  tool as u,
  choice as c,
  badge,
  strip,
  gauge,
  modes,
} from "./controls.js";
export const categories = [
  "buttons chips",
  "input switches check radio area select combo date time drop segments",
  "badge toast banner alert skeleton empty error progress",
  "avatars stat table row timeline message notice qr",
  "tabs crumbs pagination step accordion header sidebar bottom kbd",
  "tooltip popover menu context modal confirm sheet drawer palette",
].map((x) => x.split(" "));
export const ids = Object.keys(names);
export const roles = ["student", "lecturer", "admin"];
export const statuses = ["sent", "pending", "late"];
let serial = 0;

const split = () =>
  h`<div class="split">${b("save", "save", "primary")} ${u("menu", "down", "more")}</div>`;
const avatars = ["AK", "SR", "MJ", "DP", "RK", "VS"];
/** Render a lab specimen, including all button variants in expanded view. */
export function specimen(id, full = false) {
  const uid = "lab" + serial++;
  switch (id) {
    case "buttons":
      return h`${b("primary", "primary", "primary")}${b("edit", "secondary", "outline")}${full ? h`${b("save", "ghost")}${b("confirm", "danger", "danger")}${u("save", "save", "save")}${split()}` : u("add", "plus", "add")}`;
    case "input":
      return h`<div class="field"><label>${i("mail", 18)}<input type="email" autocomplete="off" placeholder=" " required aria-describedby="${uid}"><span>${t("email")}</span><span class="suffix"></span></label><small id="${uid}">${full ? t("hint") : ""}</small></div>`;
    case "badge":
      return statuses.map(badge);
    case "switches":
      return h`${c("switch", "on", true)}${c("switch", "off")}`;
    case "avatars":
      return h`${full ? h`<div class="avatars"><span>AK</span></div>` : ""}<div class="avatars">${avatars.slice(0, 4).map((x) => h`<span>${x}</span>`)}<button data-act="people" aria-label="+2 ${t("morePeople")}">+2</button></div>`;
    case "progress":
      return h`${gauge(72)}<div class="stack bar"><div class="between"><strong>${t("progressTitle")}</strong>72%</div><progress max="100" value="72" aria-label="${t("bar")}"></progress></div>${full ? h`<input type="range" aria-label="${t("percent")}" value="72">` : ""}`;
    case "check":
      return h`${c("checkbox", "required", true)}${c("checkbox", "optional")}`;
    case "radio":
      return h`${c("radio", "day", true, uid)}${c("radio", "week", false, uid)}`;
    case "area":
      return h`<textarea aria-label="${t("note")}" placeholder="${t("write")}" rows="2"></textarea>`;
    case "select":
      return h`<button class="outline wide" data-act="select" aria-haspopup="listbox" aria-expanded="false"><span>${t("chooseRole")}</span>${i("down")}</button>`;
    case "combo":
      return h`<label class="box">${i("search")}<input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-label="${t("chooseRole")}" placeholder="${t("chooseRole")}"></label>`;
    case "date":
    case "time":
      return b(
        id,
        id + "Label",
        "outline",
        id === "date" ? "calendar" : "clock",
      );
    case "drop":
      return h`<div class="drop stack">${b("pick", "dropLabel", "", "upload")}<input hidden type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.png"><small>${t("fileHint")}</small><div aria-live="polite"></div></div>`;
    case "segments":
    case "tabs":
      return h`<div class="stack">${strip(["day", "week", "month"], id)}<output role="${id === "tabs" ? "tabpanel" : "status"}">${t("day")}</output></div>`;
    case "chips":
      return statuses.map(
        (k) =>
          h`<button aria-pressed="${k === "sent"}" class="chip" data-act="chip">${t(k)}</button>`,
      );
    case "stat":
      return h`<div class="between wide"><div class="stack">${t("attendance")}<strong class="numeric">82%</strong><small>↑ 4%</small></div><svg width="98" height="48" role="img" aria-label="62%, 74%, 67%, 79%, 78%, 82%" viewBox="0 0 100 48"><path d="M2 42L21 18 40 32 59 8 78 10 98 2" stroke="var(--link)" stroke-linejoin="round" stroke-width="3" fill="none"/></svg></div><details><summary>${t("showData")}</summary><table><tbody>${[62, 74, 67, 79, 78, 82].map((v, n) => h`<tr><th>${n + 1}</th><td>${v}%</td></tr>`)}</tbody></table></details>`;
    case "table":
      return h`<div class="tableHost wide"></div>`;
    case "row":
      return h`<button class="wide" data-act="popover">${i("file")}${t("noteTitle")}${i("right")}</button>`;
    case "timeline":
      return h`<ol class="timeline"><li>${t("yesterday")} · ${t("sent")}</li><li>${t("today")} · ${t("review")}</li></ol>`;
    case "message":
      return h`<div class="stack messages"><span>${t("question")}</span><span>${t("answer")}</span></div>`;
    case "notice":
      return h`${i("bell")}<strong>${t("noticeTitle")}</strong>${b("read", "read", "outline")}`;
    case "qr":
      return h`<img width="124" height="124" src="assets/icons/sample.svg" alt="${t("qrText")}" loading="lazy" decoding="async">`;
    case "crumbs":
      return h`<div role="group" aria-label="${t(id)}" class="inline">${b("home", "library")}${i("right", 16)}${t("example")}</div>`;
    case "pagination":
      return h`${u("prev", "left", "previous")}<output>1 / 3</output>${u("next", "right", "next")}`;
    case "step":
      return h`<ol class="steps">${["stepOne", "stepTwo", "stepThree"].map((s, n) => h`<li><button data-act="step" aria-pressed="${n === 0}">${t(s)}</button></li>`)}</ol>`;
    case "accordion":
      return h`<details><summary>${t("question")}</summary>${t("answer")}</details>`;
    case "header":
      return h`<div class="between wide"><h3>${t("notes")}</h3>${b("add", "add", "primary", "plus")}</div>`;
    case "sidebar":
      return b("home", "overview", "selected wide", "grid");
    case "bottom":
      return h`<div role="group" aria-label="${t(id)}" class="inline">${["home", "book", "calendar"].map((icon, n) => u("jump", icon, ["overview", "notes", "schedule"][n], ["buttons", "row", "date"][n]))}</div>`;
    case "kbd":
      return h`<kbd>Ctrl</kbd> + <kbd>K</kbd>`;
    case "toast":
      return b("save", "saveNote", "primary", "save");
    case "banner":
      return h`<div class="banner">${i("info")}${t("noticeText")}${u("dismiss", "close", "dismiss")}</div>`;
    case "alert":
      return h`<div class="banner late" role="alert">${i("alert")}${t("required")}</div>`;
    case "skeleton":
      return h`<div class="bones" role="status" aria-label="${t("loadingText")}"><b></b><span></span><span></span></div>${full ? h`<div class="bones cardBone"></div><div class="bones rowBone"><span></span><span></span><span></span></div>` : ""}`;
    case "empty":
    case "error":
      return h`<div class="stack center">${id === "empty" ? h`<svg width="64" height="44" viewBox="0 0 64 44" aria-hidden="true"><defs><linearGradient id="${uid}"><stop stop-color="var(--wash)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs><path d="M6 6h20l6 6h24v26H6z" fill="url(#${uid})" stroke="var(--link)" stroke-width="2"/></svg>` : i("alert", 24)}${t(id + "Text")}${id === "error" ? h`<small>${t("errorHint")} · ID ${uid}</small>${b("retry", "retry", "outline", "refresh")}` : b("jump", "upload", "primary", "upload", "drop")}</div>`;
    case "tooltip":
      return u("save", "save", "tip");
    case "popover":
    case "menu":
    case "context":
      return b(
        id,
        id === "context" ? "rightClick" : id,
        "outline",
        id === "menu" ? "down" : "more",
      );
    case "drawer":
    case "modal":
    case "sheet":
    case "confirm":
    case "palette":
      return b(id, "openDemo", "outline", "expand");
  }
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
