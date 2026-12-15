# ROADMAP: Eva's app visueler, beter en functioneler

Werk de stappen in volgorde af. Per stap: één branch of een paar kleine commits, tests groen, dan pas live.

## Eerst het eerlijke beeld
- **Grootste probleem: alles zit in één bestand van ~300 kB.** Elke wijziging is een zoek-en-vervang in heel lange regels. Daardoor is elke nieuwe functie traag en foutgevoelig. Zonder stap 0 wordt alles wat hierna komt duurder.
- **Er zijn bijna geen tests in de repo.** De controles draaiden los in een tijdelijke map en zijn steeds verloren gegaan. Die moeten in de repo.
- **Geen server, en zo houden.** De app draait gratis op GitHub Pages. Pushmeldingen naar iPhone, Strava- of Oura-koppelingen en inloggen hebben een server nodig. Doe dat pas als het echt de moeite waard is.

---

## Stap 0: fundament (verplicht vóór de rest)

### 0.1 Testsuite in de repo ✅ (dec 2026: `npm test`, ± 35 tests, ± 20 sec)
Map `tests/` met Playwright (Python of Node, kies één), te draaien met één commando (`npm test` of `python3 -m pytest tests`).

Wat de tests moeten afdekken:
- **Rooktest:** elk tabblad (Week, Training, Eten, Gids) laadt zonder fouten in de console, op 390 × 844.
- **Logger:** een krachtdag openen, sets invullen, opslaan, herladen; daarna staan de logs en records er nog.
- **Routinespeler:** start, pauze, volgende, stop met waarschuwing, opslaan van een meting.
- **Toch iets anders en extra training:** toevoegen, herladen, export bevat het.
- **Export:** "Stuur mijn week" bevat alle secties.
- **Regressie:** data van de vorige versie (uit `git show HEAD~1:index.html`) blijft werken. Dat is de huidige `tests_regress.py`.
- **Datumgevoeligheid:** tests zetten de klok vast (`page.clock.install`) en zoeken dagen via `WEEKS`, niet via vaste datums.

Klaar als: één commando draait alles in minder dan 2 minuten en faalt bij een fout.

### 0.2 Opsplitsen zonder build-stap ✅ (dec 2026; gewone scripts in plaats van ES-modules, zie CLAUDE.md)
GitHub Pages kan ES-modules direct laden: geen bundler nodig.

```
index.html            alleen de HTML-structuur + de scripttags (gewone scripts, vaste volgorde)
css/app.css
js/main.js            opstarten, tabs
js/state.js           S, save(), KEY (ongewijzigd!), migraties
js/week.js  js/logger.js  js/routines.js  js/moves.js  js/food.js  js/export.js  js/sync.js
data/exercises.js     EX, SESS, NEED, MW, CUE
data/weeks.js         WEEKS, PUBLISHED, MSG, ICSWEEKS, DAILY_OVERRIDE, TIP_OVERRIDE
data/recipes.js
```

**Gedaan als gewone scripts, niet als ES-modules.** Reden: de code deelt veranderlijke globale variabelen (`W` wordt vanuit drie plekken opnieuw gezet, ook `S`, `RTS`, `LOGCTX`), heeft veel kringverwijzingen (week ↔ logger ↔ routines) en de tests en de regressietest gebruiken `S` en `save()` direct. Met modules had dat een herschrijving gevraagd, met kans op gedragsfouten. Nu is de splitsing puur knippen en plakken: de app is aantoonbaar gelijk (screenshots en agendabestanden identiek). Omzetten naar modules kan later per bestand, als daar een concrete reden voor is.

Aandachtspunten:
- `sw.js`: alle nieuwe bestanden in `CORE`, anders werkt de app offline niet meer.
- `APPV`-controle: leest nu `index.html`. Laat die in `index.html` staan, of verplaats naar `version.json`.
- `tools/make_week_ics.js` leest nu het script uit `index.html`. Laat hem `data/weeks.js` importeren.
- Eén module per commit, na elke commit alle tests draaien.

Klaar als: de app er exact hetzelfde uitziet en werkt, alle tests groen zijn, en Eva's data blijft staan.

### 0.3 Weekplanning als pure data
Elke zondag hoeft dan alleen `data/weeks.js` te veranderen. Optioneel: een klein script `tools/new_week.js N` dat een weekskelet maakt en `PUBLISHED`, `ICSWEEKS` en `sw.js` bijwerkt.

---

## Stap 1: visueler (hoogste plezier voor Eva)

### 1.1 Scherm "Jouw groei" ✅ (dec 2026, `js/growth.js`)
Nieuw tabblad of bovenaan Training. Alles uit data die er al is:
- **Kracht:** per oefening een lijngrafiek van het zwaarste gewicht × herhalingen per week, uit `S.logs`, met "+4 kg sinds start".
- **Lopen:** afstand per week (staafjes) en tempo van de rustige loopjes. Laat zien of ze echt rustig liep.
- **Lenigheid:** spagaat in cm over tijd, uit de metingen in `S.meas` en `S.rt`.
- **Consistentie:** weken op rij met minstens 3 trainingen, en een kalender met gekleurde bolletjes.
- **Geen gewicht, geen kcal.** InBody alleen als spiermassa (zie 2.3).

Klaar als: met de echte data van Eva (export of testdata) laten alle grafieken iets zinnigs zien, ook als er weinig data is.

### 1.2 Weektab vernieuwen ✅ (dec 2026)
- Weekbalk bovenaan (één blokje per training, één kleur zodat het ook zonder kleurzien leesbaar is), ‹ › om van week te wisselen, aftellen naar de 10 km. De kralenketting staat alleen nog op Eten.
- "Vandaag" als grote kaart met één actieknop; "↔ Iets anders" en "＋ Extra" als kleine knoppen eronder; warming-up, oefeningen en cooling-down daaronder ingeklapt.
- Week als compacte lijst: dag, icoon, naam, tijd, vinkje. Tik om te openen.
- Gevoel en Oura op één regel, alleen op trainingsdagen. Herstelvenster compacter.

### 1.3 Mijlpalen
Kleine feestjes met de bestaande confetti: eerste keer 3 sets, nieuw record, 4 weken op rij, eerste 10 km, alle metingen gedaan. Opslaan in een nieuw veld `S.badges`.

---

## Stap 2: functioneler

### 2.1 Lopen slimmer
- **Waarschuwing bij een te snelle rustige loop:** vult ze bij een rustige loop een tempo sneller dan ~5:45 in? Dan een vriendelijke melding met uitleg. Ze loopt al weken te snel.
- **Soort loop zichtbaar:** rustig, interval, fartlek of heuvels, met een korte uitleg per soort. Dat helpt bij variatie.
- **Opbouw naar de 10 km:** langste loop per week zichtbaar.

### 2.2 Variatie per oefening
- Per oefening 1–3 alternatieven in `EX`, bijvoorbeeld `alt:["A1b","A1c"]`: goblet squat, bulgarian split squat, leg press.
- In de logger "Wissel oefening": de log komt onder de nieuwe code, met animatie en uitleg.
- Fase 2 en 3 kunnen dan automatisch een variant kiezen.

### 2.3 InBody en metingen invoeren
- Invoerscherm voor een InBody-uitslag: datum en spiermassa (verplicht). Vetpercentage en gewicht optioneel en standaard verborgen.
- De hermeting (push-ups, plank, zijplank, spagaat, enkeltest) als formulier met vergelijking ten opzichte van de startmeting.

### 2.4 Gewoontes ✅ weg (dec 2026)
Beslissing van Yorick: weg. De knoppen, het weekoverzicht en de sectie in de export zijn eruit. `S.habits` blijft bewaard (nooit velden weghalen).

### 2.5 Dashboard voor Yorick (later)
- Apps Script krijgt een `doGet` die de Sheet als JSON teruggeeft.
- Een aparte pagina `coach.html` (niet gelinkt in Eva's app) toont de week, de trends en de check-in.
- Dan hoeft de check-in niet meer geplakt te worden.

---

## Niet doen (of pas later)
- Geen framework (React en dergelijke) en geen build-stap: geen winst voor een app van deze omvang, wel meer onderhoud.
- Geen pushmeldingen, Strava of Oura via een eigen server zolang de huidige aanpak werkt.
- Niets veranderen aan bestaande opslagvelden of oefeningcodes (zie `CLAUDE.md`).

## Startprompt voor Claude Code
> Lees CLAUDE.md, ONDERHOUD.md en ROADMAP.md. Begin met stap 0.1: zet een Playwright-testsuite in `tests/` die de huidige app afdekt, en draai hem. Daarna stap 0.2, één module per commit, na elke commit alle tests. Push pas naar main als ik akkoord geef.
