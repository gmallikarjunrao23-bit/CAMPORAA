import { t as translate } from "../i18n/en.js";
const key = "campora.session";
/** Read only the current tab's login. */
export function session() {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}
/** Save the server-issued identity for this tab. */
export function remember(value) {
  if (
    !value?.token ||
    !value.user ||
    !["student", "lecturer", "admin"].includes(value.user.role)
  )
    throw new Error(translate("app.invalid.login.response"));
  sessionStorage.setItem(key, JSON.stringify(value));
}
/** End local access and optionally preserve the route for reauthentication. */
export function logout(expired = false) {
  if (expired) sessionStorage.setItem("return", location.hash);
  else sessionStorage.removeItem("return");
  const current = session()?.user;
  if (current) {
    sessionStorage.removeItem("chat." + current.id);
    sessionStorage.removeItem("recent." + current.id);
  }
  sessionStorage.removeItem("person");
  sessionStorage.removeItem("scheduleClass");
  for (const key of Object.keys(sessionStorage))
    if (key.startsWith("draft.#")) sessionStorage.removeItem(key);
  sessionStorage.removeItem(key);
  location.replace("app.html#login");
  window.dispatchEvent(new Event("signout"));
}
