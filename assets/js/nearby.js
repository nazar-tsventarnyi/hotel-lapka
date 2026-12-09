// Сторінка «Лапки поруч»: підбір послуг і каталог партнерів.
// Усі дані (тарифи, послуги, партнери) завантажуються з assets/data/data.json через fetch.
// Розмітка з даних створюється через DOM-методи і textContent — без innerHTML,
// тому текст із JSON не може виконатися як HTML.
"use strict";

(() => {
  const DATA_URL = "assets/data/data.json";
  const TIMEOUT_MS = 8000;
  const MAX_DAYS = 60;
  const MAX_QUERY = 60;

  const pickerForm = document.querySelector("[data-picker-form]");
  const filtersForm = document.querySelector("[data-catalog-filters]");
  if (!pickerForm || !filtersForm) return;

  const ui = {
    sizeOptions: pickerForm.querySelector("[data-size-options]"),
    days: pickerForm.querySelector("#picker-days"),
    daysError: document.getElementById("picker-days-error"),
    result: document.querySelector("[data-picker-result]"),
    plan: document.querySelector("[data-picker-plan]"),
    reason: document.querySelector("[data-picker-reason]"),
    rate: document.querySelector("[data-picker-rate]"),
    total: document.querySelector("[data-picker-total]"),
    walks: document.querySelector("[data-picker-walks]"),
    calcLink: document.querySelector("[data-picker-calc]"),
    partnersLink: document.querySelector("[data-picker-partners]"),
    services: document.querySelector("[data-picker-services]"),
    status: document.querySelector("[data-catalog-status]"),
    error: document.querySelector("[data-catalog-error]"),
    errorText: document.querySelector("[data-catalog-error-text]"),
    retry: document.querySelector("[data-catalog-retry]"),
    empty: document.querySelector("[data-catalog-empty]"),
    clear: document.querySelector("[data-catalog-clear]"),
    list: document.querySelector("[data-catalog-list]"),
    note: document.querySelector("[data-catalog-note]"),
    catalogTitle: document.getElementById("catalog-title"),
  };

  let data = null;
  const money = (value) => `${new Intl.NumberFormat("uk-UA").format(value)} ₴`;
  const distanceFormat = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 1 });

  function plural(count, [one, few, many]) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // ---------- Завантаження даних ----------

  function isValidPartner(item, types) {
    return (
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      item.name.trim() !== "" &&
      Object.hasOwn(types, item.type) &&
      Array.isArray(item.species) &&
      item.species.every((pet) => pet === "cat" || pet === "dog") &&
      Number.isFinite(item.distanceKm) &&
      item.distanceKm >= 0
    );
  }

  async function loadData() {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(DATA_URL, { signal: controller.signal, cache: "no-cache" });
      if (!response.ok) throw Object.assign(new Error(`Сервер повернув помилку ${response.status}.`), { network: true });
      let json;
      try {
        json = await response.json();
      } catch {
        throw new Error("Файл даних пошкоджений і не читається як JSON.");
      }
      if (!json || !json.rates || !json.sizes || !Array.isArray(json.services) || !Array.isArray(json.partners)) {
        throw new Error("У файлі даних бракує потрібних розділів.");
      }
      const partners = json.partners.filter((item) => isValidPartner(item, json.types));
      if (partners.length !== json.partners.length) {
        console.warn(`data.json: пропущено некоректних записів — ${json.partners.length - partners.length}`);
      }
      return { ...json, partners };
    } catch (error) {
      if (error.name === "AbortError") throw Object.assign(new Error("Сервер не відповів за 8 секунд."), { network: true });
      if (error instanceof TypeError) throw Object.assign(new Error("Немає з’єднання з сервером."), { network: true });
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }

  // ---------- Підбір послуг ----------

  function pickerState() {
    const form = new FormData(pickerForm);
    return {
      species: form.get("species") === "dog" ? "dog" : "cat",
      size: form.get("size") || "medium",
      needs: new Set(form.getAll("needs")),
      daysInput: ui.days.value.trim(),
    };
  }

  function parseDays(input) {
    if (!/^\d{1,2}$/.test(input)) return null;
    const days = Number(input);
    return days >= 1 && days <= MAX_DAYS ? days : null;
  }

  function renderSizes(species) {
    const current = new FormData(pickerForm).get("size") || "medium";
    ui.sizeOptions.replaceChildren(
      ...data.sizes[species].map((size) => {
        const label = el(
          "label",
          "flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-field border border-line px-2 py-1.5 text-center text-sm has-checked:border-brand has-checked:bg-moss has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
        );
        const input = el("input", "sr-only");
        input.type = "radio";
        input.name = "size";
        input.value = size.id;
        input.checked = size.id === current;
        label.append(input, el("span", "", size.label), el("span", "text-xs font-normal text-muted", size.hint));
        return label;
      }),
    );
  }

  // Мінімальна і максимальна ціна партнерів певного типу для виду й розміру тварини.
  function partnerPriceRange(type, species, size) {
    const prices = data.partners
      .filter((p) => p.type === type && p.species.includes(species) && p.prices && Number.isFinite(p.prices[size]))
      .map((p) => p.prices[size]);
    return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
  }

  function recommend({ species, size, needs }) {
    const comfort = needs.has("anxious") || needs.has("senior");
    const plan = comfort ? "comfort" : "basic";
    const services = data.services.filter((service) => {
      if (!service.species.includes(species) || !service.sizes.includes(size)) return false;
      if (service.id === "comfort") return comfort;
      if (service.id === "play") return needs.has("active") && !comfort;
      if (service.needs.length === 0) return true;
      return service.needs.some((need) => needs.has(need));
    });
    return { plan, services };
  }

  function priceText(service, state, dailyRate) {
    if (service.price === "rate") return `${money(dailyRate)} / доба`;
    if (service.price === "partner") {
      const range = partnerPriceRange(service.partnerType, state.species, state.size);
      if (!range) return "уточнюйте в партнерів";
      return range[0] === range[1] ? `${money(range[0])} у партнерів` : `${money(range[0])}–${money(range[1])} у партнерів`;
    }
    if (service.price === 0) return service.unit;
    return `+${money(service.price)} / ${service.unit}`;
  }

  function renderPicker() {
    if (!data) return;
    const state = pickerState();
    const days = parseDays(state.daysInput);
    const { plan, services } = recommend(state);
    const { rates } = data;
    const comfort = plan === "comfort";

    const dailyRate = rates[state.species] + (comfort ? rates.comfort : 0);
    const extras = (state.needs.has("photo") ? rates.photo : 0) + (state.needs.has("active") && !comfort ? rates.play : 0);

    ui.days.setAttribute("aria-invalid", String(days === null));
    ui.daysError.hidden = days !== null;

    ui.plan.textContent = comfort ? "Комфорт" : "Базовий";
    ui.reason.textContent = comfort
      ? "Улюбленцю, який довго звикає або вже літній, потрібно більше уваги: «Комфорт» додає щоденну гру та знайомство з розпорядком."
      : state.needs.has("active")
        ? "Базового тарифу достатньо, а для активного улюбленця додамо індивідуальну гру — це дешевше за «Комфорт»."
        : "Базового тарифу достатньо: індивідуальне місце, догляд і годування звичним кормом.";
    ui.rate.textContent = money(dailyRate + extras);
    ui.total.textContent = days === null ? "—" : money((dailyRate + extras) * days);
    ui.walks.textContent =
      state.species === "dog" ? `Прогулянки для вашого розміру: ${data.walks[state.size]}.` : "";

    const params = new URLSearchParams({ pet: state.species, plan, days: days === null ? "3" : String(days) });
    if (state.needs.has("photo")) params.set("photo", "1");
    if (state.needs.has("active") && !comfort) params.set("play", "1");
    ui.calcLink.href = `calculator.html?${params}`;
    ui.partnersLink.href = `?pet=${state.species}#catalog`;
    ui.partnersLink.dataset.filterPet = state.species;

    // Перемальовуємо картки лише тоді, коли змінився їхній вміст (вид, розмір, особливості).
    const servicesKey = `${state.species}|${state.size}|${[...state.needs].sort()}`;
    if (ui.services.dataset.key === servicesKey) {
      ui.result.setAttribute("aria-busy", "false");
      return;
    }
    ui.services.dataset.key = servicesKey;
    ui.services.replaceChildren(
      ...services.map((service) => {
        const item = el("li", "flex flex-col rounded-card border border-line bg-white p-4");
        const head = el("div", "flex items-start justify-between gap-3");
        head.append(
          el("h4", "font-sans text-base leading-snug font-semibold", service.title),
          el(
            "span",
            `shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              service.provider === "partner" ? "bg-sand/60 text-ink dark:bg-white/10" : "bg-moss text-brand dark:bg-brand/15"
            }`,
            service.provider === "partner" ? "Партнер" : "Лапка",
          ),
        );
        item.append(
          head,
          el("p", "mt-2 flex-1 text-sm leading-relaxed text-muted", service.description),
          el("p", "mt-3 text-sm font-semibold", priceText(service, state, rates[state.species])),
        );
        if (service.partnerType) {
          const link = el("a", "mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-hover", "Знайти поруч →");
          link.href = `?type=${service.partnerType}&pet=${state.species}#catalog`;
          link.dataset.filterType = service.partnerType;
          link.dataset.filterPet = state.species;
          item.append(link);
        }
        return item;
      }),
    );
    ui.result.setAttribute("aria-busy", "false");
  }

  // ---------- Каталог ----------

  const FILTER_KEYS = ["q", "type", "district", "pet", "open24", "sort"];

  const normalize = (text) =>
    String(text)
      .toLocaleLowerCase("uk")
      .replace(/[’ʼ`']/g, "'")
      .replace(/\s+/g, " ")
      .trim();

  function readFilters() {
    const form = new FormData(filtersForm);
    return {
      q: normalize(form.get("q") || "").slice(0, MAX_QUERY),
      type: form.get("type") || "",
      district: form.get("district") || "",
      pet: form.get("pet") || "",
      open24: form.get("open24") === "1",
      sort: form.get("sort") === "name" ? "name" : "distance",
    };
  }

  // Значення з адресного рядка приймаємо лише якщо вони є серед варіантів у формі.
  function setFilters(values) {
    for (const key of FILTER_KEYS) {
      const field = filtersForm.elements[key];
      if (!field || !(key in values)) continue;
      const value = values[key] ?? "";
      if (field.type === "checkbox") field.checked = value === "1" || value === true;
      else if (field.tagName === "SELECT") {
        field.value = [...field.options].some((option) => option.value === value) ? value : field.options[0].value;
      } else field.value = String(value).slice(0, MAX_QUERY);
    }
  }

  function syncUrl(filters) {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filtersForm.elements.q.value.trim());
    for (const key of ["type", "district", "pet"]) if (filters[key]) params.set(key, filters[key]);
    if (filters.open24) params.set("open24", "1");
    if (filters.sort !== "distance") params.set("sort", filters.sort);
    const query = params.toString();
    history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
  }

  function matches(partner, filters) {
    if (filters.type && partner.type !== filters.type) return false;
    if (filters.district && partner.district !== filters.district) return false;
    if (filters.pet && !partner.species.includes(filters.pet)) return false;
    if (filters.open24 && !partner.is24) return false;
    if (!filters.q) return true;
    const haystack = normalize(
      [partner.name, partner.street, partner.district, data.types[partner.type], ...(partner.tags || [])].join(" "),
    );
    return filters.q.split(" ").every((word) => haystack.includes(word));
  }

  function partnerCard(partner) {
    const item = el("li");
    const card = el("article", "flex h-full flex-col rounded-card border border-line bg-white p-5 shadow-card");
    const top = el("div", "flex flex-wrap items-center justify-between gap-2");
    const badges = el("div", "flex flex-wrap gap-1.5");
    badges.append(el("span", "rounded-full bg-moss px-2.5 py-0.5 text-xs font-semibold text-brand dark:bg-brand/15", data.types[partner.type]));
    if (partner.is24) badges.append(el("span", "rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-paper dark:bg-white/15", "24/7"));
    top.append(badges, el("span", "text-sm text-muted", `${distanceFormat.format(partner.distanceKm)} км`));

    const pets = partner.species.map((pet) => (pet === "cat" ? "коти" : "собаки")).join(", ");
    const details = el("dl", "mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm");
    details.append(
      el("dt", "text-muted", "Адреса"),
      el("dd", "", `${partner.street}, ${partner.district} р-н`),
      el("dt", "text-muted", "Графік"),
      el("dd", "", partner.hours || "уточнюйте"),
      el("dt", "text-muted", "Тварини"),
      el("dd", "", pets),
    );
    if (partner.prices) {
      const values = Object.values(partner.prices).filter(Number.isFinite);
      if (values.length) {
        const min = Math.min(...values);
        const max = Math.max(...values);
        details.append(el("dt", "text-muted", "Ціна"), el("dd", "", min === max ? `від ${money(min)}` : `${money(min)}–${money(max)}`));
      }
    }

    const tags = el("ul", "mt-3 flex flex-wrap gap-1.5");
    tags.setAttribute("aria-label", "Послуги");
    for (const tag of partner.tags || []) tags.append(el("li", "rounded-full border border-line px-2.5 py-0.5 text-xs", tag));

    const map = el(
      "a",
      "mt-auto inline-flex min-h-11 items-center gap-1 pt-4 text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-hover",
      "Маршрут на карті",
    );
    map.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${partner.street}, Львів`)}`;
    map.target = "_blank";
    map.rel = "noopener noreferrer";
    map.append(el("span", "sr-only", ` до «${partner.name}» (відкриється в новій вкладці)`));

    card.append(top, el("h3", "mt-3 text-lg leading-tight", partner.name), details, tags, map);
    item.append(card);
    return item;
  }

  function renderCatalog() {
    if (!data) return;
    const filters = readFilters();
    syncUrl(filters);
    const found = data.partners
      .filter((partner) => matches(partner, filters))
      .sort((a, b) =>
        filters.sort === "name" ? a.name.localeCompare(b.name, "uk") : a.distanceKm - b.distanceKm,
      );
    ui.list.replaceChildren(...found.map(partnerCard));
    ui.list.setAttribute("aria-busy", "false");
    ui.empty.hidden = found.length > 0;
    ui.status.textContent = `Знайдено: ${found.length} ${plural(found.length, ["партнер", "партнери", "партнерів"])} із ${data.partners.length}`;
  }

  function fillSelect(select, entries) {
    const first = select.options[0];
    select.replaceChildren(first, ...entries.map(([value, label]) => new Option(label, value)));
  }

  // ---------- Події ----------

  let searchTimer;
  filtersForm.addEventListener("input", (event) => {
    window.clearTimeout(searchTimer);
    // Пошук оновлюємо із затримкою 200 мс, щоб не перемальовувати список на кожну літеру.
    if (event.target.type === "search") searchTimer = window.setTimeout(renderCatalog, 200);
    else renderCatalog();
  });
  filtersForm.addEventListener("submit", (event) => event.preventDefault());
  // Подія reset спрацьовує до того, як поля очистяться, тому рендеримо в наступному кадрі.
  filtersForm.addEventListener("reset", () => window.requestAnimationFrame(renderCatalog));
  ui.clear.addEventListener("click", () => filtersForm.reset());

  pickerForm.addEventListener("submit", (event) => event.preventDefault());
  pickerForm.addEventListener("change", (event) => {
    // Поле діб уже оброблено подією input; повторний рендер під час blur
    // замінив би картки саме тоді, коли користувач натискає посилання в них.
    if (event.target === ui.days) return;
    if (event.target.name === "species") renderSizes(pickerState().species);
    renderPicker();
  });
  pickerForm.addEventListener("input", (event) => {
    if (event.target === ui.days) renderPicker();
  });

  // Посилання «Знайти поруч» не перезавантажують сторінку, а застосовують фільтр.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-filter-type], [data-filter-pet]");
    if (!link || !data) return;
    event.preventDefault();
    filtersForm.reset();
    setFilters({ type: link.dataset.filterType || "", pet: link.dataset.filterPet || "" });
    renderCatalog();
    document.getElementById("catalog").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    ui.catalogTitle.tabIndex = -1;
    ui.catalogTitle.focus({ preventScroll: true });
  });

  async function init() {
    ui.error.hidden = true;
    ui.status.textContent = "Завантажуємо каталог…";
    ui.list.setAttribute("aria-busy", "true");
    try {
      data = await loadData();
    } catch (error) {
      data = null;
      ui.list.replaceChildren();
      ui.list.setAttribute("aria-busy", "false");
      ui.status.textContent = "";
      ui.errorText.textContent = error.network
        ? `${error.message} Перевірте з’єднання з Інтернетом і спробуйте ще раз.`
        : `${error.message} Спробуйте оновити сторінку пізніше.`;
      console.error("Каталог не завантажено:", error.message);
      ui.error.hidden = false;
      delete ui.services.dataset.key;
      ui.services.replaceChildren(el("li", "text-sm text-muted sm:col-span-2", "Рекомендації з’являться після завантаження даних."));
      ui.sizeOptions.replaceChildren(el("p", "text-sm font-normal text-danger", "Не вдалося завантажити розміри."));
      ui.result.setAttribute("aria-busy", "false");
      return;
    }
    if (data.meta?.note) ui.note.textContent = data.meta.note;
    fillSelect(filtersForm.elements.type, Object.entries(data.types));
    const districts = [...new Set(data.partners.map((p) => p.district))].sort((a, b) => a.localeCompare(b, "uk"));
    fillSelect(filtersForm.elements.district, districts.map((d) => [d, d]));
    setFilters(Object.fromEntries(new URLSearchParams(location.search)));
    renderSizes(pickerState().species);
    renderPicker();
    renderCatalog();
  }

  ui.retry.addEventListener("click", init);
  init();
})();
