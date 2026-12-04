import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const out = "out";
const prefix = "/engida";

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const failures = [];

for (const file of walk(out).filter((path) => path.endsWith(".html"))) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const value = match[1];
    if (value === prefix || value.startsWith(`${prefix}/`)) continue;
    failures.push(`${file}: ${value}`);
  }
}

const home = readFileSync(join(out, "index.html"), "utf8");
if (!home.includes(`${prefix}/_next/`)) {
  failures.push("home page does not reference prefixed build assets");
}

if (failures.length > 0) {
  console.error("Base path checks failed:");
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`Base path checks passed for ${prefix}`);
