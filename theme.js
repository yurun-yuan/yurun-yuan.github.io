// Run before the stylesheet so a returning reader never sees the wrong palette.
(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "yurun-theme";
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {
    // Storage may be blocked. The switch still works for this page.
  }

  function apply() {
    const dark = preference ? preference === "dark" : system.matches;
    root.dataset.theme = dark ? "dark" : "light";
    const button = document.querySelector(".theme-toggle");
    if (button) {
      button.setAttribute("aria-checked", dark);
      button.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue;
    apply();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    apply();
    button.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      apply();
      try {
        localStorage.setItem(key, preference);
      } catch {
        // Retain the in-memory preference.
      }
    });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("theme-ready")));
  });
})();
