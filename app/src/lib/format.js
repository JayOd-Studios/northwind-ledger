export const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export const money0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

export const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1
});

export const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short"
});

export const dateYearFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

export const activityFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});

export const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});

export function moneyFor(cents) {
  return money.format(cents / 100);
}

export function moneyWhole(cents) {
  return money0.format(cents / 100);
}

export function moneyCompact(cents) {
  return compactMoney.format(cents / 100);
}

export function signedMoney(cents) {
  if (cents === 0) return moneyFor(0);
  return (cents > 0 ? "+" : "−") + moneyFor(Math.abs(cents));
}

export function shortDate(iso) {
  return dateFormat.format(new Date(iso + "T12:00:00"));
}

export function longDate(iso) {
  return dateYearFormat.format(new Date(iso + "T12:00:00"));
}

export function activityTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return activityFormat.format(date).replace(",", "");
}

export function clockTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return timeFormat.format(date);
}

export function numberWord(value) {
  const words = [
    "No",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten"
  ];
  return words[value] || integer.format(value);
}

export function formatInteger(value) {
  return integer.format(Math.round(value));
}

export function percentText(value, digits = 1) {
  return `${value.toFixed(digits)}%`;
}

export const STATUS_LABELS = {
  matched: "Matched",
  review: "Needs review",
  duplicate: "Duplicate"
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export const USD_FORMAT = {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
};

export const INTEGER_FORMAT = { maximumFractionDigits: 0 };
