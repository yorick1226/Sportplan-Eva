// Export ("Stuur mijn week naar Yorick"): bevat alle secties en wat Eva invulde. Plus eten en de veiligheid van de Sheet-sync.
const { test, expect, findDay, openApp, stored, tab } = require("./helpers");

let loopDay, krachtDay;
test.beforeAll(async ({ browser }) => {
  loopDay = await findDay(browser, (d, w) => w === PUBLISHED && d.type === "loop" && !d.session && !d.opts.done);
  krachtDay = await findDay(browser, (d, w) => w === PUBLISHED && d.session && d.session !== "C");
});

const SECTIONS = ["🏋️ TRAININGEN", "📒 LOGBOEK", "⚠️ BIJZONDERHEDEN TRAINING", "👟 LOPEN", "🧘 REKKEN & MOBILITEIT",
  "☀️ GEVOEL / OURA", "✅ GEWOONTES", "🥗 ETEN", "🧭 VOLGENDE WEEK", "💬 CHECK-IN"];

test("lege week: export bevat alle secties", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  const txt = await page.evaluate(() => buildExport());
  for (const s of SECTIONS) expect(txt).toContain(s);
  expect(txt).toContain("(niets gelogd)");
});

test("knop kopieert de export met alles wat ingevuld is", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:8765" });
  const k = krachtDay.iso, l = loopDay.iso, w = loopDay.w;
  const firstEx = await (async () => {
    await openApp(page, { date: l });
    return page.evaluate(({ w, i }) => sesList(effDay(w, i), w)[0], { w: krachtDay.w, i: krachtDay.i });
  })();
  await page.evaluate(({ k, l, w, firstEx }) => {
    S.days[k] = true; S.days[l] = true;
    S.logs[firstEx] = [{ key: k, week: w, date: fmt(new Date(k)), iso: k, sets: [{ kg: "14", r: "10", ok: true }, { kg: "14", r: "9" }] }];
    S.flags = { [k]: { [firstEx]: { pain: true, note: "knie" } } };
    S.runs = { [l]: { km: "5", min: "30" } };
    S.extra = { [l]: [{ t: "fiets", min: "20", rpe: 4 }] };
    S.rt = { [l + "-rek"]: { id: "rek", at: 1, feel: 1 } };
    S.meas = { [l]: { splitL: "28", splitR: "30" } };
    S.daily[l] = { feel: 2, ready: 80 };
    S.habits["h1-" + l] = true;
    S.ci[w + "-0"] = "Mijn antwoord";
    S.ci[w + "-core-score"] = 9; S.ci[w + "-core-dir"] = 2; S.ci[w + "-core-av"] = { Ma: 1, Wo: 2 }; S.ci[w + "-core-note"] = "Vrijdag niet";
    S.rate[WEEKS[w].food.rec[0]] = { v: 0, n: "heerlijk", w };
    save();
  }, { k, l, w, firstEx });
  await page.reload();
  await page.locator("#ciDet summary").click();
  await page.locator("#share").click();
  await expect(page.locator("#toast")).toContainText("Gekopieerd");
  const txt = await page.evaluate(() => navigator.clipboard.readText());
  for (const s of SECTIONS) expect(txt).toContain(s);
  expect(txt).toContain(`${firstEx} `);
  expect(txt).toContain("14kg×10, 14kg×9");
  expect(txt).toContain("voelde niet goed: knie");
  expect(txt).toContain("5 km in 30 min (6:00 min/km)");
  expect(txt).toContain("➕ Extra: Fietsen / spinning · 20 min · zwaarte 4/10");
  expect(txt).toContain("Rekroutine");
  expect(txt).toContain("meting spagaat L 28 cm · R 30 cm");
  expect(txt).toContain("readiness 80");
  expect(txt).toMatch(/3 maaltijden, niets overgeslagen: 1\/7/);
  expect(txt).toContain("heerlijk");
  expect(txt).toContain("Cijfer week: 9/10");
  expect(txt).toContain("Richting: Tandje erbij");
  expect(txt).toContain("Ma ochtend");
  expect(txt).toContain("Bijzonderheden: Vrijdag niet");
  expect(txt).toContain("→ Mijn antwoord");
});

test("eten: recept beoordelen, favoriet, boodschappen en proefopdracht blijven bewaard", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await tab(page, "eten");
  const rate = page.locator("#weekRecipes .rate").first();
  const id = await rate.getAttribute("data-id");
  await rate.locator('button[data-v="0"]').click();
  await page.locator(`#weekRecipes input[data-note="${id}"]`).fill("lekker met feta");
  await expect(page.locator("#favs")).toContainText(await page.evaluate(id => R[id][0], id));
  const shopItems = await page.locator("#shop .chk").count();
  if (shopItems) await page.locator("#shop .chk").first().click();
  await page.locator("#tryBtn").click();
  await page.locator("#reflTa").fill("Voelde goed");
  await page.reload();
  const s = await stored(page);
  expect(s.rate[id]).toMatchObject({ v: 0, n: "lekker met feta" });
  expect(s.food["try-" + loopDay.w]).toBe(true);
  expect(s.food["refl-" + loopDay.w]).toBe("Voelde goed");
  if (shopItems) expect(s.shop["w" + loopDay.w]["0"]).toBe(true);
});

test("lokaal gaat er nooit iets naar Eva's Sheet", async ({ page, context }) => {
  await openApp(page, { date: krachtDay.iso });
  await page.locator("#todayDay .check").click();
  await page.evaluate(() => { syncBackup(); flush(); });
  await page.clock.fastForward(10000);
  expect(await page.evaluate(() => shareOn())).toBe(false);
  expect((await stored(page)).outbox || []).toEqual([]);
  expect(context._sheetHits).toEqual([]);
});

test("back-upcode herstellen voegt gegevens samen", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await tab(page, "gids");
  await page.locator("#tab-gids details summary", { hasText: "Gegevens herstellen" }).click();
  const code = JSON.stringify({ days: { "2026-11-20": true }, logs: { A1: [{ key: "2026-11-20", week: 1, date: "Vr 20 nov", iso: "2026-11-20", sets: [{ kg: "8", r: "12" }] }] } });
  await page.locator("#restoreTa").fill(code);
  await page.locator("#restoreBtn").click();
  await expect(page.locator("#toast")).toContainText("Hersteld");
  const s = await stored(page);
  expect(s.days["2026-11-20"]).toBe(true);
  expect(s.logs.A1[0].sets[0].kg).toBe("8");
  await page.locator("#restoreTa").fill("geen json");
  await page.locator("#restoreBtn").click();
  await expect(page.locator("#toast")).toContainText("klopt niet");
});
