/* Eva's sportplan · ETEN-tab: thema en les van de week, recepten beoordelen (S.rate), boodschappen (S.shop), proefopdracht (S.food), favorieten en het idee voor vandaag. */
/* ======================= ETEN ======================= */
const RATES = [["😋","Lekker!"],["😐","Gaat wel"],["👎","Niet voor mij"]];
/* Renders (zwart-wit, eigen gemaakt) alleen bij recepten waar ze echt bij horen. De rest krijgt een typografische kaart. Later foto's. */
const RIMG = { oats:["havermout","Kom havermout met plakjes banaan"], bliss:["bliss","Bord met bliss balls"], kwarkcake:["kwarkbakje","Kom kwark met bessen en kruimels"] };
const recName = id => R[id][0].replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,"").replace(/\s+/g," ").trim();
function recCard(id, withRate){
  const r = R[id], rt = S.rate[id] || {};
  const im = RIMG[id];
  return `<div class="rec${im?" has-img":""}">${im?`<figure class="rec-img"><img src="img/${im[0]}.jpg" alt="${im[1]}" loading="lazy" width="720" height="720"><figcaption>Render</figcaption></figure>`:""}<div class="rec-h"><b>${esc(recName(id))}</b><span><span class="chip">${r[1]}</span> <span class="chip">eiwit ${r[2]}</span></span></div><p class="small"><b>Nodig:</b> ${r[3]}</p><p class="small"><b>Zo:</b> ${r[4]}</p>
   ${withRate?`<div class="rate" data-id="${id}">${RATES.map((x,i)=>`<button data-v="${i}" class="${rt.v===i?'on':''}"><span>${x[0]}</span>${x[1]}</button>`).join("")}</div><input type="text" data-note="${id}" placeholder="Wat vond je ervan?" value="${esc(rt.n||'')}" style="margin-top:8px">`:""}</div>`;
}
function bindRates(root){
  root.querySelectorAll(".rate").forEach(rw=>rw.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{ const id=rw.dataset.id; S.rate[id]=Object.assign(S.rate[id]||{}, {v:+b.dataset.v, w:W}); save(); rw.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); renderFavs(); toast(RATES[+b.dataset.v][0]+" Genoteerd!"); })));
  root.querySelectorAll("input[data-note]").forEach(inp=>inp.addEventListener("input",()=>{ const id=inp.dataset.note; S.rate[id]=Object.assign(S.rate[id]||{}, {n:inp.value, w:W}); save(); }));
}
/* ===== IDEE VOOR VANDAAG ===== */
const MEAL = { o:"ontbijt", l:"lunch", d:"diner", s:"snack" };
const RMEAL = { smoothie:"os", shakshuka:"ol", oats:"o", pancakes:"o", teriyaki:"d", zoeteaardappel:"d", avotoast:"ol", pesto:"d", regenboog:"ld", linzensoep:"ld", kwarkcake:"s", bliss:"s", wentel:"o", portobello:"d", matcha:"os", kippensoep:"ld", chilisin:"d", steakbowl:"d", tonijnpasta:"d", raceontbijt:"o", avondkwark:"s", ovenschotel:"d", pizza:"d", poke:"ld",
  quinoabowl:"ld", quinoaontbijt:"o", bietenbowl:"ld", bessenbowl:"os", cheesecakeoats:"o", citroenzalm:"d", hummuswrap:"l", summerrolls:"ld", orzo:"d", sesamtofu:"d", pompoenquinoa:"ld", chiamango:"os", rodecurry:"d", bento:"l", groenepasta:"d", yoghurtbark:"s" };
function mealNow(){ const h=new Date().getHours(); return h<10?"o":h<14?"l":h<20?"d":"s"; }
function hashRand(seed){ let t=seed>>>0; return ()=>{ t+=0x6D2B79F5; let r=Math.imul(t^t>>>15,1|t); r^=r+Math.imul(r^r>>>7,61|r); return ((r^r>>>14)>>>0)/4294967296; }; }
function seeded(arr, seed){ const a=arr.slice(), rnd=hashRand(seed); for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* Vaste rotatie per maaltijd: alles komt aan de beurt voordat iets terugkomt. Recepten die ze "Lekker!" vond staan er 2× in. */
function ideaRotation(meal){
  const now = new Date(), dec = now.getMonth()===11, late = now.getHours()>=14;
  const ok = id => id!=="eigen" && id!=="raceontbijt" && !(id==="wentel" && !dec) && !(id==="matcha" && late) && (S.rate[id]||{}).v!==2 && (RMEAL[id]||"").includes(meal);
  const base = seeded(Object.keys(R).filter(ok), 7919*(meal.charCodeAt(0)));
  const fav = base.filter(id => (S.rate[id]||{}).v===0), half = Math.floor(base.length/2);
  const rot = base.slice(); fav.forEach((id,i)=>{ const p=(base.indexOf(id)+half)%(base.length); rot.splice(Math.min(rot.length, p+i+1), 0, id); });
  return rot;
}
/* Keuze voor alle maaltijden van vandaag samen, zodat niets dubbel staat. */
function ideaPicksFor(day, st, avoid, rots){
  const used = new Set(), picks = {};
  for(const m of ["o","l","d","s"]){
    const rot = rots[m]; if(!rot.length){ picks[m]=null; continue; }
    const start = day + (st.m===m ? (st.n||0) : 0); let i = start, tries = 0;
    while((used.has(rot[i%rot.length]) || avoid.has(rot[i%rot.length])) && tries++ < rot.length) i++;
    if(tries > rot.length){ i = start; tries = 0; while(used.has(rot[i%rot.length]) && tries++ < rot.length) i++; }
    picks[m] = rot[i%rot.length]; used.add(picks[m]);
  }
  return picks;
}
/* Keuze voor alle maaltijden van vandaag: niets dubbel op één dag en niets van gisteren.
   De reeks wordt vanaf een vast startpunt doorgerekend, zodat 'gisteren' echt is wat ze gisteren zag. */
function ideaPicks(){
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset()*6e4)/864e5);
  const rots = {o:ideaRotation("o"), l:ideaRotation("l"), d:ideaRotation("d"), s:ideaRotation("s")};
  let prev = new Set(), picks = {};
  const EPOCH = Math.floor(Date.UTC(2026,10,1)/864e5); // vast startpunt
  for(let d = Math.min(EPOCH, day); d <= day; d++){ picks = ideaPicksFor(d, d===day ? ((S.idea||{})[TODAY]||{}) : {}, prev, rots); prev = new Set(Object.values(picks)); }
  return picks;
}
function ideaList(meal){ return ideaRotation(meal); }
function renderIdea(){
  const el=$("idea"); if(!el) return;
  S.idea=S.idea||{}; const st=S.idea[TODAY]||{}; const meal=st.m||mealNow(); const id=ideaPicks()[meal]; if(!id){ el.innerHTML=""; return; }
  const wk=curWeek(), inWeek=!isLocked(wk) && WEEKS[wk] && WEEKS[wk].food.rec.includes(id);
  el.innerHTML = `<div class="idea"><div class="idea-top"><div><div class="kicker">Idee voor vandaag</div></div><div class="idea-meals">${Object.entries(MEAL).map(([k,v])=>`<button data-meal="${k}" class="${k===meal?'on':''}">${v}</button>`).join("")}</div></div>
    ${recCard(id,true)}
    <div class="idea-foot"><span class="small muted">${inWeek?"✓ Staat al op je boodschappenlijst":(S.rate[id]||{}).v===0?"Eén van je favorieten":"Misschien even iets extra halen"}</span><button class="idea-next" id="ideaNext">Iets anders ↻</button></div></div>`;
  bindRates(el);
  $("ideaNext").addEventListener("click",()=>{ S.idea[TODAY]={m:meal, n:(st.m===meal?(st.n||0):0)+1}; save(); renderIdea(); });
  el.querySelectorAll("[data-meal]").forEach(b=>b.addEventListener("click",()=>{ S.idea[TODAY]={m:b.dataset.meal, n:(st.m===b.dataset.meal?(st.n||0):0)}; save(); renderIdea(); }));
}
function renderFood(){
  renderIdea();
  const f = WEEKS[W].food, locked = isLocked(W);
  $("foodOpen").style.display = locked ? "none" : "";
  $("foodLocked").innerHTML = locked ? lockedHtml(W, "Je eetthema") : "";
  if (locked){ $("fkicker").textContent = "Eten · week " + W; $("ftitle").textContent = "Verrassing"; $("fsub").textContent = "Je nieuwe thema en recepten kiezen we na je check-in, op basis van wat je lekker vond."; renderRosary("fsel"); renderFavs(); return; }
  $("fkicker").textContent = "Eten · week " + W; $("ftitle").textContent = f.t; $("fsub").textContent = "Elke week een nieuw thema: ontdekken, proeven en leren.";
  renderRosary("fsel");
  $("lesson").innerHTML = `<div class="kicker" style="color:#d6cfc5">Wist je dat?</div><div class="big">${f.t}</div>` + f.lesson.map(l=>`<p class="small">• ${l}</p>`).join("");
  $("weekRecipes").innerHTML = f.rec.map(id=>recCard(id,true)).join(""); bindRates($("weekRecipes"));
  const items = []; f.rec.forEach(id=>{ if(id==="eigen") return; R[id][3].split(/,(?![^(]*\))/).map(x=>x.trim()).filter(Boolean).forEach(x=>{ if(!items.includes(x)) items.push(x); }); });
  S.shop = S.shop || {}; const sk = "w"+W;
  $("shop").innerHTML = items.length ? items.map((x,i)=>`<div class="chk${(S.shop[sk]||{})[i]?' on':''}" data-i="${i}"><i>✓</i>${x}</div>`).join("") + `<p class="small muted" style="margin-top:8px">Tik af wat je al hebt of gekocht hebt. Let op walnoot in granola en pesto!</p>` : `<p class="small muted">Deze week verzin je zelf je recept. Kies uit je favorieten!</p>`;
  $("shop").querySelectorAll(".chk").forEach(c=>c.addEventListener("click",()=>{ S.shop[sk]=S.shop[sk]||{}; S.shop[sk][c.dataset.i]=!S.shop[sk][c.dataset.i]; save(); c.classList.toggle("on"); }));
  const tk = "try-"+W, tv = S.food[tk];
  $("tryCard").innerHTML = `<p>${f.try}</p><button class="btn ${tv?'ghost':'go'}" id="tryBtn">${tv?' Gedaan!':'Ik heb het geprobeerd'}</button>`;
  $("tryBtn").addEventListener("click",()=>{ S.food[tk]=!S.food[tk]; save(); renderFood(); if(S.food[tk]) toast("Goed bezig! "); });
  const rk = "refl-"+W;
  $("reflect").innerHTML = `<p class="small">${f.reflect}</p><textarea id="reflTa" placeholder="Schrijf het kort op, alleen voor jou en Yorick…">${esc(S.food[rk]||"")}</textarea><p class="small muted">Er is geen goed of fout antwoord. Het gaat erom dat je jezelf beter leert kennen.</p>`;
  $("reflTa").addEventListener("input",e=>{ S.food[rk]=e.target.value; save(); });
  renderFavs();
}
function renderFavs(){
  const favs = Object.keys(S.rate).filter(id=>S.rate[id].v===0 && R[id]);
  $("favs").innerHTML = favs.length ? favs.map(id=>`<div class="fav"><b>${esc(recName(id))}</b>${S.rate[id].n?`<div class="small muted">${esc(S.rate[id].n)}</div>`:""}</div>`).join("") : `<p class="small muted">Nog geen favorieten. Beoordeel de recepten van de week met Lekker! en ze verschijnen hier.</p>`;
}
$("plate").innerHTML = `<svg viewBox="0 0 320 210" class="fig" role="img" aria-label="Het trainingsbord"><circle cx="120" cy="105" r="92" fill="none" stroke="#3a3a3a" stroke-width="1.5"/><circle cx="120" cy="105" r="82" fill="#121212"/><path d="M120 23A82 82 0 0 0 120 187Z" fill="#8fcaa9" fill-opacity=".28" stroke="#8fcaa9" stroke-width="1.2"/><path d="M120 105L120 23A82 82 0 0 1 202 105Z" fill="#e8908a" fill-opacity=".28" stroke="#e8908a" stroke-width="1.2"/><path d="M120 105L202 105A82 82 0 0 1 120 187Z" fill="#e2c97c" fill-opacity=".28" stroke="#e2c97c" stroke-width="1.2"/><text x="78" y="96" text-anchor="middle" font-size="20">🥦</text><text x="78" y="116" text-anchor="middle" font-size="12" font-weight="700" fill="#f2eee8" font-family="Inter">Groente</text><text x="78" y="131" text-anchor="middle" font-size="10.5" fill="#aaa49b" font-family="Inter">½ bord</text><text x="158" y="62" text-anchor="middle" font-size="18">🍗</text><text x="158" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#f2eee8" font-family="Inter">Eiwit</text><text x="158" y="93" text-anchor="middle" font-size="10.5" fill="#aaa49b" font-family="Inter">¼</text><text x="156" y="134" text-anchor="middle" font-size="18">🍚</text><text x="156" y="151" text-anchor="middle" font-size="9.5" font-weight="700" fill="#f2eee8" font-family="Inter">Koolhydraten</text><text x="156" y="164" text-anchor="middle" font-size="10.5" fill="#aaa49b" font-family="Inter">¼</text><circle cx="262" cy="56" r="26" fill="#e0a47e" fill-opacity=".25" stroke="#e0a47e" stroke-width="1.2"/><text x="262" y="62" text-anchor="middle" font-size="20">🥑</text><text x="262" y="98" text-anchor="middle" font-size="11" font-weight="700" fill="#f2eee8" font-family="Inter">Vet</text><text x="262" y="112" text-anchor="middle" font-size="10" fill="#aaa49b" font-family="Inter">een duim</text></svg>`;
const PROT = [["Kipfilet 150 g",35],["Tonijn, 1 blikje",29],["Skyr 250 g",27],["Mager gehakt 125 g",26],["Zalm 125 g",25],["Tofu 200 g",24],["Eiwitshake, 1 schep",24],["Kwark 250 g",22],["Eiwitpudding",20],["Hüttenkäse 150 g",18],["Edamame 150 g",17],["Linzen/bonen 200 g",14],["2 eieren",13],["2 plakken kaas",10],["Glas melk",8]];
$("protein").innerHTML = PROT.map(p=>`<div style="display:flex;align-items:center;gap:8px;margin:7px 0"><div style="width:44%;font-size:.84rem">${p[0]}</div><div style="flex:1;background:#222;border-radius:999px;height:8px;overflow:hidden;margin-top:4px"><div style="width:${p[1]/35*100}%;height:100%;background:linear-gradient(90deg,#8fcaa9,#e2c97c);border-radius:999px"></div></div><div style="width:40px;text-align:right;font-weight:700;font-size:.84rem">${p[1]} g</div></div>`).join("") + `<p class="small muted">Schattingen: check het etiket.</p>`;
function renderAllRecipes(){
  const seen = []; WEEKS.forEach(w=>w.food.rec.forEach(id=>{ if(!seen.includes(id) && id!=="eigen") seen.push(id); })); Object.keys(R).forEach(id=>{ if(!seen.includes(id) && id!=="eigen" && id!=="raceontbijt") seen.push(id); });
  $("allRecipes").innerHTML = `<details><summary><span class="s-main">${seen.length} recepten<span class="s-sub">Elke week komen er nieuwe bij</span></span></summary><div class="dbody">${seen.map(id=>recCard(id,true)).join("")}</div></details>`;
  bindRates($("allRecipes"));
}

