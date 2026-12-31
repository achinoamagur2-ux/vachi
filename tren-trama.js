/* =====================================================================
   Vachi · 🎩 La vuelta al mundo en 50 noches — 2/2: cómo se cuenta
   Lee las escenas de tren-trama-textos.js y las representa dentro del tren.
   tren.js la llama en tres sitios: tras el recuerdo (escena), antes de dormir
   (pared) y en la sección (libreta, hilo rojo, permiso). Sin este archivo el
   tren funciona como antes.
   Datos, dentro de S.tren.r[noche][persona]: tele:1 (vio el telegrama),
     tr:1 (vio la escena), d:0|1 (decisión), carta:"…", fin:1 (vio la noche 51).
   S.tren.libre = "AAAA-MM-DD", el día que no cuenta (también en S.eventos).
   ===================================================================== */
window.TrTrama = (()=>{
"use strict";
const { E, GENTE, PARED, ECO, VUELTA2 } = window.TRAMA, L = window.TREN.L, N = L.length, idx = {}; L.forEach((p,i)=>idx[p.id]=i);
const yoQ = () => { try{ return yo; }catch(e){ return ""; } }, otra = q => q==="Vale" ? "Achi" : "Vale", $id = i => document.getElementById(i), espera = ms => new Promise(r=>setTimeout(r,ms));
const R = () => (S.tren||{}).r || {}, reg = (n,q) => (R()[n]||{})[q] || {}, noches = Object.keys(E).filter(k=>k in idx).map(k=>idx[k]).sort((a,b)=>a-b);
const mia = campo => Object.keys(R()).map(Number).find(n=>reg(n,yoQ())[campo]!=null);
const vista1 = n => !!reg(n,yoQ()).tr, vistas = () => noches.filter(vista1), finVisto = () => !!reg(N-1,yoQ()).fin;
const calma = () => window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ================= Una escena ================= */
let A = null, pas = null;            // A = lo que presta tren.js; pas = quien está sentado enfrente
const caja = () => document.querySelector("#trn .trn-in");
function capa(){ let e = $id("trtO"); if(!e){ e = document.createElement("div"); e.id = "trtO"; e.className = "trt-osc"; e.innerHTML = "<i></i><s></s><s></s><s></s>"; const c = caja(); if(c) c.insertBefore(e, c.querySelector(".trn-top")); } return e; }
const oscuro = si => { const e = capa(); void e.offsetWidth; e.classList.toggle("ver", si); };
function golpe(i=0){ A.Son.pared(); const e = capa(), s = e.querySelectorAll("s")[i%3]; e.classList.add("hay"); s.classList.remove("va"); void s.offsetWidth; s.classList.add("va"); try{ navigator.vibrate && JSON.parse(localStorage.getItem("vachi-sonido")||"{}").vib!==false && navigator.vibrate(22); }catch(x){} }
async function golpes(n){ await espera(500); for(let i=0;i<n;i++){ if(!A.sigue(A.c)) return; golpe(i); await espera(i===n-2 && n>2 ? 760 : 620); } await espera(500); }
const boton = (h,b,cl="") => new Promise(r=>{ A.panel(h+`<button class="trn-go" id="trnGo">${b}</button>`,cl); $id("trnGo").onclick = ()=>{ A.Son.toque(); r(); }; });
const enPlural = q => q==="una voz fuera"||q==="una voz";

async function telegrama(t){ const l = t.split(/(?<= STOP) /); A.panel(`<div class="trt-tel" aria-label="${esc(t)}"><b>TELEGRAMA</b><p aria-hidden="true">${l.map((x,i)=>`<span style="--i:${i}">${esc(x).replace(/ STOP$/," <i>STOP</i>")}</span>`).join(" ")}</p></div><button class="trn-go" id="trnGo">Guardarlo</button>`,"trt-p"); A.Son.papel(); await new Promise(r=>$id("trnGo").onclick = ()=>{ A.Son.toque(); r(); }); }
const papel = (ti,tx) => { A.Son.papel(); return boton(`<div class="trt-pap"><small>${esc(ti)}</small><p>${esc(tx)}</p></div>`,"Seguir","trt-p"); };
async function toca(n,txt){ let k = 0; A.panel(`<button class="trt-toca" id="trtT"><i></i><b>${esc(txt)}</b><span>${"<u></u>".repeat(n)}</span></button>`,"trt-p"); const b = $id("trtT"); await new Promise(r=>b.onclick = ()=>{ if(k>=n) return; golpe(k); b.querySelectorAll("u")[k].className = "on"; b.classList.remove("late"); void b.offsetWidth; b.classList.add("late"); if(++k===n) setTimeout(r,650); }); A.panel(""); await espera(900); }

async function decide(n,d,E0){ const y = yoQ(), o = otra(y), ro = reg(n,o); A.Z.espera();
  A.panel(`<p class="trn-pide">${esc(d.p)}</p><div class="trn-ops">${d.ops.map((x,i)=>`<button data-i="${i}">${esc(x)}</button>`).join("")}</div>`,"trn-preg");
  const i = await new Promise(r=>$id("trnP").querySelectorAll("[data-i]").forEach(b=>b.onclick = ()=>{ A.Son.toque(); r(+b.dataset.i); }));
  A.anota(n,{ d:i }); await lineas(d.ramas[i],n,E0); if(!A.sigue(A.c)) return;
  if(ro.d!=null) await boton(`<div class="trn-nota"><small>${esc(o)} pasó antes por aquí</small><p>${esc((ro.d===i?d.igual:d.distinto).replace("{O}",o))}</p></div>`,"Seguir"); }
const antesDe = (e)=>{ if(!e.antes) return ""; const k = idx[e.antes], a = reg(k,yoQ()).d, b = reg(k,otra(yoQ())).d; if(a==null) return ""; return b==null || a===b ? e.pre[a?"jj":"ii"] : e.pre.ij; };

async function carta(){ const y = yoQ(), o = otra(y), v = reg(idx.baobabs,y).carta||"";
  A.panel(`<label class="trn-lab" for="trtC">Tu carta para ${esc(o)}. No la verá hasta la última noche.</label><textarea id="trtC" rows="6" maxlength="1200" placeholder="Empieza por una tontería, como dice Libardo">${esc(v)}</textarea><button class="trn-go" id="trnGo">Cerrar el sobre con lacre</button><button class="trn-lnk" id="trtL">Ahora no me sale</button>`,"trt-p");
  await new Promise(r=>{ $id("trtL").onclick = r; $id("trnGo").onclick = ()=>{ const t = $id("trtC").value.trim(); if(!t){ $id("trtC").focus(); return; } A.anota(idx.baobabs,{ carta:t }); A.Son.pared(); r(); }; });
  await A.di([["", reg(idx.baobabs,y).carta ? "Haja se guarda el sobre en la gorra. Dice que ahí no se moja nunca." : "Haja no insiste. Deja el sobre abierto en vuestra libreta, por si te sale otro día."]],A.c); }
async function cartas(){ const y = yoQ(), o = otra(y), suya = reg(idx.baobabs,o).carta, mi = reg(idx.baobabs,y).carta;
  await A.di([["","Haja ha mandado los dos sobres. Huelen a árbol."]],A.c); if(!A.sigue(A.c)) return;
  if(suya){ await boton(`<div class="trt-sob"><i></i><b>Para ${esc(y)}</b></div>`,"Romper el lacre","trt-p"); A.Son.papel(); await boton(`<div class="trt-pap trt-larga"><small>Carta de ${esc(o)}</small><p>${esc(suya)}</p></div>`,"Guardarla","trt-p"); }
  else await boton(`<div class="trn-nota"><p>El sobre de ${esc(o)} está vacío todavía. En cuanto la escriba, su carta aparecerá en vuestra libreta.</p></div>`,"Seguir");
  if(!mi && A.sigue(A.c)) await carta(); }
async function permiso(){ await A.di([["","Punto os deja un último papel. Lleva tres sellos y ninguna fecha."]],A.c); if(!A.sigue(A.c)) return;
  await boton(`<div class="trt-pap trt-sello"><small>Compañía de Horarios</small><p>Permiso para un día que no cuenta. Sin tareas, sin puntos y sin explicaciones. La fecha la ponen ustedes.</p><em>A. Punto</em></div>`,"Guardarlo para elegir el día juntas","trt-p"); }

async function lineas(txt,n,e){ for(const l0 of txt.split("\n")){ const l = l0.trim(); if(!l) continue; if(!A.sigue(A.c)) return; const Z = A.Z;
  if(l[0]==="*"){ await A.di([["",l.slice(1).trim()]],A.c); continue; }
  if(l[0]===">"){ await telegrama(l.slice(1).trim()); continue; }
  if(l[0]!=="#"){ const i = l.indexOf(": "), q = l.slice(0,i); await A.di([[q,l.slice(i+2)]],A.c); continue; }
  const [, k, r] = /^#(\w+)\s*(.*)$/.exec(l), [a,b] = r.split(" | ");
  if(k==="osc") oscuro(true); else if(k==="luz") oscuro(false); else if(k==="golpes") { A.panel(""); await golpes(+r); }
  else if(k==="toca") await toca(+a,b); else if(k==="papel") await papel(a,b); else if(k==="silbato") A.Son.pito();
  else if(k==="sale"){ if(Z.pas){ A.panel(""); Z.sale(); pas = null; A.quien(""); await espera(A.Pel.on?200:3500); } }
  else if(k==="entra"){ if(pas===r) continue; A.panel(""); if(Z.pas){ Z.sale(); await espera(A.Pel.on?200:3500); if(!A.sigue(A.c)) return; } pas = r; A.quien(r); if(!A.Pel.on){ Z.entra(GENTE[r][1]); await espera(2700); } }
  else if(k==="decide") await decide(n,e.decide,e); else if(k==="carta") await carta(); else if(k==="cartas") await cartas(); else if(k==="permiso") await permiso(); } }

const titulo = async (sm,b)=>{ A.panel(""); const k = $id("trnC"); k.className = "trn-cartel trn-credito trt-tit"; k.innerHTML = `<small>${esc(sm)}</small><b>${esc(b)}</b>`; void k.offsetWidth; k.classList.add("ver"); await espera(2500); if(A.sigue(A.c)) k.classList.remove("ver"); await espera(500); };
async function representa(clave,n,sm){ const e = E[clave]; await titulo(sm,e.t); if(!A.sigue(A.c)) return false; await lineas((n!=null?antesDe(e)+"\n":"")+e.g,n,e); if(!A.sigue(A.c)) return false; oscuro(false); return true; }

/* tren.js presta sus piezas y recibe qué toca esta noche */
function de(api){ A = api; const n = api.n, k1 = n%N, p = L[k1], v1 = n<N, e = v1 ? E[p.id] : null, y = yoQ(), tele = v1 && n>0 && mia("tele")==null; pas = p.q.nom; A.quien(p.q.nom);
  return { hay:!!(e||tele), queda:!!(e && e.queda && !tele),
    async escena(){ if(!e && !tele) return;
      if(tele){ if(!await representa("telegrama",null,"La vuelta al mundo en 50 noches")) return; A.anota(n,{ tele:1 }); if(e && e.queda){ A.panel(""); if(A.Z.pas){ A.Z.sale(); await espera(A.Pel.on?200:3500); } if(!A.sigue(A.c)) return; pas = p.q.nom; A.quien(pas); if(!A.Pel.on){ A.Z.entra(p.q.look); await espera(2700); } } }
      if(!e || !A.sigue(A.c)) return; const perd = noches.filter(m=>m<n && !vista1(m)), ult = perd.slice(-3);
      if(perd.length && !vista1(n)) await boton(`<div class="trn-nota trt-ant"><small>Lo que pasó mientras dormías</small>${ult.map(m=>`<p><b>${esc(L[m].c)}.</b> ${esc(E[L[m].id].res)}</p>`).join("")}</div>`,"Seguir","trt-p"); if(!A.sigue(A.c)) return;
      if(await representa(p.id,n,`Noche ${n+1}`)) A.anota(n,{ tr:1 }); },
    /* lo último de cada noche: la pared */
    async pared(){ A.quien(""); if(v1 && mia("tele")==null) return; oscuro(true); A.panel(""); await espera(900); if(!A.sigue(A.c)) return; let [g,t] = v1 ? PARED[p.id] : [2,VUELTA2[n%VUELTA2.length]];
      if(v1 && ECO[p.id]){ const r = eco(n); if(r){ await A.di([["","Alguien pasa un papel por debajo de la puerta."]],A.c); if(!A.sigue(A.c)) return; await telegrama(ECO[p.id].replace("{X}",r[0]).replace("{C}",r[1])); if(!A.sigue(A.c)) return; } }
      if(g) await golpes(g); if(!A.sigue(A.c)) return; await A.di([["",t]],A.c); if(!A.sigue(A.c)) return; oscuro(false);
      if(n===N-1) await noche51(); } }; }
/* la nota que dejó ella misma una noche anterior o, si no hay, la pregunta que hizo: siempre algo suyo */
function eco(n){ const y = yoQ(), l = Object.keys(R()).map(Number).filter(m=>m<n && m<N), nota = l.filter(m=>(reg(m,y).nota||"").trim()), preg = l.filter(m=>reg(m,y).p!=null); if(nota.length){ const m = nota[(n*7)%nota.length]; return [mayus(reg(m,y).nota.trim()), mayus(L[m].c)]; } if(preg.length){ const m = preg[(n*7)%preg.length]; return [mayus(L[m].pr[reg(m,y).p][0]), mayus(L[m].c)]; } return null; }
const mayus = t => t.toLocaleUpperCase("es").replace(/\s+/g," ");
async function noche51(){ await boton(`<p class="trn-pide">Cincuenta noches. Fin del viaje.<br><small>Gracias por no bajaros en ninguna.</small></p>`,"Bajar del tren","trn-buenas"); if(!A.sigue(A.c)) return; pas = null; A.quien(""); if(A.Z.pas){ A.Z.sale(); await espera(A.Pel.on?200:3400); if(!A.sigue(A.c)) return; }
  if(await representa("final",null,"No está en el billete")) A.anota(N-1,{ fin:1 }); }
/* volver a ver una escena suelta, desde la libreta */
async function repite(api,cual){ A = api; const n = api.n, p = L[n%N]; pas = p.q.nom; A.quien(pas); if(cual==="final"){ A.Z.sale(); pas = null; A.quien(""); await espera(3400); if(!A.sigue(A.c)) return; if(await representa("final",null,"No está en el billete")) A.anota(N-1,{ fin:1 }); return; }
  const e = E[p.id]; if(!e.queda){ A.Z.sale(); pas = null; A.quien(""); await espera(3400); if(!A.sigue(A.c)) return; } if(await representa(p.id,n,`Noche ${n+1}`)) A.anota(n,{ tr:1 }); }

/* ================= La sección: libreta, hilo y permiso ================= */
let todo = false;
function hilos(X,Y){ const ya = vistas(), l = []; ya.forEach(n=>(E[L[n].id].hilo||[]).forEach(h=>l.push(h))); if(finVisto()) E.final.hilo.forEach(h=>l.push(h));
  return l.map(([a,b])=>{ const p = L[idx[a]], q = L[idx[b]]; let x1 = X(p.lon), x2 = X(q.lon); const y1 = Y(p.lat), y2 = Y(q.lat), t = (cx,x)=>`<path class="trt-hilo" d="M${cx} ${y1}Q${(cx+x)/2} ${(y1+y2)/2-Math.min(70,Math.abs(x-cx)*.22+14)} ${x} ${y2}"/>`; if(Math.abs(x2-x1)<=500) return t(x1,x2); const s = x2>x1?1:-1; return t(x1,x2-1000*s)+t(x1+1000*s,x2); }).join(""); }
function seccion(){ const y = yoQ(), o = otra(y), t = S.tren||{}; if(!t.ini || !y) return ""; const v = vistas().reverse(), tele = mia("tele"); if(tele==null && !v.length) return "";
  const cartaMia = reg(idx.baobabs,y).carta, cartaSuya = reg(idx.baobabs,o).carta, tocaCarta = vista1(idx.baobabs), fin = finVisto(), v50 = vista1(N-1);
  const it = v.map(n=>`<button class="trt-it" onclick="TRescena(${n})"><small>Noche ${n+1} · ${esc(L[n].c)}</small><b>${esc(E[L[n].id].t)}</b><span>${esc(E[L[n].id].res)}</span></button>`); if(tele!=null) it.push(`<div class="trt-it"><small>La primera noche</small><b>${esc(E.telegrama.t)}</b><span>${esc(E.telegrama.res)}</span></div>`); if(fin) it.unshift(`<button class="trt-it" onclick="TRescena('final')"><small>No está en el billete</small><b>${esc(E.final.t)}</b><span>${esc(E.final.res)}</span></button>`);
  return `<div class="card trt-lib"><h2>El caso del día que falta</h2><p class="muted">${fin?"Caso cerrado. Toca una escena para volver a verla.":"Lo que habéis averiguado. Toca una escena para volver a verla."}</p>${v50&&!fin?`<button class="trt-51" onclick="TRescena('final')">Hay una luz encendida en el compartimento de al lado</button>`:""}<div class="trt-its">${(todo?it:it.slice(0,3)).join("")}</div>${it.length>3?`<button class="small sec trt-mas" onclick="TRlibreta()">${todo?"Ver menos":`Ver las ${it.length} pistas`}</button>`:""}
  ${tocaCarta||cartaMia||fin?`<div class="trt-car"><b>Las cartas</b>${fin?`${cartaSuya?`<button class="small" onclick="TRcartaLeer()">Leer la de ${esc(o)}</button>`:`<span>La de ${esc(o)} aún no está escrita.</span>`}`:`<span>${cartaMia?"La tuya está cerrada.":"La tuya está sin escribir."} ${cartaSuya?`La de ${esc(o)} también está cerrada.`:`La de ${esc(o)}, todavía no.`}</span>`}<button class="small sec" onclick="TRcartaEscribir()">${cartaMia?"Cambiar la mía":"Escribir la mía"}</button></div>`:""}</div>${fin||t.libre?permisoHTML():""}`; }
const larga = f => new Date(f+"T12:00").toLocaleDateString("es",{ weekday:"long", day:"numeric", month:"long" });
function permisoHTML(){ const f = (S.tren||{}).libre, pas0 = f && f<hoy(); return `<div class="card trt-per"><small>Compañía de Horarios</small><h2>Un día que no cuenta</h2><p>${f?pas0?`Fue el ${esc(larga(f))}. No consta en ningún sitio.`:`Será el ${esc(larga(f))}. Ese día no hay tareas, ni puntos, ni avisos.`:"Elegid un día. No habrá tareas, ni puntos, ni avisos."}</p>${pas0?"":`<button onclick="TRdiaLibre()">${f?"Cambiar el día":"Elegir el día"}</button>`}</div>`; }
const esLibre = () => !!(S.tren && S.tren.libre && S.tren.libre===hoy());

window.TRlibreta = ()=>{ todo = !todo; pintar(); };
window.TRcartaEscribir = ()=>{ const y = yoQ(), o = otra(y); abrir(`<h3>Tu carta para ${esc(o)}</h3><p class="muted">Se abre la última noche del viaje.</p><textarea id="trtCa" rows="9" maxlength="1200" aria-label="Tu carta">${esc(reg(idx.baobabs,y).carta||"")}</textarea><div class="row"><button class="sec grow" onclick="cerrar()">Dejarlo</button><button class="grow" onclick="TRcartaGuardar()">Cerrar el sobre</button></div>`); };
window.TRcartaGuardar = ()=>{ const v = document.getElementById("trtCa").value.trim(); if(!v){ toast("El sobre está vacío"); return; } const y = yoQ(), t = S.tren, n = idx.baobabs; t.r = t.r||{}; const r = t.r[n] = t.r[n]||{}; r[y] = { ...(r[y]||{}), carta:v }; guardar(); cerrar(); pintar(); toast("✉️ Cerrada con lacre"); };
window.TRcartaLeer = ()=>{ if(!finVisto()) return; const o = otra(yoQ()); abrir(`<div class="trt-pap trt-larga"><small>Carta de ${esc(o)}</small><p>${esc(reg(idx.baobabs,o).carta||"")}</p></div><div class="row"><button class="grow" onclick="cerrar()">Cerrar</button></div>`); };
window.TRdiaLibre = ()=>{ const f = (S.tren||{}).libre, d = new Date(); d.setDate(d.getDate()+1); abrir(`<h3>¿Qué día no va a contar?</h3><p class="muted">Se apunta en vuestro calendario. Mejor si lo elegís juntas.</p><input type="date" id="trtD" aria-label="Día que no cuenta" min="${fechaLocal(d)}" value="${f||""}"><div class="row">${f?`<button class="sec grow" onclick="TRdiaPon('')">Quitarlo</button>`:`<button class="sec grow" onclick="cerrar()">Luego</button>`}<button class="grow" onclick="TRdiaPon(document.getElementById('trtD').value)">Ponerlo</button></div>`); };
window.TRdiaPon = f=>{ if(f && f<=hoy()){ toast("Tiene que ser un día que aún no haya empezado"); return; } if(!f && !(S.tren||{}).libre){ toast("Elige una fecha"); return; } S.tren.libre = f||""; S.eventos = (S.eventos||[]).filter(e=>e.id!=="dia-que-no-cuenta"); if(f) S.eventos.push({ id:"dia-que-no-cuenta", titulo:"Un día que no cuenta", fecha:f, emoji:"🎫" }); guardar(); if(window.TRservidor) TRservidor(); cerrar(); pintar(); toast(f?`🎫 Permiso para el ${larga(f)}`:"Permiso sin fecha otra vez"); };

/* el día que no cuenta: Tareas descansa y en Inicio está el permiso */
let verTareas = false; window.TRverTareas = ()=>{ verTareas = true; pintar(); };
const descanso = () => `<div class="card trt-per trt-hoy"><small>Compañía de Horarios</small><h2>Hoy no cuenta</h2><p>Permiso firmado por A. Punto. Hoy no hay tareas, ni puntos, ni lunes. Mañana todo seguirá donde estaba.</p><button class="sec" onclick="TRverTareas()">Ver las tareas igualmente</button></div>`;
document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{ const vt = V.tareas; if(vt) V.tareas = function(){ return esLibre() && !verTareas ? descanso() : vt.apply(this,arguments); }; const va = window.avisosSuaves; if(typeof va==="function") window.avisosSuaves = function(){ const l = va.apply(this,arguments); return esLibre() ? l.filter(x=>!/tarea/i.test(x[1])) : l; }; if(esLibre()) try{ pintar(); }catch(e){} },0));

const st = document.createElement("style"); st.textContent = `
.trn,.trt-lib,.trt-per,dialog{--tp:#f6ecd2;--tt:#33231a;--tr:#b3263a;--th:#ff5470;--tl:#ffc46b;--tv:#1c1036;--tb:#fff;--tw:#d6c8f0;--to:rgba(5,3,14,.86);--tc:rgba(255,255,255,.08)}
.trt-osc{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;background:var(--to);opacity:0;transition:opacity 1.1s}.trt-osc.ver{opacity:1}
.trt-osc.hay:not(.ver){opacity:1;background:none}
.trt-osc i{position:absolute;right:0;top:16%;height:46%;width:3px;background:var(--tl);box-shadow:0 0 26px 7px rgba(255,190,100,.5),0 0 90px 34px rgba(255,170,80,.2);animation:trt-luz 4.6s infinite}.trt-osc:not(.ver) i{display:none}@keyframes trt-luz{0%,100%{opacity:.9}46%{opacity:.62}52%{opacity:1}}
.trt-osc s{position:absolute;right:-70px;top:34%;width:140px;height:140px;border-radius:50%;border:2.5px solid var(--tl);opacity:0}.trt-osc s:nth-of-type(2){top:31%}.trt-osc s:nth-of-type(3){top:37%}.trt-osc s.va{animation:trt-onda .95s cubic-bezier(.1,.7,.3,1)}@keyframes trt-onda{0%{opacity:.95;transform:scale(.12)}100%{opacity:0;transform:scale(2.7)}}
.trn-panel.trt-p{gap:12px}.trn-credito.trt-tit b{font-size:clamp(2.2rem,11vw,3.1rem)}
.trn-dice.nadie p{font:400 1.42rem/1.32 "Instrument Serif",Georgia,serif;color:var(--tb)}.trn-dice.nadie{padding-top:4px}
.trt-tel{background:var(--tp);color:var(--tt);border-radius:6px;padding:14px 16px 16px;box-shadow:0 14px 40px rgba(0,0,0,.45);transform:rotate(-.8deg)}.trt-tel b{display:block;font:700 .8rem/1 ui-monospace,Menlo,"Courier New",monospace;border-bottom:1.5px solid var(--tt);padding-bottom:8px;margin-bottom:10px}
.trt-tel p{font:600 1rem/1.62 ui-monospace,Menlo,"Courier New",monospace}.trt-tel span{background:rgba(51,35,26,.09);padding:2px 5px;-webkit-box-decoration-break:clone;box-decoration-break:clone;animation:trt-tira .35s calc(.25s + var(--i)*.42s) both}.trt-tel i{font-style:normal;color:var(--tr)}@keyframes trt-tira{from{opacity:0}}
.trt-pap{background:var(--tp);color:var(--tt);border-radius:4px;padding:18px 20px 20px;box-shadow:0 14px 40px rgba(0,0,0,.35)}.trt-pap small{font-weight:700;font-size:.84rem;color:var(--tt)}.trt-pap p{font:400 1.5rem/1.28 "Instrument Serif",Georgia,serif;margin:6px 0 0;color:var(--tt);overflow-wrap:anywhere}.trt-pap em{display:block;text-align:right;font:italic 400 1.6rem "Instrument Serif",Georgia,serif;margin-top:8px;color:var(--tr)}
.trt-larga{max-height:56vh;overflow-y:auto}.trt-larga p{font-size:1.32rem;white-space:pre-wrap}.trt-ant p{margin-top:8px;font-size:.95rem}.trt-ant{max-height:54vh;overflow-y:auto}
.trt-sob{position:relative;background:var(--tp);color:var(--tt);border-radius:6px;height:170px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:20px;overflow:hidden}.trt-sob::before{content:"";position:absolute;inset:0;background:linear-gradient(to bottom right,transparent 49.6%,rgba(51,35,26,.28) 50%,transparent 50.6%) left/50% 62% no-repeat,linear-gradient(to bottom left,transparent 49.6%,rgba(51,35,26,.28) 50%,transparent 50.6%) right/50% 62% no-repeat}.trt-sob i{position:absolute;left:50%;top:calc(62% - 24px);width:46px;height:46px;margin-left:-23px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#dd5064,var(--tr) 62%);box-shadow:0 2px 5px rgba(0,0,0,.35)}.trt-sob b{font:400 1.5rem "Instrument Serif",Georgia,serif;position:relative;padding-top:0}
.trn .trt-toca{background:var(--tc);border:1.5px solid rgba(255,255,255,.28);border-radius:22px;color:var(--tb);padding:22px 16px;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}.trt-toca b{font-size:1.08rem}.trt-toca span{display:flex;gap:10px}.trt-toca u{width:13px;height:13px;border-radius:50%;border:2px solid var(--tl)}.trt-toca u.on{background:var(--tl)}.trt-toca i{width:54px;height:54px;border-radius:50%;background:var(--tl);opacity:.9;box-shadow:0 0 0 9px rgba(255,196,107,.2)}.trt-toca.late i{animation:trt-late .3s}@keyframes trt-late{40%{transform:scale(.78)}}
.tr-mapa .trt-hilo{fill:none;stroke:#ff5470;stroke-width:3;stroke-linecap:round}
.trt-lib h2{margin-bottom:4px}.trt-lib>.muted{margin:0 0 10px}.trt-its{display:grid;gap:2px}.trt-it{display:block;width:100%;text-align:left;background:none!important;color:var(--ink)!important;box-shadow:none;border-radius:0;padding:12px 0;border-top:1px solid var(--line,rgba(120,100,150,.22))}.trt-its>:first-child{border-top:0}.trt-it small,.trt-it b,.trt-it span{display:block}.trt-it small{color:var(--muted);font-size:.8rem;font-weight:600}.trt-it b{font:700 1.08rem/1.2 Fredoka,system-ui;margin:2px 0 3px}.trt-it span{font-weight:500;font-size:.92rem;line-height:1.42;color:var(--ink2)}.trt-mas{margin-top:6px}
.trt-lib .trt-51{width:100%;background:var(--tv)!important;color:var(--tl)!important;padding:16px;margin-bottom:8px;box-shadow:inset -4px 0 0 var(--tl)}
.trt-car{border-top:1px solid var(--line,rgba(120,100,150,.22));margin-top:10px;padding-top:12px;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}.trt-car b,.trt-car span{flex:1 0 100%}.trt-car span{font-size:.92rem;color:var(--ink2)}
.card.trt-per{background:var(--tp);color:var(--tt);border-color:transparent}.trt-per small{font-weight:700;font-size:.84rem;color:var(--tt)}.trt-per h2{font:400 2rem/1.05 "Instrument Serif",Georgia,serif;margin:4px 0 6px;color:var(--tt)}.trt-per p{margin:0 0 14px;line-height:1.45;color:var(--tt)}.card.trt-per button{background:var(--tr)!important;color:var(--tb)!important;box-shadow:none}
@media (prefers-reduced-motion:reduce){.trt-osc i,.trt-tel span{animation:none}}
`; document.head.appendChild(st);
return { de, repite, seccion, hilos, esLibre, descanso, rol:q=>(GENTE[q]||[""])[0], mira:n=>GENTE[n] && GENTE[n][1], hay:n=>n<N && !!E[L[n].id], vista:vista1 };
})();
