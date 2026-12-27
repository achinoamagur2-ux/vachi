/* =====================================================================
   Vachi · Juegos nuevos (pedidos por Achi, 16 dic)
   1. ¿Quién es más probable? — os señaláis a la vez y se revela
   2. Dibuja y adivina — el dibujo le llega a la otra y se redibuja solo
   3. Cocina a ciegas — 3 ingredientes de la nevera y reto a la chef
   4. Trivia de Chile 🇨🇱 e Israel 🇮🇱 — con preguntas propias
   5. Ruleta de besos y retos
   Se carga después de extras.js y antes del script principal.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), senala: [], dibujos: [], cocinaRetos: [], trivia: [], triviaPropias: [] });
})();
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const otraA = () => { try{ return otra(yo) }catch(e){ return "" } };
const av = (para, t, c, tag) => { try{ window.avisarA && window.avisarA(para, t, c, "./?v="+({senala:"senala",dibujo:"dibujo",cocina:"cocinaciegas",trivia:"trivia"}[tag]||"juegos"), tag); }catch(e){} };
const azar = a => a[Math.floor(Math.random()*a.length)];
const mezcla = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ0-9 ]/g,"").replace(/\s+/g," ").trim();
const cara = (q, exp) => `<svg viewBox="-96 -100 192 192" class="j2-cara">${window.modeloSVG ? modeloSVG(q, exp) : ""}</svg>`;
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const ir2 = v => { try{ ir(v) }catch(e){} };

/* ======================= 1. ¿QUIÉN ES MÁS PROBABLE? ======================= */
const FRASES = [
 "¿Quién es más probable que se duerma en el sofá viendo una peli?","¿Quién se come el último trozo sin preguntar?","¿Quién llora con un anuncio de la tele?",
 "¿Quién pierde las llaves esta semana?","¿Quién se pierde aun con el GPS puesto?","¿Quién canta a gritos en el coche?","¿Quién adopta un perrito sin consultarlo?",
 "¿Quién gasta más en caprichos?","¿Quién pide perdón primero después de discutir?","¿Quién sobrevive más en un apocalipsis zombi?","¿Quién se ríe en el peor momento?",
 "¿Quién deja la ropa en la silla?","¿Quién se apunta a una maratón… y no va?","¿Quién se hace amiga del camarero?","¿Quién se pone a bailar cueca en una boda?",
 "¿Quién se olvida de algo en la nevera hasta que caduca?","¿Quién organiza la próxima escapada?","¿Quién se emociona más en un concierto?","¿Quién se lleva todas las mantas?",
 "¿Quién dice 'voy a pensar en ello' y nunca lo piensa?","¿Quién se pone nerviosa en un avión?","¿Quién come más picante?","¿Quién se termina antes la serie a escondidas?",
 "¿Quién habla con las plantas?","¿Quién se queda dormida con el móvil en la cara?","¿Quién gana una discusión con un abogado?","¿Quién se hace famosa en TikTok?",
 "¿Quién monta un mueble de IKEA sin instrucciones?","¿Quién se compra lo mismo en tres colores?","¿Quién saluda a todos los perros de la calle?","¿Quién se cae haciendo senderismo?",
 "¿Quién rema más rápido?","¿Quién se queda más tiempo en la ducha?","¿Quién cocina algo raro y dice que está buenísimo?","¿Quién pide postre aunque diga que no tiene hambre?",
 "¿Quién se aprende la coreografía primero?","¿Quién se enfada con el GPS?","¿Quién llega tarde a su propia fiesta?","¿Quién guarda bolsas dentro de bolsas?",
 "¿Quién se cuela en una foto de desconocidos?","¿Quién sería una gran presidenta?","¿Quién grita más viendo hockey o pádel?","¿Quién dice 'cinco minutos más' por la mañana?",
 "¿Quién se lía a hablar con la abuela de al lado en el bus?","¿Quién se apunta a un curso nuevo cada mes?","¿Quién se come las palomitas antes de que empiece la peli?",
 "¿Quién llora en una boda?","¿Quién tiene más pestañas abiertas en el móvil?","¿Quién escribe 'jajaja' sin reírse?","¿Quién se viene arriba en el karaoke?",
 "¿Quién deja la tapa del champú abierta?","¿Quién se aprende el idioma del país al que viajáis?","¿Quién ve un bicho y grita?","¿Quién da los mejores abrazos?",
 "¿Quién se olvida del aniversario? (cuidado 👀)","¿Quién se anima a hacer puenting?","¿Quién se toma la última cucharada de manjar?","¿Quién come hummus a cucharadas?",
 "¿Quién dice 'al tiro' y tarda una hora?","¿Quién tiene la playlist más rara?","¿Quién se queda dormida en la playa y se quema?","¿Quién se emociona con un atardecer?",
 "¿Quién manda más audios largos?","¿Quién se compra un libro y no lo lee?","¿Quién tiene más paciencia?","¿Quién se cuela a la cocina mientras la otra cocina?"];
const vSen = () => (S.senala = S.senala || []);
const actual = () => vSen().find(r=>!r.cerrada);
function nuevaSen(){ const usadas = new Set(vSen().map(r=>r.frase)), libres = FRASES.filter(f=>!usadas.has(f));
  const r = { id:uid(), frase: azar(libres.length?libres:FRASES), votos:{}, fecha:hoy() }; vSen().unshift(r); S.senala = vSen().slice(0,60); return r; }
V.senala = () => {
  const y = yoA(), o = otraA(); let r = actual(); if(!r){ r = nuevaSen(); setTimeout(()=>{ try{guardar()}catch(e){} },0); }
  const yoV = r.votos[y], suV = r.votos[o], cerr = vSen().filter(x=>x.cerrada), coin = cerr.filter(x=>x.coinciden).length;
  const cuenta = {Vale:0, Achi:0}; cerr.forEach(x=>{ Object.values(x.votos||{}).forEach(v=>{ if(cuenta[v]!=null) cuenta[v]++; }); });
  return `<div class="j2-hero j2-sen"><div class="j2-dos"><div class="j2-av">${cara("Vale","feliz")}<b>Vale</b></div><div class="j2-vs">🤔</div><div class="j2-av">${cara("Achi","feliz")}<b>Achi</b></div></div>
    <div class="j2-frase">${esc(r.frase)}</div>
    ${yoV ? `<div class="j2-espera">👉 Has señalado a <b>${esc(yoV===y?"ti misma":yoV)}</b>.<br>${suV?"":`⏳ Esperando a que ${esc(o)} señale… (no verá tu voto)`}</div>
      <button class="ghost" onclick="SENcambiar()">Cambiar mi voto</button>`
     : `<div class="j2-botones"><button class="j2-dedo" onclick="SENvotar('${y}')">${cara(y,"feliz")}<span>👈 Yo</span></button><button class="j2-dedo" onclick="SENvotar('${o}')">${cara(o,"feliz")}<span>${esc(o)} 👉</span></button></div>`}
    <button class="sec" style="margin-top:10px" onclick="SENotra()">🔄 Otra pregunta</button></div>
  ${cerr.length ? `<div class="card"><h2>Vuestro marcador</h2><div class="j2-marcador"><div><b>${coin}/${cerr.length}</b><small>veces pensáis igual</small></div><div><b>${cuenta.Vale}</b><small>dedos a Vale</small></div><div><b>${cuenta.Achi}</b><small>dedos a Achi</small></div></div>
    ${cerr.slice(0,8).map(x=>`<div class="j2-hist"><span>${x.coinciden?"💞":"🙈"}</span><div class="grow"><small>${esc(x.frase)}</small><div>Vale 👉 <b>${esc(x.votos.Vale||"—")}</b> · Achi 👉 <b>${esc(x.votos.Achi||"—")}</b></div></div></div>`).join("")}</div>` : ""}`;
};
window.SENvotar = q => { const y = yoA(), o = otraA(), r = actual(); if(!r || !y) return; r.votos = { ...r.votos, [y]: q }; sonar("toque");
  if(r.votos[o]){ r.cerrada = true; r.coinciden = r.votos.Vale===r.votos.Achi; if(r.coinciden){ darPuntos("Vale",3,"Pensamos igual en ¿Quién es más probable?","juego"); darPuntos("Achi",3,"Pensamos igual en ¿Quién es más probable?","juego"); }
    guardar(); revelarSen(r); av(o, "🤔 ¡Resultado!", `${y} ya ha señalado: "${r.frase}"`, "senala"); }
  else { guardar(); av(o, "🤔 ¿Quién es más probable?", `${y} ya ha señalado. ¡Te toca!`, "senala"); }
};
window.SENcambiar = () => { const r = actual(); if(!r) return; const v = {...r.votos}; delete v[yoA()]; r.votos = v; guardar(); };
window.SENotra = () => { const r = actual(); if(r && !Object.keys(r.votos||{}).length){ S.senala = vSen().filter(x=>x!==r); } nuevaSen(); guardar(); };
function revelarSen(r){
  const ok = r.coinciden; sonar(ok?"exito":"suave");
  abrir(`<div class="j2-revela"><div class="j2-frase p">${esc(r.frase)}</div>
    <div class="j2-dos grande"><div class="j2-av ${r.votos.Vale==="Vale"||r.votos.Achi==="Vale"?"señalada":""}">${cara("Vale",ok?"feliz":"feliz")}<b>Vale</b></div><div class="j2-av ${r.votos.Vale==="Achi"||r.votos.Achi==="Achi"?"señalada":""}">${cara("Achi","feliz")}<b>Achi</b></div></div>
    <div class="j2-manos"><div class="j2-mano izq">${r.votos.Vale==="Vale"?"👈":"👉"}<small>Vale</small></div><div class="j2-mano der">${r.votos.Achi==="Achi"?"👉":"👈"}<small>Achi</small></div></div>
    <h3>${ok?`💞 ¡Pensáis igual! Las dos decís ${esc(r.votos.Vale)}`:"🙈 ¡No coincidís!"}</h3>${ok?`<div class="muted">+3🪙 para cada una</div>`:`<div class="muted">A debatirlo en el sofá 😂</div>`}
    <button style="width:100%;margin-top:12px" onclick="cerrar();SENotra()">Siguiente pregunta</button></div>`);
  if(ok) setTimeout(()=>{ try{confeti()}catch(e){} }, 900);
}
/* Si la otra cerró la ronda mientras mirabas, revélala una vez */
let vistoSen = localStorage.getItem("vachi-sen-visto") || "";
function revisarSen(){ try{ const ult = vSen().find(x=>x.cerrada); if(ult && ult.id!==vistoSen && vista==="senala"){ vistoSen = ult.id; localStorage.setItem("vachi-sen-visto", ult.id); if(!document.querySelector("#dlg[open]")) revelarSen(ult); } }catch(e){} }

/* ======================= 2. DIBUJA Y ADIVINA ======================= */
const PALABRAS = ["playa","gato","pizza","empanada","camello","avión","montaña","barco","corazón","helado","sol","luna","árbol","casa","bicicleta","guitarra","flor","pez","tortuga",
 "volcán","cohete","paraguas","tarta","café","libro","gafas","zapato","perro","mariposa","nube","arcoíris","pingüino","dinosaurio","castillo","tren","coche","mochila","cámara",
 "sandía","plátano","fresa","palta","huevo frito","hamburguesa","sushi","falafel","copihue","cóndor","remo","kayak","pádel","hockey","faro","tulipán","cactus","fantasma",
 "unicornio","sirena","astronauta","ballena","pulpo","caracol","abeja","reloj","llave","regalo","globo","vela","estrella","rayo","nieve","muñeco de nieve","palmera","cama",
 "bañera","tienda de campaña","mapa","brújula","ancla","corona","beso","anillo","nevera","olla","sartén","taza","tenedor","manzana","uvas","limón","zanahoria","tomate"];
const COLORES = ["#1e1528","#f0508c","#7c5cff","#22b07d","#ff9f43","#4fa3ff","#e5484d","#ffd36b"];
const vDib = () => (S.dibujos = S.dibujos || []);
/* Trazos compactos: cada punto son 4 caracteres hex (x,y en 0..255) para que quepan en la nube */
const hex2 = v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0");
const cod = pts => pts.map(([x,y])=>hex2(x)+hex2(y)).join("");
const dec = s => { const o=[]; for(let i=0;i+3<s.length;i+=4) o.push([parseInt(s.slice(i,i+2),16), parseInt(s.slice(i+2,i+4),16)]); return o; };
function pintarTrazos(cv, trazos, hasta){ const x = cv.getContext("2d"), k = cv.width/256; x.fillStyle="#fffdf8"; x.fillRect(0,0,cv.width,cv.height); x.lineCap="round"; x.lineJoin="round";
  let n = 0; for(const t of trazos){ const p = dec(t.p); x.strokeStyle = COLORES[t.c]||"#1e1528"; x.lineWidth = (t.w||4)*k; x.beginPath();
    for(let i=0;i<p.length;i++){ if(hasta!=null && n>=hasta) { x.stroke(); return; } n++; const [px,py]=p[i]; i?x.lineTo(px*k,py*k):x.moveTo(px*k,py*k); if(p.length===1) x.lineTo(px*k+.1,py*k); } x.stroke(); } }
/* Antes el lienzo se llenaba a los 900 puntos y el dibujo se quedaba a medias (Achi, 17 dic).
   Ahora cada trazo se simplifica (Ramer–Douglas–Peucker) y caben 2.400 puntos ya simplificados. */
const MAXP = 2400;
function simplificar(pts, tol){
  const d2 = (p,a,b) => { const dx=b[0]-a[0], dy=b[1]-a[1], l=dx*dx+dy*dy; if(!l) return (p[0]-a[0])**2+(p[1]-a[1])**2; let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l; t=Math.max(0,Math.min(1,t)); return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2; };
  const keep = new Uint8Array(pts.length); keep[0]=keep[pts.length-1]=1; const pila=[[0,pts.length-1]], t2=tol*tol;
  while(pila.length){ const [i,j]=pila.pop(); let m=-1, md=t2; for(let k=i+1;k<j;k++){ const v=d2(pts[k],pts[i],pts[j]); if(v>md){ md=v; m=k; } } if(m>0){ keep[m]=1; pila.push([i,m],[m,j]); } }
  return pts.filter((_,i)=>keep[i]);
}
const totalPts = tr => tr.reduce((a,t)=>a+t.p.length/4,0);
function reproducir(cv, trazos, ms){ const tot = totalPts(trazos), t0 = performance.now(); (function f(){ const n = Math.min(tot, Math.ceil((performance.now()-t0)/ms*tot)); pintarTrazos(cv, trazos, n>=tot?null:n); if(n<tot && cv.isConnected) requestAnimationFrame(f); })(); }
V.dibujo = () => {
  const y = yoA(), ds = vDib(), pend = ds.find(d=>d.estado==="adivinar" && d.de!==y), mio = ds.find(d=>d.estado==="adivinar" && d.de===y), hechos = ds.filter(d=>d.estado!=="adivinar");
  return `<div class="j2-hero j2-dib"><div class="j2-ico">🎨</div><b>Dibuja y adivina</b><small>Dibuja algo, le llega a ${esc(otraA())} y lo ve dibujarse solo. Si lo adivina, puntitos para las dos.</small>
      <button style="margin-top:12px" onclick="DIBnuevo()">✏️ Dibujar algo</button></div>
    ${pend ? `<div class="card j2-adiv"><h2>🔎 ${esc(pend.de)} te ha dibujado algo</h2><canvas class="j2-lienzo" id="dibVer" width="512" height="512" data-id="${pend.id}"></canvas>
      <div class="muted" style="margin:6px 0">${(pend.intentos||[]).length?`Intentos: ${(pend.intentos||[]).map(esc).join(", ")}`:"¿Qué es?"}${(pend.intentos||[]).length>=2?` · Pista: empieza por <b>${esc(pend.palabra[0].toUpperCase())}</b> y tiene ${pend.palabra.length} letras`:""}</div>
      <div class="row" style="gap:8px"><input id="dibRes" placeholder="Escribe tu respuesta" onkeydown="if(event.key==='Enter')DIBadivinar('${pend.id}')"><button onclick="DIBadivinar('${pend.id}')">¡Es esto!</button></div>
      <div class="row" style="gap:8px;margin-top:8px"><button class="ghost" onclick="reproducirDib('${pend.id}')">▶️ Verlo otra vez</button><span class="grow"></span><button class="ghost" onclick="DIBrendirse('${pend.id}')">🏳️ Me rindo</button></div></div>` : ""}
    ${mio ? `<div class="card"><h2>⏳ Esperando a ${esc(otraA())}</h2><div class="j2-mini-fila"><canvas class="j2-mini" width="160" height="160" data-id="${mio.id}"></canvas><div>Dibujaste <b>${esc(mio.palabra)}</b>.<br><small class="muted">${(mio.intentos||[]).length} intentos hasta ahora</small></div></div></div>` : ""}
    ${hechos.length ? `<div class="card"><h2>Vuestra galería</h2><div class="j2-galeria">${hechos.map(d=>`<div class="j2-cuadro"><canvas class="j2-mini" width="160" height="160" data-id="${d.id}"></canvas><b>${esc(d.palabra)}</b><small>${d.estado==="acertado"?"✅ ":"🏳️ "}de ${esc(d.de)}</small></div>`).join("")}</div></div>` : ""}`;
};
function montarDib(){ document.querySelectorAll(".j2-mini:not([data-ok])").forEach(c=>{ c.dataset.ok=1; const d = vDib().find(x=>x.id===c.dataset.id); d && pintarTrazos(c, d.trazos); });
  const v = document.getElementById("dibVer"); if(v && !v.dataset.ok){ v.dataset.ok=1; const d = vDib().find(x=>x.id===v.dataset.id); d && reproducir(v, d.trazos, 2600); } }
window.reproducirDib = id => { const v = document.getElementById("dibVer"), d = vDib().find(x=>x.id===id); v && d && reproducir(v, d.trazos, 2600); };
window.DIBnuevo = () => { const ops = mezcla(PALABRAS).slice(0,3);
  abrir(`<h3>🎨 ¿Qué vas a dibujar?</h3><div class="muted">Elige una (solo la ves tú)</div><div class="j2-ops">${ops.map(p=>`<button class="j2-op" onclick="DIBlienzo('${esc(p)}')">${esc(p)}</button>`).join("")}</div>
    <button class="ghost" style="width:100%" onclick="cerrar();DIBnuevo()">🔄 Otras tres</button>`); };
let trazos = [], deshacer = [];
window.DIBlienzo = palabra => {
  trazos = []; let col = 0, gros = 5;
  abrir(`<div class="j2-pintar"><div class="row"><b class="grow">Dibuja: <span class="j2-palabra">${esc(palabra)}</span></b><small class="muted" id="dibCnt"></small></div>
    <canvas class="j2-lienzo" id="dibCv" width="512" height="512"></canvas>
    <div class="j2-paleta">${COLORES.map((c,i)=>`<button class="j2-color${i?"":" on"}" style="--c:${c}" data-i="${i}"></button>`).join("")}</div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="chip j2-g" data-g="3">fino</button><button class="chip j2-g on" data-g="5">medio</button><button class="chip j2-g" data-g="10">gordo</button><span class="grow"></span><button class="ghost" id="dibUndo">↩️</button><button class="ghost" id="dibBorra">🗑️</button></div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="ghost" onclick="cerrar()">Cancelar</button><button class="grow" id="dibEnviar">Enviar a ${esc(otraA())} 💌</button></div></div>`, d=>{
    const cv = d.querySelector("#dibCv"), cnt = d.querySelector("#dibCnt"); let act = null;
    const repinta = () => { pintarTrazos(cv, trazos.map(t=>({...t, p:cod(t.pts)}))); const n = trazos.reduce((a,t)=>a+t.pts.length,0); cnt.textContent = n>MAXP*.75 ? `${Math.round(n/MAXP*100)}%` : ""; };
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*256, (e.clientY-r.top)/r.height*256]; };
    cv.addEventListener("pointerdown", e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); act = {c:col, w:gros, pts:[pt(e)]}; trazos.push(act); repinta(); });
    cv.addEventListener("pointermove", e=>{ if(!act) return; const p = pt(e), u = act.pts[act.pts.length-1]; if(Math.hypot(p[0]-u[0],p[1]-u[1])<2.5) return;
      if(trazos.reduce((a,t)=>a+t.pts.length,0) > MAXP){ toast("¡El lienzo está lleno! 🎨"); act=null; return; } act.pts.push(p); repinta(); });
    // al soltar, el trazo se simplifica (misma forma, muchos menos puntos): así cabe un dibujo mucho más largo
    const fin = () => { if(act && act.pts.length>2) act.pts = simplificar(act.pts, 0.9); act = null; repinta(); }; cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", fin);
    d.querySelectorAll(".j2-color").forEach(b=>b.onclick=()=>{ d.querySelectorAll(".j2-color").forEach(x=>x.classList.remove("on")); b.classList.add("on"); col = +b.dataset.i; });
    d.querySelectorAll(".j2-g").forEach(b=>b.onclick=()=>{ d.querySelectorAll(".j2-g").forEach(x=>x.classList.remove("on")); b.classList.add("on"); gros = +b.dataset.g; });
    d.querySelector("#dibUndo").onclick = () => { trazos.pop(); repinta(); };
    d.querySelector("#dibBorra").onclick = () => { trazos = []; repinta(); };
    d.querySelector("#dibEnviar").onclick = () => { if(!trazos.length){ toast("Dibuja algo primero 🙂"); return; }
      const y = yoA(); vDib().unshift({ id:uid(), de:y, palabra, trazos: trazos.map(t=>({c:t.c, w:t.w, p:cod(t.pts)})), estado:"adivinar", intentos:[], fecha:hoy() });
      S.dibujos = vDib().slice(0,6); cerrar(); guardar(); sonar("envio"); toast(`💌 ¡Enviado! ${otraA()} ya puede adivinarlo`); av(otraA(), "🎨 Te han dibujado algo", `${y} te ha mandado un dibujo. ¿Qué será?`, "dibujo"); };
    repinta(); });
};
window.DIBadivinar = id => { const d = vDib().find(x=>x.id===id), i = $("#dibRes"); if(!d || !i || !i.value.trim()) return; const r = norm(i.value), p = norm(d.palabra);
  if(r===p || r===p+"s" || r+"s"===p || (p.length>4 && (r.includes(p) || p.includes(r) && r.length>=p.length-1))){
    d.estado = "acertado"; d.acerto = yoA(); darPuntos(yoA(),8,"Adivinó un dibujo","juego"); darPuntos(d.de,5,"Su dibujo fue adivinado","juego"); guardar(); sonar("exito");
    setTimeout(()=>{ try{confeti()}catch(e){} },50); abrir(`<div style="text-align:center"><div style="font-size:3rem">🎉</div><h3>¡Era ${esc(d.palabra)}!</h3><div class="muted">+8🪙 para ti y +5🪙 para ${esc(d.de)}</div><button style="width:100%;margin-top:12px" onclick="cerrar();DIBnuevo()">Ahora dibujo yo ✏️</button><button class="ghost" style="width:100%" onclick="cerrar()">Cerrar</button></div>`);
    av(d.de, "🎉 ¡Lo ha adivinado!", `${yoA()} adivinó tu dibujo: ${d.palabra}`, "dibujo");
  } else { d.intentos = [...(d.intentos||[]), i.value.trim()].slice(-6); guardar(); sonar("error"); toast("Nop 🙈 ¡Prueba otra vez!"); const c = document.querySelector(".j2-adiv"); c && c.classList.add("j2-tiembla"); }
};
window.DIBrendirse = id => { const d = vDib().find(x=>x.id===id); if(!d) return; d.estado = "rendida"; guardar(); abrir(`<div style="text-align:center"><div style="font-size:3rem">🙈</div><h3>Era… ¡${esc(d.palabra)}!</h3><button style="width:100%;margin-top:12px" onclick="cerrar()">Vale, vale 😂</button></div>`); };

/* ======================= 3. COCINA A CIEGAS ======================= */
const BASICOS = ["Huevos","Arroz","Pasta","Tomate","Cebolla","Ajo","Patata","Queso","Pan","Garbanzos","Limón","Pimiento","Zanahoria","Atún","Yogur","Lentejas","Calabacín","Espinacas","Pollo","Aguacate"];
const vCoc = () => (S.cocinaRetos = S.cocinaRetos || []);
const ingredientesDisponibles = () => { const n = (S.nevera||[]).map(i=>i.nombre).filter(Boolean); const u = [...new Set(n.map(x=>x.trim()))]; return u.length>=6 ? u : [...new Set([...u, ...BASICOS])]; };
const emo = n => { try{ return emojiDe(n) || "🥄"; }catch(e){ return "🥄"; } };
const MIN_COC = 45;
V.cocinaciegas = () => {
  const y = yoA(), r = vCoc().find(x=>x.estado!=="valorado"), hist = vCoc().filter(x=>x.estado==="valorado");
  if(!r) return `<div class="j2-hero j2-coc"><div class="j2-ico">👩‍🍳</div><b>Cocina a ciegas</b><small>La app elige 3 ingredientes de vuestra nevera. Una cocina un plato con ellos en ${MIN_COC} minutos y la otra lo puntúa.</small>
      <div class="j2-tragaperras" id="cocSlot">${[0,1,2].map(i=>`<div class="j2-rodillo"><div class="j2-tira">${mezcla(ingredientesDisponibles()).slice(0,12).map(n=>`<span>${emo(n)}</span>`).join("")}</div></div>`).join("")}</div>
      <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button onclick="COCtirar('${otraA()}')">Retar a ${esc(otraA())} 🎰</button><button class="sec" onclick="COCtirar('${y}')">Me reto yo</button></div></div>
    ${hist.length ? `<div class="card"><h2>Platos inventados</h2>${hist.slice(0,10).map(h=>`<div class="j2-hist"><span>${h.ingredientes.map(emo).join("")}</span><div class="grow"><b>${esc(h.plato||"Plato sorpresa")}</b><small>por ${esc(h.chef)} · ${h.ingredientes.map(esc).join(", ")}</small></div><span class="j2-nota">${"⭐".repeat(h.nota||0)}</span></div>`).join("")}</div>` : ""}`;
  const rest = r.inicio ? Math.max(0, MIN_COC*60 - Math.floor((Date.now()-new Date(r.inicio))/1000)) : MIN_COC*60;
  const chef = r.chef===y, ing = `<div class="j2-ings">${r.ingredientes.map(n=>`<div class="j2-ing"><span>${emo(n)}</span><b>${esc(n)}</b></div>`).join("")}</div>`;
  if(r.estado==="cocinando") return `<div class="j2-hero j2-coc"><b>${chef?"👩‍🍳 ¡Te toca cocinar!":`👩‍🍳 ${esc(r.chef)} está cocinando…`}</b>${ing}
      <div class="j2-reloj" data-inicio="${r.inicio||""}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff33" stroke-width="10"/><circle class="j2-arco" cx="60" cy="60" r="52" fill="none" stroke="#ffd36b" stroke-width="10" stroke-linecap="round" stroke-dasharray="327" stroke-dashoffset="${(327*(1-rest/(MIN_COC*60))).toFixed(1)}" transform="rotate(-90 60 60)"/></svg><b id="cocT">${Math.floor(rest/60)}:${String(rest%60).padStart(2,"0")}</b></div>
      ${chef ? `${!r.cambiado?`<button class="ghost" onclick="COCcambiar()">🔄 Cambiar un ingrediente (1 vez)</button>`:""}<label>¿Cómo se llama tu plato?</label><input id="cocPlato" placeholder="Ej.: Tortilla del amor" value="${esc(r.plato||"")}"><button style="width:100%;margin-top:10px" onclick="COClisto()">🍽️ ¡Plato listo!</button>` : `<div class="muted">Cuando esté listo, te aviso para que lo puntúes.</div>`}
      <button class="ghost" style="margin-top:6px" onclick="COCcancelar()">Cancelar reto</button></div>`;
  return `<div class="j2-hero j2-coc"><b>🍽️ ${esc(r.plato||"Plato sorpresa")}</b><small>por ${esc(r.chef)}</small>${ing}
    ${!chef ? `<div class="muted">¿Qué tal está?</div><div class="j2-estrellas">${[1,2,3,4,5].map(n=>`<button onclick="COCpuntuar(${n})">⭐</button>`).join("")}</div>` : `<div class="muted">⏳ Esperando a que ${esc(otraA())} lo pruebe y lo puntúe…</div>`}</div>`;
};
window.COCtirar = chef => { const ops = mezcla(ingredientesDisponibles()), ing = ops.slice(0,3);
  const slot = document.getElementById("cocSlot"); sonar("ruleta");
  if(slot){ slot.querySelectorAll(".j2-tira").forEach((t,i)=>{ t.innerHTML = [...mezcla(ops).slice(0,10), ing[i]].map(n=>`<span>${emo(n)}</span>`).join(""); t.style.transition = `transform ${1.2+i*.45}s cubic-bezier(.2,.8,.2,1)`; requestAnimationFrame(()=>t.style.transform = `translateY(-${10*64}px)`); }); }
  setTimeout(()=>{ vCoc().unshift({ id:uid(), ingredientes:ing, chef, retadora:yoA(), inicio:new Date().toISOString(), estado:"cocinando", fecha:hoy() }); S.cocinaRetos = vCoc().slice(0,20); guardar(); sonar("exito");
    if(chef!==yoA()) av(chef, "👩‍🍳 ¡Reto de cocina a ciegas!", `Tienes ${MIN_COC} min para cocinar con: ${ing.join(", ")}`, "cocina"); }, slot ? 2400 : 0);
};
window.COCcambiar = () => { const r = vCoc().find(x=>x.estado==="cocinando"); if(!r) return; const libres = ingredientesDisponibles().filter(n=>!r.ingredientes.includes(n)); const i = Math.floor(Math.random()*3); r.ingredientes = r.ingredientes.map((n,k)=>k===i?azar(libres):n); r.cambiado = true; guardar(); };
window.COClisto = () => { const r = vCoc().find(x=>x.estado==="cocinando"); if(!r) return; r.plato = ($("#cocPlato")||{}).value?.trim() || "Plato sorpresa"; r.estado = "probando"; guardar(); sonar("exito"); av(otraA(), "🍽️ ¡A la mesa!", `${yoA()} ha cocinado "${r.plato}". ¡Puntúalo!`, "cocina"); };
window.COCcancelar = () => { S.cocinaRetos = vCoc().filter(x=>x.estado!=="cocinando"); guardar(); };
window.COCpuntuar = n => { const r = vCoc().find(x=>x.estado==="probando"); if(!r) return; r.nota = n; r.estado = "valorado"; darPuntos(r.chef, n*3, `Cocina a ciegas: ${n}⭐`, "juego"); guardar(); sonar("exito");
  if(n>=4) setTimeout(()=>{ try{confeti()}catch(e){} },50); toast(`${"⭐".repeat(n)} · +${n*3}🪙 para ${r.chef}`); av(r.chef, `${"⭐".repeat(n)} ¡Tu plato!`, `${yoA()} le ha dado ${n} estrellas a "${r.plato}"`, "cocina"); };
setInterval(()=>{ const t = document.getElementById("cocT"), w = document.querySelector(".j2-reloj"); if(!t||!w||!w.dataset.inicio) return; const rest = Math.max(0, MIN_COC*60 - Math.floor((Date.now()-new Date(w.dataset.inicio))/1000));
  t.textContent = rest ? `${Math.floor(rest/60)}:${String(rest%60).padStart(2,"0")}` : "¡Tiempo!"; const a = w.querySelector(".j2-arco"); a && a.setAttribute("stroke-dashoffset", (327*(1-rest/(MIN_COC*60))).toFixed(1)); }, 1000);

/* ======================= 4. TRIVIA CHILE 🇨🇱 E ISRAEL 🇮🇱 ======================= */
const TRIVIA = {
 chile: [
  ["¿Cuál es el baile nacional de Chile?","Cueca","Tango","Cumbia","Salsa"],["¿Cuál es la flor nacional de Chile?","Copihue","Rosa","Tulipán","Orquídea"],
  ["¿Qué desierto chileno es de los más áridos del mundo?","Atacama","Sahara","Gobi","Néguev"],["¿En qué isla chilena están los moáis?","Isla de Pascua","Chiloé","Juan Fernández","Isla Mocha"],
  ["¿Qué poeta chileno ganó el Nobel de Literatura en 1971?","Pablo Neruda","Vicente Huidobro","Nicanor Parra","Gonzalo Rojas"],["¿Quién fue la primera persona latinoamericana en ganar el Nobel de Literatura?","Gabriela Mistral","Isabel Allende","Violeta Parra","Pablo Neruda"],
  ["¿Qué significa 'cachai'?","¿Entiendes?","¿Tienes hambre?","¿Vamos?","¿Qué hora es?"],["En Chile, la 'once' es…","La merienda de la tarde","Un juego de cartas","El almuerzo","Un baile"],
  ["¿Qué día se celebran las Fiestas Patrias en Chile?","18 de septiembre","9 de julio","20 de julio","25 de mayo"],["¿Qué animales aparecen en el escudo de Chile?","Cóndor y huemul","Puma y llama","Cóndor y puma","Águila y zorro"],
  ["¿Cuál es la montaña más alta de Chile?","Ojos del Salado","Aconcagua","Osorno","Villarrica"],["¿Cómo se llama la sopaipilla?","Masa frita con zapallo","Un postre de leche","Una sopa de mariscos","Un pan dulce"],
  ["En Chile, un 'completo' es…","Un hot dog con palta, tomate y mayo","Un menú del día","Un bus lleno","Un tipo de empanada"],["¿Qué significa 'pololo' o 'polola'?","Novio o novia","Amigo de la infancia","Vecino","Primo"],
  ["Si algo es 'fome', es…","Aburrido","Delicioso","Carísimo","Muy rápido"],["¿Qué lleva un 'terremoto'?","Vino pipeño y helado de piña","Pisco y limón","Cerveza y tomate","Café y leche"],
  ["¿Qué río pasa por Concepción?","Biobío","Mapocho","Maule","Loa"],["¿Cuántas estrellas tiene la bandera de Chile?","Una","Tres","Cinco","Ninguna"],
  ["Chile mide de norte a sur…","Más de 4.000 km","Unos 1.000 km","Unos 2.000 km","Unos 500 km"],["¿Qué ciudad chilena es famosa por sus ascensores y cerros de colores?","Valparaíso","Temuco","Iquique","Arica"],
  ["¿Cuál es el ingrediente principal del pastel de choclo?","Maíz","Papa","Zapallo","Arroz"],["'Al tiro' significa…","Ahora mismo","Mañana","Con cuidado","A la fuerza"],
  ["¿Cuál es el pueblo originario más numeroso de Chile?","Mapuche","Aimara","Rapanui","Diaguita"],["¿Qué cepa de uva es emblema del vino chileno?","Carménère","Tempranillo","Malbec","Albariño"],
  ["¿Quién es Condorito?","Un personaje de cómic","Un futbolista","Un cantante","Un presidente"],["La empanada de pino lleva…","Carne picada, cebolla, huevo y aceituna","Pino de verdad","Queso y espinaca","Mariscos"],
  ["¿Cuál es la capital de Chile?","Santiago","Valparaíso","Concepción","Valdivia"],["¿Qué cordillera recorre todo Chile?","Los Andes","Los Alpes","Los Pirineos","Sierra Madre"],
  ["¿Cuál es la moneda de Chile?","Peso chileno","Sol","Bolívar","Real"],["¿En qué región está Torres del Paine?","Magallanes","Atacama","Biobío","Valparaíso"]],
 israel: [
  ["¿Qué mar es el punto más bajo de la superficie terrestre?","Mar Muerto","Mar Rojo","Mar Caspio","Mar Negro"],["¿En qué dirección se escribe el hebreo?","De derecha a izquierda","De izquierda a derecha","De arriba abajo","En espiral"],
  ["¿Qué significa 'shalom'?","Paz (y se usa para saludar)","Gracias","Comida","Familia"],["¿Cuál es la moneda de Israel?","Séquel (shekel)","Dírham","Libra","Lira"],
  ["¿Cómo se llama el día de descanso semanal judío?","Shabat","Purim","Sucot","Jánuca"],["¿Qué son los falafel?","Bolitas fritas de garbanzo","Rollitos de carne","Pan de sésamo","Dulces de miel"],
  ["¿Cómo se llama el pan trenzado del viernes?","Jalá","Pita","Bagel","Laffa"],["¿Qué desierto ocupa el sur de Israel?","Néguev","Atacama","Sinaí","Gobi"],
  ["¿Qué fortaleza está en lo alto de una meseta junto al Mar Muerto?","Masada","Petra","Cesarea","Acre"],["¿Qué ciudad es conocida como 'la Ciudad Blanca' por sus edificios Bauhaus?","Tel Aviv","Haifa","Eilat","Nazaret"],
  ["¿Qué es un kibutz?","Una comunidad colectiva","Un postre","Un instrumento","Un barco"],["¿Cuántas noches dura Jánuca?","8","3","12","1"],
  ["¿Qué es la shakshuka?","Huevos en salsa de tomate y pimiento","Una sopa fría","Un pastel de miel","Una ensalada de pepino"],["¿Qué significa 'yalla'?","¡Vamos!","¡Cuidado!","¡Salud!","¡Silencio!"],
  ["¿Qué ciudad portuaria tiene los famosos jardines bahaíes?","Haifa","Jafa","Ashdod","Eilat"],["¿Qué ciudad está en el extremo sur, junto al Mar Rojo?","Eilat","Beerseba","Tiberíades","Acre"],
  ["¿Qué es Rosh Hashaná?","El Año Nuevo judío","Una fiesta de la cosecha","El día de la independencia","Una boda"],["¿De qué colores es la bandera de Israel?","Azul y blanco","Rojo y blanco","Verde y blanco","Azul y amarillo"],
  ["¿Qué son las sufganiyot de Jánuca?","Buñuelos rellenos de mermelada","Velas","Panes planos","Galletas de sésamo"],["¿Qué significa 'todá'?","Gracias","Hola","Adiós","Perdón"],
  ["¿Cuál es el ingrediente principal del hummus?","Garbanzos","Lentejas","Berenjena","Yogur"],["¿Qué mar baña la costa oeste de Israel?","Mediterráneo","Mar Rojo","Mar Muerto","Mar Negro"],
  ["¿Qué significa 'boker tov'?","Buenos días","Buenas noches","Feliz cumpleaños","Buen provecho"],["¿Qué es el Bamba?","Un snack de cacahuete","Un baile","Una bebida","Un juego"],
  ["¿Cómo se llama el gran lago de agua dulce del norte?","Mar de Galilea","Lago Hula","Mar Muerto","Lago Ramon"],["¿Qué antiguo puerto está pegado a Tel Aviv?","Jafa","Cesarea","Haifa","Acre"],
  ["¿En qué ciudad está el Muro de los Lamentos?","Jerusalén","Tel Aviv","Haifa","Nazaret"],["Una persona nacida en Israel es llamada coloquialmente…","Sabra","Kibutznik","Javer","Mensch"],
  ["¿Qué se come en Jánuca frito en aceite?","Latkes y sufganiyot","Falafel y pita","Sushi","Empanadas"],["¿Qué gran cráter de erosión hay en el Néguev?","Majtesh Ramón","Cráter de Ngorongoro","Valle de la Luna","Gran Cañón"]]
};
const PAIS = { chile:["🇨🇱","Chile","#d52b1e"], israel:["🇮🇱","Israel","#0038b8"] };
const preguntasDe = p => [...TRIVIA[p].map(x=>({p:x[0], ok:x[1], ops:x.slice(1)})), ...(S.triviaPropias||[]).filter(x=>x.pais===p).map(x=>({p:x.p, ok:x.ops[0], ops:x.ops, de:x.de}))];
let partida = null;
V.trivia = () => {
  if(partida) return triviaJuego();
  const t = S.trivia||[], mejor = (q,p) => Math.max(0,...t.filter(x=>x.quien===q&&x.pais===p).map(x=>x.aciertos));
  return `<div class="j2-hero j2-triv"><div class="j2-banderas"><span>🇨🇱</span><span>🇮🇱</span></div><b>Trivia de Chile e Israel</b><small>10 preguntas, 15 segundos cada una. ¡A ver quién sabe más del país de la otra!</small>
    <div class="j2-paises">${["chile","israel"].map(p=>`<button class="j2-pais" style="--c:${PAIS[p][2]}" onclick="TRIVempezar('${p}')"><span>${PAIS[p][0]}</span><b>${PAIS[p][1]}</b><small>${preguntasDe(p).length} preguntas</small></button>`).join("")}</div></div>
    <div class="card"><h2>Récords</h2><div class="j2-marcador">${PERSONAS.map(q=>`<div><b>${mejor(q,"chile")}/10 🇨🇱 · ${mejor(q,"israel")}/10 🇮🇱</b><small>${q}</small></div>`).join("")}</div>
      ${t.slice(0,6).map(x=>`<div class="j2-hist"><span>${PAIS[x.pais][0]}</span><div class="grow"><b>${esc(x.quien)}: ${x.aciertos}/10</b><small>${fechaCorta(x.fecha)}</small></div></div>`).join("")}</div>
    <div class="card"><h2>Vuestras preguntas</h2><div class="muted">Pon a prueba a la otra con preguntas sobre tu país, tu familia o vuestra historia.</div>
      ${(S.triviaPropias||[]).map(x=>`<div class="j2-hist"><span>${PAIS[x.pais][0]}</span><div class="grow"><b>${esc(x.p)}</b><small>de ${esc(x.de)}${x.de===yoA()?` · ✔ ${esc(x.ops[0])}`:""}</small></div>${x.de===yoA()?`<button class="ghost" onclick="borrar('triviaPropias','${x.id}')">🗑️</button>`:""}</div>`).join("")}
      <button class="sec" style="width:100%;margin-top:8px" onclick="TRIVnueva()">➕ Añadir una pregunta</button></div>`;
};
function triviaJuego(){ const p = partida, q = p.qs[p.i];
  if(!q) return `<div class="j2-hero j2-triv"><div class="j2-banderas"><span>${PAIS[p.pais][0]}</span></div><b>${p.ac}/10</b><small>${p.ac>=8?"¡Eres prácticamente "+(p.pais==="chile"?"chilena":"israelí")+"! 🏆":p.ac>=5?"¡Muy bien! 👏":"¡A repasar juntas! 📚"}</small>
    <div class="j2-resumen">${p.qs.map((x,i)=>`<span class="${p.res[i]?"ok":"ko"}">${p.res[i]?"✓":"✗"}</span>`).join("")}</div>
    <button style="margin-top:12px" onclick="TRIVsalir()">Volver</button></div>`;
  return `<div class="j2-hero j2-triv" style="--c:${PAIS[p.pais][2]}"><div class="row"><b class="grow">${PAIS[p.pais][0]} Pregunta ${p.i+1}/10</b><b>${p.ac} ✓</b></div>
    <div class="j2-tiempo"><i style="animation-duration:15s" id="trivBarra"></i></div>
    <div class="j2-frase">${esc(q.p)}</div>${q.de?`<small class="muted">Pregunta de ${esc(q.de)}</small>`:""}
    <div class="j2-resps">${q.mix.map((o,i)=>`<button class="j2-resp" data-i="${i}" onclick="TRIVresp(${i})">${esc(o)}</button>`).join("")}</div>
    <button class="ghost" onclick="TRIVsalir()">Salir</button></div>`; }
let tTriv = null;
const arrancaReloj = () => { clearTimeout(tTriv); tTriv = setTimeout(()=>{ if(partida && partida.qs[partida.i] && !partida.bloq) TRIVresp(-1); }, 15000); };
window.TRIVempezar = pais => { const qs = mezcla(preguntasDe(pais)).slice(0,10).map(q=>({...q, mix:mezcla(q.ops)})); partida = { pais, qs, i:0, ac:0, res:[] }; pintar(); arrancaReloj(); };
window.TRIVresp = i => { const p = partida; if(!p || p.bloq) return; p.bloq = true; clearTimeout(tTriv); const q = p.qs[p.i], bien = i>=0 && q.mix[i]===q.ok;
  p.res.push(bien); if(bien) p.ac++; sonar(bien?"exito":"error");
  document.querySelectorAll(".j2-resp").forEach(b=>{ const o = q.mix[+b.dataset.i]; if(o===q.ok) b.classList.add("ok"); else if(+b.dataset.i===i) b.classList.add("ko"); b.disabled = true; });
  const barra = document.getElementById("trivBarra"); barra && (barra.style.animationPlayState = "paused");
  setTimeout(()=>{ p.i++; p.bloq = false; if(p.i>=p.qs.length){ (S.trivia = S.trivia||[]).unshift({ id:uid(), quien:yoA(), pais:p.pais, aciertos:p.ac, fecha:hoy() }); S.trivia = S.trivia.slice(0,30);
      if(p.ac) darPuntos(yoA(), p.ac, `Trivia de ${PAIS[p.pais][1]}: ${p.ac}/10`, "juego"); guardar(); if(p.ac>=8) setTimeout(()=>{ try{confeti()}catch(e){} },200);
      av(otraA(), `${PAIS[p.pais][0]} Trivia`, `${yoA()} ha sacado ${p.ac}/10 en la trivia de ${PAIS[p.pais][1]}`, "trivia"); pintar(); }
    else { pintar(); arrancaReloj(); } }, 1300); };
window.TRIVsalir = () => { partida = null; clearTimeout(tTriv); pintar(); };
window.TRIVnueva = () => abrir(`<h3>➕ Nueva pregunta</h3><label>País</label><div class="row" style="gap:6px">${["chile","israel"].map((p,i)=>`<button type="button" class="chip tv-p${i?"":" on"}" data-p="${p}" onclick="document.querySelectorAll('.tv-p').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${PAIS[p][0]} ${PAIS[p][1]}</button>`).join("")}</div>
  <label>Pregunta</label><input id="tvP" placeholder="¿Cómo se llama mi abuela?"><label>Respuesta correcta</label><input id="tvO0" placeholder="La buena ✔"><label>Respuestas falsas</label><input id="tvO1" placeholder="Falsa 1"><input id="tvO2" placeholder="Falsa 2" style="margin-top:6px"><input id="tvO3" placeholder="Falsa 3" style="margin-top:6px">
  <div class="row" style="gap:8px;margin-top:12px"><button class="ghost" onclick="cerrar()">Cancelar</button><span class="grow"></span><button onclick="TRIVguardar()">Guardar</button></div>`);
window.TRIVguardar = () => { const p = $("#tvP").value.trim(), ops = [0,1,2,3].map(i=>$("#tvO"+i).value.trim()); if(!p || ops.some(o=>!o)){ toast("Rellena la pregunta y las 4 respuestas 🙂"); return; }
  (S.triviaPropias = S.triviaPropias||[]).push({ id:uid(), pais:document.querySelector(".tv-p.on").dataset.p, p, ops, de:yoA() }); cerrar(); guardar(); toast("¡Pregunta añadida! 🧠"); };

/* ======================= 5. RULETA DE BESOS Y RETOS ======================= */
const CATS_R = {
 romantica: { nom:"Romántica", emo:"💞", cols:["#ff7a8a","#ff9fb4","#f0508c","#ffc2d1"], r:[
  "Un beso en la frente y dile 'te quiero' muy bajito","Abrazo de 20 segundos sin soltar","Dile 3 cosas que te enamoran de ella","Mírala a los ojos 30 segundos sin reír","Bailad lento una canción en el salón","Cuéntale el momento exacto en que supiste que la querías",
  "Escríbele una notita de amor en Vachi","Besito en cada dedo de la mano","Recordad juntas vuestra primera cita, con detalles","Dile cómo te imaginas vuestra casa dentro de 10 años","Elegid 'vuestra canción' de esta semana","Prepárale un té o un café con corazón",
  "Beso de esquimal y luego uno de verdad","Dile una cosa que admiras de cómo es","Leedle en voz alta algo bonito (un poema, una nota, un mensaje viejo)","Haced una foto juntas ahora mismo para el álbum","Cena con vela, aunque sea un martes","Planea una sorpresa pequeña para mañana",
  "Agarradas de la mano 5 minutos sin móvil","Dile 'gracias por…' y termina la frase de corazón","Escribid juntas una promesa para este año","Beso lento de 10 segundos contados","Susúrrale lo que más te gusta de despertarte a su lado","Mirad las estrellas (o la ventana) abrazadas 3 minutos"] },
 graciosa: { nom:"Graciosa", emo:"😂", cols:["#ffd36b","#ffb84a","#ffe58a","#ff9f43"], r:[
  "Imita a la otra cuando tiene hambre","Habla con acento chileno 2 minutos","Habla con acento israelí 2 minutos","Baila cueca con una servilleta","Haz de mascota de Vachi: pon su cara exacta","Cuenta el chiste más malo que sepas",
  "Declárate como en una telenovela","Canta el estribillo de una canción con la boca llena de aire","Haz 10 sentadillas diciendo piropos","Recrea vuestra primera foto juntas","Inventa un apodo nuevo para la otra","Haz un desfile de modelo hasta la cocina",
  "Narra lo que hace la otra como un documental de animales","Habla 1 minuto solo con preguntas","Imita a la otra cuando se despierta","Haz un anuncio de teletienda vendiendo la nevera","Canta 'cumpleaños feliz' como ópera","Di el abecedario eructando… o intentándolo",
  "Pon la cara más fea que puedas y foto","Cuenta tu día como si fuera una película de acción","Baila la canción que ella elija durante 30 segundos","Haz de traductora: lo que dice ella, tú en 'cuico'","Dibuja a la otra con los ojos cerrados","Inventa un baile para cuando sacáis la basura"] },
 tierna: { nom:"Cuidados", emo:"🤗", cols:["#5ad1a0","#8fe3c0","#3fb58a","#c4f2dd"], r:[
  "Masaje de manos de 2 minutos","Masaje de cabeza mientras ve algo","Tápala con una manta y tráele algo rico","Peina o acaricia su pelo 3 minutos","Pregúntale '¿qué necesitas hoy?' y hazlo","Haz tú la tarea que menos le gusta hoy",
  "Prepárale la ropa de mañana","Cucharita 5 minutos sin hablar","Pon su serie favorita y no te quejes","Masaje de pies con crema","Llénale la botella de agua y dásela con un beso","Dile algo bonito de su cuerpo que nunca le dices",
  "Hazle la cena hoy","Siesta abrazadas de 15 minutos","Ponle crema en la espalda","Dale el mejor sitio del sofá toda la noche","Escúchala 5 minutos sin interrumpir","Déjale una nota en el espejo para mañana"] },
 atrevida: { nom:"Atrevida", emo:"🔥", cols:["#ff5a5a","#ff7a3d","#e2483d","#ff9f80"], r:[
  "Beso de película","Un beso donde ella elija","Masaje de espalda de 5 minutos","Dale un beso en el cuello","Bailad muy pegadas una canción lenta","Dile qué es lo que más te gusta de su cuerpo",
  "Una ducha juntas","Beso sorpresa en cualquier momento de hoy","Susúrrale lo que le harías esta noche","Mírala y quítale una prenda (la que tú elijas)","Besos por la espalda de arriba abajo","Ella elige el próximo beso y dónde",
  "Siéntate en sus piernas 2 minutos","Muérdele el labio con cariño","Beso con los ojos vendados","Desnúdale solo con la mirada… y luego díselo","Mensaje picante para que lo lea esta tarde","Hoy dormís sin pijama"] },
 picante: { nom:"Muy picante", emo:"🌶️", cols:["#b0174a","#d6245f","#8a0f3a","#f0508c"], r:[
  "Masaje con aceite donde ella diga, 10 minutos","Quítale dos prendas sin usar las manos","Ella manda durante 10 minutos: tú obedeces","Ojos vendados y adivina dónde es el beso","Hielo y besos: tú decides el recorrido","Striptease de una canción (¡con ganas!)",
  "Cuéntale tu fantasía más secreta","Elige una postura nueva para esta noche","Prohibido tocar con las manos durante 5 minutos","Juego del 'más abajo': besos guiados por ella","Ducha larga, sin prisa y con jabón","Déjale una marca donde nadie la vea",
  "Hazle lo que más le gusta… sin que te lo pida","Juego de roles: inventad dos personajes","Ella elige el ritmo, tú no puedes acelerar","Plan de esta noche: tú lo organizas todo"] },
 citas: { nom:"Plan de cita", emo:"🍷", cols:["#7c5cff","#a996ff","#5f43d6","#c9bcff"], r:[
  "Picnic en el salón con mantel en el suelo","Cocinad juntas una receta que nunca hayáis hecho","Noche de spa: mascarillas y velas","Paseo sin rumbo de 30 minutos cogidas de la mano","Cine en casa con palomitas y manta","Cena con temática chilena (empanadas o completos)",
  "Cena con temática israelí (shakshuka o falafel)","Desayuno especial el domingo en la cama","Buscad un mirador para ver el atardecer","Noche de juegos de mesa con apuesta de besos","Karaoke en casa con 5 canciones cada una","Clase de baile por YouTube juntas",
  "Recorrido de 3 bares/cafeterías nuevas","Noche de fotos: sesión de fotos la una a la otra","Planead juntas el próximo viaje en el mapa de Vachi","Haced una carta para la cápsula del tiempo"] },
 confesion: { nom:"Confesión", emo:"🗝️", cols:["#4fa3ff","#7fc8ff","#2f86c9","#b3dcff"], r:[
  "¿Qué fue lo primero que pensaste de mí?","¿Cuál es tu recuerdo favorito conmigo?","¿Qué cosa mía te hace reír aunque no quieras?","¿Qué te gustaría que hiciéramos más?","¿Cuándo te sientes más querida por mí?","¿Qué sueño no le has contado a nadie?",
  "¿Qué es lo más loco que harías por mí?","¿Qué canción te recuerda a nosotras?","¿Qué te da miedo del futuro y cómo te ayudo?","¿Qué manía mía secretamente te encanta?","¿Qué beso nuestro no olvidas?","¿Qué te gustaría aprender juntas?",
  "¿Qué te atrajo de mí físicamente al principio?","¿Cuál es tu mayor orgullo de nuestra relación?","¿Qué deberíamos celebrar más?","¿Qué te gustaría que te dijera más a menudo?"] },
 retos: { nom:"Mini reto", emo:"🎯", cols:["#ff9f43","#ffd36b","#5ad1a0","#4fa3ff"], r:[
  "Piedra, papel o tijera: quien pierda friega hoy","Quien aguante más sin reír mirándose elige la peli","Pulso chino: la ganadora pide un masaje","Adivina 3 canciones tarareadas: premio un beso por acierto","Plancha 30 segundos juntas","Equilibrio a la pata coja: quien caiga, hace el té",
  "Trivial rápido de Chile e Israel: 3 preguntas cada una","Haced la cama en menos de 1 minuto","Dibuja la casa ideal en 60 segundos y compara","Quien encuentre antes algo rojo en casa gana un beso","Recita de memoria su número de teléfono","Di 10 cosas que le gustan a ella en 20 segundos"] }
};
const ORDEN_R = ["romantica","graciosa","tierna","atrevida","picante","citas","confesion","retos","mezcla"];
let modoR = "romantica", giro = 0, girando = false, ruedaR = null;
const listaR = m => { const prop = (S.retosPropios||[]).filter(x=>m==="mezcla"||x.cat===m).map(x=>({ t:x.txt, cat:x.cat, propio:1 }));
  const base = m==="mezcla" ? Object.entries(CATS_R).flatMap(([k,c])=>c.r.map(t=>({ t, cat:k }))) : CATS_R[m].r.map(t=>({ t, cat:m }));
  return base.concat(prop); };
const sectores = () => { if(!ruedaR || ruedaR.m!==modoR){ const l = mezcla(listaR(modoR)); let s = l.slice(0,8);
    if(modoR==="mezcla"){ const vistos = new Set(), out = []; for(const x of l){ if(!vistos.has(x.cat)){ vistos.add(x.cat); out.push(x); } if(out.length===8) break; } s = out; }
    ruedaR = { m:modoR, s }; } return ruedaR.s; };
const catR = k => CATS_R[k] || { nom:"Mezcla", emo:"🎲", cols:["#ff7a8a","#ffd36b","#7c5cff","#5ad1a0"] };
V.ruletab = () => { const s = sectores(), N = s.length, a = 360/N, cm = catR(modoR);
  return `<div class="j2-hero j2-rul" style="--rc:${cm.cols[0]}"><b>Ruleta de besos y retos</b>
    <div class="rr-cats">${ORDEN_R.map(k=>{ const c = catR(k); return `<button class="rr-cat${modoR===k?" on":""}" style="--c:${c.cols[0]}" onclick="RULmodo('${k}')"><i>${c.emo}</i><span>${c.nom}</span><small>${listaR(k).length}</small></button>`; }).join("")}</div>
    <div class="j2-rueda-w"><div class="j2-flecha">▼</div><svg class="j2-rueda" id="rulSvg" viewBox="-110 -110 220 220" style="transform:rotate(${giro}deg)">${s.map((x,i)=>{ const a0=(i*a-90)*Math.PI/180, a1=((i+1)*a-90)*Math.PI/180, c = catR(x.cat);
      return `<path d="M0 0 L${(100*Math.cos(a0)).toFixed(2)} ${(100*Math.sin(a0)).toFixed(2)} A100 100 0 0 1 ${(100*Math.cos(a1)).toFixed(2)} ${(100*Math.sin(a1)).toFixed(2)}Z" fill="${modoR==="mezcla"?c.cols[0]:c.cols[i%4]}" stroke="#fff" stroke-width="2"/><text transform="rotate(${i*a+a/2-90}) translate(64 6)" text-anchor="middle" font-size="19">${c.emo}</text>`; }).join("")}
      <circle r="100" fill="none" stroke="#fff" stroke-width="5"/>${Array.from({length:N},(_,i)=>{ const an=(i*a-90)*Math.PI/180; return `<circle cx="${(100*Math.cos(an)).toFixed(1)}" cy="${(100*Math.sin(an)).toFixed(1)}" r="3.2" fill="#ffd36b"/>`; }).join("")}
      <circle r="18" fill="#fff" stroke="#1e1528" stroke-width="3"/><text y="7" text-anchor="middle" font-size="18">${cm.emo}</text></svg></div>
    <p class="rr-sub">${modoR==="mezcla"?"Un poco de todo: cada color es una categoría":`${cm.emo} ${cm.nom}: ${listaR(modoR).length} opciones, salen 8 distintas cada vez`}</p>
    <div class="row" style="gap:8px;justify-content:center"><button onclick="RULgirar()">🎡 ¡Girar!</button><button class="ghost" onclick="RULotras()">🔀 Otras 8</button><button class="ghost" onclick="RULnuevo()">＋ El vuestro</button></div></div>`; };
window.RULmodo = m => { if(girando) return; modoR = m; ruedaR = null; pintar(); };
window.RULotras = () => { if(girando) return; ruedaR = null; pintar(); };
window.RULnuevo = () => abrir(`<h2>Añadir a la ruleta</h2><p class="muted">Lo veréis las dos. Elige en qué categoría va.</p>
  <div class="rr-cats" id="rrNC">${ORDEN_R.filter(k=>k!=="mezcla").map((k,i)=>{ const c = catR(k); return `<button class="rr-cat${i===0?" on":""}" data-k="${k}" style="--c:${c.cols[0]}" onclick="this.parentNode.querySelectorAll('.rr-cat').forEach(b=>b.classList.toggle('on',b===this))"><i>${c.emo}</i><span>${c.nom}</span></button>`; }).join("")}</div>
  <textarea id="rrTxt" rows="2" maxlength="120" placeholder="Ej.: Beso con sabor a chocolate 🍫" style="width:100%;margin-top:10px"></textarea>
  <div class="row" style="gap:8px;margin-top:10px"><button class="ghost grow" onclick="cerrar()">Cancelar</button><button class="grow" onclick="RULguardar()">Añadir</button></div>`);
window.RULguardar = () => { const t = (document.getElementById("rrTxt").value||"").trim(); if(!t) return; const k = document.querySelector("#rrNC .on").dataset.k;
  (S.retosPropios = S.retosPropios||[]).push({ id:uid(), cat:k, txt:t, de:yo }); cerrar(); guardar(); ruedaR = null; modoR = k; pintar(); toast(`${catR(k).emo} ¡Añadido a ${catR(k).nom}!`); };
window.RULgirar = () => { if(girando) return; const s = sectores(), N = s.length, k = Math.floor(Math.random()*N), a = 360/N;
  const objetivo = 360 - (k*a + a/2); giro = giro - (giro%360) + 360*5 + objetivo; girando = true; sonar("ruleta");
  const sv = document.getElementById("rulSvg"); if(sv){ sv.style.transition = "transform 4.2s cubic-bezier(.17,.67,.12,1)"; sv.style.transform = `rotate(${giro}deg)`; }
  try{ navigator.vibrate && navigator.vibrate([10,60,10,60,10]); }catch(e){}
  const x = s[k], c = catR(x.cat);
  setTimeout(()=>{ girando = false; sonar("exito"); abrir(`<div class="j2-carta-reto"><div class="j2-carta rr-carta" style="--c:${c.cols[0]};--c2:${c.cols[2]}"><span class="rr-emo">${c.emo}</span><small>${c.nom}${x.propio?" · vuestro":""}</small><b>${esc(x.t)}</b></div>
    <div class="row" style="gap:8px;margin-top:14px"><button class="ghost grow" onclick="cerrar();ruedaR=null;pintar()">Pasar</button><button class="grow" onclick="cerrar();darPuntos(yo,2,'Cumplió un reto de la ruleta','juego');guardar();toast('${c.emo} +2🪙');ruedaR=null;pintar()">¡Hecho! ${c.emo}</button></div></div>`); }, 4300); };
document.head.insertAdjacentHTML("beforeend", `<style>
.rr-cats{display:flex;gap:6px;overflow-x:auto;padding:6px 2px 10px;margin:4px -4px 0;scrollbar-width:none;flex-wrap:wrap;justify-content:center}
.rr-cat{flex:none;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:68px;padding:7px 6px 5px;border-radius:16px;border:2px solid transparent;background:#fff;color:#1E1528;box-shadow:0 2px 8px rgba(30,21,40,.08);font-size:11px}
.rr-cat i{font-style:normal;font-size:22px}.rr-cat span{font-weight:700}.rr-cat small{font-size:10px;opacity:.6}
.rr-cat.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 18%,var(--card));transform:translateY(-2px);box-shadow:0 6px 14px color-mix(in srgb,var(--c) 35%,transparent)}
.rr-sub{font-size:12px;opacity:.7;margin:8px 0}
.rr-carta{background:linear-gradient(160deg,var(--c),var(--c2))!important;color:#fff!important;position:relative}
.rr-carta small{color:#fff!important;opacity:.9}.rr-carta b{color:#fff!important}
.rr-emo{display:block;font-size:44px;animation:pl-late 1.2s ease-in-out infinite}
</style>`);

/* ======================= Conexión con la app ======================= */
document.addEventListener("DOMContentLoaded", ()=>{
  const bj = V.juegos; V.juegos = () => bj().replace('<div class="grid2">', `<div class="j2-nuevos"><h2 class="j2-tit">✨ Nuevos</h2><div class="grid2">
    <button class="tile j2-tile" style="--t:#ffe1ec" onclick="ir('senala')"><span>👉</span><b>¿Quién es más probable?</b><small>Os señaláis a la vez</small></button>
    <button class="tile j2-tile" style="--t:#e8e0ff" onclick="ir('dibujo')"><span>🎨</span><b>Dibuja y adivina</b><small>${(S.dibujos||[]).some(d=>d.estado==="adivinar"&&d.de!==yoA())?"¡Tienes un dibujo esperando!":"Le llega a la otra"}</small></button>
    <button class="tile j2-tile" style="--t:#fff1c9" onclick="ir('cocinaciegas')"><span>👩‍🍳</span><b>Cocina a ciegas</b><small>3 ingredientes sorpresa</small></button>
    <button class="tile j2-tile" style="--t:#dff0ff" onclick="ir('trivia')"><span>🇨🇱🇮🇱</span><b>Trivia de Chile e Israel</b><small>¿Quién sabe más?</small></button>
    <button class="tile j2-tile" style="--t:#ffe3dc" onclick="ir('ruletab')"><span>🎡</span><b>Ruleta de besos y retos</b><small>9 categorías: romántica, graciosa, picante…</small></button>
    <button class="tile j2-tile" style="--t:#f3e6cf" onclick="ir('capsula')"><span>⏳</span><b>Cápsula del tiempo</b><small>Cartas para el futuro</small></button>
  </div></div><h2 class="j2-tit">Clásicos</h2><div class="grid2">`).replace(`<button class="tile" onclick="nuevaRonda('probable')"><span>🤔</span><b>¿Quién es más probable?</b><small>Votan sin ver y comparan</small></button>`, "");
  new MutationObserver(()=>{ if(vista==="dibujo") montarDib(); if(vista==="senala") revisarSen(); }).observe(document.body, {childList:true, subtree:true});
});

const css = document.createElement("style"); css.textContent = `
.j2-tit{font-size:1rem;margin:4px 2px 8px}.j2-nuevos .grid2{margin-bottom:14px}.j2-tile{background:linear-gradient(160deg,var(--t),#fff)!important}
.j2-hero{border-radius:26px;padding:20px 16px;text-align:center;color:#1e1528;margin-bottom:12px;box-shadow:var(--sombra);display:flex;flex-direction:column;align-items:center;gap:6px;position:relative;overflow:hidden}
.j2-hero>b{font-family:Fredoka,system-ui;font-size:1.45rem}.j2-hero>small{color:#5b4f6b;max-width:300px}.j2-ico{font-size:3rem;animation:j2-bota 2s ease-in-out infinite}
@keyframes j2-bota{50%{transform:translateY(-6px) rotate(-4deg)}}
.j2-sen{background:radial-gradient(120% 90% at 50% 0%,#ffe1ec,#fff6fa)}.j2-dib{background:radial-gradient(120% 90% at 50% 0%,#e8e0ff,#fbf9ff)}.j2-coc{background:radial-gradient(120% 90% at 50% 0%,#fff1c9,#fffbf0)}
.j2-triv{background:radial-gradient(120% 90% at 50% 0%,#dff0ff,#fbfdff)}.j2-rul{background:radial-gradient(120% 90% at 50% 0%,#ffe3dc,#fffaf8)}
.j2-dos{display:flex;align-items:flex-end;justify-content:center;gap:8px}.j2-av{display:flex;flex-direction:column;align-items:center;transition:transform .5s}.j2-av b{font-size:.85rem}
.j2-cara{width:84px;height:84px}.j2-dos.grande .j2-cara{width:110px;height:110px}.j2-vs{font-size:1.8rem;animation:j2-bota 1.6s ease-in-out infinite;margin-bottom:24px}
.j2-frase{font-family:Fredoka,system-ui;font-size:1.3rem;font-weight:600;line-height:1.25;margin:10px 4px;max-width:340px}.j2-frase.p{font-size:1.1rem}
.j2-botones{display:flex;gap:10px;width:100%}.j2-dedo{flex:1;display:flex;flex-direction:column;align-items:center;background:#fff;color:#1e1528;border:2px solid #f3d7e3;border-radius:22px;padding:10px 6px;font-weight:800;box-shadow:0 6px 14px #f0508c22}
.j2-dedo:active{transform:scale(.95)}.j2-dedo .j2-cara{width:72px;height:72px}.j2-espera{background:#fff;border-radius:16px;padding:10px 14px;font-size:.92rem}
.j2-marcador{display:flex;gap:8px;text-align:center}.j2-marcador>div{flex:1;background:var(--vacio,#f3eef7);border-radius:14px;padding:10px 4px}.j2-marcador b{display:block;font-family:Fredoka,system-ui;font-size:1.05rem}.j2-marcador small{color:#7a6f88;font-size:.75rem}
.j2-hist{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f1ecf5}.j2-hist>span{font-size:1.3rem}.j2-hist small{color:#7a6f88;display:block}.j2-nota{font-size:.8rem}
.j2-revela{text-align:center}.j2-revela .j2-av{opacity:.45;filter:grayscale(.5)}.j2-revela .j2-av.señalada{opacity:1;filter:none;animation:j2-elegida .9s .6s both}
@keyframes j2-elegida{0%{transform:scale(1)}50%{transform:scale(1.18) rotate(-3deg)}100%{transform:scale(1.08)}}
.j2-manos{display:flex;justify-content:space-between;font-size:2.4rem;margin:-6px 10px 6px}.j2-mano{display:flex;flex-direction:column;align-items:center;animation:j2-mano .7s cubic-bezier(.3,1.6,.5,1) both}.j2-mano.der{animation-delay:.25s}.j2-mano small{font-size:.7rem;color:#7a6f88}
@keyframes j2-mano{from{transform:translateY(40px) scale(.2);opacity:0}}
.j2-lienzo{width:100%;max-width:360px;aspect-ratio:1;border-radius:20px;border:3px solid #1e1528;background:#fffdf8;touch-action:none;display:block;margin:6px auto;box-shadow:0 8px 20px #1e152822}
.j2-paleta{display:flex;gap:6px;justify-content:center;margin-top:6px}.j2-color{width:30px;height:30px;border-radius:50%;background:var(--c);border:3px solid #fff;box-shadow:0 0 0 2px #e6dff0;padding:0}.j2-color.on{box-shadow:0 0 0 3px #1e1528;transform:scale(1.12)}
.j2-palabra{color:#f0508c}.j2-ops{display:flex;flex-direction:column;gap:8px;margin:12px 0}.j2-op{padding:14px;border-radius:16px;font-size:1.1rem;font-weight:800;background:linear-gradient(135deg,#f0508c,#7c5cff);color:#fff}
.j2-mini{width:100%;aspect-ratio:1;border-radius:14px;border:2px solid #1e1528;background:#fffdf8}.j2-mini-fila{display:flex;gap:12px;align-items:center}.j2-mini-fila .j2-mini{width:90px}
.j2-galeria{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.j2-cuadro{display:flex;flex-direction:column;align-items:center;text-align:center;transform:rotate(-1.5deg)}.j2-cuadro:nth-child(2n){transform:rotate(1.5deg)}.j2-cuadro b{font-size:.8rem;margin-top:4px}.j2-cuadro small{font-size:.68rem;color:#7a6f88}
.j2-tiembla{animation:j2-tiembla .4s}@keyframes j2-tiembla{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.j2-tragaperras{display:flex;gap:8px;margin:12px 0;padding:10px;background:#1e1528;border-radius:20px;box-shadow:inset 0 0 0 3px #ffd36b,0 10px 20px #1e152833}
.j2-rodillo{width:64px;height:64px;overflow:hidden;background:#fff;border-radius:12px;box-shadow:inset 0 8px 10px -6px #0005,inset 0 -8px 10px -6px #0005}.j2-tira span{display:block;height:64px;line-height:64px;font-size:2.1rem}
.j2-ings{display:flex;gap:8px;margin:10px 0;justify-content:center}.j2-ing{background:#fff;border-radius:18px;padding:10px 8px;width:96px;box-shadow:0 6px 14px #ff9f4322;display:flex;flex-direction:column;align-items:center;animation:j2-mano .6s both}.j2-ing:nth-child(2){animation-delay:.15s}.j2-ing:nth-child(3){animation-delay:.3s}
.j2-ing span{font-size:2rem}.j2-ing b{font-size:.78rem}
.j2-reloj{position:relative;width:130px;height:130px;margin:6px auto;background:#1e1528;border-radius:50%;padding:6px}.j2-reloj svg{width:100%;height:100%}.j2-reloj b{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-family:Fredoka,system-ui;font-size:1.5rem}
.j2-estrellas{display:flex;gap:4px}.j2-estrellas button{font-size:2rem;background:none;padding:4px}.j2-estrellas button:active{transform:scale(1.4)}
.j2-banderas{font-size:2.6rem;display:flex;gap:10px}.j2-banderas span{animation:j2-bota 2.2s ease-in-out infinite}.j2-banderas span+span{animation-delay:-1.1s}
.j2-paises{display:flex;gap:10px;width:100%;margin-top:8px}.j2-pais{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:#fff;color:#1e1528;border-radius:20px;padding:14px 8px;border:2px solid color-mix(in srgb,var(--c) 30%,var(--card))}.j2-pais span{font-size:2.2rem}.j2-pais small{color:#7a6f88}
.j2-tiempo{width:100%;height:8px;border-radius:4px;background:#e8eef7;overflow:hidden;margin:6px 0}.j2-tiempo i{display:block;height:100%;background:linear-gradient(90deg,#22b07d,#ffd36b,#e5484d);animation:j2-tiempo linear forwards;transform-origin:left}@keyframes j2-tiempo{to{transform:scaleX(0)}}
.j2-resps{display:flex;flex-direction:column;gap:8px;width:100%;margin:8px 0}.j2-resp{background:#fff;color:#1e1528;border:2px solid #e6eaf3;border-radius:16px;padding:13px;font-weight:700;text-align:left}
.j2-resp.ok{background:#22b07d;color:#fff;border-color:#22b07d;animation:j2-elegida .5s}.j2-resp.ko{background:#e5484d;color:#fff;border-color:#e5484d;animation:j2-tiembla .4s}
.j2-resumen{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}.j2-resumen span{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800}.j2-resumen .ok{background:#22b07d}.j2-resumen .ko{background:#e5484d}
.j2-rueda-w{position:relative;width:min(300px,80vw);margin:6px auto}.j2-rueda{width:100%;display:block;filter:drop-shadow(0 10px 18px #1e152833)}.j2-flecha{position:absolute;left:50%;top:-10px;transform:translateX(-50%);font-size:1.8rem;color:#1e1528;z-index:2}
.j2-carta-reto{text-align:center;perspective:800px}.j2-carta{background:linear-gradient(150deg,#ff7a8a,#7c5cff);color:#fff;border-radius:24px;padding:34px 18px;display:flex;flex-direction:column;gap:10px;animation:j2-voltea .8s cubic-bezier(.3,1.4,.5,1) both;box-shadow:0 16px 30px #7c5cff44}
.j2-carta b{font-family:Fredoka,system-ui;font-size:1.5rem;line-height:1.2}@keyframes j2-voltea{from{transform:rotateY(180deg) scale(.6);opacity:0}}
@media (prefers-reduced-motion:reduce){[class^="j2-"],[class*=" j2-"]{animation:none!important}}`;
document.head.appendChild(css);
})();
