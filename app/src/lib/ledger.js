import { DATA } from "../data.js";
import { moneyFor, shortDate, statusLabel } from "./format.js";

export const STORAGE_KEY = "northwind-ledger-v2";

export const SEED_ACTIVITY = [
  {
    id: "seed",
    at: DATA.meta.asOf,
    kind: "seed",
    text: "Morning reconciliation run found 3 exceptions needing review.",
    detail: "Ridgeway Studio, Bell & Sons and Pennant Group were flagged for a decision."
  }
];

export const BASE_PAYMENTS = DATA.payments;

export function initialOverrides() {
  return {};
}

export function loadSaved() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const overrides = parsed.overrides && typeof parsed.overrides === "object" ? parsed.overrides : {};
    const activity = Array.isArray(parsed.activity) && parsed.activity.length ? parsed.activity : SEED_ACTIVITY;
    return {
      overrides,
      activity,
      totalsReviewed: Boolean(parsed.totalsReviewed),
      exported: Boolean(parsed.exported)
    };
  } catch {
    return null;
  }
}

export function saveState({ overrides, activity, totalsReviewed, exported }) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        overrides,
        activity: activity.slice(0, 60),
        totalsReviewed: Boolean(totalsReviewed),
        exported: Boolean(exported)
      })
    );
  } catch {
    /* Storage can be unavailable; the page still works for this visit. */
  }
}

export function clearSaved() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function toLocalIso(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}:${pad(date.getSeconds())}`;
}

/* Activity uses a sample clock anchored at the as-of time (09:41) so entries
 * stay inside the sample close morning instead of jumping to today's date. */
export function nextTimestamp(activity) {
  const base = new Date(DATA.meta.asOf);
  let latest = base.getTime();
  for (const entry of activity || []) {
    const time = new Date(entry.at).getTime();
    if (!Number.isNaN(time) && time > latest) latest = time;
  }
  return toLocalIso(new Date(latest + 60 * 1000));
}

export function daysBetween(fromDate, toDate) {
  const [fy, fm, fd] = fromDate.split("-").map(Number);
  const [ty, tm, td] = toDate.split("-").map(Number);
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  return Math.max(0, Math.round((to - from) / 86400000));
}

export function derivePayments(overrides) {
  return BASE_PAYMENTS.map((base) => {
    const override = overrides?.[base.id];
    const status = override?.status || base.initialStatus;
    return {
      ...base,
      status,
      decision: override?.decision || "",
      decisionNote: override?.decisionNote || "",
      referenceSelected: override?.referenceSelected || "",
      decidedAt: override?.decidedAt || "",
      statusChangedAt: override?.statusChangedAt || "",
      reason: base.reason
    };
  });
}

export function deriveState(overrides) {
  const payments = derivePayments(overrides);
  const byId = Object.fromEntries(payments.map((payment) => [payment.id, payment]));
  const review = payments.filter((payment) => payment.status === "review");
  const total = DATA.meta.totalPayments;
  const exceptions = review.length;
  const matched = total - exceptions;
  const percent = (matched / total) * 100;
  const heldValue = review.reduce((sum, payment) => sum + payment.amount, 0);
  const clearedValue = DATA.meta.closeValue - heldValue;
  const pairOpen = byId["inv-2026"]?.status === "review";
  const oldest = review.length
    ? review.slice().sort((a, b) => a.date.localeCompare(b.date))[0]
    : null;
  const oldestAge = oldest ? daysBetween(oldest.date, DATA.meta.asOf.slice(0, 10)) : null;
  const runwayDays = Math.floor(DATA.meta.balance / DATA.meta.dailyOutflow);
  const resolvedCount = payments.filter(
    (payment) => payment.initialStatus === "review" && payment.status !== "review"
  ).length;
  const decisionCount = payments.filter((payment) => payment.decision).length;

  return {
    payments,
    byId,
    review,
    exceptions,
    matched,
    total,
    percent,
    matchedPercent: percent,
    heldValue,
    clearedValue,
    clearedCount: matched,
    pairOpen,
    oldest,
    oldestAge,
    runwayDays,
    resolvedCount,
    decisionCount,
    balance: DATA.meta.balance
  };
}

export function deriveRange(range) {
  const points = range.points.map((point, index, all) => {
    const prev = index > 0 ? all[index - 1] : null;
    const change = prev ? point.value - prev.value : null;
    const changePercent = prev && prev.value !== 0 ? (change / prev.value) * 100 : null;
    return { ...point, change, changePercent, previousLabel: prev?.label ?? null };
  });
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const delta = points.length > 1 ? points[points.length - 1].value - points[0].value : 0;
  const changeSum = points.reduce((sum, point) => sum + (point.change ?? 0), 0);
  return { ...range, points, total, delta, changeSum };
}

export function headlineFor(exceptions) {
  if (exceptions === 0) return "All payments matched. Ready to export.";
  const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const word = words[exceptions] || String(exceptions);
  return `${word} ${exceptions === 1 ? "payment needs" : "payments need"} a second pair of eyes.`;
}

export function exceptionCheckRows(payment) {
  if (Array.isArray(payment.check) && payment.check.length) return payment.check;
  return [
    { label: "Payment received", value: payment.amount },
    { label: "Invoice total", value: payment.expected == null ? "Not provided" : payment.expected },
    { label: "Reason", value: payment.reason || "Needs review" }
  ];
}

export function decisionSummary(payment) {
  if (payment.decision) {
    return payment.decisionNote ? `${payment.decision} — ${payment.decisionNote}` : payment.decision;
  }
  if (payment.status === "review") return "Awaiting a decision";
  return "Matched automatically";
}

export function emptyMessage(query, filter) {
  const term = query.trim();
  if (term) return `No payments match “${term}”.`;
  if (filter === "review") return "No payments need review in this view.";
  if (filter === "matched") return "No matched payments in this view.";
  if (filter === "duplicate") return "No duplicate payments in this view.";
  return "No payments to show.";
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function buildCsv(payments) {
  const byId = Object.fromEntries(payments.map((payment) => [payment.id, payment]));
  const headers = [
    "Payer",
    "Invoice",
    "Date",
    "Amount (USD)",
    "Status",
    "Decision",
    "Decision time",
    "Decision note",
    "Related invoice"
  ];
  const ordered = payments.slice().sort((a, b) => b.date.localeCompare(a.date) || b.reference.localeCompare(a.reference));
  const rows = ordered.map((payment) => {
    const related = payment.duplicateOf ? byId[payment.duplicateOf]?.reference || "" : "";
    return [
      payment.account,
      payment.reference,
      payment.date,
      (payment.amount / 100).toFixed(2),
      statusLabel(payment.status),
      payment.decision || "",
      payment.decidedAt || payment.statusChangedAt || "",
      payment.decisionNote || "",
      related
    ];
  });
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function csvFilename() {
  return `northwind-ledger-sample-close-${DATA.meta.closeDate}.csv`;
}

export function paymentSearchText(payment, byId, pairOpen) {
  const related = payment.duplicateOf ? byId[payment.duplicateOf] : null;
  return [
    payment.account,
    payment.reference,
    payment.date,
    shortDate(payment.date),
    moneyFor(payment.amount),
    (payment.amount / 100).toFixed(2),
    statusLabel(payment.status),
    payment.status === "review" ? "needs review" : "",
    payment.reason,
    payment.decision,
    payment.decisionNote,
    related && pairOpen ? `duplicate pair ${related.reference}` : ""
  ]
    .join(" ")
    .toLowerCase();
}
