import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const errors = [];

for (const file of readdirSync("assets/js").filter((name) => name.endsWith(".js"))) {
  try {
    execFileSync(process.execPath, ["--check", `assets/js/${file}`], { stdio: "pipe" });
  } catch (error) {
    errors.push(`Синтаксична помилка в assets/js/${file}: ${error.stderr.toString().trim()}`);
  }
}

const pages = readdirSync(".").filter((name) => name.endsWith(".html"));
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  if (!/<html[^>]+lang="uk"/.test(html)) errors.push(`${page}: немає lang="uk"`);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${page}: немає <title>`);
  if (!/name="description"/.test(html)) errors.push(`${page}: немає meta description`);
  const refs = [...html.matchAll(/\s(src|href|srcset)="([^"]+)"/g)].flatMap(([, attr, value]) =>
    attr === "srcset" ? value.split(",").map((part) => part.trim().split(/\s+/)[0]) : [value],
  );
  for (const ref of refs) {
    if (!ref || /^(https?:|mailto:|tel:|#|data:)/.test(ref)) continue;
    const path = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (path && !existsSync(path)) errors.push(`${page}: файл не знайдено — ${ref}`);
  }
  for (const tag of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\salt="/.test(tag)) errors.push(`${page}: <img> без alt — ${tag.slice(0, 80)}`);
  }
}

JSON.parse(readFileSync("vercel.json", "utf8"));

// Дані для fetch: валідний JSON і обов'язкові поля в кожного партнера.
const data = JSON.parse(readFileSync("assets/data/data.json", "utf8"));
for (const key of ["rates", "sizes", "services", "types", "partners"]) {
  if (!(key in data)) errors.push(`data.json: немає розділу ${key}`);
}
const ids = new Set();
for (const partner of data.partners || []) {
  if (ids.has(partner.id)) errors.push(`data.json: повторюється id ${partner.id}`);
  ids.add(partner.id);
  if (!partner.name || !(partner.type in (data.types || {})) || !Array.isArray(partner.species)) {
    errors.push(`data.json: некоректний запис партнера ${partner.id}`);
  }
}

// Кожна сторінка підключає перемикач теми в <head> і має Open Graph.
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  if (!head.includes("assets/js/theme.js")) errors.push(`${page}: немає theme.js у <head>`);
  if (!head.includes('property="og:image"')) errors.push(`${page}: немає og:image`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Перевірено ${pages.length} HTML-сторінок і скрипти assets/js — помилок немає`);
