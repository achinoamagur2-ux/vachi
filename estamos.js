/* =====================================================================
   Vachi · Cómo estamos
   Check-in diario (ánimo, energía, estrés, etiquetas y diario), mosaico
   del mes, gráficas de dos líneas, patrones, racha de cuidarse y resumen
   emocional del domingo.
   PRIVACIDAD: cada parte del check-in puede ser "Compartido" (va al
   documento común) o "Solo yo" 🔒. Lo privado vive SOLO en este móvil
   (localStorage "vachi-privado"); nunca se sube a la nube.
   ===================================================================== */
(function(){
const LPRIV = "vachi-privado", LPREF = "vachi-priv-pref";
const ESCALA = { // colores del mosaico (tormenta → sol)
  v:["#5b6b8c","#9bb0d4","#f1dd96","#ffb38a","#ff6f91"] };
const ENERGIA = [["🪫","Agotada"],["😮‍💨","Baja"],["🙂","Normal"],["💪","Con pilas"],["⚡","A tope"]];
const ESTRES  = [["🧘","Nada"],["🌤️","Poco"],["😬","Algo"],["🌀","Mucho"],["🌋","Al tope"]];
const TAGS = [["sueno_mal","😴","Dormí mal"],["sueno_bien","🛌","Dormí bien"],["trabajo","💼","Trabajo"],["estudio","📚","Estudio"],["deporte","🏃‍♀️","Deporte"],
  ["cita","💞","Cita"],["juntas","🫶","Tiempo juntas"],["regla","🩸","Regla"],["familia","👨‍👩‍👧","Familia"],["amigas","🥂","Amigas"],["salud","🤒","Salud"],
  ["estres","😵‍💫","Estrés"],["discusion","🌧️","Discusión"],["logro","🏆","Un logro"],["descanso","🛋️","Descanso"],["sol","☀️","Sol"],["gris","☔","Día gris"],
  ["comida","🍝","Comí rico"],["naturaleza","🌿","Naturaleza"]];
const TAG = Object.fromEntries(TAGS.map(t=>[t[0],t]));
/* Achi (25 dic): check-in MÁS COMPLETO (no más rápido): emociones concretas, sueño, cuerpo, qué necesito hoy,
   cómo me siento con nosotras, gratitud y una pregunta del día. Cada parte con su candado. */
const EMOS = [["alegre","😄","Alegre"],["tranquila","😌","Tranquila"],["agradecida","🙏","Agradecida"],["ilusionada","🤩","Ilusionada"],["orgullosa","🦁","Orgullosa"],["enamorada","🥰","Enamorada"],
  ["cansada","🥱","Cansada"],["ansiosa","😰","Ansiosa"],["abrumada","🌊","Abrumada"],["triste","😢","Triste"],["irritable","😤","Irritable"],["sola","🫥","Sola"],["nostalgica","🍂","Nostálgica"],["con_miedo","😨","Con miedo"],["aburrida","😑","Aburrida"],["insegura","🫣","Insegura"]];
const EMO = Object.fromEntries(EMOS.map(t=>[t[0],t]));
const EMO_BUENA = new Set(["alegre","tranquila","agradecida","ilusionada","orgullosa","enamorada"]);
const SUENO = [["😫","Fatal"],["🥱","Mal"],["😐","Regular"],["😌","Bien"],["😴","Genial"]];
const PAREJA = [["🌧️","Lejos"],["😕","Regular"],["🙂","Bien"],["🥰","Muy unidas"],["💞","De cine"]];
const CUERPO = [["cabeza","🤕","Dolor de cabeza"],["tripa","🫃","Tripa"],["espalda","🦴","Espalda"],["tension","🪨","Tensión"],["regla","🩸","Regla"],["resfriada","🤧","Resfriada"],["hambre","🍽️","Hambre"],["inquieta","🦵","Inquieta"],["en_forma","🏋️‍♀️","En forma"],["ligera","🪶","Ligera"],["mimosa","🧸","Necesito contacto"]];
const CUE = Object.fromEntries(CUERPO.map(t=>[t[0],t]));
const NECES = [["mimos","🫂","Mimos y abrazos"],["hablar","🗣️","Hablar un rato"],["espacio","🌙","Un poco de espacio"],["ayuda","🧺","Ayuda con las tareas"],["plan","🎈","Un plan juntas"],["calma","🕯️","Calma y silencio"],["animo","📣","Que me animes"],["comida","🍜","Que alguien cocine"],["paseo","🚶‍♀️","Salir a tomar el aire"],["risas","😂","Reírnos"]];
const NEC = Object.fromEntries(NECES.map(t=>[t[0],t]));
const PREGUNTAS = ["¿Qué ha sido lo mejor de hoy, aunque sea pequeño?","¿Qué te ha costado más hoy?","¿De qué te sientes orgullosa esta semana?","¿Qué te gustaría que ${otra} supiera de tu día?","¿Qué te ha hecho reír hoy?","¿Qué necesitas soltar antes de dormir?","¿Qué harías mañana si todo saliera bien?","¿Qué momento con ${otra} recuerdas de esta semana?","¿Qué te da paz últimamente?","¿Qué pequeña cosa te cuidaría mañana?","¿Qué has aprendido de ti hoy?","¿Qué te preocupa y qué parte depende de ti?","¿A quién te gustaría dar las gracias?","¿Qué canción describiría tu día?"];
const pregDe = (d, y) => { const n = [...d].reduce((a,c)=>a+c.charCodeAt(0),0) + (y==="Vale"?3:0); return PREGUNTAS[n % PREGUNTAS.length].replace(/\$\{otra\}/g, otra(y||"Vale")); };
const CAMPOS = ["v","e","st","tags","diario","emo","sq","sh","cuerpo","nec","par","gotra","gra","pr"];
const COLOR = { Vale:"#7c5cff", Achi:"#f0508c" };

const leer = (k,d) => { try{ return JSON.parse(localStorage.getItem(k)) || d }catch(e){ return d } };
const priv = () => leer(LPRIV, {});
const pref = () => leer(LPREF, {});
const yoA = () => { try{ return yo }catch(e){ return "" } };
const dia = (off, base) => { const d = new Date((base||hoy())+"T12:00"); d.setDate(d.getDate()+off); return fechaLocal(d); };

/* Registro de una persona un día: compartido (+ lo privado si es una misma) */
function reg(p, d){
  const c = ((S.animo||{})[d]||{})[p];
  const r = c ? {...c} : null;
  if(p===yoA()){ const pr = priv()[d]; if(pr){ const o = r || {}; for(const f in pr){ o[f] = pr[f]; } o._priv = Object.keys(pr); return o; } }
  return r;
}
const completoR = r => !!r && ["v","e","st","sq","par"].filter(f=>r[f]!=null).length >= 4 && !!(r.diario || (r.gra||[]).length || r.pr);
const tiene = r => r && (r.v!=null || r.hecho);

/* Guarda campos de hoy respetando qué es privado */
function guardarHoy(campos, privados){
  const d = hoy(), y = yoA(); if(!y) return;
  S.animo[d] = S.animo[d] || {}; const r = S.animo[d][y] = S.animo[d][y] || {};
  const P = priv(), pr = P[d] = P[d] || {};
  for(const f in campos){
    const v = campos[f], vacio = v==null || v==="" || (Array.isArray(v)&&!v.length);
    if(privados.has(f)){ if(vacio) delete pr[f]; else pr[f] = v; delete r[f]; }
    else { if(vacio) delete r[f]; else r[f] = v; delete pr[f]; }
  }
  r.hecho = 1;
  if(!Object.keys(pr).length) delete P[d];
  Object.keys(P).forEach(k=>{ if(diasHasta(k) < -400) delete P[k]; });
  localStorage.setItem(LPRIV, JSON.stringify(P));
  Object.keys(S.animo).forEach(k=>{ if(diasHasta(k) < -200) delete S.animo[k]; });
}

/* Racha: días seguidos con check-in (hoy o ayer cuentan como "sigue viva") */
function racha(p, juntas){
  const ok = d => juntas ? PERSONAS.every(q=>tiene(reg(q,d))) : tiene(reg(p,d));
  let off = ok(hoy()) ? 0 : -1, n = 0;
  while(n < 400 && ok(dia(off))){ n++; off--; }
  return n;
}

/* ---------- Check-in completo (5 pasos) ---------- */
let CK = { paso:0 };
const PASOS = [["💗","Cómo estoy"],["🌙","Cuerpo y sueño"],["🧭","Mi día"],["💞","Nosotras"],["✍️","Para recordar"]];
window.checkin = (vIni) => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const r = reg(y, hoy()) || {}, pf = pref(), privHoy = new Set(r._priv || []);
  const lock = f => `<button type="button" class="es-lock${(r[f]!=null?privHoy.has(f):pf[f])?" priv":""}" data-f="${f}" onclick="this.classList.toggle('priv')"><span class="a">👀 Compartido</span><span class="b">🔒 Solo yo</span></button>`;
  const fila = (f, lista, val) => `<div class="es-opc" data-f="${f}">${lista.map(([e,t],i)=>`<button type="button" class="${val===i?"on":""}" onclick="ESsel(this,${i})"><span>${e}</span><small>${t}</small></button>`).join("")}</div>`;
  const chips = (cls, lista, sel) => `<div class="es-tags ${cls}">${lista.map(([k,e,t])=>`<button type="button" class="${(sel||[]).includes(k)?"on":""}" data-k="${k}" onclick="this.classList.toggle('on')">${e} ${t}</button>`).join("")}</div>`;
  const v = vIni!=null ? vIni : r.v, o = otra(y), gra = r.gra || [], pq = pregDe(hoy(), y);
  CK = { paso:0 };
  abrir(`<div class="es-ck es-ck2">
    <div class="es-ck-top"><b>Mi check-in</b><span>${new Date().toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</span></div>
    <div class="es-pasos">${PASOS.map(([e,t],i)=>`<button type="button" class="${i?"":"on"}" onclick="ESpaso(${i})"><span>${e}</span><small>${t}</small></button>`).join("")}<i class="es-barra"><b></b></i></div>
    <div class="es-pags">
    <section class="es-pag on">
      <div class="es-sec"><div class="es-h"><h4>¿Cómo te sientes?</h4>${lock("v")}</div>${fila("v",ANIMOS,v)}</div>
      <div class="es-sec"><div class="es-h"><h4>Ponle nombre (las que quieras)</h4>${lock("emo")}</div>${chips("es-emo",EMOS,r.emo)}</div>
      <div class="es-sec"><div class="es-h"><h4>Estrés</h4>${lock("st")}</div>${fila("st",ESTRES,r.st)}</div>
    </section>
    <section class="es-pag">
      <div class="es-sec"><div class="es-h"><h4>¿Cómo has dormido?</h4>${lock("sq")}</div>${fila("sq",SUENO,r.sq)}
        <div class="es-horas"><span>🛏️ Horas</span><input type="range" id="esSh" min="0" max="12" step="0.5" value="${r.sh!=null?r.sh:7}" oninput="this.nextElementSibling.textContent=(+this.value).toString().replace('.',',')+' h'" data-toc="${r.sh!=null?1:""}" onchange="this.dataset.toc=1"><b>${String(r.sh!=null?r.sh:7).replace(".",",")} h</b></div></div>
      <div class="es-sec"><div class="es-h"><h4>Energía</h4>${lock("e")}</div>${fila("e",ENERGIA,r.e)}</div>
      <div class="es-sec"><div class="es-h"><h4>Mi cuerpo hoy</h4>${lock("cuerpo")}</div>${chips("es-cue",CUERPO,r.cuerpo)}</div>
    </section>
    <section class="es-pag">
      <div class="es-sec"><div class="es-h"><h4>¿Qué ha influido hoy?</h4>${lock("tags")}</div>${chips("es-tg1",TAGS,r.tags)}</div>
      <div class="es-sec"><div class="es-h"><h4>¿Qué necesito hoy?</h4>${lock("nec")}</div>${chips("es-nec",NECES,r.nec)}
        <small class="es-nota">Si lo compartes, a ${esc(o)} le llega un aviso con lo que necesitas.</small></div>
    </section>
    <section class="es-pag">
      <div class="es-sec"><div class="es-h"><h4>¿Cómo me siento con nosotras?</h4>${lock("par")}</div>${fila("par",PAREJA,r.par)}</div>
      <div class="es-sec"><div class="es-h"><h4>💌 Algo que agradezco a ${esc(o)}</h4>${lock("gotra")}</div>
        <textarea id="esGotra" rows="2" maxlength="200" placeholder="Gracias por…">${esc(r.gotra||"")}</textarea></div>
      <div class="es-sec"><div class="es-h"><h4>🙏 Tres cosas buenas de hoy</h4>${lock("gra")}</div>
        ${[0,1,2].map(i=>`<input class="es-gra" maxlength="90" value="${esc(gra[i]||"")}" placeholder="${["Un café rico","Una llamada bonita","Terminar algo"][i]}">`).join("")}</div>
    </section>
    <section class="es-pag">
      <div class="es-sec"><div class="es-h"><h4>❓ ${esc(pq)}</h4>${lock("pr")}</div>
        <textarea id="esPr" rows="2" maxlength="300" placeholder="Lo que te salga">${esc(r.pr&&r.pr.q===pq?r.pr.r:"")}</textarea></div>
      <div class="es-sec"><div class="es-h"><h4>Una línea de hoy</h4>${lock("diario")}</div>
        <textarea id="esDiario" rows="2" maxlength="280" placeholder="Hoy me ha hecho sonreír…">${esc(r.diario||"")}</textarea></div>
      <div class="es-sec es-secreto"><div class="es-h"><h4>🔒 Solo para mí</h4><span class="es-solo">Nunca sale de este móvil</span></div>
        <textarea id="esSecreto" rows="2" maxlength="1000" placeholder="Lo que quieras guardarte">${esc((priv()[hoy()]||{}).secreto||"")}</textarea></div>
    </section></div>
    <div class="row es-nav" style="gap:8px;margin-top:12px"><button class="ghost" id="esAtras" onclick="ESpaso(CKp()-1)">Cancelar</button><span class="grow"></span><button class="sec" id="esYa" onclick="guardarCheckin()">Guardar ya</button><button id="esSig" onclick="ESpaso(CKp()+1)">Siguiente →</button></div>
  </div>`);
  ESpaso(0);
};
window.CKp = () => CK.paso;
window.ESpaso = i => { const d = document.getElementById("dlg"); if(!d) return;
  if(i<0){ cerrar(); return; } if(i>=PASOS.length){ guardarCheckin(); return; }
  CK.paso = i; d.querySelectorAll(".es-pag").forEach((p,k)=>{ p.classList.toggle("on", k===i); p.classList.toggle("antes", k<i); });
  d.querySelectorAll(".es-pasos>button").forEach((b,k)=>{ b.classList.toggle("on", k===i); b.classList.toggle("ok", k<i); });
  const ba = d.querySelector(".es-barra b"); if(ba) ba.style.width = ((i+1)/PASOS.length*100)+"%";
  const at = document.getElementById("esAtras"), sg = document.getElementById("esSig"), ya = document.getElementById("esYa");
  if(at) at.textContent = i ? "← Atrás" : "Cancelar"; if(sg) sg.textContent = i===PASOS.length-1 ? "Guardar 💕" : "Siguiente →"; if(ya) ya.style.display = i===PASOS.length-1 ? "none" : "";
  try{ d.scrollTop = 0; d.querySelector(".es-ck2").scrollIntoView({block:"start"}); }catch(e){}
};
window.ESsel = (b, i) => { const p = b.parentNode, on = b.classList.contains("on"); p.querySelectorAll("button").forEach(x=>x.classList.remove("on")); if(!on) b.classList.add("on"); };
window.guardarCheckin = () => {
  const y = yoA(), d = document.getElementById("dlg");
  const val = f => { const b = d.querySelector(`.es-opc[data-f="${f}"] .on`); return b ? [...b.parentNode.children].indexOf(b) : null; };
  const sel = c => [...d.querySelectorAll(`.${c} .on`)].map(b=>b.dataset.k);
  const sh = $("#esSh"), pq = pregDe(hoy(), y), prR = $("#esPr").value.trim();
  const campos = { v:val("v"), e:val("e"), st:val("st"), tags:sel("es-tg1"), diario:$("#esDiario").value.trim(),
    emo:sel("es-emo"), sq:val("sq"), sh: sh && sh.dataset.toc ? +sh.value : null, cuerpo:sel("es-cue"), nec:sel("es-nec"), par:val("par"),
    gotra:$("#esGotra").value.trim(), gra:[...d.querySelectorAll(".es-gra")].map(x=>x.value.trim()).filter(Boolean), pr: prR ? { q:pq, r:prR } : null };
  const privados = new Set([...d.querySelectorAll(".es-lock.priv")].map(b=>b.dataset.f));
  const pf = {}; CAMPOS.forEach(f=>pf[f] = privados.has(f)); localStorage.setItem(LPREF, JSON.stringify(pf));
  const ya = S.historial.some(h=>h.quien===y&&h.tipo==="cuidado"&&fechaLocal(new Date(h.fecha))===hoy());
  const antes = reg(y, hoy()) || {};
  guardarHoy(campos, privados);
  const P = priv(), sec = $("#esSecreto").value.trim();
  if(sec){ (P[hoy()] = P[hoy()]||{}).secreto = sec; } else if(P[hoy()]) { delete P[hoy()].secreto; if(!Object.keys(P[hoy()]).length) delete P[hoy()]; }
  localStorage.setItem(LPRIV, JSON.stringify(P));
  const completo = completoR(campos);
  if(!ya && campos.v!=null) darPuntos(y, completo ? 4 : 2, completo ? "Check-in completo 💗" : "Se cuidó con su check-in 💗", "cuidado");
  // avisos a la otra: lo que necesito y lo que le agradezco (solo si está compartido y es nuevo)
  try{ const o = otra(y), nuevoNec = !privados.has("nec") && campos.nec.length && JSON.stringify(campos.nec)!==JSON.stringify(antes.nec||[]), nuevaGr = !privados.has("gotra") && campos.gotra && campos.gotra!==antes.gotra;
    if(typeof avisarA==="function" && (nuevoNec || nuevaGr))
      avisarA(o, nuevoNec ? `💗 ${y} ha hecho su check-in` : `💌 ${y} te da las gracias`, nuevoNec ? `Hoy necesita: ${campos.nec.map(k=>NEC[k][1]+" "+NEC[k][2].toLowerCase()).join(", ")}` : campos.gotra.slice(0,120), "./?v=estamos", "checkin"); }catch(e){}
  cerrar();
  if(campos.v!=null && campos.v<=1 && !privados.has("v") && !campos.nec.length){ guardar(); ORIG.ponerAnimo(campos.v); return; }
  guardar();
  const n = racha(y);
  toast(campos.v!=null && campos.v<=1 ? "Gracias por contármelo. Te mando un abrazo enorme 🫂" : `${completo?"Check-in completo ✨":"Anotado 💕"}${n>1?` · 🔥 ${n} días cuidándote`:""}`, 3000);
  syncCheckin();
  if(completo) try{ confeti(); }catch(e){}
};

/* Toque rápido desde el inicio (pensado para TDAH: un toque y listo) */
const ORIG = { ponerAnimo: window.ponerAnimo };
window.ponerAnimo = v => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const privado = !!pref().v;
  if(v<=1 && !privado){ ORIG.ponerAnimo(v); return; }
  guardarHoy({v}, new Set(privado?["v"]:[])); guardar();
  toast(`${ANIMOS[v][0]} Anotado${privado?" (solo para ti 🔒)":""} · <button class="small sec" onclick="checkin()">Añadir más</button>`, 3500);
};
/* Lo usa el flujo de "¿qué necesitas?": ahora completa el registro en vez de pisarlo */
window.guardarAnimo = (v, necesita, nota) => {
  const y = yoA(); S.animo[hoy()] = S.animo[hoy()] || {};
  const r = S.animo[hoy()][y] = S.animo[hoy()][y] || {};
  Object.assign(r, { v, nota, necesita, atiende:null, hecho:1 });
  const P = priv(); if(P[hoy()]) { delete P[hoy()].v; localStorage.setItem(LPRIV, JSON.stringify(P)); }
  Object.keys(S.animo).forEach(k=>{ if(diasHasta(k) < -200) delete S.animo[k]; });
  toast(v<=1 ? ((necesita||[]).length ? `🫂 ${otra(y)} ya lo sabe. Te queremos` : "Te mando un abrazo enorme 🫂") : "¡Anotado! 💕", 3000);
  guardar();
};

/* ---------- Tarjeta del inicio ---------- */
const barras = r => `<div class="es-mini"><span title="Energía">${r&&r.e!=null?ENERGIA[r.e][0]:"·"}<i><b style="width:${r&&r.e!=null?(r.e+1)*20:0}%;background:#22b07d"></b></i></span><span title="Estrés">${r&&r.st!=null?ESTRES[r.st][0]:"·"}<i><b style="width:${r&&r.st!=null?(r.st+1)*20:0}%;background:#ff9f43"></b></i></span></div>`;
window.animoHoyHTML = () => {
  const y = yoA(), a = S.animo[hoy()]||{}, mio = y ? reg(y, hoy()) : null, n = y ? racha(y) : 0;
  return `<div class="card es-home"><div class="row"><h2 class="grow" style="margin:0">¿Cómo estamos hoy?</h2>${n>1?`<span class="es-racha">🔥 ${n}</span>`:""}</div>
    <div class="es-duo">${PERSONAS.map(p=>{ const r = reg(p, hoy()), v = r&&r.v!=null ? r.v : null, oculto = r && r.hecho && v===null && p!==y;
      return `<div class="es-per" style="--c:${COLOR[p]}"><div class="es-cara" style="background:${v!==null?ESCALA.v[v]:"var(--vacio,#f3eef7)"}">${v!==null?ANIMOS[v][0]:oculto?"🔒":"❔"}</div>
        <div class="grow"><b>${p}</b><small>${v!==null?ANIMOS[v][1]:oculto?"Se lo guarda hoy":"Sin registrar"}</small>${barras(r)}</div></div>`; }).join("")}</div>
    ${PERSONAS.map(p=>{ const r = reg(p, hoy()); return r&&r.diario ? `<div class="es-linea"><b style="color:${COLOR[p]}">${p}:</b> ${esc(r.diario)}</div>` : ""; }).join("")}
    ${necesitaHTML(a)}
    ${(()=>{ const o = y && otra(y), r = o && reg(o, hoy()); if(!r) return ""; let h = "";
      if((r.nec||[]).length) h += `<div class="es-necO"><b>💗 Hoy ${esc(o)} necesita</b><div>${r.nec.map(k=>NEC[k]?`<span>${NEC[k][1]} ${NEC[k][2]}</span>`:"").join("")}</div>${r.necAt?`<small>✅ ${esc(r.necAt)} se encarga</small>`:`<button class="small" onclick="ESmeEncargo()">Me encargo 💗</button>`}</div>`;
      if(r.gotra) h += `<div class="es-grO">💌 <b>${esc(o)} te agradece:</b> ${esc(r.gotra)}</div>`;
      if(compartido(r)) h += `<button class="es-verO" onclick="esVerHoy()">💌 Ver todo lo que ha compartido ${esc(o)} hoy ›</button>`;
      return h; })()}
    ${y?`<div class="es-rapido">${ANIMOS.map(([e,t],i)=>`<button class="${mio&&mio.v===i?"on":""}" title="${t}" onclick="ponerAnimo(${i})">${e}</button>`).join("")}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="sec small grow" onclick="checkin()">✍️ Check-in</button><button class="sec small grow" onclick="ir('estamos')">📈 Seguimiento</button></div>`:""}</div>`;
};

window.ESmeEncargo = () => { const y = yoA(), o = otra(y), r = ((S.animo||{})[hoy()]||{})[o]; if(!r) return; r.necAt = y; guardar(); pintar();
  try{ avisarA(o, `💗 ${y} se encarga`, `Ha visto lo que necesitas hoy y va a por ello`, "./?v=estamos", "checkin"); }catch(e){} toast(`💗 ${o} lo sabrá`); };
/* ---------- Gráfica de dos líneas ---------- */
function grafica(campo, dias){
  const W = 340, H = 150, L = 26, R = 8, T = 10, B = 22, n = dias.length;
  const x = i => L + (n<2?0:i*(W-L-R)/(n-1)), yv = v => T + (4-v)*(H-T-B)/4;
  const ic = campo==="v"?ANIMOS:campo==="e"?ENERGIA:campo==="sq"?SUENO:campo==="par"?PAREJA:ESTRES;
  const lineas = PERSONAS.map(p=>{
    const pts = dias.map((d,i)=>{ const r = reg(p,d); return r && r[campo]!=null ? [x(i), yv(r[campo])] : null; });
    let d = "", prev = null;
    pts.forEach(pt=>{ if(!pt){ prev = null; return; } if(!prev) d += `M${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`; else { const mx = (prev[0]+pt[0])/2; d += ` C${mx.toFixed(1)} ${prev[1].toFixed(1)} ${mx.toFixed(1)} ${pt[1].toFixed(1)} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`; } prev = pt; });
    const area = pts.filter(Boolean);
    return `<path d="${d}" fill="none" stroke="${COLOR[p]}" stroke-width="3" stroke-linecap="round" class="es-ln"/>
      ${area.map(pt=>`<circle cx="${pt[0]}" cy="${pt[1]}" r="${n>14?2.4:4}" fill="#fff" stroke="${COLOR[p]}" stroke-width="2"/>`).join("")}`;
  }).join("");
  const eje = dias.map((d,i)=>{ const f = new Date(d+"T12:00"); const t = n<=7 ? "LMXJVSD"[(f.getDay()+6)%7] : (f.getDate()===1||f.getDate()%5===0 ? f.getDate() : ""); return t!=="" ? `<text x="${x(i)}" y="${H-5}" text-anchor="middle" class="es-ax">${t}</text>` : ""; }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="es-graf">
    ${[0,1,2,3,4].map(v=>`<line x1="${L}" x2="${W-R}" y1="${yv(v)}" y2="${yv(v)}" stroke="#efe8f4" stroke-dasharray="${v%2?"3 4":""}"/><text x="2" y="${yv(v)+5}" font-size="12">${ic[v][0]}</text>`).join("")}
    ${eje}${lineas}</svg>`;
}

/* ---------- Mosaico del mes ---------- */
let mesOff = 0, grafModo = "semana", grafCampo = "v";
function mosaico(){
  const b = new Date(); b.setDate(1); b.setMonth(b.getMonth()+mesOff);
  const y = b.getFullYear(), m = b.getMonth(), nd = new Date(y, m+1, 0).getDate(), hueco = (b.getDay()+6)%7;
  const celdas = [];
  for(let i=0;i<hueco;i++) celdas.push(`<span class="es-c vacia"></span>`);
  for(let d=1; d<=nd; d++){
    const f = fechaLocal(new Date(y, m, d, 12)), col = p => { const r = reg(p,f); return r&&r.v!=null ? ESCALA.v[r.v] : (r&&r.hecho ? "var(--privado,#d9d2e3)" : "var(--vacio,#f3eef7)"); };
    const futuro = diasHasta(f) > 0;
    celdas.push(`<button class="es-c${f===hoy()?" hoy":""}${futuro?" fut":""}" ${futuro?"disabled":`onclick="verDiaEs('${f}')"`} style="--a:${col("Vale")};--b:${col("Achi")}"><small>${d}</small></button>`);
  }
  return `<div class="card es-mes"><div class="row"><button class="small ghost" onclick="ESmes(-1)">‹</button><h2 class="grow" style="margin:0;text-align:center">${(m=>m[0].toUpperCase()+m.slice(1))(b.toLocaleDateString("es",{month:"long"}))} ${y}</h2><button class="small ghost" onclick="ESmes(1)" ${mesOff>=0?"disabled":""}>›</button></div>
    <div class="es-semh">${"LMXJVSD".split("").map(l=>`<span>${l}</span>`).join("")}</div>
    <div class="es-grid">${celdas.join("")}</div>
    <div class="es-ley"><span class="es-mitad"><i style="--a:#7c5cff;--b:var(--vacio,#f3eef7)"></i>Vale arriba</span><span class="es-mitad"><i style="--a:var(--vacio,#f3eef7);--b:#f0508c"></i>Achi abajo</span></div>
    <div class="es-escala">${ANIMOS.map(([e],i)=>`<span><i style="background:${ESCALA.v[i]}"></i>${e}</span>`).join("")}<span><i style="background:#d9d2e3"></i>🔒</span></div></div>`;
}
window.ESmes = k => { mesOff = Math.min(0, mesOff + k); pintar(); };
window.ESgraf = (modo, campo) => { if(modo) grafModo = modo; if(campo) grafCampo = campo; pintar(); };

/* ---------- Patrones ---------- */
function patrones(p){
  const dias = [...Array(90)].map((_,i)=>dia(-i)).map(d=>reg(p,d)).filter(r=>r&&r.v!=null);
  if(dias.length < 6) return [];
  const media = a => a.reduce((s,x)=>s+x,0)/a.length;
  const out = [];
  TAGS.forEach(([k,e,t])=>{
    const con = dias.filter(r=>(r.tags||[]).includes(k)), sin = dias.filter(r=>!(r.tags||[]).includes(k));
    if(con.length < 3 || sin.length < 3) return;
    const dv = media(con.map(r=>r.v)) - media(sin.map(r=>r.v));
    const ce = con.filter(r=>r.e!=null), se = sin.filter(r=>r.e!=null);
    const de = ce.length>=3&&se.length>=3 ? media(ce.map(r=>r.e)) - media(se.map(r=>r.e)) : 0;
    if(Math.abs(dv) >= .4 || Math.abs(de) >= .6) out.push({k,e,t,dv,de,n:con.length});
  });
  return out.sort((a,b)=>Math.abs(b.dv)-Math.abs(a.dv)).slice(0,4);
}
function frasePatron(p, x){
  const tu = p===yoA(), s = Math.abs(x.dv).toFixed(1).replace(".",","), cuando = tu ? `Cuando marcas <b>${x.e} ${x.t}</b>,` : `Cuando ${p} marca <b>${x.e} ${x.t}</b>,`;
  if(x.dv >= .4) return `${cuando} ${tu?"tu":"su"} ánimo sube +${s}. ${tu?"Apúntalo como algo que te sienta bien 🌱":"¡Bueno saberlo! 🌱"}`;
  if(x.dv <= -.4) return `${cuando} el día suele costar un poco más (−${s}). ${tu?"No es culpa tuya: esos días, trátate con más cariño 💛":`Esos días, un mimo extra a ${p} 💛`}`;
  return `${cuando} ${tu?"tu":"su"} energía ${x.de>0?"sube ⚡":"baja 🪫"}`;
}

/* ---------- Conclusiones: lo que dicen vuestros datos (30 días) ---------- */
function conclusiones(p){
  const rs = [...Array(30)].map((_,i)=>reg(p, dia(-i))).filter(tiene); if(rs.length < 4) return [];
  const media = a => a.length ? a.reduce((s,x)=>s+x,0)/a.length : null, f1 = x => x.toFixed(1).replace(".",","), tu = p===yoA(), out = [];
  const conV = rs.filter(r=>r.v!=null);
  // sueño → ánimo
  const bienD = conV.filter(r=>r.sq!=null && r.sq>=3), malD = conV.filter(r=>r.sq!=null && r.sq<=1);
  if(bienD.length>=2 && malD.length>=2){ const dv = media(bienD.map(r=>r.v)) - media(malD.map(r=>r.v)); if(Math.abs(dv)>=.4) out.push(["🌙", dv>0 ? `Dormir bien ${tu?"te":"le"} sube el ánimo +${f1(dv)}. ${tu?"El sueño es tu superpoder":"Cuidar su descanso es cuidarla"} 😴` : `Curioso: ${tu?"tu":"su"} ánimo no depende mucho del sueño`]); }
  const hs = rs.filter(r=>r.sh!=null).map(r=>r.sh); if(hs.length>=3){ const m = media(hs); out.push(["🛏️", `Media de ${f1(m)} h de sueño${m<6.5?` · ${tu?"intenta":"le vendría bien"} acostarse un poco antes 💛`:m>=7.5?" · ¡muy bien descansada!":""}`]); }
  // emociones más frecuentes
  const ce = {}; rs.forEach(r=>(r.emo||[]).forEach(k=>ce[k]=(ce[k]||0)+1)); const top = Object.entries(ce).sort((a,b)=>b[1]-a[1]).slice(0,3);
  if(top.length){ const buenas = Object.entries(ce).filter(([k])=>EMO_BUENA.has(k)).reduce((s,[,n])=>s+n,0), tot = Object.values(ce).reduce((s,n)=>s+n,0);
    out.push(["🎨", `${tu?"Te has sentido":"Se ha sentido"} sobre todo ${top.map(([k])=>EMO[k]?EMO[k][1]+" "+EMO[k][2].toLowerCase():"").join(", ")} · ${Math.round(buenas/tot*100)}% emociones agradables`]); }
  // cuerpo
  const cc = {}; rs.forEach(r=>(r.cuerpo||[]).forEach(k=>cc[k]=(cc[k]||0)+1)); const tc = Object.entries(cc).filter(([k,n])=>n>=3 && !["en_forma","ligera"].includes(k)).sort((a,b)=>b[1]-a[1])[0];
  if(tc) out.push(["🩺", `${CUE[tc[0]][1]} ${CUE[tc[0]][2]} ha salido ${tc[1]} veces este mes. ${tu?"Si sigue, quizá merece una consulta":"Un mimo extra esos días"} 💛`]);
  // estrés por día de la semana
  const porDia = {}; [...Array(30)].forEach((_,i)=>{ const d = dia(-i), r = reg(p,d); if(r && r.st!=null){ const w = new Date(d+"T12:00").getDay(); (porDia[w] = porDia[w]||[]).push(r.st); } });
  const peor = Object.entries(porDia).filter(([,a])=>a.length>=2).map(([w,a])=>[+w, media(a)]).sort((a,b)=>b[1]-a[1])[0];
  if(peor && peor[1]>=2.5) out.push(["🌀", `Los ${["domingos","lunes","martes","miércoles","jueves","viernes","sábados"][peor[0]]} son ${tu?"tu":"su"} día más estresante. ${tu?"Ese día, prepara algo que te guste para la noche":"Ese día, un detalle le vendrá genial"} 🕯️`]);
  // pareja
  const pa = rs.filter(r=>r.par!=null).map(r=>r.par); if(pa.length>=3){ const m = media(pa); out.push(["💞", m>=3 ? `${tu?"Te sientes":"Se siente"} muy unida a ${tu?otra(p):"ti"} (${PAREJA[Math.round(m)][0]})` : m>=2 ? `La conexión va bien. Un plan juntas la subiría todavía más 🎈` : `${tu?"Te has sentido":"Se ha sentido"} algo lejos estos días. Quizá toca un rato solo para vosotras 🫂`]); }
  // necesidades
  const cn = {}; rs.forEach(r=>(r.nec||[]).forEach(k=>cn[k]=(cn[k]||0)+1)); const tn = Object.entries(cn).sort((a,b)=>b[1]-a[1])[0];
  if(tn && tn[1]>=2) out.push(["💗", `Lo que más ${tu?"has necesitado":"ha necesitado"}: ${NEC[tn[0]][1]} ${NEC[tn[0]][2].toLowerCase()} (${tn[1]} veces)`]);
  const gr = rs.reduce((s,r)=>s+(r.gra||[]).length,0); if(gr>=3) out.push(["🙏", `${gr} cosas buenas apuntadas este mes. Eso también cuenta ✨`]);
  return out;
}
function conclusionesHTML(){
  const cs = PERSONAS.map(p=>[p, conclusiones(p)]);
  return `<div class="card es-conc"><h2>🔎 Lo que dicen vuestros datos</h2><small class="muted">Últimos 30 días. Cada una ve lo suyo con lo privado incluido; de la otra, solo lo compartido.</small>
    ${cs.some(([,c])=>c.length) ? cs.map(([p,c])=>c.length?`<div class="es-conc-p" style="--c:${COLOR[p]}"><b>${p}</b>${c.map(([e,t])=>`<div class="es-conc-i"><span>${e}</span><p>${t}</p></div>`).join("")}</div>`:"").join("")
      : `<div class="empty">Con unos días de check-ins completos (sueño, emociones, cuerpo…) aquí aparecerán vuestras conclusiones 🌱</div>`}</div>`;
}
/* ---------- Resumen emocional de la semana ---------- */
function resumenSemana(){
  const lun = lunesDe(), dias = [...Array(7)].map((_,i)=>dia(i, lun)).filter(d=>diasHasta(d)<=0);
  const filas = PERSONAS.map(p=>{
    const rs = dias.map(d=>[d,reg(p,d)]).filter(([,r])=>r&&r.v!=null);
    if(!rs.length) return `<div class="es-rs"><b style="color:${COLOR[p]}">${p}</b><span class="muted">Sin registros esta semana todavía</span></div>`;
    const m = rs.reduce((s,[,r])=>s+r.v,0)/rs.length, mejor = rs.slice().sort((a,b)=>b[1].v-a[1].v)[0];
    const cuenta = {}; rs.forEach(([,r])=>(r.tags||[]).forEach(t=>cuenta[t]=(cuenta[t]||0)+1));
    const top = Object.entries(cuenta).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>TAG[k]?TAG[k][1]:"").join(" ");
    return `<div class="es-rs"><b style="color:${COLOR[p]}">${p}</b><span class="es-rs-e">${ANIMOS[Math.round(m)][0]}</span><span>${rs.length} día${rs.length>1?"s":""} · mejor el ${new Date(mejor[0]+"T12:00").toLocaleDateString("es",{weekday:"long"})}${top?` · ${top}`:""}</span></div>`;
  }).join("");
  const todos = PERSONAS.flatMap(p=>dias.map(d=>reg(p,d))).filter(r=>r&&r.v!=null), m = todos.length ? todos.reduce((s,r)=>s+r.v,0)/todos.length : null;
  const msg = m===null ? "Cuando registréis algún día, aquí os contaré cómo ha ido la semana." :
    m >= 3 ? "Ha sido una semana bonita. Guardad lo que funcionó y repetidlo 💞" :
    m >= 2 ? "Una semana normal, con sus cosas. Lo estáis haciendo bien, de verdad 🌿" :
    "Ha sido una semana pesada. No hace falta arreglarlo todo: un plan tranquilo juntas puede ayudar 🫂";
  return `<div class="card es-resumen${new Date().getDay()===0?" domingo":""}"><h2>${new Date().getDay()===0?"🌙 Resumen del domingo":"Esta semana"}</h2>${filas}<p class="es-msg">${msg}</p></div>`;
}

/* Lo que ha apuntado una persona un día (de la otra solo llega lo compartido) */
function detalleReg(p, r, y){
  const pv = new Set(r._priv||[]), l = f => pv.has(f) ? ` <span class="es-candado">🔒</span>` : "";
      return `<div class="es-dia" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b>
        <div>${r.v!=null?`${ANIMOS[r.v][0]} ${ANIMOS[r.v][1]}${l("v")}`:p!==y?"🔒 Se lo guardó":""}
        ${r.e!=null?` · ${ENERGIA[r.e][0]} ${ENERGIA[r.e][1]}${l("e")}`:""}${r.st!=null?` · ${ESTRES[r.st][0]} estrés ${ESTRES[r.st][1].toLowerCase()}${l("st")}`:""}</div>
        ${(r.tags||[]).length?`<div class="es-tg">${r.tags.map(k=>TAG[k]?`<span>${TAG[k][1]} ${TAG[k][2]}</span>`:"").join("")}${l("tags")}</div>`:""}
        ${(r.emo||[]).length?`<div class="es-tg">${r.emo.map(k=>EMO[k]?`<span>${EMO[k][1]} ${EMO[k][2]}</span>`:"").join("")}${l("emo")}</div>`:""}
        ${r.sq!=null||r.sh!=null?`<div>🌙 ${r.sq!=null?SUENO[r.sq][0]+" "+SUENO[r.sq][1]:""}${r.sh!=null?` · ${String(r.sh).replace(".",",")} h`:""}${l("sq")}</div>`:""}
        ${(r.cuerpo||[]).length?`<div class="es-tg">${r.cuerpo.map(k=>CUE[k]?`<span>${CUE[k][1]} ${CUE[k][2]}</span>`:"").join("")}${l("cuerpo")}</div>`:""}
        ${(r.nec||[]).length?`<div>💗 Necesitaba: ${r.nec.map(k=>NEC[k]?NEC[k][1]+" "+NEC[k][2].toLowerCase():"").join(", ")}${l("nec")}</div>`:""}
        ${r.par!=null?`<div>💞 Nosotras: ${PAREJA[r.par][0]} ${PAREJA[r.par][1]}${l("par")}</div>`:""}
        ${r.gotra?`<p class="es-d">💌 ${esc(r.gotra)}${l("gotra")}</p>`:""}
        ${(r.gra||[]).length?`<div class="es-gr">${r.gra.map(g=>`<span>🙏 ${esc(g)}</span>`).join("")}${l("gra")}</div>`:""}
        ${r.pr?`<p class="es-d"><small>❓ ${esc(r.pr.q)}</small><br>${esc(r.pr.r)}${l("pr")}</p>`:""}
        ${r.diario?`<p class="es-d">${esc(r.diario)}${l("diario")}</p>`:""}
        ${p===y&&r.secreto?`<p class="es-d es-sec2">🔒 ${esc(r.secreto)}</p>`:""}</div>`;
}

/* Tarjeta "Lo que habéis compartido": las respuestas de las dos, día a día */
let esVer = 0;
window.esVerHoy = () => { esVer = 0; ir("estamos"); setTimeout(()=>{ const c = document.querySelector(".es-compartido"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"}); }, 350); };
window.ESver = n => { esVer = Math.max(-60, Math.min(0, esVer + n)); pintar(); };
const compartido = r => r && Object.keys(r).some(k => !["hecho","_priv","necAt","secreto"].includes(k));
function compartidoHTML(){
  const y = yoA(), d = dia(esVer), o = y ? otra(y) : null;
  const orden = y ? [o, y] : PERSONAS;
  const fechaT = esVer===0 ? "Hoy" : esVer===-1 ? "Ayer" : new Date(d+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"short"});
  const bloque = p => { const r = reg(p, d);
    if(!tiene(r)) return `<div class="es-dia es-vacio" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b><span class="muted">${p===y?(esVer===0?"Aún no has hecho tu check-in":"No hiciste check-in"):(esVer===0?"Aún no ha hecho su check-in de hoy":"Ese día no hizo check-in")}</span></div>`;
    if(p!==y && !compartido(r)) return `<div class="es-dia es-vacio" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b><span class="muted">🔒 Ese día se lo guardó todo para ella</span></div>`;
    return detalleReg(p, r, y); };
  return `<div class="card es-compartido"><div class="row"><h2 class="grow" style="margin:0">💌 Lo que habéis compartido</h2></div>
    <div class="es-nav-dia"><button class="ghost" onclick="ESver(-1)" ${esVer<=-60?"disabled":""}>‹</button><b class="es-may">${fechaT}</b><button class="ghost" onclick="ESver(1)" ${esVer>=0?"disabled":""}>›</button></div>
    ${orden.map(bloque).join("")}
    <small class="muted">Aquí ves todo lo que la otra marca como 👀 Compartido. Lo de "Solo yo" 🔒 nunca sale de su móvil.</small></div>`;
}

/* ---------- Día concreto ---------- */
window.verDiaEs = d => {
  const y = yoA();
  abrir(`<h3 style="margin-top:0;" class="es-may">${new Date(d+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</h3>
    ${PERSONAS.map(p=>{ const r = reg(p,d); if(!tiene(r)) return `<div class="es-dia"><b style="color:${COLOR[p]}">${p}</b><span class="muted">Sin check-in</span></div>`; return detalleReg(p, r, y); }).join("")}
    <div class="row" style="margin-top:12px"><span class="grow"></span>${d===hoy()&&y?`<button class="sec" onclick="cerrar();checkin()">✍️ ${tiene(reg(y,d))?"Editar":"Hacer"} mi check-in</button>`:""}<button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};

/* ---------- Aviso de las 21:30 (push-worker.js) ----------
   Al servidor solo va la fecha en que esta persona completó su check-in, para que esa noche no le suene. */
const SRV = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
let ckEnvia = false;
async function syncCheckin(){
  const y = yoA(), d = hoy(), m = y+"|"+d; if(!SRV || !y || ckEnvia || localStorage.getItem("vachi-ck-sync")===m) return;
  try{ if(!completoR(reg(y, d))) return; }catch(e){ return; }
  ckEnvia = true;
  try{ const r = await fetch(SRV+"/checkin", { method:"POST", headers:{"Content-Type":"application/json"}, keepalive:true, body: JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", quien:y, dia:d, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
    if(r.ok) localStorage.setItem("vachi-ck-sync", m); }catch(e){}
  ckEnvia = false;
}
addEventListener("load", ()=>{ setTimeout(syncCheckin, 3000); setInterval(syncCheckin, 20000);
  if(!/[?&]checkin=1/.test(location.search)) return; history.replaceState(null, "", location.pathname+"?v=estamos");
  let n = 0; const t = setInterval(()=>{ if(++n>20) return clearInterval(t); if(!yoA() || document.querySelector("dialog[open]")) return; clearInterval(t); checkin(); }, 700); });

/* ---------- Vista ---------- */
V.estamos = () => {
  const y = yoA(), nDias = grafModo==="semana" ? 7 : 30, dias = [...Array(nDias)].map((_,i)=>dia(i-nDias+1));
  const diario = [...Array(21)].map((_,i)=>dia(-i)).flatMap(d=>PERSONAS.map(p=>[d,p,reg(p,d)])).filter(([,,r])=>r&&(r.diario||r.secreto)).slice(0,8);
  const nV = racha("Vale"), nA = racha("Achi"), nJ = racha(null, true);
  const pats = PERSONAS.map(p=>[p, patrones(p)]);
  return `
  ${new Date().getDay()===0 ? resumenSemana() : ""}
  <div class="es-top">
    <div class="es-hoy">${PERSONAS.map(p=>{ const r = reg(p,hoy()); return `<div style="--c:${COLOR[p]}"><span class="e">${r&&r.v!=null?ANIMOS[r.v][0]:r&&r.hecho?"🔒":"❔"}</span><b>${p}</b></div>`; }).join("")}</div>
    <div class="es-rachas"><div><b>🔥 ${y==="Achi"?nA:nV}</b><small>días cuidándote</small></div><div><b>💞 ${nJ}</b><small>días juntas</small></div></div>
  </div>
  ${y?`<button class="es-cta" onclick="checkin()">${tiene(reg(y,hoy()))?"✍️ Editar mi check-in de hoy":"✨ Hacer mi check-in de hoy"}</button>`:""}
  ${compartidoHTML()}
  <div class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><h2 class="grow" style="margin:0">Cómo vamos</h2>
    <div class="es-seg">${[["semana","Semana"],["mes","Mes"]].map(([k,t])=>`<button class="${grafModo===k?"on":""}" onclick="ESgraf('${k}')">${t}</button>`).join("")}</div></div>
    <div class="es-seg es-seg2">${[["v","Ánimo"],["e","Energía"],["st","Estrés"],["sq","Sueño"],["par","Nosotras"]].map(([k,t])=>`<button class="${grafCampo===k?"on":""}" onclick="ESgraf(null,'${k}')">${t}</button>`).join("")}</div>
    ${grafica(grafCampo, dias)}
    <div class="es-ley"><span><i class="pt" style="background:${COLOR.Vale}"></i>Vale</span><span><i class="pt" style="background:${COLOR.Achi}"></i>Achi</span></div></div>
  ${mosaico()}
  ${conclusionesHTML()}
  <div class="card"><h2>Lo que nos influye</h2>
    ${pats.some(([,x])=>x.length) ? pats.map(([p,x])=>x.length?`<div class="es-pat-p" style="--c:${COLOR[p]}"><b>${p}</b>${x.map(z=>`<p>${frasePatron(p,z)}</p>`).join("")}</div>`:"").join("")
      : `<div class="empty">Cuando tengáis unos días con etiquetas, aquí aparecerán vuestros patrones: qué os sube el ánimo y qué os lo pone difícil 🌱</div>`}
    <div class="muted" style="font-size:.74rem;margin-top:6px">Son pistas, no juicios. Cada una ve sus patrones con lo privado incluido; de la otra, solo lo que comparte.</div></div>
  <div class="card"><h2>Nuestro diario</h2>
    ${diario.length ? diario.map(([d,p,r])=>`<div class="es-entrada" onclick="verDiaEs('${d}')" style="--c:${COLOR[p]}"><small>${new Date(d+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric"})} · ${p}</small>
      ${r.diario?`<p>${esc(r.diario)}${(r._priv||[]).includes("diario")?" 🔒":""}</p>`:""}${p===y&&r.secreto?`<p class="es-sec2">🔒 ${esc(r.secreto)}</p>`:""}</div>`).join("") : `<div class="empty">Una línea al día basta. Lo que marques como "Solo yo" 🔒 nunca sale de tu móvil.</div>`}
  </div>
  ${new Date().getDay()!==0 ? resumenSemana() : ""}
  <div class="card es-privacidad"><b>🔒 Sobre lo privado</b><p>Lo que marcas como "Solo yo" se guarda únicamente en este móvil: ni ${y?otra(y):"la otra"} ni la nube pueden verlo. Si cambias de móvil o borras la app, eso privado se pierde.</p></div>`;
};

/* ---------- Integraciones ---------- */
(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const y = yoA(), r = y && reg(y, hoy());
    if(y && new Date().getDay()===0) a.push(["🌙","Es domingo: ya está vuestro resumen emocional de la semana","ir('estamos')"]);
    if(r && r.e!=null && r.e<=1) a.push(["🪫","Hoy tienes poca energía. En Tareas te dejo solo las pequeñitas 💛","ir('tareas')"]);
  }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bt = V.tareas;
  V.tareas = () => { let h = bt(); try{ const y = yoA(), r = y && reg(y, hoy());
    if(r && r.e!=null && r.e<=1){ const pend = S.tareas.filter(t=>!tareaHecha(t)&&(t.para==="Ambas"||t.para===y)).sort((a,b)=>a.puntos-b.puntos).slice(0,3);
      if(pend.length) h = `<div class="card es-bateria"><h2>🪫 Modo batería baja</h2><p class="muted" style="margin:0 0 8px">Hoy basta con una cosita. Empieza por la más pequeña:</p>${pend.map(t=>`<div class="item"><button class="check" onclick="completarTarea('${t.id}')"></button><b class="grow">${esc(t.titulo)}</b><span class="pill">+${t.puntos}⭐</span></div>`).join("")}<small class="muted">Lo demás puede esperar. Descansar también cuenta 🌙</small></div>` + h; } }catch(e){}
    return h; };
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('estamos')"><span>📈</span><b>Cómo estamos</b><small>${racha(yoA())>1?`🔥 ${racha(yoA())} días cuidándote`:"Ánimo, energía y diario"}</small></button>`);
  try{ if(vista==="estamos") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.es-home .es-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.es-per{display:flex;gap:10px;align-items:center;background:#fbf8fd;border-radius:18px;padding:10px;border:1.5px solid color-mix(in srgb,var(--c) 22%,transparent)}
.es-per b{display:block;font-family:Fredoka,system-ui}.es-per small{color:var(--muted);font-size:.74rem;display:block}
.es-cara{width:46px;height:46px;border-radius:16px;display:grid;place-items:center;font-size:1.6rem;flex:0 0 46px;box-shadow:inset 0 -3px 0 #0000001a}
.es-mini{display:flex;flex-direction:column;gap:3px;margin-top:4px}.es-mini span{display:flex;align-items:center;gap:4px;font-size:.72rem}
.es-mini i{flex:1;height:5px;border-radius:9px;background:#eee6f3;overflow:hidden;display:block}.es-mini i b{display:block;height:100%;border-radius:9px}
.es-linea{font-family:Caveat,cursive;font-size:1.2rem;margin-top:8px;line-height:1.2}
.es-racha{background:#fff1e6;color:#d0611b;font-weight:800;border-radius:999px;padding:3px 10px;font-size:.85rem}
.es-rapido{display:flex;justify-content:space-between;margin-top:12px;gap:6px}
.es-rapido button{flex:1;font-size:1.5rem;padding:8px 0;background:#fff;border:2px solid #f1ecf5;box-shadow:none;border-radius:14px;transition:transform .15s}
.es-rapido button.on{border-color:#f0508c;background:#fff0f5;transform:scale(1.08)}
.es-may{display:inline-block}.es-may::first-letter,.es-ck-top span::first-letter{text-transform:uppercase}.es-ck-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}.es-ck-top b{font-family:Fredoka,system-ui;font-size:1.3rem}.es-ck-top span{color:var(--muted);font-size:.8rem;display:inline-block}
.es-sec{padding:10px 0;border-bottom:1px solid #f3edf6}.es-sec:last-of-type{border:0}
.es-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.es-h h4{margin:0;font-size:.92rem}
.es-lock{flex:none;font-size:.72rem;padding:4px 10px;border-radius:999px;background:#eefaf3;color:#127a52;box-shadow:none;border:1px solid #c8eed9;white-space:nowrap}
.es-lock .b{display:none}.es-lock.priv{background:#1e1528;color:#fff;border-color:#1e1528}.es-lock.priv .a{display:none}.es-lock.priv .b{display:inline}
.es-solo{font-size:.72rem;color:var(--muted)}
.es-opc{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.es-opc button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 2px;background:#fbf8fd;border:2px solid transparent;box-shadow:none;border-radius:14px;color:var(--ink)}
.es-opc button span{font-size:1.45rem}.es-opc button small{font-size:.62rem;font-weight:700;color:var(--ink2)}
.es-opc button.on{border-color:#f0508c;background:#fff0f5}
.es-tags{display:flex;flex-wrap:wrap;gap:6px}.es-tags button{padding:6px 10px;font-size:.8rem;border-radius:999px;background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none}
.es-tags button.on{background:#7c5cff;color:#fff;border-color:#7c5cff}
.es-ck textarea{width:100%;box-sizing:border-box;border-radius:14px;border:1.5px solid #ece4f2;padding:10px;font:inherit;resize:vertical}
.es-secreto{background:#1e1528;color:#fff;border-radius:18px;padding:12px;margin-top:8px}.es-secreto .es-solo{color:#ffffffaa}.es-secreto textarea{background:#2b2138;border-color:#3d3150;color:#fff}
.es-top{display:flex;gap:10px;margin-bottom:10px}
.es-hoy{flex:1;display:flex;gap:8px;background:radial-gradient(130% 120% at 0 0,#ffe0e8,#efe6ff);border-radius:22px;padding:12px;justify-content:space-around}
.es-hoy>div{display:flex;flex-direction:column;align-items:center}.es-hoy .e{font-size:2rem;width:54px;height:54px;display:grid;place-items:center;background:#fff;border-radius:18px;box-shadow:0 6px 14px #1e152814;border:2px solid var(--c)}
.es-hoy b{font-size:.8rem;margin-top:4px}
.es-rachas{display:flex;flex-direction:column;gap:8px}.es-rachas>div{background:#fff;border-radius:16px;padding:8px 12px;box-shadow:var(--sombra);text-align:center;flex:1;display:flex;flex-direction:column;justify-content:center}
.es-rachas b{font-family:Fredoka,system-ui;font-size:1.15rem}.es-rachas small{font-size:.66rem;color:var(--muted)}
.es-cta{width:100%;margin-bottom:12px;padding:14px;font-size:1rem}
.es-seg{display:inline-flex;background:#f4eff8;border-radius:999px;padding:3px}.es-seg button{background:none;box-shadow:none;color:var(--ink2);padding:5px 12px;font-size:.8rem;border-radius:999px}.es-seg button.on{background:#fff;color:var(--ink);box-shadow:0 2px 6px #1e152818}
.es-seg2{margin:10px 0 4px}
.es-graf{width:100%;height:auto;display:block}.es-ax{font:700 9px "Plus Jakarta Sans",system-ui;fill:#a397ad}
.es-ln{stroke-dasharray:900;stroke-dashoffset:900;animation:es-dibuja 1.1s ease-out forwards}@keyframes es-dibuja{to{stroke-dashoffset:0}}
.es-ley{display:flex;gap:14px;justify-content:center;font-size:.74rem;color:var(--muted);margin-top:6px;flex-wrap:wrap}.es-ley .pt{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
.es-semh,.es-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.es-semh{margin:10px 0 4px;text-align:center;font-size:.68rem;font-weight:800;color:var(--muted)}
.es-c{aspect-ratio:1;border-radius:10px;border:0;padding:0;box-shadow:none;position:relative;background:linear-gradient(135deg,var(--a) 0 50%,var(--b) 50% 100%);animation:es-pop .35s backwards}
.es-c:nth-child(7n+2){animation-delay:.03s}.es-c:nth-child(7n+3){animation-delay:.06s}.es-c:nth-child(7n+4){animation-delay:.09s}.es-c:nth-child(7n+5){animation-delay:.12s}.es-c:nth-child(7n+6){animation-delay:.15s}.es-c:nth-child(7n){animation-delay:.18s}
@keyframes es-pop{from{transform:scale(.6);opacity:0}}
.es-c small{position:absolute;top:2px;left:4px;font-size:.6rem;font-weight:800;color:#1e1528aa}
.es-c.hoy{outline:2.5px solid #1e1528;outline-offset:1px}.es-c.fut{opacity:.35}.es-c.vacia{background:none;animation:none}
.es-mitad i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;margin-right:4px;background:linear-gradient(135deg,var(--a) 0 50%,var(--b) 50% 100%)}
.es-escala{display:flex;justify-content:center;gap:8px;margin-top:6px;font-size:.8rem}.es-escala i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:2px;vertical-align:middle}
.es-pat-p{border-left:4px solid var(--c);padding:2px 0 2px 10px;margin:8px 0}.es-pat-p p{margin:4px 0;font-size:.88rem}
.es-entrada{border-left:4px solid var(--c);padding:6px 10px;margin:8px 0;background:#fbf8fd;border-radius:0 12px 12px 0;cursor:pointer}
.es-entrada small{color:var(--muted);font-size:.7rem;text-transform:capitalize}.es-entrada p{margin:2px 0;font-family:Caveat,cursive;font-size:1.2rem;line-height:1.2}
.es-sec2{color:#5a4a6b;opacity:.9}
.es-rs{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:.86rem}.es-rs b{width:42px}.es-rs-e{font-size:1.5rem}
.es-msg{font-family:"Instrument Serif",serif;font-size:1.15rem;font-style:italic;margin:10px 0 0}
.es-resumen.domingo{background:linear-gradient(160deg,#2b1f45,#1e1528);color:#fff}.es-resumen.domingo h2{color:#fff}.es-resumen.domingo .muted{color:#ffffffaa}
.es-dia{padding:10px 0;border-bottom:1px solid #f3edf6}.es-dia b{display:block;margin-bottom:3px}.es-d{margin:6px 0 0;font-family:Caveat,cursive;font-size:1.25rem}
.es-tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.es-tg span{font-size:.74rem;background:#f4eff8;border-radius:999px;padding:2px 8px}
.es-candado{font-size:.75rem}
.es-compartido .es-dia{border-left:4px solid var(--c,#eee);padding:10px 12px;margin:10px 0;background:var(--bg);border-radius:14px}
.es-compartido .es-dia>div{font-size:.9rem;margin:3px 0}
.es-compartido .es-vacio{display:flex;flex-direction:column;gap:2px}
.es-nav-dia{display:flex;align-items:center;justify-content:space-between;margin:10px 0 2px;background:var(--bg);border-radius:12px;padding:2px}
.es-nav-dia button{font-size:1.3rem;padding:4px 14px}.es-nav-dia button:disabled{opacity:.3}
.es-verO{width:100%;margin-top:8px;background:#fff0f5;color:var(--pink-d);box-shadow:none;border:1px solid #ffd1e0;font-size:.85rem;padding:9px 12px;text-align:left}
html.oscuro .es-verO{background:#3a1d2b;border-color:#5a2d42;color:#ffb3cc}
.es-privacidad{background:#fbf8fd;font-size:.84rem}.es-privacidad p{margin:6px 0 0;color:var(--ink2)}
.es-bateria{background:linear-gradient(160deg,#fff7e8,#fff);border:1.5px solid #ffe2b0}

.es-ck2{position:relative}
.es-pasos{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 12px;padding-bottom:8px}
.es-pasos>button{background:none;box-shadow:none;border:0;padding:4px 0;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--muted);opacity:.65;transition:opacity .2s,transform .2s}
.es-pasos>button span{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-size:1.1rem;background:#f5f0fa;transition:background .25s,transform .25s}
.es-pasos>button small{font-size:.6rem;font-weight:700;line-height:1.1;text-align:center}
.es-pasos>button.on{opacity:1;color:var(--ink)}.es-pasos>button.on span{background:linear-gradient(135deg,#ff7a8a,#7c5cff);transform:scale(1.12);box-shadow:0 6px 14px #7c5cff44}
.es-pasos>button.ok{opacity:1}.es-pasos>button.ok span{background:#e3f7ee}
.es-barra{position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:9px;background:#f1ecf6;overflow:hidden}.es-barra b{display:block;height:100%;width:20%;background:linear-gradient(90deg,#ff7a8a,#7c5cff);transition:width .45s cubic-bezier(.3,1.3,.5,1)}
.es-pags{display:grid;grid-template-columns:minmax(0,1fr);overflow-x:clip}.es-pag{grid-area:1/1;opacity:0;visibility:hidden;transform:translateX(30px);transition:opacity .3s,transform .35s cubic-bezier(.2,.9,.3,1),visibility 0s .35s;pointer-events:none}
.es-pag.antes{transform:translateX(-30px)}.es-pag.on{opacity:1;visibility:visible;transform:none;transition:opacity .3s,transform .35s cubic-bezier(.2,.9,.3,1);pointer-events:auto}
.es-tags.es-emo button,.es-tags.es-cue button,.es-tags.es-nec button{transition:transform .15s,background .2s}.es-tags button.on{animation:es-pop .25s}@keyframes es-pop{50%{transform:scale(1.1)}}
.es-horas{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:.85rem;font-weight:700}.es-horas input{flex:1;accent-color:#7c5cff}.es-horas b{min-width:46px;text-align:right;font-family:Fredoka,system-ui;color:#7c5cff}
.es-nota{display:block;color:var(--muted);font-size:.74rem;margin-top:6px}
.es-gra{width:100%;box-sizing:border-box;margin-top:6px}
.es-necO{margin-top:10px;border-radius:16px;padding:10px 12px;background:linear-gradient(135deg,#fff0f5,#f1ecff);border:1.5px solid #f6d3e1}.es-necO b{display:block;font-size:.9rem}
.es-necO div{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.es-necO span{background:#fff;border-radius:999px;padding:3px 9px;font-size:.78rem;font-weight:700}.es-necO small{color:#127a52;font-weight:700}
.es-grO{margin-top:8px;font-family:Caveat,cursive;font-size:1.2rem;line-height:1.2;background:#fffaf0;border-radius:14px;padding:8px 10px}
.es-gr{display:flex;flex-direction:column;gap:2px;font-size:.85rem;margin-top:4px}
.es-conc-p{border-left:4px solid var(--c);padding-left:10px;margin-top:12px}.es-conc-p>b{font-family:Fredoka,system-ui;color:var(--c)}
.es-conc-i{display:flex;gap:10px;align-items:flex-start;margin-top:6px;animation:es-entra .4s both}.es-conc-i span{font-size:1.2rem;width:34px;height:34px;border-radius:12px;background:#f6f1fb;display:grid;place-items:center;flex:none}.es-conc-i p{margin:0;font-size:.86rem;line-height:1.35}
.es-conc-i:nth-child(3){animation-delay:.06s}.es-conc-i:nth-child(4){animation-delay:.12s}.es-conc-i:nth-child(5){animation-delay:.18s}@keyframes es-entra{from{opacity:0;transform:translateY(8px)}}
.es-seg2{flex-wrap:wrap}
.es-ck2 .es-nav{position:sticky;bottom:-22px;margin:12px -22px -22px!important;padding:10px 22px 16px;background:linear-gradient(transparent,var(--card,#fff) 30%);z-index:3}.es-ck2 .es-nav button{white-space:nowrap;padding:10px 11px;font-size:.86rem;flex:none}
`; document.head.appendChild(st);
})();
