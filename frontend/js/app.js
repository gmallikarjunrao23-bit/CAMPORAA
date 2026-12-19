import { t as translate } from "./i18n/en.js";
import { api } from "./core/api.js";
import { session, logout } from "./core/auth.js";
import { allowed, resolve, pages } from "./core/router.js";
import { theme } from "./core/theme.js";
import { mount as auth } from "./pages/auth/index.js";
import {
  h,
  i,
  render,
  button,
  tool,
  modal,
  dialog,
  controls,
  loading,
  toast,
  failure,
} from "./ui/app.js";
import { modes } from "./ui/controls.js";

const root = document.querySelector("#app");
const lifetime = new AbortController();
for (const k of ["compact", "reduce"])
  document.body.classList.toggle(k, localStorage[k] === "yes");
controls(lifetime.signal);
let release = () => {},
  active,
  guard,
  pendingAction,
  previous;
const recentKey = (user) => "recent." + user.id;
function link(k, id) {
  return h`<a href="#${k}" title="${pages[k][0]}" aria-label="${pages[k][0]}" aria-current="${k === id ? "page" : "false"}">${i(pages[k][1])}<span>${pages[k][0]}</span></a>`;
}
function shell(ctx) {
  const { id, user, signal, api } = ctx;
  const paths = allowed(user.role),
    title = pages[id][0],
    initials = user.name
      .split(/\s+/)
      .map((x) => x[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const recent = JSON.parse(sessionStorage.getItem(recentKey(user)) || "[]")
    .filter((k) => paths.includes(k) && k !== id)
    .slice(0, 3);
  sessionStorage.setItem(recentKey(user), JSON.stringify([id, ...recent]));
  render(
    root,
    h`<a class="skip" href="#page">${translate("app.skip.to.content")}</a>
 <div class="shell ${localStorage.rail === "small" ? "narrow" : ""}">
 <aside><a class="mark" href="./" aria-label="CAMPORA home"><img src="assets/brand/orbit.svg" alt="" width="36" height="36"><span>CAMPORA</span></a>
 <nav>${paths.map((k) => link(k, id))}</nav>
 ${button(translate("app.quick.tour"), "tour", "", "walk", "compass")}${button(translate("app.log.out"), "logout", "", "walk", "logout")}</aside>
 <div class="workspace"><header class="between"><div class="inline">${tool("collapse", "sidebar", translate("app.toggle.sidebar"))}<span class="role">${user.role}</span>${i("right", 16)}<strong>${title}</strong></div>
 <div class="inline"><button class="finder" data-do="palette" aria-label="${translate("app.search")}" title="${translate("app.search")}">${i("search")}<span>${translate("app.search")}</span><kbd>⌘ K</kbd></button>${modes()}<div class="bell">${tool("bell", "bell", translate("app.notifications"))}<b hidden></b></div><button class="avatar" data-do="profile" title="${translate("app.account")}" aria-label="${translate("app.account")}">${initials}</button></div></header>
 <div id="network" role="status"></div>
 <main id="page"><h1 tabindex="-1">${title}</h1><div class="outlet">${loading}</div></main>
 <nav class="bottom">${paths.slice(0, 4).map((k) => link(k, id))}<button data-do="more">${i("menu")}${translate("app.more")}</button></nav></div></div>`,
  );
  ctx.host = root.querySelector(".outlet");
  ctx.setGuard = (fn) => {
    if (!signal.aborted) guard = fn;
  };
  root.querySelector(".skip").onclick = (e) => {
    e.preventDefault();
    root.querySelector("h1").focus();
  };
  if (
    ["notes", "assignments", "announcements", "people", "reports"].includes(id)
  ) {
    let origin = null;
    ctx.host.addEventListener(
      "touchstart",
      (e) => {
        origin = window.scrollY === 0 ? e.touches[0].clientY : null;
      },
      { signal, passive: true },
    );
    ctx.host.addEventListener(
      "touchend",
      (e) => {
        if (
          origin !== null &&
          e.changedTouches[0].clientY - origin > 110 &&
          !dialog.open
        )
          route();
        origin = null;
      },
      { signal, passive: true },
    );
  }
  function network() {
    const host = root.querySelector("#network");
    render(
      host,
      navigator.onLine
        ? ""
        : h`<div class="banner">${translate("app.you.re.offline.reconnect.to.refresh.your.records")}${button(translate("app.retry"), "refresh")}</div>`,
    );
  }
  network();
  for (const type of ["offline", "online"])
    window.addEventListener(type, network, { signal });
  let notices = [];
  async function poll() {
    if (document.hidden || !navigator.onLine)
      return new Error(translate("app.reconnect.to.check.notifications"));
    try {
      notices = await api("/announcements");
      const dot = root.querySelector(".bell b"),
        n = notices.filter((x) => !x.seen).length;
      dot.hidden = !n;
      dot.textContent = n;
      root
        .querySelector("[data-do=bell]")
        .setAttribute(
          "aria-label",
          translate("app.notifications.2") + n + " unread",
        );
    } catch (err) {
      return err;
    }
  }
  const interval = setInterval(poll, 60000);
  poll();
  async function bell() {
    modal(translate("app.notifications"), loading);
    const content = dialog.querySelector(".inside");
    const err = await poll();
    if (!content.isConnected || signal.aborted) return;
    if (err) {
      render(content, failure(err));
      return;
    }
    render(
      content,
      notices.length
        ? notices.map(
            (n) =>
              h`<a class="line" href="#announcements"><span>${n.seen ? "" : translate("app.new.2")}${n.title}</span><small>${n.created?.slice(0, 10)}</small></a>`,
          )
        : translate("app.no.announcements.yet"),
    );
    if (notices.some((x) => !x.seen)) {
      await api("/announcements/seen", { body: {} });
      await poll();
    }
  }
  function palette() {
    const d = modal(
      translate("app.quick.search"),
      h`<input class="searchBox" aria-label="${translate("app.search.pages.and.actions")}" placeholder="${translate("app.find.a.page.or.action")}"><div class="hits stack" aria-live="polite"></div>`,
    );
    const input = d.querySelector("input"),
      hits = d.querySelector(".hits");
    let people = [];
    function draw() {
      const q = input.value.toLowerCase().trim();
      const match = (name) => {
        let pos = 0;
        for (const c of name.toLowerCase()) if (c === q[pos]) pos++;
        return pos === q.length;
      };
      const group = (label, items) =>
        items.length ? h`<strong>${label}</strong>${items}` : "";
      const actions = {
        lecturer: [
          [translate("app.mark.attendance"), "attendance"],
          [translate("app.upload.note"), "notes", "upload"],
          [translate("app.new.assignment"), "assignments", "create"],
        ],
        student: [
          [translate("app.ask.ai"), "ai"],
          [translate("app.submit.coursework"), "assignments"],
        ],
        admin: [
          [translate("app.add.user"), "people", "add"],
          [translate("app.view.reports"), "reports"],
        ],
      }[user.role];
      const rows = [
        group(translate("app.recent"), q ? [] : recent.map((k) => link(k, id))),
        group(
          translate("app.pages"),
          paths.filter((k) => match(pages[k][0])).map((k) => link(k, id)),
        ),
        group(
          translate("app.actions"),
          actions
            .filter(([a]) => match(a))
            .map(
              ([a, k, action]) =>
                h`<a href="#${k}" data-launch="${action}">${a}</a>`,
            ),
        ),
        group(
          translate("app.people"),
          q
            ? people
                .filter((p) => match(p.name))
                .slice(0, 8)
                .map(
                  (p) =>
                    h`<a href="#people" data-person="${p.name}">${p.name} · ${p.role}</a>`,
                )
            : [],
        ),
      ];
      render(
        hits,
        rows.some(Boolean)
          ? rows
          : translate("app.no.matches.try.a.shorter.search"),
      );
    }
    input.oninput = draw;
    draw();
    if (user.role === "admin")
      api("/admin/users")
        .then((rows) => {
          people = rows;
          if (input.isConnected) {
            const index = [...hits.querySelectorAll("a")].indexOf(
              document.activeElement,
            );
            draw();
            if (index >= 0) hits.querySelectorAll("a")[index]?.focus();
          }
        })
        .catch(() => {});
    d.onkeydown = (e) => {
      const links = [...hits.querySelectorAll("a")],
        idx = links.indexOf(e.target);
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        links[
          (idx + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length
        ]?.focus();
      }
      if (e.key === "Enter" && e.target === input) links[0]?.click();
    };
    d.addEventListener("close", () => (d.onkeydown = null), { once: true });
  }
  const tourKey = "tour." + user.role + "." + user.id;
  function tour(n = 0) {
    const steps = [
      {
        student: [
          translate("app.your.day"),
          translate(
            "app.check.attendance.classes.and.upcoming.deadlines.on.your.dashboard",
          ),
        ],
        lecturer: [
          translate("app.your.classes"),
          translate(
            "app.open.attendance.and.choose.a.subject.use.p.and.a.to.mark.each.student",
          ),
        ],
        admin: [
          translate("app.your.college"),
          translate(
            "app.open.people.to.manage.accounts.and.reports.to.export.attendance",
          ),
        ],
      }[user.role],
      [
        translate("app.quick.search"),
        translate("app.press.ctrl.or.command.k.to.find.pages.and.actions"),
      ],
      [
        translate("app.notifications"),
        translate("app.open.the.bell.for.new.announcements"),
      ],
      [
        translate("app.your.profile"),
        translate(
          "app.update.your.name.password.and.preferences.from.your.profile",
        ),
      ],
    ];
    localStorage.setItem(tourKey, "done");
    modal(
      steps[n][0],
      h`<small>${translate("app.step")} ${n + 1} of 4</small><p>${steps[n][1]}</p><div class="between">${button(translate("app.skip"), "close")}${button(n === 3 ? translate("app.finish") : translate("app.next"), "advance", n, "primary")}</div>`,
    );
    dialog.querySelector("[data-do=advance]").onclick = () =>
      n === 3 ? dialog.close() : tour(n + 1);
  }
  const actions = {
    bell,
    palette,
    tour: () => tour(),
    collapse: () => {
      localStorage.rail = root
        .querySelector(".shell")
        .classList.toggle("narrow")
        ? "small"
        : "full";
    },
    logout: () => {
      if (!guard || guard()) logout();
    },
    more: () =>
      modal(
        translate("app.more"),
        h`<nav class="stack">${paths.slice(4).map((k) => link(k, id))}${modes()}${button(translate("app.quick.tour"), "tour")}${button(translate("app.log.out"), "logout")}</nav>`,
        "sheet",
      ),
    profile: () =>
      modal(
        user.name,
        h`<p class="role">${user.role}</p>${link("profile", id)}${modes()}${button(translate("app.log.out"), "logout")}`,
      ),
  };
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button,a");
      if (!b) return;
      if (b.hash && dialog.contains(b)) {
        pendingAction = b.dataset.launch;
        if (b.dataset.person)
          sessionStorage.setItem("person", b.dataset.person);
        dialog.close();
        if (b.hash === location.hash) route();
      }
      if (Object.hasOwn(actions, b.dataset.do))
        Promise.resolve(actions[b.dataset.do]()).catch((err) =>
          toast(err.message),
        );
    },
    { signal },
  );
  let prefix = 0;
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        document.querySelector("dialog[open]") ||
        e.target.matches("input,textarea,[contenteditable]")
      )
        return;
      const k = e.key.toLowerCase();
      if (k === "/" || (k === "k" && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        palette();
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const dest = {
        d: "dashboard",
        a: "attendance",
        t: "timetable",
        n: "notes",
      }[k];
      if (Date.now() - prefix < 1000 && paths.includes(dest)) {
        location.hash = dest;
        prefix = 0;
        return;
      }
      if (k === "g") prefix = Date.now();
      if (k === "t")
        root
          .querySelector(
            '[data-mode-choice="' +
              (document.documentElement.dataset.theme === "dark"
                ? "light"
                : "dark") +
              '"]',
          )
          .click();
      if (k === "?")
        modal(
          translate("app.keyboard.shortcuts"),
          h`<p>${translate("app.ctrl.cmd.k.or.search")}</p><p>G D · Dashboard<br>G A · Attendance<br>G T · Timetable<br>G N · Notes</p><p>T · Theme<br>${translate("app.esc.close")}</p>`,
        );
    },
    { signal },
  );
  if (!localStorage.getItem(tourKey)) tour();
  return () => clearInterval(interval);
}
async function route() {
  const launch = pendingAction;
  pendingAction = null;
  if (guard && !guard()) {
    history.replaceState(null, "", previous);
    return;
  }
  guard = null;
  active?.abort();
  release();
  release = () => {};
  dialog.close();
  dialog.replaceChildren();
  active = new AbortController();
  const { signal } = active,
    user = session()?.user,
    id = resolve(user);
  previous = "#" + id;
  if (previous !== location.hash) history.replaceState(null, "", previous);
  document.title =
    (pages[id]?.[0] ||
      (id === "login"
        ? translate("app.log.in")
        : translate("app.create.account"))) + " · CAMPORA";
  const ctx = {
    root,
    id,
    user,
    signal,
    api: (path, opts) => api(path, { ...opts, signal }),
    refresh: route,
  };
  if (user) release = shell(ctx);
  else release = auth(ctx);
  theme(document.body, signal);
  window.scrollTo(0, 0);
  if (!dialog.open) root.querySelector("h1").focus({ preventScroll: true });
  if (!user) return;
  try {
    const page = await import("./pages/" + user.role + "/index.js");
    if (signal.aborted) return;
    const stop = await page.mount(ctx);
    if (signal.aborted) stop?.();
    else {
      if (launch) ctx.host.querySelector("[data-act=" + launch + "]")?.click();
      const clean = release;
      release = () => {
        stop?.();
        clean();
      };
    }
  } catch (err) {
    if (!signal.aborted) render(ctx.host, failure(err));
  }
}
window.addEventListener("hashchange", route);
window.addEventListener("signout", () => {
  guard = null;
  document.querySelector("#toasts").replaceChildren();
});
window.addEventListener("beforeunload", (e) => {
  if (guard) {
    e.preventDefault();
    e.returnValue = "";
  }
});
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-do=refresh]")) route();
});
route();
