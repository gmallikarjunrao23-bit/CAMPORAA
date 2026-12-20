import { t as translate } from "../../i18n/en.js";
import {
  h,
  render,
  toast,
  empty,
  field,
  send,
  submit,
  dialog,
} from "../../ui/app.js";
import { modes } from "../../ui/controls.js";
import { remember, session } from "../../core/auth.js";
import {
  act,
  actions,
  chips,
  title,
  editor,
  textArea,
  confirmAction,
  fmt,
  days,
  dayName,
} from "./tools.js";
const staff = (user) => user.role !== "student";
/** Read, publish and moderate announcements according to Track A permissions. */
export async function announcements(ctx) {
  const { host, user, api, refresh } = ctx;
  const data = await api("/announcements");
  let tab = 0;
  function draw() {
    const rows = data.filter((r) => !tab || !r.seen);
    const groups = [...new Set(rows.map((r) => r.created.slice(0, 10)))];
    render(
      host,
      h`<div class="row">${chips([translate("app.all"), translate("app.unread")], tab, "tab")}${data.some((n) => !n.seen) ? act("seen", translate("app.mark.all.as.read")) : ""}${staff(user) ? act("compose", translate("app.new.announcement"), "", "primary", "plus") : ""}</div>
 ${groups.length ? groups.map((day) => h`<section class="card"><h2>${fmt(day)}</h2>${rows.filter((r) => r.created.startsWith(day)).map((r) => h`<details><summary><span>${!r.seen ? h`<span class="badge sent">${translate("app.new")}</span>` : ""} ${r.title}</span></summary><p class="prose">${r.body}</p><div class="between"><small>${r.author} · ${r.created}</small>${user.role === "admin" ? act("remove", translate("app.delete"), r.id, "danger") : ""}</div></details>`)}</section>`) : empty(translate("app.no.announcements.here"))}`,
    );
  }
  draw();
  actions(ctx, {
    tab: (n) => {
      tab = +n;
      draw();
    },
    seen: async () => {
      await api("/announcements/seen", { body: {} });
      refresh();
    },
    compose: () =>
      editor(
        translate("app.new.announcement"),
        h`<p>${translate("app.everyone.at.your.college.will.see.this.notice")}</p>${field(translate("app.title"), "title")}${textArea(translate("app.message"), "body")}<details><summary>${translate("app.preview")}</summary><p class="prose"></p></details>`,
        translate("app.publish"),
        async (body) => {
          await api("/announcements", { body });
          refresh();
          toast(translate("app.announcement.published"));
        },
      ),
    remove: (id) =>
      confirmAction(
        translate("app.delete.announcement"),
        data.find((x) => x.id == id).title,
        async () => {
          await api("/announcements/" + id + "/delete", { body: {} });
          refresh();
          toast(translate("app.announcement.deleted"));
        },
      ),
  });
  dialog.addEventListener(
    "input",
    (e) => {
      if (e.target.form?.elements.body) {
        const f = e.target.form;
        f.querySelector("details p").textContent =
          f.elements.title.value + "\n" + f.elements.body.value;
      }
    },
    { signal: ctx.signal },
  );
}
/** Render today's periods using the device's local clock. */
export function schedule(rows) {
  const now = new Date(),
    clock = now.toTimeString().slice(0, 5);
  return rows.length
    ? rows.map((r) => {
        const live =
          now.getDay() === +r.weekday &&
          clock >= r.start.slice(0, 5) &&
          clock < r.finish.slice(0, 5);
        return h`<details class="lesson ${live?"liveLesson":""} ${r.is_break ? "break" : ""}" style="--tint:var(--${["accent", "primary", "violet", "success"][[...(r.subject || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 4]})"><summary><span><small>${r.start.slice(0, 5)} – ${r.finish.slice(0, 5)}</small><br>${r.is_break ? translate("app.break") : r.subject}${live ? h` <b class="nowFlag">${translate("pulse.now")}</b>` : ""}</span></summary><p>${[r.class_name, r.lecturer].filter(Boolean).join(" · ") || translate("app.break")}</p></details>`;
      })
    : h`<small>${translate("app.no.classes.scheduled")}</small>`;
}
/** Week grid and swipeable day list. */
export async function timetable(ctx) {
  const rows = await ctx.api("/timetable"),
    today = new Date().getDay();
  let day = today || 1,
    start;
  function draw() {
    render(
      ctx.host,
      h`<div class="row printHide">${act("today", translate("app.today"))}${act("print", translate("app.print.timetable"))}</div>
 <div class="dayTabs">${chips(
   days.map((x) => x.slice(0, 3)),
   day - 1,
   "day",
 )}</div>
 <div class="week">${days.map((d, n) => h`<section class="card ${n + 1 === day ? "selectedDay" : ""}"><h3>${d}${n + 1 === today ? " · Today" : ""}</h3>${schedule(rows.filter((x) => +x.weekday === n + 1).sort((a, b) => a.start.localeCompare(b.start)))}</section>`)}</div>${today === 0 ? h`<p>${translate("app.sunday.has.no.scheduled.periods.showing")} ${dayName(day)}.</p>` : ""}`,
    );
  }
  draw();
  actions(ctx, {
    today: () => {
      day = today || 1;
      draw();
      ctx.host
        .querySelector(".selectedDay")
        .scrollIntoView({ block: "center" });
    },
    day: (n) => {
      day = +n + 1;
      draw();
    },
    print: () => window.print(),
  });
  ctx.host.ontouchstart = (e) => (start = e.touches[0].clientX);
  ctx.host.ontouchend = (e) => {
    const diff = start - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 65) {
      day = Math.min(6, Math.max(1, day + Math.sign(diff)));
      draw();
    }
  };
}
/** Shared account preferences, including an optional password change. */
export function profile(ctx) {
  const f = ctx.host;
  render(
    f,
    h`<div class="columns"><form class="card stack" novalidate>${title(translate("app.account"))}${field(translate("app.full.name"), "name", "text", ctx.user.name)}${field(translate("app.new.password"), "password", "password", "", false, h`autocomplete="new-password" minlength="8" placeholder="${translate("app.leave.empty.to.keep.it")}"`)}<progress aria-label="${translate("app.password.strength")}" max="4" value="0"></progress>${send(translate("app.save.profile"))}</form>
 <div class="card stack"><h2>${translate("app.preferences")}</h2>${modes()}${["compact", "reduce"].map((k) => h`<label class="choice"><input type="checkbox" role="switch" data-pref="${k}" ${localStorage[k] === "yes" ? h`checked` : ""}>${k === "compact" ? translate("app.compact.layout") : translate("app.reduce.motion")}</label>`)}<p>${translate("app.these.choices.apply.to.this.browser")}</p></div></div>`,
  );
  f.onchange = (e) => {
    const k = e.target.dataset.pref;
    if (k) {
      localStorage[k] = e.target.checked ? "yes" : "no";
      document.body.classList.toggle(k, e.target.checked);
    }
  };
  const form = f.querySelector("form");
  form.oninput = () => {
    const v = form.elements.password.value;
    form.querySelector("progress").value =
      v.length >= 8
        ? 1 +
          Number(v.length >= 12) +
          Number(/\d/.test(v)) +
          Number(/[^a-z0-9]/i.test(v))
        : 0;
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    submit(form, async (body) => {
      if (!body.password) delete body.password;
      body.name = body.name.trim();
      await ctx.api("/profile", { body });
      const s = session();
      s.user.name = body.name;
      remember(s);
      ctx.refresh();
      toast(translate("app.profile.saved"));
    });
  };
}
