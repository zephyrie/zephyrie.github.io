// Apply the saved preference before the page paints. New visitors follow the OS.
(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "mz-theme";
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  let toggle;
  let darkImage;

  function apply() {
    const dark = preference === "dark" || (preference !== "light" && system.matches);
    const mode = dark ? "dark" : "light";
    const changed = root.dataset.theme !== mode;
    root.style.colorScheme = mode;
    root.dataset.theme = mode;
    if (toggle) {
      toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
      toggle.setAttribute("aria-label", toggle.title);
      darkImage.media = dark ? "all" : "not all";
    }
    if (changed) window.dispatchEvent(new Event("themechange"));
  }

  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.querySelector(".theme-toggle");
    darkImage = document.querySelector(".fallback source");
    apply();
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      apply();
      try { localStorage.setItem(key, preference); } catch {}
    });
  });
})();
