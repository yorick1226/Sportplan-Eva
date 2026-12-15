// Rooktest: elk tabblad laadt zonder fouten op een telefoonscherm (390 × 844), voor elke week van het plan.
const { test, expect, findDay, openApp, tab } = require("./helpers");

let day;
test.beforeAll(async ({ browser }) => {
  // Een trainingsdag in de laatst vrijgegeven week: zo test de rooktest altijd de week die Eva nu ziet.
  day = await findDay(browser, (d, w) => w === PUBLISHED && d.type !== "rust");
});

test("alle vier de tabbladen laden met inhoud en zonder fouten", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await expect(page.locator("#wtitle")).not.toBeEmpty();
  await expect(page.locator("#todayDay .day")).toHaveCount(1);
  await expect(page.locator("#days .day")).not.toHaveCount(0);
  // Weekbalk: één blokje per training (rustdagen tellen niet mee); geen kralenketting meer op de weektab
  await expect(page.locator("#wbar i")).toHaveCount(await page.evaluate(() => WEEKS[W].days.filter(d => d.type !== "rust").length));
  await expect(page.locator("#tab-week #rosary")).toHaveCount(0);

  await tab(page, "training");
  await expect(page.locator("#growth .gstats")).toHaveCount(1);
  await expect(page.locator("#phases")).not.toBeEmpty();
  await expect(page.locator("#strip")).not.toBeEmpty();
  await expect(page.locator("#exA")).not.toBeEmpty();
  await expect(page.locator("#exB")).not.toBeEmpty();
  await expect(page.locator("#trainRt [data-rt]")).toHaveCount(2);

  await tab(page, "eten");
  await expect(page.locator("#ftitle")).not.toBeEmpty();
  await expect(page.locator("#weekRecipes .rec")).not.toHaveCount(0);
  await expect(page.locator("#allRecipes .rec")).not.toHaveCount(0);

  await tab(page, "gids");
  await expect(page.locator("#tl")).not.toBeEmpty();
  await expect(page.locator("#shareCard")).not.toBeEmpty();

  await tab(page, "week");
  // Geen horizontale scroll op de telefoon
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("elke week (ook vergrendeld en concept) is te openen met ‹ en ›", async ({ page }) => {
  await openApp(page, { date: day.iso });
  const n = await page.evaluate(() => WEEKS.length);
  while (await page.locator("#wPrev").isEnabled()) await page.locator("#wPrev").click();
  for (let w = 0; w < n; w++) {
    if (w > 0) await page.locator("#wNext").click();
    await expect(page.locator("#kicker")).toContainText(String(w === 0 ? "Week 0" : w));
    const locked = await page.evaluate(w => isLocked(w), w);
    if (locked) await expect(page.locator("#weekLocked")).toContainText("volgt na je check-in");
    else await expect(page.locator("#days .day, #todayDay .day")).toHaveCount(await page.evaluate(w => WEEKS[w].days.length, w));
  }
  await expect(page.locator("#wNext")).toBeDisabled();
  await tab(page, "eten");
  for (let w = 0; w < n; w++) {
    await page.locator(`#fsel .bead[data-w="${w}"]`).dispatchEvent("click");
    await expect(page.locator("#fkicker")).toHaveText("Eten · week " + w);
  }
});

test("hash in de url opent het juiste tabblad", async ({ page }) => {
  await openApp(page, { date: day.iso, hash: "#eten" });
  await expect(page.locator("#tab-eten")).toHaveClass(/\bon\b/);
  await page.evaluate(() => { location.hash = "#gids"; });
  await expect(page.locator("#tab-gids")).toHaveClass(/\bon\b/);
});

test("elke oefening opent een bewegend voorbeeld zonder fouten", async ({ page }) => {
  await openApp(page, { date: day.iso });
  const keys = await page.evaluate(() => Object.keys(EX).concat(MOVES.B7b ? ["B7b"] : []));
  for (const k of keys) {
    await page.evaluate(k => openMove(k), k);
    await expect(page.locator("#mvov.on .mvcard")).toBeVisible();
    await expect(page.locator("#mvov .mvtop b")).not.toBeEmpty();
    await page.locator("#mvov .mvx").click();
    await expect(page.locator("#mvov")).not.toHaveClass(/\bon\b/);
  }
});

test("de rondleiding verschijnt bij de eerste keer en is te doorlopen", async ({ page }) => {
  await openApp(page, { date: day.iso, state: { onboarded: false } });
  await expect(page.locator("#tour")).toHaveClass(/\bon\b/);
  const steps = await page.evaluate(() => TOUR.length);
  for (let i = 0; i < steps; i++) await page.locator("#tourNext").click();
  await expect(page.locator("#tour")).not.toHaveClass(/\bon\b/);
});

test("weekopening verschijnt één keer voor een nieuwe week", async ({ page }) => {
  await openApp(page, { date: day.iso, state: { opened: {} } });
  await expect(page.locator("#opening")).toHaveClass(/\bon\b/);
  await page.locator("#opB").click();
  await expect(page.locator("#opening")).not.toHaveClass(/\bon\b/);
  await page.reload();
  await page.waitForTimeout(300);
  await expect(page.locator("#opening")).not.toHaveClass(/\bon\b/);
});

test("geen dagberichten of liefdesschermen meer; alleen Yoricks eigen tip van de dag", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await expect(page.locator("#daily, #love, #sig, #starHit")).toHaveCount(0);
  const tip = await page.evaluate(d => TIP_OVERRIDE[d] || DAILY_OVERRIDE[d] || "", day.iso);
  if (tip) await expect(page.locator("#nudge")).toContainText(tip.replace(/<[^>]+>/g, "").slice(0, 20));
  else await expect(page.locator("#nudge")).toBeEmpty();
});
