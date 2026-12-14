/* Eva's sportplan · vaste inhoud van de tabs Training (standaardweek, fases, oefeningkaarten, trap) en Gids (tijdlijn, spier en vet).
   Draait één keer bij het laden; heeft js/moves.js nodig (cueHTML). */
/* ======================= TRAINING TAB (static) ======================= */
const STRIP = [["Ma","","A","kracht"],["Di","","Rust","rust"],["Wo","","Loop","loop"],["Do","","B","kracht"],["Vr","","Rust","rust"],["Za","","Pilates","pilates"],["Zo","","Loop","loop"]];
$("strip").innerHTML = STRIP.map(s=>`<div class="sd" style="border-color:var(--${s[3]});background:color-mix(in srgb, var(--${s[3]}) 14%, #111)">${s[0]}<span class="e">${s[1]}</span>${s[2]}</div>`).join("");
const PHS = [["Week 0 · proef","11–15 nov","Kennismaken en de sportschool leren kennen","rust"],["Fase 1 · techniek leren","16 nov – 13 dec","2–3 × 10–12, RPE 6–7 · meting wk 4","loop"],["Fase 2 · opbouwen","14 dec – 10 jan","3 × 8–12, RPE 7–8 · wk 7 licht · meting wk 8","pilates"],["Fase 3 · sterker worden","11 jan – 7 feb","Wk 9 licht + 10 km  · daarna 4 × 6–10 · eindmeting wk 12","kracht"]];
$("phases").innerHTML = PHS.map(p=>`<div class="phase" style="border-left-color:var(--${p[3]})"><b>${p[0]}</b><span class="small muted">${p[1]}</span><div class="small">${p[2]}</div></div>`).join("");
function fig(kind){
  const L="#ece8e1";
  const b = d=>`<path d="${d}" fill="none" stroke="${L}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const h = (x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${L}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="1.2" fill="${L}"/>`;
  const w = (x,y,ww,hh)=>`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="1.5" fill="none" stroke="${L}" stroke-width="1.2"/><path d="M${x+2} ${y+hh/2}H${x+ww-2}" stroke="${L}" stroke-width=".6"/>`;
  const j = (x,y)=>`<circle cx="${x}" cy="${y}" r="2" fill="#080808" stroke="${L}" stroke-width="1"/>`;
  const x = 150, g = 112; let s="";
  if(kind==="squat") s=b(`M${x+14} ${g}L${x} ${g}L${x+28} ${g-30}L${x-10} ${g-34}L${x+8} ${g-78}`)+b(`M${x+8} ${g-78}L${x+24} ${g-62}L${x+20} ${g-70}`)+h(x+14,g-91)+w(x+16,g-80,12,16)+j(x+28,g-30)+j(x-10,g-34);
  if(kind==="rdl") s=b(`M${x+14} ${g}L${x} ${g}L${x+6} ${g-36}L${x-10} ${g-64}L${x+34} ${g-84}`)+b(`M${x+34} ${g-84}L${x+30} ${g-46}`)+h(x+45,g-89)+w(x+21,g-48,18,9)+j(x+6,g-36)+j(x-10,g-64);
  if(kind==="split") s=b(`M${x+40} ${g}L${x+26} ${g}L${x+30} ${g-30}L${x} ${g-44}L${x-22} ${g-10}L${x-40} ${g-2}`)+b(`M${x} ${g-44}L${x+2} ${g-88}L${x+6} ${g-52}`)+h(x+3,g-101)+w(x,g-54,12,9)+j(x+30,g-30)+j(x-22,g-10);
  if(kind==="thrust") s=`<rect x="${x-66}" y="${g-30}" width="36" height="30" rx="2" fill="none" stroke="#5a5650" stroke-width="1"/>`+b(`M${x-36} ${g-36}L${x+2} ${g-46}L${x+32} ${g-46}L${x+34} ${g}L${x+46} ${g}`)+h(x-51,g-40)+w(x-8,g-60,22,10)+j(x+32,g-46);
  if(kind==="pushup") s=b(`M${x-62} ${g}L${x-14} ${g-16}L${x+30} ${g-30}L${x+30} ${g}`)+h(x+43,g-34)+j(x-14,g-16);
  const orn = `<path d="M20 ${g+3}H130M170 ${g+3}H280" stroke="${L}" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1 4" stroke-linecap="round"/><path d="M150 ${g}l3 3-3 3-3-3z" fill="${L}" fill-opacity=".5"/>`;
  return `<svg class="fig" viewBox="0 0 300 124" role="img" aria-label="houding">${orn}${s}</svg>`;
}
function exCard(k){
  const x = EX[k];
  return `<div class="exc"><div class="exc-h"><span class="ex-n" style="background:var(--${x.t})">${k}</span><span class="ex-name"><b>${x.n}</b></span><button class="vid" data-mv="${k}" aria-label="Bekijk de beweging">▶ Bekijk</button></div>${cueHTML(k)}
  ${x.fig?fig(x.fig):""}<div class="dose"><div><b>Fase 1</b>${x.f[0]}</div><div><b>Fase 2</b>${x.f[1]}</div><div><b>Fase 3</b>${x.f[2]}</div></div>
  ${EQ[k]?`<div class="eqbox">🔧 <b>Zo pak je hem:</b> ${EQ[k]}</div>`:""}<div class="kv">🧺 <b>Nodig:</b> ${NEED[k]||"-"}${k==="B7"?` · <button class="lnk" data-mv="B7b">zijplank bekijken</button>`:""}</div><div class="kv">${x.m?`<b>Spieren:</b> ${x.m} · `:""}<b>Rust:</b> ${fmtSec(x.r)}</div><div class="kv"><b>Zo:</b> ${x.u}</div>
  ${x.e?`<div class="kv"><b>Let op:</b> ${x.e}</div>`:""}${x.mk?`<div class="kv"><b>Makkelijker:</b> ${x.mk} · <b>Moeilijker:</b> ${x.md}</div>`:""}</div>`;
}
$("wucdAll").innerHTML = [["kracht","🏋️ Kracht"],["loop","👟 Hardlopen"],["tennis","🎾 Tennis"],["pilates","🧘 Pilates thuis"]].map(([t,l])=>`<p class="small" style="margin:12px 0 4px"><b>${l}</b></p>`+wucd(t,"wu")+wucd(t,"cd")).join("");
$("exA").innerHTML = SESS.A.map(exCard).join("") + `<div class="tip">A6 + A7 als superset: om en om, dan rust.</div>`;
$("exB").innerHTML = SESS.B.map(exCard).join("") + `<div class="tip">B5 + B6 als superset.</div>`;
$("exC").innerHTML = `<p class="small" style="margin:6px 0"><b>Thuis A</b> (even weken)</p>` + SESS.C.map(exCard).join("") + `<p class="small" style="margin:14px 0 6px"><b>Thuis B</b> (oneven weken, vanaf week 5)</p>` + SESS.CB.filter(k=>k!=="P3").map(exCard).join("");
$("stairs").innerHTML = (()=>{ const st=[["3×8","10 kg","#b8b1a7"],["3×10","10 kg","#b8b1a7"],["3×12","10 kg ✔","#b8b1a7"],["3×8","12 kg","#ece8e1"],["3×10","12 kg","#ece8e1"]];
  let s=`<svg viewBox="0 0 320 170" class="fig" role="img" aria-label="Eerst meer herhalingen, dan zwaarder">`;
  st.forEach((r,i)=>{ const hh=50+i*20, xx=10+i*61, yy=150-hh; s+=`<rect x="${xx}" y="${yy}" width="55" height="${hh}" rx="8" fill="${r[2]}" fill-opacity="0" stroke="${r[2]}" stroke-width="1"/><text x="${xx+27.5}" y="${yy+20}" text-anchor="middle" font-size="13" font-weight="600" fill="#ece8e1" font-family="Cormorant Garamond, Georgia, serif">${r[0]}</text><text x="${xx+27.5}" y="${yy+36}" text-anchor="middle" font-size="10.5" fill="#9d968c" font-family="Inter">${r[1]}</text>`; });
  return s+`<text x="72" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#b8b1a7" font-family="Inter">meer herhalingen</text><text x="221" y="38" text-anchor="middle" font-size="11" font-weight="600" fill="#ece8e1" font-family="Cormorant Garamond, Georgia, serif">zwaarder!</text><text x="10" y="166" font-size="10" fill="#9d968c" font-family="Inter">training na training →</text></svg>`; })();

/* ======================= GIDS ======================= */
const TL = [["11 nov · De start","5 km gelopen, het avontuur is begonnen","#b8b1a7"],["12 nov · Eerste keer sportschool","De machines leren kennen","#ece8e1"],["13 dec · Week 4 gehaald","Eerste meting + een nieuwe sportlegging","#ece8e1"],["Kerst · Rustiger aan","Genieten, en licht doortrainen","#d6cfc5"],["17 jan · De 10 km! ","Met Noa en Yorick, daarna brunch","#b8b1a7"],["Je eerste echte push-up","Een reformerles als cadeau","#c4bdb3"],["7 feb · Week 12! ","Eindmeting, en het volgende blok plannen","#e6e0d6"]];
$("tl").innerHTML = TL.map(t=>`<div class="tl-i" style="--c:${t[2]}"><b>${t[0]}</b><span class="small muted">${t[1]}</span></div>`).join("");
$("fatmuscle").innerHTML = `<svg viewBox="0 0 320 170" class="fig" role="img" aria-label="1 kg vet naast 1 kg spier"><rect x="22" y="22" width="110" height="96" rx="28" fill="#8a8378" fill-opacity="0" stroke="#8a8378" stroke-width="1" stroke-dasharray="2 3"/><text x="77" y="142" text-anchor="middle" font-size="13" font-weight="600" fill="#ece8e1" font-family="Cormorant Garamond, Georgia, serif">1 kg vet</text><text x="77" y="158" text-anchor="middle" font-size="10.5" fill="#9d968c" font-family="Inter">zacht, meer ruimte</text><text x="160" y="80" text-anchor="middle" font-size="30" font-weight="600" fill="#ece8e1" font-family="Cormorant Garamond, Georgia, serif">=</text><text x="160" y="98" text-anchor="middle" font-size="9.5" fill="#9d968c" font-family="Inter"><tspan x="160" dy="0">zelfde</tspan><tspan x="160" dy="11">gewicht</tspan></text><rect x="196" y="38" width="96" height="80" rx="10" fill="#ece8e1" fill-opacity="0" stroke="#ece8e1" stroke-width="1"/>${[0,1,2,3,4].map(i=>`<path d="M204 ${52+i*15}q40 -7 80 0" fill="none" stroke="#ece8e1" stroke-width="1.5" stroke-opacity=".8"/>`).join("")}<text x="244" y="142" text-anchor="middle" font-size="13" font-weight="600" fill="#ece8e1" font-family="Cormorant Garamond, Georgia, serif">1 kg spier</text><text x="244" y="158" text-anchor="middle" font-size="10.5" fill="#9d968c" font-family="Inter">compact, geeft vorm</text></svg>`;
