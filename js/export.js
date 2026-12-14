/* Eva's sportplan · EXPORT: 'Stuur mijn week naar Yorick' (buildExport) kopieert de hele week als tekst voor WhatsApp. */
/* ======================= EXPORT ======================= */
function buildExport(){
  const wk = WEEKS[W], dates = dayDates(W); let t = `📋 Eva · ${wk.kicker} (${fmt(dates[0])} – ${fmt(dates[dates.length-1])})\n\n🏋️ TRAININGEN\n`;
  wk.days.forEach((d0,i)=>{ const k=iso(dates[i]), d=effDay(W,i), sw=(S.swap||{})[k]; t += `${S.days[k]?'✅':'⬜️'} ${fmt(dates[i])}: ${d.name}${d.swapped?' (i.p.v. '+d.orig.name+')':''}${(S.pmode||{})[k]&&d.session==='C'?' ('+S.pmode[k]+')':''}${sw&&sw.min?' · '+sw.min+' min':''}${(S.srpe||{})[k]?' · zwaarte '+S.srpe[k]+'/10':''}\n`; ((S.extra||{})[k]||[]).forEach(x=>{ t += `   ➕ Extra: ${xLine(x)}\n`; }); });
  { const XA=dates.flatMap(d=>(S.extra||{})[iso(d)]||[]); if(XA.length) t += `Extra trainingen deze week: ${XA.length}${XA.some(x=>x.min)?" · samen "+XA.reduce((a,x)=>a+(+x.min||0),0)+" min":""}\n`; }
  t += `\n📒 LOGBOEK\n`; let any=false;
  Object.keys(EX).forEach(k=>{ (S.logs[k]||[]).filter(e=>e.week===W && e.sets.some(s=>s&&s.r)).forEach(e=>{ any=true; t += `${k} ${EX[k].n} (${e.date}): ${e.sets.filter(s=>s&&s.r).map(s=>(EX[k].nokg?'':(s.kg||0)+'kg×')+s.r).join(', ')}\n`; }); });
  if(!any) t += "(niets gelogd)\n";
  t += `\n⚠️ BIJZONDERHEDEN TRAINING\n`; let anyF=false; dates.forEach(d=>{ const f=(S.flags||{})[iso(d)]; if(!f) return; Object.keys(f).forEach(k=>{ const e=f[k]; const bits=[]; if(e.alt) bits.push("bezet → alternatief"); if(e.skip) bits.push("overgeslagen"); if(e.pain) bits.push("voelde niet goed"+(e.note?": "+e.note:"")); if(bits.length){ anyF=true; t += `${fmt(d)} ${k} ${EX[k].n}: ${bits.join(", ")}\n`; } }); }); if(!anyF) t += "(niets bijzonders)\n";
  t += `\n👟 LOPEN\n`; let anyR=false; dates.forEach(d=>{ const r=(S.runs||{})[iso(d)]; if(r&&r.km){ anyR=true; t += `${fmt(d)}: ${r.km} km${r.min?" in "+r.min+" min ("+pace(r).replace("Tempo: ","")+")":""}\n`; } }); if(!anyR) t += "(niets gelogd)\n";
  t += `\n🧘 REKKEN & MOBILITEIT\n`; let anyM=false; dates.forEach(d=>{ const k=iso(d); ["rek","mob"].forEach(id=>{ const r=(S.rt||{})[k+"-"+id]; if(r){ anyM=true; t += `${fmt(d)}: ${ROUT[id].n} (${rtMinutes(id,W)} min)${r.feel!==undefined?" · "+RT_FEEL[r.feel][0]:""}\n`; } }); const m=(S.meas||{})[k]; if(m){ anyM=true; t += `${fmt(d)}: meting spagaat L ${m.splitL||"-"} cm · R ${m.splitR||"-"} cm${m.squat?" · squat: "+m.squat:""}\n`; } });
  if(!anyM) t += "(niets gedaan)\n"; t += `Niveau-aanpassing: rek ${rtAdj("rek")>=0?"+":""}${rtAdj("rek")} sec · mobiliteit ${rtAdj("mob")>=0?"+":""}${rtAdj("mob")} sec\n`;
  t += `\n☀️ GEVOEL / OURA\n`; let anyD=false;
  dates.forEach(d=>{ const s=S.daily[iso(d)]; if(s && (s.feel!==undefined || s.ready)){ anyD=true; t += `${fmt(d)}: ${s.feel!==undefined?FEELS[s.feel][1]:''}${s.ready?' · readiness '+s.ready:''}\n`; } });
  if(!anyD) t += "(niet ingevuld)\n";
  t += `\n✅ GEWOONTES\n`; HABITS.forEach((h,hi)=>{ const n = dates.filter(d=>S.habits["h"+hi+"-"+iso(d)]).length; t += `${h[1]}: ${n}/${dates.length}\n`; });
  t += `\n🥗 ETEN · ${wk.food.t}\n`;
  wk.food.rec.forEach(id=>{ const r=S.rate[id]; t += `${R[id][0]}: ${r&&r.v!==undefined?RATES[r.v][1]:'nog niet geprobeerd'}${r&&r.n?' – '+r.n:''}\n`; });
  t += `Proefopdracht: ${S.food["try-"+W]?'gedaan ✅':'nog niet'}\n`;
  if (S.food["refl-"+W]) t += `Gevoel: ${S.food["refl-"+W]}\n`;
  const p = W+"-core-", av = S.ci[p+"av"]||{};
  t += `\n🧭 VOLGENDE WEEK\nCijfer week: ${S.ci[p+"score"]||'-'}/10\nRichting: ${S.ci[p+"dir"]!==undefined?DIR[S.ci[p+"dir"]][1]:'-'}\nBeschikbaar: ${WDAYS.map(d=>d+' '+["–","ochtend","avond","hele dag"][av[d]||0]).join(' · ')}\nBijzonderheden: ${S.ci[p+"note"]||'-'}\n`;
  t += `\n💬 CHECK-IN\n`; wk.checkin.forEach((q,qi)=>{ t += `${qi+1}. ${q}\n→ ${S.ci[W+"-"+qi]||'-'}\n`; });
  return t;
}
$("share").addEventListener("click", async ()=>{
  const txt = buildExport(); let ok=false;
  try { await navigator.clipboard.writeText(txt); ok=true; } catch(e){}
  if (ok) toast("Gekopieerd! Plak het in WhatsApp naar Yorick ");
  else { const ta=document.createElement("textarea"); ta.value=txt; ta.style.minHeight="200px"; $("share").after(ta); ta.focus(); ta.select(); toast("Selecteer en kopieer de tekst"); }
});
