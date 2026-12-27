/* =====================================================================
   Vachi · Nuestro horario (versión avanzada)
   - Semana real (hoy + 6 días) con cambios solo para una fecha, y
     "semana tipo" que se repite.
   - Gustos y aficiones de cada una + ciudad.
   - Planes para los ratos libres: si estáis libres las dos, con los
     gustos de las dos; si solo una, con los suyos.
     Fuentes gratis y sin claves:
       · Agenda cultural de Catalunya (datos abiertos de la Generalitat):
         eventos reales con fecha, hora, precio y enlace (Barcelona incluida).
       · Ajuntament de Barcelona, Luma, Ticketmaster y Google, leídos por el servidor (rutas /eventos y /refrescar).
       · OpenStreetMap (Overpass): sitios reales cerca (museos, rutas,
         rocódromos, playas, cines, teatros, piscinas…).
       · Open-Meteo: el tiempo, para no proponer playa si llueve.
       · Calendarios iCal que pegues (Luma "Add iCal Subscription",
         Google Calendar público, la agenda del ayuntamiento…), leídos
         por el Worker de avisos (ruta /ics).
       · Botones para buscar en Google, Meetup y Luma con la búsqueda
         ya escrita (sus API son de pago o están cerradas).
   - Los avisos (novedades, plan del día, cambios) los decide el servidor
     con lo que se le cuenta en /vigilar.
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
const Hd = id => H.find(h=>h.id===id) || otroDe(id);
// "Otras cosas que te gustan" también cuentan: cada palabra es una afición más
function otroDe(id){ if(!String(id).startsWith("o:")) return null; const w = id.slice(2); return { id, e:"⭐", n:w[0].toUpperCase()+w.slice(1), kw:[w], q:w+" en", casa:[`Buscad juntas algo de ${w} para hacer en casa`], osm:[] }; }
function otrosDe(q){ return ((S.gustos?.[q]?.otros)||"").split(/[,;\n]+| y /).map(x=>x.trim().toLowerCase()).filter(x=>x.length>2).slice(0,30).map(x=>"o:"+x); }

/* ---------- datos ---------- */
function asegurar(){
  if(!S.horario) S.horario = {Vale:{},Achi:{}};
  if(!S.horarioDias) S.horarioDias = {};
  if(!S.gustos) S.gustos = { Vale:{h:[], otros:""}, Achi:{h:[], otros:""} };
  ["Vale","Achi"].forEach(q=>{ S.gustos[q] = S.gustos[q] || {h:[], otros:""}; });
  if(!S.fuentesPlanes) S.fuentesPlanes = [];
  // la Noche de cita guardaba la ciudad como texto: aquí hace falta con coordenadas
  if(typeof S.ciudad==="string"){ S.ciudad = /^barcelona$/i.test(S.ciudad.trim()) ? { nom:"Barcelona", lat:41.3874, lon:2.1686 } : null; }
}
const wd = fecha => (new Date(fecha+"T12:00").getDay()+6)%7;
const fechaMas = n => { const d = new Date(); d.setDate(d.getDate()+n); return fechaLocal(d); };
function libreEn(q, fecha, f){
  const o = (S.horarioDias[fecha]||{})[q];
  if(Array.isArray(o)) return o.includes(f);
  return ((S.horario[q]||{})[wd(fecha)]||[]).includes(f);
}
let hMemo = null;   // vale solo mientras dura una pintada: se pide miles de veces seguidas
function huecos(dias=7){
  if(!hMemo){ hMemo = {}; Promise.resolve().then(()=>{ hMemo = null; }); } if(hMemo[dias]) return hMemo[dias].slice();
  const out = [], hNow = new Date().getHours();
  for(let i=0;i<dias;i++){ const fecha = fechaMas(i);
    FR.forEach(f=>{ if(i===0 && hNow >= f[4]) return;
      const v = libreEn("Vale",fecha,f[0]), a = libreEn("Achi",fecha,f[0]);
      if(v||a) out.push({ fecha, f, para: v&&a ? "Ambas" : v ? "Vale" : "Achi", i }); }); }
  hMemo[dias] = out; return out.slice();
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
function gustosDe(q){ return [...(S.gustos[q].h||[]), ...otrosDe(q)]; }
function gustosTodos(){ return [...new Set([...gustosDe("Vale"), ...gustosDe("Achi")])]; }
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
/* ---------- Agenda cultural de Catalunya (Achi, 17 dic: "opciones reales en Barcelona") ----------
   Datos abiertos de la Generalitat (analisi.transparenciacatalunya.cat, conjunto rhpv-yr4f):
   eventos reales con fechas, horario, precio, sitio y enlace. Gratis, sin clave y se actualiza a diario. */
const AGENDA = "https://analisi.transparenciacatalunya.cat/resource/rhpv-yr4f.json";
const enCatalunya = c => c && c.lat>40.4 && c.lat<42.95 && c.lon>0.1 && c.lon<3.4;
// palabras en catalán y castellano de cada afición para leer la agenda
const KWCA = { senderismo:["excursi","caminada","senderisme","natura"], naturaleza:["natura","parc","jard","botànic"], playa:["platja","mar"], buceo:["submarin","busseig"], remo:["caiac","rem","vela","pàdel surf"],
  hockey:["hoquei"], padel:["pàdel","tennis"], gym:["esport","fitness"], correr:["cursa","running","córrer"], bici:["bicicleta","bici"], escalada:["escalada"], natacion:["natació","piscina"], yoga:["ioga","meditaci","mindfulness"],
  baile:["ball","dansa","salsa","swing","tango"], cocina:["cuina","gastronom","tast","show cooking"], comer:["gastronom","tapes","tast","menjar"], cafe:["cafè","esmorzar"], vino:["vi ","vins","tast de vi","cava","vermut"],
  cine:["cinema","pel·lícula","projecci","film","cineclub"], teatro:["teatre","obra","musical"], comedia:["humor","monòleg","comèdia","stand up","impro"], conciertos:["concert","música en directe","jazz","festival","rock","pop"],
  museos:["museu","exposici","mostra"], arte:["art","exposici","pintura","galeria","il·lustraci"], foto:["fotograf"], lectura:["llibre","lectura","literàri","poesia","presentació","club de lectura"],
  juegos:["jocs de taula","joc","escape"], idiomas:["intercanvi","idiomes","language"], tech:["tecnolog","digital","xerrada","robòtica","intel·ligència artificial"], ciencia:["ciència","científic","astronom","planetari","divulgaci"],
  viajes:["visita guiada","ruta","itinerari","patrimoni"], mercados:["mercat","fira","mercadet","vintage"], voluntariado:["solidari","voluntari"], animales:["animals","zoo","aquari"], spa:["benestar","relax"],
  manual:["taller","manualitats","ceràmica","costura"], plantas:["plantes","hort","jardineria"], musica:["música","jam","open mic","cant"], series:["sèrie"] };
/* solo de reserva, si no hay servidor (ver cargarPool). OJO: "localitat" viene casi vacía; el municipio bueno está en comarca_i_municipi */
async function cargarAgenda(){
  const c = S.ciudad; if(!enCatalunya(c)) return [];
  const k = "vachi-pl-agenda", v = cache(k); if(v && v.c===c.nom && Date.now()-v.t < 8*3600e3) return v.d;
  const d0 = fechaMas(0), d1 = fechaMas(14), loc = c.nom.replace(/'/g,"''"), slug = normH(c.nom).replace(/[^a-z0-9]+/g,"-");
  const q = new URLSearchParams({ $select:"codi,denominaci,subt_tol,tags_categor_es,tags_mbits,data_inici,data_fi,horari,entrades,gratuita,espai,adre_a,latitud,longitud,url,linkbotoentrades,imgapp",
    $where:`(comarca_i_municipi like '%/${slug}' OR localitat='${loc}') AND data_fi >= '${d0}T00:00:00' AND data_inici <= '${d1}T23:59:59'`, $order:"data_inici", $limit:"1500" });
  try{ const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 12000);
    const r = await fetch(AGENDA+"?"+q, { signal:ctl.signal }); clearTimeout(to); if(!r.ok) throw 0; const j = await r.json();
    const d = j.map(x=>({ id:x.codi, t:x.denominaci||"", s:(x.subt_tol||"").slice(0,100), c:((x.tags_categor_es||"")+","+(x.tags_mbits||"")).replace(/agenda:(categories|ambits)\//g,""),
      i:(x.data_inici||"").slice(0,10), f:(x.data_fi||x.data_inici||"").slice(0,10), h:(x.horari||"").slice(0,90), p:(x.entrades||"").slice(0,90), g:x.gratuita==="Sí", fuente:"Agenda cultural",
      lugar:x.espai||x.adre_a||"", lat:+x.latitud||null, lon:+x.longitud||null, url:x.linkbotoentrades||x.url||"", img:x.imgapp?"https://agenda.cultura.gencat.cat"+x.imgapp:"" })).filter(e=>e.t && e.i);
    guardaC(k, { t:Date.now(), c:c.nom, d }); return d; }
  catch(e){ return v ? v.d : []; }
}
/* ---------- 🗂️ Planes reales, por fuentes (Achi, 26 dic: "mejora mucho más el servidor del horario") ----------
   El servidor lee cada fuente por separado (Agenda de Catalunya, Ajuntament de Barcelona, Luma, Ticketmaster, Google) y las guarda.
   Aquí solo se piden las que han cambiado (/eventos da la lista, /refrescar trae una) y se van pintando según llegan.
   Se guardan en la caché del navegador, no en localStorage: son miles de eventos. */
const KWEN = { conciertos:["music","concert","rock","jazz","festival"], teatro:["theatre","musical"], comedia:["comedy","stand up"], hockey:["hockey"], baile:["dance","dancing"], cine:["film","screening"], museos:["exhibition","museum"], padel:["tennis","padel"], ciencia:["science"],
  tech:["tech","startup","founders","hackathon","developers","artificial intelligence","ai meetup"], correr:["run club","running","5k","10k"], yoga:["yoga","breathwork","meditation","sound bath"], cafe:["coffee","brunch"], idiomas:["language exchange","intercambio"], comer:["food","dinner","supper club"],
  vino:["wine"], arte:["gallery","drawing","painting"], manual:["workshop","pottery","ceramics"], juegos:["board game"], lectura:["book club","poetry"], senderismo:["hike","hiking"], escalada:["climbing","bouldering"] };
const normH = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const kwDe = id => { const h = Hd(id); return h ? [...new Set([...(h.kw||[]), ...(KWCA[id]||[]), ...(KWEN[id]||[])].map(k=>normH(k).trim()).filter(k=>k.length>2))] : []; };
/* Palabras al principio de palabra (y enteras si son cortas): antes "art" casaba con "partit". Se calcula una vez por evento. */
let ixG = null, ixF = "";
function indice(){ const f = ["Vale","Achi"].map(q=>S.gustos?.[q]?.otros||"").join("|"); if(ixG && ixF===f) return ixG; ixF = f;
  const pal = new Map(), fra = []; [...H.map(h=>h.id), ...otrosDe("Vale"), ...otrosDe("Achi")].forEach(id=>kwDe(id).forEach(k=>{ if(/[^a-z0-9]/.test(k)) fra.push([k,id]); else pal.set(k, [...(pal.get(k)||[]), id]); }));
  return ixG = { pal, fra }; }
function gustosEv(e){ const ix = indice(); if(e._ix===ix) return e._g; const r = new Map(); if(e.gid) r.set(e.gid, 1);
  [[e.t,1],[e.c,.9],[e.s,.6]].forEach(([x,peso])=>{ if(!x) return; const t = normH(x);
    t.split(/[^a-z0-9]+/).forEach(w=>{ for(let n=3;n<=w.length;n++){ const ids = ix.pal.get(w.slice(0,n)); if(ids && (n>4 || n===w.length || (n===w.length-1 && w.endsWith("s")))) ids.forEach(id=>{ if((r.get(id)||0)<peso) r.set(id,peso); }); } });
    ix.fra.forEach(([k,id])=>{ if((r.get(id)||0)<peso && t.includes(k)) r.set(id,peso); }); });
  Object.defineProperty(e, "_ix", { value:ix, writable:true, configurable:true }); Object.defineProperty(e, "_g", { value:r, writable:true, configurable:true }); return r; }
function encaja(e, h){ return !!h && gustosEv(e).has(h.id); }
function precioDe(e){ if(e.pr!=null) return e.pr; if(e.g) return 0; const m = (e.p||"").match(/(\d+(?:[.,]\d+)?)\s*€/g); if(!m) return /gratu|gratis/i.test(e.p||"") ? 0 : null;
  return parseFloat(m[0].replace(/[^\d.,]/g,"").replace(",",".")); }
/* horas de verdad: sem = por día de la semana (0 lunes), fx = por fecha, x = días cerrados. null = no se sabe, [] = ese día no hay */
function sesionesEn(e, fecha){ if(e.fx) return (e.fx[fecha]||[]).map(h=>[h]); const s = e.sem; if(!s) return null; if(s.d && s.d[fecha.slice(5)]) return s.d[fecha.slice(5)]; if(e.i!==e.f && (s.x||[]).includes(fecha.slice(5))) return []; const w = wd(fecha), solo = e.i===e.f, dias = Object.keys(s).filter(k=>!"*xd".includes(k));
  if(dias.length) return s[w] || (solo ? dias.flatMap(k=>s[k]) : []); if(s.d && !s["*"]) return solo ? Object.values(s.d).flat() : []; if(!solo && (s.x||[]).includes(w)) return []; return s["*"]||null; }
function caeEn(e, fecha, f0, f1){ const largo = e.i!==e.f; let ss = sesionesEn(e, fecha);
  if(!ss && !largo){ const h = horaDe(e); if(h!=null) ss = [[h]]; }
  if(!ss) return largo && f0>=20 ? null : { h:null };
  for(let [a,b] of ss){ if(a<5 && (b==null||b<=9)){ a += 24; if(b!=null) b += 24; } if(f1>=24) f1 = 30; if(b!=null && b-a>=3){ const x = Math.max(a,f0); if(Math.min(b,f1)-x>=1) return { h:x, ab:[a,b] }; } else if(a>=f0-.01 && a<f1) return { h:a }; }
  return null; }
const hm = h => `${Math.floor(h)%24}:${String(Math.round((h%1)*60)).padStart(2,"0")}`;
function horaDe(e){ if(e.i===e.f && (e.sem||e.fx)){ const s = sesionesEn(e, e.i); if(s && s.length) return s[0][0]; } if(e.sem||e.fx) return null;
  if(e.hh){ const [a,b] = e.hh.split(":"); return +a + (+b||0)/60; } const m = (e.h||"").match(/(\d{1,2})(?:[.:](\d{2}))?\s*h/); return m ? +m[1] + (+(m[2]||0))/60 : null; }
/* lo que conviene saber de un vistazo */
function marcas(e){ const out = [], h0 = fechaMas(0); if(e.est==="cancelado"||e.est==="aplazado") out.push(["mal","🚫 "+e.est]); else if(e.ag) out.push(["mal","😢 agotado"]);
  if(e.venta){ const [d,h] = e.venta.split(" "); if(d>=h0) out.push(["ojo",`🎟️ entradas ${cuandoTxt(d).toLowerCase()} ${+d.slice(8)}/${+d.slice(5,7)}${h?" a las "+h:""}`]); }
  if(e.i!==e.f){ const q = diasHasta(e.f); if(q>=0 && q<=5) out.push(["ojo", q===0 ? "⏳ último día" : q===1 ? "⏳ se acaba mañana" : `⏳ se acaba en ${q} días`]); }
  return out.map(([c,t])=>`<span class="h2-ma ${c}">${esc(t)}</span>`).join(""); }

const deServidor = e => { const x = { ...e, id:e.k, s:e.s||"", c:e.c||"", f:e.f||e.i, h:e.tx||"", p:e.p||"", pr:e.pr??null, g:e.pr===0, lugar:e.lugar||"", lat:e.lat||null, lon:e.lon||null, url:e.url||"", img:e.img||"", fuente:e.fuente||"", via:e.via||"", gid:e.gid||"" };
  const h = x.i===x.f ? horaDe(x) : null; x.hh = h!=null ? hm(h).padStart(5,"0") : ""; if(!x.url) x.url = "https://www.google.com/search?q="+encodeURIComponent(x.t+" "+(x.lugar||S.ciudad?.nom||"")); return x; };
let pool = null, fuentesSt = [], fuentesExtra = cache("vachi-pl-extra-info") || {}, agenda = null, porDia = {}, sinServidor = "";
async function leePool(){ if(pool) return pool; pool = {}; try{ const r = await (await caches.open("vachi-planes")).match("./__planes"); if(r){ const j = await r.json(); if(j.c===S.ciudad?.nom) pool = j.p||{}; } }catch(e){} return pool; }
let tGuarda = 0; function guardaPool(){ clearTimeout(tGuarda); const c = S.ciudad?.nom; tGuarda = setTimeout(async()=>{ try{ await (await caches.open("vachi-planes")).put("./__planes", new Response(JSON.stringify({ c, p:pool }))); }catch(e){} }, 1500); }
/* «Concert "Nadal al Palau"» (Ajuntament) y «Nadal al Palau» (Agenda) son lo mismo: se juntan y cada fuente rellena lo que le falta a la otra */
function tituloClave(t){ let s = normH(t); const q = s.match(/["'«“]([^"'»”]{6,})["'»”]/); if(q) s = q[1]; return s.replace(/^(concert|concierto|teatre|teatro|exposicio|exposicion|espectacle|espectaculo|taller|conferencia|dansa|danza|musical|cicle|festival)( de| d'| del)?\b[: ]*/,"").replace(/[^a-z0-9]/g,"").slice(0,26); }
function juntar(extra){
  const hoyF = fechaMas(0), orden = { agenda:0, bcn:1, tm:2, luma:3, google:4 }, por = new Map(), out = [];
  const lista = [...(extra||[]), ...Object.keys(pool||{}).sort((a,b)=>(orden[a.split("-")[0]]??9)-(orden[b.split("-")[0]]??9)).flatMap(k=>pool[k].e || (pool[k].e = (pool[k].l||[]).map(deServidor)))];
  lista.forEach(e=>{ if(e.f < hoyF) return; const k = tituloClave(e.t), l = k.length>5 ? por.get(k) : null, ya = l && l.find(y=> y.i===e.i || (y.i!==y.f && e.i!==e.f && y.i<=e.f && e.i<=y.f) );
    if(ya && (ya.fuente!==e.fuente || ya.lugar===e.lugar)){ ["sem","fx","pr","img","lat","lon","lugar","s","venta","est"].forEach(c=>{ if((ya[c]==null||ya[c]==="") && e[c]!=null && e[c]!==""){ ya[c] = e[c]; } }); if(!ya.hh) ya.hh = e.hh; if(ya.pr===0) ya.g = true; if(/google\.com\/search/.test(ya.url)) ya.url = e.url; return; }
    out.push(e); if(k.length>5) por.set(k, [...(l||[]), e]); });
  agenda = out; porDia = {};
}
let poolYa = null; function cargarPool(){ return poolYa = poolYa || cargarPool1().finally(()=>{ poolYa = null; }); }   // si ya está buscando, no se empieza otra vez
async function cargarPool1(){
  const c = S.ciudad; if(!c) return; await leePool(); juntar(); if(!SRV){ juntar(await cargarAgenda()); return; }
  const cfg = datosVigia(), pide = async(ruta, b, ms) => { const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), ms); try{ const r = await fetch(SRV+ruta, { method:"POST", signal:ctl.signal, headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG, cfg, ...b }) }); if(!r.ok) throw new Error(r.status); return await r.json(); } finally{ clearTimeout(to); } };
  let est; try{ est = await pide("/eventos", {}, 15000); if(!est.fuentes) throw 0; sinServidor = ""; }catch(e){ sinServidor = "No llego al servidor ahora mismo: esto es lo último que guardé."; if(!agenda?.length) juntar(await cargarAgenda()); return; }
  fuentesSt = est.fuentes; fuentesExtra = { google:!!est.google, ticketmaster:!!est.ticketmaster, usados:est.usadosMes||0, carrusel:est.carrusel||0, probadas:est.probadas||0, t:Date.now() }; guardaC("vachi-pl-extra-info", fuentesExtra);
  const ids = new Set(fuentesSt.map(f=>f.id)); Object.keys(pool).forEach(k=>{ if(!ids.has(k)) delete pool[k]; });
  // las que ya tiene listas el servidor, primero; las que hay que ir a buscar, después
  const cola = fuentesSt.filter(f=>f.id!=="ics" && (f.toca || !pool[f.id] || pool[f.id].t!==f.t)).sort((a,b)=>(a.toca-b.toca)); let ult = Date.now();
  fuentesSt.forEach(f=>{ f.busca = cola.includes(f); }); pintaFuentes();
  const obrera = async()=>{ for(let f; f = cola.shift(); ){ try{ const j = await pide("/refrescar", { fuente:f.id, t:pool[f.id]?.t||0 }, 30000); f.err = j.err||""; f.t = j.t; if(!j.igual && Array.isArray(j.l)){ pool[f.id] = { t:j.t, l:j.l }; f.num = j.l.length; guardaPool(); } }catch(e){ f.err = f.err || "no ha contestado a tiempo"; }
    f.busca = false; pintaFuentes(); if(Date.now()-ult>700){ ult = Date.now(); juntar(); } } };
  await Promise.all([1,2,3,4].map(obrera)); juntar(); H2novedades.ultima = Math.max(H2novedades.ultima||0, ...fuentesSt.map(f=>f.t||0)) || null;
}
/* el estado de cada fuente, a la vista: si una se cae, se sabe */
const haceTxt = t => { const m = Math.round((Date.now()-t)/60000); return m<2 ? "ahora" : m<60 ? `hace ${m} min` : m<2880 ? `hace ${Math.round(m/60)} h` : `hace ${Math.round(m/1440)} días`; };
function fuentesEstado(){ const g = {}; fuentesSt.forEach(f=>{ const x = g[f.n] = g[f.n] || { n:f.n, num:0, t:0, err:"", busca:false }; x.num += f.num||0; x.t = Math.max(x.t, f.t||0); x.err = x.err || f.err; x.busca = x.busca || f.busca; }); return Object.values(g); }
function fuentesEstadoHTML(){
  const l = fuentesEstado(), mal = l.filter(f=>f.err).length, busca = l.some(f=>f.busca), n = (agenda||[]).length, fx = fuentesExtra;
  if(!SRV) return `<div class="h2-fst" id="h2Fst"><b>⚪ Sin servidor</b><small>Con publicar.py se activan todas las fuentes y los avisos.</small></div>`;
  const fila = f => { const goo = f.n==="Google" && !f.err && fx.probadas>=8 && !fx.carrusel; const ic = f.busca ? "⏳" : f.err ? "⚠️" : goo ? "💤" : "✅";
    return `<li><span>${ic}</span><div><b>${esc(f.n)}</b><small>${f.busca ? "buscando…" : f.err ? esc(f.err[0].toUpperCase()+f.err.slice(1))+(f.t?` · lo que veis es de ${haceTxt(f.t)}`:"") : goo ? "ya no enseña eventos de vuestra ciudad; pruebo una vez al día" : f.n==="Google" && !f.num && f.t ? "sin eventos con fecha por ahora" : f.t ? haceTxt(f.t) : "todavía no la he mirado"}</small></div><em>${f.num ? f.num.toLocaleString("es") : "–"}</em></li>`; };
  return `<details class="h2-fst" id="h2Fst"${window.__h2fst?" open":""} ontoggle="window.__h2fst=this.open"><summary><b>${sinServidor?"⚠️ Sin conexión con el servidor":busca?"⏳ Mirando qué hay de nuevo…":mal?`⚠️ ${mal} fuente${mal>1?"s":""} con problemas`:"✅ Buscador al día"}</b><small>${n.toLocaleString("es")} planes distintos</small></summary>
    ${sinServidor?`<p>${sinServidor}</p>`:""}<ul>${l.map(fila).join("")}</ul>${!fx.ticketmaster||!fx.google?`<p>Sin conectar: ${[!fx.ticketmaster&&"Ticketmaster",!fx.google&&"Google"].filter(Boolean).join(" y ")}. Su clave gratis se pone con publicar.py.</p>`:""}</details>`;
}
let pfT = 0; function pintaFuentes(){ clearTimeout(pfT); pfT = setTimeout(()=>{ document.querySelectorAll("#h2Fst").forEach(el=>{ el.outerHTML = fuentesEstadoHTML(); }); }, 120); }
function consultaDe(id){ const h = Hd(id); if(!h || id==="series") return ""; const c = S.ciudad?.nom || ""; const q = (h.q || h.n).trim();
  return /( en| cerca de| por| desde)$/.test(q) ? `${q} ${c}` : `${q} en ${c}`; }
async function cargarTodo(forzar){
  if(cargando && !forzar) return cargando;
  cargando = (async()=>{ const [t, l, ev] = await Promise.all([cargarTiempo(), cargarLugares(), cargarEventos(), cargarPool()]); tiempo = t; lugares = l; eventos = ev; return true; })();
  return cargando;
}

/* ---------- el buscador de planes ---------- */
function seed(s){ let h = 2166136261; for(const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ()=>((h = Math.imul(h ^ (h>>>15), 2246822507) >>> 0) / 4294967296); }
function baraja(l, r){ l = l.slice(); for(let i=l.length-1;i>0;i--){ const j = (r()*(i+1))|0; [l[i],l[j]] = [l[j],l[i]]; } return l; }
function gustosPara(para, r){
  r = r || (()=>.5);
  if(para!=="Ambas") return baraja(gustosDe(para), r);
  const v = baraja(gustosDe("Vale"), r), a = baraja(gustosDe("Achi"), r), comun = v.filter(x=>a.includes(x)), resto = [];
  for(let i=0;i<Math.max(v.length,a.length);i++){ if(v[i] && !comun.includes(v[i])) resto.push(v[i]); if(a[i] && !comun.includes(a[i])) resto.push(a[i]); }
  // juntas: primero lo que os gusta a las dos, pero mezclado con lo de cada una para no repetir siempre lo mismo
  const out = []; while(comun.length || resto.length){ if(comun.length) out.push(comun.shift()); if(resto.length) out.push(resto.shift()); }
  return out;
}
const NOCHE = new Set(["cine","teatro","comedia","conciertos","comer","vino","baile","juegos","musica","spa","idiomas","tech"]);
function lluviaEn(fecha, f){ if(!tiempo) return null; let m = 0, t = 0, n = 0; for(let h=f[3]; h<f[4]; h++){ const x = tiempo[`${fecha}T${String(h).padStart(2,"0")}`]; if(x){ m = Math.max(m, x[0]); t += x[1]; n++; } } return n ? { lluvia:m, temp: Math.round(t/n) } : null; }
const distKm = (a,b,c,d)=>{ const R = 6371, x = (c-a)*Math.PI/180, y = (d-b)*Math.PI/180, s = Math.sin(x/2)**2 + Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2; return 2*R*Math.asin(Math.sqrt(s)); };
function coincide(texto, h){ const t = (texto||"").toLowerCase(); return (h.kw||[]).some(k=>t.includes(k.toLowerCase())); }
/* presupuesto por persona (Achi: "que también pregunte por el presupuesto"). null = aún no lo habéis dicho */
const PRESU = [[0,"🆓 Gratis"],[10,"hasta 10 €"],[25,"hasta 25 €"],[50,"hasta 50 €"],[999,"💸 Da igual"]];
const presu = () => (S.presupuesto ?? null);
const cabe = pr => presu()==null || pr==null || pr <= presu();
const precioTxt = pr => pr===0 ? "🆓 Gratis" : pr==null ? "🎟️ precio en la web" : `💶 desde ${String(pr).replace(".",",")} €`;
/* lo que guardáis desde una captura de Instagram (captura.js) cuenta como un evento real más */
function capEv(){ const h = fechaMas(0); return (S.capturas||[]).filter(c=>c.i && (c.f||c.i)>=h).map(c=>({ t:c.t, s:c.resumen||"", c:(c.cat||"")+" "+(c.resumen||""), i:c.i, f:c.f||c.i, hh:c.hh||"", h:c.hh?c.hh.replace(":",".")+" h":"", p:c.precio_txt||"", pr:c.pr??null, g:c.pr===0,
  lugar:c.lugar||"", lat:null, lon:null, url:c.url||"", img:"", fuente:"Captura", via:c.cuenta||"", gid:"" })); }
function eventosAgenda(fecha, f, gs){
  const dia = porDia[fecha] || (porDia[fecha] = (agenda||[]).filter(e=>e.i<=fecha && e.f>=fecha)), todo = [...dia, ...capEv().filter(e=>e.i<=fecha && e.f>=fecha)], pos = new Map(gs.map((id,i)=>[id,i])), out = [];
  todo.forEach(e=>{
    const cap = e.fuente==="Captura"; if(e.est==="cancelado" || e.est==="aplazado" || e.ag || (e.inf && !cap)) return;
    let id = null, peso = 0; gustosEv(e).forEach((v,k)=>{ if(pos.has(k) && (v>peso || (v===peso && pos.get(k)<pos.get(id)))){ id = k; peso = v; } });
    const h = id ? Hd(id) : cap ? { id:"captura", e:"📸", n:"Lo que guardasteis" } : null; if(!h) return;
    const pr = precioDe(e); if(!cap && !cabe(pr)) return;
    const c = caeEn(e, fecha, f[3], f[4]); if(!c) return;
    const largo = e.i!==e.f, fin = largo ? diasHasta(e.f) : 99, hasta = largo ? `hasta el ${+e.f.slice(8)}/${+e.f.slice(5,7)}` : "";
    out.push({ tipo:"agenda", h, tit:e.t, sub:e.s, donde:e.lugar, hora: c.ab ? `abre de ${hm(c.ab[0])} a ${hm(c.ab[1])}${hasta?" · "+hasta:""}` : c.h!=null ? hm(c.h) : hasta, url:e.url, img:e.img, precio:pr, lat:e.lat, lon:e.lon, ev:e,
      gmaps: e.lat ? `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lon}` : "", mapa: e.lat?1:0, fuente: e.fuente ? (e.fuente + (e.via && e.via!==e.fuente ? " · "+e.via : "")) : "Agenda cultural",
      score: 4 - (pos.get(id)||0)*.04 + (peso-1)*.8 + (pr===0?.15:0) + (largo ? (fin<=3 ? .2 : c.h!=null && !c.ab ? 0 : -.3) : 0) + (e.img?.08:0) + (cap?2:0) });
  });
  return out;
}
function planesPara(slot, max=3){
  const { fecha, f, para } = slot, rnd = seed(fecha+f[0]+para), gs = gustosPara(para, seed(fecha+para)), out = [], clima = lluviaEn(fecha, f);
  const malTiempo = clima && (clima.lluvia>=55 || clima.temp<6), deNoche = f[0]==="noche";
  const ciudad = S.ciudad?.nom || "";
  // 0) eventos reales de la agenda (Barcelona y toda Cataluña)
  eventosAgenda(fecha, f, gs).forEach(p=>out.push(p));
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
    out.push({ tipo:"lugar", h, tit:`${h.e} ${h.n}: ${l.n}`, donde: km ? `a ${km<1?Math.round(km*1000)+" m":km.toFixed(1)+" km"}` : "", url:l.w, mapa:`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lon}#map=17/${l.lat}/${l.lon}`, gmaps:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.n+" "+ciudad)}`, fuente:"OpenStreetMap", lat:l.lat, lon:l.lon, horas:l.t.opening_hours||"", score: 2 - i*.05 });
  });
  // 3) en casa, por si llueve, es tarde o no hay nada cerca
  gs.slice(0,4).forEach((id,i)=>{ const h = Hd(id); if(!h) return; const c = h.casa[(rnd()*h.casa.length)|0];
    out.push({ tipo:"casa", h, tit:c, donde:"en casa", fuente:"Ideas de Vachi", score: (malTiempo||deNoche ? 1.6 : 1) - i*.05 }); });
  if(!gs.length) out.push({ tipo:"casa", h:{e:"💡",n:"Idea"}, tit:"Contadle a Vachi vuestros gustos y aquí saldrán planes a vuestra medida", donde:"", fuente:"Vachi", score:0 });
  const X = window.H2extra;
  if(X?.nuevos) (X.nuevos(slot, gs)||[]).forEach(p=>out.push(p));
  let lista = out;
  if(X?.oculto) lista = lista.filter(p=>!X.oculto(p, slot));
  if(X?.puntuar) lista.forEach(p=>{ p.score += X.puntuar(p, slot)||0; });
  lista.sort((a,b)=>b.score-a.score);
  // variedad: no repetir afición
  const vistos = new Set(), fin = []; for(const p of lista){ const k = (p.h.id||p.tit)+(p.tipo==="agenda"?"":"·"+p.tipo); if(vistos.has(k)) continue; vistos.add(k); fin.push(p); if(fin.length>=max) break; }
  fin.forEach(p=>{ p.clima = clima; p.busca = `${(p.h.q||p.h.n||"planes").toLowerCase()} ${ciudad}`.trim(); });
  return fin;
}
const cuandoTxt = (fecha)=>{ const d = diasHasta(fecha); return d===0 ? "Hoy" : d===1 ? "Mañana" : DL[wd(fecha)][0].toUpperCase()+DL[wd(fecha)].slice(1); };
const quienTxt = para => para==="Ambas" ? "💞 Las dos" : para==="Vale" ? "Solo Vale" : "Solo Achi";

/* 🛰️ Avisos: los decide el servidor con la app cerrada (novedades, plan del día y cambios en lo guardado).
   Aquí solo se le cuenta horario, gustos, presupuesto, votos y lo guardado cuando algo cambia. */
let firmaVig = localStorage.getItem("vachi-vig-firma") || "", vigT = 0; window.H2novedades = { lista:[], ultima:null };
["vachi-pl-agenda","vachi-pl-extra","vachi-pl-firma"].forEach(k=>localStorage.removeItem(k));
function datosVigia(){
  asegurar(); const c = S.ciudad; if(!c || !c.lat) return null; const gus = {}, votos = {}, dias = {};
  ["Vale","Achi"].forEach(q=>{ gus[q] = gustosDe(q).filter(id=>id!=="series").map(id=>({ id, n:(Hd(id)||{}).n||id, q:consultaDe(id), kw:kwDe(id).slice(0,20), ...((Hd(id)||{}).out?{o:1}:{}) })); votos[q] = (S.planVotos||{})[q]||{}; });
  for(let i=0;i<29;i++){ const f = fechaMas(i); if(S.horarioDias[f]) dias[f] = S.horarioDias[f]; }
  const h0 = fechaMas(0);
  return { ciudad:{ nom:c.nom, lat:c.lat, lon:c.lon }, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, gustos:gus, semana:S.horario, dias, votos, presu: presu(), ics:(S.fuentesPlanes||[]).map(f=>f.url), no:(S.planNo||[]).slice(-120),
    seg:(S.planFav||[]).filter(f=>f.t && (f.f||f.i)>=h0).slice(-60).map(f=>({ k:f.k||"", t:f.t, i:f.i, f:f.f||f.i, hh:f.hh||"", venta:f.venta||"" })),
    frec: S.planesFrec || "nuevo", avisos:{ Vale: S.planesAviso?.Vale ?? true, Achi: S.planesAviso?.Achi ?? true, Ambas: S.planesAviso?.Ambas ?? true } };
}
async function syncVigia(){
  if(!SRV) return; const d = datosVigia(); if(!d) return; const firma = JSON.stringify(d);
  try{
    if(firma!==firmaVig){ const r = await fetch(SRV+"/vigilar", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG, ...d }) });
      if(r.ok){ firmaVig = firma; localStorage.setItem("vachi-vig-firma", firma); if(!vigT) await novedades(); } }
    else if(Date.now()-vigT > 10*60e3 && !document.hidden) await novedades();
  }catch(e){}
}
async function novedades(){
  vigT = Date.now();
  try{ const r = await fetch(SRV+"/novedades", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG, cfg:datosVigia() }) }); if(!r.ok) return;
    const j = await r.json(); window.H2novedades = { lista:j.novedades||[], ultima:j.ultima };
    if(window.SMrepintar) SMrepintar(); }catch(e){}
}
window.H2vigia = ()=>syncVigia(); window.H2avisos = ()=>syncVigia();
window.H2mirar = async()=>{ toast("🔎 Miro qué hay de nuevo…"); await cargarTodo(true); await novedades(); };
setInterval(()=>{ try{ if(S.ciudad && gustosTodos().length) syncVigia(); }catch(e){} }, 15000);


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
  return `<div class="h2-plan ${p.tipo}">${p.img?`<img class="h2-plan-img" src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:""}<div class="h2-plan-e">${p.h.e||"✨"}</div><div class="h2-plan-t"><b>${esc(p.tit)}</b>${p.sub?`<i class="h2-sub">${esc(p.sub)}</i>`:""}
      ${p.tipo==="agenda"?`<span class="h2-precio${p.precio===0?" gratis":""}">${precioTxt(p.precio)}</span>`:""}
      ${p.ev?marcas(p.ev):""}<small>${(p.tipo==="evento"||p.tipo==="agenda")&&p.hora?`🕐 ${p.hora} · `:""}${p.donde?esc(p.donde)+" · ":""}${esc(p.fuente)}${p.clima?` · ${p.clima.lluvia>=55?"🌧️":p.clima.lluvia>=25?"⛅":"☀️"} ${p.clima.temp}°`:""}</small>
      <div class="h2-plan-b">${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">🔗 Ver</a>`:""}${p.mapa?`<a href="${p.gmaps}" target="_blank" rel="noopener">📍 Mapa</a>`:""}
      <button onclick="H2guardarPlan('${slot.fecha}','${slot.f[0]}',${i})">➕ A planes</button>${slot.para==="Ambas"&&yo?`<button onclick="H2proponer('${slot.fecha}','${slot.f[0]}',${i})">💌 Proponer</button>`:""}</div>
      ${window.H2extra?.tarjeta ? window.H2extra.tarjeta(p, slot, i) : ""}
      <div class="h2-busca">🔎 Buscar más: <a href="${g}" target="_blank" rel="noopener">Google</a> · <a href="${mu}" target="_blank" rel="noopener">Meetup</a> · <a href="${lu}" target="_blank" rel="noopener">Luma</a></div></div></div>`;
}
function planesHTML(){
  if(!S.ciudad || !gustosTodos().length) return `<div class="h2-vacio">${!S.ciudad?"📍 Elige vuestra ciudad":""}${!S.ciudad&&!gustosTodos().length?" y ":""}${!gustosTodos().length?"🎯 marcad vuestros gustos":""} (abajo) y aquí salen planes reales para cada rato libre.</div>`;
  const todos = huecos(7), hs = todos.slice(0, verTodos ? 14 : 5); if(!hs.length) return `<div class="h2-vacio">Marcad vuestros huecos libres en la semana y aquí aparecerán planes 🗓️</div>`;
  const X = window.H2extra;
  return presuHTML() + (X?.arriba ? X.arriba(todos) : "") + hs.map((s,k)=>{ const ps = planesPara(s, maxDe(s)), key = s.fecha+s.f[0], abierto = k===0 || abiertos.has(key), vis = abierto ? ps : ps.slice(0,1);
    return `<div class="h2-slot ${s.para==="Ambas"?"juntas":""}"><div class="h2-slot-h"><b>${cuandoTxt(s.fecha)} · ${s.f[1]} ${s.f[2]}</b><span class="h2-para ${s.para}">${quienTxt(s.para)}</span></div>${X?.botonSlot ? X.botonSlot(s) : ""}${vis.map((p,i)=>tarjetaPlan(p,s,i)).join("")}
      ${!abierto && ps.length>1 ? `<button class="h2-mas" onclick="H2abrir('${key}')">+${ps.length-1} idea${ps.length>2?"s":""} más</button>` : ""}</div>`; }).join("")
    + (todos.length>5 ? `<button class="ghost h2-todos" onclick="H2todos()">${verTodos?"Ver menos":`Ver los ${todos.length} ratos libres de la semana`}</button>` : "")
    + porGustoHTML(todos);
}
function presuHTML(){
  const p = presu();
  return `<div class="h2-presu${p==null?" pregunta":""}"><b>${p==null?"💶 ¿Cuánto queréis gastar por persona?":"💶 Presupuesto por persona"}</b>
    <div>${PRESU.map(([v,t])=>`<button class="chip${p===v?" on":""}" onclick="H2presu(${v})">${t}</button>`).join("")}</div>
    ${p==null?`<small>Así solo os propongo planes que os encajen. Lo podéis cambiar cuando queráis.</small>`:""}
${fuentesEstadoHTML()}</div>`;
}
function caro(id, hs){ const p = S.presupuesto; if(p==null) return false; S.presupuesto = null; try{ return hs.some(s=>eventosAgenda(s.fecha, s.f, [id]).length); } finally { S.presupuesto = p; } }
/* Ningún gusto se queda fuera: para cada afición, lo mejor de la semana en vuestros ratos libres */
function porGustoHTML(todos){
  if(!todos.length) return "";
  const quien = id => { const v = gustosDe("Vale").includes(id), a = gustosDe("Achi").includes(id); return v&&a ? "💞" : v ? "V" : "A"; };
  const filas = gustosTodos().map(id=>{ const h = Hd(id); if(!h) return "";
    // huecos donde esa afición cuenta: si es de las dos, cualquiera; si es de una, los suyos o los de juntas
    const q = quien(id), hs = todos.filter(s=> q==="💞" || s.para==="Ambas" || s.para===(q==="V"?"Vale":"Achi"));
    let mejor = null, sl = null;
    for(const s of hs){ const ev = eventosAgenda(s.fecha, s.f, [id])[0] || null; if(ev && (!mejor || ev.score>mejor.score)){ mejor = ev; sl = s; } if(mejor && mejor.precio===0) break; }
    const txt = mejor ? `<a href="${esc(mejor.url||"#")}" target="_blank" rel="noopener">${esc(mejor.tit)}</a><small>${cuandoTxt(sl.fecha)} ${sl.f[1]}${mejor.hora?" · "+esc(mejor.hora):""} · ${esc(mejor.donde||"")} · ${precioTxt(mejor.precio)}</small>`
      : `<span class="muted h2-pg-no">${!hs.length?"Sin ratos libres para esto esta semana":caro(id, hs)?`Hay planes, pero se pasan del presupuesto (${PRESU.find(x=>x[0]===presu())?.[1]||""})`:"No he encontrado nada esta semana"}</span><small><a href="https://www.google.com/search?q=${encodeURIComponent((h.q||h.n)+" "+(S.ciudad?.nom||"")+" esta semana")}" target="_blank" rel="noopener">🔎 Buscar ${esc(h.n.toLowerCase())}</a> · 🏠 ${esc((h.casa||[""])[0])}</small>`;
    return `<div class="h2-pg"><span class="h2-pg-e">${h.e}</span><div class="grow"><b>${esc(h.n)} <em class="h2-pg-q ${q}">${q==="💞"?"💞":q==="V"?"Vale":"Achi"}</em></b>${txt}</div></div>`; }).join("");
  return `<details class="h2-porgusto"><summary>🎯 Cada gusto, su plan (${gustosTodos().length})</summary>${filas}</details>`;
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
    <details class="h2-ayuda"><summary>¿De dónde saco el enlace?</summary><p><b>Meetup:</b> abre el grupo → el enlace es <code>https://www.meetup.com/NOMBRE-DEL-GRUPO/events/ical/</code> (si el grupo lo permite).<br><b>Luma:</b> abre el calendario que te guste (por ejemplo el de tu ciudad o de un grupo) → en el lateral «Add iCal Subscription» → copia el enlace.<br><b>Google Calendar público:</b> Configuración del calendario → «Dirección pública en formato iCal».<br><b>Meetup:</b> su API ahora es solo de pago (Meetup Pro), así que usamos el botón «Meetup» de cada plan, que abre la búsqueda ya hecha.<br><b>Google:</b> su API de búsqueda está cerrada a cuentas nuevas y se apaga en 2027, así que el botón «Google» abre la búsqueda escrita.</p></details>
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
    <div class="leyenda"><span><i class="pv"></i>Vale</span><span><i class="pa"></i>Achi</span><span>💞 las dos</span></div>${sem}<div id="h2Ahora">${ahoraHTML()}</div></div>
  <div class="card"><div class="h2-tit"><h2>Planes para vuestros ratos libres</h2><button class="ghost h2-rf" onclick="H2recargar()">↻</button></div>
    <div class="muted" style="font-size:13px;margin-bottom:8px">Juntas → con los gustos de las dos. Sola → solo con los tuyos. Son eventos reales de vuestra ciudad, con la hora, el precio y los días de cierre de verdad.</div>
    <div id="h2Planes">${planesHTML()}</div>
    <div class="h2-avisos">🔔 Avisos de planes: ${["Ambas","Vale","Achi"].map(k=>`<button class="chip${(S.planesAviso?.[k] ?? true)?" on":""}" onclick="H2aviso('${k}')">${k==="Ambas"?"💞 juntas":"solo "+k}</button>`).join("")}</div></div>
  <div class="card"><h2>Lo que nos gusta</h2>${ciudadHTML()}${gustosHTML()}</div>
  <div class="card"><h2>Calendarios de eventos</h2>${fuentesHTML()}</div>`;
}; })();
let refrescando = false, verTodos = false; const abiertos = new Set();
window.H2abrir = k=>{ abiertos.add(k); const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); };
window.H2presu = v=>{ S.presupuesto = v; guardar(); const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); };
window.H2todos = ()=>{ verTodos = !verTodos; const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); };
async function refrescarPlanes(forzar){
  if(vista!=="horario" || refrescando) return; refrescando = true;
  try{ await cargarTodo(forzar); const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); }catch(e){}
  refrescando = false;
}
window.H2recargar = ()=>{ localStorage.removeItem("vachi-pl-osm"); localStorage.removeItem("vachi-pl-ics"); localStorage.removeItem("vachi-pl-tiempo"); cargando = null; toast("Buscando planes nuevos… 🔎"); refrescarPlanes(true); };
window.H2modo = m=>{ modoH = m; pintar(); };
window.H2marcar = (fecha, f)=>{ if(!(yo==="Vale"||yo==="Achi")){ elegirPersona(); return; }
  asegurar(); const d = S.horarioDias[fecha] = S.horarioDias[fecha] || {};
  if(!Array.isArray(d[yo])) d[yo] = ((S.horario[yo]||{})[wd(fecha)]||[]).slice();
  const i = d[yo].indexOf(f); if(i>=0) d[yo].splice(i,1); else d[yo].push(f);
  if(i<0) buscarRato(fecha, f); else soltarRato(fecha, f);
  // limpiar fechas pasadas
  Object.keys(S.horarioDias).forEach(k=>{ if(k<hoy()) delete S.horarioDias[k]; });
  guardar(); };
/* ---------- marcar un rato = buscar (Achi, 26 dic: "pulsamos cuando estamos libres y con esto se busca") ----------
   Al tocar un hueco se buscan en ese momento planes para ese rato y salen justo debajo de la semana. */
let ahora = null, ahoraN = 0, vigDeb = 0;
const slotDe = (fecha, k) => { const f = FR.find(x=>x[0]===k), v = libreEn("Vale",fecha,k), a = libreEn("Achi",fecha,k); return { fecha, f, para: v&&a ? "Ambas" : v ? "Vale" : "Achi", i: diasHasta(fecha) }; };
const pasado = (fecha, k) => fecha<hoy() || (fecha===hoy() && new Date().getHours() >= FR.find(x=>x[0]===k)[4]);
function pintaAhora(){ const el = document.getElementById("h2Ahora"); if(el) el.innerHTML = ahoraHTML(); }
function avisaServidor(){ clearTimeout(vigDeb); vigDeb = setTimeout(()=>syncVigia(), 2500); }   // varios toques seguidos = un solo envío
async function buscarRato(fecha, k){
  const n = ++ahoraN; avisaServidor(); ahora = { fecha, k, fase:"busca" };
  if(pasado(fecha, k) || !S.ciudad){ ahora.fase = "listo"; return; }
  const minimo = new Promise(r=>setTimeout(r, 900));
  if(!agenda?.length){ try{ await cargarTodo(); }catch(e){} }
  await minimo; if(n!==ahoraN) return;
  ahora.fase = SRV ? "mirando" : "listo"; pintaAhora();
  // con lo guardado ya se ve algo; mientras, se pide al servidor lo que haya cambiado
  if(SRV){ try{ await cargarPool(); }catch(e){} if(n!==ahoraN) return; ahora.fase = "listo"; pintaAhora(); }
}
function soltarRato(fecha, k){ avisaServidor(); if(ahora && ahora.fecha===fecha && ahora.k===k){ ahora = null; ahoraN++; } }
function ahoraHTML(){
  if(!ahora) return ""; const { fecha, k, fase } = ahora, s = slotDe(fecha, k); if(!libreEn("Vale",fecha,k) && !libreEn("Achi",fecha,k)) return "";
  const cuando = `${cuandoTxt(fecha)} ${s.f[1]} ${s.f[2].toLowerCase()}`, gustos = s.para==="Ambas" ? "con los gustos de las dos" : `con los gustos de ${s.para}`;
  const caja = (tit, sub, cuerpo="") => `<div class="h2-ahora ${fase}"><div class="h2-slot-h"><b>${tit}</b><button class="ghost" onclick="H2ahoraCerrar()" aria-label="Cerrar">✕</button></div><small>${sub}</small>${cuerpo}</div>`;
  if(pasado(fecha, k)) return caja(cuando, "Ese rato de hoy ya ha pasado. Marca otro y busco.");
  if(!S.ciudad) return caja(cuando, "Me falta vuestra ciudad para buscar.", `<button class="chip" onclick="H2ciudad()">📍 Elegir ciudad</button>`);
  if(!gustosPara(s.para).length) return caja(cuando, `${s.para==="Ambas"?"Todavía no habéis marcado gustos":`${s.para} todavía no ha marcado sus gustos`}. Están más abajo, en «Lo que nos gusta».`);
  if(fase==="busca") return caja(`<i class="h2-lupa">🔎</i> Buscando para ${cuando}…`, `${quienTxt(s.para)} · ${gustos}`, `<div class="h2-esq"></div><div class="h2-esq"></div>`);
  const ps = planesPara(s, maxDe(s)).map((p,i)=>[p,i]), real = ps.filter(([p])=>p.tipo==="agenda"||p.tipo==="evento"), ver = (real.length ? real : ps).slice(0,3);
  const total = eventosAgenda(fecha, s.f, gustosPara(s.para)).length;
  return caja(`✨ Para ${cuando}`, `${quienTxt(s.para)} · ${gustos} · ${real.length ? `${total} plan${total===1?"":"es"} encaja${total===1?"":"n"}` : "ningún evento encaja todavía; mientras, estas ideas"}${fase==="mirando"?" · ⏳ mirando si hay algo más":""}`, ver.map(([p,i])=>tarjetaPlan(p,s,i)).join(""));
}
window.H2ahoraCerrar = ()=>{ ahora = null; ahoraN++; pintaAhora(); };
// en la semana tipo se busca para el próximo día que toque
const marcarTipo = window.marcarLibre;
window.marcarLibre = (d, k)=>{ if(vista==="horario" && (yo==="Vale"||yo==="Achi")){ asegurar(); const pone = !((S.horario[yo]||{})[d]||[]).includes(k);
    const fs = Array.from({length:14},(_,i)=>fechaMas(i)).filter(f=>wd(f)===d && !pasado(f,k)); marcarTipo(d, k);
    if(pone){ const f = fs.find(f=>libreEn(yo,f,k)); if(f){ buscarRato(f, k); pintaAhora(); } } else fs.forEach(f=>soltarRato(f,k)); if(!pone) pintaAhora(); return; }
  marcarTipo(d, k); };
window.H2reset = ()=>{ Object.keys(S.horarioDias||{}).forEach(k=>{ if(S.horarioDias[k][yo]) delete S.horarioDias[k][yo]; }); guardar(); };
window.H2gusto = id=>{ if(!(yo==="Vale"||yo==="Achi")){ elegirPersona(); return; } asegurar(); const l = S.gustos[yo].h; const i = l.indexOf(id); if(i>=0) l.splice(i,1); else l.push(id); cargando = null; guardar(); };
window.H2otros = v=>{ asegurar(); S.gustos[yo].otros = v.slice(0,200); guardar(); };
window.H2aviso = k=>{ S.planesAviso = S.planesAviso || {}; S.planesAviso[k] = !(S.planesAviso[k] ?? true); guardar(); };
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
const maxDe = s => 5 + gustosPara(s.para).length;
function planDe(fecha, f, i){ const s = huecos(7).find(h=>h.fecha===fecha && h.f[0]===f); return s ? [s, planesPara(s, maxDe(s))[i]] : []; }
window.H2guardarPlan = (fecha, f, i)=>{ const [s, p] = planDe(fecha, f, i); if(!p) return;
  S.eventos = S.eventos||[]; S.eventos.push({ id:uid(), titulo: p.tit.replace(/^\S+\s/,"").slice(0,60), fecha, emoji: p.h.e||"✨" }); guardar(); toast(`${p.h.e||"✨"} Añadido a vuestros planes`); };
window.H2proponer = (fecha, f, i)=>{ const [s, p] = planDe(fecha, f, i); if(!p || !yo) return;
  try{ window.avisarA && avisarA(otra(yo), `💌 ${yo} te propone un plan`, `${cuandoTxt(fecha)} ${s.f[2].toLowerCase()}: ${p.tit}`, "./?v=horario", "plan-"+fecha); }catch(e){}
  S.eventos = S.eventos||[]; if(!S.eventos.some(e=>e.fecha===fecha && e.titulo===p.tit.replace(/^\S+\s/,"").slice(0,60))) S.eventos.push({ id:uid(), titulo:p.tit.replace(/^\S+\s/,"").slice(0,60), fecha, emoji:p.h.e||"✨" });
  guardar(); toast(`💌 Se lo he propuesto a ${otra(yo)}`); };
window.H2prueba = { planesPara, huecos, parseICS, gustosPara, cargarTodo, H };
// para planes-pro.js (planificador, aprendizaje, trayectos)
window.H2api = { planesPara, huecos, gustosPara, gustosDe, gustosTodos, Hd, H, eventosAgenda, encaja, precioDe, horaDe, precioTxt, presu, PRESU, cuandoTxt, quienTxt, lluviaEn, distKm, maxDe, planDe, FR, SRV, HOG, fechaMas,
  get agenda(){ return [...(agenda||[]), ...capEv()]; }, get fuentes(){ return fuentesExtra; }, consultaDe, cargarTodo, caeEn, marcas, deServidor, hm, fuentesEstadoHTML, get tiempo(){ return tiempo; }, get lugares(){ return lugares||[]; }, repintar(){ const el = document.getElementById("h2Planes"); if(el) el.innerHTML = planesHTML(); } };

/* aviso suave en Inicio con el plan de hoy */
(function(){ const b = window.avisosSuaves; if(!b) return; window.avisosSuaves = function(){ const a = b();
  try{ asegurar(); if(yo && gustosTodos().length){ const s = huecos(1).find(h=>h.para==="Ambas" || h.para===yo);
      if(s){ const p = planesPara(s,1)[0]; if(p && p.tipo!=="casa" || p && s.para==="Ambas") a.push([p.h.e||"✨", `${s.para==="Ambas"?"Hoy tenéis":"Hoy tienes"} ${s.f[2].toLowerCase()} libre: ${p.tit}`, "ir('horario')"]); } } }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{ setTimeout(()=>{ try{ asegurar(); if(S.ciudad || gustosTodos().length) cargarTodo(); }catch(e){} }, 6000); });

document.head.insertAdjacentHTML("beforeend", `<style>
.h2-ma{display:inline-block;margin:3px 4px 0 0;font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 8px;background:#fff4d6;color:#7a5600}.h2-ma.mal{background:#ffe3e8;color:#b3204a}
.h2-fst{margin-top:10px;background:#fff;color:#1E1528;border:1px solid #eee5f5;border-radius:14px;padding:8px 12px;font-size:13px}.h2-fst summary{cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:32px;list-style:none}.h2-fst summary::-webkit-details-marker{display:none}
.h2-fst small{display:block;color:#6f6480;font-size:12px;margin:0}.h2-fst ul{list-style:none;margin:6px 0 0;padding:0}.h2-fst li{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px solid #f3edf6}.h2-fst li>div{flex:1;min-width:0}.h2-fst li b{display:block;font-size:13px}.h2-fst em{font-style:normal;font-weight:800;font-variant-numeric:tabular-nums}.h2-fst p{font-size:12px;color:#6f6480;margin:8px 0 2px}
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
.h2-ahora{margin-top:12px;border-radius:18px;padding:12px;background:linear-gradient(160deg,#fff5f7,#f3eeff);border:1.5px solid #f0508c40;animation:h2ah .35s ease-out}
.h2-ahora>small{display:block;color:#6f6480;font-size:12.5px;margin-bottom:6px}.h2-lupa{display:inline-block;font-style:normal;animation:h2lu 1s ease-in-out infinite}
.h2-esq{height:58px;border-radius:14px;margin-top:8px;background:linear-gradient(90deg,#fff 20%,#efe7fb 50%,#fff 80%);background-size:200% 100%;animation:h2es 1.1s linear infinite}
@keyframes h2ah{from{opacity:0;transform:translateY(8px)}}@keyframes h2lu{50%{transform:translate(3px,-3px) rotate(12deg)}}@keyframes h2es{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.h2-ahora,.h2-lupa,.h2-esq{animation:none}}
.h2-slot-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:14px}
.h2-para{font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;background:#fff}.h2-para.Ambas{color:#f0508c}.h2-para.Vale{color:#7C5CFF}.h2-para.Achi{color:#F0508C}
.h2-plan{display:flex;gap:10px;background:#fff;border-radius:14px;padding:10px;margin-top:6px;box-shadow:0 2px 8px rgba(30,21,40,.05)}
.h2-plan-e{font-size:26px;width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:12px;background:#f5f2fa}
.h2-plan-img{width:66px;height:66px;object-fit:cover;border-radius:12px;flex:none;box-shadow:0 2px 6px rgba(0,0,0,.12)}.h2-plan-img+.h2-plan-e{display:none}
.h2-plan.agenda{border:1.5px solid #ffe1a8;background:linear-gradient(180deg,#fffdf6,#fff)}.h2-plan.agenda .h2-plan-e{background:#fff0c9}
.h2-sub{display:block;font-style:normal;font-size:12px;color:var(--muted);margin-top:1px}
.h2-precio{display:inline-block;margin:4px 0 2px;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px;background:#f1ecff;color:#5b3fd6}.h2-precio.gratis{background:#e3f7ef;color:#1d8a5c}
.h2-presu{background:#faf7ff;border-radius:14px;padding:10px 12px;margin-bottom:10px}.h2-presu>b{display:block;font-size:14px;margin-bottom:6px}.h2-presu>div{display:flex;flex-wrap:wrap;gap:6px}.h2-presu small{display:block;margin-top:6px;color:var(--muted);font-size:12px}
.h2-presu.pregunta{background:linear-gradient(135deg,#fff1f5,#f1ecff);border:2px dashed #F0508C}
.h2-porgusto{margin-top:12px;background:#faf7ff;border-radius:14px;padding:8px 12px}.h2-porgusto summary{font-weight:700;cursor:pointer;padding:4px 0}
.h2-pg{display:flex;gap:10px;padding:8px 0;border-top:1px solid #eee6f5}.h2-pg-e{font-size:22px;width:30px;text-align:center}.h2-pg b{font-size:14px;display:block}.h2-pg-no{display:block;font-size:13px}.h2-pg a{display:inline}.h2-pg a{font-weight:600;color:#7C5CFF}.h2-pg small{display:block;font-size:12px;color:var(--muted);overflow-wrap:anywhere}
.h2-pg-q{font-style:normal;font-size:11px;padding:1px 6px;border-radius:99px;background:#f1ecff;margin-left:4px}.h2-pg-q.V{background:#ffe3ec}.h2-pg-q.A{background:#e6f0ff}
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
