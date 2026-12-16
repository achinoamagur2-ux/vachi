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

V.limpieza = () => {
  asegurar();
  const zs = S.zonas, total = zs.length ? zs.reduce((s,z)=>s+brillo(z.id),0)/zs.length : 1, pend = (S.micro||[]).filter(toca).length;
  return `
  <div class="lp-hero"><div class="lp-casa">${anillo(total,"🏠")}${total>.7?`<span class="lp-chis a">✨</span><span class="lp-chis b">✨</span>`:""}</div>
    <div><small>Brillo de la casa</small><b>${Math.round(total*100)}%</b><span>${pend?`${pend} cositas tocan ya`:"¡Todo al día! 🌟"}</span></div></div>
  <button class="es-cta" onclick="focoLimpieza(null,10)">⚡ Limpieza exprés · 10 minutos</button>
  <div class="lp-zonas">${zs.map(z=>{ const b = brillo(z.id), n = microDe(z.id).filter(toca).length;
    return `<button class="lp-zona" onclick="verZona('${z.id}')">${anillo(b, z.emoji)}<b>${esc(z.nombre)}</b><small style="color:${color(b)}">${Math.round(b*100)}% · ${n?`${n} pendiente${n>1?"s":""}`:"al día"}</small></button>`; }).join("")}
    <button class="lp-zona nueva" onclick="nuevaZona()"><span>＋</span><b>Nueva zona</b></button></div>
  <div class="muted" style="text-align:center;font-size:.78rem;margin:2px 0 16px">El brillo baja solo con los días. No hace falta hacerlo todo: con 5 minutos ya cuenta 💛</div>`;
};

window.verZona = id => {
  const z = S.zonas.find(x=>x.id===id); if(!z) return; const ms = microDe(id).sort((a,b)=>(toca(b)-toca(a))||(desde(b)/b.cada-desde(a)/a.cada));
  abrir(`<div class="row"><h3 class="grow" style="margin:0">${z.emoji} ${esc(z.nombre)}</h3><span class="pill">${Math.round(brillo(id)*100)}% ✨</span></div>
    <div class="lp-focos"><span>⏱ Modo foco</span>${[5,10,15,25].map(m=>`<button class="small" onclick="focoLimpieza('${id}',${m})">${m} min</button>`).join("")}</div>
    <div class="lp-ms">${ms.map(m=>{ const d = desde(m); return `<div class="lp-m${toca(m)?" toca":""}"><button class="check" onclick="hechaMicro('${m.id}','${id}')"></button><div class="grow"><b>${esc(m.t)}</b><small>${m.ultima?`Hace ${d===0?"nada (hoy)":d+" día"+(d!==1?"s":"")}${m.por?" · "+esc(m.por):""}`:"Sin hacer todavía"} · cada ${m.cada} d</small></div><button class="small ghost" onclick="borrarMicro('${m.id}','${id}')">✕</button></div>`; }).join("")}</div>
    <div class="row" style="gap:6px;margin-top:10px"><input id="lpN" placeholder="Nueva tarea pequeñita" style="flex:1"><select id="lpC" style="width:auto">${[[1,"Diaria"],[2,"Cada 2 d"],[3,"Cada 3 d"],[7,"Semanal"],[14,"Cada 2 sem"],[30,"Mensual"]].map(([v,t])=>`<option value="${v}"${v===7?" selected":""}>${t}</option>`).join("")}</select><button onclick="nuevaMicro('${id}')">＋</button></div>
    <div class="row" style="margin-top:12px"><button class="ghost small" onclick="borrarZona('${id}')">Borrar zona</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};
window.hechaMicro = (mid, zid) => { const m = S.micro.find(x=>x.id===mid); if(!m) return; const ya = m.ultima===hoy(); m.ultima = hoy(); m.por = yoA();
  if(!ya) darPuntos(yoA(), 1, `${m.t} ✨`, "limpieza"); guardar(); if(zid) verZona(zid); };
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
window.FOhecho = () => { const m = F.lista[F.i]; if(m){ const real = S.micro.find(x=>x.id===m.id); if(real && real.ultima!==hoy()){ real.ultima = hoy(); real.por = yoA(); darPuntos(yoA(), 1, `${real.t} ✨`, "limpieza"); } F.hechas.push(m.id); }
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
.lp-m{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3edf6}.lp-m b{display:block;font-size:.9rem}.lp-m small{font-size:.72rem;color:var(--muted)}.lp-m.toca b::after{content:" · toca";color:#f0508c;font-size:.72rem}
dialog.lp-dlg{background:radial-gradient(120% 100% at 50% 0,#3b2a55,#1e1528);color:#fff;border:0}
.lp-foco{text-align:center}.lp-ft{font-size:.8rem;opacity:.8;font-weight:700}
.lp-reloj{position:relative;width:190px;margin:12px auto}.lp-reloj svg{width:100%;display:block}.lp-reloj b{position:absolute;inset:0;display:grid;place-items:center;font:700 2.6rem Fredoka,system-ui}
#lpArc{transition:stroke-dashoffset .5s linear}
.lp-ahora small{display:block;font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:#ffd36b}.lp-ahora b{display:block;font:600 1.7rem/1.15 Fredoka,system-ui;margin:4px 0}.lp-ahora span{font-size:.8rem;opacity:.7}
.lp-btns{display:flex;gap:8px;justify-content:center;margin-top:12px}.lp-btns button{padding:14px 22px;font-size:1.05rem}.lp-btns .sec{background:#ffffff1a;color:#fff}
.lp-pts{display:flex;gap:5px;justify-content:center;margin-top:14px}.lp-pts i{width:8px;height:8px;border-radius:50%;background:#ffffff33}.lp-pts i.ok{background:#22b07d}.lp-pts i.skip{background:#ffffff66}.lp-pts i.now{background:#ffd36b;transform:scale(1.3)}
.lp-foco .ghost{color:#fff}
`; document.head.appendChild(st);
})();
