// Gedeelde hulpjes voor de Playwright-tests van Eva's app.
// - Klok vast op een gekozen dag (page.clock.install), zodat tests niet afhangen van vandaag.
// - Dagen zoeken via WEEKS (findDay), nooit via vaste datums: de weekindeling verandert elke zondag.
// - Externe verzoeken (Google Fonts, Sheet) worden onderschept: tests draaien offline en sturen nooit iets naar Eva's Sheet.
const { test: base, expect } = require("@playwright/test");

const KEY = "eva-app-v2";

/* Basisstaat: rondleiding gedaan, alle weekopeningen gezien, geen tips. Zo blokkeert geen overlay de klikken. */
function baseState(dateIso) {
  const opened = {};
  for (let w = 0; w <= 20; w++) opened[w] = true;
  return {
    onboarded: true,
    opened,
    loveSeen: { [dateIso]: true },
    whenHide: { w1: true, w2: true, w3: true, w4: true },
    first: Date.parse(dateIso + "T08:00:00+01:00"),
  };
}

/* Zoek een dag in het plan. pred krijgt (dag, weeknr, index, iso) en draait in de browser. */
async function findDay(browser, predSrc, opts = {}) {
  const ctx = await browser.newContext();
  await blockExternal(ctx);
  const page = await ctx.newPage();
  await page.goto("index.html");
  const r = await page.evaluate(({ predSrc, onlyPublished }) => {
    const pred = eval("(" + predSrc + ")");
    for (let w = 0; w < WEEKS.length; w++) {
      if (onlyPublished && w > PUBLISHED) continue;
      const ds = dayDates(w);
      for (let i = 0; i < WEEKS[w].days.length; i++) {
        if (pred(WEEKS[w].days[i], w, i, iso(ds[i]))) return { w, i, iso: iso(ds[i]), name: WEEKS[w].days[i].name };
      }
    }
    return null;
  }, { predSrc: predSrc.toString(), onlyPublished: opts.onlyPublished !== false });
  await ctx.close();
  if (!r) throw new Error("Geen passende dag gevonden in WEEKS voor: " + predSrc);
  return r;
}

/* Alles buiten de lokale server: lege, geldige antwoorden (fonts) of geblokkeerd (Sheet). Telt Sheet-verzoeken. */
async function blockExternal(ctx) {
  ctx._sheetHits = ctx._sheetHits || [];
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => {
    const url = route.request().url();
    if (/script\.google(usercontent)?\.com/.test(url)) {
      ctx._sheetHits.push(url);
      ctx._sheetBodies = ctx._sheetBodies || [];
      ctx._sheetBodies.push(route.request().postData() || "");
      if (ctx._sheetAllow) return route.fulfill({ status: 200, body: "ok" });
    }
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) return route.fulfill({ status: 200, contentType: "text/css", body: "" });
    return route.abort();
  });
}

/* Open de app op een vaste datum en tijd, met (optioneel) extra opgeslagen staat. */
async function openApp(page, { date, time = "10:00", state = {}, hash = "" } = {}) {
  await blockExternal(page.context());
  await page.clock.install({ time: new Date(`${date}T${time}:00+01:00`) });
  const seed = Object.assign(baseState(date), state);
  // Alleen zaaien als er nog niets staat: bij herladen blijft wat de app zelf bewaarde.
  await page.addInitScript(({ KEY, seed }) => {
    if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(seed));
  }, { KEY, seed });
  await page.goto("index.html" + hash);
  await page.waitForFunction(() => document.getElementById("wtitle") && document.getElementById("wtitle").textContent.length > 0);
}

/* De opgeslagen staat zoals de app hem in localStorage zette. */
async function stored(page) {
  return page.evaluate(KEY => JSON.parse(localStorage.getItem(KEY) || "{}"), KEY);
}

/* Liefdes-overlay of weekopening weg, als ze toch verschijnen (bv. na een record of volle week). */
async function dismissOverlays(page) {
  for (const id of ["love", "opening"]) {
    const el = page.locator("#" + id + ".on");
    if (await el.count()) {
      if (id === "opening") await page.locator("#opB").click();
      else await el.click();
    }
  }
}

async function tab(page, name) {
  await page.locator(`.tabbar .tb[data-t="${name}"]`).click();
  await expect(page.locator("#tab-" + name)).toHaveClass(/\bon\b/);
}

/* Fixture: verzamelt JS-fouten en console-errors, en laat de test falen als die er zijn. */
const test = base.extend({
  errors: [async ({ page }, use) => {
    const errs = [];
    page.on("pageerror", e => errs.push("pageerror: " + e.message));
    page.on("console", m => { if (m.type() === "error" && !/net::ERR_|Failed to load resource/.test(m.text())) errs.push("console: " + m.text()); });
    await use(errs);
    expect(errs, "JavaScript-fouten in de app").toEqual([]);
  }, { auto: true }],
});

module.exports = { test, expect, KEY, baseState, findDay, openApp, stored, dismissOverlays, tab, blockExternal };
