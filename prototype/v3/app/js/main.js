(function(){
"use strict";
const A=document.getElementById("app"), SH=document.getElementById("sheet"), SHI=document.getElementById("sheetIn");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MEDIA=window.MEDIA||{}, V=window.V3;
const KK=Object.fromEntries(V.K.map(c=>[c.k,c]));
const has=k=>!!MEDIA[k];
const PHASE=1; // week 8 = fase 2 (index 1)
let live=[]; const stopAll=()=>{ live.forEach(x=>x&&x.stop&&x.stop()); live=[]; Rest.stop(true); };
const toast=t=>{ const e=document.getElementById("toast"); e.textContent=t; e.style.display="block"; clearTimeout(e._t); e._t=setTimeout(()=>e.style.display="none",2400); };
const rule='<div class="rule" aria-hidden="true"><i></i></div>';
const sample='<span class="sample">Voorbeeldgegevens</span>';
const val='<span class="badge voorstel" title="Nog niet door een vakpersoon gecontroleerd">Techniek nog te controleren</span>';
const src=s=>`<span class="badge ${String(s).startsWith("app")?"app":"voorstel"}">${String(s).startsWith("app")?"uit de app":"voorstel"}</span>`;
function top(title,{back,kicker}={}){ return `<div class="top">${back?`<a class="back" href="${back}" aria-label="Terug">‹ Terug</a>`:`<span class="kicker">${esc(kicker||"")}</span>`}${sample}</div>${title?`<h1 style="margin:8px 0 6px">${title}</h1>`:""}`; }
function openSheet(html,after){ SHI.innerHTML=`<div class="row" style="justify-content:flex-end"><button class="btn ghost sm" id="shClose">Sluiten</button></div>`+html; SH.classList.add("on"); document.getElementById("shClose").onclick=closeSheet; after&&after(); document.getElementById("shClose").focus(); }
function closeSheet(){ SH.classList.remove("on"); (SH._live||[]).forEach(x=>x.stop()); SH._live=[]; SHI.innerHTML=""; }
SH.addEventListener("click",e=>{ if(e.target===SH) closeSheet(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&SH.classList.contains("on")) closeSheet(); });
const levelsOf=c=>{ const l={}; (c.S||[]).forEach(g=>l[g]=.5); (c.P||[]).forEach(g=>l[g]=1); return l; };
const thumb=(k,label)=>has(k)?`<button class="thumb" style="background-image:url(media/${k}.jpg)" data-demo="${k}" aria-label="Bekijk demonstratie ${esc(label)}"></button>`:`<span class="thumb none" aria-hidden="true"></span>`;

// ---------- voorbeeldtraining (fictief) ----------
const VB={ week:8, titel:"Kracht A", rpe:"8", sessie:["A1","A2","A3","A4","A5","A6","A7"],
  vorige:{A1:[[12,12],[12,12],[12,11]],A2:[[10,12],[10,12],[10,12]],A3:[[6,10],[6,10],[6,9]],A4:[[20,12],[20,11],[20,10]],A5:[[25,12],[25,12],[25,11],[25,10]],A6:[[7.5,10],[7.5,10],[7.5,10]],A7:[[0,12],[0,12],[0,12]]},
  setsOverride:{A5:4} };
const sets=k=>{ const m=String(KK[k].f[PHASE]).match(/^(\d)/); return VB.setsOverride[k]||(m?+m[1]:3); };
const reps=k=>String(KK[k].f[PHASE]).replace(/^[\d–]+\s*×\s*/,"");

// ---------- rusttimer (één, globaal, op klok gebaseerd) ----------
const Rest={t0:0,dur:0,iv:0,el:null,
  start(sec,label){ this.stop(true); this.dur=sec; this.t0=performance.now(); this.label=label; this.el=document.getElementById("rest"); if(!this.el) return;
    this.el.hidden=false; this.el.querySelector("[data-l]").textContent=label; this.tick(); this.iv=setInterval(()=>this.tick(),250); },
  tick(){ const left=Math.max(0,this.dur-(performance.now()-this.t0)/1000); if(!this.el) return;
    const sec=Math.ceil(left); this.el.querySelector("#restT").textContent=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
    this.el.querySelector("#restB").style.width=(100-left/this.dur*100)+"%";
    if(left<=0){ this.done(); } },
  add(s){ this.dur+=s; this.tick(); },
  done(){ clearInterval(this.iv); this.iv=0; if(this.el){ this.el.querySelector("#restT").textContent="0:00"; this.el.classList.add("klaar"); this.el.querySelector("[data-l]").textContent="Klaar voor de volgende set"; } try{ navigator.vibrate&&navigator.vibrate(200);}catch(e){} },
  stop(silent){ clearInterval(this.iv); this.iv=0; if(this.el){ this.el.hidden=true; this.el.classList.remove("klaar"); } },
  running(){ return !!this.iv; }
};

// ================= schermen =================
const R={};
R.vandaag=()=>{
  A.innerHTML=top("",{kicker:"Maandag · week 8"})+`<h1 style="margin:10px 0 4px">Goedemorgen, Eva</h1>
  <div class="card"><div class="kicker">Vandaag</div><h2 style="margin:4px 0">Kracht A</h2><p class="mut">3 × 8–12 · RPE 8 · lat pulldown 4 × 10–12 · ± 50 min</p>
   <a class="btn" href="#training">Start Kracht A</a></div>
  <div class="card"><div class="row"><div class="grow"><div class="kicker">Wat je vandaag traint</div><p class="small mut" style="margin:4px 0 0">Doelspieren volgens het schema, geen meting.</p></div><a class="btn ghost sm" href="#lichaam">Lichaam</a></div>
   <div class="duo">${Body.svg("voor",sessLevels(VB.sessie),{small:true})}${Body.svg("achter",sessLevels(VB.sessie),{small:true})}</div></div>
  <p class="small mut">Dit is prototype V3. Het verandert niets aan Eva's echte app of planning.</p>`; };
function sessLevels(list){ const l={}; list.forEach(k=>{ const c=KK[k]; (c.S||[]).forEach(g=>l[g]=Math.max(l[g]||0,.5)); (c.P||[]).forEach(g=>l[g]=1); }); return l; }

// ---------- logger (lijst) ----------
let LG=null;
function newLog(){ return { swap:{}, st:Object.fromEntries(VB.sessie.map(k=>[k,Array.from({length:sets(k)},()=>({kg:"",r:"",ok:false}))])), open:VB.sessie[0] }; }
R.training=(arg)=>{ if(!LG) LG=newLog(); if(arg==="klaar") return nabespreking();
  const L=VB.sessie;
  A.innerHTML=top("Kracht A",{back:"#vandaag"})+`<p class="ag" style="margin:0">Week 8 · RPE ${VB.rpe}: stop met nog ± 2 herhalingen over</p>
  <div id="rest" class="card rest" hidden aria-live="polite"><div class="row"><div class="grow"><div class="kicker" data-l></div><b class="num" id="restT" style="font-size:52px;line-height:1">0:00</b></div>
   <div class="col"><button class="btn ghost sm" data-r="+15">+15 sec</button><button class="btn ghost sm" data-r="stop">Klaar</button></div></div><div class="bar" style="margin-top:8px"><i id="restB"></i></div></div>
  ${L.map(k=>exCard(k)).join("")}
  <button class="btn" id="fin">Training afronden</button>
  <p class="small mut" style="margin-top:8px">De animatie laat het voorgeschreven tempo zien. De app meet je bewegingen niet.</p>`;
  bindLogger(); };
function exCard(k){ const c=KK[k]; const sw=LG.swap[k]; const st=LG.st[k]; const done=st.filter(s=>s.ok).length; const nokg=k==="A7"||k==="B7";
  const name=sw?sw.n:c.n; const vid=sw?sw.video:c.video;
  const open=LG.open===k;
  return `<div class="card ex ${open?"open":""}" id="ex-${k}">
   <div class="row">${thumb(vid,name)}<div class="grow"><h3>${esc(name)}</h3>
    <span class="small mut">${sets(k)} × ${esc(reps(k))} · rust ${c.rust} sec · ${done}/${sets(k)} ✓</span>${sw?`<br><span class="small ag">Alternatief voor ${esc(c.n)}</span>`:""}</div></div>
   ${open?`<p class="small" style="margin:10px 0 2px"><span class="ag">Tempo</span> ${esc(c.tempo)}</p>
    <ul class="cues">${c.cues.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <p class="small ag" style="margin:6px 0 4px">Vorige keer: ${(VB.vorige[k]||[]).map(v=>(nokg?"":v[0]+" kg × ")+v[1]).join(" · ")}</p>
    <div class="set small mut" aria-hidden="true"><span></span><span style="text-align:center">${nokg?"extra kg":"kg"}</span><span style="text-align:center">herh.</span><span></span></div>
    ${st.map((s,j)=>`<div class="set"><span class="n">${j+1}</span><input inputmode="decimal" aria-label="Set ${j+1} kilo" data-k="${k}" data-j="${j}" data-f="kg" value="${esc(s.kg)}" placeholder="${(VB.vorige[k]||[])[j]?.[0]??""}"><input inputmode="numeric" aria-label="Set ${j+1} herhalingen" data-k="${k}" data-j="${j}" data-f="r" value="${esc(s.r)}" placeholder="${(VB.vorige[k]||[])[j]?.[1]??""}"><button class="checkbtn" data-ok="${k}" data-j="${j}" aria-pressed="${s.ok}" aria-label="Set ${j+1} klaar"><span class="check ${s.ok?"on":""}"></span></button></div>`).join("")}
    <div class="row wrap" style="margin-top:8px;gap:8px"><button class="btn ghost sm" data-same="${k}">Zelfde als vorige keer</button><button class="btn ghost sm" data-bezet="${k}">Bezet? Alternatief</button><a class="btn ghost sm" href="#kaart-${k}">Kaart</a></div>`
   :`<button class="btn ghost sm" style="margin-top:10px;width:100%" data-open="${k}">${done?"Bekijk sets":"Open"}</button>`}</div>`; }
function bindLogger(){
  A.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{ LG.open=b.dataset.open; R.training(); document.getElementById("ex-"+LG.open).scrollIntoView({block:"start"}); });
  A.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>demoSheet(b.dataset.demo));
  A.querySelectorAll("input[data-k]").forEach(i=>i.oninput=()=>{ const v=i.value.replace(i.dataset.f==="kg"?/[^\d.,]/g:/\D/g,"").slice(0,5); if(v!==i.value) i.value=v; LG.st[i.dataset.k][+i.dataset.j][i.dataset.f]=v; });
  A.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>{ const k=b.dataset.ok, j=+b.dataset.j, s=LG.st[k][j];
    if(!s.ok){ const p=(VB.vorige[k]||[])[j]; if(!s.kg&&p) s.kg=String(p[0]); if(!s.r&&p) s.r=String(p[1]); }
    s.ok=!s.ok; const k2=k; const restSec=KK[k].rust; const wasRunning=s.ok;
    const all=LG.st[k].every(x=>x.ok); if(all){ const i=VB.sessie.indexOf(k); const nx=VB.sessie.slice(i+1).find(x=>!LG.st[x].every(y=>y.ok)); if(nx) LG.open=nx; }
    R.training(); if(wasRunning){ Rest.start(restSec, all?"Rust · daarna "+(KK[LG.open]?.n||"afronden"):"Rust · set "+(j+2)+" van "+sets(k2)); } });
  A.querySelectorAll("[data-same]").forEach(b=>b.onclick=()=>{ const k=b.dataset.same; LG.st[k].forEach((s,j)=>{ const p=(VB.vorige[k]||[])[j]; if(p){ s.kg=String(p[0]); s.r=String(p[1]); } }); R.training(); toast("Ingevuld zoals vorige keer. Vink af wat je echt deed."); });
  A.querySelectorAll("[data-bezet]").forEach(b=>b.onclick=()=>bezetSheet(b.dataset.bezet));
  A.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ if(b.dataset.r==="stop") Rest.stop(); else Rest.add(15); });
  document.getElementById("fin").onclick=()=>{ location.hash="#training-klaar"; };
}
function bezetSheet(k){ const c=KK[k]; const opts=V.LIB.filter(x=>x.bij===k&&x.rol==="vervanger");
  openSheet(`<div class="kicker">Apparaat bezet</div><h2 style="margin:4px 0 8px">${esc(c.n)}</h2><p class="small">${esc(c.bezet)}</p>
   ${opts.length?`<ul class="list">${opts.map((o,i)=>`<li><button class="item" data-pick="${i}">${thumb(o.video,o.n)}<span class="grow"><b>${esc(o.n)}</b><br><span class="small mut">${esc(o.mat)} · ${esc(o.waarom)}</span></span><span class="ag" aria-hidden="true">›</span></button></li>`).join("")}</ul>`:`<p class="small mut">Nog geen vervanger in de bibliotheek.</p>`}
   <p class="small mut">Je schema verandert niet. In de echte app komt een vervanger onder een eigen code in de logger, zodat de logs van ${esc(k)} kloppen. Hiervoor is akkoord van Yorick nodig.</p>`,()=>{
   SHI.querySelectorAll("[data-pick]").forEach(b=>b.onclick=e=>{ if(e.target.closest("[data-demo]")) return; LG.swap[k]=opts[+b.dataset.pick]; closeSheet(); R.training(); toast("Alternatief gekozen voor vandaag"); });
   SHI.querySelectorAll("[data-demo]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); demoSheet(b.dataset.demo); }); }); }
function nabespreking(){ const L=VB.sessie;
  const rows=L.map(k=>{ const c=KK[k], st=LG.st[k].filter(s=>s.ok), prev=VB.vorige[k]||[], top=+String(reps(k)).split(/[–-]/).pop().replace(/\D/g,"")||12;
    const reps_=st.map(s=>+s.r||0), kg=st.map(s=>parseFloat(String(s.kg).replace(",","."))||0);
    let msg, tag;
    if(!st.length){ msg="Niet gedaan of niet afgevinkt."; tag="–"; }
    else if(st.length<sets(k)){ msg=`${st.length} van ${sets(k)} sets afgevinkt.`; tag="(✓)"; }
    else if(reps_.every(r=>r>=top)){ msg=`Alle sets op ${top} herhalingen. Volgens de regel 'dubbele progressie' stelt de app voor: volgende keer het kleinste stapje zwaarder, als de techniek netjes was. Yorick keurt dit goed.`; tag="↑"; }
    else { const vs=reps_.reduce((a,b)=>a+b,0)-prev.slice(0,st.length).reduce((a,p)=>a+p[1],0); msg=vs>0?`${vs} herhaling${vs>1?"en":""} meer dan vorige keer bij hetzelfde gewicht.`:(vs===0?"Zelfde als vorige keer. Volgende keer: probeer 1 herhaling extra.":"Iets minder dan vorige keer, dat hoort er soms bij. Zelfde gewicht houden."); tag=vs>0?"✓":"="; }
    return `<li><div class="item"><span class="tag" aria-hidden="true">${tag}</span><span class="grow"><b>${esc(LG.swap[k]?LG.swap[k].n:c.n)}</b><br><span class="small mut">${esc(msg)}</span></span></div></li>`; }).join("");
  A.innerHTML=top("Goed gedaan",{back:"#training"})+`<p class="ag">Kracht A · week 8</p>
   <div class="card"><h3>Wat ging goed en je volgende stap</h3><ul class="list">${rows}</ul></div>
   <div class="card"><h3>Hoe voelde het?</h3><p class="small mut">Optioneel, voor Yorick.</p><div class="chips" role="group" aria-label="Hoe zwaar">${["Licht","Goed","Pittig","Te zwaar"].map(x=>`<button class="chip" aria-pressed="false">${x}</button>`).join("")}</div></div>
   <p class="small mut">De app past je schema of gewichten niet zelf aan. Voorstellen volgen de regels die Yorick goedkeurt (zie Rapport → Progressie).</p>
   <button class="btn" id="save">Opslaan</button>`;
  A.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{ A.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true"); });
  document.getElementById("save").onclick=()=>{ LG=null; toast("Opgeslagen (voorbeeld, er wordt niets bewaard)"); location.hash="#vandaag"; }; }

// ---------- demonstratie ----------
function demoSheet(key){ const m=MEDIA[key]; const c=V.K.find(x=>x.video===key||x.video2===key);
  openSheet(`<div class="kicker">Demonstratie · ${esc(m?m.cam:"")}</div><h2 style="margin:4px 0 10px">${esc(c?c.n:(m?m.name:key))}</h2><div id="dm"></div>
   ${c?`<p class="cue">${esc(c.hint)}</p>`:""}<p class="small mut">${val} Voorbeeldanimatie; de app meet je bewegingen niet.</p>${c?`<a class="btn ghost" href="#kaart-${c.k}">Hele oefenkaart</a>`:""}`,
   ()=>{ SH._live=[Player.Demo(document.getElementById("dm"),key,{})]; const a=SHI.querySelector('a[href^="#kaart"]'); if(a) a.onclick=()=>closeSheet(); }); }

// ---------- oefenkaart volgens instructiestandaard ----------
R.kaart=(k)=>{ const c=KK[k]; if(!c) return R.oefeningen();
  const ph=["Fase 1","Fase 2","Fase 3"];
  A.innerHTML=top("",{back:"#oefeningen"})+`<div class="kicker">${esc(c.k)} · ${esc(c.en)}</div><h1 style="margin:4px 0 10px">${esc(c.n)}</h1>
   ${c.views&&c.views.every(v=>has(v[1]))?`<div class="chips" role="group" aria-label="Camerahoek" style="margin-bottom:8px">${c.views.map((v,i)=>`<button class="chip" data-v="${v[1]}" aria-pressed="${i===0}">${esc(v[0])}</button>`).join("")}</div>`:""}
   ${c.video2&&has(c.video2)?`<div class="chips" role="group" aria-label="Variant" style="margin-bottom:8px"><button class="chip" data-v="${c.video2}" aria-pressed="false">Week 1–4: 2 benen</button><button class="chip" data-v="${c.video}" aria-pressed="true">Vanaf week 5: 1 been</button></div>`:""}
   <div id="dm"></div>
   <section class="card now" aria-label="Tijdens het sporten">
    <div class="row"><b class="num" style="font-size:30px">${esc(c.f[PHASE])}</b><span class="grow"></span><span class="small mut">rust ${c.rust} sec</span></div>
    <p class="small ag" style="margin:2px 0 8px">Tempo: ${esc(c.tempo)} · week 8, RPE 8</p>
    <ol class="cues">${c.cues.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
    <p class="small">Vorige keer: ${(VB.vorige[k]||[]).map(v=>v[0]+" kg × "+v[1]).join(" · ")||"–"}</p>
    <button class="btn ghost sm" data-bezet="${k}" style="width:100%">Apparaat bezet? Alternatief</button>
   </section>
   <details class="card"><summary><h3>Waarom voor jou</h3></summary><p>${esc(c.waarom)}</p>${src("voorstel")}</details>
   <details class="card"><summary><h3>Spieren</h3></summary><div class="duo">${Body.svg("voor",levelsOf(c),{small:true})}${Body.svg("achter",levelsOf(c),{small:true})}</div>
     <p class="small"><b>Primair:</b> ${esc(c.P.join(", "))}${c.S.length?`<br><b>Secundair:</b> ${esc(c.S.join(", "))}`:""}</p><p class="small mut">Beschrijving van doelspieren, geen meting van spieractiviteit. ${src("voorstel")}</p></details>
   <details class="card"><summary><h3>Materiaal en instellen</h3></summary><p><b>${esc(c.mat)}</b> ${src("app")}</p><p class="small">${esc(c.instel)} ${src("voorstel")}</p><p class="small mut">${esc(c.eq)} ${src("app")}</p></details>
   <details class="card"><summary><h3>Beweging</h3></summary><p class="small"><b>Gewrichten die bewegen:</b> ${esc(c.gew.join(", ")||"geen: je houdt vast")}<br><b>Blijft stil:</b> ${esc(c.stab.join(", "))}</p><p class="small"><b>Ademhaling:</b> ${esc(c.adem)}</p>${src("voorstel")}</details>
   <details class="card"><summary><h3>Veelgemaakte fouten</h3></summary><ul>${c.fout.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${src("voorstel")}</details>
   <details class="card"><summary><h3>Makkelijker en moeilijker</h3></summary><p class="small"><b>Makkelijker:</b> ${esc(c.mk)}<br><b>Moeilijker:</b> ${esc(c.md)}</p>${src("app")}</details>
   <details class="card"><summary><h3>Stoppen als…</h3></summary><ul>${c.stop.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${src("voorstel")}</details>
   <details class="card"><summary><h3>Dosering per fase</h3></summary><ul class="list">${c.f.map((x,i)=>`<li><div class="item" style="min-height:44px"><span class="grow">${ph[i]}</span><b ${i===PHASE?'class="ag"':""}>${esc(x)}</b></div></li>`).join("")}</ul><p class="small mut">${esc(c.bron.f)}</p></details>
   <details class="card"><summary><h3>Progressie</h3></summary><p class="small">${esc(V.PROG.regels[0][1])}</p><p class="small mut">Goedgekeurd advies verschijnt hier pas nadat Yorick de regel heeft goedgekeurd. ${src("voorstel")}</p></details>
   <p class="small mut">${val} De video is een voorbeeld en wordt pas 'gevalideerd' genoemd na een controle door een vakpersoon.</p>`;
  const dm=document.getElementById("dm"); let p=Player.Demo(dm,c.video,{}); live.push(p);
  A.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ p.stop(); p=Player.Demo(dm,b.dataset.v,{}); live.push(p); A.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); });
  A.querySelectorAll("[data-bezet]").forEach(b=>b.onclick=()=>{ if(!LG) LG=newLog(); bezetSheet(b.dataset.bezet); }); };

// ---------- bibliotheek ----------
let F={groep:"Alles",schema:false};
R.oefeningen=()=>{ const groups=["Alles",...new Set(V.LIB.map(x=>x.groep))];
  const sch=V.K.filter(c=>F.groep==="Alles"||libGroup(c)===F.groep);
  const lib=V.LIB.filter(x=>(F.groep==="Alles"||x.groep===F.groep));
  A.innerHTML=top("Oefeningen",{kicker:"Bibliotheek"})+`<p class="ag">${V.K.length} uit je schema · ${V.LIB.length} voorgesteld</p>
   <div class="chips scroll" role="group" aria-label="Spiergroep">${groups.map(g=>`<button class="chip" data-g="${esc(g)}" aria-pressed="${F.groep===g}">${esc(g)}</button>`).join("")}</div>
   <label class="row small" style="margin:12px 0"><input type="checkbox" id="sch" ${F.schema?"checked":""} style="width:22px;height:22px"> Alleen oefeningen uit mijn schema</label>
   ${sch.length?`<h3 style="margin-top:14px">In je schema</h3><ul class="list card" style="padding:2px 14px">${sch.map(c=>`<li><a class="item" href="#kaart-${c.k}">${has(c.video)?`<span class="thumb" style="background-image:url(media/${c.video}.jpg)" aria-hidden="true"></span>`:`<span class="thumb none"></span>`}<span class="grow"><b>${esc(c.n)}</b><br><span class="small mut">${esc(c.en)} · ${esc(c.mat)}</span></span><span class="ag" aria-hidden="true">›</span></a></li>`).join("")}</ul>`:""}
   ${F.schema?"":`<h3 style="margin-top:18px">Uitbreiding (voorstel)</h3><p class="small mut">Elke oefening heeft een functie. Nog niet in het schema: Yorick beslist.</p>
   <ul class="list card" style="padding:2px 14px">${lib.map((x,i)=>`<li><button class="item" data-lib="${V.LIB.indexOf(x)}">${x.video&&has(x.video)?`<span class="thumb" style="background-image:url(media/${x.video}.jpg)" aria-hidden="true"></span>`:`<span class="thumb none" aria-hidden="true"></span>`}<span class="grow"><b>${esc(x.n)}</b><br><span class="small mut">${esc(x.rol)} · prioriteit ${x.prio} · ${esc(x.mat)}</span></span><span class="ag" aria-hidden="true">›</span></button></li>`).join("")}</ul>`}`;
  A.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ F.groep=b.dataset.g; R.oefeningen(); });
  document.getElementById("sch").onchange=e=>{ F.schema=e.target.checked; R.oefeningen(); };
  A.querySelectorAll("[data-lib]").forEach(b=>b.onclick=()=>{ const x=V.LIB[+b.dataset.lib]; openSheet(`<div class="kicker">${esc(x.groep)} · ${esc(x.rol)}</div><h2 style="margin:4px 0">${esc(x.n)}</h2><p class="small mut">${esc(x.en)}</p>${x.video&&has(x.video)?'<div id="dm"></div>':`<div class="stage err" style="aspect-ratio:16/9"><div class="fb"><b>Nog geen demonstratie</b><span class="small mut">Prioriteit ${x.prio} in het demonstratieplan</span></div></div>`}
   <p style="margin-top:10px">${esc(x.waarom)}</p><p class="small"><b>Materiaal:</b> ${esc(x.mat)}${x.bij?`<br><b>Hoort bij:</b> ${esc(KK[x.bij]?KK[x.bij].n:x.bij)}`:""}</p><p class="small mut">Dosering: door Yorick te bepalen. ${src("voorstel")}</p>`,()=>{ if(x.video&&has(x.video)) SH._live=[Player.Demo(document.getElementById("dm"),x.video,{})]; }); }); };
const GMAP={A1:"Quadriceps",A2:"Hamstrings",A3:"Billen en heupen",A4:"Borst",A5:"Rug",A6:"Core en rompstabiliteit",A7:"Kuiten en onderbenen",B1:"Billen en heupen",B2:"Quadriceps",B3:"Rug",B4:"Schouders",B5:"Hamstrings",B6:"Binnen- en buitenkant bovenbenen",B7:"Core en rompstabiliteit",B7b:"Core en rompstabiliteit"};
const libGroup=c=>GMAP[c.k];

// ---------- lichaamskaart ----------
let BM={mode:"oefening",k:"A1"};
R.lichaam=()=>{ const W=V.AUDIT.weeks["8"];
  let lv={}, info="";
  if(BM.mode==="oefening"){ const c=KK[BM.k]; lv=levelsOf(c); info=`<p class="small"><b>Primair:</b> ${esc(c.P.join(", "))}${c.S.length?` · <b>secundair:</b> ${esc(c.S.join(", "))}`:""}</p>`; }
  else { const t=W.t; Object.entries(t).forEach(([g,[lo,hi]])=>{ lv[g]=hi>=6?1:(hi>=3?.5:(hi>0?.25:0)); });
    info=`<ul class="list sets">${Object.entries(t).sort((a,b)=>b[1][1]-a[1][1]).map(([g,[lo,hi]])=>`<li><div class="item" style="min-height:40px"><span class="grow small">${esc(g)}</span><span class="bar mini" aria-hidden="true"><i style="width:${Math.min(100,hi/16*100)}%"></i></span><b class="small num" style="width:64px;text-align:right">${hi?hi+" sets":"–"}</b></div></li>`).join("")}</ul>
     <p class="small mut">Sets per week volgens het schema van week 8 (Kracht A + B), niet wat je echt deed. Een directe set telt als 1, een indirecte als ½. Pilates en warming-up tellen niet mee.</p>`; }
  A.innerHTML=top("Lichaam",{kicker:"Doelspieren"})+`<div class="chips" role="group" aria-label="Weergave"><button class="chip" data-m="oefening" aria-pressed="${BM.mode==="oefening"}">Per oefening</button><button class="chip" data-m="week" aria-pressed="${BM.mode==="week"}">Deze week</button></div>
   ${BM.mode==="oefening"?`<label class="small mut" for="ks" style="display:block;margin-top:12px">Oefening</label><select class="field" id="ks">${V.K.map(c=>`<option value="${c.k}" ${c.k===BM.k?"selected":""}>${esc(c.n)}</option>`).join("")}</select>`:""}
   <div class="duo big">${Body.svg("voor",lv)}${Body.svg("achter",lv)}</div>
   <div class="legend small"><span><i style="opacity:.55"></i>${BM.mode==="oefening"?"primair":"veel"}</span><span><i style="opacity:.24"></i>${BM.mode==="oefening"?"secundair":"middel"}</span>${BM.mode==="oefening"?"":`<span><i style="opacity:.12"></i>weinig</span>`}</div>
   ${info}
   <p class="small mut">Dit beschrijft welke spieren een oefening vooral gebruikt. Het is geen meting van spieractiviteit en geen beoordeling van je lichaam.</p>`;
  A.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ BM.mode=b.dataset.m; R.lichaam(); });
  const ks=document.getElementById("ks"); if(ks) ks.onchange=()=>{ BM.k=ks.value; R.lichaam(); }; };

// ================= rapportpagina's =================
const PAGES=[["audit","Audit spiergroepverdeling"],["tegenstrijdig","Tegenstrijdigheden"],["ontbrekend","Ontbrekende oefeningen"],["demoplan","Plan demonstraties"],["standaard","Instructiestandaard"],["progressie","Progressie"],["fasering","Gefaseerd implementeren"],["tests","Testresultaten"],["beslispunten","Beslispunten"],["bronnen","Bronnen"]];
R.rapport=()=>{ A.innerHTML=top("Rapport V3",{kicker:"Ontwikkelronde"})+`<p class="ag">Voor Yorick. Alles is een voorstel tot jij het goedkeurt.</p>
  <ul class="list card" style="padding:2px 14px">${PAGES.map(([id,t])=>`<li><a class="item" href="#${id}"><span class="grow">${t}</span><span class="ag" aria-hidden="true">›</span></a></li>`).join("")}</ul>`; };
function band(g,hi,dir){ const big=["Billen (groot)","Quadriceps","Hamstrings","Rug: breed (lats)","Rug: midden","Borst"]; const core=g==="Romp (core)";
  if(core) return hi<3?["onder","▽"]:["ok","✓"];
  if(big.includes(g)) return hi<4?["onder","▽"]:(hi>12?["veel","△"]:["ok","✓"]);
  return hi<2?["onder","▽"]:(hi>8?["veel","△"]:["ok","✓"]); }
R.audit=()=>{ const AU=V.AUDIT, G=AU.G, ws=["1","2","3","4","5","6","7","8","9","10"];
  A.innerHTML=top("Audit",{back:"#rapport"})+`<p class="ag">Spiergroepverdeling volgens Eva's schema (data/weeks.js + exercises.js + blocks.js)</p>
  <div class="card"><h3>Kort</h3><ul class="small">
   <li><b>Onderlichaam ruim, bovenlichaam dun.</b> Billen 9–16,5 sets per week, borst 2–3 en zijkant/achterkant schouder 1–2 (alleen indirect). Armen krijgen alleen indirecte sets.</li>
   <li><b>Frequentie:</b> benen 2× per week (A en B). Borst, schouders en lats elk 1× direct.</li>
   <li><b>Duwen : trekken</b> in sets ± 6 : 8 (fase 2). Trekken weegt iets zwaarder, dat is gangbaar. <b>Eenzijdig:</b> alleen A3 en A7 (vanaf wk 5) en A6 per kant.</li>
   <li><b>Week 5–7:</b> 3 weken weinig of geen bovenlichaam (wk 5 alleen benen + core, wk 6 geen kracht, wk 7 licht).</li>
   <li><b>Lopen:</b> 2–3 loopdagen per week. Kracht A op maandag volgt in week 8 op een lange loop op zondag.</li>
   <li><b>Niet bekend:</b> wat Eva echt deed (gewichten, gemiste sets) en hoeveel tijd ze per sessie heeft. Die data staan in haar app en Sheet, en die heb ik bewust niet gebruikt. De audit gaat dus over het plan, niet over haar prestaties.</li></ul></div>
  <div class="card"><h3>Matrix · fractionele sets per week</h3><p class="small mut">Direct = 1, indirect = ½ (methode Pelland e.a.). Warming-up en pilates niet meegeteld. Bandbreedte fase 1 = '2–3 sets'. ✓ passend · ▽ weinig · △ veel. De grenzen zijn een praktische coachkeuze, geen bewijs.</p>
   <div class="tw"><table class="mx"><thead><tr><th>Spiergroep</th>${ws.map(w=>`<th>wk ${w}</th>`).join("")}<th>direct wk 8</th></tr></thead><tbody>
   ${G.map(g=>`<tr><th>${esc(g)}</th>${ws.map(w=>{ const [lo,hi]=AU.weeks[w].t[g]; const [c,s]=AU.weeks[w].sess.length?band(g,hi):["leeg","–"]; return `<td class="${c}">${hi?(lo!==hi?lo+"–"+hi:hi):"0"} <span aria-hidden="true">${hi?s:""}</span></td>`; }).join("")}<td>${AU.weeks["8"].direct[g]||'<span class="mut">alleen indirect</span>'}</td></tr>`).join("")}
   </tbody></table></div>
   <p class="small mut">Week 9 = raceweek (licht, B alleen B3, B4, B7). Week 10–12 zijn nog concept. Week 0 (kennismaking) en de 'Sportles met Charel' (wk 5) zijn niet geteld: inhoud onbekend.</p></div>
  <div class="card"><h3>Wat past bij Eva: frequentie en volume</h3>
   <p class="small"><b>Bewijs</b><br>
   · Elke set helpt, maar extra sets leveren steeds minder op. Voor kracht gaat dat sneller dan voor spiergroei (Pelland e.a. 2026; ik heb samenvattingen en de preprint gelezen, niet de volledige tekst).<br>
   · Bij gelijk volume maakt 1× of 2× per week weinig uit voor spiergroei (Schoenfeld e.a. 2019). Volgens dezelfde analyse hangt frequentie wel samen met kracht.<br>
   · De ACSM (2026, gelezen: alleen de samenvatting) adviseert alle grote spiergroepen minstens 2× per week te trainen, met 2–3 sets per oefening. Voor spiergroei noemt de samenvatting ± 10 sets per spiergroep per week. Trainen tot falen is niet nodig.<br>
   · Lopen naast krachttraining remt spiergroei en maximale kracht meestal niet (Schumann e.a. 2022). 2–3 krachtsessies per week verbeterden in studies de loopeconomie en tijdritten bij lopers (Blagrove e.a. 2018).</p>
   <p class="small"><b>Coachkeuze (voorstel, geen bewijs)</b><br>
   · Grote beenspieren: ± 6–12 sets per week is genoeg naast 2–3 loopdagen. Billen zitten daar in week 10–12 boven (16,5): dat kan, maar let op de belasting bij lopen.<br>
   · Bovenlichaam: zet borst, rug en schouders naar ± 6–10 sets per week en 2× per week. Bijvoorbeeld zo: een lateral raise en face pull in Kracht B, en push-ups of schuin bankdrukken naast de rij in Kracht A. Dat kost ± 8–10 minuten per sessie.<br>
   · Kuiten: met gebogen knie toevoegen (soleus). A7 traint alleen met gestrekte knie.<br>
   · Eenzijdig: step-up of eenbenige RDL als volgende stap, passend bij lopen.<br>
   · Zware benen niet direct na de lange loop. Dat is een praktische regel; ik ken er geen sterk bewijs voor.<br>
   Of dit past, hangt af van de tijd die Eva heeft en wat ze zelf wil. Dat weet ik niet: beslispunt.</p></div>`; };
R.tegenstrijdig=()=>{ A.innerHTML=top("Tegenstrijdigheden",{back:"#rapport"})+`<p class="ag">Video, kaart, logger en schema moeten dezelfde variant en dosering tonen.</p>
  ${V.C.map(c=>`<div class="card"><div class="row"><b class="grow">${c.id} · ${esc(c.wat)}</b><span class="badge">${c.ernst}</span></div><p class="small mut" style="margin:4px 0">${esc(c.waar)}</p><p class="small">${esc(c.nu)}</p><p class="small ag">→ ${esc(c.oplossing)}</p></div>`).join("")}
  <p class="small mut">Automatische scan over alle codes (tempo in de uitleg tegenover het tempoveld, naam tegenover dosering, meerdere bewegingen per code) en een handmatige controle van de alternatieven.</p>`; };
R.ontbrekend=()=>{ const g=[...new Set(V.LIB.map(x=>x.groep))];
  A.innerHTML=top("Ontbrekende oefeningen",{back:"#rapport"})+`<p class="ag">${V.LIB.length} oefeningen, elk met een functie. Rol: vervanger · variant · aanvulling. Prioriteit 1 = eerst.</p>
  ${g.map(gr=>`<div class="card"><h3>${esc(gr)}</h3><ul class="list">${V.LIB.filter(x=>x.groep===gr).map(x=>`<li><div class="item" style="align-items:flex-start"><span class="badge">${x.prio}</span><span class="grow"><b>${esc(x.n)}</b> <span class="small mut">${esc(x.en)}</span><br><span class="small">${esc(x.waarom)}</span><br><span class="small mut">${esc(x.rol)} · ${esc(x.mat)}${x.bij?` · bij ${esc(x.bij)}`:""}${x.video?" · video ✓":""}</span></span></div></li>`).join("")}</ul></div>`).join("")}
  <p class="small mut">Bewust niet opgenomen: honderden varianten, machines die TrainMore misschien niet heeft (dat weet ik niet), en oefeningen zonder duidelijke functie voor Eva's doelen.</p>`; };
R.demoplan=()=>{ const done=Object.keys(MEDIA);
  A.innerHTML=top("Plan demonstraties",{back:"#rapport"})+`<div class="card"><h3>Klaar (${done.length})</h3><div class="grid3">${done.map(k=>`<button class="thumbbig" style="background-image:url(media/${k}.jpg)" data-demo="${k}" aria-label="${esc(MEDIA[k].name)}"><span>${esc(MEDIA[k].name)}</span></button>`).join("")}</div></div>
  ${V.DEMO.map(([p,w,n])=>`<div class="card"><b>${esc(p)}</b><p class="small" style="margin:4px 0">${esc(w)}</p><p class="small mut">${esc(n)}</p></div>`).join("")}
  <div class="card"><h3>Hoe ik de techniek controleerde</h3><p class="small">Van elke oefening heb ik begin- en eindbeeld bekeken en zichtbare fouten verbeterd. Voorbeelden: kussens van de abductor zweefden naast het hoofd, de rugleuning van de leg press stond los van de romp, het hoofd ging bij de push-up op de bank door de bank, en de onderarm bij de zijplank was niet te zien. Hoeken en apparaatmaten heb ik zelf gekozen. Dat is <b>geen professionele validatie</b>.</p>
   <p class="small"><b>Te controleren door een vakpersoon:</b> diepte van de split squat, hoek van het heupkussen bij de hip thrust, kniehoek onderin bij de leg press, kniestand tegenover het draaipunt bij de leg curl, hoe ver je achterover leunt bij de lat pulldown, rompbeweging bij het roeien, en of de schouderbladen meebewegen. Het model kan de schouderbladen niet apart bewegen: dat is een beperking van het rig.</p></div>`;
  A.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>demoSheet(b.dataset.demo)); };
R.standaard=()=>{ A.innerHTML=top("Instructiestandaard",{back:"#rapport"})+V.STANDARD.map(([t,l])=>`<div class="card"><h3>${esc(t)}</h3><ul class="small">${l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")+`<a class="btn ghost" href="#kaart-A3">Voorbeeld: kaart split squat</a>`; };
R.progressie=()=>{ A.innerHTML=top("Progressie",{back:"#rapport"})+`<p class="ag">Beslisregels die Yorick moet goedkeuren. De app past nooit zelf iets aan.</p>`+V.PROG.regels.map(([t,x,b])=>`<div class="card"><h3>${esc(t)}</h3><p class="small">${esc(x)}</p><p class="small mut">${esc(b)}</p></div>`).join("")+`<div class="card"><h3>Kracht, lopen, pilates, mobiliteit</h3><p class="small">${esc(V.PROG.combinatie)}</p></div><div class="card"><h3>Na de 10 km</h3><p class="small">${esc(V.PROG.na_raceweek)}</p></div>`; };
R.fasering=()=>{ A.innerHTML=top("Gefaseerd implementeren",{back:"#rapport"})+V.FASE.map(([t,x,n])=>`<div class="card"><h3>${esc(t)}</h3><p class="small">${esc(x)}</p>${n?`<p class="small mut">${esc(n)}</p>`:""}</div>`).join("")+`<p class="small mut">In de raceweek (11–17 jan) gaat niets nieuws live. De livegang van v72 op 1 januari staat los van deze ronde.</p>`; };
R.tests=()=>{ const T=window.TESTS||[]; A.innerHTML=top("Testresultaten",{back:"#rapport"})+`<p class="ag">${T.length?T.filter(t=>t.ok).length+" van "+T.length+" geslaagd":"Nog niet gedraaid"}</p><ul class="list card" style="padding:2px 14px">${T.map(t=>`<li><div class="item" style="min-height:44px"><span class="tag">${t.ok?"✓":"✗"}</span><span class="grow small">${esc(t.n)}${t.d?` <span class="mut">· ${esc(t.d)}</span>`:""}</span></div></li>`).join("")}</ul><p class="small mut">Chromium (Playwright). Geen Safari/WebKit beschikbaar: niet getest.</p>`; };
R.beslispunten=()=>{ const B=[
 ["Animatiestijl","Onyx, Grafiet of Silhouet (de V3-video's zijn in Onyx gemaakt)."],
 ["Q2 en zijplank (T2)","Beenlift in fase 1 en 2: ja of nee?"],
 ["Leg curl-tempo (T4)","2 of 3 tellen terug?"],
 ["Codes splitsen (T6)","B7 → B7 (dead bug) + B8 (zijplank). Raakt logger en schema."],
 ["Bovenlichaam","Meer directe sets en 2× per week voor borst, rug en schouders? En de gaten in week 5–7?"],
 ["Tijd per sessie","Hoeveel minuten heeft Eva? Dat bepaalt of er aanvullingen bij passen."],
 ["Volgorde push-ups","Knieën → bank → tenen (app) of bank → knieën → tenen?"],
 ["Vakpersoon","Wie controleert de 26 video's en de cues, en wanneer?"],
 ["Uitbreiding","Welke P1-oefeningen komen in het volgende blok?"],
 ["Progressieregels","Akkoord op dubbele progressie, stagnatie en lichte weken zoals voorgesteld?"],
 ["Rekentijd","P1-renders (± 2 uur) nu of na de beslissingen?"],
 ["Livegang","Video's na de raceweek achter een schakelaar, eerst alleen voor Yorick?"]];
 A.innerHTML=top("Beslispunten",{back:"#rapport"})+`<ol class="card small dec">${B.map(([t,x])=>`<li><b>${esc(t)}</b><br>${esc(x)}</li>`).join("")}</ol>`; };
R.bronnen=()=>{ A.innerHTML=top("Bronnen",{back:"#rapport"})+`<ul class="card small">${V.BRONNEN.map(([t,u])=>`<li style="margin-bottom:10px">${esc(t)}<br><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></li>`).join("")}</ul><p class="small mut">Geen andere bronnen gebruikt. Spier-indelingen en cues zijn gangbare coachpraktijk en staan gemarkeerd als voorstel.</p>`; };

// ================= router =================
function route(){ stopAll(); closeSheet(); document.getElementById("tabs").hidden=false; window.scrollTo(0,0);
  const h=(location.hash||"#vandaag").slice(1); const i=h.indexOf("-"); const name=i<0?h:h.slice(0,i), arg=i<0?undefined:h.slice(i+1);
  (R[name]||R.vandaag)(arg);
  const tab={vandaag:"vandaag",training:"training",oefeningen:"oefeningen",kaart:"oefeningen",lichaam:"lichaam"}[name]||(PAGES.some(p=>p[0]===name)||name==="rapport"?"rapport":"vandaag");
  document.querySelectorAll(".tabs a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.t===tab)); document.querySelectorAll(".tabs a[aria-current]").forEach(a=>a.setAttribute("aria-current","page"));
  const h1=A.querySelector("h1"); document.title=(h1?h1.textContent+" · ":"")+"Eva V3 prototype"; }
addEventListener("hashchange",route); route();
window.__v3={Rest,route,get LG(){return LG}};
})();
