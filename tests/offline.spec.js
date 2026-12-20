// Offline: na één bezoek moet de app zonder internet werken (sportschool zonder bereik).
// De app registreert de service worker alleen op https; hier registreren we hem zelf op de lokale server.
const { test, expect, findDay, openApp, tab } = require("./helpers");

let day;
test.beforeAll(async ({ browser }) => {
  day = await findDay(browser, (d, w) => w === PUBLISHED && d.session && (d.session !== "C" || !!d.opts.only));
});

test("na één bezoek werkt de app offline, ook de losse js/css-bestanden", async ({ page, context }) => {
  await openApp(page, { date: day.iso });
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
  });
  // Wacht tot de cache gevuld is met alle bestanden uit CORE
  await expect.poll(() => page.evaluate(async () => {
    const ks = await caches.keys(); if (!ks.length) return 0;
    return (await (await caches.open(ks[0])).keys()).length;
  })).toBeGreaterThan(5);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#wtitle")).not.toBeEmpty();
  await expect(page.locator("#todayDay [data-log]")).toBeVisible();
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#modal")).toHaveClass(/\bon\b/);
  await page.locator("#mClose").click();
  for (const t of ["training", "eten", "gids"]) await tab(page, t);
  await expect(page.locator("#exA")).not.toBeEmpty();
  await context.setOffline(false);
});
