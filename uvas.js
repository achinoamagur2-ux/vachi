/* =====================================================================
   Vachi · 🏰 Las doce: el reino de los deseos — 2/2: la noche y el Árbol
   (guion de Achi, 31 dic)
   - La invitación: los tres primeros actos de la película, con Lumi de guía.
   - Antes de medianoche cada una guarda un deseo en cada una de sus doce
     uvas (una por mes), escribe el mensaje secreto de su copa y una carta a
     su yo del futuro que se queda en una botella un año.
   - A las 00:00 (Madrid) la película va por el reloj: los dos móviles a la
     vez, sin avisos y también sin conexión. Se toca para tragar.
   - Después: las copas, que chocan tocando las dos a la vez, el mensaje
     secreto de la otra, el deseo de enero y el final de la película.
   - El Árbol: doce ramas, dos frutas por rama. El día 1 de cada mes se abren
     las dos. La misión de cada una es cumplir la de la otra; quien la pidió
     la marca, se vuelve de oro (+20 ⭐) y el reino crece.
   Guarda S.uvas27 (deseos, cartas y cumplidos con fecha) y
   hogares/<código>__uvas (lo de en directo). La película está en
   uvas-cine.js. Todo color va en var(--uvc,…) para que el modo oscuro
   automático no lo cambie: aquí siempre es de noche.
   ===================================================================== */
(function(){
"use strict";
const C = window.UVcine; if(!C) return;
const T0 = Date.UTC(2026,11,31,23,0,0), ISR = T0-3600e3, CHI = T0+4*3600e3, INI = -34, BUCLE = [82,112], ANIO = 2027, PREMIO = 20, BOT = Date.UTC(2027,11,31,11,0,0);
const MES = C.MES, $i = id=>document.getElementById(id), ahora = ()=>Date.now(), seg = ()=>(ahora()-T0)/1000;
const yoQ = ()=>PERSONAS.includes(yo)?yo:"", laOtra = q=>q==="Vale"?"Achi":"Vale";
const lee = ()=>{ try{ return JSON.parse(localStorage.getItem("vachi-uvas"))||{}; }catch(e){ return {}; } }, marca = o=>{ try{ localStorage.setItem("vachi-uvas",JSON.stringify({ ...lee(), ...o })); }catch(e){} };
const HOG = ()=>(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi";
const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion:reduce)").matches; }catch(e){ return false; } };

/* ================= Datos ================= */
const D = ()=>S.uvas27||{}, de = q=>D()[q]||{};
function cambia(f){ const d = JSON.parse(JSON.stringify(D())); f(d); S.uvas27 = d; guardar(); }
const deseo = (q,m)=>((de(q).d||{})["m"+m]||"").trim(), cuantas = q=>MES.reduce((n,_,m)=>n+(deseo(q,m)?1:0),0);
const madura = m=>m===0 ? ahora()>=T0 : ahora()>=new Date(ANIO,m,1).getTime();
/* enero se escribe antes de medianoche; los otros meses, hasta el 6 de enero, por si la cena se alarga */
const puede = m=>seg()<0 || m>0 && !madura(m) && ahora()<T0+6*86400e3, faltan = q=>MES.map((_,m)=>m).filter(m=>!deseo(q,m)&&puede(m));
const oro = (q,m)=>(D().hecho||{})[q+m], cumplidos = ()=>Object.keys(D().hecho||{}).length;
const foto = n=>`uvas/${n}.webp?v=${C.VER}`;
const IDEAS = [
  ["Empezar algo que llevo años dejando para luego","Un desayuno largo cada domingo","Decir que no sin dar explicaciones"],
  ["Una carta escrita a mano","Una noche sin móviles","Que me saques a bailar en la cocina"],
  ["Cambiar algo de la casa que me haga ilusión","Una planta que sobreviva","Un rincón solo mío"],
  ["Un fin de semana fuera, sin plan","Despertarnos con otras vistas","Un tren a cualquier sitio"],
  ["Dormir bien un mes entero","Un masaje que no tenga que pedir","Moverme por gusto"],
  ["Una fiesta en la que no recoja yo","Celebrar algo sin motivo","Bailar hasta que duelan los pies"],
  ["Un baño de noche en el mar","Leer un libro entero en la playa","Comer sandía sin horario"],
  ["Pisar un país nuevo","Perdernos a propósito","Volver con una historia que contar"],
  ["Aprender algo contigo","Un curso solo por gusto","Que me enseñes una cosa tuya"],
  ["Cobrar lo que vale mi trabajo","Un día libre entre semana","Ahorrar para algo nuestro"],
  ["Una comida con toda la gente que quiero","Llamar más a los de lejos","Una foto en la que salgamos bien todos"],
  ["Algo que parezca una locura","Que nieve en Barcelona","Un sí a la pregunta más rara"]];
/* uvas vacías: las rellena la app */
const ABSURDOS = { Vale:["Que los calcetines vuelvan de la lavadora de dos en dos","Que alguien invente la croqueta infinita","Que la aspiradora pida perdón al chocar","Que las maletas se hagan solas y con criterio","Que la almohada esté fría por los dos lados","Que suene mi canción justo al entrar en la fiesta","Que una gaviota me devuelva el bocadillo","Que me asciendan a pasajera de ventanilla vitalicia","Que se me pegue un idioma mientras duermo","Encontrar un billete en un abrigo cada lunes","Que el grupo de la familia se silencie solo","Que un pingüino me pida consejo"],
  Achi:["Que el lunes empiece a las doce","Que las plantas avisen cuando tienen sed","Que los táperes encuentren su tapa","Que el asiento de al lado vaya siempre vacío","Que la siesta cuente como deporte","Que el confeti se recoja solo","Que la arena se quede en la playa","Que el avión tenga cocina y me dejen entrar","Aprender a silbar con dos dedos y usarlo para todo","Que la oferta sea oferta de verdad","Que el postre llegue antes que las preguntas","Tener un doble que vaya a los recados"] };
const texto = (q,m)=>deseo(q,m)||ABSURDOS[q][m], deApp = (q,m)=>!deseo(q,m);

/* ================= En directo entre los dos móviles ================= */
let ref = null, vivo = {}, corta = null, ult = 0;
const nubeLista = ()=>{ try{ return !!(window.firebase && firebase.apps && firebase.apps.length && firebase.firestore); }catch(e){ return false; } };
function escucha(){ if(corta || !nubeLista()) return; try{ ref = firebase.firestore().collection("hogares").doc(HOG()+"__uvas"); corta = ref.onSnapshot(d=>{ vivo = d.exists ? d.data()||{} : {}; },()=>{}); }catch(e){} }
let mio = {};
function di(o){ const q = yoQ(); if(!q || !N || N.modo!=="vivo") return; mio = { ...mio, ...o, en:ahora() }; escucha(); if(ref) ref.set({ [q]:mio },{ merge:true }).catch(()=>{}); }
const presente = q=>{ const v = vivo[q]; return !!(v && v.en && !v.fuera && ahora()-v.en<50000); };

/* ================= Sonido ================= */
const PISTAS = { noche:{ ini:INI, bucle:BUCLE }, peli:{ ini:0 } };
const Son = (()=>{ let ac, src, sal, mudo = false, ini = 0, cual = "", bucle = ""; const buf = {}, pide = {}; const abre = ()=>{ if(!ac){ const X = window.AudioContext||window.webkitAudioContext; if(!X) return null; ac = new X(); sal = ac.createGain(); sal.gain.value = mudo?0:1; sal.connect(ac.destination); try{ if(navigator.audioSession) navigator.audioSession.type = "playback"; }catch(e){} } return ac; };
  const carga = (n="noche")=>pide[n] || (pide[n] = fetch(`uvas/${n}.mp3?v=`+C.VER).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>new Promise((ok,mal)=>abre().decodeAudioData(b,ok,mal))).then(b=>{ buf[n] = b; }).catch(()=>{ pide[n] = null; }));
  const para = ()=>{ if(src){ const [a,g] = src; src = null; try{ g.gain.setTargetAtTime(0,ac.currentTime,.05); a.stop(ac.currentTime+.35); }catch(e){} } };
  function toca(n,t,bu){ const b = buf[n], P = PISTAS[n]; if(!b || !ac || ac.state!=="running") return; para(); cual = n; bucle = bu?bu.join():""; ini = ac.currentTime-t; let o = t-P.ini; if(!bu && o>=b.duration) return void(src = null);
    const a = ac.createBufferSource(), g = ac.createGain(); a.buffer = b; a.connect(g); g.connect(sal); g.gain.setValueAtTime(0,ac.currentTime); g.gain.linearRampToValueAtTime(1,ac.currentTime+.06); if(bu){ a.loop = true; a.loopStart = bu[0]-P.ini; a.loopEnd = Math.min(b.duration-.02,bu[1]-P.ini); if(o>=a.loopEnd) o = a.loopStart+(o-a.loopStart)%(a.loopEnd-a.loopStart); }
    if(o>=0) a.start(0,o); else a.start(ac.currentTime-o,0); src = [a,g]; }
  return { carga, abre, para, desbloquea(){ if(abre() && ac.state!=="running") ac.resume().catch(()=>{}); }, get suena(){ return !!ac && ac.state==="running"; },
    /* si el audio y el reloj se separan más de una décima, se recoloca */
    cuida(n,t,bu){ if(!ac || ac.state!=="running") return; if(!buf[n]) return void carga(n); if(!bu && t-PISTAS[n].ini>=buf[n].duration) return; if(!src || cual!==n || bucle!==(bu?bu.join():"") || Math.abs((ac.currentTime-ini)-t)>.12) toca(n,t,bu); }, mudo(m){ mudo = m; if(sal) sal.gain.setTargetAtTime(m?0:1,ac.currentTime,.03); }, get callado(){ return mudo; },
    trago(){ if(!ac || ac.state!=="running" || mudo) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(330,t); o.frequency.exponentialRampToValueAtTime(110,t+.09); o.frequency.exponentialRampToValueAtTime(240,t+.17); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.32,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.2); o.connect(g); g.connect(sal); o.start(t); o.stop(t+.22); },
    copas(){ if(!ac || ac.state!=="running" || mudo) return; const t = ac.currentTime; for(const [d,f,v] of [[0,2350,.2],[0,3710,.13],[0,5890,.07],[.045,2790,.16],[.045,4410,.09]]){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001,t+d); g.gain.exponentialRampToValueAtTime(v,t+d+.004); g.gain.exponentialRampToValueAtTime(.0001,t+d+1.5); o.connect(g); g.connect(sal); o.start(t+d); o.stop(t+d+1.6); } },
    cierra(){ para(); if(ac){ ac.close().catch(()=>{}); ac = null; for(const n in PISTAS) buf[n] = pide[n] = null; } } }; })();

/* ================= La noche ================= */
let N = null;                                     // lo que está pasando ahora en la azotea
const vibra = p=>{ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} };
/* de qué segundo a qué segundo de la música se queda dando vueltas cada página de la invitación */
const VUELTA = [[3.1,30.4],[17.8,30.4],[30.4,40.9]];
function abreNoche(op={}){
  if(N) return; const q = yoQ(); if(!q){ if(window.elegirQuien) elegirQuien(); else toast("Elige primero quién eres"); return; }
  const esc0 = op.escena, cuentoEs = esc0==="cuento", peliEs = esc0==="peli", directo = !esc0 && !op.repite && seg()<C.HASTA+600;
  const el = document.createElement("div"); el.className = "uv"; el.id = "uv"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Las doce: el reino de los deseos");
  el.innerHTML = `<div class="uv-m"><canvas id="uvCv"></canvas><div class="uv-top"><button class="uv-b" id="uvX" aria-label="Cerrar">✕</button><span class="uv-est" id="uvEst"></span><button class="uv-go uv-son" id="uvSo" hidden>Tocad para oír las campanadas</button><button class="uv-b" id="uvS2" aria-label="Quitar el sonido">🔊</button></div><div class="uv-ui" id="uvUi" aria-live="polite"></div></div>`;
  document.body.appendChild(el); document.body.classList.add("uv-abierta");
  const cv = $i("uvCv"), cine = C.crear(cv,{ dpr:PUNTOS[nivel] });
  N = { el, cv, cine, q, o:laOtra(q), modo:cuentoEs?"cuento":esc0?"corta":directo?"vivo":"repite", escena:esc0, ini:performance.now(), base:esc0?op.base||0:-20, trag:[], fase:"peli", v:0, a:0, dedo:false, ch:-1, ui:"", pag:0, pagT:performance.now() };
  mio = { trag:"[]", dedo:0, brindo:0, fuera:0 }; if(directo){ di({}); N.lat = setInterval(()=>di({}),20000); }
  Son.abre(); Son.desbloquea(); if(!cuentoEs&&!peliEs) Son.carga(); if(!esc0||cuentoEs||peliEs) Son.carga("peli"); Son.mudo(Son.callado); $i("uvS2").textContent = Son.callado?"🔇":"🔊";
  $i("uvX").onclick = cierra; $i("uvS2").onclick = e=>{ const m = !Son.callado; Son.mudo(m); e.currentTarget.textContent = m?"🔇":"🔊"; e.currentTarget.setAttribute("aria-label",m?"Poner el sonido":"Quitar el sonido"); };
  for(const g of ["touchend","click"]) el.addEventListener(g,()=>{ if(N) Son.desbloquea(); },{ passive:true }); el.addEventListener("pointerdown",e=>{ Son.desbloquea(); if(e.target.closest("button,textarea")) return; traga(); });
  N.med = ()=>cine.medir(); addEventListener("resize",N.med); N.vis = ()=>{ if(!document.hidden){ Son.desbloquea(); despierta(); } }; document.addEventListener("visibilitychange",N.vis); despierta();
  const yoN = N; ui("abre",`<p class="uv-abriendo">Abriendo el reino…</p><small class="uv-tarda tarde">La primera vez tarda un poco</small>`,"centro"); cine.lista(cuentoEs?"cuento":peliEs||N.modo==="repite"?"peli":undefined).then(()=>{ if(N!==yoN) return; yoN.ini = yoN.modo==="vivo"?yoN.ini:performance.now(); ui("",""); if(cuentoEs) pagina(0); bucle(); if(cuentoEs) cine.lista("todo"); }); }
async function despierta(){ try{ if(N) N.wl = await navigator.wakeLock.request("screen"); }catch(e){} }
function cierra(){ if(!N) return; const n = N; if(n.modo==="vivo") di({ fuera:1, dedo:0 }); N = null; cancelAnimationFrame(n.raf); clearInterval(n.lat); removeEventListener("resize",n.med); document.removeEventListener("visibilitychange",n.vis); try{ n.wl && n.wl.release(); }catch(e){} Son.cierra(); n.el.remove(); document.body.classList.remove("uv-abierta"); if(n.modo==="vivo" && seg()<0) marca({ cerrada:ahora() }); try{ pintar(); }catch(e){} }
const tiempo = ()=>N.modo==="vivo" ? seg() : N.base+(performance.now()-N.ini)/1000;
function traga(){ if(!N || N.fase!=="peli" || N.escena) return; const t = tiempo(); if(t<0 || t>C.FIN_UVAS+2) return; if(N.cine.llenas(N.q,t,est())[0]<1) return; N.trag.push(+t.toFixed(2)); Son.trago(); vibra(18); di({ trag:JSON.stringify(N.trag) }); }
function est(){ const r = { escena:N.fase==="peli"?N.escena:"brindis", pag:N.pag, pt:(performance.now()-N.pagT)/1000, [N.q]:{ trag:N.trag }, brindis:{ v:N.q==="Vale"?N.v:N.a, a:N.q==="Vale"?N.a:N.v, ch:N.ch<0?-1:(performance.now()-N.ch)/1000 } }; if(N.modo==="vivo" && presente(N.o)){ try{ r[N.o] = { trag:JSON.parse(vivo[N.o].trag||"[]") }; }catch(e){} } return r; }
function ui(id,html,clase=""){ if(!N || N.ui===id) return; N.ui = id; const u = $i("uvUi"); u.className = "uv-ui "+clase; u.innerHTML = html; }

let lento = 0, antes = 0, ritmo = 17, nivel = 0; const PUNTOS = [2,1.5,1.1];
function bucle(){ if(!N) return; N.raf = requestAnimationFrame(bucle); const t = tiempo(), ms = performance.now(), dt = Math.min(.1,(ms-antes)/1000); antes = ms;
  if(document.hidden) return; if(N.modo==="cuento") Son.cuida("peli",N.cine.tomas[PAG0[N.pag]][0]+(ms-N.pagT)/1000,VUELTA[N.pag]); else if(N.escena==="peli") Son.cuida("peli",t); else Son.cuida("noche",N.escena?t+36:t,BUCLE);
  // brindis: el dedo de cada una sube su copa
  if(N.fase!=="peli"){ const otra = N.modo==="vivo" && presente(N.o), od = otra ? +vivo[N.o].dedo||0 : N.v>.75?1:0; N.v += ((N.dedo||N.ch>=0?1:0)-N.v)*Math.min(1,dt*4); N.a += ((od||N.ch>=0?1:0)-N.a)*Math.min(1,dt*4); if(N.ch<0 && ((N.v>.93 && N.a>.93) || (otra && +vivo[N.o].brindo>T0))) chinchin(); }
  N.cine.dibuja(t,est()); const g = performance.now()-ms; lento = lento*.95+g*.05; ritmo = ritmo*.95+dt*50; if((lento>24 || ritmo>42) && nivel<2 && ms-(N.cambio||N.ini)>2500){ nivel++; N.cambio = ms; lento = 0; ritmo = 17; N.cine.op.dpr = PUNTOS[nivel]; N.cine.medir(); }
  pasos(t); }
function pasos(t){ const o = N.o, e = $i("uvEst"); if(N.modo==="cuento") return;
  if(N.escena==="peli"){ if(e.textContent) e.textContent = ""; if(t>N.cine.peli-.4) finPeli(); return; }
  if(N.escena){ if(e.textContent) e.textContent = ""; if(t>15.5 && !N.ui){ if(N.escena==="chile") moraleja("Volver"); else { ui("fin",`<button class="uv-go" id="uvF">A por la siguiente</button>`,"abajo"); $i("uvF").onclick = cierra; } } return; }
  const s = N.modo!=="vivo" ? "" : presente(o) ? `${o} está aquí` : t<0 ? `Falta ${o}` : ""; if(e.textContent!==s){ e.textContent = s; e.classList.toggle("si",presente(o)); }
  const so = $i("uvSo"), ca = !Son.suena && !Son.callado && t<C.HASTA && performance.now()-N.ini>900; if(so.hidden===ca){ so.hidden = !ca; e.hidden = ca; }
  if(N.fase==="peli"){
    if(t>=C.HASTA){ N.fase = "brindis"; N.desde = performance.now(); return brinda(); }
    if(t<-90 && N.modo==="vivo"){ const falta = cuantas(N.q)<12||!de(N.q).frase; return ui("esp"+falta+presente(o),`${falta?`<button class="uv-go" id="uvD">Escribir mis deseos</button>`:""}${presente(o)?"":`<button class="uv-sec" id="uvA">Avisar a ${o}</button>`}`,"lago"), $i("uvD") && ($i("uvD").onclick = ()=>{ cierra(); ir("uvas"); }), $i("uvA") && ($i("uvA").onclick = avisa); }
    if(N.modo==="vivo" && t>8 && !N.trag.length && !lee().vista && N.tarde===undefined) N.tarde = t>12 && (performance.now()-N.ini)<9000;
    const ce = t>=34.4 || N.cine.cerca(t), si = ce?"abajo bajito":"lago"; if(N.tarde) return ui("tarde"+ce,`<button class="uv-sec" id="uvR">Verlo desde el principio</button>`,si), $i("uvR").onclick = ()=>{ N.modo = "repite"; N.ini = performance.now(); N.base = -20; N.trag = []; N.tarde = false; ui("",""); };
    if(t>=.8 && t<34.4 && N.cine.llenas(N.q,t,est())[0]>0 && (N.trag.length<2 || N.cine.llenas(N.q,t,est())[0]>3)) return ui("toca"+ce+(N.trag.length<2),`<p class="uv-pista">${N.trag.length<2?"Toca para tragar":"¡Traga, que no te cabe!"}</p>`,si); ui("nada",""); return; }
}
async function avisa(){ const o = N.o, m = Math.max(1,Math.round(-seg()/60)); let r; try{ r = window.avisarA && await avisarA(o,"🏰 Te espero en el reino",m<60?`Quedan ${m} minutos para las campanadas`:"Esta noche, a las 00:00, se abre el reino","./?v=uvas&noche=1","uvas"); }catch(e){} toast(r&&r.ok?`Aviso enviado a ${o}`:`El aviso no le llega a ${o}. Díselo de viva voz`,3200); }
function brinda(){ ui("br",`<div class="uv-br"><p id="uvBt">Tocad las dos a la vez para brindar</p><button class="uv-dedo" id="uvBr" aria-label="Mantener pulsado para brindar"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="a" cx="50" cy="50" r="45" pathLength="100"/></svg><span></span></button><button class="uv-lnk" id="uvSolo" hidden>Brindar ya</button></div>`,"abajo");
  const b = $i("uvBr"), pone = si=>e=>{ e.preventDefault(); if(!N || N.ch>=0) return; if(N.dedo===si) return; N.dedo = si; b.classList.toggle("on",si); if(si) vibra(15); di({ dedo:si?1:0 }); }; b.onpointerdown = e=>{ try{ b.setPointerCapture(e.pointerId); }catch(x){} pone(true)(e); }; b.onpointerup = b.onpointercancel = pone(false); b.oncontextmenu = e=>e.preventDefault();
  b.onkeydown = e=>{ if((e.key===" "||e.key==="Enter")&&!e.repeat) pone(true)(e); }; b.onkeyup = pone(false); const n = N; $i("uvSolo").onclick = ()=>chinchin();
  const tx = setInterval(()=>{ if(N!==n || n.ch>=0){ clearInterval(tx); return; } const otra = n.modo==="vivo"&&presente(n.o), el = $i("uvBt"); if(!el) return; el.textContent = !otra?"Mantén el dedo para brindar":+vivo[n.o].dedo&&!n.dedo?`${n.o} ya tiene el dedo puesto`:n.dedo&&!+vivo[n.o].dedo?`Esperando a ${n.o}`:"Mantened el dedo las dos a la vez"; if(performance.now()-n.desde>25000) $i("uvSolo").hidden = false; },250); }
function chinchin(){ if(!N || N.ch>=0) return; N.ch = performance.now(); N.fase = "frase"; Son.copas(); vibra([30,40,120]); di({ brindo:ahora(), dedo:1 }); marca({ vista:ahora() }); ui("ch",""); const n = N; setTimeout(()=>{ if(N===n) frase(); },3400); }
const parrafos = f=>esc(f).replace(/\n/g,"<br>");
function frase(){ const f = (de(N.o).frase||"").trim(); ui("fr",`<div class="uv-carta uv-pliego"><small>El mensaje secreto de ${N.o}</small>${f?`<p class="uv-mano ${f.length>140?"larga":""}">${parrafos(f)}</p>`:`<p class="uv-mano">Feliz año, ${esc(N.q)}</p><i>${N.o} no dejó mensaje. Que te lo diga ahora</i>`}<button class="uv-go" id="uvE">Abrir su deseo de enero</button></div>`,"centro"); $i("uvE").onclick = enero; }
/* la uva grande con su estrella dentro: al tocarla, la estrella sale volando y trae el deseo */
const regalo = (q,m)=>`<div class="uv-regalo"><small>${MES[m][0]}, ${MES[m][1]}</small><h2>El ${m?"":"primer "}deseo de ${q}</h2><button class="uv-abre" id="uvU" aria-label="Abrir el deseo de ${q}"><i></i><img class="uv-fruta" src="${foto("uva-"+q)}" alt=""><img class="uv-astro" src="${foto("estrella-oro")}" alt=""></button><p class="uv-pide">Toca la uva</p></div>`;
function vuela(b,luego){ b.disabled = true; b.parentNode.classList.add("ya"); vibra([25,60,25,60,40]); Son.trago(); setTimeout(()=>Son.copas(),380); setTimeout(luego,1300); }
function enero(){ ui("en",regalo(N.o,0),"centro");
  $i("uvU").onclick = e=>{ const n = N; vuela(e.currentTarget,()=>{ if(N!==n) return; marca({ abiertas:{ ...(lee().abiertas||{}), 0:1 } }); ui("en2",`<div class="uv-carta uv-pliego"><img class="uv-sello" src="${foto("estrella-oro")}" alt=""><small>${N.o} ha pedido para enero</small><p class="uv-mano">${esc(texto(N.o,0))}</p>${deApp(N.o,0)?`<i>Dejó la uva vacía. Este deseo es de la app</i>`:""}<p class="uv-pide">Tu misión de enero: hacerlo realidad. El 1 de febrero se abre el siguiente.</p><button class="uv-go" id="uvP">Ver el final</button></div>`,"centro"); $i("uvP").onclick = final; }); }; }
/* el día 1 de cada mes, o cuando entre: el deseo de la otra se abre a pantalla completa */
function ceremonia(q,m){ if(document.querySelector(".uv-cere")) return; const e = document.createElement("div"); e.className = "uv uv-cere"; e.setAttribute("role","dialog"); e.setAttribute("aria-label",`El deseo de ${q} para ${MES[m][0].toLowerCase()}`); e.innerHTML = `<button class="uv-b uv-cx" aria-label="Cerrar">✕</button>${regalo(q,m)}`; document.body.appendChild(e); Son.abre(); Son.desbloquea(); const fuera = ()=>{ e.remove(); setTimeout(()=>{ if(!N && !document.querySelector(".uv-cere")) Son.cierra(); },1800); }; e.querySelector(".uv-cx").onclick = fuera;
  e.querySelector("#uvU").onclick = x=>vuela(x.currentTarget,()=>{ if(!e.isConnected) return; fuera(); marca({ abiertas:{ ...(lee().abiertas||{}), [m]:1 } }); verUva(q,m); }); }
/* actos 6 y 7: los doce meses, el castillo, el guiño de Lumi y el título */
function final(){ if(!N) return; if(N.modo==="vivo") di({ dedo:0 }); N.modo = "corta"; N.fase = "peli"; N.escena = "peli"; N.base = N.cine.actos[5]; N.ini = performance.now(); N.cierre = 1; ui("",""); }
function finPeli(){ if(N.ui==="fin") return; const c = N.cierre; ui("fin",c?`<button class="uv-go" id="uvF">Ver el Árbol de los Deseos</button>`:`<button class="uv-go" id="uvF">Volver al reino</button><button class="uv-lnk" id="uvO">Verla otra vez</button>`,"abajo"); $i("uvF").onclick = ()=>{ cierra(); if(c) ir("uvas"); }; if($i("uvO")) $i("uvO").onclick = ()=>{ N.ini = performance.now(); N.base = 0; ui("",""); }; }
function moraleja(boton,luego){ ui("mor",`<div class="uv-moral"><p>Porque los mejores cuentos no se encuentran en los libros. Se construyen con las personas que queremos, las aventuras que vivimos y los deseos que hacemos realidad.</p><b>Bienvenidas a vuestro reino.<br>Bienvenidas a 2027. ❤</b><button class="uv-go" id="uvM">${boton}</button></div>`,"centro"); $i("uvM").onclick = ()=>{ cierra(); if(luego) luego(); }; }

/* ================= La invitación ================= */
const CUENTO = [()=>"Seguir a Lumi",()=>"Abrir el libro",()=>seg()<0?"Recoger mis doce uvas":"Volver al reino"], PAG0 = [0,3,5], ESPERA = [12.6,5.2,7.4];
function pagina(p){ if(!N) return; N.pag = p; N.pagT = performance.now(); const u = CUENTO.length-1; ui("c"+p,`<div class="uv-cuento"><button class="uv-go tarde" data-sig style="animation-delay:${reduce()?0:ESPERA[p]}s">${CUENTO[p]()}</button>${p<u?`<button class="uv-lnk" data-salta>Saltar la historia</button>`:""}</div>`,"abajo cuento");
  const fuera = ()=>{ marca({ cuento2:1 }); cierra(); if(seg()<0 && cuantas(yoQ())<12) UVsigue(); else ir("uvas"); }, b = $i("uvUi"); b.querySelector("[data-sig]").onclick = ()=>{ vibra(12); if(p<u) pagina(p+1); else fuera(); }; const x = b.querySelector("[data-salta]"); if(x) x.onclick = fuera; }

/* ================= Escribir los deseos ================= */
function escribe(m){ const q = yoQ(); if(!q || !puede(m)) return; if(!lee().cuento2) marca({ cuento2:1 }); const v = deseo(q,m), sig = [...Array(11)].map((_,i)=>(m+1+i)%12).find(k=>!deseo(q,k)&&puede(k));
  abrir(`<div class="uv-dlg"><div class="uv-duo"><img src="${foto("lumi-tapa")}" alt="Lumi se tapa los ojos"><img src="${foto(q==="Vale"?"fv":"fa")}" alt=""></div><h3>${MES[m][0]}, ${MES[m][1]}</h3><p class="muted">Lumi no mira. ${laOtra(q)} no lo verá hasta ${m?`el 1 de ${MES[m][0].toLowerCase()}`:"esta noche, después del brindis"}.</p><label for="uvTx">Tu deseo</label><textarea id="uvTx" maxlength="140" rows="3" placeholder="Que este mes…">${esc(v)}</textarea><div class="uv-ideas">${IDEAS[m].map(i=>`<button type="button" class="small sec">${esc(i)}</button>`).join("")}</div><div class="row"><button class="sec" id="uvC">Cerrar</button><button class="grow" id="uvG">${sig===undefined?"Guardar":`Guardar y seguir con ${MES[sig][0].toLowerCase()}`}</button></div></div>`,d=>{
    const t = d.querySelector("#uvTx"), mete = ()=>{ const x = t.value.trim(); if(!puede(m)){ cerrar(); toast("Ya es 2027: esa uva está en el Árbol"); return false; } if(x!==v) cambia(o=>{ o[q] = o[q]||{}; o[q].d = { ...(o[q].d||{}), ["m"+m]:x }; }); return true; };
    d.querySelectorAll(".uv-ideas button").forEach(b=>b.onclick = ()=>{ t.value = b.textContent; }); d.querySelector("#uvC").onclick = ()=>{ if(mete()) cerrar(); }; d.querySelector("#uvG").onclick = ()=>{ if(!mete()) return; cerrar(); if(sig!==undefined && t.value.trim()) escribe(sig); }; }); }
function carta(titulo,nota,vale0,max,sitio,vale,mete){ const q = yoQ(); if(!q) return; const v = vale0(de(q)); abrir(`<div class="uv-dlg">${titulo}<p class="muted">${nota}</p><label for="uvTx">${sitio}</label><textarea id="uvTx" maxlength="${max}" rows="8">${esc(v)}</textarea><div class="row"><button class="sec" onclick="cerrar()">Cerrar</button><button class="grow" id="uvG">Guardar</button></div></div>`,d=>{ d.querySelector("#uvG").onclick = ()=>{ const x = d.querySelector("#uvTx").value.trim(); if(vale()) cambia(o=>{ o[q] = o[q]||{}; mete(o[q],x); }); else toast("Ya está cerrada"); cerrar(); }; }); }
function escribeFrase(){ const q = yoQ(); if(!q || seg()>=0) return; const o = laOtra(q); carta(`<img class="uv-uva ancha" src="${foto("copa-"+q)}" alt=""><h3>El mensaje secreto de tu copa</h3>`,`Será el primer regalo de 2027 de ${o}. Aparecerá cuando choquen vuestras copas, justo después de las campanadas.`,x=>x.frase||"",1200,`Tu mensaje para ${o}`,()=>seg()<0,(m,x)=>{ m.frase = x; }); }
/* la botella: se puede escribir hasta el 6 de enero y se abre la próxima Nochevieja */
const botAbre = ()=>ahora()>=BOT, botCierra = ()=>ahora()<T0+6*86400e3;
function botella(){ const q = yoQ(), b = de(q).botella; if(!q) return; if(botAbre()) return abrir(`<div class="uv-dlg"><img class="uv-uva alta" src="${foto("botella")}" alt=""><h3>De ti, hace un año</h3><p class="uv-mano2 larga">${b&&b.t?parrafos(b.t):"La botella está vacía"}</p><div class="row"><button class="grow" onclick="cerrar()">Cerrar</button></div></div>`);
  if(!botCierra() || (b&&b.t&&seg()>=0)) return toast("La botella está escondida en el castillo hasta la próxima Nochevieja",3200);
  carta(`<img class="uv-uva alta" src="${foto("botella")}" alt=""><h3>Una carta a tu yo del futuro</h3>`,"Se queda en una botella mágica, escondida en el castillo. La leerás tú, la próxima Nochevieja.",x=>(x.botella||{}).t||"",1500,"Querida yo de dentro de un año",()=>botCierra(),(m,x)=>{ m.botella = { t:x, f:hoy() }; }); }

/* ================= El Árbol ================= */
function verUva(q,m){ if(!madura(m)) return toast(`Se abre el 1 de ${MES[m][0].toLowerCase()}`); const y = yoQ(), h = oro(q,m), mia = q===y; if(!mia && !h && !N && !(lee().abiertas||{})[m]) return ceremonia(q,m); marca({ abiertas:{ ...(lee().abiertas||{}), [m]:1 } });
  abrir(`<div class="uv-dlg"><img class="uv-uva" src="${foto(h?"fo":"uva-"+q)}" alt=""><h3>${q}, para ${MES[m][0].toLowerCase()}</h3><p class="uv-mano2">${esc(texto(q,m))}</p>${deApp(q,m)?`<p class="muted">${mia?"Dejaste":"Dejó"} la uva vacía. Este deseo es de la app.</p>`:""}${h?`<p class="muted">Cumplido por ${esc(h.por)} el ${fechaCorta(h.f)}.</p>`:mia?`<p class="muted">Cuando ${laOtra(q)} lo cumpla, márcalo: la fruta se vuelve de oro, ${laOtra(q)} gana ${PREMIO} ⭐ y el reino crece.</p>`:`<p class="muted">Tu misión es hacerlo realidad. ${q} lo marcará cuando se cumpla.</p>`}<div class="row"><button class="${mia&&!h?"sec":"grow"}" onclick="cerrar()">Cerrar</button>${mia&&!h?`<button class="grow" id="uvOro">Se ha cumplido</button>`:""}</div></div>`,d=>{ const b = d.querySelector("#uvOro"); if(b) b.onclick = ()=>{ cerrar(); if(oro(q,m)) return; const por = laOtra(q); cambia(o=>{ o.hecho = { ...(o.hecho||{}), [q+m]:{ por, f:hoy() } }; }); darPuntos(por,PREMIO,`Cumplió un deseo de ${q}`,"uvas"); guardar(); if(window.avisarA) avisarA(por,"✨ Una fruta de oro",`${q} dice que has cumplido su deseo de ${MES[m][0].toLowerCase()}`,"./?v=uvas","uva-oro"); }; }); pintarSeguro(); }
let entera = false, guardando = false, veces = 0;
/* baja la película entera y comprueba que ha quedado guardada; si algo falla, lo vuelve a intentar */
async function guardaPeli(){ if(entera || guardando || veces>12) return; guardando = true; veces++; try{ await C.crear(document.createElement("canvas"),{ sinMedir:1 }).lista("todo",seg()>-1200); for(const n of ["noche","peli"]){ const u = `uvas/${n}.mp3?v=${C.VER}`; if(!await caches.match(u)) await fetch(u).then(r=>r.arrayBuffer()); } await new Promise(ok=>setTimeout(ok,600)); const k = (await (await caches.open("vachi-reino")).keys()).map(r=>r.url).join(); entera = C.bajado()===1 && C.clips.concat("noche.mp3","peli.mp3").every(n=>k.includes(`/uvas/${n.includes(".")?n:n+".bin"}?v=${C.VER}`)); }catch(e){} guardando = false; }
const guarda = ()=>entera ? "La película ya está guardada en este móvil: esta noche se verá aunque falle la conexión." : `Guardando la película en este móvil: ${Math.min(99,Math.floor(C.bajado()*100))} %. Deja la app abierta hasta que termine.`;
const cuenta = s=>{ s = Math.max(0,Math.ceil(s)); const h = Math.floor(s/3600), m = Math.floor(s%3600/60); return h?`${h} h ${m} min`:m?`${m} min ${s%60} s`:`${s} s`; };
const hora = f=>new Date(f).toLocaleTimeString("es",{ hour:"2-digit", minute:"2-digit" });
const TRES = [["israel",ISR,"Israel"],["casa",T0,"Barcelona"],["chile",CHI,"Chile"]];
function tresHTML(){ return `<div class="uv-tres">${TRES.map(([k,f,n])=>{ const ya = ahora()>=f; return `<button style="background-image:linear-gradient(transparent 34%,#160a35ee 74%),url(${foto("ventana-"+k)})" ${ya?`onclick="UVver('${k}')"`:"disabled"}><b>${hora(f)}</b><span>${n}</span><small>${ya?"Ver":`En ${cuenta((f-ahora())/1000).replace(/ \d+ s$/,"")}`}</small></button>`; }).join("")}</div>`; }
const fruBt = (q,m)=>{ const h = oro(q,m), a = madura(m), p = C.RAMAS[m][q==="Vale"?0:1]; return `<button class="uv-fr" style="left:${(p[0]*100).toFixed(1)}%;top:${(p[1]*100).toFixed(1)}%" onclick="UVuva('${q}',${m})" aria-label="${q}, ${MES[m][0]}: ${h?"cumplido":a?"abierta":"cerrada"}"><img src="${foto(h?"fo":a?(q==="Vale"?"fv":"fa"):"fz")}" alt=""></button>`; };
const rama = m=>{ const [a,b] = C.RAMAS[m], x = (a[0]+b[0])/2, y = (a[1]+b[1])/2; return `<span class="uv-rm" style="left:${(x*100).toFixed(1)}%;top:${(y*100+3.3).toFixed(1)}%">${MES[m][0]}</span>`; };
const hero = (peq,gran,bot)=>`<section class="uv-hero"><canvas id="uvMini" aria-hidden="true"></canvas><div class="uv-hero-t"><small>${peq}</small><b ${seg()<0?"data-uvc":""}>${gran}</b>${bot}</div></section>`;
function botCaja(q){ const b = de(q).botella, hay = b&&b.t; if(!hay && !botCierra()) return ""; return `<button class="uv-caja uv-frase" onclick="UVbotella()"><img src="${foto("botella")}" alt=""><span><b>${botAbre()?"Tu botella ha vuelto":"Una carta a tu yo del futuro"}</b><small>${botAbre()?"Ábrela: la escribiste hace un año":hay?`Guardada en el castillo hasta la próxima Nochevieja${seg()<0?". Toca para cambiarla":""}`:"Una botella mágica la guarda hasta la próxima Nochevieja"}</small></span></button>`; }
V.uvas = ()=>{ const q = yoQ(), o = q&&laOtra(q), s = seg();
  if(!q) return `<div class="empty">Elige primero quién eres.</div>`;
  if(s<0){ const c = cuantas(q), co = cuantas(o), f = de(q).frase;
    return `<div id="uvSec">${hero("El reino se abre en",cuenta(-s),`<button class="uv-go" onclick="UVnoche()">Entrar en el reino</button><button class="uv-lnk" onclick="UVcuento()">Ver la invitación</button>`)}
    <section class="uv-caja"><h3>Doce uvas, doce deseos</h3><p>Un deseo secreto para cada mes de 2027. Cada uno guarda una estrella en su uva. El de enero se abre esta noche, y los demás, uno cada mes. Los que dejes vacíos los rellena la app a su manera.</p><div class="uv-racimo">${MES.map((x,m)=>`<button class="${deseo(q,m)?"si":""}" onclick="UVescribe(${m})" aria-label="${x[0]}, ${deseo(q,m)?"escrito":"vacío"}"><img src="${foto(deseo(q,m)?(q==="Vale"?"fv":"fa"):"fz")}" alt=""><span>${x[0]}</span></button>`).join("")}</div>${c<12?`<button class="uv-go" onclick="UVsigue()">${c?`Me faltan ${12-c}`:"Empezar por enero"}</button>`:`<p class="uv-otra">Tus doce deseos están guardados.</p>`}<p class="uv-otra">${co?`${o} lleva ${co}. No se puede mirar.`:`${o} aún no ha empezado.`}</p></section>
    <button class="uv-caja uv-frase" onclick="UVfrase()"><img src="${foto("copa-"+q)}" alt=""><span><b>El mensaje secreto de tu copa</b><small>${f?"Guardado en la copa. Toca para cambiarlo":`Lo primero que leerá ${o} en 2027`}</small></span></button>
    ${botCaja(q)}
    <p class="uv-lee" id="uvGuarda">${guarda()}</p>
    <p class="uv-lee">A las ${hora(T0)} tened las dos la app abierta en esta página o en Inicio: el reino se abre solo.</p>
    <section class="uv-caja"><h3>Tres medianoches, un mismo año</h3>${tresHTML()}</section></div>`; }
  const mesA = new Date(Math.max(ahora(),T0+1)), act = mesA.getFullYear()>ANIO?11:mesA.getFullYear()<ANIO?0:mesA.getMonth(), n = cumplidos();
  return `<div id="uvSec">${hero(`${MES[act][0]}, ${MES[act][1]}`,n?`${n} de 24 deseos cumplidos`:"El reino está despierto",`<p>Con cada deseo cumplido se encienden más ventanas, flores y farolillos.</p>${lee().vista||s>C.HASTA+600?`<button class="uv-go" onclick="UVpeli()">Ver la película</button>`:""}`)}
    <section class="uv-caja uv-mes"><small>Tu misión de ${MES[act][0].toLowerCase()}</small><h3>${o} ha pedido</h3><p class="uv-mano">${esc(texto(o,act))}</p><p>${oro(o,act)?"Cumplido. Fruta de oro para ti.":`Cuando se cumpla, ${o} lo marcará.`}</p><button class="uv-sec" onclick="UVuva('${q}',${act})">Mi deseo de ${MES[act][0].toLowerCase()}</button></section>
    ${faltan(q).length?`<section class="uv-caja"><h3>${faltan(q).length===1?"Te queda una uva vacía":`Te quedan ${faltan(q).length} uvas vacías`}</h3><p>Puedes escribir esos deseos hasta el 6 de enero. Los que sigan vacíos los rellena la app a su manera.</p><button class="uv-go" onclick="UVsigue()">Escribir el de ${MES[faltan(q)[0]][0].toLowerCase()}</button></section>`:""}
    <section class="uv-arbol"><h3>El Árbol de los Deseos</h3><p>Dos frutas por rama: a la izquierda la de Vale, a la derecha la de Achi. Se abren el día 1 de cada mes.</p><div class="uv-ar">${MES.map((_,m)=>rama(m)+fruBt("Vale",m)+fruBt("Achi",m)).join("")}</div></section>
    ${botCaja(q)}
    <section class="uv-caja"><h3>Tres medianoches, un mismo año</h3>${tresHTML()}<button class="uv-lnk" onclick="UVcuento()">Ver la invitación</button></section></div>`; };

/* ================= Inicio, Más y arranque ================= */
function tarjeta(){ const q = yoQ(); if(!q) return ""; const s = seg(), o = laOtra(q), L = lee();
  if(s<-86400) return "";
  if(s<0){ const c = cuantas(q); return `<div class="uv-tj" id="uvTj"><button onclick="ir('uvas')"><small>Esta noche a las ${hora(T0)}</small><b>El reino de los deseos</b><span>${c===0?"Doce uvas mágicas te esperan":c<12?`Te quedan ${12-c} deseos por escribir`:!de(q).frase?`Falta tu mensaje para ${o}`:"Todo listo para las campanadas"}</span></button><div><i data-uvc>${cuenta(-s)}</i><button class="uv-go" onclick="${!L.cuento2&&!c?"UVcuento()":"ir('uvas')"}">${!L.cuento2&&!c?"Comenzar":"Entrar"}</button></div></div>`; }
  if(!L.vista && s<3*86400) return `<div class="uv-tj" id="uvTj"><button onclick="UVnoche()"><small>Feliz 2027</small><b>El reino te espera</b><span>Las campanadas, las copas y el mensaje de ${o}</span></button><div><button class="uv-go" onclick="UVnoche()">${s<C.HASTA+600?"Entrar ya":"Entrar"}</button></div></div>`;
  if(ahora()>CHI && ahora()<CHI+12*3600e3 && !L.chile) return `<div class="uv-tj" id="uvTj"><button onclick="UVver('chile')"><small>Mientras dormíais</small><b>Ya es 2027 en Chile</b><span>El reino encendió la tercera medianoche. No os habéis perdido nada</span></button><div><button class="uv-go" onclick="UVver('chile')">Verlo</button></div></div>`;
  if(ahora()>=BOT && ahora()<BOT+15*86400e3 && (de(q).botella||{}).t && !L.botella) return `<div class="uv-tj" id="uvTj"><button onclick="UVbotella()"><small>Hace un año escribiste una carta</small><b>Tu botella ha vuelto</b><span>Estaba escondida en el castillo</span></button><div><button class="uv-go" onclick="UVbotella()">Abrir</button></div></div>`;
  const d = new Date(); if(d.getFullYear()===ANIO && d.getDate()<=7 && d.getMonth()>0 && !(L.abiertas||{})[d.getMonth()]) { const m = d.getMonth(); return `<div class="uv-tj" id="uvTj"><button onclick="UVuva('${o}',${m})"><small>El Árbol de los Deseos</small><b>Se abre la rama de ${MES[m][0].toLowerCase()}</b><span>Descubre tu misión: el deseo de ${o}</span></button><div><button class="uv-go" onclick="UVuva('${o}',${m})">Abrir</button></div></div>`; }
  return ""; }
const libre = ()=>!N && !document.hidden && !document.querySelector("dialog[open]") && !ocupada() && !document.querySelector("body>.pl,body>.avt,body>.tut,body>.cn-ov,body>.ent,body>#trn,body>#tt,body>#plnX,body>#plnE");
let mini = null;
function pintaMini(){ const c = $i("uvMini"); if(!c || document.hidden || N) { if(!c) mini = null; return; } if(!mini || mini.c!==c){ const p = C.crear(c,{ dpr:2 }); mini = { c, p, ok:0 }; p.lista("mini").then(()=>{ if(mini && mini.c===c) mini.ok = 1; }); } if(mini.ok && c.isConnected){ const r = c.getBoundingClientRect(); if(r.bottom>0 && r.top<innerHeight) mini.p.dibuja(performance.now()/1000,{ escena:"cuento", pag:0, pt:0, k:seg()<0?5:3+cumplidos()*9/24, crece:cumplidos() }); } }
let anteS = seg(), invitada = false;
function latido(){ const s = seg(), g0 = $i("uvGuarda"); if(g0){ const x = guarda(); if(g0.textContent!==x) g0.textContent = x; } document.querySelectorAll("[data-uvc]").forEach(e=>{ e.textContent = cuenta(-s); });
  if((anteS<0) !== (s<0) && vista==="uvas") pintarSeguro(); anteS = s; if(!yoQ()) return;
  const L = lee(); if(s>-900) escucha();
  if(s>-9*3600 && s<-420 && !L.cuento2 && vista==="inicio" && !invitada && performance.now()>6000 && libre()){ invitada = true; marca({ cuento2:1 }); abreNoche({ escena:"cuento" }); }
  if(s>-300 && s<140 && libre()){ const c = L.cerrada||0; if(!c || (s>-60 && ahora()-c>20000 && c<T0-60e3)) abreNoche(); }
  const cerca = f=>ahora()>=f && ahora()<f+60000; if(cerca(ISR) && !L.israel && libre()) ver("israel"); if(cerca(CHI) && !L.chile && libre()) ver("chile"); }
function ver(k){ if(k==="casa") return abreNoche({ repite:seg()>C.HASTA+600 || !!lee().vista }); marca({ [k]:1 }); abreNoche({ escena:k }); }
Object.assign(window,{ UVnoche:()=>abreNoche({ repite:!!lee().vista&&seg()>C.HASTA }), UVver:ver, UVescribe:escribe, UVsigue:()=>{ ir("uvas"); const q = yoQ(), m = faltan(q)[0]; if(m!==undefined) escribe(m); else if(seg()<0) escribe(0); }, UVfrase:escribeFrase, UVuva:verUva, UVcerrar:cierra, UVbotella:()=>{ if(botAbre()) marca({ botella:1 }); botella(); }, UVcuento:()=>abreNoche({ escena:"cuento" }), UVpeli:()=>abreNoche({ escena:"peli" }) });
document.addEventListener("DOMContentLoaded",()=>{ try{ TITULOS.uvas = ["El reino de los","deseos"]; }catch(e){}
  const ah = window.avisosHTML; window.avisosHTML = function(){ let t = ""; try{ t = tarjeta(); }catch(e){ console.warn("uvas:",e); } return t+(ah?ah.apply(this,arguments):""); };
  const bm = V.mas; if(bm) V.mas = ()=>bm().replace('<div class="grid2">',`<div class="grid2"><button class="tile" onclick="ir('uvas')"><span>🏰</span><b>El reino de los deseos</b><small>${seg()<0?"Vuestra Nochevieja":"El Árbol de 2027"}</small></button>`);
  try{ pintar(); }catch(e){} setInterval(latido,1000); setTimeout(()=>{ if(seg()>-15*3600 && seg()<2*86400){ guardaPeli(); setInterval(guardaPeli,40000); ["botella","fo","fz","copa-Vale","copa-Achi","lumi-tapa","ventana-israel","ventana-casa","ventana-chile"].forEach(n=>{ new Image().src = foto(n); }); } },4000); /* todo guardado antes de medianoche */ if(!reduce()) setInterval(pintaMini,50); else setTimeout(pintaMini,900), setInterval(pintaMini,3000); });
addEventListener("load",()=>{ if(new URLSearchParams(location.search).get("noche")==="1"){ history.replaceState(history.state,"",location.pathname+"?v=uvas"); setTimeout(()=>{ if(!N) abreNoche(); },900); } });

/* ================= Estilos ================= */
document.head.insertAdjacentHTML("beforeend",`<style id="vachi-uvas">
body.uv-abierta{overflow:hidden}
.uv{position:fixed;inset:0;z-index:120;background:var(--uvc,#0a0420);color:var(--uvc,#fff);touch-action:manipulation;user-select:none;-webkit-user-select:none;display:grid;place-items:center}
.uv-m{position:relative;width:min(100vw,62vh);height:100%}.uv canvas{width:100%;height:100%;display:block}
.uv-top{position:absolute;left:14px;right:14px;top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;justify-content:space-between;gap:10px}
.uv .uv-b{width:44px;height:44px;padding:0;border-radius:50%;background:var(--uvc,#160a35b3);color:var(--uvc,#fff);box-shadow:none;font-size:1rem}
.uv-est{font:600 .82rem Fredoka,system-ui;padding:7px 13px;border-radius:99px;background:var(--uvc,#160a35b3);color:var(--uvc,#ffe2b0)}.uv-est:empty{visibility:hidden}.uv-est.si{color:var(--uvc,#c9f59a)}
.uv-ui{position:absolute;left:0;right:0;bottom:0;padding:0 18px calc(116px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}.uv-ui>*{pointer-events:auto}.uv-ui p.uv-pista{pointer-events:none}
.uv-ui.centro{inset:0;justify-content:center;padding:70px 20px 40px;background:var(--uvc,#0a042099)}
.uv .uv-go,#uvSec .uv-go,#uvTj .uv-go{min-height:48px;padding:12px 22px;border-radius:99px;background:var(--uvc,#ffd36b);color:var(--uvc,#2a1230);font:600 1rem Fredoka,system-ui;box-shadow:none}
.uv .uv-sec,#uvSec .uv-sec{min-height:46px;padding:11px 20px;border-radius:99px;background:var(--uvc,#ffffff24);color:var(--uvc,#fff);font:600 .95rem Fredoka,system-ui;border:0;box-shadow:none}
.uv .uv-lnk{background:none;box-shadow:none;color:var(--uvc,#ffe2b0);text-decoration:underline;min-height:44px}
.uv-pista{margin:0;padding:10px 18px;border-radius:99px;background:var(--uvc,#fff);color:var(--uvc,#2a1230);font:600 1rem Fredoka,system-ui;animation:uv-late 1s ease-in-out infinite}@keyframes uv-late{50%{transform:scale(1.05)}}
.uv-ui.abajo:has(.uv-br){padding-bottom:calc(26px + env(safe-area-inset-bottom))}.uv-br{text-align:center}.uv-br p{margin:0 0 12px;font:600 1.05rem Fredoka,system-ui}
.uv .uv-dedo{position:relative;width:104px;height:104px;border-radius:50%;padding:0;background:var(--uvc,#ffffff1f);box-shadow:none;font-size:2.5rem;touch-action:none;-webkit-touch-callout:none;display:block;margin:0 auto}
.uv-dedo svg{position:absolute;inset:0;transform:rotate(-90deg)}.uv-dedo circle{fill:none;stroke:var(--uvc,#ffffff40);stroke-width:5}.uv-dedo .a{stroke:var(--uvc,#ffd36b);stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset .3s}.uv-dedo.on .a{stroke-dashoffset:0;transition:stroke-dashoffset .8s linear}.uv-dedo.on span{display:inline-block;transform:scale(1.15)}
.uv-carta{width:100%;max-width:360px;padding:30px 24px 26px;border-radius:28px;background:var(--uvc,#fff8ec);color:var(--uvc,#2a1230);text-align:center;animation:uv-sube .5s cubic-bezier(.2,.9,.3,1.1) both}@keyframes uv-sube{from{transform:translateY(40px) scale(.95);opacity:0}}
.uv-carta small{font:600 .9rem Fredoka,system-ui;color:var(--uvc,#8a3a78)}.uv-carta i{display:block;font-style:normal;font-size:.9rem;color:var(--uvc,#6d5068);margin-bottom:18px}.uv-carta .uv-go{width:100%;margin-top:8px}
.uv-mano{margin:14px 0 10px;font:700 1.85rem/1.15 Caveat,cursive;overflow-wrap:anywhere}.uv-pide{margin:12px 0;font-size:.98rem}
.uv .uv-abre{display:block;width:150px;height:158px;margin:22px auto 8px;border-radius:50%;padding:0;box-shadow:inset -14px -18px 34px var(--uvc,#00000055),0 14px 30px var(--uvc,#2a123040);animation:uv-late 1.3s ease-in-out infinite}.uv .uv-abre b{display:block;width:34px;height:20px;border-radius:50%;background:var(--uvc,#ffffffc0);transform:translate(34px,-34px) rotate(-28deg)}.uv .uv-abre.ya{animation:uv-pop .7s ease-in both}@keyframes uv-pop{30%{transform:scale(.86)}to{transform:scale(2.4);opacity:0}}
.uv .uv-abre.v,.uv-uva.v,#uvSec .uv-pa-u.v{background:radial-gradient(circle at 34% 28%,var(--uvc,#d9b8ff),var(--uvc,#8d4be0) 45%,var(--uvc,#4b1d82))}.uv .uv-abre.a,.uv-uva.a,#uvSec .uv-pa-u.a{background:radial-gradient(circle at 34% 28%,var(--uvc,#f3ffd0),var(--uvc,#a9d65a) 45%,var(--uvc,#5d8a24))}.uv-uva.o,#uvSec .uv-pa-u.o{background:radial-gradient(circle at 34% 28%,var(--uvc,#fffbe0),var(--uvc,#ffd36b) 45%,var(--uvc,#c98a1c))}
#uvSec{color:var(--uvc,#fff)}#uvSec p{margin:0}
.uv-hero{position:relative;height:min(116vw,470px);border-radius:28px;overflow:hidden;background:var(--uvc,#2f1767);margin-bottom:12px}.uv-hero canvas{position:absolute;left:0;top:0;width:100%;aspect-ratio:390/700;height:auto}
.uv-hero-t{position:absolute;left:0;right:0;bottom:0;padding:70px 20px 20px;text-align:center;background:linear-gradient(transparent,var(--uvc,#160a35) 62%)}.uv-hero-t small{font:600 .95rem Fredoka,system-ui;color:var(--uvc,#ffe2b0)}.uv-hero-t b{display:block;margin:0 0 12px;font:400 2.7rem/1.05 "Instrument Serif",Georgia,serif;font-variant-numeric:tabular-nums}
.uv-lee{padding:2px 6px 14px;font-size:.95rem;line-height:1.45;color:var(--ink2)}
.uv-caja{display:block;width:100%;padding:20px 18px;border-radius:26px;margin-bottom:14px;background:var(--uvc,#2a1450);color:var(--uvc,#fff);text-align:left;box-shadow:none}.uv-caja h3{margin:0 0 4px;font:400 1.75rem/1.1 "Instrument Serif",Georgia,serif;color:var(--uvc,#fff)}.uv-caja p{font-size:.92rem;line-height:1.45;color:var(--uvc,#e4d6f7)}
.uv-racimo{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 5px;width:min(100%,306px);margin:18px auto 14px}
#uvSec .uv-racimo button{width:68px;height:70px;padding:0;border-radius:50%;font:600 .95rem Fredoka,system-ui;box-shadow:none;border:2px dashed var(--uvc,#a78bd0);background:var(--uvc,#ffffff0d);color:var(--uvc,#e4d6f7)}#uvSec .uv-racimo.v button.si{border:0;background:radial-gradient(circle at 34% 26%,var(--uvc,#cda4ff),var(--uvc,#7f3fd2) 48%,var(--uvc,#4b1d82));color:var(--uvc,#fff)}#uvSec .uv-racimo.a button.si{border:0;background:radial-gradient(circle at 34% 26%,var(--uvc,#f3ffd0),var(--uvc,#a9d65a) 50%,var(--uvc,#6a9a2b));color:var(--uvc,#20320a)}
#uvSec .uv-otra{text-align:center;color:var(--uvc,#ffe2b0)}
#uvSec .uv-frase{display:flex;align-items:center;gap:12px;background:var(--uvc,#c42a62);color:var(--uvc,#fff)}.uv-frase span{flex:1}.uv-frase b{display:block;font:600 1.08rem Fredoka,system-ui}.uv-frase small{display:block;margin-top:3px;font-weight:500;font-size:.88rem;color:var(--uvc,#ffe3ec)}.uv-frase i{font-style:normal;font-size:1.4rem}
.uv-tres{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}#uvSec .uv-tres button{padding:12px 4px;border-radius:18px;background:var(--uvc,#ffffff17);color:var(--uvc,#fff);box-shadow:none;opacity:1}.uv-tres b{display:block;font:400 1.6rem/1 "Instrument Serif",Georgia,serif}.uv-tres span{display:block;font-weight:600;font-size:.88rem;margin:3px 0}.uv-tres small{font-size:.78rem;color:var(--uvc,#ffe2b0)}
.uv-mes small{font:600 .9rem Fredoka,system-ui;color:var(--uvc,#ffe2b0)}#uvSec .uv-mes .uv-mano{color:var(--uvc,#fff);font-size:1.8rem;margin:12px 0}#uvSec .uv-mes .uv-sec{margin-top:14px}
.uv-pa-c{display:flex;justify-content:space-between;margin:14px 8px 4px;font:600 .9rem Fredoka,system-ui;color:var(--uvc,#ffe2b0)}
.uv-pa{position:relative}.uv-pa:before{content:"";position:absolute;left:50%;top:6px;bottom:6px;width:2px;background:var(--uvc,#6fae5a66)}
.uv-pa-f{position:relative;display:flex;align-items:center;justify-content:space-between;padding:7px 4px}.uv-pa-f>span{position:relative;text-align:center;font:600 1.05rem Fredoka,system-ui;background:var(--uvc,#2a1450);padding:4px 8px}.uv-pa-f small{display:block;font:500 .78rem "Plus Jakarta Sans",system-ui;color:var(--uvc,#cdbbe6)}.uv-pa-f.hoy>span{color:var(--uvc,#ffd36b)}
#uvSec .uv-pa-u{flex:none;width:52px;height:54px;padding:0;border-radius:50%;box-shadow:none;color:var(--uvc,#7a4d00);font-size:1.3rem}#uvSec .uv-pa-u.z{opacity:.42}
.uv-dlg{text-align:center}.uv-dlg label{text-align:left}.uv-uva{display:block;width:62px;height:66px;border-radius:50%;margin:0 auto 10px}.uv-dlg h3{margin:0 0 4px;font:400 1.6rem/1.1 "Instrument Serif",Georgia,serif}.uv-ideas{display:flex;flex-direction:column;gap:6px;margin-top:10px}.uv-ideas button{white-space:normal;text-align:left;font-weight:550}.uv-mano2{margin:14px 0;font:700 1.8rem/1.15 Caveat,cursive;overflow-wrap:anywhere}
.uv-tj{display:flex;align-items:center;gap:10px;margin-bottom:14px;padding:18px;border-radius:26px;background:linear-gradient(135deg,var(--uvc,#2f1767),var(--uvc,#8a3a86));color:var(--uvc,#fff)}#uvTj>button{flex:1;min-width:0;padding:0;background:none;box-shadow:none;color:var(--uvc,#fff);text-align:left}.uv-tj small{display:block;font:600 .85rem Fredoka,system-ui;color:var(--uvc,#ffe2b0)}.uv-tj b{display:block;margin:2px 0 4px;font:400 1.9rem/1 "Instrument Serif",Georgia,serif}.uv-tj span{display:block;font-size:.86rem;font-weight:500;line-height:1.35}.uv-tj>div{flex:none;text-align:center}.uv-tj i{display:block;font:600 .85rem Fredoka,system-ui;font-variant-numeric:tabular-nums;margin-bottom:7px;color:var(--uvc,#ffe2b0)}
.uv-regalo{width:100%;max-width:390px;text-align:center;color:var(--uvc,#fff);animation:uv-sube .7s ease-out both}.uv-regalo small{font:600 1rem Fredoka,system-ui;color:var(--uvc,#f3cfff)}.uv-regalo h2{margin:6px 0 0;font:400 2.35rem/1.05 "Instrument Serif",Georgia,serif;color:var(--uvc,#ffe9c0)}.uv-regalo .uv-pide{color:var(--uvc,#fff);font-size:1.05rem}
.uv-regalo small,.uv-regalo h2,.uv-regalo .uv-pide{transition:opacity .35s}.uv-regalo.ya small,.uv-regalo.ya h2,.uv-regalo.ya .uv-pide{opacity:0}
.uv-abre i{position:absolute;inset:-26%;border-radius:50%;background:radial-gradient(circle,var(--uvc,#ffd36bb3),var(--uvc,#ff8ac04d) 38%,var(--uvc,#a860ff00) 68%);animation:uv-late 1.7s ease-in-out infinite}
.uv .uv-abre .uv-astro{position:absolute;left:50%;top:56.5%;width:41%;height:auto;transform:translate(-50%,-50%);filter:drop-shadow(0 0 16px var(--uvc,#ffb62e));animation:uv-astro 2.2s ease-in-out infinite}@keyframes uv-astro{50%{transform:translate(-50%,-54%) rotate(8deg) scale(1.08)}}
.uv .uv-regalo .uv-abre::after{content:"";position:absolute;inset:auto;left:50%!important;top:52%!important;width:7px;height:7px;margin:-3px;border-radius:50%;opacity:0;background:none;box-shadow:0 -62px 0 1px var(--uvc,#ffe08a),44px -46px 0 var(--uvc,#fff),64px 2px 0 1px var(--uvc,#ff9ad0),42px 48px 0 var(--uvc,#ffe08a),-2px 64px 0 1px var(--uvc,#fff),-46px 44px 0 var(--uvc,#c48aff),-64px -4px 0 1px var(--uvc,#ffe08a),-44px -46px 0 var(--uvc,#ff9ad0)}
.uv .uv-regalo.ya .uv-abre{animation:none}.uv-regalo.ya .uv-fruta{animation:uv-estalla .85s ease-in both}@keyframes uv-estalla{22%{transform:scale(.86)}48%{transform:scale(1.1);opacity:1}to{transform:scale(1.55);opacity:0}}
.uv .uv-regalo.ya .uv-astro{animation:uv-vuela 1.3s cubic-bezier(.35,0,.25,1) both}@keyframes uv-vuela{0%{transform:translate(-50%,-50%)}22%{transform:translate(-50%,-42%) scale(.85)}62%{transform:translate(-50%,-165%) scale(1.35) rotate(190deg);opacity:1}100%{transform:translate(-50%,-70%) scale(4.6) rotate(360deg);opacity:0}}
.uv-regalo.ya .uv-abre i{animation:uv-destello 1.2s ease-out both}@keyframes uv-destello{25%{transform:scale(.8);opacity:1}100%{transform:scale(3);opacity:0}}.uv .uv-regalo.ya .uv-abre::after{animation:uv-chispas 1s ease-out .3s both}@keyframes uv-chispas{0%{transform:scale(.4);opacity:1}100%{transform:scale(3.6);opacity:0}}
.uv-sello{display:block;width:74px;height:74px;object-fit:contain;margin:-6px auto 8px;filter:drop-shadow(0 6px 10px var(--uvc,#a8640066));animation:uv-sello .8s cubic-bezier(.2,.9,.3,1.3) both}@keyframes uv-sello{from{transform:scale(2.4) rotate(-150deg);opacity:0}}
.uv-cere{background:radial-gradient(circle at 50% 46%,var(--uvc,#5b2a86),var(--uvc,#2a1158) 46%,var(--uvc,#0a0420) 100%);padding:20px}.uv .uv-cx{position:absolute;left:14px;top:calc(12px + env(safe-area-inset-top))}
@media (prefers-reduced-motion:reduce){.uv .uv-top .uv-son,.uv-pista,.uv .uv-abre,.uv-abre i,.uv .uv-abre .uv-astro,.uv-sello{animation:none}}
#uvSec .uv-caja>p+.uv-go,#uvSec .uv-hero-t>p+.uv-go{margin-top:14px}
.uv-tarda{animation-delay:4s!important;color:var(--uvc,#e4d6f7);font:500 .95rem Fredoka,system-ui}
.uv-abriendo{font:400 1.6rem "Instrument Serif",Georgia,serif;color:var(--uvc,#ffe2b0);animation:uv-late 1.4s ease-in-out infinite}
.uv-ui.cuento{padding-bottom:calc(30px + env(safe-area-inset-bottom))}.uv-cuento{display:flex;flex-direction:column;align-items:center;gap:6px}.uv-cuento .uv-go{min-width:220px;box-shadow:0 6px 26px var(--uvc,#ffb84a66)}.uv .tarde{animation:uv-llega .7s ease-out both}@keyframes uv-llega{from{opacity:0;transform:translateY(14px);visibility:hidden}to{opacity:1;visibility:visible}}
.uv-cuento .uv-lnk{text-shadow:0 1px 8px var(--uvc,#120636),0 0 3px var(--uvc,#120636)}
.uv-duo{display:flex;justify-content:center;align-items:flex-end;gap:2px;margin:0 0 8px}.uv-duo img{height:112px;object-fit:contain}.uv-duo img+img{height:64px;margin-bottom:6px}
.uv-carta{max-height:82vh;overflow:auto}.uv-mano.larga,.uv-mano2.larga{font-size:1.45rem;line-height:1.25;text-align:left}.uv-pliego{background:linear-gradient(var(--uvc,#fff3d6),var(--uvc,#fbe3b8))}
.uv-moral{max-width:350px;text-align:center;animation:uv-sube .9s ease-out both}.uv-moral p{font:400 1.5rem/1.3 "Instrument Serif",Georgia,serif;margin:0 0 22px}.uv-moral b{display:block;font:400 1.75rem/1.2 "Instrument Serif",Georgia,serif;color:var(--uvc,#ffd98a);margin-bottom:26px}
.uv-top [hidden]{display:none}.uv .uv-top .uv-son{min-height:44px;padding:8px 13px;font-size:.84rem;white-space:nowrap;animation:uv-late 1.3s ease-in-out infinite}.uv-ui.lago{bottom:29.5%;padding:0 12px;flex-flow:row wrap-reverse;justify-content:center}.uv .uv-ui.lago button{min-height:46px;padding:10px 17px;font-size:.95rem}.uv .uv-ui.lago .uv-sec,.uv .uv-ui.abajo .uv-sec{background:var(--uvc,#160a35cc)}.uv-ui.abajo.bajito{padding-bottom:calc(34px + env(safe-area-inset-bottom))}
.uv .uv-abre,.uv .uv-abre:hover,.uv .uv-abre:active,.uv .uv-abre:disabled{position:relative;background:none!important;box-shadow:none;width:232px;height:280px;border-radius:0;overflow:visible;opacity:1;filter:none}.uv .uv-abre .uv-fruta{position:relative;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 12px 22px var(--uvc,#2a123066))}
.uv-dedo span{display:block;width:44px;height:44px;margin:auto;border-radius:50%;background:radial-gradient(circle at 36% 30%,var(--uvc,#fff6d8),var(--uvc,#ffc84a) 55%,var(--uvc,#e08a2a));box-shadow:0 0 26px var(--uvc,#ffc84a)}
.uv-dlg .uv-uva{width:auto;height:84px;border-radius:0;background:none;object-fit:contain}.uv-dlg .uv-uva.ancha{height:118px;margin-bottom:0}.uv-dlg .uv-uva.alta{height:132px}
#uvSec .uv-racimo{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px;width:100%;margin:18px 0}#uvSec .uv-racimo button,#uvSec .uv-racimo button.si{width:auto;height:auto;padding:4px 0;border:0;border-radius:16px;background:none!important;color:var(--uvc,#fff);font-size:.84rem;min-width:0}.uv-racimo img{display:block;height:58px;margin:0 auto 4px}.uv-racimo button:not(.si) img{opacity:.75}
#uvSec .uv-caja>.uv-go{width:100%;margin-bottom:12px}
#uvSec .uv-frase{background:var(--uvc,#4a1f6e);gap:14px;padding:14px 18px 14px 12px}.uv-frase img{width:74px;height:78px;object-fit:contain;flex:none}#uvSec .uv-frase small{color:var(--uvc,#e9d8fb)}
#uvSec .uv-lnk{background:none;box-shadow:none;color:var(--uvc,#ffe2b0);text-decoration:underline;min-height:44px;font-weight:500;width:100%}
.uv-hero{height:min(150vw,600px)}.uv-hero-t p{font-size:.95rem;color:var(--uvc,#e9d8fb)}.uv-hero-t b{font-size:2.5rem}
#uvSec .uv-tres button{height:176px;padding:0 4px 12px;border-radius:999px 999px 20px 20px;background-color:var(--uvc,#160a35);background-size:cover;background-position:center;border:2px solid var(--uvc,#e8b95a);display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.uv-arbol{margin-bottom:14px;border-radius:26px;overflow:hidden;background:var(--uvc,#2a1450);color:var(--uvc,#fff)}.uv-arbol h3{margin:20px 18px 4px;font:400 1.75rem/1.1 "Instrument Serif",Georgia,serif;color:var(--uvc,#fff)}#uvSec .uv-arbol p{margin:0 18px 14px;font-size:.92rem;line-height:1.45;color:var(--uvc,#e4d6f7)}
.uv-ar{position:relative;aspect-ratio:440/900;background:url(${foto("a-vivo")}) center/100% 100%,url(${foto("a-fondo")}) center/100% 100%,linear-gradient(var(--uvc,#241058),var(--uvc,#8a3a9a) 60%,var(--uvc,#2a1a50))}
#uvSec .uv-fr{position:absolute;width:48px;height:56px;margin:-28px 0 0 -24px;padding:2px;background:none;box-shadow:none;border-radius:50%}.uv-fr img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 6px var(--uvc,#1a0a38))}
.uv-rm{position:absolute;transform:translate(-50%,0);padding:1px 9px;border-radius:99px;background:var(--uvc,#1c0c42d9);color:var(--uvc,#fff);font:600 .74rem Fredoka,system-ui;pointer-events:none}
</style>`);
})();
