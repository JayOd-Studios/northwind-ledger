import { DATA } from "../data.js";
import { moneyFor, shortDate } from "./format.js";

export const STORAGE_KEY = "northwind-ledger-v1";
export const THEME_KEY = "northwind-theme";

export const INITIAL_STATUSES = Object.fromEntries(
  DATA.payments.map((payment) => [payment.id, payment.status])
);

export const INITIAL_REVIEW_COUNT = DATA.payments.filter(
  (payment) => payment.status === "review"
).length;

export const SEED_ACTIVITY = {
  at: DATA.meta.asOf,
  text: `Morning reconciliation run found ${INITIAL_REVIEW_COUNT} exceptions.`
};

export function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveState(statuses, activity) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ statuses, activity: activity.slice(0, 8) })
    );
  } catch {
    /* Storage can be unavailable; the page still works for this visit. */
  }
}

export function haystack(payment) {
  return [
    payment.account,
    payment.reference,
    payment.date,
    shortDate(payment.date),
    moneyFor(payment.amount),
    (payment.amount / 100).toFixed(2),
    payment.status === "review" ? "needs review" : "matched",
    payment.reason,
    payment.note
  ]
    .join(" ")
    .toLowerCase();
}

export function comparePayments(sortKey, sortDir) {
  return (a, b) => {
    let result;
    if (sortKey === "amount") {
      result = a.amount - b.amount;
    } else if (sortKey === "date") {
      result = a.date.localeCompare(b.date);
    } else {
      result = String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, {
        sensitivity: "base"
      });
    }
    return sortDir === "asc" ? result : -result;
  };
}

export function dialogCopy(payment) {
  if (payment.expected == null) {
    return "No invoice reference arrived with this payment. Check the remittance advice before matching.";
  }
  if (payment.amount !== payment.expected) {
    return "The invoice total and the payment received do not agree. Check the difference before matching.";
  }
  return "This payment looks like another one already in the ledger. Check it before matching again.";
}

export function emptyMessage(query, filter) {
  const term = query.trim();
  if (term) return `No payments match “${term}”.`;
  if (filter === "review") return "Nothing needs review in this view.";
  if (filter === "matched") return "No matched payments in this view.";
  return "No payments to show.";
}
