import { t as translate } from "../../i18n/en.js";
import { h, render, empty, select } from "../../ui/app.js";
import { gauge } from "../../ui/controls.js";
import {
  dateKey,
  fmt,
  calendar,
  table,
  act,
  actions,
  csv,
} from "../shared/tools.js";
/** Compute a plan using unrounded counts and guard impossible perfect recovery. */
export function plan(p, total, target = 75) {
  if (!total) return translate("app.no.classes.recorded.yet");
  if (target === 100)
    return p === total
      ? translate("app.attend.every.class.to.keep.100")
      : translate("app.past.absences.make.100.unreachable");
  const need = Math.max(
    0,
    Math.ceil((target * total - 100 * p) / (100 - target)),
  );
  if (need)
    return (
      translate("app.attend") +
      need +
      " more " +
      (need === 1 ? "class" : "classes") +
      " in a row to reach " +
      target +
      "%."
    );
  const skip = Math.floor((100 * p - target * total) / target);
  return skip
    ? translate("app.you.can.skip") +
        skip +
        " " +
        (skip === 1 ? "class" : "classes") +
        " and stay at or above " +
        target +
        "%."
    : translate("app.attend.the.next.class.to.stay.at.or.above") +
        target +
        "%.";
}
export const totals = (subjects) =>
  subjects.reduce(
    (a, s) => [a[0] + Number(s.present), a[1] + Number(s.total)],
    [0, 0],
  );
export const percent = (p, t) => (t ? Math.round((1000 * p) / t) / 10 : null);
/** Color thresholds use raw ratios. */
export function ringStat(p, t) {
  const v = t ? (100 * p) / t : 0;
  return h`<div class="ringStat ${v >= 75 ? "good" : v >= 60 ? "ok" : "low"}">${t ? gauge(percent(p, t)) : "—"}<small>${t ? (v >= 75 ? translate("app.on.track") : v >= 60 ? translate("app.watch.closely") : translate("app.low.attendance")) : translate("app.no.classes")}</small></div>`;
}
// Derived from up to 60 records. Missing weeks stay missing.
function trend(rows) {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) - 49);
  const values = [],
    cells = [];
  for (let w = 0; w < 8; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const key = dateKey(monday),
        entries = rows.filter((x) => x.day === key);
      week.push(...entries);
      const count = entries.filter((x) => x.present).length;
      const info =
        fmt(key) +
        " · " +
        (entries
          .map((x) => x.name + " " + (x.present ? "present" : "absent"))
          .join(", ") || translate("app.no.records"));
      cells.push(
        h`<button type="button" data-info="${info}" aria-label="${info}" title="${info}" style="--shade:${entries.length ? Math.round((count / entries.length) * 4) + 1 : 0}"></button>`,
      );
      monday.setDate(monday.getDate() + 1);
    }
    const first = new Date(monday);
    first.setDate(first.getDate() - 7);
    values.push([
      fmt(dateKey(first)),
      percent(week.filter((x) => x.present).length, week.length),
    ]);
  }
  const coords = values.map(([, v], n) =>
    v == null ? null : [n * 46 + 9, 108 - v],
  );
  return h`<div class="columns"><section class="card stack"><h2>${translate("app.last.eight.weeks")}</h2><svg class="trend" role="img" viewBox="0 0 340 120" aria-label="${translate("app.recorded.attendance.by.week.open.weekly.data.for.percentages")}"><path d="M0 33H340M0 58H340M0 83H340" stroke="var(--border-strong)" stroke-dasharray="4 4"/>${coords.map((c, n) => (c ? h`${coords[n - 1] ? h`<path d="M${coords[n - 1].join(" ")}L${c.join(" ")}" fill="none" stroke="var(--link)" stroke-width="3"/>` : ""}<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="var(--link)"><title>${values[n].join(" · ")}%</title></circle>` : ""))}</svg><details><summary>${translate("app.weekly.data")}</summary>${table(
    [translate("app.week.starting"), translate("app.present")],
    values.map(([k, v]) => [
      k,
      v == null ? translate("app.no.records") : v + "%",
    ]),
  )}</details></section>
 <section class="card stack"><h2>${translate("app.by.day")}</h2><div class="heat">${cells}</div><output class="info">${translate("app.select.a.day.to.see.its.classes.darker.cells.mean.higher.attendance")}</output></section></div>`;
}
/** Render the planner, history and derived charts. */
export async function attendance(ctx) {
  const { subjects, history } = await ctx.api("/me/attendance");
  const [p, t] = totals(subjects),
    host = ctx.host;
  const names = [...new Set(history.map((x) => x.name))];
  render(
    host,
    h`<section class="card row spread">${ringStat(p, t)}<div class="grow"><h2>${translate("app.attendance.planner")}</h2><p>${p} of ${t} classes attended</p><label>${translate("app.target")} <output>75%</output><input type="range" min="50" max="100" value="75"></label><p class="insight" aria-live="polite">${plan(p, t)}</p></div></section>
 <div class="tiles">${subjects.map((s) => h`<div class="card stack"><h3>${s.name}</h3>${ringStat(s.present, s.total)}<p>${s.present} of ${s.total} classes</p></div>`)}</div>
 <small>${translate("app.charts.and.history.use.up.to.the.latest.60.records.gaps.have.no.recorded.classes")}</small>
 ${history.length ? trend(history) : empty(translate("app.no.attendance.history.yet"))}
 <section class="card stack"><div class="between"><h2>${translate("app.history")}</h2>${act("export", "CSV", "", "outline", "download")}</div><div class="row history">${select(translate("app.subject"), "subject", [{ id: "all", name: translate("app.all.subjects") }, ...names.map((name) => ({ name, id: name }))], "all")}${calendar(translate("app.from"), "from", history.map((r) => r.day).sort()[0])}${calendar(translate("app.to"), "to")}</div><div class="records"></div></section>`,
  );
  let result = [],
    ascending = false;
  function draw() {
    const get = (k) => host.querySelector("[name=" + k + "]").value;
    result = history
      .filter(
        (r) =>
          (get("subject") === "all" || get("subject") === r.name) &&
          r.day >= get("from") &&
          r.day <= get("to"),
      )
      .sort((a, b) => a.day.localeCompare(b.day) * (ascending ? 1 : -1))
      .map((r) => [
        r.day,
        r.name,
        r.present ? translate("app.present") : translate("app.absent"),
      ]);
    render(
      host.querySelector(".records"),
      result.length
        ? table(
            [
              act(
                "sort",
                ascending ? translate("app.date") : translate("app.date.2"),
              ),
              translate("app.subject"),
              translate("app.status"),
            ],
            result,
          )
        : empty(translate("app.no.matching.records.check.the.date.range")),
    );
  }
  draw();
  host.onchange = draw;
  host.oninput = (e) => {
    if (e.target.type === "range") {
      host.querySelector("output").textContent = e.target.value + "%";
      host.querySelector(".insight").textContent = plan(p, t, +e.target.value);
    }
  };
  host.onclick = (e) => {
    if (e.target.dataset.info)
      host.querySelector(".info").textContent = e.target.dataset.info;
  };
  actions(ctx, {
    sort: () => {
      ascending = !ascending;
      draw();
    },
    export: () =>
      csv("attendance", [
        [
          translate("app.date.3"),
          translate("app.subject"),
          translate("app.status"),
        ],
        ...result,
      ]),
  });
}
