import { html as h, render } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { tool, btn } from "./controls.js";
import { roles } from "./gallery.js";
/** Manage a single transient menu, listbox or picker within its owning dialog. */
export function pickers(root, signal) {
  let popup, trigger, controller;
  function close(focus = true) {
    if (!popup) return;
    controller.abort();
    popup.remove();
    popup = null;
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-controls");
    if (focus) trigger.focus();
  }
  function open(anchor, kind, query = "") {
    close(false);
    trigger = anchor;
    controller = new AbortController();
    const opts = { signal: controller.signal };
    popup = document.createElement("div");
    popup.className = "popup stack";
    popup.id = "options";
    const mode = anchor.closest("section[data-theme]")?.dataset.theme;
    if (mode) popup.dataset.theme = mode;
    anchor.setAttribute("aria-expanded", "true");
    anchor.setAttribute("aria-controls", popup.id);
    (anchor.closest("dialog") || root).append(popup);
    function place() {
      const r = anchor.getBoundingClientRect(),
        w = popup.offsetWidth,
        height = popup.offsetHeight;
      popup.style.left =
        Math.max(8, Math.min(innerWidth - w - 8, r.left)) + "px";
      popup.style.top =
        Math.max(
          8,
          r.bottom + height + 8 > innerHeight
            ? r.top - height - 4
            : r.bottom + 4,
        ) + "px";
    }
    const combo = kind === "combo";
    const list = combo || kind === "select";
    let day = anchor.dataset.day
      ? new Date(Number(anchor.dataset.day))
      : new Date();
    function calendar() {
      const year = day.getFullYear(),
        month = day.getMonth(),
        days = new Date(year, month + 1, 0).getDate();
      render(
        popup,
        h`<div class="between">${tool("before", "left", "previous")}${day.toLocaleDateString(t("dateFormat"), { month: "long", year: "numeric" })}${tool("after", "right", "next")}</div>
 <div class="days">${Array.from({ length: 7 }, (_, n) => h`<small>${new Date(2023, 0, n + 1).toLocaleDateString(t("dateFormat"), { weekday: "short" })}</small>`)}${Array.from({ length: days }, (_, n) => h`<button style="grid-column:${new Date(year, month, n + 1).getDay() + 1}" data-day="${n + 1}" aria-label="${new Date(year, month, n + 1).toDateString()}">${n + 1}</button>`)}</div>`,
      );
      place();
    }
    if (kind === "date") {
      popup.classList.add("calendar");
      calendar();
    } else if (kind === "time")
      render(
        popup,
        h`<div class="inline">${["hour", "minute"].map((v, n) => h`<label>${t(v)}<input type="number" min="0" max="${n ? 59 : 23}" value="0" required></label>`)}</div>${btn("done", "done", "primary")}`,
      );
    else if (kind === "popover")
      render(
        popup,
        h`<strong>${t("noteTitle")}</strong>${t("noticeText")}${btn("close", "close")}`,
      );
    else {
      popup.setAttribute("role", list ? "listbox" : "menu");
      popup.setAttribute("aria-label", t(list ? "roles" : "menu"));
      const keys = list
        ? roles.filter((k) => t(k).toLowerCase().includes(query.toLowerCase()))
        : ["edit", "save", "confirm"];
      render(
        popup,
        keys.length
          ? keys.map(
              (k) =>
                h`<button role="${list ? "option" : "menuitem"}" data-key="${k}">${t(k === "confirm" ? "remove" : k)}</button>`,
            )
          : t("nothing"),
      );
    }
    place();
    const buttons = () => [...popup.querySelectorAll("button,input")];
    if (list)
      buttons().forEach((el) =>
        el.setAttribute(
          "aria-selected",
          el.textContent ===
            (combo ? anchor.value : anchor.querySelector("span").textContent),
        ),
      );
    if (!combo) buttons()[0]?.focus();
    popup.addEventListener(
      "click",
      (e) => {
        const el = e.target.closest("button");
        if (!el) return;
        e.stopPropagation();
        const { act, key, day: num } = el.dataset;
        if (act === "before" || act === "after") {
          day.setDate(1);
          day.setMonth(day.getMonth() + (act === "after" ? 1 : -1));
          calendar();
          popup.querySelector("[data-act=" + act + "]").focus();
          return;
        }
        if (num) {
          day.setDate(+num);
          anchor.dataset.day = day.getTime();
          anchor.textContent = day.toLocaleDateString(t("dateFormat"));
        }
        if (act === "done") {
          const inputs = [...popup.querySelectorAll("input")];
          const bad = inputs.find((x) => !x.validity.valid);
          if (bad) {
            bad.setAttribute("aria-invalid", "true");
            bad.focus();
            return;
          }
          anchor.textContent = inputs
            .map((x) => String(+x.value).padStart(2, "0"))
            .join(":");
        }
        if (list) {
          if (combo) anchor.value = t(key);
          else anchor.querySelector("span").textContent = t(key);
        }
        close();
        if (key && !list)
          anchor.dispatchEvent(
            new CustomEvent("action", { bubbles: true, detail: key }),
          );
      },
      opts,
    );
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (!popup.contains(e.target) && e.target !== anchor) close(false);
      },
      opts,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        if (combo && e.target === anchor && e.key === "Enter") {
          e.preventDefault();
          buttons()[0]?.click();
          return;
        }
        if (e.key === "Tab" && kind !== "time") {
          close();
          return;
        }
        if (
          e.target.type === "number" ||
          (combo &&
            e.target === anchor &&
            !["ArrowDown", "ArrowUp"].includes(e.key)) ||
          ![
            "ArrowLeft",
            "ArrowRight",
            "ArrowDown",
            "ArrowUp",
            "Home",
            "End",
          ].includes(e.key)
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        const items = buttons(),
          index = items.indexOf(e.target),
          len = items.length;
        const step = kind === "date" ? 7 : 1;
        const next = {
          ArrowDown: index + step,
          ArrowUp: index < 0 ? len - 1 : index - step,
          ArrowLeft: index - 1,
          ArrowRight: index + 1,
          Home: 0,
          End: len - 1,
        }[e.key];
        items[(next + len) % len]?.focus();
      },
      { ...opts, capture: true },
    );
    document.addEventListener(
      "focusin",
      (e) => {
        if (!popup.contains(e.target) && e.target !== anchor) close(false);
      },
      opts,
    );
    window.addEventListener("resize", () => close(), opts);
    document.addEventListener(
      "scroll",
      (e) => {
        if (!popup.contains(e.target)) place();
      },
      { ...opts, capture: true },
    );
  }
  signal.addEventListener("abort", () => close(false));
  return { open, close };
}
