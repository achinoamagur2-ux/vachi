/* =====================================================================
   Vachi · En sintonía  (juego de cartas cooperativo, sin hablar)
   Cartas del 1 al 100. Cada nivel reparte tantas cartas como el número
   del nivel. Hay que bajarlas a la mesa de menor a mayor entre las dos,
   sin turnos y sin decir nada: solo sintiendo a la otra.
   12 niveles, 2 corazones y 1 estrella fugaz (comodín).
   Se juega en tiempo real entre los dos móviles con un documento
   pequeño aparte en Firestore (hogares/<código>__sintonia), así no
   pasa por la fusión grande y va rápido. Sin nube: modo práctica
   con una Vale/Achi de mentira.
   ===================================================================== */
(function(){
const NIVELES = 12, MAX_VIDAS = 5, MAX_EST = 3;
const PREMIO_EST = [2,5,8], PREMIO_VIDA = [3,6,9];
const QS = ["Vale","Achi"];
function sonar(t){ try{ typeof VSonido==="function" && VSonido(t); }catch(e){} }
const ahora = ()=>Date.now();
const clon = x=>JSON.parse(JSON.stringify(x));
const yoQ = ()=> (yo==="Vale"||yo==="Achi") ? yo : "Achi";
const laOtra = q=> q==="Vale" ? "Achi" : "Vale";

/* ---------- reglas (función pura: estado + acción → estado) ---------- */
function nuevaPartida(quien){
  return { id: uid(), crea: quien, nivel:1, vidas:2, est:1, fase:"listas", listas:{}, manos:{Vale:[],Achi:[]}, mesa:[], descartes:[],
    pide:{}, error:null, premio:null, t:ahora(), fin:null, superados:0, cobrado:{} };
}
function repartir(p){
  const mazo = Array.from({length:100}, (_,i)=>i+1);
  for(let i=mazo.length-1;i>0;i--){ const j = (Math.random()*(i+1))|0; [mazo[i],mazo[j]] = [mazo[j],mazo[i]]; }
  p.manos = { Vale: mazo.slice(0, p.nivel).sort((a,b)=>a-b), Achi: mazo.slice(p.nivel, p.nivel*2).sort((a,b)=>a-b) };
  p.mesa = []; p.descartes = []; p.pide = {}; p.error = null; p.estrellaUsada = null; p.premio = null; p.fase = "juego"; p.t = ahora(); p.listas = {};
}
function aplicar(p0, acc, q){
  const p = p0 ? clon(p0) : null;
  if(acc.tipo==="nueva") return nuevaPartida(q);
  if(!p) return p;
  if(acc.tipo==="lista"){
    if(p.fase!=="listas" && p.fase!=="nivelOk") return p;
    if(p.fase==="nivelOk"){ p.fase = "listas"; p.listas = {}; }
    p.listas[q] = acc.si !== false;
    if(QS.every(x=>p.listas[x])) repartir(p);
    return p;
  }
  if(acc.tipo==="carta"){
    if(p.fase!=="juego") return p;
    const mano = p.manos[q] || [], n = acc.n;
    if(!mano.includes(n) || mano[0]!==n) return p;              // solo se baja la más baja
    p.manos[q] = mano.slice(1);
    p.mesa.push({ n, q, t:ahora() });
    p.error = null;
    // ¿alguien tenía una más baja? → se pierde un corazón y se descartan
    const bajas = [];
    QS.forEach(x=>{ const quedan = []; (p.manos[x]||[]).forEach(c=>{ if(c<n) bajas.push({ q:x, n:c }); else quedan.push(c); }); p.manos[x] = quedan; });
    if(bajas.length){
      p.vidas--; p.descartes.push(...bajas); p.error = { carta:n, de:q, bajas, t:ahora(), id:`${p.id}-${p.nivel}-e${p.mesa.length}` };
      if(p.vidas<=0){ p.fase = "pierde"; p.fin = ahora(); return p; }
    }
    finNivel(p);
    return p;
  }
  if(acc.tipo==="estrella"){
    if(p.fase!=="juego" || p.est<=0) return p;
    p.pide[q] = acc.si !== false;
    if(QS.every(x=>p.pide[x])){
      p.est--; p.pide = {};
      const reveladas = [];
      QS.forEach(x=>{ const m = p.manos[x]||[]; if(m.length){ reveladas.push({ q:x, n:m[0] }); p.manos[x] = m.slice(1); } });
      p.descartes.push(...reveladas); p.estrellaUsada = { reveladas, nivel:p.nivel, t:ahora(), id:`${p.id}-${p.nivel}-${p.mesa.length}-${p.descartes.length}` };
      finNivel(p);
    }
    return p;
  }
  if(acc.tipo==="cobrado"){ p.cobrado = p.cobrado || {}; p.cobrado[q] = true; return p; }
  if(acc.tipo==="salir"){ p.fase = p.fase==="gana"||p.fase==="pierde" ? p.fase : "abandonada"; p.fin = p.fin || ahora(); return p; }
  return p;
}
function finNivel(p){
  if(QS.some(x=>(p.manos[x]||[]).length)) return;
  p.superados = p.nivel;
  if(p.nivel>=NIVELES){ p.fase = "gana"; p.fin = ahora(); return; }
  p.premio = null;
  if(PREMIO_EST.includes(p.nivel) && p.est<MAX_EST){ p.est++; p.premio = "estrella"; }
  if(PREMIO_VIDA.includes(p.nivel) && p.vidas<MAX_VIDAS){ p.vidas++; p.premio = "vida"; }
  p.nivel++; p.fase = "nivelOk"; p.listas = {}; p.t = ahora();
}

/* ---------- transporte: nube (tiempo real) o práctica (local) ---------- */
let errT = 0, estT = 0, botEspera = false, botAzar = {};
let P = null, modo = null, ref = null, desuscribe = null, bot = null, vistoErr = null, vistoEst = null, bloqueoHasta = 0, ultMesa = 0;
function nubeLista(){ try{ return !!(window.firebase && firebase.apps && firebase.apps.length && firebase.firestore); }catch(e){ return false; } }
function refDoc(){ const c = (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi"; return firebase.firestore().collection("hogares").doc(c + "__sintonia"); }
function leer(doc){ try{ return doc.exists && doc.data().p ? JSON.parse(doc.data().p) : null; }catch(e){ return null; } }
async function hacer(acc){
  const q = modo==="practica" ? (acc.como || yoQ()) : yoQ();
  if(modo==="practica"){ P = aplicar(P, acc, q); recibido(); return; }
  // optimista: se ve al momento en este móvil, la nube confirma
  const previo = P;
  const completa = acc.tipo==="estrella" && P && acc.si!==false && QS.every(x=> x===q || P.pide[x]);
  if(!completa){ P = aplicar(P, acc, q); recibido(); } else { P = clon(P); P.pide[q] = true; recibido(); }
  try{
    await firebase.firestore().runTransaction(async tx=>{
      const d = await tx.get(ref); const actual = leer(d);
      const nuevo = aplicar(acc.tipo==="nueva" ? null : actual, acc, q);
      tx.set(ref, { p: JSON.stringify(nuevo), en: ahora() });
    });
  }catch(e){ P = previo; recibido(); toast("No llegó a la nube, prueba otra vez 📶"); }
}
function escuchar(){
  if(desuscribe) return;
  ref = refDoc();
  let primera = true;
  desuscribe = ref.onSnapshot(doc=>{ if(doc.metadata && doc.metadata.hasPendingWrites) return; const p = leer(doc);
    if(primera && p){ primera = false; vistoEst = p.estrellaUsada && p.estrellaUsada.id; vistoErr = p.error && p.error.id; }
    P = p; recibido(); window.SIestado = P; });
}
function dejar(){ if(desuscribe){ desuscribe(); desuscribe = null; } }

/* ---------- la que hace de pareja en el modo práctica ---------- */
function botTick(){
  if(modo!=="practica" || !P) return;
  const b = laOtra(yoQ());
  if(botEspera) return;
  if(P.fase==="listas" && !P.listas[b] && P.listas[yoQ()]){ botEspera = true; setTimeout(()=>{ botEspera = false; if(P && P.fase==="listas" && modo==="practica") hacer({ tipo:"lista", como:b }); }, 450); return; }
  if(P.fase==="nivelOk"){ return; }
  if(P.fase!=="juego") return;
  if(P.pide[yoQ()] && !P.pide[b]){ botEspera = true; setTimeout(()=>{ botEspera = false; if(P && P.fase==="juego" && modo==="practica") hacer({ tipo:"estrella", como:b }); }, 900); return; }
  const m = P.manos[b]||[]; if(!m.length) return;
  const top = P.mesa.length ? P.mesa[P.mesa.length-1].n : 0;
  const ref0 = Math.max(P.t, P.mesa.length ? P.mesa[P.mesa.length-1].t : 0, P.error ? errT + 2500 : 0, estT + 2500);
  // ritmo de la máquina (Achi, 17 dic: tardaba demasiado): ~0,6 s + 55 ms por número de distancia, máx. 6 s; el azar se fija por jugada
  const clave = m[0]+"/"+top+"/"+P.mesa.length; if(botAzar.k!==clave) botAzar = { k:clave, f:.8 + Math.random()*.4 };
  const espera = Math.min(6000, 600 + (m[0]-top) * 55 * botAzar.f);
  if(ahora() - ref0 > espera) hacer({ tipo:"carta", n:m[0], como:b });
}

/* ---------- pantalla ---------- */
const hue = n => Math.round(250 - n*2.3);   // 1 = violeta frío, 100 = coral cálido
function carta(n, clase="", extra=""){
  const m = extra.match(/style="([^"]*)"/), st = m ? m[1] : `--h:${hue(n)}`; extra = extra.replace(/style="[^"]*"/, "");
  return `<div class="si-carta ${clase}" style="${st}" ${extra}><i>${n}</i><b>${n}</b><i class="ab">${n}</i><span class="si-cor">♥</span></div>`;
}
function dorso(){ return `<div class="si-carta si-dorso"><span>V♥A</span></div>`; }
function cab(q, exp="feliz"){ return `<svg viewBox="-80 -96 160 136" class="si-cab">${modeloSVG(q, exp)}</svg>`; }
function marcador(){
  return `<div class="si-marca"><span title="Nivel">Nivel <b>${Math.min(P.nivel,NIVELES)}</b>/${NIVELES}</span><span title="Corazones">${"💗".repeat(Math.max(0,P.vidas))}<u>${"🤍".repeat(Math.max(0,2-P.vidas))}</u></span><span title="Estrellas fugaces">${"🌠".repeat(P.est)||"<u>🌠</u>"}</span></div>`;
}
function pintarJuego(){
  const el = document.getElementById("siIn"); if(!el) return;
  const q = yoQ(), o = laOtra(q);
  const viejo = P && (P.fase==="gana"||P.fase==="pierde") && P.fin && ahora()-P.fin > 15*60*1000;
  if(!P || P.fase==="abandonada" || viejo){ el.innerHTML = portada(); return; }
  const top = P.mesa.length ? P.mesa[P.mesa.length-1] : null;
  const mia = P.manos[q]||[], suya = P.manos[o]||[];
  let centro = "";
  if(P.fase==="listas" || P.fase==="nivelOk"){
    const yaYo = !!P.listas[q], yaElla = !!P.listas[o];
    const premio = P.fase==="nivelOk" && P.premio ? `<div class="si-premio">${P.premio==="vida"?"+1 💗 corazón":"+1 🌠 estrella fugaz"} por superar el nivel ${P.nivel-1}</div>` : "";
    centro = `<div class="si-ritual">
      ${P.fase==="nivelOk" ? `${estrellaHTML(q)}<div class="si-ok">¡Nivel ${P.nivel-1} superado! ✨</div>${premio}` : `<div class="si-ok">Nivel ${P.nivel}</div>`}
      <p>Poned la mano en la mesa, respirad juntas y, cuando las dos estéis, empieza.<br><small>Desde ahora: ni una palabra, ni gestos, ni contar en voz alta 🤫</small></p>
      <div class="si-manos"><button class="si-mano${yaYo?" on":""}" onclick="SIlista()">✋<small>${yaYo?"Tu mano está":"Pon tu mano"}</small></button>
        <div class="si-mano ella${yaElla?" on":""}">✋<small>${yaElla?`${o} está lista`:`esperando a ${o}…`}</small></div></div>
      <div class="si-reparto">Se reparten <b>${P.nivel}</b> carta${P.nivel>1?"s":""} a cada una</div></div>`;
  } else if(P.fase==="juego"){
    const quieto = ahora() < bloqueoHasta;
    centro = `<div class="si-mesa-c">
      <div class="si-pila">${P.mesa.slice(-4).map((m,i,a)=>carta(m.n, "en-pila"+(i===a.length-1?" top":""), `style="--h:${hue(m.n)};--r:${((m.n*37)%17)-8}deg"`)).join("") || `<div class="si-vacia">la mesa<br>espera la primera carta</div>`}</div>
      ${top ? `<div class="si-quien">${top.q===q?"bajaste el":top.q+" bajó el"} <b>${top.n}</b></div>` : ""}
      ${P.error && ahora()-errT<3200 ? `<div class="si-error">💔 ¡Uy! ${[...new Set(P.error.bajas.map(b=>b.q))].map(w=>{const ns=P.error.bajas.filter(b=>b.q===w).map(b=>b.n);return `${w===q?"tú tenías":w+" tenía"} el ${ns.length>1?ns.slice(0,-1).join(", ")+" y el "+ns[ns.length-1]:ns[0]}`}).join(" · ")}<br><small>se pierde un corazón y se descartan</small></div>` : ""}
      ${estrellaHTML(q)}
    </div>`;
    centro += `<div class="si-estr">${P.est>0 ? `<button class="si-est-b${P.pide[q]?" on":""}" onclick="SIestrella()">🌠 ${P.pide[q] ? (P.pide[o]?"…":"Esperando a "+o) : P.pide[o] ? `${o} propone estrella fugaz · ¿aceptas?` : "Proponer estrella fugaz"}</button>` : ""}</div>`;
    centro += `<div class="si-mia${quieto?" quieto":""}">${mia.map((n,i)=>carta(n, i===0?"baja":"", i===0?`onclick="SIjugar(${n})"`:"")).join("") || `<div class="si-nada">¡Ya bajaste todas! Ahora espera a ${o} 💞</div>`}</div>
      ${mia.length ? `<div class="si-tip">Toca tu carta más baja cuando lo sientas</div>` : ""}`;
  } else {
    const gana = P.fase==="gana";
    centro = `<div class="si-final">${gana ? "<div class='si-ok'>¡Mente compartida! 🏆</div><p>Habéis superado los 12 niveles sin deciros nada. Esto es amor del bueno.</p>" : `<div class='si-ok'>Se acabaron los corazones 💔</div><p>Llegasteis al nivel ${P.nivel} (superados: ${P.superados}).</p>`}
      ${premioHTML()}
      <button class="pl-go" onclick="SInueva()">Otra partida 🃏</button><button class="pl-sec-b" onclick="SIsalir()">Salir</button></div>`;
  }
  el.innerHTML = `<div class="si-top">${cab(o, P.error && ahora()-errT<2500 ? "triste" : "feliz")}<div><b>${o}</b><small>${modo==="practica"?"de práctica (máquina)":"en su móvil"}</small></div><div class="si-dorsos">${suya.map(()=>dorso()).join("")}</div></div>
    ${marcador()}${centro}
    <div class="si-yo">${cab(q, P.fase==="gana"?"celebra":"feliz")}<b>${q}</b>${modo==="practica"?`<span class="si-modo">modo práctica</span>`:`<span class="si-modo vivo">● en directo</span>`}</div>`;
}
/* Estrella fugaz: enseña las cartas tal cual salieron de cada mano (Achi, 25 dic: salían cartas que no eran las nuestras) */
function estrellaHTML(q){
  const e = P && P.estrellaUsada; if(!e || ahora()-estT>=4200) return "";
  const o = laOtra(q), mia = e.reveladas.filter(b=>b.q===q), suya = e.reveladas.filter(b=>b.q!==q);
  const lado = (arr, txt) => `<div class="si-ev-l">${arr.length ? arr.map(b=>carta(b.n, "ev", `style="--h:${hue(b.n)}"`)).join("") : `<div class="si-ev-nada">ya no le quedaban</div>`}<small>${txt}</small></div>`;
  return `<div class="si-estrella-v"><b>🌠 Estrella fugaz</b><div class="si-ev">${lado(mia, "tu carta más baja")}${lado(suya, "la más baja de "+o)}</div><small>se descartan las dos</small></div>`;
}
function premioHTML(){
  const q = yoQ(), f = fichasDe(P);
  if(!f) return "";
  return `<div class="pl-premio">+${f}🪙 fichas para ${q}${modo==="practica"?" (práctica: la mitad)":""}</div>`;
}
function fichasDe(p){ let f = Math.floor((p.superados||0)/3) + (p.fase==="gana"?3:0); if(modo==="practica") f = Math.floor(f/2); return f; }
function cobrar(){
  // cada móvil se cobra lo suyo una vez por partida
  if(!P || !(P.fase==="gana"||P.fase==="pierde")) return;
  const q = yoQ(), k = "vachi-si-cobro";
  const hechos = (()=>{ try{ return JSON.parse(localStorage.getItem(k)||"[]"); }catch(e){ return []; } })();
  if(hechos.includes(P.id)) return;
  hechos.push(P.id); localStorage.setItem(k, JSON.stringify(hechos.slice(-30)));
  const f = fichasDe(P);
  S.sintonia = (S.sintonia||[]); if(!S.sintonia.some(r=>r.id===P.id)){ S.sintonia.push({ id:P.id, nivel:P.superados, gana:P.fase==="gana", f:hoy(), modo }); if(S.sintonia.length>40) S.sintonia = S.sintonia.slice(-40); }
  if(f && typeof darPuntos==="function") darPuntos(q, f, `En sintonía: nivel ${P.superados} 🃏`, "juego");
  try{ guardar(); }catch(e){}
  if(P.fase==="gana"){ sonar("exito"); typeof confeti==="function" && confeti(); } else sonar("suave");
}
function portada(){
  const mej = (S.sintonia||[]).reduce((m,r)=>Math.max(m, r.nivel||0), 0), vivo = nubeLista();
  return `<div class="si-portada">
    <div class="si-logo"><span>VACHI · SIN PALABRAS</span><b>En sintonía</b><small>cartas del 1 al 100 · de menor a mayor · sin hablar</small></div>
    <div class="si-abanico">${[7,23,48,71,96].map((n,i)=>carta(n,"ab",`style="--h:${hue(n)};--i:${i-2}"`)).join("")}</div>
    <div class="si-reglas">
      <p>👐 Cada nivel reparte tantas cartas como su número. Entre las dos tenéis que bajarlas a la mesa <b>en orden</b>, sin turnos.</p>
      <p>🤫 Prohibido hablar, hacer gestos o contar en voz alta. Solo vale sentir a la otra.</p>
      <p>💔 Si bajas una carta y la otra tenía una más baja, se pierde un corazón y esas cartas se descartan.</p>
      <p>🌠 Estrella fugaz: si las dos la aceptáis, cada una enseña su carta más baja y se descarta.</p>
      <p>🎁 Al superar los niveles 2, 5 y 8: +🌠 · niveles 3, 6 y 9: +💗 · máximo 5 💗 y 3 🌠.</p>
    </div>
    <div class="si-rec">Mejor partida: <b>nivel ${mej}</b> de ${NIVELES}</div>
    ${vivo ? `<button class="pl-go" onclick="SInueva()">Jugar con ${laOtra(yoQ())} 💞</button>` : `<div class="si-aviso">Para jugar en directo hace falta la nube conectada.</div>`}
    <button class="pl-sec-b si-prac" onclick="SIpractica()">Practicar contra la máquina</button>
  </div>`;
}
let ultFase = null, ultLen = -1;
function recibido(){
  if(!document.getElementById("si")) return;
  // sonidos y avisos de lo que hace la otra
  if(P){
    const len = P.mesa.length;
    if(len > ultLen && ultLen>=0){ const m = P.mesa[len-1]; sonar(m.q===yoQ() ? "toque" : "papel"); }
    ultLen = len;
    if(P.error && P.error.id!==vistoErr){ vistoErr = P.error.id; errT = ahora(); bloqueoHasta = ahora()+2200; sonar("error"); if(navigator.vibrate) try{ navigator.vibrate(200); }catch(e){} setTimeout(pintarJuego, 2300); setTimeout(pintarJuego, 3300); }
    if(P.estrellaUsada && P.estrellaUsada.id!==vistoEst){ vistoEst = P.estrellaUsada.id; estT = ahora(); sonar("exito"); setTimeout(pintarJuego, 4300); }
    if(P.fase!==ultFase){
      if(P.fase==="juego"){ bloqueoHasta = ahora()+1200; cuenta(); setTimeout(pintarJuego, 1250); }
      if(P.fase==="nivelOk"){ sonar("racha"); }
      if(P.fase==="gana"||P.fase==="pierde") cobrar();
      ultFase = P.fase;
    }
  }
  pintarJuego();
  if(bot) clearInterval(bot), bot = null;
  if(modo==="practica") bot = setInterval(botTick, 120);
}
function cuenta(){
  const c = document.getElementById("siCuenta"); if(!c) return;
  c.hidden = false; c.textContent = "🤫"; sonar("suave");
  setTimeout(()=>{ c.textContent = "¡Ya!"; }, 600);
  setTimeout(()=>{ c.hidden = true; }, 1200);
}
function abrir(){
  if(document.getElementById("si")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="pl si" id="si">
    <div class="pl-top"><button class="pl-b" onclick="SIsalir()" aria-label="Salir">✕</button><span>🃏 En sintonía</span><button class="pl-b" onclick="SIayuda()" aria-label="Reglas">?</button></div>
    <div class="si-in" id="siIn"></div><div class="si-cuenta" id="siCuenta" hidden></div></div>`);
  document.body.classList.add("pl-abierto");
  ultFase = null; ultLen = -1;
  if(nubeLista()){ modo = "nube"; escuchar(); } else { modo = null; P = null; }
  pintarJuego();
}
window.SIabrir = abrir;
window.SInueva = async ()=>{
  if(!nubeLista()) return SIpractica();
  modo = "nube"; escuchar(); ultFase = null; ultLen = -1;
  await hacer({ tipo:"nueva" });
  try{ window.avisarA && avisarA(laOtra(yoQ()), "🃏 ¿Jugamos a En sintonía?", `${yoQ()} ha puesto las cartas en la mesa. Entra y pon tu mano ✋`, "./?v=juegos&sintonia=1", "sintonia"); }catch(e){}
};
window.SIpractica = ()=>{ dejar(); modo = "practica"; ultFase = null; ultLen = -1; P = nuevaPartida(yoQ()); recibido(); };
window.SIlista = ()=>{ if(!P) return; hacer({ tipo:"lista", si: !P.listas[yoQ()] }); sonar("toque"); };
window.SIjugar = n=>{ if(!P || P.fase!=="juego" || ahora()<bloqueoHasta) return; const el = document.querySelector(".si-mia .baja"); if(el) el.classList.add("vuela"); setTimeout(()=>hacer({ tipo:"carta", n }), 120); };
window.SIestrella = ()=>{ if(!P) return; hacer({ tipo:"estrella", si: !P.pide[yoQ()] }); };
window.SIayuda = ()=>toast("🃏 Baja tu carta más baja cuando sientas que toca, sin hablar. Si la otra tenía una más baja se pierde un 💗. 🌠 = las dos enseñan su carta más baja.", 6000);
window.SIsalir = ()=>{
  if(P && modo==="nube" && P.fase!=="gana" && P.fase!=="pierde" && P.fase!=="abandonada" && P.fase!=="listas" && !confirm("¿Dejar la partida? A la otra también se le acaba.")) return;
  if(P && modo==="nube" && (P.fase==="juego"||P.fase==="nivelOk")) hacer({ tipo:"salir" });
  dejar(); if(bot) clearInterval(bot), bot = null; modo = null;
  document.getElementById("si")?.remove(); document.body.classList.remove("pl-abierto"); if(vista==="juegos") pintar();
};
window.SIprueba = ()=>({ P, modo, aplicar, nuevaPartida });

/* aviso cuando la otra te espera, aunque estés en otra parte de la app */
let globalUnsub = null, avisado = null;
function vigilar(){
  if(globalUnsub || !nubeLista()) return;
  try{ globalUnsub = refDoc().onSnapshot(doc=>{
    const p = leer(doc); window.SIestado = p;
    if(!p || document.getElementById("si")) return;
    const q = yoQ(), o = laOtra(q);
    const espera = (p.fase==="listas" || p.fase==="nivelOk") && p.listas[o] && !p.listas[q] && ahora()-p.t < 30*60*1000;
    if(espera && avisado!==p.id+p.nivel){ avisado = p.id+p.nivel; toast(`🃏 ${o} tiene la mano en la mesa de <b>En sintonía</b>. <a href="#" onclick="SIabrir();return false">Entrar</a>`, 6000); }
    if(vista==="juegos") { const t = document.querySelector(".si-tile small"); if(t) t.innerHTML = tileSub(p); }
  }); }catch(e){}
}
function tileSub(p){
  const q = yoQ(), o = laOtra(q);
  if(p && (p.fase==="listas"||p.fase==="nivelOk") && p.listas && p.listas[o] && !p.listas[q]) return `✋ ${o} te espera · nivel ${p.nivel}`;
  if(p && p.fase==="juego") return `🔴 partida en marcha · nivel ${p.nivel}`;
  const mej = (S.sintonia||[]).reduce((m,r)=>Math.max(m, r.nivel||0), 0);
  return `cooperativo sin hablar · mejor nivel ${mej}/${NIVELES}`;
}
setInterval(vigilar, 3000);

/* casilla en Juegos */
document.addEventListener("DOMContentLoaded", ()=>{
  const bj = V.juegos; if(!bj) return;
  V.juegos = ()=>{
    const h = bj();
    const tile = `<button class="si-tile" onclick="SIabrir()"><span class="si-tile-c">${[12,45,88].map((n,i)=>carta(n,"mini",`style="--h:${hue(n)};--i:${i-1}"`)).join("")}</span><span><b>En sintonía</b><small>${tileSub(window.SIestado)}</small></span></button>`;
    const k = h.indexOf('<div class="jn-fila">');
    if(k>=0){ const fin = h.indexOf("</div>", h.indexOf("jn-bu", k)) + 6; return h.slice(0,fin) + tile + h.slice(fin); }
    const j = h.indexOf('<div class="j2-nuevos">'); return j>=0 ? h.slice(0,j) + tile + h.slice(j) : tile + h;
  };
  if(new URLSearchParams(location.search).get("sintonia")) setTimeout(abrir, 1200);
});

document.head.insertAdjacentHTML("beforeend", `<style>
.si{background:radial-gradient(120% 90% at 50% 30%,#4a2a7a,#1a1030 75%)}
.si-in{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:0 14px 14px;gap:10px}
.si-carta{--h:200;position:relative;width:64px;height:92px;border-radius:12px;flex:none;background:linear-gradient(160deg,hsl(var(--h) 85% 72%),hsl(var(--h) 75% 52%));box-shadow:0 6px 14px rgba(0,0,0,.35),inset 0 0 0 3px rgba(255,255,255,.55);display:grid;place-items:center;color:#fff;font-family:Fredoka,sans-serif;transition:transform .25s}
.si-carta b{font-size:34px;text-shadow:0 2px 0 hsl(var(--h) 60% 35%)}
.si-carta i{position:absolute;left:7px;top:5px;font-style:normal;font-size:12px;font-weight:700}.si-carta i.ab{left:auto;top:auto;right:7px;bottom:5px;transform:rotate(180deg)}
.si-cor{position:absolute;bottom:6px;left:8px;font-size:11px;opacity:.7}
.si-dorso{width:34px;height:50px;border-radius:7px;background:repeating-linear-gradient(45deg,#7C5CFF 0 6px,#6a4ae6 6px 12px);box-shadow:inset 0 0 0 2px #ffd36b,0 3px 8px rgba(0,0,0,.3)}
.si-dorso span{font-size:9px;font-weight:700;color:#ffd36b}
.si-top{display:flex;align-items:center;gap:8px;width:100%;max-width:440px;background:rgba(255,255,255,.06);border-radius:18px;padding:6px 10px}
.si-top b{font-family:Fredoka;font-size:16px;display:block}.si-top small{font-size:11px;opacity:.7}
.si-cab{width:52px;height:44px;flex:none}
.si-dorsos{margin-left:auto;display:flex}.si-dorsos .si-dorso{margin-left:-14px}
.si-marca{display:flex;gap:12px;justify-content:center;font-size:14px;background:rgba(0,0,0,.25);border-radius:99px;padding:6px 14px}.si-marca b{font-family:Fredoka;font-size:18px;color:#ffd36b}.si-marca u{text-decoration:none;opacity:.35}
.si-ritual{text-align:center;max-width:380px;margin:auto 0}.si-ok{font-family:Fredoka;font-size:30px;background:linear-gradient(180deg,#fff,#ffd36b);-webkit-background-clip:text;background-clip:text;color:transparent}
.si-ritual p{font-size:14px;line-height:1.5;opacity:.9}.si-ritual small{opacity:.75}
.si-premio{display:inline-block;background:rgba(255,211,107,.18);color:#ffd36b;border-radius:12px;padding:6px 12px;font-weight:700;margin:6px 0;animation:pl-sube .5s ease}
.si-manos{display:flex;gap:16px;justify-content:center;margin:14px 0}
.si-mano{width:120px;height:120px;border-radius:50%;border:2px dashed rgba(255,255,255,.35);background:rgba(255,255,255,.06);color:#fff;font-size:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:none;filter:grayscale(1);opacity:.75}
.si-mano small{font-size:11px;font-family:'Plus Jakarta Sans';margin-top:4px;padding:0 6px;line-height:1.2}
button.si-mano{cursor:pointer;filter:none;opacity:1;animation:si-late 1.6s ease-in-out infinite}
.si-mano.on{border-style:solid;border-color:#ffd36b;background:radial-gradient(circle,rgba(255,211,107,.35),rgba(255,211,107,.05));filter:none;opacity:1;box-shadow:0 0 30px rgba(255,211,107,.45);animation:none}
@keyframes si-late{50%{transform:scale(1.05)}}
.si-reparto{font-size:13px;opacity:.75}
.si-mesa-c{flex:1;min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;width:100%}
.si-pila{position:relative;width:110px;height:150px;display:grid;place-items:center}
.si-pila .si-carta{position:absolute;width:96px;height:138px;transform:rotate(var(--r));opacity:.9}.si-pila .si-carta b{font-size:52px}
.si-pila .top{opacity:1;animation:si-cae .35s cubic-bezier(.2,1.4,.4,1)}
@keyframes si-cae{from{transform:translateY(-120px) rotate(-20deg) scale(.7);opacity:0}}
.si-vacia{width:96px;height:138px;border-radius:14px;border:2px dashed rgba(255,255,255,.25);display:grid;place-items:center;text-align:center;font-size:11px;opacity:.6;padding:6px}
.si-quien{margin-top:8px;font-size:13px;opacity:.85}
.si-error{position:absolute;inset:auto 0 0;margin:auto;max-width:320px;background:rgba(255,80,110,.92);border-radius:16px;padding:10px;text-align:center;font-weight:700;animation:si-tiembla .4s}
.si-error small{font-weight:400;opacity:.9}
@keyframes si-tiembla{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.si-estrella-v{position:absolute;bottom:0;left:50%;transform:translateX(-50%);z-index:5;background:rgba(124,92,255,.96);color:#fff;border-radius:18px;padding:10px 14px;font-weight:700;text-align:center;box-shadow:0 10px 30px #2a185a55;animation:pl-sube .4s;min-width:230px}.si-ritual .si-estrella-v{position:relative;left:auto;transform:none;margin:0 auto 12px;display:inline-block}.si-estrella-v>small{display:block;opacity:.85;font-size:.72rem;margin-top:4px}.si-ev{display:flex;gap:18px;justify-content:center;margin-top:8px}.si-ev-l{display:flex;flex-direction:column;align-items:center;gap:4px}.si-ev-l small{font-size:.7rem;opacity:.9}.si-ev-nada{font-size:.75rem;opacity:.8;padding:14px 4px}.si-estrella-v .ev{transform:none!important;position:relative!important;margin:0!important}
.si-estr{min-height:40px}.si-est-b{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:99px;padding:8px 14px;font-size:13px;box-shadow:none}
.si-est-b.on{background:#7C5CFF;border-color:#ffd36b}
.si-mia{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;max-width:440px;padding-top:12px}
.si-mia .si-carta:not(.baja){filter:saturate(.6) brightness(.85);transform:scale(.88)}
.si-mia .baja{transform:translateY(-10px) scale(1.08);box-shadow:0 0 0 3px #ffd36b,0 10px 24px rgba(0,0,0,.45);cursor:pointer}
.si-mia .baja.vuela{transform:translateY(-200px) scale(.8);opacity:0;transition:.2s}
.si-mia.quieto .baja{filter:grayscale(.7);box-shadow:none}
.si-tip{font-size:12px;opacity:.6}
.si-nada{font-size:14px;opacity:.85;padding:20px}
.si-yo{display:flex;align-items:center;gap:8px;font-family:Fredoka;font-size:16px}.si-modo{font-family:'Plus Jakarta Sans';font-size:11px;opacity:.7}.si-modo.vivo{color:#5ad1a0;opacity:1}
.si-final{text-align:center;max-width:360px;margin:auto 0}.si-final p{opacity:.85}.si-final .pl-go{margin-top:14px}.si-final .pl-sec-b{margin-top:8px}
.si-cuenta{position:absolute;inset:0;display:grid;place-items:center;font-family:Fredoka;font-size:80px;color:#ffd36b;text-shadow:0 6px 0 #7C5CFF;pointer-events:none;background:rgba(20,10,40,.35)}
.si-cuenta[hidden]{display:none}
.si-portada{max-width:420px;text-align:center;padding-top:6px}
.si-logo span{display:block;font-size:12px;letter-spacing:4px;color:#ffd36b}.si-logo b{display:block;font-family:Fredoka;font-size:42px;line-height:1.05;background:linear-gradient(180deg,#fff,#ffb3d0 60%,#F0508C);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #7C5CFF)}
.si-logo small{font-size:12px;opacity:.75}
.si-abanico{height:118px;position:relative;margin:14px auto 4px;width:240px}
.si-abanico .si-carta{position:absolute;left:calc(50% - 32px);top:10px;transform-origin:50% 140%;transform:rotate(calc(var(--i) * 14deg));animation:si-abre .8s ease both}
@keyframes si-abre{from{transform:rotate(0)}}
.si-reglas{text-align:left;background:rgba(255,255,255,.06);border-radius:18px;padding:6px 14px;font-size:13px;line-height:1.45}.si-reglas p{margin:8px 0}
.si-rec{margin:10px 0;font-size:13px;opacity:.85}.si-rec b{color:#ffd36b}
.si-aviso{font-size:13px;opacity:.75;margin:10px 0}
.si-prac{margin-top:8px;width:100%}
.si-tile{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 14px;padding:12px 14px;border:0;border-radius:22px;color:#fff;text-align:left;background:radial-gradient(120% 140% at 0% 0%,#F0508C,#5a2a8a 55%,#1E1528);box-shadow:0 10px 26px rgba(120,30,90,.3)}
.si-tile b{display:block;font-family:Fredoka;font-size:20px}.si-tile small{opacity:.85;font-size:12px}
.si-tile-c{position:relative;width:70px;height:60px;flex:none}
.si-carta.mini{position:absolute;left:18px;top:2px;width:36px;height:52px;border-radius:7px;transform-origin:50% 130%;transform:rotate(calc(var(--i)*16deg))}.si-carta.mini b{font-size:17px}.si-carta.mini i,.si-carta.mini .si-cor{display:none}
</style>`);
})();
