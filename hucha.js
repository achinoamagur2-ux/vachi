/* =====================================================================
   Vachi · Hucha compartida
   Botes de ahorro con objetivo (viaje, sofá, aniversario…). Cada aporte
   cae como una moneda en el tarro de cristal y el nivel sube.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), huchas: [], aportes: [] });
})();
(function(){
const EMOS = ["✈️","🏖️","🛋️","💍","🎁","🏡","🚗","🎓","🐶","🎄","🎢","💻","🍽️","💐","🏔️","🧳"];
const COLOR = { Vale:"#7c5cff", Achi:"#f0508c" };
const eur = n => MONEDA(n) + " €";
const total = h => (S.aportes||[]).filter(a=>a.hucha===h.id).reduce((s,a)=>s+a.monto,0);
const de = (h,p) => (S.aportes||[]).filter(a=>a.hucha===h.id&&a.quien===p).reduce((s,a)=>s+a.monto,0);
let abierta = null; const ultimo = {};

/* Tarro de cristal con monedas, llenado según % */
function tarro(h, pct, id){
  const H = 150, nivel = Math.max(0, Math.min(1, pct)), y = 196 - nivel*H;
  const monedas = []; let k = 0;
  for(let fila=0; fila<18; fila++) for(let c=0; c<7; c++){ const cx = 34 + c*26 + (fila%2?13:0), cy = 58 + fila*11; monedas.push(`<ellipse cx="${cx}" cy="${cy}" rx="11" ry="5" fill="${(k++)%3?"#ffcf4a":"#ffdd7a"}" stroke="#d99a16" stroke-width="1.3"/>`); }
  const yPrev = 196 - Math.max(0, Math.min(1, ultimo[h.id]!=null ? ultimo[h.id] : nivel))*H; ultimo[h.id] = nivel;
  setTimeout(()=>{ const g = document.querySelector(`#${id} .hu-nivel`); if(g) g.style.transform = `translateY(${y-46}px)`; }, 40);
  return `<svg viewBox="0 0 220 230" class="hu-tarro" id="${id||""}">
    <defs><clipPath id="huc-${h.id}"><path d="M48 58 Q40 64 40 78 V190 Q40 206 58 206 H162 Q180 206 180 190 V78 Q180 64 172 58 Z"/></clipPath>
      <linearGradient id="hug" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs>
    <ellipse cx="110" cy="214" rx="78" ry="8" fill="#1e15281a"/>
    <path d="M48 58 Q40 64 40 78 V190 Q40 206 58 206 H162 Q180 206 180 190 V78 Q180 64 172 58 Z" fill="#eef7ff" stroke="#1e1528" stroke-width="3.5"/>
    <g clip-path="url(#huc-${h.id})"><g class="hu-nivel" style="transform:translateY(${yPrev-46}px)"><rect x="30" y="46" width="160" height="200" fill="#ffe08a"/>
      ${monedas.join("")}<path d="M30 50 q20 -8 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#d99a16" stroke-width="1.4" opacity=".5"/></g></g>
    <rect x="40" y="58" width="140" height="148" rx="18" fill="url(#hug)" pointer-events="none"/>
    <rect x="52" y="34" width="116" height="26" rx="8" fill="${h.color||"#f0508c"}" stroke="#1e1528" stroke-width="3.5"/>
    <rect x="92" y="40" width="36" height="6" rx="3" fill="#1e1528"/>
    <text x="110" y="${Math.min(150, Math.max(110, y+30))}" text-anchor="middle" class="hu-pct">${Math.round(pct*100)}%</text>
    <text x="110" y="132" text-anchor="middle" font-size="30" opacity="${pct<.3?1:0}">${h.emoji}</text>
  </svg>`;
}

/* ---------- Vista ---------- */
V.hucha = () => {
  const hs = (S.huchas||[]);
  if(!hs.length) return `<div class="card hu-vacia" style="text-align:center"><div style="font-size:3rem">🐷</div><h2>Vuestra primera hucha</h2><p class="muted">Un bote para ahorrar juntas para algo bonito: un viaje, el sofá nuevo, el aniversario…</p><button onclick="editarHucha()">➕ Crear hucha</button></div>`;
  const h = hs.find(x=>x.id===abierta) || hs[0]; abierta = h.id;
  const t = total(h), pct = h.objetivo ? t/h.objetivo : 0, falta = Math.max(0, h.objetivo - t);
  const ap = (S.aportes||[]).filter(a=>a.hucha===h.id).sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||"")).slice(0,8);
  const dV = de(h,"Vale"), dA = de(h,"Achi"), sum = Math.max(1, dV+dA);
  const semanas = h.limite ? Math.max(1, Math.ceil(diasHasta(h.limite)/7)) : 0;
  return `
  ${hs.length>1?`<div class="hu-tabs">${hs.map(x=>`<button class="${x.id===h.id?"on":""}" onclick="HUabrir('${x.id}')">${x.emoji} ${esc(x.nombre)}</button>`).join("")}<button onclick="editarHucha()">＋</button></div>`:""}
  <div class="card hu-main">
    <div class="row"><h2 class="grow" style="margin:0">${h.emoji} ${esc(h.nombre)}</h2><button class="small ghost" onclick="editarHucha('${h.id}')">✏️</button></div>
    <div class="hu-escena"><div class="hu-moneda" id="huMoneda">🪙</div>${tarro(h, pct, "huTarro")}</div>
    <div class="hu-cifra"><b>${eur(t)}</b><span>de ${eur(h.objetivo)}</span></div>
    <div class="hu-barra"><i style="width:${Math.min(100,pct*100)}%"></i>${[25,50,75].map(m=>`<em style="left:${m}%" class="${pct*100>=m?"ok":""}"></em>`).join("")}</div>
    <div class="hu-info">${pct>=1?"🎉 ¡Objetivo conseguido! A disfrutarlo":`Faltan <b>${eur(falta)}</b>${semanas?` · unos ${eur(Math.ceil(falta/semanas))} por semana hasta el ${new Date(h.limite+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})}`:""}`}</div>
    <div class="hu-quien"><div class="hu-split"><i style="width:${dV/sum*100}%;background:${COLOR.Vale}"></i><i style="width:${dA/sum*100}%;background:${COLOR.Achi}"></i></div>
      <div class="row" style="justify-content:space-between;font-size:.8rem"><span><b style="color:${COLOR.Vale}">Vale</b> ${eur(dV)}</span><span><b style="color:${COLOR.Achi}">Achi</b> ${eur(dA)}</span></div></div>
    <div class="hu-acc"><button onclick="aportar('${h.id}')">🪙 Aportar</button><button class="sec" onclick="aportar('${h.id}',true)">Sacar</button></div>
  </div>
  ${ap.length?`<div class="card"><h2>Últimos movimientos</h2>${ap.map(a=>`<div class="item"><span style="font-size:1.3rem">${a.monto>=0?"🪙":"💸"}</span><div class="grow"><b>${a.monto>=0?"+":""}${eur(a.monto)}</b><div class="muted">${esc(a.quien)} · ${new Date(a.fecha+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})}${a.nota?" · "+esc(a.nota):""}</div></div><button class="small ghost" onclick="borrarAporte('${a.id}')">✕</button></div>`).join("")}</div>`:""}
  ${hs.length===1?`<div style="text-align:center;margin-bottom:14px"><button class="sec small" onclick="editarHucha()">➕ Otra hucha</button></div>`:""}`;
};
window.HUabrir = id => { abierta = id; pintar(); };

/* ---------- Crear / editar ---------- */
window.editarHucha = id => {
  const h = (S.huchas||[]).find(x=>x.id===id) || {nombre:"", emoji:"✈️", objetivo:500, limite:"", color:"#f0508c"};
  abrir(`<h3 style="margin-top:0">${id?"Editar":"Nueva"} hucha</h3>
    <label>¿Para qué ahorramos?</label><input id="huN" value="${esc(h.nombre)}" placeholder="Viaje a Chile 🇨🇱">
    <label>Emoji</label><div class="tb-emos hu-emos">${EMOS.map(e=>`<button type="button" class="${e===h.emoji?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e}</button>`).join("")}</div>
    <label>Objetivo (€)</label><div class="row" style="gap:6px;flex-wrap:wrap">${[200,500,1000,2000].map(v=>`<button type="button" class="sec small" onclick="$('#huO').value=${v}">${v}</button>`).join("")}<input id="huO" type="number" min="1" value="${h.objetivo}" style="width:100px"></div>
    <label>Para cuándo (opcional)</label><input id="huL" type="date" value="${esc(h.limite||"")}">
    <label>Color de la tapa</label><div class="row" style="gap:8px">${["#f0508c","#7c5cff","#22b07d","#ff9f43","#4fa3ff"].map(c=>`<button type="button" class="hu-col${c===h.color?" on":""}" style="background:${c}" data-c="${c}" onclick="this.parentNode.querySelectorAll('.hu-col').forEach(b=>b.classList.remove('on'));this.classList.add('on')"></button>`).join("")}</div>
    <div class="row" style="margin-top:14px;gap:8px">${id?`<button class="sec" onclick="borrarHucha('${id}')">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarHucha('${id||""}')">Guardar</button></div>`);
};
window.guardarHucha = id => {
  const nombre = $("#huN").value.trim(); if(!nombre){ toast("Ponle un nombre 🙂"); return; }
  const e = document.querySelector(".hu-emos .on"), c = document.querySelector(".hu-col.on");
  const datos = { nombre, emoji: e ? e.textContent : "🐷", objetivo: Math.max(1, +$("#huO").value || 1), limite: $("#huL").value, color: c ? c.dataset.c : "#f0508c" };
  S.huchas = S.huchas || [];
  if(id) Object.assign(S.huchas.find(x=>x.id===id), datos); else { const n = {id:uid(), ...datos, creada:hoy()}; S.huchas.push(n); abierta = n.id; }
  cerrar(); guardar(); toast(id ? "Hucha guardada ✨" : "🐷 ¡Hucha nueva! A llenarla");
};
window.borrarHucha = id => { if(!confirmarBorrado()) return; S.huchas = S.huchas.filter(x=>x.id!==id); S.aportes = (S.aportes||[]).filter(a=>a.hucha!==id); abierta = null; cerrar(); guardar(); };
let pideBorrar = 0; function confirmarBorrado(){ if(Date.now()-pideBorrar < 3000) return true; pideBorrar = Date.now(); toast("Toca otra vez 🗑️ para borrarla"); return false; }
window.borrarAporte = id => { S.aportes = S.aportes.filter(a=>a.id!==id); guardar(); };

/* ---------- Aportar ---------- */
window.aportar = (id, sacar) => {
  if(!yo){ elegirPersona(); return; }
  abrir(`<h3 style="margin-top:0">${sacar?"💸 Sacar de la hucha":"🪙 Aportar a la hucha"}</h3>
    <div class="hu-presets">${[5,10,20,50,100].map(v=>`<button type="button" class="sec" onclick="$('#huM').value=${v}">${v} €</button>`).join("")}</div>
    <input id="huM" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Otra cantidad" style="margin-top:8px">
    <label>¿Quién?</label><div class="row" style="gap:8px">${PERSONAS.map(p=>`<button type="button" class="chip hu-q${p===yo?" on":""}" data-p="${p}" onclick="this.parentNode.querySelectorAll('.hu-q').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${p}</button>`).join("")}</div>
    <label>Nota (opcional)</label><input id="huNota" placeholder="${sacar?"Para las entradas":"Lo que sobró del súper"}">
    <div class="row" style="margin-top:14px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="HUguardar('${id}',${!!sacar})">${sacar?"Sacar":"¡A la hucha!"}</button></div>`);
};
window.HUguardar = (id, sacar) => {
  const m = Math.round((+$("#huM").value||0)*100)/100; if(m<=0){ toast("Pon una cantidad 🙂"); return; }
  const h = S.huchas.find(x=>x.id===id), antes = total(h)/h.objetivo, q = (document.querySelector(".hu-q.on")||{}).dataset?.p || yo;
  S.aportes = S.aportes || [];
  S.aportes.push({id:uid(), hucha:id, quien:q, monto: sacar ? -m : m, fecha:hoy(), nota:$("#huNota").value.trim()});
  cerrar();
  if(!sacar){
    const ds = (S.aportes||[]).filter(a=>a.hucha===id&&a.quien===q&&a.fecha===hoy()&&a.monto>0).length;
    if(ds===1) darPuntos(q, 3, `Ahorró para ${h.nombre} 🪙`, "hucha");
  }
  guardar();
  const despues = total(h)/h.objetivo;
  if(!sacar){ const mo = $("#huMoneda"); if(mo){ mo.classList.remove("cae"); void mo.offsetWidth; mo.classList.add("cae"); } }
  const hito = [1,.75,.5,.25].find(x=>antes<x&&despues>=x);
  if(hito===1){ setTimeout(()=>{ toast(`🎉 ¡Objetivo conseguido!<br><small>${esc(h.nombre)} — lo habéis logrado juntas</small>`,4000); typeof confeti==="function"&&confeti(); setTimeout(()=>typeof confeti==="function"&&confeti(),600); },700); }
  else if(hito) setTimeout(()=>{ toast(`✨ ¡Ya vais por el ${hito*100}%!`); typeof confeti==="function"&&confeti(); },700);
  else toast(sacar ? `💸 ${eur(m)} fuera` : `🪙 +${eur(m)} a ${esc(h.nombre)}`);
};

/* ---------- Integración ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => { const h = (S.huchas||[])[0]; return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('hucha')"><span>🐷</span><b>Hucha</b><small>${h?`${esc(h.nombre)} · ${Math.round(total(h)/h.objetivo*100)}%`:"Ahorrar juntas"}</small></button>`); };
  try{ if(vista==="hucha") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.hu-tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;padding-bottom:2px}.hu-tabs button{flex:0 0 auto;white-space:nowrap;background:#fff;color:var(--ink);box-shadow:none;border:1.5px solid #ece4f2;border-radius:999px;padding:6px 12px;font-size:.82rem}.hu-tabs button.on{background:#1e1528;color:#fff;border-color:#1e1528}
.hu-main{text-align:center}
.hu-escena{position:relative;width:220px;margin:6px auto 0}
.hu-tarro{width:220px;height:auto;display:block}
.hu-nivel{transition:transform 1.2s cubic-bezier(.3,1.3,.5,1)}
.hu-pct{font:700 26px Fredoka,system-ui;fill:#1e1528}
.hu-moneda{position:absolute;left:50%;top:-10px;font-size:2rem;transform:translateX(-50%);opacity:0;pointer-events:none}
.hu-moneda.cae{animation:hu-cae 1s cubic-bezier(.5,0,.8,.5) forwards}
@keyframes hu-cae{0%{opacity:1;transform:translate(-50%,-40px) rotate(0)}60%{opacity:1;transform:translate(-50%,40px) rotateY(540deg)}100%{opacity:0;transform:translate(-50%,120px) rotateY(720deg) scale(.6)}}
.hu-cifra b{font-family:Fredoka,system-ui;font-size:2rem;display:block;line-height:1.1}.hu-cifra span{color:var(--muted);font-size:.86rem}
.hu-barra{position:relative;height:12px;border-radius:999px;background:#f1ebf6;margin:12px 0 8px;overflow:hidden}
.hu-barra i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ffcf4a,#ff9f43,#f0508c);border-radius:999px;transition:width 1s}
.hu-barra em{position:absolute;top:2px;bottom:2px;width:2px;background:#fff;opacity:.8}
.hu-info{font-size:.88rem;color:var(--ink2);margin-bottom:12px}
.hu-quien{background:#fbf8fd;border-radius:16px;padding:10px 12px;margin-bottom:12px}
.hu-split{display:flex;height:8px;border-radius:999px;overflow:hidden;background:#eee6f3;margin-bottom:6px}.hu-split i{display:block;height:100%;transition:width .8s}
.hu-acc{display:flex;gap:8px}.hu-acc button:first-child{flex:2}.hu-acc button:last-child{flex:1}
.hu-presets{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.hu-presets button{padding:10px 0;font-weight:800}
.hu-q{background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none;padding:8px 16px;border-radius:999px}.hu-q.on{background:#1e1528;color:#fff}
.hu-col{width:34px;height:34px;border-radius:50%;padding:0;box-shadow:none;border:3px solid #fff;outline:2px solid transparent}.hu-col.on{outline-color:#1e1528}
`; document.head.appendChild(st);
})();
