/* =====================================================================
   Vachi · Nuestras fechas
   Contadores de "días desde…" (juntas, vivir juntas…), aniversarios y
   cumpleaños que se repiten cada año, y cuentas atrás. Hitos redondos
   (100, 500, 1.000 días…) y avisos suaves cuando se acerca algo.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), fechas: [] });
})();
(function(){
const PRESETS = [["💞","Juntas desde","desde"],["💋","Nuestra primera cita","desde"],["🏡","Vivimos juntas desde","desde"],["💍","Nuestro aniversario","anual"],["🎂","Cumple de Vale","anual"],["🎂","Cumple de Achi","anual"],["✈️","Próximo viaje","una"],["🎉","Algo especial","una"]];
const TIPOS = [["desde","⏳ Días desde"],["anual","🔁 Cada año"],["una","📅 Cuenta atrás"]];
const EMOS = ["💞","💋","🏡","💍","🎂","✈️","🎉","🐶","🌹","🎓","💼","🌍","🍾","🌸","⭐","🫶"];
const dias = f => -diasHasta(f);   // días transcurridos (positivo si ya pasó)
const fmt = n => n.toLocaleString("es");
const larga = f => new Date(f+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"});

/* Próxima vez que cae una fecha anual */
function proxAnual(f){
  const [y,m,d] = f.split("-").map(Number), h = new Date(hoy()+"T12:00");
  let a = h.getFullYear(), c = new Date(a, m-1, d, 12); if(fechaLocal(c) < hoy()) c = new Date(++a, m-1, d, 12);
  return { fecha: fechaLocal(c), anios: a - y };
}
function desglose(f){
  const a = new Date(f+"T12:00"), b = new Date(hoy()+"T12:00");
  let y = b.getFullYear()-a.getFullYear(), m = b.getMonth()-a.getMonth(), d = b.getDate()-a.getDate();
  if(d<0){ m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); } if(m<0){ y--; m += 12; }
  const p = []; if(y) p.push(`${y} año${y>1?"s":""}`); if(m) p.push(`${m} mes${m>1?"es":""}`); if(d||!p.length) p.push(`${d} día${d!==1?"s":""}`);
  return p.length>1 ? p.slice(0,-1).join(", ")+" y "+p.at(-1) : p[0];
}
const HITOS = [100,200,300,365,500,730,1000,1095,1500,1826,2000,2500,3000,3650,4000,5000,7000,10000];
function proxHito(f){ const n = dias(f), h = HITOS.find(x=>x>n) || (Math.floor(n/1000)+1)*1000; const d = new Date(f+"T12:00"); d.setDate(d.getDate()+h); return { n:h, fecha: fechaLocal(d), falta: h-n }; }

/* Lista de próximos eventos (todo junto, ordenado) */
function proximos(){
  const out = [];
  (S.fechas||[]).forEach(f=>{
    if(f.tipo==="una"){ const k = diasHasta(f.fecha); if(k>=0) out.push({f, en:k, fecha:f.fecha, txt:f.titulo}); }
    else { const p = proxAnual(f.fecha); if(p.anios>0 || f.tipo==="anual") out.push({f, en:diasHasta(p.fecha), fecha:p.fecha, txt: f.tipo==="anual" && /cumple/i.test(f.titulo) ? `${f.titulo} (${p.anios})` : `${p.anios} año${p.anios!==1?"s":""}: ${f.titulo}`});
      if(f.tipo==="desde"){ const h = proxHito(f.fecha); if(h.falta<=400 && h.n%365!==0) out.push({f, en:h.falta, fecha:h.fecha, txt:`${fmt(h.n)} días: ${f.titulo}`, hito:true}); } }
  });
  return out.sort((a,b)=>a.en-b.en);
}

V.fechas = () => {
  const fs = S.fechas||[], prin = fs.find(f=>f.tipo==="desde"), prox = proximos();
  if(!fs.length) return `<div class="card fe-vacia"><div style="font-size:3rem">⏳</div><h2>¿Desde cuándo sois vosotras?</h2><p class="muted">Guardad vuestras fechas importantes y la app contará los días, os avisará de los aniversarios y celebrará los números redondos.</p>
    <div class="fe-pres">${PRESETS.map((p,i)=>`<button class="chip" onclick="formFecha(null,${i})">${p[0]} ${p[1]}</button>`).join("")}</div></div>`;
  return `
  ${prin?(()=>{ const n = dias(prin.fecha), h = proxHito(prin.fecha); return `<div class="fe-hero"><small>${esc(prin.emoji)} ${esc(prin.titulo)}</small>
    <div class="fe-num">${String(n).split("").map((c,i)=>`<span style="animation-delay:${i*.08}s">${c}</span>`).join("")}</div><div class="fe-dias">días</div>
    <div class="fe-des">${desglose(prin.fecha)} · ≈ ${fmt(n*24)} horas</div>
    <div class="fe-hito">🎯 El ${new Date(h.fecha+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long"})} cumplís <b>${fmt(h.n)} días</b> (faltan ${h.falta})</div></div>`; })():""}
  ${prox.length?`<div class="card"><h2>Lo que viene</h2>${prox.slice(0,8).map(x=>`<div class="fe-pr${x.en===0?" hoy":""}"><div class="fe-cal"><small>${new Date(x.fecha+"T12:00").toLocaleDateString("es",{month:"short"})}</small><b>${new Date(x.fecha+"T12:00").getDate()}</b></div>
    <div class="grow"><b>${x.hito?"🎯 ":esc(x.f.emoji)+" "}${esc(x.txt)}</b><small>${x.en===0?"¡Es hoy! 🎉":x.en===1?"Mañana":`En ${fmt(x.en)} días`}</small></div>${x.en<=30?`<span class="fe-ring" style="--p:${(30-x.en)/30*100}"><i>${x.en}</i></span>`:""}</div>`).join("")}</div>`:""}
  <div class="card"><div class="row"><h2 class="grow" style="margin:0">Nuestras fechas</h2><button class="small" onclick="formFecha()">＋ Añadir</button></div>
    ${fs.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)).map(f=>{ const t = f.tipo==="una" ? (diasHasta(f.fecha)>=0 ? `Faltan ${fmt(diasHasta(f.fecha))} días` : `Fue hace ${fmt(dias(f.fecha))} días`) : f.tipo==="desde" ? `${fmt(dias(f.fecha))} días · ${desglose(f.fecha)}` : `Cada ${new Date(f.fecha+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long"})}`;
      return `<div class="fe-it" onclick="formFecha('${f.id}')"><span class="e">${esc(f.emoji)}</span><div class="grow"><b>${esc(f.titulo)}</b><small>${t}</small></div><small class="muted">${larga(f.fecha)}</small></div>`; }).join("")}
  </div>`;
};

window.formFecha = (id, pi) => {
  const pr = pi!=null ? PRESETS[pi] : null;
  const f = id ? S.fechas.find(x=>x.id===id) : { titulo: pr?pr[1]:"", emoji: pr?pr[0]:"💞", tipo: pr?pr[2]:"desde", fecha:"" };
  abrir(`<h3 style="margin-top:0">${id?"Editar fecha":"Nueva fecha"}</h3>
    ${id?"":`<div class="fe-pres">${PRESETS.map((p,i)=>`<button type="button" class="chip" onclick="formFecha(null,${i})">${p[0]} ${p[1]}</button>`).join("")}</div>`}
    <label>Nombre</label><input id="feT" value="${esc(f.titulo)}" placeholder="Juntas desde">
    <label>Fecha</label><input id="feF" type="date" value="${esc(f.fecha)}">
    <label>Tipo</label><div class="vj-tabs">${TIPOS.map(([k,t])=>`<button type="button" class="${f.tipo===k?"on":""}" data-t="${k}" onclick="VJest(this)">${t}</button>`).join("")}</div>
    <label>Emoji</label><div class="tb-emos fe-emos">${EMOS.map(e=>`<button type="button" class="${e===f.emoji?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e}</button>`).join("")}</div>
    <div class="row" style="margin-top:14px;gap:8px">${id?`<button class="sec" onclick="borrar('fechas','${id}');cerrar()">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarFecha('${id||""}')">Guardar</button></div>`);
};
window.guardarFecha = id => {
  const titulo = $("#feT").value.trim(), fecha = $("#feF").value; if(!titulo || !fecha){ toast("Falta el nombre o la fecha 🙂"); return; }
  const t = document.querySelector(".vj-tabs [data-t].on"), e = document.querySelector(".fe-emos .on");
  const datos = { titulo, fecha, tipo: t ? t.dataset.t : "desde", emoji: e ? e.textContent : "💞" };
  S.fechas = S.fechas || [];
  if(id) Object.assign(S.fechas.find(x=>x.id===id), datos); else S.fechas.push({id:uid(), ...datos});
  cerrar(); guardar(); toast("📅 Guardada");
};

/* Avisos y celebración del día */
(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ proximos().filter(x=>x.en<=7).slice(0,2).forEach(x=>a.unshift([x.f.emoji, x.en===0 ? `¡Hoy! ${x.txt} 🎉` : x.en===1 ? `Mañana: ${x.txt}` : `En ${x.en} días: ${x.txt}`, "ir('fechas')"]));
    const hoyEs = proximos().find(x=>x.en===0), k = "vachi-celebrado-"+hoy();
    if(hoyEs && !localStorage.getItem(k)){ localStorage.setItem(k,1); setTimeout(()=>{ typeof confeti==="function"&&confeti(); toast(`🎉 ${esc(hoyEs.txt)}`,4000); },900); }
  }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => { const p = (S.fechas||[]).find(f=>f.tipo==="desde"); return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('fechas')"><span>⏳</span><b>Nuestras fechas</b><small>${p?`${fmt(dias(p.fecha))} días juntas`:"Aniversarios y días desde…"}</small></button>`); };
  try{ if(vista==="fechas") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.fe-vacia{text-align:center}.fe-pres{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}.fe-pres .chip{background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none;padding:6px 10px;font-size:.8rem;border-radius:999px}
.fe-hero{text-align:center;border-radius:28px;padding:22px 16px;margin-bottom:12px;color:#fff;background:radial-gradient(120% 120% at 50% 0,#ff8fa3,#f0508c 45%,#7c5cff);box-shadow:0 16px 32px #f0508c44;position:relative;overflow:hidden}
.fe-hero::before,.fe-hero::after{content:"♥";position:absolute;font-size:120px;opacity:.08;top:-20px;left:-10px}.fe-hero::after{left:auto;right:-14px;top:auto;bottom:-40px}
.fe-hero small{font-size:.74rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;opacity:.9}
.fe-num{display:flex;justify-content:center;gap:5px;margin:10px 0 2px}
.fe-num span{font:700 2.6rem/1 Fredoka,system-ui;background:#ffffff26;border-radius:12px;padding:8px 8px 6px;min-width:34px;box-shadow:inset 0 -3px 0 #0000001a;animation:fe-cae .6s cubic-bezier(.3,1.4,.5,1) backwards}
@keyframes fe-cae{from{transform:translateY(-30px) rotateX(90deg);opacity:0}}
.fe-dias{font-family:"Instrument Serif",serif;font-style:italic;font-size:1.4rem}
.fe-des{font-size:.86rem;opacity:.92;margin-top:4px}
.fe-hito{margin-top:12px;background:#ffffff26;border-radius:14px;padding:8px 10px;font-size:.84rem}
.fe-pr{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #f3edf6}.fe-pr:last-child{border:0}.fe-pr.hoy{background:#fff0f5;border-radius:14px;padding:9px}
.fe-cal{width:44px;flex:0 0 44px;border-radius:12px;overflow:hidden;text-align:center;background:#fff;box-shadow:0 2px 8px #1e152818;border:1.5px solid #f1ecf5}
.fe-cal small{display:block;background:#f0508c;color:#fff;font-size:.6rem;font-weight:800;text-transform:uppercase;padding:2px 0}.fe-cal b{font:600 1.2rem Fredoka,system-ui}
.fe-pr b{display:block;font-size:.9rem;line-height:1.2}.fe-pr .grow small{color:var(--muted);font-size:.74rem}
.fe-ring{width:34px;height:34px;border-radius:50%;background:conic-gradient(#f0508c calc(var(--p)*1%),#f1ebf6 0);display:grid;place-items:center}.fe-ring i{width:26px;height:26px;border-radius:50%;background:#fff;display:grid;place-items:center;font:700 .74rem Fredoka,system-ui;font-style:normal}
.fe-it{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f3edf6;cursor:pointer}.fe-it:last-child{border:0}.fe-it .e{font-size:1.5rem}.fe-it b{display:block}.fe-it .grow small{font-size:.74rem;color:var(--muted)}.fe-it>small{font-size:.68rem;text-align:right;max-width:80px}
`; document.head.appendChild(st);
})();
