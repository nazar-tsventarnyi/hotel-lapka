// Перемикач світлої та чорної теми. Підключається в <head> без defer,
// щоб тема застосувалась до першого малювання сторінки (без «спалаху» світлого фону).
(() => {
  "use strict";
  const KEY = "lapka-theme";
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const saved = () => {
    try {
      const value = localStorage.getItem(KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch {
      return null;
    }
  };
  const save = (value) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* приватний режим: тема просто не запам'ятається */
    }
  };
  const preferred = () => saved() || (media.matches ? "dark" : "light");

  const apply = (theme) => {
    const dark = theme === "dark";
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#000000" : "#49664E");
    const label = dark ? "Увімкнути світлу тему" : "Увімкнути темну тему";
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", label);
      button.title = label;
    });
  };

  apply(preferred());

  media.addEventListener("change", () => {
    if (!saved()) apply(preferred());
  });

  // Тема, обрана в іншій вкладці, одразу застосовується і тут.
  window.addEventListener("storage", (event) => {
    if (event.key === KEY) apply(preferred());
  });

  const init = () => {
    apply(preferred());
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
          root.classList.add("theme-switching");
          window.setTimeout(() => root.classList.remove("theme-switching"), 400);
        }
        save(next);
        apply(next);
      });
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
