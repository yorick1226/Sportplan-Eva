// Routinespeler (rekken en mobiliteit): start, pauze, volgende, stop met waarschuwing, afronden met meting.
const { test, expect, findDay, openApp, stored, tab } = require("./helpers");

let rustDay;
test.beforeAll(async ({ browser }) => {
  // Een rustdag met de rekroutine (niet de mobiliteitsdag)
  rustDay = await findDay(browser, d => d.type === "rust" && !/mobiliteit/i.test(d.name + " " + d.sub) && !d.opts.done);
});

const num = async page => +(await page.locator("#rtNum").textContent());
/* Spoel de laatste stap door tot het eindscherm (grote klokstappen: snel, en de timer rekent met Date.now). */
async function finishLastStep(page) {
  for (let i = 0; i < 40 && !(await page.locator("#rt [data-rtfeel]").count()); i++) await page.clock.fastForward(10000);
  await expect(page.locator("#rt [data-rtfeel]")).toHaveCount(3);
}

test("start, pauze, verder, volgende en stop met waarschuwing", async ({ page }) => {
  await openApp(page, { date: rustDay.iso });
  await page.locator('#todayDay [data-rt="rek"]').click();
  await expect(page.locator("#rt")).toHaveClass(/\bon\b/);
  await expect(page.locator("#rt [data-rtgo]")).toBeVisible();
  await page.locator("#rt [data-rtgo]").click();
  await expect(page.locator("#rtCount")).toHaveText(/^Stap 1 van \d+$/);
  await expect(page.locator("#rtLab")).toHaveText("klaar maken");
  expect(await num(page)).toBe(6);

  // Na de voorbereiding begint het vasthouden
  await page.clock.runFor(7000);
  await expect(page.locator("#rtLab")).toHaveText("sec");
  const holdStart = await num(page);

  // Pauze: de tijd staat stil
  await page.locator("#rtPP").click();
  await expect(page.locator("#rtPP")).toContainText("Verder");
  await page.clock.runFor(5000);
  expect(await num(page)).toBe(holdStart);
  await page.locator("#rtPP").click();
  await expect(page.locator("#rtPP")).toContainText("Pauze");
  await page.clock.runFor(3000);
  expect(await num(page)).toBeLessThan(holdStart);

  // Volgende en vorige
  await page.locator('#rt [data-rtj="1"]').click();
  await expect(page.locator("#rtCount")).toHaveText(/^Stap 2 van/);
  await page.locator('#rt [data-rtj="-1"]').click();
  await expect(page.locator("#rtCount")).toHaveText(/^Stap 1 van/);

  // Stop: eerst een waarschuwing, doorgaan sluit de waarschuwing
  await page.locator("#rt .rt-x").click();
  await expect(page.locator("#rt .rt-stop")).toBeVisible();
  await page.locator('#rt .rt-stop [data-s="1"]').click();
  await expect(page.locator("#rt .rt-stop")).toHaveCount(0);
  await expect(page.locator("#rtPP")).toContainText("Pauze");
  // Echt stoppen sluit de speler, zonder op te slaan
  await page.locator("#rt .rt-x").click();
  await page.locator('#rt .rt-stop [data-s="0"]').click();
  await expect(page.locator("#rt")).not.toHaveClass(/\bon\b/);
  const s = await stored(page);
  expect((s.rt || {})[rustDay.iso + "-rek"]).toBeUndefined();
});

test("rekroutine afronden op een rustdag vinkt de dag af en past het niveau aan", async ({ page }) => {
  await openApp(page, { date: rustDay.iso });
  await page.locator('#todayDay [data-rt="rek"]').click();
  await page.locator("#rt [data-rtgo]").click();
  const total = await page.evaluate(() => RTS.tl.length);
  for (let i = 1; i < total; i++) await page.locator('#rt [data-rtj="1"]').click();
  await expect(page.locator("#rtNext")).toHaveText("Laatste stap!");
  await finishLastStep(page);
  await page.locator('#rt [data-rtfeel="0"]').click(); // makkelijk → +5 sec
  await expect(page.locator("#rt")).not.toHaveClass(/\bon\b/);
  const s = await stored(page);
  expect(s.rt[rustDay.iso + "-rek"]).toMatchObject({ id: "rek", feel: 0 });
  expect(s.rtAdj.rek).toBe(5);
  expect(s.days[rustDay.iso]).toBe(true);
  await page.reload();
  await expect(page.locator("#todayDay .rtcard.done")).toContainText("Gedaan");
});

test("mobiliteitsroutine met spagaatmeting: opslaan en terugzien na herladen", async ({ page }) => {
  await openApp(page, { date: rustDay.iso });
  await tab(page, "training");
  await page.locator('#trainRt [data-rt="mob"]').click();
  await page.locator("#rt [data-rtgo]").click();
  const total = await page.evaluate(() => RTS.tl.length);
  for (let i = 1; i < total; i++) await page.locator('#rt [data-rtj="1"]').click();
  await finishLastStep(page);
  await page.locator('#rt [data-meas="splitL"]').fill("30");
  await page.locator('#rt [data-meas="splitR"]').fill("32");
  await page.locator('#rt [data-meas="squat"]').selectOption("hielen net aan grond");
  await page.locator('#rt [data-rtfeel="1"]').click();
  const s = await stored(page);
  expect(s.meas[rustDay.iso]).toEqual({ splitL: "30", splitR: "32", squat: "hielen net aan grond" });
  expect(s.rt[rustDay.iso + "-mob"]).toMatchObject({ id: "mob", feel: 1 });
  await page.reload();
  await tab(page, "training");
  await expect(page.locator("#trainRt")).toContainText("links 30 cm · rechts 32 cm");
});
