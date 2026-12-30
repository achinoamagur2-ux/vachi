/* =====================================================================
   Vachi · Casa en orden (Achi, 27 dic: "mi problema más grave en casa es
   el orden… zapatos en su lugar, ropa no en toda la casa y no en el suelo")
   Pensado para TDAH y sin regañinas:
   - Rincones: cada foco de desorden dibujado. Se toca cómo está y las
     cosas vuelan a su sitio. Pasados dos días vuelve a "sin mirar",
     nunca a "mal".
   - Cada cosa con su sitio decidido, trucos y un montaje de pocos pasos.
   - Rutinas ancla: un paso cada vez, pegadas a algo que ya haces.
   - A recoger: unos minutos, un botón enorme y misiones pequeñas.
   - Semana sin rachas que se rompan. Nunca se dice quién desordenó.
   Datos: S.ordenEst, S.ordenSitio, S.ordenMont, S.ordenMios, S.ordenFuera,
   S.ordenRut, S.ordenDia, S.ordenVivo, S.ordenAvisos.
   Se carga después de casa.js.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), ordenEst:{}, ordenSitio:{}, ordenMont:{}, ordenMios:[], ordenFuera:{}, ordenRut:{}, ordenDia:{}, ordenVivo:{}, ordenAvisos:{} });
})();
(function(){
const T = "#1e1528";
const yoA = () => { try{ return yo }catch(e){ return "" } };
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const vib = n => { try{ navigator.vibrate && navigator.vibrate(n); }catch(e){} };
const R = (x,y,w,h,f,r=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${T}" stroke-width="1.8"/>`;
const Ln = (d,w=1.8,f="none") => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- Rincones. cosas: [dibujo, color, x,y,giro sueltas, x,y,giro,tamaño en su sitio] ---------- */
const cesta = (x,y,c) => `<path d="M${x-22} ${y-24} H${x+22} L${x+17} ${y} H${x-17}Z" fill="${c}" stroke="${T}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x-20} ${y-16} H${x+20} M${x-18.500} ${y-8} H${x+18.500} M${x-7} ${y-24} L${x-5} ${y} M${x+7} ${y-24} L${x+5} ${y}" stroke="${T}" stroke-width="1.1" opacity=".55"/>`;
const PTS = [
  { id:"zapatos", n:"Zapatos", t:"Zapatos a su sitio", pared:"#ffe3c7", suelo:"#cfae8f", sitio:"Zapatero de la entrada", mueble:"zapatero",
    fondo: R(8,16,30,68,"#7c5cff") + `<circle cx="32" cy="52" r="2.200" fill="#ffd36b"/>` + R(100,34,54,50,"#e2b98c") + Ln("M100 59 H154"),
    cosas:[["zapa","#f0508c",58,86,-14,114,50,0,.6],["zapa","#4fa3ff",82,92,160,140,50,0,.6],["bota","#a5673f",34,90,78,114,74,0,.52],["sandalia","#7c5cff",64,68,30,140,76,0,.58]],
    trucos:["A un paso de la puerta, no en el armario: si hay que andar, no pasa.","Dos pares por persona fuera. El resto, al armario.","Sin tapa ni puerta. Que se pueda dejar caer."],
    montar:["Poner una bandeja o el zapatero justo al lado de la puerta","Elegir dos pares cada una","Subir los demás al armario"] },
  { id:"suelo", n:"Ropa del suelo", t:"Ropa del suelo a la cesta", pared:"#e5dcff", suelo:"#cdb9a4", sitio:"Cesta de la ropa sucia", mueble:"",
    fondo: Ln("M8 84 V46 H12 V62 H58 V84","1.8","#b98a63") + `<path d="M12 60 q2 -12 14 -12 h20 q12 0 12 12 v8 h-46z" fill="#ff9db3" stroke="${T}" stroke-width="1.8"/>`, frente: cesta(130,88,"#ffd9a0"),
    cosas:[["camiseta","#22b07d",74,84,18,122,62,-14,.6],["calcetin","#ffb347",48,92,80,136,60,20,.6],["pantalon","#4fa3ff",94,92,96,130,64,8,.6],["calcetin","#ffb347",22,94,-60,118,60,-20,.55]],
    trucos:["La cesta va donde te quitas la ropa, aunque no sea el sitio más bonito.","Sin tapa: encestar cuenta.","Si dudas si está sucia, no va al suelo. Va a la cesta Otra vez."],
    montar:["Mirar dónde cae la ropa de verdad","Poner ahí una cesta abierta","Quitarle la tapa si tiene"] },
  { id:"silla", n:"Ropa por la casa", t:"Ropa de la silla a su sitio", pared:"#ffe3ef", suelo:"#d8c3cd", sitio:"Cesta Otra vez o armario", mueble:"armario",
    fondo: Ln("M22 30 V88 M22 62 H56 V88 M22 34 H28",3) + R(20,58,40,7,"#f0a868") + R(18,26,8,34,"#f0a868") + Ln("M94 24 H154 M98 24 V88 M150 24 V88",2.6),
    cosas:[["sudadera","#f0508c",40,46,12,110,40,0,.72],["pantalon","#7c5cff",48,60,84,126,42,0,.72],["camiseta","#22b07d",76,90,-20,141,40,0,.68]],
    trucos:["Usada pero no sucia es una categoría. Se merece su cesta: Otra vez.","Tres ganchos valen más que diez perchas.","Cuando la cesta Otra vez se llena, toca lavadora. Sin pensar."],
    montar:["Buscar una cesta o tres ganchos para lo de Otra vez","Ponerla justo donde está la silla","Vaciar la silla una vez, entre las dos"] },
  { id:"vasos", n:"Vasos y tazas", t:"Vasos y tazas a la cocina", pared:"#fff1b8", suelo:"#d8c79a", sitio:"Lavavajillas", mueble:"",
    fondo: R(8,64,62,6,"#b98a63") + Ln("M14 70 V88 M64 70 V88",2.4) + R(98,36,54,52,"#fff",4) + R(103,48,44,34,"#dff3ff",3) + `<circle cx="106" cy="42" r="1.800" fill="#22b07d"/>` + Ln("M103 78 H147 M112 42 H142",1.4),
    cosas:[["taza","#ff7a8a",22,56,0,113,69,0,.56],["vaso","#7c5cff",44,55,0,127,69,0,.56],["taza","#4fa3ff",82,90,0,140,69,0,.56],["vaso","#22b07d",62,55,0,120,58,0,.4]],
    trucos:["Regla de las manos llenas: si vas a la cocina, te llevas uno.","Una bandeja en el salón los junta y luego es un solo viaje.","Un vaso por persona y día, con vuestro color."],
    montar:["Dejar una bandeja en la mesa del salón","Elegir el vaso de cada una"] },
  { id:"llaves", n:"Llaves, gafas y móvil", t:"Llaves y gafas a su bandeja", pared:"#dff5e3", suelo:"#c9b79c", sitio:"Bandeja de la entrada", mueble:"perchero",
    fondo: R(10,60,48,28,"#ffb3c4",8) + R(6,54,12,34,"#ff9db3",5) + R(52,54,12,34,"#ff9db3",5) + R(98,64,54,24,"#e2b98c") + Ln("M125 64 V88"), frente:`<path d="M102 54 H148 Q146 64 136 64 H114 Q104 64 102 54Z" fill="#7fd0b0" stroke="${T}" stroke-width="1.8"/>`,
    cosas:[["llaves","#f0508c",36,58,30,113,50,10,.6],["gafas","#7c5cff",80,92,-14,127,48,0,.55],["movil","#7fb7ff",30,92,74,139,47,16,.5]],
    trucos:["Una bandeja a la vista, a la altura de la mano. Lo que no se ve, no existe.","Las gafas duermen siempre ahí, o siempre en la mesilla. Una de las dos.","Pon el cargador dentro y el móvil irá solo."],
    montar:["Elegir un cuenco o una bandeja bonita","Ponerla en la entrada","Llevar ahí un cargador"] },
  { id:"mesas", n:"Mesas y encimera", t:"Mesas y encimera despejadas", pared:"#cfeeff", suelo:"#b9d3df", sitio:"Caja de Luego lo miro", mueble:"caja",
    fondo: R(6,62,80,6,"#f0a868") + Ln("M14 68 V88 M78 68 V88",2.4) + R(100,22,52,66,"#e2b98c") + Ln("M100 44 H152 M100 66 H152"),
    cosas:[["papel","#7c5cff",24,53,-12,112,34,0,.5],["paquete","#dba869",50,53,0,138,57,0,.55],["libro","#22b07d",74,55,8,134,36,-90,.5],["libro","#f0508c",40,90,20,116,58,-90,.5]],
    trucos:["Una sola caja para todo lo que no sabéis dónde va. Se vacía los domingos.","Las superficies vacías se quedan vacías. Un jarrón ayuda a defenderlas.","Los paquetes se abren de pie, al lado del reciclaje."],
    montar:["Buscar una caja y escribirle Luego lo miro","Vaciar una sola mesa","Poner algo bonito en medio"] }
];
const pts = () => [...PTS.filter(p=>!(S.ordenFuera||{})[p.id]), ...(S.ordenMios||[]).map(m=>({ id:m.id, n:m.n, t:`${m.n} a su sitio`, mio:1, e:m.e, pared:"#f1ebff", suelo:"#cdb9a4", sitio:"", fondo:R(98,44,54,42,"#e2b98c"), frente:`<path d="M96 62 H154 V88 H96Z" fill="#dba869" stroke="${T}" stroke-width="1.8" stroke-linejoin="round"/>`,
  cosas:[[m.e,"",30,84,-10,112,56,0,.7],[m.e,"",58,92,14,126,54,0,.7],[m.e,"",80,76,-20,140,56,0,.7]], trucos:["Ponle un sitio a un paso de donde lo usas.","Mejor abierto que con tapa."], montar:["Decidir el sitio","Ponerle una caja o un gancho"] }))];
const pt = id => pts().find(p=>p.id===id);
const DURA = 2; // días que vale lo que se dijo
const est = id => { const e = (S.ordenEst||{})[id]; return e && -diasHasta(e.f) < DURA ? e.s : null; };
const sitioDe = p => (S.ordenSitio||{})[p.id] || p.sitio;
window.ORestado = () => { const o = {}; let n = 0, s = 0; pts().forEach(p=>{ const e = est(p.id); o[p.id] = e; if(e!=null){ n++; s += [1,.6,.25][e]; } }); return { nota: n ? s/n : null, pts:o }; };
const EST = ["En su sitio","Algo suelto","Por ahí"];

/* ---------- Día de cada una ---------- */
const dia = (q, f=hoy()) => ((S.ordenDia||{})[f]||{})[q] || {};
function apunta(fn){ const f = hoy(), q = yoA()||"Achi"; S.ordenDia = S.ordenDia || {}; Object.keys(S.ordenDia).forEach(k=>{ if(diasHasta(k) < -35) delete S.ordenDia[k]; }); const d = S.ordenDia[f] = S.ordenDia[f] || {}; fn(d[q] = d[q] || {}); }
function premio(n, m){ darPuntos(yoA(), n, m, "limpieza"); if(window.TMcarga) TMcarga(m, n); }

/* ---------- Escena ---------- */
function escena(p, s){
  const g = window.CAcosa, n = s==null ? 0 : s===2 ? 9 : s;
  return `<svg viewBox="0 0 160 104" class="or-esc${s==null?" duda":""}" aria-hidden="true"><rect width="160" height="104" fill="${p.pared}"/><rect y="84" width="160" height="20" fill="${p.suelo}"/>${p.fondo}
    ${p.cosas.map((c,i)=>`<g class="or-i${i<n?" mal":""}" style="--x:${c[2]}px;--y:${c[3]}px;--r:${c[4]}deg;--bx:${c[5]}px;--by:${c[6]}px;--br:${c[7]}deg;--bs:${c[8]};--d:${i*90}ms">${p.mio?`<text text-anchor="middle" y="9" font-size="26">${esc(c[0])}</text>`:g(c[0],c[1])}</g>`).join("")}${p.frente||""}
    ${s===0?`<g class="or-br" fill="#fff" stroke="${T}" stroke-width=".8"><path d="M92 18 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z"/><path d="M76 38 l1.500 -4 l1.500 4 l4 1.500 l-4 1.500 l-1.500 4 l-1.500 -4 l-4 -1.500z"/></g>`:""}</svg>`;
}
const botones = (p, s) => `<div class="or-seg" role="group" aria-label="${esc(p.n)}">${EST.map((t,k)=>`<button class="${s===k?"on k"+k:""}" aria-pressed="${s===k}" onclick="event.stopPropagation();ORponer('${p.id}',${k})">${t}</button>`).join("")}</div>`;
function tarjeta(p){ const s = est(p.id); return `<div class="or-p" data-p="${p.id}"><button class="or-ver" onclick="ORver('${p.id}')" aria-label="${esc(p.n)}: sitio y trucos">${escena(p, s)}</button><div class="or-pt"><b>${esc(p.n)}</b><small>${sitioDe(p)?esc(sitioDe(p)):"Sin sitio todavía"}</small></div>${botones(p, s)}</div>`; }

let espera = 0;
const soltar = () => { if(espera){ clearTimeout(espera); espera = 0; guardar(); } };
addEventListener("pagehide", soltar); document.addEventListener("visibilitychange", ()=>{ if(document.hidden) soltar(); });
/* callado: lo marca una rutina o el modo foco, que ya dan sus propias estrellas */
window.ORponer = (id, s, callado) => {
  const p = pt(id); if(!p) return; const antes = est(id);
  S.ordenEst = S.ordenEst || {}; S.ordenEst[id] = { s, f:hoy() };
  const ya = PERSONAS.some(q=>(dia(q).p||{})[id]);
  if(s===0){ if(id==="zapatos"){ const m = (S.micro||[]).find(x=>x.id==="m-entrada-1"); if(m) m.ultima = hoy(); } }
  if(callado) return;
  document.querySelectorAll(`.or-p[data-p="${id}"]`).forEach(el=>{ const sv = el.querySelector(".or-esc"), n = s===2 ? 9 : s; sv.classList.remove("duda"); sv.querySelectorAll(".or-i").forEach((g,i)=>g.classList.toggle("mal", i<n)); el.querySelector(".or-seg").outerHTML = botones(p, s); });
  vib(s===0 ? 25 : 10); if(s===0 && antes!==0) sonar("tarea");
  clearTimeout(espera); espera = setTimeout(()=>{ espera = 0;
    if(s===0 && antes>0 && !ya){ apunta(d=>{ d.p = {...(d.p||{}), [id]:1}; }); premio(2, `${p.n}: en su sitio`); }
    guardar(); }, vista==="orden" ? 850 : 0);
};

/* ---------- Un rincón: su sitio, trucos y montaje ---------- */
window.ORver = id => { soltar(); const p = pt(id); if(!p) return; const mt = (S.ordenMont||{})[id]||{}, ms = [...new Set((S.casaMuebles||[]).map(m=>m.nombre).filter(Boolean))].slice(0,14);
  abrir(`<div class="or-dlg"><div class="or-p" data-p="${id}">${escena(p, est(id))}<h3>${esc(p.n)}</h3>${botones(p, est(id))}</div>
    <label for="orSi">Su sitio en casa</label><input id="orSi" list="orMu" value="${esc(sitioDe(p))}" placeholder="Decididlo en 30 segundos" onchange="ORsitio('${id}')"><datalist id="orMu">${ms.map(m=>`<option value="${esc(m)}">`).join("")}</datalist>
    <h4>Ponérselo fácil</h4><p class="muted or-sub">Se hace una vez y ahorra discusiones con una misma.</p>${p.montar.map((t,i)=>`<button class="or-mont${mt[i]?" ok":""}" aria-pressed="${!!mt[i]}" onclick="ORmontar('${id}',${i})"><i></i>${esc(t)}</button>`).join("")}
    <h4>Trucos que funcionan</h4><ul class="or-tr">${p.trucos.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    <div class="row" style="margin-top:14px"><button class="ghost small" onclick="ORquitar('${id}')">Quitar rincón</button><span class="grow"></span><button onclick="cerrar()">Listo</button></div></div>`); };
window.ORsitio = id => { const v = $("#orSi").value.trim().slice(0,60); S.ordenSitio = {...(S.ordenSitio||{}), [id]:v}; guardar(); toast("Guardado. Ya tiene su sitio"); };
window.ORmontar = (id, i) => { const m = {...((S.ordenMont||{})[id]||{})}; if(m[i]) m[i] = 0; else m[i] = 1; S.ordenMont = {...(S.ordenMont||{}), [id]:m}; const b = document.querySelectorAll("#dlg .or-mont")[i]; b.classList.toggle("ok", !!m[i]); b.setAttribute("aria-pressed", !!m[i]); vib(20);
  const p = pt(id), todo = p.montar.every((_,k)=>m[k]); if(todo && !m.premio){ m.premio = 1; premio(5, `Montado: ${p.n.toLowerCase()}`); } guardar(); };
let qT = 0; window.ORquitar = id => { if(Date.now()-qT>3000){ qT = Date.now(); toast("Toca otra vez para quitarlo"); return; } if(PTS.some(p=>p.id===id)) S.ordenFuera = {...(S.ordenFuera||{}), [id]:1}; else S.ordenMios = S.ordenMios.filter(m=>m.id!==id); cerrar(); guardar(); };
window.ORnuevo = () => { const f = PTS.filter(p=>(S.ordenFuera||{})[p.id]); abrir(`<h3 style="margin-top:0">Otro rincón</h3>${f.length?`<div class="lp-plant">${f.map(p=>`<button onclick="ORvolver('${p.id}')">${esc(p.n)}</button>`).join("")}</div>`:""}<label>¿Qué anda siempre suelto?</label><div class="row" style="gap:8px"><input id="orNe" value="🎒" maxlength="4" aria-label="Emoji" style="width:62px;text-align:center;font-size:1.4rem"><input id="orNn" placeholder="Bolsos, cables, juguetes…" maxlength="30" style="flex:1"></div><div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="ORcrear()">Añadir</button></div>`); };
window.ORvolver = id => { const o = {...S.ordenFuera}; delete o[id]; S.ordenFuera = o; cerrar(); guardar(); };
window.ORcrear = () => { const n = $("#orNn").value.trim(); if(!n) return; const id = "o"+uid(); S.ordenMios = [...(S.ordenMios||[]), { id, n, e:$("#orNe").value.trim()||"📦" }]; guardar(); ORver(id); };

/* ---------- Rutinas ancla ---------- */
const RUT = {
  salir: { n:"Antes de salir", c:["taza","#ff7a8a"], p:["Hacer la cama","Taza del desayuno al lavavajillas","Lo que no te has puesto, al armario","Llaves, gafas y móvil encima"] },
  llegar:{ n:"Al llegar a casa", c:["zapa","#f0508c"], p:["Zapatos a su sitio","Llaves, gafas y móvil a la bandeja","Abrigo y bolso al perchero","Lo que traes en las manos, a su cuarto"] },
  ropa:  { n:"Al cambiarte de ropa", c:["camiseta","#22b07d"], p:["Lo limpio, al armario","Lo usado una vez, a la cesta Otra vez","Lo sucio, a la cesta. Nada al suelo"] },
  noche: { n:"Antes de dormir", c:["libro","#7c5cff"], p:["Vasos y tazas a la cocina","Ropa del suelo a la cesta","Mesas y encimera despejadas","Lo de mañana, preparado"] }
};
const PASO_PT = [["zapatos",/zapatos a su sitio/i],["llaves",/bandeja/i],["vasos",/vasos y tazas a la cocina/i],["suelo",/suelo/i],["mesas",/mesas y encimera/i],["silla",/otra vez/i]];
const pasosDe = k => ((S.ordenRut||{})[yoA()]||{})[k] || RUT[k].p;
const minutos = k => Math.max(1, Math.round(pasosDe(k).length*.7));
const tocaRut = () => { const h = new Date().getHours(); return h>=5 && h<12 ? "salir" : h>=12 && h<21 ? "llegar" : "noche"; };
const hechaRut = (k, q=yoA()) => !!((dia(q).r||{})[k]);
let J = null;
window.ORrutina = k => { soltar(); if(!RUT[k]) return; J = { k, p:pasosDe(k), i:0, ok:0 }; pintaRut(); };
function pintaRut(){ const p = J.p[J.i], m = PASO_PT.find(([,r])=>r.test(p)), q = m && pt(m[0]);
  abrir(`<div class="or-rut"><div class="or-puntos">${J.p.map((_,i)=>`<i class="${i<J.i?"ok":i===J.i?"now":""}"></i>`).join("")}</div><small>${esc(RUT[J.k].n)}</small>
    <div class="or-rut-e" id="orRe">${q ? escena(q, 2) : `<svg viewBox="-30 -26 60 52" class="or-solo">${CAcosa(...RUT[J.k].c)}</svg>`}</div><h2>${esc(p)}</h2>
    <button class="or-gordo" onclick="ORpaso(1)">Hecho</button><button class="or-luego" onclick="ORpaso(0)">Este hoy no</button></div>`);
  $("#dlg").classList.add("or-noche"); }
window.ORpaso = ok => { if(!J || J.t) return; const p = J.p[J.i], m = PASO_PT.find(([,r])=>r.test(p));
  const sigue = () => { if(!J) return; J.t = 0; J.i++; if(J.i<J.p.length){ if($("#dlg").open) pintaRut(); return; } finRut(); };
  if(!ok) return sigue(); J.ok++; vib(30); sonar("tarea"); if(m) ORponer(m[0], 0, true);
  const e = document.querySelectorAll("#orRe .or-i"); e.forEach(g=>g.classList.remove("mal")); J.t = setTimeout(sigue, e.length ? 900 : 250); };
function finRut(){ const { k, ok } = J, ya = hechaRut(k); J = null; $("#dlg").classList.remove("or-noche");
  if(!ok){ cerrar(); guardar(); toast("Otro rato será. La casa no se va a ningún sitio"); return; }
  apunta(d=>{ d.r = {...(d.r||{}), [k]:1}; }); if(!ya) premio(3, `${RUT[k].n}: hecho`); guardar(); sync();
  abrir(`<div class="or-fin"><div class="or-fin-c">${CAcasita(.9)}</div><h2>${{salir:"Ya puedes irte tranquila",llegar:"Ya estás en casa",ropa:"Ni una prenda perdida",noche:"Buenas noches, casa"}[k]}</h2><p class="muted">${ok} paso${ok>1?"s":""} en un momento.${ya?"":" +3⭐"}</p><button onclick="cerrar()">Listo</button></div>`); }
window.OReditar = k => abrir(`<h3 style="margin-top:0">${esc(RUT[k].n)}</h3><p class="muted" style="margin:0 0 8px">Un paso por línea. Mejor pocos y pequeños. Solo cambia la tuya.</p><textarea id="orTx" rows="6">${esc(pasosDe(k).join("\n"))}</textarea><div class="row wrap" style="margin-top:12px"><button class="ghost" onclick="ORguardaR('${k}',1)">La de siempre</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="ORguardaR('${k}')">Guardar</button></div>`);
window.ORguardaR = (k, reset) => { const l = $("#orTx").value.split("\n").map(x=>x.trim().slice(0,80)).filter(Boolean).slice(0,8), q = yoA()||"Achi", o = {...((S.ordenRut||{})[q]||{})}; if(reset||!l.length) delete o[k]; else o[k] = l; S.ordenRut = {...(S.ordenRut||{}), [q]:o}; cerrar(); guardar(); };

/* ---------- A recoger: unos minutos, un botón enorme ---------- */
const MIS = ["Tres cosas que no son de esta habitación","Algo que lleva ahí más de tres días","Todo lo que haya encima de una silla","Tres cosas del suelo","Una cosa que se pueda tirar","Lo que cabe en una mano, a otro cuarto","Todo lo que sea de tela","Algo de Vale o de Achi que viva en otro sitio","Lo que ves desde el sofá","Un cable suelto","Dos cosas de la mesa","Lo primero que verían unas visitas"];
let G = null;
const misiones = () => { const suelt = pts().filter(p=>est(p.id)>0).sort((a,b)=>est(b.id)-est(a.id)).map(p=>p.t); return [...suelt, ...MIS.slice().sort(()=>Math.random()-.5)]; };
window.ORjuego = min => { soltar(); if(G) clearInterval(G.t); G = { min, fin:Date.now()+min*6e4, n:0, m:misiones(), i:0, en:0, sub:0 };
  try{ navigator.wakeLock && navigator.wakeLock.request("screen").then(l=>{ if(G) G.lock = l; else l.release(); }).catch(()=>{}); }catch(e){}
  const y = yoA(), o = otra(y||"Achi");
  abrir(`<div class="or-jue"><div class="or-jue-h"><b id="orT">${min}:00</b><button onclick="ORinvita()">Avisar a ${o}</button></div><div class="or-mision"><small>Busca</small><b id="orM"></b><button onclick="ORotra()">Otra misión</button></div>
    <button class="or-boton" id="orB" onclick="ORuna()"><svg viewBox="0 0 200 150"><g id="orC"></g><path d="M34 70 H166 L150 138 H50Z" fill="#ffd9a0" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M39 92 H161 M45 115 H155 M80 70 L85 138 M120 70 L115 138" stroke="${T}" stroke-width="2" opacity=".5"/><rect x="66" y="82" width="68" height="46" rx="16" fill="#fff" stroke="${T}" stroke-width="3"/><text id="orN" x="100" y="117" text-anchor="middle" font-family="Fredoka,system-ui" font-weight="700" font-size="34" fill="${T}">0</text></svg><span>Una a su sitio</span></button>
    <div class="or-otra" id="orO"></div><button class="or-luego" onclick="ORfin()">Terminar</button></div>`);
  $("#dlg").classList.add("or-noche"); mision(); G.t = setInterval(tic, 400); };
const mision = () => { const e = $("#orM"); if(e) e.textContent = G.m[G.i % G.m.length]; };
window.ORotra = () => { if(!G) return; G.i++; G.en = 0; mision(); };
window.ORinvita = () => { try{ avisarA(otra(yoA()), `🧺 ${yoA()} está recogiendo`, `${G.min} minutos y ya. ¿Te apuntas desde donde estés?`, "./?v=orden&jugar="+G.min, "orden"); toast(`Avisada ${otra(yoA())}`); }catch(e){} };
const K = Object.entries({ zapa:"#f0508c", camiseta:"#22b07d", calcetin:"#ffb347", taza:"#ff7a8a", libro:"#7c5cff", sudadera:"#4fa3ff", papel:"#7c5cff", llaves:"#f0508c", pantalon:"#4fa3ff", vaso:"#22b07d" });
window.ORuna = () => { if(!G) return; G.n++; G.en++; vib(18); sonar("toque"); $("#orN").textContent = G.n; const c = $("#orC"), [k, col] = K[Math.random()*K.length|0], g = document.createElementNS("http://www.w3.org/2000/svg","g");
  g.setAttribute("class","or-cae"); g.style.setProperty("--x", (64+Math.random()*72).toFixed(0)+"px"); g.style.setProperty("--r", (Math.random()*80-40).toFixed(0)+"deg"); g.innerHTML = CAcosa(k, col); c.appendChild(g); while(c.children.length>7) c.firstChild.remove();
  if(G.en>=3){ G.en = 0; G.i++; mision(); } if(Date.now()-G.sub > 5000) vivo(); };
/* lo que lleva cada una se ve en el otro móvil, como mucho cada 5 s */
function vivo(fin){ const q = yoA(); if(!q || !G) return; G.sub = Date.now(); S.ordenVivo = {...(S.ordenVivo||{}), [q]:{ n:G.n, h:fin ? 0 : G.fin }}; guardar(); }
function tic(){ if(!G) return; if(!$("#orT")||!$("#dlg").open){ acaba(true); return; } const r = Math.max(0, G.fin-Date.now()); $("#orT").textContent = `${Math.floor(r/6e4)}:${String(Math.floor(r/1000)%60).padStart(2,"0")}`;
  const o = otra(yoA()||"Achi"), v = (S.ordenVivo||{})[o]; $("#orO").textContent = v && v.h>Date.now() ? `${o} lleva ${v.n}` : ""; if(!r) ORfin(); }
function acaba(callado){ const n = G.n; clearInterval(G.t); try{ G.lock && G.lock.release(); }catch(e){} $("#dlg").classList.remove("or-noche"); if(n) vivo(true); G = null; let pg = 0;
  if(n){ const d0 = dia(yoA()||"Achi").b||0; pg = Math.max(0, Math.min(10-d0, Math.ceil(n/2))); apunta(d=>{ d.n = (d.n||0)+n; d.b = d0+pg; }); if(pg) premio(pg, `${n} cosa${n>1?"s":""} a su sitio`); guardar(); } return { n, pg }; }
window.ORfin = () => { if(!G) return; const { n, pg } = acaba(), l = pts().filter(p=>est(p.id)!==0);
  abrir(`<div class="or-fin"><div class="or-fin-c">${CAcasita(n?.9:.6)}</div><h2>${n?`${n} cosa${n>1?"s":""} en su sitio`:"Hoy no era el momento"}</h2><p class="muted">${n?`${pg?`+${pg}⭐ `:""}Puedes parar aquí.`:"No pasa nada. La cesta sigue ahí."}</p>${n&&l.length?`<div class="or-que"><b>¿Alguno de estos ya está?</b>${l.map(p=>`<button aria-pressed="false" onclick="ORponer('${p.id}',0,true);this.classList.add('ok');this.disabled=true;guardar()">${esc(p.n)}</button>`).join("")}</div>`:""}<button onclick="cerrar()">Listo</button></div>`); if(n>=5){ try{ confeti(); }catch(e){} } };

/* ---------- Avisos a su hora (servidor /orden) ---------- */
const SERIE = { llegar:18, noche:22 }, horaDe = (k, q) => { const v = ((S.ordenAvisos||{})[q]||{})[k]; return v==null ? SERIE[k] : +v; };   // de serie encendidos (Achi, 30 dic); 0 = sin aviso
window.ORhora = k => horaDe(k, yoA());
const HORAS = { llegar:[14,15,16,17,18,19,20], noche:[20,21,22,23] };
function sync(){ try{ const c = window.VYA_CONFIG||{}, a = {}; if(!c.push) return; PERSONAS.forEach(q=>{ a[q] = { llegar:horaDe("llegar",q), noche:horaDe("noche",q) }; }); const hecho = {}; PERSONAS.forEach(q=>{ hecho[q] = { llegar:hechaRut("llegar",q)?hoy():"", noche:hechaRut("noche",q)?hoy():"" }; });
  const d = JSON.stringify({ avisos:a, hecho }); if(localStorage.getItem("vachi-orden-sync")===d) return;
  fetch(c.push+"/orden",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ hogar:c.codigoHogar||"vale-y-achi", tz:Intl.DateTimeFormat().resolvedOptions().timeZone, avisos:a, hecho }) }).then(r=>{ if(r.ok) localStorage.setItem("vachi-orden-sync", d); }).catch(()=>{}); }catch(e){} }
window.ORsync = sync;
window.ORaviso = (k, h) => { const q = yoA(); if(!q){ toast("Primero dime quién eres (arriba a la derecha)"); return; } S.ordenAvisos = {...(S.ordenAvisos||{}), [q]:{...((S.ordenAvisos||{})[q]||{}), [k]:+h}}; guardar(); sync(); toast(+h ? `Te aviso a las ${h}:00, solo a ti` : "Sin ese aviso"); };
const selector = (k, t) => { const v = horaDe(k, yoA()); return `<label class="or-av"><span>${t}</span><select onchange="ORaviso('${k}',this.value)"><option value="0">Sin aviso</option>${HORAS[k].map(h=>`<option value="${h}"${v===h?" selected":""}>${h}:00</option>`).join("")}</select></label>`; };

/* ---------- Semana ---------- */
function semana(){ const l = [...Array(7)].map((_,i)=>sumarDias(i-6)), algo = f => PERSONAS.some(q=>{ const d = dia(q,f); return d.n||Object.keys(d.p||{}).length||Object.keys(d.r||{}).length; }), k = l.filter(algo).length, n = l.reduce((s,f)=>s+PERSONAS.reduce((a,q)=>a+(dia(q,f).n||0),0),0);
  return `<div class="card"><h2>Estos siete días</h2><div class="or-sem">${l.map(f=>`<div class="${algo(f)?"ok":""}${f===hoy()?" hoy":""}"><i></i><small>${"DLMXJVS"[new Date(f+"T12:00").getDay()]}</small></div>`).join("")}</div><p class="muted or-sub">${k?`${k} día${k>1?"s":""} con un poco de orden${n?` y ${n} cosas en su sitio`:""}. No hace falta que sean todos.`:"En cuanto hagas una cosa pequeña, se enciende el día."}</p></div>`; }

window.ORsiguiente = () => { const p = pts().filter(x=>est(x.id)>0).sort((a,b)=>est(b.id)-est(a.id))[0]; if(p) return { t:p.t, b:"Ya está", f:`ORponer('${p.id}',0)` };
  const k = tocaRut(); if(yoA() && !hechaRut(k)) return { t:`${RUT[k].n}, ${minutos(k)} min`, b:"Empezar", f:`ORrutina('${k}')` };
  const m = window.LPapi && LPapi.planDe(10)[0]; return m ? { t:`${m.t}, ${LPapi.minDe(m)} min`, b:"Ya está", f:`LPhecha('${m.id}')` } : null; };

V.orden = () => { const k = tocaRut(), h = hechaRut(k), otras = Object.keys(RUT).filter(x=>x!==k);
  return `<div class="or-ahora"><div class="or-ah-t"><small>${h?"Hecho hoy":"Ahora, solo esto"}</small><h3>${RUT[k].n}</h3><p>${pasosDe(k).length} pasos, ${minutos(k)} min. De uno en uno.</p><button onclick="ORrutina('${k}')">${h?"Otra vez":"Empezar"}</button></div><svg viewBox="-34 -34 68 68" class="or-ah-d">${CAcosa(...RUT[k].c)}</svg></div>
  <div class="card or-reco"><h2>A recoger</h2><p class="muted or-sub">Tocas el botón por cada cosa que vuelve a su sitio. Cuando acaba el tiempo, se acabó.</p><div class="or-mins">${[3,5,10].map(m=>`<button onclick="ORjuego(${m})"><b>${m}</b> min</button>`).join("")}</div></div>
  <div class="or-tit"><h2>¿Cómo está ahora?</h2><p class="muted">Toca cómo lo ves. Toca el dibujo para decidir su sitio.</p></div>
  <div class="or-grid">${pts().map(tarjeta).join("")}<button class="or-mas" onclick="ORnuevo()"><b>＋</b>Otro rincón</button></div>
  <div class="card"><h2>Pegado a lo que ya haces</h2>${[k,...otras].map(x=>`<div class="or-r"><svg viewBox="-24 -24 48 48">${CAcosa(...RUT[x].c)}</svg><div><b>${RUT[x].n}</b><small>${hechaRut(x)?"Hecho hoy":`${pasosDe(x).length} pasos`}</small></div><button class="small ghost" aria-label="Cambiar pasos: ${RUT[x].n}" onclick="OReditar('${x}')">✎</button><button class="small sec" onclick="ORrutina('${x}')">Empezar</button></div>`).join("")}</div>
  ${semana()}
  <div class="card"><h2>Un empujoncito a su hora</h2><p class="muted or-sub">Solo te llega a ti, y si ya lo has hecho no suena.</p>${selector("llegar","Al llegar a casa")}${selector("noche","Antes de dormir")}</div>
  <button class="lp-faltan" onclick="ir('limpieza')"><b>Limpieza por zonas</b><small>El plan de hoy y el brillo de cada cuarto</small><i>›</i></button>`; };

document.addEventListener("DOMContentLoaded", ()=>{
  try{ TITULOS.orden = ["Casa en","orden"]; }catch(e){}
  const bm = V.mas; V.mas = () => { const n = pts().filter(p=>est(p.id)>0).length; return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('orden')"><span>🧦</span><b>Casa en orden</b><small>${n?`${n} rincón${n>1?"es":""} por colocar`:"Zapatos, ropa y cada cosa en su sitio"}</small></button>`).replace("rincónes","rincones"); };
  const vl = V.limpieza; V.limpieza = () => vl() + `<button class="lp-faltan" onclick="ir('orden')"><b>Casa en orden</b><small>Zapatos, ropa y cada cosa en su sitio</small><i>›</i></button>`;
  $("#dlg").addEventListener("close", ()=>{ if(!G && !J) $("#dlg").classList.remove("or-noche"); if(J && !$("#dlg").open){ clearTimeout(J.t); J = null; $("#dlg").classList.remove("or-noche"); guardar(); } });
  try{ if(["orden","limpieza","mas","inicio"].includes(vista)) pintar(); }catch(e){}
  const q = new URLSearchParams(location.search); setTimeout(()=>{ try{ if(document.querySelector("dialog[open]")||!yoA()) return; if(RUT[q.get("rutina")]) ORrutina(q.get("rutina")); else if(+q.get("jugar")) ORjuego(Math.min(10, +q.get("jugar"))); if(q.get("rutina")||q.get("jugar")) history.replaceState(null, "", "./"); }catch(e){} }, 1700);
  setTimeout(sync, 4000);
});

const st = document.createElement("style"); st.textContent = `
body{--or-am:#ffd36b;--or-ti:#1e1528;--or-bl:#fff}
.or-esc{display:block;width:100%;height:auto;border-radius:16px}
.or-i{transform:translate(var(--bx),var(--by)) rotate(var(--br)) scale(var(--bs));transition:transform .65s var(--d) cubic-bezier(.3,1.35,.5,1)}.or-i.mal{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.72)}
.or-esc.duda{filter:grayscale(.75) opacity(.6)}.or-br path{transform-box:fill-box;transform-origin:center;animation:or-br 2.4s ease-in-out infinite}.or-br path+path{animation-delay:.9s}@keyframes or-br{0%,100%{transform:scale(.2);opacity:0}50%{transform:none;opacity:1}}
.or-ahora{position:relative;display:flex;align-items:center;gap:8px;border-radius:26px;padding:20px;margin-bottom:14px;color:#fff;background:linear-gradient(135deg,#7c5cff,#f0508c)}
.or-ah-t{flex:1;min-width:0}.or-ah-t small{font-weight:700;opacity:.9;font-size:.8rem}.or-ah-t h3{margin:2px 0;font:600 1.55rem/1.1 Fredoka,system-ui;color:#fff}.or-ah-t p{margin:0 0 14px;font-size:.88rem;opacity:.95}.or-ahora .or-ah-t button{background:var(--or-bl);color:var(--or-ti);padding:12px 24px;box-shadow:none}
.or-ah-d{width:112px;flex:none;overflow:visible;transform:rotate(-8deg);animation:or-flota 4s ease-in-out infinite}@keyframes or-flota{50%{transform:rotate(-3deg) translateY(-6px)}}
.or-sub{margin:-2px 0 10px;font-size:.82rem}.or-mins{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.or-mins button{padding:12px 4px}.or-mins b{font:700 1.4rem Fredoka,system-ui}
.or-tit{margin:20px 4px 10px}.or-tit h2{margin:0;font:600 1.2rem Fredoka,system-ui}.or-tit p{margin:2px 0 0;font-size:.82rem}
.or-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.or-grid .or-p{background:#fff;border-radius:22px;padding:8px;box-shadow:var(--sombra);display:flex;flex-direction:column;min-width:0}
.or-ver{display:block;width:100%;padding:0;background:none;box-shadow:none;border:0;border-radius:16px;overflow:hidden}
.or-pt{flex:1;padding:8px 4px 6px}.or-pt b{display:block;font-size:.9rem;line-height:1.2}.or-pt small{color:var(--muted);font-size:.74rem}
.or-seg{display:grid;gap:4px}.or-seg button{background:#f4effb;color:var(--ink2);box-shadow:none;border:0;border-radius:12px;padding:10px 4px;font-size:.8rem;font-weight:650}
.or-seg button.on{color:#fff}.or-seg button.k0{background:#157f58}.or-seg button.k1{background:#a35c00}.or-seg button.k2{background:#6a4be0}
.or-mas{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:none;color:var(--ink2);box-shadow:none;border:2px dashed #d9cce6;border-radius:22px;min-height:110px;font-size:.86rem}.or-mas b{font-size:1.6rem;line-height:1}
.or-r{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #f3edf6}.or-r:last-child{border:0}.or-r svg{width:38px;flex:none}.or-r div{flex:1;min-width:0}.or-r b{display:block;font-size:.92rem}.or-r small{color:var(--muted);font-size:.76rem}
.or-sem{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;margin-bottom:12px}.or-sem i{display:block;width:30px;height:30px;margin:0 auto 4px;border-radius:50%;background:#f1ebf6}.or-sem .ok i{background:linear-gradient(135deg,#ffd36b,#ff7a8a)}.or-sem .hoy small{font-weight:800}.or-sem small{font-size:.74rem;color:var(--muted)}
.or-av{display:flex;align-items:center;gap:12px;margin:0;padding:6px 0;color:var(--ink)}.or-av span{flex:1;font-size:.9rem;font-weight:600}.or-av select{width:130px;margin:0}
.or-dlg h3{margin:10px 0 8px;font:600 1.3rem Fredoka,system-ui}.or-dlg h4{margin:16px 0 4px;font:600 1rem Fredoka,system-ui}.or-dlg .or-seg{grid-template-columns:repeat(3,1fr)}.or-dlg .or-seg button{font-size:.76rem}
.or-mont{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#f7f2fc;color:var(--ink);box-shadow:none;border:0;border-radius:14px;padding:12px;margin-bottom:6px;font-size:.86rem;font-weight:600}.or-mont i{width:20px;height:20px;border-radius:50%;border:2px solid #b9a5cf;flex:none}.or-mont.ok i{background:#157f58;border-color:#157f58;box-shadow:inset 0 0 0 4px #fff}.or-mont.ok{color:var(--muted);text-decoration:line-through}
.or-tr{margin:0;padding-left:18px;font-size:.88rem;line-height:1.45}.or-tr li{margin-bottom:6px}
dialog#dlg.or-noche{background:linear-gradient(170deg,#3b2a63,#1e1528)!important;color:#fff!important;border:0!important}
.or-rut,.or-jue,.or-fin{text-align:center}.or-rut small{font-weight:700;opacity:.85}.or-rut h2{font:600 1.6rem/1.15 Fredoka,system-ui;margin:16px 0 18px;color:#fff;min-height:2.3em;display:grid;place-items:center}
.or-puntos{display:flex;gap:6px;justify-content:center;margin-bottom:12px}.or-puntos i{width:26px;height:6px;border-radius:9px;background:#ffffff33}.or-puntos i.ok{background:#7fe0b4}.or-puntos i.now{background:var(--or-am)}
.or-rut-e{margin-top:12px}.or-solo{width:150px;height:130px}
.or-gordo{width:100%;padding:18px;font-size:1.15rem;background:var(--or-am)!important;color:var(--or-ti)!important;box-shadow:none}.or-luego{background:none!important;box-shadow:none!important;border:0;color:#ffffffcc!important;margin-top:8px;padding:12px 18px;font-size:.88rem}
.or-jue-h{display:flex;align-items:center;justify-content:space-between}.or-jue-h b{font:700 1.8rem Fredoka,system-ui}.or-jue-h button,.or-mision button{background:#ffffff24;color:#fff;box-shadow:none;border:0;font-size:.8rem;padding:10px 14px}
.or-mision{background:#ffffff17;border-radius:20px;padding:12px 14px 14px;margin:10px 0}.or-mision small{opacity:.8;font-weight:700}.or-mision b{display:grid;place-items:center;font:600 1.25rem/1.2 Fredoka,system-ui;min-height:2.4em;margin:2px 0 8px}
.or-boton{position:relative;width:100%;background:#7c5cff!important;color:#fff;border-radius:28px;padding:10px 10px 16px;box-shadow:0 7px 0 #4a31b8!important;touch-action:manipulation}.or-boton:active{transform:translateY(5px)!important;box-shadow:0 2px 0 #4a31b8!important}
.or-boton svg{width:190px;max-width:70%;display:block;margin:0 auto;overflow:visible}.or-boton span{font:600 1.15rem Fredoka,system-ui}
.or-cae{animation:or-cae .5s cubic-bezier(.4,0,.7,1) both}@keyframes or-cae{from{transform:translate(var(--x),-30px) rotate(0) scale(1.5)}to{transform:translate(var(--x),62px) rotate(var(--r)) scale(1.35)}}
.or-otra{min-height:1.5em;margin-top:14px;font-weight:700}
.or-fin-c{width:130px;margin:0 auto}.or-fin-c .ca-casita{width:130px}.or-fin h2{font:600 1.5rem Fredoka,system-ui;margin:8px 0 2px}.or-que{margin:12px 0 16px}.or-que b{display:block;font-size:.88rem;margin-bottom:8px}.or-que button{background:#f4effb;color:var(--ink);box-shadow:none;border:0;padding:10px 13px;margin:3px;font-size:.82rem}.or-que button.ok{background:#157f58;color:#fff;opacity:1}
@media (prefers-reduced-motion:reduce){.or-i{transition:none}.or-br path,.or-ah-d,.or-cae{animation:none!important}.or-cae{transform:translate(var(--x),62px) scale(1.35)}}
`; document.head.appendChild(st);
})();
