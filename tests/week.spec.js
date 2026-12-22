// Weektab: afvinken, gevoel, check-in, "toch iets anders gedaan", extra training en loopjes.
const { test, expect, findDay, openApp, stored, dismissOverlays } = require("./helpers");

let loopDay, pilDay;
test.beforeAll(async ({ browser }) => {
  loopDay = await findDay(browser, d => d.type === "loop" && !d.session && !d.opts.done);
  pilDay = await findDay(browser, d => d.session === "C" && !d.opts.only && !d.opts.done);
});

const today = page => page.locator("#todayDay .day");

test("dag afvinken, gevoel en readiness blijven bewaard; gewoontes zijn weg", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await today(page).locator(".check").click();
  await dismissOverlays(page);
  await expect(page.locator("#habits, #habWeek, [data-hk]")).toHaveCount(0);
  await page.locator('#feel button[data-f="2"]').click();
  await page.locator("#ready").fill("81");
  await page.locator("#ready").dispatchEvent("change");
  await expect(page.locator("#lightBox")).toContainText("Groen");
  await page.reload();
  await dismissOverlays(page);
  const s = await stored(page);
  expect(s.days[loopDay.iso]).toBe(true);
  expect(s.daily[loopDay.iso]).toEqual({ feel: 2, ready: 81 });
  await expect(today(page).locator(".check")).toHaveClass(/\bon\b/);
  await expect(page.locator("#wbar i.on")).not.toHaveCount(0);
  await expect(page.locator('#feel button[data-f="2"]')).toHaveClass(/\bon\b/);
  await expect(page.locator("#ready")).toHaveValue("81");
});

test("loopje invullen toont het tempo en blijft bewaard", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await today(page).locator('[data-f="km"]').fill("5");
  await today(page).locator('[data-f="min"]').fill("30");
  await expect(today(page).locator("[data-pace]")).toHaveText("Tempo: 6:00 min/km");
  await page.reload();
  await expect(today(page).locator('[data-f="km"]')).toHaveValue("5");
  expect((await stored(page)).runs[loopDay.iso]).toEqual({ km: "5", min: "30" });
});

test("toch iets anders gedaan: wisselen, invullen, herladen en terug naar plan", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await today(page).locator(".swapq:not(.xadd) summary").click();
  await today(page).locator('[data-swap="fiets"]').click();
  await expect(page.locator("#toast")).toContainText("fietsen");
  await expect(today(page).locator(".day-name")).toHaveText("Fietsen / spinning");
  await today(page).locator('[data-sw="min"]').fill("45");
  await today(page).locator('[data-swr="6"]').click();
  await page.reload();
  const s = await stored(page);
  expect(s.swap[loopDay.iso]).toEqual({ t: "fiets", min: "45" });
  expect(s.srpe[loopDay.iso]).toBe(6);
  await expect(today(page).locator(".swapbar")).toContainText("in plaats van " + loopDay.name);
  await expect(today(page).locator('[data-sw="min"]')).toHaveValue("45");
  await today(page).locator("[data-swreset]").click();
  await expect(today(page).locator(".day-name")).toHaveText(loopDay.name);
  expect((await stored(page)).swap[loopDay.iso]).toBeUndefined();
});

test("iets anders met eigen naam", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await today(page).locator(".swapq:not(.xadd) summary").click();
  await today(page).locator('[data-swap="anders"]').click();
  await today(page).locator('[data-sw="label"]').fill("Zwemmen");
  await expect(today(page).locator(".day-name")).toHaveText("Zwemmen", { timeout: 3000 });
  await page.reload();
  await expect(today(page).locator(".day-name")).toHaveText("Zwemmen");
});

test("extra training: twee toevoegen, invullen, één verwijderen, herladen", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await today(page).locator(".xadd summary").click();
  await today(page).locator('[data-xadd="loop"]').click();
  await expect(today(page).locator(".xcard")).toHaveCount(1);
  await today(page).locator('[data-xf="min"][data-xi="0"]').fill("30");
  await today(page).locator('[data-xf="km"][data-xi="0"]').fill("5");
  await today(page).locator('[data-xr="5"][data-xi="0"]').click();
  await today(page).locator(".xadd summary").click();
  await today(page).locator('[data-xadd="tennis"]').click();
  await expect(today(page).locator(".xcard")).toHaveCount(2);
  await today(page).locator('[data-xdel="1"]').click();
  await expect(today(page).locator(".xcard")).toHaveCount(1);
  await page.reload();
  expect((await stored(page)).extra[loopDay.iso]).toEqual([{ t: "loop", min: "30", km: "5", rpe: 5 }]);
  await expect(today(page).locator(".xtag")).toContainText("Hardlopen");
});

test("pilates: keuze studio of thuis, thuis toont het schema met Start & log", async ({ page }) => {
  await openApp(page, { date: pilDay.iso });
  await today(page).locator('[data-pm="studio"]').click();
  await expect(today(page)).toContainText("Geniet van je les");
  await today(page).locator('[data-pm="thuis"]').click();
  await expect(today(page).locator("[data-log]")).toBeVisible();
  expect((await stored(page)).pmode[pilDay.iso]).toBe("thuis");
  await today(page).locator("[data-log]").click();
  await expect(page.locator("#modal")).toHaveClass(/\bon\b/);
  const expected = await page.evaluate(({ w, i }) => sesList(effDay(w, i), w), { w: pilDay.w, i: pilDay.i });
  await expect(page.locator("#mBody .lx")).toHaveCount(expected.length);
});

test("check-in invullen en bewaren; wissen van de week vraagt bevestiging", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await page.locator("#ciDet summary").click();
  await page.locator("#core [data-score='8']").click();
  await page.locator(`#checkin textarea[data-ci="${loopDay.w}-0"]`).fill("Ging goed!");
  await page.reload();
  const s = await stored(page);
  expect(s.ci[`${loopDay.w}-0`]).toBe("Ging goed!");
  expect(s.ci[`${loopDay.w}-core-score`]).toBe(8);
  // Wissen: eerste tik vraagt bevestiging, tweede wist de vinkjes van deze week (niet de check-in)
  await today(page).locator(".check").click();
  await dismissOverlays(page);
  await page.locator("#reset").click();
  await expect(page.locator("#reset")).toContainText("Zeker weten");
  expect((await stored(page)).days[loopDay.iso]).toBe(true);
  await page.locator("#reset").click();
  const s2 = await stored(page);
  expect(s2.days[loopDay.iso]).toBeUndefined();
  expect(s2.ci[`${loopDay.w}-0`]).toBe("Ging goed!");
});

test("Noir Argent: grote aftelling, kralen met dagen, tip boven vandaag, stoplicht als kralen", async ({ page }) => {
  const d = await findDay(page.context().browser(), x => x.type === "kracht");
  await openApp(page, { date: d.iso });
  const left = await page.evaluate(() => Math.ceil((new Date(2027, 0, 17) - new Date().setHours(0, 0, 0, 0)) / DAYMS));
  expect(left).toBeGreaterThan(0); // vrijgegeven weken liggen voor de race
  await expect(page.locator("#countdown .cd-n")).toHaveText(String(left));
  await expect(page.locator("#countdown")).toHaveAttribute("aria-label", `nog ${left} dagen tot je 10 km`);
  const labels = await page.locator("#wbar i").evaluateAll(els => els.map(e => e.dataset.d));
  expect(labels.every(Boolean)).toBe(true);
  // de tip van Yorick staat boven de vandaag-kaart
  const order = await page.evaluate(() => document.getElementById("nudge").compareDocumentPosition(document.getElementById("todayDay")) & Node.DOCUMENT_POSITION_FOLLOWING);
  expect(order).toBeTruthy();
  // stoplicht: zelfde tekst als voorheen, nu met drie kralen waarvan er één brandt
  await page.locator('#feel button[data-f="0"]').click();
  await expect(page.locator("#lightBox .light")).toContainText("Rood: kies pilates, mobiliteit of een wandeling.");
  await expect(page.locator("#lightBox .lb i")).toHaveCount(3);
  await expect(page.locator("#lightBox .lb i.on")).toHaveCount(1);
});

test("check-in: beschikbaarheid toont per dag ochtend, avond of hele dag", async ({ page }) => {
  await openApp(page, { date: loopDay.iso });
  await page.locator("#ciDet summary").click();
  const btn = () => page.locator("#core [data-av='Ma']");
  await expect(btn()).toContainText("–");
  for (const [n, lab] of [[1, "ochtend"], [2, "avond"], [3, "hele dag"]]) {
    await btn().click();
    await expect(btn()).toContainText(lab);
    await expect(btn()).toHaveAttribute("aria-label", "Ma: " + lab);
    expect((await stored(page)).ci[`${loopDay.w}-core-av`].Ma).toBe(n);
  }
  await btn().click();
  await expect(btn()).toContainText("–");
});
