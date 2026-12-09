(function () {
  "use strict";

  const REGEX = {
    name: /^[\p{L}\p{M}]+(?:[ '’ʼ-][\p{L}\p{M}]+)*$/u,
    email:
      /^(?!\.)(?!.*\.\.)[A-Za-z0-9._%+-]{1,64}(?<!\.)@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/,
    phone: /^\+380\d{9}$/,
  };

  const LIMITS = {
    nameMin: 2,
    nameMax: 50,
    messageMin: 10,
    messageMax: 1000,
    phoneLength: 13,
  };

  const STATE_CLASSES = {
    normal: ["border-input", "hover:border-ink"],
    error: ["border-red-500", "bg-red-50", "dark:bg-red-950/40"],
    success: ["border-green-600"],
    checkboxError: ["outline-2", "outline-offset-2", "outline-red-500"],
  };

  const charLength = (text) => Array.from(text).length;

  function plural(n, [one, few, many]) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function validateName(value) {
    const name = value.trim().replace(/\s+/g, " ");
    if (!name) return "Вкажіть ваше ім’я.";
    if (charLength(name) < LIMITS.nameMin) return "Ім’я має містити щонайменше 2 літери.";
    if (charLength(name) > LIMITS.nameMax) return "Ім’я задовге: максимум 50 символів.";
    if (!REGEX.name.test(name)) {
      return "Використовуйте лише літери; між частинами імені — пробіл, апостроф або дефіс.";
    }
    return "";
  }

  function validateEmail(value) {
    const email = value.trim();
    if (!email) return "Вкажіть електронну пошту.";
    if (/\s/.test(email)) return "Адреса не може містити пробілів.";
    if (!email.includes("@")) return "Адреса має містити символ @, наприклад name@gmail.com.";
    if ((email.match(/@/g) || []).length > 1) return "Адреса може містити лише один символ @.";
    if (!REGEX.email.test(email)) {
      return "Перевірте адресу: латинські літери, домен і зона після крапки, наприклад name@ukr.net.";
    }
    return "";
  }

  function validatePhone(value) {
    const phone = value.trim();
    if (!phone) return "Вкажіть номер телефону.";
    if (!phone.startsWith("+380")) return "Номер має починатися з +380.";
    const rest = phone.slice(4);
    if (/\D/.test(rest)) return "Після +380 можуть бути лише цифри, без пробілів і дужок.";
    if (rest.length < 9) {
      const left = 9 - rest.length;
      return `Додайте ще ${left} ${plural(left, ["цифру", "цифри", "цифр"])}: після +380 має бути 9 цифр.`;
    }
    if (rest.length > 9) {
      return `Зайві цифри: після +380 має бути рівно 9, а введено ${rest.length}.`;
    }
    return REGEX.phone.test(phone) ? "" : "Формат номера: +380XXXXXXXXX.";
  }

  function validateMessage(value) {
    const message = value.trim();
    if (!message) return "Напишіть повідомлення.";
    const length = charLength(message);
    if (length < LIMITS.messageMin) {
      const left = LIMITS.messageMin - length;
      return `Повідомлення закоротке: додайте ще ${left} ${plural(left, ["символ", "символи", "символів"])}.`;
    }
    if (length > LIMITS.messageMax) return "Повідомлення задовге: максимум 1000 символів.";
    return "";
  }

  function validateAgreement(checked) {
    return checked ? "" : "Потрібна ваша згода з політикою конфіденційності.";
  }

  function normalizePhone(raw, { addPrefix = true } = {}) {
    const notes = [];
    if (/[^\d+\s().-]/.test(raw)) notes.push("Літери та інші символи прибрано: номер містить лише цифри.");
    else if (/[\s().-]/.test(raw)) notes.push("Пробіли, дужки й дефіси прибрано.");

    const startsWithPlus = raw.trimStart().startsWith("+");
    const digits = raw.replace(/\D/g, "");
    if (!digits) return { value: startsWithPlus ? "+" : "", added: 0, notes };

    if (startsWithPlus) return { value: "+" + digits, added: 0, notes };
    if (!addPrefix) return { value: digits, added: 0, notes };

    if (digits.startsWith("380")) {
      notes.push("Додано знак + перед кодом країни.");
      return { value: "+" + digits, added: 0, notes };
    }
    if (digits.startsWith("80")) {
      notes.push("Номер переведено у формат +380.");
      return { value: "+3" + digits, added: 1, notes };
    }
    if (digits.startsWith("0")) {
      notes.push("Додано код країни +38.");
      return { value: "+38" + digits, added: 2, notes };
    }
    return { value: digits, added: 0, notes };
  }

  const api = {
    REGEX,
    LIMITS,
    validateName,
    validateEmail,
    validatePhone,
    validateMessage,
    validateAgreement,
    normalizePhone,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  window.LapkaFeedback = api;

  const form = document.getElementById("feedbackForm");
  if (!form) return;

  form.noValidate = true;

  const submitButton = document.getElementById("feedback-submit");
  const submitLabel = submitButton.querySelector("[data-submit-label]");
  const submitSpinner = submitButton.querySelector("[data-submit-spinner]");
  const summary = document.getElementById("feedback-summary");
  const phoneNote = document.getElementById("fb-phone-note");
  const counter = document.querySelector("#fb-message-counter [data-counter]");
  const modal = document.getElementById("feedback-modal");

  function makeField(id, validate) {
    const input = document.getElementById(id);
    return {
      input,
      validate,
      error: document.getElementById(`${id}-error`),
      wrapper: input.closest("[data-field]"),
      touched: false,
    };
  }

  const fields = {
    name: makeField("fb-name", () => validateName(fields.name.input.value)),
    email: makeField("fb-email", () => validateEmail(fields.email.input.value)),
    phone: makeField("fb-phone", () => validatePhone(fields.phone.input.value)),
    message: makeField("fb-message", () => validateMessage(fields.message.input.value)),
    agreement: makeField("fb-agreement", () => validateAgreement(fields.agreement.input.checked)),
  };

  let submitAttempted = false;
  let isSubmitting = false;

  function setIcon(field, state) {
    field.wrapper.querySelectorAll("[data-state-icon]").forEach((icon) => {
      icon.classList.toggle("hidden", icon.dataset.stateIcon !== state);
    });
  }

  function setBorder(field, state) {
    const { input } = field;
    if (input.type === "checkbox") {
      STATE_CLASSES.checkboxError.forEach((cls) => input.classList.toggle(cls, state === "error"));
      return;
    }
    input.classList.remove(...STATE_CLASSES.normal, ...STATE_CLASSES.error, ...STATE_CLASSES.success);
    input.classList.add(...STATE_CLASSES[state]);
  }

  function showError(field, message) {
    setBorder(field, "error");
    setIcon(field, "error");
    field.input.setAttribute("aria-invalid", "true");
    field.error.textContent = message;
    field.error.classList.remove("hidden");
  }

  function showSuccess(field) {
    setBorder(field, "success");
    setIcon(field, "success");
    field.input.setAttribute("aria-invalid", "false");
    field.error.textContent = "";
    field.error.classList.add("hidden");
  }

  function clearError(field) {
    setBorder(field, "normal");
    setIcon(field, "none");
    field.input.setAttribute("aria-invalid", "false");
    field.error.textContent = "";
    field.error.classList.add("hidden");
  }

  function checkField(field, { reveal }) {
    const message = field.validate();
    if (!message) showSuccess(field);
    else if (reveal) showError(field, message);
    else clearError(field);
    return !message;
  }

  function updateCounter() {
    const length = fields.message.input.value.length;
    counter.textContent = String(length);
    counter.parentElement.classList.toggle("text-red-700", length >= LIMITS.messageMax);
  }

  function caretAfterDigits(value, n) {
    if (n <= 0) return value.startsWith("+") ? 1 : 0;
    let count = 0;
    for (let i = 0; i < value.length; i += 1) {
      if (/\d/.test(value[i])) count += 1;
      if (count === n) return i + 1;
    }
    return value.length;
  }

  let lastPhoneValue = "";

  function handlePhoneInput(event) {
    const input = fields.phone.input;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const isDeleting = (event.inputType || "").startsWith("delete");
    const { value, added, notes } = normalizePhone(raw, { addPrefix: !isDeleting });

    if (event.inputType === "insertText" && value.length > LIMITS.phoneLength) {
      input.value = lastPhoneValue;
      const pos = Math.min(caret - 1, lastPhoneValue.length);
      input.setSelectionRange(pos, pos);
      phoneNote.textContent = "Номер уже повний: +380 і 9 цифр.";
      return;
    }

    if (value !== raw) {
      const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, "").length;
      input.value = value;
      const pos = caretAfterDigits(value, digitsBeforeCaret + added);
      if (document.activeElement === input) input.setSelectionRange(pos, pos);
    }
    phoneNote.textContent = notes.join(" ");
    lastPhoneValue = input.value;
  }

  Object.values(fields).forEach((field) => {
    const { input } = field;
    const eventName = input.type === "checkbox" ? "change" : "input";

    input.addEventListener(eventName, (event) => {
      if (field === fields.phone) handlePhoneInput(event);
      if (field === fields.message) updateCounter();
      if (input.type === "checkbox") field.touched = true;
      checkField(field, { reveal: field.touched || submitAttempted });
      if (submitAttempted) updateSummary();
    });

    input.addEventListener("blur", () => {
      if (field === fields.name) input.value = input.value.trim().replace(/\s+/g, " ");
      if (field === fields.email) input.value = input.value.trim();
      if (input.type !== "checkbox" && input.value !== "") field.touched = true;
      if (field.touched || submitAttempted) checkField(field, { reveal: true });
    });
  });

  function invalidFields() {
    return Object.values(fields).filter((field) => field.validate());
  }

  function updateSummary() {
    const count = invalidFields().length;
    if (!count) {
      summary.textContent = "";
      summary.classList.add("hidden");
      return;
    }
    summary.textContent = `Форму не надіслано: перевірте ${count} ${plural(count, ["поле", "поля", "полів"])}, позначені червоним.`;
    summary.classList.remove("hidden");
  }

  function setBusy(busy) {
    isSubmitting = busy;
    submitButton.disabled = busy;
    submitButton.setAttribute("aria-busy", String(busy));
    submitSpinner.classList.toggle("hidden", !busy);
    submitLabel.textContent = busy ? "Перевіряємо…" : "Надіслати";
  }

  function resetForm() {
    form.reset();
    Object.values(fields).forEach((field) => {
      field.touched = false;
      clearError(field);
    });
    submitAttempted = false;
    lastPhoneValue = "";
    phoneNote.textContent = "";
    summary.textContent = "";
    summary.classList.add("hidden");
    updateCounter();
  }

  function openModal(name) {
    modal.querySelector("[data-modal-name]").textContent = name ? `, ${name}` : "";
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    submitAttempted = true;
    Object.values(fields).forEach((field) => {
      field.touched = true;
      checkField(field, { reveal: true });
    });

    const invalid = invalidFields();
    updateSummary();
    if (invalid.length) {
      invalid[0].input.focus();
      return;
    }

    const name = fields.name.input.value.trim();
    setBusy(true);
    window.setTimeout(() => {
      resetForm();
      setBusy(false);
      openModal(name);
    }, 600);
  });

  modal.querySelector("[data-modal-close]").addEventListener("click", () => modal.close());

  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  modal.addEventListener("close", () => submitButton.focus());

  Object.values(fields).forEach(clearError);
  updateCounter();
})();
