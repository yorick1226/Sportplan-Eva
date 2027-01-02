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
Geen build-stap en geen framework. `index.html` bevat de HTML en laadt de code als **gewone scripts** (geen ES-modules) in deze volgorde; ze delen één globale scope, dus `S`, `W`, `save()` enz. zijn overal bereikbaar. De volgorde doet ertoe: een bestand mag bij het laden alleen dingen gebruiken uit bestanden die eerder komen (aanroepen vanuit klikken en functies mogen alles).

| Bestand | Inhoud |
|---|---|
| `css/app.css` | Alle opmaak |
| `js/ui.js` | `ICONS`, `ic`, `$`, `celebrate`, `toast`, `esc`, `fmtSec`, Noir Argent-bouwstenen `bead()` en `knot()` |
| `data/exercises.js` | `EX`, `SESS`, `ALT`, `EQ`, `NEED`, `WUCD`, `SUPER`, `sesList`, `SESSNAME`, videolinks `MW`/`EXTV`, hints `CUE` |
| `data/recipes.js` | `R` |
| `data/weeks.js` | `START` en datumhulpjes, `WEEKS`, `PUBLISHED`, `MSG`, `ICSWEEKS`, `ANCH`, `HABITS`, `TIP_OVERRIDE`, `DAILY_OVERRIDE` |
| `data/blocks.js` | `BLOCKS` en `blockFor(w)`: per week soort (licht/race), RPE, progressie (erbij/vasthouden/geen) en afwijkende herhalingen per oefening. **Leidend voor de logger**; `tests/plan.spec.js` eist dat de kaarttekst in `weeks.js` hiermee klopt |
| `js/state.js` | `KEY`, `S`, `save()` (geeft `true`/`false`, toont `#saveErr` bij een fout), `cleanState` (getalvelden alleen cijfers), `W`, `TODAY`, `dayDates`. Onleesbare opslag wordt eerst bewaard als `eva-app-v2-kapot-<tijd>` |
| `js/sync.js` | Sheet-sync (`SHEET`, `LIVE_HOST`, `shareOn`, `enqueue`, `flush`, `sync*`), `renderShare` |
| `js/week.js` | Weektab: `renderWeek`, vandaag-kaart, weeklijst, weekbalk met ‹ › (`renderWeekNav`, `updateProg`), gevoel/Oura, check-in, kralenketting voor Eten (`renderRosary("fsel")`), toch iets anders (`SWAPS`, `effDay`), extra (`XTRA`) |
| `js/routines.js` | `ROUT`, routinespeler (`openRoutine`, `rtUpdate`, ...) |
| `js/logger.js` | Logger met twee weergaven (`S.lview`: "lijst" of "een" = één set groot, `lvRender`), "Zelfde als vorige keer" (`sameAsLast`), rusttimer, records, logboek. De grote weergave schrijft via dezelfde velden en ✓-knoppen als de lijst |
| `js/growth.js` | Tab Groei (id `tab-training`): `renderGrowth`, kalender (kralen met letter), "Hoe je week voelde" (alleen Eva's eigen check-in-cijfer `S.ci[w+'-core-score']`, geen duiding), km per week, rustig tempo (`EASY_PACE` 5:45), spagaat |
| `js/moves.js` | `MOVES` en de animatie-engine, hints, `openMove` |
| `js/player.js`, `data/media.js`, `data/library.js`, `js/library.js` | Nieuwe video's (Blender, map `media/`) en Oefeningenbibliotheek in Gids, live sinds 2 jan 2027. `openMove(k)` toont de video uit `KAART`/`MEDIA` als die er is, anders de lijnfiguur. Data gemaakt uit het prototype (niet met de hand bewerken). Media staan niet in `CORE` (te groot, video gebruikt deelverzoeken). Label "een trainer controleert de techniek nog" blijft tot Yorick de video's heeft beoordeeld |
| `js/pages.js` | Vaste inhoud Training en Gids (draait bij het laden) |
| `js/food.js` | Eten-tab en idee voor vandaag. `recName(id)` = receptnaam zonder emoji; `RIMG` = render per recept (bestanden in `img/`, ook in `CORE`). Alleen een render koppelen als hij echt dat recept laat zien |
| `js/export.js` | `buildExport` en de knop "Stuur mijn week" |
| `js/backup.js` | Herstellen met controle (`checkRestore`: schema, geen HTML, geen onbekende oefeningen), voorbeeld, samenvoegen, 7 dagen ongedaan maken (`eva-app-v2-herstel`); eigen kopie als `.json` (`saveCopy`, knoppen `[data-copy]`) |
| `js/main.js` | Tabs, rondleiding, weekopening, opstarten |
| `js/boot.js` | Service worker, `navigator.storage.persist()`, versiecheck, zoomblokkering (stond eerst inline) |

- **Content-Security-Policy** (meta in `index.html`): `script-src 'self'`. Dus **geen inline scripts en geen inline event-handlers** (`onclick="…"`); gebruik `addEventListener` in een `.js`-bestand. `APPV` staat als niet-uitvoerbare tekst in `<script type="text/plain" id="appv">const APPV = "NN";</script>`: oudere versies lezen hem daar voor de updatecheck, `js/boot.js` leest hem uit dat blok. Niet weghalen.
- **Invoer is onbetrouwbaar** (een back-up kan van buiten komen): vrije tekst van Eva altijd via `esc()` in HTML, eigen namen via `noTags()`. Herstellen alleen via `checkRestore`. `tests/security.spec.js` zet HTML in alle velden en eist dat er nergens code draait.
- Elk lokaal script en stylesheet heeft `?v=APPV`, zodat de browsercache nooit oude en nieuwe bestanden mengt. Ophogen met `node tools/bump_version.js` (doet `APPV`, alle `?v=` en `CACHE` in `sw.js` tegelijk).
- `fonts/`: Cormorant Garamond (koppen, grote cijfers; Eva koos "klassiek en zacht", dec 2026) en Inter (de rest), zelf meegeleverd (OFL-licentie erbij) zodat ze offline werken. Geen Google Fonts meer. Kleuren en lettertypen staan als variabelen in `:root` van `css/app.css` (`--disp`, `--sans`, `--pt`, `--gr` …).
- **Eva's voorkeuren (vragenlijst 22 dec 2026), leidend voor het ontwerp:** zilver subtiel; **geen kralen als vinkje** (gewone vinkjes); kruis/ruit heel subtiel; letter klassiek (Cormorant Garamond); logger standaard als lijst; Groei in de volgorde sterker, lopen, lenigheid, berichten van Yorick; InBody alleen als ze erom vraagt; **geen eigen foto's**; herinneringen 's ochtends op trainingsdagen. Recepten en Groei gebruikt ze nu bijna nooit, maar ze wil het proberen.
- Redesign Noir Argent wordt scherm voor scherm gebouwd (stap 0 fundament, 1 logger, 2 Vandaag/Week, 3 Groei, 4 Eten, 5 afwerking). In de raceweek (11–17 jan 2027) gaat er niets nieuws live.
- `sw.js`: service worker, eerst netwerk, cache `eva-sportplan-vNN`. **Elk nieuw bestand moet in `CORE`**, anders werkt de app offline niet (de test controleert dat).
- `tools/make_week_ics.js N`: maakt `week-N.ics` (agenda) uit `data/weeks.js` + `data/exercises.js`.
- `tools/sheet-script.gs`: Google Apps Script dat data in Yoricks Google Sheet zet (POST, no-cors).
- `tests/`: Playwright-testsuite (Node). Eén keer `npm install`, daarna `npm test` (± 20 sec). `tests/regress.spec.js` laadt de live versie (`origin/main`, of `REGRESS_REF=<ref>`) uit git, vult daar data in en controleert dat de nieuwe versie die data nog toont.

### Belangrijke constanten en structuren
- `KEY = "eva-app-v2"`: localStorage-sleutel. Nooit hernoemen of leegmaken. Staat `S` wordt hierin bewaard (`save()`).
- `const APPV = "NN"` (in `index.html`, in het `text/plain`-blok): versienummer; de app herlaadt zichzelf als de live-versie nieuwer is. Bij elke release `node tools/bump_version.js`.
- `START`: maandag van week 1 (16 nov 2026). `WEEKS[n]`: per week `days` (7× `D(naam, sub, type, icon, sessie, opts)`), `checkin`, `food`.
  - `opts.time` = tijd voor de agenda, `opts.note` = tip op de dagkaart, `opts.only` = eigen lijst oefeningen.
- `PUBLISHED`: hoogste week die Eva mag zien. `MSG[n]`: openingszin van de week. `ICSWEEKS`: weken met agendabestand.
- `TIP_OVERRIDE` en `DAILY_OVERRIDE`: Yoricks eigen tip voor een datum (verschijnt als enige tip bovenaan Week; TIP_OVERRIDE gaat voor). Geen automatische dagberichten of liefdesschermen meer (op verzoek weggehaald, dec 2026).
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
   - `node tools/bump_version.js` (de test controleert dat `APPV`, `?v=` en `sw.js` gelijk zijn).
4. Test via een lokale server (`python3 -m http.server 8765`), niet via `file://`: dan blijft localStorage bewaard bij herladen.
5. Tests met een vaste datum: `openApp(page, {date})` uit `tests/helpers.js` zet de klok vast en zaait een staat met `opened` voor alle weken (anders blokkeert het openingsscherm de klikken). Zoek dagen met `findDay(browser, d => ...)`, nooit met vaste datums.
6. Bij een wijziging die Eva ziet: vertel Yorick wat er veranderd is, in gewone taal.

## Bekende valkuilen
- Lange regels: veel code staat op één regel. Gebruik gerichte vervangingen, niet handmatig hele regels overtypen.
- Een nieuw `.js`-bestand: scripttag met `?v=APPV` in `index.html` op de juiste plek in de volgorde, en het pad in `CORE` van `sw.js`.
- Python-strings met `'s ochtends` breken een `'...'`-string: gebruik `’s` of een heredoc-bestand.
- Tests die vaste datums of de oude indeling van een week gebruiken, gaan stuk als de week verandert. Zoek data op via `WEEKS[w].days.findIndex(...)`.
- Het liefdes-overlay (`#love`) en het weekopeningsscherm kunnen klikken onderscheppen in tests.
