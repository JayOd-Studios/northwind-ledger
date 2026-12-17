const { test, expect } = require("@playwright/test");
const axeModule = require("@axe-core/playwright");
const AxeBuilder = axeModule.default || axeModule;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

function formatViolations(result) {
  return result.violations
    .map((violation) => {
      const targets = violation.nodes.map((node) => node.target.join(" ")).join("; ");
      return violation.id + ": " + violation.help + " — " + targets;
    })
    .join("\n");
}

async function scan(page) {
  return new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
}

test("has no WCAG A/AA violations on the close screen", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Three payments");

  const result = await scan(page);
  expect(result.violations, formatViolations(result)).toEqual([]);
});

test("has no WCAG A/AA violations with the manual-match dialog open", async ({ page }) => {
  await page.goto("./");
  await page
    .locator("#exceptions .exception-card")
    .filter({ hasText: "Bell & Sons" })
    .getByRole("button", { name: "Match manually", exact: true })
    .click();
  await expect(page.locator(".ledger-dialog").filter({ hasText: "Match manually · INV-2031" })).toBeVisible();

  const result = await scan(page);
  expect(result.violations, formatViolations(result)).toEqual([]);
});
