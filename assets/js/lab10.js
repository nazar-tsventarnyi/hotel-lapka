const initLab10 = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LIBS = {
    swiperCss: "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css",
    swiperJs: "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js",
    fancyboxCss: "https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css",
    fancyboxJs: "https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js",
  };

  const loadCss = (href) =>
    new Promise((resolve) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = resolve;
      link.onerror = resolve;
      document.head.insertBefore(link, document.querySelector('link[rel="stylesheet"]'));
    });

  const loadScript = (src) =>
    new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });

  const gallery = document.querySelector(".gallery-swiper");
  let swiper = null;
  let userPaused = reduceMotion;

  const initSwiper = () => {
    if (!gallery || typeof Swiper === "undefined") return;
    swiper = new Swiper(gallery, {
      rewind: true,
      speed: reduceMotion ? 0 : 600,
      spaceBetween: 16,
      slidesPerView: 1,
      grabCursor: true,
      watchSlidesProgress: true,
      autoplay: reduceMotion
        ? false
        : { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true },
      keyboard: { enabled: true, onlyInViewport: true },
      pagination: { el: ".gallery-pagination", clickable: true },
      navigation: { nextEl: ".gallery-next", prevEl: ".gallery-prev" },
      a11y: {
        prevSlideMessage: "Попередній слайд",
        nextSlideMessage: "Наступний слайд",
        paginationBulletMessage: "Перейти до слайда {{index}}",
        slideLabelMessage: "{{index}} з {{slidesLength}}",
      },
      breakpoints: {
        640: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 },
      },
    });

    const toggle = document.querySelector(".gallery-autoplay");
    const setToggle = (paused) => {
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.setAttribute("aria-label", paused ? "Увімкнути автопрокрутку" : "Зупинити автопрокрутку");
      toggle.querySelector('[data-icon="pause"]').classList.toggle("hidden", paused);
      toggle.querySelector('[data-icon="play"]').classList.toggle("hidden", !paused);
    };
    if (reduceMotion) {
      setToggle(true);
      toggle.disabled = true;
    } else {
      toggle.addEventListener("click", () => {
        userPaused = !userPaused;
        if (userPaused) swiper.autoplay.stop();
        else swiper.autoplay.start();
        setToggle(userPaused);
      });
    }
  };

  const initFancybox = () => {
    if (typeof Fancybox === "undefined") return;
    Fancybox.bind('[data-fancybox="lapka-gallery"]', {
      Carousel: { transition: reduceMotion ? false : "fade" },
      Images: { zoom: true, Panzoom: { maxScale: 3 } },
      Hash: false,
      Thumbs: { type: "classic" },
      on: {
        init: () => {
          if (swiper && swiper.autoplay) swiper.autoplay.stop();
        },
        close: (fancybox) => {
          const slide = fancybox.getSlide();
          if (swiper && slide && Number.isInteger(slide.index)) swiper.slideTo(slide.index);
          if (swiper && swiper.autoplay && !userPaused) swiper.autoplay.start();
        },
      },
      Toolbar: {
        display: { left: ["infobar"], middle: ["zoomIn", "zoomOut"], right: ["slideshow", "fullscreen", "close"] },
      },
      l10n: {
        CLOSE: "Закрити",
        NEXT: "Наступне фото",
        PREV: "Попереднє фото",
        MODAL: "Закрити вікно можна клавішею Esc",
        ERROR: "Не вдалося завантажити фото",
        IMAGE_ERROR: "Фото не знайдено",
        TOGGLE_ZOOM: "Збільшити або зменшити",
        TOGGLE_FULLSCREEN: "На весь екран",
        TOGGLE_SLIDESHOW: "Слайдшоу",
        ZOOMIN: "Збільшити",
        ZOOMOUT: "Зменшити",
        TOGGLE_THUMBS: "Мініатюри",
      },
    });
  };

  let galleryReady = null;
  const loadGallery = () => {
    galleryReady ??= Promise.all([
      loadCss(LIBS.swiperCss),
      loadCss(LIBS.fancyboxCss),
      loadScript(LIBS.swiperJs),
      loadScript(LIBS.fancyboxJs),
    ]).then(() => {
      initSwiper();
      initFancybox();
    });
    return galleryReady;
  };

  if (gallery) {
    const section = gallery.closest("section") || gallery;
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          loadGallery().catch(() => {});
        },
        { rootMargin: "800px 0px" },
      );
      observer.observe(section);
    } else {
      loadGallery().catch(() => {});
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest('[data-fancybox="lapka-gallery"]');
      if (!link || typeof Fancybox !== "undefined") return;
      event.preventDefault();
      loadGallery()
        .then(() => link.click())
        .catch(() => {
          window.location.href = link.href;
        });
    });
  }

  const typedTarget = document.getElementById("typed-text");
  if (typedTarget && typeof Typed !== "undefined" && !reduceMotion) {
    typedTarget.textContent = "";
    typedTarget.classList.add("is-typing");
    new Typed(typedTarget, {
      strings: [
        "щоденний догляд.",
        "прогулянки за розпорядком.",
        "звичний корм за вашим планом.",
        "фотооновлення щодня.",
        "індивідуальна гра.",
      ],
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 1600,
      loop: true,
      smartBackspace: true,
      showCursor: false,
    });
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLab10);
} else {
  initLab10();
}
