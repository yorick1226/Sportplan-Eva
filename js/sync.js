/* Eva's sportplan · SYNC naar Yoricks Google Sheet (tools/sheet-script.gs).
   Verstuurt alleen vanaf de echte app (LIVE_HOST = github.io): lokaal testen stuurt nooit iets naar Eva's Sheet. Houd dat zo. */
/* Google Sheet van Yorick: url invullen na implementeren van het Apps Script. Leeg = delen staat uit. */
const SHEET = { url: "https://script.google.com/macros/s/AKfycbzIve18ROmuDNLS6wPdrgnvvVeUuCUuZo9vIJC9z7Rx0tDJv9fjXNS4yvRzvFhwYp3u/exec", key: "eva-TnQ5zOOr_RT47gtL" };

/* Alleen versturen vanaf de echte app (GitHub Pages), nooit vanuit een test- of lokale kopie */
const LIVE_HOST = /(^|\.)github\.io$/.test(location.hostname);
function shareOn(){ return LIVE_HOST && !!SHEET.url && S.share !== false; }
function enqueue(tab, id, values){ if(!shareOn()) return; S.outbox = (S.outbox||[]).filter(r=>!(r.tab===tab && r.id===id)); S.outbox.push({tab,id,values}); save(); clearTimeout(enqueue._t); enqueue._t=setTimeout(flush,1500); }
let flushing=false;
function flush(){
  if (!shareOn() || flushing || !(S.outbox||[]).length) return; if (navigator.onLine===false) return;
  flushing=true; const batch=S.outbox.slice(0,40);
  fetch(SHEET.url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({key:SHEET.key,rows:batch})})
    .then(()=>{ S.outbox=S.outbox.filter(r=>!batch.includes(r)); S.lastSync=Date.now(); save(); flushing=false; if(S.outbox.length) setTimeout(flush,500); renderShare(); })
    .catch(()=>{ flushing=false; });
}
function syncSession(key){
  const wk = WEEKS.findIndex((w,i)=>dayDates(i).some(d=>iso(d)===key)), fl=(S.flags||{})[key]||{};
  Object.keys(S.logs).forEach(k=>{ (S.logs[k]||[]).filter(e=>e.key===key).forEach(e=>{ e.sets.forEach((st,i)=>{ if(!st||!(st.r||st.kg)) return; const f=fl[k]||{};
    enqueue("Sets", key+"|"+k+"|"+(i+1), [e.date, wk, k, EX[k].n, i+1, st.kg||"", st.r||"", f.alt?"ja":"", f.pain?"ja":"", f.note||""]); }); }); });
  Object.keys(fl).forEach(k=>{ const f=fl[k]; if(f.skip) enqueue("Sets", key+"|"+k+"|skip", [key, wk, k, EX[k].n, "-", "", "", "", f.pain?"ja":"", "overgeslagen"+(f.note?" · "+f.note:"")]); });
}
function syncDay(key, name, w){ enqueue("Trainingen", key, [key, w, name, S.days[key]?"ja":"nee", (S.srpe||{})[key]||""]); }
function syncBackup(){ clearTimeout(syncBackup._t); syncBackup._t=setTimeout(()=>enqueue("Backup","laatste",[JSON.stringify({days:S.days,logs:S.logs,runs:S.runs||{},flags:S.flags||{},mset:S.mset||{},newpr:S.newpr||{},srpe:S.srpe||{}, swap:S.swap||{}, extra:S.extra||{}, rt:S.rt||{}, rtAdj:S.rtAdj||{}, meas:S.meas||{}})]), 8000); }
window.addEventListener("online", ()=>flush());
function syncExtra(key, w, removedIdx){ const L=(S.extra||{})[key]||[];
  L.forEach((x,j)=>enqueue("Trainingen", key+"-x"+j, [key, w, "Extra: "+xName(x)+(x.min?" · "+x.min+" min":"")+(x.km?" · "+x.km+" km":""), "ja", x.rpe||""]));
  if(removedIdx!==undefined) enqueue("Trainingen", key+"-x"+L.length, [key, w, "Extra (verwijderd)", "nee", ""]); }
function syncName(d, key){ if(!d.swapped) return d.name; const sw=(S.swap||{})[key]||{}; return d.name+" (i.p.v. "+d.orig.name+")"+(sw.min?" · "+sw.min+" min":""); }
function renderShare(){
  const c=$("shareCard"); if(!c) return;
  if (!SHEET.url){ c.innerHTML = "Je gegevens staan op deze telefoon. Stuur elke zondag je week naar Yorick als back-up."; return; }
  const on = shareOn(), n=(S.outbox||[]).length;
  c.innerHTML = `<div style="display:flex;align-items:center;gap:12px"><div style="flex:1"><b>Training delen met Yorick</b><div class="muted">${on? "Aan. Je trainingen, sets en loopjes gaan naar Yorick en dienen meteen als back-up. Eten, gevoel en je check-in blijven hier." : "Uit. Alles blijft alleen op deze telefoon."}</div>${on?`<div class="muted" style="margin-top:4px">${n? n+" nog te versturen (gaat vanzelf zodra je internet hebt)" : (S.lastSync? "Laatst verstuurd: "+new Date(S.lastSync).toLocaleString("nl-NL",{weekday:"short",hour:"2-digit",minute:"2-digit"}) : "")}</div>`:""}</div><button class="btn ${on?'go':'ghost'}" id="shareTg" style="width:auto;margin:0;padding:10px 14px">${on?"Aan":"Uit"}</button></div>`;
  $("shareTg").onclick=()=>{ S.share = !shareOn(); save(); renderShare(); if(S.share){ syncBackup(); flush(); } };
}
