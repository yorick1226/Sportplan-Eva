// Bibliotheek en nieuwe video's (js/library.js): elke kaart en elke bibliotheekoefening opent met video, zonder fouten.
// Oefeningen zonder nieuwe video houden de lijnfiguur. Er verandert niets aan de opslag.
const fs = require("fs"), path = require("path");
const { test, expect, openApp } = require("./helpers");
const ROOT = path.join(__dirname, "..");

test("bibliotheek: elke video heeft zijn bestanden", async () => {
  const src = fs.readFileSync(path.join(ROOT, "data/media.js"), "utf8");
  const M = JSON.parse(src.slice(src.indexOf("=") + 1, src.lastIndexOf(";")));
  for (const k of Object.keys(M)) for (const suf of [".mp4", ".webm", ".jpg", "-begin.jpg", "-eind.jpg"])
    expect(fs.existsSync(path.join(ROOT, "media", k + suf)), `media/${k}${suf}`).toBe(true);
});

test("bibliotheek: ▶ toont de nieuwe video, oude oefeningen houden de lijnfiguur", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  await openApp(page, { date: "2027-01-05" });
  const before = await page.evaluate(() => localStorage.getItem("eva-app-v2"));
  const bad = await page.evaluate(() => Object.keys(KAART).filter(k => { openMove(k); const ok = !!document.querySelector("#vxStage"); document.querySelector("#mvov .mvx").click(); return !ok; }));
  expect(bad).toEqual([]);
  await page.evaluate(() => openMove("A5"));
  await expect(page.locator("#mvov .vx video")).toHaveCount(1);
  await expect(page.locator("#mvov")).toContainText("Een trainer controleert de techniek nog");
  await page.locator("#mvov .mvx").click();
  await page.evaluate(() => openMove("C1"));
  await expect(page.locator("#mvov #mvstage")).toHaveCount(1);
  await page.locator("#mvov .mvx").click();
  expect(await page.evaluate(() => localStorage.getItem("eva-app-v2"))).toBe(before);
  expect(errs).toEqual([]);
});

test("bibliotheek in Gids: zoeken, filteren en elke oefening opent", async ({ page }) => {
  await openApp(page, { date: "2027-01-05" });
  await page.click('.tb[data-t="gids"]');
  await page.click("#vxLibD summary");
  const n = await page.locator("[data-lib]").count();
  expect(n).toBeGreaterThan(50);
  const closed = await page.evaluate(() => BIB.filter(x => { vxLibOpen(x.id); const ok = document.getElementById("mvov").classList.contains("on"); const c = document.querySelector("#mvov .mvx"); if (c) c.click(); return !ok; }).map(x => x.id));
  expect(closed).toEqual([]);
  await page.fill("#vxQ", "lat pulldown");
  await expect(page.locator("[data-lib]").first()).toContainText("Lat pulldown");
  await page.locator("[data-lib]").first().click();
  await expect(page.locator("#mvov .vx video")).toHaveCount(1);
});
