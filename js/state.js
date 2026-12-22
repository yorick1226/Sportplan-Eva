/* Eva's sportplan · STATE: alles wat Eva invult staat in S en wordt bewaard in localStorage onder KEY.
   KEY nooit hernoemen of leegmaken. Velden in S alleen toevoegen (met standaardwaarde), nooit hernoemen of van vorm veranderen. */
/* ======================= STATE ======================= */
const KEY = "eva-app-v2";
let S = {};
/* Kan de opgeslagen staat niet gelezen worden? Dan bewaren we de ruwe tekst eerst apart (KEY + "-kapot-<tijd>"),
   zodat de eerstvolgende save() hem niet stil overschrijft. Yorick kan hem dan nog redden. */
try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; }
catch(e){ S = {}; try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY+"-kapot-"+Date.now(), raw); } catch(e2){} }
if (typeof S !== "object" || Array.isArray(S)) S = {};
S.days = S.days || {}; S.habits = S.habits || {}; S.daily = S.daily || {}; S.logs = S.logs || {}; S.rate = S.rate || {}; S.ci = S.ci || {}; S.food = S.food || {};

/* Getalvelden bevatten alleen cijfers; datumteksten nooit < of >. Echte invoer verandert hierdoor niet
   (de invoervelden zijn getalvelden), maar zo kan via een geplakte back-up geen HTML of script meeliften.
   Draait bij het opstarten en na elk herstel. Velden houden hun vorm: tekst blijft tekst, getal blijft getal. */
const NUM_FIELDS = ["kg","r","km","min","ready","splitL","splitR","rpe"];
function cleanNum(v){
  if (typeof v === "number") return isFinite(v) ? v : "";
  if (typeof v !== "string" || /^[0-9.,\- ]*$/.test(v)) return v;            // gewone getallen: nooit aanraken
  const t = v.replace(/[^0-9.,\-]/g,"").slice(0,10); return /\d/.test(t) && /^-?\d*([.,]\d*)?$/.test(t) ? t : "";
}
function cleanState(s){
  (function walk(o, depth){
    if (!o || typeof o !== "object" || depth > 8) return;
    for (const k of Object.keys(o)){
      const v = o[k];
      if (v && typeof v === "object") walk(v, depth+1);
      else if (NUM_FIELDS.includes(k)) o[k] = cleanNum(v);
      else if ((k === "date" || k === "label") && typeof v === "string") o[k] = v.replace(/[<>]/g,"");
    }
  })(s, 0);
  return s;
}
cleanState(S);

/* save() geeft true of false terug. Lukt opslaan niet (telefoon vol, privémodus), dan ziet Eva een melding
   in plaats van dat haar invoer stil verloren gaat. Lukt het daarna weer, dan verdwijnt de melding. */
let SAVE_OK = true;
function save(){
  try { localStorage.setItem(KEY, JSON.stringify(S)); if (!SAVE_OK){ SAVE_OK = true; saveWarn(false); } return true; }
  catch(e){ SAVE_OK = false; saveWarn(true); return false; }
}
function saveWarn(on){
  let b = document.getElementById("saveErr");
  if (!b){ if (!on || !document.body) return; b = document.createElement("div"); b.id = "saveErr"; b.className = "save-err"; b.setAttribute("role","alert");
    b.innerHTML = "<b>Opslaan lukt niet.</b> Wat je net invulde staat nog niet vast. Maak wat ruimte vrij op je telefoon, of bewaar een kopie (Gids → Delen &amp; back-up)."; document.body.appendChild(b); }
  b.hidden = !on;
}
let W = curWeek();
const TODAY = iso(new Date());
function dayDates(w){
  const st = weekStart(w), wk = WEEKS[w], off = wk.startOffset || 0;
  return wk.days.map((_,i)=> new Date(st.getTime() + (i+off)*DAYMS));
}
