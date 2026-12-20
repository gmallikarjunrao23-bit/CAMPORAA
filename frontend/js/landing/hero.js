import { html as h } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { icon as i } from "../ui/icons.js";
import { gauge } from "../ui/controls.js";
export const icons = [
  "tasks",
  "calendar",
  "folder",
  "file",
  "broadcast",
  "grid",
  "spark",
];
export const modules = t("modules");
export const sections = [
  "home",
  "problem",
  "how",
  "features",
  "numbers",
  "rolesLink",
  "faq",
  "start",
];
/** Brand link shared across both ends of the page. */
export function brand() {
  return h`<a class="wordmark" href="#home"><img src="assets/brand/orbit.svg" width="40" height="40" alt="">CAMPORA</a>`;
}
/** Cycle the three stored modes from a single control. */
export function toggle() {
  return h`<button class="cycle" aria-label="${t("themeSwitch")}" title="${t("themeSwitch")}" data-mode-choice="dark">${i("moon", 21)}</button>`;
}
/** Render the first viewport and the static alternative to the WebGL scene. */
export function hero() {
  const words = t("hero").split(" ");
  const lines = [words.slice(0, 2), words.slice(2, 4), words.slice(4)];
  const links = ["features", "how", "rolesLink", "faq"].map(
    (k) => h`<a href="#${k}">${t(k)}</a>`,
  );
  // Marketing examples only. No student data is loaded on this page.
  const coords = [
    [26, 18],
    [88, 38],
    [10, 49],
    [86, 71],
    [48, 9],
    [49, 90],
    [90, 55],
  ];
  return h`<a class="skip" href="#content">${t("skip")}</a>
 <header><div class="wrap nav">${brand()}<nav aria-label="${t("navigation")}">${links}</nav><div class="actions">${toggle()}<a class="loginLink" href="app.html#login">${t("login")}</a><a class="cta magnetic" href="app.html#register">${t("begin")}${i("arrow", 18)}</a><button class="hamb" aria-expanded="false" aria-label="${t("open")}" title="${t("open")}">${i("menu")}</button></div></div><nav hidden class="mobile">${links}<a class="loginLink" href="app.html#login">${t("login")}</a></nav></header>
 <main id="content" tabindex="-1"><section id="home">
 <div class="wrap first"><div class="copy"><div class="eyebrow"><b></b>${t("overline")}</div>
 <h1 aria-label="${t("hero")}">${lines.map((line, n) => h`<span aria-hidden="true">${line.map((word, k) => h`<em style="--delay:${(n * 2 + k) * 75}ms">${word}</em> `)}</span>`)}</h1>
 <p>${t("pitch")}</p>
 <div class="ctas"><a class="cta magnetic" href="app.html#register">${t("begin")}${i("arrow", 20)}</a><button class="watch" data-tour>${i("play", 22)}${t("tour")}</button></div>
 <div class="trust">${i("cap", 20)}${t("built")}</div></div>
 <div class="scene" role="img" aria-label="${t("sampleLabel")}">
 <div class="aurora"></div><svg class="orbits" viewBox="0 0 700 700" aria-hidden="true">
 ${[
   [326, 175, -28],
   [303, 222, 32],
   [268, 291, -35],
   [296, 112, 12],
 ].map(
   ([rx, ry, angle], n) =>
     h`<g transform="rotate(${angle} 350 350)"><ellipse cx="350" cy="350" rx="${rx}" ry="${ry}" stroke-dasharray="${n === 2 ? "4 6" : "none"}"/><circle cx="${350 - rx}" cy="350" r="5"/><circle cx="${350 + rx}" cy="350" r="4"/></g>`,
 )}
 </svg>
 <div class="fallback"><img class="core" fetchpriority="high" src="assets/3d/campus.webp" srcset="assets/3d/campus-small.webp 640w, assets/3d/campus.webp 1500w" sizes="(max-width: 600px) 87vw, 50vw" width="600" height="600" alt="">
 ${coords.map(([x, y], n) => h`<div class="sat" data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%;--turn:${n % 2 ? 10 : -10}deg;--d:-${n}s"><div>${i(icons[n], 32)}</div><span>${modules[n][0]}</span></div>`)}</div>
 <canvas aria-hidden="true"></canvas>
 <div class="float attendance">${gauge(82)}<div><small>${t("attendance")}</small><strong>82%</strong></div></div>
 <div class="float bulletin">${i("broadcast",18)}<strong>${t("newNotice")}</strong></div>
 <div class="float tutor">${i("spark",18)}<strong>${t("app.study.assistant")}</strong><span><b></b><b></b><b></b></span></div>
 <div class="float upcoming"><span>${i("calendar", 22)}</span><div><small>${t("nextClass")} <b>${t("soon")}</b></small><strong>${t("className")}</strong></div></div>
 </div></div>
 <a class="cue" href="#problem"><span></span>${t("scroll")}</a><button class="pause" title="${t("motionStop")}" aria-label="${t("motionStop")}">${i("pause", 16)}</button>
 </section></main>`;
}
