/* =====================================================================
   Vachi · Notas de voz (rehechas el 17 dic: en el iPhone de Vale no
   encontraban dónde enviar). Ahora es una grabadora en tres pasos:
   1) toca para grabar  2) escúchalo  3) "Enviar a …" bien grande.
   Los audios salen como burbujas tipo chat y avisan a la otra.
   Se carga después de extras.js (sustituye grabarVoz y vocesHTML).
   ===================================================================== */
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const otraA = () => { try{ return otra(yo) }catch(e){ return "" } };
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const MAX = 30;
const oidas = () => { try{ return JSON.parse(localStorage.getItem("vachi-voces-oidas")||"[]"); }catch(e){ return []; } };
const marcarOida = id => { const o = oidas(); if(!o.includes(id)){ o.push(id); localStorage.setItem("vachi-voces-oidas", JSON.stringify(o.slice(-40))); } };
const barras = (id, n=26) => { let h = [...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0, 7); return Array.from({length:n},()=>{ h = (h*1103515245+12345)>>>0; return 25 + (h%75); }); };
const mmss = s => `${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,"0")}`;

let rec = null, stream = null, trozos = [], t0 = 0, tick = null, blob = null, url = null, seg = 0, analizador = null, raf = null;

function parar(){ try{ rec && rec.state==="recording" && rec.stop(); }catch(e){} }
function limpiar(){ clearInterval(tick); cancelAnimationFrame(raf); try{ stream && stream.getTracks().forEach(t=>t.stop()); }catch(e){} stream = null; rec = null; }

window.grabarVoz = function(){
  if(!yoA()){ try{ elegirPersona(); }catch(e){} return; }
  blob = null; if(url){ URL.revokeObjectURL(url); url = null; }
  abrir(`<div class="vz" id="vz"><h3>🎙️ Nota de voz para ${esc(otraA())}</h3>
    <div class="vz-paso" id="vzPaso"><button class="vz-mic" id="vzMic" aria-label="Grabar"><span>🎙️</span></button><canvas id="vzOnda" width="560" height="90"></canvas>
      <div class="vz-t" id="vzT">Toca el micro para empezar</div><small class="muted">Máximo ${MAX} segundos</small></div>
    <div class="vz-listo" id="vzListo" hidden><div class="vz-burbuja mia"><button class="vz-play" id="vzPlay">▶</button><div class="vz-barras">${barras("nuevo").map(b=>`<i style="height:${b}%"></i>`).join("")}</div><small id="vzDur"></small></div>
      <button class="vz-enviar" id="vzEnviar">Enviar a ${esc(otraA())} 💌</button><button class="ghost" id="vzOtra">🔄 Grabar otra vez</button></div>
    <button class="ghost" style="width:100%;margin-top:6px" onclick="VZcerrar()">Cancelar</button></div>`, d=>{
    d.querySelector("#vzMic").onclick = alternar;
    d.querySelector("#vzOtra").onclick = () => { d.querySelector("#vzListo").hidden = true; d.querySelector("#vzPaso").hidden = false; d.querySelector("#vzT").textContent = "Toca el micro para empezar"; d.querySelector("#vzMic span").textContent = "🎙️"; blob = null; };
    d.querySelector("#vzEnviar").onclick = enviar;
    const au = new Audio(); d.querySelector("#vzPlay").onclick = e => { if(!url) return; if(au.src!==url) au.src = url; if(au.paused){ au.play(); e.target.textContent = "⏸"; } else { au.pause(); e.target.textContent = "▶"; } };
    au.onended = () => { const b = d.querySelector("#vzPlay"); if(b) b.textContent = "▶"; };
    d.addEventListener("close", ()=>{ parar(); limpiar(); au.pause(); }, {once:true});
  });
};
window.VZcerrar = () => { parar(); limpiar(); cerrar(); };

async function alternar(){
  const mic = document.getElementById("vzMic"), t = document.getElementById("vzT");
  if(rec && rec.state==="recording"){ parar(); return; }
  if(!navigator.mediaDevices || !window.MediaRecorder){ t.textContent = "Este móvil no deja grabar aquí 😢"; return; }
  try{ stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ t.innerHTML = "Necesito permiso para el micrófono 🎙️<br><small>iPhone: Ajustes → Safari → Micrófono → Permitir</small>"; return; }
  const tipo = ["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(x=>MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || "";
  rec = new MediaRecorder(stream, tipo ? {mimeType:tipo, audioBitsPerSecond:16000} : {audioBitsPerSecond:16000});
  trozos = []; rec.ondataavailable = e => e.data && e.data.size && trozos.push(e.data);
  rec.onstop = () => { seg = Math.max(1, Math.round((Date.now()-t0)/1000)); blob = new Blob(trozos, {type: rec.mimeType || tipo || "audio/mp4"}); limpiar();
    if(url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
    const d = document.getElementById("vz"); if(!d) return; mic.classList.remove("on"); d.querySelector("#vzPaso").hidden = true; d.querySelector("#vzListo").hidden = false; d.querySelector("#vzDur").textContent = mmss(seg); sonar("toque"); };
  sonar("grabar1"); rec.start(250); t0 = Date.now(); mic.classList.add("on"); mic.querySelector("span").textContent = "⏹";
  tick = setInterval(()=>{ const s = (Date.now()-t0)/1000; const el = document.getElementById("vzT"); if(el) el.innerHTML = `<b class="vz-rojo">●</b> Grabando ${mmss(s)} · toca ⏹ para terminar`; if(s>=MAX) parar(); }, 200);
  try{ const C = window.AudioContext || window.webkitAudioContext, ac = new C(), src = ac.createMediaStreamSource(stream); analizador = ac.createAnalyser(); analizador.fftSize = 256; src.connect(analizador);
    const cv = document.getElementById("vzOnda"), x = cv.getContext("2d"), dat = new Uint8Array(analizador.frequencyBinCount), hist = [];
    (function dib(){ if(!rec) { ac.close().catch(()=>{}); return; } analizador.getByteTimeDomainData(dat); let m = 0; for(const v of dat) m = Math.max(m, Math.abs(v-128)); hist.push(m/128); if(hist.length>56) hist.shift();
      x.clearRect(0,0,cv.width,cv.height); hist.forEach((v,i)=>{ const h = Math.max(6, v*cv.height*1.6); x.fillStyle = "#f0508c"; x.beginPath(); x.roundRect(i*10, (cv.height-h)/2, 6, h, 3); x.fill(); }); raf = requestAnimationFrame(dib); })();
  }catch(e){}
}
function enviar(){ if(!blob) return; const b = document.getElementById("vzEnviar"); b.disabled = true; b.textContent = "Enviando…";
  const fr = new FileReader(); fr.onload = () => { const id = uid(); S.voces = S.voces || []; S.voces.unshift({ id, de:yoA(), audio:fr.result, fecha:new Date().toISOString(), seg });
    S.voces = S.voces.slice(0,4); marcarOida(id); darPuntos(yoA(), 3, "Nota de voz 🎙️", "nota"); guardar(); sonar("envio"); cerrar(); toast(`💌 ¡Audio enviado a ${otraA()}!`);
    try{ window.avisarA && avisarA(otraA(), "🎙️ Nota de voz", `${yoA()} te ha mandado un audio (${mmss(seg)})`, "./", "voz"); }catch(e){} };
  fr.readAsDataURL(blob); }

/* ---------- Lista de audios como burbujas ---------- */
window.vocesHTML = function(){ const vs = S.voces || [], y = yoA(), o = oidas();
  return `<button class="vz-nueva" onclick="grabarVoz()"><span>🎙️</span><b>Mandar una nota de voz</b><small>Grabas, la escuchas y la envías</small></button>
  ${vs.map(v=>`<div class="vz-fila ${v.de===y?"mia":""}"><div class="vz-burbuja ${v.de===y?"mia":""}" data-id="${v.id}"><button class="vz-play" onclick="VZplay('${v.id}',this)">▶</button>
    <div class="vz-barras">${barras(v.id).map(b=>`<i style="height:${b}%"></i>`).join("")}</div><small>${v.seg?mmss(v.seg):""}</small>${v.de!==y && !o.includes(v.id)?`<em class="vz-punto">nueva</em>`:""}</div>
    <small class="vz-meta">${esc(v.de)} · ${new Date(v.fecha).toLocaleString("es",{weekday:"short",hour:"2-digit",minute:"2-digit"})}</small></div>`).join("")}`; };
let sonando = null;
window.VZplay = (id, btn) => { const v = (S.voces||[]).find(x=>x.id===id); if(!v) return;
  if(sonando && sonando.id===id){ if(sonando.a.paused){ sonando.a.play(); btn.textContent = "⏸"; } else { sonando.a.pause(); btn.textContent = "▶"; } return; }
  if(sonando){ sonando.a.pause(); sonando.b.textContent = "▶"; sonando.bur.style.removeProperty("--p"); }
  const a = new Audio(v.audio), bur = btn.closest(".vz-burbuja"); sonando = {id, a, b:btn, bur}; btn.textContent = "⏸"; a.play().catch(()=>{ btn.textContent = "▶"; toast("No se pudo reproducir 😢"); });
  a.ontimeupdate = () => { if(a.duration && isFinite(a.duration)) bur.style.setProperty("--p", (a.currentTime/a.duration*100).toFixed(1)+"%"); };
  a.onended = () => { btn.textContent = "▶"; bur.style.removeProperty("--p"); sonando = null; };
  marcarOida(id); const p = bur.querySelector(".vz-punto"); p && p.remove(); };

const css = document.createElement("style"); css.textContent = `
.vz{text-align:center}.vz [hidden]{display:none!important}.vz-paso{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 0}
.vz-mic{width:104px;height:104px;border-radius:50%;padding:0;font-size:2.6rem;background:linear-gradient(135deg,#ff7a8a,#f0508c);box-shadow:0 10px 24px #f0508c55;position:relative}
.vz-mic.on{background:#e5484d;animation:vz-pulso 1.2s ease-in-out infinite}@keyframes vz-pulso{0%{box-shadow:0 0 0 0 #e5484d88}100%{box-shadow:0 0 0 26px #e5484d00}}
#vzOnda{width:100%;max-width:300px;height:48px}.vz-t{font-weight:700}.vz-rojo{color:#e5484d;animation:vz-parpa 1s infinite}@keyframes vz-parpa{50%{opacity:.2}}
.vz-listo{display:flex;flex-direction:column;gap:10px;padding:8px 0}.vz-enviar{font-size:1.15rem;padding:16px;background:linear-gradient(135deg,#f0508c,#7c5cff);box-shadow:0 10px 22px #7c5cff44}
.vz-nueva{width:100%;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;text-align:left;align-items:center;background:linear-gradient(135deg,#fff0f5,#f3eeff);color:#1e1528;border:2px dashed #f0b3cb;border-radius:20px;padding:12px 14px;margin:10px 0 8px;box-shadow:none}
.vz-nueva span{grid-row:1/3;font-size:1.9rem;width:48px;height:48px;border-radius:50%;background:#f0508c;display:grid;place-items:center}.vz-nueva small{color:#7a6f88;font-weight:500}
.vz-fila{display:flex;flex-direction:column;align-items:flex-start;margin:6px 0}.vz-fila.mia{align-items:flex-end}.vz-meta{font-size:.68rem;color:#7a6f88;margin:2px 8px}
.vz-burbuja{--p:0%;position:relative;display:flex;align-items:center;gap:8px;background:#f3eef7;border-radius:20px 20px 20px 6px;padding:8px 12px 8px 8px;max-width:88%;width:250px}
.vz-burbuja.mia{background:linear-gradient(135deg,#ffe1ec,#f3e8ff);border-radius:20px 20px 6px 20px}
.vz-play{width:36px;height:36px;border-radius:50%;padding:0;flex:none;font-size:.95rem;background:#1e1528;color:#fff;box-shadow:none}
.vz-barras{flex:1;display:flex;align-items:center;gap:2px;height:28px;background:linear-gradient(90deg,#f0508c var(--p),#b9a8cf var(--p));-webkit-background-clip:text;background-clip:text}
.vz-barras i{flex:1;border-radius:2px;background:linear-gradient(90deg,#f0508c var(--p),#c9bcd9 var(--p));background-size:2600% 100%;min-height:3px}
.vz-burbuja small{font-size:.72rem;font-weight:700;color:#5b4f6b}.vz-punto{position:absolute;top:-8px;right:8px;font-style:normal;font-size:.62rem;font-weight:800;background:#f0508c;color:#fff;border-radius:99px;padding:2px 7px}`;
document.head.appendChild(css);
})();
