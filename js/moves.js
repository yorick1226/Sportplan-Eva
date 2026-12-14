/* Eva's sportplan · BEWEGING: eigen geanimeerde lijnfiguren (MOVES) met engine (mvSolve, mvSVG, mvAt, mvPlay, mvBox),
   props in PR, gloed 'voel je/werkt' in feel, tweede camerahoek in v2. Geen video's, geen reclame, werkt offline. Plus de hints (cueHTML) en het voorbeeldvenster (openMove). */
/* ===== BEWEGING: eigen geanimeerde lijnfiguren, geen video's, geen reclame, werkt offline ===== */
const MV_LEN = {torso:38, neck:10, head:7, ua:21, fa:19, th:30, sh:29, ft:10};
const R2 = Math.PI/180;
function mvDir(a, l){ return [Math.cos(a*R2)*l, -Math.sin(a*R2)*l]; }
function mvAdd(p, v){ return [p[0]+v[0], p[1]+v[1]]; }
function mvIK(P, Q, L1, L2, s){
  let dx=Q[0]-P[0], dy=Q[1]-P[1], d=Math.hypot(dx,dy); const mx=L1+L2-0.01;
  if(d>mx){ dx*=mx/d; dy*=mx/d; d=mx; } d=Math.max(d, Math.abs(L1-L2)+0.01);
  const base=Math.atan2(dy,dx), a=Math.acos(Math.min(1,Math.max(-1,(L1*L1+d*d-L2*L2)/(2*L1*d))));
  const ang=base+s*a; return [P[0]+Math.cos(ang)*L1, P[1]+Math.sin(ang)*L1];
}
/* limb: {a:[a1,a2]} hoeken, of {t:[x,y]} absoluut doel, {r:[dx,dy]} t.o.v. schouder/heup, + k: knikrichting (1/-1) */
function mvLimb(base, spec, L1, L2, defK){
  if(spec.a){ const j=mvAdd(base, mvDir(spec.a[0],L1)); return [j, mvAdd(j, mvDir(spec.a[1],L2))]; }
  const t = spec.t ? spec.t : [base[0]+spec.r[0], base[1]+spec.r[1]];
  const j = mvIK(base, t, L1, L2, spec.k||defK);
  const v=[t[0]-base[0], t[1]-base[1]], d=Math.hypot(v[0],v[1]), mx=L1+L2-0.01;
  const end = d>mx ? [base[0]+v[0]*mx/d, base[1]+v[1]*mx/d] : t;
  return [j, end];
}
function mvSolve(p){
  if(p.pts) return p.pts;
  const L=MV_LEN, hip=p.hip, sh=mvAdd(hip, mvDir(p.T, L.torso)), hd=mvAdd(sh, mvDir(p.N??p.T, L.neck+L.head));
  const arm=p.arm||{a:[-90,-90]}, arm2=p.arm2||arm, leg=p.leg||{a:[-90,-90]}, leg2=p.leg2||leg;
  const A=mvLimb(sh, arm, L.ua, L.fa, 1), A2=mvLimb(sh, arm2, L.ua, L.fa, 1);
  const G=mvLimb(hip, leg, L.th, L.sh, -1), G2=mvLimb(hip, leg2, L.th, L.sh, -1);
  const toe=(an,f)=>mvAdd(an, mvDir(f??-15, L.ft));
  return {hip, sh, hd, el:A[0], ha:A[1], el2:A2[0], ha2:A2[1], kn:G[0], an:G[1], to:toe(G[1],leg.f), kn2:G2[0], an2:G2[1], to2:toe(G2[1],leg2.f), curv:p.curv||0};
}
function mvLerp(a, b, t){
  if(typeof a==="number") return a+(b-a)*t;
  if(Array.isArray(a)) return a.map((v,i)=>mvLerp(v,b[i],t));
  if(a&&typeof a==="object"){ const o={}; for(const k in a) o[k]= (b&&k in b)? mvLerp(a[k],b[k],t) : a[k]; return o; }
  return a;
}
const mvEase = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
/* frame: {pose, hold, go} — go = seconden naar volgende pose */
function mvAt(m, time){
  const seq=m.seq, tot=seq.reduce((s,f)=>s+(f.hold||0)+(f.go||1),0); let t=time%tot;
  for(let i=0;i<seq.length;i++){ const f=seq[i], n=seq[(i+1)%seq.length];
    if(t < (f.hold||0)) return {p:f.p, i, phase:"hold"}; t-=(f.hold||0);
    const g=f.go||1; if(t < g) return {p:mvLerp(f.p, n.p, f.lin ? t/g : mvEase(t/g)), i, phase:"go"}; t-=g; }
  return {p:seq[0].p, i:0};
}
/* Gloed op de plek waar je de rek voelt */
const MV_GLOW="#ff9db4";
function mvGlow(pt, f){
  if(!f) return ""; let g="";
  const line=(a,b)=>`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${MV_GLOW}" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>`;
  (f.segs||[]).forEach(([a,b])=>{ if(pt[a]&&pt[b]) g+=line(pt[a],pt[b]); });
  if(f.spine && pt.hip && pt.sh){ const c=pt.curv||0, mx=(pt.hip[0]+pt.sh[0])/2, my=(pt.hip[1]+pt.sh[1])/2, dx=pt.sh[0]-pt.hip[0], dy=pt.sh[1]-pt.hip[1], L=Math.hypot(dx,dy)||1;
    const a=f.spine==="hoog"?[pt.hip[0]+dx*.45,pt.hip[1]+dy*.45]:pt.hip, b=f.spine==="laag"?[pt.hip[0]+dx*.6,pt.hip[1]+dy*.6]:pt.sh;
    g+= c ? `<path d="M${pt.hip[0].toFixed(1)} ${pt.hip[1].toFixed(1)}Q${(mx+dy/L*c*2).toFixed(1)} ${(my-dx/L*c*2).toFixed(1)} ${pt.sh[0].toFixed(1)} ${pt.sh[1].toFixed(1)}" fill="none" stroke="${MV_GLOW}" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>` : line(a,b); }
  (f.pts||[]).forEach(k=>{ if(pt[k]) g+=`<circle cx="${pt[k][0].toFixed(1)}" cy="${pt[k][1].toFixed(1)}" r="7" fill="${MV_GLOW}" fill-opacity=".45"/>`; });
  return g;
}
function mvSVG(pt, m){
  const C="currentColor", seg=(a,b,w,o)=>`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${C}" stroke-width="${w||2.2}" stroke-linecap="round" ${o?`stroke-opacity="${o}"`:""}/>`;
  const dot=(p,o)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="var(--mvbg,#111)" stroke="${C}" stroke-width="1" ${o?`stroke-opacity="${o}"`:""}/>`;
  let s="", props=(m.props||[]).map(fn=>fn(pt)).join("");
  props+=mvGlow(pt, m.feel);
  if(m.front){ const P=pt, o=.95;
    const pairs=m.front; pairs.forEach(([a,b,op])=>{ if(P[a]&&P[b]) s+=seg(P[a],P[b],2.2,op); });
    s+=`<circle cx="${P.hd[0]}" cy="${P.hd[1]}" r="7" fill="var(--mvbg,#111)" stroke="${C}" stroke-width="1.6"/>`;
    return props+s;
  }
  const far=.38;
  s+=seg(pt.hip,pt.kn2,2.2,far)+seg(pt.kn2,pt.an2,2.2,far)+seg(pt.an2,pt.to2,2,far);
  s+=seg(pt.sh,pt.el2,2.2,far)+seg(pt.el2,pt.ha2,2.2,far);
  s+=(pt.curv ? (()=>{ const mx=(pt.hip[0]+pt.sh[0])/2, my=(pt.hip[1]+pt.sh[1])/2, dx=pt.sh[0]-pt.hip[0], dy=pt.sh[1]-pt.hip[1], L=Math.hypot(dx,dy)||1, cx=mx+dy/L*pt.curv*2, cy=my-dx/L*pt.curv*2; return `<path d="M${pt.hip[0].toFixed(1)} ${pt.hip[1].toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${pt.sh[0].toFixed(1)} ${pt.sh[1].toFixed(1)}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`; })() : seg(pt.hip,pt.sh,2.6))+seg(pt.sh,mvAdd(pt.sh,[(pt.hd[0]-pt.sh[0])*.45,(pt.hd[1]-pt.sh[1])*.45]),2.2);
  s+=seg(pt.hip,pt.kn)+seg(pt.kn,pt.an)+seg(pt.an,pt.to,2);
  s+=seg(pt.sh,pt.el)+seg(pt.el,pt.ha);
  s+=`<circle cx="${pt.hd[0].toFixed(1)}" cy="${pt.hd[1].toFixed(1)}" r="7" fill="var(--mvbg,#111)" stroke="${C}" stroke-width="1.6"/>`;
  if(m.armTop) s+=seg(pt.sh,pt.el)+seg(pt.el,pt.ha);
  s+=dot(pt.kn)+dot(pt.el)+dot(pt.hip);
  return props+s;
}
/* ---- props (krijgen de berekende punten) ---- */
const PR = {
  floor:()=>`<path d="M14 128.5H286" stroke="currentColor" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1 4" stroke-linecap="round"/>`,
  mat:()=>`<rect x="40" y="127" width="220" height="3" rx="1.5" fill="currentColor" fill-opacity=".18"/>`,
  box:(x,y,w,h,o)=>()=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="currentColor" stroke-opacity="${o||.4}" stroke-width="1.1"/>`,
  line:(d,o)=>()=>`<path d="${d}" fill="none" stroke="currentColor" stroke-opacity="${o||.4}" stroke-width="1.2" stroke-linecap="round"/>`,
  dbH:(k)=>p=>{ const h=p[k||"ha"]; return `<rect x="${h[0]-7}" y="${h[1]-2.5}" width="14" height="5" rx="1.2" fill="var(--mvbg,#111)" stroke="currentColor" stroke-width="1.2"/><rect x="${h[0]-8.5}" y="${h[1]-4}" width="3" height="8" rx="1" fill="currentColor" fill-opacity=".8"/><rect x="${h[0]+5.5}" y="${h[1]-4}" width="3" height="8" rx="1" fill="currentColor" fill-opacity=".8"/>`; },
  dbV:(k)=>p=>{ const h=p[k||"ha"]; return `<rect x="${h[0]-3}" y="${h[1]-9}" width="6" height="18" rx="1.2" fill="var(--mvbg,#111)" stroke="currentColor" stroke-width="1.2"/><rect x="${h[0]-5}" y="${h[1]-10}" width="10" height="4" rx="1" fill="currentColor" fill-opacity=".8"/><rect x="${h[0]-5}" y="${h[1]+6}" width="10" height="4" rx="1" fill="currentColor" fill-opacity=".8"/>`; },
  grip:(k)=>p=>{ const h=p[k||"ha"]; return `<circle cx="${h[0]}" cy="${h[1]}" r="3.4" fill="none" stroke="currentColor" stroke-width="1.3"/>`; },
  cable:(x,y,k)=>p=>{ const h=p[k||"ha"]; return `<path d="M${x} ${y}L${h[0].toFixed(1)} ${h[1].toFixed(1)}" stroke="currentColor" stroke-opacity=".55" stroke-width=".9" stroke-dasharray="2 2"/><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="currentColor" stroke-opacity=".6"/>`; },
  bar:(w)=>p=>{ const h=p.ha; return `<path d="M${h[0]-w} ${h[1]}H${h[0]+w}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`; },
  padAt:(k,w,hh,dy)=>p=>{ const h=p[k]; return `<rect x="${(h[0]-w/2).toFixed(1)}" y="${(h[1]+(dy||0)-hh/2).toFixed(1)}" width="${w}" height="${hh}" rx="3" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-opacity=".6"/>`; },
  ring:(k,r,dx,dy)=>p=>{ const h=p[k]; return `<circle cx="${(h[0]+(dx||0)).toFixed(1)}" cy="${(h[1]+(dy||0)).toFixed(1)}" r="${r||8}" fill="none" stroke="currentColor" stroke-opacity=".85" stroke-width="1.6"/><circle cx="${(h[0]+(dx||0)).toFixed(1)}" cy="${(h[1]+(dy||0)).toFixed(1)}" r="${(r||8)-2.2}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width=".8"/>`; },
  band:()=>p=>`<path d="M${p.ha[0]} ${p.ha[1]}L${p.ha2[0]} ${p.ha2[1]}" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6"/>`,
  plate:(k,len)=>p=>{ const a=p[k||"an"], t=p.to; const dx=t[0]-a[0], dy=t[1]-a[1], d=Math.hypot(dx,dy)||1, nx=dx/d, ny=dy/d; const c=[a[0]+nx*5+ny*4, a[1]+ny*5-nx*4]; return `<path d="M${(c[0]-nx*len).toFixed(1)} ${(c[1]-ny*len).toFixed(1)}L${(c[0]+nx*len).toFixed(1)} ${(c[1]+ny*len).toFixed(1)}" stroke="currentColor" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>`; },
};
const STAND={hip:[150,66], T:90, leg:{t:[150,125]}, arm:{r:[0,39.5]}};
const FRONT_STAND = (o)=>Object.assign({hd:[150,11], sh:[150,28], shL:[137,30], shR:[163,30], hip:[150,66], hpL:[143,66], hpR:[157,66], knL:[142,96], knR:[158,96], anL:[141,125], anR:[159,125], toL:[136,127], toR:[164,127], elL:[134,50], elR:[166,50], haL:[133,68], haR:[167,68]}, o);
const FRONT_EDGES=[["hd","sh"],["shL","shR"],["sh","hip"],["hpL","hpR"],["shL","elL"],["elL","haL"],["shR","elR"],["elR","haR"],["hpL","knL"],["knL","anL"],["anL","toL"],["hpR","knR"],["knR","anR"],["anR","toR"]];
const MOVES = {
  A1:{tempo:"2 tellen omlaag · 1 omhoog", props:[PR.floor, PR.dbV()],
    seq:[{p:{hip:[149,66],T:90,N:90,leg:{t:[150,125]},arm:{r:[14,12],k:1}}, hold:.5, go:2},
         {p:{hip:[127,100],T:62,N:72,leg:{t:[150,125]},arm:{r:[13,11],k:1}}, hold:.4, go:1.2}]},
  A2:{tempo:"3 tellen zakken · 1 omhoog", props:[PR.floor, PR.dbH()],
    seq:[{p:{hip:[150,66],T:90,N:90,leg:{t:[150,125]},arm:{r:[1,39]}}, hold:.5, go:2.4},
         {p:{hip:[131,72],T:20,N:14,leg:{t:[150,125]},arm:{r:[2,39]}}, hold:.3, go:1.2}]},
  A3:{tempo:"2 tellen omlaag · 1 omhoog", props:[PR.floor, PR.dbH(), PR.dbH("ha2")],
    seq:[{p:{hip:[148,72],T:90,N:90,leg:{t:[172,125]},leg2:{t:[114,119],f:-75},arm:{r:[0,39]}}, hold:.4, go:2},
         {p:{hip:[144,98],T:88,N:88,leg:{t:[172,125]},leg2:{t:[114,119],f:-75},arm:{r:[0,39]}}, hold:.3, go:1.2}]},
  A4:{extra:[[118,48]], tempo:"1 tel duwen · 2 tellen terug", props:[PR.floor, PR.line("M118 96H160M126 96L117 48",.5), PR.line("M128 125V96",.3), PR.grip()],
    seq:[{p:{hip:[134,90],T:100,N:96,leg:{t:[168,125]},arm:{r:[8,16],k:1}}, hold:.3, go:1},
         {p:{hip:[134,90],T:100,N:96,leg:{t:[168,125]},arm:{r:[38,14],k:1}}, hold:.3, go:2}]},
  A5:{extra:[[150,0]], tempo:"1 tel omlaag · 2 tellen omhoog", props:[PR.floor, PR.line("M114 98H150",.5), PR.line("M128 125V98",.3), PR.padAt("kn",14,6,-7), PR.cable(150,2), PR.bar(14)],
    seq:[{p:{hip:[134,94],T:92,N:92,leg:{t:[170,125]},arm:{r:[8,-38],k:1}}, hold:.3, go:1},
         {p:{hip:[134,94],T:100,N:100,leg:{t:[170,125]},arm:{r:[12,4],k:1}}, hold:.4, go:2}]},
  A6:{extra:[[58,46]], tempo:"2 tellen uit · 2 tellen vast · 2 terug", props:[PR.floor, PR.cable(60,46), PR.grip()],
    seq:[{p:{hip:[146,70],T:90,N:90,leg:{t:[140,125]},leg2:{t:[160,125]},arm:{r:[12,16],k:1}}, hold:.3, go:2},
         {p:{hip:[146,70],T:90,N:90,leg:{t:[140,125]},leg2:{t:[160,125]},arm:{r:[39,8],k:1}}, hold:2, go:2}]},
  A7:{extra:[[196,30],[192,128]], tempo:"1 tel omhoog · 1 vast · 3 omlaag", props:[PR.floor, PR.box(152,118,40,10,.5), PR.line("M196 30V128",.35)],
    seq:[{p:{hip:[149,63],T:90,N:90,leg:{t:[150,121],f:14},leg2:{a:[-100,-155]},arm:{t:[194,64]},arm2:{r:[0,39]}}, hold:.3, go:1},
         {p:{hip:[152,54],T:90,N:90,leg:{t:[153,112],f:-50},leg2:{a:[-100,-155]},arm:{t:[194,56]},arm2:{r:[0,39]}}, hold:1, go:2.4}]},
  B1:{extra:[[66,101]], tempo:"1 tel omhoog · 1 knijpen · 2 omlaag", props:[PR.floor, PR.box(66,101,38,27,.45), PR.padAt("hip",18,6,-6)],
    seq:[{p:{hip:[140,112],T:160,N:140,leg:{t:[176,125]},arm:{r:[24,10],k:1}}, hold:.3, go:1},
         {p:{hip:[141,90],T:196,N:168,leg:{t:[176,125]},arm:{r:[24,-8],k:1}}, hold:1, go:2}]},
  B2:{extra:[[88,104]], tempo:"2 tellen omlaag · 1 duwen", props:[PR.line("M88 104H124L96 62",.45), PR.line("M100 104V128",.3), PR.plate("an",16), PR.floor],
    seq:[{p:{hip:[118,100],T:128,N:110,leg:{t:[166,64],f:58,k:1},arm:{r:[8,30],k:1}}, hold:.3, go:2},
         {p:{hip:[118,100],T:128,N:110,leg:{t:[146,84],f:58,k:1},arm:{r:[8,30],k:1}}, hold:.2, go:1}]},
  B3:{extra:[[98,104],[188,86]], tempo:"1 tel trekken · 1 vast · 2 terug", props:[PR.floor, PR.box(98,104,46,10,.4), PR.box(182,86,6,40,.45), PR.cable(182,100), PR.grip()],
    seq:[{p:{hip:[124,102],T:84,N:86,leg:{t:[180,104],f:60},arm:{r:[38,12],k:1}}, hold:.3, go:1},
         {p:{hip:[124,102],T:94,N:92,leg:{t:[180,104],f:60},arm:{r:[12,28],k:1}}, hold:1, go:2}]},
  B4:{extra:[[116,40]], tempo:"1 tel omhoog · 2 omlaag", props:[PR.floor, PR.line("M116 96H158M122 96L118 40",.5), PR.line("M132 125V96",.3), PR.dbH()],
    seq:[{p:{hip:[138,92],T:92,N:92,leg:{t:[168,125]},arm:{r:[5,-2],k:-1}}, hold:.3, go:1},
         {p:{hip:[138,92],T:92,N:92,leg:{t:[168,125]},arm:{r:[3,-39],k:-1}}, hold:.3, go:2}]},
  B5:{extra:[[98,44]], tempo:"1 tel buigen · 1 vast · 2 terug", props:[PR.floor, PR.line("M100 94H160M104 94L98 44",.5), PR.line("M118 128V94",.3), PR.padAt("an",8,8,-4), PR.padAt("kn",12,5,-6)],
    seq:[{p:{hip:[128,90],T:96,N:96,leg:{a:[0,-8]},arm:{r:[10,30],k:1}}, hold:.3, go:1},
         {p:{hip:[128,90],T:96,N:96,leg:{a:[0,-100]},arm:{r:[10,30],k:1}}, hold:1, go:2}]},
  B6:{extra:[[124,72],[176,72]], tempo:"1 tel open · 1 vast · 2 dicht", front:FRONT_EDGES, props:[PR.floor, PR.line("M124 72H176",.45), PR.padAt("knL",6,14,0), PR.padAt("knR",6,14,0)],
    seq:[{p:{pts:FRONT_STAND({hip:[150,72],hpL:[142,72],hpR:[158,72],sh:[150,34],shL:[137,36],shR:[163,36],hd:[150,17],knL:[144,92],knR:[156,92],anL:[143,124],anR:[157,124],toL:[139,127],toR:[161,127],elL:[132,54],elR:[168,54],haL:[132,72],haR:[168,72]})}, hold:.3, go:1},
         {p:{pts:FRONT_STAND({hip:[150,72],hpL:[142,72],hpR:[158,72],sh:[150,34],shL:[137,36],shR:[163,36],hd:[150,17],knL:[122,92],knR:[178,92],anL:[134,124],anR:[166,124],toL:[130,127],toR:[170,127],elL:[132,54],elR:[168,54],haL:[132,72],haR:[168,72]})}, hold:1, go:2}]},
  B7:{tempo:"rustig uitstrekken · uitademen", props:[PR.mat],
    seq:[{p:{hip:[160,120],T:180,N:180,leg:{a:[90,0]},leg2:{a:[90,0]},arm:{a:[90,90]},arm2:{a:[90,90]}}, hold:.4, go:1.6},
         {p:{hip:[160,120],T:180,N:180,leg:{a:[90,0]},leg2:{a:[12,8]},arm:{a:[172,174]},arm2:{a:[90,90]}}, hold:.6, go:1.6},
         {p:{hip:[160,120],T:180,N:180,leg:{a:[90,0]},leg2:{a:[90,0]},arm:{a:[90,90]},arm2:{a:[90,90]}}, hold:.4, go:1.6},
         {p:{hip:[160,120],T:180,N:180,leg:{a:[12,8]},leg2:{a:[90,0]},arm:{a:[90,90]},arm2:{a:[172,174]}}, hold:.6, go:1.6}]},
  B7b:{tempo:"heup omhoog · vasthouden", props:[PR.mat],
    seq:[{p:{hip:[151,112],T:164,N:164,leg:{t:[208,124],f:-10},arm:{t:[132,126],k:-1},arm2:{r:[30,8]}}, hold:.6, go:1.2},
         {p:{hip:[152,102],T:156,N:156,leg:{t:[208,124],f:-10},arm:{t:[132,126],k:-1},arm2:{r:[14,-26]}}, hold:2.5, go:1.2}]},
  C1:{tempo:"5 tikken in · 5 tikken uit", props:[PR.mat],
    seq:[{p:{hip:[150,121],T:162,N:150,leg:{a:[38,38],f:30},arm:{a:[-8,-8]}}, hold:0, go:.3},
         {p:{hip:[150,121],T:162,N:150,leg:{a:[38,38],f:30},arm:{a:[8,8]}}, hold:0, go:.3}]},
  C2:{tempo:"wissel elke uitademing", props:[PR.mat],
    seq:[{p:{hip:[160,121],T:160,N:150,leg:{a:[112,-10]},leg2:{a:[22,22],f:20},arm:{a:[40,-30]}}, hold:.2, go:.8},
         {p:{hip:[160,121],T:160,N:150,leg:{a:[22,22],f:20},leg2:{a:[112,-10]},arm:{a:[40,-30]}}, hold:.2, go:.8}]},
  C3:{tempo:"2 tellen omlaag · 1 omhoog", props:[PR.mat],
    seq:[{p:{hip:[143,101],T:23,N:20,leg:{t:[90,123],f:-80},arm:{t:[178,126],k:1}}, hold:.3, go:2},
         {p:{hip:[140,116],T:8,N:8,leg:{t:[90,123],f:-80},arm:{t:[178,126],k:1}}, hold:.2, go:1}]},
  C4:{tempo:"1 tel open · 1 vast · 2 dicht", front:[["hd","sh"],["sh","hip"],["hip","kn2"],["kn2","an2"],["hip","kn"],["kn","an"],["sh","el"],["el","ha"]], props:[PR.mat],
    seq:[{p:{pts:{hd:[86,108],sh:[104,118],hip:[140,120],kn:[174,114],an:[154,121],kn2:[176,118],an2:[154,124],el:[86,125],ha:[80,111]}}, hold:.3, go:1},
         {p:{pts:{hd:[86,108],sh:[104,118],hip:[140,120],kn:[166,86],an:[154,120],kn2:[176,118],an2:[154,124],el:[86,125],ha:[80,111]}}, hold:1, go:2}]},
  C5:{tempo:"1 tel omhoog · 1 vast · 2 omlaag", props:[PR.mat],
    seq:[{p:{hip:[148,121],T:180,N:180,leg:{t:[174,124]},leg2:{a:[40,40],f:40},arm:{t:[150,126],k:1}}, hold:.3, go:1},
         {p:{hip:[150,104],T:206,N:206,leg:{t:[174,124]},leg2:{a:[26,26],f:26},arm:{t:[152,126],k:1}}, hold:1, go:2}]},
  C6:{tempo:"snel wisselen · lang blijven", props:[PR.mat],
    seq:[{p:{hip:[140,119],T:6,N:8,leg:{a:[184,184],f:186},leg2:{a:[170,170],f:172},arm:{a:[14,14]},arm2:{a:[0,0]}}, hold:0, go:.45},
         {p:{hip:[140,119],T:6,N:8,leg:{a:[170,170],f:172},leg2:{a:[184,184],f:186},arm:{a:[0,0]},arm2:{a:[14,14]}}, hold:0, go:.45}]},
  C7:{tempo:"1 tel open · 1 vast · 2 terug", front:FRONT_EDGES, props:[PR.floor, p=>`<path d="M${p.haL[0]} ${p.haL[1]}L${p.haR[0]} ${p.haR[1]}" stroke="currentColor" stroke-opacity=".7" stroke-width="1.6"/>`],
    seq:[{p:{pts:FRONT_STAND({elL:[141,36],elR:[159,36],haL:[145,38],haR:[155,38]})}, hold:.3, go:1},
         {p:{pts:FRONT_STAND({elL:[116,30],elR:[184,30],haL:[96,30],haR:[204,30]})}, hold:1, go:2}]},
  C8:{tempo:"langzaam uit · 2 tellen vast · terug", props:[PR.mat],
    seq:[{p:{hip:[128,96],T:14,N:10,leg:{a:[-90,180],f:180},leg2:{a:[-90,180],f:180},arm:{t:[166,126]},arm2:{t:[166,126]}}, hold:.3, go:1.4},
         {p:{hip:[128,96],T:14,N:10,leg:{a:[-90,180],f:180},leg2:{a:[178,178],f:180},arm:{a:[4,4]},arm2:{t:[166,126]}}, hold:1.5, go:1.4},
         {p:{hip:[128,96],T:14,N:10,leg:{a:[-90,180],f:180},leg2:{a:[-90,180],f:180},arm:{t:[166,126]},arm2:{t:[166,126]}}, hold:.3, go:1.4},
         {p:{hip:[128,96],T:14,N:10,leg:{a:[178,178],f:180},leg2:{a:[-90,180],f:180},arm:{t:[166,126]},arm2:{a:[4,4]}}, hold:1.5, go:1.4}]},
  P1:{tempo:"5 tikken in · 5 tikken uit", props:[PR.mat, PR.ring("an",6)],
    seq:[{p:{hip:[150,121],T:160,N:148,leg:{a:[42,42],f:42},arm:{a:[-8,-8]}}, hold:0, go:.3},
         {p:{hip:[150,121],T:160,N:148,leg:{a:[42,42],f:42},arm:{a:[8,8]}}, hold:0, go:.3}]},
  P2:{tempo:"wervel voor wervel · 3 tellen", props:[PR.mat, PR.ring("ha",6)],
    seq:[{p:{hip:[150,121],T:180,N:180,leg:{a:[-2,-2],f:80},arm:{a:[178,178]}}, hold:.6, go:3},
         {p:{hip:[150,121],T:90,N:80,leg:{a:[-2,-2],f:80},arm:{a:[30,30]}}, hold:.2, go:1.6},
         {p:{hip:[150,121],T:40,N:28,leg:{a:[-2,-2],f:80},arm:{a:[-6,-8]}}, hold:.8, go:1.4},
         {p:{hip:[150,121],T:90,N:80,leg:{a:[-2,-2],f:80},arm:{a:[30,30]}}, hold:0, go:1.6}]},
  P4:{tempo:"draai · 1 tel vast · wissel", props:[PR.mat],
    seq:[{p:{hip:[160,121],T:156,N:146,leg:{a:[108,-12]},leg2:{a:[24,24],f:24},arm:{a:[96,206]}}, hold:.5, go:.9},
         {p:{hip:[160,121],T:156,N:146,leg:{a:[24,24],f:24},leg2:{a:[108,-12]},arm:{a:[120,215]}}, hold:.5, go:.9}]},
  P5:{tempo:"1 tel omhoog · 2 knijpen · 2 omlaag", props:[PR.mat, PR.ring("kn",7)],
    seq:[{p:{hip:[148,121],T:180,N:180,leg:{t:[176,124]},arm:{t:[150,126],k:1}}, hold:.3, go:1},
         {p:{hip:[150,103],T:205,N:205,leg:{t:[176,124]},arm:{t:[152,126],k:1}}, hold:1.6, go:2}]},
  P6:{tempo:"1 tel omhoog · knijpen · 2 omlaag", front:[["hd","sh"],["sh","hip"],["hip","kn2",.45],["kn2","an2",.45],["hip","kn"],["kn","an"],["sh","el"],["el","ha"]], props:[PR.mat, PR.ring("an",7)],
    seq:[{p:{pts:{hd:[86,108],sh:[104,118],hip:[140,120],kn:[175,119],an:[208,117],kn2:[175,122],an2:[208,121],el:[86,125],ha:[80,111]}}, hold:.3, go:1},
         {p:{pts:{hd:[86,108],sh:[104,118],hip:[140,120],kn:[173,108],an:[203,94],kn2:[173,111],an2:[203,98],el:[86,125],ha:[80,111]}}, hold:1, go:2}]},
  P7:{tempo:"strekken bij uitademen · cirkel · terug", props:[PR.mat],
    seq:[{p:{hip:[160,121],T:156,N:146,leg:{a:[104,-14]},arm:{a:[40,-36]}}, hold:.4, go:1},
         {p:{hip:[160,121],T:156,N:146,leg:{a:[40,40],f:40},arm:{a:[150,150]}}, hold:.6, go:1.2},
         {p:{hip:[160,121],T:156,N:146,leg:{a:[40,40],f:40},arm:{a:[-30,-30]}}, hold:0, go:.8}]},
  P8:{tempo:"2 tellen dicht · 2 open", front:FRONT_EDGES, props:[PR.floor, PR.dbV("haL"), PR.dbV("haR")],
    seq:[{p:{pts:FRONT_STAND({elL:[118,40],elR:[182,40],haL:[100,46],haR:[200,46]})}, hold:.3, go:1.6},
         {p:{pts:FRONT_STAND({elL:[128,34],elR:[172,34],haL:[142,40],haR:[158,40]})}, hold:.6, go:1.6}]},
  P9:{tempo:"2 tellen omhoog · 1 vast · 2 omlaag", props:[PR.mat],
    seq:[{p:{hip:[132,121],T:4,N:4,leg:{a:[182,182],f:186},arm:{t:[166,126],k:1}}, hold:.4, go:2},
         {p:{hip:[132,121],T:30,N:38,leg:{a:[182,182],f:186},arm:{t:[166,126],k:1}}, hold:1, go:2}]},
  Q1:{tempo:"3 tellen op · 3 tellen terug", props:[PR.mat],
    seq:[{p:{hip:[150,121],T:180,N:180,leg:{t:[176,124]},leg2:{a:[40,40],f:40},arm:{a:[178,178]}}, hold:.5, go:2.4},
         {p:{hip:[150,121],T:58,N:48,leg:{t:[176,124]},leg2:{a:[40,40],f:40},arm:{a:[36,36]}}, hold:1, go:2.6}]},
  Q3:{tempo:"been op · 1 tel · wissel", props:[PR.mat],
    seq:[{p:{hip:[136,98],T:16,N:12,leg:{t:[84,123],f:-80},leg2:{t:[84,123],f:-80},arm:{t:[176,126]}}, hold:.4, go:1},
         {p:{hip:[136,98],T:16,N:12,leg:{t:[84,123],f:-80},leg2:{a:[172,172],f:160},arm:{t:[176,126]}}, hold:.8, go:1},
         {p:{hip:[136,98],T:16,N:12,leg:{t:[84,123],f:-80},leg2:{t:[84,123],f:-80},arm:{t:[176,126]}}, hold:.4, go:1},
         {p:{hip:[136,98],T:16,N:12,leg:{a:[172,172],f:160},leg2:{t:[84,123],f:-80},arm:{t:[176,126]}}, hold:.8, go:1}]},
  Q4:{tempo:"draai · zaag · terug", props:[PR.mat],
    seq:[{p:{hip:[130,121],T:90,N:90,leg:{a:[-2,-2],f:80},arm:{a:[0,0]},arm2:{a:[180,180]}}, hold:.5, go:1.6},
         {p:{hip:[130,121],T:42,N:30,leg:{a:[-2,-2],f:80},arm:{a:[-14,-16]},arm2:{a:[150,150]}}, hold:.8, go:1.6}]},
  Q5:{tempo:"tik-tik · strek · wissel", props:[PR.mat],
    seq:[{p:{hip:[132,121],T:14,N:18,leg:{a:[182,182],f:186},leg2:{a:[182,182],f:186},arm:{a:[-80,0]}}, hold:.2, go:.6},
         {p:{hip:[132,121],T:14,N:18,leg:{a:[182,60],f:60},leg2:{a:[182,182],f:186},arm:{a:[-80,0]}}, hold:.2, go:.6},
         {p:{hip:[132,121],T:14,N:18,leg:{a:[182,182],f:186},leg2:{a:[182,182],f:186},arm:{a:[-80,0]}}, hold:.2, go:.6},
         {p:{hip:[132,121],T:14,N:18,leg:{a:[182,182],f:186},leg2:{a:[182,60],f:60},arm:{a:[-80,0]}}, hold:.2, go:.6}]},
  Q8:{tempo:"curl · drukken · 3 tellen terug", front:FRONT_EDGES, props:[PR.floor, PR.dbV("haL"), PR.dbV("haR")],
    seq:[{p:{pts:FRONT_STAND({elL:[135,50],elR:[165,50],haL:[135,70],haR:[165,70]})}, hold:.3, go:1},
         {p:{pts:FRONT_STAND({elL:[135,50],elR:[165,50],haL:[136,34],haR:[164,34]})}, hold:.2, go:1},
         {p:{pts:FRONT_STAND({elL:[130,14],elR:[170,14],haL:[132,-4],haR:[168,-4]})}, hold:.4, go:1.6}]},
  C9:{tempo:"wervel voor wervel · 3 tellen", props:[PR.mat],
    seq:[{p:{hip:[150,121],T:180,N:180,leg:{a:[-2,-2],f:80},arm:{a:[178,178]}}, hold:.6, go:3},
         {p:{hip:[150,121],T:42,N:30,leg:{a:[-2,-2],f:80},arm:{a:[-6,-8]}}, hold:.8, go:3}]},
};
/* ---- Rek- en mobiliteitsfiguren ---- */
const QUAD = {hip:[128,96],T:14,N:10,leg:{a:[-90,180],f:180},arm:{t:[166,126]}};
const SEATED_FRONT = [["hd","sh"],["shL","shR"],["sh","hip"],["hpL","hpR"],["shL","elL"],["elL","haL"],["shR","elR"],["elR","haR"],["hpL","knL"],["knL","anL"],["anL","toL"],["hpR","knR"],["knR","anR"],["anR","toR"]];
Object.assign(MOVES, {
  S_LUNGE:{props:[PR.mat], seq:[
    {p:{hip:[136,96],T:94,N:92,leg:{a:[0,-90],f:-10},leg2:{a:[-120,-176],f:180},arm:{t:[164,94]}}, hold:1.2, go:2.2},
    {p:{hip:[144,99],T:100,N:96,leg:{a:[2,-95],f:-10},leg2:{a:[-130,-178],f:180},arm:{t:[172,96]}}, hold:1.6, go:2.2}]},
  S_HALF:{props:[PR.mat], seq:[
    {p:{hip:[126,100],T:62,N:50,leg:{a:[-27,-27],f:72},leg2:{a:[-92,180],f:180},arm:{t:[166,126]}}, hold:1.2, go:2.4},
    {p:{hip:[122,100],T:38,N:28,leg:{a:[-27,-27],f:72},leg2:{a:[-98,180],f:180},arm:{t:[176,126]}}, hold:1.6, go:2.4}]},
  S_PIGEON:{props:[PR.mat], seq:[
    {p:{hip:[134,112],T:82,N:80,leg:{a:[-8,196],f:200},leg2:{a:[184,180],f:180},arm:{t:[150,126]}}, hold:1.2, go:2.6},
    {p:{hip:[134,114],T:22,N:14,leg:{a:[-8,196],f:200},leg2:{a:[184,180],f:180},arm:{t:[182,126],k:-1}}, hold:1.8, go:2.6}]},
  S_STRADDLE:{front:SEATED_FRONT, props:[PR.mat], seq:[
    {p:{pts:{hip:[150,116],hpL:[143,118],hpR:[157,118],knL:[118,121],anL:[95,123],toL:[91,114],knR:[182,121],anR:[205,123],toR:[209,114],sh:[150,80],shL:[137,82],shR:[163,82],hd:[150,62],elL:[128,98],haL:[124,114],elR:[172,98],haR:[176,114]}}, hold:1.2, go:2.4},
    {p:{pts:{hip:[150,116],hpL:[143,118],hpR:[157,118],knL:[118,121],anL:[95,123],toL:[91,114],knR:[182,121],anR:[205,123],toR:[209,114],sh:[150,98],shL:[136,100],shR:[164,100],hd:[150,86],elL:[124,110],haL:[110,124],elR:[176,110],haR:[190,124]}}, hold:1.8, go:2.4}]},
  S_CALF:{extra:[[202,20]], props:[PR.floor, PR.line("M202 20V128",.5)], seq:[
    {p:{hip:[150,68],T:74,N:76,leg:{t:[170,125]},leg2:{t:[116,125],f:-5},arm:{t:[200,50]}}, hold:1.2, go:2},
    {p:{hip:[155,71],T:66,N:68,leg:{t:[170,125]},leg2:{t:[116,125],f:-5},arm:{t:[200,54]}}, hold:1.8, go:2}]},
  S_CATCOW:{props:[PR.mat], seq:[
    {p:Object.assign({},QUAD,{N:38,curv:-8}), hold:.6, go:2.2},
    {p:Object.assign({},QUAD,{N:-60,curv:11}), hold:.6, go:2.2}]},
  S_THREAD:{props:[PR.mat], seq:[
    {p:Object.assign({},QUAD,{arm:{a:[96,96]},arm2:{t:[166,126]},N:30}), hold:.5, go:2.2},
    {p:Object.assign({},QUAD,{hip:[128,92],T:-2,N:-30,arm:{t:[140,124],k:-1},arm2:{t:[166,126]}}), hold:.8, go:2.2}]},
  S_HIPCIRC:(()=>{
    const hip=[128,96], sh=[164.9,86.8], hd=[180.8,82.8], ha=[166,126], ha2=[170,126];
    const el=mvIK(sh,ha,21,19,1), el2=mvIK(sh,ha2,21,19,1);
    /* kniepad (zijaanzicht): naar achter-boven, opzij (verkort), naar voren richting borst, terug */
    const K=[[127,121],[104,104],[123,103],[146,109]], A=[[100,123],[95,78],[100,107],[123,119]];
    const cr=(P,i,t)=>{ const n=P.length, p0=P[(i-1+n)%n], p1=P[i], p2=P[(i+1)%n], p3=P[(i+2)%n], t2=t*t, t3=t2*t;
      return [0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)); };
    const pose=(kn,an)=>{ const dx=an[0]-kn[0], dy=an[1]-kn[1], d=Math.hypot(dx,dy)||1;
      return {pts:{hip, sh, hd, el, ha, el2, ha2, kn, an, to:[an[0]+dx/d*9, an[1]+dy/d*9], kn2:[128,126], an2:[99,126], to2:[89,126], curv:0}}; };
    /* achteraanzicht: linkerknie (kijker links) gaat omhoog, opzij en naar voren */
    /* bovenaanzicht (hoofd rechts): de knie tekent een liggende cirkel naast het lichaam */
    const KB=[[126,87],[104,85],[124,61],[147,83]], AB=[[99,87],[100,84],[102,64],[124,85]];
    const poseB=(kn,an)=>({pts:{hp:[128,96],sc:[165,96],hpL:[128,89],hpR:[128,103],shL:[165,86],shR:[165,106],haL:[168,81],haR:[168,111],hd:[182,96],knR:[126,105],anR:[99,105],knL:kn,anL:an}});
    const build=(pf,KK,AA,start)=>{ const loop=[]; for(let i=0;i<4;i++) for(let s=0;s<4;s++) loop.push(pf(cr(KK,i,s/4), cr(AA,i,s/4)));
      const seq=[{p:start, hold:.8, go:.7}]; loop.forEach(p=>seq.push({p, go:.32, lin:true}));
      seq.push({p:start, hold:.6, go:.7}); [...loop].reverse().forEach(p=>seq.push({p, go:.32, lin:true})); return {seq, loop}; };
    const A1=build(pose,K,A,pose([128,126],[99,126])), B1=build(poseB,KB,AB,poseB([126,87],[99,87]));
    const path=A1.loop.map(f=>f.pts.kn), pathB=B1.loop.map(f=>f.pts.knL);
    const gd=P=>()=>`<path d="M${P.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L")}Z" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 3"/>`;
    return {props:[PR.mat, gd(path)], seq:A1.seq, thumbT:2.75,
      v2:{label:"van boven", R:1.9, props:[gd(pathB)], seq:B1.seq, feel:{pts:["hpL"]},
        front:[["hp","sc"],["sc","hd"],["shL","shR"],["shL","haL"],["shR","haR"],["hpL","hpR"],["hpR","knR",.4],["knR","anR",.4],["hpL","knL"],["knL","anL"]]}};
  })(),
  S_9090:{front:[["hd","sh"],["sh","hip"],["hip","kn"],["kn","an"],["hip","kn2"],["kn2","an2"],["sh","el"],["el","ha"],["sh","el2"],["el2","ha2"]], props:[PR.mat], seq:[
    {p:{pts:{hip:[146,118],kn:[182,123],an:[156,127],kn2:[112,123],an2:[100,104],sh:[146,80],hd:[146,62],el:[160,100],ha:[170,116],el2:[132,100],ha2:[124,116]}}, hold:1.2, go:2.4},
    {p:{pts:{hip:[146,118],kn:[182,123],an:[156,127],kn2:[112,123],an2:[100,104],sh:[164,88],hd:[176,74],el:[178,104],ha:[186,120],el2:[158,106],ha2:[168,122]}}, hold:1.8, go:2.4}]},
  S_WGS:{props:[PR.mat], seq:[
    {p:{hip:[140,102],T:32,N:26,leg:{t:[184,124]},leg2:{t:[83,121],f:-70},arm:{t:[172,126]},arm2:{t:[176,126]}}, hold:.4, go:1.6},
    {p:{hip:[140,102],T:36,N:60,leg:{t:[184,124]},leg2:{t:[83,121],f:-70},arm:{t:[172,126]},arm2:{a:[84,84]}}, hold:1, go:1.6}]},
  S_SQUAT:{extra:[[184,40]], props:[PR.floor, PR.line("M184 40V128",.55)], seq:[
    {p:{hip:[134,108],T:72,N:78,leg:{t:[150,125]},arm:{t:[182,76]}}, hold:1.2, go:2.4},
    {p:{hip:[134,116],T:80,N:84,leg:{t:[150,125]},arm:{t:[182,84]}}, hold:1.8, go:2.4}]},
  S_SPLIT:{props:[PR.mat, PR.box(144,110,12,18,.6)], seq:[
    {p:{hip:[140,100],T:88,N:86,leg:{t:[194,124],f:72},leg2:{t:[86,124],f:180},arm:{t:[150,110]}}, hold:1.2, go:2.6},
    {p:{hip:[140,109],T:88,N:86,leg:{t:[198,124],f:72},leg2:{t:[82,124],f:180},arm:{t:[150,110],k:-1}}, hold:1.8, go:2.6}]},
  S_TWIST:{props:[PR.mat], seq:[
    {p:{hip:[150,121],T:180,N:180,leg:{a:[78,-12],f:-12},leg2:{a:[74,-16],f:-16},arm:{a:[150,150]},arm2:{a:[160,170]}}, hold:.8, go:2.4},
    {p:{hip:[150,121],T:180,N:180,leg:{a:[30,-30],f:-30},leg2:{a:[36,-22],f:-22},arm:{a:[150,150]},arm2:{a:[160,170]}}, hold:1.8, go:2.4}]},
  S_CHILD:{armTop:true, props:[PR.mat], seq:[
    {p:{hip:[121,110],T:-8,N:-8,leg:{a:[-30,180],f:180},arm:{a:[-16,-9]}}, hold:1.2, go:2.8},
    {p:{hip:[118,111],T:-11,N:-5,leg:{a:[-38,180],f:180},arm:{a:[-15,-6]}}, hold:1.6, go:2.8}]}
});
/* Waar voel je de rek? (roze gloed op het poppetje + tekst) */
Object.entries({
  S_LUNGE:{segs:[["hip","kn2"]], label:"voorkant van je heup, achterste been"},
  S_HALF:{segs:[["hip","kn"],["kn","an"]], label:"achterkant van je gestrekte been"},
  S_PIGEON:{segs:[["hip","kn"]], pts:["hip"], label:"bil en buitenkant heup van je voorste been"},
  S_STRADDLE:{segs:[["hpL","knL"],["hpR","knR"]], label:"binnenkant van je bovenbenen"},
  S_CALF:{segs:[["kn2","an2"]], label:"kuit van je achterste been"},
  S_CATCOW:{spine:true, label:"hele rug, van stuit tot nek"},
  S_THREAD:{spine:"hoog", pts:["sh"], label:"bovenrug en schouder"},
  S_HIPCIRC:{pts:["hip"], label:"heupgewricht (losmaken, geen rek)"},
  S_9090:{segs:[["hip","kn"],["hip","kn2"]], pts:["hip"], label:"bil van je voorste been en heup van je achterste been"},
  S_WGS:{segs:[["hip","kn2"]], spine:"hoog", label:"voorkant heup achterste been en bovenrug"},
  S_SQUAT:{segs:[["hip","kn"]], pts:["an"], label:"heupen, liezen en enkels"},
  S_SPLIT:{segs:[["hip","kn"],["kn","an"],["hip","kn2"]], label:"achterkant voorste been, voorkant heup achterste been"},
  S_TWIST:{spine:"laag", pts:["hip"], label:"onderrug en buitenkant heup"},
  S_CHILD:{spine:true, pts:["sh"], label:"onderrug, heupen en schouders"}
}).forEach(([k,f])=>{ if(MOVES[k]) MOVES[k].feel=f; });
/* Krachtoefeningen: welke spieren werken (zelfde roze gloed) */
Object.entries({
  A1:{segs:[["hip","kn"],["hip","kn2"]], pts:["hip"], label:"bovenbenen en billen"},
  A2:{segs:[["hip","kn"]], pts:["hip"], spine:"laag", label:"achterkant bovenbenen, billen en onderrug"},
  A3:{segs:[["hip","kn"]], pts:["hip"], label:"voorste bovenbeen en bil"},
  A4:{segs:[["sh","el"]], pts:["sh"], label:"borst, voorkant schouders en achterkant armen"},
  A5:{segs:[["sh","el"]], spine:"hoog", label:"brede rugspieren en armen"},
  A6:{spine:true, label:"buik en zijkant romp (niet laten draaien)"},
  A7:{segs:[["kn","an"]], label:"kuit"},
  B1:{pts:["hip"], label:"billen"},
  B2:{segs:[["hip","kn"]], pts:["hip"], label:"bovenbenen en billen"},
  B3:{segs:[["sh","el"]], spine:"hoog", label:"bovenrug en armen"},
  B4:{segs:[["sh","el"]], pts:["sh"], label:"schouders en achterkant armen"},
  B5:{segs:[["hip","kn"]], label:"achterkant bovenbenen (hamstrings)"},
  B6:{pts:["hpL","hpR"], label:"zijkant billen"},
  B7:{spine:true, label:"diepe buikspieren"},
  B7b:{spine:true, pts:["hip"], label:"zijkant romp en heup"},
  C1:{spine:true, label:"buikspieren"},
  C2:{spine:true, label:"buikspieren"},
  C3:{segs:[["sh","el"]], pts:["sh"], label:"borst, schouders en achterkant armen"},
  C4:{pts:["hip"], label:"zijkant bil"},
  C5:{segs:[["hip","kn"]], pts:["hip"], label:"bil en achterkant bovenbeen van je steunbeen"},
  C6:{spine:true, pts:["hip"], label:"rug en billen"},
  C7:{segs:[["shL","elL"],["shR","elR"]], label:"bovenrug en achterkant schouders"},
  C8:{spine:true, pts:["hip"], label:"rug, bil en buik (stabiel houden)"},
  C9:{spine:true, label:"buikspieren, wervel voor wervel"},
  P1:{spine:true, label:"buikspieren"},
  Q1:{spine:true, label:"buikspieren"},
  Q2:{spine:true, pts:["hip"], label:"zijkant romp en heup"},
  Q3:{spine:true, segs:[["hip","kn2"]], label:"buik, schouders en billen"},
  Q4:{spine:"hoog", label:"schuine buikspieren en bovenrug"},
  Q5:{segs:[["hip","kn"]], label:"achterkant bovenbenen en billen"},
  Q6:{segs:[["hip","kn"]], pts:["hip"], label:"bil en achterkant bovenbeen van je steunbeen"},
  Q8:{segs:[["shL","elL"],["shR","elR"],["elL","haL"],["elR","haR"]], label:"schouders en armen"},
  P2:{spine:true, label:"buikspieren, wervel voor wervel"},
  P3:{segs:[["sh","el"]], pts:["sh"], label:"borst, schouders en achterkant armen"},
  P4:{spine:true, label:"schuine buikspieren"},
  P5:{pts:["hip"], segs:[["hip","kn"]], label:"billen en binnenkant bovenbenen"},
  P6:{segs:[["hip","kn"],["kn","an"]], pts:["hip"], label:"binnen- en buitenkant benen, zijkant romp"},
  P7:{spine:true, label:"diepe buikspieren"},
  P8:{segs:[["shL","elL"],["shR","elR"]], label:"borst, schouders en armen"},
  P9:{spine:"laag", label:"rugspieren"}
}).forEach(([k,f])=>{ if(MOVES[k] && !MOVES[k].feel) MOVES[k].feel=Object.assign({work:true},f); });
/* Tweede camerahoek waar je de beweging van opzij niet goed ziet (loopt gelijk met het hoofdbeeld) */
MOVES.P3=MOVES.C3; MOVES.Q2=MOVES.B7b; MOVES.Q6=MOVES.C5;
MOVES.S_TWIST.v2={label:"van boven", R:1.1, props:[], feel:{segs:[["hp","ls"]]},
  front:[["hp","sc"],["sc","hd"],["hpL","hpR"],["shL","shR"],["shL","elL"],["elL","haL"],["shR","elR"],["elR","haR"],["hpL","knL"],["knL","anL"],["hpR","knR"],["knR","anR"]],
  seq:[{p:{pts:{hp:[150,96],ls:[132,96],sc:[112,96],hpL:[150,89],hpR:[150,103],shL:[112,84],shR:[112,108],elL:[104,66],haL:[96,50],elR:[104,126],haR:[96,142],hd:[94,96],knL:[158,91],anL:[184,91],knR:[158,101],anR:[184,101]}}, hold:.8, go:2.4},
       {p:{pts:{hp:[150,96],ls:[132,96],sc:[112,96],hpL:[150,90],hpR:[150,102],shL:[112,84],shR:[112,108],elL:[104,66],haL:[96,50],elR:[104,126],haR:[96,142],hd:[94,96],knL:[170,113],anL:[186,100],knR:[168,124],anR:[186,110]}}, hold:1.8, go:2.4}]};
MOVES.S_THREAD.v2={label:"van voren", R:1.1, props:[PR.mat], feel:{pts:["shR"]},
  front:[["hpL","hpR",.35],["hpL","knL",.35],["hpR","knR",.35],["nk","hd"],["shL","shR"],["shL","elL"],["elL","haL"],["shR","elR"],["elR","haR"]],
  seq:[{p:{pts:{hpL:[142,102],hpR:[158,102],knL:[141,125],knR:[159,125],shL:[137,92],shR:[163,84],nk:[150,87],hd:[150,74],elL:[136,109],haL:[136,126],elR:[166,64],haR:[168,44]}}, hold:.5, go:2.2},
       {p:{pts:{hpL:[142,100],hpR:[158,100],knL:[141,125],knR:[159,125],shL:[139,95],shR:[157,113],nk:[150,109],hd:[150,117],elL:[137,110],haL:[136,126],elR:[132,122],haR:[106,125]}}, hold:.8, go:2.2}]};
/* Teken één moment (voor statische weergave) */
function mvFrame(k, time){ const m=MOVES[k]; if(!m) return ""; const st=mvAt(m, time||0); const pt=mvSolve(st.p); return `<svg class="mv" viewBox="0 -14 300 150" role="img" aria-label="beweging">${mvSVG(pt,m)}</svg>`; }
/* Start een lus in een element; geeft stopfunctie terug */
function mvBox(m, R){ R = R || 1.35;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const tot=m.seq.reduce((s,f)=>s+(f.hold||0)+(f.go||1),0);
  for(let i=0;i<=40;i++){ const pt=mvSolve(mvAt(m, tot*i/40).p); for(const k in pt){ const v=pt[k]; if(!Array.isArray(v)) continue; x0=Math.min(x0,v[0]); y0=Math.min(y0,v[1]); x1=Math.max(x1,v[0]); y1=Math.max(y1,v[1]); } }
  (m.extra||[]).forEach(v=>{ x0=Math.min(x0,v[0]); y0=Math.min(y0,v[1]); x1=Math.max(x1,v[0]); y1=Math.max(y1,v[1]); });
  x0-=18; x1+=18; y0-=16; y1=Math.max(y1+6,132);
  let w=x1-x0, h=y1-y0; if(w/h<R){ const nw=h*R; x0-=(nw-w)/2; w=nw; } else { const nh=w/R; y0-=(nh-h); h=nh; }
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}
function mvPlay(el, k, onPhase){
  const m=MOVES[k]; if(!m){ el.innerHTML=""; return ()=>{}; }
  const v2=m.v2;
  el.innerHTML=`<svg class="mv" viewBox="${mvBox(m)}" role="img" aria-label="beweging"></svg>`+(v2?`<div class="mv-v2"><svg viewBox="${mvBox(v2,v2.R||1.2)}" style="aspect-ratio:${v2.R||1.2}/1" aria-hidden="true"></svg><span>${v2.label}</span></div>`:"");
  el.classList.toggle("two", !!v2);
  const svg=el.firstChild, svg2=v2?el.querySelector(".mv-v2 svg"):null, t0=performance.now(); let raf, last=-1;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tick=now=>{ const tt=reduce?(m.thumbT||0):(now-t0)/1000, st=mvAt(m, tt); svg.innerHTML=mvSVG(mvSolve(st.p),m); if(svg2) svg2.innerHTML=mvSVG(mvSolve(mvAt(v2, tt).p),v2); if(onPhase && st.i!==last){ last=st.i; onPhase(st.i); } if(!reduce) raf=requestAnimationFrame(tick); };
  raf=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(raf);
}

const CUE_FADE = 3; // na 3 gelogde trainingen met deze oefening klapt de hint in (blijft open te tikken)
function cueCount(k, skipKey){ return (S.logs[k]||[]).filter(e=>e.key!==skipKey && (e.sets||[]).some(st=>st&&(st.r||st.kg))).length; }
function cueMini(k){ return `<details class="cuem" data-cue="${k}"><summary>Hint</summary><span>${CUE[k]}</span></details>`; }
function cueHTML(k, skipKey){ if(!CUE[k]) return ""; if((S.cueOff||{})[k] || cueCount(k, skipKey)>=CUE_FADE) return cueMini(k); return `<div class="cue" data-cue="${k}"><span class="cue-t">Denk aan</span>${CUE[k]}<button class="cue-x" data-cuex="${k}" aria-label="Snap ik, inklappen">Snap ik</button></div>`; }
document.addEventListener("click", e=>{ const b=e.target.closest("[data-cuex]"); if(!b) return; e.preventDefault(); e.stopPropagation(); S.cueOff=S.cueOff||{}; S.cueOff[b.dataset.cuex]=1; save(); document.querySelectorAll(`[data-cue="${b.dataset.cuex}"]`).forEach(n=>n.outerHTML=cueMini(b.dataset.cuex)); toast("Ingeklapt. Tik op Hint om hem terug te zien."); }, true);
function cues(txt){ return (txt||"").split(/(?<=\.)\s+/).map(t=>t.trim()).filter(Boolean).slice(0,3); }
function openMove(k){
  const base = k==="B7b" ? "B7" : k, x = EX[base]; if(!x) return;
  const name = k==="B7b" ? "Zijplank" : x.n, m = MOVES[k];
  const ov=$("mvov"); ov.innerHTML=`<div class="mvcard" role="dialog" aria-label="${name}">
    <div class="mvtop"><b>${name}</b><button class="mvx" aria-label="Sluiten">✕</button></div>
    <div class="mvstage" id="mvstage"></div>
    ${CUE[k]?`<div class="mvcue">${CUE[k]}</div>`:""}${m&&m.feel?`<div class="rt-feelhere"><i></i><span>${m.feel.work?"Werkt":"Voel je"}: <b>${m.feel.label}</b></span></div>`:""}<div class="mvtempo">${m?m.tempo:""}</div>${mwUrl(k)?`<a class="mvreal" href="${mwUrl(k)}" target="_blank" rel="noopener">Echte beelden bekijken <span>${mwSrc(k)} ↗</span>${EXTV[k]&&EXTV[k].note?`<em>${EXTV[k].note}</em>`:""}</a>`:""}
    ${k==="B7b"?`<ol class="mvcues"><li>Op je onderarm, elleboog onder je schouder.</li><li>Heup omhoog tot een rechte lijn van hoofd tot voet.</li><li>Vasthouden en rustig doorademen.</li></ol>`
      :`<ol class="mvcues">${cues(x.u).map(c=>`<li>${c}</li>`).join("")}</ol>${x.e?`<div class="mvwarn"><b>Let op:</b> ${x.e}</div>`:""}${EQ[base]?`<div class="mvwarn">🔧 ${EQ[base]}</div>`:""}`}
  </div>`;
  ov.classList.add("on"); document.body.style.overflow="hidden";
  const stop=mvPlay($("mvstage"), k);
  const close=()=>{ stop(); ov.classList.remove("on"); ov.innerHTML=""; document.body.style.overflow=""; document.removeEventListener("keydown",esc); };
  const esc=e=>{ if(e.key==="Escape") close(); };
  document.addEventListener("keydown",esc);
  ov.onclick=e=>{ if(e.target===ov || e.target.closest(".mvx")) close(); };
}
document.addEventListener("click", e=>{ const b=e.target.closest("[data-mv]"); if(!b) return; e.preventDefault(); e.stopPropagation(); openMove(b.dataset.mv); }, true);
