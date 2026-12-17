const { test, expect } = require("@playwright/test");
const fs = require("node:fs");

function collectErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  return errors;
}

async function open(page) {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three payments need a second pair of eyes.");
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,204 of 1,207 payments matched, 99.8%");
}

test("renders the quiet close workspace from the sample data", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);

  await expect(page.locator("#exceptions .exception-card")).toHaveCount(3);
  await expect(page.locator(".payments-table tbody tr")).toHaveCount(9);
  await expect(page.locator(".table-count")).toHaveText("9 of 9 payments");
  await expect(page.locator(".metric-card")).toHaveCount(4);
  await expect(page.locator("#exportLedger")).toBeDisabled();
  await expect(page.locator("#exportLedger")).toContainText("Export ledger (3 remaining)");
  await expect(page.locator(".close-stepper")).toContainText("Clear exceptions");
  expect(errors).toEqual([]);
});

test("accepts a difference, offers undo, and persists the next decision", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);

  const accept = page
    .locator("#exceptions .exception-card")
    .filter({ hasText: "Ridgeway Studio" })
    .getByRole("button", { name: "Accept difference", exact: true });

  await accept.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Two payments need a second pair of eyes.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(2);
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,205 of 1,207 payments matched, 99.8%");
  const toast = page.locator(".ledger-toast-viewport");
  await expect(toast).toContainText("Exception cleared");
  await expect(toast).toContainText("Ridgeway Studio");

  await toast.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three payments need a second pair of eyes.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(3);
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,204 of 1,207 payments matched, 99.8%");

  await accept.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Two payments need a second pair of eyes.");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Two payments need a second pair of eyes.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(2);
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,205 of 1,207 payments matched, 99.8%");
  expect(errors).toEqual([]);
});

test("filters, selects all filtered rows, bulk-updates and undoes", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page);

  await page.getByRole("tab", { name: "Needs review", exact: true }).click();
  await expect(page.locator(".payments-table tbody tr")).toHaveCount(3);
  await expect(page.locator(".table-count")).toHaveText("3 of 9 payments");

  await page.locator('[role="checkbox"][aria-label="Select all filtered payments"]').click();
  await expect(page.locator(".bulk-bar")).toContainText("3 payments selected");
  await page.locator('[aria-label="Bulk status"]').click();
  await page.getByRole("option", { name: "Matched", exact: true }).click();
  await page.getByRole("button", { name: "Apply to 3 selected" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All payments matched. Ready to export.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(0);
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,207 of 1,207 payments matched, 100.0%");
  await expect(page.locator("#exportLedger")).toBeEnabled();
  await expect(page.locator("#exportLedger")).toHaveText("Export ledger");

  const toast = page.locator(".ledger-toast-viewport");
  await expect(toast).toContainText("Bulk status updated");
  await toast.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Three payments need a second pair of eyes.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(3);
  await expect(page.locator("#exportLedger")).toBeDisabled();
  expect(errors).toEqual([]);
});

const CLEARED_SEED = {
  overrides: {
    "inv-2036": {
      status: "matched",
      decision: "Accepted $12.00 difference",
      decisionNote: "Payment accepted against the invoice total; the $12.00 overpayment is accepted.",
      referenceSelected: "",
      decidedAt: "2026-11-03T09:42:00",
      statusChangedAt: "2026-11-03T09:42:00"
    },
    "inv-2031": {
      status: "matched",
      decision: "Matched manually to INV-2031",
      decisionNote: "Reference INV-2031 selected from three open invoices.",
      referenceSelected: "INV-2031",
      decidedAt: "2026-11-03T09:43:00",
      statusChangedAt: "2026-11-03T09:43:00"
    },
    "inv-2026": {
      status: "duplicate",
      decision: "Marked duplicate",
      decisionNote: "Duplicate of INV-2024; counted as cleared for this close.",
      referenceSelected: "",
      decidedAt: "2026-11-03T09:44:00",
      statusChangedAt: "2026-11-03T09:44:00"
    }
  },
  totalsReviewed: true,
  exported: false
};

test("exports a CSV that matches the cleared ledger state", async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript((seed) => {
    try {
      window.localStorage.setItem("northwind-ledger-v2", JSON.stringify(seed));
    } catch {
      /* storage unavailable */
    }
  }, CLEARED_SEED);

  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All payments matched. Ready to export.");
  await expect(page.locator("#exportLedger")).toBeEnabled();

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#exportLedger").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("northwind-ledger-sample-close-2026-11-06.csv");

  const csv = fs.readFileSync(await download.path(), "utf8");
  const lines = csv.trim().split(/\r?\n/);
  expect(lines).toHaveLength(10);
  expect(lines[0]).toBe("Payer,Invoice,Date,Amount (USD),Status,Decision,Decision time,Decision note,Related invoice");
  const body = lines.slice(1);
  expect(body.filter((line) => line.includes(",Matched,"))).toHaveLength(8);
  expect(body.filter((line) => line.includes(",Duplicate,"))).toHaveLength(1);
  expect(body.some((line) => line.includes(",Needs review,"))).toBe(false);
  const pennant = body.find((line) => line.includes("INV-2026"));
  expect(pennant).toContain("Duplicate");
  expect(pennant).toContain("INV-2024");
  expect(body.find((line) => line.includes("INV-2036"))).toContain("Accepted $12.00 difference");
  expect(body.find((line) => line.includes("INV-2031"))).toContain("Matched manually to INV-2031");

  await expect(page.locator(".ledger-toast-viewport")).toContainText("Ledger CSV exported");
  await expect(page.locator(".close-stepper")).toContainText("Close checklist complete.");
  expect(errors).toEqual([]);
});
