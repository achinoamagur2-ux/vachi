/* =====================================================================
   Vachi · Moverse por la app (se carga la última)
   1. Botón atrás: el de Android (y el gesto del iPhone) vuelve a la
      pantalla anterior, en el mismo punto, en vez de cerrar la app.
      Si hay un juego o una animación encima, cierra eso primero.
   2. Flecha ‹ en la cabecera en todas las secciones de "Más".
   3. "Más" por grupos, con buscador (secciones y también vuestras cosas)
      y las secciones que más abre cada una a mano.
   4. Al arrancar se pinta una vez, no seis.
   ===================================================================== */
(function(){
const TABS = ["inicio","nevera","compras","tareas","metas","mas"];
const LS = { get:(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } }, set:(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };

/* ---------- 1. historial ---------- */
const est = () => (history.state && history.state.vg) ? history.state : null;
let ultima = vista, idx = est() ? est().i : 0, callado = false, atrasando = false;
const pos = {};
try{ history.scrollRestoration = "manual"; history.replaceState({ vg:1, i:idx, v:vista }, ""); }catch(e){}

function apunta(){ // la vista ha cambiado porque alguien ha tocado algo
  try{
    if(callado) return;                     // está volviendo al principio: "llegada" se encarga
    if(!est()) history.replaceState({ vg:1, i:idx, v:ultima }, "");
    if(vista==="inicio" && est().i>0){ callado = true; history.go(-est().i); setTimeout(llegada, 500); }
    else if(TABS.includes(vista) && TABS.includes(ultima) && idx>0) history.replaceState({ vg:1, i:idx, v:vista }, "");
    else { idx++; history.pushState({ vg:1, i:idx, v:vista }, ""); }
  }catch(e){}
}
function llegada(){
  if(!callado) return; callado = false; const s = est(); idx = s ? s.i : 0;
  try{ if(vista==="inicio" || idx>0) history.replaceState({ vg:1, i:idx, v:vista }, "");
    else { history.replaceState({ vg:1, i:0, v:"inicio" }, ""); idx = 1; history.pushState({ vg:1, i:1, v:vista }, ""); } }catch(e){}
}
const CAPAS = ".uv,.pl,.avt,.tut,.cn-ov,.cn-mt,.hc,.jfe,.fi-compra,.fi-abrazo,.co-hito,.ent,.tm-victoria,#epViaje";
const PROPIAS = "#tt,#plnX,#plnE,#plnH,#trn"; // estas ya gestionan su propio "atrás"
const capaDe = () => [...document.querySelectorAll("body>"+CAPAS.split(",").join(",body>"))].pop();
function cerrarCapa(el){
  const bs = [...el.querySelectorAll("button")].filter(b=>b.offsetParent!==null || getComputedStyle(b).position==="fixed");
  const b = bs.find(b=>/^[✕×✖]$/.test(b.textContent.trim())) || bs.find(b=>/cerrar|salir/i.test((b.getAttribute("aria-label")||"")+" "+b.textContent)) || bs.find(b=>/saltar/i.test(b.textContent));
  (b || el).click();
}
/* Android moderno: el sistema avisa a la capa de arriba con CloseWatcher (los diálogos ya lo hacen solos) */
if("CloseWatcher" in window){
  const vig = new Map();
  new MutationObserver(ms=>{ for(const m of ms){
    m.addedNodes.forEach(n=>{ if(n.nodeType===1 && n.matches(CAPAS) && !n.matches(PROPIAS)) vigila(n); });
    m.removedNodes.forEach(n=>{ const w = vig.get(n); if(w){ vig.delete(n); w.onclose = null; w.destroy(); } }); } }).observe(document.body, { childList:true });
  function vigila(n){ try{ const w = new CloseWatcher(); vig.set(n, w); w.onclose = ()=>{ vig.delete(n); if(!n.isConnected) return; cerrarCapa(n); setTimeout(()=>{ if(n.isConnected) vigila(n); }, 350); }; }catch(e){} }
}
addEventListener("popstate", ()=>{
  const s = est();
  if(callado){ llegada(); return; }
  if(document.getElementById("tt")) return;
  if(s && s.i===idx) return;               // se ha cerrado una pantalla que lleva su propio historial
  const dlg = document.querySelector("dialog[open]"), capa = capaDe();
  if((dlg || capa) && (!s || s.i<idx)){ dlg ? dlg.close() : cerrarCapa(capa); try{ history.go(idx-(s?s.i:idx-1)); }catch(e){} return; }
  idx = s ? s.i : 0; const v = s && V[s.v] ? s.v : "inicio";
  if(v===vista) return;
  atrasando = true; try{ vista = v; pintar(); }finally{ atrasando = false; }
  const y = pos[idx+"|"+v]||0; scrollTo(0,y); requestAnimationFrame(()=>scrollTo(0,y));
});

/* ---------- 2. cabecera ---------- */
const logo = document.querySelector("header .logo");
logo.insertAdjacentHTML("afterbegin", '<button class="nav-atras" aria-label="Volver" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>');
const flecha = logo.firstElementChild;
flecha.onclick = () => { if(idx>0) history.back(); else ir("mas"); };
const marca = () => { const f = TABS.includes(vista); if(flecha.hidden!==f) flecha.hidden = f; };

/* ---------- 3. "Más" ---------- */
const GRUPOS = [
  ["🏠","La casa",["limpieza","orden","armario","donde","recordatorios","gastos","hucha"]],
  ["🍳","Comer",["ruletaCena","menu","recetas"]],
  ["🗓️","Planes",["horario","calendario","cita","cine","fechas","viajes","deseos"]],
  ["💞","Nosotras",["uvas","estamos","pregunta","corazones","rachas","musica","frases","recuerdos","capsula","logros","retos","resumen"]],
  ["🎲","Jugar y descubrir",["juegos","tiendita","tren","epocas","planeta","TUcatalogo","teletrabajo"]],
  ["⚙️","Ajustes",["Notificacion","elegirTema","ajustesSonido","verCopias"]]
];
const OTRAS = { // palabras con las que también se puede buscar cada sección
  limpieza:"limpiar zonas brillo fregar baño cocina visitas plan", orden:"ordenar zapatos ropa recoger rincones rutina", armario:"detergente lavadora lavados productos lejía", donde:"buscar llaves plano casa perdido cosas",
  recordatorios:"aviso alarma plantas", gastos:"dinero cuentas ticket pagar cuenta común euros ingresos entra trabajo cobrar nómina sueldo saldo banco rover perros", hucha:"ahorrar ahorro dinero", ruletaCena:"cena comer ideas qué cocino", menu:"cenas semana comida", recetas:"cocinar cocina plato",
  horario:"libre huecos planes eventos semana buscador radar gustos ayuda instagram", calendario:"eventos planes cuenta atrás", cita:"martes dados romántica", cine:"peli película serie netflix tele", fechas:"aniversario cumple cumpleaños días juntas", viajes:"mapa países pasaporte viajar", deseos:"regalo regalos",
  uvas:"nochevieja campanadas deseos año nuevo parra brindis", estamos:"ánimo check-in diario emociones sueño seguimiento patrones informe reunión bienestar experimento", pregunta:"día", corazones:"amor tarro", rachas:"días seguidos fuego", musica:"canción canciones playlist", frases:"gracias graciosas", recuerdos:"fotos foto", capsula:"carta futuro", logros:"nivel trofeos", retos:"medallas semana", resumen:"semana domingo",
  juegos:"jugar combate portera buceo trivia dibujar ruleta besos aventura entrevista sintonía", tiendita:"fichas armario ropa mascotas comprar", tren:"noche dormir mundo", epocas:"disfraz época pasado", planeta:"himno bandera leyes parlamento pasear", TUcatalogo:"guías diploma examen", teletrabajo:"concentrarme foco trabajar estudiar",
  Notificacion:"avisos push horas apagar silenciar", elegirTema:"modo oscuro claro tema", ajustesSonido:"vibración silencio", verCopias:"recuperar nube sincronizar copia" };
const sinT = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const TODAS = GRUPOS.flatMap(g=>g[2]);
const claveDe = b => { const o = b.getAttribute("onclick")||"", m = o.match(/^ir\('(\w+)'\)/); return m ? m[1] : TODAS.find(k=>o.includes(k)) || ""; };
let q = "";
function casillas(html){ const t = document.createElement("template"); t.innerHTML = html;
  const l = [...t.content.querySelectorAll(".tile")].map(b=>({ k:claveDe(b), html:b.outerHTML, on:b.getAttribute("onclick")||"", e:(b.querySelector("span")||{}).textContent||"", n:(b.querySelector("b")||{}).textContent||"", s:(b.querySelector("small")||{}).textContent||"" }));
  t.content.querySelectorAll(".tile").forEach(b=>b.remove()); t.content.querySelectorAll(".grid2").forEach(g=>{ if(!g.children.length) g.remove(); });
  return { l, resto:t.innerHTML.trim() }; }
const atr = s => esc(s);
const fila = (e,n,s,on) => `<button class="nav-res" onclick="${atr(on)}"><span>${esc(e)}</span><span class="nav-res-t"><b>${esc(n)}</b><small>${esc(s)}</small></span></button>`;
function resultados(l){
  const ps = sinT(q).split(/[^a-z0-9ñ]+/).filter(Boolean), hay = (...t) => { const x = " "+sinT(t.join(" ")).replace(/[^a-z0-9ñ]+/g," "); return ps.every(p=>x.includes(" "+p)); }, out = [];
  const sec = l.filter(c=>hay(c.n,c.s,OTRAS[c.k])).sort((a,b)=>(hay(b.n)?1:0)-(hay(a.n)?1:0));
  if(sec.length) out.push(`<h3 class="nav-g">Secciones</h3>${sec.slice(0,6).map(c=>fila(c.e,c.n,c.s,c.on)).join("")}`);
  if(q.trim().length>1){ const mias = [], emo = n => typeof emojiDe==="function" ? emojiDe(n) : "🥫", J = JSON.stringify;
    (S.nevera||[]).forEach(i=>hay(i.nombre) && mias.push([typeof emojiProducto==="function"?emojiProducto(i):"🥫", i.nombre, `${i.lugar}${i.cantidad?" · "+i.cantidad:""}`, `ir('nevera');editarProducto(${J(i.id)})`]));
    (S.compras||[]).forEach(c=>!c.hecho && hay(c.nombre) && mias.push([emo(c.nombre), c.nombre, "En la lista de la compra", "ir('compras')"]));
    (S.cosas||[]).forEach(c=>{ if(hay(c.nombre,c.nota)) mias.push([c.emoji||"🗝️", c.nombre, "¿Dónde está…?", `NAVdonde(${J(c.nombre)})`]); });
    (S.tareas||[]).forEach(t=>hay(t.titulo) && !(t.repite==="una vez"&&t.hechoEn) && mias.push(["✅", t.titulo, `Tarea · ${t.repite}`, `ir('tareas')`]));
    (S.micro||[]).forEach(t=>hay(t.t) && mias.push(["🧽", t.t, "Limpieza por zonas", "ir('limpieza')"]));
    (S.eventos||[]).forEach(e=>hay(e.titulo,e.nota) && mias.push([e.emoji||"📅", e.titulo, fechaCorta(e.fecha), "ir('calendario')"]));
    (S.recordatorios||[]).forEach(r=>!r.terminado && hay(r.titulo) && mias.push([r.emoji||"⏰", r.titulo, `Recordatorio · ${fechaCorta(r.proxima)}`, `ir('recordatorios');formRecordatorio(${J(r.id)})`]));
    (S.lugares||[]).forEach(p=>hay(p.nombre,p.pais) && mias.push(["📍", p.nombre||"", p.pais||"Mapa de viajes", "ir('viajes')"]));
    (S.gastos||[]).slice(0,400).forEach(g=>hay(g.desc) && mias.push(["💶", g.desc, `${MONEDA(g.monto)} € · ${fechaCorta(g.fecha)}`, "ir('gastos')"]));
    (S.frases||[]).forEach(f=>hay(f.texto) && mias.push(["😂", f.texto.slice(0,70), "Frases legendarias", "ir('frases')"]));
    try{ todasLasRecetas().forEach(r=>hay(r.n) && mias.push([r.e, r.n, "Receta", `ir('recetas');verReceta(${J(encodeURIComponent(r.n))})`])); }catch(e){}
    if(mias.length) out.push(`<h3 class="nav-g">Vuestras cosas</h3>${mias.slice(0,14).map(x=>fila(...x)).join("")}${mias.length>14?`<p class="muted" style="text-align:center">Y ${mias.length-14} más: escribe un poco más para afinar</p>`:""}`);
  }
  return out.join("") || `<div class="empty">No encuentro «${esc(q)}». Prueba con otra palabra.</div>`;
}
window.NAVdonde = n => { ir("donde"); setTimeout(()=>{ const i = document.querySelector("#app input"); if(i){ i.value = n; i.dispatchEvent(new Event("input",{bubbles:true})); } },60); };
let ult = null;
window.NAVbuscar = v => { q = v; const z = document.getElementById("navZona"); if(z && ult) z.innerHTML = cuerpo(ult); const x = document.getElementById("navX"); if(x) x.hidden = !q; };
window.NAVlimpia = () => { const i = document.getElementById("navQ"); if(i){ i.value = ""; NAVbuscar(""); i.blur(); } };
function cuerpo({ l, resto }){
  if(q.trim()) return resultados(l);
  const uso = LS.get("vachi-uso",{}), top = l.filter(c=>uso[c.k]>=3).sort((a,b)=>uso[b.k]-uso[a.k]).slice(0,6);
  const quedan = new Set(l), g = GRUPOS.map(([e,t,ks])=>{ const cs = ks.map(k=>l.find(c=>c.k===k)).filter(Boolean); cs.forEach(c=>quedan.delete(c)); return cs.length ? `<h3 class="nav-g">${e} ${t}</h3><div class="grid2">${cs.map(c=>c.html).join("")}</div>` : ""; });
  const otras = [...quedan]; if(otras.length) g.splice(-1,0,`<h3 class="nav-g">✨ Más cosas</h3><div class="grid2">${otras.map(c=>c.html).join("")}</div>`);
  return (top.length>=3 ? `<h3 class="nav-g">Lo que más abres</h3><div class="nav-top">${top.map(c=>`<button onclick="${atr(c.on)}"><span>${esc(c.e)}</span>${esc(c.n)}</button>`).join("")}</div>` : "") + g.join("") + resto;
}
/* después de que todas las secciones hayan añadido su casilla (varias lo hacen en DOMContentLoaded) */
function ordenarMas(){ const mas0 = V.mas; V.mas = () => { ult = casillas(mas0()); return `<div class="nav-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="navQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar en Vachi" aria-label="Buscar en Vachi" value="${esc(q)}" oninput="NAVbuscar(this.value)"><button id="navX" class="nav-x" aria-label="Borrar" onclick="NAVlimpia()" ${q?"":"hidden"}>✕</button></div><div id="navZona">${cuerpo(ult)}</div>`; }; }

/* ---------- 4. envolver pintar ---------- */
const p0 = window.pintar; let arrancando = document.readyState==="loading", pend = false;
window.pintar = function(){
  const cambia = vista!==ultima;
  if(arrancando && !cambia){ pend = true; return; }
  if(cambia && !atrasando){ pos[idx+"|"+ultima] = scrollY; if(ultima==="mas" && vista==="inicio") q = ""; }
  const r = p0.apply(this, arguments);
  if(cambia){ if(!atrasando){ apunta(); if(!TABS.includes(vista)){ const u = LS.get("vachi-uso",{}); u[vista] = (u[vista]||0)+1; LS.set("vachi-uso",u); } } ultima = vista; }
  marca(); return r;
};
window.pintar._mv = 1;
const listo = () => { ordenarMas(); arrancando = false; if(pend || vista==="mas"){ pend = false; pintar(); } };
if(arrancando) document.addEventListener("DOMContentLoaded", listo); else listo();
marca();

const st = document.createElement("style"); st.textContent = `
.nav-atras{flex:none;width:40px;height:40px;margin:0 -6px 0 -10px;padding:0;border-radius:50%;background:transparent;color:var(--ink);box-shadow:none;display:grid;place-items:center}.nav-atras[hidden]{display:none}
.nav-atras svg,.nav-busca svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.nav-busca{position:relative;margin-bottom:6px;color:var(--muted)}.nav-busca svg{position:absolute;left:14px;top:50%;margin-top:-10px;width:20px;height:20px;z-index:1;pointer-events:none}
.nav-busca input{padding:13px 46px 13px 44px;font-size:1rem;border-radius:16px}.nav-busca input::-webkit-search-cancel-button{display:none}
.nav-x{position:absolute;right:4px;top:50%;margin-top:-20px;width:40px;height:40px;padding:0;background:transparent;color:var(--muted);box-shadow:none}.nav-x[hidden]{display:none}
.nav-g{margin:20px 4px 10px;font-size:1.05rem;font-weight:750;letter-spacing:-.01em}
#navZona .tile{min-height:104px}#navZona .grid2>.tile:last-child:nth-child(odd){grid-column:1/-1;min-height:0}
.nav-top{display:flex;gap:8px;overflow-x:auto;margin:0 -16px;padding:0 16px 4px}.nav-top button{flex:none;white-space:nowrap;display:flex;align-items:center;gap:7px;min-height:42px;padding:8px 14px 8px 10px;border-radius:99px;background:var(--card);color:var(--ink);border:1px solid var(--line);font-size:.86rem;font-weight:650;box-shadow:none}.nav-top span{font-size:1.15rem}
.nav-res{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;margin-bottom:8px;text-align:left;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:none}.nav-res>span:first-child{font-size:1.5rem;flex:none}.nav-res-t{min-width:0;flex:1}.nav-res b{display:block;font-weight:700;overflow-wrap:anywhere}.nav-res small{display:block;color:var(--muted);font-weight:500;font-size:.78rem}`;
document.head.appendChild(st);
})();
