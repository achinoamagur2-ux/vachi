/* =====================================================================
   Vachi · Teletrabajo juntas: el despacho dibujado (30 dic)
   ttDespacho({Vale:"foco",Achi:"descanso"}, horasDeLasDos) devuelve el
   dibujo. Las dos se sientan a la misma mesa y cada una se ve según su
   estado: foco, descanso, pausa, reunion, libre o fuera.
   Lo que hay en el despacho depende de las horas que suman las dos.
   ===================================================================== */
(function(){
const TESOROS = [ // [horas entre las dos, clave, nombre]
  [.5,"planta","una planta"],[3,"lampara","una lámpara"],[8,"cuadro","un cuadro vuestro"],[15,"libros","libros"],[25,"cafetera","una cafetera"],
  [38,"reloj","un reloj de pared"],[55,"luces","una guirnalda de luces"],[75,"montes","vistas a la cordillera"],[100,"disco","un tocadiscos"],[130,"globo","una bola del mundo"],[170,"copa","una copa"]
];
window.ttTesoros = h => { const tengo = TESOROS.filter(t=>h>=t[0]), sig = TESOROS.find(t=>h<t[0]); return { tengo, sig, n:TESOROS.length }; };

const CIELO = { manana:["#ffe1c9","#ffd0de"], dia:["#aee0ff","#e6f5ff"], tarde:["#ff9f8b","#c878d8"], noche:["#1c1740","#3b2d72"] };
const PARED = { manana:["#fff1e8","#f7dfe6"], dia:["#f4efff","#e7defa"], tarde:["#f6dcdc","#dcc3e6"], noche:["#463a72","#2f2654"] };
const rato = () => { const h = new Date().getHours(); return h<7||h>=21 ? "noche" : h<11 ? "manana" : h<18 ? "dia" : "tarde"; };

function planta(h){ // una hoja nueva cada dos horas, hasta doce; flor cada 25
  const n = Math.min(12, 2+Math.floor(h/2)), fl = Math.min(4, Math.floor(h/25)); let s = "";
  for(let i=0;i<n;i++){ const l = i%2 ? 1 : -1, y = -4-i*4.2, a = l*(62-i*2.5); s += `<path d="M0 ${y} q6 -7 17 -3 q-6 8 -17 3z" transform="rotate(${l>0?-18-i:0} 0 ${y}) scale(${l} 1)" fill="${i%3?"#4fae7b":"#6cc792"}"/>`; }
  for(let i=0;i<fl;i++) s += `<g transform="translate(${[0,-11,11,4][i]} ${-8-n*4.2+[0,9,14,-7][i]})"><circle r="4.4" fill="#ff8fb4"/><circle r="1.7" fill="#ffd66b"/></g>`;
  return `<g transform="translate(24 166)"><path d="M0 0 V${-n*4.2}" stroke="#3d8d62" stroke-width="2.4" stroke-linecap="round"/>${s}<path d="M-11 -4 h22 l-3 16 h-16z" fill="#e98a6d"/><path d="M-12.500 -6 h25 v5 h-25z" fill="#f4a283"/></g>`;
}
const COSAS = {
  lampara: r => `<g transform="translate(337 166)">${r==="noche"||r==="tarde"?`<path d="M-22 -48 L-58 6 H18 L-4 -48Z" fill="#ffe39a" opacity=".28"/>`:""}<path d="M0 0 L8 -28 L-10 -50" stroke="#7a5cc9" stroke-width="3.500" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-26 -46 L-8 -60 L0 -46Z" fill="#ffcf5c"/><rect x="-11" y="-3" width="22" height="5" rx="2.500" fill="#5b43a3"/></g>`,
  cuadro: () => `<g transform="translate(64 28)"><rect x="-23" y="-15" width="46" height="36" rx="3" fill="#c98b5e"/><rect x="-19" y="-11" width="38" height="28" fill="#ffe9ef"/><circle cx="-7" cy="1" r="5.500" fill="#d9a27c"/><path d="M-13 1 a6 6.500 0 0 1 12 0 l1 9 h-14z" fill="#22150f"/><circle cx="-7" cy="2" r="4.300" fill="#d9a27c"/><path d="M1 1 a6 6.500 0 0 1 12 0 l1 8 h-14z" fill="#7a4d2f"/><circle cx="7" cy="2" r="4.300" fill="#f3cdb2"/><path d="M0 -4 c-2 -3 -6 0 0 4 c6 -4 2 -7 0 -4z" fill="#f0508c"/></g>`,
  libros: () => `<g transform="translate(270 64)"><rect x="-4" y="0" width="74" height="5" rx="2" fill="#b9805a"/>${[["#7c5cff",22],["#ff7a8a",26],["#5cc8b0",19],["#ffbf3c",24],["#f0508c",21]].map(([c,h],i)=>`<rect x="${2+i*9}" y="${-h}" width="8" height="${h}" rx="1.500" fill="${c}"/><rect x="${3.5+i*9}" y="${-h+4}" width="5" height="2" fill="#fff" opacity=".6"/>`).join("")}<rect x="49" y="-20" width="8" height="21" rx="1.500" fill="#6fa8ff" transform="rotate(14 53 0)"/></g>`,
  cafetera: () => `<g transform="translate(180 164)"><path d="M-10 0 L-8 -19 H8 L10 0Z" fill="#c9cfdd"/><path d="M-8 -20 L-6 -31 H6 L8 -20Z" fill="#dfe4ee"/><path d="M-7 -32 h14 l-7 -4z" fill="#8f97ab"/><circle cy="-37" r="2.200" fill="#5f6780"/><path d="M9 -28 q9 3 3 15" stroke="#5f6780" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6 -29 l-6 -2 l4 6z" fill="#c9cfdd"/><path class="tt-humo" d="M0 -41 q-4 -5 0 -9 q4 -4 0 -9" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/></g>`,
  reloj: () => { const d = new Date(), m = d.getMinutes()*6, h = d.getHours()%12*30+m/12; return `<g transform="translate(108 26)"><circle r="14" fill="#fff" stroke="#7c5cff" stroke-width="3"/><path d="M0 0 V-6" transform="rotate(${h})" stroke="#1e1528" stroke-width="2.200" stroke-linecap="round"/><path d="M0 0 V-9.500" transform="rotate(${m})" stroke="#f0508c" stroke-width="1.700" stroke-linecap="round"/></g>`; },
  luces: () => `<path d="M0 6 Q45 24 90 8 T180 8 T270 8 T360 6" stroke="#8a78b8" stroke-width="1.400" fill="none"/>${[14,40,66,92,118,146,172,200,226,252,280,308,336].map((x,i)=>`<circle class="tt-luz" style="animation-delay:${(i%4)*.5}s" cx="${x}" cy="${[12,17,15,10,7,4,7,11,14,13,8,4,6][i]+3}" r="3.200" fill="${["#ffd66b","#ff8fb4","#a48bff","#7fe0c0"][i%4]}"/>`).join("")}`,
  disco: () => `<g transform="translate(38 98)"><rect x="-26" y="3" width="52" height="5" rx="2" fill="#b9805a"/><rect x="-19" y="-9" width="38" height="12" rx="3" fill="#a0643f"/><ellipse cx="-3" cy="-10" rx="13" ry="4" fill="#1e1528"/><ellipse cx="-3" cy="-10" rx="4" ry="1.400" fill="#f0508c"/><path d="M14 -16 L6 -10" stroke="#dfe4ee" stroke-width="2" stroke-linecap="round"/></g>`,
  globo: () => `<g transform="translate(73 160)"><path d="M-8 5 h16" stroke="#8a5a38" stroke-width="4" stroke-linecap="round"/><path d="M0 4 v-5" stroke="#8a5a38" stroke-width="3"/><circle cy="-12" r="11" fill="#6fb8ff"/><path d="M-8 -16 q5 -5 8 -2 q-1 5 -5 6 q-4 1 -3 -4z M2 -9 q6 -4 8 0 q-2 6 -6 6 q-3 -2 -2 -6z" fill="#6cc792"/><path d="M-9 -22 a14 14 0 0 1 9 24" stroke="#c98b5e" stroke-width="2" fill="none"/></g>`,
  copa: () => `<g transform="translate(181 90)"><path d="M-8 -20 h16 q0 13 -8 14 q-8 -1 -8 -14z" fill="#ffcf5c"/><path d="M-8 -17 q-6 0 -3 6 l4 2 M8 -17 q6 0 3 6 l-4 2" stroke="#e8a92f" stroke-width="2" fill="none"/><rect x="-1.500" y="-7" width="3" height="5" fill="#e8a92f"/><rect x="-6" y="-3" width="12" height="4" rx="1" fill="#c98b5e"/></g>`
};
const portatil = (q, abierto) => abierto
  ? `<g><path d="M-29 -34 q0 -4 4 -4 h50 q4 0 4 4 v33 h-58z" fill="${q==="Vale"?"#7c5cff":"#f0508c"}"/><path d="M0 -21 c-3 -5 -10 0 0 7 c10 -7 3 -12 0 -7z" fill="#fff" opacity=".85"/><rect x="-34" y="-2" width="68" height="5" rx="2.500" fill="#d8d3e6"/></g>`
  : `<g><rect x="-30" y="-4" width="60" height="4" rx="2" fill="${q==="Vale"?"#7c5cff":"#f0508c"}"/><rect x="-32" y="-1" width="64" height="4" rx="2" fill="#d8d3e6"/></g>`;
const taza = `<g><path d="M-8 -16 h16 v11 q0 6 -6 6 h-4 q-6 0 -6 -6z" fill="#fff"/><path d="M8 -13 q8 1 0 9" stroke="#fff" stroke-width="3" fill="none"/><path d="M0 -10 c-2 -3 -6 0 0 4 c6 -4 2 -7 0 -4z" fill="#f0508c"/><path class="tt-humo" d="M-3 -20 q-4 -4 0 -8 M4 -20 q-4 -4 0 -8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
const silla = q => `<path d="M-27 -58 q0 -13 13 -13 h28 q13 0 13 13 v62 h-54z" fill="${q==="Vale"?"#a48bff":"#ff9dbd"}"/><path d="M-19 -55 q0 -8 8 -8 h22 q8 0 8 8 v50 h-38z" fill="#fff" opacity=".22"/>`;
const cascos = `<path d="M-58 0 C-66 -92 66 -92 58 0" stroke="#2f2654" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="-70" y="-16" width="22" height="40" rx="10" fill="#7c5cff"/><rect x="48" y="-16" width="22" height="40" rx="10" fill="#7c5cff"/><path d="M-58 20 q4 28 32 24" stroke="#2f2654" stroke-width="5" fill="none"/><circle cx="-24" cy="44" r="5" fill="#2f2654"/>`;

function puesto(q, e, x, otraX){
  const persona = (exp, extra="", y=0, cls="") => { let m = ""; try{ m = modeloSVG(q, exp); }catch(_){} return `<g transform="translate(${x} ${102+y}) scale(.43)"><g class="${cls}">${m}${extra}</g></g>`; };
  const mesa = g => `<g transform="translate(${x} 170)">${g}</g>`, lado = x<otraX ? 1 : -1;
  if(e==="foco") return [persona("normal","",0,"tt-teclea"), mesa(portatil(q,true))];
  if(e==="reunion") return [persona("feliz",cascos,0,"tt-teclea"), mesa(portatil(q,true))+`<g transform="translate(${x-lado*46} 72)"><rect x="-15" y="-11" width="30" height="20" rx="9" fill="#fff"/>${[-7,0,7].map((c,i)=>`<circle class="tt-habla" style="animation-delay:${i*.25}s" cx="${c}" cy="-1" r="2.200" fill="#7c5cff"/>`).join("")}</g>`];
  if(e==="descanso") return [persona("feliz","",-7,"tt-mece"), mesa(portatil(q,false))+`<g transform="translate(${x+lado*8} 165) scale(1.250)">${taza}</g>`];
  if(e==="libre") return [persona("celebra","",-3,"tt-mece"), mesa(portatil(q,false))+`<path class="tt-late" transform="translate(${x+lado*42} 74)" d="M0 -3 c-5 -8 -16 0 0 12 c16 -12 5 -20 0 -12z" fill="#f0508c"/>`];
  if(e==="pausa") return [`<g transform="translate(${x} 166)">${silla(q)}</g>`, mesa(portatil(q,true))+`<g transform="translate(${x+lado*4} 150) rotate(-5)"><rect x="-24" y="-13" width="48" height="24" rx="2" fill="#ffe27a"/><text y="3" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="14" fill="#1e1528">vuelvo ya</text></g>`];
  return [`<g transform="translate(${x} 166)">${silla(q)}</g>`, mesa(portatil(q,false))];
}
window.ttDespacho = (est, horas, fijo) => {
  const r = fijo || rato(), [c1,c2] = CIELO[r], [p1,p2] = PARED[r], T = new Set(TESOROS.filter(t=>horas>=t[0]).map(t=>t[1])), id = "tt"+Math.random().toString(36).slice(2,7), hay = k => T.has(k) ? COSAS[k](r) : "";
  const V = puesto("Vale", est.Vale, 118, 242), A = puesto("Achi", est.Achi, 242, 118);
  const astro = r==="noche" ? `<circle cx="206" cy="34" r="8" fill="#fff3c4"/><circle cx="210" cy="31" r="7" fill="${c1}"/>${[[150,30],[166,46],[186,28],[172,24],[214,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.200" fill="#fff"/>`).join("")}` : `<circle cx="205" cy="${r==="tarde"?66:38}" r="9" fill="#fff2b8"/>`;
  const vista = T.has("montes") ? `<path d="M138 86 L156 54 L168 68 L184 42 L206 72 L214 62 L224 86Z" fill="${r==="noche"?"#5b4d92":"#8a9bd6"}"/><path d="M156 54 l-6 10 l5 -2 l4 4 l3 -5z M184 42 l-8 13 l6 -2 l4 4 l4 -5 l5 2z" fill="#fff"/><rect x="138" y="82" width="86" height="8" fill="#6cc792"/>`
    : `<path d="M138 90 V70 h12 v-9 h12 v14 h10 v-20 h13 v24 h9 v-13 h14 v11 h16 v13z" fill="${r==="noche"?"#2f2654":"#c5b3ea"}"/>${r==="noche"?[[142,74],[153,66],[176,60],[176,70],[198,74],[214,82]].map(([x,y])=>`<rect x="${x}" y="${y}" width="4" height="4" fill="#ffd66b"/>`).join(""):""}`;
  return `<svg class="tt-esc-svg" viewBox="0 0 360 212" role="img" aria-label="Vuestro despacho">
    <defs><linearGradient id="${id}c" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="${id}p" x2="0" y2="1"><stop stop-color="${p1}"/><stop offset="1" stop-color="${p2}"/></linearGradient><linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="#d49a6c"/><stop offset="1" stop-color="#b67a4f"/></linearGradient><clipPath id="${id}v"><rect x="138" y="18" width="86" height="70" rx="6"/></clipPath><clipPath id="${id}g"><rect width="360" height="172"/></clipPath></defs>
    <rect width="360" height="212" fill="url(#${id}p)"/>${hay("cuadro")}${hay("reloj")}
    <rect x="133" y="13" width="96" height="80" rx="9" fill="#fff"/><g clip-path="url(#${id}v)"><rect x="138" y="18" width="86" height="70" fill="url(#${id}c)"/>${astro}${vista}</g><path d="M181 18 V88" stroke="#fff" stroke-width="4"/><rect x="128" y="90" width="106" height="6" rx="3" fill="#fff"/>
    ${hay("libros")}${hay("copa")}${hay("luces")}
    <g clip-path="url(#${id}g)">${V[0]}${A[0]}</g>
    <rect x="0" y="168" width="360" height="44" fill="url(#${id}m)"/><rect x="0" y="168" width="360" height="5" fill="#e6b387"/>
    ${T.has("planta")?planta(horas):""}${hay("globo")}${hay("cafetera")}${hay("disco")}${hay("lampara")}${V[1]}${A[1]}
  </svg>`;
};
/* La otra, vestida de entrenadora. gesto: "grita" | "contenta" | "vigila" */
window.ttEntrenadora = (q, gesto) => {
  let m = "", fiesta = null; try{ m = modeloSVG(q, gesto==="contenta"?"celebra":gesto==="grita"?"triste":"normal"); }catch(_){} try{ fiesta = fiestaHoy(); }catch(_){}
  const c = q==="Vale" ? "#7c5cff" : "#f0508c", g = gesto==="grita";
  const cinta = fiesta ? "" : `<path d="M-41 -42 Q0 -62 41 -42 L40 -29 Q0 -48 -40 -29Z" fill="${c}"/><path d="M-41 -37 Q0 -57 41 -37" stroke="#fff" stroke-width="3.500" fill="none"/>`;
  const furia = g ? `<path d="M-29 -15 L-9 -7 M29 -15 L9 -7" stroke="#2a1420" stroke-width="5" stroke-linecap="round"/><ellipse class="tt-boca" cx="0" cy="25" rx="13" ry="10" fill="#5b1022"/><path d="M-10 20 Q0 16 10 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` : "";
  const mega = g ? `<g class="tt-mega" transform="translate(30 34) rotate(-14)"><path d="M0 -7 L44 -27 V27 L0 7Z" fill="#ffd36b"/><path d="M44 -27 q9 27 0 54z" fill="#e0a52e"/><rect x="-10" y="-8" width="12" height="16" rx="4" fill="#fff"/><path d="M12 8 l3 17 h9 l-3 -20z" fill="#e0407c"/><path d="M60 -16 l14 -8 M63 0 h17 M60 16 l14 8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>` : "";
  const pito = `<path d="M-19 62 L-4 92 M19 62 L4 92" stroke="${c}" stroke-width="4" fill="none"/><path d="M-11 90 h23 v7 h-7 a10 10 0 1 1 -16 0z" fill="#ffd36b"/><circle cx="-3" cy="102" r="3.500" fill="#7a5410"/>`;
  return `<svg class="tt-coach ${gesto}" viewBox="-110 -112 220 225" aria-hidden="true">${m}${cinta}${furia}${pito}${mega}</svg>`;
};
document.head.insertAdjacentHTML("beforeend", `<style>
.tt-esc-svg{display:block;width:100%;height:auto}
.tt-boca{transform-box:fill-box;transform-origin:center;animation:tt-boca .32s ease-in-out infinite alternate}@keyframes tt-boca{to{transform:scale(.8,.45)}}
.tt-coach.grita{animation:tt-grita .5s linear infinite}@keyframes tt-grita{25%{transform:rotate(-1.500deg)}75%{transform:rotate(1.500deg)}}
@media(prefers-reduced-motion:reduce){.tt-boca,.tt-coach.grita{animation:none}}
.tt-teclea{animation:tt-teclea 2.6s ease-in-out infinite}@keyframes tt-teclea{50%{transform:translateY(3px)}}
.tt-mece{animation:tt-mece 4s ease-in-out infinite}@keyframes tt-mece{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.tt-humo{animation:tt-humo 3s ease-in-out infinite}@keyframes tt-humo{0%{opacity:0;transform:translateY(4px)}50%{opacity:.7}100%{opacity:0;transform:translateY(-5px)}}
.tt-luz{animation:tt-luz 2s ease-in-out infinite}@keyframes tt-luz{50%{opacity:.35}}
.tt-habla{animation:tt-habla 1.2s ease-in-out infinite}@keyframes tt-habla{50%{opacity:.2}}
.tt-late{animation:tt-luz 1.6s ease-in-out infinite}
</style>`);
})();
