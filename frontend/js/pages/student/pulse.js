import { html as h } from "../../core/dom.js";
import { ring, tilt } from "../../core/motion.js";
import { t } from "../../i18n/en.js";
import { dateKey } from "../shared/tools.js";

// Each series uses only Track A records. A missing attendance day is a gap.
function trace(label, values) {
  if (!values.some((v) => v !== null && v !== 0)) return "";
  const max = Math.max(...values);
  const points = values.map((v, n) =>
    v === null ? null : [4 + n * 18, 27 - (22 * v) / max],
  );
  const description = label + " · " + values.map((v) => v ?? "—").join(", ");
  return h`<svg class="sparkline" viewBox="0 0 116 32" role="img" aria-label="${description}"><title>${description}</title>
 ${points.map((p, n) => (p ? h`${points[n - 1] ? h`<path d="M${points[n - 1].join(" ")}L${p.join(" ")}" fill="none" stroke="currentColor" stroke-width="2"/>` : ""}<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="currentColor"/>` : ""))}</svg>`;
}
/** Summarise daily counts with the exact range available to assistive technology. */
export function series(now, history, tasks, notices, periods) {
  const days = Array.from({ length: 7 }, (_, n) => n);
  const date = (n) => {
    const d = new Date(now);
    d.setDate(now.getDate() + n);
    return dateKey(d);
  };
  return [
    trace(
      t("pulse.present"),
      days.map((n) => {
        const records = history.filter((r) => r.day === date(n - 6));
        return records.length ? records.filter((r) => r.present).length : null;
      }),
    ),
    trace(
      t("pulse.tasks"),
      days.map(
        (n) => tasks.filter((a) => a.deadline?.slice(0, 10) === date(n)).length,
      ),
    ),
    trace(
      t("pulse.notices"),
      days.map(
        (n) =>
          notices.filter(
            (a) => !a.seen && a.created?.slice(0, 10) === date(n - 6),
          ).length,
      ),
    ),
    trace(
      t("pulse.classes"),
      days.map(
        (n) =>
          periods.filter(
            (r) => !r.is_break && +r.weekday === (now.getDay() + n) % 7,
          ).length,
      ),
    ),
  ];
}
/** Release pointer listeners and in-flight animations when the dashboard refreshes. */
export function depth(host, first) {
  if (
    document.body.classList.contains("reduce") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return () => {};
  const clean = [...host.querySelectorAll(".stat")].map((el) =>
    tilt(el, { max: 4, glare: false }),
  );
  const hero = host.querySelector(".welcome");
  clean.push(tilt(hero, { max: 1.7, glare: false }));
  const gauge = hero.querySelector(".gauge");
  if (first && gauge)
    clean.push(
      ring(
        gauge.querySelector(".draw"),
        Number(gauge.getAttribute("aria-valuenow")),
      ),
    );
  return () => clean.forEach((stop) => stop());
}
