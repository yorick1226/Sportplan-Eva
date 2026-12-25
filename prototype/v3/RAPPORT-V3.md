# Eva · Training & beweging V3: definitieve ontwikkelronde

*Voor Yorick. Prototype en rapport. Eva's app, schema, logger, synchronisatie en repository zijn **niet** gewijzigd. Alle data in het prototype zijn fictief.*

## Eerst wat zwak of riskant is

1. **Geen video is professioneel gevalideerd.** Ik heb begin- en eindhouding van alle 26 renders bekeken en zichtbare fouten verbeterd. Hoeken en apparaatmaten heb ik zelf gekozen. Het model kan de schouderbladen niet los bewegen, en dat is juist belangrijk bij roeien, pulldown en chest press. Tot een vakpersoon ze heeft bekeken, staat er 'Techniek nog te controleren'.
2. **De audit gaat over het plan, niet over wat Eva echt deed.** Haar logs staan in haar app en Sheet. Die heb ik bewust niet gebruikt. 'Bewezen progressie' kan ik dus niet beoordelen.
3. **De apparaten zijn generieke schetsen.** Een machine bij TrainMore kan er anders uitzien en anders worden ingesteld. Dat weet ik niet.
4. **Hoeveel tijd Eva per sessie heeft, weet ik niet.** Of de voorgestelde aanvullingen passen, beslissen jij en Eva.
5. De bronnen heb ik deels alleen via samenvattingen gelezen. Dat staat er per bron bij.

## 1. Audit van de spiergroepverdeling

Bron: `data/weeks.js`, `data/exercises.js` en `data/blocks.js` (branch v72). Een directe doelspier telt als 1 set, een indirecte als ½ (fractionele telling, Pelland e.a.). Warming-up en pilates tellen niet mee. In fase 1 schrijft het schema '2–3 sets' voor, vandaar de bandbreedte. Week 0 (kennismaking) en de 'Sportles met Charel' (week 5) heb ik niet geteld, omdat ik niet weet wat daar gedaan is.

| Spiergroep | wk1 | wk2 | wk3 | wk4 | wk5 | wk6 | wk7 | wk8 | wk9 | wk10 | wk11 | wk12 | direct wk 8 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Billen (groot) | 9–12.5 | 9–12.5 | 9–12.5 | 9–12.5 | 12 | 0 | 9 | 13.5 | 6 | 16.5 | 16.5 | 16.5 | 12 |
| Heup-zijkant (abductoren) | 4 | 4 | 4 | 4 | 6 | 0 | 4 | 6 | 2 | 6 | 6 | 6 | 3 |
| Binnenkant been (adductoren) | 4–5.5 | 4–5.5 | 4–5.5 | 4–5.5 | 4.5 | 0 | 4 | 6 | 3 | 7 | 7 | 7 | alleen indirect |
| Quadriceps | 7–9.5 | 7–9.5 | 7–9.5 | 7–9.5 | 7.5 | 0 | 7 | 10.5 | 4 | 12 | 12 | 12 | 9 |
| Hamstrings | 5–6.5 | 5–6.5 | 5–6.5 | 5–6.5 | 7.5 | 0 | 5 | 7.5 | 2 | 9 | 9 | 9 | 6 |
| Kuiten | 2 | 2 | 2 | 2 | 3 | 0 | 2 | 3 | 2 | 3 | 3 | 3 | 3 |
| Rug: breed (lats) | 3–4.5 | 3–4.5 | 3–4.5 | 3–4.5 | 0 | 0 | 3 | 6 | 3 | 6 | 6 | 6 | 4 |
| Rug: midden | 3–4.5 | 3–4.5 | 3–4.5 | 3–4.5 | 0 | 0 | 3 | 6 | 3 | 6 | 6 | 6 | 4 |
| Onderrug | 2–3 | 2–3 | 2–3 | 2–3 | 3 | 0 | 2 | 3 | 2 | 4 | 4 | 4 | alleen indirect |
| Borst | 2–3 | 2–3 | 2–3 | 2–3 | 0 | 0 | 2 | 3 | 2 | 3 | 3 | 3 | 3 |
| Schouder voor | 3–4.5 | 3–4.5 | 3–4.5 | 3–4.5 | 0 | 0 | 3 | 4.5 | 3 | 4.5 | 4.5 | 4.5 | 3 |
| Schouder zij | 1–1.5 | 1–1.5 | 1–1.5 | 1–1.5 | 0 | 0 | 1 | 1.5 | 1 | 1.5 | 1.5 | 1.5 | alleen indirect |
| Schouder achter | 1–1.5 | 1–1.5 | 1–1.5 | 1–1.5 | 0 | 0 | 1 | 2 | 1 | 2 | 2 | 2 | alleen indirect |
| Biceps | 2–3 | 2–3 | 2–3 | 2–3 | 0 | 0 | 2 | 4 | 2 | 4 | 4 | 4 | alleen indirect |
| Triceps | 2–3 | 2–3 | 2–3 | 2–3 | 0 | 0 | 2 | 3 | 2 | 3 | 3 | 3 | alleen indirect |
| Romp (core) | 7–7.5 | 7–7.5 | 7–7.5 | 7–7.5 | 10.5 | 0 | 7 | 10.5 | 7 | 11 | 11 | 11 | 9 |

Sessies per week: wk1: 2 kracht/3 lopen/1 pilates, wk2: 2 kracht/2 lopen/1 pilates, wk3: 2 kracht/3 lopen/1 pilates, wk4: 2 kracht/3 lopen/1 pilates, wk5: 1 kracht/2 lopen/2 pilates, wk6: 0 kracht/3 lopen/2 pilates, wk7: 2 kracht/2 lopen/1 pilates, wk8: 2 kracht/2 lopen/1 pilates, wk9: 2 kracht/2 lopen/1 pilates, wk10: 2 kracht/2 lopen/1 pilates, wk11: 2 kracht/2 lopen/1 pilates, wk12: 2 kracht/2 lopen/1 pilates. Week 9 is de raceweek, week 10–12 zijn nog concept.

**Bevindingen**

- **Onderlichaam ruim, bovenlichaam dun.** Billen krijgen 9–16,5 sets per week. Borst krijgt 2–3 sets, zijkant en achterkant schouder 1–2, en die zijn alleen indirect. Biceps, triceps, onderrug en adductoren krijgen alleen indirecte sets.
- **Frequentie:** de grote beenspieren komen 2× per week aan bod (A en B). Borst (A4), schouder voor (B4), lats (A5) en middenrug (B3) krijgen elk 1× per week een directe prikkel.
- **Duwen : trekken** is in fase 2 ongeveer 6 : 8 directe sets. Iets meer trekken is gangbaar en geen probleem.
- **Tweezijdig : eenzijdig:** 10 tweezijdige oefeningen tegenover 2 eenzijdige (A3, en A7 vanaf week 5). A6 doe je per kant. Voor een loper zijn er weinig eenbenige krachtoefeningen.
- **Kuiten:** alleen A7, met gestrekte knie. Een variant met gebogen knie (soleus) ontbreekt, terwijl de kuitspieren bij lopen veel van de verticale steun leveren (Dorn e.a. 2012).
- **Week 5–7:** 3 weken achter elkaar weinig of geen bovenlichaam (week 5 alleen benen en core, week 6 geen kracht, week 7 een lichte week).
- **Samenhang met lopen:** 2–3 loopdagen per week. In week 8 komt Kracht A (squat, RDL, split squat) op maandag, na de lange loop op zondag. Dat is een praktisch aandachtspunt; ik ken geen harde regel die het verbiedt.
- **Totale belasting:** in fase 1 RPE 6–7 met 2–3 sets, in fase 2 RPE 7–8 met 3–4 sets. Week 7 en 9 zijn licht. Voor een beginner die ook loopt, lijkt dat mij een redelijke opbouw. Of het in de praktijk werkt, blijkt uit haar check-ins en logs.

**Frequentie en volume voor Eva: bewijs en coachkeuze apart**

*Bewijs*
- Meer sets leveren steeds minder extra op, en voor kracht vlakt dat sneller af dan voor spiergroei (Pelland e.a. 2026; ik heb samenvattingen en de preprint gelezen).
- Bij gelijk volume maakt 1× of 2× per week weinig verschil voor spiergroei (Schoenfeld, Grgic & Krieger 2019).
- ACSM 2026, volgens de samenvatting die ik las: alle grote spiergroepen minstens 2× per week, 2–3 sets per oefening, voor spiergroei ± 10 sets per spiergroep per week, en trainen tot falen is niet nodig.
- Lopen remt spiergroei en maximale kracht meestal niet; explosieve kracht mogelijk wel, vooral in dezelfde sessie (Schumann e.a. 2022). 2–3 krachtsessies per week verbeterden bij lopers vaak de loopeconomie (Blagrove e.a. 2018).

*Coachkeuze (voorstel, geen bewijs)*
- Grote beenspieren ± 6–12 sets per week naast het lopen. Bovenlichaam naar ± 6–10 sets per week en 2× per week, bijvoorbeeld zo: lateral raise en face pull in Kracht B, en een tweede duwbeweging in A. Dat kost ongeveer 8–10 minuten per sessie.
- Kuitheffen met gebogen knie toevoegen, en een step-up of eenbenige RDL als volgende eenbenige oefening.
- Zware beenkracht niet direct na de lange loop en niet op de dag voor een interval.

## 2. Ontbrekende oefeningen

40 oefeningen. Elke oefening heeft een functie en een rol: **vervanger** (als het apparaat bezet is), **variant** (makkelijker of moeilijker) of **aanvulling** (vult een gat uit de audit). Prioriteit 1 komt eerst. Doseringen bepaalt Yorick.

| Groep | Oefening | Rol | Prio | Functie |
|---|---|---|---|---|
| Billen en heupen | Bulgaarse split squat (Bulgarian split squat) | variant bij A3 | 1 | Moeilijkere stap na A3: meer eenbenige kracht voor het lopen. |
| Billen en heupen | Step-up op een bank (Step-up) | aanvulling bij A3 | 1 | Eenbenige afzet zoals bij het lopen. Ook een vervanger als A3 druk is. |
| Billen en heupen | Reverse lunge (Reverse lunge) | variant bij A3 | 2 | Stap naar achteren is vriendelijker voor de knie dan naar voren; traint balans. |
| Billen en heupen | Hip thrust met stang of halter (Barbell hip thrust) | vervanger bij B1 | 1 | Als de hip thrust-machine bezet is. |
| Billen en heupen | Glute bridge op 1 been (Single-leg glute bridge) | variant bij B1 | 2 | Staat al in pilates (C5/Q6); thuis- en reisversie van B1. |
| Billen en heupen | Kabel-kickback (Cable glute kickback) | aanvulling | 3 | Optioneel extra voor billen; lage prioriteit want volume billen is al hoog. |
| Quadriceps | Leg extension (Leg extension) | aanvulling | 2 | Geïsoleerd voor de bovenbenen; kan de knie helpen voorbereiden op bergaf lopen. Optioneel. |
| Quadriceps | Box squat (Box squat) | variant bij A1 | 2 | Makkelijkere stap van A1 (staat al als 'makkelijker'). |
| Quadriceps | Hack squat of pendulum squat (Hack squat) | vervanger bij B2 | 3 | Als leg press bezet is en de sportschool hem heeft. |
| Hamstrings | Liggende leg curl (Lying leg curl) | vervanger bij B5 | 1 | Gelijkwaardige vervanger voor B5 (zelfde knietaak). |
| Hamstrings | Eenbenige Roemeense deadlift (Single-leg RDL) | variant bij A2 | 1 | Moeilijkere stap van A2; hamstring + balans, zeer passend bij lopen. |
| Hamstrings | Hamstring-slide op de mat (Hamstring slider curl) | aanvulling bij B5 | 3 | Thuis/reis-versie van een kniebuiging. |
| Kuiten en onderbenen | Kuitheffen zittend (gebogen knie) (Seated calf raise) | aanvulling | 1 | Met gebogen knie werkt vooral de soleus, en die draagt bij het lopen veel (Dorn e.a. 2012). A7 is altijd met gestrekte knie. |
| Kuiten en onderbenen | Kuitheffen op 2 benen (Double-leg calf raise) | variant bij A7 | 1 | Fase 1 van A7 (video A7_2 gemaakt). |
| Kuiten en onderbenen | Tibialis raise (Tibialis raise) | aanvulling | 3 | Voorkant onderbeen; vaak gebruikt door lopers. Er is weinig bewijs, dus lage prioriteit. |
| Binnen- en buitenkant bovenbenen | Adductor-machine (Hip adduction machine) | aanvulling | 2 | De binnenkant krijgt nu alleen indirecte sets; de tegenhanger van B6. |
| Binnen- en buitenkant bovenbenen | Copenhagen plank (korte hefboom) (Short-lever Copenhagen plank) | aanvulling | 2 | Binnenkant been + romp, beginnersversie met knie op de bank. |
| Binnen- en buitenkant bovenbenen | Zijwaarts lopen met band (Lateral band walk) | vervanger bij B6 | 1 | Vervanger voor B6; ook thuis en op reis. |
| Rug | Roeien met 1 halter (One-arm dumbbell row) | vervanger bij B3 | 1 | Vervanger voor B3 (zelfde horizontale trekbeweging). |
| Rug | Pulldown met kabel, geknield (Half-kneeling cable pulldown) | vervanger bij A5 | 1 | Vervanger voor A5 (zelfde verticale trekbeweging). |
| Rug | Assisted pull-up (Assisted pull-up) | variant bij A5 | 3 | Langetermijndoel voor verticaal trekken; alleen als Eva dat zelf wil. |
| Rug | Chest-supported row (Chest-supported row) | variant bij B3 | 2 | Roeien zonder dat de onderrug moet meewerken. |
| Borst | Bankdrukken met halters (Dumbbell bench press) | vervanger bij A4 | 1 | Vervanger voor A4; vrije variant als volgende stap. |
| Borst | Schuin bankdrukken met halters (Incline dumbbell press) | aanvulling | 2 | Tweede duwbeweging, zodat borst en schouders 2× per week een directe prikkel krijgen. |
| Borst | Push-up op bank / op tenen (Incline / full push-up) | variant bij A4 | 1 | Niveaus van P3 (video's PU_BANK en PU_TEEN gemaakt). |
| Schouders | Lateral raise met halters (Dumbbell lateral raise) | aanvulling | 1 | Zijkant schouder krijgt nu alleen 1–1,5 indirecte set per week. |
| Schouders | Face pull aan de kabel (Cable face pull) | aanvulling | 1 | Achterkant schouder en bovenrug; tegenwicht voor duwen; houding. |
| Schouders | Reverse fly (machine of halters) (Reverse fly) | vervanger | 2 | Alternatief voor face pull als de kabel bezet is. |
| Schouders | Shoulder press-machine (Machine shoulder press) | vervanger bij B4 | 1 | Vervanger voor B4. |
| Biceps en triceps | Biceps curl met halters (Dumbbell biceps curl) | aanvulling | 3 | Armen krijgen alleen indirecte sets; optioneel, alleen als er tijd is. Staat al in pilates-armenserie Q8. |
| Biceps en triceps | Triceps pushdown aan de kabel (Cable triceps pushdown) | aanvulling | 3 | Idem; optioneel. |
| Core en rompstabiliteit | Zijplank op de knieën (Kneeling side plank) | variant bij B7b | 1 | Beginnersniveau van de zijplank (de app noemt het, er is nog geen video). |
| Core en rompstabiliteit | Bird dog (Bird dog) | vervanger bij B7 | 2 | Staat al in de app (C8); thuisversie van rompstabiliteit. |
| Core en rompstabiliteit | Suitcase carry (Suitcase carry) | aanvulling | 2 | Eén halter dragen en recht blijven lopen: zijkant romp, en dicht bij het lopen. |
| Core en rompstabiliteit | Pallof press met band (Band Pallof press) | vervanger bij A6 | 1 | Thuis/reisversie en vervanger voor A6. |
| Balans, coördinatie en enkelstabiliteit | Op 1 been staan met reiken (Single-leg balance reach) | aanvulling | 2 | Enkel- en heupcontrole; past in de warming-up. |
| Balans, coördinatie en enkelstabiliteit | Kuitheffen op 1 been met knie licht gebogen (Bent-knee single-leg calf raise) | variant bij A7 | 2 | Soleus + enkelcontrole op 1 been. |
| Hardloopspecifieke kracht | A-skip en huppelen (loopscholing) (A-skips) | aanvulling | 2 | Coördinatie en voetcontact; past in de warming-up voor een loop. |
| Hardloopspecifieke kracht | Pogo-sprongetjes (laag) (Pogo hops) | aanvulling | 3 | Stijfheid van enkel en kuit. Pas na een paar weken kuitkracht. Alleen met akkoord en lage dosering. |
| Hardloopspecifieke kracht | Step-up met knie-optrek (Step-up to knee drive) | variant bij A3 | 2 | Combineert eenbenige kracht met de loopbeweging. |

Variatie blijft binnen een blok beperkt: dezelfde oefeningen gedurende 4 weken. Een variant pas bij een nieuw blok, zodat de vooruitgang meetbaar blijft.

## 3. Plan voor bewegingsdemonstraties

**Klaar: 26 renders** (Blender/Cycles, eigen model op basis van MakeHuman CC0, generieke apparaten zonder merk, stijl Onyx):

A2 (Roemeense deadlift, zijkant, 5.0 s), P6 (Zijlig: benen heffen met ring, voorkant, 4.2 s), S_WGS (World's greatest stretch, schuin voor, 4.5 s), S_CATCOW (Kat-koe, zijkant, 5.8 s), Q2 (Zijplank met beenlift, voorkant, 3.3 s), P4 (Criss-cross, van boven, 4.0 s), S_9090 (90/90-heupen, voor en hoog, 5.8 s), A1 (Goblet squat, schuin voor, 4.0 s), P3 (Push-up op de knieën, schuin voor, 3.7 s), A7 (Kuitheffen op 1 been, zijkant laag, 5.5 s), A3 (Split squat met halters, zijkant, 3.9 s), B1 (Hip thrust-machine, zijkant, 4.5 s), B5 (Leg curl-machine (zittend), zijkant, 5.5 s), B6 (Abductor-machine (zittend), voorkant, 4.5 s), A6 (Pallof press aan de kabel, schuin voor, 6.6 s), B7_DB (Dead bug, zijkant, 7.3 s), B7_ZP (Zijplank op je onderarm, schuin voor, 6.0 s), A7_2 (Kuitheffen op 2 benen, zijkant laag, 5.5 s), A4 (Chest press-machine, schuin voor, 3.8 s), A5 (Lat pulldown, schuin voor, 3.8 s), B2 (Leg press-machine, zijkant, 3.8 s), B3 (Zittend roeien aan de kabel, zijkant, 4.5 s), B4 (Shoulder press met halters, zittend, schuin voor, 3.8 s), PU_BANK (Push-up met handen op een bank, zijkant, 3.7 s), PU_TEEN (Push-up op je tenen, zijkant, 3.7 s), A3_V (Split squat · vooraanzicht, , 3.9 s)

- **P0 · klaar in V3:** Alle 14 krachtcodes van de sportschool (A1–A7, B1–B6, B7 gesplitst in dead bug + zijplank), kuitheffen op 2 benen en de push-upniveaus bank en tenen. *26 renders (10 uit V2 + 16 nieuw, waaronder een tweede camerahoek voor de split squat)*
- **P1 · eerstvolgend:** Zijplank op de knieën, Bulgaarse split squat, step-up, eenbenige RDL, liggende leg curl, halterroeien, bankdrukken met halters, shoulder press-machine, zittend kuitheffen, lateral raise, face pull, band Pallof press, zijwaarts lopen met band. *13 renders, ± 2 uur rekentijd*
- **P2:** Leg extension, adductor-machine, Copenhagen (kort), reverse lunge, chest-supported row, reverse fly, suitcase carry, schuin bankdrukken, kabel-pulldown geknield, balans reiken, loopscholing. *11*
- **P3:** Kickback, hack squat, assisted pull-up, armen, tibialis, pogo, hamstring-slide. *7, alleen als ze in het schema komen*
- **Meerdere camerahoeken:** Gemaakt: split squat vooraanzicht (knie-uitlijning). Voorstel ook voor: goblet squat, Bulgaarse split squat, step-up, lat pulldown (greepbreedte). *Rendertijd verdubbelt per oefening*

Correcties na het bekijken van begin- en eindbeelden: de kussens van de abductor zweefden naast het hoofd; de rugleuning van de leg press stond los van de romp; bij de push-up op de bank ging het hoofd door de bank; de onderarm bij de zijplank was onzichtbaar (andere camerahoek); de hefbomen van de hip thrust en de chest press liepen door de romp.

**Te controleren door een vakpersoon:** diepte van de split squat, stand van het heupkussen bij de hip thrust, kniehoek onderin bij de leg press, knie op het draaipunt bij de leg curl, achteroverleunen bij de pulldown, rompbeweging bij het roeien, en de beweging van de schouderbladen (het rig kan die niet tonen).

## 4. Definitieve instructiestandaard

**Tijdens het sporten (altijd zichtbaar)**
- Naam
- Demonstratie (lus, tempo zoals voorgeschreven)
- Sets × herhalingen · rust · tempo (uit het schema, nooit los ingevuld)
- Max. 3 korte cues
- Vorige keer
- Alternatief als het apparaat bezet is (1 tik)

**Eén tik verder (optioneel)**
- Waarom deze oefening voor jou
- Spieren: primair en secundair, op de lichaamskaart (beschrijving, geen meting)
- Materiaal en instellingen
- Ademhaling
- Veelgemaakte fouten
- Makkelijker / moeilijker
- Stopcriteria
- Welke gewrichten bewegen, wat blijft stil
- Goedgekeurd progressieadvies

**Regels**
- Video, kaart, logger en schema gebruiken dezelfde code en dezelfde variant: één bron (EX + BLOCKS)
- Elke kaart vermeldt per veld de herkomst: app of voorstel
- Een video heet 'gevalideerd' pas na een controle door een vakpersoon
- Geen nadruk op gewicht of uiterlijk, en geen scores
- Engelse naam alleen als hulp bij het zoeken in de sportschool

De kaarten voor alle 15 sportschoolbewegingen staan in het prototype (Oefeningen → kaart). Per veld staat de herkomst: *uit de app* (dosering, rust, tempo, materiaal, makkelijker/moeilijker) of *voorstel* (cues, waarom, fouten, spieren, stopcriteria, alternatieven).

## 5. Tegenstrijdigheden

| # | Ernst | Wat | Nu | Oplossing |
|---|---|---|---|---|
| T1 | hoog | Zijplank (B7) gebruikte in V2 de video van Q2 met beenlift (Video ↔ kaart B7) | B7 schrijft een gewone zijplank voor (beginner: op knieën). De beenlift hoort bij Q2 en volgens de doseringen in de app pas op het hoogste niveau ("+ 8 lifts"). | Eigen video B7_ZP gemaakt: zijplank op de onderarm zonder beenlift. Een variant op de knieën staat nog open. |
| T2 | hoog | Q2 is intern ook niet eenduidig (Naam en uitleg ↔ dosering Q2) | De naam en de uitleg zeggen 'met beenlift', maar fase 1 en 2 schrijven alleen seconden voor; pas fase 3 noemt '+ 8 lifts'. | Beslissing van Yorick nodig: tillen in fase 1 en 2, ja of nee? Daarna naam, uitleg en video gelijk trekken. |
| T3 | hoog | Kuitheffen: naam 'op 1 been', week 1–4 tweebenig (Naam, video en MuscleWiki-link A7 ↔ uitleg en dosering fase 1) | De uitleg zegt 'Vanaf week 5 op 1 been' en de dosering in fase 1 is '2 × 15' zonder 'p/been'. De naam en de link tonen eenbenig. | Video A7_2 (2 benen) gemaakt. Voorstel: de kaart toont in week 1–4 de tweebenige video, daarna eenbenig. In de app is hiervoor een kleine aanpassing nodig, waarvoor goedkeuring nodig is. |
| T4 | midden | Leg curl: 3 of 2 tellen terug (Uitleg B5 ↔ tempoveld B5) | De uitleg zegt '3 tellen terug', het tempoveld en de 2D-animatie '1 tel buigen · 1 vast · 2 terug'. | De nieuwe video volgt de uitleg (3 sec terug). Beslissing van Yorick: kies er één, dan pas ik de andere aan. |
| T5 | laag | Chest press: '2–3 tellen terug' tegenover '2 tellen terug' (Uitleg A4 ↔ tempoveld A4) | Kleine bandbreedte in de uitleg, één getal in het tempoveld. | Voorstel: overal 2 tellen. |
| T6 | hoog | Twee bewegingen onder één code (B7 (dead bug + zijplank), en ook C4 (clamshell + beenlift)) | De logger slaat per code één reeks op. Herhalingen en seconden komen in hetzelfde veld, dus de progressie per beweging is niet te volgen. | Voorstel: nieuwe codes B8 (zijplank) en C10 (beenlift), en B7 wordt alleen dead bug. Bestaande logs blijven onder B7 staan, want een code wordt nooit hergebruikt. Hiervoor is goedkeuring nodig (logger en schema). |
| T7 | midden | Push-upprogressie: 3 niveaus, 1 video (P3/C3) | De uitleg noemt knieën → bank → tenen, maar alleen de knievariant had een demonstratie. | Video's PU_BANK en PU_TEEN gemaakt. Kanttekening: een push-up op een bank is meestal lichter dan een push-up op de knieën. De volgorde in de app is dus inhoudelijk te controleren. |
| T8 | midden | Alternatief traint een andere beweging (ALT A5, A6, B5) | A5 (verticaal trekken) heeft als alternatief halterroeien (horizontaal), A6 (anti-draaien) heeft dead bug (anti-hollen), B5 (kniebuiging) heeft RDL (heupscharnier). | Per kaart een gelijkwaardig alternatief voorgesteld (zie 'Als het apparaat bezet is'). |
| T9 | laag | Alternatief is de oefening zelf (ALT B4) | 'Shoulder press-machine of halters zittend': B4 ís halters zittend. | Alleen de machine noemen. |
| T10 | midden | Week 5–7: bijna geen bovenlichaam in de sportschool (Schema week 5–7) | Week 5: alleen benen + core. Week 6: geen krachttraining (skiën, kerst). Week 7: lichte week. Borst, rug en schouders krijgen 3 weken weinig of geen directe sets. | Geen fout in de app, wel een aandachtspunt voor de planning. Beslispunt voor Yorick (zie audit). |

Ik heb automatisch gescand op tempo in de uitleg tegenover het tempoveld, op naam tegenover dosering en op meerdere bewegingen per code. De alternatieven heb ik met de hand gecontroleerd. Daarbij vielen C5 en Q6 ('1 been' met 'p/kant') af: die kloppen wel.

## 6. Lichaamskaart

Gestileerd, neutraal figuur met voor- en achteraanzicht en zilveren accenten in 3 sterktes. Er zijn twee weergaven: *per oefening* (primair/secundair) en *deze week* (sets per spiergroep volgens het schema). De kaart toont geen scores, geen percentages en geen beoordeling van het lichaam. Op elk scherm staat: 'beschrijving van doelspieren, geen meting'. Kanttekening: de billen zijn een duidelijk zichtbaar vlak op het achteraanzicht. Ik heb de highlights bewust gedempt; Eva moet zeggen of het zo prettig voelt.

## 7. Progressie (voorstel, niets automatisch)

- **Dubbele progressie.** Haal je in álle sets de bovenkant van de herhalingen (bijv. 3 × 12 bij 8–12) met nette techniek en de afgesproken RPE? Dan stelt de app voor: volgende keer het kleinste stapje zwaarder (machine: 1 plaatje; halters: 1–2 kg). Daarna begin je weer onderin de herhalingen. *(Voorstel. In de app staat dit nu als advies 'erbij' (BLOCKS).)*
- **Niet zwaarder als.** De techniek was niet netjes, de RPE was hoger dan afgesproken, of Eva gaf pijn aan. Dan blijft het gewicht gelijk ('vasthouden'). *(Voorstel)*
- **Vermoeidheid.** Check-in met weinig energie of slecht slapen, of een zware loopweek: geen voorstel om zwaarder te gaan, alleen 'zelfde gewicht'. Yorick beslist zelf over minder sets. *(Voorstel, Yorick beslist)*
- **Stagnatie.** 3 trainingen achter elkaar geen extra herhaling of kilo bij dezelfde oefening: de app meldt dat aan Yorick (niet aan Eva als 'mislukt'). Opties voor Yorick: lichtere week, andere herhalingszone of een variant. *(Voorstel)*
- **Lichtere week.** Zoals nu in week 7 en 9: minder sets, zelfde gewicht, RPE 6. Voorstel: elke 4–6 weken, en altijd in een raceweek. *(Bestaat al in de app (BLOCKS))*
- **Variatie tussen blokken.** Binnen een blok van 4 weken dezelfde oefeningen, zodat vooruitgang meetbaar blijft. Pas bij een nieuw blok een variant (bijv. A3 → Bulgaarse split squat) als de makkelijke versie 2 weken lukt aan de bovenkant. *(Voorstel)*
- **Behouden, aanpassen of vervangen.** Behouden: vooruitgang en geen klachten. Aanpassen (andere zone of tempo): 3 trainingen stilstand. Vervangen door het gelijkwaardige alternatief: pijn bij die oefening, apparaat structureel bezet, of Eva vindt hem vervelend. *(Voorstel)*

**Kracht, lopen, pilates en mobiliteit:** Volgens de literatuur geeft lopen naast krachttraining meestal geen remmend effect op spiergroei of maximale kracht (Schumann e.a. 2022). Wel kan explosieve kracht minder vooruitgaan, vooral in dezelfde sessie. Praktische keuze, geen bewijs: zware beenkracht niet op de dag vóór een interval of lange loop, en niet direct na een lange loop.

**Na de 10 km:** Na de 10 km (17 jan) is een nieuw doel nodig. Dat kiest Eva met Yorick: bijvoorbeeld sterker worden met dezelfde 2 sessies, of een volgende loopafstand. De app kiest dat niet.

## 8. Krachttrainingservaring (prototype)

- De logger blijft een **lijst**, zoals Eva wil. Eén oefening tegelijk staat open en de volgende opent vanzelf als de vorige klaar is.
- **Eén tik** op het plaatje opent de demonstratie. 'Kaart' opent de hele instructie.
- Een **vinkje** zonder invoer neemt de vorige keer over. 'Zelfde als vorige keer' vult alles in. Het kilo-veld accepteert alleen cijfers.
- **Rusttimer:** loopt op de klok (geen lus die kan afwijken), start met de rust van die oefening, heeft '+15 sec' en 'Klaar', en zegt wat er daarna komt.
- **'Bezet? Alternatief'** toont gelijkwaardige vervangers, met video als die er is. Het schema verandert niet.
- De **nabespreking** zegt per oefening wat goed ging en wat de volgende stap is, volgens de (nog goed te keuren) regel voor dubbele progressie. Er staat bij dat de app niets zelf aanpast.
- Bij de demo staat: 'De animatie laat het voorgeschreven tempo zien. De app meet je bewegingen niet.'

## 9. Gefaseerd implementatieplan

- **Fase A · beslissen (deze week):** Yorick beslist over T2, T4, T6 en week 5–7 bovenlichaam; Eva bekijkt drie video's en zegt of ze duidelijk zijn. *(Geen code)*
- **Fase B · na de raceweek (vanaf 18 jan):** Video's in de app achter een schakelaar (eerst alleen Yorick), kaart volgens de standaard, logger: knop 'Bezet? Alternatief' en een korte nabespreking. Geen wijziging aan KEY of S-velden: alleen nieuwe velden. *(± 2–3 sessies werk + npm test + regressie)*
- **Fase C:** Codes splitsen (B7 → B7 + B8), lichaamskaart in Groei, P1-renders. *(Akkoord op T6 nodig)*
- **Fase D:** Nieuw blok met de uitgebreide bibliotheek, als Yorick het schema aanpast. *(Yorick plant)*
- **Altijd:** Vakpersoon controleert elke video voordat hij 'gevalideerd' heet. Tot die tijd staat er: 'Voorbeeld, techniek nog te controleren'.

Niets hiervan gaat live zonder jouw akkoord. In de raceweek (11–17 jan) gaat er niets nieuws live.

## 10. Testresultaten

**40 van 40 geslaagd** (Chromium/Playwright; Safari niet beschikbaar, dus niet getest).

- ✓ Alle 31 schermen op 320px zonder JS-fout
- ✓ Geen horizontale scroll op 320px
- ✓ Alle 31 schermen op 360px zonder JS-fout
- ✓ Geen horizontale scroll op 360px
- ✓ Alle 31 schermen op 390px zonder JS-fout
- ✓ Geen horizontale scroll op 390px
- ✓ Alle 31 schermen op 430px zonder JS-fout
- ✓ Geen horizontale scroll op 430px
- ✓ Alle 31 schermen op 768px zonder JS-fout
- ✓ Geen horizontale scroll op 768px
- ✓ Tikdoelen minstens 44 × 44 px
- ✓ Vinkje zonder invoer neemt vorige keer over (12 kg × 12)
- ✓ Rusttimer start op de rust van de oefening (A1: 2:00)
- ✓ Rusttimer loopt op de klok (na 60 s: 1:00)
- ✓ +15 sec werkt
- ✓ Timer meldt 'klaar' bij 0:00
- ✓ Klaar verbergt de timer
- ✓ Na de laatste set opent de volgende oefening (A2)
- ✓ Rust na laatste set noemt de volgende oefening
- ✓ Kilo-veld accepteert alleen cijfers
- ✓ Bezet? toont een gelijkwaardig alternatief (verticaal trekken)
- ✓ Gekozen alternatief staat in de lijst, schema blijft gelijk
- ✓ Nabespreking: A1 op bovenkant → voorstel kleinste stap zwaarder, met goedkeuring
- ✓ Nabespreking zegt dat de app niets zelf aanpast
- ✓ Elke oefening uit het schema heeft een eigen 3D-video
- ✓ Videoduur = som van de fasen (tempo klopt)
- ✓ Video speelt op elke oefenkaart (mp4)
- ✓ A7: variant 'week 1–4: 2 benen' toont de tweebenige video
- ✓ Split squat: tweede camerahoek (voorkant) werkt
- ✓ B7-zijplank toont geen beenlift-video (Q2)
- ✓ Dosering en tempo op elke kaart = app (exercises.js, moves.js)
- ✓ Maximaal 3 cues per kaart
- ✓ Lichaamskaart A2: hamstrings en billen primair
- ✓ Weekweergave toont sets per spiergroep met uitleg 'niet wat je echt deed'
- ✓ Lichaamskaart: tekst 'geen meting' aanwezig
- ✓ Geen verboden woorden (walnoot, kcal, steviger, dik, afvallen …)
- ✓ Bij 'minder beweging' speelt de video niet vanzelf
- ✓ Geen spelende video's na wegnavigeren
- ✓ Offline: app en video laden uit de cache
- ✓ Geen JS-fouten tijdens alle interactietests

## 11. Beslispunten

1. **Animatiestijl:** Onyx, Grafiet of Silhouet?
2. **Q2/zijplank (T2):** Beenlift in fase 1–2 ja of nee?
3. **Leg curl-tempo (T4):** 2 of 3 tellen terug?
4. **Codes splitsen (T6):** B7 → B7 + B8?
5. **Bovenlichaam:** Meer directe sets, 2× per week? Gaten in week 5–7?
6. **Tijd per sessie:** Hoeveel minuten heeft Eva?
7. **Volgorde push-ups:** Knieën → bank → tenen, of bank eerst?
8. **Vakpersoon:** Wie controleert de video's en de cues?
9. **Uitbreiding:** Welke P1-oefeningen komen in het volgende blok?
10. **Progressieregels:** Akkoord met de voorgestelde regels?
11. **Rekentijd:** P1-renders nu of na de beslissingen?
12. **Livegang:** Video's na de raceweek achter een schakelaar?

## Bronnen

- Pelland e.a., dose-response van weerstandstraining (fractionele telling van indirecte sets). Sports Medicine 2026;56(2):481–505. Ik heb alleen samenvattingen en een preprint gelezen, niet de volledige tekst. https://sportrxiv.org/index.php/server/preprint/view/460
- Schoenfeld, Ogborn & Krieger. Dose-response weekly resistance training volume and muscle mass. J Sports Sci 2017 (online 2016). Het getal '≥ 10 sets' komt uit secundaire bronnen; controleer het in het origineel. https://pmc.ncbi.nlm.nih.gov/articles/PMC6303131
- Schoenfeld, Grgic & Krieger. Frequentie, volume-gelijk: geen duidelijk verschil (2019; tijdschrift niet zelf bevestigd). https://www.pubmed.gov/30558493/
- ACSM Position Stand 2026 (overview of reviews), MSSE. Gelezen: alleen de samenvatting op acsm.org. https://acsm.org/resistance-training-guidelines-update-2026/
- Schumann e.a. Compatibility of concurrent aerobic and strength training. Sports Med 2022;52:601–612. https://pubmed.ncbi.nlm.nih.gov/34757594/
- Blagrove, Howatson & Hayes. Strength training and distance running determinants. Sports Med 2018;48:1117–1149. https://link.springer.com/article/10.1007/s40279-017-0835-7
- Dorn, Schache & Pandy. Muscular strategy shift in human running. J Exp Biol 2012;215:1944–1956 (er is een erratum, niet gecontroleerd). https://pubmed.ncbi.nlm.nih.gov/22573774/

Andere bronnen heb ik niet gebruikt. De spierindelingen en cues zijn gangbare coachpraktijk en staan gemarkeerd als voorstel.
