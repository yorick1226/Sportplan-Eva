// Anatomische lichaamskaart: gestileerd, neutraal figuur. Regio's = doelspieren (beschrijving, geen meting).
(function(){
// linkerhelft van het silhouet (beeld-links); de rechterhelft is gespiegeld
const HALF="M100,49 C95,49 92,51 91,55 L90,66 C80,70 63,71 54,80 C46,88 45,104 45,124 L43,160 L40,196 C39,205 46,208 49,202 L53,160 L57,124 C59,140 64,150 70,164 C71,182 67,197 67,214 C65,252 69,298 73,330 C75,362 75,392 77,421 L75,436 C80,441 88,441 92,438 L92,421 C92,390 94,352 94,330 C96,300 97,268 98,242 L100,239";
const sym=(d)=>`<path d="${d}"/><path d="${d}" transform="translate(200,0) scale(-1,1)"/>`;
const E=(cx,cy,rx,ry,rot=0)=>`M${cx-rx},${cy} a${rx},${ry} 0 1,0 ${2*rx},0 a${rx},${ry} 0 1,0 ${-2*rx},0`+(rot?"":"");
// regio's per aanzicht: [groep, pad (linkerhelft, wordt gespiegeld) ]
const FRONT=[
 ["Borst","M99,87 C90,83 75,85 70,95 C70,108 84,116 99,111 Z"],
 ["Schouder voor","M70,84 C64,84 59,90 60,100 C64,104 69,100 72,93 Z"],
 ["Schouder zij",E(55,92,6,11)],
 ["Biceps",E(55,128,7,18)],
 ["Romp (core)","M86,120 L99,120 L99,198 L88,196 C86,170 85,140 86,120 Z M81,128 C76,148 76,176 80,196 L85,196 C83,172 83,148 84,128 Z"],
 ["Heup-zijkant (abductoren)",E(72,214,6,13)],
 ["Quadriceps","M77,226 C71,252 72,292 80,314 C88,318 94,306 95,282 C95,258 92,236 86,226 Z"],
 ["Binnenkant been (adductoren)","M96,240 C92,250 90,266 93,286 C96,274 98,258 99,242 Z"],
 ["Kuiten",E(80,362,6,24)],
];
const BACK=[
 ["Rug: midden","M99,82 C90,86 82,92 80,100 C86,118 94,136 99,150 Z"],
 ["Schouder achter","M70,85 C63,85 58,92 59,102 C64,104 70,99 73,93 Z"],
 ["Schouder zij",E(55,92,6,11)],
 ["Rug: breed (lats)","M79,104 C72,122 72,150 78,176 C86,172 92,160 95,150 C90,134 84,118 79,104 Z"],
 ["Triceps",E(55,128,7,18)],
 ["Onderrug","M91,166 L99,166 L99,206 L90,204 C89,190 89,178 91,166 Z"],
 ["Heup-zijkant (abductoren)",E(73,206,7,10)],
 ["Billen (groot)","M99,214 C90,208 76,212 73,226 C74,242 88,250 99,246 Z"],
 ["Hamstrings","M77,252 C73,276 76,300 82,316 C90,316 94,300 94,280 C94,264 92,254 86,250 Z"],
 ["Binnenkant been (adductoren)","M96,250 C93,262 93,276 95,290 C97,278 99,264 99,252 Z"],
 ["Kuiten","M76,336 C71,350 72,372 78,388 C84,388 90,374 90,356 C90,344 86,336 80,334 Z"],
];
function svg(view,levels,{label=true,small=false}={}){
  const R=view==="voor"?FRONT:BACK;
  const reg=R.map(([g,d])=>{ const v=levels[g]||0; const op=v>=1?.55:(v>=.5?.24:(v>0?.12:0));
    return `<g class="mg" data-g="${g}" style="fill:rgba(222,222,228,${op});stroke:${v?"rgba(235,235,240,.45)":"rgba(140,140,148,.22)"}">${sym(d)}<title>${g}</title></g>`; }).join("");
  return `<svg class="body ${small?"sm":""}" viewBox="0 0 200 450" role="img" aria-label="Lichaamskaart, ${view}aanzicht${Object.keys(levels).length?": "+Object.entries(levels).filter(([g,v])=>v>0).map(([g,v])=>g+(v>=1?" (primair)":" (secundair)")).join(", "):""}">
   <g class="sil" fill="#111114" stroke="#77777e" stroke-width=".9">${sym(HALF)}<circle cx="100" cy="31" r="15"/></g>
   <g stroke-width=".7">${reg}</g>
   ${label?`<text x="100" y="448" text-anchor="middle" class="bl">${view==="voor"?"Voorkant":"Achterkant"}</text>`:""}
   <path d="M100,4 l3,3 -3,3 -3,-3 z" fill="none" stroke="#6d6d74" stroke-width=".6"/></svg>`;
}
window.Body={svg,FRONT,BACK,groups:[...new Set([...FRONT,...BACK].map(x=>x[0]))]};
})();
