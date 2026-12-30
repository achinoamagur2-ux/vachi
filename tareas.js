/* =====================================================================
   Vachi · Tareas como misiones (pedido por Achi, 16 dic)
   Pensado para TDAH: misiones de colores que se voltean, el "jefe" de
   la semana (la tarea más gorda) con su barra de vida, combos si
   encadenas tareas, racha de días, balanza del reparto justo y una
   explosión de estrellas al completar. Se mantienen la ruleta, el modo
   enfoque y el modo batería baja (estamos.js lo pone encima).
   Se carga ANTES de estamos.js para que su modo batería se sume a esta vista.
   ===================================================================== */
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const ICONOS = [["basura","🗑️"],["reciclar","♻️"],["ropa","👕"],["lavadora","🧺"],["tender","🧺"],["doblar","👚"],["plancha","👔"],["fregar","🧽"],["platos","🍽️"],["lavavajillas","🍽️"],
 ["cocina","🍳"],["cocinar","🍳"],["cena","🍝"],["compra","🛒"],["súper","🛒"],["super","🛒"],["planta","🪴"],["regar","🪴"],["baño","🛁"],["váter","🚽"],["ducha","🚿"],
 ["aspirar","🧹"],["barrer","🧹"],["polvo","🪶"],["suelo","🧽"],["cama","🛏️"],["sábanas","🛏️"],["nevera","🧊"],["horno","🔥"],["ventana","🪟"],["gato","🐱"],["perro","🐶"],
 ["factura","🧾"],["pagar","💳"],["llamar","📞"],["médico","🩺"],["correo","📮"],["paquete","📦"],["ordenar","🧺"],["armario","🚪"],["coche","🚗"],["mascota","🐾"],["estudiar","📚"],["deporte","🏋️"]];
const icono = t => { const s = String(t||"").toLowerCase(); for(const [k,e] of ICONOS) if(s.includes(k)) return e; return "✨"; };
const TONOS = ["#ff7a8a","#7c5cff","#22b07d","#ff9f43","#4fa3ff","#f0508c","#e0a400","#00a6a6"];
const tono = t => TONOS[[...String(t.titulo)].reduce((a,c)=>a+c.charCodeAt(0),0)%TONOS.length];
const cara = q => `<svg viewBox="-96 -100 192 192">${window.modeloSVG ? modeloSVG(q,"feliz") : ""}</svg>`;
let filtro = localStorage.getItem("vachi-tm-filtro") || "todas";

/* Racha: días seguidos con al menos una tarea hecha (por cualquiera de las dos) */
function rachaTareas(){ const dias = new Set((S.historial||[]).filter(h=>h.tipo==="tarea"||h.tipo==="limpieza").map(h=>fechaLocal(new Date(h.fecha))));
  let n = 0; const d = new Date(); if(!dias.has(fechaLocal(d))) d.setDate(d.getDate()-1); while(dias.has(fechaLocal(d))){ n++; d.setDate(d.getDate()-1); } return n; }
function reparto(){ const l = lunesDe ? lunesDe(hoy()) : hoy(), r = {Vale:0, Achi:0};
  (S.historial||[]).forEach(h=>{ if((h.tipo==="tarea"||h.tipo==="limpieza") && fechaLocal(new Date(h.fecha))>=l && r[h.quien]!=null) r[h.quien] += h.n; }); return r; }
const hechasHoy = () => (S.tareas||[]).filter(t=>t.hechoEn===hoy());
/* Achi (17 dic): al jefe solo le quitan vida las misiones de verdad. Cada misión hecha le quita sus ⭐;
   hacer la propia misión del jefe lo derrota del tirón. La vida no se recupera y el jefe solo cambia al derrotarlo.
   A más nivel de casa (logros), más vida. */
const golpesMax = t => Math.max(10, Math.round(t.puntos * 3 * (window.jefeMult ? jefeMult() : 1)));
const golpesDe = t => (S.jefeDano && S.jefeDano.id===t.id) ? Math.min(golpesMax(t), S.jefeDano.n||0) : 0;
const vidaDe = t => Math.max(0, 1 - golpesDe(t)/golpesMax(t));
/* Achi (25 dic): "no cambia el jefe malo, salió el del papel y ya está, sin avisos". Ahora es el JEFE DE LA SEMANA:
   - Cada lunes llega uno nuevo (aviso al móvil a las 10:30 y presentación al abrir Tareas).
   - Si el domingo sigue vivo, se escapa sin castigo (queda apuntado en "Se escaparon") y puede volver otra semana con revancha.
   - Miércoles por la tarde, si nadie le ha atacado, un empujoncito; domingo por la tarde, "última oportunidad".
   El servidor elige con la misma regla (la misión más gorda que no fuera la de la semana pasada), así el aviso y la app coinciden. */
const semanaJ = () => (typeof lunesDe==="function" ? lunesDe(hoy()) : hoy());
const elegirJefe = (pend, evita) => { const cand = pend.filter(t=>t.puntos>=10), sin = cand.filter(t=>t.id!==evita);
  return (sin.length ? sin : cand).sort((a,b)=>b.puntos-a.puntos || String(a.id).localeCompare(String(b.id)))[0] || null; };
const elJefe = pend => { const sem = semanaJ();
  if(!S.jefeSemana) S.jefeSemana = sem;            // quien ya tenía jefe lo conserva hasta el lunes
  if(S.jefeSemana !== sem){                         // cambio de semana
    const viejo = S.jefeId && pend.find(t=>t.id===S.jefeId);
    if(viejo){ S.jefesEscapados = (S.jefesEscapados||[]).filter(x=>x.id!=="esc-"+viejo.id+S.jefeSemana);
      S.jefesEscapados.push({ id:"esc-"+viejo.id+S.jefeSemana, tarea:viejo.id, titulo:viejo.titulo, vida: Math.round(vidaDe(viejo)*100), semana:S.jefeSemana });
      S.jefesEscapados = S.jefesEscapados.slice(-20); S.jefeUltimo = viejo.id; }
    S.jefeSemana = sem; S.jefeId = null; S.jefeDano = null; }
  const fijo = S.jefeId && pend.find(t=>t.id===S.jefeId); if(fijo) return fijo;
  const j = elegirJefe(pend, S.jefeUltimo);
  S.jefeId = j ? j.id : null; return j; };
const escapoAntes = t => (S.jefesEscapados||[]).filter(x=>x.tarea===t.id).length;

function bichoSVG(hp, t){ if(t && window.jefeSVG) return jefeSVG(hp, t, bichoBase); return bichoBase(hp); }
const nombreJefe = t => { const j = window.jefeDe ? jefeDe(t) : {emoji:"👾", nombre:"Jefe"}; const r = window.rangoJefe ? rangoJefe() : null; return `${j.emoji} JEFE${r&&r.n?` ${r.n.toUpperCase()}`:""} · ${esc(j.nombre).toUpperCase()}`; };
function bichoBase(hp){ // el "jefe": un bichito del desorden, cuanto menos vida más asustado
  return `<svg viewBox="-60 -60 120 120" class="tm-bicho"><ellipse cy="50" rx="34" ry="6" fill="#0003"/>
    <g class="tm-bicho-cuerpo"><path d="M-40 30 C-50 -10 -30 -46 0 -46 C30 -46 50 -10 40 30 C30 44 -30 44 -40 30Z" fill="#7c5cff" stroke="#1e1528" stroke-width="3"/>
    <path d="M-24 -40 L-30 -58 L-14 -44Z M24 -40 L30 -58 L14 -44Z" fill="#ffd36b" stroke="#1e1528" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="-14" cy="-8" rx="10" ry="${hp>.5?12:8}" fill="#fff" stroke="#1e1528" stroke-width="2"/><ellipse cx="14" cy="-8" rx="10" ry="${hp>.5?12:8}" fill="#fff" stroke="#1e1528" stroke-width="2"/>
    <circle cx="-12" cy="-6" r="4.5" fill="#1e1528"/><circle cx="16" cy="-6" r="4.5" fill="#1e1528"/><circle cx="-10" cy="-8" r="1.5" fill="#fff"/><circle cx="18" cy="-8" r="1.5" fill="#fff"/>
    ${hp>.5?`<path d="M-14 16 Q0 8 14 16" stroke="#1e1528" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-8 13 l3 5 3 -5 M3 13 l3 5 3 -5" fill="#fff" stroke="#1e1528" stroke-width="1.2"/>`:`<ellipse cy="16" rx="7" ry="5" fill="#1e1528"/><path d="M-38 -14 q-6 6 0 10" stroke="#8fd3ff" stroke-width="3" fill="none"/>`}
    <path d="M-30 20 q-14 4 -16 14 M30 20 q14 4 16 14" stroke="#1e1528" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="-26" cy="4" r="5" fill="#f0508c" opacity=".5"/><circle cx="26" cy="4" r="5" fill="#f0508c" opacity=".5"/></g></svg>`;
}
function balanza(r){ const tot = r.Vale + r.Achi, d = tot ? (r.Achi - r.Vale)/tot : 0, ang = (d*14).toFixed(1);
  return `<svg viewBox="-110 -60 220 110" class="tm-balanza"><path d="M-14 44 L0 0 L14 44Z" fill="#c7b9dd" stroke="#1e1528" stroke-width="2.5" stroke-linejoin="round"/>
    <g style="transform:rotate(${ang}deg);transition:transform 1s cubic-bezier(.3,1.5,.5,1)"><rect x="-96" y="-4" width="192" height="8" rx="4" fill="#ffd36b" stroke="#1e1528" stroke-width="2.5"/>
      <g transform="translate(-70 -4)" style="transform-box:fill-box"><g style="transform:rotate(${-ang}deg)"><rect x="-26" y="-34" width="52" height="34" rx="12" fill="#fff" stroke="#1e1528" stroke-width="2"/><svg x="-22" y="-74" width="44" height="44" viewBox="-96 -100 192 192">${window.modeloSVG?modeloSVG("Vale","feliz"):""}</svg><text y="-6" text-anchor="middle" font-size="11" font-weight="800">${r.Vale}⭐</text></g></g>
      <g transform="translate(70 -4)"><g style="transform:rotate(${-ang}deg)"><rect x="-26" y="-34" width="52" height="34" rx="12" fill="#fff" stroke="#1e1528" stroke-width="2"/><svg x="-22" y="-74" width="44" height="44" viewBox="-96 -100 192 192">${window.modeloSVG?modeloSVG("Achi","feliz"):""}</svg><text y="-6" text-anchor="middle" font-size="11" font-weight="800">${r.Achi}⭐</text></g></g></g>
    <circle r="5" fill="#f0508c" stroke="#1e1528" stroke-width="2"/></svg>`; }

function cartaHTML(t, i){ const y = yoA(), c = tono(t), mia = t.para===y, ambas = t.para==="Ambas";
  return `<div class="tm-carta" style="--c:${c};--i:${i}" data-id="${t.id}" onclick="TMvoltear(this,event)"><div class="tm-cara-a">
      <div class="tm-ico">${icono(t.titulo)}</div><b>${esc(t.titulo)}</b>
      <div class="tm-pie"><span class="tm-para${mia?" mia":""}">${ambas?"👭 Las dos":mia?"🫵 Tú":esc(t.para)}</span><span class="tm-gemas">${t.puntos}⭐</span></div>
      <small class="tm-rep">${t.repite==="diaria"?"🔁 cada día":t.repite==="semanal"?"📅 cada semana":"⚡ una vez"}</small></div>
    <div class="tm-cara-b"><button class="tm-hecho" onclick="event.stopPropagation();TMhecho('${t.id}',this)">¡Hecho! ✅</button>
      <div class="row" style="gap:6px;justify-content:center"><button class="small sec" onclick="event.stopPropagation();TMenfoque('${t.id}')">⚡ 15 min</button><button class="small ghost" onclick="event.stopPropagation();editarTarea('${t.id}')">✏️</button></div></div></div>`; }

function quedaJ(){ const d = (7 - (new Date(hoy()+"T12:00").getDay()||7)); return d===0 ? "¡Se escapa esta noche!" : d===1 ? "Queda 1 día para que se escape" : `Quedan ${d} días para que se escape`; }
/* presentación del jefe nuevo (una vez por móvil y jefe) */
function presentarJefe(jefe){ const k = semanaJ()+"|"+jefe.id; if(localStorage.getItem("vachi-jefe-visto")===k) return; localStorage.setItem("vachi-jefe-visto", k);
  const esc0 = (S.jefesEscapados||[]).filter(x=>x.semana!==semanaJ()).slice(-1)[0], esc1 = esc0 && esc0.semana===(()=>{ const d = new Date(semanaJ()+"T12:00"); d.setDate(d.getDate()-7); return fechaLocal(d); })() ? esc0 : null;
  const vuelve = escapoAntes(jefe);
  if(window.JFentrada){ setTimeout(()=>{ if(!document.querySelector(".tm-jefe")) return; const n = golpesMax(jefe);
    const viejo = esc1 && (S.tareas||[]).find(x=>x.id===esc1.tarea);
    JFentrada({ t:jefe, svg:bichoSVG(vidaDe(jefe), jefe), nombre:nombreJefe(jefe), vida:`${n-golpesDe(jefe)}/${n}`, dias:quedaJ(), vuelve, escapado:esc1, escapadoSVG: viejo ? bichoSVG(Math.max(.2, esc1.vida/100), viejo) : bichoBase(.5) }); }, 700); return; }
  setTimeout(()=>{ if(vista!==undefined && document.querySelector(".tm-jefe")) abrir(`<div class="tm-jefe-dlg tm-intro"><small>👾 JEFE DE LA SEMANA</small><div class="tm-bicho-w tm-entra">${bichoSVG(vidaDe(jefe), jefe)}</div>
    <h3>${vuelve?"😤 ¡Ha vuelto con revancha!":"¡Ha llegado un jefe nuevo!"}</h3><b class="tm-intro-n">${nombreJefe(jefe)}</b><p>${esc(jefe.titulo)}</p>
    ${esc1?`<div class="tm-escapo">💨 La semana pasada se escapó «${esc(esc1.titulo)}» con un ${esc1.vida}% de vida. Sin castigo, pero quizá vuelva…</div>`:""}
    <p class="muted" style="font-size:13px">Tenéis hasta el domingo. Cada misión que hagáis carga el ⚔️, y hacer su misión lo derrota del tirón: +5⭐ para cada una.</p>
    <button onclick="cerrar()">¡A por él! ⚔️</button></div>`); try{ sonar("jefe"); }catch(e){} }, 900); }
function vista(){
  const y = yoA(), todas = (S.tareas||[]), pend = todas.filter(t=>!tareaHecha(t)), hechas = todas.filter(tareaHecha), hoyH = hechasHoy();
  const visibles = pend.filter(t=> filtro==="mias" ? (t.para===y || t.para==="Ambas") : filtro==="peques" ? t.puntos<=5 : true), jefe = elJefe(pend);
  if(jefe) presentarJefe(jefe); setTimeout(syncJefe, 50);
  const tot = pend.length + hoyH.length, pct = tot ? hoyH.length/tot : 1, racha = rachaTareas(), r = reparto(), sumaR = r.Vale + r.Achi;
  const dif = Math.abs(r.Vale - r.Achi), quien = r.Vale < r.Achi ? "Vale" : "Achi";
  const frase = !sumaR ? "Empezad la semana con una misión pequeñita 💪" : dif <= Math.max(5, sumaR*.15) ? "¡Equilibrio perfecto! Sois un equipazo ⚖️" : `${quien==="yo"?"":""}${quien===y?"Te toca coger una misión 😉":`${quien} va un poco por detrás esta semana`}`;
  return `<div class="tm-hud"><div class="tm-anillo" style="--p:${pct}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff22" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="url(#tmGr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="314" stroke-dashoffset="${(314*(1-pct)).toFixed(1)}" transform="rotate(-90 60 60)" class="tm-arco"/><defs><linearGradient id="tmGr"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#f0508c"/></linearGradient></defs></svg><div><b>${hoyH.length}/${tot}</b><small>hoy</small></div></div>
      <div class="tm-hud-t"><small>MISIONES DE HOY</small><b>${!pend.length?"¡Casa conquistada! 🏆":pct>=.5?"¡Vais genial! 🚀":hoyH.length?"¡Buen comienzo! ✨":"¿Empezamos por una? 🌱"}</b>
        <div class="tm-chips"><span class="tm-racha${racha?" on":""}">🔥 ${racha} ${racha===1?"día":"días"} de racha</span>${combo().n>1?`<span class="tm-combo">⚡ Combo x${combo().n}</span>`:""}</div></div></div>
    <div class="tm-acciones"><button onclick="editarTarea()">➕ Nueva misión</button><button class="sec" onclick="rueda()">🎡 Ruleta</button><button class="sec" onclick="modoEnfoque()">⚡ Enfoque</button></div>
    ${jefe ? `<div class="tm-jefe" onclick="TMverJefe('${jefe.id}')"><div class="tm-jefe-izq">${bichoSVG(vidaDe(jefe), jefe)}</div><div class="grow"><small>${nombreJefe(jefe)}</small><b>${esc(jefe.titulo)}</b>
      <div class="tm-vida"><i style="width:${(vidaDe(jefe)*100).toFixed(0)}%"></i></div><small class="tm-jsem">${escapoAntes(jefe)?"😤 ¡HA VUELTO CON REVANCHA! · ":""}⏳ ${quedaJ()}</small><small>❤️ ${golpesMax(jefe)-golpesDe(jefe)}/${golpesMax(jefe)} de vida · ⚡ carga ${cargaDe(jefe)}/${costeGolpe(jefe)}⭐</small></div>
      <button class="tm-ataque${cargaDe(jefe)>=costeGolpe(jefe)?" listo":""}" onclick="event.stopPropagation();TMgolpe('${jefe.id}',this)">⚔️</button></div>` : ""}
    <div class="tm-filtros">${[["todas","Todas"],["mias","Las mías"],["peques","🪫 Pequeñitas"]].map(([k,n])=>`<button class="chip${filtro===k?" on":""}" onclick="TMfiltro('${k}')">${n}</button>`).join("")}<small class="muted">Desliza una carta a la derecha y queda hecha. Tócala para ver más.</small></div>
    ${visibles.length ? `<div class="tm-mazo">${visibles.filter(t=>!jefe||t.id!==jefe.id||filtro!=="todas").map(cartaHTML).join("")}</div>` : `<div class="tm-vacio">${pend.length?"Nada en este filtro 🙂":`<div class="tm-trofeo">🏆</div><b>¡No queda ninguna misión!</b><small>Disfrutad de la casa ✨</small>`}</div>`}
    ${window.albumJefesHTML ? albumJefesHTML(bichoBase) : ""}
    <div class="card tm-reparto"><h2>⚖️ Reparto de esta semana</h2>${balanza(r)}<div class="muted" style="text-align:center">${frase}</div></div>
    ${hechas.length ? `<div class="card"><h2>🏅 Conquistadas</h2><div class="tm-estante">${hechas.map(t=>`<div class="tm-sello" style="--c:${tono(t)}" title="${esc(t.titulo)}"><span>${icono(t.titulo)}</span><small>${esc(t.titulo)}</small><i>${esc(t.por||"")}</i></div>`).join("")}</div></div>` : ""}
    <div class="card"><h2>Últimos puntitos</h2>${(S.historial||[]).slice(0,6).map(h=>`<div class="item"><span class="grow">${esc(h.motivo)}</span><span class="muted">${esc(h.quien)}</span><b>+${h.n}</b></div>`).join("")||`<div class="empty">Todavía nada</div>`}</div>`;
}

/* ---------- Combos: si encadenas misiones en menos de 15 minutos ---------- */
const combo = () => { try{ const c = JSON.parse(localStorage.getItem("vachi-combo")||"{}"); return Date.now()-(c.t||0) < 15*60*1000 ? c : {n:0}; }catch(e){ return {n:0}; } };
window.TMvoltear = (el, e) => { if(e.target.closest("button")) return; document.querySelectorAll(".tm-carta.volteada").forEach(c=>{ if(c!==el) c.classList.remove("volteada"); }); el.classList.toggle("volteada"); sonar("toque"); };
window.TMfiltro = f => { filtro = f; localStorage.setItem("vachi-tm-filtro", f); pintar(); };
window.TMhecho = (id, btn) => { if(!yoA()){ try{ elegirPersona(); }catch(e){} return; }
  const t = S.tareas.find(x=>x.id===id); if(!t) return; const carta = btn && btn.closest(".tm-carta"), r = (carta||document.body).getBoundingClientRect();
  const n = sumaCombo(); estallido(r.left + r.width/2, r.top + r.height/2, t.puntos, n);
  if(carta) carta.classList.add("tm-vuela");
  setTimeout(()=>TMfin(id, n), 520);
};
const sumaCombo = () => { const n = (combo().n||0)+1; localStorage.setItem("vachi-combo", JSON.stringify({t:Date.now(), n})); return n; };
/* cierre de la misión; atajos.js lo envuelve para poder deshacerlo */
window.TMfin = (id, n) => { completarTarea(id); if(n>=2){ const extra = Math.min(5, n-1); darPuntos(yoA(), extra, `Combo x${n} ⚡`, "combo"); guardar(); setTimeout(()=>sonar("racha"), 250); } };
/* deslizar la carta a la derecha (atajos.js) */
window.TMdesliza = (id, x, y) => { const t = S.tareas.find(x=>x.id===id); if(!t || tareaHecha(t)) return; const n = sumaCombo(); estallido(x, y, t.puntos, n); TMfin(id, n); };
window.TMenfoque = id => { const t = S.tareas.find(x=>x.id===id); if(!t) return; const i = S.tareas.indexOf(t); S.tareas.splice(i,1); S.tareas.unshift(t); modoEnfoque(); };
window.TMverJefe = id => { const t = S.tareas.find(x=>x.id===id); if(!t) return; const v = vidaDe(t), n = golpesMax(t);
  abrir(`<div class="tm-jefe-dlg" id="tmJefeDlg"><div class="tm-bicho-w">${bichoSVG(v, t)}</div><small>${nombreJefe(t)}</small><h3>${esc(t.titulo)}</h3>
    <div class="tm-vida grande"><i id="tmVida" style="width:${(v*100).toFixed(0)}%"></i></div><div class="tm-vida-n" id="tmVidaN">❤️ <b>${n-golpesDe(t)}</b> / ${n} de vida · ⚡ carga ${cargaDe(t)}⭐</div>
    <div class="muted" style="font-size:.86rem">Cada misión que hacéis carga ⚡ con sus ⭐ (vuestros puntos no se gastan). Cada golpe cuesta <b>${costeGolpe(t)}⭐ de carga</b>: si no llega, no le hace nada. Si hacéis <b>esta</b> misión, cae del tirón. Al derrotarlo: <b>+5⭐ para cada una</b>.</div>
    <button class="tm-golpe-btn" onclick="TMgolpe('${id}',this)">⚔️ ¡Golpe! (${costeGolpe(t)}⭐)</button>
    ${(S.jefeDano&&S.jefeDano.id===t.id&&(S.jefeDano.log||[]).length)?`<div class="tm-golpes">${S.jefeDano.log.map(g=>`<div><span>${esc(g.q)}</span><span class="grow">${esc(g.t)}</span><b class="${String(g.n).startsWith("+")?"mas":""}">${esc(String(g.n))}</b></div>`).join("")}</div>`:`<div class="tm-golpes vacio">Aún no hay carga. ¡Haced una misión! 💪</div>`}
    <div class="row" style="gap:8px;margin-top:8px"><button class="sec grow" onclick="cerrar();TMenfoque('${id}')">⚡ 15 min a por él</button><button class="ghost" onclick="TMderrotar('${id}')">Ya está entero ✅</button></div>
    ${(S.jefesEscapados||[]).length?`<details class="tm-info"><summary>💨 Se escaparon (${S.jefesEscapados.length})</summary>${S.jefesEscapados.slice(-6).reverse().map(x=>`<div>${esc(x.titulo)} · semana del ${+x.semana.slice(8)}/${+x.semana.slice(5,7)} · le quedaba ${x.vida}%</div>`).join("")}</details>`:""}
    <details class="tm-info"><summary>¿Cuántos jefes hay?</summary>Solo uno a la vez: la misión más gorda (de 10⭐ o más) es el jefe de la semana. Tenéis hasta el domingo: si lo derrotáis llega el siguiente, y si no, el lunes se escapa (sin castigo, pero puede volver con revancha) y llega uno nuevo. Os aviso el lunes, el miércoles si nadie le ha atacado y el domingo antes de que huya. y cada tipo de misión trae su propio monstruo: platos, ropa, baño, polvo, basura, papeleo, nevera, compra y plantas. ¡Coleccionadlos todos en el álbum! 📖</details></div>`); };
window.TMgolpe = (id, btn) => { const t = S.tareas.find(x=>x.id===id); if(!t) return;
  const d = datosJefe(t), coste = costeGolpe(t);
  if((d.carga||0) < coste){ sonar("toque"); if(btn){ btn.classList.remove("tm-no"); void btn.offsetWidth; btn.classList.add("tm-no"); }
    toast(`🪫 Os faltan ${coste-(d.carga||0)}⭐ de carga para golpear. ¡Haced una misión y volved! 💪`, 3500); return; }
  d.carga -= coste; d.n = Math.min(golpesMax(t), (d.n||0) + coste); d.log = [{ q: yoA()||"", t: "⚔️ Golpe", n: "-"+coste }].concat(d.log||[]).slice(0,6);
  const n = golpesMax(t), v = vidaDe(t); sonar(v>0?"golpe":"jefe"); try{ navigator.vibrate && navigator.vibrate(v>0?[30,30,60]:[60,60,60,60,200]); }catch(e){}
  document.querySelectorAll(".tm-bicho").forEach(b=>{ b.classList.remove("tm-golpeado"); void b.getBoundingClientRect(); b.classList.add("tm-golpeado"); });
  const r = (btn||document.body).getBoundingClientRect(), fx = document.createElement("div"); fx.className = "tm-dano"; fx.textContent = `-${coste}`; fx.style.left = (r.left+r.width/2)+"px"; fx.style.top = r.top+"px"; document.body.appendChild(fx); setTimeout(()=>fx.remove(), 1000);
  const vi = document.getElementById("tmVida"); if(vi) vi.style.width = (v*100).toFixed(0)+"%";
  const vn = document.getElementById("tmVidaN"); if(vn) vn.innerHTML = `❤️ <b>${n-golpesDe(t)}</b> / ${n} de vida · ⚡ carga ${d.carga}⭐`;
  if(v<=0){ setTimeout(()=>TMderrotar(id, false, true), 450); return; }
  setTimeout(()=>{ guardar(); const w = document.querySelector("#tmJefeDlg .tm-bicho-w"); if(w) w.innerHTML = bichoSVG(v, t); }, 420);
  try{ window.avisarA && avisarA(otra(yoA()), "⚔️ ¡Golpe al jefe!", `${yoA()} le ha dado un golpe a "${t.titulo}". Le queda ${Math.round(v*100)}% de vida`, "./?v=tareas", "jefe"); }catch(e){}
};
/* golpe real: lo da cada misión completada */
/* Achi: el botón ⚔️ sigue, pero solo pega con puntos de verdad. Cada misión hecha carga ⚡ con sus ⭐
   (no se gastan vuestros puntos de metas). Cada golpe cuesta 1/5 de la vida del jefe: si no hay carga
   suficiente, sale un mensaje y la barra no se mueve. Hacer la propia misión del jefe lo derrota del tirón. */
const datosJefe = jefe => { if(!S.jefeDano || S.jefeDano.id!==jefe.id) S.jefeDano = { id: jefe.id, n: 0, carga: 0, log: [] }; return S.jefeDano; };
const costeGolpe = jefe => Math.ceil(golpesMax(jefe)/5);
const cargaDe = jefe => (S.jefeDano && S.jefeDano.id===jefe.id) ? (S.jefeDano.carga||0) : 0;
function golpeJefe(jefe, t){
  if(t.id===jefe.id){ setTimeout(()=>TMderrotar(jefe.id, true), 1100); return; }
  const d = datosJefe(jefe); d.carga = (d.carga||0) + t.puntos;
  d.log = [{ q: yoA()||"", t: `⚡ ${t.titulo}`, n: "+"+t.puntos }].concat(d.log||[]).slice(0,6);
  const c = costeGolpe(jefe);
  setTimeout(()=>{ toast(d.carga>=c ? `⚡ +${t.puntos} de carga. ¡Ya podéis atacar al jefe ⚔️!` : `⚡ +${t.puntos} de carga para el jefe (${d.carga}/${c}⭐ para el próximo golpe)`); guardar(); }, 700);
}
/* el servidor guarda el jefe y las candidatas para avisar lunes, miércoles y domingo aunque nadie abra la app */
function syncJefe(){ try{ const srv = (window.VYA_CONFIG||{}).push; if(!srv) return; const pend = (S.tareas||[]).filter(x=>!tareaHecha(x)), j = elJefe(pend);
  const info = t => ({ id:String(t.id), titulo:String(t.titulo).slice(0,80), puntos:t.puntos, emoji: window.jefeDe ? jefeDe(t).emoji : "👾", nombre: window.jefeDe ? jefeDe(t).nombre : "Jefe" });
  const datos = { semana:S.jefeSemana, id:j?String(j.id):"", vida: j ? Math.round(vidaDe(j)*100) : 0, atacado: !!(j && S.jefeDano && S.jefeDano.id===j.id && ((S.jefeDano.n||0)>0 || (S.jefeDano.carga||0)>0)),
    ultimo: String(S.jefeUltimo||""), cand: pend.filter(t=>t.puntos>=10).slice(0,40).map(info) };
  const firma = JSON.stringify(datos); if(localStorage.getItem("vachi-jefe-sync")===firma) return;
  fetch(srv+"/jefe", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ...datos }) })
    .then(r=>{ if(r.ok) localStorage.setItem("vachi-jefe-sync", firma); }).catch(()=>{}); }catch(e){} }
window.TMsyncJefe = syncJefe;
/* Achi (25 dic): la limpieza por zonas cuenta como tarea de casa: suma ⭐, entra en el reparto y la racha, y carga al jefe */
window.TMcarga = (titulo, pts) => { try{ const jefe = elJefe((S.tareas||[]).filter(x=>!tareaHecha(x))); if(jefe) golpeJefe(jefe, { id:"lp-"+uid(), titulo, puntos:pts }); }catch(e){} };
document.addEventListener("DOMContentLoaded", ()=>{ const c0 = window.completarTarea; if(typeof c0!=="function") return;
  window.completarTarea = function(id){ const t = (S.tareas||[]).find(x=>x.id===id), antes = t ? tareaHecha(t) : true;
    const jefe = elJefe((S.tareas||[]).filter(x=>!tareaHecha(x)));
    const r = c0.apply(this, arguments);
    try{ if(t && !antes && tareaHecha(t) && jefe && !window._tmDerrotando) golpeJefe(jefe, t); }catch(e){}
    return r; }; });
window.TMderrotar = (id, yaHecha, porGolpes) => { const t = S.tareas.find(x=>x.id===id); if(!t) return; try{ cerrar(); }catch(e){} sonar("jefe");
  const ov = document.createElement("div"); ov.className = "tm-victoria"; ov.innerHTML = `<div class="tm-rayos"></div><div class="tm-bicho-cae">${bichoSVG(0, t)}</div>
    <svg viewBox="-60 -70 120 140" class="tm-copa"><path d="M-30 -50 H30 V-20 C30 6 14 18 0 18 C-14 18 -30 6 -30 -20Z" fill="#ffd36b" stroke="#1e1528" stroke-width="3"/><path d="M-30 -40 C-50 -40 -50 -10 -24 -6 M30 -40 C50 -40 50 -10 24 -6" stroke="#1e1528" stroke-width="3" fill="none"/>
      <rect x="-6" y="18" width="12" height="18" fill="#e0a400" stroke="#1e1528" stroke-width="3"/><rect x="-24" y="36" width="48" height="12" rx="3" fill="#7c5cff" stroke="#1e1528" stroke-width="3"/><path d="M-14 -40 C-14 -22 -8 -12 0 -10" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/><text y="-24" text-anchor="middle" font-size="20">⭐</text></svg>
    <b>¡Jefe derrotado!</b><span>${esc(t.titulo)} · +5⭐ para cada una</span><button>¡Toma ya! 💪</button>`;
  if(window.jefeBatallaHTML){ ov.classList.add("jf-bat"); ov.innerHTML = jefeBatallaHTML(t, bichoBase); }
  document.body.appendChild(ov); const fin = () => { ov.classList.add("fuera"); setTimeout(()=>ov.remove(), 400); }; ov.querySelector("button").onclick = fin; setTimeout(fin, window.jefeBatallaHTML ? 9000 : 5200);
  setTimeout(()=>{ try{confeti()}catch(e){} }, window.jefeBatallaHTML ? 3300 : 700);
  window._tmDerrotando = true; try{ if(!yaHecha && !porGolpes && !tareaHecha(t)) completarTarea(id); }finally{ window._tmDerrotando = false; }
  S.jefeUltimo = id; S.jefeId = null; S.jefeDano = null;
  PERSONAS.forEach(p=>darPuntos(p, 5, "Jefe derrotado 👾", "combo")); guardar();
  try{ window.avisarA && avisarA(otra(yoA()), "🏆 ¡Jefe derrotado!", `"${t.titulo}" ha caído. +5⭐ para cada una`, "./?v=tareas", "jefe"); }catch(e){} };

function estallido(x, y, pts, n){ sonar("tarea");
  const box = document.createElement("div"); box.className = "tm-estallido"; box.style.left = x+"px"; box.style.top = y+"px";
  box.innerHTML = Array.from({length:14},(_,i)=>{ const a = i/14*Math.PI*2, d = 60+Math.random()*50; return `<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d).toFixed(0)}px;--r:${Math.random()*360|0}deg">${["⭐","✨","💖","⭐"][i%4]}</i>`; }).join("")
    + `<b>+${pts}⭐</b>${n>=2?`<em>COMBO x${n}!</em>`:""}`;
  document.body.appendChild(box); setTimeout(()=>box.remove(), 1400); }

document.addEventListener("DOMContentLoaded", ()=>{ V.tareas = vista; });

const css = document.createElement("style"); css.textContent = `
.tm-hud{display:flex;gap:14px;align-items:center;padding:16px;border-radius:26px;background:radial-gradient(120% 140% at 0% 0%,#3b2a55,#1e1528);color:#fff;box-shadow:0 14px 30px #1e152840;margin-bottom:10px;position:relative;overflow:hidden}
.tm-hud::after{content:"";position:absolute;right:-40px;top:-40px;width:150px;height:150px;border-radius:50%;background:radial-gradient(#f0508c44,transparent 70%)}
.tm-anillo{position:relative;width:96px;height:96px;flex:none}.tm-anillo svg{width:100%;height:100%}.tm-anillo>div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;line-height:1}
.tm-anillo b{font-family:Fredoka,system-ui;font-size:1.5rem}.tm-anillo small{font-size:.7rem;opacity:.7}.tm-arco{transition:stroke-dashoffset 1s cubic-bezier(.3,1.3,.5,1)}
.tm-hud-t small{letter-spacing:.14em;font-size:.66rem;opacity:.7;font-weight:800}.tm-hud-t b{display:block;font-family:Fredoka,system-ui;font-size:1.3rem;margin:2px 0 8px}
.tm-chips{display:flex;gap:6px;flex-wrap:wrap}.tm-racha,.tm-combo{font-size:.75rem;font-weight:800;border-radius:99px;padding:4px 10px;background:#ffffff1a}.tm-racha.on{background:linear-gradient(90deg,#ff9f43,#f0508c)}
.tm-combo{background:#ffd36b;color:#1e1528;animation:tm-late 1s ease-in-out infinite}@keyframes tm-late{50%{transform:scale(1.08)}}
.tm-acciones{display:flex;gap:8px;margin-bottom:10px}.tm-acciones button{flex:1;padding:11px 6px;font-size:.88rem}
.tm-jefe{display:flex;gap:10px;align-items:center;border-radius:24px;padding:12px 14px;background:linear-gradient(135deg,#efe7ff,#ffe7f0);border:3px solid #1e1528;box-shadow:0 6px 0 #1e1528;margin-bottom:12px;cursor:pointer}
.tm-jefe:active{transform:translateY(3px);box-shadow:0 3px 0 #1e1528}.tm-jefe-izq{width:78px;flex:none}.tm-jefe small{font-size:.7rem;font-weight:800;color:var(--lila-t,#5a3fd6);letter-spacing:.05em;display:block}.tm-jefe b{font-family:Fredoka,system-ui;font-size:1.1rem;display:block}
.tm-bicho{width:100%;overflow:visible}.tm-bicho-cuerpo{animation:tm-bicho 1.4s ease-in-out infinite;transform-origin:0 40px}@keyframes tm-bicho{50%{transform:scale(1.06,.94) translateY(2px)}}
.tm-vida{height:12px;border-radius:99px;background:#1e152822;border:2px solid #1e1528;overflow:hidden;margin:6px 0 4px}.tm-vida i{display:block;height:100%;background:linear-gradient(90deg,#e5484d,#ff9f43)}.tm-vida.grande{height:16px}
.tm-filtros{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0 10px}.tm-filtros small{width:100%;font-size:.75rem}
.tm-mazo{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;perspective:900px}
.tm-carta{position:relative;height:168px;perspective:700px;cursor:pointer;animation:tm-reparte .5s calc(var(--i)*.05s) both}
@keyframes tm-reparte{from{opacity:0;transform:translateY(30px) rotate(-6deg)}}
.tm-cara-a,.tm-cara-b{transition:transform .5s cubic-bezier(.3,1.4,.5,1)}.tm-carta.volteada .tm-cara-a{transform:rotateY(-180deg)}.tm-carta.volteada .tm-cara-b{transform:rotateY(0)}.tm-carta .tm-cara-b,.tm-carta.volteada .tm-cara-a{pointer-events:none}.tm-carta.volteada .tm-cara-b{pointer-events:auto}.tm-cara-a,.tm-cara-b{position:absolute;inset:0;border-radius:22px;backface-visibility:hidden;-webkit-backface-visibility:hidden;padding:12px;display:flex;flex-direction:column;border:2.5px solid #1e1528;box-shadow:0 5px 0 #1e1528}
.tm-cara-a{background:linear-gradient(160deg,color-mix(in srgb,var(--c) 22%,var(--card)),var(--card) 70%)}.tm-cara-a b{font-family:Fredoka,system-ui;font-size:1rem;line-height:1.15;flex:1;margin-top:6px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.tm-ico{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;font-size:1.6rem;background:var(--c);box-shadow:inset 0 -4px 0 #0002}
.tm-pie{display:flex;justify-content:space-between;align-items:center;gap:4px}.tm-para{font-size:.7rem;font-weight:800;background:#f3eef7;border-radius:99px;padding:3px 8px}.tm-para.mia{background:#ffe1ec;color:#d0306c}
.tm-gemas{font-weight:900;font-size:.85rem;background:#1e1528;color:#ffd36b;border-radius:99px;padding:3px 8px}.tm-rep{font-size:.66rem;color:#7a6f88;margin-top:4px}
.tm-cara-b{transform:rotateY(180deg);background:var(--c);justify-content:center;gap:10px;align-items:stretch}.tm-hecho{background:#fff;color:#1e1528;font-size:1.05rem;font-weight:900;padding:14px;box-shadow:0 4px 0 #1e1528;border:2.5px solid #1e1528}
.tm-cara-b .small{background:#ffffffcc;color:#1e1528}
.tm-carta.tm-vuela{animation:tm-vuela .55s cubic-bezier(.5,-.3,.7,1) forwards}@keyframes tm-vuela{to{transform:translateY(-40px) scale(.2) rotate(25deg);opacity:0}}
.tm-vacio{text-align:center;padding:26px;display:flex;flex-direction:column;align-items:center;gap:4px}.tm-trofeo{font-size:3.4rem;animation:tm-late 1.6s infinite}
.tm-reparto .tm-balanza{width:100%;max-width:300px;display:block;margin:0 auto 4px}
.tm-estante{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}.tm-sello{flex:none;width:84px;border-radius:16px;background:color-mix(in srgb,var(--c) 18%,var(--card));border:2px dashed var(--c);padding:8px 6px;text-align:center;transform:rotate(-2deg)}
.tm-sello:nth-child(2n){transform:rotate(2deg)}.tm-sello span{font-size:1.4rem;display:block}.tm-sello small{font-size:.66rem;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tm-sello i{font-size:.6rem;color:var(--muted);font-style:normal}
.tm-estallido{position:fixed;z-index:9999;pointer-events:none}.tm-estallido i{position:absolute;font-style:normal;font-size:1.3rem;animation:tm-chispa .9s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes tm-chispa{from{transform:translate(-50%,-50%) scale(.3)}to{transform:translate(calc(var(--x) - 50%),calc(var(--y) - 50%)) rotate(var(--r)) scale(1);opacity:0}}
.tm-estallido b{position:absolute;transform:translate(-50%,-50%);font-family:Fredoka,system-ui;font-size:2rem;color:#f0508c;-webkit-text-stroke:1.5px #fff;animation:tm-sube 1.2s ease-out forwards;white-space:nowrap}
.tm-estallido em{position:absolute;transform:translate(-50%,30px);font-style:normal;font-weight:900;color:#1e1528;background:#ffd36b;border-radius:99px;padding:4px 12px;animation:tm-sube 1.3s .1s ease-out both;white-space:nowrap}
@keyframes tm-sube{from{opacity:0;margin-top:10px}20%{opacity:1}to{opacity:0;margin-top:-80px}}
.tm-ataque{flex:none;width:52px;height:52px;border-radius:50%;font-size:1.5rem;padding:0;background:#e5484d;border:2.5px solid #1e1528;box-shadow:0 4px 0 #1e1528}.tm-ataque:active{transform:translateY(3px);box-shadow:0 1px 0 #1e1528}
.tm-vida i{transition:width .5s cubic-bezier(.3,1.4,.5,1)}.tm-golpeado .tm-bicho-cuerpo{animation:tm-golpe .45s!important}@keyframes tm-golpe{0%{transform:none;filter:none}20%{transform:translateX(-8px) rotate(-8deg);filter:brightness(2) saturate(0)}45%{transform:translateX(7px) rotate(6deg)}70%{transform:translateX(-4px)}100%{transform:none}}
.tm-dano{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);font-family:Fredoka,system-ui;font-weight:800;font-size:1.8rem;color:#e5484d;-webkit-text-stroke:1.5px #fff;animation:tm-sube 1s ease-out forwards}
.tm-corazones{display:flex;gap:4px;justify-content:center;margin:4px 0 8px;font-size:1.2rem}.tm-corazones .roto{animation:tm-roto .5s both}@keyframes tm-roto{from{transform:scale(1.6)}}
.tm-golpe-btn{width:100%;margin-top:12px;font-size:1.1rem;padding:14px;background:linear-gradient(135deg,#e5484d,#f0508c);border:2.5px solid #1e1528;box-shadow:0 5px 0 #1e1528}.tm-golpe-btn:active{transform:translateY(4px);box-shadow:0 1px 0 #1e1528}
.tm-info{margin-top:12px;text-align:left;font-size:.84rem;color:#5b4f6b;background:var(--vacio,#f3eef7);border-radius:14px;padding:8px 12px}.tm-info summary{font-weight:800;cursor:pointer}
.tm-jefe-dlg{text-align:center}.tm-jsem{color:#f0508c!important}.tm-intro h3{margin:6px 0 2px}.tm-intro-n{display:block;color:var(--lila-t,#5a3fd6);font-size:13px;letter-spacing:.05em}.tm-entra{animation:tm-entra .9s cubic-bezier(.2,1.6,.4,1) both}@keyframes tm-entra{from{transform:translateY(-60px) scale(.4) rotate(-20deg);opacity:0}}.tm-escapo{background:#f1ecff;border-radius:14px;padding:8px 10px;font-size:13px;margin:8px 0}.tm-jefe-dlg .tm-bicho{width:130px}.tm-jefe-dlg small{font-weight:800;color:#7c5cff;letter-spacing:.06em}
.tm-ataque.listo{animation:tm-listo 1s ease-in-out infinite}@keyframes tm-listo{50%{transform:scale(1.12);box-shadow:0 0 0 6px #ffd36b66}}.tm-no{animation:tm-no .4s}@keyframes tm-no{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.tm-vida-n{font-size:.9rem;margin:6px 0}.tm-golpes{background:#f7f3fb;border-radius:14px;padding:8px 10px;margin:10px 0;font-size:.82rem;text-align:left}.tm-golpes div{display:flex;gap:8px;padding:3px 0}.tm-golpes b{color:#e5484d}.tm-golpes b.mas{color:#1f9d6b}.tm-golpes.vacio{color:var(--muted);text-align:center}
.tm-victoria{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle,#3b2a55ee,#1e1528f5);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;gap:6px;animation:cp-entra .3s both;overflow:hidden}
.tm-victoria.fuera{opacity:0;transition:opacity .4s}.tm-rayos{position:absolute;width:200vmax;height:200vmax;background:repeating-conic-gradient(#ffd36b22 0 10deg,transparent 10deg 20deg);animation:tm-gira 12s linear infinite}@keyframes tm-gira{to{transform:rotate(360deg)}}
.tm-bicho-cae{width:110px;position:absolute;top:18%;animation:tm-cae 1s .2s cubic-bezier(.5,-.6,.8,.4) both}@keyframes tm-cae{0%{transform:none}30%{transform:translateY(-20px) rotate(-10deg)}100%{transform:translateY(80vh) rotate(200deg);opacity:0}}
.tm-copa{width:160px;position:relative;animation:tm-copa .9s .7s cubic-bezier(.3,1.6,.5,1) both}@keyframes tm-copa{from{transform:scale(0) rotate(-30deg)}}
.tm-victoria b{font-family:Fredoka,system-ui;font-size:2.2rem;position:relative;animation:j2-mano .6s 1s both}.tm-victoria span{position:relative;opacity:.85;animation:j2-mano .6s 1.1s both}.tm-victoria button{position:relative;margin-top:16px;animation:j2-mano .6s 1.3s both}
@keyframes j2-mano{from{transform:translateY(40px) scale(.2);opacity:0}}@keyframes cp-entra{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[class^="tm-"],[class*=" tm-"]{animation:none!important;transition:none!important}}`;
document.head.appendChild(css);
})();
