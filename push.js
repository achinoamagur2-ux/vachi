/* =====================================================================
   Vachi · Notificaciones push (llegan con la app cerrada)
   Android: Chrome. iPhone: con Vachi instalada en la pantalla de inicio (iOS 16.4+).
   El envío lo hace el mini-servidor gratis de Cloudflare (push-worker.js),
   cuya dirección escribe publicar.py en config.js → VYA_CONFIG.push
   Se carga DESPUÉS del script principal.
   ===================================================================== */
(function(){
const SERVIDOR = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
const HOGAR = (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi";
const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
const instalada = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const soporta = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

function estado(){
  if(!SERVIDOR) return "sin-servidor";
  if(esIOS && !instalada()) return "ios-instalar";
  if(!soporta()) return "no-soporta";
  if(Notification.permission==="denied") return "denegado";
  if(Notification.permission==="granted" && localStorage.getItem("vachi-push")) return "activo";
  return "inactivo";
}
window.estadoNotificaciones = estado;

const b64aBytes = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)), c=>c.charCodeAt(0));
const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch(e){ return "" } };

async function suscribir(forzar, otraVez){
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  // Una vez al día, y al pulsar «Activar»: si la suscripción es de otra clave (servidor nuevo), no sirve y se hace otra
  const deHoy = s => s.endpoint+"|"+yo+"|"+HOGAR+"|"+hoy();
  if(sub && (forzar || localStorage.getItem("vachi-push")!==deHoy(sub))){
    try{
      const {clave} = await (await fetch(SERVIDOR+"/clave")).json(), k = sub.options && sub.options.applicationServerKey;
      if(clave && k){ const a = new Uint8Array(k), b = b64aBytes(clave); if(a.length!==b.length || a.some((x,i)=>x!==b[i])){ await sub.unsubscribe(); sub = null; } }
    }catch(e){}
  }
  if(!sub){
    const {clave} = await (await fetch(SERVIDOR+"/clave")).json();
    sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64aBytes(clave)});
  }
  // con la fecha dentro se reenvía una vez al día: si el servidor perdió el móvil, los avisos vuelven solos
  const marca = deHoy(sub);
  if(forzar || localStorage.getItem("vachi-push")!==marca){
    const r = await fetch(SERVIDOR+"/suscribir",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hogar:HOGAR,quien:yo,sub:sub.toJSON(),tz:tz()})});
    if(!r.ok) throw new Error("servidor "+r.status);
    // el servidor sabe que a esta suscripción ya no le llega nada (pasa en el iPhone, que la sigue dando por buena): se hace otra
    const j = await r.json().catch(()=>({})); if(j.muerta && !otraVez){ await sub.unsubscribe(); return suscribir(true, true); }
    localStorage.setItem("vachi-push", marca);
  }
  return sub;
}

/* Suscripción nueva de verdad y prueba de ida y vuelta. true = este móvil recibe avisos */
let reparando = null;
const repara = () => reparando = reparando || (async()=>{ try{
    const {clave} = await (await fetch(SERVIDOR+"/clave")).json(); if(!clave) return false;             // sin servidor no se toca lo que hay
    const reg = await navigator.serviceWorker.ready, vieja = await reg.pushManager.getSubscription(); if(vieja) await vieja.unsubscribe();
    await suscribir(true);
    const r = await fetch(SERVIDOR+"/enviar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hogar:HOGAR,para:yo,titulo:"🔔 Avisos al día",cuerpo:`Este móvil ya recibe los avisos de ${otra(yo)}`,tag:"vachi-prueba"})});
    if(!r.ok || !(await r.json()).enviados) return false;
    bien(); return true;
  }catch(e){ return false; }finally{ reparando = null; } })();
const bien = () => { S.avisoBien = {...(S.avisoBien||{}), [yo]:Date.now()}; localStorage.setItem(REV,"1"); guardar(); };
const REV = "vachi-push-31dic";
const noLlega = q => ((S.avisoFalla||{})[q]||0) > ((S.avisoBien||{})[q]||0);
window.avisosNoLlegan = noLlega;

window.activarNotificaciones = async function(){
  if(!yo){ elegirPersona(); return; }
  const e = estado();
  if(e==="sin-servidor"){ toast("Las notificaciones aún no están montadas. Ejecuta publicar.py 🔔",4000); return; }
  if(e==="ios-instalar"){ instruccionesIOS(); return; }
  if(e==="no-soporta"){ toast("Este navegador no admite notificaciones. Usa Chrome en Android o instala Vachi en el iPhone",4500); return; }
  if(e==="denegado"){ instruccionesDenegado(); return; }
  try{
    const p = await Notification.requestPermission();
    if(p!=="granted"){ toast("Sin permiso no puedo avisarte 🥺",3000); return; }
    if(!await repara()) await suscribir(true);
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification("🔔 ¡Listo, "+yo+"!",{body:"Así te llegarán los avisos de "+otra(yo)+", aunque Vachi esté cerrada",icon:"icon-192.png",badge:"icon-192.png",tag:"vachi-prueba"});
    toast("🔔 Notificaciones activadas",3000); pintar();
  }catch(err){ toast("No pude activar las notificaciones. Revisa tu conexión e inténtalo otra vez",4000); }
};

window.probarNotificacion = async function(){
  try{
    await suscribir(false);
    const r = await (await fetch(SERVIDOR+"/enviar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hogar:HOGAR,para:yo,titulo:"💕 Prueba de Vachi",cuerpo:"Si ves esto, las notificaciones funcionan",tag:"vachi-prueba"})})).json();
    if(!r.enviados){
      // el servidor no tiene este móvil (o su suscripción caducó): se apunta de nuevo y se prueba otra vez
      await suscribir(true);
      const r2 = await (await fetch(SERVIDOR+"/enviar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hogar:HOGAR,para:yo,titulo:"💕 Prueba de Vachi",cuerpo:"Si ves esto, las notificaciones funcionan",tag:"vachi-prueba"})})).json();
      toast(r2.enviados?"📨 Arreglado y enviada. Debería llegarte en unos segundos":r2.moviles===0?"El servidor aún no ve tu móvil. Prueba en un minuto":"El envío ha fallado. Prueba otra vez en un rato",4500); return;
    }
    toast("📨 Enviada. Debería llegarte en unos segundos",4000);
  }catch(e){ toast("No pude conectar con el servidor de avisos",3500); }
};

function instruccionesIOS(){
  abrir(`<h3>🔔 Avisos en iPhone</h3>
    <div class="muted" style="margin-bottom:12px">Apple solo deja enviar notificaciones a apps instaladas. Son 3 pasos:</div>
    <ol class="pasos-ios">
      <li>Abre esta página en <b>Safari</b></li>
      <li>Pulsa el botón <b>Compartir</b> <span class="ico-share">⬆︎</span> y elige <b>«Añadir a pantalla de inicio»</b></li>
      <li>Abre Vachi <b>desde el icono nuevo</b> y pulsa aquí «Activar notificaciones»</li>
    </ol>
    <button style="width:100%;margin-top:14px" onclick="cerrar()">Entendido</button>`);
}
function instruccionesDenegado(){
  abrir(`<h3>🔕 Notificaciones bloqueadas</h3>
    <div class="muted" style="margin-bottom:10px">En algún momento se pulsó «No permitir». Para volver a activarlas:</div>
    <ol class="pasos-ios">
      ${esIOS?`<li>Ajustes del iPhone → <b>Notificaciones</b> → <b>Vachi</b> → activa «Permitir notificaciones»</li>`
             :`<li>Mantén pulsado el icono de Vachi → <b>Información de la app</b> → <b>Notificaciones</b> → actívalas</li><li>O en Chrome: ⋮ → Configuración → Configuración de sitios → Notificaciones → permite github.io</li>`}
      <li>Vuelve a Vachi y pulsa «Activar notificaciones»</li>
    </ol><button style="width:100%;margin-top:14px" onclick="cerrar()">Ok</button>`);
}

/* ---------- Enviar un aviso a la otra ---------- */
const ultimos = {};
function avisar(para, titulo, cuerpo, url, tag){
  if(!SERVIDOR || !para || para===yo) return;
  const k = tag+"|"+para+"|"+titulo; if(ultimos[k] && Date.now()-ultimos[k] < 8000) return; ultimos[k]=Date.now();
  // devuelve {ok} o {falla:"movil"|"red"}; si su móvil no está apuntado, se deja dicho para que se arregle al abrir Vachi
  return fetch(SERVIDOR+"/enviar",{method:"POST",headers:{"Content-Type":"application/json"},keepalive:true,
    body:JSON.stringify({hogar:HOGAR,para,titulo,cuerpo:cuerpo||"",url:url||"./",tag:tag||"vachi"})}).then(async r=>{ if(!r.ok) return {falla:"red"}; const j = await r.json();
      if(j.enviados!==0) return {ok:true};
      if(j.moviles && (j.fallos||[]).every(x=>x<400 || x===429 || x>=500)) return {falla:"red"};   // Google o Apple saturados: el móvil está bien
      if(!noLlega(para)){ S.avisoFalla = {...(S.avisoFalla||{}), [para]:Date.now()}; guardar(); } return {falla:"movil"}; }).catch(()=>({falla:"red"}));
}
window.avisarA = avisar;

function envolver(nombre, despues){
  const orig = window[nombre]; if(typeof orig!=="function") return;
  window[nombre] = function(...args){
    const antes = {yo, n:(S.notas||[]).length};
    const r = orig.apply(this, args);
    try{ despues(args, antes); }catch(e){}
    return r;
  };
}
const ahora = t => t && Date.now()-t < 5000;

envolver("necesitoAmor", ()=>{ const p=(S.pedidosAmor||[])[0];
  if(p&&p.de===yo&&ahora(p.ts)) avisar(otra(yo),`💗 ${yo} necesita amor`,`Le llegó tu mensaje: «${p.mensaje}». Toca para mandarle un abrazo`,"./","amor"); });
envolver("atenderAmor", ([id,como])=>{ const p=(S.pedidosAmor||[]).find(x=>x.id===id);
  if(p&&p.atiende===yo) avisar(p.de, como==="abrazo"?`🫂 ${yo} va con un abrazo`:`💌 ${yo} te va a escribir algo bonito`, "Ya viene 💕","./","amor-resp"); });
envolver("guardarAnimo", ([v,necesita,nota])=>{ if(v>1) return;
  const que=(necesita||[]).length&&typeof textoNecesita==="function"?textoNecesita(S.animo[hoy()][yo]):"";
  avisar(otra(yo),`🫂 ${yo} tiene un día difícil`, que?`Necesita: ${que}`:(nota||"¿Le mandas una notita o un abrazo?"),"./","animo"); });
envolver("atenderAnimo", ([p])=>{ avisar(p,`💗 ${yo} va a cuidarte`,"Ya lo sabe y va para allá","./","animo-resp"); });
envolver("enviarAyuda", ()=>{ const a=(S.ayudas||[])[0]; if(!a||a.de!==yo||a.fecha!==hoy()) return;
  const t=(typeof AYUDAS!=="undefined"&&AYUDAS.find(x=>x[0]===a.tipo))||["","🙋","Necesita algo"];
  avisar(otra(yo),`${t[1]} ${yo}: ${t[2]}`, a.texto||"Toca para decirle que te encargas","./?v=horario","ayuda"); });
envolver("ayudar", ([id])=>{ const a=(S.ayudas||[]).find(x=>x.id===id); if(!a) return;
  const t=(typeof AYUDAS!=="undefined"&&AYUDAS.find(x=>x[0]===a.tipo))||["","🙋","eso"];
  avisar(a.de,`💪 ${yo} se encarga`, `«${t[2]}» resuelto 💕`,"./?v=horario","ayuda-resp"); });
envolver("enviarNota", (args,antes)=>{ const n=(S.notas||[])[0];
  if(n&&n.de===yo&&(S.notas||[]).length>antes.n) avisar(otra(yo),`💌 Notita de ${yo}`, n.texto,"./","nota"); });
envolver("elegirModo", ()=>{ if(!yo) return; const c=citaActual(); if(!c[yo]) return;
  if(c[otra(yo)]) avisar(otra(yo),"✨ ¡Ya habéis elegido las dos!","Entrad y tirad los dados de la noche de cita 🎲","./?v=cita","cita");
  else avisar(otra(yo),`💘 ${yo} ya eligió su modo`,"Te toca elegir el tuyo para la noche de cita","./?v=cita","cita"); });
envolver("tirarDados", ()=>{ const c=citaActual(); if(!c.res||!ahora(c.res.en)) return;
  avisar(otra(yo),"🎲 ¡Ya tenemos plan de cita!", IDEAS_CITA[c.res.idea].t,"./?v=cita","cita-plan"); });

/* ---------- El botón de la noche de cita usa las notificaciones de verdad ---------- */
if(SERVIDOR) window.activarAvisos = window.activarNotificaciones;

/* ---------- Avisos suaves: invitar a activarlas ---------- */
(function(){
  const base=window.avisosSuaves;
  window.avisosSuaves=function(){
    const a=base(), e=estado();
    if(yo && (e==="inactivo"||e==="ios-instalar")) a.unshift(["🔔",`Activa las notificaciones para enterarte cuando ${otra(yo)} te necesite`,"activarNotificaciones()"]);
    if(yo && SERVIDOR && noLlega(otra(yo))) a.unshift(["🔕",`A ${otra(yo)} no le llegan los avisos. Que abra Vachi en su móvil y siga lo que le sale`,"ir('inicio')"]);
    return a;
  };
})();

/* ---------- Tarjeta en "Más" ---------- */
(function(){
  const base=V.mas;
  V.mas=()=>{
    const e=estado();
    const txt={activo:"Activadas ✅","sin-servidor":"Sin montar todavía","ios-instalar":"Instala Vachi primero",denegado:"Bloqueadas","no-soporta":"No disponibles aquí",inactivo:"Toca para activarlas"}[e];
    const tile=`<button class="tile" onclick="${e==="activo"?"verNotificaciones()":"activarNotificaciones()"}"><span>🔔</span><b>Notificaciones</b><small>${txt}${e==="activo"?" · elige cuáles":""}</small></button>`;
    return base().replace('<div class="grid2">','<div class="grid2">'+tile);
  };
})();

/* ---------- Al abrir: mantener la suscripción al día ---------- */
if(SERVIDOR && soporta() && Notification.permission==="granted" && yo){
  const alDia = () => navigator.serviceWorker.ready.then(()=>suscribir(false)).catch(()=>{});
  alDia(); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) alDia(); });   // la app instalada puede pasar días sin recargarse
}

/* ---------- Este móvil no recibe avisos: arreglarlo solo o pedirlo una vez al día (Achi, 31 dic: a Vale no le llegaba nada) ---------- */
let pedido = 0;
async function revisa(){
  if(!SERVIDOR || !yo || document.hidden || !navigator.onLine || reparando || (window.VachiEntrada && VachiEntrada.estado()==="fuera")) return;
  const e = estado(), falla = noLlega(yo), t = (S.avisoFalla||{})[yo]||0;
  if(soporta() && Notification.permission==="granted" && !(esIOS && !instalada())){
    if((falla || !localStorage.getItem(REV)) && pedido!==(t||1)){ pedido = t||1; if(await repara()){ if(falla) toast(`🔔 Arreglado: ya te llegan los avisos de ${otra(yo)}`,4000); return; } if(falla) pide(e, true); }
    return; }
  if(e==="no-soporta") return;
  if((falla && pedido!==t) || localStorage.getItem("vachi-push-pide")!==hoy()) pide(e, falla) && (pedido = t);
}
function pide(e, falla){
  if(document.querySelector("dialog[open],#splash,#entrada,#tt") || (typeof ocupada==="function" && ocupada())) return false;
  localStorage.setItem("vachi-push-pide", hoy()); const o = otra(yo);
  if(e==="ios-instalar"){ instruccionesIOS(); return true; } if(e==="denegado"){ instruccionesDenegado(); return true; }
  abrir(`<h3 style="margin-top:0">🔔 No te llegan los avisos</h3><p style="margin:0 0 14px">${falla?`${o} te ha llamado y tu móvil no se ha enterado.`:`Si ${o} te llama, este móvil no se entera.`} Se arregla con un toque y, si te pregunta, di que sí.</p><button style="width:100%" onclick="cerrar();activarNotificaciones()">Activar los avisos</button><button class="ghost" style="width:100%;margin-top:6px" onclick="cerrar()">Ahora no</button>`);
  return true;
}
addEventListener("load",()=>{ setTimeout(revisa,5000); setInterval(revisa,8000); });

const st=document.createElement("style");st.textContent=`
.pasos-ios{margin:0;padding-left:20px;display:grid;gap:10px;font-size:.95rem;line-height:1.35}
.pasos-ios li::marker{color:#f0508c;font-weight:800}
.ico-share{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#eef3ff;color:#2f6bff;font-size:.8rem;vertical-align:-3px}`;
document.head.appendChild(st);
if(typeof pintar==="function") pintar();
})();
