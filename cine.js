/* =====================================================================
   Vachi · Noche de cine 🍿  (Achi lo pidió el 17 dic)
   - Cada una pone su "modo" de hoy (qué le apetece, formato y lo que hoy NO).
   - "Encender la tele": la IA (Workers AI en el Worker, ruta /cine) elige
     entre los mejores candidatos para las dos; sin internet elige la app.
   - La tele pasa carteles cada vez más despacio hasta pararse en la elegida,
     en los dos móviles a la vez. Debajo: "Para no pelear por esto".
   - "¿La vemos?": cada una desliza en su móvil; cuando las dos dicen que sí
     a la misma, ¡coincidencia! y la tele se para en esa.
   - Plataformas: Netflix y Prime Video de serie (lo dijo Achi) + las que añadan.
   Datos (se sincronizan): S.cine = { plataformas:[], modos:{Vale,Achi}, noche,
     vistas:[{id,tit,f,por,de}], match:{r,fecha,lista,votos:{Vale:{},Achi:{}}} }
   ===================================================================== */
(function(){
const PERS = ["Vale","Achi"];
const yoQ = () => { try{ return yo || ""; }catch(e){ return ""; } };
const otraQ = q => q==="Vale" ? "Achi" : "Vale";
const sonar = t => { try{ typeof VSonido==="function" && VSonido(t); }catch(e){} };
const hoyF = () => { try{ return hoy(); }catch(e){ return new Date().toISOString().slice(0,10); } };
const C = () => { S.cine = S.cine || {}; if(!Array.isArray(S.cine.plataformas)) S.cine.plataformas = ["Netflix","Prime Video"]; return S.cine; };
const slug = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

/* ---------- modos ---------- */
const MODOS = [
  ["risa","😂","Reírnos","risa"], ["romance","💞","Romántico","romance"], ["llorar","😭","Llorar a gusto","llorar"],
  ["tension","😱","Tensión o miedo","tension miedo"], ["accion","💥","Acción y aventura","accion"], ["mente","🧠","Que me vuele la cabeza","mente"],
  ["magia","🪄","Fantasía o animación","magia anim"], ["real","🌍","Historias reales","real docu"], ["comfort","🛋️","Algo cómodo y bonito","comfort"],
  ["cansada","😴","Estoy cansada","ligero"], ["casa","🇨🇱🇮🇱","De Chile o Israel","chile israel"], ["cocina","🍳","Comida y viajes","comida viaje"]
];
const FORMATOS = [["igual","🎲","Me da igual"],["peli","🎬","Peli"],["corta","⏱️","Peli corta"],["serie","📺","Serie"]];
const VETOS = [["miedo","👻","Nada de miedo"],["llorar","🥲","Nada triste"],["anim","🧸","Nada animado"],["larga","⏳","Nada largo"]];

/* ---------- catálogo propio (títulos reales; dónde verlos cambia por país, por eso se busca al momento) ----------
   [título, p=peli|s=serie, año, minutos o temporadas, etiquetas, emoji] */
const CAT = [
 ["Amélie","p",2001,122,"romance comfort risa magia","🥐"],["La La Land","p",2016,128,"romance llorar musica","🎹"],
 ["Antes del amanecer","p",1995,101,"romance viaje comfort","🚆"],["Orgullo y prejuicio","p",2005,129,"romance comfort","🌾"],["Crazy, Stupid, Love","p",2011,118,"romance risa","🍸"],
 ["Retrato de una mujer en llamas","p",2019,122,"romance llorar","🔥"],["Carol","p",2015,118,"romance","🧤"],["Nimona","p",2023,101,"anim magia accion risa","🦄"],
 ["Rojo, blanco y sangre azul","p",2023,121,"romance risa ligero","👑"],["Notting Hill","p",1999,124,"romance risa comfort","📚"],["Una mujer fantástica","p",2017,104,"llorar real chile","🌬️"],
 ["Machuca","p",2004,121,"llorar real chile","🚲"],["No","p",2012,118,"real chile risa","🌈"],["Gloria","p",2013,110,"risa llorar chile","💃"],
 ["Fauda","s",2015,4,"accion tension israel","🕶️"],["Shtisel","s",2013,3,"romance llorar israel comfort","🕯️"],["Unorthodox","s",2020,1,"llorar real","✈️"],
 ["La casa de papel","s",2017,5,"accion tension espana","🎭"],["Valeria","s",2020,3,"romance risa ligero espana","🍷"],["Élite","s",2018,8,"tension espana","🏊"],
 ["Paquita Salas","s",2016,3,"risa espana ligero","📞"],["Las chicas del cable","s",2017,5,"romance espana","☎️"],["Ocho apellidos vascos","p",2014,98,"risa romance espana ligero","🥘"],
 ["Campeones","p",2018,124,"risa llorar espana comfort","🏀"],["El hoyo","p",2019,94,"tension mente miedo espana","🕳️"],["Mar adentro","p",2004,125,"llorar real espana","🌊"],
 ["Volver","p",2006,121,"llorar risa espana","🍅"],["Coco","p",2017,105,"anim llorar magia comfort musica","💀"],["Up","p",2009,96,"anim llorar risa comfort","🎈"],
 ["Del revés (Inside Out)","p",2015,95,"anim risa llorar comfort","🧠"],["El viaje de Chihiro","p",2001,125,"anim magia","🐉"],["Mi vecino Totoro","p",1988,86,"anim magia comfort ligero","🌳"],
 ["Spider-Man: Cruzando el multiverso","p",2023,140,"anim accion larga","🕷️"],["Klaus","p",2019,96,"anim risa comfort","🎁"],["Los Mitchell contra las máquinas","p",2021,113,"anim risa accion","🤖"],
 ["Encanto","p",2021,102,"anim magia musica comfort","🦋"],["Ratatouille","p",2007,111,"anim comida comfort risa","🐀"],["Chef","p",2014,114,"comida risa comfort viaje","🌮"],
 ["Julie y Julia","p",2009,123,"comida comfort real","🧈"],["El sabor de las cosas","p",2023,145,"comida romance larga","🍲"],["Ugly Delicious","s",2018,2,"comida docu viaje","🍕"],
 ["Chef's Table","s",2015,7,"comida docu","🔪"],["Street Food","s",2019,2,"comida docu viaje ligero","🥡"],["Somebody Feed Phil","s",2018,7,"comida viaje docu risa ligero","🍜"],
 ["Nuestro planeta","s",2019,2,"docu real comfort","🌍"],["Mi maestro el pulpo","p",2020,85,"docu llorar real","🐙"],["Free Solo","p",2018,100,"docu tension real","🧗"],
 ["El reino del Tiger King","s",2020,1,"docu risa real","🐯"],["Fyre: La fiesta que nunca existió","p",2019,97,"docu risa real","🏝️"],["El timador de Tinder","p",2022,114,"docu real tension","💸"],
 ["Interestelar","p",2014,169,"mente llorar accion larga","🪐"],["Origen","p",2010,148,"mente accion larga","🌀"],["Todo a la vez en todas partes","p",2022,139,"mente risa llorar accion larga","🥯"],
 ["Arrival (La llegada)","p",2016,116,"mente llorar","🛸"],["Coherence","p",2013,89,"mente tension","🌠"],["El show de Truman","p",1998,103,"mente risa comfort","📺"],
 ["Black Mirror","s",2011,6,"mente tension","📱"],["Dark","s",2017,3,"mente tension miedo","⏰"],["Separación","s",2022,2,"mente tension","🏢"],
 ["Puñales por la espalda","p",2019,130,"tension risa mente","🔪"],["Glass Onion","p",2022,139,"tension risa larga","🧅"],["Parásitos","p",2019,132,"tension mente","🪨"],
 ["Déjame salir","p",2017,104,"miedo tension mente","☕"],["Un lugar tranquilo","p",2018,90,"miedo tension","🤫"],["Los otros","p",2001,104,"miedo tension espana","🕯️"],
 ["Stranger Things","s",2016,4,"miedo accion tension comfort","🔦"],["La maldición de Hill House","s",2018,1,"miedo llorar","🏚️"],["El juego del calamar","s",2021,2,"tension accion","🦑"],
 ["Mad Max: Furia en la carretera","p",2015,120,"accion","🔥"],["Top Gun: Maverick","p",2022,130,"accion comfort","✈️"],["Misión Imposible: Fallout","p",2018,147,"accion tension larga","💣"],
 ["Indiana Jones: En busca del arca perdida","p",1981,115,"accion comfort","🎩"],["Piratas del Caribe","p",2003,143,"accion risa magia larga","🏴‍☠️"],["Dune","p",2021,155,"accion mente larga","🏜️"],
 ["El señor de los anillos","p",2001,178,"magia accion larga","💍"],["Harry Potter y la piedra filosofal","p",2001,152,"magia comfort larga","⚡"],["La princesa prometida","p",1987,98,"magia romance risa comfort","🗡️"],
 ["Stardust","p",2007,127,"magia romance risa","✨"],["Big Fish","p",2003,125,"magia llorar comfort","🐟"],["Paddington 2","p",2017,103,"risa comfort ligero","🐻"],
 ["Mamma Mia!","p",2008,108,"risa musica comfort ligero","🎶"],["La boda de mi mejor amiga","p",2011,125,"risa","👰"],["La gran enfermedad del amor","p",2017,120,"risa romance real","🎈"],
 ["Supersalidos","p",2007,113,"risa","🍺"],["Barbie","p",2023,114,"risa magia","💖"],["Booksmart","p",2019,102,"risa ligero","🎓"],
 ["Brooklyn Nine-Nine","s",2013,8,"risa comfort ligero","🚓"],["The Office","s",2005,9,"risa comfort ligero","📎"],["Friends","s",1994,10,"risa comfort ligero romance","☕"],
 ["Modern Family","s",2009,11,"risa comfort ligero","🏡"],["Schitt's Creek","s",2015,6,"risa comfort romance ligero","🌹"],["Ted Lasso","s",2020,3,"risa comfort llorar","⚽"],
 ["Sólo asesinatos en el edificio","s",2021,4,"risa tension comfort","🎙️"],["Sex Education","s",2019,4,"risa romance","💬"],["Heartstopper","s",2022,3,"romance comfort ligero","🍂"],
 ["Gilmore Girls","s",2000,7,"comfort risa romance","☕"],["Normal People","s",2020,1,"romance llorar","🔗"],["Emily en París","s",2020,4,"romance ligero viaje","🥖"],
 ["The Crown","s",2016,6,"real llorar","👑"],["Gambito de dama","s",2020,1,"real llorar","♟️"],["Chernobyl","s",2019,1,"real tension llorar","☢️"],
 ["The Bear","s",2022,3,"comida tension llorar","🥪"],["Fleabag","s",2016,2,"risa llorar","🦊"],["Abbott Elementary","s",2021,3,"risa comfort ligero","🍎"],
 ["Wednesday (Miércoles)","s",2022,1,"miedo risa magia","🖤"],["The Good Place","s",2016,4,"risa mente comfort","🍤"],["Bridgerton","s",2020,3,"romance ligero","🐝"],
 ["Los Bridgerton: La reina Charlotte","s",2023,1,"romance llorar","👸"],["Outlander","s",2014,7,"romance magia accion","🏰"],["Ginny y Georgia","s",2021,2,"risa llorar","🍑"],
 ["Señora Maisel","s",2017,5,"risa comfort","🎤"],["Good Omens","s",2019,2,"risa magia","😇"],["Fallout","s",2024,1,"accion risa","☢️"],
 ["The Boys","s",2019,4,"accion risa tension","🦸"],["Jack Ryan","s",2018,4,"accion tension","🗺️"],["Reacher","s",2022,2,"accion","🥊"],
 ["Todos los días de mi vida","p",2012,104,"romance llorar real","💍"],["Bajo la misma estrella","p",2014,126,"romance llorar","🚬"],["Yo antes de ti","p",2016,110,"romance llorar","🐝"],
 ["Pequeña Miss Sunshine","p",2006,101,"risa llorar comfort viaje","🚐"],["Intocable","p",2011,112,"risa llorar real comfort","♿"],["Green Book","p",2018,130,"real risa llorar viaje","🚗"],
 ["Hidden Figures (Figuras ocultas)","p",2016,127,"real llorar comfort","🚀"],["La sociedad de la nieve","p",2023,144,"real llorar tension larga","🏔️"],["Wonder","p",2017,113,"llorar comfort","🌟"],
 ["Mamma Mia! Una y otra vez","p",2018,114,"risa musica romance ligero","🛥️"],["Vacaciones","p",2006,138,"romance risa comfort","🏡"],["Love Actually","p",2003,135,"romance risa comfort","🎄"],
 ["El diablo viste de Prada","p",2006,109,"risa comfort","👠"],["Mujercitas","p",2019,135,"llorar romance comfort","📝"],["Cuestión de tiempo","p",2013,123,"romance llorar magia comfort","🕰️"]
].map(([tit,tipo,anio,dur,tags,emo]) => ({ k:slug(tit), tit, tipo, anio, dur, tags:new Set(tags.split(" ")), emo,
  larga: tipo==="p" && dur>130, corta: tipo==="p" && dur<=105 }));
window.CN_CAT = CAT;
const EN = {"Antes del amanecer": "Before Sunrise", "Orgullo y prejuicio": "Pride & Prejudice (film)", "Retrato de una mujer en llamas": "Portrait of a Lady on Fire", "Rojo, blanco y sangre azul": "Red, White & Royal Blue (film)", "Una mujer fantástica": "A Fantastic Woman", "No": "No (2012 film)", "Gloria": "Gloria (2013 film)", "Fauda": "Fauda", "Shtisel": "Shtisel", "Unorthodox": "Unorthodox (miniseries)", "La casa de papel": "Money Heist", "Valeria": "Valeria (TV series)", "Élite": "Elite (TV series)", "Paquita Salas": "Paquita Salas", "Las chicas del cable": "Cable Girls", "Ocho apellidos vascos": "Spanish Affair", "Campeones": "Champions (2018 film)", "El hoyo": "The Platform (2019 film)", "Mar adentro": "The Sea Inside", "Volver": "Volver", "Coco": "Coco (2017 film)", "Up": "Up (2009 film)", "Del revés (Inside Out)": "Inside Out (2015 film)", "El viaje de Chihiro": "Spirited Away", "Mi vecino Totoro": "My Neighbor Totoro", "Spider-Man: Cruzando el multiverso": "Spider-Man: Across the Spider-Verse", "Klaus": "Klaus (film)", "Los Mitchell contra las máquinas": "The Mitchells vs. the Machines", "Encanto": "Encanto (film)", "Ratatouille": "Ratatouille (film)", "Chef": "Chef (2014 film)", "Julie y Julia": "Julie & Julia", "El sabor de las cosas": "The Taste of Things", "Ugly Delicious": "Ugly Delicious", "Chef's Table": "Chef's Table", "Street Food": "Street Food (TV series)", "Somebody Feed Phil": "Somebody Feed Phil", "Nuestro planeta": "Our Planet", "Mi maestro el pulpo": "My Octopus Teacher", "Free Solo": "Free Solo", "El reino del Tiger King": "Tiger King", "Fyre: La fiesta que nunca existió": "Fyre (2019 film)", "El timador de Tinder": "The Tinder Swindler", "Interestelar": "Interstellar (film)", "Origen": "Inception", "Todo a la vez en todas partes": "Everything Everywhere All at Once", "Arrival (La llegada)": "Arrival (film)", "Coherence": "Coherence (film)", "El show de Truman": "The Truman Show", "Black Mirror": "Black Mirror", "Dark": "Dark (TV series)", "Separación": "Severance (TV series)", "Puñales por la espalda": "Knives Out", "Glass Onion": "Glass Onion: A Knives Out Mystery", "Parásitos": "Parasite (2019 film)", "Déjame salir": "Get Out", "Un lugar tranquilo": "A Quiet Place", "Los otros": "The Others (2001 film)", "Stranger Things": "Stranger Things", "La maldición de Hill House": "The Haunting of Hill House (TV series)", "El juego del calamar": "Squid Game", "Mad Max: Furia en la carretera": "Mad Max: Fury Road", "Top Gun: Maverick": "Top Gun: Maverick", "Misión Imposible: Fallout": "Mission: Impossible – Fallout", "Indiana Jones: En busca del arca perdida": "Raiders of the Lost Ark", "Piratas del Caribe": "Pirates of the Caribbean: The Curse of the Black Pearl", "Dune": "Dune (2021 film)", "El señor de los anillos": "The Lord of the Rings: The Fellowship of the Ring", "Harry Potter y la piedra filosofal": "Harry Potter and the Philosopher's Stone (film)", "La princesa prometida": "The Princess Bride (film)", "Stardust": "Stardust (2007 film)", "Big Fish": "Big Fish", "Paddington 2": "Paddington 2", "Mamma Mia!": "Mamma Mia! (film)", "La boda de mi mejor amiga": "Bridesmaids (2011 film)", "La gran enfermedad del amor": "The Big Sick", "Supersalidos": "Superbad (film)", "Barbie": "Barbie (film)", "Booksmart": "Booksmart", "Brooklyn Nine-Nine": "Brooklyn Nine-Nine", "The Office": "The Office (American TV series)", "Friends": "Friends", "Modern Family": "Modern Family", "Schitt's Creek": "Schitt's Creek", "Ted Lasso": "Ted Lasso", "Sólo asesinatos en el edificio": "Only Murders in the Building", "Sex Education": "Sex Education (TV series)", "Heartstopper": "Heartstopper (TV series)", "Gilmore Girls": "Gilmore Girls", "Normal People": "Normal People (TV series)", "Emily en París": "Emily in Paris", "The Crown": "The Crown (TV series)", "Gambito de dama": "The Queen's Gambit (miniseries)", "Chernobyl": "Chernobyl (miniseries)", "The Bear": "The Bear (TV series)", "Fleabag": "Fleabag", "Abbott Elementary": "Abbott Elementary", "Wednesday (Miércoles)": "Wednesday (TV series)", "The Good Place": "The Good Place", "Bridgerton": "Bridgerton", "Los Bridgerton: La reina Charlotte": "Queen Charlotte: A Bridgerton Story", "Outlander": "Outlander (TV series)", "Ginny y Georgia": "Ginny & Georgia", "Señora Maisel": "The Marvelous Mrs. Maisel", "Good Omens": "Good Omens (TV series)", "Fallout": "Fallout (American TV series)", "The Boys": "The Boys (TV series)", "Jack Ryan": "Jack Ryan (TV series)", "Reacher": "Reacher (TV series)", "Todos los días de mi vida": "The Vow (2012 film)", "Bajo la misma estrella": "The Fault in Our Stars (film)", "Yo antes de ti": "Me Before You (film)", "Pequeña Miss Sunshine": "Little Miss Sunshine", "Intocable": "The Intouchables", "Green Book": "Green Book (film)", "Hidden Figures (Figuras ocultas)": "Hidden Figures", "La sociedad de la nieve": "Society of the Snow", "Wonder": "Wonder (film)", "Mamma Mia! Una y otra vez": "Mamma Mia! Here We Go Again", "Vacaciones": "The Holiday", "Love Actually": "Love Actually", "El diablo viste de Prada": "The Devil Wears Prada (film)", "Mujercitas": "Little Women (2019 film)", "Cuestión de tiempo": "About Time (2013 film)", "Amélie": "Amélie", "La La Land": "La La Land", "Crazy, Stupid, Love": "Crazy, Stupid, Love", "Carol": "Carol (film)", "Nimona": "Nimona (film)", "Notting Hill": "Notting Hill (film)", "Machuca": "Machuca"};
const porK = k => CAT.find(c=>c.k===k) || (fixPropias(), (C().propias||[]).find(c=>c.k===k));

const COLORES = { risa:["#ffd23f","#ff7a8a"], romance:["#ff8fb8","#b06cff"], llorar:["#7ab8ff","#5a4ad1"], tension:["#3a2a5a","#e0444e"], miedo:["#1b1b2f","#6b2bd9"],
  accion:["#ff7043","#7c1d1d"], mente:["#2ec4b6","#3a0ca3"], magia:["#c77dff","#4cc9f0"], anim:["#ffb703","#fb5607"], real:["#90be6d","#277da1"], docu:["#43aa8b","#1d3557"],
  comfort:["#ffcdb2","#e5989b"], comida:["#ffb347","#d1495b"], chile:["#2f5fb3","#d52b1e"], israel:["#4aa3ff","#1d3fa0"], espana:["#f6bd16","#c60b1e"], ligero:["#bde0fe","#ffafcc"], viaje:["#48cae4","#0077b6"], musica:["#f72585","#7209b7"] };
const colorDe = c => { for(const t of ["chile","israel","miedo","tension","romance","llorar","risa","accion","mente","magia","anim","comida","docu","real","comfort","musica","viaje"]) if(c.tags.has(t)) return COLORES[t]; return ["#7C5CFF","#F0508C"]; };

/* ---------- plataformas ---------- */
const BUSCA = {
  "Netflix": q => `https://www.netflix.com/search?q=${encodeURIComponent(q)}`,
  "Prime Video": q => `https://www.primevideo.com/search/ref=atv_nb_sug?phrase=${encodeURIComponent(q)}`,
  "Disney+": q => `https://www.disneyplus.com/search?q=${encodeURIComponent(q)}`,
  "Max": q => `https://play.max.com/search?q=${encodeURIComponent(q)}`,
  "Apple TV+": q => `https://tv.apple.com/search?term=${encodeURIComponent(q)}`,
  "Filmin": q => `https://www.filmin.es/buscar?q=${encodeURIComponent(q)}`,
  "YouTube": q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q+" película")}`
};
const SUGERIDAS = ["Netflix","Prime Video","Disney+","Max","Apple TV+","Movistar Plus+","Filmin","SkyShowtime","YES","HOT","YouTube"];
const dondeURL = (p, t) => (BUSCA[p] || (q => `https://www.google.com/search?q=${encodeURIComponent(q+" "+p)}`))(t);

/* ---------- modos de hoy ---------- */
const modoDe = q => { const m = (C().modos||{})[q]; return m && m.fecha===hoyF() ? m : null; };
let borrador = null; // lo que estoy marcando antes de guardar
function miBorrador(){ const y = yoQ(); if(!borrador || borrador.q!==y){ const m = modoDe(y); borrador = { q:y, m:[...(m?.m||[])], no:[...(m?.no||[])], f:m?.f||"igual" }; } return borrador; }
window.CNmodo = id => { const b = miBorrador(); const i = b.m.indexOf(id); if(i>=0) b.m.splice(i,1); else { if(b.m.length>=3) b.m.shift(); b.m.push(id); } sonar("toque"); pintarModo(); };
window.CNveto = id => { const b = miBorrador(); const i = b.no.indexOf(id); if(i>=0) b.no.splice(i,1); else b.no.push(id); sonar("toque"); pintarModo(); };
window.CNformato = id => { miBorrador().f = id; sonar("toque"); pintarModo(); };
function pintarModo(){ const el = document.getElementById("cnModo"); if(el) el.innerHTML = modoHTML(); }
window.CNguardarModo = () => { const y = yoQ(); if(!y){ try{ elegirPersona(); }catch(e){} return; } const b = miBorrador();
  if(!b.m.length){ toast("Elige al menos una cosa que te apetezca 🍿"); return; }
  const c = C(); c.modos = { ...(c.modos||{}), [y]: { m:[...b.m], no:[...b.no], f:b.f, fecha:hoyF(), en:new Date().toISOString() } };
  guardar(); sonar("exito");
  const o = otraQ(y);
  if(!modoDe(o)) try{ avisarA(o, "🍿 Noche de cine", `${y} ya ha puesto su modo: ${b.m.map(id=>MODOS.find(x=>x[0]===id)?.[1]).join(" ")}. ¿Y tú qué quieres ver?`, "./?v=cine", "cine-modo"); }catch(e){}
  else try{ avisarA(o, "📺 ¡Las dos listas!", `${y} ya ha puesto su modo. Encended la tele 🍿`, "./?v=cine", "cine-modo"); }catch(e){}
  borrador = null; pintar(); };

/* ---------- elegir ---------- */
function puntuar(mods){
  fixPropias();
  const vistas = new Set((C().vistas||[]).map(v=>v.id)), descartes = new Set(((C().noche||{}).fecha===hoyF() ? [...(C().noche.descartes||[]), C().noche.k] : []));
  const todos = [...CAT, ...(C().propias||[])];
  return todos.map(c=>{
    if(vistas.has(c.k) || descartes.has(c.k)) return null;
    let s = Math.random()*1.2, comun = 0;
    for(const m of mods){ if(!m) continue;
      if(m.no.includes("miedo") && (c.tags.has("miedo"))) return null;
      if(m.no.includes("llorar") && c.tags.has("llorar") && !c.tags.has("risa")) return null;
      if(m.no.includes("anim") && c.tags.has("anim")) return null;
      if(m.no.includes("larga") && (c.larga || (c.tipo==="s" && c.dur>5))) return null;
      if(m.f==="peli" && c.tipo!=="p") s -= 6; if(m.f==="corta" && !c.corta) s -= 6; if(m.f==="serie" && c.tipo!=="s") s -= 6;
      let mia = 0; for(const id of m.m){ const md = MODOS.find(x=>x[0]===id); if(md && md[3].split(" ").some(t=>c.tags.has(t))) mia++; }
      s += mia*3; if(mia) comun++;
    }
    if(comun===2) s += 4; // le gusta a las dos
    return { c, s };
  }).filter(Boolean).sort((a,b)=>b.s-a.s);
}
const nombreModo = id => { const m = MODOS.find(x=>x[0]===id); return m ? `${m[1]} ${m[2].toLowerCase()}` : id; };
function porqueLocal(c, mods){
  const pares = PERS.map((q,i)=>[q, mods[i]]).filter(([,m])=>m);
  const gusta = pares.map(([q,m])=>[q, m.m.filter(id=>{ const md = MODOS.find(x=>x[0]===id); return md && md[3].split(" ").some(t=>c.tags.has(t)); })]);
  const ambas = gusta.filter(([,l])=>l.length).length===2;
  if(ambas){ const a = gusta[0][1][0], b = gusta[1][1][0]; return a===b ? `Las dos queríais ${nombreModo(a)}: esta lo tiene de sobra.` : `${gusta[0][0]} quería ${nombreModo(a)} y ${gusta[1][0]} ${nombreModo(b)}. Esta tiene un poco de cada.`; }
  const g = gusta.find(([,l])=>l.length); return g ? `Para ${g[0]}, que hoy quería ${nombreModo(g[1][0])}.` : "La tele ha hablado. Sin quejas 😌";
}
const SERV = () => { try{ return (window.VYA_CONFIG||{}).push || ""; }catch(e){ return ""; } };
const HOGAR = () => { try{ return (window.VYA_CONFIG||{}).codigoHogar || ""; }catch(e){ return ""; } };
async function porIA(cands, mods){
  const s = SERV(); if(!s) throw new Error("sin-servidor");
  const ctl = new AbortController(), t = setTimeout(()=>ctl.abort(), 9000);
  const cuerpo = { hogar:HOGAR(), plataformas:C().plataformas,
    modos: PERS.map((q,i)=>mods[i] ? { quien:q, quiere:mods[i].m.map(nombreModo), no:mods[i].no.map(id=>VETOS.find(v=>v[0]===id)?.[2]), formato:FORMATOS.find(f=>f[0]===mods[i].f)?.[2] } : null).filter(Boolean),
    vistas: (C().vistas||[]).slice(-15).map(v=>v.tit),
    candidatos: cands.map((x,i)=>({ i, titulo:x.c.tit, tipo:x.c.tipo==="p"?"película":"serie", anio:x.c.anio, etiquetas:[...x.c.tags].join(", ") })) };
  const r = await fetch(s+"/cine", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(cuerpo), signal:ctl.signal });
  clearTimeout(t); const j = await r.json().catch(()=>({}));
  if(!r.ok || typeof j.i!=="number" || !cands[j.i]) throw new Error(j.error || "http-"+r.status);
  return { c:cands[j.i].c, porque:String(j.porque||"").slice(0,220) };
}
let eligiendo = false;
window.CNencender = async (soloYo) => {
  const y = yoQ(); if(!y){ try{ elegirPersona(); }catch(e){} return; }
  if(eligiendo) return;
  const mods = PERS.map(q=>modoDe(q));
  if(!mods.some(Boolean)){ toast("Primero pon tu modo de hoy 🍿"); return; }
  const n0 = C().noche, mismaNoche = n0 && n0.fecha===hoyF(), ronda = mismaNoche ? (n0.ronda||1) : 0;
  if(mismaNoche && ronda>=MAXR && !soloYo){ toast(`Ya habéis usado los ${MAXR-1} comodines de hoy. ¡A verla! 🍿`); return; }
  eligiendo = true; const btn = document.getElementById("cnEncender"); if(btn) btn.disabled = true;
  try{
    const lista = puntuar(mods), cands = lista.slice(0, 14);
    if(!cands.length){ toast("No queda nada que encaje con esos modos 🤔 Probad a quitar algún «hoy no»."); return; }
    let el, por = "azar";
    try{ el = await porIA(cands, mods); por = "ia"; }
    catch(e){ const top = cands.slice(0, 5), w = top.map((x,i)=>5-i), tot = w.reduce((a,b)=>a+b,0); let r = Math.random()*tot, i = 0; while(r>w[i]){ r -= w[i]; i++; } el = { c:top[Math.min(i, top.length-1)].c, porque:"" }; }
    if(!el.porque) el.porque = porqueLocal(el.c, mods);
    const c = C();
    c.noche = { id:uid(), fecha:hoyF(), k:el.c.k, tit:el.c.tit, porque:el.porque, por, de:y, ronda:ronda+1,
      descartes: mismaNoche ? [...(n0.descartes||[]), n0.k] : [], pasan: cands.slice(0,10).map(x=>x.c.k), en:new Date().toISOString() };
    guardar();
    tele(c.noche);
    try{ avisarA(otraQ(y), "📺 ¡La tele ha elegido!", `Esta noche: ${el.c.emo} ${el.c.tit}. Para no pelear por esto 🍿`, "./?v=cine", "cine-noche"); }catch(e){}
  } finally { eligiendo = false; const b2 = document.getElementById("cnEncender"); if(b2) b2.disabled = false; }
};
window.CNotra = () => { const n = C().noche; if(!n || n.fecha!==hoyF()) return CNencender(); if((n.ronda||1)>=MAXR){ toast("Sin comodines: ¡esta es la buena! 🍿"); return; } cerrarTele(); CNencender(); };
window.CNyaVista = () => { const n = C().noche; if(!n) return; const c = C(); c.vistas = [...(c.vistas||[]), { id:n.k, tit:n.tit, f:hoyF(), por:"ya", de:yoQ() }]; guardar(); toast("Apuntada como ya vista 👀 Busco otra…"); cerrarTele();
  if((n.ronda||1)<MAXR) setTimeout(()=>CNencender(), 300); else pintar(); };
window.CNlaVemos = () => { const n = C().noche; if(!n) return; const c = C(); if((c.vistas||[]).some(v=>v.id===n.k && v.f===hoyF())){ cerrarTele(); return; }
  c.vistas = [...(c.vistas||[]), { id:n.k, tit:n.tit, f:hoyF(), por:n.por, de:yoQ() }]; guardar();
  try{ darPuntos(yoQ()||"Achi", 2, "Noche de cine 🍿", "cita"); }catch(e){}
  try{ confeti(); }catch(e){} sonar("exito"); cerrarTele(); pintar(); };


const MAXR = 6;   // 1 elección + 5 comodines al día (Achi pidió más que 2)
/* ---------- carteles reales (Achi, 17 dic): portada de la página de Wikipedia de cada peli/serie.
   Gratis y sin clave; se cachean 30 días en el móvil. Si no hay internet o no aparece, sale el cartel dibujado. ---------- */
const PK = "vachi-carteles";
let PC = (()=>{ try{ return JSON.parse(localStorage.getItem(PK)||"{}"); }catch(e){ return {}; } })();
const guardaPC = () => { try{ localStorage.setItem(PK, JSON.stringify(PC)); }catch(e){} };
const posterDe = c => { const x = c && PC[c.k]; return x && x.u ? x.u : ""; };
const pendientes = {};
async function wiki(params){
  const u = "https://en.wikipedia.org/w/api.php?" + new URLSearchParams({ action:"query", format:"json", origin:"*", prop:"pageimages", piprop:"thumbnail", pithumbsize:"500", pilicense:"any", ...params });
  const ctl = new AbortController(), t = setTimeout(()=>ctl.abort(), 6000);
  try{ const r = await fetch(u, { signal:ctl.signal }); const j = await r.json(); const ps = Object.values((j.query||{}).pages||{}); const p = ps.sort((a,b)=>(a.index||0)-(b.index||0)).find(p=>p.thumbnail);
    return p ? p.thumbnail.source : ""; } finally { clearTimeout(t); }
}
function buscarPoster(c){
  if(!c || c.tipo===undefined) return Promise.resolve("");
  const x = PC[c.k]; if(x && (x.u || Date.now()-x.t < 7*864e5) && Date.now()-x.t < 30*864e5) return Promise.resolve(x.u||"");
  if(pendientes[c.k]) return pendientes[c.k];
  return pendientes[c.k] = (async()=>{
    let url = "";
    try{
      const pag = EN[c.tit];
      if(pag) url = await wiki({ titles:pag, redirects:"1" });
      if(!url) url = await wiki({ generator:"search", gsrlimit:"1", gsrsearch:`${pag||c.tit} ${c.anio||""} ${c.tipo==="s"?"TV series":"film"}` });
    }catch(e){ delete pendientes[c.k]; return ""; }   // sin internet: se reintenta otro día
    PC[c.k] = { u:url, t:Date.now() }; guardaPC(); delete pendientes[c.k];
    if(url){ const im = new Image(); im.src = url; }
    return url;
  })();
}
// precarga varios a la vez, con un tope de espera
function precargar(lista, ms){ const ps = lista.filter(Boolean).map(c=>buscarPoster(c).then(u=>u?new Promise(res=>{ const im = new Image(); im.onload = im.onerror = res; im.src = u; }):null)); return Promise.race([Promise.all(ps), new Promise(r=>setTimeout(r, ms||2500))]); }
// pinta los carteles que llegan después (vista, pila de deslizar…)
function rellenarCarteles(raiz){ (raiz||document).querySelectorAll(".cn-cartel[data-k]:not(.cn-confoto)").forEach(el=>{ const c = porK(el.dataset.k); if(!c) return; buscarPoster(c).then(u=>{ if(u && el.isConnected){ ponerFoto(el, u); } }); }); }
function ponerFoto(el, u){ if(el.classList.contains("cn-confoto")) return; el.classList.add("cn-confoto"); el.insertAdjacentHTML("afterbegin", `<img class="cn-foto" src="${u}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('cn-confoto');this.remove()">`); }

/* ---------- la tele ---------- */
function cartel(c, grande){
  if(!c) return "";
  const [a,b] = colorDe(c), u = c.k ? posterDe(c) : "";
  return `<div class="cn-cartel${grande?" grande":""}${u?" cn-confoto":""}" data-k="${c.k||""}" style="--a:${a};--b:${b}">${u?`<img class="cn-foto" src="${u}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('cn-confoto');this.remove()">`:""}<span class="cn-emo">${c.emo}</span><b>${esc(c.tit)}</b><small>${c.tipo==="p"?"Peli":"Serie"} · ${c.anio}${c.tipo==="p"?` · ${c.dur} min`:` · ${c.dur} temp.`}</small></div>`;
}
const cabeza = q => { try{ return `<svg viewBox="-80 -96 160 136">${modeloSVG(q, "feliz")}</svg>`; }catch(e){ return ""; } };
function teleHTML(contenido, clase, id){
  return `<div class="cn-tv ${clase||""}"><i class="cn-ant a"></i><i class="cn-ant b"></i><div class="cn-tv-caja"><div class="cn-pant"><div class="cn-pant-in"${id?` id="${id}"`:""}>${contenido}</div><i class="cn-ruido"></i><i class="cn-brillo"></i></div>
    <div class="cn-panel"><i class="cn-perilla"></i><i class="cn-perilla"></i><span class="cn-luz"></span><span class="cn-rejilla"></span></div></div><i class="cn-pata a"></i><i class="cn-pata b"></i></div>`;
}
let teleViva = null;
function cerrarTele(){ const ov = document.getElementById("cnOv"); if(ov) ov.remove(); if(teleViva){ clearTimeout(teleViva); teleViva = null; } }
window.CNcerrar = () => { cerrarTele(); pintar(); };
function tele(n){
  cerrarTele();
  const fin = porK(n.k) || { k:n.k, tit:n.tit, tipo:"p", anio:"", dur:"", tags:new Set(), emo:"🎬" };
  try{ localStorage.setItem("vachi-cine-visto", n.id); }catch(e){}
  const pool = [...new Set([...(n.pasan||[]), ...CAT.map(c=>c.k).sort(()=>Math.random()-.5).slice(0, 10)])].filter(k=>k!==n.k).map(porK).filter(Boolean);
  const pasos = []; for(let i=0;i<18;i++) pasos.push(pool[i % pool.length]); pasos.push(fin);
  const ov = document.createElement("div"); ov.className = "cn-ov"; ov.id = "cnOv";
  ov.innerHTML = `<div class="cn-sala"><div class="cn-luces">${Array.from({length:14},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div>
    <div class="cn-tit-ov">📺 Noche de cine</div>
    ${teleHTML(`<div class="cn-encendido"></div>`, "on", "cnPant")}
    <div class="cn-sofa"><div class="cn-cab v">${cabeza("Vale")}</div><div class="cn-palomitas">🍿</div><div class="cn-cab a">${cabeza("Achi")}</div></div>
    <div class="cn-pie" id="cnPie"><span class="cn-girando">Buscando algo para las dos…</span></div></div>`;
  document.body.appendChild(ov); sonar("toque");
  const listos = precargar([...new Set(pasos)], 2600);
  const pant = () => document.getElementById("cnPant"), tv = ov.querySelector(".cn-tv");
  let i = 0, espera = 70;
  const paso = () => {
    const p = pant(); if(!p) return;
    const c = pasos[i]; tv.classList.add("zap"); setTimeout(()=>tv.classList.remove("zap"), Math.min(120, espera*.6));
    p.innerHTML = cartel(c, i===pasos.length-1);
    if(i < pasos.length-1){ sonar(i%2 ? "toque" : "puntos"); i++; espera = 70 + Math.pow(i/(pasos.length-1), 2.6)*620; teleViva = setTimeout(paso, espera); }
    else { teleViva = null; tv.classList.add("elegida"); sonar("exito"); final(n, fin); }
  };
  listos.then(()=>{ if(document.getElementById("cnOv")===ov) teleViva = setTimeout(paso, 300); });
}
function final(n, c){
  const pie = document.getElementById("cnPie"); if(!pie) return;
  const quedan = Math.max(0, MAXR-(n.ronda||1));
  pie.innerHTML = `<div class="cn-lema">🍿 Para no pelear por esto</div>
    <div class="cn-res"><b>${esc(c.tit)}</b><p>${esc(n.porque||"")}</p><small>${n.por==="ia"?"✨ Elegida con IA según vuestros modos":n.por==="match"?"💘 ¡Las dos dijisteis que sí!":"🎲 Elegida por la tele según vuestros modos"} · ${esc(n.de||"")} encendió la tele</small></div>
    <div class="cn-donde">${C().plataformas.map(p=>`<a href="${dondeURL(p, c.tit)}" target="_blank" rel="noopener">${esc(p)}</a>`).join("")}<a href="https://www.google.com/search?q=${encodeURIComponent("dónde ver "+c.tit)}" target="_blank" rel="noopener">🔎 ¿Dónde está?</a></div>
    <div class="cn-bts"><button class="cn-si" onclick="CNlaVemos()">¡La vemos! 🍿</button>
      <button class="ghost" onclick="CNotra()" ${quedan?"":"disabled"}>🔁 Otra (${quedan} comodín${quedan===1?"":"es"})</button>
      <button class="ghost" onclick="CNyaVista()">👀 Ya la vimos</button><button class="ghost" onclick="CNcerrar()">Cerrar</button></div>`;
}
window.CNverNoche = () => { const n = C().noche; if(n) tele(n); };

/* ---------- ¿La vemos? (deslizar y coincidir) ---------- */
function mezclar(arr, semilla){ let s = 0; for(const ch of semilla) s = (s*31 + ch.charCodeAt(0))|0; const r = () => { s = (s*1103515245 + 12345) & 0x7fffffff; return s/0x7fffffff; }; const a = [...arr]; for(let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
function matchHoy(){ const m = C().match; return m && m.fecha===hoyF() ? m : null; }
window.CNmatchEmpezar = () => {
  const y = yoQ(); if(!y){ try{ elegirPersona(); }catch(e){} return; }
  if(!matchHoy()){
    const mods = PERS.map(q=>modoDe(q)), base = mods.some(Boolean) ? puntuar(mods).slice(0, 40).map(x=>x.c.k) : CAT.map(c=>c.k);
    const lista = mezclar(base, hoyF()).slice(0, 24);
    C().match = { r:uid(), fecha:hoyF(), lista, en:new Date().toISOString() }; guardar();
    try{ avisarA(otraQ(y), "💘 ¿La vemos?", `${y} está deslizando pelis. Desliza tú también y a ver en cuál coincidís 🍿`, "./?v=cine&match=1", "cine-match"); }catch(e){}
  }
  abrirMatch();
};
// votos aparte de la tanda (la tanda es atómica; los votos de cada una se suman sin pisarse): S.cine.votos[q]["<tanda>|<peli>"] = 1|0
const votosDe = q => { const m = matchHoy(), v = ((C().votos||{})[q])||{}, o = {}; if(m) for(const k of m.lista){ const x = v[m.r+"|"+k]; if(x===0||x===1) o[k] = x; } return o; };
function siguiente(y){ const m = matchHoy(); if(!m) return null; const v = votosDe(y); return m.lista.find(k=>!(k in v)); }
function coincidencia(){ const m = matchHoy(); if(!m) return null; const a = votosDe("Vale"), b = votosDe("Achi"); return m.lista.find(k=>a[k]===1 && b[k]===1) || null; }
function abrirMatch(){
  document.getElementById("cnMt")?.remove();
  const el = document.createElement("div"); el.className = "cn-mt"; el.id = "cnMt";
  el.innerHTML = `<div class="cn-mt-top"><button class="pl-b" onclick="CNmatchCerrar()">✕</button><b>💘 ¿La vemos?</b><span id="cnMtN"></span></div><div class="cn-mt-pila" id="cnMtPila"></div>
    <div class="cn-mt-bts"><button class="cn-no" onclick="CNvoto(0)" aria-label="No">✕</button><button class="cn-sii" onclick="CNvoto(1)" aria-label="Sí">♥</button></div>
    <p class="cn-mt-ayuda">Desliza a la derecha si te apetece, a la izquierda si no. Cuando las dos digáis que sí a la misma… ¡tele!</p>`;
  document.body.appendChild(el); pintarMatch();
}
window.CNmatchCerrar = () => { document.getElementById("cnMt")?.remove(); pintar(); };
function pintarMatch(){
  const pila = document.getElementById("cnMtPila"); if(!pila) return; const y = yoQ(), m = matchHoy(); if(!m) return;
  const v = votosDe(y), hechos = Object.keys(v).length, k = siguiente(y), o = otraQ(y), vo = Object.keys(votosDe(o)).length;
  document.getElementById("cnMtN").textContent = `${Math.min(hechos+1, m.lista.length)}/${m.lista.length}`;
  if(!k){ pila.innerHTML = `<div class="cn-mt-fin"><b>¡Ya has votado todas!</b><p>${vo<m.lista.length?`${esc(o)} lleva ${vo} de ${m.lista.length}. En cuanto coincidáis, salta la tele 📺`:"No habéis coincidido en ninguna 🙈"}</p>${vo>=m.lista.length?`<button class="cn-si" onclick="CNmatchOtra()">Otra tanda</button>`:""}<button class="ghost" onclick="CNmatchCerrar()">Cerrar</button></div>`; return; }
  const c = porK(k), detras = m.lista.filter(x=>!(x in v)).slice(1, 3).map(porK);
  pila.innerHTML = detras.reverse().map((d,i)=>`<div class="cn-mt-carta atras" style="--n:${detras.length-i}">${cartel(d, true)}</div>`).join("") + `<div class="cn-mt-carta" id="cnMtCarta">${cartel(c, true)}<i class="cn-sello si">¡SÍ!</i><i class="cn-sello no">NOP</i></div>`;
  rellenarCarteles(pila); m.lista.filter(x=>!(x in v)).slice(0, 6).forEach(k=>buscarPoster(porK(k)));
  const carta = document.getElementById("cnMtCarta"); let x0 = null, dx = 0;
  carta.addEventListener("pointerdown", e=>{ x0 = e.clientX; dx = 0; carta.setPointerCapture(e.pointerId); carta.style.transition = "none"; });
  carta.addEventListener("pointermove", e=>{ if(x0===null) return; dx = e.clientX - x0; carta.style.transform = `translateX(${dx}px) rotate(${dx/18}deg)`; carta.style.setProperty("--si", Math.max(0, Math.min(1, dx/90))); carta.style.setProperty("--no", Math.max(0, Math.min(1, -dx/90))); });
  const suelta = () => { if(x0===null) return; x0 = null; carta.style.transition = ""; if(Math.abs(dx)>90) CNvoto(dx>0?1:0); else { carta.style.transform = ""; carta.style.setProperty("--si",0); carta.style.setProperty("--no",0); } };
  carta.addEventListener("pointerup", suelta); carta.addEventListener("pointercancel", suelta);
}
window.CNvoto = si => {
  const y = yoQ(), m = matchHoy(); if(!m || !y) return; const k = siguiente(y); if(!k) return;
  const carta = document.getElementById("cnMtCarta"); if(carta){ carta.style.transition = "transform .28s ease, opacity .28s"; carta.style.transform = `translateX(${si?420:-420}px) rotate(${si?24:-24}deg)`; carta.style.opacity = "0"; }
  sonar(si ? "amor" : "toque");
  const c = C(); c.votos = { ...(c.votos||{}), [y]: { ...((c.votos||{})[y]||{}), [m.r+"|"+k]: si } }; guardar();
  setTimeout(()=>{ if(!revisarMatch()) pintarMatch(); }, 260);
};
window.CNmatchOtra = () => { const m = matchHoy(); if(!m) return; const vistos = new Set(m.lista); const resto = CAT.map(c=>c.k).filter(k=>!vistos.has(k));
  C().match = { r:uid(), fecha:hoyF(), lista:mezclar(resto, m.r).slice(0, 24), en:new Date().toISOString() }; guardar(); pintarMatch(); };
function revisarMatch(){
  const k = coincidencia(); if(!k) return false; const m = matchHoy(), n = C().noche;
  if(n && n.fecha===hoyF() && n.match===m.r){ if(localStorage.getItem("vachi-cine-visto")!==n.id){ document.getElementById("cnMt")?.remove(); tele(n); } return true; }
  const c = porK(k); if(!c) return false;
  C().noche = { id:"m-"+m.r, fecha:hoyF(), k, tit:c.tit, porque:"Las dos le disteis al ♥. Coincidencia oficial: no hay nada que discutir 😌", por:"match", match:m.r, de:"Las dos", ronda:(n && n.fecha===hoyF() ? n.ronda||1 : 1), descartes:[], pasan:m.lista.filter(x=>x!==k).slice(0, 10), en:new Date().toISOString() };
  guardar(); document.getElementById("cnMt")?.remove(); tele(C().noche); return true;
}

/* ---------- plataformas ---------- */
window.CNplat = p => { const c = C(); const s = new Set(c.plataformas); s.has(p) ? s.delete(p) : s.add(p); c.plataformas = [...s]; guardar(); pintar(); };
window.CNplatNueva = () => { const i = document.getElementById("cnPlatIn"); const v = (i?.value||"").trim().slice(0, 24); if(!v) return; const c = C(); if(!c.plataformas.includes(v)) c.plataformas = [...c.plataformas, v]; guardar(); pintar(); };
window.CNpropia = () => { const i = document.getElementById("cnPropIn"); const v = (i?.value||"").trim().slice(0, 60); if(!v) return; const c = C(); const k = slug(v);
  c.propias = [...(c.propias||[]).filter(p=>p.k!==k), { k, tit:v, tipo:"p", anio:"", dur:"", tags:[], emo:"⭐", de:yoQ() }]; guardar(); toast(`«${v}» entra en el bombo de la tele ⭐`); pintar(); };
// las propias llegan como JSON: tags como array → Set
const fixPropias = () => { const c = C(); (c.propias||[]).forEach(p=>{ if(!(p.tags instanceof Set)) Object.defineProperty(p, "tags", { value:new Set(Array.isArray(p.tags)?p.tags:[]), enumerable:false, configurable:true, writable:true }); }); };

/* ---------- la vista ---------- */
function modoHTML(){
  const b = miBorrador(), y = yoQ(), g = modoDe(y);
  return `<div class="cn-sec"><b>¿Qué te apetece? <small>(hasta 3)</small></b><div class="cn-chips">${MODOS.map(([id,e,n])=>`<button class="cn-chip${b.m.includes(id)?" on":""}" onclick="CNmodo('${id}')"><span>${e}</span>${n}</button>`).join("")}</div></div>
    <div class="cn-sec"><b>Formato</b><div class="cn-seg">${FORMATOS.map(([id,e,n])=>`<button class="${b.f===id?"on":""}" onclick="CNformato('${id}')">${e} ${n}</button>`).join("")}</div></div>
    <div class="cn-sec"><b>Hoy NO</b><div class="cn-chips">${VETOS.map(([id,e,n])=>`<button class="cn-chip no${b.no.includes(id)?" on":""}" onclick="CNveto('${id}')"><span>${e}</span>${n}</button>`).join("")}</div></div>
    <button class="cn-guardar" onclick="CNguardarModo()">${g?"Cambiar mi modo":"Este es mi modo de hoy"} ✨</button>`;
}
function estadoDe(q){ const m = modoDe(q);
  return `<div class="cn-quien${m?" listo":""}"><div class="cn-quien-c">${cabeza(q)}</div><div><b>${q}</b><small>${m ? `✓ ${m.m.map(id=>MODOS.find(x=>x[0]===id)?.[1]||"").join(" ")}${m.no.length?` · sin ${m.no.map(id=>VETOS.find(v=>v[0]===id)?.[1]).join("")}`:""}` : "⏳ aún no ha elegido"}</small></div></div>`; }
V.cine = () => {
  fixPropias();
  const y = yoQ() || "Achi", o = otraQ(y), c = C(), n = c.noche && c.noche.fecha===hoyF() ? c.noche : null, yoL = !!modoDe(y), ellaL = !!modoDe(o), m = matchHoy();
  const pant = n ? cartel(porK(n.k) || { tit:n.tit, tipo:"p", anio:"", dur:"", tags:new Set(), emo:"🎬" }, true) : `<div class="cn-espera"><span>🍿</span><b>Esta noche…</b><small>${yoL&&ellaL?"¡Las dos listas!":"Poned vuestro modo"}</small></div>`;
  const vistas = (c.vistas||[]).slice().reverse();
  return `<div class="cn-hero">${teleHTML(pant, n?"on":"")}<div class="cn-hero-t"><small>Para no pelear por esto</small><b>${n?esc(n.tit):"¿Qué vemos hoy?"}</b>
      ${n?`<p>${esc(n.porque||"")}</p><div class="row"><button class="small" onclick="CNverNoche()">📺 Ver la tele</button><button class="small ghost" onclick="CNotra()" ${(n.ronda||1)>=MAXR?"disabled":""}>🔁 Otra</button></div>`:`<p>Cada una pone su modo y la tele elige una peli o serie para las dos.</p>`}</div></div>
    <div class="card"><div class="cn-dos">${estadoDe(y)}${estadoDe(o)}</div>
      <button id="cnEncender" class="cn-encender${yoL&&ellaL?" listo":""}" onclick="CNencender()" ${yoL?"":"disabled"}>${yoL&&ellaL?"📺 ¡Las dos listas! Encender la tele":yoL?`📺 Encender solo con mi modo`:"📺 Encender la tele"}</button>
      ${yoL&&!ellaL?`<button class="ghost cn-avisa" onclick="avisarA('${o}','🍿 Noche de cine','${y} te espera para elegir peli. Pon tu modo 💞','./?v=cine','cine-modo');toast('🔔 Aviso enviado a ${o}')">🔔 Avisar a ${o}</button>`:""}</div>
    <div class="card"><h2>Mi modo de hoy</h2><div id="cnModo">${modoHTML()}</div></div>
    <div class="card cn-mt-card"><div><b>💘 ¿La vemos?</b><small>Deslizad cada una en su móvil: cuando las dos digáis que sí a la misma, la tele se enciende sola.${m?` Hoy: ${Object.keys(votosDe(y)).length}/${m.lista.length} votadas.`:""}</small></div><button onclick="CNmatchEmpezar()">${m?"Seguir":"Empezar"}</button></div>
    <div class="card"><h2>Nuestras plataformas</h2><div class="cn-chips">${[...new Set([...SUGERIDAS, ...c.plataformas])].map(p=>`<button class="cn-chip${c.plataformas.includes(p)?" on":""}" onclick="CNplat('${esc(p).replace(/'/g,"&#39;")}')">${esc(p)}</button>`).join("")}</div>
      <div class="row" style="margin-top:8px"><input id="cnPlatIn" placeholder="Añadir otra plataforma…" class="grow"><button class="small" onclick="CNplatNueva()">＋</button></div>
      <p class="muted" style="font-size:.78rem;margin-top:6px">Al elegir, salen botones para buscarla en las vuestras. El catálogo cambia según el país, así que se busca en el momento.</p>
      <div class="row" style="margin-top:8px"><input id="cnPropIn" placeholder="Meter una peli o serie vuestra en el bombo…" class="grow"><button class="small" onclick="CNpropia()">⭐</button></div></div>
    <div class="card"><h2>Lo que hemos visto</h2>${vistas.length?vistas.slice(0,12).map(v=>{ const cc = porK(v.id); const u = cc && posterDe(cc); return `<div class="item">${u?`<img class="cn-mini" src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<span style=&quot;font-size:1.4rem&quot;>${cc.emo}</span>'">`:`<span style="font-size:1.4rem">${cc?.emo||"🎬"}</span>`}<span class="grow"><b>${esc(v.tit)}</b><small class="muted" style="display:block">${esc(v.f)} · ${v.por==="match"?"💘 coincidencia":v.por==="ia"?"✨ la eligió la IA":v.por==="ya"?"👀 ya la habíamos visto":"🎲 la tele"}</small></span></div>`; }).join(""):`<div class="empty">Aún nada. ¡Esta noche se estrena la tele! 🍿</div>`}</div>`;
};

function avisoTele(n){
  const b = document.createElement("button"); b.id = "cnAviso"; b.className = "cn-aviso";
  b.innerHTML = `📺 <span><b>${esc(n.de==="Las dos"?"¡Coincidencia!":n.de+" encendió la tele")}</b><small>Toca para ver qué peli sale</small></span><i>✕</i>`;
  const quitar = () => { b.classList.add("fuera"); setTimeout(()=>b.remove(), 300); };
  b.onclick = e => { localStorage.setItem("vachi-cine-visto", n.id); quitar(); if(!e.target.closest("i")){ try{ cerrar(); }catch(er){} tele(n); } };
  document.body.appendChild(b); setTimeout(()=>{ if(b.isConnected){ localStorage.setItem("vachi-cine-visto", n.id); quitar(); } }, 15000);
}
/* ---------- vigilar lo que hace la otra (en los dos móviles a la vez) ---------- */
setInterval(()=>{ try{
  if(typeof S==="undefined" || !S || !S.cine) return;
  const n = S.cine.noche;
  if(n && n.fecha===hoyF() && n.de!==yoQ() && Date.now()-Date.parse(n.en||0)<120000 && localStorage.getItem("vachi-cine-visto")!==n.id && !document.getElementById("cnOv") && !document.getElementById("cnAviso") && !document.querySelector(".pl, #tt")){
    // Solo salta sola si estás en Noche de cine; si estás en otra cosa, un aviso pequeño que tú decides abrir
    if(typeof vista!=="undefined" && vista==="cine" && !document.querySelector("dialog[open]")) tele(n); else avisoTele(n); }
  if(document.getElementById("cnMt")){ if(!revisarMatch()) { const k = siguiente(yoQ()); const pila = document.getElementById("cnMtPila"); if(!k && pila) pintarMatch(); } }
  else if(matchHoy()) revisarMatch();
  if(document.querySelector(".cn-cartel[data-k]:not(.cn-confoto):not([data-k=''])")) rellenarCarteles();
}catch(e){} }, 1500);
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas;
  if(bm) V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('cine')"><span>🍿</span><b>Noche de cine</b><small>La tele elige por vosotras</small></button>`);
  try{ if(new URLSearchParams(location.search).get("match")) setTimeout(()=>{ if(matchHoy()) abrirMatch(); }, 1800); }catch(e){}
});
window.CNprueba = { CAT, puntuar, porqueLocal, tele, revisarMatch };

document.head.insertAdjacentHTML("beforeend", `<style>
.cn-hero{display:flex;align-items:center;gap:14px;padding:16px;border-radius:26px;background:radial-gradient(120% 120% at 0% 0%,#2a1b4a,#1E1528 60%,#120c1c);color:#fff;margin-bottom:12px;box-shadow:0 14px 30px rgba(30,21,40,.25)}
.cn-hero .cn-tv{width:150px;flex:none}.cn-hero-t{flex:1;min-width:0}.cn-hero-t small{display:block;color:#ffd36b;font-weight:800;text-transform:uppercase;font-size:.7rem;letter-spacing:.6px}
.cn-hero-t b{display:block;font:700 1.35rem/1.15 Fredoka,system-ui;margin:2px 0 4px}.cn-hero-t p{font-size:.82rem;opacity:.85;margin:0 0 8px}
.cn-tv{position:relative;padding-top:18%;}
.cn-ant{position:absolute;top:0;left:50%;width:3px;height:26%;background:#c9b8a3;border-radius:2px;transform-origin:bottom}.cn-ant.a{transform:translateX(-50%) rotate(-28deg)}.cn-ant.b{transform:translateX(-50%) rotate(26deg)}
.cn-ant::after{content:"";position:absolute;top:-4px;left:-3px;width:9px;height:9px;border-radius:50%;background:#F0508C}
.cn-tv-caja{position:relative;display:flex;gap:6%;padding:7%;border-radius:18px;background:linear-gradient(160deg,#ff9ab0,#F0508C 55%,#c93a6f);box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 10px 24px rgba(0,0,0,.35)}
.cn-pant{position:relative;flex:1;aspect-ratio:4/3.3;border-radius:16px/20px;background:#0d0a14;overflow:hidden;box-shadow:inset 0 0 0 4px #2a1b3a,inset 0 0 22px rgba(0,0,0,.8)}
.cn-pant-in{position:absolute;inset:0;display:grid;place-items:center}
.cn-ruido{position:absolute;inset:0;opacity:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 1px,transparent 1px 3px),repeating-radial-gradient(circle at 30% 40%,#fff 0 1px,#000 1px 2px);mix-blend-mode:screen;transition:opacity .08s}
.cn-tv.zap .cn-ruido{opacity:.85;animation:cn-ruido .12s steps(3) infinite}@keyframes cn-ruido{50%{background-position:3px 5px,7px 2px}}
.cn-brillo{position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,rgba(255,255,255,.22),transparent 40%),repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px)}
.cn-panel{width:18%;display:flex;flex-direction:column;align-items:center;gap:10%;padding-top:4%}.cn-perilla{width:70%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3c4,#e0a400);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.cn-luz{width:20%;aspect-ratio:1;border-radius:50%;background:#6b3a4a}.cn-tv.on .cn-luz{background:#7dffb2;box-shadow:0 0 8px #7dffb2}.cn-rejilla{width:70%;height:22%;background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 2px,transparent 2px 5px);border-radius:4px}
.cn-pata{position:absolute;bottom:-9%;width:6%;height:10%;background:#8a4a5f;border-radius:0 0 4px 4px}.cn-pata.a{left:16%;transform:rotate(12deg)}.cn-pata.b{right:16%;transform:rotate(-12deg)}
.cn-tv.elegida .cn-pant{box-shadow:inset 0 0 0 4px #ffd36b,0 0 30px #ffd36b,inset 0 0 22px rgba(0,0,0,.5);animation:cn-late 1.2s ease-in-out 3}@keyframes cn-late{50%{box-shadow:inset 0 0 0 4px #fff,0 0 50px #ffd36b,inset 0 0 22px rgba(0,0,0,.3)}}
.cn-espera{color:#fff;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px}.cn-espera span{font-size:2rem;animation:cn-bota 1.6s ease-in-out infinite}.cn-espera b{font:700 .95rem Fredoka,system-ui}.cn-espera small{font-size:.62rem;opacity:.7}
@keyframes cn-bota{50%{transform:translateY(-5px) rotate(-6deg)}}
.cn-cartel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8%;text-align:center;color:#fff;background:linear-gradient(160deg,var(--a),var(--b))}
.cn-cartel::after{content:"";position:absolute;inset:6%;border:2px solid rgba(255,255,255,.35);border-radius:10px;pointer-events:none}
.cn-cartel .cn-emo{font-size:2.1em;line-height:1;filter:drop-shadow(0 4px 6px rgba(0,0,0,.3))}.cn-cartel b{font:700 .78em/1.1 Fredoka,system-ui;text-shadow:0 2px 6px rgba(0,0,0,.35);overflow-wrap:anywhere}.cn-cartel small{font-size:.5em;opacity:.85}
.cn-cartel .cn-foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;animation:cn-aparece .35s ease}
.cn-cartel.cn-confoto{justify-content:flex-end;padding:0}.cn-cartel.cn-confoto::after{display:none}
.cn-cartel.cn-confoto .cn-emo{display:none}
.cn-cartel.cn-confoto b,.cn-cartel.cn-confoto small{position:relative;z-index:1;width:100%;padding:0 8%}
.cn-cartel.cn-confoto b{padding-top:8px;background:rgba(10,6,20,.88);font-size:.5em;box-shadow:0 -14px 18px rgba(10,6,20,.55)}
.cn-cartel.cn-confoto small{background:rgba(10,6,20,.88);font-size:.4em;padding-bottom:7%;padding-top:2px}
.cn-pant-in .cn-cartel.cn-confoto b,.cn-pant-in .cn-cartel.cn-confoto small{display:none}
.cn-pant-in .cn-cartel.cn-confoto .cn-foto{object-fit:contain;filter:drop-shadow(0 0 12px rgba(0,0,0,.5))}
.cn-mini{width:38px;height:56px;object-fit:cover;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,.2);flex:none}
.cn-aviso{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:10px;padding:10px 14px;border:0;border-radius:18px;background:#2a1840;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35);font-size:1.4rem;text-align:left;max-width:92vw;animation:cn-aparece .3s ease}
.cn-aviso span{display:flex;flex-direction:column;font-size:.9rem}.cn-aviso small{opacity:.75;font-size:.75rem}.cn-aviso i{font-style:normal;font-size:.9rem;opacity:.6;padding:4px}.cn-aviso.fuera{opacity:0;transition:opacity .3s}
@keyframes cn-aparece{from{opacity:0}to{opacity:1}}
.cn-cartel.grande .cn-emo{font-size:2.6em}.cn-cartel.grande b{font-size:.95em}
.cn-cartel.grande.cn-confoto b{font-size:.62em}.cn-cartel.grande.cn-confoto small{font-size:.45em}
.cn-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.cn-quien{display:flex;align-items:center;gap:8px;padding:8px;border-radius:16px;background:var(--vacio,#f6f2f9);border:2px dashed #e6dcef}
.cn-quien.listo{border:2px solid #7ed6a5;background:#f2fff7}.cn-quien-c{width:40px;height:34px;flex:none}.cn-quien-c svg{width:100%;height:100%}.cn-quien b{display:block;font-size:.9rem}.cn-quien small{display:block;font-size:.74rem;color:var(--muted)}
.cn-encender{width:100%;padding:14px;border-radius:18px;font:700 1.05rem Fredoka,system-ui;background:linear-gradient(90deg,#7C5CFF,#F0508C);color:#fff;border:0}.cn-encender:disabled{opacity:.45}.cn-encender.listo{animation:cn-pulso 1.6s ease-in-out infinite}
@keyframes cn-pulso{50%{transform:scale(1.025);box-shadow:0 8px 24px rgba(240,80,140,.45)}}.cn-avisa{width:100%;margin-top:8px}
.cn-sec{margin-bottom:12px}.cn-sec>b{display:block;font-size:.85rem;margin-bottom:6px}.cn-sec small{font-weight:500;color:var(--muted)}
.cn-chips{display:flex;flex-wrap:wrap;gap:6px}.cn-chip{display:inline-flex;align-items:center;gap:5px;padding:7px 11px;border-radius:999px;border:2px solid var(--line,#eee);background:var(--card,#fff);font-size:.82rem;font-weight:700;color:var(--ink,#1E1528)}
.cn-chip.on{background:#1E1528;color:#fff;border-color:#1E1528}.cn-chip.no.on{background:#ff5a6a;border-color:#ff5a6a}.cn-chip span{font-size:1rem}
.cn-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:var(--vacio,#f3eef7);border-radius:14px;padding:4px}.cn-seg button{border:0;background:none;padding:8px 2px;border-radius:10px;font-size:.74rem;font-weight:700;color:var(--ink,#1E1528)}.cn-seg button.on{background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.08)}
.cn-guardar{width:100%;margin-top:4px}
.cn-mt-card{display:flex;align-items:center;gap:10px;background:linear-gradient(110deg,#ffe1ec,#f3efff)}.cn-mt-card>div{flex:1}.cn-mt-card b{display:block;font:700 1.05rem Fredoka,system-ui}.cn-mt-card small{display:block;font-size:.8rem;color:var(--ink2,#4a3d55)}
.cn-ov{position:fixed;inset:0;z-index:8800;background:radial-gradient(120% 90% at 50% 30%,#2a1b4a,#0d0914 70%);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;animation:hc-in .3s ease}
.cn-sala{width:min(440px,100%);padding:18px 18px 30px;display:flex;flex-direction:column;align-items:center;color:#fff;position:relative}
.cn-tit-ov{font:700 1.1rem Fredoka,system-ui;color:#ffd36b;margin:6px 0 4px;letter-spacing:.5px}
.cn-sala .cn-tv{width:min(320px,82vw);margin-top:6px}.cn-sala .cn-cartel{font-size:22px}
.cn-luces{position:absolute;top:0;left:0;right:0;height:14px;display:flex;justify-content:space-between;padding:0 8px}.cn-luces i{width:10px;height:10px;border-radius:50%;background:#ffd36b;animation:cn-bombilla 1s ease-in-out infinite;animation-delay:calc(var(--i)*.12s)}
@keyframes cn-bombilla{50%{opacity:.25}}
.cn-sofa{position:relative;margin-top:24px;width:min(300px,78vw);height:64px;border-radius:26px 26px 14px 14px;background:linear-gradient(180deg,#7C5CFF,#5a3fd6);display:flex;align-items:flex-end;justify-content:space-between;padding:0 18px}
.cn-cab{width:74px;height:64px;margin-top:-40px;align-self:flex-start;transform:translateY(-22px)}.cn-cab svg{width:100%;height:100%}.cn-cab.a{transform:translateY(-22px) scaleX(-1)}
.cn-palomitas{font-size:1.8rem;align-self:center;animation:cn-bota 1.2s ease-in-out infinite}
.cn-pie{margin-top:18px;width:100%;text-align:center;min-height:120px}.cn-girando{font-weight:700;opacity:.8;animation:cn-bombilla 1s ease-in-out infinite}
.cn-lema{display:inline-block;font:700 1.25rem Fredoka,system-ui;color:#1E1528;background:#ffd36b;padding:6px 16px;border-radius:999px;transform:rotate(-2deg);animation:cn-sello .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes cn-sello{from{transform:scale(1.8) rotate(-8deg);opacity:0}}
.cn-res{margin:12px 0}.cn-res b{display:block;font:700 1.5rem/1.15 Fredoka,system-ui}.cn-res p{margin:6px 0;opacity:.9;font-size:.92rem}.cn-res small{opacity:.65;font-size:.74rem}
.cn-donde{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:12px}.cn-donde a{color:#fff;text-decoration:none;font-weight:700;font-size:.8rem;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25)}
.cn-bts{display:flex;flex-direction:column;gap:8px}.cn-bts .ghost{color:#fff;border-color:rgba(255,255,255,.35)}.cn-si{background:linear-gradient(90deg,#ffd36b,#ff9a3c);color:#1E1528;border:0;font:700 1.1rem Fredoka,system-ui;padding:13px;border-radius:16px}
.cn-mt{position:fixed;inset:0;z-index:8700;background:linear-gradient(180deg,#2a1b4a,#120c1c);color:#fff;display:flex;flex-direction:column;align-items:center;padding:12px 16px 20px;touch-action:none}
.cn-mt-top{width:100%;display:flex;align-items:center;justify-content:space-between}.cn-mt-top b{font:700 1.1rem Fredoka,system-ui}.cn-mt-top span{font-weight:700;opacity:.7;min-width:44px;text-align:right}
.cn-mt-pila{position:relative;flex:1;width:min(330px,86vw);max-height:470px;margin:14px 0}
.cn-mt-carta{position:absolute;inset:0;border-radius:24px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.45);transition:transform .25s;font-size:30px;touch-action:none;user-select:none}
.cn-mt-carta.atras{transform:translateY(calc(var(--n)*12px)) scale(calc(1 - var(--n)*.05));opacity:.7}
.cn-sello{position:absolute;top:22px;font:700 1.6rem Fredoka,system-ui;padding:4px 14px;border:4px solid;border-radius:12px;font-style:normal;pointer-events:none}
.cn-sello.si{left:18px;color:#7dffb2;transform:rotate(-14deg);opacity:var(--si,0)}.cn-sello.no{right:18px;color:#ff5a6a;transform:rotate(14deg);opacity:var(--no,0)}
.cn-mt-bts{display:flex;gap:28px}.cn-mt-bts button{width:68px;height:68px;border-radius:50%;border:0;font-size:1.8rem;color:#fff;box-shadow:0 8px 20px rgba(0,0,0,.35)}.cn-no{background:#3a2a5a}.cn-sii{background:linear-gradient(135deg,#ff7aa8,#F0508C)}
.cn-mt-ayuda{font-size:.78rem;opacity:.7;text-align:center;margin:10px 0 0;max-width:320px}
.cn-mt-fin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(255,255,255,.06);border-radius:24px;padding:20px}.cn-mt-fin b{font:700 1.3rem Fredoka,system-ui}
</style>`);
})();
