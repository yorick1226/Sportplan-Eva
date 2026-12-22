/* Eva's sportplan · BACKUP: gegevens herstellen (veilig) en een eigen kopie bewaren.
   - Herstellen: eerst controleren (checkRestore), dan een voorbeeld tonen, pas na "Ja" samenvoegen.
     Vóór het samenvoegen bewaren we de oude waarden (UNDO_KEY), zodat Eva het 7 dagen ongedaan kan maken.
   - Kopie: de hele staat (zonder wachtrij) als .json-bestand, voor Bestanden/iCloud. Terugzetten via hetzelfde herstel.
   Werkt met de back-upcode uit de Sheet (oud formaat) én met een eigen kopie ({app:"eva-sportplan", data:{...}}). */
/* ======================= BACKUP ======================= */
const UNDO_KEY = KEY + "-herstel";
/* Velden die hersteld mogen worden. Alles daarbuiten wordt genegeerd (bv. outbox, lastSync, share). */
const RESTORE_OBJ = ["days","habits","logs","rate","ci","food","runs","flags","mset","shop","wu","newpr","daily","swap","extra","rt","rtAdj","meas","idea","cueOff","dayDoneSeen","srpe","pmode","opened","whenHide"];
const RESTORE_SCALAR = ["onboarded","first","lview"];
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEY_RE = /^[A-Za-z0-9_\-.|:]{1,60}$/;
const NUM_RE = /^[0-9.,\- ]{0,12}$/;   /* zelfde ruimte als de invoervelden; nooit < > of quotes */

/* Controle: geeft {ok, errors, data, summary}. Weigert alles wat niet past bij de vorm van Eva's gegevens. */
function checkRestore(text){
  const errors = [];
  if (typeof text !== "string" || !text.trim()) return {ok:false, errors:["Er is niets geplakt."]};
  if (text.length > 3e6) return {ok:false, errors:["Deze code is veel te groot."]};
  let obj; try { obj = JSON.parse(text.trim()); } catch(e){ return {ok:false, errors:["Die code klopt niet. Kopieer de hele cel uit de sheet, of kies het hele bestand."]}; }
  if (obj && obj.app === "eva-sportplan" && obj.data) obj = obj.data;   // eigen kopie
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {ok:false, errors:["Die code klopt niet."]};
  const data = {};
  const bad = (path, why) => { if (errors.length < 8) errors.push(path + ": " + why); };
  function leaf(path, k, v){
    if (v === null || typeof v === "boolean") return true;
    if (typeof v === "number") return isFinite(v) || (bad(path, "geen geldig getal"), false);
    if (typeof v !== "string") return (bad(path, "onbekend soort waarde"), false);
    if (NUM_FIELDS.includes(k) && !NUM_RE.test(v.trim())) return (bad(path, "hoort een getal te zijn"), false);
    if ((k === "key" || k === "iso") && !ISO_RE.test(v)) return (bad(path, "hoort een datum te zijn"), false);
    if ((k === "date" || k === "label") && /[<>]/.test(v)) return (bad(path, "bevat ongeldige tekens"), false);
    if (v.length > 2000) return (bad(path, "tekst te lang"), false);
    return true;
  }
  function walk(path, v, depth){
    if (depth > 7) return (bad(path, "te diep genest"), false);
    if (Array.isArray(v)){ if (v.length > 500) return (bad(path, "te veel items"), false); return v.every((x,i)=> x && typeof x === "object" ? walk(path+"["+i+"]", x, depth+1) : leaf(path+"["+i+"]", "", x)); }
    const ks = Object.keys(v); if (ks.length > 5000) return (bad(path, "te veel items"), false);
    return ks.every(k => {
      if (!KEY_RE.test(k) || /^(__proto__|constructor|prototype)$/.test(k)) return (bad(path, "ongeldige naam '"+String(k).slice(0,20)+"'"), false);
      const x = v[k]; return x && typeof x === "object" ? walk(path+"."+k, x, depth+1) : leaf(path+"."+k, k, x);
    });
  }
  if (Object.keys(obj).some(k => /^(__proto__|constructor|prototype)$/.test(k))) return {ok:false, errors:["Die code klopt niet (ongeldige naam)."]};
  for (const k of Object.keys(obj)){
    const v = obj[k];
    if (RESTORE_OBJ.includes(k)){
      if (!v || typeof v !== "object" || Array.isArray(v)){ bad(k, "verkeerde vorm"); continue; }
      if (k === "days" && !Object.keys(v).every(d => ISO_RE.test(d) && typeof v[d] === "boolean")){ bad(k, "verkeerde vorm"); continue; }
      if (k === "logs" && !Object.keys(v).every(c => EX[c] && Array.isArray(v[c]) && v[c].every(e => e && typeof e === "object" && Array.isArray(e.sets)))){ bad(k, "onbekende oefening of verkeerde vorm"); continue; }
      if (walk(k, v, 0)) data[k] = v;
    } else if (RESTORE_SCALAR.includes(k)){
      if (typeof v === "boolean" || typeof v === "number" || (typeof v === "string" && /^[a-z]{1,10}$/.test(v))) data[k] = v; else bad(k, "verkeerde vorm");
    }
  }
  if (errors.length) return {ok:false, errors};
  if (!Object.keys(data).some(k => data[k] && (typeof data[k] !== "object" || Object.keys(data[k]).length))) return {ok:false, errors:["Er staan geen gegevens van de app in deze code."]};
  return {ok:true, errors:[], data, summary: restoreSummary(data)};
}
function restoreSummary(d){
  const days = Object.keys(d.days||{}).filter(k=>d.days[k]).length;
  const sets = Object.values(d.logs||{}).flat().reduce((a,e)=>a+(e.sets||[]).filter(s=>s&&s.r).length, 0);
  const runs = Object.values(d.runs||{}).filter(r=>r&&r.km).length;
  const ci = Object.keys(d.ci||{}).filter(k=>/-core-score$/.test(k)).length;
  const dates = [...Object.keys(d.days||{}), ...Object.values(d.logs||{}).flat().map(e=>e.key)].filter(x=>ISO_RE.test(x||"")).sort();
  const n = (x, een, veel) => x + " " + (x === 1 ? een : veel);
  const parts = [n(days,"afgevinkte training","afgevinkte trainingen"), n(sets,"set","sets"), n(runs,"loopje","loopjes")]; if (ci) parts.push(n(ci,"check-in","check-ins"));
  return parts.join(", ") + (dates.length ? " · laatste " + fmt(new Date(dates[dates.length-1]+"T12:00")) : "");
}
/* Samenvoegen zoals vroeger (per veld Object.assign), maar eerst de oude waarden bewaren voor 'ongedaan maken'. */
function applyRestore(data){
  const before = {}; Object.keys(data).forEach(k => { before[k] = S[k] === undefined ? null : S[k]; });
  try { localStorage.setItem(UNDO_KEY, JSON.stringify({at:Date.now(), before})); } catch(e){}
  Object.keys(data).forEach(k => {
    if (RESTORE_OBJ.includes(k)) S[k] = Object.assign(S[k] || {}, data[k]);
    else if (S[k] === undefined) S[k] = data[k];
  });
  cleanState(S);
  return save();
}
function undoInfo(){ try { const u = JSON.parse(localStorage.getItem(UNDO_KEY)||"null"); return u && Date.now()-u.at < 7*DAYMS ? u : null; } catch(e){ return null; } }
function undoRestore(){
  const u = undoInfo(); if (!u) return false;
  Object.keys(u.before).forEach(k => { if (u.before[k] === null) delete S[k]; else S[k] = u.before[k]; });
  S.days = S.days || {}; S.logs = S.logs || {};
  const ok = save(); if (ok) localStorage.removeItem(UNDO_KEY); return ok;
}
function rerenderAll(){ renderWeek(); renderLogbook(); if (typeof renderGrowth === "function") renderGrowth(); renderFood(); }

/* ---- Scherm: Gids → Gegevens herstellen ---- */
let PENDING = null;
function showRestore(res){
  const box = $("restorePrev");
  if (!res.ok){ PENDING = null; box.innerHTML = `<div class="rs-bad" role="alert"><b>Niet hersteld.</b> Er is niets veranderd. Vraag Yorick om een nieuwe code of kies een eigen kopie.<div class="small muted" style="margin-top:6px">${res.errors.map(esc).join("<br>")}</div></div>`; toast(res.errors[0].includes("klopt niet") ? res.errors[0] : "Niet hersteld: de code klopt niet."); return; }
  PENDING = res.data;
  box.innerHTML = `<div class="rs-ok"><b>Gevonden:</b> ${esc(res.summary)}.<br>Je huidige gegevens blijven staan; dit wordt erbij gezet.</div><div class="rs-btns"><button class="btn go" id="restoreYes">Ja, herstel</button><button class="btn ghost" id="restoreNo">Annuleer</button></div>`;
  $("restoreYes").onclick = ()=>{ if (!PENDING) return; const ok = applyRestore(PENDING); PENDING = null; box.innerHTML = ""; $("restoreTa").value = ""; rerenderAll(); renderUndo(); toast(ok ? "Hersteld! Je gegevens zijn terug." : "Hersteld, maar opslaan lukt niet."); };
  $("restoreNo").onclick = ()=>{ PENDING = null; box.innerHTML = ""; };
}
function renderUndo(){
  const u = undoInfo(), el = $("restoreUndo"); if (!el) return;
  el.innerHTML = u ? `<p class="small muted">Laatste herstel: ${new Date(u.at).toLocaleString("nl-NL",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}.</p><button class="btn ghost" id="undoBtn">Herstel ongedaan maken</button>` : "";
  if (u) $("undoBtn").onclick = ()=>{ const ok = undoRestore(); rerenderAll(); renderUndo(); toast(ok ? "Ongedaan gemaakt." : "Ongedaan maken lukt niet."); };
}
$("restoreBtn").addEventListener("click", ()=> showRestore(checkRestore($("restoreTa").value)));
$("restoreFile").addEventListener("change", e=>{ const f = e.target.files && e.target.files[0]; if (!f) return;
  if (f.size > 3e6){ showRestore({ok:false, errors:["Dit bestand is veel te groot."]}); return; }
  f.text().then(t=> showRestore(checkRestore(t))).catch(()=> showRestore({ok:false, errors:["Dit bestand kan ik niet lezen."]})); e.target.value = ""; });
renderUndo();

/* ---- Eigen kopie bewaren (A-3) ---- */
function copyPayload(){
  const data = {}; Object.keys(S).forEach(k => { if (RESTORE_OBJ.includes(k) || RESTORE_SCALAR.includes(k)) data[k] = S[k]; });
  return {app:"eva-sportplan", soort:"kopie", versie: typeof APPV !== "undefined" ? APPV : "", gemaakt: new Date().toISOString(), data};
}
async function saveCopy(){
  const name = "eva-sportplan-" + TODAY + ".json", txt = JSON.stringify(copyPayload());
  const blob = new Blob([txt], {type:"application/json"});
  try {
    const file = new File([blob], name, {type:"application/json"});
    if (navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:"Kopie van mijn sportplan"}); S.lastCopy = Date.now(); save(); renderCopyInfo(); toast("Kies 'Bewaar in Bestanden' om hem te bewaren."); return; }
  } catch(e){ if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  S.lastCopy = Date.now(); save(); renderCopyInfo(); toast("Kopie bewaard als " + name);
}
function renderCopyInfo(){ document.querySelectorAll(".copyInfo").forEach(el => { el.textContent = S.lastCopy ? "Laatste kopie: " + new Date(S.lastCopy).toLocaleDateString("nl-NL",{weekday:"short",day:"numeric",month:"short"}) : "Nog geen kopie bewaard."; }); }
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", saveCopy));
renderCopyInfo();
