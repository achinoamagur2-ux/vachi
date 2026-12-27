/* =====================================================================
   Vachi · Radar de planes (Achi, 25 dic: "no importa cuántas cosas hayamos
   elegido en intereses, la IA busca cada una, piensa de verdad el
   presupuesto, nos da opciones reales, actuales y muy variadas, y nos
   estudia").
   - Cada gusto (de las dos, también los "otros" escritos a mano) se busca
     por separado en Google Eventos, Ticketmaster y la Agenda cultural
     (Worker /eventos) y aquí se ve gusto a gusto cuánto ha encontrado.
   - Cuenta real por persona: entrada + metro + lo típico que se gasta allí,
     comparado con vuestro presupuesto.
   - Encaja con vuestros ratos libres (quién está libre y cuándo) y el tiempo.
   - Variedad: no repite sitio, día ni tipo de plan.
   - La IA (Worker /radar) lo estudia todo y elige; si no llega, lo hace
     el móvil con las mismas reglas.
   - "Lo que Vachi sabe de vosotras": aprende de lo que tocáis, guardáis,
     buscáis, votáis y valoráis (S.planClics, S.planBusq, S.planFav…).
   ===================================================================== */
(function(){
const A = () => window.H2api;
const PERS = ["Vale","Achi"];
const yoQ = () => (typeof yo!=="undefined" && (yo==="Vale"||yo==="Achi")) ? yo : null;
const cl = (v,a,b) => Math.max(a, Math.min(b, v));
const norm = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const eur = n => (Math.round(n*100)/100).toFixed(n%1 ? 2 : 0).replace(".",",")+" €";
const DLN = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
function ase(){ S.planVotos = S.planVotos || {Vale:{},Achi:{}}; PERS.forEach(q=>S.planVotos[q] = S.planVotos[q]||{});
  S.planClics = S.planClics || []; S.planBusq = S.planBusq || []; S.planFav = S.planFav || []; S.planHist = S.planHist || []; S.planNo = S.planNo || []; }

/* ---------- lo típico que se gasta además de la entrada (por persona) ---------- */
const EXTRA = { comer:[18,"cenar o comer algo"], vino:[12,"una copa o la cata"], cafe:[5,"un café y algo dulce"], conciertos:[7,"un par de bebidas"], comedia:[5,"una bebida"],
  teatro:[3,"algo al salir"], cine:[4,"palomitas"], baile:[5,"una bebida"], mercados:[8,"algún capricho"], museos:[4,"un café después"], arte:[4,"un café después"],
  playa:[4,"algo fresquito"], senderismo:[3,"agua y algo para picar"], naturaleza:[3,"un helado"], spa:[0,""], juegos:[6,"una bebida en el bar de juegos"], tech:[0,""], ciencia:[2,"un café"] };
const extraDe = gid => EXTRA[gid] || [4,"algo de picar"];
const METRO = 2.55;   // billete sencillo TMB 2025-26 (zona 1)

/* ---------- el perfil: lo que Vachi ha aprendido ---------- */
function perfil(){
  ase(); const api = A(); const gs = api ? api.gustosTodos() : [];
  const pesos = {}; gs.forEach(id=>{ pesos[id] = PERS.reduce((s,q)=>s + (+(S.planVotos[q][id]||0)), 0); });
  S.planClics.forEach(c=>{ if(c.g) pesos[c.g] = (pesos[c.g]||0) + (c.k==="fav"||c.k==="add" ? .6 : c.k==="ver" ? .25 : 0); });
  const precios = S.planClics.filter(c=>c.pr!=null && (c.k==="fav"||c.k==="add"||c.k==="ver")).map(c=>c.pr).sort((a,b)=>a-b);
  const med = precios.length>=3 ? precios[Math.floor(precios.length/2)] : null;
  const horas = {manana:0,tarde:0,noche:0}; const dias = {finde:0,semana:0};
  S.planClics.forEach(c=>{ if(c.h!=null) horas[c.h<14?"manana":c.h<20?"tarde":"noche"]++; if(c.f){ const d = new Date(c.f+"T12:00").getDay(); dias[d===0||d>=5?"finde":"semana"]++; } });
  S.planHist.forEach(h=>{ const n = h.nota ? Object.values(h.nota).filter(x=>x) : []; if(!n.length) return; const m = n.reduce((a,b)=>a+b,0)/n.length;
    if(h.hobby) pesos[h.hobby] = (pesos[h.hobby]||0) + (m-3)*.5; });
  const zonas = {}; S.planClics.forEach(c=>{ if(c.lugar) zonas[c.lugar] = (zonas[c.lugar]||0) + 1; });
  const top = Object.entries(pesos).filter(([,v])=>v>0.3).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id])=>id);
  const no = Object.entries(pesos).filter(([,v])=>v<-0.6).sort((a,b)=>a[1]-b[1]).slice(0,4).map(([id])=>id);
  const tH = Object.entries(horas).sort((a,b)=>b[1]-a[1]), tD = dias.finde+dias.semana;
  // lo que buscáis mucho y no está en vuestros gustos
  const cuenta = {}; S.planBusq.forEach(b=>norm(b.q).split(/\s+/).filter(w=>w.length>3).forEach(w=>{ cuenta[w] = (cuenta[w]||0) + 1; }));
  const yaGustos = new Set(gs.map(id=>norm((api?.Hd(id)||{}).n||id.replace(/^o:/,""))));
  const ideas = Object.entries(cuenta).filter(([w,n])=>n>=2 && ![...yaGustos].some(g=>g.includes(w)||w.includes(g)) && !/^(gratis|barato|hoy|manana|finde|semana|noche|tarde|sabado|domingo|barcelona)$/.test(w)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([w])=>w);
  return { pesos, top, no, precio:med, hora: tH[0][1]>=3 ? tH[0][0] : null, finde: tD>=4 ? dias.finde/tD : null,
    zonas: Object.entries(zonas).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([z])=>z), ideas, datos: S.planClics.length + S.planHist.filter(h=>h.nota).length + Object.values(S.planVotos.Vale).length + Object.values(S.planVotos.Achi).length };
}
function clic(k, e, gid){ ase(); const api = A(); const hr = api && e ? api.horaDe(e) : null;
  S.planClics.push({ k, t:String(e?.t||"").slice(0,60), g:gid||e?.gid||"", pr: api&&e ? api.precioDe(e) : null, h:hr, f:e?.i||"", lugar:String(e?.lugar||"").slice(0,40), en:Date.now() });
  S.planClics = S.planClics.slice(-150); }
window.RDclic = clic;

/* ---------- candidatos por gusto ---------- */
function deQuien(id){ return PERS.filter(q=>A().gustosDe(q).includes(id)); }
function candidatosDe(id){
  const api = A(), h = api.Hd(id); if(!h) return [];
  const hoyF = api.fechaMas(0), fin = api.fechaMas(21);
  return api.agenda.filter(e=>e.t && !e.inf && !e.ag && !e.est && e.f>=hoyF && e.i<=fin && (e.gid===id || api.encaja(e, h)));
}
function fuentesDe(lista){ const f = {}; lista.forEach(e=>{ const k = e.fuente||"Agenda"; f[k] = (f[k]||0)+1; }); return f; }
// ¿en qué rato libre encaja? (quién está libre ese día a esa hora)
function encajeLibre(e, quien){
  const api = A(), hoyF = api.fechaMas(0);
  const slots = api.huecos(21).filter(s=>s.fecha>=e.i && s.fecha<=e.f && s.fecha>=hoyF);
  const ok = slots.filter(s=> api.caeEn(e, s.fecha, s.f[3], s.f[4]));
  const quienes = quien.length===2 ? ok.filter(s=>s.para==="Ambas") : ok.filter(s=>s.para==="Ambas" || s.para===quien[0]);
  const s = quienes[0] || null; if(!s) return null;
  return { s, txt:`${api.cuandoTxt(s.fecha)} ${s.f[2].toLowerCase()} · ${s.para==="Ambas"?"las dos":"solo "+s.para}` };
}
function distDe(e){ const c = S.casaPos; if(!c || !e.lat || !e.lon) return null; return A().distKm(c.lat, c.lon, e.lat, e.lon)*1.25; }
/* cuenta por persona: entrada + metro + lo típico */
function cuenta(e, gid){
  const api = A(), pr = api.precioDe(e), [ex, exT] = extraDe(gid), km = distDe(e);
  const metro = km==null ? (e.lat||e.lugar ? 2*METRO : 0) : km>1.6 ? 2*METRO : 0;
  const partes = []; let total = 0;
  if(pr!=null){ total += pr; partes.push(pr===0 ? "entrada gratis" : `entrada ${eur(pr)}`); } else partes.push("entrada sin precio publicado");
  if(metro){ total += metro; partes.push(`metro ida y vuelta ${eur(metro)}${km==null?" (si está lejos)":""}`); } else if(km!=null) partes.push("se va andando");
  if(ex){ total += ex; partes.push(`${exT} ~${eur(ex)}`); }
  const p = api.presu();
  const estado = p==null || p>=999 ? "sin" : pr==null ? "?" : total <= p ? "si" : total <= p*1.2 ? "justo" : "se_pasa";
  return { total, partes, estado, conocido: pr!=null };
}
/* puntuación: afinidad aprendida + presupuesto + rato libre + tiempo + cercanía + pronto + calidad + novedad */
function puntuar(e, gid, quien, pf){
  const api = A(); let s = 1;
  s += cl((pf.pesos[gid]||0)*.35, -2, 2);
  const c = cuenta(e, gid); s += c.estado==="si" ? 1 : c.estado==="justo" ? .2 : c.estado==="se_pasa" ? -2 : c.estado==="?" ? -.2 : 0;
  if(pf.precio!=null && c.conocido) s += c.total <= pf.precio*1.3 ? .3 : -.3;
  const lib = encajeLibre(e, quien); s += lib ? 1.4 : -.8;
  const hr = api.horaDe(e); if(pf.hora && hr!=null) s += (pf.hora==="manana" && hr<14) || (pf.hora==="tarde" && hr>=14 && hr<20) || (pf.hora==="noche" && hr>=20) ? .4 : 0;
  if(lib && api.lluviaEn){ const t = api.lluviaEn(lib.s.fecha, lib.s.f); const h = api.Hd(gid); if(t && t.lluvia>=60 && h && h.out) s -= 1.5; }
  const km = distDe(e); if(km!=null) s += km<2 ? .4 : km>12 ? -.6 : 0;
  const dias = (new Date(e.i+"T12:00") - new Date(api.fechaMas(0)+"T12:00"))/864e5; s += dias<=7 ? .4 : dias>14 ? -.3 : 0;
  if(e.img) s += .15; if(e.lugar) s += .1;
  if(S.planNo.includes(String(e.t||"").toLowerCase().replace(/\s+/g," ").slice(0,60))) s -= 5;
  if(S.planClics.some(x=>x.k==="ver" && x.t===String(e.t).slice(0,60))) s -= .2;   // ya lo visteis: que salga algo nuevo
  return { s, c, lib };
}
/* variedad: no repetir sitio, día ni título parecido */
function variado(lista, n, usados){
  const out = [];
  for(const x of lista){ if(out.length>=n) break;
    const k = norm(x.e.t).slice(0,22), l = norm(x.e.lugar), d = x.e.i;
    if(usados.t.has(k) || (l && usados.l.get(l)>=2)) continue;
    if(out.some(o=>o.e.i===d) && lista.length>n*2) continue;
    out.push(x); usados.t.add(k); if(l) usados.l.set(l, (usados.l.get(l)||0)+1); }
  return out;
}
function radarLocal(){
  const api = A(), pf = perfil(), usados = { t:new Set(), l:new Map() }, res = [];
  const gs = api.gustosTodos().filter(id=>id!=="series");
  gs.sort((a,b)=>candidatosDe(a).length - candidatosDe(b).length);   // los que tienen menos, primero: que no se queden sin plan
  gs.forEach(id=>{ const quien = deQuien(id); const cs = candidatosDe(id).map(e=>({ e, g:id, ...puntuar(e, id, quien, pf) })).sort((a,b)=>b.s-a.s);
    res.push({ id, quien, total: cs.length, fuentes: fuentesDe(cs.map(x=>x.e)), top: variado(cs, 3, usados), todos: cs }); });
  return res.sort((a,b)=>(pf.pesos[b.id]||0)-(pf.pesos[a.id]||0) || b.top.length-a.top.length);
}

/* ---------- la IA lo piensa ---------- */
let RD = { ia:null, cargando:false, abierto:{}, err:"" };
try{ const v = JSON.parse(localStorage.getItem("vachi-radar-ia")||"null"); if(v && v.d===fechaLocal(new Date())) RD.ia = v; }catch(e){}
function firma(){ const api = A(); return api.gustosTodos().sort().join(",")+"|"+api.presu()+"|"+(api.agenda.length); }
window.RDpensar = async ()=>{
  const api = A(); if(!api) return; if(!api.SRV){ toast("Hace falta el servidor de Vachi (publicar.py)"); return; }
  const loc = radarLocal(); if(!loc.some(g=>g.total)){ toast("Aún no tengo eventos: elegid ciudad y esperad a que cargue la agenda"); return; }
  RD.cargando = true; RD.err = ""; repintar();
  const cands = [], idx = [];
  const porGusto = Math.max(2, Math.floor(90 / Math.max(1, loc.filter(g=>g.total).length)));
  loc.forEach(g=>g.todos.slice(0, porGusto).forEach(x=>{ if(cands.length>=90) return; const hr = api.horaDe(x.e);
    idx.push(x); cands.push({ g:g.id, que:x.e.t, cuando:`${api.cuandoTxt(x.e.i)}${x.e.i!==api.fechaMas(0)&&x.e.i!==api.fechaMas(1)?" "+x.e.i.slice(8)+"/"+x.e.i.slice(5,7):""}${hr!=null?" "+Math.floor(hr)+":"+String(Math.round(hr%1*60)).padStart(2,"0"):""}${x.lib?" (libres: "+x.lib.txt+")":" (no coincide con rato libre)"}`,
      sitio:x.e.lugar||"", entrada: api.precioDe(x.e)==null ? "?" : api.precioDe(x.e)+" €", extra: extraDe(g.id)[1] ? `${extraDe(g.id)[1]} ~${extraDe(g.id)[0]} €` : "", dist: distDe(x.e)!=null ? distDe(x.e).toFixed(1)+" km" : "", fuente:x.e.fuente||"Agenda" }); }));
  const pf = perfil(), Hd = id => (api.Hd(id)||{}).n || id;
  const p = api.presu();
  const cuerpo = { hogar:api.HOG, ciudad:S.ciudad?.nom||"", hoy:`${DLN[new Date().getDay()]} ${fechaLocal(new Date())}`, presupuesto: p==null ? "no lo han dicho" : p>=999 ? "da igual" : p===0 ? "solo gratis" : `hasta ${p} € por persona`,
    gustos: loc.map(g=>({ id:g.id, n:Hd(g.id), de: g.quien.length===2 ? "las dos" : g.quien[0]||"" })),
    perfil: { les_encanta: pf.top.map(Hd), no_les_va: pf.no.map(Hd), gasto_habitual: pf.precio!=null ? pf.precio+" €" : "aún no lo sé", hora_favorita: pf.hora||"aún no lo sé", prefieren_finde: pf.finde!=null ? Math.round(pf.finde*100)+"%" : "?", sitios: pf.zonas,
      valoraciones: S.planHist.filter(h=>h.nota).slice(-6).map(h=>`${h.tit}: ${Object.values(h.nota).join("/")}⭐`) },
    candidatos: cands };
  try{ const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 45000);
    const r = await fetch(api.SRV+"/radar", { method:"POST", signal:ctl.signal, headers:{"Content-Type":"application/json"}, body: JSON.stringify(cuerpo) }); clearTimeout(to);
    const j = await r.json(); if(!r.ok || !j.elecciones) throw new Error(j.error||"no");
    const el = j.elecciones.map(x=>({ ...x, ev: idx[x.i] && idx[x.i].e })).filter(x=>x.ev).map(x=>({ g:x.g, porque:x.porque, cuenta:x.cuenta, encaja:x.encaja, e:{ t:x.ev.t, i:x.ev.i, f:x.ev.f, lugar:x.ev.lugar, url:x.ev.url, img:x.ev.img, fuente:x.ev.fuente, pr:api.precioDe(x.ev), hh:x.ev.hh, h:x.ev.h, p:x.ev.p, lat:x.ev.lat, lon:x.ev.lon, gid:x.ev.gid, k:x.ev.k, sem:x.ev.sem, fx:x.ev.fx, venta:x.ev.venta } }));
    RD.ia = { d:fechaLocal(new Date()), f:firma(), lectura:j.lectura||"", aprendido:j.aprendido||[], el, modelo:j.modelo||"" };
    try{ localStorage.setItem("vachi-radar-ia", JSON.stringify(RD.ia)); }catch(e){}
    toast("🧠 Listo: Vachi ha pensado vuestros planes");
  }catch(e){ RD.err = String(e.message)==="limite" ? "Hoy ya pensé muchas veces: mañana más 😉. Abajo tenéis lo que he elegido yo." : "No llegué a la IA ahora mismo; abajo tenéis lo que he elegido aquí con las mismas reglas."; }
  RD.cargando = false; repintar();
};

/* ---------- pintar ---------- */
const ESTADO = { si:["✅","dentro del presupuesto"], justo:["🟡","justo de presupuesto"], se_pasa:["⚠️","se pasa del presupuesto"], "?":["❔","precio por confirmar"], sin:["",""] };
function tarjetaPlan(x, ia){
  const api = A(), e = x.e, hr = api.horaDe(e), c = x.c || cuenta(e, x.g), lib = x.lib !== undefined ? x.lib : encajeLibre(e, deQuien(x.g));
  const estK = c.conocido || !ia?.encaja ? c.estado : ia.encaja, est = ESTADO[estK] || ESTADO.sin, km = distDe(e);
  const dia = e.i < api.fechaMas(0) ? api.fechaMas(0) : e.i;
  const t = lib && api.lluviaEn ? api.lluviaEn(lib.s.fecha, lib.s.f) : null;
  const j = encodeURIComponent(JSON.stringify({ t:e.t, i:e.i, f:e.f, lugar:e.lugar, url:e.url, pr:api.precioDe(e), hh:e.hh, gid:x.g, lat:e.lat, lon:e.lon, k:e.k, venta:e.venta }));
  const fav = (S.planFav||[]).some(f=>f.t===e.t && f.i===e.i);
  return `<div class="rd-p">${e.img?`<img src="${esc(e.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:""}
    <div class="rd-pc"><b>${esc(e.t)}</b>
      <small>${esc(api.cuandoTxt(dia))}${dia!==api.fechaMas(0)&&dia!==api.fechaMas(1)?" "+(+dia.slice(8))+"/"+(+dia.slice(5,7)):""}${hr!=null&&e.i===e.f?" · "+Math.floor(hr)+":"+String(Math.round(hr%1*60)).padStart(2,"0"):""}${e.i!==e.f?` · hasta el ${+e.f.slice(8)}/${+e.f.slice(5,7)}`:""}${e.lugar?" · "+esc(e.lugar):""}</small>
      ${ia?.porque?`<p class="rd-porque">🧠 ${esc(ia.porque)}</p>`:""}
      <div class="rd-cuenta">${est[0]?`<span class="rd-e ${estK}">${est[0]} ${est[1]}</span>`:""}<span>💶 ≈ ${eur(c.total)} por persona</span><small>${esc(c.partes.join(" + "))}</small></div>
      <div class="rd-tags">${api.marcas(e)}${lib?`<span class="ok">🕒 ${esc(lib.txt)}</span>`:`<span class="no">🕒 no coincide con un rato libre</span>`}${t?`<span>${t.lluvia>=50?"🌧️":"☀️"} ${t.temp}°</span>`:""}${km!=null?`<span>${km<1.6?"🚶":"🚇"} ${km.toFixed(1)} km</span>`:""}<span class="fu">${esc(e.fuente||"Agenda cultural")}</span></div>
      <div class="rd-acc">${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener" onclick="RDver('${j}')">🔗 Ver</a>`:""}<a href="#" onclick="RDfav('${j}');return false">${fav?"❤️ Guardado":"🤍 Guardar"}</a><a href="#" onclick="RDcal('${j}');return false">📅 Calendario</a><a href="#" onclick="RDno('${j}');return false">🙅 No</a></div>
    </div></div>`;
}
function radarHTML(){
  const api = A(); if(!api) return "";
  const gs = api.gustosTodos().filter(id=>id!=="series");
  if(!gs.length) return `<div class="card rd"><h2>🧠 Radar Vachi</h2><div class="muted">Elegid vuestros gustos abajo (todos los que queráis) y buscaré planes reales para cada uno.</div></div>`;
  if(!S.ciudad) return `<div class="card rd"><h2>🧠 Radar Vachi</h2><div class="muted">Elegid vuestra ciudad abajo y empiezo a buscar para vuestros ${gs.length} gustos.</div></div>`;
  const loc = radarLocal(), p = api.presu();
  const conPlan = loc.filter(g=>g.total).length, totalEv = api.agenda.length;
  const iaVale = RD.ia && RD.ia.el?.length ? RD.ia : null;
  const iaDe = id => iaVale ? iaVale.el.filter(x=>x.g===id) : [];
  const chip = g => { const h = api.Hd(g.id)||{e:"⭐",n:g.id}, det = Object.entries(g.fuentes).map(([k,n])=>`${k} ${n}`).join(" · ");
    return `<button class="rd-g${g.total?"":" cero"}${RD.abierto[g.id]?" on":""}" onclick="RDabrir('${g.id}')" title="${esc(det)}">${h.e} ${esc(h.n)} <b>${g.total}</b></button>`; };
  const bloque = g => { const h = api.Hd(g.id)||{e:"⭐",n:g.id}, ia = iaDe(g.id);
    const lista = ia.length ? ia.map(x=>tarjetaPlan({ e:x.e, g:g.id }, x)) : g.top.map(x=>tarjetaPlan(x));
    const vacio = !g.total ? `<div class="muted rd-vacio">Esta semana no hay eventos de ${esc(h.n.toLowerCase())}. <a href="https://www.google.com/search?q=${encodeURIComponent(api.consultaDe(g.id)||h.n)}" target="_blank" rel="noopener">Buscar sitios en Google</a> · <a href="https://www.google.com/maps/search/${encodeURIComponent((h.n)+" "+(S.ciudad?.nom||""))}" target="_blank" rel="noopener">Ver en el mapa</a></div>` : "";
    return `<div class="rd-b"><div class="rd-bh"><span>${h.e}</span><b>${esc(h.n)}</b><small>${g.quien.length===2?"💞 de las dos":"de "+esc(g.quien[0]||"")} · ${g.total} encontrados</small></div>${lista.join("")}${vacio}
      ${g.total>3?`<a href="#" class="rd-mas" onclick="RDbuscar('${g.id}');return false">Ver los ${g.total} en el buscador →</a>`:""}</div>`; };
  const abiertos = loc.filter(g=>RD.abierto[g.id]);
  const mostrar = abiertos.length ? abiertos : loc.filter(g=>g.total).slice(0, 4);
  return `<div class="card rd" id="rdCard"><div class="rd-h"><h2>🧠 Radar Vachi</h2><small>${gs.length} gustos · ${totalEv} planes reales en ${esc(S.ciudad.nom)}</small></div>
    ${api.fuentesEstadoHTML()}
    <div class="rd-gs">${loc.map(chip).join("")}</div>
    <div class="rd-res">${conPlan}/${loc.length} gustos con planes esta semana${loc.length-conPlan?` · ${loc.length-conPlan} sin eventos (os doy sitios)`:""}</div>
    ${p==null?`<div class="rd-aviso">💶 Decidme el presupuesto por persona (arriba en planes) y haré las cuentas de verdad.</div>`:""}
    <button class="rd-ia" onclick="RDpensar()" ${RD.cargando?"disabled":""}>${RD.cargando?"🧠 Estudiando vuestros gustos, presupuesto y ratos libres…":iaVale?"🧠 Volver a pensarlo con lo último":"🧠 Que Vachi lo piense con IA"}</button>
    ${RD.err?`<div class="rd-aviso">${esc(RD.err)}</div>`:""}
    ${iaVale?`<div class="rd-lect"><b>Lo que veo</b><p>${esc(iaVale.lectura)}</p>${iaVale.aprendido?.length?`<ul>${iaVale.aprendido.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`:""}</div>`:""}
    ${mostrar.map(bloque).join("")}
    <div class="muted rd-pie">Toca un gusto para ver sus planes. Todo es real y de ahora: si algo ya no está, decid 🙅 y aprendo.</div></div>`;
}
function perfilHTML(){
  const api = A(); if(!api) return ""; const pf = perfil(), Hd = id => api.Hd(id)||{e:"⭐",n:id};
  const nivel = pf.datos<5 ? "Acabo de empezar a conoceros" : pf.datos<20 ? "Ya os voy conociendo" : pf.datos<60 ? "Os conozco bastante bien" : "Os conozco de memoria 💞";
  const pct = Math.min(100, Math.round(pf.datos/60*100));
  const fila = (t, v) => v ? `<div class="rd-pf-f"><span>${t}</span><b>${v}</b></div>` : "";
  return `<div class="card rd-pf"><h2>🔍 Lo que Vachi sabe de vosotras</h2>
    <div class="rd-pf-n"><span>${nivel}</span><i><u style="width:${pct}%"></u></i></div>
    ${fila("Os encanta", pf.top.map(id=>Hd(id).e+" "+esc(Hd(id).n)).join(" · "))}
    ${fila("No os va tanto", pf.no.map(id=>Hd(id).e+" "+esc(Hd(id).n)).join(" · "))}
    ${fila("Soléis gastar", pf.precio!=null ? `~${eur(pf.precio)} de entrada` : "")}
    ${fila("Vuestra hora", pf.hora ? {manana:"🌅 por la mañana",tarde:"☀️ por la tarde",noche:"🌙 por la noche"}[pf.hora] : "")}
    ${fila("Cuándo salís", pf.finde!=null ? (pf.finde>.6?"🎉 sobre todo el finde":pf.finde<.4?"📅 también entre semana":"⚖️ finde y entre semana") : "")}
    ${fila("Sitios que miráis", pf.zonas.map(esc).join(" · "))}
    ${pf.ideas.length?`<div class="rd-pf-i">Buscáis mucho ${pf.ideas.map(w=>`<button class="chip" onclick="RDgusto('${esc(w)}')">＋ ${esc(w)}</button>`).join("")} ¿Lo añado a tus gustos?</div>`:""}
    <div class="muted" style="font-size:12px;margin-top:6px">Aprendo de lo que abrís, guardáis, buscáis, de 👍/👎 y de las ⭐ de "¿qué tal fue?". ${pf.datos?`<a href="#" onclick="RDolvidar();return false">Empezar de cero</a>`:""}</div></div>`;
}
function repintar(){ const el = document.getElementById("rdCard"); if(el){ el.outerHTML = radarHTML(); } }
window.RDrepintar = repintar;
window.RDapi = { encajeLibre, cuenta, distDe, perfil };
window.RDabrir = id=>{ RD.abierto[id] = !RD.abierto[id]; repintar(); };
const de = j => { try{ return JSON.parse(decodeURIComponent(j)); }catch(e){ return null; } };
window.RDver = j=>{ const e = de(j); if(e){ clic("ver", e, e.gid); guardar(); } };
window.RDfav = j=>{ const e = de(j); if(!e) return; ase(); const i = S.planFav.findIndex(f=>f.t===e.t && f.i===e.i);
  if(i>=0){ S.planFav.splice(i,1); toast("Quitado de guardados"); } else { S.planFav.push({ ...e, por:yoQ()||"", en:Date.now() }); S.planFav = S.planFav.slice(-60); clic("fav", e, e.gid); toast(`❤️ Guardado${yoQ()?" (lo verá "+(yoQ()==="Vale"?"Achi":"Vale")+")":""}`); }
  guardar(); repintar(); window.BQ_set && document.getElementById("ppBusca") && BQ_set("n", 30); };
window.RDno = j=>{ const e = de(j); if(!e) return; ase(); const k = String(e.t||"").toLowerCase().replace(/\s+/g," ").slice(0,60); if(!S.planNo.includes(k)) S.planNo.push(k);
  const q = yoQ(); if(q && e.gid) S.planVotos[q][e.gid] = cl((S.planVotos[q][e.gid]||0) - .4, -6, 6); guardar(); repintar(); toast("Vale, no os lo vuelvo a enseñar"); };
window.RDcal = j=>{ const e = de(j); if(!e) return; clic("add", e, e.gid); if(e.i < A().fechaMas(0)) e.i = A().fechaMas(0);   // una expo que empezó hace meses va a hoy, no al pasado
  const d = e.i.replace(/-/g,""), hh = (e.hh||"").match(/^(\d{1,2}):(\d{2})/);
  const fechas = hh ? `${d}T${hh[1].padStart(2,"0")}${hh[2]}00/${d}T${String(Math.min(23,+hh[1]+2)).padStart(2,"0")}${hh[2]}00` : `${d}/${(()=>{ const x = new Date(e.i+"T12:00"); x.setDate(x.getDate()+1); return fechaLocal(x).replace(/-/g,""); })()}`;
  S.eventos = S.eventos || []; const titulo = String(e.t).slice(0,60); if(!S.eventos.some(x=>x.fecha===e.i && x.titulo===titulo)) S.eventos.push({ id:uid(), titulo, fecha:e.i, emoji:"🎟️", nota:[e.lugar, e.url].filter(Boolean).join(" · ").slice(0,300) });
  guardar(); toast("📅 En vuestros planes de Vachi. Abro Google Calendar por si lo queréis allí también");
  window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.t)}&dates=${fechas}&details=${encodeURIComponent((e.url||"")+"\n\nPlan de Vachi 💞")}&location=${encodeURIComponent(e.lugar||"")}&ctz=Europe/Madrid`, "_blank", "noopener"); };
window.RDbuscar = id=>{ const h = A().Hd(id); const el = document.getElementById("ppQ"); if(!el || !h) return; const w = (h.kw||[])[0] || h.n; el.value = w; window.BQ_q && BQ_q(w); el.scrollIntoView({ behavior:"smooth", block:"center" }); };
window.RDgusto = w=>{ const q = yoQ(); if(!q) return; const g = S.gustos[q]; g.otros = [g.otros, w].filter(Boolean).join(", "); guardar(); toast(`⭐ «${w}» añadido a tus gustos: ya lo busco`); A().cargarTodo(true).then(()=>{ pintar(); }); };
window.RDolvidar = ()=>{ S.planClics = []; S.planBusq = []; PERS.forEach(q=>S.planVotos[q] = {}); guardar(); pintar(); toast("Empezamos de cero 🌱"); };


/* ---------- 📅 Vuestra semana: automático (Achi, 25 dic: "el buscador con nuestro horario: cuando una o las dos
   estamos libres y con nuestros intereses; si es por separado, solo los suyos; si juntas, los de las dos; avisos y
   en la app, solo cosas que hay en la ciudad"). Sin escribir nada: lee los ratos libres de los próximos 7 días y
   pone eventos REALES de la ciudad para cada uno. ---------- */
let AUTO = { lista:[], abiertos:{} };
function semana(){
  const api = A(); if(!api || !api.agenda.length) return [];
  const pf = perfil(), usados = new Set(), veces = {}, out = [];
  api.huecos(7).forEach(s=>{
    const gs = api.gustosPara(s.para);
    const evs = api.eventosAgenda(s.fecha, s.f, gs).filter(p=>!S.planNo.includes(String(p.tit||"").toLowerCase().replace(/\s+/g," ").slice(0,60)));
    const quien = s.para==="Ambas" ? PERS : [s.para];
    const pts = evs.map(p=>{ const e = p.ev || { t:p.tit, i:s.fecha, f:s.fecha, lugar:p.donde, url:p.url, img:p.img, lat:p.lat, lon:p.lon };
      const c = cuenta(e, p.h?.id); let v = p.score + cl((quien.reduce((a,q)=>a+(+(S.planVotos[q][p.h?.id]||0)),0))*.3, -2, 2);
      v += c.estado==="si" ? .6 : c.estado==="se_pasa" ? -2 : 0; if(usados.has(p.tit)) v -= 3; v -= .3*Math.min(3, veces[p.h?.id]||0);   // que la semana no sea siempre el mismo tipo de plan
      if(e.img) v += .1;
      return { p, e, c, v }; }).sort((a,b)=>b.v-a.v);
    if(pts[0]){ usados.add(pts[0].p.tit); const g = pts[0].p.h?.id; veces[g] = (veces[g]||0)+1; }
    out.push({ s, quien, gs, top: pts.slice(0,3), total: pts.length });
  });
  return out;
}
window.RDsemana = semana;
function semanaHTML(){
  const api = A(); if(!api) return "";
  const gsT = api.gustosTodos();
  const libres = api.huecos(7);
  let cuerpo;
  if(!S.ciudad) cuerpo = `<div class="muted">Elegid vuestra ciudad abajo, en "Lo que nos gusta", y empiezo.</div>`;
  else if(!gsT.length) cuerpo = `<div class="muted">Marcad vuestros gustos abajo (cada una los suyos) y os busco planes.</div>`;
  else if(!libres.length) cuerpo = `<div class="muted">No tenéis ratos libres marcados esta semana. Tocad arriba, en "Nuestra semana", cuándo estáis libres y busco 👆</div>`;
  else if(!api.agenda.length) cuerpo = `<div class="muted">Buscando lo que hay en ${esc(S.ciudad.nom)}…</div>${api.fuentesEstadoHTML()}`;
  else { const sem = semana(), vacios = []; AUTO.lista = [];
    cuerpo = sem.map((x,k)=>{ const s = x.s, quien = s.para==="Ambas" ? "💞 Libres las dos · gustos de las dos" : `🌿 Libre ${s.para} · solo sus gustos`;
      const cab = `<div class="sm-cab"><b>${esc(api.cuandoTxt(s.fecha))} ${s.f[1]} ${esc(s.f[2].toLowerCase())}</b><small>${quien}</small></div>`;
      if(!x.top.length){ vacios.push(`<span>${esc(api.cuandoTxt(s.fecha))} ${s.f[1]}</span>`); return ""; }
      const ver = AUTO.abiertos[k] ? x.top : x.top.slice(0,1);
      return `<div class="sm-slot">${cab}${ver.map(o=>{ const i = AUTO.lista.push({ o, s })-1, e = o.e, p = o.p, est = ESTADO[o.c.estado]||ESTADO.sin;
          return `<div class="sm-ev">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:`<span class="sm-emo">${p.h?.e||"🎟️"}</span>`}
            <div class="sm-c"><b>${esc(p.tit)}</b>${api.marcas(e)}<small>${[p.hora,p.donde].filter(Boolean).map(esc).join(" · ")}</small>
            <small><span class="sm-g">${p.h?.e||""} ${esc(p.h?.n||"")}</span> ${api.precioTxt(api.precioDe(e))}${api.presu()!=null&&api.presu()<999?` · ≈ ${eur(o.c.total)} p.p. ${est[0]}`:""}</small>
            <div class="sm-acc">${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener" onclick="SMclic(${i},'ver')">🔗 Entradas</a>`:""}<a href="#" onclick="SMplan(${i});return false">✨ Salida completa</a><a href="#" onclick="SMfav(${i});return false">🤍 Guardar</a><a href="#" onclick="SMno(${i});return false">🙅</a></div></div></div>`; }).join("")}
        ${x.total>1?`<a href="#" class="sm-mas" onclick="SMmas(${k});return false">${AUTO.abiertos[k]?"Ver menos":`Ver ${Math.min(2,x.total-1)} ${x.total>2?"opciones":"opción"} más`}</a>`:""}</div>`; }).join("");
    if(vacios.length) cuerpo += `<div class="sm-vacios"><b>🔍 ${vacios.length} rato${vacios.length>1?"s":""} libre${vacios.length>1?"s":""} sin nada que encaje todavía</b><small>Lo sigo vigilando: si se publica algo con vuestros gustos${api.presu()!=null&&api.presu()<999?" y vuestro presupuesto":""}, aparece aquí y os aviso.</small><div>${vacios.join("")}</div></div>`; }
  const fr = S.planesFrec || "nuevo", nv = window.H2novedades || {}, hoyF = api.fechaMas(0);
  const nov = (nv.lista||[]).filter(n=>n.i>=hoyF || (n.f||n.i)>=hoyF).slice(0,5);
  const hace = nv.ultima ? Math.max(1, Math.round((Date.now()-nv.ultima)/60000)) : null;
  const novH = `<div class="sm-nov"><div class="sm-nov-h"><b>🆕 Lo nuevo que ha encontrado Vachi</b><small>${hace!=null?`Miró hace ${hace<60?hace+" min":Math.round(hace/60)+" h"}`:api.SRV?"Todavía no ha mirado":"Hace falta publicar el servidor"}</small></div>
    ${nov.length ? nov.map(n=>`<div class="sm-nv"><span>${esc((api.Hd(n.gid)||{}).e||"🎟️")}</span><div><b>${esc(n.t)}</b><small>${esc(api.cuandoTxt(n.fecha||n.i))}${(n.fecha||n.i)>api.fechaMas(6)?" "+(+(n.fecha||n.i).slice(8))+"/"+(+(n.fecha||n.i).slice(5,7)):""}${n.hh?" · "+esc(n.hh):""} · ${n.para==="Ambas"?"💞 las dos":"🌿 "+esc(n.para)}${n.lugar?" · "+esc(n.lugar):""}${n.pr===0?" · gratis":n.pr!=null?" · "+n.pr+" €":""}</small>${n.linea?`<i>${n.tipo==="cambio"?"⚠️ ":""}${esc(n.linea)}</i>`:""}${n.url?`<a href="${esc(n.url)}" target="_blank" rel="noopener">🔗 Ver</a>`:""}</div></div>`).join("") : `<div class="muted" style="font-size:12.5px">${hace!=null?"Nada nuevo desde la última vez. Seguiré mirando.":""}</div>`}</div>`;
  return `<div class="card sm" id="smCard"><div class="sm-h"><h2>📅 Vuestra semana de planes</h2><button class="ghost" onclick="H2mirar()" aria-label="Mirar otra vez">↻</button></div>
    <div class="sm-sub">Leo vuestros ratos libres y busco solo lo que hay de verdad en ${esc(S.ciudad?.nom||"la ciudad")}: si estáis libres las dos, con los gustos de las dos; si solo una, con los suyos.</div>
    ${novH}${cuerpo}
    <div class="sm-av"><b>🔔 Avisos</b> ${[["nuevo","🆕 Cada vez que salga algo nuevo"],["diario","☀️ Resumen cada mañana"],["no","🔕 Sin avisos"]].map(([k,t])=>`<button class="chip${fr===k?" on":""}" onclick="SMfrec('${k}')">${t}</button>`).join("")}
      <small>${fr==="nuevo"?"El servidor mira una fuente cada pocos minutos. Si sale algo que cae en un rato libre y con vuestros gustos, avisa a quien esté libre: todo junto, 3 avisos al día como mucho.":fr==="diario"?"A las 9, el plan del día de cada rato libre.":"No os aviso; lo veis aquí."}${fr!=="no"?" Si algo que guardáis con 🤍 cambia de hora, se cancela o está a punto de acabar, también os lo digo.":""}</small></div></div>`;
}
const smE = i => { const x = AUTO.lista[i]; if(!x) return null; const e = x.o.e; return encodeURIComponent(JSON.stringify({ t:e.t||x.o.p.tit, i:e.i||x.s.fecha, f:e.f||x.s.fecha, lugar:e.lugar||x.o.p.donde, url:e.url||x.o.p.url, pr:A().precioDe(e), hh:e.hh, gid:x.o.p.h?.id||"", lat:e.lat, lon:e.lon, img:e.img, k:e.k, venta:e.venta })); };
window.SMclic = (i,k) => { const j = smE(i); if(j) RDver(j); };
window.SMfav = i => { const j = smE(i); if(j){ RDfav(j); repintarSem(); } };
window.SMno = i => { const j = smE(i); if(j){ RDno(j); repintarSem(); } };
window.SMmas = k => { AUTO.abiertos[k] = !AUTO.abiertos[k]; repintarSem(); };
window.SMplan = i => { const x = AUTO.lista[i]; if(!x || typeof PPplan!=="function") return; clic("add", x.o.e, x.o.p.h?.id); PPplan(x.s.fecha, x.s.f[0], "", 0, x.o.p); };
window.SMfrec = k => { S.planesFrec = k; guardar(); repintarSem(); try{ window.H2avisos && H2avisos(); window.H2vigia && H2vigia(); }catch(e){} toast(k==="no" ? "🔕 Sin avisos de planes" : k==="diario" ? "☀️ Cada mañana a las 9, el plan de vuestro rato libre" : "🆕 Os aviso cada vez que salga algo nuevo para vuestros ratos libres"); };
function repintarSem(){ const el = document.getElementById("smCard"); if(el) el.outerHTML = semanaHTML(); }
window.SMrepintar = repintarSem;
let vistosS = -1; setInterval(()=>{ const el = document.getElementById("smCard"); if(!el || !A()) return; const n = A().agenda.length; if(n!==vistosS){ vistosS = n; repintarSem(); } }, 1500);

/* el radar va arriba, antes de los planes por rato; el perfil, antes de "Lo que nos gusta" */
document.addEventListener("DOMContentLoaded", ()=>{ const base = V.horario; if(!base) return;
  V.horario = () => { let h = base(); const a = '<div class="card"><div class="h2-tit"><h2>Planes para vuestros ratos libres</h2>', i = h.indexOf(a);
    // primero marcáis cuándo estáis libres y justo debajo salen los planes de la semana
    h = i>0 ? h.slice(0,i) + semanaHTML() + radarHTML() + h.slice(i) : semanaHTML() + radarHTML() + h;
    const b = '<div class="card"><h2>Lo que nos gusta</h2>', k = h.indexOf(b); return k>0 ? h.slice(0,k) + perfilHTML() + h.slice(k) : h + perfilHTML(); }; });
// cuando llega la agenda (o Google/Ticketmaster), se refresca el radar
let vistos = -1; setInterval(()=>{ const el = document.getElementById("rdCard"); if(!el || !A()) return; const n = A().agenda.length; if(n!==vistos){ vistos = n; if(!el.contains(document.activeElement)) repintar(); } }, 1500);

const st = document.createElement("style"); st.textContent = `
.rd{background:linear-gradient(160deg,#1e1528,#3a2160 70%,#5b2f7d);color:#fff}
.rd h2{color:#fff;margin:0}.rd .muted,.rd small{color:#d9cdeb}
.rd-h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.rd-h small{font-size:12px}
.rd-fuentes{font-size:12px;color:#e6dcf5;margin:6px 0 10px;line-height:1.5}
.rd .h2-fst{margin:8px 0 10px}.rd .h2-fst small{color:#6f6480}
.rd-gs{display:flex;flex-wrap:wrap;gap:6px}
.rd-g{background:#ffffff1a;color:#fff;border:1px solid #ffffff2a;border-radius:999px;padding:6px 10px;font-size:13px;font-weight:700;box-shadow:none}
.rd-g b{background:#ffd166;color:#1e1528;border-radius:999px;padding:0 7px;margin-left:4px;font-size:12px}
.rd-g.cero b{background:#ffffff33;color:#fff}.rd-g.on{background:#fff;color:#1e1528}
.rd-res{font-size:12px;margin:8px 0;color:#e6dcf5}
.rd-aviso{background:#ffffff14;border-radius:12px;padding:8px 10px;font-size:13px;margin:8px 0}
.rd-ia{width:100%;margin:8px 0 4px;background:linear-gradient(90deg,#ffd166,#ff7a8a);color:#1e1528;font-weight:800;border:0;border-radius:16px;padding:13px;font-size:15px}
.rd-ia:disabled{opacity:.8;animation:rd-p 1.2s infinite alternate}@keyframes rd-p{to{filter:brightness(1.15)}}
.rd-lect{background:#ffffff12;border:1px solid #ffffff22;border-radius:14px;padding:10px 12px;margin:10px 0;font-size:14px}.rd-lect p{margin:4px 0}.rd-lect ul{margin:4px 0 0 18px;padding:0;font-size:13px;color:#e6dcf5}
.rd-b{margin-top:14px}.rd-bh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.rd-bh span{font-size:22px}.rd-bh b{font-size:16px}.rd-bh small{font-size:12px}
.rd-p{display:flex;gap:10px;background:#fff;color:#1e1528;border-radius:16px;padding:10px;margin:8px 0;box-shadow:0 6px 18px #0003}
.rd-p img{width:64px;height:64px;object-fit:cover;border-radius:12px;flex:none}
.rd-pc{flex:1;min-width:0}.rd-pc>b{display:block;font-size:14px;line-height:1.25}.rd-pc>small{display:block;color:#7a6f86;font-size:12px;margin-top:2px}
.rd-porque{margin:6px 0 0;font-size:13px;color:#5b2f7d;font-style:italic}
.rd-cuenta{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:6px;font-size:12.5px;font-weight:700}.rd-cuenta small{flex-basis:100%;font-weight:500;color:#7a6f86!important;font-size:11.5px}
.rd-e{border-radius:999px;padding:2px 8px;font-size:11.5px}.rd-e.si{background:#e3f7ee;color:#167a55}.rd-e.justo{background:#fff4d6;color:#8a6200}.rd-e.se_pasa{background:#ffe3e8;color:#b3204a}.rd-e.\\?{background:#f1ecf6;color:#6a5a7d}
.rd-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.rd-tags span{background:#f3eef7;border-radius:999px;padding:2px 8px;font-size:11.5px;color:#4a3d5a}.rd-tags .ok{background:#e9e3ff;color:#5b3fd9;font-weight:700}.rd-tags .no{color:#9a8fa8}.rd-tags .fu{background:none;color:#9a8fa8}
.rd-acc{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px}.rd-acc a{font-size:12.5px;font-weight:700;color:#7c5cff;text-decoration:none}
.rd-vacio{background:#ffffff12;border-radius:12px;padding:8px 10px;font-size:13px}.rd-vacio a{color:#ffd166}
.rd-mas{display:inline-block;color:#ffd166!important;font-size:13px;font-weight:700;margin-top:2px}
.rd-pie{font-size:12px;margin-top:10px}
.rd-pf-n{display:flex;flex-direction:column;gap:4px;margin:4px 0 8px;font-weight:700;font-size:14px}.rd-pf-n i{display:block;height:8px;border-radius:9px;background:#f1ebf6;overflow:hidden}.rd-pf-n u{display:block;height:100%;background:linear-gradient(90deg,#7c5cff,#f0508c)}
.rd-pf-f{display:flex;gap:10px;padding:6px 0;border-bottom:1px solid #f3edf6;font-size:13.5px}.rd-pf-f span{flex:none;width:120px;color:#7a6f86}.rd-pf-f b{font-weight:700}
.rd-pf-i{margin-top:8px;font-size:13px}.rd-pf-i .chip{margin:2px}

.sm{background:linear-gradient(160deg,#fff,#fff0f5 60%,#f1ecff)}.sm-h{display:flex;align-items:center;justify-content:space-between}.sm-h h2{margin:0}
.sm-sub{font-size:12.5px;color:#7a6f86;margin:4px 0 10px}
.sm-vacios{background:#faf7ff;border:1px dashed #d9c9ef;border-radius:16px;padding:10px 12px;margin-top:10px}.sm-vacios b{display:block;font-size:13.5px}.sm-vacios small{display:block;font-size:12px;color:#7a6f86;margin:2px 0 6px}.sm-vacios div{display:flex;flex-wrap:wrap;gap:4px}.sm-vacios span{font-size:11.5px;background:#fff;border-radius:999px;padding:2px 8px;border:1px solid #eee4f7}
.sm-slot{border-top:1px solid #f1e8f6;padding:10px 0}.sm-cab{display:flex;flex-direction:column;margin-bottom:6px}.sm-cab b{font-size:15px}.sm-cab small{font-size:12px;color:#7c5cff;font-weight:700}
.sm-ev{display:flex;gap:10px;background:#fff;border-radius:16px;padding:9px;margin:6px 0;box-shadow:0 4px 14px #7c5cff12}
.sm-ev img,.sm-emo{width:58px;height:58px;border-radius:12px;object-fit:cover;flex:none}.sm-emo{display:flex;align-items:center;justify-content:center;font-size:28px;background:#f6f0fb}
.sm-c{flex:1;min-width:0}.sm-c b{display:block;font-size:14px;line-height:1.25}.sm-c small{display:block;font-size:12px;color:#7a6f86;margin-top:2px}.sm-g{background:#fff4d6;color:#7a5600;border-radius:999px;padding:0 6px}
.sm-acc{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:5px}.sm-acc a{font-size:12.5px;font-weight:700;color:#7c5cff;text-decoration:none}
.sm-mas{font-size:12.5px;font-weight:700;color:#f0508c}.sm-nada{font-size:13px}
.sm-av{border-top:1px solid #f1e8f6;padding-top:10px;margin-top:4px;font-size:13px}.sm-av .chip{margin:3px 2px}.sm-av small{display:block;color:#7a6f86;font-size:11.5px;margin-top:2px}

.sm-nov{background:#1e1528;color:#fff;border-radius:16px;padding:10px 12px;margin:0 0 8px}.sm-nov-h b{display:block;font-size:14px}.sm-nov-h small{font-size:11px;color:#cdbfe3}
.sm-nv{display:flex;gap:8px;padding:7px 0;border-top:1px solid #ffffff1a}.sm-nv>span{font-size:22px}.sm-nv b{display:block;font-size:13.5px}.sm-nv small{display:block;font-size:11.5px;color:#cdbfe3}.sm-nv i{display:block;font-size:12.5px;color:#ffd166}.sm-nv a{font-size:12px;color:#ffd166;font-weight:700}
`; document.head.appendChild(st);
})();
