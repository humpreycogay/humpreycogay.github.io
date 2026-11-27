#!/usr/bin/env node
// Bumps every `?v=<number>` cache-busting query in the site to one shared number, so a
// browser never pairs a fresh file with a stale cached one. Run it before each deploy:
//
//   node tools/stamp-version.mjs        # next number
//   node tools/stamp-version.mjs 73     # a specific number
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = ["index.html", "animations.html", ...["js", "css"].flatMap((dir) => readdirSync(join(root, dir)).filter((name) => /\.(js|css)$/.test(name)).map((name) => join(dir, name)))];
const pattern = /\?v=(\d+)/g;

const current = Math.max(0, ...files.flatMap((file) => [...readFileSync(join(root, file), "utf8").matchAll(pattern)].map((match) => Number(match[1]))));
const next = Number(process.argv[2]) || current + 1;
let changed = 0;
for (const file of files) {
  const before = readFileSync(join(root, file), "utf8");
  const after = before.replace(pattern, `?v=${next}`);
  if (after !== before) { writeFileSync(join(root, file), after); changed += 1; }
}
console.log(`Stamped v=${next} in ${changed} files (was ${current}).`);
