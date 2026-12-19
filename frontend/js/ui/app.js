import { t as translate } from "../i18n/en.js";
import { html as h, render } from "../core/dom.js";
import { icon as i } from "./icons.js";
import { toast } from "../core/toast.js";
export { h, render, i, toast };
export const dialog = document.querySelector("#dialog");
export const loading = h`<div class="loading" role="status"><span>${translate("app.loading")}</span><div class="bones"><b></b><span></span><span></span></div></div>`;
/** Icon control with a visible tooltip. */
export function tool(action, glyph, label, value = "") {
  return h`<button type="button" class="tool" data-do="${action}" data-id="${value}" title="${label}" aria-label="${label}">${i(glyph)}</button>`;
}
/** Standard action. */
export function button(label, action, id = "", style = "outline", glyph = "") {
  return h`<button type="button" class="${style}" data-do="${action}" data-id="${id}">${glyph ? i(glyph, 18) : ""}${label}</button>`;
}
/** Open a labelled native modal with automatic focus return. */
export function modal(title, body, cls = "") {
  if (dialog.open) dialog.close();
  dialog.className = cls;
  render(
    dialog,
    h`<div class="dialogTitle between"><h2 id="dtitle">${title}</h2>${tool("close", "close", translate("app.close"))}</div><div class="inside stack">${body}</div><div class="live local" aria-live="polite"></div>`,
  );
  dialog.setAttribute("aria-labelledby", "dtitle");
  dialog.showModal();
  dialog.querySelector("input:not([type=hidden]),textarea")?.focus();
  return dialog;
}
/** A labelled field with an inline validation region. */
export function field(
  label,
  name,
  type = "text",
  value = "",
  required = true,
  attrs = h``,
) {
  return h`<label class="control"><span>${label}</span><input name="${name}" type="${type}" value="${value}" ${required ? h`required` : ""} ${attrs} aria-describedby="err-${name}"><small id="err-${name}" class="bad"></small></label>`;
}
/** Custom listbox with keyboard operation and a hidden form value. */
export function select(
  label,
  name,
  rows,
  selected = "",
  placeholder = translate("app.choose.an.option"),
) {
  const active = rows.find((x) => String(x.id) === String(selected));
  return h`<div class="control pick"><span>${label}</span><input type="hidden" name="${name}" value="${active?.id ?? ""}"><button type="button" class="outline between" aria-expanded="false" aria-haspopup="listbox" aria-label="${label} · ${active?.name || placeholder}"><span>${active?.name || placeholder}</span>${i("down", 16)}</button><div role="listbox" aria-label="${label}" hidden>${rows.map((x) => h`<button type="button" role="option" aria-selected="${x === active}" data-value="${x.id}">${x.name}</button>`)}</div><small class="bad"></small></div>`;
}
/** Bind selection, inline validation and common modal actions once. */
export function controls(signal) {
  function shut(el, focus = false) {
    const b = el.querySelector("button");
    b.setAttribute("aria-expanded", "false");
    el.querySelector("[role=listbox]").hidden = true;
    if (focus) b.focus();
  }
  document.addEventListener(
    "click",
    (e) => {
      const pick = e.target.closest(".pick");
      document
        .querySelectorAll(".pick:has([aria-expanded=true])")
        .forEach((p) => {
          if (p !== pick) shut(p);
        });
      if (e.target.closest("[data-do=close]")) dialog.close();
      if (!pick) return;
      const btn = e.target.closest("button"),
        trigger = pick.querySelector("button"),
        list = pick.querySelector("[role=listbox]");
      if (!btn) return;
      if (btn === trigger) {
        if (!list.hidden) return shut(pick);
        list.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        (
          list.querySelector("[aria-selected=true]") || list.firstElementChild
        )?.focus();
      } else {
        const input = pick.querySelector("input");
        input.value = btn.dataset.value;
        trigger.querySelector("span").textContent = btn.textContent;
        trigger.setAttribute(
          "aria-label",
          list.getAttribute("aria-label") + " · " + btn.textContent,
        );
        for (const opt of list.children)
          opt.setAttribute("aria-selected", opt === btn);
        pick.querySelector("small").textContent = "";
        shut(pick, true);
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      const pick = e.target.closest(".pick");
      if (!pick) return;
      const opts = [...pick.querySelectorAll("[role=option]")],
        idx = opts.indexOf(e.target);
      if (idx === -1 && e.key === "ArrowDown") {
        e.preventDefault();
        pick.querySelector("button").click();
        return;
      }
      if (idx < 0) return;
      if (["Escape", "Tab"].includes(e.key)) {
        if (e.key === "Escape") e.preventDefault();
        shut(pick, true);
        return;
      }
      const n = {
        ArrowDown: idx + 1,
        ArrowUp: idx - 1,
        Home: 0,
        End: opts.length - 1,
      }[e.key];
      if (n != null) {
        e.preventDefault();
        opts[(n + opts.length) % opts.length].focus();
      }
    },
    { signal },
  );
  document.addEventListener(
    "focusout",
    (e) => {
      if (
        e.target.matches(".control input:not([type=hidden]),.control textarea")
      )
        validate(e.target);
    },
    { signal },
  );
}
function validate(input) {
  const small = input.closest(".control")?.querySelector("small.bad");
  const invalid =
    input.type === "hidden"
      ? !input.value
      : !input.validity.valid || (input.required && !input.value.trim());
  if (small)
    small.textContent = invalid
      ? input.type === "hidden"
        ? translate("app.choose.an.option.2")
        : input.validationMessage || translate("app.enter.a.value")
      : "";
  if (small) input.setAttribute("aria-invalid", !!invalid);
  return !invalid;
}
/** Validate, prevent duplicates, and surface server errors without discarding input. */
export async function submit(form, fn) {
  if (form.dataset.busy) return;
  const bad = [
    ...form.querySelectorAll("input:not(:disabled),textarea"),
  ].filter((x) => !validate(x));
  if (bad.length) {
    const el = bad[0];
    (el.type === "hidden"
      ? el.parentElement.querySelector("button")
      : el
    )?.focus();
    return;
  }
  const btn = form.querySelector("[type=submit]"),
    msg = form.querySelector(".formError");
  if (msg) msg.textContent = "";
  form.dataset.busy = "true";
  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");
  try {
    await fn(Object.fromEntries(new FormData(form)));
  } catch (err) {
    if (err.name !== "AbortError") {
      if (msg) msg.textContent = err.message;
      else toast(err.message);
    }
  } finally {
    delete form.dataset.busy;
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
  }
}
/** Consistent form footer. */
export function send(label) {
  return h`<div class="formError bad" role="alert"></div><button type="submit" class="primary">${label}${i("arrow", 18)}</button>`;
}
/** Error panel with a recovery action. */
export function failure(err) {
  return h`<div class="card empty" role="alert">${i("alert", 24)}<p>${err.message}</p>${err.requestId ? h`<small>${translate("app.request.id")} ${err.requestId}</small>` : ""}${button(translate("app.retry"), "refresh")}</div>`;
}
/** Display a purposeful empty state. */
export function empty(
  text,
  action = button(translate("app.refresh"), "refresh"),
) {
  return h`<div class="empty">${i("folder", 24)}<p>${text}</p>${action}</div>`;
}
