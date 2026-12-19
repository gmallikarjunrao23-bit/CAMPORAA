const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function follow(el, move) {
  let frame;
  const controller = new AbortController();
  const reset = () => {
    cancelAnimationFrame(frame);
    el.style.transform = "";
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
  };
  el.addEventListener(
    "pointermove",
    (e) => {
      if (reduced.matches || e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = el.getBoundingClientRect();
        const x = (e.clientX - left) / width,
          y = (e.clientY - top) / height;
        el.style.setProperty("--mx", x * 100 + "%");
        el.style.setProperty("--my", y * 100 + "%");
        el.style.transform = move(x * 2 - 1, y * 2 - 1);
      });
    },
    { signal: controller.signal },
  );
  el.addEventListener("pointerleave", reset, { signal: controller.signal });
  reduced.addEventListener("change", reset, { signal: controller.signal });
  return () => {
    reset();
    controller.abort();
  };
}
/** Tilt around the pointer and optionally add glare. */
export function tilt(el, { max = 10, glare = true } = {}) {
  el.classList.toggle("glare", glare);
  const stop = follow(
    el,
    (x, y) =>
      "perspective(900px) rotateX(" +
      -y * max +
      "deg) rotateY(" +
      x * max +
      "deg)",
  );
  return () => {
    stop();
    el.classList.remove("glare");
  };
}
/** Pull a control up to eight pixels toward the pointer. */
export function magnetic(el) {
  return follow(el, (x, y) => {
    const n = 8 / Math.max(1, Math.hypot(x, y));
    return "translate(" + x * n + "px," + y * n + "px)";
  });
}
/** Fade and raise the first eight list items. */
export function reveal(el, i = 0) {
  if (i >= 8) return () => {};
  const anim = el.animate(
    [
      reduced.matches
        ? { opacity: 0 }
        : { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1 },
    ],
    {
      duration: reduced.matches ? 100 : 300,
      delay: reduced.matches ? 0 : i * 40,
      fill: "backwards",
      easing: "cubic-bezier(.22,1,.36,1)",
    },
  );
  return () => anim.cancel();
}
/** Count up to a locale-formatted integer. */
export function counter(el, end) {
  const start = performance.now(),
    format = new Intl.NumberFormat(document.documentElement.lang);
  let frame;
  function step(now) {
    const p = reduced.matches ? 1 : Math.min(1, (now - start) / 900);
    el.textContent = format.format(
      Math.round(end * (p === 1 ? 1 : 1 - 2 ** (-10 * p))),
    );
    if (p < 1) frame = requestAnimationFrame(step);
  }
  step(start);
  return () => cancelAnimationFrame(frame);
}
/** Draw a path normalised to 100 units. */
export function ring(el, percent) {
  el.setAttribute("pathLength", "100");
  el.style.strokeDasharray = "100";
  el.style.strokeDashoffset = 100 - percent;
  const anim = reduced.matches
    ? null
    : el.animate(
        [{ strokeDashoffset: 100 }, { strokeDashoffset: 100 - percent }],
        { duration: 1000, easing: "ease-out" },
      );
  return () => anim?.cancel();
}
