/* Eva's sportplan · LOGGER: een training loggen (sets in S.logs, vlaggen in S.flags), rusttimer, records en logboek. */
/* ======================= LOGGER ======================= */
let LOGCTX = null;
function lastLog(k, beforeKey){
  const arr = (S.logs[k]||[]).filter(e=>e.key!==beforeKey);
  return arr.length ? arr[arr.length-1] : null;
}
function topReps(reps){ const m = String(reps).match(/(\d+)\D*$/); return m? +m[1] : null; }
function openLogger(w, di){
  if(!$("modal").classList.contains("on") && !(history.state&&history.state.logger)) history.pushState({logger:1},"");
  const d = effDay(w, di), key = iso(dayDates(w)[di]), list = sesList(d, w);
  LOGCTX = {w, di, key};
  $("mTitle").textContent = SESSNAME[d.session] + " · " + fmt(dayDates(w)[di]);
  $("mBody").innerHTML = `<div class="lv-bar"><div class="lv-seg" role="group" aria-label="Weergave"><button data-lv="lijst" aria-pressed="true">Alle sets</button><button data-lv="een" aria-pressed="false">Eén set, groot</button></div><div class="lv-beads" id="lvBeads" role="img"></div></div><div id="oneV" aria-live="polite"></div><details style="margin-bottom:12px"><summary><span class="s-main">Warming-up · ${d.session==="C"?"3":"8"} min<span class="s-sub">Tik af wat je gedaan hebt</span></span></summary><div class="dbody" id="wu"></div></details><div class="tip"> Vul per set je gewicht en herhalingen in en tik ✓ als de set klaar is. Dan start de rusttimer vanzelf.</div>` + list.map(k=>{
    const x = EX[k], t = targetFor(k,w,d.opts), prev = lastLog(k,key), fl = ((S.flags||{})[key]||{})[k]||{};
    const cur = (S.logs[k]||[]).find(e=>e.key===key);
    let prevTxt = "Nog geen vorige keer. Begin licht en vind je startgewicht.", sugg = "";
    if (prev){
      prevTxt = "Vorige keer ("+prev.date+"): " + prev.sets.filter(s=>s.r).map(s=> (x.nokg?"":(s.kg||0)+" kg × ")+s.r).join(" · ");
      const top = topReps(t.reps), done = prev.sets.filter(s=>s.r);
      if (t.progressie==="geen") sugg = "";
      else if (t.progressie==="vasthouden") sugg = done.length ? (x.nokg ? " Deze week: zelfde als vorige keer, rustig." : " Deze week: zelfde gewicht als vorige keer, niet zwaarder. Het mag licht voelen.") : "";
      else if (!x.nokg && top && done.length && done.every(s=>+s.r>=top)) sugg = " Alle sets "+top+" gehaald: probeer nu de kleinste stap zwaarder (+1–2 kg) en begin weer onderaan.";
      else if (!x.nokg && done.length) sugg = " Probeer bij dezelfde kg 1 herhaling meer dan vorige keer.";
      else if (x.nokg && done.length) sugg = " Probeer 1 herhaling of een paar seconden meer.";
    }
    const pkg = prev ? (prev.sets.find(s=>s.kg)||{}).kg || "" : "";
    let rows = `<div class="setrow hdr"><span>Set</span><span>${x.nokg?'':'kg'}</span><span>${x.nokg?'herh./sec':'herh.'}</span><span></span></div>`;
    for (let s=0; s<t.sets; s++){
      const cs = cur && cur.sets[s] ? cur.sets[s] : {};
      rows += `<div class="setrow"><span class="sn">${s+1}</span>${x.nokg?'<span></span>':`<input type="number" inputmode="decimal" step="0.5" data-k="${k}" data-s="${s}" data-f="kg" value="${cs.kg||''}" placeholder="${pkg}">`}<input type="number" inputmode="numeric" data-k="${k}" data-s="${s}" data-f="r" value="${cs.r||''}" placeholder="${(t.reps.match(/\d+/)||[''])[0]}"><button class="sok${cs.ok?' on':''}" data-k="${k}" data-s="${s}" aria-pressed="${!!cs.ok}" aria-label="Set ${s+1} gedaan">✓</button></div>`;
    }
    return `<div class="lx${fl.skip?' skipped':''}" id="lx-${k}"><div class="lx-h"><span class="ex-n" style="background:var(--${x.t})">${k}</span><span class="ex-name"><b>${x.n}</b></span><button class="vid" data-mv="${k}" aria-label="Bekijk de beweging">▶ Bekijk</button></div>${cueHTML(k, LOGCTX&&LOGCTX.key)}
      <div class="exopts"><button data-opt="alt" data-k="${k}" class="${fl.alt?'on':''}">Bezet</button><button data-opt="skip" data-k="${k}" class="${fl.skip?'on':''}">⏭ Overslaan</button><button data-opt="pain" data-k="${k}" class="${fl.pain?'on warn':''}">Niet goed</button></div>
      ${fl.alt&&ALT[k]?`<div class="altbox">Doe in plaats hiervan: <b>${ALT[k]}</b>. Log het gewoon hieronder; het telt niet mee voor je records.</div>`:""}
      ${fl.pain?`<input type="text" class="painnote" data-k="${k}" placeholder="Wat voelde niet goed? (bv. enkel rechts, onderrug)" value="${esc(fl.note||'')}"><div class="small muted painhelp">Pijn is een stopteken: doe deze oefening lichter of sla hem over. Yorick ziet dit zondag.</div>`:""}
      <div class="target"><span>${ic("target")} ${t.sets} × ${t.reps}</span><span>${ic("clock")} rust ${fmtSec(t.rest)}</span>${x.t==='kracht'?'<span>RPE '+t.rpe+'</span>':''}</div>
      ${EQ[k]?`<details class="eqd"><summary>Welk apparaat / hoe instellen?</summary><div class="small" style="padding:6px 2px">${EQ[k]}</div></details>`:""}
      <div class="prev">${prevTxt}</div>${prev&&prev.sets.some(z=>z&&z.r)?`<button class="same" data-same="${k}">Zelfde als vorige keer</button>`:""}${sugg?`<div class="sugg">${sugg}</div>`:""}${rows}
      ${SUPER[k]?`<div class="small muted supernote">${SUPER[k]}</div>`:""}
      <input type="text" class="setting" data-set="${k}" placeholder="Instelling onthouden (bv. stoel 4, rugleuning 2)" value="${esc((S.mset||{})[k]||'')}" style="margin-top:10px;font-size:.85rem">
      <button class="restbtn" data-rest="${t.rest}" data-name="${x.n}">Start rust (${fmtSec(t.rest)})</button></div>`;
  }).join("") + `<div class="card small" style="margin-top:6px"><b>Cooling-down · ${d.session==="C"?"3":"5"} min</b><ol style="margin:6px 0 4px;padding-left:18px">${(d.session==="C"?WUCD.pilates.cd:WUCD.kracht.cd).map(x=>`<li>${x}</li>`).join("")}</ol>Daarna: eten binnen een uur.</div><div class="card"><b>Hoe zwaar was deze training?</b><div class="dots" id="srpe" style="max-width:none!important;justify-content:flex-start;margin-top:8px"></div><div class="small muted" style="margin-top:6px">1 = heel licht · 10 = alles gegeven</div></div><button class="btn go" id="mDone">Training klaar ✓</button>`;
  $("mBody").querySelectorAll("input").forEach(inp=>inp.addEventListener("input",()=>setVal(inp.dataset.k,+inp.dataset.s,inp.dataset.f,inp.value)));
  $("mBody").querySelectorAll(".sok").forEach(b=>b.addEventListener("click",()=>{
    const on = !b.classList.contains("on"); b.classList.toggle("on",on); b.setAttribute("aria-pressed",String(on)); setVal(b.dataset.k,+b.dataset.s,"ok",on); lvBeads();
    // fill placeholder kg if empty
    const kgIn = $("mBody").querySelector(`input[data-k="${b.dataset.k}"][data-s="${b.dataset.s}"][data-f="kg"]`);
    const prevSetKg = $("mBody").querySelector(`input[data-k="${b.dataset.k}"][data-s="${+b.dataset.s-1}"][data-f="kg"]`);
    if (on && kgIn && !kgIn.value && prevSetKg && prevSetKg.value) kgIn.placeholder = prevSetKg.value;
    if (on && kgIn && !kgIn.value && kgIn.placeholder){ kgIn.value = kgIn.placeholder; setVal(b.dataset.k,+b.dataset.s,"kg",kgIn.value); }
    const rIn = $("mBody").querySelector(`input[data-k="${b.dataset.k}"][data-s="${b.dataset.s}"][data-f="r"]`);
    if (on && rIn && !rIn.value && rIn.placeholder){ rIn.value = rIn.placeholder; setVal(b.dataset.k,+b.dataset.s,"r",rIn.value); }
    if (on){
      const k=b.dataset.k, x=EX[k], prev=bestOf(k, LOGCTX.key), e=(S.logs[k]||[]).find(z=>z.key===LOGCTX.key), st=e&&e.sets[+b.dataset.s];
      startTimer(x.r, x.n); syncSession(LOGCTX.key);
      const isAlt=(((S.flags||{})[LOGCTX.key]||{})[k]||{}).alt;
      if (!isAlt && prev && st && st.r && (x.nokg || st.kg) && setScore(x,st) > prev.sc){ S.newpr=S.newpr||{}; S.newpr[k]=LOGCTX.key; save(); enqueue("Records", k, [x.n, x.nokg? st.r : st.kg+" kg × "+st.r, e.date]); celebrate("Nieuw record"); }
    }
  }));
  const WU = (d.session==="C" ? WUCD.pilates.wu : WUCD.kracht.wu);
  S.wu = S.wu || {}; const wuk = LOGCTX.key;
  $("wu").innerHTML = WU.map((w,i)=>`<div class="chk${(S.wu[wuk]||{})[i]?' on':''}" data-i="${i}"><i>✓</i>${w}</div>`).join("");
  $("wu").querySelectorAll(".chk").forEach(c=>c.addEventListener("click",()=>{ S.wu[wuk]=S.wu[wuk]||{}; S.wu[wuk][c.dataset.i]=!S.wu[wuk][c.dataset.i]; save(); c.classList.toggle("on"); }));
  $("mBody").querySelectorAll("[data-opt]").forEach(bt=>bt.addEventListener("click",()=>{
    S.flags=S.flags||{}; const f=S.flags[LOGCTX.key]=S.flags[LOGCTX.key]||{}; const e=f[bt.dataset.k]=f[bt.dataset.k]||{};
    e[bt.dataset.opt]=!e[bt.dataset.opt]; save(); const y=$("modal").scrollTop; openLogger(LOGCTX.w, LOGCTX.di); $("modal").scrollTop=y;
    if (bt.dataset.opt==="skip" && e.skip) toast("Overgeslagen. Geen probleem.");
  }));
  $("mBody").querySelectorAll(".painnote").forEach(inp=>inp.addEventListener("input",()=>{ S.flags[LOGCTX.key][inp.dataset.k].note=inp.value; save(); }));
  $("mBody").querySelectorAll(".setting").forEach(inp=>inp.addEventListener("input",()=>{ S.mset=S.mset||{}; S.mset[inp.dataset.set]=inp.value; save(); }));
  $("mBody").querySelectorAll("[data-same]").forEach(b=>b.addEventListener("click",()=>sameAsLast(b.dataset.same)));
  $("mBody").querySelectorAll(".restbtn").forEach(b=>b.addEventListener("click",()=>startTimer(+b.dataset.rest,b.dataset.name)));
  S.srpe=S.srpe||{};
  const paintR=()=>{ $("srpe").innerHTML=[1,2,3,4,5,6,7,8,9,10].map(n=>`<div class="dot${S.srpe[key]===n?' on':''}" data-n="${n}">${n}</div>`).join(""); $("srpe").querySelectorAll(".dot").forEach(o=>o.addEventListener("click",()=>{ S.srpe[key]=+o.dataset.n; save(); paintR(); })); };
  paintR();
  $("mDone").addEventListener("click",()=>{ S.days[key]=true; save(); syncSession(key); syncDay(key, d.name, w); syncBackup(); closeLogger(); celebrate(); startFuel(); show("week"); renderDayDone(true); });
  $("modal").classList.add("on"); document.body.style.overflow="hidden"; $("modal").scrollTop=0; lvApply();
}
function setVal(k,s,f,v){
  const {w,key} = LOGCTX; S.logs[k] = S.logs[k]||[];
  let e = S.logs[k].find(x=>x.key===key);
  if (!e){ e = {key, week:w, date: fmt(dayDates(w)[LOGCTX.di]), iso: iso(dayDates(w)[LOGCTX.di]), sets:[]}; S.logs[k].push(e); S.logs[k].sort((a,b)=>a.iso<b.iso?-1:1); }
  e.sets[s] = e.sets[s]||{}; e.sets[s][f] = v; save();
}
function closeLogger(fromPop){
  $("bk").classList.remove("on");
  if(!$("modal").classList.contains("on")) return;
  $("modal").classList.remove("on"); document.body.style.overflow=""; document.body.classList.remove("lv-on"); stopTimer(); renderWeek(); renderLogbook();
  if(!fromPop && history.state && history.state.logger){ closeLogger._skip=true; history.back(); }
}
/* Is er in deze training al iets ingevuld? */
function loggerStarted(){
  if(!LOGCTX) return false; const key=LOGCTX.key;
  if((S.days||{})[key]) return false; // al afgerond: gewoon terug
  const sets=Object.keys(S.logs||{}).some(k=>(S.logs[k]||[]).some(e=>e.key===key && (e.sets||[]).some(st=>st&&(st.r||st.kg||st.ok))));
  const wu=Object.values((S.wu||{})[key]||{}).some(Boolean);
  return sets||wu;
}
function loggerBack(fromPop){
  if(!$("modal").classList.contains("on")) return;
  if(!loggerStarted()){ closeLogger(fromPop); return; }
  if(fromPop) history.pushState({logger:1},""); // blijf in de training tot ze kiest
  $("bkM").textContent="Wat je hebt ingevuld blijft bewaard. Je kunt later gewoon verder, of nu doortrainen.";
  $("bk").classList.add("on"); $("bkGo").focus();
}
$("mClose").addEventListener("click", ()=>loggerBack(false));
$("mDockBack").addEventListener("click", ()=>loggerBack(false));
$("mDockDone").addEventListener("click", ()=>{ const d=$("mDone"); if(d) d.click(); });
$("bkGo").addEventListener("click", ()=>$("bk").classList.remove("on"));
$("bkLater").addEventListener("click", ()=>{ closeLogger(false); toast("Bewaard. Je kunt later verder."); });
$("bk").addEventListener("click", e=>{ if(e.target.id==="bk") $("bk").classList.remove("on"); });
/* Terug-gebaar van de telefoon (Android / swipe) doet hetzelfde als de Terug-knop */
window.addEventListener("popstate", ()=>{ if(closeLogger._skip){ closeLogger._skip=false; return; } if($("modal").classList.contains("on")) loggerBack(true); });

/* timer */
let TT = null, TEND = 0, TDUR = 0;
function startTimer(sec, name){
  stopTimer(); TDUR = sec; TEND = Date.now()+sec*1000; $("tLab").textContent = "Rust · " + name; $("timer").classList.add("on"); tick();
  TT = setInterval(tick, 250);
}
function tick(){
  const left = Math.max(0, Math.round((TEND-Date.now())/1000));
  $("tT").textContent = Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  $("tBar").style.width = (100*(1-left/Math.max(1,TDUR)))+"%";
  if (left<=0){ clearInterval(TT); TT=null; $("tT").textContent="Go! "; try{ navigator.vibrate && navigator.vibrate([200,100,200]); }catch(e){} setTimeout(()=>{ if(!TT) $("timer").classList.remove("on"); }, 2500); }
}
function stopTimer(){ if(TT) clearInterval(TT); TT=null; $("timer").classList.remove("on"); }
$("tStop").addEventListener("click", stopTimer);
$("tPlus").addEventListener("click", ()=>{ TEND += 15000; TDUR += 15; if(!TT){ $("timer").classList.add("on"); TT=setInterval(tick,250);} });

/* logbook */
function setScore(x,st){ return x.nokg ? +st.r : (+st.kg||0)*1000 + (+st.r||0); }
function bestOf(k, exceptKey){
  const x = EX[k]; let best=null;
  (S.logs[k]||[]).forEach(e=>{ if(e.key===exceptKey) return; if((((S.flags||{})[e.key]||{})[k]||{}).alt) return; e.sets.forEach(st=>{ if(!st||!st.r) return; if(!x.nokg && !st.kg) return; const sc=setScore(x,st); if(!best||sc>best.sc) best={sc,kg:st.kg,r:st.r,date:e.date,key:e.key}; }); });
  return best;
}
function renderRecords(){
  const keys = Object.keys(EX).filter(k=>bestOf(k));
  if (!keys.length){ $("records").innerHTML = `<div class="card small muted">Na je eerste gelogde training verschijnen hier je records. Elke keer dat je er één verbetert, vieren we dat.</div>`; return; }
  $("records").innerHTML = `<div class="prw">${keys.map(k=>{ const x=EX[k], b=bestOf(k), isNew = S.newpr && S.newpr[k]===b.key;
    return `<div class="pr${isNew?' new':''}">${ic(isNew?'star':'medal')}<div class="n">${x.n}</div><div class="v">${x.nokg? b.r+(String(x.f[0]).includes('sec')?' sec':'×') : b.kg+' kg × '+b.r}</div><div class="d">${b.date}${isNew?' · nieuw record':''}</div></div>`; }).join("")}</div>`;
}
function renderLogbook(){ renderRecords(); if($("shareLine")) $("shareLine").textContent = shareOn() ? "↗ Gedeeld met Yorick" : "";
  const keys = Object.keys(EX).filter(k=>(S.logs[k]||[]).some(e=>e.sets.some(s=>s&&s.r)));
  if (!keys.length){ $("logbook").innerHTML = `<p class="small muted">Nog leeg. Start een training via de tab Week (knop "Start & log training"). Hier zie je daarna per oefening hoe je sterker wordt.</p>`; return; }
  $("logbook").innerHTML = keys.map(k=>{
    const x = EX[k], arr = S.logs[k].filter(e=>e.sets.some(s=>s&&s.r)).slice(-8);
    const vals = arr.map(e=> x.nokg ? Math.max(...e.sets.filter(s=>s&&s.r).map(s=>+s.r)) : Math.max(...e.sets.filter(s=>s&&s.kg).map(s=>+s.kg), 0));
    const mx = Math.max(...vals,1), first = vals[0], last = vals[vals.length-1];
    const delta = arr.length>1 ? (last-first) : 0;
    return `<div class="lg"><div style="display:flex;align-items:center;gap:8px"><span class="ex-n" style="background:var(--${x.t})">${k}</span><b style="flex:1">${x.n}</b><span class="chip">${x.nokg? last+' max' : last+' kg'}${delta>0?' · +'+delta:''}</span></div>
      <div class="bars">${vals.map(v=>`<div style="height:${Math.max(8,v/mx*100)}%;background:var(--${x.t})"><span>${v}</span></div>`).join("")}</div>
      <div class="small muted" style="margin-top:4px">Laatste: ${arr[arr.length-1].date} · ${arr[arr.length-1].sets.filter(s=>s&&s.r).map(s=>(x.nokg?'':(s.kg||0)+'×')+s.r).join(', ')}</div></div>`;
  }).join("");
}


/* Zelfde als vorige keer: lege velden krijgen de kilo's en herhalingen van de vorige training (nog niet afgevinkt). */
function sameAsLast(k){
  const prev = lastLog(k, LOGCTX.key); if(!prev) return;
  const done = prev.sets.filter(z=>z&&z.r), el = $("lx-"+k); if(!el||!done.length) return;
  el.querySelectorAll(".sok").forEach((b,i)=>{ const p = prev.sets[i]&&prev.sets[i].r ? prev.sets[i] : done[done.length-1];
    [["kg",p.kg],["r",p.r]].forEach(([f,v])=>{ const inp = el.querySelector(`input[data-s="${i}"][data-f="${f}"]`); if(inp && inp.value==="" && v!==undefined && v!==""){ inp.value=v; setVal(k,i,f,String(v)); } }); });
  toast("Ingevuld zoals vorige keer"); if(lvOne()) lvRender();
}

/* ===== Weergave van de logger: "Alle sets" (lijst) of "Eén set, groot" (S.lview = "lijst" | "een").
   De grote weergave leest en schrijft via dezelfde invoervelden en ✓-knoppen als de lijst,
   dus logs, records, rusttimer en sync werken precies hetzelfde. ===== */
const LV = { key:null, k:null, show:null };
const lvOne = () => (LV.show || S.lview) === "een";
const lvNum = v => String(v).replace(".", ",");
function lvExes(){
  return [...$("mBody").querySelectorAll(".lx")].map(el=>{ const oks=[...el.querySelectorAll(".sok")];
    return { k:el.id.slice(3), el, oks, skip:el.classList.contains("skipped"), done:oks.filter(b=>b.classList.contains("on")).length }; });
}
function lvCur(){
  const ex = lvExes(); if(LV.key!==LOGCTX.key){ LV.key=LOGCTX.key; LV.k=null; LV.show=null; }
  let c = LV.k && ex.find(e=>e.k===LV.k); if(!c || c.skip) c = ex.find(e=>!e.skip && e.done<e.oks.length);
  return { ex, c };
}
function lvBeads(){
  const el = $("lvBeads"); if(!el) return; const ex = lvExes();
  const d = ex.filter(e=>!e.skip).reduce((a,e)=>a+e.done,0), t = ex.filter(e=>!e.skip).reduce((a,e)=>a+e.oks.length,0);
  el.setAttribute("aria-label", d+" van "+t+" sets gedaan");
  el.innerHTML = ex.map(e=>e.oks.map(b=>bead(e.skip?"cp":(b.classList.contains("on")?"on":""),9)).join("")).join('<span class="gap"></span>');
}
function lvApply(){
  const one = lvOne(); if(!LOGCTX) return; if(LV.key!==LOGCTX.key){ LV.key=LOGCTX.key; LV.k=null; LV.show=null; }
  $("mBody").classList.toggle("one", lvOne()); document.body.classList.toggle("lv-on", lvOne());
  $("mBody").querySelectorAll(".lv-seg button").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.lv===(lvOne()?"een":"lijst"))));
  lvBeads(); if(lvOne()) lvRender(); else $("oneV").innerHTML="";
}
function lvField(c, s, f){ return c.el.querySelector(`input[data-s="${s}"][data-f="${f}"]`); }
function lvVal(inp){ return inp ? (inp.value!=="" ? inp.value : inp.placeholder) : ""; }
function lvRender(){
  const box = $("oneV"); if(!box) return; const { ex, c } = lvCur(); lvBeads();
  if(!c){ box.innerHTML = `<div class="lv-done">${knot(24)}<h2>Alles gelogd</h2><p class="muted">Vul nog in hoe zwaar het voelde. Tik daarna op Training klaar.</p><button class="lv-cta" data-lvgo="srpe">Naar afronden</button></div>`; return; }
  const x = EX[c.k], j = c.oks.findIndex(b=>!b.classList.contains("on")), s = j<0 ? c.oks.length-1 : j, idx = ex.indexOf(c);
  const kgIn = lvField(c,s,"kg"), rIn = lvField(c,s,"r");
  let kg = lvVal(kgIn); if(kgIn && kg==="" && s>0) kg = lvVal(lvField(c,s-1,"kg"));
  const r = lvVal(rIn), tgt = (c.el.querySelector(".target span")||{}).textContent||"", prev = (c.el.querySelector(".prev")||{}).textContent||"";
  const alt = c.el.querySelector(".altbox"), live = c.el.querySelector('[data-opt="pain"].on');
  const big = (f, v, lab, step) => `<div class="lv-num"><button class="lv-step" data-lvd="${f}" data-v="${-step}" aria-label="${lab} min ${lvNum(step)}">−</button><label><input class="lv-v" type="number" inputmode="decimal" step="${f==="kg"?"0.5":"1"}" min="0" data-lvin="${f}" value="${v}" placeholder="–" aria-label="${lab}"><span class="lv-l">${lab}</span></label><button class="lv-step" data-lvd="${f}" data-v="${step}" aria-label="${lab} plus ${lvNum(step)}">+</button></div>`;
  box.innerHTML = `<div class="lv-one" data-k="${c.k}" data-s="${s}">
    <p class="lv-kick">Oefening ${idx+1} van ${ex.length} · ${esc(tgt.trim())}</p>
    <h2 class="lv-name">${esc(x.n)}</h2>
    ${alt?`<p class="lv-alt">${alt.innerHTML}</p>`:""}${live?'<p class="lv-alt">Je gaf aan dat iets niet goed voelde. Doe het lichter of sla over.</p>':""}
    <p class="lv-set">Set ${s+1} van ${c.oks.length}${j<0?" · alles gedaan":""}</p>
    ${kgIn?big("kg", kg, "kilo", 1):""}${big("r", r, x.nokg?"herh. of sec":"herhalingen", 1)}
    <p class="lv-prev">${esc(prev)}</p>
    ${j<0 ? `<button class="lv-cta" data-lvnav="1">${idx<ex.length-1?"Volgende oefening":"Klaar met deze"}</button>` : `<button class="lv-cta" data-lvok="1">Set ${s+1} gedaan</button>`}
    <div class="lv-links"><button data-lvnav="-1"${idx?"":" disabled"}>Vorige</button><button data-lvact="mv">Uitleg</button><button data-lvact="alt">Toestel bezet?</button><button data-lvact="skip">Overslaan</button></div></div>`;
}
$("mBody").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b || !LOGCTX) return;
  if(b.dataset.lv){ S.lview = b.dataset.lv; LV.show = null; save(); lvApply(); $("modal").scrollTop = 0; return; }
  const one = b.closest(".lv-one"), { c } = one ? lvCur() : {};
  if(b.dataset.lvd && c){ const s = +one.dataset.s, f = b.dataset.lvd, inp = lvField(c,s,f); if(!inp) return;
    let v = lvVal(inp); if(v==="" && f==="kg" && s>0) v = lvVal(lvField(c,s-1,"kg"));
    const nv = Math.max(0, Math.round(((+v||0) + (+b.dataset.v))*2)/2); inp.value = String(nv); setVal(c.k, s, f, String(nv)); lvRender(); return; }
  if(b.dataset.lvok && c){ const s = +one.dataset.s;
    ["kg","r"].forEach(f=>{ const inp = lvField(c,s,f); if(!inp) return; let v = lvVal(inp); if(v==="" && f==="kg" && s>0) v = lvVal(lvField(c,s-1,"kg")); if(inp.value==="" && v!==""){ inp.value = v; setVal(c.k, s, f, String(v)); } });
    c.oks[s].click(); if(c.oks.every(z=>z.classList.contains("on"))){ toast(EX[c.k].n+" klaar"); LV.k = null; } else LV.k = c.k; lvRender(); return; }
  if(b.dataset.lvnav && c){ const ex = lvExes().filter(z=>!z.skip), i = ex.findIndex(z=>z.k===c.k), n = ex[i + (+b.dataset.lvnav)];
    if(n) LV.k = n.k; else if(+b.dataset.lvnav>0){ LV.k = null; } lvRender(); return; }
  if(b.dataset.lvact && c){ if(b.dataset.lvact==="mv"){ const m = c.el.querySelector("[data-mv]"); if(m) m.click(); return; }
    LV.k = b.dataset.lvact==="skip" ? null : c.k; const o = c.el.querySelector(`[data-opt="${b.dataset.lvact}"]`); if(o) o.click(); return; }
  if(b.dataset.lvgo){ LV.show = "lijst"; lvApply(); const r = $("srpe"); if(r) r.scrollIntoView({block:"center"}); }
});

/* In de grote weergave kun je de cijfers ook typen; dat schrijft naar hetzelfde veld in de lijst. */
$("mBody").addEventListener("input", e=>{
  const inp = e.target.closest("[data-lvin]"); if(!inp || !LOGCTX) return;
  const one = inp.closest(".lv-one"), { c } = lvCur(); if(!c || c.k!==one.dataset.k) return;
  const s = +one.dataset.s, f = inp.dataset.lvin, t = lvField(c,s,f); if(!t) return;
  t.value = inp.value; setVal(c.k, s, f, inp.value);
});
