import { series, depth } from "./pulse.js";
import { t as translate } from "../../i18n/en.js";
import { h, i, render, toast, empty, send, submit } from "../../ui/app.js";
import { badge } from "../../ui/controls.js";
import {
  act,
  actions,
  search,
  fmt,
  chips,
  editor,
  dropzone,
  attach,
  download,
  calendars,
  line,
  title,
  stat,
  countdown,
  cutoff,
  textArea,
  confirmAction,
} from "../shared/tools.js";
import {
  schedule,
  announcements,
  timetable,
  profile,
} from "../shared/index.js";
import { attendance, percent, totals, plan, ringStat } from "./attendance.js";

const pending = (a) => !a.submitted;
function status(a) {
  return a.submitted
    ? "sent"
    : cutoff(a.deadline) < Date.now()
      ? "late"
      : "pending";
}
async function dashboard(ctx) {
  const { host, api, user } = ctx;
  const [att, week, tasks, notices] = await Promise.all(
    ["/me/attendance", "/timetable", "/assignments", "/announcements"].map(
      (k) => api(k),
    ),
  );
  const [p, t] = totals(att.subjects),
    waiting = tasks
      .filter(pending)
      .sort((a, b) => cutoff(a.deadline) - cutoff(b.deadline));
  let release;
  function draw() {
    const now = new Date(),
      hour = now.getHours(),
      today = week
        .filter((r) => +r.weekday === now.getDay())
        .sort((a, b) => a.start.localeCompare(b.start));
    const next = today.find(
      (x) =>
        !x.is_break && x.start.slice(0, 5) > now.toTimeString().slice(0, 5),
    );
    const mins = next
      ? +next.start.slice(0, 2) * 60 +
        Number(next.start.slice(3, 5)) -
        hour * 60 -
        now.getMinutes()
      : 0;
    const graphs = series(now, att.history, waiting, notices, week);
    release?.();
    render(
      host,
      h`<section class="welcome"><div><div class="caption">${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</div><h2>${translate("app.good")} ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${user.name.split(" ")[0]}</h2><p>${plan(p, t)}</p><a href="#attendance">${translate("app.view.details")} ${i("arrow", 16)}</a></div>${ringStat(p, t)}</section>
 <div class="tiles">${stat(translate("app.attendance"), t ? percent(p, t) + "%" : "—", "tasks", "attendance", graphs[0])}${stat(translate("app.pending.tasks"), waiting.length, "file", "assignments", graphs[1])}${stat(translate("app.unread.notices"), notices.filter((x) => !x.seen).length, "bell", "announcements", graphs[2])}${stat(translate("app.next.class"), next ? mins + " min" : translate("app.none.today"), "clock", "timetable", graphs[3])}</div>
 <div class="columns"><section class="card">${title(translate("app.today.s.classes"), h`<a href="#timetable">${translate("app.full.week")}</a>`)}${schedule(today)}</section>
 <section class="card">${title(translate("app.due.soon"), h`<a href="#assignments">${translate("app.view.all")}</a>`)}${waiting.length ? waiting.slice(0, 4).map((a) => line(a.title, h`<span class="badge ${status(a)}">${countdown(a.deadline)}</span>`)) : h`<p>${translate("app.nothing.due.enjoy.it")}</p>`}</section></div>
 <div class="card">${title(translate("app.latest.announcements"), h`<a href="#announcements">${translate("app.read.all")}</a>`)}${notices.length ? notices.slice(0, 3).map((n) => line(n.title, fmt(n.created))) : translate("app.no.announcements.yet")}</div>
 <div class="row quick"><a href="#ai">${i("spark")} ${translate("app.ask.ai")}</a><a href="#notes">${i("folder")} ${translate("app.open.notes")}</a><a href="#assignments">${i("upload")} ${translate("app.submit.assignment")}</a></div>`,
    );
    release = depth(host, !release);
  }
  draw();
  const timer = setInterval(() => {
    if (!host.contains(document.activeElement)) draw();
  }, 60000);
  return () => {
    clearInterval(timer);
    release?.();
  };
}
function highlight(text, q) {
  const n = text.toLowerCase().indexOf(q.toLowerCase());
  return n < 0 || !q
    ? text
    : h`${text.slice(0, n)}<mark>${text.slice(n, n + q.length)}</mark>${text.slice(n + q.length)}`;
}
async function notes(ctx) {
  const data = await ctx.api("/notes"),
    host = ctx.host;
  const subjects = [
    translate("app.all"),
    ...new Set(data.map((x) => x.subject)),
  ];
  let tab = 0,
    alpha = false,
    list = false,
    timer;
  render(
    host,
    h`<div class="row">${search(translate("app.search.notes"))}${act("sort", translate("app.newest"), "", "outline", "sort")}${act("view", translate("app.list"), "", "outline", "list")}</div><div class="subjects"></div><div class="resultsArea" aria-live="polite"></div>`,
  );
  const input = host.querySelector("input");
  function draw() {
    const q = input.value.trim();
    render(host.querySelector(".subjects"), chips(subjects, tab, "tab"));
    const rows = data
      .filter(
        (x) =>
          (!tab || x.subject === subjects[tab]) &&
          (x.title + " " + x.subject).toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) =>
        alpha
          ? a.title.localeCompare(b.title)
          : b.uploaded.localeCompare(a.uploaded),
      );
    render(
      host.querySelector(".resultsArea"),
      rows.length
        ? h`<div class="${list ? "stack" : "tiles"}">${rows.map((r) => h`<article class="card ${list ? "row" : "stack"}"><span class="tile">${i("file")}</span><div class="grow"><h3>${highlight(r.title, q)}</h3><small>${r.subject} · ${fmt(r.uploaded)}</small></div>${act("download", translate("app.download"), r.id, "outline", "download")}</article>`)}</div>`
        : empty(
            data.length
              ? translate("app.no.matches.try.another.subject")
              : translate("app.notes.appear.after.your.lecturer.uploads.them"),
          ),
    );
  }
  draw();
  input.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(draw, 200);
  };
  actions(ctx, {
    tab: (n) => {
      tab = +n;
      draw();
    },
    sort: (_, b) => {
      alpha = !alpha;
      b.textContent = alpha ? "A to Z" : translate("app.newest");
      draw();
    },
    view: (_, b) => {
      list = !list;
      b.textContent = list ? translate("app.grid") : translate("app.list");
      draw();
    },
    download: (id, b) => download(ctx, "/notes/" + id + "/file", b),
  });
  return () => clearTimeout(timer);
}
async function assignments(ctx) {
  const rows = await ctx.api("/assignments"),
    keys = ["all", "pending", "sent", "late"];
  let tab = 0;
  function draw() {
    const filtered = (k) => rows.filter((r) => k === "all" || status(r) === k);
    const list = filtered(keys[tab]);
    render(
      ctx.host,
      h`${chips(
        [
          translate("app.all"),
          translate("app.pending"),
          translate("app.submitted"),
          translate("app.overdue"),
        ].map((s, n) => s + " (" + filtered(keys[n]).length + ")"),
        tab,
        "tab",
      )}
 <p>${translate("app.late.submissions.and.replacements.are.subject.to.college.policy.the.server.confirms.acceptance")}</p>
 ${list.length ? list.map((a) => h`<section class="card stack"><div class="between"><h2>${a.title}</h2>${badge(status(a))}</div><small>${a.subject} · Due ${a.deadline}</small><span class="badge ${status(a)}">${countdown(a.deadline)}</span><details><summary>${translate("app.instructions")}</summary><p class="prose">${a.details}</p></details><ol class="timeline"><li>${translate("app.assigned")}</li><li>${a.submitted ? translate("app.submitted.2") + a.submitted : translate("app.awaiting.submission")}</li></ol>${act("submit", a.submitted ? translate("app.resubmit") : translate("app.submit.assignment"), a.id, "primary", "upload")}</section>`) : empty(translate("app.no.assignments.in.this.group"))}`,
    );
  }
  draw();
  actions(ctx, {
    tab: (n) => {
      tab = +n;
      draw();
    },
    submit: (id) => {
      const a = rows.find((x) => x.id == id);
      const form = editor(
        a.title,
        dropzone(),
        a.submitted
          ? translate("app.replace.submission")
          : translate("app.submit"),
        async () => {
          await upload((file, progress) => {
            const body = new FormData();
            body.append("file", file);
            return ctx.api("/assignments/" + id + "/submit", {
              body,
              progress,
            });
          });
          ctx.refresh();
          toast(
            h`<span class="delivered">${i("check", 18)}${translate("app.assignment.submitted")}</span>`,
          );
        },
      );
      const upload = attach(form);
    },
  });
}
function ai(ctx) {
  const { host, api, user, signal } = ctx,
    key = "chat." + user.id;
  let history = JSON.parse(sessionStorage.getItem(key) || "[]"),
    last = "",
    timer;
  const prompts = [
    translate("app.explain.a.difficult.topic"),
    translate("app.quiz.me.on.algebra"),
    translate("app.help.me.plan.revision"),
  ];
  render(
    host,
    h`<div class="chat card stack"><div class="between"><small>${translate("pulse.disclaimer")}</small>${act("clear", translate("app.clear.chat"))}</div><div class="thread stack" role="log"></div><div class="row suggestions">${prompts.map((x, n) => act("prompt", x, n))}</div><form novalidate class="stack">${textArea(translate("app.your.question"), "question", 1000)}${send(translate("app.ask.ai"))}</form></div>`,
  );
  const thread = host.querySelector(".thread"),
    form = host.querySelector("form"),
    q = form.elements.question;
  function draw() {
    render(
      thread,
      history.map(
        ([ask, answer], n) =>
          h`<div class="messages stack"><span class="ask">${ask}</span><span class="answer prose">${answer}</span></div><div class="row">${act("copy", translate("app.copy.2"), n)}${act("again", translate("app.regenerate"), n)}</div>`,
      ),
    );
    host.querySelector(".suggestions").hidden = !!history.length;
    thread.scrollTop = thread.scrollHeight;
  }
  draw();
  form.onsubmit = (e) => {
    e.preventDefault();
    submit(form, async ({ question }) => {
      if (!navigator.onLine)
        throw new Error(
          translate("app.you.re.offline.reconnect.to.ask.a.question"),
        );
      last = question.trim();
      const progress = document.createElement("p");
      progress.setAttribute("role", "status");
      progress.className = "thinking";
      progress.textContent = translate("app.thinking");
      thread.append(progress);
      thread.scrollTop = thread.scrollHeight;
      let answer;
      try {
        ({ answer } = await api("/ai", { body: { question: last } }));
      } catch (err) {
        if (err.status === 429)
          throw new Error(
            translate("app.too.many.questions.wait.a.minute.and.try.again"),
          );
        if (err.status === 503)
          throw new Error(
            translate(
              /not configured|no api key/i.test(err.message)
                ? "pulse.disabled"
                : "pulse.trouble",
            ),
          );
        throw err;
      } finally {
        progress.remove();
      }
      history.push([last, answer]);
      history = history.slice(-25);
      sessionStorage.setItem(key, JSON.stringify(history));
      q.value = "";
      draw();
      clearInterval(timer);
      if (
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !document.body.classList.contains("reduce")
      ) {
        const out = [...thread.querySelectorAll(".answer")].at(-1),
          words = answer.split(/(\s+)/);
        let n = 0;
        out.textContent = "";
        timer = setInterval(() => {
          n += 4;
          out.textContent = words.slice(0, n).join("");
          thread.scrollTop = thread.scrollHeight;
          if (n >= words.length) clearInterval(timer);
        }, 28);
      }
    });
  };
  actions(ctx, {
    prompt: (n) => {
      q.value = prompts[n];
      q.focus();
    },
    copy: async (n) => {
      await navigator.clipboard.writeText(history[n][1]);
      toast(translate("app.answer.copied"));
    },
    again: (n) => {
      q.value = history[n][0];
      form.requestSubmit();
    },
    clear: () =>
      confirmAction(
        translate("app.clear.chat"),
        translate("app.remove.this.tab.s.study.history"),
        () => {
          clearInterval(timer);
          history = [];
          sessionStorage.removeItem(key);
          draw();
        },
      ),
  });
  signal.addEventListener("abort", () => clearInterval(timer));
}
const screens = {
  dashboard,
  attendance,
  timetable,
  notes,
  assignments,
  announcements,
  ai,
  profile,
};
/** Mount the authorized student page. */
export async function mount(ctx) {
  calendars(ctx);
  return (await screens[ctx.id](ctx)) || (() => {});
}
