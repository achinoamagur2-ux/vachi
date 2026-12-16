/* =====================================================================
   Vachi · Recordatorios
   Plantas, médico, facturas, pastillas… Cada uno se repite a su ritmo,
   y el servidor de avisos (push-worker.js) manda la notificación a las
   9:00 del día que toca a quien corresponda. "Hecho" calcula la
   siguiente fecha sola.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), recordatorios: [] });
})();
(function(){
const REP = [["una","Una vez"],["dia","Cada día"],["n","Cada X días"],["semana","Cada semana"],["2sem","Cada 2 semanas"],["mes","Cada mes"],["3mes","Cada 3 meses"],["6mes","Cada 6 meses"],["anio","Cada año"]];
const PRESETS = [["🪴","Regar las plantas","n",3],["💊","Tomar la pastilla","dia"],["🩺","Cita médica","una"],["🦷","Dentista","6mes"],["💡","Pagar la luz","mes"],["🏠","Pagar el alquiler","mes"],["📶","Factura de internet","mes"],["🚗","Seguro del coche","anio"],["🛏️","Cambiar sábanas","semana"],["🧴","Comprar lentillas","3mes"],["🐾","Vacuna de la mascota","anio"],["✂️","Peluquería","2sem"]];
const EMOS = ["⏰","🪴","💊","🩺","🦷","💡","🏠","📶","🚗","🛏️","🧴","🐾","✂️","💳","📄","🎂","🗑️","🧾","💧","🏋️"];
const yoA = () => { try{ return yo }catch(e){ return "" } };
const SERVIDOR = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
const HOGAR = (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi";
const sumar = (f, r, n) => { const d = new Date(f+"T12:00");
  const meses = {mes:1,"3mes":3,"6mes":6,anio:12}[r];
  if(meses){ const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+meses); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth()+1, 0).getDate())); }
  else d.setDate(d.getDate() + ({dia:1,semana:7,"2sem":14,n:Math.max(1,n||1)}[r]||1));
  return fechaLocal(d); };
const ritmo = r => r.rep==="n" ? `Cada ${r.n} días` : (REP.find(x=>x[0]===r.rep)||[,""])[1];
const paraMi = r => r.para==="Ambas" || r.para===yoA();
const cuando = f => { const k = diasHasta(f); return k<0 ? `Atrasado ${-k} día${k<-1?"s":""}` : k===0 ? "Hoy" : k===1 ? "Mañana" : `En ${k} días · ${new Date(f+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric",month:"short"})}`; };

V.recordatorios = () => {
  const rs = (S.recordatorios||[]).filter(r=>!r.terminado).sort((a,b)=>a.proxima.localeCompare(b.proxima));
  const ya = rs.filter(r=>diasHasta(r.proxima)<=0), semana = rs.filter(r=>{const k=diasHasta(r.proxima);return k>0&&k<=7}), luego = rs.filter(r=>diasHasta(r.proxima)>7);
  const fila = r => { const k = diasHasta(r.proxima); return `<div class="rc-it${k<0?" tarde":k===0?" hoy":""}"><span class="e">${esc(r.emoji)}</span><div class="grow" onclick="formRecordatorio('${r.id}')"><b>${esc(r.titulo)}</b><small>${cuando(r.proxima)} · ${ritmo(r)} · ${r.para==="Ambas"?"Las dos":esc(r.para)}</small></div>
    ${k<=0?`<button class="small" onclick="hechoRec('${r.id}')">✓</button><button class="small ghost" onclick="posponerRec('${r.id}')" title="Mañana">⏭</button>`:`<button class="small ghost" onclick="hechoRec('${r.id}')">✓</button>`}</div>`; };
  const sec = (t, l) => l.length ? `<div class="card"><h2>${t}</h2>${l.map(fila).join("")}</div>` : "";
  return `
  <div class="rc-hero"><div><small>Recordatorios</small><b>${ya.length?`${ya.length} para hoy`:"Nada para hoy ✨"}</b><span>${SERVIDOR?"Os aviso a las 9:00 del día que toque 🔔":"Las notificaciones se activan al publicar con el servidor de avisos"}</span></div><button onclick="formRecordatorio()">＋</button></div>
  ${rs.length ? sec("🔔 Hoy y atrasados", ya) + sec("📆 Esta semana", semana) + sec("🗓️ Más adelante", luego)
    : `<div class="card" style="text-align:center"><div style="font-size:2.6rem">⏰</div><h2>Que no se os pase nada</h2><p class="muted">Elige uno para empezar:</p><div class="fe-pres">${PRESETS.map((p,i)=>`<button class="chip" onclick="formRecordatorio(null,${i})">${p[0]} ${p[1]}</button>`).join("")}</div></div>`}`;
};

window.formRecordatorio = (id, pi) => {
  const p = pi!=null ? PRESETS[pi] : null;
  const r = id ? S.recordatorios.find(x=>x.id===id) : { titulo: p?p[1]:"", emoji: p?p[0]:"⏰", rep: p?p[2]:"mes", n: p&&p[3]||3, para: "Ambas", proxima: hoy() };
  abrir(`<h3 style="margin-top:0">${id?"Editar":"Nuevo"} recordatorio</h3>
    ${id?"":`<div class="fe-pres" style="justify-content:flex-start">${PRESETS.slice(0,8).map((q,i)=>`<button type="button" class="chip" onclick="formRecordatorio(null,${i})">${q[0]} ${q[1]}</button>`).join("")}</div>`}
    <label>¿Qué?</label><input id="rcT" value="${esc(r.titulo)}" placeholder="Regar las plantas">
    <label>Emoji</label><div class="tb-emos rc-emos">${EMOS.map(e=>`<button type="button" class="${e===r.emoji?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e}</button>`).join("")}</div>
    <label>Próxima vez</label><input id="rcF" type="date" value="${esc(r.proxima)}">
    <label>Se repite</label><div class="row" style="gap:6px"><select id="rcR" onchange="$('#rcN').style.display=this.value==='n'?'':'none'" style="flex:1">${REP.map(([k,t])=>`<option value="${k}"${r.rep===k?" selected":""}>${t}</option>`).join("")}</select><input id="rcN" type="number" min="1" value="${r.n||3}" style="width:80px;${r.rep==="n"?"":"display:none"}"></div>
    <label>¿A quién aviso?</label><div class="row" style="gap:6px">${["Ambas","Vale","Achi"].map(q=>`<button type="button" class="chip hu-q${r.para===q?" on":""}" data-p="${q}" onclick="this.parentNode.querySelectorAll('.hu-q').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${q==="Ambas"?"A las dos":q}</button>`).join("")}</div>
    <div class="row" style="margin-top:14px;gap:8px">${id?`<button class="sec" onclick="borrar('recordatorios','${id}');cerrar()">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarRec('${id||""}')">Guardar</button></div>`);
};
window.guardarRec = id => {
  const titulo = $("#rcT").value.trim(), proxima = $("#rcF").value; if(!titulo || !proxima){ toast("Falta el nombre o la fecha 🙂"); return; }
  const e = document.querySelector(".rc-emos .on"), q = document.querySelector(".hu-q.on");
  const datos = { titulo, proxima, emoji: e ? e.textContent : "⏰", rep: $("#rcR").value, n: Math.max(1, +$("#rcN").value||1), para: q ? q.dataset.p : "Ambas" };
  S.recordatorios = S.recordatorios || [];
  if(id) Object.assign(S.recordatorios.find(x=>x.id===id), datos); else S.recordatorios.push({id:uid(), ...datos, de:yoA()});
  cerrar(); guardar(); toast("⏰ Apuntado");
};
window.hechoRec = id => { const r = S.recordatorios.find(x=>x.id===id); if(!r) return;
  r.ultimo = hoy(); r.por = yoA(); r.hechos = (r.hechos||0)+1;
  if(r.rep==="una") r.terminado = 1; else { let f = sumar(r.proxima, r.rep, r.n); while(f <= hoy()) f = sumar(f, r.rep, r.n); r.proxima = f; }
  darPuntos(yoA(), 2, `${r.titulo} ✓`, "recordatorio"); guardar();
  toast(r.terminado ? "✓ Hecho" : `✓ Hecho · la próxima: ${cuando(r.proxima).toLowerCase()}`); };
window.posponerRec = id => { const r = S.recordatorios.find(x=>x.id===id); const d = new Date(hoy()+"T12:00"); d.setDate(d.getDate()+1); r.proxima = fechaLocal(d); guardar(); toast("⏭ Para mañana"); };

/* ---------- Sincronizar con el servidor de avisos ---------- */
let ultimo = localStorage.getItem("vachi-rec-sync") || "", enviando = false;
async function sync(){
  if(!SERVIDOR || enviando || typeof S==="undefined") return;
  const lista = (S.recordatorios||[]).filter(r=>!r.terminado).map(r=>({id:r.id, titulo:r.titulo, emoji:r.emoji, para:r.para, proxima:r.proxima}));
  const firma = JSON.stringify(lista); if(firma===ultimo) return;
  enviando = true;
  try{ const r = await fetch(SERVIDOR+"/recordatorios", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({hogar:HOGAR, lista, tz: Intl.DateTimeFormat().resolvedOptions().timeZone})});
    if(r.ok){ ultimo = firma; localStorage.setItem("vachi-rec-sync", firma); } }catch(e){}
  enviando = false;
}
window.syncRecordatorios = sync;

(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const ys = (S.recordatorios||[]).filter(r=>!r.terminado && paraMi(r) && diasHasta(r.proxima)<=0);
    if(ys.length) a.unshift([ys[0].emoji, ys.length===1 ? `Hoy toca: ${ys[0].titulo}` : `${ys.length} recordatorios para hoy: ${ys.map(r=>r.titulo).slice(0,2).join(", ")}${ys.length>2?"…":""}`, "ir('recordatorios')"]); }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => { const n = (S.recordatorios||[]).filter(r=>!r.terminado&&diasHasta(r.proxima)<=0).length;
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('recordatorios')"><span>⏰</span><b>Recordatorios</b><small>${n?`${n} para hoy`:`${(S.recordatorios||[]).filter(r=>!r.terminado).length} activos`}</small></button>`); };
  setTimeout(sync, 2500); setInterval(sync, 20000);
  try{ if(vista==="recordatorios") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.rc-hero{display:flex;align-items:center;gap:12px;background:radial-gradient(130% 140% at 0 0,#ffb347,#ff7a8a 55%,#f0508c);color:#fff;border-radius:24px;padding:16px;margin-bottom:12px;box-shadow:0 12px 26px #ff7a8a44}
.rc-hero>div{flex:1}.rc-hero small{font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;opacity:.9}.rc-hero b{display:block;font:600 1.5rem/1.15 Fredoka,system-ui}.rc-hero span{font-size:.78rem;opacity:.92}
.rc-hero button{background:#fff;color:#f0508c;box-shadow:none;font-size:1.4rem;width:48px;height:48px;border-radius:16px;padding:0}
.rc-it{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f3edf6}.rc-it:last-child{border:0}
.rc-it .e{font-size:1.4rem;width:42px;height:42px;display:grid;place-items:center;background:#fbf8fd;border-radius:14px;flex:0 0 42px}
.rc-it b{display:block}.rc-it small{font-size:.74rem;color:var(--muted)}.rc-it .grow{cursor:pointer}
.rc-it.hoy .e{background:#fff3df}.rc-it.tarde .e{background:#ffe5ec}.rc-it.tarde small{color:#e5484d;font-weight:700}
`; document.head.appendChild(st);
})();
