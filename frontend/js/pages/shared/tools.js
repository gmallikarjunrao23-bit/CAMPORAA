import { t as translate } from "../../i18n/en.js";
import {
  h,
  i,
  button,
  tool,
  toast,
  dialog,
  modal,
  render,
  submit,
  send,
} from "../../ui/app.js";
import { fileTypes, maxSize } from "../../core/config.js";
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const days = [
  translate("app.monday"),
  translate("app.tuesday"),
  translate("app.wednesday"),
  translate("app.thursday"),
  translate("app.friday"),
  translate("app.saturday"),
];
export const dayName = (n) => days[n - 1] || translate("app.sunday");
export const fmt = (d) =>
  d
    ? new Date(String(d).replace(" ", "T")).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export const title = (name, action = "") =>
  h`<div class="between"><h2>${name}</h2>${action}</div>`;
export const line = (left, right = "") =>
  h`<div class="line"><span>${left}</span>${right}</div>`;
export const stat = (label, value, glyph, href, graph = "") =>
  h`<a class="card stat" href="#${href}"><span class="tile">${i(glyph)}</span><span><small>${label}</small><strong>${value}</strong></span>${graph}</a>`;
export const search = (placeholder = translate("app.search")) =>
  h`<label class="box">${i("search")}<input type="search" placeholder="${placeholder}" aria-label="${placeholder}"></label>`;
export const textArea = (label, name, limit = 4000) =>
  h`<label class="control">${label}<textarea rows="3" required name="${name}" maxlength="${limit}" aria-describedby="err-${name}"></textarea><small class="bad" id="err-${name}"></small></label>`;
export const cutoff = (d) =>
  new Date(
    d?.length === 10 ? d + "T23:59:59" : String(d).replace(" ", "T"),
  ).getTime();
/** Give a plain-language countdown for a real deadline. */
export function countdown(date) {
  const min = Math.ceil((cutoff(date) - Date.now()) / 60000);
  if (!Number.isFinite(min)) return translate("app.no.deadline");
  if (min < 0) return translate("app.overdue");
  return min >= 1440
    ? Math.floor(min / 1440) + "d " + Math.floor((min % 1440) / 60) + "h"
    : min >= 60
      ? Math.floor(min / 60) + "h " + (min % 60) + "m"
      : min + " min";
}
/** Trigger a browser download and release the temporary URL. */
export function save({ blob, name }) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/** Protect spreadsheet imports from formula cells. */
export function csv(name, rows) {
  const data = rows
    .map((row) =>
      row
        .map((v) => {
          let text = String(v ?? "");
          if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
          return '"' + text.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  save({
    blob: new Blob(["\uFEFF", data], { type: "text/csv;charset=utf-8" }),
    name: name + ".csv",
  });
}
/** Build a wrapped table with explicit mobile cell labels. */
export function table(headers, rows, sort) {
  return h`<div class="tableWrap"><table><thead><tr>${headers.map((x, n) => (sort?.keys[n] ? h`<th scope="col" aria-sort="${sort.column === n ? (sort.direction === 1 ? "ascending" : "descending") : "none"}"><button class="sortColumn" type="button" data-act="column" data-id="${n}">${x}${i("sort", 16)}</button></th>` : h`<th scope="col">${x}</th>`))}</tr></thead><tbody>${rows.map((row) => h`<tr>${row.map((cell, n) => h`<td data-label="${typeof headers[n] === "string" ? headers[n] : ""}">${cell}</td>`)}</tr>`)}</tbody></table></div>`;
}
/** Link delegated actions to this screen only. */
export function actions(ctx, handlers) {
  ctx.host.addEventListener(
    "click",
    async (e) => {
      const b = e.target.closest("[data-act]");
      if (!b || !Object.hasOwn(handlers, b.dataset.act)) return;
      b.disabled = true;
      try {
        await handlers[b.dataset.act](b.dataset.id, b);
      } catch (err) {
        if (!ctx.signal.aborted) toast(err.message);
      } finally {
        b.disabled = false;
      }
    },
    { signal: ctx.signal },
  );
}
/** Local button for screen-specific actions. */
export const act = (name, label, id = "", style = "outline", glyph = "") =>
  h`<button type="button" class="${style}" data-act="${name}" data-id="${id}">${glyph ? i(glyph, 18) : ""}${label}</button>`;
/** Toggle a filter with identical pointer and keyboard activation. */
export const chips = (values, active, key) =>
  h`<div class="row filters">${values.map((v, n) => h`<button type="button" data-act="${key}" data-id="${n}" class="chip" aria-pressed="${n === active}">${v}</button>`)}</div>`;
/** A named confirmation before performing a write. */
export function confirmAction(title, details, fn) {
  const d = modal(
    title,
    h`<p>${details}</p><div class="between">${button(translate("app.cancel"), "close")}<button class="danger">${title}</button></div>`,
  );
  const yes = d.querySelector(".danger");
  yes.onclick = async () => {
    yes.disabled = true;
    try {
      await fn();
      if (yes.isConnected) d.close();
    } catch (e) {
      toast(e.message);
    } finally {
      yes.disabled = false;
    }
  };
}
/** Modal form with a width-stable submit action. */
export function editor(title, fields, saveLabel, handler) {
  const form = modal(
    title,
    h`<form class="stack" novalidate>${fields}${send(saveLabel)}</form>`,
  ).querySelector("form");
  const draft = form.querySelector("textarea")
    ? "draft." + location.hash
    : null;
  if (draft) {
    const saved = JSON.parse(sessionStorage.getItem(draft) || "{}");
    for (const name of ["title", "body", "details"])
      if (form.elements[name]) form.elements[name].value = saved[name] || "";
    form.addEventListener("input", () => {
      const { title, body, details } = Object.fromEntries(new FormData(form));
      sessionStorage.setItem(draft, JSON.stringify({ title, body, details }));
    });
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    submit(form, async (data) => {
      await handler(data, form);
      if (draft) sessionStorage.removeItem(draft);
      if (form.isConnected) dialog.close();
    });
  };
  return form;
}
/** Select local files via click or drop. Only the explicit submit sends bytes. */
export function dropzone(multiple = false) {
  return h`<div class="drop stack"><button type="button" class="outline">${i("upload")}${translate("app.choose")} ${multiple ? "files" : "file"}</button><input type="file" hidden accept="${fileTypes.map((x) => "." + x).join(",")}" ${multiple ? h`multiple` : ""}><small>${translate("app.drop.here.pdf.word.powerpoint.txt.jpg.or.png.5.mb.each")}</small><div class="chosen stack" aria-live="polite"></div></div>`;
}
/** Validate files individually and display their transfer progress. */
export function attach(form) {
  const zone = form.querySelector(".drop"),
    input = zone.querySelector("input"),
    slot = zone.querySelector(".chosen");
  let files = [];
  function choose(list) {
    files = [...list];
    if (
      (!input.multiple && files.length > 1) ||
      files.some(
        (f) =>
          !fileTypes.includes(f.name.split(".").pop().toLowerCase()) ||
          !f.name.includes(".") ||
          f.size > maxSize ||
          !f.size,
      )
    ) {
      files = [];
      slot.textContent = translate(
        "app.check.the.file.type.count.and.size.empty.files.are.not.allowed",
      );
      return;
    }
    render(
      slot,
      files.map(
        (f) =>
          h`<span>${f.name} · ${Math.ceil(f.size / 1024)} KB</span><progress aria-label="${f.name}" max="100" value="0"></progress>`,
      ),
    );
  }
  zone.querySelector("button").onclick = () => input.click();
  input.onchange = () => choose(input.files);
  zone.ondragover = (e) => {
    e.preventDefault();
    zone.classList.add("drag");
  };
  zone.ondragleave = () => zone.classList.remove("drag");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("drag");
    choose(e.dataTransfer.files);
  };
  return async (fn) => {
    if (!files.length) throw new Error(translate("app.choose.a.file.first"));
    const bars = slot.querySelectorAll("progress");
    for (const [n, file] of files.entries()) {
      if (bars[n].dataset.done) continue;
      await fn(file, (p) => (bars[n].value = p));
      bars[n].value = 100;
      bars[n].dataset.done = "true";
    }
  };
}
/** Download a protected file through the shared API. */
export async function download(ctx, path, b) {
  const meter = document.createElement("progress");
  meter.max = 100;
  meter.setAttribute("aria-label", translate("app.download"));
  b.after(meter);
  try {
    save(
      await ctx.api(path, { file: true, progress: (v) => (meter.value = v) }),
    );
  } finally {
    meter.remove();
  }
}
/** Build a custom date control backed by the shared calendar. */
export function calendar(label, name, initial = dateKey()) {
  return h`<div class="control period"><span>${label}</span><input type="hidden" name="${name}" value="${initial}"><button type="button" data-calendar="${name}" class="outline">${i("calendar")}${initial}</button></div>`;
}
/** Mount the shared calendar with month navigation and arrow keys. */
export function calendars(ctx) {
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-calendar]");
      if (!b) return;
      const input = b.previousElementSibling;
      const d = document.createElement("dialog");
      d.className = "dateModal";
      d.setAttribute("aria-label", translate("app.choose.date"));
      document.body.append(d);
      let date = new Date(input.value + "T12:00");
      const draw = () => {
        const y = date.getFullYear(),
          m = date.getMonth(),
          last = new Date(y, m + 1, 0).getDate();
        render(
          d,
          h`<div class="between">${tool("before", "left", translate("app.previous.month"))}${date.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}${tool("after", "right", translate("app.next.month"))}</div><div class="days">${"SMTWTFS".split("").map((k) => h`<small>${k}</small>`)}${Array.from({ length: last }, (_, n) => h`<button data-day="${n + 1}" style="grid-column:${new Date(y, m, n + 1).getDay() + 1}" aria-pressed="${date.getDate() === n + 1}">${n + 1}</button>`)}</div><button class="outline" data-cancel>${translate("app.cancel")}</button>`,
        );
      };
      draw();
      d.showModal();
      d.onclick = (ev) => {
        const target = ev.target.closest("button");
        if (!target) return;
        if (target.dataset.day) {
          date.setDate(+target.dataset.day);
          input.value = dateKey(date);
          b.lastChild.textContent = input.value;
          d.close();
          input.dispatchEvent(new Event("change", { bubbles: true }));
        } else if (target.dataset.do) {
          date.setDate(1);
          date.setMonth(
            date.getMonth() + (target.dataset.do === "before" ? -1 : 1),
          );
          draw();
          d.querySelector("[data-do=" + target.dataset.do + "]").focus();
        } else d.close();
      };
      d.onkeydown = (ev) => {
        const delta = {
          ArrowDown: 7,
          ArrowUp: -7,
          ArrowLeft: -1,
          ArrowRight: 1,
        }[ev.key];
        if (delta && ev.target.dataset.day) {
          ev.preventDefault();
          d.querySelector(
            '[data-day="' + (+ev.target.dataset.day + delta) + '"]',
          )?.focus();
        }
      };
      d.onclose = () => d.remove();
      ctx.signal.addEventListener("abort", () => d.remove(), { once: true });
    },
    { signal: ctx.signal },
  );
}

/** Keep missing values last and sort the full filtered set before rendering. */
export function ordering(keys) {
  return {
    keys,
    column: -1,
    direction: 1,
    change(n) {
      this.direction = this.column === n ? -this.direction : 1;
      this.column = n;
    },
    apply(rows) {
      const read = keys[this.column];
      if (!read) return rows;
      return rows.sort((a, b) => {
        const x = read(a),
          y = read(b);
        if (x == null || y == null)
          return Number(x == null) - Number(y == null);
        return (
          this.direction *
          (typeof x === "number"
            ? x - y
            : String(x).localeCompare(String(y), undefined, { numeric: true }))
        );
      });
    },
  };
}
