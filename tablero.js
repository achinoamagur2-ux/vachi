/* =====================================================================
   Vachi · Metas como tablero
   Un mapa ilustrado con un camino de casillas. Vale y Achi (sus mascotas)
   avanzan juntas con los puntitos que ganan; cada meta es una parada.
   Más opciones: emoji, tipo, fecha, nota, sorpresa, dado de la suerte
   diario y álbum de metas logradas.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), dados: {} });
})();

(function(){
const TIPOS = [["capricho","🎁","Capricho"],["cita","🍣","Cita"],["viaje","✈️","Viaje"],["casa","🏡","Para casa"],["experiencia","🎟️","Experiencia"],["reto","💪","Reto"]];
const EMOS = ["🎁","🍣","🍕","🍿","🎬","💆‍♀️","🛍️","✈️","🏖️","⛰️","🏕️","🎡","🎢","🎤","🎨","🧁","🍷","🌹","🏡","🪴","🐶","🎮","📚","💍"];
/* ---------- Motor del tablero 2.5D (isométrico) · v3 ----------
   Un viaje en zigzag por ocho zonas: nuestro barrio, el parque,
   Valparaíso, Torres del Paine, Tel Aviv, Jerusalén, el Mar Muerto y
   las estrellas. Bloques con luz y sombra, fondo con paralaje,
   partículas por zona y las mascotas caminando casilla a casilla. */
const TW = 64, TH = 32, PROF = 13, TRAMO = 5, ANCHO = 360, X0 = 100; let NZ = 8;
let anim = null;
const ZONAS = [
  { id:"barrio", n:["Nuestro","barrio"], f:"🏡", suelo:["#e3f3c9","#cde9ad"], top:["#fff8e8","#ffeccc"], izq:"#efcf94", der:"#d6ac68", deco:["casa","farola","arbol","flores","casa","arbol"], hueco:["casa","flores"], hito:"casa", fondo:"colinas", part:"petalo" },
  { id:"parque", n:["El","parque"], f:"🌳", suelo:["#c9ecb1","#acdc8f"], top:["#f1fbe6","#def4c9"], izq:"#a6d98a", der:"#82bd66", deco:["arbol","flores","arbol","banco","flores","arbol"], hueco:["estanque","arbol"], hito:"estanque", fondo:"bosque", part:"mariposa" },
  { id:"valpo", n:["Valparaíso",""], f:"🇨🇱", suelo:["#f8e0bd","#efcf9f"], top:["#fff3e6","#ffe6d2"], izq:"#f2b98f", der:"#dd9a6a", deco:["valpo","farola","flores","valpo","barco"], hueco:["valpo","ascensor"], hito:"ascensor", fondo:"andes", part:"gaviota", mar:1 },
  { id:"paine", n:["Torres del","Paine"], f:"🇨🇱", suelo:["#d7e6d5","#c0d7c0"], top:["#f6f9fb","#e8f0f4"], izq:"#b4c7d3", der:"#91a9b9", deco:["lenga","roca","guanaco","lenga","pino"], hueco:["torres","lago"], hito:"torres", fondo:"cumbres", part:"copo" },
  { id:"tlv", n:["Tel","Aviv"], f:"🇮🇱", suelo:["#fff0c8","#ffe2a3"], top:["#ffffff","#f7f3ea"], izq:"#e9d9b6", der:"#cfbb90", deco:["palmera","sombrilla","bauhaus","palmera","surf"], hueco:["bauhaus","palmera"], hito:"bauhaus", fondo:"skyline", part:"gaviota", mar:1 },
  { id:"jeru", n:["Jerusalén",""], f:"🇮🇱", suelo:["#f1dfb8","#e6cd9b"], top:["#fbf1dc","#f4e4c2"], izq:"#dcc08a", der:"#c4a46a", deco:["olivo","muralla","olivo","roca","olivo"], hueco:["cupula","muralla"], hito:"cupula", fondo:"ciudad", part:"polvo" },
  { id:"muerto", n:["Mar","Muerto"], f:"🇮🇱", suelo:["#f6d29c","#eebf7e"], top:["#fffdf7","#f7efe2"], izq:"#e8c99a", der:"#cfa978", deco:["duna","sal","camello","palmera","sal"], hueco:["oasis","duna"], hito:"oasis", fondo:"moab", part:"calor", mar:2 },
  { id:"cielo", n:["Las","estrellas"], f:"✨", suelo:["#3a2d63","#2a1f52"], top:["#f1ecff","#e3d9ff"], izq:"#b3a2f0", der:"#8a74de", deco:["estrella","nube","estrella"], hueco:["luna","planeta"], hito:"luna", fondo:"nebulosa", part:"fugaz" }
];
const rnd = s => { const x = Math.sin(s*999.7+.31)*43758.5453; return x - Math.floor(x); };

/* Puntos por casilla según la meta más cara (40–58 casillas) */
function escala(){
  const act = S.metas.filter(m=>!m.canjeada), max = Math.max(100, ...act.map(m=>m.costo));
  const pps = Math.max(5, Math.ceil(max/112/5)*5);
  return { pps, n: Math.max(NZ*8, Math.ceil(max/pps)+4) };
}
let GEO = { n:0 };
function geometria(n){
  if(GEO.n===n) return GEO;
  const pts = []; let c = 0, r = 0;
  for(let i=0;i<n;i++){ if(i>0){ if(Math.floor((i-1)/TRAMO)%2===0) c++; else r++; } pts.push([c,r]); }
  const H = n*TH/2 + 250, Y0 = H - 74;
  GEO = { n, H, Y0, pts: pts.map(([c,r])=>[X0 + (c-r)*TW/2, Y0 - (c+r)*TH/2]) };
  return GEO;
}
const pos = i => GEO.pts[Math.max(0, Math.min(GEO.n-1, Math.round(i)))];
const zonaDe = (i, n) => Math.min(NZ-1, Math.floor(i / (n/NZ)));
const inicioZona = (k, n) => Math.round(k*n/NZ);

/* ---------- Ilustraciones ---------- */
const OL = `stroke="#1e1528" stroke-width="1.5" stroke-linejoin="round"`;
const sombra = (rx, ry) => `<ellipse cx="4" cy="3" rx="${rx}" ry="${ry}" fill="#1e152826"/>`;
const caja = (w, h, alto, pared, techo, k) => { // caja isométrica (edificio) con base en 0,0
  const a = w/2, b = h/2;
  return `<path d="M${-a} ${-b*0} L0 ${b} L0 ${b-alto} L${-a} ${-alto}Z" fill="${pared}" ${OL}/>
    <path d="M0 ${b} L${a} 0 L${a} ${-alto} L0 ${b-alto}Z" fill="${pared}" ${OL} style="filter:brightness(.82)"/>
    <path d="M0 ${-b-alto} L${a} ${-alto} L0 ${b-alto} L${-a} ${-alto}Z" fill="${techo||pared}" ${OL} style="filter:brightness(1.08)"/>`; };
const D = {
  arbol:(s,k)=>`${sombra(17,6)}<rect x="-3" y="-18" width="6" height="20" rx="2" fill="#9a6640" ${OL}/>
    <circle cx="-8" cy="-24" r="11" fill="#4eae63" ${OL}/><circle cx="8" cy="-26" r="11" fill="#45a35c" ${OL}/><circle cy="-37" r="12.5" fill="#63c473" ${OL}/>
    <circle cx="-5" cy="-41" r="4.5" fill="#ffffff55"/><circle cx="-11" cy="-27" r="3" fill="#ffffff33"/>${k%3===0?`<circle cx="6" cy="-30" r="2.4" fill="#ff7a8a"/><circle cx="-2" cy="-24" r="2.4" fill="#ff7a8a"/>`:""}`,
  pino:()=>`${sombra(13,5)}<rect x="-3" y="-10" width="6" height="12" fill="#7a4e2e" ${OL}/><path d="M0 -52 L16 -24 H-16Z" fill="#2f8a5d" ${OL}/><path d="M0 -42 L21 -8 H-21Z" fill="#287a52" ${OL}/><path d="M0 -52 L6 -41 L0 -38 L-6 -41Z" fill="#fff"/><path d="M-21 -8 H21" stroke="#ffffff88" stroke-width="2"/>`,
  lenga:(s,k)=>`${sombra(15,5)}<path d="M0 0 Q-2 -12 2 -22" stroke="#6b4429" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="2" cy="-30" rx="17" ry="12" fill="${["#e2753f","#d9583a","#f0a04b"][k%3]}" ${OL}/><ellipse cx="-4" cy="-34" rx="6" ry="4" fill="#ffffff44"/>`,
  casa:(s,k)=>{ const pared = ["#ffd9e4","#e5dcff","#fff1b8","#cfeeff"][k%4], techo = ["#f0508c","#7c5cff","#ff9f43","#4fa3ff"][k%4];
    return `${sombra(27,9)}<path d="M-22 -10 L0 1 L0 -21 L-22 -32Z" fill="${pared}" ${OL}/><path d="M0 1 L22 -10 L22 -32 L0 -21Z" fill="${pared}" ${OL} style="filter:brightness(.85)"/>
    <path d="M-25 -31 L0 -18 L0 -40 L-12 -52Z" fill="${techo}" ${OL}/><path d="M0 -18 L25 -31 L13 -46 L-12 -52 L0 -40Z" fill="${techo}" ${OL} style="filter:brightness(.8)"/>
    <path d="M7 -9 L13 -12 L13 -22 L7 -19Z" fill="#7a4a2b" ${OL}/><path d="M-16 -17 L-8 -13 L-8 -21 L-16 -25Z" fill="#fff2a8" ${OL} class="tb-ventana"/><path d="M-14 -50 v-8 h5 v6" fill="#b5654a" ${OL}/>`; },
  farola:()=>`<ellipse cy="1" rx="6" ry="2.5" fill="#1e152826"/><rect x="-1.6" y="-34" width="3.2" height="35" fill="#3d3350"/><circle cy="-37" r="5" fill="#ffe27a" ${OL}/><circle cy="-37" r="14" fill="#ffe27a2e" class="tb-luz"/>`,
  flores:(s,k)=>[[-8,0],[0,-3],[8,1],[-3,4]].map(([a,b],j)=>`<path d="M${a} ${b} v-9" stroke="#3e9a6a" stroke-width="1.6"/><circle cx="${a}" cy="${b-11}" r="3.6" fill="${["#f0508c","#ffd36b","#7c5cff","#ff7a8a","#fff"][(k+j)%5]}" ${OL}/>`).join(""),
  banco:()=>`<ellipse cy="2" rx="16" ry="4" fill="#1e152826"/><path d="M-14 -6 L14 -6 L14 -2 L-14 -2Z" fill="#c98a55" ${OL}/><path d="M-14 -14 L14 -14 L14 -10 L-14 -10Z" fill="#c98a55" ${OL}/><path d="M-11 -2 v4 M11 -2 v4" stroke="#1e1528" stroke-width="2"/>`,
  estanque:()=>`<ellipse rx="36" ry="16" fill="#5fb6e6" ${OL}/><ellipse rx="28" ry="11" fill="#9fd9f6"/><path d="M-16 -2 q5 -3 10 0 M4 4 q5 -3 10 0" stroke="#fff" stroke-width="1.6" fill="none" class="tb-brillo"/><ellipse cx="12" cy="-3" rx="6" ry="2.6" fill="#5cc26f" ${OL}/><circle cx="13" cy="-5" r="2" fill="#ff7a8a"/><g class="tb-pato"><path d="M-12 -4 q2 -6 7 -3 l3 -1 -1 3 q-1 4 -9 1z" fill="#fff" ${OL}/></g>`,
  /* Chile */
  valpo:(s,k)=>{ const cs = ["#ffcf3f","#4fa3ff","#f0508c","#22b07d","#ff9f43","#9b7bff"]; let h = `${sombra(30,10)}<path d="M-30 4 Q0 -30 30 4Z" fill="#c9a37a" ${OL}/>`;
    [[-16,-6,22,16],[4,-10,26,18],[-6,-22,20,15],[14,-26,18,14]].forEach(([x,y,al,w],j)=>{ const c = cs[(k+j)%cs.length]; h += `<g transform="translate(${x} ${y})">${caja(w, w/2, al, c, ["#e0503c","#c54630"][j%2], k)}<path d="M-3 ${-al+3} v5 h3 v-6.5z" fill="#fff" opacity=".85"/></g>`; }); return h; },
  ascensor:()=>`${sombra(30,9)}<path d="M-30 6 L22 -40" stroke="#5a4a3a" stroke-width="5"/><path d="M-30 6 L22 -40" stroke="#c9a37a" stroke-width="2" stroke-dasharray="3 3"/>
    <g class="tb-funi"><g transform="translate(-6 -18) rotate(-41)"><rect x="-9" y="-11" width="18" height="12" rx="2" fill="#e0503c" ${OL}/><rect x="-6" y="-8" width="5" height="4" fill="#fff8d6"/><rect x="1" y="-8" width="5" height="4" fill="#fff8d6"/></g></g>
    <g transform="translate(26 -40)">${caja(20,10,16,"#ffcf3f","#e0503c")}</g>`,
  barco:()=>`<g class="tb-mece"><path d="M-14 0 L14 0 L9 7 L-9 7Z" fill="#e0503c" ${OL}/><path d="M0 0 V-22 L12 -4Z" fill="#fff" ${OL}/><path d="M-2 -18 L-12 -3 H-2Z" fill="#fff" ${OL}/></g>`,
  torres:()=>`<ellipse cx="0" cy="12" rx="46" ry="12" fill="#45c1c8" ${OL}/><ellipse cx="-6" cy="11" rx="30" ry="6" fill="#8fe3e6"/>
    <path d="M-34 6 L-24 -46 L-18 -60 L-12 -44 L-8 -20 L-2 -66 L4 -78 L10 -60 L14 -30 L20 -58 L26 -70 L31 -50 L38 6Z" fill="#7f8c9c" ${OL}/>
    <path d="M-24 -46 L-18 -60 L-14 -50 Z M-2 -66 L4 -78 L8 -64 L3 -60Z M20 -58 L26 -70 L29 -56Z" fill="#fff"/><path d="M-34 6 L-20 -16 L-6 -4 L10 -20 L24 -6 L38 6Z" fill="#5c6a7a" opacity=".6"/>
    <path d="M-38 10 q8 -4 16 0 q8 4 16 0" stroke="#fff" stroke-width="1.5" fill="none" class="tb-brillo"/>`,
  lago:()=>`<ellipse rx="34" ry="14" fill="#45c1c8" ${OL}/><ellipse cx="-4" rx="24" ry="8" fill="#8fe3e6"/><path d="M-14 0 q5 -3 10 0" stroke="#fff" stroke-width="1.6" fill="none" class="tb-brillo"/>`,
  guanaco:()=>`<ellipse cy="1" rx="12" ry="3" fill="#1e152826"/><path d="M-9 0 v-10 M-5 0 v-10 M5 0 v-10 M9 0 v-10" stroke="#8a5a36" stroke-width="2"/><ellipse cy="-12" rx="12" ry="6" fill="#c98a55" ${OL}/><path d="M9 -14 L13 -30 L18 -30 L17 -26 L14 -25 L13 -14Z" fill="#c98a55" ${OL}/><ellipse cy="-9" rx="8" ry="3" fill="#f3e0c4"/><circle cx="15.5" cy="-28" r=".9" fill="#1e1528"/>`,
  /* Israel */
  bauhaus:(s,k)=>`${sombra(28,9)}<g>${caja(44,22,38,"#fbf8f2","#ffffff")}</g>${[8,18,28].map(y=>`<path d="M-21 ${-y+2} L0 ${-y+12} L21 ${-y+2}" stroke="#b9b0a0" stroke-width="2" fill="none"/>`).join("")}
    <path d="M2 ${-30} q10 -6 18 -9 v8 q-8 3 -18 9z" fill="#ffffff" ${OL}/><path d="M-18 -18 L-8 -13 L-8 -24 L-18 -29Z" fill="#8fd3ff" ${OL}/>`,
  surf:(s,k)=>`<g transform="rotate(-12)"><ellipse cy="-16" rx="5" ry="18" fill="${["#4fa3ff","#f0508c","#ffd36b"][k%3]}" ${OL}/><path d="M0 -32 V0" stroke="#fff" stroke-width="1.5"/></g>`,
  olivo:(s,k)=>`${sombra(15,5)}<path d="M0 0 Q-4 -8 2 -14 Q6 -18 0 -22" stroke="#6b4e3a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-30" rx="17" ry="11" fill="#93a86a" ${OL}/><ellipse cx="-6" cy="-33" rx="7" ry="4" fill="#b9c98e"/><circle cx="6" cy="-28" r="1.8" fill="#3d4a2a"/><circle cx="-2" cy="-25" r="1.8" fill="#3d4a2a"/>`,
  muralla:()=>`${sombra(34,8)}<path d="M-34 0 L-34 -24 L34 -24 L34 0Z" fill="#e8cf98" ${OL}/>${[-30,-18,-6,6,18,30].map(x=>`<rect x="${x-4}" y="-30" width="8" height="7" fill="#e8cf98" ${OL}/>`).join("")}
    <path d="M-8 0 V-12 A8 8 0 0 1 8 -12 V0Z" fill="#7a5a3a" ${OL}/>${[-26,-14,14,26].map(x=>`<path d="M${x-6} -8 h12 M${x-3} -16 h12" stroke="#c9ad74" stroke-width="1"/>`).join("")}`,
  cupula:()=>`${sombra(30,9)}<path d="M-26 0 L-26 -22 L-13 -30 L13 -30 L26 -22 L26 0Z" fill="#7fb3e6" ${OL}/><path d="M-26 -22 L-13 -30 L13 -30 L26 -22Z" fill="#f4f1e8" ${OL}/>
    ${[-20,-8,4,16].map(x=>`<rect x="${x}" y="-18" width="5" height="9" rx="2.5" fill="#1e4f86" opacity=".6"/>`).join("")}<rect x="-12" y="-38" width="24" height="9" fill="#5f96d0" ${OL}/>
    <path d="M-14 -38 A14 15 0 0 1 14 -38Z" fill="url(#tb-oro)" ${OL}/><path d="M-6 -48 q3 -4 6 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><path d="M0 -53 v-6" stroke="#c9961d" stroke-width="2"/><circle cy="-60" r="2" fill="#ffd36b"/>`,
  duna:(s,k)=>`<path d="M-34 2 Q-12 -22 6 -8 Q18 -18 34 2Z" fill="${["#f0b770","#e8a85e"][k%2]}" ${OL}/><path d="M-20 -6 Q-8 -16 2 -8" stroke="#fff3d6" stroke-width="2" fill="none" opacity=".7"/>`,
  sal:()=>`<ellipse cy="1" rx="14" ry="4" fill="#9fe3e0"/><path d="M-10 0 Q-10 -10 -4 -12 Q0 -18 5 -11 Q11 -9 10 0Z" fill="#fffdf6" ${OL}/><path d="M-4 -8 q3 -2 6 0" stroke="#d9d2c4" stroke-width="1.2" fill="none"/>`,
  camello:()=>`<ellipse cy="1" rx="16" ry="3.5" fill="#1e152826"/><path d="M-10 0 v-12 M-5 0 v-12 M6 0 v-12 M11 0 v-12" stroke="#a8744a" stroke-width="2.2"/><path d="M-14 -11 Q-12 -26 -4 -20 Q0 -30 8 -20 Q12 -13 12 -11Z" fill="#d49a5c" ${OL}/><path d="M11 -14 L17 -26 L22 -25 L20 -22 L16 -21 L14 -13Z" fill="#d49a5c" ${OL}/>`,
  oasis:()=>`<ellipse rx="34" ry="13" fill="#5ccfd2" ${OL}/><ellipse cx="-4" cy="-1" rx="22" ry="7" fill="#a6eee8"/>${D.palmera(1,0).replace(/<g/,'<g transform="translate(22 -2) scale(.8)"')}`,
  palmera:()=>`${sombra(14,5)}<path d="M0 0 Q-6 -24 4 -46" stroke="#a8744a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M0 0 Q-6 -24 4 -46" stroke="#1e1528" stroke-width="1.1" fill="none" stroke-dasharray="3 4"/>
    <g class="tb-hojas" transform="translate(4 -46)">${[-160,-120,-75,-35,5].map(a=>`<path d="M0 0 Q${Math.cos(a*Math.PI/180)*14} ${Math.sin(a*Math.PI/180)*14-9} ${Math.cos(a*Math.PI/180)*27} ${Math.sin(a*Math.PI/180)*27+7}" stroke="#3faa5f" stroke-width="5.5" fill="none" stroke-linecap="round"/>`).join("")}<circle r="3.5" fill="#7a4e2e"/></g>`,
  sombrilla:(s,k)=>`<ellipse cy="2" rx="12" ry="4" fill="#1e152826"/><path d="M0 2 V-26" stroke="#3d3350" stroke-width="2"/><path d="M-18 -24 Q0 -42 18 -24 Z" fill="${["#f0508c","#4fa3ff","#ff9f43"][k%3]}" ${OL}/><path d="M-6 -24 Q0 -42 6 -24Z" fill="#fff"/><rect x="-14" y="-2" width="16" height="5" rx="2" fill="#fff" ${OL}/>`,
  roca:()=>`<ellipse cy="1" rx="12" ry="4" fill="#1e152826"/><path d="M-11 0 L-8 -9 L0 -13 L9 -8 L11 0Z" fill="#b9b2c4" ${OL}/><path d="M-4 -11 L0 -13 L5 -10 L1 -7Z" fill="#ffffff77"/>`,
  /* Cielo */
  estrella:(s,k)=>`<g class="tb-tw" style="animation-delay:${(k%5)*.4}s"><path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6Z" fill="#ffe27a"/></g>`,
  nube:()=>`<g opacity=".92"><ellipse rx="18" ry="7" fill="#fff"/><ellipse cx="-8" cy="-5" rx="9" ry="7" fill="#fff"/><ellipse cx="6" cy="-7" rx="10" ry="8" fill="#fff"/></g>`,
  luna:()=>`<circle r="22" fill="#ffe9a822"/><circle r="16" fill="#ffe9a8"/><circle cx="6" cy="-4" r="14" fill="#2a1f52"/><circle cx="-7" cy="4" r="2" fill="#f3d27a"/>`,
  planeta:()=>`<circle r="12" fill="#ff9fc0" ${OL}/><ellipse rx="22" ry="5" fill="none" stroke="#ffd36b" stroke-width="2.5" transform="rotate(-18)"/><circle cx="-4" cy="-4" r="3" fill="#ffffff66"/>`
};
function deco(tipo, x, y, k, esc){ const f = D[tipo]; if(!f) return ""; const s = esc || (.85 + rnd(k)*.3); const kk = Math.floor(rnd(k+7)*9);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})${rnd(k+3)<.5&&!["campanil","puente","valpo","ascensor","torres","cupula","bauhaus","muralla","oasis","noria","universidad","saloon","mansion","templo","arcoiris","escalera","dino","rayo"].includes(tipo)?" scale(-1 1)":""}">${f(s,kk)}</g>`; }

/* Fondo lejano de cada zona (capa con paralaje) */
function fondo(z, yt, k){
  const c = { colinas:"#bfe3a0", bosque:"#8fcf86", andes:"#b9a7c9", cumbres:"#a9bccb", skyline:"#d9e6f2", ciudad:"#e8d3a8", moab:"#e9a98f", nebulosa:"#5a3f9a" }[z.fondo];
  const y = yt + 10;
  if(z.fondo==="colinas"||z.fondo==="bosque") return `<path d="M0 ${y+30} Q60 ${y-10} 120 ${y+18} T240 ${y+10} T360 ${y+22} V${y+60} H0Z" fill="${c}" opacity=".8"/>`;
  if(z.fondo==="andes"||z.fondo==="cumbres"||z.fondo==="moab"){ let d = `M0 ${y+40}`; for(let x=0;x<=360;x+=40) d += ` L${x+20} ${y+(z.fondo==="moab"?14:-8)-rnd(x+k)*28} L${x+40} ${y+24+rnd(x+k+1)*10}`;
    return `<path d="${d} V${y+70} H0Z" fill="${c}" opacity=".85"/>${z.fondo!=="moab"?`<path d="${d}" fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-dasharray="10 30"/>`:""}`; }
  if(z.fondo==="skyline"){ let h = ""; for(let x=10;x<360;x+=26){ const al = 20+rnd(x)*50; h += `<rect x="${x}" y="${y+40-al}" width="${16+rnd(x+2)*8}" height="${al+20}" fill="${c}" rx="2"/>`; } return `<g opacity=".9">${h}</g>`; }
  if(z.fondo==="ciudad"){ let h = `<path d="M0 ${y+30} H360 V${y+70} H0Z" fill="${c}"/>`; for(let x=0;x<360;x+=16) h += `<rect x="${x}" y="${y+24}" width="8" height="7" fill="${c}"/>`; h += `<path d="M168 ${y+24} A14 14 0 0 1 196 ${y+24}Z" fill="#e8c35c"/>`; return `<g opacity=".85">${h}</g>`; }
  if(z.fondo==="nebulosa") return `<ellipse cx="240" cy="${y+60}" rx="160" ry="70" fill="url(#tb-neb)"/>`;
  return "";
}
/* Partículas ambientales */
function particulas(z, y0, y1, k){
  let h = ""; const n = z.part==="copo"||z.part==="polvo" ? 9 : 5;
  for(let j=0;j<n;j++){ const x = 20+rnd(k*31+j)*320, y = y0 + rnd(k*17+j)*(y1-y0), d = (rnd(j+k)*4).toFixed(2);
    const el = { petalo:`<path d="M0 0 q3 -4 6 0 q-3 4 -6 0z" fill="#ffb3c6"/>`, mariposa:`<g class="tb-alas"><ellipse cx="-3" rx="3.5" ry="2.4" fill="#ff9fc0"/><ellipse cx="3" rx="3.5" ry="2.4" fill="#ffd36b"/></g>`,
      gaviota:`<path d="M-7 0 q3.5 -4 7 0 q3.5 -4 7 0" stroke="#3d3350" stroke-width="1.6" fill="none"/>`, copo:`<circle r="2" fill="#fff"/>`,
      polvo:`<circle r="1.6" fill="#ffd36b"/>`, calor:`<path d="M0 0 q4 -3 8 0 t8 0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6"/>`,
      fugaz:`<path d="M0 0 L26 -10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` }[z.part];
    h += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="pt-${z.part}" style="animation-delay:-${d}s">${el}</g></g>`; }
  return h;
}

/* ---------- Casillas con luz y volumen ---------- */
function bloque(x, y, zi, alt, extra){
  const p = PROF;
  return `<path d="M${x-28} ${y+8} L${x+4} ${y+24} L${x+36} ${y+8} L${x+4} ${y-8}Z" fill="#1e152822"/>
    <path d="M${x-32} ${y} L${x} ${y+16} L${x} ${y+16+p} L${x-32} ${y+p}Z" fill="url(#tz${zi}i)" ${OL}/>
    <path d="M${x} ${y+16} L${x+32} ${y} L${x+32} ${y+p} L${x} ${y+16+p}Z" fill="url(#tz${zi}d)" ${OL}/>
    <path d="M${x} ${y-16} L${x+32} ${y} L${x} ${y+16} L${x-32} ${y}Z" fill="url(#tz${zi}t${alt})" ${OL}/>
    <path d="M${x-29} ${y} L${x} ${y-14.5} L${x+29} ${y}" stroke="#ffffffb0" stroke-width="1.4" fill="none"/>${extra||""}`;
}
const enSuelo = (x, y, txt, cls) => `<g transform="translate(${x} ${y}) matrix(1,.5,-1,.5,0,0)"><text text-anchor="middle" y="4" class="${cls}">${txt}</text></g>`;
function casillaHTML(i, n, pps, disp, metas){
  const [x,y] = pos(i), zi = zonaDe(i,n), pisada = i>0 && i*pps<=disp;
  if(i===0) return `<g class="cas salida"><path d="M${x-28} ${y+8} L${x+4} ${y+24} L${x+36} ${y+8} L${x+4} ${y-8}Z" fill="#1e152833"/>
    <path d="M${x-32} ${y} L${x} ${y+16} L${x} ${y+30} L${x-32} ${y+14}Z" fill="#3d3350" ${OL}/><path d="M${x} ${y+16} L${x+32} ${y} L${x+32} ${y+14} L${x} ${y+30}Z" fill="#2a2236" ${OL}/>
    <path d="M${x} ${y-16} L${x+32} ${y} L${x} ${y+16} L${x-32} ${y}Z" fill="#1e1528" ${OL}/>${enSuelo(x,y,"SALIDA","t-s")}</g>`;
  const meta = metas.find(m=>m.i===i);
  if(meta) return metaHTML(x, y, meta, disp);
  const sorpresa = i%7===0;
  const marca = pisada ? `<path d="M${x} ${y-10} L${x+20} ${y} L${x} ${y+10} L${x-20} ${y}Z" fill="#ffd36b" opacity=".55"/>` : "";
  return `<g class="cas${pisada?" pisada":""}">${bloque(x, y, zi, i%2, marca)}
    ${sorpresa ? `<g class="tb-flota"><ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="#1e152822"/><path d="M${x} ${y-32} l3.5 7.5 8 .8-6 5.4 1.8 8-7.3-4.2-7.3 4.2 1.8-8-6-5.4 8-.8z" fill="url(#tb-oro)" ${OL}/></g>` : enSuelo(x, y, i*pps, "t-n")}</g>`;
}
function metaHTML(x, y, m, disp){
  const ok = disp>=m.costo, oculta = m.sorpresa && m.de!==yo && !ok, p = 24;
  return `<g class="cas meta${ok?" lista":""}" data-meta="${m.id}" onclick="verMeta('${m.id}')">
    ${ok?`<ellipse cx="${x}" cy="${y+8}" rx="62" ry="30" fill="url(#tb-glow)" class="tb-halo"/>`:""}
    <path d="M${x-36} ${y+12} L${x+6} ${y+34} L${x+48} ${y+12} L${x+6} ${y-10}Z" fill="#1e152830"/>
    <path d="M${x-42} ${y} L${x} ${y+21} L${x} ${y+21+p} L${x-42} ${y+p}Z" fill="#f2b84b" ${OL}/>
    <path d="M${x} ${y+21} L${x+42} ${y} L${x+42} ${y+p} L${x} ${y+21+p}Z" fill="#d08a20" ${OL}/>
    <path d="M${x-42} ${y+8} L${x} ${y+29} L${x+42} ${y+8}" stroke="#fff3c4" stroke-width="1.2" fill="none" opacity=".7"/>
    <path d="M${x} ${y-21} L${x+42} ${y} L${x} ${y+21} L${x-42} ${y}Z" fill="${ok?"url(#tb-oro)":"#fffdf6"}" ${OL}/>
    <path d="M${x} ${y-14} L${x+28} ${y} L${x} ${y+14} L${x-28} ${y}Z" fill="none" stroke="${ok?"#fff":"#f2b84b"}" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M${x+28} ${y-6} V${y-66}" stroke="#1e1528" stroke-width="2.4"/><circle cx="${x+28}" cy="${y-67}" r="2.6" fill="#ffd36b" ${OL}/><path d="M${x+28} ${y-63} l24 8 l-24 8z" fill="${ok?"#22b07d":"#f0508c"}" ${OL} class="bandera"/>
    ${ok&&m.etq?`<g class="tb-rayos" style="transform-origin:${x}px ${y-48}px">${Array.from({length:12},(_,k)=>`<path d="M${x} ${y-48} L${x+Math.cos(k*Math.PI/6)*46} ${y-48+Math.sin(k*Math.PI/6)*46}" stroke="#ffd36b" stroke-width="5" stroke-linecap="round" opacity=".5"/>`).join("")}</g>`:""}
    <g class="tb-flota"><ellipse cx="${x}" cy="${y-4}" rx="14" ry="5" fill="#1e152822"/><circle cx="${x}" cy="${y-48}" r="22" fill="#fff" ${OL}/><circle cx="${x}" cy="${y-48}" r="18" fill="none" stroke="${ok?"#ffd36b":"#f3ecf8"}" stroke-width="3"/><text x="${x}" y="${y-40}" text-anchor="middle" class="t-e">${oculta?"🎀":esc(m.emoji||"🎁")}</text></g>
    ${m.etq===false?"":`<g class="etq"><rect x="${x-54}" y="${y-104}" width="108" height="21" rx="10.5" fill="${ok?"#22b07d":"#1e1528"}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y-89.5}" text-anchor="middle" class="t-l">${ok?(m.nListas>1?`🎁 ¡${m.nListas} para canjear!`:"🎁 ¡A canjear!"):esc(corta(oculta?"Sorpresa":m.titulo))+" · "+m.costo+"⭐"}</text></g>`}</g>`;
}
const corta = t => t.length>14 ? t.slice(0,13).trim()+"…" : t;

/* Degradados por zona (luz desde arriba a la izquierda) */
const tono = (c, f) => { const n = parseInt(c.slice(1),16), r = Math.min(255, Math.round((n>>16)*f)), g = Math.min(255, Math.round((n>>8&255)*f)), b = Math.min(255, Math.round((n&255)*f)); return "#"+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); };
const defsZonas = () => ZONAS.map((z,k)=>`<linearGradient id="tz${k}t0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${z.top[0]}"/><stop offset="1" stop-color="${tono(z.top[0],.93)}"/></linearGradient>
  <linearGradient id="tz${k}t1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${z.top[1]}"/><stop offset="1" stop-color="${tono(z.top[1],.93)}"/></linearGradient>
  <linearGradient id="tz${k}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tono(z.izq,1.06)}"/><stop offset="1" stop-color="${tono(z.izq,.88)}"/></linearGradient>
  <linearGradient id="tz${k}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${z.der}"/><stop offset="1" stop-color="${tono(z.der,.8)}"/></linearGradient>
  <linearGradient id="tz${k}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${z.suelo[1]}"/><stop offset="1" stop-color="${z.suelo[0]}"/></linearGradient>`).join("");

function tableroSVG(){
  const {pps,n} = escala(), disp = disponibles(), G = geometria(n);
  const metas = []; S.metas.filter(m=>!m.canjeada).sort((a,b)=>a.costo-b.costo).forEach(m=>{ let i = Math.min(n-1, Math.max(1, Math.ceil(m.costo/pps))); while(metas.some(x=>Math.abs(x.i-i)<2) && i<n-1) i++; metas.push({...m, i}); });
  { const listas = metas.filter(m=>disp>=m.costo), ult = listas[listas.length-1]; let ultI = -9;
    metas.forEach(m=>{ if(disp>=m.costo){ m.etq = m===ult; if(m.etq){ m.nListas = listas.length; ultI = m.i; } } else { m.etq = m.i-ultI>=4; if(m.etq) ultI = m.i; } }); }
  /* Suelo, mar, fondo lejano y partículas por zona */
  let suelo = "", lejos = "", parts = "", vida = "";
  ZONAS.forEach((z,k)=>{ const i0 = inicioZona(k,n), i1 = inicioZona(k+1,n); const yb = k===0 ? G.H : pos(i0)[1]+34, yt = k===NZ-1 ? 0 : pos(i1)[1]+34;
    const ola = `M0 ${yt} ${Array.from({length:7},(_,j)=>`Q${j*60+30} ${yt+(j%2?-12:12)} ${j*60+60} ${yt}`).join(" ")} V${yb+2} H0Z`;
    if(k<NZ-1) lejos += fondo(z, yt-6, k);
    suelo += `<path d="${ola}" fill="url(#tz${k}s)"/>`;
    if(z.mar){ const c = z.mar===2 ? ["#9fe3e0","#c9f3ee"] : ["#4fb5e8","#8fd3ff"]; const ym = (yt+yb)/2;
      suelo += `<path d="M0 ${yt+14} V${yb-2} H54 Q${36} ${ym} 66 ${yt+14}Z" fill="${c[0]}"/><path d="M0 ${yt+24} V${yb-12} H40 Q24 ${ym} 52 ${yt+24}Z" fill="${c[1]}" opacity=".7"/>
        <path d="M6 ${ym-20} q6 -4 12 0 M10 ${ym+16} q6 -4 12 0" stroke="#fff" stroke-width="2" fill="none" class="tb-brillo"/>`; }
    if(k<NZ-1) suelo += `<path d="M0 ${yt} ${Array.from({length:7},(_,j)=>`Q${j*60+30} ${yt+(j%2?-12:12)} ${j*60+60} ${yt}`).join(" ")}" stroke="#ffffff66" stroke-width="3" fill="none"/>`;
    parts += particulas(z, yt+20, yb-20, k); vida += vivos(z, yt, yb, k); });
  /* Decoración en los bordes y en los huecos del zigzag */
  const objs = [];
  for(let y=G.H-40, k=0; y>60; y-=34, k++){ const i = Math.max(0, Math.min(n-1, Math.round((G.Y0-y)/(TH/2)))), zi = zonaDe(i,n), z = ZONAS[zi];
    if(!z.mar) objs.push([y, deco(z.deco[k%z.deco.length], 20+rnd(k)*26, y, k)]);
    objs.push([y+9, deco(z.deco[(k+2)%z.deco.length], ANCHO-20-rnd(k+3)*26, y+9, k+50)]); }
  const hitoPuesto = {};
  for(let i=TRAMO; i<n; i+=TRAMO){ const [x,y] = pos(i), zi = zonaDe(i,n), z = ZONAS[zi], der = Math.floor((i-1)/TRAMO)%2===0;
    const tipo = i===TRAMO ? "flores" : (!hitoPuesto[zi] ? (hitoPuesto[zi]=1, z.hito) : z.hueco[(i/TRAMO)%z.hueco.length]);
    objs.push([y+20, deco(tipo, x + (der?-122:122), y+22, i, ["torres","estanque","oasis","lago","noria","volcan","arcoiris","dino"].includes(tipo) ? 1 : .8)]); }
  /* Carteles de zona: en el lado libre, siempre dentro */
  const letreros = ZONAS.map((z,k)=>{ const i = inicioZona(k,n)+1; if(i>=n) return ""; const [px,py] = pos(i), lx = px < 180 ? ANCHO-42 : 42;
    const l2 = z.n[1]; return `<g class="tb-letrero" transform="translate(${lx} ${py-8})"><path d="M0 0 V28" stroke="#7a4a2b" stroke-width="3.5"/><ellipse cy="29" rx="8" ry="3" fill="#1e152826"/>
      <rect x="-38" y="${l2?-32:-22}" width="76" height="${l2?32:22}" rx="7" fill="#fff8ea" ${OL}/><rect x="-38" y="${l2?-32:-22}" width="76" height="6" rx="3" fill="${["#f0508c","#22b07d","#4fa3ff","#7f8c9c","#ffb347","#d9a441","#f08a5d","#7c5cff"][k%8]}"/>
      <text y="${l2?-15:-7}" text-anchor="middle" class="t-z">${z.f} ${z.n[0]}</text>${l2?`<text y="-5" text-anchor="middle" class="t-z">${z.n[1]}</text>`:""}</g>`; }).join("");
  const casillas = Array.from({length:n},(_,i)=>[pos(i)[1], casillaHTML(i,n,pps,disp,metas)]);
  const todo = objs.concat(casillas).sort((a,b)=>a[0]-b[0]).map(o=>o[1]).join("");
  return `<svg class="tablero" id="tablero" viewBox="0 0 ${ANCHO} ${G.H}">
    <defs>${defsZonas()}
      <linearGradient id="tb-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffd36b"/><stop offset="1" stop-color="#e5a52a"/></linearGradient>
      <radialGradient id="tb-glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
      <radialGradient id="tb-neb"><stop offset="0" stop-color="#c77dff" stop-opacity=".55"/><stop offset="1" stop-color="#c77dff" stop-opacity="0"/></radialGradient>
      <radialGradient id="tb-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#1e1528" stop-opacity="0"/><stop offset="1" stop-color="#1e1528" stop-opacity=".22"/></radialGradient>
      <linearGradient id="tb-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150f2e"/><stop offset="1" stop-color="#3a2d63"/></linearGradient></defs>
    <rect width="${ANCHO}" height="${G.H}" fill="url(#tb-cielo)"/>
    ${suelo}<g id="tbLejos" opacity=".9">${lejos}</g><g class="tb-vida">${vida}</g>
    <g class="tb-nubes"><g transform="translate(60 ${G.H*.3})">${D.nube()}</g><g transform="translate(250 ${G.H*.55})">${D.nube()}</g><g transform="translate(120 ${G.H*.82})">${D.nube()}</g></g>
    ${todo}${letreros}
    <g id="tbFx"></g><g id="fichas"></g><g id="tbFx2"></g>${parts}
  </svg>`;
}

/* ---------- Fichas: las mascotas caminando ---------- */
let mira = 1, cam = null;
const ficha = (q, x, y, salto, sq) => `<g class="ficha f-${q}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
  <ellipse cx="2" cy="2" rx="${(16 - salto*.4).toFixed(1)}" ry="${(5.5 - salto*.15).toFixed(1)}" fill="#1e152844"/>
  <g transform="translate(0 ${(-salto).toFixed(1)}) scale(${(mira*(2-sq)).toFixed(3)} ${sq.toFixed(3)})"><g class="tb-anda"><svg x="-31" y="-88" width="62" height="90" viewBox="-110 -105 220 320" overflow="visible">${typeof modeloSVG==="function"?modeloSVG(q):""}</svg></g></g>
  <g transform="translate(0 ${(-salto).toFixed(1)})"><rect x="-18" y="6" width="36" height="14" rx="7" fill="${q==="Vale"?"#7c5cff":"#f0508c"}" stroke="#fff" stroke-width="1.6"/><text x="0" y="16" text-anchor="middle" class="t-f">${q}</text></g></g>`;
function colocar(prog, salto, sq){
  const g = document.getElementById("fichas"); if(!g) return;
  const {pps,n} = escala(), i = Math.max(0, Math.min(n-1, prog/pps)), a = Math.floor(i), b = Math.min(n-1, a+1), t = i-a;
  const [x1,y1] = pos(a), [x2,y2] = pos(b), x = x1+(x2-x1)*t, y = y1+(y2-y1)*t;
  if(x2!==x1 && salto>0) mira = x2>x1 ? 1 : -1;
  g.innerHTML = ficha("Vale", x-14, y-3, salto||0, sq||1) + ficha("Achi", x+14, y+5, (salto||0)*.92, sq||1);
  return [x,y];
}
function objetivoCam(y){ const m = document.querySelector(".tb-mapa"), svg = document.getElementById("tablero"); if(!m || !svg) return null; const esc = svg.getBoundingClientRect().height / GEO.H; return { m, esc, t: Math.max(0, y*esc - m.clientHeight*.6) }; }
function camara(y, suave){ const o = objetivoCam(y); if(!o) return; if(suave) o.m.scrollTo({top:o.t, behavior:"smooth"}); else { o.m.scrollTop = o.t; cam = o.t; } }
function seguir(y){ const o = objetivoCam(y); if(!o) return; cam = cam==null ? o.m.scrollTop : cam; cam += (o.t - cam)*.14; o.m.scrollTop = cam; }
function fx(html, ms, delante){ const g = document.getElementById(delante?"tbFx2":"tbFx"); if(!g) return; const el = document.createElementNS("http://www.w3.org/2000/svg","g"); el.innerHTML = html; g.appendChild(el); setTimeout(()=>el.remove(), ms||1800); }
function polvo(x, y){ fx(Array.from({length:5},(_,k)=>`<circle cx="${x+(k-2)*7}" cy="${y+4}" r="3" fill="#fff" class="tb-polvo" style="--dx:${(k-2)*5}px"/>`).join(""), 700); }
function fuegos(x, y){ const cs = ["#ffd36b","#f0508c","#7c5cff","#22b07d","#4fa3ff","#ffffff"];
  for(let b=0;b<4;b++) setTimeout(()=>{ const cx = x+[-60,55,-20,30][b], cy = y-150-[0,18,40,8][b];
    fx(`<g class="tb-fuego" style="transform-origin:${cx}px ${cy}px">${Array.from({length:16},(_,k)=>{ const a = k*Math.PI/8; return `<circle cx="${(cx+Math.cos(a)*26).toFixed(1)}" cy="${(cy+Math.sin(a)*26).toFixed(1)}" r="2.6" fill="${cs[(k+b)%6]}"/><path d="M${(cx+Math.cos(a)*10).toFixed(1)} ${(cy+Math.sin(a)*10).toFixed(1)} L${(cx+Math.cos(a)*22).toFixed(1)} ${(cy+Math.sin(a)*22).toFixed(1)}" stroke="${cs[(k+b)%6]}" stroke-width="2.4" stroke-linecap="round"/>`; }).join("")}</g>
      <path d="M${cx} ${y-40} L${cx} ${cy+8}" stroke="#ffd36b" stroke-width="2" class="tb-estela" stroke-linecap="round"/>`, 1500); }, b*280);
  fx(Array.from({length:10},(_,k)=>`<g transform="translate(${x} ${y-50})"><text class="tb-moneda" style="--dx:${(k-4.5)*14}px;--dy:${-30-rnd(k)*40}px;animation-delay:${k*.05}s" text-anchor="middle">${k%2?"⭐":"🪙"}</text></g>`).join(""), 1700, true); }
const aZona = z => { const t = z.n.join(" ").trim(); return /^El /.test(t) ? "al "+t.slice(3) : /^La /.test(t) ? "a la "+t.slice(3) : /^Las /.test(t) ? "a las "+t.slice(4) : /^(Nuestro|Mundo|Tierra|Lejano|Mansión)/.test(t) ? "a"+(t.startsWith("Mundo")?"l m":t.startsWith("Nuestro")?" n":t.startsWith("Lejano")?"l L":" l"+(t.startsWith("Tierra")?"a t":"a m"))+t.slice(1) : /^Mar /.test(t) ? "al "+t : "a "+t; };
function cartelZona(z, x, y){ fx(`<g class="tb-cartelzona"><rect x="${Math.max(8,Math.min(ANCHO-188,x-90))}" y="${y-160}" width="180" height="34" rx="17" fill="#1e1528ee" stroke="#ffd36b" stroke-width="2"/><text x="${Math.max(98,Math.min(ANCHO-98,x))}" y="${y-138}" text-anchor="middle" class="t-cz">${z.f} ¡Llegasteis ${aZona(z)}!</text></g>`, 2400, true); }
function animarFichas(){
  const disp = disponibles(), prev = +(localStorage.getItem("vachi-tablero")||0);
  if(anim) cancelAnimationFrame(anim);
  const {pps, n} = escala(), desde = Math.min(prev, disp);
  if(Math.abs(disp-prev) < 0.5 || disp < prev){ const p = colocar(disp); localStorage.setItem("vachi-tablero", disp); if(p) camara(p[1]); return; }
  const pasos = (disp-desde)/pps, hop = Math.max(170, Math.min(380, 5200/pasos)), dur = pasos*hop, t0 = performance.now();
  const p0 = colocar(desde); if(p0) camara(p0[1]); cam = null;
  const marco = document.querySelector(".tb-marco"); if(marco){ const r = marco.getBoundingClientRect(); if(r.top > innerHeight*.45 || r.bottom < 0) marco.scrollIntoView({block:"center", behavior:"smooth"}); }
  let ult = Math.floor(desde/pps), zonaAnt = zonaDe(ult, n);
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  const paso = now => {
    const u = Math.min(pasos, (now-t0)/hop), base = Math.floor(u), f = u-base, prog = desde + Math.min(disp-desde, (base + ease(f))*pps);
    const salto = u<pasos ? Math.sin(f*Math.PI)*16 : 0, sq = u<pasos ? (f<.1 ? .88+f*1.2 : f>.9 ? 1-(f-.9)*1.2 : 1) : 1;
    const xy = colocar(prog, salto, sq); if(xy) seguir(xy[1]-20);
    const casilla = Math.floor(prog/pps + 1e-6);
    if(casilla!==ult){ ult = casilla; const [cx,cy] = pos(casilla); polvo(cx, cy); if(navigator.vibrate) navigator.vibrate(8);
      const z = zonaDe(casilla, n); if(z!==zonaAnt){ zonaAnt = z; if(ZONAS[z]) cartelZona(ZONAS[z], cx, cy); } }
    if(u<pasos){ anim = requestAnimationFrame(paso); return; }
    localStorage.setItem("vachi-tablero", disp); const fin = colocar(disp);
    if(fin) fx(`<text x="${fin[0]}" y="${fin[1]-100}" text-anchor="middle" class="tb-mas">+${Math.round(disp-prev)}⭐</text>`, 1900, true);
    const nueva = S.metas.find(m=>!m.canjeada && m.costo>prev && m.costo<=disp);
    if(nueva){ const [mx,my] = pos(Math.min(GEO.n-1, Math.ceil(nueva.costo/pps)));
      setTimeout(()=>{ fuegos(mx, my); typeof confeti==="function"&&confeti(); toast(`🎉 ¡Habéis llegado a <b>${esc(nueva.sorpresa&&nueva.de!==yo?"la sorpresa":nueva.titulo)}</b>!`, 3500); if(navigator.vibrate) navigator.vibrate([40,40,120]); }, 250); }
  };
  anim = requestAnimationFrame(paso);
}
/* Paralaje: el fondo lejano se mueve más despacio que el camino */
function conectarParalaje(){ const m = document.querySelector(".tb-mapa"), l = document.getElementById("tbLejos"); if(!m || !l || m.dataset.px) return; m.dataset.px = 1;
  m.addEventListener("scroll", ()=>{ const svg = document.getElementById("tablero"); if(!svg) return; const esc = svg.getBoundingClientRect().height / GEO.H; l.setAttribute("transform", `translate(0 ${(m.scrollTop/esc*.12).toFixed(1)})`); }, {passive:true}); }
window.TBirA = qu => { const {pps} = escala(); if(qu==="nos"){ const p = pos(disponibles()/pps|0); camara(p[1], true); } else { const m = S.metas.filter(x=>!x.canjeada).sort((a,b)=>a.costo-b.costo).find(x=>x.costo>disponibles()) || S.metas.filter(x=>!x.canjeada).at(-1); if(m) camara(pos(Math.min(GEO.n-1, Math.ceil(m.costo/pps)))[1], true); } };

/* ---------- Vida en cada zona (animales, barcos, astronautas…) ---------- */
const pez = (c, k) => `<g class="tb-pez" style="animation-delay:-${(k*1.3%6).toFixed(1)}s"><path d="M0 0 q6 -5 12 0 q-6 5 -12 0z M12 0 l5 -4 v8z" fill="${c}" stroke="#1e1528" stroke-width=".8"/><circle cx="3" cy="-1" r=".9" fill="#1e1528"/></g>`;
function vivos(z, yt, yb, k){
  const ym = (yt+yb)/2, L = (x,y,h) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${h}</g>`;
  switch(z.id){
    case "barrio": return L(150, yb-60, `<g class="tb-camina"><g class="tb-gato"><ellipse rx="7" ry="4" fill="#ff9f43" stroke="#1e1528" stroke-width="1"/><circle cx="7" cy="-4" r="3.6" fill="#ff9f43" stroke="#1e1528" stroke-width="1"/><path d="M5 -7 l1 -3 2 2 M8 -7 l2 -3 1 3" fill="#ff9f43" stroke="#1e1528" stroke-width=".8"/><path d="M-7 0 q-6 -2 -6 -8" stroke="#ff9f43" stroke-width="2" fill="none"/></g></g>`)
      + L(60, yt+40, `<g class="tb-pajaro"><path d="M-6 0 q3 -4 6 0 q3 -4 6 0" stroke="#3d3350" stroke-width="1.5" fill="none"/></g>`);
    case "parque": return L(300, ym, `<g class="tb-globo"><path d="M0 0 v18" stroke="#3d3350" stroke-width="1"/><ellipse cy="-8" rx="8" ry="10" fill="#f0508c" stroke="#1e1528" stroke-width="1.2"/><ellipse cx="-3" cy="-12" rx="2" ry="3" fill="#ffffff88"/></g>`);
    case "valpo": case "tlv": return Array.from({length:4},(_,j)=>L(8+rnd(k+j)*30, ym-34+j*22, pez(["#ff9f43","#ffd36b","#ff7a8a","#4fa3ff"][j], j+k))).join("")
      + L(24, ym+44, `<g class="tb-delfin"><path d="M-12 4 q4 -14 18 -10 q6 2 8 6 l-6 -1 q-6 -4 -14 2 l-2 6 -3 -5z" fill="#6b8fb5" stroke="#1e1528" stroke-width="1"/><circle cx="7" cy="-4" r=".9" fill="#1e1528"/></g>`)
      + (z.id==="valpo" ? L(30, ym-60, D.barco()) : L(34, ym-62, `<g class="tb-surfer"><ellipse cy="2" rx="11" ry="3" fill="#ffd36b" stroke="#1e1528" stroke-width="1"/><path d="M0 0 v-10 M-4 -6 h8" stroke="#1e1528" stroke-width="2"/><circle cy="-13" r="3" fill="#c98a55"/></g>`));
    case "paine": return L(250, yt+50, `<g class="tb-condor"><path d="M-22 0 q10 -8 22 -2 q12 -6 22 2 q-10 -2 -22 4 q-12 -6 -22 -4z" fill="#2a2236"/><circle cx="0" cy="-2" r="2.6" fill="#fff"/></g>`);
    case "jeru": return Array.from({length:3},(_,j)=>L(80+j*80, yt+40+j*16, `<g class="tb-paloma" style="animation-delay:-${j*1.6}s"><path d="M-7 0 q3 -6 7 -1 q4 -5 7 1 q-4 0 -7 3 q-3 -3 -7 -3z" fill="#fff" stroke="#1e1528" stroke-width=".9"/></g>`)).join("");
    case "muerto": return L(26, ym, `<g class="tb-flotar"><ellipse cx="0" cy="4" rx="14" ry="3" fill="#ffffff66"/><path d="M-12 0 h20" stroke="#ff7a8a" stroke-width="5" stroke-linecap="round"/><circle cx="12" cy="-1" r="4" fill="#c98a55" stroke="#1e1528" stroke-width=".8"/><path d="M-4 -2 l-2 -6" stroke="#c98a55" stroke-width="2"/><rect x="-10" y="-11" width="7" height="6" rx="1" fill="#fff" stroke="#1e1528" stroke-width=".8"/></g>`)
      + L(300, yb-50, `<g class="tb-camina2">${D.camello()}</g>`);
    case "cielo": return L(80, yt+120, `<g class="tb-astro">${astronauta()}</g>`) + L(270, yt+70, `<g class="tb-astro" style="animation-delay:-3s">${astronauta(1)}</g>`)
      + L(300, yt+200, `<g class="tb-gira-lento">${D.planeta()}</g>`) + L(60, yt+230, `<circle r="9" fill="#7fd3c7" stroke="#1e1528" stroke-width="1.2"/><circle cx="-3" cy="-2" r="2" fill="#5bb8ab"/><circle cx="3" cy="3" r="1.5" fill="#5bb8ab"/>`)
      + L(0, yt+40, `<g class="tb-cohete"><g transform="rotate(35)"><path d="M0 -14 q6 6 6 18 h-12 q0 -12 6 -18z" fill="#fff" stroke="#1e1528" stroke-width="1.2"/><circle cy="-2" r="2.6" fill="#4fa3ff" stroke="#1e1528" stroke-width=".8"/><path d="M-6 4 l-4 6 h4z M6 4 l4 6 h-4z" fill="#f0508c"/><path d="M-3 6 q3 10 6 0" fill="#ffb347" class="tb-fuego2"/></g></g>`);
  }
  return "";
}
function astronauta(v){ return `<g transform="scale(${v?.85:1})"><rect x="-9" y="-2" width="18" height="18" rx="6" fill="#f4f1fa" stroke="#1e1528" stroke-width="1.3"/><rect x="-13" y="0" width="6" height="12" rx="3" fill="#d9d2e6" stroke="#1e1528" stroke-width="1.1"/>
  <circle cy="-10" r="10" fill="#f4f1fa" stroke="#1e1528" stroke-width="1.3"/><ellipse cx="1" cy="-10" rx="6.5" ry="5" fill="#2a1f52"/><ellipse cx="-1" cy="-12" rx="2" ry="1.3" fill="#ffffffaa"/>
  <path d="M-9 4 l-7 -6 M9 4 l7 6" stroke="#f4f1fa" stroke-width="5" stroke-linecap="round"/><path d="M-4 16 v6 M4 16 v6" stroke="#f4f1fa" stroke-width="5" stroke-linecap="round"/><rect x="-4" y="3" width="8" height="5" rx="1" fill="${v?"#f0508c":"#22b07d"}"/></g>`; }

/* ---------- Mundos de fantasía (pedidos por Achi) ---------- */
Object.assign(D, {
  noria:()=>`${sombra(30,8)}<path d="M-20 4 L0 -40 L20 4" stroke="#3d3350" stroke-width="3" fill="none"/><g class="tb-gira-lento" style="transform-origin:0 -40px;transform-box:view-box"><circle cy="-40" r="32" fill="none" stroke="#f0508c" stroke-width="3"/><circle cy="-40" r="26" fill="none" stroke="#ffd36b" stroke-width="1.5"/>${Array.from({length:8},(_,j)=>{const a=j*Math.PI/4;return `<path d="M0 -40 L${(Math.cos(a)*32).toFixed(1)} ${(-40+Math.sin(a)*32).toFixed(1)}" stroke="#3d3350" stroke-width="1"/><rect x="${(Math.cos(a)*32-4).toFixed(1)}" y="${(-40+Math.sin(a)*32-2).toFixed(1)}" width="8" height="7" rx="2" fill="${["#4fa3ff","#22b07d","#ff9f43","#7c5cff"][j%4]}" stroke="#1e1528" stroke-width=".8"/>`}).join("")}</g><circle cy="-40" r="4" fill="#ffd36b" stroke="#1e1528" stroke-width="1"/>`,
  carrusel:()=>`${sombra(24,7)}<ellipse cy="-2" rx="22" ry="7" fill="#ffd36b" ${OL}/><path d="M-20 -4 V-26 M0 -2 V-26 M20 -4 V-26" stroke="#c9961d" stroke-width="2"/><path d="M-24 -26 L0 -46 L24 -26Z" fill="#f0508c" ${OL}/><path d="M-24 -26 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0" fill="#fff" ${OL}/><g class="tb-bota2"><ellipse cx="-10" cy="-14" rx="6" ry="3.5" fill="#fff" ${OL}/></g><g class="tb-bota2" style="animation-delay:-.4s"><ellipse cx="10" cy="-16" rx="6" ry="3.5" fill="#fff" ${OL}/></g>`,
  algodon:(s,k)=>`${sombra(10,4)}<rect x="-8" y="-14" width="16" height="14" fill="#fff" ${OL}/><path d="M-10 -14 h20 l-3 -6 h-14z" fill="#f0508c" ${OL}/><path d="M0 -20 v-6" stroke="#fff" stroke-width="2"/><circle cy="-30" r="6" fill="#ffb3d9" ${OL}/>`,
  globos:(s,k)=>`${[["#f0508c",-6],["#ffd36b",0],["#4fa3ff",6]].map(([c,x],j)=>`<path d="M0 0 L${x} -22" stroke="#3d3350" stroke-width=".8"/><ellipse cx="${x}" cy="-28" rx="5" ry="6.5" fill="${c}" ${OL}/>`).join("")}`,
  universidad:()=>`${sombra(36,10)}<g>${caja(64,32,26,"#f3e7d3","#e8d8bd")}</g><path d="M-30 -30 L0 -56 L30 -30Z" fill="#b5654a" ${OL}/>${[-22,-12,-2,8,18].map(x=>`<rect x="${x}" y="-24" width="4" height="22" fill="#fff" ${OL}/>`).join("")}<circle cy="-40" r="6" fill="#fff" ${OL}/><path d="M0 -40 v-4 M0 -40 h3" stroke="#1e1528" stroke-width="1"/><path d="M0 -56 v-10" stroke="#3d3350" stroke-width="1.5"/><path d="M0 -66 l10 3 -10 3z" fill="#7c5cff"/>`,
  libros:(s,k)=>`${sombra(12,4)}${["#f0508c","#4fa3ff","#22b07d","#ffd36b"].map((c,j)=>`<rect x="-10" y="${-6-j*6}" width="${20-j*2}" height="6" rx="1" fill="${c}" ${OL}/>`).join("")}<circle cx="6" cy="-30" r="4" fill="#e04b3c" ${OL}/>`,
  pizarra:()=>`<path d="M-10 0 L-6 -10 M10 0 L6 -10" stroke="#8a5a36" stroke-width="2"/><rect x="-14" y="-30" width="28" height="20" fill="#2f5a46" ${OL}/><path d="M-9 -24 h10 M-9 -19 h16 M-9 -14 h6" stroke="#fff" stroke-width="1.2"/>`,
  cactus:()=>`${sombra(10,4)}<rect x="-5" y="-34" width="10" height="34" rx="5" fill="#4fae63" ${OL}/><path d="M-5 -16 h-6 v-10" stroke="#4fae63" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M5 -22 h6 v-8" stroke="#4fae63" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M0 -30 v26" stroke="#ffffff55" stroke-width="1.5"/>`,
  saloon:()=>`${sombra(34,9)}<g>${caja(56,28,30,"#c98a55","#a8744a")}</g><rect x="-30" y="-58" width="34" height="16" fill="#c98a55" ${OL}/><text x="-13" y="-47" text-anchor="middle" font-size="7" font-weight="800" fill="#5a3a22">SALOON</text><path d="M4 -10 L12 -14 L12 -24 L4 -20Z" fill="#5a3a22" ${OL}/><path d="M-22 -18 L-12 -13 L-12 -22 L-22 -27Z" fill="#ffe7a8" ${OL}/>`,
  barril:()=>`${sombra(8,3)}<rect x="-7" y="-16" width="14" height="16" rx="4" fill="#a8744a" ${OL}/><path d="M-7 -11 h14 M-7 -5 h14" stroke="#5a3a22" stroke-width="1.4"/>`,
  calavera:()=>`<path d="M-10 0 q0 -6 10 -6 q10 0 10 6" fill="#f4efe6" ${OL}/><path d="M-14 -2 l-4 -3 M14 -2 l4 -3" stroke="#f4efe6" stroke-width="3" stroke-linecap="round"/>`,
  mansion:()=>`${sombra(36,10)}<g transform="rotate(-2)"><g>${caja(56,28,40,"#4a3f63","#3a3150")}</g><path d="M-30 -40 L-8 -72 L14 -40Z" fill="#2a2236" ${OL}/><path d="M6 -48 L22 -78 L34 -40" fill="#2a2236" ${OL}/><path d="M-20 -26 L-12 -22 L-12 -32 L-20 -36Z" fill="#ffd36b" ${OL} class="tb-parpa"/><path d="M8 -22 L16 -26 L16 -36 L8 -32Z" fill="#ffd36b" ${OL} class="tb-parpa" style="animation-delay:-1.3s"/><path d="M-8 -58 a4 4 0 0 1 8 0 v4 h-8z" fill="#ffd36b" ${OL}/></g>`,
  lapida:(s,k)=>`${sombra(9,3)}<path d="M-7 0 V-14 a7 7 0 0 1 14 0 V0Z" fill="#a9a3b8" ${OL}/><path d="M-3 -10 h6 M0 -13 v7" stroke="#6a6380" stroke-width="1.5"/>`,
  calabaza:()=>`${sombra(10,4)}<ellipse cy="-8" rx="11" ry="8.5" fill="#ff8a1f" ${OL}/><path d="M-4 -8 q0 -8 4 -8 q4 0 4 8" fill="none" stroke="#d96a0a" stroke-width="1.2"/><path d="M0 -16 v-4" stroke="#3e7a3a" stroke-width="2.5"/><path d="M-6 -10 l2 -3 2 3z M2 -10 l2 -3 2 3z M-5 -5 q5 3 10 0" fill="#ffe27a" class="tb-parpa"/>`,
  seco:()=>`${sombra(12,4)}<path d="M0 0 V-30 M0 -18 L-10 -28 M0 -24 L9 -34 M-10 -28 L-14 -34 M9 -34 L14 -38" stroke="#3a3048" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  volcan:()=>`<path d="M-40 4 L-12 -44 H12 L40 4Z" fill="#7a5a4a" ${OL}/><path d="M-12 -44 Q0 -36 12 -44 L8 -36 Q0 -30 -8 -36Z" fill="#ff7a2f"/><path d="M-6 -40 q-4 14 -10 20 M4 -40 q2 10 8 16" stroke="#ff9f43" stroke-width="3" fill="none"/><g class="tb-humo"><circle cy="-56" r="8" fill="#d9d2e3"/><circle cx="8" cy="-66" r="10" fill="#e9e3ef"/><circle cx="-4" cy="-78" r="11" fill="#f3eff6"/></g>`,
  helecho:()=>`${[-40,-20,0,20,40].map(a=>`<path d="M0 0 Q${a/3} -10 ${a/2} -22" stroke="#3faa5f" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("")}`,
  dino:()=>`${sombra(26,6)}<g class="tb-dino"><path d="M-22 -10 q-10 -2 -16 4 q8 -1 16 2z" fill="#6cc27a" ${OL}/><ellipse cx="-4" cy="-14" rx="20" ry="12" fill="#6cc27a" ${OL}/><path d="M10 -20 Q18 -50 26 -54 q6 -2 6 4 q0 4 -6 4 Q22 -40 16 -12Z" fill="#6cc27a" ${OL}/><circle cx="28" cy="-51" r="1.2" fill="#1e1528"/><path d="M-16 -4 v6 M-8 -2 v6 M2 -2 v6 M10 -4 v6" stroke="#4f9a5c" stroke-width="5" stroke-linecap="round"/>${[-14,-6,2].map(x=>`<path d="M${x} -26 l3 -5 3 5z" fill="#ffd36b" ${OL}/>`).join("")}</g>`,
  huevo:()=>`<ellipse cy="-8" rx="7" ry="9" fill="#fff6e0" ${OL}/><circle cx="-2" cy="-10" r="1.6" fill="#9bd18c"/><circle cx="3" cy="-5" r="1.3" fill="#9bd18c"/>`,
  templo:()=>`${sombra(36,10)}<path d="M-34 0 L-34 -6 L34 -6 L34 0Z" fill="#f4f1fa" ${OL}/>${[-28,-16,-4,8,20].map(x=>`<rect x="${x}" y="-36" width="7" height="30" fill="#fff" ${OL}/><path d="M${x+2} -34 v26 M${x+5} -34 v26" stroke="#e3dcef" stroke-width=".8"/>`).join("")}<path d="M-36 -36 H36 V-42 H-36Z" fill="#f4f1fa" ${OL}/><path d="M-36 -42 L0 -58 L36 -42Z" fill="#fff" ${OL}/><circle cy="-48" r="3" fill="#ffd36b"/>`,
  laurel:()=>`<path d="M-10 0 Q-14 -12 -4 -20 M10 0 Q14 -12 4 -20" stroke="#6b9a3a" stroke-width="2" fill="none"/>${[-14,-10,-6].map((y,j)=>`<ellipse cx="${-11+j}" cy="${y+8}" rx="3" ry="1.6" fill="#8cc15a" transform="rotate(-30 ${-11+j} ${y+8})"/><ellipse cx="${11-j}" cy="${y+8}" rx="3" ry="1.6" fill="#8cc15a" transform="rotate(30 ${11-j} ${y+8})"/>`).join("")}`,
  rayo:()=>`<path d="M2 -40 L-8 -18 L0 -18 L-6 0 L10 -24 L2 -24 L8 -40Z" fill="#ffd36b" ${OL} class="tb-parpa"/>`,
  seta:(s,k)=>`${sombra(14,4)}<rect x="-4" y="-18" width="8" height="18" rx="3" fill="#fff6ea" ${OL}/><path d="M-18 -16 Q0 -42 18 -16Z" fill="${["#ff9fc0","#c3a6ff","#8fd3ff"][k%3]}" ${OL}/><circle cx="-7" cy="-24" r="3" fill="#fff"/><circle cx="5" cy="-28" r="2.4" fill="#fff"/>`,
  arcoiris:()=>`${["#ff9fc0","#ffd36b","#a6e7a0","#8fd3ff","#c3a6ff"].map((c,j)=>`<path d="M${-34+j*5} 0 A${34-j*5} ${34-j*5} 0 0 1 ${34-j*5} 0" stroke="${c}" stroke-width="5" fill="none"/>`).join("")}<g transform="translate(-34 0)">${D.nube()}</g><g transform="translate(34 0)">${D.nube()}</g>`,
  luna2:()=>`<circle r="12" fill="#fff3c4" ${OL}/><circle cx="5" cy="-3" r="10" fill="#f3dcff"/><path d="M-4 2 q3 2 6 0" stroke="#1e1528" stroke-width="1" fill="none"/><circle cx="-5" cy="-2" r="1" fill="#1e1528"/>`,
  escalera:()=>`${[0,1,2,3].map(j=>`<g transform="translate(${j*9} ${-j*9})" class="tb-flota" style="animation-delay:-${j*.5}s"><rect x="-8" y="-4" width="16" height="6" rx="2" fill="#c3a6ff" ${OL}/></g>`).join("")}`
});
ZONAS.splice(2, 0,
  { id:"feria", n:["La","feria"], f:"🎡", suelo:["#ffe3ee","#ffd0e2"], top:["#fff7fb","#ffe8f2"], izq:"#f7a8c6", der:"#e07aa3", deco:["globos","algodon","carrusel","globos","farola"], hueco:["noria","carrusel"], hito:"noria", fondo:"carpas", part:"confeti" },
  { id:"uni", n:["La","universidad"], f:"🎓", suelo:["#d6ecc4","#c2e2aa"], top:["#fbfaf5","#f0ece0"], izq:"#d6c8a8", der:"#b9a880", deco:["libros","arbol","pizarra","arbol","banco"], hueco:["universidad","libros"], hito:"universidad", fondo:"campus", part:"birrete" });
ZONAS.splice(6, 0,
  { id:"oeste", n:["Lejano","Oeste"], f:"🤠", suelo:["#f5c08a","#e9a86c"], top:["#fff1df","#fbe2c4"], izq:"#d49a64", der:"#b67b46", deco:["cactus","barril","calavera","cactus","roca"], hueco:["saloon","cactus"], hito:"saloon", fondo:"mesas", part:"arena" },
  { id:"dino", n:["Tierra de","dinosaurios"], f:"🦕", suelo:["#bfe08f","#a6d273"], top:["#f4fbe4","#e5f4c8"], izq:"#9fcb72", der:"#7fae52", deco:["helecho","huevo","helecho","roca","palmera"], hueco:["dino","volcan"], hito:"volcan", fondo:"selva", part:"hoja" });
ZONAS.splice(11, 0,
  { id:"terror", n:["Mansión","embrujada"], f:"👻", suelo:["#4e4266","#3e3456"], top:["#e9e4f1","#d9d2e6"], izq:"#9a8fb3", der:"#776c92", deco:["lapida","calabaza","seco","lapida","calabaza"], hueco:["mansion","seco"], hito:"mansion", fondo:"oscuro", part:"niebla" },
  { id:"olimpo", n:["El","Olimpo"], f:"🏛️", suelo:["#eaf3ff","#d7e8ff"], top:["#ffffff","#f4f1fa"], izq:"#d9d2e6", der:"#bdb3d1", deco:["laurel","nube","templo","laurel","rayo"], hueco:["templo","nube"], hito:"templo", fondo:"nubes", part:"oro" },
  { id:"suenos", n:["Mundo de los","sueños"], f:"🌙", suelo:["#f6defd","#e8cdfa"], top:["#fff7ff","#f6e8ff"], izq:"#d6b5f2", der:"#b892e3", deco:["seta","luna2","escalera","seta","nube"], hueco:["arcoiris","seta"], hito:"arcoiris", fondo:"pastel", part:"burbuja" });
/* Fondos, partículas y vida de los mundos nuevos */
const _fondo = fondo; fondo = (z, yt, k) => { const y = yt + 10;
  if(z.fondo==="carpas") return `<g opacity=".8">${[30,110,200,290].map((x,j)=>`<path d="M${x-26} ${y+40} L${x} ${y+6} L${x+26} ${y+40}Z" fill="${["#ffc2d6","#ffe3a3","#c9e6ff","#e1d5ff"][j]}"/><path d="M${x} ${y+6} v-8" stroke="#f0508c" stroke-width="2"/>`).join("")}</g>`;
  if(z.fondo==="campus"||z.fondo==="selva") return `<path d="M0 ${y+30} Q60 ${y+4} 120 ${y+24} T240 ${y+14} T360 ${y+26} V${y+60} H0Z" fill="${z.fondo==="selva"?"#7fbf6a":"#b8d9a0"}" opacity=".8"/>`;
  if(z.fondo==="mesas") return `<g opacity=".85" fill="#d98a5a"><path d="M10 ${y+40} V${y+12} H70 V${y+40}Z"/><path d="M200 ${y+40} V${y} H250 V${y+40}Z"/><path d="M290 ${y+40} V${y+18} H350 V${y+40}Z"/></g>`;
  if(z.fondo==="oscuro") return `<path d="M0 ${y+34} Q90 ${y-4} 180 ${y+26} T360 ${y+20} V${y+60} H0Z" fill="#2e2644" opacity=".9"/><circle cx="300" cy="${y-6}" r="14" fill="#fff3c4" opacity=".9"/>`;
  if(z.fondo==="nubes") return `<g opacity=".95">${[40,140,240,330].map(x=>`<g transform="translate(${x} ${y+30}) scale(1.6)">${D.nube()}</g>`).join("")}</g>`;
  if(z.fondo==="pastel") return `<g opacity=".7">${["#ff9fc0","#ffd36b","#a6e7a0","#8fd3ff","#c3a6ff"].map((c,j)=>`<path d="M${40+j*8} ${y+50} A${140-j*8} ${70-j*6} 0 0 1 ${320-j*8} ${y+50}" stroke="${c}" stroke-width="7" fill="none"/>`).join("")}</g>`;
  return _fondo(z, yt, k); };
const _part = particulas; particulas = (z, y0, y1, k) => { const el = { confeti:j=>`<rect width="4" height="6" fill="${["#f0508c","#ffd36b","#4fa3ff","#22b07d"][j%4]}"/>`, birrete:()=>`<path d="M-7 0 L0 -3 L7 0 L0 3Z" fill="#1e1528"/><path d="M4 1 v4" stroke="#ffd36b" stroke-width="1"/>`,
    arena:()=>`<circle r="1.4" fill="#fff3d6"/>`, hoja:()=>`<ellipse rx="3.5" ry="1.6" fill="#6cc27a"/>`, niebla:()=>`<ellipse rx="26" ry="5" fill="#ffffff22"/>`, oro:()=>`<path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#ffd36b"/>`, burbuja:()=>`<circle r="4" fill="#ffffff55" stroke="#fff" stroke-width="1"/>` }[z.part];
  if(!el) return _part(z, y0, y1, k);
  let h = ""; for(let j=0;j<7;j++){ const x = 20+rnd(k*31+j)*320, y = y0 + rnd(k*17+j)*(y1-y0); h += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="pt-${z.part}" style="animation-delay:-${(rnd(j+k)*5).toFixed(2)}s">${el(j)}</g></g>`; } return h; };
const _vivos = vivos; vivos = (z, yt, yb, k) => { const ym = (yt+yb)/2, L = (x,y,h) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${h}</g>`;
  switch(z.id){
    case "feria": return [0,1,2].map(j=>L(40+j*120, yb-40, `<g class="tb-sube-globo" style="animation-delay:-${j*2.2}s"><path d="M0 0 v14" stroke="#3d3350" stroke-width=".8"/><ellipse cy="-6" rx="6" ry="7.5" fill="${["#f0508c","#ffd36b","#4fa3ff"][j]}" stroke="#1e1528" stroke-width="1"/></g>`)).join("");
    case "uni": return [0,1].map(j=>L(150+j*60, ym, `<g class="tb-birrete" style="animation-delay:-${j*1.5}s"><path d="M-9 0 L0 -4 L9 0 L0 4Z" fill="#1e1528"/><path d="M5 1 v6" stroke="#ffd36b" stroke-width="1.2"/></g>`)).join("");
    case "oeste": return L(60, yb-40, `<g class="tb-rueda"><circle r="8" fill="none" stroke="#b88a52" stroke-width="2" stroke-dasharray="3 2"/><circle r="4" fill="none" stroke="#b88a52" stroke-width="1.5"/></g>`) + L(300, yt+40, `<g class="tb-condor" style="animation-duration:20s"><path d="M-10 0 q5 -4 10 -1 q5 -3 10 1 q-5 -1 -10 2 q-5 -3 -10 -2z" fill="#3a3048"/></g>`);
    case "dino": return L(250, yt+50, `<g class="tb-condor"><path d="M-22 0 L0 -6 L22 0 L4 2 L0 8 L-4 2Z" fill="#c98a55" stroke="#1e1528" stroke-width="1"/><path d="M0 -6 l8 -6 -2 6" fill="#c98a55" stroke="#1e1528" stroke-width="1"/></g>`);
    case "terror": return L(80, ym-30, `<g class="tb-fantasma"><path d="M-10 10 V-4 a10 10 0 0 1 20 0 V10 l-4 -3 -3 3 -3 -3 -3 3 -3 -3z" fill="#fff" stroke="#1e1528" stroke-width="1.2" opacity=".92"/><circle cx="-3" cy="-3" r="1.6" fill="#1e1528"/><circle cx="4" cy="-3" r="1.6" fill="#1e1528"/><ellipse cx=".5" cy="3" rx="2" ry="2.6" fill="#1e1528"/></g>`)
      + [0,1,2].map(j=>L(200+j*40, yt+40+j*14, `<g class="tb-murcielago" style="animation-delay:-${j*.9}s"><path d="M-9 0 q3 -5 6 -1 q1 -3 3 -3 q2 0 3 3 q3 -4 6 1 q-4 0 -6 3 q-3 -2 -6 0 q-2 -3 -6 -3z" fill="#1e1528"/></g>`)).join("");
    case "olimpo": return L(290, ym-20, `<g class="tb-pegaso"><ellipse rx="13" ry="7" fill="#fff" stroke="#1e1528" stroke-width="1.2"/><path d="M10 -3 q6 -10 12 -8 l-2 5 q-4 0 -6 6z" fill="#fff" stroke="#1e1528" stroke-width="1.2"/><path d="M-4 -5 q-8 -16 -18 -10 q8 2 10 10z" fill="#e9f3ff" stroke="#1e1528" stroke-width="1" class="tb-ala"/><path d="M-8 6 v6 M6 6 v6" stroke="#fff" stroke-width="2.5"/></g>`);
    case "suenos": return [0,1,2].map(j=>L(90+j*16, yb-50, `<g class="tb-oveja" style="animation-delay:-${j*1}s"><ellipse rx="8" ry="6" fill="#fff" stroke="#1e1528" stroke-width="1"/><circle cx="7" cy="-3" r="3.4" fill="#3d3350"/><path d="M-4 5 v4 M4 5 v4" stroke="#3d3350" stroke-width="1.6"/></g>`)).join("") + L(250, yt+60, `<text class="tb-zzz" font-size="14" font-weight="800" fill="#b892e3">Z z z</text>`);
  }
  return _vivos(z, yt, yb, k); };

/* ---------- Concepción, la ciudad de Vale (pedido por Achi): música y cueca ---------- */
Object.assign(D, {
  campanil:()=>`${sombra(18,6)}<path d="M-12 0 V-70 H12 V0Z" fill="#c75b4a" ${OL}/><path d="M-12 -70 L0 -86 L12 -70Z" fill="#8f3b30" ${OL}/><circle cy="-56" r="7" fill="#fff" ${OL}/><path d="M0 -56 v-4.5 M0 -56 h3.5" stroke="#1e1528" stroke-width="1.2"/>${[-40,-28,-16].map(y=>`<rect x="-5" y="${y}" width="10" height="7" rx="4" fill="#ffe7a8" stroke="#1e1528" stroke-width="1"/>`).join("")}<path d="M-12 -64 h24" stroke="#ffffff55" stroke-width="2"/>`,
  guitarra:()=>`${sombra(10,4)}<g transform="rotate(-18)"><rect x="-1.6" y="-46" width="3.2" height="26" fill="#6b3f22" ${OL}/><rect x="-4" y="-52" width="8" height="8" rx="2" fill="#4a2a16" ${OL}/><circle cy="-14" r="8" fill="#e8a05a" ${OL}/><circle cy="-4" r="10" fill="#e8a05a" ${OL}/><circle cy="-11" r="3" fill="#4a2a16"/></g>`,
  parlante:()=>`${sombra(10,4)}<rect x="-10" y="-30" width="20" height="30" rx="3" fill="#2a2236" ${OL}/><circle cy="-9" r="6" fill="#4a3f63" stroke="#7c5cff" stroke-width="1.5" class="tb-late"/><circle cy="-23" r="3" fill="#4a3f63" stroke="#7c5cff" stroke-width="1"/>`,
  copihue:()=>`<path d="M0 0 Q-2 -14 4 -24" stroke="#3e7a3a" stroke-width="2" fill="none"/><ellipse cx="-4" cy="-10" rx="4" ry="2" fill="#4fae63" transform="rotate(-30 -4 -10)"/><path d="M4 -24 q-6 2 -6 10 q4 -3 6 -2 q2 -1 6 2 q0 -8 -6 -10z" fill="#e0234e" ${OL}/>`,
  puente:()=>`<path d="M-48 -6 H48" stroke="#8a7f9c" stroke-width="5"/>${[-36,-12,12,36].map(x=>`<path d="M${x} -6 V8" stroke="#8a7f9c" stroke-width="3"/><path d="M${x-12} -6 Q${x} 4 ${x+12} -6" stroke="#8a7f9c" stroke-width="1.5" fill="none"/>`).join("")}<path d="M-50 8 Q0 16 50 8" stroke="#6fb7e0" stroke-width="6" fill="none" opacity=".8"/>`,
  nota:(s,k)=>`<g class="tb-flota" style="animation-delay:-${k%3}s"><path d="M0 0 V-16 l9 -3 V-3" stroke="#7c5cff" stroke-width="2" fill="none"/><ellipse cx="-2" cy="0" rx="3.4" ry="2.6" fill="#7c5cff"/><ellipse cx="7" cy="-3" rx="3.4" ry="2.6" fill="#7c5cff"/></g>`
});
ZONAS.splice(ZONAS.findIndex(z=>z.id==="paine"), 0,
  { id:"conce", n:["Concepción",""], f:"🇨🇱", suelo:["#d4ecd9","#bfe2c6"], top:["#fff8f4","#ffeee6"], izq:"#e3a593", der:"#c67a66", deco:["copihue","guitarra","arbol","nota","parlante"], hueco:["puente","guitarra"], hito:"campanil", fondo:"biobio", part:"notas" });
const _fondoC = fondo; fondo = (z, yt, k) => { const y = yt + 10;
  if(z.fondo==="biobio") return `<path d="M0 ${y+22} Q60 ${y-2} 110 ${y+16} T230 ${y+8} T360 ${y+20} V${y+60} H0Z" fill="#9fcf9a" opacity=".8"/><path d="M0 ${y+40} Q180 ${y+30} 360 ${y+44}" stroke="#7cc3ea" stroke-width="10" fill="none" opacity=".75"/><g opacity=".7" stroke="#8a7f9c" stroke-width="2">${[60,110,160,210,260,310].map(x=>`<path d="M${x} ${y+30} v14"/>`).join("")}<path d="M40 ${y+31} H330"/></g>`;
  return _fondoC(z, yt, k); };
const _partC = particulas; particulas = (z, y0, y1, k) => { if(z.part!=="notas") return _partC(z, y0, y1, k);
  let h = ""; for(let j=0;j<7;j++){ const x = 20+rnd(k*31+j)*320, y = y0 + rnd(k*17+j)*(y1-y0); h += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="pt-nota" style="animation-delay:-${(rnd(j+k)*5).toFixed(2)}s"><text font-size="13" fill="${["#7c5cff","#f0508c","#e0234e"][j%3]}">${["♪","♫","♬"][j%3]}</text></g></g>`; } return h; };
const cuequero = (huasa, d) => `<g class="tb-cueca" style="animation-delay:${d}s">${huasa
  ? `<path d="M-9 4 L0 -18 L9 4Z" fill="#e0234e" stroke="#1e1528" stroke-width="1"/><path d="M-9 4 Q0 8 9 4" stroke="#fff" stroke-width="1.5" fill="none"/><circle cy="-22" r="5" fill="#c98a55" stroke="#1e1528" stroke-width="1"/><path d="M-5 -24 q5 -7 10 0 q2 6 -1 10" fill="#2a1a12"/>`
  : `<path d="M-4 4 V-6 M4 4 V-6" stroke="#2a2236" stroke-width="3"/><rect x="-6" y="-18" width="12" height="13" rx="2" fill="#fff" stroke="#1e1528" stroke-width="1"/><path d="M-7 -18 L7 -18 L5 -10 L-5 -10Z" fill="#e0234e" opacity=".85"/><circle cy="-22" r="5" fill="#e8b48a" stroke="#1e1528" stroke-width="1"/><ellipse cy="-27" rx="10" ry="2.2" fill="#2a2236"/><rect x="-5" y="-33" width="10" height="6" rx="1" fill="#2a2236"/>`}
  <g class="tb-panuelo"><path d="M8 -16 l8 -10 q4 3 2 7 q-3 1 -4 4z" fill="#fff" stroke="#1e1528" stroke-width=".8"/></g></g>`;
const _vivosC = vivos; vivos = (z, yt, yb, k) => { if(z.id!=="conce") return _vivosC(z, yt, yb, k);
  const ym = (yt+yb)/2;
  return `<g transform="translate(42 ${(yb-34).toFixed(0)}) scale(1.4)"><ellipse rx="26" ry="6" fill="#1e152818"/><g class="tb-ronda"><g transform="translate(-14 0)">${cuequero(true,0)}</g><g transform="translate(14 0) scale(-1 1)">${cuequero(false,-.4)}</g></g></g>`
; };

NZ = ZONAS.length;
/* ---------- Ideas de metas (catálogo, se añaden con un toque) ---------- */
const IDEAS = [
 ["capricho","☕","Desayuno en la cama",40],["capricho","🍦","Helado en nuestra heladería",30],["capricho","🍫","Noche de chocolate y peli",50],["capricho","💆‍♀️","Masaje de 20 minutos",60],["capricho","🛁","Baño de espuma con velas",70],["capricho","🌮","Noche de tacos",80],
 ["cita","🍣","Cena de sushi",150],["cita","🌅","Picnic al atardecer",100],["cita","🎳","Bolera y nachos",120],["cita","💃","Clase de baile juntas",180],["cita","🍷","Cata de vinos",200],["cita","🎭","Teatro o musical",250],
 ["chile","🇨🇱","Once chilena con sopaipillas",90],["chile","🥟","Empanadas de pino hechas por nosotras",110],["chile","🍹","Noche de terremoto y cueca",140],["chile","🚡","Valparaíso en ascensor",600],["chile","🏔️","Trekking en Torres del Paine",950],["chile","✈️","Viaje a Chile",1000],
 ["israel","🍳","Brunch israelí con shakshuka",90],["israel","🥙","Falafel y hummus caseros",100],["israel","🏖️","Atardecer en la playa de Tel Aviv",800],["israel","🧂","Flotar en el Mar Muerto",900],["israel","✈️","Viaje a Israel",1000],
 ["aventura","🥾","Ruta de senderismo con picnic",150],["aventura","🎾","Pádel y cañas",120],["aventura","🧗","Rocódromo juntas",160],["aventura","🏑","Ir a ver un partido de hockey",200],["aventura","🛶","Remo o kayak en el mar",220],["aventura","⛺","Noche de camping",350],["aventura","🏔️","Finde en la montaña",450],
 ["cocina","🧁","Tarde de repostería",90],["cocina","🍜","Ruta de ramen",140],["cocina","🍝","Menú degustación de la chef Achi",180],["cocina","👩‍🍳","Clase de cocina juntas",260],
 ["casa","🪴","Una planta nueva",70],["casa","🖼️","Cuadro con nuestras fotos",160],["casa","🛋️","Mantita y cojines nuevos",200],["casa","🕯️","Rincón acogedor nuevo",300],
 ["experiencia","📸","Sesión de fotos de pareja",380],["experiencia","🎡","Parque de atracciones",400],["experiencia","🎤","Un concierto",450],["experiencia","🧖‍♀️","Día de spa",500],["experiencia","🏨","Escapada de fin de semana",700],["experiencia","🎈","Vuelo en globo",950]
];
const CATS_IDEA = [["todas","✨ Todas"],["capricho","🎁 Caprichos"],["cita","🍣 Citas"],["chile","🇨🇱 Chile"],["israel","🇮🇱 Israel"],["aventura","🥾 Aventura"],["cocina","👩‍🍳 Cocina"],["casa","🏡 Casa"],["experiencia","🎟️ Experiencias"]];
const TIPO_IDEA = { capricho:"capricho", cita:"cita", chile:"viaje", israel:"viaje", aventura:"experiencia", cocina:"cita", casa:"casa", experiencia:"experiencia" };
const idIdea = t => "idea-" + t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").slice(0,40);
const tieneIdea = t => S.metas.some(m=>!m.canjeada && (m.id===idIdea(t) || m.titulo.toLowerCase()===t.toLowerCase()));
let filtroIdea = "todas";
window.ideasMetas = () => {
  const l = IDEAS.filter(x=>filtroIdea==="todas"||x[0]===filtroIdea).sort((a,b)=>a[3]-b[3]);
  abrir(`<h3 style="margin-top:0">💡 Ideas de metas</h3><p class="muted" style="margin:-4px 0 8px">Toca ＋ y aparece en el tablero. Luego podéis cambiarle el precio.</p>
    <div class="tb-ideas-f">${CATS_IDEA.map(([k,t])=>`<button class="${filtroIdea===k?"on":""}" onclick="TBfiltroIdea('${k}')">${t}</button>`).join("")}</div>
    <div class="tb-ideas">${l.map(([c,e,t,p])=>{ const ya = tieneIdea(t); return `<div class="tb-idea${ya?" ya":""}"><span class="e">${e}</span><div class="grow"><b>${esc(t)}</b><small>${p}⭐</small></div><button class="small${ya?" sec":""}" onclick="ponerIdea('${encodeURIComponent(t)}')">${ya?"✓":"＋"}</button></div>`; }).join("")}</div>
    <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Listo</button></div>`);
};
window.TBfiltroIdea = k => { filtroIdea = k; ideasMetas(); };
window.ponerIdea = tEnc => { const t = decodeURIComponent(tEnc), x = IDEAS.find(i=>i[2]===t); if(!x) return;
  if(tieneIdea(t)){ S.metas = S.metas.filter(m=>!(m.id===idIdea(t) && !m.canjeada)); guardar(); ideasMetas(); return; }
  S.metas.push({ id:idIdea(t), titulo:t, costo:x[3], emoji:x[1], tipo:TIPO_IDEA[x[0]], canjeada:false, de:yo||"", creada:hoy() });
  guardar(); ideasMetas(); toast(`🚩 ${x[1]} ${esc(t)} · ${x[3]}⭐`); };
/* Unas cuantas metas de regalo en el tablero (una sola vez por hogar) */
function sembrarIdeas(){
  if(S.metasSembradas) return; S.metasSembradas = 1;
  ["Desayuno en la cama","Once chilena con sopaipillas","Brunch israelí con shakshuka","Ruta de senderismo con picnic","Remo o kayak en el mar","Finde en la montaña","Flotar en el Mar Muerto","Viaje a Chile"].forEach(t=>{
    const x = IDEAS.find(i=>i[2]===t); if(x && !tieneIdea(t)) S.metas.push({ id:idIdea(t), titulo:t, costo:x[3], emoji:x[1], tipo:TIPO_IDEA[x[0]], canjeada:false, de:"", creada:hoy() }); });
  guardar();
}

/* ---------- Vista ---------- */
function vistaMetas(){
  const disp = disponibles(), {pps} = escala();
  const act = S.metas.filter(m=>!m.canjeada).sort((a,b)=>a.costo-b.costo), sig = act.find(m=>m.costo>disp), listas = act.filter(m=>m.costo<=disp);
  const logradas = S.metas.filter(m=>m.canjeada).sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||""));
  const dadoHoy = yo && S.dados && S.dados[hoy()+"|"+yo];
  const aport = q => S.historial.filter(h=>h.quien===q).slice(0,200).reduce((a,h)=>a+(h.n>0?h.n:0),0);
  return `
  <div class="tb-hero"><div class="tb-pts"><small>Puntitos juntas</small><b>${disp}<span>⭐</span></b></div>
    <div class="tb-sig">${listas.length?`<b>🎉 ¡Podéis canjear ${listas.length===1?esc(listas[0].titulo):listas.length+" metas"}!</b>`:sig?`<small>Próxima parada</small><b>${(sig.sorpresa&&sig.de!==yo)?"🎀 Sorpresa":esc((sig.emoji||"🎁")+" "+sig.titulo)}</b><span>Faltan ${Math.ceil((sig.costo-disp)/pps)} casillas · ${sig.costo-disp}⭐</span>`:`<b>Añadid vuestra primera meta</b>`}</div></div>
  <div class="tb-acc"><button onclick="editarMeta()">➕ Nueva meta</button><button class="sec" onclick="ideasMetas()">💡 Ideas</button><button class="sec${dadoHoy?" usado":""}" onclick="dadoSuerte()">${dadoHoy?`🎲 Hoy sacaste ${dadoHoy}`:"🎲 Dado de la suerte"}</button></div>
  <div class="tb-marco"><div class="tb-mapa">${tableroSVG()}</div><div class="tb-cam"><button onclick="TBirA('nos')">📍 Nosotras</button><button onclick="TBirA('meta')">🚩 Próxima meta</button></div></div>
  <div class="tb-ley"><span><i class="pt" style="background:#7c5cff"></i>Vale</span><span><i class="pt" style="background:#f0508c"></i>Achi</span><span>Cada casilla = ${pps}⭐ · De casa a las estrellas, pasando por Concepción, Chile 🇨🇱 e Israel 🇮🇱</span></div>
  ${act.length?`<div class="card"><h2>Vuestras metas</h2>${act.map(m=>{const ok=disp>=m.costo, oc=m.sorpresa&&m.de!==yo&&!ok;return `<div class="tb-meta" onclick="verMeta('${m.id}')"><span class="e">${oc?"🎀":esc(m.emoji||"🎁")}</span><div class="grow"><b>${oc?"Sorpresa de "+esc(m.de):esc(m.titulo)}</b><div class="bar"><i style="width:${Math.min(100,disp/m.costo*100)}%"></i></div><small>${Math.min(disp,m.costo)}/${m.costo}⭐${m.limite?` · antes del ${new Date(m.limite+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})}`:""}</small></div>${ok?`<button class="small" onclick="event.stopPropagation();canjear('${m.id}')">¡Canjear! 🎁</button>`:""}</div>`}).join("")}</div>`:""}
  ${logradas.length?`<div class="card"><h2>Álbum de metas logradas</h2><div class="tb-album">${logradas.map(m=>`<div class="sello"><span>${esc(m.emoji||"🎁")}</span><b>${esc(m.titulo)}</b><small>${fechaCorta(m.fecha)}</small></div>`).join("")}</div></div>`:""}
  <div class="muted" style="text-align:center;margin:6px 0 14px">Ganáis puntitos con tareas, la nevera, citas, juegos… y avanzáis juntas 💞</div>`;
}

/* ---------- Detalle, crear y editar ---------- */
window.verMeta = id => { const m=S.metas.find(x=>x.id===id); if(!m) return; const disp=disponibles(), ok=disp>=m.costo, oc=m.sorpresa&&m.de!==yo&&!ok, tipo=TIPOS.find(t=>t[0]===m.tipo);
  abrir(`<div class="focus"><div style="font-size:3.4rem">${oc?"🎀":esc(m.emoji||"🎁")}</div><div class="task">${oc?`Una sorpresa de ${esc(m.de)}`:esc(m.titulo)}</div>
    <div class="muted">${tipo?tipo[1]+" "+tipo[2]+" · ":""}${m.costo}⭐${m.limite?" · antes del "+fechaCorta(m.limite):""}</div>
    ${m.nota&&!oc?`<p class="quote" style="margin:10px 0">${esc(m.nota)}</p>`:""}
    ${oc?`<p class="muted">Se descubre cuando lleguéis a la casilla 🤫</p>`:""}
    <div class="bar" style="margin:12px 0"><i style="width:${Math.min(100,disp/m.costo*100)}%"></i></div>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">${ok?`<button onclick="cerrar();canjear('${m.id}')">¡Canjear! 🎁</button>`:`<span class="muted">Faltan ${m.costo-disp}⭐</span>`}${!oc?`<button class="sec" onclick="editarMeta('${m.id}')">✏️ Editar</button>`:""}<button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`); };
function editarMetaN(id){
  const m = S.metas.find(x=>x.id===id) || {titulo:"",costo:100,emoji:"🎁",tipo:"capricho",nota:"",limite:"",sorpresa:false};
  abrir(`<h3 style="margin-top:0">${id?"Editar":"Nueva"} meta</h3>
    <label>¿Qué nos regalamos?</label><input id="mTit" value="${esc(m.titulo)}" placeholder="Cena de sushi 🍣">
    <label>Emoji</label><div class="tb-emos">${EMOS.map(e=>`<button type="button" class="${e===m.emoji?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e}</button>`).join("")}</div>
    <label>Tipo</label><div class="tb-tipos">${TIPOS.map(([k,e,t])=>`<button type="button" class="chip${k===m.tipo?" on":""}" data-t="${k}" onclick="this.parentNode.querySelectorAll('.chip').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e} ${t}</button>`).join("")}</div>
    <label>Puntitos necesarios</label><div class="row" style="gap:6px;flex-wrap:wrap">${[50,100,200,500,1000].map(v=>`<button type="button" class="sec small" onclick="$('#mCos').value=${v}">${v}</button>`).join("")}<input id="mCos" type="number" min="1" value="${m.costo}" style="width:90px"></div>
    <label>Fecha límite (opcional)</label><input id="mLim" type="date" value="${esc(m.limite||"")}">
    <label>Nota (opcional)</label><input id="mNota" value="${esc(m.nota||"")}" placeholder="El japonés de la esquina, con postre">
    <label class="tb-sorp"><input type="checkbox" id="mSor" ${m.sorpresa?"checked":""}> 🎀 Es una sorpresa: ${yo?esc(otra(yo)):"la otra"} no verá qué es hasta llegar</label>
    <div class="row" style="margin-top:12px;gap:8px">${id?`<button class="sec" onclick="borrar('metas','${id}');cerrar()">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarMeta('${id||""}')">Guardar</button></div>`,
    d=>setTimeout(()=>{const t=d.querySelector("#mTit");t&&!t.value&&t.focus()},50));
}
function guardarMetaN(id){
  const titulo=$("#mTit").value.trim(); if(!titulo){toast("Ponle un nombre 🙂");return}
  const e=document.querySelector(".tb-emos .on"), t=document.querySelector(".tb-tipos .on");
  const datos={titulo,costo:Math.max(1,+$("#mCos").value||1),emoji:e?e.textContent:"🎁",tipo:t?t.dataset.t:"capricho",limite:$("#mLim").value,nota:$("#mNota").value.trim(),sorpresa:$("#mSor").checked};
  if(id) Object.assign(S.metas.find(x=>x.id===id),datos); else S.metas.push({id:uid(),...datos,canjeada:false,de:yo,creada:hoy()});
  cerrar(); guardar(); toast(id?"Meta guardada ✨":"🚩 ¡Nueva parada en el camino!");
}
/* Dado de la suerte: una vez al día cada una, 1–6 puntitos */
window.dadoSuerte = () => {
  if(!yo){ toast("Primero dime quién eres 💕"); return; }
  S.dados = S.dados || {}; const k = hoy()+"|"+yo;
  if(S.dados[k]){ toast(`Hoy ya sacaste un ${S.dados[k]} 🎲 Mañana más`); return; }
  abrir(`<div class="focus"><div class="tb-dado" id="tbDado"><div class="cubo">${[1,2,3,4,5,6].map(n=>`<i class="c${n}">${"●".repeat(n)}</i>`).join("")}</div></div><div class="task" id="tbDadoT">Tirando…</div></div>`);
  const n = 1+Math.floor(Math.random()*6), rot = {1:"rotateX(0) rotateY(0)",2:"rotateY(-90deg)",3:"rotateY(180deg)",4:"rotateY(90deg)",5:"rotateX(-90deg)",6:"rotateX(90deg)"}[n];
  requestAnimationFrame(()=>{ const c=document.querySelector("#tbDado .cubo"); if(c){ c.style.transform=`rotateX(${720+360}deg) rotateY(${720}deg) ${rot}`; } });
  setTimeout(()=>{ S.dados[k]=n; darPuntos(yo,n,`Dado de la suerte: ${n} 🎲`,"dado"); guardar(); const t=$("#tbDadoT"); if(t) t.innerHTML=`¡Un ${n}! Avanzáis ${n}⭐`; typeof confeti==="function"&&confeti(); setTimeout(()=>{cerrar();pintar()},1300); }, 1500);
};

document.addEventListener("DOMContentLoaded",()=>{
  V.metas = vistaMetas;
  window.editarMeta = editarMetaN; window.guardarMeta = guardarMetaN;
  try{ sembrarIdeas(); }catch(e){}
  if(vista==="metas") pintar();
});
/* Tras pintar la vista de metas, mover las fichas */
new MutationObserver(()=>{ try{ const t=document.getElementById("tablero"); if(vista==="metas"&&t&&!t.dataset.ok){ t.dataset.ok=1; conectarParalaje(); animarFichas(); } }catch(e){} }).observe(document.documentElement,{childList:true,subtree:true});

const st=document.createElement("style");st.textContent=`
.tb-hero{display:flex;gap:12px;align-items:stretch;margin-bottom:10px}
.tb-pts{background:radial-gradient(130% 120% at 0 0,#ff7a8a,#f0508c 55%,#7c5cff);color:#fff;border-radius:22px;padding:14px 16px;min-width:112px;box-shadow:0 12px 26px #f0508c40}
.tb-pts small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:700;opacity:.85}.tb-pts b{display:block;font-family:Fredoka,system-ui;font-size:2.2rem;line-height:1.1}.tb-pts b span{font-size:1.2rem}
.tb-sig{flex:1;background:#fff;border-radius:22px;padding:12px 14px;box-shadow:var(--sombra);border:1px solid #f1ecf5;display:flex;flex-direction:column;justify-content:center}
.tb-sig small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)}.tb-sig b{font-family:Fredoka,system-ui;font-size:1.05rem;font-weight:600;line-height:1.2}.tb-sig span{font-size:.8rem;color:var(--ink2)}
.tb-acc{display:flex;gap:8px;margin-bottom:10px}.tb-acc button{flex:1}.tb-acc button:nth-child(2){flex:.7}
.tb-ideas-f{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:8px}.tb-ideas-f button{flex:0 0 auto;white-space:nowrap;background:#fff;color:var(--ink);box-shadow:none;border:1.5px solid #ece4f2;border-radius:999px;padding:6px 11px;font-size:.78rem}.tb-ideas-f button.on{background:#1e1528;color:#fff;border-color:#1e1528}
.tb-ideas{max-height:52vh;overflow:auto}.tb-idea{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3edf6}.tb-idea .e{font-size:1.5rem;width:40px;text-align:center}.tb-idea b{display:block;font-size:.88rem;line-height:1.2}.tb-idea small{color:var(--muted);font-weight:700;font-size:.74rem}.tb-idea.ya{opacity:.75}.tb-acc .usado{opacity:.7}
.tb-marco{position:relative;margin-bottom:6px}
.tb-mapa{border-radius:28px;overflow-y:auto;overflow-x:hidden;height:clamp(340px,calc(100svh - 260px),560px);box-shadow:0 18px 40px #1e152840;border:3px solid #1e1528;background:#2a1f52;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.tb-mapa::-webkit-scrollbar{display:none}
.tb-marco::after{content:"";position:absolute;inset:3px;border-radius:25px;pointer-events:none;box-shadow:inset 0 0 40px #1e152838,inset 0 10px 20px -10px #ffffff66}
.tablero{display:block;width:100%}
.tablero text{font-family:"Plus Jakarta Sans",system-ui}
.t-s{font:900 9px Fredoka,system-ui;fill:#fff;letter-spacing:.08em}.t-n{font:800 10px Fredoka,system-ui;fill:#1e1528;opacity:.45}.t-e{font-size:22px}
.t-l{font:800 9px "Plus Jakarta Sans",system-ui;fill:#fff}.t-f{font:800 7.5px "Plus Jakarta Sans",system-ui;fill:#fff}.t-z{font:800 8px Fredoka,system-ui;fill:#5a3a22}
.t-cz{font:800 11px Fredoka,system-ui;fill:#fff}
.tb-mas{font:900 22px Fredoka,system-ui;fill:#ffd36b;stroke:#1e1528;stroke-width:1.2;paint-order:stroke;animation:tb-sube 1.9s ease-out forwards}
@keyframes tb-sube{from{transform:translateY(10px);opacity:0}20%{opacity:1}to{transform:translateY(-40px);opacity:0}}
.tb-cartelzona{animation:tb-cartel 2.4s cubic-bezier(.2,1.4,.4,1) forwards;transform-box:fill-box;transform-origin:center}@keyframes tb-cartel{0%{transform:scale(.3);opacity:0}15%{transform:scale(1);opacity:1}80%{opacity:1}100%{transform:translateY(-14px);opacity:0}}
.tb-polvo{animation:tb-polvo .7s ease-out forwards}@keyframes tb-polvo{to{transform:translate(var(--dx),-6px) scale(2.2);opacity:0}}
.tb-moneda{font-size:14px;animation:tb-moneda 1.6s cubic-bezier(.2,.8,.4,1) forwards}@keyframes tb-moneda{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.1)}}
.tb-estela{stroke-dasharray:200;stroke-dashoffset:200;animation:tb-estela .5s ease-out forwards}@keyframes tb-estela{70%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.cas.meta{cursor:pointer}.cas.meta .bandera{transform-box:fill-box;transform-origin:0 50%;animation:tb-ondea 1.1s ease-in-out infinite alternate}@keyframes tb-ondea{to{transform:skewY(12deg) scaleX(.85)}}
.tb-flota{animation:tb-flota 2.6s ease-in-out infinite}@keyframes tb-flota{50%{transform:translateY(-5px)}}
.tb-halo{animation:tb-halo 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tb-halo{50%{opacity:.5;transform:scale(1.12)}}
.tb-rayos{animation:tb-gira 9s linear infinite}@keyframes tb-gira{to{transform:rotate(360deg)}}
.tb-fuego{animation:tb-fuego 1.3s ease-out .45s both}@keyframes tb-fuego{from{transform:scale(.15);opacity:1}70%{opacity:1}to{transform:scale(1.6);opacity:0}}
.tb-anda{animation:tb-anda .9s ease-in-out infinite;transform-origin:0 0}@keyframes tb-anda{25%{transform:rotate(-3deg) translateY(-1.5px)}75%{transform:rotate(3deg) translateY(-1.5px)}}
.f-Achi .tb-anda{animation-delay:-.45s}
.ficha{filter:drop-shadow(0 2px 1px #1e152833)}
.tb-nubes>g>g{animation:tb-nube 26s ease-in-out infinite alternate}@keyframes tb-nube{to{transform:translateX(70px)}}
.tb-tw{animation:tb-tw 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tb-tw{50%{opacity:.3;transform:scale(.6)}}
.tb-luz{animation:tb-luz 2.6s ease-in-out infinite}@keyframes tb-luz{50%{opacity:.4}}
.tb-ventana{animation:tb-luz 4s ease-in-out infinite}
.tb-brillo{animation:tb-brillo 2s ease-in-out infinite}@keyframes tb-brillo{50%{opacity:.2}}
.tb-hojas{animation:tb-hojas 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes tb-hojas{50%{transform:rotate(4deg)}}
.tb-pato{animation:tb-pato 7s ease-in-out infinite alternate}@keyframes tb-pato{to{transform:translateX(18px)}}
.tb-funi{animation:tb-funi 6s ease-in-out infinite alternate}@keyframes tb-funi{to{transform:translate(22px,-19px)}}
.tb-mece{animation:tb-mece 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes tb-mece{50%{transform:rotate(6deg) translateY(1px)}}
/* Vida */
.tb-pez{animation:tb-pez 6s ease-in-out infinite}@keyframes tb-pez{0%{transform:translate(0,0)}25%{transform:translate(14px,-3px)}50%{transform:translate(26px,2px) scaleX(-1)}75%{transform:translate(12px,4px) scaleX(-1)}100%{transform:translate(0,0)}}
.tb-delfin{animation:tb-delfin 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tb-delfin{0%,55%{transform:translateY(18px) rotate(30deg);opacity:0}65%{opacity:1;transform:translate(6px,-10px) rotate(-10deg)}80%{transform:translate(14px,-4px) rotate(-40deg);opacity:1}90%,100%{transform:translate(18px,18px) rotate(-60deg);opacity:0}}
.tb-surfer{animation:tb-mece 2.4s ease-in-out infinite}
.tb-camina{animation:tb-camina 14s linear infinite}@keyframes tb-camina{0%{transform:translateX(-40px)}49%{transform:translateX(40px) scaleX(1)}50%{transform:translateX(40px) scaleX(-1)}99%{transform:translateX(-40px) scaleX(-1)}100%{transform:translateX(-40px)}}
.tb-camina2{animation:tb-camina 22s linear infinite}
.tb-gato{animation:tb-bota .5s ease-in-out infinite alternate}@keyframes tb-bota{to{transform:translateY(-1.5px)}}
.tb-pajaro,.tb-paloma{animation:tb-vuela 12s linear infinite}@keyframes tb-vuela{0%{transform:translate(-80px,10px)}50%{transform:translate(120px,-12px)}100%{transform:translate(320px,8px)}}
.tb-globo{animation:tb-globo 5s ease-in-out infinite}@keyframes tb-globo{50%{transform:translate(-6px,-10px) rotate(-4deg)}}
.tb-condor{animation:tb-condor 16s ease-in-out infinite}@keyframes tb-condor{0%{transform:translate(0,0)}25%{transform:translate(-90px,14px)}50%{transform:translate(-180px,0) scaleX(-1)}75%{transform:translate(-90px,-14px) scaleX(-1)}100%{transform:translate(0,0)}}
.tb-flotar{animation:tb-mece 4s ease-in-out infinite}
.tb-astro{animation:tb-astro 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes tb-astro{50%{transform:translate(10px,-14px) rotate(18deg)}}
.tb-gira-lento{animation:tb-gira 30s linear infinite;transform-box:fill-box;transform-origin:center}
.tb-cohete{animation:tb-cohete 9s linear infinite}@keyframes tb-cohete{0%{transform:translate(-30px,80px)}60%,100%{transform:translate(420px,-140px)}}
.tb-fuego2{animation:tb-luz .2s linear infinite}
/* Partículas */
.pt-petalo{animation:pt-cae 7s linear infinite}@keyframes pt-cae{0%{transform:translate(0,-30px) rotate(0);opacity:0}10%{opacity:1}100%{transform:translate(30px,60px) rotate(360deg);opacity:0}}
.pt-copo{animation:pt-copo 6s linear infinite}@keyframes pt-copo{0%{transform:translate(0,-40px);opacity:0}15%{opacity:1}100%{transform:translate(12px,60px);opacity:0}}
.pt-polvo{animation:pt-polvo 5s ease-in-out infinite}@keyframes pt-polvo{0%,100%{transform:translate(0,0);opacity:0}50%{transform:translate(6px,-22px);opacity:1}}
.pt-mariposa{animation:pt-mari 8s ease-in-out infinite}@keyframes pt-mari{0%,100%{transform:translate(0,0)}33%{transform:translate(30px,-14px)}66%{transform:translate(-14px,-24px)}}
.tb-alas{animation:tb-alas .25s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes tb-alas{to{transform:scaleX(.3)}}
.pt-gaviota{animation:pt-gav 10s linear infinite}@keyframes pt-gav{0%{transform:translate(-60px,0)}100%{transform:translate(120px,-20px)}}
.pt-calor{animation:pt-calor 3s ease-in-out infinite}@keyframes pt-calor{0%,100%{transform:translateY(0);opacity:0}50%{transform:translateY(-10px);opacity:.8}}
.pt-fugaz{animation:pt-fugaz 5s ease-in infinite;opacity:0}@keyframes pt-fugaz{0%,80%{opacity:0;transform:translate(0,0)}85%{opacity:1}100%{opacity:0;transform:translate(70px,-26px)}}
.cas.pisada{animation:none}
.tb-cam{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px;z-index:2}
.tb-cam button{background:#ffffffee;color:var(--ink);box-shadow:0 4px 12px #1e152833;padding:6px 10px;font-size:.74rem;border-radius:999px;border:1.5px solid #1e1528}
.tb-bota2{animation:tb-bota .6s ease-in-out infinite alternate}
.tb-parpa{animation:tb-parpa 2.4s ease-in-out infinite}@keyframes tb-parpa{50%{opacity:.35}}
.tb-humo{animation:tb-humo 4s ease-in-out infinite}@keyframes tb-humo{50%{transform:translate(4px,-6px);opacity:.7}}
.tb-dino{animation:tb-bota 1.2s ease-in-out infinite alternate}
.tb-sube-globo{animation:tb-sube-globo 7s linear infinite}@keyframes tb-sube-globo{0%{transform:translateY(0);opacity:0}10%{opacity:1}100%{transform:translate(14px,-120px);opacity:0}}
.tb-birrete{animation:tb-birrete 3.2s ease-in-out infinite}@keyframes tb-birrete{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-36px) rotate(200deg)}}
.tb-rueda{animation:tb-rueda 8s linear infinite}@keyframes tb-rueda{0%{transform:translateX(-50px) rotate(0)}100%{transform:translateX(260px) rotate(1080deg)}}
.tb-fantasma{animation:tb-fantasma 5s ease-in-out infinite}@keyframes tb-fantasma{0%,100%{transform:translate(0,0);opacity:.9}50%{transform:translate(30px,-10px);opacity:.4}}
.tb-murcielago{animation:tb-murci 3s ease-in-out infinite}@keyframes tb-murci{0%,100%{transform:translate(0,0) scaleY(1)}25%{transform:translate(10px,-6px) scaleY(.5)}50%{transform:translate(20px,0) scaleY(1)}75%{transform:translate(8px,6px) scaleY(.5)}}
.tb-pegaso{animation:tb-astro 6s ease-in-out infinite}.tb-ala{animation:tb-alas .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:100% 100%}
.tb-oveja{animation:tb-oveja 3s ease-in-out infinite}@keyframes tb-oveja{0%,100%{transform:translate(0,0)}25%{transform:translate(14px,-18px)}50%{transform:translate(28px,0)}}
.tb-zzz{animation:pt-polvo 4s ease-in-out infinite}
.pt-confeti{animation:pt-cae 6s linear infinite}.pt-birrete{animation:pt-polvo 6s ease-in-out infinite}.pt-arena{animation:pt-gav 6s linear infinite}.pt-hoja{animation:pt-cae 8s linear infinite}
.pt-niebla{animation:pt-niebla 9s ease-in-out infinite}@keyframes pt-niebla{0%,100%{transform:translateX(-20px);opacity:.3}50%{transform:translateX(30px);opacity:.9}}
.pt-oro{animation:tb-tw 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pt-burbuja{animation:pt-burbuja 7s ease-in infinite}@keyframes pt-burbuja{0%{transform:translateY(20px) scale(.5);opacity:0}20%{opacity:1}100%{transform:translate(10px,-70px) scale(1.2);opacity:0}}
.tb-cueca{animation:tb-cueca .9s ease-in-out infinite}@keyframes tb-cueca{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-3px) rotate(4deg)}}
.tb-panuelo{animation:tb-panuelo .45s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0 100%}@keyframes tb-panuelo{to{transform:rotate(-35deg)}}
.tb-ronda{animation:tb-ronda 6s ease-in-out infinite}@keyframes tb-ronda{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
.tb-late{animation:tb-late .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes tb-late{to{transform:scale(1.2)}}
.pt-nota{animation:pt-nota 5s ease-in-out infinite}@keyframes pt-nota{0%{transform:translateY(10px);opacity:0}25%{opacity:1}100%{transform:translate(12px,-50px) rotate(18deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.tablero *{animation:none!important}}
.tb-ley{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-size:.74rem;color:var(--muted);margin:8px 0 14px}
.tb-ley .pt{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:middle}
.tb-meta{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f3eaf5;cursor:pointer}.tb-meta:last-child{border:0}
.tb-meta .e{font-size:1.9rem}.tb-meta b{display:block}.tb-meta .bar{margin:5px 0}
.tb-album{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.sello{background:#fffaf0;border:2px dashed #e2c07a;border-radius:14px;padding:10px 6px;text-align:center;transform:rotate(-2deg)}.sello:nth-child(2n){transform:rotate(2deg)}
.sello span{font-size:1.8rem;display:block}.sello b{font-size:.78rem;display:block;line-height:1.2}.sello small{font-size:.66rem;color:var(--muted)}
.tb-emos{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}.tb-emos button{padding:6px 0;font-size:1.3rem;background:#faf7fc;box-shadow:none;border-radius:10px;color:inherit;border:2px solid transparent}.tb-emos button.on{border-color:#f0508c;background:#fff0f5}
.tb-tipos{display:flex;gap:6px;flex-wrap:wrap}.tb-tipos .chip{background:#fff;color:var(--ink);border:1.5px solid #f1ecf5;box-shadow:none;padding:6px 11px;font-size:.82rem;border-radius:999px}.tb-tipos .chip.on{background:#1e1528;color:#fff;border-color:#1e1528}
.tb-sorp{display:flex!important;gap:8px;align-items:center;margin-top:12px;font-size:.86rem}.tb-sorp input{width:20px;height:20px;accent-color:#f0508c;margin:0;flex:0 0 20px}
.tb-dado{perspective:500px;width:90px;height:90px;margin:10px auto 16px}
.tb-dado .cubo{position:relative;width:90px;height:90px;transform-style:preserve-3d;transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}
.tb-dado i{position:absolute;inset:0;background:#fff;border:3px solid #1e1528;border-radius:18px;display:grid;place-items:center;font-style:normal;color:#f0508c;font-size:15px;letter-spacing:2px;padding:12px;word-break:break-all;text-align:center;line-height:1.2}
.tb-dado .c1{transform:translateZ(45px)}.tb-dado .c2{transform:rotateY(90deg) translateZ(45px)}.tb-dado .c3{transform:rotateY(180deg) translateZ(45px)}.tb-dado .c4{transform:rotateY(-90deg) translateZ(45px)}.tb-dado .c5{transform:rotateX(90deg) translateZ(45px)}.tb-dado .c6{transform:rotateX(-90deg) translateZ(45px)}
`;document.head.appendChild(st);
})();
