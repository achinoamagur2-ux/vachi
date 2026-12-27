/* =====================================================================
   Vachi · Planes PRO para el horario (Achi, 17 dic: "mucho más avanzado,
   piensa fuera de la caja")
   - ✨ Plan completo: la IA del servidor (ruta /plan-ia) arma una salida
     con varias paradas (evento + comer o tomar algo cerca + …) solo con
     sitios reales de la lista. Sin servidor o sin IA → planificador local.
   - 🗣️ Pídeselo a Vachi: escribís lo que os apetece y lo planifica.
   - Aprende: 👍/👎 en cada plan y "¿Qué tal fue?" después de la salida
     (S.planVotos, S.planNo, S.planHist). Sube o baja cada afición.
   - Trayectos desde casa (S.casaPos, aproximada) andando o en transporte,
     y si un sitio suele estar abierto a esa hora (opening_hours de OSM).
   - 🎲 Algo nuevo: un plan real fuera de vuestros gustos para descubrir.
   Se carga después de horario2.js y se engancha con window.H2extra.
   ===================================================================== */
(function(){
const A = () => window.H2api;
const PERS = ["Vale","Achi"];
const yoQ = () => (typeof yo!=="undefined" && (yo==="Vale"||yo==="Achi")) ? yo : null;
const quienes = para => para==="Ambas" ? PERS : [para];
const claveP = p => String(p.tit||"").toLowerCase().replace(/\s+/g," ").slice(0,60);
const cl = (v,a,b) => Math.max(a, Math.min(b, v));
function ase(){
  S.planVotos = S.planVotos || {}; PERS.forEach(q=>{ S.planVotos[q] = S.planVotos[q] || {}; });
  S.planNo = S.planNo || []; S.planHist = S.planHist || [];
}

/* ---------- horario de apertura de OpenStreetMap (formas sencillas) ---------- */
const DIAS = ["Mo","Tu","We","Th","Fr","Sa","Su"];
function abiertoEn(oh, fecha, h0, h1){
  if(!oh) return null; oh = oh.trim(); if(oh==="24/7") return true;
  const wd = (new Date(fecha+"T12:00").getDay()+6)%7; let alguna = false, abre = false;
  for(const regla of oh.split(";")){
    const r = regla.trim(); if(!r) continue;
    const m = r.match(/^((?:[A-Z][a-z](?:-[A-Z][a-z])?,?)+)?\s*(.*)$/); if(!m) return null;
    let vale = true;
    if(m[1]){ vale = m[1].split(",").filter(Boolean).some(t=>{ const [a,b] = t.split("-"); const ia = DIAS.indexOf(a), ib = b ? DIAS.indexOf(b) : ia; if(ia<0||ib<0) return false; return ia<=ib ? wd>=ia && wd<=ib : wd>=ia || wd<=ib; }); }
    if(!vale) continue;
    const resto = m[2].trim();
    if(/^off|closed$/i.test(resto)){ alguna = true; abre = false; continue; }
    const tramos = [...resto.matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)];
    if(!tramos.length) return null;
    alguna = true; abre = tramos.some(t=>{ const a = +t[1]+t[2]/60; let b = +t[3]+t[4]/60; if(b<=a) b += 24; return a < h1 && b > h0+0.75; });
  }
  return alguna ? abre : null;
}

/* ---------- aprender ---------- */
function puntuar(p, slot){
  ase(); let v = 0; const id = p.h?.id || "";
  quienes(slot.para).forEach(q=>{ v += +(S.planVotos[q][id]||0); });
  let extra = cl(v*.35, -1.6, 1.6);
  if(p.horas){ const ab = abiertoEn(p.horas, slot.fecha, slot.f[3], slot.f[4]); if(ab===false) extra -= 2.5; if(ab===true) extra += .2; }
  return extra;
}
function oculto(p){ ase(); return S.planNo.includes(claveP(p)); }

/* ---------- 🎲 algo nuevo: fuera de vuestros gustos ---------- */
function nuevos(slot){
  const api = A(); if(!api) return [];
  const { fecha, f } = slot, todos = api.gustosTodos().map(api.Hd).filter(Boolean), pres = api.presu();
  const cands = api.agenda.filter(e=>{
    if(e.i > fecha || e.f < fecha) return false;
    if(e.inf || e.ag || e.est || !api.caeEn(e, fecha, f[3], f[4])) return false;
    const pr = api.precioDe(e); if(pres!=null && pr!=null && pr>pres) return false;
    if(/infantil|famíli|niñ|nens/i.test(e.c+" "+e.t)) return false;
    if(oculto({ tit:e.t })) return false;
    return !todos.some(h=>api.encaja(e, h));
  });
  if(!cands.length) return [];
  let h = 0; for(const c of fecha+f[0]) h = (h*31 + c.charCodeAt(0))|0;
  const e = cands[Math.abs(h) % cands.length], pr = api.precioDe(e), cae = api.caeEn(e, fecha, f[3], f[4]), hr = cae.ab ? null : cae.h, largo = e.i!==e.f;
  return [{ tipo:"agenda", nuevo:1, h:{ id:"nuevo", e:"🎲", n:"Algo nuevo" }, tit:e.t, sub:e.s, donde:e.lugar, hora: hr!=null ? `${Math.floor(hr)}:${String(Math.round((hr%1)*60)).padStart(2,"0")}` : (largo ? `hasta el ${+e.f.slice(8)}/${+e.f.slice(5,7)}` : ""),
    url:e.url, img:e.img, precio:pr, lat:e.lat, lon:e.lon, ev:e, gmaps: e.lat ? `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lon}` : "", mapa: e.lat?1:0,
    fuente: e.fuente ? e.fuente+(e.via&&e.via!==e.fuente?" · "+e.via:"") : "Agenda cultural", score: 2.3 }];
}

/* ---------- trayectos desde casa ---------- */
function trayecto(p){
  const c = S.casaPos, api = A(); if(!api) return null;
  const ciudad = S.ciudad?.nom || "";
  let dest = "";
  if(p.lat && p.lon) dest = `${p.lat},${p.lon}`;
  else if(p.donde && !/^(en casa|a \d)/.test(p.donde)) dest = encodeURIComponent(p.donde+" "+ciudad);
  if(!dest) return null;
  let km = null, modo = "transit", txt = "";
  if(c && p.lat){ km = api.distKm(c.lat, c.lon, p.lat, p.lon)*1.25;   // por calles, algo más que en línea recta
    if(km < 1.6){ modo = "walking"; txt = `🚶 ${Math.max(3, Math.round(km/4.8*60))} min andando`; }
    else { txt = `🚇 ~${Math.round(8 + km/18*60)} min en transporte`; } }
  const url = `https://www.google.com/maps/dir/?api=1${c?`&origin=${c.lat},${c.lon}`:""}&destination=${dest}&travelmode=${modo}`;
  return { km, txt, url };
}

/* ---------- lo que se añade a cada tarjeta ---------- */
function tarjeta(p, slot, i){
  if(p.tipo==="casa") return `<div class="pp-fila">${votos(slot,i)}</div>`;
  const t = trayecto(p), ab = p.horas ? abiertoEn(p.horas, slot.fecha, slot.f[3], slot.f[4]) : null;
  return `${p.nuevo?`<div class="pp-nuevo">🎲 Fuera de vuestros gustos… ¿os atrevéis a probar?</div>`:""}
    <div class="pp-fila">${t?`<a class="pp-ruta" href="${t.url}" target="_blank" rel="noopener">${t.txt||"🧭 Cómo llegar"}</a>`:""}${ab===true?`<span class="pp-ab">🕐 abierto a esa hora</span>`:ab===false?`<span class="pp-ab no">🔒 suele estar cerrado</span>`:""}${votos(slot,i)}</div>`;
}
const votos = (slot,i) => yoQ() ? `<span class="pp-voto"><button title="Más como esto" onclick="PPvoto('${slot.fecha}','${slot.f[0]}',${i},1)">👍</button><button title="No me interesa" onclick="PPvoto('${slot.fecha}','${slot.f[0]}',${i},-1)">👎</button></span>` : "";

/* ---------- arriba: pedir, valorar, casa, lo aprendido ---------- */
function arriba(todos){
  ase(); const api = A(), q = yoQ(); let html = "";
  // valorar salidas pasadas
  const hoyF = api.fechaMas(0);
  const pend = q ? S.planHist.filter(h=>h.fecha < hoyF && !(h.nota && h.nota[q]) && quienes(h.para||"Ambas").includes(q)).slice(-2) : [];
  html += pend.map(h=>`<div class="pp-valora"><b>💭 ¿Qué tal fue «${esc(h.tit.slice(0,60))}»?</b><small>${esc(api.cuandoTxt(h.fecha)==="Hoy"?"hoy":h.fecha.split("-").reverse().slice(0,2).join("/"))} · así aprendo qué os gusta de verdad</small>
    <div>${[1,2,3,4,5].map(n=>`<button onclick="PPnota('${h.id}',${n})">${"⭐".repeat(n)}</button>`).join("")}<button class="ghost" onclick="PPnota('${h.id}',0)">No fuimos</button></div></div>`).join("");
  // pedir con palabras
  if(todos.length){
    html += `<div class="pp-pide"><b>🗣️ Pídeselo a Vachi</b><div class="pp-pide-f"><input id="ppPide" placeholder="Ej.: sábado algo romántico y barato al aire libre" maxlength="160" onkeydown="if(event.key==='Enter')PPpedir()">
      <select id="ppHueco">${todos.slice(0,14).map(s=>`<option value="${s.fecha}|${s.f[0]}">${api.cuandoTxt(s.fecha)} ${s.f[1]} ${s.f[2].toLowerCase()} · ${s.para==="Ambas"?"💞":s.para}</option>`).join("")}</select>
      <button onclick="PPpedir()">✨ Planéalo</button></div></div>`;
  }
  // lo aprendido
  const sum = {}; PERS.forEach(q=>Object.entries(S.planVotos[q]).forEach(([k,v])=>{ sum[k] = (sum[k]||0) + v; }));
  const top = Object.entries(sum).filter(([k,v])=>v>=1 && api.Hd(k)).sort((a,b)=>b[1]-a[1]).slice(0,3), bajo = Object.entries(sum).filter(([k,v])=>v<=-1 && api.Hd(k)).sort((a,b)=>a[1]-b[1]).slice(0,2);
  const casa = S.casaPos ? `🏠 Trayectos desde casa · <a href="#" onclick="PPcasa(0);return false">quitar</a>` : `<a href="#" onclick="PPcasa(1);return false">🏠 Decidme dónde está casa (aprox.) y os calculo los trayectos</a>`;
  html += `<div class="pp-aprende">${top.length||bajo.length?`🧠 He aprendido: ${top.map(([k])=>`<b>${api.Hd(k).e} ${esc(api.Hd(k).n)}</b>`).join(", ")}${top.length?" os encanta":""}${bajo.length?`${top.length?" · ":""}menos ${bajo.map(([k])=>`${api.Hd(k).e} ${esc(api.Hd(k).n)}`).join(", ")}`:""}${S.planNo.length?` · <a href="#" onclick="PPolvidar();return false">ver ${S.planNo.length} ocultos otra vez</a>`:""}<br>`:""}${casa}</div>`;
  return html;
}
const botonSlot = s => `<button class="pp-ia" onclick="PPplan('${s.fecha}','${s.f[0]}')">✨ Plan completo</button>`;

window.H2extra = { puntuar, oculto, nuevos, tarjeta, arriba, botonSlot };

/* ---------- acciones ---------- */
window.PPvoto = (fecha, f, i, d)=>{
  const q = yoQ(); if(!q){ elegirPersona(); return; }
  const [s, p] = A().planDe(fecha, f, i); if(!p) return; ase();
  const id = p.h?.id || "otro"; S.planVotos[q][id] = cl((S.planVotos[q][id]||0) + d, -6, 6);
  if(d<0){ S.planNo.push(claveP(p)); S.planNo = S.planNo.slice(-200); toast(`👎 Vale, menos ${p.h?.n ? esc(p.h.n.toLowerCase()) : "de esto"}. Lo quito.`); }
  else toast(`👍 Apuntado: más planes de ${p.h?.n ? esc(p.h.n.toLowerCase()) : "este tipo"}`);
  guardar(); A().repintar();
};
window.PPolvidar = ()=>{ S.planNo = []; guardar(); A().repintar(); toast("Vuelven a salir todos los planes ocultos"); };
window.PPnota = (id, n)=>{
  const q = yoQ(); if(!q) return; ase(); const h = S.planHist.find(x=>x.id===id); if(!h) return;
  h.nota = { ...(h.nota||{}), [q]: n };
  if(n && h.hobby){ S.planVotos[q][h.hobby] = cl((S.planVotos[q][h.hobby]||0) + (n-3)*.7, -6, 6); }
  toast(n>=4 ? "💞 ¡Qué bien! Buscaré más así" : n ? "Gracias, lo tengo en cuenta" : "Sin problema 🙂"); guardar(); A().repintar();
};
window.PPcasa = on=>{
  if(!on){ delete S.casaPos; guardar(); A().repintar(); return; }
  if(!navigator.geolocation){ toast("Este móvil no deja usar la ubicación"); return; }
  toast("📍 Buscando dónde estás… (hazlo desde casa)");
  navigator.geolocation.getCurrentPosition(pos=>{ S.casaPos = { lat:+pos.coords.latitude.toFixed(3), lon:+pos.coords.longitude.toFixed(3) }; guardar(); A().repintar(); toast("🏠 ¡Listo! Ya calculo los trayectos desde casa"); },
    ()=>toast("No pude ver la ubicación. Revisa el permiso del navegador"), { enableHighAccuracy:false, timeout:12000 });
};
// lo guardado o propuesto se recuerda para preguntar después "¿qué tal fue?"
function recordar(fecha, f, tit, hobby, para){ ase(); if(S.planHist.some(h=>h.fecha===fecha && h.tit===tit)) return;
  S.planHist.push({ id:uid(), fecha, franja:f, tit:String(tit).slice(0,90), hobby:hobby||"", para:para||"Ambas" }); S.planHist = S.planHist.slice(-60); }
document.addEventListener("DOMContentLoaded", ()=>{
  ["H2guardarPlan","H2proponer"].forEach(n=>{ const o = window[n]; if(typeof o!=="function") return;
    window[n] = (fecha, f, i)=>{ const api = A(), [s, p] = api ? api.planDe(fecha, f, i) : []; o(fecha, f, i); if(p){ recordar(fecha, f, p.tit, p.h?.id, s.para); guardar(); } }; });
});

/* ---------- ✨ planificador de salidas ---------- */
const comidaCache = {};
async function comidaCerca(lat, lon){
  const k = lat.toFixed(3)+","+lon.toFixed(3); if(comidaCache[k]) return comidaCache[k];
  const q = `[out:json][timeout:15];(nwr["amenity"~"^(restaurant|cafe|bar|ice_cream)$"]["name"](around:700,${lat},${lon}););out center tags 40;`;
  try{ const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 9000);
    const r = await fetch("https://overpass-api.de/api/interpreter", { method:"POST", signal:ctl.signal, body:"data="+encodeURIComponent(q), headers:{"Content-Type":"application/x-www-form-urlencoded"} }); clearTimeout(to);
    const j = await r.json();
    return comidaCache[k] = (j.elements||[]).map(e=>({ n:e.tags.name, lat:e.lat??e.center?.lat, lon:e.lon??e.center?.lon, tipo:e.tags.amenity, cocina:(e.tags.cuisine||"").replace(/;/g,", "), horas:e.tags.opening_hours||"", w:e.tags.website||"" })).filter(x=>x.n && x.lat);
  }catch(e){ return []; }
}
const TIPOC = { restaurant:["🍽️","Restaurante"], cafe:["☕","Café"], bar:["🍷","Bar"], ice_cream:["🍦","Heladería"] };
async function candidatos(s, pedido, fijo){
  const api = A(), ps = api.planesPara(s, 40).filter(p=>p.tipo!=="casa" || !ps0(p));
  if(fijo) ps.unshift(fijo);
  let lista = ps.map(p=>({ p, tipo: p.tipo==="agenda"||p.tipo==="evento" ? "evento" : p.tipo==="lugar" ? "sitio" : "en casa" }));
  // lo que pide con palabras, aunque no esté en vuestros gustos
  if(pedido){
    const pals = pedido.toLowerCase().split(/[^a-záéíóúñüç·]+/).filter(w=>w.length>3 && !/^(algo|para|por|una|unas|unos|como|este|esta|sábado|domingo|lunes|martes|miércoles|jueves|viernes|tarde|noche|mañana|hacer|planes?|nosotras|barato|gratis)$/.test(w));
    api.agenda.filter(e=>e.i<=s.fecha && e.f>=s.fecha && !e.inf && !e.ag && !e.est && api.caeEn(e, s.fecha, s.f[3], s.f[4]) && pals.some(w=>(e.t+" "+e.s+" "+e.c).toLowerCase().includes(w))).slice(0,8)
      .forEach(e=>{ if(lista.some(x=>x.p.tit===e.t)) return; const cae = api.caeEn(e, s.fecha, s.f[3], s.f[4]), hr = cae.ab ? null : cae.h; lista.push({ tipo:"evento", p:{ tipo:"agenda", h:{id:"pedido",e:"✨",n:"Lo que pedís"}, tit:e.t, sub:e.s, donde:e.lugar, hora: hr!=null?`${Math.floor(hr)}:${String(Math.round((hr%1)*60)).padStart(2,"0")}`:"", url:e.url, img:e.img, precio:api.precioDe(e), lat:e.lat, lon:e.lon, fuente:e.fuente||"Agenda cultural" } }); });
  }
  lista = lista.slice(0, 20);
  // comer o tomar algo cerca del primer sitio con mapa (o de casa)
  const ancla = lista.find(x=>x.p.lat) ?.p || (S.casaPos ? { lat:S.casaPos.lat, lon:S.casaPos.lon } : null);
  if(ancla && s.f[0]!=="manana" || ancla && /desayun|brunch|café|cafe/i.test(pedido||"")){
    const cs = (await comidaCerca(ancla.lat, ancla.lon)).filter(c=>abiertoEn(c.horas, s.fecha, s.f[3], s.f[4])!==false);
    let h = 0; for(const c of s.fecha+s.f[0]) h = (h*31 + c.charCodeAt(0))|0;
    const orden = cs.map((c,i)=>({ c, k: ((i*2654435761 + h) >>> 0) % 1000 })).sort((a,b)=>a.k-b.k).map(x=>x.c);
    const pref = s.f[0]==="noche" ? ["restaurant","bar"] : s.f[0]==="comida" ? ["restaurant"] : ["cafe","ice_cream","bar"];
    orden.sort((a,b)=>(pref.includes(b.tipo)?1:0)-(pref.includes(a.tipo)?1:0)).slice(0,8).forEach(c=>{
      const [e,n] = TIPOC[c.tipo]||["🍽️","Sitio"];
      lista.push({ tipo:"comer", p:{ tipo:"lugar", h:{ id:"comer", e, n }, tit:`${e} ${c.n}`, donde:`${n}${c.cocina?" · "+c.cocina:""}`, url:c.w, lat:c.lat, lon:c.lon, horas:c.horas, fuente:"OpenStreetMap",
        gmaps:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.n+" "+(S.ciudad?.nom||""))}` } }); });
  }
  return lista.slice(0, 28);
}
function ps0(p){ return false; }
let sinCupo = false; // el cupo gratis de IA del día se ha gastado
function planLocal(s, lista){
  const prin = lista.find(x=>x.tipo==="evento") || lista.find(x=>x.tipo==="sitio") || lista[0]; if(!prin) return null;
  const hp = parseHora(prin.p.hora) ?? (s.f[3] + (s.f[0]==="noche"?.5:1));
  const comer = lista.find(x=>x.tipo==="comer"), paradas = [];
  const fmt = h => `${Math.floor(h)%24}:${String(Math.round((h%1)*60)).padStart(2,"0")}`;
  if(comer && (s.f[0]==="manana" || s.f[0]==="comida") && hp - 1 >= s.f[3]) paradas.push({ x:comer, hora:fmt(hp-1), nota:"Para empezar con energía" });
  paradas.push({ x:prin, hora:fmt(hp), nota: prin.p.h?.n ? `Por vuestro gusto por ${prin.p.h.n.toLowerCase()}` : "El plan principal" });
  if(comer && !(s.f[0]==="manana" || s.f[0]==="comida")) paradas.push({ x:comer, hora:fmt(Math.min(hp+2, s.f[4]-.5)), nota:"Y después, algo rico cerca para comentarlo" });
  return { titulo: s.para==="Ambas" ? "Salida de Vale y Achi" : `Ratito para ${s.para}`, paradas, porque:"Lo mejor de vuestro rato libre según vuestros gustos, el presupuesto y lo que tenéis cerca.", coste:"", local:1 };
}
function parseHora(t){ const m = String(t||"").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] + m[2]/60 : null; }
function txtPrecio(p){ const api = A(); return p.precio!==undefined && p.tipo==="agenda" ? api.precioTxt(p.precio).replace(/^\S+\s/,"") : ""; }
let ultimo = null;
window.PPpedir = ()=>{ const t = (document.getElementById("ppPide")?.value||"").trim(), v = (document.getElementById("ppHueco")?.value||"").split("|"); if(!v[0]) return; PPplan(v[0], v[1], t); };
window.PPplan = async (fecha, f, pedido, otra, fijo)=>{
  const api = A(); let s = api.huecos(14).find(h=>h.fecha===fecha && h.f[0]===f);
  if(!s){ const fr = api.FR.find(x=>x[0]===f) || api.FR[2]; s = { fecha, f:fr, para:"Ambas", i:0 }; }
  abrir(`<div class="pp-pensando"><div class="pp-orbita"><span>🎟️</span><span>🍽️</span><span>🗺️</span><span>✨</span></div><b>Vachi está planeando…</b><small>${pedido?`«${esc(pedido)}» · `:""}${api.cuandoTxt(fecha)} ${s.f[1]} ${s.f[2].toLowerCase()} · ${api.quienTxt(s.para)}</small></div>`);
  let lista = await candidatos(s, pedido, fijo);
  if(otra && ultimo) lista = lista.filter(x=>!ultimo.usados.includes(x.p.tit)).concat(lista.filter(x=>ultimo.usados.includes(x.p.tit)));
  if(!lista.length){ abrir(`<h3>😕 No encuentro nada para ese rato</h3><p class="muted">Marcad más gustos o cambiad el presupuesto, y volved a probar.</p><button onclick="cerrar()">Vale</button>`); return; }
  let plan = null;
  const clima = api.lluviaEn(fecha, s.f), pres = api.presu();
  if(api.SRV){
    try{
      const votos = {}; PERS.forEach(q=>Object.entries((S.planVotos||{})[q]||{}).forEach(([k,v])=>{ votos[k]=(votos[k]||0)+v; }));
      const nom = k => api.Hd(k)?.n || k;
      const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 22000);
      const r = await fetch(api.SRV+"/plan-ia", { method:"POST", signal:ctl.signal, headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:api.HOG, ciudad:S.ciudad?.nom||"",
        cuando: `${api.cuandoTxt(fecha)} ${fecha}`, franja: `${s.f[2]} (${s.f[3]}:00–${s.f[4]}:00)`, para: s.para==="Ambas" ? "Vale y Achi juntas" : s.para,
        gustos: api.gustosPara(s.para).map(nom), presupuesto: pres==null ? "no lo han dicho" : pres>=999 ? "da igual" : pres===0 ? "gratis" : `hasta ${pres} € por persona`,
        tiempo: clima ? `${clima.lluvia>=55?"lluvia probable":"seco"}, ${clima.temp} °C` : "", pedido: pedido||"",
        les_encanta: Object.entries(votos).filter(([k,v])=>v>=1).map(([k])=>nom(k)), no_les_va: Object.entries(votos).filter(([k,v])=>v<=-1).map(([k])=>nom(k)),
        candidatos: lista.map(x=>({ tipo:x.tipo, que:x.p.tit, afi:x.p.h?.n||"", hora:x.p.hora||"", sitio:x.p.donde||"", precio: txtPrecio(x.p), dist: trayecto(x.p)?.txt||"" })) }) });
      clearTimeout(to);
      if(r.status===429) sinCupo = true;
      if(r.ok){ const j = await r.json(); if(j.paradas?.length) plan = { titulo:j.titulo, porque:j.porque, coste:j.coste, paradas: j.paradas.map(p=>({ x:lista[p.i], hora:p.hora, nota:p.nota })).filter(p=>p.x) }; }
    }catch(e){}
  }
  if(!plan || !plan.paradas.length) plan = planLocal(s, lista);
  if(!plan){ cerrar(); return; }
  if(fijo && !plan.paradas.some(p=>p.x.p===fijo)) plan.paradas.unshift({ x:lista[0], hora:fijo.hora||"", nota:"El plan que elegisteis en el buscador" });
  ultimo = { s, plan, pedido, fijo, usados: plan.paradas.map(p=>p.x.p.tit) };
  mostrar();
};
function rutaURL(plan){
  const pts = plan.paradas.map(p=>p.x.p.lat ? `${p.x.p.lat},${p.x.p.lon}` : (p.x.p.donde && p.x.tipo!=="en casa" ? p.x.p.donde+" "+(S.ciudad?.nom||"") : "")).filter(Boolean);
  if(!pts.length) return "";
  const o = S.casaPos ? `${S.casaPos.lat},${S.casaPos.lon}` : "", d = pts[pts.length-1], w = pts.slice(0,-1);
  return `https://www.google.com/maps/dir/?api=1${o?`&origin=${encodeURIComponent(o)}`:""}&destination=${encodeURIComponent(d)}${w.length?`&waypoints=${encodeURIComponent(w.join("|"))}`:""}&travelmode=${pts.length>1?"walking":"transit"}`;
}
function mostrar(){
  const { s, plan } = ultimo, api = A(), ruta = rutaURL(plan), q = yoQ();
  abrir(`<div class="pp-plan"><div class="pp-plan-h"><small>${api.cuandoTxt(s.fecha)} · ${s.f[1]} ${s.f[2]} · ${api.quienTxt(s.para)}</small><h3>${esc(plan.titulo||"Vuestra salida")}</h3>${plan.porque?`<p>${esc(plan.porque)}</p>`:""}</div>
    <ol class="pp-linea">${plan.paradas.map(p=>{ const x = p.x.p, t = trayecto(x);
      return `<li><span class="pp-hora">${esc(p.hora||x.hora||"")}</span><span class="pp-punto">${x.h?.e||"✨"}</span><div><b>${esc(x.tit.replace(/^\S+\s(?=\S)/, m=>/\p{Emoji}/u.test(m)?"":m))}</b><small>${esc([x.donde, txtPrecio(x)].filter(Boolean).join(" · "))}</small>${p.nota?`<i>${esc(p.nota)}</i>`:""}
        <div class="pp-l-b">${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">🔗 Ver</a>`:""}${t?`<a href="${t.url}" target="_blank" rel="noopener">${t.txt||"🧭 Cómo llegar"}</a>`:""}</div></div></li>`; }).join("")}</ol>
    ${plan.coste?`<div class="pp-coste">💶 ${esc(plan.coste)}</div>`:""}${plan.local?`<div class="muted" style="font-size:12px">${sinCupo?"Hoy la IA ya no puede más: este lo he montado yo. Mañana vuelve.":"Hecho sin IA (no llego al servidor ahora mismo)."}</div>`:""}
    <div class="pp-plan-b">${ruta?`<a class="pp-btn" href="${ruta}" target="_blank" rel="noopener">🗺️ Ruta completa</a>`:""}<button onclick="PPguardar(0)">💾 Guardar</button>${s.para==="Ambas"&&q?`<button onclick="PPguardar(1)">💌 Proponer a ${otra(q)}</button>`:""}
      <button class="ghost" onclick="PPplan('${s.fecha}','${s.f[0]}',${JSON.stringify(ultimo.pedido||"").replace(/"/g,"&quot;")},1${ultimo.fijo?",PPfijo":""})">🔁 Otra idea</button><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
}
window.PPguardar = propone=>{
  if(!ultimo) return; const { s, plan } = ultimo, q = yoQ();
  const titulo = (plan.titulo || plan.paradas.map(p=>p.x.p.tit).join(" → ")).slice(0,60);
  S.eventos = S.eventos || []; if(!S.eventos.some(e=>e.fecha===s.fecha && e.titulo===titulo)) S.eventos.push({ id:uid(), titulo, fecha:s.fecha, emoji:"✨", nota: plan.paradas.map(p=>`${p.hora||""} ${p.x.p.tit}`.trim()).join(" · ").slice(0,300) });
  recordar(s.fecha, s.f[0], titulo, plan.paradas[0]?.x.p.h?.id || "", s.para);
  if(propone && q){ try{ window.avisarA && avisarA(otra(q), `💌 ${q} te propone una salida`, `${A().cuandoTxt(s.fecha)} ${s.f[2].toLowerCase()}: ${titulo}`, "./?v=horario", "plan-"+s.fecha); }catch(e){} }
  guardar(); cerrar(); toast(propone ? `💌 Propuesto a ${otra(q)} y guardado en vuestros planes` : "✨ Guardado en vuestros planes"); try{ confeti(); }catch(e){}
};


/* ---------- 🔎 Buscador de TODOS los planes de la ciudad (Achi: "sin faltar nada") ----------
   Busca en todo lo cargado (Agenda cultural, Google Eventos, Ticketmaster) con filtros,
   y con un toque busca lo que escribáis directamente en Google Eventos. */
const CATS = [["musica","🎵","Música",/concert|concierto|música|music|jazz|rock|pop |festival|òpera|opera|coral|dj/i],["teatro","🎭","Teatro y danza",/teatre|teatro|theatre|dansa|danza|dance|musical|circ/i],
  ["humor","😂","Humor",/humor|monòleg|monólogo|comedy|comèdia|stand.?up|impro/i],["expos","🖼️","Expos y museos",/exposici|museu|museo|exhibit|galeria|mostra/i],
  ["cine","🎬","Cine",/cinema|cine|film|pel·lícula|projecci/i],["talleres","✂️","Talleres y cursos",/taller|curs|workshop|classe|clase/i],["gastro","🍷","Comida y bebida",/gastronom|tast|cata|vi |vins|cervesa|cerveza|food|menjar|brunch/i],
  ["deporte","🏃","Deporte",/esport|deport|sport|cursa|hoquei|hockey|futbol|bàsquet/i],["rutas","🗺️","Rutas y visitas",/ruta|visita|itinerari|passeig|excursi|tour/i],
  ["mercados","🛍️","Mercados y ferias",/mercat|mercado|fira|feria|market/i],["charlas","🎤","Charlas y libros",/xerrada|conferènci|charla|llibre|libro|poesia|lectura|debat/i],["fiesta","🎉","Fiesta y noche",/festa|fiesta|party|nit |club|ball /i]];
const BQ = { q:"", cuando:"todo", precio:"todo", cat:"", orden:"ia", n:30, web:[], webQ:"", cargando:0, libre:"", franja:"", fav:"", mapa:"", entendido:"" };
const norm = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function finde(){ const api = A(), d = new Date(); const wd = (d.getDay()+6)%7; const a = new Date(d); a.setDate(d.getDate() + Math.max(0, 5-wd)); const b = new Date(a); b.setDate(a.getDate()+ (wd===6?0:1)); return [fechaLocal(wd===6?d:a), fechaLocal(wd===6?d:b)]; }
function rango(){ const api = A(), h = api.fechaMas(0);
  return BQ.cuando==="hoy" ? [h,h] : BQ.cuando==="manana" ? [api.fechaMas(1),api.fechaMas(1)] : BQ.cuando==="finde" ? finde() : BQ.cuando==="7" ? [h, api.fechaMas(6)] : /^d:\d{4}-\d\d-\d\d$/.test(BQ.cuando) ? [BQ.cuando.slice(2), BQ.cuando.slice(2)] : [h, api.fechaMas(60)]; }
function resultados(){
  const api = A(); if(!api) return [];
  const [d0, d1] = rango(), pals = norm(BQ.q).split(/\s+/).filter(w=>w.length>1), lim = BQ.precio==="gratis" ? 0 : BQ.precio==="todo" ? null : +BQ.precio, cat = CATS.find(c=>c[0]===BQ.cat);
  const vistos = new Set();
  const extraFav = BQ.fav ? (S.planFav||[]).map(f=>({ ...f, f:f.f||f.i, s:"", c:"", fuente:"Guardado" })) : [];
  const lista = [...BQ.web, ...api.agenda, ...extraFav].filter(e=>{
    if(!e.t || e.f < d0 || e.i > d1) return false;
    const k = norm(e.t).slice(0,40)+e.i; if(vistos.has(k)) return false;
    if(e.inf && !/infantil|nin|famili|peque/.test(norm(BQ.q))) return false;   // lo de peques, solo si lo buscáis
    const txt = norm(e.t+" "+e.s+" "+e.c+" "+e.lugar+" "+(e.via||""));
    if(pals.length && !pals.every(w=>txt.includes(w))) return false;
    if(cat && !cat[3].test(e.t+" "+e.c+" "+e.s)) return false;
    const pr = api.precioDe(e); if(lim!=null && pr!=null && pr>lim) return false;   // sin precio: se queda, marcado "precio sin confirmar"
    if(BQ.fav && !(S.planFav||[]).some(f=>f.t===e.t && f.i===e.i)) return false;
    if(BQ.libre && window.RDapi && !RDapi.encajeLibre(e, BQ.libre==="dos" ? ["Vale","Achi"] : [BQ.libre])) return false;
    if(BQ.franja){ const [a,b] = BQ.franja==="noche" ? [20,24] : BQ.franja==="tarde" ? [14,20] : [6,14], ds = []; for(let d = e.i>d0?e.i:d0, n = 0; d<=e.f && d<=d1 && n<7; n++){ ds.push(d); const x = new Date(d+"T12:00"); x.setDate(x.getDate()+1); d = fechaLocal(x); } if(!ds.some(d=>api.caeEn(e, d, a, b))) return false; }
    vistos.add(k); return true; });
  lista.sort((a,b)=> BQ.orden==="ia" && window.RDapi ? (puntoIA(b)-puntoIA(a)) : BQ.orden==="precio" ? ((api.precioDe(a)??999)-(api.precioDe(b)??999)) : (a.i===b.i ? (api.horaDe(a)??99)-(api.horaDe(b)??99) : (a.i<b.i?-1:1)));
  return lista;
}
function puntoIA(e){ if(e._pi!=null && e._pv===BQ.v) return e._pi; const pf = BQ.pf || (BQ.pf = RDapi.perfil()), api = A(); let v = 0;
  const gid = e.gid || (api.gustosTodos().find(id=>{ const h = api.Hd(id); return h && api.encaja(e, h); })||""); v += (pf.pesos[gid]||0)*.4 + (gid?1:0);
  const c = RDapi.cuenta(e, gid); v += c.estado==="si" ? 1 : c.estado==="se_pasa" ? -1.5 : 0; if(RDapi.encajeLibre(e, ["Vale","Achi"])) v += 1.2;
  if(e.img) v += .2; e._pi = v; e._pv = BQ.v; return v; }
function fechaTxt(e){ const api = A(), h = api.fechaMas(0), d = e.i < h ? h : e.i, hr = api.horaDe(e), largo = e.i!==e.f;
  return `${api.cuandoTxt(d)}${d!==h && d!==api.fechaMas(1) ? " "+(+d.slice(8))+"/"+(+d.slice(5,7)) : ""}${hr!=null && !largo ? " · "+Math.floor(hr)+":"+String(Math.round((hr%1)*60)).padStart(2,"0") : largo ? ` · hasta el ${+e.f.slice(8)}/${+e.f.slice(5,7)}` : ""}`; }
function extrasRes(e){ const R = window.RDapi; if(!R) return ""; const api = A();
  const gid = e.gid || (api.gustosTodos().find(id=>{ const h = api.Hd(id); return h && api.encaja(e, h); })||"");
  const lib = R.encajeLibre(e, ["Vale","Achi"]) || R.encajeLibre(e, ["Vale"]) || R.encajeLibre(e, ["Achi"]), c = R.cuenta(e, gid);
  const t = lib && api.lluviaEn ? api.lluviaEn(lib.s.fecha, lib.s.f) : null, h = gid ? api.Hd(gid) : null;
  return `<div class="pp-b-tags">${h?`<span class="g">${h.e} ${esc(h.n)}</span>`:""}${lib?`<span class="ok">🕒 ${esc(lib.txt)}</span>`:""}${t?`<span>${t.lluvia>=50?"🌧️":"☀️"} ${t.temp}°</span>`:""}${api.presu()!=null&&api.presu()<999?`<span class="${c.estado}">≈ ${String(Math.round(c.total)).replace(".",",")} € p.p.</span>`:""}</div>`; }
/* 🗺️ mapa con teselas de OpenStreetMap (sin librerías) */
function mapaHTML(r){
  const pts = r.filter(e=>e.lat && e.lon).slice(0, 60); const c = S.casaPos;
  if(!pts.length) return `<div class="muted pp-b-v">Ninguno de estos trae coordenadas para el mapa (los de la Agenda y Ticketmaster sí).</div>`;
  const lats = pts.map(e=>e.lat).concat(c?[c.lat]:[]), lons = pts.map(e=>e.lon).concat(c?[c.lon]:[]);
  const W = 340, Hh = 260, la0 = Math.min(...lats), la1 = Math.max(...lats), lo0 = Math.min(...lons), lo1 = Math.max(...lons);
  const X = (lon,z) => (lon+180)/360*256*2**z, Y = (lat,z) => { const r = lat*Math.PI/180; return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*256*2**z; };
  let z = 15; while(z>9 && (X(lo1,z)-X(lo0,z) > W-40 || Y(la0,z)-Y(la1,z) > Hh-40)) z--;
  const cx = (X(lo0,z)+X(lo1,z))/2, cy = (Y(la0,z)+Y(la1,z))/2, ox = cx-W/2, oy = cy-Hh/2;
  const tiles = []; for(let tx=Math.floor(ox/256); tx<=Math.floor((ox+W)/256); tx++) for(let ty=Math.floor(oy/256); ty<=Math.floor((oy+Hh)/256); ty++) tiles.push(`<img src="https://tile.openstreetmap.org/${z}/${tx}/${ty}.png" style="left:${tx*256-ox}px;top:${ty*256-oy}px" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`);
  const idx = e => resCache.indexOf(e);
  return `<div class="pp-mapa" style="height:${Hh}px"><div class="pp-mapa-in" style="width:${W}px;height:${Hh}px">${tiles.join("")}
    ${c?`<span class="pp-pin casa" style="left:${X(c.lon,z)-ox}px;top:${Y(c.lat,z)-oy}px">🏠</span>`:""}
    ${pts.map(e=>`<button class="pp-pin" style="left:${X(e.lon,z)-ox}px;top:${Y(e.lat,z)-oy}px" onclick="PPpin(${idx(e)})" title="${esc(e.t)}">${(CATS.find(k=>k[3].test(e.t+" "+e.c+" "+e.s))||[0,"📍"])[1]}</button>`).join("")}</div>
    <small class="pp-mapa-c">© OpenStreetMap</small></div><div id="ppPinInfo"></div>`;
}
window.PPpin = i=>{ const e = resCache[i], el = document.getElementById("ppPinInfo"); if(!e || !el) return; const api = A();
  el.innerHTML = `<div class="pp-pin-i"><b>${esc(e.t)}</b><small>${esc(fechaTxt(e))}${e.lugar?" · "+esc(e.lugar):""} · ${api.precioTxt(api.precioDe(e))}</small><div class="pp-l-b">${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener" onclick="PPbVer(${i})">🔗 Ver</a>`:""}<a href="#" onclick="PPbFav(${i});return false">🤍 Guardar</a><a href="#" onclick="PPbPlan(${i});return false">✨ Plan alrededor</a></div></div>`; };
/* 🧠 entiende frases: "sábado noche gratis jazz", "barato este finde", "mañana por la tarde teatro" */
function entender(txt){
  let t = " "+norm(txt)+" "; const hecho = []; const api = A();
  const quita = re => { t = t.replace(re, " "); };
  const dias = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"];
  if(/ (hoy|esta noche|esta tarde) /.test(t)){ BQ.cuando = "hoy"; hecho.push("hoy"); quita(/ hoy | esta (noche|tarde) /); }
  else if(/ manana (por la|a la)? ?(tarde|noche|manana)? /.test(t) && !/ por la manana /.test(t.replace(/ manana por la manana /," "))){ BQ.cuando = "manana"; hecho.push("mañana"); quita(/ manana /); }
  if(/ (finde|fin de semana|este finde) /.test(t)){ BQ.cuando = "finde"; hecho.push("finde"); quita(/ (este )?(finde|fin de semana) /); }
  if(/ (esta semana|proximos dias) /.test(t)){ BQ.cuando = "7"; hecho.push("7 días"); quita(/ (esta semana|proximos dias) /); }
  const d = dias.findIndex(x=>t.includes(" "+x+" ")); if(d>=0){ const hoyD = new Date().getDay(); const n = (d-hoyD+7)%7; BQ.cuando = n===0 ? "hoy" : n===1 ? "manana" : "d:"+api.fechaMas(n); hecho.push(dias[d].replace("sabado","sábado").replace("miercoles","miércoles")); quita(new RegExp(" (el |este )?"+dias[d]+" ")); }
  if(/ (gratis|gratuito|free) /.test(t)){ BQ.precio = "gratis"; hecho.push("gratis"); quita(/ (gratis|gratuito|free) /); }
  else if(/ (barato|baratito|economico|poco dinero) /.test(t)){ BQ.precio = "10"; hecho.push("barato (≤10 €)"); quita(/ (barato|baratito|economico|poco dinero) /); }
  const m = t.match(/ (?:menos de|hasta|max|maximo)? ?(\d{1,3}) ?(?:€|euros?) /); if(m){ const n = +m[1]; BQ.precio = n<=10 ? "10" : n<=25 ? "25" : "50"; hecho.push("≤"+n+" €"); quita(/ (?:menos de|hasta|max|maximo)? ?\d{1,3} ?(?:€|euros?) /); }
  if(/ (por la noche|de noche|noche) /.test(t)){ BQ.franja = "noche"; hecho.push("por la noche"); quita(/ (por la |de )?noche /); }
  else if(/ (por la tarde|tarde) /.test(t)){ BQ.franja = "tarde"; hecho.push("por la tarde"); quita(/ (por la )?tarde /); }
  else if(/ por la manana /.test(t)){ BQ.franja = "manana"; hecho.push("por la mañana"); quita(/ por la manana /); }
  if(/ (juntas|las dos|libres) /.test(t)){ BQ.libre = "dos"; hecho.push("cuando estáis libres las dos"); quita(/ (juntas|las dos|libres) /); }
  const PAL = { concierto:"musica", conciertos:"musica", musica:"musica", teatro:"teatro", danza:"teatro", musical:"teatro", monologo:"humor", monologos:"humor", comedia:"humor", humor:"humor",
    expo:"expos", expos:"expos", exposicion:"expos", museo:"expos", museos:"expos", cine:"cine", peli:"cine", pelicula:"cine", taller:"talleres", talleres:"talleres", curso:"talleres",
    cena:"gastro", cenar:"gastro", tapas:"gastro", cata:"gastro", vino:"gastro", brunch:"gastro", deporte:"deporte", partido:"deporte", ruta:"rutas", rutas:"rutas", excursion:"rutas", visita:"rutas",
    mercado:"mercados", mercadillo:"mercados", feria:"mercados", charla:"charlas", libro:"charlas", poesia:"charlas", fiesta:"fiesta", discoteca:"fiesta", bailar:"fiesta" };
  const pw = t.trim().split(/\s+/).find(x=>PAL[x]);
  if(pw){ const cat = CATS.find(c=>c[0]===PAL[pw]); BQ.cat = cat[0]; hecho.push(cat[2].toLowerCase()); quita(new RegExp(" "+pw+" ")); }
  quita(/ (algo|de|para|un|una|el|la|los|las|en|y|con|plan|planes|por|que|hacer|ir|a|al|me|nos|apetece|quiero|queremos) /g); quita(/ (algo|de|para|un|una|el|la|en|y|con|por|que|a) /g);
  return { resto: t.replace(/\s+/g," ").trim(), hecho };
}
let resCache = [];
function resHTML(){
  const api = A(), r = resultados(); resCache = r; const ver = r.slice(0, BQ.n);
  const total = api.agenda.length + BQ.web.length;
  if(!total) return `<div class="muted pp-b-v">Cargando la agenda de ${esc(S.ciudad?.nom||"vuestra ciudad")}…${!S.ciudad?" (elegid primero vuestra ciudad abajo)":""}</div>`;
  return `${BQ.entendido?`<div class="pp-b-ent">🧠 Entendido: ${esc(BQ.entendido)}</div>`:""}<div class="pp-b-n"><b>${r.length}</b> plan${r.length===1?"":"es"} de ${total} en ${esc(S.ciudad?.nom||"la ciudad")}</div>
    ${BQ.webs?.length && BQ.webQ===BQ.q.trim() ? `<div class="pp-b-webs"><b>🌐 En la web sobre «${esc(BQ.webQ)}»</b>${BQ.webs.map(w=>`<a href="${esc(w.u)}" target="_blank" rel="noopener">${esc(w.t)}<small>${esc(w.d||"")}${w.d&&w.s?" · ":""}${esc(w.s||"")}</small></a>`).join("")}</div>` : ""}
    ${BQ.mapa ? mapaHTML(r) : ""}
    ${ver.map((e,i)=>{ const pr = api.precioDe(e), p = { lat:e.lat, lon:e.lon, donde:e.lugar }, t = trayecto(p);
      return `<div class="pp-b-r">${e.img?`<img src="${esc(e.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:`<span class="pp-b-e">${(CATS.find(c=>c[3].test(e.t+" "+e.c+" "+e.s))||[0,"📅"])[1]}</span>`}
        <div><b>${esc(e.t)}</b><small>${esc(fechaTxt(e))}${e.lugar?" · "+esc(e.lugar):""}</small>
        <small><span class="h2-precio${pr===0?" gratis":""}${pr==null&&BQ.precio!=="todo"?" sinconf":""}">${pr==null&&BQ.precio!=="todo"?"💬 precio sin confirmar":api.precioTxt(pr)}</span> ${esc(e.fuente||"Agenda cultural")}${e.via&&e.via!==e.fuente?" · "+esc(e.via):""}</small>
        ${api.marcas(e)}${extrasRes(e)}
        <div class="pp-l-b">${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener" onclick="PPbVer(${i})">🔗 Ver</a>`:""}${t?`<a href="${t.url}" target="_blank" rel="noopener">${t.txt||"🧭 Cómo llegar"}</a>`:""}<a href="#" onclick="PPbFav(${i});return false">${(S.planFav||[]).some(f=>f.t===e.t&&f.i===e.i)?"❤️":"🤍"} Guardar</a><a href="#" onclick="PPbCal(${i});return false">📅 Calendario</a><a href="#" onclick="PPbAdd(${i});return false">➕ A planes</a><a href="#" onclick="PPbPlan(${i});return false">✨ Plan alrededor</a></div></div></div>`; }).join("")}
    ${r.length>BQ.n?`<button class="ghost pp-b-mas" onclick="BQ_mas()">Ver ${Math.min(30, r.length-BQ.n)} más</button>`:""}
    ${!r.length?`<div class="muted pp-b-v">No encuentro nada con esos filtros. Prueba a quitar alguno${BQ.q?` o búscalo en Google 👇`:""}</div>`:""}`;
}
function pintarRes(){ const el = document.getElementById("ppRes"); if(el) el.innerHTML = resHTML(); }
function chips(nombre, ops){ return ops.map(([v,t])=>`<button class="chip${BQ[nombre]===v?" on":""}" onclick="BQ_set('${nombre}','${v}')">${t}</button>`).join(""); }
function buscadorHTML(){
  const pres = A()?.presu();
  return `<div class="card pp-busca" id="ppBusca"><h2>🔎 Buscador de planes en ${esc(S.ciudad?.nom||"vuestra ciudad")}</h2>
    <div class="pp-b-in"><input id="ppQ" value="${esc(BQ.raw && BQ.entendido ? BQ.raw : BQ.q)}" placeholder="Escribe como hablas: «sábado noche gratis jazz»" oninput="BQ_q(this.value)" onkeydown="if(event.key==='Enter'){BQ_pensar();this.blur()}"><button class="pp-b-go" onclick="BQ_pensar()" title="Entender la frase">🧠</button></div>
    <div class="pp-b-f">${chips("cuando",[["todo","Todo"],["hoy","Hoy"],["manana","Mañana"],["finde","Finde"],["7","7 días"]].concat(/^d:/.test(BQ.cuando)?[[BQ.cuando, "📅 "+new Date(BQ.cuando.slice(2)+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric"})]]:[]))}</div>
    <div class="pp-b-f">${chips("precio",[["todo","💶 Cualquier precio"],["gratis","🆓 Gratis"],["10","≤10 €"],["25","≤25 €"],["50","≤50 €"]])}</div>
    <div class="pp-b-f pp-b-cats">${[["", "✨ Todo"], ...CATS.map(c=>[c[0], c[1]+" "+c[2]])].map(([v,t])=>`<button class="chip${BQ.cat===v?" on":""}" onclick="BQ_set('cat','${v}')">${t}</button>`).join("")}</div>
    <div class="pp-b-f">${chips("libre",[["","🕒 Cualquier momento"],["dos","💞 Libres las dos"],["Vale","Libre Vale"],["Achi","Libre Achi"]])}</div>
    <div class="pp-b-f">${chips("franja",[["","Todo el día"],["manana","🌅 Mañana"],["tarde","☀️ Tarde"],["noche","🌙 Noche"]])}</div>
    <div class="pp-b-f"><span class="muted" style="font-size:12px">Ordenar:</span>${chips("orden",[["ia","🧠 lo mejor para vosotras"],["fecha","📅 por fecha"],["precio","💶 más baratos"]])}${chips("fav",[["","Todos"],["1",`❤️ Guardados (${(S.planFav||[]).length})`]])}${chips("mapa",[["","☰ Lista"],["1","🗺️ Mapa"]])}</div>
    <div class="pp-b-web"><button onclick="BQ_web()" ${BQ.cargando?"disabled":""}>🌐 ${BQ.cargando?"Buscando en Google…":BQ.q?`Buscar «${esc(BQ.q.slice(0,30))}» también en Google`:"Escribe algo y búscalo también en Google"}</button><small>Para lo que no esté ya en las agendas: Eventbrite, Fever, Time Out, webs de salas…</small></div>
    <div id="ppRes">${resHTML()}</div></div>`;
}
window.BQ_pensar = ()=>{ const el = document.getElementById("ppQ"); const v = (el?.value||BQ.q).trim(); if(!v) return;
  const { resto, hecho } = entender(v); BQ.entendido = hecho.join(" · "); BQ.q = resto; BQ.raw = v; anotarBusq(v); BQ.v = (BQ.v||0)+1;
  const box = document.getElementById("ppBusca"); if(box){ const y = scrollY; box.outerHTML = buscadorHTML(); scrollTo(0,y); }
  if(!hecho.length && !resto) toast("Prueba con algo como: «sábado noche gratis jazz»"); };
function anotarBusq(v){ S.planBusq = S.planBusq || []; const q = String(v).trim().slice(0,60); if(q.length<3) return; const u = S.planBusq[S.planBusq.length-1]; if(u && (q.startsWith(u.q) || u.q.startsWith(q))) S.planBusq.pop(); S.planBusq.push({ q, en:Date.now() }); S.planBusq = S.planBusq.slice(-40); clearTimeout(BQ.tg); BQ.tg = setTimeout(()=>{ try{ guardar(); }catch(e){} }, 4000); }
window.BQ_q = v=>{ BQ.q = v; BQ.entendido = ""; BQ.n = 30; clearTimeout(BQ.t); BQ.t = setTimeout(()=>{ anotarBusq(v); pintarRes(); const b = document.querySelector(".pp-b-web button"); if(b && !BQ.cargando) b.innerHTML = `🌐 ${BQ.q?`Buscar «${esc(BQ.q.slice(0,30))}» también en Google`:"Escribe algo y búscalo también en Google"}`; }, 180); };
window.BQ_set = (k,v)=>{ BQ[k] = v; BQ.n = 30; BQ.v = (BQ.v||0)+1; BQ.pf = null; const el = document.getElementById("ppBusca"); if(el){ const y = scrollY; el.outerHTML = buscadorHTML(); scrollTo(0,y); } };
window.BQ_mas = ()=>{ BQ.n += 30; pintarRes(); };
window.BQ_web = async ()=>{
  const api = A(), q = BQ.q.trim(); if(q.length<2){ document.getElementById("ppQ")?.focus(); toast("Escribe primero qué buscar 🙂"); return; }
  if(!api.SRV || !S.ciudad){ toast("Hace falta el servidor de avisos y vuestra ciudad"); return; }
  BQ.cargando = 1; BQ_set("q", q);
  try{ const r = await fetch(api.SRV+"/buscar", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:api.HOG, ciudad:S.ciudad.nom, tz:Intl.DateTimeFormat().resolvedOptions().timeZone, q }) }); const j = await r.json();
    if(j.google===false) toast("Falta conectar Google Eventos (se hace con publicar.py)");
    const h = api.fechaMas(0);
    const nuevos = (j.eventos||[]).filter(e=>(e.f||e.i)>=h).map(api.deServidor); BQ.webs = j.webs||[]; if(j.error) throw 0;
    BQ.web = [...nuevos, ...BQ.web.filter(x=>!nuevos.some(n=>n.id===x.id))].slice(0,150); BQ.webQ = q;
    toast(nuevos.length ? `🌐 ${nuevos.length} planes más de Google` : BQ.webs.length ? "🌐 Google no da eventos con fecha, pero sí páginas que hablan de ello" : "Google no trae nada nuevo para eso");
  }catch(e){ toast("No pude buscar en Google ahora"); }
  BQ.cargando = 0; BQ_set("q", q);
};
const jsonE = e => encodeURIComponent(JSON.stringify({ t:e.t, i:e.i, f:e.f, lugar:e.lugar, url:e.url, pr:A().precioDe(e), hh:e.hh, gid:e.gid||"", lat:e.lat, lon:e.lon, img:e.img, k:e.k, venta:e.venta }));
window.PPbVer = i=>{ const e = resCache[i]; if(e && window.RDver) RDver(jsonE(e)); };
window.PPbFav = i=>{ const e = resCache[i]; if(!e || !window.RDfav) return; RDfav(jsonE(e)); pintarRes(); };
window.PPbCal = i=>{ const e = resCache[i]; if(e && window.RDcal) RDcal(jsonE(e)); };
window.PPbAdd = i=>{ const e = resCache[i]; if(!e) return; const api = A(), fecha = e.i < api.fechaMas(0) ? api.fechaMas(0) : e.i;
  S.eventos = S.eventos || []; const titulo = e.t.slice(0,60); if(!S.eventos.some(x=>x.fecha===fecha && x.titulo===titulo)) S.eventos.push({ id:uid(), titulo, fecha, emoji:"🎟️", nota:[fechaTxt(e), e.lugar, e.url].filter(Boolean).join(" · ").slice(0,300) });
  recordar(fecha, "", titulo, "", "Ambas"); guardar(); toast("🎟️ Añadido a vuestros planes"); };
window.PPbPlan = i=>{ const e = resCache[i]; if(!e) return; const api = A(), fecha = e.i < api.fechaMas(0) ? api.fechaMas(0) : e.i, hr = api.horaDe(e);
  const fr = hr==null ? "tarde" : (api.FR.find(x=>hr>=x[3] && hr<x[4])||api.FR[2])[0];
  window.PPfijo = { tipo:"agenda", h:{ id:"busca", e:"🎟️", n:"Lo que elegisteis" }, tit:e.t, sub:e.s, donde:e.lugar, hora: hr!=null ? `${Math.floor(hr)}:${String(Math.round((hr%1)*60)).padStart(2,"0")}` : "", url:e.url, img:e.img, precio:api.precioDe(e), lat:e.lat, lon:e.lon, fuente:e.fuente||"Agenda cultural" };
  PPplan(fecha, fr, "", 0, window.PPfijo); };
// el buscador va en su propia tarjeta, justo después de los planes
document.addEventListener("DOMContentLoaded", ()=>{ const base = V.horario; if(!base) return;
  V.horario = () => { const h = base(), i = h.indexOf('<div class="card"><h2>Lo que nos gusta</h2>'); return i>0 ? h.slice(0,i) + buscadorHTML() + h.slice(i) : h + buscadorHTML(); }; });
// cuando llega la agenda, se rellenan los resultados
setInterval(()=>{ const el = document.getElementById("ppRes"); if(!el) return; const n = (A()?.agenda.length||0) + BQ.web.length; if(n!==BQ.vistos){ BQ.vistos = n; if(document.activeElement?.id!=="ppQ" || n) pintarRes(); } }, 1500);

/* ---------- estilos ---------- */
const st = document.createElement("style"); st.textContent = `
.pp-b-in{display:flex;gap:6px}.pp-b-in input{flex:1}.pp-b-go{flex:none;width:46px;border-radius:14px;padding:0;font-size:20px}
.pp-b-ent{background:#f1ecff;color:#5b3fd9;border-radius:12px;padding:6px 10px;font-size:12.5px;font-weight:700;margin:6px 0}
.pp-b-tags{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.pp-b-tags span{background:#f3eef7;border-radius:999px;padding:1px 7px;font-size:11px;color:#4a3d5a}.pp-b-tags .ok{background:#e9e3ff;color:#5b3fd9;font-weight:700}.pp-b-tags .g{background:#fff4d6;color:#7a5600}.pp-b-tags .si{background:#e3f7ee;color:#167a55}.pp-b-tags .se_pasa{background:#ffe3e8;color:#b3204a}
.pp-mapa{position:relative;overflow:hidden;border-radius:16px;margin:8px 0;background:#e8e4ee}.pp-mapa-in{position:absolute;left:50%;top:0;transform:translateX(-50%)}.pp-mapa-in img{position:absolute;width:256px;height:256px;max-width:none}
.pp-pin{position:absolute;transform:translate(-50%,-100%);background:#fff;border:2px solid #7c5cff;border-radius:50% 50% 50% 0;width:30px;height:30px;padding:0;font-size:15px;line-height:24px;box-shadow:0 3px 8px #0003;rotate:0deg}.pp-pin.casa{border-color:#f0508c;display:flex;align-items:center;justify-content:center}
.pp-mapa-c{position:absolute;right:6px;bottom:4px;font-size:10px;background:#fffc;padding:0 4px;border-radius:4px}
.pp-pin-i{background:#fff;border:1px solid #eee5f5;border-radius:14px;padding:8px 10px;margin-bottom:8px}.pp-pin-i b{display:block;font-size:14px}.pp-pin-i small{display:block;color:#7a6f86;font-size:12px}
.pp-fila{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}
.pp-ruta{font-size:12px;font-weight:700;color:#2f6fd8;background:#eaf2ff;border-radius:99px;padding:3px 9px;text-decoration:none}
.pp-ab{font-size:11px;color:#1d8a5c;background:#e3f7ef;border-radius:99px;padding:2px 8px}.pp-ab.no{color:#b03050;background:#ffe6ec}
.pp-voto{margin-left:auto;display:flex;gap:4px}.pp-voto button{background:#f5f2fa;border:0;border-radius:99px;padding:3px 8px;font-size:14px;box-shadow:none;min-height:0}
.pp-nuevo{margin-top:6px;font-size:12px;font-weight:700;color:#7C5CFF;background:linear-gradient(90deg,#f1ecff,#fff0f6);border-radius:10px;padding:4px 8px}
.pp-ia{display:block;width:100%;margin:6px 0 2px;border:0;border-radius:14px;padding:10px;font-weight:800;color:#fff;background:linear-gradient(120deg,#7C5CFF,#F0508C);box-shadow:0 6px 16px rgba(124,92,255,.3)}
.pp-pide{background:linear-gradient(135deg,#1E1528,#3b2a74);color:#fff;border-radius:16px;padding:12px;margin-bottom:10px}.pp-pide b{display:block;margin-bottom:8px}
.pp-pide-f{display:grid;grid-template-columns:1fr;gap:6px}.pp-pide input,.pp-pide select{width:100%;border-radius:12px;border:0;padding:10px;font:inherit;font-size:14px}.pp-pide button{border:0;border-radius:12px;padding:10px;font-weight:800;background:#ffd36b;color:#1E1528}
.pp-valora{background:#fff7e2;border:1.5px solid #ffd36b;border-radius:14px;padding:10px 12px;margin-bottom:10px}.pp-valora small{display:block;color:var(--muted);font-size:12px;margin:2px 0 6px}
.pp-valora div{display:flex;flex-wrap:wrap;gap:4px}.pp-valora button{font-size:12px;padding:4px 8px;border-radius:99px;min-height:0}
.pp-aprende{font-size:12px;color:var(--muted);margin:0 2px 10px}.pp-aprende b{color:var(--ink,#1E1528)}.pp-aprende a{color:#7C5CFF;font-weight:700}
.pp-pensando{text-align:center;padding:18px 6px}.pp-pensando b{display:block;font-size:18px;margin-top:14px}.pp-pensando small{color:var(--muted)}
.pp-orbita{position:relative;width:110px;height:110px;margin:0 auto;animation:pp-gira 2.4s linear infinite}.pp-orbita span{position:absolute;font-size:26px;left:50%;top:50%;margin:-16px}
.pp-orbita span:nth-child(1){transform:translate(0,-40px)}.pp-orbita span:nth-child(2){transform:translate(40px,0)}.pp-orbita span:nth-child(3){transform:translate(0,40px)}.pp-orbita span:nth-child(4){transform:translate(-40px,0)}
@keyframes pp-gira{to{transform:rotate(360deg)}}
.pp-plan-h small{color:#7C5CFF;font-weight:700;font-size:12px}.pp-plan-h h3{margin:4px 0;font-size:22px}.pp-plan-h p{margin:0 0 8px;color:var(--muted);font-size:14px}
.pp-linea{list-style:none;padding:0;margin:10px 0;position:relative}.pp-linea:before{content:"";position:absolute;left:58px;top:14px;bottom:14px;width:3px;border-radius:3px;background:linear-gradient(#7C5CFF,#F0508C)}
.pp-linea li{display:grid;grid-template-columns:44px 30px 1fr;gap:6px;align-items:start;padding:6px 0}.pp-hora{font-weight:800;font-size:13px;padding-top:6px;text-align:right}
.pp-punto{position:relative;z-index:1;width:30px;height:30px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #f1ecff;display:grid;place-items:center;font-size:16px}
.pp-linea b{display:block;font-size:15px;line-height:1.25}.pp-linea small{display:block;color:var(--muted);font-size:12px}.pp-linea i{display:block;font-size:13px;color:#7C5CFF;margin-top:2px}
.pp-l-b{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}.pp-l-b a{font-size:12px;font-weight:700;color:#2f6fd8;background:#eaf2ff;border-radius:99px;padding:3px 9px;text-decoration:none}
.pp-coste{font-weight:700;margin:4px 0 8px}.pp-plan-b{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.pp-plan-b>*{flex:1 1 45%}
.pp-busca h2{margin-bottom:8px}.pp-b-in input{width:100%;border-radius:14px;border:2px solid #e9e1f5;padding:12px;font:inherit;font-size:15px}
.h2-precio.sinconf{background:#fff4d6;color:#7a5600}
.pp-b-f{display:flex;gap:6px;overflow-x:auto;padding:6px 0 2px;scrollbar-width:none;align-items:center}.pp-b-f .chip{flex:none}
.pp-b-web{margin:8px 0}.pp-b-web button{width:100%;border:0;border-radius:14px;padding:10px;font-weight:800;background:#eaf2ff;color:#2f6fd8}.pp-b-web small{display:block;text-align:center;color:var(--muted);font-size:11px;margin-top:4px}
.pp-b-webs{background:#eef4ff;border-radius:14px;padding:10px 12px;margin:8px 0}.pp-b-webs>b{font-size:13px;color:#1E1528}.pp-b-webs a{display:block;padding:8px 0;border-top:1px solid #dbe6fb;color:#2559b0;font-weight:700;font-size:13.5px;text-decoration:none}.pp-b-webs small{display:block;font-weight:500;color:#5d6780;font-size:12px}
.pp-b-n{font-size:13px;color:var(--muted);margin:8px 0 4px}.pp-b-n b{color:var(--ink,#1E1528);font-size:16px}
.pp-b-r{display:flex;gap:10px;padding:10px 0;border-top:1px solid #f0eaf6}.pp-b-r>img,.pp-b-e{width:64px;height:64px;flex:none;border-radius:12px;object-fit:cover;background:#f5f2fa;display:grid;place-items:center;font-size:28px}
.pp-b-r b{display:block;font-size:14px;line-height:1.25}.pp-b-r small{display:block;font-size:12px;color:var(--muted);margin-top:2px}.pp-b-r .h2-precio{margin:0 4px 0 0}
.pp-b-mas{width:100%;margin-top:8px}.pp-b-v{padding:10px 0;font-size:13px}
.pp-btn{display:block;text-align:center;border-radius:14px;padding:10px;font-weight:800;background:#eaf2ff;color:#2f6fd8;text-decoration:none}`;
document.head.appendChild(st);
})();
