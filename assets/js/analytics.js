// Vercel Web Analytics: анонімна статистика переглядів без cookie.
// Скрипт віддає сам Vercel за адресою /_vercel/insights/script.js, тому на Netlify,
// GitHub Pages і локальному сервері його немає — там аналітику не підключаємо.
"use strict";

(() => {
  if (!location.hostname.endsWith(".vercel.app")) return;
  window.va =
    window.va ||
    function (...args) {
      (window.vaq = window.vaq || []).push(args);
    };
  const script = document.createElement("script");
  script.src = "/_vercel/insights/script.js";
  script.defer = true;
  document.head.append(script);
})();
