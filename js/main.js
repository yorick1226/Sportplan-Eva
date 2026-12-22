/* Eva's sportplan · MAIN: tabbladen, herstelvenster (eten na training), rondleiding, weekopening en het opstarten.
   Wordt als laatste geladen: hier start de app (renderToday, renderWeek, ...). */
/* ======================= TABS ======================= */
const TABS = ["week","training","eten","gids"];
function show(t){ if(!TABS.includes(t)) t="week"; TABS.forEach(x=>$("tab-"+x).classList.toggle("on",x===t)); document.querySelectorAll(".tb").forEach(b=>b.classList.toggle("on",b.dataset.t===t)); if(t==="training") renderGrowth(); window.scrollTo(0,0); }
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
  const left = Math.max(0, Math.round((f.until - Date.now())/60e3)), pick = FUELIDEAS.slice().sort(()=>Math.random()-.5).slice(0,2);
  el.innerHTML = `<div class="fuel"><span class="t">${left} min</span><b>Herstelvenster: eet iets met eiwit</b><div class="small muted">${left>0?"Binnen een uur na je training: je spieren herstellen nu.":"Het uur is om, maar eten helpt nog steeds. Eet zo snel mogelijk."}</div><ul>${pick.map(x=>`<li>${x}</li>`).join("")}</ul><button class="btn go" id="fuelOk">Gegeten ✓</button></div>`;
  tipPriority();
  $("fuelOk").onclick = ()=>{ S.fuel.done = true; save(); renderFuel(); renderWeek(); toast("Top! Je spieren zeggen dankjewel"); };
}
setInterval(renderFuel, 30000);
const STANDALONE = (()=>{ try{ return window.navigator.standalone===true || matchMedia("(display-mode: standalone)").matches; }catch(e){ return false; } })();
const TOUR = [
 ()=>`<svg class="sigl" width="70" height="96" viewBox="0 0 120 150" fill="none" stroke="#ece8e1" stroke-width="1.2" stroke-linecap="round"><path d="M60 4V146M60 1l3 6-3 5-3-5zM30 48H90M60 30c10 3 15 10 9 18M60 30c-10 3-15 10-9 18M60 88c12 2 17 12 10 22M60 88c-12 2-17 12-10 22"/><circle cx="60" cy="48" r="7"/></svg><h1>Welkom, Eva</h1><p class="lead">Dit is jouw plan voor 12 weken: sterker worden, de 10 km lopen en leren wat eten voor je doet. Yorick stemt elke week met je af.</p><div class="st"><span class="n">${bead("",12)}</span><div><b>Week</b>: wat je vandaag doet, afvinken en loggen.</div></div><div class="st"><span class="n">${bead("",12)}</span><div><b>Groei</b>: wat je al gedaan hebt, je records en logboek, en uitleg per oefening.</div></div><div class="st"><span class="n">${bead("",12)}</span><div><b>Eten</b>: elke week een nieuw thema, recepten en tips.</div></div><div class="st"><span class="n">${bead("",12)}</span><div><b>Gids</b>: hoe alles werkt. Eén keer lezen is genoeg.</div></div>`,
 ()=> STANDALONE ? `<h1>Je app staat klaar</h1><p class="lead">Je hebt hem al op je beginscherm. Open hem voortaan altijd via dit icoon: daar worden je vinkjes en logs bewaard. Hij werkt ook zonder internet, handig in de sportschool.</p>` :
   `<h1>Zet me op je beginscherm</h1><p class="lead">Dan werkt de app als een echte app, ook zonder internet in de sportschool.</p><div class="st"><span class="n">1</span><div><b>iPhone:</b> open deze pagina in <b>Safari</b> en tik op het deel-icoon (vierkantje met pijl omhoog).</div></div><div class="st"><span class="n">2</span><div>Kies <b>Zet op beginscherm</b> en tik op <b>Voeg toe</b>.</div></div><div class="st"><span class="n">3</span><div><b>Android:</b> in Chrome via ⋮ → <b>Toevoegen aan startscherm</b>.</div></div><div class="st"><span class="n">!</span><div>Open de app daarna <b>altijd via het icoon</b>. Daar worden je vinkjes en logs bewaard.</div></div>`,
 ()=>`<h1>Zo gebruik je hem</h1><div class="st"><span class="n">1</span><div><b>Elke dag:</b> open de app. Bovenaan staat wat je vandaag doet. Vink af wat je gedaan hebt; het balkje laat zien hoe je week gaat.</div></div><div class="st"><span class="n">2</span><div><b>Trainingsdag:</b> tik op <b>Start & log</b>. Vul per set je kg en herhalingen in en tik ✓. De rusttimer start vanzelf.</div></div><div class="st"><span class="n">3</span><div><b>Machine bezet?</b> Tik op Bezet voor een alternatief. Iets voelt niet goed? Tik op Niet goed.</div></div><div class="st"><span class="n">4</span><div><b>Na het trainen:</b> binnen een uur eten. De app helpt je onthouden.</div></div>`,
 ()=>`<h1>Elke zondag</h1><div class="st"><span class="n">1</span><div>Vul de <b>check-in</b> in onderaan Week: hoe ging het, en wanneer kun je volgende week?</div></div><div class="st"><span class="n">2</span><div>Tik op <b>Stuur mijn week naar Yorick</b> en plak het in WhatsApp. Dat is ook je back-up.</div></div><div class="st"><span class="n">3</span><div>Maandag opent je nieuwe week, op jouw maat gemaakt.</div></div><p class="lead" style="margin-top:22px;font-family:var(--disp);font-style:italic;font-size:1.8rem">Veel plezier. Je kunt dit.</p>`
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
S.first = S.first || Date.now(); S.whenHide = S.whenHide || {};
document.querySelectorAll(".when").forEach(w=>{ if (S.whenHide[w.dataset.when] || Date.now()-S.first > 7*DAYMS) w.style.display="none";
  w.querySelector(".whenx").addEventListener("click",()=>{ S.whenHide[w.dataset.when]=true; save(); w.style.display="none"; }); });
renderToday(); renderWeek(); renderLogbook(); maybeOpening(); renderFuel(); tipPriority();
if (!S.onboarded) openTour();
$("tourAgain").addEventListener("click", openTour);
renderShare(); flush();
$("restoreBtn").addEventListener("click",()=>{ try{ const d=JSON.parse($("restoreTa").value.trim()); ["days","logs","runs","flags","mset","newpr","srpe","swap","extra","rt","meas"].forEach(k=>{ if(d[k]) S[k]=Object.assign(S[k]||{}, d[k]); }); save(); renderWeek(); renderLogbook(); toast("Hersteld! Je gegevens zijn terug."); $("restoreTa").value=""; }catch(e){ toast("Die code klopt niet. Kopieer de hele cel uit de sheet."); } }); renderFood(); renderAllRecipes();
show((location.hash||"").replace("#",""));
window.addEventListener("hashchange",()=>show(location.hash.replace("#","")));
