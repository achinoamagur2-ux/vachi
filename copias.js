/* =====================================================================
   Vachi · Copias de seguridad y "Recuperar cosas"
   Cada móvil guarda solo para sí unas fotos del estado compartido (sin
   fotos ni audios, para que ocupen poco): una cada 3 horas, las 10 últimas.
   Desde Más → "Copias y nube" se ve si la nube está conectada y se puede
   recuperar lo que falte de una copia (solo AÑADE lo que falta, nunca borra).
   ===================================================================== */
(function(){
const CK = "vachi-copias", CADA = 3*3600e3, MAXN = 8, MAXB = 350000;  /* poco: el iPhone deja ~5 MB para todo */
const leer = () => { try{ return JSON.parse(localStorage.getItem(CK)) || []; }catch(e){ return []; } };
/* quita textos enormes (fotos, audios, dibujos) para que la copia sea ligera */
const ligera = x => JSON.parse(JSON.stringify(x, (k,v)=> typeof v==="string" && v.length>3000 ? undefined : v));
function copiar(forzar){
  try{
    if(typeof S==="undefined" || !S) return;
    const cs = leer(), ult = cs[0];
    if(!forzar && ult && Date.now()-ult.t < CADA) return;
    cs.unshift({ t: Date.now(), d: ligera(S) });
    while(cs.length > MAXN) cs.pop();
    let txt = JSON.stringify(cs);
    while(txt.length > MAXB && cs.length > 1){ cs.pop(); txt = JSON.stringify(cs); }
    if(txt.length > MAXB) return;
    localStorage.setItem(CK, txt);
  }catch(e){ /* sin espacio: no pasa nada, la app sigue */ }
}
window.VACHI_COPIAR = copiar;
setTimeout(()=>copiar(false), 8000);
document.addEventListener("DOMContentLoaded", ()=>{ const g0 = window.guardar; if(typeof g0!=="function") return;
  window.guardar = function(){ const r = g0.apply(this, arguments); copiar(false); return r; }; });

const nombreDe = i => i && (i.nombre || i.titulo || i.texto || i.pregunta || i.que || i.titulo1 || i.desc) || "";
const NOMBRES = { compras:"🛒 Compras", nevera:"🧊 Nevera", tareas:"✅ Tareas", metas:"🚩 Metas", lugares:"🗺️ Viajes", eventos:"📅 Planes", fechas:"⏳ Fechas", recetas:"📖 Recetas",
  cosas:"🗝️ ¿Dónde está?", recordatorios:"⏰ Recordatorios", frases:"💬 Frases", canciones:"🎵 Canciones", huchas:"🐷 Huchas", capsulas:"💌 Cápsulas", gastos:"💶 Gastos", gastosFijos:"🔁 Gastos fijos", trabajos:"💼 Trabajos", gastosPlan:"📌 Gastos que vienen", catsGasto:"🏷️ Categorías de gasto" };
/* lo que hay en la copia y ya no está ahora (por id) */
function faltan(copia){
  const out = [];
  Object.keys(copia).forEach(k=>{ const a = copia[k], b = S[k];
    if(!Array.isArray(a) || !Array.isArray(b) || k==="historial") return;
    const ids = new Set(b.map(i=>i&&i.id).filter(Boolean));
    const f = a.filter(i=>i && i.id && !ids.has(i.id) && nombreDe(i));
    if(f.length) out.push([k, f]); });
  return out;
}
const cuando = t => { const m = Math.round((Date.now()-t)/60000); return m<60 ? `hace ${Math.max(1,m)} min` : m<1440 ? `hace ${Math.round(m/60)} h` : new Date(t).toLocaleString("es",{weekday:"long",day:"numeric",hour:"2-digit",minute:"2-digit"}); };

window.verCopias = () => {
  copiar(false);
  const cs = leer(), nube = window.VYA_CONFIG && window.VYA_CONFIG.firebase, mal = document.body.classList.contains("sin-nube"), llave = window.VachiEntrada && VachiEntrada.hace ? VachiEntrada.estado() : "";
  abrir(`<h3 style="margin-top:0">🛟 Copias y nube</h3>
    <div class="cp-estado ${!nube?"":mal||llave==="fuera"?"mal":"ok"}">${!nube?"📴 Este móvil no está conectado a la nube: lo que guardes solo lo verá este móvil."
      : llave==="fuera"?"🔑 Falta la llave de casa en este móvil. Lo que guardes está a salvo aquí y se compartirá en cuanto la pongas."
      : mal?"🟡 Ahora mismo no llego a la nube. Lo guardado está a salvo en el móvil y se sube solo al volver la conexión."
      : "🟢 Conectada a la nube. Lo que guarda una lo ve la otra en unos segundos."}</div>
    ${!llave?"":llave==="dentro"?`<div class="row" style="align-items:center;margin:0 0 8px"><span class="grow" style="font-size:.88rem">🔑 Este móvil tiene la llave de casa puesta.</span><button class="ghost small" onclick="VachiEntrada.salir()">Cerrar sesión</button></div>`
      :`<div class="row" style="margin:0 0 8px"><button class="grow" onclick="cerrar();VachiEntrada.abrir()">🔑 Poner la llave de casa</button></div>`}
    <p class="muted" style="font-size:.85rem">Este móvil guarda una copia cada 3 horas. Si algo desaparece, aquí puedes traerlo de vuelta (solo se añade lo que falta, no se borra nada).</p>
    ${cs.length ? cs.map((c,i)=>{ const f = faltan(c.d), n = f.reduce((s,[,l])=>s+l.length,0);
      return `<div class="cp-copia"><div class="grow"><b>${cuando(c.t)}</b><small>${n ? f.map(([k,l])=>`${NOMBRES[k]||k}: ${l.slice(0,4).map(x=>esc(nombreDe(x))).join(", ")}${l.length>4?` y ${l.length-4} más`:""}`).join("<br>") : "Todo lo de esta copia sigue en la app ✓"}</small></div>
        ${n ? `<button class="small" onclick="recuperarCopia(${i})">Recuperar ${n}</button>` : ""}</div>`; }).join("")
      : `<div class="empty">Aún no hay copias. La primera se hace en unos segundos.</div>`}
    <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};
window.recuperarCopia = i => { const c = leer()[i]; if(!c) return; let n = 0;
  faltan(c.d).forEach(([k,l])=>{ S[k] = S[k] || []; l.forEach(x=>{ S[k].push(x); n++; }); });
  cerrar(); guardar(); toast(`🛟 ${n} cosa${n!==1?"s":""} recuperada${n!==1?"s":""}`); };

document.head.insertAdjacentHTML("beforeend", `<style>
.cp-estado{padding:12px 14px;border-radius:14px;background:var(--vacio,#f3f0f7);font-size:.9rem;margin:6px 0 10px}
.cp-estado.ok{background:#e6f8ef;color:#17603d}.cp-estado.mal{background:#fff4d6;color:#7a5600}
.cp-copia{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #0000000f}.cp-copia small{display:block;color:var(--muted,#7a7089);font-size:.78rem;line-height:1.35;margin-top:2px}
</style>`);

document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="verCopias()"><span>🛟</span><b>Copias y nube</b><small>${document.body.classList.contains("sin-nube")?"🟡 Sin conexión":"Recuperar cosas"}</small></button>`);
});
})();
