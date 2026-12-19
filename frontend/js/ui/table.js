import { html as h, render } from "../core/dom.js";
import { t } from "../i18n/en.js";
import { tool, badge, btn } from "./controls.js";
import { statuses } from "./gallery.js";
const samples = ["AK", "SR", "MJ", "DP", "VS", "RK"];
/** Mount an independent, keyboard-sortable sample table. */
export function table(host, signal, state = "") {
  let page = 0,
    dir = 1,
    rows = samples.slice(),
    selected = new Set();
  function draw() {
    const visible = rows.slice(page * 2, page * 2 + 2);
    render(
      host,
      h`<div class="between"><strong>${t("exampleData")}</strong>${tool("density", "list", "density")}</div>
 <table aria-label="${t("exampleData")}"><thead><tr><th><label><input type="checkbox" aria-label="${t("selectAll")}" data-id="all" ${visible.length && visible.every((x) => selected.has(x)) ? h`checked` : ""}></label></th><th aria-sort="${dir === 1 ? "ascending" : "descending"}">${btn("sort", "firstName", "", "sort")}</th><th>${t("status")}</th></tr></thead><tbody>
 ${state || !rows.length ? h`<tr><td colspan="3">${state === "error" ? h`${t("errorText")}${btn("retryTable", "retry")}` : t("noRows")}</td></tr>` : visible.map((x) => h`<tr><td><label><input type="checkbox" data-id="${x}" aria-label="${t("selectRow")} ${x}" ${selected.has(x) ? h`checked` : ""}></label></td><td>${x}</td><td>${badge(statuses[samples.indexOf(x) % 3])}</td></tr>`)}</tbody></table>
 ${selected.size ? h`<div class="banner">${selected.size} ${t("selected")}${tool("clearRows", "close", "clearRows")}${tool("discard", "trash", "removeSelection")}</div>` : ""}
 <div class="between">${tool("earlier", "left", "previous")}<output>${page + 1} / ${Math.max(1, Math.ceil(rows.length / 2))}</output>${tool("later", "right", "next")}</div>`,
    );
    host.querySelector("[data-act=earlier]").disabled = page === 0;
    host.querySelector("[data-act=later]").disabled =
      state !== "" || (page + 1) * 2 >= rows.length;
    host.querySelector("[data-id=all]").disabled = !!state || !rows.length;
  }
  rows.sort();
  draw();
  host.addEventListener(
    "click",
    (e) => {
      const el = e.target.closest("button,input");
      if (!el) return;
      e.stopPropagation();
      const { act, id } = el.dataset;
      if (id)
        for (const key of id === "all"
          ? rows.slice(page * 2, page * 2 + 2)
          : [id])
          el.checked ? selected.add(key) : selected.delete(key);
      if (act === "density") host.classList.toggle("dense");
      if (act === "earlier") page--;
      if (act === "later") page++;
      if (act === "sort") {
        dir *= -1;
        rows.reverse();
      }
      if (act === "clearRows") selected.clear();
      if (act === "retryTable") state = "";
      if (act === "discard") {
        rows = rows.filter((x) => !selected.has(x));
        selected.clear();
        page = 0;
      }
      draw();
      const target = host.querySelector(
        id ? '[data-id="' + id + '"]' : '[data-act="' + act + '"]',
      );
      (target && !target.disabled
        ? target
        : host.querySelector("[data-act=density]")
      ).focus();
    },
    { signal },
  );
}
