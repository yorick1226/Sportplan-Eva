/* Eva's sportplan · WEEK-tab: de dagkaarten, vandaag, gewoontes, gevoel en Oura, kralenketting, check-in,
   'toch iets anders gedaan' (S.swap) en extra training (S.extra). */
/* ======================= WEEK TAB ======================= */
function renderWeekSel(elId, onPick){
  const now = curWeek();
  $(elId).innerHTML = WEEKS.map((w,i)=>`<button class="wchip${i===W?' on':''}${i===now?' now':''}" data-w="${i}">${i===0?'Wk 0':'Wk '+i}${i===now?' •':''}</button>`).join("");
  $(elId).querySelectorAll(".wchip").forEach(b=>b.addEventListener("click",()=>{ W=+b.dataset.w; onPick(); }));
  const on = $(elId).querySelector(".on"); if(on) on.scrollIntoView({inline:"center",block:"nearest"});
}
function exRow(k, dose){ const x=EX[k]; return `<div class="ex"><span class="ex-n" style="background:var(--${x.t})">${k}</span><div class="ex-main"><div class="ex-name">${x.n}</div><div class="ex-dose">${dose}</div></div><button class="vid" data-mv="${k}" aria-label="Bekijk de beweging">▶</button></div>`; }
function targetFor(k, w, opts){
  const x = EX[k]; const f = x.f[PH(w)];
  const m = f.match(/^(\d)(?:–(\d))?\s*×\s*(.*)$/);
  let sets = m ? +(m[2]||m[1]) : 3, reps = m ? m[3] : f;
  if (opts && opts.sets) sets = opts.sets;
  if (opts && opts.reps) reps = opts.reps;
  return {sets, reps, rest:x.r};
}
function lockedHtml(w, what){
  const st = weekStart(w), sun = new Date(st.getTime()-DAYMS);
  return `<div class="card" style="text-align:center;padding:26px 18px"><div style="font-size:2.2rem"></div><h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.25rem">${what} volgt na je check-in</h3>
   <p class="small muted">Zondag ${sun.getDate()} ${MAAND[sun.getMonth()]} kijken we samen hoe je week ging en wanneer je kunt. Daarna verschijnt hier je week, op jouw maat.</p>
   <div class="tip" style="text-align:left"><b>Richting:</b> ${PHASENAME(w)}${ANCH[w]?`<br><b>Staat al vast:</b> ${ANCH[w]}`:""}</div></div>`;
}
/* Alles van vandaag gedaan? (training/activiteit van vandaag + de 4 dagelijkse gewoontes) */
function dayStatus(){
  const cw = curWeek(), ti = (cw>=0 && WEEKS[cw]) ? dayDates(cw).findIndex(d=>iso(d)===TODAY) : -1;
  if(ti<0) return null;
  const hasAct = !isLocked(cw) && !!WEEKS[cw].days[ti], act = hasAct ? !!S.days[TODAY] : true;
  const hab = HABITS.map((hb,hi)=>!!S.habits["h"+hi+"-"+TODAY]);
  return {act, hasAct, hab, all: act && hab.every(Boolean), n:(hasAct?1:0)+HABITS.length, done:(hasAct&&act?1:0)+hab.filter(Boolean).length};
}
function renderDayDone(user){
  const el=$("dayDone"); if(!el) return; const st=dayStatus();
  if(!st){ el.innerHTML=""; el.className=""; return; }
  if(!st.all){ const names=["stappen","maaltijden","eiwit","water"], todo=[...(st.hasAct&&!st.act?["training"]:[]), ...st.hab.map((v,i)=>v?null:names[i]).filter(Boolean)];
    el.className="daytodo"; el.innerHTML = st.done===0 ? "" : `<span class="dt-n">${st.done}/${st.n}</span> Nog te doen: ${todo.join(" · ")}`; if(!el.innerHTML) el.className=""; return; }
  el.className="daydone";
  el.innerHTML=`<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="17" cy="17" r="15"/><path d="M10.5 17.5l4.5 4.5 8.5-9.5"/></svg><div><b>Alles van vandaag is gedaan</b><span>${st.hasAct?"Training én je vier dagelijkse dingen":"Je vier dagelijkse dingen"} staan afgevinkt. Rust lekker, monkey 🤍</span></div>`;
  S.dayDoneSeen=S.dayDoneSeen||{};
  if(user && !S.dayDoneSeen[TODAY]){ S.dayDoneSeen[TODAY]=1; save(); setTimeout(()=>{ celebrate("Dag rond"); el.scrollIntoView({behavior:"smooth",block:"center"}); }, 1900); }
}
function renderTodayHabits(){
  const h = $("habits");
  h.innerHTML = `<div class="hab-today">${HABITS.map((hb,hi)=>{ const k="h"+hi+"-"+TODAY; return `<button data-hk="${k}" class="${S.habits[k]?'on':''}">${ic(hb[0])}${hb[1].replace(", niets overgeslagen","").replace("Eiwit bij elk eetmoment","Eiwit bij elk eetmoment")}</button>`; }).join("")}</div><p class="small muted" style="margin-top:8px">Gemist? Kijk bij Eten → Maaltijd vergeten.</p>`;
  h.querySelectorAll("[data-hk]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.hk; S.habits[k]=!S.habits[k]; save(); b.classList.toggle("on",!!S.habits[k]); renderDayDone(true); }));
}
/* ===== TOCH IETS ANDERS GEDAAN ===== */
const SWAPS = {
  loop:{n:"Hardlopen", type:"loop", e:"👟"}, A:{n:"Kracht A", type:"kracht", session:"A", e:"🏋️"}, B:{n:"Kracht B", type:"kracht", session:"B", e:"🏋️"},
  pthuis:{n:"Pilates thuis", type:"pilates", session:"C", pm:"thuis", e:"🧘‍♀️"}, pstudio:{n:"Pilates-les", type:"pilates", session:"C", pm:"studio", e:"📍"},
  tennis:{n:"Tennis", type:"tennis", e:"🎾"}, wandel:{n:"Wandelen", type:"rust", icon:"steps", e:"🚶‍♀️"}, fiets:{n:"Fietsen / spinning", type:"rust", icon:"dash", e:"🚲"},
  rust:{n:"Rust genomen", type:"rust", e:"🌙"}, anders:{n:"Iets anders", type:"rust", icon:"star", e:"✨"}
};
/* Extra training bovenop het plan (meerdere per dag mogelijk) */
const XTRA = {loop:{n:"Hardlopen",e:"👟"}, kracht:{n:"Krachttraining",e:"🏋️"}, pilates:{n:"Pilates",e:"🧘‍♀️"}, tennis:{n:"Tennis",e:"🎾"},
  wandel:{n:"Wandelen",e:"🚶‍♀️"}, fiets:{n:"Fietsen / spinning",e:"🚲"}, rek:{n:"Rekken / yoga",e:"🤸‍♀️"}, anders:{n:"Iets anders",e:"✨"}};
const xName = x => (x.t==="anders" && x.label) ? x.label : (XTRA[x.t]||XTRA.anders).n;
const xLine = x => xName(x)+(x.min?" · "+x.min+" min":"")+(x.km?" · "+x.km+" km":"")+(x.rpe?" · zwaarte "+x.rpe+"/10":"");
function effDay(w, i){
  const d = WEEKS[w].days[i]; if(!d) return d;
  const key = iso(dayDates(w)[i]), sw = (S.swap||{})[key]; if(!sw || !SWAPS[sw.t]) return d;
  const o = SWAPS[sw.t], name = sw.t==="anders" && sw.label ? sw.label : o.n;
  return {name, sub:"In plaats van: "+d.name, type:o.type, icon:o.icon||o.type, session:o.session||null, opts:{}, swapped:sw.t, orig:d};
}
function renderWeek(){
  const wk = WEEKS[W], dates = dayDates(W), locked = isLocked(W);
  $("kicker").textContent = (locked ? "Week "+W+" · nog in te vullen" : wk.kicker + (isConcept(W)?" · concept":"")) + " · " + fmtRange(dates[0], dates[dates.length-1]);
  $("wtitle").textContent = locked ? "Week "+W+" " : wk.title; $("intro").textContent = locked ? "Deze week maken we samen, na je check-in." : wk.intro; $("focus").textContent = wk.focus;
  renderRosary();
  $("weekOpen").style.display = locked ? "none" : ""; document.querySelector(".whead-prog").style.display = locked ? "none" : "";
  $("weekLocked").innerHTML = locked ? lockedHtml(W, "Je week") : (isConcept(W) ? `<div class="concept">${ic("lock")} <b>Conceptweek.</b> Deze week is nog niet samen afgestemd. Volg dit concept op gevoel en pas aan wat niet past. De check-in van zondag geldt nog steeds.</div>` : "");
  if (locked){ renderTodayHabits(); renderDayDone(false); return; }
  const el = $("days"); el.innerHTML = ""; $("todayDay").innerHTML = "";
  wk.days.forEach((d0,i)=>{
    const dt = dates[i], key = iso(dt), isToday = key===TODAY;
    if (d0.opts.done && S.days[key]===undefined) S.days[key]=true;
    const d = effDay(W, i);
    const div = document.createElement("div"); div.className = "day"+(isToday?" today"+(S.days[key]?"":" open"):"")+(renderWeek._last===key && !(isToday && !S.days[key])?" open":"");
    let body = d.opts.note ? `<div class="tip">${d.opts.note}</div>` : "";
    const wType = d.session==="K" ? "kracht" : (d.session==="C" ? ((S.pmode||{})[key]==="thuis" ? "pilates" : null) : (WUCD[d.type] ? d.type : null));
    const isTennisDay = /tennis/i.test(d.name) && d.type!=="tennis";
    if (wType) body += wucd(wType,"wu", isTennisDay?"lopen":"") + (isTennisDay ? wucd("tennis","wu","tennis") : "");
    const isPil = d.session==="C";
    const pm = (S.pmode||{})[key];
    if (isPil){
      body += `<p class="small" style="margin-top:10px"><b>Hoe doe je pilates deze keer?</b></p><div class="pmode"><button data-pm="studio" class="${pm==='studio'?'on':''}"><span>📍</span>Les in een studio</button><button data-pm="thuis" class="${pm==='thuis'?'on':''}"><span>🏠</span>Thuis met schema</button></div>`;
      if (!pm) body += `<p class="small muted" style="margin-top:8px"><b>Aanrader: een les bij een studio</b> (matpilates of reformer). Zwaarder, en een docent let op je techniek. Thuis? Dan volg je het schema hieronder, met je pilatesring en 2 lichte halters.</p>`;
      if (pm==="studio") body += `<div class="tip">📍 Geniet van je les! Geen schema nodig. Zin in iets extra's? Doe na de les alleen de push-ups en de bridge met ring, 2 sets.</div>` + ["P3","P5"].map(k=>exRow(k,"2 sets, optioneel")).join("") + `<p class="small muted" style="margin-top:8px">Tip: matpilates is goedkoper en lijkt op dit schema; reformer is pittiger en werkt met veren. Beide zijn prima.</p>`;
    }
    if (d.session && (!isPil || pm==="thuis")){
      if (isPil) body += `<div class="tip">🧺 <b>Nodig thuis:</b> yogamat, mini-band, lange weerstandsband. Zie Training → Benodigdheden.</div>`;
      const list = sesList(d, W);
      body += `<details class="exlist"><summary><span class="s-main">🏋️ ${list.length} oefeningen<span class="s-sub">Uitleg en voorbeeld per oefening</span></span></summary>` + list.map(k=>{ const t=targetFor(k,W,d.opts); return exRow(k, t.sets+" × "+t.reps+" · rust "+fmtSec(t.rest)); }).join("") + `</details>`;
      body += `<button class="btn go" data-log="${key}">▶ Start & log training</button><p class="small muted" style="margin:8px 2px 0">🎒 In je tas: waterfles, handdoek, snack voor erna, koptelefoon.</p>`;
    } else if (d.type==="loop"){ const rr=(S.runs||{})[key]||{};
      body += `<p class="small">Rustig = je kunt hele zinnen praten. Vlakke ondergrond voor je enkel.</p><div class="runf"><div><label>Afstand (km)</label><input type="number" inputmode="decimal" step="0.1" data-run="${key}" data-f="km" value="${rr.km||''}" placeholder="5"></div><div><label>Tijd (min)</label><input type="number" inputmode="numeric" data-run="${key}" data-f="min" value="${rr.min||''}" placeholder="32"></div></div><div class="small muted" style="margin-top:6px" data-pace="${key}">${pace(rr)}</div>`; }
    const rid = rtFor(d);
    if (rid) body += (d.type==="rust" ? `<p class="small" style="margin-bottom:10px">Rustdag: je ${ROUT[rid].n.toLowerCase()} en je stappen halen. Genieten!</p>` : "") + rtCard(rid, key, W);
    const swapHtml = d.swapped
      ? `<div class="swapbar"><span>↔ Aangepast: <b class="sw-n">${d.name}</b> in plaats van ${d.orig.name}</span><button data-swreset>Terug naar plan</button></div>`
      : (d.type!=="rust" || isToday || dt < new Date() ? `<details class="swapq"><summary>↔ Toch iets anders gedaan?</summary><p class="small muted" style="margin:8px 0">Kies wat je echt gedaan hebt. Dan log je dat, en nemen we het mee in je volgende week.</p><div class="swapopts">${Object.entries(SWAPS).filter(([k,o])=>!(o.session && o.session===d.session) && !(o.type===d.type && !o.session && k!=="anders" && k!=="wandel" && k!=="fiets")).map(([k,o])=>`<button data-swap="${k}">${o.e} ${o.n}</button>`).join("")}</div></details>` : "");
    const canX = isToday || dt < new Date(), XL=(S.extra||{})[key]||[];
    const xHtml = canX ? `<div class="xtra">${XL.map((x,j)=>`<div class="xcard"><div class="xtop"><b>➕ Extra: <span class="xn">${xName(x)}</span></b><button data-xdel="${j}">Verwijder</button></div>
        ${x.t==="anders"?`<div class="runf"><div style="flex:1"><label>Wat heb je gedaan?</label><input type="text" data-xf="label" data-xi="${j}" value="${(x.label||"").replace(/"/g,"&quot;")}" placeholder="Bijv. yoga, dansles, zwemmen"></div></div>`:""}
        <div class="runf"><div><label>Hoe lang (min)</label><input type="number" inputmode="numeric" data-xf="min" data-xi="${j}" value="${x.min||""}" placeholder="30"></div>${x.t==="loop"?`<div><label>Afstand (km)</label><input type="number" inputmode="decimal" step="0.1" data-xf="km" data-xi="${j}" value="${x.km||""}" placeholder="5"></div>`:""}</div>
        <p class="small" style="margin:10px 0 6px">Hoe zwaar voelde het? <span class="muted">(1 = heel licht, 10 = alles gegeven)</span></p>
        <div class="dots srpe-dots">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<div class="dot ${x.rpe==n?"on":""}" role="button" data-xr="${n}" data-xi="${j}">${n}</div>`).join("")}</div></div>`).join("")}
      <details class="swapq xadd"><summary>➕ ${XL.length?"Nog een extra training toevoegen":"Extra training gedaan?"}</summary><p class="small muted" style="margin:8px 0">Iets gedaan bovenop je plan? Voeg het toe. Je planning van vandaag blijft staan, en we tellen het mee voor volgende week.</p><div class="swapopts">${Object.entries(XTRA).map(([k,o])=>`<button data-xadd="${k}">${o.e} ${o.n}</button>`).join("")}</div></details></div>` : "";
    body = swapHtml + xHtml + body;
    const sw = (S.swap||{})[key];
    if (sw && !d.session && d.type!=="loop" && sw.t!=="rust"){
      body += `${sw.t==="anders"?`<div class="runf"><div style="flex:1"><label>Wat heb je gedaan?</label><input type="text" data-sw="label" value="${(sw.label||"").replace(/"/g,"&quot;")}" placeholder="Bijv. yoga, dansles, zwemmen"></div></div>`:""}
        <div class="runf"><div><label>Hoe lang (min)</label><input type="number" inputmode="numeric" data-sw="min" value="${sw.min||""}" placeholder="45"></div></div>
        <p class="small" style="margin:10px 0 6px">Hoe zwaar voelde het? <span class="muted">(1 = heel licht, 10 = alles gegeven)</span></p>
        <div class="dots srpe-dots">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<div class="dot ${((S.srpe||{})[key]==n)?"on":""}" role="button" data-swr="${n}">${n}</div>`).join("")}</div>`;
    }
    if (wType) body += wucd(wType,"cd", isTennisDay?"lopen":"") + (isTennisDay ? wucd("tennis","cd","tennis") : "");

    div.innerHTML = `<div class="day-head"><div class="badge t-${d.type}">${ic(ICONS[d.icon]?d.icon:d.type)}</div><div class="day-title"><div class="day-date">${isToday?'Vandaag · ':''}${fmt(dt)}</div><div class="day-name">${d.name}</div><div class="day-sub">${d.sub}</div>${rid?`<span class="rt-tag">${ROUT[rid].e} ${ROUT[rid].n} · ${rtMinutes(rid,W)} min${(S.rt||{})[key+"-"+rid]?" ✓":""}</span>`:""}${((S.extra||{})[key]||[]).length?`<span class="rt-tag xtag">➕ ${((S.extra||{})[key]).map(xName).join(", ")}</span>`:""}${(isToday || dt < new Date()) ? `<div class="headbtns">${!d.swapped?`<button class="swaphead" data-swopen>↔ Iets anders</button>`:""}<button class="swaphead" data-xopen>➕ Extra</button></div>` : ""}</div><div class="check" role="button" aria-label="Afvinken">✓</div><div class="chev">▶</div></div><div class="day-body">${body}</div>`;
    const chk = div.querySelector(".check");
    const paint = (user)=>{ chk.classList.toggle("on",!!S.days[key]); div.classList.toggle("done",!!S.days[key]); updateProg(); if(isToday){ if(user) setTimeout(()=>div.classList.toggle("open",!S.days[key]), S.days[key]?1400:0); renderDayDone(user); } };
    chk.addEventListener("click", e=>{ e.stopPropagation(); const wasDone=weekDone(W); S.days[key]=!S.days[key]; save(); syncDay(key, syncName(d,key), W); syncBackup(); paint(true); renderRosary(); if(S.days[key]){ celebrate(); if(!wasDone && weekDone(W)) setTimeout(()=>showLove("Je kraal van deze week is vol 🐒"), 1900); if(d.type!=="rust" && key===TODAY) startFuel(); } });
    div.querySelector(".day-head").addEventListener("click", ()=>div.classList.toggle("open"));
    div.querySelectorAll("[data-run]").forEach(inp=>{ inp.addEventListener("click",e=>e.stopPropagation()); inp.addEventListener("input",()=>{ S.runs=S.runs||{}; S.runs[key]=S.runs[key]||{}; S.runs[key][inp.dataset.f]=inp.value; save(); const rr=S.runs[key]; if(rr.km){ enqueue("Lopen", key, [key, rr.km, rr.min||"", rr.min?pace(rr).replace("Tempo: ","").split(" ")[0]:""]); syncBackup(); } div.querySelector("[data-pace]").textContent=pace(S.runs[key]); }); });
    div.querySelectorAll("[data-pm]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); S.pmode=S.pmode||{}; S.pmode[key]=b.dataset.pm; renderWeek._last=key; save(); syncDay(key, syncName(d,key)+" ("+(b.dataset.pm==="studio"?"studio":"thuis")+")", W); renderWeek(); }));
    div.querySelectorAll("[data-swap]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); const t=b.dataset.swap, o=SWAPS[t]; S.swap=S.swap||{}; S.swap[key]={t}; if(o.pm){ S.pmode=S.pmode||{}; S.pmode[key]=o.pm; } renderWeek._last=key; save(); syncDay(key, syncName(effDay(W,i),key), W); syncBackup(); toast(o.e+" Aangepast naar "+o.n.toLowerCase()); renderWeek(); }));
    const so = div.querySelector("[data-swopen]"); if(so) so.addEventListener("click", e=>{ e.stopPropagation(); div.classList.add("open"); const q=div.querySelector(".swapq"); if(q){ q.open=true; setTimeout(()=>q.scrollIntoView({behavior:"smooth",block:"center"}),50); } });
    div.querySelectorAll("[data-swreset]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); const o=SWAPS[(S.swap[key]||{}).t]||{}; if(o.pm && S.pmode) delete S.pmode[key]; delete S.swap[key]; renderWeek._last=key; save(); syncDay(key, d0.name, W); syncBackup(); renderWeek(); }));
    div.querySelectorAll("[data-sw]").forEach(inp=>{ inp.addEventListener("click",e=>e.stopPropagation()); inp.addEventListener("input",()=>{ S.swap[key][inp.dataset.sw]=inp.value; save(); clearTimeout(inp._t); inp._t=setTimeout(()=>{ syncDay(key, syncName(effDay(W,i),key), W); syncBackup(); if(inp.dataset.sw==="label"){ const n=effDay(W,i).name; div.querySelector(".day-name").textContent=n; const sb=div.querySelector(".sw-n"); if(sb) sb.textContent=n; } },800); }); });
    div.querySelectorAll("[data-swr]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); S.srpe=S.srpe||{}; S.srpe[key]=+b.dataset.swr; save(); div.querySelectorAll("[data-swr]").forEach(x=>x.classList.toggle("on",x===b)); syncDay(key, syncName(effDay(W,i),key), W); syncBackup(); }));
    const xo = div.querySelector("[data-xopen]"); if(xo) xo.addEventListener("click", e=>{ e.stopPropagation(); div.classList.add("open"); const q=div.querySelector(".xadd"); if(q){ q.open=true; setTimeout(()=>q.scrollIntoView({behavior:"smooth",block:"center"}),50); } });
    div.querySelectorAll("[data-xadd]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); const t=b.dataset.xadd; S.extra=S.extra||{}; (S.extra[key]=S.extra[key]||[]).push({t}); renderWeek._last=key; save(); syncExtra(key,W); syncBackup(); toast(XTRA[t].e+" Extra "+XTRA[t].n.toLowerCase()+" toegevoegd"); renderWeek(); setTimeout(()=>{ const c=[...document.querySelectorAll(".day.open .xcard")].pop(); if(c) c.scrollIntoView({behavior:"smooth",block:"center"}); },80); }));
    div.querySelectorAll("[data-xdel]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); const j=+b.dataset.xdel; S.extra[key].splice(j,1); if(!S.extra[key].length) delete S.extra[key]; renderWeek._last=key; save(); syncExtra(key,W,j); syncBackup(); renderWeek(); }));
    div.querySelectorAll("[data-xf]").forEach(inp=>{ inp.addEventListener("click",e=>e.stopPropagation()); inp.addEventListener("input",()=>{ const x=S.extra[key][+inp.dataset.xi]; x[inp.dataset.xf]=inp.value; save(); clearTimeout(inp._t); inp._t=setTimeout(()=>{ syncExtra(key,W); syncBackup(); if(inp.dataset.xf==="label"){ const n=inp.closest(".xcard").querySelector(".xn"); if(n) n.textContent=xName(x); } },800); }); });
    div.querySelectorAll("[data-xr]").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); const x=S.extra[key][+b.dataset.xi]; x.rpe=+b.dataset.xr; save(); b.parentNode.querySelectorAll("[data-xr]").forEach(y=>y.classList.toggle("on",y===b)); syncExtra(key,W); syncBackup(); }));
    const lb = div.querySelector("[data-log]"); if (lb) lb.addEventListener("click", ()=>openLogger(W,i));
    (isToday ? $("todayDay") : el).appendChild(div); paint();
  });
  $("calBtn").innerHTML = ICSWEEKS.includes(W) ? `<a class="btn ghost" href="week-${W}.ics" style="text-decoration:none;color:var(--ink)">📅 Zet deze week in mijn agenda</a><p class="small muted" style="text-align:center;margin-top:6px">Met tijden en een seintje 30 min vooraf. Verschuif ze gerust in je agenda.</p>` : "";
  if (!$("todayDay").children.length) $("todayDay").innerHTML = `<p class="small muted" style="margin:0 0 4px">${W===curWeek()?"Vandaag staat er niets gepland. Wandelen en je stappen halen is genoeg 🌙":"Je bekijkt week "+W+". Tik op de kraal met • voor deze week."}</p>`;
  // habits
  renderTodayHabits();
  const ti = dates.findIndex(d=>iso(d)===TODAY), hw = $("habWeek"); hw.innerHTML = "";
  $("habWeekH").style.display = ti>=0 ? "none" : "";
  if (ti < 0){
    hw.innerHTML = `<div class="hab-week">${HABITS.map((hb,hi)=>{ const n=dates.filter(d=>S.habits["h"+hi+"-"+iso(d)]).length; return `<span>${hb[1]}</span><span>${n}/${dates.length}</span>`; }).join("")}</div>`;
  }

  { const wd=new Date().getDay(); $("ciDet").open = W===curWeek() && wd===0; $("ciSub").textContent = $("ciDet").open ? "Op basis hiervan plannen we je volgende week" : "Vul je in op zondag"; }
  // checkin: vaste kern + vragen van deze week
  renderCore();
  $("checkin").innerHTML = `<h3 style="margin-top:18px">En deze week specifiek</h3>` + wk.checkin.map((q,qi)=>`<div class="q"><label>${qi+1}. ${q}</label><textarea data-ci="${W}-${qi}" placeholder="Jouw antwoord…">${esc(S.ci[W+"-"+qi]||"")}</textarea></div>`).join("");
  $("checkin").querySelectorAll("textarea").forEach(t=>t.addEventListener("input",()=>{ S.ci[t.dataset.ci]=t.value; save(); }));
  renderDayDone(false);
  renderTrainingRt();
  save();
}
const DIR = [["down","Tandje terug"],["equal","Zo laten"],["up","Tandje erbij"]];
const WDAYS = ["Ma","Di","Wo","Do","Vr","Za","Zo"];
function renderCore(){
  const c = S.ci, p = W+"-core-";
  const av = c[p+"av"] || {};
  $("core").innerHTML = `
   <div class="q"><label>Hoe ging je week? (1–10)</label><div class="dots" style="max-width:none;justify-content:flex-start;gap:6px">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<div class="dot${c[p+"score"]===n?' on':''}" data-score="${n}" style="width:30px;height:30px;font-size:.8rem">${n}</div>`).join("")}</div></div>
   <div class="q"><label>Volgende week…</label><div class="rate" style="margin-top:0">${DIR.map((d,i)=>`<button data-dir="${i}" class="${c[p+"dir"]===i?'on':''}"><span>${ic(d[0])}</span>${d[1]}</button>`).join("")}</div></div>
   <div class="q"><label>Wanneer kun je volgende week trainen? <span class="muted" style="font-weight:400">(tik: ochtend → avond → hele dag → niet)</span></label>
     <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${WDAYS.map(d=>{ const v=av[d]||0, lab=["–","","",""][v]; return `<button data-av="${d}" style="background:${v?'#2a2412':'var(--soft)'};border:1px solid ${v?'var(--gold)':'var(--line)'};color:var(--ink);border-radius:12px;padding:8px 0;font:inherit;font-size:.75rem;font-weight:700;cursor:pointer">${d}<span style="display:block;font-size:1.05rem">${lab}</span></button>`; }).join("")}</div></div>
   <div class="q"><label>Bijzonderheden? <span class="muted" style="font-weight:400">(afspraken, reizen, enkel, pijntjes, ongesteld, met wie wil je sporten)</span></label><textarea data-ci="${p}note" placeholder="bv. do kan ik pas 's avonds, Noa wil zo lopen">${esc(c[p+"note"]||"")}</textarea></div>`;
  $("core").querySelectorAll("[data-score]").forEach(b=>b.addEventListener("click",()=>{ c[p+"score"]=+b.dataset.score; save(); renderCore(); }));
  $("core").querySelectorAll("[data-dir]").forEach(b=>b.addEventListener("click",()=>{ c[p+"dir"]=+b.dataset.dir; save(); renderCore(); }));
  $("core").querySelectorAll("[data-av]").forEach(b=>b.addEventListener("click",()=>{ const a=c[p+"av"]=c[p+"av"]||{}; a[b.dataset.av]=((a[b.dataset.av]||0)+1)%4; save(); renderCore(); }));
  $("core").querySelector("textarea").addEventListener("input",e=>{ c[p+"note"]=e.target.value; save(); });
}
function pace(r){ if(!r||!r.km||!r.min) return "Vul in en zie je tempo per km."; const p=r.min/r.km, m=Math.floor(p), sec=Math.round((p-m)*60); return `Tempo: ${m}:${String(sec).padStart(2,"0")} min/km${+r.km>=10?" · 🏅 dubbele cijfers!":""}`; }
function weekDone(w){
  const wk = WEEKS[w], ds = dayDates(w), idx = wk.days.map((d,i)=>i).filter(i=>wk.days[i].type!=="rust");
  if (!idx.length) return false; return idx.filter(i=>S.days[iso(ds[i])]).length / idx.length >= .75;
}
function renderCountdown(){ const d=Math.ceil((new Date(2027,0,17)-new Date().setHours(0,0,0,0))/DAYMS); $("countdown").textContent = d>0 ? "🏁 nog "+d+" dagen tot je 10 km" : (d===0 ? "🏁 vandaag: de 10 km!" : "🏅 10 km gelopen"); }
function renderRosary(target){ target = target || "rosary"; if (target==="rosary") renderCountdown();
  const now = curWeek(), N = WEEKS.length, W0 = 14, W1 = 326, CMP = target==="rosary", Y0 = CMP?26:26, AMP = CMP?14:44;
  const pos = i => { const t = i/(N-1); return [W0 + t*(W1-W0), Y0 + AMP*Math.sin(Math.PI*t)]; };
  let chain = "", beads = "";
  for (let i=0;i<N-1;i++){ const [x1,y1]=pos(i),[x2,y2]=pos(i+1); chain += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ece8e1" stroke-opacity=".35" stroke-width="1" stroke-dasharray="1 4" stroke-linecap="round"/>`; }
  for (let i=0;i<N;i++){
    const [x,y]=pos(i), done=weekDone(i), sel=i===W, cur=i===now, big=i===9;
    const r = big?8:6.5, fill = done?"#ece8e1":"#080808", st = (done||cur||sel)?"#ece8e1":"#5a5650";
    const shape = big ? `<path d="M${x} ${y-r-2}L${x+r} ${y}L${x} ${y+r+2}L${x-r} ${y}Z" fill="${fill}" stroke="${st}" stroke-width="1.2"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${st}" stroke-width="1.2"/>`;
    beads += `<g class="bead" data-w="${i}">${sel?`<circle cx="${x}" cy="${y}" r="${r+5}" fill="none" stroke="#ece8e1" stroke-width=".8"/>`:""}${cur&&!done?`<circle class="cur" cx="${x}" cy="${y}" r="${r+2.5}" fill="none" stroke="#ece8e1" stroke-width=".8"/>`:""}${shape}<text x="${x}" y="${y-r-(big?9:7)}" text-anchor="middle" font-size="8" fill="${sel?'#ece8e1':'#8c877f'}" font-family="Inter">${big?'10K':i}</text><rect x="${x-13}" y="${y-26}" width="26" height="46" fill="transparent"/></g>`;
  }
  const [ex,ey]=pos(N-1);
  const pend = `<path d="M${ex} ${ey+7}V${ey+30}M${ex-6} ${ey+16}H${ex+6}M${ex} ${ey+30}l2 4-2 4-2-4z" stroke="#ece8e1" stroke-width="1" fill="none"/>`;
  const doneN = WEEKS.map((_,i)=>weekDone(i)).filter(Boolean).length;
  $(target).innerHTML = `<svg viewBox="0 0 340 ${CMP?70:86}" role="img" aria-label="12 weken als kralenketting">${chain}${pend}${beads}</svg><div class="ros-cap"><span>Week ${W}${W===now?' · nu':''}</span><span>${doneN} van ${N} kralen</span></div>`;
  $(target).querySelectorAll(".bead").forEach(g=>g.addEventListener("click",()=>{ W=+g.dataset.w; renderWeek(); renderFood(); }));
}
function updateProg(){
  const wk = WEEKS[W]; const idx = wk.days.map((d,i)=>i).filter(i=>wk.days[i].type!=="rust");
  const dts = dayDates(W); const done = idx.filter(i=>S.days[iso(dts[i])]).length, total = idx.length;
  $("progN").textContent = done; $("progT").textContent = total;
  const c = 2*Math.PI*26, fg = $("ringfg"); fg.style.strokeDasharray=c; fg.style.strokeDashoffset = c*(1-(total?done/total:0));
  const msgs=["Daar gaan we!","Lekker bezig ","Je bent goed op weg!","Bijna!","Week gehaald! "];
  $("progMsg").textContent = done>=total ? msgs[4] : msgs[Math.min(3,done)];
}

/* today / oura */
const FEELS = [["rust","Moe"],["dash","Oké"],["flame","Fit"]];
const MORNING = [
  ["Water eerst","Begin met een groot glas water, nog vóór je koffie. Je hebt de hele nacht niets gedronken."],
  ["Ontbijt met eiwit","Skyr, kwark of een ei bij je ontbijt houdt je langer vol tot de lunch."],
  ["Even naar buiten","10 minuten ochtendlicht, bijvoorbeeld op de fiets of lopend, helpt je vanavond beter in slaap te vallen."],
  ["Tas klaarzetten","Pak nu je waterfles en een snack voor vandaag, dan hoef je er straks niet meer aan te denken."],
  ["Twee minuten los","Rek even naast je bed: knieën naar je borst, rustig je heupen en schouders rond."],
  ["Rustig aan","Geen haast vanochtend. Eén ding tegelijk, de rest komt vanzelf."],
  ["Plan je eten","Weet je al wat je vanavond eet? Even kijken bij Eten scheelt straks keuzestress."]
];
function renderNudge(){
  const h = new Date().getHours(); let wkI = curWeek(), msg = null;
  const dayN = Math.floor(Date.now()/864e5);
  if (!isLocked(wkI)){ const ds = dayDates(wkI), i = ds.findIndex(d=>iso(d)===TODAY), d = i>=0 ? effDay(wkI, i) : null;
    const trainToday = d && d.type!=="rust" && !S.days[TODAY];
    if (h >= 5 && h < 12){
      if (TIP_OVERRIDE[TODAY]) msg = ["☀️","Ochtendtip", TIP_OVERRIDE[TODAY]];
      else if (trainToday) msg = ["☀️","Ochtendtip","Train je vanochtend? Eet 30–60 min vooraf iets kleins: een banaan, krentenbol of glas chocomelk. Nooit nuchter trainen."];
      else if (!(S.daily[TODAY]||{}).ready && dayN%3===0) msg = ["☀️","Ochtendtip","Kijk even naar je Oura-score en vul hem hieronder in. Dan weet je hoe zwaar je vandaag kunt gaan."];
      else { const m = MORNING[dayN % MORNING.length]; msg = ["☀️","Ochtendtip · "+m[0], m[1]]; }
    }
    else if (h >= 12 && h < 18 && trainToday) msg = ["💧","Middagtip","Training vandaag? Drink nu alvast een glas water en neem een snack mee voor erna."];
    else if (h >= 21 || h < 2) msg = ["🌙","Avondtip","Bijna bedtijd. Een bakje kwark nu helpt je spieren vannacht herstellen. Slaap lekker."];
  }
  $("nudge").innerHTML = msg ? `<div class="nudge"><span class="nudge-e" aria-hidden="true">${msg[0]}</span><div><div class="nudge-k">${msg[1]}</div>${msg[2]}</div></div>` : "";
  tipPriority();
}
function renderToday(){
  renderNudge();
  const st = S.daily[TODAY] || {};
  $("feel").innerHTML = FEELS.map((f,i)=>`<button data-f="${i}" class="${st.feel===i?'on':''}"><span>${ic(f[0])}</span>${f[1]}</button>`).join("");
  $("feel").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{ S.daily[TODAY]=Object.assign(S.daily[TODAY]||{}, {feel:+b.dataset.f}); save(); renderToday(); }));
  $("ready").value = st.ready || "";
  const r = st.ready ? +st.ready : null, f = st.feel;
  let lvl = null;
  if (f===0 || (r!==null && r<60)) lvl = 2; else if (f===1 || (r!==null && r<75)) lvl = 1; else if (f===2 || r!==null) lvl = 0;
  const L = [["#7fae95","#101a14","Groen: train zoals gepland. Geniet ervan!"],["#cfae6a","#1c170d","Oranje: train, maar doe 1 set minder of een lagere RPE."],["#c07070","#1e1111","Rood: kies pilates, mobiliteit of een wandeling. Rust is ook training."]];
  $("lightBox").innerHTML = lvl===null ? "" : `<div class="light" style="background:${L[lvl][1]}"><i style="background:${L[lvl][0]}"></i>${L[lvl][2]}</div>`;
}
$("ready").addEventListener("change",()=>{ const v=$("ready").value; S.daily[TODAY]=Object.assign(S.daily[TODAY]||{}, {ready: v?+v:undefined}); save(); renderToday(); });
let armed=false;
$("reset").addEventListener("click", e=>{
  if(!armed){ armed=true; e.target.textContent="Zeker weten? Tik nog een keer"; setTimeout(()=>{armed=false;e.target.textContent="Vinkjes van deze week wissen";},3000); return; }
  dayDates(W).forEach(d=>{ const k=iso(d); delete S.days[k]; Object.keys(S.habits).forEach(h=>{ if(h.endsWith("-"+k)) delete S.habits[h]; }); });
  save(); armed=false; e.target.textContent="Vinkjes van deze week wissen"; renderWeek();
});
