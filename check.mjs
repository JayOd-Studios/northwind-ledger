#!/usr/bin/env node
/* Northwind Ledger — zero-dependency checks for the Next.js sample.
 *
 * Run from this folder:  node check.mjs
 *
 * This is a guardrail, not a validator replacement. It checks the ledger
 * shape, colour contrast, target sizes, source wiring, motion hooks, the
 * dev-only QA boundary and the exported GitHub Pages output.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const read = (file) => readFileSync(join(root, file), "utf8");
const exists = (file) => existsSync(join(root, file));

const css = read("app/src/styles.css");
const dataSource = read("app/src/data.js");
const appSource = read("app/src/NorthwindApp.jsx");
const layoutSource = read("app/layout.jsx");
const chartSource = read("app/src/components/ChartPanel.jsx");
const summarySource = read("app/src/components/Summary.jsx");
const ledgerSource = read("app/src/components/LedgerPanel.jsx");
const readme = read("README.md");
const pkg = JSON.parse(read("package.json"));
const gitignore = read(".gitignore");
const playwrightConfig = read("playwright.config.js");

let passed = 0;
let failed = 0;
const problems = [];

function check(name, condition, detail) {
  if (condition) {
    passed += 1;
    return;
  }
  failed += 1;
  problems.push(name + (detail ? " — " + detail : ""));
}

function group(title) {
  console.log("\n" + title);
}

function tokensIn(block) {
  const tokens = {};
  const re = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g;
  let match;
  while ((match = re.exec(block))) tokens[match[1]] = match[2];
  return tokens;
}

function blockFor(selector) {
  const start = css.indexOf(selector);
  if (start === -1) return "";
  const open = css.indexOf("{", start);
  if (open === -1) return "";
  const close = css.indexOf("}", open);
  if (close === -1) return "";
  return css.slice(open + 1, close);
}

function channel(value) {
  const normal = value / 255;
  return normal <= 0.03928 ? normal / 12.92 : Math.pow((normal + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  return (
    0.2126 * channel(parseInt(clean.slice(0, 2), 16)) +
    0.7152 * channel(parseInt(clean.slice(2, 4), 16)) +
    0.0722 * channel(parseInt(clean.slice(4, 6), 16))
  );
}

function contrast(a, b) {
  const one = luminance(a);
  const two = luminance(b);
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

/* ---------- Source layout ---------- */

group("Next.js source layout");

[
  "app/layout.jsx",
  "app/page.jsx",
  "app/icon.svg",
  "app/src/NorthwindApp.jsx",
  "app/src/data.js",
  "app/src/styles.css",
  "components/ui/button.jsx",
  "components/ui/input.jsx",
  "components/motion/count-up.jsx",
  "components/motion/scrub-progress.jsx",
  "next.config.mjs",
  "postcss.config.mjs",
  "components.json",
  "jsconfig.json",
  "scripts/publish.mjs"
].forEach((file) => check(file + " exists", exists(file)));

check("Next.js static export is configured", /output:\s*"export"/.test(read("next.config.mjs")));
check("GitHub Pages base path is configured", /basePath:\s*"\/northwind-ledger"/.test(read("next.config.mjs")));
check("trailing slashes are enabled", /trailingSlash:\s*true/.test(read("next.config.mjs")));
check("images are unoptimized for static export", /unoptimized:\s*true/.test(read("next.config.mjs")));
check("Tailwind PostCSS plugin is configured", /@tailwindcss\/postcss/.test(read("postcss.config.mjs")));
check("Tailwind 4 is imported", /@import "tailwindcss"/.test(css));
check("shadcn/ui config points at the stylesheet", /"css":\s*"app\/src\/styles\.css"/.test(read("components.json")));
check("shadcn/ui Button is used", /@\/components\/ui\/button/.test(read("app/src/components/Topbar.jsx")));
check("shadcn/ui Input is used", /@\/components\/ui\/input/.test(read("app/src/components/Topbar.jsx")));
check("publish script copies the Next export", /out/.test(read("scripts/publish.mjs")) && /_next/.test(read("scripts/publish.mjs")));

/* ---------- Data ---------- */

group("Ledger data");

const sandbox = {};
vm.runInNewContext(
  dataSource.replace("export const DATA =", "globalThis.DATA ="),
  sandbox,
  { timeout: 1000 }
);
const NW = sandbox.DATA;

check("DATA is defined", Boolean(NW));
if (NW) {
  check("nine recent payments", NW.payments.length === 9);
  check("six matched", NW.payments.filter((payment) => payment.status === "matched").length === 6);
  check("three exceptions", NW.payments.filter((payment) => payment.status === "review").length === 3);
  check("payment IDs are unique", new Set(NW.payments.map((payment) => payment.id)).size === NW.payments.length);
  check("references are unique", new Set(NW.payments.map((payment) => payment.reference)).size === NW.payments.length);
  check("amounts are integer cents", NW.payments.every((payment) => Number.isInteger(payment.amount)));
  check("expected is null or integer cents", NW.payments.every((payment) => payment.expected === null || Number.isInteger(payment.expected)));
  check("dates are ISO calendar dates", NW.payments.every((payment) => /^\d{4}-\d{2}-\d{2}$/.test(payment.date)));
  check("review rows carry a reason", NW.payments.filter((payment) => payment.status === "review").every((payment) => payment.reason.length > 0));
  check("balance is $284,102", NW.meta.balance === 28410200);
  check("total payments are 1,207", NW.meta.totalPayments === 1207);
  check("cleared payments are 1,204", NW.meta.cleared === 1204);
  check("runway is 38 days", NW.meta.runwayDays === 38);
  check("sample is dated 3 November 2026", NW.meta.asOf.startsWith("2026-11-03"));
  check("9W total is $284,102", NW.ranges["9w"].total === 28410200);
  check("9W delta is $31,342", NW.ranges["9w"].delta === 3134200);
  check("9W ends at $5,642", NW.ranges["9w"].net[8] === 564200);
  check("6M total is $1,420,880", NW.ranges["6m"].total === 142088000);
  check("1Y total is $2,864,000", NW.ranges["1y"].total === 286400000);
  Object.keys(NW.ranges).forEach((key) => {
    const range = NW.ranges[key];
    check(key + " labels, values and nets line up", range.labels.length === range.values.length && range.values.length === range.net.length);
    check(key + " has five y ticks", range.yticks.length === 5);
    check(key + " values stay in 0–1", range.values.every((value) => value >= 0 && value <= 1));
  });
}

/* ---------- CSS and contrast ---------- */

group("Styles, targets and contrast");

const darkBlock = blockFor(":root {\n  --bg:");
const lightBlock = blockFor(':root[data-theme="light"]');
const dark = tokensIn(darkBlock);
const light = tokensIn(lightBlock);

check("dark token deck exists", Object.keys(dark).length > 10);
check("light token deck exists", Object.keys(light).length > 10);
check("color-scheme is declared in both decks", (css.match(/color-scheme:/g) || []).length >= 2);
check("reduced-motion block exists", /prefers-reduced-motion:\s*reduce/.test(css));
check("print styles exist", /@media print/.test(css));
check("focus-visible styles exist", /:focus-visible/.test(css));
check("only Tailwind imports are allowed", (css.match(/@import/g) || []).length === 2 && /@import "tw-animate-css"/.test(css));
check("no remote CSS assets", !/url\(\s*['"]?https?:/i.test(css));
check("summary scrub styles exist", /\.summary-scrub/.test(css));

check("primary buttons are 40px tall", /\.btn\s*\{[^}]*min-height:\s*40px/.test(css));
check("icon buttons are 40px square", /\.icon-btn\s*\{[^}]*width:\s*40px[^}]*height:\s*40px/.test(css));
check("search control is 40px tall", /\.search\s*\{[^}]*min-height:\s*40px/.test(css));
check("back link is 40px tall", /\.back-gallery\s*\{[^}]*min-height:\s*40px/.test(css));
check("compact tabs are 28px", /\.tab\s*\{[^}]*min-height:\s*28px/.test(css));
check("compact chips are 30px", /\.chip\s*\{[^}]*min-height:\s*30px/.test(css));
check("status controls are 28px", /\.status\s*\{[^}]*min-height:\s*28px/.test(css));
check("text links are 28px", /\.text-link\s*\{[^}]*min-height:\s*28px/.test(css));

const textPairs = [
  ["text", "panel"],
  ["text", "bg"],
  ["muted", "panel"],
  ["muted", "bg"],
  ["muted", "panel-2"],
  ["faint", "panel"],
  ["placeholder", "panel"],
  ["axis", "panel"],
  ["mint", "panel"],
  ["mint", "bg"],
  ["mint", "panel-2"],
  ["warn", "panel"],
  ["warn", "panel-2"],
  ["mint-ink", "mint"],
  ["avatar-ink", "avatar-a"]
];

["dark", "light"].forEach((themeName) => {
  const tokens = themeName === "dark" ? dark : light;
  textPairs.forEach(([foreground, background]) => {
    const fg = tokens[foreground];
    const bg = tokens[background];
    if (!fg || !bg) {
      check(themeName + " " + foreground + "/" + background + " tokens exist", false);
      return;
    }
    const value = contrast(fg, bg);
    check(
      themeName + " " + foreground + " on " + background + " ≥ 4.5:1",
      value >= 4.5,
      value.toFixed(2) + ":1"
    );
  });

  ["panel", "bg"].forEach((background) => {
    const fg = tokens["control-line"];
    const bg = tokens[background];
    const value = contrast(fg, bg);
    check(
      themeName + " control border on " + background + " ≥ 3:1",
      value >= 3,
      value.toFixed(2) + ":1"
    );
  });
});

/* ---------- Behaviour and motion ---------- */

group("Behaviour and motion");

check("state is persisted locally", /localStorage/.test(appSource) && /northwind-ledger-v1/.test(read("app/src/lib/ledger.js")));
check("theme is applied before paint", /data-theme/.test(layoutSource) && /matchMedia/.test(layoutSource));
check("native dialog is used", /showModal\(\)/.test(appSource));
check("sorting updates aria-sort", /aria-sort/.test(ledgerSource));
check("filters use aria-pressed", /aria-pressed/.test(ledgerSource));
check("CSV export is implemented", /text\/csv/.test(appSource) && /createObjectURL/.test(appSource));
check("undo is available", /Undo/.test(appSource) && /undoChanges/.test(appSource));
check("reduced motion is respected", /prefers-reduced-motion/.test(chartSource) && /useReducedMotion/.test(read("components/motion/scrub-progress.jsx")) && /useReducedMotion/.test(read("components/motion/count-up.jsx")));
check("no fetch or XHR", !/\bfetch\s*\(|XMLHttpRequest|sendBeacon/.test(appSource));
check("no remote URLs in app source", !/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(appSource));
check("no innerHTML writes", !/\.innerHTML\s*=/.test(appSource));
check("gallery link is guarded on GitHub Pages", /github\.io/.test(appSource) && /back-gallery/.test(appSource));
check("scroll-linked chart draw is implemented", /useScroll/.test(chartSource) && /useTransform/.test(chartSource) && /pathLength/.test(chartSource));
check("chart area clip reveal is implemented", /clipPath/.test(chartSource) && /chartRevealClip/.test(chartSource));
check("summary scrub is implemented", /ScrubProgress/.test(summarySource) && /useScroll/.test(read("components/motion/scrub-progress.jsx")));
check("count-up metrics are implemented", /CountUp/.test(summarySource) && /animate\(/.test(read("components/motion/count-up.jsx")));
check("ledger rows use scroll reveal", /motion\.tr/.test(ledgerSource) && /whileInView/.test(ledgerSource));

check("README names the data source", /app\/src\/data\.js/.test(readme));
check("README names the layout", /app\/layout\.jsx/.test(readme));
check("README names the checker", /check\.mjs/.test(readme));
check("README does not claim 44px-ish targets", !/44px-ish/i.test(readme));

/* ---------- Dev-only QA ---------- */

group("Dev-only QA");

check("Next.js is a runtime dependency", Boolean(pkg.dependencies && pkg.dependencies.next));
check("React 19 is a runtime dependency", Boolean(pkg.dependencies && /^19\./.test(pkg.dependencies.react || "")));
check("Tailwind 4 is a dev dependency", Boolean(pkg.devDependencies && /4\./.test(pkg.devDependencies.tailwindcss || "")));
check("Playwright is a dev dependency", Boolean(pkg.devDependencies && pkg.devDependencies["@playwright/test"]));
check("axe-core is a dev dependency", Boolean(pkg.devDependencies && pkg.devDependencies["@axe-core/playwright"]));
check("test scripts exist", Boolean(pkg.scripts && pkg.scripts.test && pkg.scripts["test:a11y"]));
check("QA output is ignored", /node_modules/.test(gitignore) && /test-results/.test(gitignore) && /playwright-report/.test(gitignore));
check("Playwright starts the static server", /webServer/.test(playwrightConfig) && /python3 -m http\.server/.test(playwrightConfig));
check("Playwright covers desktop and mobile", /name: "desktop"/.test(playwrightConfig) && /name: "mobile"/.test(playwrightConfig));
check("interaction tests are present", read("tests/northwind.spec.js").includes("mobile drawer"));
check("axe tests are present", read("tests/a11y.spec.js").includes("WCAG A/AA"));

/* ---------- Export ---------- */

group("GitHub Pages export");

check(".nojekyll exists for GitHub Pages", exists(".nojekyll"));
check("root index.html exists", exists("index.html"));
check("root _next directory exists", exists("_next"));
check("root icon.svg exists", exists("icon.svg"));
if (exists("index.html")) {
  const html = read("index.html");
  check("export references the base path", html.includes("/northwind-ledger/_next/"));
  check("export has the page title", /<title>Northwind Ledger/.test(html));
}

/* ---------- Result ---------- */

if (failed) {
  console.error("\n" + failed + " check" + (failed === 1 ? "" : "s") + " failed:");
  problems.forEach((problem) => console.error("  ✗ " + problem));
  process.exitCode = 1;
} else {
  console.log("\nAll " + passed + " checks passed.");
}
