if ("serviceWorker" in navigator) {
  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker
        .register(new URL("../../sw.js", import.meta.url))
        .catch(() => {
          document.documentElement.dataset.offline = "unavailable";
        });
    },
    { once: true },
  );
}
