/* =====================================================================
   Vachi · 🔮 Horóscopo inventado de la convivencia (Achi, 25 dic)
   Un mensaje al día con humor, el mismo para las dos. Lo escribe la IA del
   servidor con vuestras manías (del quiz) y lo que pasa hoy en casa: el jefe
   de la semana, las zonas que piden limpieza, la compra, la noche de cita…
   Las respuestas del quiz NO están en este archivo (es público): viven solo
   en el servidor (convivencia.json → publicar.py).
   Sale arriba en Inicio. Tocándolo se abre la lectura completa con la frase
   de cada una. 😂 / 😐 enseña al servidor qué os hace gracia.
   ===================================================================== */
(function(){
const SRV = () => (window.VYA_CONFIG||{}).push || "";
const HOG = () => (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi";
const LS = "vachi-horoscopo";
let H = null, cargando = false, fallos = 0;
const leer = () => { try{ const x = JSON.parse(localStorage.getItem(LS)); return x && x.fecha === hoy() ? x : null; }catch(e){ return null; } };

/* La app instalada puede seguir abierta de un día para otro: el de ayer ya no vale */
const deHoy = () => (H && H.fecha===hoy() ? H : null) || leer();

function contexto(){
  const c = { dia: new Date().toLocaleDateString("es", { weekday:"long" }) };
  try{ if(S.jefeId){ const t = (S.tareas||[]).find(x=>x.id===S.jefeId); if(t) c.jefe = t.titulo; } }catch(e){}
  try{ const z = (S.zonas||[]).map(z=>{ const ms = (S.micro||[]).filter(m=>m.zona===z.id); const b = ms.length ? ms.reduce((s,m)=>s+Math.max(0, Math.min(1, 1-(m.ultima||m.ini ? -diasHasta(m.ultima||m.ini) : 999)/(m.cada*2))),0)/ms.length : 1; return [z.nombre, b]; }).filter(x=>x[1]<.7).map(x=>x[0]); if(z.length) c.zonas = z.slice(0,3).join(", "); }catch(e){}
  try{ const p = (S.compras||[]).filter(x=>!x.hecho).map(x=>x.nombre).slice(0,4); if(p.length) c.compra = p.join(", "); }catch(e){}
  try{ if(new Date().getDay()===2) c.cita = 1; }catch(e){}
  try{ const e = (S.eventos||[]).find(x=>x.fecha===hoy()); if(e) c.plan = e.titulo; }catch(e){}
  return c;
}
async function cargar(otro){
  if(!SRV() || cargando) return; cargando = true;
  try{ const r = await fetch(SRV()+"/horoscopo", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG(), fecha:hoy(), ctx:contexto(), otro: otro?1:0, aviso: S.horoAviso !== false }) });
    if(r.ok){ const j = await r.json(); if(j.mensaje){ H = j; localStorage.setItem(LS, JSON.stringify(j)); repintar(otro); } }
  }catch(e){}
  cargando = false;
  if(deHoy()) fallos = 0; else if(!otro && ++fallos <= 5) setTimeout(()=>{ if(!deHoy()) cargar(); }, fallos*8000); else if(!otro) repintar();   // mala cobertura: lo intenta cinco veces más
}
function repintar(nuevo){ const el = document.getElementById("hrCard"); if(el){ el.outerHTML = tarjeta(nuevo); } const d = document.getElementById("hrDlg"); if(d) HRver(); }
const zodiaco = () => `<svg class="hr-rueda" viewBox="-50 -50 100 100"><circle r="46" fill="none" stroke="#ffffff33" stroke-width="1"/><circle r="34" fill="none" stroke="#ffffff22" stroke-width="1" stroke-dasharray="2 3"/>
  ${["🧺","🛋️","🚿","🧦","🍳","🔑","🛒","🧽","🪴","📺","🥶","💤"].map((e,i)=>{ const a = i*30*Math.PI/180; return `<text x="${(Math.sin(a)*40).toFixed(1)}" y="${(-Math.cos(a)*40+3).toFixed(1)}" text-anchor="middle" font-size="8">${e}</text>`; }).join("")}</svg>`;
function tarjeta(nuevo){
  if(!SRV()) return "";
  const h = deHoy();
  if(!h && fallos > 5) return `<div class="card hr" id="hrCard" onclick="HRreintenta()"><div class="hr-estrellas"></div><div class="hr-bola">🔮</div><div class="hr-t"><small>HORÓSCOPO DE LA CONVIVENCIA</small><b class="hr-cargando">Los astros no contestan. Toca para volver a llamar</b></div></div>`;
  if(!h){ if(!fallos) setTimeout(()=>cargar(), 50);
    return `<div class="card hr" id="hrCard"><div class="hr-estrellas"></div><div class="hr-bola">🔮</div><div class="hr-t"><small>HORÓSCOPO DE LA CONVIVENCIA</small><b class="hr-cargando">Consultando a los astros<i>.</i><i>.</i><i>.</i></b></div></div>`; }
  return `<div class="card hr${nuevo?" hr-nuevo":""}" id="hrCard" onclick="HRver()"><div class="hr-estrellas"></div>${zodiaco()}
    <div class="hr-cab"><span class="hr-bola">🔮</span><div><small>HORÓSCOPO DE LA CONVIVENCIA</small><b>${esc(h.signo||"Los astros dicen")}</b></div><span class="hr-compat">💞 ${h.compat||90}%</span></div>
    <p class="hr-msg">${esc(h.mensaje)}</p>
    <div class="hr-pie"><span>🍀 ${esc(h.suerte||"")}</span><span class="hr-mas">Tu lectura →</span></div></div>`;
}
window.HRreintenta = () => { fallos = 0; repintar(); };
document.addEventListener("visibilitychange", ()=>{ if(document.hidden || deHoy()) return; fallos = 0; repintar(); });
window.HRver = () => { const h = deHoy(); if(!h) return; const y = (typeof yo!=="undefined" && yo) || "";
  const voto = localStorage.getItem(LS+"-voto-"+h.fecha);
  abrir(`<div class="hr-dlg" id="hrDlg"><div class="hr-dlg-top"><div class="hr-estrellas"></div>${zodiaco()}<span class="hr-bola grande">🔮</span><small>${new Date().toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</small><h3>${esc(h.signo||"")}</h3></div>
    <p class="hr-msg grande">${esc(h.mensaje)}</p>
    <div class="hr-dos">${[["Vale",h.vale,"#7c5cff"],["Achi",h.achi,"#f0508c"]].map(([q,t,c])=>`<div style="--c:${c}" class="${q===y?"yo":""}"><b>${q}${q===y?" (tú)":""}</b><p>${esc(t||"")}</p></div>`).join("")}</div>
    <div class="hr-datos"><span>💞 Compatibilidad hoy <b>${h.compat||90}%</b></span><span>🍀 Objeto de la suerte <b>${esc(h.suerte||"")}</b></span></div>
    <div class="hr-votos">${voto?`<small>${voto==="1"?"😂 Apuntado: más así":"😐 Apuntado: mañana otra cosa"}</small>`:`<button class="sec" onclick="HRvoto(1)">😂 Me ha hecho reír</button><button class="ghost" onclick="HRvoto(-1)">😐 Meh</button>`}</div>
    <div class="hr-aviso"><span>🔔 Aviso cada día a las 9:00<small>Solo dice "los astros han hablado"; lo picante no sale en la pantalla bloqueada</small></span><button class="lp-sw${S.horoAviso!==false?" on":""}" onclick="HRaviso()"><i></i></button></div>
    <div class="row" style="gap:8px;margin-top:10px">${h.sinOtra?"":`<button class="ghost small" onclick="HRotro(this)">🔮 Otra lectura</button>`}<button class="ghost small" onclick="HRcompartir()">📤 Compartir</button><span class="grow"></span><button onclick="cerrar()">Cerrar</button></div></div>`);
};
window.HRaviso = () => { S.horoAviso = S.horoAviso === false; guardar(); HRver(); toast(S.horoAviso ? "🔔 Os aviso cada mañana a las 9:00" : "🔕 Sin aviso del horóscopo");
  fetch(SRV()+"/horoscopo", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG(), fecha:hoy(), aviso: S.horoAviso }) }).catch(()=>{}); };
window.HRvoto = v => { const h = deHoy(); if(!h) return; localStorage.setItem(LS+"-voto-"+h.fecha, String(v)); HRver();
  fetch(SRV()+"/horoscopo-voto", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG(), fecha:h.fecha, voto:v }) }).catch(()=>{}); };
window.HRotro = btn => { if(btn){ btn.disabled = true; btn.textContent = "🔮 Leyendo las estrellas…"; } cargar(true); };
window.HRcompartir = () => { const h = deHoy(); if(!h) return; const t = `🔮 ${h.signo}\n${h.mensaje}\n\nVale: ${h.vale}\nAchi: ${h.achi}\n🍀 ${h.suerte}`;
  if(navigator.share) navigator.share({ text:t }).catch(()=>{}); else { try{ navigator.clipboard.writeText(t); toast("📋 Copiado"); }catch(e){} } };

/* desde el aviso de las 9:00: abre la lectura */
window.addEventListener("load", ()=>{ if(!/[?&]horoscopo=1/.test(location.search)) return; history.replaceState(null, "", location.pathname + "?v=inicio");
  let n = 0; const t = setInterval(()=>{ if(deHoy()){ clearInterval(t); HRver(); } else if(++n > 30) clearInterval(t); else if(n===1) cargar(); }, 500); });
/* arriba en Inicio, encima de "¿Cómo estamos hoy?" */
document.addEventListener("DOMContentLoaded", ()=>{ const b = window.animoHoyHTML; if(typeof b!=="function") return;
  window.animoHoyHTML = function(){ let x = ""; try{ x = tarjeta(); }catch(e){} return x + b.apply(this, arguments); }; });

const st = document.createElement("style"); st.textContent = `
.hr{position:relative;overflow:hidden;cursor:pointer;color:#fff;background:radial-gradient(120% 140% at 85% -10%,#7c5cff 0%,#3b2470 45%,#1e1528 100%);border:0;box-shadow:0 12px 30px #3b247055}
.hr-estrellas{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1.5px 1.5px at 12% 20%,#fff,transparent),radial-gradient(1px 1px at 30% 70%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 15%,#ffd36b,transparent),radial-gradient(1px 1px at 70% 60%,#fff,transparent),radial-gradient(1.5px 1.5px at 88% 35%,#fff,transparent),radial-gradient(1px 1px at 45% 90%,#ffd36b,transparent),radial-gradient(1px 1px at 92% 85%,#fff,transparent);animation:hr-titila 3s ease-in-out infinite alternate}
@keyframes hr-titila{from{opacity:.5}to{opacity:1}}
.hr-rueda{position:absolute;right:-38px;top:-38px;width:150px;opacity:.55;animation:hr-gira 60s linear infinite;pointer-events:none}@keyframes hr-gira{to{transform:rotate(360deg)}}
.hr-cab{position:relative;display:flex;align-items:center;gap:10px}.hr-cab>div{flex:1;min-width:0}.hr-cab small,.hr-t small{display:block;font-size:.62rem;letter-spacing:.12em;font-weight:800;color:#ffd36b}
.hr-cab b{display:block;font:700 1.08rem/1.15 Fredoka,system-ui}
.hr-bola{font-size:1.8rem;filter:drop-shadow(0 0 10px #b79bff);animation:hr-flota 3s ease-in-out infinite}.hr-bola.grande{font-size:3rem;display:block}@keyframes hr-flota{50%{transform:translateY(-4px)}}
.hr-compat{font-weight:800;font-size:.78rem;background:#ffffff1f;border-radius:999px;padding:4px 9px;white-space:nowrap}
.hr-msg{position:relative;font-family:"Instrument Serif",Georgia,serif;font-size:1.22rem;line-height:1.3;margin:10px 0 8px}
.hr-pie{position:relative;display:flex;justify-content:space-between;align-items:center;font-size:.76rem;opacity:.9}.hr-mas{font-weight:800;color:#ffd36b}
.hr-t{position:relative;display:inline-block;vertical-align:middle;margin-left:8px}.hr>.hr-bola{position:relative;display:inline-block;vertical-align:middle}
.hr-cargando i{animation:hr-pt 1.2s infinite;font-style:normal}.hr-cargando i:nth-child(2){animation-delay:.2s}.hr-cargando i:nth-child(3){animation-delay:.4s}@keyframes hr-pt{50%{opacity:0}}
.hr-nuevo .hr-msg{animation:hr-aparece .8s both}@keyframes hr-aparece{from{opacity:0;filter:blur(6px);transform:translateY(6px)}}
.hr-dlg-top{position:relative;overflow:hidden;margin:-22px -22px 0;padding:22px 22px 16px;text-align:center;color:#fff;background:radial-gradient(120% 140% at 50% -20%,#7c5cff,#3b2470 50%,#1e1528)}
.hr-dlg-top .hr-rueda{right:50%;top:-30px;margin-right:-90px;width:180px;opacity:.35}.hr-dlg-top small{position:relative;display:block;text-transform:capitalize;color:#cbb8ef;font-size:.8rem}
.hr-dlg-top h3{position:relative;margin:4px 0 0;font:700 1.35rem Fredoka,system-ui;color:#ffd36b}.hr-dlg-top .hr-bola{position:relative}
.hr-msg.grande{font-size:1.4rem;color:var(--ink);text-align:center;margin:16px 0 12px}
.hr-dos{display:grid;gap:8px}.hr-dos>div{border-radius:16px;padding:10px 12px;background:color-mix(in srgb,var(--c) 9%,var(--card));border:1.5px solid color-mix(in srgb,var(--c) 25%,transparent)}
.hr-dos>div.yo{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent)}.hr-dos b{color:var(--c);font-family:Fredoka,system-ui}.hr-dos p{margin:3px 0 0;font-size:.92rem}
.hr-datos{display:flex;flex-direction:column;gap:4px;margin-top:10px;font-size:.84rem}.hr-datos b{color:#7c5cff}
.hr-aviso{display:flex;align-items:center;gap:10px;background:#fbf8fd;border-radius:14px;padding:8px 10px;margin-top:10px;font-size:.82rem;font-weight:700}.hr-aviso span{flex:1}.hr-aviso small{display:block;font-weight:500;font-size:.7rem;color:var(--muted)}
.hr-votos{display:flex;gap:8px;justify-content:center;margin-top:12px}.hr-votos small{color:var(--muted)}
@media (prefers-reduced-motion:reduce){.hr-rueda,.hr-bola,.hr-estrellas{animation:none}}
`; document.head.appendChild(st);
})();
