/* =====================================================================
   Vachi · Achi bajo el mar  (juego de buceo)
   Achi bucea con sus gafas y su tubo y atrapa burbujas antes de que se
   le acabe el aire. Diez niveles (5 nuevos el 17 dic: hielo, Humboldt, Atlántida, volcán, jardín de corazones): arrecife de Eilat, bosque de algas
   de Chile, barco hundido, cueva oscura y abismo brillante.
   Peces que se mueven y reaccionan: bancos que se asustan, un pez
   glotón que se come tus burbujas, pez globo que se infla, medusas que
   pican, tortuga que te lleva, pulpo que suelta tinta, delfín que trae
   aire, morenas y un rape con lucecita.
   ===================================================================== */
(function(){
const W = 480, H = 600, SUP = 34, FONDO = 548;
const TXT = "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif";
const lerp = (a,b,t)=>a+(b-a)*t, cl = (v,a,b)=>Math.max(a,Math.min(b,v));
const ease = t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const dist = (a,b)=>Math.hypot(a.x-b.x, a.y-b.y);
const R = Math.random;
function sonar(t){ try{ typeof VSonido==="function" && VSonido(t); }catch(e){} }
function rnd(seed){ let s = seed|0 || 1; return ()=>((s = (s*16807)%2147483647)/2147483647); }

const NIVELES = [
  { id:"eilat",  nom:"Arrecife de Eilat",       emo:"🐠", sub:"Mar Rojo · agua clarita",            meta:14, gasto:2.4,
    agua:["#4fd1e0","#1fa2c8","#13709c"], arena:"#f2d79b", luz:1, peces:{ banco:2, gloton:1, tortuga:1, cangrejo:1, estrella:1 } },
  { id:"algas",  nom:"Bosque de algas de Chile",emo:"🌿", sub:"Pacífico frío · algas gigantes",      meta:18, gasto:2.8,
    agua:["#3fb59a","#1d7f7a","#0f4f5e"], arena:"#c9b48a", luz:.85, peces:{ banco:1, gloton:1, globo:2, caballito:1, delfin:1, cangrejo:1 } },
  { id:"barco",  nom:"El barco hundido",        emo:"⚓", sub:"un tesoro y un pulpo con tinta",       meta:20, gasto:3.1,
    agua:["#2a7fb8","#1a4f86","#10305a"], arena:"#a89a7a", luz:.7, peces:{ banco:1, gloton:2, medusa:2, pulpo:1, tortuga:1 } },
  { id:"cueva",  nom:"La cueva de los ecos",    emo:"🔦", sub:"oscura: solo ves con tu linterna",     meta:20, gasto:3.2,
    agua:["#1d3c63","#122844","#0a1628"], arena:"#5a5468", luz:.25, oscuro:150, peces:{ banco:1, medusa:2, morena:2, globo:1, gloton:1 } },
  { id:"abismo", nom:"El abismo brillante",     emo:"✨", sub:"todo brilla en la oscuridad",          meta:24, gasto:3.4,
    agua:["#101a46","#0a0f2e","#05061a"], arena:"#2a2648", luz:.15, brilla:1, peces:{ banco:1, medusa:3, rape:1, gloton:1, delfin:0 } },
  // 5 mundos nuevos (Achi pidió más niveles y mundos, 17 dic)
  { id:"hielo",  nom:"Bajo el hielo antártico",  emo:"🧊", sub:"icebergs y agua helada: el aire dura menos", meta:24, gasto:3.9,
    agua:["#bfefff","#6cc6e8","#2b7fb0"], arena:"#e9f3fb", luz:1, peces:{ banco:2, delfin:1, globo:1, gloton:1, estrella:1 } },
  { id:"humboldt", nom:"Corriente de Humboldt",  emo:"🌊", sub:"Chile · la corriente te arrastra",     meta:26, gasto:3.5, corriente:120,
    agua:["#5fc3c8","#2a8a9e","#154f6e"], arena:"#cdbb8e", luz:.8, peces:{ banco:3, delfin:1, gloton:1, globo:1, cangrejo:1 } },
  { id:"atlantida", nom:"Las ruinas de la Atlántida", emo:"🏛️", sub:"columnas, estatuas y morenas",     meta:26, gasto:3.6,
    agua:["#3a9fb0","#1f6b88","#123e5e"], arena:"#cbbd9c", luz:.6, peces:{ banco:1, medusa:2, morena:2, tortuga:1, gloton:2 } },
  { id:"volcan", nom:"El volcán submarino",      emo:"🌋", sub:"agua caliente: burbujas por todas partes", meta:30, gasto:3.8, corriente:60,
    agua:["#7a4a6a","#4a2440","#22101e"], arena:"#3a2a2a", luz:.35, brilla:1, peces:{ globo:2, rape:1, morena:1, medusa:1, gloton:1 } },
  { id:"amor",   nom:"El jardín de corazones",   emo:"💗", sub:"el último: el tesoro sois vosotras",     meta:34, gasto:4,
    agua:["#ffb8d2","#e9779f","#8a3c78"], arena:"#ffe1ea", luz:1, peces:{ banco:2, tortuga:1, caballito:2, delfin:1, globo:1, medusa:1, estrella:1 } }
];

/* ---------- cabeza de Achi ---------- */
let cab = null, cabK = "";
function cabeza(exp){
  let v = ""; try{ v = (S.vestir||{}).Achi?.cabeza || ""; }catch(e){}
  const k = exp+v; if(cab && cab[k]) return cab[k]; cab = cab || {};
  const img = new Image(); let inner = ""; try{ inner = modeloSVG("Achi", exp); }catch(e){}
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -96 160 136" width="320" height="272">${inner}</svg>`);
  return cab[k] = img;
}

/* ---------- fondos ---------- */
function pintarFondo(N, s){
  const c = document.createElement("canvas"); c.width = Math.round(W*s); c.height = Math.round(H*s);
  const g = c.getContext("2d"); g.scale(s,s); const r = rnd(N.id.length*733+7);
  const l = g.createLinearGradient(0,0,0,H); N.agua.forEach((col,i)=>l.addColorStop(i/(N.agua.length-1), col)); g.fillStyle = l; g.fillRect(0,0,W,H);
  // superficie
  g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(0,0,W,SUP); g.fillStyle = "rgba(255,255,255,.35)";
  g.beginPath(); g.moveTo(0,SUP); for(let x=0;x<=W;x+=20) g.lineTo(x, SUP + Math.sin(x*.08)*4); g.lineTo(W,0); g.lineTo(0,0); g.fill();
  const roca = (x,y,w,h,col)=>{ g.fillStyle = col; g.beginPath(); g.moveTo(x-w,y); g.quadraticCurveTo(x-w*.8,y-h,x-w*.1,y-h*1.05); g.quadraticCurveTo(x+w*.7,y-h*.9,x+w,y); g.fill(); };
  if(N.id==="eilat"){
    // corales de colores
    const coral = (x,y,col,h)=>{ g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = 7;
      const rama = (x0,y0,a,l,n)=>{ if(n<=0) return; const x1 = x0+Math.cos(a)*l, y1 = y0+Math.sin(a)*l; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke(); g.lineWidth = Math.max(2,g.lineWidth*.8); rama(x1,y1,a-.45,l*.75,n-1); rama(x1,y1,a+.45,l*.75,n-1); };
      g.lineWidth = 8; rama(x,y,-Math.PI/2,h,4); };
    coral(60,FONDO,"#ff7a8a",40); coral(150,FONDO,"#ffb84a",30); coral(330,FONDO,"#c56cf0",36); coral(420,FONDO,"#ff9fc0",44);
    const cerebro = (x,y,rr,col)=>{ g.fillStyle = col; g.beginPath(); g.arc(x,y,rr,Math.PI,0); g.fill(); g.strokeStyle = "rgba(0,0,0,.15)"; g.lineWidth = 2; for(let i=1;i<4;i++){ g.beginPath(); g.arc(x,y,rr*i/4,Math.PI,0); g.stroke(); } };
    cerebro(240,FONDO,30,"#f6c56b"); cerebro(380,FONDO,18,"#7fe0c0");
    // anémona con su casita
    g.fillStyle = "#c56cf0"; for(let i=0;i<9;i++){ g.beginPath(); g.ellipse(200+i*6-24, FONDO-14, 3, 14, (i-4)*.15, 0, 7); g.fill(); }
  }
  if(N.id==="algas"){
    roca(90,FONDO,70,40,"#3a4a4a"); roca(380,FONDO,90,56,"#334242");
    g.fillStyle = "rgba(255,255,255,.08)"; for(let i=0;i<6;i++) g.fillRect(r()*W, 80+r()*300, 2, 140);
  }
  if(N.id==="barco"){
    // barco hundido
    g.save(); g.translate(300, FONDO-20); g.rotate(-.18);
    g.fillStyle = "#4a3426"; g.beginPath(); g.moveTo(-150,0); g.lineTo(140,0); g.lineTo(170,-70); g.lineTo(-170,-70); g.closePath(); g.fill();
    g.strokeStyle = "#3a281c"; g.lineWidth = 3; for(let y=-60;y<0;y+=14){ g.beginPath(); g.moveTo(-160,y); g.lineTo(156,y); g.stroke(); }
    g.fillStyle = "#1b1410"; [[-90,-40],[-30,-40],[30,-40],[90,-40]].forEach(([x,y])=>{ g.beginPath(); g.arc(x,y,9,0,7); g.fill(); });
    g.fillStyle = "#4a3426"; g.fillRect(-10,-210,10,140); g.fillRect(-70,-180,120,6);
    g.fillStyle = "rgba(230,220,200,.35)"; g.beginPath(); g.moveTo(-60,-174); g.quadraticCurveTo(-20,-140,40,-170); g.lineTo(40,-110); g.quadraticCurveTo(-10,-120,-60,-100); g.fill();
    g.restore();
    // cofre
    g.fillStyle = "#7a4a1a"; g.fillRect(60,FONDO-24,40,24); g.fillStyle = "#ffd36b"; g.fillRect(60,FONDO-26,40,5); g.fillRect(77,FONDO-20,6,8);
    g.fillStyle = "#ffd36b"; for(let i=0;i<8;i++){ g.beginPath(); g.arc(56+r()*52, FONDO-2-r()*4, 3, 0, 7); g.fill(); }
    roca(30,FONDO,40,26,"#2c3a52");
  }
  if(N.id==="cueva"){
    g.fillStyle = "#0a0f1c"; g.beginPath(); g.moveTo(0,0); g.lineTo(0,H); g.lineTo(40,H); for(let y=H;y>0;y-=40) g.lineTo(28+r()*30, y); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(W,0); g.lineTo(W,H); g.lineTo(W-40,H); for(let y=H;y>0;y-=40) g.lineTo(W-28-r()*30, y); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0,SUP); for(let x=0;x<=W;x+=30){ g.lineTo(x, SUP+8+r()*26); } g.lineTo(W,SUP); g.fill();
    // agujeros de las morenas
    [[44,230],[W-44,380]].forEach(([x,y])=>{ g.fillStyle = "#000"; g.beginPath(); g.ellipse(x,y,16,12,0,0,7); g.fill(); });
    g.fillStyle = "rgba(120,255,220,.4)"; for(let i=0;i<30;i++){ g.beginPath(); g.arc(r()*W, 60+r()*480, 1.2, 0, 7); g.fill(); }
  }
  if(N.id==="hielo"){
    g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.moveTo(0,0); g.lineTo(0,SUP+30); for(let x=0;x<=W;x+=24) g.lineTo(x, SUP+14+r()*34); g.lineTo(W,0); g.fill();
    [[110,SUP+40,70,150],[360,SUP+36,90,190]].forEach(([x,y,w,h])=>{ g.fillStyle = "rgba(220,245,255,.75)"; g.beginPath(); g.moveTo(x-w,y); g.lineTo(x-w*.6,y+h*.7); g.lineTo(x,y+h); g.lineTo(x+w*.7,y+h*.6); g.lineTo(x+w,y); g.fill();
      g.fillStyle = "rgba(150,210,240,.45)"; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+h); g.lineTo(x+w*.7,y+h*.6); g.lineTo(x+w,y); g.fill(); });
    g.fillStyle = "rgba(255,255,255,.5)"; for(let i=0;i<40;i++){ g.beginPath(); g.arc(r()*W, 80+r()*450, 1.4, 0, 7); g.fill(); }
  }
  if(N.id==="humboldt"){
    g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 3; for(let i=0;i<14;i++){ const y = 90+i*34; g.beginPath(); g.moveTo(0,y); for(let x=0;x<=W;x+=20) g.lineTo(x, y+Math.sin(x*.03+i)*8); g.stroke(); }
    roca(70,FONDO,80,60,"#2f4a4a"); roca(420,FONDO,70,46,"#2a4040");
    g.strokeStyle = "#5a7a3a"; g.lineWidth = 5; for(let i=0;i<7;i++){ const x = 30+i*70+r()*20; g.beginPath(); g.moveTo(x,FONDO); g.quadraticCurveTo(x+30,FONDO-90,x+60,FONDO-150-r()*60); g.stroke(); }
  }
  if(N.id==="atlantida"){
    g.fillStyle = "rgba(220,230,220,.38)";
    [[70,150],[150,120],[330,150],[410,110]].forEach(([x,h])=>{ g.fillRect(x-14, FONDO-h, 28, h); g.fillRect(x-20, FONDO-h-8, 40, 10); for(let k=1;k<4;k++){ g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(x-14+k*7, FONDO-h, 2, h); g.fillStyle = "rgba(220,230,220,.38)"; } });
    g.beginPath(); g.moveTo(50,FONDO-170); g.lineTo(170,FONDO-200); g.lineTo(170,FONDO-188); g.lineTo(50,FONDO-158); g.fill();
    g.fillStyle = "rgba(220,230,220,.5)"; g.beginPath(); g.arc(240,FONDO-70,16,0,7); g.fill(); g.fillRect(228,FONDO-54,24,54);
    g.fillStyle = "rgba(255,211,107,.6)"; g.beginPath(); g.moveTo(232,FONDO-86); for(let i=0;i<5;i++){ g.lineTo(234+i*3,FONDO-96); g.lineTo(236+i*3,FONDO-86); } g.fill();
    [[44,230],[W-44,380]].forEach(([x,y])=>{ g.fillStyle = "rgba(0,0,0,.5)"; g.beginPath(); g.ellipse(x,y,16,12,0,0,7); g.fill(); });
  }
  if(N.id==="volcan"){
    g.fillStyle = "#2a1418"; g.beginPath(); g.moveTo(130,FONDO); g.lineTo(215,FONDO-150); g.lineTo(265,FONDO-150); g.lineTo(350,FONDO); g.fill();
    const lava = g.createRadialGradient(240,FONDO-150,4,240,FONDO-150,90); lava.addColorStop(0,"rgba(255,170,60,.9)"); lava.addColorStop(1,"rgba(255,80,40,0)"); g.fillStyle = lava; g.fillRect(140,FONDO-240,200,180);
    g.strokeStyle = "rgba(255,120,50,.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(225,FONDO-148); g.lineTo(205,FONDO-90); g.lineTo(215,FONDO-40); g.moveTo(255,FONDO-148); g.lineTo(270,FONDO-80); g.stroke();
    g.fillStyle = "rgba(255,160,90,.4)"; for(let i=0;i<40;i++){ g.beginPath(); g.arc(r()*W, r()*H, r()*1.5, 0, 7); g.fill(); }
  }
  if(N.id==="amor"){
    const cor = (x,y,k,col)=>{ g.fillStyle = col; g.beginPath(); g.moveTo(x,y+k); g.bezierCurveTo(x-k*2,y-k*.4,x-k*.8,y-k*1.8,x,y-k*.6); g.bezierCurveTo(x+k*.8,y-k*1.8,x+k*2,y-k*.4,x,y+k); g.fill(); };
    for(let i=0;i<9;i++){ const x = 30+i*52+r()*10, h = 40+r()*80; g.strokeStyle = "#e0507f"; g.lineWidth = 4; g.beginPath(); g.moveTo(x,FONDO); g.quadraticCurveTo(x+(r()-.5)*30,FONDO-h/2,x,FONDO-h); g.stroke(); cor(x, FONDO-h-6, 9+r()*6, ["#ff7aa8","#F0508C","#ffd1e1","#c56cf0"][i%4]); }
    g.globalAlpha = .25; for(let i=0;i<18;i++) cor(r()*W, 80+r()*360, 4+r()*7, "#fff"); g.globalAlpha = 1;
    // cofre del tesoro con V ♥ A
    g.fillStyle = "#8a4a2a"; g.fillRect(205,FONDO-30,70,30); g.fillStyle = "#ffd36b"; g.fillRect(205,FONDO-34,70,6); g.font = "700 14px Fredoka, system-ui"; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText("V ♥ A", 240, FONDO-10);
  }
  if(N.id==="abismo"){
    g.fillStyle = "rgba(255,255,255,.5)"; for(let i=0;i<60;i++){ g.beginPath(); g.arc(r()*W, r()*H, r()*1.2, 0, 7); g.fill(); }
    // ballena enorme a lo lejos
    g.fillStyle = "rgba(60,80,160,.18)"; g.beginPath(); g.ellipse(250,200,160,44,-.05,0,7); g.fill(); g.beginPath(); g.moveTo(400,190); g.lineTo(470,150); g.lineTo(460,215); g.fill();
    roca(100,FONDO,90,40,"#141430"); roca(380,FONDO,70,30,"#141430");
  }
  // arena
  g.fillStyle = N.arena; g.beginPath(); g.moveTo(0,FONDO); for(let x=0;x<=W;x+=30) g.lineTo(x, FONDO + Math.sin(x*.03+N.id.length)*6); g.lineTo(W,H); g.lineTo(0,H); g.fill();
  g.fillStyle = "rgba(0,0,0,.12)"; for(let i=0;i<70;i++) g.fillRect(r()*W, FONDO+6+r()*46, 2, 1.5);
  // fumarolas que sueltan burbujas
  ventosDe(N).forEach(x=>{ g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(x, FONDO+4, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(x, FONDO+2, 8, 2.5, 0, 0, 7); g.fill(); });
  return c;
}
function ventosDe(N){ return N.id==="cueva" ? [110,240,370] : N.id==="barco" ? [80,200,420] : [70,180,300,420]; }

/* ---------- estado ---------- */
let G = null, raf = 0, ultimo = 0, cvs, ctx, esc = 1, fondo = null;
const teclas = { l:0, r:0, u:0, d:0 };
function nuevaPartida(n){
  const N = NIVELES[n];
  const g = { n, N, fase:"intro", ft:0, reloj:0, aire:100, cuenta:0, puntos:0, combo:0, comboT:0,
    achi:{ x:W/2, y:200, vx:0, vy:0, dir:1, exp:"feliz", expT:0, aturde:0, montada:0, impulso:0, carga:0, iman:0 },
    burbujas:[], peces:[], part:[], tinta:[], dedo:null, proxB:.3, proxDelfin:8, shake:0, cartel:null, cola:[] };
  const P = N.peces;
  for(let i=0;i<(P.banco||0);i++) g.peces.push(banco(i));
  for(let i=0;i<(P.gloton||0);i++) g.peces.push({ tipo:"gloton", x: i%2? W+40 : -40, y: 150+R()*300, vx:0, vy:0, dir:1, tam:1, susto:0, t:R()*9 });
  for(let i=0;i<(P.tortuga||0);i++) g.peces.push({ tipo:"tortuga", x:-60, y:260+R()*160, dir:1, t:0, espera:4+R()*4 });
  for(let i=0;i<(P.globo||0);i++) g.peces.push({ tipo:"globo", x:100+R()*280, y:180+R()*280, vx:0, vy:0, r:14, infla:0, t:R()*9 });
  for(let i=0;i<(P.medusa||0);i++) g.peces.push({ tipo:"medusa", x:80+i*140+R()*60, y:180+R()*260, t:R()*9, vy:0, base:0 });
  for(let i=0;i<(P.pulpo||0);i++) g.peces.push({ tipo:"pulpo", x:150, y:FONDO-20, t:0, huye:0, vx:0, vy:0 });
  for(let i=0;i<(P.morena||0);i++) g.peces.push({ tipo:"morena", hx: i%2 ? W-44 : 44, hy: i%2 ? 380 : 230, lado: i%2 ? -1 : 1, sale:0, t: i*2.5 });
  for(let i=0;i<(P.rape||0);i++) g.peces.push({ tipo:"rape", x:360, y:380, vx:0, vy:0, t:0, ataca:0, dir:-1 });
  for(let i=0;i<(P.caballito||0);i++) g.peces.push({ tipo:"caballito", x:400, y:420, t:R()*9 });
  for(let i=0;i<(P.cangrejo||0);i++) g.peces.push({ tipo:"cangrejo", x:200, y:FONDO-4, dir:1, t:0 });
  for(let i=0;i<(P.estrella||0);i++) g.peces.push({ tipo:"estrellam", x:430, y:FONDO+8, t:0 });
  if(P.delfin) g.delfin = 1;
  return g;
}
function banco(i){
  const cols = [["#ffb347","#fff"],["#5ad1ff","#ffe066"],["#ff7a8a","#ffd36b"],["#c6f24e","#2f5fb3"]][i%4];
  const n = 9, c = { tipo:"banco", cx: R()*W, cy: 120+R()*300, t:R()*9, col:cols, peces:[] };
  for(let k=0;k<n;k++) c.peces.push({ ox:(R()-.5)*70, oy:(R()-.5)*40, x:c.cx, y:c.cy, vx:0, vy:0, f:R()*9 });
  return c;
}

/* ---------- burbujas ---------- */
function soltarBurbuja(x, y, opc){
  const r = opc?.r || (8 + R()*12), tipo = opc?.tipo || (R()<.06 ? "dorada" : R()<.05 ? "arcoiris" : "normal");
  G.burbujas.push({ x, y, r, vy: -(30 + R()*40) * (opc?.rapida?1.6:1), t:R()*9, tipo, fase: R()*7 });
}
function burbujas(dt){
  const N = G.N, A = G.achi;
  G.proxB -= dt;
  if(G.proxB<=0){ G.proxB = .45 + R()*.6; const v = ventosDe(N), x = v[(R()*v.length)|0];
    if(R()<.3) for(let i=0;i<3;i++) setTimeout(()=>G&&soltarBurbuja(x+(R()-.5)*10, FONDO-4), i*160); else soltarBurbuja(x+(R()-.5)*16, FONDO-4); }
  for(const b of G.burbujas){
    b.t += dt; b.y += b.vy*dt; b.x += Math.sin(b.t*2.4 + b.fase)*20*dt;
    if(A.iman>0){ const d = dist(A,b); if(d<220){ b.x += (A.x-b.x)/d*180*dt; b.y += (A.y-b.y)/d*180*dt; } }
    if(dist(A, b) < b.r + 26 && A.aturde<=0){ b.coge = 1; coger(b); }
  }
  G.burbujas = G.burbujas.filter(b=>{ if(b.coge || b.comida) return false; if(b.y < SUP+b.r){ G.part.push({ tipo:"pop", x:b.x, y:SUP+4, t:0, vida:.3, r:b.r, col:"#fff" }); return false; } return true; });
}
function coger(b){
  const A = G.achi, n = b.tipo==="dorada" ? 3 : 1;
  G.cuenta += n; G.combo = G.comboT>0 ? G.combo+1 : 1; G.comboT = 1.2;
  G.aire = Math.min(100, G.aire + (b.r>16 ? 11 : 7));
  G.puntos += n*10 + (G.combo>=3 ? 5 : 0);
  if(b.tipo==="arcoiris"){ A.iman = 5; G.cartel = { txt:"¡IMÁN DE BURBUJAS!", t:0, chico:1 }; sonar("exito"); }
  else if(b.tipo==="dorada"){ G.cartel = { txt:"¡BURBUJA DORADA! +3", t:0, chico:1 }; sonar("monedas"); }
  else sonar("toque");
  A.exp = "celebra"; A.expT = .5;
  for(let i=0;i<8;i++){ const a = i/8*Math.PI*2; G.part.push({ tipo:"gota", x:b.x, y:b.y, vx:Math.cos(a)*90, vy:Math.sin(a)*90, t:0, vida:.4, r:2, col: b.tipo==="dorada"?"#ffd36b":"#e8fbff" }); }
  G.part.push({ tipo:"txt", x:b.x, y:b.y-10, vx:0, vy:-40, t:0, vida:.7, txt: G.combo>=3 ? `+${n} ×${G.combo}` : `+${n}`, col: b.tipo==="dorada"?"#ffd36b":"#fff" });
  if(G.cuenta >= G.N.meta && G.fase==="juego"){ G.fase = "gana"; G.ft = 0; G.cartel = { txt:"¡NIVEL SUPERADO!", sub:"🫧 ".repeat(estrellas()), t:0 }; sonar("exito"); typeof confeti==="function" && confeti(); }
}
function estrellas(){ return G.aire>55 ? 3 : G.aire>25 ? 2 : 1; }

/* ---------- peces: comportamiento ---------- */
function peces(dt){
  const A = G.achi;
  for(const p of G.peces){
    p.t = (p.t||0) + dt;
    if(p.tipo==="banco"){
      p.cx += Math.cos(p.t*.35)*40*dt + 18*dt*(Math.sin(p.t*.1)>0?1:-1); p.cy += Math.sin(p.t*.6)*24*dt;
      if(p.cx < -60) p.cx = W+60; if(p.cx > W+60) p.cx = -60; p.cy = cl(p.cy, 90, FONDO-60);
      for(const f of p.peces){
        const tx = p.cx + f.ox + Math.sin(p.t*2+f.f)*6, ty = p.cy + f.oy + Math.cos(p.t*2.3+f.f)*5;
        f.vx += (tx-f.x)*3*dt; f.vy += (ty-f.y)*3*dt;
        const d = Math.hypot(f.x-A.x, f.y-A.y);
        if(d<90){ f.vx += (f.x-A.x)/d*900*dt; f.vy += (f.y-A.y)/d*900*dt; f.susto = .6; }   // se asustan
        f.vx *= .94; f.vy *= .94; f.x += f.vx*dt; f.y += f.vy*dt; f.susto = Math.max(0,(f.susto||0)-dt);
      }
    }
    if(p.tipo==="gloton"){
      p.susto = Math.max(0, p.susto - dt);
      let obj = null, md = 1e9; if(p.susto<=0) for(const b of G.burbujas){ const d = Math.hypot(b.x-p.x, b.y-p.y); if(d<md){ md = d; obj = b; } }
      const vel = 70;
      if(obj){ p.vx += (obj.x-p.x)/md*vel*1.6*dt*3; p.vy += (obj.y-p.y)/md*vel*1.6*dt*3; if(md < 18*p.tam + obj.r*.5){ obj.comida = 1; p.tam = Math.min(1.5, p.tam + .04); p.ñam = .4; G.part.push({ tipo:"txt", x:p.x, y:p.y-20, vx:0, vy:-30, t:0, vida:.6, txt:"ñam", col:"#ffd36b" }); } }
      else if(p.susto>0){ p.vx += (p.x-A.x)*.8*dt; p.vy += (p.y-A.y)*.8*dt; }
      const sp = Math.hypot(p.vx,p.vy), max = p.susto>0 ? 200 : vel; if(sp>max){ p.vx *= max/sp; p.vy *= max/sp; }
      p.x += p.vx*dt; p.y += p.vy*dt; p.x = cl(p.x, -30, W+30); p.y = cl(p.y, SUP+30, FONDO-20); if(Math.abs(p.vx)>3) p.dir = Math.sign(p.vx); p.ñam = Math.max(0,(p.ñam||0)-dt);
      if(Math.hypot(A.x-p.x, A.y-p.y) < 30*p.tam && p.susto<=0){ // cosquillas: suelta burbujas
        p.susto = 3; p.tam = 1; const n = 3 + ((R()*2)|0); for(let i=0;i<n;i++) soltarBurbuja(p.x+(R()-.5)*20, p.y+(R()-.5)*10, { r:12, rapida:0 });
        G.part.push({ tipo:"txt", x:p.x, y:p.y-26, vx:0, vy:-30, t:0, vida:.9, txt:"¡hip! 🫧", col:"#fff" }); sonar("ruleta"); }
    }
    if(p.tipo==="tortuga"){
      if(p.espera>0){ p.espera -= dt; continue; }
      p.x += p.dir*55*dt; p.y += Math.sin(p.t*1.2)*12*dt;
      if(!A.montada && A.aturde<=0 && Math.hypot(A.x-p.x, A.y-p.y) < 46){ A.montada = 3.5; A.tortuga = p; G.cartel = { txt:"¡A LOMOS DE LA TORTUGA!", t:0, chico:1 }; sonar("exito"); }
      if(p.x > W+70 || p.x < -70){ p.dir *= -1; p.espera = 6+R()*5; p.y = 220+R()*200; if(A.tortuga===p){ A.montada = 0; A.tortuga = null; } }
    }
    if(p.tipo==="globo"){
      const d = Math.hypot(A.x-p.x, A.y-p.y);
      p.infla = cl(p.infla + (d<95 ? dt*4 : -dt*1.2), 0, 1); p.r = 14 + p.infla*18;
      p.vx += Math.cos(p.t*.7)*12*dt; p.vy += Math.sin(p.t*.9)*10*dt; p.vx *= .98; p.vy *= .98; p.x = cl(p.x + p.vx*dt, 30, W-30); p.y = cl(p.y + p.vy*dt, 80, FONDO-40);
      if(d < p.r + 18 && p.infla>.6 && A.aturde<=0 && !A.montada){ pincha(p.x, p.y, 8, "¡Pinchos! 🐡"); }
    }
    if(p.tipo==="medusa"){
      const pulso = Math.max(0, Math.sin(p.t*2.2)); p.y += (-pulso*36 + 14)*dt; if(p.y < 90) p.y = FONDO-60; p.x += Math.sin(p.t*.5)*10*dt;
      if(Math.hypot(A.x-p.x, A.y-(p.y+20)) < 34 && A.aturde<=0 && !A.montada) pincha(p.x, p.y, 10, "¡Medusa! ⚡");
    }
    if(p.tipo==="pulpo"){
      const d = Math.hypot(A.x-p.x, A.y-p.y);
      if(p.huye<=0 && d<100){ p.huye = 2.2; G.tinta.push({ x:p.x, y:p.y-10, t:0, vida:5 }); p.vx = (p.x<A.x?-1:1)*170; p.vy = -120; sonar("papel"); G.part.push({ tipo:"txt", x:p.x, y:p.y-30, vx:0, vy:-30, t:0, vida:.8, txt:"¡tinta!", col:"#fff" }); }
      if(p.huye>0){ p.huye -= dt; p.x = cl(p.x + p.vx*dt, 30, W-30); p.y = cl(p.y + p.vy*dt, 100, FONDO-20); p.vx *= .98; p.vy += 40*dt; }
      else { p.y = lerp(p.y, FONDO-20, dt); p.x += Math.sin(p.t*.6)*14*dt; }
    }
    if(p.tipo==="morena"){
      const ciclo = (p.t % 5); p.sale = ciclo<2.6 ? 0 : ciclo<3.0 ? (ciclo-2.6)/.4 : ciclo<4.2 ? 1 : 1-(ciclo-4.2)/.8; p.sale = cl(p.sale,0,1);
      const hx = p.hx + p.lado*p.sale*110, hy = p.hy;
      if(p.sale>.5 && Math.hypot(A.x-hx, A.y-hy) < 30 && A.aturde<=0 && !A.montada) pincha(hx, hy, 10, "¡Morena! 😬");
    }
    if(p.tipo==="rape"){
      const d = Math.hypot(A.x-p.x, A.y-p.y);
      if(p.ataca>0){ p.ataca -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= .97; p.vy *= .97; }
      else { p.x += Math.cos(p.t*.4)*30*dt; p.y += Math.sin(p.t*.7)*20*dt; if(d<130 && (p.t%3)<.05){ p.ataca = 1.2; p.vx = (A.x-p.x)/d*260; p.vy = (A.y-p.y)/d*260; G.part.push({ tipo:"txt", x:p.x, y:p.y-40, vx:0, vy:-20, t:0, vida:.8, txt:"❗", col:"#ffd36b" }); } }
      p.x = cl(p.x, 40, W-40); p.y = cl(p.y, 90, FONDO-40); p.dir = A.x<p.x ? -1 : 1;
      if(d < 34 && A.aturde<=0 && !A.montada) pincha(p.x, p.y, 14, "¡El rape! 🎣");
    }
    if(p.tipo==="caballito"){ p.y += Math.sin(p.t*1.5)*8*dt; }
    if(p.tipo==="cangrejo"){ p.x += p.dir*30*dt; if(p.x<30||p.x>W-30) p.dir *= -1; if(Math.hypot(A.x-p.x, A.y-p.y)<40) p.dir = Math.sign(p.x-A.x)||1; }
  }
  // delfín: cruza y deja burbujas de aire
  if(G.delfin){ G.proxDelfin -= dt;
    if(G.proxDelfin<=0 && !G.peces.some(p=>p.tipo==="delfin")){ const d = R()<.5?1:-1; G.peces.push({ tipo:"delfin", x: d>0 ? -80 : W+80, y: 90+R()*80, dir:d, t:0 }); G.proxDelfin = 12+R()*6; } }
  for(const p of G.peces.filter(p=>p.tipo==="delfin")){
    p.x += p.dir*200*dt; p.y += Math.cos(p.t*3)*40*dt;
    if(R()<dt*6) soltarBurbuja(p.x - p.dir*40, p.y+10, { r:14 });
    if(!p.beso && Math.hypot(A.x-p.x, A.y-p.y) < 50){ p.beso = 1; G.aire = Math.min(100, G.aire+12); G.cartel = { txt:"¡BESITO DE DELFÍN! +aire", t:0, chico:1 }; sonar("amor"); }
    if(p.x < -120 || p.x > W+120) p.fuera = 1;
  }
  G.peces = G.peces.filter(p=>!p.fuera);
}
function pincha(x, y, dano, txt){
  const A = G.achi; A.aturde = .8; G.aire = Math.max(0, G.aire - dano); A.exp = "triste"; A.expT = 1; G.combo = 0; G.shake = 7;
  const d = Math.hypot(A.x-x, A.y-y)||1; A.vx = (A.x-x)/d*320; A.vy = (A.y-y)/d*320;
  G.part.push({ tipo:"txt", x:A.x, y:A.y-40, vx:0, vy:-40, t:0, vida:.9, txt:`${txt} −${dano}`, col:"#ff8aa0" }); sonar("error");
}

/* ---------- Achi ---------- */
function achi(dt){
  const A = G.achi;
  if(A.expT>0){ A.expT -= dt; if(A.expT<=0) A.exp = "feliz"; }
  A.aturde = Math.max(0, A.aturde - dt); A.iman = Math.max(0, A.iman - dt); A.carga = Math.max(0, A.carga - dt); A.impulso = Math.max(0, A.impulso - dt);
  while(G.cola.length){ const k = G.cola.shift(); if(k==="impulso" && A.carga<=0 && G.fase==="juego"){ A.impulso = .35; A.carga = 2; sonar("envio"); const d = Math.hypot(A.vx,A.vy)||1; const dx = d>20 ? A.vx/d : A.dir, dy = d>20 ? A.vy/d : 0; A.vx = dx*520; A.vy = dy*520; for(let i=0;i<8;i++) G.part.push({ tipo:"gota", x:A.x-dx*20, y:A.y-dy*20, vx:-dx*100+(R()-.5)*80, vy:-dy*100+(R()-.5)*80, t:0, vida:.5, r:3, col:"#e8fbff" }); } }
  if(A.montada>0 && A.tortuga){ A.montada -= dt; const T = A.tortuga; A.x = lerp(A.x, T.x, dt*8); A.y = lerp(A.y, T.y-34, dt*8); A.dir = T.dir;
    let mx = teclas.r-teclas.l, my = teclas.d-teclas.u; if(G.dedo){ mx = Math.sign(G.dedo.x - A.x)*(Math.abs(G.dedo.x-A.x)>20); my = Math.sign(G.dedo.y - A.y)*(Math.abs(G.dedo.y-A.y)>20); }
    T.y = cl(T.y + my*120*dt, 100, FONDO-30); if(mx) T.dir = mx; T.x += mx*60*dt;
    if(A.montada<=0){ A.tortuga = null; A.montada = 0; } return; }
  let ax = 0, ay = 0;
  if(A.aturde<=0){
    if(G.dedo){ // sigue al dedo de verdad: velocidad deseada hacia el dedo (Achi, 17 dic: "no sigue bien")
      const dx = G.dedo.x - A.x, dy = G.dedo.y - A.y, d = Math.hypot(dx,dy), vmax = A.impulso>0 ? 560 : 430, v = Math.min(vmax, d*7);
      const tx = d>4 ? dx/d*v : 0, ty = d>4 ? dy/d*v : 0, k = Math.min(1, dt*(A.impulso>0 ? 2 : 9));
      A.vx += (tx-A.vx)*k; A.vy += (ty-A.vy)*k; ax = ay = 0; A.sigue = true; }
    else { A.sigue = false; ax = teclas.r - teclas.l; ay = teclas.d - teclas.u; const n = Math.hypot(ax,ay); if(n>1){ ax/=n; ay/=n; } }
  }
  const acel = 900, max = A.impulso>0 ? 520 : 230;
  A.vx += ax*acel*dt; A.vy += ay*acel*dt;
  if(!A.sigue){ A.vy += 14*dt; // flota un poco hacia abajo
    const sp = Math.hypot(A.vx, A.vy); if(sp>max){ A.vx *= max/sp; A.vy *= max/sp; }
    A.vx *= Math.pow(.25, dt); A.vy *= Math.pow(.25, dt); }
  if(G.N.corriente && G.fase==="juego"){ G.corr = Math.sin(G.reloj*.35) >= 0 ? 1 : -1; A.x += G.corr*G.N.corriente*(.6+.4*Math.abs(Math.sin(G.reloj*.35)))*dt; }
  A.x = cl(A.x + A.vx*dt, 30, W-30); A.y = cl(A.y + A.vy*dt, SUP+24, FONDO-24);
  if(Math.abs(A.vx)>12) A.dir = Math.sign(A.vx);
  if(R()<dt*1.5) G.part.push({ tipo:"burbujita", x:A.x + A.dir*10, y:A.y-34, vx:0, vy:-50, t:0, vida:1.2, r:2+R()*2 });
}

/* ---------- lógica ---------- */
function paso(dt){
  G.reloj += dt; G.ft += dt;
  if(G.cartel){ G.cartel.t += dt; if(G.cartel.t>1.8) G.cartel = null; }
  if(G.fase==="intro" && G.ft>1.6){ G.fase = "juego"; G.cartel = { txt:"¡A BUCEAR!", t:0 }; sonar("exito"); }
  if(G.fase==="juego"){
    G.aire -= G.N.gasto*dt * (G.achi.montada>0 ? .5 : 1);
    if(G.aire<=0){ G.aire = 0; G.fase = "pierde"; G.ft = 0; G.achi.exp = "triste"; G.cartel = { txt:"¡SIN AIRE!", sub:"Achi sube a respirar 🫁", t:0 }; sonar("jefe"); }
    if(G.aire<20 && ((G.reloj*2)|0)%2===0 && !G.avisoAire){ G.avisoAire = 1; sonar("suave"); } if(G.aire>=20) G.avisoAire = 0;
  }
  G.comboT = Math.max(0, G.comboT - dt); if(G.comboT<=0) G.combo = 0;
  if(G.fase==="juego" || G.fase==="intro"){ achi(dt); burbujas(dt); peces(dt); }
  else { const A = G.achi; if(G.fase==="pierde"){ A.y = Math.max(SUP+10, A.y - 120*dt); } peces(dt); }
  G.tinta.forEach(t=>t.t += dt); G.tinta = G.tinta.filter(t=>t.t<t.vida);
  G.part = G.part.filter(p=>{ p.t += dt; if(p.vx!==undefined){ p.x += p.vx*dt; p.y += p.vy*dt; } return p.t<p.vida; });
  G.shake = Math.max(0, G.shake - dt*30);
  if((G.fase==="gana" || G.fase==="pierde") && G.ft>2 && !G.acabado){ G.acabado = 1; terminar(); }
}

/* ---------- dibujo de bichos ---------- */
function pez(x, y, s, dir, col, col2, opc={}){
  ctx.save(); ctx.translate(x, y); ctx.scale(dir*s, s);
  const cola = Math.sin(G.reloj*10 + x*.05)*.3;
  if(opc.brilla){ ctx.shadowColor = col; ctx.shadowBlur = 12; }
  ctx.fillStyle = col; ctx.beginPath(); ctx.save(); ctx.translate(-14,0); ctx.rotate(cola); ctx.moveTo(0,0); ctx.lineTo(-12,-9); ctx.lineTo(-12,9); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0,0,17,10,0,0,7); ctx.fill(); ctx.shadowBlur = 0;
  if(col2){ ctx.fillStyle = col2; ctx.fillRect(-6,-9,4,18); ctx.fillRect(3,-8,3,16); }
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(9,-2,3.4,0,7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(9.8,-2,1.8,0,7); ctx.fill();
  if(opc.boca){ ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.ellipse(16,3,3+opc.boca*4,2+opc.boca*4,0,0,7); ctx.fill(); }
  ctx.restore();
}
function dibPeces(){
  const brilla = !!G.N.brilla;
  for(const p of G.peces){
    if(p.tipo==="banco") for(const f of p.peces) pez(f.x, f.y, .55, (f.vx>=0?1:-1), p.col[0], p.col[1], { brilla });
    if(p.tipo==="gloton"){ pez(p.x, p.y, 1.25*p.tam, p.dir||1, "#ff9f43", "#ffe6b0", { boca: p.ñam>0 ? 1 : .3+Math.sin(G.reloj*6)*.2, brilla }); if(p.susto>0){ ctx.font = `700 12px ${TXT}`; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("😆", p.x, p.y-22); } }
    if(p.tipo==="tortuga" && p.espera<=0){ ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir,1); const al = Math.sin(G.reloj*3)*.4;
      ctx.fillStyle = "#7cc48a"; [[14,-14,al],[14,14,-al],[-18,-12,-al],[-18,12,al]].forEach(([x,y,a])=>{ ctx.save(); ctx.translate(x,y); ctx.rotate(a + (y<0?-.5:.5)); ctx.beginPath(); ctx.ellipse(0,0,14,6,0,0,7); ctx.fill(); ctx.restore(); });
      ctx.fillStyle = "#7cc48a"; ctx.beginPath(); ctx.ellipse(36,0,10,8,0,0,7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(40,-2,1.8,0,7); ctx.fill();
      ctx.fillStyle = "#5a8f4a"; ctx.beginPath(); ctx.ellipse(0,0,30,20,0,0,7); ctx.fill(); ctx.strokeStyle = "#3f6b34"; ctx.lineWidth = 2; for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.arc(i*12,0,7,0,7); ctx.stroke(); }
      ctx.restore(); }
    if(p.tipo==="globo"){ ctx.save(); ctx.translate(p.x, p.y); const rr = p.r;
      if(brilla){ ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 10; }
      ctx.fillStyle = "#ffd966"; ctx.beginPath(); ctx.arc(0,0,rr,0,7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff4c4"; ctx.beginPath(); ctx.ellipse(0,rr*.35,rr*.7,rr*.45,0,0,7); ctx.fill();
      if(p.infla>.2){ ctx.strokeStyle = "#b8860b"; ctx.lineWidth = 2; for(let i=0;i<14;i++){ const a = i/14*Math.PI*2; ctx.beginPath(); ctx.moveTo(Math.cos(a)*rr, Math.sin(a)*rr); ctx.lineTo(Math.cos(a)*(rr+6*p.infla), Math.sin(a)*(rr+6*p.infla)); ctx.stroke(); } }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(rr*.35,-rr*.25,4,0,7); ctx.arc(-rr*.1,-rr*.3,4,0,7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(rr*.38,-rr*.25,2,0,7); ctx.arc(-rr*.07,-rr*.3,2,0,7); ctx.fill();
      ctx.fillStyle = "#e07b39"; ctx.beginPath(); ctx.arc(rr*.15, rr*.1, 2.4+p.infla*1.5, 0, 7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="medusa"){ ctx.save(); ctx.translate(p.x, p.y); const pul = Math.max(0, Math.sin(p.t*2.2)), w = 22 - pul*4, h = 16 + pul*3;
      ctx.globalAlpha = .85; if(brilla || G.N.oscuro){ ctx.shadowColor = "#d38bff"; ctx.shadowBlur = 16; }
      const gr = ctx.createRadialGradient(0,-4,2,0,0,w); gr.addColorStop(0,"#ffd6ff"); gr.addColorStop(1,"#b06cff"); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(0,0,w,h,0,Math.PI,0); ctx.quadraticCurveTo(0,6,-w,0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(214,160,255,.8)"; ctx.lineWidth = 2; for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.moveTo(i*7,2); for(let k=1;k<6;k++) ctx.lineTo(i*7 + Math.sin(G.reloj*4 + k + i)*4, 2 + k*8); ctx.stroke(); }
      ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(-6,-4,1.6,0,7); ctx.arc(6,-4,1.6,0,7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    if(p.tipo==="pulpo"){ ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = "#e0607e";
      for(let i=0;i<6;i++){ ctx.strokeStyle = "#e0607e"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-15+i*6, 4); ctx.quadraticCurveTo(-20+i*8 + Math.sin(G.reloj*4+i)*8, 20, -24+i*10, 28 + Math.sin(G.reloj*3+i)*4); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0,-8,20,18,0,0,7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-7,-8,5,0,7); ctx.arc(7,-8,5,0,7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(-6,-7,2.5,0,7); ctx.arc(8,-7,2.5,0,7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="morena" && p.sale>0){ const hx = p.hx + p.lado*p.sale*110; ctx.save(); ctx.strokeStyle = "#6b8f3a"; ctx.lineWidth = 18; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(p.hx, p.hy); for(let k=0;k<=1;k+=.1) ctx.lineTo(lerp(p.hx,hx,k), p.hy + Math.sin(k*8 + G.reloj*6)*6); ctx.stroke();
      ctx.fillStyle = "#7ea648"; ctx.beginPath(); ctx.ellipse(hx, p.hy, 16, 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hx+p.lado*4, p.hy-5, 3, 0, 7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(hx+p.lado*5, p.hy-5, 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = "#3a1a1a"; ctx.beginPath(); ctx.ellipse(hx+p.lado*12, p.hy+3, 5, 3+Math.abs(Math.sin(G.reloj*5))*2, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="rape"){ ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir,1);
      const lx = 30, ly = -40 + Math.sin(G.reloj*2)*4; ctx.strokeStyle = "#5a4a7a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8,-20); ctx.quadraticCurveTo(24,-46,lx,ly); ctx.stroke();
      const gl = ctx.createRadialGradient(lx,ly,0,lx,ly,22); gl.addColorStop(0,"rgba(255,250,180,1)"); gl.addColorStop(1,"rgba(255,250,180,0)"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx,ly,22,0,7); ctx.fill();
      ctx.fillStyle = "#3a2f5a"; ctx.beginPath(); ctx.ellipse(0,0,34,26,0,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-30,0); ctx.lineTo(-50,-14); ctx.lineTo(-50,14); ctx.fill();
      const boca = p.ataca>0 ? 12 : 5; ctx.fillStyle = "#14102a"; ctx.beginPath(); ctx.ellipse(22,8,12,boca,0,0,7); ctx.fill();
      ctx.fillStyle = "#fff"; for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(13+i*4, 8-boca+1); ctx.lineTo(15+i*4, 8-boca+6); ctx.lineTo(17+i*4, 8-boca+1); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(12,-10,5,0,7); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(13,-10,2.6,0,7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="caballito"){ ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = "#ffb84a"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0,-20); ctx.quadraticCurveTo(10,0,0,16); ctx.quadraticCurveTo(-8,26,2,28); ctx.stroke();
      ctx.fillStyle = "#ffb84a"; ctx.beginPath(); ctx.ellipse(-2,-24,8,6,-.3,0,7); ctx.fill(); ctx.fillRect(-14,-26,8,4); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(0,-25,1.5,0,7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="cangrejo"){ ctx.save(); ctx.translate(p.x, p.y); const k = Math.sin(G.reloj*12)*2; ctx.strokeStyle = "#e2483d"; ctx.lineWidth = 2.5; for(let i=-1;i<=1;i+=2) for(let j=0;j<3;j++){ ctx.beginPath(); ctx.moveTo(i*8,0); ctx.lineTo(i*(16+j*3), 6+k*(j%2?1:-1)); ctx.stroke(); }
      ctx.fillStyle = "#ff5a4a"; ctx.beginPath(); ctx.ellipse(0,-2,13,8,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(-16,-10,5,0,7); ctx.arc(16,-10,5,0,7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-4,-10,2.5,0,7); ctx.arc(4,-10,2.5,0,7); ctx.fill(); ctx.restore(); }
    if(p.tipo==="estrellam"){ ctx.fillStyle = "#ff8a5a"; estrella(p.x, p.y, 6); }
    if(p.tipo==="delfin"){ ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir,1); ctx.rotate(Math.sin(p.t*3)*.15);
      ctx.fillStyle = "#8fb3d9"; ctx.beginPath(); ctx.ellipse(0,0,42,15,0,0,7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-36,0); ctx.lineTo(-58,-12); ctx.lineTo(-52,0); ctx.lineTo(-58,12); ctx.fill(); ctx.beginPath(); ctx.moveTo(-4,-12); ctx.lineTo(-14,-28); ctx.lineTo(8,-12); ctx.fill();
      ctx.beginPath(); ctx.ellipse(44,4,10,4,.1,0,7); ctx.fill(); ctx.fillStyle = "#dfeefc"; ctx.beginPath(); ctx.ellipse(6,6,30,7,0,0,Math.PI); ctx.fill(); ctx.fillStyle = "#1E1528"; ctx.beginPath(); ctx.arc(28,-3,2.2,0,7); ctx.fill(); ctx.restore(); }
  }
}
function estrella(x,y,r){ ctx.beginPath(); for(let i=0;i<5;i++){ const a=i*1.2566-1.5708, a2=a+.6283; ctx.lineTo(x+Math.cos(a)*r*2,y+Math.sin(a)*r*2); ctx.lineTo(x+Math.cos(a2)*r*.8,y+Math.sin(a2)*r*.8); } ctx.fill(); }
function dibBurbujas(){
  for(const b of G.burbujas){
    ctx.save(); ctx.translate(b.x, b.y); const w = 1 + Math.sin(b.t*5)*.05;
    if(b.tipo==="dorada" || G.N.oscuro || G.N.brilla){ ctx.fillStyle = b.tipo==="dorada" ? "rgba(255,211,107,.28)" : "rgba(160,255,255,.18)"; ctx.beginPath(); ctx.arc(0,0,b.r*1.45,0,7); ctx.fill(); }
    const gr = ctx.createRadialGradient(-b.r*.3,-b.r*.3,1,0,0,b.r);
    if(b.tipo==="dorada"){ gr.addColorStop(0,"rgba(255,250,200,.95)"); gr.addColorStop(1,"rgba(255,200,60,.55)"); }
    else if(b.tipo==="arcoiris"){ gr.addColorStop(0,"rgba(255,255,255,.9)"); gr.addColorStop(.5,`hsla(${(G.reloj*200)%360},90%,70%,.55)`); gr.addColorStop(1,`hsla(${(G.reloj*200+120)%360},90%,70%,.55)`); }
    else { gr.addColorStop(0,"rgba(255,255,255,.75)"); gr.addColorStop(.7,"rgba(200,240,255,.18)"); gr.addColorStop(1,"rgba(220,250,255,.5)"); }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0,0,b.r*w,b.r/w,0,0,7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(-b.r*.38,-b.r*.4,b.r*.22,b.r*.13,-.6,0,7); ctx.fill();
    if(b.tipo==="dorada"){ ctx.fillStyle = "#b8860b"; ctx.font = `700 ${b.r}px ${TXT}`; ctx.textAlign = "center"; ctx.fillText("★",0,b.r*.35); }
    ctx.restore();
  }
}
function dibAchi(){
  const A = G.achi, d = A.dir, t = G.reloj, nada = Math.hypot(A.vx,A.vy) > 30;
  ctx.save(); ctx.translate(A.x, A.y);
  if(A.aturde>0) ctx.translate(Math.sin(t*60)*3, 0);
  if(A.iman>0){ ctx.strokeStyle = `hsla(${(t*200)%360},90%,70%,.5)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0,-6,46+Math.sin(t*8)*4,0,7); ctx.stroke(); }
  if(A.impulso>0){ ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(-d*(40+i*10), -14+i*8); ctx.lineTo(-d*(80+i*14), -14+i*8); ctx.stroke(); } }
  ctx.scale(d,1);
  // cuerpo horizontal con neopreno
  const pat = Math.sin(t*(nada?12:5))*.45;
  ctx.lineCap = "round";
  // piernas y aletas
  [[-1,pat],[1,-pat]].forEach(([k,a])=>{ ctx.save(); ctx.translate(-34, 6+k*3); ctx.rotate(a*.6); ctx.strokeStyle = "#2a2f5a"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-26,0); ctx.stroke();
    ctx.fillStyle = "#F0508C"; ctx.beginPath(); ctx.moveTo(-24,-6); ctx.lineTo(-48,-12+a*6); ctx.lineTo(-48,12+a*6); ctx.lineTo(-24,6); ctx.fill(); ctx.restore(); });
  // tronco
  ctx.fillStyle = "#2a2f5a"; ctx.beginPath(); ctx.ellipse(-14, 4, 28, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#F0508C"; ctx.fillRect(-30, -2, 30, 4);
  // botella de aire
  ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.roundRect(-30, -18, 26, 10, 5); ctx.fill(); ctx.fillStyle = "#c9962a"; ctx.fillRect(-6,-16,4,6);
  // brazo hacia delante
  ctx.strokeStyle = "#2a2f5a"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(26 + Math.sin(t*6)*4, 10); ctx.stroke(); ctx.fillStyle = "#f3cdb2"; ctx.beginPath(); ctx.arc(28 + Math.sin(t*6)*4, 10, 5, 0, 7); ctx.fill();
  // cabeza (siempre derecha)
  ctx.scale(d,1);
  const img = cabeza(A.exp), s = .42, hx = d*12, hy = -14;
  ctx.save(); ctx.translate(hx, hy); if(d<0) ctx.scale(-1,1);
  if(img.complete && img.naturalWidth) ctx.drawImage(img, -80*s, -96*s, 160*s, 136*s);
  // gafas de buceo y tubo
  ctx.fillStyle = "rgba(127,211,255,.5)"; ctx.strokeStyle = "#1E1528"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.roundRect(-44*s, -14*s, 88*s, 32*s, 14*s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(-24*s, -6*s, 10*s, 4*s, -.3, 0, 7); ctx.fill();
  ctx.strokeStyle = "#1E1528"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-48*s, 0); ctx.quadraticCurveTo(-60*s, -40*s, -48*s, -70*s); ctx.moveTo(48*s, 0); ctx.quadraticCurveTo(60*s, -40*s, 48*s, -70*s); ctx.stroke();
  ctx.strokeStyle = "#F0508C"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(44*s, 6*s); ctx.quadraticCurveTo(64*s, 6*s, 64*s, -24*s); ctx.lineTo(64*s, -64*s); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function dibLuz(){
  // rayos de sol que se mueven
  const N = G.N, t = G.reloj; if(N.luz<.3) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for(let i=0;i<5;i++){ const x = (i*110 + Math.sin(t*.3+i)*40) % (W+100) - 30, w = 30 + (i%3)*16;
    const gr = ctx.createLinearGradient(0,SUP,0,FONDO); gr.addColorStop(0, `rgba(255,255,255,${.12*N.luz})`); gr.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x, SUP); ctx.lineTo(x+w, SUP); ctx.lineTo(x+w+80, FONDO); ctx.lineTo(x+40, FONDO); ctx.fill(); }
  ctx.restore();
}
function algas(){
  if(G.N.id!=="algas") return; const t = G.reloj;
  [[40,"#3f8f4a",420],[120,"#4fa35a",360],[220,"#3a7f45",300],[340,"#4fa35a",400],[440,"#3f8f4a",440]].forEach(([x,col,h],i)=>{
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, FONDO+6);
    for(let k=0;k<=12;k++){ const y = FONDO - k/12*h; ctx.lineTo(x + Math.sin(t*1.2 + k*.5 + i)*k*1.6, y); } ctx.stroke();
    ctx.fillStyle = col; for(let k=2;k<12;k+=2){ const y = FONDO - k/12*h, xx = x + Math.sin(t*1.2 + k*.5 + i)*k*1.6; ctx.beginPath(); ctx.ellipse(xx+8, y, 12, 4, .5+Math.sin(t+k)*.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(xx-8, y-10, 12, 4, -.5+Math.sin(t+k)*.2, 0, 7); ctx.fill(); }
  });
}
function oscuridad(){
  const N = G.N; if(!N.oscuro && !N.brilla) return;
  const A = G.achi, rr = N.oscuro || 190;
  const c = oscuridad.c || (oscuridad.c = document.createElement("canvas")); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = N.oscuro ? "rgba(2,4,12,.93)" : "rgba(2,3,14,.6)"; g.fillRect(0,0,W,H);
  g.globalCompositeOperation = "destination-out";
  const hole = (x,y,r,a)=>{ const gr = g.createRadialGradient(x,y,r*.3,x,y,r); gr.addColorStop(0,`rgba(0,0,0,${a})`); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  hole(A.x + A.dir*30, A.y, rr, 1);
  G.burbujas.forEach(b=>hole(b.x, b.y, b.r*2.2, .8));
  G.peces.forEach(p=>{ if(p.tipo==="medusa") hole(p.x, p.y, 46, .9); if(p.tipo==="rape"){ hole(p.x + p.dir*30, p.y-40, 60, 1); } if(p.tipo==="banco" && N.brilla) p.peces.forEach(f=>hole(f.x,f.y,16,.7)); if(p.tipo==="globo" && N.brilla) hole(p.x,p.y,36,.7); });
  ctx.drawImage(c, 0, 0, W, H);
}
function dibTinta(){
  for(const t of G.tinta){ const k = t.t/t.vida, a = k<.1 ? k/.1 : 1-(k-.1)/.9;
    for(let i=0;i<7;i++){ ctx.fillStyle = `rgba(20,10,30,${.55*a})`; ctx.beginPath(); ctx.arc(t.x + Math.cos(i*1.3)*30*(1+k*2), t.y + Math.sin(i*1.7)*24*(1+k*2), 30*(1+k*1.6), 0, 7); ctx.fill(); } }
}
function particulas(){
  for(const p of G.part){ const k = p.t/p.vida; ctx.globalAlpha = Math.max(0, 1-k);
    if(p.tipo==="gota" || p.tipo==="burbujita"){ ctx.strokeStyle = p.col || "rgba(255,255,255,.8)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y + (p.tipo==="burbujita"?Math.sin(p.t*8)*2:0), p.r, 0, 7); ctx.stroke(); }
    if(p.tipo==="pop"){ ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; for(let i=0;i<6;i++){ const a = i*1.047; ctx.beginPath(); ctx.moveTo(p.x+Math.cos(a)*p.r*.6, p.y+Math.sin(a)*p.r*.6); ctx.lineTo(p.x+Math.cos(a)*p.r*(1+k), p.y+Math.sin(a)*p.r*(1+k)); ctx.stroke(); } }
    if(p.tipo==="txt"){ ctx.font = `700 16px ${TXT}`; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "#1E1528"; ctx.strokeText(p.txt, p.x, p.y); ctx.fillStyle = p.col; ctx.fillText(p.txt, p.x, p.y); }
  }
  ctx.globalAlpha = 1;
}
let hudC = null, hudK = "";
function hud(){
  const N = G.N, a0 = G.aire/100, k = [Math.min(G.cuenta,N.meta), Math.ceil(G.aire), a0<.2 && ((G.reloj*3)|0)%2, G.combo>=3?G.combo:0, G.achi.montada>0?G.achi.montada.toFixed(1):0, N.nom, esc].join("|");
  if(!hudC){ hudC = document.createElement("canvas"); }
  if(k!==hudK){ hudK = k; hudC.width = Math.round(W*esc); hudC.height = Math.round(84*esc); const real = ctx; ctx = hudC.getContext("2d"); ctx.setTransform(esc,0,0,esc,0,0); ctx.clearRect(0,0,W,84); try{ hudDibujar(); } finally { ctx = real; } }
  ctx.drawImage(hudC, 0, 0, W, 84);
}
function hudDibujar(){
  const N = G.N;
  ctx.fillStyle = "rgba(10,20,50,.6)"; ctx.beginPath(); ctx.roundRect(10, 8, W-20, 48, 16); ctx.fill();
  // burbujas atrapadas
  ctx.textAlign = "left"; ctx.font = `700 20px ${TXT}`; ctx.fillStyle = "#e8fbff"; ctx.fillText(`🫧 ${Math.min(G.cuenta,N.meta)}/${N.meta}`, 22, 34);
  ctx.font = `700 11px ${TXT}`; ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillText(`${N.emo} ${N.nom}`, 22, 50);
  // aire
  const x = W-196, y = 20, w = 170; ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.roundRect(x, y, w, 16, 8); ctx.fill();
  const a = G.aire/100, col = a>.5 ? "#5ad1ff" : a>.2 ? "#ffd36b" : "#ff5a6a";
  ctx.fillStyle = col; if(a>0){ ctx.beginPath(); ctx.roundRect(x, y, Math.max(8,w*a), 16, 8); ctx.fill(); }
  ctx.fillStyle = "#fff"; ctx.font = `700 11px ${TXT}`; ctx.textAlign = "center"; ctx.fillText(a<.2 && ((G.reloj*3)|0)%2 ? "¡POCO AIRE!" : `AIRE ${Math.ceil(G.aire)}%`, x+w/2, y+12);
  if(G.combo>=3){ ctx.font = `700 13px ${TXT}`; ctx.fillStyle = "#ffd36b"; ctx.fillText(`racha ×${G.combo}`, W/2, 74); }
  if(G.achi.montada>0){ ctx.font = `700 12px ${TXT}`; ctx.fillStyle = "#c6f24e"; ctx.fillText(`🐢 ${G.achi.montada.toFixed(1)}s`, W-110, 50); }
}
function carteles(){
  const c = G.cartel; if(!c) return;
  const k = c.t, s = k<.2 ? .4+ease(k/.2)*.75 : 1.15-(k-.2)*.08, a = k<1.3 ? 1 : 1-(k-1.3)/.5;
  ctx.save(); ctx.globalAlpha = Math.max(0,a); ctx.translate(W/2, H*.36); ctx.scale(s,s); ctx.rotate(-.04);
  const fs = c.chico ? 24 : 40; ctx.font = `700 ${fs}px ${TXT}`; ctx.textAlign = "center";
  const gr = ctx.createLinearGradient(0,-fs,0,4); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.5,"#9ff0ff"); gr.addColorStop(1,"#5ad1a0");
  ctx.lineWidth = 9; ctx.strokeStyle = "#0c2340"; ctx.strokeText(c.txt,0,0); ctx.fillStyle = gr; ctx.fillText(c.txt,0,0);
  if(c.sub){ ctx.font = `700 16px ${TXT}`; ctx.lineWidth = 5; ctx.strokeText(c.sub,0,28); ctx.fillStyle = "#fff"; ctx.fillText(c.sub,0,28); }
  ctx.restore();
}
function dibCorriente(){ const t = G.reloj, d = G.corr||1; ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2; ctx.beginPath();
  for(let i=0;i<12;i++){ const y = SUP+40+i*((FONDO-SUP-60)/12), x = ((i*97 + d*t*G.N.corriente*1.4) % (W+120) + W+120) % (W+120) - 60; ctx.moveTo(x, y); ctx.lineTo(x - d*40, y); ctx.moveTo(x-d*32, y-5); ctx.lineTo(x-d*40, y); ctx.lineTo(x-d*32, y+5); } ctx.stroke(); }
function dibujar(){
  if(!G || !ctx) return;
  ctx.setTransform(esc,0,0,esc,0,0); ctx.save();
  if(G.shake>0) ctx.translate((R()-.5)*G.shake, (R()-.5)*G.shake);
  if(fondo) ctx.drawImage(fondo, 0, 0, W, H);
  // superficie que se mueve
  ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2; ctx.beginPath(); for(let x=0;x<=W;x+=10) ctx.lineTo(x, SUP + Math.sin(x*.06 + G.reloj*2)*3); ctx.stroke();
  dibLuz(); algas();
  if(G.N.corriente) dibCorriente();
  dibPeces(); dibBurbujas(); dibAchi(); dibTinta(); particulas();
  oscuridad();
  if(G.N.oscuro || G.N.brilla){ dibBurbujas(); } // que las burbujas se vean sobre la oscuridad
  ctx.restore();
  if(G.fase!=="menu"){ hud(); carteles(); }
  if(G.dedo && G.fase==="juego"){ ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(G.dedo.x, G.dedo.y, 16, 0, 7); ctx.stroke(); }
}
function bucle(ts){
  raf = requestAnimationFrame(bucle);
  if(!G || G.pausa){ ultimo = ts; return; }
  const dt = Math.min(.1, (ts-(ultimo||ts))/1000); ultimo = ts;
  if(G.fase==="menu"){ G.reloj += dt; G.achi.x = W/2 + Math.sin(G.reloj*.8)*120; G.achi.dir = Math.cos(G.reloj*.8)>=0?1:-1; G.achi.y = 300 + Math.sin(G.reloj*1.6)*30; peces(dt); G.part = G.part.filter(p=>{ p.t+=dt; p.x+=(p.vx||0)*dt; p.y+=(p.vy||0)*dt; return p.t<p.vida; }); if(R()<dt*2) soltarBurbuja(ventosDe(G.N)[(R()*3)|0], FONDO-4); G.burbujas.forEach(b=>{ b.t+=dt; b.y+=b.vy*dt; }); G.burbujas = G.burbujas.filter(b=>b.y>SUP); }
  else { const n = Math.ceil(dt/(1/120)); for(let i=0;i<n;i++) paso(dt/n); }
  dibujar();
}

/* ---------- pantalla, menú y controles ---------- */
function ajustar(){
  const pant = document.querySelector("#bu .pl-pant"); if(!pant || !cvs) return;
  const r = pant.getBoundingClientRect(), k = Math.min(r.width/W, r.height/H);
  cvs.style.width = Math.floor(W*k)+"px"; cvs.style.height = Math.floor(H*k)+"px";
  esc = k*Math.min(1.5, devicePixelRatio||1); cvs.width = Math.round(W*esc); cvs.height = Math.round(H*esc);
  fondo = pintarFondo(G ? G.N : NIVELES[0], esc);
}
function quien(){ return (yo==="Vale"||yo==="Achi") ? yo : "Achi"; }
function log(){ return S.buceo || []; }
function estrellasDe(n, q){ return log().filter(r=>r.n===n && (!q || r.q===q)).reduce((m,r)=>Math.max(m,r.est||0),0); }
function abierto(n){ return n===0 || estrellasDe(n-1) > 0; }   // el progreso es de la casa: lo que pasa una lo abre para las dos
function menuHTML(){
  const q = quien();
  return `<div class="pl-menu-in bu-menu">
    <div class="bu-logo"><span>VACHI · BAJO EL MAR</span><b>Achi bucea</b><small>atrapa burbujas antes de que se acabe el aire</small></div>
    <div class="bu-mapa">${NIVELES.map((N,i)=>{ const ok = abierto(i), e = estrellasDe(i);
      return `<button class="bu-niv${ok?"":" bu-cerrado"}" ${ok?`onclick="BUjugar(${i})"`:"disabled"} style="--a:${N.agua[0]};--b:${N.agua[2]}">
        <i>${ok?N.emo:"🔒"}</i><span><b>${i+1}. ${N.nom}</b><small>${ok?N.sub:"supera el nivel anterior"}</small></span><em>${ok?("🫧".repeat(e)+"<u>"+"○".repeat(3-e)+"</u>"):""}</em></button>`; }).join("")}</div>
    <details class="pl-como"><summary>¿Cómo se juega?</summary>
      <p>Toca y arrastra en el agua: Achi nada hacia tu dedo. 💨 es un impulso rápido. Con teclado: flechas y espacio.</p>
      <p>Cada burbuja da aire. 🌕 Dorada = 3 · 🌈 arcoíris = imán de burbujas.<br>🐟 Los bancos de peces se asustan · 🐠 el glotón se come tus burbujas (hazle cosquillas y las suelta) · 🐢 súbete a la tortuga · 🐬 el delfín te da aire · 🐡 pez globo, 🪼 medusas, morenas y el rape te quitan aire · 🐙 el pulpo suelta tinta.</p>
      <p>Cada nivel nuevo superado da 2🪙 a quien lo juega, y 1🪙 más con tres burbujas de nota.</p></details>
    <div class="po-quien">Bucea <b>Achi</b> · juegas tú, <b>${q}</b></div>
  </div>`;
}
function abrir(){
  if(document.getElementById("bu")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="pl bu" id="bu">
    <div class="pl-top"><button class="pl-b" onclick="BUsalir()" aria-label="Salir">✕</button><span>🤿 Achi bucea</span><button class="pl-b" id="buPausa" onclick="BUpausa()" aria-label="Pausa">⏸</button></div>
    <div class="pl-pant"><canvas id="buCv" style="touch-action:none"></canvas><div class="pl-menu" id="buMenu"></div><div class="pl-fin" id="buFin" hidden></div></div>
    <div class="pl-ctrl bu-ctrl" id="buCtrl"><div class="bu-ayuda">👆 Arrastra el dedo por el agua y Achi te sigue</div><button data-k="impulso" class="bu-imp">💨</button></div></div>`);
  document.body.classList.add("pl-abierto");
  cvs = document.getElementById("buCv"); ctx = cvs.getContext("2d");
  const punto = e=>{ const rc = cvs.getBoundingClientRect(); return { x:(e.clientX-rc.left)/rc.width*W, y:(e.clientY-rc.top)/rc.height*H }; };
  // se puede arrastrar en toda la pantalla de juego, no solo sobre el dibujo (Achi, 17 dic)
  const zona = document.querySelector("#bu .pl-pant"); zona.style.touchAction = "none";
  const enJuego = e => G && (G.fase==="juego" || G.fase==="intro") && !e.target.closest(".pl-menu,.pl-fin,button");
  const dentro = q => ({ x:cl(q.x, 0, W), y:cl(q.y, 0, H) });
  zona.addEventListener("pointerdown", e=>{ if(!enJuego(e)) return; e.preventDefault(); G.dedo = dentro(punto(e)); try{ zona.setPointerCapture(e.pointerId); }catch(_){} });
  zona.addEventListener("pointermove", e=>{ if(G && G.dedo) G.dedo = dentro(punto(e)); });
  const suelta = ()=>{ if(G) G.dedo = null; };
  zona.addEventListener("touchmove", e=>{ if(G && G.dedo) e.preventDefault(); }, { passive:false });
  zona.addEventListener("pointerup", suelta); zona.addEventListener("pointercancel", suelta); zona.addEventListener("lostpointercapture", suelta);
  const ctrl = document.getElementById("buCtrl");
  ctrl.addEventListener("pointerdown", e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; e.preventDefault(); b.classList.add("ap"); G && G.cola.push(b.dataset.k); });
  ctrl.addEventListener("pointerup", e=>{ const b = e.target.closest("button[data-k]"); if(b) b.classList.remove("ap"); });
  addEventListener("keydown", tecla); addEventListener("keyup", tecla); addEventListener("resize", ajustar);
  document.addEventListener("visibilitychange", ocultar);
  menu(); ultimo = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
}
function menu(){
  const m = document.getElementById("buMenu"); m.innerHTML = menuHTML(); m.hidden = false;
  document.getElementById("buFin").hidden = true; document.getElementById("bu").classList.add("en-menu");
  G = nuevaPartida(0); G.fase = "menu"; ajustar();
}
const MAP = { ArrowLeft:"l", ArrowRight:"r", ArrowUp:"u", ArrowDown:"d", a:"l", d:"r", w:"u", s:"d" };
function tecla(e){
  if(!document.getElementById("bu")) return;
  if(MAP[e.key]){ teclas[MAP[e.key]] = e.type==="keydown"?1:0; e.preventDefault(); }
  else if(e.key===" " && e.type==="keydown" && !e.repeat){ G && G.cola.push("impulso"); e.preventDefault(); }
  else if(e.key==="Escape" && e.type==="keydown") BUpausa();
}
function ocultar(){ if(document.hidden && G && G.fase==="juego" && !G.pausa) BUpausa(); }
function terminar(){
  const q = quien(), gano = G.fase==="gana", e = gano ? estrellas() : 0, n = G.n;
  const antes = estrellasDe(n, q);
  S.buceo = log(); S.buceo.push({ id:uid(), q, n, est:e, cuenta:G.cuenta, f:hoy() });
  if(S.buceo.length>80) S.buceo = S.buceo.slice(-80);
  let premio = "", fichas = 0;
  if(gano && antes===0) fichas += 2;
  if(gano && e===3 && antes<3) fichas += 1;
  if(fichas && typeof darPuntos==="function"){ darPuntos(q, fichas, `Buceo: ${G.N.nom} 🤿`, "juego"); premio = `<div class="pl-premio">+${fichas}🪙 fichas para ${q}</div>`; }
  try{ guardar(); }catch(err){}
  const sig = n+1 < NIVELES.length && gano;
  const f = document.getElementById("buFin");
  f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">${gano ? (n===NIVELES.length-1 ? "¡Encontrasteis el tesoro del jardín de corazones! 💗" : "¡Nivel superado! 🫧") : "¡Achi necesita aire! 🫁"}</div>
    <div class="bu-fin-e">${gano ? "🫧".repeat(e) + "<u>" + "○".repeat(3-e) + "</u>" : "🤿"}</div>
    <div class="pl-fin-s">${G.cuenta} de ${G.N.meta} burbujas · aire ${Math.ceil(G.aire)}%${gano?"":"<br>Truco: las burbujas grandes dan más aire y el delfín te regala aire."}</div>${premio}
    <div class="pl-fin-b">${sig ? `<button class="pl-go" onclick="BUjugar(${n+1})">Siguiente: ${NIVELES[n+1].emo} ${NIVELES[n+1].nom}</button>` : `<button class="pl-go" onclick="BUjugar(${n})">Otra vez 🔁</button>`}
      ${sig ? `<button class="pl-sec-b" onclick="BUjugar(${n})">Repetir</button>` : ""}<button class="pl-sec-b" onclick="BUmenu()">Niveles</button><button class="pl-sec-b" onclick="BUsalir()">Salir</button></div></div>`;
  f.hidden = false;
}
window.BUabrir = abrir;
window.BUjugar = n=>{ document.getElementById("buMenu").hidden = true; document.getElementById("buFin").hidden = true; document.getElementById("bu").classList.remove("en-menu");
  G = nuevaPartida(n); G.cartel = { txt:NIVELES[n].nom.toUpperCase(), sub:`atrapa ${NIVELES[n].meta} burbujas`, t:0, chico:1 }; ajustar(); sonar("abrir"); };
window.BUmenu = ()=>menu();
window.BUpausa = ()=>{ if(!G || G.fase==="menu") return; G.pausa = !G.pausa; const b = document.getElementById("buPausa"); if(b) b.textContent = G.pausa?"▶":"⏸";
  const f = document.getElementById("buFin");
  if(G.pausa){ f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">Achi descansa 🐚</div><div class="pl-fin-b"><button class="pl-go" onclick="BUpausa()">Seguir buceando</button><button class="pl-sec-b" onclick="BUmenu()">Niveles</button><button class="pl-sec-b" onclick="BUsalir()">Salir</button></div></div>`; f.hidden = false; }
  else f.hidden = true; };
window.BUsalir = ()=>{ cancelAnimationFrame(raf); G = null; document.getElementById("bu")?.remove(); document.body.classList.remove("pl-abierto");
  removeEventListener("keydown", tecla); removeEventListener("keyup", tecla); removeEventListener("resize", ajustar); document.removeEventListener("visibilitychange", ocultar);
  for(const k in teclas) teclas[k] = 0; if(vista==="juegos") pintar(); };
window.BUprueba = ()=>G;

/* ---------- casillas en Juegos (portera y buceo, una al lado de otra) ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const bj = V.juegos; if(!bj) return;
  V.juegos = ()=>{
    const h = bj();
    const rp = (S.portera||[]).reduce((m,r)=>Math.max(m,r.paradas),0), nb = NIVELES.filter((_,i)=>estrellasDe(i)>0).length;
    const fila = `<div class="jn-fila">
      ${typeof POabrir==="function" ? `<button class="jn-tile jn-po" onclick="POabrir()"><svg viewBox="-80 -96 160 136">${modeloSVG("Vale","celebra")}</svg><b>¡Parada, Vale!</b><small>portera de hockey · récord ${rp}</small><i>🥅</i></button>` : ""}
      <button class="jn-tile jn-bu" onclick="BUabrir()"><svg viewBox="-80 -96 160 136">${modeloSVG("Achi","feliz")}</svg><b>Achi bucea</b><small>burbujas y peces · ${nb}/${NIVELES.length} niveles</small><i>🫧</i></button></div>`;
    const k = h.indexOf('class="pl-tile"');
    if(k>=0){ const fin = h.indexOf("</button>", k) + 9; return h.slice(0,fin) + fila + h.slice(fin); }
    return fila + h;
  };
});

document.head.insertAdjacentHTML("beforeend", `<style>
.bu{background:radial-gradient(120% 80% at 50% 0%,#1f6fa8,#0a1a33 70%)}
.bu-logo{text-align:center;font-family:Fredoka,sans-serif;line-height:1}.bu-logo span{display:block;font-size:12px;letter-spacing:4px;color:#9ff0ff}
.bu-logo b{display:block;font-size:40px;margin-top:4px;background:linear-gradient(180deg,#fff,#9ff0ff 55%,#5ad1a0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #13709c)}
.bu-logo small{display:block;font-family:'Plus Jakarta Sans';font-size:12px;opacity:.75;margin-top:6px}
.bu-mapa{display:flex;flex-direction:column;gap:8px;margin-top:14px}
.bu-niv{display:flex;align-items:center;gap:10px;text-align:left;border:0;border-radius:16px;padding:10px 12px;color:#fff;background:linear-gradient(100deg,var(--a),var(--b));box-shadow:0 4px 0 rgba(0,0,0,.25)}
.bu-niv i{font-style:normal;font-size:24px;width:38px;height:38px;display:grid;place-items:center;background:rgba(255,255,255,.2);border-radius:50%;flex:none}
.bu-niv span{flex:1;min-width:0}.bu-niv b{display:block;font-family:Fredoka;font-size:16px}.bu-niv small{font-size:11px;opacity:.85}
.bu-niv em{font-style:normal;font-size:13px;white-space:nowrap}.bu-niv em u,.bu-fin-e u{text-decoration:none;opacity:.5}
.bu-cerrado{filter:grayscale(.8);opacity:.55}
.bu-fin-e{font-size:30px;margin:8px 0}
.bu-ctrl{align-items:center}
.bu-ayuda{flex:1;font-size:13px;opacity:.8;text-align:center}
.bu-imp{width:68px;height:68px;border-radius:50%;font-size:28px;background:linear-gradient(180deg,#9ff0ff,#2f86c9)!important}
.jn-fila{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}
.jn-tile{position:relative;overflow:hidden;border:0;border-radius:20px;padding:10px 12px 12px;color:#fff;text-align:left;display:flex;flex-direction:column;box-shadow:0 8px 20px rgba(30,40,90,.28)}
.jn-tile svg{width:64px;height:54px;margin-bottom:2px}.jn-tile b{font-family:Fredoka;font-size:17px;line-height:1.1}.jn-tile small{font-size:11px;opacity:.85;margin-top:2px}
.jn-tile i{position:absolute;right:10px;top:8px;font-style:normal;font-size:26px;animation:pl-late 1.8s ease-in-out infinite}
.jn-po{background:radial-gradient(120% 140% at 0% 0%,#a5d12f,#2563ad 60%,#16204a)}
.jn-bu{background:radial-gradient(120% 140% at 0% 0%,#4fd1e0,#13709c 60%,#0a1f3d)}
</style>`);
})();
