(() => {
  "use strict";

  const LIMITS = {
    days: { min: 1, max: 60 },
    portion: { min: 10, max: 2000 },
    pets: { min: 1, max: 3 },
  };

  const PACKS = new Map([
    [85, ["пауч", "паучі", "паучів"]],
    [400, ["пачка", "пачки", "пачок"]],
    [1500, ["пакет", "пакети", "пакетів"]],
    [2000, ["пакет", "пакети", "пакетів"]],
    [10000, ["мішок", "мішки", "мішків"]],
  ]);

  const DAY_FORMS = ["доба", "доби", "діб"];
  const PET_FORMS = ["улюбленець", "улюбленці", "улюбленців"];

  const ERROR_CLASSES = ["border-danger", "bg-danger/5", "ring-2", "ring-danger/20", "hover:border-danger"];
  const NORMAL_CLASSES = ["border-input", "hover:border-ink"];

  const numberFormat = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 });

  const plural = (count, [one, few, many]) => {
    const n = Math.abs(count) % 100;
    const last = n % 10;
    if (n > 10 && n < 20) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
  };

  const formatWeight = (grams) =>
    grams >= 1000 ? `${numberFormat.format(grams / 1000)} кг` : `${numberFormat.format(grams)} г`;

  const readNumber = (input) => {
    const raw = input.value.trim();
    if (input.validity.badInput) return { error: "bad" };
    if (raw === "") return { error: "empty" };
    const value = Number(raw);
    if (!Number.isFinite(value)) return { error: "bad" };
    return { value };
  };

  const validateDays = (input) => {
    const { value, error } = readNumber(input);
    if (error === "empty") return { error: "Вкажіть кількість діб." };
    if (error) return { error: "Введіть кількість діб цифрами." };
    if (!Number.isInteger(value)) return { error: "Кількість діб має бути цілим числом." };
    if (value < LIMITS.days.min || value > LIMITS.days.max) {
      return { error: `Введіть кількість діб від ${LIMITS.days.min} до ${LIMITS.days.max}.` };
    }
    return { value };
  };

  const validatePortion = (input) => {
    const { value, error } = readNumber(input);
    if (error === "empty") return { error: "Вкажіть денну порцію в грамах." };
    if (error) return { error: "Введіть порцію цифрами." };
    if (value < LIMITS.portion.min || value > LIMITS.portion.max) {
      return { error: `Порція має бути від ${LIMITS.portion.min} до ${LIMITS.portion.max}\u00a0г.` };
    }
    return { value: Math.round(value * 10) / 10 };
  };

  const normalizePets = (input) => {
    const value = Math.round(Number(input.value));
    const safe = Number.isFinite(value)
      ? Math.min(LIMITS.pets.max, Math.max(LIMITS.pets.min, value))
      : LIMITS.pets.min;
    if (String(safe) !== input.value) input.value = String(safe);
    return safe;
  };

  const validatePack = (select) => {
    const value = Number(select.value);
    if (!PACKS.has(value)) return { error: "Оберіть розмір упаковки зі списку." };
    return { value };
  };

  const initFoodWidget = (root) => {
    const field = (name) => root.querySelector(`[data-field="${name}"]`);
    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const errorBox = (name) => root.querySelector(`[data-error="${name}"]`);

    const fields = {
      days: field("days"),
      portion: field("portion"),
      pets: field("pets"),
      pack: field("pack"),
      reserve: field("reserve"),
    };
    const view = {
      petsValue: root.querySelector("output"),
      warning: out("warning"),
      result: out("result"),
      packs: out("packs"),
      packsNote: out("packsNote"),
      total: out("total"),
      formula: out("formula"),
      left: out("left"),
    };
    if ([...Object.values(fields), ...Object.values(view)].some((el) => !el)) return;

    const setFieldState = (name, message) => {
      const input = fields[name];
      const box = errorBox(name);
      const invalid = Boolean(message);
      input.classList.remove(...(invalid ? NORMAL_CLASSES : ERROR_CLASSES));
      input.classList.add(...(invalid ? ERROR_CLASSES : NORMAL_CLASSES));
      input.setAttribute("aria-invalid", String(invalid));
      if (box) {
        box.textContent = message || "";
        box.hidden = !invalid;
      }
    };

    const render = () => {
      const days = validateDays(fields.days);
      const portion = validatePortion(fields.portion);
      const pack = validatePack(fields.pack);
      const pets = normalizePets(fields.pets);
      view.petsValue.textContent = String(pets);

      setFieldState("days", days.error);
      setFieldState("portion", portion.error);
      setFieldState("pack", pack.error);

      const totalDays = days.error ? 0 : days.value + (fields.reserve.checked ? 1 : 0);
      const total = portion.error ? 0 : Math.round(portion.value * pets * totalDays);
      const valid = !days.error && !portion.error && !pack.error && Number.isFinite(total) && total > 0;

      view.warning.hidden = valid;
      view.result.hidden = !valid;
      if (!valid) return;

      const packs = Math.ceil(total / pack.value);
      const left = packs * pack.value - total;
      const reserveNote = fields.reserve.checked ? " (з запасом)" : "";

      view.packs.textContent = `${packs} ${plural(packs, PACKS.get(pack.value))}`;
      view.packsNote.textContent = `по ${formatWeight(pack.value)}`;
      view.total.textContent = formatWeight(total);
      view.formula.textContent =
        `${numberFormat.format(portion.value)} г × ${pets} ${plural(pets, PET_FORMS)} × ` +
        `${totalDays} ${plural(totalDays, DAY_FORMS)}${reserveNote}`;
      view.left.textContent = left > 0 ? formatWeight(left) : "без залишку";
    };

    root.querySelector("form")?.addEventListener("submit", (event) => event.preventDefault());
    Object.values(fields).forEach((el) => {
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });
    render();
  };

  const start = () => document.querySelectorAll("[data-food-widget]").forEach(initFoodWidget);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
