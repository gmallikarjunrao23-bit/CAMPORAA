import { html as h, render } from "../core/dom.js";
import { icon as i } from "../ui/icons.js";
import { gauge, badge } from "../ui/controls.js";
import { t } from "../i18n/en.js";
import { modules, icons, brand, toggle, sections } from "./hero.js";

// These sample records live only in public product previews.
function panel(step, staff = 0) {
  const rows = staff ? t("staffRows")[staff - 1] : t("demoRows")[step];
  return h`<div class="panel" data-step="${step}">
 <div class="row"><div class="micro"><img width="24" height="24" src="assets/brand/orbit.svg" alt="">CAMPORA</div>${i("bell", 18)}</div>
 <div class="screen-title">${i(icons[step], 24)}${staff ? t("views")[staff][0] : modules[step][0]}</div>
 ${!staff && step === 0 ? h`<div class="summary">${gauge(86)}<strong>${t("attendance")}</strong></div>` : ""}
 ${step === 6 ? h`<div class="messages stack"><span>${rows[0]}</span><span>${rows[1]}</span></div>` : [0, 2].map((n) => h`<div class="row sample"><span>${i(icons[step], 16)}${rows[n]}</span>${step === 3 ? badge(n ? "sent" : "pending") : h`<b>${rows[n + 1]}</b>`}</div>`)}
 </div>`;
}
function devices() {
  return h`<div class="stage"><div class="rig"><div class="laptop"><div class="screen"></div></div><div class="phone"><div class="screen"></div></div></div><small>${t("sampleLabel")}</small></div>`;
}
function arrow(action, icon, key) {
  return h`<button data-dir="${action}" class="round" aria-label="${t(key)}" title="${t(key)}">${i(icon)}</button>`;
}
function controls() {
  return h`<div class="tools">${arrow(-1, "left", "goPrev")}<output></output>${arrow(1, "right", "goNext")}</div>`;
}
/** Render the remainder of the marketing site with the same UI primitives as the library. */
export function content() {
  const ribbon = modules.map(
    ([name], n) => h`<span>${i(icons[n])}${name}</span>`,
  );
  return h`<section id="problem"><div class="wrap"><div class="pain">${t("problems").map((k) => h`<span>${k}</span>`)}</div><div class="route"></div><h2>${t("fix")}</h2></div></section>
 <section id="how"><div class="wrap story"><div><div class="kicker">${t("how")}</div>
 <div class="rail">${modules.map(([name], n) => h`<button title="${name}" aria-label="${name}" data-step-link="${n}"><span></span></button>`)}</div>
 <div class="captionBox" aria-live="polite"></div>${controls()}</div>${devices()}</div></section>
 <div class="belt" aria-hidden="true"><div>${[ribbon, ribbon, ribbon, ribbon]}</div></div>
 <section id="features" class="wrap block"><div class="kicker">${t("features")}</div><h2>${t("featureHeading")}</h2><div class="feature-grid">${modules.map(([name, detail], n) => h`<article><div class="tile">${i(icons[n], 26)}</div><h3>${name}</h3><p>${detail}</p><a href="#how" data-see="${n}" aria-label="${t("see")} · ${name}">${t("see")}${i("arrow", 18)}</a></article>`)}</div></section>
 <section id="numbers"><div class="wrap numbers">${[7, 3, 1, 0].map((v, n) => h`<div><strong data-count="${v}">${v}</strong>${t("counts")[n]}</div>`)}</div></section>
 <section id="rolesLink" class="wrap block"><div class="kicker">${t("rolesLink")}</div><h2>${t("roleHeading")}</h2>
 <div class="choices" role="group" aria-label="${t("rolesLink")}">${t("views").map(([title], n) => h`<button data-role="${n}" aria-pressed="${n === 0}">${title}</button>`)}</div>
 <div class="roleContent" aria-live="polite"></div></section>
 <section id="faq" class="wrap block"><div><div class="kicker">${t("faq")}</div><h2>${t("faqHeading")}</h2></div><div>${t("questions").map(([q, a]) => h`<details name="faq"><summary>${q}</summary><p>${a}</p></details>`)}
 <div class="trustline">${i("shield", 24)}<div><strong>${t("trust")}</strong><p>${t("privacy")}</p></div></div></div></section>
 <footer id="start"><div class="wrap"><div class="giant">CAMPORA</div><a class="cta magnetic" href="#rolesLink">${t("finishCta")}${i("arrow")}</a>
 <div class="footnav">${brand()}<a href="#features">${t("features")}</a><a href="#faq">${t("faq")}</a><div>${toggle()}<a href="#home">${t("backTop")}${i("up", 16)}</a></div></div>
 <small>${t("project")}</small></div></footer>
 <div class="dots" aria-hidden="true">${sections.map((k) => h`<span data-dot="${k}"></span>`)}</div>
 <dialog id="preview" aria-labelledby="dialogTitle" data-lenis-prevent><div class="row"><h2 id="dialogTitle"></h2><button class="round" data-close title="${t("close")}" aria-label="${t("close")}">${i("close")}</button></div><div class="dialogBody"></div></dialog>`;
}
/** Switch devices together. Only play a module's entrance once. */
export function showStep(host, n, animate = true) {
  host.querySelectorAll(".screen").forEach((screen) => {
    render(screen, panel(n));
    screen.classList.toggle("animate", animate);
  });
  const [name, detail] = modules[n];
  render(
    host.querySelector(".captionBox"),
    h`<h2>${name}</h2><p>${detail}</p>`,
  );
  host.querySelector("output").textContent = "0" + (n + 1) + " / 07";
  host
    .querySelectorAll("[data-step-link]")
    .forEach((b, k) => b.setAttribute("aria-pressed", n === k));
}
/** Wire up the role switcher and the guided preview, with native focus restoration. */
export function previews(root, signal) {
  const dialog = root.querySelector("dialog"),
    body = dialog.querySelector(".dialogBody");
  const role = (n) => {
    const [name, ...tasks] = t("views")[n];
    root
      .querySelectorAll("[data-role]")
      .forEach((b, k) => b.setAttribute("aria-pressed", n === k));
    render(
      root.querySelector(".roleContent"),
      h`<div><h3>${name}</h3>${tasks.map((x) => h`<div class="task">${i("success")}${x}</div>`)}<button class="watch" data-tour>${i("play")}${t("tour")}</button></div><div class="roleSample">${panel([5, 0, 5][n], n)}<small>${t("sampleLabel")}</small></div>`,
    );
  };
  role(0);
  let step = 0,
    timer;
  function display() {
    render(body.querySelector(".screen"), panel(step));
    body.querySelector("output").textContent = step + 1 + " / 7";
  }
  function playback(play) {
    clearInterval(timer);
    timer = null;
    const button = body.querySelector("[data-play]");
    if (!button) return;
    if (play)
      timer = setInterval(() => {
        if (!document.hidden) {
          step = (step + 1) % 7;
          display();
          if (step === 6) playback(false);
        }
      }, 3200);
    render(button, i(play ? "pause" : "play"));
    button.title = t(play ? "pauseTour" : "playTour");
    button.setAttribute("aria-label", button.title);
  }
  dialog.addEventListener("close", () => playback(false), { signal });
  signal.addEventListener("abort", () => playback(false));
  root.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button,a");
      if (!b) return;
      const d = b.dataset;
      if ("role" in d) role(+d.role);
      if ("close" in d) dialog.close();
      if ("tour" in d || "login" in d) {
        const login = "login" in d;
        dialog.querySelector("h2").textContent = t(
          login ? "loginTitle" : "demoTitle",
        );
        render(
          body,
          login
            ? h`<p>${t("loginNote")}</p><a class="cta" href="#rolesLink" data-close>${t("seeRoles")}${i("arrow")}</a>`
            : h`<div class="screen animate"></div><div class="row">${controls()}<button class="round" data-play></button></div>`,
        );
        if (!login) {
          step = 0;
          display();
          playback(
            !matchMedia("(prefers-reduced-motion: reduce)").matches &&
              !document.body.classList.contains("paused"),
          );
        }
        dialog.showModal();
      }
      if ("play" in d) playback(!timer);
      if (d.dir && dialog.contains(b)) {
        playback(false);
        step = (step + Number(d.dir) + 7) % 7;
        display();
      }
    },
    { signal },
  );
}
