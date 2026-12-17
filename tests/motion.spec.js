const { test, expect } = require("@playwright/test");

function collectErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  return errors;
}

test("beam marks open exceptions by default and is removed for reduced motion", async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Three payments");
  await expect(page.locator(".ledger-beam-frame")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Three payments");
  await expect(page.locator(".ledger-beam-frame")).toBeHidden();
  await expect(page.locator(".ledger-ring")).toHaveAttribute("aria-label", "1,204 of 1,207 payments matched, 99.8%");

  await page
    .locator("#exceptions .exception-card")
    .filter({ hasText: "Ridgeway Studio" })
    .getByRole("button", { name: "Accept difference", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Two payments need a second pair of eyes.");
  await expect(page.locator("#exceptions .exception-card")).toHaveCount(2);
  await expect(page.locator(".ledger-toast-viewport")).toContainText("Exception cleared");
  expect(errors).toEqual([]);
});
