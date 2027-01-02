// Eén speler voor demonstraties en begeleide sessies. Geen eigen renderlus: de browser speelt de video.
(function(){
const M=()=>window.MEDIA||{};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const BREATH={P6:{Omhoog:"Uitademen",Knijpen:"Uitademen",Zakken:"Inademen"},Q2:{"Been omhoog":"Uitademen","Been omlaag":"Inademen"},
 P4:{Wissel:"Inademen",Links:"Uitademen",Rechts:"Uitademen"},P3:{Zakken:"Inademen",Omhoog:"Uitademen"},
 S_CATCOW:{"Naar kat · uitademen":"Uitademen","Naar koe · inademen":"Inademen"},S_9090:{"Voorover reiken":"Uitademen"},S_WGS:{"Open draaien":"Uitademen","Terug":"Inademen"},
 A1:{Zakken:"Inademen",Omhoog:"Uitademen"},A2:{Zakken:"Inademen",Omhoog:"Uitademen"},A7:{Omhoog:"Uitademen",Zakken:"Inademen"}};
const GEN={Zakken:"Inademen",Omlaag:"Inademen",Terug:"Inademen",Dicht:"Inademen","Heupen omlaag":"Inademen",Omhoog:"Uitademen",Uitduwen:"Uitademen",Trekken:"Uitademen",Buigen:"Uitademen",Open:"Uitademen","Heupen omhoog":"Uitademen",Vasthouden:"Rustig doorademen",Vast:"Doorademen","Rechterarm + linkerbeen":"Uitademen","Linkerarm + rechterbeen":"Uitademen"};
function phaseAt(key,t){ const m=M()[key]; if(!m) return null; let a=0; for(const [n,d] of m.phases){ if(t<a+d) return {n,f:(t-a)/d}; a+=d; } const l=m.phases[m.phases.length-1]; return {n:l[0],f:1}; }
function stage(key,{side="",label=""}={}){
  const m=M()[key]; const el=document.createElement("div"); el.className="stage"; if(m&&m.w>m.h) el.style.aspectRatio=m.w+"/"+m.h;
  if(!m){ el.classList.add("err"); el.innerHTML=`<div class="fb"><b>Nog geen nieuwe demonstratie</b><span class="mut small">Volg de stappen hieronder.</span></div>`; return {el,video:null}; }
  el.innerHTML=`<video playsinline muted loop preload="metadata" poster="media/${key}.jpg" aria-label="Demonstratie ${m.name}">
     <source src="media/${key}.mp4" type="video/mp4"><source src="media/${key}.webm" type="video/webm"></video>
     <img class="still" alt="" hidden><span class="lab">${label||"Video · "+m.cam}</span>${side?`<span class="side">${side}</span>`:""}
     <div class="phase"><b></b><span></span></div><div class="prog"><i></i></div>
     <div class="fb"><b>De video laadt niet</b><span class="mut small">Begin- en eindhouding:</span><div class="row"><img src="media/${key}-begin.jpg" alt="Beginhouding" style="width:45%;border-radius:8px"><img src="media/${key}-eind.jpg" alt="Eindhouding" style="width:45%;border-radius:8px"></div></div>`;
  const v=el.querySelector("video");
  v.addEventListener("error",()=>el.classList.add("err"),true);
  v.querySelectorAll("source")[1].addEventListener("error",()=>{ if(!v.currentSrc) el.classList.add("err"); });
  // alleen spelen als zichtbaar en de pagina op de voorgrond is
  const io=new IntersectionObserver(es=>{ es.forEach(e=>{ el._vis=e.isIntersecting; if(!e.isIntersecting) v.pause(); else if(el._want) v.play().catch(()=>{}); }); },{threshold:.25});
  io.observe(el); el._io=io;
  return {el,video:v};
}
document.addEventListener("visibilitychange",()=>{ document.querySelectorAll(".stage video").forEach(v=>{ if(document.hidden) v.pause(); else { const s=v.closest(".stage"); if(s._want&&s._vis) v.play().catch(()=>{}); } }); });
// ---------- demonstratie (leren) ----------
const SEG=[["schouder","elleboog"],["elleboog","pols"],["heup","knie"],["knie","enkel"],["enkel","bal"]];
function jointsSVG(key,f,mirror){ const P=(window.PTS||{})[key], m=M()[key]; if(!P||!m) return "";
  const W=P.w,H=P.h, i=Math.max(0,Math.min(P.n-1,f)); const g=n=>{ const a=P.j[n]; return a&&a[i]; };
  const X=p=>(mirror?1-p[0]:p[0])*W, Y=p=>p[1]*H; let out="";
  const far=(a,b)=>{ const pa=g(a+".L"),pb=g(a+".R"); return pa&&pb?(pa[2]>pb[2]?".L":".R"):""; };
  [".L",".R"].forEach(sd=>{ const op=far("heup")===sd?0.38:0.92;
    SEG.forEach(([a,b])=>{ const p=g(a+sd),q=g(b+sd); if(p&&q) out+=`<line x1="${X(p)}" y1="${Y(p)}" x2="${X(q)}" y2="${Y(q)}" style="opacity:${op}"/>`; });
    ["schouder","elleboog","pols","heup","knie","enkel"].forEach(n=>{ const p=g(n+sd); if(p) out+=`<circle cx="${X(p)}" cy="${Y(p)}" r="${W/80}" style="opacity:${op}"/>`; }); });
  const a=g("schouder.L"),b=g("schouder.R"),c=g("heup.L"),d=g("heup.R");
  if(a&&b&&c&&d){ const mx=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]; const u=mx(a,b),v=mx(c,d); out+=`<line class="sp" x1="${X(u)}" y1="${Y(u)}" x2="${X(v)}" y2="${Y(v)}"/>`; }
  return `<svg class="jt" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${out}</svg>`; }
function Demo(root,key,{kanten=false,label=""}={}){
  const m=M()[key]; const s=stage(key,{side:kanten?"Links":"",label}); root.innerHTML=""; root.append(s.el);
  const c=document.createElement("div"); c.className="ctrl"; c.setAttribute("role","group"); c.setAttribute("aria-label","Bediening demonstratie");
  c.innerHTML=`<button data-a="play" aria-pressed="${!reduce}">${reduce?"Afspelen":"Pauze"}</button><button data-a="slow" aria-pressed="false">½ snelheid</button><button data-a="begin" aria-pressed="false">Begin</button><button data-a="eind" aria-pressed="false">Eind</button>`
   +(kanten?`<button data-a="side" aria-pressed="false" style="grid-column:span 2">Rechts tonen</button>`:"")
   +`<button data-a="breath" aria-pressed="false" style="grid-column:span 2">Ademhaling</button><button data-a="joints" aria-pressed="false" style="grid-column:span 2" ${(window.PTS||{})[key]?"":"disabled"}>Gewrichten</button>`;
  root.append(c); if(!s.video) { c.querySelectorAll("button").forEach(b=>b.disabled=true); return {stop(){}}; }
  const v=s.video, still=s.el.querySelector(".still"), pb=s.el.querySelector(".phase b"), ps=s.el.querySelector(".phase span"), pr=s.el.querySelector(".prog i");
  let breath=false, hold=null, raf=0, joints=false; const jbox=document.createElement("div"); jbox.className="jbox"; s.el.append(jbox);
  const jcap=document.createElement("span"); jcap.className="jcap"; jcap.textContent="Gewrichten: illustratie, geen meting"; jcap.hidden=true; s.el.append(jcap);
  const drawJ=()=>{ if(!joints){ jbox.innerHTML=""; jcap.hidden=true; return; } jcap.hidden=false; const P=(window.PTS||{})[key]; if(!P) return;
    const f=hold==="begin"?0:(hold==="eind"?((m.fe||Math.round(P.n/2))-1):Math.floor(v.currentTime*P.fps)); jbox.innerHTML=jointsSVG(key,f,v.classList.contains("mirror")); };
  s.el._want=!reduce; if(!reduce && s.el._vis!==false) v.play().catch(()=>{});
  if(reduce){ hold="begin"; showHold(); }
  function showHold(){ still.hidden=!hold; if(hold){ still.src=`media/${key}-${hold}.jpg`; still.className="still"+(v.classList.contains("mirror")?" mirror":""); v.pause(); pb.textContent=hold==="begin"?"Beginhouding":"Eindhouding"; ps.textContent="stilgezet"; pr.style.width="100%"; } drawJ(); }
  // tekst bijwerken alleen tijdens afspelen (rVFC of timeupdate, geen eigen lus als het stilstaat)
  function upd(){ if(hold) return; const p=phaseAt(key,v.currentTime); if(p){ pb.textContent=p.n; const b=breath&&((BREATH[key]&&BREATH[key][p.n])||GEN[p.n]); ps.textContent=(b?b+" · ":"")+(v.playbackRate<1?"halve snelheid":"tempo zoals voorgeschreven"); pr.style.width=(v.currentTime/m.dur*100)+"%"; } drawJ(); }
  const loop=()=>{ upd(); if(!v.paused) raf=v.requestVideoFrameCallback?v.requestVideoFrameCallback(loop):requestAnimationFrame(loop); };
  v.addEventListener("play",()=>{ raf=v.requestVideoFrameCallback?v.requestVideoFrameCallback(loop):requestAnimationFrame(loop); });
  v.addEventListener("loadedmetadata",upd);
  c.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const a=b.dataset.a;
    if(a==="play"){ hold=null; showHold(); c.querySelectorAll('[data-a=begin],[data-a=eind]').forEach(x=>x.setAttribute("aria-pressed","false"));
      if(v.paused){ s.el._want=true; v.play().catch(()=>{}); b.textContent="Pauze"; b.setAttribute("aria-pressed","true"); } else { s.el._want=false; v.pause(); b.textContent="Afspelen"; b.setAttribute("aria-pressed","false"); } }
    if(a==="slow"){ v.playbackRate=v.playbackRate<1?1:0.5; b.setAttribute("aria-pressed",String(v.playbackRate<1)); upd(); }
    if(a==="begin"||a==="eind"){ hold=hold===a?null:a; c.querySelectorAll('[data-a=begin],[data-a=eind]').forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.a===hold))); showHold(); if(!hold&&s.el._want) v.play().catch(()=>{}); const pl=c.querySelector('[data-a=play]'); pl.textContent=hold||v.paused?"Afspelen":"Pauze"; pl.setAttribute("aria-pressed",String(!hold&&!v.paused)); }
    if(a==="side"){ const r=!v.classList.contains("mirror"); v.classList.toggle("mirror",r); still.classList.toggle("mirror",r); drawJ(); s.el.querySelector(".side").textContent=r?"Rechts":"Links"; b.textContent=r?"Links tonen":"Rechts tonen"; b.setAttribute("aria-pressed",String(r)); }
    if(a==="breath"){ breath=!breath; b.setAttribute("aria-pressed",String(breath)); upd(); }
    if(a==="joints"){ joints=!joints; b.setAttribute("aria-pressed",String(joints)); drawJ(); }
  });
  return {stop(){ v.pause(); s.el._want=false; s.el._io.disconnect(); }, video:v};
}
// ---------- begeleide sessie (uitvoeren) ----------
function beep(ctx,f=660,d=.12){ try{ const o=ctx.createOscillator(), g=ctx.createGain(); o.frequency.value=f; g.gain.value=.08; o.connect(g); g.connect(ctx.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d); o.stop(ctx.currentTime+d); }catch(e){} }
function Session(root,plan,{onDone}={}){
  // plan: [{key, naam, cue, type:"reps"|"tijd", n, kanten, rust}]
  let i=0, side=0, count=0, t0=0, acc=0, running=false, timer=0, lastT=0, trans=0, ctx=null, wl=null, opts={breath:false,sound:true,far:false};
  const log=[]; const startAll=Date.now();
  root.innerHTML=`<div class="sess"><div class="kicker" id="sStep"></div><h2 id="sName" style="margin:2px 0 10px"></h2><div id="sStage"></div>
   <div class="clock"><span class="big num" id="sBig">0</span><span class="mut" id="sUnit"></span></div>
   <div class="cue" id="sCue"></div><div class="breath" id="sBreath" hidden><i></i><span></span></div>
   <p class="next" id="sNext"></p>
   <div class="chips" role="group" aria-label="Instellingen" style="margin:12px 0 120px"><button class="chip" data-o="breath" aria-pressed="false">Ademhaling</button><button class="chip" data-o="sound" aria-pressed="true">Geluid bij wissel</button><button class="chip" data-o="far" aria-pressed="false">Telefoon op de grond</button></div></div>
   <div class="dock"><div><button id="sPrev" aria-label="Vorige oefening">‹</button><button class="main" id="sMain">Start</button><button id="sNextB" aria-label="Volgende oefening">›</button></div></div>`;
  const $=id=>root.querySelector("#"+id); let st=null, v=null;
  function wake(on){ try{ if(on&&navigator.wakeLock) navigator.wakeLock.request("screen").then(x=>wl=x).catch(()=>{}); if(!on&&wl){ wl.release(); wl=null; } }catch(e){} }
  function load(){ const p=plan[i]; side=0; count=0; acc=0; trans=0;
    $("sStep").textContent=`Oefening ${i+1} van ${plan.length}`+(p.kanten?" · eerst links":"");
    $("sName").textContent=p.naam; $("sCue").textContent=p.cue||"";
    st=stage(p.key,{side:p.kanten?"Links":""}); $("sStage").innerHTML=""; $("sStage").append(st.el); v=st.video;
    if(v){ v.addEventListener("timeupdate",onTime); v.addEventListener("seeked",()=>lastT=v.currentTime); }
    $("sNext").textContent=plan[i+1]?"Hierna: "+plan[i+1].naam:"Dit is de laatste oefening";
    show(); }
  function goal(){ return plan[i].n; }
  function show(){ const p=plan[i];
    if(trans>0){ $("sBig").textContent=Math.ceil(trans); $("sUnit").textContent=side?"wissel: rechterkant":"klaar voor de volgende"; return; }
    if(p.type==="reps"){ $("sBig").textContent=count; $("sUnit").textContent=`van ${p.n} herhalingen`+(p.kanten?(side?" · rechts":" · links"):""); }
    else { const left=Math.max(0,p.n-acc); $("sBig").textContent=Math.floor(left/60)+":"+String(Math.ceil(left%60)%60).padStart(2,"0").replace(/^(\d)$/,"0$1"); $("sUnit").textContent="vasthouden"+(p.kanten?(side?" · rechts":" · links"):""); }
  }
  function onTime(){ if(!running||!v) return; const t=v.currentTime;
    if(plan[i].type==="reps" && t+0.25<lastT){ count++; if(count>=goal()) sideDone(); show(); }
    lastT=t; const ph=phaseAt(plan[i].key,t); const br=$("sBreath");
    if(opts.breath&&ph&&BREATH[plan[i].key]&&BREATH[plan[i].key][ph.n]){ br.hidden=false; br.querySelector("span").textContent=BREATH[plan[i].key][ph.n]; br.querySelector("i").style.transform=BREATH[plan[i].key][ph.n]==="Inademen"?"scale(1.5)":"scale(.8)"; } else br.hidden=true;
    if(st){ const pb=st.el.querySelector(".phase b"); if(ph) pb.textContent=ph.n; }
  }
  function tick(){ if(!running) return; const now=performance.now(), dt=(now-t0)/1000; t0=now;
    if(trans>0){ trans-=dt; if(trans<=0){ trans=0; if(ctx&&opts.sound) beep(ctx,880); } show(); }
    else if(plan[i].type==="tijd"){ acc+=dt; if(acc>=plan[i].n) sideDone(); show(); }
    timer=setTimeout(tick,250); }
  function sideDone(){ const p=plan[i];
    if(p.kanten&&side===0){ side=1; count=0; acc=0; trans=5; if(v){ v.classList.add("mirror"); st.el.querySelector(".side").textContent="Rechts"; } if(ctx&&opts.sound) beep(ctx,520,.2); try{navigator.vibrate&&navigator.vibrate(200)}catch(e){} return; }
    log.push({naam:p.naam,klaar:true}); if(ctx&&opts.sound) beep(ctx,740,.25); next(true); }
  function next(auto){ if(i<plan.length-1){ if(!auto) log.push({naam:plan[i].naam,klaar:false}); i++; load(); if(running){ trans=8; st.el._want=true; v&&v.play().catch(()=>{}); } } else finish(); }
  function prev(){ if(i>0){ i--; load(); if(running){ st.el._want=true; v&&v.play().catch(()=>{}); } } }
  function toggle(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
    running=!running; $("sMain").textContent=running?"Pauze":"Hervat"; $("sMain").setAttribute("aria-pressed",String(running));
    if(running){ t0=performance.now(); st.el._want=true; v&&v.play().catch(()=>{}); wake(true); tick(); } else { clearTimeout(timer); st.el._want=false; v&&v.pause(); wake(false); } }
  function finish(){ running=false; clearTimeout(timer); v&&v.pause(); wake(false); const min=Math.round((Date.now()-startAll)/60000);
    root.innerHTML=`<div class="kicker">Klaar</div><h1 style="margin:4px 0 8px">Mooi gedaan</h1><p class="ag">${log.filter(x=>x.klaar).length} van ${plan.length} oefeningen helemaal gedaan · ${min} min.</p>
     <div class="card"><h3>Hoe voelde het?</h3><div class="chips" style="margin-top:10px" id="fFeel"><button class="chip" aria-pressed="false">Licht</button><button class="chip" aria-pressed="false">Goed</button><button class="chip" aria-pressed="false">Zwaar</button></div>
     <h3 style="margin-top:16px">Iets gemerkt?</h3><div class="chips" style="margin-top:10px" id="fPain"><button class="chip" aria-pressed="false">Nee</button><button class="chip" aria-pressed="false">Ja, ergens pijn</button></div>
     <label class="small mut" for="fWaar" style="display:block;margin-top:10px">Waar, of wat wil je kwijt? (optioneel)</label><textarea id="fWaar" class="field"></textarea></div>
     <button class="btn" id="fOk">Bewaar</button><p class="small mut" style="margin-top:10px">Je antwoord komt in je weekbericht voor Yorick. De app past zelf niets aan je schema aan.</p>`;
    root.querySelectorAll(".chips").forEach(g=>g.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }));
    root.querySelector("#fOk").addEventListener("click",()=>onDone&&onDone()); }
  root.querySelector("#sMain").addEventListener("click",toggle);
  root.querySelector("#sNextB").addEventListener("click",()=>next(false));
  root.querySelector("#sPrev").addEventListener("click",prev);
  root.querySelectorAll("[data-o]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.o; opts[k]=!opts[k]; b.setAttribute("aria-pressed",String(opts[k])); if(k==="far") root.classList.toggle("far",opts.far); if(k==="breath") $("sBreath").hidden=!opts.breath; }));
  load();
  return {stop(){ running=false; clearTimeout(timer); v&&v.pause(); wake(false); }};
}
window.Player={Demo,Session,stage,phaseAt};
})();
