/* =====================================================================
   Vachi · Combate de pareja  (juego de lucha 2D original)
   Vale contra Achi con sus mascotas: barra de vida, energía, golpes,
   patadas, combos, ataque especial y súper, tres escenarios propios
   (Concepción de noche, Tel Aviv al atardecer y nuestro salón),
   rondas al mejor de tres y un "Abrazo final" para terminar.
   Se juega a pantalla completa en una capa encima de la app.
   ===================================================================== */
(function(){
const W = 480, H = 420, SUELO = 366;
const TXT = "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif";
const P = {
  Vale: { piel:"#d9a27c", pielS:"#c4875f", top:"#2f5fb3", top2:"#24498c", pant:"#2b2d36", zap:"#f4f1ff", color:"#7C5CFF",
          esp:"Empanada voladora", sup:"Cueca relámpago" },
  Achi: { piel:"#f3cdb2", pielS:"#e2b293", top:"#F0508C", top2:"#c93a6f", pant:"#3a4677", zap:"#fff4e0", color:"#F0508C",
          esp:"Pelota de matkot", sup:"Ola de Tel Aviv" }
};
const ESC = [
  { id:"conce",  nom:"Concepción de noche", emo:"🌉" },
  { id:"telaviv",nom:"Playa de Tel Aviv",   emo:"🌅" },
  { id:"salon",  nom:"Nuestro salón",       emo:"🛋️" }
];
const DIF = { facil:{nom:"Suave", tick:.6, blq:.15, agr:.45, dmg:.8}, normal:{nom:"Normal", tick:.36, blq:.35, agr:.65, dmg:1}, dificil:{nom:"Picante", tick:.2, blq:.6, agr:.85, dmg:1.15} };
const ATK = {
  punch:{dur:.30, a0:.09, a1:.17, alc:84, dmg:6,  kb:140, al:-100},
  kick: {dur:.44, a0:.16, a1:.27, alc:98, dmg:9,  kb:230, al:-60},
  upper:{dur:.55, a0:.10, a1:.24, alc:80, dmg:12, kb:150, al:-110, lanza:true},
  aire: {dur:.40, a0:.08, a1:.30, alc:86, dmg:8,  kb:160, al:-60}
};
const PALABRAS = ["¡PUM!","¡ZAS!","¡PAF!","¡TOMA!","¡BUM!","¡CHAS!"];

/* ---------- utilidades ---------- */
const lerp = (a,b,t)=>a+(b-a)*t, cl = (v,a,b)=>Math.max(a,Math.min(b,v));
const ease = t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const rad = d=>d*Math.PI/180;
function rnd(seed){ let s = seed|0 || 1; return ()=>((s = (s*16807)%2147483647)/2147483647); }
function sonar(t){ try{ typeof VSonido==="function" && VSonido(t); }catch(e){} }

/* ---------- cabezas de las mascotas (SVG → imagen) ---------- */
const cabezas = {};
function cabeza(q, exp){
  const k = q+exp; if(cabezas[k]) return cabezas[k];
  const img = new Image();
  let inner = ""; try{ inner = modeloSVG(q, exp); }catch(e){}
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -96 160 136" width="320" height="272">${inner}</svg>`);
  return cabezas[k] = img;
}

/* ---------- poses (ángulos en grados) ---------- */
const BASE = { t:6, sF:35, eF:105, sB:22, eB:112, hF:14, kF:12, hB:-12, kB:10, y:0, rot:0, hd:0 };
const POS = {
  punch:{ t:14, sF:90, eF:2, sB:30, eB:120, hF:26, kF:4, hB:-22, kB:6 },
  kick: { t:-20, sF:50, eF:100, sB:-20, eB:80, hF:100, kF:0, hB:-6, kB:4, y:-2 },
  upper:{ t:-6, sF:172, eF:4, sB:10, eB:110, hF:24, kF:8, hB:-18, kB:20, y:-10 },
  aire: { t:-8, sF:60, eF:90, sB:-30, eB:60, hF:85, kF:6, hB:30, kB:100 },
  block:{ t:-6, sF:62, eF:122, sB:56, eB:126, hF:16, kF:22, hB:-16, kB:22, y:5 },
  hit:  { t:-24, sF:-14, eF:40, sB:-36, eB:40, hF:4, kF:12, hB:-22, kB:6, hd:-14 },
  jump: { t:4, sF:140, eF:20, sB:120, eB:30, hF:62, kF:96, hB:26, kB:92 },
  tira0:{ t:-12, sF:-80, eF:50, sB:40, eB:100, hF:20, kF:10, hB:-20, kB:10 },
  tira1:{ t:20, sF:112, eF:4, sB:-10, eB:60, hF:30, kF:6, hB:-24, kB:8 },
  gira: { t:0, sF:92, eF:0, sB:-92, eB:0, hF:10, kF:6, hB:-10, kB:6 },
  manos:{ t:-8, sF:168, eF:8, sB:160, eB:12, hF:18, kF:8, hB:-18, kB:8 },
  gana: { t:0, sF:160, eF:16, sB:150, eB:20, hF:10, kF:4, hB:-10, kB:4 },
  abraza:{t:10, sF:80, eF:70, sB:70, eB:80, hF:12, kF:6, hB:-12, kB:6 }
};
function mezcla(a, b, k){ const o = {}; for(const n in BASE) o[n] = lerp(a[n]??BASE[n], b[n]??BASE[n], k); return o; }
function fase(p, a0, a1){ return p<a0 ? ease(p/a0) : p<a1 ? 1 : 1-ease(cl((p-a1)/(1-a1),0,1)); }

/* ---------- escenarios (se pintan una vez) ---------- */
function pintarEscenario(id, s){
  const c = document.createElement("canvas"); c.width = Math.round(W*s); c.height = Math.round(H*s);
  const g = c.getContext("2d"); g.scale(s,s); const r = rnd(id.length*977);
  const grad = (y0,y1,cols)=>{ const l = g.createLinearGradient(0,y0,0,y1); cols.forEach((c,i)=>l.addColorStop(i/(cols.length-1),c)); return l; };
  const rect = (x,y,w,h,f)=>{ g.fillStyle=f; g.fillRect(x,y,w,h); };
  if(id==="conce"){
    rect(0,0,W,H,grad(0,300,["#0b1035","#28205a","#6a3f83","#c26a8a"]));
    for(let i=0;i<70;i++){ g.fillStyle=`rgba(255,255,255,${.3+r()*.7})`; g.beginPath(); g.arc(r()*W, r()*200, r()*1.4+.3, 0, 7); g.fill(); }
    g.fillStyle="#fff6d8"; g.beginPath(); g.arc(395,62,22,0,7); g.fill(); g.fillStyle="#2a2160"; g.beginPath(); g.arc(404,56,20,0,7); g.fill();
    // cerros
    g.fillStyle="#3b2a63"; g.beginPath(); g.moveTo(0,250); g.bezierCurveTo(80,200,150,215,220,240); g.bezierCurveTo(300,205,380,200,480,235); g.lineTo(480,300); g.lineTo(0,300); g.fill();
    g.fillStyle="#2b1f4d"; g.beginPath(); g.moveTo(0,275); g.bezierCurveTo(120,245,260,262,480,258); g.lineTo(480,300); g.lineTo(0,300); g.fill();
    for(let i=0;i<40;i++){ g.fillStyle=["#ffd36b","#ffb86b","#fff1b0"][i%3]; g.fillRect(r()*W, 258+r()*36, 2, 2); }
    // río Biobío
    rect(0,292,W,40,grad(292,332,["#1c2d6b","#28418a"]));
    // puente largo con farolas
    g.fillStyle="#141433"; g.fillRect(0,286,W,7);
    for(let x=10;x<W;x+=38){ g.fillRect(x,293,6,30); g.fillStyle="rgba(255,214,107,.25)"; g.fillRect(x-4,300,14,30); g.fillStyle="#141433"; }
    for(let x=0;x<W;x+=24){ g.fillStyle="#141433"; g.fillRect(x+10,272,2,14); g.fillStyle="#ffd36b"; g.beginPath(); g.arc(x+11,271,2.6,0,7); g.fill();
      g.fillStyle="rgba(255,211,107,.35)"; g.fillRect(x+9,300+((x/24)%3)*6,5,2); }
    // campanil
    const cx=88; g.fillStyle="#e9e2f5"; g.fillRect(cx-14,150,28,140); g.fillStyle="#cfc4e6"; g.fillRect(cx+4,150,10,140);
    g.fillStyle="#e9e2f5"; g.beginPath(); g.moveTo(cx-18,150); g.lineTo(cx,108); g.lineTo(cx+18,150); g.fill();
    g.fillStyle="#5a4a8a"; for(let y=170;y<280;y+=22) g.fillRect(cx-6,y,12,12);
    g.fillStyle="#fff8dc"; g.beginPath(); g.arc(cx,132,7,0,7); g.fill(); g.strokeStyle="#5a4a8a"; g.lineWidth=1.4; g.beginPath(); g.moveTo(cx,132); g.lineTo(cx,127); g.moveTo(cx,132); g.lineTo(cx+4,133); g.stroke();
    // plaza
    rect(0,332,W,H-332,grad(332,H,["#4b3b6b","#2c2245"]));
    g.strokeStyle="rgba(255,255,255,.08)"; g.lineWidth=1; for(let i=-8;i<=8;i++){ g.beginPath(); g.moveTo(W/2+i*20,332); g.lineTo(W/2+i*90,H); g.stroke(); }
    for(let y=340;y<H;y+=y*.06){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
    // banderines chilenos
    g.strokeStyle="#ffffffaa"; g.lineWidth=1; g.beginPath(); g.moveTo(0,18); g.quadraticCurveTo(W/2,52,W,18); g.stroke();
    for(let i=0;i<16;i++){ const x=15+i*30, y=18+Math.sin(Math.PI*(x/W))*30; g.fillStyle=["#d52b1e","#ffffff","#2f5fb3"][i%3]; g.beginPath(); g.moveTo(x-7,y); g.lineTo(x+7,y); g.lineTo(x,y+14); g.fill(); }
  }
  if(id==="telaviv"){
    rect(0,0,W,H,grad(0,290,["#ff9a8b","#ffb88c","#ffd59a","#ffe9b8"]));
    g.fillStyle="#fff3c4"; g.beginPath(); g.arc(150,282,46,Math.PI,0); g.fill(); g.fillStyle="rgba(255,243,196,.4)"; g.beginPath(); g.arc(150,282,62,Math.PI,0); g.fill();
    g.fillStyle="rgba(255,255,255,.55)"; [[60,70,40],[300,50,56],[410,96,36]].forEach(([x,y,w])=>{ g.beginPath(); g.ellipse(x,y,w,9,0,0,7); g.ellipse(x+w*.4,y-6,w*.5,8,0,0,7); g.fill(); });
    rect(0,282,W,46,grad(282,328,["#3f7fc8","#2b5f9c"]));
    for(let i=0;i<30;i++){ g.fillStyle="rgba(255,240,200,.6)"; g.fillRect(120+r()*60-30+(r()-.5)*80, 286+r()*38, 8+r()*10, 2); }
    // edificios Bauhaus blancos
    const ed=(x,w,h,col)=>{ g.fillStyle=col; g.fillRect(x,328-h,w,h); g.fillStyle="#e8dcc8";
      for(let y=328-h+14;y<320;y+=22){ g.beginPath(); g.roundRect(x+4,y,w-8,10,5); g.fill(); g.fillStyle="#7a9cc6"; for(let wx=x+8;wx<x+w-12;wx+=14) g.fillRect(wx,y-8,8,7); g.fillStyle="#e8dcc8"; } };
    ed(300,62,120,"#fbf6ee"); ed(366,48,92,"#f4ead8"); ed(418,62,150,"#fff9f0"); ed(250,44,70,"#f1e4cf");
    // palmeras
    const palma=(x,h)=>{ g.strokeStyle="#7a5232"; g.lineWidth=6; g.beginPath(); g.moveTo(x,332); g.quadraticCurveTo(x+12,332-h/2,x+4,332-h); g.stroke();
      g.fillStyle="#2f8a5a"; for(let a=0;a<6;a++){ const an=a*Math.PI/3+.3; g.beginPath(); g.ellipse(x+4+Math.cos(an)*20,332-h+Math.sin(an)*8,24,6,an,0,7); g.fill(); } };
    palma(36,140); palma(232,110);
    // arena
    rect(0,328,W,H-328,grad(328,H,["#f3d9a4","#e6c184"]));
    for(let i=0;i<160;i++){ g.fillStyle="rgba(160,110,60,.25)"; g.fillRect(r()*W, 332+r()*88, 2, 1.5); }
    // toalla, palas de matkot y socorrista
    g.fillStyle="#5ad1a0"; g.save(); g.translate(400,392); g.rotate(-.08); g.fillRect(-36,-10,72,22); g.fillStyle="#fff"; for(let i=-30;i<36;i+=14) g.fillRect(i,-10,6,22); g.restore();
    g.fillStyle="#7a4b2a"; g.beginPath(); g.ellipse(70,398,13,10,.4,0,7); g.fill(); g.fillRect(58,402,4,14);
    g.fillStyle="#ffcf3a"; g.beginPath(); g.arc(88,392,4,0,7); g.fill();
    g.strokeStyle="#c0392b"; g.lineWidth=3; g.beginPath(); g.moveTo(190,328); g.lineTo(200,288); g.lineTo(210,328); g.stroke(); g.fillStyle="#c0392b"; g.fillRect(186,280,28,10); g.fillStyle="#fff"; g.fillRect(186,276,28,4);
  }
  if(id==="salon"){
    rect(0,0,W,H,grad(0,330,["#ffe3d6","#ffd2c4"]));
    g.fillStyle="rgba(240,80,140,.08)"; for(let y=10;y<320;y+=26) for(let x=(y/26%2)*13;x<W;x+=26){ g.beginPath(); g.arc(x,y,3,0,7); g.fill(); }
    // ventana con la ciudad
    g.fillStyle="#fff"; g.fillRect(286,52,150,120); const v = grad(58,166,["#1d1f4f","#5a3d8a"]); g.fillStyle=v; g.fillRect(292,58,138,108);
    g.fillStyle="#fff6d8"; g.beginPath(); g.arc(400,82,10,0,7); g.fill();
    g.fillStyle="#2a2650"; [[292,120,24,46],[318,104,20,62],[340,128,30,38],[372,112,22,54],[396,132,34,34]].forEach(a=>g.fillRect(...a));
    g.fillStyle="#ffd36b"; for(let i=0;i<22;i++) g.fillRect(296+r()*130, 112+r()*50, 3, 3);
    g.fillStyle="#fff"; g.fillRect(358,58,4,108); g.fillRect(292,110,138,4);
    g.fillStyle="#f0508c"; g.fillRect(276,46,170,8);
    // cuadro con corazón V+A
    g.fillStyle="#7C5CFF"; g.fillRect(70,60,80,64); g.fillStyle="#fff"; g.fillRect(76,66,68,52);
    g.fillStyle="#F0508C"; g.beginPath(); g.moveTo(110,108); g.bezierCurveTo(84,90,92,72,110,84); g.bezierCurveTo(128,72,136,90,110,108); g.fill();
    g.fillStyle="#1E1528"; g.font=`700 10px ${TXT}`; g.textAlign="center"; g.fillText("V + A",110,80);
    // lámpara
    g.strokeStyle="#1E1528"; g.lineWidth=3; g.beginPath(); g.moveTo(40,330); g.lineTo(40,190); g.stroke(); g.fillStyle="#ffd36b"; g.beginPath(); g.moveTo(22,192); g.lineTo(58,192); g.lineTo(50,162); g.lineTo(30,162); g.fill();
    g.fillStyle="rgba(255,211,107,.18)"; g.beginPath(); g.moveTo(22,192); g.lineTo(58,192); g.lineTo(90,330); g.lineTo(-10,330); g.fill();
    // sofá rosa
    g.fillStyle="#f78fb3"; g.beginPath(); g.roundRect(150,236,190,70,18); g.fill(); g.fillStyle="#ff9fc0"; g.beginPath(); g.roundRect(162,262,166,40,12); g.fill();
    g.fillStyle="#e2729b"; g.beginPath(); g.roundRect(138,252,30,62,12); g.fill(); g.beginPath(); g.roundRect(322,252,30,62,12); g.fill();
    g.fillStyle="#7C5CFF"; g.beginPath(); g.roundRect(180,244,34,28,8); g.fill(); g.fillStyle="#ffd36b"; g.beginPath(); g.roundRect(278,244,34,28,8); g.fill();
    // nevera con corazón
    g.fillStyle="#fff"; g.beginPath(); g.roundRect(404,196,58,136,10); g.fill(); g.strokeStyle="#e4d6ef"; g.lineWidth=2; g.beginPath(); g.moveTo(404,246); g.lineTo(462,246); g.stroke();
    g.fillStyle="#FF7A8A"; g.beginPath(); g.moveTo(433,232); g.bezierCurveTo(418,220,424,208,433,216); g.bezierCurveTo(442,208,448,220,433,232); g.fill();
    g.fillStyle="#ffd36b"; g.fillRect(414,260,12,12); g.fillStyle="#5ad1a0"; g.fillRect(432,270,12,12);
    // planta
    g.fillStyle="#c4683a"; g.beginPath(); g.moveTo(360,300); g.lineTo(390,300); g.lineTo(386,332); g.lineTo(364,332); g.fill();
    g.fillStyle="#2f8a5a"; for(let a=0;a<7;a++){ g.beginPath(); g.ellipse(375+Math.cos(a)*12,282-a*3,7,18,a-3,0,7); g.fill(); }
    // suelo de madera y alfombra
    rect(0,330,W,H-330,grad(330,H,["#c98f5e","#a8703f"]));
    g.strokeStyle="rgba(80,40,10,.25)"; g.lineWidth=1; for(let y=340;y<H;y+=16){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); for(let x=(y%32)*3;x<W;x+=96){ g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+16); g.stroke(); } }
    g.fillStyle="#7C5CFF"; g.beginPath(); g.ellipse(W/2,388,190,26,0,0,7); g.fill(); g.fillStyle="#9b82ff"; g.beginPath(); g.ellipse(W/2,388,166,19,0,0,7); g.fill();
    g.strokeStyle="#ffd36b"; g.setLineDash([4,6]); g.lineWidth=2; g.beginPath(); g.ellipse(W/2,388,178,22,0,0,7); g.stroke(); g.setLineDash([]);
  }
  return c;
}

/* ---------- estado del juego ---------- */
let G = null, raf = 0, ultimo = 0, cvs, ctx, esc = 1, fondo = null, cfg = null;
const teclas = { l:0, r:0, blk:0 }, cola = [];

function nuevoLuchador(q, x, dir, cpu){
  return { q, x, y:0, vx:0, vy:0, dir, hp:100, hpV:100, en:0, st:"idle", t:0, dur:0, hecho:false, combo:0, ultP:-9, cpu, wins:0, hitT:0, ia:{t:0, mov:0, blq:0} };
}
function empezarRonda(){
  const a = G.a, b = G.b;
  Object.assign(a, { x:150, y:0, vx:0, vy:0, dir:1, hp:100, hpV:100, st:"idle", t:0 });
  Object.assign(b, { x:330, y:0, vx:0, vy:0, dir:-1, hp:100, hpV:100, st:"idle", t:0 });
  G.proy = []; G.part = []; G.tiempo = 60; G.fase = "intro"; G.ft = 0; G.lento = 0;
  G.cartel = { txt:`RONDA ${G.ronda}`, sub: G.ronda===3?"¡La decisiva!":"", t:0 };
  sonar("abrir");
}

function iniciar(opc){
  cfg = opc;
  const yoQ = opc.yo, otra = yoQ==="Vale"?"Achi":"Vale";
  G = { a: nuevoLuchador(yoQ, 150, 1, false), b: nuevoLuchador(otra, 330, -1, true), ronda:1, escena: opc.escena, dif: DIF[opc.dif], proy:[], part:[], shake:0, stop:0, tiempo:60, fase:"intro", ft:0 };
  G.a.en = 0; G.b.en = 0;
  ajustar(); empezarRonda();
  ["feliz","celebra","triste"].forEach(e=>{ cabeza("Vale",e); cabeza("Achi",e); });
}

/* ---------- acciones ---------- */
function puede(f){ return ["idle","walk","block"].includes(f.st) && G.fase==="pelea"; }
function cambiar(f, st, dur){ f.st = st; f.t = 0; f.dur = dur||0; f.hecho = false; }
function accion(f, k){
  if(G.fase!=="pelea") return true;
  const enAire = f.y < -1;
  if(enAire && (k==="p"||k==="k") && f.st==="jump"){ cambiar(f,"aire",ATK.aire.dur); return true; }
  if(f.st==="jump" || f.st==="aire") return k!=="u" ? false : true;
  if(!puede(f)) return false;
  if(k==="u"){ if(!enAire){ f.vy = -600; f.vx = (f.cpu? f.ia.mov : (teclas.r-teclas.l))*170; cambiar(f,"jump"); sonar("toque"); } return true; }
  if(k==="p"){ const ahora = G.reloj; f.combo = ahora - f.ultP < .55 ? f.combo+1 : 1; f.ultP = ahora;
    if(f.combo>=3){ f.combo = 0; cambiar(f,"upper",ATK.upper.dur); } else cambiar(f,"punch",ATK.punch.dur); return true; }
  if(k==="k"){ cambiar(f,"kick",ATK.kick.dur); return true; }
  if(k==="s"){
    if(f.en>=100){ f.en = 0; cambiar(f,"super", f.q==="Vale"?1.5:1.35); G.lento = .45; G.cartel = { txt:P[f.q].sup.toUpperCase(), sub:"¡SÚPER!", t:0, chico:1 }; sonar("jefe"); return true; }
    if(f.en>=35){ f.en -= 35; cambiar(f,"special",.5); return true; }
    if(!f.cpu){ G.aviso = { txt:"Falta energía ✨", t:0 }; sonar("error"); }
  }
  return true;
}
function golpear(at, df, dmg, kb, lanza, x, y){
  if(df.st==="ko") return;
  const cubre = df.st==="block" && Math.sign(at.x-df.x)===df.dir;
  if(at.cpu) dmg *= G.dif.dmg;
  if(cubre){ df.hp = Math.max(0, df.hp - dmg*.15); df.vx = Math.sign(df.x-at.x)*kb*.6; df.en = Math.min(100, df.en+6); chispa(x,y,"#9fd8ff",6); sonar("toque"); G.stop = .04; return; }
  df.hp = Math.max(0, df.hp - dmg); at.en = Math.min(100, at.en+8); df.en = Math.min(100, df.en+5);
  df.vx = Math.sign(df.x-at.x||-df.dir)*kb; df.hitT = .4;
  if(lanza || df.hp<=0){ df.vy = -420; }
  cambiar(df, "hit", lanza?.75:.34);
  chispa(x, y, P[at.q].color, 14); G.shake = Math.min(14, 4+dmg*.6); G.stop = dmg>=12?.12:.06;
  G.part.push({ tipo:"txt", x, y:y-20, vx:0, vy:-40, t:0, vida:.7, txt:PALABRAS[(Math.random()*PALABRAS.length)|0], col:P[at.q].color });
  sonar("golpe");
  if(df.hp<=0) ko(df, at);
}
function chispa(x,y,col,n){
  for(let i=0;i<n;i++){ const a = Math.random()*Math.PI*2, v = 90+Math.random()*220;
    G.part.push({ tipo: i%4===0?"cor":"est", x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-60, t:0, vida:.45+Math.random()*.35, col: i%3?col:"#ffd36b", r:2+Math.random()*3 }); }
  G.part.push({ tipo:"aro", x, y, t:0, vida:.25, col });
}
function ko(df, at){
  cambiar(df,"ko"); G.fase = "ko"; G.ft = 0; G.lento = 1.1;
  at.wins++; G.cartel = { txt:"¡K.O.!", sub:`Gana la ronda ${at.q}`, t:0 }; sonar("jefe");
}

/* ---------- física y lógica ---------- */
function paso(dt){
  G.reloj = (G.reloj||0) + dt; G.ft += dt;
  if(G.cartel) G.cartel.t += dt; if(G.aviso){ G.aviso.t += dt; if(G.aviso.t>1.2) G.aviso = null; }
  const A = G.a, B = G.b;
  if(G.fase==="intro" && G.ft>1.8){ G.fase = "pelea"; G.cartel = { txt:"¡A PELEAR!", t:0 }; sonar("exito"); }
  if(G.fase==="pelea"){
    G.tiempo -= dt;
    if(G.tiempo<=0){ G.tiempo = 0; const w = A.hp===B.hp ? null : (A.hp>B.hp?A:B);
      if(w){ w.wins++; cambiar(w===A?B:A,"ko"); } G.fase = "ko"; G.ft = 0; G.cartel = { txt:"¡TIEMPO!", sub: w?`Gana la ronda ${w.q}`:"¡Empate!", t:0 }; }
  }
  if(G.fase==="ko" && G.ft>2.6){
    const gan = A.wins>=2 ? A : B.wins>=2 ? B : null;
    if(gan || G.ronda>=5){ G.fase = "final"; G.ft = 0; G.gan = gan || (A.wins>=B.wins?A:B); G.per = G.gan===A?B:A; cambiar(G.gan,"win"); G.cartel = { txt:`¡GANA ${G.gan.q.toUpperCase()}!`, t:0 }; sonar("exito"); typeof confeti==="function" && confeti(); }
    else { G.ronda++; empezarRonda(); }
  }
  if(G.fase==="final"){ abrazo(dt); if(G.ft>6.2 && !G.fin){ G.fin = 1; terminar(); } }

  // entrada de la jugadora
  if(G.fase==="pelea"){
    // las órdenes esperan un momento si la jugadora aún está ocupada (golpe recibido, ataque anterior)
    for(let i=cola.length-1;i>=0;i--){ const c = cola[i]; c.t = (c.t||0)+dt; }
    const pend = cola.splice(0); pend.forEach(c=>{ if(!accion(A, c.k) && c.t<.3) cola.push(c); });
    if(puede(A)){
      const m = teclas.r - teclas.l;
      if(teclas.blk && A.y>=0){ if(A.st!=="block") cambiar(A,"block"); A.vx = 0; }
      else if(m){ if(A.st!=="walk") cambiar(A,"walk"); A.vx = m*(m===A.dir?160:125); }
      else { if(A.st!=="idle") cambiar(A,"idle"); A.vx = 0; }
    }
    ia(B, A, dt);
  } else cola.length = 0;

  [A,B].forEach(f=>{ f.t += dt; logica(f, f===A?B:A, dt); });
  // empuje para que no se atraviesen
  const d = B.x - A.x, min = 62;
  if(Math.abs(d)<min && Math.abs(A.y-B.y)<90){ const e = (min-Math.abs(d))/2*Math.sign(d||1); A.x -= e; B.x += e; }
  [A,B].forEach(f=>{ f.x = cl(f.x, 30, W-30); f.hpV = lerp(f.hpV, f.hp, Math.min(1, dt*2.2)); });
  if(G.fase!=="final"){ if(A.y>=0 && !["hit","ko","super"].includes(A.st)) A.dir = Math.sign(B.x-A.x)||A.dir; if(B.y>=0 && !["hit","ko","super"].includes(B.st)) B.dir = Math.sign(A.x-B.x)||B.dir; }
  proyectiles(dt);
  G.part = G.part.filter(p=>{ p.t += dt; if(p.vx!==undefined){ p.x += p.vx*dt; p.y += p.vy*dt; if(p.tipo!=="txt") p.vy += 500*dt; } return p.t < p.vida; });
  G.shake = Math.max(0, G.shake - dt*40);
}
function logica(f, o, dt){
  // gravedad
  if(f.y<0 || f.vy<0){ f.vy += 1500*dt; f.y += f.vy*dt; if(f.y>=0){ f.y = 0; f.vy = 0; if(f.st==="jump"||f.st==="aire") cambiar(f,"idle"); } }
  const friccion = f.y<0 ? 0 : (["walk","super"].includes(f.st) ? 0 : 7);
  f.x += f.vx*dt; if(friccion) f.vx *= Math.max(0, 1-friccion*dt);
  const a = ATK[f.st];
  if(a){
    if(!f.hecho && f.t>=a.a0 && f.t<=a.a1){
      const dx = (o.x - f.x)*f.dir, alto = Math.abs((f.y + a.al) - (o.y - 80));
      if(dx>0 && dx<a.alc && alto<90){ f.hecho = true; golpear(f, o, a.dmg, a.kb, a.lanza, f.x+f.dir*(a.alc-18), SUELO+f.y+a.al); }
    }
    if(f.st==="upper" && f.t<.2) f.y = Math.min(f.y, -Math.sin(f.t/.2*Math.PI/2)*14);
    if(f.t>=a.dur) cambiar(f, f.y<0?"jump":"idle");
  }
  if(f.st==="special"){
    if(!f.hecho && f.t>=.24){ f.hecho = true;
      G.proy.push({ q:f.q, de:f, x:f.x+f.dir*40, y:f.y-104, vx:f.dir*(f.q==="Vale"?320:430), tipo:f.q==="Vale"?"empanada":"pelota", t:0, dmg: f.q==="Vale"?12:10 }); sonar("toque"); }
    if(f.t>=f.dur) cambiar(f,"idle");
  }
  if(f.st==="super"){
    if(f.q==="Vale"){
      if(f.t>.25 && f.t<1.25){ f.vx = f.dir*270; f.ultG = f.ultG||0;
        if(Math.abs(o.x-f.x)<78 && Math.abs(o.y-f.y)<90 && f.t-f.ultG>.17){ f.ultG = f.t; const ult = f.t>1.05; golpear(f, o, ult?8:4.5, ult?260:60, ult, (f.x+o.x)/2, SUELO+f.y-90); if(o.st==="hit") o.dur = .2; }
        if(Math.random()<.6) G.part.push({ tipo:"cor", x:f.x+(Math.random()-.5)*50, y:SUELO+f.y-60-Math.random()*80, vx:-f.dir*60, vy:-40, t:0, vida:.5, col:["#d52b1e","#fff","#2f5fb3"][(Math.random()*3)|0], r:3 });
      } else f.vx = 0;
    } else {
      f.vx = 0;
      if(!f.hecho && f.t>.55){ f.hecho = true; G.proy.push({ q:f.q, de:f, x:f.x+f.dir*55, y:0, vx:f.dir*280, tipo:"ola", t:0, dmg:26 }); G.shake = 8; sonar("tierra"); }
    }
    if(f.t>=f.dur){ f.ultG = 0; cambiar(f,"idle"); }
  }
  if(f.st==="hit" && f.t>=f.dur && f.y>=0) cambiar(f, f.hp<=0?"ko":"idle");
}
function proyectiles(dt){
  for(const p of G.proy){
    p.t += dt; p.x += p.vx*dt;
    const o = p.de===G.a ? G.b : G.a;
    if(p.tipo==="ola"){
      if(!p.golpe && Math.abs(o.x-p.x)<40 && o.y>-110){ p.golpe = 1; golpear(p.de, o, p.dmg, 300, true, o.x, SUELO-60); }
      if(Math.random()<.5) G.part.push({ tipo:"est", x:p.x-Math.sign(p.vx)*20, y:SUELO-Math.random()*90, vx:-p.vx*.2, vy:-80, t:0, vida:.5, col:"#bfe6ff", r:3 });
    } else if(!p.fin && Math.abs(o.x-p.x)<26 && Math.abs((SUELO+o.y-90)-(SUELO+p.y))<55){ p.fin = 1; golpear(p.de, o, p.dmg, 180, false, p.x, SUELO+p.y); }
  }
  // dos proyectiles se anulan
  const pa = G.proy.filter(p=>p.de===G.a && p.tipo!=="ola"), pb = G.proy.filter(p=>p.de===G.b && p.tipo!=="ola");
  pa.forEach(x=>pb.forEach(y=>{ if(!x.fin && !y.fin && Math.abs(x.x-y.x)<24){ x.fin = y.fin = 1; chispa((x.x+y.x)/2, SUELO+x.y, "#ffd36b", 10); sonar("golpe"); } }));
  G.proy = G.proy.filter(p=>!p.fin && p.x>-80 && p.x<W+80);
}

/* ---------- la máquina (rival) ---------- */
function ia(f, o, dt){
  const D = G.dif, I = f.ia; I.t -= dt; I.blq -= dt;
  if(f.st==="block" && I.blq<=0) cambiar(f,"idle");
  if(!puede(f)) return;
  const dist = Math.abs(o.x - f.x), ataca = ["punch","kick","upper","aire","special","super"].includes(o.st);
  const viene = G.proy.some(p=>p.de===o && Math.sign(f.x-p.x)===Math.sign(p.vx) && Math.abs(f.x-p.x)<150);
  if(I.mov && f.st!=="block"){ if(f.st!=="walk") cambiar(f,"walk"); f.vx = I.mov*(I.mov===f.dir?150:120); }
  if(I.t>0) return;
  I.t = D.tick*(.7+Math.random()*.6); I.mov = 0;
  if((ataca && dist<110 || viene) && Math.random()<D.blq){ if(viene && Math.random()<.45) accion(f,"u"); else { cambiar(f,"block"); f.vx = 0; I.blq = .45; } return; }
  if(f.en>=100 && Math.random()<.5 && dist<260){ accion(f,"s"); return; }
  if(dist>160){ if(f.en>=35 && Math.random()<.35*D.agr) { accion(f,"s"); return; } I.mov = Math.sign(o.x-f.x); return; }
  if(dist<88){
    const r = Math.random();
    if(r<D.agr*.55) accion(f,"p"); else if(r<D.agr*.9) accion(f,"k"); else if(r<.93) I.mov = -Math.sign(o.x-f.x); else accion(f,"u");
    if(f.st==="punch" && Math.random()<D.agr) setTimeout(()=>G&&accion(f,"p"), 200);
    return;
  }
  if(Math.random()<.12) accion(f,"u");
  I.mov = Math.sign(o.x-f.x);
}

/* ---------- abrazo final ---------- */
function abrazo(dt){
  const g = G.gan, p = G.per, t = G.ft;
  if(t>1.6 && p.st==="ko"){ cambiar(p,"idle"); p.y = 0; }
  if(t>1.8 && t<3.4){ const meta = p.x - g.dir*44; g.dir = Math.sign(p.x-g.x)||g.dir; p.dir = -g.dir; const dx = meta - g.x; g.vx = Math.abs(dx)>4 ? Math.sign(dx)*170 : 0; if(g.st!=="walk"&&Math.abs(dx)>4) cambiar(g,"walk"); if(Math.abs(dx)<=4 && g.st!=="abraza"){ cambiar(g,"abraza"); cambiar(p,"abraza"); G.cartel = { txt:"ABRAZO FINAL", sub:"💞 nadie pierde en esta casa", t:0 }; sonar("amor"); } }
  if(g.st==="abraza"){ g.vx = 0; p.vx = 0; if(Math.random()<.22) G.part.push({ tipo:"cor", x:(g.x+p.x)/2+(Math.random()-.5)*90, y:SUELO-185, vx:(Math.random()-.5)*120, vy:-60-Math.random()*90, t:0, vida:1.3, col:["#F0508C","#FF7A8A","#7C5CFF","#ffd36b"][(Math.random()*4)|0], r:4+Math.random()*4 }); }
}

/* ---------- dibujo ---------- */
function pose(f){
  const t = f.t; let p = { ...BASE };
  const bob = Math.sin(G.reloj*6 + (f===G.a?0:1.5))*2;
  switch(f.st){
    case "idle": p.y = bob; p.sF += bob*2; break;
    case "walk": { const s = Math.sin(t*12)*(f.vx*f.dir>=0?1:-1); p.hF = 14+s*24; p.hB = -12-s*24; p.kF = 12+Math.max(0,-s)*30; p.kB = 10+Math.max(0,s)*30; p.y = Math.abs(Math.cos(t*12))*-3; break; }
    case "punch": case "kick": case "upper": case "aire": { const a = ATK[f.st]; p = mezcla(f.st==="aire"?POS.jump:BASE, POS[f.st], fase(t/a.dur, a.a0/a.dur, a.a1/a.dur)); break; }
    case "block": p = mezcla(BASE, POS.block, Math.min(1,t/.08)); break;
    case "hit": p = mezcla(POS.hit, BASE, cl((t-.12)/(f.dur||.3),0,1)); break;
    case "jump": p = mezcla(BASE, POS.jump, Math.min(1,t/.15)); break;
    case "special": p = t<.24 ? mezcla(BASE, POS.tira0, ease(t/.24)) : mezcla(POS.tira1, BASE, cl((t-.3)/.2,0,1)); if(t>=.24 && t<.3) p = mezcla(POS.tira1, POS.tira1, 1); break;
    case "super": if(f.q==="Vale"){ p = mezcla(BASE, POS.gira, Math.min(1,t/.2)); p.spin = t>.25&&t<1.25 ? (t-.25)*1440 : 0; } else { p = t<.55 ? mezcla(BASE, POS.manos, ease(Math.min(1,t/.4))) : mezcla(POS.tira1, BASE, cl((t-.9)/.4,0,1)); } break;
    case "ko": p = mezcla(POS.hit, POS.hit, 1); p.caida = Math.min(1, t/.4); break;
    case "win": { const b = Math.abs(Math.sin(t*5)); p = mezcla(BASE, POS.gana, Math.min(1,t/.3)); p.y = -b*16; break; }
    case "abraza": p = mezcla(BASE, POS.abraza, Math.min(1,t/.3)); p.y = Math.sin(t*4)*2; break;
  }
  return p;
}
function miembro(x0,y0,a1,l1,a2,l2,dir,col,ancho){
  const x1 = x0 + Math.sin(rad(a1))*l1*dir, y1 = y0 + Math.cos(rad(a1))*l1;
  const x2 = x1 + Math.sin(rad(a2))*l2*dir, y2 = y1 + Math.cos(rad(a2))*l2;
  ctx.strokeStyle = col; ctx.lineWidth = ancho; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  return [x2,y2,x1,y1];
}
function luchador(f){
  const c = P[f.q], p = pose(f), d = f.dir;
  const bx = f.x, by = SUELO + f.y;
  // sombra
  ctx.fillStyle = "rgba(20,10,40,.28)"; ctx.beginPath(); ctx.ellipse(bx, SUELO+4, 34*(1+f.y/400), 7, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(bx, by);
  if(p.caida){ ctx.translate(-d*30*p.caida, -4); ctx.rotate(-d*rad(84)*ease(p.caida)); }
  if(p.spin){ ctx.scale(Math.cos(rad(p.spin))>=0?1:-1, 1); }
  if(f.hitT>0 && f.st==="hit"){ ctx.filter = "brightness(1.6)"; }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const hip = [0, -64 + p.y];
  const sh = [hip[0] + Math.sin(rad(p.t))*42*d, hip[1] - Math.cos(rad(p.t))*42];
  // pierna y brazo de atrás (más oscuros)
  const pieB = miembro(hip[0]-d*4, hip[1], p.hB, 31, p.hB - p.kB, 31, d, c.pant, 15);
  zapato(pieB, d, c.zap);
  miembro(sh[0]-d*6, sh[1]+4, p.sB, 25, p.sB + p.eB, 23, d, c.top2, 13);
  const manoB = finalBrazo(sh[0]-d*6, sh[1]+4, p.sB, p.eB, d);
  puño(manoB, c.pielS);
  // torso
  ctx.strokeStyle = c.top; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]-6); ctx.lineTo(sh[0], sh[1]+6); ctx.stroke();
  ctx.strokeStyle = c.pant; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]+2); ctx.lineTo(hip[0], hip[1]-4); ctx.stroke();
  if(f.q==="Vale"){ ctx.fillStyle="#fff"; ctx.font=`700 9px ${TXT}`; ctx.textAlign="center"; ctx.save(); ctx.translate((hip[0]+sh[0])/2, (hip[1]+sh[1])/2); ctx.rotate(rad(p.t)*d); ctx.fillText("CONCE",0,3); ctx.restore(); }
  else { ctx.fillStyle="#ffd36b"; ctx.save(); ctx.translate((hip[0]+sh[0])/2, (hip[1]+sh[1])/2); ctx.beginPath(); for(let i=0;i<5;i++){ const a=i*1.2566-1.5708, a2=a+.6283; ctx.lineTo(Math.cos(a)*7,Math.sin(a)*7); ctx.lineTo(Math.cos(a2)*3,Math.sin(a2)*3); } ctx.fill(); ctx.restore(); }
  // pierna delantera
  const pieF = miembro(hip[0]+d*4, hip[1], p.hF, 31, p.hF - p.kF, 31, d, c.pant, 15);
  zapato(pieF, d, c.zap);
  // cabeza
  const exp = ["hit","ko"].includes(f.st) ? "triste" : ["win","abraza","super"].includes(f.st) ? "celebra" : "feliz";
  const img = cabeza(f.q, exp);
  ctx.save(); ctx.translate(sh[0] + d*2, sh[1] - 26); ctx.rotate(rad((p.hd||0) + p.t*.4)*d); ctx.scale(d,1);
  if(img.complete && img.naturalWidth) ctx.drawImage(img, -40, -46, 80, 68);
  else { ctx.fillStyle = c.piel; ctx.beginPath(); ctx.arc(0,-10,24,0,7); ctx.fill(); }
  ctx.restore();
  // brazo delantero
  miembro(sh[0]+d*4, sh[1]+4, p.sF, 25, p.sF + p.eF, 23, d, c.top, 13);
  const manoF = finalBrazo(sh[0]+d*4, sh[1]+4, p.sF, p.eF, d);
  puño(manoF, c.piel);
  // pañuelo de cueca en la súper de Vale
  if(f.st==="super" && f.q==="Vale" && p.spin){ ctx.fillStyle="#fff"; ctx.save(); ctx.translate(manoF[0], manoF[1]); ctx.rotate(G.reloj*14); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(18,-8,30,6); ctx.quadraticCurveTo(16,4,0,0); ctx.fill(); ctx.restore();
    ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(0,-90,46,14,0,0,7); ctx.stroke(); }
  if(f.st==="super" && f.q==="Achi" && f.t<.6){ ctx.fillStyle="rgba(120,200,255,.35)"; ctx.beginPath(); ctx.arc(0,-150, 10+f.t*40, 0, 7); ctx.fill(); }
  ctx.restore();
}
function finalBrazo(x,y,s,e,d){ const x1=x+Math.sin(rad(s))*25*d, y1=y+Math.cos(rad(s))*25; return [x1+Math.sin(rad(s+e))*23*d, y1+Math.cos(rad(s+e))*23]; }
function puño([x,y], col){ ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x,y,7.5,0,7); ctx.fill(); ctx.strokeStyle="rgba(0,0,0,.15)"; ctx.lineWidth=1.5; ctx.stroke(); }
function zapato([x,y], d, col){ ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x+d*5, y+2, 11, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle="rgba(0,0,0,.18)"; ctx.fillRect(x-6+d*5, y+5, 12, 2); }

function proyDibujo(p){
  const y = SUELO + p.y;
  ctx.save(); ctx.translate(p.x, y);
  if(p.tipo==="empanada"){ ctx.rotate(p.t*12*Math.sign(p.vx)); ctx.fillStyle="#e7a84a"; ctx.beginPath(); ctx.arc(0,0,15,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle="#b9772a"; ctx.lineWidth=3; ctx.beginPath(); for(let a=Math.PI;a<=Math.PI*2+.01;a+=.4) ctx.lineTo(Math.cos(a)*15, Math.sin(a)*15); ctx.stroke(); ctx.fillStyle="#f7cf7a"; ctx.beginPath(); ctx.ellipse(-3,-6,5,2,0,0,7); ctx.fill(); }
  if(p.tipo==="pelota"){ for(let i=1;i<6;i++){ ctx.fillStyle=`rgba(255,207,58,${.35-i*.06})`; ctx.beginPath(); ctx.arc(-Math.sign(p.vx)*i*9,0,7-i*.6,0,7); ctx.fill(); }
    ctx.fillStyle="#ffcf3a"; ctx.beginPath(); ctx.arc(0,0,8,0,7); ctx.fill(); ctx.strokeStyle="#fff"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,0,8,-1,1); ctx.stroke(); }
  if(p.tipo==="ola"){ const s = Math.sign(p.vx), h = 110 + Math.sin(p.t*10)*8;
    const gr = ctx.createLinearGradient(0,-h,0,0); gr.addColorStop(0,"#d8f3ff"); gr.addColorStop(.4,"#5fb4ee"); gr.addColorStop(1,"#2b6fc0"); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(-s*70,0); ctx.quadraticCurveTo(-s*60,-h*.6,0,-h); ctx.quadraticCurveTo(s*40,-h*1.05,s*30,-h*.7); ctx.quadraticCurveTo(s*14,-h*.75,s*18,-h*.5); ctx.quadraticCurveTo(s*26,-h*.2,s*34,0); ctx.fill();
    ctx.fillStyle="#fff"; for(let i=0;i<6;i++){ ctx.beginPath(); ctx.arc(s*(26-i*6), -h*.92+i*4, 4, 0, 7); ctx.fill(); } }
  ctx.restore();
}
function particulas(){
  for(const p of G.part){ const k = p.t/p.vida, a = 1-k; ctx.globalAlpha = Math.max(0,a);
    if(p.tipo==="est"){ ctx.fillStyle = p.col; estrella(p.x, p.y, p.r*(1+k)); }
    if(p.tipo==="cor"){ ctx.fillStyle = p.col; corazon(p.x, p.y, p.r*1.4); }
    if(p.tipo==="aro"){ ctx.strokeStyle = p.col; ctx.lineWidth = 4*(1-k); ctx.beginPath(); ctx.arc(p.x,p.y,8+k*46,0,7); ctx.stroke(); }
    if(p.tipo==="txt"){ ctx.save(); ctx.translate(p.x,p.y); const s = k<.2 ? .5+k*3 : 1.1; ctx.scale(s,s); ctx.rotate(-.12); ctx.font=`700 22px ${TXT}`; ctx.textAlign="center"; ctx.lineWidth=6; ctx.strokeStyle="#1E1528"; ctx.strokeText(p.txt,0,0); ctx.fillStyle="#fff"; ctx.fillText(p.txt,0,0); ctx.fillStyle=p.col; ctx.globalAlpha*=.35; ctx.fillText(p.txt,0,0); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
}
function estrella(x,y,r){ ctx.beginPath(); for(let i=0;i<5;i++){ const a=i*1.2566-1.5708, a2=a+.6283; ctx.lineTo(x+Math.cos(a)*r*2,y+Math.sin(a)*r*2); ctx.lineTo(x+Math.cos(a2)*r*.8,y+Math.sin(a2)*r*.8); } ctx.fill(); }
function corazon(x,y,r){ ctx.beginPath(); ctx.moveTo(x,y+r); ctx.bezierCurveTo(x-r*2,y-r*.4,x-r*.8,y-r*1.8,x,y-r*.6); ctx.bezierCurveTo(x+r*.8,y-r*1.8,x+r*2,y-r*.4,x,y+r); ctx.fill(); }

function hud(){
  const A = G.a, B = G.b;
  const barra = (f, x, izq)=>{
    const w = 170, y = 20;
    ctx.fillStyle = "rgba(30,21,40,.75)"; ctx.beginPath(); ctx.roundRect(x-3, y-3, w+6, 20, 10); ctx.fill();
    const pv = f.hpV/100, ph = f.hp/100;
    ctx.fillStyle = "#ffd36b"; const xv = izq ? x+w*(1-pv) : x; ctx.beginPath(); ctx.roundRect(xv, y, w*pv, 14, 7); ctx.fill();
    const col = ph>.5 ? "#5ad1a0" : ph>.25 ? "#ffb84a" : "#ff5a6a";
    const gr = ctx.createLinearGradient(0,y,0,y+14); gr.addColorStop(0,"#fff8"); gr.addColorStop(.35,col); gr.addColorStop(1,col);
    ctx.fillStyle = gr; const xh = izq ? x+w*(1-ph) : x; if(ph>0){ ctx.beginPath(); ctx.roundRect(xh, y, Math.max(4,w*ph), 14, 7); ctx.fill(); }
    // energía
    const en = f.en/100, ye = y+22, we = 110, xe = izq ? x+w-we : x;
    ctx.fillStyle = "rgba(30,21,40,.6)"; ctx.beginPath(); ctx.roundRect(xe-2, ye-2, we+4, 10, 5); ctx.fill();
    ctx.fillStyle = en>=1 ? `hsl(${(G.reloj*360)%360},90%,65%)` : P[f.q].color; const xen = izq ? xe+we*(1-en) : xe; if(en>0){ ctx.beginPath(); ctx.roundRect(xen, ye, we*en, 6, 3); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1; [.35,.7].forEach(m=>{ const xm = izq ? xe+we*(1-m) : xe+we*m; ctx.beginPath(); ctx.moveTo(xm,ye); ctx.lineTo(xm,ye+6); ctx.stroke(); });
    // retrato y nombre
    const rx = izq ? x+w+6 : x-38; const img = cabeza(f.q, f.hp<30?"triste":"feliz");
    ctx.save(); ctx.beginPath(); ctx.arc(rx+16, y+8, 17, 0, 7); ctx.fillStyle = P[f.q].color; ctx.fill(); ctx.clip(); if(img.complete && img.naturalWidth) ctx.drawImage(img, rx-6, y-14, 44, 38); ctx.restore();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rx+16, y+8, 17, 0, 7); ctx.stroke();
    ctx.font = `700 12px ${TXT}`; ctx.fillStyle = "#fff"; ctx.textAlign = izq ? "right" : "left"; ctx.lineWidth = 3; ctx.strokeStyle = "#1E1528";
    const nm = f.q.toUpperCase() + (f.cpu?"":" · TÚ"); ctx.strokeText(nm, izq?x+w:x, y+44); ctx.fillText(nm, izq?x+w:x, y+44);
    for(let i=0;i<2;i++){ const cx = izq ? x+w-60-i*13 : x+60+i*13; ctx.fillStyle = i<f.wins ? "#ffd36b" : "rgba(255,255,255,.3)"; corazon(cx+(izq?-20:20), y+40, 4); }
  };
  barra(A, 24+16, false); barra(B, W-24-16-170, true);
  // reloj
  ctx.fillStyle = "rgba(30,21,40,.8)"; ctx.beginPath(); ctx.roundRect(W/2-24, 12, 48, 34, 12); ctx.fill();
  ctx.font = `700 22px ${TXT}`; ctx.textAlign = "center"; ctx.fillStyle = G.tiempo<10 ? "#ff7a8a" : "#fff"; ctx.fillText(Math.ceil(G.tiempo), W/2, 37);
}
function carteles(){
  const c = G.cartel;
  if(c && c.t<2.2){
    const k = c.t, s = k<.25 ? .4+ease(k/.25)*.75 : k<1.6 ? 1.15-(k-.25)*.1 : 1.02, a = k<1.6 ? 1 : 1-(k-1.6)/.6;
    ctx.save(); ctx.globalAlpha = Math.max(0,a); ctx.translate(W/2, H*.42); ctx.scale(s,s); ctx.rotate(-.04);
    const fs = c.chico ? 30 : 46; ctx.font = `700 ${fs}px ${TXT}`; ctx.textAlign = "center";
    const gr = ctx.createLinearGradient(0,-fs,0,4); gr.addColorStop(0,"#fff6c8"); gr.addColorStop(.5,"#ffd36b"); gr.addColorStop(1,"#ff7a8a");
    ctx.lineWidth = 10; ctx.strokeStyle = "#1E1528"; ctx.strokeText(c.txt,0,0); ctx.fillStyle = gr; ctx.fillText(c.txt,0,0);
    if(c.sub){ ctx.font = `700 16px ${TXT}`; ctx.lineWidth = 5; ctx.strokeText(c.sub,0,28); ctx.fillStyle = "#fff"; ctx.fillText(c.sub,0,28); }
    ctx.restore();
  }
  if(G.aviso){ ctx.font = `700 14px ${TXT}`; ctx.textAlign = "center"; ctx.globalAlpha = 1-G.aviso.t/1.2; ctx.fillStyle = "rgba(30,21,40,.8)"; ctx.beginPath(); ctx.roundRect(W/2-70, H-46, 140, 26, 13); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(G.aviso.txt, W/2, H-28); ctx.globalAlpha = 1; }
}
function ambiente(){
  const t = G.reloj||0;
  if(G.escena==="conce"){ ctx.fillStyle = "rgba(255,255,255,.8)"; for(let i=0;i<8;i++){ const a = (Math.sin(t*2+i*7)+1)/2; ctx.globalAlpha = a; ctx.fillRect((i*61+20)%W, (i*37)%170+10, 2, 2); } ctx.globalAlpha = 1; }
  if(G.escena==="telaviv"){ ctx.fillStyle = "rgba(255,255,255,.55)"; for(let i=0;i<6;i++){ const x = ((t*20 + i*90) % (W+60)) - 30; ctx.beginPath(); ctx.ellipse(x, 300+(i%3)*9, 18, 2, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5; const gx = (t*30)%(W+40)-20, gy = 90+Math.sin(t*2)*8; ctx.beginPath(); ctx.moveTo(gx-7,gy); ctx.quadraticCurveTo(gx-3,gy-5,gx,gy); ctx.quadraticCurveTo(gx+3,gy-5,gx+7,gy); ctx.stroke(); }
  if(G.escena==="salon"){ const a = .12+Math.sin(t*3)*.04; ctx.fillStyle = `rgba(255,211,107,${a})`; ctx.beginPath(); ctx.arc(40,176,26,0,7); ctx.fill(); }
}
function dibujar(){
  if(!G || !ctx) return;
  ctx.setTransform(esc,0,0,esc,0,0);
  ctx.save();
  if(G.shake>0) ctx.translate((Math.random()-.5)*G.shake, (Math.random()-.5)*G.shake);
  if(fondo) ctx.drawImage(fondo, 0, 0, W, H); ambiente();
  const orden = [G.a, G.b].sort((x,y)=>(["punch","kick","upper","aire","special","super"].includes(x.st)?1:0)-(["punch","kick","upper","aire","special","super"].includes(y.st)?1:0));
  if(G.fase==="final" && G.gan.st==="abraza"){ orden.sort((x,y)=>x===G.gan?1:-1); }
  orden.forEach(luchador);
  G.proy.forEach(proyDibujo); particulas();
  ctx.restore();
  if(G.fase!=="menu") hud(); carteles();
  if(G.lento>0){ ctx.fillStyle = `rgba(30,21,40,${Math.min(.25,G.lento*.25)})`; ctx.fillRect(0,0,W,H); }
}
function bucle(ts){
  raf = requestAnimationFrame(bucle);
  if(!G || G.pausa) { ultimo = ts; return; }
  let dt = Math.min(.05, (ts - (ultimo||ts))/1000); ultimo = ts;
  if(G.stop>0){ G.stop -= dt; dibujar(); return; }
  if(G.lento>0){ G.lento -= dt; dt *= .35; }
  if(G.fase==="menu"){ G.reloj = (G.reloj||0)+dt; G.a.t += dt; G.b.t += dt; }
  else { const n = Math.ceil(dt/(1/120)); for(let i=0;i<n;i++) paso(dt/n); }
  dibujar();
}

/* ---------- pantalla, controles y menú ---------- */
function ajustar(){
  const pant = document.querySelector(".pl-pant"); if(!pant || !cvs) return;
  const r = pant.getBoundingClientRect();
  const k = Math.min(r.width/W, r.height/H), cw = Math.floor(W*k), ch = Math.floor(H*k);
  cvs.style.width = cw+"px"; cvs.style.height = ch+"px";
  esc = k * Math.min(2, devicePixelRatio||1); cvs.width = Math.round(W*esc); cvs.height = Math.round(H*esc);
  fondo = pintarEscenario(G?.escena || cfg?.escena || "conce", esc);
}
function menuHTML(){
  const pe = S.peleas || [], cuenta = q=>pe.filter(p=>p.gana===q).length;
  const opc = cfg || { yo: (yo==="Vale"||yo==="Achi")?yo:"Achi", escena:"conce", dif:"normal" };
  cfg = opc;
  const cab = q=>`<svg viewBox="-80 -96 160 136" class="pl-cab">${modeloSVG(q,"feliz")}</svg>`;
  return `<div class="pl-menu-in">
    <div class="pl-logo"><span>VACHI</span><b>COMBATE</b><small>pelea de pareja · con muchísimo cariño</small></div>
    <div class="pl-sec">¿Con quién juegas?</div>
    <div class="pl-elige">${["Vale","Achi"].map(q=>`<button class="pl-q${opc.yo===q?" on":""}" style="--c:${P[q].color}" onclick="PLopc('yo','${q}')">${cab(q)}<b>${q}</b><small>✨ ${P[q].esp}<br>💥 ${P[q].sup}</small></button>`).join("")}</div>
    <div class="pl-sec">Escenario</div>
    <div class="pl-chips">${ESC.map(e=>`<button class="pl-chip${opc.escena===e.id?" on":""}" onclick="PLopc('escena','${e.id}')">${e.emo} ${e.nom}</button>`).join("")}</div>
    <div class="pl-sec">La otra pelea como…</div>
    <div class="pl-chips">${Object.entries(DIF).map(([k,d])=>`<button class="pl-chip${opc.dif===k?" on":""}" onclick="PLopc('dif','${k}')">${["🌸","🔥","🌶️"][Object.keys(DIF).indexOf(k)]} ${d.nom}</button>`).join("")}</div>
    <button class="pl-go" onclick="PLempezar()">¡A pelear! 🥊</button>
    <div class="pl-marc">Marcador: <b style="color:${P.Vale.color}">Vale ${cuenta("Vale")}</b> · <b style="color:${P.Achi.color}">Achi ${cuenta("Achi")}</b></div>
    <details class="pl-como"><summary>Cómo se juega</summary>
      <p>◀ ▶ caminar · ⤒ saltar · 🛡️ mantener para cubrirte<br>👊 puñetazo (tres seguidos = gancho) · 🦵 patada (en el aire también)<br>✨ con un tercio de energía: ataque especial · con la barra llena brilla: ¡súper!</p>
      <p>Con teclado: flechas o A/D/W, J puñetazo, K patada, L especial, S cubrirse.</p></details>
  </div>`;
}
function abrirJuego(){
  if(document.getElementById("pl")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="pl" id="pl">
    <div class="pl-top"><button class="pl-b" onclick="PLsalir()" aria-label="Salir">✕</button><span>🥊 Vachi Combate</span><button class="pl-b" id="plPausa" onclick="PLpausa()" aria-label="Pausa">⏸</button></div>
    <div class="pl-pant"><canvas id="plCv"></canvas><div class="pl-menu" id="plMenu"></div><div class="pl-fin" id="plFin" hidden></div></div>
    <div class="pl-ctrl" id="plCtrl">
      <div class="pl-pad"><button data-k="l">◀</button><button data-k="u">⤒</button><button data-k="r">▶</button></div>
      <div class="pl-acc"><button data-k="blk" class="pl-blk">🛡️</button><button data-k="p">👊</button><button data-k="k">🦵</button><button data-k="s" id="plEsp" class="pl-esp"><i id="plEn"></i><span>✨</span></button></div>
    </div></div>`);
  document.body.classList.add("pl-abierto");
  cvs = document.getElementById("plCv"); ctx = cvs.getContext("2d");
  const ctrl = document.getElementById("plCtrl");
  const baja = e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; e.preventDefault(); const k = b.dataset.k; b.classList.add("ap");
    if(k==="l"||k==="r"||k==="blk") teclas[k] = 1; else cola.push({k}); try{ b.setPointerCapture(e.pointerId); }catch(_){} };
  const sube = e=>{ const b = e.target.closest("button[data-k]"); if(!b) return; b.classList.remove("ap"); const k = b.dataset.k; if(k in teclas) teclas[k] = 0; };
  ctrl.addEventListener("pointerdown", baja); ctrl.addEventListener("pointerup", sube); ctrl.addEventListener("pointercancel", sube); ctrl.addEventListener("lostpointercapture", sube);
  ctrl.addEventListener("contextmenu", e=>e.preventDefault());
  addEventListener("keydown", tecla); addEventListener("keyup", tecla); addEventListener("resize", ajustar);
  document.addEventListener("visibilitychange", ocultar);
  cfg = null; menu();
  ultimo = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
}
function menu(){
  const m = document.getElementById("plMenu"); m.innerHTML = menuHTML(); m.hidden = false;
  document.getElementById("plFin").hidden = true; document.getElementById("pl").classList.add("en-menu");
  const otra = cfg.yo==="Vale"?"Achi":"Vale";
  G = { a: nuevoLuchador(cfg.yo, 150, 1, false), b: nuevoLuchador(otra, 330, -1, true), escena: cfg.escena, fase:"menu", proy:[], part:[], shake:0, stop:0, tiempo:60, reloj:0, dif:DIF[cfg.dif] };
  ajustar();
}
const MAP = { ArrowLeft:"l", a:"l", A:"l", ArrowRight:"r", d:"r", D:"r", ArrowDown:"blk", s:"blk", S:"blk" };
const ACC = { ArrowUp:"u", w:"u", W:"u", " ":"u", j:"p", J:"p", k:"k", K:"k", l:"s", L:"s" };
function tecla(e){
  if(!document.getElementById("pl") || e.target.closest?.("input,textarea")) return;
  if(MAP[e.key]){ teclas[MAP[e.key]] = e.type==="keydown" ? 1 : 0; e.preventDefault(); }
  else if(ACC[e.key] && e.type==="keydown" && !e.repeat){ cola.push({k:ACC[e.key]}); e.preventDefault(); }
  else if(e.key==="Escape" && e.type==="keydown") PLpausa();
}
function ocultar(){ if(document.hidden && G && G.fase!=="menu" && !G.pausa) PLpausa(); }
function botonEsp(){
  const b = document.getElementById("plEsp"), i = document.getElementById("plEn"); if(!b||!G) return;
  const en = G.a.en; i.style.height = en+"%"; b.classList.toggle("lista", en>=35 && en<100); b.classList.toggle("super", en>=100);
}
setInterval(()=>{ if(document.getElementById("pl")) botonEsp(); }, 120);

function terminar(){
  const gan = G.gan, yoGano = gan===G.a;
  S.peleas = (S.peleas||[]); S.peleas.push({ id:uid(), fecha:hoy(), gana:gan.q, jugo:G.a.q, esc:G.escena, dif:cfg.dif });
  if(S.peleas.length>60) S.peleas = S.peleas.slice(-60);
  let premio = "";
  if(yoGano && typeof darPuntos==="function" && !S.peleas.slice(0,-1).some(p=>p.fecha===hoy() && p.jugo===G.a.q && p.gana===G.a.q)){ darPuntos(G.a.q, 2, "Ganó en Vachi Combate 🥊", "juego"); premio = `<div class="pl-premio">+2⭐ para ${G.a.q} (la primera victoria del día)</div>`; }
  try{ guardar(); }catch(e){}
  const f = document.getElementById("plFin");
  f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">${yoGano?"¡Has ganado! 🏆":"¡Esta vez gana "+gan.q+"! 💪"}</div>
    <div class="pl-fin-s">${gan.q} ${gan.wins} – ${(gan===G.a?G.b:G.a).wins} ${(gan===G.a?G.b:G.a).q} · y abrazo final 💞</div>${premio}
    <div class="pl-fin-b"><button class="pl-go" onclick="PLempezar()">Revancha 🔁</button><button class="pl-sec-b" onclick="PLmenu()">Cambiar</button><button class="pl-sec-b" onclick="PLsalir()">Salir</button></div></div>`;
  f.hidden = false;
}

window.PLabrir = abrirJuego;
window.PLopc = (k, v)=>{ cfg[k] = v; menu(); };
window.PLempezar = ()=>{ document.getElementById("plMenu").hidden = true; document.getElementById("plFin").hidden = true; document.getElementById("pl").classList.remove("en-menu"); iniciar({ ...cfg }); sonar("toque"); };
window.PLmenu = ()=>menu();
window.PLpausa = ()=>{ if(!G || G.fase==="menu") return; G.pausa = !G.pausa; const b = document.getElementById("plPausa"); if(b) b.textContent = G.pausa?"▶":"⏸";
  const f = document.getElementById("plFin");
  if(G.pausa){ f.innerHTML = `<div class="pl-fin-in"><div class="pl-fin-t">Pausa ☕</div><div class="pl-fin-b"><button class="pl-go" onclick="PLpausa()">Seguir</button><button class="pl-sec-b" onclick="PLmenu()">Menú</button><button class="pl-sec-b" onclick="PLsalir()">Salir</button></div></div>`; f.hidden = false; }
  else f.hidden = true; };
window.PLsalir = ()=>{ cancelAnimationFrame(raf); G = null; document.getElementById("pl")?.remove(); document.body.classList.remove("pl-abierto");
  removeEventListener("keydown", tecla); removeEventListener("keyup", tecla); removeEventListener("resize", ajustar); document.removeEventListener("visibilitychange", ocultar);
  teclas.l = teclas.r = teclas.blk = 0; cola.length = 0; if(vista==="juegos") pintar(); };
window.PLprueba = ()=>G; window.PLcola = cola; // para pruebas

/* ---------- casilla en Juegos ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const bj = V.juegos; if(!bj) return;
  V.juegos = ()=>{ const pe = S.peleas||[], v = pe.filter(p=>p.gana==="Vale").length, a = pe.filter(p=>p.gana==="Achi").length;
    const tile = `<button class="pl-tile" onclick="PLabrir()"><span class="pl-tile-vs"><svg viewBox="-80 -96 160 136">${modeloSVG("Vale","feliz")}</svg><b>VS</b><svg viewBox="-80 -96 160 136" style="transform:scaleX(-1)">${modeloSVG("Achi","feliz")}</svg></span><span class="pl-tile-t"><b>Vachi Combate</b><small>Juego de lucha · Vale ${v} – ${a} Achi</small></span></button>`;
    const h = bj(); const i = h.indexOf('<div class="j2-nuevos">'); return i>=0 ? h.slice(0,i) + tile + h.slice(i) : tile + h; };
});

/* ---------- estilos ---------- */
document.head.insertAdjacentHTML("beforeend", `<style>
.pl{position:fixed;inset:0;z-index:9000;background:radial-gradient(120% 80% at 50% 0%,#3a2470,#140d24 70%);display:flex;flex-direction:column;color:#fff;font-family:'Plus Jakarta Sans',system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
body.pl-abierto{overflow:hidden}
.pl-top{display:flex;align-items:center;gap:8px;padding:8px 10px}.pl-top span{flex:1;text-align:center;font-family:Fredoka,sans-serif;font-weight:700;letter-spacing:.5px}
.pl-b{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:16px;padding:0;box-shadow:none}
.pl-pant{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
#plCv{display:block;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.5);touch-action:none}
.pl-menu,.pl-fin{position:absolute;inset:0;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:10px}
.pl-menu[hidden],.pl-fin[hidden]{display:none}
.pl.en-menu .pl-ctrl{visibility:hidden}
.pl-menu-in{width:min(440px,100%);background:rgba(20,13,36,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-radius:22px;padding:16px;border:1px solid rgba(255,255,255,.14)}
.pl-logo{text-align:center;font-family:Fredoka,sans-serif;line-height:1}.pl-logo span{display:block;font-size:15px;letter-spacing:6px;color:#ffd36b}
.pl-logo b{display:block;font-size:40px;letter-spacing:2px;background:linear-gradient(180deg,#fff6c8,#ffd36b 50%,#ff7a8a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #7C5CFF);animation:pl-late 1.6s ease-in-out infinite}
.pl-logo small{display:block;font-family:'Plus Jakarta Sans';font-size:12px;opacity:.75;margin-top:6px}
@keyframes pl-late{50%{transform:scale(1.05) rotate(-1deg)}}
.pl-sec{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;opacity:.7;margin:14px 2px 8px}
.pl-elige{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pl-q{background:rgba(255,255,255,.08);border:2px solid transparent;border-radius:18px;padding:8px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:none}
.pl-q.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 30%,transparent);box-shadow:0 0 22px color-mix(in srgb,var(--c) 60%,transparent)}
.pl-q b{font-family:Fredoka;font-size:18px}.pl-q small{font-size:10.5px;opacity:.8;line-height:1.35}
.pl-cab{width:86px;height:74px}.pl-q.on .pl-cab{animation:pl-late 1s ease-in-out infinite}
.pl-chips{display:flex;flex-wrap:wrap;gap:6px}
.pl-chip{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:99px;padding:8px 12px;font-size:13px;box-shadow:none}
.pl-chip.on{background:#ffd36b;color:#1E1528;border-color:#ffd36b;font-weight:700}
.pl-go{display:block;width:100%;margin-top:16px;padding:14px;border:0;border-radius:16px;font-family:Fredoka,sans-serif;font-size:20px;color:#1E1528;background:linear-gradient(180deg,#ffe58a,#ffb84a);box-shadow:0 5px 0 #c97a1a,0 10px 24px rgba(255,184,74,.35)}
.pl-go:active{transform:translateY(3px);box-shadow:0 2px 0 #c97a1a}
.pl-marc{text-align:center;margin-top:12px;font-size:13px;opacity:.9}.pl-marc b{filter:brightness(1.4)}
.pl-como{margin-top:10px;font-size:12px;opacity:.85}.pl-como summary{cursor:pointer;font-weight:700}.pl-como p{margin:6px 0;line-height:1.55}
.pl-fin{align-items:center}.pl-fin-in{background:rgba(20,13,36,.9);border-radius:22px;padding:18px;text-align:center;width:min(360px,100%);border:1px solid rgba(255,255,255,.15);animation:pl-sube .4s ease}
@keyframes pl-sube{from{transform:translateY(20px) scale(.95);opacity:0}}
.pl-fin-t{font-family:Fredoka;font-size:26px}.pl-fin-s{opacity:.8;margin-top:4px;font-size:14px}.pl-premio{margin-top:10px;background:rgba(255,211,107,.18);color:#ffd36b;border-radius:12px;padding:6px;font-weight:700;font-size:13px}
.pl-fin-b{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.pl-fin-b .pl-go{margin-top:14px}
.pl-sec-b{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:14px;padding:10px 16px;box-shadow:none}
.pl-ctrl{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;padding:8px 14px 14px;touch-action:none}
.pl-ctrl button{border:0;color:#fff;font-size:22px;display:grid;place-items:center;padding:0;box-shadow:0 4px 0 rgba(0,0,0,.35);transition:transform .05s;-webkit-tap-highlight-color:transparent;touch-action:none}
.pl-ctrl button.ap{transform:translateY(3px) scale(.95);box-shadow:0 1px 0 rgba(0,0,0,.35);filter:brightness(1.25)}
.pl-pad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:54px 54px;gap:6px}
.pl-pad button{background:rgba(255,255,255,.14);border-radius:16px}
.pl-pad [data-k=l]{grid-row:2;grid-column:1}.pl-pad [data-k=r]{grid-row:2;grid-column:3}.pl-pad [data-k=u]{grid-row:1;grid-column:2}
.pl-acc{display:grid;grid-template-columns:62px 62px;grid-template-rows:62px 62px;gap:8px}
.pl-acc button{border-radius:50%}
.pl-acc [data-k=p]{background:linear-gradient(180deg,#ff8aa0,#F0508C)}.pl-acc [data-k=k]{background:linear-gradient(180deg,#a996ff,#7C5CFF)}
.pl-blk{background:linear-gradient(180deg,#7fd8ff,#2f86c9)}
.pl-esp{position:relative;overflow:hidden;background:#3a2c5a}
.pl-esp i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,#ffe58a,#ffb84a);z-index:0;transition:height .2s}
.pl-esp span{position:relative;z-index:1;pointer-events:none}.pl-esp i{pointer-events:none}
.pl-esp.lista{box-shadow:0 0 0 3px #ffd36b,0 4px 0 rgba(0,0,0,.35)}
.pl-esp.super{animation:pl-arco 0.8s linear infinite}
@keyframes pl-arco{0%{box-shadow:0 0 0 3px #ff7a8a,0 0 18px #ff7a8a}33%{box-shadow:0 0 0 3px #ffd36b,0 0 18px #ffd36b}66%{box-shadow:0 0 0 3px #7C5CFF,0 0 18px #7C5CFF}100%{box-shadow:0 0 0 3px #ff7a8a,0 0 18px #ff7a8a}}
@media (orientation:landscape) and (max-height:520px){
  .pl-ctrl{position:absolute;left:0;right:0;bottom:0;pointer-events:none;padding:10px 16px}
  .pl-ctrl>div{pointer-events:auto;opacity:.82}
  .pl-top{position:absolute;top:0;left:0;right:0;z-index:2;pointer-events:none}.pl-top button{pointer-events:auto}.pl-top span{opacity:0}
  .pl-pad{grid-template-columns:repeat(3,48px);grid-template-rows:48px 48px}.pl-acc{grid-template-columns:54px 54px;grid-template-rows:54px 54px}
}
.pl-tile{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:12px 14px;border:0;border-radius:22px;color:#fff;text-align:left;background:radial-gradient(120% 140% at 0% 0%,#7C5CFF,#3a2470 55%,#1E1528);box-shadow:0 10px 26px rgba(60,30,120,.35);position:relative;overflow:hidden}
.pl-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.18) 50%,transparent 60%);animation:pl-brillo 3.2s ease-in-out infinite}
@keyframes pl-brillo{0%,60%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.pl-tile-vs{display:flex;align-items:center}.pl-tile-vs svg{width:54px;height:46px}.pl-tile-vs b{font-family:Fredoka;font-size:16px;color:#ffd36b;margin:0 -4px;z-index:1;text-shadow:0 2px 0 #F0508C}
.pl-tile-t b{display:block;font-family:Fredoka;font-size:20px}.pl-tile-t small{opacity:.8;font-size:12px}
</style>`);
})();
