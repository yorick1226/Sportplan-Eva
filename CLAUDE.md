# CLAUDE.md: Eva's sportplan-app

Lees dit eerst bij elke sessie. Werk in het Nederlands. Wees kritisch: noem eerst wat zwak of riskant is.

## Wat dit is
Een PWA (app op het beginscherm) met een 12-weeks sport-, voedings- en leefstijlplan voor Eva. Yorick beheert het. Live: https://yorick1226.github.io/Sportplan-Eva/ (GitHub Pages, branch `main`, elke push gaat direct live).

- Gebruiker: Eva, beginner in de sportschool (TrainMore), loopt graag hard (doel: 10 km op 17 jan 2027), doet pilates.
- Elke zondag vult ze een check-in in en stuurt die als tekst naar Yorick. Daarmee wordt de volgende week gepland (zie `ONDERHOUD.md`).

## Harde inhoudsregels (nooit breken)
- Nooit de woorden "dik" of "steviger". Geen kcal, geen calorieën tellen, geen wegen. Bij de InBody: focus op spiermassa; gewicht alleen als ze het zelf wil zien.
- Complimenten alleen over haar, niet over haar lichaam: haar, ogen, lach, stijl, creativiteit, lief zijn.
- Eva is allergisch voor walnoot. Andere noten mogen. Nooit walnoot in recepten.
- Teksten in het Nederlands, warm, kort, voor een beginner.
- Geen advertenties of YouTube-links: externe video's alleen van geverifieerde, reclamevrije bronnen (MuscleWiki, Hinge Health, Physitrack heeft een limiet van 5 per maand).

## Architectuur (nu)
- Alles in één bestand: `index.html` (~300 kB: CSS, HTML en één groot `<script>`). Secties in het script, gemarkeerd met `/* ===== ... ===== */`: OEFENINGEN, RECEPTEN, WEEKS, STATE, WEEK TAB, TOCH IETS ANDERS GEDAAN, REKKEN & MOBILITEIT, LOGGER, BEWEGING (animaties), GIDS, ETEN, IDEE VOOR VANDAAG, EXPORT, TABS.
- `sw.js`: service worker, eerst netwerk, cache `eva-sportplan-vNN`.
- `tools/make_week_ics.js N`: maakt `week-N.ics` (agenda) uit `WEEKS[N]`.
- `tools/sheet-script.gs`: Google Apps Script dat data in Yoricks Google Sheet zet (POST, no-cors).
- `tests/`: Playwright-testsuite (Node). Eén keer `npm install`, daarna `npm test` (± 20 sec). `tests/regress.spec.js` laadt de live versie (`origin/main`, of `REGRESS_REF=<ref>`) uit git, vult daar data in en controleert dat de nieuwe versie die data nog toont.

### Belangrijke constanten en structuren
- `KEY = "eva-app-v2"`: localStorage-sleutel. Nooit hernoemen of leegmaken. Staat `S` wordt hierin bewaard (`save()`).
- `const APPV = "NN"`: versienummer; de app herlaadt zichzelf als de live-versie nieuwer is. Bij elke release `APPV` én `CACHE` in `sw.js` ophogen.
- `START`: maandag van week 1 (16 nov 2026). `WEEKS[n]`: per week `days` (7× `D(naam, sub, type, icon, sessie, opts)`), `checkin`, `food`.
  - `opts.time` = tijd voor de agenda, `opts.note` = tip op de dagkaart, `opts.only` = eigen lijst oefeningen.
- `PUBLISHED`: hoogste week die Eva mag zien. `MSG[n]`: openingszin van de week. `ICSWEEKS`: weken met agendabestand.
- `DAILY_OVERRIDE` en `TIP_OVERRIDE`: eigen dagbericht en ochtendtip per datum.
- `EX`: oefeningen. Codes A1–A7, B1–B7(b) (kracht), C1–C9 (oude pilates), P1–P9 (pilates thuis A), Q1–Q8 (thuis B). Een bestaande code nooit hergebruiken voor een andere oefening, want logs hangen eraan.
- `SESS`: sessies (`A`, `B`, `K`, `C`, `CB`). `sesList(d, w)`: pilates thuis A in even weken, B in oneven weken vanaf week 5.
- `MOVES`: eigen geanimeerde lijnfiguren (SVG). Engine: `mvSolve`, `mvSVG`, `mvAt`, `mvPlay`, `mvBox`, props in `PR`, gloed "voel je/werkt" in `feel`, tweede camerahoek in `v2`.
- `ROUT.rek` / `ROUT.mob`: begeleide rek- en mobiliteitsroutines met timer (`openRoutine`, `rtUpdate`).
- Sync: `shareOn()` en `enqueue()` sturen data naar de Sheet, maar alleen op de live host (`LIVE_HOST`). Lokaal testen stuurt dus niets naar Eva's echte Sheet. Houd dat zo.

### Velden in `S` (alleen toevoegen, nooit hernoemen of van vorm veranderen)
`days, habits, logs, rate, ci, food, runs, flags, mset, shop, wu, opened, newpr, fuel, onboarded, first, whenHide, daily, swap, extra, rt, rtAdj, meas, idea, cueOff, dayDoneSeen, srpe, pmode, outbox, lastSync, loveSeen` (en meer, zoek met `grep -o "S\.[a-zA-Z]*"`).

## Werkwijze
1. Lees `ONDERHOUD.md` en `ROADMAP.md`.
2. Kleine, losse commits. Nooit forceren of geschiedenis herschrijven op `main`.
3. Voor elke push:
   - `npm test` moet helemaal groen zijn. Dat dekt: syntax en JS-fouten op elk tabblad (390 × 844), logger, routines, toch-iets-anders en extra training, export, regressie met de live versie, inhoudsregels (geen 'dik', kcal of walnoot), het agendabestand van de vrijgegeven week en de offline-cache;
   - `APPV` en `sw.js` ophogen (de test controleert dat ze gelijk zijn).
4. Test via een lokale server (`python3 -m http.server 8765`), niet via `file://`: dan blijft localStorage bewaard bij herladen.
5. Tests met een vaste datum: `openApp(page, {date})` uit `tests/helpers.js` zet de klok vast en zaait een staat met `opened` voor alle weken (anders blokkeert het openingsscherm de klikken). Zoek dagen met `findDay(browser, d => ...)`, nooit met vaste datums.
6. Bij een wijziging die Eva ziet: vertel Yorick wat er veranderd is, in gewone taal.

## Bekende valkuilen
- Lange regels: veel code staat op één regel. Gebruik gerichte vervangingen, niet handmatig hele regels overtypen.
- Python-strings met `'s ochtends` breken een `'...'`-string: gebruik `’s` of een heredoc-bestand.
- Tests die vaste datums of de oude indeling van een week gebruiken, gaan stuk als de week verandert. Zoek data op via `WEEKS[w].days.findIndex(...)`.
- Het liefdes-overlay (`#love`) en het weekopeningsscherm kunnen klikken onderscheppen in tests.
