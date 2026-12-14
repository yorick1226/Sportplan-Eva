// Regressie: data die de vorige (live) versie bewaarde, blijft werken in de nieuwe versie.
// De oude versie komt uit git (standaard origin/main = wat Eva nu draait; anders REGRESS_REF=<ref>),
// wordt uitgepakt in .regress/ en via dezelfde server geladen: zelfde origin, dus dezelfde localStorage.
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { test, expect, findDay, openApp, stored, dismissOverlays, tab, KEY } = require("./helpers");

const ROOT = path.resolve(__dirname, "..");
function resolveRef() {
  const cands = [process.env.REGRESS_REF, "origin/main", "main", "HEAD"].filter(Boolean);
  for (const r of cands) {
    try { execSync(`git rev-parse --verify --quiet ${r}^{commit}`, { cwd: ROOT, stdio: "ignore" }); return r; } catch (e) { /* volgende */ }
  }
  throw new Error("Geen git-ref gevonden voor de regressietest");
}

let day, ref, sha;
test.beforeAll(async ({ browser }) => {
  ref = resolveRef();
  sha = execSync(`git rev-parse --short ${ref}`, { cwd: ROOT }).toString().trim();
  const dir = path.join(ROOT, ".regress", sha);
  if (!fs.existsSync(path.join(dir, "index.html"))) {
    // Eerst in een tijdelijke map uitpakken en dan hernoemen: parallelle workers zien nooit een halve map.
    const tmp = dir + ".tmp-" + process.pid + "-" + Date.now();
    fs.mkdirSync(tmp, { recursive: true });
    execSync(`git archive ${ref} | tar -x -C "${tmp}"`, { cwd: ROOT, shell: "/bin/bash" });
    try { fs.renameSync(tmp, dir); } catch (e) { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  day = await findDay(browser, (d, w) => w === PUBLISHED && d.session && d.session !== "C");
});

test("opgeslagen data van de vorige versie blijft zichtbaar en bruikbaar", async ({ page }) => {
  test.info().annotations.push({ type: "oude versie", description: `${ref} (${sha})` });
  // 1. Oude versie: vul data in via de eigen functies van die versie
  await openApp(page, { date: day.iso });
  await page.goto(`.regress/${sha}/index.html`);
  await page.waitForFunction(() => typeof S === "object" && typeof save === "function");
  const k = day.iso;
  await page.evaluate(({ k, w }) => {
    S.days[k] = true; S.days["2026-11-12"] = true;
    S.habits["h0-" + k] = true;
    S.logs.A1 = [{ key: "2026-11-12", week: 0, date: "Do 12 nov", iso: "2026-11-12", sets: [{ kg: "10", r: "10", ok: true }] }];
    S.ci["0-0"] = "test-antwoord"; S.ci[w + "-core-score"] = 7;
    S.rate.smoothie = { v: 0, n: "lekker" };
    S.runs = { [k]: { km: "4", min: "26" } };
    S.flags = { "2026-11-12": { A1: { pain: true, note: "enkel" } } };
    S.mset = { A1: "stoel 3" };
    S.swap = { "2026-11-13": { t: "fiets", min: "30" } };
    S.extra = { [k]: [{ t: "wandel", min: "40" }] };
    S.rt = { [k + "-rek"]: { id: "rek", at: 1, feel: 1 } };
    S.rtAdj = { rek: 5 };
    S.meas = { [k]: { splitL: "31", splitR: "33" } };
    S.daily[k] = { feel: 1, ready: 70 };
    S.srpe = { [k]: 7 };
    S.pmode = {}; S.newpr = { A1: "2026-11-12" };
    save();
  }, { k, w: day.w });
  const before = await stored(page);

  // 2. Nieuwe versie laden
  await page.goto("index.html");
  await dismissOverlays(page);
  await page.waitForFunction(() => document.getElementById("wtitle").textContent.length > 0);
  const after = await stored(page);
  // Niets van de oude data is kwijt of van vorm veranderd
  for (const f of Object.keys(before)) expect(after[f], `veld ${f}`).toEqual(before[f]);

  // 3. En het is zichtbaar
  await expect(page.locator("#todayDay .check")).toHaveClass(/\bon\b/);
  await expect(page.locator('#habits [data-hk^="h0-"]')).toHaveClass(/\bon\b/);
  await expect(page.locator("#todayDay .xtag")).toContainText("Wandelen");
  await expect(page.locator('#feel button[data-f="1"]')).toHaveClass(/\bon\b/);
  expect(await page.evaluate(() => buildExport())).toContain("readiness 70");
  await tab(page, "training");
  await expect(page.locator("#records")).toContainText("10 kg × 10");
  await expect(page.locator("#trainRt")).toContainText("links 31 cm");
  await page.evaluate(() => { W = 0; renderWeek(); });
  await tab(page, "week");
  await page.locator("#ciDet summary").click();
  await expect(page.locator('#checkin textarea[data-ci="0-0"]')).toHaveValue("test-antwoord");
  await tab(page, "eten");
  await expect(page.locator("#favs")).toContainText(await page.evaluate(() => R.smoothie[0]));
});

test("de opslagsleutel is nog steeds eva-app-v2", async ({ page }) => {
  await openApp(page, { date: day.iso });
  expect(await page.evaluate(() => KEY)).toBe(KEY);
  expect(KEY).toBe("eva-app-v2");
});
