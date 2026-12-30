/* =====================================================================
   Vachi · 🎓 Tutoriales absurdos (3/3): la lección
   (Achi, 26 dic: idea 54, "Guías muy serias de cosas que ya sabéis hacer")
   · Cada jueves hay uno nuevo en Inicio, el mismo para las dos, con un solo
     aviso ese día a las 18:30 (lo manda el servidor, ruta /tutoriales).
   · Lección animada con las mascotas → práctica (mantener pulsado) → examen
     de 3 preguntas → diploma. Nadie se va sin diploma.
   · Se le puede mandar uno a la otra cuando se quiera, con indirecta: le
     llega una notificación y sale arriba en su Inicio.
   Datos compartidos: S.tutoriales = { aviso, n:{<id>:{Vale:{n,f},Achi:{n,f}}},
                                       env:[{id,t,de,para,nota,f,hecho}] }
   Vista previa: ?tutorial=semana · ?tutorial=<id del guion>
   ===================================================================== */
(function(){
"use strict";
const T = window.TUTO, R = window.TUarte, A = window.AV_, AN = window.TUanim; if(!T || !R || !A || !AN) return;
const { Son } = A, QS = ["Vale","Achi"], $id = i=>document.getElementById(i);
const yoQ = ()=>{ try{ return QS.includes(yo) ? yo : ""; }catch(e){ return ""; } }, laOtra = q=>q==="Vale"?"Achi":"Vale";
const D = ()=>S.tutoriales || {}, pon = f=>{ const d = S.tutoriales = { ...(S.tutoriales||{}) }; d.n = { ...(d.n||{}) }; d.env = [...(d.env||[])]; f(d); guardar(); };
const por = id=>T.todos.find(t=>t.id===id);

/* ---------- qué tutorial toca: semana 0 = jueves 24 de diciembre de 2026 ---------- */
const aDia = f=>{ const [a,m,d] = f.split("-").map(Number); return Math.round(Date.UTC(a,m-1,d)/864e5); }, CERO = aDia("2026-12-24"), N = T.SEMANALES.length;
const semana = ()=>Math.floor((aDia(hoy())-CERO)/7), deSemana = ()=>T.SEMANALES[((semana()%N)+N)%N], faltan = ()=>7-(((aDia(hoy())-CERO)%7)+7)%7;
const publicados = ()=>T.SEMANALES.slice(0, Math.max(0,Math.min(N, semana()+1)));   // los que aún no han salido no se enseñan
const notaDe = (id,q)=>((D().n||{})[id]||{})[q], numero = t=>String(T.todos.indexOf(t)+1).padStart(3,"0");
const pendientes = ()=>{ const y = yoQ(); return y ? (D().env||[]).filter(e=>e.para===y && e.hecho==null && por(e.t)) : []; };
const cambia = (s,al,pr,y)=>String(s).replace(/\{A\}/g,al).replace(/\{P\}/g,pr).replace(/\{Y\}/g,y).replace(/\{O\}/g,laOtra(y));

/* ================= La lección ================= */
let peli = null, turno = 0, wl = null, C = null;          // C: { t, env, al, pr, y }
const ui = (h,cl="")=>{ const u = $id("tutUI"); if(!u) return null; u.className = "tut-ui "+cl; u.innerHTML = h; return u; };
const cabeza = (q,e="feliz")=>`<svg viewBox="-90 -100 180 180" class="tut-cab" aria-hidden="true">${window.modeloSVG?modeloSVG(q,e):""}</svg>`;
const espera = async s=>{ try{ await peli.espera(s); }catch(e){} };
const vib = n=>{ try{ const p = JSON.parse(localStorage.getItem("vachi-sonido")); if(!p || p.vib!==false) navigator.vibrate && navigator.vibrate(n); }catch(e){} };

function abrirLeccion(t, env){
  if(!yoQ()){ elegirPersona(); return; } if($id("tut") || !t) return; try{ if(document.querySelector("dialog[open]")) cerrar(); }catch(e){}
  const y = yoQ(), al = env ? env.para : QS[(T.todos.indexOf(t)+1)%2]; C = { t, env, y, al, pr:laOtra(al) };
  document.body.insertAdjacentHTML("beforeend",`<div class="tut" id="tut" role="dialog" aria-modal="true" aria-label="${esc(t.tit)}"><canvas id="tutCv"></canvas><div class="tut-toque" id="tutToque"></div><div class="tut-top"><button class="tut-b" id="tutX" aria-label="Salir">✕</button><span id="tutSegs" class="tut-segs" hidden>${t.pasos.map(()=>"<i></i>").join("")}</span><button class="tut-b tut-salta" id="tutS" hidden>Ir al examen</button></div><div class="tut-placa" id="tutPl" aria-live="polite" hidden></div><div class="tut-ui" id="tutUI"></div></div>`);
  document.body.classList.add("tut-abierto"); R.alta(t.x,t.nom,()=>peli); peli = A.crear($id("tutCv"),{ traje:"instituto" }); window.TUpeli = peli; AN.abre({ peli, al, pr:laOtra(al), cosa:t.x }); peli.arranca(); Son.abre();
  $id("tutX").onclick = salir; $id("tutToque").onclick = ()=>peli && !peli.pausa && peli.siguiente(); $id("tutS").onclick = async()=>{ const m = ++turno; peli.corta(); await new Promise(r=>setTimeout(r,60)); if(m===turno && peli) examen(); };
  addEventListener("resize",medir); addEventListener("keydown",tecla); document.addEventListener("visibilitychange",oculta); despierta(); portada();
}
const medir = ()=>peli && peli.medir(), oculta = ()=>{ if(!peli) return; Son.baja(document.hidden); if(!document.hidden) despierta(); };
const tecla = e=>{ if(!$id("tut")) return; if(e.key==="Escape") salir(); else if((e.key==="ArrowRight"||e.key===" ") && !$id("tutUI").innerHTML && e.target.tagName!=="BUTTON"){ e.preventDefault(); peli.siguiente(); } };
async function despierta(){ try{ wl = await navigator.wakeLock.request("screen"); }catch(e){} }
function salir(){ turno++; try{ wl && wl.release(); }catch(e){} if(peli) peli.cierra(); peli = null; AN.cierra(); R.baja(); const e = $id("tut"); if(e) e.remove(); document.body.classList.remove("tut-abierto"); removeEventListener("resize",medir); removeEventListener("keydown",tecla); document.removeEventListener("visibilitychange",oculta); C = null; try{ pintar(); }catch(x){} }

function escenario(plano, entrar){ const t = C.t; peli.cancel = 0; peli.vel = 1; peli.sinSub = false; peli.sub = null; peli.obj = null; peli.cartel = null; peli.act.Vale.obj = peli.act.Achi.obj = null; R.E.v = R.E.m = 0; peli.irA(t.lug,t.hora||"dia","polvo"); peli.mete(t.x,t.nom); const b = peli.bichos[0]; b.x = b.hx; b.emo = b.emo0 = "normal"; peli.poner(C.al,"quieta","normal"); peli.poner(C.pr,"quieta","decidida"); Son.musica("alegre"); AN.escena(plano||"general",entrar); }
const cosaEmo = e=>{ const b = peli && peli.bichos[0]; if(b){ b.emo = e; b.emo0 = e; } };
/* sube la cámara para que la hoja de abajo no tape a nadie */
const despeja = ()=>{ const u = $id("tutUI"), h = u && u.firstElementChild; if(h && peli) AN.hoja(h.offsetTop); };

function portada(){ turno++; escenario("general",true); peli.sinSub = true; const { t, env, y } = C; peli.poner(C.pr,"senalar","decidida"); peli.poner(C.al,"pensar","pensar");
  ui(`<div class="tut-hoja entra">${env&&env.para===y?`<div class="tut-de">${cabeza(env.de,"feliz")}<p><b>${env.de} te manda este tutorial</b>${env.nota?`<span>«${esc(env.nota)}»</span>`:"<span>Sin explicaciones. Tú sabrás.</span>"}</p></div>`:""}
    <small>Instituto Vachi de Cosas Que Ya Sabíais</small><h2>${esc(t.tit)}</h2><p>${esc(t.nivel)}. 5 pasos, una práctica y un examen de 3 preguntas.</p><button class="tut-go" id="tutGo">Empezar la lección</button></div>`);
  $id("tutGo").onclick = ()=>{ Son.abre(); Son.fx("elige"); leccion(); }; despeja(); }

/* «P (emoción, pose): texto» → lo que entiende el director */
function linea(l){ let m; const { t, al, pr, y } = C;
  if((m = l.match(/^E:\s*([\d.]+)/))) return { e:+m[1] }; if((m = l.match(/^FX:\s*(\w+)/))) return { n:{ t:"fx", f:m[1] } };
  m = l.match(/^([PAXN])\s*(?:\(([^)]*)\))?:\s*(.+)$/); if(!m) return null;
  const n = { t:"habla", q:{ P:pr, A:al, X:"b:"+t.x, N:"N" }[m[1]], txt:cambia(m[3],al,pr,y) }; if(m[1]==="X") n.nom = t.nom;
  (m[2]||"").split(",").map(x=>x.trim()).forEach(k=>{ k = { andar:"paseo", correr:"carrera" }[k]||k; if(A.POSES[k] && !n.a) n.a = k; else if(A.EMO[k]) n.e = k; else if(A.OBJ[k]) n.o = k; });
  if(n.a && !n.e && A.EMO[n.a]) n.e = n.a; return { n }; }
async function leccion(){ const mio = ++turno, vivo = ()=>mio===turno && peli; const { t } = C; ui(""); escenario(); $id("tutSegs").hidden = $id("tutS").hidden = false; const pl = $id("tutPl"), sg = $id("tutSegs").children;
  for(let i=0;i<t.pasos.length;i++){ const [ins,txt] = t.pasos[i]; sg[i].className = "on"; pl.hidden = false; pl.innerHTML = `<i>${i+1}</i><b>${esc(cambia(ins,C.al,C.pr,C.y))}</b>`; pl.classList.remove("entra"); void pl.offsetWidth; pl.classList.add("entra"); Son.fx("decide"); QS.forEach(q=>{ peli.act[q].obj = null; peli.poner(q,"quieta","normal"); }); peli.sub = null; AN.plano("general",i>0); await espera(1.5); if(!vivo()) return;
    for(const l of txt.split("\n")){ const x = linea(l.trim()); if(!x) continue; if(x.e!=null){ peli.sub = null; await espera(.15); if(!vivo()) return; AN.hacer(x.e); while(AN.ocupada()){ await espera(.06); if(!vivo()) return; } await espera(x.e>.95?.75:.4); if(!vivo()) return; continue; }
      if(x.n.q && x.n.q[1]===":") cosaEmo(x.n.e||"normal"); if(x.n.f==="agua" && t.x==="planta"){ peli.sub = null; AN.riega(); Son.fx("agua"); await espera(1.7); if(!vivo()) return; continue; } const ok = await peli.rodar({ nodos:[x.n] }); if(!ok || !vivo()) return; }
    sg[i].className = "ok"; }
  peli.sub = null; practica(); }

/* ---------- la práctica: mantener pulsado hasta el final de verdad ---------- */
function practica(){ const mio = ++turno, { t, y } = C; $id("tutPl").hidden = true; $id("tutS").hidden = $id("tutSegs").hidden = true; escenario(); const pra = AN.practica(true); peli.sinSub = true; peli.poner(C.pr,"mirar","pensar"); peli.poner(C.al,"quieta","normal"); let p = 0, pul = false, falla = 0, fin = false, ult = performance.now(), tic = 0;
  const u = ui(`<div class="tut-hoja entra"><small>Práctica</small><h3>${esc(t.prac.txt)}</h3><div class="tut-regla"><i id="tutBar"></i><em></em></div><p id="tutMsg" aria-live="polite">El tribunal observa.</p><button class="tut-go tut-man" id="tutMan">${esc(t.prac.btn)}</button></div>`), b = $id("tutMan"), bar = $id("tutBar"), msg = $id("tutMsg"); despeja();
  const hecho = ()=>{ fin = pra.fin = true; pra.pul = false; R.E.v = R.E.m = 1; AN.remate(); b.disabled = true; bar.style.transform = "scaleX(1)"; b.textContent = "Conseguido"; msg.textContent = falla ? "El tribunal lo ha visto y lo da por bueno." : "A la primera. El tribunal pide que se repita, por incredulidad."; Son.fx("bien"); vib([20,40,60]); cosaEmo("feliz"); QS.forEach(q=>peli.poner(q,"celebrar","feliz")); peli.fx("confeti"); setTimeout(()=>{ if(mio===turno && peli) examen(); },2100); };
  const suelta = ()=>{ if(!pul || fin) return; pul = pra.pul = false; b.classList.remove("ap"); if(p>.12){ AN.resbala(); falla++; if(falla>=4) return hecho(); msg.textContent = cambia(t.prac.casi,C.al,C.pr,y); msg.classList.remove("tiembla"); void msg.offsetWidth; msg.classList.add("tiembla"); Son.fx("mal"); vib(60); cosaEmo("enfado"); peli.poner(C.pr,"enfado","enfado"); } };
  const aprieta = ()=>{ if(fin || pul) return; pul = pra.pul = true; b.classList.add("ap"); msg.textContent = "Siga…"; cosaEmo("normal"); peli.poner(C.pr,"mirar","normal"); peli.poner(C.al,"empujar","decidida"); };
  b.onpointerdown = e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(_){} aprieta(); }; b.onpointerup = b.onpointercancel = suelta; b.oncontextmenu = e=>e.preventDefault(); b.onkeydown = e=>{ if(e.key===" "||e.key==="Enter"){ e.preventDefault(); aprieta(); } }; b.onkeyup = suelta; b.onblur = suelta;
  (function cuadro(now){ if(mio!==turno || !peli || fin) return; const dt = Math.min(.05,(now-ult)/1000||0); ult = now; const a = p;
    p = pul ? p+dt*(p<.88?.42:.07) : Math.max(0,p-dt*.16); if(pul && a<.88 && p>=.88) msg.textContent = "Casi. No suelte ahora."; if(pul && (tic+=dt)>.16){ tic = 0; Son.fx("tic"); } if(!pul && p<=0 && peli.act[C.al].acc==="empujar") peli.poner(C.al,"quieta","normal");
    R.E.v = R.E.m = Math.min(1,p); bar.style.transform = `scaleX(${Math.min(1,p)})`; if(p>=1) return hecho(); requestAnimationFrame(cuadro); })(ult); }

/* ---------- el examen ---------- */
function examen(){ const mio = ++turno, { t, y } = C; $id("tutPl").hidden = $id("tutS").hidden = $id("tutSegs").hidden = true; escenario(); peli.sinSub = true; R.E.v = R.E.m = 1; AN.fija(1); Son.musica("detective"); let i = 0, bien = 0; const f = s=>cambia(s,C.al,C.pr,y);
  const pregunta = ()=>{ if(mio!==turno || !peli) return; const [q,ops,ok,com] = t.ex[i]; cosaEmo("normal"); peli.poner("Vale","quieta","pensar"); peli.poner("Achi","quieta","pensar"); peli.poner(laOtra(y),"mirar","decidida");
    const u = ui(`<div class="tut-hoja tut-ex entra"><small>Examen final · pregunta ${i+1} de ${t.ex.length}</small><h3>${esc(f(q))}</h3><div class="tut-ops">${ops.map((o,k)=>`<button data-k="${k}"><i>${"abc"[k]}</i><span>${esc(f(o))}</span></button>`).join("")}</div><div id="tutCom" aria-live="polite"></div></div>`); despeja(); Son.fx("decide");
    u.querySelectorAll("[data-k]").forEach(b=>b.onclick = ()=>{ const k = +b.dataset.k, si = k===ok; if(si) bien++; u.querySelectorAll("[data-k]").forEach(x=>{ x.disabled = true; if(+x.dataset.k===ok) x.classList.add("ok"); else if(x===b) x.classList.add("ko"); }); Son.fx(si?"bien":"mal"); vib(si?[20,40,40]:80); cosaEmo(si?"feliz":"sorpresa"); peli.poner(y,si?"celebrar":"llorar",si?"feliz":"triste"); peli.poner(laOtra(y),si?"quieta":"reir",si?"feliz":"risa"); if(si) peli.fx("brillo");
      $id("tutCom").innerHTML = `<p class="tut-com"><b>${si?"Correcto.":"Incorrecto, pero con personalidad."}</b> ${esc(f(com))}</p><button class="tut-go" id="tutSig">${i+1<t.ex.length?"Siguiente pregunta":"Que salga el tribunal"}</button>`; despeja(); const s = $id("tutSig"); s.onclick = ()=>{ if(++i<t.ex.length) pregunta(); else titulo(bien); }; s.focus({ preventScroll:true }); s.scrollIntoView({ block:"nearest" }); }); };
  pregunta(); }

/* ---------- el diploma ---------- */
async function titulo(bien){ const mio = ++turno, { t, env, y } = C, NO = T.NOTAS[bien], ya = notaDe(t.id,y), f = hoy(); Son.musica("epica"); escenario("ellas"); peli.sinSub = true; R.E.v = R.E.m = 1; AN.fija(1); AN.birretes(true); cosaEmo("feliz"); QS.forEach(q=>peli.poner(q,"celebrar","feliz")); ui(`<p class="tut-delib">El tribunal delibera<i>.</i><i>.</i><i>.</i></p>`,"centro");
  if(!ya || bien>ya.n || (env && env.para===y && env.hecho==null)) pon(d=>{ if(!ya || bien>ya.n) d.n[t.id] = { ...(d.n[t.id]||{}), [y]:{ n:bien, f } }; if(env && env.para===y){ const k = d.env.findIndex(e=>e.id===env.id); if(k>=0 && d.env[k].hecho==null) d.env[k] = { ...d.env[k], hecho:bien }; } });
  if(env && env.para===y && !env.avisado){ env.avisado = 1; avisar(env.de,`🎓 ${y} ya tiene el diploma`,`${t.dip}. Nota: ${NO.n.toLowerCase()}`,"./?v=inicio","tuto-"+env.id); }
  const cv = await R.diploma({ q:y, otra:laOtra(y), t, nota:bien, f, num:`${numero(t)}/${f.slice(0,4)}` }); await new Promise(r=>setTimeout(r,900)); if(mio!==turno || !peli) return;
  const u = ui(`<div class="tut-dip entra"><div class="tut-papel" id="tutPapel"></div><div class="tut-acc"><button class="tut-go" id="tutCom2">Guardar o compartir</button><button class="tut-go tut-2" id="tutMan2">Mandárselo a ${laOtra(y)}</button></div><button class="tut-lnk" id="tutFin">Volver a casa</button></div>`,"dip");
  cv.setAttribute("role","img"); cv.setAttribute("aria-label",`Diploma de ${y}: ${t.dip}. ${NO.n}`); $id("tutPapel").appendChild(cv); peli.fx("confeti"); Son.fx("juntas");
  setTimeout(()=>{ if(!cv.isConnected) return; cv.sello(cv.getContext("2d")); cv.sellado = 1; Son.fx("derrumbe"); vib([90]); $id("tutPapel").classList.add("pum"); },950);
  $id("tutCom2").onclick = ()=>compartir(cv,t); $id("tutMan2").onclick = ()=>{ salir(); mandar(t.id); }; $id("tutFin").onclick = salir; }
async function compartir(cv,t){ if(!cv.sellado){ cv.sello(cv.getContext("2d")); cv.sellado = 1; } const b = await new Promise(r=>cv.toBlob(r,"image/png")), f = new File([b],`diploma-${t.id}.png`,{ type:"image/png" });
  try{ if(navigator.canShare && navigator.canShare({ files:[f] })){ await navigator.share({ files:[f] }); return; } }catch(e){ if(e && e.name==="AbortError") return; }
  const a = document.createElement("a"), url = URL.createObjectURL(b); a.href = url; a.download = f.name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),4000); toast("🎓 Diploma guardado"); }
async function verDiploma(id){ const t = por(id), y = yoQ(), n = t && notaDe(id,y); if(!n) return; const cv = await R.diploma({ q:y, otra:laOtra(y), t, nota:n.n, f:n.f, num:`${numero(t)}/${n.f.slice(0,4)}` }); cv.sello(cv.getContext("2d")); cv.sellado = 1; if(document.querySelector("dialog[open]")) cerrar();
  abrir(`<div class="tut-ver"><div class="tut-papel" id="tutVer"></div><div class="row" style="gap:8px"><button class="ghost" onclick="TUcatalogo()">Volver</button><span class="grow"></span><button id="tutVerC">Guardar o compartir</button></div></div>`); cv.setAttribute("role","img"); cv.setAttribute("aria-label",`Diploma de ${y}: ${t.dip}`); $id("tutVer").appendChild(cv); $id("tutVerC").onclick = ()=>compartir(cv,t); }

/* ================= Mandar uno, con indirecta ================= */
const avisar = (para,t,c,url,tag)=>{ try{ window.avisarA && window.avisarA(para,t,c,url,tag); }catch(e){} };
let envio = { t:"", nota:"" };
function mandar(id){ const y = yoQ(); if(!y){ elegirPersona(); return; } envio = { t:id, nota:"" }; const t = por(id), o = laOtra(y); if(!t) return; if(document.querySelector("dialog[open]")) cerrar();
  abrir(`<div class="tut-env"><img src="${R.mini(t.x,0,220,"normal")}" alt=""><h3>¿Se lo mandas a ${o}?</h3><p>${esc(t.tit)}</p><label for="tutNota">Con esta indirecta (opcional)</label><input id="tutNota" maxlength="90" placeholder="Escribe la tuya">
    <div class="tut-ch">${T.IND.map(x=>`<button class="sec small" data-ind>${esc(x)}</button>`).join("")}</div>
    <div class="row" style="gap:8px"><button class="ghost" onclick="cerrar()">Mejor no</button><span class="grow"></span><button id="tutEnviar">Mandar a ${o}</button></div></div>`);
  document.querySelectorAll("[data-ind]").forEach(b=>b.onclick = ()=>{ $id("tutNota").value = b.textContent; }); $id("tutEnviar").onclick = enviar; }
function enviar(){ const y = yoQ(), o = laOtra(y), t = por(envio.t), nota = $id("tutNota").value.trim().slice(0,90); if((D().env||[]).some(e=>e.para===o && e.t===t.id && e.hecho==null)){ toast(`${o} ya tiene ese pendiente. Paciencia 😌`,3000); return; }
  const id = uid(); $id("tutEnviar").disabled = true; cerrar(); pon(d=>{ d.env.unshift({ id, t:t.id, de:y, para:o, nota, f:hoy() }); d.env = [...d.env.filter(e=>e.hecho==null).slice(0,20), ...d.env.filter(e=>e.hecho!=null).slice(0,20)]; });
  avisar(o,`🎓 ${y} te manda un tutorial`,`«${t.tit}»${nota?`. ${nota}`:""}`,`./?v=inicio&tutorial=${id}`,"tuto-"+id); toast(`🎓 Mandado a ${o}. Suerte`,2800); }

/* ================= Catálogo ================= */
const ANTES = T.NUEVOS.sem+T.NUEVOS.ind, SITIOS = [["cocina","Cocina"],["bano","Baño"],["cuarto","Dormitorio"],["salon","Salón"]];
function catalogo(){ const y = yoQ(); if(!y){ elegirPersona(); return; } const o = laOtra(y); if(document.querySelector("dialog[open]")) cerrar();
  const fila = t=>{ const m = notaDe(t.id,y), s = notaDe(t.id,o); return `<div class="tut-fila"><img data-x="${t.x}" data-v="${m?1:0}" alt=""><div class="grow"><b>${esc(t.tit)}${!m&&T.todos.indexOf(t)>=ANTES?' <i class="tut-nv">Nuevo</i>':""}</b><small>${m?`Tú: ${T.NOTAS[m.n].n.toLowerCase()}`:"Sin diploma todavía"}${s?`<br>${o}: ${T.NOTAS[s.n].n.toLowerCase()}`:""}</small><div class="tut-fb"><button class="small sec" onclick="TUver('${t.id}')">${m?"Repetir":"Hacer"}</button>${m?`<button class="small sec" onclick="TUdiploma('${t.id}')">Diploma</button>`:""}<button class="small" onclick="TUmandar('${t.id}')">Mandar a ${o}</button></div></div></div>`; };
  abrir(`<div class="tut-cat"><h3>Instituto Vachi de Cosas Que Ya Sabíais</h3><p class="tut-prox">${T.INDIRECTAS.length} clases para hacer o mandar cuando queráis, y una sorpresa cada jueves.</p>
    <div class="tut-fil" role="group" aria-label="Elegir habitación">${[["","Todas"],...SITIOS,["jueves","Los jueves"]].map(([k,n])=>`<button class="small sec" data-fil="${k}" aria-pressed="${k===""}">${n}</button>`).join("")}</div>
    ${SITIOS.map(([k,n])=>`<section data-lug="${k}"><h4>${n}</h4>${T.INDIRECTAS.filter(t=>t.lug===k).reverse().map(fila).join("")}</section>`).join("")}<section data-lug="jueves"><h4>Los jueves</h4>${publicados().slice().reverse().map(fila).join("")}<p class="tut-prox">El próximo sale el jueves${faltan()===1?", mañana":""}.</p></section>
    <div class="tut-av"><span id="tutAvT">Aviso los jueves a las 18:30<small>Uno por semana, a las dos</small></span><button class="lp-sw${D().aviso!==false?" on":""}" role="switch" aria-checked="${D().aviso!==false}" aria-labelledby="tutAvT" onclick="TUaviso(this)"><i></i></button></div><button class="sec" style="width:100%" onclick="cerrar()">Cerrar</button></div>`);
  const cat = document.querySelector(".tut-cat"); if(!cat) return; const fil = cat.querySelectorAll("[data-fil]"); fil.forEach(b=>b.onclick = ()=>{ fil.forEach(x=>x.setAttribute("aria-pressed",x===b)); cat.querySelectorAll("[data-lug]").forEach(s=>s.hidden = !!b.dataset.fil && s.dataset.lug!==b.dataset.fil); });
  /* cada dibujo se hace al asomar: con tantas clases, hacerlos todos de golpe retrasaría la hoja */
  const pinta = i=>{ i.src = R.mini(i.dataset.x,+i.dataset.v,220,+i.dataset.v?"feliz":"normal"); }, im = cat.querySelectorAll("img[data-x]"); if(!window.IntersectionObserver){ im.forEach(pinta); return; } const io = new IntersectionObserver(l=>l.forEach(e=>{ if(e.isIntersecting){ io.unobserve(e.target); pinta(e.target); } }),{ rootMargin:"240px" }); im.forEach(i=>io.observe(i)); }
function aviso(b){ const on = D().aviso===false; pon(d=>{ d.aviso = on; }); if(b){ b.classList.toggle("on",on); b.setAttribute("aria-checked",on); } toast(on?"🔔 Os aviso los jueves":"🔕 Sin aviso de tutoriales"); const s = (window.VYA_CONFIG||{}).push; if(s) fetch(s.replace(/\/+$/,"")+"/tutoriales",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", aviso:on }) }).catch(()=>{}); }

/* ================= Inicio ================= */
function tarjeta(){ const t = deSemana(), y = yoQ(), m = y && notaDe(t.id,y), o = y && laOtra(y), s = y && notaDe(t.id,o), nuevo = faltan()===7;
  if(m) return `<div class="tut-tj tut-hecha"><img src="${R.mini(t.x,1,220,"feliz")}" alt=""><div class="grow"><b>${esc(t.dip)}</b><small>${T.NOTAS[m.n].n}. ${s?`${o}: ${T.NOTAS[s.n].n.toLowerCase()}.`:`${o} aún no se ha presentado.`}</small><div class="tut-fb"><button class="small sec" onclick="TUdiploma('${t.id}')">Ver diploma</button><button class="small sec" onclick="TUcatalogo()">Mandar uno</button></div></div></div>`;
  return `<div class="tut-tj"><button class="tut-tj-a" onclick="TUver('${t.id}')"><span class="tut-lam"><i style="background-image:url(${R.tira(t.x)})"></i><u></u></span><span class="grow"><small>${nuevo?"Tutorial nuevo, hoy":"El tutorial de la semana"}</small><b>${esc(t.tit)}</b><em>${esc(t.nivel)}${s?`. ${o} ya tiene el diploma`:""}</em></span></button><div class="tut-fb"><button class="small" onclick="TUver('${t.id}')">Empezar</button><button class="small sec" onclick="TUcatalogo()">Mandar uno${o?` a ${o}`:""}</button></div></div>`; }
function recibido(){ const p = pendientes(); if(!p.length) return ""; const e = p[0], t = por(e.t); return `<button class="tut-rec" onclick="TUenv('${e.id}')">${cabeza(e.de,"feliz")}<span class="grow"><b>${e.de} te manda un tutorial</b><span>${esc(t.tit)}</span>${e.nota?`<em>«${esc(e.nota)}»</em>`:""}</span><i>${p.length>1?`${p.length} pendientes`:"Hacerlo"}</i></button>`; }
document.addEventListener("DOMContentLoaded",()=>{
  const an = window.animoHoyHTML; if(typeof an==="function") window.animoHoyHTML = function(){ let x = ""; try{ x = tarjeta(); }catch(e){ console.warn("tutoriales:",e); } return x+an.apply(this,arguments); };
  const av = window.avisosHTML; if(typeof av==="function") window.avisosHTML = function(){ let x = ""; try{ x = recibido(); }catch(e){} return x+av.apply(this,arguments); };
  const bm = V.mas; if(bm) V.mas = ()=>bm().replace('<div class="grid2">',`<div class="grid2"><button class="tile" onclick="TUcatalogo()"><span>🎓</span><b>Tutoriales absurdos</b><small>${pendientes().length?`${pendientes().length} pendiente${pendientes().length>1?"s":""} de ${laOtra(yoQ()||"Vale")}`:"Cosas que ya sabíais"}</small></button>`);
  try{ pintar(); }catch(e){} });
/* desde el aviso: el envío puede tardar unos segundos en bajar de la nube */
addEventListener("load",()=>{ const k = new URLSearchParams(location.search).get("tutorial"); if(!k) return; history.replaceState(null,"",location.pathname+"?v=inicio"); let n = 0; const ir = ()=>{ if(!yoQ()) return; if(k==="semana") return abrirLeccion(deSemana()); const e = (D().env||[]).find(x=>x.id===k); if(e) return abrirLeccion(por(e.t),e); if(T.INDIRECTAS.concat(publicados()).some(t=>t.id===k)) return abrirLeccion(por(k)); if(++n<24) setTimeout(ir,500); else toast("Ese tutorial no aparece. Míralo en Más, Tutoriales absurdos",3500); }; setTimeout(ir,900); });
Object.assign(window,{ TUver:id=>{ const e = pendientes().find(x=>x.t===id); abrirLeccion(por(id),e); }, TUenv:id=>{ const e = (D().env||[]).find(x=>x.id===id); if(e) abrirLeccion(por(e.t),e); }, TUmandar:mandar, TUcatalogo:catalogo, TUdiploma:verDiploma, TUaviso:aviso, TUsalir:salir });

/* ================= Estilos ================= */
document.head.insertAdjacentHTML("beforeend",`<style id="vachi-tutoriales">
.tut-tj{margin-bottom:14px;padding:14px;border-radius:26px;background:#fff;color:#1e1528;box-shadow:0 10px 30px #2a173f14}
.tut-tj-a{display:flex;align-items:center;gap:14px;width:100%;padding:0;background:none;box-shadow:none;color:inherit;text-align:left;border-radius:18px}
.tut-lam{position:relative;flex:none;width:116px;height:124px;border-radius:18px;background:#e9e2ff;display:grid;place-items:center;overflow:hidden}.tut-lam i{width:112px;height:112px;background-size:1600% 100%;animation:tut-tira 3s steps(16,jump-none) infinite}@keyframes tut-tira{from{background-position:0 0}to{background-position:100% 0}}@media (prefers-reduced-motion:reduce){.tut-lam i{animation:none}}
.tut-lam u{position:absolute;inset:7px;border:1.5px dashed #7c5cff80;border-radius:12px;pointer-events:none}
.tut-tj-a small{display:block;font-size:.76rem;font-weight:700;color:#7c5cff}.tut-tj-a b{display:block;margin:3px 0 5px;font:400 1.62rem/1.05 "Instrument Serif",Georgia,serif;letter-spacing:-.01em}.tut-tj-a em{display:block;font-style:normal;font-size:.82rem;font-weight:600;color:#6d5f7c}
.tut-fb{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tut-tj>.tut-fb button{flex:1}
.tut-hecha{display:flex;gap:12px;align-items:center}.tut-hecha>img{width:78px;height:78px;flex:none}.tut-hecha b{display:block;font:400 1.2rem/1.1 "Instrument Serif",Georgia,serif}.tut-hecha small{display:block;margin-top:4px;font-size:.78rem;color:#6d5f7c}.tut-hecha .tut-fb{margin-top:8px}
.tut-rec{display:flex;align-items:center;gap:10px;width:100%;margin-bottom:14px;padding:12px 14px;border-radius:22px;text-align:left;color:#1e1528;background:#ffe3ec;box-shadow:none}.tut-rec .tut-cab{width:58px;height:58px;flex:none}.tut-rec b,.tut-rec .grow span,.tut-rec em{display:block}.tut-rec b{font-size:.95rem}.tut-rec .grow span{font-size:.85rem;font-weight:600}.tut-rec em{font:700 1.1rem/1.1 Caveat,cursive;color:#c02763;margin-top:3px}.tut-rec>i{flex:none;font-style:normal;font-size:.78rem;font-weight:700;padding:8px 12px;border-radius:99px;background:#1e1528;color:#fff}
.tut-cat h3{margin:0 0 4px;font:400 1.6rem/1.1 "Instrument Serif",Georgia,serif}.tut-cat h4{margin:18px 0 2px;font-size:.9rem;color:#6d5f7c}.tut-fila{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid #efe8f5}.tut-fila img{width:66px;height:66px;flex:none;border-radius:14px;background:#efeaff}.tut-fila b{display:block;font-size:.95rem;line-height:1.25}.tut-fila small{color:#6d5f7c;font-size:.78rem}.tut-fila .tut-fb{margin-top:8px;gap:6px}.tut-prox{font-size:.84rem;color:#6d5f7c}.tut-nv{display:inline-block;font-style:normal;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:99px;background:#5b3fd0;color:#fff;vertical-align:1px}.tut-fil{display:flex;flex-wrap:wrap;gap:6px}.tut-fil button{min-height:40px}.tut-cat .tut-fil button[aria-pressed=true]{background:#5b3fd0;color:#fff}.tut-cat section[hidden]{display:none}
.tut-av{display:flex;align-items:center;gap:10px;background:#f6f1fb;border-radius:14px;padding:10px 12px;margin-bottom:12px;font-size:.86rem;font-weight:700}.tut-av span{flex:1}.tut-av small{display:block;font-weight:500;color:#6d5f7c}
.tut-env{text-align:center}.tut-env img{width:130px;height:130px}.tut-env h3{margin:4px 0 2px}.tut-env p{margin:0;color:#6d5f7c}.tut-env label{text-align:left}.tut-ch{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.tut-ver .tut-papel canvas{width:100%;height:auto;display:block;border-radius:6px}
body.tut-abierto{overflow:hidden}
</style>`);
/* El modo oscuro automático (oscuro.js) también viste la lección; lo que va en var(--tut-n,…) no lo toca */
document.head.insertAdjacentHTML("beforeend",`<style id="vachi-tutoriales-2">
.tut{position:fixed;inset:0;z-index:110;background:#07040f;color:#1e1528;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.tut canvas#tutCv{position:absolute;inset:0;width:100%;height:100%}.tut-toque{position:absolute;inset:0}
.tut button{box-shadow:none}
.tut-top{position:absolute;left:14px;right:14px;top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;gap:12px;z-index:3;pointer-events:none}.tut-top>*{pointer-events:auto}
.tut-b{min-width:44px;height:44px;padding:0 14px;border-radius:99px;background:#1e1528c0;color:#fff;font-size:.9rem;font-weight:700}.tut-salta{margin-left:auto}
.tut-segs{flex:1;display:flex;gap:5px;pointer-events:none!important}.tut-segs[hidden]{display:none}.tut-segs i{flex:1;height:5px;border-radius:9px;background:#ffffff59}.tut-segs i.on{background:#ffd36b}.tut-segs i.ok{background:#fff}
.tut-placa{position:absolute;left:14px;right:14px;top:calc(68px + env(safe-area-inset-top));display:flex;align-items:center;gap:14px;padding:12px 18px 12px 14px;border-radius:20px;background:#fff;color:#1e1528;z-index:2;pointer-events:none;max-width:520px;margin:0 auto;box-shadow:0 14px 30px #0b041840}.tut-placa[hidden]{display:none}
.tut-placa i{flex:none;font:400 3.4rem/.8 "Instrument Serif",Georgia,serif;color:#d63b76;min-width:34px;text-align:center;padding-bottom:6px}.tut-placa b{font:700 1.12rem/1.25 "Plus Jakarta Sans",system-ui;text-wrap:balance}
.tut-placa.entra{animation:tut-cae .45s cubic-bezier(.2,.9,.3,1.2) both}@keyframes tut-cae{from{transform:translateY(-26px) rotate(-1.4deg);opacity:0}}
.tut-ui{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none}.tut-ui>*{pointer-events:auto}.tut-ui.centro{justify-content:center;align-items:center}
.tut-hoja{max-height:74vh;overflow-y:auto;padding:22px 20px calc(20px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fff;color:#1e1528;width:100%;max-width:560px;margin:0 auto}.tut .entra.tut-hoja,.tut-dip.entra{animation:tut-sube .42s cubic-bezier(.2,.9,.25,1) both}@keyframes tut-sube{from{transform:translateY(36px);opacity:0}}
.tut-hoja>small{display:block;font-size:.8rem;font-weight:700;color:#5b3fd0}.tut-hoja h2{margin:4px 0 6px;font:400 2.3rem/1.02 "Instrument Serif",Georgia,serif;letter-spacing:-.02em;text-wrap:balance}.tut-hoja h3{margin:4px 0 14px;font:700 1.22rem/1.28 "Plus Jakarta Sans",system-ui;text-wrap:balance}.tut-hoja p{margin:0 0 16px;color:#5d4f6c;font-size:.95rem;line-height:1.45}
.tut-go{display:block;width:100%;min-height:54px;padding:14px 18px;border-radius:18px;font-size:1.02rem;font-weight:700;color:#fff;background:#d63b76}.tut-go:disabled{opacity:1;background:#1c8a61}
.tut-de{display:flex;align-items:center;gap:10px;margin:-6px 0 14px;padding:10px 12px;border-radius:18px;background:#ffe3ec}.tut-de .tut-cab{width:58px;height:58px;flex:none}.tut-de p{margin:0;color:#1e1528;font-size:.92rem}.tut-de span{display:block;font:700 1.2rem/1.15 Caveat,cursive;color:#b0245c}
.tut-regla{position:relative;height:20px;border-radius:9px;background:#ece6f6;overflow:hidden;margin-bottom:12px}.tut-regla i{position:absolute;inset:0;background:#7c5cff;transform:scaleX(0);transform-origin:left}.tut-regla em{position:absolute;right:0;top:0;bottom:0;width:12%;border-left:2px dashed #d63b76}
.tut-hoja #tutMsg{min-height:1.45em;font-weight:700;color:#1e1528}.tut-hoja #tutMsg.tiembla{animation:tut-tie .4s;color:#c02763}@keyframes tut-tie{20%{transform:translateX(-7px)}45%{transform:translateX(6px)}70%{transform:translateX(-4px)}}
.tut-man{touch-action:none;-webkit-touch-callout:none}.tut-man.ap{transform:scale(.97);background:#a8265a}
.tut-ops{display:grid;gap:8px}.tut-ops button{display:flex;align-items:center;gap:12px;min-height:54px;padding:10px 14px;border-radius:16px;background:#f3eefb;color:#1e1528;text-align:left;font-weight:600;line-height:1.3}.tut-ops button:disabled{opacity:1}.tut-ops i{flex:none;width:28px;font:400 1.7rem/1 "Instrument Serif",Georgia,serif;color:#5b3fd0;text-align:center}.tut-ops .ok{background:#cdf0df}.tut-ops .ok i{color:#0e6b46}.tut-ops .ko{background:#ffd9e2;text-decoration:line-through}.tut-ops .ko i{color:#b0245c}
.tut-hoja .tut-com{margin:14px 2px;color:#1e1528}.tut-delib{padding:14px 24px;border-radius:99px;background:#fff;font:400 1.5rem "Instrument Serif",Georgia,serif}.tut-delib i{animation:tut-pt 1.2s infinite}.tut-delib i:nth-child(2){animation-delay:.2s}.tut-delib i:nth-child(3){animation-delay:.4s}@keyframes tut-pt{50%{opacity:0}}
.tut-ui.dip{background:var(--tut-n,#120a22d9);justify-content:center;align-items:center;padding:calc(64px + env(safe-area-inset-top)) 18px calc(12px + env(safe-area-inset-bottom))}.tut-dip{display:flex;flex-direction:column;align-items:center;width:100%;max-width:460px;min-height:0;height:100%;justify-content:center}.tut-dip .tut-papel{flex:0 1 auto;min-height:0;display:flex;justify-content:center}.tut-dip .tut-papel canvas{max-width:100%;max-height:calc(100vh - 230px);max-height:calc(100dvh - 230px);border-radius:4px;box-shadow:0 24px 60px #0009;transform:rotate(-1deg)}.tut-papel.pum{animation:tut-pum .32s}@keyframes tut-pum{25%{transform:translate(3px,7px) scale(.985)}60%{transform:translate(-2px,-3px)}}
.tut-acc{display:flex;gap:8px;width:100%;margin-top:18px}.tut-acc .tut-go{min-height:50px;padding:10px;font-size:.92rem}.tut-go.tut-2{background:var(--tut-n,#fff);color:var(--tut-n,#1e1528)}.tut-lnk{background:none;color:#fff;min-height:44px;font-weight:700}
@media (max-height:640px){.tut-hoja h2{font-size:1.8rem}.tut-hoja{padding-top:16px}.tut-ops button{min-height:46px;padding:7px 12px}}
@media (prefers-reduced-motion:reduce){.tut *{animation:none!important}}
html.oscuro body .tut-hoja>small,html.oscuro body .tut-ops i,html.oscuro body .tut-tj-a small{color:var(--tut-n,#b9a8ff)}
html.oscuro body .tut-de span,html.oscuro body .tut-rec em,html.oscuro body .tut-hoja #tutMsg.tiembla{color:var(--tut-n,#ff9dbf)}
html.oscuro body .tut-tj-a em,html.oscuro body .tut-cat h4,html.oscuro body .tut-fila small{color:var(--tut-n,#b8abc9)}
html.oscuro body .tut-prox{color:var(--tut-n,#b8abc9)}html.oscuro body .tut-cat .tut-fil button[aria-pressed=true],html.oscuro body .tut-nv{background:var(--tut-n,#7c5cff);color:var(--tut-n,#fff)}
html.oscuro body .tut-placa i{color:var(--tut-n,#ff7fa9)}
html.oscuro body .tut-lam,html.oscuro body .tut-fila img{background:var(--tut-n,#cfc3f2)}
</style>`);
})();
