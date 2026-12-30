/* =========================================================
   Vachi · Extras
   Juegos de pareja, ¿Qué cenamos?, gastos, calendario, ánimo,
   retos semanales, comida salvada, notas de voz, recuerdos,
   avisos suaves y resumen del domingo.
   Se carga antes del script principal; usa sus funciones al ejecutarse.
   ========================================================= */

window.V = window.V || {};
/* ---------- Datos nuevos (se añaden al estado inicial) ---------- */
window.EXTRAS_INICIAL = () => ({
  rondas: [],          // juegos de pareja
  gastos: [],          // {id, desc, monto, pago, fecha, saldado}
  eventos: [],         // {id, titulo, fecha, emoji}
  animo: {},           // { "2026-12-16": { Vale:{v,nota}, Achi:{v,nota} } }
  medallas: [],        // {semana, reto, fecha}
  salvada: 0,          // productos usados antes de caducar
  voces: [],           // notas de voz {id, de, audio(dataURL), fecha, seg}
  recuerdos: [],       // {id, titulo, texto, foto, de, fecha, meta}
  deseos: [],          // {id, titulo, de, tipo, link, precio, reservadoPor, cumplido}
  ultimaRevision: null // última vez que se abrió la nevera
});

/* ---------- Utilidades ---------- */
const MONEDA = n => (Math.round(n*100)/100).toLocaleString("es", {minimumFractionDigits: 0, maximumFractionDigits: 2});
function lunesDe(fecha){const d=new Date((fecha||hoy()).slice(0,10)+"T12:00");const dia=(d.getDay()+6)%7;d.setDate(d.getDate()-dia);return fechaLocal(d)}
function estaSemana(iso){return lunesDe(iso.length>10?fechaLocal(new Date(iso)):iso)===lunesDe()}
const otra = p => p==="Vale" ? "Achi" : "Vale";
const ganadoTotal = () => (S.puntos.Vale||0)+(S.puntos.Achi||0);
function contarSemana(tipo, quien){return S.historial.filter(h=>h.tipo===tipo&&estaSemana(h.fecha)&&(!quien||h.quien===quien)).length}

/* ============ JUEGOS DE PAREJA ============ */
const PREG_CONOCES = [
 "¿Cuál es mi comida favorita?","¿Qué es lo que más me estresa?","¿Cuál es mi canción del momento?","¿A qué país me iría mañana mismo?",
 "¿Qué haría con un día libre sin nada que hacer?","¿Cuál es mi mayor miedo?","¿Qué snack elegiría en el súper?","¿Cuál fue mi peor trabajo?",
 "¿Qué superpoder elegiría?","¿Qué serie volvería a ver desde cero?","¿Qué me hace reír sin falta?","¿Cuál es mi recuerdo favorito de nosotras?",
 "¿Qué es lo primero que pienso al despertar?","¿Qué me pido siempre en un restaurante?","¿Qué olor me encanta?","¿Qué tarea de la casa odio más?",
 "¿Qué haría si ganara la lotería?","¿Cuál es mi emoji más usado?","¿Qué me pone de buen humor un lunes?","¿Cuál es mi postre favorito?",
 "¿Qué animal sería y por qué?","¿Qué palabra digo demasiado?","¿Cuál es mi lugar favorito de la casa?","¿Qué regalo me haría llorar de felicidad?",
 "¿Qué me da vergüenza ajena?","¿Qué es lo que más extraño de mi infancia?","¿Cuál fue mi primera impresión de ti?","¿Qué plan de cita elegiría hoy?"];
const PREG_PROBABLE = [
 "¿Quién es más probable que olvide las llaves?","¿Quién se come el último trozo sin preguntar?","¿Quién llora con una peli de Disney?",
 "¿Quién deja la ropa en la silla?","¿Quién se duerme primero viendo una serie?","¿Quién compra algo que no estaba en la lista?",
 "¿Quién canta en la ducha?","¿Quién pierde el móvil estando en la mano?","¿Quién se ríe en el momento menos indicado?",
 "¿Quién pide perdón primero?","¿Quién sobrevive más en un apocalipsis zombie?","¿Quién adopta 5 gatos?","¿Quién se pierde con GPS?",
 "¿Quién deja algo caducar en la nevera?","¿Quién planea la próxima cita?","¿Quién dice 'voy a pensar en ello' y nunca lo piensa?"];
const CARTAS = [
 ["verdad","¿Qué es lo que más te gusta de cómo te miro?"],["verdad","¿Cuándo supiste que te gustaba de verdad?"],
 ["verdad","¿Qué hábito mío te parece adorable aunque no lo diga?"],["verdad","¿Qué cita nuestra repetirías mañana?"],
 ["verdad","¿Qué es algo que nunca me has contado?"],["verdad","¿Qué canción te recuerda a mí?"],
 ["reto","Dame un masaje de 2 minutos 💆"],["reto","Imita cómo hablo cuando tengo hambre 😂"],["reto","Bailamos una canción entera ahora mismo 💃"],
 ["reto","Escríbeme una notita de amor en la app ahora 💌"],["reto","Haz 10 sentadillas mientras me dices un piropo"],
 ["reto","Cuéntame un chiste malo con acento chileno 🇨🇱"],["reto","Prepárame algo de beber sin preguntar qué quiero"],["reto","Dime 3 cosas que te encantan de mí, sin pensar"]];

V.juegos = () => {
  const activas = S.rondas.filter(r=>r.estado!=="cerrada");
  const cerradas = S.rondas.filter(r=>r.estado==="cerrada").slice(0,6);
  return `
  <div class="card hero"><div style="font-size:2.4rem">🎲</div><div class="muted">Responded por separado y descubrid cuánto os conocéis.</div></div>
  <div class="grid2">
    <button class="tile" onclick="nuevaRonda('conoces')"><span>🧠</span><b>¿Cuánto me conoces?</b><small>Respondes sobre ti y ella adivina</small></button>
    <button class="tile" onclick="nuevaRonda('probable')"><span>🤔</span><b>¿Quién es más probable?</b><small>Votan sin ver y comparan</small></button>
    <button class="tile" onclick="cartaVerdadReto()"><span>🃏</span><b>Verdad o reto</b><small>Una carta al azar</small></button>
    <button class="tile" onclick="ruletaCena()"><span>🍽️</span><b>¿Qué cenamos?</b><small>Con lo que hay en la nevera</small></button>
  </div>
  ${activas.length?`<div class="card"><h2>Rondas en juego</h2>${activas.map(rondaHTML).join("")}</div>`:""}
  ${cerradas.length?`<div class="card"><h2>Últimas rondas</h2>${cerradas.map(rondaHTML).join("")}</div>`:""}`;
};

function rondaHTML(r){
  const P=`<div class="pregunta">${esc(r.pregunta)}</div>`;
  if(r.tipo==="conoces"){
    if(r.estado==="respondiendo"){
      return r.sobre===yo
        ? `<div class="ronda">${P}<div class="muted">Responde sobre ti (${esc(otra(r.sobre))} no lo verá hasta adivinar)</div>
           <div class="row"><input id="resp-${r.id}" placeholder="Tu respuesta secreta 🤫"><button onclick="responderRonda('${r.id}')">Listo</button></div></div>`
        : `<div class="ronda">${P}<div class="muted">⏳ Esperando a que ${esc(r.sobre)} responda…</div></div>`;
    }
    if(r.estado==="adivinando"){
      return r.sobre!==yo
        ? `<div class="ronda">${P}<div class="muted">${esc(r.sobre)} ya respondió. ¿Qué dijo?</div>
           <div class="row"><input id="resp-${r.id}" placeholder="Tu apuesta"><button onclick="adivinarRonda('${r.id}')">Adivinar</button></div></div>`
        : `<div class="ronda">${P}<div class="muted">⏳ ${esc(otra(r.sobre))} está pensando…</div></div>`;
    }
    if(r.estado==="juzgando"){
      return `<div class="ronda">${P}<div class="duo"><div><small>${esc(r.sobre)} dijo</small><b>${esc(r.respuesta)}</b></div><div><small>${esc(otra(r.sobre))} adivinó</small><b>${esc(r.adivinanza)}</b></div></div>
        ${r.sobre===yo?`<div class="row"><button class="grow" onclick="juzgarRonda('${r.id}',true)">¡Correcto! 🎉</button><button class="sec grow" onclick="juzgarRonda('${r.id}',false)">Nop 😅</button></div>`:`<div class="muted">⏳ ${esc(r.sobre)} decide si acertaste…</div>`}</div>`;
    }
    return `<div class="ronda cerrada">${P}<div class="duo"><div><small>${esc(r.sobre)}</small><b>${esc(r.respuesta)}</b></div><div><small>${esc(otra(r.sobre))}</small><b>${esc(r.adivinanza)}</b></div></div><div class="res">${r.correcto?"✅ ¡Acierto!":"❌ Esta vez no"}</div></div>`;
  }
  // ¿Quién es más probable?
  const votos=r.votos||{};
  if(r.estado!=="cerrada"){
    return votos[yo]
      ? `<div class="ronda">${P}<div class="muted">Votaste. ⏳ Esperando el voto de ${esc(otra(yo))}…</div></div>`
      : `<div class="ronda">${P}<div class="row">${PERSONAS.map(p=>`<button class="grow sec" onclick="votarRonda('${r.id}','${p}')">${p}</button>`).join("")}</div></div>`;
  }
  const iguales=votos.Vale===votos.Achi;
  return `<div class="ronda cerrada">${P}<div class="duo"><div><small>Vale votó</small><b>${esc(votos.Vale)}</b></div><div><small>Achi votó</small><b>${esc(votos.Achi)}</b></div></div><div class="res">${iguales?"💞 ¡Pensaron lo mismo!":"🙈 No coincidieron"}</div></div>`;
}

window.nuevaRonda=function(tipo){
  if(!yo){elegirPersona();return}
  const banco = tipo==="conoces"?PREG_CONOCES:PREG_PROBABLE;
  const usadas=new Set(S.rondas.map(r=>r.pregunta));
  const libres=banco.filter(p=>!usadas.has(p));
  const sugerida=(libres.length?libres:banco)[Math.floor(Math.random()*(libres.length||banco.length))];
  abrir(`<h3>${tipo==="conoces"?"🧠 ¿Cuánto me conoces?":"🤔 ¿Quién es más probable?"}</h3>
    <label>Pregunta (puedes cambiarla o escribir la tuya)</label>
    <textarea id="rPreg">${esc(sugerida)}</textarea>
    <div class="row"><button class="sec" onclick="cerrar();nuevaRonda('${tipo}')">Otra 🔄</button><span class="grow"></span><button onclick="crearRonda('${tipo}')">Jugar</button></div>`);
};
window.crearRonda=function(tipo){
  const pregunta=$("#rPreg").value.trim(); if(!pregunta) return;
  const r={id:uid(),tipo,pregunta,fecha:new Date().toISOString()};
  if(tipo==="conoces"){r.sobre=yo;r.estado="respondiendo"}else{r.votos={};r.estado="votando"}
  S.rondas.unshift(r); S.rondas=S.rondas.slice(0,40);
  cerrar(); vista="juegos"; guardar();
};
window.responderRonda=function(id){const r=S.rondas.find(x=>x.id===id),v=$("#resp-"+id).value.trim();if(!v)return;r.respuesta=v;r.estado="adivinando";toast(`🤫 Guardado. Ahora le toca a ${otra(yo)}`);guardar()};
window.adivinarRonda=function(id){const r=S.rondas.find(x=>x.id===id),v=$("#resp-"+id).value.trim();if(!v)return;r.adivinanza=v;r.estado="juzgando";guardar()};
window.juzgarRonda=function(id,ok){
  const r=S.rondas.find(x=>x.id===id); r.correcto=ok; r.estado="cerrada";
  if(ok){darPuntos(otra(r.sobre),10,"Acertó en ¿Cuánto me conoces?","juego");}
  else{darPuntos(r.sobre,2,"Jugó a ¿Cuánto me conoces?","juego");}
  guardar();
};
window.votarRonda=function(id,p){
  if(!yo){elegirPersona();return}
  const r=S.rondas.find(x=>x.id===id); r.votos=r.votos||{}; r.votos[yo]=p;
  if(r.votos.Vale&&r.votos.Achi){
    r.estado="cerrada";
    if(r.votos.Vale===r.votos.Achi){darPuntos("Vale",5,"Coincidieron en ¿Quién es más probable?","juego");darPuntos("Achi",5,"Coincidieron en ¿Quién es más probable?","juego");}
  }
  guardar();
};
window.cartaVerdadReto=function(){
  const [tipo,txt]=CARTAS[Math.floor(Math.random()*CARTAS.length)];
  abrir(`<div class="focus"><div class="carta ${tipo}"><small>${tipo==="verdad"?"VERDAD":"RETO"}</small><div>${esc(txt)}</div></div>
    <div class="row" style="justify-content:center"><button class="sec" onclick="cartaVerdadReto()">Otra carta</button><button onclick="cerrar();darPuntos(yo,3,'Verdad o reto','juego');guardar()">¡Hecho! +3🪙</button></div></div>`);
};

/* ============ ¿QUÉ CENAMOS? ============ */
const RECETAS = [
 {n:"Tortilla de patatas",e:"🍳",i:["huevo","papa|patata","cebolla"]},{n:"Huevos revueltos con tostadas",e:"🍳",i:["huevo","pan"]},
 {n:"Pasta con tomate",e:"🍝",i:["pasta|fideo|espagueti","tomate"]},{n:"Pasta carbonara",e:"🍝",i:["pasta|fideo|espagueti","huevo","queso","jamon|jamón|tocino|bacon"]},
 {n:"Arroz con pollo",e:"🍗",i:["arroz","pollo","pimiento|cebolla"]},{n:"Pollo al horno con papas",e:"🍗",i:["pollo","papa|patata"]},
 {n:"Ensalada chilena",e:"🥗",i:["tomate","cebolla"]},{n:"Ensalada César",e:"🥗",i:["lechuga","pollo","queso","pan"]},
 {n:"Quesadillas",e:"🌮",i:["queso","tortilla|pan","jamon|jamón|pollo"]},{n:"Sándwich mixto",e:"🥪",i:["pan","jamon|jamón","queso"]},
 {n:"Pastel de choclo",e:"🌽",i:["choclo|maiz|maíz","carne","cebolla"]},{n:"Porotos con riendas",e:"🍲",i:["poroto|frijol|judía","pasta|fideo","zapallo|calabaza"]},
 {n:"Lomo saltado",e:"🥩",i:["carne","tomate","cebolla","papa|patata"]},{n:"Salmón con arroz",e:"🐟",i:["salmon|salmón|pescado","arroz"]},
 {n:"Sopa de verduras",e:"🍲",i:["zanahoria","papa|patata","cebolla|verdura"]},{n:"Pizza casera",e:"🍕",i:["harina|masa","queso","tomate"]},
 {n:"Hamburguesas",e:"🍔",i:["carne","pan","lechuga|tomate|queso"]},{n:"Tostadas con palta",e:"🥑",i:["palta|aguacate","pan"]},
 {n:"Batido de frutas",e:"🥤",i:["platano|plátano|banana|fresa|frutilla","leche|yogur"]},{n:"Panqueques",e:"🥞",i:["huevo","leche","harina"]},
 {n:"Wok de verduras",e:"🥢",i:["arroz|fideo","pimiento|zanahoria|brocoli|brócoli"]},{n:"Bowl de yogur con fruta",e:"🥣",i:["yogur","fruta|platano|plátano|fresa|manzana"]}];
function recetasPosibles(){
  const items=S.nevera.map(i=>({n:i.nombre.toLowerCase(),d:diasHasta(i.caduca)}));
  return RECETAS.map(r=>{
    let tiene=0,urgente=0;const faltan=[];
    r.i.forEach(ing=>{const re=new RegExp(ing);const m=items.find(x=>re.test(x.n));if(m){tiene++;if(m.d!==null&&m.d<=3)urgente++}else faltan.push(ing.split("|")[0])});
    return{...r,tiene,urgente,faltan,score:tiene/r.i.length+urgente*.3};
  }).filter(r=>r.tiene>0).sort((a,b)=>b.score-a.score);
}
window.ruletaCena=function(){
  const rs=recetasPosibles();
  if(!rs.length){abrir(`<div class="focus"><div style="font-size:3rem">🫙</div><div class="task">La nevera está muy vacía</div><div class="muted">Añadid cosas y os propongo cenas.</div><button onclick="cerrar()" style="margin-top:12px">Ok</button></div>`);return}
  abrir(`<div class="focus"><div class="muted">¿Qué cenamos hoy?</div><div class="slot" id="slot">🍽️</div><div class="task" id="slotTxt">…</div><div id="slotInfo" class="muted"></div>
    <div class="row" style="justify-content:center"><button class="sec" onclick="ruletaCena()">Otra vez 🔄</button><button onclick="cerrar()">¡Esa! 😋</button></div>
    <details style="margin-top:14px;text-align:left"><summary class="muted">Ver todas las opciones (${rs.length})</summary>${rs.map(r=>`<div class="item"><span style="font-size:1.4rem">${r.e}</span><span class="grow">${esc(r.n)}${r.urgente?` <span class="pill pink">usa algo que caduca</span>`:""}</span><span class="muted">${r.faltan.length?"falta: "+esc(r.faltan.join(", ")):"¡todo!"}</span></div>`).join("")}</details></div>`);
  const top=rs.slice(0,Math.min(6,rs.length)); let k=0,vueltas=14+Math.floor(Math.random()*top.length);
  (function paso(){
    const r=top[k%top.length]; const s=$("#slot"),t=$("#slotTxt"); if(!s) return;
    s.textContent=r.e; t.textContent=r.n; tic&&tic();
    if(k++<vueltas) setTimeout(paso,50+k*k*1.2);
    else{$("#slotInfo").innerHTML=r.faltan.length?`Solo falta: ${esc(r.faltan.join(", "))}`:"¡Tienen todo! 🎉";s.classList.add("pop");confeti()}
  })();
};

/* ============ GASTOS COMPARTIDOS ============ */
function balance(){
  // Positivo: Achi le debe a Vale. Negativo: Vale le debe a Achi. Todo a medias.
  let b=0; S.gastos.filter(g=>!g.saldado).forEach(g=>{b+= g.pago==="Vale" ? g.monto/2 : -g.monto/2});
  return b;
}
V.gastos = () => {
  const b=balance(), pend=S.gastos.filter(g=>!g.saldado), mes=hoy().slice(0,7);
  const totalMes=S.gastos.filter(g=>g.fecha.slice(0,7)===mes).reduce((a,g)=>a+g.monto,0);
  return `
  <div class="card hero" style="text-align:center"><div class="muted">Cuentas claras 💸</div>
    <div style="font-size:1.4rem;font-weight:800;margin:6px 0">${Math.abs(b)<0.01?"¡Estáis en paz! 🤝":`${b>0?"Achi":"Vale"} le debe ${MONEDA(Math.abs(b))} a ${b>0?"Vale":"Achi"}`}</div>
    <div class="muted">Gastado este mes juntas: ${MONEDA(totalMes)}</div>
    ${Math.abs(b)>=0.01?`<button class="sec" style="margin-top:10px" onclick="saldar()">Marcar como saldado</button>`:""}</div>
  <div class="card"><h2>Nuevo gasto</h2>
    <div class="row"><input id="gDesc" placeholder="Súper, luz, pizza…" class="grow"><input id="gMonto" type="number" inputmode="decimal" placeholder="0" style="width:96px"></div>
    <div class="row" style="margin-top:8px">${PERSONAS.map(p=>`<button class="grow ${p===yo?"":"sec"}" onclick="anadirGasto('${p}')">Pagó ${p}</button>`).join("")}</div></div>
  <div class="card"><h2>Pendientes de saldar</h2>${pend.map(g=>`<div class="item"><span class="grow"><b>${esc(g.desc)}</b><div class="muted">${esc(g.pago)} · ${esc(g.fecha)}</div></span><b>${MONEDA(g.monto)}</b><button class="ghost" onclick="borrar('gastos','${g.id}')">✕</button></div>`).join("")||`<div class="empty">Nada pendiente</div>`}</div>`;
};
window.anadirGasto=function(p){
  const desc=$("#gDesc").value.trim(), monto=parseFloat(($("#gMonto").value||"").replace(",","."));
  if(!desc||!(monto>0)){toast("Pon qué fue y cuánto costó");return}
  S.gastos.unshift({id:uid(),desc,monto,pago:p,fecha:hoy(),saldado:false}); guardar();
};
window.saldar=function(){S.gastos.forEach(g=>g.saldado=true);toast("🤝 ¡Cuentas saldadas!");guardar()};

/* ============ CALENDARIO CON CUENTA ATRÁS ============ */
V.calendario = () => {
  const ev=S.eventos.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const futuros=ev.filter(e=>diasHasta(e.fecha)>=0), pasados=ev.filter(e=>diasHasta(e.fecha)<0).reverse().slice(0,5);
  return `
  <div class="card"><div class="row"><h2 class="grow" style="margin:0">Próximos planes</h2><button class="small" onclick="editarEvento()">+ Plan</button></div>
    ${futuros.map(e=>{const d=diasHasta(e.fecha);return`<div class="evento" onclick="editarEvento('${e.id}')"><span class="emo">${esc(e.emoji||"📅")}</span><div class="grow"><b>${esc(e.titulo)}</b><div class="muted">${new Date(e.fecha+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</div></div><div class="cuenta"><b>${d===0?"¡Hoy!":d}</b>${d?`<small>${d===1?"día":"días"}</small>`:""}</div></div>`}).join("")||`<div class="empty">Añadid vuestra próxima cita, aniversario o viaje ✈️</div>`}</div>
  ${pasados.length?`<div class="card"><h2>Ya vividos</h2>${pasados.map(e=>`<div class="item"><span>${esc(e.emoji||"📅")}</span><span class="grow">${esc(e.titulo)}</span><span class="muted">${fechaCorta(e.fecha)}</span></div>`).join("")}</div>`:""}`;
};
window.editarEvento=function(id){
  const e=S.eventos.find(x=>x.id===id)||{titulo:"",fecha:sumarDias(7),emoji:"💃"};
  abrir(`<h3>${id?"Editar":"Nuevo"} plan</h3>
    <label>¿Qué?</label><input id="eTit" value="${esc(e.titulo)}" placeholder="Aniversario, viaje, cita…">
    <label>¿Cuándo?</label><input id="eFecha" type="date" value="${esc(e.fecha)}">
    <label>Emoji</label><div class="row wrap" id="eEmo">${["💃","💕","✈️","🎂","🍣","🎬","🏖️","🎉","🏡","🐶"].map(x=>`<button class="sec small ${x===e.emoji?"on-emo":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on-emo'));this.classList.add('on-emo')">${x}</button>`).join("")}</div>
    <div class="row">${id?`<button class="sec" onclick="borrar('eventos','${id}');cerrar()">Borrar</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarEvento('${id||""}')">Guardar</button></div>`);
};
window.guardarEvento=function(id){
  const titulo=$("#eTit").value.trim(), fecha=$("#eFecha").value; if(!titulo||!fecha) return;
  const emoji=($("#eEmo .on-emo")||{}).textContent||"📅";
  if(id) Object.assign(S.eventos.find(x=>x.id===id),{titulo,fecha,emoji}); else S.eventos.push({id:uid(),titulo,fecha,emoji});
  cerrar(); guardar();
};

/* ============ TERMÓMETRO DEL ÁNIMO ============ */
const ANIMOS=[["😫","Fatal"],["😕","Regular"],["😐","Normal"],["🙂","Bien"],["🥰","Genial"]];
function animoHoyHTML(){
  const a=S.animo[hoy()]||{};
  return `<div class="card"><h2>¿Cómo estamos hoy?</h2>
    <div class="termos">${PERSONAS.map(p=>{const v=a[p]?a[p].v:null;return`<div class="termo"><div class="tubo"><i style="height:${v===null?0:(v+1)*20}%;background:${v===null?"#ddd":["#e5484d","#f2a93b","#c9b8ff","#7c5cff","#e8537f"][v]}"></i></div><div><b>${p}</b><div style="font-size:1.6rem">${v===null?"❔":ANIMOS[v][0]}</div><div class="muted">${v===null?"Sin registrar":esc(a[p].nota||ANIMOS[v][1])}</div></div></div>`}).join("")}</div>${necesitaHTML(a)}
    ${yo?`<div class="row" style="justify-content:space-between;margin-top:12px">${ANIMOS.map(([e,t],i)=>`<button class="sec emo-btn ${a[yo]&&a[yo].v===i?"on-emo":""}" title="${t}" onclick="ponerAnimo(${i})">${e}</button>`).join("")}</div>`:""}
  </div>`;
}
const NECESIDADES=[["abrazo","🫂","Un abrazo"],["hablar","🗣️","Hablar"],["espacio","🌙","Un poco de espacio"],["cocina","🍳","Que cocine la otra"],["mimos","🍫","Mimos y chocolate"],["tareas","🧺","Que me ayude con tareas"],["paseo","🚶","Salir a caminar"],["silencio","🤍","Solo compañía en silencio"]];
function necesitaHTML(a){
  return PERSONAS.filter(p=>a[p]&&(a[p].necesita||[]).length).map(p=>`<div class="necesita"><div class="grow"><b>${p} necesita:</b> ${esc(textoNecesita(a[p]))}</div>${a[p].atiende?`<span class="muted">💗 ${esc(a[p].atiende)} va</span>`:yo&&yo!==p?`<button onclick="atenderAnimo('${p}')">Voy 💗</button>`:""}</div>`).join("");
}
window.ponerAnimo=function(v){
  if(!yo){elegirPersona();return}
  if(v<=1){
    abrir(`<h3>${ANIMOS[v][0]} Siento que hoy cueste</h3>
      <div class="muted" style="margin-bottom:10px">¿Qué necesitas ahora? Elige lo que quieras y ${otra(yo)} lo verá.</div>
      <div class="necesidades">${NECESIDADES.map(n=>`<button class="sec nec" data-n="${n[0]}" onclick="this.classList.toggle('on')"><span>${n[1]}</span>${n[2]}</button>`).join("")}</div>
      <label style="margin-top:10px">¿Algo más? (opcional)<input id="anNota" placeholder="Lo que quieras contar"></label>
      <div class="row" style="margin-top:14px"><button class="sec grow" onclick="cerrar();guardarAnimo(${v},[],'')">Ahora no</button><button class="grow" onclick="guardarAnimo(${v},[...document.querySelectorAll('.nec.on')].map(b=>b.dataset.n),$('#anNota').value.trim());cerrar()">Enviar a ${otra(yo)} 💌</button></div>`);
    return;
  }
  guardarAnimo(v,[],"");
};
window.guardarAnimo=function(v,necesita,nota){
  S.animo[hoy()]=S.animo[hoy()]||{}; S.animo[hoy()][yo]={v,nota,necesita,atiende:null};
  Object.keys(S.animo).forEach(k=>{if(diasHasta(k)<-60) delete S.animo[k]});
  toast(v<=1?(necesita.length?`🫂 ${otra(yo)} ya lo sabe. Te queremos`:"Te mando un abrazo enorme 🫂"):"¡Anotado! 💕",3000); guardar();
};
window.atenderAnimo=function(p){
  const a=(S.animo[hoy()]||{})[p]; if(!a||a.atiende)return; a.atiende=yo;
  darPuntos(yo,5,`Cuidó a ${p} 🫂`,"nota"); toast(`💗 ${p} verá que vas`); guardar();
};
const textoNecesita=a=>(a.necesita||[]).map(k=>{const n=NECESIDADES.find(x=>x[0]===k);return n?n[1]+" "+n[2].toLowerCase():""}).join(", ");

/* ============ RETOS SEMANALES Y MEDALLAS ============ */
const RETOS=[
 {id:"tareas10",t:"Completar 10 tareas entre las dos",e:"🧹",meta:10,cuenta:()=>contarSemana("tarea"),premio:25},
 {id:"notas3",t:"Mandarse 3 notitas de amor",e:"💌",meta:3,cuenta:()=>contarSemana("nota"),premio:15},
 {id:"salvar3",t:"Salvar 3 productos de caducar",e:"🥦",meta:3,cuenta:()=>contarSemana("salvada"),premio:20},
 {id:"juegos3",t:"Jugar 3 rondas de juegos de pareja",e:"🎲",meta:3,cuenta:()=>contarSemana("juego"),premio:15},
 {id:"compras2",t:"Guardar la compra 2 veces",e:"🛒",meta:2,cuenta:()=>contarSemana("compras"),premio:15}];
function retosSemana(){
  // 3 retos por semana, elegidos según la semana para que cambien
  const n=parseInt(lunesDe().replace(/-/g,""))%RETOS.length;
  return [0,1,2].map(k=>RETOS[(n+k*2)%RETOS.length]).filter((r,i,a)=>a.indexOf(r)===i);
}
function revisarRetos(){
  const sem=lunesDe(); let nuevos=false;
  retosSemana().forEach(r=>{
    if(r.cuenta()>=r.meta && !S.medallas.some(m=>m.semana===sem&&m.reto===r.id)){
      S.medallas.push({semana:sem,reto:r.id,fecha:hoy()});
      S.puntos.Vale+=Math.ceil(r.premio/2); S.puntos.Achi+=Math.floor(r.premio/2);
      setTimeout(()=>{toast(`🏅 ¡Reto conseguido!<br><small>${r.e} ${r.t} · +${r.premio}⭐</small>`,4000);confeti();setTimeout(confeti,500)},400);
      nuevos=true;
    }
  });
  return nuevos;
}
V.retos = () => {
  const sem=lunesDe();
  return `
  <div class="card"><h2>Retos de esta semana</h2>
    ${retosSemana().map(r=>{const c=Math.min(r.cuenta(),r.meta),hecho=S.medallas.some(m=>m.semana===sem&&m.reto===r.id);return`
    <div style="padding:10px 0;border-bottom:1px solid #f3eff6"><div class="row"><span style="font-size:1.5rem">${hecho?"🏅":r.e}</span><b class="grow">${r.t}</b><span class="pill">+${r.premio}⭐</span></div>
    <div class="bar" style="margin-top:8px"><i style="width:${c/r.meta*100}%"></i></div><div class="muted" style="margin-top:4px">${c}/${r.meta}${hecho?" · ¡conseguido!":""}</div></div>`}).join("")}
    <div class="muted" style="margin-top:10px">Los retos cambian cada lunes.</div></div>
  <div class="card"><h2>Vitrina de medallas (${S.medallas.length})</h2>
    <div class="medallas">${S.medallas.slice().reverse().map(m=>{const r=RETOS.find(x=>x.id===m.reto)||{e:"🏅",t:""};return`<div title="${esc(r.t)}"><span>🏅</span><small>${r.e} ${esc(m.semana.slice(5))}</small></div>`}).join("")||`<div class="empty" style="grid-column:1/-1">Su primera medalla está a un reto de distancia ✨</div>`}</div></div>`;
};

/* ============ NOTAS DE VOZ ============ */
let grabadora=null, trozos=[], tGrab=null, inicioGrab=0;
window.grabarVoz=async function(btn){
  if(!yo){elegirPersona();return}
  if(grabadora&&grabadora.state==="recording"){grabadora.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){toast("Este móvil no permite grabar aquí 😢");return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const tipo=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||"";
    grabadora=new MediaRecorder(stream,tipo?{mimeType:tipo,audioBitsPerSecond:16000}:{audioBitsPerSecond:16000});
    trozos=[]; inicioGrab=Date.now();
    grabadora.ondataavailable=e=>trozos.push(e.data);
    grabadora.onstop=()=>{
      clearTimeout(tGrab); stream.getTracks().forEach(t=>t.stop());
      const blob=new Blob(trozos,{type:grabadora.mimeType||"audio/webm"}), seg=Math.round((Date.now()-inicioGrab)/1000);
      const fr=new FileReader(); fr.onload=()=>{
        S.voces.unshift({id:uid(),de:yo,audio:fr.result,fecha:new Date().toISOString(),seg});
        S.voces=S.voces.slice(0,4); // máximo 4 para no llenar la base de datos
        darPuntos(yo,3,"Nota de voz 🎙️","nota"); guardar();
      }; fr.readAsDataURL(blob);
    };
    grabadora.start(); btn.classList.add("grabando"); btn.textContent="⏹ Parar (máx. 20 s)";
    tGrab=setTimeout(()=>grabadora.state==="recording"&&grabadora.stop(),20000);
  }catch(e){toast("Necesito permiso para usar el micrófono 🎙️")}
};
function vocesHTML(){
  return `<div class="row" style="margin-top:10px"><button class="sec grow" onclick="grabarVoz(this)">🎙️ Grabar nota de voz</button></div>
  ${S.voces.length?S.voces.map(v=>`<div class="item"><span class="pill ${v.de==="Vale"?"pink":""}">${esc(v.de)}</span><audio controls preload="none" src="${v.audio}" style="height:34px;flex:1;min-width:0"></audio></div>`).join(""):""}`;
}

/* ============ ÁLBUM DE RECUERDOS DESBLOQUEABLE ============ */
V.recuerdos = () => {
  const total=ganadoTotal();
  return `
  <div class="card hero"><div class="muted">Guarda un recuerdo sorpresa que se abre cuando juntas lleguéis a X puntitos ganados. Lleváis ${total} ⭐ en total.</div>
    <button class="sec" style="margin-top:10px" onclick="nuevoRecuerdo()">+ Guardar recuerdo</button></div>
  <div class="album">${S.recuerdos.slice().sort((a,b)=>a.meta-b.meta).map(r=>{
    const abierto=total>=r.meta||r.de===yo;
    return abierto?`<div class="foto-r" onclick="verRecuerdo('${r.id}')">${r.foto?`<img src="${r.foto}" alt="">`:`<div class="sin-foto">💕</div>`}<b>${esc(r.titulo)}</b>${total<r.meta?`<small>🔒 Para ${esc(otra(r.de))} se abre en ${r.meta}⭐</small>`:`<small>${fechaCorta(r.fecha)}</small>`}</div>`
      :`<div class="foto-r cerrado"><div class="sin-foto">🔒</div><b>Recuerdo sorpresa de ${esc(r.de)}</b><div class="bar" style="margin:6px 0"><i style="width:${total/r.meta*100}%"></i></div><small>Faltan ${r.meta-total}⭐</small></div>`;
  }).join("")||`<div class="empty" style="grid-column:1/-1">Todavía no hay recuerdos guardados</div>`}</div>`;
};
window.nuevoRecuerdo=function(){
  if(!yo){elegirPersona();return}
  abrir(`<h3>Nuevo recuerdo 📸</h3>
    <label>Título</label><input id="rTit" placeholder="Nuestra primera cita">
    <label>Mensaje</label><textarea id="rTxt" placeholder="Lo que quieras que lea cuando se abra…"></textarea>
    <label>Foto (opcional)</label><input id="rFoto" type="file" accept="image/*">
    <label>Se desbloquea al llegar a (puntitos ganados juntas)</label><input id="rMeta" type="number" value="${ganadoTotal()+100}">
    <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarRecuerdo()">Guardar</button></div>`);
};
function reducirFoto(file){
  return new Promise(ok=>{const img=new Image();img.onload=()=>{const m=380,k=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.66))};img.onerror=()=>ok(null);img.src=URL.createObjectURL(file)});
}
window.guardarRecuerdo=async function(){
  const titulo=$("#rTit").value.trim(); if(!titulo) return;
  const f=$("#rFoto").files[0], foto=f?await reducirFoto(f):null;
  S.recuerdos.push({id:uid(),titulo,texto:$("#rTxt").value.trim(),foto,de:yo,fecha:hoy(),meta:Math.max(0,+$("#rMeta").value||0)});
  S.recuerdos=S.recuerdos.slice(-15);
  cerrar(); toast("🔒 Recuerdo guardado en la cápsula"); guardar();
};
window.verRecuerdo=function(id){
  const r=S.recuerdos.find(x=>x.id===id);
  abrir(`<div style="text-align:center">${r.foto?`<img src="${r.foto}" style="width:100%;border-radius:16px">`:`<div style="font-size:4rem">💕</div>`}
    <h3 style="margin:12px 0 4px">${esc(r.titulo)}</h3><div class="muted">De ${esc(r.de)} · ${fechaCorta(r.fecha)}</div>
    ${r.texto?`<p class="quote">${esc(r.texto)}</p>`:""}
    <div class="row">${r.de===yo?`<button class="sec" onclick="borrar('recuerdos','${r.id}');cerrar()">Borrar</button>`:""}<span class="grow"></span><button onclick="cerrar()">Cerrar</button></div></div>`);
};

/* ============ AVISOS SUAVES (TDAH) ============ */
function avisosSuaves(){
  const a=[], h=new Date().getHours();
  const caducaHoy=S.nevera.filter(i=>diasHasta(i.caduca)===0);
  if(caducaHoy.length) a.push(["🥺",`${caducaHoy.map(i=>i.nombre).join(", ")} caduca hoy. ¿Lo usamos en la cena?`,"ruletaCena()"]);
  const dRev=S.ultimaRevision?-diasHasta(S.ultimaRevision):99;
  if(dRev>=3) a.push(["🧊","Hace unos días que nadie mira la nevera. ¿Un vistazo de 1 minuto?","vista='nevera';pintar()"]);
  const pend=S.tareas.filter(t=>!tareaHecha(t)).length;
  if(pend&&h>=18) a.push(["🌙",`Quedan ${pend} tareas. ¿Hacemos solo una pequeñita?`,"modoEnfoque()"]);
  const ani=(S.animo[hoy()]||{})[otra(yo)];
  if(yo&&ani&&ani.v<=1&&!ani.atiende) a.unshift(["🫂",(ani.necesita||[]).length?`${otra(yo)} tiene un día difícil y necesita: ${textoNecesita(ani)}`:`${otra(yo)} está teniendo un día difícil. ¿Le mandas una notita?`,(ani.necesita||[]).length?`atenderAnimo('${otra(yo)}')`:"document.getElementById('nota').focus()"]);
  const ev=S.eventos.find(e=>{const d=diasHasta(e.fecha);return d>=0&&d<=2});
  if(ev) a.push([ev.emoji||"📅",`${ev.titulo} ${diasHasta(ev.fecha)===0?"es hoy":"en "+diasHasta(ev.fecha)+" días"} 💃`,"vista='calendario';pintar()"]);
  if(yo&&!(S.animo[hoy()]||{})[yo]) a.push(["💭","¿Cómo te sientes hoy? Toca un emoji abajo","document.querySelector('.es-home,.termos').scrollIntoView({behavior:'smooth'})"]);
  return a;
}
function avisosHTML(){
  const a=avisosSuaves(); if(!a.length) return "";
  return `<div class="avisos">${a.slice(0,3).map(([e,t,acc,fuera])=>{const b=`<button class="aviso" onclick="${acc}"><span>${e}</span><span class="grow">${esc(t)}</span><span class="flecha">›</span></button>`;return fuera?`<div class="aviso-x">${b}<button class="aviso-fuera" aria-label="Quitar este aviso" onclick="${fuera}">✕</button></div>`:b}).join("")}</div>`;
}

/* ============ RESUMEN DEL DOMINGO ============ */
V.resumen = () => {
  const h=S.historial.filter(x=>estaSemana(x.fecha));
  const pts=p=>h.filter(x=>x.quien===p).reduce((a,x)=>a+x.n,0);
  const tareas=h.filter(x=>x.tipo==="tarea").length, salv=h.filter(x=>x.tipo==="salvada").length, juegos=h.filter(x=>x.tipo==="juego").length, notas=h.filter(x=>x.tipo==="nota").length;
  const gasto=S.gastos.filter(g=>lunesDe(g.fecha)===lunesDe()).reduce((a,g)=>a+g.monto,0);
  const dias=[...Array(7)].map((_,i)=>{const d=new Date(lunesDe()+"T12:00");d.setDate(d.getDate()+i);return fechaLocal(d)});
  const medSem=S.medallas.filter(m=>m.semana===lunesDe()).length;
  const mvp=pts("Vale")===pts("Achi")?"¡Empate de amor! 💞":(pts("Vale")>pts("Achi")?"Vale":"Achi")+" fue la MVP de la casa 👑";
  return `
  <div class="card hero" style="text-align:center"><div class="muted">Semana del ${new Date(lunesDe()+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long"})}</div>
    <div>${mvp}</div></div>
  <div class="card"><div class="stats">
    <div><b>${pts("Vale")}</b><small>⭐ Vale</small></div><div><b>${pts("Achi")}</b><small>⭐ Achi</small></div>
    <div><b>${tareas}</b><small>tareas hechas</small></div><div><b>${salv}</b><small>comidas salvadas</small></div>
    <div><b>${juegos}</b><small>juegos</small></div><div><b>${notas}</b><small>notitas</small></div>
    <div><b>${medSem}</b><small>medallas</small></div><div><b>${MONEDA(gasto)}</b><small>gastado</small></div></div></div>
  <div class="card"><h2>Ánimo de la semana</h2>${PERSONAS.map(p=>`<div class="row" style="margin:6px 0"><b style="width:46px">${p}</b>${dias.map(d=>{const a=(S.animo[d]||{})[p];return`<span class="dia-animo" title="${d}">${a&&a.v!=null?ANIMOS[a.v][0]:"·"}</span>`}).join("")}</div>`).join("")}
    <div class="row muted" style="margin-left:54px">${["L","M","X","J","V","S","D"].map(d=>`<span class="dia-animo" style="font-size:.7rem">${d}</span>`).join("")}</div></div>
  <div class="card" style="text-align:center"><div class="quote">“${["Lo habéis hecho increíble esta semana. Una casa no se ordena sola, y lo habéis logrado juntas.","Cada tarea pequeña cuenta. Estad orgullosas del equipo que sois.","Semana a semana, construyendo vuestro hogar. ¡Toca celebrarlo! 💕"][parseInt(lunesDe().slice(-2))%3]}”</div></div>`;
};


/* ============ LISTA DE DESEOS ============ */
const TIPOS_DESEO=[["Regalo","🎁"],["Plan","💃"],["Viaje","✈️"],["Casa","🏡"],["Capricho","🍰"]];
let filtroDeseo="Todos";
V.deseos = () => {
  const lista=S.deseos.filter(d=>!d.cumplido&&(filtroDeseo==="Todos"||d.de===filtroDeseo||(filtroDeseo==="Juntas"&&d.de==="Juntas")));
  const cumplidos=S.deseos.filter(d=>d.cumplido);
  return `
  <div class="card hero"><div class="muted">Lo que sueña cada una y lo que queréis hacer juntas. Si ves un deseo de tu novia, puedes reservarlo en secreto para regalárselo 🤫</div>
    <button class="sec" style="margin-top:10px" onclick="editarDeseo()">+ Añadir deseo</button></div>
  <div class="tabs">${["Todos","Vale","Achi","Juntas"].map(f=>`<button class="${f===filtroDeseo?"on":""}" onclick="filtroDeseo='${f}';pintar()">${f}</button>`).join("")}</div>
  <div class="card">${lista.map(d=>{
    const em=(TIPOS_DESEO.find(t=>t[0]===d.tipo)||["","🌠"])[1];
    const esMio=d.de===yo, reservado=d.reservadoPor&&!esMio; // la dueña no ve si se lo reservaron
    return `<div class="item"><span class="deseo-emo">${em}</span>
      <div class="grow" onclick="editarDeseo('${d.id}')"><b>${esc(d.titulo)}</b><div class="muted">${esc(d.de)}${d.precio?" · "+esc(d.precio):""}${d.link?` · <a href="${esc(d.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">ver</a>`:""}</div>
      ${reservado?`<span class="pill pink">🤫 Reservado por ${esc(d.reservadoPor)}</span>`:""}</div>
      ${!esMio&&d.de!=="Juntas"&&!d.reservadoPor?`<button class="small sec" onclick="reservarDeseo('${d.id}')">🤫 Yo se lo regalo</button>`:""}
      ${esMio||d.de==="Juntas"?`<button class="small sec" onclick="cumplirDeseo('${d.id}')">✨ ¡Cumplido!</button>`:""}
    </div>`}).join("")||`<div class="empty">No hay deseos aquí todavía ✨</div>`}</div>
  ${cumplidos.length?`<div class="card"><h2>Deseos cumplidos (${cumplidos.length})</h2>${cumplidos.slice(-8).reverse().map(d=>`<div class="item"><span>✨</span><span class="grow done-text">${esc(d.titulo)}</span><span class="muted">${esc(d.de)}</span></div>`).join("")}</div>`:""}`;
};
window.editarDeseo=function(id){
  if(!yo){elegirPersona();return}
  const d=S.deseos.find(x=>x.id===id)||{titulo:"",de:yo,tipo:"Regalo",link:"",precio:""};
  abrir(`<h3>${id?"Editar":"Nuevo"} deseo</h3>
    <label>¿Qué deseas?</label><input id="dTit" value="${esc(d.titulo)}" placeholder="Unas zapatillas, ir a Japón, una planta…">
    <label>¿De quién es el deseo?</label><select id="dDe">${[...PERSONAS,"Juntas"].map(p=>`<option ${p===d.de?"selected":""}>${p}</option>`).join("")}</select>
    <label>Tipo</label><select id="dTipo">${TIPOS_DESEO.map(([t,e])=>`<option value="${t}" ${t===d.tipo?"selected":""}>${e} ${t}</option>`).join("")}</select>
    <label>Precio aproximado (opcional)</label><input id="dPrecio" value="${esc(d.precio)}">
    <label>Enlace (opcional)</label><input id="dLink" type="url" value="${esc(d.link)}" placeholder="https://…">
    <div class="row">${id?`<button class="sec" onclick="borrar('deseos','${id}');cerrar()">Borrar</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarDeseo('${id||""}')">Guardar</button></div>`);
};
window.guardarDeseo=function(id){
  const titulo=$("#dTit").value.trim(); if(!titulo) return;
  let link=$("#dLink").value.trim(); if(link&&!/^https?:\/\//i.test(link)) link="https://"+link;
  const datos={titulo,de:$("#dDe").value,tipo:$("#dTipo").value,precio:$("#dPrecio").value.trim(),link};
  if(id) Object.assign(S.deseos.find(x=>x.id===id),datos); else S.deseos.push({id:uid(),...datos,reservadoPor:null,cumplido:false});
  cerrar(); guardar();
};
window.reservarDeseo=function(id){const d=S.deseos.find(x=>x.id===id);d.reservadoPor=yo;toast(`🤫 Reservado. ${esc(d.de)} no lo verá`);guardar()};
window.cumplirDeseo=function(id){const d=S.deseos.find(x=>x.id===id);d.cumplido=true;d.fechaCumplido=hoy();toast("✨ ¡Deseo cumplido!");confeti();guardar()};

/* ============ MENÚ "MÁS" ============ */
V.mas = () => `
  <div class="grid2">
    <button class="tile" onclick="ir('juegos')"><span>🎲</span><b>Juegos de pareja</b><small>¿Cuánto me conoces? y más</small></button>
    <button class="tile" onclick="ruletaCena()"><span>🍽️</span><b>¿Qué cenamos?</b><small>Ideas con lo que hay</small></button>
    <button class="tile" onclick="ir('deseos')"><span>🌠</span><b>Lista de deseos</b><small>${S.deseos.filter(d=>!d.cumplido).length} deseos</small></button>
    <button class="tile" onclick="ir('gastos')"><span>💸</span><b>Gastos</b><small>${Math.abs(balance())<0.01?"Estáis en paz":"Hay cuentas pendientes"}</small></button>
    <button class="tile" onclick="ir('calendario')"><span>📅</span><b>Calendario</b><small>${(()=>{const e=S.eventos.filter(x=>diasHasta(x.fecha)>=0).sort((a,b)=>a.fecha.localeCompare(b.fecha))[0];return e?esc(e.titulo)+" en "+diasHasta(e.fecha)+" d":"Cuenta atrás de planes"})()}</small></button>
    <button class="tile" onclick="ir('retos')"><span>🏅</span><b>Retos y medallas</b><small>${S.medallas.length} medallas</small></button>
    <button class="tile" onclick="ir('recuerdos')"><span>📸</span><b>Cápsula de recuerdos</b><small>${S.recuerdos.length} guardados</small></button>
    <button class="tile" onclick="ir('frases')"><span>😂</span><b>Frases legendarias</b><small>${S.frases.length} frases</small></button>
    <button class="tile" onclick="ir('resumen')"><span>✨</span><b>Resumen semanal</b><small>Cómo nos fue</small></button>
  </div>
  <div class="card" style="margin-top:14px;text-align:center"><div style="font-size:2rem">🥦</div><b>${S.salvada||0} comidas salvadas de la basura</b><div class="muted">Cada vez que usáis algo antes de que caduque</div></div>`;
window.ir=function(v){vista=v;pintar();scrollTo(0,0)};

/* ============ Estilos de los extras ============ */
(function(){const st=document.createElement("style");st.textContent=`
.necesidades{display:grid;grid-template-columns:1fr 1fr;gap:6px}.nec{display:flex;align-items:center;gap:6px;padding:9px 10px;font-size:.82rem;text-align:left;border-radius:12px}.nec span{font-size:1.2rem}.nec.on{border-color:#f0508c;background:#fff0f5}
.necesita{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:14px;background:#fff0f5;font-size:.86rem}.necesita button{padding:8px 12px;font-size:.8rem}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
.tile{background:#fff;color:var(--ink);border:1px solid #f1ecf5;box-shadow:var(--sombra);border-radius:20px;padding:16px 14px;text-align:left;display:flex;flex-direction:column;gap:4px;min-height:120px}
.tile span{font-size:1.8rem}.tile b{font-size:.95rem;letter-spacing:-.01em}.tile small{color:var(--muted);font-weight:500;font-size:.75rem;line-height:1.3}
.ronda{padding:12px 0;border-bottom:1px solid #f3eff6}.ronda:last-child{border-bottom:0}
.ronda .row{margin-top:8px}
.pregunta{font-weight:700;font-size:1.02rem;margin-bottom:4px}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.duo>div{background:#faf8fc;border:1px solid #f1ecf5;border-radius:14px;padding:10px}
.duo small{display:block;color:var(--muted);font-size:.72rem;font-weight:600;margin-bottom:2px}
.ronda .res{font-weight:700;font-size:.9rem}
.carta{border-radius:22px;padding:30px 20px;margin:4px 0 18px;color:#fff;font-size:1.2rem;font-weight:700;box-shadow:0 14px 30px #22172b30;animation:voltea .6s cubic-bezier(.2,.9,.3,1.2)}
.carta small{display:block;font-size:.75rem;letter-spacing:.2em;opacity:.8;margin-bottom:10px}
.carta.verdad{background:linear-gradient(135deg,#7c5cff,#4f8cff)}.carta.reto{background:linear-gradient(135deg,#ef5f8b,#ff9a5c)}
@keyframes voltea{from{transform:rotateY(90deg) scale(.8);opacity:0}}
.slot{font-size:4.5rem;line-height:1.2}.slot.pop{animation:pop .5s}
@keyframes pop{50%{transform:scale(1.35)}}
.evento{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f3eff6;cursor:pointer}
.evento .emo{font-size:1.8rem;width:48px;height:48px;border-radius:14px;background:var(--pink2);display:grid;place-items:center;flex:none}
.cuenta{text-align:center;min-width:54px}.cuenta b{display:block;font-size:1.5rem;font-weight:800;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}.cuenta small{color:var(--muted);font-size:.7rem}
.on-emo{background:var(--pink2)!important;border-color:var(--pink)!important}
.emo-btn{font-size:1.5rem;padding:6px 10px}
.termos{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.termo{display:flex;gap:10px;align-items:center;background:#faf8fc;border:1px solid #f1ecf5;border-radius:16px;padding:10px}
.tubo{width:14px;height:70px;border-radius:999px;background:#efe9f4;position:relative;overflow:hidden;flex:none}
.tubo i{position:absolute;bottom:0;left:0;right:0;border-radius:999px;transition:height .6s}
.medallas{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}
.medallas div{background:#fffaf0;border:1px solid #f9ecc9;border-radius:14px;padding:8px 2px}.medallas span{font-size:1.8rem;display:block}.medallas small{font-size:.65rem;color:var(--muted)}
.grabando{background:var(--rojo)!important;color:#fff!important;animation:latido 1s infinite}
.album{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.foto-r{background:#fff;padding:8px 8px 12px;border-radius:16px;box-shadow:var(--sombra);border:1px solid #f1ecf5;cursor:pointer}
.foto-r:nth-child(odd){transform:rotate(-1.5deg)}.foto-r:nth-child(even){transform:rotate(1.5deg)}
.foto-r img,.foto-r .sin-foto{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:grid;place-items:center;font-size:2.4rem;background:linear-gradient(135deg,#fde8ef,#efebff)}
.foto-r b{display:block;font-size:.85rem;margin-top:8px}.foto-r small{color:var(--muted);font-size:.7rem}
.foto-r.cerrado .sin-foto{background:repeating-linear-gradient(45deg,#efebff 0 10px,#f7f4ff 10px 20px)}
.avisos{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
.aviso{display:flex;align-items:center;gap:10px;background:#fff;color:var(--ink);border:1px solid #f1ecf5;box-shadow:var(--sombra);text-align:left;font-weight:550;font-size:.88rem;padding:12px 14px;border-radius:16px}
.aviso-x{position:relative}.aviso-x .aviso{width:100%;padding-right:52px}.aviso-x .flecha{display:none}.aviso-fuera{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;background:transparent;color:var(--ink2);box-shadow:none;font-size:1rem}.aviso span:first-child{font-size:1.3rem}.aviso .flecha{color:var(--muted);font-size:1.3rem}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}
.stats div{background:#faf8fc;border-radius:14px;padding:10px 2px}.stats b{display:block;font-size:1.25rem;font-weight:800}.stats small{font-size:.66rem;color:var(--muted)}
.deseo-emo{font-size:1.5rem;width:42px;height:42px;border-radius:12px;background:var(--lila2);display:grid;place-items:center;flex:none}
.dia-animo{width:30px;text-align:center;font-size:1.1rem;display:inline-block}
`;document.head.appendChild(st)})();
