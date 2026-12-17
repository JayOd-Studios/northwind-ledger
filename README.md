# Northwind Ledger — quiet reconciliation workspace

A self-contained sample finance workspace for **closing the books on a Friday**:
clear three payment exceptions, review the totals and export the ledger CSV. It
is light-only, paper-white and deliberately quiet. Fictional company. Portfolio
template — not client work, no backend, no tracking; decisions stay in this
browser.

- Sector: Fintech dashboard / internal tool
- Runtime: Next.js 16.5.2 (App Router, static export) + React 19.3.1, Tailwind CSS 4.3.5, shadcn/ui, custom CSS in `app/src/styles.css`. No webfonts, CDN or analytics.
- Run: `npm install`, then `npm run dev` at <http://localhost:3000/northwind-ledger/>.
- Build: `npm run build` exports to `out/` and publishes the static files to this folder's root (`scripts/publish.mjs`) for GitHub Pages.
- QA: `npm run check` (zero-dependency data/source/export guardrail) and `npm run test` (Playwright + axe-core; dev-only, never shipped).
- Fictional company disclaimer: Northwind Ltd and every figure here are invented for the sample.

## Design rules

- **Light only.** No theme toggle, no dark mode. Warm paper canvas (`#f3f0e9`), `#fffdf9` panels, hairline borders, one ink colour. Serif for human sentences, mono/tabular numerals for every figure.
- **Status colour only** for the three ledger states: Matched (green), Needs review (amber), Duplicate (rust).
- **Motion only confirms actions**: SpringCheck row clearing, Motion card/row collapse, Animate UI toast with Undo, Magic UI BorderBeam on the Needs review card while exceptions remain. `prefers-reduced-motion` hides the beam and snaps counters, collapse and transitions.
- No gradients beyond the pale ink wash under the chart line, no glow, glass, emoji, animated backgrounds or invented figures. Every number is derived from `app/src/data.js`.

## The close, and the maths

- **1,207** payments in the sample close (`meta.totalPayments`). Matched = total − open exceptions, so no KPI can fall to 0 while payments exist.
- **Initial state:** 3 exceptions — Ridgeway Studio INV-2036 ($3,410.00), Bell & Sons INV-2031 ($7,225.50), Pennant Group INV-2026 ($22,400.00) → **1,204 matched, 99.8%**. Ring is amber at 99.8% and turns green only at 100% (1,207 / 1,207).
- **Values:** held $33,035.50; cleared $1,828,384.50; close value $1,861,420.00 = cleared + held. After every decision the cleared value, held value, match rate and cleared count re-derive from the same state.
- **Balance $284,102.00** = sum of W1–W9 weekly nets = prior month $252,760.00 + net movement $31,342.00 (+12.4%).
- **Runway 38 days** = floor($284,102.00 ÷ $7,476.10 daily outflow).
- **Chart ranges** all reconcile: 9 weeks $284,102.00 / +$31,342.00; Quarter $758,400.00 / +$76,800.00; Year $2,864,000.00 / +$512,400.00. Sum of period-on-period changes = first-to-last movement, and the numbers table totals match.
- **Headline sequence** follows the open exceptions: 3 → “Three payments need a second pair of eyes.” → 2 → 1 → 0 → “All payments matched. Ready to export.”

## What you can do

- **Exceptions queue.** Ridgeway Studio: Accept difference, Request corrected invoice, Escalate. Bell & Sons: Match manually (dialog with three Bell & Sons invoice references; confirm stays disabled until one is chosen), Request reference. Pennant Group: Mark duplicate (always opens a confirm dialog; linked to Alder & Finch INV-2024), Keep both (requires a written reason). On phones each card is a `SwipeRow`: swipe left to reveal up to two rail actions; a full swipe commits only immediate, reversible decisions (Accept difference, Mark matched) and never duplicates or dialog actions. A clearing row with SpringCheck and progress confirms the decision while Motion collapses the card. Every decision shows a toast with **Undo** for ten seconds and appends a time-stamped, newest-first activity entry with its own Undo where it applies.
- **Payments table** (TanStack Table). Nine sample rows of the 1,207-payment close. Sort by Payer, Invoice, Date or Amount; search across payer, invoice and meta; filter with All / Matched / Needs review / Duplicate tabs; select rows (or all filtered) and apply a bulk status; open the status dialog per row (RadioGroup, destructive duplicate confirmation); click a row or press Enter to open the payment drawer with invoice details, flag reason, remittance advice, match history, decision history and a related-duplicate link. Duplicate pair badges appear on both linked rows until one side is resolved. Sticky header inside the table viewport; “9 of 9 payments” count; empty state with a clear-filters button. Below 1024px the Invoice and Date columns fold into the payer meta line; below 640px Actions folds into the row/drawer.
- **Net movement chart.** shadcn Chart + Recharts area with Animate UI Tabs (9 weeks / Quarter / Year), a Switch for the numbers table, scrub buttons for every period, tooltip with net and vs-previous change, a readout line and a printed maths sentence.
- **Export checklist** (`#export`): 1 Clear exceptions → 2 Review totals (“I have reviewed the totals” switch) → 3 Export ledger (enabled only when no exceptions remain; downloads `northwind-ledger-sample-close-2026-11-06.csv`) → 4 Done. CSV columns: Payer, Invoice, Date, Amount (USD), Status, Decision, Decision time, Decision note, Related invoice — matching the current table state. Export can be repeated if state changes.
- **Settings.** Browser-storage status and Reset sample data (confirm dialog clears overrides, activity, checklist steps and export state).
- **Navigation.** shadcn sidebar at tablet/desktop that collapses to a 52px icon rail; phone bottom nav (Ledger, Exceptions with count, Payments, Activity, Export, Settings); sticky header with “Jump to… ⌘K” command palette (clear exception, jump to invoice, export ledger, go to export checklist, go to activity, reset sample data; ⌘/Ctrl+K opens, arrows + Enter run, Escape closes).
- **Persistence.** `localStorage["northwind-ledger-v2"]` stores overrides, activity (max 60), `totalsReviewed` and `exported`. Reloading keeps decisions and checklist progress; Reset sample data restores the initial state.

## Installed components and libraries → where used

| Installed | Where used |
| --- | --- |
| **shadcn/ui** `dashboard-01` shell + table primitives | `components/ui/sidebar.jsx` (+ `sheet`, `tooltip`, `input`, `separator`, `skeleton`, `button`) → sidebar, site header, app shell; `ui/chart.jsx` (Recharts wrapper) → net movement chart; `button`, `checkbox`, `command`, `select`, `skeleton`, `badge` → table toolbar, bulk status, loading skeleton, status badges, dialogs; `ui/dialog.jsx` → command palette. |
| **TanStack Table v8** (`@tanstack/react-table`) | `components/data-table.jsx`: sorting, global search, status column filter, row selection. Table auto-reset is disabled (`autoResetAll`, `autoResetPageIndex`, `autoResetExpanded: false`) to avoid a render loop on trusted clicks. |
| **Recharts 3** | `components/chart-area-interactive.jsx` through shadcn Chart: area, axes, grid, tooltip. |
| **Motion** (`motion/react`) | `MotionConfig` + `useReducedMotion` in `NorthwindApp.jsx`; card/clearing-row collapse in `ExceptionsPanel.jsx`; row entrance/status animation and layout in `data-table.jsx`; range panel transition in `chart-area-interactive.jsx`; `SwipeRow.jsx` drag/settle; `SpringCheck.jsx`; Magic UI `animated-list.jsx` activity rows and `border-beam.jsx` beam (CSS keyframes on four edge segments driven by Motion values). |
| **Animate UI primitives** (`@animate-ui/react`) | `radix-ui/tabs` → chart range tabs and table status tabs; `radix-ui/radio-group` → manual-match and status dialogs; `radix-ui/switch` → “I have reviewed the totals” and “Show numbers table”; `radix-ui/progress` → exception progress; `radix-ui/tooltip` → InfoTip and provider; `radix-ui/dialog` → `LedgerDialog` and command palette; `radix-ui/drawer` → `PaymentDrawer`; `base-ui/toast` → `ToastHost` (Undo, 10 s timeout). |
| **React Bits Counter** | `components/Counter.jsx` wrapped by `components/ledger/CounterValue.jsx`: hero matched count and match-rate copy, four KPI cards, cleared count, chart totals and movement. `intro={false}` keeps the true figure in the static HTML; reduced motion snaps. |
| **Magic UI AnimatedCircularProgressBar** | `components/ui/animated-circular-progress-bar.jsx` → `LedgerHero.jsx` match-rate ring (amber until 100%, green at 100%). |
| **Magic UI BorderBeam** | `components/ui/border-beam.jsx` → `section-cards.jsx`, Needs review card only, only while exceptions remain. |
| **Magic UI AnimatedList** | `components/ui/animated-list.jsx` → `ActivityPanel.jsx` activity log (all entries stay rendered, newest first, new rows spring in). |
| **Local motion components** | `components/SpringCheck.jsx` and `components/SwipeRow.jsx` → `ExceptionsPanel.jsx` (clearing row, phone swipe rail); `components/Stepper.jsx` → `ExportPanel.jsx` close checklist. |
| **cmdk** | `components/ui/command.jsx` → `CommandPalette.jsx` and the table search input. |
| **Icons** | `lucide-react` across the app; `@hugeicons/react` + `@hugeicons/core-free-icons` in `SpringCheck.jsx`, `SwipeRow.jsx`, `Stepper.jsx`. |
| **Installed, not imported by the app** | `components/ActivityRibbon.jsx` and root `components/AnimatedList.jsx` (unused copies), `ui/number-ticker.jsx` (Magic UI NumberTicker; Counter is the one counter system), `ui/animated-tooltip.jsx`, `ui/timeline.jsx`, `ui/motion-button.jsx`, `ui/sonner.jsx`, `ui/drawer.jsx`, `ui/tabs.jsx`, `ui/progress.jsx`, `ui/avatar.jsx`, `ui/breadcrumb.jsx`, `ui/card.jsx`, `ui/dropdown-menu.jsx`, `ui/label.jsx`, `ui/table.jsx`, `ui/toggle.jsx`, `ui/toggle-group.jsx`; npm packages `sonner`, `vaul`, `next-themes`, `zod`, `@dnd-kit/*`, `@tabler/icons-react`. |

**Chart choice:** shadcn Chart with Recharts was chosen over ActivityRibbon because it stays legible at 390px, allows exact hairline axes and a pale ink wash, and exposes tooltips, scrub points and a numbers table without decoration. ActivityRibbon remains installed but unused.

## Truth without JavaScript, and accessibility

- The static export pre-renders the true sample state: headline, ring (`aria-label="1,204 of 1,207 payments matched, 99.8%"`), all KPI figures, nine table rows, statuses, locked export (`Export ledger (3 remaining)`) and chart maths. A `<noscript>` note explains that JavaScript is off and that decisions, undo and CSV export need it.
- Counter renders a screen-reader value beside the visual digit strips, which are `aria-hidden`.
- Dialogs, drawer, command palette and mobile sheet close on Escape; icon buttons have labels; InfoTips are labelled buttons; rows are keyboard-focusable (Enter opens the drawer); switches, tabs and radio groups use their library semantics.
- `viewport.colorScheme = "light"`, reduced-motion styles, and a print stylesheet that drops navigation and chrome.

## Files

- `app/`: `layout.jsx` (metadata, noscript note, light colour scheme), `page.jsx`, `src/NorthwindApp.jsx` (state, actions, persistence, providers), `src/data.js` (the only file to edit for sample data), `src/lib/ledger.js` (derive state, ranges, headlines, CSV, storage), `src/lib/format.js`, `src/styles.css`.
- `components/`: `data-table.jsx`, `chart-area-interactive.jsx`, `section-cards.jsx`, `site-header.jsx`, `app-sidebar.jsx`, `ledger/` (hero, exceptions, export, activity, settings, drawer, dialogs, command palette, toast host, info tip, status badge, counter value), `ui/` (shadcn + Magic UI + Aceternity wrappers), and the local motion components (`Counter.jsx`, `SpringCheck.jsx`, `SwipeRow.jsx`, `Stepper.jsx`, unused `ActivityRibbon.jsx`, `AnimatedList.jsx`).
- `hooks/`, `lib/`: `useIsMobile`, `cn`.
- `check.mjs`, `tests/` (`northwind.spec.js`, `a11y.spec.js`, `motion.spec.js`), `playwright.config.js`, `scripts/publish.mjs`, `next.config.mjs`, `postcss.config.mjs`, `components.json`, `jsconfig.json`, `package.json`, `package-lock.json`.
