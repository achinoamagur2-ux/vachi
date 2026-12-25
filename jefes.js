/* =====================================================================
   Vachi · Colección de jefes (Achi, 17 dic)
   Cada misión grande tiene su propio monstruo según de qué trata
   (platos, ropa, baño, polvo, basura, papeleo, nevera, compra, plantas).
   Con mucha vida están chulitos; con poca, asustados; derrotados, KO.
   Álbum de jefes derrotados en S.jefesAlbum.
   ===================================================================== */
(function(){
const sinTilde = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const T = "#1e1528";

/* cara común: ojos y boca según la vida (hp 0..1) */
function cara(hp, y=-6, sep=14, esc=1){
  const ko = hp<=0, miedo = hp<=.5;
  const ojo = x => ko ? `<path d="M${x-5} ${y-5} l10 10 M${x+5} ${y-5} l-10 10" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${8*esc}" ry="${(miedo?10:9)*esc}" fill="#fff" stroke="${T}" stroke-width="2"/><circle cx="${x+(miedo?0:1.5)}" cy="${y+(miedo?-1:1.5)}" r="${(miedo?3:4)*esc}" fill="${T}"/><circle cx="${x+2.5}" cy="${y-1.5}" r="1.3" fill="#fff"/>`;
  const cejas = ko||miedo ? `<path d="M${-sep-7} ${y-13} q7 -5 12 -2 M${sep+7} ${y-13} q-7 -5 -12 -2" stroke="${T}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    : `<path d="M${-sep-8} ${y-15} L${-sep+6} ${y-10} M${sep+8} ${y-15} L${sep-6} ${y-10}" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/>`;
  const boca = ko ? `<path d="M-8 ${y+22} q8 -6 16 0" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : miedo ? `<ellipse cx="0" cy="${y+21}" rx="6" ry="5" fill="${T}"/><path d="M${sep+16} ${y-8} q5 6 0 9 q-5 -3 0 -9z" fill="#8fd3ff"/>`
    : `<path d="M-12 ${y+18} Q0 ${y+27} 12 ${y+18}" stroke="${T}" stroke-width="3" fill="#fff" stroke-linecap="round"/><path d="M-7 ${y+19.5} l2.5 4 2.5 -4 M3 ${y+19.5} l2.5 4 2.5 -4" fill="#fff" stroke="${T}" stroke-width="1.1"/>`;
  return ojo(-sep)+ojo(sep)+cejas+boca;
}
const sombra = `<ellipse cy="52" rx="36" ry="6" fill="#0003"/>`;
/* ---------- nivel de la casa (logros) → rango del jefe ---------- */
const UMBRAL = [0,5,12,20,30];
const RANGOS = [{n:"",mult:1},{n:"Fuerte",mult:1.25},{n:"Élite",mult:1.5},{n:"Legendario",mult:2},{n:"Mítico",mult:2.5}];
const nivelCasa = () => { const n = Object.values((typeof S!=="undefined"&&S.logros)||{}).filter(Boolean).length, f = window.VACHI_NIVEL; return f || UMBRAL.filter(u=>n>=u).length; };
window.rangoJefe = () => RANGOS[Math.min(5, Math.max(1, nivelCasa()))-1];
window.jefeMult = () => rangoJefe().mult;
function adorno(){ const r = Math.min(5, Math.max(1, nivelCasa())); if(r<2) return ["",""];
  const col = r>=4 ? ["#ffd54a","#d9a400"] : r===3 ? ["#e6ebf2","#9aa6b8"] : ["#e7a868","#b5713a"];
  const corona = `<g class="jf-corona" transform="translate(0 -52)"><path d="M-18 6 L-21 -12 L-10 -3 L0 -16 L10 -3 L21 -12 L18 6Z" fill="${col[0]}" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/><rect x="-19" y="2" width="38" height="7" rx="2" fill="${col[1]}" stroke="${T}" stroke-width="2"/>${r>=4?`<circle cx="0" cy="5.5" r="2.4" fill="#e5484d"/><circle cx="-11" cy="5.5" r="2" fill="#2f6fd8"/><circle cx="11" cy="5.5" r="2" fill="#2bb673"/>`:""}</g>`;
  const aura = r>=5 ? `<g class="jf-fuego">${[-56,-46,-34,-20,20,34,46,56].map((x,i)=>`<path d="M${x} 46 C${x-14} ${16} ${x-6} ${-20} ${x+(x<0?-4:4)} ${-58+(i%2)*14} C${x+6} ${-20} ${x+14} ${16} ${x} 46Z" fill="${i%2?"#ff6a2b":"#ffb22b"}" opacity=".85"/>`).join("")+`<ellipse cx="0" cy="0" rx="58" ry="56" fill="#ff8a3d" opacity=".18"/>`}</g>`
    : r>=3 ? `<ellipse class="jf-aura" cx="0" cy="0" rx="58" ry="56" fill="${r===4?"#ff6fa3":"#9b7bff"}" opacity=".28"/>` : "";
  return [aura, corona]; }
const env = (cls, c) => { const [aura, corona] = adorno(); return `<svg viewBox="-60 -72 120 132" class="tm-bicho jf-${cls}">${aura}${sombra}<g class="tm-bicho-cuerpo">${c}${corona}</g></svg>`; };

const JEFES = [
 { id:"platos", nombre:"Hidra de los Platos", emoji:"🍽️", re:/plato|fregar los|friega|lavavajilla|vajilla|cubierto|sarten|olla/,
   svg:hp=>env("platos",`${[34,22,10,-2].map((y,i)=>`<ellipse cx="${i%2?3:-3}" cy="${y}" rx="40" ry="9" fill="#f4f8ff" stroke="${T}" stroke-width="2.5"/><ellipse cx="${i%2?3:-3}" cy="${y-1}" rx="28" ry="5" fill="#dbe8f7"/>`).join("")}
     <path d="M-34 -2 C-40 -40 -16 -50 0 -50 C16 -50 40 -40 34 -2Z" fill="#8ec9ff" stroke="${T}" stroke-width="3"/>
     <g fill="#fff" stroke="#b9d9f5" stroke-width="1.2"><circle cx="-30" cy="-44" r="6"/><circle cx="-20" cy="-52" r="4"/><circle cx="26" cy="-48" r="5"/><circle cx="36" cy="-38" r="3"/></g>
     <path d="M40 8 l14 -20 M50 -16 l2 -8 M54 -14 l4 -6 M46 -18 l-1 -8" stroke="${T}" stroke-width="3" stroke-linecap="round" fill="none"/>
     <rect x="-58" y="-10" width="16" height="11" rx="3" fill="#ffd36b" stroke="${T}" stroke-width="2"/><rect x="-58" y="-10" width="16" height="4" rx="2" fill="#5ad1a0"/>
     ${cara(hp,-26,13,.9)}`) },
 { id:"ropa", nombre:"Monstruo de la Ropa Sucia", emoji:"🧦", re:/ropa|lavadora|colada|tender|planchar|doblar|secadora|sabanas|toalla/,
   svg:hp=>env("ropa",`<path d="M-46 40 C-56 10 -40 -30 -10 -38 C10 -50 44 -30 46 0 C52 20 48 36 40 42Z" fill="#ff9fb4" stroke="${T}" stroke-width="3"/>
     <path d="M-46 40 C-40 16 -24 8 -6 14 C8 4 30 6 40 42Z" fill="#8ec9ff" stroke="${T}" stroke-width="2.5"/><path d="M-20 20 l8 8 M-10 18 l8 8 M2 16 l8 8" stroke="#5f9fd8" stroke-width="2"/>
     <path d="M10 -40 C20 -54 34 -50 30 -38 L44 -30 C48 -26 44 -20 38 -22 L22 -30Z" fill="#ffd36b" stroke="${T}" stroke-width="2.5"/><path d="M26 -36 l6 3" stroke="#e0a92b" stroke-width="2"/>
     <path d="M-36 -22 q-10 -16 4 -24 q-8 12 4 18" fill="#b6f0d2" stroke="${T}" stroke-width="2"/>
     <g class="jf-peste" stroke="#9bc36b" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M-52 -10 q-4 -6 0 -12 q4 -6 0 -12"/><path d="M52 -6 q4 -6 0 -12 q-4 -6 0 -12"/></g>
     ${cara(hp,-12,14)}`) },
 { id:"bano", nombre:"Kraken del Baño", emoji:"🛁", re:/bano|vater|ducha|wc|inodoro|banera|lavabo|espejo/,
   svg:hp=>env("bano",`${[-1,1].map(l=>`<path d="M${l*20} 20 C${l*46} 18 ${l*56} -6 ${l*44} -20 C${l*38} -26 ${l*32} -20 ${l*38} -14" stroke="#38b59a" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#c8f2e6">${[0,1,2].map(i=>`<circle cx="${l*(30+i*7)}" cy="${16-i*12}" r="1.8"/>`).join("")}</g>`).join("")}
     <path d="M-30 24 C-38 -20 -22 -48 0 -48 C22 -48 38 -20 30 24Z" fill="#4fcfb0" stroke="${T}" stroke-width="3"/><g fill="#38b59a"><circle cx="-16" cy="-34" r="4"/><circle cx="14" cy="-38" r="3"/><circle cx="20" cy="-26" r="2.5"/></g>
     <path d="M-52 18 H52 L46 44 C44 50 40 52 34 52 H-34 C-40 52 -44 50 -46 44Z" fill="#fff" stroke="${T}" stroke-width="3"/><path d="M-52 18 H52" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
     <g fill="#fff" stroke="#bde7ff" stroke-width="1.2"><circle cx="-40" cy="14" r="6"/><circle cx="-30" cy="12" r="4"/><circle cx="36" cy="13" r="5"/></g>
     <g transform="translate(40 4)"><ellipse rx="8" ry="6" fill="#ffd36b" stroke="${T}" stroke-width="1.8"/><circle cx="-4" cy="-7" r="5" fill="#ffd36b" stroke="${T}" stroke-width="1.8"/><path d="M-10 -7 l-5 1 5 2z" fill="#ff8a3d"/></g>
     ${cara(hp,-18,13)}`) },
 { id:"polvo", nombre:"Polvorón Gigante", emoji:"🌪️", re:/aspirar|barrer|polvo|suelo|fregona|mopa|limpiar|ordenar|recoger|desorden|armario|cajon/,
   svg:hp=>env("polvo",`<g fill="#b9b3c4" stroke="${T}" stroke-width="2.5">${[[-30,10,22],[30,10,22],[-18,-22,22],[18,-24,24],[0,24,26],[0,-6,30]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
     <g fill="#cfcad8">${[[-30,10,18],[30,10,18],[-18,-22,18],[18,-24,20],[0,24,22],[0,-6,27]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
     <g class="jf-motas" fill="#8f879c">${[[-50,-30],[48,-40],[-54,20],[52,26],[-36,-50],[30,-56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4"/>`).join("")}</g>
     <path d="M-6 -46 q6 -12 14 -4" stroke="${T}" stroke-width="2.5" fill="none"/><circle cx="-20" cy="34" r="4" fill="#8f879c"/><circle cx="22" cy="36" r="3" fill="#8f879c"/>
     ${cara(hp,-8,14)}`) },
 { id:"basura", nombre:"Bestia del Contenedor", emoji:"🗑️", re:/basura|reciclar|contenedor|vidrio|carton|residuos/,
   svg:hp=>env("basura",`<path d="M-34 -22 L34 -22 L28 48 H-28Z" fill="#3fae6a" stroke="${T}" stroke-width="3"/><path d="M-16 -14 V40 M0 -14 V42 M16 -14 V40" stroke="#2c8a52" stroke-width="3"/>
     <g class="jf-tapa"><path d="M-42 -24 L40 -36 L42 -26 L-40 -14Z" fill="#2c8a52" stroke="${T}" stroke-width="3" stroke-linejoin="round"/><rect x="-8" y="-38" width="16" height="7" rx="3" fill="#2c8a52" stroke="${T}" stroke-width="2" transform="rotate(-8)"/>
     <path d="M-30 -24 C-34 -40 -20 -44 -18 -30 C-14 -42 0 -40 -6 -26" fill="#ffd84a" stroke="${T}" stroke-width="2"/></g>
     <g class="jf-moscas" fill="${T}">${[[-46,-44],[44,-50],[50,-20]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="2.6"/><ellipse cx="-3" cy="-3" rx="3" ry="1.8" fill="#fff8" stroke="${T}" stroke-width=".6"/><ellipse cx="3" cy="-3" rx="3" ry="1.8" fill="#fff8" stroke="${T}" stroke-width=".6"/></g>`).join("")}</g>
     <path d="M30 10 l10 6 -10 4z" fill="#ff8a8a" stroke="${T}" stroke-width="1.5"/>${cara(hp,4,12)}`) },
 { id:"papeleo", nombre:"Fantasma del Papeleo", emoji:"📄", re:/pagar|factura|papel|tramite|banco|impuesto|hacienda|correo|email|mail|seguro|formulario|contrato|alquiler|cita med|medico|renovar|dni|pasaporte|visa|nie/,
   svg:hp=>env("papeleo",`<path d="M-34 44 C-36 10 -40 -44 0 -48 C40 -44 36 10 34 44 L24 36 L14 46 L4 36 L-6 46 L-16 36 L-26 46Z" fill="#fffdf6" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
     <g stroke="#cfd8ea" stroke-width="2">${[18,26,34].map(y=>`<path d="M-24 ${y} H24"/>`).join("")}</g><path d="M20 -44 L34 -30 L20 -30Z" fill="#e9e3d3" stroke="${T}" stroke-width="2"/>
     <g class="jf-sobres">${[[-52,-26,-14],[50,-8,12]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-10" y="-7" width="20" height="14" rx="2" fill="#fff" stroke="${T}" stroke-width="1.8"/><path d="M-10 -7 L0 1 L10 -7" stroke="${T}" stroke-width="1.6" fill="none"/></g>`).join("")}
     <text x="48" y="-40" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#f0508c">€</text></g>
     ${cara(hp,-12,13)}`) },
 { id:"nevera", nombre:"Yeti de la Nevera", emoji:"🧊", re:/nevera|cocina|horno|congelador|microondas|encimera|despensa|caducad/,
   svg:hp=>env("nevera",`<path d="M-40 44 C-50 0 -40 -46 0 -48 C40 -46 50 0 40 44Z" fill="#e8f6ff" stroke="${T}" stroke-width="3"/>
     <path d="M-40 -10 l-8 4 8 2 -6 6 8 0 M40 -10 l8 4 -8 2 6 6 -8 0 M-20 -46 l-2 -8 6 4 2 -8 4 8" stroke="${T}" stroke-width="2" fill="#e8f6ff" stroke-linejoin="round"/>
     <g fill="#9fdc6b" opacity=".9"><circle cx="-24" cy="26" r="5"/><circle cx="-16" cy="32" r="3"/><circle cx="26" cy="30" r="4"/></g>
     <g fill="#bfe6ff" stroke="${T}" stroke-width="1.5"><path d="M-30 44 l4 10 4 -10z"/><path d="M8 44 l3 8 3 -8z"/></g>
     <g transform="translate(40 18) rotate(10)"><path d="M-10 8 L10 8 L10 -4 L-10 4Z" fill="#ffd36b" stroke="${T}" stroke-width="1.8"/><circle cx="-2" cy="4" r="1.6" fill="#e0a92b"/><circle cx="5" cy="2" r="1.2" fill="#9fdc6b"/></g>
     ${cara(hp,-12,14)}`) },
 { id:"compra", nombre:"Carrito Glotón", emoji:"🛒", re:/compra|super|mercado|mercadona|lidl|carrefour|tienda/,
   svg:hp=>env("compra",`<path d="M-50 -40 H-38 L-28 28 H38" stroke="${T}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M-36 -30 H46 L38 20 H-28Z" fill="#ff8a3d" stroke="${T}" stroke-width="3" stroke-linejoin="round"/><g stroke="#e06a1e" stroke-width="2">${[-14,4,22].map(x=>`<path d="M${x} -30 L${x-2} 20"/>`).join("")}</g>
     <g><path d="M-20 -30 l6 -18 6 18" fill="#5ad1a0" stroke="${T}" stroke-width="2"/><rect x="10" y="-46" width="14" height="16" rx="3" fill="#fff" stroke="${T}" stroke-width="2"/><circle cx="34" cy="-36" r="7" fill="#e5484d" stroke="${T}" stroke-width="2"/></g>
     <circle cx="-20" cy="42" r="8" fill="#fff" stroke="${T}" stroke-width="3"/><circle cx="30" cy="42" r="8" fill="#fff" stroke="${T}" stroke-width="3"/>
     ${cara(hp,-12,13,.85)}`) },
 { id:"plantas", nombre:"Enredadera Traviesa", emoji:"🌿", re:/planta|regar|jardin|terraza|maceta|flores|huerto|cesped/,
   svg:hp=>env("plantas",`<path d="M-30 20 H30 L24 50 H-24Z" fill="#d9822b" stroke="${T}" stroke-width="3"/><rect x="-34" y="14" width="68" height="10" rx="3" fill="#c06d1e" stroke="${T}" stroke-width="2.5"/>
     <path d="M-28 16 C-34 -20 -20 -48 0 -48 C20 -48 34 -20 28 16Z" fill="#5bc26a" stroke="${T}" stroke-width="3"/>
     ${[-1,1].map(l=>`<path class="jf-rama" d="M${l*24} -4 C${l*48} -10 ${l*50} -34 ${l*40} -44" stroke="#3f9a4e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${l*44} -24 q${l*12} -4 ${l*10} 8 q${l*-10} 0 ${l*-10} -8z M${l*40} -44 q${l*10} -10 ${l*14} 2 q${l*-10} 4 ${l*-14} -2z" fill="#7bd88a" stroke="${T}" stroke-width="1.6"/>`).join("")}
     <path d="M-4 -48 q4 -12 12 -8 q-4 8 -12 8z" fill="#7bd88a" stroke="${T}" stroke-width="1.6"/><circle cx="14" cy="-42" r="5" fill="#ff7a8a" stroke="${T}" stroke-width="1.6"/>
     ${cara(hp,-16,12)}`) }
];
const GENERICO = { id:"bicho", nombre:"Bichito del Desorden", emoji:"👾", svg:null };
window.JEFES_TODOS = JEFES.concat([GENERICO]);
window.jefeDe = t => { const s = sinTilde(t && t.titulo); return JEFES.find(j=>j.re.test(s)) || GENERICO; };
window.jefeSVG = (hp, t, base) => { const j = jefeDe(t); if(j.svg) return j.svg(hp);
  const [aura, corona] = adorno(); return base(hp).replace('<ellipse', aura+'<ellipse').replace(/<\/g><\/svg>$/, corona+'</g></svg>'); };

/* ---------- La batalla final: Vale y Achi le tiran cosas al jefe ---------- */
const ARMAS = { platos:["🧽","🫧","🧽","🫧"], ropa:["🧺","🧴","🧦","🧺"], bano:["🧻","🪣","🧽","🧻"], polvo:["🧹","🌀","🧹","🌀"], basura:["♻️","🍌","♻️","🗑️"],
  papeleo:["✍️","📎","🖊️","📎"], nevera:["🔥","🧊","🔥","🧀"], compra:["🛍️","🥖","🛍️","🍎"], plantas:["✂️","💧","✂️","💧"], bicho:["💖","⭐","💖","⭐"] };
window.jefeBatallaHTML = (t, base) => {
  const j = jefeDe(t), a = ARMAS[j.id] || ARMAS.bicho, r = rangoJefe();
  const boss = h => j.svg ? j.svg(h) : jefeSVG(h, t, base), inner = svg => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const masc = q => typeof modeloSVG==="function" ? modeloSVG(q,"feliz") : "";
  /* tiros: Vale (izq) y Achi (der) alternando; el último, las dos a la vez */
  const tiros = [["v",.6,a[0]],["a",1.0,a[1]],["v",1.4,a[2]],["a",1.8,a[3]],["v",2.3,"💖"],["a",2.3,"💖"]];
  return `<div class="tm-rayos"></div>
  <div class="jf-equipo">⚔️ ¡Ataque en equipo!</div>
  <svg class="jf-arena" viewBox="-200 -175 400 330">
    <ellipse cx="0" cy="128" rx="190" ry="20" fill="#ffffff14"/>
    <g class="jf-vida-b"><rect x="-90" y="-168" width="180" height="12" rx="6" fill="#ffffff26"/><rect class="jf-vida" x="-90" y="-168" width="180" height="12" rx="6" fill="url(#jfGr)"/><text x="0" y="-174" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11" font-weight="700" fill="#fff">${j.emoji} ${esc(j.nombre)}${r.n?` · ${r.n}`:""}</text></g>
    <defs><linearGradient id="jfGr"><stop offset="0" stop-color="#ff5a6e"/><stop offset="1" stop-color="#ffd36b"/></linearGradient></defs>
    <g class="jf-boss"><svg x="-78" y="-150" width="156" height="172" viewBox="-60 -72 120 132"><g class="jf-vivo">${inner(boss(.3))}</g><g class="jf-ko">${inner(boss(0))}</g></svg>
      <g class="jf-estrellas" transform="translate(0 -112)">${[0,1,2].map(i=>`<text x="${(i-1)*22}" y="${i===1?-6:0}" font-size="14" text-anchor="middle">⭐</text>`).join("")}</g></g>
    <g class="jf-v"><svg x="-205" y="-20" width="120" height="175" viewBox="-110 -105 220 320">${masc("Vale")}</svg></g>
    <g class="jf-a"><svg x="85" y="-20" width="120" height="175" viewBox="-110 -105 220 320">${masc("Achi")}</svg></g>
    ${tiros.map(([q,d,e],i)=>`<g class="jf-tiro jf-de-${q}" style="animation-delay:${d}s"><text font-size="${e==="💖"?30:26}" text-anchor="middle" dominant-baseline="central">${e}</text></g>`).join("")}
    ${tiros.slice(0,5).map(([q,d],i)=>`<g class="jf-pow" style="animation-delay:${(d+.5).toFixed(2)}s" transform="translate(${(i%2?14:-14)} ${-70+(i%3)*10})"><path d="M0 -22 L6 -8 L22 -10 L10 0 L20 14 L4 8 L0 22 L-4 8 L-20 14 L-10 0 L-22 -10 L-6 -8Z" fill="#ffd36b" stroke="#1e1528" stroke-width="2"/><text y="4" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${i===4?11:10}" fill="#1e1528">${["¡POW!","¡ZAS!","¡PAF!","¡BOOM!","¡KO!"][i]}</text></g>`).join("")}
  </svg>
  <b class="jf-txt">¡Jefe derrotado!</b><span class="jf-txt2">${esc(t.titulo)} · +5⭐ para cada una</span><button class="jf-txt3">¡Toma ya! 💪</button>`;
};

/* álbum: se apunta cada jefe derrotado */
document.addEventListener("DOMContentLoaded", ()=>{
  const d0 = window.TMderrotar; if(typeof d0==="function") window.TMderrotar = function(id){
    const t = (S.tareas||[]).find(x=>x.id===id);
    if(t){ const j = jefeDe(t); S.jefesAlbum = S.jefesAlbum || []; S.jefesAlbum.push({ id: uid(), tipo: j.id, rango: rangoJefe().n, titulo: t.titulo, fecha: hoy(), por: (typeof yo!=="undefined"&&yo)||"" }); }
    return d0.apply(this, arguments); };
});
window.albumJefesHTML = base => { const al = S.jefesAlbum || [], todos = JEFES.concat([GENERICO]);
  const n = new Set(al.map(a=>a.tipo)).size;
  return `<div class="card jf-album"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📖 Álbum de jefes</h2><span class="muted">${n}/${todos.length}</span></div>
    <div class="jf-grid">${todos.map(j=>{ const v = al.filter(a=>a.tipo===j.id), ok = v.length>0;
      return `<div class="jf-carta ${ok?"ok":""}" ${ok?`onclick="toast('${j.emoji} ${esc(j.nombre)}: derrotado ${v.length} ${v.length===1?"vez":"veces"} · la última: ${esc(v[v.length-1].titulo).replace(/'/g,"")}')"`:""}>${j.svg ? j.svg(ok?0:1) : base(ok?0:1)}<b>${ok?esc(j.nombre):"???"}</b>${ok&&v.length>1?`<i>×${v.length}</i>`:""}</div>`; }).join("")}</div>
    <small class="muted">Cada misión grande trae su jefe según de qué va. ¡A por la colección completa!</small></div>`; };

document.head.insertAdjacentHTML("beforeend", `<style>
.jf-bat{justify-content:center}.jf-arena{position:relative;width:min(96vw,460px);height:auto;overflow:visible}
.jf-equipo{position:relative;margin-bottom:14px;font-family:Fredoka,system-ui;font-weight:700;font-size:1.2rem;color:#ffd36b;animation:jf-equipo 1.2s both}@keyframes jf-equipo{0%{opacity:0;transform:scale(2)}25%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:.0}}
.jf-v{animation:jf-lanzaV 2.6s .2s both,jf-salta .6s 3.1s ease-in-out infinite alternate}.jf-a{animation:jf-lanzaA 2.6s .2s both,jf-salta .6s 3.25s ease-in-out infinite alternate}
@keyframes jf-lanzaV{0%{transform:translateX(-60px)}12%{transform:translateX(0)}17%,48%,85%{transform:translateX(14px) rotate(4deg)}22%,53%,90%,100%{transform:translateX(0)}}
@keyframes jf-lanzaA{0%{transform:translateX(60px)}12%{transform:translateX(0)}32%,63%,85%{transform:translateX(-14px) rotate(-4deg)}37%,68%,90%,100%{transform:translateX(0)}}
@keyframes jf-salta{to{transform:translateY(-14px)}}
.jf-tiro{opacity:0;animation:jf-tiroV .55s ease-in both}.jf-tiro.jf-de-a{animation-name:jf-tiroA}
@keyframes jf-tiroV{0%{opacity:0;transform:translate(-130px,10px) rotate(0)}6%{opacity:1}50%{transform:translate(-70px,-110px) rotate(200deg)}95%{opacity:1;transform:translate(-6px,-70px) rotate(400deg) scale(1.2)}100%{opacity:0;transform:translate(0,-70px) scale(.4)}}
@keyframes jf-tiroA{0%{opacity:0;transform:translate(130px,10px) rotate(0)}6%{opacity:1}50%{transform:translate(70px,-110px) rotate(-200deg)}95%{opacity:1;transform:translate(6px,-70px) rotate(-400deg) scale(1.2)}100%{opacity:0;transform:translate(0,-70px) scale(.4)}}
.jf-pow{opacity:0;animation:jf-pow .45s both}.jf-pow>*{transform-box:fill-box}@keyframes jf-pow{0%{opacity:0;scale:.2}40%{opacity:1;scale:1.25}100%{opacity:0;scale:1}}
.jf-boss{animation:jf-boss 3.4s both}@keyframes jf-boss{0%,30%{transform:translate(0,0)}33%{transform:translate(-8px,0) rotate(-4deg)}36%{transform:translate(6px,0)}39%,42%{transform:translate(0,0)}45%{transform:translate(8px,0) rotate(4deg)}48%{transform:translate(-6px,0)}51%,57%{transform:translate(0,0)}60%{transform:translate(-8px,0) rotate(-4deg)}63%{transform:translate(6px,0)}66%,68%{transform:translate(0,0)}71%{transform:translate(8px,0) rotate(5deg)}74%,80%{transform:translate(0,0)}84%{transform:translate(0,-8px) scale(1.05)}100%{transform:translate(0,14px) rotate(-8deg)}}
.jf-ko{opacity:0;animation:jf-on .2s 2.85s both}.jf-vivo{animation:jf-off .2s 2.85s both}@keyframes jf-on{to{opacity:1}}@keyframes jf-off{to{opacity:0}}
.jf-estrellas{opacity:0;animation:jf-on .3s 3s both}.jf-estrellas text{animation:jf-gira 1.2s 3s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes jf-gira{to{transform:rotate(360deg)}}
.jf-vida{transform-box:fill-box;transform-origin:0 50%;animation:jf-vida 3s .2s both}@keyframes jf-vida{0%,30%{transform:scaleX(1)}36%{transform:scaleX(.8)}48%{transform:scaleX(.62)}60%{transform:scaleX(.42)}72%{transform:scaleX(.24)}88%,100%{transform:scaleX(0)}}
.jf-bat b.jf-txt{animation:j2-mano .6s 3.3s both}.jf-bat .jf-txt2{animation:j2-mano .6s 3.45s both}.jf-bat .jf-txt3{animation:j2-mano .6s 3.6s both}
.jf-aura{transform-box:fill-box;transform-origin:center;animation:jf-late 1.6s ease-in-out infinite}@keyframes jf-late{50%{transform:scale(1.08);opacity:.4}}
.jf-fuego path{transform-box:fill-box;transform-origin:50% 100%;animation:jf-llama .5s ease-in-out infinite alternate}.jf-fuego path:nth-child(2n){animation-delay:.25s}@keyframes jf-llama{to{transform:scaleY(1.12) scaleX(.9)}}
.jf-album h2{font-size:1rem}.jf-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:10px 0 6px}
.jf-carta{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:14px;background:#f6f2fa;text-align:center}
.jf-carta svg{width:100%;height:auto;filter:brightness(0) opacity(.18)}.jf-carta.ok{background:linear-gradient(160deg,#fff4d6,#ffe1ea);cursor:pointer}.jf-carta.ok svg{filter:none}
.jf-carta b{font-size:.52rem;line-height:1.1;color:var(--ink2,#4a4058)}.jf-carta i{position:absolute;top:2px;right:4px;font-style:normal;font-size:.6rem;font-weight:800;color:#f0508c}
.jf-peste path{animation:jf-sube 1.6s ease-in-out infinite}@keyframes jf-sube{0%{opacity:0;transform:translateY(4px)}50%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}
.jf-moscas g{animation:jf-mosca 1.2s ease-in-out infinite alternate}@keyframes jf-mosca{to{transform:translate(4px,-4px)}}
.jf-motas circle{animation:jf-sube 2s ease-in-out infinite}.jf-motas circle:nth-child(2n){animation-delay:.7s}
.jf-sobres g{animation:jf-mosca 1.6s ease-in-out infinite alternate}
.jf-tapa{transform-box:fill-box;transform-origin:0% 100%;animation:jf-tapa 2.2s ease-in-out infinite}@keyframes jf-tapa{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-12deg)}}
.jf-rama{animation:jf-mosca 1.8s ease-in-out infinite alternate}
@media (prefers-reduced-motion:reduce){.jf-peste path,.jf-moscas g,.jf-motas circle,.jf-sobres g,.jf-tapa,.jf-rama{animation:none}}
</style>`);
})();

/* =====================================================================
   Animaciones de jefe "de verdad" (Achi, 25 dic: "más profesional").
   - Entrada cinemática: si el de la semana pasada se escapó, primero huye
     dejando polvo; luego bandas de aviso, foco, el jefe cae con aplastamiento,
     nube de polvo, temblor de cámara y su ficha (vida, rango, días).
   - Golpe: congelado de impacto, destello blanco, retroceso, tajo, chispas,
     número de daño en arco, temblor y barra de vida con estela roja.
   - En reposo: respira, flota con su sombra y, con poca vida, tiembla y suda.
   - Derrota: destello y temblor en el KO de la batalla final.
   Todo con CSS/SVG (sin librerías) y respetando "reducir movimiento".
   ===================================================================== */
(function(){
const quieto = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const capa = () => document.querySelector("dialog[open]") || document.body;
const son = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };

/* ---------- Entrada ---------- */
window.JFentrada = ({ t, svg, svgVivo, nombre, vida, dias, vuelve, escapado, escapadoSVG, fin }) => {
  const ov = document.createElement("div"); ov.className = "jfe" + (quieto() ? " jfe-q" : "");
  const banda = txt => `<div class="jfe-banda"><div>${(txt+" · ").repeat(14)}</div></div>`;
  ov.innerHTML = `<div class="jfe-fondo"></div>
    ${escapado ? `<div class="jfe-huye"><div class="jfe-huye-b">${escapadoSVG||""}</div><div class="jfe-polvo">${[0,1,2,3,4].map(i=>`<i style="--i:${i}"></i>`).join("")}</div>
      <div class="jfe-huye-t">💨 «${esc(escapado.titulo)}» se escapó<small>con un ${escapado.vida}% de vida · sin castigo… por ahora</small></div></div>` : ""}
    <div class="jfe-esc" style="--d:${escapado?2.1:0}s">
      <div class="jfe-top">${banda(vuelve ? "⚠ HA VUELTO" : "⚠ NUEVO JEFE")}</div><div class="jfe-bot">${banda("JEFE DE LA SEMANA")}</div>
      <div class="jfe-foco"></div>
      <div class="jfe-boss"><div class="jfe-cae">${svgVivo||svg}</div><div class="jfe-sombra"></div><div class="jfe-nube">${[0,1,2,3,4,5,6,7].map(i=>`<i style="--a:${i*45}deg"></i>`).join("")}</div></div>
      <div class="jfe-ficha"><small>${vuelve ? "😤 ¡HA VUELTO CON REVANCHA!" : "👾 JEFE DE LA SEMANA"}</small><b>${nombre}</b><p>${esc(t.titulo)}</p>
        <div class="jfe-stats"><span>❤️ ${vida} de vida</span><span>⏳ ${dias}</span></div>
        <button>¡A por él! ⚔️</button><a href="#" class="jfe-salta">Saltar</a></div></div>`;
  document.body.appendChild(ov);
  const d = escapado ? 2100 : 0;
  if(escapado) setTimeout(()=>son("toque"), 300);
  setTimeout(()=>{ son("jefe"); vib([40,30,120]); ov.classList.add("jfe-tiembla"); setTimeout(()=>ov.classList.remove("jfe-tiembla"), 500); }, d + 1150);
  const cerrarlo = e => { if(e) e.preventDefault(); ov.classList.add("fuera"); setTimeout(()=>{ ov.remove(); fin && fin(); }, 380); };
  ov.querySelector(".jfe-ficha button").onclick = cerrarlo; ov.querySelector(".jfe-salta").onclick = cerrarlo;
};

/* ---------- Golpe ---------- */
function chispas(x, y, n, col){ for(let i=0;i<n;i++){ const s = document.createElement("i"), a = Math.random()*Math.PI*2, r = 50 + Math.random()*70;
  s.className = "jfg-chispa"; s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;--c:${col[i%col.length]};--s:${.5+Math.random()*.9}`;
  capa().appendChild(s); setTimeout(()=>s.remove(), 700); } }
window.JFgolpe = (dano, vidaAntes, vidaDespues) => {
  const enDlg = document.querySelector("dialog[open] #tmJefeDlg .tm-bicho-w"), cajas = enDlg ? [enDlg] : [...document.querySelectorAll(".tm-jefe-izq")].filter(e=>e.offsetParent);
  cajas.forEach(c => { c.classList.remove("jfg-hit"); void c.offsetWidth; c.classList.add("jfg-hit");
    const r = c.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height*.45;
    if(!quieto()){ chispas(x, y, 14, ["#ffd36b","#fff","#ff5a6e","#7c5cff"]);
      const tj = document.createElement("div"); tj.className = "jfg-tajo"; tj.style.left = x+"px"; tj.style.top = y+"px"; tj.style.setProperty("--w", r.width*1.3+"px"); capa().appendChild(tj); setTimeout(()=>tj.remove(), 500); }
    const n = document.createElement("div"); n.className = "jfg-num" + (dano >= 10 ? " grande" : ""); n.innerHTML = `-${dano}<small>${vidaDespues<=.35 && vidaDespues>0 ? "¡CASI!" : dano>=10 ? "¡CRÍTICO!" : ""}</small>`;
    n.style.left = (x + (Math.random()*30-15))+"px"; n.style.top = (r.top + r.height*.28)+"px"; capa().appendChild(n); setTimeout(()=>n.remove(), 1200);
  });
  const dlg = document.getElementById("tmJefeDlg"); if(dlg && !quieto()){ dlg.classList.remove("jfg-cam"); void dlg.offsetWidth; dlg.classList.add("jfg-cam"); }
  // estela roja de la vida que se pierde
  document.querySelectorAll("#tmVida, .tm-jefe .tm-vida i").forEach(b => { const p = b.parentElement; if(!p) return; p.style.position = "relative";
    let g = p.querySelector(".jfg-estela"); if(!g){ g = document.createElement("b"); g.className = "jfg-estela"; p.insertBefore(g, b); }
    g.style.transition = "none"; g.style.width = (vidaAntes*100)+"%"; void g.offsetWidth; g.style.transition = "width .7s .35s ease-in"; g.style.width = (vidaDespues*100)+"%"; });
  document.querySelectorAll(".tm-jefe .tm-vida i").forEach(b => b.style.width = (vidaDespues*100).toFixed(0)+"%");
  document.querySelectorAll(".tm-jefe-izq, #tmJefeDlg .tm-bicho-w").forEach(c => c.classList.toggle("jf-debil", vidaDespues>0 && vidaDespues<=.35));
};
document.addEventListener("DOMContentLoaded", ()=>{
  const g0 = window.TMgolpe; if(typeof g0==="function") window.TMgolpe = function(id){
    const antes = S.jefeDano && S.jefeDano.id===id ? (S.jefeDano.n||0) : 0, t = (S.tareas||[]).find(x=>x.id===id);
    const r = g0.apply(this, arguments);
    try{ const desp = S.jefeDano && S.jefeDano.id===id ? (S.jefeDano.n||0) : antes; if(t && desp>antes){ const max = Math.max(10, Math.round(t.puntos*3*(window.jefeMult?jefeMult():1)));
      JFgolpe(desp-antes, 1-antes/max, Math.max(0, 1-desp/max)); } }catch(e){}
    return r; };
  // con poca vida, tiembla y suda también en la tarjeta
  const marcar = () => { try{ const id = S.jefeId, t = id && (S.tareas||[]).find(x=>x.id===id); if(!t) return; const max = Math.max(10, Math.round(t.puntos*3*(window.jefeMult?jefeMult():1)));
    const v = 1 - ((S.jefeDano && S.jefeDano.id===id) ? (S.jefeDano.n||0) : 0)/max; document.querySelectorAll(".tm-jefe-izq").forEach(c=>c.classList.toggle("jf-debil", v>0 && v<=.35)); }catch(e){} };
  new MutationObserver(()=>{ if(document.querySelector(".tm-jefe-izq:not(.jf-marcado)")){ document.querySelectorAll(".tm-jefe-izq").forEach(c=>c.classList.add("jf-marcado")); marcar(); } }).observe(document.body, { childList:true, subtree:true });
  // KO de la batalla final: destello y temblor
  const d0 = window.TMderrotar; if(typeof d0==="function") window.TMderrotar = function(){ const r = d0.apply(this, arguments);
    if(!quieto()) setTimeout(()=>{ const ov = document.querySelector(".tm-victoria"); if(!ov) return; ov.classList.add("jf-koflash"); vib([80,40,200]); setTimeout(()=>ov.classList.remove("jf-koflash"), 700); }, 2800);
    return r; };
});

document.head.insertAdjacentHTML("beforeend", `<style>
/* reposo */
.tm-jefe-izq,.tm-bicho-w{position:relative}
.tm-jefe-izq>svg,.tm-bicho-w>svg{animation:jf-flota 2.6s ease-in-out infinite;filter:drop-shadow(0 6px 0 #1e152822)}
@keyframes jf-flota{50%{transform:translateY(-4px)}}
.jf-debil>svg{animation:jf-tiembla .18s linear infinite!important}
@keyframes jf-tiembla{25%{transform:translate(-1.5px,0) rotate(-1deg)}75%{transform:translate(1.5px,0) rotate(1deg)}}
.jf-debil::after{content:"💧";position:absolute;right:8%;top:6%;font-size:14px;animation:jf-sudor 1.1s ease-in infinite}
@keyframes jf-sudor{0%{opacity:0;transform:translateY(-4px)}30%{opacity:1}100%{opacity:0;transform:translateY(16px)}}
/* golpe */
.jfg-hit>svg{animation:jfg-hit .55s cubic-bezier(.2,.8,.3,1)!important}
@keyframes jfg-hit{0%{transform:none;filter:brightness(1)}6%,16%{transform:scale(1.04,.94);filter:brightness(0) invert(1)}22%{transform:translateX(14px) rotate(7deg) scale(.96,1.05);filter:brightness(1.4)}48%{transform:translateX(-6px) rotate(-3deg)}72%{transform:translateX(2px)}100%{transform:none;filter:none}}
.jfg-chispa{position:fixed;width:9px;height:9px;border-radius:2px;background:var(--c);z-index:10002;pointer-events:none;transform:translate(-50%,-50%) rotate(45deg) scale(var(--s));animation:jfg-chispa .6s cubic-bezier(.1,.7,.3,1) forwards;box-shadow:0 0 6px var(--c)}
@keyframes jfg-chispa{to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(225deg) scale(0);opacity:0}}
.jfg-tajo{position:fixed;height:5px;width:var(--w);z-index:10002;pointer-events:none;border-radius:5px;background:linear-gradient(90deg,transparent,#fff 40%,#ffd36b 60%,transparent);box-shadow:0 0 14px #fff;transform:translate(-50%,-50%) rotate(-28deg) scaleX(0);animation:jfg-tajo .42s ease-out forwards}
@keyframes jfg-tajo{30%{transform:translate(-50%,-50%) rotate(-28deg) scaleX(1);opacity:1}100%{transform:translate(-50%,-50%) rotate(-28deg) scaleX(1.1);opacity:0}}
.jfg-num{position:fixed;z-index:10003;pointer-events:none;transform:translateX(-50%);font-family:Fredoka,system-ui;font-weight:800;font-size:30px;color:#fff;-webkit-text-stroke:2px #1e1528;paint-order:stroke;text-shadow:0 3px 0 #1e1528;animation:jfg-num 1.1s cubic-bezier(.2,.9,.3,1) forwards;text-align:center;line-height:1}
.jfg-num.grande{font-size:40px;color:#ffd36b}.jfg-num small{display:block;margin-top:3px;font-size:12px;letter-spacing:.08em;color:#ff5a6e;-webkit-text-stroke:1px #1e1528}
@keyframes jfg-num{0%{opacity:0;transform:translate(-50%,10px) scale(.3)}18%{opacity:1;transform:translate(-50%,-18px) scale(1.25)}35%{transform:translate(-20%,-26px) scale(1)}100%{opacity:0;transform:translate(20%,-48px) scale(.9)}}
.jfg-cam{animation:jfg-cam .35s}@keyframes jfg-cam{20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}}
.jfg-estela{position:absolute;left:0;top:0;bottom:0;border-radius:inherit;background:#ff5a6e;opacity:.85}
.tm-vida i{position:relative;z-index:1}
.jf-koflash::after{content:"";position:fixed;inset:0;background:#fff;z-index:5;pointer-events:none;animation:jf-flash .6s ease-out forwards}.jf-koflash{animation:jfg-cam .4s 2}
@keyframes jf-flash{0%{opacity:.95}100%{opacity:0}}
/* entrada */
.jfe{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:"Plus Jakarta Sans",system-ui;transition:opacity .35s}
.jfe.fuera{opacity:0}
.jfe-fondo{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#3b2470 0%,#1e1528 55%,#0d0914 100%);animation:jf-on .4s both}
.jfe-huye{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:jfe-off .3s 1.9s forwards}
.jfe-huye-b{width:150px;animation:jfe-huye 1.6s .35s cubic-bezier(.6,-.3,.8,.6) forwards}.jfe-huye-b svg{width:100%;filter:grayscale(.3)}
@keyframes jfe-huye{0%{transform:none}15%{transform:translateX(-14px) scale(1.05,.92)}30%{transform:translateX(0) rotate(-6deg)}100%{transform:translateX(120vw) rotate(-12deg)}}
.jfe-polvo{position:relative;height:0}.jfe-polvo i{position:absolute;left:calc(-60px + var(--i)*24px);top:-20px;width:30px;height:30px;border-radius:50%;background:#cbb8ef55;opacity:0;animation:jfe-polvo .9s calc(.6s + var(--i)*.12s) ease-out forwards}
@keyframes jfe-polvo{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:translate(-30px,-10px) scale(1.8)}}
.jfe-huye-t{color:#fff;text-align:center;margin-top:30px;font-family:Fredoka,system-ui;font-weight:700;font-size:20px;animation:j2-mano .5s .5s both}.jfe-huye-t small{display:block;font:600 13px "Plus Jakarta Sans",system-ui;color:#cbb8ef;margin-top:4px}
@keyframes jfe-off{to{opacity:0;visibility:hidden}}
.jfe-esc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.jfe-top,.jfe-bot,.jfe-foco,.jfe-cae,.jfe-sombra,.jfe-ficha{animation-delay:calc(var(--d) + var(--o,0s))!important}
.jfe-top,.jfe-bot{position:absolute;left:-10%;right:-10%;height:34px;background:#ffd36b;overflow:hidden;transform:rotate(-4deg);box-shadow:0 4px 0 #1e1528;animation:jfe-banda .5s cubic-bezier(.2,1.3,.4,1) both}
.jfe-top{top:9%}.jfe-bot{bottom:8%;--o:.1s;transform:rotate(-4deg)}
@keyframes jfe-banda{from{transform:rotate(-4deg) translateX(-110%)}}
.jfe-banda div{white-space:nowrap;font:800 15px/34px Fredoka,system-ui;letter-spacing:.12em;color:#1e1528;animation:jfe-cinta 8s linear infinite}.jfe-bot .jfe-banda div{animation-direction:reverse}
@keyframes jfe-cinta{to{transform:translateX(-50%)}}
.jfe-foco{position:absolute;top:-10%;left:50%;width:340px;height:70%;transform:translateX(-50%);background:linear-gradient(#ffffff26,transparent 90%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);--o:.3s;animation:jf-on .5s both}
.jfe-boss{position:relative;width:190px;height:200px;margin-top:-40px}
.jfe-cae{position:absolute;inset:0;--o:.6s;animation:jfe-cae .7s cubic-bezier(.55,0,.9,.5) both;transform-origin:50% 100%}
.jfe-cae svg{width:100%;height:100%;overflow:visible}
@keyframes jfe-cae{0%{transform:translateY(-120vh) scale(.9,1.2)}78%{transform:translateY(0) scale(.92,1.12)}86%{transform:translateY(6px) scale(1.25,.72)}94%{transform:translateY(-8px) scale(.95,1.06)}100%{transform:none}}
.jfe-sombra{position:absolute;left:15%;right:15%;bottom:-4px;height:16px;border-radius:50%;background:#000a;--o:.6s;animation:jfe-sombra .7s ease-in both}@keyframes jfe-sombra{from{transform:scale(.1);opacity:0}}
.jfe-nube i{position:absolute;left:50%;bottom:0;width:48px;height:48px;margin-left:-24px;border-radius:50%;background:radial-gradient(circle,#f1e9ffcc 0,#e9defb88 38%,transparent 70%);opacity:0;--o:1.15s;animation:jfe-nube .8s ease-out both;animation-delay:calc(var(--d) + 1.15s)}
@keyframes jfe-nube{0%{opacity:0;transform:rotate(var(--a)) translateX(10px) scale(.4)}5%{opacity:.95}100%{opacity:0;transform:rotate(var(--a)) translateX(120px) scale(1.6)}}
.jfe-ficha{position:relative;margin-top:22px;width:min(86vw,330px);background:#fff;border:3px solid #1e1528;border-radius:22px;box-shadow:0 7px 0 #1e1528;padding:14px 16px 12px;text-align:center;--o:1.45s;animation:jfe-ficha .55s cubic-bezier(.2,1.5,.4,1) both}
@keyframes jfe-ficha{from{opacity:0;transform:translateY(40px) scale(.7) rotate(4deg)}}
.jfe-ficha small{font-weight:800;color:#f0508c;letter-spacing:.08em;font-size:11.5px}.jfe-ficha b{display:block;font:800 19px Fredoka,system-ui;color:#7c5cff;margin:2px 0}
.jfe-ficha p{margin:0 0 8px;font-weight:700;color:#1e1528}.jfe-stats{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px}.jfe-stats span{background:#f1ecff;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700}
.jfe-ficha button{width:100%;background:linear-gradient(135deg,#e5484d,#f0508c);border:2.5px solid #1e1528;box-shadow:0 4px 0 #1e1528;font-size:1.05rem}
.jfe-salta{position:absolute;top:-34px;right:4px;color:#cbb8ef;font-size:12px;text-decoration:none}
.jfe-tiembla .jfe-esc{animation:jfg-cam .45s}
.jfe-q *{animation-duration:.01s!important;animation-delay:0s!important}.jfe-q .jfe-huye{display:none}
@media (prefers-reduced-motion:reduce){.tm-jefe-izq>svg,.tm-bicho-w>svg,.jf-debil>svg,.jf-debil::after{animation:none!important}}
</style>`);
})();
