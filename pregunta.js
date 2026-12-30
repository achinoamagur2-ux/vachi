/* =====================================================================
   Vachi · La pregunta del día
   Una pregunta al día, la misma para las dos. La respuesta de la otra
   se descubre cuando respondes tú. Cada una elige si su respuesta se
   comparte o se queda "solo para mí" 🔒 (eso vive solo en su móvil).
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), respuestas: {} });
})();
(function(){
const PREGUNTAS = [
"¿Cuál fue el primer momento en que pensaste «me gusta mucho»?","¿Qué pequeño gesto mío te hace sentir querida?","Si mañana no trabajáramos, ¿qué plan harías conmigo?","¿Qué canción te recuerda a nosotras?","¿Qué es lo más gracioso que nos ha pasado juntas?",
"¿Qué sitio del mundo te gustaría que descubriéramos juntas?","¿Qué te hizo sonreír hoy?","¿Qué es algo que admiras de mí y no te lo digo lo suficiente?","¿Cuál es tu recuerdo favorito de este año?","¿Qué comida te transporta a tu infancia?",
"¿Cómo sería nuestro domingo perfecto?","¿Qué costumbre nuestra te encanta?","¿Qué te gustaría aprender este año?","¿Qué te preocupa últimamente y no me has contado?","Si fuéramos un plato, ¿cuál seríamos?",
"¿Qué tres palabras nos describen como pareja?","¿Qué es algo que te da paz?","¿Qué película veríamos esta noche si eligieras tú?","¿Qué es lo que más echas de menos de tu infancia?","¿Qué es algo nuevo que te gustaría probar conmigo?",
"¿Cuál ha sido tu mayor logro del último mes?","¿Qué te hace sentir en casa?","¿Qué detalle de nuestra casa te encanta?","¿Qué superpoder elegirías para un día?","¿Qué es lo primero que te fijaste en mí?",
"¿Qué tradición te gustaría que tuviéramos?","¿Qué olor te recuerda a mí?","¿Qué te gustaría que hiciéramos más a menudo?","¿Qué te gustaría que hiciéramos menos?","¿Cuál es tu forma favorita de recibir cariño?",
"¿Qué sueño tienes para dentro de cinco años?","¿Qué te hace reír sin poder parar?","¿Qué serie volverías a ver desde el principio?","¿Qué palabra chilena o española te encanta?","¿Qué te gustaría que celebráramos este mes?",
"¿Cuál es el mejor regalo que te han hecho?","¿Qué cosa pequeña te alegra el día?","¿Qué cambiarías de nuestra rutina?","¿Qué viaje repetirías mañana mismo?","¿Qué te hace sentir orgullosa de nosotras?",
"¿Qué te gustaría que supiera de ti que quizá no sé?","¿Qué miedo has superado?","¿Qué plan barato y bonito podríamos hacer esta semana?","¿Cuál es tu momento favorito del día conmigo?","¿Qué estación del año eres y por qué?",
"¿Qué es lo más valiente que has hecho?","¿Qué frase mía repites sin darte cuenta?","¿Qué te gustaría cocinar juntas?","¿Qué recuerdo nuestro guardarías en una cápsula del tiempo?","¿Qué te relaja después de un día difícil?",
"Si pudiéramos vivir un año en otro país, ¿cuál sería?","¿Qué animal seríamos cada una?","¿Qué es lo que más valoras de nuestra relación?","¿Qué te gustaría agradecerme hoy?","¿Cuál es tu plan ideal de cita?",
"¿Qué te inspira?","¿Qué te gustaría que nuestra casa tuviera algún día?","¿Qué has aprendido de mí?","¿Qué canción pondrías para bailar en la cocina?","¿Qué es algo que te dé vergüenza y que te encante?",
"¿Qué es lo más bonito que te he dicho?","¿Qué es lo que más te cuesta pedir?","¿Qué harías con un día entero solo para ti?","¿Qué cosa te gustaría que hiciéramos antes de fin de año?","¿Cuál es tu desayuno perfecto?",
"¿Qué te hace sentir segura?","¿Qué costumbre de tu familia te gustaría mantener?","¿Qué personaje de ficción se parece a mí?","¿Qué te gustaría escuchar más a menudo?","¿Qué tres cosas meterías en la maleta para una isla desierta?",
"¿Qué recuerdas de nuestra primera cita?","¿Qué detalle de mí te parece adorable?","¿Qué te gustaría que hiciéramos cuando seamos viejitas?","¿Qué palabra describe tu semana?","¿Qué cosa te ha sorprendido de vivir juntas?",
"¿Qué te gustaría regalarte este año?","¿Cuál es tu lugar favorito de la ciudad?","¿Qué es algo que siempre te hace llorar?","¿Qué te gustaría que hiciera por ti esta semana?","¿Qué es lo mejor de los martes de cita?",
"¿Qué rasgo tuyo te gusta más?","¿Qué plato mío es tu favorito?","¿Qué te encantaría hacer en vacaciones sin plan?","¿Cuál es la mejor decisión que hemos tomado juntas?","¿Qué te dirías a ti misma de hace diez años?",
"¿Qué hobby te gustaría compartir conmigo?","¿Qué te gustaría organizar en casa?","¿Qué es lo más romántico que podríamos hacer sin gastar dinero?","¿Qué te hace sentir valorada?","¿Qué cosas te recargan las pilas?",
"¿Qué cumpleaños ha sido el mejor y por qué?","¿Qué playa, montaña o lago te gustaría ver conmigo?","¿Qué cosa de tu día te gustaría contarme y no tuviste tiempo?","Si escribiéramos un libro sobre nosotras, ¿cómo se llamaría?","¿Qué te gustaría mejorar de cómo discutimos?",
"¿Qué es algo que te hizo sentir querida esta semana?","¿Qué te gustaría plantar en casa?","¿Qué abrazo nuestro recuerdas especialmente?","¿Qué es lo que más te gusta de despertarte conmigo?","¿Qué meta de la app te hace más ilusión?",
"¿Qué te gustaría que nos regaláramos en nuestro aniversario?","¿Qué palabra hebrea o mapuche te gustaría aprender?","¿Qué te da energía por la mañana?","¿Qué sabor de helado eres hoy?","¿Qué te gustaría que recordáramos de este mes?",
"¿Qué es algo que te encanta y te da un poco de vergüenza admitir?","¿Qué pequeña aventura podemos hacer este fin de semana?","¿Qué te hace sentir libre?","¿Qué broma nuestra nadie más entendería?","¿Qué quieres que te diga cuando estés triste?",
"¿Qué te gustaría hacer por primera vez el año que viene?","¿Cuál es tu foto favorita de nosotras?","¿Qué te gustaría que nunca cambiara entre nosotras?","¿Qué estás esperando con ilusión?","¿Qué te diría tu yo de niña si nos viera ahora?"
];
const LPRIV = "vachi-respuestas-priv";
const COLOR = { Vale:"#7c5cff", Achi:"#f0508c" };
const REAC = ["❤️","😂","🥹","🔥","🤗"];
/* Orden fijo y barajado: el mismo para las dos */
const ORDEN = (()=>{ const a = PREGUNTAS.map((_,i)=>i); let s = 20241216; for(let i=a.length-1;i>0;i--){ s = (s*1103515245+12345)%2147483648; const j = s%(i+1); [a[i],a[j]] = [a[j],a[i]]; } return a; })();
const preguntaDe = f => { const n = Math.floor(new Date(f+"T12:00").getTime()/864e5); return PREGUNTAS[ORDEN[((n%ORDEN.length)+ORDEN.length)%ORDEN.length]]; };
window.PQde = preguntaDe;
const priv = () => { try{ return JSON.parse(localStorage.getItem(LPRIV)) || {}; }catch(e){ return {}; } };
const resp = (f,p) => ((S.respuestas||{})[f]||{})[p];
const yoA = () => { try{ return yo }catch(e){ return "" } };
const dia = off => { const d = new Date(hoy()+"T12:00"); d.setDate(d.getDate()+off); return fechaLocal(d); };

function racha(){ let off = PERSONAS.every(p=>resp(hoy(),p)) ? 0 : -1, n = 0; while(n<400 && PERSONAS.every(p=>resp(dia(off),p))){ n++; off--; } return n; }

/* Tarjeta de respuesta de una persona */
function tarjeta(f, p){
  const y = yoA(), r = resp(f,p), mia = p===y, yoResp = !!resp(f,y);
  let cuerpo;
  if(!r) cuerpo = `<p class="pq-vacio">${mia?"Aún no has respondido":"Aún no ha respondido"}</p>`;
  else if(!mia && !yoResp) cuerpo = `<p class="pq-oculta">🤫 Ya respondió. Responde tú para descubrirlo</p>`;
  else if(r.priv) cuerpo = mia ? `<p class="pq-t">${esc(priv()[f]||"")}</p><span class="pq-lock">🔒 Solo para ti</span>` : `<p class="pq-vacio">🔒 Se lo guardó para ella</p>`;
  else cuerpo = `<p class="pq-t">${esc(r.t)}</p>`;
  const reac = r && !r.priv && (mia || yoResp) ? `<div class="pq-reac">${mia ? (r.r?`<span>${esc(otra(p))} reaccionó ${r.r}</span>`:"") : REAC.map(e=>`<button class="${r.r===e?"on":""}" onclick="reaccionarPq('${f}','${p}','${e}')">${e}</button>`).join("")}</div>` : "";
  return `<div class="pq-card" style="--c:${COLOR[p]}"><b>${p}</b>${cuerpo}${reac}</div>`;
}

/* ---------- Vista ---------- */
V.pregunta = () => {
  const y = yoA(), f = hoy(), mia = y && resp(f,y), n = racha();
  const pasadas = [...Array(30)].map((_,i)=>dia(-i-1)).filter(d=>PERSONAS.some(p=>resp(d,p)));
  return `
  <div class="pq-hero"><small>La pregunta de hoy</small><h2>${esc(preguntaDe(f))}</h2>
    <div class="pq-meta">${n>1?`<span>🔥 ${n} días respondiendo juntas</span>`:""}<span>${new Date().toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</span></div></div>
  ${y?(mia?`<button class="sec es-cta" onclick="responderPq()">✏️ Cambiar mi respuesta</button>`:`<button class="es-cta" onclick="responderPq()">💬 Responder</button>`):""}
  <div class="pq-duo">${PERSONAS.map(p=>tarjeta(f,p)).join("")}</div>
  ${pasadas.length?`<div class="card"><h2>Preguntas anteriores</h2>${pasadas.map(d=>`<details class="pq-ant"><summary><small>${new Date(d+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric",month:"short"})}</small><b>${esc(preguntaDe(d))}</b></summary><div class="pq-duo">${PERSONAS.map(p=>tarjeta(d,p)).join("")}</div></details>`).join("")}</div>`:""}
  <div class="muted" style="text-align:center;font-size:.76rem;margin:4px 0 16px">Lo que marques "Solo para mí" 🔒 nunca sale de tu móvil.</div>`;
};

/* ---------- Responder ---------- */
window.responderPq = () => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const f = hoy(), r = resp(f,y), texto = r ? (r.priv ? priv()[f]||"" : r.t) : "";
  abrir(`<h3 style="margin-top:0">💬 ${esc(preguntaDe(f))}</h3>
    <textarea id="pqT" rows="4" maxlength="600" style="width:100%;box-sizing:border-box;border-radius:14px;border:1.5px solid #ece4f2;padding:10px;font:inherit" placeholder="Escribe lo que te salga…">${esc(texto)}</textarea>
    <div class="vj-tabs" style="margin-top:10px"><button type="button" class="${r&&r.priv?"":"on"}" data-p="0" onclick="VJest(this)">👀 Compartir con ${otra(y)}</button><button type="button" class="${r&&r.priv?"on":""}" data-p="1" onclick="VJest(this)">🔒 Solo para mí</button></div>
    <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarPq()">Guardar</button></div>`,
    d=>setTimeout(()=>d.querySelector("#pqT").focus(),60));
};
window.guardarPq = () => {
  const y = yoA(), f = hoy(), t = $("#pqT").value.trim(); if(!t){ toast("Escribe algo, aunque sea cortito 🙂"); return; }
  const esPriv = document.querySelector('.vj-tabs [data-p="1"]').classList.contains("on");
  S.respuestas = S.respuestas || {}; S.respuestas[f] = S.respuestas[f] || {};
  const nueva = !S.respuestas[f][y], antes = S.respuestas[f][y] || {};
  const P = priv();
  if(esPriv){ P[f] = t; S.respuestas[f][y] = {priv:1}; } else { delete P[f]; S.respuestas[f][y] = {t, ...(antes.r?{r:antes.r}:{})}; }
  Object.keys(P).forEach(k=>{ if(diasHasta(k) < -400) delete P[k]; }); localStorage.setItem(LPRIV, JSON.stringify(P));
  Object.keys(S.respuestas).forEach(k=>{ if(diasHasta(k) < -120) delete S.respuestas[k]; });
  if(nueva){ darPuntos(y, 3, "Respondió la pregunta del día 💬", "pregunta");
    if(typeof avisarA==="function") try{ avisarA(otra(y), "💬 Pregunta del día", `${y} ya respondió. ¿Y tú?`, "./?v=pregunta", "pregunta"); }catch(e){} }
  cerrar(); guardar();
  toast(resp(f,otra(y)) ? `✨ ¡Descubre lo que respondió ${otra(y)}!` : `Guardado 💕 Cuando ${otra(y)} responda, lo veréis las dos`, 3000);
};
window.reaccionarPq = (f, p, e) => { const r = resp(f,p); if(!r) return; r.r = r.r===e ? "" : e; guardar();
  if(r.r && typeof avisarA==="function") try{ avisarA(p, `${e} ${yoA()} reaccionó`, "A tu respuesta de la pregunta del día", "./?v=pregunta", "pregunta-r"); }catch(x){} };

/* ---------- Integración ---------- */
(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const y = yoA(); if(y && !resp(hoy(),y)){ if(resp(hoy(),otra(y))) a.unshift(["💬",`${otra(y)} ya respondió la pregunta del día. ¿Y tú?`,"ir('pregunta')"]);
    else if(new Date().getHours()>=17) a.push(["💬",`Pregunta del día: ${preguntaDe(hoy())}`,"ir('pregunta')"]); } }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('pregunta')"><span>💬</span><b>Pregunta del día</b><small>${racha()>1?`🔥 ${racha()} días seguidos`:"Una al día, para las dos"}</small></button>`);
  try{ if(vista==="pregunta") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.pq-hero{background:radial-gradient(130% 140% at 100% 0,#3b2a55,#1e1528);color:#fff;border-radius:26px;padding:22px 18px;margin-bottom:12px;position:relative;overflow:hidden}
.pq-hero::before{content:"“";position:absolute;right:14px;top:-26px;font:160px "Instrument Serif",serif;color:#ffffff14}
.pq-hero small{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:#ffb3c6}
.pq-hero h2{font-family:"Instrument Serif",serif;font-weight:400;font-size:1.75rem;line-height:1.15;margin:8px 0 12px;color:#fff;text-transform:none;letter-spacing:0}
.pq-meta{display:flex;gap:10px;flex-wrap:wrap;font-size:.76rem;opacity:.8}.pq-meta span:last-child{display:inline-block}.pq-meta span:last-child::first-letter{text-transform:uppercase}
.pq-duo{display:grid;gap:10px;margin-bottom:12px}
.pq-card{background:#fff;border-radius:20px;padding:12px 14px;box-shadow:var(--sombra);border-left:5px solid var(--c)}
.pq-card>b{color:var(--c);font-family:Fredoka,system-ui}
.pq-t{font-family:Caveat,cursive;font-size:1.35rem;line-height:1.2;margin:4px 0}
.pq-vacio{color:var(--muted);margin:4px 0;font-size:.88rem}
.pq-oculta{margin:6px 0;padding:10px;border-radius:12px;background:repeating-linear-gradient(-45deg,#f4eff8 0 8px,#ece4f3 8px 16px);font-weight:700;font-size:.86rem;text-align:center}
.pq-lock{font-size:.72rem;color:var(--muted)}
.pq-reac{display:flex;gap:4px;margin-top:6px;font-size:.78rem;color:var(--muted)}.pq-reac button{background:#fbf8fd;box-shadow:none;padding:4px 8px;border-radius:999px;font-size:1rem;border:1.5px solid transparent}.pq-reac button.on{border-color:#f0508c;background:#fff0f5}
.pq-ant{border-bottom:1px solid #f3edf6;padding:8px 0}.pq-ant summary{cursor:pointer;list-style:none}.pq-ant summary small{display:block;color:var(--muted);font-size:.7rem;text-transform:capitalize}.pq-ant summary b{font-size:.92rem}
.pq-ant .pq-duo{margin:8px 0 0}
`; document.head.appendChild(st);
})();
