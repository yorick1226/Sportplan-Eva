// Veiligheid en betrouwbaarheid (verbeterprogramma A-1, A-2, A-3). Alleen fictieve data; er gaat niets naar buiten.
const fs = require("fs");
const path = require("path");
const { test, expect, KEY, findDay, openApp, stored, tab } = require("./helpers");

let krachtDay;
test.beforeAll(async ({ browser }) => {
  krachtDay = await findDay(browser, d => d.type === "kracht" && (d.session === "A" || d.session === "B"));
});

/* Wat iemand met de openbare sleutel in de Sheet zou kunnen zetten (gevonden in de audit van 22 dec 2026). */
const PAY = n => `<img src=x onerror="window.__pwned&&__pwned.push('${n}')">`;
function evilState(dayIso) {
  const other = new Date(Date.parse(dayIso + "T12:00:00Z") + 864e5).toISOString().slice(0, 10); // wissel op de dag erna, niet op de krachtdag
  return {
    logs: { A1: [{ key: dayIso, week: 1, date: PAY("logs.date"), iso: dayIso, sets: [{ kg: '1">' + PAY("logs.kg"), r: PAY("logs.r"), ok: true }] }],
            B1: [{ key: dayIso, week: 1, date: PAY("logs.date2"), iso: dayIso, sets: [{ kg: "10", r: "10" }] }] },
    runs: { [dayIso]: { km: PAY("runs.km"), min: PAY("runs.min") } },
    extra: { [dayIso]: [{ t: "anders", label: PAY("extra.label"), min: PAY("extra.min"), km: "3" }] },
    swap: { [other]: { t: "anders", label: PAY("swap.label"), min: PAY("swap.min") } },
    meas: { [dayIso]: { splitL: PAY("meas.splitL"), splitR: "20", squat: PAY("meas.squat") } },
    mset: { A1: PAY("mset") },
    flags: { [dayIso]: { A1: { pain: true, note: PAY("flags.note") } } },
    rate: { oats: { v: 0, n: PAY("rate.n"), w: 1 } },
    food: { "refl-1": PAY("food.refl") },
    ci: { "1-core-note": PAY("ci.note"), "1-0": PAY("ci.antwoord") },
    daily: { [dayIso]: { ready: PAY("daily.ready") } },
  };
}

test("vervalste back-up wordt geweigerd, met reden, en verandert niets", async ({ page }) => {
  await openApp(page, { date: krachtDay.iso });
  const before = await stored(page);
  await tab(page, "gids");
  await page.locator("#tab-gids details summary", { hasText: "Gegevens herstellen" }).click();
  await page.locator("#restoreTa").fill(JSON.stringify(evilState(krachtDay.iso)));
  await page.locator("#restoreBtn").click();
  await expect(page.locator("#restorePrev")).toContainText("Niet hersteld");
  await expect(page.locator("#restoreYes")).toHaveCount(0);
  expect(await stored(page)).toEqual(before);
  // Ook geen prototype-vervuiling en geen onbekende oefeningen
  for (const bad of ['{"__proto__":{"x":1},"days":{}}', '{"logs":{"Z9":[{"sets":[]}]}}', '{"days":{"gisteren":true}}']) {
    await page.locator("#restoreTa").fill(bad);
    await page.locator("#restoreBtn").click();
    await expect(page.locator("#restorePrev")).toContainText("Niet hersteld");
  }
});

test("kwaadaardige data die al in de opslag staat, voert op geen enkel scherm code uit", async ({ page, errors }) => {
  await page.addInitScript(() => { window.__pwned = []; });
  await openApp(page, { date: krachtDay.iso, state: evilState(krachtDay.iso) });
  for (const t of ["training", "eten", "gids", "week"]) await tab(page, t);
  await page.locator("#ciDet summary").click();
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#modal")).toHaveClass(/\bon\b/);
  await page.locator('[data-lv="een"]').click();
  await page.locator('[data-lv="lijst"]').click();
  await page.locator("#mClose").click();
  expect(await page.evaluate(() => window.__pwned)).toEqual([]);
  // Getalvelden zijn opgeschoond (alleen cijfers over), vrije tekst blijft letterlijk bewaard maar wordt veilig getoond
  const s = await stored(page);
  expect(s.logs.A1[0].sets[0].kg).not.toMatch(/[<>]/);
  expect(s.runs[krachtDay.iso].km).toBe("");
  expect(s.ci["1-core-note"]).toContain("<img");
  expect(errors.filter(e => /Content Security Policy|Refused/.test(e))).toEqual([]);
});

test("Content-Security-Policy staat aan en index.html heeft geen uitvoerbare inline scripts", async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1];
  expect(csp, "CSP-meta in index.html").toBeTruthy();
  expect(csp).toContain("script-src 'self'");
  expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(csp).toContain("object-src 'none'");
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/g)].map(m => m[1]);
  expect(inline.every(a => /type="text\/plain"/.test(a)), "alleen het niet-uitvoerbare APPV-blok mag inline staan").toBe(true);
  expect(html).toMatch(/const APPV = "\d+"/); // oudere versies lezen dit voor de updatecheck
  expect(html).not.toMatch(/\son[a-z]+="/); // geen inline event-handlers
});

test("herstellen: eerst voorbeeld, dan samenvoegen, en een week lang ongedaan te maken", async ({ page }) => {
  await openApp(page, { date: krachtDay.iso, state: { days: { "2026-11-18": true } } });
  await tab(page, "gids");
  await page.locator("#tab-gids details summary", { hasText: "Gegevens herstellen" }).click();
  const code = JSON.stringify({ days: { "2026-11-20": true }, runs: { "2026-11-20": { km: "5", min: "30" } } });
  await page.locator("#restoreTa").fill(code);
  await page.locator("#restoreBtn").click();
  await expect(page.locator("#restorePrev")).toContainText("1 afgevinkte training, 0 sets, 1 loopje");
  await page.locator("#restoreNo").click();                       // annuleren verandert niets
  expect((await stored(page)).days["2026-11-20"]).toBeUndefined();
  await page.locator("#restoreBtn").click();
  await page.locator("#restoreYes").click();
  let s = await stored(page);
  expect(s.days).toEqual({ "2026-11-18": true, "2026-11-20": true }); // samengevoegd, niets kwijt
  expect(s.runs["2026-11-20"].km).toBe("5");
  await page.locator("#undoBtn").click();
  s = await stored(page);
  expect(s.days).toEqual({ "2026-11-18": true });
  expect(s.runs).toBeUndefined();
  await expect(page.locator("#undoBtn")).toHaveCount(0);
});

test("eigen kopie bewaren en op een lege telefoon terugzetten: alles terug, ook check-in en eten", async ({ page, browser }) => {
  const st = { days: { [krachtDay.iso]: true }, ci: { "1-core-score": 8, "1-core-av": { Ma: 1, Wo: 3 }, "1-0": "Ging goed <3" },
    food: { "try-1": true }, rate: { oats: { v: 0, n: "lekker", w: 1 } }, daily: { [krachtDay.iso]: { feel: 2, ready: 81 } },
    logs: { A1: [{ key: krachtDay.iso, week: krachtDay.w, date: "Ma 23 nov", iso: krachtDay.iso, sets: [{ kg: "10", r: "12", ok: true }] }] } };
  await openApp(page, { date: krachtDay.iso, state: st });
  await tab(page, "gids");
  const dl = page.waitForEvent("download");
  await page.locator("#tab-gids [data-copy]").click();
  const file = await (await dl).path();
  const txt = fs.readFileSync(file, "utf8");
  const copy = JSON.parse(txt);
  expect(copy.app).toBe("eva-sportplan");
  expect(copy.data.outbox).toBeUndefined();
  await expect(page.locator("#tab-gids .copyInfo")).toContainText("Laatste kopie");

  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await openApp(p2, { date: krachtDay.iso });
  await tab(p2, "gids");
  await p2.locator("#tab-gids details summary", { hasText: "Gegevens herstellen" }).click();
  await p2.locator("#restoreFile").setInputFiles(file);
  await expect(p2.locator("#restorePrev")).toContainText("1 check-in");
  await p2.locator("#restoreYes").click();
  const s2 = await stored(p2);
  for (const k of ["days", "ci", "food", "rate", "daily", "logs"]) expect(s2[k]).toEqual(st[k]);
  await ctx2.close();
});

test("opslaan mislukt (telefoon vol): Eva ziet een melding, en die verdwijnt als het weer lukt", async ({ page }) => {
  await openApp(page, { date: krachtDay.iso });
  await page.evaluate(KEY => { const orig = Storage.prototype.setItem; window.__full = true;
    Storage.prototype.setItem = function (k, v) { if (window.__full && k === KEY) throw new DOMException("vol", "QuotaExceededError"); return orig.call(this, k, v); }; }, KEY);
  expect(await page.evaluate(() => save())).toBe(false);
  await expect(page.locator("#saveErr")).toBeVisible();
  await expect(page.locator("#saveErr")).toContainText("Opslaan lukt niet");
  await page.evaluate(() => { window.__full = false; });
  expect(await page.evaluate(() => save())).toBe(true);
  await expect(page.locator("#saveErr")).toBeHidden();
});

test("kapotte opslag wordt apart bewaard in plaats van stil overschreven", async ({ page }) => {
  await page.addInitScript(KEY => { if (!sessionStorage.getItem("gezaaid")) { localStorage.setItem(KEY, "{kapot"); sessionStorage.setItem("gezaaid", "1"); } }, KEY);
  await openApp(page, { date: krachtDay.iso });
  const keys = await page.evaluate(() => Object.keys(localStorage));
  const backup = keys.find(k => k.startsWith("eva-app-v2-kapot-"));
  expect(backup, "ruwe kopie van de kapotte opslag").toBeTruthy();
  expect(await page.evaluate(k => localStorage.getItem(k), backup)).toBe("{kapot");
});
