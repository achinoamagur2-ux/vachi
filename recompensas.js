/* =====================================================================
   Vachi · Sistema de recompensas (Achi lo aprobó el 17 dic)
     ⭐ estrellas  → solo la casa (tareas, misiones, limpieza, compra, jefe…)
                     y son las que valen para las metas.
     💗 corazones → el amor (necesito amor, cuidarse, notitas, voz, canciones,
                     echar una mano, noche de cita). No se gastan: llenan el
                     tarro del mes, que pasa a un álbum. A los 50, 100 y 200
                     corazones se desbloquea una carta especial del mes.
     🪙 fichas    → los juegos (fichas.js: tiendita y marcador del mes).
     🔥 rachas    → check-in, pregunta del día y hucha. Sin puntos: cuentan
                     días (o semanas en la hucha) seguidos, con fiesta en los hitos.
     🗺️ mapa y viajes → sin puntos.
   Se carga ANTES de logros.js: logros sigue contando cada acción por tipo.
   ===================================================================== */
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const sonar = t => { try{ typeof VSonido==="function" && VSonido(t); }catch(e){} };
const COLOR = { Vale:"#7C5CFF", Achi:"#F0508C" };
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const mesDe = f => { const d = new Date(f); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); };
const mesHoy = () => mesDe(Date.now());
const nomMes = m => MESES[+m.slice(5)-1] + " " + m.slice(0,4);
const fl = d => { try{ return fechaLocal(d); }catch(e){ return d.toISOString().slice(0,10); } };

/* ---------- a dónde va cada recompensa ---------- */
function destino(tipo, motivo){
  const m = String(motivo||"");
  if(tipo==="juego") return "ficha";
  if(tipo==="nota" || tipo==="cita" || tipo==="musica") return "corazon";
  if(tipo==="tarea" && /^Echó una mano/.test(m)) return "corazon";
  if(tipo==="cuidado" || tipo==="pregunta" || tipo==="hucha") return "racha";
  if(tipo==="viaje") return "nada";
  return "estrella";
}
window.VACHI_DESTINO = destino;

/* ---------- 💗 corazones ---------- */
const vCor = () => (S.corazones = S.corazones || []);
const HITOS = [
  { n:50,  id:"bronce", nom:"Nos cuidamos",        txt:"50 corazones en un mes" },
  { n:100, id:"plata",  nom:"Cueca bajo las estrellas", txt:"100 corazones en un mes" },
  { n:200, id:"oro",    nom:"Para siempre",        txt:"200 corazones en un mes" }
];
const delMes = m => { const r = { Vale:0, Achi:0, total:0 }; vCor().forEach(c=>{ if(mesDe(c.f)===m){ r[c.q] = (r[c.q]||0) + c.n; r.total += c.n; } }); return r; };
function ganarCorazon(q, n, motivo){
  if(!["Vale","Achi"].includes(q)) q = yoA() || "Achi";
  const m = mesHoy(), antes = delMes(m).total;
  vCor().push({ id:uid(), q, n, m:String(motivo||"").slice(0,60), f:new Date().toISOString() });
  const despues = antes + n;
  try{ toast(`+${n} 💗 al tarro del mes<br><small>${esc(motivo||"")}</small>`, 2800); }catch(e){}
  sonar("amor");
  const h = HITOS.find(x=>antes < x.n && despues >= x.n);
  if(h) setTimeout(()=>celebrarHito(h, m), 900);
}
window.ganarCorazon = ganarCorazon;

/* cartas especiales (se dibujan con las mascotas) */
function cartaSVG(id, m, w){
  const fondos = {
    bronce:["#ffe3d6","#ffb8a8","#e08a5a"], plata:["#1d1f4f","#5a3d8a","#c9d3e6"], oro:["#fff3c4","#ffcf4a","#e0a400"]
  }[id];
  const pareja = `<g transform="translate(-62 26) scale(.52)">${modeloSVG("Vale","celebra")}</g><g transform="translate(62 26) scale(-.52 .52)">${modeloSVG("Achi","celebra")}</g>`;
  let extra = "";
  if(id==="bronce") extra = `<g fill="#F0508C" opacity=".85">${[[-80,-90],[78,-84],[-30,-104],[40,-110]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) scale(${.8+i*.15})" d="M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z"/>`).join("")}</g>`;
  if(id==="plata") extra = `<g fill="#fff">${Array.from({length:22},(_,i)=>`<circle cx="${(i*47)%200-100}" cy="${-118+(i*29)%70}" r="${i%3?1.2:2}"/>`).join("")}</g><circle cx="70" cy="-96" r="14" fill="#fff6d8"/><path d="M-90 92 Q0 70 90 92" stroke="#ffd36b" stroke-width="3" fill="none" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  if(id==="oro") extra = `<g opacity=".5">${Array.from({length:12},(_,i)=>`<path d="M0 0 L${Math.cos(i/12*6.283)*160} ${Math.sin(i/12*6.283)*160}" stroke="#fff" stroke-width="10"/>`).join("")}</g><path transform="translate(0 -92) scale(2.2)" d="M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z" fill="#F0508C"/>`;
  const h = HITOS.find(x=>x.id===id);
  return `<svg viewBox="-100 -130 200 260" width="${w||150}" class="co-carta-svg"><defs><linearGradient id="co${id}${m}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fondos[0]}"/><stop offset="1" stop-color="${fondos[1]}"/></linearGradient><clipPath id="cc${id}${m}"><rect x="-92" y="-122" width="184" height="210" rx="12"/></clipPath></defs>
    <rect x="-100" y="-130" width="200" height="260" rx="18" fill="${fondos[2]}"/><rect x="-92" y="-122" width="184" height="210" rx="12" fill="url(#co${id}${m})"/>
    <g clip-path="url(#cc${id}${m})">${extra}${pareja}</g>
    <text y="108" text-anchor="middle" font-family="Fredoka,system-ui" font-weight="700" font-size="15" fill="${id==="plata"?"#fff":"#1E1528"}">${esc(h.nom)}</text>
    <text y="123" text-anchor="middle" font-family="Plus Jakarta Sans,system-ui" font-size="9" fill="${id==="plata"?"#dfe6ff":"#4a3d55"}">${esc(nomMes(m))}</text></svg>`;
}
function celebrarHito(h, m){
  const el = document.createElement("div"); el.className = "co-hito";
  el.innerHTML = `<div class="co-hito-in"><small>¡Carta especial desbloqueada!</small>${cartaSVG(h.id, m, 220)}<b>${h.txt}</b><button onclick="this.closest('.co-hito').remove()">¡Qué bonito! 💗</button></div>`;
  el.onclick = e => { if(e.target===el) el.remove(); };
  document.body.appendChild(el); sonar("exito"); try{ confeti(); setTimeout(confeti, 500); }catch(e){}
  try{ avisarA(otra(yoA()), "💗 ¡Carta especial!", `Habéis llenado ${h.n} corazones este mes: "${h.nom}"`, "./?v=corazones", "corazones"); }catch(e){}
}

function tarroSVG(total, objetivo){
  const pct = Math.min(1, total/objetivo), y0 = 150 - pct*120;
  const cor = []; const n = Math.min(60, Math.round(pct*60));
  for(let i=0;i<n;i++){ const fila = Math.floor(i/8), col = i%8; const x = -56 + col*16 + (fila%2)*8, y = 142 - fila*15;
    cor.push(`<path transform="translate(${x} ${y}) scale(${.55+((i*7)%5)/12}) rotate(${(i*37)%40-20})" d="M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z" fill="${["#F0508C","#FF7A8A","#ff9fc0","#e2336f"][i%4]}"/>`); }
  return `<svg viewBox="-90 -10 180 180" class="co-tarro"><defs><clipPath id="coT"><path d="M-62 30 Q-70 34 -70 46 V150 Q-70 166 -54 166 H54 Q70 166 70 150 V46 Q70 34 62 30Z"/></clipPath></defs>
    <rect x="-46" y="8" width="92" height="20" rx="6" fill="#F0508C"/><rect x="-50" y="2" width="100" height="10" rx="5" fill="#ff9fc0"/>
    <path d="M-62 30 Q-70 34 -70 46 V150 Q-70 166 -54 166 H54 Q70 166 70 150 V46 Q70 34 62 30Z" fill="#fff7fb" stroke="#f6c6dc" stroke-width="4"/>
    <g clip-path="url(#coT)">${cor.join("")}</g>
    <path d="M-52 50 Q-56 90 -50 140" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7" fill="none"/>
    ${HITOS.map(h=>{ const y = 150 - Math.min(1,h.n/objetivo)*120; return `<g><line x1="62" x2="78" y1="${y}" y2="${y}" stroke="#1E1528" stroke-width="2"/><text x="80" y="${y+4}" font-size="9" font-weight="700" fill="#1E1528" font-family="Fredoka,system-ui">${h.n}</text></g>`; }).join("")}</svg>`;
}

V.corazones = () => {
  const m = mesHoy(), d = delMes(m), obj = 200;
  const siguiente = HITOS.find(h=>d.total < h.n);
  const meses = [...new Set(vCor().map(c=>mesDe(c.f)))].sort().reverse();
  const ult = vCor().slice(-8).reverse();
  return `<div class="co-hero">
      <div class="co-hero-t"><small>Tarro de ${MESES[+m.slice(5)-1]}</small><b>${d.total} 💗</b><span>Vale ${d.Vale||0} · Achi ${d.Achi||0}</span>
      <em>${siguiente ? `Faltan ${siguiente.n-d.total} para la carta «${esc(siguiente.nom)}»` : "¡Las tres cartas del mes conseguidas! 🏆"}</em></div>
      ${tarroSVG(d.total, obj)}</div>
    <p class="muted co-expl">Los corazones no se gastan: salen de cuidaros (necesito amor, notitas, notas de voz, canciones, echar una mano, noche de cita…). Cada mes el tarro empieza de cero y el lleno pasa al álbum.</p>
    <div class="card"><h2>📖 Nuestro álbum</h2>${meses.length ? meses.map(mm=>{ const dd = delMes(mm), cs = HITOS.filter(h=>dd.total>=h.n);
      return `<div class="co-mes"><div class="co-mes-h"><b>${esc(nomMes(mm))}</b><span>${dd.total} 💗</span></div>
        <div class="co-cartas">${HITOS.map(h=>dd.total>=h.n ? `<button class="co-carta" onclick="COver('${h.id}','${mm}')">${cartaSVG(h.id, mm, 96)}</button>` : `<div class="co-carta co-falta"><span>🔒</span><small>${h.n} 💗</small></div>`).join("")}</div></div>`; }).join("") : `<div class="empty">Todavía vacío. ¡El primer corazón lo empieza!</div>`}</div>
    ${ult.length ? `<div class="card"><h2>Últimos corazones</h2>${ult.map(c=>`<div class="item"><span class="grow">${esc(c.m)}</span><span class="muted">${esc(c.q)}</span><b style="color:#F0508C">+${c.n}💗</b></div>`).join("")}</div>` : ""}`;
};
window.COver = (id, m) => { const h = HITOS.find(x=>x.id===id); abrir(`<div style="text-align:center">${cartaSVG(id, m, 240)}<p class="muted">${esc(h.txt)} · ${esc(nomMes(m))}</p><button onclick="cerrar()">Cerrar</button></div>`); };

/* ---------- 🔥 rachas ---------- */
const RACHAS = [
  { id:"checkin",  emo:"💗", nom:"Check-in de cómo estamos", unidad:"días",    hitos:[7,30,100], hizo:(q,d)=>!!((S.animo||{})[d]||{})[q], v:"estamos" },
  { id:"pregunta", emo:"💬", nom:"Pregunta del día",         unidad:"días",    hitos:[7,30,100], hizo:(q,d)=>!!((S.respuestas||{})[d]||{})[q], v:"pregunta" },
  { id:"hucha",    emo:"🐷", nom:"Ahorrar en la hucha",      unidad:"semanas", hitos:[4,12,52],  semanal:true, v:"hucha" }
];
function lunes(d){ const x = new Date(d); const k = (x.getDay()+6)%7; x.setDate(x.getDate()-k); x.setHours(12,0,0,0); return x; }
function racha(r, q){
  if(r.semanal){
    const sem = new Set((S.aportes||[]).filter(a=>a.quien===q && a.monto>0 && a.fecha).map(a=>fl(lunes(a.fecha+"T12:00:00"))));
    let d = lunes(new Date()), n = 0; const hoyHecho = sem.has(fl(d)); if(!hoyHecho) d.setDate(d.getDate()-7);
    while(sem.has(fl(d))){ n++; d.setDate(d.getDate()-7); } return { n, hoy:hoyHecho };
  }
  let d = new Date(); d.setHours(12,0,0,0); const hoyHecho = r.hizo(q, fl(d)); if(!hoyHecho) d.setDate(d.getDate()-1);
  let n = 0; while(r.hizo(q, fl(d)) && n<400){ n++; d.setDate(d.getDate()-1); } return { n, hoy:hoyHecho };
}
window.rachaDe = (id, q) => racha(RACHAS.find(r=>r.id===id), q);
function llama(n, hito){ const s = Math.min(1.4, .7 + n/60);
  return `<svg viewBox="-30 -46 60 60" class="ra-llama${n?"":" apagada"}" style="--s:${s}"><path d="M0 12 C-22 10 -24 -12 -8 -26 C-8 -14 -2 -12 0 -18 C4 -30 0 -38 -4 -44 C14 -36 24 -18 20 -4 C18 8 10 12 0 12Z" fill="${hito?"#ffcf4a":"#ff7a3a"}"/><path d="M0 12 C-10 10 -12 0 -4 -8 C-2 -2 2 -2 4 -8 C10 -2 10 10 0 12Z" fill="#fff1b0"/></svg>`; }
V.rachas = () => {
  const ps = ["Vale","Achi"];
  return `<p class="muted" style="margin:0 2px 12px">Las rachas no dan puntos: cuentan cuántos días seguidos lo hacéis. Fiesta a los ${RACHAS[0].hitos.join(", ")} días (la hucha, en semanas).</p>
    ${RACHAS.map(r=>`<div class="card ra-card"><div class="ra-h"><span>${r.emo}</span><b>${esc(r.nom)}</b><button class="small ghost" onclick="ir('${r.v}')">Ir ›</button></div>
      <div class="ra-dos">${ps.map(q=>{ const x = racha(r, q), sig = r.hitos.find(h=>x.n<h) ; const top = r.hitos.filter(h=>x.n>=h).pop();
        return `<div class="ra-p" style="--c:${COLOR[q]}">${llama(x.n, !!top)}<div><b>${x.n}</b><small>${r.unidad} · ${esc(q)}</small>
          <em>${x.hoy ? "✅ hoy hecho" : x.n ? (r.semanal?"⏳ falta esta semana":"⏳ falta hoy") : "Empieza hoy"}</em>
          ${sig?`<div class="ra-barra"><i style="width:${Math.min(100,x.n/sig*100)}%"></i></div><small>Siguiente: ${sig} ${r.unidad}</small>`:`<small>🏆 ¡Leyenda!</small>`}</div></div>`; }).join("")}</div></div>`).join("")}`;
};
// fiesta cuando se llega a un hito (una vez por móvil)
function revisarRachas(){
  const y = yoA(); if(!y || typeof S==="undefined") return;
  let vistos = {}; try{ vistos = JSON.parse(localStorage.getItem("vachi-rachas-hitos")||"{}"); }catch(e){}
  for(const r of RACHAS){ const x = racha(r, y); const h = r.hitos.filter(n=>x.n>=n).pop(); if(!h) continue;
    const k = `${r.id}-${y}-${h}`; if(vistos[k] && (Date.now()-vistos[k]) < 400*864e5) continue;
    vistos[k] = Date.now(); localStorage.setItem("vachi-rachas-hitos", JSON.stringify(vistos));
    const el = document.createElement("div"); el.className = "co-hito";
    el.innerHTML = `<div class="co-hito-in ra-fiesta"><small>¡Racha de ${esc(r.nom.toLowerCase())}!</small>${llama(h, true).replace('class="ra-llama"','class="ra-llama ra-grande"')}<b>${h} ${r.unidad} seguidos 🔥</b><span>${h>=100||h>=52?"Sois leyenda":"¡Seguid así!"}</span><button onclick="this.closest('.co-hito').remove()">¡Vamos! 💪</button></div>`;
    el.onclick = e => { if(e.target===el) el.remove(); };
    document.body.appendChild(el); sonar("racha"); try{ confeti(); }catch(e){}
    try{ avisarA(otra(y), "🔥 ¡Racha!", `${y} lleva ${h} ${r.unidad} seguidos: ${r.nom}`, "./?v=rachas", "racha"); }catch(e){}
    break;
  }
}

/* ---------- el reparto: envuelve darPuntos ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const dp = window.darPuntos; if(typeof dp!=="function") return;
  window.darPuntos = function(q, n, motivo, tipo){
    const d = destino(tipo, motivo);
    if(d==="estrella"){ if(tipo==="compras") n = Math.min(n, 5); return dp.call(this, q, n, motivo, tipo); }
    if(d==="corazon"){ ganarCorazon(q, n, motivo); return; }
    if(d==="ficha"){ if(typeof window.ganarFicha==="function") window.ganarFicha(q, n, motivo); return; }
    if(d==="racha"){ setTimeout(()=>{ try{ toast(`🔥 ¡Racha al día!<br><small>${esc(motivo||"")}</small>`, 2200); revisarRachas(); }catch(e){} }, 50); return; }
    // "nada" (mapa y viajes): sin puntos
  };
  // Más: casillas del tarro y de las rachas
  const bm = V.mas;
  if(bm) V.mas = () => { const d = delMes(mesHoy()), y = yoA(), mejor = y ? Math.max(...RACHAS.map(r=>racha(r,y).n)) : 0;
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('corazones')"><span>💗</span><b>Tarro de corazones</b><small>${d.total} este mes · álbum</small></button><button class="tile" onclick="ir('rachas')"><span>🔥</span><b>Nuestras rachas</b><small>${mejor?`Tu mejor: ${mejor}`:"Días seguidos"}</small></button>`); };
  setTimeout(revisarRachas, 4000);
});

/* ---------- Migración única (Achi, 17 dic): las ⭐ que se ganaron con el sistema viejo
   por juegos, amor o rachas salen de las metas y pasan a 💗 o 🪙 según su origen.
   Se calcula con el historial (las últimas 300 entradas); lo más antiguo se queda como ⭐.
   Ids deterministas ("mig-…") para que nunca se dupliquen corazones ni fichas. ---------- */
const PERS = ["Vale","Achi"];
const hashMig = s => { let h = 5381; for(let i=0;i<s.length;i++) h = ((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36); };
function calcMigracion(){
  const r = { Vale:{cor:0,fic:0,fuera:0,quita:0}, Achi:{cor:0,fic:0,fuera:0,quita:0}, cor:[], fic:[], n:0 };
  (S.historial||[]).forEach(h=>{
    if(!h || typeof h.n!=="number" || h.n<=0 || !PERS.includes(h.quien)) return;
    const d = destino(h.tipo, h.motivo); if(d==="estrella") return;
    const q = h.quien, id = "mig-"+hashMig([q,h.n,h.motivo,h.fecha].join("|")), f = h.fecha || new Date().toISOString();
    if(d==="corazon"){ r[q].cor += h.n; r.cor.push({ id, q, n:h.n, m:String(h.motivo||"").slice(0,60), f }); }
    else if(d==="ficha"){ r[q].fic += h.n; r.fic.push({ id, q, n:h.n, m:String(h.motivo||"Juego").slice(0,60), f }); }
    else r[q].fuera += h.n;
    r[q].quita += h.n; r.n++;
  });
  // nunca dejar puntos negativos ni metas ya canjeadas "en deuda"
  PERS.forEach(q=>{ r[q].quita = Math.min(r[q].quita, Math.max(0, S.puntos[q]||0)); });
  const antes = (S.puntos.Vale||0)+(S.puntos.Achi||0), gast = S.gastados||0, margen = Math.max(0, antes - gast), tot = r.Vale.quita + r.Achi.quita;
  if(tot > margen && tot > 0){ const k = margen/tot; PERS.forEach(q=>{ r[q].quita = Math.floor(r[q].quita*k); }); }
  r.antes = antes; r.despues = antes - r.Vale.quita - r.Achi.quita;
  return r;
}
const migPendiente = () => !S.migracionRec && calcMigracion().n > 0;
window.MIGver = function(){
  const r = calcMigracion();
  if(S.migracionRec){ MIGresumen(); return; }
  if(!r.n){ toast("Todo está ya en su sitio ✨"); return; }
  const fila = q => `<div class="mg-p" style="--c:${COLOR[q]}"><b>${q}</b>
      <div><span>⭐ metas</span><em>${S.puntos[q]||0} → ${(S.puntos[q]||0)-r[q].quita}</em></div>
      <div><span>💗 al tarro</span><em>+${r[q].cor}</em></div>
      <div><span>🪙 fichas</span><em>+${r[q].fic}</em></div>
      ${r[q].fuera?`<div><span>🔥 rachas</span><em>${r[q].fuera} ⭐ ya no cuentan</em></div>`:""}</div>`;
  abrir(`<div class="mg"><div class="mg-ico">⭐ → 💗 🪙</div><h3>Ordenar los puntos viejos</h3>
    <p class="muted">Antes los juegos y el amor también daban ⭐ de metas. Ahora las ⭐ son solo de la casa. Así quedaría:</p>
    <div class="mg-dos">${fila("Vale")}${fila("Achi")}</div>
    <div class="mg-tot">Juntas: <b>${r.antes}⭐</b> → <b>${r.despues}⭐</b></div>
    <p class="muted" style="font-size:.8rem">Las metas ya logradas se quedan logradas. Lo de las rachas (check-in, pregunta del día, hucha) ya se cuenta en días. Solo se miran los últimos ${(S.historial||[]).length} puntos del historial; lo más antiguo se queda como ⭐.</p>
    <div class="row" style="margin-top:12px"><button class="sec grow" onclick="MIGluego()">Ahora no</button><button class="grow" onclick="MIGhacer()">Hacer el cambio ✨</button></div></div>`);
};
window.MIGluego = function(){ try{ localStorage.setItem("vachi-mig-luego", hoy()); }catch(e){} cerrar(); toast("Vale, te lo recuerdo mañana. También está en Metas."); };
window.MIGhacer = function(){
  if(S.migracionRec){ cerrar(); MIGresumen(); return; }
  const r = calcMigracion();
  PERS.forEach(q=>{ S.puntos[q] = (S.puntos[q]||0) - r[q].quita; });
  const cor = vCor(), ci = new Set(cor.map(c=>c.id)); r.cor.forEach(c=>{ if(!ci.has(c.id)) cor.push(c); });
  const fl2 = (S.fichasLog = S.fichasLog || []), fi = new Set(fl2.map(c=>c.id)); r.fic.forEach(c=>{ if(!fi.has(c.id)) fl2.push(c); });
  S.migracionRec = { en:new Date().toISOString(), por:yoA()||"", antes:r.antes, despues:r.despues,
    Vale:{ quita:r.Vale.quita, cor:r.Vale.cor, fic:r.Vale.fic }, Achi:{ quita:r.Achi.quita, cor:r.Achi.cor, fic:r.Achi.fic } };
  try{ localStorage.setItem("vachi-mig-visto","1"); }catch(e){}
  guardar(); cerrar(); sonar("exito"); try{ confeti(); }catch(e){}
  setTimeout(MIGresumen, 300);
  try{ avisarA(otra(yoA()||"Achi"), "✨ Puntos ordenados", `Las ⭐ de juegos y amor pasaron a 🪙 y 💗. Metas: ${r.antes}⭐ → ${r.despues}⭐`, "./?v=metas", "migracion"); }catch(e){}
  try{ pintar(); }catch(e){}
};
window.MIGresumen = function(){
  const m = S.migracionRec; if(!m) return;
  try{ localStorage.setItem("vachi-mig-visto","1"); }catch(e){}
  const f = q => `<div class="mg-p" style="--c:${COLOR[q]}"><b>${q}</b><div><span>⭐ que salieron</span><em>−${m[q].quita}</em></div><div><span>💗 al tarro</span><em>+${m[q].cor}</em></div><div><span>🪙 fichas</span><em>+${m[q].fic}</em></div></div>`;
  abrir(`<div class="mg"><div class="mg-ico">✨</div><h3>Puntos ordenados</h3>
    <p class="muted">${m.por?esc(m.por)+" lo hizo":"Hecho"} el ${new Date(m.en).toLocaleDateString("es",{day:"numeric",month:"long"})}. Ahora las ⭐ de metas son solo de la casa.</p>
    <div class="mg-dos">${f("Vale")}${f("Achi")}</div><div class="mg-tot">Juntas: <b>${m.antes}⭐</b> → <b>${m.despues}⭐</b></div>
    <div class="row" style="margin-top:12px"><button class="sec grow" onclick="cerrar();ir('corazones')">Ver el tarro 💗</button><button class="grow" onclick="cerrar();ir('tiendita')">Ir a la tiendita 🪙</button></div></div>`);
};
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.metas;
  if(bm) V.metas = function(){ const h = bm.apply(this, arguments);
    return migPendiente() ? `<div class="card mg-aviso" onclick="MIGver()"><span>⭐→💗🪙</span><div><b>Ordenar los puntos viejos</b><small>Los juegos y el amor ya no dan ⭐ de metas. Toca para ver cómo quedaría.</small></div><i>›</i></div>` + h : h; };
  setTimeout(()=>{ try{
    if(new URLSearchParams(location.search).has("migrar")){ MIGver(); return; }
    if(document.querySelector("#dlg[open], #pl, #tt")) return;
    if(S.migracionRec){ if(!localStorage.getItem("vachi-mig-visto")) MIGresumen(); return; }
    if(migPendiente() && localStorage.getItem("vachi-mig-luego")!==hoy()) MIGver();
  }catch(e){} }, 6000);
});

document.head.insertAdjacentHTML("beforeend", `<style>
.mg{text-align:center}.mg-ico{font:700 1.6rem Fredoka,system-ui;margin-bottom:4px}
.mg-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0;text-align:left}
.mg-p{background:#fbf8fd;border-radius:16px;padding:10px;border-top:4px solid var(--c)}.mg-p b{display:block;font:700 1.05rem Fredoka,system-ui;margin-bottom:4px}
.mg-p div{display:flex;flex-direction:column;padding:3px 0}.mg-p span{font-size:.72rem;color:var(--muted)}.mg-p em{font-style:normal;font-weight:800;font-size:.92rem}
.mg-tot{background:linear-gradient(90deg,#fff3c4,#ffe1ec);border-radius:14px;padding:8px;font-size:.95rem}
.mg-aviso{display:flex;align-items:center;gap:10px;cursor:pointer;background:linear-gradient(100deg,#fff3c4,#ffe1ec);border:2px solid #ffd36b}.mg-aviso>span{font:700 1rem Fredoka,system-ui;white-space:nowrap}.mg-aviso div{flex:1}.mg-aviso small{display:block;font-size:.78rem;color:var(--ink2)}.mg-aviso i{font-style:normal;font-size:1.4rem;color:#c93a6f}
.co-hero{display:flex;align-items:center;gap:8px;padding:16px;border-radius:26px;background:radial-gradient(120% 120% at 0% 0%,#ffe1ec,#fff3f8 50%,#f3efff);border:2px solid #f6c6dc;margin-bottom:8px}
.co-hero-t{flex:1}.co-hero-t small{display:block;font-weight:800;color:#c93a6f;text-transform:uppercase;font-size:.72rem;letter-spacing:.5px}.co-hero-t b{display:block;font:700 2.6rem/1.05 Fredoka,system-ui;color:#1E1528}
.co-hero-t span{display:block;font-size:.85rem;color:var(--ink2)}.co-hero-t em{display:block;font-style:normal;font-size:.8rem;margin-top:8px;background:#fff;border-radius:12px;padding:6px 10px;color:#c93a6f;font-weight:700}
.co-tarro{width:150px;flex:none;filter:drop-shadow(0 10px 18px rgba(240,80,140,.25))}
.co-expl{margin:4px 2px 12px}
.co-mes{padding:10px 0;border-top:1px solid var(--line)}.co-mes:first-of-type{border-top:0}.co-mes-h{display:flex;justify-content:space-between;margin-bottom:8px}.co-mes-h span{color:#F0508C;font-weight:800}
.co-cartas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.co-carta{padding:0;border:0;background:none;box-shadow:none;display:grid;place-items:center}.co-carta svg{width:100%;height:auto;filter:drop-shadow(0 6px 12px rgba(30,21,40,.18))}
.co-falta{aspect-ratio:200/260;border-radius:12px;border:2px dashed #e6dcef;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--muted)}.co-falta span{font-size:1.4rem}
.co-hito{position:fixed;inset:0;z-index:8600;display:grid;place-items:center;background:rgba(30,21,40,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:hc-in .3s ease}
.co-hito-in{text-align:center;color:#fff;display:flex;flex-direction:column;align-items:center;gap:8px;animation:co-pop .6s cubic-bezier(.3,1.6,.5,1)}
.co-hito-in small{font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#ffd36b}.co-hito-in b{font:700 1.4rem Fredoka,system-ui}.co-hito-in .co-carta-svg{animation:co-gira 1.2s ease both;filter:drop-shadow(0 16px 30px rgba(0,0,0,.4))}
@keyframes co-pop{from{transform:scale(.6);opacity:0}}@keyframes co-gira{from{transform:rotateY(180deg) scale(.6)}}
.ra-card .ra-h{display:flex;align-items:center;gap:8px}.ra-h span{font-size:1.3rem}.ra-h b{flex:1}
.ra-dos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.ra-p{display:flex;flex-direction:column;gap:2px;align-items:center;text-align:center;background:#fbf8fd;border-radius:16px;padding:10px;border-top:4px solid var(--c)}.ra-p>div{width:100%}
.ra-p b{display:block;font:700 1.7rem/1 Fredoka,system-ui}.ra-p small{display:block;font-size:.72rem;color:var(--muted)}.ra-p em{display:block;font-style:normal;font-size:.74rem;font-weight:700;margin:3px 0}
.ra-llama{width:42px;height:42px;flex:none;transform:scale(var(--s));transform-origin:50% 80%;animation:ra-baila 1.2s ease-in-out infinite}.ra-llama.apagada{filter:grayscale(1);opacity:.35;animation:none}
.ra-llama.ra-grande{width:140px;height:140px}
@keyframes ra-baila{50%{transform:scale(var(--s)) rotate(-4deg) scaleY(1.06)}}
.ra-barra{height:6px;border-radius:9px;background:#eee6f3;overflow:hidden;margin:4px 0 2px}.ra-barra i{display:block;height:100%;background:linear-gradient(90deg,#ffcf4a,#ff7a3a)}
.ra-fiesta span{opacity:.9}
</style>`);
})();
