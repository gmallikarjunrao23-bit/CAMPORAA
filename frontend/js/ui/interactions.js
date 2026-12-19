import { html as h, render } from "../core/dom.js";
import { icon } from "./icons.js";
import { btn, tool } from "./controls.js";
import { t } from "../i18n/en.js";
function readFile(host, file) {
  if (!file) return;
  const output = host.querySelector("[aria-live]");
  if (
    file.size > 5 * 1024 * 1024 ||
    !/[.](pdf|docx?|pptx?|txt|jpg|png)$/i.test(file.name)
  ) {
    render(output, h`<small class="bad">${t("invalidFile")}</small>`);
    return;
  }
  const reader = new FileReader();
  render(
    output,
    h`<progress max="100" value="0" aria-label="${t("uploading")}"></progress>`,
  );
  const bar = output.firstChild;
  reader.onprogress = (e) => {
    if (e.total) bar.value = (e.loaded * 100) / e.total;
  };
  reader.onload = () => {
    if (!bar.isConnected) return;
    render(
      output,
      h`${/^image\/(png|jpeg)$/.test(file.type) ? h`<img src="${reader.result}" alt="${t("preview")}" width="60" height="60">` : icon("file")}${file.name} · ${file.size} B${tool("clearFile", "close", "removeFile")}<progress max="100" value="100" aria-label="${t("ready")}"></progress>`,
    );
  };
  reader.onerror = () => {
    output.textContent = t("errorText");
  };
  reader.readAsDataURL(file);
}
/** Connect keyboard, focus, pointer and file interactions to the specimen host. */
export function interactions({ root, signal, perform, dismiss, picker }) {
  const listen = (event, handler) =>
    root.addEventListener(event, handler, { signal });
  const tip = root.querySelector("#tips");
  const timers = new Set();
  let note = "";
  function toast(message, undo) {
    const host =
      [...root.querySelectorAll("dialog .local")].at(-1) ||
      root.querySelector("#toasts");
    if (host.children.length === 3) host.firstChild.remove();
    const item = document.createElement("div");
    item.className = "toast";
    render(
      item,
      h`${icon("success")}${t(message)}${undo ? btn("undo", "undo") : ""}${tool("clearToast", "close", "close")}`,
    );
    host.append(item);
    const clear = () => {
      clearTimeout(timer);
      timers.delete(timer);
      item.remove();
    };
    item.onclick = (e) => {
      const a = e.target.closest("button")?.dataset.act;
      if (a === "undo") {
        undo();
        toast("undoText");
      }
      if (a) clear();
    };
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!item.matches(":focus-within,:hover")) clear();
      else {
        const leave = () => {
          if (!item.matches(":focus-within,:hover")) clear();
        };
        item.onpointerleave = leave;
        item.onfocusout = () => queueMicrotask(leave);
      }
    }, 6000);
    timers.add(timer);
  }
  signal.addEventListener("abort", () => timers.forEach(clearTimeout));
  function activate(el, act) {
    tip.hidden = true;
    const demo = el.closest(".demo"),
      d = el.closest("dialog");
    if (act === "primary") {
      el.setAttribute("aria-busy", "true");
      el.disabled = true;
      const timer = setTimeout(() => {
        timers.delete(timer);
        el.disabled = false;
        el.removeAttribute("aria-busy");
        if (el.isConnected) toast("done");
      }, 700);
      timers.add(timer);
      return;
    }
    if (act === "save" || act === "remove") {
      const old = note;
      note =
        act === "remove"
          ? ""
          : (d?.querySelector(".bodyArea>textarea")?.value ?? note);
      if (d && ["confirm", "edit", "add"].includes(d.className)) dismiss(d);
      toast(act === "remove" ? "deleted" : "messageSaved", () => {
        note = old;
      });
      return;
    }
    if (act === "edit" || act === "add") {
      perform(el, act);
      if (act === "edit")
        root.querySelector("dialog.edit textarea").value = note;
      return;
    }
    if (act === "chip") {
      el.setAttribute(
        "aria-pressed",
        el.getAttribute("aria-pressed") !== "true",
      );
      return;
    }
    if (act === "pick") {
      demo.querySelector("input").click();
      return;
    }
    if (act === "clearFile") {
      demo.querySelector("input").value = "";
      demo.querySelector("[aria-live]").replaceChildren();
      return;
    }
    if (act === "strip" || act === "step") {
      const group = el.closest(".segments,.tabs,.steps");
      const buttons = [...group.querySelectorAll("button")];
      group.style.setProperty("--index", buttons.indexOf(el));
      buttons.forEach((x) => {
        if (x.role === "tab") {
          x.tabIndex = x === el ? 0 : -1;
          x.setAttribute("aria-selected", x === el);
        } else x.setAttribute("aria-pressed", x === el);
      });
      if (demo.querySelector("output"))
        demo.querySelector("output").textContent = el.textContent;
      return;
    }
    if (act === "prev" || act === "next") {
      const out = demo.querySelector("output");
      out.textContent =
        ((+out.textContent[0] + (act === "next" ? 3 : 1)) % 3) + 1 + " / 3";
      return;
    }
    if (["retry", "read", "dismiss"].includes(act)) {
      const original = [...demo.childNodes];
      const reset = document.createElement("button");
      reset.textContent = t("reset");
      reset.onclick = () => {
        demo.replaceChildren(...original);
        el.focus();
      };
      demo.replaceChildren(t(act === "retry" ? "retryDone" : "allRead"), reset);
      reset.focus();
      return;
    }
    perform(el, act);
  }
  listen("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el) activate(el, el.dataset.act);
  });
  listen("action", (e) => activate(e.target, e.detail));
  listen("contextmenu", (e) => {
    const el = e.target.closest("[data-act=context]");
    if (el) {
      e.preventDefault();
      activate(el, "context");
    }
  });
  listen("focusout", (e) => {
    const input = e.target;
    if (input.type !== "email") return;
    const valid = input.validity.valid;
    input.setAttribute("aria-invalid", !valid);
    const field = input.closest(".field");
    field.querySelector("small").textContent = t(
      valid ? "valid" : "emailError",
    );
    render(
      field.querySelector(".suffix"),
      icon(valid ? "success" : "alert", 16),
    );
  });
  listen("change", (e) => {
    const el = e.target;
    if (el.type === "file") readFile(el.closest(".drop"), el.files[0]);
    if (el.role === "switch")
      el.nextElementSibling.textContent = t(el.checked ? "on" : "off");
  });
  listen("input", (e) => {
    const el = e.target;
    if (el.tagName === "TEXTAREA") {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + 4 + "px";
    }
    if (el.role === "combobox") picker.open(el, "combo", el.value);
    if (el.type === "range") {
      const host = el.closest(".demo");
      const gauge = host.querySelector(".gauge");
      gauge.setAttribute("aria-valuenow", el.value);
      gauge.querySelector("strong").textContent = el.value + "%";
      host.querySelector(".bar .between").lastChild.textContent =
        el.value + "%";
      host.querySelector("progress").value = el.value;
      const path = gauge.querySelector(".draw");
      path.getAnimations().forEach((a) => a.cancel());
      path.style.strokeDashoffset = 100 - el.value;
    }
  });
  for (const name of ["dragover", "dragleave", "drop"])
    listen(name, (e) => {
      const host = e.target.closest(".drop");
      if (!host) return;
      e.preventDefault();
      host.classList.toggle("drag", name === "dragover");
      if (name === "drop") readFile(host, e.dataTransfer.files[0]);
    });
  document.addEventListener(
    "keydown",
    (e) => {
      const el = e.target,
        key = e.key;
      if (key === "Escape") tip.hidden = true;
      if (
        (key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) ||
        (key === "/" && !el.matches("input,textarea"))
      ) {
        e.preventDefault();
        if (!root.querySelector(".palette")) perform(el, "palette");
        return;
      }
      if (
        el.role === "combobox" &&
        key === "ArrowDown" &&
        el.getAttribute("aria-expanded") !== "true"
      ) {
        e.preventDefault();
        picker.open(el, "combo", el.value);
        root.querySelector("#options button")?.focus();
        return;
      }
      if (
        el.closest(".palette") &&
        ["ArrowDown", "ArrowUp", "Enter"].includes(key)
      ) {
        const options = [
          ...el.closest(".palette").querySelectorAll(".results button"),
        ];
        if (key === "Enter") {
          if (el.type === "search") {
            e.preventDefault();
            options[0]?.click();
          }
          return;
        }
        e.preventDefault();
        options[
          (options.indexOf(el) +
            (key === "ArrowDown" ? 1 : -1) +
            options.length) %
            options.length
        ]?.focus();
      }
      const group = el.closest(".tabs,.steps,.segments");
      if (group && ["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) {
        e.preventDefault();
        const items = [...group.querySelectorAll("button")];
        const next =
          key === "Home"
            ? items[0]
            : key === "End"
              ? items.at(-1)
              : items[
                  (items.indexOf(el) +
                    (key === "ArrowLeft" ? -1 : 1) +
                    items.length) %
                    items.length
                ];
        next.click();
        next.focus();
      }
    },
    { signal },
  );
  for (const event of ["pointerover", "focusin"])
    listen(event, (e) => {
      const el = e.target.closest("[data-tip]");
      if (!el) return;
      (el.closest("dialog") || root).append(tip);
      tip.textContent = el.dataset.tip;
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      tip.style.left =
        Math.max(
          4,
          Math.min(
            r.left + r.width / 2 - tip.offsetWidth / 2,
            innerWidth - tip.offsetWidth - 4,
          ),
        ) + "px";
      tip.style.top =
        (r.top > 44 ? r.top - tip.offsetHeight - 4 : r.bottom + 4) + "px";
    });
  for (const event of ["pointerout", "focusout"])
    listen(event, () => (tip.hidden = true));
  document.addEventListener("scroll", () => (tip.hidden = true), {
    capture: true,
    signal,
  });
}
