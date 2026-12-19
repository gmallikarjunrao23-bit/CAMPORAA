import { t as translate } from "../../i18n/en.js";
import { h, render, toast, empty, field, select } from "../../ui/app.js";
import {
  announcements,
  timetable,
  schedule,
  profile,
} from "../shared/index.js";
import {
  act,
  actions,
  attach,
  calendar,
  calendars,
  chips,
  cutoff,
  dateKey,
  download,
  dropzone,
  editor,
  fmt,
  line,
  stat,
  table,
  textArea,
  title,
} from "../shared/tools.js";
import { attendance } from "./attendance.js";
const subject = (rows) =>
  select(
    translate("app.subject"),
    "subject_id",
    rows.map((r) => ({ ...r, name: r.name + " · " + r.class_name })),
    rows.length === 1 ? rows[0].id : "",
  );
async function dashboard({ host, api, user }) {
  const [subjects, rows, notes, work] = await Promise.all(
    ["/subjects", "/timetable", "/notes", "/assignments"].map((p) => api(p)),
  );
  const today = rows
    .filter((x) => +x.weekday === new Date().getDay())
    .sort((a, b) => a.start.localeCompare(b.start));
  render(
    host,
    h`<section class="card welcome stack"><small>${fmt(dateKey())}</small><h2>${translate("app.welcome")} ${user.name}</h2><div class="row"><a class="primary" href="#attendance">${translate("app.take.attendance")}</a><a class="outline" href="#notes">${translate("app.upload.notes")}</a><a class="outline" href="#assignments">${translate("app.assignments")}</a><a class="outline" href="#announcements">${translate("app.announce")}</a></div></section>
 <div class="tiles">${stat(translate("app.subjects"), subjects.length, "book", "attendance")}${stat(translate("app.classes.today"), today.filter((x) => !x.is_break).length, "calendar", "timetable")}${stat(translate("app.notes"), notes.length, "folder", "notes")}${stat(translate("app.assignments"), work.length, "file", "assignments")}</div>
 <div class="columns"><section class="card">${title(translate("app.today.s.classes"))}${schedule(today)}</section><section class="card">${title(translate("app.your.subjects"))}${subjects.length ? subjects.map((r) => line(r.name, r.class_name)) : empty(translate("app.no.subjects.assigned.yet"))}</section></div>`,
  );
}
async function notes(ctx) {
  const { api, host, refresh } = ctx;
  const [subjects, rows] = await Promise.all([api("/subjects"), api("/notes")]);
  render(
    host,
    h`<section class="card">${title(translate("app.class.resources"), subjects.length ? act("upload", translate("app.upload.notes"), "", "primary", "upload") : "")}${rows.length ? rows.map((n) => line(h`<strong>${n.title}</strong><br><small>${n.subject} · ${fmt(n.uploaded)}</small>`, act("file", translate("app.download"), n.id))) : empty(translate("app.no.notes.uploaded.yet"))}</section>`,
  );
  actions(ctx, {
    file: (id, b) => download(ctx, "/notes/" + id + "/file", b),
    upload: () => {
      const form = editor(
        translate("app.upload.notes"),
        h`${subject(subjects)}${field(translate("app.title"), "title")}${dropzone(true)}`,
        translate("app.upload"),
        async (data) => {
          await upload(async (file, progress) => {
            const body = new FormData();
            body.append("file", file);
            body.append("subject_id", data.subject_id);
            body.append("title", data.title + " · " + file.name);
            await api("/notes", { body, progress });
          });
          refresh();
          toast(translate("app.notes.uploaded"));
        },
      );
      const upload = attach(form);
    },
  });
}
const times = (count) =>
  Array.from({ length: count }, (_, n) => ({
    id: String(n).padStart(2, "0"),
    name: String(n).padStart(2, "0"),
  }));
async function assignments(ctx) {
  const { api, host, refresh } = ctx;
  const [subjects, work] = await Promise.all([
    api("/subjects"),
    api("/assignments"),
  ]);
  const lists = new Map();
  render(
    host,
    h`${title(translate("app.class.work"), subjects.length ? act("create", translate("app.new.assignment"), "", "primary", "plus") : "")}${work.length ? work.map((a) => h`<section class="card stack">${title(a.title, act("review", translate("app.review"), a.id))}<small>${a.subject} · Due ${a.deadline.replace("T", " ")}</small><p class="prose">${a.details}</p><div data-review="${a.id}">${translate("app.checking.submissions")}</div></section>`) : empty(translate("app.no.assignments.yet"))}`,
  );
  function review(id, filter = -1) {
    const rows = lists.get(id),
      due = cutoff(work.find((a) => a.id == id).deadline);
    const status = (r) =>
      !r.submitted
        ? translate("app.pending")
        : typeof r.submitted === "string" && cutoff(r.submitted) > due
          ? translate("app.late")
          : translate("app.submitted");
    const labels = [
      translate("app.all"),
      translate("app.submitted"),
      translate("app.pending"),
      translate("app.late"),
    ];
    const visible = rows.filter(
      (r) => filter <= 0 || status(r) === labels[filter],
    );
    render(
      host.querySelector('[data-review="' + id + '"]'),
      h`<small>${rows.filter((x) => x.submitted).length} of ${rows.length} submitted</small>${
        filter < 0
          ? ""
          : h`<div class="stack">${chips(labels, filter, "filter")}${
              visible.length
                ? table(
                    [
                      translate("app.student"),
                      translate("app.status"),
                      translate("app.submitted"),
                      translate("app.file"),
                    ],
                    visible.map((r) => [
                      r.name,
                      status(r),
                      typeof r.submitted === "string" ? r.submitted : "—",
                      r.submitted
                        ? act("file", translate("app.download"), r.id)
                        : "—",
                    ]),
                  )
                : h`<p>${translate("app.no.matching.students")}</p>`
            }</div>`
      }`,
    );
  }
  async function load(id) {
    const rows = await api("/assignments/" + id + "/submissions");
    lists.set(id, rows);
  }
  actions(ctx, {
    review: async (id) => {
      if (!lists.has(id)) await load(id);
      review(id, 0);
    },
    filter: (n, b) => review(b.closest("[data-review]").dataset.review, +n),
    file: (id, b) => download(ctx, "/submissions/" + id + "/file", b),
    create: () =>
      editor(
        translate("app.new.assignment"),
        h`${subject(subjects)}${field(translate("app.title"), "title")}${textArea(translate("app.instructions"), "details")}${calendar(translate("app.deadline"), "day")}<div class="row">${select(translate("app.hour"), "hour", times(24), "17")}${select(translate("app.minute"), "minute", times(60), "00")}</div>`,
        translate("app.publish"),
        async ({ day, hour, minute, subject_id, ...data }) => {
          const deadline = day + "T" + hour + ":" + minute;
          if (cutoff(deadline) <= Date.now())
            throw new Error(translate("app.choose.a.future.deadline"));
          await api("/assignments", {
            body: { ...data, subject_id: +subject_id, deadline },
          });
          refresh();
          toast(translate("app.assignment.published"));
        },
      ),
  });
  for (const a of work) {
    if (ctx.signal.aborted) return;
    const id = String(a.id);
    try {
      await load(id);
      if (!host.querySelector('[data-review="' + id + '"] .filters'))
        review(id);
    } catch {
      if (!ctx.signal.aborted)
        host.querySelector('[data-review="' + id + '"]').textContent =
          translate("app.count.unavailable.select.review.to.retry");
    }
  }
}
const screens = {
  dashboard,
  attendance,
  timetable,
  notes,
  assignments,
  announcements,
  profile,
};
/** Mount lecturer tools for assigned classes. */
export async function mount(ctx) {
  calendars(ctx);
  return (await screens[ctx.id](ctx)) || (() => {});
}
