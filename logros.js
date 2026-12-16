/* =====================================================================
   Vachi · Logros
   Medallas que se desbloquean solas usando la app (tareas, nevera,
   viajes, hucha, cuidarse…). Niveles de casa y celebración al ganar una.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), logros: {}, cont: {} });
})();
(function(){
const c = t => ((S.cont||{})[t]||0);
const ambosDias = obj => Object.values(obj||{}).filter(d=>PERSONAS.every(p=>d&&d[p])).length;
const huchaLlena = () => (S.huchas||[]).some(h=>(S.aportes||[]).filter(a=>a.hucha===h.id).reduce((s,a)=>s+a.monto,0) >= h.objetivo);
const menuCompleto = () => Object.values(S.menus||{}).some(m=>Object.keys(m).length>=7);
const visit = () => (S.lugares||[]).filter(l=>l.estado==="visitado").length;
const paises = () => new Set((S.lugares||[]).filter(l=>l.estado==="visitado").map(l=>l.pais||l.nombre)).size;
const diasJuntas = () => Math.max(0, ...(S.fechas||[]).filter(f=>f.tipo==="desde").map(f=>-diasHasta(f.fecha)));
const total = () => { try{ return totalJuntas(); }catch(e){ return 0; } };
/* [id, emoji, nombre, descripción, categoría, valor(), meta] */
const L = [
 ["t1","🧹","Primer paso","Completar una tarea","casa",()=>c("tarea"),1],["t25","🧽","Manos a la obra","25 tareas hechas","casa",()=>c("tarea"),25],["t100","🏅","Equipo imparable","100 tareas hechas","casa",()=>c("tarea"),100],["t500","👑","Leyendas del hogar","500 tareas hechas","casa",()=>c("tarea"),500],
 ["l25","✨","Chispitas","25 microtareas de limpieza","casa",()=>c("limpieza"),25],["f5","⏱️","Modo foco","5 sesiones de modo foco","casa",()=>S.focos||0,5],
 ["s5","🥕","Rescatadoras","Salvar 5 comidas antes de que caduquen","cocina",()=>c("salvada"),5],["s25","🦸‍♀️","Cero desperdicio","Salvar 25 comidas","cocina",()=>c("salvada"),25],
 ["k1","🧾","Escáner en mano","Escanear un ticket","cocina",()=>S.tickets||0,1],["k10","📠","Reinas del súper","10 tickets escaneados","cocina",()=>S.tickets||0,10],
 ["r1","👩‍🍳","Receta de la casa","Guardar una receta propia","cocina",()=>(S.recetas||[]).length,1],["r5","📖","Libro de cocina","5 recetas propias","cocina",()=>(S.recetas||[]).length,5],
 ["m7","🗓️","Semana planeada","Completar un menú de 7 cenas","cocina",()=>menuCompleto()?1:0,1],
 ["h1","🪙","Primera moneda","Hacer un aporte a la hucha","juntas",()=>(S.aportes||[]).filter(a=>a.monto>0).length,1],["hh","🐷","Hucha llena","Llegar al objetivo de una hucha","juntas",()=>huchaLlena()?1:0,1],
 ["g1","🎁","Primer capricho","Canjear una meta","juntas",()=>(S.metas||[]).filter(m=>m.canjeada).length,1],["g5","🏆","Coleccionistas","Canjear 5 metas","juntas",()=>(S.metas||[]).filter(m=>m.canjeada).length,5],
 ["d6","🎲","¡Un seis!","Sacar un 6 en el dado de la suerte","juntas",()=>Object.values(S.dados||{}).some(v=>v===6)?1:0,1],
 ["p500","⭐","Medio millar","500 puntitos juntas","juntas",total,500],["p2000","🌟","Constelación","2.000 puntitos juntas","juntas",total,2000],["p5000","💫","Galaxia propia","5.000 puntitos juntas","juntas",total,5000],
 ["c5","🕯️","Martes sagrados","5 noches de cita","amor",()=>c("cita"),5],["n10","💌","Notitas de amor","10 notitas o cuidados","amor",()=>c("nota"),10],
 ["q7","💬","Conversadoras","Responder las dos la pregunta del día 7 veces","amor",()=>ambosDias(S.respuestas),7],["q30","🗝️","Nos conocemos","30 preguntas respondidas juntas","amor",()=>ambosDias(S.respuestas),30],
 ["a7","🌱","Nos cuidamos","7 días con check-in de las dos","amor",()=>ambosDias(S.animo),7],["a30","🌳","Raíces","30 días con check-in de las dos","amor",()=>ambosDias(S.animo),30],
 ["mu10","💿","Banda sonora","10 canciones en la playlist","amor",()=>(S.canciones||[]).length,10],
 ["fe1","📅","Fechas guardadas","Guardar una fecha importante","amor",()=>(S.fechas||[]).length,1],["fe1000","💯","Mil días","1.000 días juntas","amor",diasJuntas,1000],
 ["v3","🧳","Trotamundos","3 sitios visitados juntas","viajes",visit,3],["v10","🌍","Pasaporte lleno","10 sitios visitados","viajes",visit,10],["pa3","🗺️","Tres banderas","3 países visitados","viajes",paises,3],
 ["sue5","🌠","Soñadoras","5 viajes soñados","viajes",()=>(S.lugares||[]).filter(l=>l.estado!=="visitado").length,5],
 ["e5","🔎","Ya lo encuentro","Encontrar 5 cosas sin preguntar","viajes",()=>c("encontrado"),5],["sv10","🦸","Vale al rescate","Vale te salva 10 veces","viajes",()=>(S.ayudasDonde||[]).filter(x=>x.resp).length,10],
 ["j10","🎮","Jugonas","10 partidas de juegos","viajes",()=>c("juego"),10]
];
const CATS = [["casa","🏠 Casa"],["cocina","🍳 Cocina"],["juntas","💞 Juntas"],["amor","💌 Amor"],["viajes","🗺️ Aventuras"]];
const NIVELES = [[0,"Recién mudadas"],[5,"Casa en marcha"],[12,"Equipo de dos"],[20,"Casa con alma"],[30,"Hogar de leyenda"]];
const val = l => { try{ return l[5](); }catch(e){ return 0; } };
const ganado = l => val(l) >= l[6];

/* Cuenta acumulada por tipo (el historial solo guarda los últimos 300) */
function contar(tipo){ S.cont = S.cont || {}; S.cont[tipo] = (S.cont[tipo]||0) + 1; }

let silencio = false;
function revisar(){
  S.logros = S.logros || {};
  const nuevos = L.filter(l=>!S.logros[l.id || l[0]] && ganado(l));
  if(!nuevos.length) return false;
  nuevos.forEach(l=>S.logros[l[0]] = hoy());
  if(!silencio){ const l = nuevos[0];
    setTimeout(()=>{ toast(`<div class="lg-toast"><span>${l[1]}</span><div><small>¡Logro desbloqueado!</small><b>${l[2]}</b></div></div>`, 4200); typeof confeti==="function"&&confeti(); if(navigator.vibrate) navigator.vibrate([30,40,90]); }, 500); }
  return true;
}

V.logros = () => {
  const n = L.filter(l=>S.logros&&S.logros[l[0]]).length, niv = NIVELES.filter(x=>n>=x[0]).at(-1), sig = NIVELES.find(x=>x[0]>n);
  return `
  <div class="lg-hero"><div class="lg-copa">🏆</div><div class="grow"><small>Nivel ${NIVELES.indexOf(niv)+1}</small><b>${niv[1]}</b>
    <div class="lg-bar"><i style="width:${sig?((n-niv[0])/(sig[0]-niv[0]))*100:100}%"></i></div><span>${n} de ${L.length} logros${sig?` · ${sig[0]-n} para «${sig[1]}»`:" · ¡nivel máximo!"}</span></div></div>
  ${CATS.map(([k,t])=>`<div class="card"><h2>${t}</h2><div class="lg-grid">${L.filter(l=>l[4]===k).map(l=>{ const ok = S.logros&&S.logros[l[0]], v = Math.min(val(l), l[6]);
    return `<button class="lg-m${ok?" ok":""}" onclick="verLogro('${l[0]}')"><span class="lg-med"><i>${l[1]}</i></span><b>${l[2]}</b>${ok?`<small>✓ ${new Date(S.logros[l[0]]+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})}</small>`:`<span class="lg-p"><i style="width:${v/l[6]*100}%"></i></span><small>${v}/${l[6]}</small>`}</button>`; }).join("")}</div></div>`).join("")}`;
};
window.verLogro = id => { const l = L.find(x=>x[0]===id); if(!l) return; const ok = S.logros&&S.logros[id], v = Math.min(val(l), l[6]);
  abrir(`<div class="focus"><span class="lg-med g${ok?" ok":""}"><i>${l[1]}</i></span><div class="task">${l[2]}</div><p class="muted">${l[3]}</p>
    ${ok?`<span class="pill">🏆 Conseguido el ${new Date(ok+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"})}</span>`:`<div class="lg-p g"><i style="width:${v/l[6]*100}%"></i></div><p class="muted">${v} de ${l[6]}</p>`}
    <div style="margin-top:12px"><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`); };

document.addEventListener("DOMContentLoaded", ()=>{
  /* Contadores */
  const dp = window.darPuntos; window.darPuntos = function(q, n, m, tipo){ const r = dp.apply(this, arguments); try{ contar(tipo||"otro"); }catch(e){} return r; };
  if(!S.cont || !Object.keys(S.cont).length){ S.cont = {}; (S.historial||[]).forEach(h=>S.cont[h.tipo] = (S.cont[h.tipo]||0)+1); }
  /* Revisar después de cada guardado */
  const g = window.guardar; window.guardar = function(){ const r = g.apply(this, arguments); try{ if(revisar()) g(); }catch(e){} return r; };
  /* Primera vez en este móvil: marcar lo ya conseguido sin fiesta */
  if(!localStorage.getItem("vachi-logros-init")){ silencio = true; try{ revisar(); }catch(e){} silencio = false; localStorage.setItem("vachi-logros-init", 1); }
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('logros')"><span>🏆</span><b>Logros</b><small>${L.filter(l=>S.logros&&S.logros[l[0]]).length}/${L.length} desbloqueados</small></button>`);
  try{ if(vista==="logros") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.lg-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(150deg,#2a1d3f,#1e1528);color:#fff;border-radius:24px;padding:16px;margin-bottom:12px}
.lg-copa{font-size:2.6rem;width:64px;height:64px;border-radius:20px;display:grid;place-items:center;background:radial-gradient(#ffe08a,#ffb347);box-shadow:0 0 0 4px #ffffff22,0 10px 24px #ffb34766;animation:lg-brillo 2.4s ease-in-out infinite}
@keyframes lg-brillo{50%{box-shadow:0 0 0 7px #ffffff14,0 10px 30px #ffb347aa}}
.lg-hero small{font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:#ffd36b}.lg-hero b{display:block;font:600 1.35rem Fredoka,system-ui}.lg-hero span{font-size:.76rem;opacity:.8}
.lg-bar{height:8px;border-radius:9px;background:#ffffff22;margin:6px 0 4px;overflow:hidden}.lg-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd36b,#ff7a8a);border-radius:9px}
.lg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lg-m{display:flex;flex-direction:column;align-items:center;gap:3px;background:#fbf8fd;color:var(--ink);box-shadow:none;border-radius:18px;padding:10px 4px;border:1.5px solid #f1ebf6}
.lg-m b{font-size:.72rem;line-height:1.15;text-align:center}.lg-m small{font-size:.62rem;color:var(--muted);font-weight:700}
.lg-med{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:#e9e3ee;filter:grayscale(1);opacity:.55;position:relative}
.lg-med i{font-style:normal;font-size:1.6rem}
.lg-m.ok{background:#fff;border-color:#ffe2a8}.lg-m.ok small{color:#b7791f}
.lg-m.ok .lg-med,.lg-med.ok{filter:none;opacity:1;background:conic-gradient(from 200deg,#ffd36b,#ff9f43,#ffd36b,#fff3c4,#ffd36b);box-shadow:0 4px 12px #ffb34766}
.lg-m.ok .lg-med::after,.lg-med.ok::after{content:"";position:absolute;inset:4px;border-radius:50%;background:#fff8e6;z-index:0}.lg-med i{position:relative;z-index:1}
.lg-m.ok .lg-med{animation:lg-sale .5s backwards}@keyframes lg-sale{from{transform:scale(.4) rotate(-30deg)}}
.lg-med.g{width:90px;height:90px;margin:0 auto 8px}.lg-med.g i{font-size:2.8rem}
.lg-p{width:80%;height:5px;border-radius:9px;background:#ece4f2;overflow:hidden;display:block}.lg-p i{display:block;height:100%;background:#7c5cff;border-radius:9px}.lg-p.g{height:9px;width:70%;margin:10px auto 0}
.lg-toast{display:flex;align-items:center;gap:10px;text-align:left}.lg-toast span{font-size:2rem}.lg-toast small{display:block;font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;color:#ffd36b}
`; document.head.appendChild(st);
})();
