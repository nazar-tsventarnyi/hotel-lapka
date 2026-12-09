// ЛР 13: карусель і форма відгуків, поява блоків під час прокрутки, стан відео.
"use strict";

(() => {
  const STORE = "lapka-reviews";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- сховище власних відгуків ----------
  const readOwn = () => {
    try {
      const list = JSON.parse(localStorage.getItem(STORE) || "[]");
      return Array.isArray(list) ? list.filter((r) => r && typeof r.text === "string") : [];
    } catch {
      return [];
    }
  };
  const writeOwn = (list) => {
    try {
      localStorage.setItem(STORE, JSON.stringify(list));
      return true;
    } catch {
      return false;
    }
  };

  // ---------- картка відгуку (лише textContent, без вставки HTML з даних користувача) ----------
  const STAR_PATH = "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z";
  const svgNS = "http://www.w3.org/2000/svg";
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const dateFormat = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" });

  function buildCard(review) {
    const card = el("article", "review-card is-own");
    card.setAttribute("aria-label", `Ваш відгук від ${review.name}`);
    const stars = el("div", "review-stars");
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", `Оцінка ${review.rating} з 5`);
    for (let i = 0; i < 5; i++) {
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("aria-hidden", "true");
      if (i >= review.rating) svg.setAttribute("class", "is-off");
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", STAR_PATH);
      svg.append(path);
      stars.append(svg);
    }
    const typeLabel = review.type === "dog" ? "собака" : "кіт";
    const pet = review.pet ? `${typeLabel} ${review.pet}` : typeLabel;
    const meta = el("div", "review-meta");
    const avatar = el("span", "review-avatar", review.name.trim().charAt(0).toUpperCase());
    avatar.setAttribute("aria-hidden", "true");
    const who = el("div");
    who.append(el("p", "review-name", review.name), el("p", "review-pet", pet));
    meta.append(avatar, who);
    const date = review.date ? dateFormat.format(new Date(review.date)) : "";
    card.append(stars, el("p", "review-text", review.text), el("span", "review-tag", `Ваш відгук${date ? " · " + date : ""}`), meta);
    return card;
  }

  // ---------- карусель на головній ----------
  function initCarousel(root) {
    const track = root.querySelector("[data-reviews-track]");
    const dots = root.querySelector("[data-reviews-dots]");
    const prev = root.querySelector("[data-reviews-prev]");
    const next = root.querySelector("[data-reviews-next]");
    const toggle = root.querySelector("[data-reviews-autoplay]");
    const progress = root.querySelector(".reviews-progress");
    const DELAY = 5000;
    let timer = null;
    let index = 0;
    let userPaused = reduceMotion;
    let hovered = false;
    let visible = false;

    readOwn().slice().reverse().forEach((review) => track.prepend(buildCard(review)));
    // Після додавання власних відгуків карусель починає з першої картки, а не зсувається на одну.
    track.scrollLeft = 0;
    const cards = () => Array.from(track.children);
    const perView = () => {
      const first = cards()[0];
      return first ? Math.max(1, Math.round(track.clientWidth / first.getBoundingClientRect().width)) : 1;
    };
    const pageCount = () => Math.max(1, cards().length - perView() + 1);

    const renderDots = () => {
      dots.replaceChildren();
      for (let i = 0; i < pageCount(); i++) {
        const b = el("button");
        b.type = "button";
        b.setAttribute("aria-label", `Відгук ${i + 1} з ${pageCount()}`);
        b.addEventListener("click", () => { goTo(i); restart(); });
        dots.append(b);
      }
      markDots();
    };
    const markDots = () => {
      Array.from(dots.children).forEach((b, i) => b.setAttribute("aria-current", String(i === index)));
      if (prev) prev.disabled = false;
      if (next) next.disabled = false;
    };
    const goTo = (i) => {
      const count = pageCount();
      index = ((i % count) + count) % count;
      const list = cards();
      track.scrollTo({ left: list[index].offsetLeft - list[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      markDots();
    };

    let scrollTimer = null;
    track.addEventListener("scroll", () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const list = cards();
        const x = track.scrollLeft;
        let best = 0;
        list.forEach((c, i) => {
          if (Math.abs(c.offsetLeft - list[0].offsetLeft - x) < Math.abs(list[best].offsetLeft - list[0].offsetLeft - x)) best = i;
        });
        index = Math.min(best, pageCount() - 1);
        markDots();
      }, 120);
    }, { passive: true });

    const running = () => !userPaused && !hovered && visible && !document.hidden;
    const stop = () => {
      clearTimeout(timer);
      timer = null;
      progress?.classList.remove("is-running");
    };
    const restart = () => {
      stop();
      if (!running()) return;
      if (progress) {
        progress.style.setProperty("--reviews-delay", `${DELAY}ms`);
        void progress.offsetWidth; // перезапуск CSS-анімації смужки
        progress.classList.add("is-running");
      }
      timer = setTimeout(() => { goTo(index + 1); restart(); }, DELAY);
    };

    prev?.addEventListener("click", () => { goTo(index - 1); restart(); });
    next?.addEventListener("click", () => { goTo(index + 1); restart(); });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(index + 1); restart(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(index - 1); restart(); }
    });
    root.addEventListener("pointerenter", () => { hovered = true; stop(); });
    root.addEventListener("pointerleave", () => { hovered = false; restart(); });
    root.addEventListener("focusin", () => { hovered = true; stop(); });
    root.addEventListener("focusout", (event) => { if (!root.contains(event.relatedTarget)) { hovered = false; restart(); } });
    document.addEventListener("visibilitychange", restart);

    const setToggle = () => {
      if (!toggle) return;
      toggle.setAttribute("aria-pressed", String(userPaused));
      toggle.setAttribute("aria-label", userPaused ? "Увімкнути автопрокрутку відгуків" : "Зупинити автопрокрутку відгуків");
      toggle.querySelector('[data-icon="pause"]').classList.toggle("hidden", userPaused);
      toggle.querySelector('[data-icon="play"]').classList.toggle("hidden", !userPaused);
    };
    if (toggle) {
      if (reduceMotion) toggle.disabled = true;
      toggle.addEventListener("click", () => { userPaused = !userPaused; setToggle(); restart(); });
      setToggle();
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        restart();
      }, { threshold: 0.35 }).observe(root);
    } else {
      visible = true;
    }
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { index = Math.min(index, pageCount() - 1); renderDots(); goTo(index); }, 150);
    });
    renderDots();
    restart();
  }

  // ---------- форма відгуку ----------
  function initForm(form) {
    const list = document.querySelector("[data-reviews-list]");
    const status = form.querySelector("[data-review-status]");
    const clear = form.querySelector("[data-review-clear]");
    const counter = form.querySelector("[data-review-counter]");
    const text = form.elements.text;

    const own = readOwn();
    own.slice().reverse().forEach((r) => list?.prepend(buildCard(r)));
    const syncClear = () => {
      const has = readOwn().length > 0;
      clear.classList.toggle("hidden", !has);
      clear.classList.toggle("inline-flex", has);
    };
    syncClear();

    text.addEventListener("input", () => { counter.textContent = String(text.value.length); });

    const setError = (field, message) => {
      const p = form.querySelector(`[data-error-for="${field}"]`);
      const input = field === "rating" ? null : form.elements[field];
      p.textContent = message;
      p.classList.toggle("hidden", !message);
      if (input) {
        input.setAttribute("aria-invalid", String(Boolean(message)));
        input.classList.toggle("border-danger", Boolean(message));
      }
      return !message;
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = form.elements.name.value.trim().replace(/\s+/g, " ");
      const pet = form.elements.pet.value.trim().replace(/\s+/g, " ").slice(0, 30);
      const type = form.elements.type.value === "dog" ? "dog" : "cat";
      const rating = Number(new FormData(form).get("rating"));
      const body = text.value.trim();
      const checks = [
        setError("name", /^[\p{L}][\p{L}'’ -]{1,39}$/u.test(name) ? "" : "Вкажіть ім’я: від 2 до 40 літер."),
        setError("rating", rating >= 1 && rating <= 5 ? "" : "Оберіть оцінку від 1 до 5 зірок."),
        setError("text", body.length >= 20 && body.length <= 500 ? "" : "Напишіть відгук від 20 до 500 символів."),
      ];
      if (checks.includes(false)) {
        status.textContent = "";
        const [okName, okRating] = checks;
        (!okName ? form.elements.name : !okRating ? form.querySelector('input[name="rating"]') : text).focus();
        return;
      }
      const review = { name, pet, type, rating, text: body, date: new Date().toISOString() };
      const saved = writeOwn([review, ...readOwn()].slice(0, 20));
      const card = buildCard(review);
      card.classList.add("is-new");
      list?.prepend(card);
      form.reset();
      counter.textContent = "0";
      syncClear();
      status.textContent = saved
        ? "Дякуємо! Відгук додано до списку та каруселі на головній."
        : "Відгук показано, але браузер не дозволив його зберегти.";
      card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });

    clear.addEventListener("click", () => {
      writeOwn([]);
      list?.querySelectorAll(".review-card.is-own").forEach((c) => c.remove());
      syncClear();
      status.textContent = "Ваші відгуки видалено з цього браузера.";
    });
  }

  // ---------- поява блоків під час прокрутки ----------
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    items.forEach((i) => io.observe(i));
  }

  // ---------- відео: ховаємо значок під час відтворення ----------
  function initFilm() {
    document.querySelectorAll("[data-film]").forEach((frame) => {
      const video = frame.querySelector("video");
      if (!video) return;
      video.addEventListener("play", () => frame.classList.add("is-playing"));
      video.addEventListener("pause", () => frame.classList.remove("is-playing"));
      video.addEventListener("ended", () => frame.classList.remove("is-playing"));
    });
  }

  const start = () => {
    document.querySelectorAll("[data-reviews-carousel]").forEach(initCarousel);
    document.querySelectorAll("[data-review-form]").forEach(initForm);
    initReveal();
    initFilm();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
