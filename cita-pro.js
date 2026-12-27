/* =====================================================================
   Vachi · Noche de cita PRO (Achi, 25 dic: "la noche de cita también la
   quiero más avanzada")
   - Detalles secretos de cada una (antojo, presupuesto, "nada de…").
   - 💘 Cita completa con planes REALES de ese día (el planificador con IA
     del horario: evento + comer cerca + ruta) pensada con los dos modos.
   - 🏠 Cita en casa completa: receta del recetario según el antojo, peli
     del catálogo de cine según el modo, juego y cartas para hablar.
   - 🎁 Sorpresa: una la planea en secreto; la otra solo ve pistas
     (qué ponerse, qué llevar, a qué hora) hasta la hora de la cita.
   - 💬 Cartas para la cita (ligeras, profundas, de nosotras).
   - 📸 Recuerdo: ⭐ y "lo mejor fue…" de cada una; Vachi aprende qué
     citas os salen mejor y lo usa al tirar los dados.
   ===================================================================== */
(function(){
const PERS = ["Vale","Achi"];
const yoQ = () => (typeof yo!=="undefined" && (yo==="Vale"||yo==="Achi")) ? yo : null;
const otraQ = q => q==="Vale" ? "Achi" : "Vale";
const MODOSN = { chill:["🛋️","Sofá y mantita"], romantica:["🕯️","Romántica"], aventura:["⚡","Aventura"], comilona:["🍜","Comilona"], creativa:["🎨","Creativa"], aire:["🌿","Aire libre"],
  fiesta:["🪩","Fiesta"], juegos:["🎮","Juegos y risas"], ahorro:["🪙","Sin gastar"], cansada:["😴","Poca batería"], cualquiera:["🎲","Cualquiera"] };
const ANTOJOS = [["igual","🎲","Me da igual"],["asiatico","🍜","Asiático"],["italiano","🍕","Italiano"],["tapas","🫒","Tapas"],["chileno","🇨🇱","Chileno"],["israeli","🇮🇱","Israelí"],["dulce","🍰","Algo dulce"],["sano","🥗","Sano"]];
const NADA = [["caro","💸","Nada caro"],["lejos","🚇","Nada lejos"],["gente","👥","Sin multitudes"],["tarde","🌙","No acabar tarde"],["alcohol","🚫","Sin alcohol"]];
const PRES = [[0,"🆓 Gratis"],[15,"≤15 €"],[30,"≤30 €"],[60,"≤60 €"],[999,"💸 Es especial"]];
const ROPA = { romantica:"Guapas de cena 💄", aventura:"Ropa cómoda y zapatillas 👟", aire:"Una capa extra por si refresca 🧥", fiesta:"Brillos permitidos ✨", chill:"Pijama oficial 🩷",
  cansada:"Pijama y calcetines gordos 🧦", comilona:"Pantalón con elástico 😅", creativa:"Ropa que se pueda manchar 🎨", juegos:"Lo que queráis 😎", ahorro:"Lo de siempre: guapísimas 💕" };
const PEDIDO = { romantica:"romántico e íntimo", aventura:"algo diferente con un poco de adrenalina", comilona:"comer muy rico", creativa:"un taller creativo o arte", aire:"al aire libre",
  fiesta:"música y bailar", juegos:"juegos y risas", ahorro:"gratis o muy barato", chill:"tranquilo", cansada:"muy tranquilo y cerca de casa" };
const CARTAS = {
  ligeras:["¿Qué canción te recuerda a nosotras y por qué?","Si mañana nos tocara un viaje sorpresa, ¿a dónde te gustaría que fuera?","¿Cuál es la comida que más te sabe a casa?","¿Qué es lo más gracioso que te ha pasado esta semana?","Si fuéramos un plato, ¿cuál seríamos?","¿Qué hábito mío te hace gracia aunque no lo digas?","¿Qué plan pequeñito te hace feliz un martes cualquiera?","Si pudieras aprender algo en un mes, ¿qué sería?","¿Cuál ha sido tu mejor compra del año?","Elige: playa en Tel Aviv o empanadas en Concepción. ¿Por qué?"],
  profundas:["¿En qué momento sentiste que esto iba en serio?","¿Qué te gustaría que hiciera más a menudo por ti?","¿Qué sueño tuyo todavía no me has contado entero?","¿Qué te ha enseñado esta relación sobre ti?","¿Cuándo te has sentido más cuidada por mí?","¿Qué miedo tienes que te gustaría que supiera?","¿Cómo te imaginas un domingo nuestro dentro de cinco años?","¿Qué es lo que más admiras de cómo afronto las cosas difíciles?","¿Qué tradición nuestra te gustaría inventar?","¿Qué necesitas de mí cuando tienes un mal día?"],
  nosotras:["Cuenta nuestra primera cita como si fuera una peli.","¿Qué foto nuestra enmarcarías y por qué?","Di tres cosas que te enamoraron al principio y tres que te enamoran ahora.","¿Cuál ha sido nuestro mejor viaje hasta ahora?","¿Qué frase mía te sabes de memoria?","Imita cómo me río. La otra puntúa del 1 al 10.","¿Qué meta nuestra te hace más ilusión?","¿Qué es lo primero que pensaste de mí?","Planead en 2 minutos la cita perfecta del año que viene.","Di algo bonito de la otra que nunca le hayas dicho."] };

const C = () => (typeof citaActual==="function" ? citaActual() : {});
const fechaC = () => S.citaFecha;
const det = q => (C().det||{})[q] || null;
const hr = t => { const m = String(t||"").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] + m[2]/60 : 20; };
const franjaDe = h => h<13 ? "manana" : h<16 ? "comida" : h<20 ? "tarde" : "noche";
const hhmm = h => `${String(Math.floor(h)%24).padStart(2,"0")}:${String(Math.round((h%1)*60)).padStart(2,"0")}`;
function modosHoy(){ const c = C(); return c.res ? [c.res.mV, c.res.mA] : PERS.map(q=>c[q]?.modo).filter(Boolean); }

/* ---------- 1) detalles secretos ---------- */
function detallesHTML(){
  const q = yoQ(); if(!q) return ""; const d = det(q) || {}, o = det(otraQ(q));
  const chips = (arr, sel, fn) => arr.map(([k,e,t])=>`<button class="chip${(Array.isArray(sel)?sel.includes(k):sel===k)?" on":""}" onclick="${fn}('${k}')">${e} ${t}</button>`).join("");
  return `<div class="card cit-det"><h2>🤫 Tus detalles secretos</h2><div class="muted" style="font-size:13px">${otraQ(q)} no los ve: solo los usa Vachi para montar la cita.</div>
    <label>¿Qué te apetece comer?</label><div class="cit-ch">${chips(ANTOJOS, d.antojo||"igual", "CPantojo")}</div>
    <label>¿Cuánto te apetece gastar (por persona)?</label><div class="cit-ch">${PRES.map(([v,t])=>`<button class="chip${d.presu===v?" on":""}" onclick="CPpresu(${v})">${t}</button>`).join("")}</div>
    <label>Esta vez, nada de…</label><div class="cit-ch">${chips(NADA, d.no||[], "CPno")}</div>
    <div class="cit-o">${o ? `✅ ${otraQ(q)} ya ha puesto sus detalles` : `⏳ ${otraQ(q)} aún no ha puesto los suyos`}</div></div>`;
}
function setDet(f){ const q = yoQ(); if(!q) return; const c = C(); c.det = c.det || {}; const d = { ...(c.det[q]||{antojo:"igual",no:[]}) }; f(d); d.en = Date.now(); c.det[q] = d; guardar(); }
window.CPantojo = k => setDet(d=>{ d.antojo = k; });
window.CPpresu = v => setDet(d=>{ d.presu = v; });
window.CPno = k => setDet(d=>{ d.no = (d.no||[]).includes(k) ? d.no.filter(x=>x!==k) : [...(d.no||[]), k]; });
// lo que sale de juntar los dos (sin decir quién puso qué)
function juntos(){
  const ds = PERS.map(det).filter(Boolean);
  const pres = ds.filter(d=>d.presu!=null).map(d=>d.presu); const presu = pres.length ? Math.min(...pres) : (S.presupuesto ?? null);
  const antojos = [...new Set(ds.map(d=>d.antojo).filter(a=>a && a!=="igual"))];
  const no = [...new Set(ds.flatMap(d=>d.no||[]))];
  return { presu, antojos, no };
}

/* ---------- 2) cita completa fuera, con planes reales ---------- */
window.CPfuera = () => {
  if(typeof PPplan!=="function" || !window.H2api){ toast("Abre una vez el Horario para cargar los planes"); return; }
  if(!S.ciudad || typeof S.ciudad!=="object"){ toast("Elegid vuestra ciudad en Horario → Lo que nos gusta"); ir("horario"); return; }
  const c = C(), j = juntos(), ms = modosHoy(), h0 = hr(c.hora), dur = c.dur||3;
  const ped = [`Noche de cita de Vale y Achi${ms.length?` (${ms.map(m=>PEDIDO[m]).filter(Boolean).join(" + ")})`:""}`,
    `empieza a las ${hhmm(h0)} y dura unas ${dur>=10?"todo el día":dur+" h"}`,
    j.antojos.length ? `para comer: ${j.antojos.map(a=>ANTOJOS.find(x=>x[0]===a)[2].toLowerCase()).join(" o ")}` : "",
    j.presu!=null ? (j.presu>=999 ? "es una ocasión especial" : j.presu===0 ? "todo gratis" : `máximo ${j.presu} € por persona`) : "",
    j.no.length ? j.no.map(n=>NADA.find(x=>x[0]===n)[2].toLowerCase()).join(", ") : ""].filter(Boolean).join("; ");
  const prevP = S.presupuesto; if(j.presu!=null && j.presu<999) S.presupuesto = j.presu;
  PPplan(fechaC(), franjaDe(h0), ped).finally(()=>{ if(j.presu!=null && j.presu<999) S.presupuesto = prevP; });
};

/* ---------- 3) cita en casa completa ---------- */
const PALABRAS = { asiatico:/ramen|sushi|curry|wok|pad|teriyaki|gyoza|thai|udon|poke|bao|arroz frito|fideos/i, italiano:/pasta|pizza|risotto|lasa|ñoqui|carbonara|pesto|bolo/i,
  tapas:/tortilla|patatas|croqueta|gamba|pimiento|tosta|pan con/i, sano:/ensalada|bowl|verdura|crema|salm/i };
function recetaPara(antojo, max){
  const rs = (typeof todasLasRecetas==="function" ? todasLasRecetas() : []).filter(r=>!r.t || r.t<=max);
  let p = antojo==="chileno" ? rs.filter(r=>r.c==="chile") : antojo==="israeli" ? rs.filter(r=>r.c==="israel") : antojo==="dulce" ? rs.filter(r=>r.c==="dulce") : antojo==="tapas" ? (rs.filter(r=>PALABRAS.tapas.test(r.n)).length ? rs.filter(r=>PALABRAS.tapas.test(r.n)) : rs.filter(r=>r.c==="espana")) : antojo==="sano" ? rs.filter(r=>r.v || PALABRAS.sano.test(r.n)) : PALABRAS[antojo] ? rs.filter(r=>PALABRAS[antojo].test(r.n)) : rs.filter(r=>r.c!=="desayuno" && r.c!=="dulce");
  if(!p.length) p = rs.filter(r=>r.c!=="desayuno"); const fav = S.recetasFav||[]; p.sort((a,b)=>(fav.includes(b.n)-fav.includes(a.n)) || Math.random()-.5);
  return p[0] || null;
}
const TAGS = { romantica:["romance"], juegos:["risa"], fiesta:["risa","musica"], chill:["comfort"], cansada:["comfort","ligero"], aventura:["accion","viaje"], creativa:["magia","anim"], comilona:["comida","comfort"], aire:["viaje"], ahorro:["comfort"] };
function peliPara(ms, minutos){
  const cat = (window.CN_CAT||[]).filter(c=>c.tipo==="p" && c.dur<=minutos && !c.tags.has("miedo"));
  const vistas = new Set(((S.cine||{}).vistas||[]).map(v=>v.id)); const want = ms.flatMap(m=>TAGS[m]||[]);
  const sc = c => want.reduce((s,t)=>s+(c.tags.has(t)?1:0),0) - (vistas.has(c.k)?3:0) + Math.random()*.8;
  return cat.sort((a,b)=>sc(b)-sc(a))[0] || null;
}
const JUEGOS = [["🃏","En sintonía","sin hablar, de menor a mayor"],["🤔","¿Cuánto me conoces?","preguntas secretas"],["🎨","Dibuja y adivina","con el móvil"],["💋","Ruleta de besos","para acabar"],["😈","Verdad o reto","por turnos"]];
window.CPcasa = () => {
  const c = C(), j = juntos(), ms = modosHoy(), h0 = hr(c.hora), dur = Math.min(c.dur||3, 6), cansada = ms.includes("cansada");
  const rec = recetaPara(j.antojos[0] || (ms.includes("comilona") ? "italiano" : "igual"), cansada ? 30 : 75);
  const tCoc = rec ? Math.max(20, Math.min(75, rec.t||40)) : 0;
  const quedan = dur*60 - tCoc - 45 - 20;
  const peli = quedan>=85 ? peliPara(ms, Math.min(150, quedan)) : null;
  const juego = JUEGOS[(new Date(fechaC()).getDate() + ms.length) % JUEGOS.length];
  const tipo = ms.includes("romantica") ? "profundas" : ms.includes("juegos")||ms.includes("fiesta") ? "ligeras" : "nosotras";
  const carta = CARTAS[tipo][Math.floor(Math.random()*CARTAS[tipo].length)];
  const cancion = (S.canciones||[])[Math.floor(Math.random()*Math.max(1,(S.canciones||[]).length))];
  let t = h0; const pasos = [];
  if(cancion) pasos.push([t, "🎶", "Empieza con vuestra canción", `${cancion.titulo||cancion.t||"una de vuestra playlist"}${cancion.artista?" · "+cancion.artista:""}`]);
  if(rec){ pasos.push([t, rec.e||"🍳", `Cocinar juntas: ${rec.n}`, `${rec.t?rec.t+" min · ":""}del recetario`, "ir('recetas')"]); t += tCoc/60; }
  pasos.push([t, "🕯️", "Cenar con velas y una carta", `«${carta}»`]); t += .75;
  if(peli){ pasos.push([t, peli.emo||"🎬", `Peli: ${peli.tit}`, `${peli.anio} · ${peli.dur} min`, "ir('cine')"]); t += peli.dur/60; }
  else { pasos.push([t, juego[0], `Jugar a ${juego[1]}`, juego[2], "ir('juegos')"]); t += .5; }
  pasos.push([t, ms.includes("romantica")||ms.includes("chill") ? "💆" : "💋", ms.includes("romantica")||ms.includes("chill") ? "Masaje por turnos" : "Ruleta de besos para cerrar", "sin móviles"]);
  const ropa = ROPA[ms.find(m=>ROPA[m])] || ROPA.chill;
  abrir(`<div class="cit-casa"><small>🏠 Cita en casa · ${esc(new Date(fechaC()+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric"}))}</small><h3>${ms.map(m=>(MODOSN[m]||["💘"])[0]).join("")} Vuestra noche en casa</h3>
    <div class="cit-ropa">👗 Dress code: <b>${esc(ropa)}</b>${j.presu===0?" · 🆓 sin gastar":""}</div>
    <div class="cit-tl">${pasos.map(([h,e,t1,t2,acc])=>`<div class="cit-st"><span class="cit-h">${hhmm(h)}</span><span class="cit-e">${e}</span><div><b>${esc(t1)}</b><small>${esc(t2||"")}</small>${acc?`<a href="#" onclick="cerrar();${acc};return false">Abrir →</a>`:""}</div></div>`).join("")}</div>
    ${rec && rec.i?.length ? `<div class="cit-compra">🛒 Os falta: ${faltan(rec).map(esc).join(", ")||"¡nada! lo tenéis todo"}${faltan(rec).length?` <a href="#" onclick="CPcomprar();return false">Añadir a la compra</a>`:""}</div>`:""}
    <div class="row" style="gap:8px;margin-top:12px"><button class="grow" onclick="CPguardarCasa()">💾 Este es el plan</button><button class="sec" onclick="CPcasa()">🔄 Otra</button></div><button class="ghost" style="width:100%" onclick="cerrar()">Cerrar</button></div>`);
  window._cpCasa = { pasos: pasos.map(p=>[hhmm(p[0]),p[1],p[2]]), rec };
};
function faltan(rec){ const hay = (S.nevera||[]).map(n=>String(n.nombre||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""));
  return (rec.i||[]).filter(x=>!x.split("|").some(a=>hay.some(h=>h.includes(a.trim().replace(/(es|s)$/,""))))).map(x=>x.split("|")[0]).slice(0,8); }
window.CPcomprar = () => { const r = window._cpCasa?.rec; if(!r) return; faltan(r).forEach(n=>{ if(!S.compras.some(c=>!c.hecho && c.nombre.toLowerCase()===n.toLowerCase())) S.compras.push({ id:uid(), nombre:n[0].toUpperCase()+n.slice(1), hecho:false, por:yoQ()||"" }); }); guardar(); toast("🛒 Añadido a la lista de la compra"); };
window.CPguardarCasa = () => { const c = C(), p = window._cpCasa; if(!p) return; c.plan = { tipo:"casa", pasos:p.pasos, por:yoQ()||"", en:Date.now() }; guardar(); cerrar(); toast("💘 ¡Plan de cita guardado! Lo veréis las dos"); avisar("🏠 Plan de cita listo", `${yoQ()||"Vachi"} ha montado la noche en casa`); };
function avisar(t, txt){ try{ const q = yoQ(); if(q && typeof avisarA==="function") avisarA(otraQ(q), t, txt, "./?v=cita", "cita"); }catch(e){} }
/* ---------- 4) sorpresa ---------- */
window.CPsorpresa = () => { const q = yoQ(); if(!q) return; const c = C(), s = c.sorpresa && c.sorpresa.por===q ? c.sorpresa : { pistas:{} };
  abrir(`<h3>🎁 Planear la cita en secreto</h3><div class="muted" style="font-size:13px">${otraQ(q)} solo verá las pistas hasta las ${esc(c.hora||"20:00")} del día de la cita.</div>
    <label>¿Qué vais a hacer? (secreto)</label><textarea id="cpS1" rows="3" placeholder="Cena en el sitio de nuestra primera cita y luego…">${esc(s.plan||"")}</textarea>
    <label>Pista: qué ponerse</label><input id="cpS2" value="${esc(s.pistas.ropa||"")}" placeholder="Algo elegante pero con zapatillas">
    <label>Pista: qué llevar</label><input id="cpS3" value="${esc(s.pistas.llevar||"")}" placeholder="Bañador, chaqueta, hambre…">
    <label>Pista misteriosa</label><input id="cpS4" value="${esc(s.pistas.misterio||"")}" placeholder="Tiene que ver con Chile 🇨🇱">
    <div class="row" style="gap:8px;margin-top:12px">${c.sorpresa&&c.sorpresa.por===q?`<button class="ghost" onclick="CPsorpresaQuitar()">Quitar</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="CPsorpresaOk()">🎁 Guardar sorpresa</button></div>`); };
window.CPsorpresaOk = () => { const q = yoQ(), c = C(), v = id => (document.getElementById(id)?.value||"").trim().slice(0,300);
  if(!v("cpS1")){ toast("Escribe qué vais a hacer (ella no lo verá)"); return; }
  c.sorpresa = { por:q, plan:v("cpS1"), pistas:{ ropa:v("cpS2"), llevar:v("cpS3"), misterio:v("cpS4") }, en:Date.now() }; guardar(); cerrar();
  toast("🎁 Sorpresa guardada. Shhh 🤫"); avisar("🎁 Te están preparando una sorpresa", "Mira las pistas de tu próxima cita 👀"); };
window.CPsorpresaQuitar = () => { const c = C(); delete c.sorpresa; guardar(); cerrar(); };
window.CPrevelar = () => { const c = C(); if(c.sorpresa){ c.sorpresa = { ...c.sorpresa, revelada:true, en:Date.now() }; guardar(); try{ confeti(); }catch(e){} } };
function sorpresaHTML(){
  const c = C(), s = c.sorpresa, q = yoQ(); if(!s || !q) return "";
  const hora = new Date(`${fechaC()}T${(c.hora||"20:00").padStart(5,"0")}`), ya = s.revelada || Date.now() >= hora.getTime();
  if(s.por===q) return `<div class="card cit-sor mia"><h2>🎁 Tu sorpresa para ${otraQ(q)}</h2><p>${esc(s.plan)}</p><small>Ella ve: ${[s.pistas.ropa&&"👗 "+s.pistas.ropa, s.pistas.llevar&&"🎒 "+s.pistas.llevar, s.pistas.misterio&&"🔮 "+s.pistas.misterio].filter(Boolean).map(esc).join(" · ")||"sin pistas"}</small>
    <div class="row" style="gap:8px;margin-top:8px"><button class="sec" onclick="CPsorpresa()">Editar</button>${!ya?`<button class="sec" onclick="CPrevelar()">Revelar ya</button>`:""}</div></div>`;
  if(ya) return `<div class="card cit-sor abierta"><h2>🎁 ¡La sorpresa de ${esc(s.por)}!</h2><p class="cit-rev">${esc(s.plan)}</p></div>`;
  const falta = hora.getTime() - Date.now(), dd = Math.floor(falta/864e5), hh = Math.floor(falta%864e5/36e5);
  return `<div class="card cit-sor"><h2>🎁 ${esc(s.por)} te prepara una sorpresa</h2><div class="cit-caja">🎁</div><div class="cit-cuenta">Se abre en ${dd?dd+" d ":""}${hh} h</div>
    <div class="cit-pis">${s.pistas.ropa?`<span>👗 ${esc(s.pistas.ropa)}</span>`:""}${s.pistas.llevar?`<span>🎒 ${esc(s.pistas.llevar)}</span>`:""}${s.pistas.misterio?`<span>🔮 ${esc(s.pistas.misterio)}</span>`:""}</div></div>`;
}

/* ---------- 5) cartas para la cita ---------- */
window.CPcartas = (tipo) => { tipo = tipo || "ligeras"; const arr = CARTAS[tipo], i = Math.floor(Math.random()*arr.length);
  abrir(`<div class="cit-carta-w"><div class="cit-tabs">${[["ligeras","😄 Ligeras"],["profundas","💭 Profundas"],["nosotras","💞 De nosotras"]].map(([k,t])=>`<button class="chip${k===tipo?" on":""}" onclick="CPcartas('${k}')">${t}</button>`).join("")}</div>
    <div class="cit-carta ${tipo}"><small>${tipo==="ligeras"?"Para romper el hielo":tipo==="profundas"?"Para conoceros más":"Sobre vosotras"}</small><b>${esc(arr[i])}</b><span>💘</span></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="grow" onclick="CPcartas('${tipo}')">Otra carta</button><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`); };

/* ---------- 6) recuerdo y aprender ---------- */
window.CPnota = (n) => { const q = yoQ(); if(!q) return; const c = C(); c.recuerdo = c.recuerdo || {}; c.recuerdo[q] = { ...(c.recuerdo[q]||{}), n, en:Date.now() }; guardar(); toast(n>=4 ? "💞 Apuntado: haré más citas así" : "Gracias 💛 la próxima, mejor"); };
window.CPfrase = () => { const q = yoQ(); if(!q) return; const v = (document.getElementById("cpFrase")?.value||"").trim().slice(0,200); if(!v) return; const c = C(); c.recuerdo = c.recuerdo || {}; c.recuerdo[q] = { ...(c.recuerdo[q]||{}), txt:v, en:Date.now() }; guardar(); toast("📸 Guardado en vuestros recuerdos"); };
function recuerdoHTML(){
  const c = C(), q = yoQ(); if(!c.hecha || !q) return ""; const r = (c.recuerdo||{})[q] || {}, o = (c.recuerdo||{})[otraQ(q)];
  return `<div class="card cit-rec"><h2>📸 ¿Qué tal la cita?</h2><div class="cit-est">${[1,2,3,4,5].map(n=>`<button class="${(r.n||0)>=n?"on":""}" onclick="CPnota(${n})">⭐</button>`).join("")}</div>
    <div class="row" style="gap:6px"><input id="cpFrase" value="${esc(r.txt||"")}" placeholder="Lo mejor fue…" style="flex:1"><button onclick="CPfrase()">Guardar</button></div>
    ${o&&o.txt&&r.txt?`<div class="cit-otra">💬 ${esc(otraQ(q))}: «${esc(o.txt)}» ${o.n?"⭐".repeat(o.n):""}</div>`:o?`<div class="muted" style="font-size:12px;margin-top:6px">${esc(otraQ(q))} ya contó lo suyo: lo verás cuando cuentes lo tuyo 😉</div>`:""}</div>`;
}
function stats(){
  const hechas = Object.entries(S.citas||{}).filter(([f,c])=>c.hecha && c.res).sort((a,b)=>a[0].localeCompare(b[0]));
  const porModo = {}; let suma = 0, n = 0;
  hechas.forEach(([f,c])=>{ const ns = Object.values(c.recuerdo||{}).map(r=>r.n).filter(Boolean); if(!ns.length) return; const m = ns.reduce((a,b)=>a+b,0)/ns.length; suma += m; n++;
    [c.res.mV, c.res.mA].forEach(k=>{ porModo[k] = porModo[k] || [0,0]; porModo[k][0] += m; porModo[k][1]++; }); });
  const mejores = Object.entries(porModo).map(([k,[s,c]])=>[k, s/c, c]).filter(x=>x[2]>=1).sort((a,b)=>b[1]-a[1]).slice(0,3);
  // racha: semanas seguidas con cita hecha
  let racha = 0; const sem = new Set(hechas.map(([f])=>{ const d = new Date(f+"T12:00"); d.setDate(d.getDate()-((d.getDay()+6)%7)); return fechaLocal(d); }));
  const d = new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)); if(!sem.has(fechaLocal(d))) d.setDate(d.getDate()-7);
  while(sem.has(fechaLocal(d))){ racha++; d.setDate(d.getDate()-7); }
  const frases = hechas.slice(-6).reverse().flatMap(([f,c])=>Object.entries(c.recuerdo||{}).filter(([,r])=>r.txt).map(([q,r])=>({ q, txt:r.txt, f }))).slice(0,4);
  return { total:hechas.length, media: n ? suma/n : null, mejores, racha, frases };
}
window.CP_mejoresModos = () => stats().mejores.map(x=>x[0]);
function statsHTML(){
  const s = stats(); if(!s.total) return "";
  return `<div class="card cit-stats"><h2>💘 Vuestras citas</h2><div class="cit-nums"><div><b>${s.total}</b><small>citas hechas</small></div><div><b>${s.racha}</b><small>semanas seguidas 🔥</small></div><div><b>${s.media?s.media.toFixed(1):"–"}</b><small>⭐ de media</small></div></div>
    ${s.mejores.length?`<div class="cit-mej">Las que mejor os salen: ${s.mejores.map(([k,m])=>`<span>${(MODOSN[k]||["💘",k])[0]} ${(MODOSN[k]||["",k])[1]} · ${m.toFixed(1)}⭐</span>`).join("")}</div>`:""}
    ${s.frases.length?`<div class="cit-fr">${s.frases.map(f=>`<div>«${esc(f.txt)}» <small>${esc(f.q)} · ${+f.f.slice(8)}/${+f.f.slice(5,7)}</small></div>`).join("")}</div>`:""}</div>`;
}

/* ---------- la tarjeta "Montar la cita" ---------- */
function montarHTML(){
  const c = C(), ms = modosHoy(); if(!yoQ()) return "";
  const j = juntos(), ropa = ROPA[ms.find(m=>ROPA[m])];
  const plan = c.plan && c.plan.tipo==="casa" ? `<div class="cit-plan"><b>💾 Plan guardado (${esc(c.plan.por||"")})</b>${c.plan.pasos.map(([h,e,t])=>`<div><span>${esc(h)}</span> ${e} ${esc(t)}</div>`).join("")}</div>` : "";
  return `<div class="card cit-montar"><h2>✨ Montar la cita completa</h2>
    <div class="muted" style="font-size:13px">${ms.length?`Con ${ms.map(m=>(MODOSN[m]||["💘"])[0]+" "+(MODOSN[m]||["",""])[1]).join(" + ")}`:"Con lo que elijáis"}${j.presu!=null?` · ${j.presu>=999?"ocasión especial":j.presu===0?"sin gastar":"≤"+j.presu+" € p.p."}`:""}${j.antojos.length?` · ${j.antojos.map(a=>ANTOJOS.find(x=>x[0]===a)[1]).join("")}`:""}${ropa?` · 👗 ${esc(ropa)}`:""}</div>
    <div class="cit-ops">
      <button onclick="CPfuera()"><span>🎟️</span><b>Salir</b><small>Planes reales de ese día + cena cerca + ruta</small></button>
      <button onclick="CPcasa()"><span>🏠</span><b>En casa</b><small>Receta, peli, juego y cartas</small></button>
      <button onclick="CPsorpresa()"><span>🎁</span><b>Sorpresa</b><small>La planeas tú en secreto</small></button>
      <button onclick="CPcartas()"><span>💬</span><b>Cartas</b><small>Para hablar de verdad</small></button>
    </div>${plan}</div>`;
}

/* ---------- inyectar en la vista ---------- */
document.addEventListener("DOMContentLoaded", ()=>{ const base = V.cita; if(!base) return;
  V.cita = () => { let h = base(); const c = C();
    const tras = '<div class="card">\n    <h2>Que no se nos olvide</h2>', i = h.indexOf(tras);
    const extra = (c.res ? montarHTML() : detallesHTML() + (yoQ()?`<div class="card cit-pre"><button class="sec" onclick="CPcartas()">💬 Cartas para la cita</button><button class="sec" onclick="CPsorpresa()">🎁 Planear sorpresa</button></div>`:"")) + sorpresaHTML() + recuerdoHTML();
    h = i>0 ? h.slice(0,i) + extra + h.slice(i) : h + extra;
    return h + statsHTML(); }; });
// Los dados aprenden: si una combinación os ha salido muy bien, la idea de ese modo pesa un poco más (sin quitar el azar)
document.addEventListener("DOMContentLoaded", ()=>{ const t = window.tirarDados; if(typeof t!=="function") return;
  window.tirarDados = function(){ const r = t.apply(this, arguments); try{ const c = C(), best = window.CP_mejoresModos ? CP_mejoresModos() : []; if(c.res && best.length && Math.random()<.25 && typeof IDEAS_CITA!=="undefined"){
      const dur = c.dur||3, alt = IDEAS_CITA.map((x,i)=>[x,i]).filter(([x])=>x.h<=dur && x.m.includes(best[0]) && (x.m.includes(c.res.mV)||x.m.includes(c.res.mA)));
      if(alt.length){ c.res.idea = alt[Math.floor(Math.random()*alt.length)][1]; c.res.aprende = true; guardar(); } } }catch(e){} return r; }; });

const st = document.createElement("style"); st.textContent = `
.cit-det label{display:block;font-weight:700;font-size:13px;margin:10px 0 4px}.cit-ch{display:flex;flex-wrap:wrap;gap:5px}.cit-o{font-size:12.5px;margin-top:10px;color:var(--ink2)}
.cit-pre{display:flex;gap:8px;flex-wrap:wrap}.cit-pre button{flex:1}
.cit-montar{background:linear-gradient(150deg,#fff0f5,#f1ecff)}
.cit-ops{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.cit-ops button{background:#fff;color:#1e1528;border:1px solid #eee3f5;border-radius:18px;padding:12px 10px;text-align:left;display:flex;flex-direction:column;gap:2px;box-shadow:0 4px 14px #7c5cff14}
.cit-ops span{font-size:26px}.cit-ops b{font-size:15px}.cit-ops small{font-size:11.5px;color:#7a6f86;font-weight:500;line-height:1.3}
.cit-plan{background:#fff;border-radius:14px;padding:10px;margin-top:10px;font-size:13px}.cit-plan div{padding:2px 0}.cit-plan span{font-weight:800;color:#7c5cff;margin-right:4px}
.cit-casa h3{margin:2px 0 6px}.cit-casa>small{color:#7a6f86}.cit-ropa{background:#fff4d6;border-radius:12px;padding:6px 10px;font-size:13px;margin-bottom:10px}
.cit-tl{display:flex;flex-direction:column;gap:2px}.cit-st{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-left:3px solid #f0508c33;padding-left:8px;margin-left:30px;position:relative}
.cit-h{position:absolute;left:-40px;top:8px;font-size:11px;font-weight:800;color:#7c5cff}.cit-e{font-size:22px}.cit-st b{display:block;font-size:14px}.cit-st small{display:block;color:#7a6f86;font-size:12px}.cit-st a{font-size:12px;font-weight:700;color:#7c5cff}
.cit-compra{font-size:12.5px;background:#f3eef7;border-radius:12px;padding:8px 10px;margin-top:10px}.cit-compra a{color:#7c5cff;font-weight:700}
.cit-sor{background:linear-gradient(150deg,#2a1840,#5b2f7d);color:#fff;text-align:center}.cit-sor h2{color:#fff}.cit-sor small{color:#e6dcf5}
.cit-sor.mia{text-align:left}.cit-caja{font-size:64px;animation:cit-bote 1.6s infinite}@keyframes cit-bote{50%{transform:translateY(-8px) rotate(-6deg)}}
.cit-cuenta{font-weight:800;font-size:18px;margin:4px 0 8px}.cit-pis{display:flex;flex-direction:column;gap:6px}.cit-pis span{background:#ffffff1c;border-radius:12px;padding:6px 10px;font-size:14px}
.cit-rev{font-size:18px;font-weight:700}
.cit-tabs{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
.cit-carta{margin:14px auto 0;max-width:300px;min-height:220px;border-radius:24px;padding:22px 18px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;box-shadow:0 14px 34px #7c5cff44;animation:cit-gira .5s}
.cit-carta.ligeras{background:linear-gradient(150deg,#ffb347,#ff7a8a)}.cit-carta.profundas{background:linear-gradient(150deg,#7c5cff,#3a2160)}.cit-carta.nosotras{background:linear-gradient(150deg,#f0508c,#7c5cff)}
.cit-carta small{opacity:.85;font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:11px}.cit-carta b{font-family:"Instrument Serif",serif;font-size:25px;line-height:1.2;font-weight:400}.cit-carta span{align-self:flex-end;font-size:22px}
@keyframes cit-gira{from{transform:rotateY(80deg) scale(.9);opacity:0}}
.cit-est{display:flex;gap:4px;margin:6px 0 10px}.cit-est button{background:none;box-shadow:none;border:0;font-size:28px;padding:0 2px;filter:grayscale(1) opacity(.4)}.cit-est button.on{filter:none}
.cit-otra{margin-top:8px;background:#f1ecff;border-radius:12px;padding:8px 10px;font-size:13.5px}
.cit-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.cit-nums b{display:block;font:700 26px Fredoka,sans-serif;color:#f0508c}.cit-nums small{font-size:11.5px;color:#7a6f86}
.cit-mej{margin-top:10px;font-size:13px;display:flex;flex-wrap:wrap;gap:5px;align-items:center}.cit-mej span{background:#fff0f5;border-radius:999px;padding:3px 9px;font-weight:700;font-size:12px}
.cit-fr{margin-top:10px;display:flex;flex-direction:column;gap:6px}.cit-fr div{font-family:Caveat,cursive;font-size:20px;line-height:1.2;color:#3a2160}.cit-fr small{font-family:"Plus Jakarta Sans",sans-serif;font-size:11px;color:#9a8fa8}
`; document.head.appendChild(st);
})();
