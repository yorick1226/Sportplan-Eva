/* Eva's sportplan · BOOT: service worker, versiecheck en zoomblokkering. Stond eerst inline in index.html;
   staat nu hier zodat de Content-Security-Policy geen inline scripts hoeft toe te staan.
   APPV blijft als tekst in index.html staan (<script type="text/plain" id="appv">): oudere versies van de app
   lezen hem daar met /const APPV = "(\d+)"/, en tools/bump_version.js past hem daar aan. */
const APPV = ((document.getElementById("appv")||{}).textContent||"").match(/const APPV = "(\d+)"/)[1];
if ("serviceWorker" in navigator && location.protocol==="https:") { navigator.serviceWorker.register("sw.js").catch(()=>{}); }
/* Opslag laten bewaren door de browser (niet opruimen bij weinig ruimte), waar dat kan. */
if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist().catch(()=>{}); } catch(e){} }
/* Staat de app nog open van eerder? Bij terugkomen even kijken of er een nieuwe versie is, en dan verversen (niet tijdens een training). */
let lastCheck = Date.now();
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState!=="visible" || location.protocol!=="https:" || Date.now()-lastCheck < 60000) return; lastCheck = Date.now();
  fetch("./?v="+Date.now(), {cache:"no-store"}).then(r=>r.text()).then(t=>{ const m=t.match(/const APPV = "(\d+)"/); if(m && m[1]!==APPV && !document.getElementById("modal").classList.contains("on")) location.reload(); }).catch(()=>{}); });
/* iPhone negeert user-scalable soms: knijp-zoom en ctrl+scroll-zoom tegenhouden */
["gesturestart","gesturechange","gestureend"].forEach(ev=>document.addEventListener(ev, e=>e.preventDefault(), {passive:false}));
document.addEventListener("touchmove", e=>{ if(e.touches && e.touches.length>1) e.preventDefault(); }, {passive:false});
document.addEventListener("wheel", e=>{ if(e.ctrlKey) e.preventDefault(); }, {passive:false});
document.addEventListener("keydown", e=>{ if((e.ctrlKey||e.metaKey) && ["+","-","=","0"].includes(e.key)) e.preventDefault(); });
