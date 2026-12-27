/* =====================================================================
   Vachi · Noche de cita (martes) + Nuestro horario
   Se carga después de extras.js y antes del script principal.
   ===================================================================== */
window.V = window.V || {};

/* ---------- Datos nuevos ---------- */
(function(){
  const base = window.EXTRAS_INICIAL;
  window.EXTRAS_INICIAL = () => ({
    ...base(),
    citas: {},            // { "2026-12-22": { Vale:{modo}, Achi:{modo}, hora, dur, res:{mV,mA,idea}, hecha } }
    citaFecha: null,      // fecha de la próxima noche de cita
    ciudad: "",           // para buscar planes
    horario: {Vale:{}, Achi:{}}, // { Vale: { "0":["noche"], ... } }  0 = lunes
    ayudas: []            // {id, de, tipo, texto, fecha, por}
  });
})();

/* ---------- Modos e ideas ---------- */
const MODOS = [
  ["chill","🛋️","Sofá y mantita"], ["romantica","🕯️","Romántica"], ["aventura","⚡","Aventura"],
  ["comilona","🍜","Comilona"], ["creativa","🎨","Creativa"], ["aire","🌿","Aire libre"],
  ["fiesta","🪩","Fiesta"], ["juegos","🎮","Juegos y risas"], ["ahorro","🪙","Sin gastar"],
  ["cansada","😴","Poca batería"]
];
const CUALQUIERA = ["cualquiera","🎲","Voy en cualquier modo"];
const modo = k => MODOS.find(m=>m[0]===k) || CUALQUIERA;

// t: idea · m: modos · h: horas mínimas · f: fuera de casa · q: qué buscar
const IDEAS_CITA = [
  {t:"Fuerte de mantas y maratón de su serie favorita con palomitas", m:["chill","cansada","ahorro"], h:2},
  {t:"Cena con velas en casa: cada una cocina un plato sorpresa", m:["romantica","comilona","creativa"], h:2.5},
  {t:"Picnic al atardecer con lo que haya en la nevera", m:["romantica","aire","ahorro","comilona"], h:2, f:1, q:"mirador para ver el atardecer"},
  {t:"Noche de karaoke, canción dedicada obligatoria", m:["fiesta","juegos"], h:2, f:1, q:"karaoke"},
  {t:"Escape room en equipo", m:["aventura","juegos"], h:1.5, f:1, q:"escape room"},
  {t:"Retratarse la una a la otra en 15 minutos y colgarlo en la nevera", m:["creativa","juegos","ahorro"], h:1},
  {t:"Ruta de tapas: tres bares nuevos, una cosita en cada uno", m:["comilona","fiesta","aventura"], h:3, f:1, q:"bares de tapas"},
  {t:"Masajes por turnos con música suave", m:["romantica","cansada","chill","ahorro"], h:1},
  {t:"Torneo de juegos de mesa (la que pierde friega)", m:["juegos","chill","ahorro"], h:1.5},
  {t:"Paseo nocturno sin rumbo y un helado", m:["aire","romantica","ahorro"], h:1, f:1, q:"heladería abierta"},
  {t:"Clase de bachata o salsa para principiantes", m:["fiesta","aventura","creativa"], h:1.5, f:1, q:"clase de bachata para principiantes"},
  {t:"Cocinar juntas algo chileno: empanadas o sopaipillas", m:["comilona","creativa"], h:2},
  {t:"Cine con palomitas grandes", m:["chill","romantica"], h:2.5, f:1, q:"cartelera de cine"},
  {t:"Música en directo o un concierto pequeñito", m:["fiesta","romantica","aventura"], h:2.5, f:1, q:"conciertos música en directo"},
  {t:"Escapada a un pueblo cercano", m:["aventura","aire","comilona"], h:8, f:1, q:"escapadas de un día cerca de"},
  {t:"Ruta de senderismo con bocadillos", m:["aire","aventura","ahorro"], h:4, f:1, q:"rutas de senderismo fáciles cerca de"},
  {t:"Spa en casa: mascarillas, baño calentito y velas", m:["chill","romantica","cansada"], h:1.5},
  {t:"Noche de las 36 preguntas para enamorarse (otra vez)", m:["romantica","cansada","ahorro"], h:1},
  {t:"Restaurante de un país que nunca han probado", m:["comilona","aventura"], h:2, f:1, q:"restaurante de cocina del mundo"},
  {t:"Taller de cerámica o manualidades", m:["creativa","aventura"], h:2.5, f:1, q:"taller de cerámica en pareja"},
  {t:"Bolera o minigolf con apuesta tonta", m:["juegos","fiesta","aventura"], h:1.5, f:1, q:"bolera minigolf"},
  {t:"Museo o expo: cada una elige su obra favorita y la defiende", m:["creativa","romantica","ahorro"], h:2, f:1, q:"exposiciones y museos gratis"},
  {t:"Desayuno o brunch especial en la cama", m:["romantica","comilona","cansada"], h:1},
  {t:"Pelis elegidas por la ruleta de Vachi", m:["chill","juegos","cansada"], h:2},
  {t:"Playlist juntas y bailar en el salón", m:["fiesta","creativa","ahorro","romantica"], h:1},
  {t:"Bici o patines por la ciudad", m:["aire","aventura"], h:2, f:1, q:"alquiler de bicis"},
  {t:"Mercado gastronómico o mercadillo", m:["comilona","aire"], h:2, f:1, q:"mercado gastronómico"},
  {t:"Mirar las estrellas con manta y chocolate caliente", m:["romantica","aire","ahorro"], h:1.5, f:1, q:"mirador para ver estrellas"},
  {t:"Partido de pádel juntas y luego algo rico", m:["aventura","aire","juegos"], h:2, f:1, q:"pistas de pádel"},
  {t:"Cata a ciegas: quesos, chocolates o vinos", m:["comilona","juegos","romantica"], h:1.5},
  {t:"Monólogos o teatro de comedia", m:["fiesta","juegos"], h:2, f:1, q:"monólogos comedia"},
  {t:"Imprimir fotos y decorar un álbum de recuerdos", m:["creativa","romantica","chill"], h:1.5},
  {t:"Siesta de 20 minutos abrazadas y luego pedir comida", m:["cansada","chill","comilona"], h:1},
  {t:"Puzzle con música y té", m:["chill","cansada","creativa"], h:2},
  {t:"Plan sorpresa: una organiza todo y la otra no sabe nada", m:["aventura","romantica"], h:3, f:1, q:"planes originales en pareja"},
  {t:"Clase de cocina juntas", m:["comilona","creativa","aventura"], h:2.5, f:1, q:"clase de cocina en pareja"},
  {t:"Salir a bailar hasta tarde", m:["fiesta"], h:4, f:1, q:"discotecas"},
  {t:"Librería: cada una elige un libro para la otra", m:["creativa","chill","ahorro"], h:1.5, f:1, q:"librerías bonitas"},
  {t:"Videojuego cooperativo (Overcooked, It Takes Two…)", m:["juegos","chill","cansada"], h:2},
  {t:"Bautizo de buceo o snorkel", m:["aventura","aire"], h:4, f:1, q:"bautizo de buceo"},
  {t:"Asado con amigas", m:["comilona","fiesta","aire"], h:4},
  {t:"Carta de amor a mano y leerla en voz alta", m:["romantica","creativa","ahorro","cansada"], h:.5}
];
const DURACIONES = [[1,"1 hora"],[2,"2 horas"],[3,"3 horas"],[5,"Toda la tarde"],[10,"Todo el día"]];

/* ---------- Fechas ---------- */
function proxMartes(){const d=new Date();while(d.getDay()!==2)d.setDate(d.getDate()+1);return fechaLocal(d)}
function citaActual(){
  if(!S.citas) S.citas={};
  if(!S.citaFecha || S.citaFecha<hoy()) S.citaFecha=proxMartes();
  return S.citas[S.citaFecha] || (S.citas[S.citaFecha]={hora:"20:00",dur:3});
}
const ciudadN = () => (S.ciudad && typeof S.ciudad==="object") ? (S.ciudad.nom||"") : (S.ciudad||"");
const fechaLarga = f => new Date(f+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"});

/* ---------- Vista: Noche de cita ---------- */
V.cita = () => {
  const c=citaActual(), d=diasHasta(S.citaFecha), otraP=yo?otra(yo):"tu pareja";
  const mio=yo&&c[yo], suyo=yo&&c[otraP], ambas=c.Vale&&c.Achi;
  const cuenta = d===0?"¡Es hoy! 💘":d===1?"Mañana":`En ${d} días`;
  let paso;
  if(!yo) paso=`<div class="card"><button onclick="elegirPersona()">¿Quién eres?</button></div>`;
  else if(c.res){ paso=resultadoHTML(c);
    // La misma tirada se ve en los dos móviles: la primera vez que llega, se anima también aquí.
    if(localStorage.getItem("vachi-dado-visto")!==String(c.res.en)){localStorage.setItem("vachi-dado-visto",String(c.res.en));setTimeout(animarDados,60)} }
  else paso=`
    <div class="card">
      <h2>¿En qué modo estás?</h2>
      <div class="modos">${[...MODOS,CUALQUIERA].map(m=>`<button class="modo ${mio&&mio.modo===m[0]?"on":""} ${m[0]==="cualquiera"?"todo":""}" onclick="elegirModo('${m[0]}')"><span>${m[1]}</span>${m[2]}</button>`).join("")}</div>
      <div class="espera">${suyo?`<b>${otraP} ya eligió</b> 🤫 <span class="muted">Se descubre en los dados</span>`:`<span class="puntos"><i></i><i></i><i></i></span> Esperando a ${otraP}…`}</div>
    </div>
    ${ambas?`<button class="tirar" onclick="tirarDados()">🎲 Tirar los dados</button>`:""}`;
  return `
  <div class="card cita-hero">
    <div class="row"><div class="grow"><small>Próxima noche de cita</small><b>${fechaLarga(S.citaFecha)}</b><div class="muted">${esc(c.hora||"")} · ${(DURACIONES.find(x=>x[0]==c.dur)||[0,""])[1]}</div></div><div class="cuenta-cita">${cuenta}</div></div>
    <div class="row wrap" style="margin-top:12px;gap:8px">
      <label class="mini">Día<input type="date" value="${S.citaFecha}" onchange="moverCita(this.value)"></label>
      <label class="mini">Hora<input type="time" value="${esc(c.hora||"20:00")}" onchange="citaActual().hora=this.value;guardar()"></label>
      <label class="mini">Tiempo<select onchange="citaActual().dur=+this.value;guardar()">${DURACIONES.map(([h,t])=>`<option value="${h}" ${c.dur==h?"selected":""}>${t}</option>`).join("")}</select></label>
      <label class="mini">Ciudad<button class="sec" style="padding:8px 12px" onclick="ir('horario')">${esc(ciudadN()||"Elegir")} 📍</button></label>
    </div>
  </div>
  ${paso}
  <div class="card">
    <h2>Que no se nos olvide</h2>
    <div class="muted" style="margin-bottom:10px">Cada martes por la mañana, un recordatorio.</div>
    <div class="row wrap">
      <button class="sec" onclick="calendarioMartes()">📅 Añadir al calendario del móvil</button>
      <button class="sec" onclick="activarAvisos()">🔔 Avisos de Vachi</button>
    </div>
  </div>
  ${historialCitas()}`;
};

function dadoHTML(emo,id){
  const otros=MODOS.map(m=>m[1]).filter(e=>e!==emo).sort(()=>Math.random()-.5);
  return `<div class="dado-escena"><div class="dado" id="${id}">
    <div class="cara f1">${emo}</div><div class="cara f2">${otros[0]}</div><div class="cara f3">${otros[1]}</div>
    <div class="cara f4">${otros[2]}</div><div class="cara f5">${otros[3]}</div><div class="cara f6">${otros[4]}</div></div></div>`;
}
function resultadoHTML(c){
  const r=c.res, idea=IDEAS_CITA[r.idea], mV=modo(r.mV), mA=modo(r.mA);
  const ciudad=ciudadN(), cuando=`${fechaLarga(S.citaFecha)} ${c.hora||""}`;
  const q=idea.q||idea.t;
  const enc=encodeURIComponent;
  const links = [
    ["Google",`https://www.google.com/search?q=${enc(`${q} ${ciudad}`.trim())}`],
    ["Maps",`https://www.google.com/maps/search/?api=1&query=${enc(`${q} ${ciudad}`.trim())}`],
    ["Planes ese día",`https://www.google.com/search?q=${enc(`planes ${ciudad} ${cuando}`.trim())}`],
    ["Eventbrite",`https://www.eventbrite.com/d/${enc((ciudad||"online").toLowerCase().replace(/\s+/g,"-"))}/events/`],
    ["TikTok",`https://www.tiktok.com/search?q=${enc(`${q} ${ciudad}`.trim())}`]
  ];
  return `
  <div class="card resultado-cita">
    <div class="dados">
      <div>${dadoHTML(mV[1],"dadoV")}<small>Vale · ${mV[2]}${r.azarV?" 🎲":""}</small></div>
      <div class="mas-dado">+</div>
      <div>${dadoHTML(mA[1],"dadoA")}<small>Achi · ${mA[2]}${r.azarA?" 🎲":""}</small></div>
    </div>
    <div class="idea-cita" id="ideaCita">
      <small>${idea.f?"Plan fuera":"Plan en casa"} · unas ${idea.h<1?"30 min":idea.h+" h"}</small>
      <div>${esc(idea.t)}</div>
    </div>
    <div class="links-cita">${links.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join("")}</div>
    ${!ciudad?`<div class="muted" style="text-align:center;margin-top:6px">Pon la ciudad arriba para buscar mejor</div>`:""}
    <div class="row" style="margin-top:14px;gap:8px">
      <button class="sec grow" onclick="tirarDados()">🎲 Otra idea</button>
      <button class="sec" onclick="reiniciarModos()">Cambiar modos</button>
    </div>
    ${c.hecha?`<div class="hecha">💘 ¡Cita hecha! +20 para cada una</div>`:`<button style="width:100%;margin-top:8px" onclick="citaHecha()">¡La hicimos! +20 💘</button>`}
  </div>`;
}
function historialCitas(){
  const h=Object.entries(S.citas||{}).filter(([f,c])=>c.hecha&&c.res).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,5);
  if(!h.length) return "";
  return `<div class="card"><h2>Citas anteriores</h2>${h.map(([f,c])=>`<div class="evento"><span class="emo">${modo(c.res.mV)[1]}${modo(c.res.mA)[1]}</span><div class="grow"><b>${esc(IDEAS_CITA[c.res.idea].t)}</b><div class="muted">${fechaLarga(f)}</div></div></div>`).join("")}</div>`;
}

/* ---------- Acciones ---------- */
window.elegirModo=function(m){
  if(!yo){elegirPersona();return}
  const c=citaActual(); c[yo]={modo:m,en:Date.now()};
  if(!c[otra(yo)]) toast(`${modo(m)[1]} Guardado. Ahora a esperar a ${otra(yo)} 💭`);
  else toast("✨ ¡Ya estáis las dos! Tirad los dados");
  guardar();
};
window.moverCita=function(f){
  if(!f||f<hoy())return;
  const c=citaActual(); delete S.citas[S.citaFecha]; S.citaFecha=f; S.citas[f]=c; guardar();
};
window.reiniciarModos=function(){const c=citaActual();delete c.Vale;delete c.Achi;delete c.res;delete c.hecha;guardar()};
window.tirarDados=function(){
  const c=citaActual(); if(!c.Vale||!c.Achi)return;
  const azar=()=>MODOS[Math.floor(Math.random()*MODOS.length)][0];
  const mV=c.Vale.modo==="cualquiera"?azar():c.Vale.modo, mA=c.Achi.modo==="cualquiera"?azar():c.Achi.modo;
  const dur=c.dur||3, cabe=IDEAS_CITA.map((x,i)=>[x,i]).filter(([x])=>x.h<=dur);
  const prev=c.res&&c.res.idea;
  let pool=cabe.filter(([x])=>x.m.includes(mV)&&x.m.includes(mA));
  if(pool.length<2) pool=pool.concat(cabe.filter(([x])=>(x.m.includes(mV)||x.m.includes(mA))&&!pool.some(p=>p[0]===x)));
  if(!pool.length) pool=cabe;
  const llena=pool.filter(([x])=>x.h>=dur*.35); if(llena.length) pool=llena; // que aproveche el tiempo que tienen
  if(pool.length>1) pool=pool.filter(([,i])=>i!==prev);
  c.res={mV,mA,azarV:c.Vale.modo==="cualquiera",azarA:c.Achi.modo==="cualquiera",idea:pool[Math.floor(Math.random()*pool.length)][1],en:Date.now()};
  guardar();
};
function animarDados(){
  const ds=["dadoV","dadoA"].map(id=>document.getElementById(id)).filter(Boolean), idea=$("#ideaCita");
  if(idea) idea.classList.add("oculta");
  ds.forEach((d,i)=>{
    d.style.transition="none";
    d.style.transform=`rotateX(${Math.random()*360}deg) rotateY(${Math.random()*360}deg)`;
    void d.offsetWidth;
    d.style.transition=`transform ${1.5+i*.35}s cubic-bezier(.15,.7,.2,1)`;
    d.style.transform=`rotateX(${-18+1080+i*360}deg) rotateY(${(i?-22:22)+720}deg)`;
  });
  if(navigator.vibrate) navigator.vibrate([20,60,20,60,20]);
  setTimeout(()=>{if(idea){idea.classList.remove("oculta");idea.classList.add("aparece")} confeti()},1950);
}
window.citaHecha=function(){
  const c=citaActual(); if(c.hecha)return; c.hecha=true;
  darPuntos("Vale",20,"Noche de cita 💘","cita"); darPuntos("Achi",20,"Noche de cita 💘","cita");
  toast("💘 ¡Qué bonito! +20 para cada una",3000); guardar();
};

/* ---------- Recordatorios ---------- */
window.calendarioMartes=function(){
  // Archivo .ics publicado junto a la app: en iPhone abre "Añadir al calendario" y en Android lo abre Google Calendar.
  window.open(new URL("noche-de-cita.ics", location.href).href, "_blank");
  toast("📅 Pulsa «Añadir» en tu calendario. Te avisará cada martes a las 9:30",4000);
};
window.activarAvisos=async function(){
  if(!("Notification" in window)){toast("Este móvil no deja avisos web. Usa el calendario 📅",3500);return}
  const p=await Notification.requestPermission();
  if(p!=="granted"){toast("Sin permiso no puedo avisarte 🥺",3000);return}
  try{
    const reg=await navigator.serviceWorker.ready;
    if("periodicSync" in reg){await reg.periodicSync.register("vachi-martes",{minInterval:6*3600*1000});toast("🔔 Listo: te aviso los martes por la mañana",3500)}
    else toast("🔔 Avisos activados al abrir la app. Para el martes, usa también el calendario 📅",4000);
    reg.showNotification("Vachi 💘",{body:"Así se verán los avisos de la noche de cita",icon:"icon-192.png",badge:"icon-192.png"});
  }catch(e){toast("Avisos activados al abrir la app 🔔",3000)}
};

/* =====================================================================
   NUESTRO HORARIO
   ===================================================================== */
const DIAS=["L","M","X","J","V","S","D"], DIAS_L=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];
const FRANJAS=[["manana","🌅","Mañana"],["comida","🍽️","Mediodía"],["tarde","☀️","Tarde"],["noche","🌙","Noche"]];
const AYUDAS=[["cocina","🍳","No me da tiempo a cocinar"],["compra","🛒","¿Me compras algo?"],["tarde","🕐","Hoy llego tarde"],["mimos","🫂","Necesito mimos"],["otra","💬","Otra cosa"]];
const libre=(p,d,f)=>((S.horario[p]||{})[d]||[]).includes(f);
const diaHoy=()=>(new Date().getDay()+6)%7;

V.horario = () => {
  if(!S.horario) S.horario={Vale:{},Achi:{}};
  const juntas=[]; DIAS.forEach((_,d)=>FRANJAS.forEach(f=>{if(libre("Vale",d,f[0])&&libre("Achi",d,f[0]))juntas.push([d,f])}));
  const hoyJ=juntas.filter(([d])=>d===diaHoy());
  const pend=(S.ayudas||[]).filter(a=>!a.por&&a.fecha===hoy());
  const hechas=(S.ayudas||[]).filter(a=>a.por&&a.fecha===hoy());
  return `
  <div class="card">
    <h2>Hoy</h2>
    ${pend.length?pend.map(a=>{const t=AYUDAS.find(x=>x[0]===a.tipo)||AYUDAS[4];return `<div class="ayuda"><span class="emo">${t[1]}</span><div class="grow"><b>${esc(a.de)}: ${esc(t[2])}</b>${a.texto?`<div class="muted">${esc(a.texto)}</div>`:""}</div>${yo&&yo!==a.de?`<button onclick="ayudar('${a.id}')">Yo me encargo 💪</button>`:`<button class="ghost" onclick="quitarAyuda('${a.id}')">Quitar</button>`}</div>`}).join(""):`<div class="muted" style="margin-bottom:10px">Si hoy vas justa, díselo con un toque.</div>`}
    ${hechas.map(a=>`<div class="muted">✅ ${esc(a.por)} se encarga de «${esc((AYUDAS.find(x=>x[0]===a.tipo)||AYUDAS[4])[2])}»</div>`).join("")}
    <div class="chips-ayuda">${AYUDAS.map(t=>`<button class="sec" onclick="pedirAyuda('${t[0]}')">${t[1]} ${t[2]}</button>`).join("")}</div>
  </div>
  <div class="card">
    <h2>Cuándo estamos libres las dos</h2>
    ${hoyJ.length?`<div class="juntas-hoy">💞 Hoy coinciden: <b>${hoyJ.map(([,f])=>f[2].toLowerCase()).join(" y ")}</b></div>`:""}
    <div class="muted" style="margin:4px 0 10px">${juntas.length?juntas.slice(0,6).map(([d,f])=>`${DIAS_L[d]} ${f[2].toLowerCase()}`).join(" · "):"Marcad vuestros huecos libres y aquí salen los que comparten."}</div>
    <div class="leyenda"><span><i class="pv"></i>Vale</span><span><i class="pa"></i>Achi</span><span>💞 las dos</span></div>
    <div class="horario">
      <div></div>${DIAS.map((x,d)=>`<div class="hd ${d===diaHoy()?"hoy":""}">${x}</div>`).join("")}
      ${FRANJAS.map(f=>`<div class="hf">${f[1]}</div>${DIAS.map((_,d)=>{const v=libre("Vale",d,f[0]),a=libre("Achi",d,f[0]);
        return `<button class="celda ${v&&a?"juntas":""}" onclick="marcarLibre(${d},'${f[0]}')" aria-label="${DIAS_L[d]} ${f[2]}">${v&&a?"💞":`<i class="${v?"pv":""}"></i><i class="${a?"pa":""}"></i>`}</button>`}).join("")}`).join("")}
    </div>
    <div class="muted" style="margin-top:8px">${yo?`Toca para marcar cuándo <b>tú (${yo})</b> estás libre.`:"Elige quién eres para marcar tus huecos."}</div>
  </div>`;
};
window.marcarLibre=function(d,f){
  if(!yo){elegirPersona();return}
  const h=S.horario[yo]=S.horario[yo]||{}, l=h[d]=h[d]||[];
  const i=l.indexOf(f); if(i>=0)l.splice(i,1); else l.push(f);
  guardar();
};
window.pedirAyuda=function(tipo){
  if(!yo){elegirPersona();return}
  const t=AYUDAS.find(x=>x[0]===tipo);
  abrir(`<h3>${t[1]} ${t[2]}</h3>
    <label>Detalle (opcional)<input id="ayTxt" placeholder="${tipo==="compra"?"Pan y leche, porfa":"Lo que quieras decir"}"></label>
    <div class="row" style="margin-top:14px"><button class="sec grow" onclick="cerrar()">Cancelar</button><button class="grow" onclick="enviarAyuda('${tipo}')">Avisar a ${otra(yo)}</button></div>`);
};
window.enviarAyuda=function(tipo){
  S.ayudas=(S.ayudas||[]).filter(a=>a.fecha>=sumarDias(-7));
  S.ayudas.unshift({id:uid(),de:yo,tipo,texto:$("#ayTxt").value.trim(),fecha:hoy(),por:null});
  if(tipo==="compra"&&$("#ayTxt").value.trim()) S.compras.push({id:uid(),nombre:$("#ayTxt").value.trim(),hecho:false,por:yo});
  cerrar(); toast(`💌 ${otra(yo)} lo verá al abrir Vachi`); guardar();
};
window.ayudar=function(id){
  const a=S.ayudas.find(x=>x.id===id); a.por=yo;
  darPuntos(yo,10,"Echó una mano 💪","tarea"); toast("💪 ¡Eres lo más! +10"); guardar();
};
window.quitarAyuda=function(id){S.ayudas=S.ayudas.filter(x=>x.id!==id);guardar()};

/* ---------- Avisos suaves en Inicio ---------- */
(function(){
  const base=window.avisosSuaves;
  window.avisosSuaves=function(){
    const a=base();
    if(yo){
      const c=citaActual(), d=diasHasta(S.citaFecha);
      if(d===0&&!c[yo]) a.unshift(["💘","¡Hoy es noche de cita! ¿En qué modo estás?","ir('cita')"]);
      else if(d===0&&c.Vale&&c.Achi&&!c.res) a.unshift(["🎲","Ya eligieron las dos. ¡A tirar los dados!","ir('cita')"]);
      else if(d===1&&!c[yo]) a.unshift(["💘","Mañana es noche de cita. ¿Ya sabes tu modo?","ir('cita')"]);
      (S.ayudas||[]).filter(x=>!x.por&&x.fecha===hoy()&&x.de!==yo).forEach(x=>{
        const t=AYUDAS.find(y=>y[0]===x.tipo)||AYUDAS[4];
        a.unshift([t[1],`${x.de}: ${t[2]}${x.texto?" · "+x.texto:""}`,"ir('horario')"]);
      });
    }
    return a;
  };
})();

/* ---------- Tarjetas en "Más" ---------- */
(function(){
  const base=V.mas;
  V.mas=()=>{
    const c=citaActual(), d=diasHasta(S.citaFecha);
    const t1=`<button class="tile tile-cita" onclick="ir('cita')"><span>💘</span><b>Noche de cita</b><small>${d===0?"¡Es hoy!":c.res?"Plan listo ✨":c.Vale&&c.Achi?"¡A tirar los dados!":"Martes · elige tu modo"}</small></button>`;
    const libresHoy=FRANJAS.filter(f=>libre("Vale",diaHoy(),f[0])&&libre("Achi",diaHoy(),f[0])).length;
    const t2=`<button class="tile" onclick="ir('horario')"><span>🗓️</span><b>Nuestro horario</b><small>${libresHoy?`Hoy coinciden ${libresHoy} franja${libresHoy>1?"s":""} 💞`:"Huecos libres y ayuda"}</small></button>`;
    return base().replace('<div class="grid2">','<div class="grid2">'+t1+t2);
  };
})();

/* ---------- Abrir desde la notificación (?v=cita) ---------- */
(function(){const v=new URLSearchParams(location.search).get("v");if(v)window.VACHI_VISTA_INICIAL=v})();

/* ---------- Estilos ---------- */
(function(){const st=document.createElement("style");st.textContent=`
.cita-hero{background:linear-gradient(135deg,#ff7a8a,#f0508c 55%,#7c5cff);color:#fff;border:0}
.cita-hero small{display:block;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.85}
.cita-hero b{font-family:Fredoka,system-ui;font-size:1.35rem;font-weight:600}.cita-hero b::first-letter{text-transform:uppercase}
.cita-hero .muted{color:#ffffffcc}
.cuenta-cita{background:#ffffff26;border-radius:14px;padding:8px 12px;font-weight:700;font-size:.85rem;white-space:nowrap}
.mini{display:flex;flex-direction:column;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#ffffffd9;flex:1 1 40%;margin:0}
.mini input,.mini select{margin-top:4px;background:#ffffff26;border:1px solid #ffffff40;color:#fff;border-radius:10px;padding:8px;font:600 .9rem 'Plus Jakarta Sans',system-ui;width:100%;box-sizing:border-box}
.mini input::placeholder{color:#ffffffaa}.cita-hero .mini input{background:#ffffff26!important;border-color:#ffffff40;color-scheme:dark}.mini select option{color:#22172b}
.modos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.modo{background:#faf8fc;color:var(--ink);border:1.5px solid #f1ecf5;box-shadow:none;display:flex;align-items:center;gap:8px;padding:10px 12px;font-size:.88rem;text-align:left;border-radius:14px}
.modo span{font-size:1.4rem}
.modo.on{border-color:#f0508c;background:#fff0f5;box-shadow:0 6px 16px #f0508c26}
.modo.todo{grid-column:1/-1;justify-content:center;background:linear-gradient(135deg,#fff0f5,#f1edff)}
.modo.todo.on{border-color:#7c5cff}
.espera{margin-top:14px;text-align:center;font-size:.9rem}
.espera .puntos i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#f0508c;margin:0 2px;animation:bote 1.2s infinite}
.espera .puntos i:nth-child(2){animation-delay:.2s}.espera .puntos i:nth-child(3){animation-delay:.4s}
@keyframes bote{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-5px);opacity:1}}
.tirar{width:100%;padding:18px;font-size:1.1rem;border-radius:18px;margin-bottom:14px;background:linear-gradient(135deg,#ff7a8a,#f0508c 55%,#7c5cff);animation:latido 1.6s infinite}
@keyframes latido{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
.dados{display:flex;justify-content:center;align-items:center;gap:18px;padding:16px 0 6px}
.dados>div{text-align:center}.dados small{display:block;margin-top:14px;font-size:.72rem;font-weight:700;color:var(--muted)}
.mas-dado{font:600 1.6rem Fredoka,system-ui;color:#d9cfe2}
.dado-escena{width:84px;height:84px;perspective:500px;margin:0 auto}
.dado{width:84px;height:84px;position:relative;transform-style:preserve-3d;transform:rotateX(-18deg) rotateY(22deg)}
.dado .cara{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.4rem;border-radius:18px;
  background:linear-gradient(145deg,#fff,#f6f0fa);border:1px solid #eadff2;box-shadow:inset 0 0 0 4px #fff,inset 0 -6px 12px #e9dcf3;backface-visibility:hidden}
.dado .f1{transform:translateZ(42px)}.dado .f2{transform:rotateY(180deg) translateZ(42px)}
.dado .f3{transform:rotateY(90deg) translateZ(42px)}.dado .f4{transform:rotateY(-90deg) translateZ(42px)}
.dado .f5{transform:rotateX(90deg) translateZ(42px)}.dado .f6{transform:rotateX(-90deg) translateZ(42px)}
.idea-cita{margin:16px 0 4px;padding:18px;border-radius:18px;background:linear-gradient(135deg,#1e1528,#3a2350);color:#fff;text-align:center}
.idea-cita small{display:block;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-bottom:6px}
.idea-cita div{font:600 1.2rem/1.3 Fredoka,system-ui}
.idea-cita.oculta{opacity:0;transform:scale(.9)}
.idea-cita.aparece{animation:aparece .6s cubic-bezier(.2,.9,.3,1.3)}
@keyframes aparece{from{opacity:0;transform:scale(.85) translateY(10px)}}
.links-cita{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:12px}
.links-cita a{font-size:.78rem;font-weight:700;color:#7c5cff;background:#f1edff;border-radius:999px;padding:7px 12px;text-decoration:none}
.hecha{margin-top:10px;text-align:center;font-weight:700;color:#f0508c}
.tile-cita{background:linear-gradient(135deg,#fff0f5,#f1edff)}
.ayuda{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:#fff6f0;margin-bottom:8px}
.ayuda .emo{font-size:1.6rem}.ayuda button{padding:8px 12px;font-size:.8rem}
.chips-ayuda{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chips-ayuda button{padding:8px 12px;font-size:.8rem;border-radius:999px}
.juntas-hoy{background:#fff0f5;border-radius:12px;padding:10px 12px;font-size:.9rem;margin-bottom:6px}
.leyenda{display:flex;gap:14px;font-size:.75rem;color:var(--muted);font-weight:600;margin-bottom:8px}
.leyenda i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
.horario{display:grid;grid-template-columns:30px repeat(7,1fr);gap:4px}
.horario .hd{text-align:center;font-size:.75rem;font-weight:700;color:var(--muted);padding:2px 0}
.horario .hd.hoy{color:#fff;background:#f0508c;border-radius:8px}
.horario .hf{display:flex;align-items:center;justify-content:center;font-size:1rem}
.celda{aspect-ratio:1;padding:0;border-radius:10px;background:#f6f2f9;border:1px solid #efe8f4;box-shadow:none;display:flex;align-items:center;justify-content:center;gap:3px}
.celda i{width:9px;height:9px;border-radius:50%;background:#e6dced}
.celda.juntas{background:linear-gradient(135deg,#ffe3ec,#ebe4ff);border-color:#f7c6d8;font-size:1rem}
i.pv{background:#7c5cff!important}i.pa{background:#ff7a8a!important}
`;document.head.appendChild(st)})();
