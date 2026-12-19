import { html as h, render } from "./core/dom.js";
import { theme } from "./core/theme.js";
import { counter, reveal, tilt, magnetic, ring } from "./core/motion.js";
import { groups, foundations, t } from "./i18n/en.js";
import { icon as i, icons } from "./ui/icons.js";
import { btn as b, tool as u, modes } from "./ui/controls.js";
import { categories, ids, specimen, overlay } from "./ui/gallery.js";
import { pickers } from "./ui/pickers.js";
import { table } from "./ui/table.js";
import { interactions } from "./ui/interactions.js";

const sections = [["components", ...foundations], groups];
const glyphs = [
  ["grid", "palette", "type", "panels", "layers", "spark", "shapes"],
  ["pointer", "form", "bell", "table", "compass", "panels"],
];
const catalog = ["components", ...foundations, ...groups];
function navigation() {
  return h`<div class="brand"><img src="assets/brand/orbit.svg" width="36" height="36" alt="">${t("systemName")}</div>
 <nav aria-label="${t("library")}">${sections.map((group, n) => h`<h2 class="caption">${t(n ? "categories" : "library")}</h2>${group.map((k, j) => h`<button data-act="section" data-value="${k}">${i(glyphs[n][j])}${t(k)}</button>`)}`)}</nav>
 <footer>${i("layers")} ${t("title")}<span>${t("version")}</span></footer>`;
}
function shell() {
  return h`<a href="${location.pathname + location.search}#content" class="skip">${t("skip")}</a><aside>${navigation()}</aside>
 <div class="workspace"><header class="top"><div class="inline">${u("nav", "menu", "open")}<span class="trail">${i("layers")}${t("title")}${i("right", 16)}</span><strong id="current"></strong></div>
 <div class="inline tools"><button data-act="palette" class="search" aria-label="${t("search")} ⌘ K">${i("search", 18)}<span>${t("search")}</span><kbd>⌘ K</kbd></button>${modes()}</div></header>
 <main tabindex="-1" id="content"><div class="hero"><div class="caption"><span></span>${t("systemName")} ${t("title")}</div><h1 tabindex="-1"></h1><p>${t("intro")}</p></div>
 <div class="toolbar"><div class="filters"></div><div class="views" role="group" aria-label="${t("mode")}">${u("grid", "grid", "grid")}${u("list", "list", "list")}</div></div>
 <div class="cards"></div></main></div><div id="toasts" aria-live="polite"></div><div id="tips" role="tooltip" hidden></div>`;
}
function card(id) {
  return h`<article data-id="${id}"><div class="between"><h2>${t(id)}</h2>${u("expand", "expand", t("expand") + " " + t(id), id)}</div><div class="demo">${specimen(id)}</div></article>`;
}
function foundation(key) {
  const examples = {
    Colors:
      "bg bg-elevated surface-1 surface-2 surface-3 text text-muted text-faint primary primary-hover accent violet success warning danger".split(
        " ",
      ),
    Typography: [
      "xl",
      "large",
      "h1",
      "h2",
      "h3",
      "body",
      "small",
      "caption",
      "numeric",
    ],
    Spacing: [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128],
    Shadows: [1, 2, 3, 4, 5],
    Motion: ["tilt", "magnetic", "reveal", "counter", "ring"],
    Icons: icons,
  };
  return examples[key].map((x) => {
    let sample;
    if (key === "Colors")
      sample = h`<div class="swatch" style="background:var(--${x})"></div><code>${getComputedStyle(document.documentElement).getPropertyValue("--" + x)}</code>`;
    if (key === "Typography")
      sample = h`<span class="${x}">${x === "numeric" ? "82%" : t("sampleText")}</span>`;
    if (key === "Spacing")
      sample = h`<div class="space" style="width:var(--s${x})"></div>${x}px`;
    if (key === "Shadows")
      sample = h`<div class="swatch" style="box-shadow:var(--shadow${x})"></div>`;
    if (key === "Icons") sample = h`${i(x, 16)}${i(x)}${i(x, 24)}`;
    if (key === "Motion")
      sample = h`<button class="primary" data-act="motion" data-value="${x}">${x === "ring" ? specimen("progress") : t("tryMotion")}</button>`;
    return h`<article><h2>${x}</h2><div class="demo">${sample}</div></article>`;
  });
}
const feedback = new Set([
  "input",
  "area",
  "select",
  "combo",
  "date",
  "time",
  "drop",
  "table",
  "buttons",
  "check",
  "radio",
  "switches",
  "progress",
  "stat",
  "avatars",
  "notice",
  "row",
  "message",
  "timeline",
  "qr",
]);
function comparison(id) {
  const interactive = ![
    "badge",
    "timeline",
    "message",
    "qr",
    "skeleton",
    "kbd",
    "alert",
  ].includes(id);
  const states = [
    "default",
    ...(interactive ? ["hover", "focus", "active", "disabled"] : []),
    ...(feedback.has(id) ? ["loading", "invalid"] : []),
    ...(id === "table" ? ["empty"] : []),
    ...(id === "input" ? ["success"] : []),
  ];
  return h`<div class="compare">${["light", "dark"].map((mode) => h`<section data-theme="${mode}"><h3>${t(mode)}</h3>${states.map((s) => h`<div class="state" data-state="${s}"><small>${t(s)}</small><div class="demo">${s === "loading" && id !== "buttons" ? specimen("skeleton", true) : specimen(id, true)}${s === "invalid" && !["table", "input"].includes(id) ? h`<small class="bad">${t(id === "drop" ? "invalidFile" : ["input", "area", "select", "combo", "date", "time", "check", "radio", "switches"].includes(id) ? "required" : "errorText")}</small>` : ""}</div></div>`)}</section>`)}</div>`;
}
/** Mount the standalone design library and release listeners and effects on teardown. */
export function mount({ root }) {
  const controller = new AbortController(),
    { signal } = controller;
  const find = (s) => root.querySelector(s);
  document.title = t("systemName") + " · " + t("title");
  render(root, shell());
  theme(root, signal);
  const picker = pickers(root, signal);
  let current = "components",
    filter = -1,
    view = "grid",
    page;
  function enhance(host, scope) {
    const stop = (fn) => scope.addEventListener("abort", fn, { once: true });
    host.querySelectorAll(".tableHost").forEach((el) => {
      const state = el.closest(".state")?.dataset.state;
      table(
        el,
        scope,
        ["empty", "invalid"].includes(state)
          ? state === "invalid"
            ? "error"
            : "empty"
          : "",
      );
    });
    host.querySelectorAll(".draw").forEach((el) => stop(ring(el, 72)));
    host.querySelectorAll("[data-act=motion]").forEach((el) => {
      if (el.dataset.value === "tilt") stop(tilt(el));
      if (el.dataset.value === "magnetic") stop(magnetic(el));
    });
    host.querySelectorAll(".state").forEach((el) => {
      const s = el.dataset.state;
      if (s === "disabled") el.querySelector(".demo").inert = true;
      if (s === "invalid")
        el.querySelectorAll("input,textarea,button").forEach((x) => {
          x.setAttribute("aria-invalid", "true");
          const error = el.querySelector("small.bad");
          if (error) {
            error.id ||=
              "error-" +
              el.closest("section").dataset.theme +
              "-" +
              host.querySelectorAll("[id^=error-]").length;
            x.setAttribute("aria-describedby", error.id);
          }
        });
      if (["disabled", "loading"].includes(s))
        el.querySelectorAll("input,button,textarea").forEach((x) => {
          x.disabled = true;
          if (s === "loading") x.setAttribute("aria-busy", "true");
        });
      if (s === "invalid" || s === "success") {
        const input = el.querySelector(".field input");
        if (input) {
          input.value = s === "invalid" ? "@" : "name@example.edu";
          input.dispatchEvent(new Event("focusout", { bubbles: true }));
        }
      }
    });
  }
  function draw(focus = false) {
    page?.abort();
    page = new AbortController();
    const group = groups.indexOf(current),
      isFoundation = foundations.includes(current);
    find("#current").textContent = t(current);
    find("h1").textContent = t(current);
    root
      .querySelectorAll("[data-act=section]")
      .forEach((el) =>
        el.setAttribute(
          "aria-current",
          el.dataset.value === current ? "page" : "false",
        ),
      );
    render(
      find(".filters"),
      current === "components"
        ? ["all", ...groups].map(
            (g, n) =>
              h`<button aria-pressed="${n - 1 === filter}" data-act="filter" data-value="${n - 1}">${t(g)}</button>`,
          )
        : b("home", "all", "", "left"),
    );
    const cards = find(".cards");
    cards.classList.toggle("list", view === "list" || current === "Typography");
    find(".views")
      .querySelectorAll("button")
      .forEach((el) =>
        el.setAttribute("aria-pressed", el.dataset.act === view),
      );
    render(
      cards,
      isFoundation
        ? foundation(current)
        : (categories[group >= 0 ? group : filter] || ids).map(card),
    );
    enhance(cards, page.signal);
    if (focus) {
      find("h1").focus();
      window.scrollTo(0, 0);
    }
  }
  function dismiss(dialog) {
    picker.close(false);
    if (dialog.contains(find("#tips"))) root.append(find("#tips"));
    dialog.close();
    dialog.remove();
    dialog.cleanup.abort();
  }
  function dialog(kind, value, source) {
    const d = document.createElement("dialog");
    d.cleanup = new AbortController();
    d.className = kind;
    const mode = source.closest("section[data-theme]")?.dataset.theme;
    if (
      mode &&
      !["expand", "palette", "modal", "sheet", "drawer"].includes(kind)
    )
      d.dataset.theme = mode;
    const title = kind === "expand" ? value : kind === "nav" ? "open" : kind;
    d.setAttribute("aria-label", t(title));
    render(
      d,
      h`<div class="between dialogTitle"><h2>${t(title)}</h2>${u("cancel", "close", "close")}</div><div class="bodyArea">${kind === "expand" ? comparison(value) : kind === "nav" ? navigation() : kind === "palette" ? h`<label class="box">${i("search")}<input type="search" autofocus placeholder="${t("search")}" aria-label="${t("search")}"></label><div class="results" aria-live="polite"></div>` : overlay(kind)}</div><div class="local" aria-live="polite"></div>`,
    );
    root.append(d);
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      dismiss(d);
    });
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom)
      )
        dismiss(d);
    });
    if (kind === "nav")
      d.querySelector('[data-value="' + current + '"]').setAttribute(
        "aria-current",
        "page",
      );
    if (kind === "sheet") {
      const bar = d.querySelector(".dialogTitle");
      let start;
      bar.onpointerdown = (e) => {
        if (!e.target.closest("button")) {
          start = e.clientY;
          bar.setPointerCapture(e.pointerId);
        }
      };
      bar.onpointermove = (e) => {
        if (start !== undefined)
          d.style.transform =
            "translateY(" + Math.max(0, e.clientY - start) + "px)";
      };
      bar.onlostpointercapture = () => {
        if (parseFloat(d.style.transform.split("(")[1]) > 64) dismiss(d);
        else d.style.transform = "";
        start = undefined;
      };
    }
    if (kind === "palette") {
      const input = d.querySelector("input");
      function search() {
        const query = input.value.trim().toLowerCase();
        const matches = [...ids, ...catalog].filter((k) =>
          t(k).toLowerCase().includes(query),
        );
        render(
          d.querySelector(".results"),
          matches.length
            ? matches.map((k) =>
                b(
                  ids.includes(k) ? "jump" : "section",
                  k,
                  "wide",
                  ids.includes(k) ? "box" : "layers",
                  k,
                ),
              )
            : t("nothing"),
        );
      }
      input.addEventListener("input", search);
      search();
    }
    d.showModal();
    enhance(d, d.cleanup.signal);
    themeButtons();
  }
  function themeButtons() {
    root
      .querySelectorAll("[data-mode-choice]")
      .forEach((el) =>
        el.setAttribute(
          "aria-pressed",
          el.dataset.modeChoice === document.documentElement.dataset.mode,
        ),
      );
  }
  function perform(el, act) {
    const value = el.dataset.value,
      d = el.closest("dialog");
    if (act === "cancel") {
      dismiss(d);
      return;
    }
    if (["section", "home", "jump"].includes(act)) {
      if (d) dismiss(d);
      if (act === "jump") return dialog("expand", value, el);
      current = act === "section" ? value : "components";
      filter = -1;
      draw(true);
      return;
    }
    if (act === "filter") {
      filter = +value;
      draw();
      find("[data-act=filter][aria-pressed=true]").focus();
      return;
    }
    if (["list", "grid"].includes(act)) {
      view = act;
      draw();
      return;
    }
    if (
      [
        "palette",
        "nav",
        "expand",
        "sheet",
        "drawer",
        "modal",
        "confirm",
        "add",
        "edit",
        "people",
      ].includes(act)
    )
      return dialog(act, value, el);
    if (["menu", "context", "popover", "date", "time", "select"].includes(act))
      return picker.open(el, act);
    if (act === "motion") {
      const cleanup =
        value === "counter"
          ? counter(el, 100)
          : value === "ring"
            ? ring(el.querySelector(".draw"), 72)
            : reveal(el);
      page.signal.addEventListener("abort", cleanup, { once: true });
    }
  }
  interactions({ root, signal, perform, dismiss, picker });
  const observer = new MutationObserver(() => {
    if (current === "Colors") draw();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  draw();
  return () => {
    observer.disconnect();
    page.abort();
    root.querySelectorAll("dialog").forEach(dismiss);
    controller.abort();
    root.replaceChildren();
  };
}
const cleanup = mount({ root: document.querySelector("#lab") });
window.addEventListener("pagehide", (e) => {
  if (!e.persisted) cleanup();
});
