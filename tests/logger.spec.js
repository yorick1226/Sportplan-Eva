// Logger: krachtdag openen, sets invullen, afronden, herladen. Logs, records en logboek blijven staan.
const { test, expect, findDay, openApp, stored, dismissOverlays, tab } = require("./helpers");

let day;
test.beforeAll(async ({ browser }) => {
  // Een krachtdag met sessie A of B, zonder eigen lijst: dan is A1 of B1 de eerste oefening.
  day = await findDay(browser, d => d.type === "kracht" && (d.session === "A" || d.session === "B") && !d.opts.only && !d.opts.done);
});

async function openTodayLogger(page) {
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#modal")).toHaveClass(/\bon\b/);
}

test("sets loggen, afronden en na herladen staan logs, records en logboek er nog", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  const first = await page.locator("#mBody .lx").first().getAttribute("id");
  const k = first.replace("lx-", "");
  const lx = page.locator("#" + first);
  await lx.locator('input[data-s="0"][data-f="kg"]').fill("12");
  await lx.locator('input[data-s="0"][data-f="r"]').fill("10");
  await lx.locator('.sok[data-s="0"]').click();
  await expect(page.locator("#timer")).toHaveClass(/\bon\b/); // rusttimer start vanzelf
  await page.locator("#tStop").click();
  await lx.locator('input[data-s="1"][data-f="kg"]').fill("12.5");
  await lx.locator('input[data-s="1"][data-f="r"]').fill("8");
  await page.locator("#srpe .dot[data-n='7']").click();
  await page.locator("#mDockDone").click();
  await expect(page.locator("#modal")).not.toHaveClass(/\bon\b/);

  let s = await stored(page);
  expect(s.days[day.iso]).toBe(true);
  expect(s.logs[k]).toHaveLength(1);
  expect(s.logs[k][0]).toMatchObject({ key: day.iso, iso: day.iso, week: day.w });
  expect(s.logs[k][0].sets[0]).toMatchObject({ kg: "12", r: "10", ok: true });
  expect(s.logs[k][0].sets[1]).toMatchObject({ kg: "12.5", r: "8" });
  expect(s.srpe[day.iso]).toBe(7);

  await page.reload();
  await dismissOverlays(page);
  s = await stored(page);
  expect(s.logs[k][0].sets[1].kg).toBe("12.5");
  await expect(page.locator("#todayDay .check")).toHaveClass(/\bon\b/);
  await tab(page, "training");
  await expect(page.locator("#records")).toContainText("12.5 kg × 8");
  await expect(page.locator("#logbook")).toContainText(await page.evaluate(k => EX[k].n, k));
  // Na herladen staan de waarden weer in de logger
  await tab(page, "week");
  await page.locator("#todayDay .day-head").click();
  await openTodayLogger(page);
  await expect(page.locator(`#lx-${k} input[data-s="0"][data-f="kg"]`)).toHaveValue("12");
});

test("nieuw record: zwaarder dan vorige keer geeft een record", async ({ page }) => {
  // Eerdere log van een week geleden met 10 kg
  const prevKey = "2000-01-01";
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  const k = (await page.locator("#mBody .lx").first().getAttribute("id")).replace("lx-", "");
  await page.locator("#mClose").click();
  await page.evaluate(({ k, prevKey }) => { S.logs[k] = [{ key: prevKey, week: 0, date: "Za 1 jan", iso: prevKey, sets: [{ kg: "10", r: "10", ok: true }] }]; save(); }, { k, prevKey });
  await openTodayLogger(page);
  await expect(page.locator(`#lx-${k} .prev`)).toContainText("10 kg × 10");
  await page.locator(`#lx-${k} input[data-s="0"][data-f="kg"]`).fill("11");
  await page.locator(`#lx-${k} input[data-s="0"][data-f="r"]`).fill("10");
  await page.locator(`#lx-${k} .sok[data-s="0"]`).click();
  const s = await stored(page);
  expect(s.newpr[k]).toBe(day.iso);
});

test("terug met ingevulde sets vraagt eerst of ze verder wil", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  await page.locator("#mBody .lx").first().locator('input[data-s="0"][data-f="r"]').fill("9");
  await page.locator("#mClose").click();
  await expect(page.locator("#bk")).toHaveClass(/\bon\b/);
  await page.locator("#bkGo").click();
  await expect(page.locator("#modal")).toHaveClass(/\bon\b/);
  await page.locator("#mDockBack").click();
  await page.locator("#bkLater").click();
  await expect(page.locator("#modal")).not.toHaveClass(/\bon\b/);
  const s = await stored(page);
  expect(s.days[day.iso]).toBeFalsy(); // niet afgerond, wel bewaard
  expect(Object.values(s.logs).flat().some(e => e.key === day.iso)).toBe(true);
});

test("bezet, overslaan en niet goed worden per oefening bewaard", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  const lx = page.locator("#mBody .lx").first();
  const k = (await lx.getAttribute("id")).replace("lx-", "");
  await lx.locator('[data-opt="alt"]').click();
  await expect(page.locator(`#lx-${k} .altbox`)).toBeVisible();
  await page.locator(`#lx-${k} [data-opt="pain"]`).click();
  await page.locator(`#lx-${k} .painnote`).fill("enkel rechts");
  await page.locator(`#mBody .lx`).nth(1).locator('[data-opt="skip"]').click();
  const s = await stored(page);
  expect(s.flags[day.iso][k]).toMatchObject({ alt: true, pain: true, note: "enkel rechts" });
  expect(Object.values(s.flags[day.iso]).some(f => f.skip)).toBe(true);
});

test("warming-up afvinken en machine-instelling onthouden", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  await page.locator("#mBody details summary").first().click();
  await page.locator("#wu .chk").first().click();
  const lx = page.locator("#mBody .lx").first();
  const k = (await lx.getAttribute("id")).replace("lx-", "");
  await lx.locator(".setting").fill("stoel 4");
  const s = await stored(page);
  expect(s.wu[day.iso]["0"]).toBe(true);
  expect(s.mset[k]).toBe("stoel 4");
});

test("één set, groot: kilo en herhalingen aanpassen, set afvinken, keuze blijft bewaard", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  const k = (await page.locator("#mBody .lx").first().getAttribute("id")).replace("lx-", "");
  await page.locator('.lv-seg button[data-lv="een"]').click();
  await expect(page.locator(".lv-one")).toBeVisible();
  await expect(page.locator(`#lx-${k}`)).toBeHidden(); // lijst verborgen
  await expect(page.locator(".lv-name")).toHaveText(await page.evaluate(k => EX[k].n, k));
  // kilo van leeg naar 2 (twee keer +), herhalingen 1 omhoog vanaf de richtwaarde
  const kgPlus = page.locator('.lv-step[data-lvd="kg"][data-v="1"]');
  if (await kgPlus.count()) { await kgPlus.click(); await kgPlus.click(); }
  await page.locator('.lv-step[data-lvd="r"][data-v="1"]').click();
  await page.locator(".lv-cta[data-lvok]").click();
  await expect(page.locator("#timer")).toHaveClass(/\bon\b/); // rusttimer start, net als in de lijst
  await expect(page.locator(".lv-set")).toContainText("Set 2");
  let s = await stored(page);
  expect(s.lview).toBe("een");
  expect(s.logs[k][0].sets[0].ok).toBe(true);
  expect(+s.logs[k][0].sets[0].r).toBeGreaterThan(0);
  // terug naar de lijst: dezelfde waarden staan in de invoervelden
  await page.locator('.lv-seg button[data-lv="lijst"]').click();
  await expect(page.locator(`#lx-${k} .sok[data-s="0"]`)).toHaveClass(/\bon\b/);
  await expect(page.locator(`#lx-${k} input[data-s="0"][data-f="r"]`)).toHaveValue(String(s.logs[k][0].sets[0].r));
  // keuze onthouden na herladen
  await page.locator('.lv-seg button[data-lv="een"]').click();
  await page.locator("#tStop").click();
  await page.reload(); await dismissOverlays(page);
  if (!(await page.locator("#todayDay [data-log]").isVisible())) await page.locator("#todayDay .day-head").click();
  await openTodayLogger(page);
  await expect(page.locator(".lv-one")).toBeVisible();
});

test("één set, groot: alle sets afvinken leidt naar afronden", async ({ page }) => {
  await openApp(page, { date: day.iso, state: { lview: "een" } });
  await openTodayLogger(page);
  for (let i = 0; i < 60; i++) {
    if (await page.locator(".lv-done").count()) break;
    const ok = page.locator(".lv-cta[data-lvok]");
    if (await ok.count()) await ok.click(); else await page.locator(".lv-cta[data-lvnav]").click();
  }
  await expect(page.locator(".lv-done")).toBeVisible();
  await page.locator('.lv-cta[data-lvgo="srpe"]').click();
  await expect(page.locator("#srpe")).toBeVisible();
  const s = await stored(page);
  const ks = await page.evaluate(() => [...document.querySelectorAll("#mBody .lx")].map(e => e.id.slice(3)));
  for (const k of ks) expect(s.logs[k][0].sets.every(z => z.ok)).toBe(true);
  expect(s.lview).toBe("een"); // naar afronden verandert de voorkeur niet
});

test("zelfde als vorige keer vult lege velden met de vorige training", async ({ page }) => {
  await openApp(page, { date: day.iso });
  await openTodayLogger(page);
  const k = (await page.locator("#mBody .lx").first().getAttribute("id")).replace("lx-", "");
  await page.locator("#mClose").click();
  await page.evaluate(k => { S.logs[k] = [{ key: "2000-01-01", week: 0, date: "Za 1 jan", iso: "2000-01-01", sets: [{ kg: "10", r: "10", ok: true }, { kg: "12.5", r: "8", ok: true }] }]; save(); }, k);
  await openTodayLogger(page);
  await page.locator(`#lx-${k} .same`).click();
  await expect(page.locator(`#lx-${k} input[data-s="0"][data-f="kg"]`)).toHaveValue("10");
  await expect(page.locator(`#lx-${k} input[data-s="1"][data-f="kg"]`)).toHaveValue("12.5");
  await expect(page.locator(`#lx-${k} .sok[data-s="0"]`)).not.toHaveClass(/\bon\b/); // nog niet afgevinkt
  const s = await stored(page);
  expect(s.logs[k].find(e => e.key === day.iso).sets[1]).toMatchObject({ kg: "12.5", r: "8" });
});

test("één set, groot: kilo intypen komt in de lijst en de log", async ({ page }) => {
  await openApp(page, { date: day.iso, state: { lview: "een" } });
  await openTodayLogger(page);
  const k = (await page.locator("#mBody .lx").first().getAttribute("id")).replace("lx-", "");
  const kg = page.locator('input.lv-v[data-lvin="kg"]');
  test.skip(!(await kg.count()), "eerste oefening zonder kilo");
  await kg.fill("17.5");
  await page.locator(".lv-cta[data-lvok]").click();
  const s = await stored(page);
  expect(s.logs[k][0].sets[0]).toMatchObject({ kg: "17.5", ok: true });
  await expect(page.locator('input.lv-v[data-lvin="kg"]')).toHaveValue("17.5"); // set 2 neemt de kilo over
});
