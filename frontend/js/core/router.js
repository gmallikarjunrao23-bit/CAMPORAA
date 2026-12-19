import { t as translate } from "../i18n/en.js";
export const pages = {
  dashboard: [translate("app.dashboard"), "home"],
  attendance: [translate("app.attendance"), "tasks"],
  timetable: [translate("app.timetable"), "calendar"],
  notes: [translate("app.notes"), "folder"],
  assignments: [translate("app.assignments"), "file"],
  announcements: [translate("app.announcements"), "broadcast"],
  ai: [translate("app.study.assistant"), "spark"],
  profile: [translate("app.profile"), "user"],
  people: [translate("app.people"), "user"],
  academics: [translate("app.academics"), "book"],
  reports: [translate("app.reports"), "chart"],
  audit: [translate("app.audit.log"), "list"],
  settings: [translate("app.settings"), "settings"],
};
const routes = {
  student:
    "dashboard attendance timetable notes assignments announcements ai profile",
  lecturer:
    "dashboard attendance notes assignments announcements timetable profile",
  admin:
    "dashboard people academics timetable reports announcements audit settings profile",
};
/** Allow-list the current role's destinations. */
export function allowed(role) {
  return routes[role].split(" ");
}
/** Resolve the route, retaining a protected hash across login. */
export function resolve(user) {
  const id = location.hash.slice(1);
  if (!user) {
    if (Object.hasOwn(pages, id))
      sessionStorage.setItem("return", location.hash);
    return id === "register" ? "register" : "login";
  }
  return allowed(user.role).includes(id) ? id : "dashboard";
}
