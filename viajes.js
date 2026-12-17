/* =====================================================================
   Vachi · Nuestro mapa de viajes
   Mapa del mundo ilustrado (sin servicios de mapas: el dibujo va en
   mundo.js y se carga solo al abrir esta sección). Pines de corazón
   para donde ya fuisteis, estrellas para donde soñáis ir, la ruta que
   habéis hecho juntas y los países pintados.
   Búsqueda de lugares con OpenStreetMap (Nominatim) o tocando el mapa.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), lugares: [] });
})();
(function(){
const K = 1000/360, X = l => (l+180)*K, Y = b => (84-b)*K;
const lonDe = x => x/K - 180, latDe = y => 84 - y/K;
const REGIONES = { mundo:[-180,-58,180,84,"🌍 Mundo"], europa:[-12,34,34,62,"Europa"], sur:[-84,-56,-32,14,"Sudamérica"], medio:[24,12,62,42,"Oriente Medio"], norte:[-128,12,-60,56,"Norteamérica"], asia:[60,-10,148,56,"Asia"], africa:[-20,-36,54,38,"África"] };
const ES = {"Spain":"España","Chile":"Chile","Israel":"Israel","France":"Francia","Italy":"Italia","Portugal":"Portugal","Germany":"Alemania","United Kingdom":"Reino Unido","Ireland":"Irlanda","Netherlands":"Países Bajos","Belgium":"Bélgica","Switzerland":"Suiza","Austria":"Austria","Greece":"Grecia","Turkey":"Turquía","Morocco":"Marruecos","Egypt":"Egipto","Jordan":"Jordania","Argentina":"Argentina","Peru":"Perú","Bolivia":"Bolivia","Brazil":"Brasil","Uruguay":"Uruguay","Colombia":"Colombia","Mexico":"México","United States of America":"Estados Unidos","Canada":"Canadá","Japan":"Japón","China":"China","Thailand":"Tailandia","Vietnam":"Vietnam","Indonesia":"Indonesia","India":"India","Australia":"Australia","New Zealand":"Nueva Zelanda","Norway":"Noruega","Sweden":"Suecia","Denmark":"Dinamarca","Finland":"Finlandia","Iceland":"Islandia","Poland":"Polonia","Czechia":"Chequia","Hungary":"Hungría","Croatia":"Croacia","Cuba":"Cuba","Dominican Rep.":"República Dominicana","Costa Rica":"Costa Rica","Ecuador":"Ecuador","Tanzania":"Tanzania","South Africa":"Sudáfrica","Cyprus":"Chipre","Romania":"Rumanía","Bulgaria":"Bulgaria"};
const EMOS = ["🏖️","🏔️","🏙️","🏛️","🌋","🏝️","🛶","🥾","🍷","🍣","🎡","⛪","🕌","🌵","❄️","🌸"];
let vb = null, destino = null, tab = "visitado", colocando = null, cargando = false;

function cargarMundo(){
  if(window.MUNDO || cargando) return; cargando = true;
  const s = document.createElement("script"); s.src = "mundo.js"; s.onload = () => { cargando = false; try{ if(vista==="viajes") pintar(); }catch(e){} };
  s.onerror = () => { cargando = false; toast("No pude cargar el mapa 😕"); }; document.head.appendChild(s);
}
const caja = r => { const [a,b,c,d] = REGIONES[r]; return [X(a), Y(d), X(c)-X(a), Y(b)-Y(d)]; };

/* Ajusta la caja a los sitios guardados */
function cajaLugares(){
  const ls = S.lugares||[]; if(!ls.length) return caja("mundo");
  const xs = ls.map(l=>X(l.lon)), ys = ls.map(l=>Y(l.lat)), pad = 40;
  let x0 = Math.min(...xs)-pad, x1 = Math.max(...xs)+pad, y0 = Math.min(...ys)-pad, y1 = Math.max(...ys)+pad;
  return [x0, y0, Math.max(120, x1-x0), Math.max(80, y1-y0)];
}

/* Distancia (km) */
const km = (a,b) => { const R = 6371, r = Math.PI/180, dl = (b.lat-a.lat)*r, dn = (b.lon-a.lon)*r;
  const h = Math.sin(dl/2)**2 + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };

/* Avión que vuela por vuestra ruta, en orden de fechas */
function avion(visit){ if(visit.length<2) return "";
  const d = visit.map((b,i)=>{ const x2 = X(b.lon), y2 = Y(b.lat); if(!i) return `M${x2.toFixed(1)} ${y2.toFixed(1)}`; const a = visit[i-1], x1 = X(a.lon), y1 = Y(a.lat), dd = Math.hypot(x2-x1,y2-y1);
    return `Q${((x1+x2)/2).toFixed(1)} ${((y1+y2)/2 - dd*.3).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; }).join(" ");
  return `<g class="vj-avion"><animateMotion dur="${Math.min(24, 3.5*(visit.length-1))}s" repeatCount="indefinite" rotate="auto" path="${d}"/><g style="transform:scale(var(--s))"><path d="M11 0 L-5 -3 L-8 -10 L-11 -10 L-9 -2.6 L-14 -2.6 L-16 -6 L-18 -6 L-16.5 0 L-18 6 L-16 6 L-14 2.6 L-9 2.6 L-11 10 L-8 10 L-5 3Z" fill="#fff" stroke="#1e1528" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-24" r="1.6" fill="#f0508c" opacity=".8"/><circle cx="-30" r="1.2" fill="#f0508c" opacity=".5"/></g></g>`; }

/* Banderas para el pasaporte */
const ISO = {"España":"ES","Chile":"CL","Israel":"IL","Francia":"FR","Italia":"IT","Portugal":"PT","Alemania":"DE","Reino Unido":"GB","Irlanda":"IE","Países Bajos":"NL","Bélgica":"BE","Suiza":"CH","Austria":"AT","Grecia":"GR","Croacia":"HR","Marruecos":"MA","Egipto":"EG","Jordania":"JO","Turquía":"TR","Argentina":"AR","Perú":"PE","Bolivia":"BO","Brasil":"BR","Uruguay":"UY","Colombia":"CO","México":"MX","Estados Unidos":"US","Canadá":"CA","Cuba":"CU","Japón":"JP","China":"CN","Tailandia":"TH","Vietnam":"VN","India":"IN","Indonesia":"ID","Australia":"AU","Nueva Zelanda":"NZ","Islandia":"IS","Noruega":"NO","Suecia":"SE","Dinamarca":"DK","Finlandia":"FI","Polonia":"PL","Chequia":"CZ","República Checa":"CZ","Hungría":"HU","Rumanía":"RO","Escocia":"GB","Ecuador":"EC","Venezuela":"VE","Paraguay":"PY","Costa Rica":"CR","Emiratos Árabes Unidos":"AE","Chipre":"CY","Malta":"MT","Túnez":"TN","Sudáfrica":"ZA","Corea del Sur":"KR","Filipinas":"PH","Andorra":"AD","Mónaco":"MC","Luxemburgo":"LU","Eslovenia":"SI","Montenegro":"ME","Albania":"AL","Georgia":"GE"};
const bandera = (pais, cc) => { const c = (cc || ISO[pais] || "").toUpperCase(); return c.length===2 ? String.fromCodePoint(...[...c].map(x=>0x1F1E6+x.charCodeAt(0)-65)) : "🌍"; };
const hashN = t => [...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0, 7);
function pasaporteHTML(){
  const svg = document.getElementById("vjMapa"), m = new Map();
  (S.lugares||[]).filter(l=>l.estado==="visitado").forEach(l=>{ const i = (svg && window.MUNDO) ? paisDe(l, svg) : -1; const pais = i>=0 ? (ES[MUNDO[i][1]]||MUNDO[i][1]) : (l.pais||"");
    if(!pais) return; const e = m.get(pais) || {pais, cc:l.cc, n:0, fecha:l.fecha||""}; e.n++; if(l.fecha && (!e.fecha || l.fecha<e.fecha)) e.fecha = l.fecha; if(l.cc) e.cc = l.cc; m.set(pais, e); });
  const L = [...m.values()].sort((a,b)=>(a.fecha||"9").localeCompare(b.fecha||"9"));
  if(!L.length) return `<div class="vj-pas-vacio">Cuando marquéis un sitio como "Ya fuimos", aquí aparecerá su sello 🛂</div>`;
  const COL = ["#f0508c","#7c5cff","#1f8a70","#d9822b","#2f6fd8","#c0392b"];
  return L.map(e=>{ const h = hashN(e.pais), c = COL[h%COL.length], r = (h%13)-6;
    return `<div class="vj-sello" style="--c:${c};transform:rotate(${r}deg)"><span class="vj-sello-b">${bandera(e.pais,e.cc)}</span><b>${esc(e.pais.toUpperCase())}</b><small>${e.fecha?new Date(e.fecha+"-15T12:00").toLocaleDateString("es",{month:"short",year:"numeric"}).toUpperCase():"✓"}${e.n>1?` · ${e.n} SITIOS`:""}</small></div>`; }).join("");
}
function pintarPasaporte(){ const el = document.getElementById("vjPas"); if(el) el.innerHTML = pasaporteHTML(); }

/* Pines */
const pin = l => { const v = l.estado==="visitado";
  return `<g class="vj-pin ${v?"v":"s"}" style="transform:translate(${X(l.lon).toFixed(1)}px,${Y(l.lat).toFixed(1)}px) scale(var(--s))" data-id="${l.id}">
    ${v?`<path d="M0 0 C-4 -6 -12 -10 -12 -18 A6.5 6.5 0 0 1 0 -22 A6.5 6.5 0 0 1 12 -18 C12 -10 4 -6 0 0Z" fill="#f0508c" stroke="#fff" stroke-width="2.2"/>`
      :`<circle r="9" cy="-14" fill="#7c5cff33" class="vj-onda"/><path d="M0 -26 L3.4 -18 L12 -17.5 L5.4 -12 L7.6 -3.6 L0 -8.2 L-7.6 -3.6 L-5.4 -12 L-12 -17.5 L-3.4 -18Z" fill="#7c5cff" stroke="#fff" stroke-width="2"/>`}
    <circle r="2.2" fill="#1e1528"/></g>`; };

function mapaSVG(){
  if(!window.MUNDO) return `<div class="vj-cargando">🗺️ Desplegando el mapa…</div>`;
  const ls = S.lugares||[], visit = ls.filter(l=>l.estado==="visitado"&&l.fecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const ruta = visit.slice(1).map((b,i)=>{ const a = visit[i], x1 = X(a.lon), y1 = Y(a.lat), x2 = X(b.lon), y2 = Y(b.lat), d = Math.hypot(x2-x1,y2-y1);
    return `<path d="M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2 - d*.3} ${x2} ${y2}" class="vj-ruta"/>`; }).join("");
  if(!vb) vb = ls.length ? cajaLugares() : caja("mundo");
  return `<svg class="vj-mapa" id="vjMapa" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid meet" style="--s:${(vb[2]/1000*1.6).toFixed(3)}">
    <defs><pattern id="vj-olas" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 8 q6 -5 12 0 t12 0" fill="none" stroke="#ffffff55" stroke-width="1"/></pattern>
      <radialGradient id="vj-mar" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#bfe3ff"/><stop offset="1" stop-color="#8ec5f2"/></radialGradient></defs>
    <rect x="-1500" y="-1200" width="4000" height="2800" fill="url(#vj-mar)"/><rect x="-1500" y="-1200" width="4000" height="2800" fill="url(#vj-olas)"/>
    <g class="vj-paises">${MUNDO.map(([id,n,d],i)=>`<path d="${d}" data-i="${i}"><title>${esc(ES[n]||n)}</title></path>`).join("")}</g>
    <g class="vj-rutas">${ruta}</g>${avion(visit)}
    <g class="vj-pines">${ls.filter(l=>l.estado!=="visitado").map(pin).join("")}${ls.filter(l=>l.estado==="visitado").map(pin).join("")}</g>
  </svg>`;
}

/* Pinta los países que contienen un sitio (se calcula con la geometría real) */
const cachePais = {};
function paisDe(l, svg){
  const k = l.lat.toFixed(3)+","+l.lon.toFixed(3)+(l.pais||""); if(k in cachePais) return cachePais[k];
  /* si sabemos el país (búsqueda), manda ese nombre y no el polígono del dibujo */
  if(l.pais){ const j = MUNDO.findIndex(([,n])=>n===l.pais || ES[n]===l.pais); if(j>=0) return cachePais[k] = j; }
  const pt = svg.createSVGPoint ? svg.createSVGPoint() : new DOMPoint(); pt.x = X(l.lon); pt.y = Y(l.lat);
  const p = [...svg.querySelectorAll(".vj-paises path")].find(p=>{ try{ return p.isPointInFill(pt); }catch(e){ return false; } });
  return cachePais[k] = p ? +p.dataset.i : -1;
}
function colorear(){
  const svg = document.getElementById("vjMapa"); if(!svg || svg.dataset.ok) return; svg.dataset.ok = 1;
  (S.lugares||[]).forEach(l=>{ const i = paisDe(l, svg); if(i<0) return; const p = svg.querySelector(`.vj-paises path[data-i="${i}"]`); if(p) p.classList.add(l.estado==="visitado"?"fui":p.classList.contains("fui")?"fui":"sueno"); });
  conectar(svg); pintarPasaporte();
  if(destino){ animarA(destino); destino = null; }
}
function paisesVisitados(){
  const svg = document.getElementById("vjMapa"), set = new Set();
  (S.lugares||[]).filter(l=>l.estado==="visitado").forEach(l=>{ const i = svg ? paisDe(l, svg) : -1; set.add(i>=0 ? (ES[MUNDO[i][1]]||MUNDO[i][1]) : (l.pais||l.nombre)); });
  return set.size;
}

/* Zoom animado, arrastrar y pellizcar */
function ponerVB(svg, b){ vb = b; svg.setAttribute("viewBox", b.map(n=>n.toFixed(2)).join(" ")); svg.style.setProperty("--s", (b[2]/1000*1.6).toFixed(3)); }
function animarA(b){
  const svg = document.getElementById("vjMapa"); if(!svg) { vb = b; return; }
  const a = vb.slice(), t0 = performance.now(), dur = 700;
  const f = now => { const k = Math.min(1,(now-t0)/dur), e = k<.5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2;
    ponerVB(svg, a.map((v,i)=>v+(b[i]-v)*e)); if(k<1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
window.VJregion = r => { animarA(r==="nuestros" ? cajaLugares() : caja(r)); };
function conectar(svg){
  const ptrs = new Map(); let ini = null, movido = false, toque = null;
  const aMapa = (cx,cy) => { const r = svg.getBoundingClientRect(), esc = Math.max(vb[2]/r.width, vb[3]/r.height), ox = (r.width*esc - vb[2])/2, oy = (r.height*esc - vb[3])/2; return [vb[0] + (cx-r.left)*esc - ox, vb[1] + (cy-r.top)*esc - oy, esc]; };
  svg.addEventListener("pointerdown", e => { toque = e.target.closest && e.target.closest(".vj-pin"); ptrs.set(e.pointerId, [e.clientX, e.clientY]); movido = false; ini = { vb:vb.slice(), ptrs:new Map(ptrs) }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", e => { if(!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const ps = [...ptrs.values()], p0 = [...ini.ptrs.values()];
    if(ps.length===1 && p0.length===1){ const [, , s] = aMapa(0,0), dx = (ps[0][0]-p0[0][0])*s, dy = (ps[0][1]-p0[0][1])*s; if(Math.hypot(dx/s,dy/s)>6) movido = true; if(movido) ponerVB(svg, [ini.vb[0]-dx, ini.vb[1]-dy, ini.vb[2], ini.vb[3]]); }
    else if(ps.length===2 && p0.length===2){ movido = true; const d0 = Math.hypot(p0[0][0]-p0[1][0], p0[0][1]-p0[1][1]), d1 = Math.hypot(ps[0][0]-ps[1][0], ps[0][1]-ps[1][1]);
      const z = Math.max(.2, Math.min(5, d0/d1)), w = Math.max(40, Math.min(1400, ini.vb[2]*z)), h = ini.vb[3]*w/ini.vb[2], cx = ini.vb[0]+ini.vb[2]/2, cy = ini.vb[1]+ini.vb[3]/2;
      ponerVB(svg, [cx-w/2, cy-h/2, w, h]); } });
  const fin = e => { const era = ptrs.size; ptrs.delete(e.pointerId); if(ptrs.size){ ini = { vb:vb.slice(), ptrs:new Map(ptrs) }; return; }
    if(!movido && era===1 && colocando){ const [x,y] = aMapa(e.clientX, e.clientY); const l = {...colocando, lat:+latDe(y).toFixed(4), lon:+lonDe(x).toFixed(4)};
      const svgP = document.getElementById("vjMapa"), i = paisDe(l, svgP); if(i>=0 && !l.pais){ const n = MUNDO[i][1]; l.pais = ES[n]||n; }
      colocando = null; document.body.classList.remove("vj-colocando"); formLugar(null, l); }
    else if(!movido && era===1 && toque) verLugar(toque.dataset.id); };
  svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
  svg.addEventListener("wheel", e => { e.preventDefault(); const z = e.deltaY>0 ? 1.15 : 1/1.15, [mx,my] = aMapa(e.clientX, e.clientY), w = Math.max(40, Math.min(1400, vb[2]*z)), h = vb[3]*w/vb[2];
    ponerVB(svg, [mx-(mx-vb[0])*w/vb[2], my-(my-vb[1])*h/vb[3], w, h]); }, {passive:false});
}
new MutationObserver(()=>{ try{ if(vista==="viajes") colorear(); }catch(e){} }).observe(document.documentElement, {childList:true, subtree:true});

/* ---------- Vista ---------- */
V.viajes = () => {
  cargarMundo();
  const ls = S.lugares||[], fui = ls.filter(l=>l.estado==="visitado"), sue = ls.filter(l=>l.estado!=="visitado");
  const visit = fui.filter(l=>l.fecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const kms = Math.round(visit.slice(1).reduce((s,b,i)=>s+km(visit[i],b),0));
  const lista = (tab==="visitado" ? fui.slice().sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||"")) : sue);
  const vuelta = Math.min(100, kms/40075*100), mes = hoy().slice(0,7);
  const prox = sue.filter(l=>l.fecha && l.fecha>=mes).sort((a,b)=>a.fecha.localeCompare(b.fecha))[0];
  const dias = prox ? Math.max(0, diasHasta(prox.fecha+"-01")) : 0;
  let anio = null; const fila = l => { let cab = ""; if(tab==="visitado"){ const a = (l.fecha||"").slice(0,4) || "Sin fecha"; if(a!==anio){ anio = a; cab = `<div class="vj-anio">${a}</div>`; } } return cab; };
  return `
  <div class="vj-hero"><div><small>Nuestro mapa</small><b>${fui.length} sitio${fui.length!==1?"s":""} juntas</b><span>${window.MUNDO?paisesVisitados():"…"} países · ${sue.length} sueño${sue.length!==1?"s":""}${kms?` · ${kms.toLocaleString("es")} km de ruta`:""}</span></div><button onclick="formLugar()">＋ Lugar</button></div>
  <div class="vj-marco">${mapaSVG()}
    ${colocando?`<div class="vj-aviso">📍 Toca el mapa donde está <b>${esc(colocando.nombre||"el sitio")}</b> <button class="small ghost" onclick="VJcancelar()">Cancelar</button></div>`:""}</div>
  ${prox?`<div class="vj-prox" onclick="VJir('${prox.id}')"><span class="vj-prox-e">${prox.emoji||"✈️"}</span><div class="grow"><small>Próximo viaje</small><b>${esc(prox.nombre)}</b><span>${dias?`faltan ${dias} día${dias!==1?"s":""}`:"¡es este mes!"} · ${new Date(prox.fecha+"-15T12:00").toLocaleDateString("es",{month:"long",year:"numeric"})}</span></div><div class="vj-prox-n">${dias||"🎉"}</div></div>`:""}
  <div class="vj-reg">${Object.entries(REGIONES).map(([k,r])=>`<button onclick="VJregion('${k}')">${r[4]}</button>`).join("")}${ls.length?`<button onclick="VJregion('nuestros')">💞 Lo nuestro</button>`:""}</div>
  <div class="vj-ley"><span><i style="background:#f0508c"></i>Ya fuimos</span><span><i style="background:#7c5cff"></i>Queremos ir</span><span class="muted">Pellizca para hacer zoom</span></div>
  <div class="card vj-vuelta"><div class="row" style="justify-content:space-between"><b>🌍 La vuelta al mundo juntas</b><span class="muted">${vuelta.toFixed(vuelta<10?1:0)}%</span></div>
    <div class="vj-barra"><i style="width:${Math.max(vuelta,1.5)}%"></i><span style="left:${Math.max(vuelta,1.5)}%">✈️</span></div>
    <small class="muted">${kms?`${kms.toLocaleString("es")} km de ${(40075).toLocaleString("es")} km`:"Poned fecha a los viajes para trazar la ruta"}</small></div>
  <div class="card"><h2 style="margin:0 0 4px">🛂 Nuestro pasaporte</h2><div class="vj-pas" id="vjPas">${pasaporteHTML()}</div></div>
  <div class="card"><div class="vj-tabs"><button class="${tab==="visitado"?"on":""}" onclick="VJtab('visitado')">❤️ Ya fuimos (${fui.length})</button><button class="${tab!=="visitado"?"on":""}" onclick="VJtab('sueno')">⭐ Queremos ir (${sue.length})</button></div>
    ${lista.length ? lista.map(l=>`${fila(l)}<div class="vj-it" onclick="VJir('${l.id}')"><span class="e">${l.emoji||(l.estado==="visitado"?"📍":"✨")}</span><div class="grow"><b>${esc(l.nombre)}</b><small>${esc(l.pais||"")}${l.fecha?` · ${new Date(l.fecha+"-15T12:00").toLocaleDateString("es",{month:"short",year:"numeric"})}`:""}${l.quien&&l.quien!=="Ambas"?` · ${esc(l.quien)}`:""}</small></div><button class="small ghost" onclick="event.stopPropagation();verLugar('${l.id}')">›</button></div>`).join("")
      : `<div class="empty">${tab==="visitado"?"Añadid los sitios donde ya habéis estado juntas 💞":"¿A dónde os gustaría ir? Apuntadlo aquí ✨"}</div>`}
  </div>`;
};
window.VJtab = t => { tab = t; pintar(); };
window.VJcancelar = () => { colocando = null; document.body.classList.remove("vj-colocando"); pintar(); };
window.VJir = id => { const l = S.lugares.find(x=>x.id===id); if(!l) return; const w = 120, h = 80; animarA([X(l.lon)-w/2, Y(l.lat)-h/2, w, h]); document.getElementById("vjMapa")?.scrollIntoView({behavior:"smooth",block:"center"}); };

/* ---------- Detalle ---------- */
window.verLugar = id => {
  const l = S.lugares.find(x=>x.id===id); if(!l) return; const v = l.estado==="visitado";
  abrir(`<div class="focus"><div style="font-size:3rem">${l.emoji||(v?"📍":"✨")}</div><div class="task">${esc(l.nombre)}</div>
    <div class="muted">${esc(l.pais||"")}${l.fecha?` · ${new Date(l.fecha+"-15T12:00").toLocaleDateString("es",{month:"long",year:"numeric"})}`:""}</div>
    <div style="margin:8px 0"><span class="pill">${v?"❤️ Ya fuimos":"⭐ Queremos ir"}</span>${l.quien&&l.quien!=="Ambas"?` <span class="pill">${esc(l.quien)}</span>`:""}</div>
    ${l.nota?`<p class="quote" style="margin:10px 0">${esc(l.nota)}</p>`:""}
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px">${v?"":`<button onclick="yaFuimos('${l.id}')">🎉 ¡Ya fuimos!</button>`}<button class="sec" onclick="formLugar('${l.id}')">✏️ Editar</button><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
};
window.yaFuimos = id => { const l = S.lugares.find(x=>x.id===id); l.estado = "visitado"; l.fecha = hoy().slice(0,7);
  PERSONAS.forEach(p=>darPuntos(p, 5, `Viaje cumplido: ${l.nombre} ✈️`, "viaje"));
  cerrar(); const svg = document.getElementById("vjMapa"); if(svg) delete svg.dataset.ok; guardar(); toast(`✈️ ¡${esc(l.nombre)} cumplido!`); typeof confeti==="function"&&confeti(); };

/* ---------- Añadir / editar ---------- */
let resultados = [];
window.formLugar = (id, pre) => {
  const l = id ? S.lugares.find(x=>x.id===id) : (pre || {nombre:"", estado: tab==="visitado"?"visitado":"sueno", quien:"Ambas", emoji:"", fecha:""});
  window._VJ = {...l};
  abrir(`<h3 style="margin-top:0">${id?"Editar lugar":"Nuevo lugar"}</h3>
    ${l.lat!=null?`<div class="vj-sitio">📍 ${esc(l.nombre||"Punto en el mapa")}${l.pais?` · ${esc(l.pais)}`:""}</div>`:`
    <div class="row" style="gap:6px"><input id="vjQ" placeholder="Busca una ciudad o sitio…" style="flex:1" onkeydown="if(event.key==='Enter')VJbuscar()"><button onclick="VJbuscar()">🔍</button></div>
    <div id="vjRes" class="vj-res"></div>
    <button class="ghost small" style="margin-top:6px" onclick="VJtocar()">📍 O márcalo tocando el mapa</button>`}
    <label>Nombre</label><input id="vjN" value="${esc(l.nombre||"")}" placeholder="Valparaíso">
    <div class="vj-tabs" style="margin-top:10px"><button type="button" class="${l.estado==="visitado"?"on":""}" data-e="visitado" onclick="VJest(this)">❤️ Ya fuimos</button><button type="button" class="${l.estado!=="visitado"?"on":""}" data-e="sueno" onclick="VJest(this)">⭐ Queremos ir</button></div>
    <label>Cuándo (opcional)</label><input id="vjF" type="month" value="${esc(l.fecha||"")}">
    <label>¿Quién?</label><div class="row" style="gap:6px">${["Ambas","Vale","Achi"].map(q=>`<button type="button" class="chip hu-q${(l.quien||"Ambas")===q?" on":""}" data-p="${q}" onclick="this.parentNode.querySelectorAll('.hu-q').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${q==="Ambas"?"Las dos 💞":q}</button>`).join("")}</div>
    <label>Emoji</label><div class="tb-emos vj-emos">${EMOS.map(e=>`<button type="button" class="${e===l.emoji?"on":""}" onclick="const on=this.classList.contains('on');this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));if(!on)this.classList.add('on')">${e}</button>`).join("")}</div>
    <label>Recuerdo o nota</label><input id="vjNota" value="${esc(l.nota||"")}" placeholder="El atardecer en el mirador 🌅">
    <div class="row" style="margin-top:14px;gap:8px">${id?`<button class="sec" onclick="borrarLugar('${id}')">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarLugar('${id||""}')">Guardar</button></div>
    <div class="muted" style="font-size:.7rem;margin-top:8px">La búsqueda usa OpenStreetMap.</div>`);
};
window.VJest = b => { b.parentNode.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on"); };
window.VJbuscar = async () => {
  const q = $("#vjQ").value.trim(), box = $("#vjRes"); if(!q) return; box.innerHTML = `<div class="muted">Buscando…</div>`;
  try{
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&accept-language=es&q=${encodeURIComponent(q)}`);
    resultados = await r.json();
    box.innerHTML = resultados.length ? resultados.map((x,i)=>`<button class="vj-r" onclick="VJelegir(${i})"><b>${esc(x.name||x.display_name.split(",")[0])}</b><small>${esc(x.display_name.split(",").slice(1,4).join(",").trim())}</small></button>`).join("") : `<div class="muted">No lo encuentro. Prueba a marcarlo en el mapa 📍</div>`;
  }catch(e){ box.innerHTML = `<div class="muted">Sin conexión. Puedes marcarlo tocando el mapa 📍</div>`; }
};
window.VJelegir = i => { const x = resultados[i]; const l = {...window._VJ, nombre: $("#vjN").value.trim() || x.name || x.display_name.split(",")[0], lat:+(+x.lat).toFixed(4), lon:+(+x.lon).toFixed(4), pais:(x.address||{}).country||"", cc:((x.address||{}).country_code||"").toUpperCase()};
  leerForm(l); formLugar(null, l); };
function leerForm(l){ const e = document.querySelector('.vj-tabs [data-e].on'), q = document.querySelector('.hu-q.on'), em = document.querySelector('.vj-emos .on');
  if($("#vjN")) l.nombre = $("#vjN").value.trim() || l.nombre; if(e) l.estado = e.dataset.e; if(q) l.quien = q.dataset.p; l.emoji = em ? em.textContent : ""; if($("#vjF")) l.fecha = $("#vjF").value; if($("#vjNota")) l.nota = $("#vjNota").value.trim(); return l; }
window.VJtocar = () => { colocando = leerForm({...window._VJ}); cerrar(); document.body.classList.add("vj-colocando"); pintar(); setTimeout(()=>document.getElementById("vjMapa")?.scrollIntoView({behavior:"smooth",block:"center"}),50); };
window.guardarLugar = id => {
  const l = leerForm(id ? {...S.lugares.find(x=>x.id===id)} : {...window._VJ});
  if(!l.nombre){ toast("Ponle un nombre 🙂"); return; }
  if(l.lat==null){ toast("Busca el sitio o márcalo en el mapa 📍"); return; }
  S.lugares = S.lugares || [];
  if(id) Object.assign(S.lugares.find(x=>x.id===id), l);
  else { l.id = uid(); l.por = yo; S.lugares.push(l); if(l.estado==="visitado") darPuntos(yo, 3, `Añadió ${l.nombre} al mapa 🗺️`, "viaje"); }
  tab = l.estado==="visitado" ? "visitado" : "sueno"; destino = [X(l.lon)-80, Y(l.lat)-50, 160, 100];
  cerrar(); guardar(); toast(l.estado==="visitado" ? "❤️ ¡Al mapa!" : "⭐ Sueño apuntado");
};
window.borrarLugar = id => { S.lugares = S.lugares.filter(x=>x.id!==id); cerrar(); guardar(); };

/* ---------- Integración ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('viajes')"><span>🗺️</span><b>Mapa de viajes</b><small>${(S.lugares||[]).filter(l=>l.estado==="visitado").length} sitios · ${(S.lugares||[]).filter(l=>l.estado!=="visitado").length} sueños</small></button>`);
  try{ if(vista==="viajes") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.vj-hero{display:flex;align-items:center;gap:12px;background:radial-gradient(130% 140% at 0 0,#ff7a8a,#f0508c 50%,#7c5cff);color:#fff;border-radius:24px;padding:16px;margin-bottom:10px;box-shadow:0 12px 26px #f0508c40}
.vj-hero>div{flex:1}.vj-hero small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;opacity:.85}.vj-hero b{display:block;font-family:Fredoka,system-ui;font-size:1.5rem;line-height:1.15}.vj-hero span{font-size:.8rem;opacity:.92}
.vj-hero button{background:#fff;color:#f0508c;box-shadow:none;font-weight:800}
.vj-marco{position:relative;border-radius:24px;overflow:hidden;border:3px solid #1e1528;box-shadow:0 14px 30px #1e152826;background:#9fd0f7;aspect-ratio:4/3}
.vj-mapa{width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.vj-paises path{fill:#fbf3e4;stroke:#d9c6a6;stroke-width:.35;vector-effect:non-scaling-stroke;transition:fill .6s}
.vj-paises path.sueno{fill:#ddd0ff}.vj-paises path.fui{fill:#ffadc1;stroke:#f0508c}
.vj-avion{pointer-events:none;filter:drop-shadow(0 2px 1.5px #1e152855)}
.vj-prox{display:flex;align-items:center;gap:12px;margin:10px 0 0;padding:12px 14px;border-radius:20px;background:linear-gradient(120deg,#1e1528,#3b2a63);color:#fff;cursor:pointer;box-shadow:0 10px 22px #1e152833}
.vj-prox small{font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;opacity:.7}.vj-prox b{display:block;font-family:Fredoka,system-ui;font-size:1.2rem}.vj-prox span{font-size:.78rem;opacity:.85}
.vj-prox-e{font-size:1.8rem;width:48px;height:48px;display:grid;place-items:center;background:#ffffff1a;border-radius:16px}.vj-prox-n{font-family:Fredoka,system-ui;font-size:1.9rem;font-weight:700;color:#ffd36b}
.vj-vuelta b{font-size:.95rem}.vj-barra{position:relative;height:12px;border-radius:99px;background:#f1ecf7;margin:10px 0 6px;overflow:visible}.vj-barra i{position:absolute;inset:0 auto 0 0;border-radius:99px;background:linear-gradient(90deg,#ff7a8a,#f0508c,#7c5cff)}
.vj-barra span{position:absolute;top:50%;transform:translate(-50%,-55%);font-size:1.1rem}
.vj-pas{display:flex;flex-wrap:wrap;gap:12px 10px;padding:10px 4px 4px;background:repeating-linear-gradient(0deg,#fbf6ea 0 22px,#f3ead6 22px 23px);border-radius:14px}
.vj-sello{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:92px;padding:8px 10px;border:2.5px dashed var(--c);border-radius:46% / 40%;color:var(--c);background:#ffffffa8;text-align:center;font-family:'Plus Jakarta Sans',system-ui;animation:vj-sello .5s cubic-bezier(.2,1.6,.4,1) both}
.vj-sello b{font-size:.72rem;letter-spacing:.08em;line-height:1.1}.vj-sello small{font-size:.58rem;font-weight:800;letter-spacing:.06em;opacity:.85}.vj-sello-b{font-size:1.4rem;line-height:1.2}
@keyframes vj-sello{from{opacity:0;scale:1.6}to{opacity:1;scale:1}}
.vj-pas-vacio{font-size:.82rem;color:var(--muted);padding:8px}
.vj-anio{font-family:Fredoka,system-ui;font-weight:700;font-size:.9rem;color:#f0508c;padding:10px 0 2px;border-bottom:1px dashed #f3d6e1}
.vj-ruta{fill:none;stroke:#f0508c;stroke-width:1.6;stroke-dasharray:4 4;vector-effect:non-scaling-stroke;animation:vj-ruta 1.2s linear infinite}@keyframes vj-ruta{to{stroke-dashoffset:-16}}
.vj-pin{cursor:pointer;transform-box:view-box;filter:drop-shadow(0 1.5px 1px #1e152855)}
.vj-onda{animation:vj-onda 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes vj-onda{from{transform:scale(.6);opacity:1}to{transform:scale(2.2);opacity:0}}
.vj-cargando{display:grid;place-items:center;height:100%;font-weight:700;color:#1e1528aa}
.vj-aviso{position:absolute;left:8px;right:8px;top:8px;background:#1e1528;color:#fff;border-radius:14px;padding:8px 10px;font-size:.84rem;display:flex;align-items:center;gap:8px;justify-content:space-between}
.vj-aviso button{color:#fff}
body.vj-colocando .vj-mapa{cursor:crosshair}
.vj-reg{display:flex;gap:6px;overflow-x:auto;margin:10px 0 4px;padding-bottom:2px}.vj-reg button{flex:0 0 auto;white-space:nowrap;background:#fff;color:var(--ink);box-shadow:none;border:1.5px solid #ece4f2;border-radius:999px;padding:6px 12px;font-size:.8rem}
.vj-ley{display:flex;gap:12px;justify-content:center;font-size:.74rem;margin:6px 0 12px}.vj-ley i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
.vj-tabs{display:flex;background:#f4eff8;border-radius:999px;padding:3px;margin-bottom:8px}.vj-tabs button{flex:1;background:none;box-shadow:none;color:var(--ink2);padding:7px 6px;font-size:.82rem;border-radius:999px}.vj-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 2px 6px #1e152818}
.vj-it{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f3edf6;cursor:pointer}.vj-it:last-child{border:0}.vj-it .e{font-size:1.6rem;width:42px;height:42px;display:grid;place-items:center;background:#fbf8fd;border-radius:14px}
.vj-it b{display:block}.vj-it small{color:var(--muted);font-size:.76rem}
.vj-res{display:flex;flex-direction:column;gap:4px;margin-top:6px}.vj-r{display:flex;flex-direction:column;align-items:flex-start;text-align:left;background:#fbf8fd;color:var(--ink);box-shadow:none;border-radius:12px;padding:8px 10px;border:1.5px solid #f0e9f5}.vj-r small{color:var(--muted);font-size:.72rem}
.vj-sitio{background:#fff0f5;border-radius:12px;padding:8px 10px;font-weight:700;font-size:.88rem}
`; document.head.appendChild(st);
})();
