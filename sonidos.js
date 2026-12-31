/* =====================================================================
   Vachi · Sonidos y vibraciones con cariño (pedido por Achi, 16 dic)
   Todo se sintetiza en el móvil (sin archivos): campanitas suaves al
   ganar puntos, al completar tareas, al recibir amor… Vibración en
   Android (el iPhone no deja vibrar desde una web, allí solo suena).
   Interruptor en Más → Sonidos. Preferencia por móvil: "vachi-sonido".
   ===================================================================== */
(function(){
const pref = () => { try{ return JSON.parse(localStorage.getItem("vachi-sonido")) || {son:true, vib:true, vol:.6}; }catch(e){ return {son:true, vib:true, vol:.6}; } };
const guardaPref = p => localStorage.setItem("vachi-sonido", JSON.stringify(p));
let ctx = null;
const ac = () => { if(!ctx){ const A = window.AudioContext || window.webkitAudioContext; if(!A) return null; ctx = new A(); } if(ctx.state==="suspended") ctx.resume(); return ctx; };
/* iPhone: el audio solo se desbloquea con un toque */
["pointerdown","touchend","keydown"].forEach(ev=>addEventListener(ev, ()=>{ try{ const c = ac(); if(c && !c._ok){ const b = c.createBuffer(1,1,22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); c._ok = 1; } }catch(e){} }, {passive:true}));

function nota(f, t0, dur, {tipo="sine", vol=.25, ataque=.008, brillo=0, glide=0}={}){
  const c = ac(); if(!c) return; const p = pref(), g = c.createGain(), o = c.createOscillator(), t = c.currentTime + t0, v = vol*p.vol;
  o.type = tipo; o.frequency.setValueAtTime(f, t); if(glide) o.frequency.exponentialRampToValueAtTime(f*glide, t+dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t+ataque); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
  let fin = g; if(brillo){ const o2 = c.createOscillator(), g2 = c.createGain(); o2.type="sine"; o2.frequency.value = f*brillo; g2.gain.value = .3; o2.connect(g2).connect(g); o2.start(t); o2.stop(t+dur); }
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+dur+.05);
}
function ruido(t0, dur, {vol=.15, filtro=900, q=.7}={}){
  const c = ac(); if(!c) return; const n = c.createBuffer(1, c.sampleRate*dur, c.sampleRate), d = n.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*(1-i/d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime+t0; s.buffer = n; f.type="bandpass"; f.frequency.value = filtro; f.Q.value = q; g.gain.value = vol*pref().vol;
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}
const DO=523.25, MI=659.25, SOL=783.99, LA=880, SI=987.77, DO2=1046.5, MI2=1318.5, SOL2=1568;
const SONIDOS = {
  toque:  () => nota(1200, 0, .08, {vol:.12, tipo:"triangle"}),
  puntos: () => { nota(SOL, 0, .25, {brillo:2.01}); nota(DO2, .07, .35, {brillo:2.01}); },
  monedas:() => { [MI2, SOL2, MI2*1.5].forEach((f,i)=>nota(f, i*.06, .22, {vol:.14, tipo:"triangle", brillo:2.4})); },
  tarea:  () => { nota(DO, 0, .14, {tipo:"triangle", vol:.2}); nota(MI, .08, .14, {tipo:"triangle", vol:.2}); nota(SOL, .16, .3, {tipo:"triangle", vol:.22, brillo:2}); ruido(0, .06, {vol:.05, filtro:3000}); },
  exito:  () => [DO, MI, SOL, DO2].forEach((f,i)=>nota(f, i*.09, .45, {vol:.18, brillo:2.01})),
  amor:   () => { nota(LA, 0, .5, {vol:.18, glide:1.06}); nota(DO2*1.06, .18, .7, {vol:.16, brillo:1.5}); },
  envio:  () => { nota(700, 0, .25, {tipo:"sine", vol:.18, glide:2.2}); },
  suave:  () => nota(SOL, 0, .4, {vol:.14}),
  error:  () => { nota(330, 0, .16, {tipo:"triangle", vol:.14}); nota(262, .1, .22, {tipo:"triangle", vol:.12}); },
  ruleta: () => { for(let i=0;i<22;i++) nota(1800, i*.04 + i*i*.0045, .03, {vol:.07, tipo:"square"}); },
  papel:  () => ruido(0, .5, {vol:.12, filtro:2500, q:.4}),
  abrir:  () => { ruido(0, .25, {vol:.12, filtro:600}); nota(180, 0, .3, {tipo:"triangle", vol:.12, glide:.6}); },
  rosca:  () => { for(let i=0;i<6;i++) ruido(i*.13, .08, {vol:.16, filtro:1400+i*80, q:3}); nota(140, .8, .25, {tipo:"square", vol:.06}); },
  sello:  () => { nota(90, 0, .25, {tipo:"sine", vol:.4, glide:.5}); ruido(0, .12, {vol:.15, filtro:400}); },
  grabar: () => nota(2400+Math.random()*400, 0, .03, {vol:.05, tipo:"square"}),
  tierra: () => { for(let i=0;i<5;i++) ruido(i*.12, .2, {vol:.1, filtro:300+i*50, q:.5}); },
  golpe:  () => { ruido(0, .12, {vol:.25, filtro:500, q:1.5}); nota(220, 0, .18, {tipo:"square", vol:.08, glide:.5}); },
  grabar1:() => { nota(880, 0, .12, {vol:.15}); nota(1320, .1, .15, {vol:.15}); },
  racha:  () => [DO, MI, SOL, DO2, MI2].forEach((f,i)=>nota(f, i*.07, .35, {vol:.17, tipo:"triangle", brillo:2})),
  silbato:() => { for(let i=0;i<14;i++) nota(2350+(i%2)*190, i*.028, .045, {vol:.16, tipo:"square"}); for(let i=0;i<26;i++) nota(2350+(i%2)*190, .52+i*.028, .045, {vol:.18, tipo:"square"}); },
  tic:    () => { nota(980, 0, .07, {vol:.2, tipo:"square"}); },
  bocina: () => { [196, 247, 294].forEach(f=>nota(f, 0, .8, {vol:.14, tipo:"sawtooth"})); },
  jefe:   () => { [196, 262, 330, 392, 523].forEach((f,i)=>nota(f, i*.1, .5, {vol:.2, tipo:"sawtooth"})); [DO2, MI2, SOL2].forEach((f,i)=>nota(f, .6+i*.08, .6, {vol:.14, brillo:2})); }
};
const VIBRA = { toque:8, puntos:[12,40,12], monedas:[10,30,10], tarea:[15,30,25], exito:[20,50,20,50,40], amor:[40,80,40,80,120], envio:15, error:[40,40,40], racha:[15,40,15,40,15,40,60], golpe:[30,30,60], silbato:[120,60,320], tic:25, bocina:[400,80,200], jefe:[60,60,60,60,200] };
window.VSonido = tipo => { const p = pref(); try{ if(p.son && SONIDOS[tipo]) SONIDOS[tipo](); }catch(e){} try{ if(p.vib && VIBRA[tipo] && navigator.vibrate) navigator.vibrate(VIBRA[tipo]); }catch(e){} };

/* Engancharse a lo que ya hace la app */
document.addEventListener("DOMContentLoaded", ()=>{
  const dp = window.darPuntos; if(dp) window.darPuntos = function(q, n, m, tipo){ const r = dp.apply(this, arguments); try{ if(n>0 && tipo!=="juego" && tipo!=="tarea") VSonido(n>=10?"monedas":"puntos"); }catch(e){} return r; };
  const ct = window.completarTarea; if(ct) window.completarTarea = function(){ const r = ct.apply(this, arguments); try{ VSonido("tarea"); }catch(e){} return r; };
  ["necesitoAmor","atenderAmor","enviarNota"].forEach(f=>{ const o = window[f]; if(o) window[f] = function(){ const r = o.apply(this, arguments); try{ VSonido(f==="enviarNota"?"envio":"amor"); }catch(e){} return r; }; });
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ajustesSonido()"><span>${pref().son?"🔔":"🔕"}</span><b>Sonidos y vibración</b><small>${pref().son?"Activados":"Silencio"}</small></button>`);
});
window.ajustesSonido = () => { const p = pref(), ios = /iPhone|iPad/.test(navigator.userAgent);
  abrir(`<h3 style="margin-top:0">🔔 Sonidos y vibración</h3>
    <label class="so-fila"><span><b>Sonidos suaves</b><small>Campanitas al ganar puntos, completar tareas, recibir amor…</small></span><input type="checkbox" id="soS" ${p.son?"checked":""}></label>
    <label class="so-fila"><span><b>Vibración</b><small>${ios?"El iPhone no deja vibrar desde una app web 😔":"Un toquecito en la mano"}</small></span><input type="checkbox" id="soV" ${p.vib?"checked":""} ${ios?"disabled":""}></label>
    <label>Volumen</label><input type="range" id="soVol" min="0.1" max="1" step="0.1" value="${p.vol}">
    <div class="so-prueba">${[["puntos","⭐ Puntos"],["tarea","✅ Tarea"],["amor","💗 Amor"],["exito","🎉 Éxito"],["racha","🔥 Racha"]].map(([k,n])=>`<button class="chip" onclick="soGuardar();VSonido('${k}')">${n}</button>`).join("")}</div>
    <button style="width:100%;margin-top:12px" onclick="soGuardar();cerrar();pintar()">Listo</button>`); };
window.soGuardar = () => guardaPref({ son:$("#soS").checked, vib:$("#soV").checked, vol:+$("#soVol").value });
const css = document.createElement("style"); css.textContent = `.so-fila{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f1ecf5}.so-fila span{flex:1}.so-fila small{display:block;color:#7a6f88;font-weight:400}.so-fila input{width:22px;height:22px;accent-color:#f0508c}
.so-prueba{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}`; document.head.appendChild(css);
})();
