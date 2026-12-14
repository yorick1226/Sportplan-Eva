/* Eva's sportplan · MAIN: tabbladen, herstelvenster (eten na training), rondleiding, weekopening, dagbericht, liefdesberichten en het opstarten.
   Wordt als laatste geladen: hier start de app (renderDaily, renderWeek, ...). */
/* ======================= TABS ======================= */
const TABS = ["week","training","eten","gids"];
function show(t){ if(!TABS.includes(t)) t="week"; TABS.forEach(x=>$("tab-"+x).classList.toggle("on",x===t)); document.querySelectorAll(".tb").forEach(b=>b.classList.toggle("on",b.dataset.t===t)); window.scrollTo(0,0); }
document.querySelectorAll(".tb").forEach(b=>b.addEventListener("click",()=>{ show(b.dataset.t); try{ history.replaceState(null,"","#"+b.dataset.t); }catch(e){} }));

const FUELIDEAS = ["🥣 Skyr of kwark met granola en fruit","🍳 2 eieren op brood","🥤 Chocomelk + banaan","🥤 Eiwitshake + krentenbol","🍝 Restje avondeten met kip of tofu"];
function startFuel(){ S.fuel = {until: Date.now()+3600e3, done:false}; save(); renderFuel(); }
function tipPriority(){
  const fuelOn = !!($("fuelBox") && $("fuelBox").innerHTML.trim()), nudgeOn = !!($("nudge") && $("nudge").innerHTML.trim());
  if ($("nudge")) $("nudge").style.display = fuelOn ? "none" : "";
  const w1 = document.querySelector('[data-when="w1"]');
  if (w1){ const base = (S.whenHide||{}).w1 || (S.first && Date.now()-S.first > 7*DAYMS); w1.style.display = (base || fuelOn || nudgeOn) ? "none" : ""; }
}
function renderFuel(){
  const el = $("fuelBox"); if (!el) return; const f = S.fuel;
  if (!f || f.done || Date.now() > f.until + 30*60e3){ el.innerHTML = ""; tipPriority(); return; }
  const left = Math.max(0, Math.round((f.until - Date.now())/60e3)), pick = FUELIDEAS.slice().sort(()=>Math.random()-.5).slice(0,3);
  el.innerHTML = `<div class="fuel"><span class="t">${left} min</span><b>🍽️ Herstelvenster: nu eten!</b><div class="small muted">${left>0?"Binnen een uur na je training eet je iets met eiwit. Je spieren staan nu open om te herstellen.":"Het uur is om, maar eten helpt nog steeds. Eet zo snel mogelijk."}</div><ul>${pick.map(x=>`<li>${x}</li>`).join("")}</ul><button class="btn go" id="fuelOk">Gegeten ✓</button></div>`;
  tipPriority();
  $("fuelOk").onclick = ()=>{ S.fuel.done = true; const k="h2-"+TODAY; S.habits[k]=true; save(); renderFuel(); renderWeek(); toast("Top! Je spieren zeggen dankjewel 💪"); };
}
setInterval(renderFuel, 30000);
const STANDALONE = (()=>{ try{ return window.navigator.standalone===true || matchMedia("(display-mode: standalone)").matches; }catch(e){ return false; } })();
const TOUR = [
 ()=>`<svg class="sigl" width="70" height="96" viewBox="0 0 120 150" fill="none" stroke="#ece8e1" stroke-width="1.2" stroke-linecap="round"><path d="M60 4V146M60 1l3 6-3 5-3-5zM30 48H90M60 30c10 3 15 10 9 18M60 30c-10 3-15 10-9 18M60 88c12 2 17 12 10 22M60 88c-12 2-17 12-10 22"/><circle cx="60" cy="48" r="7"/></svg><h1>Welkom, Eva</h1><p class="lead">Dit is jouw plan voor 12 weken: sterker worden, de 10 km lopen en leren wat eten voor je doet. Yorick stemt elke week met je af.</p><div class="st"><span class="n">📅</span><div><b>Week</b>: wat je vandaag doet, afvinken en loggen.</div></div><div class="st"><span class="n">🏋️</span><div><b>Training</b>: uitleg en video per oefening, je records en logboek.</div></div><div class="st"><span class="n">🥗</span><div><b>Eten</b>: elke week een nieuw thema, recepten en tips.</div></div><div class="st"><span class="n">🧭</span><div><b>Gids</b>: hoe alles werkt. Eén keer lezen is genoeg.</div></div>`,
 ()=> STANDALONE ? `<h1>Je app staat klaar 📲</h1><p class="lead">Je hebt hem al op je beginscherm. Open hem voortaan altijd via dit icoon: daar worden je vinkjes en logs bewaard. Hij werkt ook zonder internet, handig in de sportschool.</p>` :
   `<h1>Zet me op je beginscherm 📲</h1><p class="lead">Dan werkt de app als een echte app, ook zonder internet in de sportschool.</p><div class="st"><span class="n">1</span><div><b>iPhone:</b> open deze pagina in <b>Safari</b> en tik op het deel-icoon (vierkantje met pijl omhoog).</div></div><div class="st"><span class="n">2</span><div>Kies <b>Zet op beginscherm</b> en tik op <b>Voeg toe</b>.</div></div><div class="st"><span class="n">3</span><div><b>Android:</b> in Chrome via ⋮ → <b>Toevoegen aan startscherm</b>.</div></div><div class="st"><span class="n">!</span><div>Open de app daarna <b>altijd via het icoon</b>. Daar worden je vinkjes en logs bewaard.</div></div>`,
 ()=>`<h1>Zo gebruik je hem</h1><div class="st"><span class="n">1</span><div><b>Elke dag:</b> open de app, tik in hoe je je voelt en vink af wat je gedaan hebt. Elke afgevinkte training is een kraal in je ketting.</div></div><div class="st"><span class="n">2</span><div><b>Trainingsdag:</b> tik op <b>Start & log</b>. Vul per set je kg en herhalingen in en tik ✓. De rusttimer start vanzelf.</div></div><div class="st"><span class="n">3</span><div><b>Machine bezet?</b> Tik op 🔁 voor een alternatief. Iets voelt niet goed? Tik op ⚠️.</div></div><div class="st"><span class="n">4</span><div><b>Na het trainen:</b> binnen een uur eten. De app helpt je onthouden.</div></div>`,
 ()=>`<h1>Elke zondag 💬</h1><div class="st"><span class="n">1</span><div>Vul de <b>check-in</b> in onderaan Week: hoe ging het, en wanneer kun je volgende week?</div></div><div class="st"><span class="n">2</span><div>Tik op <b>Stuur mijn week naar Yorick</b> en plak het in WhatsApp. Dat is ook je back-up.</div></div><div class="st"><span class="n">3</span><div>Maandag opent je nieuwe week, op jouw maat gemaakt.</div></div><p class="lead" style="margin-top:22px;font-family:'Pinyon Script',cursive;font-size:1.8rem">Veel plezier. Je kunt dit.</p>`
];
let TI=0;
function renderTour(){ $("tourBody").innerHTML=TOUR[TI](); $("tourDots").innerHTML=TOUR.map((_,i)=>`<i class="${i===TI?'on':''}"></i>`).join(""); $("tourNext").textContent = TI===TOUR.length-1 ? "Begin" : "Volgende"; $("tour").scrollTop=0; }
function openTour(){ TI=0; renderTour(); $("tour").classList.add("on"); }
function closeTour(){ S.onboarded=true; save(); $("tour").classList.remove("on"); maybeOpening(); }
$("tourNext").addEventListener("click",()=>{ if(TI<TOUR.length-1){ TI++; renderTour(); } else closeTour(); });
$("tourSkip").addEventListener("click",closeTour);
function maybeOpening(){
  if (!S.onboarded) return;
  const w = curWeek(); S.opened = S.opened || {};
  if (w < 1 || w > PUBLISHED || S.opened[w]) return;
  $("opK").textContent = "Week " + w + " is open"; $("opT").textContent = WEEKS[w].title;
  $("opM").textContent = MSG[w] || "Nieuwe week. Zelfde jij, iets sterker.";
  $("opening").classList.add("on");
  $("opB").onclick = ()=>{ S.opened[w]=true; save(); $("opening").classList.remove("on"); };
}
const DAILY = ["Goedemorgen monkey. Ik ben zo trots op hoe je hieraan begonnen bent.", "Kleine stappen, elke dag. Zo word je sterk.", "Je hoeft vandaag niet perfect te zijn. Je hoeft er alleen te zijn.", "Ik vind het zo knap hoe je dit allemaal doet. Echt.", "Sterk zijn is geen gevoel dat je hebt, het is iets wat je doet. En jij doet het.", "Monkey, vergeet niet te ontbijten. Je spieren rekenen op je 🍌", "Elke set die je doet, is een cadeautje aan jezelf van later.", "Ik hou van je. Ook op dagen dat het niet lukt.", "Rust is ook training. Gun het jezelf.", "Jij laat elke week zien dat je doorzet. Daar word ik blij van.", "Vandaag een goede dag? Dan maak je hem nog beter. Een zware dag? Dan ben je extra stoer.", "Je bent sterker dan je denkt, monkey.", "Niemand begint als expert. Jij bent gewoon aan het worden wie je wil zijn.", "Trots op je. Gewoon omdat je jij bent.", "Eet goed, slaap goed, en de rest komt vanzelf.", "Je hoeft niet te winnen van anderen. Alleen van jezelf van gisteren.", "Ik ben er altijd, ook voor de saaie trainingen 🐒", "Jouw benen hebben je al zoveel kilometers gedragen. Wees lief voor ze.", "Doorzetten is ook gewoon morgen weer beginnen.", "Hoe voel je je vandaag? Luister naar je lijf, dat weet het beste.", "Je bent mijn favoriete sportmaatje, monkey.", "Geen motivatie vandaag? Discipline is gewoon motivatie die even op zichzelf past.", "Wat je vandaag doet, is morgen makkelijker.", "Ik zie hoeveel moeite je doet. Dat telt meer dan elk getal.", "Sterk, lief en een tikje koppig. Precies goed.", "Goed bezig, monkey. Echt.", "Je eerste set is altijd de zwaarste. Daarna ben je al bezig.", "Vergeet niet: plezier hebben hoort er ook bij.", "Ik ben trots op je, en dat zeg ik niet vaak genoeg.", "Vandaag is een mooie dag om iets te doen waar je morgen blij van wordt.", "Water mee, snack mee, monkey mee 🐒", "Je wordt niet sterker op de dagen dat het makkelijk is. Maar wel op de dagen dat je toch gaat.", "Hoe het ook gaat vandaag: ik ben blij met je.", "Elke kraal aan je ketting heb jij verdiend.", "Zachter voor jezelf zijn is ook sterk.", "Jij + een plan = niet te stoppen.", "Even ademhalen. Je doet het goed.", "Monkey, jij gaat die 10 km straks gewoon lachend lopen.", "Kracht zit niet alleen in je spieren, ook in hoe je doorgaat.", "Ik denk aan je vandaag. Succes, lief."];
function dailyLine(){ if (DAILY_OVERRIDE[TODAY]) return DAILY_OVERRIDE[TODAY]; if (LOVE_DATES[TODAY]) return LOVE_DATES[TODAY]; const nday=Math.floor(new Date().setHours(0,0,0,0)/DAYMS); if (new Date().getDay()===5) return LOVE[(nday%LOVE.length+LOVE.length)%LOVE.length]; if (RARE) return LOVE[((nday*3+1)%LOVE.length+LOVE.length)%LOVE.length]; const n = Math.floor(new Date().setHours(0,0,0,0)/DAYMS); return DAILY[((n*7)%DAILY.length+DAILY.length)%DAILY.length]; }
function renderDaily(){ const h=new Date().getHours(); const g = h<12?"Goedemorgen":(h<18?"Hoi":"Goedenavond"); $("daily").innerHTML = `<div class="daily-k">${(new Date().getDay()===5||RARE||LOVE_DATES[TODAY])?"💌 "+g+" Eva":g+" Eva"}</div><div class="daily-t">${dailyLine()}</div><div class="daily-f">— Yorick 🤍</div>`; }
const LOVE = ["Je lange haar is echt zo mooi, monkey. Ik word er elke keer weer blij van.", "Jouw ogen. Ik kan er gewoon niet over uit.", "Je bent de liefste persoon die ik ken.", "Hoe creatief jij bent, met je stijl, je ideeën, alles. Ik bewonder het.", "Je lach maakt elke dag beter.", "Zwart staat niemand zo goed als jou.", "Ik hou van je haar, je ogen, je humor en je koppigheid. Allemaal tegelijk.", "Jij maakt van gewone dagen iets moois.", "Je bent zo lief voor de mensen om je heen. Dat zie ik echt.", "Monkey, je bent prachtig. Van binnen en van buiten.", "Jouw ogen als je ergens enthousiast over bent: mijn favoriete uitzicht.", "Slim, grappig en creatief. Wat een combinatie ben jij.", "Ik ben zo blij dat jij mijn vriendin bent.", "Dat lange haar van je. Ik snap dat je er trots op bent. Terecht.", "Je hebt de mooiste glimlach die ik ken.", "Je bent zo zorgzaam, ook als je het zelf druk hebt.", "Jouw smaak in kleding, muziek en kunst vind ik zo mooi.", "Je straalt, monkey. Echt.", "Lief, eigenwijs en ontzettend mooi. Precies mijn type.", "Jij hebt een eigen stijl die niemand kan kopiëren.", "Weet je hoe mooi je ogen zijn als je lacht? Nu wel.", "Jij bent mijn favoriete mens. Altijd al geweest."];
const RARE = Math.random() < 0.2;
function loveLine(){ return LOVE[Math.floor(Math.random()*LOVE.length)]; }
function showLove(kicker, text){
  const o=$("love"); $("loveK").textContent = kicker || "Even tussendoor"; $("loveT").textContent = text || loveLine();
  $("loveHearts").innerHTML = Array.from({length:16},(_,i)=>`<span style="left:${Math.random()*92}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;font-size:${(14+Math.random()*16).toFixed(0)}px">${["🤍","🖤","❤️","🤍"][i%4]}</span>`).join("");
  o.classList.remove("on"); void o.offsetWidth; o.classList.add("on");
  try{ navigator.vibrate && navigator.vibrate([30,60,30]); }catch(e){}
}
const PRAISE = ["Je benen hebben je deze week kilometers ver gedragen.","Elke set maakt je sterker, ook de zware.","Consistent zijn is jouw superkracht.","Jij komt opdagen. Dat is het hele geheim.","Sterk is een gevoel, en jij hebt het.","Rust nemen is ook trainen. Goed bezig."];
$("sig").style.pointerEvents="auto"; $("sig").style.cursor="pointer";
$("sig").addEventListener("click",()=>toast("✨ "+PRAISE[Math.floor(Math.random()*PRAISE.length)]));
S.first = S.first || Date.now(); S.whenHide = S.whenHide || {};
document.querySelectorAll(".when").forEach(w=>{ if (S.whenHide[w.dataset.when] || Date.now()-S.first > 7*DAYMS) w.style.display="none";
  w.querySelector(".whenx").addEventListener("click",()=>{ S.whenHide[w.dataset.when]=true; save(); w.style.display="none"; }); });
$("love").addEventListener("click",()=>$("love").classList.remove("on"));
let taps=[]; $("starHit").addEventListener("click",()=>{ const n=Date.now(); taps=taps.filter(t=>n-t<1200); taps.push(n); if(taps.length>=3){ taps=[]; showLove("Je hebt een geheimpje gevonden ✨"); } });
renderDaily(); renderToday(); renderWeek(); renderLogbook(); maybeOpening(); renderFuel(); tipPriority();
if (!S.onboarded) openTour();
else { S.loveSeen=S.loveSeen||{}; const fri=new Date().getDay()===5; if ((fri||LOVE_DATES[TODAY]) && !S.loveSeen[TODAY]){ S.loveSeen[TODAY]=true; save(); setTimeout(()=>showLove(LOVE_DATES[TODAY]?"Speciaal voor vandaag":"Het is vrijdag 💌", LOVE_DATES[TODAY]||null), 1400); } }
$("tourAgain").addEventListener("click", openTour);
renderShare(); flush();
$("restoreBtn").addEventListener("click",()=>{ try{ const d=JSON.parse($("restoreTa").value.trim()); ["days","logs","runs","flags","mset","newpr","srpe","swap","extra","rt","meas"].forEach(k=>{ if(d[k]) S[k]=Object.assign(S[k]||{}, d[k]); }); save(); renderWeek(); renderLogbook(); toast("Hersteld! Je gegevens zijn terug ✨"); $("restoreTa").value=""; }catch(e){ toast("Die code klopt niet. Kopieer de hele cel uit de sheet."); } }); renderFood(); renderAllRecipes();
show((location.hash||"").replace("#",""));
window.addEventListener("hashchange",()=>show(location.hash.replace("#","")));
