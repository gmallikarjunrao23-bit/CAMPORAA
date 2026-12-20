import { showStep } from "./mockups.js";
import { tilt, magnetic, counter } from "../core/motion.js";
import { sections } from "./hero.js";

const integrity = {
  ScrollTrigger:
    "sha384-P8VzCVnT9NBUkMrpcIZrJbA7EBjJvh/fJS6PmP+4nLIM284DtsImIv8D0fFjIkeh",
  gsap: "sha384-HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc",
};
let scripts;
function library(file) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.integrity = integrity[file];
    script.src = new URL(
      "../../vendor/gsap@3.13.0/" + file + ".min.js",
      import.meta.url,
    );
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}
function libraries() {
  scripts ??= library("gsap")
    .then(() => library("ScrollTrigger"))
    .then(() => import("../../vendor/lenis@1.3.4/lenis.mjs"));
  return scripts;
}
/** Keep direct navigation functional even if scroll libraries are unavailable. */
export function scrolling(root, signal) {
  const find = (s) => root.querySelector(s),
    story = find("#how"),
    rig = find(".rig"),
    header = find("header");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const labels = sections.map((k) => [
    find("#" + k),
    find("[data-dot=" + k + "]"),
  ]);
  const floats = [...root.querySelectorAll(".float")];
  let current = -1,
    trigger,
    lenis,
    dispose = () => {},
    token = 0,
    frame;
  const visited = new Set();
  const enabled = () =>
    !media.matches && !document.body.classList.contains("paused");
  const art = find(".scene");
  let active = false,
    dx = 0,
    dy = 0,
    x = 0,
    y = 0,
    damping;
  function follow() {
    if (!active || !enabled()) return;
    dx += (x - dx) * 0.09;
    dy += (y - dy) * 0.09;
    art.style.setProperty("--dx", dx);
    art.style.setProperty("--dy", dy);
    if (Math.abs(x - dx) + Math.abs(y - dy) > 0.005)
      damping = requestAnimationFrame(follow);
  }
  const watcher = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    art.classList.toggle("sleep", !active);
  });
  watcher.observe(art);
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!active || !enabled() || e.pointerType !== "mouse") return;
      x = (e.clientX / innerWidth) * 2 - 1;
      y = (e.clientY / innerHeight) * 2 - 1;
      cancelAnimationFrame(damping);
      damping = requestAnimationFrame(follow);
    },
    { signal },
  );
  signal.addEventListener("abort", () => {
    watcher.disconnect();
    cancelAnimationFrame(damping);
  });
  function change(n) {
    if (current === n) return;
    current = n;
    showStep(story, n, !visited.has(n) && enabled());
    visited.add(n);
  }
  change(0);
  function update() {
    header.classList.toggle("scrolled", scrollY > 40);
    const at = labels
      .filter(([s]) => s.getBoundingClientRect().top < innerHeight * 0.55)
      .at(-1);
    labels.forEach((pair) => pair[1].classList.toggle("here", at === pair));
    if (enabled() && scrollY < innerHeight * 1.5)
      floats.forEach((f, n) =>
        f.style.setProperty(
          "--lift",
          Math.min(scrollY, 420) * [0.06, -0.025, -0.055, -0.08][n] + "px",
        ),
      );
  }
  function scroll() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", scroll, { passive: true, signal });
  update();
  let linkedSection;
  function go(y) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }
  root.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("a,button");
      if (!b) return;
      const d = b.dataset;
      if ("see" in d || "stepLink" in d || (d.dir && story.contains(b))) {
        e.preventDefault();
        const step = Number(
          d.see ?? d.stepLink ?? (current + Number(d.dir) + 7) % 7,
        );
        change(step);
        if (trigger)
          go(trigger.start + ((trigger.end - trigger.start) * step) / 6);
        else if ("see" in d) {
          story.scrollIntoView();
          history.replaceState(null, "", "#how");
        }
        if ("see" in d)
          story
            .querySelector('[data-step-link="' + step + '"]')
            .focus({ preventScroll: true });
      } else if (
        b.hash &&
        b.pathname === location.pathname &&
        b.hash !== "#content"
      ) {
        const section = find(b.hash);
        if (!section) return;
        e.preventDefault();
        linkedSection = section;
        const dest =
          b.hash === "#how" && trigger
            ? trigger.start
            : section.getBoundingClientRect().top +
              scrollY -
              (b.hash === "#home" ? 0 : 70);
        go(Math.max(0, dest));
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        history.replaceState(null, "", b.hash);
      }
    },
    { signal },
  );
  let hoverCleanup = () => {};
  function hoverEffects() {
    hoverCleanup();
    if (!enabled()) return;
    const releases = [];
    root
      .querySelectorAll(".magnetic")
      .forEach((el) => releases.push(magnetic(el)));
    root
      .querySelectorAll(".feature-grid article")
      .forEach((el) => releases.push(tilt(el, { max: 6 })));
    hoverCleanup = () => releases.forEach((fn) => fn());
  }
  hoverEffects();
  root.addEventListener("motion", hoverEffects, { signal });
  media.addEventListener("change", hoverEffects, { signal });
  async function refresh() {
    const id = ++token;
    dispose();
    dispose = () => {};
    floats.forEach((f) => f.style.removeProperty("--lift"));
    if (!enabled()) return;
    const releases = [];
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        root
          .querySelectorAll("[data-count]")
          .forEach((el) => releases.push(counter(el, +el.dataset.count)));
      }
    });
    observer.observe(find("#numbers"));
    dispose = () => {
      observer.disconnect();
      releases.forEach((fn) => fn());
      root
        .querySelectorAll("[data-count]")
        .forEach((el) => (el.textContent = el.dataset.count));
    };
    try {
      const { default: Lenis } = await libraries();
      if (id !== token || signal.aborted) return;
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);
      lenis = new Lenis({
        lerp: 0.14,
        autoRaf: true,
        prevent: () => !!root.querySelector("dialog[open]"),
      });
      lenis.on("scroll", ScrollTrigger.update);
      const anchor = [
        ...root.querySelectorAll("#features,#numbers,#rolesLink,#faq,#start"),
      ].find(
        (el) =>
          el.getBoundingClientRect().bottom > 0 &&
          el.getBoundingClientRect().top < innerHeight,
      );
      const before = anchor?.getBoundingClientRect().top;
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: story,
            pin: true,
            scrub: 0.6,
            start: "top top",
            end: () => "+=" + Math.max(2100, innerHeight * 3.5),
            invalidateOnRefresh: true,
          },
          onUpdate: () => change(Math.round(tl.progress() * 6)),
        });
        tl.fromTo(
          rig,
          { rotationY: -18, xPercent: -2 },
          { rotationY: 18, xPercent: 2, duration: 1, ease: "none" },
        );
        trigger = tl.scrollTrigger;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: "#problem",
              start: "top 86%",
              end: "center 47%",
              scrub: 0.4,
            },
          })
          .fromTo(".route", { scaleX: 0 }, { scaleX: 1 })
          .to(".pain", { opacity: 0.35, y: -12 }, 0)
          .fromTo(
            "#problem h2",
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0 },
            0.1,
          );
      }, root);
      releases.push(() => {
        linkedSection = null;
        ctx.revert();
        trigger = null;
        lenis.destroy();
        lenis = null;
      });
      // Pin spacing changes the document height. Resolve a first-click destination
      // only after ScrollTrigger and Lenis agree on the new scroll range.
      ScrollTrigger.refresh();
      lenis.resize();
      if (linkedSection && linkedSection !== story) {
        go(
          Math.max(
            0,
            scrollY +
              linkedSection.getBoundingClientRect().top -
              (linkedSection.id === "home" ? 0 : 70),
          ),
        );
      } else if (anchor)
        go(scrollY + anchor.getBoundingClientRect().top - before);
      else if (
        location.hash === "#how" &&
        Math.abs(story.getBoundingClientRect().top) < 100
      )
        go(trigger.start + (current / 6) * (trigger.end - trigger.start));
    } catch {
      /* Arrow navigation remains available without the libraries. */
    }
  }
  media.addEventListener("change", refresh, { signal });
  root.addEventListener("motion", refresh, { signal });
  // Set up scroll effects at the first intent to navigate, keeping first paint light.
  let started = false;
  function activate() {
    if (started) return;
    started = true;
    refresh();
  }
  // A menu tap should not start scroll work. Keep keyboard and anchor jumps native.
  for (const event of ["wheel", "touchmove", "scroll"]) {
    window.addEventListener(event, activate, {
      once: true,
      passive: true,
      signal,
    });
  }
  if (location.hash || scrollY) activate();
  signal.addEventListener("abort", () => {
    token++;
    hoverCleanup();
    cancelAnimationFrame(frame);
    dispose();
  });
}
