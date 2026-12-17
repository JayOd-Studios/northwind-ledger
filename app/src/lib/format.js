export const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2
});

export const money0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short"
});

export const activityFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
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

export function signedMoney(cents) {
  if (cents === 0) return moneyFor(0);
  return (cents > 0 ? "+" : "−") + moneyFor(Math.abs(cents));
}

export function shortDate(iso) {
  return dateFormat.format(new Date(iso + "T12:00:00"));
}

export function activityTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return activityFormat.format(date).replace(",", "");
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
  return words[value] || String(value);
}

export function formatWholeCurrency(cents) {
  return money0.format(cents / 100);
}

export function formatInteger(value) {
  return Math.round(value).toLocaleString("en-US");
}
