/* =====================================================================
   Vachi · Sistema de movimiento (Achi, 25 dic: "sube de nivel todas las
   secciones, la animación en todo, pero todo todo").
   Un solo lenguaje de movimiento para toda la app, sin tocar el estilo:
   - Cambiar de sección: la página entra desde el lado hacia el que vas.
   - Dentro de cada sección, tarjetas, filas y casillas entran en cascada;
     lo que está más abajo aparece al hacer scroll.
   - Anillos y barras se llenan desde cero al entrar.
   - Tocar algo: onda suave donde pones el dedo, botones con muelle.
   - Marcar algo hecho: estallido pequeñito (nunca tapa a las mascotas).
   - Lo nuevo (también lo que añade la otra desde su móvil) aparece con brillo;
     lo que borras se encoge y se va.
   - Compra → nevera y "Se acabó" → compra: la cosa vuela hasta su pestaña.
   - Fondo con auroras muy suaves que se mueven despacio.
   Reglas: la sincronización entre móviles NO repite animaciones de entrada,
   todo es CSS/transform (fluido en móviles), y si el móvil tiene "reducir
   movimiento" activado, se queda quieto.
   ===================================================================== */
(function(){
const quieto = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ORDEN = ["inicio","nevera","compras","tareas","metas","mas"];
const enNav = v => ORDEN.includes(v) ? v : "mas";
const vib = n => { try{ navigator.vibrate && navigator.vibrate(n); }catch(e){} };
const app = () => document.getElementById("app");

/* ---------- claves de filas para saber qué es nuevo tras un repintado ---------- */
const SEL_FILAS = ".item, .tm-carta, .lp-zona2, .cap-it, .sm-ev, .es-entrada, .tile, .pp-l, .jf-carta";
const claveDe = el => el.dataset.id || ((el.querySelector("[onclick]")||el).getAttribute("onclick")||"").match(/'([^']{3,})'/)?.[1] || "";
let antes = null;

/* ---------- después de pintar ---------- */
function trasPintar(navego, dir){
  const a = app(); if(!a) return;
  if(quieto()) return;
  if(navego){
    a.classList.remove("mv-der","mv-izq"); if(dir) { void a.offsetWidth; a.classList.add(dir); }
    // cascada dentro de cada tarjeta
    a.querySelectorAll(".card, .grid2, .lp-zonas, .tm-mazo, .es-tags, .tabs, .fi-grupo, .mn-ops, .cn-chips, .dn-chips, .lg-grid, .jf-grid, .modos, .mn-dias, .h2-stats, .es-mes, .es-grid, .pq-duo, .rec-chips, .h2-gustos").forEach(c=>{ let i = 0;
      [...c.children].forEach(h=>{ if(h.matches(".item, .tile, .lp-zona2, .tm-carta, button, .es-entrada, .sm-slot, .row, .chip, .mn-op, .fi-premio, .lg-med, .cp-vineta, .rec-top, .jf-carta, .cn-chip, .es-pat-p, .es-rs, .es-dia, .modo, .mn-dia, .es-c, .pq-card, .h2-g, .tb-meta, .si-carta, .jn-tile, .fi-item, div")) h.style.setProperty("--mi", Math.min(i++, 12)); }); });
    a.classList.add("mv-cascada"); setTimeout(()=>a.classList.remove("mv-cascada"), 1400);
    // lo que está debajo del pliegue aparece al hacer scroll
    const alto = innerHeight;
    [...a.children].forEach(h=>{ const r = h.getBoundingClientRect(); if(r.top > alto + 10){ h.classList.add("mv-rev"); io.observe(h); } });
    // anillos y barras desde cero
    requestAnimationFrame(()=>llenar(a));
  } else if(antes){
    // repintado en la misma sección (por ejemplo, la otra añadió algo): lo nuevo brilla
    const ahora = [...a.querySelectorAll(SEL_FILAS)];
    if(ahora.length && ahora.length < 400) ahora.forEach(el=>{ const k = claveDe(el); if(k && !antes.has(k)){ el.classList.remove("mv-nuevo"); void el.offsetWidth; el.classList.add("mv-nuevo"); } });
  }
}
const io = "IntersectionObserver" in window ? new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("mv-in"); io.unobserve(e.target); llenar(e.target); } }), { rootMargin:"0px 0px -8% 0px" }) : { observe:el=>el.classList.add("mv-in"), unobserve(){} };

function llenar(raiz){
  if(quieto() || !raiz.animate) return;
  raiz.querySelectorAll("circle[stroke-dasharray]").forEach(c=>{ const off = parseFloat(c.getAttribute("stroke-dashoffset") || getComputedStyle(c).strokeDashoffset || 0), len = parseFloat(String(c.getAttribute("stroke-dasharray")).split(/[ ,]+/)[0]);
    if(!isFinite(len) || len<20 || c.closest(".mv-hecho") || c.id==="lpArc") return; const r = c.getBoundingClientRect(); if(r.top > innerHeight) return;
    c.closest("svg")?.classList.add("mv-hecho");
    c.animate([{ strokeDashoffset: len }, { strokeDashoffset: off }], { duration: 1100, easing: "cubic-bezier(.2,.9,.3,1)" }); });
  raiz.querySelectorAll(".tm-vida i, .es-mini b, .es-barra b, [class*='barra'] > i, [class*='progreso'] > i, .h2-bar i").forEach(b=>{
    const w = b.style.width; if(!w || !/%$/.test(w) || b.dataset.mv) return; b.dataset.mv = 1; const r = b.getBoundingClientRect(); if(r.top > innerHeight) return;
    b.animate([{ width: "0%" }, { width: w }], { duration: 900, easing: "cubic-bezier(.2,.9,.3,1)" }); });
}

/* ---------- envolver pintar ---------- */
function envolver(){
  const p0 = window.pintar; if(typeof p0!=="function" || p0._mv) return;
  const nuevo = function(){
    const a = app(), vAntes = (typeof vistaPrevia!=="undefined") ? vistaPrevia : null, vAhora = (typeof vista!=="undefined") ? vista : null;
    const navego = vAntes !== vAhora;
    antes = null; if(!navego && a){ const fs = a.querySelectorAll(SEL_FILAS); if(fs.length < 400){ antes = new Set(); fs.forEach(el=>{ const k = claveDe(el); if(k) antes.add(k); }); } }
    const r = p0.apply(this, arguments);
    let dir = null; if(navego && vAntes){ const i0 = ORDEN.indexOf(enNav(vAntes)), i1 = ORDEN.indexOf(enNav(vAhora)); dir = i1 > i0 ? "mv-der" : i1 < i0 ? "mv-izq" : "mv-sub"; }
    try{ trasPintar(navego, dir); }catch(e){}
    return r; };
  nuevo._mv = 1; window.pintar = nuevo;
}

/* ---------- toques: onda donde pones el dedo ---------- */
document.addEventListener("pointerdown", e=>{
  if(quieto()) return; const b = e.target.closest("button, .tile, .item, .card[onclick], [onclick]"); if(!b || b.closest("canvas, .tm-mazo .tm-carta")) return;
  const o = document.createElement("i"); o.className = "mv-onda"; o.style.left = e.clientX+"px"; o.style.top = e.clientY+"px";
  (document.querySelector("dialog[open]") || document.body).appendChild(o); setTimeout(()=>o.remove(), 600);
}, { passive:true });

/* ---------- marcar hecho: estallido pequeñito ---------- */
function estallido(x, y, cols){
  if(quieto()) return; const capa = document.querySelector("dialog[open]") || document.body;
  const anillo = document.createElement("i"); anillo.className = "mv-aro"; anillo.style.left = x+"px"; anillo.style.top = y+"px"; capa.appendChild(anillo); setTimeout(()=>anillo.remove(), 600);
  for(let i=0;i<8;i++){ const s = document.createElement("i"), a = i/8*Math.PI*2 + Math.random()*.4, d = 22 + Math.random()*18;
    s.className = "mv-chispa"; s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;background:${cols[i%cols.length]}`; capa.appendChild(s); setTimeout(()=>s.remove(), 650); }
}
window.MVestallido = estallido;

/* ---------- vuela hasta una pestaña de abajo ---------- */
function vuela(desde, texto, destino){
  if(quieto()) return; const nav = document.querySelector(`nav button[data-v="${destino}"]`); if(!nav || !desde) return;
  const r0 = desde.getBoundingClientRect(), r1 = nav.getBoundingClientRect(), f = document.createElement("div");
  f.className = "mv-vuela"; f.textContent = texto; f.style.left = (r0.left + 24)+"px"; f.style.top = (r0.top + r0.height/2)+"px";
  f.style.setProperty("--dx", (r1.left + r1.width/2 - r0.left - 24)+"px"); f.style.setProperty("--dy", (r1.top + r1.height/2 - r0.top - r0.height/2)+"px");
  document.body.appendChild(f); setTimeout(()=>{ f.remove(); nav.classList.remove("mv-recibe"); void nav.offsetWidth; nav.classList.add("mv-recibe"); }, 720);
}

/* capturamos algunos toques para animar ANTES de que la lista se repinte */
document.addEventListener("click", e=>{
  const b = e.target.closest("button[onclick]"); if(!b || quieto() || b._mvPasa) return;
  const oc = b.getAttribute("onclick") || "", fila = b.closest(".item");
  const seguir = (ms) => { e.stopPropagation(); e.preventDefault(); setTimeout(()=>{ b._mvPasa = 1; try{ b.onclick && b.onclick.call(b, e); }finally{ b._mvPasa = 0; } }, ms); };
  // ✕ borrar: la fila se encoge y se va
  if(fila && /^\s*borrar\(/.test(oc)){ fila.classList.add("mv-sale"); vib(10); seguir(230); return; }
  // comprar: ✓ + estallido + el producto vuela a la nevera
  if(fila && /^\s*marcarCompra\(/.test(oc) && !b.classList.contains("done")){ const r = b.getBoundingClientRect(); b.classList.add("mv-tick"); estallido(r.left+r.width/2, r.top+r.height/2, ["#22b07d","#ffd36b","#7c5cff"]); vib(14);
    vuela(fila, "🧊 " + ((fila.querySelector(".grow b")||fila.querySelector(".grow"))?.textContent || "").slice(0, 18), "nevera"); fila.classList.add("mv-sale"); seguir(260); return; }
  // se acabó: vuela a la lista de la compra
  if(fila && /^\s*seAcabo\(/.test(oc)){ vuela(fila, "🛒 " + (fila.querySelector("b")?.textContent || "").slice(0, 18), "compras"); fila.classList.add("mv-sale"); vib(10); seguir(260); return; }
  // tareas y otras casillas: estallido (sin retrasar nada)
  if(b.classList.contains("check") && !b.classList.contains("done")){ const r = b.getBoundingClientRect(); estallido(r.left+r.width/2, r.top+r.height/2, ["#f0508c","#ffd36b","#7c5cff","#22b07d"]); vib(12); }
}, true);

/* ---------- pestañas de abajo: muelle y vibración ---------- */
document.addEventListener("click", e=>{ const b = e.target.closest("nav button"); if(!b) return; vib(6); b.classList.remove("mv-pulsa"); void b.offsetWidth; b.classList.add("mv-pulsa"); }, true);

/* ---------- toasts y diálogos ---------- */
const toastEl = document.getElementById("toast");
let toastVisto = false;
if(toastEl && "MutationObserver" in window) new MutationObserver(()=>{ const v = toastEl.classList.contains("show"); if(v && !toastVisto){ toastEl.classList.remove("mv-pop"); void toastEl.offsetWidth; toastEl.classList.add("mv-pop"); } toastVisto = v; }).observe(toastEl, { attributes:true, attributeFilter:["class"] });
const dlg = document.getElementById("dlg");
if(dlg && "MutationObserver" in window) new MutationObserver(()=>{ if(!dlg.open || quieto()) return; let i = 0;
  dlg.querySelectorAll(":scope > * > *, :scope > *").forEach(h=>{ if(i < 14 && h.offsetParent && !h.closest(".tm-intro, .lp-foco, .jfe")) h.style.setProperty("--di", i++); });
  dlg.classList.remove("mv-dlg"); void dlg.offsetWidth; dlg.classList.add("mv-dlg"); }).observe(dlg, { attributes:true, attributeFilter:["open"] });

/* ---------- arranque ---------- */
document.addEventListener("DOMContentLoaded", ()=>{ setTimeout(envolver, 0);
  if(!document.querySelector(".mv-aurora")) document.body.insertAdjacentHTML("afterbegin", `<div class="mv-aurora" aria-hidden="true"><i></i><i></i><i></i></div>`);
  setTimeout(()=>{ const a = app(); if(a) llenar(a); }, 900); });

const st = document.createElement("style"); st.textContent = `
:root{--mv-muelle:cubic-bezier(.3,1.45,.5,1);--mv-suave:cubic-bezier(.2,.9,.3,1)}
/* fondo vivo */
.mv-aurora{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.mv-aurora i{position:absolute;width:70vmax;height:70vmax;border-radius:50%;opacity:.35;will-change:transform}
.mv-aurora i:nth-child(1){left:-30vmax;top:-30vmax;background:radial-gradient(circle,#ffd0dc 0%,transparent 62%);animation:mv-deriva1 26s ease-in-out infinite alternate}
.mv-aurora i:nth-child(2){right:-35vmax;top:20vh;background:radial-gradient(circle,#e3d9ff 0%,transparent 62%);animation:mv-deriva2 32s ease-in-out infinite alternate}
.mv-aurora i:nth-child(3){left:10vw;bottom:-40vmax;background:radial-gradient(circle,#ffe9c7 0%,transparent 60%);animation:mv-deriva1 38s ease-in-out infinite alternate-reverse}
@keyframes mv-deriva1{to{transform:translate(12vmax,10vmax) scale(1.15)}}@keyframes mv-deriva2{to{transform:translate(-14vmax,-8vmax) scale(1.1)}}
/* cambiar de sección según el lado */
#app.mv-der.entra>*{animation-name:mv-desde-der}#app.mv-izq.entra>*{animation-name:mv-desde-izq}#app.mv-sub.entra>*{animation-name:mv-desde-abajo}
@keyframes mv-desde-der{from{opacity:0;transform:translateX(38px) scale(.985)}}@keyframes mv-desde-izq{from{opacity:0;transform:translateX(-38px) scale(.985)}}@keyframes mv-desde-abajo{from{opacity:0;transform:translateY(26px) scale(.97)}}
/* cascada dentro de las tarjetas */
#app.mv-cascada [style*="--mi"]{animation:mv-fila .5s var(--mv-suave) both;animation-delay:calc(.12s + var(--mi)*.035s)}
@keyframes mv-fila{from{opacity:0;transform:translateY(10px)}}
/* aparecer al hacer scroll */
#app>.mv-rev{animation:none!important;opacity:0;transform:translateY(28px) scale(.98);transition:opacity .55s var(--mv-suave),transform .65s var(--mv-suave)}
#app>.mv-rev.mv-in{opacity:1;transform:none}
/* muelles al tocar */
button,.tile,.item,.lp-zona2,.card[onclick]{-webkit-tap-highlight-color:transparent}
button:not(:disabled):active,.tile:active,.lp-zona2:active{transform:scale(.95);transition:transform .08s}
button,.tile,.lp-zona2{transition:transform .35s var(--mv-muelle),background-color .2s,box-shadow .2s,color .2s}
.item{transition:background-color .2s}.item:active{background-color:#faf6fd}
.mv-onda{position:fixed;z-index:9999;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#7c5cff;opacity:.18;pointer-events:none;animation:mv-onda .55s ease-out forwards}
@keyframes mv-onda{to{transform:scale(9);opacity:0}}
/* estallido de hecho */
.mv-aro{position:fixed;z-index:9999;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #ffd36b;pointer-events:none;animation:mv-aro .5s ease-out forwards}
@keyframes mv-aro{from{transform:scale(.4);opacity:1}to{transform:scale(2.2);opacity:0}}
.mv-chispa{position:fixed;z-index:9999;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:2px;pointer-events:none;animation:mv-chispa .6s var(--mv-suave) forwards}
@keyframes mv-chispa{to{transform:translate(var(--x),var(--y)) rotate(180deg) scale(.2);opacity:0}}
.check{transition:transform .3s var(--mv-muelle),background .2s,border-color .2s}
.check.mv-tick,.check.done{background:#22b07d;border-color:#22b07d;position:relative}
.check.mv-tick::after,.check.done::after{content:"";position:absolute;left:8px;top:4px;width:6px;height:11px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg);animation:mv-tick .3s var(--mv-muelle) both}
@keyframes mv-tick{from{transform:rotate(45deg) scale(0)}}
/* lo nuevo brilla, lo borrado se va */
.mv-nuevo{animation:mv-nuevo 1.3s var(--mv-suave)!important}
@keyframes mv-nuevo{0%{opacity:0;transform:scale(.92)}25%{opacity:1;transform:scale(1.02);background-color:#fff4d6;box-shadow:0 0 0 4px #ffd36b55}100%{transform:none;box-shadow:0 0 0 0 transparent}}
.mv-sale{animation:mv-sale .26s ease-in forwards!important;pointer-events:none}
@keyframes mv-sale{to{opacity:0;transform:translateX(30px) scale(.96);max-height:0;padding-top:0;padding-bottom:0}}
/* vuela a una pestaña */
.mv-vuela{position:fixed;z-index:9998;pointer-events:none;background:#1e1528;color:#fff;font-weight:800;font-size:.8rem;padding:5px 10px;border-radius:999px;box-shadow:0 8px 20px #1e152844;white-space:nowrap;transform:translate(0,-50%);animation:mv-vuela .72s cubic-bezier(.5,-.25,.7,1) forwards}
@keyframes mv-vuela{60%{opacity:1}to{transform:translate(var(--dx),calc(var(--dy) - 50%)) scale(.3);opacity:0}}
nav button.mv-recibe{animation:mv-recibe .5s var(--mv-muelle)}@keyframes mv-recibe{40%{transform:scale(1.25) translateY(-4px)}}
/* pestañas */
nav .indicador{transition:left .45s var(--mv-muelle),width .45s var(--mv-muelle)!important}
nav button.mv-pulsa svg,nav button.mv-pulsa span,nav button.mv-pulsa i{animation:mv-salta .5s var(--mv-muelle)}@keyframes mv-salta{35%{transform:translateY(-5px) scale(1.18)}}
/* toast con muelle */
#toast.mv-pop{animation:mv-toast .5s var(--mv-muelle)}@keyframes mv-toast{0%{transform:translateX(-50%) translateY(-24px) scale(.85)}100%{transform:translateX(-50%) translateY(0) scale(1)}}
/* diálogos: el contenido entra en cascada */
dialog.mv-dlg [style*="--di"]{animation:mv-fila .42s var(--mv-suave) both;animation-delay:calc(.05s + var(--di)*.03s)}
dialog::backdrop{animation:mv-velo .3s ease both}@keyframes mv-velo{from{opacity:0}}
/* títulos de sección */
#app.entra .titulo-vista h2{animation:mv-titulo .6s var(--mv-suave) both}#app.entra .titulo-vista small{animation:mv-titulo .5s .05s var(--mv-suave) both}
@keyframes mv-titulo{from{opacity:0;transform:translateY(12px);letter-spacing:.04em}}
.titulo-vista h2 em{background-size:200% 100%;animation:mv-brillo-t 6s ease-in-out infinite}
@keyframes mv-brillo-t{50%{filter:saturate(1.3) brightness(1.06)}}
/* tarjetas: sombra viva al tocar */
.card[onclick]:active,.tile:active{box-shadow:0 2px 8px #22172b14}
/* vacíos con vida */
.empty{animation:mv-flota 3.5s ease-in-out infinite}@keyframes mv-flota{50%{transform:translateY(-4px)}}
/* semáforo de la nevera: lo que caduca late */
.dot.bad{animation:mv-late 1.4s ease-in-out infinite}.dot.warn{animation:mv-late 2.4s ease-in-out infinite}
@keyframes mv-late{50%{transform:scale(1.35);box-shadow:0 0 0 4px #f0508c22}}
/* ===== tanda 2 y 3: cada sección con su chispa ===== */
/* casillas de Más, Juegos y menús: el icono saluda de vez en cuando (cada una a su ritmo) */
.tile>span:first-child{display:inline-block;transform-origin:50% 80%;animation:mv-saluda 7s ease-in-out infinite;animation-delay:calc(var(--mi,0) * .9s + 1.5s)}
@keyframes mv-saluda{0%,88%,100%{transform:none}91%{transform:rotate(-12deg) scale(1.12)}94%{transform:rotate(10deg) scale(1.12)}97%{transform:rotate(-4deg)}}
.tile:active>span:first-child{transform:scale(1.25) rotate(-8deg);animation:none}
.tile{position:relative;overflow:hidden}
.tile::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,#ffffff99 50%,transparent 70%);transform:translateX(-120%);pointer-events:none}
#app.mv-cascada .tile::after{animation:mv-barrido 1.1s calc(.35s + var(--mi,0) * .06s) ease-out both}
@keyframes mv-barrido{to{transform:translateX(120%)}}
/* botones principales: brillo que pasa cada pocos segundos */
.es-cta,.cap-card-h button,.tm-golpe-btn,.lp-btns button:first-child{position:relative;overflow:hidden}
.es-cta::after,.cap-card-h button::after,.tm-golpe-btn::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,#ffffff66,transparent);animation:mv-brilla 5.5s ease-in-out infinite;pointer-events:none}
@keyframes mv-brilla{0%,70%{left:-60%}100%{left:130%}}
/* pestañas y chips: el elegido salta */
.tabs button{transition:background-color .25s,color .25s,box-shadow .25s,transform .35s var(--mv-muelle)}
.tabs button.on,.chip.on,.es-seg button.on,.h2-modo button.on{animation:mv-elige .45s var(--mv-muelle)}
@keyframes mv-elige{40%{transform:scale(1.08)}}
#app.quieto .tabs button.on,#app.quieto .chip.on{animation:none}
/* campos de texto: brillo al escribir */
input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select{transition:box-shadow .25s,border-color .25s}
input:not([type=range]):not([type=checkbox]):focus,textarea:focus,select:focus{box-shadow:0 0 0 4px #7c5cff22;border-color:#b9a6ff;outline:none}
/* pastillas de puntos y contadores */
.pill,.tm-gemas,.lp-pts{display:inline-block}
#app.mv-cascada .pill,#app.mv-cascada .tm-gemas{animation:mv-pill .5s .45s var(--mv-muelle) both}@keyframes mv-pill{from{transform:scale(.3);opacity:0}}
/* héroes de sección: emoji grande que flota */
.card.hero>div:first-child{display:inline-block;animation:mv-flota 3.2s ease-in-out infinite}
/* tarjetas con título: el emoji del título hace un pequeño saludo al entrar */
#app.mv-cascada .card>h2{animation:mv-titulo .5s .1s var(--mv-suave) both}
/* cine: carteles que entran girando un poco */
#app.mv-cascada .cn-cartel,#app.mv-cascada .cn-confoto{animation:mv-cartel .6s var(--mv-muelle) both;animation-delay:calc(.2s + var(--mi,0) * .05s)}
@keyframes mv-cartel{from{opacity:0;transform:perspective(500px) rotateY(-35deg) translateY(10px)}}
/* horario: ratos libres y eventos */
#app.mv-cascada .sm-slot,#app.mv-cascada .h2-dia{animation:mv-fila .5s var(--mv-suave) both;animation-delay:calc(.15s + var(--mi,0) * .04s)}
.sm-ev img,.sm-emo{transition:transform .4s var(--mv-muelle)}.sm-ev:active img,.sm-ev:active .sm-emo{transform:scale(1.08) rotate(-3deg)}
/* cita: los dados y el billete brillan */
.billete,.ct-billete,.cita-billete{position:relative;overflow:hidden}
.billete::after,.ct-billete::after,.cita-billete::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#ffffff88 50%,transparent 65%);transform:translateX(-120%);animation:mv-barrido 1.4s 1s ease-out both;pointer-events:none}
/* hucha, viajes, recetas, música, fechas…: las listas entran con muelle */
#app.mv-cascada .rc-carta,#app.mv-cascada .receta,#app.mv-cascada .hc-tarro,#app.mv-cascada .vj-lugar,#app.mv-cascada .mu-disco,#app.mv-cascada .fe-fecha{animation:mv-fila .5s var(--mv-suave) both;animation-delay:calc(.15s + var(--mi,0) * .04s)}
/* avisos suaves del inicio */
.aviso{animation:mv-fila .5s var(--mv-suave) both}
/* números grandes: aparecen con un pequeño salto */
#app.mv-cascada .tm-hud-t b,#app.mv-cascada .lp-hero-t b,#app.mv-cascada .es-rachas b,#app.mv-cascada .hh-meta b{animation:mv-pill .55s .25s var(--mv-muelle) both}
@media (prefers-reduced-motion:reduce){.tile>span:first-child,.tile::after,.es-cta::after,.cap-card-h button::after,.tm-golpe-btn::after,.card.hero>div:first-child,.billete::after,.ct-billete::after,.cita-billete::after{animation:none!important}}
/* ===== toque propio de cada sección ===== */
/* Metas: las metas del tablero saltan al entrar y al tocarlas */
#app.mv-cascada .tb-meta{animation:mv-pop .55s var(--mv-muelle) both;animation-delay:calc(.3s + var(--mi,0) * .07s)}
@keyframes mv-pop{from{opacity:0;transform:scale(.4)}}
.tb-meta{transition:transform .35s var(--mv-muelle)}.tb-meta:active{transform:scale(1.15) rotate(-4deg)}
/* Cita: los modos se iluminan y su emoji baila al elegir */
#app.mv-cascada .modo{animation:mv-pop .5s var(--mv-muelle) both;animation-delay:calc(.2s + var(--mi,0) * .045s)}
.modo{transition:transform .3s var(--mv-muelle),box-shadow .3s}.modo:active{transform:scale(.94)}
.modo.on{box-shadow:0 0 0 3px #f0508c55,0 8px 20px #f0508c33;animation:mv-elige .45s var(--mv-muelle)}
.cuenta-cita{display:inline-block;animation:mv-late 2.4s ease-in-out infinite}
@keyframes mv-late{0%,70%,100%{transform:none}78%{transform:scale(1.12)}86%{transform:scale(.97)}92%{transform:scale(1.06)}}
.cita-hero{position:relative;overflow:hidden}
.cita-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#ffffff55 50%,transparent 65%);animation:mv-brilla2 6s 1.2s ease-in-out infinite;pointer-events:none}
@keyframes mv-brilla2{0%,75%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
/* Horario: contadores que saltan, gustos en cascada */
#app.mv-cascada .h2-stats>*{animation:mv-pop .5s var(--mv-muelle) both;animation-delay:calc(.25s + var(--mi,0) * .08s)}
#app.mv-cascada .h2-g{animation:mv-pop .4s var(--mv-muelle) both;animation-delay:calc(.2s + var(--mi,0) * .025s)}
.h2-hero{position:relative;overflow:hidden}
.h2-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#ffffff44 50%,transparent 65%);animation:mv-brilla2 7s 2s ease-in-out infinite;pointer-events:none}
/* Juegos: cartas que entran girando y tiles que brillan */
#app.mv-cascada .si-carta{animation:mv-cartel .6s var(--mv-muelle) both;animation-delay:calc(.25s + var(--mi,0) * .08s)}
#app.mv-cascada .jn-tile{animation:mv-pop .5s var(--mv-muelle) both;animation-delay:calc(.2s + var(--mi,0) * .06s)}
.j2-tile,.jn-tile,.fi-tile,.avt-tile{transition:transform .3s var(--mv-muelle)}.j2-tile:active,.jn-tile:active,.fi-tile:active,.avt-tile:active{transform:scale(.95) rotate(-1deg)}
/* Cine: la tele parpadea como una tele de verdad y la antena se mueve */
.cn-tv{animation:mv-tele 4s ease-in-out infinite}
@keyframes mv-tele{0%,100%{filter:none}48%{filter:none}50%{filter:brightness(1.15) saturate(1.2)}52%{filter:none}}
.cn-ant{transform-origin:50% 100%;animation:mv-antena 3.5s ease-in-out infinite}
@keyframes mv-antena{0%,100%{transform:rotate(0)}50%{transform:rotate(6deg)}}
/* Recetas: el emoji de cada receta salta al tocarla */
.rec-emoji{display:inline-block;transition:transform .35s var(--mv-muelle)}.rec-item:active .rec-emoji{transform:scale(1.3) rotate(-10deg)}
/* Viajes y barras de progreso en general */
.vj-barra,.lg-bar,.ra-barra,.mn-prog{position:relative;overflow:hidden}
.vj-barra::after,.lg-bar::after,.ra-barra::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#ffffff77,transparent);transform:translateX(-100%);animation:mv-brilla2 4.5s 1s ease-in-out infinite;pointer-events:none}
/* Logros: las medallas aparecen dándose la vuelta */
#app.mv-cascada .lg-med{animation:mv-medalla .6s var(--mv-muelle) both;animation-delay:calc(.25s + var(--mi,0) * .035s)}
@keyframes mv-medalla{from{opacity:0;transform:perspective(400px) rotateY(90deg) scale(.7)}}
.lg-med{transition:transform .35s var(--mv-muelle)}.lg-med:active{transform:scale(1.12) rotate(6deg)}
/* Menú semanal: los días entran uno a uno y hoy late */
#app.mv-cascada .mn-dia{animation:mv-fila .45s var(--mv-suave) both;animation-delay:calc(.2s + var(--mi,0) * .06s)}
.mn-dia.hoy{animation:mv-hoy 2.6s ease-in-out infinite}
#app.mv-cascada .mn-dia.hoy{animation:mv-fila .45s var(--mv-suave) both,mv-hoy 2.6s 1s ease-in-out infinite}
@keyframes mv-hoy{0%,100%{box-shadow:0 0 0 0 #f0508c00}50%{box-shadow:0 0 0 5px #f0508c22}}
/* Pregunta del día: las tarjetas se dan la vuelta */
#app.mv-cascada .pq-card{animation:mv-medalla .65s var(--mv-muelle) both;animation-delay:calc(.25s + var(--mi,0) * .12s)}
/* ¿Dónde está?: puertas y muebles responden al tocar */
.puerta,.mueble{transition:transform .35s var(--mv-muelle)}.puerta:active,.mueble:active{transform:scale(1.06)}
/* Check-in: el calendario se llena casilla a casilla */
#app.mv-cascada .es-c{animation:mv-pop .35s var(--mv-muelle) both;animation-delay:calc(.2s + var(--mi,0) * .012s)}
/* Tiendita: las cosas a la venta se balancean un poco */
.fi-item{transform-origin:50% 0;animation:mv-colgado 5s ease-in-out infinite;animation-delay:calc(var(--mi,0) * .7s)}
@keyframes mv-colgado{0%,100%{transform:rotate(0)}50%{transform:rotate(1.2deg)}}
.fi-bolsa{animation:mv-flota 3s ease-in-out infinite}
/* Rachas: las llamas encendidas titilan */
.ra-llama:not(.apagada){display:inline-block;transform-origin:50% 100%;animation:mv-llama 1.4s ease-in-out infinite}
@keyframes mv-llama{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.08,1.14) rotate(2deg)}}
/* Corazones: el tarro se tambalea de vez en cuando */
.co-tarro{transform-origin:50% 100%;animation:mv-tambalea 5s ease-in-out infinite}
@keyframes mv-tambalea{0%,85%,100%{transform:none}89%{transform:rotate(-4deg)}93%{transform:rotate(3deg)}97%{transform:rotate(-1deg)}}
/* Cápsula: el botón respira */
.cp-boton{animation:mv-respira 3s ease-in-out infinite}
@keyframes mv-respira{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
@media (prefers-reduced-motion:reduce){.cuenta-cita,.cita-hero::after,.h2-hero::after,.cn-tv,.cn-ant,.vj-barra::after,.lg-bar::after,.ra-barra::after,.mn-dia.hoy,.fi-item,.fi-bolsa,.ra-llama,.co-tarro,.cp-boton{animation:none!important}}
@media (prefers-reduced-motion:reduce){.mv-aurora i,.empty,.dot,#app.mv-cascada [style*="--mi"],dialog.mv-dlg [style*="--di"],.titulo-vista h2 em{animation:none!important}#app>.mv-rev{opacity:1;transform:none}}
`; document.head.appendChild(st);
})();
