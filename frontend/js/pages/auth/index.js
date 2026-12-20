import { t as translate } from "../../i18n/en.js";
import {
  h,
  render,
  i,
  field,
  select,
  send,
  submit,
  toast,
  tool,
  button,
} from "../../ui/app.js";
import { modes } from "../../ui/controls.js";
import { remember } from "../../core/auth.js";
import { allowed } from "../../core/router.js";
/** Public student registration and shared sign-in. */
export function mount({ root, id, api, signal }) {
  const join = id === "register";
  root.addEventListener(
    "input",
    (e) => e.target.toggleAttribute("data-filled", !!e.target.value),
    { signal },
  );
  render(
    root,
    h`<main class="auth">
 <div class="brandPane"><a class="mark" href="./"><img width="38" height="38" alt="" src="assets/brand/orbit.svg">CAMPORA</a>
 <div class="art"><img src="assets/3d/campus-small.webp" width="640" height="640" alt=""></div>
 <div class="slogan">${translate("app.your.campus")}<br>${translate("app.one.smart.platform")}</div></div>
 <div class="entry"><div class="between"><a href="./">${i("left", 16)} ${translate("app.back.home")}</a>${modes()}</div>
 <form class="stack" novalidate>
 <div><div class="caption">${join ? translate("app.student.registration") : translate("app.campus.portal")}</div><h1 tabindex="-1">${join ? translate("app.create.your.account") : translate("app.welcome.back")}</h1>
 <p>${join ? translate("app.choose.the.class.you.are.enrolled.in") : translate("app.sign.in.with.your.college.account")}</p></div>
 ${join ? field(translate("app.full.name"), "name", "text", "", true, h`autocomplete="name" maxlength="100"`) : ""}
 ${field(translate("app.email.address"), "email", "email", "", true, h`autocomplete="username" inputmode="email"`)}
 <div class="password">${field(translate("app.password"), "password", "password", "", true, join ? h`minlength="8" autocomplete="new-password" placeholder="${translate("app.at.least.8.characters")}"` : h`autocomplete="current-password"`)}${tool("show", "eye", translate("app.show.password"))}</div>
 ${join ? h`<div class="classes" aria-live="polite">${translate("app.loading.classes")}</div>` : ""}
 ${send(join ? translate("app.create.account") : translate("app.log.in"))}
 <p class="swap">${join ? translate("app.already.registered") : translate("app.new.student")} <a href="${join ? "#login" : "#register"}">${join ? translate("app.log.in") : translate("app.create.an.account")}</a></p>
 </form><small>${translate("app.made.for.diploma.colleges")}</small></div></main>`,
  );
  const form = root.querySelector("form"),
    show = form.querySelector("[data-do=show]"),
    pass = form.elements.password;
  const submitter = form.querySelector("[type=submit]");
  show.onclick = () => {
    pass.type = pass.type === "text" ? "password" : "text";
    show.title =
      pass.type === "text"
        ? translate("app.hide.password")
        : translate("app.show.password");
    show.setAttribute("aria-label", show.title);
  };
  async function classes() {
    const slot = form.querySelector(".classes");
    submitter.disabled = true;
    try {
      const rows = await api("/classes");
      if (!rows.length)
        throw new Error(
          translate("app.no.classes.are.available.ask.your.college.to.add.one"),
        );
      render(
        slot,
        select(
          translate("app.class"),
          "class_id",
          rows,
          "",
          translate("app.select.your.class"),
        ),
      );
      submitter.disabled = false;
    } catch (err) {
      render(
        slot,
        h`<p class="bad">${err.message}</p>${button(translate("app.retry"), "classes")}`,
      );
      slot.querySelector("button").onclick = classes;
    }
  }
  if (join) classes();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (submitter.disabled) return;
    submit(form, async (data) => {
      data.email = data.email.trim();
      if (join) {
        data.name = data.name.trim();
        data.class_id = Number(data.class_id);
        await api("/register", { body: data });
        location.hash = "login";
        toast(translate("app.account.created.log.in.to.continue"));
        return;
      }
      const result = await api("/login", { body: data });
      remember(result);
      const dest = sessionStorage.getItem("return")?.slice(1);
      sessionStorage.removeItem("return");
      if (!signal.aborted)
        location.replace(
          "#" + (allowed(result.user.role).includes(dest) ? dest : "dashboard"),
        );
    });
  };
  return () => {
    form.reset();
  };
}
