import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SOURCES = ["style.css", "lab7.css", "lab9.css", "lab10.css", "lab11.css", "lab12.css", "lab13.css", "selfwork.css"];
const TARGET = "assets/css/site.css";

const bundle =
  SOURCES.map((file) => readFileSync(`assets/css/${file}`, "utf8").trim()).join("\n") +
  "\n";

if (process.argv.includes("--check")) {
  const current = existsSync(TARGET) ? readFileSync(TARGET, "utf8") : "";
  if (current !== bundle) {
    console.error(`${TARGET} застарів: запустіть node scripts/build-css.mjs`);
    process.exit(1);
  }
  console.log(`${TARGET} актуальний`);
} else {
  writeFileSync(TARGET, bundle);
  console.log(`${TARGET}: ${bundle.length} байт`);
}
