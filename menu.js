/* =====================================================================
   Vachi · Menú de la semana
   Cenas de lunes a domingo sacadas del recetario. Se rellena solo
   (prioriza lo que hay en la nevera, vuestras favoritas y recetas
   rápidas entre semana) y genera la lista de la compra de la semana.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), menus: {} });
})();
(function(){
const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const ESPECIAL = { "__fuera":{n:"Cenamos fuera",e:"🥂",t:0}, "__pedir":{n:"Pedimos a domicilio",e:"🛵",t:0}, "__sobras":{n:"Sobras de ayer",e:"♻️",t:5} };
let semOff = 0;
const lunesOff = () => { const d = new Date(lunesDe()+"T12:00"); d.setDate(d.getDate()+semOff*7); return fechaLocal(d); };
const fechaDia = (lun,i) => { const d = new Date(lun+"T12:00"); d.setDate(d.getDate()+i); return fechaLocal(d); };
const receta = n => ESPECIAL[n] ? {...ESPECIAL[n], especial:true} : todasLasRecetas().find(r=>r.n===n);
const menuDe = lun => (S.menus||{})[lun] || {};
const enc = s => encodeURIComponent(s).replace(/'/g,"%27");

/* Lo que falta para una receta (igual que en el recetario) */
function faltanDe(r){
  if(!r || r.especial) return [];
  const c = cruzar(r, itemsNevera());
  return r.propia ? r.ingTxt.filter((t,i)=>!c.hay.includes(r.i[i])) : c.faltan;
}

/* ---------- Rellenar automáticamente ---------- */
window.rellenarMenu = (todo) => {
  const lun = lunesOff(); S.menus = S.menus || {}; const m = {...menuDe(lun)};
  const recientes = new Set(); [1,2].forEach(k=>{ const d = new Date(lun+"T12:00"); d.setDate(d.getDate()-7*k); Object.values(menuDe(fechaLocal(d))).forEach(n=>recientes.add(n)); });
  const items = itemsNevera(), favs = S.recetasFav || {};
  const pool = todasLasRecetas().filter(r=>(r.c!=="dulce"&&r.c!=="desayuno")||r.propia).map(r=>({r, c:cruzar(r,items)}));
  const usadas = new Set(Object.values(m)), cats = {};
  Object.values(m).forEach(n=>{ const r = receta(n); if(r) cats[r.c] = (cats[r.c]||0)+1; });
  let k = 0;
  for(let i=0;i<7;i++){
    if(m[i] && !todo) continue;
    const finde = i>=4;
    const elegida = pool.filter(x=>!usadas.has(x.r.n)).map(x=>{
      let s = x.c.score*1.6 + x.c.urgente*.5 + (favs[x.r.n]?.6:0) + (x.r.propia?.4:0) - (cats[x.r.c]||0)*.35 - (recientes.has(x.r.n)?1:0) + Math.random()*.45;
      if(!finde && x.r.t && x.r.t<=30) s += .35; if(!finde && x.r.t>60) s -= .5; if(x.r.t>120) s -= 3; if(finde && x.r.t>=45) s += .15;
      return [s,x.r]; }).sort((a,b)=>b[0]-a[0])[0];
    if(!elegida) break;
    m[i] = elegida[1].n; usadas.add(elegida[1].n); cats[elegida[1].c] = (cats[elegida[1].c]||0)+1; k++;
  }
  S.menus[lun] = m;
  Object.keys(S.menus).forEach(l=>{ if(diasHasta(l) < -60) delete S.menus[l]; });
  guardar(); toast(k ? `✨ ${k} cena${k>1?"s":""} planeada${k>1?"s":""}` : "La semana ya estaba completa 👌");
};
window.vaciarMenu = () => { S.menus[lunesOff()] = {}; guardar(); toast("Semana en blanco 🧹"); };

/* ---------- Elegir cena de un día ---------- */
window.elegirCena = i => {
  const lun = lunesOff(), actual = menuDe(lun)[i];
  const sug = (typeof recetasPosibles==="function" ? recetasPosibles() : []).slice(0,6);
  const favs = todasLasRecetas().filter(r=>(S.recetasFav||{})[r.n]).slice(0,6);
  const item = r => `<button class="mn-op" onclick="ponerCena(${i},'${enc(r.n)}')"><span>${r.e}</span><b>${esc(r.n)}</b><small>${r.t?r.t+" min":""}</small></button>`;
  abrir(`<h3 style="margin-top:0">🍽️ ${DIAS[i]}</h3>
    <input id="mnQ" placeholder="Buscar en el recetario…" oninput="MNbuscar(${i})">
    <div id="mnRes"></div>
    <div class="mn-esp">${Object.entries(ESPECIAL).map(([k,v])=>`<button class="chip" onclick="ponerCena(${i},'${k}')">${v.e} ${v.n}</button>`).join("")}</div>
    ${sug.length?`<h4 class="mn-h">Con lo que hay en la nevera</h4><div class="mn-ops">${sug.map(item).join("")}</div>`:""}
    ${favs.length?`<h4 class="mn-h">Vuestras favoritas ❤️</h4><div class="mn-ops">${favs.map(item).join("")}</div>`:""}
    <div class="row" style="margin-top:12px">${actual?`<button class="sec" onclick="ponerCena(${i},'')">🗑️ Quitar</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};
window.MNbuscar = i => {
  const q = sinTilde($("#mnQ").value.trim()), box = $("#mnRes"); if(!q){ box.innerHTML = ""; return; }
  const r = todasLasRecetas().filter(x=>sinTilde(x.n).includes(q)).slice(0,8);
  box.innerHTML = `<div class="mn-ops">${r.map(x=>`<button class="mn-op" onclick="ponerCena(${i},'${enc(x.n)}')"><span>${x.e}</span><b>${esc(x.n)}</b><small>${x.t?x.t+" min":""}</small></button>`).join("")||`<div class="muted">Nada con ese nombre</div>`}</div>`;
};
window.ponerCena = (i, nEnc) => {
  const lun = lunesOff(); S.menus = S.menus || {}; const m = S.menus[lun] = {...menuDe(lun)};
  const n = decodeURIComponent(nEnc); if(n) m[i] = n; else delete m[i];
  cerrar(); guardar();
};

/* ---------- Lista de la compra de la semana ---------- */
window.compraSemana = () => {
  const lun = lunesOff(), m = menuDe(lun), juntos = {};
  Object.entries(m).forEach(([i,n])=>{ const r = receta(n); faltanDe(r).forEach(f=>{ const k = sinTilde(f); (juntos[k] = juntos[k] || {nom:f.charAt(0).toUpperCase()+f.slice(1), dias:[]}).dias.push(DIAS[i].slice(0,3)); }); });
  const ya = new Set(S.compras.filter(c=>!c.hecho).map(c=>sinTilde(c.nombre)));
  const lista = Object.entries(juntos).filter(([k])=>!ya.has(k));
  if(!Object.keys(m).length){ toast("Primero planead alguna cena 🙂"); return; }
  if(!lista.length){ toast("Tenéis todo o ya está en la lista 👍"); return; }
  abrir(`<h3 style="margin-top:0">🛒 Compra de la semana</h3><div class="muted" style="margin-bottom:8px">Lo que falta en la nevera para vuestro menú. Quita lo que no haga falta.</div>
    <div class="mn-lista">${lista.map(([k,x])=>`<label><input type="checkbox" checked data-n="${esc(x.nom)}"><span class="grow">${typeof emojiDe==="function"?emojiDe(x.nom)+" ":""}${esc(x.nom)}</span><small>${x.dias.join(", ")}</small></label>`).join("")}</div>
    <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="MNcomprar()">Añadir a la lista</button></div>`);
};
window.MNcomprar = () => {
  const ns = [...document.querySelectorAll('.mn-lista input:checked')].map(c=>c.dataset.n);
  ns.forEach(n=>S.compras.push({id:uid(), nombre:n, hecho:false, por:yo}));
  cerrar(); guardar(); toast(`🛒 ${ns.length} cosa${ns.length!==1?"s":""} a la lista`);
};

/* ---------- Vista ---------- */
V.menu = () => {
  const lun = lunesOff(), m = menuDe(lun), fin = fechaDia(lun,6);
  const f = d => new Date(d+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"});
  const planeadas = Object.keys(m).length;
  const faltanTot = new Set(Object.values(m).flatMap(n=>faltanDe(receta(n)).map(sinTilde))).size;
  return `
  <div class="mn-cab"><button class="ghost small" onclick="MNsem(-1)">‹</button><div class="grow"><small>${semOff===0?"Esta semana":semOff===1?"La semana que viene":semOff===-1?"La semana pasada":"Semana"}</small><b>${f(lun)} – ${f(fin)}</b></div><button class="ghost small" onclick="MNsem(1)">›</button></div>
  <div class="mn-prog"><i style="width:${planeadas/7*100}%"></i><span>${planeadas}/7 cenas planeadas</span></div>
  <div class="mn-dias">${DIAS.map((d,i)=>{ const n = m[i], r = n && receta(n), fd = fechaDia(lun,i), esHoy = fd===hoy(), falt = r ? faltanDe(r).length : 0;
    return `<div class="mn-dia${esHoy?" hoy":""}${r?"":" vacio"}" onclick="elegirCena(${i})">
      <div class="mn-f"><b>${d.slice(0,3)}</b><small>${new Date(fd+"T12:00").getDate()}</small></div>
      ${r?`<span class="mn-e">${r.e}</span><div class="grow"><b>${esc(r.n)}</b><small>${r.t?`⏱ ${r.t} min`:""}${falt?` · 🛒 faltan ${falt}`:r.especial?"":" · ✅ lo tenéis todo"}</small></div>${r.especial?"":`<button class="small ghost" onclick="event.stopPropagation();verReceta('${enc(r.n)}')">Ver</button>`}`
        :`<span class="mn-e mn-mas">＋</span><div class="grow"><b class="muted">¿Qué cenamos?</b></div>`}
    </div>`; }).join("")}</div>
  <div class="mn-acc"><button onclick="rellenarMenu()">✨ ${planeadas?"Completar":"Rellenar"} la semana</button><button class="sec" onclick="compraSemana()">🛒 Lista de la compra${faltanTot?` (${faltanTot})`:""}</button></div>
  ${planeadas?`<div class="row" style="justify-content:center;gap:8px;margin:6px 0 14px"><button class="small ghost" onclick="rellenarMenu(true)">🔀 Proponer otro menú</button><button class="small ghost" onclick="vaciarMenu()">🧹 Vaciar</button></div>`:""}
  <div class="muted" style="text-align:center;font-size:.78rem;margin-bottom:14px">Elige primero lo que ya tenéis en la nevera, vuestras favoritas y cosas rápidas entre semana 💡</div>`;
};
window.MNsem = k => { semOff = Math.max(-4, Math.min(4, semOff+k)); pintar(); };

/* ---------- Integración ---------- */
(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const i = (new Date().getDay()+6)%7, n = menuDe(lunesDe())[i], r = n && receta(n);
    if(r && new Date().getHours()>=12) a.push([r.e, `Hoy cenáis: ${r.n}`, r.especial ? "ir('menu')" : `verReceta('${enc(r.n)}')`]); }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('menu')"><span>🗓️</span><b>Menú semanal</b><small>${Object.keys(menuDe(lunesDe())).length}/7 cenas · lista automática</small></button>`);
  try{ if(vista==="menu") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.mn-cab{display:flex;align-items:center;gap:8px;background:#fff;border-radius:20px;padding:10px 12px;box-shadow:var(--sombra);margin-bottom:10px;text-align:center}
.mn-cab small{display:block;font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:var(--muted)}.mn-cab b{font-family:Fredoka,system-ui;font-size:1.1rem}
.mn-prog{position:relative;height:24px;border-radius:999px;background:#f1ebf6;overflow:hidden;margin-bottom:12px}
.mn-prog i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#ff7a8a,#f0508c,#7c5cff);border-radius:999px;transition:width .6s}
.mn-prog span{position:relative;display:block;text-align:center;font-size:.74rem;font-weight:800;line-height:24px;color:#1e1528;mix-blend-mode:multiply}
.mn-dias{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.mn-dia{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:10px 12px;box-shadow:var(--sombra);cursor:pointer;border:2px solid transparent;transition:transform .15s}
.mn-dia:active{transform:scale(.98)}.mn-dia.hoy{border-color:#f0508c;background:linear-gradient(90deg,#fff0f5,#fff)}
.mn-dia.vacio{background:#fbf8fd;box-shadow:none;border:2px dashed #e6dcef}
.mn-f{width:42px;text-align:center;flex:0 0 42px}.mn-f b{display:block;font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}.mn-f small{font-family:Fredoka,system-ui;font-size:1.3rem;font-weight:600}
.mn-e{font-size:2rem;width:48px;height:48px;border-radius:16px;background:#fff6ec;display:grid;place-items:center;flex:0 0 48px}
.mn-mas{background:none;color:var(--muted);font-size:1.6rem}
.mn-dia b{display:block;line-height:1.2}.mn-dia .grow small{font-size:.74rem;color:var(--muted)}
.mn-acc{display:flex;gap:8px}.mn-acc button{flex:1}
.mn-esp{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.mn-esp .chip{background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none;padding:6px 10px;font-size:.8rem;border-radius:999px}
.mn-h{margin:12px 0 6px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.mn-ops{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}
.mn-op{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;background:#fbf8fd;color:var(--ink);box-shadow:none;border-radius:14px;padding:8px 10px;border:1.5px solid #f0e9f5}
.mn-op span{font-size:1.4rem}.mn-op b{font-size:.82rem;line-height:1.15}.mn-op small{font-size:.68rem;color:var(--muted)}
.mn-lista{max-height:50vh;overflow:auto}.mn-lista label{display:flex!important;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3edf6;font-weight:600}
.mn-lista input{width:20px;height:20px;accent-color:#f0508c;margin:0;flex:0 0 20px}.mn-lista small{color:var(--muted);font-size:.72rem}
`; document.head.appendChild(st);
})();
