// Збирає класи з HTML і JS, яких ще немає в скомпільованих стилях попередніх робіт,
// і записує їх у tailwind/candidates.txt. Tailwind CLI згенерує CSS лише для них,
// тому selfwork.css не дублює утиліти зі style.css.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const EXISTING = ["style.css", "lab7.css", "lab9.css", "lab10.css", "lab11.css", "lab12.css", "lab13.css"]
  .map((file) => readFileSync(`assets/css/${file}`, "utf8"))
  .join("\n");

const escapeClass = (name) => name.replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`);
const isCompiled = (name) => {
  const selector = `.${escapeClass(name)}`;
  let index = EXISTING.indexOf(selector);
  while (index !== -1) {
    const next = EXISTING[index + selector.length];
    if (!next || !/[a-zA-Z0-9_\\-]/.test(next)) return true;
    index = EXISTING.indexOf(selector, index + 1);
  }
  return false;
};

const tokens = new Set();
const html = readdirSync(".").filter((name) => name.endsWith(".html"));
for (const page of html) {
  for (const [, value] of readFileSync(page, "utf8").matchAll(/\sclass="([^"]+)"/g)) {
    value.split(/\s+/).forEach((token) => token && tokens.add(token));
  }
}
for (const file of readdirSync("assets/js").filter((name) => name.endsWith(".js"))) {
  for (const [, value] of readFileSync(`assets/js/${file}`, "utf8").matchAll(/["'`]([^"'`\n]+)["'`]/g)) {
    value.split(/\s+/).forEach((token) => /^[a-z!-][a-z0-9:/.[\]()%#_=,-]*$/i.test(token) && /[-:]/.test(token) && tokens.add(token));
  }
}

const missing = [...tokens].filter((token) => !isCompiled(token)).sort();
writeFileSync("tailwind/candidates.txt", missing.join("\n") + "\n");
console.log(`tailwind/candidates.txt: ${missing.length} нових класів`);
