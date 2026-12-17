/* =====================================================================
   Vachi · Juegos de pareja entre los dos móviles
   - Cada paso de ¿Cuánto me conoces?, ¿Quién es más probable?, Dibuja y
     adivina y Verdad o reto avisa a la otra (notificación + aviso dentro
     de la app) y la deja responder desde su móvil.
   - ¿Cuánto me conoces?: preguntas y escribes tu respuesta secreta → a la
     otra le llega, responde → tú dices si es correcta o no → le llega el
     resultado.
   - Verdad o reto: sacas una carta y se la mandas; ella responde (verdad)
     o la cumple (reto) desde su móvil y tú lo das por bueno.
   - "Te toca": tarjeta arriba en Juegos, globito sobre la barra de abajo
     y aviso cuando llega algo nuevo de la otra.
   ===================================================================== */
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const otraDe = p => p==="Vale" ? "Achi" : "Vale";
const av = (para, t, c, v, tag) => { try{ window.avisarA && window.avisarA(para, t, c, "./?v="+(v||"juegos"), tag||"juegos"); }catch(e){} };
const vVR = () => (S.vretos = S.vretos || []);
const sonar = t => { try{ typeof VSonido==="function" && VSonido(t); }catch(e){} };
const corta = (t, n=60) => { t = String(t||""); return t.length>n ? t.slice(0,n-1)+"…" : t; };

/* ---------- ¿Qué me toca? ---------- */
function pendientes(){
  const y = yoA(); if(!y) return [];
  const o = otraDe(y), out = [];
  (S.rondas||[]).forEach(r=>{
    if(r.estado==="cerrada") return;
    if(r.tipo==="conoces"){
      if(r.estado==="respondiendo" && r.sobre===y) out.push({ id:"r"+r.id+r.estado, ico:"🧠", juego:"¿Cuánto me conoces?", txt:"Escribe tu respuesta secreta", v:"juegos", ancla:"rd-"+r.id });
      if(r.estado==="adivinando" && r.sobre!==y) out.push({ id:"r"+r.id+r.estado, ico:"🧠", juego:"¿Cuánto me conoces?", txt:`${r.sobre} te pregunta: ${corta(r.pregunta)}`, v:"juegos", ancla:"rd-"+r.id });
      if(r.estado==="juzgando" && r.sobre===y) out.push({ id:"r"+r.id+r.estado, ico:"✅", juego:"¿Cuánto me conoces?", txt:`${o} ha respondido. ¿Es correcta?`, v:"juegos", ancla:"rd-"+r.id });
    } else if(!(r.votos||{})[y]) out.push({ id:"r"+r.id+"v", ico:"🤔", juego:"¿Quién es más probable?", txt:corta(r.pregunta), v:"juegos", ancla:"rd-"+r.id });
  });
  const sen = (S.senala||[]).find(r=>!r.cerrada);
  if(sen && (sen.votos||{})[o] && !(sen.votos||{})[y]) out.push({ id:"s"+sen.id, ico:"👉", juego:"¿Quién es más probable?", txt:`${o} ya ha señalado: ${corta(sen.frase,50)}`, v:"senala" });
  (S.dibujos||[]).forEach(d=>{ if(d.estado==="adivinar" && d.de!==y) out.push({ id:"d"+d.id, ico:"🎨", juego:"Dibuja y adivina", txt:`${d.de} te ha dibujado algo`, v:"dibujo" }); });
  vVR().forEach(r=>{
    if(r.para===y && r.estado==="enviada") out.push({ id:"vr"+r.id+r.estado, ico:r.tipo==="verdad"?"💬":"🔥", juego:"Verdad o reto", txt:`${r.de} te manda un${r.tipo==="verdad"?"a verdad":" reto"}`, accion:`VRver('${r.id}')` });
    if(r.de===y && (r.estado==="respondida"||r.estado==="rajada")) out.push({ id:"vr"+r.id+r.estado, ico:"🃏", juego:"Verdad o reto", txt: r.estado==="rajada" ? `${r.para} se ha rajado 🙈` : `${r.para} ha ${r.tipo==="verdad"?"respondido":"cumplido el reto"}`, accion:`VRver('${r.id}')` });
  });
  try{ if(window.valesPendientes) out.push(...valesPendientes()); }catch(e){}
  return out;
}
window.turnosPendientes = pendientes;
function irA(t){
  if(t.accion){ try{ (new Function(t.accion))(); }catch(e){} return; }
  if(vista!==t.v){ ir(t.v); }
  if(t.ancla) setTimeout(()=>{ const el = document.getElementById(t.ancla); if(el){ el.scrollIntoView({behavior:"smooth", block:"center"}); el.classList.add("tu-brilla"); setTimeout(()=>el.classList.remove("tu-brilla"),1800); el.querySelector("input")?.focus({preventScroll:true}); } }, 120);
}
window.TUir = i => { const t = pendientes()[i]; if(t) irA(t); };

/* ---------- ¿Cuánto me conoces?: pregunta + respuesta secreta en un paso ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const nr = window.nuevaRonda;
  window.nuevaRonda = function(tipo){
    if(tipo!=="conoces") return nr(tipo);
    if(!yo){ elegirPersona(); return; }
    const usadas = new Set((S.rondas||[]).map(r=>r.pregunta)), libres = PREG_CONOCES.filter(p=>!usadas.has(p));
    const banco = libres.length ? libres : PREG_CONOCES, sug = banco[Math.floor(Math.random()*banco.length)];
    abrir(`<h3>🧠 ¿Cuánto me conoces?</h3>
      <p class="muted" style="margin-top:0">Pregunta algo sobre ti. ${esc(otra(yo))} lo recibe en su móvil, responde, y tú dices si ha acertado.</p>
      <label>La pregunta</label><textarea id="rPreg">${esc(sug)}</textarea>
      <label>Tu respuesta secreta 🤫 <small class="muted">(${esc(otra(yo))} no la ve hasta responder)</small></label><input id="rSecreta" placeholder="Lo que tú responderías">
      <div class="row" style="margin-top:12px"><button class="sec" onclick="cerrar();nuevaRonda('conoces')">Otra 🔄</button><span class="grow"></span><button onclick="TUcrearConoces()">Enviar a ${esc(otra(yo))} 📲</button></div>`,
      d=>setTimeout(()=>d.querySelector("#rSecreta")?.focus(),60));
  };
  window.TUcrearConoces = ()=>{
    const pregunta = $("#rPreg").value.trim(), sec = $("#rSecreta").value.trim();
    if(!pregunta) return; if(!sec){ toast("Escribe tu respuesta secreta 🤫"); $("#rSecreta").focus(); return; }
    const r = { id:uid(), tipo:"conoces", pregunta, fecha:new Date().toISOString(), sobre:yo, respuesta:sec, estado:"adivinando" };
    S.rondas.unshift(r); S.rondas = S.rondas.slice(0,40);
    cerrar(); vista = "juegos"; guardar(); sonar("envio");
    toast(`📲 Enviada a ${otra(yo)}. Te avisamos cuando responda`);
    av(otra(yo), "🧠 ¿Cuánto me conoces?", `${yo} te pregunta: ${corta(pregunta,90)}`, "juegos", "conoces-"+r.id);
  };
  // avisos en cada paso de las rondas que ya existían
  const env = (n, fn) => { const o = window[n]; if(typeof o!=="function") return; window[n] = function(...a){ const r = (S.rondas||[]).find(x=>x.id===a[0]); const antes = r && JSON.stringify(r); const res = o.apply(this, a); try{ const d = (S.rondas||[]).find(x=>x.id===a[0]); if(d && JSON.stringify(d)!==antes) fn(d, ...a.slice(1)); }catch(e){} return res; }; };
  env("responderRonda", r=>{ sonar("envio"); av(otra(r.sobre), "🧠 ¿Cuánto me conoces?", `${r.sobre} te pregunta: ${corta(r.pregunta,90)}`, "juegos", "conoces-"+r.id); });
  env("adivinarRonda", r=>{ sonar("envio"); toast(`📲 Enviado. ${r.sobre} dirá si has acertado`); av(r.sobre, "🧠 ¡Ya ha respondido!", `${otra(r.sobre)} dice: "${corta(r.adivinanza,60)}". ¿Es correcta?`, "juegos", "conoces-"+r.id); });
  env("juzgarRonda", (r, ok)=>{ sonar(ok?"exito":"suave"); if(ok && typeof confeti==="function") confeti(); av(otra(r.sobre), ok?"🎉 ¡Has acertado!":"😅 Casi…", ok?`${r.sobre} dice que sí: +10🪙 para ti`:`${r.sobre} respondió: "${corta(r.respuesta,60)}"`, "juegos", "conoces-"+r.id); });
  env("votarRonda", r=>{ const y = yoA(), o = otraDe(y); sonar("toque");
    if(r.estado==="cerrada") av(o, "🤔 ¡Resultado!", r.votos.Vale===r.votos.Achi?"💞 ¡Habéis pensado lo mismo!":"🙈 No habéis coincidido. Mira quién señaló a quién", "juegos", "probable-"+r.id);
    else av(o, "🤔 ¿Quién es más probable?", `${y} ya ha votado: ${corta(r.pregunta,70)}. ¡Te toca!`, "juegos", "probable-"+r.id); });
  // ¿Quién es más probable? (del listado clásico) también avisa al crearla
  const cr = window.crearRonda; window.crearRonda = function(tipo){ const n = (S.rondas||[]).length; const res = cr.apply(this, arguments);
    const r = (S.rondas||[])[0]; if(tipo==="probable" && r && (S.rondas||[]).length>n) av(otra(yo), "🤔 ¿Quién es más probable?", `${yo} pregunta: ${corta(r.pregunta,80)}`, "juegos", "probable-"+r.id); return res; };

  /* ---------- Verdad o reto entre los dos móviles ---------- */
  window.cartaVerdadReto = function(){
    if(!yo){ elegirPersona(); return; }
    const [tipo, txt] = CARTAS[Math.floor(Math.random()*CARTAS.length)];
    window._vrCarta = { tipo, txt };
    abrir(`<div class="focus"><div class="carta ${tipo} tu-carta"><small>${tipo==="verdad"?"VERDAD":"RETO"}</small><div>${esc(txt)}</div></div>
      <div class="tu-vr-b"><button onclick="VRenviar()">📲 Mandársela a ${esc(otra(yo))}</button>
      <div class="row" style="gap:8px"><button class="sec grow" onclick="cartaVerdadReto()">🔄 Otra carta</button><button class="ghost grow" onclick="cerrar();darPuntos(yo,3,'Verdad o reto','juego');guardar()">Juntas aquí +3🪙</button></div></div></div>`);
  };
  window.VRenviar = ()=>{
    const c = window._vrCarta; if(!c) return; const o = otra(yo);
    const r = { id:uid(), de:yo, para:o, tipo:c.tipo, txt:c.txt, estado:"enviada", fecha:new Date().toISOString() };
    vVR().unshift(r); S.vretos = vVR().slice(0,30);
    cerrar(); guardar(); sonar("envio"); toast(`📲 ${c.tipo==="verdad"?"Verdad":"Reto"} enviado a ${o}`);
    av(o, c.tipo==="verdad"?"💬 ¡Verdad!":"🔥 ¡Reto!", `${yo} te manda: ${corta(c.txt,90)}`, "juegos", "vr-"+r.id);
    if(vista==="juegos") pintar();
  };
  window.VRver = id => {
    const r = vVR().find(x=>x.id===id); if(!r) return; const y = yoA();
    const carta = `<div class="carta ${r.tipo} tu-carta"><small>${r.tipo==="verdad"?"VERDAD":"RETO"} · de ${esc(r.de)} para ${esc(r.para)}</small><div>${esc(r.txt)}</div></div>`;
    let pie = "";
    if(r.estado==="enviada" && r.para===y){
      pie = r.tipo==="verdad"
        ? `<label>Tu respuesta</label><textarea id="vrResp" placeholder="Con sinceridad 💗"></textarea><div class="row" style="margin-top:10px;gap:8px"><button class="ghost" onclick="VRresponder('${id}',true)">Me rajo 🙈</button><span class="grow"></span><button onclick="VRresponder('${id}')">Enviar 📲</button></div>`
        : `<p class="muted" style="text-align:center">Cuando lo cumplas, avísala. Si quieres, añade una nota.</p><input id="vrResp" placeholder="Nota (opcional)"><div class="row" style="margin-top:10px;gap:8px"><button class="ghost" onclick="VRresponder('${id}',true)">Me rajo 🙈</button><span class="grow"></span><button onclick="VRresponder('${id}')">¡Hecho! ✅</button></div>`;
    } else if(r.estado==="enviada") pie = `<p class="muted" style="text-align:center">⏳ Esperando a que ${esc(r.para)} ${r.tipo==="verdad"?"responda":"lo cumpla"}…</p>`;
    else if(r.estado==="respondida"){
      pie = `<div class="tu-resp"><small>${esc(r.para)} ${r.tipo==="verdad"?"respondió":"dice que lo ha cumplido"}</small><b>${esc(r.resp || (r.tipo==="reto"?"¡Hecho! ✅":""))}</b></div>
        ${r.de===y ? `<div class="row" style="margin-top:10px;gap:8px"><button class="ghost grow" onclick="VRcerrar('${id}',false)">Mmm… no cuela 😏</button><button class="grow" onclick="VRcerrar('${id}',true)">¡Vale! +${r.tipo==="verdad"?3:5}🪙 para ${esc(r.para)}</button></div>` : `<p class="muted" style="text-align:center">⏳ ${esc(r.de)} lo tiene que dar por bueno…</p>`}`;
    } else if(r.estado==="rajada"){
      pie = `<div class="tu-resp"><b>🙈 ${esc(r.para)} se ha rajado</b></div>${r.de===y?`<div class="row" style="margin-top:10px"><button class="grow" onclick="VRcerrar('${id}',false)">Vale, te lo perdono 😘</button></div>`:""}`;
    } else pie = `<div class="tu-resp"><b>${r.ok?`✅ ¡Superado! +${r.tipo==="verdad"?3:5}🪙 para ${esc(r.para)}`:"Cerrada"}</b>${r.resp?`<small style="margin-top:6px">${esc(r.resp)}</small>`:""}</div>`;
    abrir(`<div class="focus">${carta}${pie}</div>`);
  };
  window.VRresponder = (id, rajo)=>{
    const r = vVR().find(x=>x.id===id); if(!r) return; const v = ($("#vrResp")||{}).value?.trim() || "";
    if(!rajo && r.tipo==="verdad" && !v){ toast("Escribe tu respuesta 💬"); return; }
    r.resp = v; r.estado = rajo ? "rajada" : "respondida"; r.en2 = new Date().toISOString();
    cerrar(); guardar(); sonar(rajo?"suave":"envio"); toast(rajo?"🙈 Avisada":`📲 Enviado a ${r.de}`);
    av(r.de, rajo?"🙈 ¡Se ha rajado!":(r.tipo==="verdad"?"💬 ¡Te ha respondido!":"🔥 ¡Reto cumplido!"), rajo?`${r.para} no se ha atrevido con: ${corta(r.txt,60)}`:(r.tipo==="verdad"?`${r.para}: "${corta(v,80)}"`:`${r.para} dice que ya lo ha hecho. ¿Lo das por bueno?`), "juegos", "vr-"+r.id);
    if(vista==="juegos") pintar();
  };
  window.VRcerrar = (id, ok)=>{
    const r = vVR().find(x=>x.id===id); if(!r) return;
    r.estado = "cerrada"; r.ok = !!ok;
    if(ok){ darPuntos(r.para, r.tipo==="verdad"?3:5, `Verdad o reto: ${r.tipo}`, "juego"); typeof confeti==="function" && confeti(); }
    cerrar(); guardar(); sonar(ok?"exito":"suave");
    av(r.para, ok?"🎉 ¡Dado por bueno!":"😏 No ha colado", ok?`+${r.tipo==="verdad"?3:5}🪙 para ti en Verdad o reto`:`${r.de} quiere otra prueba 😏`, "juegos", "vr-"+r.id);
    if(vista==="juegos") pintar();
  };

  /* ---------- Juegos: "Te toca" arriba, anclas en las rondas y Verdad o reto ---------- */
  const bj = V.juegos;
  V.juegos = ()=>{
    let h = bj();
    // ancla en cada ronda para poder ir directa desde el aviso
    (S.rondas||[]).forEach(r=>{ const pq = `<div class="pregunta">${esc(r.pregunta)}</div>`; const i = h.indexOf(pq); if(i<0) return; const j = h.lastIndexOf('<div class="ronda', i); if(j>=0 && !h.slice(j, i).includes("id=")) h = h.slice(0,j) + `<div id="rd-${r.id}" ` + h.slice(j+5); });
    const ps = pendientes(), y = yoA();
    const toca = ps.length ? `<div class="card tu-toca"><h2>🔔 Te toca ${ps.length>1?`(${ps.length})`:""}</h2>${ps.map((t,i)=>`<button class="tu-fila" onclick="TUir(${i})"><span>${t.ico}</span><div><small>${esc(t.juego)}</small><b>${esc(t.txt)}</b></div><i>›</i></button>`).join("")}</div>` : "";
    const vr = vVR().filter(r=>r.estado!=="cerrada" || (Date.now()-new Date(r.fecha).getTime() < 3*864e5)).slice(0,6);
    const vrH = vr.length ? `<div class="card"><h2>🃏 Verdad o reto</h2>${vr.map(r=>{ const est = r.estado==="enviada" ? (r.para===y?"¡Te toca!":`Esperando a ${r.para}`) : r.estado==="respondida" ? (r.de===y?"¿Lo das por bueno?":`Esperando a ${r.de}`) : r.estado==="rajada" ? "🙈 Se rajó" : r.ok ? "✅ Superado" : "Cerrada";
      return `<button class="tu-fila" onclick="VRver('${r.id}')"><span>${r.tipo==="verdad"?"💬":"🔥"}</span><div><small>${esc(r.de)} → ${esc(r.para)} · ${est}</small><b>${esc(corta(r.txt,70))}</b></div><i>›</i></button>`; }).join("")}</div>` : "";
    const k = h.indexOf('<div class="card hero">');
    h = k>=0 ? h.slice(0,k) + toca + h.slice(k) : toca + h;
    const m = h.indexOf('<div class="card"><h2>Rondas en juego');
    return m>=0 ? h.slice(0,m) + vrH + h.slice(m) : h + vrH;
  };
  // textos de las casillas: ahora se juega desde los dos móviles
  const bj2 = V.juegos;
  V.juegos = ()=>bj2().replace("Respondes sobre ti y ella adivina", "Pregúntale y ella responde desde su móvil").replace("Una carta al azar", "Mándale una carta a su móvil");

  // Más → la casilla de Juegos muestra si te toca algo
  const bm = V.mas;
  if(bm) V.mas = ()=>{ const n = pendientes().length; let h = bm(); if(!n) return h;
    return h.replace(/(<button class="tile" onclick="ir\('juegos'\)">)/, `$1<em class="tu-badge">${n}</em>`); };
});

/* ---------- Globito "te toca" y aviso cuando llega algo nuevo ---------- */
let vistos = null, primera = true;
function revisar(){
  const y = yoA(); if(!y || typeof S==="undefined") return;
  const ps = pendientes();
  const ids = new Set(ps.map(t=>t.id));
  try{ if(!vistos) vistos = new Set(JSON.parse(sessionStorage.getItem("vachi-turnos")||"[]")); }catch(e){ vistos = new Set(); }
  // resultados que ha decidido la otra (solo un aviso dentro de la app)
  const o = otraDe(y);
  (S.rondas||[]).forEach(r=>{ if(r.tipo==="conoces" && r.estado==="cerrada" && r.sobre===o) ps.push({ id:"fin"+r.id, ico:r.correcto?"🎉":"😅", juego:"¿Cuánto me conoces?", txt:r.correcto?`${o} dice que has acertado: +10🪙`:`${o} respondió: ${corta(r.respuesta,40)}`, aviso:1 }); });
  vVR().forEach(r=>{ if(r.para===y && r.estado==="cerrada") ps.push({ id:"fin"+r.id, ico:r.ok?"🎉":"😏", juego:"Verdad o reto", txt:r.ok?`${o} lo da por bueno: +${r.tipo==="verdad"?3:5}🪙`:`${o} dice que no cuela 😏`, aviso:1 }); });
  const nuevos = ps.filter(t=>!vistos.has(t.id));
  if(nuevos.length && !primera && !document.querySelector("dialog[open]") && !document.getElementById("pl")){
    const t = nuevos[0]; toast(`${t.ico} <b>${esc(t.juego)}</b><br><small>${esc(t.txt)}</small>`, 3500); sonar("envio");
  }
  nuevos.forEach(t=>vistos.add(t.id)); primera = false;
  try{ sessionStorage.setItem("vachi-turnos", JSON.stringify([...vistos].slice(-200))); }catch(e){}
  // globito sobre la barra de abajo (fuera de Juegos)
  for(let i=ps.length-1;i>=0;i--) if(ps[i].aviso) ps.splice(i,1);
  let g = document.getElementById("tuGlobo");
  const enJuego = ["juegos","senala","dibujo"].includes(vista);
  if(!ps.length || enJuego || document.getElementById("pl")){ g && g.remove(); return; }
  if(!g){ g = document.createElement("button"); g.id = "tuGlobo"; g.className = "tu-globo"; g.onclick = ()=>{ const p = pendientes(); if(p.length===1) irA(p[0]); else ir("juegos"); }; document.body.appendChild(g); }
  const t = ps[0], html = `<span>${t.ico}</span><b>${ps.length>1?`Te tocan ${ps.length} juegos`:`Te toca: ${esc(t.juego)}`}</b><i>Jugar ›</i>`;
  if(g.innerHTML!==html) g.innerHTML = html;
}
setInterval(revisar, 2500);
document.addEventListener("DOMContentLoaded", ()=>{ const pt = window.pintar; if(typeof pt==="function") window.pintar = function(){ const r = pt.apply(this, arguments); try{ if(!primera) revisar(); }catch(e){} return r; }; });
document.addEventListener("DOMContentLoaded", ()=>setTimeout(revisar, 1800));

document.head.insertAdjacentHTML("beforeend", `<style>
.tu-toca{background:linear-gradient(135deg,#fff3f8,#f3efff);border:2px solid #f6c6dc}
.tu-toca h2{margin-bottom:8px}
.tu-fila{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;color:var(--ink);border:1.5px solid #efe6f5;border-radius:16px;padding:10px 12px;margin-top:8px;box-shadow:none}
.tu-fila>span{font-size:1.5rem}.tu-fila>div{flex:1;min-width:0}.tu-fila small{display:block;color:var(--muted);font-size:.74rem;font-weight:700}
.tu-fila b{display:block;font-size:.92rem;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tu-fila i{font-style:normal;font-size:1.4rem;color:#F0508C}
.tu-brilla{animation:tu-brilla 1.6s ease}@keyframes tu-brilla{0%,60%{box-shadow:0 0 0 4px #F0508C88;border-radius:14px}100%{box-shadow:0 0 0 0 transparent}}
.tu-globo{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:8px;max-width:calc(100% - 32px);padding:9px 14px;border:0;border-radius:999px;color:#fff;background:linear-gradient(135deg,#F0508C,#7C5CFF);box-shadow:0 10px 26px rgba(124,92,255,.4);animation:tu-sube .5s cubic-bezier(.3,1.5,.5,1),tu-late 2.4s 1s ease-in-out infinite;white-space:nowrap}
.tu-globo span{font-size:1.15rem}.tu-globo b{font-size:.86rem;overflow:hidden;text-overflow:ellipsis}.tu-globo i{font-style:normal;font-size:.8rem;background:rgba(255,255,255,.25);border-radius:99px;padding:3px 9px}
@keyframes tu-sube{from{transform:translate(-50%,30px);opacity:0}}@keyframes tu-late{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-3px)}}
.tu-badge{position:absolute;top:8px;right:10px;min-width:22px;height:22px;border-radius:11px;background:#F0508C;color:#fff;font:700 12px/22px Fredoka,system-ui;font-style:normal;text-align:center;box-shadow:0 0 0 3px #fff;animation:tu-late2 1.4s infinite}
@keyframes tu-late2{50%{transform:scale(1.15)}}
.tile{position:relative}
.tu-carta{margin-bottom:12px}
.tu-vr-b{display:flex;flex-direction:column;gap:8px}.tu-vr-b>button{width:100%}
.tu-resp{background:#faf6fd;border-radius:16px;padding:12px;text-align:center}.tu-resp small{display:block;color:var(--muted)}.tu-resp b{display:block;font-size:1.05rem;margin-top:4px;white-space:pre-wrap}
</style>`);
})();
