/* =====================================================================
   Vachi · La casita (Achi, 27 dic: "un icono en la pantalla de inicio
   que muestre el estado de la casa")
   - CAestado(): junta el brillo de las zonas (limpieza.js) y el orden
     (orden.js) en un solo estado.
   - La casita con cara, sentada en la colina de Inicio.
   - La casa abierta por dentro: cada habitación brilla o se apaga según
     su zona, y los zapatos, la ropa o los vasos salen donde estén.
   Los dibujos de las cosas (CAcosa) los usa también orden.js.
   Se carga después de armario.js.
   ===================================================================== */
(function(){
const T = "#1e1528";
const yoA = () => { try{ return yo }catch(e){ return "" } };

/* ---------- Cosas dibujadas, centradas en 0,0 y de unos 34 px ---------- */
const P = (d, f, x="") => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const COSAS = {
  zapa: c => P("M-17 6 V-8 Q-12 -5 -7 -9 Q-3 0 6 1 Q16 2 17 6Z", c) + P("M-18 6 H18 Q18 11 14 11 H-15 Q-18 11 -18 6Z", "#fff") + `<path d="M-5 -4 l5 -3 M-1 -1 l5 -3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  bota: c => P("M-12 9 V-16 H3 V-1 Q14 0 15 9Z", c) + P("M-13 9 H16 V13 H-13Z", "#5b3a29") + `<path d="M-12 -11 H3" stroke="${T}" stroke-width="1.6"/>`,
  sandalia: c => P("M-17 7 Q-18 2 -10 3 Q4 5 14 2 Q19 3 17 8 Q14 11 -12 11 Q-17 11 -17 7Z", "#e8c79a") + P("M-8 4 Q-2 -10 8 3", "none", `style="stroke:${c};stroke-width:5"`),
  camiseta: c => P("M-7 -13 Q0 -8 7 -13 L18 -7 L13 2 L9 0 V14 H-9 V0 L-13 2 L-18 -7Z", c) + `<path d="M0 0 c-3 -4 -7 0 0 5 c7 -5 3 -9 0 -5" fill="#fff" opacity=".9"/>`,
  sudadera: c => P("M-7 -13 Q0 -6 7 -13 L15 -8 L18 9 L12 10 L10 0 V14 H-10 V0 L-12 10 L-18 9 L-15 -8Z", c) + P("M-5 5 H5 L7 11 H-7Z", "#ffffff55") + `<path d="M-2 -8 V-2 M2 -8 V-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  pantalon: c => P("M-10 -14 H10 L13 14 H3 L0 -3 L-3 14 H-13Z", c) + `<path d="M-10 -9 H10" stroke="${T}" stroke-width="1.4"/>`,
  calcetin: c => P("M-6 -14 H5 V1 Q14 4 12 10 Q8 15 -4 9 Q-7 6 -6 0Z", c) + `<path d="M-6 -9 H5" stroke="#fff" stroke-width="3"/>`,
  taza: c => P("M9 -6 Q19 -7 17 1 Q15 7 8 6", "none", `style="stroke-width:3.4"`) + P("M-12 -11 H10 V6 Q9 13 1 13 H-4 Q-12 13 -12 5Z", c) + `<path d="M-6 -3 q3 -4 5 0 q3 -4 5 0 q0 4 -5 7 q-5 -3 -5 -7" fill="#fff" opacity=".85"/>`,
  vaso: c => P("M-9 -13 H9 L6 13 H-6Z", "#e9f6ff") + `<path d="M-7.4 -3 H7.4 L5.4 11.5 H-5.4Z" fill="${c}" opacity=".7"/>`,
  llaves: c => `<circle cx="-7" cy="-5" r="7" fill="none" stroke="${T}" stroke-width="5"/><circle cx="-7" cy="-5" r="7" fill="none" stroke="${c}" stroke-width="2.6"/>` + P("M-3 0 L10 11 L13 8 L10 6 L12 3 L8 1 L6 3 L1 -3Z", "#ffd36b"),
  gafas: c => `<circle cx="-8" cy="1" r="7" fill="#cfeeff" stroke="${T}" stroke-width="2.6"/><circle cx="8" cy="1" r="7" fill="#cfeeff" stroke="${T}" stroke-width="2.6"/><path d="M-1 0 q1 -2 2 0 M-15 -1 l-2 -5 M15 -1 l2 -5" stroke="${T}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  movil: c => `<rect x="-8" y="-14" width="16" height="28" rx="4" fill="${T}"/><rect x="-6" y="-11" width="12" height="21" rx="1.5" fill="${c}"/>`,
  papel: c => P("M-11 -13 H6 L12 -7 V13 H-11Z", "#fff") + `<path d="M-6 -5 H6 M-6 0 H7 M-6 5 H3" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  paquete: c => P("M-15 -8 L0 -14 L15 -8 V9 L0 14 L-15 9Z", "#dba869") + P("M-15 -8 L0 -3 L15 -8 M0 -3 V14", "none"),
  libro: c => P("M-14 -9 H11 Q14 -9 14 -6 V10 H-11 Q-14 10 -14 7Z", c) + `<path d="M-11 6 H14" stroke="#fff" stroke-width="3"/><path d="M-6 -4 H6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
};
window.CAcosa = (k, c) => (COSAS[k]||COSAS.libro)(c||"#ff7a8a");

/* ---------- Estado ---------- */
window.CAestado = () => {
  const L = window.LPapi, z = {}; let limpio = 1;
  if(L){ L.asegurar(); S.zonas.forEach(x=>z[x.id] = L.brillo(x.id)); const v = Object.values(z); limpio = v.length ? v.reduce((a,b)=>a+b,0)/v.length : 1; }
  const o = window.ORestado ? ORestado() : { nota:null, pts:{} };
  return { limpio, orden:o.nota, pts:o.pts, zonas:z, total: o.nota==null ? limpio : limpio*.6 + o.nota*.4 };
};
const palabra = t => t>=.85 ? "Reluciente" : t>=.7 ? "A gusto" : t>=.5 ? "Vivida" : t>=.3 ? "Con sueño" : "Pide mimos";
window.CApalabra = palabra;

/* ---------- La casita con cara ---------- */
function carita(t){
  const oj = t>=.7 ? `<path d="M34 62 q5 -7 10 0 M56 62 q5 -7 10 0"/>` : t>=.5 ? `<circle cx="39" cy="60" r="2.6" fill="${T}"/><circle cx="61" cy="60" r="2.6" fill="${T}"/>` : t>=.3 ? `<path d="M34 60 h10 M56 60 h10"/><path d="M36 63 q3 2 6 0 M58 63 q3 2 6 0"/>` : `<path d="M34 59 q5 6 10 0 M56 59 q5 6 10 0"/>`;
  const bo = t>=.7 ? `<path d="M42 68 q8 9 16 0" fill="#fff"/>` : t>=.5 ? `<path d="M44 69 q6 4 12 0"/>` : `<path d="M47 71 q3 -3 6 0"/>`;
  return `<g fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${oj}${bo}</g><circle cx="31" cy="69" r="4" fill="#ff7a8a" opacity=".5"/><circle cx="69" cy="69" r="4" fill="#ff7a8a" opacity=".5"/>`;
}
window.CAcasita = t => {
  const pared = t>=.7 ? "#fff6e6" : t>=.5 ? "#fbeedd" : "#e9e1ea", tejado = t>=.5 ? "#f0508c" : "#b0668c";
  return `<svg viewBox="0 -6 100 106" class="ca-casita ${t>=.7?"bien":t>=.3?"":"zz"}" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="40" ry="5" fill="#0003"/>
    ${t>=.5?`<g class="ca-humo"><path d="M74 8 c-3 -4 -8 0 0 6 c8 -6 3 -10 0 -6" fill="#ff7a8a"/><path d="M74 8 c-3 -4 -8 0 0 6 c8 -6 3 -10 0 -6" fill="#fff"/></g>`:`<g class="ca-zz" font-family="Fredoka,system-ui" font-weight="700" fill="#7c5cff"><text x="76" y="14" font-size="13">z</text><text x="85" y="4" font-size="9">z</text></g>`}
    <g class="ca-cuerpo"><path d="M67 18 h13 v20 h-13z" fill="#c98a6b" stroke="${T}" stroke-width="2.6"/>
      <path d="M17 44 V88 Q17 93 22 93 H78 Q83 93 83 88 V44Z" fill="${pared}" stroke="${T}" stroke-width="2.6"/>
      <path d="M50 9 Q53 9 56 12 L93 44 Q96 49 90 50 H10 Q4 49 7 44 L44 12 Q47 9 50 9Z" fill="${tejado}" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M50 38 c-7 -10 -16 -1 0 9 c16 -10 7 -19 0 -9" transform="translate(0 -8)" fill="#fff" opacity=".9"/>
      <path d="M43 93 V84 Q43 78 50 78 Q57 78 57 84 V93Z" fill="#7c5cff" stroke="${T}" stroke-width="2.4"/>${carita(t)}
      ${t<.3?`<path d="M17 52 h12 M17 52 v12 M17 52 l9 9 M23 52 q1 5 -6 6" stroke="#a99bb5" stroke-width="1.3" fill="none"/>`:""}</g>
    ${t>=.7?`<g class="ca-brillos" fill="#ffd36b" stroke="${T}" stroke-width="1"><path d="M10 26 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z"/><path d="M90 62 l1.6 -5 l1.6 5 l5 1.6 l-5 1.6 l-1.6 5 l-1.6 -5 l-5 -1.6z"/></g>`:""}</svg>`;
};

/* ---------- La casa por dentro ---------- */
const W = 108, H = 78;   // tamaño de una habitación
const cosa = (k, c, x, y, r=0, s=.5) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${COSAS[k](c)}</g>`;
const L2 = (d, f, w=1.6) => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const CUARTOS = [
  ["z-dormitorio","#e5dcff","#cdb9a4",0,0,()=>
    L2("M8 70 V38 H13 V52 H66 V70 H61 V63 H13 V70Z","#b98a63") + L2("M14 46 q0 -5 5 -5 h9 q5 0 5 5 v6 h-19z","#fff") + L2("M32 52 q2 -9 12 -9 h14 q8 0 8 9 v8 H32z","#ff9db3") + L2("M82 34 h18 v36 h-18z","#d9b48c") + `<path d="M91 34 v36 M88 52 v4 M94 52 v4" stroke="${T}" stroke-width="1.4"/>`],
  ["z-bano","#cfeeff","#b9d3df",1,0,()=>
    L2("M12 48 H64 Q64 68 52 68 H24 Q12 68 12 48Z","#fff") + `<g fill="#fff" stroke="${T}" stroke-width="1.2"><circle cx="24" cy="46" r="5"/><circle cx="33" cy="44" r="6"/><circle cx="43" cy="46" r="5"/></g>` + L2("M60 48 v-14 q0 -4 5 -4","none",2.4) + L2("M80 58 h20 q0 8 -7 8 v4 h-6 v-4 q-7 0 -7 -8z","#fff") + L2("M82 24 h16 v20 h-16z","#eaf8ff")],
  ["z-ropa","#ffe3ef","#d8c3cd",2,0,()=>
    L2("M10 34 h32 v36 h-32z","#fff") + `<circle cx="26" cy="54" r="10" fill="#bfe4ff" stroke="${T}" stroke-width="1.8"/><path d="M17 55 q5 -4 9 0 t9 0" stroke="#7c5cff" stroke-width="2" fill="none"/><circle cx="16" cy="39" r="1.6" fill="#f0508c"/>` + `<path d="M50 24 Q76 30 102 22" stroke="${T}" stroke-width="1.6" fill="none"/>` + cosa("camiseta","#7fd0b0",64,36,0,.55) + cosa("calcetin","#ffb347",82,35,0,.5) + cosa("calcetin","#ffb347",92,34,0,.5)],
  ["z-entrada","#ffe3c7","#cfae8f",0,1,()=>
    L2("M10 18 h26 v52 h-26z","#7c5cff") + `<circle cx="31" cy="46" r="2" fill="#ffd36b" stroke="${T}"/>` + L2("M15 23 h16 v14 h-16z","#cfeeff") + `<path d="M46 26 H74" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/><path d="M52 26 v5 M60 26 v5 M68 26 v5" stroke="${T}" stroke-width="2"/>` + L2("M70 52 h32 v18 h-32z","#e2b98c") + `<path d="M70 61 h32" stroke="${T}" stroke-width="1.6"/>`],
  ["z-cocina","#fff1b8","#d8c79a",1,1,()=>
    L2("M8 24 h22 v46 h-22z","#dff3ff") + `<path d="M8 40 h22 M26 30 v5 M26 45 v6" stroke="${T}" stroke-width="1.6"/>` + L2("M30 48 h70 v22 h-70z","#fff") + L2("M29 45 h72 v5 h-72z","#f0a868") + `<path d="M53 50 v20 M77 50 v20" stroke="${T}" stroke-width="1.4"/>` + L2("M58 38 h16 v7 h-16z","#ff7a8a") + L2("M74 40 h6","none",2) + L2("M50 14 h32 l5 12 h-42z","#cbbfd6")],
  ["z-salon","#ffd9e4","#cfae9f",2,1,()=>
    L2("M12 50 q0 -8 7 -8 q2 -10 10 -10 h26 q8 0 10 10 q7 0 7 8 v16 h-60z","#7fb7ff") + L2("M20 52 h44 v10 h-44z","#a9d0ff") + L2("M30 42 l9 -5 l4 9 l-9 5z","#ffd36b") + L2("M86 70 v-24","none",2.4) + L2("M77 46 l4 -14 h10 l4 14z","#fff0b8") + L2("M20 12 h20 v14 h-20z","#fff") + `<path d="M22 24 l5 -6 l4 4 l3 -3 l4 5z" fill="#22b07d"/>`]
];
/* dónde sale cada cosa suelta: [habitación, dibujo, color, x, y, giro] y dónde cuando está en su sitio */
const SUELTAS = {
  zapatos:   { z:"z-entrada", mal:[["zapa","#f0508c",48,67,-12],["zapa","#4fa3ff",60,62,150],["bota","#a5673f",42,60,70]], bien:[["zapa","#f0508c",79,57,0],["zapa","#4fa3ff",93,57,0],["bota","#a5673f",79,65,0,.36]] },
  llaves:    { z:"z-entrada", mal:[["llaves","#f0508c",64,70,20]], bien:[["llaves","#f0508c",60,34,45]] },
  suelo:     { z:"z-dormitorio", mal:[["camiseta","#22b07d",72,69,20],["calcetin","#ffb347",50,72,80],["pantalon","#4fa3ff",24,72,96]], bien:[] },
  silla:     { z:"z-salon", mal:[["sudadera","#f0508c",60,40,14],["pantalon","#7c5cff",24,42,70]], bien:[] },
  vasos:     { z:"z-salon", mal:[["taza","#ff7a8a",78,68,0,.42],["vaso","#7c5cff",70,68,0,.42]], bien:[] },
  mesas:     { z:"z-cocina", mal:[["papel","#7c5cff",40,38,-10],["paquete","#dba869",90,37,0],["libro","#22b07d",42,42,6]], bien:[] }
};
window.CAinterior = e => {
  const cuarto = ([id, c, s, cx, cy, dib]) => { const z = (S.zonas||[]).find(x=>x.id===id); const b = e.zonas[id]==null ? 1 : e.zonas[id], x = 8+cx*W, y = 62+cy*H;
    const sueltas = Object.entries(SUELTAS).filter(([,v])=>v.z===id).map(([k,v])=>{ const n = e.pts[k]; return n==null ? "" : [...v.mal.slice(0, n===2?9:n===1?1:0), ...v.bien.slice(n===2?9:n===1?1:0)].map(a=>cosa(a[0],a[1],a[2],a[3],a[4],a[5]||.5)).join(""); }).join("");
    return `<g ${z?`role="button" tabindex="0" aria-label="${esc(z.nombre)}" onclick="event.stopPropagation();verZona('${id}')"`:""} class="ca-cuarto" transform="translate(${x} ${y})">
      <rect width="${W}" height="${H}" fill="${c}"/><rect y="68" width="${W}" height="10" fill="${s}"/>${dib()}${sueltas}
      ${b<.7?`<rect width="${W}" height="${H}" fill="#2a1840" opacity="${b<.4?.42:.2}"/>`:`<path class="ca-dest" d="M94 12 l1.8 -5 l1.8 5 l5 1.8 l-5 1.8 l-1.8 5 l-1.8 -5 l-5 -1.8z" fill="#fff" stroke="${T}" stroke-width=".8"/>`}
      ${b<.4?`<path d="M0 0 h20 M0 0 v20 M0 0 l15 15 M9 0 q1 8 -9 9 M16 0 q1 14 -16 16" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/><g fill="#cbbfd6" stroke="${T}" stroke-width=".8"><circle cx="38" cy="73" r="3.4"/><circle cx="100" cy="74" r="2.8"/></g>`:""}
      <rect width="${W}" height="${H}" fill="none" stroke="${T}" stroke-width="2.4"/></g>`; };
  return `<svg viewBox="0 0 340 226" class="ca-int"><path d="M170 6 Q176 6 181 10 L332 54 Q340 62 330 63 H10 Q0 62 8 54 L159 10 Q164 6 170 6Z" fill="#f0508c" stroke="${T}" stroke-width="2.6" stroke-linejoin="round"/><path d="M262 14 h20 v26 l-20 -6z" fill="#c98a6b" stroke="${T}" stroke-width="2.4"/>
    <circle cx="170" cy="38" r="13" fill="#fff6d8" stroke="${T}" stroke-width="2.2"/><path d="M170 37 c-4 -7 -12 0 0 8 c12 -8 4 -15 0 -8" fill="#f0508c"/>
    ${CUARTOS.map(cuarto).join("")}<path d="M4 219 H336" stroke="${T}" stroke-width="3" stroke-linecap="round"/></svg>`;
};

/* ---------- Inicio ---------- */
window.CAicono = () => { try{ const t = CAestado().total; return `<button class="ca-ico" onclick="CAver()" aria-label="Estado de la casa: ${palabra(t)}">${CAcasita(t)}<span>${palabra(t)}</span></button>`; }catch(e){ return ""; } };
const barra = (n, v, ir) => `<button class="ca-barra" onclick="event.stopPropagation();ir('${ir}')"><span>${n}</span><i><b style="width:${v==null?0:Math.round(v*100)}%"></b></i><em>${v==null?"Sin mirar":Math.round(v*100)+"%"}</em></button>`;
const cuerpo = e => { const sig = window.ORsiguiente ? ORsiguiente() : null;
  return `${CAinterior(e)}<div class="ca-barras">${barra("Limpieza", e.limpio, "limpieza")}${barra("Orden", e.orden, "orden")}</div>
    ${sig?`<div class="ca-sig"><div><small>Lo que más ayuda ahora</small><b>${esc(sig.t)}</b></div><button onclick="event.stopPropagation();try{cerrar()}catch(e){};${sig.f}">${esc(sig.b)}</button></div>`:""}`; };
window.CAtarjeta = () => { try{ const e = CAestado(); return `<div class="ca-tarj"><div class="ca-cab"><h3>Nuestra casa</h3><span>${palabra(e.total)}</span></div>${cuerpo(e)}</div>`; }catch(e){ return ""; } };
window.CAver = () => { const e = CAestado(); abrir(`<div class="ca-dlg"><div class="ca-cab"><h3>Nuestra casa</h3><span>${palabra(e.total)}</span></div>${cuerpo(e)}<div class="muted ca-nota">Toca una habitación para verla por dentro.</div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
  document.querySelectorAll("#dlg .ca-barra").forEach(b=>b.addEventListener("click", ()=>cerrar(), true));
  document.querySelectorAll("#dlg .ca-cuarto[onclick]").forEach(b=>b.addEventListener("click", ()=>cerrar(), true)); };

const st = document.createElement("style"); st.textContent = `
.ca-ico{position:absolute;right:16px;bottom:10px;z-index:4;width:84px;padding:0;background:none!important;box-shadow:none!important;border:0!important;color:inherit;display:flex;flex-direction:column;align-items:center}
.ca-ico span{margin-top:-1px;font:700 .72rem Fredoka,system-ui;background:#1e1528;color:#fff;border-radius:999px;padding:3px 9px;white-space:nowrap;position:relative}
.ca-casita{width:70px;height:auto;display:block;overflow:visible}
.ca-cuerpo{transform-box:fill-box;transform-origin:50% 100%;animation:ca-resp 3.6s ease-in-out infinite}@keyframes ca-resp{50%{transform:scale(1.025,.975)}}
.ca-casita.bien .ca-cuerpo{animation:ca-salta 3.2s ease-in-out infinite}@keyframes ca-salta{0%,70%,100%{transform:none}78%{transform:scale(1.05,.93)}86%{transform:translateY(-4px) scale(.98,1.03)}94%{transform:scale(1.03,.97)}}
.ca-humo path{transform-box:fill-box;transform-origin:center;animation:ca-humo 3.4s ease-out infinite}.ca-humo path:nth-child(2){animation-delay:1.7s}@keyframes ca-humo{0%{transform:translateY(8px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(6px,-12px) scale(1.1);opacity:0}}
.ca-zz text{animation:ca-zz 2.6s ease-in-out infinite}.ca-zz text:nth-child(2){animation-delay:.6s}@keyframes ca-zz{0%,100%{opacity:.2;transform:translateY(3px)}50%{opacity:1;transform:translateY(-2px)}}
.ca-brillos path,.ca-dest{transform-box:fill-box;transform-origin:center;animation:ca-br 2.6s ease-in-out infinite}.ca-brillos path:nth-child(2){animation-delay:1.1s}@keyframes ca-br{0%,100%{transform:scale(.3);opacity:0}50%{transform:none;opacity:1}}
.bento>.ca-tarj{grid-column:1/-1;background:#fff;color:var(--ink);padding:16px;text-align:left}
.ca-cab{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.ca-cab h3{margin:0;font:600 1.15rem Fredoka,system-ui}.ca-cab span{font:600 .78rem Fredoka,system-ui;background:#1e1528;color:#fff;border-radius:999px;padding:4px 11px}
.ca-int{width:100%;height:auto;display:block}.ca-cuarto{cursor:pointer;outline:none}.ca-cuarto:active>rect:first-child{filter:brightness(1.06)}
.ca-barras{display:grid;gap:6px;margin-top:12px}
.ca-barra{display:flex;align-items:center;gap:10px;width:100%;background:none;box-shadow:none;border:0;padding:4px 0;color:var(--ink);font-size:.84rem;font-weight:700}
.ca-barra span{width:66px;text-align:left}.ca-barra i{flex:1;height:10px;border-radius:9px;background:var(--line);overflow:hidden}.ca-barra i b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ff7a8a,#7c5cff)}
.ca-barra em{font-style:normal;min-width:44px;text-align:right;font:600 .82rem Fredoka,system-ui;color:var(--ink2)}
.ca-sig{display:flex;align-items:center;gap:10px;margin-top:12px;background:#f4effb;border-radius:18px;padding:10px 12px}.ca-sig div{flex:1;min-width:0}.ca-sig small{display:block;font-size:.72rem;color:var(--muted);font-weight:600}.ca-sig b{font-size:.92rem}.ca-sig button{padding:10px 14px;font-size:.84rem;white-space:nowrap}
.ca-nota{text-align:center;font-size:.78rem;margin:10px 0 2px}
@media (prefers-reduced-motion:reduce){.ca-casita *,.ca-dest{animation:none!important}.ca-dest{opacity:1}}
`; document.head.appendChild(st);
})();
