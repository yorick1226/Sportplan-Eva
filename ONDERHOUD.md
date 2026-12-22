# Onderhoud Eva's sportplan: regels bij elke update

Eva's gegevens (vinkjes, logs, records, check-in, beoordelingen) staan in `localStorage` op haar telefoon. Een update vervangt de bestanden van de app (`index.html`, `css/`, `js/`, `data/`). Deze regels zorgen dat haar gegevens blijven werken.

## Nooit doen
- De opslagsleutel `eva-app-v2` hernoemen of leegmaken.
- Een bestaande oefeningcode (A1–A7, B1–B7, C1–C9) hernoemen, verwijderen of hergebruiken voor een andere oefening. Een nieuwe oefening krijgt een nieuwe code (bv. A8).
- Check-invragen van een week aanpassen die al begonnen is. Alleen toekomstige weken aanpassen.
- Bestaande velden in de opgeslagen data (`days`, `habits`, `logs`, `rate`, `ci`, `food`, `runs`, `flags`, `mset`, `shop`, `wu`, `opened`, `newpr`, `fuel`, `onboarded`, `first`, `whenHide`, `daily`) hernoemen of van vorm veranderen.

## Veilig
- Dagen binnen een week verschuiven: vinkjes hangen aan de datum.
- Nieuwe velden toevoegen, met een standaardwaarde als ze ontbreken.
- Nieuwe week vrijgeven (alles in `data/weeks.js`): `PUBLISHED` ophogen, `WEEKS[n]` invullen, persoonlijke zin in `MSG[n]`.
- Bij een nieuwe versie: `node tools/bump_version.js` (APPV, `?v=` en het cachenummer in `sw.js`).
- Tip van de dag: eigen zin van Yorick voor een datum in `TIP_OVERRIDE` of `DAILY_OVERRIDE` (`data/weeks.js`) (bv. `"2026-11-16": "..."`). Nooit over uiterlijk.
- **Weekinstellingen in `data/blocks.js`** (niet in `weeks.js`): is een week licht, een raceweek of anders dan de standaard per fase? Zet dan `BLOCKS[n] = {soort, rpe, progressie, perOef}`. De logger toont dan de RPE en het advies van de planning. Staat er in de kaarttekst "RPE x" of "N × a–b", dan moet dat kloppen met `BLOCKS` (`npm test` controleert het). Nooit een kaarttekst aanpassen om de test groen te krijgen: klopt het niet, vraag Yorick wat de bedoeling is.
- **Knoplabels in weeknotities**: gebruik de namen zoals ze nu in de app staan: "+ Extra", "Iets anders", "Les in een studio" (niet meer "➕ Extra" of "🏢 Les").
- Agenda per week: tijden in `opts.time` (bv. "07:30") op basis van de beschikbaarheid uit de check-in, dan `node tools/make_week_ics.js N` en N toevoegen aan `ICSWEEKS`.

## Controle voor elke push
1. `npm test` (eenmalig eerst `npm install`). Dit controleert onder meer dat een opgeslagen staat van de live versie in de nieuwe versie zichtbaar blijft (vinkjes, logboek, records, check-in-antwoorden), dat er geen JS-fouten zijn en dat de export compleet is.
2. Telefoon-screenshot van Week, Groei, Eten en Gids als er iets zichtbaars verandert.
