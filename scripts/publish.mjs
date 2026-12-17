import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");

if (!existsSync(join(out, "index.html"))) {
  throw new Error("Next.js export output is missing. Run `npm run build` again.");
}

const generated = [
  "index.html",
  "404.html",
  "icon.svg",
  "index.txt",
  "__next.__PAGE__.txt",
  "__next._tree.txt",
  "404",
  "_not-found",
  "_next",
  "assets"
];
for (const name of generated) {
  rmSync(join(root, name), { recursive: true, force: true });
}

for (const name of readdirSync(out)) {
  cpSync(join(out, name), join(root, name), { recursive: true });
}

console.log("Published the Next.js export to the repo root for GitHub Pages.");
