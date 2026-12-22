// Inhoud en samenhang: harde regels uit CLAUDE.md, verwijzingen die moeten kloppen, agendabestanden en offline-cache.
const { execSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { test, expect, findDay, openApp } = require("./helpers");

const ROOT = path.resolve(__dirname, "..");
let day;
test.beforeAll(async ({ browser }) => {
  day = await findDay(browser, (d, w) => w === PUBLISHED);
});

/* Alle tekst die Eva kan zien: de pagina zelf en alle data waaruit schermen worden opgebouwd. */
async function allText(page) {
  return page.evaluate(() => {
    const data = [WEEKS, R, EX, MSG, DAILY_OVERRIDE, TIP_OVERRIDE, ROUT, TL, CUE, ALT, EQ, WUCD, FUELIDEAS, TOUR.map(f => f())];
    return document.body.textContent + "\n" + JSON.stringify(data);
  });
}

test("nooit 'dik', 'steviger', kcal of calorieën", async ({ page }) => {
  await openApp(page, { date: day.iso });
  // Bestaande uitzonderingen gaan over spullen, niet over Eva: een yogamat, boeken als blokken, een smoothie-bowl, een beeldspraak.
  // Nieuwe teksten liever zonder deze woorden.
  const ALLOW = [/\d+[–-]\d+ mm dik/g, /dikke boeken/g, /dikke ijsachtige massa/g, /dikke boom/g];
  const txt = ALLOW.reduce((t, re) => t.replace(re, ""), await allText(page));
  const bad = txt.match(/.{0,30}(\bdik(ke|ker|kere)?\b|steviger|kcal|calorie|calorieën).{0,30}/gi) || [];
  expect(bad).toEqual([]);
});

test("geen wegen of uiterlijk: 'weegschaal', 'strakker'", async ({ page }) => {
  await openApp(page, { date: day.iso });
  const bad = (await allText(page)).match(/.{0,30}(weegschaal|strakker).{0,30}/gi) || [];
  expect(bad).toEqual([]);
});

test("geen walnoot in recepten (alleen als waarschuwing)", async ({ page }) => {
  await openApp(page, { date: day.iso });
  const recipes = await page.evaluate(() => JSON.stringify(R));
  const hits = [...recipes.matchAll(/(\S+)\s+walno(o|t)\w*/gi)].map(m => m[0]);
  const bare = (recipes.match(/walno/gi) || []).length;
  expect(hits.length, "elke walnoot staat in een waarschuwing").toBe(bare);
  for (const h of hits) expect(h.toLowerCase()).toMatch(/^\(?(geen|zonder|behalve)\s/);
});

test("verwijzingen in het plan kloppen", async ({ page }) => {
  await openApp(page, { date: day.iso });
  const problems = await page.evaluate(() => {
    const out = [];
    Object.entries(SESS).forEach(([s, list]) => list.forEach(k => { if (!EX[k]) out.push(`SESS.${s}: onbekende oefening ${k}`); }));
    WEEKS.forEach((wk, w) => {
      if (wk.days.length !== 7 && !wk.startOffset) out.push(`week ${w}: ${wk.days.length} dagen`);
      wk.days.forEach((d, i) => {
        if (d.session && !SESS[d.session]) out.push(`week ${w} dag ${i}: onbekende sessie ${d.session}`);
        (d.opts.only || []).forEach(k => { if (!EX[k]) out.push(`week ${w} dag ${i}: onbekende oefening ${k}`); });
        if (d.opts.time && !/^\d{2}:\d{2}$/.test(d.opts.time)) out.push(`week ${w} dag ${i}: tijd ${d.opts.time}`);
      });
      wk.food.rec.forEach(id => { if (!R[id]) out.push(`week ${w}: onbekend recept ${id}`); });
      if (!wk.checkin || !wk.checkin.length) out.push(`week ${w}: geen check-invragen`);
    });
    for (let w = 1; w <= PUBLISHED; w++) if (!MSG[w]) out.push(`week ${w}: geen openingszin in MSG`);
    if (PUBLISHED >= WEEKS.length) out.push("PUBLISHED te hoog");
    return out;
  });
  expect(problems).toEqual([]);
});

test("geen oefeningcode verdwenen ten opzichte van de live versie", async ({ page }) => {
  // Logs hangen aan de oefeningcode: een code mag nooit verdwijnen.
  let ref = "origin/main";
  try { execSync(`git rev-parse --verify --quiet ${ref}`, { cwd: ROOT, stdio: "ignore" }); } catch (e) { ref = "HEAD"; }
  // EX staat in data/exercises.js, of (oude versies) in index.html. Eén regel per oefening: "  A1:{n:"
  const show = f => { try { return execSync(`git show ${ref}:${f}`, { cwd: ROOT, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch (e) { return ""; } };
  const oldSrc = show("data/exercises.js") || show("index.html");
  const oldBlock = oldSrc.slice(oldSrc.indexOf("const EX = {"), oldSrc.indexOf("const SESS"));
  const oldCodes = [...oldBlock.matchAll(/^\s+([A-Z]\d+[a-z]?):\{n:/gm)].map(m => m[1]);
  expect(oldCodes.length).toBeGreaterThan(20);
  await openApp(page, { date: day.iso });
  const now = await page.evaluate(() => Object.keys(EX));
  expect(oldCodes.filter(k => !now.includes(k))).toEqual([]);
});

test("agendabestand van de vrijgegeven week klopt met het plan", async ({ page }) => {
  // Alleen de laatst vrijgegeven week: oudere weken staan al in Eva's agenda en hoeven niet opnieuw.
  await openApp(page, { date: day.iso });
  const w = await page.evaluate(() => PUBLISHED);
  const listed = await page.evaluate(() => ICSWEEKS);
  expect(listed, `week ${w} staat in ICSWEEKS`).toContain(w);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ics-"));
  execSync(`node tools/make_week_ics.js ${w} "${tmp}"`, { cwd: ROOT });
  const strip = s => s.replace(/^DTSTAMP:.*$/gm, "");
  const made = strip(fs.readFileSync(path.join(tmp, `week-${w}.ics`), "utf8"));
  const have = strip(fs.readFileSync(path.join(ROOT, `week-${w}.ics`), "utf8"));
  fs.rmSync(tmp, { recursive: true, force: true });
  expect(made, `week-${w}.ics wijkt af van WEEKS[${w}]: draai node tools/make_week_ics.js ${w}`).toBe(have);
});

test("offline-cache: alle bestanden in sw.js bestaan, en APPV hoort bij de cache", async ({ page }) => {
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const core = JSON.parse(sw.match(/const CORE = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const f of core) {
    if (f === "./") continue;
    expect(fs.existsSync(path.join(ROOT, f)), `${f} uit CORE bestaat`).toBe(true);
  }
  // Elk lokaal script en stylesheet dat index.html laadt, moet offline beschikbaar zijn
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const local = [...html.matchAll(/<(?:script[^>]+src|link[^>]+href)="([^"]+)"/g)].map(m => m[1])
    .filter(u => !/^https?:/.test(u) && /\.(js|css)$/.test(u));
  for (const u of local) expect(core, `${u} staat in CORE van sw.js`).toContain("./" + u.replace(/^\.\//, "").replace(/\?.*$/, ""));
  const cache = sw.match(/eva-sportplan-v(\d+)/)[1];
  const appv = html.match(/const APPV = "(\d+)"/);
  expect(appv, "APPV staat in index.html (de updatecheck leest hem daar)").not.toBeNull();
  expect(appv[1]).toBe(cache);
  // Losse bestanden hebben ?v=APPV, zodat een update nooit een oude kopie uit de browsercache mengt met nieuwe code
  for (const u of local) expect(u, `${u} heeft ?v=${appv[1]}`).toMatch(new RegExp(`\\?v=${appv[1]}$`));
  // En de pagina laadt elk lokaal bestand zonder 404
  const bad = [];
  page.on("response", r => { if (r.url().startsWith("http://127.0.0.1") && r.status() >= 400) bad.push(r.status() + " " + r.url()); });
  await openApp(page, { date: day.iso });
  expect(bad).toEqual([]);
});

test("lettertypen: uit de app zelf (ook offline), niet van Google", async ({ page }) => {
  const css = fs.readFileSync(path.join(ROOT, "css/app.css"), "utf8");
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  expect(html, "geen Google Fonts meer in index.html").not.toMatch(/fonts\.googleapis/);
  const urls = [...css.matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)].map(m => m[1]);
  expect(urls.length).toBeGreaterThanOrEqual(3);
  for (const u of urls) {
    expect(fs.existsSync(path.join(ROOT, u)), `${u} bestaat`).toBe(true);
    expect(sw, `${u} staat in CORE van sw.js`).toContain("./" + u);
  }
  await openApp(page, { date: "2027-01-05" });
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => [document.fonts.check("400 32px 'Cormorant Garamond'"), document.fonts.check("italic 400 32px 'Cormorant Garamond'"), document.fonts.check("600 16px Inter")]);
  expect(ok).toEqual([true, true, true]);
});

test("renders bij recepten: bestaan, staan in de offline-cache, alleen bij hun eigen recept, met alt-tekst", async ({ page }) => {
  const fs = require("fs"), path = require("path");
  const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  await openApp(page, { date: "2027-01-06" });
  const rimg = await page.evaluate(() => Object.entries(RIMG).map(([id, [f, alt]]) => ({ id, f, alt, ok: !!R[id] })));
  for (const r of rimg) {
    expect(r.ok, `recept ${r.id} bestaat`).toBe(true);
    expect(fs.existsSync(path.join(__dirname, "..", "img", r.f + ".jpg")), r.f).toBe(true);
    expect(sw).toContain(`"./img/${r.f}.jpg"`);
    expect(r.alt.length).toBeGreaterThan(5);
  }
  // recepten zonder render krijgen geen plaatje; namen zonder emoji
  const html = await page.evaluate(() => recCard("shakshuka", false) + "|" + recCard("oats", false));
  expect(html.split("|")[0]).not.toContain("<img");
  expect(html.split("|")[1]).toContain('src="img/havermout.jpg"');
  expect(await page.evaluate(() => recName("shakshuka"))).toBe("Shakshuka met feta");
});

test("rondleiding noemt de knoppen van de logger bij hun echte naam", async ({ page }) => {
  await openApp(page, { date: "2027-01-06" });
  const txt = await page.evaluate(() => TOUR.map(f => f()).join(" "));
  expect(txt).toContain("Tik op Bezet");
  expect(txt).toContain("Tik op Niet goed");
  const fs = require("fs"), path = require("path");
  const lg = fs.readFileSync(path.join(__dirname, "..", "js", "logger.js"), "utf8");
  expect(lg).toContain('">Bezet</button>');
  expect(lg).toContain('">Niet goed</button>');
});
