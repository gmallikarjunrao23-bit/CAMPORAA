import { t as translate } from "../../i18n/en.js";
import { h, render, toast, empty, loading, failure } from "../../ui/app.js";
import {
  act,
  actions,
  calendar,
  chips,
  csv,
  dateKey,
} from "../shared/tools.js";
/** Keep edits local until a complete register is explicitly saved. */
export async function attendance(ctx) {
  const { api, host, signal, setGuard } = ctx,
    subjects = await api("/subjects");
  if (!subjects.length)
    return render(
      host,
      empty(translate("app.ask.the.office.to.assign.a.subject.first")),
    );
  let tab = 0,
    day = dateKey(),
    rows = [],
    marks = {},
    saved = {},
    version = 0,
    revision = 0,
    busy = false;
  const dirty = () => rows.some((r) => marks[r.id] !== saved[r.id]);
  const discard = () =>
    !dirty() || confirm(translate("app.discard.unsaved.attendance.changes"));
  const path = () => "/subjects/" + subjects[tab].id + "/attendance";
  function update() {
    let present = 0,
      count = 0;
    for (const el of host.querySelectorAll("[data-person]")) {
      const mark = marks[el.dataset.person];
      el.dataset.mark = mark == null ? "open" : mark ? "yes" : "no";
      if (mark != null) count++;
      if (mark) present++;
      for (const b of el.querySelectorAll("button"))
        b.setAttribute(
          "aria-pressed",
          String(mark === (b.dataset.act === "yes")),
        );
    }
    host.querySelector("output").textContent =
      present +
      " present · " +
      (count - present) +
      " absent · " +
      (rows.length - count) +
      " left";
    host.querySelector("progress").value = count;
    host.querySelector("[data-act=remaining]").hidden = count === rows.length;
    host.querySelector("[data-act=save]").disabled =
      count !== rows.length || !dirty();
    setGuard(dirty() ? discard : null);
  }
  function draw() {
    render(
      host.querySelector(".roster"),
      rows.length
        ? h`<div class="between">${act("all", translate("app.mark.all.present"))}${act("export", translate("app.export.csv"))}</div><small>P for present, A for absent. Swipe right for present or left for absent.</small>
 ${rows.map(
   (r) =>
     h`<div class="line" data-person="${r.id}"><span class="inline"><span class="tile">${r.name
       .split(" ")
       .slice(0, 2)
       .map((x) => x[0])
       .join(
         "",
       )}</span>${r.name}</span><div class="row" role="group" aria-label="${r.name}">${act("yes", translate("app.present"), r.id, "chip")}${act("no", translate("app.absent"), r.id, "chip")}</div></div>`,
 )}
 <div class="register stack"><progress aria-label="${translate("app.marked")}" max="${rows.length}"></progress><div class="between"><output></output>${act("remaining", translate("staff.remaining"))}${act("save", translate("app.save.attendance"), "", "primary")}</div></div>`
        : empty(translate("app.no.students.enrolled.in.this.class")),
    );
    if (rows.length) update();
  }
  async function load() {
    const id = ++version;
    setGuard(null);
    rows = [];
    render(
      host,
      h`${chips(
        subjects.map((x) => x.name + " · " + x.class_name),
        tab,
        "subject",
      )}${calendar(translate("app.attendance.date"), "day", day)}<section class="card stack roster">${loading}</section>`,
    );
    host.querySelector("[name=day]").onchange = (e) => {
      const value = e.target.value;
      if (value > dateKey())
        toast(translate("app.choose.today.or.an.earlier.date"));
      else if (discard()) {
        day = value;
        load();
        return;
      }
      e.target.value = day;
      e.target.nextElementSibling.lastChild.textContent = day;
    };
    try {
      const result = await api(path() + "?day=" + day);
      if (id !== version || signal.aborted) return;
      rows = result;
      saved = Object.fromEntries(
        rows.map((x) => [x.id, x.present == null ? null : !!x.present]),
      );
      marks = { ...saved };
      draw();
    } catch (err) {
      if (id === version && !signal.aborted)
        render(host.querySelector(".roster"), failure(err));
    }
  }
  const mark = (id, v) => {
    if (!busy) {
      revision++;
      marks[id] = v;
      update();
    }
  };
  actions(ctx, {
    subject: (n) => {
      if (!busy && +n !== tab && discard()) {
        tab = +n;
        return load();
      }
    },
    yes: (id) => mark(id, true),
    no: (id) => mark(id, false),
    remaining: () => host.querySelector("[data-mark=open] button")?.focus(),
    all: () => {
      const before = { ...marks },
        original = version,
        edit = ++revision;
      for (const r of rows) marks[r.id] = true;
      update();
      toast(translate("staff.marked"), () => {
        if (signal.aborted || busy || edit !== revision || original !== version)
          throw new Error(translate("staff.outdated"));
        marks = before;
        revision++;
        update();
        toast(translate("staff.reverted"));
      });
    },
    export: () =>
      csv("attendance-" + day, [
        [translate("app.name"), translate("app.day"), translate("app.status")],
        ...rows.map((r) => [
          r.name,
          day,
          marks[r.id] == null
            ? translate("app.unmarked")
            : marks[r.id]
              ? translate("app.present")
              : translate("app.absent"),
        ]),
      ]),
    save: async () => {
      if (!dirty() || Object.values(marks).includes(null)) return;
      const before = saved,
        id = version,
        url = path(),
        date = day;
      const write = ++revision;
      busy = true;
      host.inert = true;
      try {
        await api(url, { body: { day, marks } });
        saved = { ...marks };
        update();
        toast(
          translate("app.attendance.saved"),
          Object.values(before).includes(null)
            ? null
            : async () => {
                if (
                  id !== version ||
                  write !== revision ||
                  dirty() ||
                  busy ||
                  signal.aborted
                )
                  throw new Error(
                    translate("app.open.the.saved.register.to.edit.it"),
                  );
                await api(url, { body: { day: date, marks: before } });
                await load();
                toast(translate("app.previous.marks.restored"));
              },
        );
      } finally {
        busy = false;
        host.inert = false;
        setTimeout(() => {
          if (host.querySelector("output")) update();
        });
      }
    },
  });
  host.addEventListener(
    "keydown",
    (e) => {
      const row = e.target.closest("[data-person]");
      if (
        !row ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !["p", "a"].includes(e.key.toLowerCase())
      )
        return;
      e.preventDefault();
      mark(row.dataset.person, e.key.toLowerCase() === "p");
      (row.nextElementSibling || row).querySelector("button")?.focus();
    },
    { signal },
  );
  let x, y;
  host.addEventListener(
    "touchstart",
    (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { signal, passive: true },
  );
  host.addEventListener(
    "touchend",
    (e) => {
      const row = e.target.closest("[data-person]"),
        delta = e.changedTouches[0].clientX - x;
      if (
        row &&
        Math.abs(delta) > 65 &&
        Math.abs(delta) > Math.abs(e.changedTouches[0].clientY - y) * 1.5
      )
        mark(row.dataset.person, delta > 0);
    },
    { signal },
  );
  await load();
}
