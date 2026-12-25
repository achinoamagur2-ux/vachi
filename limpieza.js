/* =====================================================================
   Vachi · Limpieza por zonas
   La casa dividida en zonas con microtareas que se repiten. Cada zona
   tiene su "brillo" (sube al limpiar, baja con los días). Modo foco
   TDAH: temporizador de 5–25 min, una sola tarea en pantalla cada vez.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), zonas: [], micro: [] });
})();
(function(){
const DEF = [
  ["cocina","🍳","Cocina",[["Limpiar la encimera",2],["Sacar la basura",2],["Limpiar la vitro",4],["Revisar la nevera",7],["Fregar el suelo",7],["Limpiar el microondas",14]]],
  ["bano","🛁","Baño",[["Lavabo y espejo",4],["Váter",4],["Ducha",7],["Cambiar toallas",7],["Fregar el suelo",7]]],
  ["salon","🛋️","Salón",[["Recoger 5 cosas",1],["Ordenar sofá y mantas",3],["Aspirar",4],["Quitar el polvo",7]]],
  ["dormitorio","🛏️","Dormitorio",[["Hacer la cama",1],["Ropa a su sitio",2],["Cambiar sábanas",7],["Aspirar",7]]],
  ["ropa","🧺","Ropa",[["Poner una lavadora",3],["Tender",3],["Doblar y guardar",3]]],
  ["entrada","🚪","Entrada",[["Llaves y bolsos a su sitio",2],["Ordenar zapatos",4]]]
];
const yoA = () => { try{ return yo }catch(e){ return "" } };
/* Achi (25 dic): que sume como las tareas de casa. Más ⭐ cuanto menos a menudo toca. */
const ptsDe = m => { const c = +m.cada||7; return c<=1 ? 2 : c<=3 ? 3 : c<=7 ? 5 : c<=14 ? 8 : 10; };
function premiar(m){ const n = ptsDe(m); darPuntos(yoA(), n, `${m.t} ✨`, "limpieza"); if(window.TMcarga) TMcarga(`🧽 ${m.t}`, n); }
function asegurar(){
  if(!(S.zonas||[]).length){ S.zonas = DEF.map(([id,e,n])=>({id:"z-"+id, emoji:e, nombre:n})); S.micro = DEF.flatMap(([id,,,ts])=>ts.map(([t,c],i)=>({id:`m-${id}-${i}`, zona:"z-"+id, t, cada:c, ultima:(d=>{d.setDate(d.getDate()-Math.ceil(c/2));return fechaLocal(d)})(new Date())}))); }
}
const desde = m => m.ultima ? -diasHasta(m.ultima) : 999;
const fres = m => Math.max(0, Math.min(1, 1 - desde(m)/(m.cada*2)));
const toca = m => desde(m) >= m.cada;
const microDe = z => (S.micro||[]).filter(m=>m.zona===z);
const brillo = z => { const ms = microDe(z); return ms.length ? ms.reduce((s,m)=>s+fres(m),0)/ms.length : 1; };
const color = b => b>.7 ? "#22b07d" : b>.4 ? "#ffb347" : "#f0508c";

function anillo(b, emoji){
  const r = 30, c = 2*Math.PI*r;
  return `<svg viewBox="0 0 80 80" class="lp-anillo"><circle cx="40" cy="40" r="${r}" fill="none" stroke="#f1ebf6" stroke-width="8"/>
    <circle cx="40" cy="40" r="${r}" fill="none" stroke="${color(b)}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-b)}" transform="rotate(-90 40 40)" class="lp-arco"/>
    <text x="40" y="49" text-anchor="middle" font-size="26">${emoji}</text></svg>`;
}

/* Achi (25 dic): las zonas con porcentaje le gustan; aviso cuando una baja del 70% y la sección más viva.
   Cada zona es un "tarro de brillo" con líquido que ondula: verde y con destellos si brilla, ámbar si va bajando,
   rosa con pelusas y telarañas si necesita cariño. */
const UMBRAL = .7;
function tarro(b, emoji, id, grande){
  const lv = Math.max(.04, b), y = 100 - lv*100, col = color(b), uid2 = "lpw"+(id||"casa");
  const pelusas = b < .4 ? `<g class="lp-pelusa"><circle cx="24" cy="86" r="5"/><circle cx="78" cy="88" r="4"/><circle cx="60" cy="92" r="3"/></g><path class="lp-tela" d="M4 4 L22 4 M4 4 L4 22 M4 4 L18 18 M9 4 Q10 10 4 9 M15 4 Q16 15 4 15" />` : "";
  const brillos = b > UMBRAL ? `<g class="lp-destellos"><path d="M20 30 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z"/><path d="M78 22 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5z"/><path d="M74 62 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5z"/></g>` : "";
  return `<svg viewBox="0 0 100 100" class="lp-tarro${grande?" grande":""}${b<UMBRAL?" bajo":""}" style="--col:${col}">
    <defs><clipPath id="${uid2}"><circle cx="50" cy="50" r="44"/></clipPath><linearGradient id="${uid2}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".95"/><stop offset="1" stop-color="${col}" stop-opacity=".7"/></linearGradient></defs>
    <circle cx="50" cy="50" r="46" fill="#fff" stroke="${col}" stroke-opacity=".35" stroke-width="3"/>
    <g clip-path="url(#${uid2})"><rect x="0" y="0" width="100" height="100" fill="${col}" fill-opacity=".08"/>
      <g class="lp-ola" style="--y:${y}px"><path d="M-100 ${y} q25 -7 50 0 t50 0 t50 0 t50 0 t50 0 V110 H-100Z" fill="url(#${uid2}g)"/><path class="lp-ola2" d="M-100 ${y+3} q25 6 50 0 t50 0 t50 0 t50 0 t50 0 V110 H-100Z" fill="${col}" fill-opacity=".45"/></g>
      ${b>.15?`<g class="lp-burbujas" fill="#fff" fill-opacity=".7"><circle cx="30" cy="96" r="2.2"/><circle cx="62" cy="98" r="1.6"/><circle cx="48" cy="99" r="2.6"/></g>`:""}</g>
    ${pelusas}${brillos}
    <text x="50" y="${grande?52:58}" text-anchor="middle" font-size="${grande?30:32}" class="lp-emo">${emoji}</text>
    ${grande?`<text x="50" y="78" text-anchor="middle" class="lp-pct">${Math.round(b*100)}%</text>`:""}</svg>`;
}
const frase = b => b>=.95 ? "Reluciente ✨" : b>=.85 ? "Brilla" : b>=UMBRAL ? "Bien" : b>=.5 ? "Necesita cariño" : b>=.3 ? "SOS pelusas" : "Zona salvaje 🕸️";
V.limpieza = () => {
  asegurar(); setTimeout(syncZonas, 60);
  const zs = S.zonas, total = zs.length ? zs.reduce((s,z)=>s+brillo(z.id),0)/zs.length : 1, pend = (S.micro||[]).filter(toca).length;
  const bajas = zs.map(z=>[z, brillo(z.id)]).filter(([,b])=>b<UMBRAL).sort((a,b)=>a[1]-b[1]);
  const av = S.zonasAviso !== false, hechasHoy = (S.micro||[]).filter(m=>m.ultima===hoy());
  return `
  <div class="lp-hero2${total>=UMBRAL?" ok":""}"><div class="lp-cielo">${total>=UMBRAL?`<i></i><i></i><i></i><i></i>`:""}</div>
    <div class="lp-casa2">${tarro(total,"🏠","casa",true)}</div>
    <div class="lp-hero-t"><small>Brillo de la casa</small><b>${frase(total)}</b><span>${pend?`${pend} cositas tocan ya`:"¡Todo al día! 🌟"}${hechasHoy.length?` · hoy ${hechasHoy.length} hecha${hechasHoy.length>1?"s":""} ✨`:""}</span></div></div>
  ${bajas.length?`<div class="lp-sos"><b>🫧 Necesitan cariño</b>${bajas.slice(0,3).map(([z,b])=>`<button onclick="focoLimpieza('${z.id}',10)"><span>${z.emoji}</span>${esc(z.nombre)} <i style="color:${color(b)}">${Math.round(b*100)}%</i><em>⚡ 10 min</em></button>`).join("")}</div>`:""}
  <button class="es-cta" onclick="focoLimpieza(null,10)">⚡ Limpieza exprés · 10 minutos</button>
  <div class="lp-zonas">${zs.map((z,k)=>{ const b = brillo(z.id), n = microDe(z.id).filter(toca).length;
    return `<button class="lp-zona2${b<UMBRAL?" bajo":""}" style="--k:${k}" onclick="verZona('${z.id}')">${tarro(b, z.emoji, z.id)}<b>${esc(z.nombre)}</b><small style="color:${color(b)}">${Math.round(b*100)}% · ${frase(b)}</small>${n?`<span class="lp-n">${n}</span>`:""}</button>`; }).join("")}
    <button class="lp-zona2 nueva" onclick="nuevaZona()"><span>＋</span><b>Nueva zona</b></button></div>
  <div class="lp-aviso"><div><b>🔔 Avisarme cuando una zona baje del 70%</b><small>Os llega un solo aviso con todas las que bajen, una vez por bajada (de 10 a 20 h).</small></div><button class="lp-sw${av?" on":""}" onclick="LPaviso()"><i></i></button></div>
  <div class="muted" style="text-align:center;font-size:.78rem;margin:2px 0 16px">El brillo baja solo con los días. No hace falta hacerlo todo: con 5 minutos ya cuenta 💛</div>`;
};
window.LPaviso = () => { S.zonasAviso = S.zonasAviso === false; guardar(); pintar(); toast(S.zonasAviso ? "🔔 Os aviso cuando una zona baje del 70%" : "🔕 Sin avisos de limpieza"); };
/* el servidor necesita saber cuándo se hizo cada cosa para calcular el brillo con la app cerrada */
function syncZonas(){ try{ const srv = (window.VYA_CONFIG||{}).push; if(!srv) return;
  const datos = { aviso: S.zonasAviso !== false, zonas:(S.zonas||[]).slice(0,30).map(z=>({ id:String(z.id).slice(0,40), e:String(z.emoji||"").slice(0,8), n:String(z.nombre||"").slice(0,40) })),
    micro:(S.micro||[]).slice(0,200).map(m=>({ z:String(m.zona).slice(0,40), c:+m.cada||7, u:m.ultima||"" })) };
  const firma = JSON.stringify(datos); if(localStorage.getItem("vachi-zonas-sync")===firma) return;
  fetch(srv+"/zonas", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", tz: Intl.DateTimeFormat().resolvedOptions().timeZone, hoy: hoy(), ...datos }) })
    .then(r=>{ if(r.ok) localStorage.setItem("vachi-zonas-sync", firma); }).catch(()=>{}); }catch(e){} }
window.LPsync = syncZonas;
/* celebración al hacer algo: el tarro sube y suelta brillos */
function celebrarZona(zid, antes){ setTimeout(()=>{ const b = brillo(zid), el = document.querySelector(`#dlg .lp-zhead`); if(!el) return;
  el.innerHTML = tarro(b, (S.zonas.find(z=>z.id===zid)||{}).emoji||"🧽", zid+"d", true); el.classList.remove("lp-sube"); void el.offsetWidth; el.classList.add("lp-sube");
  const r = el.getBoundingClientRect(), capa = document.querySelector("dialog[open]") || document.body;
  for(let i=0;i<12;i++){ const s = document.createElement("i"), a = Math.random()*Math.PI*2, d = 40+Math.random()*60; s.className = "lp-chispa"; s.textContent = ["✨","🫧","⭐"][i%3];
    s.style.cssText = `left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px`; capa.appendChild(s); setTimeout(()=>s.remove(), 900); }
  if(antes < UMBRAL && b >= UMBRAL) toast(`✨ ¡${(S.zonas.find(z=>z.id===zid)||{}).nombre||"La zona"} vuelve a brillar!`);
}, 60); }

window.verZona = id => {
  const z = S.zonas.find(x=>x.id===id); if(!z) return; const ms = microDe(id).sort((a,b)=>(toca(b)-toca(a))||(desde(b)/b.cada-desde(a)/a.cada));
  const b = brillo(id);
  abrir(`<div class="lp-zdlg"><div class="lp-zhead">${tarro(b, z.emoji, id+"d", true)}</div><div class="lp-zhead-t"><h3>${esc(z.nombre)}</h3><span style="color:${color(b)}">${frase(b)}</span></div></div>
    <div class="lp-focos"><span>⏱ Modo foco</span>${[5,10,15,25].map(m=>`<button class="small" onclick="focoLimpieza('${id}',${m})">${m} min</button>`).join("")}</div>
    <div class="lp-ms">${ms.map(m=>{ const d = desde(m); return `<div class="lp-m${toca(m)?" toca":""}"><button class="check" onclick="hechaMicro('${m.id}','${id}')"></button><div class="grow"><b>${esc(m.t)}</b><small>${m.ultima?`Hace ${d===0?"nada (hoy)":d+" día"+(d!==1?"s":"")}${m.por?" · "+esc(m.por):""}`:"Sin hacer todavía"} · cada ${m.cada} d</small></div><span class="lp-pts">+${ptsDe(m)}⭐</span><button class="small ghost" onclick="borrarMicro('${m.id}','${id}')">✕</button></div>`; }).join("")}</div>
    <div class="row" style="gap:6px;margin-top:10px"><input id="lpN" placeholder="Nueva tarea pequeñita" style="flex:1"><select id="lpC" style="width:auto">${[[1,"Diaria"],[2,"Cada 2 d"],[3,"Cada 3 d"],[7,"Semanal"],[14,"Cada 2 sem"],[30,"Mensual"]].map(([v,t])=>`<option value="${v}"${v===7?" selected":""}>${t}</option>`).join("")}</select><button onclick="nuevaMicro('${id}')">＋</button></div>
    <div class="row" style="margin-top:12px"><button class="ghost small" onclick="borrarZona('${id}')">Borrar zona</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};
window.hechaMicro = (mid, zid) => { const m = S.micro.find(x=>x.id===mid); if(!m) return; const ya = m.ultima===hoy(), antes = brillo(m.zona); m.ultima = hoy(); m.por = yoA();
  if(!ya) premiar(m); guardar(); syncZonas(); if(zid){ verZona(zid); if(!ya) celebrarZona(zid, antes); } };
window.nuevaMicro = zid => { const t = $("#lpN").value.trim(); if(!t) return; S.micro.push({id:uid(), zona:zid, t, cada:+$("#lpC").value||7, ultima:null}); guardar(); verZona(zid); };
window.borrarMicro = (mid, zid) => { S.micro = S.micro.filter(x=>x.id!==mid); guardar(); verZona(zid); };
window.nuevaZona = () => abrir(`<h3 style="margin-top:0">Nueva zona</h3><div class="row" style="gap:8px"><input id="lpZE" value="🌿" maxlength="4" style="width:58px;text-align:center;font-size:1.4rem"><input id="lpZN" placeholder="Balcón" style="flex:1"></div>
  <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarZona()">Crear</button></div>`);
window.guardarZona = () => { const n = $("#lpZN").value.trim(); if(!n) return; const id = uid(); S.zonas.push({id, nombre:n, emoji:$("#lpZE").value.trim()||"🧽"}); guardar(); verZona(id); };
let borrarZ = 0; window.borrarZona = id => { if(Date.now()-borrarZ>3000){ borrarZ = Date.now(); toast("Toca otra vez para borrar la zona"); return; } S.zonas = S.zonas.filter(z=>z.id!==id); S.micro = S.micro.filter(m=>m.zona!==id); cerrar(); guardar(); };

/* ---------- Modo foco ---------- */
let F = null;
window.focoLimpieza = (zid, min) => {
  asegurar();
  let lista = (S.micro||[]).filter(m=>!zid || m.zona===zid);
  lista = lista.sort((a,b)=>(toca(b)-toca(a))||(desde(b)/b.cada-desde(a)/a.cada)).filter(m=>m.ultima!==hoy());
  if(!lista.length){ toast("¡Todo hecho por aquí! 🌟"); return; }
  if(F && F.t) clearInterval(F.t);
  F = { zid, min, fin: Date.now()+min*60000, lista: lista.slice(0,12), i:0, hechas:[], t:null, lock:null };
  try{ navigator.wakeLock && navigator.wakeLock.request("screen").then(l=>F&&(F.lock=l)).catch(()=>{}); }catch(e){}
  pintarFoco(); F.t = setInterval(tic, 500);
};
function pintarFoco(){
  const z = F.zid ? S.zonas.find(x=>x.id===F.zid) : null, m = F.lista[F.i];
  abrir(`<div class="lp-foco"><div class="lp-ft">${z?`${z.emoji} ${esc(z.nombre)}`:"⚡ Limpieza exprés"} · ${F.min} min</div>
    <div class="lp-reloj"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="#ffffff1f" stroke-width="12"/><circle id="lpArc" cx="100" cy="100" r="86" fill="none" stroke="#ffd36b" stroke-width="12" stroke-linecap="round" stroke-dasharray="540.4" transform="rotate(-90 100 100)"/></svg><b id="lpT">--:--</b></div>
    ${m?`<div class="lp-ahora"><small>Ahora solo esto</small><b>${esc(m.t)}</b>${F.zid?"":`<span>${esc((S.zonas.find(x=>x.id===m.zona)||{}).emoji||"")} ${esc((S.zonas.find(x=>x.id===m.zona)||{}).nombre||"")}</span>`}</div>
      <div class="lp-btns"><button onclick="FOhecho()">✓ ¡Hecho!</button><button class="sec" onclick="FOsaltar()">Saltar ⏭</button></div>`
      :`<div class="lp-ahora"><b>¡No queda nada! 🌟</b></div>`}
    <div class="lp-pts">${F.lista.map((_,k)=>`<i class="${k<F.i?(F.hechas.includes(F.lista[k].id)?"ok":"skip"):k===F.i?"now":""}"></i>`).join("")}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:12px">${typeof avisarA==="function"?`<button class="ghost small" onclick="FOavisar()">📣 Avisar a ${esc(otra(yoA()||"Vale"))}</button>`:""}<button class="ghost small" onclick="FOfin(true)">Terminar</button></div></div>`);
  document.getElementById("dlg").classList.add("lp-dlg"); tic();
}
function tic(){
  if(!F) return; const r = Math.max(0, F.fin-Date.now()), t = $("#lpT"), a = $("#lpArc");
  if(t) t.textContent = `${Math.floor(r/60000)}:${String(Math.floor(r/1000)%60).padStart(2,"0")}`;
  if(a) a.setAttribute("stroke-dashoffset", 540.4*(1-r/(F.min*60000)));
  if(!document.getElementById("dlg").open && F){ /* cerrado a mano */ FOfin(false, true); return; }
  if(r<=0) FOfin(true);
}
window.FOhecho = () => { const m = F.lista[F.i]; if(m){ const real = S.micro.find(x=>x.id===m.id); if(real && real.ultima!==hoy()){ real.ultima = hoy(); real.por = yoA(); premiar(real); } F.hechas.push(m.id); }
  try{ syncZonas(); }catch(e){}
  if(navigator.vibrate) navigator.vibrate(40); F.i++; guardar(); if(F.i>=F.lista.length) FOfin(true); else pintarFoco(); };
window.FOsaltar = () => { F.i++; if(F.i>=F.lista.length) FOfin(true); else pintarFoco(); };
window.FOavisar = () => { try{ avisarA(otra(yoA()), `🧽 ${yoA()} está limpiando`, `${F.min} minutos de modo foco. ¿Te unes?`, "./?v=limpieza", "limpieza"); toast("📣 Avisada"); }catch(e){} };
window.FOfin = (resumen, silencio) => {
  if(!F) return; clearInterval(F.t); try{ F.lock && F.lock.release(); }catch(e){}
  const n = F.hechas.length, min = F.min; F = null;
  document.getElementById("dlg").classList.remove("lp-dlg");
  if(silencio) return;
  if(n) S.focos = (S.focos||0) + 1; if(n>=3) darPuntos(yoA(), 3, "Bonus modo foco 🧽", "foco");
  if(resumen) abrir(`<div class="focus"><div style="font-size:3rem">${n?"🌟":"💛"}</div><div class="task">${n?`¡${n} cosita${n>1?"s":""} hecha${n>1?"s":""}!`:"Lo intentaste, y eso cuenta"}</div>
    <p class="muted">${n>=3?"+3⭐ de bonus por el modo foco. ":""}Puedes parar aquí con la conciencia tranquila.</p>
    <div class="row" style="justify-content:center;gap:8px"><button onclick="cerrar();focoLimpieza(null,${min})">Otra ronda</button><button class="sec" onclick="cerrar()">Descansar 🛋️</button></div></div>`);
  else cerrar();
  if(n && typeof confeti==="function") confeti(); guardar();
};

document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => { asegurar(); const t = S.zonas.length ? S.zonas.reduce((s,z)=>s+brillo(z.id),0)/S.zonas.length : 1;
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('limpieza')"><span>🧽</span><b>Limpieza por zonas</b><small>Casa al ${Math.round(t*100)}% · modo foco</small></button>`); };
  try{ if(vista==="limpieza") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.lp-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(150deg,#e8fff4,#fff);border:1.5px solid #c8eed9;border-radius:24px;padding:14px 16px;margin-bottom:10px}
.lp-casa{position:relative;width:86px;flex:0 0 86px}.lp-hero small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:#127a52}
.lp-hero b{display:block;font:700 2.2rem/1.05 Fredoka,system-ui}.lp-hero span{font-size:.84rem;color:var(--ink2)}
.lp-chis{position:absolute;font-size:1rem;animation:lp-chis 1.6s ease-in-out infinite}.lp-chis.a{top:-2px;right:0}.lp-chis.b{bottom:4px;left:-4px;animation-delay:.8s}
@keyframes lp-chis{50%{transform:scale(1.4) rotate(20deg);opacity:.4}}
.lp-anillo{width:100%;height:auto;display:block}.lp-arco{transition:stroke-dashoffset 1s}
.lp-zonas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.lp-zona{display:flex;flex-direction:column;align-items:center;background:#fff;color:var(--ink);border-radius:20px;padding:10px 6px;box-shadow:var(--sombra);border:1.5px solid #f3edf6}
.lp-zona .lp-anillo{width:64px}.lp-zona b{font-size:.84rem;margin-top:2px}.lp-zona small{font-size:.66rem;font-weight:700}
.lp-zona.nueva{border:2px dashed #e1d6ea;box-shadow:none;background:#fbf8fd;justify-content:center}.lp-zona.nueva span{font-size:1.8rem;color:#c9b9d8}
.lp-focos{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:#1e1528;color:#fff;border-radius:16px;padding:8px 10px;margin:10px 0}.lp-focos span{font-weight:800;font-size:.84rem;margin-right:auto}.lp-focos button{background:#ffd36b;color:#1e1528;box-shadow:none}
.lp-pts{font:800 .74rem Fredoka,sans-serif;color:#b8860b;background:#fff6d8;border-radius:999px;padding:3px 8px;white-space:nowrap}
.lp-m{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3edf6}.lp-m b{display:block;font-size:.9rem}.lp-m small{font-size:.72rem;color:var(--muted)}.lp-m.toca b::after{content:" · toca";color:#f0508c;font-size:.72rem}
dialog.lp-dlg{background:radial-gradient(120% 100% at 50% 0,#3b2a55,#1e1528);color:#fff;border:0}
.lp-foco{text-align:center}.lp-ft{font-size:.8rem;opacity:.8;font-weight:700}
.lp-reloj{position:relative;width:190px;margin:12px auto}.lp-reloj svg{width:100%;display:block}.lp-reloj b{position:absolute;inset:0;display:grid;place-items:center;font:700 2.6rem Fredoka,system-ui}
#lpArc{transition:stroke-dashoffset .5s linear}
.lp-ahora small{display:block;font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:#ffd36b}.lp-ahora b{display:block;font:600 1.7rem/1.15 Fredoka,system-ui;margin:4px 0}.lp-ahora span{font-size:.8rem;opacity:.7}
.lp-btns{display:flex;gap:8px;justify-content:center;margin-top:12px}.lp-btns button{padding:14px 22px;font-size:1.05rem}.lp-btns .sec{background:#ffffff1a;color:#fff}
.lp-pts{display:flex;gap:5px;justify-content:center;margin-top:14px}.lp-pts i{width:8px;height:8px;border-radius:50%;background:#ffffff33}.lp-pts i.ok{background:#22b07d}.lp-pts i.skip{background:#ffffff66}.lp-pts i.now{background:#ffd36b;transform:scale(1.3)}
.lp-foco .ghost{color:#fff}

.lp-hero2{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;border-radius:26px;padding:16px;margin-bottom:10px;background:linear-gradient(150deg,#fff1f4,#fff);border:1.5px solid #f6d3e1}
.lp-hero2.ok{background:linear-gradient(150deg,#dffaf0,#f3fffa 60%,#fff);border-color:#bfeedd}
.lp-cielo{position:absolute;inset:0;pointer-events:none}.lp-cielo i{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px #fff;animation:lp-luz 2.4s ease-in-out infinite}
.lp-cielo i:nth-child(1){top:16%;right:12%}.lp-cielo i:nth-child(2){top:62%;right:24%;animation-delay:.6s}.lp-cielo i:nth-child(3){top:30%;right:40%;animation-delay:1.2s}.lp-cielo i:nth-child(4){bottom:12%;right:6%;animation-delay:1.8s}
@keyframes lp-luz{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
.lp-casa2{width:104px;flex:0 0 104px;filter:drop-shadow(0 8px 14px #22b07d33)}.lp-hero2:not(.ok) .lp-casa2{filter:drop-shadow(0 8px 14px #f0508c33)}
.lp-hero-t small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:#127a52}.lp-hero2:not(.ok) .lp-hero-t small{color:#c03a6b}
.lp-hero-t b{display:block;font:700 1.7rem/1.1 Fredoka,system-ui;margin:2px 0}.lp-hero-t span{font-size:.84rem;color:var(--ink2)}
.lp-tarro{width:100%;height:auto;display:block;overflow:visible}
.lp-ola{transform:translateY(0);animation:lp-sube 1.2s cubic-bezier(.2,.9,.3,1) both}.lp-ola path{animation:lp-ola 3.2s linear infinite}.lp-ola .lp-ola2{animation-duration:4.6s;animation-direction:reverse}
@keyframes lp-ola{to{transform:translateX(100px)}}@keyframes lp-sube{from{transform:translateY(calc(100px - var(--y)))}}
.lp-burbujas circle{animation:lp-burb 3s ease-in infinite}.lp-burbujas circle:nth-child(2){animation-delay:1s}.lp-burbujas circle:nth-child(3){animation-delay:2s}
@keyframes lp-burb{0%{transform:translateY(0);opacity:0}20%{opacity:.8}100%{transform:translateY(-60px);opacity:0}}
.lp-destellos path{fill:#fff;stroke:var(--col);stroke-width:1;transform-box:fill-box;transform-origin:center;animation:lp-luz 2s ease-in-out infinite}.lp-destellos path:nth-child(2){animation-delay:.7s}.lp-destellos path:nth-child(3){animation-delay:1.3s}
.lp-pelusa circle{fill:#9a8fa8;opacity:.55;animation:lp-pel 2.6s ease-in-out infinite alternate}.lp-pelusa circle:nth-child(2){animation-delay:.8s}@keyframes lp-pel{to{transform:translateX(4px) rotate(30deg)}}
.lp-tela{fill:none;stroke:#b9aec6;stroke-width:1}
.lp-tarro.bajo .lp-emo{animation:lp-sacude 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes lp-sacude{0%,70%,100%{transform:none}75%{transform:rotate(-8deg)}85%{transform:rotate(8deg)}}
.lp-pct{font:800 13px Fredoka,system-ui;fill:#1e1528}
.lp-sos{background:#fff;border-radius:20px;padding:10px 12px;margin-bottom:10px;border:1.5px solid #f6d3e1;box-shadow:0 6px 18px #f0508c14}
.lp-sos>b{display:block;font-size:.88rem;margin-bottom:6px}.lp-sos button{display:flex;width:100%;align-items:center;gap:8px;background:#fff7fa;color:var(--ink);box-shadow:none;border:0;border-radius:14px;padding:8px 10px;margin-top:5px;font-weight:700;font-size:.88rem;text-align:left}
.lp-sos button span{font-size:1.2rem}.lp-sos button i{font-style:normal;font-weight:800}.lp-sos button em{margin-left:auto;font-style:normal;font-size:.74rem;background:#1e1528;color:#ffd36b;border-radius:999px;padding:3px 8px}
.lp-zona2{position:relative;display:flex;flex-direction:column;align-items:center;background:#fff;color:var(--ink);border-radius:22px;padding:10px 6px 9px;box-shadow:var(--sombra);border:1.5px solid #f3edf6;animation:lp-entra .5s calc(var(--k,0)*.06s) both;transition:transform .15s}
.lp-zona2:active{transform:scale(.95)}.lp-zona2 .lp-tarro{width:70px}.lp-zona2 b{font-size:.84rem;margin-top:4px}.lp-zona2 small{font-size:.64rem;font-weight:800;text-align:center;line-height:1.15}
.lp-zona2.bajo{border-color:#f6d3e1;animation:lp-entra .5s calc(var(--k,0)*.06s) both,lp-late 2.2s 1s ease-in-out infinite}@keyframes lp-late{50%{box-shadow:0 0 0 4px #f0508c22,var(--sombra)}}
.lp-zona2.nueva{border:2px dashed #e1d6ea;box-shadow:none;background:#fbf8fd;justify-content:center;animation:none}.lp-zona2.nueva span{font-size:1.8rem;color:#c9b9d8}
.lp-n{position:absolute;top:6px;right:8px;min-width:20px;height:20px;border-radius:10px;background:#f0508c;color:#fff;font:800 .7rem/20px Fredoka,system-ui;padding:0 5px}
@keyframes lp-entra{from{opacity:0;transform:translateY(12px) scale(.9)}}
.lp-aviso{display:flex;align-items:center;gap:10px;background:#fbf8fd;border-radius:18px;padding:10px 12px;margin-bottom:10px}.lp-aviso b{display:block;font-size:.84rem}.lp-aviso small{font-size:.72rem;color:var(--muted)}
.lp-sw{flex:none;width:48px;height:28px;border-radius:14px;background:#ddd3e6;box-shadow:none;border:0;padding:0;position:relative}.lp-sw i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s;box-shadow:0 2px 4px #0002}
.lp-sw.on{background:#22b07d}.lp-sw.on i{left:23px}
.lp-zdlg{display:flex;align-items:center;gap:12px;margin-bottom:4px}.lp-zhead{width:92px;flex:none}.lp-zhead-t h3{margin:0}.lp-zhead-t span{font-weight:800;font-size:.85rem}
.lp-zhead.lp-sube{animation:lp-pop .6s cubic-bezier(.2,1.6,.4,1)}@keyframes lp-pop{40%{transform:scale(1.15)}}
.lp-chispa{position:fixed;z-index:10;pointer-events:none;font-style:normal;transform:translate(-50%,-50%);animation:lp-chispa .85s cubic-bezier(.1,.7,.3,1) forwards}
@keyframes lp-chispa{to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.lp-ola path,.lp-burbujas circle,.lp-destellos path,.lp-pelusa circle,.lp-cielo i,.lp-zona2.bajo,.lp-tarro.bajo .lp-emo{animation:none!important}}
`; document.head.appendChild(st);
})();
