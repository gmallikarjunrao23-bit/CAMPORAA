import { t as translate } from "../../i18n/en.js";
import { h, render, toast, empty, field, select } from "../../ui/app.js";
import {
  act,
  actions,
  chips,
  confirmAction,
  csv,
  editor,
  search,
  table,
} from "../shared/tools.js";
const roles = ["student", "lecturer", "admin"];
function password() {
  return h`${field(translate("app.new.password"), "password", "password", "", true, h`autocomplete="new-password" minlength="10"`)}<button type="button" class="outline" data-generate>${translate("app.generate.and.show.password")}</button>`;
}
function generator(form) {
  form.querySelector("[data-generate]").onclick = () => {
    const input = form.elements.password;
    input.type = "text";
    input.value = Array.from(
      crypto.getRandomValues(new Uint8Array(20)),
      (n) =>
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@"[
          n % 64
        ],
    ).join("");
    input.select();
  };
}
/** Search and manage the account list using supported writes only. */
export async function people(ctx) {
  const { api, user, host, refresh } = ctx,
    [users, classes] = await Promise.all([
      api("/admin/users"),
      api("/classes"),
    ]);
  const person = sessionStorage.getItem("person") || "";
  sessionStorage.removeItem("person");
  let tab = Math.max(
      0,
      roles.indexOf(users.find((x) => x.name === person)?.role),
    ),
    page = 0,
    order = 1,
    filtered = [],
    timer;
  const selected = new Set(),
    size = 10;
  render(
    host,
    h`<div class="row">${search(translate("app.name.or.email"))}${act("add", translate("app.add.user"), "", "primary", "plus")}</div><div class="results stack"></div>`,
  );
  const input = host.querySelector("input"),
    out = host.querySelector(".results");
  input.value = person;
  function draw() {
    host.querySelector("[data-act=add]").hidden = roles[tab] === "admin";
    const q = input.value.trim().toLowerCase();
    filtered = users
      .filter(
        (x) =>
          x.role === roles[tab] &&
          (x.name + " " + x.email).toLowerCase().includes(q),
      )
      .sort((a, b) => order * a.name.localeCompare(b.name));
    const visible = filtered.slice(page * size, (page + 1) * size);
    render(
      out,
      h`${chips([translate("app.students"), translate("app.lecturers"), translate("app.admins")], tab, "tab")}<section class="card stack"><div class="between"><output>${filtered.length} accounts · ${selected.size} selected</output><div class="row">${act("sort", order === 1 ? translate("app.name.a.z") : translate("app.name.z.a"))}${filtered.length ? act("csv", selected.size ? translate("app.export.selected") : translate("app.export.csv")) : ""}</div></div>
 ${
   visible.length
     ? table(
         [
           translate("app.select"),
           translate("app.name"),
           translate("app.email"),
           translate("app.account"),
         ],
         visible.map((x) => [
           h`<label class="check"><input type="checkbox" value="${x.id}" aria-label="${translate("app.select")} ${x.name}" ${selected.has(x.id) ? h`checked` : ""}></label>`,
           x.name,
           x.email,
           h`<div class="row">${act("reset", translate("app.reset.password"), x.id)}${x.id == user.id ? "" : act("remove", translate("app.delete"), x.id, "danger")}</div>`,
         ]),
       )
     : empty(
         translate("app.no.matches.try.another.name.or.role"),
         act("clear", translate("app.clear.search")),
       )
 }
 <div class="row">${page ? act("prev", translate("app.previous")) : ""}${translate("app.page")} ${page + 1} of ${Math.max(1, Math.ceil(filtered.length / size))}${(page + 1) * size < filtered.length ? act("next", translate("app.next")) : ""}</div></section>`,
    );
  }
  const reset = () => {
    selected.clear();
    page = 0;
    draw();
  };
  input.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(reset, 200);
  };
  out.onchange = (e) => {
    const el = e.target;
    el.checked ? selected.add(+el.value) : selected.delete(+el.value);
    draw();
    out.querySelector('input[value="' + el.value + '"]')?.focus();
  };
  const find = (id) => users.find((x) => x.id == id);
  actions(ctx, {
    tab: (n) => {
      tab = +n;
      input.value = "";
      reset();
    },
    clear: () => {
      input.value = "";
      reset();
    },
    sort: () => {
      order *= -1;
      draw();
    },
    next: () => {
      page++;
      draw();
    },
    prev: () => {
      page--;
      draw();
    },
    csv: () =>
      csv("accounts", [
        [translate("app.name"), translate("app.email"), translate("app.role")],
        ...filtered
          .filter((x) => !selected.size || selected.has(x.id))
          .map((x) => [x.name, x.email, x.role]),
      ]),
    add: () => {
      const role = roles[tab];
      const form = editor(
        translate("app.add") + role,
        h`${field(translate("app.full.name"), "name")}${field(translate("app.email"), "email", "email")}${role === "student" ? select(translate("app.class"), "class_id", classes) : ""}${password()}`,
        translate("app.create") + role,
        async (data) => {
          await api("/admin/users", {
            body: { ...data, role, class_id: Number(data.class_id) || null },
          });
          refresh();
          toast(translate("app.account.created"));
        },
      );
      generator(form);
    },
    reset: (id) =>
      generator(
        editor(
          translate("app.reset.password.for") + find(id).name,
          password(),
          translate("app.reset.password"),
          async (body) => {
            await api("/admin/users/" + id + "/password", { body });
            toast(translate("app.password.changed"));
          },
        ),
      ),
    remove: (id) =>
      confirmAction(
        translate("app.delete.2") + find(id).name,
        translate("app.this.permanently.removes") +
          find(id).email +
          ". You cannot undo this.",
        async () => {
          await api("/admin/users/" + id + "/delete", { body: {} });
          refresh();
          toast(translate("app.user.deleted"));
        },
      ),
  });
  draw();
  return () => clearTimeout(timer);
}
