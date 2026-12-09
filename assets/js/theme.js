// Перемикач світлої та темної теми.
// Підключається в <head> без defer: клас .dark ставиться до першого відмальовування,
// тому сторінка не «блимає» світлою темою. Inline-скрипти заборонені CSP, тому це окремий файл.
(function () {
  "use strict";

  var STORAGE_KEY = "lapka-theme";
  var THEME_COLORS = { light: "#49664E", dark: "#171411" };
  var root = document.documentElement;
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  // localStorage може бути недоступним (приватний режим, заблоковані cookie) —
  // тоді тема просто не запам'ятовується, а сайт працює далі.
  function readStored() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function store(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* вибір діє до перезавантаження сторінки */
    }
  }

  function currentTheme() {
    return root.classList.contains("dark") ? "dark" : "light";
  }

  function syncControls(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[theme]);
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].setAttribute("aria-pressed", String(theme === "dark"));
      buttons[i].setAttribute(
        "title",
        theme === "dark" ? "Увімкнути світлу тему" : "Увімкнути темну тему",
      );
    }
  }

  function apply(theme) {
    root.classList.toggle("dark", theme === "dark");
    syncControls(theme);
  }

  // 1. Збережений вибір користувача, 2. налаштування системи.
  apply(readStored() || (systemDark.matches ? "dark" : "light"));

  // Якщо користувач ще нічого не обирав, сайт слідує за темою системи.
  systemDark.addEventListener("change", function (event) {
    if (!readStored()) apply(event.matches ? "dark" : "light");
  });

  // Синхронізація між відкритими вкладками.
  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY && (event.newValue === "dark" || event.newValue === "light")) {
      apply(event.newValue);
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    syncControls(currentTheme());
    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-theme-toggle]");
      if (!button) return;
      var next = currentTheme() === "dark" ? "light" : "dark";
      apply(next);
      store(next);
    });
    // Плавний перехід вмикаємо лише після першого відмальовування.
    window.requestAnimationFrame(function () {
      root.classList.add("theme-ready");
    });
  });
})();
