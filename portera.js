/* =====================================================================
   Vachi · ¡Parada, Vale!  (juego de portera de hockey)
   Vale en la portería con su camiseta del 1. Achi tira desde el área
   y Vale se mueve, salta y se estira para parar las bolas.
   Niveles que suben solos, tiros con efecto, vaselinas, dobles,
   bola dorada y bola corazón. Récord y fichas 🪙 para la tiendita.
   ===================================================================== */
(function(){
const W = 480, H = 540, GY = 404;               // GY = línea de gol (suelo de la portería)
const PX0 = 66, PX1 = 414, LARG = 196;          // postes y larguero
const TXT = "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif";
const lerp = (a,b,t)=>a+(b-a)*t, cl = (v,a,b)=>Math.max(a,Math.min(b,v));
const ease = t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function sonar(t){ try{ typeof VSonido==="function" && VSonido(t); }catch(e){} }
function rnd(seed){ let s = seed|0 || 1; return ()=>((s = (s*16807)%2147483647)/2147483647); }

/* cabezas de las mascotas */
const cabezas = {};
function cabeza(q, exp){
  let v = ""; try{ v = (S.vestir||{})[q]?.cabeza || ""; }catch(e){}
  const k = q+exp+v; if(cabezas[k]) return cabezas[k];
  const img = new Image(); let inner = ""; try{ inner = modeloSVG(q, exp); }catch(e){}
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -96 160 136" width="320" height="272">${inner}</svg>`);
  return cabezas[k] = img;
}
function dibCabeza(q, exp, x, y, s, flip){
  const img = cabeza(q, exp); ctx.save(); ctx.translate(x, y); if(flip) ctx.scale(-1,1);
  if(img.complete && img.naturalWidth) ctx.drawImage(img, -80*s, -96*s, 160*s, 136*s);
  else { ctx.fillStyle = "#f3cdb2"; ctx.beginPath(); ctx.arc(0,-10*s,50*s,0,7); ctx.fill(); }
  ctx.restore();
}

/* ---------- MUNDOS (Achi pidió más niveles y mundos, 17 dic): cada 2 niveles se cambia de mundo ---------- */
const MUNDOS = [
  { id:"conce",  nom:"Estadio de Conce", emo:"🏟️", cielo:["#0c0a2a","#241a55","#3b2a74"], grada:["#2b2160","#1d1745"], cesped:["#2f7fd8","#2a6fc0","#2563ad"], linea:"rgba(255,255,255,.9)",
    panc:[["¡VAMOS VALE!","#ffd36b","#1E1528"],["VALE Nº1 🥅","#F0508C","#fff"]], bandera:"cl", nuevo:"" },
  { id:"telaviv", nom:"Playa de Tel Aviv", emo:"🏖️", cielo:["#ff9a6b","#ffb77a","#ffd9a0"], grada:["#f2c98a","#e6b877"], cesped:["#e9cf96","#dfc185","#d4b274"], linea:"rgba(255,255,255,.95)",
    panc:[["TEL AVIV ♥ VALE","#38b6d8","#fff"],["¡SHALOM GOL NO!","#fff","#1E1528"]], bandera:"il", deco:"mar", nuevo:"arena: las bolas botan raro" },
  { id:"andes",  nom:"Nieve en los Andes", emo:"🏔️", cielo:["#5b7bd6","#8fb0ee","#cfe0ff"], grada:["#e9f1ff","#c9d9f5"], cesped:["#eaf4ff","#d6e8fb","#c4dcf6"], linea:"rgba(80,120,200,.7)",
    panc:[["¡QUÉ FRÍO, VALE!","#2f5fb3","#fff"],["PORTERA DE HIELO","#fff","#2f5fb3"]], bandera:"cl", deco:"montes", clima:"nieve", nuevo:"🌬️ viento que desvía las bolas" },
  { id:"lluvia", nom:"Lluvia en Concepción", emo:"🌧️", cielo:["#2b2f3f","#3d4356","#555c72"], grada:["#3a3550","#2a2640"], cesped:["#2a6f88","#255f76","#1f5065"], linea:"rgba(255,255,255,.75)",
    panc:[["¡NI LA LLUVIA!","#ffd36b","#1E1528"],["BIOBÍO ♥ VALE","#5ad1a0","#1E1528"]], bandera:"cl", clima:"lluvia", nuevo:"👻 bolas fantasma que se esconden" },
  { id:"olimpo", nom:"Olimpo dorado", emo:"🏛️", cielo:["#fff1c9","#ffe29a","#ffd36b"], grada:["#fff7e2","#f3e2b8"], cesped:["#8fd6a8","#7cc995","#69bb83"], linea:"rgba(255,255,255,.95)",
    panc:[["DIOSA VALE","#ffd36b","#1E1528"],["ATENEA FLIPA","#7C5CFF","#fff"]], bandera:"", deco:"columnas", clima:"brillos", nuevo:"⚡ bolas mini muy rápidas" },
  { id:"galaxia", nom:"Copa de la Galaxia", emo:"🪐", cielo:["#05031a","#140b3a","#2a1460"], grada:["#1b1240","#0f0a2a"], cesped:["#3a2a8a","#33247a","#2b1e68"], linea:"rgba(198,242,78,.85)",
    panc:[["VALE INTERGALÁCTICA","#c6f24e","#1E1528"],["👽 ¡PARADÓN!","#F0508C","#fff"]], bandera:"", deco:"planetas", clima:"estrellas", nuevo:"todo a la vez… ¡y más rápido!" }
];
const mundoDe = n => Math.min(MUNDOS.length-1, Math.floor((n-1)/2));
/* ---------- fondo: estadio de noche, césped azul, portería ---------- */
function pintarFondo(s, mi){ const M = MUNDOS[mi||0];
  const c = document.createElement("canvas"); c.width = Math.round(W*s); c.height = Math.round(H*s);
  const g = c.getContext("2d"); g.scale(s,s); const r = rnd(4242);
  const grad = (y0,y1,cols)=>{ const l = g.createLinearGradient(0,y0,0,y1); cols.forEach((c,i)=>l.addColorStop(i/(cols.length-1),c)); return l; };
  g.fillStyle = grad(0,200,M.cielo); g.fillRect(0,0,W,200);
  if(M.deco==="mar"){ const sol = g.createRadialGradient(240,70,4,240,70,90); sol.addColorStop(0,"rgba(255,250,220,1)"); sol.addColorStop(.25,"rgba(255,220,150,.8)"); sol.addColorStop(1,"rgba(255,200,140,0)"); g.fillStyle = sol; g.fillRect(140,0,200,170);
    g.fillStyle = "#3aa7c9"; g.fillRect(0,74,W,20); g.fillStyle = "rgba(255,255,255,.5)"; for(let x=0;x<W;x+=26) g.fillRect(x+(r()*10), 80+r()*10, 12, 2); }
  if(M.deco==="montes"){ [[0,"#9fb3d9",60],[1,"#7f97c8",90]].forEach(([k,c,h])=>{ g.fillStyle = c; g.beginPath(); g.moveTo(0,96); for(let x=0;x<=W;x+=40){ g.lineTo(x, 96-h*(.4+.6*Math.abs(Math.sin(x*.013+k*2)))); } g.lineTo(W,96); g.fill(); });
    g.fillStyle = "#fff"; for(let x=20;x<W;x+=80){ g.beginPath(); g.moveTo(x-14,40+(x%3)*8); g.lineTo(x,24+(x%3)*8); g.lineTo(x+14,40+(x%3)*8); g.fill(); } }
  if(M.deco==="columnas"){ g.fillStyle = "rgba(255,255,255,.75)"; for(let i=0;i<6;i++){ const x = 24+i*86; g.fillRect(x,30,18,62); g.fillRect(x-4,26,26,6); g.fillRect(x-4,90,26,6); } g.beginPath(); g.moveTo(0,26); g.lineTo(W/2,2); g.lineTo(W,26); g.fill();
    g.fillStyle = "rgba(255,255,255,.8)"; [[60,60],[400,50],[250,40]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,34,10,0,0,7); g.ellipse(x+20,y-6,22,9,0,0,7); g.fill(); }); }
  if(M.deco==="planetas"){ g.fillStyle = "#fff"; for(let i=0;i<70;i++){ g.globalAlpha = .3+r()*.7; g.fillRect(r()*W, r()*92, 1.6, 1.6); } g.globalAlpha = 1;
    g.fillStyle = "#ff9a6b"; g.beginPath(); g.arc(70,48,22,0,7); g.fill(); g.strokeStyle = "#ffd36b"; g.lineWidth = 3; g.beginPath(); g.ellipse(70,48,36,8,-.3,0,7); g.stroke();
    g.fillStyle = "#7fc8ff"; g.beginPath(); g.arc(400,36,12,0,7); g.fill(); g.fillStyle = "#c6f24e"; g.beginPath(); g.arc(300,64,6,0,7); g.fill(); }
  // focos
  if(!M.deco) [[40,30],[440,30]].forEach(([x,y])=>{ const l = g.createRadialGradient(x,y,2,x,y,120); l.addColorStop(0,"rgba(255,255,230,.9)"); l.addColorStop(.12,"rgba(255,255,220,.35)"); l.addColorStop(1,"rgba(255,255,220,0)"); g.fillStyle = l; g.fillRect(x-120,y-120,240,240);
    g.fillStyle = "#1a1438"; g.fillRect(x-3,y,6,120); g.fillStyle = "#fffbe0"; for(let i=0;i<3;i++) for(let j=0;j<2;j++){ g.beginPath(); g.arc(x-10+i*10, y-6+j*9, 3.4, 0, 7); g.fill(); } });
  // grada con público
  g.fillStyle = grad(70,200,M.grada); g.beginPath(); g.moveTo(0,90); g.lineTo(W,90); g.lineTo(W,200); g.lineTo(0,200); g.fill();
  const cols = ["#F0508C","#7C5CFF","#ffd36b","#5ad1a0","#ff7a8a","#7fc8ff","#fff","#d52b1e","#2f5fb3"];
  for(let fila=0; fila<6; fila++) for(let x=6+(fila%2)*7; x<W; x+=14){ const y = 100+fila*16 + r()*3;
    g.fillStyle = cols[(r()*cols.length)|0]; g.beginPath(); g.ellipse(x, y+8, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = ["#f3cdb2","#d9a27c","#8a5a3a","#f8dcc4"][(r()*4)|0]; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); }
  // pancartas
  const pancarta = (x,y,w,txt,bg,fg,rot)=>{ g.save(); g.translate(x,y); g.rotate(rot); g.fillStyle = bg; g.fillRect(-w/2,-11,w,22); g.fillStyle = fg; g.font = `700 12px ${TXT}`; g.textAlign = "center"; g.fillText(txt,0,4); g.restore(); };
  pancarta(110,132,Math.max(96,M.panc[0][0].length*7.4),...M.panc[0],-.05); pancarta(372,140,Math.max(86,M.panc[1][0].length*7.4),...M.panc[1],.04);
  // bandera (Chile o Israel según el mundo)
  if(M.bandera==="il"){ g.save(); g.translate(240,118); g.rotate(-.04); g.fillStyle="#fff"; g.fillRect(-20,-12,40,24); g.fillStyle="#1f4fa8"; g.fillRect(-20,-9,40,3); g.fillRect(-20,6,40,3); g.strokeStyle="#1f4fa8"; g.lineWidth=1.3;
    g.beginPath(); for(const d of [0,Math.PI]){ for(let i=0;i<3;i++){ const a = d - Math.PI/2 + i*2.094; g[i?"lineTo":"moveTo"](Math.cos(a)*6, Math.sin(a)*6); } g.closePath(); } g.stroke(); g.restore(); }
  if(M.bandera==="cl"){ g.save(); g.translate(240,118); g.rotate(-.04); g.fillStyle="#fff"; g.fillRect(-20,-12,40,12); g.fillStyle="#d52b1e"; g.fillRect(-20,0,40,12); g.fillStyle="#2f5fb3"; g.fillRect(-20,-12,14,12); g.fillStyle="#fff"; g.beginPath(); for(let i=0;i<5;i++){ const a=i*1.2566-1.5708, a2=a+.6283; g.lineTo(-13+Math.cos(a)*4,-6+Math.sin(a)*4); g.lineTo(-13+Math.cos(a2)*1.6,-6+Math.sin(a2)*1.6); } g.fill(); g.restore(); }
  // valla publicitaria
  g.fillStyle = "#1E1528"; g.fillRect(0,196,W,26);
  ["VACHI","CASA DE VALE Y ACHI","HOCKEY ♥","VACHI"].forEach((t,i)=>{ g.fillStyle = ["#F0508C","#7C5CFF","#5ad1a0","#ffd36b"][i]; g.fillRect(i*120+3,199,114,20); g.fillStyle = i===3?"#1E1528":"#fff"; g.font = `700 ${t.length>12?9:12}px ${TXT}`; g.textAlign = "center"; g.fillText(t, i*120+60, 213); });
  // césped azul de hockey en perspectiva
  g.fillStyle = grad(222,H,M.cesped); g.fillRect(0,222,W,H-222);
  for(let i=0;i<8;i++){ g.fillStyle = i%2 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.04)"; const y0 = 222 + Math.pow(i/8,1.5)*(H-222), y1 = 222 + Math.pow((i+1)/8,1.5)*(H-222); g.fillRect(0,y0,W,y1-y0); }
  // líneas: fondo, área (la D) y punto de penalti
  g.strokeStyle = M.linea; g.lineWidth = 3; g.beginPath(); g.moveTo(0,GY); g.lineTo(W,GY); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.ellipse(W/2, GY, 260, 120, 0, 0, Math.PI); g.stroke();
  g.setLineDash([10,8]); g.lineWidth = 2; g.beginPath(); g.ellipse(W/2, GY, 330, 160, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(W/2, GY+92, 5, 2.4, 0, 0, 7); g.fill();
  // portería: fondo de red
  g.fillStyle = "rgba(20,16,50,.45)"; g.fillRect(PX0+10, LARG+12, PX1-PX0-20, GY-LARG-12);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1;
  for(let x=PX0+10; x<=PX1-10; x+=12){ g.beginPath(); g.moveTo(x, LARG+12); g.lineTo(x, GY); g.stroke(); }
  for(let y=LARG+12; y<=GY; y+=12){ g.beginPath(); g.moveTo(PX0+10, y); g.lineTo(PX1-10, y); g.stroke(); }
  g.beginPath(); g.moveTo(PX0,LARG); g.lineTo(PX0+10,LARG+12); g.moveTo(PX1,LARG); g.lineTo(PX1-10,LARG+12); g.moveTo(PX0,GY); g.lineTo(PX0+10,GY-4); g.moveTo(PX1,GY); g.lineTo(PX1-10,GY-4); g.stroke();
  // tabla de fondo (backboard)
  g.fillStyle = "#1E1528"; g.fillRect(PX0+10, GY-16, PX1-PX0-20, 14);
  return c;
}
function postes(){
  ctx.lineCap = "round"; ctx.strokeStyle = "#f4f4f8"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(PX0, GY+2); ctx.lineTo(PX0, LARG); ctx.lineTo(PX1, LARG); ctx.lineTo(PX1, GY+2); ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PX0+3, GY); ctx.lineTo(PX0+3, LARG+3); ctx.lineTo(PX1-3, LARG+3); ctx.lineTo(PX1-3, GY); ctx.stroke();
  if(G.palo>0){ ctx.strokeStyle = `rgba(255,211,107,${G.palo})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(G.paloX, GY); ctx.lineTo(G.paloX, LARG); ctx.stroke(); }
}

/* ---------- estado ---------- */
let G = null, raf = 0, ultimo = 0, cvs, ctx, esc = 1, fondo = null;
const teclas = { l:0, r:0 };
function nuevo(m0){
  const n0 = 1 + 2*(m0||0);
  return { fase:"intro", ft:0, reloj:0, paradas:0, vidas:3, nivel:n0, nivel0:n0, mundo:m0||0, viento:0, clima:[], combo:0, mejorCombo:0, puntos:0,
    v:{ x:W/2, vx:0, y:0, vy:0, st:"listo", t:0, dir:1, exp:"feliz", expT:0 },
    a:{ x:W/2, meta:W/2, st:"anda", t:0, exp:"feliz", expT:0 },
    bolas:[], part:[], proxTiro:1.2, shake:0, red:null, palo:0, paloX:0, cartel:null, flash:0 };
}
function nivelCfg(n){
  const m = mundoDe(n);
  return { viento: m>=2 ? 1 : 0, fantasma: m>=3 ? (m>=5?.28:.2) : 0, mini: m>=4 ? (m>=5?.25:.2) : 0, bote: m===1 || m>=5, T: Math.max(.6, 1.32 - (n-1)*.1), espera: Math.max(.55, 1.5 - n*.13), mirilla: n<=2, efecto: n>=3 ? Math.min(.45,.15+n*.05) : 0,
    vaselina: n>=2 ? .22 : 0, doble: n>=4 ? Math.min(.35,.1+n*.04) : 0, fuera: .1 };
}

/* ---------- tiros de Achi ---------- */
function preparaTiro(){
  const A = G.a; A.st = "carga"; A.t = 0;
}
function tirar(retraso){
  const C = nivelCfg(G.nivel), A = G.a, r = Math.random();
  const altura = Math.random(); // 0 raso, 1 alto
  let tx = lerp(PX0+22, PX1-22, Math.random()), ty = altura<.45 ? GY-10 : altura<.75 ? lerp(GY-120, GY-60, Math.random()) : lerp(LARG+18, GY-130, Math.random());
  // a veces fuera o al palo
  let tipo = "normal";
  if(r < C.fuera){ if(Math.random()<.5){ tx = Math.random()<.5 ? PX0 + (Math.random()<.5?-1:1)*3 : PX1 + (Math.random()<.5?-1:1)*3; tipo = "palo"; } else { tx = Math.random()<.5 ? PX0-40 : PX1+40; tipo = "fuera"; } }
  const esp = Math.random();
  const dorada = esp < .08, cor = !dorada && G.vidas<3 && esp < .13;
  const vaselina = Math.random() < C.vaselina && ty < GY-90;
  const efecto = !vaselina && Math.random() < C.efecto ? (Math.random()<.5?-1:1) * lerp(70,130,Math.random()) : 0;
  const sx = A.x + 34, sy = H - 52;
  const mini = !dorada && !cor && Math.random() < C.mini, fantasma = !dorada && !cor && !mini && Math.random() < C.fantasma;
  const bote = C.bote && !vaselina && ty>GY-60 && Math.random()<.35;
  const T = C.T * (vaselina ? 1.25 : 1) * (dorada ? .85 : 1) * (mini ? .82 : 1);
  const ef = efecto + (C.viento ? G.viento*lerp(50,95,Math.random()) : 0);
  const b = { sx, sy, tx, ty, tx0: cl(tx - ef, PX0-30, PX1+30), efecto:ef, vaselina, T, p:0, t:-(retraso||0), tipo, dorada, cor, est:"vuela", rot:0, mini, fantasma, bote };
  G.bolas.push(b);
}
function posBola(b){
  const p = cl(b.p, 0, 1), e = p;  // movimiento lineal en pantalla con escala de profundidad
  const tx = b.efecto ? lerp(b.tx0, b.tx, p*p) : b.tx;
  let x = lerp(b.sx, tx, e), y = lerp(b.sy, b.ty, e);
  if(b.vaselina) y -= Math.sin(Math.PI*p) * 150;
  else if(b.bote) y -= Math.abs(Math.sin(Math.PI*p*2.2)) * 40;
  else y -= Math.sin(Math.PI*p) * 26;
  const r = lerp(17, 7.5, Math.pow(p,.8)) * (b.mini ? .68 : 1);
  const sombraY = lerp(b.sy+18, GY+2, p);
  return { x, y, r, sombraY };
}

/* ---------- Vale: zonas que paran ---------- */
function zonas(){
  const v = G.v, by = GY - v.y, z = [];
  if(v.st==="estirada" || v.st==="levanta"){
    const k = v.st==="estirada" ? ease(Math.min(1, v.t/.14)) : 1, d = v.dir;
    const x0 = v.x - d*30, x1 = v.x + d*(40 + 110*k);
    z.push([Math.min(x0,x1), GY-110, Math.max(x0,x1), GY]);
  } else {
    z.push([v.x-40, by-168, v.x+40, by]);                 // cuerpo y protecciones
    z.push([v.x-70, by-138, v.x+70, by-82]);              // guante y brazo del palo
    if(v.y<4) z.push([v.x-12, GY-24, v.x+78, GY]);        // el palo a ras de suelo
    if(v.st==="salto") z.push([v.x-52, by-215, v.x+52, by-150]);  // brazos arriba
  }
  return z;
}
function para(x, y, r){ return zonas().some(([a,b,c,d])=> x+r > a && x-r < c && y+r > b && y-r < d); }

/* ---------- lógica ---------- */
function paso(dt){
  G.reloj += dt; G.ft += dt;
  if(G.cartel){ G.cartel.t += dt; if(G.cartel.t>(G.cartel.larga?2.6:1.6)) G.cartel = null; }
  if(G.fase==="intro" && G.ft>1.4){ G.fase = "juego"; G.cartel = { txt:"¡A PARAR!", t:0 }; sonar("exito"); }
  const v = G.v, A = G.a;
  // Vale
  v.t += dt; if(v.expT>0){ v.expT -= dt; if(v.expT<=0) v.exp = "feliz"; }
  if(v.st==="listo" || v.st==="anda"){
    const m = teclas.r - teclas.l; v.vx = m*300; if(m) v.dir = m;
    v.st = m ? "anda" : "listo";
  }
  if(v.st==="salto"){ v.vy += 1500*dt; v.y -= v.vy*dt; if(v.y<=0){ v.y = 0; v.vy = 0; v.st = "listo"; v.t = 0; } v.vx = (teclas.r-teclas.l)*200; }
  if(v.st==="estirada"){ v.vx = v.t<.16 ? v.dir*520 : 0; if(v.t>.55){ v.st = "levanta"; v.t = 0; } }
  if(v.st==="levanta"){ v.vx = 0; if(v.t>.3){ v.st = "listo"; v.t = 0; } }
  v.x = cl(v.x + v.vx*dt, PX0+26, PX1-26);
  // cola de órdenes
  while(G.cola.length){ const k = G.cola.shift(); orden(k); }
  // viento (desde el mundo 3) y clima
  if(nivelCfg(G.nivel).viento){ if(!G.vientoT || G.reloj>G.vientoT){ G.viento = [-1,-.6,0,.6,1][(Math.random()*5)|0]; G.vientoT = G.reloj + 5 + Math.random()*4; } } else G.viento = 0;
  const cli = MUNDOS[G.mundo].clima;
  if(cli){ const max = cli==="lluvia" ? 70 : cli==="nieve" ? 60 : 26; while(G.clima.length<max) G.clima.push({ x:Math.random()*W, y:Math.random()*H, v:Math.random(), t:Math.random()*6 });
    for(const c of G.clima){ c.t += dt; if(cli==="lluvia"){ c.y += (520+c.v*200)*dt; c.x += -60*dt; } else if(cli==="nieve"){ c.y += (40+c.v*50)*dt; c.x += (G.viento*90 + Math.sin(c.t*2+c.v*9)*20)*dt; } if(c.y>H){ c.y = -10; c.x = Math.random()*W; } if(c.x<-10) c.x = W+5; if(c.x>W+10) c.x = -5; } }
  // Achi
  A.t += dt; if(A.expT>0){ A.expT -= dt; if(A.expT<=0) A.exp = "feliz"; }
  if(G.fase==="juego"){
    if(A.st==="anda"){ const dx = A.meta - A.x; A.x += Math.sign(dx)*Math.min(Math.abs(dx), 170*dt); }
    G.proxTiro -= dt;
    if(A.st==="anda" && G.proxTiro<=0){ preparaTiro(); }
    if(A.st==="carga" && A.t>.42){ A.st = "golpe"; A.t = 0; const C = nivelCfg(G.nivel); tirar(0); if(Math.random()<C.doble){ tirar(.38); G.cartel = { txt:"¡DOBLE!", t:0, chico:1 }; } sonar("golpe"); }
    if(A.st==="golpe" && A.t>.35){ A.st = "anda"; A.t = 0; A.meta = lerp(110, W-150, Math.random()); G.proxTiro = nivelCfg(G.nivel).espera + .5; }
  }
  // bolas
  for(const b of G.bolas){
    b.t += dt; if(b.t<0) continue; b.rot += dt*12;
    if(b.est==="vuela"){
      b.p = b.t / b.T;
      if(b.p>=1){ resolver(b); }
    } else if(b.est==="rebote"){ b.x += b.vx*dt; b.y += b.vy*dt; b.vy += 900*dt; b.r += dt*14; b.vida -= dt; }
    else if(b.est==="red"){ b.vida -= dt; }
    else if(b.est==="fuera"){ b.x += b.vx*dt; b.y += b.vy*dt; b.r = Math.max(3, b.r - dt*6); b.vida -= dt; }
  }
  G.bolas = G.bolas.filter(b=> b.est==="vuela" || b.vida>0);
  G.part = G.part.filter(p=>{ p.t += dt; if(p.vx!==undefined){ p.x += p.vx*dt; p.y += p.vy*dt; if(!p.flota) p.vy += 600*dt; } return p.t < p.vida; });
  G.shake = Math.max(0, G.shake - dt*30); G.palo = Math.max(0, G.palo - dt*2); G.flash = Math.max(0, G.flash - dt*2.5);
  if(G.red) { G.red.t += dt; if(G.red.t>.8) G.red = null; }
  if(G.fase==="fin" && G.ft>1.6 && !G.acabado){ G.acabado = 1; terminar(); }
}
function orden(k){
  const v = G.v; if(G.fase!=="juego") return;
  if(k==="salta" && (v.st==="listo"||v.st==="anda")){ v.st = "salto"; v.t = 0; v.vy = 640; sonar("toque"); }
  if((k==="estiraI"||k==="estiraD") && (v.st==="listo"||v.st==="anda"||v.st==="salto")){ v.dir = k==="estiraI"?-1:1; v.st = "estirada"; v.t = 0; v.y = 0; v.vy = 0; sonar("toque"); }
}
function resolver(b){
  const P = posBola({ ...b, p:1 });
  const dentro = P.x > PX0+4 && P.x < PX1-4 && P.y > LARG+4;
  if(b.tipo==="palo" || (!dentro && (Math.abs(P.x-PX0)<8 || Math.abs(P.x-PX1)<8) && P.y>LARG)){
    b.est = "rebote"; b.x = P.x; b.y = P.y; b.r = P.r; b.vx = (P.x<W/2?-1:1)*-160; b.vy = -260; b.vida = .9; G.palo = 1; G.paloX = P.x<W/2?PX0:PX1;
    G.cartel = { txt:"¡AL PALO!", t:0, chico:1 }; sonar("rosca"); G.shake = 5; return; }
  if(!dentro){ b.est = "fuera"; b.x = P.x; b.y = P.y; b.r = P.r; b.vx = (P.x<W/2?-1:1)*120; b.vy = -30; b.vida = .6; G.cartel = { txt:"¡FUERA!", t:0, chico:1 }; return; }
  if(para(P.x, P.y, P.r+4)){
    const v = G.v, grande = v.st==="estirada" || v.st==="salto";
    G.paradas++; G.combo++; G.mejorCombo = Math.max(G.mejorCombo, G.combo);
    const pts = (b.dorada?3:1) + (G.combo>=5?1:0); G.puntos += pts;
    if(b.cor && G.vidas<3){ G.vidas++; G.cartel = { txt:"+1 ❤️", sub:"¡Corazón parado!", t:0 }; sonar("amor"); }
    else G.cartel = { txt: b.dorada ? "¡BOLA DORADA!" : grande ? ["¡PARADÓN!","¡QUÉ VUELO!","¡IMPOSIBLE!","¡MURALLA!"][(Math.random()*4)|0] : ["¡PARADA!","¡NO PASA!","¡BIEN!"][(Math.random()*3)|0], sub: G.combo>=3 ? `racha ×${G.combo}` : "", t:0, chico: !grande && !b.dorada };
    b.est = "rebote"; b.x = P.x; b.y = P.y; b.r = P.r; b.vx = (P.x - v.x)*3 + (Math.random()-.5)*200; b.vy = -380 - Math.random()*120; b.vida = .9;
    for(let i=0;i<16;i++){ const a = Math.random()*Math.PI*2, s = 80+Math.random()*220; G.part.push({ tipo: i%3?"est":"cor", x:P.x, y:P.y, vx:Math.cos(a)*s, vy:Math.sin(a)*s-80, t:0, vida:.6+Math.random()*.3, col: b.dorada?"#ffd36b":["#c6f24e","#fff","#ffd36b","#F0508C"][i%4], r:2+Math.random()*3 }); }
    G.part.push({ tipo:"aro", x:P.x, y:P.y, t:0, vida:.35, col: b.dorada?"#ffd36b":"#fff" });
    v.exp = "celebra"; v.expT = .9; G.a.exp = "triste"; G.a.expT = .8; G.shake = grande ? 7 : 4; G.flash = grande ? .25 : 0;
    sonar(b.dorada ? "monedas" : grande ? "exito" : "golpe");
    const n = G.nivel0 + Math.floor(G.paradas/8); if(n>G.nivel){ G.nivel = n; const m = mundoDe(n);
      if(m!==G.mundo){ G.mundo = m; fondo = pintarFondo(esc, m); G.clima = []; G.flash = .5; setTimeout(()=>{ if(G) G.cartel = { txt:`${MUNDOS[m].emo} ${MUNDOS[m].nom.toUpperCase()}`, sub:`Mundo ${m+1} · ${MUNDOS[m].nuevo}`, t:0, larga:1, chico:1 }; sonar("exito"); }, 700); }
      else setTimeout(()=>{ if(G) G.cartel = { txt:`NIVEL ${n}`, sub: n===2?"llegan vaselinas":n===3?"tiros con efecto":n===4?"¡tiros dobles!":"más rápido", t:0 }; sonar("racha"); }, 700); }
  } else {
    // gol
    b.est = "red"; b.x = P.x; b.y = P.y; b.r = P.r*.9; b.vida = .9; G.red = { x:P.x, y:P.y, t:0 };
    G.vidas--; G.combo = 0; G.shake = 10; G.v.exp = "triste"; G.v.expT = 1.1; G.a.exp = "celebra"; G.a.expT = 1.2;
    G.cartel = { txt: G.vidas>0 ? "¡GOL DE ACHI!" : "FIN DEL PARTIDO", sub: G.vidas>0 ? "😤 la próxima la paras" : "", t:0 }; sonar(G.vidas>0 ? "error" : "jefe");
    for(let i=0;i<10;i++) G.part.push({ tipo:"conf", x:G.a.x+Math.random()*60-30, y:H-120, vx:(Math.random()-.5)*160, vy:-260-Math.random()*160, t:0, vida:1, col:["#F0508C","#ffd36b","#7C5CFF"][i%3], r:3 });
    if(G.vidas<=0){ G.fase = "fin"; G.ft = 0; }
  }
}

/* ---------- dibujo de Vale portera ---------- */
const VERDE = "#c6f24e", VERDE2 = "#a5d12f", NARANJA = "#ff7a1a";
function bloque(x, y, w, h, r, col, borde){ ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); if(borde){ ctx.strokeStyle = "#1E1528"; ctx.lineWidth = 2.5; ctx.stroke(); } }
function brazo(x0,y0,x1,y1,col){ ctx.strokeStyle = col; ctx.lineWidth = 15; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); }
function guante(x,y,rot,col){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot); bloque(-13,-15,26,30,9,col,true); ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(-8,-10,4,20); ctx.restore(); }
function palo(x,y,ang){ ctx.save(); ctx.translate(x,y); ctx.rotate(ang); ctx.strokeStyle = "#1E1528"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,70); ctx.quadraticCurveTo(2,84,16,82); ctx.stroke();
  ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0,6); ctx.lineTo(0,20); ctx.stroke(); ctx.restore(); }
function vale(){
  const v = G.v, by = GY - v.y;
  ctx.fillStyle = "rgba(10,20,60,.3)"; ctx.beginPath(); ctx.ellipse(v.x, GY+4, 46*(1-v.y/400), 8, 0, 0, 7); ctx.fill();
  if(v.st==="estirada" || v.st==="levanta"){
    const k = v.st==="estirada" ? ease(Math.min(1, v.t/.14)) : 1 - ease(Math.min(1,v.t/.3))*.4, d = v.dir;
    ctx.save(); ctx.translate(v.x, GY-24); ctx.rotate(d * rad(lerp(0, 76, k)));
    // piernas con protecciones
    bloque(-26, -10, 22, 34, 8, "#fff", true); bloque(4, -10, 22, 34, 8, "#fff", true);
    ctx.fillStyle = "#e8e8f0"; for(let i=0;i<3;i++){ ctx.fillRect(-22, -2+i*9, 14, 2); ctx.fillRect(8, -2+i*9, 14, 2); }
    bloque(-30, 20, 28, 12, 6, NARANJA, true); bloque(2, 20, 28, 12, 6, NARANJA, true);
    // cuerpo
    bloque(-30, -72, 60, 66, 16, VERDE, true); ctx.fillStyle = "#1E1528"; ctx.font = `700 30px ${TXT}`; ctx.textAlign = "center"; ctx.fillText("1", 0, -28);
    // brazos estirados hacia el lado
    brazo(-d*24, -62, -d*10, -110, VERDE2); brazo(d*24, -62, d*20, -112, VERDE);
    guante(-d*10, -118, 0, NARANJA); palo(d*20, -112, d*-2.6);
    dibCabeza("Vale", v.exp==="feliz"?"celebra":v.exp, 0, -96, .5);
    reja(0, -96, .5);
    ctx.restore();
    // estela de la estirada
    if(v.st==="estirada" && v.t<.3){ ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(v.x - d*(30+i*16), GY-60-i*12); ctx.lineTo(v.x - d*(70+i*20), GY-60-i*12); ctx.stroke(); } }
    return;
  }
  const salto = v.st==="salto", anda = v.st==="anda", bob = anda ? Math.abs(Math.sin(v.t*14))*4 : Math.sin(G.reloj*4)*1.5;
  const pieS = anda ? Math.sin(v.t*14)*6 : 0;
  ctx.save(); ctx.translate(v.x, by - bob);
  // piernas con protecciones grandes (postura de portera, rodillas flexionadas)
  const abre = salto ? 10 : 0;
  bloque(-36-abre, -64+pieS, 28, 52, 10, "#fff", true); bloque(8+abre, -64-pieS, 28, 52, 10, "#fff", true);
  ctx.fillStyle = "#e3e3ee"; for(let i=0;i<4;i++){ ctx.fillRect(-32-abre, -56+i*11+pieS, 20, 3); ctx.fillRect(12+abre, -56+i*11-pieS, 20, 3); }
  bloque(-40-abre, -16+pieS, 34, 16, 7, NARANJA, true); bloque(6+abre, -16-pieS, 34, 16, 7, NARANJA, true);
  // cuerpo con peto
  bloque(-36, -134, 72, 76, 20, VERDE, true);
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(-36, -78, 72, 10);
  ctx.fillStyle = "#1E1528"; ctx.font = `700 34px ${TXT}`; ctx.textAlign = "center"; ctx.fillText("1", 0, -86);
  // brazos
  if(salto){ brazo(-30,-124,-46,-184,VERDE2); brazo(30,-124,46,-186,VERDE); guante(-46,-196,-.2,NARANJA); palo(46,-186,-2.9); }
  else { const ab = Math.sin(G.reloj*3)*3;
    brazo(-30,-122,-58,-100+ab,VERDE2); guante(-62,-96+ab,-.3,NARANJA);
    brazo(30,-122,52,-96-ab,VERDE); palo(52,-96-ab,-.25); }
  dibCabeza("Vale", v.exp, 0, -158, .55);
  reja(0, -158, .55);
  ctx.restore();
}
function reja(x, y, s){ // la reja del casco, fina para que se vea la cara
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3.5; ctx.fillStyle = "none";
  ctx.beginPath(); ctx.moveTo(-46,-40); ctx.bezierCurveTo(-46,-96,46,-96,46,-40); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(-44,-18); ctx.quadraticCurveTo(0,-8,44,-18); ctx.moveTo(-40,30); ctx.quadraticCurveTo(0,52,40,30); ctx.stroke();
  ctx.restore();
}
const rad = d=>d*Math.PI/180;

/* Achi lanzadora (en primer plano, de espaldas a medias) */
function achi(){
  const A = G.a, x = A.x, base = H + 30;
  let ang = -.3;
  if(A.st==="carga") ang = lerp(-.3, -2.1, ease(Math.min(1, A.t/.42)));
  if(A.st==="golpe") ang = lerp(-2.1, .9, ease(Math.min(1, A.t/.12)));
  const paso = A.st==="anda" && Math.abs(A.meta-A.x)>2 ? Math.sin(G.reloj*12)*3 : 0;
  ctx.save(); ctx.translate(x, base + paso);
  bloque(-34, -118, 68, 110, 22, "#F0508C", true);
  ctx.fillStyle = "#fff"; ctx.font = `700 22px ${TXT}`; ctx.textAlign = "center"; ctx.fillText("A", 0, -70);
  // palo de Achi
  ctx.save(); ctx.translate(34, -100); ctx.rotate(ang); ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,74); ctx.quadraticCurveTo(2,90,18,88); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = "#f3cdb2"; ctx.lineWidth = 15; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(24,-104); ctx.lineTo(34,-100); ctx.stroke();
  dibCabeza("Achi", A.exp, 0, -140, .62);
  ctx.restore();
  ctx.font = `700 11px ${TXT}`; ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.textAlign = "center"; ctx.fillText("Achi tira", x, H-6);
}
function bola(b){
  if(b.t<0) return;
  let x, y, r, sy;
  if(b.est==="vuela"){ const P = posBola(b); x = P.x; y = P.y; r = P.r; sy = P.sombraY; }
  else { x = b.x; y = b.y; r = b.r; sy = null; }
  if(sy){ ctx.fillStyle = "rgba(10,20,60,.28)"; ctx.beginPath(); ctx.ellipse(x, sy, r*1.1, r*.35, 0, 0, 7); ctx.fill(); }
  if(b.est==="vuela" && G.nivel<=2 && b.p<.45 && b.tipo==="normal"){ // mirilla de ayuda en los primeros niveles
    ctx.strokeStyle = `rgba(255,255,255,${.5*(1-b.p/.45)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.tx, b.ty, 14, 0, 7); ctx.moveTo(b.tx-20,b.ty); ctx.lineTo(b.tx-8,b.ty); ctx.moveTo(b.tx+8,b.ty); ctx.lineTo(b.tx+20,b.ty); ctx.stroke(); }
  if(b.est==="vuela"){ // estela
    for(let i=1;i<5;i++){ const Q = posBola({ ...b, p: b.p - i*.035 }); ctx.fillStyle = b.dorada ? `rgba(255,211,107,${.3-i*.06})` : b.cor ? `rgba(240,80,140,${.3-i*.06})` : `rgba(255,255,255,${.28-i*.05})`; ctx.beginPath(); ctx.arc(Q.x, Q.y, Q.r*(1-i*.12), 0, 7); ctx.fill(); } }
  ctx.save(); ctx.translate(x, y);
  if(b.est==="red"){ ctx.globalAlpha = Math.min(1, b.vida*2); }
  else if(b.fantasma && b.est==="vuela"){ ctx.globalAlpha = .18 + .82*Math.abs(Math.sin(b.p*7.5)); }
  if(b.dorada){ ctx.shadowColor = "#ffd36b"; ctx.shadowBlur = 14; }
  ctx.fillStyle = b.dorada ? "#ffd36b" : b.cor ? "#ff6f9f" : "#fbfbff"; ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.rotate(b.rot); ctx.fillStyle = b.dorada ? "#e0a92a" : b.cor ? "#fff" : "#cfd3e6";
  if(b.cor){ ctx.beginPath(); const k = r*.5; ctx.moveTo(0,k); ctx.bezierCurveTo(-k*2,-k*.4,-k*.8,-k*1.8,0,-k*.6); ctx.bezierCurveTo(k*.8,-k*1.8,k*2,-k*.4,0,k); ctx.fill(); }
  else for(let i=0;i<6;i++){ const a = i*1.047; ctx.beginPath(); ctx.arc(Math.cos(a)*r*.55, Math.sin(a)*r*.55, r*.14, 0, 7); ctx.fill(); }
  ctx.restore();
}
function red(){
  if(!G.red) return; const k = G.red.t/.8, a = Math.sin(Math.min(1,k)*Math.PI);
  ctx.strokeStyle = `rgba(255,255,255,${.6*a})`; ctx.lineWidth = 1.5;
  for(let i=1;i<5;i++){ ctx.beginPath(); ctx.ellipse(G.red.x, G.red.y, i*12*(1+a*.4), i*9*(1+a*.4), 0, 0, 7); ctx.stroke(); }
}
function clima(){
  const cli = MUNDOS[G.mundo].clima; if(!cli || !G.clima.length) return;
  if(cli==="lluvia"){ ctx.strokeStyle = "rgba(200,220,255,.45)"; ctx.lineWidth = 1.3; ctx.beginPath(); for(const c of G.clima){ ctx.moveTo(c.x, c.y); ctx.lineTo(c.x-4, c.y+14); } ctx.stroke(); }
  else if(cli==="nieve"){ ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); for(const c of G.clima){ ctx.moveTo(c.x+2+c.v*2, c.y); ctx.arc(c.x, c.y, 2+c.v*2, 0, 7); } ctx.fill(); }
  else { ctx.fillStyle = cli==="brillos" ? "#fff6c8" : "#ffffff"; for(const c of G.clima){ const a = .5+.5*Math.sin(c.t*3+c.v*20); ctx.globalAlpha = a*.8; ctx.fillRect(c.x, c.y*.4, 2, 2); } ctx.globalAlpha = 1; }
}
function particulas(){
  for(const p of G.part){ const k = p.t/p.vida; ctx.globalAlpha = Math.max(0, 1-k);
    if(p.tipo==="est"){ ctx.fillStyle = p.col; estrella(p.x, p.y, p.r*(1+k)); }
    if(p.tipo==="cor"){ ctx.fillStyle = p.col; corazon(p.x, p.y, p.r*1.3); }
    if(p.tipo==="conf"){ ctx.fillStyle = p.col; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.t*10); ctx.fillRect(-3,-5,6,10); ctx.restore(); }
    if(p.tipo==="aro"){ ctx.strokeStyle = p.col; ctx.lineWidth = 4*(1-k); ctx.beginPath(); ctx.arc(p.x,p.y,8+k*50,0,7); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}
function estrella(x,y,r){ ctx.beginPath(); for(let i=0;i<5;i++){ const a=i*1.2566-1.5708, a2=a+.6283; ctx.lineTo(x+Math.cos(a)*r*2,y+Math.sin(a)*r*2); ctx.lineTo(x+Math.cos(a2)*r*.8,y+Math.sin(a2)*r*.8); } ctx.fill(); }
function corazon(x,y,r){ ctx.beginPath(); ctx.moveTo(x,y+r); ctx.bezierCurveTo(x-r*2,y-r*.4,x-r*.8,y-r*1.8,x,y-r*.6); ctx.bezierCurveTo(x+r*.8,y-r*1.8,x+r*2,y-r*.4,x,y+r); ctx.fill(); }
function publico(){ // el público salta con las paradas
  const t = G.reloj, salta = G.cartel && G.cartel.t<.8 ? 1 : 0;
  ctx.fillStyle = "rgba(255,255,255,.9)";
  for(let i=0;i<14;i++){ const x = 18+i*34, y = 110 + (i%3)*18 - (salta ? Math.abs(Math.sin(t*14+i))*6 : 0); ctx.globalAlpha = salta ? .9 : .0; ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x-9,y-10); ctx.moveTo(x+5,y); ctx.lineTo(x+9,y-10); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.globalAlpha = 1;
  // flashes de cámaras
  for(let i=0;i<3;i++){ if(Math.sin(t*7+i*13)>.97){ ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc((i*157+t*40)%W, 100+(i*29)%90, 3, 0, 7); ctx.fill(); } }
}
function hud(){
  ctx.fillStyle = "rgba(20,13,36,.78)"; ctx.beginPath(); ctx.roundRect(10, 10, W-20, 40, 14); ctx.fill();
  ctx.textAlign = "left"; ctx.font = `700 20px ${TXT}`; ctx.fillStyle = "#c6f24e"; ctx.fillText(`🧤 ${G.paradas}`, 22, 37);
  ctx.font = `700 12px ${TXT}`; ctx.fillStyle = "#fff"; ctx.fillText(`paradas · ${G.puntos} pts`, 80, 36);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd36b"; ctx.font = `700 14px ${TXT}`; ctx.fillText(`${MUNDOS[G.mundo].emo} NIVEL ${G.nivel}`, W/2+40, 36);
  if(G.viento){ ctx.font = `700 13px ${TXT}`; ctx.fillStyle = "#fff"; ctx.fillText(`🌬️ viento ${G.viento>0?"→".repeat(Math.round(Math.abs(G.viento)*2)):"←".repeat(Math.round(Math.abs(G.viento)*2))}`, W-80, 68); }
  for(let i=0;i<3;i++){ ctx.fillStyle = i<G.vidas ? "#ff5a7a" : "rgba(255,255,255,.22)"; corazon(W-76+i*22, 30, 6); }
  if(G.combo>=3){ ctx.textAlign = "center"; ctx.font = `700 13px ${TXT}`; ctx.fillStyle = "#c6f24e"; ctx.fillText(`🔥 racha ×${G.combo}`, W/2, 68); }
}
function carteles(){
  const c = G.cartel; if(!c) return;
  const k = c.t, s = k<.2 ? .4+ease(k/.2)*.75 : 1.15-(k-.2)*.08, fin = c.larga ? 2.2 : 1.2, a = k<fin ? 1 : 1-(k-fin)/.4;
  ctx.save(); ctx.globalAlpha = Math.max(0,a); ctx.translate(W/2, 150); ctx.scale(s,s); ctx.rotate(-.04);
  let fs = c.chico ? 30 : 40; ctx.font = `700 ${fs}px ${TXT}`; while(fs>16 && ctx.measureText(c.txt).width*1.2 > W-40){ fs -= 2; ctx.font = `700 ${fs}px ${TXT}`; } ctx.font = `700 ${fs}px ${TXT}`; ctx.textAlign = "center";
  const gr = ctx.createLinearGradient(0,-fs,0,4); gr.addColorStop(0,"#fbffd8"); gr.addColorStop(.5,"#c6f24e"); gr.addColorStop(1,"#5ad1a0");
  ctx.lineWidth = 9; ctx.strokeStyle = "#1E1528"; ctx.strokeText(c.txt,0,0); ctx.fillStyle = gr; ctx.fillText(c.txt,0,0);
  if(c.sub){ ctx.font = `700 15px ${TXT}`; ctx.lineWidth = 5; ctx.strokeText(c.sub,0,26); ctx.fillStyle = "#fff"; ctx.fillText(c.sub,0,26); }
  ctx.restore();
}
function dibujar(){
  if(!G || !ctx) return;
  ctx.setTransform(esc,0,0,esc,0,0); ctx.save();
  if(G.shake>0) ctx.translate((Math.random()-.5)*G.shake, (Math.random()-.5)*G.shake);
  if(fondo) ctx.drawImage(fondo, 0, 0, W, H);
  publico(); red();
  G.bolas.filter(b=>b.est==="red").forEach(bola);
  vale(); postes();
  G.bolas.filter(b=>b.est!=="red").sort((a,b)=>(b.p||0)-(a.p||0)).forEach(bola);
  achi(); particulas(); clima();
  ctx.restore();
  if(G.flash>0){ ctx.fillStyle = `rgba(255,255,255,${G.flash})`; ctx.fillRect(0,0,W,H); }
  if(G.fase!=="menu") hud(); carteles();
}
function bucle(ts){
  raf = requestAnimationFrame(bucle);
  if(!G || G.pausa){ ultimo = ts; return; }
  const dt = Math.min(.1, (ts-(ultimo||ts))/1000); ultimo = ts;
  if(G.fase==="menu"){ G.reloj += dt; G.v.t += dt; G.a.t += dt; }
  else { const n = Math.ceil(dt/(1/120)); for(let i=0;i<n;i++) paso(dt/n); }
  dibujar();
}

/* ---------- pantalla y controles ---------- */
function ajustar(){
  const pant = document.querySelector("#po .pl-pant"); if(!pant || !cvs) return;
  const r = pant.getBoundingClientRect(), k = Math.min(r.width/W, r.height/H);
  cvs.style.width = Math.floor(W*k)+"px"; cvs.style.height = Math.floor(H*k)+"px";
  esc = k*Math.min(1.5, devicePixelRatio||1); cvs.width = Math.round(W*esc); cvs.height = Math.round(H*esc);
  fondo = pintarFondo(esc, G ? G.mundo : 0);
}
function registros(){ return (S.portera||[]); }
function record(q){ return registros().filter(r=>!q || r.q===q).reduce((m,r)=>Math.max(m,r.paradas),0); }
function mundoMax(){ return mundoDe(registros().reduce((m,r)=>Math.max(m, r.nivel||1), 1)); }
window.POmundoSel = 0;
function mundosHTML(){ const max = mundoMax(); if(POmundoSel>max) POmundoSel = 0;
  return `<div class="po-mundos"><small>Mundos · se desbloquean llegando a ellos</small><div>${MUNDOS.map((m,i)=>i<=max
    ? `<button class="po-mundo${i===POmundoSel?" on":""}" style="--c1:${m.cielo[1]};--c2:${m.cesped[0]}" onclick="POmundoSel=${i};document.querySelectorAll('.po-mundo').forEach((b,j)=>b.classList.toggle('on',j===${i}))"><span>${m.emo}</span><b>${m.nom}</b><i>Nivel ${1+2*i}</i></button>`
    : `<button class="po-mundo bloq" disabled><span>🔒</span><b>Mundo ${i+1}</b><i>Llega al nivel ${1+2*i}</i></button>`).join("")}</div></div>`; }
function menuHTML(){
  const q = (yo==="Vale"||yo==="Achi") ? yo : "Vale", rv = record("Vale"), ra = record("Achi");
  return `<div class="pl-menu-in">
    <div class="po-logo"><span>VACHI HOCKEY</span><b>¡PARADA, VALE!</b><small>Achi tira · Vale para · el público grita</small></div>
    <div class="po-hero"><svg viewBox="-80 -96 160 136">${modeloSVG("Vale","celebra")}</svg><div class="po-hero-t">🥅 Vale es la portera.<br>Muévela, salta y estírate para que no entre ni una.</div></div>
    <div class="po-rec"><div><b>${rv}</b><small>récord jugando Vale</small></div><div><b>${ra}</b><small>récord jugando Achi</small></div></div>
    ${mundosHTML()}
    <button class="pl-go" onclick="POempezar(POmundoSel)">¡A la portería! 🏑</button>
    <details class="pl-como"><summary>¿Cómo se juega?</summary>
      <p>◀ ▶ mover a Vale · ⤒ saltar (bolas altas) · 🧤 estirarse a un lado (bolas lejos y rasas).<br>En la pantalla también vale: desliza hacia arriba para saltar, a un lado para estirarte y toca para ir a ese sitio.</p>
      <p>⭐ Bola dorada = 3 puntos · 💗 bola corazón = una vida más · cada 8 paradas sube el nivel: vaselinas, tiros con efecto y dobles.</p>
      <p>Tienes 3 vidas. La primera vez al día que hagas 8 paradas o más ganas 2🪙 para la tiendita.</p>
      <p>Teclado: flechas para mover, ↑ o espacio saltar, Z y X estirarse.</p></details>
    <div class="po-quien">Juegas como <b>${q}</b> · tu récord: <b>${record(q)}</b></div>
  </div>`;
}
function abrir(){
  if(document.getElementById("po")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="pl" id="po">
    <div class="pl-top"><button class="pl-b" onclick="POsalir()" aria-label="Salir">✕</button><span>🥅 ¡Parada, Vale!</span><button class="pl-b" id="poPausa" onclick="POpausa()" aria-label="Pausa">⏸</button></div>
    <div class="pl-pant"><canvas id="poCv" class="po-cv" style="touch-action:none"></canvas><div class="pl-menu" id="poMenu"></div><div class="pl-fin" id="poFin" hidden></div></div>
    <div class="pl-ctrl" id="poCtrl">
      <div class="pl-pad po-pad"><button data-k="l">◀</button><button data-k="r">▶</button></div>
      <div class="po-acc"><button data-k="estiraI" class="po-est">🧤◀</button><button data-k="salta" class="po-sal">⤒</button><button data-k="estiraD" class="po-est">▶🧤</button></div>
    </div></div>`);
  document.body.classList.add("pl-abierto");
  cvs = document.getElementById("poCv"); ctx = cvs.getContext("2d");
  const ctrl = document.getElementById("poCtrl");
  const baja = e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; e.preventDefault(); const k = b.dataset.k; b.classList.add("ap");
    if(G) G.irA = null; if(k in teclas) teclas[k] = 1; else G && G.cola.push(k); try{ b.setPointerCapture(e.pointerId); }catch(_){} };
  const sube = e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; b.classList.remove("ap"); if(b.dataset.k in teclas) teclas[b.dataset.k] = 0; };
  ctrl.addEventListener("pointerdown", baja); ctrl.addEventListener("pointerup", sube); ctrl.addEventListener("pointercancel", sube); ctrl.addEventListener("lostpointercapture", sube);
  ctrl.addEventListener("contextmenu", e=>e.preventDefault());
  // gestos sobre la pantalla
  let ini = null;
  cvs.addEventListener("pointerdown", e=>{ ini = { x:e.clientX, y:e.clientY, t:performance.now() }; });
  cvs.addEventListener("pointerup", e=>{ if(!ini || !G || G.fase!=="juego") return; const dx = e.clientX-ini.x, dy = e.clientY-ini.y, rc = cvs.getBoundingClientRect();
    if(Math.abs(dx)<18 && Math.abs(dy)<18){ G.irA = (e.clientX-rc.left)/rc.width*W; }
    else if(-dy > Math.abs(dx)) G.cola.push("salta"); else if(Math.abs(dx) > Math.abs(dy)) G.cola.push(dx<0?"estiraI":"estiraD");
    ini = null; });
  addEventListener("keydown", tecla); addEventListener("keyup", tecla); addEventListener("resize", ajustar);
  document.addEventListener("visibilitychange", ocultar);
  menu(); ultimo = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
}
function menu(){
  const m = document.getElementById("poMenu"); m.innerHTML = menuHTML(); m.hidden = false;
  document.getElementById("poFin").hidden = true; document.getElementById("po").classList.add("en-menu");
  G = nuevo(); G.fase = "menu"; G.cola = []; ajustar();
}
const MAP = { ArrowLeft:"l", ArrowRight:"r" }, ACC = { ArrowUp:"salta", " ":"salta", w:"salta", z:"estiraI", Z:"estiraI", x:"estiraD", X:"estiraD" };
function tecla(e){
  if(!document.getElementById("po")) return;
  if(MAP[e.key]){ teclas[MAP[e.key]] = e.type==="keydown"?1:0; e.preventDefault(); }
  else if(ACC[e.key] && e.type==="keydown" && !e.repeat){ G && G.cola.push(ACC[e.key]); e.preventDefault(); }
  else if(e.key==="Escape" && e.type==="keydown") POpausa();
}
function ocultar(){ if(document.hidden && G && G.fase==="juego" && !G.pausa) POpausa(); }
// tocar la pantalla para ir a un sitio
setInterval(()=>{ if(!G || G.irA==null || G.fase!=="juego") return; const dx = G.irA - G.v.x;
  if(Math.abs(dx)<8){ teclas.l = teclas.r = 0; G.irA = null; return; } teclas.l = dx<0?1:0; teclas.r = dx>0?1:0; }, 30);

function terminar(){
  const q = (yo==="Vale"||yo==="Achi") ? yo : "Vale", antes = record(q);
  S.portera = registros(); S.portera.push({ id:uid(), q, paradas:G.paradas, puntos:G.puntos, nivel:G.nivel, f:hoy() });
  if(S.portera.length>40) S.portera = S.portera.slice(-40);
  let premio = "";
  const yaHoy = S.portera.slice(0,-1).some(r=>r.q===q && r.f===hoy() && r.paradas>=8);
  if(G.paradas>=8 && !yaHoy && typeof darPuntos==="function"){ darPuntos(q, 2, "Paradas en ¡Parada, Vale! 🥅", "juego"); premio = `<div class="pl-premio">+2🪙 fichas para ${q} (primer partido del día con 8 paradas)</div>`; }
  try{ guardar(); }catch(e){}
  const nuevoRec = G.paradas > antes && G.paradas>0;
  if(nuevoRec && typeof confeti==="function") confeti();
  const f = document.getElementById("poFin");
  f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">${nuevoRec?"¡Nuevo récord! 🏆":G.paradas>=15?"¡Muralla total! 🧱":"¡Buen partido! 🥅"}</div>
    <div class="po-fin-n"><b>${G.paradas}</b><small>paradas</small></div>
    <div class="pl-fin-s">${G.puntos} puntos · nivel ${G.nivel} · mejor racha ×${G.mejorCombo}<br>récord de ${q}: ${Math.max(antes,G.paradas)}</div>${premio}
    <div class="pl-fin-b"><button class="pl-go" onclick="POempezar(POmundoSel)">Otra vez 🔁</button><button class="pl-sec-b" onclick="POmenu()">Menú</button><button class="pl-sec-b" onclick="POsalir()">Salir</button></div></div>`;
  f.hidden = false;
}
window.POabrir = abrir;
window.POempezar = (m0)=>{ document.getElementById("poMenu").hidden = true; document.getElementById("poFin").hidden = true; document.getElementById("po").classList.remove("en-menu"); G = nuevo(+m0||0); G.cola = []; fondo = pintarFondo(esc, G.mundo); if(G.mundo) G.cartel = { txt:`${MUNDOS[G.mundo].emo} ${MUNDOS[G.mundo].nom.toUpperCase()}`, sub:`Mundo ${G.mundo+1}`, t:0, larga:1, chico:1 }; sonar("toque"); };
window.POmenu = ()=>menu();
window.POpausa = ()=>{ if(!G || G.fase==="menu") return; G.pausa = !G.pausa; const b = document.getElementById("poPausa"); if(b) b.textContent = G.pausa?"▶":"⏸";
  const f = document.getElementById("poFin");
  if(G.pausa){ f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">Tiempo muerto ⏱️</div><div class="pl-fin-b"><button class="pl-go" onclick="POpausa()">Seguir</button><button class="pl-sec-b" onclick="POmenu()">Menú</button><button class="pl-sec-b" onclick="POsalir()">Salir</button></div></div>`; f.hidden = false; }
  else f.hidden = true; };
window.POsalir = ()=>{ cancelAnimationFrame(raf); G = null; document.getElementById("po")?.remove(); document.body.classList.remove("pl-abierto");
  removeEventListener("keydown", tecla); removeEventListener("keyup", tecla); removeEventListener("resize", ajustar); document.removeEventListener("visibilitychange", ocultar);
  teclas.l = teclas.r = 0; if(vista==="juegos") pintar(); };
window.POprueba = ()=>G;

document.head.insertAdjacentHTML("beforeend", `<style>
.po-logo{text-align:center;font-family:Fredoka,sans-serif;line-height:1}.po-logo span{display:block;font-size:13px;letter-spacing:5px;color:#c6f24e}
.po-logo b{display:block;font-size:34px;margin-top:4px;background:linear-gradient(180deg,#fbffd8,#c6f24e 55%,#5ad1a0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #2563ad)}
.po-logo small{display:block;font-family:'Plus Jakarta Sans';font-size:12px;opacity:.75;margin-top:6px}
.po-hero{display:flex;align-items:center;gap:10px;margin-top:12px;background:rgba(198,242,78,.12);border-radius:18px;padding:8px 12px}
.po-hero svg{width:84px;height:72px;flex:none;animation:pl-late 1.4s ease-in-out infinite}.po-hero-t{font-size:13px;line-height:1.45}
.po-mundos{margin-top:10px}.po-mundos>small{display:block;font-size:11px;opacity:.75;margin-bottom:6px}
.po-mundos>div{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.po-mundo{flex:none;width:92px;border:2px solid transparent;border-radius:16px;padding:8px 6px;background:linear-gradient(180deg,var(--c1,#333),var(--c2,#222));color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;text-shadow:0 1px 3px rgba(0,0,0,.6);box-shadow:none}
.po-mundo span{font-size:24px}.po-mundo b{font:700 11px/1.15 Fredoka,system-ui;text-align:center}.po-mundo i{font-style:normal;font-size:10px;opacity:.85}
.po-mundo.on{border-color:#c6f24e;box-shadow:0 0 0 3px rgba(198,242,78,.3)}.po-mundo.bloq{background:rgba(255,255,255,.07);opacity:.7}
.po-rec{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.po-rec>div{background:rgba(255,255,255,.08);border-radius:14px;padding:8px;text-align:center}
.po-rec b{display:block;font-family:Fredoka;font-size:26px;color:#c6f24e}.po-rec small{font-size:11px;opacity:.75}
.po-quien{text-align:center;font-size:12px;opacity:.8;margin-top:10px}
.po-fin-n{margin:8px 0 2px}.po-fin-n b{display:block;font-family:Fredoka;font-size:54px;line-height:1;color:#c6f24e}.po-fin-n small{opacity:.75}
.po-pad{grid-template-columns:repeat(2,64px)!important;grid-template-rows:64px!important}.po-pad [data-k=l]{grid-row:1!important;grid-column:1!important}.po-pad [data-k=r]{grid-row:1!important;grid-column:2!important}
.po-acc{display:flex;gap:8px;align-items:flex-end}
.po-acc button{width:64px;height:64px;border-radius:50%;font-size:18px}
.po-sal{background:linear-gradient(180deg,#e2ff8a,#a5d12f)!important;color:#1E1528!important;font-size:26px!important;width:70px!important;height:70px!important;margin-bottom:12px}
.po-est{background:linear-gradient(180deg,#ffb06b,#ff7a1a)!important;font-size:15px!important}
.po-tile{background:radial-gradient(120% 140% at 0% 0%,#5ad1a0,#2563ad 55%,#16204a)!important}
</style>`);
})();
