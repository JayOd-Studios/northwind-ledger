const { test, expect } = require("@playwright/test");

function collectErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  return errors;
}

test("scroll motion draws the chart and respects reduced motion", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "desktop motion check");
  const errors = collectErrors(page);

  await page.goto("./");
  await expect(page.locator("#reconTitle")).toBeVisible();

  await page.locator(".summary").scrollIntoViewIfNeeded();
  await expect(page.locator("#balanceValue")).toHaveText("$284,102", { timeout: 5_000 });

  await page.evaluate(() => {
    const chart = document.getElementById("chart");
    window.scrollTo(0, chart.getBoundingClientRect().top + window.scrollY - 100);
  });
  await page.waitForTimeout(900);

  expect(await page.locator("#chartLine").getAttribute("stroke-dasharray")).toBe("1 0");
  const scrub = await page
    .locator(".summary-scrub span")
    .evaluate((node) => getComputedStyle(node).transform);
  expect(scrub).not.toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("#balanceValue")).toHaveText("$284,102");
  expect(await page.locator("#chartLine").getAttribute("stroke-dasharray")).toBeNull();
  expect(errors).toEqual([]);
});
