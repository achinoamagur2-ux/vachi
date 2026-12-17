/* =====================================================================
   Vachi · Nuestro horario (versión avanzada)
   - Semana real (hoy + 6 días) con cambios solo para una fecha, y
     "semana tipo" que se repite.
   - Gustos y aficiones de cada una + ciudad.
   - Planes para los ratos libres: si estáis libres las dos, con los
     gustos de las dos; si solo una, con los suyos.
     Fuentes gratis y sin claves:
       · OpenStreetMap (Overpass): sitios reales cerca (museos, rutas,
         rocódromos, playas, cines, teatros, piscinas…).
       · Open-Meteo: el tiempo, para no proponer playa si llueve.
       · Calendarios iCal que pegues (Luma "Add iCal Subscription",
         Google Calendar público, la agenda del ayuntamiento…), leídos
         por el Worker de avisos (ruta /ics).
       · Botones para buscar en Google, Meetup y Luma con la búsqueda
         ya escrita (sus API son de pago o están cerradas).
   - Aviso a las 9:00: "Hoy tenéis tiempo libre y he encontrado este plan"
     (ruta /planes del Worker).
   Se carga después de cita.js.
   ===================================================================== */
(function(){
const FR = [["manana","🌅","Mañana",9,13],["comida","🍽️","Mediodía",13,16],["tarde","☀️","Tarde",16,20],["noche","🌙","Noche",20,24]];
const DL = ["lunes","martes","miércoles","jueves","viernes","sábado","domingo"], DC = ["L","M","X","J","V","S","D"];
const SRV = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,""), HOG = (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi";

/* ---------- aficiones: qué buscar en el mapa y qué hacer en casa ---------- */
const H = [
 { id:"senderismo", e:"🥾", n:"Senderismo", out:1, osm:[["route","hiking"],["leisure","nature_reserve"]], kw:["senderismo","hiking","trekking","ruta","montaña"], q:"rutas de senderismo cerca de", casa:["Planead la próxima ruta en el mapa y preparad la mochila"] },
 { id:"naturaleza", e:"🌳", n:"Parques y naturaleza", out:1, osm:[["leisure","park"],["leisure","garden"]], kw:["parque","jardín","naturaleza","botánico"], q:"parques bonitos en", casa:["Picnic en el salón con mantel en el suelo"] },
 { id:"playa", e:"🏖️", n:"Playa y mar", out:1, osm:[["natural","beach"]], kw:["playa","beach","mar"], q:"playas cerca de", casa:["Noche de película de mar con algo fresquito"] },
 { id:"buceo", e:"🤿", n:"Buceo y snorkel", out:1, osm:[["sport","scuba_diving"],["shop","scuba_diving"]], kw:["buceo","snorkel","diving","submarinismo"], q:"bautismo de buceo en", casa:["Documental del fondo del mar (y jugar a Achi bucea 🫧)"] },
 { id:"remo", e:"🛶", n:"Remo y kayak", out:1, osm:[["sport","canoe"],["sport","rowing"],["sport","kayak"]], kw:["kayak","remo","paddle","sup","canoa"], q:"alquiler de kayak en", casa:["Buscad juntas una escapada con kayak para el finde"] },
 { id:"hockey", e:"🏑", n:"Hockey", osm:[["sport","field_hockey"],["sport","hockey"]], kw:["hockey"], q:"partido de hockey en", casa:["Ver un partido de hockey online y animar como locas"] },
 { id:"padel", e:"🎾", n:"Pádel y tenis", osm:[["sport","padel"],["sport","tennis"]], kw:["pádel","padel","tenis"], q:"pistas de pádel en", casa:["Torneo de ping-pong de mesa improvisado"] },
 { id:"gym", e:"🏋️", n:"Gym y fuerza", osm:[["leisure","fitness_centre"]], kw:["crossfit","gym","fuerza","entrenamiento"], q:"clase de prueba gratis gimnasio", casa:["Rutina de fuerza juntas de 20 minutos en el salón"] },
 { id:"correr", e:"🏃", n:"Correr", out:1, osm:[["leisure","track"]], kw:["running","carrera","correr","5k","10k"], q:"grupos de running en", casa:["Salid a correr 20 minutos al atardecer"] },
 { id:"bici", e:"🚲", n:"Bici", out:1, osm:[["amenity","bicycle_rental"]], kw:["bici","ciclismo","bike"], q:"rutas en bici por", casa:["Engrasad las bicis y planead una ruta"] },
 { id:"escalada", e:"🧗", n:"Escalada", osm:[["sport","climbing"]], kw:["escalada","boulder","climbing","rocódromo"], q:"rocódromo boulder en", casa:["Ver un documental de escalada"] },
 { id:"natacion", e:"🏊", n:"Natación", osm:[["leisure","swimming_pool"]], kw:["natación","piscina","swim"], q:"piscina cubierta en", casa:["Baño largo con sales y música"] },
 { id:"yoga", e:"🧘", n:"Yoga y meditación", osm:[["sport","yoga"]], kw:["yoga","meditación","mindfulness","pilates"], q:"clase de yoga en", casa:["Yoga en pareja de 15 minutos con un vídeo"] },
 { id:"baile", e:"💃", n:"Baile", osm:[["leisure","dance"],["amenity","dancing_school"]], kw:["baile","salsa","bachata","danza","cueca","dance"], q:"clases de baile en pareja en", casa:["Clase de baile por YouTube en el salón"] },
 { id:"cocina", e:"🍳", n:"Cocinar", osm:[["amenity","cooking_school"],["amenity","marketplace"]], kw:["cocina","taller de cocina","gastronomía","cooking","food"], q:"taller de cocina en", casa:["Cocinad una receta nueva del recetario de Vachi","Reto: cena con lo que haya en la nevera"] },
 { id:"comer", e:"🍽️", n:"Comer fuera", osm:[["amenity","restaurant"]], kw:["restaurante","degustación","brunch","food"], q:"restaurantes nuevos en", casa:["Cena de restaurante en casa: menú escrito y velas"] },
 { id:"cafe", e:"☕", n:"Cafeterías", osm:[["amenity","cafe"]], kw:["café","brunch","coffee"], q:"cafeterías con encanto en", casa:["Café especial en casa con algo dulce"] },
 { id:"vino", e:"🍷", n:"Vino y catas", osm:[["shop","wine"],["craft","winery"]], kw:["cata","vino","wine","bodega"], q:"cata de vinos en", casa:["Cata a ciegas en casa con dos vinos"] },
 { id:"cine", e:"🎬", n:"Cine", osm:[["amenity","cinema"]], kw:["cine","película","film","proyección"], q:"cartelera de cine hoy en", casa:["Noche de peli con palomitas y manta"] },
 { id:"teatro", e:"🎭", n:"Teatro", osm:[["amenity","theatre"]], kw:["teatro","obra","musical","theatre"], q:"teatro esta semana en", casa:["Leed en voz alta una obra corta, cada una un personaje"] },
 { id:"comedia", e:"😂", n:"Monólogos", osm:[["amenity","theatre"]], kw:["monólogo","stand-up","comedia","comedy","impro"], q:"monólogos stand up esta semana en", casa:["Ver un especial de comedia juntas"] },
 { id:"conciertos", e:"🎸", n:"Conciertos", osm:[["amenity","music_venue"],["amenity","nightclub"]], kw:["concierto","música en directo","live music","jam","festival"], q:"conciertos esta semana en", casa:["Karaoke en casa, 5 canciones cada una"] },
 { id:"museos", e:"🏛️", n:"Museos", osm:[["tourism","museum"]], kw:["museo","exposición","museum"], q:"museos gratis hoy en", casa:["Visita virtual a un museo del mundo"] },
 { id:"arte", e:"🎨", n:"Arte y pintura", osm:[["tourism","gallery"],["amenity","arts_centre"]], kw:["arte","pintura","galería","exposición","acuarela","taller"], q:"talleres de pintura en", casa:["Pintad la una a la otra en 20 minutos"] },
 { id:"foto", e:"📸", n:"Fotografía", out:1, osm:[["tourism","viewpoint"]], kw:["fotografía","photo","foto"], q:"miradores para fotos en", casa:["Sesión de fotos en casa con luz de ventana"] },
 { id:"lectura", e:"📚", n:"Lectura", osm:[["amenity","library"],["shop","books"]], kw:["libro","lectura","presentación","club de lectura","book"], q:"club de lectura en", casa:["Una hora de lectura juntas en el sofá"] },
 { id:"juegos", e:"🎲", n:"Juegos de mesa", osm:[["shop","games"]], kw:["juegos de mesa","board game","escape room"], q:"bar de juegos de mesa en", casa:["Torneo de juegos de mesa con apuesta de besos"] },
 { id:"idiomas", e:"🗣️", n:"Idiomas", osm:[], kw:["intercambio de idiomas","language exchange","tándem"], q:"intercambio de idiomas en", casa:["15 minutos de hebreo y 15 de chileno 😄"] },
 { id:"tech", e:"💻", n:"Tecnología y charlas", osm:[["amenity","coworking_space"]], kw:["tech","charla","meetup","startup","ia","programación","data"], q:"charlas de tecnología en", casa:["Charla TED juntas y comentarla"] },
 { id:"ciencia", e:"🔬", n:"Ciencia", osm:[["tourism","museum"]], kw:["ciencia","science","planetario","divulgación"], q:"actividades de ciencia en", casa:["Experimento casero divertido"] },
 { id:"viajes", e:"✈️", n:"Viajes y escapadas", osm:[["tourism","attraction"]], kw:["viaje","excursión","escapada","tour","visita guiada"], q:"escapadas de un día desde", casa:["Planear el próximo viaje en el mapa de Vachi"] },
 { id:"mercados", e:"🛍️", n:"Mercadillos", osm:[["amenity","marketplace"]], kw:["mercadillo","mercado","feria","vintage","market"], q:"mercadillos este fin de semana en", casa:["Ordenar el armario y montar vuestro propio mercadillo"] },
 { id:"voluntariado", e:"🤝", n:"Voluntariado", osm:[["amenity","animal_shelter"]], kw:["voluntariado","volunteer","solidario"], q:"voluntariado puntual en", casa:["Preparad una caja de cosas para donar"] },
 { id:"animales", e:"🐾", n:"Animales", out:1, osm:[["tourism","zoo"],["tourism","aquarium"]], kw:["animales","zoo","acuario"], q:"acuario o granja escuela en", casa:["Documental de animales con manta"] },
 { id:"spa", e:"💆", n:"Spa y relax", osm:[["leisure","sauna"],["amenity","public_bath"]], kw:["spa","termas","baños árabes","relax","masaje"], q:"spa baños árabes en", casa:["Noche de spa: mascarillas, velas y masaje"] },
 { id:"manual", e:"✂️", n:"Manualidades", osm:[["shop","craft"]], kw:["taller","manualidades","cerámica","diy","craft"], q:"taller de cerámica en", casa:["Haced algo con las manos: cerámica, pulseras o un álbum"] },
 { id:"plantas", e:"🌱", n:"Plantas", osm:[["shop","garden_centre"]], kw:["plantas","jardinería","huerto","botánico"], q:"vivero bonito en", casa:["Cambiar de maceta las plantas juntas"] },
 { id:"series", e:"📺", n:"Series", osm:[], kw:[], q:"estrenos de series esta semana", casa:["Maratón de 2 capítulos de vuestra serie"] },
 { id:"musica", e:"🎶", n:"Tocar música", osm:[["shop","musical_instrument"]], kw:["jam session","open mic","música"], q:"open mic jam session en", casa:["Tocad una canción juntas (guitarra de Vale incluida)"] }
];
const Hd = id => H.find(h=>h.id===id);

/* ---------- datos ---------- */
function asegurar(){
  if(!S.horario) S.horario = {Vale:{},Achi:{}};
  if(!S.horarioDias) S.horarioDias = {};
  if(!S.gustos) S.gustos = { Vale:{h:[], otros:""}, Achi:{h:[], otros:""} };
  ["Vale","Achi"].forEach(q=>{ S.gustos[q] = S.gustos[q] || {h:[], otros:""}; });
  if(!S.fuentesPlanes) S.fuentesPlanes = [];
}
const wd = fecha => (new Date(fecha+"T12:00").getDay()+6)%7;
const fechaMas = n => { const d = new Date(); d.setDate(d.getDate()+n); return fechaLocal(d); };
function libreEn(q, fecha, f){
  const o = (S.horarioDias[fecha]||{})[q];
  if(Array.isArray(o)) return o.includes(f);
  return ((S.horario[q]||{})[wd(fecha)]||[]).includes(f);
}
function huecos(dias=7){
  const out = [], hNow = new Date().getHours();
  for(let i=0;i<dias;i++){ const fecha = fechaMas(i);
    FR.forEach(f=>{ if(i===0 && hNow >= f[4]) return;
      const v = libreEn("Vale",fecha,f[0]), a = libreEn("Achi",fecha,f[0]);
      if(v||a) out.push({ fecha, f, para: v&&a ? "Ambas" : v ? "Vale" : "Achi", i }); }); }
  return out;
}

/* ---------- fuentes externas (con caché) ---------- */
const cache = k => { try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } };
const guardaC = (k,v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
let tiempo = null, lugares = null, eventos = null, cargando = null;
async function cargarTiempo(){
  const c = S.ciudad; if(!c) return null;
  const k = "vachi-pl-tiempo", v = cache(k); if(v && v.c===c.nom && Date.now()-v.t < 3*3600e3) return v.d;
  try{ const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&hourly=precipitation_probability,temperature_2m&forecast_days=7&timezone=auto`);
    const j = await r.json(); const d = {}; (j.hourly?.time||[]).forEach((t,i)=>{ d[t.slice(0,13)] = [j.hourly.precipitation_probability?.[i]??0, j.hourly.temperature_2m?.[i]??15]; });
    guardaC(k, { t:Date.now(), c:c.nom, d }); return d; }catch(e){ return v ? v.d : null; }
}
function gustosTodos(){ return [...new Set([...(S.gustos.Vale.h||[]), ...(S.gustos.Achi.h||[])])]; }
async function cargarLugares(){
  const c = S.ciudad; if(!c) return [];
  const ids = gustosTodos().filter(id=>(Hd(id)?.osm||[]).length).sort();
  if(!ids.length) return [];
  const k = "vachi-pl-osm", v = cache(k), firma = c.nom+"|"+ids.join(",");
  if(v && v.f===firma && Date.now()-v.t < 7*864e5) return v.d;
  const R = 9000, sel = [...new Set(ids.flatMap(id=>Hd(id).osm.map(([a,b])=>`nwr["${a}"="${b}"]["name"](around:${R},${c.lat},${c.lon});`)))];
  const q = `[out:json][timeout:25];(${sel.join("")});out center tags 400;`;
  try{ const r = await fetch("https://overpass-api.de/api/interpreter", { method:"POST", body:"data="+encodeURIComponent(q), headers:{"Content-Type":"application/x-www-form-urlencoded"} });
    const j = await r.json();
    const d = (j.elements||[]).map(e=>({ n:e.tags?.name, lat:e.lat??e.center?.lat, lon:e.lon??e.center?.lon, t:e.tags||{}, w:e.tags?.website||e.tags?.["contact:website"]||"" })).filter(x=>x.n && x.lat);
    guardaC(k, { t:Date.now(), f:firma, d }); return d; }catch(e){ return v ? v.d : []; }
}
function parseICS(txt){
  const L = txt.replace(/\r\n[ \t]/g,"").replace(/\n[ \t]/g,"").split(/\r?\n/), out = []; let e = null;
  const fecha = (val, params)=>{ const m = val.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if(!m) return null;
    if(!m[4]) return new Date(+m[1], +m[2]-1, +m[3], 0, 0);
    if(m[7]) return new Date(Date.UTC(+m[1], +m[2]-1, +m[3], +m[4], +m[5]));
    return new Date(+m[1], +m[2]-1, +m[3], +m[4], +m[5]); };
  const des = s=>s.replace(/\\n/gi," ").replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\\\/g,"\\");
  for(const l of L){
    if(l==="BEGIN:VEVENT") e = {}; else if(l==="END:VEVENT"){ if(e && e.ini) out.push(e); e = null; }
    else if(e){ const i = l.indexOf(":"); if(i<0) continue; const [k, ...ps] = l.slice(0,i).split(";"), v = l.slice(i+1);
      if(k==="SUMMARY") e.tit = des(v).slice(0,120); if(k==="DTSTART") e.ini = fecha(v); if(k==="DTEND") e.fin = fecha(v);
      if(k==="LOCATION") e.lugar = des(v).slice(0,120); if(k==="URL") e.url = v.trim(); if(k==="DESCRIPTION") e.desc = des(v).slice(0,300); }
  }
  return out;
}
async function cargarEventos(){
  const fs = S.fuentesPlanes||[]; if(!fs.length || !SRV) return [];
  const k = "vachi-pl-ics", v = cache(k) || {}; const todos = [];
  for(const f of fs){
    let ev = v[f.url] && Date.now()-v[f.url].t < 6*3600e3 ? v[f.url].e : null;
    if(!ev){ try{ const r = await fetch(SRV+"/ics", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG, url:f.url }) });
        const j = await r.json(); if(j.ics){ ev = parseICS(j.ics).filter(e=>e.ini && e.ini > Date.now()-864e5 && e.ini < Date.now()+15*864e5).map(e=>({ ...e, ini:+e.ini, fin:e.fin?+e.fin:null })); v[f.url] = { t:Date.now(), e:ev }; f.error = ""; } else f.error = j.error||"error"; }
      catch(e){ f.error = "sin conexión"; } }
    (ev||[]).forEach(e=>todos.push({ ...e, fuente:f.nom||"Calendario", hobby:f.hobby||"" }));
  }
  guardaC(k, v); return todos;
}
async function cargarTodo(forzar){
  if(cargando && !forzar) return cargando;
  cargando = (async()=>{ [tiempo, lugares, eventos] = await Promise.all([cargarTiempo(), cargarLugares(), cargarEventos()]); return true; })();
  return cargando;
}

/* ---------- el buscador de planes ---------- */
function seed(s){ let h = 2166136261; for(const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ()=>((h = Math.imul(h ^ (h>>>15), 2246822507) >>> 0) / 4294967296); }
function baraja(l, r){ l = l.slice(); for(let i=l.length-1;i>0;i--){ const j = (r()*(i+1))|0; [l[i],l[j]] = [l[j],l[i]]; } return l; }
function gustosPara(para, r){
  r = r || (()=>.5);
  if(para!=="Ambas") return baraja(S.gustos[para].h||[], r);
  const v = baraja(S.gustos.Vale.h||[], r), a = baraja(S.gustos.Achi.h||[], r), comun = v.filter(x=>a.includes(x)), resto = [];
  for(let i=0;i<Math.max(v.length,a.length);i++){ if(v[i] && !comun.includes(v[i])) resto.push(v[i]); if(a[i] && !comun.includes(a[i])) resto.push(a[i]); }
  // juntas: primero lo que os gusta a las dos, pero mezclado con lo de cada una para no repetir siempre lo mismo
  const out = []; while(comun.length || resto.length){ if(comun.length) out.push(comun.shift()); if(resto.length) out.push(resto.shift()); }
  return out;
}
const NOCHE = new Set(["cine","teatro","comedia","conciertos","comer","vino","baile","juegos","musica","spa","idiomas","tech"]);
function lluviaEn(fecha, f){ if(!tiempo) return null; let m = 0, t = 0, n = 0; for(let h=f[3]; h<f[4]; h++){ const x = tiempo[`${fecha}T${String(h).padStart(2,"0")}`]; if(x){ m = Math.max(m, x[0]); t += x[1]; n++; } } return n ? { lluvia:m, temp: Math.round(t/n) } : null; }
const distKm = (a,b,c,d)=>{ const R = 6371, x = (c-a)*Math.PI/180, y = (d-b)*Math.PI/180, s = Math.sin(x/2)**2 + Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2; return 2*R*Math.asin(Math.sqrt(s)); };
function coincide(texto, h){ const t = (texto||"").toLowerCase(); return (h.kw||[]).some(k=>t.includes(k.toLowerCase())); }
function planesPara(slot, max=3){
  const { fecha, f, para } = slot, rnd = seed(fecha+f[0]+para), gs = gustosPara(para, seed(fecha+para)), out = [], clima = lluviaEn(fecha, f);
  const malTiempo = clima && (clima.lluvia>=55 || clima.temp<6), deNoche = f[0]==="noche";
  const ciudad = S.ciudad?.nom || "";
  // 1) eventos de calendarios que caen en el hueco y encajan con los gustos
  const t0 = new Date(fecha+"T00:00"); t0.setHours(f[3]); const t1 = new Date(fecha+"T00:00"); t1.setHours(f[4]);
  (eventos||[]).filter(e=>e.ini>=+t0 && e.ini<+t1).forEach(e=>{
    const h = gs.map(Hd).find(h=>h && (e.hobby===h.id || coincide(e.tit+" "+(e.desc||""), h)));
    if(h || (!gs.length)) out.push({ tipo:"evento", h: h||{e:"📅",n:"Evento"}, tit:e.tit, donde:e.lugar||"", hora:new Date(e.ini).toTimeString().slice(0,5), url:e.url||"", fuente:e.fuente, score: 3 });
  });
  // 2) sitios reales cerca según la afición
  const usados = new Set();
  gs.forEach((id,i)=>{ const h = Hd(id); if(!h || !(h.osm||[]).length || !lugares) return;
    if(h.out && (malTiempo || deNoche)) return; if(deNoche && !NOCHE.has(h.id)) return;
    const cand = lugares.filter(l=>h.osm.some(([k,v])=>l.t[k]===v) && !usados.has(l.n));
    if(!cand.length) return; const l = cand[(rnd()*cand.length)|0]; usados.add(l.n);
    const km = S.ciudad ? distKm(S.ciudad.lat, S.ciudad.lon, l.lat, l.lon) : 0;
    out.push({ tipo:"lugar", h, tit:`${h.e} ${h.n}: ${l.n}`, donde: km ? `a ${km<1?Math.round(km*1000)+" m":km.toFixed(1)+" km"}` : "", url:l.w, mapa:`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lon}#map=17/${l.lat}/${l.lon}`, gmaps:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.n+" "+ciudad)}`, fuente:"OpenStreetMap", score: 2 - i*.05 });
  });
  // 3) en casa, por si llueve, es tarde o no hay nada cerca
  gs.slice(0,4).forEach((id,i)=>{ const h = Hd(id); if(!h) return; const c = h.casa[(rnd()*h.casa.length)|0];
    out.push({ tipo:"casa", h, tit:c, donde:"en casa", fuente:"Ideas de Vachi", score: (malTiempo||deNoche ? 1.6 : 1) - i*.05 }); });
  if(!gs.length) out.push({ tipo:"casa", h:{e:"💡",n:"Idea"}, tit:"Contadle a Vachi vuestros gustos y aquí saldrán planes a vuestra medida", donde:"", fuente:"Vachi", score:0 });
  out.sort((a,b)=>b.score-a.score);
  // variedad: no repetir afición
  const vistos = new Set(), fin = []; for(const p of out){ const k = p.h.id||p.tit; if(vistos.has(k)) continue; vistos.add(k); fin.push(p); if(fin.length>=max) break; }
  fin.forEach(p=>{ p.clima = clima; p.busca = `${(p.h.q||p.h.n||"planes").toLowerCase()} ${ciudad}`.trim(); });
  return fin;
}
const cuandoTxt = (fecha)=>{ const d = diasHasta(fecha); return d===0 ? "Hoy" : d===1 ? "Mañana" : DL[wd(fecha)][0].toUpperCase()+DL[wd(fecha)].slice(1); };
const quienTxt = para => para==="Ambas" ? "💞 Las dos" : para==="Vale" ? "Solo Vale" : "Solo Achi";

/* ---------- avisos: se mandan al Worker los planes de los próximos días ---------- */
let firmaEnv = localStorage.getItem("vachi-pl-firma") || "";
async function mandarAvisos(){
  if(!SRV || !S.ciudad && !gustosTodos().length) return;
  const lista = [], porDia = {};
  huecos(7).forEach(s=>{ (porDia[s.fecha] = porDia[s.fecha] || []).push(s); });
  for(const fecha in porDia){
    const ss = porDia[fecha], juntas = ss.find(s=>s.para==="Ambas");
    if(juntas && (S.planesAviso?.Ambas ?? true)){ const p = planesPara(juntas,1)[0]; if(p) lista.push({ id:`pl-${fecha}-A`, fecha, para:"Ambas", titulo:`💞 Hoy tenéis tiempo libre (${juntas.f[2].toLowerCase()})`, cuerpo:`He encontrado este plan: ${p.tit}${p.donde?" · "+p.donde:""}` }); }
    ["Vale","Achi"].forEach(q=>{ if(juntas) return; const s = ss.find(s=>s.para===q); if(!s || (S.planesAviso?.[q] === false)) return; const p = planesPara(s,1)[0];
      if(p) lista.push({ id:`pl-${fecha}-${q[0]}`, fecha, para:q, titulo:`🌿 Hoy tienes ${s.f[2].toLowerCase()} libre`, cuerpo:`He encontrado este plan para ti: ${p.tit}${p.donde?" · "+p.donde:""}` }); });
  }
  const firma = JSON.stringify(lista); if(firma===firmaEnv) return;
  try{ const r = await fetch(SRV+"/planes", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG, lista, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
    if(r.ok){ firmaEnv = firma; localStorage.setItem("vachi-pl-firma", firma); } }catch(e){}
}

/* ---------- pantalla ---------- */
let modoH = "semana";
const celda = (fecha, f, editable) => {
  const v = libreEn("Vale",fecha,f[0]), a = libreEn("Achi",fecha,f[0]), cambio = (S.horarioDias[fecha]||{})[yo];
  return `<button class="h2-c${v&&a?" juntas":""}${Array.isArray(cambio)?" cambio":""}" ${editable?`onclick="H2marcar('${fecha}','${f[0]}')"`:""} aria-label="${f[2]}">${v&&a?"💞":`<i class="${v?"pv":""}"></i><i class="${a?"pa":""}"></i>`}</button>`;
};
const celdaTipo = (d, f) => { const v = ((S.horario.Vale||{})[d]||[]).includes(f[0]), a = ((S.horario.Achi||{})[d]||[]).includes(f[0]);
  return `<button class="h2-c${v&&a?" juntas":""}" onclick="marcarLibre(${d},'${f[0]}')">${v&&a?"💞":`<i class="${v?"pv":""}"></i><i class="${a?"pa":""}"></i>`}</button>`; };
function resumen(){
  const hs = huecos(7), j = hs.filter(h=>h.para==="Ambas"), sv = hs.filter(h=>h.para==="Vale"), sa = hs.filter(h=>h.para==="Achi");
  const prox = j[0];
  let cuenta = "";
  if(prox){ const ini = new Date(prox.fecha+"T00:00"); ini.setHours(prox.f[3]); const ms = ini - Date.now();
    cuenta = ms<=0 ? "¡ahora mismo!" : ms<3600e3 ? `en ${Math.round(ms/60000)} min` : ms<864e5 ? `en ${Math.round(ms/3600e3)} h` : `${cuandoTxt(prox.fecha).toLowerCase()}`; }
  return `<div class="h2-hero"><div class="h2-hero-m"><svg viewBox="-80 -96 160 136">${modeloSVG("Vale","feliz")}</svg><svg viewBox="-80 -96 160 136">${modeloSVG("Achi","feliz")}</svg></div>
    <div class="h2-hero-t"><small>Próximo rato juntas</small><b>${prox ? `${cuandoTxt(prox.fecha)} · ${prox.f[1]} ${prox.f[2].toLowerCase()}` : "Aún sin huecos juntas"}</b>${prox?`<span>${cuenta}</span>`:""}</div></div>
    <div class="h2-stats"><div><b>${j.length}</b><small>💞 juntas</small></div><div><b>${sv.length}</b><small><i class="pv"></i> solo Vale</small></div><div><b>${sa.length}</b><small><i class="pa"></i> solo Achi</small></div><div><b>${j.length*3+((sv.length+sa.length)*3)}</b><small>horas libres</small></div></div>`;
}
function tarjetaPlan(p, slot, i){
  const otra_ = slot.para==="Ambas" ? null : slot.para;
  const g = `https://www.google.com/search?q=${encodeURIComponent(p.busca+" "+(cuandoTxt(slot.fecha)==="Hoy"?"hoy":""))}`;
  const mu = `https://www.meetup.com/find/?keywords=${encodeURIComponent((p.h.kw||[p.h.n||""])[0]||"")}&location=${encodeURIComponent(S.ciudad?.nom||"")}&source=EVENTS`;
  const lu = `https://lu.ma/discover`;
  return `<div class="h2-plan ${p.tipo}"><div class="h2-plan-e">${p.h.e||"✨"}</div><div class="h2-plan-t"><b>${esc(p.tit)}</b>
      <small>${p.tipo==="evento"?`🕐 ${p.hora} · `:""}${p.donde?esc(p.donde)+" · ":""}${esc(p.fuente)}${p.clima?` · ${p.clima.lluvia>=55?"🌧️":p.clima.lluvia>=25?"⛅":"☀️"} ${p.clima.temp}°`:""}</small>
      <div class="h2-plan-b">${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">🔗 Ver</a>`:""}${p.mapa?`<a href="${p.gmaps}" target="_blank" rel="noopener">📍 Mapa</a>`:""}
      <button onclick="H2guardarPlan('${slot.fecha}','${slot.f[0]}',${i})">➕ A planes</button>${slot.para==="Ambas"&&yo?`<button onclick="H2proponer('${slot.fecha}','${slot.f[0]}',${i})">💌 Proponer</button>`:""}</div>
      <div class="h2-busca">🔎 Buscar más: <a href="${g}" target="_blank" rel="noopener">Google</a> · <a href="${mu}" target="_blank" rel="noopener">Meetup</a> · <a href="${lu}" target="_blank" rel="noopener">Luma</a></div></div></div>`;
}
function planesHTML(){
  if(!S.ciudad || !gustosTodos().length) return `<div class="h2-vacio">${!S.ciudad?"📍 Elige vuestra ciudad":""}${!S.ciudad&&!gustosTodos().length?" y ":""}${!gustosTodos().length?"🎯 marcad vuestros gustos":""} (abajo) y aquí salen planes reales para cada rato libre.</div>`;
  const todos = huecos(7), hs = todos.slice(0, verTodos ? 14 : 5); if(!hs.length) return `<div class="h2-vacio">Marcad vuestros huecos libres en la semana y aquí aparecerán planes 🗓️</div>`;
  return hs.map((s,k)=>{ const ps = planesPara(s), key = s.fecha+s.f[0], abierto = k===0 || abiertos.has(key), vis = abierto ? ps : ps.slice(0,1);
    return `<div class="h2-slot ${s.para==="Ambas"?"juntas":""}"><div class="h2-slot-h"><b>${cuandoTxt(s.fecha)} · ${s.f[1]} ${s.f[2]}</b><span class="h2-para ${s.para}">${quienTxt(s.para)}</span></div>${vis.map((p,i)=>tarjetaPlan(p,s,i)).join("")}
      ${!abierto && ps.length>1 ? `<button class="h2-mas" onclick="H2abrir('${key}')">+${ps.length-1} idea${ps.length>2?"s":""} más</button>` : ""}</div>`; }).join("")
    + (todos.length>5 ? `<button class="ghost h2-todos" onclick="H2todos()">${verTodos?"Ver menos":`Ver los ${todos.length} ratos libres de la semana`}</button>` : "");
}
function gustosHTML(){
  const q = (yo==="Vale"||yo==="Achi") ? yo : null, o = q ? otra(q) : null;
  const mios = q ? S.gustos[q].h : [], suyos = o ? S.gustos[o].h : [];
  return `<div class="h2-gustos">${H.map(h=>{ const m = mios.includes(h.id), s = suyos.includes(h.id);
      return `<button class="h2-g${m?" on":""}${s?" suyo":""}" onclick="H2gusto('${h.id}')"><span>${h.e}</span>${h.n}${m&&s?"<em>💞</em>":s?`<em title="A ${o} le gusta">${o[0]}</em>`:""}</button>`; }).join("")}</div>
    ${q?`<label class="h2-otros">Otras cosas que te gustan (${q})<input id="h2Otros" value="${esc(S.gustos[q].otros||"")}" placeholder="Ej.: cerámica, k-pop, mercados navideños" onchange="H2otros(this.value)"></label>`:""}
    <div class="muted" style="font-size:12px">💞 = os gusta a las dos · la letra = solo a la otra</div>`;
}
function ciudadHTML(){
  return `<div class="h2-ciudad">${S.ciudad?`📍 <b>${esc(S.ciudad.nom)}</b> <button class="ghost" onclick="H2ciudad()">Cambiar</button>`:`<button onclick="H2ciudad()">📍 Elegir nuestra ciudad</button>`}</div>`;
}
function fuentesHTML(){
  const fs = S.fuentesPlanes||[];
  return `${fs.map(f=>`<div class="h2-fuente"><span>📅</span><div class="grow"><b>${esc(f.nom)}</b><small>${esc(f.url.slice(0,60))}${f.url.length>60?"…":""}${f.error?` · ⚠️ ${esc(f.error)}`:""}</small></div><button class="ghost" onclick="H2quitarFuente('${f.id}')">Quitar</button></div>`).join("") || `<div class="muted" style="font-size:13px">Aún no hay calendarios. Añadid los de Luma u otros que os gusten y saldrán sus eventos cuando estéis libres.</div>`}
    <button class="ghost" style="margin-top:8px" onclick="H2nuevaFuente()">＋ Añadir calendario (enlace iCal)</button>
    <details class="h2-ayuda"><summary>¿De dónde saco el enlace?</summary><p><b>Luma:</b> abre el calendario que te guste (por ejemplo el de tu ciudad o de un grupo) → en el lateral «Add iCal Subscription» → copia el enlace.<br><b>Google Calendar público:</b> Configuración del calendario → «Dirección pública en formato iCal».<br><b>Meetup:</b> su API ahora es solo de pago (Meetup Pro), así que usamos el botón «Meetup» de cada plan, que abre la búsqueda ya hecha.<br><b>Google:</b> su API de búsqueda está cerrada a cuentas nuevas y se apaga en 2027, así que el botón «Google» abre la búsqueda escrita.</p></details>
    ${SRV?"":`<div class="muted" style="font-size:12px;margin-top:6px">⚠️ Para leer calendarios y mandar avisos hace falta el servidor de avisos (se configura con publicar.py).</div>`}`;
}
V.horario = (()=>{ const base = V.horario; return () => {
  asegurar();
  const viejo = base(), i1 = viejo.indexOf('<div class="card">'), i2 = viejo.indexOf('<div class="card">', i1+5);
  const tarjetaAyuda = i2>0 ? viejo.slice(i1, i2) : "";
  const dias = Array.from({length:7},(_,i)=>fechaMas(i));
  const editable = yo==="Vale"||yo==="Achi";
  const sem = modoH==="semana" ? `<div class="h2-grid"><div></div>${dias.map((f,i)=>`<div class="h2-d${i===0?" hoy":""}"><b>${i===0?"Hoy":DC[wd(f)]}</b><small>${+f.slice(8)}</small></div>`).join("")}
      ${FR.map(f=>`<div class="h2-f">${f[1]}</div>${dias.map(d=>celda(d,f,editable)).join("")}`).join("")}</div>
      <div class="muted h2-nota">Toca para cambiar <b>solo ese día</b> (${yo||"elige quién eres"}). Los días con borde punteado tienen un cambio. ${yo&&dias.some(d=>Array.isArray((S.horarioDias[d]||{})[yo]))?`<a href="#" onclick="H2reset();return false">Volver a mi semana tipo</a>`:""}</div>`
    : `<div class="h2-grid"><div></div>${DC.map((x,d)=>`<div class="h2-d"><b>${x}</b></div>`).join("")}${FR.map(f=>`<div class="h2-f">${f[1]}</div>${DC.map((_,d)=>celdaTipo(d,f)).join("")}`).join("")}</div>
      <div class="muted h2-nota">Tu semana de siempre: se repite cada semana. Marca cuándo <b>tú</b> sueles estar libre.</div>`;
  setTimeout(refrescarPlanes, 30);
  return `<div class="card h2-top">${resumen()}</div>
  ${tarjetaAyuda}
  <div class="card"><div class="h2-tit"><h2>Nuestra semana</h2><div class="h2-modo"><button class="${modoH==="semana"?"on":""}" onclick="H2modo('semana')">Esta semana</button><button class="${modoH==="tipo"?"on":""}" onclick="H2modo('tipo')">Semana tipo</button></div></div>
    <div class="leyenda"><span><i class="pv"></i>Vale</span><span><i class="pa"></i>Achi</span><span>💞 las dos</span></div>${sem}</div>
  <div class="card"><div class="h2-tit"><h2>Planes para vuestros ratos libres</h2><button class="ghost h2-rf" onclick="H2recargar()">↻</button></div>
    <div class="muted" style="font-size:13px;margin-bottom:8px">Juntas → con los gustos de las dos. Sola → solo con los tuyos. Cada mañana a las 9:00 os aviso del mejor plan del día.</div>
    <div id="h2Planes">${planesHTML()}</div>
    <div class="h2-avisos">🔔 Avisos de planes: ${["Ambas","Vale","Achi"].map(k=>`<button class="chip${(S.planesAviso?.[k] ?? true)?" on":""}" onclick="H2aviso('${k}')">${k==="Ambas"?"💞 juntas":"solo "+k}</button>`).join("")}</div></div>
  <div class="card"><h2>Lo que nos gusta</h2>${ciudadHTML()}${gustosHTML()}</div>
  <div class="card"><h2>Calendarios de eventos</h2>${fuentesHTML()}</div>`;
}; })();
let refrescando = false, verTodos = false; const abiertos = new Set();
window.H2abrir = k=>{ abiertos.add(k); const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); };
window.H2todos = ()=>{ verTodos = !verTodos; const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); };
async function refrescarPlanes(forzar){
  if(vista!=="horario" || refrescando) return; refrescando = true;
  try{ await cargarTodo(forzar); const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); mandarAvisos(); }catch(e){}
  refrescando = false;
}
window.H2recargar = ()=>{ localStorage.removeItem("vachi-pl-osm"); localStorage.removeItem("vachi-pl-ics"); localStorage.removeItem("vachi-pl-tiempo"); cargando = null; toast("Buscando planes nuevos… 🔎"); refrescarPlanes(true); };
window.H2modo = m=>{ modoH = m; pintar(); };
window.H2marcar = (fecha, f)=>{ if(!(yo==="Vale"||yo==="Achi")){ elegirPersona(); return; }
  asegurar(); const d = S.horarioDias[fecha] = S.horarioDias[fecha] || {};
  if(!Array.isArray(d[yo])) d[yo] = ((S.horario[yo]||{})[wd(fecha)]||[]).slice();
  const i = d[yo].indexOf(f); if(i>=0) d[yo].splice(i,1); else d[yo].push(f);
  // limpiar fechas pasadas
  Object.keys(S.horarioDias).forEach(k=>{ if(k<hoy()) delete S.horarioDias[k]; });
  guardar(); };
window.H2reset = ()=>{ Object.keys(S.horarioDias||{}).forEach(k=>{ if(S.horarioDias[k][yo]) delete S.horarioDias[k][yo]; }); guardar(); };
window.H2gusto = id=>{ if(!(yo==="Vale"||yo==="Achi")){ elegirPersona(); return; } asegurar(); const l = S.gustos[yo].h; const i = l.indexOf(id); if(i>=0) l.splice(i,1); else l.push(id); cargando = null; guardar(); };
window.H2otros = v=>{ asegurar(); S.gustos[yo].otros = v.slice(0,200); guardar(); };
window.H2aviso = k=>{ S.planesAviso = S.planesAviso || {}; S.planesAviso[k] = !(S.planesAviso[k] ?? true); firmaEnv = ""; guardar(); };
window.H2ciudad = ()=> abrir(`<h2>📍 Nuestra ciudad</h2><p class="muted">Para buscar sitios y el tiempo cerca de casa.</p>
  <div class="row" style="gap:6px"><input id="h2Q" class="grow" placeholder="Ej.: Tel Aviv, Concepción, Madrid…" onkeydown="if(event.key==='Enter')H2buscarCiudad()"><button onclick="H2buscarCiudad()">Buscar</button></div><div id="h2Res" style="margin-top:10px"></div>`);
window.H2buscarCiudad = async ()=>{ const q = document.getElementById("h2Q").value.trim(); if(!q) return; const r = document.getElementById("h2Res"); r.innerHTML = `<div class="muted">Buscando…</div>`;
  try{ const j = await (await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es&q=${encodeURIComponent(q)}`)).json();
    window.__h2c = j; r.innerHTML = j.map((x,i)=>`<button class="ghost h2-res" onclick="H2elegirCiudad(${i})">${esc(x.display_name.split(",").slice(0,3).join(","))}</button>`).join("") || `<div class="muted">No la encuentro 🤔</div>`; }
  catch(e){ r.innerHTML = `<div class="muted">Sin conexión</div>`; } };
window.H2elegirCiudad = i=>{ const x = window.__h2c[i]; S.ciudad = { nom: x.display_name.split(",")[0].trim(), lat:+(+x.lat).toFixed(4), lon:+(+x.lon).toFixed(4) }; cargando = null; cerrar(); guardar(); toast(`📍 ${S.ciudad.nom}`); };
window.H2nuevaFuente = ()=> abrir(`<h2>📅 Añadir calendario</h2><p class="muted">Pega un enlace iCal (empieza por https:// o webcal://).</p>
  <label>Nombre<input id="h2Fn" placeholder="Ej.: Luma Tel Aviv, Agenda del ayuntamiento"></label>
  <label>Enlace<input id="h2Fu" placeholder="https://… .ics"></label>
  <label>¿De qué va? (opcional)<select id="h2Fh"><option value="">De todo, filtra por nuestros gustos</option>${H.map(h=>`<option value="${h.id}">${h.e} ${h.n}</option>`).join("")}</select></label>
  <div class="row" style="gap:8px;margin-top:12px"><button class="ghost grow" onclick="cerrar()">Cancelar</button><button class="grow" onclick="H2guardarFuente()">Añadir</button></div>`);
window.H2guardarFuente = ()=>{ let u = document.getElementById("h2Fu").value.trim().replace(/^webcal:\/\//i,"https://"); if(!/^https:\/\//i.test(u)){ toast("El enlace tiene que empezar por https://"); return; }
  asegurar(); S.fuentesPlanes.push({ id:uid(), nom: document.getElementById("h2Fn").value.trim() || "Calendario", url:u, hobby: document.getElementById("h2Fh").value }); cargando = null; cerrar(); guardar(); toast("📅 Calendario añadido"); };
window.H2quitarFuente = id=>{ S.fuentesPlanes = S.fuentesPlanes.filter(f=>f.id!==id); cargando = null; guardar(); };
function planDe(fecha, f, i){ const s = huecos(7).find(h=>h.fecha===fecha && h.f[0]===f); return s ? [s, planesPara(s)[i]] : []; }
window.H2guardarPlan = (fecha, f, i)=>{ const [s, p] = planDe(fecha, f, i); if(!p) return;
  S.eventos = S.eventos||[]; S.eventos.push({ id:uid(), titulo: p.tit.replace(/^\S+\s/,"").slice(0,60), fecha, emoji: p.h.e||"✨" }); guardar(); toast(`${p.h.e||"✨"} Añadido a vuestros planes`); };
window.H2proponer = (fecha, f, i)=>{ const [s, p] = planDe(fecha, f, i); if(!p || !yo) return;
  try{ window.avisarA && avisarA(otra(yo), `💌 ${yo} te propone un plan`, `${cuandoTxt(fecha)} ${s.f[2].toLowerCase()}: ${p.tit}`, "./?v=horario", "plan-"+fecha); }catch(e){}
  S.eventos = S.eventos||[]; if(!S.eventos.some(e=>e.fecha===fecha && e.titulo===p.tit.replace(/^\S+\s/,"").slice(0,60))) S.eventos.push({ id:uid(), titulo:p.tit.replace(/^\S+\s/,"").slice(0,60), fecha, emoji:p.h.e||"✨" });
  guardar(); toast(`💌 Se lo he propuesto a ${otra(yo)}`); };
window.H2prueba = { planesPara, huecos, parseICS, gustosPara, cargarTodo, H };

/* aviso suave en Inicio con el plan de hoy */
(function(){ const b = window.avisosSuaves; if(!b) return; window.avisosSuaves = function(){ const a = b();
  try{ asegurar(); if(yo && gustosTodos().length){ const s = huecos(1).find(h=>h.para==="Ambas" || h.para===yo);
      if(s){ const p = planesPara(s,1)[0]; if(p && p.tipo!=="casa" || p && s.para==="Ambas") a.push([p.h.e||"✨", `${s.para==="Ambas"?"Hoy tenéis":"Hoy tienes"} ${s.f[2].toLowerCase()} libre: ${p.tit}`, "ir('horario')"]); } } }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{ setTimeout(()=>{ try{ asegurar(); if(S.ciudad || gustosTodos().length) cargarTodo().then(mandarAvisos); }catch(e){} }, 6000); });

document.head.insertAdjacentHTML("beforeend", `<style>
.h2-top{background:linear-gradient(135deg,#fff0f5,#f1ecff)}
.h2-hero{display:flex;align-items:center;gap:10px}.h2-hero-m{display:flex}.h2-hero-m svg{width:58px;height:50px}.h2-hero-m svg+svg{margin-left:-14px}
.h2-hero-t small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:var(--muted);font-weight:700}.h2-hero-t b{display:block;font-family:Fredoka;font-size:19px;line-height:1.15}.h2-hero-t span{font-size:13px;color:#f0508c;font-weight:700}
.h2-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px}.h2-stats>div{background:#fff;border-radius:14px;padding:8px 4px;text-align:center;box-shadow:0 2px 8px rgba(30,21,40,.05)}
.h2-stats b{display:block;font-family:Fredoka;font-size:22px}.h2-stats small{font-size:10.5px;color:var(--muted)}
.h2-stats i,.h2-para i{display:inline-block;width:8px;height:8px;border-radius:50%}.pv{background:#7C5CFF}.pa{background:#F0508C}
.h2-tit{display:flex;align-items:center;justify-content:space-between;gap:8px}.h2-tit h2{margin:0}
.h2-modo{display:flex;background:#f3eff8;border-radius:99px;padding:3px}.h2-modo button{background:none;border:0;box-shadow:none;color:var(--muted);padding:6px 10px;font-size:12px;border-radius:99px}.h2-modo .on{background:#fff;color:#1E1528;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.08)}
.h2-grid{display:grid;grid-template-columns:28px repeat(7,1fr);gap:4px;margin-top:8px}
.h2-d{text-align:center;line-height:1.05;padding:3px 0;border-radius:10px}.h2-d b{display:block;font-size:12px}.h2-d small{font-size:10px;color:var(--muted)}.h2-d.hoy{background:#f0508c;color:#fff}.h2-d.hoy small{color:#fff}
.h2-f{display:flex;align-items:center;justify-content:center;font-size:15px}
.h2-c{height:40px;border-radius:12px;border:0;background:#f5f2fa;display:flex;align-items:center;justify-content:center;gap:3px;padding:0;box-shadow:none;font-size:18px}
.h2-c i{width:10px;height:26px;border-radius:6px;background:transparent}.h2-c i.pv{background:#7C5CFF}.h2-c i.pa{background:#F0508C}
.h2-c.juntas{background:linear-gradient(135deg,#ffe0ec,#e9e1ff);box-shadow:inset 0 0 0 2px #f0508c55}.h2-c.cambio{outline:2px dashed #ffb84a;outline-offset:-2px}
.h2-nota{font-size:12px;margin-top:8px}
.h2-slot{border-radius:16px;background:#faf8fd;padding:10px;margin-bottom:10px}.h2-slot.juntas{background:linear-gradient(135deg,#fff3f7,#f4f0ff)}
.h2-slot-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:14px}
.h2-para{font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;background:#fff}.h2-para.Ambas{color:#f0508c}.h2-para.Vale{color:#7C5CFF}.h2-para.Achi{color:#F0508C}
.h2-plan{display:flex;gap:10px;background:#fff;border-radius:14px;padding:10px;margin-top:6px;box-shadow:0 2px 8px rgba(30,21,40,.05)}
.h2-plan-e{font-size:26px;width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:12px;background:#f5f2fa}
.h2-plan.evento .h2-plan-e{background:#fff4d6}.h2-plan.lugar .h2-plan-e{background:#e3f7ef}
.h2-plan-t{flex:1;min-width:0}.h2-plan-t b{display:block;font-size:14px;line-height:1.25}.h2-plan-t small{display:block;font-size:11.5px;color:var(--muted);margin-top:2px}
.h2-plan-b{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}.h2-plan-b a,.h2-plan-b button{font-size:11.5px;padding:5px 9px;border-radius:99px;background:#f3eff8;color:#1E1528;text-decoration:none;border:0;box-shadow:none;font-weight:600}
.h2-plan-b button{background:#1E1528;color:#fff}
.h2-vacio{font-size:13px;color:var(--muted);background:#faf8fd;border-radius:14px;padding:12px}
.h2-avisos{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;margin-top:8px}
.h2-gustos{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.h2-g{position:relative;display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:99px;border:1.5px solid #ece6f5;background:#fff;color:#1E1528;font-size:12.5px;box-shadow:none}
.h2-g span{font-size:16px}.h2-g.on{background:#1E1528;color:#fff;border-color:#1E1528}.h2-g.suyo:not(.on){border-color:#F0508C88}
.h2-g em{font-style:normal;font-size:10px;font-weight:800;background:#F0508C;color:#fff;border-radius:99px;padding:1px 5px;margin-left:2px}.h2-g.on em{background:#fff;color:#F0508C}
.h2-otros{display:block;font-size:13px;margin-top:4px}.h2-otros input{width:100%;margin-top:4px}
.h2-ciudad{display:flex;align-items:center;gap:8px;font-size:14px}
.h2-res{display:block;width:100%;text-align:left;margin-top:6px}
.h2-fuente{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f0ebf7}.h2-fuente small{display:block;font-size:11px;color:var(--muted);word-break:break-all}
.h2-ayuda{font-size:12.5px;margin-top:10px}.h2-ayuda summary{font-weight:700;cursor:pointer}.h2-ayuda p{line-height:1.5}
.h2-rf{padding:6px 10px}
.h2-busca{font-size:11px;color:var(--muted);margin-top:6px}.h2-busca a{color:#7C5CFF;font-weight:700;text-decoration:none}
.h2-mas{display:block;margin:6px auto 0;background:none;border:0;box-shadow:none;color:#7C5CFF;font-weight:700;font-size:12.5px}
.h2-todos{width:100%}
</style>`);
})();
