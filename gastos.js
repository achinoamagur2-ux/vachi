/* =====================================================================
   Vachi · Gastos de la casa (Achi, 27 dic: "gastos de mes… en forma de
   círculo que cada mes muestra las categorías y cómo cambiaron")
   - Un círculo por mes, categorías con color fijo y cambio frente al mes
     anterior (el mes en curso se compara "a estas alturas").
   - Gastos a mano, fijos de cada mes y desde la foto del ticket.
   - Cuenta común: cuánto pone cada una, cuánto queda y cuánto haría falta.
   Datos: S.gastos {id,desc,monto,pago:"Casa"|"Vale"|"Achi",fecha,saldado,cat,fijo}
          S.gastosFijos {id,desc,monto,cat,dia,pago,desde,no:[meses borrados]}
          S.cuentaCasa {Vale,Achi} = € al mes que pone cada una.
   Lo pagado con la cuenta común nace saldado: no genera deuda entre ellas.
   Sustituye a V.gastos de extras.js (que conserva balance() y saldar()).
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), gastosFijos: [], cuentaCasa: { Vale:0, Achi:0 } });

/* El orden es fijo: así cada color es siempre la misma categoría y los vecinos se distinguen (validado para daltonismo) */
const CATS = [
  ["piso","🏠","Piso",/alquiler|hipoteca|piso|comunidad|renta|fianza|seguro (de )?(la )?(casa|hogar)|\bibi\b/],
  ["super","🛒","Súper",/super|mercadona|lidl|carrefour|alcampo|eroski|\baldi|consum|bonpreu|esclat|caprabo|condis|ametller|\bdia\b|mercado|fruteri|carnicer|pescader|panader|compra|comida|verdura|fruta/],
  ["facturas","💡","Facturas",/\bluz\b|electric|endesa|iberdrola|naturgy|\bgas\b|\bagua\b|internet|fibra|wifi|movil|telefon|vodafone|movistar|orange|digi|factura|netflix|prime|spotify|disney|hbo|suscripci/],
  ["fuera","🍽️","Comer fuera",/restaurante|cena|comer|bar\b|cafe|pizza|sushi|burger|hamburgues|glovo|uber eats|just eat|delivery|vermut|tapas|helado|brunch|caña|cerveza/],
  ["ocio","🎉","Planes y ocio",/cine|concierto|entrada|viaje|vuelo|hotel|airbnb|museo|teatro|fiesta|plan\b|cita|excursi|regalo|juego|libro|padel|piscina/],
  ["transporte","🚇","Transporte",/metro|\bbus\b|autobus|tren|renfe|\btmb\b|taxi|uber|cabify|gasolina|parking|aparcam|peaje|bici|bicing|coche|moto\b|t-?usual|t-?casual/],
  ["cosas","🛋️","Cosas de casa",/ikea|mueble|sofa|lampara|ferreter|leroy|limpieza|detergente|sabana|toalla|cocina|electrodom|lavadora|sarten|planta|decora|papel higienic|bazar/],
  ["salud","🩺","Salud",/farmacia|medic|dentista|psico|optica|gafas|terapia|gimnasio|\bgym\b|hospital|vitamina|peluquer/],
  ["otros","📦","Otros",/$^/]
];
const IDX = Object.fromEntries(CATS.map((c,i)=>[c[0],i]));
const color = id => `var(--ga${IDX[id]!=null?IDX[id]:8})`;
const cat = id => CATS[IDX[id]!=null?IDX[id]:8];
const limpio = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/n\u0303/g,"ñ");
/* gana la palabra que aparece antes: "cena en el mercado" es cenar fuera */
function adivina(txt){ const t = limpio(txt); let mejor = "", pos = 1e9; for(const [id,,,re] of CATS){ const m = t.match(re); if(m && m.index<pos){ pos = m.index; mejor = id; } } return mejor; }
const catDe = g => IDX[g.cat]!=null ? g.cat : (adivina(g.desc) || "otros");

const num = (n,d) => (Math.round(n*100)/100).toLocaleString("es-ES", { useGrouping:"always", minimumFractionDigits:d, maximumFractionDigits:d });
const eur = n => num(n, Math.abs(n%1)>.004 ? 2 : 0) + " €";
const eur0 = n => num(Math.round(n), 0) + " €";
/* "1.234,56", "12.50", "12,5" → número */
function lee(v){ let t = String(v||"").replace(/[^\d.,]/g,""); const c = t.lastIndexOf(","), p = t.lastIndexOf(".");
  if(c>=0 && p>=0) t = c>p ? t.replace(/\./g,"").replace(",",".") : t.replace(/,/g,"");
  else if(c>=0) t = t.replace(",","."); else if(p>=0 && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g,"");
  const n = Math.round(parseFloat(t)*100)/100; return n>0 && n<1e6 ? n : 0; }

/* ---------- Meses ---------- */
const mesHoy = () => hoy().slice(0,7);
const suma = (m,n) => { const d = new Date(+m.slice(0,4), +m.slice(5,7)-1+n, 1, 12); return fechaLocal(d).slice(0,7); };
const nomMes = (m,o) => new Date(m+"-01T12:00").toLocaleDateString("es", o||{ month:"long" });
const diasMes = m => new Date(+m.slice(0,4), +m.slice(5,7), 0).getDate();
const todos = () => S.gastos || [];
const delMes = (m,tope) => todos().filter(g=>(g.fecha||"").slice(0,7)===m && (!tope || +g.fecha.slice(8,10)<=tope));
const total = l => l.reduce((s,g)=>s+(+g.monto||0),0);
function porCat(l){ const o = {}; l.forEach(g=>{ const c = catDe(g); o[c] = (o[c]||0) + (+g.monto||0); }); return o; }
const primero = () => todos().reduce((m,g)=>g.fecha && g.fecha<m ? g.fecha : m, hoy());
/* últimos n meses que acaban en m, sin ir antes del primer gasto */
function serie(m,n){ const ini = primero().slice(0,7), r = []; for(let i=n-1;i>=0;i--){ const x = suma(m,-i); if(x>=ini) r.push(x); } return r.length ? r : [m]; }

let mes = null, elegida = null, verTodo = false, dibujado = "";
const mesVisto = () => { if(!mes || mes>mesHoy()) mes = mesHoy(); return mes; };

/* ---------- Gastos fijos: se apuntan solos el día que toca ---------- */
const fechaFijo = (f,m) => m + "-" + String(Math.min(f.dia||1, diasMes(m))).padStart(2,"0");
function ponerFijos(){
  let n = 0; const ids = new Set(todos().map(g=>g.id));
  (S.gastosFijos||[]).forEach(f=>{ for(let m=f.desde||mesHoy(), k=0; m<=mesHoy() && k<36; m=suma(m,1), k++){
    /* id calculado: si los dos móviles lo apuntan a la vez, es el mismo gasto */
    const id = `fx-${f.id}-${m}`, fecha = fechaFijo(f,m); if(fecha>hoy() || ids.has(id) || (f.no||[]).includes(m)) continue;
    S.gastos.unshift({ id, desc:f.desc, monto:f.monto, pago:f.pago, fecha, saldado:f.pago==="Casa", cat:f.cat, fijo:f.id }); n++; } });
  return n;
}
function fijosAlDia(){ try{ if(ocupada()){ setTimeout(fijosAlDia, 15000); return; } if(ponerFijos()){ pintarSuaveSig = true; guardar(); } }catch(e){} }
const porVenir = () => (S.gastosFijos||[]).filter(f=>(f.desde||"")<=mesHoy() && fechaFijo(f,mesHoy())>hoy() && !(f.no||[]).includes(mesHoy()));

/* ---------- El círculo ---------- */
function anillo(partes, tot, R, G, extra){
  const C = R+G/2+3, hueco = partes.length>1 ? 2.4/R : 0; let a = -Math.PI/2, s = "", e = "";
  if(!(tot>0)) return `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--ga-pista)" stroke-width="${G}"/>`;
  const pt = (r,x) => `${(C+r*Math.cos(x)).toFixed(2)} ${(C+r*Math.sin(x)).toFixed(2)}`;
  partes.forEach(([id,v])=>{ const an = v/tot*2*Math.PI, a0 = a+hueco/2, a1 = Math.max(a0+.02, a+an-hueco/2), on = extra && elegida===id, at = extra ? ` class="ga-gajo${elegida&&!on?" flojo":""}" data-c="${id}" onclick="GAelige('${id}')" role="button" aria-label="${cat(id)[2]}, ${eur(v)}"` : "";
    s += partes.length===1 ? `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${color(id)}" stroke-width="${G}"${at}/>`
      : `<path d="M${pt(R,a0)}A${R} ${R} 0 ${a1-a0>Math.PI?1:0} 1 ${pt(R,a1)}" fill="none" stroke="${color(id)}" stroke-width="${G}"${at}/>`;
    if(extra && v/tot>=.065){ const m = a+an/2; e += `<text x="${(C+R*Math.cos(m)).toFixed(1)}" y="${(C+R*Math.sin(m)+6).toFixed(1)}" text-anchor="middle" font-size="16" pointer-events="none">${cat(id)[1]}</text>`; }
    a += an; });
  return s+e;
}
const ordenadas = o => CATS.map(c=>c[0]).filter(c=>o[c]>0).map(c=>[c,o[c]]);
const flecha = (d,corto) => Math.abs(d)<.5 ? `<i class="ga-d">igual</i>` : `<i class="ga-d ${d>0?"mas":"menos"}">${d>0?"▲":"▼"} ${eur0(Math.abs(d))}${corto?"":d>0?" más":" menos"}</i>`;

function centro(m, l, o){
  const t = total(l);
  if(elegida && o[elegida]>0) return `<small>${cat(elegida)[1]} ${cat(elegida)[2]}</small><b>${eur0(o[elegida])}</b><em>${Math.round(o[elegida]/t*100)}% del mes</em>`;
  return `<small>${m===mesHoy()?"Lleváis":"Gastasteis"}</small><b>${eur0(t)}</b><em>${l.length} gasto${l.length!==1?"s":""}</em>`;
}
function comparacion(m){
  const act = m===mesHoy(), ant = suma(m,-1); if(!delMes(ant).length) return null;
  const tope = act ? +hoy().slice(8,10) : 0; return { l:delMes(ant,tope), txt: act ? `que en ${nomMes(ant)} a estas alturas` : `que en ${nomMes(ant)}` };
}

/* ---------- Vista ---------- */
V.gastos = () => {
  const m = mesVisto(), l = delMes(m), o = porCat(l), t = total(l), ps = ordenadas(o), act = m===mesHoy(), ini = primero().slice(0,7);
  if(elegida && !(o[elegida]>0)) elegida = null;
  const cmp = comparacion(m), oa = cmp ? porCat(cmp.l) : {}, ta = cmp ? total(cmp.l) : 0;
  const llave = m+"|"+Math.round(t), anima = llave!==dibujado; dibujado = llave;
  const R = 88, G = 34, L = (R+G/2+3)*2, pv = act ? porVenir() : [];
  const filas = [...new Set([...ps.sort((a,b)=>b[1]-a[1]).map(p=>p[0]), ...CATS.map(c=>c[0]).filter(c=>oa[c]>0)])];
  const meses6 = serie(m,6);
  return `<div class="ga">
  <div class="card ga-main">
    <div class="ga-mes"><button class="ga-nav" onclick="GAmes(-1)" ${m<=ini?"disabled":""} aria-label="Mes anterior">‹</button><b>${nomMes(m,{month:"long",year:"numeric"})}</b><button class="ga-nav" onclick="GAmes(1)" ${act?"disabled":""} aria-label="Mes siguiente">›</button></div>
    <div class="ga-circ"><svg viewBox="0 0 ${L} ${L}" class="${anima?"entra":""}"><defs><mask id="gaMasc" maskUnits="userSpaceOnUse" x="0" y="0" width="${L}" height="${L}"><circle class="ga-barre" cx="${L/2}" cy="${L/2}" r="${R}" fill="none" stroke="#fff" stroke-width="${G+4}" pathLength="100" stroke-dasharray="100.5 100" transform="rotate(-90 ${L/2} ${L/2})"/></mask></defs><g ${anima?'mask="url(#gaMasc)"':""}>${anillo(ordenadas(o), t, R, G, true)}</g></svg>
      <div class="ga-centro" id="gaCentro" onclick="GAelige('')">${centro(m,l,o)}</div></div>
    ${l.length ? (cmp ? `<p class="ga-frase">${Math.abs(t-ta)<.5 ? `Lo mismo ${cmp.txt}` : `${flecha(t-ta)} ${cmp.txt}`}</p>` : `<p class="ga-frase muted">${act?`En ${nomMes(suma(m,1))} veréis aquí qué ha cambiado`:"Vuestro primer mes apuntado"}</p>`)
      : `<p class="ga-frase muted">${act?"Todavía no hay gastos este mes. Empezad por el último que recordéis.":"Este mes no hay nada apuntado."}</p>`}
    <div class="ga-acc"><button onclick="GAnuevo()">➕ Apuntar gasto</button><button class="sec" onclick="GAfoto()">📸 Ticket</button></div>
    ${pv.length?`<button class="ga-venir" onclick="GAfijos()">🔁 Aún por venir este mes: <b>${eur(total(pv))}</b> en ${pv.length} gasto${pv.length>1?"s fijos":" fijo"} ›</button>`:""}
  </div>
  ${filas.length?`<div class="card"><h2>En qué se va</h2>${filas.map(c=>{ const v = o[c]||0, sr = meses6.map(x=>porCat(delMes(x))[c]||0), mx = Math.max(...sr,1);
      return `<button class="ga-fila" onclick="GAcat('${c}')"><span class="ga-ico" style="--c:${color(c)}">${cat(c)[1]}</span><span class="ga-nom"><b>${cat(c)[2]}</b><small>${t?Math.round(v/t*100):0}% del mes</small></span>
        ${sr.length>1?`<span class="ga-spark" aria-hidden="true">${sr.map((x,i)=>`<i style="height:${x?Math.max(3,x/mx*26):1.5}px;${i===sr.length-1?`background:${color(c)}`:""}"></i>`).join("")}</span>`:""}
        <span class="ga-num"><b>${eur0(v)}</b>${cmp?flecha(v-(oa[c]||0),true):""}</span></button>`; }).join("")}
    ${cmp?`<p class="ga-nota">▲▼ más o menos ${cmp.txt}. Toca una para ver cómo ha cambiado cada mes.</p>`:""}</div>`:""}
  ${(()=>{ const ms = serie(mesHoy(),12); if(ms.length<2) return ""; return `<div class="card"><h2>Mes a mes</h2><div class="ga-tira" id="gaTira">${ms.map(x=>{ const lx = delMes(x), tx = total(lx); return `<button class="${x===m?"on":""}" onclick="GAir('${x}')" aria-label="${nomMes(x)}, ${eur0(tx)}"><svg viewBox="0 0 74 74">${anillo(ordenadas(porCat(lx)), tx, 28, 12)}</svg><b>${nomMes(x,{month:"short"}).replace(".","")}</b><small>${eur0(tx)}</small></button>`; }).join("")}</div></div>`; })()}
  ${cuentaHTML(m)}
  ${deudaHTML()}
  ${l.length?`<div class="card"><div class="row" style="margin-bottom:6px"><h2 class="grow" style="margin:0">Gastos de ${nomMes(m)}</h2></div>${lista(l, verTodo?999:6)}${l.length>6&&!verTodo?`<button class="sec small" style="width:100%;margin-top:8px" onclick="GAtodo()">Ver los ${l.length}</button>`:""}</div>`:""}
  <div class="card ga-fijos"><div class="row"><div class="grow"><b>🔁 Gastos fijos</b><div class="muted">${(S.gastosFijos||[]).length?`${S.gastosFijos.length} cada mes · ${eur(total(S.gastosFijos))}`:"Alquiler, luz, internet… se apuntan solos"}</div></div><button class="sec small" onclick="GAfijos()">${(S.gastosFijos||[]).length?"Ver":"Añadir"}</button></div></div>
  </div>`;
};
const quienTxt = p => p==="Casa" ? "🏦 Cuenta común" : p;
function lista(l, n){ return l.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,n).map(g=>{ const c = catDe(g);
  return `<button class="ga-fila" onclick="GAnuevo('${g.id}')"><span class="ga-ico" style="--c:${color(c)}">${cat(c)[1]}</span><span class="ga-nom"><b>${esc(g.desc||cat(c)[2])}</b><small>${new Date(g.fecha+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric"})} · ${esc(quienTxt(g.pago))}${g.fijo?" · 🔁":""}</small></span><span class="ga-num"><b>${eur(g.monto)}</b></span></button>`; }).join(""); }

/* ---------- Cuenta común ---------- */
/* media de los 3 últimos meses cerrados; el primer mes solo cuenta si empezaron a apuntar en su primera semana */
function media(){ const p = primero(), ms = serie(suma(mesHoy(),-1),3).filter(x=>x>p.slice(0,7) || (x===p.slice(0,7) && +p.slice(8,10)<=7)).filter(x=>delMes(x).length);
  return ms.length ? { v: ms.reduce((s,x)=>s+total(delMes(x)),0)/ms.length, n: ms.length } : null; }
function cuentaHTML(m){
  const c = S.cuentaCasa||{}, pone = (+c.Vale||0)+(+c.Achi||0), med = media();
  const cada = med && Math.ceil(med.v/2/5)*5;
  const consejo = med ? `La casa os cuesta de media <b>${eur0(med.v)}</b> al mes${pone ? (med.v>pone+1 ? `: con lo que ponéis faltarían <b>${eur0(med.v-pone)}</b>.` : `, y con lo que ponéis llega.`) : `. A medias, unos <b>${eur0(cada)}</b> cada una.`}`
    : "Cuando tengáis un mes entero apuntado, os diré cuánto haría falta poner cada una.";
  if(!pone) return `<div class="card"><h2>🏦 Cuenta común</h2><p class="ga-txt">${consejo}</p><button class="sec small" onclick="GAcuenta()">Decir cuánto ponemos cada una</button></div>`;
  const us = total(delMes(m).filter(g=>g.pago==="Casa")), q = pone-us, pf = m===mesHoy() ? total(porVenir().filter(f=>f.pago==="Casa")) : 0, pc = Math.min(100, us/pone*100);
  return `<div class="card"><div class="row"><h2 class="grow" style="margin:0">🏦 Cuenta común · ${nomMes(m)}</h2><button class="ghost small" onclick="GAcuenta()" aria-label="Cambiar">✏️</button></div>
    <div class="ga-queda"><b>${eur(Math.abs(q))}</b><span>${q>=0?(m===mesHoy()?"quedan para este mes":"sobraron"):"⚠️ de más sobre lo que ponéis"}</span></div>
    <div class="ga-barra${q<0?" mal":""}"><i style="width:${pc}%"></i></div>
    <div class="ga-pie"><span>Gastado con la cuenta ${eur(us)}</span><span>Ponéis ${eur(pone)}</span></div>
    ${pf>0?`<p class="ga-nota">🔁 Ojo: aún tienen que salir ${eur(pf)} de gastos fijos.</p>`:""}
    <p class="ga-txt" style="margin:10px 0 0">${consejo}</p></div>`;
}
function deudaHTML(){
  const n = todos().filter(g=>!g.saldado).length; if(!n) return ""; const b = balance();
  return `<div class="card"><h2>🤝 Entre vosotras</h2><div class="row"><div class="grow"><b>${Math.abs(b)<.01?"Estáis a mano":`${b>0?"Achi":"Vale"} le debe ${eur(Math.abs(b))} a ${b>0?"Vale":"Achi"}`}</b><div class="muted">De ${n} gasto${n>1?"s":""} que pagó una sola, a medias</div></div>${Math.abs(b)>=.01?`<button class="sec small" onclick="GAsaldar()">Saldado</button>`:""}</div></div>`;
}
window.GAsaldar = () => { const b = balance(); abrir(`<h3>¿Ya os habéis hecho la cuenta?</h3><p class="muted">${b>0?"Achi":"Vale"} le paga ${eur(Math.abs(b))} a ${b>0?"Vale":"Achi"} y quedáis a cero. Los gastos siguen en el mes.</p><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Aún no</button><button onclick="cerrar();saldar()">Sí, saldado</button></div>`); };
window.GAcuenta = () => { const c = S.cuentaCasa||{}; abrir(`<h3>🏦 ¿Cuánto ponéis al mes?</h3><p class="muted" style="margin-top:0">Lo que cada una mete en la cuenta de la casa. No hace falta que sea lo mismo.</p>
  ${PERSONAS.map(p=>`<label for="gaC${p}">${p} (€ al mes)</label><input id="gaC${p}" inputmode="decimal" placeholder="0" value="${c[p]?num(c[p],c[p]%1?2:0):""}">`).join("")}
  <p class="muted" style="font-size:.78rem">Vachi no se conecta con vuestro banco: esto es solo para llevar la cuenta.</p>
  <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAcuentaOk()">Guardar</button></div>`); };
window.GAcuentaOk = () => { S.cuentaCasa = Object.fromEntries(PERSONAS.map(p=>[p, lee($("#gaC"+p).value)])); cerrar(); guardar(); };

/* ---------- Movimiento por la vista ---------- */
window.GAmes = d => GAir(suma(mesVisto(), d));
window.GAir = m => { mes = m; elegida = null; verTodo = false; const x = ($("#gaTira")||{}).scrollLeft; pintar(); const t = $("#gaTira"); if(t && x!=null) t.scrollLeft = x; };
window.GAtodo = () => { verTodo = true; pintar(); };
window.GAelige = c => { elegida = c && c!==elegida ? c : null; const m = mesVisto(), l = delMes(m); $("#gaCentro").innerHTML = centro(m, l, porCat(l));
  document.querySelectorAll(".ga-gajo").forEach(g=>g.classList.toggle("flojo", !!elegida && g.dataset.c!==elegida)); };
window.GAcat = c => {
  const m = mesVisto(), ms = serie(m,6), v = ms.map(x=>porCat(delMes(x))[c]||0), mx = Math.max(...v,1), l = delMes(m).filter(g=>catDe(g)===c);
  abrir(`<div class="ga"><h3>${cat(c)[1]} ${cat(c)[2]}</h3>
    ${ms.length>1?`<div class="ga-barras">${ms.map((x,i)=>`<div><small>${eur0(v[i])}</small><i style="height:${v[i]?Math.max(4,v[i]/mx*96):2}px;background:${x===m?color(c):"var(--ga-gris)"}"></i><b>${nomMes(x,{month:"short"}).replace(".","")}</b></div>`).join("")}</div>
      <p class="muted" style="text-align:center;margin:6px 0 12px">De media, ${eur0(v.reduce((a,b)=>a+b,0)/v.length)} al mes${m===mesHoy()?`. ${nomMes(m).replace(/^./,z=>z.toUpperCase())} aún no ha terminado`:""}</p>`:""}
    ${l.length?lista(l,99).replace(/onclick="GAnuevo/g,'onclick="cerrar();GAnuevo'):`<div class="empty">Nada en ${nomMes(m)}</div>`}
    <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
};

/* ---------- Apuntar / editar ---------- */
const PK = "vachi-gasto-pago";
const pagoUlt = () => { const p = localStorage.getItem(PK); return ["Casa",...PERSONAS].includes(p) ? p : (yo || "Casa"); };
let F = null; /* formulario abierto */
const pagosHTML = (sel,fn) => `<div class="ga-chips tres">${["Casa",...PERSONAS].map(p=>`<button type="button" class="${p===sel?"on":""}" onclick="${fn}('${p}',this)">${p==="Casa"?"🏦 Común":p}</button>`).join("")}</div>`;
const catsHTML = sel => `<div class="ga-chips" id="gaCats">${CATS.map(c=>`<button type="button" data-c="${c[0]}" class="${c[0]===sel?"on":""}" onclick="GAfc('${c[0]}')"><span>${c[1]}</span>${c[2]}</button>`).join("")}</div>`;
window.GAnuevo = (id, pre) => {
  const g = id && todos().find(x=>x.id===id); if(id && !g) return;
  F = { id:g?g.id:"", cat:g?catDe(g):(pre&&pre.cat)||"", pago:g?g.pago:pagoUlt(), mano:!!g };
  const d = g || pre || {}, h = mesVisto()===mesHoy() ? hoy() : mesVisto()+"-01";
  abrir(`<div class="ga"><h3>${g?"Editar gasto":"¿Cuánto ha sido?"}</h3>${pre&&pre.aviso?`<div class="ga-aviso">${esc(pre.aviso)}</div>`:""}
    <div class="ga-cifra"><input id="gaM" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cantidad en euros" value="${d.monto?num(d.monto,d.monto%1?2:0):""}"><span>€</span></div>
    <label for="gaD">¿Qué fue? (opcional)</label><input id="gaD" maxlength="60" autocomplete="off" value="${esc(d.desc||"")}" placeholder="Mercadona, luz, pizza…" oninput="GAfd(this.value)">
    <label>Categoría</label>${catsHTML(F.cat)}
    <label>¿Quién pagó?</label>${pagosHTML(F.pago,"GAfp")}
    <label for="gaF">Fecha</label><input id="gaF" type="date" max="${hoy()}" value="${esc(d.fecha||h)}">
    ${g?"":`<label class="ga-rep"><input type="checkbox" id="gaR"><span>🔁 Se repite cada mes<small>Se apuntará solo ese mismo día</small></span></label>`}
    <div class="row">${g?`<button class="sec" onclick="GAborra('${g.id}')" aria-label="Borrar gasto">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAguarda()">Guardar</button></div></div>`);
};
const marcaCat = () => document.querySelectorAll("#gaCats button").forEach(b=>b.classList.toggle("on", b.dataset.c===F.cat));
window.GAfc = c => { F.cat = c; F.mano = true; marcaCat(); };
window.GAfd = t => { if(F.mano) return; F.cat = adivina(t); marcaCat(); };
window.GAfp = (p,b) => { F.pago = p; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); };
window.GAguarda = () => {
  const monto = lee($("#gaM").value), desc = $("#gaD").value.trim(); let fecha = $("#gaF").value || hoy(); if(fecha>hoy()) fecha = hoy();
  if(!monto){ toast("Pon cuánto ha costado 🙂"); $("#gaM").focus(); return; }
  if(!F.cat && !desc){ toast("Elige una categoría 🙂"); return; }
  const c = F.cat || "otros", datos = { desc: desc||cat(c)[2], monto, pago:F.pago, fecha, cat:c };
  if(F.id){ const g = todos().find(x=>x.id===F.id); if(!g){ cerrar(); return; } datos.saldado = datos.pago==="Casa" || (g.pago===datos.pago && !!g.saldado); Object.assign(g, datos); }
  else { let id = uid(), fijo; if($("#gaR").checked){ fijo = uid(); S.gastosFijos = S.gastosFijos||[]; S.gastosFijos.push({ id:fijo, desc:datos.desc, monto, cat:c, dia:+fecha.slice(8,10), pago:F.pago, desde:fecha.slice(0,7), no:[] }); id = `fx-${fijo}-${fecha.slice(0,7)}`; }
    S.gastos.unshift({ id, ...datos, saldado:datos.pago==="Casa", ...(fijo?{fijo}:{}) }); if(fijo) ponerFijos(); localStorage.setItem(PK, F.pago); }
  mes = fecha.slice(0,7); elegida = null; cerrar(); guardar(); toast(`${cat(c)[1]} ${eur(monto)} en ${cat(c)[2]}`);
};
window.GAborra = id => {
  const g = todos().find(x=>x.id===id); cerrar(); if(!g) return;
  if(g.fijo){ const f = (S.gastosFijos||[]).find(x=>x.id===g.fijo), m = id.slice(-7); if(f && !(f.no||[]).includes(m)) f.no = [...(f.no||[]), m]; }
  S.gastos = S.gastos.filter(x=>x.id!==id); guardar(); toast(`🗑️ ${esc(g.desc)} borrado`);
};

/* ---------- Fijos ---------- */
window.GAfijos = () => { const l = (S.gastosFijos||[]).slice().sort((a,b)=>a.dia-b.dia);
  abrir(`<div class="ga"><h3>🔁 Gastos fijos</h3><p class="muted" style="margin-top:0">Se apuntan solos el día que toca. Si una factura cambia, edita ese mes y listo.</p>
    ${l.map(f=>`<button class="ga-fila" onclick="cerrar();GAfijo('${f.id}')"><span class="ga-ico" style="--c:${color(f.cat)}">${cat(f.cat)[1]}</span><span class="ga-nom"><b>${esc(f.desc)}</b><small>Día ${f.dia} · ${esc(quienTxt(f.pago))}</small></span><span class="ga-num"><b>${eur(f.monto)}</b></span></button>`).join("")||`<div class="empty">Todavía ninguno</div>`}
    <div class="row"><button class="ghost" onclick="cerrar()">Cerrar</button><span class="grow"></span><button onclick="cerrar();GAfijo()">➕ Añadir</button></div></div>`); };
window.GAfijo = id => { const f = (S.gastosFijos||[]).find(x=>x.id===id); F = { fijo:f?f.id:"", cat:f?f.cat:"", pago:f?f.pago:"Casa", mano:!!f };
  abrir(`<div class="ga"><h3>${f?"Editar":"Nuevo"} gasto fijo</h3>
    <div class="ga-cifra"><input id="gaM" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cantidad en euros" value="${f?num(f.monto,f.monto%1?2:0):""}"><span>€</span></div>
    <label for="gaD">¿Qué es?</label><input id="gaD" maxlength="60" autocomplete="off" value="${esc(f?f.desc:"")}" placeholder="Alquiler, luz, internet…" oninput="GAfd(this.value)">
    <label>Categoría</label>${catsHTML(F.cat)}<label>¿De dónde sale?</label>${pagosHTML(F.pago,"GAfp")}
    <label for="gaDia">Día del mes</label><input id="gaDia" type="number" inputmode="numeric" min="1" max="31" value="${f?f.dia:1}">
    ${f?`<p class="muted" style="font-size:.78rem">Los cambios valen para los próximos meses. Lo ya apuntado se queda como está.</p>`:""}
    <div class="row">${f?`<button class="sec" onclick="GAfijoBorra('${f.id}')" aria-label="Quitar gasto fijo">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAfijoOk()">Guardar</button></div></div>`); };
window.GAfijoOk = () => { const monto = lee($("#gaM").value), desc = $("#gaD").value.trim(), dia = Math.max(1,Math.min(31,parseInt($("#gaDia").value)||1));
  if(!monto||!desc){ toast("Pon qué es y cuánto cuesta 🙂"); return; } const d = { desc, monto, cat:F.cat||"otros", pago:F.pago, dia };
  S.gastosFijos = S.gastosFijos||[]; const f = S.gastosFijos.find(x=>x.id===F.fijo); if(f) Object.assign(f,d); else S.gastosFijos.push({ id:uid(), ...d, desde:mesHoy(), no:[] });
  const n = ponerFijos(); cerrar(); guardar(); toast(f?"🔁 Guardado":n?`🔁 Apuntado ya en ${nomMes(mesHoy())}, y cada mes solo`:`🔁 Se apuntará solo el día ${dia}`); };
window.GAfijoBorra = id => { S.gastosFijos = S.gastosFijos.filter(x=>x.id!==id); cerrar(); guardar(); toast("Ya no se repetirá. Lo ya apuntado se queda."); };

/* ---------- Desde el ticket ---------- */
window.GAfoto = () => abrir(`<div class="ga"><h3>📸 Foto del ticket</h3><p class="muted" style="margin-top:0">Vale cualquiera: súper, restaurante, farmacia… Leo el total y tú lo confirmas. Si además quieres meter la compra en la nevera, usa «Escanear el ticket» en Compras: también lo apunta aquí.</p>
  <label class="tk-btn">📸 Hacer foto<input type="file" accept="image/*" capture="environment" onchange="GAlee(this.files[0])" hidden></label>
  <label class="tk-btn sec">🖼️ Elegir de la galería<input type="file" accept="image/*" onchange="GAlee(this.files[0])" hidden></label>
  <button class="ghost" style="width:100%;margin-top:4px" onclick="cerrar()">Cancelar</button></div>`);
const fechaBuena = f => /^\d{4}-\d\d-\d\d$/.test(f||"") && f<=hoy() && f>=suma(mesHoy(),-3)+"-01" ? f : hoy();
window.GAlee = async file => { if(!file) return; const d = $("#dlg"); d.innerHTML = `<div class="tk tk-leyendo" id="gaLee"><div class="tk-scan"><div class="tk-papel"></div><i></i></div><b>Buscando el total…</b><small class="muted">Un momentito…</small></div>`;
  let r = null; try{ r = await TKleerTotal(file); }catch(e){} if(!$("#gaLee") || !d.open) return; cerrar();
  GAnuevo("", r&&r.total ? { monto:r.total, desc:r.tienda||"", cat:adivina(r.tienda), fecha:fechaBuena(r.fecha), aviso:r.seguro?"He leído esto en el ticket. Échale un ojo antes de guardar.":"No vi claro el total: es la suma de los productos. Compruébalo." } : { aviso:"No pude leer el total 😕 Escríbelo tú, es un segundo." }); };
/* bloque dentro de "Escanear el ticket del súper" (ticket.js lo llama) */
window.GAticketHTML = (info, items) => { const g = info.ga = info.ga || (()=>{ const s = items.reduce((a,x)=>a+(+x.precio||0),0), v = +info.total || Math.round(s*100)/100; return { ok:v>0, v:v?num(v,2):"", pago:pagoUlt(), seguro:!!+info.total }; })(); window.GAtk = g;
  return `<div class="ga ga-tk"><label class="ga-rep"><input type="checkbox" ${g.ok?"checked":""} onchange="GAtk.ok=this.checked"><span>💶 Apuntar en Gastos${g.v&&!g.seguro?"<small>Suma de los productos, compruébala</small>":""}</span></label><div class="ga-cifra ga-mini"><input inputmode="decimal" aria-label="Total del ticket" placeholder="0" value="${esc(g.v)}" oninput="GAtk.v=this.value;GAtk.ok=true;this.closest('.ga-tk').querySelector('input[type=checkbox]').checked=true"><span>€</span></div>${pagosHTML(g.pago,"GAtkp")}</div>`; };
window.GAtkp = (p,b) => { window.GAtk.pago = p; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); };
window.GAticketGuardar = info => { const g = info.ga, m = g && g.ok ? lee(g.v) : 0; if(!m) return 0; info.ga = null;
  S.gastos.unshift({ id:uid(), desc:(info.tienda||"Súper").slice(0,60), monto:m, pago:g.pago, fecha:fechaBuena(info.fecha), saldado:g.pago==="Casa", cat:"super" }); localStorage.setItem(PK, g.pago); return m; };

/* ---------- Integración ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  try{ TITULOS.gastos = ["Gastos de la","casa"]; }catch(e){}
  const bm = V.mas; V.mas = () => { const t = total(delMes(mesHoy())); return bm().replace(/<button class="tile" onclick="ir\('gastos'\)">[\s\S]*?<\/button>/,"").replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('gastos')"><span>💶</span><b>Gastos de la casa</b><small>${t?`${eur0(t)} en ${nomMes(mesHoy())}`:"El círculo de cada mes"}</small></button>`); };
  const i0 = window.ir; window.ir = function(v){ if(v==="gastos"){ mes = null; elegida = null; verTodo = false; dibujado = ""; } const r = i0.apply(this, arguments); if(v==="gastos"){ const t = $("#gaTira"); if(t) t.scrollLeft = 9999; } return r; };
  try{ if(vista==="gastos" || vista==="mas") pintar(); }catch(e){}
  setTimeout(fijosAlDia, 9000); /* con tiempo para que llegue antes lo de la nube */
  document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) setTimeout(fijosAlDia, 5000); });
});

const st = document.createElement("style"); st.textContent = `
.ga{--ga0:#257de0;--ga1:#f47230;--ga2:#00b894;--ga3:#f2a600;--ga4:#ee7fac;--ga5:#008a17;--ga6:#6a4ce2;--ga7:#ec4647;--ga8:#8b8494;--ga-gris:#d5cddd;--ga-pista:#eee8f3;--ga-mas:#c2352f;--ga-menos:#0a7a45}
html.oscuro .ga{--ga0:#338ced;--ga1:#e76624;--ga2:#00a888;--ga3:#d28e05;--ga4:#e24d8b;--ga5:#0aac23;--ga6:#9887ef;--ga7:#eb6263;--ga8:#91899c;--ga-gris:#4a3f58;--ga-pista:#2f2639;--ga-mas:#ff8f88;--ga-menos:#5fd39a}
.ga-mes{display:flex;align-items:center;justify-content:space-between}.ga-mes b{font-family:Fredoka,system-ui;font-size:1.15rem;font-weight:600}.ga-mes b::first-letter{text-transform:uppercase}
.ga-nav{width:44px;height:44px;padding:0;font-size:1.6rem;line-height:1;background:transparent;color:var(--ink);box-shadow:none}.ga-nav:disabled{opacity:.2}
.ga-circ{position:relative;width:min(100%,270px);margin:6px auto 0}.ga-circ svg{display:block;width:100%}
.ga-gajo{cursor:pointer;transition:opacity .25s}.ga-gajo.flojo{opacity:.28}
.ga-circ svg.entra .ga-barre{animation:ga-barre .9s cubic-bezier(.3,.8,.3,1)}@keyframes ga-barre{from{stroke-dasharray:0 100}}
.ga-centro{position:absolute;inset:24%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border-radius:50%}
.ga-centro small{color:var(--muted);font-weight:600;font-size:.74rem;line-height:1.2}.ga-centro b{font-family:Fredoka,system-ui;font-weight:600;font-size:1.75rem;line-height:1.15;white-space:nowrap}.ga-centro em{font-style:normal;color:var(--muted);font-size:.74rem}
.ga-frase{text-align:center;margin:10px 0 12px;font-size:.9rem}
.ga-d{font-style:normal;font-weight:700;font-size:.74rem;color:var(--muted);white-space:nowrap}.ga-frase .ga-d{font-size:.9rem}.ga-d.mas{color:var(--ga-mas)}.ga-d.menos{color:var(--ga-menos)}
.ga-acc{display:flex;gap:8px}.ga-acc button{flex:1;padding:13px 8px}.ga-acc button:first-child{flex:1.7}
.ga-venir{width:100%;margin-top:10px;background:var(--vacio,#f5f1f8);color:var(--ink);box-shadow:none;font-size:.82rem;font-weight:500;padding:10px}
.ga-fila{display:flex;align-items:center;gap:10px;width:100%;padding:9px 0;background:transparent;color:var(--ink);box-shadow:none;text-align:left;border-radius:0;border-bottom:1px solid var(--line)}.ga-fila:last-of-type{border-bottom:0}
.ga-ico{flex:none;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-size:1.25rem;box-shadow:inset 0 0 0 3px var(--c)}
.ga-nom{flex:1;min-width:0}.ga-nom b,.ga-nom small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ga-nom b{font-size:.92rem}.ga-nom small{color:var(--muted);font-weight:500;font-size:.75rem}
.ga-spark{flex:none;display:flex;align-items:flex-end;gap:2px;height:26px}.ga-spark i{width:5px;border-radius:2px 2px 0 0;background:var(--ga-gris)}
.ga-num{flex:none;min-width:62px;text-align:right;display:flex;flex-direction:column;align-items:flex-end}.ga-num b{font-size:.95rem;font-variant-numeric:tabular-nums}
.ga-nota{color:var(--muted);font-size:.75rem;margin:8px 0 0}.ga-txt{font-size:.9rem;line-height:1.45;margin:0 0 12px}
.ga-tira{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 -8px}.ga-tira::-webkit-scrollbar{display:none}
.ga-tira button{flex:none;width:84px;padding:8px 5px;background:transparent;color:var(--ink);box-shadow:none;border-radius:18px;display:flex;flex-direction:column;align-items:center}.ga-tira button.on{background:var(--vacio,#f5f1f8)}
.ga-tira svg{width:62px;height:62px}.ga-tira b{font-size:.82rem;margin-top:3px}.ga-tira b::first-letter{text-transform:uppercase}.ga-tira small{color:var(--muted);font-weight:600;font-size:.74rem}
.ga-queda{margin:8px 0}.ga-queda b{font-family:Fredoka,system-ui;font-weight:600;font-size:1.6rem;margin-right:8px}.ga-queda span{color:var(--muted);font-size:.86rem}
.ga-barra{height:12px;border-radius:9px;background:var(--ga-pista);overflow:hidden}.ga-barra i{display:block;height:100%;border-radius:9px;background:var(--lila)}.ga-barra.mal i{background:var(--ga-mas)}
.ga-pie{display:flex;justify-content:space-between;gap:8px;color:var(--muted);font-size:.76rem;margin-top:6px}
.ga-cifra{display:flex;align-items:center;justify-content:center;gap:6px;margin:4px 0}.ga-cifra input{width:190px;text-align:right;font-family:Fredoka,system-ui;font-weight:600;font-size:2.4rem;padding:6px 12px}.ga-cifra span{font-family:Fredoka,system-ui;font-size:1.9rem;color:var(--muted)}
.ga-cifra.ga-mini input{font-size:1.4rem;width:130px;padding:4px 10px}.ga-cifra.ga-mini span{font-size:1.2rem}
.ga-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.ga-chips button{background:var(--vacio,#f5f1f8);color:var(--ink);box-shadow:none;border:2px solid transparent;padding:8px 4px;font-size:.76rem;line-height:1.2}.ga-chips button span{display:block;font-size:1.3rem;margin-bottom:2px}.ga-chips.tres button{padding:11px 4px;font-size:.86rem}.ga-chips button.on{border-color:var(--pink)}
label.ga-rep{display:flex;align-items:center;gap:10px;color:var(--ink);font-size:.9rem;margin:14px 0 0;cursor:pointer}.ga-rep input{width:22px;height:22px;flex:none;accent-color:#f0508c}.ga-rep small{display:block;color:var(--muted);font-weight:500}
.ga-aviso{background:#fff6e0;color:#7a5000;border-radius:12px;padding:9px 12px;font-size:.84rem;margin-bottom:8px}
.ga-tk{border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin-top:8px}.ga-tk label.ga-rep{margin:0}.ga-tk .ga-chips{margin-top:6px}
.ga-barras{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin-top:8px}.ga-barras div{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;max-width:58px}.ga-barras i{width:24px;border-radius:4px 4px 0 0}.ga-barras small{font-size:.7rem;font-weight:600;white-space:nowrap}.ga-barras b{font-size:.75rem;color:var(--muted)}
`; document.head.appendChild(st);
})();
