/* Eva's sportplan · BLOCKS: soort week, RPE en progressie per week (verbeterprogramma A-4, akkoord Yorick 22 dec 2026).
   Doel: de logger zegt nooit iets anders dan de goedgekeurde planning (kaarttekst in data/weeks.js).
   Alleen weken die hier staan wijken af van de standaard per fase (PH: RPE 6–7 in fase 1, anders 7–8, advies "erbij").
   - soort:      "vol" | "licht" | "meten" | "race" (informatief, voor latere stappen)
   - rpe:        tekst zoals op de kaart, bv. "6" of "6–7"
   - progressie: "erbij" (+1 herhaling of +1–2 kg) | "vasthouden" (zelfde gewicht, geen advies om zwaarder te gaan) | "geen"
   - perOef:     per oefening afwijkende herhalingen, zoals de kaart ze noemt
   Apart bestand (niet in weeks.js) zodat het wekelijks bijwerken van weeks.js hier niet mee botst.
   tests/plan.spec.js controleert dat kaarttekst en logger hier gelijk mee zijn. */
const BLOCKS = {
  7: { soort: "vol", progressie: "erbij",                                           // kaart (Yorick 27 dec): "3 × 8–12", weer volle bak, zondag een stapje zwaarder
       perOef: { A5: { sets: 3, reps: "8–12" }, B3: { sets: 3, reps: "8–12" } } },                              // A5 en B3 volgen de kaart (3 sets); akkoord Yorick 1 jan
  8: { soort: "meten", rpe: "8", progressie: "erbij",                             // kaart Kracht A: "3 × 8–12 (lat pulldown 4 × 10–12), RPE 8" (akkoord Yorick 22 dec)
       perOef: { B3: { sets: 3, reps: "8–12" } } },                                               // kaart Kracht B (Yorick 27 dec): "3 × 8–12, RPE 8"; akkoord Yorick 1 jan
  9: { soort: "race", rpe: "6–7", progressie: "vasthouden",                         // kaart: "2 × 8–10, RPE 6–7" (raceweek)
       perOef: { A1: { reps: "8–10" }, A2: { reps: "8–10" } } },
};
function blockFor(w){ return BLOCKS[w] || null; }
