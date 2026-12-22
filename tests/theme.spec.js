// Winterthema: in week 6 (theme:"winter") en daarna nog tot en met 31 december, ook als Eva een andere week ziet.
const { test, expect, openApp } = require("./helpers");

for (const [date, on] of [["2026-12-23", true], ["2026-12-30", true], ["2026-12-31", true], ["2027-01-01", false], ["2026-12-14", false]]) {
  test(`winterthema op ${date}: ${on ? "aan" : "uit"}`, async ({ page }) => {
    await openApp(page, { date });
    const has = await page.evaluate(() => document.body.classList.contains("t-winter"));
    expect(has).toBe(on);
  });
}
