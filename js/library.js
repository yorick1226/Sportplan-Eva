/* Eva's sportplan · BIBLIOTHEEK: de nieuwe video's in de oefenkaart en een oefeningenbibliotheek in Gids (live sinds jan 2027, op verzoek van Yorick).
   Leest window.MEDIA (data/media.js), window.KAART en window.BIB (data/library.js) en window.Player (js/player.js).
   Verandert niets aan het schema, de logger, de Sheet of de opslag: alleen wat Eva ziet als ze op ▶ tikt.
   Zonder video voor een oefening valt openMove terug op de lijnfiguur (LINES_openMove). */
const LINES_openMove = openMove;
window.PTS = window.PTS || {};
const vxHas = k => !!(k && window.MEDIA && window.MEDIA[k]);
const VXROL = {kern:"In je schema", vervanger:"Als iets bezet is", regressie:"Makkelijker", progressie:"Moeilijker", variatie:"Andere variant", aanvulling:"Aanvulling", toekomst:"Voor later", sport:"Voor het lopen", standaard:"In je schema", ander:"Ander doel"};
function vxPts(key){ if(!vxHas(key) || window.PTS[key]) return Promise.resolve();
  return fetch(`media/${key}.pts.json`).then(r=>r.ok?r.json():null).then(j=>{ if(j) window.PTS[key]=j; }).catch(()=>{}); }
function vxMain(c){ const ph = typeof W!=="undefined" ? PH(W) : 0; return (c.video_per_fase||[])[ph] || c.video; }
function vxViews(c){ const key = vxMain(c); const v = (c.views||[]).filter(x=>vxHas(x[1])).map(x=>[x[0], x[1]]);
  if (c.video_per_fase && v.length && !v.some(x=>x[1]===key)) v[0][1] = key;
  if (!v.length && vxHas(key)) v.push([(window.MEDIA[key].cam||"Video"), key]);
  return v; }
const vxList = a => (a&&a.length) ? `<ul class="vx-ul">${a.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>` : "";
const vxP = (t, s) => s ? `<div class="vx-sec"><b>${t}</b><p>${esc(s)}</p></div>` : "";
const vxL = (t, a) => (a&&a.length) ? `<div class="vx-sec"><b>${t}</b>${vxList(a)}</div>` : "";
function vxSheet(o){
  const ov = $("mvov"), views = o.views;
  const first = Math.max(0, views.findIndex(v=>v[1]===o.key));
  ov.innerHTML = `<div class="mvcard vx" role="dialog" aria-label="${esc(o.name)}">
    <div class="mvtop"><b>${esc(o.name)}</b><button class="mvx" aria-label="Sluiten">✕</button></div>
    ${views.length>1?`<div class="vx-views" role="group" aria-label="Camerahoek">${views.map((v,i)=>`<button data-vxv="${i}" aria-pressed="${i===first}">${esc(v[0])}</button>`).join("")}</div>`:""}
    <div id="vxStage"></div>
    ${o.hint?`<div class="mvcue">${esc(o.hint)}</div>`:""}
    ${vxL("Let op", o.cues)}
    <p class="vx-note">Voorbeeldvideo. Een trainer controleert de techniek nog. De app meet je bewegingen niet.</p>
    <details class="vx-more"><summary>Meer uitleg</summary>
      ${vxP("Waarom", o.waarom)}${vxP("Instellen", o.instel)}${vxP("Zo doe je het", o.u)}${vxP("Ademhaling", o.adem)}${vxP("Tempo", o.tempo)}${vxP("Hoe ver", o.rom)}
      ${vxL("Veelgemaakte fouten", o.fout)}${vxP("Materiaal", o.eq || o.mat)}${vxP("Bezet?", o.bezet)}${vxP("Makkelijker", o.mk)}${vxP("Moeilijker", o.md)}
      ${(o.var&&o.var.length)?`<div class="vx-sec"><b>Varianten</b><ul class="vx-ul">${o.var.map(v=>`<li>${esc(v.naam)}${VXROL[v.rol]?` <span class="vx-tag">${VXROL[v.rol]}</span>`:""}</li>`).join("")}</ul></div>`:""}
      ${vxL("Stop als", o.stop)}
    </details>
    ${o.link||""}
  </div>`;
  ov.classList.add("on"); document.body.style.overflow = "hidden";
  let h = null, dead = false;
  const show = i => { if(h) h.stop(); h = null; const key = views[i] ? views[i][1] : o.key, el = $("vxStage");
    vxPts(key).then(()=>{ if(!dead) h = Player.Demo(el, key, {label: o.hold ? "Statisch · houd de tijd vast" : ""}); }); };
  show(first);
  const close = () => { dead = true; if(h) h.stop(); ov.classList.remove("on"); ov.innerHTML = ""; document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  const onKey = e => { if(e.key==="Escape") close(); };
  document.addEventListener("keydown", onKey);
  ov.onclick = e => { if(e.target===ov || e.target.closest(".mvx")) return close();
    const b = e.target.closest("[data-vxv]"); if(b){ ov.querySelectorAll("[data-vxv]").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); show(+b.dataset.vxv); } };
}
/* ▶ bij een oefening: nieuwe video als die er is, anders de lijnfiguur zoals voorheen. */
openMove = function(k){
  const c = (window.KAART||{})[k];
  if (c){ const views = vxViews(c), key = vxMain(c);
    if (views.length){ const mw = typeof mwUrl==="function" && mwUrl(k);
      return vxSheet({name:c.n, key, views, hint:c.hint, cues:c.cues, waarom:c.waarom, instel:c.instel, u:c.u, adem:c.adem, tempo:c.tempo, fout:c.fout, eq:c.eq, mat:c.mat, bezet:c.bezet, mk:c.mk, md:c.md, stop:c.stop, hold:c.kind==="hold",
        link: mw ? `<a class="mvreal" href="${mw}" target="_blank" rel="noopener">Echte beelden bekijken <span>${mwSrc(k)} ↗</span></a>` : ""}); } }
  if (vxHas(k) && EX[k]){ const x = EX[k];
    return vxSheet({name:x.n, key:k, views:[[window.MEDIA[k].cam||"Video", k]], hint:CUE[k], cues:cues(x.u), u:x.u, eq:EQ[k]}); }
  return LINES_openMove(k);
};
/* Oefeningenbibliotheek in Gids */
function vxLibOpen(id){ const x = (window.BIB||[]).find(b=>b.id===id); if(!x) return;
  if (x.staat==="in het schema" && x.kaart && (window.KAART||{})[x.kaart]) return openMove(x.kaart);
  const views = (x.views||[]).filter(v=>vxHas(v[1])); const key = x.video || (views[0]||[])[1] || (vxHas(x.id) ? x.id : "");
  if (!views.length && vxHas(key)) views.push([window.MEDIA[key].cam||"Video", key]);
  if (!views.length) return x.kaart && (window.KAART||{})[x.kaart] ? openMove(x.kaart) : undefined;
  vxSheet({name:x.n, key, views, hint:x.hint, cues:x.cues, waarom:x.doel, instel:x.instel, u:x.u, adem:x.adem, tempo:x.tempo, rom:x.rom, fout:x.fout, mat:x.mat, bezet:x.bezet, stop:x.stop, var:x.varianten, hold:x.zijde==="vasthouden"});
}
const VXF = {q:"", g:""};
function vxThumb(x){ const k = x.video || ((x.views||[])[0]||[])[1] || (vxHas(x.id) ? x.id : "") || (x.kaart && (window.KAART||{})[x.kaart] ? vxMain(window.KAART[x.kaart]) : "");
  return vxHas(k) ? `<img class="vx-th" src="media/${k}.jpg" alt="" loading="lazy">` : `<span class="vx-th none" aria-hidden="true"></span>`; }
function vxLibRows(){ const q = VXF.q.toLowerCase();
  const list = (window.BIB||[]).filter(x=>(!VXF.g || (x.P||[]).includes(VXF.g)) && (!q || (x.n+" "+(x.en||"")+" "+(x.P||[]).join(" ")).toLowerCase().includes(q)));
  const sch = list.filter(x=>x.staat==="in het schema"), rest = list.filter(x=>x.staat!=="in het schema");
  const row = x => `<li><button class="vx-row" data-lib="${esc(x.id)}">${vxThumb(x)}<span class="vx-rt"><b>${esc(x.n)}</b><span>${esc((x.P||[]).join(" · "))}${x.bij&&EX[x.bij]?` · bij ${esc(EX[x.bij].n)}`:""}</span></span></button></li>`;
  return (sch.length?`<h3 class="vx-h">In je schema</h3><ul class="vx-lib">${sch.map(row).join("")}</ul>`:"") +
         (rest.length?`<h3 class="vx-h">Varianten en alternatieven</h3><ul class="vx-lib">${rest.map(row).join("")}</ul>`:"") +
         (list.length?"":`<p class="small muted">Niets gevonden.</p>`); }
function renderLibrary(){ const el = $("vxLib"); if(!el) return;
  const groups = [...new Set((window.BIB||[]).flatMap(x=>x.P||[]))].sort();
  el.innerHTML = `<p class="small muted">Alle oefeningen met een video. Tik op een oefening voor de video en uitleg. Alternatieven zijn voor als iets bezet is of als je samen met Yorick iets wilt wisselen.</p>
    <input class="vx-q" id="vxQ" type="search" placeholder="Zoek een oefening" aria-label="Zoek een oefening">
    <div class="vx-chips" role="group" aria-label="Spiergroep"><button data-vxg="" aria-pressed="true">Alles</button>${groups.map(g=>`<button data-vxg="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}</div>
    <div id="vxRows">${vxLibRows()}</div>`;
  $("vxQ").addEventListener("input", e=>{ VXF.q = e.target.value; $("vxRows").innerHTML = vxLibRows(); });
  el.addEventListener("click", e=>{ const g = e.target.closest("[data-vxg]"); if(g){ VXF.g = g.dataset.vxg; el.querySelectorAll("[data-vxg]").forEach(b=>b.setAttribute("aria-pressed", String(b===g))); $("vxRows").innerHTML = vxLibRows(); return; }
    const r = e.target.closest("[data-lib]"); if(r) vxLibOpen(r.dataset.lib); });
}
renderLibrary();
