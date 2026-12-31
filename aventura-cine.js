/* =====================================================================
   Vachi · 📖 Aventura a dos finales — 1/5: el motor de cine
   (Achi, 25 dic: "con animación, vivo, como un vídeo incluso, y con varias
   opciones de elegir, no solo al final")
   Convierte un guion escrito en líneas en una película dibujada en directo:
   Vale y Achi de cuerpo entero (la cara sale de avatares.js, así siempre se
   parecen), 16 escenarios con profundidad, hora del día, clima, cámara que
   corta y se acerca, criaturas, objetos, efectos, música y subtítulos.
   No hay archivos de vídeo: pesa poco y funciona sin internet.
   Este archivo solo dibuja. La historia está en aventura-historias.js y las
   pantallas y la sincronización en aventura.js.
   Rendimiento (móviles): fondos dibujados una vez en capas aparte, brillos
   con una textura guardada, nada de shadowBlur ni emojis por fotograma.
   ===================================================================== */
(function(){
"use strict";
const W = 390, L = 920;                       // ancho lógico de pantalla y del mundo (el fondo se repite cada L)
const TAU = Math.PI*2, rad = g=>g*Math.PI/180, cl = (v,a,b)=>v<a?a:v>b?b:v, mez = (a,b,t)=>a+(b-a)*t, sua = t=>{ t=cl(t,0,1); return t*t*(3-2*t); };
const azar = (a,b)=>a+Math.random()*(b-a), de = l=>l[(Math.random()*l.length)|0];
const semilla = n=>()=>{ n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n>>>15, 1|n); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; };
const lienzo = (w,h)=>{ const c = document.createElement("canvas"); c.width = Math.max(1,Math.round(w)); c.height = Math.max(1,Math.round(h)); return c; };
const hex = c=>{ const n = parseInt(c.slice(1),16); return [n>>16&255, n>>8&255, n&255]; };
const col = (a,b,t)=>{ const x = hex(a), y = hex(b); return `rgb(${x.map((v,i)=>Math.round(mez(v,y[i],t))).join(",")})`; };
const P2 = d=>new Path2D(d);

/* ================= Vale y Achi: la cara sale de avatares.js ================= */
const CARA = {
  Vale: { piel:"#d9a27c", pielS:"#c4875f", pelo:"#22150f", ojo:[19,4], boca:29, ceja:-14, cw:3.6, cc:"#22150f", color:"#8f74ff" },
  Achi: { piel:"#f3cdb2", pielS:"#e2b293", pelo:"#5e3a22", ojo:[18,6], boca:31, ceja:-12, cw:4.6, cc:"#3b2418", color:"#ff6aa2" }
};
const K = .6;                                  // tamaño de la cabeza respecto al cuerpo
const cabezas = {};
/* Separa el dibujo de modeloSVG en tres capas: pelo de atrás, cabeza y rasgos (nariz, mofletes, pecas, aro).
   Ojos, cejas y boca se quitan: los dibuja este motor para que parpadeen, miren y hablen. */
function prepararCabeza(q){
  if(cabezas[q]) return cabezas[q];
  const r = cabezas[q] = { atras:null, cara:null, rasgos:null, listo:0 };
  let svg = ""; try{ svg = window.modeloSVG(q, "normal"); }catch(e){}
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, "text/html").querySelector("svg");
  const hijos = doc ? [...doc.children] : [];
  const tr = e=>(e.getAttribute("transform")||"").replace(/\s+/g," ").trim();
  const iT = hijos.findIndex(e=>/^translate\(0 -6\) scale\(\.84\)/.test(tr(e)));
  const iB = hijos.findIndex(e=>/^translate\(0 4\) scale\(\.8/.test(tr(e)));
  const esCeja = e=>e.tagName.toLowerCase()==="path" && ["3.6","4.6"].includes(e.getAttribute("stroke-width")) && /q10/.test(e.getAttribute("d")||"");
  const iC = hijos.findIndex((e,i)=>i>iT && esCeja(e));
  if(iT<0 || iB<0 || iC<0){ r.fallo = 1; }
  const fin = iB<0 ? hijos.length : iB, ini = iT<0 ? 0 : iT;
  const at = hijos.slice(0, ini), ca = hijos.slice(ini+2, iC<0?fin:iC);
  const ra = iC<0 ? [] : hijos.slice(iC, fin).filter(e=>!esCeja(e) && !e.classList.contains("ojo") && e.getAttribute("stroke-width")!=="2.4");
  const im = (l, vb, puntas)=>{ const i = new Image(), w = vb[2]*2.4, h = vb[3]*2.4; i.onload = ()=>{ const c = lienzo(w,h), x = c.getContext("2d"); x.drawImage(i,0,0,w,h); if(puntas) redondea(x,vb); i._c = c; r.listo++; };
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="${w}" height="${h}">${l.map(e=>e.outerHTML).join("")}</svg>`); i._vb = vb; return i; };
  r.atras = im(at, [-112,-96,224,300], q==="Vale"); r.cara = im(ca, [-90,-96,180,200]); r.rasgos = im(ra, [-60,-30,120,90]);
  return r;
}
/* el pelo largo de Vale acaba en ondas (en avatares.js el busto lo corta recto) */
function redondea(x, vb){ x.save(); x.scale(2.4,2.4); x.translate(-vb[0],-vb[1]); x.globalCompositeOperation = "destination-in"; x.beginPath(); x.rect(-112,-96,224,214); for(const [cx,cy,r] of [[-78,112,24],[-50,126,30],[-14,132,30],[22,130,30],[56,124,28],[82,110,22]]){ x.moveTo(cx+r,cy); x.arc(cx,cy,r,0,TAU); } x.fill(); x.restore(); }
const capaCab = (c, i, x=0, y=0)=>{ if(i && i._c) c.drawImage(i._c, i._vb[0]+x, i._vb[1]+y, i._vb[2], i._vb[3]); };

const EMO = {   // ojos · cejas (altura, inclinación) · boca
  normal:["abre",0,0,"sonrisa"], feliz:["ríe",-2,0,"grande"], risa:["ríe",-4,0,"carcajada"], miedo:["grande",-6,-9,"ondula"], sorpresa:["grande",-9,0,"o"], enfado:["abre",4,10,"recta"],
  triste:["caído",0,-10,"triste"], amor:["corazón",-3,0,"grande"], pensar:["lado",-3,4,"lado"], picara:["pícaro",-2,5,"lado"], dolor:["aprieta",3,8,"dientes"], sueno:["cierra",1,-3,"o"], decidida:["abre",2,7,"sonrisa"], asco:["aprieta",2,4,"ondula"]
};
function ojos(c, q, tipo, mx, my, parpa){
  const [ox,oy] = CARA[q].ojo; c.lineCap = "round";
  for(const l of [-1,1]){
    const x = l*ox + mx*5, y = oy + 1 + my*2; c.strokeStyle = "#22150f"; c.fillStyle = "#2b1a12"; c.lineWidth = 3.2;
    if(tipo==="corazón"){ c.fillStyle = "#ff3f7d"; corazon(c, x, y, 11); continue; }
    if(tipo==="ríe" || (tipo==="pícaro" && l===1)){ c.beginPath(); c.moveTo(x-9,y+2); c.quadraticCurveTo(x,y-9,x+9,y+2); c.stroke(); continue; }
    if(tipo==="cierra" || parpa){ c.beginPath(); c.moveTo(x-9,y); c.quadraticCurveTo(x,y+6,x+9,y); c.stroke(); continue; }
    if(tipo==="aprieta"){ c.beginPath(); c.moveTo(x-l*-7,y-5); c.lineTo(x-l*5,y+1); c.lineTo(x+l*7,y+6); c.stroke(); continue; }
    const g = tipo==="grande", rx = g?10:8, ry = g?13:tipo==="caído"?8:10;
    if(g){ c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x,y,rx+2,ry+1,0,0,TAU); c.fill(); c.fillStyle = "#2b1a12"; }
    c.beginPath(); c.ellipse(x+mx*2, y, g?6.5:rx, g?8:ry, 0, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x+2.5+mx*2, y-3.5, g?2.6:3.2, 0, TAU); c.arc(x-2.5+mx*2, y+4, 1.4, 0, TAU); c.fill();
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(x+l*7,y-8); c.lineTo(x+l*11,y-11); c.stroke();
    if(tipo==="caído"){ c.fillStyle = "#8fd3ff"; c.beginPath(); c.ellipse(x+l*4,y+12,2.6,4,0,0,TAU); c.fill(); }
  }
}
function cejas(c, q, alto, incl, mx){ const [ox] = CARA[q].ojo; c.strokeStyle = CARA[q].cc; c.lineWidth = CARA[q].cw; c.lineCap = "round";
  for(const l of [-1,1]){ const x = l*ox+mx*4, y = CARA[q].ceja+alto; c.beginPath(); c.moveTo(x-l*10, y+incl*.55); c.quadraticCurveTo(x, y-5, x+l*10, y-incl*.55); c.stroke(); } }
function boca(c, q, forma, ab, mx){
  c.save(); c.translate(mx*5, CARA[q].boca); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#7a2e2a"; c.lineWidth = 3;
  if(ab>.12 && forma!=="carcajada" && forma!=="ondula"){                      // hablando: la boca sigue la voz
    const h = 3+ab*11, w = 9+ab*4; c.fillStyle = "#7a2232"; c.beginPath(); c.ellipse(0,1,w,h*.75,0,0,TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(0,-h*.42,w*.68,2.2,0,0,TAU); c.fill(); if(ab>.4){ c.fillStyle = "#e8708a"; c.beginPath(); c.ellipse(0,h*.5,w*.55,3,0,0,TAU); c.fill(); }
    c.restore(); return; }
  const linea = d=>c.stroke(P2(d));
  if(forma==="sonrisa") linea("M-11 -2 q11 10 22 0");
  else if(forma==="grande" || forma==="carcajada"){ const h = forma==="carcajada"?22+ab*6:16; c.fillStyle = "#7a2232"; c.fill(P2(`M-17 -4 q17 ${h*1.5} 34 0 q-17 5 -34 0z`)); c.fillStyle = "#fff"; c.fill(P2("M-14 -3 q14 5 28 0 l-1.5 4 q-12.5 3 -25 0z")); }
  else if(forma==="o"){ c.fillStyle = "#7a2232"; c.beginPath(); c.ellipse(0,2,6,8,0,0,TAU); c.fill(); }
  else if(forma==="ondula") linea("M-12 2 q4 -7 8 0 t8 0 t8 0");
  else if(forma==="triste") linea("M-10 4 q10 -9 20 0");
  else if(forma==="recta") linea("M-9 2 q9 -4 18 0");
  else if(forma==="lado") linea("M-7 2 q9 4 15 -5");
  else if(forma==="dientes"){ c.fillStyle = "#fff"; c.beginPath(); c.roundRect ? c.roundRect(-12,-4,24,10,4) : c.rect(-12,-4,24,10); c.fill(); c.lineWidth = 2; c.stroke(); linea("M-12 1 h24 M-4 -4 v10 M4 -4 v10"); }
  c.restore();
}
function corazon(c,x,y,r){ c.beginPath(); c.moveTo(x,y+r*.9); c.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.8,y-r*1.1,x,y-r*.3); c.bezierCurveTo(x+r*.8,y-r*1.1,x+r*1.5,y-r*.1,x,y+r*.9); c.fill(); }

/* ---------- vestuario ---------- */
const TRAJES = {
  montana:   { nom:"montaña",   Vale:{ top:"#d8443c", top2:"#b2332d", pant:"#2f3550", zap:"#6b4326", gorro:"lana", g1:"#7c5cff", g2:"#ffd36b", bufanda:"#ffd36b", mochila:"#355c8a", plumas:1 }, Achi:{ top:"#1f8a80", top2:"#176b63", pant:"#3c3a44", zap:"#7a4b2a", gorro:"lana", g1:"#f0508c", g2:"#fff", bufanda:"#ff8a5c", mochila:"#7a4a2c", plumas:1 } },
  detective: { nom:"detectives", Vale:{ top:"#b98d58", top2:"#96703f", pant:"#33303a", zap:"#2a1d18", gorro:"fedora", g1:"#6d4a2c", g2:"#2a1d18", falda:"#b98d58", cinto:"#6d4a2c" }, Achi:{ top:"#5a6478", top2:"#454e60", pant:"#2b2b36", zap:"#1d1a20", gorro:"fedora", g1:"#39404f", g2:"#f0508c", falda:"#5a6478", cinto:"#2b2b36" } },
  espacio:   { nom:"astronautas", Vale:{ top:"#f2f3fa", top2:"#cfd3e4", pant:"#e6e8f4", zap:"#7c5cff", gorro:"casco", g1:"#7c5cff", cinto:"#7c5cff", mochila:"#b9bfd6", panel:1 }, Achi:{ top:"#f2f3fa", top2:"#cfd3e4", pant:"#e6e8f4", zap:"#f0508c", gorro:"casco", g1:"#f0508c", cinto:"#f0508c", mochila:"#b9bfd6", panel:1 } },
  pirata:    { nom:"piratas", Vale:{ top:"#8e2340", top2:"#6c1930", pant:"#2d2a3a", zap:"#3b2418", gorro:"pirata", g1:"#231a2e", g2:"#ffd36b", falda:"#8e2340", cinto:"#d79a2b" }, Achi:{ top:"#f4ede2", top2:"#d9cfbf", pant:"#7a2f2a", zap:"#3b2418", gorro:"panuelo", g1:"#d8343c", g2:"#fff", cinto:"#2a1d18", rayas:"#2f5fb3" } },
  explorador:{ nom:"exploradoras", Vale:{ top:"#c9ab74", top2:"#a98c58", pant:"#8a6d42", zap:"#4a2f1c", gorro:"safari", g1:"#dcc290", g2:"#8e2340", bufanda:"#d8443c", mochila:"#6b4326", cinto:"#4a2f1c" }, Achi:{ top:"#8b9a5b", top2:"#6f7d45", pant:"#c2a878", zap:"#4a2f1c", gorro:"safari", g1:"#c9b07c", g2:"#176b63", mochila:"#4a5a2c", cinto:"#4a2f1c" } },
  gala:      { nom:"de gala", Vale:{ top:"#5b2a86", top2:"#46206a", pant:"#46206a", zap:"#ffd36b", falda:"#5b2a86", falda2:1, cinto:"#ffd36b", capa:"#2d1450" }, Achi:{ top:"#1d1a28", top2:"#121019", pant:"#1d1a28", zap:"#0c0a10", pajarita:"#f0508c", solapa:1, capa:"#5e1836" } },
  buzo:      { nom:"buceadoras", Vale:{ top:"#24324f", top2:"#182238", pant:"#24324f", zap:"#ffb02e", gorro:"mascara", g1:"#ffb02e", panel2:"#7c5cff", mochila:"#ffd36b", cinto:"#7c5cff" }, Achi:{ top:"#24324f", top2:"#182238", pant:"#24324f", zap:"#ff5f8f", gorro:"mascara", g1:"#ff5f8f", panel2:"#f0508c", mochila:"#ff8a5c", cinto:"#f0508c" } },
  casa:      { nom:"de diario", Vale:{ top:"#2f3033", top2:"#232427", pant:"#41506e", zap:"#f4ede2" }, Achi:{ top:"#26282c", top2:"#1a1b1f", pant:"#54596b", zap:"#f0508c" } }
};
function gorroAtras(c, t){ if(t.gorro==="casco"){ c.fillStyle = t.g1; c.globalAlpha = .9; c.beginPath(); c.ellipse(0,74,50,14,0,0,TAU); c.fill(); c.globalAlpha = 1; } }
function gorro(c, t, reloj){
  const g = t.gorro; if(!g) return;
  if(g==="lana"){ c.fillStyle = t.g1; c.fill(P2("M-58 -30 C-60 -96 60 -96 58 -30 Q0 -48 -58 -30Z")); c.fillStyle = "rgba(0,0,0,.14)"; for(let i=-2;i<=2;i++) c.fill(P2(`M${i*19-3} -${76-Math.abs(i)*9} q3 20 1 38 l4 0 q2 -20 -1 -38z`));
    c.fillStyle = t.g2; c.fill(P2("M-61 -34 Q0 -56 61 -34 L59 -18 Q0 -40 -59 -18Z")); c.beginPath(); c.arc(Math.sin(reloj*5)*1.5,-86,12,0,TAU); c.fill(); c.fillStyle = "rgba(0,0,0,.08)"; c.beginPath(); c.arc(3,-82,8,0,TAU); c.fill(); }
  else if(g==="fedora"){ c.fillStyle = t.g1; c.fill(P2("M-78 -36 Q0 -62 78 -36 Q60 -24 0 -30 Q-60 -24 -78 -36Z")); c.fill(P2("M-44 -42 C-50 -86 -26 -98 -4 -88 C18 -100 48 -88 44 -42 Q0 -54 -44 -42Z")); c.fillStyle = t.g2; c.fill(P2("M-45 -50 Q0 -64 45 -50 L44 -40 Q0 -54 -44 -40Z")); c.fillStyle = "rgba(255,255,255,.1)"; c.fill(P2("M-34 -60 q4 -26 18 -26 q-12 10 -12 24z")); }
  else if(g==="safari"){ c.fillStyle = t.g1; c.fill(P2("M-88 -30 Q0 -66 88 -30 Q70 -18 0 -30 Q-70 -18 -88 -30Z")); c.fill(P2("M-46 -40 C-46 -94 46 -94 46 -40 Q0 -54 -46 -40Z")); c.fillStyle = t.g2; c.fill(P2("M-47 -48 Q0 -64 47 -48 L46 -38 Q0 -54 -46 -38Z")); c.fillStyle = "rgba(0,0,0,.1)"; c.fill(P2("M-88 -30 Q0 -46 88 -30 Q70 -18 0 -30 Q-70 -18 -88 -30Z")); }
  else if(g==="pirata"){ c.fillStyle = t.g1; c.fill(P2("M-84 -34 C-74 -76 -40 -70 0 -98 C40 -70 74 -76 84 -34 C46 -52 -46 -52 -84 -34Z")); c.strokeStyle = t.g2; c.lineWidth = 4; c.stroke(P2("M-82 -36 C-46 -52 46 -52 82 -36")); c.fillStyle = "#fff"; corazon(c,0,-66,10); }
  else if(g==="panuelo"){ c.fillStyle = t.g1; c.fill(P2("M-57 -22 C-60 -90 60 -90 57 -22 Q0 -46 -57 -22Z")); const o = Math.sin(reloj*4)*5; c.fill(P2(`M52 -26 q22 4 30 ${26+o} q-16 -6 -26 -10 q4 12 ${2+o} 24 q-14 -16 -10 -32z`)); c.fillStyle = t.g2; [[-30,-52],[-8,-64],[14,-56],[34,-46],[-14,-44]].forEach(([x,y])=>{ c.beginPath(); c.arc(x,y,3.4,0,TAU); c.fill(); }); }
  else if(g==="mascara"){ c.strokeStyle = "#14161f"; c.lineWidth = 7; c.stroke(P2("M-56 -26 Q0 -48 56 -26")); c.fillStyle = "#8fe0ff"; c.strokeStyle = t.g1; c.lineWidth = 6; const p = P2("M-32 -58 h64 q8 0 8 9 v10 q0 12 -14 12 h-14 q-6 0 -12 -7 q-6 7 -12 7 h-14 q-14 0 -14 -12 v-10 q0 -9 8 -9z"); c.globalAlpha = .85; c.fill(p); c.globalAlpha = 1; c.stroke(p); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 4; c.stroke(P2("M-26 -48 l10 0")); }
  else if(g==="casco"){ const gr = c.createRadialGradient(-26,-30,8,0,4,92); gr.addColorStop(0,"rgba(255,255,255,.34)"); gr.addColorStop(.35,"rgba(190,225,255,.08)"); gr.addColorStop(.85,"rgba(150,190,255,.16)"); gr.addColorStop(1,"rgba(255,255,255,.55)"); c.fillStyle = gr; c.beginPath(); c.arc(0,4,84,0,TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.stroke(); c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(0,4,70,-2.7,-2.1); c.stroke(); }
}

/* ---------- poses: ángulos en grados (0 = hacia abajo, + = hacia delante) ----------
   t torso · hF/hB cadera · kF/kB rodilla · sF/sB hombro · eF/eB codo · y altura · hd cabeza */
const B0 = { t:2, hF:7, hB:-8, kF:4, kB:4, sF:10, eF:16, sB:-10, eB:14, y:0, hd:0, rot:0 };
const seno = (t,v,f=0)=>Math.sin(t*v+f);
const POSES = {
  quieta:  t=>({ sF:10+seno(t,1.7)*3, sB:-10-seno(t,1.7)*3, y:seno(t,1.7)*1.2 }),
  andar:   t=>{ const s = seno(t,7.6); return { t:5, hF:s*27, hB:-s*27, kF:6+Math.max(0,-seno(t,7.6,1.1))*38, kB:6+Math.max(0,seno(t,7.6,1.1))*38, sF:-s*27, eF:22, sB:s*27, eB:22, y:-Math.abs(seno(t,7.6))*3.4, hd:s*1.5 }; },
  correr:  t=>{ const s = seno(t,13); return { t:16, hF:s*46, hB:-s*46, kF:14+Math.max(0,-seno(t,13,1.2))*78, kB:14+Math.max(0,seno(t,13,1.2))*78, sF:-s*52, eF:82, sB:s*52, eB:82, y:-Math.abs(seno(t,13))*8, hd:-6 }; },
  saltar:  t=>{ const k = (t%1.15)/1.15, a = Math.sin(cl(k*1.25,0,1)*Math.PI); return { t:4, hF:26*a, hB:-18*a, kF:20+34*a, kB:20+44*a, sF:30+120*a, eF:18, sB:-20-110*a, eB:18, y:-a*62+(1-a)*3 }; },
  senalar: t=>({ sF:88+seno(t,2)*3, eF:2, sB:-14, eB:34, t:5, hd:-3 }),
  mirar:   t=>({ sF:128, eF:104, sB:-16, eB:46, t:6, hd:seno(t,1.2)*5 }),
  sentada: t=>({ hF:86, hB:78, kF:82, kB:76, sF:34, eF:36, sB:14, eB:44, y:31+seno(t,1.6)*1, t:-3 }),
  celebrar:t=>({ sF:158+seno(t,11)*13, eF:14, sB:-158-seno(t,11,1)*13, eB:14, y:-Math.abs(seno(t,6.5))*22, hF:8+Math.abs(seno(t,6.5))*14, hB:-10, kF:8+Math.abs(seno(t,6.5))*26, kB:14, hd:seno(t,6.5)*6 }),
  miedo:   t=>({ sF:48+seno(t,38)*2, eF:122, sB:36-seno(t,38)*2, eB:128, t:-7, hF:9, hB:-4, kF:12, kB:16, y:4+seno(t,41)*.9, hd:seno(t,36)*1.4 }),
  abrazar: t=>({ sF:80, eF:34+seno(t,2)*3, sB:64, eB:42, t:9, y:seno(t,2)*1.2, hd:7 }),
  trepar:  t=>{ const s = seno(t,4.4); return { t:9, sF:152+s*22, eF:20-s*14, sB:152-s*22, eB:20+s*14, hF:46+s*32, hB:46-s*32, kF:72+s*20, kB:72-s*20, y:-8+s*3, hd:-9 }; },
  caer:    t=>({ rot:-84*sua(t/.32), y:-9*sua(t/.32), sF:112, eF:22, sB:-96, eB:28, hF:22, hB:-6, kF:30, kB:12 }),
  volar:   t=>({ rot:seno(t,.9)*13, y:-62+seno(t,1.3)*12, sF:72+seno(t,1.1)*20, eF:18, sB:-74-seno(t,1.4)*18, eB:20, hF:22+seno(t,1)*14, hB:-22, kF:38, kB:46 }),
  nadar:   t=>{ const s = seno(t,4.2); return { rot:70, y:-86+seno(t,1.6)*8, sF:128+s*46, eF:16, sB:128-s*46, eB:16, hF:s*17, hB:-s*17, kF:12, kB:12, hd:-36 }; },
  remar:   t=>{ const s = seno(t,2.7); return { hF:84, hB:78, kF:66, kB:62, y:27, t:9+s*15, sF:62+s*26, eF:44-s*36, sB:62+s*26, eB:46-s*36 }; },
  dormir:  t=>({ rot:-88, y:-10+seno(t,1.4)*1, sF:42, eF:96, sB:22, eB:104, hF:32, hB:24, kF:46, kB:42 }),
  empujar: t=>({ t:24+seno(t,6)*3, sF:82, eF:10, sB:80, eB:10, hF:34, hB:-32, kF:32, kB:8, y:5, hd:5 }),
  tirar:   t=>({ t:-20+seno(t,5)*6, sF:76, eF:24+seno(t,5)*22, sB:72, eB:30+seno(t,5)*22, hF:32, hB:-14, kF:14, kB:34, y:6 }),
  agachada:t=>({ t:26, hF:72, hB:24, kF:100, kB:92, sF:56, eF:24, sB:22, eB:34, y:27+seno(t,1.6), hd:-9 }),
  saludar: t=>({ sF:150+seno(t,10)*17, eF:16, sB:-10, eB:14, hd:4 }),
  pensar:  t=>({ sF:38, eF:122, sB:28, eB:78, hd:7+seno(t,1.1)*3 }),
  bailar:  t=>({ sF:122+seno(t,5.6)*46, eF:38, sB:-112-seno(t,5.6)*42, eB:38, y:-Math.abs(seno(t,5.6))*9, t:seno(t,2.8)*11, hF:14+seno(t,5.6)*19, hB:-14+seno(t,5.6)*19, kF:20, kB:20, hd:seno(t,2.8)*9 }),
  llorar:  t=>({ sF:52, eF:128, sB:44, eB:128, t:13, y:3+seno(t,9)*1.6, hd:13 }),
  reir:    t=>({ sF:46, eF:98, sB:-8, eB:16, t:-6+seno(t,11)*3.4, y:seno(t,11)*2, hd:-7+seno(t,11)*3 }),
  enfado:  t=>({ sF:36, eF:112, sB:38, eB:112, t:-2, hd:seno(t,2)*2 }),
  llevar:  t=>({ sF:62, eF:36, sB:-10, eB:16 }),
  besar:   t=>({ sF:70, eF:42, sB:52, eB:54, t:13, hd:9, y:seno(t,1.6) })
};
const ALIAS_ACC = { corre:"correr", corren:"correr", anda:"andar", camina:"andar", caminar:"andar", caminan:"andar", salta:"saltar", señala:"senalar", senala:"senalar", mira:"mirar", observar:"mirar", observa:"mirar", sienta:"sentada", sentadas:"sentada", sentar:"sentada", sentarse:"sentada", celebra:"celebrar", tiembla:"miedo", temblar:"miedo", abraza:"abrazar", abrazo:"abrazar", trepa:"trepar", escalar:"trepar", escala:"trepar", cae:"caer", tropieza:"caer", vuela:"volar", flotar:"volar", flota:"volar", nada:"nadar", rema:"remar", duerme:"dormir", empuja:"empujar", tira:"tirar", agacha:"agachada", agacharse:"agachada", saluda:"saludar", piensa:"pensar", baila:"bailar", llora:"llorar", rie:"reir", parada:"quieta", quieto:"quieta", lleva:"llevar", besa:"besar", beso:"besar" };
const ALIAS_EMO = { alegre:"feliz", contenta:"feliz", contento:"feliz", asustada:"miedo", asustado:"miedo", sorprendida:"sorpresa", sorprendido:"sorpresa", enfadada:"enfado", enfadado:"enfado", furiosa:"enfado", enamorada:"amor", pensativa:"pensar", seria:"decidida", serio:"decidida", nerviosa:"miedo", susurra:"picara", cansada:"sueno", sueño:"sueno", dormida:"sueno", llorando:"triste", riendo:"risa", divertida:"risa", orgullosa:"decidida", valiente:"decidida", dolorida:"dolor", tierna:"amor", carino:"amor", pillina:"picara", grita:"sorpresa", gritando:"sorpresa", misterioso:"picara", misteriosa:"picara" };

function crearActriz(q){ return { q, x:0, hx:0, dir:1, acc:"quieta", ta:0, pAnt:null, mezT:1, emo:"normal", hab:0, ab:0, parT:azar(1,4), mx:0, my:0, mira:0, obj:null, pelo:0, peloV:0, vis:1, xAnt:0, esc:1 }; }
function poseDe(a, r){ const f = POSES[a.acc] || POSES.quieta, p = { ...B0, ...f(a.ta) };
  if(a.hab>0 && ["quieta","llevar"].includes(a.acc)){ p.sF += 22+seno(r,5.2)*18; p.eF += 26+seno(r,6.8)*16; p.hd += seno(r,4.6)*3; }
  if(a.obj && ["quieta","andar","llevar","sentada"].includes(a.acc)){ p.sF = 58; p.eF = 34+seno(r,2)*3; }
  if(a.pAnt && a.mezT<1){ const k = sua(a.mezT); for(const x in p) p[x] = mez(a.pAnt[x]??p[x], p[x], k); }
  return p; }
function ponerAcc(a, acc, r){ if(!POSES[acc] || a.acc===acc) return; a.pAnt = poseDe(a, r); a.mezT = 0; a.acc = acc; a.ta = 0; }

function miembro(c, x, y, a1, l1, a2, l2, color, w){
  const x1 = x+Math.sin(rad(a1))*l1, y1 = y+Math.cos(rad(a1))*l1, x2 = x1+Math.sin(rad(a2))*l2, y2 = y1+Math.cos(rad(a2))*l2;
  c.strokeStyle = "rgba(20,12,30,.32)"; c.lineWidth = w+2.6; c.beginPath(); c.moveTo(x,y); c.lineTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  c.strokeStyle = color; c.lineWidth = w; c.stroke(); return [x2,y2,x1,y1]; }
/* dibuja a Vale o Achi con los pies en (0,0), ~200 de alto. En dos pasadas (1: sombra, capa y pelo de atrás;
   2: el cuerpo) para que el pelo de una nunca tape la cara de la otra */
function actriz(c, a, traje, reloj, pasada){
  const q = a.q, C = CARA[q], t = (TRAJES[traje]||TRAJES.casa)[q], p = poseDe(a, reloj), cab = prepararCabeza(q), d = a.dir;
  c.save();
  if(pasada===1 && !["volar","nadar"].includes(a.acc)){ c.fillStyle = "rgba(12,8,30,.3)"; c.beginPath(); c.ellipse(0,2,36*(1+p.y/220),6.5,0,0,TAU); c.fill(); }
  c.scale(d*a.esc, a.esc); c.translate(-Math.sin(rad(p.rot))*82, p.y); if(p.rot) c.rotate(rad(p.rot));
  c.lineCap = "round"; c.lineJoin = "round";
  const hip = [0,-58], sh = [Math.sin(rad(p.t))*46, -58-Math.cos(rad(p.t))*46];
  const cabX = sh[0]+Math.sin(rad(p.t))*20, cabY = sh[1]-37;
  const enCab = f=>{ c.save(); c.translate(cabX, cabY+22); c.rotate(rad(p.hd+p.t*.35)); c.translate(0,-22); c.scale(K*d, K); c.translate(0,-10); f(); c.restore(); };
  // capa y pelo de atrás (se mueve con el viento y al correr)
  if(pasada===1){
  if(t.capa){ const o = seno(reloj,3)*5+a.pelo*.8; c.fillStyle = t.capa; c.beginPath(); c.moveTo(sh[0]-14,sh[1]); c.quadraticCurveTo(-34-o,-50,-34-o*1.6,-8); c.lineTo(22-o,-6); c.quadraticCurveTo(24,-50,sh[0]+14,sh[1]); c.fill(); }
  enCab(()=>{ gorroAtras(c,t); c.save(); c.translate(0,-20); c.transform(1,0,-a.pelo*.012*d,1,0,0); c.translate(0,20); capaCab(c,cab.atras); c.restore(); });
  c.restore(); return; }
  if(t.mochila){ c.save(); c.translate((sh[0]+hip[0])/2-13,(sh[1]+hip[1])/2-2); c.rotate(rad(p.t)); c.fillStyle = t.mochila; c.strokeStyle = "rgba(20,12,30,.3)"; c.lineWidth = 1.6; c.beginPath(); rr(c,-13,-24,22,46,9); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); rr(c,-11,0,14,16,5); c.fill(); c.restore(); }
  // detrás: brazo y pierna
  const bB = miembro(c, sh[0]-9, sh[1]+7, p.sB, 23, p.sB+p.eB, 21, t.top2, 13); mano(c,bB,C.pielS);
  const pB = miembro(c, hip[0]-6, hip[1], p.hB, 27, p.hB-p.kB, 26, oscuro(t.pant), 15); bota(c,pB,p.hB-p.kB,oscuro(t.zap));
  const pF = miembro(c, hip[0]+6, hip[1], p.hF, 27, p.hF-p.kF, 26, t.pant, 15); bota(c,pF,p.hF-p.kF,t.zap);
  // torso
  c.save(); c.translate(hip[0],hip[1]); c.rotate(rad(p.t));
  c.fillStyle = C.pielS; c.beginPath(); rr(c,-6,-62,12,20,5); c.fill();
  if(t.falda){ const o = seno(reloj,3.2)*2+a.pelo*.35, lar = t.falda2?46:26; c.fillStyle = t.falda; c.strokeStyle = "rgba(20,12,30,.28)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15,-10); c.quadraticCurveTo(-22-o,8,-25-o*1.5,lar); c.quadraticCurveTo(0,lar+7,24-o,lar); c.quadraticCurveTo(20,8,15,-10); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = t.top; c.strokeStyle = "rgba(20,12,30,.32)"; c.lineWidth = 1.8; const T = P2("M-13 -50 Q-22 -48 -21 -36 L-18 -4 Q-17 6 -6 6 L6 6 Q17 6 18 -4 L21 -36 Q22 -48 13 -50 Q0 -42 -13 -50Z"); c.fill(T); c.stroke(T);
  if(t.plumas){ c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 2; c.stroke(P2("M-19 -33 q19 5 38 0 M-18 -20 q18 5 36 0 M-17 -7 q17 5 34 0 M0 -44 V5")); }
  if(t.rayas){ c.save(); c.clip(T); c.fillStyle = t.rayas; for(let y=-44;y<4;y+=11) c.fillRect(-24,y,48,5); c.restore(); }
  if(t.panel){ c.fillStyle = "#39405c"; c.beginPath(); rr(c,-10,-34,20,13,3); c.fill(); ["#ff5f8f","#ffd36b","#5ad1a0"].forEach((k,i)=>{ c.fillStyle = (reloj*2+i)%3<2?k:"#5b6282"; c.beginPath(); c.arc(-5+i*5,-27.5,1.9,0,TAU); c.fill(); }); }
  if(t.panel2){ c.strokeStyle = t.panel2; c.lineWidth = 4; c.stroke(P2("M-14 -46 L-10 4 M14 -46 L10 4")); }
  if(t.solapa){ c.fillStyle = "#fff"; c.fill(P2("M-8 -48 L0 -16 L8 -48 Q0 -43 -8 -48Z")); }
  if(t.cinto){ c.fillStyle = t.cinto; c.beginPath(); rr(c,-18.5,-7,37,7,2.5); c.fill(); c.fillStyle = "#ffe9a8"; c.beginPath(); rr(c,-4,-8,8,9,2); c.fill(); }
  if(t.bufanda){ c.fillStyle = t.bufanda; c.beginPath(); rr(c,-15,-55,30,11,5.5); c.fill(); const o = seno(reloj,4)*5-a.pelo*.7; c.beginPath(); c.moveTo(-10,-48); c.quadraticCurveTo(-18+o,-36,-22+o*1.5,-22); c.lineTo(-13+o*1.5,-20); c.quadraticCurveTo(-9+o,-34,-2,-47); c.fill(); }
  if(t.pajarita){ c.fillStyle = t.pajarita; c.fill(P2("M0 -47 l-9 -5 v10z M0 -47 l9 -5 v10z")); }
  c.restore();
  // cabeza
  enCab(()=>{
    capaCab(c,cab.cara); const giro = d*(.55+a.mx*.6), em = EMO[a.emo]||EMO.normal;
    capaCab(c,cab.rasgos, giro*7, a.my*2);
    const gx = cl(giro*1.1+a.mx*.5,-1.4,1.4);
    cejas(c,q,em[1]+(a.ab>.5?-1.5:0),em[2],gx); ojos(c,q,em[0],gx,a.my,a.parT<.13); boca(c,q,em[3],a.ab,gx);
    if(a.cara) a.cara(c,gx,a);          // uvas-cine.js: mofletes llenos, gorrito y gafas de 2027
    gorro(c,t,reloj);
    if(a.emo==="miedo"){ c.fillStyle = "#8fd3ff"; const k = (reloj*1.3)%1; c.globalAlpha = 1-k; c.beginPath(); c.ellipse(46,-26+k*26,4,7,0,0,TAU); c.fill(); c.globalAlpha = 1; }
    if(a.emo==="enfado"){ c.strokeStyle = "#ff4f5e"; c.lineWidth = 4; c.stroke(P2("M40 -58 q2 8 -6 10 M46 -58 q-2 8 6 10 M40 -38 q2 -8 -6 -10 M46 -38 q-2 -8 6 -10")); }
  });
  // delante: brazo y lo que lleva en la mano
  const ang = p.sF+p.eF, x2 = sh[0]+9+Math.sin(rad(p.sF))*23+Math.sin(rad(ang))*21, y2 = sh[1]+7+Math.cos(rad(p.sF))*23+Math.cos(rad(ang))*21;
  if(a.obj && OBJ[a.obj]){ c.save(); c.translate(x2+Math.sin(rad(ang))*8, y2+Math.cos(rad(ang))*5); c.scale(d,1); c.scale(.34,.34); OBJ[a.obj](c, reloj, 1); c.restore(); }
  const bF = miembro(c, sh[0]+9, sh[1]+7, p.sF, 23, ang, 21, t.top, 13); mano(c,bF,C.piel);
  c.restore();
}
const oscuros = {}; function oscuro(k){ return oscuros[k] || (oscuros[k] = col(k,"#140c1e",.26)); }
function rr(c,x,y,w,h,r){ r = Math.min(r,w/2,h/2); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function mano(c,[x,y],k){ c.fillStyle = k; c.strokeStyle = "rgba(20,12,30,.3)"; c.lineWidth = 1.3; c.beginPath(); c.arc(x,y,7.2,0,TAU); c.fill(); c.stroke(); }
function bota(c,[x,y],ang,k){ c.save(); c.translate(x,y); c.rotate(-rad(cl(ang,-70,60))*.75); c.fillStyle = k; c.strokeStyle = "rgba(20,12,30,.32)"; c.lineWidth = 1.5; const p = P2("M-7 -8 H7 Q17 -4 17 4 Q17 6 14 6 H-7 Q-9 6 -9 3Z"); c.fill(p); c.stroke(p); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(-8,4,24,2.4); c.restore(); }

/* ================= Objetos ================= (centro 0,0 · unos 100 de ancho) */
const trazo = (c,k,w,d,f)=>{ const p = typeof d==="string"?P2(d):d; if(f){ c.fillStyle = f; c.fill(p); } if(k){ c.strokeStyle = k; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(p); } };
const TIN = "#2a1b33";
const OBJ = {
  mapa:(c,t)=>{ trazo(c,TIN,3,"M-48 -30 L-16 -38 L16 -28 L48 -36 L48 30 L16 38 L-16 28 L-48 36Z","#f3dfb0"); trazo(c,"rgba(120,80,30,.35)",3,"M-16 -38 V28 M16 -28 V38"); trazo(c,"#3f8a5e",5,"M-38 6 q10 -18 18 -6 t14 -4"); c.setLineDash([6,6]); trazo(c,"#d8343c",4,"M-34 22 Q-10 6 4 14 T34 -10"); c.setLineDash([]); trazo(c,"#d8343c",6,"M28 -20 l14 14 M42 -20 l-14 14"); },
  linterna:(c,t)=>{ trazo(c,TIN,3,"M-42 -9 H10 L26 -20 V20 L10 9 H-42 Q-46 0 -42 -9Z","#e23f57"); trazo(c,TIN,3,"M26 -20 h8 v40 h-8z","#ffe9a8"); trazo(c,null,0,"M-20 -12 h14 v5 h-14z","#2a1b33"); },
  llave:c=>{ trazo(c,TIN,3,"M-40 0 a17 17 0 1 1 33 6 H40 v14 h-10 v-8 h-8 v11 h-10 v-11 H-8 A17 17 0 0 1 -40 0Z","#f4c343"); trazo(c,TIN,3,"M-30 0 a7 7 0 1 1 14 0 a7 7 0 1 1 -14 0","#7a5a1a"); trazo(c,"#fff3b8",3,"M-34 -9 q5 -7 12 -7"); },
  brujula:(c,t)=>{ c.beginPath(); c.arc(0,0,42,0,TAU); trazo(c,TIN,3,"M0 -56 a8 8 0 1 1 .1 0","#d79a2b"); c.fillStyle = "#e6b03e"; c.beginPath(); c.arc(0,0,42,0,TAU); c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(0,0,32,0,TAU); c.fill(); c.save(); c.rotate(Math.sin(t*2.3)*.7+Math.sin(t*5)*.18); trazo(c,null,0,"M0 -27 L7 0 H-7Z","#d8343c"); trazo(c,null,0,"M0 27 L7 0 H-7Z","#37415f"); c.restore(); c.fillStyle = TIN; c.beginPath(); c.arc(0,0,4,0,TAU); c.fill(); },
  carta:c=>{ trazo(c,TIN,3,"M-44 -28 H44 V28 H-44Z","#fff6e0"); trazo(c,"#b99a6a",3,"M-44 -28 L0 8 L44 -28 M-44 28 L-12 -2 M44 28 L12 -2"); c.fillStyle = "#d8343c"; corazon(c,0,6,11); },
  cuerda:c=>{ for(const [x,y] of [[-6,-8],[0,0],[6,8]]){ c.beginPath(); c.ellipse(x,y,32,20,-.3,0,TAU); c.strokeStyle = TIN; c.lineWidth = 13; c.stroke(); c.strokeStyle = "#d9b26a"; c.lineWidth = 9; c.stroke(); } trazo(c,"#d9b26a",9,"M30 14 q14 10 10 26"); },
  empanada:(c,t)=>{ trazo(c,TIN,3,"M-46 16 C-44 -34 44 -34 46 16 Q0 32 -46 16Z","#e8a94f"); trazo(c,"#b4742a",4,"M-46 16 q6 -10 12 0 q6 -9 12 2 q6 -9 12 2 q6 -9 12 0 q6 -9 12 0 q6 -10 12 -2 q8 -8 16 -4"); trazo(c,"#ffd48a",5,"M-24 -10 q18 -14 40 -4"); for(const x of [-14,2,18]) trazo(c,"rgba(255,255,255,.7)",3.5,`M${x} -34 q${6*Math.sin(t*3+x)} -9 0 -18`); },
  taza:(c,t)=>{ trazo(c,TIN,3,"M-26 -18 H26 L22 30 Q0 38 -22 30Z","#ff7a8a"); trazo(c,TIN,8,"M26 -8 q22 0 17 18 q-4 12 -19 10"); trazo(c,"#ff7a8a",4,"M26 -8 q22 0 17 18 q-4 12 -19 10"); for(const x of [-9,8]) trazo(c,"rgba(255,255,255,.75)",4,`M${x} -26 q${8*Math.sin(t*3+x)} -10 0 -20`); },
  gema:(c,t)=>{ trazo(c,TIN,3,"M-34 -18 L-18 -38 H18 L34 -18 L0 40Z","#7c5cff"); trazo(c,null,0,"M-34 -18 L-14 -18 L0 40Z","#5a3fd6"); trazo(c,null,0,"M-14 -18 H14 L0 40Z","#a894ff"); trazo(c,null,0,"M-18 -38 H18 L14 -18 H-14Z","#c9bcff"); const k = .5+.5*Math.sin(t*4); c.globalAlpha = k; trazo(c,"#fff",3,"M24 -44 v14 M17 -37 h14"); c.globalAlpha = 1; },
  libro:c=>{ trazo(c,TIN,3,"M-36 -40 H30 Q38 -40 38 -32 V34 Q38 40 30 40 H-36Z","#8e2340"); trazo(c,null,0,"M-36 -40 h12 v80 h-12z","#6c1930"); trazo(c,"#ffd36b",3,"M-14 -28 H28 V28 H-14Z"); c.fillStyle = "#ffd36b"; corazon(c,7,0,12); },
  antorcha:(c,t)=>{ trazo(c,TIN,3,"M-6 0 H6 L4 54 H-4Z","#7a4b2a"); llama(c,0,2,30,t); },
  remo:c=>{ trazo(c,TIN,9,"M-52 -20 L20 12"); trazo(c,"#b8834a",5,"M-52 -20 L20 12"); trazo(c,TIN,3,"M16 2 L58 18 Q62 34 42 34 L10 20Z","#d8a562"); },
  radio:(c,t)=>{ trazo(c,TIN,3,"M20 -26 L32 -58"); trazo(c,TIN,3,"M-38 -26 H38 V32 H-38Z","#4f6b8f"); c.fillStyle = "#25304a"; c.beginPath(); c.arc(-14,4,16,0,TAU); c.fill(); c.fillStyle = Math.sin(t*8)>0?"#5ad1a0":"#ffd36b"; c.fillRect(10,-14,20,9); c.fillStyle = "#e23f57"; c.beginPath(); c.arc(20,14,7,0,TAU); c.fill(); },
  camara:c=>{ trazo(c,TIN,3,"M-42 -22 H-18 L-12 -34 H12 L18 -22 H42 V30 H-42Z","#3a3a48"); c.fillStyle = "#1b1b24"; c.beginPath(); c.arc(0,4,20,0,TAU); c.fill(); c.fillStyle = "#6fb8e8"; c.beginPath(); c.arc(0,4,13,0,TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-4,0,4,0,TAU); c.fill(); },
  huevo:(c,t)=>{ c.save(); c.rotate(Math.sin(t*9)*.08*(Math.sin(t*1.7)>0?1:0)); trazo(c,TIN,3,"M0 -44 C28 -44 38 0 32 20 C26 42 -26 42 -32 20 C-38 0 -28 -44 0 -44Z","#7fd6c2"); for(const [x,y,r] of [[-12,-14,7],[12,2,9],[-10,20,6],[6,-26,5]]){ c.fillStyle = "#3f9d8a"; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); } trazo(c,"#fff",4,"M-16 -24 q4 -10 12 -12"); c.restore(); },
  corona:c=>{ trazo(c,TIN,3,"M-42 28 L-48 -22 L-20 2 L0 -34 L20 2 L48 -22 L42 28Z","#f4c343"); c.fillStyle = "#e23f57"; c.beginPath(); c.arc(0,14,7,0,TAU); c.fill(); c.fillStyle = "#7c5cff"; c.beginPath(); c.arc(-24,16,5,0,TAU); c.arc(24,16,5,0,TAU); c.fill(); },
  pocion:(c,t)=>{ trazo(c,TIN,3,"M-10 -42 H10 V-16 C34 -4 38 36 20 40 H-20 C-38 36 -34 -4 -10 -16Z","#dff3ff"); trazo(c,null,0,"M-26 8 Q0 "+(2+Math.sin(t*3)*4)+" 26 8 C32 28 26 37 18 37 H-18 C-26 37 -32 28 -26 8Z","#f0508c"); trazo(c,TIN,3,"M-12 -50 H12 V-40 H-12Z","#b8834a"); c.fillStyle = "#ffc6dc"; for(let i=0;i<4;i++){ const k = (t*.6+i*.25)%1; c.beginPath(); c.arc(-12+i*8,32-k*26,3*(1-k)+1,0,TAU); c.fill(); } }
};
function llama(c,x,y,r,t){ for(const [k,s,f] of [["#ff7a2e",1,0],["#ffb02e",.7,1],["#fff0a8",.4,2]]){ const a = Math.sin(t*11+f)*r*.16, h = r*s*(1.55+Math.sin(t*13+f*2)*.14); c.fillStyle = k; c.beginPath(); c.moveTo(x-r*.55*s,y); c.bezierCurveTo(x-r*.85*s,y-h*.55,x-r*.1+a,y-h*.6,x+a,y-h); c.bezierCurveTo(x+r*.25+a*.4,y-h*.6,x+r*.85*s,y-h*.45,x+r*.55*s,y); c.quadraticCurveTo(x,y+r*.24*s,x-r*.55*s,y); c.fill(); } }

/* cosas que se ponen en el escenario (pies en 0,0) */
const COSA = {
  hoguera:{ luz:["#ff9a3c",210,-24], d:(c,t)=>{ for(const a of [-.5,.5,0]){ c.save(); c.translate(0,-5); c.rotate(a); trazo(c,TIN,2.4,"M-27 -5 H27 V5 H-27Z","#7a4b2a"); c.restore(); } llama(c,0,-8,24,t); } },
  tienda:{ d:c=>{ trazo(c,TIN,2.6,"M-78 0 L-6 -96 L78 0Z","#ff8a5c"); trazo(c,null,0,"M-6 -96 L78 0 H22Z","#e06a3e"); trazo(c,TIN,2.4,"M-30 0 L-6 -70 L18 0Z","#3a2440"); trazo(c,"#fff3",2,"M-6 -96 L-50 0"); } },
  cofre:{ luz:["#ffd36b",130,-30], d:(c,t,o)=>{ const a = sua(o.edad/.8-.6); if(a>0){ c.globalAlpha = a; c.fillStyle = "#ffe27a"; c.beginPath(); c.ellipse(0,-34,32,13,0,0,TAU); c.fill(); for(let i=0;i<6;i++){ c.fillStyle = i%2?"#f4c343":"#fff0a8"; c.beginPath(); c.arc(-22+i*9,-38-(i%3)*4,6,0,TAU); c.fill(); } c.globalAlpha = 1; } trazo(c,TIN,3,"M-40 -34 H40 V0 H-40Z","#8a5530"); trazo(c,"#f4c343",5,"M-26 -34 V0 M26 -34 V0"); c.save(); c.translate(0,-34-a*16); c.scale(1,1-a*.45); trazo(c,TIN,3,"M-40 0 C-40 -32 40 -32 40 0Z","#9c6238"); c.restore(); trazo(c,TIN,2,"M-7 -32 h14 v13 h-14z","#f4c343"); } },
  puerta:{ d:(c,t)=>{ trazo(c,TIN,3.4,"M-48 0 V-110 C-48 -158 48 -158 48 -110 V0Z","#6d6478"); trazo(c,TIN,3,"M-37 0 V-106 C-37 -144 37 -144 37 -106 V0Z","#7a4b2a"); trazo(c,"#4a2c18",3,"M-13 -134 V0 M13 -134 V0"); trazo(c,"#3a3a48",6,"M-37 -90 H-8 M-37 -30 H-8"); c.fillStyle = "#f4c343"; c.beginPath(); c.arc(22,-58,6,0,TAU); c.fill(); } },
  barca:{ delante:1, d:(c,t)=>{ c.save(); c.translate(0,Math.sin(t*1.7)*3); c.rotate(Math.sin(t*1.3)*.025); trazo(c,TIN,3.4,"M-124 -30 Q0 -8 124 -34 C112 4 88 18 60 20 H-62 C-94 18 -114 -2 -124 -30Z","#a5652f"); trazo(c,"#7f4a20",4,"M-116 -14 Q0 8 116 -16"); trazo(c,"#ffd36b",5,"M-124 -30 Q0 -8 124 -34"); c.restore(); } },
  senal:{ d:c=>{ trazo(c,TIN,3,"M-5 0 V-92 H5 V0Z","#7a4b2a"); trazo(c,TIN,3,"M-42 -92 H34 L50 -77 L34 -62 H-42Z","#d8a562"); trazo(c,TIN,3,"M42 -56 H-30 L-44 -43 L-30 -30 H42Z","#c08a4a"); trazo(c,"#5a3418",3.4,"M-30 -77 H24 M-22 -43 H28"); } },
  portal:{ luz:["#9d7bff",240,-90], d:(c,t)=>{ for(let i=5;i>0;i--){ c.save(); c.translate(0,-88); c.rotate(t*(i%2?1.1:-.8)+i); c.fillStyle = ["#fff","#d7c8ff","#a98bff","#7c5cff","#4a2fb0"][i-1]; c.globalAlpha = .82; c.beginPath(); c.ellipse(0,0,15*i,18*i*(1+Math.sin(t*3+i)*.03),0,0,TAU); c.fill(); c.restore(); } c.globalAlpha = 1; } },
  estatua:{ d:c=>{ trazo(c,TIN,3,"M-38 0 V-18 H38 V0Z","#8d8a9c"); trazo(c,TIN,3,"M-26 -18 V-86 Q-34 -132 0 -136 Q34 -132 26 -86 V-18Z","#a5a2b4"); trazo(c,"#6d6a80",4,"M-14 -100 h10 M6 -100 h10 M-9 -76 q9 7 18 0 M0 -96 v12"); trazo(c,"#5f8f5a",4,"M-26 -40 q12 -8 14 -22 M24 -110 q-8 12 0 22"); } },
  roca:{ d:c=>{ trazo(c,TIN,3,"M-54 0 C-64 -36 -34 -62 -4 -60 C34 -66 62 -30 52 0Z","#847d92"); trazo(c,null,0,"M-42 -26 C-34 -50 -8 -54 8 -50 C-10 -42 -26 -34 -42 -26Z","#a39cb0"); } },
  mesa:{ d:(c,t)=>{ trazo(c,TIN,3,"M-60 -48 H60 V-38 H-60Z","#a5652f"); trazo(c,TIN,8,"M-48 -38 V0 M48 -38 V0"); trazo(c,"#8a5228",5,"M-48 -38 V0 M48 -38 V0"); c.save(); c.translate(-22,-62); c.scale(.3,.3); OBJ.taza(c,t); c.restore(); c.save(); c.translate(20,-60); c.scale(.36,.36); OBJ.empanada(c,t); c.restore(); } },
  globo:{ d:(c,t)=>{ c.save(); c.translate(0,Math.sin(t*1.2)*6-14); trazo(c,TIN,3,"M0 -250 C78 -250 88 -160 34 -106 H-34 C-88 -160 -78 -250 0 -250Z","#ff5f8f"); trazo(c,null,0,"M0 -250 C26 -230 28 -150 12 -106 H-12 C-28 -150 -26 -230 0 -250Z","#ffd36b"); trazo(c,TIN,2.4,"M-32 -106 L-26 -44 M32 -106 L26 -44"); trazo(c,TIN,3,"M-34 -46 H34 L28 -4 H-28Z","#b8834a"); c.restore(); } },
  nave:{ luz:["#7fd8ff",150,-20], d:(c,t)=>{ c.save(); c.translate(0,Math.sin(t*2)*4-26); trazo(c,TIN,3,"M-46 -34 C-40 -78 40 -78 46 -34Z","#bfeaff"); trazo(c,TIN,3.4,"M-96 -20 C-80 -46 80 -46 96 -20 C76 8 -76 8 -96 -20Z","#cfd3e4"); for(let i=0;i<5;i++){ c.fillStyle = (t*3+i|0)%2?"#f0508c":"#ffd36b"; c.beginPath(); c.arc(-60+i*30,-16,5.5,0,TAU); c.fill(); } trazo(c,TIN,5,"M-50 2 L-62 26 M50 2 L62 26"); c.restore(); } }
};
Object.assign(window, { AV_: { W, L, TAU, rad, cl, mez, sua, azar, de, semilla, lienzo, hex, col, P2, CARA, TRAJES, POSES, EMO, ALIAS_ACC, ALIAS_EMO, OBJ, COSA, TIN, trazo, llama, rr, corazon, crearActriz, actriz, ponerAcc, prepararCabeza, seno } });
})();
