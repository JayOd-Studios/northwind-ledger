#!/usr/bin/env node
/* Northwind Ledger — zero-dependency checks for the sample workspace.
 *
 * Run from this folder:  node check.mjs
 *
 * Checks the data and its derived figures, the source wiring for the quiet
 * light-only design, and that the exported static HTML tells the truth.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { DATA } from "./app/src/data.js";
import {
  buildCsv,
  csvFilename,
  deriveRange,
  deriveState,
  headlineFor,
  STORAGE_KEY
} from "./app/src/lib/ledger.js";

const root = dirname(fileURLToPath(import.meta.url));
const read = (file) => readFileSync(join(root, file), "utf8");
const exists = (file) => existsSync(join(root, file));

let passed = 0;
const problems = [];

function check(name, condition, detail) {
  if (condition) {
    passed += 1;
  } else {
    problems.push(name + (detail ? " — " + detail : ""));
  }
}

function group(title) {
  console.log("\n" + title);
}

const review = DATA.payments.filter((payment) => payment.initialStatus === "review");
const initial = deriveState({});
const allResolved = deriveState(
  Object.fromEntries(review.map((payment) => [payment.id, { status: "matched" }]))
);
const eur = (cents) => "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

group("Sample data and reconciled figures");
check("nine sample payments", DATA.payments.length === 9, String(DATA.payments.length));
check("three initial exceptions", review.length === 3, String(review.length));
check("total payments 1,207", DATA.meta.totalPayments === 1207, String(DATA.meta.totalPayments));
check("initial matched 1,204", initial.matched === 1204 && initial.total === 1207);
check("initial match rate 99.8%", initial.percent.toFixed(1) === "99.8", initial.percent.toFixed(2));
check("matched = total - exceptions", initial.matched === initial.total - initial.exceptions);
check("initial held value $33,035.50", initial.heldValue === 3303550, String(initial.heldValue));
check("initial cleared value $1,828,384.50", initial.clearedValue === 182838450, String(initial.clearedValue));
check(
  "cleared + held = close value $1,861,420.00",
  initial.clearedValue + initial.heldValue === DATA.meta.closeValue &&
    DATA.meta.closeValue === 186142000
);
check(
  "balance = prior month + net movement",
  DATA.meta.balance === DATA.meta.priorBalance + DATA.meta.balanceChange &&
    DATA.meta.balance === 28410200 &&
    DATA.meta.priorBalance === 25276000 &&
    DATA.meta.balanceChange === 3134200
);
check(
  "balance change +12.4%",
  ((DATA.meta.balanceChange / DATA.meta.priorBalance) * 100).toFixed(1) === "12.4"
);
check("runway 38 days from $7,476.10 daily outflow", initial.runwayDays === 38 && DATA.meta.dailyOutflow === 747610);
check(
  "all cleared never lands at zero matched",
  allResolved.exceptions === 0 &&
    allResolved.matched === 1207 &&
    allResolved.percent === 100 &&
    allResolved.heldValue === 0 &&
    allResolved.clearedValue === DATA.meta.closeValue &&
    allResolved.pairOpen === false
);
check("oldest exception is INV-2026", initial.oldest?.reference === "INV-2026" && initial.oldestAge === 6, initial.oldestAge + " days");
check("headline at three exceptions", headlineFor(3) === "Three payments need a second pair of eyes.");
check("headline at two / one", headlineFor(2) === "Two payments need a second pair of eyes." && headlineFor(1) === "One payment needs a second pair of eyes.");
check("headline at zero", headlineFor(0) === "All payments matched. Ready to export.");

group("Chart ranges reconcile");
const range9 = deriveRange(DATA.ranges["9w"]);
const quarter = deriveRange(DATA.ranges.quarter);
const year = deriveRange(DATA.ranges.year);
check("9 weeks: 9 points, total $284,102.00", range9.points.length === 9 && range9.total === 28410200 && range9.total === DATA.meta.balance);
check("9 weeks: movement +$31,342.00", range9.delta === 3134200 && range9.delta === DATA.meta.balanceChange);
check("9 weeks: change sum = movement", range9.changeSum === range9.delta);
check("Quarter: 3 points, total $758,400.00, movement +$76,800.00", quarter.points.length === 3 && quarter.total === 75840000 && quarter.delta === 7680000 && quarter.changeSum === quarter.delta);
check("Year: 12 points, total $2,864,000.00, movement +$512,400.00", year.points.length === 12 && year.total === 286400000 && year.delta === 51240000 && year.changeSum === year.delta);

group("CSV export contract");
const csv = buildCsv(initial.payments);
const lines = csv.trim().split(/\r?\n/);
check("CSV header has 9 columns", lines[0] === "Payer,Invoice,Date,Amount (USD),Status,Decision,Decision time,Decision note,Related invoice");
check("CSV has header + 9 rows", lines.length === 10, String(lines.length));
check("initial CSV has 6 Matched and 3 Needs review", (csv.match(/,Matched,/g) || []).length === 6 && (csv.match(/,Needs review,/g) || []).length === 3);
check("CSV file name", csvFilename() === "northwind-ledger-sample-close-2026-11-06.csv", csvFilename());
check("storage key", STORAGE_KEY === "northwind-ledger-v2");

group("Source wiring");
const required = [
  "app/src/NorthwindApp.jsx",
  "app/src/data.js",
  "app/src/lib/ledger.js",
  "app/src/lib/format.js",
  "app/src/styles.css",
  "components/data-table.jsx",
  "components/chart-area-interactive.jsx",
  "components/section-cards.jsx",
  "components/app-sidebar.jsx",
  "components/site-header.jsx",
  "components/ledger/LedgerHero.jsx",
  "components/ledger/ExceptionsPanel.jsx",
  "components/ledger/ExportPanel.jsx",
  "components/ledger/ActivityPanel.jsx",
  "components/ledger/SettingsPanel.jsx",
  "components/ledger/PaymentDrawer.jsx",
  "components/ledger/CommandPalette.jsx",
  "components/ledger/ToastHost.jsx",
  "components/ledger/CounterValue.jsx",
  "components/ledger/InfoTip.jsx",
  "components/ledger/LedgerDialog.jsx",
  "components/Counter.jsx",
  "components/SpringCheck.jsx",
  "components/SwipeRow.jsx",
  "components/Stepper.jsx",
  "components/ui/sidebar.jsx",
  "components/ui/chart.jsx",
  "components/ui/animated-list.jsx",
  "components/ui/border-beam.jsx",
  "components/ui/animated-circular-progress-bar.jsx",
  "scripts/publish.mjs",
  "tests/northwind.spec.js",
  "tests/a11y.spec.js",
  "tests/motion.spec.js",
  "README.md"
];
for (const file of required) check("exists " + file, exists(file));
check("debug route app/mini removed", !exists("app/mini"));
const sourceText = [
  "app/src/NorthwindApp.jsx",
  "components/data-table.jsx",
  "components/chart-area-interactive.jsx",
  "components/ledger/ExceptionsPanel.jsx",
  "components/ledger/ExportPanel.jsx",
  "components/ledger/ActivityPanel.jsx",
  "components/ledger/CommandPalette.jsx",
  "components/section-cards.jsx"
]
  .map(read)
  .join("\n");
check("no leftover QA debug flags", !/qaDebug|qaToast|qaHide|clicktest/.test(sourceText));
const tableSource = read("components/data-table.jsx");
check(
  "TanStack auto-reset loop fix in place",
  /autoResetAll:\s*false/.test(tableSource) &&
    /autoResetPageIndex:\s*false/.test(tableSource) &&
    /autoResetExpanded:\s*false/.test(tableSource)
);
const counterValue = read("components/ledger/CounterValue.jsx");
check("one counter system: React Bits Counter", /@\/components\/Counter/.test(counterValue) && !/number-ticker/.test(counterValue));
check("activity uses Magic UI AnimatedList", /@\/components\/ui\/animated-list/.test(read("components/ledger/ActivityPanel.jsx")));
const cards = read("components/section-cards.jsx");
check("BorderBeam only on Needs review card", (cards.match(/<BorderBeam/g) || []).length === 1 && /exceptions > 0 \? "has-beam" : "is-clear"/.test(cards));
check("ring turns green only when all matched", /allMatched \? "var\(--matched\)" : "var\(--amber\)"/.test(read("components/ledger/LedgerHero.jsx")));
check("swipe full-swipe only for reversible decisions", /fullSwipe = primaryId === "accept-difference" \|\| primaryId === "mark-matched"/.test(read("components/ledger/ExceptionsPanel.jsx")));
const css = read("app/src/styles.css");
check("reduced motion hides beam and ring transition", /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.ledger-beam-frame\s*\{\s*display: none !important;/.test(css));
check("collapsed sidebar hides labels and footer", /\[data-collapsible="icon"\] \.ledger-sidebar \.sidebar-note/.test(css) && /\[data-collapsible="icon"\] \.ledger-sidebar \[data-slot="sidebar-footer"\]/.test(css));
check("tablet/mobile hides invoice and date columns", /\.payments-table \.col-reference,\s*\.payments-table \.col-date\s*\{\s*display: none;/.test(css));
const layout = read("app/layout.jsx");
check("light-only colour scheme", /colorScheme:\s*"light"/.test(layout));
check("noscript truth note", /<noscript>[\s\S]*JavaScript is off/.test(layout));
const readme = read("README.md");
for (const term of ["shadcn", "TanStack Table", "Animate UI", "Magic UI", "React Bits", "ActivityRibbon", "prefers-reduced-motion"]) {
  check("README documents " + term, readme.includes(term));
}
const pkg = JSON.parse(read("package.json"));
check("package scripts", Boolean(pkg.scripts.build && pkg.scripts.check && pkg.scripts.test));
check("no dark-mode only dependencies imported by app", !/next-themes/.test(sourceText));

group("Exported static output");
check("out/index.html exists", exists("out/index.html"));
if (exists("out/index.html")) {
  const html = read("out/index.html");
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:])/g, "$1");
  check("static h1 is true", html.includes("Three payments need a second pair of eyes."));
  check("static ring aria-label", html.includes('aria-label="1,204 of 1,207 payments matched, 99.8%"'));
  check("static matched count and rate", text.includes("1,204 of 1,207 payments are matched") && text.includes("99.8%"));
  check("static balance and movement", text.includes("$284,102.00") && text.includes("+$31,342.00"));
  check("static cleared and held values", text.includes("$1,828,384.50") && text.includes("$33,035.50"));
  check("static runway figures", html.includes(">38<") && text.includes("$7,476.10"));
  check("static export stays locked with 3 remaining", text.includes("Export ledger (3 remaining)"));
  check("static chart maths", text.includes("Sum of 9 weekly nets = $284,102.00."));
  check("static noscript note", text.includes("JavaScript is off"));
  check("static fictional-company note", /fictional company/i.test(text));
  check("no loading skeleton text in static HTML", !/Loading payments table/.test(text));
  check("404 export exists", exists("out/404.html"));
  check(
    "published root index.html matches out/index.html",
    exists("index.html") && read("index.html") === html,
    "run `npm run build` to publish out/ to the repo root"
  );
}

const generatedDirs = ["app/mini", "test-results"].filter(exists);
check("no leftover temp directories", generatedDirs.length === 0, generatedDirs.join(", "));

console.log("\n" + passed + " checks passed, " + problems.length + " failed.");
if (problems.length) {
  console.error("\nProblems:");
  for (const problem of problems) console.error(" - " + problem);
  process.exit(1);
}
