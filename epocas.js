/* =====================================================================
   Vachi · ⏳ Viaje en el tiempo (2/3): el viaje
   (Achi, 25 dic: idea 32, "en nivel muy avanzado")
   Cada semana la app os lleva a otra época. El día del viaje (sábado, se
   puede cambiar) se abre el túnel del tiempo, las mascotas se disfrazan y
   la app cambia de colores y de letra hasta medianoche. El reto de la época
   queda abierto los siete días y, al terminarlo las dos, se sella el
   pasaporte con un recuerdo.
   Reglas:
   · La época sale de la fecha: los dos móviles ven la misma sin preguntarse.
   · Los días de fiesta mandan los disfraces de fiesta: el aspecto de época
     espera al primer día libre.
   · Todo se apaga con un toque: "Volver al presente" (hoy) o el interruptor.
   Datos compartidos: S.epocas = {dia, aviso, r:{s<n>:{Vale,Achi,pt,fin}}, s:{s<n>:{id,f,en}}}
   Datos de cada móvil: localStorage "vachi-epocas".
   ===================================================================== */
(function(){
const LS = "vachi-epocas", DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const pref = () => { try{ return JSON.parse(localStorage.getItem(LS)) || {}; }catch(e){ return {}; } };
const ponPref = o => { try{ localStorage.setItem(LS, JSON.stringify(Object.assign(pref(), o))); }catch(e){} };
const quieto = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const E = window.EPOCAS, por = id => E.find(e=>e.id===id);
const aDia = f => { const [a,m,d] = f.split("-").map(Number); return Math.round(Date.UTC(a,m-1,d)/864e5); };
const deDia = n => new Date(n*864e5).toISOString().slice(0,10);
const CERO = aDia("2026-12-20"); // domingo: la semana 0 es la de 1920
const datos = () => S.epocas = S.epocas || {};
const diaSem = () => { const d = (S.epocas||{}).dia; return d>=0 && d<=6 ? d : 6; };

/* ---------- qué viaje toca ---------- */
function viaje(mas=0){
  const h = aDia(hoy()), dow = ((h-3)%7+7)%7; // 1-1-1970 fue jueves (4)
  const ult = h - ((dow - diaSem() + 7) % 7) + mas*7, n = Math.floor((ult-CERO)/7);
  let e = E[((n%E.length)+E.length)%E.length];
  if(!mas){ let f = window.VACHI_EPOCA; try{ f = f || new URLSearchParams(location.search).get("epoca"); }catch(x){} if(f && por(f)) e = por(f); }
  return { n, k:"s"+n, fecha:deDia(ult), e, vuelta:Math.floor(n/E.length) };
}
const FIJAS = ["12-24","12-25","12-26","12-31","01-01","01-06","02-14","09-17","09-18","09-19","10-31"];
const JANUCA = [["2026-12-04","2026-12-12"],["2027-12-24","2028-01-01"],["2028-12-12","2028-12-20"]];
const esFiesta = f => FIJAS.includes(f.slice(5)) || JANUCA.some(([a,b])=>f>=a&&f<=b) || (S.fechas||[]).some(x=>x.fecha && x.fecha.slice(5)===f.slice(5) && (/cumple/i.test(x.titulo||"") || (x.tipo==="desde" && x.fecha<f)));
/* día en que la app se viste: el del viaje o, si es fiesta, el primero libre de esa semana */
function diaMirada(v){ for(let i=0;i<7;i++){ const f = deDia(aDia(v.fecha)+i); if(!esFiesta(f)) return f; } return ""; }
/* ¿está puesta la época ahora? */
function mirada(){
  const p = pref(), v = viaje(), h = hoy();
  if(p.fuera===h) return null;
  if(p.puesta===h) return v.e;
  if(p.mirada===false || esFiesta(h)) return null;
  const toca = p.semana ? h>=diaMirada(v) && !!diaMirada(v) : h===diaMirada(v);
  return toca && (p.hecho===v.k || p.auto===false) ? v.e : null;
}
window.epocaPuesta = () => { const e = mirada(); return e ? e.id : null; };

/* ---------- aspecto: paletas, letra y trama ---------- */
const TRAMA = {
  anios20:[44,44,'<path d="M0 44a22 22 0 0 1 44 0M7 44a15 15 0 0 1 30 0M14 44a8 8 0 0 1 16 0"/>'],
  victoriana:[52,52,'<path d="M26 4c8 8 8 14 0 22c-8-8-8-14 0-22zM4 26c8-8 14-8 22 0c-8 8-14 8-22 0zM48 26c-8-8-14-8-22 0c8 8 14 8 22 0zM26 48c8-8 8-14 0-22c-8 8-8 14 0 22z"/>'],
  marte:[70,60,'<circle cx="16" cy="18" r="7"/><circle cx="52" cy="42" r="10"/><circle cx="46" cy="10" r="2"/><circle cx="14" cy="46" r="3"/>'],
  egipto:[60,60,'<path d="M8 14q7-8 14 0q-7 8-14 0zM42 8v16M36 14h12M8 48l6-9 6 9zM38 42l5-6 5 6 5-6M38 52l5-6 5 6 5-6"/>'],
  disco:[60,60,'<circle cx="30" cy="30" r="22"/><circle cx="30" cy="30" r="14"/><circle cx="30" cy="30" r="6"/>'],
  pirata:[70,60,'<path d="M4 16q8-8 16 0t16 0M34 44q8-8 16 0t16 0M52 10l8 8M60 10l-8 8"/>'],
  grecia:[40,24,'<path d="M0 20h32V4H8v9h14"/>'],
  ochenta:[64,64,'<path d="M8 12l12 8-12 8zM42 10h12v12H42zM10 48q5-8 10 0t10 0M46 44l10 10M56 44l-10 10"/>'],
  medieval:[56,56,'<path d="M28 6c3 8 9 6 9 12c0 5-6 6-9 3c-3 3-9 2-9-3c0-6 6-4 9-12zM28 22v10M22 28h12"/>'],
  valparaiso:[60,44,'<path d="M4 34V18l8-7 8 7v16zM32 34V14l9-8 9 8v20zM9 24h6M38 20h6M0 40h60"/>'],
  oeste:[64,64,'<path d="M20 44V20q0-5 4-5t4 5v24M20 32h-5q-4 0-4-4v-6M28 28h5q4 0 4-4v-4M50 48l2 5 5 0-4 3 2 5-5-3-5 3 2-5-4-3 5 0z"/>'],
  prehistoria:[70,60,'<path d="M10 26q2-10 14-10t16 4l6-2-3 6-4 1v8M14 24v9M33 25v8M52 44l4 8M52 44l-4 8M52 44v-8M46 40l12-2"/><circle cx="52" cy="33" r="3"/>']
};
const FORMA = { // radio de tarjeta, borde, sombra
  anios20:["6px","1.5px solid var(--li)","0 0 0 4px var(--card),0 0 0 5px var(--line)"], victoriana:["10px","3px double var(--line)","var(--sombra)"],
  marte:["26px","1.5px solid var(--line)","0 10px 26px #0000001f"], egipto:["8px","2px solid var(--line)","var(--sombra)"], disco:["28px","2px solid var(--line)","0 10px 30px #b01a7226"],
  pirata:["14px 4px 16px 6px","2px solid var(--line)","var(--sombra)"], grecia:["4px","1.5px solid var(--line)","var(--sombra)"], ochenta:["12px","2px solid var(--line)","5px 5px 0 var(--lila2)"],
  medieval:["18px 18px 18px 4px","2px solid var(--line)","var(--sombra)"], valparaiso:["16px","1.5px solid var(--line)","var(--sombra)"], oeste:["5px","2px solid var(--line)","var(--sombra)"], prehistoria:["22px 14px 26px 12px","2px solid var(--line)","var(--sombra)"]
};
const mez = (a,b,k) => "#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,"0")).join("");
const vars = (c,e) => `--bg:${c[0]};--card:${c[1]};--ink:${c[2]};--ink2:${c[2]};--muted:${c[3]};--line:${c[4]};--pink:${c[5]};--pink-d:${c[6]};--pink2:${c[7]};--lila:${c[8]};--li:${c[8]};--lila2:${c[9]};--vacio:${c[9]};--grad:linear-gradient(120deg,${e.grad[0]},${e.grad[1]});--ep-letra:"${e.letra}","Fredoka",Georgia,serif;--ep-esc:${e.escala||1}`;
const trama = (id,c) => { const [w,h,p] = TRAMA[id]; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><g fill='none' stroke='${c}' stroke-width='1.6' stroke-opacity='.13' stroke-linecap='round'>${p.replace(/"/g,"'")}</g></svg>`)}")`; };
(function estilos(){
  let t = "";
  E.forEach(e=>{ const f = FORMA[e.id], ex = `--ep-r:${f[0]};--ep-b:${f[1]};--ep-s:${f[2]};--ep-c0:${e.cab[0]};--ep-c1:${e.cab[1]};--ep-ct:${e.cab[2]}`;
    t += `.ep-pal-${e.id},html.ep-on.ep-${e.id}{${vars(e.claro,e)};${ex};--ep-trama:${trama(e.id,e.claro[5])}}\n`;
    t += `html.oscuro .ep-pal-${e.id},html.oscuro.ep-on.ep-${e.id}{${vars(e.oscuro,e)};${ex};--ep-c0:${mez(e.cab[0],"#0d0a18",.66)};--ep-c1:${mez(e.cab[1],"#0d0a18",.62)};--ep-ct:#fff4e2;--ep-trama:${trama(e.id,e.oscuro[5])}}\n`; });
  /* Solo variables: oscuro.js se salta las reglas con var(), así la paleta nocturna es la dibujada para cada época */
  t += `
html.ep-on body{background:var(--ep-trama),var(--bg)!important}
html.ep-on header,html.oscuro.ep-on header{background:var(--bg);border-bottom-color:var(--line)}
html.ep-on header h1,html.ep-on .titulo-vista h2,html.ep-on .hh-txt h1,html.ep-on .hh-txt h1 em{font-family:var(--ep-letra);letter-spacing:0;font-style:normal;font-weight:400}
html.ep-on header h1{background:none;-webkit-text-fill-color:var(--pink);color:var(--pink)}
html.ep-on .titulo-vista h2{font-size:calc(1.8rem*var(--ep-esc))}
html.ep-on .titulo-vista h2 em{background:none;-webkit-text-fill-color:var(--pink-d);color:var(--pink-d)}
html.ep-on header .who,html.oscuro.ep-on header .who{background:var(--card);color:var(--ink);border-color:var(--line)}
html.ep-on .card:not(.hr):not(.hero){background:var(--card);border-radius:var(--ep-r);border:var(--ep-b);box-shadow:var(--ep-s)}
html.ep-on .tile{background:var(--card);color:var(--ink);border-radius:var(--ep-r);border:var(--ep-b)}
html.ep-on nav,html.oscuro.ep-on nav{background:var(--card);border-color:var(--line)}
html.ep-on nav .indicador{background:var(--pink2)}
html.ep-on nav button.on{color:var(--pink)}
html.ep-on button.sec,html.oscuro.ep-on button.sec{background:var(--card);color:var(--ink);border-color:var(--line)}
html.ep-on .tabs{background:var(--line)}html.ep-on .tabs button.on{background:var(--card);color:var(--ink)}
html.ep-on .pill{background:var(--lila2);color:var(--lila)}html.ep-on .pill.pink{background:var(--pink2);color:var(--pink-d)}
html.ep-on .item{border-bottom-color:var(--line)}
html.ep-on dialog,html.oscuro.ep-on dialog{background:var(--card);color:var(--ink)}
html.ep-on input,html.ep-on select,html.ep-on textarea,html.oscuro.ep-on input,html.oscuro.ep-on select,html.oscuro.ep-on textarea{background:var(--bg);color:var(--ink);border-color:var(--line)}
html.ep-on .hogar{background:linear-gradient(180deg,var(--ep-c0),var(--ep-c1))!important;color:var(--ep-ct)!important}
html.ep-on .hogar .astro,html.ep-on .hogar .nube,html.ep-on .hogar .estrella,html.ep-on .hogar .blob{display:none}
html.ep-on .hogar .hh-txt h1{font-size:calc(2.1rem*var(--ep-esc));line-height:1.12}
html.ep-on .hogar .hh-txt h1 em{background:none!important;-webkit-text-fill-color:var(--ep-ct);color:var(--ep-ct)}
html.ep-on .hogar .hh-txt small{opacity:.9}
html.ep-on .hogar .hh-meta span{background:var(--card);color:var(--ink)}
html.ep-on .hogar .vivo .esc{background:var(--card);box-shadow:0 18px 34px #0000003d}
html.ep-on .hogar .vivo .lbl{font-family:"Plus Jakarta Sans",system-ui;font-size:.78rem;padding:5px 11px;background:var(--card)!important;color:var(--ink)!important}
html.ep-on body:has(.hogar) header{background:var(--ep-c0)!important}
html.ep-on body:has(.hogar) header h1,html.ep-on body:has(.hogar) header h1 small{background:none!important;-webkit-text-fill-color:var(--ep-ct)!important;color:var(--ep-ct)!important}
.ep-vista{color:var(--ink);background:var(--ep-trama),var(--bg);margin:-16px -16px 0;padding:0 16px 24px}
.ep-vista .card{background:var(--card);border-radius:var(--ep-r);border:var(--ep-b);box-shadow:var(--ep-s);color:var(--ink)}
.ep-vista button:not(.sec):not(.ghost):not(.ep-sello):not(.ep-op),.ep-dlg button.ep-pri{background:var(--grad)}
.ep-vista button.sec,.ep-dlg button.sec{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.ep-hero{position:relative;margin:0 -16px 14px;height:392px;overflow:hidden;border-radius:0 0 34px 34px;background:var(--ep-c0)}
.ep-hero::after{content:"";position:absolute;inset:auto 0 0;height:46%;background:var(--ep-velo);pointer-events:none}
.ep-hero{--ep-velo:linear-gradient(transparent,#000000b0 72%)}
.ep-hero-t{position:absolute;left:20px;right:20px;bottom:16px;z-index:2;color:var(--ep-b0);--ep-b0:#fff;text-shadow:var(--ep-ts);--ep-ts:0 2px 10px #0009}
.ep-hero-t small{display:block;font-weight:700;font-size:.8rem}.ep-hero-t h2{margin:2px 0;font:400 calc(1.75rem*var(--ep-esc))/1.1 var(--ep-letra)}
.ep-ano{position:absolute;left:16px;top:14px;z-index:2;background:var(--card);color:var(--ink);font:400 1.12rem/1 var(--ep-letra);padding:9px 13px;border-radius:10px;box-shadow:var(--ep-sh);--ep-sh:0 6px 16px #0004}
.ep-atras{position:absolute;right:14px;top:12px;z-index:3;padding:9px 13px;font-size:.82rem}
.ep-acc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.ep-acc button{padding:11px 6px;font-size:.8rem;line-height:1.2}
.ep-tit2{margin:0 0 6px;font:400 calc(1.32rem*var(--ep-esc))/1.15 var(--ep-letra);color:var(--pink-d)}
.ep-vista p{margin:0 0 10px;line-height:1.45}
.ep-quien{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.ep-quien span{display:block;padding:9px 11px;border-radius:12px;background:var(--lila2);font-size:.82rem;color:var(--ink)}.ep-quien b{display:block;color:var(--lila)}
.ep-quien span.ok{background:var(--pink2)}.ep-quien span.ok b{color:var(--pink-d)}
.ep-pasa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ep-sello{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:none;border:2px dashed var(--line);font-size:.66rem;font-weight:700;line-height:1.15}
.ep-sello .ep-rec{width:46px;height:46px;filter:grayscale(1);opacity:.22}.ep-sello.ep-gan{border:2px solid var(--pink)}.ep-sello.ep-gan .ep-rec{filter:none;opacity:1}
.ep-prox{display:flex;align-items:center;gap:12px}.ep-prox>div:first-child{flex:none;width:92px;height:92px;border-radius:14px;overflow:hidden}.ep-prox svg{filter:blur(5px) saturate(.7);transform:scale(1.15)}
.ep-aj{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line);font-weight:700;font-size:.9rem}.ep-aj:last-child{border:0}.ep-aj>span{flex:1}.ep-aj small{display:block;font-weight:500;color:var(--muted);font-size:.78rem}.ep-aj select{width:auto}
.ep-sw{flex:none;width:52px;height:30px;padding:0;border-radius:99px;background:var(--line)!important;box-shadow:none}.ep-sw i{position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:var(--card);transition:transform .2s}.ep-sw.on{background:var(--pink)!important}.ep-sw.on i{transform:translateX(22px)}
.ep-tarj{position:relative;display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;margin-bottom:14px;background:var(--card)!important;color:var(--ink);border:var(--ep-b);border-radius:20px;box-shadow:var(--ep-s)}
.ep-tarj-f{flex:none;width:104px;height:94px;border-radius:14px;overflow:hidden}
.ep-tarj small{display:block;font-size:.74rem;font-weight:700;color:var(--muted)}.ep-tarj b{display:block;font:400 calc(1.16rem*var(--ep-esc))/1.15 var(--ep-letra);color:var(--pink-d);margin:2px 0 4px}.ep-tarj em{font-style:normal;font-size:.82rem;font-weight:600;line-height:1.3;display:block}
.ep-volver{display:block;margin:-6px auto 12px;font-size:.8rem;padding:9px 16px}
`;
  const s = document.createElement("style"); s.id = "vachi-epocas"; s.textContent = t; document.head.appendChild(s);
})();
const letras = new Set();
function letra(e){ if(letras.has(e.id)) return; letras.add(e.id); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(e.letra).replace(/%20/g,"+")}&display=swap`; document.head.appendChild(l); }
let clase = "";
function aplicar(){
  const e = mirada(), h = document.documentElement, c = e ? "ep-"+e.id : "";
  if(c!==clase || !h.classList.contains("ep-on")!==!c){ E.forEach(x=>h.classList.remove("ep-"+x.id)); h.classList.toggle("ep-on", !!e); if(e){ h.classList.add(c); letra(e); } clase = c;
    const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", e ? (h.classList.contains("oscuro")?e.oscuro:e.claro)[0] : h.classList.contains("oscuro") ? "#120d18" : "#f7f4f9"); }
  return e;
}
/* antes del primer pintado, sin destello */
try{ const p = pref(); if(p.cl && p.cl.f===fechaHoy() && por(p.cl.id)){ document.documentElement.classList.add("ep-on","ep-"+p.cl.id); clase = "ep-"+p.cl.id; letra(por(p.cl.id)); } }catch(e){}
function fechaHoy(){ const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function refrescar(){ const e = aplicar(); ponPref({ cl: e ? { f:hoy(), id:e.id } : null }); }

/* ---------- sonido (respeta Más → Sonidos) ---------- */
let ctx = null;
const Son = window.EpSon = {
  on(){ try{ const p = JSON.parse(localStorage.getItem("vachi-sonido")); return !p || p.son!==false; }catch(e){ return true; } },
  vol(){ try{ const p = JSON.parse(localStorage.getItem("vachi-sonido")); return p && p.vol || .6; }catch(e){ return .6; } },
  ctx(){ if(!ctx){ const A = window.AudioContext||window.webkitAudioContext; if(!A) return null; ctx = new A(); } if(ctx.state==="suspended") ctx.resume().catch(()=>{}); return ctx; },
  nota(f,t,d,{tipo="sine",vol=.2,gl=0}={}){ if(!Son.on()) return; try{ const c = Son.ctx(); if(!c || c.state!=="running") return; const o = c.createOscillator(), g = c.createGain(), a = c.currentTime+t; o.type = tipo; o.frequency.setValueAtTime(f,a); if(gl) o.frequency.exponentialRampToValueAtTime(f*gl,a+d);
    g.gain.setValueAtTime(.0001,a); g.gain.linearRampToValueAtTime(vol*Son.vol(),a+.012); g.gain.exponentialRampToValueAtTime(.0001,a+d); o.connect(g).connect(c.destination); o.start(a); o.stop(a+d+.03); }catch(e){} },
  ruido(t,d,{vol=.12,f=900,f2=0,q=.8}={}){ if(!Son.on()) return; try{ const c = Son.ctx(); if(!c || c.state!=="running") return; const b = c.createBuffer(1,c.sampleRate*d,c.sampleRate), x = b.getChannelData(0); for(let i=0;i<x.length;i++) x[i] = Math.random()*2-1; const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(), a = c.currentTime+t; s.buffer = b; fi.type = "bandpass"; fi.Q.value = q; fi.frequency.setValueAtTime(f,a); if(f2) fi.frequency.exponentialRampToValueAtTime(f2,a+d); g.gain.setValueAtTime(vol*Son.vol(),a); g.gain.exponentialRampToValueAtTime(.0001,a+d); s.connect(fi).connect(g).connect(c.destination); s.start(a); }catch(e){} }
};
const vib = n => { try{ const p = JSON.parse(localStorage.getItem("vachi-sonido")); if(!p || p.vib!==false) navigator.vibrate && navigator.vibrate(n); }catch(e){} };
window.EpVib = vib;
const MUSICA = { // cuatro compases al aterrizar: [nota, inicio, duración], timbre
  anios20:["triangle",[[392,0,.16],[494,.18,.16],[587,.36,.16],[740,.54,.3],[659,.9,.5]]], victoriana:["sine",[[523,0,.4],[659,.35,.4],[784,.7,.4],[659,1.05,.7]]], marte:["sine",[[220,0,1],[330,.3,1],[494,.6,1],[660,.9,1.2]]],
  egipto:["triangle",[[330,0,.25],[349,.25,.2],[415,.45,.3],[440,.75,.2],[415,.95,.6]]], disco:["sawtooth",[[220,0,.12],[440,.13,.1],[220,.26,.12],[440,.39,.1],[262,.52,.12],[523,.65,.35]]], pirata:["square",[[294,0,.14],[294,.16,.14],[330,.32,.14],[349,.48,.3],[440,.8,.5]]],
  grecia:["triangle",[[440,0,.5],[554,.2,.5],[659,.4,.5],[880,.6,.9]]], ochenta:["square",[[523,0,.09],[659,.1,.09],[784,.2,.09],[1047,.3,.09],[784,.4,.09],[1047,.5,.4]]], medieval:["triangle",[[294,0,.3],[440,.3,.15],[392,.45,.15],[349,.6,.3],[440,.9,.6]]],
  valparaiso:["triangle",[[392,0,.2],[523,.2,.2],[659,.4,.35],[587,.8,.2],[523,1,.6]]], oeste:["triangle",[[440,0,.12],[587,.13,.12],[440,.26,.12],[587,.39,.12],[440,.52,.6]]], prehistoria:["sine",[[110,0,.3],[110,.35,.3],[147,.7,.3],[110,1.05,.6]]] };
const melodia = id => { const m = MUSICA[id]; if(m) m[1].forEach(([f,t,d])=>Son.nota(f,t,d,{tipo:m[0],vol:m[0]==="sawtooth"||m[0]==="square"?.07:.17})); };

/* ---------- el túnel del tiempo ---------- */
const MIN = n => n<0 ? `${(-n).toLocaleString("es")} a. C.` : String(n);
let enViaje = false;
function viajar(){
  if(enViaje) return; enViaje = true;
  const v = viaje(), e = v.e, ahora = new Date().getFullYear(); letra(e);
  const o = document.createElement("div"); o.id = "epViaje"; o.className = "ep-pal-"+e.id; o.setAttribute("role","dialog"); o.setAttribute("aria-label","Viaje en el tiempo a "+e.txt);
  o.innerHTML = `<canvas></canvas><div class="ep-reloj"><small>DESTINO</small><b id="epAno">${ahora}</b><span>${esc(e.lugar)}</span></div><button class="ep-saltar">Saltar</button>`;
  document.body.appendChild(o); document.body.style.overflow = "hidden";
  const cv = o.querySelector("canvas"), x = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio||1); let W, H;
  const medir = () => { W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; x.setTransform(dpr,0,0,dpr,0,0); }; medir(); addEventListener("resize", medir);
  let fin = false, raf = 0;
  const llegar = () => { if(fin) return; fin = true; cancelAnimationFrame(raf); removeEventListener("resize", medir); llegada(o, v); };
  o.querySelector(".ep-saltar").onclick = llegar;
  if(quieto()){ llegar(); return; }
  /* cosas que flotan en el túnel: los recuerdos de todas las épocas */
  const objs = E.map((q,i)=>{ const im = new Image(); im.src = "data:image/svg+xml,"+encodeURIComponent(EpArte.recuerdo(q.id).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ')); return { im, z:.25+i*.29, a:i*2.4, r:.5+(i%3)*.13, g:(i%2?1:-1)*(.4+(i%4)*.2) }; });
  const est = Array.from({length:150},()=>({ a:Math.random()*6.283, r:.25+Math.random()*1.1, z:Math.random()*4 }));
  const DUR = 5600, t0 = performance.now(), ano = o.querySelector("#epAno"); let ult = t0, avance = 0, tic = 0;
  Son.ruido(0,2.2,{f:200,f2:1400,vol:.1}); Son.nota(70,0,5.2,{tipo:"sawtooth",vol:.05,gl:5}); Son.ruido(2,3.4,{f:1400,f2:240,vol:.12}); vib([20,60,20,60,30,60,50]);
  const mez = (a,b,t) => { const h = s => [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)), p = h(a), q = h(b); return `rgb(${p.map((c,i)=>Math.round(c+(q[i]-c)*t)).join(",")})`; };
  (function cuadro(now){
    const t = Math.min(1,(now-t0)/DUR), dt = Math.min(50, now-ult)/1000; ult = now;
    const vel = .25 + 3.4*Math.sin(Math.min(1,t*1.12)*Math.PI*.5)*(t>.86?Math.max(.15,(1-t)/.14):1); avance += vel*dt;
    const cx = W/2+Math.sin(now/900)*W*.05, cy = H/2+Math.cos(now/1100)*H*.035, R = Math.hypot(W,H)*.62;
    x.globalAlpha = 1; x.fillStyle = "#0b0614"; x.fillRect(0,0,W,H);
    for(let i=13;i>=0;i--){ const z = ((i-avance*1.5)%14+14)%14, s = 1/(.14+z*.17), r = R*s*.17; if(r>R*1.7) continue; const c = mez(mez("#f0508c","#7c5cff",(Math.sin(i*1.3)+1)/2), i%2?e.grad[0]:e.grad[1], Math.min(1,t*1.35)), al = Math.min(1,(14-z)/6)*Math.min(1,z*1.4);
      x.save(); x.translate(cx,cy); x.rotate(i*.5+avance*.22); x.globalAlpha = al*.8; x.strokeStyle = c; x.lineWidth = Math.max(1,r*.075); x.beginPath(); x.arc(0,0,r,0,6.283); x.stroke();
      x.globalAlpha = al; x.strokeStyle = "#fff3d6"; for(let k=0;k<12;k++){ const a = k*Math.PI/6, l = k%3?.05:.1; x.lineWidth = Math.max(.6,r*(k%3?.01:.02)); x.beginPath(); x.moveTo(Math.cos(a)*r*.97,Math.sin(a)*r*.97); x.lineTo(Math.cos(a)*r*(.97-l),Math.sin(a)*r*(.97-l)); x.stroke(); } x.restore(); }
    x.strokeStyle = "#ffe9c4"; est.forEach(p=>{ const z = ((p.z-avance*.9)%4+4)%4+.08, z2 = z+.05*vel, k = R*.3*p.r; x.globalAlpha = Math.min(1,(4-z)/3); x.lineWidth = Math.min(3,.7/z); x.beginPath(); x.moveTo(cx+Math.cos(p.a)*k/z,cy+Math.sin(p.a)*k/z); x.lineTo(cx+Math.cos(p.a)*k/z2,cy+Math.sin(p.a)*k/z2); x.stroke(); });
    objs.forEach(b=>{ const z = ((b.z*1.0-avance*.42)%3.5+3.5)%3.5+.14, s = Math.min(230, 46/z), a = b.a+avance*.1, d = R*.24*b.r/z; if(!b.im.complete || !b.im.naturalWidth) return; x.save(); x.globalAlpha = Math.min(1,(3.6-z)/1.2)*Math.min(1,(z-.14)*5)*.95; x.translate(cx+Math.cos(a)*d,cy+Math.sin(a)*d); x.rotate(Math.sin(now/1000*b.g+b.a)*.6); x.drawImage(b.im,-s/2,-s/2,s,s); x.restore(); });
    const g = x.createRadialGradient(cx,cy,0,cx,cy,R*(.12+t*t*.22)); g.addColorStop(0,"#fff6dc"); g.addColorStop(.35,mez("#f0508c",e.cab[1],t)); g.addColorStop(1,"transparent"); x.globalAlpha = .55+t*.4; x.fillStyle = g; x.fillRect(0,0,W,H);
    if(t>.86){ x.globalAlpha = Math.min(1,(t-.86)/.13); x.fillStyle = "#fff4dc"; x.fillRect(0,0,W,H); } x.globalAlpha = 1;
    const p = t<.12?0:Math.min(1,(t-.12)/.68), ea = p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, an = Math.round(ahora+(e.anio-ahora)*ea); ano.textContent = MIN(an===0?1:an);
    if(p>0 && p<1 && now-tic>120){ tic = now; Son.nota(900+p*500,0,.03,{tipo:"square",vol:.025}); }
    if(t<1) raf = requestAnimationFrame(cuadro); else llegar();
  })(t0);
}
function llegada(o, v){
  const e = v.e; ponPref({ hecho:v.k, fuera:pref().fuera===hoy()?null:pref().fuera }); refrescar();
  o.classList.add("ep-llego");
  o.innerHTML = `<div class="ep-lle-esc">${EpArte.escena(e.id,"celebra")}</div><div class="ep-lle-luz"></div>
    <div class="ep-lle-c"><small>${v.vuelta>0?"Habéis vuelto a":"Habéis aterrizado en"}</small><h2>${esc(e.txt)}</h2><b>${esc(e.nombre)}</b>
      <div class="ep-quien">${["Vale","Achi"].map(q=>`<span><b>${q}</b>${esc(e.papel[q])}</span>`).join("")}</div>
      <p>💡 ${esc(e.dato)}</p>
      <button class="ep-pri" id="epIr">Ver el reto: ${esc(EpRetos[e.reto].titulo)}</button><button class="sec" id="epCasa">Dar una vuelta por casa</button></div>`;
  try{ pintar(); }catch(x){}
  setTimeout(()=>melodia(e.id), 250); vib([30,40,80]);
  const salir = a => { o.classList.add("ep-adios"); document.body.style.overflow = ""; setTimeout(()=>{ o.remove(); enViaje = false; }, quieto()?0:420); if(a) ir("epocas"); };
  o.querySelector("#epIr").onclick = () => salir(1); o.querySelector("#epCasa").onclick = () => salir(0);
  o.querySelector("#epIr").focus({preventScroll:true});
}

/* ---------- tarjeta de Inicio ---------- */
const estado = c => { const R = EpRetos[c.e.reto]; if(c.r.fin) return ["ok","Reto superado. Sello en el pasaporte"]; if(!yo) return ["","Un reto para las dos"];
  const y = R.listo(c,yo), o = R.listo(c,c.o); if(y) return ["", `Tu parte está lista. Falta ${c.o}`]; if(R.aviso){ const a = R.aviso(c); if(a) return ["toca", a]; } return ["toca", o ? `${c.o} ya ha terminado. ¡Te toca!` : `Reto: ${R.titulo}`]; };
function tarjeta(){
  const v = viaje(), e = v.e, p = pref(); letra(e); conciliar(); const c = caso(v), [cl,tx] = estado(c), dia = hoy()===diaMirada(v) || hoy()===v.fecha, nuevo = p.hecho!==v.k;
  return `<button class="ep-tarj ep-pal-${e.id}" onclick="${nuevo?"EPviajar()":"ir('epocas')"}"><span class="ep-tarj-f">${EpArte.escena(e.id)}</span><span class="grow"><small>${nuevo?(dia?"⏳ Hoy hay viaje en el tiempo":"⏳ La máquina del tiempo está lista"):"⏳ Esta semana estáis en"}</small><b>${nuevo?`Viajar a ${esc(e.txt)}`:`${esc(e.txt)} · ${esc(e.nombre)}`}</b><em>${nuevo?esc(e.pista):`${cl==="ok"?"✅ ":cl==="toca"?"👉 ":"⌛ "}${esc(tx)}`}</em></span></button>
    ${epocaPuesta()?`<button class="sec ep-volver" onclick="EPpresente()">Volver al presente</button>`:""}`;
}

/* ---------- la sección ---------- */
function caso(v){ const d = S.epocas||{}, r = (d.r||{})[v.k] || {}; return { v, k:v.k, e:v.e, r, yo, o:yo==="Vale"?"Achi":"Vale" }; }
const sellos = () => Object.values((S.epocas||{}).s||{});
window.V = window.V || {};
V.epocas = () => {
  const v = viaje(), e = v.e, c = caso(v), R = EpRetos[e.reto], p = pref(), px = viaje(1), falta = aDia(px.fecha)-aDia(hoy()), puesta = epocaPuesta(); letra(e); if(c.r.fin) sellar(v); else conciliar();
  const ss = sellos(), sw = (k,on,t,s) => `<div class="ep-aj"><span>${t}<small>${s}</small></span><button class="ep-sw ${on?"on":""}" role="switch" aria-checked="${!!on}" aria-label="${t}" onclick="EPajuste('${k}')"><i></i></button></div>`;
  return `<div class="ep-vista ep-pal-${e.id}">
  <div class="ep-hero">${EpArte.escena(e.id, c.r.fin?"celebra":"feliz")}<span class="ep-ano">${esc(e.txt)}</span><button class="sec ep-atras" onclick="ir('inicio')">Inicio</button><div class="ep-hero-t"><small>${esc(e.lugar)}</small><h2>${esc(e.nombre)}</h2><small>Vale: ${esc(e.papel.Vale)} · Achi: ${esc(e.papel.Achi)}</small></div></div>
  <div class="ep-acc"><button onclick="EPviajar()">🌀<br>Hacer el viaje</button><button class="sec" onclick="EPpostal()">📮<br>Postal</button><button class="sec" onclick="${puesta?"EPpresente()":"EPvestir()"}">${puesta?"🏠<br>Volver al presente":"🎭<br>Vestir la app"}</button></div>
  <div class="card"><h3 class="ep-tit2">${R.icono} ${R.titulo}</h3><p>${R.desc}</p>
    <div class="ep-quien">${["Vale","Achi"].map(q=>{ const l = R.listo(c,q); return `<span class="${l?"ok":""}"><b>${q}${q===yo?" (tú)":""}</b>${l?"✅ Hecho":R.paso?R.paso(c,q):"Por hacer"}</span>`; }).join("")}</div>
    ${yo?R.html(c):`<button onclick="elegirPersona()">¿Quién eres?</button>`}
    ${c.r.fin?`<p style="margin:12px 0 0"><b>🏅 ¡Reto superado!</b> Tenéis un recuerdo nuevo: ${esc(e.souvenir.toLowerCase())}.</p>`:`<p class="muted" style="margin:12px 0 0">Abierto ${falta===1?"hasta esta noche":`${falta} días más`}. Cada una gana 8 ⭐ por su parte y 10 más al terminarlo las dos.</p>`}</div>
  <div class="card"><h3 class="ep-tit2">💡 ¿Sabíais que…?</h3><p style="margin:0">${esc(e.dato)}</p></div>
  <div class="card ep-pal-${px.e.id} ep-prox"><div>${EpArte.escena(px.e.id)}</div><div class="grow"><small class="muted">Próximo viaje: ${falta===1?"mañana":`en ${falta} días`}</small><b style="display:block;margin:3px 0">¿Adivináis la época?</b><span style="font-size:.9rem">«${esc(px.e.pista)}»</span></div></div>
  <div class="card"><h3 class="ep-tit2">🛂 Pasaporte del tiempo</h3><p class="muted">${new Set(ss.map(s=>s.id)).size} de ${E.length} épocas selladas</p><div class="ep-pasa">${E.slice().sort((a,b)=>a.anio-b.anio).map(q=>{ const s = ss.filter(x=>x.id===q.id).sort((a,b)=>b.f.localeCompare(a.f))[0], vista = s || q.id===e.id; return `<button class="ep-sello ${s?"ep-gan":""}" onclick="EPrecuerdo('${q.id}')">${EpArte.recuerdo(q.id)}<span>${vista?esc(q.txt):"¿?"}</span></button>`; }).join("")}</div></div>
  <div class="card"><h3 class="ep-tit2">Ajustes</h3>
    <div class="ep-aj"><span>Día del viaje<small>Para las dos</small></span><select aria-label="Día del viaje" onchange="EPdia(+this.value)">${[1,2,3,4,5,6,0].map(i=>`<option value="${i}" ${i===diaSem()?"selected":""}>${DIAS[i]}</option>`).join("")}</select></div>
    ${sw("mirada",p.mirada!==false,"Vestir la app ese día","Colores, letra y disfraces. Solo en este móvil")}
    ${p.mirada!==false?sw("semana",p.semana,"Dejarla vestida toda la semana","En vez de solo un día"):""}
    ${sw("auto",p.auto!==false,"Viaje automático al abrir","Una vez por semana. Se puede saltar")}
    ${(window.VYA_CONFIG||{}).push?sw("aviso",(S.epocas||{}).aviso!==false,"Avisarnos del viaje","A las 10:30 del día del viaje, a las dos"):""}</div></div>`;
};

/* ---------- acciones ---------- */
window.EPviajar = viajar;
window.EPpresente = () => { ponPref({ fuera:hoy(), puesta:null }); refrescar(); pintar(); toast("🏠 De vuelta al presente"); };
window.EPvestir = () => { ponPref({ puesta:hoy(), fuera:null, hecho:viaje().k }); refrescar(); pintar(); melodia(viaje().e.id); if(esFiesta(hoy())) toast("🎉 Hoy las mascotas siguen con su ropa de fiesta", 3200); };
window.EPajuste = k => { if(k==="aviso"){ const d = datos(); d.aviso = d.aviso===false; guardar(); servidor(); return; } const p = pref(), on = k==="semana" ? !!p.semana : p[k]!==false; ponPref({ [k]:!on, ...(k==="mirada" && on ? { puesta:null } : {}) }); refrescar(); pintar(); };
window.EPdia = d => { datos().dia = d; guardar(); refrescar(); pintar(); servidor(); toast(`🗓️ El viaje será cada ${DIAS[d].toLowerCase()}`); };
function servidor(){ const s = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,""); if(!s) return; fetch(s+"/epocas",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", dia:diaSem(), aviso:(S.epocas||{}).aviso!==false }) }).catch(()=>{}); }

/* mi parte del reto: cada una solo escribe en la suya, así dos móviles a la vez no se pisan */
window.EPmia = cambios => { const v = viaje(), d = datos(); d.r = d.r||{}; const r = d.r[v.k] = d.r[v.k]||{}; r[yo] = Object.assign({}, r[yo], cambios);
  const c = caso(v), R = EpRetos[v.e.reto]; r.pt = r.pt||{};
  const yaEstaba = r.pt[yo], mia = R.listo(c,yo), otraL = R.listo(c,c.o);
  if(mia && !yaEstaba){ r.pt[yo] = 1; darPuntos(yo, 8, `Reto de ${v.e.txt}`, "epoca"); }
  if(mia && otraL && !r.fin) superar(v);
  else if(mia && !yaEstaba) aviso(`⏳ ${yo} ha terminado su parte`, `Te toca a ti: ${R.titulo} (${v.e.txt})`);
  podar(d); guardar(); return c; };
function superar(v){ const d = datos(); d.r[v.k].fin = { en:Date.now() }; d.s = d.s||{}; d.s[v.k] = { id:v.e.id, f:hoy(), en:Date.now() }; ["Vale","Achi"].forEach(q=>darPuntos(q, 10, `Época superada: ${v.e.txt}`, "epoca")); sellar(v); aviso("🏅 ¡Época superada!", `Ya tenéis el sello de ${v.e.txt} en el pasaporte`); }
/* si las dos acaban a la vez, ningún móvil ve terminada la parte de la otra: al juntarse los datos lo cierra uno
   (el de Vale enseguida; el de Achi solo si a los 15 s sigue abierto, para no dar los puntos dos veces) */
let conc = 0;
function conciliar(){ if(conc || !yo) return; const c = caso(viaje()), R = EpRetos[c.e.reto]; if(c.r.fin || !R.listo(c,"Vale") || !R.listo(c,"Achi")) return;
  conc = setTimeout(()=>{ conc = 0; const v = viaje(), x = caso(v); if(x.r.fin || !R.listo(x,"Vale") || !R.listo(x,"Achi")) return; superar(v); guardar(); }, yo==="Vale"?1200:15000); }
function aviso(t,b){ if(window.avisarA) avisarA(yo==="Vale"?"Achi":"Vale", t, b, "./?v=epocas", "epoca"); }
window.EPavisa = aviso;
/* al abrir una ventana, el foco va a la ventana y no al primer botón (si no, parecía elegido y bajaba el scroll) */
window.EPfoco = d => { d.tabIndex = -1; d.style.outline = "none"; d.focus({preventScroll:true}); d.scrollTop = 0; };
/* los retos de hace más de 13 semanas se sueltan (el sello se queda) para no llenar la nube */
function podar(d){ const ks = Object.keys(d.r||{}).sort((a,b)=>+a.slice(1)-+b.slice(1)); while(ks.length>13) delete d.r[ks.shift()]; }
window.EPcaso = () => caso(viaje());

/* espera a que se cierre lo que haya delante (p. ej. la carta que se está leyendo); cada móvil lo ve una vez */
let sellando = 0;
function sellar(v){ if(sellando || pref().sello===v.k) return; let n = 0; sellando = setInterval(()=>{ if(++n>1500){ clearInterval(sellando); sellando = 0; return; } if(document.hidden || enViaje || document.querySelector("dialog[open]")) return; clearInterval(sellando); sellando = 0; ponPref({sello:v.k}); sello(v); }, 500); }
function sello(v){ Son.nota(90,0,.3,{vol:.4,gl:.5}); vib(60);
  abrir(`<div class="ep-dlg ep-pal-${v.e.id} ep-sellar"><h3 class="ep-tit2">¡Época superada!</h3><div class="ep-tampon">${EpArte.recuerdo(v.e.id)}<b>${esc(v.e.txt)}</b><small>${new Date().toLocaleDateString("es",{day:"numeric",month:"short",year:"numeric"})}</small></div><p>Os lleváis de recuerdo: <b>${esc(v.e.souvenir)}</b></p>${memoria(caso(v))}<div class="row"><button class="sec grow" onclick="EPpostal()">📮 Postal</button><button class="grow ep-pri" onclick="cerrar()">¡Genial!</button></div></div>`, EPfoco); confeti(); }
const memoria = c => { try{ return EpRetos[c.e.reto].memoria(c)||""; }catch(e){ return ""; } };
window.EPrecuerdo = id => { const e = por(id), s = Object.entries((S.epocas||{}).s||{}).filter(([,x])=>x.id===id).sort((a,b)=>b[1].f.localeCompare(a[1].f)); letra(e);
  if(!s.length){ toast(id===viaje().e.id ? "Terminad el reto de esta semana para ganar este sello" : "Todavía no habéis viajado aquí 🔒", 2600); return; }
  const [k,x] = s[0], c = { v:{k}, k, e, r:((S.epocas||{}).r||{})[k]||{}, yo, o:yo==="Vale"?"Achi":"Vale" };
  abrir(`<div class="ep-dlg ep-pal-${id}"><h3 class="ep-tit2">${esc(e.nombre)}, ${esc(e.txt)}</h3><div class="ep-mini">${EpArte.escena(id)}</div><p class="muted">Sellado el ${new Date(x.f+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"})}${s.length>1?` · ${s.length} visitas`:""}</p><p>Recuerdo: <b>${esc(e.souvenir)}</b></p>${memoria(c)}<button class="ep-pri" style="width:100%" onclick="cerrar()">Cerrar</button></div>`, EPfoco); };

/* ---------- postal para compartir ---------- */
window.EPpostal = async () => { const v = viaje(), e = v.e; try{
    const svg = EpArte.escena(e.id,"celebra").replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440" '), im = new Image(); im.src = "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); await im.decode();
    try{ await document.fonts.load(`80px "${e.letra}"`); }catch(x){}
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1240; const x = c.getContext("2d"); x.fillStyle = "#fffaf0"; x.fillRect(0,0,1080,1240); x.drawImage(im,50,50,980,882);
    x.strokeStyle = e.claro[5]; x.lineWidth = 6; x.strokeRect(50,50,980,882); x.fillStyle = e.claro[6]; x.textAlign = "center"; x.font = `${Math.round(74*(e.escala||1))}px "${e.letra}",Georgia,serif`; x.fillText(`Saludos desde ${e.txt}`,540,1040,960);
    x.fillStyle = "#3a3040"; x.font = '600 36px "Plus Jakarta Sans",system-ui,sans-serif'; x.fillText(`${e.nombre} · ${e.lugar}`,540,1106,960); x.font = '700 32px "Fredoka",system-ui,sans-serif'; x.fillStyle = "#F0508C"; x.fillText("Vale y Achi, viajeras del tiempo",540,1174,960);
    const b = await new Promise(r=>c.toBlob(r,"image/jpeg",.92)), f = new File([b],`vachi-${e.id}.jpg`,{type:"image/jpeg"});
    window._epPostal = f; const url = URL.createObjectURL(f); if(document.querySelector("dialog[open]")) cerrar();
    abrir(`<div class="ep-dlg ep-pal-${e.id}"><h3 class="ep-tit2">📮 Vuestra postal</h3><img src="${url}" alt="Postal de ${esc(e.txt)}" style="width:100%;border-radius:12px;display:block"><div class="row"><button class="sec" onclick="cerrar()">Cerrar</button><button class="grow ep-pri" onclick="EPcompartir('${url}')">Compartir o guardar</button></div></div>`);
  }catch(x){ toast("No he podido hacer la postal en este móvil",3000); } };
window.EPcompartir = async url => { const f = window._epPostal; try{ if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f]}); return; } }catch(x){ if(x && x.name==="AbortError") return; } const a = document.createElement("a"); a.href = url; a.download = f.name; a.click(); };

/* ---------- mascotas disfrazadas en Inicio y en el tablero de metas ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  window._epModelo = window.modeloSVG; const pareja = window.parejaSVG, fiesta = () => { try{ return window.fiestaHoy && fiestaHoy(); }catch(e){ return null; } };
  window.modeloSVG = (q,exp) => { const id = vista==="metas" && epocaPuesta(); return id && !fiesta() ? EpArte.vestida(id,q,exp) : window._epModelo(q,exp); };
  window.parejaSVG = function(){ const id = epocaPuesta(); if(!id || fiesta()) return pareja.apply(this, arguments); const e = por(id);
    return `<div class="vivo" id="pareja">${["Vale","Achi"].map(q=>{ const a = ((S.animo||{})[hoy()]||{})[q], x = a&&a.v<=1?"triste":a&&a.v===2?"normal":"feliz"; return `<div class="esc" onclick="ir('epocas')">${EpArte.ventana(id,q,x)}<div class="lbl">${esc(e.papel[q])}</div></div>`; }).join("")}</div>`; };
  const ah = window.avisosHTML; window.avisosHTML = function(){ let t = ""; try{ t = tarjeta(); }catch(e){} return t + (ah ? ah.apply(this, arguments) : ""); };
  const bm = V.mas; if(bm) V.mas = () => { const v = viaje(); return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('epocas')"><span>⏳</span><b>Viaje en el tiempo</b><small>Esta semana: ${esc(v.e.txt)}</small></button>`); };
  refrescar(); pintar();
  let dia = hoy(); document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && hoy()!==dia){ dia = hoy(); refrescar(); try{ pintarSeguro(); }catch(e){} } });
});
/* el viaje de la semana: solo al abrir la app, en Inicio y con nada delante */
addEventListener("load", ()=>setTimeout(()=>{ const q = new URLSearchParams(location.search), v = viaje();
  if(q.get("viaje")==="1"){ history.replaceState(null,"",location.pathname+"?v=inicio"); if(yo) viajar(); return; }
  if(pref().auto===false || pref().hecho===v.k || !yo || vista!=="inicio" || hoy()!==diaMirada(v) || document.querySelector("dialog[open]") || document.hidden || scrollY>40) return; viajar(); }, 2100));

const st = document.createElement("style"); st.textContent = `
#epViaje{position:fixed;inset:0;z-index:120;background:#0b0614;overflow:hidden;color:#fff;touch-action:none}
#epViaje canvas{position:absolute;inset:0;width:100%;height:100%}
.ep-reloj{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:244px;text-align:center;padding:16px 22px;border-radius:20px;background:#140c22d9;border:2px solid #ffd98a;box-shadow:0 0 50px #ffd98a55}
.ep-reloj small{display:block;font-size:.7rem;font-weight:800;color:#ffd98a}.ep-reloj b{display:block;font:700 2.7rem/1.1 Fredoka,system-ui;font-variant-numeric:tabular-nums;white-space:nowrap;color:#fff}.ep-reloj span{font-size:.84rem;color:#f0e4ff}
.ep-saltar{position:absolute;right:16px;top:calc(14px + env(safe-area-inset-top));background:#ffffff26;color:#fff;box-shadow:none;border:1px solid #ffffff55}
#epViaje.ep-llego{overflow-y:auto;touch-action:auto;display:flex;flex-direction:column;background:var(--bg)}
.ep-lle-esc{flex:none;height:min(56vh,520px);overflow:hidden}.ep-lle-esc .ep-esc{animation:ep-aterriza 1.6s cubic-bezier(.2,.8,.2,1) both}@keyframes ep-aterriza{from{transform:scale(1.5);filter:blur(12px)}}
.ep-lle-luz{position:absolute;inset:0;background:#fff4dc;animation:ep-luz 1.1s ease-out both;pointer-events:none}@keyframes ep-entra{from{opacity:0;transform:translateY(16px)}}@keyframes ep-luz{to{opacity:0}}
.ep-lle-c{position:relative;margin-top:-26px;flex:1;padding:20px 20px calc(24px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:var(--card);color:var(--ink);text-align:center;animation:ep-entra .7s .35s both}
.ep-lle-c>small{font-weight:700;color:var(--muted)}.ep-lle-c h2{margin:2px 0;font:400 calc(2.7rem*var(--ep-esc))/1.05 var(--ep-letra);color:var(--pink-d)}.ep-lle-c p{font-size:.9rem;line-height:1.4;max-width:420px;margin:10px auto 14px}.ep-lle-c .ep-quien{max-width:420px;margin:12px auto}
.ep-lle-c button{display:block;width:100%;max-width:420px;margin:8px auto 0;padding:13px}.ep-lle-c .ep-pri{background:var(--grad)}.ep-lle-c .sec{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
#epViaje.ep-adios{opacity:0;transform:scale(1.04);transition:opacity .4s,transform .4s;pointer-events:none}
.ep-dlg{color:var(--ink);background:var(--card);margin:-22px;padding:22px}.ep-dlg p{line-height:1.45;margin:0 0 10px}
.ep-sellar{text-align:center}.ep-tampon{display:inline-flex;flex-direction:column;align-items:center;margin:6px auto 12px;padding:14px 24px;border:4px double var(--pink);border-radius:18px;color:var(--pink-d);transform:rotate(-7deg);animation:ep-tampon .5s cubic-bezier(.3,1.5,.5,1) both}.ep-tampon .ep-rec{width:84px;height:84px}.ep-tampon b{font:400 1.4rem var(--ep-letra)}@keyframes ep-tampon{from{transform:rotate(10deg) scale(2.4);opacity:0}}
.ep-mini{height:190px;border-radius:14px;overflow:hidden;margin-bottom:10px}
@media (prefers-reduced-motion:reduce){.ep-lle-luz{display:none}}
`; document.head.appendChild(st);
})();
