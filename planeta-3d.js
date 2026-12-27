/* =====================================================================
   Vachi · Vuestro planeta, el motor 3D (Achi, 25 dic: idea 31, "muy avanzado")
   WebGL2 escrito a mano, sin librerías. Dibuja un planetita de estilo
   maqueta: tierra que emerge del mar, casas, bosques, islas con su
   monumento, lunas, anillos, nubes, lluvia o nieve, y las dos mascotas
   paseando. Lo que se ve lo decide planeta.js; aquí solo se dibuja.
     PL3D.crear(canvas)      → motor (null si el móvil no puede)
     motor.poner(modelo)     → construye el mundo
     motor.crecer(claves, f) → brotan una a una las cosas nuevas
     motor.pelicula(f, fin)  → todo el planeta creciendo desde cero
   ===================================================================== */
window.PL3D = (function(){
"use strict";
/* ---------- mates ---------- */
const V3 = (x,y,z)=>[x,y,z], dot = (a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cruz = (a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = a => { const l = Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const por = (a,k)=>[a[0]*k,a[1]*k,a[2]*k], mas = (a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const lim = (x,a,b)=>x<a?a:x>b?b:x, suave = (a,b,x)=>{ const t = lim((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const mezcla = (a,b,t)=>a+(b-a)*t, mezcla3 = (a,b,t)=>[mezcla(a[0],b[0],t),mezcla(a[1],b[1],t),mezcla(a[2],b[2],t)];
const semilla = t => { let h = 2166136261; t = String(t); for(let i=0;i<t.length;i++){ h ^= t.charCodeAt(i); h = Math.imul(h,16777619); } return h>>>0; };
const azar = s => { let a = typeof s==="number" ? s : semilla(s); return ()=>{ a = (a+0x6D2B79F5)|0; let t = Math.imul(a^(a>>>15),1|a); t = (t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
const hex = h => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];
/* base tangente en un punto de la esfera, con giro */
function base(d, giro=0){ const t0 = norm(cruz(Math.abs(d[1])>.96?[1,0,0]:[0,1,0], d)), b0 = cruz(d,t0), c = Math.cos(giro), s = Math.sin(giro);
  return { x:mas(por(t0,c),por(b0,s)), y:d, z:mas(por(b0,c),por(t0,-s)) }; }
const mover = (d, ang, dist) => { const b = base(d); return norm(mas(por(d,Math.cos(dist)), por(mas(por(b.x,Math.cos(ang)),por(b.z,Math.sin(ang))), Math.sin(dist)))); };

/* ruido de valor 3D */
const RN = (()=>{ const r = azar(77), a = new Float32Array(4096); for(let i=0;i<4096;i++) a[i] = r()*2-1; return a; })();
const hh = (x,y,z)=>RN[(x*374761 + y*668265 + z*224737) & 4095];
function ruido(x,y,z){ const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x-X, v = y-Y, w = z-Z; u = u*u*(3-2*u); v = v*v*(3-2*v); w = w*w*(3-2*w);
  const l = mezcla; return l(l(l(hh(X,Y,Z),hh(X+1,Y,Z),u),l(hh(X,Y+1,Z),hh(X+1,Y+1,Z),u),v), l(l(hh(X,Y,Z+1),hh(X+1,Y,Z+1),u),l(hh(X,Y+1,Z+1),hh(X+1,Y+1,Z+1),u),v), w); }
const fbm = (d,f)=>ruido(d[0]*f+9,d[1]*f+9,d[2]*f+9)*.6 + ruido(d[0]*f*2.1+31,d[1]*f*2.1+31,d[2]*f*2.1+31)*.28 + ruido(d[0]*f*4.3+57,d[1]*f*4.3+57,d[2]*f*4.3+57)*.12;

/* esfera de triángulos */
const cacheIco = {};
function ico(n){ if(cacheIco[n]) return cacheIco[n];
  const p = (1+Math.sqrt(5))/2; let vs = [[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]].map(norm);
  let fs = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let k=0;k<n;k++){ const m = new Map(), med = (a,b)=>{ const q = a<b?a*100000+b:b*100000+a; let i = m.get(q); if(i===undefined){ i = vs.length; vs.push(norm(mas(vs[a],vs[b]))); m.set(q,i); } return i; };
    const g = []; fs.forEach(([a,b,c])=>{ const x = med(a,b), y = med(b,c), z = med(c,a); g.push([a,x,z],[b,y,x],[c,z,y],[x,y,z]); }); fs = g; }
  return cacheIco[n] = { vs, fs }; }

/* ---------- dónde va cada cosa (fijo para siempre: así nada cambia de sitio al crecer) ---------- */
const CENTROS = [norm([.12,.30,1]), norm([1,-.22,-.42]), norm([-.92,.18,-.55])];
const SITIOS = (()=>{
  const N = 430, L = [[],[],[]], mar = [];
  for(let i=0;i<N;i++){ const y = 1-2*(i+.5)/N, r = Math.sqrt(1-y*y), a = i*2.399963, d = [Math.cos(a)*r, y, Math.sin(a)*r];
    const an = CENTROS.map(c=>Math.acos(lim(dot(c,d),-1,1))), k = an.indexOf(Math.min(...an));
    if(an[k] < (k?.62:.80)) L[k].push([an[k],d]); else if(an[k] > (k?.86:1.04)) mar.push(d); }
  const T = L.map(l=>l.sort((a,b)=>a[0]-b[0]).map(x=>x[1]));
  const separar = (lista, sep, ya=[])=>{ const o = ya.slice(), c = Math.cos(sep); lista.forEach(d=>{ if(o.every(e=>dot(e,d)<c)) o.push(d); }); return o; };
  const r = azar(5), mez = mar.map(d=>[r(),d]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  /* primero las que se ven al entrar */
  mez.sort((a,b)=>Math.round(dot(b,CENTROS[0])*2)-Math.round(dot(a,CENTROS[0])*2));
  const islas = separar(mez, .27, separar(mez, .37)), barcos = separar(mar.filter(d=>islas.every(e=>dot(e,d)<Math.cos(.17))), .3);
  const montes = separar(T[2], .34), noEs = new Set(montes);
  const casas = [], bosques = [];
  T[0].slice(1,-1).forEach((d,i)=>{ (i%3===2 ? bosques : casas).push(d); });
  const esp = T[1].filter((_,i)=>[0,3,8,13,19,24].includes(i)); T[1].forEach(d=>{ if(!esp.includes(d)) bosques.push(d); });
  T[2].forEach(d=>{ if(!noEs.has(d) && montes.every(e=>dot(e,d)<Math.cos(.2))) bosques.push(d); });
  return { plaza:T[0][0], casas, bosques, islas, barcos, montes, esp, calabozo:T[0].at(-1) };
})();

/* ---------- modelos (piezas sencillas en un sistema local: y = arriba) ---------- */
class Malla{
  constructor(){ this.r = []; this.a = []; this.n = []; this.c = []; this.o = []; this.cnt = 0; }
  en(ancla, d, giro, s, anim, obj){ this.A = ancla; this.B = base(d, giro); this.s = s; this.anim = anim||0; this.obj = obj; this.m = null; return this; }
  v(p, n, c, e){ const B = this.B, s = this.s, w = (q,k)=>mas(mas(por(B.x,q[0]*k),por(B.y,q[1]*k)),por(B.z,q[2]*k));
    const P = w(p,s), N = w(n,1); this.r.push(P[0],P[1],P[2]); this.a.push(this.A[0],this.A[1],this.A[2]); this.n.push(N[0],N[1],N[2]);
    this.c.push(c[0]*255|0, c[1]*255|0, c[2]*255|0, (e||0)*255|0); this.o.push(this.obj, this.anim); this.cnt++; }
  tri(a,b,c,col,e){ const n = norm(cruz(mas(b,por(a,-1)),mas(c,por(a,-1)))); this.v(a,n,col,e); this.v(b,n,col,e); this.v(c,n,col,e); }
  quad(a,b,c,d,col,e){ this.tri(a,b,c,col,e); this.tri(a,c,d,col,e); }
  /* tronco de cono: radios abajo y arriba, de y0 a y1 */
  tubo(x,y0,z,r0,r1,h,col,lados=7,e=0,ix=0,iz=0){ const y1 = y0+h; for(let i=0;i<lados;i++){ const a = i/lados*6.2832, b = (i+1)/lados*6.2832, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const A = [x+ca*r0,y0,z+sa*r0], B = [x+cb*r0,y0,z+sb*r0], C = [x+ix+cb*r1,y1,z+iz+sb*r1], D = [x+ix+ca*r1,y1,z+iz+sa*r1];
      if(r1>.0001){ this.quad(A,D,C,B,col,e); this.tri(D,[x+ix,y1,z+iz],C,col,e); } else this.tri(A,[x+ix,y1,z+iz],B,col,e); } }
  bola(x,y,z,r,col,n=1,ey=1,e=0,rug=0){ const g = ico(n); g.fs.forEach(f=>{ const p = f.map(i=>{ const q = g.vs[i], k = r*(1+rug*hh(i,3,7)); return [x+q[0]*k, y+q[1]*k*ey, z+q[2]*k]; }); this.tri(p[0],p[1],p[2],col,e); }); }
  caja(x,y,z,w,h,d,col,e=0,techo){ const a = w/2, b = d/2, P = (i,j,k)=>[x+i*a, y+j*h, z+k*b];
    this.quad(P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),col,e); this.quad(P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1),col,e);
    this.quad(P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1),col,e); this.quad(P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),col,e); this.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),techo||col,e); }
  tejado(x,y,z,w,h,d,col){ const a = w/2, b = d/2; const A=[x-a,y,z+b],B=[x+a,y,z+b],C=[x+a,y,z-b],D=[x-a,y,z-b],E=[x,y+h,z+b],F=[x,y+h,z-b];
    this.tri(A,B,E,col); this.tri(C,D,F,col); this.quad(B,C,F,E,col); this.quad(D,A,E,F,col); this.quad(A,D,C,B,col); }
  piram(x,y,z,w,h,col){ const a = w/2, t=[x,y+h,z], A=[x-a,y,z+a],B=[x+a,y,z+a],C=[x+a,y,z-a],D=[x-a,y,z-a]; this.tri(A,B,t,col); this.tri(B,C,t,col); this.tri(C,D,t,col); this.tri(D,A,t,col); }
}
const C = Object.fromEntries(Object.entries({ tronco:"#8a5a3c", pino:"#2f8f63", pino2:"#3fa873", hoja:"#5cbf62", hoja2:"#7ad06a", otono:"#f39a4a", otono2:"#ea6b4a", cerezo:"#ff9ec4", cerezo2:"#ffc2da", naranjo:"#3f9d56", naranja:"#ff9a2e", palma:"#46b36b", arena:"#f7dfa6",
  blanco:"#fffaf3", crema:"#ffe9cf", rosa:"#ff7a8a", fram:"#f0508c", uva:"#7c5cff", sol:"#ffcf4a", turq:"#3fc6c0", cielo:"#7fc4ff", piedra:"#b9b3c6", piedra2:"#948ca6", negro:"#2b2140", madera:"#c58a55", luz:"#ffe9a0", hielo:"#e9f6ff", ladrillo:"#d9694f", verde:"#2fae6e", oro:"#ffd05a" }).map(([k,v])=>[k,hex(v)]));

const ARBOL = {
  pino(m,r){ m.tubo(0,0,0,.09,.07,.3,C.tronco,5); [[.36,.5,.24],[.29,.46,.5],[.2,.42,.76]].forEach(([w,h,y],i)=>m.tubo(0,y,0,w,0,h,i%2?C.pino2:C.pino,7)); },
  redondo(m,r){ m.tubo(0,0,0,.08,.06,.45,C.tronco,5); m.bola(0,.72,0,.36,r()<.5?C.hoja:C.hoja2,1,.95,0,.14); },
  otono(m,r){ m.tubo(0,0,0,.08,.06,.45,C.tronco,5); m.bola(0,.72,0,.36,r()<.5?C.otono:C.otono2,1,1,0,.14); },
  cerezo(m,r){ m.tubo(0,0,0,.09,.06,.5,C.tronco,5,0,.05); m.bola(.02,.78,0,.33,C.cerezo,1,.85,0,.14); m.bola(.24,.66,.1,.2,C.cerezo2,1,.9,0,.1); m.bola(-.2,.68,-.08,.2,C.cerezo2,1,.9,0,.1); },
  naranjo(m,r){ m.tubo(0,0,0,.08,.06,.38,C.tronco,5); m.bola(0,.64,0,.34,C.naranjo,1,.95,0,.1); for(let i=0;i<6;i++){ const a = i*1.05+r(), y = .5+r()*.32; m.bola(Math.cos(a)*.31,y,Math.sin(a)*.31,.06,C.naranja,0); } },
  palmera(m,r){ m.tubo(0,0,0,.075,.06,.45,C.madera,5,0,.05); m.tubo(.05,.45,0,.06,.045,.4,C.madera,5,0,.09); for(let i=0;i<7;i++){ const a = i/7*6.283, c = Math.cos(a), s = Math.sin(a), P = (d,y,w)=>[.14+c*d-s*w, .85+y, s*d+c*w]; m.tri(P(0,.02,0),P(.26,.1,-.09),P(.26,.1,.09),C.palma); m.tri(P(.26,.1,.09),P(.26,.1,-.09),P(.5,-.1,0),C.hoja); m.tri(P(.26,.1,-.09),P(0,.02,0),P(.26,.1,.09),C.palma); m.tri(P(.26,.1,-.09),P(.26,.1,.09),P(.5,-.1,0),C.hoja); } m.bola(.14,.8,0,.05,C.tronco,0); },
  araucaria(m,r){ m.tubo(0,0,0,.07,.05,.85,C.tronco,5); m.tubo(0,.72,0,.42,.1,.12,C.pino,8); m.tubo(0,.9,0,.3,0,.18,C.pino2,8); },
  neon(m,r){ m.tubo(0,0,0,.06,.05,.45,C.negro,5); const c = [C.fram,C.uva,C.turq,C.sol][r()*4|0]; m.bola(0,.7,0,.32,c,1,1,.75,.1); }
};
const CASA = [
  (m,r,t,w)=>{ m.caja(0,0,0,.8,.55,.7,w); m.tejado(0,.55,0,.98,.42,.84,t); m.caja(.22,.72,-.12,.13,.32,.13,C.ladrillo); ventanas(m,.8,.7,.55); },
  (m,r,t,w)=>{ m.caja(0,0,0,.62,.95,.62,w); m.tejado(0,.95,0,.78,.4,.76,t); ventanas(m,.62,.62,.55); m.caja(-.13,.62,.315,.15,.17,.02,C.luz,1); m.caja(.13,.62,.315,.15,.17,.02,C.luz,1); },
  (m,r,t,w)=>{ m.tubo(0,0,0,.34,.31,.8,w,9); m.tubo(0,.78,0,.46,0,.5,t,9); m.caja(0,0,.32,.17,.3,.05,C.madera); m.caja(0,.48,.31,.15,.17,.05,C.luz,1); },
  (m,r,t,w)=>{ m.caja(-.14,0,0,.6,.5,.66,w); m.tejado(-.14,.5,0,.74,.36,.8,t); m.caja(.32,0,.05,.36,.36,.5,C.crema,0,t); m.caja(-.14,0,.335,.15,.28,.02,C.madera); m.caja(-.31,.2,.335,.12,.14,.02,C.luz,1); m.caja(.32,.13,.305,.17,.13,.02,C.luz,1); }
];
function ventanas(m,w,d,h){ m.caja(0,0,d/2,.17,.3,.03,C.madera); m.caja(-w*.3,.2,d/2,.14,.16,.02,C.luz,1); m.caja(w*.3,.2,d/2,.14,.16,.02,C.luz,1); m.caja(w/2,.2,0,.02,.16,.17,C.luz,1); m.caja(-w/2,.2,0,.02,.16,.17,C.luz,1); }
const TEJ = [C.rosa,C.fram,C.uva,C.turq,C.sol,C.cielo], MUR = [C.blanco,C.crema,hex("#ffe3ec"),hex("#e9e4ff"),hex("#e2f6f1")];

/* monumentos de las islas, por país */
const MON = {
  CL(m,r){ const p = C.piedra2; [-.3,.28].forEach((x,i)=>{ const h = i?.85:1.1; m.caja(x,0,0,.34,h*.45,.28,p); m.caja(x,h*.45,.02,.3,h*.55,.3,C.piedra); m.caja(x,h*.6,.2,.09,h*.24,.12,p); m.caja(x,h*.86,.17,.32,h*.08,.08,p); m.caja(x,h*1,0,.24,.13,.24,C.ladrillo); }); },
  IL(m,r){ m.caja(-.1,0,0,.62,.42,.5,C.blanco); m.caja(-.18,.42,0,.4,.32,.42,C.blanco); m.caja(-.1,.17,.255,.5,.08,.02,C.luz,1); m.caja(-.18,.54,.215,.3,.08,.02,C.luz,1); m.tubo(.42,0,.26,.02,.02,.42,C.madera,4); m.tubo(.42,.38,.26,.26,0,.14,C.cielo,8); m.tubo(-.02,0,.42,.02,.02,.38,C.madera,4); m.tubo(-.02,.34,.42,.22,0,.13,C.rosa,8); },
  ES(m,r){ [[-.17,-.13,1.05],[.15,-.13,1.2],[-.17,.15,1.2],[.15,.15,1.02]].forEach(([x,z,h],i)=>{ m.tubo(x,0,z,.12,.075,h*.7,C.arena,7); m.tubo(x,h*.7,z,.075,.02,h*.32,C.madera,7); m.bola(x,h*1.04,z,.05,[C.sol,C.rosa,C.turq,C.fram][i],0); }); m.caja(0,0,0,.5,.45,.42,C.crema); m.caja(0,.1,.22,.12,.2,.02,C.luz,1); },
  FR(m,r){ [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>m.tubo(a*.24,0,b*.24,.06,.045,.42,C.piedra2,4,0,-a*.12,-b*.12)); m.caja(0,.4,0,.36,.05,.36,C.madera); m.tubo(0,.45,0,.15,.06,.5,C.piedra2,4); m.caja(0,.93,0,.16,.04,.16,C.madera); m.tubo(0,.96,0,.05,0,.4,C.piedra2,4); m.bola(0,1.34,0,.035,C.luz,0,1,1); },
  IT(m,r){ for(let i=0;i<5;i++){ m.tubo(i*.045-.08,i*.2,0,.2,.2,.17,C.blanco,10); m.tubo((i*.045)-.045,i*.2+.17,0,.23,.23,.03,C.crema,10); } m.tubo(.16,1,0,.14,.13,.14,C.blanco,9); },
  PT(m,r){ m.caja(0,.1,0,.72,.36,.32,C.sol); m.caja(0,.46,0,.78,.06,.38,C.blanco); m.caja(0,.24,.165,.56,.14,.02,C.luz,1); [-.24,.24].forEach(x=>m.tubo(x,0,.0,.08,.08,.1,C.negro,6)); m.tubo(0,.52,0,.012,.012,.3,C.negro,3); },
  GB(m,r){ m.caja(0,0,0,.26,1,.26,C.arena); m.caja(0,.78,0,.31,.24,.31,C.madera); m.tubo(0,.9,.156,.09,.09,.01,C.luz,8,1); m.piram(0,1.02,0,.31,.36,C.piedra2); m.caja(0,.82,.16,.17,.16,.01,C.luz,1); },
  NL(m,r){ m.tubo(0,0,0,.3,.17,.75,C.ladrillo,8); m.tubo(0,.75,0,.2,0,.22,C.negro,8); m.caja(0,0,.27,.13,.25,.06,C.blanco); m.giro = { y:.72, z:.24, f:g=>{ for(let i=0;i<4;i++){ const a = i*1.5708, c = Math.cos(a), s = Math.sin(a), P = (d,w)=>[c*d-s*w, s*d+c*w, 0]; g.quad(P(.04,-.01),P(.5,-.01),P(.5,.13),P(.04,.13),C.blanco); g.quad(P(.04,.13),P(.5,.13),P(.5,-.01),P(.04,-.01),C.blanco); } }, vel:.7 }; },
  EG(m,r){ m.piram(-.12,0,-.05,.85,.72,C.arena); m.piram(.36,0,.26,.42,.36,C.sol); },
  GR(m,r){ m.caja(0,0,0,.9,.08,.6,C.blanco); for(let i=0;i<4;i++) [-.22,.22].forEach(z=>m.tubo(-.34+i*.226,.08,z,.05,.045,.44,C.blanco,6)); m.caja(0,.52,0,.88,.06,.58,C.crema); m.tejado(0,.58,0,.88,.2,.58,C.blanco); },
  JP(m,r){ [-.28,.28].forEach(x=>m.tubo(x,0,0,.055,.05,.8,C.ladrillo,7)); m.caja(0,.6,0,.68,.07,.07,C.ladrillo); m.caja(0,.8,0,.95,.09,.12,C.negro); ARBOL.cerezo.call(null,desplaza(m,.5,-.25,.55),r); },
  US(m,r){ [[-.26,0,1],[0,-.12,1.35],[.24,.06,.85]].forEach(([x,z,h],i)=>{ m.caja(x,0,z,.22,h,.22,[C.cielo,C.uva,C.piedra][i]); for(let k=0;k<4;k++) m.caja(x,.14+k*h*.2,z+.112,.15,.05,.01,C.luz,1); }); m.tubo(0,1.35,-.12,.03,0,.24,C.piedra,4); },
  MX(m,r){ for(let i=0;i<5;i++) m.caja(0,i*.13,0,.95-i*.17,.13,.95-i*.17,i%2?C.arena:C.crema); m.caja(0,.65,0,.2,.17,.2,C.ladrillo); m.caja(0,0,.44,.18,.3,.12,C.madera); },
  MA(m,r){ m.caja(0,0,0,.8,.5,.4,C.ladrillo); m.caja(0,0,.205,.22,.34,.01,C.luz,1); [-.36,.36].forEach(x=>m.caja(x,0,0,.2,.72,.44,C.madera)); m.bola(0,.5,0,.2,C.turq,1); },
  CH(m,r){ m.caja(0,0,0,.72,.42,.6,C.madera); m.tejado(0,.42,0,1,.42,.84,C.hielo); ventanas(m,.72,.6,.4); ARBOL.pino(desplaza(m,.55,-.2,.7),r); },
  AR(m,r){ m.caja(0,0,0,.42,.1,.42,C.piedra); m.tubo(0,.1,0,.12,.07,1,C.blanco,4); m.tubo(0,1.1,0,.07,0,.14,C.blanco,4); },
  PE(m,r){ for(let i=0;i<4;i++) m.caja(-.1+i*.05,i*.13,-.05*i,.95-i*.2,.13,.8-i*.18,i%2?C.piedra:C.hoja); m.caja(.05,.52,-.15,.24,.16,.2,C.piedra2); m.tejado(.05,.68,-.15,.28,.13,.24,C.madera); },
  BR(m,r){ m.tubo(0,0,0,.36,.12,.55,C.pino2,8); m.caja(0,.55,0,.1,.36,.09,C.blanco); m.caja(0,.76,0,.56,.07,.07,C.blanco); m.bola(0,.97,0,.06,C.blanco,1); },
  IS(m,r){ m.tubo(0,0,0,.5,.16,.55,C.negro,9); m.tubo(0,.5,0,.15,.12,.06,C.naranja,9,1); },
  _(m,r){ m.tubo(0,0,0,.2,.13,.85,C.blanco,9); m.tubo(0,.24,0,.185,.165,.15,C.fram,9); m.tubo(0,.55,0,.16,.145,.13,C.fram,9); m.tubo(0,.85,0,.17,.17,.04,C.negro,9); m.tubo(0,.89,0,.1,.1,.14,C.luz,8,1); m.tubo(0,1.03,0,.15,0,.13,C.fram,9); m.caja(.36,0,.12,.3,.24,.28,C.crema); m.tejado(.36,.24,.12,.38,.17,.36,C.turq); }
};
MON.AT = MON.DE = MON.NO = MON.SE = MON.FI = MON.AD = MON.CA = MON.CH; MON.BE = MON.DK = MON.NL; MON.IE = MON.GB; MON.JO = MON.EG; MON.TR = MON.TN = MON.AE = MON.MA; MON.CN = MON.KR = MON.TH = MON.VN = MON.JP; MON.GT = MON.CO = MON.MX; MON.BO = MON.EC = MON.PE; MON.UY = MON.PY = MON.AR; MON.CY = MON.MT = MON.GR;
/* corazón 3D */
function corazon(m,x,y,z,k,col){ const g = ico(2), f = q=>{ const X = q[0], Y = q[1], Z = q[2]; const h = Y*1.0 + Math.abs(X)*.62*Math.sqrt(Math.max(0,1-Math.abs(X)*.72)) ; return [x+X*k*1.02, y+h*k*.92-.08*k, z+Z*k*.62*(.75+.25*Y)]; }; g.fs.forEach(t=>{ const p = t.map(i=>f(g.vs[i])); m.tri(p[0],p[1],p[2],col); }); }
/* para meter un árbol dentro de otro dibujo, más pequeño y movido */
function desplaza(m,x,z,k){ const o = Object.create(m); o.v = (p,n,c,e)=>m.v([p[0]*k+x,p[1]*k,p[2]*k+z],n,c,e); return o; }

/* ---------- sombreadores ---------- */
const LUZ = `uniform vec3 uL,uOjo,uCie; uniform float uNub,uSomK,uNie,uSomT; uniform mat4 uLP; uniform highp sampler2DShadow uSom; uniform vec4 uF[6];
float sombra(vec3 W, vec3 N){ if(uSomK<.01) return 1.; vec3 p = (uLP*vec4(W+N*uSomT*2.5,1.)).xyz*.5+.5; if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.) return 1.; float e = .0009, s = texture(uSom,p+vec3(-e,-e*.4,0.))+texture(uSom,p+vec3(e*.4,-e,0.))+texture(uSom,p+vec3(e,e*.4,0.))+texture(uSom,p+vec3(-e*.4,e,0.)); return mix(1.,s*.25,uSomK); }
vec3 faroles(vec3 W, vec3 N){ vec3 r = vec3(0.); for(int i=0;i<6;i++){ if(uF[i].w<.001) continue; vec3 v = uF[i].xyz-W; float l = length(v), k = max(0.,1.-l/uF[i].w); r += vec3(.62,.38,.17)*k*k*(.35+.65*max(dot(N,v/l),0.)); } return r; }
vec3 luz(vec3 alb, vec3 N, vec3 R, vec3 W){ float s = dot(R,uL), d = max(dot(N,uL),0.), dia = smoothstep(-.28,.32,s);
  vec3 sol = mix(vec3(1.,.50,.36), vec3(1.,.94,.82), smoothstep(-.08,.42,s)); vec3 amb = mix(vec3(.36,.37,.66), vec3(.42,.48,.68), dia); amb *= .80+.20*dot(N,R);
  amb += vec3(.05,.03,.09)*max(dot(N,vec3(-.45,.62,.64)),0.)*(1.-dia)*4.6; float so = d>.001 && dia>.01 ? sombra(W,N) : 1.; return alb*(amb + sol*d*dia*so*mix(.74,.40,uNub) + faroles(W,N)*(1.-dia*.85)); }
vec3 aire(vec3 r, vec3 W){ if(uNie<=0.) return r; float d = distance(W,uOjo); return mix(r,uCie,(1.-exp(-pow(d*uNie,1.7)))*.82); }`;
const CREC = `float elast(float x){ x = clamp(x,0.,1.); return x>=1. ? 1. : 1. - pow(2.,-9.*x)*cos(x*11.); }`;
const SH = {
  tierra:[`in vec3 d; in vec3 c; in vec2 h; uniform mat3 uR; uniform mat4 uP; uniform float uPR,uT; out vec3 vW; out vec3 vR; out vec3 vC; out vec3 vD; out float vH;
    void main(){ float g = smoothstep(0.,1.,clamp((uT-h.y)*1.1+.55,0.,1.)); float a = mix(min(h.x,-.055),h.x,g); vec3 w = uR*(d*(1.+a))*uPR; vW = w; vR = uR*d; vC = c; vD = d; vH = a; gl_Position = uP*vec4(w,1.); }`,
   `in vec3 vW; in vec3 vR; in vec3 vC; in vec3 vD; in float vH; uniform float uNieve; out vec4 o; ${LUZ}
    void main(){ vec3 N = normalize(cross(dFdx(vW),dFdy(vW))); vec3 R = normalize(vR); float pl = dot(N,R); float ma = .5+.5*sin(vD.x*23.+sin(vD.y*19.)*1.7)*sin(vD.z*21.+sin(vD.x*17.)*1.9); vec3 c = vC; c = mix(c, vec3(.94,.97,1.), uNieve*.88*smoothstep(.36,.60,ma)*smoothstep(.80,.95,pl)*smoothstep(.014,.034,vH));
      if(uNie>0.){ float g = fract(sin(dot(floor(vD*420.),vec3(12.9,78.2,37.7)))*43758.5); c *= .955+.09*g; } vec3 r = luz(c,normalize(mix(N,R,.15)),R,vW); float f = pow(1.-max(R.z,0.),3.); if(uNie<=0.) r += vec3(.35,.45,.9)*f*.35*smoothstep(-.3,.3,dot(R,uL)); o = vec4(aire(r,vW),1.); }`],
  mar:[`in vec3 d; in vec2 h; uniform mat3 uR; uniform mat4 uP; uniform float uPR,uT,uS; out vec3 vR; out vec3 vD; out float vH; out vec3 vW;
    void main(){ float g = smoothstep(0.,1.,clamp((uT-h.y)*1.1+.55,0.,1.)); vH = mix(min(h.x,-.055),h.x,g); float o = sin(d.x*9.+d.y*5.+uS*.9)*sin(d.z*8.-d.y*4.-uS*.7)*.003; vD = d; vR = uR*d; vW = vR*(1.+o)*uPR; gl_Position = uP*vec4(vW,1.); }`,
   `in vec3 vR; in vec3 vD; in float vH; in vec3 vW; uniform float uS,uLimpio; uniform mat3 uR; out vec4 o; ${LUZ} vec3 uR3(vec3 v){ return uR*v; }
    void main(){ vec3 R = normalize(vR); vec3 q = vD*17. + vec3(sin(vD.y*9.+uS*.3),sin(vD.z*8.-uS*.25),sin(vD.x*10.+uS*.2))*1.6; float e = sin(q.x+q.y*.7+uS*.8)*.5+sin(q.y*1.7-q.z*1.3-uS*.6)*.3+sin(q.z*2.9+q.x*2.3+uS*.9)*.2;
      vec3 N = normalize(R + vec3(sin(q.y*1.3+uS)*.035, sin(q.z*1.1-uS*.8)*.035, 0.)); float k = smoothstep(-.055,-.004,vH);
      vec3 c = mix(mix(vec3(.22,.36,.52),vec3(.13,.38,.83),uLimpio), mix(vec3(.36,.62,.62),vec3(.25,.83,.86),uLimpio), k*k);
      float esp = smoothstep(.35,.9,sin(vH*420.+uS*1.7+e*1.2))*smoothstep(-.022,-.006,vH) + smoothstep(-.0055,-.002,vH); c = mix(c,vec3(1.),clamp(esp,0.,1.)*.75); c += smoothstep(.35,.95,e)*vec3(.05,.08,.09);
      if(uNie>0.) c *= mix(vec3(.34,.42,.52),vec3(1.),smoothstep(-.25,.3,dot(R,uL))); vec3 r = luz(c,N,R,vW), V = normalize(uOjo-vW); if(uNie>0.){ vec3 on = vec3(sin(q.x*17.+uS*2.1)+sin(q.y*29.-uS*1.7),sin(q.y*19.+uS*1.9)+sin(q.z*31.+uS*2.3),sin(q.z*21.-uS*2.)+sin(q.x*27.+uS*1.5)); N = normalize(R+uR3(on)*.03+(N-R)*.4); } vec3 H = normalize(uL+(uNie>0.?V:vec3(0.,0.,1.))); float s = pow(max(dot(N,H),0.),uNie>0.?420.:60.)*smoothstep(-.1,.3,dot(R,uL)); r += vec3(1.,.93,.8)*s*(uNie>0.?1.8:.65)*(1.-uNub*.7); if(uNie>0.) r = mix(r,uCie,pow(1.-max(dot(N,V),0.),4.)*.55);
      float f = pow(1.-max(R.z,0.),2.6); if(uNie<=0.) r += vec3(.4,.6,1.)*f*.5*smoothstep(-.3,.3,dot(R,uL)); o = vec4(aire(r,vW),1.); }`],
  cosa:[`in vec3 r; in vec3 a; in vec3 n; in vec4 c; in vec2 ob; in float na; uniform mat3 uR; uniform mat4 uP; uniform float uPR,uT,uS,uE,uAng,uLuna; uniform vec3 uPos,uPiv,uEje; out vec3 vN; out vec3 vR; out vec4 vC; out float vA; out vec3 vW; ${CREC}
    vec3 gir(vec3 v){ float k = cos(uAng), s = sin(uAng); return v*k + cross(uEje,v)*s + uEje*dot(uEje,v)*(1.-k); }
    void main(){ float g = elast((uT-na)*1.15); vec3 up = uLuna>.5 ? vec3(0.) : normalize(a); vec3 q = r, nn = n; if(uAng!=0.){ q = gir(r-uPiv)+uPiv; nn = gir(n); }
      float fase = dot(a,vec3(17.,31.,13.)); vec3 p = q*g*uE; float alt = dot(p,up);
      if(ob.y>.5 && ob.y<1.5) p += cross(up,vec3(.3,.8,.5))*sin(uS*1.6+fase)*alt*.07;
      if(ob.y>2.5 && ob.y<3.5) p += up*sin(uS*.8+fase)*.02 + cross(up,vec3(0.,1.,0.))*sin(uS*.35+fase)*.03;
      if(ob.y>3.5 && ob.y<4.5) p += up*sin(uS*1.3+fase)*.004 + cross(up,vec3(.2,1.,.1))*(alt*sin(uS*1.1+fase)*.22 + sin(uS*.16+fase)*.045);
      vec3 w = uR*((a+p)*uPR); vN = uR*nn; vR = uLuna>.5 ? vN : uR*up; vC = c; vA = uLuna>.5 ? 1. : mix(.72,1.,smoothstep(0.,.035,dot(r,up)*uE)); if(g<=.001) w = vec3(9.,9.,-99.); vW = w+uPos; gl_Position = uP*vec4(vW,1.); }`,
   `in vec3 vN; in vec3 vR; in vec4 vC; in float vA; in vec3 vW; uniform float uNieve,uAlfa,uLuna; uniform vec3 uTinte,uJug; out vec4 o; ${LUZ}
    void main(){ if(uNie>0.){ vec3 a = vW-uOjo, b = uJug-uOjo; float l = length(b), t = dot(a,b)/(l*l); if(t<.93){ float q = distance(a,b*clamp(t,0.,1.)); float k = smoothstep(.030,.052,q)*smoothstep(.03,.07,length(a)); if(k<.99 && k<fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))) discard; } } vec3 N = normalize(vN), R = normalize(vR); vec3 b = vC.rgb*uTinte; float up = dot(N,R); if(uLuna<.5) b = mix(b, vec3(.95,.98,1.), uNieve*.62*smoothstep(.66,.92,up)*(1.-vC.a));
      vec3 r = luz(b,N,R,vW)*vA; float no = 1.-smoothstep(-.22,.14,dot(R,uL)); r = mix(r, vC.rgb*1.7, vC.a*no); r = mix(r, vC.rgb*.62, vC.a*(1.-no)*.35); r = aire(r,vW); o = vec4(r*uAlfa,uAlfa); }`],
  cara:[`in vec2 q; uniform mat3 uR; uniform mat4 uP; uniform vec3 uA; uniform vec2 uTam; uniform float uPR,uS,uOnda,uPaso,uAlto,uGira; out vec2 vU; out float vL; ${LUZ}
    void main(){ vec3 b = uR*uA*uPR, ra = normalize(b), up = uOnda>0. ? ra : normalize(mix(ra,vec3(0.,1.,.12),.78)), rg = uOnda>0. ? normalize(cross(up,vec3(0.,0.,1.))) : normalize(cross(up,vec3(0.,0.,1.))); float x = q.x*uTam.x*uGira, y = q.y*uTam.y + uAlto; float on = uOnda*q.x; vec3 p = b + rg*x + up*(y+abs(sin(uPaso))*.012 + on*sin(uS*4.-q.x*6.)*uTam.y*.10) + rg*sin(uPaso)*q.y*.008;
      p += vec3(0.,0.,1.)*on*sin(uS*4.-q.x*6.)*.012; vU = vec2(uOnda>0. ? q.x : q.x+.5, 1.-q.y); if(uOnda<=0. && ra.z>0.) p.z += .055; vL = dot(ra,uL) + uOnda*.18*sin(uS*4.-q.x*6.); gl_Position = uP*vec4(p,1.); }`,
   `in vec2 vU; in float vL; uniform sampler2D uX; uniform float uOnda; out vec4 o; void main(){ vec4 t = texture(uX,vU); if(t.a<.06) discard; float d = smoothstep(-.3,.35,vL); o = vec4(t.rgb*mix(vec3(.56,.56,.82),vec3(1.),d), t.a); }`],
  punto:[`in vec3 p; in vec4 c; in vec2 t; uniform mat3 uR; uniform mat4 uP; uniform float uS,uPx,uModo,uPR,uGan,uT,uSue; uniform vec3 uL; float uGan2(vec3 k){ return dot(k,uL); } out vec4 vC; out float vK;
    void main(){ vec3 w; float s = t.x; float a = 1.; if(uModo<.5){ w = uR*p; a = .6+.4*sin(uS*1.3+t.y*40.); if(w.z>2. && uSue<=0.) a = 0.; }
      else if(uModo<1.5){ float f = fract(t.y+uS*t.x*.1); w = uR*(normalize(p+vec3(sin(uS*.5+t.y*30.),0.,cos(uS*.4+t.y*20.))*.03)*mix(1.34,1.01,f))*uPR; s = 2.6; a = smoothstep(0.,.1,f)*.95; }
      else if(uModo<2.5){ float f = fract(t.y+uS*1.1); w = uR*(p*(mix(1.26,1.0,f)+t.x*.045))*uPR; a = .55*smoothstep(0.,.15,f); s = 1.; }
      else if(uModo<4.){ w = p; } else { vec3 k = uR*normalize(p); a = smoothstep(.16,-.2,uGan2(k))*step(t.y,uS*0.+uT); w = uR*p*uPR + vec3(0.,0.,.02); a *= .82+.18*sin(uS*2.+p.x*90.); } vC = vec4(c.rgb,c.a*a*uGan); vK = uModo; gl_Position = uP*vec4(w,1.); gl_PointSize = s*uPx*(uSue>0. && uModo>.5 ? uSue/max(gl_Position.w,.05) : 1.); }`,
   `in vec4 vC; in float vK; out vec4 o; void main(){ float a = 1.; if(vK<1.7||vK>2.6){ float r = length(gl_PointCoord-.5)*2.; a = smoothstep(1.,.1,r); a *= a; } o = vec4(vC.rgb*vC.a*a, vC.a*a*.0+(vK>.5&&vK<1.5?vC.a*a:0.)); }`],
  fondo:[`in vec2 q; out vec2 v; void main(){ v = q*2.-1.; gl_Position = vec4(v,.9999,1.); }`,
   `in vec2 v; uniform vec2 uC; uniform float uRad,uAsp,uGan; uniform vec3 uL,uAtm; out vec4 o; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
    void main(){ vec2 p = vec2(v.x*uAsp,v.y); vec3 c = mix(vec3(.055,.035,.13),vec3(.13,.07,.27),smoothstep(-1.2,1.,v.y+v.x*.35)); c += vec3(.36,.10,.30)*exp(-dot(p-vec2(.75*uAsp,.7),p-vec2(.75*uAsp,.7))*1.5)*.55; c += vec3(.10,.13,.42)*exp(-dot(p+vec2(.8*uAsp,.55),p+vec2(.8*uAsp,.55))*1.3)*.7;
      vec2 e = p-uC; float r = length(e)/uRad; vec3 n = normalize(vec3(e/max(length(e),.001),.12)); float l = smoothstep(-.55,.7,dot(n,uL)); float g = r<1. ? 1. : exp(-(r-1.)*8.5); float g2 = exp(-max(r-1.,0.)*2.4);
      c += (mix(vec3(.16,.14,.42),uAtm,l)*g*(.28+.62*l) + uAtm*g2*.13*l)*uGan; c += (h(gl_FragCoord.xy)-.5)*.012; o = vec4(c,1.); }`],
  /* piezas sueltas con su propia matriz: personajes, patos, cofres, obras */
  pieza:[`in vec3 p; in vec3 n; in vec4 c; uniform mat4 uM,uP; uniform mat3 uR; uniform float uPR; out vec3 vN; out vec3 vR; out vec4 vC; out vec3 vW;
    void main(){ vec3 q = (uM*vec4(p,1.)).xyz; vN = uR*(mat3(uM)*n); vR = uR*normalize(uM[3].xyz); vC = c; vW = uR*q*uPR; gl_Position = uP*vec4(vW,1.); }`,
   `in vec3 vN; in vec3 vR; in vec4 vC; in vec3 vW; uniform vec4 uTin; uniform float uAlfa; out vec4 o; ${LUZ}
    void main(){ vec3 N = normalize(vN), R = normalize(vR); vec3 b = mix(vC.rgb,uTin.rgb,uTin.a); vec3 r = luz(b,N,R,vW); float no = 1.-smoothstep(-.22,.14,dot(R,uL)); vec3 V = normalize(uOjo-vW); r += b*pow(1.-max(dot(N,V),0.),3.)*.35*(1.-no*.6); r = mix(r, b*mix(1.05,1.8,no), vC.a); r = aire(r,vW); o = vec4(r*uAlfa,uAlfa); }`],
  hierba:[`in vec3 q; in vec4 i; in vec4 k; uniform mat3 uR; uniform mat4 uP; uniform float uPR,uS,uNieve; uniform vec3 uPie,uCen; out vec3 vC; out vec3 vR; out vec3 vW; out float vY;
    void main(){ vec3 up = normalize(i.xyz), a = normalize(cross(vec3(.31,.87,.38),up)), b = cross(up,a); float g = k.a*40.; float c = cos(g), s = sin(g); vec3 l = i.xyz; float dc = distance(l,uCen); float e = i.w*smoothstep(.62,.46,dc); vec3 p = (a*(q.x*c-q.z*s)+b*(q.x*s+q.z*c))*e + up*q.y*e;
      float v = sin(uS*1.7+l.x*23.+l.z*31.)*.22+sin(uS*3.1+l.y*47.)*.08; p += a*v*q.y*q.y*e; vec3 pi = l-uPie; float m = length(pi); p += normalize(pi+vec3(1e-4))*max(0.,1.-m/.03)*q.y*e*1.1 - up*max(0.,1.-m/.025)*q.y*e*.6; vC = mix(k.rgb*(.62+.5*q.y), vec3(.93,.97,1.), uNieve*.55*q.y); vY = q.y; vR = uR*up; vW = uR*(l+p)*uPR; gl_Position = uP*vec4(vW,1.); }`,
   `in vec3 vC; in vec3 vR; in vec3 vW; in float vY; out vec4 o; ${LUZ} void main(){ vec3 R = normalize(vR); o = vec4(aire(luz(vC,R,R,vW),vW),1.); }`],
  cielo:[`in vec2 q; out vec2 v; void main(){ v = q*2.-1.; gl_Position = vec4(v,.9999,1.); }`,
   `in vec2 v; uniform mat3 uCam; uniform vec2 uFov; uniform vec3 uL; uniform float uNub,uS; out vec4 o; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
    void main(){ vec3 d = normalize(uCam*vec3(v*uFov,-1.)); float e = d.y, sl = uL.y, dia = smoothstep(-.22,.28,sl), at = smoothstep(.42,.02,abs(sl)); float s = max(dot(d,uL),0.); float g = smoothstep(-.62,.75,e);
      vec3 noche = mix(vec3(.16,.13,.36),vec3(.035,.03,.10),g), cdia = mix(vec3(.72,.90,1.),vec3(.16,.42,.92),pow(g,.8)); cdia = mix(cdia,vec3(.62,.67,.78),uNub*.65); vec3 c = mix(noche,cdia,dia);
      vec3 tar = mix(vec3(1.,.55,.38),vec3(.42,.25,.62),smoothstep(-.45,.45,e)); c = mix(c,tar,at*(.42+.5*pow(s,2.))*(1.-uNub*.6)); c += vec3(1.,.82,.55)*(pow(s,14.)*.28+smoothstep(.9975,.9988,s)*3.)*(1.-uNub*.75)*smoothstep(-.3,-.05,sl); c += (h(gl_FragCoord.xy)-.5)*.012; o = vec4(c,1.); }`],
  difu:[`in vec2 q; out vec2 v; void main(){ v = q; gl_Position = vec4(q*2.-1.,0.,1.); }`,
   `in vec2 v; uniform sampler2D uX; uniform vec2 uD; uniform float uUm; out vec4 o; vec3 m(vec2 p){ vec3 c = min(texture(uX,p).rgb,vec3(6.)); if(uUm>0.){ float l = max(c.r,max(c.g,c.b)); c *= smoothstep(uUm,uUm+.35,l); } return c; }
    void main(){ if(uUm>0.){ o = vec4((m(v+uD)+m(v-uD)+m(v+uD*vec2(1.,-1.))+m(v+uD*vec2(-1.,1.)))*.25,1.); return; } vec3 c = m(v)*.227; c += (m(v+uD*1.385)+m(v-uD*1.385))*.316; c += (m(v+uD*3.23)+m(v-uD*3.23))*.0703; o = vec4(c,1.); }`],
  final:[`in vec2 q; out vec2 v; void main(){ v = q; gl_Position = vec4(q*2.-1.,0.,1.); }`,
   `in vec2 v; uniform sampler2D uX,uB; uniform float uBri,uVin; out vec4 o; void main(){ vec3 c = texture(uX,v).rgb + texture(uB,v).rgb*uBri; float l = dot(c,vec3(.3,.59,.11)); c = mix(vec3(l),c,1.10); c = mix(c,c*c*(3.-2.*c),.16*step(l,1.)); vec3 k = .78+(1.-exp(-max(c-.78,0.)/.30))*.24; c = mix(c,k,step(vec3(.78),c)); vec2 e = v-.5; c *= 1.-uVin*smoothstep(.25,.85,dot(e,e)*2.); o = vec4(c,1.); }`],
  cinta:[`in vec3 p; in vec4 c; uniform mat3 uR; uniform mat4 uP; uniform float uPR,uS,uAur; out vec4 vC; out float vF; void main(){ vec3 q = p; if(uAur>.5){ float a = atan(p.z,p.x); q.xz *= 1.+.10*sin(a*5.+uS*.5)+.05*sin(a*11.-uS*.8); vF = a; } else vF = 0.; vec3 w = uR*q*uPR; vC = c; gl_Position = uP*vec4(w,1.); }`,
   `in vec4 vC; in float vF; uniform float uS,uAur,uGan; out vec4 o; void main(){ float a = vC.a*uGan; if(uAur>.5) a *= .55+.45*sin(vF*19.+uS*1.2)*sin(vF*7.-uS*.6); o = vec4(vC.rgb*a, uAur>.5 ? 0. : a); }`]
};

/* =================================================================== */
function crear(cv){
  const gl = cv.getContext("webgl2", { antialias:false, alpha:false, powerPreference:"high-performance", preserveDrawingBuffer:false }); if(!gl) return null;
  const prog = {}; let roto = false;
  const HS = { ...SH }; ["tierra","cosa","pieza"].forEach(k=>HS[k+"_s"] = [SH[k][0],"out vec4 o; void main(){ o = vec4(1.); }"]);
  function compilar(){ for(const k in HS){ const p = gl.createProgram(); HS[k].forEach((s,i)=>{ const o = gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n"+s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(k+(i?" frag ":" vert ")+gl.getShaderInfoLog(o)); gl.attachShader(p,o); });
    gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k+" "+gl.getProgramInfoLog(p)); const u = {}, a = {};
    for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){ const x = gl.getActiveUniform(p,i); u[x.name.replace("[0]","")] = gl.getUniformLocation(p,x.name); } for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i<n;i++){ const x = gl.getActiveAttrib(p,i); a[x.name] = gl.getAttribLocation(p,x.name); } prog[k] = { p,u,a }; gl.useProgram(p); [["uX",0],["uSom",1],["uB",2]].forEach(([n,i])=>{ if(u[n]) gl.uniform1i(u[n],i); }); } }
  try{ compilar(); }catch(e){ console.warn("planeta 3D:", e.message); return null; }

  /* buffers: { vao, n, bufs } con atributos {nombre:[datos, tamaño, tipo, normalizado]} */
  function lote(pg, at, idx, modo){ const vao = gl.createVertexArray(), bufs = {}; gl.bindVertexArray(vao); let n = 0;
    for(const k in at){ const [d,t,ty,no] = at[k], b = gl.createBuffer(); bufs[k] = b; gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW); n = d.length/t; const l = prog[pg].a[k]; if(l!==undefined && l>=0){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,t,ty||gl.FLOAT,!!no,0,0); } }
    if(idx){ const b = gl.createBuffer(); bufs._i = b; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW); n = idx.length; } gl.bindVertexArray(null);
    return { vao, n, bufs, idx:idx?(idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT):0, modo:modo??gl.TRIANGLES }; }
  const tirar = l => { if(!l) return; Object.values(l.bufs).forEach(b=>gl.deleteBuffer(b)); gl.deleteVertexArray(l.vao); };
  const pinta = l => { gl.bindVertexArray(l.vao); l.idx ? gl.drawElements(l.modo,l.n,l.idx,0) : gl.drawArrays(l.modo,0,l.n); };
  const U = (k,o)=>{ const g = prog[k]; gl.useProgram(g.p); for(const n in o){ const l = g.u[n]; if(l==null) continue; const v = o[n]; if(typeof v==="number") gl.uniform1f(l,v); else if(v.length===2) gl.uniform2fv(l,v); else if(v.length===3) gl.uniform3fv(l,v); else if(v.length===4) gl.uniform4fv(l,v); else if(v.length===24) gl.uniform4fv(l,v); else if(v.length===9) gl.uniformMatrix3fv(l,false,v); else gl.uniformMatrix4fv(l,false,v); } };
  const deMalla = m => m.cnt ? lote("cosa",{ r:[new Float32Array(m.r),3], a:[new Float32Array(m.a),3], n:[new Float32Array(m.n),3], c:[new Uint8Array(m.c),4,gl.UNSIGNED_BYTE,true], ob:[new Float32Array(m.o),2], na:[new Float32Array(m.cnt),1] }) : null;

  /* mallas de piezas sueltas (sistema local: y = arriba, mira hacia +z) */
  const LOCAL = { x:[1,0,0], y:[0,1,0], z:[0,0,1] };
  function hacerPieza(f, s=1){ const m = new Malla(); m.A = [0,0,0]; m.B = LOCAL; m.s = s; m.anim = 0; m.obj = 0; f(m); return lote("pieza",{ p:[new Float32Array(m.r),3], n:[new Float32Array(m.n),3], c:[new Uint8Array(m.c),4,gl.UNSIGNED_BYTE,true] }); }

  /* ---------- pantalla intermedia: suavizado, sombras y brillo ---------- */
  const F = { w:0, h:0, ok:null, som:null, lado:0 }; let cal = 0;
  function texturaF(w,h,fi,fo,ty){ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,fo,ty,null); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; }
  function tirarF(){ if(!F.fm) return; [F.fm,F.fr,F.f1,F.f2].forEach(x=>gl.deleteFramebuffer(x)); [F.rc,F.rd].forEach(x=>gl.deleteRenderbuffer(x)); [F.tr,F.t1,F.t2].forEach(x=>gl.deleteTexture(x)); F.fm = null; }
  function prepararF(){ if(F.ok===false) return false; if(F.w===W && F.h===H && F.fm) return true; tirarF(); F.w = W; F.h = H; gl.activeTexture(gl.TEXTURE0);
    const hdr = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear");
    for(const alto of hdr?[1,0]:[0]){ const fi = alto?gl.RGBA16F:gl.RGBA8, ty = alto?gl.HALF_FLOAT:gl.UNSIGNED_BYTE, n = Math.min(4,gl.getParameter(gl.MAX_SAMPLES)); F.fm = gl.createFramebuffer(); F.rc = gl.createRenderbuffer(); F.rd = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,F.fm);
      gl.bindRenderbuffer(gl.RENDERBUFFER,F.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,fi,W,H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,F.rc); gl.bindRenderbuffer(gl.RENDERBUFFER,F.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,F.rd); let ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      const marco = t=>{ const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); ok = ok && gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; return f; }; F.bw = Math.max(2,W>>2); F.bh = Math.max(2,H>>2);
      F.tr = texturaF(W,H,fi,gl.RGBA,ty); F.fr = marco(F.tr); F.t1 = texturaF(F.bw,F.bh,fi,gl.RGBA,ty); F.f1 = marco(F.t1); F.t2 = texturaF(F.bw,F.bh,fi,gl.RGBA,ty); F.f2 = marco(F.t2); gl.bindFramebuffer(gl.FRAMEBUFFER,null); if(ok){ F.ok = true; return true; } tirarF(); }
    F.ok = false; return false; }
  function prepararSom(){ const l = cal>1?1024:2048; if(F.som && F.lado===l) return; if(F.som){ gl.deleteTexture(F.som); gl.deleteFramebuffer(F.fs); } F.lado = l; F.som = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,F.som); gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,l,l,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null); [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));
    F.fs = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,F.fs); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,F.som,0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.activeTexture(gl.TEXTURE0); }
  /* brillo y revelado final a la pantalla */
  function revelar(brillo, vin){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F.fm); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.fr); gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.viewport(0,0,F.bw,F.bh);
    const p = (f,t,o)=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.bindTexture(gl.TEXTURE_2D,t); U("difu",o); pinta(G.pantalla); }; p(F.f1,F.tr,{ uD:[1/W,1/H], uUm:1.0 }); for(const k of [1,2.4]){ p(F.f2,F.t1,{ uD:[k/F.bw,0], uUm:0 }); p(F.f1,F.t2,{ uD:[0,k/F.bh], uUm:0 }); }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,F.t1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,F.tr); U("final",{ uBri:brillo, uVin:vin }); pinta(G.pantalla); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,null); gl.enable(gl.DEPTH_TEST); }

  /* ---------- estado ---------- */
  let solidos = [], suelo = null; let M = null, G = {}, objs = [], altura = null, anclas = [], tT = 999, animT = null, dirty = true;
  const cam = { yaw:-Math.atan2(CENTROS[0][0],CENTROS[0][2]), pit:-.2, dist:1, vy:0, vp:0, obj:null, quieta:0, auto:true };
  let R = new Float32Array(9), P = new Float32Array(16), W = 1, H = 1, centro = [0,0], t0 = performance.now(), S = 0, raf = 0, activo = false, ultimo = 0;
  const caras = {}; let banderaTex = null, chispas = [];
  const paseo = { Vale:{ de:0, a:1, k:0, esp:1.5 }, Achi:{ de:0, a:2, k:0, esp:4 } };

  function textura(src){ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; }

  /* ---------- relieve ---------- */
  function hacerAltura(mod){
    const L = mod.nivel, rc = [.30+.045*L, L>=3?.08+.045*L:0, L>=5?.06+.04*L:0];
    const an = anclas.map(a=>({ d:a.d, r:a.r, alto:a.alto||0, i:a.i, c:Math.cos(Math.max(a.r,.2)+.14) }));
    return function(d, info){
      let s = -.3, i = -1, plano = 0, monte = 0;
      for(let k=0;k<3;k++){ if(!rc[k]) continue; const g = Math.acos(lim(dot(CENTROS[k],d),-1,1)), v = rc[k]-g; if(v>s){ s = v; i = -1; } }
      for(const a of an){ const c = a.d[0]*d[0]+a.d[1]*d[1]+a.d[2]*d[2]; if(c<a.c) continue; const g = Math.acos(c>1?1:c), v = a.r-g; if(v>s+.02 || (s<0 && v>s)){ if(s<.03) i = a.i; s = Math.max(s,v); }
        if(a.alto){ const q = suave(.23,0,g); monte = Math.max(monte, a.alto*Math.pow(q,1.5)); } else plano = Math.max(plano, suave(.14,.075,g)); }
      const nz = fbm(d,3.1), nf = ruido(d[0]*9+3,d[1]*9+3,d[2]*9+3); s += (nz*.10+nf*.022)*(1-plano*.8);
      let h = s<0 ? Math.max(-.075, s*.42) : .010*suave(0,.02,s) + .024*suave(.02,.10,s);
      if(s>0){ h += Math.max(0,nz+.1)*.075*suave(.05,.2,s)*(1-plano)*(1-Math.min(1,monte*9)); if(monte) h += monte*(1+nf*.35)*suave(0,.05,s); }
      if(info){ info.i = i; info.s = s; info.monte = monte; info.nz = nz; info.nf = nf; } return h; };
  }
  function hacerTierra(mod){
    const g = ico(6), n = g.vs.length, d = new Float32Array(n*3), c = new Float32Array(n*3), h = new Float32Array(n*2), inf = {};
    const cA = hex("#f6dfa8"), cM = hex("#5b7fae"), v0 = [hex("#8bd66f"),hex("#ffcf8a"),hex("#8fd3b0")], v1 = [hex("#5fbf62"),hex("#f0a56a"),hex("#5fb89a")], roca = hex("#9d8fa6"), nieve = hex("#ffffff");
    G.tbi = new Int32Array(n);
    for(let j=0;j<n;j++){ const p = g.vs[j], a = altura(p,inf); d[j*3]=p[0]; d[j*3+1]=p[1]; d[j*3+2]=p[2]; h[j*2]=a; G.tbi[j]=inf.i;
      const an = CENTROS.map(q=>Math.max(0,dot(q,p))**6), su = an[0]+an[1]+an[2]+.02; let e = [0,0,0]; for(let k=0;k<3;k++) e = mas(e, por(mezcla3(v0[k],v1[k],suave(-.35,.4,inf.nz+inf.nf*.4)), an[k]/su)); if(an[0]+an[1]+an[2]<.12) e = mezcla3(v0[0],e,.3+.7*(an[0]+an[1]+an[2])/.12);
      let col = a<.0 ? mezcla3(cA,cM,suave(0,-.05,a)) : mezcla3(cA,e,suave(.009,.019,a)); if(inf.monte>.02 && a>.03){ col = mezcla3(col,roca,suave(.05,.09,a+inf.nf*.02)); col = mezcla3(col,nieve,suave(.135,.16,a+inf.nf*.025)); }
      c[j*3]=col[0]; c[j*3+1]=col[1]; c[j*3+2]=col[2]; }
    const ix = new Uint16Array(g.fs.length*3); g.fs.forEach((f,j)=>{ ix[j*3]=f[0]; ix[j*3+1]=f[1]; ix[j*3+2]=f[2]; });
    G.hD = h; G.tierra = lote("tierra",{ d:[d,3], c:[c,3], h:[h,2] }, ix); G.mar = lote("mar",{ d:[d,3], h:[h,2] }, ix);
  }

  /* ---------- poblar ---------- */
  function construir(mod){
    const m = new Malla(), giros = []; objs = []; anclas = []; let idx = 0;
    const lista = mod.cosas.map(o=>{ const q = { ...o, i:idx++ }; return q; });
    /* 1º dónde: así la tierra sabe dónde tiene que salir */
    lista.forEach(o=>{ const L = SITIOS, n = o.n||0, g = o.tipo;
      o.d = g==="plaza"?L.plaza : g==="casa"?L.casas[n%L.casas.length] : g==="bosque"?L.bosques[n%L.bosques.length] : g==="isla"?L.islas[n%L.islas.length] : g==="monte"?L.montes[n%L.montes.length] : g==="barco"?mover(L.barcos[n%L.barcos.length],n*2.4,.05) : g==="globo"?mover(L.casas[(n*5)%L.casas.length],n*1.9,.09) : g==="cartel"?mover(L.plaza,2.2+n*.62,.095+.012*(n%2)) : g==="calabozo"?L.calabozo : g==="flores"?mover((n%2?L.casas:L.bosques)[(n>>1)%12],n*2.1,.085) : L.esp[({arbol:0,huerto:1,musica:2,cine:3,noria:4})[g]||0];
      const r = { plaza:.2, casa:.15, bosque:.16, isla:.15, monte:.2, calabozo:.14, arbol:.17, huerto:.16, musica:.15, cine:.16, noria:.18 }[g]; if(r) anclas.push({ d:o.d, r, i:o.i, alto:g==="monte"?.15+.05*((o.var||0)%3)/2:0 }); });
    altura = hacerAltura(mod); solidos = [];
    /* 2º qué */
    const E = 1, pon = (o,d,giro,s,anim,extra=0)=>((o.tipo!=="monte"||anim===1) && s>.04 && solidos.push({ d, r:anim===1&&o.tipo!=="arbol"?s*.17:s*(o.tipo==="cartel"?.35:o.tipo==="arbol"?.28:.56), k:o.k }), m.en(por(d,1+altura(d)-.004+extra), d, giro, s, anim, o.i));
    lista.forEach(o=>{ const r = azar(o.k), d = o.d, g = o.tipo; o.v0 = m.cnt; const giro = r()*6.283;
      if(g==="plaza"){ pon(o,d,0,.1,0); m.tubo(0,-.05,0,.82,.78,.1,C.crema,14); m.tubo(0,.05,0,.5,.46,.09,C.piedra,12); m.tubo(0,.1,0,.4,.4,.05,C.cielo,12); m.tubo(0,.05,0,.035,.03,2.35,C.blanco,6); m.bola(0,2.44,0,.07,C.oro,1,1,.3);
        if(mod.navidad){ const b = mover(d,.6,.075); pon(o,b,0,.115,1); m.tubo(0,0,0,.08,.07,.2,C.tronco,5); [[.42,.52,.16],[.33,.48,.46],[.22,.42,.76]].forEach(([w,h,y],i)=>{ m.tubo(0,y,0,w,0,h,C.pino,9); for(let k=0;k<6;k++){ const a = k*1.047+i*.5; m.bola(Math.cos(a)*w*.88,y+.045,Math.sin(a)*w*.88,.045,[C.sol,C.fram,C.cielo,C.rosa][(k+i)%4],0,1,1); } }); m.bola(0,1.22,0,.08,C.oro,0,1,1); } }
      else if(g==="casa"){ pon(o,d,giro,.085+.012*r(),0); CASA[(o.var??(r()*4|0))%4](m,r,TEJ[r()*6|0],MUR[r()*5|0]); if(r()<.6){ pon(o,mover(d,giro+2,.062),giro,.045,1); ARBOL.redondo(m,r); } }
      else if(g==="bosque"){ const n = o.cuantos||6, t = ARBOL[o.arbol]?o.arbol:"redondo"; for(let i=0;i<n;i++){ const p = mover(d, i*2.4+giro, i?.028+.018*Math.sqrt(i)*1.25:0); if(altura(p)<.012) continue; pon(o,p,r()*6,.075+.035*r(),1); ARBOL[t](m,r); } }
      else if(g==="isla"){ pon(o,d,giro*.15,.115,0); m.giro = null; (o.extra?((mm,rr)=>{ mm.caja(0,0,0,.5,.34,.42,C.blanco); mm.tejado(0,.34,0,.62,.24,.52,TEJ[rr()*6|0]); ventanas(mm,.5,.42,.4); }):(MON[o.pais]||MON._))(m,r);
        if(m.giro){ const q = m.giro, mg = new Malla(); mg.en(m.A,d,giro*.15,.115,0,o.i); mg.giro = null; const desp = Object.create(mg); desp.v = (p,n,c,e)=>mg.v([p[0],p[1]+q.y,p[2]+q.z],n,c,e); q.f(desp); const B = base(d,giro*.15); giros.push({ m:mg, piv:por(mas(por(B.y,q.y),por(B.z,q.z)),.115), eje:B.z, vel:q.vel, i:o.i }); m.giro = null; }
        for(let i=0;i<3;i++){ const p = mover(d,giro+i*2.1,.088); pon(o,p,r()*6,.055+.02*r(),1); ARBOL[["CL","AR"].includes(o.pais)?"araucaria":["CH","AT","NO","SE","FI","CA","IS","DE","GB","IE"].includes(o.pais)?"pino":"palmera"](m,r); } }
      else if(g==="monte"){ const p = mover(d,giro,.13); pon(o,p,0,.055,1); ARBOL.pino(m,r); pon(o,mover(d,giro+.5,.135),0,.045,1); ARBOL.pino(m,r); pon(o,d,0,.07,0,0); m.tubo(0,-.1,0,.02,.02,.75,C.blanco,4); m.tri([0,.62,0],[.36,.5,0],[0,.38,0],C.fram); m.tri([0,.38,0],[.36,.5,0],[0,.62,0],C.fram); }
      else if(g==="flores"){ for(let i=0;i<7;i++){ const p = mover(d,i*2.4+giro,.011*Math.sqrt(i)*1.6); if(altura(p)<.012) continue; pon(o,p,r()*6,.026+.008*r(),1); const c = [C.rosa,C.fram,C.uva,C.sol,C.blanco,C.cielo][r()*6|0]; m.tubo(0,0,0,.05,.04,.7,C.verde,3); for(let k=0;k<5;k++){ const a = k*1.2566; m.bola(Math.cos(a)*.2,.78,Math.sin(a)*.2,.16,c,0,.5); } m.bola(0,.83,0,.13,C.oro,0); } }
      else if(g==="barco"){ m.en(por(d,1.001),d,giro,.075,4,o.i); m.quad([-.5,.24,.2],[.5,.24,.2],[.34,0,.1],[-.34,0,.1],C.ladrillo); m.quad([-.34,0,.1],[.34,0,.1],[.5,.24,.2],[-.5,.24,.2],C.ladrillo); m.quad([.5,.24,-.2],[-.5,.24,-.2],[-.34,0,-.1],[.34,0,-.1],C.ladrillo); m.quad([.34,0,-.1],[-.34,0,-.1],[-.5,.24,-.2],[.5,.24,-.2],C.ladrillo); m.quad([-.5,.22,.2],[.5,.22,.2],[.5,.22,-.2],[-.5,.22,-.2],C.madera); m.quad([.5,.24,.2],[.5,.24,-.2],[.34,0,-.1],[.34,0,.1],C.ladrillo); m.quad([-.5,.24,-.2],[-.5,.24,.2],[-.34,0,.1],[-.34,0,-.1],C.ladrillo); m.tubo(0,.2,0,.025,.02,.95,C.madera,4); const v = TEJ[r()*6|0]; m.tri([.04,.32,0],[.46,.36,0],[.04,1.1,0],v); m.tri([.04,1.1,0],[.46,.36,0],[.04,.32,0],v); m.tri([-.04,.36,0],[-.04,1,0],[-.34,.38,0],C.blanco); m.tri([-.34,.38,0],[-.04,1,0],[-.04,.36,0],C.blanco); }
      else if(g==="globo"){ m.en(por(d,1.2+.035*(o.n%3)),d,giro,.085,3,o.i); const c = [C.fram,C.rosa,C.uva][o.n%3]; corazon(m,0,.62,0,.44,c); m.caja(0,-.12,0,.2,.15,.2,C.madera); [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>m.tubo(a*.08,.03,b*.08,.008,.008,.24,C.madera,3)); }
      else if(g==="cartel"){ pon(o,d,0,.05,0); m.tubo(0,0,0,.05,.05,.6,C.tronco,4); m.caja(0,.5,0,.85,.5,.09,C.madera); m.caja(0,.56,.05,.72,.38,.02,C.crema); [.82,.72,.62].forEach((y,i)=>m.caja(i===2?-.12:0,y,.062,i===2?.3:.54,.04,.01,C.negro)); }
      else if(g==="calabozo"){ pon(o,d,Math.PI/2,.1,0); m.caja(0,0,0,1.05,.08,.95,C.piedra2); [[-.46,-.4],[.46,-.4],[-.46,.4],[.46,.4]].forEach(([x,z])=>m.tubo(x,.08,z,.08,.08,.95,C.piedra,6)); for(let i=-3;i<=3;i++){ m.tubo(i*.115,.08,.4,.022,.022,.95,C.negro,4); m.tubo(i*.115,.08,-.4,.022,.022,.95,C.negro,4); m.tubo(.46,.08,i*.1,.022,.022,.95,C.negro,4); m.tubo(-.46,.08,i*.1,.022,.022,.95,C.negro,4); } m.caja(0,1.03,0,1.1,.1,1,C.piedra2); }
      else if(g==="arbol"){ const s = .16+.10*Math.min(1,(o.fuerza||0)); pon(o,d,giro,s,1); m.tubo(0,0,0,.17,.1,.55,C.tronco,8); m.tubo(0,.4,0,.07,.04,.34,C.tronco,5,0,.24); m.tubo(0,.42,0,.07,.04,.32,C.tronco,5,0,-.22); corazon(m,0,.92,0,.42,C.cerezo); m.bola(.34,.8,.1,.19,C.cerezo2,1,1,0,.1); m.bola(-.34,.8,-.05,.19,C.cerezo2,1,1,0,.1); for(let i=0;i<8;i++){ const a = i*.785; m.bola(Math.cos(a)*.42,.62+.05*Math.sin(i*3),Math.sin(a)*.3,.035,C.luz,0,1,1); } }
      else if(g==="huerto"){ pon(o,d,giro,.1,0); m.caja(-.34,0,-.2,.6,.45,.5,C.ladrillo); m.tejado(-.34,.45,-.2,.72,.32,.62,C.blanco); m.caja(-.34,0,.06,.24,.3,.02,C.blanco); for(let f=0;f<3;f++) for(let i=0;i<5;i++){ const x = .12+f*.24, z = -.4+i*.2; m.bola(x,.05,z,.08,[C.hoja,C.naranja,C.fram][f],0); m.tubo(x,.1,z,.035,0,.12,C.verde,3); } }
      else if(g==="musica"){ pon(o,d,giro,.11,0); m.tubo(0,0,0,.52,.5,.16,C.uva,10); m.tubo(0,.16,0,.06,.05,.2,C.oro,6); for(let i=0;i<9;i++){ const a = i/9*6.283, b = (i+1)/9*6.283, P=(q,k,y)=>[.12+k*.75*y+Math.cos(q)*k*.42*0+Math.cos(q)*k*.0, .4+y*.42+Math.sin(q)*k*.38, Math.cos(q)*k*.38]; const A=P(a,.12,.0),B=P(b,.12,.0),D=P(a,1,.75),Q=P(b,1,.75); m.quad(A,B,Q,D,C.oro,.15); m.quad(D,Q,B,A,C.fram,.1); } }
      else if(g==="cine"){ pon(o,d,Math.PI/2*0,.115,0); m.caja(0,.22,-.2,1.1,.68,.07,C.negro); m.caja(0,.28,-.155,.98,.55,.02,hex("#bfe2ff"),1); [-.42,.42].forEach(x=>m.tubo(x,0,-.2,.04,.04,.26,C.piedra2,4)); [[-.28,C.rosa],[.05,C.turq],[.36,C.sol]].forEach(([x,c])=>{ m.caja(x,.03,.32,.2,.1,.3,c); m.caja(x,.13,.34,.16,.08,.16,C.cielo); }); }
      else if(g==="noria"){ pon(o,d,0,.12,0); [[-.3,.14],[.3,.14],[-.3,-.14],[.3,-.14]].forEach(([x,z])=>m.tubo(x,0,z,.035,.03,.82,C.blanco,4,0,-x,0)); m.caja(0,0,0,.8,.06,.44,C.uva);
        const mg = new Malla(); mg.en(m.A,d,0,.12,0,o.i); const w = Object.create(mg); w.v = (p,n,c,e)=>mg.v([p[0],p[1]+.82,p[2]],n,c,e); for(let i=0;i<10;i++){ const a = i*.6283, b = a+.6283, c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(b), s2 = Math.sin(b); [.08,-.08].forEach(z=>{ w.quad([c*.62,s*.62,z],[c2*.62,s2*.62,z],[c2*.68,s2*.68,z],[c*.68,s*.68,z],C.fram,.5); w.quad([c*.68,s*.68,z],[c2*.68,s2*.68,z],[c2*.62,s2*.62,z],[c*.62,s*.62,z],C.fram,.5); w.quad([-s*.012,c*.012,z],[c*.64-s*.012,s*.64+c*.012,z],[c*.64+s*.012,s*.64-c*.012,z],[s*.012,-c*.012,z],C.blanco); w.quad([s*.012,-c*.012,z],[c*.64+s*.012,s*.64-c*.012,z],[c*.64-s*.012,s*.64+c*.012,z],[-s*.012,c*.012,z],C.blanco); }); w.bola(c*.66,s*.66,0,.095,TEJ[i%6],1,1,.6); }
        giros.push({ m:mg, piv:por(d,.82*.12), eje:base(d,0).z, vel:.28, i:o.i }); }
      o.v1 = m.cnt; objs.push(o); });
    G.vObj = new Float32Array(m.o); G.cosas = deMalla(m); G.giros = giros.map(g=>({ ...g, l:deMalla(g.m), n:g.m.cnt })); G.nVert = m.cnt; hacerTierra(mod);
  }

  /* cielo, nubes, lunas, anillos… */
  function adornos(mod){
    const r = azar(11), n = 260, e = mod.estrellas||0, p = [], c = [], t = [];
    for(let i=0;i<n+Math.min(e,140);i++){ const oro = i>=n, z = r()*2-1, a = r()*6.283, q = Math.sqrt(1-z*z), k = 13; p.push(Math.cos(a)*q*k, z*k, Math.sin(a)*q*k); c.push(...(oro?[255,214,110,255]:[215+r()*40,215+r()*30,255,110+r()*130])); t.push(oro?5.5+r()*2.5:1.6+r()*2.2, r()); }
    G.estrellas = lote("punto",{ p:[new Float32Array(p),3], c:[new Uint8Array(c),4,gl.UNSIGNED_BYTE,true], t:[new Float32Array(t),2] }, null, gl.POINTS);
    const m = new Malla(), nn = mod.clima==="lluvia"?11:mod.clima==="nubes"?8:4, col = mod.clima==="lluvia"?hex("#aab0cc"):C.blanco; for(let i=0;i<nn;i++){ const z = r()*1.5-.75, a = i/nn*6.283+r(), q = Math.sqrt(1-z*z), d = [Math.cos(a)*q,z,Math.sin(a)*q]; m.en(por(d,1.26+.05*r()),d,r()*6,.10+.03*r(),0,0); [[0,0,0,.5],[.46,-.05,.05,.36],[-.46,-.06,0,.38],[.12,.18,.1,.36],[-.18,.08,-.24,.34],[.84,-.12,0,.2]].forEach(([x,y,zz,k])=>m.bola(x,y,zz,k,col,1,.72)); }
    G.nubes = deMalla(m);
    const l = new Malla(); l.A = [0,0,0]; l.B = { x:[1,0,0], y:[0,1,0], z:[0,0,1] }; l.s = 1; l.anim = 0; l.obj = 0; const g = ico(3), rc = azar(9), cr = Array.from({length:9},()=>[norm([rc()-.5,rc()-.5,rc()-.5]),.25+rc()*.25]);
    g.fs.forEach(f=>{ const q = f.map(i=>{ const v = g.vs[i]; let k = 1; cr.forEach(([d,w])=>{ const a = Math.acos(lim(dot(d,v),-1,1)); if(a<w) k -= .07*suave(w,w*.4,a); }); return por(v,k); }); const k = Math.min(...q.map(v=>Math.hypot(...v))); l.tri(q[0],q[1],q[2], k<.965?[.78,.76,.84]:[1,.98,.95]); }); G.luna = deMalla(l);
    /* anillos y aurora */
    const cinta = (f,N)=>{ const pp = [], cc = []; for(let i=0;i<N;i++) f(i/N*6.28318,(i+1)/N*6.28318,(q,k)=>{ pp.push(...q); cc.push(...k); }); return lote("cinta",{ p:[new Float32Array(pp),3], c:[new Uint8Array(cc),4,gl.UNSIGNED_BYTE,true] }); };
    if(mod.anillos) G.anillo = cinta((a,b,v)=>{ [[1.42,1.52,[255,190,205,150]],[1.535,1.60,[255,226,170,190]],[1.62,1.76,[190,170,255,140]],[1.78,1.81,[255,255,255,120]]].forEach(([r0,r1,k])=>{ const P=(q,w)=>[Math.cos(q)*w, Math.cos(q)*w*.10-Math.sin(q)*w*.26, Math.sin(q)*w]; [[a,r0],[a,r1],[b,r1],[a,r0],[b,r1],[b,r0]].forEach(([q,w])=>v(P(q,w),k)); }); },120);
    if(mod.aurora) G.aurora = cinta((a,b,v)=>{ [[.42,.93,[90,255,190],1.0],[.34,.97,[170,120,255],1.05]].forEach(([w,y,k])=>{ const L=(q,h)=>[Math.cos(q)*w*(1+h*.4), y+h, Math.sin(q)*w*(1+h*.4)]; [[a,0,170],[b,0,170],[b,.26,0],[a,0,170],[b,.26,0],[a,.26,0]].forEach(([q,h,al])=>v(L(q,h),[...k,al])); }); },90);
    if(mod.clima==="lluvia"||mod.nieve){ const ll = mod.clima==="lluvia" && !mod.nieve, N = ll?420:460, pp=[], cc=[], tt=[]; for(let i=0;i<N;i++){ const z = r()*2-1, a = r()*6.283, q = Math.sqrt(1-z*z), d = [Math.cos(a)*q,z,Math.sin(a)*q], f = r(); if(ll){ pp.push(...d,...d); cc.push(170,205,255,255,170,205,255,40); tt.push(0,f,1,f); } else { pp.push(...d); cc.push(255,255,255,255); tt.push(.5+r()*.5,f); } }
      G.cae = lote("punto",{ p:[new Float32Array(pp),3], c:[new Uint8Array(cc),4,gl.UNSIGNED_BYTE,true], t:[new Float32Array(tt),2] }, null, ll?gl.LINES:gl.POINTS); G.caeM = ll?2:1; }
    { const pp=[],cc=[],tt=[]; objs.forEach(o=>{ const n = o.tipo==="casa"?2:["isla","noria","cine","plaza","arbol","huerto","musica"].includes(o.tipo)?3:o.tipo==="barco"?1:0; for(let i=0;i<n;i++){ const d = mover(o.d,i*2.3+(o.n||0),o.tipo==="barco"?.0:.045), k = o.tipo==="barco"?1.05:1+altura(d)+.028; pp.push(d[0]*k,d[1]*k,d[2]*k); cc.push(...(i%3===2&&o.tipo!=="casa"?[255,140,190,190]:[255,196,96,200])); tt.push(o.tipo==="casa"?15+(o.n%3)*3:18,0); } }); G.luces = pp.length?lote("punto",{ p:[new Float32Array(pp),3], c:[new Uint8Array(cc),4,gl.UNSIGNED_BYTE,true], t:[new Float32Array(tt),2] }, null, gl.POINTS):null; }
    G.pantalla = lote("fondo",{ q:[new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]),2] });
    G.quad = lote("cara",{ q:[new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),2] });
    const b = []; for(let i=0;i<12;i++){ const a = i/12, z = (i+1)/12; b.push(a,0,z,0,z,1,a,0,z,1,a,1); } G.tela = lote("cara",{ q:[new Float32Array(b),2] });
    G.chis = lote("punto",{ p:[new Float32Array(3*400),3], c:[new Uint8Array(4*400),4,gl.UNSIGNED_BYTE,true], t:[new Float32Array(2*400),2] }, null, gl.POINTS);
  }
  function limpiar(){ ["tierra","mar","cosas","estrellas","nubes","luna","anillo","aurora","cae","luces","pantalla","quad","tela","chis","hier"].forEach(k=>{ tirar(G[k]); G[k] = null; }); (G.giros||[]).forEach(g=>tirar(g.l)); G.giros = []; }

  /* nacimientos: qué brota cuándo (0 = ya estaba) */
  function nacer(f){ const b = new Float32Array(G.nVert), O = G.vObj; const w = new Float32Array(objs.length); objs.forEach(o=>w[o.i] = f(o)); for(let i=0;i<G.nVert;i++) b[i] = w[O[i*2]];
    if(G.cosas){ gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER,G.cosas.bufs.na); gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW); }
    G.giros.forEach(g=>{ const v = new Float32Array(g.n).fill(w[g.i]); gl.bindBuffer(gl.ARRAY_BUFFER,g.l.bufs.na); gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW); });
    const h = G.hD; for(let j=0;j<G.tbi.length;j++) h[j*2+1] = G.tbi[j]<0 ? -9 : w[G.tbi[j]]-.35; [G.tierra,G.mar].forEach(l=>{ gl.bindBuffer(gl.ARRAY_BUFFER,l.bufs.h); gl.bufferData(gl.ARRAY_BUFFER,h,gl.STATIC_DRAW); }); G.w = w; }

  /* ---------- API ---------- */
  function poner(mod){ M = mod; if(roto) return; limpiar(); construir(mod); adornos(mod); nacer(()=>-9); tT = 999; animT = null; if(mod.caras) Object.entries(mod.caras).forEach(([q,im])=>{ if(im && caras[q]?.src!==im) caras[q] = { src:im, t:textura(im) }; }); if(mod.bandera && banderaTex?.src!==mod.bandera){ if(banderaTex) gl.deleteTexture(banderaTex.t); banderaTex = { src:mod.bandera, t:textura(mod.bandera) }; } dirty = true; }
  function crecer(claves, paso, fin){ const orden = objs.filter(o=>claves.includes(o.k)); if(!orden.length){ fin&&fin(); return; } const pos = new Map(orden.map((o,i)=>[o.k,i+1])); nacer(o=>pos.has(o.k)?pos.get(o.k):-9); tT = 0; arranca(orden, orden.length<4?2.6:orden.length<9?1.7:Math.max(.35,14/orden.length), paso, fin, .35); }
  function pelicula(paso, fin){ const orden = objs.filter(o=>o.k!=="plaza").sort((a,b)=>(a.f||"").localeCompare(b.f||"") || a.i-b.i), pos = new Map(orden.map((o,i)=>[o.k,i+2])); nacer(o=>o.k==="plaza"?1:pos.get(o.k)); tT = 0; arranca(orden, lim(26/Math.max(orden.length,1),.22,1.6), paso, fin, 1.2, true); }
  function arranca(orden, seg, paso, fin, espera, peli){ animT = { orden, seg, paso, fin, t:-espera, peli, ult:-1 }; cam.auto = false; cam.vy = cam.vp = 0; }
  function parar(){ if(animT){ const f = animT.fin; animT = null; tT = 999; cam.auto = true; cam.obj = null; f && f(); api.alAcabar && api.alAcabar(); } }
  function mirar(d, dist, caida=.62){ let y = -Math.atan2(d[0],d[2]); while(y-cam.yaw>Math.PI) y -= 6.28318; while(y-cam.yaw<-Math.PI) y += 6.28318; cam.obj = { yaw:y, pit:lim(Math.asin(d[1])-caida,-1.25,1.25), dist:dist||cam.dist }; cam.vy = cam.vp = 0; cam.quieta = S+6; }
  const PRt = ()=>M ? .80+.02*M.nivel : 1;
  let pr = 0;
  let fijo = null; function tam(){ if(fijo){ [W,H] = fijo; if(cv.width!==W||cv.height!==H){ cv.width = W; cv.height = H; } return; } const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio||1, [2,1.5,1.1][cal]), w = Math.max(2,Math.round((r.width||cv.clientWidth||360)*d)), h = Math.max(2,Math.round((r.height||cv.clientHeight||360)*d)); if(cv.width!==w||cv.height!==h){ cv.width = w; cv.height = h; } W = w; H = h; }

  /* si el móvil sufre, menos píxeles antes que tirones */
  let mm = 0, mn = 0; function medir(dt){ if(dt>=.1) return; mm += dt; if(++mn<50) return; const m = mm/mn; mm = mn = 0; if(m>.030 && cal<2) cal++; }
  function cuadro(ahora){
    const dt = Math.min(.1,(ahora-ultimo)/1000||.016); ultimo = ahora; S = (ahora-t0)/1000; medir(dt); paso(dt); dibujar();
  }
  function paso(dt){
    if(suelo && api.alPaso) api.alPaso(dt);
    /* cámara */
    if(animT){ const A = animT; A.t += dt; const i = A.t/A.seg; tT = A.peli ? Math.max(0,(A.t+1.2)/1.2) + Math.max(0,i) : i+.0; if(A.peli && tT>1) tT = 1+Math.max(0,i)+.0;
      const n = Math.floor(A.peli ? tT-1 : tT-.0) ; const k = lim(A.peli?n-1:n-1+0,-1,A.orden.length-1); const sig = lim(k+(A.peli?0:1),0,A.orden.length-1);
      if(!A.peli && A.mira!==sig && tT<A.orden.length+.2){ A.mira = sig; mirar(A.orden[sig].d,.62); }
      if(k!==A.ult && k>=0){ A.ult = k; const o = A.orden[k]; if(A.peli && (A.seg>.55 || k%Math.ceil(1.1/A.seg)===0)) mirar(o.d,.86,.5); A.paso && A.paso(o,k,A.orden.length); }
      if(tT > A.orden.length+(A.peli?1:0)+1.6/A.seg*(A.peli?1:.5)+1){ const f = A.fin; animT = null; tT = 999; cam.auto = true; cam.quieta = S+2; if(A.peli) mirar(SITIOS.plaza,1,.5); f && f(); api.alAcabar && api.alAcabar(); } }
    if(cam.obj){ const k = 1-Math.exp(-dt*(animT&&animT.peli?1.6:3.2)); cam.yaw += (cam.obj.yaw-cam.yaw)*k; cam.pit += (cam.obj.pit-cam.pit)*k; cam.dist += (cam.obj.dist-cam.dist)*k; if(Math.abs(cam.obj.yaw-cam.yaw)+Math.abs(cam.obj.pit-cam.pit)+Math.abs(cam.obj.dist-cam.dist)<.004) cam.obj = null; }
    else { cam.yaw += cam.vy*dt; cam.pit = lim(cam.pit+cam.vp*dt,-1.35,1.35); const f = Math.exp(-dt*2.4); cam.vy *= f; cam.vp *= f; if(cam.auto && S>cam.quieta && Math.abs(cam.vy)<.02) cam.yaw += dt*.09; }
    const obj = PRt()*(animT&&animT.peli ? mezcla(.5,1,lim((tT-1)/Math.max(1,animT.orden.length),0,1)) : 1); pr = pr ? pr+(obj-pr)*(1-Math.exp(-dt*4)) : obj;
    /* paseos */
    if(M) for(const q in paseo){ const w = paseo[q]; if(M.preso===q) continue; const sit = [SITIOS.plaza].concat(SITIOS.casas.slice(0,Math.max(3,Math.min(M.nCasas||0,14)))); const a = sit[w.de%sit.length], b = sit[w.a%sit.length]; if(w.esp>0){ w.esp -= dt; w.anda = 0; } else { w.anda = 1; w.k += dt*.045/Math.max(.05,Math.acos(lim(dot(a,b),-1,1))); if(w.k>=1){ w.k = 0; w.de = w.a; w.a = (Math.random()*sit.length)|0; if(w.a===w.de) w.a = (w.a+1)%sit.length; w.esp = 2+Math.random()*5; } } let d = norm(mas(por(a,1-w.k),por(b,w.k))); const lado = q==="Vale"?.052:-.052; d = norm(mas(d,por(base(d).x,lado))); w.d = d; w.h = altura(d); }
    motas = motas.filter(c=>(c.v-=dt)>0); motas.forEach(c=>{ c.p = mas(c.p,por(c.w,dt)); if(c.g) c.w = mas(c.w,por(norm(c.p),-c.g*dt)); });
    /* chispas */
    chispas = chispas.filter(c=>(c.v-=dt)>0); chispas.forEach(c=>{ c.p[0]+=c.w[0]*dt; c.p[1]+=c.w[1]*dt; c.p[2]+=c.w[2]*dt; c.w[1]-=.55*dt; c.w = por(c.w,Math.exp(-dt*1.4)); });
  }
  const mat = { };
  function dibujar(){
    if(!M || roto || gl.isContextLost()) return; tam(); prepararSom(); const post = prepararF(); if(suelo){ dibujarSuelo(post); return; } const asp = W/H, fov = 32*Math.PI/180, f = 1/Math.tan(fov/2), D0 = 4.55*Math.max(1,.98/asp), D = D0*cam.dist, zn = .3, zf = 40; const sube = M.sube||0;
    P.set([f/asp,0,0,0, 0,f,0,0, 0,0,(zf+zn)/(zn-zf),-1, 0,sube*f*0,2*zf*zn/(zn-zf),0]); P[8] = 0; P[9] = -(M.sube||0); /* centra un poco más arriba */
    P[12] = 0; P[13] = 0; P[14] = (zf+zn)/(zn-zf)*(-D) + 2*zf*zn/(zn-zf); P[15] = D; P[13] = (M.sube||0)*D*1;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cx = Math.cos(cam.pit), sx = Math.sin(cam.pit); R.set([cy, sx*sy, -cx*sy, 0, cx, sx, sy, -sx*cy, cx*cy]);
    const h = M.hora, a = (h-13.2)/24*6.28318; let L = norm([Math.sin(a)*.95-.12, .42, Math.cos(a)*.95]); if(M.forzarNoche) L = norm([-.75,.35,-.55]); if(M.forzarDia) L = norm([.42,.5,.8]);
    const nocheT = suave(.35,-.35,L[2]), nub = M.clima==="lluvia"?1:M.clima==="nubes"?.5:0, com = { uR:R, uP:P, uL:L, uPR:pr, uS:S, uT:tT, uNub:nub, uNieve:M.nieve?1:0, uOjo:[0,0,D], uCie:[0,0,0], uNie:0, uF:SINF, uSue:0 };
    sombras(com,[0,0,0],1.36*pr); const px = W/390; lienzo(post); 
    const rad = f*pr/Math.sqrt(D*D-pr*pr); centro = [0,(M.sube||0)]; gl.depthMask(false); U("fondo",{ uC:centro, uRad:rad, uAsp:asp, uL:L, uAtm:M.atm||[.45,.62,1], uGan:1 }); pinta(G.pantalla);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); const Re = new Float32Array(R); U("punto",{ uR:Re, uP:P, uS:S, uSue:0, uPx:px*.9, uModo:0, uPR:1, uGan:mezcla(.75,1,nocheT) }); pinta(G.estrellas);
    gl.disable(gl.BLEND); gl.depthMask(true);
    U("tierra",com); pinta(G.tierra); U("mar",{ ...com, uLimpio:M.limpio??1 }); pinta(G.mar);
    const co = { ...com, uE:M.escala||1, uAng:0, uLuna:0, uPos:[0,0,0], uPiv:[0,0,0], uEje:[0,1,0], uTinte:[1,1,1], uAlfa:1 }; U("cosa",co); if(G.cosas) pinta(G.cosas);
    G.giros.forEach(g=>{ U("cosa",{ uAng:S*g.vel+.001, uPiv:g.piv, uEje:g.eje }); pinta(g.l); });
    /* nubes: giran a su aire */
    const an = S*.014, cn = Math.cos(an), sn = Math.sin(an), Rn = mul3(R,[cn,0,-sn,0,1,0,sn,0,cn]); U("cosa",{ uAng:0, uR:Rn, uT:999, uE:1, uNieve:0 }); if(G.nubes) pinta(G.nubes);
    /* lunas */
    G.lunasPos = []; (M.lunas||[]).slice(0,8).forEach((l,i)=>{ const r = 1.72+.16*(i%4), v = .11+.02*(i%3), q = S*v+i*2.4, inc = -.35+.23*(i%4), p = [Math.cos(q)*r, Math.sin(q)*r*Math.sin(inc)+.12*(i%3), Math.sin(q)*r*Math.cos(inc)], w = apl(rotY(cam.yaw*.35), por(p,pr)), k = (.085+.018*(i%3)); G.lunasPos.push({ l, w, k }); U("cosa",{ uR:rotY(S*.2+i), uPR:k, uLuna:1, uPos:w, uTinte:[[1,.93,.82],[1,.80,.86],[.84,.82,1],[.80,.95,.95]][i%4], uE:1 }); pinta(G.luna); });
    U("cosa",{ uLuna:0, uPos:[0,0,0], uTinte:[1,1,1], uPR:pr, uR:R });
    /* mascotas y bandera */
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); const cc = { ...com, uAlto:0, uOnda:0, uPaso:0, uGira:1 };
    if(banderaTex && tT>1.5){ const o = SITIOS.plaza, hh = 1+altura(o); gl.bindTexture(gl.TEXTURE_2D,banderaTex.t); U("cara",{ ...cc, uA:por(o,hh), uTam:[.16*(M.escala||1)*pr,.107*(M.escala||1)*pr], uAlto:.128*(M.escala||1)*pr, uOnda:1 }); pinta(G.tela); }
    const esc = (M.nivel<3 ? .145 : .185)*(M.escala||1)*pr; separar(esc/pr); if(tT>1.5) for(const q in paseo){ const c = caras[q]; if(!c) continue; const w = paseo[q]; let d = w.dv||w.d, hh = w.dv?altura(d):w.h, andar = w.anda; if(M.preso===q){ d = SITIOS.calabozo; hh = altura(d)+.006; andar = 0; } if(!d) continue; gl.bindTexture(gl.TEXTURE_2D,c.t); U("cara",{ ...cc, uA:por(d,1+hh-.003), uTam:[esc*.69,esc], uPaso:andar?S*9+(q==="Vale"?1:0):0 }); if(M.preso!==q){ gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0,-95000*suave(-.05,.35,R[2]*d[0]+R[5]*d[1]+R[8]*d[2])); } pinta(G.quad); gl.disable(gl.POLYGON_OFFSET_FILL); }
    /* transparencias */
    gl.depthMask(false); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(G.anillo && tT>1){ const cp = Math.cos(cam.pit*.5), sp = Math.sin(cam.pit*.5); U("cinta",{ ...com, uR:mul3(new Float32Array([1,0,0,0,cp,sp,0,-sp,cp]),rotY(S*.02*0)), uAur:0, uGan:.85 }); pinta(G.anillo); }
    if(G.aurora){ U("cinta",{ ...com, uAur:1, uGan:mezcla(.25,.95,nocheT) }); pinta(G.aurora); }
    if(G.cae){ U("punto",{ ...com, uPx:px, uModo:G.caeM, uGan:G.caeM===2?.8:.9 }); pinta(G.cae); }
    if(G.luces && tT>90){ gl.blendFunc(gl.ONE,gl.ONE); U("punto",{ ...com, uPx:px*(M.escala||1)/Math.max(.45,cam.dist)*.8, uModo:5, uGan:1 }); pinta(G.luces); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); }
    if(chispas.length){ const n = Math.min(400,chispas.length), p = new Float32Array(n*3), c = new Uint8Array(n*4), t = new Float32Array(n*2); for(let i=0;i<n;i++){ const q = chispas[i]; p.set(q.p,i*3); c.set([q.c[0]*255,q.c[1]*255,q.c[2]*255,255*Math.min(1,q.v/q.v0*1.6)],i*4); t[i*2] = q.s; } [["p",p],["c",c],["t",t]].forEach(([k,d])=>{ gl.bindBuffer(gl.ARRAY_BUFFER,G.chis.bufs[k]); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); }); G.chis.n = n; gl.disable(gl.DEPTH_TEST); U("punto",{ ...com, uPx:px, uModo:3, uGan:1 }); pinta(G.chis); gl.enable(gl.DEPTH_TEST); }
    gl.depthMask(true); gl.disable(gl.BLEND); mat.D = D; mat.f = f; mat.asp = asp; mat.rad = rad; if(post) revelar(.85,.28);
  }
  const ESC = 1.0, SINF = new Float32Array(24), LP = new Float32Array(16);
  function lienzo(post){ gl.bindFramebuffer(gl.FRAMEBUFFER,post?F.fm:null); gl.viewport(0,0,W,H); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); }
  /* mapa de sombras: el mundo visto desde el sol */
  function sombras(com, cen, rad, mas_){ const L = com.uL, z = norm(L), x = norm(cruz(Math.abs(z[1])>.95?[1,0,0]:[0,1,0],z)), y = cruz(z,x), k = 1/rad, q = 1/(rad+1.6); LP.set([x[0]*k,y[0]*k,-z[0]*q,0, x[1]*k,y[1]*k,-z[1]*q,0, x[2]*k,y[2]*k,-z[2]*q,0, -dot(x,cen)*k,-dot(y,cen)*k,dot(z,cen)*q,1]);
    com.uLP = LP; com.uSomT = rad*2/F.lado; com.uSomK = .92; gl.bindFramebuffer(gl.FRAMEBUFFER,F.fs); gl.viewport(0,0,F.lado,F.lado); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.2,4);
    const s = { ...com, uP:LP }; U("tierra_s",s); pinta(G.tierra); U("cosa_s",{ ...s, uE:suelo?ESC:M.escala||1, uAng:0, uLuna:0, uPos:[0,0,0], uPiv:[0,0,0], uEje:[0,1,0] }); if(G.cosas) pinta(G.cosas); G.giros.forEach(g=>{ U("cosa_s",{ uAng:S*g.vel+.001, uPiv:g.piv, uEje:g.eje }); pinta(g.l); });
    if(!suelo||suelo.nubes!==0){ const an = S*.014, cn = Math.cos(an), sn = Math.sin(an); if(G.nubes && !suelo){ U("cosa_s",{ uAng:0, uR:mul3(R,[cn,0,-sn,0,1,0,sn,0,cn]), uT:999, uE:1 }); pinta(G.nubes); } }
    U("pieza_s",s); pintarPiezas("pieza_s"); gl.disable(gl.POLYGON_OFFSET_FILL); }
  /* piezas sueltas: quien quiera dibujar algo suyo se apunta en api.piezas = pintar => { pintar(malla, matriz, {tinte, alfa}) } */
  function pintarPiezas(pg){ const f = api.piezas; if(!f) return; const s = pg!=="pieza"; f((l,m,o)=>{ if(s && o && (o.alfa<.99||o.sinSombra)) return; const g = { uM:m }; if(!s){ g.uTin = o&&o.tinte||NAD; g.uAlfa = o&&o.alfa!=null?o.alfa:1; if(g.uAlfa<1){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); } } U(pg,g); pinta(l); if(!s && g.uAlfa<1) gl.disable(gl.BLEND); }, s); }
  const NAD = [0,0,0,0];

  /* ---------- a pie de planeta ----------
     suelo = { d:dónde pisa (dirección), alt:altura de los pies, ade:hacia dónde mira la cámara (tangente), pic, dist, sol:dirección del sol en el planeta, faros:[{p,r}] } */
  let hi = { cen:null, n:0, h:null }; const HN = 64000;
  function hierba(cen){ if(!hi.h || hi.de!==altura){ hi.h = new Float32Array(HN).fill(NaN); hi.de = altura; hi.cen = null; } if(hi.cen && dot(hi.cen,cen)>Math.cos(.09)) return; hi.cen = cen.slice(); const rad = .62, cr = Math.cos(rad), th = Math.asin(lim(cen[1],-1,1)), y0 = Math.sin(Math.max(-1.5708,th-rad)), y1 = Math.sin(Math.min(1.5708,th+rad)), a = Math.max(0,((1-y1)/2*HN)|0), b = Math.min(HN-1,((1-y0)/2*HN)|0), ip = [], ic = [], inf = {}, salto = cal>1?2:1;
    for(let i=a;i<=b;i+=salto){ const y = 1-2*(i+.5)/HN, r = Math.sqrt(1-y*y), g = i*2.39996323, j = RN[i&4095], d = norm([Math.cos(g)*r+j*.006, y+RN[(i*7)&4095]*.006, Math.sin(g)*r+RN[(i*13)&4095]*.006]); if(dot(d,cen)<cr) continue; let h = hi.h[i]; if(h!==h) h = hi.h[i] = altura(d,inf); if(h<.0125 || h>.085) continue; const ma = ruido(d[0]*15,d[1]*15,d[2]*15); if(ma<-.42) continue;
      const rr = (RN[(i*31)&4095]+1)/2, f = rr>.962, k = f?[C.rosa,C.fram,C.sol,C.blanco,C.uva][i%5]:mezcla3(CENTROS[1]&&dot(d,CENTROS[1])>.75?[.93,.62,.36]:dot(d,CENTROS[2])>.75?[.45,.75,.62]:[.42,.77,.36],[.66,.88,.42],rr); ip.push(d[0]*(1+h-.0008),d[1]*(1+h-.0008),d[2]*(1+h-.0008),(f?.0125:.0065+.0065*rr)*(1+ma*.4)); ic.push(k[0]*255,k[1]*255,k[2]*255,rr*255); }
    hi.n = ip.length/4; if(!G.hier){ const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const q = []; for(let k=0;k<3;k++){ const a = k*2.1, c = Math.cos(a), s = Math.sin(a), w = .17; q.push(c*.12-s*w,0,s*.12+c*w, c*.12+s*w,0,s*.12-c*w, c*.42,1,s*.42); } const at = prog.hierba.a, mete = (n,t,ty,no,div,dat)=>{ const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); if(dat) gl.bufferData(gl.ARRAY_BUFFER,dat,gl.STATIC_DRAW); gl.enableVertexAttribArray(at[n]); gl.vertexAttribPointer(at[n],t,ty,no,0,0); gl.vertexAttribDivisor(at[n],div); return b; }; const q0 = mete("q",3,gl.FLOAT,false,0,new Float32Array(q)); G.hier = { vao, n:9, bufs:{ q:q0, i:mete("i",4,gl.FLOAT,false,1), k:mete("k",4,gl.UNSIGNED_BYTE,true,1) } }; gl.bindVertexArray(null); }
    gl.bindBuffer(gl.ARRAY_BUFFER,G.hier.bufs.i); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ip),gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER,G.hier.bufs.k); gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(ic),gl.DYNAMIC_DRAW); }
  function dibujarSuelo(post){ const s = suelo, asp = W/H, fov = (asp<.8?56:46)*Math.PI/180, f = 1/Math.tan(fov/2), zn = .012, zf = 30, up = s.d, ade = norm(mas(s.ade,por(up,-dot(s.ade,up)))), der = cruz(ade,up); s.ade = ade; R.set([der[0],up[0],-ade[0],der[1],up[1],-ade[1],der[2],up[2],-ade[2]]); pr = 1;
    const y0 = 1+s.alt+(s.mirada||.046), cp = Math.cos(s.pic), sp = Math.sin(s.pic); let ojo = [0,y0+s.dist*sp,s.dist*cp]; { const e = norm(ojo), w = inv(e), m = 1+Math.max(0,altura(w))+.014; if(Math.hypot(...ojo)<m) ojo = por(e,m); s.techo = 0; } const mira = [0,y0,0]; const z = norm(mas(ojo,por(mira,-1))), x = norm(cruz([0,1,0],z)), y = cruz(z,x); const A = f/asp, B0 = f, c = (zf+zn)/(zn-zf), e = 2*zf*zn/(zn-zf), tx = -dot(x,ojo), ty = -dot(y,ojo), tz = -dot(z,ojo);
    P.set([A*x[0],B0*y[0],c*z[0],-z[0], A*x[1],B0*y[1],c*z[1],-z[1], A*x[2],B0*y[2],c*z[2],-z[2], A*tx,B0*ty,c*tz+e,-tz]); const L = apl(R,s.sol), sl = L[1], dia = suave(-.22,.28,sl), at = suave(.42,.02,Math.abs(sl)), nub = M.clima==="lluvia"?1:M.clima==="nubes"?.5:0;
    let cie = mezcla3([.13,.11,.30],mezcla3([.66,.85,1],[.62,.67,.78],nub*.65),dia); cie = mezcla3(cie,[.92,.52,.45],at*.42*(1-nub*.6)); const fa = new Float32Array(24); (s.faros||[]).map(q=>{ const w = apl(R,q.p); return [w,q.r,(w[0])**2+(w[1]-y0)**2+w[2]**2]; }).sort((a,b)=>a[2]-b[2]).slice(0,6).forEach(([w,r],i)=>fa.set([w[0],w[1],w[2],r],i*4));
    const com = { uR:R, uP:P, uL:L, uPR:1, uS:S, uT:999, uNub:nub, uNieve:M.nieve?1:0, uOjo:ojo, uCie:cie, uNie:.78, uF:fa, uSue:.42 }; sombras(com,[0,1+s.alt,-.18],.62); lienzo(post); gl.depthMask(false); U("cielo",{ uCam:new Float32Array([...x,...y,...z]), uFov:[asp/f,1/f], uL:L, uNub:nub, uS:S }); pinta(G.pantalla);
    const px = W/390; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); U("punto",{ uR:R, uP:P, uS:S, uPx:px, uModo:0, uPR:1, uGan:1.1*(1-dia)+.05, uSue:1 }); pinta(G.estrellas); gl.disable(gl.BLEND); gl.depthMask(true);
    U("tierra",com); pinta(G.tierra); U("mar",{ ...com, uLimpio:M.limpio??1 }); pinta(G.mar); U("cosa",{ ...com, uE:ESC, uAng:0, uLuna:0, uPos:[0,0,0], uPiv:[0,0,0], uEje:[0,1,0], uTinte:[1,1,1], uAlfa:1, uJug:[0,y0,0] }); if(G.cosas) pinta(G.cosas); G.giros.forEach(g=>{ U("cosa",{ uAng:S*g.vel+.001, uPiv:g.piv, uEje:g.eje }); pinta(g.l); });
    const an = S*.014, cn = Math.cos(an), sn = Math.sin(an); U("cosa",{ uAng:0, uR:mul3(R,[cn,0,-sn,0,1,0,sn,0,cn]), uE:1, uNieve:0 }); if(G.nubes) pinta(G.nubes);
    (M.lunas||[]).slice(0,8).forEach((l,i)=>{ const r = 1.9+.16*(i%4), q = S*(.03+.006*(i%3))+i*2.4, inc = -.35+.23*(i%4), w = apl(R,[Math.cos(q)*r,Math.sin(q)*r*Math.sin(inc)+.12*(i%3),Math.sin(q)*r*Math.cos(inc)]); U("cosa",{ uR:rotY(S*.1+i), uPR:.085+.018*(i%3), uLuna:1, uPos:w, uTinte:[[1,.93,.82],[1,.80,.86],[.84,.82,1],[.80,.95,.95]][i%4], uE:1 }); pinta(G.luna); });
    hierba(up); if(G.hier && hi.n){ U("hierba",{ ...com, uPie:s.pie||por(up,1+s.alt), uCen:por(up,1+s.alt) }); gl.bindVertexArray(G.hier.vao); gl.drawArraysInstanced(gl.TRIANGLES,0,9,hi.n); }
    U("pieza",com); pintarPiezas("pieza"); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0);
    if(banderaTex){ const o = SITIOS.plaza; gl.bindTexture(gl.TEXTURE_2D,banderaTex.t); U("cara",{ ...com, uAlto:1.42*.1*ESC, uOnda:1, uPaso:0, uGira:1, uA:por(o,1+altura(o)), uTam:[.12*ESC,.08*ESC] }); pinta(G.tela); }
    gl.depthMask(false); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); if(G.anillo){ U("cinta",{ ...com, uR:R, uAur:0, uGan:.6 }); pinta(G.anillo); } if(G.aurora){ U("cinta",{ ...com, uAur:1, uGan:mezcla(.05,.9,1-dia) }); pinta(G.aurora); } if(G.cae){ U("punto",{ ...com, uPx:px*1.6, uModo:G.caeM, uGan:.85 }); pinta(G.cae); }
    if(G.luces && dia<.6){ gl.blendFunc(gl.ONE,gl.ONE); U("punto",{ ...com, uPx:px*.9, uModo:5, uGan:.55 }); pinta(G.luces); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); }
    if(motas.length){ const n = Math.min(400,motas.length), p = new Float32Array(n*3), c = new Uint8Array(n*4), t = new Float32Array(n*2); for(let i=0;i<n;i++){ const q = motas[i]; p.set(apl(R,q.p),i*3); c.set([q.c[0]*255,q.c[1]*255,q.c[2]*255,255*Math.min(1,q.v/q.v0*1.6)],i*4); t[i*2] = q.s; } [["p",p],["c",c],["t",t]].forEach(([k,d])=>{ gl.bindBuffer(gl.ARRAY_BUFFER,G.chis.bufs[k]); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); }); G.chis.n = n; U("punto",{ ...com, uPx:px, uModo:3, uGan:1 }); pinta(G.chis); }
    gl.depthMask(true); gl.disable(gl.BLEND); mat.ver = [...P]; if(post) revelar(.7,.2); }
  /* de un punto del planeta a la pantalla: [x, y (0..1), delante, distancia] */
  function aPantalla(p){ const w = apl(R,p), v = mat.ver; if(!v) return [0,0,false,9]; const q = v[3]*w[0]+v[7]*w[1]+v[11]*w[2]+v[15]; return [(v[0]*w[0]+v[4]*w[1]+v[8]*w[2]+v[12])/q*.5+.5, .5-(v[1]*w[0]+v[5]*w[1]+v[9]*w[2]+v[13])/q*.5, q>0, q]; }
  let motas = [];
  /* las dos mascotas nunca se tapan: si se cruzan en pantalla, se apartan un poco hacia los lados */
  const sep = { s:1, k:0, t:0 };
  function separar(alto){
    const [a,b] = Object.values(paseo); if(!a||!b) return;
    a.dv = b.dv = null; if(M.preso || !a.d || !b.d){ sep.k = 0; return; }
    const der = [R[0],R[3],R[6]], arr = [R[1],R[4],R[7]], v = mas(a.d,por(b.d,-1)), dx = dot(der,v), dy = Math.abs(dot(arr,v)), an = alto*.74;
    if(sep.k<.004) sep.s = dx>=0?1:-1;
    const meta = dy<alto*1.05 ? Math.max(0,an-sep.s*dx) : 0, paso = lim(S-sep.t,0,.1); sep.t = S;
    sep.k += (meta-sep.k)*Math.min(1,paso*6); if(sep.k<.001) return;
    const f = q => sep.s*sep.k/2/Math.max(.3,1-dot(der,q)**2); a.dv = norm(mas(a.d,por(der,f(a.d)))); b.dv = norm(mas(b.d,por(der,-f(b.d))));
  }
  const mul3 = (a,b)=>{ const o = new Float32Array(9); for(let c=0;c<3;c++) for(let r=0;r<3;r++) o[c*3+r] = a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]; return o; };
  const rotY = a => new Float32Array([Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)]), apl = (m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2], m[1]*v[0]+m[4]*v[1]+m[7]*v[2], m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
  const inv = v => [R[0]*v[0]+R[1]*v[1]+R[2]*v[2], R[3]*v[0]+R[4]*v[1]+R[5]*v[2], R[6]*v[0]+R[7]*v[1]+R[8]*v[2]];

  /* qué hay donde se toca */
  function tocar(x,y){ const r = cv.getBoundingClientRect(), nx = ((x-r.left)/r.width*2-1), ny = 1-(y-r.top)/r.height*2, sb = (M.sube||0);
    const pantalla = w => { const z = mat.D-w[2]; return [w[0]*mat.f/mat.asp/z, w[1]*mat.f/z+sb]; };
    const cerca = (w,u)=>{ const p = pantalla(w), dx = (p[0]-nx)*mat.asp, dy = p[1]-ny; return Math.hypot(dx,dy)/(mat.f/(mat.D-w[2]))-u; };
    for(const l of G.lunasPos||[]) if(cerca(l.w,l.k+.05)<0 && (l.w[2]>0 || Math.hypot(l.w[0],l.w[1])>pr)) return { tipo:"luna", ...l.l };
    let mejor = null, md = 0; for(const q in paseo){ const w = paseo[q], d = M.preso===q?SITIOS.calabozo:w.dv||w.d; if(!d||!caras[q]) continue; const v = apl(R,por(d,pr*1.1)); if(v[2]<.1) continue; const e = cerca(v,.075*(M.escala||1)); if(e<0 && e<md){ md = e; mejor = { tipo:"mascota", quien:q, preso:M.preso===q }; } } if(mejor) return mejor;
    const ALT = { casa:.05, bosque:.05, isla:.06, monte:.09, globo:.22, noria:.09, arbol:.1, plaza:.1, cartel:.03, cine:.06, musica:.05, calabozo:.06, barco:.04 }, RAD = { casa:.075, bosque:.095, isla:.12, monte:.14, globo:.07, noria:.12, arbol:.13, plaza:.07, cartel:.045, cine:.1, musica:.09, calabozo:.085, barco:.07, flores:.045, huerto:.1 }; md = .02;
    for(const o of objs){ const v = apl(R,por(o.d,pr*(1+(ALT[o.tipo]||.02)))); if(v[2]<pr*.12) continue; const e = cerca(v,(RAD[o.tipo]||.07)*Math.max(1,(M.escala||1)*.9)); if(e<md){ md = e; mejor = o; } }
    return mejor; }
  function fuegos(n=3){ for(let k=0;k<n;k++) setTimeout(()=>{ const a = Math.random()*6.283, c0 = [Math.cos(a)*.9, .55+Math.random()*.6, .5], col = [C.sol,C.rosa,C.uva,C.turq,C.fram][Math.random()*5|0]; for(let i=0;i<70;i++){ const z = Math.random()*2-1, b = Math.random()*6.283, q = Math.sqrt(1-z*z), v = .55+Math.random()*.25, v0 = 1.1+Math.random()*.7; chispas.push({ p:c0.slice(), w:[Math.cos(b)*q*v,z*v,Math.sin(b)*q*v], c:i%5?col:[1,1,1], v:v0, v0, s:5+Math.random()*4 }); } }, k*330); }
  function bucle(t){ if(!activo) return; raf = requestAnimationFrame(bucle); if(!cv.isConnected || document.hidden) return; cuadro(t); }
  cv.addEventListener("webglcontextlost", e=>{ e.preventDefault(); roto = true; });
  cv.addEventListener("webglcontextrestored", ()=>{ roto = false; if(M) M.caras = Object.fromEntries(Object.entries(caras).map(([k,c])=>[k,c.src])); Object.keys(caras).forEach(k=>delete caras[k]); banderaTex = null; G = { giros:[] }; F.fm = null; F.som = null; hi = { cen:null, n:0 }; try{ compilar(); if(M) poner(M); api.alVolver && api.alVolver(); }catch(e){} });
  G.giros = [];
  const api = { cara(q,im){ if(roto) return; if(caras[q]) gl.deleteTexture(caras[q].t); caras[q] = { src:im, t:textura(im) }; }, bandera(im){ if(M) M.bandera = im; if(roto) return; if(banderaTex) gl.deleteTexture(banderaTex.t); banderaTex = im ? { src:im, t:textura(im) } : null; }, poner, crecer, pelicula, parar, mirar, tocar, fuegos, cam, get modelo(){ return M; }, get objs(){ return objs; }, get animando(){ return !!animT; }, sitio:k=>objs.find(o=>o.k===k),
    pieza:hacerPieza, tirar, Malla, altura:(d,i)=>altura(d,i), get solidos(){ return solidos; }, aPantalla, mota:m=>{ m.v0 = m.v; if(motas.length<400) motas.push(m); }, get tiempo(){ return S; }, get suelo(){ return suelo; }, set suelo(x){ suelo = x; if(!x){ pr = 0; hi.cen = null; } }, set calidad(x){ cal = x; }, get calidad(){ return cal; },
    ajustes(o){ Object.assign(M,o); }, encender(){ if(activo) return; activo = true; ultimo = performance.now(); raf = requestAnimationFrame(bucle); }, apagar(){ activo = false; cancelAnimationFrame(raf); },
    /* para la postal y las pruebas: un fotograma ahora mismo */
    foto(dt,tamano){ fijo = tamano||null; if(dt!=null){ S += dt; t0 -= 0; paso(dt); } dibujar(); fijo = null; return cv; }, avanzar(s,n=1){ for(let i=0;i<n;i++){ S += s/n; paso(s/n); } }, chispas:()=>chispas.length }; return api;
}
return { crear, SITIOS, semilla, azar, C, ARBOL, TEJ, mates:{ dot, cruz, norm, por, mas, lim, suave, mezcla, mezcla3, base, mover, hex }, corazon, CAP:{ casas:SITIOS.casas.length, bosques:SITIOS.bosques.length, islas:SITIOS.islas.length, montes:SITIOS.montes.length, barcos:SITIOS.barcos.length } };
})();
