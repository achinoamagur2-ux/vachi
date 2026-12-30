/* =====================================================================
   Vachi · 🎓 Tutoriales absurdos (2/3): el dibujo y la animación
   40 objetos con cara (hablan y opinan), 4 habitaciones, las batas del
   Instituto y el diploma. Usa el motor de la aventura (aventura-cine.js,
   -mundos.js y -director.js), que se carga antes.
   Los objetos se apuntan en las listas del motor solo mientras hay un
   tutorial abierto (alta/baja), para no colarse en las aventuras.
   Cada objeto se dibuja con los pies en 0,0 y un número v de 0 a 1:
   0 = mal hecho, 1 = perfecto.
   ===================================================================== */
(function(){
"use strict";
const A = window.AV_; if(!A) return;
const { L, TAU, cl, mez, sua, TIN, trazo, rr, corazon, semilla, lienzo } = A;
const caja = (c,x,y,w,h,r,f,k=TIN,lw=3)=>{ c.beginPath(); rr(c,x,y,w,h,r); if(f){ c.fillStyle = f; c.fill(); } if(k){ c.strokeStyle = k; c.lineWidth = lw; c.stroke(); } };
const bola = (c,x,y,r,f,k=TIN,lw=3)=>{ c.beginPath(); c.arc(x,y,r,0,TAU); if(f){ c.fillStyle = f; c.fill(); } if(k){ c.strokeStyle = k; c.lineWidth = lw; c.stroke(); } };
/* la cara de los objetos: ojos que parpadean y una boca que sigue la voz */
function cara(c,x,y,s,t,o,claro){
  const e = (o&&o.emo)||"normal", k = claro?"#fff":"#1d1220", ab = (o&&o.ab)||0, par = (t%3.7)<.13, mx = ((o&&o.mx)||0)*2.2, my = ((o&&o.my)||0)*2.2;
  c.save(); c.translate(x+mx*.9*s,y+my*.6*s); c.scale(s,s); c.lineCap = "round"; c.strokeStyle = k; c.fillStyle = k; c.lineWidth = 3;
  for(const l of [-1,1]){ const ex = l*12;
    if(e==="amor"){ c.fillStyle = "#ff3f7d"; corazon(c,ex,0,7); c.fillStyle = k; }
    else if(par || e==="sueno"){ c.beginPath(); c.moveTo(ex-5,0); c.quadraticCurveTo(ex,4,ex+5,0); c.stroke(); }
    else if(e==="feliz" || e==="risa"){ c.beginPath(); c.arc(ex,2,5,Math.PI*1.1,Math.PI*1.9); c.stroke(); }
    else if(e==="dolor"){ c.beginPath(); c.moveTo(ex-l*-5,-4); c.lineTo(ex-l*3,0); c.lineTo(ex+l*5,4); c.stroke(); }
    else { c.beginPath(); c.ellipse(ex,0,4.2,e==="sorpresa"||e==="miedo"?6.4:5.2,0,0,TAU); c.fill(); c.fillStyle = claro?"#1d1220":"#fff"; c.beginPath(); c.arc(ex+.6+mx,-1.6+my,1.8,0,TAU); c.fill(); c.fillStyle = k; }
    const ce = { enfado:[-9,4], triste:[-9,-4], miedo:[-12,-4], picara:[l>0?-13:-8,1], sorpresa:[-13,0] }[e];
    if(ce){ c.beginPath(); c.moveTo(ex-l*5,ce[0]+ce[1]); c.lineTo(ex+l*5,ce[0]-ce[1]*.6); c.stroke(); } }
  if(ab>.1){ c.fillStyle = "#7a2232"; c.beginPath(); c.ellipse(0,12,5+ab*3,2+ab*6,0,0,TAU); c.fill(); }
  else { c.beginPath(); if(["triste","dolor","miedo","enfado"].includes(e)){ c.moveTo(-6,14); c.quadraticCurveTo(0,9,6,14); } else { c.moveTo(-6,10); c.quadraticCurveTo(0,15,6,10); } c.stroke(); }
  c.fillStyle = "#ff8fae"; c.globalAlpha = .55; for(const l of [-1,1]){ c.beginPath(); c.ellipse(l*21,8,5,3,0,0,TAU); c.fill(); } c.globalAlpha = 1; c.restore();
}
const gota = (c,x,y,k)=>{ c.fillStyle = "#6cc4ee"; c.globalAlpha = k; c.beginPath(); c.moveTo(x,y-7); c.quadraticCurveTo(x+6,y+2,x,y+5); c.quadraticCurveTo(x-6,y+2,x,y-7); c.fill(); c.globalAlpha = 1; };

/* piezas que se mueven con la mano: las usan el dibujo (COSAS) y el agarre (ASA), para que coincidan siempre */
const esponja = v=>[-14+Math.sin(v*46)*13*(1-cl((v-.95)/.05,0,1)),-88+Math.cos(v*31)*15];
const giroC = v=>(1-sua(v))*-.3;
const auricular = v=>[mez(-28,-62,sua(v)),mez(-138,-134,sua(v))-Math.sin(sua(v)*Math.PI)*12];
const torcida = v=>(1-sua(v))*-.24;
const clavija = v=>{ const k = sua(cl(v/.42,0,1)); return [mez(-92,-54,k),mez(-14,-51,k)-Math.sin(k*Math.PI)*16]; };
const pinza = v=>{ const k = sua(cl((v-.12)/.82,0,1)); return [mez(-72,-8,k),mez(-70,-119,k)-Math.sin(k*Math.PI)*14]; };
const cordon = v=>{ const k = sua(cl(v/.6,0,1)); return [mez(-88,-34,k),mez(-8,-128,k)]; };
const latido = u=>{ const a = Math.PI-u*TAU+TAU; return [1.62*16*Math.pow(Math.sin(a),3),-1.5*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))-2]; };
const pano = v=>mez(-206,-172,sua(v));
const aguja = v=>[mez(32,-24,sua(v)),mez(-132,-106,sua(v))-Math.sin(sua(v)*Math.PI)*7];
const manivela = v=>[60+Math.sin(v*22)*13,-82-Math.cos(v*22)*13];
window.TUmov = { esponja, giroC, auricular, torcida, clavija, pinza, cordon, latido, pano, aguja, manivela };
const mesa = (c,w=66)=>{ trazo(c,TIN,9,`M${-w+14} -46 V0 M${w-14} -46 V0`); trazo(c,"#8a5228",6,`M${-w+14} -46 V-1 M${w-14} -46 V-1`); caja(c,-w,-58,w*2,12,5,"#a5652f"); };
const destello = (c,x,y,r)=>{ c.fillStyle = "#fff"; c.beginPath(); for(let i=0;i<8;i++){ const a = i/8*TAU, q = i%2?r*.26:r; c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } c.closePath(); c.fill(); };

const COSAS = {
  /* ---- dormitorio ---- */
  armario:{ alto:214, voz:170, d:(c,t,v,o)=>{ const ab = 1-v, w = 62;
    caja(c,-66,-208,132,204,8,"#b9804e"); caja(c,-58,-200,116,184,4,"#5a3420"); trazo(c,"#e6c9a0",4,"M-54 -178 H54");
    [["#ff7a8a",-36],["#7c5cff",-14],["#ffd36b",10],["#5ad1a0",34]].forEach(([k,x],i)=>{ trazo(c,TIN,2,`M${x-11} -170 L${x} -178 L${x+11} -170 L${x+13} ${-104+i*7} H${x-13}Z`,k); });
    caja(c,-50,-58,40,36,5,"#f2e6d6",TIN,2); trazo(c,TIN,2,"M4 -24 q12 -34 24 -4 q10 -14 18 4z","#8ecbf2");
    const an = ab*.92, hoja = (l,f)=>{ c.save(); c.translate(l*62,0); const e = 1-an*(l>0?1:.12); c.transform(l>0?-e:e,0,0,1,0,0); const dy = l>0?ab*12:0; c.beginPath(); c.moveTo(0,-202); c.lineTo(w,-202-dy); c.lineTo(w,-14+dy); c.lineTo(0,-14); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); c.strokeStyle = "rgba(70,35,15,.35)"; c.lineWidth = 2.5; c.strokeRect(10,-188,w-20,70); c.strokeRect(10,-106,w-20,78); bola(c,w-9,-104,4,"#f4c343",TIN,1.6); c.restore(); };
    hoja(-1,"#d69a63"); hoja(1,ab>.5?"#c98a54":"#d69a63");
    if(v>.6 && v<.985) trazo(c,TIN,2.4,`M${2-6*(1-v)} -120 q${12+Math.sin(t*3)*2} 10 9 34 q-8 5 -14 -2 q2 -18 -3 -26z`,"#ff7a8a");
    caja(c,-72,-216,144,14,5,"#a56c3c"); trazo(c,TIN,8,"M-54 -4 v4 M54 -4 v4"); cara(c,-32,-84,.95,t,o); } },
  sabana:{ alto:130, voz:520, d:(c,t,v,o)=>{ const k = sua(v), r = mez(96,46,k), n = 14, pts = []; const y0 = mez(-92,-48,k);
    for(let i=0;i<n;i++){ const a = i/n*TAU, w = (1-k)*(i%2?26:-8)+Math.sin(t*2.2+i*1.9)*(5-k*4); pts.push([Math.cos(a)*(r+w), y0+Math.sin(a)*(r*.82+w*.7)]); }
    c.beginPath(); pts.forEach((p,i)=>{ const q = pts[(i+1)%n], m = [(p[0]+q[0])/2,(p[1]+q[1])/2]; i?c.quadraticCurveTo(p[0],p[1],m[0],m[1]):c.moveTo(m[0],m[1]); }); { const p = pts[0], q = pts[1]; c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); } c.closePath();
    c.strokeStyle = TIN; c.lineWidth = 6; c.stroke(); c.fillStyle = "#dfeafd"; c.fill(); c.save(); c.clip(); c.fillStyle = "#b9cdf2"; const s = semilla(4); for(let i=0;i<26;i++) { c.beginPath(); c.arc((s()-.5)*r*2.6,y0+(s()-.5)*r*2.2,5,0,TAU); c.fill(); } c.strokeStyle = "rgba(60,80,140,.35)"; c.lineWidth = 3; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(-r,y0-r*.6+i*r*.34); c.quadraticCurveTo(Math.sin(i*2+t)*20,y0-r*.3+i*r*.3,r,y0-r*.7+i*r*.36); c.stroke(); } c.restore();
    cara(c,0,y0-2,1.15,t,o); } },
  despertador:{ alto:140, voz:900, d:(c,t,v,o)=>{ caja(c,-58,-54,116,12,5,"#a5652f"); trazo(c,TIN,9,"M-46 -42 V0 M46 -42 V0"); trazo(c,"#8a5228",6,"M-46 -42 V-1 M46 -42 V-1"); caja(c,-40,-40,80,20,4,"#c98a54",TIN,2.4);
    const s = 1-v; c.save(); c.translate(Math.sin(t*46)*3.4*s,-98+Math.abs(Math.sin(t*23))*-6*s); c.rotate(Math.sin(t*38)*.09*s); trazo(c,TIN,7,"M-20 34 l-8 10 M20 34 l8 10"); for(const l of [-1,1]){ c.save(); c.translate(l*24,-34); c.rotate(l*.6); trazo(c,TIN,2.6,"M-15 4 a15 15 0 0 1 30 0z","#ffd36b"); c.restore(); } trazo(c,TIN,5,`M0 -38 L${Math.sin(t*40)*10*s} -52`); bola(c,0,0,38,"#ff5f7e"); bola(c,0,0,30,"#fffaf0",TIN,2.4); trazo(c,TIN,2.6,"M0 -26 v4 M0 22 v4 M-26 0 h4 M22 0 h4"); cara(c,0,-3,.95,t,o); c.restore();
    if(s>.3){ c.strokeStyle = "#ff5f7e"; c.lineWidth = 4; c.lineCap = "round"; const q = (t*3)%1; c.globalAlpha = (1-q)*s; for(const l of [-1,1]){ c.beginPath(); c.arc(0,-98,52+q*22,l>0?-.5:Math.PI-.5,l>0?.5:Math.PI+.5); c.stroke(); } c.globalAlpha = 1; } } },
  calcetines:{ alto:150, voz:620, d:(c,t,v,o)=>{ caja(c,-66,-12,132,12,6,"#c98a54"); for(let i=0;i<6;i++){ const x = -52+i*21; c.save(); c.translate(x,-14); c.rotate((i%2?1:-1)*.5+i); trazo(c,TIN,2,"M-6 -18 h11 v14 q8 2 8 8 h-19z",["#5ad1a0","#ffd36b","#8ecbf2","#ff9a6a","#c9bcff","#e8e3ee"][i]); c.restore(); }
    const par = (x,k,k2,l,em)=>{ c.save(); c.translate(x,-44+Math.sin(t*2.4+l)*3); c.scale(l,1); trazo(c,TIN,3,"M-22 -84 H20 V-34 C20 -22 44 -20 44 -4 Q44 8 28 8 H-6 Q-22 8 -22 -10Z",k); trazo(c,TIN,2.4,"M-24 -88 h46 v14 h-46z",k2); trazo(c,null,0,"M28 8 q16 0 16 -12 q0 -8 -8 -12 q-10 8 -8 24z",k2); c.scale(l,1); cara(c,l*-1,-48,.82,t+l,em); c.restore(); };
    const s = mez(38,20,sua(v)); par(-s,"#2b2f45","#4a5170",-1,o); par(s,"#27407a","#5a7cc4",1,{ ...o, ab:0 }); if(v>.85){ c.fillStyle = "#ff3f7d"; corazon(c,0,-146+Math.sin(t*3)*4,12); } } },
  cama:{ alto:170, voz:240, d:(c,t,v,o)=>{ caja(c,-84,-120,168,112,14,"#a5652f"); caja(c,-78,-60,156,52,8,"#f6f2fa"); for(const x of [-42,42]) caja(c,x-32,-90,64,34,14,"#fff",TIN,2.6);
    const iz = mez(-6,-80,sua(v)); trazo(c,TIN,3,`M${iz} -62 Q${iz+20} ${-74+Math.sin(t*1.7)*2} ${(iz+80)/2} -66 T80 -64 L84 -10 Q${(iz+84)/2} 2 ${iz-4} -10Z`,"#7c5cff"); c.save(); c.beginPath(); c.moveTo(iz,-60); c.lineTo(80,-64); c.lineTo(84,-10); c.lineTo(iz-4,-10); c.clip(); c.fillStyle = "#9a80ff"; for(let i=0;i<7;i++) for(let j=0;j<3;j++) corazon(c,-72+i*26+(j%2)*13,-52+j*18,5); c.restore();
    if(v<.75){ const k = 1-v; c.globalAlpha = k; trazo(c,"#8fd3ff",3,`M-64 ${-34+Math.sin(t*30)} l6 -5 l6 5 l6 -5`); c.globalAlpha = 1; } trazo(c,TIN,9,"M-76 -8 v8 M76 -8 v8"); cara(c,(iz+82)/2,-38,1,t,o,1); } },
  /* ---- baño ---- */
  rollo:{ alto:170, voz:700, d:(c,t,v,o)=>{ caja(c,-52,-10,104,10,5,"#cfd6e4"); trazo(c,TIN,12,"M36 -10 V-150"); trazo(c,"#dfe5f0",8,"M36 -10 V-150"); trazo(c,TIN,12,"M36 -148 H-40"); trazo(c,"#dfe5f0",8,"M36 -148 H-40");
    const k = sua(v), r = mez(15,42,k); c.save(); c.translate(-6,-148+r-12); if(k<.05) c.rotate(Math.sin(t*2)*.12); else c.rotate(Math.sin(t*1.4)*.05); if(k>.05){ trazo(c,TIN,2.4,`M${r-3} 0 V${54+Math.sin(t*2)*3} H${r-34} V${r*.4}`,"#fff"); trazo(c,"#cfd6e4",1.6,`M${r-34} 34 H${r-3}`); } bola(c,0,0,r,k>.05?"#fff":"#c9a06a"); bola(c,0,0,k>.05?11:8,k>.05?"#c9a06a":"#8a6a3f",TIN,2.4); if(k>.05){ c.strokeStyle = "#dfe3ee"; c.lineWidth = 2; for(let i=1;i<4;i++){ c.beginPath(); c.arc(0,0,11+i*(r-12)/4,.4*i,.4*i+4.6); c.stroke(); } } c.restore();
    if(k<.5){ c.save(); c.translate(-26,-34+0); caja(c,-20,-16,40,38,6,"#fff",TIN,2.4); c.restore(); } bola(c,-4,-34,24,"#dfe5f0",TIN,2.8); cara(c,-4,-37,.95,t,o); } },
  dentifrico:{ alto:170, voz:560, d:(c,t,v,o)=>{ const ap = 1-v; c.save(); c.translate(0,Math.abs(Math.sin(t*2.4))*-3); c.scale(1+ap*.03*Math.sin(t*8),1);
    trazo(c,TIN,3,"M-44 -4 H44 L30 -112 Q0 -122 -30 -112Z","#fff"); trazo(c,null,0,"M-41 -28 L41 -28 L43 -6 H-43Z","#f0508c"); trazo(c,null,0,"M-35 -80 Q0 -62 35 -80 L38 -58 Q0 -42 -38 -58Z","#5ad1c8"); caja(c,-48,-10,96,12,3,"#e8e3f4",TIN,2.6); trazo(c,TIN,2.6,"M-13 -114 h26 v-14 h-26z","#e8e3f4"); cara(c,0,-94,.95,t,o); c.restore();
    if(v<.3) trazo(c,TIN,2.4,`M-8 -128 q-14 -10 0 -18 q-6 -14 12 -14 q14 6 6 16 q8 8 -4 16z`,"#a8f0ea");
    const y = mez(-14,-146,sua(cl(v*1.5,0,1))), x = mez(78,0,sua(cl(v*1.3,0,1))); c.save(); c.translate(x,y+(v>.8&&v<.98?-7:0)); c.rotate(v>.6?(v<.98?.28:0):Math.sin(t)*.3+1); trazo(c,TIN,2.6,"M-16 17 L-12 -14 H12 L16 17Z","#7c5cff"); trazo(c,"#fff6",2.4,"M-7 -8 L-9 12 M0 -8 V12 M7 -8 L9 12"); c.restore(); } },
  /* ---- cocina ---- */
  nevera:{ alto:220, voz:150, d:(c,t,v,o)=>{ const ab = 1-v; caja(c,-58,-214,116,210,16,"#d8e6ee"); caja(c,-50,-150,100,138,8,"#fffbe8",TIN,2.4); c.fillStyle = "#cfe0ea"; for(const y of [-106,-62]) c.fillRect(-50,y,100,5);
    [[-34,-106,"#e23f57"],[-14,-106,"#ffd36b"],[20,-106,"#fff"],[38,-106,"#fff"]].forEach(([x,y,k],i)=>caja(c,x-8,y-(i>1?20:26),17,i>1?20:26,4,k,TIN,2)); trazo(c,TIN,2,"M-38 -62 l28 0 l-6 -20z","#ffc94a"); for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(8+i*12,-70,6,8,0,0,TAU); c.fillStyle = "#f3dcc0"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 1.6; c.stroke(); } bola(c,-26,-30,11,"#e8483f",TIN,2); bola(c,-2,-28,9,"#e8483f",TIN,2); trazo(c,TIN,2,"M16 -18 q14 -24 28 0z","#6fbf5a");
    if(ab>.2){ c.globalCompositeOperation = "lighter"; c.globalAlpha = .28*ab; c.fillStyle = "#fff3b0"; c.beginPath(); c.moveTo(-50,-150); c.lineTo(-150,-190); c.lineTo(-150,30); c.lineTo(-50,-12); c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
    const e = 1-ab*.84, dy = ab*14; c.save(); c.translate(58,0); c.scale(-e,1); c.beginPath(); c.moveTo(0,-152); c.lineTo(116,-152-dy); c.lineTo(116,-6+dy); c.lineTo(0,-6); c.closePath(); c.fillStyle = ab>.5?"#c2d5e0":"#eaf3f8"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); caja(c,100,-126,7,50,3.5,"#8ea6b8",TIN,1.8); c.restore();
    caja(c,-58,-214,116,60,14,"#eaf3f8"); caja(c,-48,-180,7,20,3.5,"#8ea6b8",TIN,1.8); cara(c,4,-190,1.05,t,o); c.fillStyle = "#f0508c"; if(v>.6) corazon(c,26,-110,8); trazo(c,TIN,8,"M-42 -4 v4 M42 -4 v4"); } },
  basura:{ alto:150, voz:200, d:(c,t,v,o)=>{ const k = sua(v), sube = k*34, bul = 1-k; if(k<.99 || 1){ c.save(); c.translate(k>.6?mez(0,-0,k):0,-sube); trazo(c,TIN,3,`M-40 -70 C-66 ${-96-bul*8} -44 ${-134+Math.sin(t*2)*2} -12 -128 Q0 ${-150+k*4} 14 -128 C50 -132 62 -96 40 -70Z`,"#3d4260"); trazo(c,"rgba(255,255,255,.25)",4,"M-34 -92 q4 -20 18 -24"); if(k>.45){ trazo(c,TIN,2.6,"M-3 -132 q-22 -22 -28 -8 q4 12 28 10 q22 2 28 -10 q-6 -14 -28 8z","#ffd36b"); } else { trazo(c,TIN,2.4,"M-26 -116 l-10 -26 l18 -6 l8 26z","#fff"); trazo(c,TIN,2.4,"M8 -122 q-6 -26 12 -28 q14 6 4 28z","#ffd36b"); trazo(c,TIN,2.4,"M24 -110 l22 -14 l8 14 l-22 14z","#e23f57"); } c.restore(); }
    trazo(c,TIN,3,"M-44 -78 H44 L36 0 H-36Z","#5ad1a0"); caja(c,-49,-86,98,13,5,"#43b58a"); trazo(c,"rgba(0,60,40,.25)",3,"M-24 -66 l4 58 M24 -66 l-4 58"); cara(c,0,-46,1.05,t,o); } },
  lavavajillas:{ alto:160, voz:320, d:(c,t,v,o)=>{ caja(c,-74,-146,148,14,4,"#c98a54"); caja(c,-62,-132,124,128,6,"#dfe5f0"); const ab = v<.35?sua(v/.35):v>.8?1-sua((v-.8)/.2):1; caja(c,-52,-108,104,92,5,"#8c98b4",TIN,2.4);
    if(ab>.04){ c.strokeStyle = "#dfe5f0"; c.lineWidth = 2.4; for(let i=0;i<7;i++){ c.beginPath(); c.moveTo(-42+i*14,-20); c.lineTo(-42+i*14,-46); c.stroke(); } trazo(c,"#dfe5f0",3,"M-50 -20 H50"); }
    const dentro = v>.35?sua((v-.35)/.4):0, vx = mez(-44,14,dentro), vy = mez(-146,-20,dentro)-Math.sin(dentro*Math.PI)*40; if(!(v>.97)){ c.save(); c.translate(vx,vy); c.rotate(dentro*Math.PI); const y = dentro>.5?0:0; c.translate(0,dentro*34); trazo(c,TIN,2.6,`M-12 ${-36+y} H12 L9 0 H-9Z`,"rgba(170,225,250,.85)"); trazo(c,"#fff",2.6,"M-6 -28 l2 20"); c.restore(); }
    { const h = 100*(1-ab*.86); c.save(); c.translate(0,-12); c.beginPath(); c.moveTo(-56-ab*8,0); c.lineTo(56+ab*8,0); c.lineTo(56,-h); c.lineTo(-56,-h); c.closePath(); c.fillStyle = ab>.5?"#c5cee0":"#f4f7fc"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); if(ab<.4) caja(c,-30,-h+12,60,7,3.5,"#8ea6b8",TIN,1.8); c.restore(); }
    caja(c,-62,-132,124,26,6,"#f4f7fc"); bola(c,48,-119,4,v>.97?"#5ad1a0":"#ff7a8a",TIN,1.6); cara(c,-6,-122,.72,t,o); if(v>.97){ c.fillStyle = "#fff"; const p = (t*1.2)%1; c.globalAlpha = 1-p; bola(c,-30,-60-p*20,6,"#eafaff",TIN,1.6); bola(c,20,-44-p*26,4,"#eafaff",TIN,1.4); c.globalAlpha = 1; } } },
  campana:{ alto:140, voz:440, d:(c,t,v,o)=>{ const k = sua(v); caja(c,-66,-58,132,12,5,"#a5652f"); trazo(c,TIN,9,"M-52 -46 V0 M52 -46 V0"); trazo(c,"#8a5228",6,"M-52 -46 V-1 M52 -46 V-1"); c.beginPath(); c.ellipse(0,-62,60,9,0,0,TAU); c.fillStyle = "#dfe5f0"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.8; c.stroke();
    for(const [x,y] of [[-28,-68],[-6,-66],[17,-68],[34,-66],[-18,-80],[6,-81],[26,-79]]){ c.beginPath(); c.ellipse(x,y,14,8.5,(x%3)*.12,0,TAU); c.fillStyle = "#e0a04c"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2; c.stroke(); c.fillStyle = "#f3c57c"; c.beginPath(); c.ellipse(x-3,y-3,5,2,0,0,TAU); c.fill(); } if(k>.4) for(const x of [-16,4,22]) trazo(c,`rgba(255,255,255,${.7*k})`,4,`M${x} -96 q${8*Math.sin(t*3+x)} -10 0 -22`);
    c.save(); c.translate(k*40,-62-k*66); c.rotate(k*.55); trazo(c,TIN,3,"M-54 0 C-54 -66 54 -66 54 0Z","#cfd8e8"); trazo(c,"#fff",5,"M-36 -14 q4 -22 22 -28"); bola(c,0,-54,7,"#ffd36b",TIN,2.4); trazo(c,TIN,2,"M0 -46 q-18 -10 -20 2 q4 8 20 -2 q18 -10 20 2 q-4 8 -20 -2z","#f0508c"); cara(c,2,-22,1,t,o); c.restore(); } },
  /* ---- salón ---- */
  puerta:{ alto:236, voz:130, d:(c,t,v,o)=>{ const ab = sua(v); caja(c,-60,-208,120,208,6,"#f4ead8"); const g = c.createLinearGradient(0,-198,0,0); g.addColorStop(0,"#7cc4f0"); g.addColorStop(.7,"#d9f1fb"); g.addColorStop(.71,"#8fce8a"); g.addColorStop(1,"#6fb56a"); caja(c,-50,-198,100,198,3,g,TIN,2.4); bola(c,20,-160,12,"#fff3b0",null); trazo(c,"#e8d3a8",16,"M-6 -4 Q-20 -30 6 -56");
    const e = 1-ab*.8; c.save(); c.translate(50,0); c.scale(-e,1); c.beginPath(); c.moveTo(0,-198); c.lineTo(100,-198-ab*12); c.lineTo(100,ab*10); c.lineTo(0,0); c.closePath(); c.fillStyle = "#e0566f"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); c.strokeStyle = "rgba(90,10,40,.35)"; c.lineWidth = 3; c.strokeRect(16,-182,68,60); c.strokeRect(16,-72,68,56); bola(c,88,-96,5.5,"#f4c343",TIN,2); c.restore(); if(ab<.6) cara(c,0,-150,1.1,t,o,1); else { caja(c,-34,-232,68,30,10,"#f4ead8",TIN,2.6); cara(c,0,-220,.72,t,o); }; caja(c,-44,0,88,8,3,"#a5652f",TIN,2); } },
  lampara:{ alto:190, voz:480, d:(c,t,v,o)=>{ const on = 1-v; if(on>.05){ c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(0,-150,10,0,-130,230); g.addColorStop(0,`rgba(255,226,140,${.4*on})`); g.addColorStop(1,"rgba(255,226,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(0,-130,230,0,TAU); c.fill(); c.globalCompositeOperation = "source-over"; } if(v>.02){ c.fillStyle = `rgba(16,10,44,${.6*v})`; c.fillRect(-900,-900,1800,1500); }
    c.beginPath(); c.ellipse(0,-4,34,8,0,0,TAU); c.fillStyle = "#6b4a3a"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); trazo(c,TIN,9,"M0 -8 V-112"); trazo(c,"#c98a54",5,"M0 -8 V-112"); trazo(c,TIN,3,"M-32 -178 H32 L52 -108 Q0 -96 -52 -108Z",on>.4?"#ffd98a":"#8d7ab0"); trazo(c,"rgba(200,80,60,.35)",4,"M-44 -124 Q0 -112 44 -124"); trazo(c,TIN,2,`M22 -106 v${22+v*6}`); bola(c,22,-80+v*6,4,"#f0508c",TIN,1.6); cara(c,0,-146,1.05,t,o,on<.4); } },
  planta:{ alto:180, voz:820, d:(c,t,v,o)=>{ const k = sua(v), col = A.col("#c9b04a","#3fa866",k), col2 = A.col("#a58a3a","#5fc885",k); for(let i=0;i<9;i++){ const a = (i-4)/4, len = 78+((i*37)%24), cae = (1-k)*70, bx = a*54*(1+(1-k)*.5)+Math.sin(t*1.5+i)*3, by = -66-len*(.55+k*.45)+Math.abs(a)*26+cae*Math.abs(a)+cae*.35; trazo(c,TIN,2.2,`M0 -60 Q${bx*.25} ${by-(1-k)*20} ${bx} ${by} Q${bx*.75+a*10} ${by+34} 0 -60Z`,i%2?col:col2); }
    if(k<.4){ c.save(); c.translate(46,-6); c.rotate(.5); trazo(c,TIN,1.8,"M-10 0 Q0 -10 12 0 Q0 8 -10 0Z","#c9b04a"); c.restore(); } if(k>.8){ bola(c,16,-150+Math.sin(t*2)*2,8,"#ff9ab8",TIN,2); bola(c,16,-150+Math.sin(t*2)*2,3,"#ffd36b",null); }
    trazo(c,TIN,3,"M-40 -62 H40 L30 0 H-30Z","#e8875c"); caja(c,-45,-72,90,15,5,"#f09a70"); if(v>.05&&v<.95) for(let i=0;i<3;i++){ const p = (t*1.4+i/3)%1; gota(c,-20+i*20,-150+p*76,1-p*.6); } cara(c,0,-36,1.05,t,o); } },
  sofa:{ alto:130, voz:160, d:(c,t,v,o)=>{ const k = sua(v); caja(c,-82,-104,164,84,22,"#2f9a8a"); caja(c,-70,-46,140,38,6,"#1f6f64"); trazo(c,TIN,1.8,"M-40 -34 l12 -5 l4 7 l-11 5z","#e8c48a"); trazo(c,"#ffd36b",3,"M22 -36 l12 -6 l-10 -2"); trazo(c,TIN,1.8,"M-8 -36 h12 v9 h7 v6 h-19z","#ff9ab8"); if(k>.3){ c.save(); c.translate(44,-40-k*24); c.rotate(-.5+Math.sin(t*3)*.08); caja(c,-9,-24,18,46,6,"#2b2f45",TIN,2.4); bola(c,0,-15,3.6,"#ff5f7e",null); c.fillStyle = "#cfd6e4"; for(let i=0;i<6;i++) c.fillRect(-5+(i%2)*6,-7+(i>>1)*8,4,4); c.restore(); }
    caja(c,-70,-52,70,34,11,"#3fb3a2"); c.save(); c.translate(70,-20); c.rotate(k*.62); caja(c,-70,-34,70,34,11,"#3fb3a2"); c.restore(); for(const l of [-1,1]) caja(c,l>0?64:-94,-74,30,66,14,"#37a594"); trazo(c,TIN,8,"M-70 -8 v8 M70 -8 v8"); cara(c,0,-80,1.1,t,o,1); } },
  tele:{ alto:170, voz:380, d:(c,t,v,o)=>{ caja(c,-76,-44,152,34,6,"#a5652f"); trazo(c,"rgba(60,30,10,.4)",3,"M0 -42 V-12"); trazo(c,TIN,8,"M-62 -10 v10 M62 -10 v10"); trazo(c,TIN,9,"M-18 -46 h36"); caja(c,-80,-158,160,108,10,"#1d1a28"); c.save(); c.beginPath(); rr(c,-73,-151,146,94,5); c.clip(); c.fillStyle = "#151230"; c.fillRect(-73,-151,146,94);
    if(v<.95){ const s = (1-v)*52, dx = -((t*s)%38), K = ["#ff7a8a","#7c5cff","#ffd36b","#5ad1a0","#7fc7e8","#ff9a6a","#c95fb0"]; for(let f=0;f<2;f++) for(let i=-1;i<6;i++){ const n = Math.floor((t*s)/38)+i+f*3; c.fillStyle = K[((n%7)+7)%7]; c.beginPath(); rr(c,-72+i*38+dx*(f?-1:1)+(f?-38:0),-146+f*46,33,41,4); c.fill(); } c.fillStyle = "rgba(21,18,48,.62)"; c.fillRect(-26,-128,52,46); }
    else { c.fillStyle = "#ffb0c8"; c.fillRect(-73,-151,146,94); c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(30,-120,16,0,TAU); c.fill(); c.fillStyle = "#7c5cff"; c.beginPath(); c.moveTo(-73,-57); c.lineTo(-73,-84); c.quadraticCurveTo(-20,-110,30,-80); c.lineTo(73,-92); c.lineTo(73,-57); c.fill(); c.fillStyle = "#f0508c"; c.fillRect(-66,-64,132*((t*.05)%1),3); }
    c.restore(); cara(c,0,-108,1.05,t,o,v<.95); } },
  movil:{ alto:190, voz:1000, d:(c,t,v,o)=>{ c.save(); c.translate(0,-98+Math.sin(t*1.8)*4); c.rotate(Math.sin(t*1.1)*.03); caja(c,-50,-94,100,188,18,"#2b2f45"); c.save(); c.beginPath(); rr(c,-43,-86,86,172,12); c.clip(); c.fillStyle = "#f3ecfb"; c.fillRect(-43,-86,86,172); c.fillStyle = "#7c5cff"; c.fillRect(-43,-86,86,44); c.restore(); cara(c,0,-68,.95,t,o,1);
    caja(c,-37,-34,58,26,9,"#fff",null); trazo(c,"#cbbfe0",3.6,"M-29 -25 h40 M-29 -17 h26"); c.fillStyle = "#ff3f7d"; corazon(c,12,-18,5); trazo(c,"#2f9be0",2.4,"M26 -14 l4 4 l7 -9 M32 -11 l2 1 l7 -9"); const k = sua(v);
    if(k<.95){ caja(c,-14,4,50,24,9,"#e2d7f6",null); for(let i=0;i<3;i++) bola(c,0+i*11,16-Math.max(0,Math.sin(t*6-i))*4,3,"#9a86c8",null); } else { caja(c,-22,4,58,30,10,"#f0508c",null); c.fillStyle = "#fff"; corazon(c,-6,18,8); corazon(c,18,18,8); trazo(c,"#2f9be0",2.4,"M20 41 l4 4 l7 -9"); }
    caja(c,-37,58,74,17,8.5,"#fff",null); c.fillStyle = "#f0508c"; c.beginPath(); rr(c,-37,58,Math.max(8,74*k),17,8.5); c.fill(); c.restore(); } },
  abrazometro:{ alto:200, voz:360, d:(c,t,v,o)=>{ caja(c,-46,-16,92,16,6,"#6b4a3a"); caja(c,-24,-176,48,164,24,"#fff"); c.save(); c.beginPath(); rr(c,-17,-168,34,150,17); c.clip(); c.fillStyle = "#fde8ef"; c.fillRect(-17,-168,34,150); const h = 20+128*sua(v); c.fillStyle = "#f0508c"; c.beginPath(); c.moveTo(-20,-18); c.lineTo(-20,-18-h); c.quadraticCurveTo(-8,-18-h+Math.sin(t*4)*6,0,-18-h); c.quadraticCurveTo(9,-18-h-Math.sin(t*4)*6,20,-18-h); c.lineTo(20,-18); c.fill(); c.restore(); for(let i=0;i<5;i++) trazo(c,TIN,2.6,`M24 ${-44-i*28} h${i%2?8:14}`);
    c.save(); c.translate(0,-184); const s = 1+(v>.95?Math.sin(t*9)*.09:Math.sin(t*3)*.03); c.scale(s,s); c.fillStyle = "#f0508c"; corazon(c,0,0,38); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); cara(c,0,-6,.92,t,o,1); c.restore(); } },
  /* ================= 27 dic: 22 objetos más ================= */
  /* ---- cocina ---- */
  tarro:{ alto:176, voz:420, d:(c,t,v,o)=>{ mesa(c); const s = sua(cl((v-.72)/.28,0,1)), gi = Math.sin(v*30)*(v<.72&&v>.02?1:0);
    trazo(c,TIN,3,"M-30 -138 H30 Q40 -132 40 -120 V-70 Q40 -58 28 -58 H-28 Q-40 -58 -40 -70 V-120 Q-40 -132 -30 -138Z","#d9f0e4"); c.save(); c.beginPath(); rr(c,-37,-126,74,66,9); c.clip(); c.fillStyle = "#b8d98a"; c.fillRect(-40,-122,80,70); [[-24,-112],[-2,-116],[22,-110],[-30,-78],[30,-80],[-12,-66],[14,-66]].forEach(([x,y],i)=>{ c.save(); c.translate(x,y+Math.sin(t*1.6+i)*2); c.rotate(i*1.3); trazo(c,"#4c7a34",2,"M-13 0 Q-13 -7 0 -7 Q13 -7 13 0 Q13 7 0 7 Q-13 7 -13 0Z","#7cab4a"); c.restore(); }); c.restore();
    caja(c,-30,-110,60,40,8,"#fff6e2",TIN,2.4); cara(c,0,-93,.92,t,o); trazo(c,"#fff",4,"M-33 -122 V-84");
    c.save(); c.translate(s*10+gi*2,-145-s*22); c.rotate(-s*.36+gi*.05); caja(c,-34,-8,68,16,5,"#f0508c"); c.save(); c.beginPath(); c.rect(-31,-6,62,12); c.clip(); for(let i=-1;i<9;i++) trazo(c,"#b02a62",2.4,`M${-32+i*8+(v*60)%8} -5 V5`); c.restore(); c.restore();
    if(s>.2) for(let i=0;i<3;i++){ const p = (t*.8+i/3)%1; c.globalAlpha = (1-p)*s*.8; trazo(c,"#fff",3.4,`M${-14+i*14} ${-146-p*22} q5 -6 0 -12`); c.globalAlpha = 1; } } },
  compra:{ alto:176, voz:230, d:(c,t,v,o)=>{ const bolsa = (x,k,k2,dentro,re,esc)=>{ const q = sua(cl((v-re)/(1-re),0,1)), y = -q*30+(q>0&&q<1?Math.sin(t*28+x)*1.4:0); if(q<.4){ c.fillStyle = "rgba(34,16,40,.16)"; c.beginPath(); c.ellipse(x,0,32*esc,5,0,0,TAU); c.fill(); } c.save(); c.translate(x,y); c.rotate(Math.sin(t*2.2+x)*.03*q); c.scale(esc*(1-q*.05),esc*(1+q*.06)); dentro(); trazo(c,TIN,7,"M-18 -78 C-18 -112 18 -112 18 -78"); trazo(c,k2,3.6,"M-18 -78 C-18 -112 18 -112 18 -78"); trazo(c,TIN,3,`M-36 -80 H36 L${39+q*3} -8 Q${38} ${2+q*5} 26 ${q*6} H-26 Q-38 ${2+q*5} ${-39-q*3} -8Z`,k); c.restore(); };
    bolsa(-46,"#ffd36b","#c9922a",()=>{ trazo(c,TIN,2.4,"M-22 -76 L-30 -128 Q-24 -138 -15 -130 L-6 -76Z","#e0a04c"); trazo(c,"#a86a24",2.4,"M-26 -116 l10 -4 M-24 -102 l10 -4"); },.5,.86); bolsa(48,"#8ecbf2","#3f86b8",()=>{ trazo(c,TIN,2.4,"M0 -76 q-22 -28 -12 -42 M0 -76 q2 -32 14 -46 M0 -76 q-6 -30 2 -50","#3fa866"); for(const [x,y] of [[-13,-116],[14,-120],[2,-126]]) bola(c,x,y,11,"#57b876",TIN,2.2); },.3,.86);
    bolsa(0,"#f0508c","#b02a62",()=>{ caja(c,-26,-108,22,34,3,"#fff",TIN,2.2); trazo(c,"#7c5cff",4,"M-22 -96 h14"); bola(c,12,-84,13,"#e8483f",TIN,2.2); trazo(c,"#3f8a3a",3,"M12 -97 q4 -8 10 -6"); },0,1.04); const y = -sua(v)*30; cara(c,0,-44+y,1.1,t,o,1); } },
  tuper:{ alto:160, voz:640, d:(c,t,v,o)=>{ mesa(c); trazo(c,TIN,3,"M-52 -98 H52 L44 -64 Q43 -58 36 -58 H-36 Q-43 -58 -44 -64Z","rgba(190,225,250,.95)"); c.save(); c.beginPath(); c.rect(-60,-130,120,34); c.clip(); const k = sua(v); for(const [x,r,f] of [[-34,12,"#e8783f"],[-14,15,"#f2b95a"],[10,14,"#e8483f"],[32,13,"#6fbf5a"]]) bola(c,x,-95+k*9,r,f,TIN,2.2); c.restore(); cara(c,0,-80,.88,t,o);
    const y = mez(-146,-101,k), a = (1-k)*-.42+(v>.6&&v<.97?-.07+Math.sin(t*22)*.02:0); c.save(); c.translate((1-k)*12,y); c.rotate(a); caja(c,-58,-7,116,13,5,v>.985?"#5ad1a0":"#ff9a6a"); caja(c,-34,-13,68,8,4,v>.985?"#7fe0b8":"#ffb48e",TIN,2.2); c.restore(); if(v<.5){ c.globalAlpha = 1-v*2; trazo(c,"#fff",4,`M66 -140 q8 -6 4 -16 M78 -128 q12 -4 12 -16`); c.globalAlpha = 1; } } },
  sarten:{ alto:176, voz:260, d:(c,t,v,o)=>{ const k = sua(v); trazo(c,TIN,15,"M0 -124 V-170"); trazo(c,"#4a5170",9,"M0 -124 V-168"); bola(c,0,-164,2.6,"#fff",null); bola(c,0,-86,50,"#6a7292"); bola(c,0,-86,41,A.col("#3a3340","#8f9abb",k),TIN,2.4);
    const s = semilla(7); c.globalAlpha = 1-k; for(let i=0;i<11;i++){ const a = i/11*TAU+s(), r = 24+s()*13; c.fillStyle = i%3?"#8a4f22":"#c97a2e"; c.beginPath(); c.ellipse(Math.cos(a)*r,-86+Math.sin(a)*r,5+s()*6,3+s()*4,a,0,TAU); c.fill(); } c.globalAlpha = k; trazo(c,"#fff",5,"M-28 -100 q4 -16 18 -20"); c.globalAlpha = 1; cara(c,0,-92,1.05,t,o,1);
    caja(c,-72,-50,144,50,12,"#cfd8e8"); caja(c,-78,-56,156,13,6,"#e9eef7"); for(let i=0;i<9;i++) bola(c,-60+i*15,-57-Math.abs(Math.sin(i*2.1))*7+Math.sin(t*2+i)*1.6,8+(i*5%7),"#fff","rgba(80,110,160,.35)",1.6); trazo(c,"rgba(70,90,130,.3)",3,"M-54 -30 H54");
    const e = esponja(v); c.save(); c.translate(e[0],e[1]); c.rotate(Math.sin(v*50)*.2); caja(c,-13,-9,28,18,5,"#ffd36b",TIN,2.4); caja(c,-13,4,28,6,2.5,"#4aa86a",null); c.restore(); if(v>.03&&v<.98) for(let i=0;i<4;i++){ const p = (t*1.1+i/4)%1; bola(c,e[0]+16+i*7,e[1]-p*34,3+i%2*2,"rgba(255,255,255,.75)","rgba(80,110,160,.4)",1.2); } if(v>.985){ const q = .5+.5*Math.sin(t*6); destello(c,30,-118,11*q+4); } } },
  jarra:{ alto:186, voz:760, d:(c,t,v,o)=>{ mesa(c,72); trazo(c,TIN,15,"M46 -58 V-140 Q46 -166 22 -166 Q6 -166 6 -152"); trazo(c,"#b9c6d8",9,"M46 -58 V-140 Q46 -166 22 -166 Q6 -166 6 -153"); caja(c,34,-66,24,10,3,"#b9c6d8",TIN,2.4); const m = v>.01&&v<.985; c.save(); c.translate(46,-158); c.rotate(m?-.5:0); trazo(c,TIN,9,"M0 0 L20 -14"); trazo(c,"#f0508c",5,"M0 0 L20 -14"); bola(c,21,-15,5.5,"#f0508c",TIN,2.2); c.restore();
    const n = mez(-66,-122,v); if(m){ c.fillStyle = "rgba(110,200,245,.85)"; c.fillRect(1+Math.sin(t*20),-152,9,n+152); } trazo(c,TIN,8,"M-34 -120 C-66 -122 -64 -72 -32 -76"); trazo(c,"#d5eefa",4,"M-34 -120 C-66 -122 -64 -72 -32 -76"); c.save(); const p = new Path2D("M-34 -134 L-40 -140 H34 L32 -70 Q31 -58 20 -58 H-20 Q-31 -58 -32 -70Z"); c.fillStyle = "rgba(225,244,253,.8)"; c.fill(p); c.save(); c.clip(p); c.fillStyle = "#7ccdf2"; c.beginPath(); c.moveTo(-50,-50); c.lineTo(-50,n); c.quadraticCurveTo(-20,n+Math.sin(t*5)*4,0,n); c.quadraticCurveTo(20,n-Math.sin(t*5)*4,50,n); c.lineTo(50,-50); c.fill(); if(v>.6){ c.save(); c.translate(-12,n+4+Math.sin(t*2)*2); bola(c,0,0,11,"#ffe066","#d9a92a",2.4); c.restore(); } c.restore(); c.strokeStyle = TIN; c.lineWidth = 3; c.lineJoin = "round"; c.stroke(p); c.restore(); trazo(c,"#fff",4,"M-25 -124 L-24 -84"); cara(c,0,-92,1,t,o); } },
  cafetera:{ alto:184, voz:340, d:(c,t,v,o)=>{ mesa(c,78); const k = sua(cl(v/.35,0,1))*(1-sua(cl((v-.93)/.07,0,1))), lle = cl((v-.3)/.62,0,1);
    c.beginPath(); c.ellipse(46,-60,30,6,0,0,TAU); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.4; c.stroke(); trazo(c,TIN,6,"M66 -84 q16 2 6 18 q-6 4 -12 0"); trazo(c,"#ffd3e2",3,"M66 -84 q16 2 6 18 q-6 4 -12 0"); trazo(c,TIN,2.8,"M24 -92 H68 Q68 -62 54 -62 H38 Q24 -62 24 -92Z","#ffd3e2"); c.beginPath(); c.ellipse(46,-92,22,5,0,0,TAU); c.fillStyle = lle>.05?"#5a3018":"#fff"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.4; c.stroke(); c.fillStyle = "#f0508c"; corazon(c,45,-77,7);
    if(k>.9 && v<.93){ c.strokeStyle = "#5a3018"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(36,-136); c.quadraticCurveTo(46,-130,46,-94); c.stroke(); } if(lle>.9){ const p = (t*.5)%1; c.globalAlpha = 1-p; c.fillStyle = "#ff7fa9"; corazon(c,46+Math.sin(t*3)*4,-108-p*34,9); c.globalAlpha = 1; }
    c.save(); c.translate(-26-k*6,-58-k*34); c.rotate(k*.62); trazo(c,TIN,9,"M-24 -76 H-44 L-38 -26"); trazo(c,"#36254e",5,"M-24 -76 H-44 L-38 -26"); trazo(c,TIN,3,"M-26 0 L-20 -44 H20 L26 0Z","#aab6cc"); trazo(c,TIN,3,"M-20 -46 L-26 -88 H22 L34 -92 L20 -46Z","#cfd8e8"); caja(c,-23,-50,46,8,3,"#8ea0bd",TIN,2.4); trazo(c,TIN,3,"M-28 -88 Q0 -108 26 -88Z","#e4eaf4"); bola(c,-1,-102,5,"#36254e",TIN,2); cara(c,-1,-70,.8,t,o); trazo(c,"#fff",3,"M-17 -36 L-20 -8"); c.restore(); } },
  /* ---- baño ---- */
  vater:{ alto:164, voz:180, d:(c,t,v,o)=>{ const k = sua(v), h = mez(84,7,k); caja(c,-46,-156,92,74,10,"#eef3f9"); caja(c,-50,-162,100,13,5,"#fff"); caja(c,-10,-170,20,9,4,"#b9c6d8",TIN,2); trazo(c,TIN,3,"M-22 -26 H22 L30 0 H-30Z","#dfe7f1"); trazo(c,TIN,3,"M-46 -62 H46 Q44 -22 18 -18 H-18 Q-44 -22 -46 -62Z","#fff"); cara(c,0,-42,1,t,o); c.beginPath(); c.ellipse(0,-64,50,10,0,0,TAU); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); if(k<.9){ c.beginPath(); c.ellipse(0,-64,34,6,0,0,TAU); c.fillStyle = "#7ccdf2"; c.fill(); c.lineWidth = 2; c.stroke(); }
    const y = -66, w = mez(44,51,k); trazo(c,TIN,3,`M${-w*.8} ${y} C${-w*1.15} ${y-h*.7} ${-w*.8} ${y-h} 0 ${y-h} C${w*.8} ${y-h} ${w*1.15} ${y-h*.7} ${w*.8} ${y}Z`,A.col("#ffd3e2","#ffb3cc",k)); if(k<.8){ c.save(); c.translate(0,y-h*.52); c.scale(1,1-k); c.fillStyle = "#f0508c"; corazon(c,0,0,13); c.restore(); } if(v<.3){ c.globalAlpha = 1-v/.3; trazo(c,"#8bbf4a",3.4,`M-62 ${-84+Math.sin(t*3)*3} q-7 -8 0 -16 q7 -8 0 -16 M64 ${-92+Math.sin(t*3+1)*3} q7 -8 0 -16 q-7 -8 0 -16`); c.globalAlpha = 1; } } },
  toalla:{ alto:180, voz:300, d:(c,t,v,o)=>{ const k = sua(v), mo = 1-k; for(const x of [-54,54]){ trazo(c,TIN,10,`M${x} -4 V-162`); trazo(c,"#d69a63",6,`M${x} -4 V-162`); trazo(c,TIN,8,`M${x-14} -3 H${x+14}`); } trazo(c,TIN,10,"M-60 -156 H60"); trazo(c,"#d69a63",6,"M-60 -156 H60"); if(mo>.05){ c.globalAlpha = mo*.7; c.fillStyle = "#8fd6ff"; c.beginPath(); c.ellipse(0,1,60*mo+10,8,0,0,TAU); c.fill(); c.globalAlpha = 1; }
    const y0 = mez(-52,-163,k), y1 = mez(0,-46,k), w = mez(50,40,k), r = (a,i)=>a*mo*Math.sin(i*2.3+t*1.2); trazo(c,TIN,3,`M${-w} ${y0+r(12,1)} Q${-w*.4} ${y0-mo*22+r(8,2)} 0 ${y0+r(9,3)} Q${w*.5} ${y0-mo*16} ${w} ${y0+r(12,4)} Q${w+mo*14} ${(y0+y1)/2} ${w+mo*6} ${y1+k*Math.sin(t*2)*2} Q0 ${y1+k*4} ${-w-mo*6} ${y1-k*Math.sin(t*2)*2} Q${-w-mo*14} ${(y0+y1)/2} ${-w} ${y0+r(12,1)}Z`,"#ff9a6a"); c.save(); c.globalAlpha = .85; trazo(c,"#fff",6,`M${-w+3} ${y1-15} Q0 ${y1-11-mo*8} ${w-3} ${y1-15}`); if(k>.6) trazo(c,"#fff",3,`M${-w+3} ${y1-25} H${w-3}`); c.restore(); cara(c,0,(y0+y1)/2-2,1.05,t,o); if(v<.9) for(let i=0;i<3;i++){ const p = (t*1.2+i/3)%1; gota(c,-26+i*26,y1+p*(-y1)*.9,(1-p)*mo); } } },
  desague:{ alto:178, voz:140, d:(c,t,v,o)=>{ const k = sua(v), h = mez(20,132,k), yb = v>.97?-34:-20; caja(c,-80,-20,160,20,8,"#eef3f9"); c.beginPath(); c.ellipse(0,-20,70,7,0,0,TAU); c.fillStyle = "#cfe3f0"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.ellipse(0,-20,24,4.4,0,0,TAU); c.fillStyle = "#33283f"; c.fill(); c.stroke();
    c.save(); c.beginPath(); c.rect(-120,-260,240,241); c.clip(); const w = mez(24,33,k), tem = v>.03&&v<.97?Math.sin(t*34)*1.6:0; c.translate(tem,0); const yT = yb-h; c.lineCap = "round"; for(let i=0;i<17;i++){ const a = (i-8)/8, o1 = Math.sin(t*2.4+i*1.7)*4; c.strokeStyle = i%3?"#4a3552":"#6d4f78"; c.lineWidth = 7; c.beginPath(); c.moveTo(a*w*.5,yT+6+Math.abs(a)*8); c.bezierCurveTo(a*w*1.7+o1,yT+h*.35,a*w*1.2-o1,yT+h*.7,a*(v>.97?26:15)+o1*.6,yb+(v>.97?10:4)-Math.abs(a)*6); c.stroke(); } trazo(c,TIN,2.6,`M${-w} ${yT+30} Q${-w-2} ${yT-4} -8 ${yT-4} q4 -12 8 -10 q8 -2 8 10 Q${w+2} ${yT-4} ${w} ${yT+30} Q0 ${yT+56} ${-w} ${yT+30}Z`,"#4a3552"); cara(c,0,yT+22,1.08,t,o,1); c.restore(); if(v>.97) for(let i=0;i<2;i++){ const p = (t+i/2)%1; gota(c,-10+i*20,-26+p*10,1-p); } } },
  /* ---- dormitorio ---- */
  funda:{ alto:176, voz:680, d:(c,t,v,o)=>{ const k = sua(v), n = 22, P1 = [], F = []; for(let i=0;i<n;i++){ const u = i/n, a = u*TAU-Math.PI/2, ca = Math.cos(a), sa = Math.sin(a), fx = ca*(sa>0?74+Math.sin(i*2.2+t*2)*9:50), fy = -86+(sa>0?Math.min(1,sa*1.5)*82+Math.sin(i*2.7+t*2.4)*5:sa*76), m = Math.max(Math.abs(ca),Math.abs(sa)), qx = ca/m*70, qy = -72+sa/m*60; P1.push([mez(fx,qx,k),mez(fy,qy,k)]); }
    c.beginPath(); P1.forEach((p,i)=>{ const q = P1[(i+1)%n], x = (p[0]+q[0])/2, y = (p[1]+q[1])/2; i?c.quadraticCurveTo(p[0],p[1],x,y):c.moveTo(x,y); }); { const p = P1[0], q = P1[1]; c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); } c.closePath(); c.strokeStyle = TIN; c.lineWidth = 6; c.stroke(); c.fillStyle = "#fff4f8"; c.fill(); c.save(); c.clip(); for(let i=0;i<7;i++) trazo(c,"#ffc2d6",9,`M${-84+i*28} -190 Q${-84+i*28+(1-k)*Math.sin(i+t)*26} -90 ${-84+i*28} 10`); c.globalAlpha = (1-k)*.5; trazo(c,"#c98aa8",4,"M-40 -8 Q-34 -50 -46 -84 M36 -8 Q28 -54 44 -90 M0 -4 Q6 -30 -4 -52"); c.globalAlpha = k*.6; trazo(c,"#e58fb0",3,"M-70 -72 H70 M0 -134 V-10"); c.restore();
    if(k<.5){ c.globalAlpha = 1-k*2; for(const l of [-1,1]) trazo(c,TIN,3,`M${l*46} -96 q${l*22} ${-14+Math.sin(t*3)*6} ${l*30} 4 q${l*2} 14 ${l*-14} 16`,"#fff4f8"); c.globalAlpha = 1; } cara(c,0,mez(-118,-78,k),1.25,t,o); if(v>.93) for(let i=0;i<4;i++) bola(c,-42+i*28,-16,4,"#7c5cff",TIN,1.6); } },
  maleta:{ alto:170, voz:210, d:(c,t,v,o)=>{ const k = sua(v), al = mez(66,2,k); trazo(c,TIN,9,"M-56 -30 V0 M56 -30 V0"); trazo(c,"#8a5228",6,"M-56 -30 V-1 M56 -30 V-1"); caja(c,-76,-34,152,12,5,"#c98a54"); const y = -80;
    if(al>6){ c.save(); c.translate(0,y); for(const [x,f,h] of [[-46,"#ffd36b",.7],[-16,"#5ad1a0",1],[16,"#8ecbf2",.92],[44,"#ff9ab8",.66]]) trazo(c,TIN,2.4,`M${x-26} 8 Q${x-28} ${-al*h} ${x} ${-al*h-6} Q${x+28} ${-al*h} ${x+26} 8Z`,f); trazo(c,TIN,2.4,`M-8 ${-al-2} q8 -14 22 -8 l8 -8 l8 10 l-12 12z`,"#fff"); c.restore(); }
    const sal = (x,f,re)=>{ if(v>re && v<.985) trazo(c,TIN,2.2,`M${x-9} ${y-2} L${x-13} ${y+20+Math.sin(t*4+x)*3} h16 L${x+9} ${y-2}Z`,f); }; caja(c,-70,-80,140,46,9,"#7c5cff"); trazo(c,"rgba(40,20,90,.35)",3,"M-44 -76 V-38 M44 -76 V-38"); cara(c,0,-60,1,t,o,1);
    c.save(); c.translate(70,y-al*.55); c.rotate((1-k)*.34); caja(c,-140,-24,140,25,9,"#8f74ff"); trazo(c,"rgba(40,20,90,.3)",3,"M-114 -21 V-2 M-26 -21 V-2"); trazo(c,TIN,8,"M-86 -25 q0 -11 16 -11 q16 0 16 11"); trazo(c,"#36254e",4,"M-86 -25 q0 -11 16 -11 q16 0 16 11"); c.restore(); sal(-34,"#ff9ab8",.62); sal(30,"#ffd36b",.74); if(v>.985) for(const x of [-34,34]) caja(c,x-7,-88,14,16,3,"#ffd36b",TIN,2); } },
  hacercama:{ alto:172, voz:250, ancho:1, d:(c,t,v,o)=>{ const k = sua(v), m = 1-k; trazo(c,TIN,3,"M-84 -8 V-122 Q-84 -156 0 -156 Q84 -156 84 -122 V-8Z","#5ab8b4"); trazo(c,"rgba(10,70,70,.3)",3,"M-70 -16 V-118 Q-68 -142 0 -142 Q68 -142 70 -118 V-16"); cara(c,0,-122,1.15,t,o); caja(c,-80,-62,160,54,8,"#f6f2fa"); c.save(); c.translate(-40,-80+m*2); c.rotate(m*-.5); caja(c,-34,-17,68,35,14,"#fff",TIN,2.6); c.restore(); c.save(); c.translate(mez(58,40,k),mez(-60,-80,k)); c.rotate(m*.9); caja(c,-34,-17,68,35,14,"#fff",TIN,2.6); c.restore();
    let d = "M-86 -8"; const N = 9; for(let i=0;i<=N;i++){ const x = -86+i*172/N, y = -62-m*(14+Math.abs(Math.sin(i*2.4))*30)+Math.sin(t*1.6+i)*m*2+(i===0?m*30:0); d += i?` Q${x-9} ${y-m*12} ${x} ${y}`:` L${x} ${y}`; } d += " L88 -6 Q0 4 -86 -8Z"; trazo(c,TIN,3,d,"#ffb84d"); c.save(); c.clip(new Path2D(d)); c.globalAlpha = .55; for(let i=0;i<5;i++) trazo(c,"#fff",6,`M-90 ${-52+i*13-m*10} Q-30 ${-52+i*13-m*Math.sin(i*3)*34} 0 ${-52+i*13} T92 ${-52+i*13}`); c.restore(); if(k>.9){ c.save(); c.translate(0,-72); c.scale(k,k); c.fillStyle = "#f0508c"; corazon(c,0,0,17); c.strokeStyle = TIN; c.lineWidth = 2.4; c.stroke(); c.restore(); } trazo(c,TIN,9,"M-76 -6 v6 M76 -6 v6"); } },
  /* ---- salón ---- */
  cuadro:{ alto:214, voz:470, d:(c,t,v,o)=>{ caja(c,-56,-50,112,46,6,"#d69a63"); trazo(c,"rgba(70,35,15,.4)",3,"M0 -46 V-8"); bola(c,-9,-28,3,"#f4c343",TIN,1.4); bola(c,9,-28,3,"#f4c343",TIN,1.4); trazo(c,TIN,8,"M-46 -4 v4 M46 -4 v4"); caja(c,-34,-64,68,14,4,"#ffd36b",TIN,2.4); caja(c,-13,-61,26,8,4,"#c8f07a",TIN,1.6); bola(c,mez(-8,0,sua(v))+Math.sin(t*3)*(1-v)*2,-57,3,"#fff",TIN,1.2);
    const a = giroC(v); c.save(); c.translate(0,-138); c.rotate(a+(v>.02&&v<.98?Math.sin(t*20)*.008:0)); trazo(c,TIN,2.2,"M-34 -50 L0 -72 L34 -50"); caja(c,-64,-52,128,104,5,"#c98a3a"); caja(c,-56,-44,112,88,3,"#f4d9a0",TIN,2); c.save(); c.beginPath(); c.rect(-52,-40,104,80); c.clip(); c.fillStyle = "#7fb8c8"; c.fillRect(-52,-40,104,80); c.fillStyle = "#a5652f"; c.fillRect(-52,20,104,24); trazo(c,TIN,2.8,"M0 -34 C18 -34 14 -12 26 4 C38 22 20 34 0 34 C-20 34 -38 22 -26 4 C-14 -12 -18 -34 0 -34Z","#c8d85a"); trazo(c,"#6a4a22",4,"M0 -33 q2 -10 8 -12"); trazo(c,TIN,1.8,"M4 -38 q14 -10 20 2 q-12 6 -20 -2z","#4aa86a"); c.restore(); cara(c,0,8,1,t,o); c.restore(); bola(c,0,-211,3.6,"#8ea0bd",TIN,1.8); } },
  telefonillo:{ alto:200, voz:880, d:(c,t,v,o)=>{ caja(c,-54,-52,108,48,6,"#5ab8b4"); trazo(c,"rgba(10,70,70,.4)",3,"M0 -48 V-8 M-54 -30 H54"); trazo(c,TIN,8,"M-44 -4 v4 M44 -4 v4"); trazo(c,TIN,2.4,"M22 -52 l-4 -20 h20 l-4 20z","#e8875c"); trazo(c,TIN,2,"M28 -72 q-16 -8 -12 -24 q12 6 12 24 q0 -20 14 -22 q0 18 -14 22","#57b876");
    const k = sua(v), sue = v<.05?Math.sin(t*44)*1.6*(Math.sin(t*4)>0?1:0):0; c.save(); c.translate(sue,0); caja(c,-44,-198,90,118,14,"#fff"); caja(c,-10,-188,48,42,6,"#2b2f45",TIN,2.4); c.save(); c.beginPath(); rr(c,-7,-185,42,36,4); c.clip(); c.fillStyle = "#a8d8c8"; c.fillRect(-10,-190,50,46); bola(c,14,-166+Math.sin(t*2)*1.5,9,"#e8b48e",TIN,1.8); trazo(c,TIN,1.8,`M3 ${-169+Math.sin(t*2)*1.5} q11 -16 22 0z`,"#e8483f"); caja(c,0,-155+Math.sin(t*2)*1.5,28,14,3,"#c98a54",TIN,1.8); c.restore(); cara(c,14,-126,.86,t,o); bola(c,2,-95,5,v>.97?"#5ad1a0":"#ffd36b",TIN,2); bola(c,20,-95,5,"#ff7a8a",TIN,2);
    const p = auricular(v); c.lineCap = "round"; c.beginPath(); c.moveTo(-28,-86); for(let i=0;i<=26;i++){ const u = i/26, x = mez(-28,p[0],u)+Math.cos(u*TAU*6)*4, y = mez(-86,p[1]+32,u)+Math.sin(u*Math.PI)*22+Math.sin(u*TAU*6)*4; c.lineTo(x,y); } c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); c.save(); c.translate(p[0],p[1]); c.rotate(-k*.5); trazo(c,TIN,3,"M-9 -40 Q-10 -46 0 -46 Q12 -46 12 -34 Q12 -26 5 -24 V20 Q12 22 12 30 Q12 42 0 42 Q-10 42 -9 36Z","#f0508c"); c.restore(); c.restore(); if(v<.05 && Math.sin(t*4)>0) trazo(c,"#ff5f7e",4,"M56 -186 q12 12 0 28 M66 -194 q20 20 0 44"); } },
  estanteria:{ alto:214, voz:190, d:(c,t,v,o)=>{ const a = torcida(v), m = 1-sua(v); c.save(); c.transform(1,0,-a,1,0,0); caja(c,-52,-176,104,172,3,"#8a5a34",TIN,2.4); const L2 = ["#7c5cff","#ffd36b","#f0508c","#5ad1a0","#8ecbf2","#ff9a6a"]; [-10,-62,-114].forEach((y,f)=>{ c.save(); c.translate(0,y); c.rotate(m*(f%2?.15:-.17)); for(let i=0;i<5;i++){ if(f===1&&i>2) continue; const h = 27+(i*7+f*5)%12; c.save(); c.translate(-40+i*14+m*f*3,-3); c.rotate(m*.22+(i===4?.12:0)); caja(c,-5.5,-h,12,h,2,L2[(i+f*2)%6],TIN,1.8); c.restore(); } if(f===1) bola(c,28,-16,12,"#57b876",TIN,2); caja(c,-52,-4,104,9,2,"#e3b27c",TIN,2.4); c.restore(); }); for(const l of [-1,1]) caja(c,l>0?46:-60,-186,14,186,3,"#e3b27c"); caja(c,-64,-206,128,34,6,"#f0c48e"); cara(c,0,-192,.98,t,o); c.restore();
    c.save(); c.translate(70,-6); c.rotate(.5+Math.sin(t*2)*.04); trazo(c,TIN,2,"M-3 -8 h6 v14 l-3 6 l-3 -6z","#b9c6d8"); caja(c,-7,-13,14,6,2.5,"#cfd8e8",TIN,2); c.restore(); if(m>.4) trazo(c,TIN,2,"M-78 0 l3 -9 l8 4z M-88 -2 h8 v-6 h-8z","#e3b27c"); } },
  cargador:{ alto:176, voz:920, d:(c,t,v,o)=>{ const q = sua(cl((v-.42)/.56,0,1)), n = mez(8,112,q), rojo = v<.45; caja(c,-16,-172,32,18,5,"#8ea0bd"); caja(c,-40,-156,80,150,16,"#fff"); c.save(); c.beginPath(); rr(c,-33,-149,66,136,10); c.clip(); c.fillStyle = "#e8e3f4"; c.fillRect(-34,-150,70,140); c.fillStyle = rojo?(Math.sin(t*7)>0?"#ff5f7e":"#ffa0b2"):A.col("#ffd36b","#5ad1a0",q); c.beginPath(); c.moveTo(-40,-10); c.lineTo(-40,-14-n); c.quadraticCurveTo(-16,-14-n+Math.sin(t*4)*4,0,-14-n); c.quadraticCurveTo(16,-14-n-Math.sin(t*4)*4,40,-14-n); c.lineTo(40,-10); c.fill(); c.restore(); cara(c,0,-96,1.15,t,o); trazo(c,TIN,2,"M4 -66 l-14 20 h9 l-3 16 l15 -21 h-9z",q>.1?"#fff":"#cbbfe0"); caja(c,-46,-62,9,22,3,"#4a5170",TIN,2.2); trazo(c,TIN,8,"M-26 -4 v4 M26 -4 v4");
    const p = clavija(v); c.lineCap = "round"; for(const [w,k] of [[8,TIN],[4,"#7c5cff"]]){ c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-104,-2); c.bezierCurveTo(-140,-4,p[0]-60,p[1]+18,p[0]-12,p[1]); c.stroke(); } caja(c,p[0]-16,p[1]-9,24,18,5,"#7c5cff",TIN,2.4); caja(c,p[0]+7,p[1]-5,9,10,1,"#cfd8e8",TIN,1.8); if(v>.42&&v<.98) for(let i=0;i<3;i++){ const u = (t*1.8+i/3)%1; c.globalAlpha = 1-u; destello(c,-46+Math.cos(i*2.1)*u*22,-52+Math.sin(i*2.1)*u*22,6); c.globalAlpha = 1; } } },
  patatas:{ alto:170, voz:800, d:(c,t,v,o)=>{ const k = sua(cl(v/.7,0,1)), y = mez(-146,-120,k), ab = 1-k; if(ab>.1) for(const [x,h,g] of [[-22,14,.3],[2,20,-.4],[24,12,.8]]){ c.save(); c.translate(x,y-h*ab+Math.sin(t*2+x)*1.5); c.rotate(g); trazo(c,TIN,2,"M-14 0 Q-10 -11 2 -10 Q15 -8 14 2 Q8 10 -4 8 Q-14 7 -14 0Z","#f7cf6a"); c.restore(); }
    trazo(c,TIN,3,`M-46 -6 L-50 -20 Q-56 -70 ${mez(-50,-40,k)} ${y} ${ab>.3?`L-34 ${y+9} L-18 ${y} L0 ${y+9} L18 ${y} L34 ${y+9}`:""} L${mez(50,40,k)} ${y} Q56 -70 50 -20 L46 -6 Q0 2 -46 -6Z`,"#e8483f"); c.save(); c.fillStyle = "#ffd36b"; c.beginPath(); c.ellipse(0,-62,40,33,0,0,TAU); c.fill(); c.restore(); cara(c,0,-68,1.15,t,o); trazo(c,"rgba(255,255,255,.6)",5,"M-44 -98 Q-49 -64 -44 -30"); trazo(c,"rgba(90,10,20,.35)",3,"M-46 -14 H46"); if(k>.6) caja(c,-43,y-7,86,15,4,"#c93a36",TIN,2.6);
    for(const [x,z] of [[-74,-3],[66,-2],[82,-4]]) trazo(c,TIN,1.6,`M${x-5} ${z} l5 -5 l6 3 l-3 5z`,"#f7cf6a"); const p = pinza(v); c.save(); c.translate(p[0],p[1]); c.rotate((1-sua(cl((v-.5)/.5,0,1)))*-.7); const ap = v>.97?0:.2; for(const l of [-1,1]){ c.save(); c.rotate(l*ap); trazo(c,TIN,2.6,`M-24 ${l*2} H26 Q32 ${l*3} 30 ${l*10} L-24 ${l*8}Z`,"#7c5cff"); c.restore(); } bola(c,-4,0,4.4,"#cfd8e8",TIN,2); c.restore(); } },
  zapatillas:{ alto:140, voz:520, ancho:1, d:(c,t,v,o)=>{ const k = sua(v); trazo(c,TIN,3,"M-62 -20 V-104 Q-60 -116 -48 -114 Q-34 -104 -14 -110 Q0 -76 34 -62 Q72 -54 76 -20Z","#7c5cff"); trazo(c,TIN,2.4,"M-60 -108 Q-36 -92 -12 -106 L-10 -118 Q-36 -110 -58 -122Z","#c9bcff"); trazo(c,TIN,2.6,"M34 -62 Q72 -54 76 -20 H40 Q30 -40 34 -62Z","#fff"); trazo(c,TIN,2.4,"M-62 -84 L-44 -80 V-22 H-62Z","#ffd36b"); caja(c,-70,-24,152,22,10,"#fff"); trazo(c,"#f0508c",4,"M-60 -12 H72"); cara(c,-14,-54,1.1,t,o,1);
    c.lineCap = "round"; for(let i=0;i<3;i++){ const x = -4+i*14, y = -96+i*12; trazo(c,TIN,6,`M${x-9} ${y+8} L${x+9} ${y-6}`); trazo(c,"#fff",3,`M${x-9} ${y+8} L${x+9} ${y-6}`); } const p = cordon(v), sue = 1-sua(cl(v/.6,0,1)), la = sua(cl((v-.5)/.5,0,1)), linea = d=>{ trazo(c,TIN,6.4,d); trazo(c,"#fff",3.2,d); }; if(la<.05){ linea(`M-10 -106 Q${-34} ${mez(-120,-70,sue)} ${p[0]} ${p[1]}`); linea(`M-6 -106 Q30 ${mez(-134,-84,sue)} ${mez(26,72,sue)} ${mez(-132,-34,sue)+Math.sin(t*2)*2}`); } else { c.save(); c.translate(-8,-112); c.scale(la,la); linea("M0 0 C-34 -30 -42 6 0 0 C34 -30 42 6 0 0 M0 0 Q-10 12 -20 14 M0 0 Q12 10 22 8"); bola(c,0,0,5,"#fff",TIN,2.2); c.restore(); } if(k>.97){ destello(c,58,-74,8+Math.sin(t*6)*3); } } },
  nota:{ alto:206, voz:980, d:(c,t,v,o)=>{ trazo(c,TIN,9,"M-34 -90 L-50 0 M34 -90 L50 0"); trazo(c,"#c98a54",5,"M-34 -90 L-50 -1 M34 -90 L50 -1"); caja(c,-68,-200,136,132,8,"#d69a63"); caja(c,-60,-192,120,116,4,"#f0cf9c",TIN,2.2); caja(c,-54,-80,108,12,4,"#a5652f",TIN,2.4); cara(c,0,-92,.8,t,o);
    c.save(); c.translate(0,-148); c.rotate(-.03+Math.sin(t*1.4)*.008); c.fillStyle = "rgba(80,40,10,.22)"; c.fillRect(-43,-36,90,78); trazo(c,TIN,2.4,"M-45 -40 H45 V26 L31 40 H-45Z","#fff3a0"); trazo(c,TIN,1.8,"M45 26 H31 V40Z","#e8d470"); bola(c,0,-40,5,"#f0508c",TIN,2); const N = Math.round(60*v); if(N>0){ c.strokeStyle = "#e0356f"; c.lineWidth = 5.4; c.lineCap = c.lineJoin = "round"; c.beginPath(); for(let i=0;i<=N;i++){ const [x,y] = latido(i/60); i?c.lineTo(x,y):c.moveTo(x,y); } if(v>.985){ c.fillStyle = "#ffb3cc"; c.fill(); } c.stroke(); } if(v<.02){ c.fillStyle = "#c9a93a"; for(let i=0;i<3;i++) bola(c,-14+i*14,0,2.6,"#c9a93a",null); } if(v<.99){ const [x,y] = latido(v); c.save(); c.translate(x,y); c.rotate(-1.97); trazo(c,TIN,2.2,"M-4 -14 L-3 -80 H3 L4 -14Z","#7c5cff"); trazo(c,TIN,2,"M-5 -18 H5 V-10 H-5Z","#ffd36b"); trazo(c,TIN,1.8,"M0 0 Q-7 -6 -4.6 -11 H4.6 Q7 -6 0 0Z","#e0356f"); c.restore(); } c.restore(); } },
  trofeo:{ alto:204, voz:240, d:(c,t,v,o)=>{ const k = sua(v); caja(c,-44,-62,88,60,5,"#a5652f"); caja(c,-52,-72,104,13,4,"#c98a54"); caja(c,-32,-46,64,24,4,"#ffd36b",TIN,2); c.fillStyle = TIN; c.font = "700 11px 'Plus Jakarta Sans',system-ui"; c.textAlign = "center"; c.fillText("Te lo dije",0,-30); if(k<.7){ c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = .3*(1-k/.7); c.fillStyle = "#ffe9a0"; for(let i=0;i<10;i++){ const a = i/10*TAU+t*.3; c.beginPath(); c.moveTo(0,-130); c.lineTo(Math.cos(a)*96,-130+Math.sin(a)*96); c.lineTo(Math.cos(a+.22)*96,-130+Math.sin(a+.22)*96); c.fill(); } c.restore(); }
    trazo(c,TIN,3,"M-20 -72 L-14 -82 H14 L20 -72Z","#e0a92e"); trazo(c,TIN,3,"M-6 -82 V-98 H6 V-82Z","#f4c343"); for(const l of [-1,1]){ const d = `M${l*32} -154 C${l*66} -160 ${l*58} -112 ${l*24} -114`; trazo(c,TIN,10,d); trazo(c,"#f4c343",5,d); } trazo(c,TIN,3,"M-37 -164 H37 Q38 -98 0 -96 Q-38 -98 -37 -164Z","#f4c343"); trazo(c,"#fff3b0",5,"M-27 -154 Q-26 -124 -16 -112"); c.beginPath(); c.ellipse(0,-164,37,6,0,0,TAU); c.fillStyle = "#c98a1e"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.6; c.stroke();
    const yT = pano(v), yB = mez(yT+16,-74,k), w = mez(40,46,k), on = i=>Math.sin(t*3+i*1.9)*(2+(1-k)*4); if(k<.98) cara(c,0,-136,1.05,t,o); trazo(c,TIN,3,`M${-w} ${yT+(1-k)*8} Q0 ${yT-10} ${w} ${yT+(1-k)*8} L${w+13} ${yB+on(1)} Q${w*.62} ${yB+9+on(2)} ${w*.4} ${yB+on(3)} Q0 ${yB+11} ${-w*.4} ${yB+on(4)} Q${-w*.62} ${yB+9} ${-w-13} ${yB+on(5)}Z`,"#7c5cff"); if(k>.5){ c.globalAlpha = (k-.5)*2; trazo(c,"rgba(30,10,80,.3)",3,`M${-w*.5} ${yT+20} L${-w*.7} ${yB-4} M${w*.5} ${yT+20} L${w*.7} ${yB-4}`); cara(c,0,-130,1.1,t,o,1); c.globalAlpha = 1; } } },
  gramofono:{ alto:214, voz:310, d:(c,t,v,o)=>{ const on = v>.93; caja(c,-52,-66,104,62,6,"#c98a54"); trazo(c,"rgba(70,35,15,.4)",3,"M0 -62 V-8"); trazo(c,TIN,8,"M-42 -4 v4 M42 -4 v4"); caja(c,-46,-98,92,32,5,"#a5652f"); trazo(c,"#ffd36b",2.4,"M-38 -90 H38 V-74 H-38Z"); c.beginPath(); c.ellipse(-8,-101,40,8,0,0,TAU); c.fillStyle = "#2b2436"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.ellipse(-8,-101,13,2.8,0,0,TAU); c.fillStyle = "#f0508c"; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(-8,-101,28,5.4,0,t*(on?5:0),t*(on?5:0)+1.1); c.stroke();
    { const m = manivela(v); trazo(c,TIN,8,`M46 -82 H60 L${m[0]} ${m[1]}`); trazo(c,"#cfd8e8",4,`M46 -82 H60 L${m[0]} ${m[1]}`); bola(c,m[0],m[1],6,"#7c5cff",TIN,2.4); } trazo(c,TIN,13,"M36 -98 Q52 -118 34 -138"); trazo(c,"#e0a92e",8,"M36 -98 Q52 -118 34 -138"); c.save(); c.translate(4,-160); const s = 1+(on?Math.sin(t*9)*.035:0); c.scale(s,s); c.beginPath(); for(let i=0;i<=80;i++){ const a = i/80*TAU, r = 46+Math.cos(a*8)*4; c.lineTo(Math.cos(a)*r,Math.sin(a)*r); } c.closePath(); c.fillStyle = "#f4c343"; c.fill(); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); bola(c,0,0,35,"#e0a92e",null); bola(c,0,0,27,"#c98a1e",null); cara(c,0,-3,1.1,t,o); c.restore(); const p = aguja(v); trazo(c,TIN,8,`M34 -112 L${p[0]} ${p[1]}`); trazo(c,"#cfd8e8",4,`M34 -112 L${p[0]} ${p[1]}`); bola(c,p[0],p[1],6,"#cfd8e8",TIN,2.2);
    if(on) for(let i=0;i<3;i++){ const u = (t*.55+i/3)%1, x = -50-u*34+Math.sin(t*3+i)*6, y = -170-u*40+i*10; c.globalAlpha = Math.sin(u*Math.PI); c.fillStyle = "#7c5cff"; c.beginPath(); c.ellipse(x,y,6,4.6,-.3,0,TAU); c.fill(); trazo(c,"#7c5cff",3,`M${x+5} ${y-1} v-20 q8 2 9 9`); c.globalAlpha = 1; } } },
  camara:{ alto:204, voz:560, d:(c,t,v,o)=>{ for(const x of [-42,0,40]){ trazo(c,TIN,8,`M${x*.18} -112 L${x} 0`); trazo(c,"#c98a54",4.4,`M${x*.18} -112 L${x} -1`); } bola(c,0,-112,9,"#4a5170",TIN,2.6); const f = sua(cl((v-.55)/.4,0,1)); if(f>.01){ c.save(); c.beginPath(); c.rect(-60,-119,120,120); c.clip(); c.translate(0,-119-64*(1-f)); caja(c,-29,0,58,64,3,"#fff",TIN,2.4); caja(c,-23,6,46,42,2,"#ffd3e2",null); c.globalAlpha = f; bola(c,-9,28,10,"#8a5a34",null); bola(c,10,28,10,"#4a2c1e",null); c.fillStyle = "#f0508c"; corazon(c,0,14,6); c.globalAlpha = 1; c.restore(); }
    caja(c,-55,-198,26,10,4,"#ff5f7e",TIN,2.4); caja(c,-56,-188+0,112,70,13,"#5ad1c8"); caja(c,-56,-142,112,13,0,"#fff",TIN,2); caja(c,28,-184,22,13,4,v>.97?"#fff":"#fff3b0",TIN,2.4); const e = mez(27,31,sua(v)); bola(c,4,-150,e+5,"#fff"); bola(c,4,-150,e,"#2b2f45",TIN,2.4); cara(c,4,-153,.95,t,o,1); trazo(c,"rgba(255,255,255,.5)",3,"M-16 -164 q5 -9 14 -11"); caja(c,-50,-122,100,7,2,"#2b2f45",null); if(v>.97){ c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = .5+.3*Math.sin(t*16); destello(c,39,-178,34); c.restore(); }
    if(v>.05&&v<.9){ c.globalAlpha = .9; const r = mez(70,48,sua(v)); trazo(c,"#fff",4,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>`M${a*r} ${-150+b*r*.8-b*14} V${-150+b*r*.8} H${a*r-a*14}`).join(" ")); c.globalAlpha = 1; } } }
};

/* ---------- habitaciones ---------- */
const rep = f=>c=>{ for(const d of [-L,0,L]){ c.save(); c.translate(d,0); f(c); c.restore(); } };
const degr = (c,y0,y1,a,b)=>{ const g = c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; };
const sala = (nom,p1,p2,s1,s2,pared,piso)=>({ nom, hora:"dia", musica:"alegre", interior:1, capas:()=>[
  { p:.75, top:-680, bot:14, d:rep(c=>{ c.fillStyle = degr(c,-680,0,p1,p2); c.fillRect(-2,-680,L+4,690); pared(c); c.fillStyle = "#fff"; c.fillRect(-2,-20,L+4,30); c.fillStyle = "rgba(40,20,60,.12)"; c.fillRect(-2,-22,L+4,3); }) },
  { p:1, top:-90, bot:340, d:rep(c=>{ c.fillStyle = degr(c,0,220,s1,s2); c.fillRect(-4,2,L+8,340); piso(c); }) }] });
const cuadro = (c,x,y,w,h,f)=>{ caja(c,x,y,w,h,3,"#fff","rgba(60,30,70,.25)",3); c.save(); c.beginPath(); c.rect(x+7,y+7,w-14,h-14); c.clip(); f(); c.restore(); };
const tablas = c=>{ c.strokeStyle = "rgba(90,50,25,.25)"; c.lineWidth = 2; for(let y=24;y<330;y+=26){ c.beginPath(); c.moveTo(0,y); c.lineTo(L,y); c.stroke(); } };
const baldosa = (k,w)=>c=>{ c.fillStyle = k; for(let y=0;y<9;y++) for(let x=0;x<L/w;x++) if((x+y)%2) c.fillRect(x*w,2+y*30,w,30); };
const SALAS = {
  cuarto:sala("dormitorio","#cfc3f2","#eee6fb","#d9a878","#a5754c",c=>{ c.fillStyle = "rgba(255,255,255,.35)"; for(let y=0;y<9;y++) for(let x=0;x<23;x++) corazon(c,20+x*40+(y%2)*20,-640+y*68,5); caja(c,40,-330,120,150,10,"#fff",null); c.fillStyle = degr(c,-322,-190,"#8ecbf2","#ffe9d0"); c.fillRect(49,-321,102,132); c.fillStyle = "#fff"; c.fillRect(97,-321,6,132); c.fillStyle = "#ff9ab8"; for(const l of [28,146]){ c.beginPath(); rr(c,l,-342,28,178,8); c.fill(); } c.fillStyle = "#c98a54"; c.fillRect(18,-350,168,9); cuadro(c,318,-330,84,104,()=>{ c.fillStyle = "#ffd36b"; c.fillRect(318,-330,90,110); c.fillStyle = "#f0508c"; corazon(c,360,-276,22); }); },tablas),
  bano:sala("baño","#b9e4e6","#e2f6f5","#f0f4f8","#b9c9d6",c=>{ c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 3; c.beginPath(); for(let y=-240;y<-20;y+=36){ c.moveTo(0,y); c.lineTo(L,y); } for(let x=0;x<L;x+=46){ c.moveTo(x,-240); c.lineTo(x,-20); } c.stroke(); c.fillStyle = "#5ab8b4"; c.fillRect(-2,-250,L+4,11); bola(c,96,-330,52,"#fff",null); bola(c,96,-330,44,"#d5eefa",null); trazo(c,"#fff",7,"M72 -340 l24 -24 M80 -318 l38 -38"); caja(c,44,-150,104,30,12,"#fff","rgba(40,60,90,.3)",3); trazo(c,"#fff",18,"M96 -118 V-20"); trazo(c,"#9fb2c4",7,"M96 -152 v-22 h20 v8"); caja(c,320,-300,78,9,4,"#c98a54",null); caja(c,328,-332,16,32,5,"#f0508c",null); caja(c,350,-324,20,24,5,"#ffd36b",null); caja(c,376,-338,14,38,5,"#7c5cff",null); },baldosa("rgba(110,150,170,.28)",46)),
  cocina:sala("cocina","#ffd9a8","#fff0d8","#f6ead8","#d0b592",c=>{ c.fillStyle = "rgba(255,255,255,.55)"; for(let x=0;x<L;x+=40) for(let y=0;y<3;y++) if((x/40+y)%2) c.fillRect(x,-232+y*40,40,40); caja(c,-10,-112,470,16,4,"#a5652f",null); caja(c,-2,-96,454,80,2,"#e8785c",null); for(let i=0;i<5;i++){ caja(c,8+i*90,-88,80,64,6,"#f08a6c","rgba(90,30,20,.3)",2.4); bola(c,48+i*90,-76,4,"#ffd36b",null); } caja(c,20,-368,176,92,6,"#e8785c",null); for(const x of [28,112]){ caja(c,x,-360,76,76,5,"#f08a6c","rgba(90,30,20,.3)",2.4); bola(c,x+(x<50?66:10),-298,4,"#ffd36b",null); } caja(c,70,-152,54,40,8,"#4a5170",null); trazo(c,"#4a5170",7,"M66 -140 h-12 M128 -140 h12"); caja(c,150,-168,24,56,8,"#8ecbf2",null); trazo(c,"#4a5170",4,"M240 -330 H400"); for(const [x,k] of [[262,"#5ad1a0"],[304,"#ffd36b"],[346,"#ff7a8a"],[386,"#7c5cff"]]){ trazo(c,"#4a5170",3,`M${x} -330 v14`); trazo(c,null,0,`M${x-15} -316 h30 l-4 26 h-22z`,k); } },baldosa("rgba(190,110,80,.24)",52)),
  salon:sala("salón","#ffc9b4","#ffe8d8","#d8a06c","#9c6a44",c=>{ caja(c,44,-340,140,160,12,"#fff",null); c.fillStyle = degr(c,-330,-190,"#8ecbf2","#dff3fb"); c.fillRect(54,-330,120,140); c.fillStyle = "#8fce8a"; c.beginPath(); c.ellipse(90,-186,70,34,0,Math.PI,0); c.fill(); c.fillStyle = "#fff"; c.fillRect(111,-330,6,140); c.fillRect(54,-264,120,6); cuadro(c,300,-344,64,78,()=>{ c.fillStyle = "#7c5cff"; c.fillRect(300,-344,70,80); c.fillStyle = "#ffd36b"; c.beginPath(); c.arc(332,-300,14,0,TAU); c.fill(); }); cuadro(c,376,-318,54,62,()=>{ c.fillStyle = "#5ad1a0"; c.fillRect(376,-318,60,70); c.fillStyle = "#fff"; corazon(c,403,-288,12); }); caja(c,8,-94,34,76,6,"#c98a54",null); for(let i=0;i<5;i++) trazo(c,i%2?"#3f9a5e":"#57b876",9,`M25 -94 q${(i-2)*8} -40 ${(i-2)*17} -58`); },c=>{ tablas(c); c.fillStyle = "#f0508c"; c.beginPath(); c.ellipse(210,46,210,26,0,0,TAU); c.fill(); c.strokeStyle = "#ffd6e4"; c.lineWidth = 4; c.beginPath(); c.ellipse(210,46,192,20,0,0,TAU); c.stroke(); })
};
/* batas del Instituto: Vale con cinturón uva, Achi con cinturón frambuesa */
const BATAS = { nom:"Instituto", Vale:{ top:"#ffffff", top2:"#dcdfec", pant:"#41506e", zap:"#7c5cff", falda:"#ffffff", cinto:"#7c5cff", pajarita:"#7c5cff" }, Achi:{ top:"#ffffff", top2:"#dcdfec", pant:"#54596b", zap:"#f0508c", falda:"#ffffff", cinto:"#f0508c", pajarita:"#f0508c" } };
/* poses propias: andar sin moverse del sitio (el objeto no se va detrás) y quedarse dormida de pie */
const POSES = { paseo:t=>A.POSES.andar(t), carrera:t=>A.POSES.correr(t), dormida:t=>({ t:7, hd:17+Math.sin(t*1.5)*4, sF:4, eF:26, sB:-4, eB:10, kF:8, kB:10, y:2+Math.sin(t*1.5)*1.6 }) };
const ALMOHADA = c=>trazo(c,TIN,4,"M-52 -30 Q0 -44 52 -30 Q62 0 52 30 Q0 44 -52 30 Q-62 0 -52 -30Z","#fff");

/* ---------- alta y baja en el motor ---------- */
const E = { v:0, m:0 };                                   // cómo de hecho está (v) y hacia dónde va (m)
let guardado = null;
function alta(cosa, nom, P){
  baja(); guardado = [];
  const pon = (tabla,k,x)=>{ guardado.push([tabla,k,Object.prototype.hasOwnProperty.call(tabla,k)?tabla[k]:undefined]); tabla[k] = x; }, C = COSAS[cosa];
  for(const k in SALAS) pon(A.LUGARES,k,SALAS[k]); pon(A.TRAJES,"instituto",BATAS); for(const k in POSES) pon(A.POSES,k,POSES[k]); if(window.TUanim) for(const k in TUanim.GESTOS) if(!A.POSES[k]) pon(A.POSES,k,()=>({})); pon(A.OBJ,"almohada",ALMOHADA);
  let tA = null;
  pon(A.BICHOS,cosa,{ nom, voz:C.voz, alto:C.alto, d:(c,t,o)=>{ const p = P(), b = p && p.bichos.find(x=>x.b===cosa), dt = tA===null?0:cl(t-tA,0,.1); tA = t; if(b && window.TUanim && TUanim.cuadro(c,p,b,C,E,o)) return; E.v += cl(E.m-E.v,-dt*2.2,dt*2.2); if(b && b.dir<0) c.scale(-1,1); C.d(c,t,E.v,b?{ ...o, emo:b.emo0||b.emo }:o); } });
}
function baja(){ if(!guardado) return; guardado.reverse().forEach(([t,k,x])=>{ if(x===undefined) delete t[k]; else t[k] = x; }); guardado = null; }

/* dibujo suelto de un objeto (tarjetas, catálogo y diploma) */
const minis = {};
function mini(cosa, v=0, px=220, emo="normal"){ const k = [cosa,v,px,emo].join(); if(minis[k]) return minis[k]; const C = COSAS[cosa]; if(!C) return ""; const cv = lienzo(px,px), c = cv.getContext("2d"), e = px/(C.alto+34)*((["cama","sofa","tele"].includes(cosa)||C.ancho?.8:1)); c.translate(px/2,px-px*.05); c.scale(Math.min(e,px/196),Math.min(e,px/196)); if(cosa!=="lampara"){ c.fillStyle = "rgba(12,8,30,.16)"; c.beginPath(); c.ellipse(0,2,62,6,0,0,TAU); c.fill(); } try{ C.d(c,1.1,cosa==="lampara"&&v?0.001:v,{ ab:0, emo }); }catch(x){} return minis[k] = cv.toDataURL("image/png"); }

/* tira de 16 dibujos para la tarjeta de Inicio: casi lo consigue, y vuelta a empezar */
const tiras = {};
function tira(cosa){ if(tiras[cosa]) return tiras[cosa]; const C = COSAS[cosa], n = 16, px = 224, cv = lienzo(px*n,px), c = cv.getContext("2d"), e = Math.min(px/(C.alto+34)*((["cama","sofa","tele"].includes(cosa)||C.ancho?.8:1)),px/196), V = [.04,.1,.26,.5,.7,.8,.76,.78,.78,.78,.76,.6,.36,.16,.03,.05], Q = [.03,-.03,-.02,0,.02,.06,-.03,.01,0,0,.03,-.02,-.02,.02,.07,-.02];
  for(let i=0;i<n;i++){ c.save(); c.beginPath(); c.rect(i*px,0,px,px); c.clip(); c.translate(i*px+px/2,px*.95); c.scale(e,e); c.fillStyle = "rgba(12,8,30,.16)"; c.beginPath(); c.ellipse(0,2,62,6,0,0,TAU); c.fill(); c.scale(1+Q[i]*.7,1-Q[i]); try{ C.d(c,1.1+i*.1875,cosa==="lampara"?.001:V[i],{ ab:0, emo:i>4&&i<10?"picara":i>12?"dolor":"enfado", mx:i>4&&i<10?.8:0 }); }catch(x){} c.restore(); }
  return tiras[cosa] = cv.toDataURL("image/png"); }

/* ---------- el diploma ---------- */
const DW = 1080, DH = 1500;
const imagen = src=>new Promise(ok=>{ const i = new Image(); i.onload = ()=>ok(i); i.onerror = ()=>ok(null); i.src = src; });
function parrafo(c,txt,x,y,w,al,max=3,estilo){ let tam = estilo.t; const parte = ()=>{ c.font = estilo.f(tam); const out = []; let l = ""; for(const p of txt.split(" ")){ const n = l?l+" "+p:p; if(c.measureText(n).width>w && l){ out.push(l); l = p; } else l = n; } out.push(l); return out; }; let l = parte(); while((l.length>max || l.some(z=>c.measureText(z).width>w)) && tam>26){ tam -= 4; l = parte(); } l.forEach((z,i)=>c.fillText(z,x,y+i*tam*al)); return y+(l.length-1)*tam*al; }
async function diploma({ q, otra, t, nota, f, num }){
  try{ await Promise.all(["400 90px 'Instrument Serif'","italic 400 90px 'Instrument Serif'","700 40px 'Caveat'","600 40px 'Fredoka'","700 30px 'Plus Jakarta Sans'"].map(x=>document.fonts.load(x,"Vachi áé"))); }catch(e){}
  const cv = lienzo(DW,DH), c = cv.getContext("2d"), S1 = "'Instrument Serif',Georgia,serif", J = "'Plus Jakarta Sans',system-ui,sans-serif", TA = "#1e1528", UV = "#5b3fd0", FR = "#d63b76", NO = window.TUTO.NOTAS[nota];
  c.fillStyle = "#f7f3ff"; c.fillRect(0,0,DW,DH);
  /* guilloché: dos ondas que se cruzan, como en los títulos de verdad */
  const onda = (d,am,k,al,fase)=>{ c.strokeStyle = k; c.globalAlpha = al; c.lineWidth = 1.6; c.beginPath(); const per = 2*(DW+DH-4*d); for(let s=0;s<=per;s+=5){ const a = Math.sin(s/per*TAU*66+fase)*am; let x,y,w = DW-2*d,h = DH-2*d,r = s; if(r<w){ x = d+r; y = d+a; } else if((r-=w)<h){ x = DW-d-a; y = d+r; } else if((r-=h)<w){ x = DW-d-r; y = DH-d-a; } else { r -= w; x = d+a; y = DH-d-r; } s?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); c.globalAlpha = 1; };
  for(let i=0;i<9;i++){ onda(56,20,i%2?FR:UV,.55,i*TAU/9); } for(const [x,y] of [[56,56],[DW-56,56],[56,DH-56],[DW-56,DH-56]]){ c.fillStyle = "#f7f3ff"; c.fillRect(x-30,y-30,60,60); c.strokeStyle = TA; c.lineWidth = 2; c.strokeRect(x-26,y-26,52,52); c.fillStyle = FR; corazon(c,x,y-2,15); } c.strokeStyle = TA; c.lineWidth = 3; c.strokeRect(26,26,DW-52,DH-52); c.lineWidth = 2; c.strokeRect(88,88,DW-176,DH-176);
  c.globalAlpha = .05; c.fillStyle = UV; c.textAlign = "center"; corazon(c,DW/2,640,330); c.globalAlpha = 1;
  c.fillStyle = TA; c.font = `700 25px ${J}`; c.fillText("INSTITUTO VACHI DE COSAS QUE YA SABÍAIS",DW/2,166); c.font = `italic 400 34px ${S1}`; c.fillStyle = "#5d4f6c"; c.fillText("Centro sin reconocer por ningún ministerio",DW/2,212);
  c.fillStyle = TA; c.font = `400 128px ${S1}`; c.fillText("Diploma",DW/2,342);
  /* retrato con bata a un lado, el objeto al otro */
  const cab = await imagen("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-96 -104 192 200" width="576" height="600">${window.modeloSVG(q,"feliz")}</svg>`));
  c.save(); c.beginPath(); c.arc(DW/2,532,142,0,TAU); c.fillStyle = q==="Vale"?"#d9ceff":"#ffd3e2"; c.fill(); c.save(); c.clip(); if(cab) c.drawImage(cab,DW/2-148,398,296,308); c.restore(); c.strokeStyle = TA; c.lineWidth = 5; c.stroke(); c.restore();
  /* birrete */
  c.save(); c.translate(DW/2,410); c.rotate(-.06); trazo(c,TA,4,"M-62 8 Q0 40 62 8 V44 Q0 70 -62 44Z","#2d2140"); trazo(c,TA,4,"M0 -44 L128 0 L0 44 L-128 0Z","#3b2c55"); trazo(c,"#ffd36b",6,"M0 0 Q70 6 92 22 V74"); trazo(c,"#ffd36b",14,"M92 78 V98"); c.restore();
  const m = await imagen(mini(t.x,1,300,"feliz")); if(m) c.drawImage(m,744,470,196,196); const m2 = await imagen(mini(t.x,0,300,"triste")); if(m2) c.drawImage(m2,140,470,196,196);
  c.font = `600 21px ${J}`; c.fillStyle = "#5d4f6c"; c.fillText("Antes",238,700); c.fillText("Después",842,700);
  c.font = `400 37px ${S1}`; c.fillStyle = "#5d4f6c"; c.fillText("El tribunal, tras deliberar en el sofá, otorga a",DW/2,756); c.fillStyle = FR; c.font = `600 104px 'Fredoka',system-ui`; c.fillText(q,DW/2,862); c.fillStyle = "#5d4f6c"; c.font = `400 37px ${S1}`; c.fillText("el título de",DW/2,914);
  c.fillStyle = TA; let y = parrafo(c,t.dip,DW/2,984,810,1.04,2,{ t:66, f:z=>`400 ${z}px ${S1}` });
  c.fillStyle = UV; c.font = `600 40px 'Fredoka',system-ui`; c.fillText(NO.n,DW/2,y+68); c.fillStyle = "#5d4f6c"; c.font = `italic 400 32px ${S1}`; c.fillText(NO.t,DW/2,y+108);
  /* firmas y sello */
  const firma = (x,n,cargo)=>{ c.fillStyle = "#2a3f9a"; c.font = `700 56px 'Caveat',cursive`; c.save(); c.translate(x,1310); c.rotate(-.05); c.fillText(n,0,0); c.restore(); c.strokeStyle = TA; c.lineWidth = 2; c.beginPath(); c.moveTo(x-125,1326); c.lineTo(x+125,1326); c.stroke(); c.fillStyle = "#5d4f6c"; c.font = `600 21px ${J}`; c.fillText(cargo,x,1356); };
  firma(248,otra,"La rectora"); firma(832,t.nom,"Secretaría del centro"); c.font = `600 20px ${J}`; c.fillText(`${new Date(f+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"})} · Registro n.º ${num}`,DW/2,DH-103);
  cv.sello = c2=>{ c2.save(); c2.translate(DW/2,1292); c2.rotate(-.2); c2.globalAlpha = .88; c2.strokeStyle = c2.fillStyle = FR; c2.lineWidth = 6; c2.beginPath(); c2.arc(0,0,80,0,TAU); c2.stroke(); c2.lineWidth = 2.5; c2.beginPath(); c2.arc(0,0,56,0,TAU); c2.stroke(); c2.font = `700 14px ${J}`; c2.textAlign = "center"; const s = "YA LO SABÍA · YA LO SABÍA · YA LO SABÍA · "; for(let i=0;i<s.length;i++){ c2.save(); c2.rotate(i/s.length*TAU); c2.fillText(s[i],0,-63); c2.restore(); } corazon(c2,0,-8,34); c2.fillStyle = "#f7f3ff"; c2.font = `600 21px 'Fredoka',system-ui`; c2.fillText("APTA",0,1); c2.restore(); };
  return cv;
}
window.TUarte = { COSAS, SALAS, E, alta, baja, mini, tira, diploma, cara };
})();

/* =====================================================================
   La animación de los tutoriales (segunda parte de este archivo)
   (Achi, 26 dic: "¿puedes hacer la animación mejor?")
   El motor de la aventura sigue
   poniendo la sala, los subtítulos y la música; mientras hay un tutorial
   abierto, aquí se mueven y se dibujan las mascotas, el objeto y la cámara:
   · Cada articulación es un muelle: cogen impulso, se pasan un poco y vuelven.
   · Los pies pisan de verdad (el paso mide lo que avanza el cuerpo) y las
     rodillas y los codos se calculan desde el pie y la mano.
   · La alumna agarra el objeto de verdad: ASA dice dónde se coge según lo
     hecho que esté (v), y el cuerpo va detrás de la mano.
   · Las caras pasan de una emoción a otra sin saltos; el pelo y la bata
     llegan tarde.
   · El objeto se aplasta, se estira, mira a quien le habla y se queja.
   Un gesto nuevo es una función más en GESTOS, y se puede usar por su nombre
   en los guiones: A (gesto, emoción): texto
   ===================================================================== */
(function(){
"use strict";
const A = window.AV_; if(!A) return;
const { TAU, cl, mez, sua, rr, corazon, CARA, OBJ, Son, W } = A, TIN = "#1e1428", SOM = "rgba(30,20,40,.42)";
const rad = g=>g*Math.PI/180, sen = (t,v=1,f=0)=>Math.sin(t*v+f), azar = (a,b)=>a+Math.random()*(b-a), P2 = d=>new Path2D(d);

/* ---------- muelle: f = rapidez (veces por segundo), z = freno (1 llega sin pasarse, .4 rebota) ---------- */
class Muelle { constructor(x=0,f=4,z=.7){ this.x = x; this.v = 0; this.f = f; this.z = z; }
  va(m,dt){ const w = this.f*TAU; this.v += (w*w*(m-this.x)-2*this.z*w*this.v)*dt; this.x += this.v*dt; return this.x; } }

/* ---------- dónde se agarra cada objeto ----------
   lado: por dónde se acerca la alumna (-1 izquierda, 1 derecha) · w: medio ancho
   a(v): la mano · b(v): la otra mano, si hace falta · ono: lo que suena al acabar */
const { esponja, giroC, auricular, torcida, clavija, pinza, cordon, latido, pano, aguja, manivela } = window.TUmov;
const ASA = {
  armario:{ lado:1, w:72, ono:"¡clic!", a:v=>[62-55*(1-(1-v)*.92),-88], b:v=>[62-55*(1-(1-v)*.92),-62] },
  nevera:{ lado:1, w:62, ono:"¡plof!", a:v=>[58-104*(1-(1-v)*.84),-92], b:v=>[58-104*(1-(1-v)*.84),-64] },
  puerta:{ lado:-1, w:62, ono:"¡ñiiic!", a:v=>[50-88*(1-sua(v)*.8),-96] },
  rollo:{ lado:-1, w:54, ono:"¡cloc!", a:v=>[-28-14*sua(v),-160+mez(15,42,sua(v))] , b:v=>[-20,-146+2*mez(15,42,sua(v))-16] },
  dentifrico:{ lado:1, w:58, ono:"¡cric!", a:v=>[mez(78,4,sua(cl(v*1.3,0,1))),mez(-14,-146,sua(cl(v*1.5,0,1)))] },
  basura:{ lado:-1, w:54, ono:"¡hop!", a:v=>[-16,-124-sua(v)*34], b:v=>[-30,-104-sua(v)*34] },
  lavavajillas:{ lado:-1, w:74, ono:"¡clinc!", a:v=>{ if(v<.78){ const k = sua(cl((v-.35)/.4,0,1)); return [mez(-44,14,k)-10,mez(-160,-52,k)-Math.sin(k*Math.PI)*40]; } const ab = 1-sua(cl((v-.8)/.2,0,1)); return [-40,-14-100*(1-ab*.86)]; } },
  campana:{ lado:-1, w:68, ono:"¡tachán!", a:v=>{ const k = sua(v); return [k*40-50*Math.cos(k*.55),-68-k*66-50*Math.sin(k*.55)]; } },
  lampara:{ lado:1, w:56, ono:"clic", a:v=>[24,-80+v*6] },
  planta:{ lado:-1, w:58, ono:"glu, glu", lejos:1, a:v=>[-66,-142+sen(v,20)*3] },
  sofa:{ lado:-1, w:96, ono:"¡ajá!", a:v=>{ const k = sua(v)*.62; return [70-72*Math.cos(k),-22-72*Math.sin(k)]; }, b:v=>[-30,-52] },
  tele:{ lado:-1, w:84, ono:"¡bip!", lejos:1, a:()=>[-112,-108] },
  movil:{ lado:-1, w:54, ono:"¡fiu!", a:v=>[-32+14*sua(v),-30-Math.abs(sen(v,60))*9] },
  despertador:{ lado:-1, w:62, ono:"¡pum!", a:v=>[-10,mez(-172,-138,sua(cl(v*1.4,0,1)))] },
  sabana:{ lado:-1, w:92, ono:"¡flop!", a:v=>[-mez(88,40,sua(v)),mez(-124,-66,sua(v))], b:v=>[-mez(80,36,sua(v)),mez(-60,-28,sua(v))] },
  calcetines:{ lado:-1, w:70, ono:"¡mua!", a:v=>[-mez(38,20,sua(v))-22,-84], b:v=>[-mez(38,20,sua(v))-20,-56] },
  cama:{ lado:-1, w:86, ono:"fuuu", a:v=>[mez(-6,-80,sua(v)),-64], b:v=>[mez(-6,-80,sua(v)),-40] },
  abrazometro:{ lado:-1, w:48, ono:"¡oooh!", a:v=>[-24,-110], b:v=>[-24,-70] },
  tarro:{ lado:-1, w:58, ono:"¡pop!", a:v=>{ const s = sua(cl((v-.72)/.28,0,1)); return [-32+s*10+Math.sin(v*30)*2,-145-s*11]; }, cuerpo:-34, b:()=>[-38,-92] },
  compra:{ lado:-1, w:74, ono:"¡aúpa!", a:v=>[-19,-98-sua(v)*32], cuerpo:-26, b:v=>[-52,-84-sua(cl((v-.5)/.5,0,1))*27] },
  tuper:{ lado:-1, w:62, ono:"¡clac!", a:v=>{ const k = sua(v), a = (1-k)*-.42; return [(1-k)*12-54*Math.cos(a),mez(-146,-101,k)-54*Math.sin(a)-4]; } },
  sarten:{ lado:-1, w:78, ono:"¡ñic, ñic!", a:v=>{ const e = esponja(v); return [e[0]-12,e[1]]; }, cuerpo:-34 },
  jarra:{ lado:1, w:66, ono:"¡glup!", a:v=>v>.01&&v<.985?[57,-181]:[67,-173] },
  cafetera:{ lado:-1, w:76, ono:"mmm…", a:v=>{ const k = sua(cl(v/.35,0,1))*(1-sua(cl((v-.93)/.07,0,1))), g = k*.62, x = -42, y = -52; return [-26-k*6+x*Math.cos(g)-y*Math.sin(g),-58-k*34+x*Math.sin(g)+y*Math.cos(g)]; } },
  vater:{ lado:-1, w:54, ono:"plac", a:v=>[mez(-30,-44,sua(v)),-68-mez(76,2,sua(v))] },
  toalla:{ lado:-1, w:64, ono:"¡flap!", a:v=>[-mez(50,40,sua(v)),mez(-48,-156,sua(v))], b:v=>[-mez(52,40,sua(v)),mez(-24,-112,sua(v))] },
  desague:{ lado:-1, w:80, ono:"¡chuop!", a:v=>[-20,(v>.97?-34:-20)-mez(20,132,sua(v))+10], b:v=>[-28,(v>.97?-34:-20)-mez(20,132,sua(v))+30] },
  funda:{ lado:-1, w:82, ono:"¡flof!", a:v=>[mez(-58,-66,sua(v)),mez(-112,-124,sua(v))], b:v=>[mez(-68,-68,sua(v)),mez(-52,-70,sua(v))] },
  maleta:{ lado:-1, w:78, ono:"¡clac, clac!", a:v=>{ const k = sua(v), g = (1-k)*.34, x = -112, y = -25; return [70+x*Math.cos(g)-y*Math.sin(g),-80-mez(66,2,k)*.55+x*Math.sin(g)+y*Math.cos(g)]; }, b:v=>{ const k = sua(v), g = (1-k)*.34, x = -128, y = -18; return [70+x*Math.cos(g)-y*Math.sin(g),-80-mez(66,2,k)*.55+x*Math.sin(g)+y*Math.cos(g)]; } },
  hacercama:{ lado:-1, w:90, ono:"¡fssss!", a:v=>[-80,-62-(1-sua(v))*4], b:v=>[-84,-40] },
  cuadro:{ lado:-1, w:66, ono:"¡recto!", a:v=>{ const g = giroC(v); return [-62*Math.cos(g)-30*Math.sin(g),-138-62*Math.sin(g)+30*Math.cos(g)]; } },
  telefonillo:{ lado:-1, w:58, ono:"¿diga?", a:v=>{ const p = auricular(v); return [p[0]-4,p[1]]; }, cuerpo:-52 },
  estanteria:{ lado:1, w:74, ono:"¡crac!", a:v=>[60+torcida(v)*106,-106], b:v=>[60+torcida(v)*78,-78] },
  cargador:{ lado:-1, w:62, ono:"¡bzzz!", a:v=>{ const p = clavija(v); return [p[0]-12,p[1]]; } },
  patatas:{ lado:-1, w:62, ono:"¡clac!", a:v=>{ const p = pinza(v); return [p[0]-20,p[1]]; } },
  zapatillas:{ lado:-1, w:78, ono:"¡zas!", a:v=>{ const p = cordon(v); return v>.6?[mez(-34,-30,cl((v-.6)*2.5,0,1)),mez(-128,-116,cl((v-.6)*2.5,0,1))]:p; } },
  nota:{ lado:-1, w:72, ono:"¡ris, ras!", a:v=>{ const p = latido(v); return [p[0]-62,-148+p[1]+26]; }, cuerpo:-66 },
  trofeo:{ lado:-1, w:62, ono:"chitón", a:v=>[-mez(40,46,sua(v)),pano(v)+(1-sua(v))*8] },
  gramofono:{ lado:1, w:58, ono:"¡tachín!", a:v=>{ const p = manivela(v); return [p[0]+4,p[1]]; }, cuerpo:68 },
  camara:{ lado:-1, w:62, ono:"¡flash!", a:v=>[-48,-199+sua(v)*5] }
};

/* ---------- gestos: g = segundos desde que empezó, t = reloj, b = fuerza de la voz (0 a 1) ----------
   Ángulos en grados: 0 cuelga, + hacia delante. s hombro, e codo, F delante, B detrás.
   t tronco · hd cabeza · hy bajar la cadera · hx echar el cuerpo · st pies separados · es subir hombros
   mF/mB mano: rel (suelta), pal (palma), pun (dedo), puño, pla (plana) */
const BASE = { t:1, hd:0, hx:0, hy:0, sF:9, eF:16, sB:-9, eB:14, st:9, es:0, gy:0, pie:0, mF:"rel", mB:"rel", aire:0 };
const salto = (g,cada)=>{ const k = (g%cada)/cada; return k<.16?-1:k<.78?Math.sin((k-.16)/.62*Math.PI):k<.9?-.7:0; };   // -1 se agacha, + vuela
const GESTOS = {
  quieta:(g,t)=>({ hx:sen(t,.8)*2.6, t:1+sen(t,.8)*1.4, hd:sen(t,.63,1)*2.4, sF:9+sen(t,1.7)*2.5, sB:-9-sen(t,1.7)*2.5 }),
  atras:(g,t)=>({ hx:sen(t,.7)*2, t:-2, hd:sen(t,.9)*2, sF:-20, eF:-6, sB:-34, eB:26, mF:"puño" }),                      // manos a la espalda
  ofrecer:(g,t,b)=>({ sF:38+b*14+sen(t,3)*3, eF:58-b*18, sB:-14-b*6, eB:22, mF:"pal", t:4, hd:sen(t,4)*2.5 }),
  explicar:(g,t,b)=>({ sF:34+sen(t,4.3)*10, eF:66+b*14, sB:22+sen(t,4.3,2)*10, eB:64+b*14, mF:"pal", mB:"pal", t:4, hd:sen(t,3.1)*3 }),
  pecho:(g,t,b)=>({ sF:26, eF:112+b*8, sB:-12, eB:18, mF:"pla", t:-1-b*2, hd:4+sen(t,2.6)*2.5 }),
  dedo:(g,t,b)=>({ sF:52, eF:104+sen(t,9)*(6+b*9), sB:-34, eB:92, mF:"pun", mB:"puño", t:5, hd:-2+b*3 }),
  negar:(g,t)=>({ sF:56, eF:96+sen(t,12)*20, sB:-34, eB:92, mF:"pun", mB:"puño", t:3, hd:sen(t,8)*5 }),
  encoger:(g,t,b)=>({ es:6+b*2, sF:28, eF:84, sB:-36, eB:-46, mF:"pal", mB:"pal", hd:9+sen(t,2)*2, t:-2, hy:1 }),
  cadera:(g,t,b)=>({ sF:-34, eF:92, sB:-46, eB:100, mF:"puño", mB:"puño", hx:-3, t:-3, hd:-4+b*5+sen(t,2)*2, st:12 }),
  puno:(g,t,b)=>({ sF:50+Math.exp(-g*3)*26, eF:110-Math.exp(-g*3)*40, sB:-20, eB:60, mF:"puño", mB:"puño", t:6, hd:-3+b*3, st:13 }),
  contar:(g,t)=>{ const k = Math.min(1,(g%.62)/.62); return { sF:44, eF:92+Math.sin(k*Math.PI)*24, sB:34, eB:84, mF:"pun", mB:"pal", hd:10+Math.sin(k*Math.PI)*5, t:5 }; },
  senalar:(g,t,b)=>({ sF:84+sen(t,3)*2+b*4, eF:2, sB:-30, eB:70, mF:"pun", mB:"puño", t:7, hx:4, st:13, hd:-2 }),
  mirar:(g,t)=>({ t:24+sen(t,1.3)*3, hd:4+sen(t,1.9)*4, hy:5, hx:6, sF:-22, eF:-8, sB:-34, eB:20, mF:"puño", st:12 }),     // se inclina a examinar
  pensar:(g,t)=>({ sF:44, eF:128+sen(t,7)*3*(sen(t,.9)>0?1:0), sB:30, eB:74, mF:"puño", mB:"pla", hd:8+sen(t,1.1)*4, t:-1, hx:-2 }),
  enfado:(g,t)=>({ sF:27, eF:-108, sB:4, eB:86, mF:"puño", mB:"puño", t:-3, hd:-3+(g<1.1?sen(g,13)*5*(1-g/1.1):0), es:2, st:11, pie:Math.max(0,sen(t,13))*7 }),
  mano_cara:(g,t)=>({ sF:58, eF:108, mF:"pla", sB:-8, eB:14, hd:17+sen(t,7)*2.5*Math.max(0,1-g), t:7, hy:2 }),
  susto:(g,t)=>({ sF:66+sen(t,21)*3, eF:46, sB:-60-sen(t,21)*3, eB:-30, mF:"pal", mB:"pal", t:-10+Math.min(7,g*9), hd:-7, st:14, es:4 }),
  tapa_boca:(g,t)=>({ sF:44, eF:122, sB:36, eB:126, mF:"pla", mB:"pla", t:-4, hd:sen(t,17)*1.6, hy:3, es:4 }),
  celebrar:(g,t)=>{ const k = salto(g,.78); return { sF:126+sen(t,13)*12, eF:18, sB:-126-sen(t,13,1)*12, eB:-18, mF:"puño", mB:"puño", hy:k<0?-k*15:0, aire:Math.max(0,k)*34, hd:sen(t,8)*7, st:k>0?15:10, t:0 }; },
  saltar:(g,t)=>{ const k = salto(g,.92); return { sF:k>0?112:-24, eF:20, sB:k>0?-104:-34, eB:-10, mF:"pal", mB:"pal", hy:k<0?-k*20:0, aire:Math.max(0,k)*48, st:11, hd:-4 }; },
  aplaudir:(g,t)=>{ const k = Math.abs(sen(t,10)); return { sF:52-k*4, eF:60+k*8, sB:44+k*20, eB:70-k*12, mF:"pla", mB:"pla", hd:sen(t,5)*4, hy:k*1.5 }; },
  reir:(g,t)=>({ sF:32, eF:92, sB:-16+sen(t,15)*3, eB:22, mF:"pla", t:-9+sen(t,15)*3, hd:-10+sen(t,15)*4, hy:2+Math.abs(sen(t,15))*3.5, es:Math.abs(sen(t,15))*4 }),
  reir2:(g,t)=>({ sF:62+Math.max(0,sen(t,9))*26, eF:20, sB:30, eB:84, mF:"pal", mB:"pla", t:26+sen(t,15)*3, hd:6+sen(t,15)*4, hy:10, st:13 }),   // se dobla y se da en la rodilla
  llorar:(g,t)=>({ sF:44, eF:130, sB:38, eB:134, mF:"puño", mB:"puño", t:9, hd:12+sen(t,11)*2, hy:4+Math.abs(sen(t,5.5))*3.5, es:3+Math.abs(sen(t,5.5))*3 }),
  hombros:(g,t)=>({ sF:7+sen(t,1.4)*3, eF:6, sB:2-sen(t,1.4)*3, eB:4, t:11, hd:16+sen(t,1.4)*2, hy:4, es:-3 }),                // se desinfla
  miedo:(g,t)=>({ sF:44+sen(t,40)*2, eF:124, sB:38-sen(t,37)*2, eB:128, mF:"puño", mB:"puño", t:-6, hd:sen(t,39)*1.8, hy:8+sen(t,43)*.9, es:6, st:5 }),
  asco:(g,t)=>({ sF:70, eF:34, sB:-20, eB:60, mF:"pla", t:-13, hd:-6+sen(t,9)*2, hx:-6, st:13 }),
  amor:(g,t)=>({ sF:40, eF:122, sB:34, eB:126, mF:"pla", mB:"pla", hx:sen(t,2.4)*5, t:sen(t,2.4)*5, hd:8+sen(t,2.4)*6, st:7 }),
  susurro:(g,t)=>({ sF:54, eF:104, mF:"pla", sB:-14, eB:16, t:13, hd:-4+sen(t,3)*2, hx:7 }),
  saludar:(g,t)=>({ sF:112+sen(t,12)*16, eF:38, sB:-10, eB:14, mF:"pal", hd:5, t:-1 }),
  dolor:(g,t)=>({ sF:20, eF:96, sB:24, eB:96, mF:"puño", mB:"puño", t:15, hd:9+sen(t,25)*1.5, hy:6 }),
  dormida:(g,t)=>{ const k = (g%4.4)/4.4, cab = k<.8?sua(k/.8)*25:25*(1-sua((k-.8)/.05)); return { sF:20, eF:60, sB:14, eB:62, t:4+cab*.42, hd:cab, hx:sen(t,1.1)*4, hy:2+cab*.14 }; },   // cabecea y se despierta de golpe
  agachada:(g,t)=>({ hy:26, t:30, hd:-8+sen(t,2.6)*5, sF:44+sen(t,6)*13, eF:12, sB:34-sen(t,6)*11, eB:20, mF:"pal", mB:"pal", st:14 }),
  empujar:(g,t)=>({ t:15, hx:0, sF:80, eF:12, sB:76, eB:14, mF:"pla", mB:"pla", hy:7, st:19, hd:-6 }),
  tirar:(g,t)=>({ t:-19+sen(t,6)*6, hx:-7+sen(t,6)*3, sF:72, eF:22+sen(t,6)*16, sB:66, eB:26+sen(t,6)*16, mF:"puño", mB:"puño", hy:8, st:17, hd:4 }),
  tocar:(g,t)=>({ sF:66+Math.max(0,sen(g,8))*16, eF:40-Math.max(0,sen(g,8))*32, sB:-20, eB:40, mF:"pun", t:9, hd:4, hy:3 }),
  abrazar:(g,t)=>({ sF:78, eF:20, sB:64, eB:26, mF:"pla", mB:"pla", t:6+sen(t,1.7)*2, hd:9+sen(t,1.7)*2.5, hx:sen(t,1.7)*2 }),
  bostezo:(g,t)=>{ const k = Math.sin(cl(g/1.7,0,1)*Math.PI); return { sF:30+k*84, eF:122-k*34, sB:-20-k*80, eB:20, mF:"puño", mB:"puño", t:-2-k*7, hd:-2-k*9 }; }
};
const ALIAS = { besar:"abrazar", sentada:"agachada", caer:"susto", correr:"quieta", carrera:"quieta", andar:"quieta", paseo:"quieta", llevar:"ofrecer", bailar:"celebrar" };
/* gestos que piden soltar el puntero de la profesora */
const CON_PUNTERO = new Set(["quieta","ofrecer","dedo","negar","senalar","cadera","encoger","contar","tocar"]);

/* ---------- caras ----------
   ab ojo abierto · ar ojo en arco de risa · pu pupila · cy ceja · ci ceja inclinada · ca una ceja más alta
   w ancho de boca · cu curva (+ sonríe) · bo abierta · to torcida · ru colorete · co corazones · la lágrima · te dientes */
const EMO = {
  normal:{}, feliz:{ ar:1, cy:-3, w:15, cu:1.1, bo:.55, ru:.4 }, risa:{ ar:1, cy:-5, w:17, cu:1.2, bo:1.1, ru:.6 }, decidida:{ ab:.92, cy:2, ci:7, w:12, cu:.75, ca:-2 },
  enfado:{ ab:.72, cy:5, ci:11, w:10, cu:-.75 }, triste:{ ab:.8, cy:-2, ci:-11, w:10, cu:-1, la:1, gy:.7 }, sorpresa:{ ab:1.32, pu:.72, cy:-10, w:7, cu:0, bo:.95 },
  miedo:{ ab:1.28, pu:.62, cy:-7, ci:-10, w:13, cu:-.3, bo:.22, te:1 }, pensar:{ ab:.82, cy:-3, ci:3, ca:-6, w:8, cu:-.1, to:4, gy:-1 }, picara:{ ab:.62, cy:-1, ci:4, ca:-7, w:11, cu:.8, to:5 },
  amor:{ co:1, cy:-4, w:14, cu:1.1, bo:.45, ru:1 }, dolor:{ ab:.14, cy:4, ci:-8, w:12, cu:-.4, bo:.2, te:1 }, asco:{ ab:.5, cy:3, ci:6, ca:-3, w:11, cu:-.8, to:-4 }, sueno:{ ab:.04, cy:-1, ci:-3, w:6, cu:.1, bo:.2 }
};
const CARA0 = { ab:1, ar:0, pu:1, cy:0, ci:0, ca:0, w:11, cu:.65, bo:0, to:0, ru:0, co:0, la:0, te:0, gy:0 };

/* qué gesto hace quien habla si el guion no lo dice */
const POR_EMO = { feliz:["pecho","explicar","ofrecer"], risa:["reir2","reir"], decidida:["puno","cadera","dedo"], enfado:["dedo","cadera","negar"], triste:["hombros","encoger"], sorpresa:["susto","tapa_boca"], miedo:["miedo"], pensar:["pensar","contar"], picara:["susurro","cadera"], amor:["amor"], dolor:["dolor"], asco:["asco"], sueno:["dormida"] };
const REACCION = { enfado:["hombros","miedo","quieta"], feliz:["quieta","atras"], risa:["mano_cara","quieta"], sorpresa:["quieta","susto"], triste:["mano_cara","quieta"], picara:["mano_cara","enfado"], amor:["amor"], decidida:["enfado","quieta"], sueno:["mano_cara","enfado"], miedo:["quieta","susto"], pensar:["enfado","atras"], asco:["asco","quieta"] };

let X = null;                                          // el tutorial abierto

/* ================= Una mascota ================= */
function nuevaMascota(q, x, dir){
  const m = { q, x, vx:0, X:x, vmax:150, dir, f:dir, gesto:"quieta", g:0, y:0, vy:0, fase:0, anda:0, parp:azar(1,3), M:{}, C:{}, emo:"normal", mir:[0,0], ik:new Muelle(0,3.4,.9), ik2:new Muelle(0,3.4,.9), meta:null, meta2:null, sq:new Muelle(0,4.6,.38), pelo:new Muelle(0,1.9,.24), pelo2:new Muelle(0,1.35,.2), falda:new Muelle(0,2.3,.26), borla:new Muelle(0,1.6,.18), gx:new Muelle(dir,3.6,.75), gy:new Muelle(0,4,.8), pies:[9,-9], alza:[0,0], cabX:x, vis:1, boca:0, sudor:0, alt:0 };
  for(const k in BASE) if(typeof BASE[k]==="number") m.M[k] = new Muelle(BASE[k], /^(s|e)[FB]$/.test(k)?3.5:k==="hd"?3:k==="aire"?14:3.2, /^e[FB]$/.test(k)?.5:/^s[FB]$/.test(k)?.56:k==="hd"?.44:k==="aire"?1:.62);
  for(const k in CARA0) m.C[k] = new Muelle(CARA0[k],6.5,.68);
  return m; }
function ponGesto(m, g){ g = GESTOS[g]?g:ALIAS[g]||"quieta"; if(m.gesto===g) return; m.gesto = g; m.g = 0; if(g==="susto"){ m.vy = -210; m.sq.v -= 5; } else if(!["quieta","atras"].includes(g)) m.sq.v += 1.6; }

function mueve(m, dt){
  m.g += dt; const T = X.t, G = GESTOS[m.gesto](m.g,T,m.boca), M = m.M, val = k=>G[k]??BASE[k];
  /* impulso: durante un instante cada gesto va un poco al revés antes de salir */
  const imp = m.g<.13 && !["quieta","atras","dormida"].includes(m.gesto) ? -.32 : 1;
  /* andar: velocidad con arranque y frenada */
  const dx = m.X-m.x, vd = cl(dx*5.4,-m.vmax,m.vmax); m.vx += (vd-m.vx)*Math.min(1,dt*8); if(Math.abs(dx)<.4 && Math.abs(m.vx)<4) m.vx = 0; m.x += m.vx*dt;
  const rap = Math.abs(m.vx), corre = sua((rap-150)/110); m.anda += ((rap>14?1:0)-m.anda)*Math.min(1,dt*11);
  const quiere = rap>34 && !m.meta ? Math.sign(m.vx) : m.dir; if(Math.sign(m.f)!==quiere && m.ult!==quiere){ m.vy -= rap>34?0:62; } m.ult = quiere; m.f += cl(quiere-m.f,-dt*12,dt*12);
  const loc = m.vx*Math.sign(m.f||1), paso = mez(31,54,corre); m.fase = (m.fase+loc*dt/(2*paso)+10)%1; const ph = m.fase*TAU;
  for(const k in M){ let o = val(k); if(typeof o!=="number") continue; if(imp<0) o = BASE[k]+(o-BASE[k])*imp; if(m.anda>.02){ const br = Math.sin(ph)*mez(24,50,corre), and = { sF:-br, eF:mez(20,84,corre), sB:br, eB:mez(20,84,corre), t:mez(4,15,corre), hy:2-Math.abs(Math.cos(ph))*mez(3.4,8,corre)+corre*4 }[k]; if(and!=null) o = mez(o,and,m.anda*(m.meta?.4:1)); } M[k].va(o,dt); }
  /* pies: apoyado retrocede justo lo que avanza el cuerpo; el otro vuela al sitio siguiente */
  [0,1].forEach(i=>{ const u = (m.fase+(i?.5:0))%1, ap = u<.5, px = ap?paso*(.5-2*u):paso*(-.5+2*sua((u-.5)*2)), al = ap?0:Math.sin((u-.5)*TAU)*mez(9,22,corre), fijo = (i?-1:1)*M.st.x, dif = fijo-m.pies[i];
    if(m.anda>.25){ m.pies[i] = mez(m.pies[i],px,Math.min(1,dt*22)); m.alza[i] = mez(m.alza[i],al,Math.min(1,dt*30)); } else { m.pies[i] += dif*Math.min(1,dt*11); m.alza[i] = mez(m.alza[i],Math.min(7,Math.abs(dif)*.8)+(i?0:M.pie.x),Math.min(1,dt*20)); } });
  if(rap>40 && (m.pisa||0)!==(m.pisa = Math.floor(m.fase*2)) && rap>170) polvo(m.x,0,2);
  /* saltos de verdad y aplastarse al caer */
  const ya = m.y; m.vy += 980*dt; m.y += m.vy*dt; if(m.y>=0){ if(ya<0 && m.vy>120){ m.sq.v += Math.min(5.5,m.vy*.017); if(m.vy>240) polvo(m.x,0,5); } m.y = 0; m.vy = 0; }
  const aire = Math.max(0,M.aire.x); if((m.aireA||0)>3 && aire<=1.2 && !m.cayo){ m.cayo = 1; m.sq.v += 3.4; polvo(m.x,0,4); } if(aire>6) m.cayo = 0; m.aireA = aire;
  m.sq.va(G.sq||0,dt); m.alt = aire-m.y;
  /* agarrar */
  m.ik.va(m.meta?1:0,dt); m.ik2.va(m.meta2?1:0,dt); if(m.meta) m.uM = m.meta; if(m.meta2) m.uM2 = m.meta2;
  /* cara */
  const E = { ...CARA0, ...(EMO[m.emo]||{}) }; for(const k in m.C) m.C[k].va(E[k],dt); m.parp -= dt; if(m.parp<-.13) m.parp = Math.random()<.18?.16:azar(1.4,4.2);
  m.gx.va(cl(m.mir[0],-1.35,1.35),dt); m.gy.va(cl(m.mir[1]+m.C.gy.x*.8,-1.4,1.4),dt);
  /* lo que llega tarde: pelo, bata y borla */
  const cx = m.x+Math.sin(rad(M.t.x+M.hd.x*.5))*70*Math.sign(m.f||1), vc = (cx-m.cabX)/Math.max(dt,.001); m.cabX = cx; const aira = sen(T,1.4,m.q==="Vale"?0:2)*.8;
  m.pelo.va(cl(-vc*.11,-20,20)+aira,dt); m.pelo2.va(m.pelo.x*1.25+aira,dt); m.falda.va(cl(-loc*.075,-12,12)+(m.vy*.006),dt); m.borla.va(cl(-vc*.16,-26,26),dt);
  if(m.sudor>0 && (m.sudT = (m.sudT||0)-dt)<0){ m.sudT = .24; X.part.push({ k:"gota", x:m.x+azar(-26,26), y:-172, vx:azar(-46,46), vy:-90, g:420, t:0, v:.6, r:3.6 }); }
  if(m.emo==="triste" && m.gesto==="llorar" && (m.lagT = (m.lagT||0)-dt)<0){ m.lagT = .15; const l = Math.random()<.5?-1:1; X.part.push({ k:"gota", x:m.x+l*24, y:-136, vx:l*azar(30,70), vy:-80, g:420, t:0, v:.7, r:3.2 }); }
  if(m.emo==="sueno" && (m.zT = (m.zT||0)-dt)<0){ m.zT = .85; X.part.push({ k:"zeta", x:m.x+30*Math.sign(m.f||1), y:-170, vx:15*Math.sign(m.f||1), vy:-30, t:0, v:1.7, r:15 }); }
}

/* dos huesos: del hombro a la mano, o de la cadera al pie */
function hueso(x0,y0,x1,y1,a,b,s){ let d = Math.hypot(x1-x0,y1-y0)||.01; const mx = (a+b)*1.16; if(d>mx){ x1 = x0+(x1-x0)*mx/d; y1 = y0+(y1-y0)*mx/d; d = mx; } if(d>a+b-.2){ const k = (d+.2)/(a+b); a *= k; b *= k; } d = Math.max(d,Math.abs(a-b)+.2); const g = Math.atan2(y1-y0,x1-x0)+s*Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)); return [x0+Math.cos(g)*a,y0+Math.sin(g)*a,x1,y1]; }
/* manga o pernera: borde, color y un brillo por arriba */
function miembro(c,x0,y0,x1,y1,x2,y2,col,w0,w1,som){
  const tr = (w,k)=>{ c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x0,y0); c.arcTo(x1,y1,x2,y2,9); c.lineTo(x2,y2); c.stroke(); };
  c.lineCap = "round"; c.lineJoin = "round"; tr(w0+3,TIN); tr(w0,col); if(som){ c.save(); c.translate(-1.6,1.8); tr(w0*.34,som); c.restore(); } }
const PIEL_L = "#1e1428";
function mano(c,x,y,ang,forma,piel){ c.save(); c.translate(x,y); c.rotate(ang); c.lineCap = "round"; c.lineJoin = "round"; const p = new Path2D();          // la mano mira hacia +x
  const dedo = (x0,y0,x1,y1,w=4.4)=>{ c.strokeStyle = PIEL_L; c.lineWidth = w+2.6; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); }, dedo2 = (x0,y0,x1,y1,w=4.4)=>{ c.strokeStyle = piel; c.lineWidth = w; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); };
  const L = forma==="pun"?[[3,-2,14,-2.4],[1,-4,3,-8.6,4]]:forma==="puño"?[[2,-4,6.5,-4.4,4]]:forma==="pal"?[[3,-3.4,11,-6.6],[4,0,13,-.6],[3,3.2,11,5],[0,-4,1.5,-10.4,4]]:forma==="pla"?[[3,-2.8,12.4,-3],[3.4,0,13.4,.2],[3,2.8,12,3.2],[1,-4,5,-8.4,4]]:[[2,-2,9,-2.2,5],[2,1.8,8.6,2.2,5],[0,-3,4.4,-6.8,4]];
  L.forEach(d=>dedo(...d)); p.arc(0,0,6.6,0,TAU); c.strokeStyle = PIEL_L; c.lineWidth = 2.6; c.stroke(p); c.fillStyle = piel; c.fill(p); L.forEach(d=>dedo2(...d));
  if(forma==="puño"||forma==="pun"){ c.strokeStyle = "rgba(120,60,40,.45)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(3.4,-.6); c.lineTo(5.6,-.4); c.moveTo(3,2.6); c.lineTo(5,3); c.stroke(); } c.restore(); }
function zapato(c,x,y,giro,k){ c.save(); c.translate(x,y); c.rotate(giro); const p = P2("M-8 -8 Q-9 -10 -6 -10 H5 Q8 -10 9 -6 Q19 -4 18.5 4 Q18 6.4 15 6.4 H-7 Q-10 6.4 -10 3Z"); c.strokeStyle = TIN; c.lineWidth = 3; c.lineJoin = "round"; c.stroke(p); c.fillStyle = k; c.fill(p); c.fillStyle = "#fff"; c.beginPath(); rr(c,-9.4,3,27.6,3.6,1.8); c.fill(); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(3,-7); c.lineTo(6.6,-4); c.stroke(); c.restore(); }

const capa = (c,i)=>{ if(i&&i._c) c.drawImage(i._c,i._vb[0],i._vb[1],i._vb[2],i._vb[3]); };
/* el pelo de atrás se dibuja a tiras para que ondule desde la raíz hasta la punta */
function peloAtras(c,i,m){ if(!i||!i._c) return; const [x,y,w,h] = i._vb, n = 20, hs = i._c.height/n, d = h/n; for(let k=0;k<n;k++){ const u = Math.max(0,(k/n)-.2)/.8, o = u*u*(m.pelo.x*mez(1,0,u*.5)+m.pelo2.x*u*1.4)+Math.sin(X.t*2.1-u*5+(m.q==="Vale"?0:1.7))*u*1.5; c.drawImage(i._c,0,k*hs,i._c.width,Math.min(i._c.height-k*hs,hs+1.4),x+o*1.55,y+k*d,w,d+.6); } }

function rostro(c,m){
  const q = m.q, C = CARA[q], F = k=>m.C[k].x, gx = m.gx.x, gy = m.gy.x, [ox,oy] = C.ojo, cierra = m.parp<0?0:1; c.lineCap = "round"; c.lineJoin = "round";
  if(F("ru")>.05){ c.fillStyle = "#ff6f8f"; c.globalAlpha = cl(F("ru"),0,1)*.34; for(const l of [-1,1]){ c.beginPath(); c.ellipse(l*34+gx*6,oy+20,11,7,0,0,TAU); c.fill(); } c.globalAlpha = 1; }
  for(const l of [-1,1]){ const persp = 1-Math.max(0,-l*gx)*.12, x = l*ox*persp+gx*7, y = oy+1+gy*2.6, ab = cl(F("ab"),0,1.4)*cierra, ar = F("ar"); c.strokeStyle = "#22150f"; c.fillStyle = "#2b1a12";
    if(F("co")>.5){ const s = 11.5*(1+Math.sin(X.t*7)*.1); c.fillStyle = "#ff3f7d"; corazon(c,x,y,s); c.fillStyle = "#fff"; c.globalAlpha = .7; c.beginPath(); c.arc(x-4,y-4,2.2,0,TAU); c.fill(); c.globalAlpha = 1; continue; }
    if(ar>.5 || ab<.2){ const s = ar>.5?-(ar-.5)*2*10-1:5; c.lineWidth = 3.8; c.beginPath(); c.moveTo(x-9.5*persp,y+(ar>.5?3:0)); c.quadraticCurveTo(x,y+(ar>.5?3:0)+s*1.25,x+9.5*persp,y+(ar>.5?3:0)); c.stroke(); continue; }
    const ry = 11*ab, rx = 8.6*persp*(1+Math.max(0,1-ab)*.08), gr = cl((ab-1.05)*5,0,1);
    if(gr>0){ c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x,y,rx+3.4*gr,ry+1.6*gr,0,0,TAU); c.fill(); c.lineWidth = 1.6; c.globalAlpha = gr*.5; c.stroke(); c.globalAlpha = 1; }
    c.save(); c.beginPath(); c.ellipse(x,y,rx+3.4*gr,ry+1.4,0,0,TAU); c.clip(); const k = mez(1,F("pu"),gr), px = x+gx*2.4, py = y+gy*2.2; c.fillStyle = "#2b1a12"; c.beginPath(); c.ellipse(px,py,rx*k,Math.max(ry,8.6)*k,0,0,TAU); c.fill(); c.fillStyle = "rgba(150,92,52,.75)"; c.beginPath(); c.ellipse(px,py+4.6*k,rx*.62*k,4.2*k,0,0,TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px+2.7,py-3.6*Math.min(1,ab),3.1,0,TAU); c.arc(px-3,py+3.6,1.4,0,TAU); c.fill(); c.restore();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x-(rx+1),y-ry*.45); c.quadraticCurveTo(x,y-ry*1.32,x+(rx+1),y-ry*.45); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x+l*(rx),y-ry*.62); c.lineTo(x+l*(rx+4.4),y-ry*.62-4); c.stroke(); }
  if(F("la")>.4){ const k = (X.t*.7)%1; c.fillStyle = "#7ecbff"; c.globalAlpha = (1-k)*F("la"); c.beginPath(); c.ellipse(ox+gx*7+6,oy+12+k*22,3.4,5,0,0,TAU); c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = C.cc; c.lineWidth = C.cw+.6; for(const l of [-1,1]){ const x = l*ox+gx*6, y = C.ceja+F("cy")+(l>0?F("ca"):0)-m.boca*2, i = F("ci")*.62; c.beginPath(); c.moveTo(x-l*10.5,y+i); c.quadraticCurveTo(x+l*1,y-5.4,x+l*10.5,y-i); c.stroke(); }
  /* boca: dos curvas, labio de arriba y de abajo */
  const bo = cl(F("bo")*.85+m.boca*(.5+.35*Math.abs(Math.sin(X.t*11))),0,1.25), w = Math.max(4,F("w")*(1-m.boca*.16*Math.abs(Math.sin(X.t*13)))), cu = F("cu"), to = F("to"); c.save(); c.translate(gx*7.4+to*.6,C.boca+gy*1.6); const yi = -cu*4+to*.35, yd = -cu*4-to*.35;
  if(bo>.09){ const p = new Path2D(), ar = cu*4.6-bo*(cu>.3?1:8), aj = cu*6+bo*19; p.moveTo(-w,yi); p.quadraticCurveTo(0,ar,w,yd); p.bezierCurveTo(w*.86,aj*.86+3,-w*.86,aj*.86+3,-w,yi); p.closePath(); c.fillStyle = "#74202f"; c.fill(p); c.save(); c.clip(p); c.fillStyle = "#f07d95"; c.beginPath(); c.ellipse(gx,aj*.78+2,w*.62,5.4+bo*2.6,0,0,TAU); c.fill(); c.fillStyle = "#fff"; if(F("te")>.5){ c.fillRect(-w,-9,w*2,24); c.strokeStyle = "rgba(60,30,40,.55)"; c.lineWidth = 1.7; c.beginPath(); for(let x=-w;x<w;x+=6){ c.moveTo(x,-9); c.lineTo(x,18); } c.moveTo(-w,bo*5); c.lineTo(w,bo*5); c.stroke(); } else if(cu>-.2 && bo>.26){ c.beginPath(); c.moveTo(-w,yi-3); c.lineTo(w,yd-3); c.quadraticCurveTo(0,ar+9.6,-w,yi); c.fill(); } c.restore(); c.strokeStyle = "#5e1f28"; c.lineWidth = 2.6; c.stroke(p); }
  else { c.strokeStyle = "#7a2e2a"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-w,yi); c.quadraticCurveTo(0,cu*7,w,yd); c.stroke(); }
  c.restore();
  if(m.emo==="enfado" && m.gesto!=="mano_cara"){ const s = 1+Math.sin(X.t*9)*.14; c.save(); c.translate(40,-46); c.scale(s,s); c.strokeStyle = "#f0374c"; c.lineWidth = 4.4; c.stroke(P2("M-3 -10 q2 8 -6 10 M3 -10 q-2 8 6 10 M-3 10 q2 -8 -6 -10 M3 10 q-2 -8 6 -10")); c.restore(); }
}
function birrete(c,m){ c.save(); c.translate(0,-50); c.rotate(-.05); c.lineJoin = "round"; c.strokeStyle = TIN; c.lineWidth = 4; c.fillStyle = "#36254e"; const g = P2("M-36 2 Q0 -12 36 2 L33 24 Q0 10 -33 24Z"), t = P2("M0 -34 L70 -8 L0 16 L-70 -8Z"); c.stroke(g); c.fill(g); c.stroke(t); c.fillStyle = "#4a3569"; c.fill(t); c.strokeStyle = "#ffd36b"; c.lineWidth = 4; const o = m.borla.x; c.beginPath(); c.moveTo(0,-9); c.quadraticCurveTo(34,-6,54,-4); c.quadraticCurveTo(56+o*.4,14,55+o,30); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(55+o,30); c.lineTo(55+o*1.3,44); c.stroke(); c.restore(); }

/* en dos pasadas (1 sombra y pelo de atrás, 2 cuerpo) para que el pelo de una no tape a la otra */
function dibuja(c, m, pasada){
  if(!m.vis) return; const q = m.q, C = CARA[q], t = A.TRAJES.instituto[q], M = m.M, cab = A.prepararCabeza(q), s = Math.sign(m.f||1), an = Math.max(.5,Math.abs(m.f)), sq = cl(m.sq.x,-.2,.24), g = GESTOS[m.gesto](m.g,X.t,m.boca);
  c.save(); c.translate(m.x,0);
  if(pasada===1){ const k = 1-cl(m.alt/110,0,.6); c.fillStyle = `rgba(34,16,40,${.3*k})`; c.beginPath(); c.ellipse(s*3,3,44*k*(1+sq*.5),7.4*k,0,0,TAU); c.fill(); }
  c.translate(0,-m.alt); c.scale(1+sq*.75,1-sq);
  const resp = Math.sin(X.t*2.1+(q==="Vale"?0:2))*.7, hipX = M.hx.x, hipY = -56+Math.max(-4,M.hy.x), tr = rad(M.t.x+(m.meta?m.incl||0:0)), alto = 47+resp-sq*6, shX = hipX+Math.sin(tr)*alto, shY = hipY-Math.cos(tr)*alto, cX = shX+Math.sin(tr)*20, cY = shY-37+M.es.x*.35;
  const enCab = f=>{ c.save(); c.translate(cX*s*an,cY+24); c.rotate(rad(M.hd.x+M.t.x*.35)*s); c.translate(0,-24); c.scale(.6*(1-sq*.25),.6*(1+sq*.35)); c.translate(0,-10); f(); c.restore(); };
  if(pasada===1){ enCab(()=>peloAtras(c,cab.atras,m)); c.restore(); return; }
  /* brazos: de los ángulos del gesto a la mano, y de ahí a lo que agarra */
  const brazo = (l,som)=>{ const x0 = shX+(l==="F"?9:-9), y0 = shY+8-M.es.x*.8, a1 = rad(M["s"+l].x), a2 = a1+rad(M["e"+l].x); let ex = x0+Math.sin(a1)*24, ey = y0+Math.cos(a1)*24, hx = ex+Math.sin(a2)*22, hy = ey+Math.cos(a2)*22, ang = Math.PI/2-a2; const w = l==="F"?m.ik:m.ik2, me = l==="F"?m.uM:m.uM2, k = cl(w.x,0,1);
    if(k>.02 && me){ const tx = (me[0]-m.x)*s, ty = me[1]+m.alt, X1 = mez(hx,tx,k), Y1 = mez(hy,ty,k), h = hueso(x0,y0,X1,Y1,24,22,(tx-x0)>-4?1:-1); ex = mez(ex,h[0],k); ey = mez(ey,h[1],k); hx = h[2]; hy = h[3]; ang = Math.atan2(hy-ey,hx-ex); }
    return { l, x0,y0,ex,ey,hx,hy,ang, f:k>.5?(m.agarre||"pla"):(g["m"+l]||"rel") }; };
  const pinta = b=>{ miembro(c,b.x0,b.y0,b.ex,b.ey,b.hx-Math.cos(b.ang)*4,b.hy-Math.sin(b.ang)*4,b.l==="F"?t.top:t.top2,14,12,b.l==="F"?"rgba(150,140,185,.28)":0); c.strokeStyle = t.cinto; c.lineWidth = 3; c.lineCap = "butt"; const n = [-Math.sin(b.ang),Math.cos(b.ang)], x = b.hx-Math.cos(b.ang)*4, y = b.hy-Math.sin(b.ang)*4; c.beginPath(); c.moveTo(x+n[0]*6.4,y+n[1]*6.4); c.lineTo(x-n[0]*6.4,y-n[1]*6.4); c.stroke(); mano(c,b.hx+Math.cos(b.ang)*2.5,b.hy+Math.sin(b.ang)*2.5,b.ang,b.f,b.l==="F"?C.piel:C.pielS); };
  const bF = brazo("F"), bB = brazo("B");
  c.save(); c.scale(s*an,1);
  const cruz = m.gesto==="enfado"; if(!cruz) pinta(bB);
  /* piernas */
  [1,0].forEach(i=>{ const fx = m.pies[i], fy = -6-m.alza[i]+(m.alt>4?6:0), x0 = hipX+(i?-6:6), h = hueso(x0,hipY,fx+(m.alt>8?(i?-5:4):0),fy+(m.alt>8?-6:0),27,26,-1), gi = m.anda>.3&&m.alza[i]>1?((m.fase+(i?.5:0))%1-.72)*-1.6:i===0&&M.pie.x>1?-M.pie.x*.05:0; miembro(c,x0,hipY,h[0],h[1],h[2],h[3]-3,i?A.col(t.pant,"#140c1e",.28):t.pant,15.5,13); zapato(c,h[2],h[3],gi,i?A.col(t.zap,"#140c1e",.26):t.zap); });
  /* bata: tronco y faldón, que va por su cuenta */
  c.save(); c.translate(hipX,hipY); c.rotate(tr); c.lineJoin = "round"; const o = m.falda.x, ab = Math.abs(m.pies[0]-m.pies[1])*.14;
  c.fillStyle = C.pielS; c.strokeStyle = TIN; c.lineWidth = 2.6; c.beginPath(); rr(c,-6.5,-62,13,20,5); c.stroke(); c.fill();
  c.save(); c.rotate(-tr*.75); const fa = new Path2D(); fa.moveTo(-16,-9); fa.quadraticCurveTo(-22+o*.3,8,-25-ab+o,27); fa.quadraticCurveTo(-13+o*.9,31+Math.sin(X.t*3)*.8,o*.7,29); fa.quadraticCurveTo(13+o*.8,32,25+ab+o*.8,27); fa.quadraticCurveTo(21+o*.2,8,16,-9); fa.closePath(); c.stroke(fa); c.fillStyle = t.falda; c.fill(fa); c.save(); c.clip(fa); c.fillStyle = "rgba(140,128,180,.26)"; c.fillRect(-46,-12,30+o*.4,60); c.restore(); c.strokeStyle = SOM; c.lineWidth = 1.8; c.beginPath(); c.moveTo(2,-4); c.quadraticCurveTo(2+o*.4,12,3+o*.8,28); c.stroke(); c.restore();
  const T = P2("M-13 -50 Q-22 -48 -21 -36 L-18 -4 Q-17 5 -6 5 L6 5 Q17 5 18 -4 L21 -36 Q22 -48 13 -50 Q0 -42 -13 -50Z"); c.save(); c.scale(1+resp*.012,1); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(T); c.fillStyle = t.top; c.fill(T); c.save(); c.clip(T); c.fillStyle = "rgba(140,128,180,.24)"; c.fillRect(-26,-52,14,60); c.restore();
  c.strokeStyle = SOM; c.lineWidth = 1.8; c.stroke(P2("M3 -42 L4 -8 M-9 -47 L1 -33 L11 -47")); c.strokeRect(-14.5,-30,10,9); c.strokeStyle = t.cinto; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-10,-33); c.lineTo(-10,-25); c.stroke(); c.restore();
  c.fillStyle = t.cinto; c.strokeStyle = TIN; c.lineWidth = 2; c.beginPath(); rr(c,-19,-8,38,7.4,2.6); c.fill(); c.stroke(); c.fillStyle = "#ffd36b"; c.beginPath(); rr(c,-3,-9,9,9.4,2.4); c.fill(); c.stroke();
  const pj = P2("M1 -46 l-10 -5.6 v11.2z M1 -46 l10 -5.6 v11.2z"); c.lineWidth = 2.4; c.stroke(pj); c.fillStyle = t.pajarita; c.fill(pj); c.beginPath(); c.arc(1,-46,2.6,0,TAU); c.fill(); c.restore(); c.restore();
  /* si estira el brazo hacia arriba, la mano pasa por detrás de la cara */
  const arriba = m.ik.x>.4 && m.uM && m.uM[1]<-116; if(arriba){ c.save(); c.scale(s*an,1); pinta(bF); c.restore(); }
  enCab(()=>{ capa(c,cab.cara); c.save(); c.translate(m.gx.x*7,m.gy.x*2); capa(c,cab.rasgos); c.restore(); rostro(c,m); if(X.birretes) birrete(c,m); });
  c.save(); c.scale(s*an,1);
  const pun = m.puntero && CON_PUNTERO.has(m.gesto) && m.ik.x<.3, cosa = m.obj; if(cosa && OBJ[cosa] && m.ik.x<.5){ c.save(); c.translate(bF.hx+Math.cos(bF.ang)*8,bF.hy+Math.sin(bF.ang)*6); c.scale(s,1); c.scale(.34,.34); OBJ[cosa](c,X.t,1); c.restore(); }
  if(pun){ const a = m.gesto==="senalar"?bF.ang-.04:m.gesto==="quieta"?-1.15:bF.ang-.35; c.lineCap = "round"; const x1 = bF.hx+Math.cos(a)*(m.gesto==="senalar"?58:44), y1 = bF.hy+Math.sin(a)*(m.gesto==="senalar"?58:44); for(const [w,k] of [[6,TIN],[3.2,"#c98a54"]]){ c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(bF.hx-Math.cos(a)*8,bF.hy-Math.sin(a)*8); c.lineTo(x1,y1); c.stroke(); } c.fillStyle = "#f0508c"; c.strokeStyle = TIN; c.lineWidth = 2; c.beginPath(); c.arc(x1,y1,4,0,TAU); c.fill(); c.stroke(); bF.f = "puño"; }
  if(m.util) UTIL[m.util](c,bF,m); if(!arriba) pinta(bF); if(cruz) pinta(bB); c.restore(); c.restore(); }

/* lo que lleva la alumna cuando el objeto no se toca con la mano */
const UTIL = {
  regadera(c,b,m){ const v = m.vierte||0; c.save(); c.translate(b.hx+4,b.hy+2); c.rotate(.1+v*.62); c.lineJoin = "round"; c.lineCap = "round"; const p = P2("M-4 4 H26 L24 30 H-2Z"), pi = P2("M24 24 L46 2 L50 5 L25 30Z"), ro = P2("M43 -2 L54 9"); for(const x of [p,pi]){ c.strokeStyle = TIN; c.lineWidth = 4; c.stroke(x); c.fillStyle = "#5a7cf0"; c.fill(x); } c.strokeStyle = TIN; c.lineWidth = 8; c.stroke(ro); c.strokeStyle = "#8ea6ff"; c.lineWidth = 4.6; c.stroke(ro); c.strokeStyle = TIN; c.lineWidth = 6; c.stroke(P2("M0 4 Q10 -14 24 4")); c.strokeStyle = "#8ea6ff"; c.lineWidth = 3; c.stroke(P2("M0 4 Q10 -14 24 4")); c.restore(); },
  mando(c,b){ c.save(); c.translate(b.hx+Math.cos(b.ang)*8,b.hy+Math.sin(b.ang)*8); c.rotate(b.ang); c.beginPath(); rr(c,-8,-6,30,11,4); c.strokeStyle = TIN; c.lineWidth = 3; c.stroke(); c.fillStyle = "#2b2f45"; c.fill(); c.fillStyle = "#ff5f7e"; c.beginPath(); c.arc(16,-.5,2.4,0,TAU); c.fill(); c.fillStyle = "#cfd6e4"; c.fillRect(2,-3,3,2.4); c.fillRect(7,-3,3,2.4); c.fillRect(2,1,3,2.4); c.fillRect(7,1,3,2.4); c.restore(); }
};

/* ================= Chispas, polvo y rótulos ================= */
function polvo(x,y,n){ if(!X || X.part.length>120) return; for(let i=0;i<n;i++) X.part.push({ k:"polvo", x:x+azar(-16,16), y:y-2, vx:azar(-70,70), vy:azar(-30,-6), t:0, v:azar(.35,.65), r:azar(5,11) }); }
function golpe(x,y,fuerte){ for(let i=0;i<(fuerte?11:6);i++){ const a = i/(fuerte?11:6)*TAU+.2; X.part.push({ k:"raya", x:x+Math.cos(a)*14, y:y+Math.sin(a)*14, vx:Math.cos(a)*(fuerte?190:110), vy:Math.sin(a)*(fuerte?190:110), t:0, v:.32, r:fuerte?13:8, a }); } }
function rotulo(x,y,txt){ X.part.push({ k:"ono", x, y, vx:0, vy:-10, t:0, v:1.15, r:34, txt, a:azar(-.16,-.06) }); }
function chispas(c,dt){ for(const p of X.part){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; if(p.g) p.vy += p.g*dt; if(p.k==="polvo"||p.k==="raya"){ const r = Math.pow(.02,dt); p.vx *= r; p.vy *= r; } const k = cl(1-p.t/p.v,0,1);
    if(p.k==="polvo"){ c.globalAlpha = k*.62; c.fillStyle = "#fff4e6"; c.beginPath(); c.arc(p.x,p.y-(1-k)*7,p.r*(1.5-k*.8),0,TAU); c.fill(); }
    else if(p.k==="raya"){ c.globalAlpha = Math.min(1,k*2); c.strokeStyle = "#fff"; c.lineWidth = 4.4*k+1; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x+Math.cos(p.a)*p.r*k,p.y+Math.sin(p.a)*p.r*k); c.stroke(); }
    else if(p.k==="gota"){ c.globalAlpha = Math.min(1,k*2.4); c.fillStyle = "#8fd6ff"; c.strokeStyle = "rgba(40,90,150,.5)"; c.lineWidth = 1.2; const a = Math.atan2(p.vy,p.vx); c.beginPath(); c.moveTo(p.x-Math.cos(a)*p.r*2.2,p.y-Math.sin(a)*p.r*2.2); c.arc(p.x,p.y,p.r,a-1.9,a+1.9); c.closePath(); c.fill(); c.stroke(); }
    else if(p.k==="zeta"){ c.globalAlpha = Math.min(1,k*1.6); const s = (1.5-k*.8); c.font = `600 ${p.r*s}px Fredoka,system-ui`; c.lineWidth = 4; c.strokeStyle = "#fff"; c.fillStyle = "#5b3fd0"; c.textAlign = "center"; const x = p.x+Math.sin(p.t*4)*6; c.strokeText("z",x,p.y); c.fillText("z",x,p.y); }
    else if(p.k==="ono"){ const e = p.t<.16?sua(p.t/.16)*1.28:1+.28*Math.exp(-(p.t-.16)*13); c.globalAlpha = Math.min(1,k*4); c.save(); c.translate(p.x,p.y); c.rotate(p.a); c.scale(e,e); c.font = `italic 400 ${p.r}px 'Instrument Serif',Georgia,serif`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 9; c.strokeStyle = "#fff"; c.strokeText(p.txt,0,0); c.fillStyle = "#d63b76"; c.fillText(p.txt,0,0); c.restore(); } }
  c.globalAlpha = 1; X.part = X.part.filter(p=>p.t<p.v); }

/* ================= La cámara ================= */
function plano(tipo, corte){ if(!X) return; X.pl = tipo; X.plT = 0; if(corte && X.t-X.corteT>.9){ X.corteT = X.t; X.cortar = 1; } }
function camara(dt){ const P = X.P, cam = X.cam, H = P.H||700, S = H*.655, alto = X.C.alto, O = X.ox, a = X.m[X.al], p = X.m[X.pr]; X.plT += dt;
  const ajusta = (x0,x1,zm)=>{ const z = Math.min(zm,W/(x1-x0)); return [(x0+x1)/2,z]; }; let x, y = 0, z; const T = X.pl, lej = X.fuga||X.paseo, ax = lej?X.casa[0]:a.X, px = lej?X.casa[1]:p.X, izq = Math.min(ax,px,O-X.asa.w), der = Math.max(ax,px,O+X.asa.w-20);
  if(X.hoja!=null){ const yt = X.hoja/(P.esc||1), libre = Math.max(120,yt-62); [x,z] = ajusta(izq-58,der+58,1.3); z = Math.min(z,libre/(Math.max(alto,196)+26)); y = 20-(yt-S)/z; if(z<.8){ const m = X.hojaFoco==="al"?a:null; if(m){ x = (m.x+O)/2; } } }
  else { const cara = (m,zz)=>{ x = m.x+Math.sign(m.f||1)*20; z = zz; y = -124-(H*.41-S)/z; };
    if(T==="al") cara(a,1.72); else if(T==="pr") cara(p,1.72); else if(T==="cosa"){ [x,z] = ajusta(O-X.asa.w-34,O+X.asa.w+34,Math.min(1.75,H*.42/(alto+16))); y = -alto*.52-(H*.41-S)/z; }
    else if(T==="obra"){ const h = X.asa.lado; [x,z] = ajusta(Math.min(a.X-44,O-X.asa.w-12),Math.max(a.X+44,O+X.asa.w+12),1.36); y = Math.min(0,-alto*.5-(H*.43-S)/z); }
    else if(T==="ellas"){ [x,z] = ajusta(Math.min(a.x,p.x)-56,Math.max(a.x,p.x)+56,1.5); y = -112-(H*.43-S)/z; }
    else [x,z] = ajusta(izq-50,der+50,1.06); }
  z *= 1+Math.min(.07,X.plT*.012); const k = X.cortar?1:Math.min(1,dt*(X.hoja!=null?5:3.4)); X.cortar = 0; cam.x = mez(cam.x,x+Math.sin(X.t*.5)*2,k); cam.y = mez(cam.y,y,k); cam.z = mez(cam.z,z,k); X.golpeZ.va(0,dt); }

/* ================= Quién hace qué ================= */
const lista = (l,n)=>l[((n%l.length)+l.length)%l.length];
function reparte(){ const P = X.P, s = P.sub, a = X.m[X.al], p = X.m[X.pr];
  if(s!==X.sub){ X.sub = s; if(s){ X.n++; const q = s.q, T = s.txt; X.habla = q[1]===":"?"cosa":q==="N"?"N":q===X.al?"al":"pr";
      for(const m of [a,p]){ const ac = P.act[m.q]; m.emo = ac.emo; m.obj = ac.obj; if(m.q===q){ const pide = ac.acc; m.turno = GESTOS[pide]&&pide!=="quieta"?pide:ALIAS[pide]&&ALIAS[pide]!=="quieta"?ALIAS[pide]:/ (no|No) |^No/.test(" "+T) && m===p && ac.emo!=="triste" ? "negar" : lista(POR_EMO[ac.emo]||(/\?/.test(T)?["encoger","ofrecer"]:m===p?["dedo","ofrecer","cadera"]:["ofrecer","explicar","pecho"]),X.n);
          if(m===a && m.turno==="dedo") m.turno = "puno"; if(ac.acc==="correr"||ac.acc==="carrera") X.fuga = { m, f:0 }; else if(ac.acc==="andar"||ac.acc==="paseo") X.paseo = { m, t:0 }; } else m.turno = null; }
      const quien = X.m[q]; for(const m of [a,p]) if(m.q!==q){ const e = quien?quien.emo:X.b.emo; m.reac = lista(REACCION[e]||["quieta","atras"],X.n+(m===p?1:0)); m.reacEn = .55+Math.random()*.4; m.reacT = 0; if(quien && !["amor","feliz","risa"].includes(e)) m.emoR = { enfado:"triste", sorpresa:"normal", triste:"pensar", decidida:"pensar", picara:"decidida", sueno:"enfado", miedo:"sorpresa", asco:"picara", pensar:"normal" }[e]; else m.emoR = { amor:"amor", feliz:"normal", risa:"feliz" }[e]; }
      if(X.habla==="cosa"){ X.osq.v += 3.4; }
      /* plano: cambia con cada frase y nunca repite */
      const ops = X.abrazo||(quien&&["abrazar","besar"].includes(P.act[q].acc))?["ellas"]:X.fuga||X.paseo||X.habla==="N"?["general"]:X.habla==="cosa"?["cosa","general","cosa"]:X.habla==="al"?["al","obra","general"]:X.asa.lado<0?["pr","ellas","general"]:["pr","general"]; let t = lista(ops,X.n); if(t===X.pl) t = lista(ops,X.n+1); if(t!==X.pl) plano(t,Math.random()<.62); } }
  const junta = [a,p].some(m=>(s?m.turno:P.act[m.q].acc)==="abrazar") || X.cosa==="abrazometro"&&(X.tarea||X.prac&&(X.prac.pul||X.E.v>.03)||X.E.v>.03&&!X.hoja); X.abrazo = junta;
  for(const m of [a,p]){ const o = m===a?p:a, ac = P.act[m.q]; let g;
    if(junta) g = "abrazar"; else if(s){ if(m.turno) g = m.turno; else { m.reacT = (m.reacT||0)+X.dt; g = m.reacT>m.reacEn?m.reac:"quieta"; if(m.reacT>m.reacEn && m.emoR) m.emo = m.emoR; } } else { g = GESTOS[ac.acc]?ac.acc:ALIAS[ac.acc]||"quieta"; if(!X.tarea) m.emo = ac.emo; m.obj = ac.obj; }
    if(m===a && !junta && (X.tarea||X.prac)) g = X.prac&&!X.prac.pul?"quieta":"empujar"; if(X.tarea && m===p && !s) g = "quieta";
    if(X.prac && X.prac.fin) g = m===a?"celebrar":"aplaudir";
    ponGesto(m,g); m.boca = ac.ab;
    /* mirada: a quien habla, a la otra o al objeto */
    const mirX = X.tarea||X.prac?X.ox:s&&!m.turno?(X.habla==="cosa"?X.ox:X.habla==="N"?m.x+Math.sin(X.t)*60:o.x):s&&m.turno?(["senalar","mirar","tocar","agachada","empujar","tirar"].includes(g)||lista([0,1,0],X.n)&&X.asa.lado<0?X.ox:o.x):lista([o.x,X.ox,o.x],Math.floor(X.t/2.3)+(m===a?1:0)); const dd = junta?o.x-m.x:mirX-m.x; m.dir = dd>=0?1:-1; m.mir = [cl(dd/90,-1.1,1.1)*(m.emo==="pensar"?.4:1),0];
    /* sitio */
    let Xq = m===a?X.casa[0]:X.casa[1]; m.vmax = 155; if(junta){ const c = X.asa.lado<0?(X.casa[0]+X.casa[1])/2:X.casa[1]-4; Xq = c+(m===a?1:-1)*33; }
    m.X = Xq; m.meta = m.meta2 = null; m.sudor = 0; m.agarre = "pla"; m.incl = 0; }
  if(junta){ for(const m of [a,p]){ const o = m===a?p:a; if(Math.abs(a.x-p.x)<92){ const l = Math.sign(o.x-m.x)||1; m.meta = [o.x-l*2,-90-o.alt]; m.meta2 = [o.x-l*6,-74-o.alt]; m.agarre = "pla"; } } }
  /* sale corriendo de plano y vuelve */
  if(X.fuga){ const f = X.fuga, m = f.m; f.f += X.dt; m.vmax = 330; const sal = X.asa.lado<0?-330:430; m.X = f.f<1.5?sal:f.f<1.52?sal:(m===a?X.casa[0]:X.casa[1]); if(f.f>1.5 && f.f-X.dt<=1.5) m.x = sal; if(f.f>3.4) X.fuga = null; }
  if(X.paseo){ const f = X.paseo, m = f.m; f.t += X.dt; const casa = m===a?X.casa[0]:X.casa[1]; if(X.asa===ASA.puerta) m.X = X.ox-8; else m.X = casa+X.asa.lado*46; if(!s || f.s&&f.s!==s || f.t>4) X.paseo = null; f.s = s; }
}
/* agarrar el objeto: ir, coger, coger impulso, mover con esfuerzo, golpe final y soltar */
function obra(dt){ const a = X.m[X.al], E = X.E, S = X.asa, T = X.tarea, pr = X.prac, v = cl(X.vv.x,0,1), pon = ()=>{ if(X.cosa==="abrazometro"){ a.agarre = "pla"; if(Math.abs(a.x-X.m[X.pr].x)<80){ a.ik.x = Math.max(a.ik.x,.5); return true; } return false; } const h = S.a(v), h2 = S.b&&S.b(v), hx = X.ox+h[0]; a.X = (S.cuerpo!=null?X.ox+S.cuerpo:hx)+S.lado*(mez(44,36,cl((-h[1]-112)/40,0,1))+Math.sin(rad(cl(15+a.incl*.7,0,34)))*46); a.dir = -S.lado; if(S.lejos) a.X = X.ox+S.lado*(S.w+48); a.vmax = 210; const cerca = Math.abs(a.x-a.X)<26 && Math.abs(a.f)>.6; if(cerca){ a.meta = S.lejos&&S===ASA.tele?[a.x+42,-108]:S.lejos?[a.x+38,-108]:[hx,h[1]]; if(h2 && !S.lejos) a.meta2 = [X.ox+h2[0],h2[1]]; a.agarre = ["armario","nevera","basura","maleta","estanteria","funda","vater","hacercama","tuper"].includes(X.cosa)?"pla":"puño"; const alto = -h[1]; a.M.hy.va(cl((104-alto)*.42,0,30),dt); if(alto>150) a.M.hy.x = Math.min(a.M.hy.x,-3); } return cerca; };
  a.util = X.cosa==="planta"?(T||pr||X.riega>0?"regadera":null):X.cosa==="sofa"&&!T&&!pr&&E.v>.97||X.cosa==="tele"&&(T||pr)?"mando":null; if(X.cosa==="planta") a.vierte = mez(a.vierte||0,(T&&T.f>=2&&T.f<4)||(pr&&pr.pul)||X.riega>0&&X.riega<1.25?1:0,Math.min(1,dt*7)); if(X.riega>0){ X.riega -= dt; a.dir = -S.lado; a.meta = [a.x+38,-100]; ponGesto(a,"ofrecer"); }
  if(a.vierte>.6 && (X.aguaT = (X.aguaT||0)-dt)<0){ X.aguaT = .05; X.part.push({ k:"gota", x:a.x+80, y:-72, vx:azar(20,60), vy:azar(-10,30), g:560, t:0, v:.5, r:azar(2.6,4) }); }
  if(T){ T.t += dt; const asido = pon(); if(X.cosa!=="abrazometro") ponGesto(a,"empujar"); const baja = T.m<T.v0, D = baja?.42:.85;
    if(T.f===0){ if((asido && a.ik.x>.86) || T.t>2.6){ T.f = 1; T.t = 0; a.emo = "decidida"; X.osq.v += 1.6; Son.fx("tic"); } }
    else if(T.f===1){ a.incl = -20*sua(T.t/.24)*(baja?-1:1); if(T.t>.26){ T.f = 2; T.t = 0; } }
    else if(T.f===2){ const k = cl(T.t/D,0,1), e = baja?sua(k):k<.55?k*.42:.231+(1-Math.pow(1-(k-.55)/.45,3))*.769; a.incl = baja?-14:4+Math.sin(X.t*34)*(k<.55?2.2:0)+k*7; a.sudor = !baja&&k<.6?1:0; a.emo = k<.55?"dolor":"decidida"; E.v = E.m = mez(T.v0,T.m,e); X.otil.va(-S.lado*(k<.55?-1.6:2.4)*(baja?-1:1),dt); if((T.tic = (T.tic||0)+dt)>.13){ T.tic = 0; Son.fx("tic"); } if(k>=1){ T.f = 3; T.t = 0; const h = S.a(T.m), lleno = T.m>.985; golpe(X.ox+h[0],h[1],lleno); polvo(X.ox,0,lleno?9:4); X.osq.v += lleno?6.4:3.2; X.otil.v += -S.lado*(lleno?46:20); a.sq.v += 2.6; X.golpeZ.v += lleno?.9:.4; if(lleno){ rotulo(X.ox-S.lado*8,-X.C.alto-16,S.ono); Son.fx("bien"); X.m[X.pr].vy = -150; X.m[X.pr].emo = "sorpresa"; a.emo = "feliz"; } else { Son.fx(baja?"mal":"corte"); a.emo = baja?"sorpresa":"feliz"; } } }
    else if(T.t>.5) X.tarea = null; }
  else if(pr && !pr.fin){ if(pr.pul || E.v>.03){ pon(); a.incl = pr.pul?3+E.v*7+Math.sin(X.t*36)*(1+E.v*1.6):-16; a.sudor = pr.pul&&E.v>.25?1:0; a.emo = pr.pul?(E.v>.88?"dolor":"decidida"):"sorpresa"; if(pr.pul) X.otil.va(S.lado*(1.4+Math.sin(X.t*30)*.8),dt); } } }

/* ================= Un fotograma (lo llama alta(), arriba, en el sitio del objeto) ================= */
function cuadro(c, P, b, C, E, o){
  if(!X) return false; P.grupo.x = P.grupo.v = 0; b.x = b.hx; X.P = P; X.b = b; X.C = C; X.E = E; X.ox = b.x; P.act.Vale.vis = P.act.Achi.vis = 0; P.esc = c.canvas.clientWidth/W || 1;
  let dt = X.t===null?0:cl(P.t-X.t,0,.1); X.t = P.t; X.dt = dt; const n = Math.max(1,Math.ceil(dt/.0085));
  if(dt>0){ if(!X.tarea && !X.prac) E.v += cl(E.m-E.v,-dt*2.2,dt*2.2); reparte(); const h = dt/n; for(let i=0;i<n;i++){ X.vv.va(E.v,h); obra(h); for(const q of [X.al,X.pr]) mueve(X.m[q],h);
      const e = b.emo0||b.emo, hab = b.hab>0; X.otil.va(e==="enfado"&&hab?Math.sin(X.t*31)*1.5:e==="risa"&&hab?Math.sin(X.t*17)*2.4:e==="dolor"?Math.sin(X.t*25)*1.4:e==="miedo"?Math.sin(X.t*38)*1.2:Math.sin(X.t*1.3)*.4,h); X.osq.va((e==="triste"?.05:e==="sorpresa"&&hab?-.09:0)-(o.ab||0)*.06+Math.sin(X.t*2.3)*.008,h);
      const ay = X.oy; if(hab && ["feliz","risa","amor"].includes(e) && X.oy===0 && (X.brT = (X.brT||0)-h)<0){ X.brT = .42; X.ovy = -120; X.osq.v -= 2.2; } X.ovy += 900*h; X.oy = Math.min(0,X.oy+X.ovy*h); if(X.oy===0){ if(ay<0){ X.osq.v += 3; polvo(X.ox,0,3); } X.ovy = 0; } }
    camara(dt); X.obs.va(o.ab||0,dt); }
  for(const q of ["Vale","Achi"]){ P.act[q].x = P.act[q].xAnt = X.m[q].x; }
  c.save(); if(b.dir<0) c.scale(-1,1);
  const S = X.asa, mira = X.habla==="al"||X.tarea||X.prac?X.m[X.al].x:X.habla==="pr"?X.m[X.pr].x:lista([X.m[X.al].x,X.m[X.pr].x],Math.floor(X.t/1.9)); X.omx = mez(X.omx||0,cl((mira-X.ox)/80,-1,1),Math.min(1,dt*7));
  c.save(); c.translate(0,X.oy); c.rotate(rad(X.otil.x)); const sq = cl(X.osq.x,-.16,.2); c.scale(1+sq*.8,1-sq); C.d(c,P.t,cl(X.vv.x,0,1),{ ...o, emo:b.emo0||b.emo, mx:X.omx, my:X.tarea?.3:0 }); c.restore();
  c.translate(-b.x,0); const orden = [X.pr,X.al]; for(const ps of [1,2]) for(const q of orden) dibuja(c,X.m[q],ps); chispas(c,dt); c.restore(); return true; }

/* ================= Lo que usa la lección ================= */
function abre({ peli, al, pr, cosa }){ const S = ASA[cosa]; A.prepararCabeza("Vale"); A.prepararCabeza("Achi");
  X = { P:peli, al, pr, cosa, asa:S, ox:104, C:{ alto:180 }, b:{ emo:"normal" }, t:null, dt:0, m:{}, part:[], vv:new Muelle(0,5.4,.5), osq:new Muelle(0,3.6,.26), otil:new Muelle(0,4.2,.24), obs:new Muelle(0,5,1), golpeZ:new Muelle(0,5,.6), oy:0, ovy:0, cam:{ x:42, y:0, z:1 }, pl:"general", plT:0, corteT:-9, n:Math.floor(azar(0,9)), sub:null };
  coloca(); /* la cámara es nuestra: el motor lee la posición, pero no la mueve */
  const cam = {}, C = X.cam, yo = X; for(const [k,f] of [["x",()=>C.x],["y",()=>C.y],["z",()=>C.z*(1+yo.golpeZ.x*.12)],["r",()=>0]]) Object.defineProperty(cam,k,{ get:f, set(){} }); peli.cam = cam; }
function coloca(){ const S = X.asa, a = X.ox+S.lado*(S.w+44), p = S.lado<0?a-100:X.ox-S.w-44; X.casa = [a,p]; X.m[X.al] = nuevaMascota(X.al,a,-S.lado); X.m[X.pr] = nuevaMascota(X.pr,p,1); X.m[X.pr].puntero = 1; }
/* vuelve a empezar la escena; entrar = llegan andando desde fuera */
function escena(plan="general", entrar){ if(!X) return; X.tarea = X.prac = X.fuga = X.paseo = null; X.abrazo = false; X.sub = null; X.habla = null; X.hoja = null; X.birretes = false; X.part = []; X.vv.x = X.E?X.E.v:0; X.vv.v = 0; if(entrar){ coloca(); const S = X.asa; X.m[X.al].x = X.casa[0]+S.lado*170; X.m[X.pr].x = X.casa[1]-170; } plano(plan); X.cortar = 1; X.corteT = -9; }
Object.assign(window,{ TUanim:{ abre, fija(v){ if(X){ X.vv.x = v; X.vv.v = 0; if(X.E) X.E.v = X.E.m = v; } }, cierra(){ X = null; }, cuadro, escena, plano, GESTOS, ASA,
  hacer(v){ if(X && X.E){ X.tarea = { m:v, v0:X.E.v, f:0, t:0 }; X.sub = null; plano("obra",true); } }, ocupada:()=>!!(X&&X.tarea),
  practica(si){ if(X) X.prac = si?{ pul:false, fin:false }:null; return X&&X.prac; }, hoja(y){ if(X) X.hoja = y; }, birretes(s){ if(X) X.birretes = s; }, riega(){ if(X){ X.riega = 1.6; X.pl!=="general" && plano("general"); } }, remate(){ if(!X) return; const S = X.asa, h = S.a(1); X.osq.v += 6.4; X.otil.v -= S.lado*46; golpe(X.ox+h[0],h[1],1); polvo(X.ox,0,9); rotulo(X.ox-S.lado*8,-X.C.alto-16,S.ono); X.golpeZ.v += .9; }, resbala(){ if(!X) return; const a = X.m[X.al]; a.vx += X.asa.lado*150; a.vy = -130; X.osq.v -= 3; X.otil.v += X.asa.lado*26; }, get estado(){ return X; } } });
})();
