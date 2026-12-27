/* =====================================================================
   Vachi · 💼 Entrevista para novia del mes — 1/3: decorados y vestuario
   (Achi, 26 dic: "¿puede ser un vídeo con las mascotas?")
   Usa el motor de cine de la aventura (aventura-cine/mundos/director.js) y
   le añade, sin tocar esos archivos: la sala de espera, el despacho de
   Recursos Humanos y la pared de Novia del mes, con sus trajes, poses y
   objetos. Todas las claves empiezan por "nm" para no chocar con nada.
   Se carga DESPUÉS de aventura-director.js.
   ===================================================================== */
(function(){
"use strict";
const A = window.AV_; if(!A) return;
const { L, TAU, sua, P2, TIN, trazo, rr, corazon, semilla, seno, OBJ, POSES, TRAJES, LUGARES, crearActriz, actriz, ponerAcc } = A;
const FR = "Fredoka,system-ui,sans-serif", SE = "'Instrument Serif',Georgia,serif";

/* lo que cambia de una entrevista a otra (lo rellena entrevista.js) */
const ESC = { jefa:"Achi", cand:"Vale", sit:false, mesa:"delante", pos:null, nota:5, retrato:null, telon:1, telonM:1, mes:"", cargo:"", foco:false, turnoN:14, peli:null };

/* ================= Trajes ================= */
const JEFA = { Vale:{ top:"#8e2350", top2:"#6d183c", pant:"#2a2233", zap:"#ffd36b", solapa:1, cinto:"#ffd36b", falda:"#8e2350" }, Achi:{ top:"#4a35a8", top2:"#38277f", pant:"#241d3d", zap:"#f0508c", solapa:1, cinto:"#f0508c" } };
const CAND = { Vale:{ top:"#2f7f86", top2:"#235f65", pant:"#33405e", zap:"#6b3f2a", solapa:1, pajarita:"#ffd36b" }, Achi:{ top:"#e2734f", top2:"#b95738", pant:"#3b3550", zap:"#6b3f2a", solapa:1, pajarita:"#7c5cff" } };
TRAJES.nmvale = { nom:"entrevista", Vale:JEFA.Vale, Achi:CAND.Achi };      // jefa Vale
TRAJES.nmachi = { nom:"entrevista", Vale:CAND.Vale, Achi:JEFA.Achi };      // jefa Achi

/* ================= Poses sentadas (las piernas cuelgan un poco: son mascotas en silla de mayores) ================= */
const sil = (t,o)=>({ hF:84, hB:78, kF:80+seno(t,3.1)*9, kB:74-seno(t,3.1)*9, y:16+seno(t,1.6)*.7, t:1, sF:38+seno(t,1.7)*2, eF:44, sB:26, eB:58, ...o });
Object.assign(POSES, {
  nmsilla:  t=>sil(t),
  nmexplica:t=>sil(t,{ sF:62+seno(t,4.6)*20, eF:40+seno(t,6.1)*22, sB:34+seno(t,3.7)*12, eB:60, hd:seno(t,4.2)*3 }),
  nmescribe:t=>sil(t,{ t:9, sF:44+seno(t,9)*3, eF:52+seno(t,13)*7, sB:30, eB:64, hd:9 }),
  nmbrazos: t=>sil(t,{ t:-4, sF:34, eF:112, sB:38, eB:110, hd:-3+seno(t,1.4)*2 }),
  nmmesa:   t=>{ const k = (t%.9)/.9, g = k<.55?sua(k/.55):1-sua((k-.55)/.12); return sil(t,{ t:5, sF:40+g*78, eF:44, sB:26, hd:-4 }); },
  nmnervios:t=>sil(t,{ t:-3, sF:36+seno(t,26)*2, eF:92, sB:32-seno(t,26)*2, eB:96, kF:78+seno(t,15)*13, kB:74-seno(t,15)*13, hd:seno(t,21)*1.2 }),
  nmecha:   t=>sil(t,{ t:17, sF:50, eF:62, sB:46, eB:66, hd:7+seno(t,1.8)*2 }),
  nmcartel: t=>({ sF:132+seno(t,3)*3, eF:14, sB:-14, eB:46, t:2, hd:-3 }),
  nmposa:   t=>({ sF:128, eF:98, sB:-34, eB:86, t:-4, hF:12, hB:-4, hd:-6+seno(t,1.3)*2 }),
  nmserie:  t=>({ sF:32, eF:114, sB:36, eB:112, t:-3, hd:-2+seno(t,1.2)*1.5 }),
  nmfirma:  t=>({ sF:58+seno(t,8)*7, eF:36+seno(t,11)*10, sB:-10, eB:20, t:10, hd:9 })
});
const GESTO = new Set(["nmexplica","nmbrazos","nmmesa","nmnervios","nmecha","nmcartel"]);

/* ================= Objetos ================= */
const texto = (c,s,x,y,f,k,al="center")=>{ c.font = f; c.fillStyle = k; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s,x,y); };
/* encoge la letra hasta que cabe */
function cabe(c,s,x,y,tam,w,k,fam=FR,peso="600"){ let t = tam; do{ c.font = `${peso} ${t}px ${fam}`; t -= .5; }while(c.measureText(s).width>w && t>5); c.fillStyle = k; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s,x,y); }
Object.assign(OBJ, {
  nmcv:(c,t)=>{ trazo(c,TIN,3,"M-34 -46 H22 L36 -32 V46 H-34Z","#fffaf0"); trazo(c,TIN,2.4,"M22 -46 V-32 H36Z","#e6dccb"); trazo(c,null,0,"M-26 -38 h20 v24 h-20z","#ffb3c9"); c.fillStyle = "#f0508c"; corazon(c,-16,-26,6); trazo(c,"#8d8399",3.4,"M0 -24 H26 M0 -15 H20 M-26 -4 H28 M-26 5 H28"); c.setLineDash([4,4]); trazo(c,"#d8343c",2.4,"M-26 12 H28 V26 H-26Z"); c.setLineDash([]); trazo(c,"#8d8399",3.4,"M-26 36 H12"); },
  nmpuntos:(c,t)=>{ trazo(c,TIN,13,"M0 -20 V34"); trazo(c,"#a5652f",8,"M0 -20 V34"); const n = ESC.nota, k = ["#e5556e","#e5556e","#f08a4c","#f4b23c","#5fbf7f","#f0508c"][n]||"#7c5cff"; c.beginPath(); c.arc(0,-84,72,0,TAU); c.fillStyle = TIN; c.fill(); c.beginPath(); c.arc(0,-84,67,0,TAU); c.fillStyle = "#fffaf0"; c.fill(); c.beginPath(); c.arc(0,-84,57,0,TAU); c.fillStyle = k; c.fill(); texto(c,String(n),0,-79,`700 86px ${FR}`,"#fff"); },
  nmcontrato:(c,t)=>{ trazo(c,TIN,3,"M-38 -50 H38 V50 H-38Z","#fff6e0"); trazo(c,"#d79a2b",3,"M-32 -44 H32 V44 H-32Z"); trazo(c,"#8d7a5a",3.4,"M-20 -30 H20 M-24 -16 H24 M-24 -6 H24 M-24 4 H16"); trazo(c,"#4a35a8",3,"M-24 28 q6 -14 10 0 t10 -2 t8 0"); c.beginPath(); c.arc(22,30,12,0,TAU); c.fillStyle = "#d8343c"; c.fill(); c.fillStyle = "#fff"; corazon(c,22,30,6); },
  nmtelefono:(c,t)=>{ const v = Math.sin(t*46)*(Math.sin(t*3.2)>0?.13:0); c.save(); c.rotate(v); trazo(c,TIN,3,"M-40 34 Q-34 -6 0 -6 Q34 -6 40 34Z","#e23f57"); c.beginPath(); c.arc(0,18,13,0,TAU); c.fillStyle = "#fffaf0"; c.fill(); trazo(c,TIN,3,"M-50 -14 Q-50 -42 0 -42 Q50 -42 50 -14 H26 Q26 -22 0 -22 Q-26 -22 -26 -14Z","#e23f57"); c.restore(); if(Math.sin(t*3.2)>0) trazo(c,"#ffd36b",4,"M-58 -40 l-12 -9 M58 -40 l12 -9 M0 -54 v-14"); },
  nmcroqueta:(c,t)=>{ c.beginPath(); c.ellipse(0,26,50,13,0,0,TAU); c.fillStyle = TIN; c.fill(); c.beginPath(); c.ellipse(0,23,47,11,0,0,TAU); c.fillStyle = "#fff"; c.fill(); trazo(c,TIN,3,"M-32 6 C-34 -22 30 -26 34 0 C36 24 -28 28 -32 6Z","#d98a35"); const r = semilla(4); for(let i=0;i<20;i++){ c.fillStyle = i%2?"#f3b765":"#a8611f"; c.fillRect(-24+r()*48,-12+r()*26,3.4,3); } for(const x of [-10,8]) trazo(c,"rgba(255,255,255,.7)",3.5,`M${x} -28 q${6*Math.sin(t*3+x)} -9 0 -18`); }
});

/* ================= Muebles que se mueven o tapan ================= */
const lado = q=>q==="Vale"?-1:1;
function silla(c,x,d,alta){ c.save(); c.translate(x,0); c.scale(d,1); const k = alta?"#5b2a86":"#c7566f", k2 = alta?"#7440a8":"#e27a90";
  trazo(c,TIN,2.6,alta?"M-34 -128 Q-20 -142 -8 -128 L-6 -34 H-30Z":"M-31 -84 Q-20 -92 -11 -84 L-9 -34 H-28Z",k2);
  if(alta) for(const y of [-112,-90,-68]){ c.fillStyle = "#ffd36b"; c.beginPath(); c.arc(-20,y,2.4,0,TAU); c.fill(); }
  c.beginPath(); rr(c,-30,-37,52,12,5); c.fillStyle = k; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.6; c.stroke();
  trazo(c,TIN,8,"M-4 -25 V-8 M-26 0 L-4 -9 L20 0"); trazo(c,"#8d86a0",4.5,"M-4 -25 V-8 M-26 0 L-4 -9 L20 0"); for(const w of [-26,20]){ c.beginPath(); c.arc(w,1,4,0,TAU); c.fillStyle = "#2a2233"; c.fill(); } c.restore(); }
function mesa(c,x,d,t){ c.save(); c.translate(x,0);
  c.save(); c.scale(d,1);
  trazo(c,TIN,3,"M-30 -48 H56 V3 H-30Z","#8a4f35"); trazo(c,null,0,"M-24 -40 H50 V-5 H-24Z","#a5633f"); trazo(c,"rgba(60,25,15,.35)",2,"M-24 -40 H50 V-5 H-24Z");
  c.beginPath(); rr(c,-37,-56,100,10,4); c.fillStyle = "#c98552"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.8; c.stroke();
  // taza y montón de currículums (todos de la misma)
  for(let i=0;i<4;i++){ c.save(); c.translate(-20,-59-i*3); c.rotate((i%2?1:-1)*.05); c.fillStyle = i%2?"#fff":"#f3ead9"; c.strokeStyle = "rgba(42,27,51,.5)"; c.lineWidth = 1; c.fillRect(-13,-2,26,3.4); c.strokeRect(-13,-2,26,3.4); c.restore(); }
  c.save(); c.translate(53,-65); c.scale(.2,.2); OBJ.taza(c,t); c.restore();
  c.restore();
  // rótulo de la mesa: nunca del revés
  const cx = d*13; c.beginPath(); rr(c,cx-31,-34,62,23,5); c.fillStyle = "#ffd36b"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2; c.stroke(); texto(c,ESC.jefa.toUpperCase(),cx,-26.5,`700 10px ${FR}`,"#2a1b33"); texto(c,"JEFA DE RR. HH.",cx,-16.5,`600 6.6px ${FR}`,"#6b4a1a"); c.restore(); }
function reloj(c,x,y,t){ c.beginPath(); c.arc(x,y,21,0,TAU); c.fillStyle = "#fffaf0"; c.fill(); c.strokeStyle = "#5b2a86"; c.lineWidth = 5; c.stroke(); c.strokeStyle = "#5b2a86"; c.lineWidth = 1.6; for(let i=0;i<12;i++){ const a = i*TAU/12; c.beginPath(); c.moveTo(x+Math.sin(a)*15,y+Math.cos(a)*15); c.lineTo(x+Math.sin(a)*17,y+Math.cos(a)*17); c.stroke(); } const g = (a,l,w,k)=>{ c.strokeStyle = k; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l); c.stroke(); }; g(5.2+t*.01,9,3,"#2a1b33"); g(t*.12,14,2.2,"#2a1b33"); g(Math.floor(t)*TAU/60+sua((t%1)*6)*.1,15,1.2,"#f0508c"); }
function planta(c,x,y,s,t){ c.save(); c.translate(x,y); c.scale(s,s); for(let i=0;i<7;i++){ const a = (i-3)*.33+Math.sin(t*.9+i)*.03; c.save(); c.translate(0,-34); c.rotate(a); trazo(c,TIN,2,"M0 0 C-14 -26 -11 -56 0 -74 C11 -56 14 -26 0 0Z",i%2?"#4fae74":"#3a8f60"); trazo(c,"rgba(255,255,255,.25)",2,"M0 -6 V-62"); c.restore(); } trazo(c,TIN,2.6,"M-22 -38 H22 L16 0 H-16Z","#ff8a5c"); c.fillStyle = "#fff"; corazon(c,0,-20,6); c.restore(); }

/* ================= Retrato: Vale o Achi dentro de un marco ================= */
const FONDOS = [["#ff9ab8","#f0508c"],["#b9a4ff","#7c5cff"],["#ffe08a","#ffab4a"],["#9fe3d0","#2f9a8a"],["#a9d8ff","#4a86d8"]];
const POSE_FOTO = [["nmserie","decidida","Empleada modelo"],["nmposa","picara","Diva"],["celebrar","risa","Me ha tocado"],["saludar","feliz","Simpática"],["llorar","triste","Discurso"],["quieta","sueno","Foto del DNI"],["enfado","enfado","Exijo aumento"],["besar","amor","Enamorada"]];
const fotos = {};
function retrato(c,x,y,w,h,q,jefa,f,t){ f = f||{}; c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); const F = FONDOS[(f.f|0)%FONDOS.length], g = c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,F[0]); g.addColorStop(1,F[1]); c.fillStyle = g; c.fillRect(x,y,w,h);
  if(f.real){ let i = fotos[f.real.length+f.real.slice(-40)]; if(!i){ i = fotos[f.real.length+f.real.slice(-40)] = new Image(); i.src = f.real; } if(i.naturalWidth){ const e = Math.max(w/i.naturalWidth,h/i.naturalHeight), iw = i.naturalWidth*e, ih = i.naturalHeight*e; c.drawImage(i,x+(w-iw)/2,y+(h-ih)/2,iw,ih); c.restore(); return; } }
  c.save(); c.translate(x+w/2,y+h*.45); c.globalAlpha = .22; c.fillStyle = "#fff"; c.rotate((t||0)*.08); for(let i=0;i<10;i++){ c.rotate(TAU/10); c.beginPath(); c.moveTo(0,0); c.lineTo(-w*.16,-h); c.lineTo(w*.16,-h); c.fill(); } c.restore();
  const P = POSE_FOTO[(f.p|0)%POSE_FOTO.length], a = crearActriz(q), k = w/122; a.acc = P[0]; a.emo = P[1]; a.ta = t||.4; a.parT = 9; a.dir = q==="Vale"?1:-1; c.translate(x+w/2,y+h*.5+141*k); c.scale(k,k); const tr = "nm"+jefa.toLowerCase(); actriz(c,a,tr,t||0,1); actriz(c,a,tr,t||0,2); c.restore(); }
/* espera a que las caras estén dibujadas (salen de avatares.js) */
const lista = q=>new Promise(ok=>{ const r = A.prepararCabeza(q); let n = 0; const m = ()=>r.listo>=3||++n>60 ? ok() : setTimeout(m,50); m(); });

/* ================= Los tres decorados ================= */
const rep = f=>c=>{ for(const d of [-L,0,L]){ c.save(); c.translate(d+195,0); f(c); c.restore(); } };     // x=0 queda en el centro de la pantalla
const vert = (c,y0,y1,...ks)=>{ const g = c.createLinearGradient(0,y0,0,y1); ks.forEach((k,i)=>g.addColorStop(i/(ks.length-1),k)); return g; };
const zocalo = (c,y,k,k2,k3)=>{ c.fillStyle = vert(c,y,8,k,k2); c.fillRect(-196,y,L+2,-y+14); c.fillStyle = k3; c.fillRect(-196,y-6,L+2,8); c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 3; for(let x=-190;x<L-196;x+=65.7){ c.beginPath(); rr(c,x+8,y+14,49,-y-34,6); c.stroke(); } c.fillStyle = k3; c.fillRect(-196,-10,L+2,16); };
const marco = (c,x,y,w,h,k,f)=>{ c.fillStyle = "rgba(30,10,40,.2)"; c.fillRect(x+4,y+6,w,h); c.fillStyle = k; c.fillRect(x-6,y-6,w+12,h+12); c.strokeStyle = "rgba(40,20,20,.35)"; c.lineWidth = 2; c.strokeRect(x-6,y-6,w+12,h+12); c.strokeRect(x-1,y-1,w+2,h+2); c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); f(); c.restore(); };
const suelo = (k1,k2,ex)=>({ p:1, top:-10, bot:340, d:rep(c=>{ c.fillStyle = vert(c,4,200,k1,k2); c.fillRect(-196,4,L+2,336); ex(c); }) });

/* en cada fotograma: quien está quieta se sienta, y cada una en su sitio */
function ordena(){ const P = ESC.peli; if(!P) return; for(const q of ["Vale","Achi"]){ const a = P.act[q]; if(ESC.sit && a.acc==="quieta") ponerAcc(a,"nmsilla",P.t); if(!ESC.sit && a.acc==="nmsilla") ponerAcc(a,"quieta",P.t); if(ESC.pos && !["abrazar","besar"].includes(a.acc)) a.hx = ESC.pos[q]; } P.bichos.forEach(b=>{ b.hx = 158; }); }

LUGARES.nmdespacho = { nom:"despacho de Recursos Humanos", hora:"dia", musica:"detective", interior:1, luces:[["#ffe9b0",250,0,-150,.6],["#ffd98a",130,0,-70,.4]],
  capas:()=>[ { p:.92, top:-700, bot:14, d:rep(c=>{
      c.fillStyle = vert(c,-700,0,"#c9a7e6","#f2cfe0"); c.fillRect(-196,-700,L+2,712);
      c.globalAlpha = .16; c.fillStyle = "#7c3aa8"; for(let x=-190;x<L-190;x+=46) for(let y=-680;y<-190;y+=46) corazon(c,x+((y/46|0)%2?23:0),y,6); c.globalAlpha = 1;
      zocalo(c,-176,"#9c5b48","#7d4338","#5e2f2c");
      // ventana con la ciudad al caer la tarde
      marco(c,-62,-430,124,150,"#fff6ea",()=>{ c.fillStyle = vert(c,-430,-280,"#6a5cc8","#f08aa8","#ffd08a"); c.fillRect(-62,-430,124,150); c.fillStyle = "#fff1c4"; c.beginPath(); c.arc(28,-318,13,0,TAU); c.fill(); const r = semilla(9); for(let x=-62;x<62;x+=17){ const h = 34+r()*52; c.fillStyle = "#4a2f7a"; c.fillRect(x,-280-h,18,h); for(let y=-280-h+6;y<-286;y+=9) for(const u of [4,10]) if(r()<.5){ c.fillStyle = "#ffe08a"; c.fillRect(x+u,y,3.4,4.4); } } });
      c.strokeStyle = "#fff6ea"; c.lineWidth = 6; c.beginPath(); c.moveTo(0,-430); c.lineTo(0,-280); c.moveTo(-62,-356); c.lineTo(62,-356); c.stroke(); c.fillStyle = "#fff6ea"; c.fillRect(-74,-276,148,9);
      // cartel de la empresa
      c.beginPath(); rr(c,-118,-512,236,46,12); c.fillStyle = "#4a35a8"; c.fill(); c.strokeStyle = "#ffd36b"; c.lineWidth = 3; c.stroke(); cabe(c,"RECURSOS HUMANOS",0,-496,18,210,"#fff"); cabe(c,"y mimos",0,-478,14,210,"#ffd36b",SE,"400");
      // títulos de la jefa
      marco(c,96,-420,72,56,"#d79a2b",()=>{ c.fillStyle = "#fffaf0"; c.fillRect(96,-420,72,56); cabe(c,"MÁSTER",132,-407,9,60,"#4a35a8"); cabe(c,"en Miraditas",132,-394,13,62,"#4a2f1e",SE,"400"); c.fillStyle = "#e23f57"; corazon(c,132,-376,6); });
      marco(c,96,-338,72,92,"#7a4b2a",()=>{ c.fillStyle = "#ffe3ec"; c.fillRect(96,-338,72,92); c.fillStyle = "#f0508c"; corazon(c,132,-306,17); cabe(c,"AGUANTA",132,-274,11,60,"#8e2350"); cabe(c,"hasta el viernes",132,-260,12,62,"#8e2350",SE,"400"); });
      // el hueco de la pared
      marco(c,-170,-350,72,92,"#f4c343",()=>{ c.fillStyle = "#4a35a8"; c.fillRect(-170,-350,72,92); cabe(c,"NOVIA",-134,-336,12,60,"#ffd36b"); cabe(c,"DEL MES",-134,-323,12,60,"#ffd36b"); texto(c,"?",-134,-288,`700 46px ${FR}`,"#fff"); });
      // archivador
      c.save(); c.translate(224,0); trazo(c,TIN,3,"M-34 -188 H34 V0 H-34Z","#7fa3b8"); ["BESOS A–M","BESOS N–Z","QUEJAS"].forEach((s,i)=>{ const y = -180+i*59; trazo(c,"rgba(30,20,50,.4)",2,`M-28 ${y} H28 V${y+52} H-28Z`,"#94b8cc"); c.fillStyle = "#fffaf0"; c.fillRect(-22,y+8,44,14); cabe(c,s,0,y+15.5,8,40,"#2a1b33"); trazo(c,"#3a4a5e",4,`M-9 ${y+34} H9`); }); c.restore(); }) },
    suelo("#b98adf","#5f3a86",c=>{ c.fillStyle = "rgba(255,255,255,.12)"; for(let i=0;i<8;i++) for(let x=-196+(i%2)*46;x<L-196;x+=92) c.fillRect(x,8+i*30,46,30); c.fillStyle = "#f0508c"; c.beginPath(); c.ellipse(0,30,176,24,0,0,TAU); c.fill(); c.strokeStyle = "#ffd6e4"; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0,30,162,19.5,0,0,TAU); c.stroke(); }) ],
  vivo:[{ p:.92, d:(c,t)=>{ reloj(c,-134,-402,t); } },
    { p:1, d:(c,t)=>{ ordena(); planta(c,-178,2,1.02,t); const j = lado(ESC.jefa), v = -j; if(ESC.mesa!=="no"){ silla(c,j*74,-j,true); silla(c,v*74,-v,false); if(ESC.mesa==="detras") mesa(c,j*74,-j,t); } } },
    { p:1.0001, d:(c,t)=>{ if(ESC.mesa==="delante"){ const j = lado(ESC.jefa); mesa(c,j*74,-j,t); } } }] };

LUGARES.nmsala = { nom:"sala de espera", hora:"dia", musica:"misterio", interior:1, luces:[],
  capas:()=>[ { p:.92, top:-700, bot:14, d:rep(c=>{
      c.fillStyle = vert(c,-700,0,"#8fd0cc","#e2f4e6"); c.fillRect(-196,-700,L+2,712); zocalo(c,-120,"#3f8a88","#2f6b70","#24525a");
      // puerta del despacho
      c.save(); c.translate(112,0); trazo(c,TIN,3.4,"M-52 6 V-238 H52 V6Z","#fff6ea"); trazo(c,TIN,3,"M-42 6 V-228 H42 V6Z","#c7566f"); trazo(c,TIN,2.4,"M-28 -210 H28 V-128 H-28Z","#dff0ff"); cabe(c,"RR. HH.",0,-182,17,50,"#4a35a8"); cabe(c,"pase sin llorar",0,-162,13,52,"#4a2f1e",SE,"400"); c.fillStyle = "#ffd36b"; c.beginPath(); c.arc(-30,-100,6,0,TAU); c.fill(); c.restore();
      // oferta de empleo
      marco(c,-176,-400,112,152,"#fff",()=>{ c.fillStyle = "#ffd36b"; c.fillRect(-176,-400,112,152); cabe(c,"SE BUSCA",-120,-378,21,98,"#2a1b33"); cabe(c,"NOVIA",-120,-352,31,98,"#d8264f"); cabe(c,"para el puesto",-120,-328,14,98,"#2a1b33",SE,"400"); cabe(c,"que ya tiene",-120,-313,14,98,"#2a1b33",SE,"400"); c.fillStyle = "#d8264f"; corazon(c,-120,-284,18); cabe(c,"Interesadas: solo ella",-120,-258,9,100,"#2a1b33"); });
      // sillas de espera
      for(const x of [-150,-96,-42]){ trazo(c,TIN,2.6,`M${x-20} -86 H${x+20} V-38 H${x-20}Z`,"#7c5cff"); trazo(c,TIN,2.6,`M${x-22} -38 H${x+22} V-28 H${x-22}Z`,"#9a80ff"); trazo(c,TIN,5,`M${x-15} -28 V4 M${x+15} -28 V4`); } }) },
    suelo("#d8efe2","#6fb0a4",c=>{ c.strokeStyle = "rgba(20,80,80,.16)"; c.lineWidth = 2; for(let y=24;y<300;y+=30){ c.beginPath(); c.moveTo(-196,y); c.lineTo(L-196,y); c.stroke(); } for(let x=-196;x<L-196;x+=57.5){ c.beginPath(); c.moveTo(x,4); c.lineTo(x-60,340); c.stroke(); } }) ],
  vivo:[{ p:.92, d:(c,t)=>{ c.beginPath(); rr(c,58,-318,108,46,8); c.fillStyle = "#1b1430"; c.fill(); c.strokeStyle = "#5b6282"; c.lineWidth = 4; c.stroke(); c.globalAlpha = Math.sin(t*5)>-.6?1:.25; cabe(c,"TURNO "+ESC.turnoN,112,-300,17,96,"#ff7a5c"); c.globalAlpha = 1; cabe(c,"personas esperando: 1",112,-283,8.6,98,"#9fe3d0"); } }, { p:1, d:(c,t)=>{ ordena(); planta(c,178,4,.8,t); } }] };

LUGARES.nmgala = { nom:"pared de Novia del mes", hora:"dia", musica:"epica", interior:1, luces:[],
  capas:()=>[ { p:.92, top:-700, bot:14, d:rep(c=>{
      c.fillStyle = vert(c,-700,0,"#2a1450","#6a2a78"); c.fillRect(-196,-700,L+2,712); c.globalAlpha = .13; c.fillStyle = "#ffd36b"; for(let x=-190;x<L-190;x+=52) for(let y=-680;y<-20;y+=52){ c.save(); c.translate(x+((y/52|0)%2?26:0),y); c.rotate(.785); c.fillRect(-5,-5,10,10); c.restore(); } c.globalAlpha = 1;
      for(const [x,l] of [[-262,1],[180,-1]]){ for(let i=0;i<5;i++){ c.fillStyle = i%2?"#a81e45":"#cc2f58"; c.beginPath(); c.moveTo(x+i*17,-700); c.quadraticCurveTo(x+i*17+l*8,-300,x+i*17-l*2,10); c.lineTo(x+i*17+19-l*2,10); c.quadraticCurveTo(x+i*17+19+l*8,-300,x+i*17+19,-700); c.fill(); } trazo(c,"#ffd36b",7,`M${x-2} -150 Q${x+42} -132 ${x+88} -150`); } c.fillStyle = "#ffd36b"; c.fillRect(-196,-10,L+2,16); }) },
    suelo("#7a2f6a","#2c0f3e",c=>{ trazo(c,null,0,"M-74 4 H74 L150 340 H-150Z","#d02e58"); trazo(c,"#ffd36b",4,"M-68 4 L-140 340 M68 4 L140 340"); }) ],
  vivo:[{ p:.92, d:(c,t)=>{ const P = ESC.peli, dt = P?Math.min(.05,P.dtV||0):0; ESC.telon += (ESC.telonM-ESC.telon)*(1-Math.pow(.06,dt));
      for(const l of [-1,1]){ const a = l*(.34+Math.sin(t*.7+l)*.12); c.save(); c.translate(l*150,-640); c.rotate(a); const g = c.createLinearGradient(0,0,0,520); g.addColorStop(0,"rgba(255,235,170,.42)"); g.addColorStop(1,"rgba(255,235,170,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-9,0); c.lineTo(-74,540); c.lineTo(74,540); c.lineTo(9,0); c.fill(); c.restore(); }
      const x = -66, y = -416, w = 132, h = 156; c.fillStyle = "rgba(10,0,20,.4)"; c.fillRect(x-10,y-4,w+26,h+22); c.fillStyle = vert(c,y-14,y+h+14,"#ffe9a0","#d79a2b","#fff0b0","#b9781c"); c.beginPath(); rr(c,x-14,y-14,w+28,h+28,8); c.fill(); c.strokeStyle = "#7a4b12"; c.lineWidth = 2.4; c.stroke(); c.strokeRect(x-3,y-3,w+6,h+6);
      retrato(c,x,y,w,h,ESC.cand,ESC.jefa,ESC.retrato,t);
      if(ESC.telon>.01){ c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); const an = w/2*ESC.telon+2; for(const l of [-1,1]) for(let i=0;i<5;i++){ c.fillStyle = i%2?"#a81e45":"#d83a62"; const u = an/5; c.fillRect(l<0?x+i*u:x+w-(i+1)*u,y,u+1,h); } c.restore(); }
      for(let i=0;i<22;i++){ const k = i/22*4, s = k|0, u = k-s, px = [x-9+u*(w+18),x+w+9,x+w+9-u*(w+18),x-9][s], py = [y-9,y-9+u*(h+18),y+h+9,y+h+9-u*(h+18)][s]; c.fillStyle = (i+(t*5|0))%3?"#fff6d0":"#ff7a5c"; c.beginPath(); c.arc(px,py,2.7,0,TAU); c.fill(); }
      c.beginPath(); rr(c,-86,y-62,172,38,10); c.fillStyle = "#f0508c"; c.fill(); c.strokeStyle = "#ffd36b"; c.lineWidth = 3; c.stroke(); cabe(c,"NOVIA DEL MES",0,y-42.5,20,154,"#fff");
      c.beginPath(); rr(c,-74,y+h+19,148,27,6); c.fillStyle = "#ffd36b"; c.fill(); c.strokeStyle = "#7a4b12"; c.lineWidth = 2; c.stroke(); cabe(c,ESC.telon<.5?`${ESC.cand} · ${ESC.mes}`:ESC.mes,0,y+h+33,13,136,"#2a1b33"); } }, { p:1, d:()=>ordena() }] };

Object.assign(A, { NM:{ ESC, GESTO, FONDOS, POSE_FOTO, retrato, lista, cabe, texto, FR, SE } });
})();
