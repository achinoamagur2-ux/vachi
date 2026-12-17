/* =====================================================================
   Vachi · Teletrabajo juntas (modo concentración)
   Una pone un temporizador (25 min, 1 hora…) y la app se queda en una
   pantalla de concentración hasta que acaba. La mascota de la otra la
   vigila con caras distintas: vigilando con lupa, señalando, con café,
   sospechando, orgullosa… y enfadada si se escapa de la app.
   Se puede empezar sola o juntas (la otra se une con el mismo final).
   Si una se escapa más de 15 s, la otra se entera.
   Una web no puede bloquear el móvil: bloquea Vachi (botón atrás
   incluido), mantiene la pantalla encendida y cuenta las escapadas.
   ===================================================================== */
(function(){
const DUR = [25, 45, 60, 90, 120];
const yoQ = ()=> (yo==="Vale"||yo==="Achi") ? yo : null;
const sesion = q => { const s = (S.teletrabajo||{})[q]; return s && s.fin > Date.now() && !s.fuera ? s : null; };
function sonar(t){ try{ typeof VSonido==="function" && VSonido(t); }catch(e){} }
const mmss = ms => { const s = Math.max(0, Math.ceil(ms/1000)), h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0"); };

/* ---------- caras de la mascota vigilante ---------- */
const CARAS = {
  vigila:   { exp:"normal",  extra:"lupa",   frases:["Te estoy vigilando 👀","Sigue, sigue…","Ni se te ocurra coger el móvil","Yo lo veo todo 🔍"] },
  senala:   { exp:"normal",  extra:"dedo",   frases:["¡A trabajar!","Esa tarea no se hace sola","¡Concéntrate, mi amor!","Vuelve a lo tuyo ☝️"] },
  cafe:     { exp:"feliz",   extra:"cafe",   frases:["Yo también estoy currando ☕","Un sorbito y seguimos","Juntas somos imparables"] },
  sospecha: { exp:"normal",  extra:"ceja",   frases:["¿Seguro que eso es trabajo? 🤨","Hmm… te veo distraída","¿Eso es Instagram?"] },
  orgullosa:{ exp:"celebra", extra:"brillo", frases:["¡Así me gusta! 🥹","¡Qué orgullo de novia!","¡Lo estás petando!"] },
  enfadada: { exp:"triste",  extra:"enfado", frases:["¡¿Dónde estabas?! 😠","Te he pillado escapándote","Eso no se hace…","Vuelve aquí ahora mismo 💢"] },
  aplaude:  { exp:"celebra", extra:"aplauso",frases:["¡LO CONSEGUISTE! 👏","¡Hora completada, campeona!","Te mereces un beso 💋"] }
};
function mascota(q, cara){
  const c = CARAS[cara] || CARAS.vigila;
  let svg = ""; try{ svg = modeloSVG(q, c.exp); }catch(e){}
  const cejas = cara==="enfadada" ? `<path d="M-34 -30 L-8 -16" stroke="#2b1a12" stroke-width="6" stroke-linecap="round"/><path d="M34 -30 L8 -16" stroke="#2b1a12" stroke-width="6" stroke-linecap="round"/><ellipse cx="-30" cy="22" rx="10" ry="6" fill="#ff6b6b" opacity=".45"/><ellipse cx="30" cy="22" rx="10" ry="6" fill="#ff6b6b" opacity=".45"/>`
    : cara==="sospecha" ? `<path d="M8 -26 q12 -10 24 -4" stroke="#2b1a12" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-32 -14 L-8 -14" stroke="#2b1a12" stroke-width="5" stroke-linecap="round"/>` : "";
  return `<div class="tt-masc ${cara}"><svg viewBox="-110 -105 220 320">${svg}${cejas}</svg>
    ${c.extra==="lupa"?`<span class="tt-x tt-lupa">🔍</span>`:""}${c.extra==="dedo"?`<span class="tt-x tt-dedo">☝️</span>`:""}${c.extra==="cafe"?`<span class="tt-x tt-cafe">☕</span>`:""}
    ${c.extra==="ceja"?`<span class="tt-x tt-hmm">🤨</span>`:""}${c.extra==="brillo"?`<span class="tt-x tt-br">✨</span><span class="tt-x tt-br2">💖</span>`:""}
    ${c.extra==="enfado"?`<span class="tt-x tt-vapor">💢</span><span class="tt-x tt-vapor2">💨</span>`:""}${c.extra==="aplauso"?`<span class="tt-x tt-apl">👏</span><span class="tt-x tt-apl2">🎉</span>`:""}</div>`;
}

/* ---------- pantalla bloqueada ---------- */
let tick = null, cara = "vigila", frase = "", caraHasta = 0, salida = 0, wake = null, ultCambio = 0, hitos = {};
function frasePara(c){ const l = CARAS[c].frases; return l[(Math.random()*l.length)|0]; }
function ponerCara(c, ms){ cara = c; frase = frasePara(c); caraHasta = Date.now() + (ms||0); ultCambio = Date.now(); pintarBloqueo(true); }
function abrirBloqueo(){
  const q = yoQ(), s = q && sesion(q); if(!s) return;
  if(!document.getElementById("tt")){
    document.body.insertAdjacentHTML("beforeend", `<div class="tt" id="tt"></div>`);
    document.body.classList.add("pl-abierto");
    try{ history.pushState({tt:1}, ""); }catch(e){}
    addEventListener("popstate", atras); document.addEventListener("visibilitychange", visible);
    pedirPantalla(); hitos = {};
    ponerCara("vigila", 0);
  }
  clearInterval(tick); tick = setInterval(latido, 1000); latido();
}
function atras(){ if(document.getElementById("tt")){ try{ history.pushState({tt:1}, ""); }catch(e){} ponerCara("senala", 6000); frase = "¡De aquí no se sale hasta que acabe! ☝️"; pintarBloqueo(true); } }
async function pedirPantalla(){ try{ if("wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); }catch(e){} }
function visible(){
  const q = yoQ(), s = q && sesion(q); if(!s) return;
  if(document.hidden){ salida = Date.now(); return; }
  pedirPantalla();
  const fuera = salida ? Date.now() - salida : 0; salida = 0;
  if(fuera > 15000){
    s.esc = (s.esc||0) + 1; s.fueraMs = (s.fueraMs||0) + fuera; guardar();
    ponerCara("enfadada", 9000); sonar("error"); try{ navigator.vibrate && navigator.vibrate([200,100,200]); }catch(e){}
    const o = otra(q), min = Math.round(fuera/60000);
    if(!s.ultAviso || Date.now()-s.ultAviso > 5*60000){ s.ultAviso = Date.now(); guardar();
      try{ window.avisarA && avisarA(o, `👀 ${q} se ha escapado del teletrabajo`, `${min ? min+" min" : Math.round(fuera/1000)+" s"} fuera de la app. ¡Ve a regañarle! 😤`, "./?v=teletrabajo", "tt-esc"); }catch(e){} }
  }
}
function latido(){
  const q = yoQ(); const s = q && (S.teletrabajo||{})[q];
  if(!s || s.fuera){ cerrarBloqueo(); return; }
  const rest = s.fin - Date.now(), tot = s.fin - s.ini, prog = 1 - rest/tot;
  if(rest <= 0){ completar(); return; }
  // cambios de cara
  [.25,.5,.75].forEach(h=>{ if(prog>=h && !hitos[h]){ hitos[h] = 1; ponerCara("orgullosa", 8000); frase = h===.5 ? "¡Ya llevas la mitad! 🥹" : h===.75 ? "¡Último empujón! 💪" : "¡Primer cuarto hecho! ✨"; sonar("racha"); } });
  if(Date.now() > caraHasta && Date.now() - ultCambio > 25000){ const ops = ["vigila","senala","cafe","sospecha","vigila"]; ponerCara(ops[(Math.random()*ops.length)|0], 0); }
  pintarBloqueo(false);
}
function pintarBloqueo(todo){
  const el = document.getElementById("tt"); if(!el) return;
  const q = yoQ(), s = (S.teletrabajo||{})[q]; if(!s) return;
  const o = otra(q), so = sesion(o), rest = s.fin - Date.now(), tot = s.fin - s.ini, prog = Math.min(1, Math.max(0, 1 - rest/tot));
  const R = 118, C = 2*Math.PI*R;
  if(todo || !el.firstChild){
    el.innerHTML = `<div class="tt-top"><span>💻 Teletrabajo${s.juntas?" juntas":""}</span><span class="tt-esc">${s.esc?`🏃 ${s.esc} escapada${s.esc>1?"s":""}`:"0 escapadas ✨"}</span></div>
      <div class="tt-vigila">${mascota(o, cara)}<div class="tt-bocadillo" id="ttFrase">${esc(frase)}</div><small>${o} te vigila</small></div>
      <div class="tt-reloj"><svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="${R}" class="tt-fondo"/><circle id="ttArco" cx="130" cy="130" r="${R}" class="tt-arco" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-prog)}"/></svg>
        <div class="tt-num"><b id="ttT">${mmss(rest)}</b><small>${s.tarea?esc(s.tarea):"concentrada"}</small><em id="ttHasta">hasta las ${new Date(s.fin).toTimeString().slice(0,5)}</em></div></div>
      <div class="tt-otra" id="ttOtra">${estadoOtra(o, so)}</div>
      <div class="tt-pie"><div class="tt-reglas">🤫 Sin hablar · 📵 sin redes · 💧 bebe agua</div>
        <button class="tt-rinde" id="ttRinde">🏳️ Mantén para rendirte</button></div>`;
    const b = document.getElementById("ttRinde"); let t0 = 0, iv = null;
    const sueltaR = ()=>{ clearInterval(iv); iv = null; b.style.setProperty("--p","0%"); b.textContent = "🏳️ Mantén para rendirte"; };
    b.addEventListener("pointerdown", e=>{ e.preventDefault(); t0 = Date.now(); iv = setInterval(()=>{ const k = Math.min(1,(Date.now()-t0)/3000); b.style.setProperty("--p", (k*100)+"%"); b.textContent = k<1 ? `Suelta para seguir… ${Math.ceil(3-k*3)}` : ""; if(k>=1){ sueltaR(); rendirse(); } }, 50); });
    ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev, sueltaR));
  } else {
    const t = document.getElementById("ttT"); if(t) t.textContent = mmss(rest);
    const a = document.getElementById("ttArco"); if(a) a.setAttribute("stroke-dashoffset", C*(1-prog));
    const ot = document.getElementById("ttOtra"); if(ot) ot.innerHTML = estadoOtra(o, so);
  }
}
function estadoOtra(o, so){
  if(so) return `<span class="tt-dot vivo"></span> ${o} también está concentrada · le quedan ${mmss(so.fin-Date.now())}${so.esc?` · 🏃 ${so.esc}`:""}`;
  const inv = S.teleInvita; if(inv && inv.de===yoQ() && inv.fin>Date.now()) return `<span class="tt-dot"></span> Esperando a que ${o} se una…`;
  return `<span class="tt-dot"></span> ${o} no está en modo teletrabajo`;
}
function cerrarBloqueo(){
  clearInterval(tick); tick = null; try{ wake && wake.release(); }catch(e){} wake = null;
  removeEventListener("popstate", atras); document.removeEventListener("visibilitychange", visible);
  document.getElementById("tt")?.remove(); document.body.classList.remove("pl-abierto");
}
function registrar(s, completa){
  const q = yoQ(); S.teleLog = S.teleLog || [];
  if(S.teleLog.some(r=>r.id===s.id)) return;
  const min = Math.round((Math.min(Date.now(), s.fin) - s.ini)/60000);
  S.teleLog.push({ id:s.id, q, ini:s.ini, min, plan:s.min, tarea:s.tarea||"", esc:s.esc||0, completa, juntas:!!s.juntas, f:hoy() });
  if(S.teleLog.length>200) S.teleLog = S.teleLog.slice(-200);
}
function completar(){
  const q = yoQ(), s = S.teletrabajo[q]; if(!s || s.fuera) return;
  s.fuera = "completa"; registrar(s, true);
  const f = Math.min(4, Math.max(1, Math.floor(s.min/30)));
  try{ darPuntos(q, f, `Teletrabajo concentrada ${s.min} min 💻`, "juego"); }catch(e){}
  guardar(); clearInterval(tick); tick = null;
  ponerCara("aplaude", 99999); sonar("exito"); typeof confeti==="function" && confeti();
  const el = document.getElementById("tt");
  if(el) el.insertAdjacentHTML("beforeend", `<div class="tt-fin"><b>¡${s.min} minutos completados! 🏆</b><p>${s.esc?`Con ${s.esc} escapada${s.esc>1?"s":""}, pero lo has hecho 💪`:"Sin ni una escapada. ¡Leyenda! ✨"}<br>+${f}🪙 fichas para la tiendita</p>
    <button onclick="TTcerrar()">Salir y estirar 🧘</button><button class="ghost" onclick="TTotra()">Otra ronda ⏱️</button></div>`);
  try{ window.avisarA && avisarA(otra(q), `🏆 ${q} ha terminado su teletrabajo`, `${s.min} min concentrada${s.esc?` (${s.esc} escapadas)`:" sin escaparse"}. ¡Dale un beso!`, "./?v=teletrabajo", "tt-fin"); }catch(e){}
}
function rendirse(){
  const q = yoQ(), s = S.teletrabajo[q]; if(!s) return;
  s.fuera = "rendida"; registrar(s, false); guardar(); sonar("suave");
  try{ window.avisarA && avisarA(otra(q), `🏳️ ${q} se ha rendido`, `Le quedaban ${mmss(s.fin-Date.now())}. Mándale ánimo 💗`, "./?v=teletrabajo", "tt-rinde"); }catch(e){}
  cerrarBloqueo(); toast("🏳️ Vale, otra vez será. Respira y vuelve cuando puedas 💗", 4000); if(vista==="teletrabajo") pintar();
}
window.TTcerrar = ()=>{ cerrarBloqueo(); if(vista==="teletrabajo") pintar(); else ir("teletrabajo"); };
window.TTotra = ()=>{ cerrarBloqueo(); ir("teletrabajo"); };

/* ---------- empezar ---------- */
let elegido = 60, juntasSel = true;
window.TTdur = m => { elegido = m; pintar(); };
window.TTjuntas = v => { juntasSel = v; pintar(); };
window.TTempezar = ()=>{
  const q = yoQ(); if(!q){ elegirPersona(); return; }
  const tarea = (document.getElementById("ttTarea")?.value||"").trim().slice(0,80);
  const ini = Date.now(), fin = ini + elegido*60000, id = uid();
  S.teletrabajo = S.teletrabajo || {};
  S.teletrabajo[q] = { id, ini, fin, min:elegido, tarea, esc:0, juntas:juntasSel };
  if(juntasSel){ S.teleInvita = { id, de:q, ini, fin, min:elegido };
    try{ window.avisarA && avisarA(otra(q), `⏱️ ${q} empieza ${elegido} min de teletrabajo`, "¿Te unes? Mismo final, cero distracciones 🤫", "./?v=teletrabajo", "tt-inv"); }catch(e){} }
  guardar(); sonar("abrir"); abrirBloqueo();
};
window.TTunirme = ()=>{
  const q = yoQ(), inv = S.teleInvita; if(!q || !inv || inv.fin<=Date.now()) return;
  const tarea = (document.getElementById("ttTarea2")?.value||"").trim().slice(0,80);
  S.teletrabajo = S.teletrabajo || {};
  S.teletrabajo[q] = { id:uid(), ini:Date.now(), fin:inv.fin, min:Math.round((inv.fin-Date.now())/60000), tarea, esc:0, juntas:true };
  guardar(); sonar("abrir");
  try{ window.avisarA && avisarA(inv.de, `💞 ${q} se ha unido al teletrabajo`, "Ahora os vigiláis las dos 👀", "./?v=teletrabajo", "tt-une"); }catch(e){}
  abrirBloqueo();
};

/* ---------- vista ---------- */
function stats(q){
  const l = (S.teleLog||[]).filter(r=>r.q===q), hoyM = l.filter(r=>r.f===hoy()).reduce((a,r)=>a+r.min,0);
  const lunes = (()=>{ const d = new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)); return fechaLocal(d); })();
  const sem = l.filter(r=>r.f>=lunes).reduce((a,r)=>a+r.min,0);
  let racha = 0; for(let i=0;i<365;i++){ const d = new Date(); d.setDate(d.getDate()-i); const f = fechaLocal(d); if(l.some(r=>r.f===f && r.completa)) racha++; else if(i>0) break; }
  const comp = l.filter(r=>r.completa).length, tot = l.length;
  return { hoyM, sem, racha, comp, tot, sinEsc: l.filter(r=>r.completa && !r.esc).length };
}
const hm = m => m>=60 ? `${Math.floor(m/60)} h ${m%60?m%60+" min":""}` : `${m} min`;
V.teletrabajo = () => {
  const q = yoQ(), o = q ? otra(q) : "la otra", so = q && sesion(o), mia = q && sesion(q), inv = S.teleInvita;
  const puedeUnirse = q && inv && inv.de!==q && inv.fin>Date.now() && !mia;
  const st = q ? stats(q) : null, sto = q ? stats(o) : null;
  if(mia) setTimeout(abrirBloqueo, 50);
  const hist = (S.teleLog||[]).slice().reverse().slice(0,8);
  return `${puedeUnirse ? `<div class="card tt-inv"><div class="tt-inv-m">${mascota(inv.de,"cafe")}</div><div class="grow"><b>${inv.de} está trabajando 💻</b><small>Quedan ${mmss(inv.fin-Date.now())} · acabaríais a la vez</small>
      <input id="ttTarea2" placeholder="¿En qué vas a trabajar tú?" maxlength="80"><button onclick="TTunirme()">💞 Unirme y bloquear</button></div></div>` : ""}
    <div class="card tt-hero"><div class="tt-hero-m">${mascota(o, so ? "vigila" : "senala")}</div>
      <div><b>¿No te concentras?</b><p>Pon un tiempo y Vachi se queda bloqueada en la pantalla de concentración. ${q?o:"La otra"} te vigila con su carita… y si te escapas, se entera 👀</p></div></div>
    <div class="card"><h2>Nueva sesión</h2>
      <div class="tt-durs">${DUR.map(m=>`<button class="${elegido===m?"on":""}" onclick="TTdur(${m})"><b>${m>=60?(m/60)+" h":m}</b><small>${m>=60?(m%60?"":"hora"+(m>60?"s":"")):"min"}</small></button>`).join("")}</div>
      <input id="ttTarea" placeholder="¿En qué vas a trabajar? (opcional)" maxlength="80" style="width:100%;margin-top:10px">
      <div class="tt-modo"><button class="${juntasSel?"on":""}" onclick="TTjuntas(true)">💞 Juntas<small>a ${o} le llega un aviso para unirse</small></button><button class="${!juntasSel?"on":""}" onclick="TTjuntas(false)">🎧 Sola<small>${o} te vigila igual</small></button></div>
      <button class="tt-go" onclick="TTempezar()">🔒 Empezar ${hm(elegido)}</button>
      <div class="muted" style="font-size:12px;margin-top:8px">Mientras dure, Vachi se queda en esta pantalla (el botón atrás no sale) y la pantalla no se apaga. Para salir antes hay que mantener «rendirse» 3 segundos.</div></div>
    ${q ? `<div class="card"><h2>Nuestro rendimiento</h2><div class="tt-st">
      <div><b>${hm(st.hoyM)}</b><small>tú hoy</small></div><div><b>${hm(st.sem)}</b><small>tú esta semana</small></div><div><b>🔥 ${st.racha}</b><small>días seguidos</small></div><div><b>${st.sinEsc}</b><small>sin escaparte</small></div></div>
      <div class="tt-vs"><span>${q}: <b>${hm(st.sem)}</b></span><div class="tt-bar"><i style="width:${st.sem+sto.sem?Math.round(st.sem/(st.sem+sto.sem)*100):50}%"></i></div><span>${o}: <b>${hm(sto.sem)}</b></span></div>
      ${so ? `<div class="tt-ahora"><span class="tt-dot vivo"></span> ${o} está concentrada ahora · le quedan ${mmss(so.fin-Date.now())}</div>` : ""}</div>` : ""}
    <div class="card"><h2>Últimas sesiones</h2>${hist.length ? hist.map(r=>`<div class="tt-h"><span>${r.completa?"✅":"🏳️"}</span><div class="grow"><b>${r.q} · ${hm(r.min)}${r.juntas?" 💞":""}</b><small>${r.tarea?esc(r.tarea)+" · ":""}${r.f===hoy()?"hoy":r.f.slice(8)+"/"+r.f.slice(5,7)} ${new Date(r.ini).toTimeString().slice(0,5)}${r.esc?` · 🏃 ${r.esc} escapada${r.esc>1?"s":""}`:""}</small></div></div>`).join("") : `<div class="muted">Aún ninguna. ¡La primera hoy! 💪</div>`}</div>`;
};
window.TTprueba = { mascota, ponerCara: (c)=>ponerCara(c,9000), completar };

/* al abrir la app con una sesión en marcha, vuelve directa a la pantalla */
document.addEventListener("DOMContentLoaded", ()=>{
  setTimeout(()=>{ const q = yoQ(); if(q && sesion(q)) abrirBloqueo(); }, 1200);
  const bm = V.mas; if(bm) V.mas = () => { const q = yoQ(), o = q?otra(q):"", so = q && sesion(o), inv = S.teleInvita, nueva = q && inv && inv.de!==q && inv.fin>Date.now() && !sesion(q);
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile tt-tile${nueva?" aviso":""}" onclick="ir('teletrabajo')"><span>💻</span><b>Teletrabajo juntas</b><small>${nueva?`¡${inv.de} te espera para currar!`:so?`${o} está concentrada 👀`:"Concentración con vigilancia"}</small></button>`); };
});
// si la otra empieza juntas mientras tengo la app abierta
let vistoInv = null;
setInterval(()=>{ try{ const q = yoQ(), inv = S.teleInvita; if(!q || !inv || inv.de===q || inv.fin<=Date.now() || sesion(q) || vistoInv===inv.id) return;
  vistoInv = inv.id; toast(`⏱️ ${inv.de} ha empezado a trabajar. <a href="#" onclick="ir('teletrabajo');return false">¿Te unes?</a>`, 7000); }catch(e){} }, 4000);

document.head.insertAdjacentHTML("beforeend", `<style>
.tt{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;align-items:center;color:#fff;background:radial-gradient(120% 80% at 50% 10%,#3a2470,#140d24 70%);padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 14px);overflow:hidden;-webkit-user-select:none;user-select:none;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.tt-top{display:flex;justify-content:space-between;width:100%;max-width:440px;font-weight:700;font-size:14px}.tt-esc{font-size:12px;opacity:.8}
.tt-vigila{position:relative;display:flex;flex-direction:column;align-items:center;margin-top:6px}.tt-vigila small{opacity:.65;font-size:12px;margin-top:-6px}
.tt-masc{position:relative;width:150px;height:150px}.tt-masc svg{width:150px;height:218px;margin-top:-6px;clip-path:inset(0 0 31% 0)}
.tt-masc.enfadada svg{animation:tt-tiembla .25s linear infinite}.tt-masc.orgullosa svg,.tt-masc.aplaude svg{animation:tt-bota .6s ease-in-out infinite}.tt-masc.vigila svg{animation:tt-mira 4s ease-in-out infinite}
.tt-masc.sospecha svg{transform:rotate(-6deg)}
@keyframes tt-tiembla{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes tt-bota{50%{transform:translateY(-8px)}}@keyframes tt-mira{0%,100%{transform:translateX(0)}30%{transform:translateX(-6px) rotate(-3deg)}60%{transform:translateX(6px) rotate(3deg)}}
.tt-x{position:absolute;font-size:40px;line-height:1;pointer-events:none}
.tt-lupa{right:-8px;top:46px;animation:tt-lupa 3s ease-in-out infinite}@keyframes tt-lupa{50%{transform:translate(-30px,6px) rotate(-15deg)}}
.tt-dedo{right:-18px;top:30px;font-size:46px;animation:tt-dedo .5s ease-in-out infinite;transform-origin:50% 100%}@keyframes tt-dedo{50%{transform:rotate(-18deg)}}
.tt-cafe{right:-10px;top:78px;animation:tt-bota 2s ease-in-out infinite}.tt-hmm{left:-14px;top:0;font-size:32px}
.tt-br{left:-10px;top:0;animation:tt-br 1s ease-in-out infinite}.tt-br2{right:-6px;top:10px;font-size:30px;animation:tt-br 1.2s ease-in-out infinite reverse}@keyframes tt-br{50%{transform:scale(1.3) rotate(15deg);opacity:.6}}
.tt-vapor{right:-6px;top:-4px;animation:tt-br .6s ease-in-out infinite}.tt-vapor2{left:-14px;top:30px;font-size:30px;animation:tt-lupa 1s ease-in-out infinite}
.tt-apl{right:-16px;top:60px;animation:tt-dedo .3s ease-in-out infinite}.tt-apl2{left:-16px;top:10px;animation:tt-br .8s ease-in-out infinite}
.tt-bocadillo{position:absolute;left:calc(50% + 58px);top:4px;width:max-content;min-width:96px;max-width:min(170px,calc(50vw - 66px));background:#fff;color:#1E1528;font-weight:700;font-size:13px;line-height:1.25;padding:8px 10px;border-radius:14px 14px 14px 4px;box-shadow:0 6px 16px rgba(0,0,0,.3);animation:pl-sube .35s ease}
.tt-reloj{position:relative;width:min(70vw,260px);aspect-ratio:1;margin:10px 0}.tt-reloj svg{width:100%;height:100%;transform:rotate(-90deg)}
.tt-fondo{fill:none;stroke:rgba(255,255,255,.1);stroke-width:14}.tt-arco{fill:none;stroke:#ffd36b;stroke-width:14;stroke-linecap:round;transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 8px rgba(255,211,107,.6))}
.tt-num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px}
.tt-num b{font-family:Fredoka;font-size:clamp(40px,13vw,58px);line-height:1;font-variant-numeric:tabular-nums}.tt-num small{font-size:13px;opacity:.85;margin-top:6px;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-num em{font-style:normal;font-size:11px;opacity:.6;margin-top:4px}
.tt-otra{font-size:13px;background:rgba(255,255,255,.08);border-radius:99px;padding:8px 14px;display:flex;align-items:center;gap:6px;text-align:center}
.tt-dot{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.35);display:inline-block;flex:none}.tt-dot.vivo{background:#5ad1a0;box-shadow:0 0 0 4px rgba(90,209,160,.25);animation:si-late 1.5s infinite}
.tt-pie{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:400px}.tt-reglas{font-size:12px;opacity:.6}
.tt-rinde{--p:0%;position:relative;overflow:hidden;width:100%;border:1px solid rgba(255,255,255,.2);background:linear-gradient(90deg,rgba(255,90,110,.55) var(--p),rgba(255,255,255,.06) var(--p));color:#fff;border-radius:16px;padding:12px;font-size:13px;box-shadow:none;touch-action:none;-webkit-touch-callout:none}
.tt-fin{position:absolute;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom) + 16px);background:#fff;color:#1E1528;border-radius:22px;padding:16px;text-align:center;animation:pl-sube .4s ease;max-width:420px;margin:auto}
.tt-fin b{font-family:Fredoka;font-size:22px}.tt-fin p{margin:6px 0 12px}.tt-fin button{width:100%;margin-top:6px}
.tt-hero{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#2a1d4a,#3a2470);color:#fff}.tt-hero p{font-size:13px;opacity:.85;margin:4px 0 0}.tt-hero b{font-family:Fredoka;font-size:19px}
.tt-hero-m .tt-masc,.tt-inv-m .tt-masc{width:96px;height:96px}.tt-hero-m svg,.tt-inv-m svg{width:96px!important;height:140px!important}.tt-hero-m .tt-x,.tt-inv-m .tt-x{font-size:26px}
.tt-durs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.tt-durs button{display:flex;flex-direction:column;align-items:center;padding:10px 0;border-radius:16px;background:#f5f2fa;color:#1E1528;border:2px solid transparent;box-shadow:none}
.tt-durs b{font-family:Fredoka;font-size:20px}.tt-durs small{font-size:10px;color:var(--muted)}.tt-durs .on{border-color:#7C5CFF;background:#efe9ff}
.tt-modo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.tt-modo button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:16px;background:#f5f2fa;color:#1E1528;border:2px solid transparent;box-shadow:none;font-weight:700}
.tt-modo small{font-weight:400;font-size:11px;color:var(--muted)}.tt-modo .on{border-color:#F0508C;background:#fff0f5}
.tt-go{width:100%;margin-top:12px;padding:14px;font-size:17px;font-family:Fredoka;background:linear-gradient(135deg,#7C5CFF,#F0508C);color:#fff;border:0;border-radius:16px}
.tt-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.tt-st>div{background:#f5f2fa;border-radius:14px;padding:8px 4px;text-align:center}.tt-st b{display:block;font-family:Fredoka;font-size:16px}.tt-st small{font-size:10px;color:var(--muted)}
.tt-vs{display:flex;align-items:center;gap:8px;font-size:12px;margin-top:10px}.tt-bar{flex:1;height:10px;border-radius:99px;background:#F0508C33;overflow:hidden}.tt-bar i{display:block;height:100%;background:linear-gradient(90deg,#7C5CFF,#F0508C)}
.tt-ahora{margin-top:10px;font-size:13px;display:flex;align-items:center;gap:6px}
.tt-h{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #f0ebf7}.tt-h b{display:block;font-size:14px}.tt-h small{font-size:12px;color:var(--muted)}
.tt-inv{display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#fff3f7,#f1ecff);box-shadow:0 0 0 2px #F0508C}.tt-inv b{display:block}.tt-inv small{display:block;font-size:12px;color:var(--muted)}.tt-inv input{width:100%;margin:8px 0}.tt-inv button{width:100%}
.tt-tile.aviso{box-shadow:0 0 0 3px #F0508C;animation:si-late 1.4s infinite}
</style>`);
})();
