import { render } from "../core/dom.js";
import { theme } from "../core/theme.js";
import { ring } from "../core/motion.js";
import { t } from "../i18n/en.js";
import { icon } from "../ui/icons.js";
import { hero } from "./hero.js";
import { scene } from "./scene3d.js";
import { content, previews } from "./mockups.js";
import { scrolling } from "./scroll.js";

/** Mount the public page independently of authenticated application code. */
export function mount({ root }) {
  const controller = new AbortController(),
    { signal } = controller;
  render(root, hero());
  const more = document.createElement("div");
  render(more, content());
  root.querySelector("main").append(more);
  const menu = root.querySelector(".mobile"),
    hamb = root.querySelector(".hamb");
  function menuOpen(open) {
    menu.hidden = !open;
    hamb.setAttribute("aria-expanded", open);
    render(hamb, icon(open ? "close" : "menu"));
    hamb.title = t(open ? "close" : "open");
    hamb.setAttribute("aria-label", hamb.title);
  }
  root.addEventListener(
    "click",
    (e) => {
      if (hamb.contains(e.target)) menuOpen(menu.hidden);
      else if (!menu.hidden) {
        menuOpen(false);
        if (e.target.closest("[data-login]")) hamb.focus();
      }
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        menuOpen(false);
        hamb.focus();
      }
    },
    { signal },
  );
  const html = document.documentElement;
  function mode() {
    const next =
      html.dataset.mode === "system"
        ? html.dataset.theme === "light"
          ? "dark"
          : "light"
        : html.dataset.mode === "dark"
          ? "light"
          : "system";
    root.querySelectorAll(".cycle").forEach((b) => {
      b.dataset.modeChoice = next;
      b.title = t("themeSwitch") + " · " + t(next);
      b.setAttribute("aria-label", b.title);
      b.removeAttribute("aria-pressed");
      render(
        b,
        icon({ light: "sun", dark: "moon", system: "monitor" }[next], 21),
      );
    });
  }
  theme(root, signal);
  mode();
  const changes = new MutationObserver(mode);
  changes.observe(html, {
    attributes: true,
    attributeFilter: ["data-theme", "data-mode"],
  });
  const stop = ring(root.querySelector(".attendance .draw"), 86);
  let visuals = new AbortController();
  const art = root.querySelector(".scene"),
    pause = root.querySelector(".pause");
  scene(art, visuals.signal);
  pause.addEventListener(
    "click",
    () => {
      const paused = document.body.classList.toggle("paused");
      pause.title = t(paused ? "motionPlay" : "motionStop");
      pause.setAttribute("aria-label", pause.title);
      render(pause, icon(paused ? "play" : "pause", 16));
      visuals.abort();
      if (!paused) {
        visuals = new AbortController();
        scene(art, visuals.signal);
      }
      root.dispatchEvent(new Event("motion"));
    },
    { signal },
  );
  previews(root, signal);
  scrolling(root, signal);
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  root.append(cursor);
  window.addEventListener(
    "pointermove",
    (e) => {
      cursor.classList.toggle(
        "over",
        !!e.target.closest("a,button,summary") && e.pointerType === "mouse",
      );
      cursor.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    },
    { signal },
  );
  return () => {
    controller.abort();
    visuals.abort();
    stop();
    changes.disconnect();
    root.replaceChildren();
  };
}
const dispose = mount({ root: document.querySelector("#site") });
window.addEventListener("pagehide", (e) => {
  if (!e.persisted) dispose();
});
