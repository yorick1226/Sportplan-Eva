/* Eva's sportplan · GROEI: overzicht bovenaan de tab Groei (id tab-training).
   Alles uit data die er al is: S.days, S.extra, S.runs, S.swap, S.meas. Geen gewicht, geen kcal.
   Grafieken in één kleur (inkt) met de waarden erbij geschreven: leesbaar zonder kleurzien, ook zonder tikken. */

const EASY_PACE = 5.75;            // min/km: 5:45 of langzamer telt als rustig (beslissing Yorick, dec 2026)
const HARD_RUN = /interval|fartlek|heuvel|tempo|10 ?km|race|op gevoel|wedstrijd/i;
const GLETTER = {kracht:"K", loop:"L", pilates:"P", tennis:"T", rust:"R"};

/* Weken die meetellen: vrijgegeven en niet in de toekomst. */
function growthWeeks(){
  const now = curWeek(), out = [];
  for (let w=0; w<WEEKS.length && w<=now; w++) if (!isLocked(w)) out.push(w);
  return out;
}
/* Per week: gedane trainingen (geen rustdagen, extra's tellen mee behalve wandelen), km en loopjes. */
function growthWeek(w){
  const ds = dayDates(w), days = [];
  let n = 0, km = 0; const runs = [];
  WEEKS[w].days.forEach((d0,i)=>{
    const key = iso(ds[i]), d = effDay(w,i), done = !!S.days[key];
    const xs = ((S.extra||{})[key]||[]);
    if (done && d.type!=="rust") n++;
    n += xs.filter(x=>x.t!=="wandel").length;
    const r = (S.runs||{})[key];
    if (r && +r.km>0){ km += +r.km; if (+r.min>0) runs.push({key, km:+r.km, min:+r.min, easy: !HARD_RUN.test(d.name+" "+(d.sub||"")), name:d.name}); }
    xs.forEach(x=>{ if (x.t==="loop" && +x.km>0){ km += +x.km; if (+x.min>0) runs.push({key, km:+x.km, min:+x.min, easy:true, name:"Extra loop"}); } });
    days.push({key, type: done ? d.type : null, planned: d.type, extra: xs.length, future: key > TODAY});
  });
  return {w, n, km: Math.round(km*10)/10, runs, days};
}
function streak(G){
  /* Weken op rij met minstens 3 trainingen. De lopende week telt mee zodra hij 3 haalt, en breekt de reeks niet zolang hij nog loopt. */
  let s = 0; const now = curWeek();
  for (let j=G.length-1; j>=0; j--){
    const g = G[j];
    if (g.n >= 3) s++;
    else if (g.w === now) continue;
    else break;
  }
  return s;
}
const fmtPace = p => Math.floor(p)+":"+String(Math.round((p-Math.floor(p))*60)).padStart(2,"0");

function renderGrowth(){
  const el = $("growth"); if (!el) return;
  const G = growthWeeks().map(growthWeek);
  const total = G.reduce((a,g)=>a+g.n,0), km = Math.round(G.reduce((a,g)=>a+g.km,0)*10)/10, st = streak(G);
  const runs = G.flatMap(g=>g.runs);
  let h = `<div class="gstats">
    <div><b>${total}</b><span>trainingen</span></div>
    <div><b>${st}</b><span>${st===1?"week":"weken"} op rij 3+</span></div>
    <div><b>${String(km).replace(".",",")}</b><span>km gelopen</span></div></div>`;

  /* Kalender: per week een rij, per dag een vakje met een letter (K kracht, L loop, P pilates, T tennis, R rust). */
  let cal = `<h3 class="gh">Je weken</h3><div class="gcal" role="table" aria-label="Kalender van gedane trainingen">
    <div class="gc-row gc-head" role="row"><span></span>${["ma","di","wo","do","vr","za","zo"].map(d=>`<span role="columnheader">${d}</span>`).join("")}<span>✓</span></div>
    ${G.map(g=>`<div class="gc-row${g.w===curWeek()?" now":""}" role="row"><span class="gc-w">wk ${g.w}</span>${g.days.map(d=>{
      const L = d.type ? (GLETTER[d.type]||"•") : "";
      const cls = d.type ? (d.type==="rust" ? "r" : "on") : (d.future ? "f" : (d.planned==="rust" ? "r0" : "x"));
      return `<span role="cell" class="gc ${cls}" title="${d.key}">${L}${d.extra?`<i>+</i>`:""}</span>`; }).join("")}<span class="gc-n">${g.n}</span></div>`).join("")}
  </div><p class="small muted gleg">K kracht · L loop · P pilates · T tennis · R rust · <i>+</i> extra. Leeg vakje = gepland, nog niet afgevinkt.</p>`;

  /* Hoe je week voelde: Eva's eigen cijfer (1–10) uit de zondagse check-in. Alleen tonen, niets uitrekenen of beoordelen. */
  const F = G.map(g=>({w:g.w, v:(S.ci||{})[g.w+"-core-score"]})).filter(x=>x.v);
  let feel = ""; if (F.length) feel = `<h3 class="gh">Hoe je week voelde</h3><div class="gfeel" role="list">${F.map(x=>`<div role="listitem" aria-label="Week ${x.w}: ${x.v} van 10"><b>${x.v}</b><span>wk ${x.w}</span></div>`).join("")}</div>
    <p class="small muted">Je eigen cijfer uit de check-in op zondag (1 tot 10).</p>`;

  /* Lopen: km per week, en tempo van de rustige loopjes. */
  let run = `<h3 class="gh">Lopen</h3>`;
  if (!km) run += `<p class="small muted">Vul na een loopje je afstand en tijd in (Week → de loopdag). Dan zie je hier je kilometers en je tempo.</p>`;
  else {
    const mx = Math.max(...G.map(g=>g.km), 1);
    run += `<div class="gbars" role="img" aria-label="Kilometers per week">${G.map(g=>`<div><span class="gv">${g.km?String(g.km).replace(".",","):""}</span><i style="height:${g.km?Math.max(4,g.km/mx*100):0}%"></i><span class="gx">${g.w}</span></div>`).join("")}</div>
      <p class="small muted" style="margin-top:4px">Kilometers per week (onder: weeknummer).</p>`;
    const easy = runs.filter(r=>r.easy);
    if (easy.length){
      const ok = easy.filter(r=>r.min/r.km >= EASY_PACE).length;
      run += `<div class="gpace">${easy.slice(-8).map(r=>{ const p=r.min/r.km, slow=p>=EASY_PACE;
        return `<div class="gp-row"><span>${r.key.slice(8)}-${r.key.slice(5,7)}</span><span class="gp-bar"><i style="width:${Math.min(100,Math.max(8,(p-4)/4*100))}%" class="${slow?"":"fast"}"></i><em style="left:${(EASY_PACE-4)/4*100}%"></em></span><b>${fmtPace(p)}</b></div>`; }).join("")}</div>
        <p class="small muted">Tempo van je rustige loopjes (min per km). Het streepje is ${fmtPace(EASY_PACE)}: daar of langzamer is echt rustig. <b style="color:var(--ink)">${ok} van de ${easy.length}</b> ${ok===1?"was":"waren"} rustig.</p>`;
    }
  }

  /* Lenigheid: spagaat uit de metingen bij de routines. */
  let flex = "";
  const mk = Object.keys(S.meas||{}).sort().filter(k=>S.meas[k].splitL||S.meas[k].splitR);
  if (mk.length){
    const f = S.meas[mk[0]], l = S.meas[mk[mk.length-1]];
    const dl = (a,b)=> (a&&b) ? (+b-+a) : null, show = v => v===null ? "" : ` <span class="muted">(${v<0 ? Math.abs(v)+" cm dieper" : v>0 ? v+" cm hoger" : "gelijk"})</span>`;
    flex = `<h3 class="gh">Lenigheid</h3><table class="gtab"><tr><th></th><th>Eerste</th><th>Laatste</th></tr>
      <tr><td>Spagaat links</td><td>${f.splitL||"-"} cm</td><td>${l.splitL||"-"} cm${mk.length>1?show(dl(f.splitL,l.splitL)):""}</td></tr>
      <tr><td>Spagaat rechts</td><td>${f.splitR||"-"} cm</td><td>${l.splitR||"-"} cm${mk.length>1?show(dl(f.splitR,l.splitR)):""}</td></tr></table>
      <p class="small muted">Afstand van je kruis tot de vloer: kleiner is beter. ${mk.length} ${mk.length===1?"meting":"metingen"}, van ${mk[0].slice(8)}-${mk[0].slice(5,7)} tot ${mk[mk.length-1].slice(8)}-${mk[mk.length-1].slice(5,7)}.</p>`;
  }
  /* Volgorde zoals Eva koos (vragenlijst dec 2026): sterker, conditie, lenigheid, berichten van Yorick; daarna de rest. */
  el.innerHTML = h + growthStrong() + run + flex + growthYorick(G) + cal + feel;
}
/* Sterker: per oefening je zwaarste set de eerste keer en de laatste keer. Alleen haar eigen logs tonen, geen oordeel. */
function growthStrong(){
  const kg = v => parseFloat(String(v||"").replace(",", ".")) || 0;
  const top = e => (e.sets||[]).filter(z=>z && +z.r>0 && kg(z.kg)>0).sort((a,b)=>kg(b.kg)-kg(a.kg) || +b.r-+a.r)[0];
  const fmt = z => String(z.kg).replace(".", ",")+" kg × "+z.r;
  const rows = Object.keys(EX).filter(k=>!EX[k].nokg && (S.logs[k]||[]).length).map(k=>{
    const L = (S.logs[k]||[]).filter(top).slice().sort((a,b)=>String(a.iso||a.key).localeCompare(String(b.iso||b.key)));
    return L.length>1 ? {k, n:EX[k].n, f:top(L[0]), l:top(L[L.length-1]), c:L.length} : null; }).filter(Boolean).slice(0,10);
  if (!rows.length) return `<h3 class="gh">Sterker</h3><p class="small muted">Log je sets in de sportschool. Vanaf de tweede keer zie je hier per oefening je eerste en je laatste zwaarste set.</p>`;
  return `<h3 class="gh">Sterker</h3><table class="gtab"><tr><th></th><th>Eerste keer</th><th>Laatste keer</th></tr>${rows.map(x=>`<tr><td>${esc(x.n)}</td><td>${esc(fmt(x.f))}</td><td>${esc(fmt(x.l))}</td></tr>`).join("")}</table>
    <p class="small muted">Je zwaarste set per oefening, de eerste en de laatste keer dat je hem logde.</p>`;
}
/* Van Yorick: zijn openingsbericht van elke week die al geweest is, nieuwste eerst. Alleen tekst die Yorick zelf schreef (MSG). */
function growthYorick(G){
  const M = G.map(g=>g.w).filter(w=>MSG[w]).reverse();
  if (!M.length) return "";
  const item = w => `<div class="gmsg"><span class="gmsg-w">Week ${w}</span><p>${esc(MSG[w])}</p></div>`;
  return `<h3 class="gh">Van Yorick</h3>${M.slice(0,2).map(item).join("")}${M.length>2?`<details class="gmsg-more"><summary>Eerdere berichten (${M.length-2})</summary>${M.slice(2).map(item).join("")}</details>`:""}`;
}
