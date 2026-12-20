import { t as translate } from "../../i18n/en.js";
import { h, render, toast, empty, field, select } from "../../ui/app.js";
import { announcements, profile } from "../shared/index.js";
import {
  act,
  actions,
  csv,
  dateKey,
  editor,
  line,
  search,
  chips,
  ordering,
  stat,
  table,
  title,
} from "../shared/tools.js";
import { people } from "./people.js";
import { timetable } from "./timetable.js";
const percent = (r) =>
  r.total ? Math.round((1000 * r.present) / r.total) / 10 + "%" : "—";
const headers = [
  translate("app.student"),
  translate("app.present"),
  translate("app.total"),
  translate("app.attendance"),
];
const values = (x) => [x.name, x.present, x.total, percent(x)];
// Derived from per-student totals. Missing data stays outside percentage bands.
const bandLabels = [
  translate("staff.band0"),
  translate("staff.band1"),
  translate("app.below.60"),
  translate("app.no.records"),
];
function band(x) {
  return !x.total
    ? 3
    : x.present / x.total >= 0.75
      ? 0
      : x.present / x.total >= 0.6
        ? 1
        : 2;
}
function chart(rows) {
  const bands = [0, 0, 0, 0];
  for (const x of rows) bands[band(x)]++;
  const recorded = rows.length - bands[3];
  const edges = bands.map(
    (_, n) =>
      (100 * bands.slice(0, n + 1).reduce((x, y) => x + y, 0)) /
      (rows.length || 1),
  );
  return h`<section class="card stack distribution"><h2>${translate("app.attendance.distribution")}</h2>
 <div class="summaryBand"><div aria-hidden="true" class="wheel" style="--good:${edges[0]}%;--watch:${edges[1]}%;--risk:${edges[2]}%"></div><div><strong>${recorded} / ${rows.length}</strong><small>${translate("staff.records")}</small></div></div>
 ${bandLabels.map((name, n) => h`<div><div class="between"><span>${name}</span><strong>${bands[n]}</strong></div><progress aria-label="${name}" max="${rows.length || 1}" value="${bands[n]}"></progress></div>`)}</section>`;
}
async function dashboard({ host, api }) {
  const [rows, users, classes] = await Promise.all(
    ["/admin/report", "/admin/users", "/classes"].map((p) => api(p)),
  );
  const sum = (k) => rows.reduce((a, x) => a + Number(x[k]), 0);
  const low = rows
    .filter((x) => x.total && x.present / x.total < 0.75)
    .sort((a, b) => a.present / a.total - b.present / b.total);
  render(
    host,
    h`<section class="card welcome stack"><small>${translate("app.all.records")} ${dateKey()}</small><h2>${low.length ? low.length + " below 75% attendance" : sum("total") ? translate("app.everyone.with.records.is.at.75.or.above") : translate("app.no.attendance.recorded.yet")}</h2><div class="row"><a class="primary" href="#reports">${translate("app.view.report")}</a><a class="outline" href="#people">${translate("app.manage.people")}</a></div></section>
 <div class="tiles">${stat(translate("app.attendance"), percent({ total: sum("total"), present: sum("present") }), "chart", "reports")}${stat(translate("app.students"), users.filter((x) => x.role === "student").length, "user", "people")}${stat(translate("app.lecturers"), users.filter((x) => x.role === "lecturer").length, "book", "people")}${stat(translate("app.classes"), classes.length, "layers", "academics")}</div>
 <div class="columns">${chart(rows)}<section class="card">${title(translate("app.needs.attention"))}${low.length ? low.slice(0, 10).map((x) => line(x.name, h`<span class="badge ${x.present / x.total < 0.6 ? "late" : "pending"}">${percent(x)}</span>`)) : h`<p>${translate("app.no.students.below.the.threshold")}</p>`}</section></div>`,
  );
}
async function reports(ctx) {
  const { host, api } = ctx,
    rows = await api("/admin/report");
  let matches = rows,
    filter = 0;
  const sort = ordering([
    (r) => r.name,
    (r) => +r.present,
    (r) => +r.total,
    (r) => (r.total ? r.present / r.total : null),
  ]);
  render(
    host,
    h`<div class="row">${search(translate("app.filter.by.student"))}${act("csv", translate("app.export.csv"))}${act("print", translate("app.print.save.pdf"), "", "primary")}</div><div class="bands"></div><div class="report stack" aria-live="polite"></div>`,
  );
  const draw = () => {
    const q = host.querySelector("input").value.trim();
    render(
      host.querySelector(".bands"),
      chips([translate("app.all"), ...bandLabels], filter, "band"),
    );
    matches = sort.apply(
      rows.filter(
        (r) =>
          (!filter || band(r) === filter - 1) &&
          r.name.toLowerCase().includes(q.toLowerCase()),
      ),
    );
    render(
      host.querySelector(".report"),
      h`<strong>CAMPORA · Attendance report · ${dateKey()}</strong><small>${translate("app.all.records")} ${matches.length} students ${q ? "· " + q : ""}</small>${matches.length ? h`${chart(matches)}<section class="card">${table(headers, matches.map(values), sort)}</section>` : empty(translate("app.no.matching.records"))}`,
    );
  };
  draw();
  host.querySelector("input").oninput = draw;
  actions(ctx, {
    band: (n) => {
      filter = +n;
      draw();
      host.querySelectorAll("[data-act=band]")[filter].focus();
    },
    column: (n) => {
      sort.change(+n);
      draw();
      host.querySelectorAll("[data-act=column]")[+n].focus();
    },
    csv: () =>
      csv("attendance-" + dateKey(), [headers, ...matches.map(values)]),
    print: () => window.print(),
  });
}
async function academics(ctx) {
  const { host, api, refresh } = ctx,
    [classes, users, periods] = await Promise.all(
      ["/classes", "/admin/users", "/timetable"].map((p) => api(p)),
    );
  const staff = users.filter((x) => x.role === "lecturer");
  render(
    host,
    h`<div class="row">${act("add", translate("app.add.class"), "", "primary", "plus")}${classes.length && staff.length ? act("subject", translate("app.assign.subject")) : translate("app.add.a.class.and.lecturer.before.assigning.subjects")}</div><div class="columns">${
      classes.length
        ? classes.map((c) => {
            const names = [
              ...new Set(
                periods
                  .filter((r) => r.class_name === c.name && !r.is_break)
                  .map((r) => r.subject + " · " + r.lecturer),
              ),
            ];
            return h`<section class="card stack"><h2>${c.name}</h2><small>${translate("app.scheduled.subjects")}</small>${names.length ? names.map((x) => line(x)) : translate("app.no.periods.scheduled")}</section>`;
          })
        : empty(translate("app.create.your.first.class"))
    }</div>`,
  );
  actions(ctx, {
    add: () =>
      editor(
        translate("app.add.class"),
        field(translate("app.class.name"), "name"),
        translate("app.add.class"),
        async (body) => {
          await api("/admin/classes", { body });
          refresh();
          toast(translate("app.class.added"));
        },
      ),
    subject: () =>
      editor(
        translate("app.assign.subject"),
        h`${field(translate("app.subject.name"), "name")}${select(translate("app.class"), "class_id", classes)}${select(translate("app.lecturer"), "lecturer_id", staff)}`,
        translate("app.assign"),
        async (data) => {
          const result = await api("/admin/subjects", {
            body: {
              name: data.name,
              class_id: +data.class_id,
              lecturer_id: +data.lecturer_id,
            },
          });
          refresh();
          toast(
            translate("app.subject.assigned") +
              (result.id ? " ID " + result.id : ""),
          );
        },
      ),
  });
}
function unavailable({ host, id }) {
  render(
    host,
    empty(
      id === "audit"
        ? translate("app.this.campus.server.does.not.provide.an.activity.log")
        : translate(
            "app.institution.settings.are.managed.on.the.campus.server",
          ),
      h`<a class="outline" href="#dashboard">${translate("app.back.to.dashboard")}</a>`,
    ),
  );
}
const screens = {
  dashboard,
  people,
  academics,
  timetable,
  reports,
  announcements,
  audit: unavailable,
  settings: unavailable,
  profile,
};
/** Mount the selected administration screen. */
export async function mount(ctx) {
  return (await screens[ctx.id](ctx)) || (() => {});
}
