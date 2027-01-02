// Inhoud: de logger zegt nooit iets anders dan de goedgekeurde planning (verbeterprogramma A-4).
// Faalt een van deze tests: repareer de logica of vraag Yorick om de planning aan te passen. Nooit een test uitzetten
// en nooit stilletjes een kaarttekst veranderen om de test groen te krijgen.
const { test, expect, findDay, openApp } = require("./helpers");

/* Statisch: voor elke week in BLOCKS moet de kaarttekst van elke krachtdag kloppen met RPE en herhalingen van de logger. */
test("kaarttekst en logger-doel zijn gelijk in elke week met weekinstellingen (BLOCKS)", async ({ page }) => {
  await openApp(page, { date: "2026-12-22" });
  const problems = await page.evaluate(() => {
    const out = [];
    for (const w of Object.keys(BLOCKS).map(Number)) {
      const b = BLOCKS[w];
      if (!WEEKS[w]) { out.push(`week ${w} staat in BLOCKS maar niet in WEEKS`); continue; }
      if (!["erbij", "vasthouden", "geen"].includes(b.progressie)) out.push(`week ${w}: onbekende progressie ${b.progressie}`);
      Object.keys(b.perOef || {}).forEach(k => { if (!EX[k]) out.push(`week ${w}: onbekende oefening ${k}`); });
      WEEKS[w].days.forEach(d => {
        if (d.type !== "kracht" || !d.session || !SESS[d.session]) return;
        const list = d.opts.only || SESS[d.session], txt = d.name + " " + d.sub;
        const rpe = (txt.match(/RPE\s*([\d–-]+)/) || [])[1];
        if (rpe && rpe !== rpeFor(w, d.opts)) out.push(`week ${w} ${d.name}: kaart RPE ${rpe}, logger RPE ${rpeFor(w, d.opts)}`);
        const sr = txt.match(/(\d)\s*×\s*(\d+–\d+)/);
        // Noemt de kaart een oefening apart ("lat pulldown 4 × 10–12"), dan geldt dat voor die oefening; anders het algemene schema.
        const own = k => { const nm = EX[k].n.toLowerCase().split(/[ (]/).slice(0, 2).join(" ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const m = txt.toLowerCase().match(new RegExp(nm + "\\s*(\\d)\\s*×\\s*(\\d+–\\d+)")); return m ? { sets: m[1], reps: m[2] } : null; };
        if (sr) list.forEach(k => { const t = targetFor(k, w, d.opts), o = own(k), want = o || { sets: sr[1], reps: sr[2] };
          if (String(t.sets) !== want.sets) out.push(`week ${w} ${d.name} ${k}: kaart ${want.sets} sets, logger ${t.sets}`);
          if ((o || (b.perOef && b.perOef[k])) && t.reps !== want.reps) out.push(`week ${w} ${d.name} ${k}: kaart ${want.reps}, logger ${t.reps}`); });
        if (b.progressie !== "erbij" && list.some(k => targetFor(k, w, d.opts).progressie === "erbij")) out.push(`week ${w} ${d.name}: progressie 'erbij' in een ${b.soort}e week`);
      });
    }
    return out;
  });
  expect(problems).toEqual([]);
});

/* In de browser: krachtdag in een week met 'vasthouden' → geen advies om zwaarder te gaan, RPE van de kaart.
   Week 7 was hier ook een lichte week; Yorick maakte hem op 27 dec een volle week (kaart "3 × 8–12", zondag zwaarder).
   Die nieuwe planning wordt hieronder apart gecontroleerd. */
for (const w of [9]) {
  test(`week ${w}: logger geeft geen '+1–2 kg' en toont de RPE van de planning`, async ({ page, browser }) => {
    const day = await findDay(browser, `(d, w) => w === ${w} && d.type === "kracht" && d.session === "A"`, { onlyPublished: false });
    const prevIso = "2026-12-01";
    const state = { logs: { A1: [{ key: prevIso, week: 3, date: "Di 1 dec", iso: prevIso, sets: [{ kg: "10", r: "12" }, { kg: "10", r: "12" }, { kg: "10", r: "12" }] }] } };
    await openApp(page, { date: day.iso, state });
    await page.locator("#todayDay [data-log]").click();
    const a1 = page.locator("#lx-A1");
    const rpe = await page.evaluate(w => BLOCKS[w].rpe, w);
    await expect(a1.locator(".target")).toContainText("RPE " + rpe);
    await expect(a1.locator(".sugg")).toContainText("zelfde gewicht");
    await expect(a1.locator(".sugg")).not.toContainText("zwaarder (+1–2 kg)");
    if (w === 9) {
      await expect(a1.locator(".target")).toContainText("2 × 8–10");
      // trainingsdetail op de kaart zegt hetzelfde als de logger
      await page.locator("#mClose").click();
      await page.locator("#todayDay details.exlist summary").click();
      await expect(page.locator("#todayDay details.exlist")).toContainText("2 × 8–10");
    }
  });
}

/* Week 7 (volle week sinds 27 dec): de logger volgt de kaart: 3 × 8–12 bij lat pulldown en kabelroeien, en mag weer opbouwen. */
test("week 7: logger volgt de kaart (3 × 8–12) en geeft weer advies om op te bouwen", async ({ page, browser }) => {
  const day = await findDay(browser, `(d, w) => w === 7 && d.type === "kracht" && d.session === "A"`, { onlyPublished: false });
  const prevIso = "2026-12-01";
  const state = { logs: { A1: [{ key: prevIso, week: 3, date: "Di 1 dec", iso: prevIso, sets: [{ kg: "10", r: "12" }, { kg: "10", r: "12" }, { kg: "10", r: "12" }] }] } };
  await openApp(page, { date: day.iso, state });
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#lx-A5 .target")).toContainText("3 × 8–12");
  await expect(page.locator("#lx-A1 .sugg")).toContainText("+1–2 kg");
  await expect(page.locator("#lx-A1 .sugg")).not.toContainText("zelfde gewicht");
});

/* Controle: een gewone opbouwweek houdt het bestaande advies (niets veranderd buiten BLOCKS). */
test("gewone week zonder weekinstellingen: advies '+1–2 kg' blijft zoals het was", async ({ page, browser }) => {
  const day = await findDay(browser, `(d, w) => w === 3 && d.type === "kracht" && d.session === "A"`, { onlyPublished: false });
  const state = { logs: { A1: [{ key: "2026-11-24", week: 2, date: "Di 24 nov", iso: "2026-11-24", sets: [{ kg: "8", r: "12" }, { kg: "8", r: "12" }, { kg: "8", r: "12" }] }] } };
  await openApp(page, { date: day.iso, state });
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#lx-A1 .sugg")).toContainText("+1–2 kg");
  await expect(page.locator("#lx-A1 .target")).toContainText("RPE 6–7");
});

/* Week 8 (meetweek): RPE 8 zoals de kaart, maar wel gewoon opbouwen (geen lichte week). */
test("week 8: logger toont RPE 8 van de kaart en houdt het advies om op te bouwen", async ({ page, browser }) => {
  const day = await findDay(browser, `(d, w) => w === 8 && d.type === "kracht" && d.session === "A"`, { onlyPublished: false });
  const state = { logs: { A1: [{ key: "2026-12-15", week: 5, date: "Di 15 dec", iso: "2026-12-15", sets: [{ kg: "10", r: "12" }, { kg: "10", r: "12" }, { kg: "10", r: "12" }] }] } };
  await openApp(page, { date: day.iso, state });
  await page.locator("#todayDay [data-log]").click();
  await expect(page.locator("#lx-A1 .target")).toContainText("RPE 8");
  await expect(page.locator("#lx-A1 .sugg")).toContainText("+1–2 kg");
  await expect(page.locator("#lx-A5 .target")).toContainText("4 × 10–12");
});
