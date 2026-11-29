const initLab10 = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gallery = document.querySelector(".gallery-swiper");
  let swiper = null;
  let userPaused = reduceMotion;
  if (gallery && typeof Swiper !== "undefined") {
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
  }

  if (typeof Fancybox !== "undefined") {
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
  }

  const typedTarget = document.getElementById("typed-text");
  if (typedTarget && typeof Typed !== "undefined" && !reduceMotion) {
    typedTarget.textContent = "";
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
    });
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLab10);
} else {
  initLab10();
}
