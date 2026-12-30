/* =====================================================================
   Vachi · 🔔 Avisos (Achi, 30 dic: "no salen todos los días… quiero más notificaciones")
   1. Pantalla de avisos: qué llega y a qué hora, un interruptor por persona,
      y lo que ha salido de verdad estos días (lo cuenta el servidor).
   2. Manda al servidor lo que necesita para avisar con la app cerrada:
      lo que caduca, la pregunta del día y los avisos apagados.
   S.avisosNo = { Vale:{<tipo>:1}, Achi:{…} }  (1 = no me lo mandes a mí)
   Los tipos son los mismos que TIPOS en push-worker.js.
   ===================================================================== */
(function(){
const SRV = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
const yoA = () => { try{ return yo }catch(e){ return "" } };
const base0 = () => ({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", tz:Intl.DateTimeFormat().resolvedOptions().timeZone });
const manda = (ruta, d) => fetch(SRV+ruta, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ ...base0(), ...d }) });

/* [tipo, emoji, nombre, cuándo, ¿apagado para las dos?, cómo encenderlo para las dos] */
const LISTA = [
  ["Cada día", [
    ["horo","🔮","Horóscopo","9:00", ()=>S.horoAviso===false, ()=>{ S.horoAviso = true; if(SRV) manda("/horoscopo",{ fecha:hoy(), aviso:true }).catch(()=>{}); }],
    ["nevera","🥬","Lo que caduca","12:30, solo si algo caduca pronto"],
    ["pregunta","💬","Pregunta del día","15:00, si aún no la has contestado"],
    ["orden","👟","Orden", ()=>{ const h = ["llegar","noche"].map(k=>window.ORhora ? ORhora(k) : 0).filter(Boolean); return h.length ? h.map(x=>x+":00").join(" y ")+", si no lo has hecho ya" : "Sin hora. Elígela en Casa en orden"; }],
    ["limpieza","🧽","Limpieza","19:00, con lo que toca ese día", ()=>S.zonasAviso===false, ()=>{ S.zonasAviso = true; }],
    ["tren","🚂","Tren nocturno","21:00", ()=>!!S.tren && S.tren.aviso===false, ()=>window.TRaviso && TRaviso()],
    ["checkin","💗","Check-in","21:30, si no lo has completado"]
  ]],
  ["Cuando toca", [
    ["rec","⏰","Recordatorios","9:30 del día que toque"],
    ["cita","💘","Noche de cita","Martes, 9:30"],
    ["jefe","👾","Jefe de la semana","Lunes, 10:30. Miércoles y domingo, 19:30"],
    ["tuto","🎓","Tutorial absurdo","Jueves, 18:30", ()=>(S.tutoriales||{}).aviso===false, ()=>window.TUaviso && TUaviso()],
    ["epoca","⏳","Viaje en el tiempo","10:30 del día del viaje", ()=>(S.epocas||{}).aviso===false, ()=>window.EPajuste && EPajuste("aviso")]
  ]]
];
const TODOS = LISTA.flatMap(g=>g[1]);
const miNo = q => ((S.avisosNo||{})[q]||{});
const activo = (t, q) => !(t[4] && t[4]()) && !miNo(q)[t[0]];

/* ---------- Lo que el servidor necesita saber ---------- */
const una = {};
async function envia(clave, ruta, datos){
  const firma = JSON.stringify(datos), k = "vachi-av-"+clave; if(!SRV || una[k] || localStorage.getItem(k)===firma) return;
  una[k] = 1; try{ const r = await manda(ruta, datos); if(r.ok) localStorage.setItem(k, firma); }catch(e){} una[k] = 0;
}
function sync(){
  if(!SRV || !yoA()) return;
  try{
    const pregs = {}; if(window.PQde) for(let i=0;i<14;i++){ const f = sumarDias(i); pregs[f] = PQde(f); }
    const r = (S.respuestas||{})[hoy()]||{}, resp = {}; PERSONAS.forEach(q=>{ resp[q] = r[q] ? hoy() : ""; });
    const nevera = (S.nevera||[]).filter(i=>i.caduca && i.lugar!=="Congelador" && diasHasta(i.caduca)>=-2 && diasHasta(i.caduca)<=14).sort((a,b)=>a.caduca.localeCompare(b.caduca)||a.nombre.localeCompare(b.nombre)).slice(0,40).map(i=>({ n:String(i.nombre).slice(0,40), c:i.caduca }));
    envia("dia", "/dia", { nevera, pregs, resp });
  }catch(e){}
  if(S.avisosNo) envia("no", "/avisos", { no:S.avisosNo });
  try{ window.LPsync && LPsync(); }catch(e){}
  try{ window.ORsync && ORsync(); }catch(e){}
}
window.AVsync = sync;
addEventListener("load", ()=>{ setTimeout(sync, 4000); setInterval(()=>{ if(!document.hidden) sync(); }, 20000); });
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) sync(); });

/* ---------- Pantalla ---------- */
let datos = null, fallo = false, viejo = false;
const fila = t => { const q = yoA(), on = activo(t, q), c = typeof t[3]==="function" ? t[3]() : t[3];
  return `<div class="av-f"><span class="av-e">${t[1]}</span><div><b>${t[2]}</b><small>${c}</small></div><button class="lp-sw${on?" on":""}" role="switch" aria-checked="${on}" aria-label="${t[2]}" onclick="AVcambia('${t[0]}')"><i></i></button></div>`; };
const RES = { 1:["ok","Enviado"], 0:["no","No se pudo entregar"], "-1":["no","Tu móvil no estaba apuntado"], 2:["re","Reintentando"] };
function salidas(){
  const q = yoA(); if(viejo) return `<p class="muted">Cuando el servidor esté al día, aquí saldrá cada aviso que te mande.</p>`; if(fallo) return `<p class="muted">No puedo hablar con el servidor de avisos ahora mismo. Prueba en un rato.</p>`;
  if(!datos) return `<p class="muted">Mirando…</p>`;
  const l = (datos.log||[]).filter(x=>x.r && x.r[q]!=null).sort((a,b)=>b.t-a.t).slice(0,12);
  if(!l.length) return `<p class="muted">Aún no hay nada apuntado. Aquí irá saliendo cada aviso que te mande.</p>`;
  let dia = ""; return l.map(x=>{ const d = new Date(x.t), f = fechaLocal(d), r = RES[x.r[q]]||RES[0], cab = f!==dia ? `<h5>${f===hoy()?"Hoy":d.toLocaleDateString("es",{weekday:"long",day:"numeric",month:"short"})}</h5>` : ""; dia = f;
    return `${cab}<div class="av-s"><time>${d.toLocaleTimeString("es",{hour:"2-digit",minute:"2-digit"})}</time><span>${esc(x.ti)}</span><em class="${r[0]}">${r[1]}</em></div>`; }).join("");
}
function html(){
  const q = yoA(), sin = datos && datos.moviles && !datos.moviles[q];
  return `<div id="avDlg"><h3>🔔 Tus avisos</h3><p class="muted av-sub">Lo que apagues aquí solo cambia en tus avisos. ${esc(otra(q))} elige los suyos.</p>
    ${viejo?`<div class="av-mal"><b>El servidor de avisos está sin actualizar</b><span>Los avisos nuevos no saldrán todavía. Ejecuta publicar.py y di que sí cuando pregunte por el servidor de avisos.</span></div>`:""}
    ${sin?`<div class="av-mal"><b>El servidor no tiene apuntado este móvil</b><span>Por eso no te llega nada.</span><button onclick="AVarregla()">Arreglarlo</button></div>`:""}
    ${LISTA.map(([t,l])=>`<h4>${t}</h4>${l.map(fila).join("")}`).join("")}
    <h4>Lo que te he mandado</h4>${salidas()}
    <p class="muted av-sub">Si pone «Enviado» y no lo viste, seguramente lo ha callado el móvil: mira el modo No molestar${/iPhone|iPad/.test(navigator.userAgent)?" o de concentración":" y que Chrome no esté en ahorro de batería"}.</p>
    <div class="row" style="gap:8px;margin-top:14px"><button class="sec" onclick="probarNotificacion()">Enviar una prueba</button><span class="grow"></span><button onclick="cerrar()">Listo</button></div></div>`;
}
const repinta = () => { const e = document.getElementById("avDlg"); if(e){ const d = document.getElementById("dlg"), y = d.scrollTop; e.outerHTML = html(); d.scrollTop = y; } };
async function carga(){ fallo = viejo = false; try{ const r = await manda("/avisos", S.avisosNo ? { no:S.avisosNo } : {}); if(r.status===404){ viejo = true; datos = null; repinta(); return; } if(!r.ok) throw 0; datos = await r.json(); if(!datos.log) throw 0; }catch(e){ datos = null; fallo = true; } repinta(); }
window.verNotificaciones = () => { if(!yoA()){ elegirPersona(); return; } abrir(html()); carga(); };
window.AVcambia = k => { const q = yoA(), t = TODOS.find(x=>x[0]===k); if(!q || !t) return;
  const no = { ...(S.avisosNo||{}) }, pon = (p, v) => { no[p] = { ...(no[p]||{}) }; if(v) no[p][k] = 1; else delete no[p][k]; };
  if(activo(t, q)) pon(q, 1);
  else { if(t[4] && t[4]()){ t[5](); pon(otra(q), 1); } pon(q, 0); }   // estaba quitado para las dos: vuelve solo para quien lo enciende
  S.avisosNo = no; guardar(); repinta(); sync(); };
window.AVarregla = async () => { await activarNotificaciones(); setTimeout(carga, 1500); };

const st = document.createElement("style"); st.textContent = `
#avDlg h3{margin:0 0 4px}#avDlg h4{margin:18px 0 4px;font-size:.95rem}#avDlg h5{margin:12px 0 2px;font-size:.8rem;color:var(--muted);font-weight:700}
#avDlg h5::first-letter{text-transform:uppercase}.av-sub{font-size:.8rem;margin:6px 0 0}
.av-f{display:flex;align-items:center;gap:12px;padding:9px 0}.av-f>div{flex:1;min-width:0}.av-f b{display:block;font-size:.92rem}.av-f small{color:var(--muted);font-size:.78rem}
.av-e{width:30px;text-align:center;font-size:1.25rem;flex:none}
.av-s{display:flex;gap:10px;align-items:baseline;padding:5px 0;font-size:.84rem}.av-s time{color:var(--muted);flex:none;font-variant-numeric:tabular-nums}.av-s span{flex:1;min-width:0}.av-s em{font-style:normal;font-size:.74rem;font-weight:700;flex:none;max-width:38%;text-align:right;color:var(--muted)}.av-s em.no{color:#d6336c}
.av-mal{display:grid;gap:4px;margin-top:12px;padding:12px 14px;border-radius:16px;border:1.5px solid #f0508c;font-size:.86rem}.av-mal button{margin-top:6px}`;
document.head.appendChild(st);
if(typeof pintar==="function") pintar();
})();
