/* =====================================================================
   Vachi · Teletrabajo juntas (rehecho el 30 dic: de guardia a compañera)
   Achi pidió "llevarlo 5 niveles mejor". 1 justa · 2 ayuda a empezar ·
   3 lleva el ritmo del día · 4 estáis juntas · 5 aprende y crece.

   Datos (cada una solo escribe lo suyo, así la fusión nunca choca; no
   usar el campo "en", que en la fusión hace el registro atómico):
     S.teletrabajo[q]  sesión: {id, ini, tl:"f25,d5,f25", pausado, pausa,
                       fin, min, tarea, paso, cid, modo, juntas, ya, esc,
                       fuera}. La línea "tl" manda: f = foco, d = descanso,
                       en minutos. TODO se calcula con el reloj, así que da
                       igual si la app está cerrada. "fin" y "min" los leen
                       también los móviles con la versión de antes.
     S.teleCana[q]     entre tanda y tanda: {k:"elige"|"desc", t, hasta, m,
                       n, acum…}. "vuelve" no se guarda: es "desc" con la
                       hora pasada. Bucle: tanda → elige → desc → vuelve → tanda
     S.teleMeta[q]     minutos que se pone cada día · S.teleGrito[q] {id,t,x} grito en directo
     S.teleLlama[q]    "teletrabajar juntas": {id, m, t} la llamada de q
     S.teleResp[q]     lo que contesta q: {id, r:"si"|"luego"|"no", t}
                       Al decir que sí empieza ella y la que llamó entra sola
                       en la misma tanda. "par" (en sesión y teleCana) une a las
                       dos: mismo descanso y misma tanda siguiente.
     S.teleLog         sesiones acabadas · S.teleTot  minutos de siempre
     S.teleHoy[q]      {f, c:[{id,t,tid,est,ok}]} las tres cosas
     S.teleHechas      cosas acabadas con lo calculado y lo real
     S.telePark        pensamientos aparcados · S.teleLinea[q] dónde me quedé
     S.teleEstado[q]   {k:"reunion"|"libre", hasta} · S.teleCierre[q] fecha
     S.teleCarino      lo que espera al descanso de la otra
     S.teleLibre[q]    días libres (no rompen la racha)
   Solo en este móvil: "vachi-tele" (modo, ritmo, lluvia).
   Avisos con el móvil bloqueado: ruta /reloj del servidor.
   Achi (30 dic): "somos muy de dar caña", avisos de entrenadora que grita y
   hace gracia. Por eso Guardia es lo normal y avisa en CADA salida.
   Achi (31 dic): "mucho más intensa y que da caña". Pista de entrenamiento: 3-2-1,
   calor que sube, esprint, tarjetas que recortan el descanso, duelo del día.
   Quien quiera calma tiene el modo Compañera.
   Una web no puede bloquear otras apps ni distingue siempre entre apagar
   la pantalla y cambiar de app: por eso solo "Guardia" cuenta escapadas.
   ===================================================================== */
(function(){
const MIN = 60000, yoQ = ()=> (yo==="Vale"||yo==="Achi") ? yo : null;
const PREF = ()=>{ let p = {}; try{ p = JSON.parse(localStorage.getItem("vachi-tele")) || {}; }catch(e){} return { modo:"guardia", m:60, f:25, d:5, r:2, lluvia:false, juntas:true, ...p }; };
const pon = o => { try{ localStorage.setItem("vachi-tele", JSON.stringify({ ...PREF(), ...o })); }catch(e){} };
const sonar = t => { try{ typeof VSonido==="function" && VSonido(t); }catch(e){} };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms/1000)), h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0"); };
const hm = m => { m = Math.round(m); return m>=60 ? `${Math.floor(m/60)} h${m%60?" "+m%60+" min":""}` : `${m} min`; };
const hora = t => { const d = new Date(t); return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"); };
const mapa = (k)=> S[k] = (S[k] && typeof S[k]==="object" && !Array.isArray(S[k])) ? S[k] : {};
const lista = k => S[k] = Array.isArray(S[k]) ? S[k] : [];
const dia = n => { const d = new Date(); d.setDate(d.getDate()+n); return fechaLocal(d); };
const J = x => esc(JSON.stringify(x));

/* ---------- la línea del tiempo ---------- */
const fases = s => (s.tl || "f"+(s.min||25)).split(",").map(x=>({ k:x[0], m:+x.slice(1)||0 }));
const tlDe = fs => fs.map(f=>f.k+Math.round(f.m*100)/100).join(",");
const totalMs = s => fases(s).reduce((a,f)=>a+f.m*MIN, 0);
const corre = (s,t) => Math.max(0, (s.pausa || t || Date.now()) - s.ini - (s.pausado||0));
function donde(s, t){ // en qué fase va: i, k, m (min), rest y va (ms)
  const e = corre(s,t), fs = fases(s); let a = 0;
  for(let i=0;i<fs.length;i++){ const d = fs[i].m*MIN; if(e < a+d) return { i, k:fs[i].k, m:fs[i].m, va:e-a, rest:a+d-e, sig:fs[i+1], n:fs.slice(0,i+1).filter(f=>f.k==="f").length, de:fs.filter(f=>f.k==="f").length }; a += d; }
  return null;
}
function focoMs(s, t){ const e = corre(s,t); let a = 0, r = 0; for(const f of fases(s)){ const d = f.m*MIN; if(f.k==="f") r += Math.max(0, Math.min(d, e-a)); a += d; } return Math.max(0, r - (s.ya||0)); }
const finDe = s => s.ini + (s.pausado||0) + totalMs(s) + (s.pausa ? Date.now()-s.pausa : 0);
const OLVIDO = 6*3600e3;
const sesion = q => { const s = (S.teletrabajo||{})[q]; return s && s.ini && !s.fuera && !(s.pausa && Date.now()-s.pausa > OLVIDO) && donde(s) ? s : null; };
function arma(f, d, r){ const o = []; for(let i=1;i<=r;i++){ o.push({k:"f",m:f}); if(i<r) o.push({k:"d", m:i%2===0 ? Math.max(15,d) : d}); } return tlDe(o); }

/* ---------- entre tanda y tanda ---------- */
const cana = q => { const c = (S.teleCana||{})[q]; return c && c.k && Date.now()-(c.k==="elige"?c.t:c.hasta) < 2*3600e3 && !sesion(q) ? c : null; };
const canaF = c => c.k==="elige" ? "elige" : c.hasta>Date.now() ? "desc" : "vuelve";

/* ---------- teletrabajar juntas: llamada y respuesta ---------- */
const respDe = (q, id) => { const r = (S.teleResp||{})[q]; return r && r.id===id ? r : null; };
function llamada(de){ const l = (S.teleLlama||{})[de]; if(!l || !l.id) return null; const r = respDe(otra(de), l.id); return Date.now() < (r && r.r==="luego" ? r.t+10*MIN : l.t)+45*MIN ? { ...l, de, r } : null; }
const recibida = q => { const l = llamada(otra(q)); return l && (!l.r || l.r.r==="luego") ? l : null; };

/* ---------- cómo está cada una ---------- */
function estado(q){
  const s = sesion(q), e = (S.teleEstado||{})[q], ahora = Date.now();
  if(e && e.k==="reunion" && e.hasta>ahora) return { k:"reunion", hasta:e.hasta };
  if(s){ if(s.pausa) return { k:"pausa", s }; const d = donde(s); return d.k==="f" ? { k:"foco", s, hasta:ahora+d.rest } : { k:"descanso", s, hasta:ahora+d.rest }; }
  const c = cana(q); if(c && c.k==="desc") return c.hasta>ahora ? { k:"descanso", hasta:c.hasta } : { k:"tarde" };
  if(e && e.k==="libre" && e.hasta>ahora) return { k:"libre", hasta:e.hasta };
  return { k:"fuera" };
}
const ocupadaQ = q => ["foco","reunion"].includes(estado(q).k);
const LUZ = { foco:["#f0508c","Concentrada"], reunion:["#e5484d","En una reunión, no entrar"], descanso:["#2fb37a","Descansando"], pausa:["#f2a93b","En pausa"], libre:["#2fb37a","Ven cuando quieras"], tarde:["#e5484d","Se le ha acabado el descanso"], fuera:["#b9aec7","Sin trabajar"] };
const textoEstado = e => LUZ[e.k][1] + (e.hasta && e.k!=="libre" ? ` hasta las ${hora(e.hasta)}` : "");
/* El trabajo de una nunca interrumpe a la otra: si está concentrada o reunida, no se manda nada */
const avisa2 = (o, t, c) => { try{ return window.avisarA && avisarA(o, t, c, "./?v=teletrabajo", "tt-juntas"); }catch(e){} }; // lo de estar juntas llega siempre: es lo que está esperando
const avisa = (o, ...a) => { try{ if(!ocupadaQ(o)) window.avisarA && avisarA(o, ...a, "./?v=teletrabajo", "tt-otra"); }catch(e){} };

/* ---------- avisos al minuto (móvil bloqueado) ---------- */
const SERV = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
let relojOK = null, relojN = 0;
const conAvisos = ()=>{ try{ return !!SERV && window.estadoNotificaciones()==="activo"; }catch(e){ return false; } };
function programa(huye){ // huye = momento en que se ha salido de la app con la guardia puesta
  const q = yoQ(), s = q && sesion(q), c = q && cana(q), e = q && (S.teleEstado||{})[q], l = [], ahora = Date.now(); if(!q) return; const o = otra(q);
  const pon = (t, k, x, mas) => { if(t>ahora) l.push({ t, ...grito(k, { q, o, ...x }), ...mas }); };
  if(s && !s.pausa){ let t = s.ini + (s.pausado||0); const fs = fases(s);
    fs.forEach((f,i)=>{ t += f.m*MIN; const g = fs[i+1]; if(t<=ahora) return;
      if(g) pon(t, g.k==="d"?"ronda":"arriba", { m:hm(g.m), h:hora(t+g.m*MIN) });
      else if(s.mini) pon(t, "mini"); else if(!s.cana) pon(t, "fin");
      else { if(s.modo==="dormido" && f.m>=45){ pon(t-f.m*MIN/2, "mitad", { m:hm(f.m/2) }); pon(t-5*MIN, "esprint"); } pon(t, "elige", { m:hm(f.m) }); pon(t+5*MIN, "elige2"); pon(t+15*MIN, "elige2"); } });
    if(huye){ const d = donde(s); [15e3,MIN,3*MIN,6*MIN,10*MIN].forEach((x,i)=>{ if(x>=d.rest) return; pon(huye+x, i?"huye2":"huye", { m:hm(x/MIN) }); if(!i) pon(huye+x, "chivata", {}, { para:o, tag:"tt-esc" }); }); } }
  if(s && s.pausa && s.cana) [5,10,20].forEach(m=>pon(s.pausa+m*MIN, "pausa", { m:hm(m) }));
  if(c && c.k==="elige") [5,15].forEach(m=>pon(c.t+m*MIN, "elige2"));
  if(c && c.k==="desc"){ if(c.hasta-c.ini>=4*MIN) pon(c.hasta-MIN, "casi"); pon(c.hasta, "arriba"); [2,5,10].forEach(m=>pon(c.hasta+m*MIN, "tarde", { m:hm(m) })); pon(c.hasta+5*MIN, "chivataT", {}, { para:o, tag:"tt-esc" }); }
  const li = !s && recibida(q); if(li && li.r) pon(li.r.t+10*MIN, "luego2");
  if(e && e.k==="reunion" && e.hasta>ahora) l.push({ t:e.hasta, titulo:"🎧 Reunión terminada", cuerpo:"Estírate un minuto antes de seguir" });
  if(!conAvisos()){ relojOK = false; return; }
  const n = ++relojN;
  fetch(SERV+"/reloj", { method:"POST", headers:{"Content-Type":"application/json"}, keepalive:true, body:JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", quien:q, avisos:l, v:ahora }) })
    .then(r=>r.ok, ()=>false).then(ok=>{ if(n!==relojN) return; const antes = relojOK; relojOK = ok; if(antes!==ok) capa(true); });
}
async function quitaAvisos(){ try{ const r = await navigator.serviceWorker.ready; (await r.getNotifications({ tag:"tt-reloj" })).forEach(n=>n.close()); }catch(e){} }

/* ---------- la entrenadora: grita, pero hace gracia ---------- */
const GRITOS = {
  huye:[["📣 ¡EH! ¿ADÓNDE VAS?","¡A la silla! ¡Que no he pitado el descanso!"],["🚨 ¡FUERA DE JUEGO!","Suelta esa app despacito y vuelve con las manos en alto"],["📣 ¡QUIETA AHÍ!","¿Quién te ha dicho que pares? ¡Yo no he sido!"],["🥊 ¡TE HE VISTO!","Tengo ojos en la nuca y uno en tu móvil. ¡Vuelve!"],["📣 ¡QUE TE ESCAPAS!","Instagram no te va a pagar la nómina. ¡Dentro!"],["🚨 ¡ALTO AHÍ, CAMPEONA!","Las medallas no se ganan mirando vídeos de gatos"]],
  huye2:[["📣 ¡{m} FUERA!","¡Mi abuela vuelve antes, y se para a hablar con todo el mundo!"],["🥵 ¿SIGUES AHÍ FUERA?","{m} ya. ¡El trabajo no se hace solo!"],["📣 ¡QUE VUELVAS!","{m} sin verte. Estoy a punto de llamar a {o}"],["😤 ¡{m} DE PASEO!","¿Te traigo una sombrilla también? ¡A trabajar!"]],
  chivata:[["🚨 ¡{q} SE HA ESCAPADO!","¡Se ha salido de la app en plena tanda! Grítale tú, que a mí no me hace caso"],["📣 ¡FUGA EN EL DESPACHO!","{q} ha saltado la valla. ¡A por ella!"],["👀 ¡PILLADA {q}!","Está fuera de la app y el reloj sigue corriendo. Tú verás"]],
  elige:[["🏆 ¡TOMA YA, {m}!","¡Eso es una tanda! Entra y dime cuánto descanso quieres"],["🥇 ¡TIEMPO! ¡QUÉ BESTIA!","{m} del tirón. Agua, y dime cuánto paras"],["🔔 ¡CAMPANA!","{m} y sigues en pie. ¿Cuánto descanso quieres?"]],
  elige2:[["📣 ¿Y EL DESCANSO?","¡O lo eliges o seguimos! Descansar sin reloj es fugarse"],["😤 ¡QUE NO ME HAS CONTESTADO!","¿5, 10, 15? ¡Decídete, que se me enfría el silbato!"]],
  arriba:[["📣 ¡ARRIBA, QUE SE ACABÓ!","¡A la silla! La siguiente tanda no se hace sola"],["🥊 ¡SEGUNDO ASALTO!","¡Suelta la galleta y vuelve al ring!"],["🔥 ¡VAMOS, VAMOS, VAMOS!","¡Descanso terminado! ¡Quiero ver esas teclas echando humo!"],["📣 ¡SE ACABÓ EL RECREO!","¡Culo en la silla y cara de campeona!"]],
  tarde:[["😡 ¡{m} TARDE!","¿Eso es un descanso o una mudanza? ¡Vuelve!"],["📣 ¡TE ESTOY ESPERANDO!","{m} aquí de pie con el silbato. ¡Con el silbato!"],["🥵 ¡{m} DE MÁS!","¡El sofá no es tu amigo! ¡El sofá es el rival!"]],
  chivataT:[["📣 ¡{q} NO VUELVE!","Se le acabó el descanso hace 5 min. ¡Sácala del sofá!"],["🛋️ ¡RESCATE EN EL SOFÁ!","{q} lleva 5 min de más. Ve y tráela a la silla"]],
  ronda:[["☕ ¡DESCANSO DE {m}!","¡Agua y estira! A las {h} te quiero aquí. Ni un minuto más"],["🔔 ¡CAMPANA! {m}","¡Suelta el teclado, respira y vuelve a las {h}!"]],
  pausa:[["📣 ¡{m} EN PAUSA!","¿Era una pausa o te has jubilado? ¡Dale a seguir!"]],
  mini:[["🌱 ¡CINCO HECHOS!","¡Ya has calentado! ¿Y ahora vas a parar? ¡Venga, 20 más!"]],
  fin:[["🏁 ¡META! ¡QUÉ TÍA!","Entra, apunta dónde te quedas y a presumir"]],
  llama:[["📣 ¡{q} TE LLAMA A FILAS!","{m} de teletrabajo juntas. ¡Entra y di que sí, campeona!"],["🥊 ¡{q} BUSCA COMPAÑERA!","¡{m} codo con codo! Coge el portátil y dale a «¡Voy!»"],["📣 ¡EQUIPO, A LA MESA!","{q} ya está calentando. {m} juntas. ¿Vienes o te traigo?"]],
  si:[["🔥 ¡{q} DICE QUE SÍ!","¡El reloj ya corre! ¡Entra, que empezáis a la vez!"]],
  luego:[["⏳ {q}: ¡DIEZ MINUTOS Y VOY!","Se lo he apuntado. Y yo no olvido"]],
  no:[["🙅 {q} AHORA NO PUEDE","¡Pues calienta tú, y luego la llamamos otra vez!"]],
  luego2:[["⏰ ¡YA HAN PASADO LOS DIEZ!","¡{o} te está esperando en la mesa! ¡Corre!"]],
  casi:[["⏱️ ¡60 SEGUNDOS!","¡Ve volviendo! A cero te quiero SENTADA, no levantándote"],["📣 ¡ÚLTIMO MINUTO DE DESCANSO!","¡Suelta eso, sea lo que sea! ¡A la silla!"]],
  mitad:[["🔥 ¡MITAD!","¡{m} hechos y {m} por delante! ¡NI SE TE OCURRA AFLOJAR!"]],
  esprint:[["🏃‍♀️ ¡ESPRINT FINAL!","¡Cinco minutos! ¡Todo lo que te quede, AHORA!"]],
  adelanta:[["😱 ¡{q} TE HA ADELANTADO!","Lleva {m} hoy. ¿Lo vas a permitir? ¡PUES A LA SILLA!"],["🏁 ¡{q} VA GANANDO!","{m} hoy. ¡Y tú ahí, tan tranquila!"]],
  meta:[["🏆 ¡{q} HA CUMPLIDO SU META!","{m} hoy. ¡Aplausos, y luego supérala!"]],
  mano:[["📣 ¡{q} TE ESTÁ GRITANDO!","¡QUE VUELVAS A LA SILLA! (Lo dice con amor, pero lo dice)"],["🥊 ¡ORDEN DIRECTA DE {q}!","¡Arriba, campeona! ¡La esperan en el despacho!"]]
};
const grito = (k, x) => { const [a,b] = GRITOS[k][(Math.random()*GRITOS[k].length)|0], f = t => t.replace(/\{(\w)\}/g, (_,c)=>x[c]??""); return { titulo:f(a), cuerpo:f(b) }; };
const VOCES = { elige:["¡ESO es una tanda! ¿Cuánto paras?","¡BESTIA! Agua y dime cuánto descansas","¡Así se suda la camiseta!"], vuelve:["¡ARRIBA! ¡A LA SILLA!","¡SUELTA LA GALLETA!","¡SE ACABÓ EL RECREO!","¡QUIERO TECLAS ECHANDO HUMO!"],
  salida:["¡VAMOS, VAMOS, VAMOS!","¡Móvil quieto y manos al teclado!","¡Desde ya, que no estamos de visita!"], medio:["¡NO PARES AHORA!","¡Más ritmo en esas teclas!","¡Que te estoy viendo! 👀","¿Eso es todo? ¡Yo sé que hay más!","¡Tú puedes con esto y con tres más!","¡Espalda recta y a por ello!","¡Aquí no se viene a mirar por la ventana!","¡Venga, venga, venga!"], fuerte:["¡YA HUELE A META!","¡Ahora es cuando se gana!","¡No me aflojes, que te conozco!"], esprint:["¡ESPRINT! ¡TODO LO QUE TENGAS!","¡NO MIRES EL RELOJ! ¡DALE!","¡ÚLTIMA RECTA, CAMPEONA!"] };
const NIVELES = ["CALENTANDO","EN FORMA","BESTIA","MÁQUINA","LEYENDA"], nivel = n => NIVELES[Math.min(NIVELES.length, n||1)-1];
const brava = s => s && s.modo!=="comp"; // Compañera es para el día que se quiera calma
const alAzar = l => l[(Math.random()*l.length)|0];

/* ---------- textos ---------- */
const CONSEJOS = ["Bebe un vaso de agua","Mira por la ventana, lejos","Sube y baja los hombros diez veces","Levántate y da una vuelta por casa","Abre la ventana un minuto","Estira el cuello, despacio","Cierra los ojos y respira hondo tres veces","Come algo si no te acuerdas de la última vez"];
const consejo = i => CONSEJOS[(new Date().getDate()*3+i) % CONSEJOS.length];
const GESTOS = [[/informe|memoria|tfm|trabajo|redact|escrib|texto|document|articulo/,["Abrir el documento","Escribir el título","Escribir una frase mala"]],[/correo|mail|email|respond/,["Abrir el correo","Contestar solo al primero"]],[/estudi|exam|leer|tema|curso|clase/,["Abrir los apuntes por la página","Leer un párrafo"]],[/llam|telefono|cita con/,["Buscar el número","Apuntar qué voy a decir"]],[/present|diapo|slides/,["Abrir la presentación","Hacer solo la portada"]],[/excel|factur|cuentas|datos|tabla/,["Abrir el archivo","Rellenar la primera fila"]],[/codig|program|web|app|bug/,["Abrir el proyecto","Leer dónde me quedé"]]];
const sinT = t => String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const gestos = t => (GESTOS.find(g=>g[0].test(sinT(t)))||[0,["Abrir lo que necesito","Poner el título","Hacer solo una línea"]])[1];
const ANIMOS = ["Estoy aquí a tu lado","A tu ritmo","Una cosa cada vez","Vas bien","Yo sigo contigo"];
const CARINOS = [["💋","un beso"],["🫂","un abrazo"],["☕","un café a medias"],["💪","ánimo"]];

/* ---------- guardia (el modo de antes, para quien lo elija) ---------- */
const CARAS = { vigila:["normal","🔍",["¡Venga, venga, venga! 📣","¡No pares ahora!","¡Que te estoy viendo! 👀","¡Más ritmo en esas teclas!","¡Respira y dale!"]], senala:["normal","☝️",["¡De aquí no sale nadie! ☝️","¡Vuelve a la tarea, campeona!"]], orgullosa:["celebra","✨",["¡Así se hace! 🥹","¡Qué máquina!"]], enfadada:["triste","💢",["¡¿Dónde estabas?! 😠","¡Diez flexiones! …bueno, mejor trabaja","¡Eso ha sido tarjeta amarilla!"]] };
let cara = "vigila", frase = "", caraHasta = 0;
function ponCara(c, ms, f){ cara = c; const l = CARAS[c][2]; frase = f || l[(Math.random()*l.length)|0]; caraHasta = Date.now()+(ms||25000); }
const GESTO = { vigila:"vigila", senala:"grita", orgullosa:"contenta", enfadada:"grita" };
const guardia = q => `<div class="tt-g ${cara}">${ttEntrenadora(q, GESTO[cara])}<span class="tt-boc">${esc(frase)}</span></div>`;
/* Cartelón a pantalla completa. No recibe toques, así que nunca estorba */
function flash(t, sub, cls, ms){ document.getElementById("ttFlash")?.remove(); document.body.insertAdjacentHTML("beforeend", `<div id="ttFlash" class="${cls||""}" role="status"><b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:""}</div>`); const e = document.getElementById("ttFlash"); setTimeout(()=>e.remove(), ms||1900); }
function salida(txt){ let n = 3; const da = ()=>{ if(!mia()) return; if(n){ flash(String(n), n===3?txt||"¡Preparada!":n===2?"¡Lista!":"", "num", 960); sonar("tic"); n--; setTimeout(da, 900); } else { flash("¡DALE!", "", "ya", 1000); sonar("silbato"); } }; da(); }
const TARJETA = n => n>1 ? ["¡TARJETA ROJA!","roja"] : ["¡TARJETA AMARILLA!","amarilla"], castigo = n => Math.min(6, 2*(n||0)), tarjetas = n => n ? n>3 ? "🟥×"+(n-1) : n===1 ? "🟨" : "🟨"+"🟥".repeat(n-1) : "";
const LSAL = "vachi-tele-sal";
function vuelve(){ // ¿se ha ido más de 15 s con la guardia puesta?
  let sal = null; try{ sal = JSON.parse(localStorage.getItem(LSAL)); localStorage.removeItem(LSAL); }catch(e){}
  const q = yoQ(), s = q && sesion(q); if(!sal || !s || sal.id!==s.id || s.modo!=="guardia" || s.pausa) return;
  const d = donde(s, sal.t), fuera = Math.min(Date.now()-sal.t, d ? d.rest : 0); if(!d || d.k!=="f" || fuera<=15000) return; // solo cuenta lo que faltó de ese foco
  s.esc = (s.esc||0)+1; ponCara("enfadada", 9000); if(s.cana){ const [a,b] = TARJETA(s.esc); flash(a, `Escapada número ${s.esc}. Tu descanso baja ${castigo(s.esc)} minutos`, b, 2600); sonar("bocina"); } else sonar("error"); const m = Math.round(fuera/MIN);
  if(!sal.srv) try{ const g = grito("chivata", { q, o:otra(q) }); window.avisarA && avisarA(otra(q), g.titulo, g.cuerpo, "./?v=teletrabajo", "tt-esc"); }catch(e){} // si el servidor puede, ya se lo ha dicho en el momento
  guardar(); capa(true);
}

/* ---------- lluvia de fondo (solo con la app a la vista) ---------- */
let agua = null;
function lluvia(si){
  if(!si){ if(agua){ try{ agua.g.gain.linearRampToValueAtTime(0, agua.c.currentTime+.6); const a = agua; setTimeout(()=>a.c.close(), 800); }catch(e){} agua = null; } return; }
  if(agua) return; try{ const A = window.AudioContext||window.webkitAudioContext, c = new A(), n = c.sampleRate*6, b = c.createBuffer(2, n, c.sampleRate);
    for(let k=0;k<2;k++){ const d = b.getChannelData(k); let p = [0,0,0]; for(let i=0;i<n;i++){ const w = Math.random()*2-1; p[0] = .99765*p[0]+w*.099; p[1] = .963*p[1]+w*.2965; p[2] = .57*p[2]+w*1.0527; d[i] = (p[0]+p[1]+p[2]+w*.1848)*.09; }
      const z = c.sampleRate*.4|0; for(let i=0;i<z;i++){ const x = i/z; d[i] = d[i]*Math.sqrt(x)+d[n-z+i]*Math.sqrt(1-x); } }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = 5.6; f.type = "lowpass"; f.frequency.value = 5200; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.35, c.currentTime+1.5);
    s.connect(f).connect(g).connect(c.destination); s.start(); c.resume(); agua = { c, g }; }catch(e){ agua = null; }
}

/* ---------- pantalla despierta ---------- */
let wake = null;
async function despierta(si){
  try{ if(!si){ const w = wake; wake = null; w && await w.release(); return; }
    if(wake || document.hidden || !("wakeLock" in navigator)) return; wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", ()=>{ wake = null; }); }catch(e){}
}

/* ---------- la capa (#tt) ---------- */
let abierta = false, panel = null, claveCapa = "", reglaMant = null;
const mia = ()=> { const q = yoQ(); return q ? sesion(q) : null; };
const encerrada = s => s && s.modo==="guardia" && !s.pausa && donde(s)?.k==="f";
function abre(){
  if(!mia() && !panel && !cana(yoQ())) return;
  if(!document.getElementById("tt")){
    document.body.insertAdjacentHTML("beforeend", `<div class="tt" id="tt" role="dialog" aria-label="Teletrabajo"></div>`); document.body.classList.add("pl-abierto");
    try{ history.pushState({tt:1}, ""); }catch(e){} addEventListener("popstate", atras);
  }
  abierta = true; capa(true); barra();
}
function atras(){
  if(!abierta) return;
  if(encerrada(mia()) && !panel){ try{ history.pushState({tt:1}, ""); }catch(e){} ponCara("senala", 6000); capa(true); return; }
  if(panel){ listo(true); return; } quita();
}
function quita(){ abierta = false; claveCapa = ""; removeEventListener("popstate", atras); document.getElementById("tt")?.remove(); document.body.classList.remove("pl-abierto"); lluvia(false); if(!mia()) despierta(false); barra(); }
function esconde(luego){ // por botón: se quita la capa y también su paso del historial
  const h = history.state && history.state.tt; quita(); if(!h){ luego && luego(); return; }
  let ya = false; const f = ()=>{ if(ya) return; ya = true; removeEventListener("popstate", f); luego && luego(); }; addEventListener("popstate", f); try{ history.back(); }catch(e){ f(); } setTimeout(f, 400);
}
const horas = ()=>{ const t = S.teleTot||{}; return (total("Vale")+total("Achi"))/60; };
function total(q){ return Math.max((S.teleTot||{})[q]||0, lista("teleLog").filter(r=>r.q===q).reduce((a,r)=>a+(r.min||0),0)); }
const escena = ()=> ttDespacho({ Vale:estado("Vale").k.replace("tarde","fuera"), Achi:estado("Achi").k.replace("tarde","fuera") }, horas());
const ico = { pausa:'<path d="M8 5v14M16 5v14"/>', sigue:'<path d="M8 5l11 7-11 7z"/>', aparca:'<path d="M6 3h12v18l-6-4-6 4z"/>', taza:'<path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 3v2M12 3v2"/>', lluvia:'<path d="M7 15a4 4 0 0 1 .5-8A5 5 0 0 1 17 8a3.500 3.500 0 0 1 0 7M8 18l-1 3M12 17l-1 3M16 18l-1 3"/>', baja:'<path d="M6 9l6 6 6-6"/>', grito:'<path d="M4 10v4h4l9 5V5L8 10zM20 9v6"/>', cama:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>' };
const bot = (k, t, on, act) => `<button class="tt-b${act?" on":""}" onclick="${on}"${act!=null?` aria-pressed="${!!act}"`:""}><svg viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg><span>${t}</span></button>`;

function capa(todo){
  const el = document.getElementById("tt"); if(!el || !abierta) return; const q = yoQ(), s = mia(), o = q && otra(q);
  if(panel){ if(claveCapa!=="panel"||todo==="panel"){ claveCapa = "panel"; el.className = "tt tt-dia"; el.innerHTML = panelHTML(); el.scrollTop = 0; } return; }
  if(!s){ const c = q && cana(q); c ? capaCana(el, c, q, o, todo===true) : quita(); return; }
  const d = donde(s), eo = estado(o), R = 112, C = 2*Math.PI*R, k = [s.id,d.i,!!s.pausa,s.tl,eo.k,eo.hasta?Math.round(eo.hasta/MIN):0,s.esc,relojOK,PREF().lluvia,s.modo==="guardia"?cara+frase:"",(S.telePark||[]).length,cafe()?.t?1:0,JSON.stringify(llamada(q))].join("|");
  if(k!==claveCapa || todo===true){ claveCapa = k;
    const le = llamada(q), f = d.k==="f", g = s.modo==="guardia" && f && !s.pausa, z = s.modo==="dormido" && f && !s.pausa, c = f && !s.pausa && cafe();
    const br = brava(s), jt = f && !s.pausa && eo.k==="foco"; el.className = "tt"+(f?"":" tt-desc")+(s.pausa?" tt-enpausa":"")+(z?" tt-dorm":"")+(br&&f&&!z?" tt-brava":"");
    el.innerHTML = `<div class="tt-top"><span>${s.pausa?"En pausa":f?(d.de>1?`Ronda ${d.n} de ${d.de}`:s.cana?`Tanda ${s.n||1} · ${nivel(s.n)}`:s.mini?"Solo 5 minutos":"Concentrada"):"Descanso"}</span>${g?`<span class="tt-esc">${s.esc?tarjetas(s.esc):"Tanda limpia"}</span>`:`<button class="tt-min" onclick="TTesconder()">Ver Vachi <svg viewBox="0 0 24 24" aria-hidden="true">${ico.baja}</svg></button>`}</div>
      ${g?guardia(o):`<div class="tt-esce">${escena()}</div>`}
      <div class="tt-linea-o"><i style="background:${LUZ[eo.k][0]}"></i>${o}: ${textoEstado(eo).toLowerCase()}${f&&!s.pausa&&eo.k==="fuera"?le?` · ${entrega[le.id]==="movil"?"no le llega el aviso":le.r&&le.r.r==="no"?"ahora no puede":"llamada"}`:` <button class="tt-txt" onclick="TTjuntarse()">Llamarla</button>`:""}</div>
      <div class="tt-reloj"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="${R}" class="tt-fondo"/><circle id="ttArco" cx="130" cy="130" r="${R}" class="tt-arco" stroke-dasharray="${C}"/></svg>
        <div class="tt-num"><b id="ttT"></b><em>${s.pausa?"el reloj te espera":`hasta las ${hora(Date.now()+d.rest)}`}</em></div></div>
      <div class="tt-que">${s.pausa?br?`<b>¿Y esta pausa?</b><small>Lo justo. ¡Te cuento los minutos!</small>`:`<b>Sin prisa</b><small>Vuelve cuando puedas. Nadie se entera.</small>`:f?`<b>${esc(s.paso||s.tarea||(br?"¡A por ello!":0)||ANIMOS[(new Date().getMinutes()+d.i)%ANIMOS.length])}</b>${s.paso&&s.tarea?`<small>${esc(s.tarea)}</small>`:""}`:`<b>${consejo(d.i-1)}</b><small>Luego: ${esc(s.paso||s.tarea||"otra ronda")}</small>`}</div>
      ${z?`<div class="tt-nota">${relojOK===false?`Hoy no puedo avisarte con el móvil bloqueado, así que dejo la pantalla encendida.${conAvisos()||!SERV?"":` <button class="tt-txt" onclick="activarNotificaciones()">Activar los avisos</button>`}`:"Bloquea el móvil y déjalo boca abajo. Te aviso cuando acabe."}</div>`:""}
      ${c?`<button class="tt-cafe" onclick="TTcafe()">☕ Descansar a la vez que ${o}, a las ${hora(c.t)}</button>`:""}
      <div class="tt-pie"><div class="tt-bs">${s.pausa?bot("sigue","Volver","TTpausa()"):f?bot("pausa","Pausa","TTpausa()")+bot("aparca","Aparcar","TTaparcar()")+(d.sig?bot("taza","Descanso","TTsalta()"):"")+(jt?bot("grito","¡Dale!","TTdale()"):"")+bot("lluvia","Lluvia","TTlluvia()",PREF().lluvia):bot("sigue","Seguir ya","TTsalta()")+bot("taza","5 min más","TTmas()")+bot("aparca","Aparcar","TTaparcar()")}</div>
        <button class="tt-dejo" id="ttDejo">${g?s.cana?"Mantén para rendirte":"Mantén para dejarlo aquí":"Lo dejo aquí"}</button></div>`;
    const b = document.getElementById("ttDejo"); clearInterval(reglaMant);
    if(!g) b.onclick = ()=>acabar(false);
    else { let t0 = 0; const suelta = ()=>{ clearInterval(reglaMant); b.style.setProperty("--p","0%"); };
      b.addEventListener("pointerdown", e=>{ e.preventDefault(); t0 = Date.now(); clearInterval(reglaMant); reglaMant = setInterval(()=>{ const x = Math.min(1,(Date.now()-t0)/2000); b.style.setProperty("--p",(x*100)+"%"); if(x>=1){ suelta(); s.cana ? rendirse() : acabar(false); } }, 50); });
      ["pointerup","pointerleave","pointercancel"].forEach(v=>b.addEventListener(v, suelta)); }
  }
  const t = document.getElementById("ttT"), a = document.getElementById("ttArco"); if(t){ t.textContent = mmss(d.rest); t.classList.toggle("largo", t.textContent.length>5); } if(a) a.setAttribute("stroke-dashoffset", C*Math.min(1, d.va/(d.m*MIN)));
  if(el.classList.contains("tt-brava")){ const x = Math.min(1, d.va/(d.m*MIN)), sp = d.rest<=Math.min(5*MIN, d.m*MIN*.2), r = Math.ceil(d.rest/1000); el.style.setProperty("--calor", (.08+x*.92).toFixed(3)); el.classList.toggle("tt-esprint", sp);
    if(sp && !s.mini && sprint!==s.id+d.i){ sprint = s.id+d.i; if(!document.hidden && r>12){ flash("¡ESPRINT FINAL!", "Todo lo que te quede, ahora", "ya", 2000); sonar("silbato"); ponCara("orgullosa", 20000, alAzar(VOCES.esprint)); } }
    if(r<=10 && r>0 && tic!==r){ tic = r; flash(String(r), "", "num", 900); sonar("tic"); } } else tic = 0;
}
let sprint = "", tic = 0;
function rendirse(){ const s = mia(), d = s && donde(s); if(!d) return; window._ttRinde = ()=>{ cerrar(); if(mia()) acabar(false); };
  abrir(`<div class="tt-llega"><h3>¿TE RINDES?</h3><p style="margin:0 0 12px">Quedan ${mmss(d.rest)}. ${otra(yoQ())} no se lo va a creer.</p><button class="tt-go" onclick="cerrar()">¡NI HABLAR! Sigo</button><button class="ghost" style="width:100%;margin-top:6px" onclick="_ttRinde()">Me rindo</button></div>`); }
let daleT = 0; const DALES = ["¡VENGA YA!","¡MÁS RÁPIDO!","¡DALE, DALE, DALE!","¡A ESE TECLADO LE FALTA CAÑA!","¡TE VOY GANANDO!","¡QUÉ MÁQUINA ERES!"];
window.TTdale = ()=>{ const q = yoQ(); if(Date.now()-daleT<8000){ toast("¡Deja que coja aire! 😮‍💨"); return; } daleT = Date.now(); const x = alAzar(DALES); mapa("teleGrito")[q] = { id:uid(), t:Date.now(), x }; guardar(); sonar("silbato"); toast(`📣 A ${otra(q)}: ${x}`); };
let visto = "", escO = ""; // lo que pasa en la mesa de al lado, en grande
function mesaDeAlLado(q){ const o = otra(q), s = sesion(q), so = sesion(o), g = (S.teleGrito||{})[o]; if(document.hidden) return;
  if(g && g.id!==visto){ const era = visto; visto = g.id; if(s && Date.now()-g.t<45e3 && (era || Date.now()-g.t<15e3)){ flash(g.x, `Te lo grita ${o}`, "ya", 2400); sonar("silbato"); vibra(); } }
  const k = so ? so.id+"|"+(so.esc||0) : ""; if(k!==escO){ const a = escO.split("|"); escO = k; if(so && a[0]===so.id && (so.esc||0)>+a[1] && s && abierta){ const [t,c] = TARJETA(so.esc); flash(t, `¡${o} se ha escapado! Tú, a lo tuyo`, c, 2400); } } }

/* ---------- entre tandas: cuánto descanso y otra vez a la silla ---------- */
let voz = "";
function capaCana(el, c, q, o, todo){
  const f = canaF(c), R = 112, C = 2*Math.PI*R, eo = estado(o), so = sesion(o), co = cana(o), con = f==="elige" && co && co.k==="desc" && co.hasta-Date.now()>2*MIN ? co.hasta : 0;
  const k = ["cana",f,c.t,c.hasta,c.mas,eo.k,con,so?.id,c.min,c.hecho].join("|");
  if(k!==claveCapa || todo){ if(claveCapa.split("|")[1]!==f || !voz) voz = f==="desc" ? "" : VOCES[f][(Math.random()*VOCES[f].length)|0]; claveCapa = k;
    const x = c.cid && cosas(q).find(z=>z.id===c.cid), sug = c.m>=90?20:c.m>=50?10:5, m = c.m||60, cab = `<div class="tt-top"><span>${f==="desc"?"Descanso":f==="elige"?"¡Tiempo!":"Se acabó el descanso"}</span><button class="tt-min" onclick="TTesconder()">Ver Vachi <svg viewBox="0 0 24 24" aria-hidden="true">${ico.baja}</svg></button></div>`;
    const cs = castigo(c.esc), desc = [...new Set([5,10,15,20,30].map(n=>Math.max(3,n-cs)))], sg = Math.max(3,sug-cs);
    const cara0 = cara, fr0 = frase; cara = f==="vuelve"?"enfadada":"orgullosa"; frase = voz; const coach = f==="desc" ? "" : guardia(o); cara = cara0; frase = fr0;
    const linea = `<div class="tt-linea-o"><i style="background:${LUZ[eo.k][0]}"></i>${o}: ${textoEstado(eo).toLowerCase()}</div>`, fuera = `<button class="tt-dejo" onclick="TTcanaFin()">Por hoy basta</button>`;
    el.className = "tt"+(f==="desc"?" tt-desc":f==="vuelve"?" tt-brava tt-furia":""); if(f==="vuelve") el.style.setProperty("--calor", 1);
    el.innerHTML = cab + (f==="desc" ? `<div class="tt-esce">${escena()}</div>${linea}
      <div class="tt-reloj"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="${R}" class="tt-fondo"/><circle id="ttArco" cx="130" cy="130" r="${R}" class="tt-arco" stroke-dasharray="${C}"/></svg><div class="tt-num"><b id="ttT"></b><em>hasta las ${hora(c.hasta)}</em></div></div>
      <div class="tt-que"><b>${consejo(c.n||1)}</b><small>Luego, otra tanda. Yo te aviso.</small></div><div class="tt-pie"><div class="tt-bs">${bot("sigue","Volver ya",`TTcanaSigue(${m})`)}${bot("aparca","Aparcar","TTaparcar()")}</div>${fuera}</div>`
    : f==="elige" ? `${coach}${linea}<div class="tt-que tt-q2"><b>${c.min?`${hm(c.min)} de trabajo`:"Tanda terminada"}</b><small>Tanda ${c.n||1} · ${nivel(c.n)}${c.acum>c.min?` · ${hm(c.acum)} en total`:""}${c.f?` · +${c.f} ${c.f>1?"fichas":"ficha"}`:""}${c.esc?` · ${tarjetas(c.esc)}`:""}</small>${c.tarde&&c.min?`<button class="tt-txt" onclick="TTnoCuenta()">No cuenta, lo dejé antes</button>`:""}</div>
      ${x?hecha(x)?`<div class="tt-chk si"><i></i>${esc(x.t)}, terminado</div>`:`<button class="tt-chk" onclick="TThecha('${x.id}');TTabrir()"><i></i>¿Has terminado «${esc(x.t)}»?</button>`:c.tarea?c.hecho?`<div class="tt-chk si"><i></i>${esc(c.tarea)}, ¡HECHO!</div>`:`<button class="tt-chk" onclick="TTlogro()"><i></i>¿«${esc(c.tarea)}» está HECHO?</button>`:""}
      <h2 class="tt-preg">¿Cuánto descanso quieres?</h2>${cs?`<div class="tt-nota">${tarjetas(c.esc)} Te he quitado ${cs} min por escaparte.</div>`:""}<div class="tt-elige" style="grid-template-columns:repeat(${desc.length},1fr)">${desc.map(n=>`<button class="${n===sg?"on":""}" onclick="TTcanaDesc(${n})"><b>${n}</b>min</button>`).join("")}</div>
      ${con?`<button class="tt-cafe" onclick="TTcanaDesc(0,${con})">☕ Hasta las ${hora(con)}, a la vez que ${o}</button>`:so&&so.par===c.par?`<button class="tt-cafe" onclick="TTcanaCon()">🪑 ${o} ya ha seguido. Sentarme con ella</button>`:""}<div class="tt-pie"><button class="tt-cafe" onclick="TTcanaSigue(${m})">🔥 Sin descanso, otra de ${hm(m)}</button>${fuera}</div>`
    : `${coach}${linea}<div class="tt-que tt-q2"><b>¡Venga, otra tanda!</b><small id="ttTarde"></small></div>
      <button class="tt-go tt-otra" onclick="TTcanaSigue(${m})">Otra de ${hm(m)}</button><div class="tt-elige tt-e4">${[25,45,60,90,120].filter(n=>n!==m).slice(0,4).map(n=>`<button onclick="TTcanaSigue(${n})"><b>${n<60?n:String(n/60).replace(".",",")}</b>${n<60?"min":"h"}</button>`).join("")}</div>
      ${so?`<button class="tt-cafe" onclick="TTcanaCon()">🪑 Sentarme con ${o}, hasta las ${hora(finDe(so))}</button>`:""}<div class="tt-pie">${c.mas?`<div class="tt-nota">Los 5 de propina ya los has gastado.</div>`:`<button class="tt-cafe" onclick="TTcanaMas()">5 min más, y ni uno más</button>`}${fuera}</div>`);
  }
  if(f==="desc"){ const r = c.hasta-Date.now(), al = r<=MIN; if(al!==el.classList.contains("tt-alarma")){ el.classList.toggle("tt-alarma", al); if(al){ const b = el.querySelector(".tt-que b"), z = el.querySelector(".tt-que small"); b.textContent = "¡VE VOLVIENDO!"; z.textContent = "A cero te quiero sentada"; if(!document.hidden && c.hasta-c.ini>=2*MIN){ flash("¡60 SEGUNDOS!", "¡A la silla!", "ya", 1800); sonar("silbato"); } } } if(r<=5000 && r>0 && tic!==Math.ceil(r/1000)){ tic = Math.ceil(r/1000); sonar("tic"); } document.getElementById("ttT").textContent = mmss(r); document.getElementById("ttArco").setAttribute("stroke-dashoffset", C*Math.min(1, Math.max(0, 1-r/Math.max(1,c.hasta-c.ini)))); }
  if(f==="vuelve"){ const m = Math.floor((Date.now()-c.hasta)/MIN), t = (m?`Llegas ${hm(m)} tarde. `:"")+(c.paso||c.tarea||"El reloj está listo"), z = document.getElementById("ttTarde"); if(z.textContent!==t) z.textContent = t; }
}
const canaPon = c => { mapa("teleCana")[yoQ()] = c; guardar(); programa(); };
window.TTcanaDesc = (m, hasta) => { const c = cana(yoQ()), n = Date.now(); if(!c) return; hasta = hasta || n+m*MIN; canaPon({ ...c, k:"desc", ini:n, hasta, tarde:false }); faseCana = "desc"; sonar("suave"); capa(true); };
window.TTcanaMas = ()=>{ const c = cana(yoQ()); if(!c || c.mas) return; const n = Date.now(); canaPon({ ...c, ini:n, hasta:n+5*MIN, mas:1 }); faseCana = "desc"; capa(true); toast("¡Cinco! ¡Y los estoy contando! 📣"); };
window.TTlogro = ()=>{ const q = yoQ(), c = cana(q); if(!c || !c.tarea) return; lista("teleHechas").push({ id:c.id+"t", q, t:c.tarea, f:hoy(), est:0, real:c.min||0 }); S.teleHechas = S.teleHechas.slice(-80); canaPon({ ...c, hecho:1 }); sonar("exito"); flash("¡HECHO!", c.tarea, "ya", 1600); capa(true); };
function canaTarea(c){ // si lo de antes está terminado, la siguiente de las tres cosas
  const q = yoQ(), x = c.cid && cosas(q).find(z=>z.id===c.cid); if(!c.hecho && (!x || !hecha(x))) return { tarea:c.tarea, paso:c.paso, cid:c.cid }; const s = cosas(q).find(z=>!hecha(z)); return s ? { tarea:s.t, paso:"", cid:s.id } : { tarea:"", paso:"", cid:"" }; }
window.TTcanaSigue = m => { const c = cana(yoQ()); if(!c) return; pon({ m }); empieza({ tl:"f"+m, ...canaTarea(c), cana:true, n:(c.n||1)+1, acum:c.acum||0, par:c.par }); };
window.TTcanaCon = ()=>{ const c = cana(yoQ()), so = sesion(otra(yoQ())); if(!c) return; if(!so){ toast("Acaba de terminar 🌿"); capa(true); return; } empieza({ tl:so.tl||"f"+so.min, ...canaTarea(c), con:so, cana:true, acum:c.acum||0 }); };
window.TTcanaFin = ()=>{ const c = cana(yoQ()); if(!c) return; canaPon(null); panel = { s:{ id:c.id, ini:c.t, tarea:c.tarea, paso:c.paso, cid:c.cid, juntas:c.juntas, cana:true, esc:0 }, min:c.acum||0, f:0, entera:true, cierreT:c.t }; capa("panel"); barra(); };
window.TTcana2 = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } if(ocupadaQ(otra(q))){ toast(`${otra(q)} ya está trabajando. ¡Esa es mi chica! 🥹`); return; } TTgritar(); };
window.TTgritar = ()=>{ const q = yoQ(), g = grito("mano", { q }); try{ window.avisarA && avisarA(otra(q), g.titulo, g.cuerpo, "./?v=teletrabajo", "tt-esc"); }catch(e){} toast(`¡Grito enviado a ${otra(q)}! 📣`); };

/* ---------- teletrabajar juntas ---------- */
const entrega = {}; let llamVista = ""; // entrega[id]: "ok" | "movil" (no está apuntado) | "red"
function llama(m){ const q = yoQ(), o = otra(q), id = uid(); mapa("teleLlama")[q] = { id, m, t:Date.now() }; if((S.teleCierre||{})[q]===hoy()) S.teleCierre[q] = ""; guardar(); sonar("envio");
  const g = grito("llama", { q, m:hm(m) }), p = avisa2(o, g.titulo, g.cuerpo); Promise.resolve(p).then(r=>{ entrega[id] = r && r.falla ? r.falla : r && r.ok ? "ok" : ""; claveCapa = ""; if(vista==="teletrabajo" && !abierta) pintarSeguro(); else capa(true); if(entrega[id]==="movil") toast(`A ${o} no le ha llegado el aviso`, 3500); });
  toast(`📣 Llamando a ${o}…`); if(vista==="teletrabajo") pintar(); capa(true); }
window.TTjuntarse = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } const o = otra(q), s = sesion(q); if(!s && sesion(o)){ TTsentarme(); return; } if(s){ llama(Math.max(1, Math.round(donde(s).rest/MIN))); return; }
  window._ttLl = m => { cerrar(); pon({ m }); llama(m); }; const p = PREF();
  abrir(`<h3 style="margin-top:0">Teletrabajar juntas</h3><p class="muted" style="margin:0 0 10px">Le llega un aviso a ${o}. Cuando diga que sí, el reloj empieza para las dos.</p><div class="tt-gestos tt-tres">${[25,45,60,90,120].map(m=>`<button class="${m===p.m?"on":""}" onclick="_ttLl(${m})">${hm(m)}</button>`).join("")}</div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`); };
window.TTrellama = ()=>{ const l = llamada(yoQ()); llama(l ? l.m : PREF().m); };
window.TTcuelga = ()=>{ mapa("teleLlama")[yoQ()] = null; guardar(); if(vista==="teletrabajo") pintar(); };
window.TTsola = ()=>{ const m = (llamada(yoQ())||PREF()).m; const x = queToca(); empieza({ tl:"f"+m, cana:true, callada:true, par:(S.teleLlama[yoQ()]||{}).id, ...x }); };
const contesta = (l, r) => { mapa("teleResp")[yoQ()] = { id:l.id, r, t:Date.now() }; };
window.TTvoy = ()=>{ const q = yoQ(), l = q && recibida(q); cerrar(); if(!l){ toast("Esa llamada ya ha pasado"); pintar(); return; } const o = otra(q), so = sesion(o), x = queToca(); contesta(l, "si");
  if(so) empieza({ tl:so.tl||"f"+so.min, ...x, con:so, cana:true });
  else { empieza({ tl:"f"+l.m, ...x, cana:true, par:l.id, callada:true }); const g = grito("si", { q }); avisa2(o, g.titulo, g.cuerpo); } };
window.TTluego = ()=>{ const q = yoQ(), l = recibida(q); cerrar(); if(!l) return; contesta(l, "luego"); guardar(); programa(); const g = grito("luego", { q }); avisa2(otra(q), g.titulo, g.cuerpo); toast("Diez minutos. ¡Los cuento! ⏳"); pintar(); };
window.TTahorano = ()=>{ const q = yoQ(), l = recibida(q); cerrar(); if(!l) return; contesta(l, "no"); guardar(); programa(); const g = grito("no", { q }); avisa2(otra(q), g.titulo, g.cuerpo); pintar(); };
const vozLlama = l => l.r && Date.now()>=l.r.t+10*MIN ? "¡Ya han pasado los diez minutos!" : `${hm(l.m)} codo con codo. El reloj empieza para las dos.`;
const botLlama = l => `<button class="tt-go" onclick="TTvoy()">¡Voy!</button><div class="tt-fbs"><button class="tt-sec" onclick="TTluego()">En 10 min</button><button class="tt-sec" onclick="TTahorano()">Ahora no</button></div>`;
function mesaJuntas(q, o, s, so, cn){
  const li = !s && recibida(q), le = llamada(q);
  if(li) return `<div class="tt-llam"><b>📣 ¡${o} te llama!</b><p>${li.r && Date.now()<li.r.t+10*MIN ? `Has dicho que vas a las ${hora(li.r.t+10*MIN)}.` : vozLlama(li)}</p>${botLlama(li)}</div>`;
  if(s || cn) return "";
  if(so) return `<button class="tt-sienta" onclick="TTsentarme()">Teletrabajar con ${o}<small>${so.pausa?"Está en pausa":`Ya está en la mesa. Acabáis a la vez, a las ${hora(finDe(so))}`}</small></button>`;
  if(le){ const r = le.r && le.r.r, e = entrega[le.id];
    return `<div class="tt-llam"><b>${r==="no"?`${o} ahora no puede`:r==="luego"?`${o} viene a las ${hora(le.r.t+10*MIN)}`:`Esperando a ${o}…`}</b><p>${r==="no"?"Puedes empezar tú y llamarla luego.":e==="movil"?`No le ha llegado el aviso: su móvil no está apuntado. Dile que abra Vachi y siga lo que le sale en pantalla.`:e==="red"?"No he podido enviar el aviso. Prueba a llamarla otra vez.":r==="luego"?"En cuanto diga que sí, empezáis a la vez.":`${e==="ok"?"Aviso enviado. ":""}En cuanto diga que sí, empezáis a la vez.`}</p>
      <button class="tt-go" onclick="TTrellama()">📣 Llamarla otra vez</button><div class="tt-fbs"><button class="tt-sec" onclick="TTsola()">Empezar yo</button><button class="tt-sec" onclick="TTcuelga()">Cancelar</button></div></div>`; }
  return `<button class="tt-sienta" onclick="TTjuntarse()">👯 Teletrabajar juntas<small>Llamas a ${o} y empezáis a la vez</small></button>`;
}
function enlaza(q){ // cada segundo: une a las dos sin que nadie toque nada
  if(document.hidden) return; const o = otra(q), s = sesion(q), so = sesion(o), le = llamada(q), li = !s && recibida(q), c = cana(q), co = cana(o);
  if(le && le.r && le.r.r==="si"){ if(s || (so && so.par===le.id)){ S.teleLlama[q] = null; if(!s){ cerrar(); empieza({ tl:so.tl, ...queToca(), con:so, cana:true, callada:true }); toast(`🔥 ¡${o} ya está! Empezáis a la vez`, 3000); } else guardar(); return; } }
  if(c && !s){ const f = canaF(c);
    if(f==="elige" && co && co.k==="desc" && co.par===c.par && co.n===c.n && co.hasta-Date.now()>MIN){ canaPon({ ...c, k:"desc", ini:Date.now(), hasta:co.hasta, tarde:false }); faseCana = "desc"; claveCapa = ""; toast(`☕ ${o} ha elegido el descanso. Volvéis a la vez a las ${hora(co.hasta)}`, 3500); return; }
    if(f==="vuelve" && so && so.par===c.par && so.n===(c.n||1)+1 && so.cana){ TTcanaCon(); toast(`🔥 ¡${o} ya ha empezado! ¡A la silla!`, 3000); return; } }
  if(li){ const k = li.id+(li.r?Date.now()>=li.r.t+10*MIN?"|b":"|a":""); if(k===llamVista) return; if(k.endsWith("|a")){ llamVista = k; return; } if(document.querySelector("dialog[open]") || document.getElementById("splash") || document.getElementById("entrada") || (typeof ocupada==="function" && ocupada() && !abierta)) return;
    llamVista = k; sonar("racha"); vibra(); abrir(`<div class="tt-llega"><h3>📣 ¡${o} te llama!</h3><p style="margin:0 0 12px">${vozLlama(li)}</p>${botLlama(li)}</div>`); }
}

/* ---------- cambios en la sesión ---------- */
function toca(s){ s.fin = Math.round(finDe(s)); s.min = Math.round(fases(s).filter(f=>f.k==="f").reduce((a,f)=>a+f.m,0)); faseVista = s.id+"|"+(donde(s)?.i); guardar(); programa(); capa(true); barra(); }
function ajusta(i, m){ const s = mia(); if(!s) return; const fs = fases(s); fs[i].m = Math.max(.02, m); s.tl = tlDe(fs); return s; }
window.TTpausa = ()=>{ const s = mia(); if(!s) return; if(s.pausa){ s.pausado = (s.pausado||0) + Date.now()-s.pausa; s.pausa = 0; } else s.pausa = Date.now(); sonar("suave"); toca(s); };
window.TTsalta = ()=>{ const s = mia(), d = s && donde(s); if(!d) return; if(!d.sig){ acabar(true); return; } const e = corre(s), fs = fases(s); fs[d.i].m = Math.max(.02, d.va/MIN); s.tl = tlDe(fs); // que no quede ni un segundo de la fase vieja
  const ini = fases(s).slice(0,d.i+1).reduce((a,f)=>a+f.m*MIN,0); s.pausado = (s.pausado||0) + e - ini; toca(s); sonar("suave"); };
window.TTmas = ()=>{ const s = mia(), d = s && donde(s); if(d && ajusta(d.i, d.m+5)) toca(s); };
window.TTlluvia = ()=>{ const v = !PREF().lluvia; pon({ lluvia:v }); lluvia(v); capa(true); };
window.TTesconder = ()=>esconde();
window.TTabrir = ()=>abre();
function cafe(){ // ¿los dos descansos caen cerca? Solo se mueve el mío
  const q = yoQ(), a = q && sesion(q), b = q && sesion(otra(q)); if(!a || !b || a.pausa || b.pausa) return null; const x = donde(a), y = donde(b), t0 = Date.now();
  if(x.k!=="f" || y.k!=="f" || !x.sig || !y.sig) return null; const dif = Math.abs(x.rest-y.rest); return dif>MIN && dif<=15*MIN && y.rest>=2*MIN ? { t:t0+y.rest, dif:y.rest-x.rest } : null;
}
window.TTcafe = ()=>{ const s = mia(), c = cafe(), d = s && donde(s); if(!c) return; ajusta(d.i, d.m + c.dif/MIN); toca(s); toast(`☕ Café juntas a las ${hora(c.t)}`); };

/* ---------- aparcar un pensamiento ---------- */
window.TTaparcar = ()=> abrir(`<h3 style="margin-top:0">Aparca el pensamiento</h3><p class="muted" style="margin:0 0 10px">Escríbelo y suéltalo. Al terminar decides qué hacer con él.</p>
  <form onsubmit="event.preventDefault();TTaparca()"><input id="ttPk" maxlength="100" placeholder="Llamar al dentista…" enterkeyhint="done"><div class="row"><span class="grow"></span><button type="button" class="ghost" onclick="cerrar()">Cancelar</button><button>Aparcar</button></div></form>`, d=>setTimeout(()=>d.querySelector("#ttPk")?.focus(), 50));
window.TTaparca = ()=>{ const t = $("#ttPk").value.trim(); cerrar(); if(!t) return; lista("telePark").push({ id:uid(), q:yoQ(), t, ts:Date.now() }); S.telePark = S.telePark.slice(-60); guardar(); sonar("envio"); capa(true); };
window.TTpk = (id, a)=>{ const p = lista("telePark").find(x=>x.id===id); if(!p) return; S.telePark = S.telePark.filter(x=>x.id!==id);
  if(a==="tarea") S.tareas.push({ id:uid(), titulo:p.t, puntos:5, repite:"una vez", para:yoQ(), hechoEn:null, por:null });
  if(a==="compra") S.compras.push({ id:uid(), nombre:p.t, hecho:false, por:yoQ() });
  guardar(); capa("panel"); toast(a==="tarea"?"Va a Tareas ✅":a==="compra"?"Va a la compra 🛒":"Fuera de la cabeza 🍃"); };
const aparcados = ()=> lista("telePark").filter(p=>p.q===yoQ());
const pkHTML = ()=> aparcados().map(p=>`<div class="tt-pk"><b>${esc(p.t)}</b><div><button onclick="TTpk('${p.id}','tarea')">A Tareas</button><button onclick="TTpk('${p.id}','compra')">A la compra</button><button onclick="TTpk('${p.id}','')">Soltar</button></div></div>`).join("");

/* ---------- duelo del día ---------- */
const enVivo = q => { const s = sesion(q); return s && !lista("teleLog").some(r=>r.id===s.id) ? focoMs(s)/MIN : 0; };
const minDuelo = q => minHoy(q) + Math.floor(enVivo(q)), metaDe = q => (S.teleMeta||{})[q] || 180;
function marcador(q, antes, min){ // un solo aviso: lo más gordo que haya pasado
  const o = otra(q), ella = minHoy(o), m = antes+min, meta = metaDe(q); if(min<1) return false; const k = antes<=ella && m>ella && ella>0 ? "adelanta" : antes<meta && m>=meta ? "meta" : ""; if(!k) return false;
  if(antes<meta && m>=meta) setTimeout(()=>{ if(!document.hidden) flash("¡META CUMPLIDA!", `${hm(m)} hoy. ¿Y si la subes?`, "ya", 2600); }, 2100); const g = grito(k, { q, m:hm(m) }); avisa(o, g.titulo, g.cuerpo); return true; }
window.TTmeta = x => { const q = yoQ(); mapa("teleMeta")[q] = Math.max(30, Math.min(720, metaDe(q)+x*30)); guardar(); if(vista==="teletrabajo") pintar(); };
function duelo(q){ const o = otra(q), a = minDuelo(q), b = minDuelo(o), top = Math.max(a, b, 1), d = Math.abs(a-b), meta = metaDe(q);
  const t = !a && !b ? "Cero a cero. ¿Quién sale primero?" : d<3 ? "¡Empate! Esto lo decide la próxima tanda." : a>b ? `Le sacas ${hm(d)}. ¡NO TE DUERMAS!` : `${o} te saca ${hm(d)}. ¿LO VAS A PERMITIR?`;
  const fila = (p, n) => `<div class="tt-df"><b>${p}</b><i><u class="${p}" style="width:${Math.max(n?6:0, n/top*100)}%"></u></i><em>${n?hm(n):"0"}</em></div>`;
  return `<div class="card tt-duelo"><h2>El duelo de hoy</h2>${fila(q,a)}${fila(o,b)}<p class="tt-dt">${t}</p><div class="tt-numf"><span>Tu meta de hoy<small>${a>=meta?"¡Cumplida! 🏆":`Te faltan ${hm(meta-a)}`}</small></span><button aria-label="Bajar la meta" onclick="TTmeta(-1)">−</button><b>${hm(meta)}</b><button aria-label="Subir la meta" onclick="TTmeta(1)">+</button></div><div class="tt-bar"><i style="width:${Math.max(2,Math.min(100,a/meta*100))}%"></i></div></div>`; }

/* ---------- acabar ---------- */
const minHoy = q => lista("teleLog").filter(r=>r.q===q && r.f===hoy()).reduce((a,r)=>a+r.min,0);
function acabar(entera, tarde){
  const q = yoQ(), s = (S.teletrabajo||{})[q]; if(!s || s.fuera) return; const cierreT = entera ? Math.min(Date.now(), s.ini+(s.pausado||0)+totalMs(s)) : Date.now();
  const min = Math.round(focoMs(s, cierreT)/MIN), antes = minHoy(q), tot = total(q); limpia = !!(s.cana && entera && s.modo==="guardia" && !s.esc && min>=25); let f = 0, idF = "";
  s.fuera = entera ? "completa" : "antes"; if(s.pausa) s.pausa = 0; s.fin = Math.min(s.fin||cierreT, Math.round(cierreT)); // las versiones de antes miran "fin"
  if(S.teleInvita && S.teleInvita.de===q) S.teleInvita = null;
  if(min>=1 && !lista("teleLog").some(r=>r.id===s.id)){
    S.teleLog.push({ id:s.id, q, ini:s.ini, min, plan:s.min, tarea:s.tarea||"", esc:s.esc||0, completa:!!entera, juntas:!!s.juntas, f:fechaLocal(new Date(cierreT)), ...(s.cid?{cid:s.cid}:{}), ...(s.mini?{}:{ r:(s.tl||"").split(",").slice(0,2).join(",") }) }); S.teleLog = S.teleLog.slice(-300);
    mapa("teleTot")[q] = tot + min;
    f = Math.min(6, Math.floor((antes+min)/25) - Math.floor(antes/25)) + (limpia?1:0); // una ficha cada 25 minutos del día; los ratitos sueltos también suman
    if(f>0) try{ darPuntos(q, f, `Teletrabajo, ${min} min 💻`, "juego"); idF = (S.fichasLog||[]).at(-1)?.id; }catch(e){}
  }
  mapa("teleCana")[q] = null;
  if(s.cana && entera){ const c = fases(s).filter(x=>x.k==="f").pop(); faseVista = ""; faseCana = "elige"; panel = null;
    S.teleCana[q] = { k:"elige", id:s.id, t:Math.round(cierreT), m:Math.round(c.m)||60, min, f, idF, esc:s.esc||0, n:s.n||1, acum:(s.acum||0)+min, tarea:s.tarea||"", paso:s.paso||"", cid:s.cid||"", juntas:!!s.juntas, tarde:!!tarde, par:s.par||s.id };
    guardar(); programa(); lluvia(false); despierta(false); sonar("bocina"); vibra(); if(!document.hidden && !tarde){ flash("¡TIEMPO!", limpia?"Tanda limpia: +1 ficha":s.esc?"Con tarjetas, pero hecha":"", "ya", 2000); if(typeof confeti==="function") confeti(); } marcador(q, antes, min) || (min>=10 && s.juntas && sesion(otra(q))?.par!==(s.par||s.id) && avisa(otra(q), `🏆 ¡${q} SE HA HECHO ${hm(min).toUpperCase()}!`, "Está en el descanso. Un beso rápido, ¡y a la silla otra vez!")); abre(); capa(true); return; }
  faseVista = ""; panel = { s:{...s}, min, f, idF, entera, tarde:!!tarde, cierreT }; guardar(); programa(); lluvia(false); despierta(false); sonar(entera?"exito":"suave");
  if(min>=10 && s.juntas) avisa(otra(q), `🌿 ${q} ha terminado`, `${hm(min)} de trabajo. Es buen momento para un beso`);
  abre(); capa("panel");
}
function panelHTML(){
  const p = panel, s = p.s, q = yoQ(), c = s.cid && cosas(q).find(x=>x.id===s.cid), pk = pkHTML();
  return `<div class="tt-fin"><div class="tt-esce">${escena()}</div><h2>${s.mini?"Lo difícil era empezar":p.min<1?"Hasta luego":p.entera?"Hecho":"Hasta aquí está bien"}</h2>
    <p>${p.min<1?"No ha dado tiempo a contar nada, y no pasa nada.":`${hm(p.min)} de trabajo${p.f>0?` · +${p.f} ${p.f>1?"fichas":"ficha"}`:""}${s.modo==="guardia"&&s.esc?` · ${s.esc} escapada${s.esc>1?"s":""}`:""}`}${p.tarde?`<br>Acabó a las ${hora(p.cierreT)}. <button class="tt-txt" onclick="TTnoCuenta()">No cuenta, lo dejé antes</button>`:""}</p>
    ${s.mini?`<button class="tt-go" onclick="TTotra(20)">Sí, 20 minutos más</button>`:""}
    ${c&&!hecha(c)?`<button class="tt-chk" onclick="TThecha('${c.id}');TTpanel()"><i></i>¿Has terminado «${esc(c.t)}»?</button>`:c?`<div class="tt-chk si"><i></i>${esc(c.t)}, terminado</div>`:""}
    <label>¿Dónde te quedas?</label><input id="ttLinea" maxlength="120" placeholder="Me quedé en la tabla 3" value="${esc(p.linea||"")}" oninput="TTlinea(this.value)">
    ${pk?`<h3>Lo que aparcaste</h3>${pk}`:""}
    <div class="tt-fbs"><button class="${s.mini?"tt-sec":"tt-go"}" onclick="TTlisto()">Listo</button>${s.mini?"":`<button class="tt-sec" onclick="TTotra()">Otra ronda</button>`}</div></div>`;
}
window.TTpanel = ()=>capa("panel");
window.TTlinea = v => { if(panel) panel.linea = v; };
function guardaLinea(){ const q = yoQ(), p = panel; if(!p) return; const t = (p.linea||"").trim(); if(t) mapa("teleLinea")[q] = { t, tarea:p.s.tarea||"", cid:p.s.cid||"", ts:Date.now() }; else if(p.min>=1 && (S.teleLinea||{})[q]?.ts < p.s.ini) mapa("teleLinea")[q] = null; }
function listo(yaAtras){ guardaLinea(); panel = null; const f = ()=>{ if(vista!=="teletrabajo") ir("teletrabajo"); else pintar(); }; if(yaAtras){ quita(); f(); } else esconde(f); guardar(); }
window.TTlisto = ()=>listo(false);
window.TTotra = m => { const s = panel && panel.s; if(!s) return; guardaLinea(); const paso = (panel.linea||"").trim() || s.paso; panel = null; const p = PREF(), cn = !!(m||s.cana); empieza({ tl:"f"+(m||(cn?p.m:p.f)), tarea:s.tarea, paso, cid:s.cid, mini:false, cana:cn }); };
window.TTnoCuenta = ()=>{ const q = yoQ(), c = !panel && cana(q), p = panel || c; if(!p) return; const id = c ? c.id : p.s.id; if(c) c.acum = Math.max(0, (c.acum||0)-c.min); S.teleLog = lista("teleLog").filter(r=>r.id!==id); mapa("teleTot")[q] = Math.max(0, (S.teleTot[q]||0)-p.min); if(p.idF) S.fichasLog = (S.fichasLog||[]).filter(x=>x.id!==p.idF); p.min = 0; p.f = 0; p.tarde = false; guardar(); capa(c?true:"panel"); };

/* ---------- empezar ---------- */
let txt = "", cidSel = "", masRitmo = false;
function empieza(o){
  const q = yoQ(); if(!q){ elegirPersona(); return; } const p = PREF(), id = uid(), ini = Date.now(), modo = p.modo;
  const s = { id, ini, tl:o.tl, pausado:0, pausa:0, tarea:(o.tarea||"").slice(0,80), paso:(o.paso||"").slice(0,80), cid:o.cid||"", modo, juntas:p.juntas, ya:0, esc:0, ...(o.mini?{mini:true}:{}), ...(o.cana?{ cana:true, n:o.n||(o.con&&o.con.n)||1, acum:o.acum||0 }:{}), par:o.par||(o.con&&(o.con.par||o.con.id))||id };
  mapa("teletrabajo")[q] = s; mapa("teleCana")[q] = null; if((S.teleLlama||{})[q] && S.teleLlama[q].id!==s.par) S.teleLlama[q] = null; const e = (S.teleEstado||{})[q]; if(e) S.teleEstado[q] = null; if((S.teleCierre||{})[q]===hoy()) S.teleCierre[q] = "";
  if(o.con){ Object.assign(s, { ini:o.con.ini, pausado:o.con.pausado||0, pausa:o.con.pausa||0 }); s.ya = focoMs({...s, ya:0}); s.juntas = true; if(s.pausa){ s.pausado += Date.now()-s.pausa; s.pausa = 0; } }
  else if(p.juntas && !o.mini && !o.callada && sesion(otra(q))?.id!==o.sigue){ S.teleInvita = { id, de:q, ini, fin:Math.round(finDe(s)), min:fases(s).filter(f=>f.k==="f").reduce((a,f)=>a+f.m,0) };
    if(!sesion(otra(q))) avisa(otra(q), `🪑 ${q} se pone a trabajar`, "Tienes sitio a su lado, si te apetece"); }
  if(o.con && !o.callada) avisa2(otra(q), `💞 ¡${q} SE HA SENTADO A TU LADO!`, "¡Equipo completo! Acabáis a la vez y descansáis a la vez");
  txt = ""; cidSel = ""; panel = null; ponCara("vigila", 25000); relojOK = null; sonar("abrir"); toca(s); if(p.lluvia) lluvia(true); abre(); if(s.cana && brava(s)){ ponCara("vigila", 25000, alAzar(VOCES.salida)); capa(true); salida(o.con||o.callada?"¡Las dos!":""); }
}
function pideGesto(tarea, sigue){ // el primer paso, ridículo de pequeño
  if(!tarea){ sigue(""); return; } window._ttGesto = v => { cerrar(); sigue((v||"").trim()); };
  abrir(`<h3 style="margin-top:0">¿Cuál es el primer gesto?</h3><p class="muted" style="margin:0 0 10px">No «${esc(tarea)}» entero. Algo tan pequeño que dé risa.</p><div class="tt-gestos">${gestos(tarea).map(g=>`<button onclick="_ttGesto(${J(g)})">${esc(g)}</button>`).join("")}</div>
    <form onsubmit="event.preventDefault();_ttGesto(document.getElementById('ttGe').value)"><input id="ttGe" maxlength="80" placeholder="O escribe el tuyo"><div class="row"><button type="button" class="ghost" onclick="_ttGesto('')">Sin gesto, ya</button><span class="grow"></span><button>Empezar</button></div></form>`);
}
const queToca = ()=>{ const q = yoQ(), l = (S.teleLinea||{})[q], c = cidSel && cosas(q).find(x=>x.id===cidSel); const t = txt.trim(); if(c && (!t || t===c.t)) return { tarea:c.t, cid:c.id }; if(t) return { tarea:t, cid:"" }; return l ? { tarea:l.tarea||l.t, cid:l.cid||"", paso:l.tarea?l.t:"" } : { tarea:"", cid:"" }; };
const arranca = (tl, mini, cana)=>{ if(!yoQ()){ elegirPersona(); return; } const x = queToca(), va = paso => empieza({ tl, mini, cana, ...x, paso }); x.paso || cana ? va(x.paso) : pideGesto(x.tarea, va); };
window.TT5 = ()=>arranca("f5", true);
window.TTempezar = ()=>{ const p = PREF(); arranca(arma(p.f, p.d, p.r), false); };
window.TTcana = ()=>arranca("f"+PREF().m, false, true);
window.TTm = m => { pon({ m }); pintar(); };
window.TTsentarme = ()=>{ const q = yoQ(), b = q && sesion(otra(q)); if(!b){ toast("Acaba de terminar 🌿"); pintar(); return; } const x = queToca(), va = paso => { const s = sesion(otra(q)); if(!s){ toast("Acaba de terminar 🌿"); return; } empieza({ tl:s.tl||"f"+s.min, ...x, paso, con:s, cana:!!s.cana }); }; x.paso ? va(x.paso) : pideGesto(x.tarea, va); };
window.TTtxt = v => { txt = v; if(cidSel && cosas(yoQ()).find(x=>x.id===cidSel)?.t!==v.trim()) cidSel = ""; };
window.TTelige = id => { const c = cosas(yoQ()).find(x=>x.id===id); if(!c) return; cidSel = id; txt = c.t; pintar(); document.querySelector(".tt-start")?.scrollIntoView({ behavior:"smooth", block:"center" }); };
window.TTritmo = (f,d) => { pon({ f, d }); masRitmo = false; pintar(); };
window.TTpropio = ()=>{ masRitmo = !masRitmo; pintar(); };
window.TTnum = (k,x) => { const p = PREF(), lim = { f:[10,120,5], d:[3,30,1], r:[1,6,1] }[k]; pon({ [k]:Math.max(lim[0], Math.min(lim[1], p[k]+x*lim[2])) }); pintar(); };
window.TTmodo = m => { pon({ modo:m }); pintar(); if(m!=="comp" && !conAvisos() && SERV) toast("Activa las notificaciones para que pueda avisarte 🔔", 3500); };
window.TTjuntas = v => { pon({ juntas:v }); pintar(); };

/* ---------- tres cosas para hoy ---------- */
const hojaDe = q => (S.teleHoy||{})[q] || { f:"", c:[] };
const cosas = q => { const h = q && hojaDe(q); return h && h.f>=hoy() ? (h.c||[]) : []; };
const hecha = c => { if(c.ok) return true; const t = c.tid && S.tareas.find(x=>x.id===c.tid); return !!(t && tareaHecha(t)); };
const sobran = q => { const h = hojaDe(q); return h.f && h.f<hoy() ? (h.c||[]).filter(c=>!hecha(c)) : []; };
function hoja(){ const q = yoQ(), h = hojaDe(q); if(h.f<hoy()) mapa("teleHoy")[q] = { f:hoy(), c:[] }; return S.teleHoy[q]; }
window.TTmete = (t, tid) => { const h = hoja(); if(h.c.length>=3){ toast("Tres cosas bastan. Mañana más 🌿"); return; } t = String(t||"").trim().slice(0,80); if(!t) return; h.c.push({ id:uid(), t, ...(tid?{tid}:{}) }); guardar(); };
window.TTnueva = ()=>{ const i = document.getElementById("ttCosa"); const v = i.value; i.value = ""; i.blur(); TTmete(v); };
window.TTquita = id => { const h = hoja(); h.c = h.c.filter(c=>c.id!==id); if(cidSel===id) cidSel = ""; guardar(); };
window.TTtraer = ()=>{ const q = yoQ(), l = sobran(q).slice(0,3).map(({ok,...c})=>c); mapa("teleHoy")[q] = { f:hoy(), c:l }; guardar(); };
window.TTsoltar = ()=>{ hoja(); guardar(); };
window.TTdeTareas = ()=>{ const q = yoQ(), ya = new Set(cosas(q).map(c=>c.tid)), l = S.tareas.filter(t=>!tareaHecha(t) && !ya.has(t.id) && (t.para==="Ambas"||t.para===q||!t.para)); window._ttMete = id => { const t = S.tareas.find(x=>x.id===id); cerrar(); if(t) TTmete(t.titulo, t.id); };
  abrir(`<h3 style="margin-top:0">Traer de Tareas</h3><div class="tt-lista">${l.length?l.slice(0,30).map(t=>`<button onclick="_ttMete('${t.id}')">${esc(t.titulo)}</button>`).join(""):`<div class="empty">No queda ninguna pendiente</div>`}</div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`); };
window.TTest = (id, m) => { const c = cosas(yoQ()).find(x=>x.id===id); if(c){ c.est = c.est===m ? 0 : m; guardar(); } };
const realDe = c => lista("teleLog").filter(r=>r.cid===c.id).reduce((a,r)=>a+r.min,0);
function apuntaHecha(c, q){ if(lista("teleHechas").some(x=>x.id===c.id)) return; S.teleHechas.push({ id:c.id, q, t:c.t, f:hoy(), est:c.est||0, real:realDe(c) }); S.teleHechas = S.teleHechas.slice(-80); }
window.TThecha = id => { const q = yoQ(), c = cosas(q).find(x=>x.id===id); if(!c) return;
  if(hecha(c)){ if(c.ok && !(c.tid && S.tareas.find(x=>x.id===c.tid && tareaHecha(x)))){ c.ok = 0; S.teleHechas = lista("teleHechas").filter(x=>x.id!==c.id); guardar(); } return; }
  c.ok = 1; apuntaHecha(c, q); const l = (S.teleLinea||{})[q]; if(l && l.cid===c.id) S.teleLinea[q] = null; if(cidSel===id){ cidSel = ""; txt = ""; }
  const t = c.tid && S.tareas.find(x=>x.id===c.tid); if(t && !tareaHecha(t)) completarTarea(c.tid); else { sonar("tarea"); guardar(); } };

/* ---------- semáforo, reunión y cariño ---------- */
window.TTreunion = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } if(estado(q).k==="reunion"){ ponEstado(null); return; } const ops = [15,30,45,60,90];
  window._ttRe = t => { cerrar(); ponEstado({ k:"reunion", hasta:t }); }; const d = new Date(Date.now()+30*MIN);
  abrir(`<h3 style="margin-top:0">¿Hasta cuándo es la reunión?</h3><div class="tt-gestos tt-tres">${ops.map(m=>`<button onclick="_ttRe(${Date.now()+m*MIN})">${hm(m)}</button>`).join("")}</div><label>O hasta las</label><div class="row" style="margin-top:4px"><input type="time" id="ttRh" value="${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}"><button onclick="TTreHora()">Poner</button></div>`); };
window.TTreHora = ()=>{ const v = document.getElementById("ttRh").value; if(!v) return; const [h,m] = v.split(":").map(Number), d = new Date(); d.setHours(h,m,0,0); if(d<=new Date()) d.setDate(d.getDate()+1); if(d-Date.now()>12*3600e3){ toast("Esa hora ya ha pasado"); return; } _ttRe(+d); };
window.TTlibre = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } ponEstado(estado(q).k==="libre" ? null : { k:"libre", hasta:Date.now()+3*3600e3 }); };
function ponEstado(e){ const q = yoQ(), s = sesion(q); if(e && e.k==="reunion"){ if(s && !s.pausa) s.pausa = Date.now(); mapa("teleCana")[q] = null; } mapa("teleEstado")[q] = e; if(s) s.fin = Math.round(finDe(s)); guardar(); programa(); capa(true); barra(); }
function manda(k, t){ const q = yoQ(), o = otra(q), esp = ocupadaQ(o); lista("teleCarino").push({ id:uid(), de:q, para:o, k, t:String(t||"").slice(0,160), ts:Date.now() }); S.teleCarino = S.teleCarino.slice(-24); guardar(); sonar("envio");
  if(!esp) try{ window.avisarA && avisarA(o, k==="atasco" ? `🆘 ${q} está atascada` : k==="nota" ? `💌 Nota de ${q}` : `${k} De ${q}, para tu descanso`, t || "Entra a verlo", "./?v=teletrabajo", "tt-carino"); }catch(e){}
  toast(esp ? `Guardado. A ${o} le llega en cuanto pare 💗` : `Enviado a ${o} 💗`, 3000); }
window.TTcarino = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } const o = otra(q); window._ttMa = (k,t) => { cerrar(); manda(k,t); };
  abrir(`<h3 style="margin-top:0">Para ${o}</h3><p class="muted" style="margin:0 0 10px">${ocupadaQ(o)?"Está concentrada. Le llegará en su descanso, no ahora.":"Le llega ya."}</p><div class="tt-gestos tt-dos">${CARINOS.map(([e,t])=>`<button onclick="_ttMa('${e}','')">${e} ${t}</button>`).join("")}</div>
    <form onsubmit="event.preventDefault();const v=document.getElementById('ttNo').value.trim();if(v)_ttMa('nota',v)"><input id="ttNo" maxlength="160" placeholder="O escríbele algo"><div class="row"><span class="grow"></span><button type="button" class="ghost" onclick="cerrar()">Cerrar</button><button>Enviar</button></div></form>`); };
window.TTatasco = ()=>{ const q = yoQ(); if(!q){ elegirPersona(); return; } const o = otra(q); window._ttMa = (k,t) => { cerrar(); manda(k,t); };
  abrir(`<h3 style="margin-top:0">Estoy atascada</h3><p class="muted" style="margin:0 0 10px">${ocupadaQ(o)?`${o} lo verá en su próxima pausa.`:`${o} lo ve ahora mismo.`}</p><div class="tt-gestos"><button onclick="_ttMa('atasco','¿Me dejas cinco minutos en tu próxima pausa?')">Pedirle cinco minutos</button><button onclick="_ttMa('atasco','Solo necesito un poco de ánimo')">Pedirle solo ánimo</button><button onclick="cerrar();TTmenos()">Hacer el paso más pequeño</button></div>`); };
window.TTmenos = ()=>{ const s = mia(); if(!s){ toast("Prueba con «Solo 5 minutos» 🌱"); return; } pideGesto(s.tarea||"esto", v=>{ if(v){ s.paso = v.slice(0,80); toca(s); } }); };
function reparte(){ // lo que esperaba llega cuando no se interrumpe nada
  const q = yoQ(); if(!q || document.hidden || ocupadaQ(q) || document.querySelector("dialog[open]") || document.getElementById("splash")) return; if(typeof ocupada==="function" && ocupada()) return;
  const l = lista("teleCarino").filter(c=>c.para===q); if(!l.length) return; const o = otra(q); S.teleCarino = S.teleCarino.filter(c=>c.para!==q); guardar(); sonar("amor");
  const at = l.some(c=>c.k==="atasco"); window._ttResp = t => { cerrar(); manda("nota", t); };
  abrir(`<div class="tt-llega"><h3>Mientras trabajabas, ${o}…</h3>${l.map(c=>c.k==="nota"?`<blockquote>${esc(c.t)}</blockquote>`:c.k==="atasco"?`<div class="tt-at"><b>está atascada</b>${esc(c.t)}</div>`:`<div class="tt-gr">${esc(c.k)}<small>te mandó ${(CARINOS.find(x=>x[0]===c.k)||["","algo"])[1]} a las ${hora(c.ts)}</small></div>`).join("")}
    <div class="row">${at?`<button class="sec grow" onclick="_ttResp('Voy contigo 💗')">Voy</button><button class="grow" onclick="_ttResp('Tú puedes, y si no, lo hacemos juntas 💗')">Darle ánimo</button>`:`<button class="grow" onclick="cerrar()">Qué bonita</button>`}</div></div>`);
}

/* ---------- lo que aprende ---------- */
const FRANJAS = [["por la mañana",5,13],["a mediodía",13,16],["por la tarde",16,21],["por la noche",21,29]];
function pistas(q){
  const l = lista("teleLog").filter(r=>r.q===q && r.min>=5), out = [], dias = new Set(l.map(r=>r.f)).size;
  if(l.length>=8 && dias>=5){
    const fr = FRANJAS.map(([n,a,b])=>{ const x = l.filter(r=>{ const h = (new Date(r.ini).getHours()+24-5)%24+5; return h>=a && h<b; }); return { n, t:x.length, c:x.filter(r=>r.completa).length }; }).filter(x=>x.t>=4).sort((a,b)=>b.c/b.t-a.c/a.t);
    if(fr[0] && fr[0].c/fr[0].t>=.5 && (fr.length<2 || fr[0].c/fr[0].t - fr[fr.length-1].c/fr[fr.length-1].t >= .15)) out.push(`${fr[0].n[0].toUpperCase()+fr[0].n.slice(1)} acabas ${fr[0].c===fr[0].t?"todo lo que empiezas":`${fr[0].c} de ${fr[0].t} sesiones`}. Guarda ahí lo difícil.`);
  }
  const e = lista("teleHechas").filter(x=>x.q===q && x.est && x.real>=3).slice(-12); if(e.length>=4){ const r = e.map(x=>x.real/x.est).sort((a,b)=>a-b), m = r[Math.floor(r.length/2)]; if(m>=1.3) out.push(`Lo que calculas en 30 min suele llevarte ${hm(Math.round(30*m/5)*5)}. No eres lenta, es que calculas corto.`); else if(m<=.75) out.push(`Sueles tardar menos de lo que crees: lo de 30 min te lleva ${hm(Math.max(5,Math.round(30*m/5)*5))}.`); else out.push("Calculas muy bien lo que tardas en las cosas."); }
  return out;
}
function propuesta(q){ // el ritmo que más acaba, si hay bastante para decirlo
  const g = {}; lista("teleLog").filter(r=>r.q===q && r.r).slice(-40).forEach(r=>{ const m = /^f(\d+)(?:,d(\d+))?$/.exec(r.r); if(!m) return; const k = m[1]+"|"+(m[2]||5), x = g[k] = g[k]||{ t:0, c:0, f:+m[1], d:+(m[2]||5) }; x.t++; if(r.completa) x.c++; });
  const l = Object.values(g), n = l.reduce((a,x)=>a+x.t,0); if(n<8) return null; const b = l.filter(x=>x.t>=3 && x.f>=10).sort((a,b)=>b.c/b.t-a.c/a.t||b.t-a.t)[0]; return b && b.c/b.t>=.6 ? b : null;
}
function racha(q){ // días de trabajo seguidos: ni el finde ni los días libres la rompen
  const l = new Set(lista("teleLog").filter(r=>r.q===q && r.min>=5).map(r=>r.f)), lib = new Set((S.teleLibre||{})[q]||[]); let n = 0, falta = "";
  for(let i=0;i<400;i++){ const d = new Date(); d.setDate(d.getDate()-i); const f = fechaLocal(d); if(l.has(f)) n++; else if(i===0 || lib.has(f) || d.getDay()===0 || d.getDay()===6) continue; else { falta = f; break; } }
  return { n, falta };
}
window.TTlibro = f => { const q = yoQ(), m = mapa("teleLibre"); m[q] = [...new Set([...(m[q]||[]), f])].sort().slice(-40); guardar(); toast(f===hoy() ? "Hoy libras. A descansar 🌿" : "Apuntado como día libre 🌿"); };
function antesDe(q, falta){ const l = new Set(lista("teleLog").filter(r=>r.q===q && r.min>=5).map(r=>r.f)), d = new Date(falta+"T12:00"); for(let i=0;i<5;i++){ d.setDate(d.getDate()-1); if(l.has(fechaLocal(d))) return true; } return false; }
const lunes = ()=>{ const d = new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)); return fechaLocal(d); };
const FRASES = ["Esta semana has podido con todo","Gracias por trabajar a mi lado","Me encanta verte concentrada","Qué suerte compartir mesa contigo"];
function viernes(){
  const dd = new Date().getDay(); if(![5,6,0].includes(dd)) return ""; const l0 = lunes(), q = yoQ(), o = otra(q), min = lista("teleLog").filter(r=>r.f>=l0).reduce((a,r)=>a+r.min,0), h = lista("teleHechas").filter(x=>x.f>=l0); if(min<10) return "";
  const j = lista("teleLog").filter(r=>r.f>=l0 && r.juntas).length, env = localStorage.getItem("vachi-tele-frase")===l0;
  return `<div class="card tt-vie"><h2>Vuestra semana</h2><p><b>${hm(min)}</b> entre las dos${h.length?` y ${h.length} ${h.length>1?"cosas terminadas":"cosa terminada"}`:""}.${j?` ${j===1?"Una vez":j+" veces"} en la misma mesa.`:""}</p>${h.length?`<ul>${h.slice(-6).map(x=>`<li>${esc(x.t)}</li>`).join("")}</ul>`:""}
    ${env?`<small class="muted">Tu frase ya va de camino a ${o}.</small>`:`<label>Una frase para ${o}</label><div class="tt-gestos">${FRASES.map(f=>`<button onclick="TTfrase(${J(f)})">${esc(f)}</button>`).join("")}</div>`}</div>`;
}
window.TTfrase = f => { try{ localStorage.setItem("vachi-tele-frase", lunes()); }catch(e){} manda("nota", f+" 💗"); };

/* ---------- cierre del día ---------- */
window.TTcierre = ()=>{ const q = yoQ(), c = cosas(q).filter(()=>hojaDe(q).f===hoy()), si = c.filter(hecha), no = c.filter(x=>!hecha(x)), pk = aparcados(), m = minHoy(q);
  abrir(`<h3 style="margin-top:0">Cerrar el día</h3><p class="muted" style="margin:0 0 8px">${m?`Hoy has trabajado ${hm(m)}. `:""}${si.length?"Ha salido esto:":"Hay días de empujar sin tachar nada. También cuentan."}</p>${si.map(x=>`<div class="tt-si">${esc(x.t)}</div>`).join("")}
    ${no.length?`<label>Pasa a mañana</label>${no.map(x=>`<label class="tt-man"><input type="checkbox" checked value="${x.id}"><span>${esc(x.t)}</span></label>`).join("")}`:""}
    ${pk.length?`<label>Aún aparcado</label><p class="muted" style="margin:0">${pk.map(p=>esc(p.t)).join(" · ")}. Mañana te lo recuerdo.</p>`:""}
    <div class="row"><button class="ghost" onclick="cerrar()">Aún no</button><span class="grow"></span><button onclick="TTcierra()">Cerrar y descansar</button></div>`); };
window.TTcierra = ()=>{ const q = yoQ(), ids = new Set([...document.querySelectorAll("#dlg .tt-man input:checked")].map(i=>i.value)), c = cosas(q), pasa = c.filter(x=>ids.has(x.id)); cerrar(); c.filter(hecha).forEach(x=>apuntaHecha(x,q)); mapa("teleHoy")[q] = { f:dia(1), c:pasa }; mapa("teleCierre")[q] = hoy(); mapa("teleEstado")[q] = null; mapa("teleCana")[q] = null; guardar(); programa(); sonar("exito"); toast("Día cerrado. Lo de hoy, hecho está 🌙", 3500); scrollTo(0,0); };
window.TTreabre = ()=>{ const q = yoQ(), h = hojaDe(q); S.teleCierre[q] = ""; if(h.f===dia(1)) S.teleHoy[q] = { f:hoy(), c:h.c }; guardar(); };
const cerrado = q => (S.teleCierre||{})[q]===hoy() && !sesion(q);

/* ---------- la sección ---------- */
const filaEstado = q => { const e = estado(q); return `<div class="tt-luzf"><i style="background:${LUZ[e.k][0]}"></i><span><b>${q}</b>${textoEstado(e)}</span></div>`; };
function tresCosas(q){
  const c = cosas(q), s = sobran(q), manana = hojaDe(q).f>hoy();
  return `<div class="card"><h2>${manana?"Para mañana":"Tres cosas para hoy"}</h2>${s.length?`<div class="tt-ayer">De la última vez ${s.length>1?"quedaron":"quedó"} ${s.map(x=>`«${esc(x.t)}»`).join(", ")}.<div><button onclick="TTtraer()">Traer a hoy</button><button onclick="TTsoltar()">Dejarlo ir</button></div></div>`:""}
    ${c.map(x=>{ const h = hecha(x), r = realDe(x); return `<div class="tt-cosa${h?" ya":""}"><button class="check${h?" done":""}" aria-label="${h?"Hecha":"Marcar como hecha"}: ${esc(x.t)}" onclick="TThecha('${x.id}')"></button><div class="grow"><b>${esc(x.t)}</b>${h?`<small>${r?hm(r)+" de trabajo":"Hecho"}</small>`:`<div class="tt-est"><small>${r?`llevas ${hm(r)} · `:""}¿Cuánto crees?</small>${[15,30,60,120].map(m=>`<button class="${x.est===m?"on":""}" onclick="TTest('${x.id}',${m})">${m<60?m+"'":m/60+" h"}</button>`).join("")}</div>`}</div>${h?"":`<button class="tt-ir" onclick="TTelige('${x.id}')">Empezar</button>`}<button class="ghost tt-qx" aria-label="Quitar ${esc(x.t)}" onclick="TTquita('${x.id}')">✕</button></div>`; }).join("")}
    ${c.length<3?`<form class="row tt-add" onsubmit="event.preventDefault();TTnueva()"><input id="ttCosa" maxlength="80" placeholder="${c.length?"Otra más, si hace falta":"¿Qué haría que hoy fuera un buen día?"}"><button>+</button></form><button class="tt-txt2" onclick="TTdeTareas()">Traer de Tareas</button>`:`<small class="muted">Con tres basta.</small>`}</div>`;
}
const MODOS = [["guardia","Guardia","Si te sales 15 segundos, tarjeta y grito a las dos."],["dormido","Móvil dormido","Lo bloqueas y te aviso al acabar."],["comp","Compañera","Sin gritos ni tarjetas, para un día tranquilo."]];
let rondasAb = false; window.TTrondas = v => { rondasAb = v; };
V.teletrabajo = () => {
  const q = yoQ(); if(!q) return `<div class="card">${ttDespacho({Vale:"libre",Achi:"libre"}, horas())}<p>Primero dime quién eres.</p><button onclick="elegirPersona()">Elegir</button></div>`;
  const o = otra(q), s = sesion(q), eo = estado(o), ey = estado(q), so = sesion(o), p = PREF(), h = horas(), T = ttTesoros(h), x = queToca(), l = (S.teleLinea||{})[q], pk = aparcados(), fin = cerrado(q), rq = racha(q), pr = propuesta(q), pi = pistas(q), hist = lista("teleLog").slice().reverse().slice(0,8);
  const mesa = `<div class="card tt-mesa">${escena()}<div class="tt-luces">${filaEstado("Vale")}${filaEstado("Achi")}</div>
    ${eo.k==="tarde"?`<button class="tt-sienta" onclick="TTgritar()">📣 Gritarle a ${o}<small>Se le ha acabado el descanso y no vuelve</small></button>`:""}
    <div class="tt-acc"><button class="${ey.k==="reunion"?"on":""}" onclick="TTreunion()">🎧 ${ey.k==="reunion"?"Acabar reunión":"Reunión"}</button><button onclick="TTcana2()">📣 Meterle caña</button><button onclick="TTcarino()">💗 Mandar cariño</button><button onclick="TTatasco()">🆘 Atascada</button></div></div>`;
  if(fin) return mesa + `<div class="card tt-cerrado"><h2>Hoy ya está</h2><p>${minHoy(q)?`Has trabajado ${hm(minHoy(q))}. `:""}Mañana seguimos. Ahora, a vivir.</p><button class="sec" onclick="TTreabre()">Volver a abrir el día</button></div>` + viernes();
  const cn = cana(q), li = !s && recibida(q), le = !s && !cn && !so && llamada(q), h0 = new Date().getHours(), mio = minDuelo(q), suyo = minDuelo(o), ns = p.modo==="comp";
  const voz = li ? "¡QUE TE LLAMAN!" : cn ? {elige:"¿Cuánto descansas?",desc:"Respira. Pero poco.",vuelve:"¡SE ACABÓ EL RECREO!"}[canaF(cn)] : s ? s.pausa ? "¿Y esta pausa?" : "¿Qué haces aquí? ¡A LO TUYO!" : ns ? "Cuando quieras, empezamos" : so ? `¡${o} ya está sudando! ¿Y TÚ?` : suyo>mio+4 ? `${o} te saca ${hm(suyo-mio)}. ¡A LA SILLA!` : mio>=metaDe(q) ? "¡Meta cumplida! ¿Otra por orgullo?" : mio ? `Llevas ${hm(mio)}. ¡ESTO NO HA ACABADO!` : h0>=5 && h0<11 ? "¡Arriba! ¡Las campeonas madrugan!" : h0<16 && h0>=5 ? `¡Las ${h0} y a CERO! ¿A qué esperas?` : "¡Aún queda día para una tanda!";
  const cab = `<div class="tt-ac">${ttEntrenadora(o, cn&&canaF(cn)==="desc"||ns||mio>=metaDe(q)&&!li?"contenta":s&&!s.pausa?"vigila":"grita")}<b>${voz}</b></div>`, abrirB = t => `<button class="tt-go" onclick="TTabrir()">${t}</button>`;
  const cuerpo = cn ? `${canaF(cn)==="desc"?`<p class="tt-act">Descanso hasta las ${hora(cn.hasta)}</p>`:""}${li?mesaJuntas(q,o,s,so,cn):abrirB({elige:"Elegir descanso",desc:"Ver el reloj",vuelve:"¡VOY!"}[canaF(cn)])}`
    : s ? `<p class="tt-act">${esc(s.paso||s.tarea||"Tanda en marcha")}</p>${abrirB(s.pausa?"¡VOLVER YA!":"Volver a la tanda")}`
    : li || le ? mesaJuntas(q,o,s,so,cn)
    : `${l&&!txt?`<div class="tt-reto"><small>Te quedaste en</small><b>${esc(l.t)}</b></div>`:""}
      <input id="ttTarea" maxlength="80" placeholder="${l?"¿Otra cosa?":"¿Qué va a quedar HECHO?"}" value="${esc(txt)}" oninput="TTtxt(this.value)">
      <div class="tt-elige tt-dura">${[25,45,60,90,120].map(m=>`<button class="${p.m===m?"on":""}" aria-pressed="${p.m===m}" onclick="TTm(${m})"><b>${m<60?m:String(m/60).replace(".",",")}</b>${m<60?"min":"h"}</button>`).join("")}</div>
      <button class="tt-go tt-cana" onclick="TTcana()">🔥 ¡A TOPE hasta las ${hora(Date.now()+p.m*MIN)}!</button>${mesaJuntas(q,o,s,so,cn)}`;
  const inicia = `<div class="tt-arena">${cab}${cuerpo}</div>`;
  const ajustes = s||cn ? "" : `<div class="card tt-start"><h2>A tu manera</h2>
      <div class="tt-modos">${MODOS.map(([k,n,t])=>`<button class="${p.modo===k?"on":""}" aria-pressed="${p.modo===k}" onclick="TTmodo('${k}')"><b>${n}</b><small>${t}</small></button>`).join("")}</div>
      <button class="tt-go2 tt-cinco" onclick="TT5()">¿Cuesta arrancar? Solo 5 minutos</button>
      <label class="tt-man"><input type="checkbox" ${p.juntas?"checked":""} onchange="TTjuntas(this.checked)"><span>${o} se entera de cuándo trabajo</span></label>
      <details class="tt-rondas"${rondasAb?" open":""} ontoggle="TTrondas(this.open)"><summary>Rondas automáticas</summary>
      ${pr&&(pr.f!==p.f||pr.d!==p.d)?`<button class="tt-pro" onclick="TTritmo(${pr.f},${pr.d})">Te propongo ${pr.f} y ${pr.d}: es lo que más acabas</button>`:""}
      <div class="tt-rit">${[[25,5],[50,10]].map(([f,d])=>`<button class="${p.f===f&&p.d===d&&!masRitmo?"on":""}" onclick="TTritmo(${f},${d})"><b>${f} y ${d}</b></button>`).join("")}<button class="${masRitmo||!((p.f===25&&p.d===5)||(p.f===50&&p.d===10))?"on":""}" onclick="TTpropio()"><b>${!masRitmo&&!((p.f===25&&p.d===5)||(p.f===50&&p.d===10))?p.f+" y "+p.d:"A tu gusto"}</b></button></div>
      ${masRitmo?[["f","Trabajar",p.f+" min"],["d","Descansar",p.d+" min"]].map(num).join(""):""}${num(["r","Rondas",p.r])}
      <button class="tt-go2" onclick="TTempezar()">Empezar, hasta las ${hora(Date.now()+totalMs({tl:arma(p.f,p.d,p.r)}))}</button></details></div>`;
  return viernes() + inicia + duelo(q) + mesa + tresCosas(q) + ajustes
    + (pk.length?`<div class="card"><h2>Aparcado</h2>${pkHTML()}</div>`:"")
    + `<div class="card tt-desp"><h2>Vuestro despacho</h2><p><b>${hm(h*60)}</b> entre las dos. ${T.sig?`${T.tengo.length?"Lo siguiente es":"Lo primero será"} ${T.sig[2]}, dentro de ${hm(Math.max(1,(T.sig[0]-h)*60))}.`:"Lo tenéis todo. La planta sigue creciendo."}</p>${T.sig?`<div class="tt-bar"><i style="width:${Math.max(3,Math.min(100,(h-(T.tengo.slice(-1)[0]||[0])[0])/(T.sig[0]-(T.tengo.slice(-1)[0]||[0])[0])*100))}%"></i></div>`:""}
      <p>${rq.n?`Llevas <b>${rq.n} ${rq.n>1?"días":"día"}</b> de trabajo${rq.n>1?" seguidos":""}. Ni el finde ni los días libres la rompen.`:"Tu racha empieza con cinco minutos."}</p>
      ${rq.falta && rq.falta>=dia(-14) && antesDe(q,rq.falta)?`<button class="tt-txt2" onclick="TTlibro('${rq.falta}')">¿Libraste el ${fechaCorta(rq.falta)}? Apúntalo y sigue la racha</button>`:""}${!((S.teleLibre||{})[q]||[]).includes(hoy()) && !minHoy(q)?`<button class="tt-txt2" onclick="TTlibro(hoy())">Hoy libro</button>`:""}
      ${pi.length?`<div class="tt-pis">${pi.map(t=>`<p>${t}</p>`).join("")}</div>`:""}</div>`
    + (!s&&!cn?`<button class="sec tt-cd" onclick="TTcierre()">🌙 Cerrar el día</button>`:"")
    + (hist.length?`<details class="card tt-hist"><summary>Últimas sesiones</summary>${hist.map(r=>`<div class="tt-h"><span>${r.completa?"✅":"🌿"}</span><div class="grow"><b>${r.q} · ${hm(r.min)}</b><small>${r.tarea?esc(r.tarea)+" · ":""}${r.f===hoy()?"hoy":fechaCorta(r.f)}, ${hora(r.ini)}</small></div></div>`).join("")}</details>`:"");
};
const num = ([k,t,v]) => `<div class="tt-numf"><span>${t}</span><button aria-label="Menos" onclick="TTnum('${k}',-1)">−</button><b>${v}</b><button aria-label="Más" onclick="TTnum('${k}',1)">+</button></div>`;

/* ---------- barrita cuando la sesión sigue y estáis en otra parte ---------- */
function barra(){
  const s = mia(), c = !s && yoQ() && cana(yoQ()); let el = document.getElementById("ttBar"); if((!s && !c) || abierta){ el && el.remove(); return; }
  if(!el){ document.body.insertAdjacentHTML("beforeend", `<button id="ttBar" onclick="TTabrir()"><i></i><b></b><span></span></button>`); el = document.getElementById("ttBar"); }
  if(c){ const f = canaF(c); el.className = f==="desc"?"d":"p"; el.children[1].textContent = f==="desc" ? mmss(c.hasta-Date.now()) : f==="elige" ? "¡Tiempo!" : "¡A la silla!"; el.children[2].textContent = f==="desc" ? "descanso" : f==="elige" ? "elige descanso" : "se acabó el descanso"; return; }
  const d = donde(s); el.className = s.pausa?"p":d.k; el.children[1].textContent = mmss(d.rest); el.children[2].textContent = s.pausa ? "en pausa" : d.k==="d" ? "descanso" : (s.paso||s.tarea||"concentrada");
}

/* ---------- el pulso: cada segundo mira el reloj y nada más ---------- */
const vibra = ()=>{ try{ navigator.vibrate && navigator.vibrate([200,90,200,90,350]); }catch(e){} };
let faseCana = "", faseVista = "", claveV = "", hito = "", despAntes = null;
function pulso(){
  const q = yoQ(); if(!q) return; const s = (S.teletrabajo||{})[q];
  if(s && s.ini && !s.fuera){
    if(s.pausa && Date.now()-s.pausa > OLVIDO) acabar(false, true);
    else { const d = donde(s);
      if(!d){ const t = s.ini+(s.pausado||0)+totalMs(s); acabar(true, Date.now()-t > 2*MIN); }
      else { const k = s.id+"|"+d.i;
        if(faseVista!==k){ const primera = !faseVista; faseVista = k; if(!primera && !document.hidden){ sonar(d.k==="d"?"exito":"racha"); if(d.k==="d") lluvia(false); else if(abierta && PREF().lluvia) lluvia(true); if(!abierta && !(typeof ocupada==="function" && ocupada())) abre(); } }
        if(s.modo==="guardia" && d.k==="f" && !s.pausa){ const h = Math.floor(d.va/(d.m*MIN)*4), kh = k+h; if(h && hito!==kh && d.m>=20){ hito = kh; ponCara("orgullosa", 8000, h===2?"¡Mitad hecha! ¡No aflojes! 🔥":h===3?"¡Último empujón, dalo todo! 💪":"¡Primer cuarto! ¡Esto es calentar! ✨"); } else if(Date.now()>caraHasta){ const x = d.va/(d.m*MIN); ponCara("vigila", 25000, alAzar(d.rest<5*MIN?VOCES.esprint:x<.1?VOCES.salida:x>.7?VOCES.fuerte:VOCES.medio)); } }
        despierta(!document.hidden && !s.pausa && d.k==="f" && !(s.modo==="dormido" && relojOK!==false)); } }
  }
  const c = cana(q), fc = c ? canaF(c) : ""; if(fc!==faseCana){ const antes = faseCana; faseCana = fc; if(fc==="vuelve" && antes && !document.hidden){ sonar("racha"); vibra(); if(!(typeof ocupada==="function" && ocupada())) abre(); } }
  if(abierta && !document.getElementById("tt")) quita(); // alguien la ha quitado desde fuera
  enlaza(q); mesaDeAlLado(q); capa(); barra(); if(!panel) reparte();
  const kv = ["Vale","Achi"].map(p=>{ const e = estado(p); return e.k+(e.hasta?Math.round(e.hasta/MIN):""); }).join("|")+(cerrado(q)?"c":"")+JSON.stringify([llamada("Vale"),llamada("Achi")]); // la hora de fin solo cambia si de verdad cambia algo
  if(kv!==claveV){ const p = claveV; claveV = kv; if(p && (vista==="teletrabajo"||vista==="inicio") && !abierta) pintarSeguro(); }
}
let huido = false;
document.addEventListener("visibilitychange", ()=>{ const s = mia();
  if(document.hidden){ if(encerrada(s)) try{ localStorage.setItem(LSAL, JSON.stringify({ id:s.id, t:Date.now(), srv:relojOK===true })); programa(Date.now()); huido = true; }catch(e){} despierta(false); return; }
  quitaAvisos(); vuelve(); if(huido){ huido = false; programa(); } pulso(); });

/* ---------- Inicio y "Más" ---------- */
function tarjeta(){ // el semáforo de la puerta, solo si alguna está trabajando
  const q = yoQ(); if(!q) return ""; const o = otra(q), eo = estado(o); if(!sesion(q) && recibida(q)) return `<button class="tt-puerta" onclick="ir('teletrabajo')"><i style="background:#e5484d"></i><span class="grow"><b>📣 ${o} te llama</b>Para teletrabajar juntas</span><em>¡Voy!</em></button>`; if(cerrado(q) || eo.k==="fuera") return "";
  return `<button class="tt-puerta" onclick="ir('teletrabajo')"><i style="background:${LUZ[eo.k][0]}"></i><span class="grow"><b>${o}</b>${textoEstado(eo)}</span><em>${ocupadaQ(o)?"Mejor luego":eo.k==="tarde"?"¡Tráela!":"Puedes entrar"}</em></button>`;
}
document.addEventListener("DOMContentLoaded", ()=>{
  const hh = window.hogarHTML; if(hh) window.hogarHTML = function(){ const h = hh.apply(this, arguments), t = tarjeta(); return t ? h.replace('<div class="bento">', t+'<div class="bento">') : h; };
  const bm = V.mas; if(bm) V.mas = () => { const q = yoQ(), eo = q && estado(otra(q)), s = q && sesion(q);
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile tt-tile" onclick="ir('teletrabajo')"><span>💻</span><b>Teletrabajo juntas</b><small>${s?"Tienes una sesión en marcha":eo&&eo.k!=="fuera"?`${otra(q)}: ${LUZ[eo.k][1].toLowerCase()}`:"Empezar, descansar y cerrar el día"}</small></button>`); };
  try{ claveV = ""; if(vista==="inicio"||vista==="teletrabajo") pintar(); }catch(e){}
  setTimeout(()=>{ quitaAvisos(); vuelve(); const s = mia(); if(s){ if(donde(s).k==="f" || vista==="teletrabajo") abre(); programa(); if(PREF().lluvia) document.addEventListener("pointerdown", ()=>{ if(abierta && donde(mia()||{ini:0,min:0,tl:"f0"})?.k==="f") lluvia(true); }, { once:true }); } else { const q = yoQ(), c = q && cana(q); if(c){ faseCana = canaF(c); programa(); if(faseCana!=="desc" || vista==="teletrabajo") abre(); } } pulso(); setInterval(pulso, 1000); }, 1200);
});

document.head.insertAdjacentHTML("beforeend", `<style>
.tt{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;align-items:center;gap:10px;color:#fff;background:radial-gradient(120% 70% at 50% 0%,#46307f,#1a1130 72%);padding:calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 14px);overflow-y:auto;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.tt.tt-desc{background:radial-gradient(120% 70% at 50% 0%,#2f8a72,#123a3a 75%)}.tt.tt-dorm{background:#0b0713}.tt.tt-dorm .tt-esce{opacity:.45}
.tt>*{width:100%;max-width:420px;flex:none}
.tt-top{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px;min-height:36px}.tt-esc{font-size:13px;opacity:.85}
.tt .tt-min{display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:99px;padding:8px 10px 8px 14px;font-size:13px;box-shadow:none}.tt-min svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}
.tt-esce{border-radius:22px;overflow:hidden;max-width:min(420px,48vh)!important}
.tt-linea-o{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;opacity:.92}.tt-linea-o i,.tt-luzf i,.tt-puerta i{width:10px;height:10px;border-radius:50%;flex:none}
.tt-reloj{position:relative;width:min(52vw,27vh,220px)!important;aspect-ratio:1;margin-top:auto}.tt-reloj svg{width:100%;height:100%;transform:rotate(-90deg)}
.tt-fondo{fill:none;stroke:rgba(255,255,255,.13);stroke-width:13}.tt-arco{fill:none;stroke:#ffd36b;stroke-width:13;stroke-linecap:round;transition:stroke-dashoffset 1s linear}.tt-desc .tt-arco{stroke:#9ff0cf}.tt-enpausa .tt-arco{opacity:.4}
.tt-num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.tt-num b{font-family:Fredoka,system-ui;font-weight:600;font-size:clamp(34px,11vw,50px);line-height:1;font-variant-numeric:tabular-nums}.tt-num b.largo{font-size:clamp(27px,8.6vw,39px)}.tt-num em{font-style:normal;font-size:12px;opacity:.75;margin-top:5px}
.tt-que{text-align:center;margin-bottom:auto}.tt-que b{display:block;font-family:Fredoka,system-ui;font-weight:600;font-size:clamp(20px,6vw,26px);line-height:1.15;overflow-wrap:anywhere;text-wrap:balance}.tt-que small{display:block;font-size:14px;opacity:.8;margin-top:4px;overflow-wrap:anywhere}
.tt-nota{text-align:center;font-size:14px;line-height:1.4;opacity:.9}
.tt .tt-cafe{background:rgba(255,255,255,.14);color:#fff;border:0;box-shadow:none;border-radius:16px;padding:12px;font-size:14px}
.tt-pie{display:flex;flex-direction:column;gap:10px}.tt-bs{display:flex;gap:8px}
.tt .tt-b{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;background:rgba(255,255,255,.11);color:#fff;border:0;border-radius:18px;padding:11px 4px;box-shadow:none;font-size:12px;font-weight:650}.tt-b svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.tt .tt-b.on{background:#fff;color:#2a1d4a}
.tt .tt-dejo{--p:0%;background:linear-gradient(90deg,rgba(255,120,150,.6) var(--p),rgba(255,255,255,0) var(--p));color:#fff;border:0;box-shadow:none;font-size:14px;padding:12px;opacity:.9;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.tt-g{position:relative;display:flex;justify-content:center;height:150px}.tt-g svg{width:154px;height:150px}.tt-g i{position:absolute;left:calc(50% + 46px);top:62px;font-style:normal;font-size:36px}.tt-g.enfadada svg{animation:tt-tiembla .25s linear 8}@keyframes tt-tiembla{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
.tt-boc{position:absolute;left:calc(50% + 58px);top:0;max-width:min(150px,calc(50vw - 74px));background:#fff;color:#1e1528;font-weight:700;font-size:13px;line-height:1.25;padding:8px 10px;border-radius:14px 14px 14px 4px}
.tt.tt-dia{background:#f7f2fb;color:#1e1528;-webkit-user-select:auto;user-select:auto}.tt-fin{display:flex;flex-direction:column;gap:8px;margin:auto 0}.tt-fin h2{font-family:Fredoka,system-ui;font-weight:600;font-size:28px;margin:8px 0 0;text-align:center;text-transform:none;letter-spacing:0;color:inherit}.tt-fin p{margin:0 0 6px;text-align:center;font-size:15px;line-height:1.5}.tt-fin h3{margin:10px 0 0;font-size:15px}.tt-fin label{font-size:14px;color:var(--ink2);font-weight:650;margin-top:6px}.tt-fin input{width:100%}
.tt-fbs{display:flex;gap:8px;margin-top:10px}.tt-fbs button{flex:1}
.tt .tt-txt,.tt-txt{display:inline;background:none;border:0;box-shadow:none;padding:4px 0;color:inherit;text-decoration:underline;font-weight:650;font-size:14px}
.tt-sec{background:#fff;color:#1e1528;border:1px solid #e3d9ec;box-shadow:none;border-radius:16px;padding:14px}
.tt-chk{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;color:#1e1528;border:1px solid #e3d9ec;box-shadow:none;border-radius:16px;padding:12px 14px;font-size:15px}.tt-chk i{width:22px;height:22px;border-radius:50%;border:2px solid #b9a8d6;flex:none}.tt-chk.si i{background:#2fb37a;border-color:#2fb37a}
.tt-go{width:100%;padding:15px;font-size:18px;font-family:Fredoka,system-ui;font-weight:600;background:linear-gradient(135deg,#7c5cff,#e0407c);color:#fff;border:0;border-radius:18px}
.tt-go2{width:100%;margin-top:12px;padding:13px;font-size:15px;background:#efe9ff;color:#4a2fc0;border:0;border-radius:16px;box-shadow:none}
.tt-mesa{padding:0!important;overflow:hidden}.tt-luces{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px 4px}.tt-luzf{display:flex;gap:8px;font-size:12px;line-height:1.3;color:var(--ink2)}.tt-luzf i{margin-top:4px}.tt-luzf b{display:block;font-size:15px;color:var(--ink)}
.tt-sienta{display:block;width:calc(100% - 28px);margin:10px 14px 0;padding:12px;border-radius:16px;font-size:16px}.tt-sienta small{display:block;font-weight:500;opacity:.9;font-size:12px}
.tt-acc{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 14px 14px}.tt-acc button{background:#f5f0fa;color:#1e1528;border:0;box-shadow:none;border-radius:14px;padding:11px 8px;font-size:13px}.tt-acc button.on{background:#7c5cff;color:#fff}
.tt-start>input{width:100%;margin-bottom:10px}.tt-reto{background:#fff3da;color:#4a3410;border-radius:16px;padding:12px 14px;margin-bottom:10px}.tt-reto small{display:block;font-size:12px}.tt-reto b{font-size:17px;overflow-wrap:anywhere}
.tt-sub{display:block;text-align:center;color:var(--muted);font-size:13px;margin-top:7px}.tt-act{font-size:18px;font-weight:650;margin:0 0 12px;overflow-wrap:anywhere}
.tt-sep{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px;margin:16px 0 10px}.tt-sep::before,.tt-sep::after{content:"";flex:1;height:1px;background:var(--line)}
.tt-pro{width:100%;background:#e4f7ee;color:#176145;border:0;box-shadow:none;font-size:13px;margin-bottom:8px}
.tt-rit{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tt-rit button,.tt-modos button{background:#f5f0fa;color:#1e1528;border:2px solid #f5f0fa;box-shadow:none;border-radius:16px;padding:12px 4px;font-size:14px}.tt-rit button.on,.tt-modos button.on{border-color:#7c5cff;background:#efe9ff}
.tt-numf{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:15px}.tt-numf span{flex:1}.tt-numf b{min-width:62px;text-align:center}.tt-numf button{width:42px;height:42px;padding:0;border-radius:50%;background:#f5f0fa;color:#1e1528;box-shadow:none;font-size:20px}
.tt-lab{font-size:14px;font-weight:650;margin:18px 0 8px}.tt-modos{display:grid;gap:8px}.tt-modos button{text-align:left;padding:11px 14px}.tt-modos b,.tt-modos small{display:block}.tt-modos small{font-weight:450;font-size:13px;color:var(--ink2)}
.tt-man{display:flex!important;align-items:center;gap:10px;padding:10px 0;font-size:14px;font-weight:500;color:var(--ink)}.tt-man input{width:22px;height:22px;flex:none;margin:0;accent-color:#7c5cff}
.tt-cosa{display:flex;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}.tt-cosa .grow>b{display:block;font-size:15px;overflow-wrap:anywhere}.tt-cosa.ya .grow>b{text-decoration:line-through;color:var(--muted)}.tt-cosa small{font-size:12px;color:var(--muted)}
.tt-est{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:3px}.tt-est button{padding:4px 8px;font-size:12px;border-radius:9px;background:#f5f0fa;color:#1e1528;box-shadow:none;min-height:28px}.tt-est button.on{background:#7c5cff;color:#fff}
.tt-ir{padding:9px 12px;font-size:13px;background:#efe9ff;color:#4a2fc0;box-shadow:none;flex:none}.tt-qx{flex:none;padding:8px 4px!important}.tt-add{margin-top:12px}.tt-add input{flex:1}
.tt-txt2{display:block;background:none;color:var(--lila-t,#5a3fd6);border:0;box-shadow:none;padding:10px 0;font-size:14px;text-align:left}
.tt-ayer{background:#f5f0fa;color:#1e1528;border-radius:14px;padding:12px;font-size:14px}.tt-ayer div{display:flex;gap:8px;margin-top:8px}.tt-ayer button,.tt-pk button{background:#fff;color:#1e1528;border:1px solid #e3d9ec;box-shadow:none;font-size:13px;padding:8px 12px}
.tt-pk{padding:10px 0;border-bottom:1px solid var(--line)}.tt-pk b{display:block;margin-bottom:7px;overflow-wrap:anywhere}.tt-pk>div{display:flex;gap:6px;flex-wrap:wrap}
.tt-desp p{margin:0 0 8px;font-size:14px;line-height:1.5}.tt-bar{height:10px;border-radius:99px;background:var(--vacio,#efe8f6);overflow:hidden;margin-bottom:12px}.tt-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7c5cff,#f0508c)}
.tt-pis{border-top:1px solid var(--line);margin-top:8px;padding-top:12px}.tt-cd{width:100%;margin-bottom:14px;padding:13px}
.tt-hist summary{font-weight:650;cursor:pointer}.tt-h{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}.tt-h:first-of-type{margin-top:10px}.tt-h b{display:block;font-size:14px}.tt-h small{font-size:12px;color:var(--muted)}
.tt-vie ul{margin:0 0 8px;padding-left:20px;font-size:14px}.tt-vie p{margin:0 0 8px}.tt-cerrado p{margin:0 0 12px}
.tt-gestos{display:grid;gap:8px;margin:8px 0 12px}.tt-gestos.tt-dos{grid-template-columns:1fr 1fr}.tt-gestos.tt-tres{grid-template-columns:repeat(3,1fr)}.tt-gestos button,.tt-lista button{background:#f5f0fa;color:#1e1528;box-shadow:none;border:0;padding:12px 14px;border-radius:14px;font-size:14px;text-align:left;width:100%}.tt-gestos.tt-tres button{text-align:center;padding:12px 4px}.tt-lista{display:grid;gap:7px;max-height:50vh;overflow-y:auto}
.tt-si{padding:8px 0;font-weight:650;border-bottom:1px solid var(--line)}.tt-si::before{content:"✓ ";color:#2fb37a}
.tt-llega{text-align:center}.tt-llega h3{margin-top:0}.tt-llega blockquote{margin:10px 0;font-family:Caveat,cursive;font-weight:700;font-size:26px;line-height:1.15;overflow-wrap:anywhere}.tt-gr{font-size:58px;line-height:1.2}.tt-gr small,.tt-at b{display:block;font-size:14px;color:var(--muted)}.tt-at{margin:10px 0;font-size:16px}
.tt-puerta{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin-bottom:14px;background:#fff;color:#1e1528;border:1px solid var(--line);box-shadow:var(--sombra);border-radius:18px;padding:12px 14px;font-size:13px;font-weight:500}.tt-puerta b{display:block;font-size:15px}.tt-puerta em{font-style:normal;font-weight:650;color:var(--ink2);flex:none}
#ttBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom));z-index:40;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);background:#2a1d4a;color:#fff;border:0;border-radius:99px;padding:11px 16px;box-shadow:0 8px 24px #0004;font-size:14px}#ttBar i{width:9px;height:9px;border-radius:50%;background:#ff8fb4;flex:none}#ttBar.d i{background:#7fe0b8}#ttBar.p i{background:#ffcf5c}#ttBar b{font-variant-numeric:tabular-nums}#ttBar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
body.pl-abierto #ttBar{display:none}
.tt-elige{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.tt-elige.tt-e4{grid-template-columns:repeat(4,1fr)}.tt .tt-elige button,.tt-elige button{display:flex;flex-direction:column;align-items:center;padding:11px 2px;border-radius:16px;font-size:12px;font-weight:600;border:2px solid transparent;box-shadow:none}.tt-elige b{font-family:Fredoka,system-ui;font-weight:600;font-size:21px;line-height:1.1}
.tt .tt-elige button{background:rgba(255,255,255,.13);color:#fff}.tt .tt-elige button.on{background:#ffd36b;color:#2a1d4a}.tt-dura{margin-bottom:10px}.tt-dura button{background:#f5f0fa;color:#1e1528}.tt-dura button.on{border-color:#7c5cff;background:#efe9ff}
.tt .tt-preg{font-family:Fredoka,system-ui;font-weight:600;font-size:21px;text-align:center;margin:8px 0 2px;color:#fff;text-transform:none;letter-spacing:0}.tt-q2{margin:4px 0}.tt .tt-pie{margin-top:auto}.tt .tt-que .tt-txt{color:#fff}
@media(max-height:700px){.tt-desc .tt-esce{max-width:210px!important}}
.tt-llam{margin:10px 14px 0;padding:14px;border-radius:18px;background:#f5f0fa;color:#1e1528;text-align:center}.tt-llam>b{font-family:Fredoka,system-ui;font-weight:600;font-size:20px}.tt-llam p{margin:4px 0 12px;font-size:14px;line-height:1.45}.tt-llega .tt-fbs{margin-bottom:4px}.tt-gestos button.on{outline:2px solid #7c5cff}.tt-linea-o .tt-txt{color:#fff}
.tt-arena{position:relative;overflow:hidden;border-radius:26px;padding:16px;margin-bottom:14px;color:#fff;background:radial-gradient(120% 90% at 85% 0%,#ff5a3c,#c3185c 45%,#3a1050 100%)}.tt-arena::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.055) 0 16px,transparent 16px 44px);pointer-events:none}.tt-arena>*{position:relative}
.tt-ac{display:flex;align-items:center;gap:6px;margin:-4px 0 10px -6px}.tt-ac svg{width:132px;height:135px;flex:none}.tt-ac b{font-family:Fredoka,system-ui;font-weight:700;font-size:clamp(20px,6.4vw,27px);line-height:1.08;text-wrap:balance;overflow-wrap:anywhere}
.tt-arena input{width:100%;margin-bottom:10px}.tt-arena .tt-go{background:#ffd36b;color:#3a1050;font-weight:700;font-size:17px;box-shadow:0 5px 0 #0003}.tt-arena .tt-go:active{transform:translateY(3px);box-shadow:0 2px 0 #0003}.tt-arena .tt-dura button{background:rgba(255,255,255,.16);color:#fff}.tt-arena .tt-dura button.on{background:#fff;color:#c3185c;border-color:#fff}
.tt-arena .tt-sienta{width:100%;margin:10px 0 0;background:rgba(255,255,255,.18);color:#fff;border:0;box-shadow:none}.tt-arena .tt-act{color:#fff}.tt-arena .tt-llam{margin:0;background:rgba(0,0,0,.24);color:#fff}.tt-arena .tt-sec{background:rgba(255,255,255,.18);color:#fff;border:0}
html.oscuro body .tt-arena .tt-go,html.oscuro body .tt .tt-elige button.on{background:var(--x1,#ffd36b);color:var(--x1b,#3a1050)}html.oscuro body .tt-arena .tt-dura button.on{background:var(--x2,#fff);color:var(--x2b,#c3185c);border-color:var(--x2,#fff)}html.oscuro body .tt-boc{background:var(--x2,#fff);color:var(--x3,#1e1528)}html.oscuro body .tt-arena{background:radial-gradient(120% 90% at 85% 0%,var(--x4,#e0452a),var(--x5,#a3134c) 45%,var(--x6,#2c0c3e) 100%)}
.tt-df{display:flex;align-items:center;gap:10px;margin-bottom:9px}.tt-df b{width:42px;font-size:15px}.tt-df i{flex:1;height:20px;border-radius:8px;background:var(--vacio,#efe8f6);overflow:hidden}.tt-df u{display:block;height:100%;border-radius:8px;background:#7c5cff;transition:width .6s}.tt-df u.Achi{background:#f0508c}.tt-df em{font-style:normal;font-weight:700;font-size:13px;min-width:72px;text-align:right;font-variant-numeric:tabular-nums}
.tt-dt{margin:2px 0 4px;font-weight:700;font-size:15px}.tt-duelo .tt-numf{margin-bottom:10px}.tt-duelo .tt-numf small{display:block;font-size:12px;color:var(--muted)}.tt-duelo .tt-bar{margin:0}
.tt.tt-brava::before{content:"";position:fixed;inset:0;max-width:none;background:radial-gradient(130% 85% at 50% 105%,#ff6a2b,#d3164f 42%,rgba(90,10,60,.55) 80%);opacity:var(--calor,.1);transition:opacity 1s linear;pointer-events:none}.tt.tt-brava>*{position:relative}.tt-brava .tt-arco{stroke:#ffd36b}
.tt-esprint .tt-num b{animation:tt-pum 1s ease-in-out infinite}.tt-furia::before,.tt-alarma .tt-num b{animation:tt-pum2 .9s ease-in-out infinite}@keyframes tt-pum{50%{transform:scale(1.1)}}@keyframes tt-pum2{50%{opacity:.6}}.tt.tt-alarma{background:radial-gradient(120% 70% at 50% 0%,#e0522e,#5a1030 75%)}.tt-alarma .tt-arco{stroke:#ffd36b}
.tt .tt-coach{width:154px;height:150px}.tt-coach{overflow:visible;clip-path:inset(-40px -60px 0 -40px)}
#ttFlash{position:fixed;inset:0;z-index:9800;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;color:#fff;background:rgba(195,24,92,.93);animation:tt-fl .18s ease-out}#ttFlash.num{background:rgba(26,8,34,.55)}#ttFlash.amarilla{background:rgba(255,206,58,.96);color:#33210a}#ttFlash.roja{background:rgba(214,24,38,.96)}
#ttFlash b{font-family:Fredoka,system-ui;font-weight:700;font-size:clamp(44px,15vw,84px);line-height:.98;text-wrap:balance;overflow-wrap:anywhere;animation:tt-zas .32s cubic-bezier(.2,1.6,.4,1)}#ttFlash.num b{font-size:min(56vw,260px)}#ttFlash span{font-weight:700;font-size:18px;line-height:1.3;max-width:320px}@keyframes tt-fl{from{opacity:0}}@keyframes tt-zas{from{transform:scale(2.2);opacity:0}}
@media(prefers-reduced-motion:reduce){#ttFlash,#ttFlash b,.tt-esprint .tt-num b,.tt-furia::before,.tt-alarma .tt-num b{animation:none}}
.tt-rondas{margin-top:14px;border-top:1px solid var(--line)}.tt-rondas summary{padding:13px 0;font-size:14px;font-weight:650;cursor:pointer;color:var(--ink2)}
html.oscuro .tt.tt-dia{background:#17101f;color:#f4edf9}html.oscuro .tt-go2,html.oscuro .tt-ir{background:#33285a;color:#d3c7ff}html.oscuro .tt-txt2{color:#b9a8ff}
</style>`);
})();
