/* Eva's sportplan · ROUTINES: begeleide rek- en mobiliteitsroutines (ROUT) met timer, wekelijkse opbouw, niveau op gevoel (S.rtAdj) en spagaatmetingen (S.meas). */
/* ===== REKKEN & MOBILITEIT: begeleide routines met timer, wekelijkse opbouw en metingen ===== */
const ROUT = {
  rek: { n:"Rekroutine", e:"🧘‍♀️", need:"Mat", when:"Op rustdagen",
    steps:[
      {n:"Lage lunge", sides:true, sets:2, base:30, grp:"Heupen",
        how:"Eén knie op de mat, andere voet ver naar voren. Schuif je heup rustig naar voren tot je rek voelt aan de voorkant van je achterste heup. Romp rechtop.",
        cue:"Laat je heup naar de vloer zakken"},
      {n:"Halve spagaat", sides:true, sets:2, base:30, grp:"Achterkant been",
        how:"Vanuit de lage lunge: heup naar achteren boven je knie, voorste been gestrekt, tenen omhoog. Rug lang, licht voorover.",
        cue:"Reik met je borst naar je voorste voet"},
      {n:"Duif", sides:true, sets:1, base:45, grp:"Bil & heup",
        how:"Voorste knie gebogen voor je op de mat, achterste been lang naar achteren. Zak rustig op je onderarmen of een kussen.",
        cue:"Laat je heup zwaar in de mat zakken"},
      {n:"Brede zit voorover", sides:false, sets:2, base:30, grp:"Binnenkant been",
        how:"Zit met je benen wijd, tenen omhoog. Loop met je handen naar voren met een lange rug. Stop als je rug rond wordt.",
        cue:"Schuif je handen over de mat naar voren"},
      {n:"Kuitstretch tegen de muur", sides:true, sets:1, base:30, grp:"Kuit & enkel",
        how:"Handen tegen de muur, één been ver naar achteren, knie gestrekt, hiel in de vloer.",
        cue:"Duw de muur weg, hiel blijft in de vloer"}
    ]},
  mob: { n:"Mobiliteit", e:"🌀", need:"Mat + 2 yogablokken (of 2 dikke boeken)", when:"Op de avonden met ‘mobiliteit’",
    steps:[
      {n:"Cat-cow", sides:false, sets:1, base:60, flow:true, grp:"Losmaken",
        how:"Op handen en knieën. Inademen: buik zakt, blik omhoog. Uitademen: rug bol, kin naar je borst. Rustig mee met je adem.",
        cue:"Duw de mat weg als je rug bol wordt"},
      {n:"Bovenrug draaien", sides:true, sets:1, base:30, flow:true, grp:"Losmaken",
        how:"Op handen en knieën: schuif één arm onder je andere arm door, schouder naar de mat. Draai daarna open en reik naar het plafond. Rustig heen en weer.",
        cue:"Reik met je vingers naar het plafond"},
      {n:"Heupcirkels", sides:true, sets:1, base:30, flow:true, grp:"Losmaken",
        how:"Op handen en knieën. Til één knie een stukje op en teken er grote, rustige cirkels mee: naar achteren, opzij, en naar voren richting je borst. Halverwege de andere kant op draaien.",
        cue:"Romp blijft stil, alleen je heup draait"},
      {n:"90/90-heupen", sides:true, sets:1, base:45, grp:"Actief",
        how:"Zit met beide knieën in een hoek van 90 graden: één been voor je, het andere opzij. Rug lang en licht voorover over je voorste been.",
        cue:"Reik met je borst over je voorste knie"},
      {n:"World's greatest stretch", sides:true, sets:1, base:45, flow:true, grp:"Actief",
        how:"Lange lunge, hand naast je voorste voet. Draai je andere arm open naar het plafond, terug, en herhaal rustig (± 5 keer).",
        cue:"Reik met je hand naar het plafond"},
      {n:"Diepe squat aan de deurpost", sides:false, sets:1, base:60, grp:"Actief",
        how:"Houd een deurpost vast en zak in een diepe squat. Hielen blijven in de vloer, ellebogen duwen je knieën zacht naar buiten.",
        cue:"Duw je knieën naar de muren naast je"},
      {n:"Lage lunge", sides:true, sets:2, base:40, grp:"Spagaat",
        how:"Eén knie op de mat, andere voet ver naar voren. Heup naar voren tot je rek voelt aan de voorkant van je achterste heup.",
        cue:"Laat je heup naar de vloer zakken"},
      {n:"Halve spagaat", sides:true, sets:2, base:40, pnf:true, grp:"Spagaat",
        how:"Heup naar achteren boven je knie, voorste been gestrekt, tenen omhoog. Rug lang, licht voorover.",
        cue:"Reik met je borst naar je voorste voet"},
      {n:"Spagaat op blokken", sides:true, sets:2, base:35, grp:"Spagaat",
        how:"Handen op de blokken naast je. Schuif je voorste voet naar voren en je achterste knie naar achteren tot je een stevige, maar prettige rek voelt. Jij bepaalt hoe diep, nooit forceren.",
        cue:"Duw de blokken zacht weg en zak rustig"},
      {n:"Duif", sides:true, sets:1, base:45, grp:"Afbouwen",
        how:"Voorste knie gebogen voor je, achterste been lang naar achteren. Zak op je onderarmen.",
        cue:"Laat je heup zwaar in de mat zakken"},
      {n:"Liggende draai", sides:true, sets:1, base:45, flow:true, grp:"Afbouwen",
        how:"Op je rug, knieën samen naar één kant laten vallen, armen wijd, blik de andere kant op.",
        cue:"Laat je schouders zwaar op de mat liggen"},
      {n:"Kindhouding", sides:false, sets:1, base:60, flow:true, grp:"Afbouwen",
        how:"Knieën wijd, billen naar je hielen, armen lang voor je. Adem diep in naar je onderrug.",
        cue:"Schuif je handen nog iets verder naar voren"}
    ]}
};
const RT_MV = {"Lage lunge":"S_LUNGE","Halve spagaat":"S_HALF","Duif":"S_PIGEON","Brede zit voorover":"S_STRADDLE","Kuitstretch tegen de muur":"S_CALF","Cat-cow":"S_CATCOW","Bovenrug draaien":"S_THREAD","Heupcirkels":"S_HIPCIRC","90/90-heupen":"S_9090","World's greatest stretch":"S_WGS","Diepe squat aan de deurpost":"S_SQUAT","Spagaat op blokken":"S_SPLIT","Liggende draai":"S_TWIST","Kindhouding":"S_CHILD"};
/* Externe video's, gecontroleerd 14 nov 2026 in de browser:
   Hinge Health = eigen video's (Mux) van fysiotherapeuten, geen advertenties van derden; link springt direct naar de video.
   MuscleWiki = korte stille loops met vrouwelijk model, geen advertenties. */
const HH = "https://www.hingehealth.com/resources/articles/", MWX = "https://musclewiki.com/exercise/";
const RT_VID = {
  "Lage lunge": HH+"kneeling-hip-flexor-stretch/#what-muscles-does-the-kneeling-hip-flexor-stretch-work",
  "Duif": HH+"pigeon-pose/#pigeon-pose-exercises-and-modifications",
  "Cat-cow": HH+"cat-cow/#cat-cow-exercises-and-modifications",
  "Bovenrug draaien": HH+"thread-the-needle/#thread-the-needle-exercises-and-modifications",
  "Kindhouding": HH+"childs-pose/#childs-pose-exercise-and-modifications",
  "Diepe squat aan de deurpost": HH+"benefits-of-deep-squat/#how-to-do-a-deep-squat-tips-from-physical-therapists",
  "Kuitstretch tegen de muur": MWX+"calves-stretch-variation-two?model=f",
  "Halve spagaat": MWX+"half-monkey-pose?model=f",
  "Spagaat op blokken": MWX+"monkey-pose?model=f",
  "Liggende draai": MWX+"lower-back-stretch-variation-three?model=f",
  "Heupcirkels": "https://ca.physitrack.com/home-exercise-video/hip-circles-on-all-fours"
};
const rtVid = n => RT_VID[n] || "";
const rtFeelTxt = n => { const m=MOVES[RT_MV[n]]; return m&&m.feel ? ` <span class="feel">● Voel je: ${m.feel.label}.</span>` : ""; };
const RT_VNOTE = {"Heupcirkels":"Video van Physitrack (platform voor fysiotherapeuten), zonder reclame. Let op: gratis tot 5 video's per maand.","Spagaat op blokken":"De video toont de volledige spagaat (einddoel). Jij doet hem met blokken en zakt zo ver als prettig is."};
function rtVidLink(n){ const u=rtVid(n); return u ? `<a class="rt-vid" href="${u}" target="_blank" rel="noopener" data-rtvid>🎥 Video</a>` : ""; }
function rtThumb(n, cls){ const k=RT_MV[n], m=MOVES[k]; if(!m) return ""; return `<svg class="${cls||"rt-th"}" viewBox="${mvBox(m)}" aria-hidden="true">${mvSVG(mvSolve(mvAt(m, m.thumbT ?? (m.seq[0].hold||0)+(m.seq[0].go||1)+.05).p), m)}</svg>`; }
/* Wekelijkse opbouw van de houdtijd (vasthouden), plus aanpassing op haar eigen gevoel */
function rtPhase(w){ return Math.min(25, Math.floor(w/2)*5); }          // elke 2 weken +5 sec: week 0-1 +0 … week 10-12 +25
function rtAdj(id){ return ((S.rtAdj||{})[id])||0; }                          // -10 … +15 op basis van haar feedback
function rtHold(step, w, id){ if(step.flow) return step.base; return Math.max(20, Math.min(75, step.base + rtPhase(w) + rtAdj(id))); }
function rtActive(w){ return w >= 5; }                                         // vanaf week 5 actief rekken
function rtTimeline(id, w){
  const R0 = ROUT[id], out = [];
  R0.steps.forEach((st, si)=>{
    const sec = rtHold(st, w, id), sides = st.sides ? ["links","rechts"] : [null];
    for(let s=1; s<=st.sets; s++) sides.forEach(sd=>{
      out.push({si, n:st.n, side:sd, set:s, sets:st.sets, sec, how:st.how, cue:st.cue, grp:st.grp,
        active: st.pnf && rtActive(w) ? "Actief rekken: 5 sec je achterste been aanspannen, ontspannen en iets verder zakken. 3 keer." : ""});
    });
  });
  return out;
}
const RT_PREP = 6; // seconden om te wisselen / klaar te gaan
function rtMinutes(id, w){ const tl = rtTimeline(id, w); return Math.round((tl.reduce((a,x)=>a+x.sec,0) + tl.length*RT_PREP)/60); }
function rtStepText(st, w, id){ const sec=rtHold(st,w,id); return `${st.sets>1?st.sets+" × ":""}${sec} sec${st.sides?" per kant":""}`; }
/* Welke routine hoort bij deze dag? */
function rtFor(d){
  if(!d) return null; const txt=(d.name+" "+d.sub);
  if(/mobiliteit/i.test(txt)) return "mob";
  if(d.type==="rust" && (!d.swapped || d.swapped==="rust")) return "rek";
  return null;
}
function rtCard(id, key, w){
  const R0=ROUT[id], done=(S.rt||{})[key+"-"+id], min=rtMinutes(id,w), ph=rtPhase(w)+rtAdj(id);
  return `<div class="rtcard${done?" done":""}">
    <div class="rt-h"><span class="rt-e">${R0.e}</span><div><b>${R0.n} · ${min} min</b><span>${done?"✓ Gedaan"+(done.feel!==undefined?" · "+RT_FEEL[done.feel][0]:""):"Nodig: "+R0.need}</span></div></div>
    <p class="small muted" style="margin:6px 0 10px">📈 Week ${w}: ${ph>0?"je houdt elke rek "+ph+" sec langer vast dan bij de start":"basistijden, rustig wennen"}${rtActive(w)&&id==="mob"?" · met actief rekken":""}. Stap voor stap met timer.</p>
    <button class="btn go" data-rt="${id}" data-rtkey="${key}">${done?"↻ Nog een keer":"▶ Start "+R0.n.toLowerCase()}</button>
    <details class="exlist"><summary><span class="s-main">📋 ${R0.steps.length} oefeningen<span class="s-sub">Bekijk wat je gaat doen</span></span></summary>
      ${R0.steps.map(st=>`<div class="rt-li">${rtThumb(st.n)}<div><b>${st.n}</b> <span class="muted">· ${rtStepText(st,w,id)}</span> ${rtVidLink(st.n)}<div class="small muted">${st.how}${rtFeelTxt(st.n)}</div></div></div>`).join("")}
    </details></div>`;
}
const RT_FEEL = [["Makkelijk","😌"],["Goed","🙂"],["Te pittig","😮‍💨"]];
/* ---- de speler ---- */
let RTS = null;
function rtBeep(f){ try{ const A=rtBeep.a||(rtBeep.a=new (window.AudioContext||window.webkitAudioContext)()); const o=A.createOscillator(), g=A.createGain(); o.frequency.value=f||880; g.gain.value=.08; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime+.18); }catch(e){} try{ navigator.vibrate && navigator.vibrate(120); }catch(e){} }
async function rtWake(on){ try{ if(on && "wakeLock" in navigator){ RTS.lock = await navigator.wakeLock.request("screen"); } else if(!on && RTS && RTS.lock){ RTS.lock.release(); RTS.lock=null; } }catch(e){} }
function openRoutine(id, key){
  const w = (()=>{ const ds=key? key : TODAY; for(let i=0;i<WEEKS.length;i++){ if(dayDates(i).some(d=>iso(d)===ds)) return i; } return curWeek(); })();
  RTS = {id, key:key||TODAY, w, tl:rtTimeline(id,w), i:0, phase:"intro", left:0, paused:false, t:null};
  $("rt").classList.add("on"); document.body.style.overflow="hidden"; history.pushState({rt:1},""); rtRender();
}
function rtClose(){ if(!RTS) return; clearInterval(RTS.t); if(RTS.stopMv) RTS.stopMv(); rtWake(false); RTS=null; $("rt").classList.remove("on"); $("rt").innerHTML=""; document.body.style.overflow=""; renderWeek(); if(typeof renderTrainingRt==="function") renderTrainingRt(); }
function rtStart(){ RTS.phase="prep"; RTS.left=RT_PREP; rtWake(true); rtRender(); rtTick(true); clearInterval(RTS.t); RTS.last=Date.now(); RTS.t=setInterval(()=>rtTick(false), 250); }
function rtTick(first){
  if(!RTS || RTS.paused) { if(RTS) RTS.last=Date.now(); return; }
  if(!first){ const now=Date.now(); RTS.left -= (now-RTS.last)/1000; RTS.last=now; }
  if(RTS.left <= 0){
    if(RTS.phase==="prep"){ RTS.phase="hold"; RTS.left=RTS.tl[RTS.i].sec; rtBeep(880); }
    else { RTS.i++; if(RTS.i>=RTS.tl.length){ rtFinish(); return; } RTS.phase="prep"; RTS.left=RT_PREP; rtBeep(660); }
  } else if(RTS.phase==="hold" && Math.ceil(RTS.left)===3 && RTS._b!==RTS.i){ RTS._b=RTS.i; rtBeep(520); }
  rtUpdate();
}
function rtJump(d){ if(!RTS) return; RTS.i=Math.max(0, Math.min(RTS.tl.length-1, RTS.i+d)); RTS.phase="prep"; RTS.left=RT_PREP; rtUpdate(); }
function rtFinish(){ clearInterval(RTS.t); rtWake(false); if(RTS.stopMv){ RTS.stopMv(); RTS.stopMv=null; } RTS.phase="done"; rtBeep(990); setTimeout(()=>rtBeep(1320),200); rtRender(); }
function rtSave(feel){
  const id=RTS.id, key=RTS.key, k=key+"-"+id; S.rt=S.rt||{}; S.rt[k]={id, at:Date.now(), feel};
  // niveau: makkelijk → volgende keer +5 sec, te pittig → -5 sec
  S.rtAdj=S.rtAdj||{}; if(feel===0) S.rtAdj[id]=Math.min(15,(S.rtAdj[id]||0)+5); if(feel===2) S.rtAdj[id]=Math.max(-10,(S.rtAdj[id]||0)-5);
  const m={}; ["splitL","splitR","squat"].forEach(f=>{ const el=document.querySelector(`#rt [data-meas="${f}"]`); if(el && el.value!=="") m[f]=el.value; });
  if(Object.keys(m).length){ S.meas=S.meas||{}; S.meas[key]=Object.assign(S.meas[key]||{}, m); }
  // rustdag met rekroutine = dag gedaan
  const wi=RTS.w, di=dayDates(wi).findIndex(d=>iso(d)===key), d=di>=0?effDay(wi,di):null;
  if(d && d.type==="rust" && !S.days[key]){ S.days[key]=true; syncDay(key, syncName(d,key), wi); }
  save(); enqueue("Trainingen", k, [key, wi, ROUT[id].n+" ("+rtMinutes(id,wi)+" min)", "ja", ""]);
  if(m.splitL||m.splitR||m.squat) enqueue("Trainingen", key+"-meting", [key, wi, "Meting: spagaat L "+(m.splitL||"-")+" cm · R "+(m.splitR||"-")+" cm · squat "+(m.squat||"-"), "ja", ""]);
  syncBackup(); celebrate(); rtClose();
}
const RTI = {
  prev:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zM19 6v12l-9-6z"/></svg>',
  next:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM5 6v12l9-6z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
const BACK_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
function rtRender(){
  const el=$("rt"); if(!RTS){ el.innerHTML=""; return; } const R0=ROUT[RTS.id], tl=RTS.tl, w=RTS.w;
  if(RTS.stopMv){ RTS.stopMv(); RTS.stopMv=null; } RTS.shown=null;
  if(RTS.phase==="intro"){
    el.innerHTML=`<div class="rt-in rt-pad"><div class="kicker" style="margin-top:6px">${R0.e} ${R0.when}</div><h2 style="margin:4px 0 2px">${R0.n} · ${rtMinutes(RTS.id,w)} min</h2>
      <p class="small muted">Nodig: ${R0.need}. Leg je telefoon naast je op de mat: de app telt af, piept bij elke wissel en het poppetje doet het voor.</p>
      <div class="tip">📈 <b>Week ${w}:</b> ${rtPhase(w)>0?"je houdt de rekken "+rtPhase(w)+" sec langer vast dan in week 0":"basistijden, rustig wennen"}${rtAdj(RTS.id)?` · ${rtAdj(RTS.id)>0?"+":""}${rtAdj(RTS.id)} sec op jouw niveau`:""}${rtActive(w)&&RTS.id==="mob"?" · met actief rekken bij de halve spagaat":""}.</div>
      <div class="rt-list">${R0.steps.map((st,i)=>`<div class="rt-li">${rtThumb(st.n)}<div style="flex:1"><b>${i+1}. ${st.n}</b><div class="small muted">${rtStepText(st,w,RTS.id)}</div></div>${rtVidLink(st.n)}</div>`).join("")}</div>
      <p class="small muted" style="margin-top:8px">🎥 = echte video zonder reclame (Hinge Health of MuscleWiki, Engels). Bij Hinge Health: eerste keer cookies → “Accept Only Necessary”; hun eigen knoppen (“Check eligibility”) kun je negeren.</p>
      <p class="small muted" style="text-align:center;margin-top:10px">Rekken mag trekken, nooit pijn doen. Adem rustig door.</p></div>
      <div class="rt-dock"><button class="rt-sec" data-rtx>${BACK_SVG} Terug</button><button class="rt-main" data-rtgo>▶ Start</button></div>`;
  } else if(RTS.phase==="done"){
    el.innerHTML=`<div class="rt-in"><div style="text-align:center;margin:18px 0 8px"><div style="font-size:2.4rem">✨</div><h2 class="h-c" style="margin:6px 0">${R0.n} klaar</h2><p class="muted small">Lekker gedaan. Hoe voelde het?</p></div>
      ${RTS.id==="mob"?`<div class="card"><b>Meting (optioneel, 1× per week)</b><p class="small muted" style="margin:4px 0 10px">Spagaat op blokken: afstand van je heup/kruis tot de vloer, per kant. Hoe kleiner, hoe beter. Squat: hoe diep kom je met je hielen aan de grond?</p>
        <div class="runf"><div><label>Spagaat links (cm)</label><input type="number" inputmode="numeric" data-meas="splitL" placeholder="bijv. 30"></div><div><label>Spagaat rechts (cm)</label><input type="number" inputmode="numeric" data-meas="splitR" placeholder="bijv. 32"></div></div>
        <div class="runf"><div style="flex:1"><label>Diepe squat</label><select data-meas="squat"><option value="">–</option><option>hielen los</option><option>hielen net aan grond</option><option>diep, hielen plat</option></select></div></div>
        ${rtMeasTrend()}</div>`:""}
      <div class="rt-feel">${RT_FEEL.map((f,i)=>`<button data-rtfeel="${i}"><span>${f[1]}</span>${f[0]}</button>`).join("")}</div>
      <p class="small muted" style="text-align:center;margin-top:8px">Makkelijk = volgende keer iets langer vasthouden. Te pittig = iets korter.</p></div>`;
  } else {
    el.innerHTML=`<div class="rt-in rt-run rt-pad"><div class="rt-top"><span class="small muted" id="rtCount"></span><span class="small muted">${R0.n}</span></div>
      <div class="rt-bar"><i id="rtBar"></i></div>
      <div class="rt-stage" id="rtStage"></div>
      <div class="kicker" style="text-align:center" id="rtGrp"></div>
      <h2 class="rt-name" id="rtName"></h2>
      <div class="rt-side" id="rtSide"></div><div class="rt-feelhere" id="rtFeelHere"></div>
      <div class="rt-ring" id="rtRing"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="9"/><circle id="rtArc" cx="100" cy="100" r="86" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(2*Math.PI*86).toFixed(1)}" transform="rotate(-90 100 100)"/></svg><div class="rt-num"><span id="rtNum"></span><small id="rtLab"></small></div></div>
      <div class="rt-how" id="rtHow"></div><div id="rtVid"></div>
      <div class="cue" style="margin-top:10px"><span class="cue-t">Denk aan</span><span id="rtCue"></span></div>
      <div id="rtActive"></div>
      <p class="small muted" style="text-align:center;margin-top:10px" id="rtNext"></p></div>
      <div class="rt-dock"><button class="rt-sec rt-x" data-rtx aria-label="Stoppen">${RTI.x}<span>Stop</span></button><button class="rt-sec" data-rtj="-1" aria-label="Vorige oefening">${RTI.prev}</button><button class="rt-main" data-rtp id="rtPP"></button><button class="rt-sec" data-rtj="1" aria-label="Volgende oefening">${RTI.next}</button></div>`;
    rtUpdate();
  }
  el.querySelectorAll("[data-rtx]").forEach(b=>b.onclick=()=>{ if(RTS && RTS.phase!=="intro" && RTS.phase!=="done"){ confirmStop(); return; } history.state&&history.state.rt ? history.back() : rtClose(); });
  const go=el.querySelector("[data-rtgo]"); if(go) go.onclick=()=>{ rtStart(); };
  el.querySelectorAll("[data-rtj]").forEach(b=>b.onclick=()=>rtJump(+b.dataset.rtj));
  const pp=el.querySelector("[data-rtp]"); if(pp) pp.onclick=()=>{ RTS.paused=!RTS.paused; RTS.last=Date.now(); rtUpdate(); };
  el.querySelectorAll("[data-rtfeel]").forEach(b=>b.onclick=()=>rtSave(+b.dataset.rtfeel));
}
/* Alleen de getallen bijwerken; het poppetje wisselt alleen bij een nieuwe stap */
function rtUpdate(){
  if(!RTS || (RTS.phase!=="prep" && RTS.phase!=="hold") || !$("rtNum")) return;
  const tl=RTS.tl, st=tl[RTS.i], next=tl[RTS.i+1], prep=RTS.phase==="prep", total=prep?RT_PREP:st.sec, left=Math.max(0,Math.ceil(RTS.left)), frac=Math.max(0,Math.min(1,RTS.left/total)), C=2*Math.PI*86;
  if(RTS.shown!==RTS.i){ RTS.shown=RTS.i;
    if(RTS.stopMv) RTS.stopMv(); const k=RT_MV[st.n]; RTS.stopMv = k ? mvPlay($("rtStage"), k) : null;
    if(k){ const sv=$("rtStage").querySelector("svg"); if(sv) sv.setAttribute("viewBox", mvBox(MOVES[k], 1.75)); }
    $("rtStage").classList.toggle("mirror", st.side==="rechts");
    $("rtName").textContent=st.n; $("rtGrp").textContent=st.grp; { const mm=MOVES[RT_MV[st.n]]; $("rtFeelHere").innerHTML = mm&&mm.feel ? `<i></i><span>Voel je: <b>${mm.feel.label}</b></span>` : ""; } $("rtHow").textContent=st.how; $("rtCue").textContent=st.cue;
    $("rtSide").innerHTML=(st.side?`<span class="rt-pill">${st.side==="links"?"Linkerkant":"Rechterkant"}</span>`:"")+(st.sets>1?`<span class="rt-round">ronde ${st.set} van ${st.sets}</span>`:"");
    $("rtVid").innerHTML=rtVid(st.n)?`<a class="rt-vid rt-vid-big" href="${rtVid(st.n)}" target="_blank" rel="noopener" data-rtvid>🎥 Bekijk echte video <span>(timer pauzeert)</span></a>${RT_VNOTE[st.n]?`<div class="small muted" style="margin-top:6px;text-align:center">${RT_VNOTE[st.n]}</div>`:""}`:"";
    $("rtActive").innerHTML=st.active?`<div class="tip" style="margin-top:8px">💪 ${st.active}</div>`:"";
    $("rtNext").textContent=next?`Hierna: ${next.n}${next.side?" · "+next.side:""}`:"Laatste stap!";
    $("rtCount").textContent=`Stap ${RTS.i+1} van ${tl.length}`; $("rtBar").style.width=(RTS.i/tl.length*100).toFixed(1)+"%";
  }
  $("rtNum").textContent=left; $("rtLab").textContent=prep?(st.side&&st.set===1&&st.side==="rechts"?"wissel van kant":"klaar maken"):"sec";
  $("rtRing").classList.toggle("prep",prep); $("rtArc").setAttribute("stroke-dashoffset",(C*(1-frac)).toFixed(1));
  $("rtPP").innerHTML = RTS.paused ? RTI.play+"<span>Verder</span>" : RTI.pause+"<span>Pauze</span>";
}
function confirmStop(){ if(document.querySelector("#rt .rt-stop")) return; RTS.paused=true; rtUpdate();
  const bar=document.createElement("div"); bar.className="rt-stop"; bar.innerHTML=`<b>Stoppen?</b><span class="small muted">Wat je gedaan hebt telt ook. Je kunt later opnieuw beginnen.</span><button class="bk-go" data-s="1">Doorgaan</button><button class="bk-later" data-s="0">Stoppen</button>`;
  $("rt").appendChild(bar); bar.querySelector('[data-s="1"]').onclick=()=>{ bar.remove(); RTS.paused=false; RTS.last=Date.now(); rtUpdate(); };
  bar.querySelector('[data-s="0"]').onclick=()=>{ bar.remove(); history.state&&history.state.rt ? history.back() : rtClose(); }; }
function rtMeasTrend(){ const ks=Object.keys(S.meas||{}).sort(); if(!ks.length) return ""; const f=S.meas[ks[0]], l=S.meas[ks[ks.length-1]];
  return `<p class="small muted" style="margin-top:8px">Eerste meting (${ks[0].slice(8)}-${ks[0].slice(5,7)}): L ${f.splitL||"-"} · R ${f.splitR||"-"} cm${ks.length>1?` · laatste: L ${l.splitL||"-"} · R ${l.splitR||"-"} cm`:""}</p>`; }
window.addEventListener("popstate", ()=>{ if(RTS && !(history.state&&history.state.rt)) rtClose(); });
document.addEventListener("click", e=>{ const a=e.target.closest("[data-rtvid]"); if(!a) return; e.stopPropagation(); if(RTS && (RTS.phase==="hold"||RTS.phase==="prep")){ RTS.paused=true; rtUpdate(); } }, true);
document.addEventListener("click", e=>{ const b=e.target.closest("[data-rt]"); if(!b) return; e.preventDefault(); e.stopPropagation(); openRoutine(b.dataset.rt, b.dataset.rtkey||TODAY); }, true);

function renderTrainingRt(){ const el=$("trainRt"); if(!el) return; const w=curWeek();
  el.innerHTML = rtCard("rek", TODAY, w) + rtCard("mob", TODAY, w) + `<p class="small muted" style="margin-top:6px">Elke week ga je iets langer vasthouden. Na elke routine geef je aan hoe het voelde: dan past de app de tijden aan jouw niveau aan.</p>` + (Object.keys(S.meas||{}).length?`<div class="card small"><b>📏 Je spagaat-metingen</b>${Object.keys(S.meas).sort().map(k=>`<div>${k.slice(8)}-${k.slice(5,7)}: links ${S.meas[k].splitL||"-"} cm · rechts ${S.meas[k].splitR||"-"} cm${S.meas[k].squat?" · squat: "+S.meas[k].squat:""}</div>`).join("")}</div>`:""); }
