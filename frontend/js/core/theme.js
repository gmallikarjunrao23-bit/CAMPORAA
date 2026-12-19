const system = matchMedia("(prefers-color-scheme: dark)");
/** Bind theme preferences for the lifetime of the page. */
export function theme(root, signal) {
  const doc = document.documentElement;
  function apply(mode) {
    doc.dataset.mode = mode;
    doc.dataset.theme =
      mode === "system" ? (system.matches ? "dark" : "light") : mode;
    root
      .querySelectorAll("[data-mode-choice]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", b.dataset.modeChoice === mode),
      );
  }
  apply(doc.dataset.mode || "system");
  system.addEventListener("change", () => apply(doc.dataset.mode), { signal });
  root.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-mode-choice]");
      if (!b) return;
      const mode = b.dataset.modeChoice;
      try {
        localStorage.setItem("theme", mode);
      } catch {
        /* Storage may be unavailable in private browsing. */
      }
      if (
        !document.startViewTransition ||
        document.body.classList.contains("reduce") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return apply(mode);
      const rect = b.getBoundingClientRect(),
        x = rect.left + rect.width / 2,
        y = rect.top + rect.height / 2;
      const r = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y),
      );
      const transition = document.startViewTransition(() => apply(mode));
      transition.ready
        .then(() =>
          doc.animate(
            {
              clipPath: [0, r].map(
                (n) => "circle(" + n + "px at " + x + "px " + y + "px)",
              ),
            },
            {
              duration: 360,
              easing: "ease-out",
              pseudoElement: "::view-transition-new(root)",
            },
          ),
        )
        .catch(() => apply(mode));
    },
    { signal },
  );
}
