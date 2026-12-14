/* Eva's sportplan · STATE: alles wat Eva invult staat in S en wordt bewaard in localStorage onder KEY.
   KEY nooit hernoemen of leegmaken. Velden in S alleen toevoegen (met standaardwaarde), nooit hernoemen of van vorm veranderen. */
/* ======================= STATE ======================= */
const KEY = "eva-app-v2";
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch(e){ S = {}; }
S.days = S.days || {}; S.habits = S.habits || {}; S.daily = S.daily || {}; S.logs = S.logs || {}; S.rate = S.rate || {}; S.ci = S.ci || {}; S.food = S.food || {};
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
let W = curWeek();
const TODAY = iso(new Date());
function dayDates(w){
  const st = weekStart(w), wk = WEEKS[w], off = wk.startOffset || 0;
  return wk.days.map((_,i)=> new Date(st.getTime() + (i+off)*DAYMS));
}
