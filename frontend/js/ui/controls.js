import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "./icons.js";
/** Render an accessible action button. */
export function btn(action, label, cls = "", glyph = "", value = "") {
  return h`<button type="button" class="${cls}" data-act="${action}" data-value="${value}">${glyph ? i(glyph, 16) : ""}${t(label)}</button>`;
}
/** Render a named icon control with an on-focus tooltip. */
export function tool(action, glyph, label, value = "") {
  return h`<button type="button" class="tool" data-act="${action}" data-value="${value}" aria-label="${t(label)}" data-tip="${t(label)}">${i(glyph, 18)}</button>`;
}
/** Render a semantic status with a non-colour cue. */
export function badge(key) {
  return h`<span class="badge ${key}"><b></b>${t(key)}</span>`;
}
/** Render a themed toggle group. */
export function modes() {
  return h`<div class="modes" role="group" aria-label="${t("themeMode")}">${["light", "dark", "system"].map((key, n) => h`<button class="tool" data-mode-choice="${key}" aria-pressed="${document.documentElement.dataset.mode === key}" aria-label="${t(key)}" data-tip="${t(key)}">${i(["sun", "moon", "monitor"][n], 18)}</button>`)}</div>`;
}
/** Render a choice using the native keyboard model. */
export function choice(type, key, checked = false, group = "") {
  const label = h`<span>${t(key)}</span>`;
  const attrs =
    type === "switch" ? h`type="checkbox" role="switch"` : h`type="${type}"`;
  return h`<label class="choice"><input ${attrs} name="${group}" ${checked ? h`checked` : ""}>${label}</label>`;
}
/** Render a labelled group with roving selection. */
export function strip(keys, cls, index = 0) {
  const tabs = cls === "tabs";
  return h`<div class="${cls}" role="${tabs ? "tablist" : "group"}" aria-label="${t("view")}" style="--count:${keys.length};--index:${index}">${keys.map((k, n) => (tabs ? h`<button role="tab" aria-selected="${n === index}" tabindex="${n === index ? 0 : -1}" data-act="strip">${t(k)}</button>` : h`<button aria-pressed="${n === index}" data-act="strip">${t(k)}</button>`))}<span></span></div>`;
}
/** Render a circular percentage indicator. */
export function gauge(value) {
  return h`<div class="gauge" role="progressbar" aria-label="${t("ring")}" aria-valuenow="${value}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="draw" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - value}" cx="32" cy="32" r="27"/></svg><strong>${value}%</strong></div>`;
}
