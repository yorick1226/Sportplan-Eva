// Groei (tab-training): overzicht, kalender, lopen en lenigheid uit de bestaande data. Geen gewicht, geen kcal.
const { test, expect, findDay, openApp, tab } = require("./helpers");

let day;
test.beforeAll(async ({ browser }) => {
  day = await findDay(browser, (d, w) => w === PUBLISHED && d.type !== "rust");
});

test("lege staat: nullen en uitleg, geen fouten", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await tab(page, "training");
  await expect(page.locator(".gstats b").first()).toHaveText("0");
  await expect(page.locator("#growth")).toContainText("Vul na een loopje je afstand en tijd in");
  await expect(page.locator(".gc.on")).toHaveCount(0);
});

test("met data: trainingen, weken op rij, km, rustig tempo en spagaat", async ({ page }) => {
  await openApp(page, { date: day.iso });
  // Vorige week: 3 trainingsdagen afgevinkt + een loopje (rustig) + een extra wandeling (telt niet) + een extra loop.
  const info = await page.evaluate(() => {
    const w = curWeek() - 1, ds = dayDates(w), train = WEEKS[w].days.map((d, i) => i).filter(i => WEEKS[w].days[i].type !== "rust").slice(0, 3);
    train.forEach(i => { S.days[iso(ds[i])] = true; });
    const k0 = iso(ds[train[0]]);
    S.runs = { [k0]: { km: "5", min: "31" } };                       // 6:12 per km: rustig (als de dag geen interval is)
    S.extra = { [iso(ds[6])]: [{ t: "wandel", min: "40" }, { t: "loop", min: "25", km: "4" }] };
    S.meas = { [iso(ds[0])]: { splitL: "34", splitR: "36" }, [iso(ds[5])]: { splitL: "30", splitR: "36" } };
    save();
    return { w, n: train.length + 1, hard: HARD_RUN.test(effDay(w, train[0]).name + " " + effDay(w, train[0]).sub) };
  });
  await page.reload();
  await tab(page, "training");
  await expect(page.locator(".gstats b").nth(0)).toHaveText(String(info.n));   // 3 dagen + extra loop, wandelen telt niet
  await expect(page.locator(".gstats b").nth(1)).toHaveText("1");
  await expect(page.locator(".gstats b").nth(2)).toHaveText("9");
  await expect(page.locator(`.gc-row:has(.gc-w:text-is("wk ${info.w}")) .gc.on`)).toHaveCount(3);
  await expect(page.locator(".gp-row")).toHaveCount(info.hard ? 1 : 2);
  await expect(page.locator(".gtab")).toContainText("4 cm dieper");
  await expect(page.locator(".gtab")).toContainText("gelijk");
  const txt = (await page.locator("#tab-training").innerText()).toLowerCase();
  for (const bad of ["kcal", "calorie", "gewicht"]) expect(txt).not.toContain(bad);
});

test("hoe je week voelde: alleen Eva's eigen check-in-cijfers, niets als ze er geen gaf", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await tab(page, "training");
  await expect(page.locator(".gfeel")).toHaveCount(0);
  const w = await page.evaluate(() => { const w = curWeek() - 1; S.ci[w + "-core-score"] = 7; save(); renderGrowth(); return w; });
  await expect(page.locator(".gfeel div")).toHaveCount(1);
  await expect(page.locator(".gfeel div")).toHaveAttribute("aria-label", `Week ${w}: 7 van 10`);
});

test("Eva's volgorde: Sterker, Lopen, Lenigheid, Van Yorick, dan de rest; Sterker toont eerste en laatste zwaarste set", async ({ page }) => {
  const state = { logs: {
    A1: [{ key: "2026-11-17", iso: "2026-11-17", week: 1, date: "Di 17 nov", sets: [{ kg: "6", r: "12" }, { kg: "8", r: "10" }] },
         { key: "2026-12-15", iso: "2026-12-15", week: 5, date: "Di 15 dec", sets: [{ kg: "12,5", r: "10" }, { kg: "10", r: "12" }] }],
    B1: [{ key: "2026-11-19", iso: "2026-11-19", week: 1, date: "Do 19 nov", sets: [{ kg: "20", r: "10" }] }] } };   // maar één keer: niet tonen
  await openApp(page, { date: day.iso, state });
  await tab(page, "training");
  const heads = await page.locator("#growth h3.gh").allTextContents();
  const order = ["Sterker", "Lopen", "Van Yorick", "Je weken"].map(t => heads.indexOf(t));
  expect(order.every(i => i >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  const row = page.locator("#growth .gtab tr", { hasText: "8 kg × 10" });
  await expect(row).toContainText("12,5 kg × 10");
  await expect(page.locator("#growth .gtab")).not.toContainText("20 kg");
  const msg = await page.evaluate(() => MSG[1]);
  await page.locator("#growth .gmsg-more summary").click().catch(() => {});
  await expect(page.locator("#growth")).toContainText(msg.slice(0, 40));
});
