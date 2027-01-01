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
   1 de enero (Achi: "dinero que entra a la cuenta común y también dinero de
   lo que trabajamos juntas" = lo que pone Vale, lo que pone Achi y lo que
   ganan cuidando perros en Rover): tres pestañas, Cuenta, Gastos y Rover.
          S.entradas {id,tipo:"aporte"|"trabajo"|"otro",monto,casa,quien:"Vale"|"Achi"|"Juntas",
                      fecha,desc,trab?,perro?,serv?,pend?,fija?}  casa = lo que entra en la cuenta; el resto es de ellas.
          S.entradasFijas (igual + dia,desde,no) · S.trabajos {id,nombre,emoji} · S.topes {cat:€}
          S.cuentaSaldo {base,v,t,en}: saldo = base + todo lo apuntado (se cuadra con el banco a mano).
   1 de enero, tarde ("hazlo incluso más inteligente"): previsión, avisos, ¿nos lo podemos permitir?,
   preguntas y categorías que se aprenden. Todo se calcula en el móvil con lo apuntado, sin IA ni servidor.
          S.dineroVisto [{id,f}]: avisos que ya descartaron (valen para las dos).
          S.catsGasto {id,nombre,emoji,g}: categorías suyas · S.gastosPlan: gastos que vienen (ver más abajo).
   Sustituye a V.gastos de extras.js (que conserva balance() y saldar()).
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), gastosFijos: [], cuentaCasa: { Vale:0, Achi:0 }, entradas: [], entradasFijas: [], trabajos: [{ id:"rover", nombre:"Rover", emoji:"🐶" }], topes: {}, cuentaSaldo: null, dineroVisto: [], catsGasto: [], gastosPlan: [] });

/* Nueve grupos con color fijo (validado para daltonismo): son los gajos del círculo. Dentro van las categorías,
   que heredan el color de su grupo y se distinguen por el emoji. El primer id de cada grupo es el de siempre: no cambiarlos. */
const GRUPOS = [["piso","🏠","Piso y papeles"],["super","🛒","Compra"],["facturas","💡","Facturas"],["fuera","🍽️","Comer fuera"],["ocio","🎉","Ocio y viajes"],["transporte","🚇","Moverse"],["cosas","🛋️","Cosas de casa"],["salud","🩺","Salud y cuidado"],["otros","📦","Otros"]];
const CATS = [
  ["piso","🏠","Piso",/alquiler|hipoteca|piso|comunidad|renta|fianza/,"piso"],
  ["seguros","🛡️","Seguros",/seguro|mapfre|mutua|axa\b|allianz/,"piso"],
  ["impuestos","🏛️","Impuestos y papeles",/\bibi\b|impuesto|hacienda|tasa\b|multa|gestor|notari|\bdni\b|\bnie\b|pasaporte|tramite/,"piso"],
  ["super","🛒","Súper",/super|mercadona|lidl|carrefour|alcampo|eroski|\baldi|consum|bonpreu|esclat|caprabo|condis|ametller|\bdia\b|mercado|fruteri|carnicer|pescader|panader|compra|comida|verdura|fruta/,"super"],
  ["limpieza","🧽","Limpieza e higiene",/limpieza|detergente|papel higienic|lejia|suavizante|drogueri|champu|\bgel\b|compresa|tampon|higiene/,"super"],
  ["facturas","💡","Luz, agua y gas",/\bluz\b|electric|endesa|iberdrola|naturgy|\bgas\b|\bagua\b|factura|calefacc|butano/,"facturas"],
  ["internet","📶","Internet y móvil",/internet|fibra|wifi|movil|telefon|vodafone|movistar|orange|digi\b|pepephone|lowi|\bo2\b/,"facturas"],
  ["suscrip","📺","Suscripciones",/netflix|prime|spotify|disney|\bhbo|suscripci|filmin|youtube|icloud|apple|chatgpt|claude|amazon prime/,"facturas"],
  ["fuera","🍽️","Restaurantes",/restaurante|cena|comer|pizza|sushi|burger|hamburgues|tapas|brunch|menu/,"fuera"],
  ["domicilio","🛵","Comida a domicilio",/glovo|uber eats|just eat|delivery|a domicilio/,"fuera"],
  ["cafes","☕","Cafés y copas",/bar\b|cafe|vermut|helado|caña|cerveza|copas|merienda|croissant|starbucks/,"fuera"],
  ["ocio","🎉","Planes",/cine|concierto|entrada|museo|teatro|fiesta|plan\b|cita|juego|libro|escape|discoteca/,"ocio"],
  ["viajes","✈️","Viajes",/viaje|vuelo|hotel|airbnb|excursi|booking|vueling|ryanair|maleta|vacacion|camping/,"ocio"],
  ["regalos","🎁","Regalos",/regalo|cumple|navidad|reyes|flores|boda/,"ocio"],
  ["transporte","🚇","Transporte",/metro|\bbus\b|autobus|tren|renfe|\btmb\b|taxi|uber|cabify|bici|bicing|patinete|t-?usual|t-?casual/,"transporte"],
  ["coche","🚗","Coche y moto",/gasolina|parking|aparcam|peaje|coche|moto\b|\bitv\b|taller|repsol|cepsa/,"transporte"],
  ["cosas","🛋️","Muebles y casa",/ikea|mueble|sofa|lampara|ferreter|leroy|sabana|toalla|cocina|electrodom|lavadora|sarten|planta|decora|bazar|bombilla/,"cosas"],
  ["ropa","👕","Ropa",/ropa|zapat|zara|h&m|primark|uniqlo|mango|bershka|vinted|camiseta|pantalon|abrigo|bambas|zapatillas/,"cosas"],
  ["tecno","💻","Tecnología",/ordenador|portatil|auricular|cargador|pccomponentes|mediamarkt|fnac|impresora|teclado/,"cosas"],
  ["salud","🩺","Salud",/farmacia|medic|dentista|psico|optica|gafas|terapia|hospital|vitamina|fisio/,"salud"],
  ["deporte","🏋️","Deporte",/gimnasio|\bgym\b|padel|piscina|hockey|decathlon|yoga|deporte|patines|entren/,"salud"],
  ["belleza","💇","Peluquería y cuidado",/peluquer|uñas|unas\b|maquillaje|crema|sephora|druni|depila|manicura|perfume|estetica/,"salud"],
  ["mascotas","🐾","Mascotas",/veterinari|pienso|arena (de|para) gat|mascota|kraken|tiendanimal|kiwoko|comida (de|para) (el |la |los |las )?(gat|perr|kraken)/,"otros"],
  ["estudios","📚","Cursos y trabajo",/curso|clase|matricula|academia|universidad|master|papeleri|examen/,"otros"],
  ["otros","📦","Otros",/$^/,"otros"]
];
const DE_ID = new Set(CATS.map(c=>c[0])), SERIE = CATS.slice(), RECIBO = new Set(["piso","seguros","impuestos","facturas","internet","suscrip"]);
let IDX = {};
/* las que creáis vosotras: S.catsGasto {id,nombre,emoji,g} */
let firmaCats = "";
function misCats(){ const fi = JSON.stringify(S.catsGasto||[]); if(fi===firmaCats) return; firmaCats = fi; ADIV.clear(); const suyas = (S.catsGasto||[]).map(c=>[c.id,c.emoji||"🏷️",c.nombre,/$^/,GRUPOS.some(g=>g[0]===c.g)?c.g:"otros"]); CATS.length = 0; CATS.push(...SERIE.slice(0,-1), ...suyas, SERIE[SERIE.length-1]); IDX = Object.fromEntries(CATS.map((c,i)=>[c[0],i])); }
IDX = Object.fromEntries(CATS.map((c,i)=>[c[0],i]));
const grupoDe = c => cat(c)[4], grupo = g => GRUPOS.find(x=>x[0]===g) || GRUPOS[8];
const cat = id => CATS[IDX[id]!=null?IDX[id]:IDX.otros];
const color = id => `var(--ga${Math.max(0,GRUPOS.findIndex(g=>g[0]===grupoDe(id)))})`;
const limpio = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/n\u0303/g,"ñ");
/* gana la palabra que aparece antes: "cena en el mercado" es cenar fuera */
const ADIV = new Map();
function adivina(txt){ const t = limpio(txt); if(ADIV.has(t)) return ADIV.get(t); const r = adivina2(t); if(ADIV.size>3000) ADIV.clear(); ADIV.set(t,r); return r; }
function adivina2(t){ let mejor = "", pos = 1e9, largo = 0; for(const [id,,nom,re] of CATS){ const q = limpio(nom), i = !DE_ID.has(id) ? t.indexOf(q) : -1, m = i>=0 ? { index:i, 0:q } : t.match(re); if(m && (m.index<pos || (m.index===pos && m[0].length>largo))){ pos = m.index; largo = m[0].length; mejor = id; } } return mejor; }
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
const porGrupo = l => { const o = {}; l.forEach(g=>{ const c = grupoDe(catDe(g)); o[c] = (o[c]||0) + (+g.monto||0); }); return o; };
const entradas = () => S.entradas || [];
const primeroDe = l => l.reduce((m,g)=>g.fecha && !g.pend && g.fecha<m ? g.fecha : m, hoy());
const primero = () => primeroDe([...todos(), ...entradas()]);
const entraMes = m => entradas().filter(e=>!e.pend && (e.fecha||"").slice(0,7)===m);
const aCasa = l => l.reduce((s,e)=>s+(+e.casa||0),0);
const redondo = n => Math.round(n*100)/100;
/* últimos n meses que acaban en m, sin ir antes del primer gasto */
function serie(m,n){ const ini = primero().slice(0,7), r = []; for(let i=n-1;i>=0;i--){ const x = suma(m,-i); if(x>=ini) r.push(x); } return r.length ? r : [m]; }

const TK_TAB = "vachi-dinero-tab", TABS = [["cuenta","🏦","Cuenta"],["gastos","🛒","Gastos"],["trabajo","🐶","Rover"],["futuro","🔭","Futuro"]];
let tab = (t=>TABS.some(x=>x[0]===t) ? t : "cuenta")(localStorage.getItem(TK_TAB));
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
  const ie = new Set(entradas().map(e=>e.id));
  (S.entradasFijas||[]).forEach(f=>{ for(let m=f.desde||mesHoy(), k=0; m<=mesHoy() && k<36; m=suma(m,1), k++){
    const id = `ex-${f.id}-${m}`, fecha = fechaFijo(f,m); if(fecha>hoy() || ie.has(id) || (f.no||[]).includes(m)) continue;
    S.entradas.unshift({ id, tipo:f.tipo, monto:f.monto, casa:f.casa, quien:f.quien, desc:f.desc, ...(f.trab?{trab:f.trab}:{}), ...(f.perro?{perro:f.perro}:{}), ...(f.serv?{serv:f.serv}:{}), fecha, fija:f.id }); n++; } });
  return n;
}
function fijosAlDia(){ try{ if(ocupada()){ setTimeout(fijosAlDia, 15000); return; } if(ponerFijos()){ pintarSuaveSig = true; guardar(); } }catch(e){} }
const porVenir = () => (S.gastosFijos||[]).filter(f=>(f.desde||"")<=mesHoy() && fechaFijo(f,mesHoy())>hoy() && !(f.no||[]).includes(mesHoy()));

/* ---------- El círculo ---------- */
function anillo(partes, tot, R, G, extra){
  const C = R+G/2+3, hueco = partes.length>1 ? 2.4/R : 0; let a = -Math.PI/2, s = "", e = "";
  if(!(tot>0)) return `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--ga-pista)" stroke-width="${G}"/>`;
  const pt = (r,x) => `${(C+r*Math.cos(x)).toFixed(2)} ${(C+r*Math.sin(x)).toFixed(2)}`;
  partes.forEach(([id,v])=>{ const an = v/tot*2*Math.PI, a0 = a+hueco/2, a1 = Math.max(a0+.02, a+an-hueco/2), on = extra && elegida===id, at = extra ? ` class="ga-gajo${elegida&&!on?" flojo":""}" data-c="${id}" onclick="GAelige('${id}')" role="button" aria-label="${grupo(id)[2]}, ${eur(v)}"` : "";
    s += partes.length===1 ? `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${color(id)}" stroke-width="${G}"${at}/>`
      : `<path d="M${pt(R,a0)}A${R} ${R} 0 ${a1-a0>Math.PI?1:0} 1 ${pt(R,a1)}" fill="none" stroke="${color(id)}" stroke-width="${G}"${at}/>`;
    if(extra && v/tot>=.065){ const m = a+an/2; e += `<text x="${(C+R*Math.cos(m)).toFixed(1)}" y="${(C+R*Math.sin(m)+6).toFixed(1)}" text-anchor="middle" font-size="16" pointer-events="none">${grupo(id)[1]}</text>`; }
    a += an; });
  return s+e;
}
const ordenadas = o => GRUPOS.map(c=>c[0]).filter(c=>o[c]>0).map(c=>[c,o[c]]);
const flecha = (d,corto) => Math.abs(d)<.5 ? `<i class="ga-d">igual</i>` : `<i class="ga-d ${d>0?"mas":"menos"}">${d>0?"▲":"▼"} ${eur0(Math.abs(d))}${corto?"":d>0?" más":" menos"}</i>`;

function centro(m, l, o){
  const t = total(l);
  if(elegida && o[elegida]>0) return `<small>${grupo(elegida)[1]} ${grupo(elegida)[2]}</small><b>${eur0(o[elegida])}</b><em>${Math.round(o[elegida]/t*100)}% del mes</em>`;
  return `<small>${m===mesHoy()?"Lleváis":"Gastasteis"}</small><b>${eur0(t)}</b><em>${l.length} gasto${l.length!==1?"s":""}</em>`;
}
/* al tocar un gajo: qué lleva dentro */
function subGrupo(l){ if(!elegida) return ""; const o = porCat(l.filter(g=>grupoDe(catDe(g))===elegida)); return `<div class="ga-chips suelto ga-sub">${Object.keys(o).sort((a,b)=>o[b]-o[a]).map(c=>`<button onclick="GAcat('${c}')">${cat(c)[1]} ${esc(cat(c)[2])} <b>${eur0(o[c])}</b></button>`).join("")}</div>`; }
function comparacion(m){
  const act = m===mesHoy(), ant = suma(m,-1); if(!delMes(ant).length) return null;
  const tope = act ? +hoy().slice(8,10) : 0; return { l:delMes(ant,tope), txt: act ? `que en ${nomMes(ant)} a estas alturas` : `que en ${nomMes(ant)}` };
}

/* ---------- Vista ---------- */
const navMes = m => `<div class="ga-mes"><button class="ga-nav" onclick="GAmes(-1)" ${m<=primero().slice(0,7)?"disabled":""} aria-label="Mes anterior">‹</button><b>${nomMes(m,{month:"long",year:"numeric"})}</b><button class="ga-nav" onclick="GAmes(1)" ${m===mesHoy()?"disabled":""} aria-label="Mes siguiente">›</button></div>`;
V.gastos = () => { misCats(); const m = mesVisto();
  return `<div class="ga"><div class="ga-tabs" role="tablist">${TABS.map(([k,e,t])=>k==='trabajo'&&!soloRover()?[k,'💼','Trabajo']:[k,e,t]).map(([k,e,t])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?"on":""}" onclick="GAtab('${k}')"><span>${e}</span>${t}</button>`).join("")}</div>
  ${tab==="gastos" ? vistaGastos(m) : tab==="trabajo" ? vistaTrabajo(m) : tab==="futuro" ? vistaFuturo() : vistaCuenta(m)}</div>`; };

/* ---- Cuenta: cuánto hay, qué entra y qué sale ---- */
const movido = () => aCasa(entradas().filter(e=>!e.pend)) - total(todos().filter(g=>g.pago==="Casa"));
const saldo = () => S.cuentaSaldo ? redondo((+S.cuentaSaldo.base||0) + movido()) : null;
const puso = (m,p) => entraMes(m).filter(e=>e.tipo==="aporte").reduce((s,e)=>s+(e.quien===p ? +e.casa||0 : e.quien==="Juntas" ? (+e.casa||0)/2 : 0),0);
const neto = n => `${n>.004?"+":n<-.004?"−":""}${eur0(Math.abs(n))}`;
function vistaCuenta(m){
  const act = m===mesHoy(), em = entraMes(m).filter(e=>e.casa>0), en = aCasa(em), gs = delMes(m).filter(g=>g.pago==="Casa"), sa = total(gs), mx = Math.max(en,sa,1), sd = saldo();
  const c = S.cuentaCasa||{}, hayPlan = PERSONAS.some(p=>+c[p]>0), ms = serie(mesHoy(),6), deTrab = aCasa(em.filter(e=>e.tipo==="trabajo")), deOtro = aCasa(em.filter(e=>e.tipo==="otro"));
  const movs = [...em.map(e=>({ f:e.fecha, h:filaEntra(e,true) })), ...gs.map(g=>({ f:g.fecha, h:filaGasto(g,true) }))].sort((a,b)=>b.f.localeCompare(a.f));
  const pico = Math.max(...ms.map(x=>Math.max(aCasa(entraMes(x)), total(delMes(x).filter(g=>g.pago==="Casa")))),1);
  return `<div class="card ga-main">
    ${sd==null ? `<div class="ga-saldo"><small>¿Cuánto hay ahora en la cuenta?</small><button class="sec small" onclick="GAsaldo()">Ponerlo y os llevo el saldo</button></div>`
      : `<button class="ga-saldo" onclick="GAsaldo()"><small>En la cuenta común hay</small><b class="${sd<0?"rojo":""}">${sd<0?"−":""}${eur(Math.abs(sd))}</b><em>Según lo apuntado · toca para cuadrarlo con el banco</em></button>`}
    ${navMes(m)}
    <div class="ga-flujo"><div><span>Entra</span><i><u style="width:${en/mx*100}%;background:var(--ga-entra)"></u></i><b>${eur0(en)}</b></div><div><span>Sale</span><i><u style="width:${sa/mx*100}%;background:var(--ga-sale)"></u></i><b>${eur0(sa)}</b></div></div>
    <p class="ga-frase">${!en&&!sa ? `<span class="muted">${act?"Aún no se ha movido nada este mes":"Sin movimientos este mes"}</span>` : en>=sa ? `<b class="ga-d menos">${neto(en-sa)}</b> ${act?"de momento":"se quedaron en la cuenta"}` : `<b class="ga-d mas">${neto(en-sa)}</b> ${act?"de momento: sale más de lo que entra":"salió más de lo que entró"}`}</p>
    <div class="ga-acc"><button onclick="GAentra()">💰 Entra dinero</button><button class="sec" onclick="GAnuevo('',{pago:'Casa'})">🛒 Gasto</button></div>
    ${act?previsionHTML():""}
    <div class="ga-dos"><button class="sec small" onclick="GApodemos()">🤔 ¿Podemos?</button><button class="sec small" onclick="GAbusca()">🔎 Preguntar</button></div>
  </div>
  ${act?avisosHTML():""}
  <div class="card"><div class="row"><h2 class="grow" style="margin:0">De dónde entra</h2><button class="ghost small" onclick="GAcuenta()" aria-label="Cambiar cuánto pone cada una">✏️</button></div>
    ${PERSONAS.map(p=>{ const q = +c[p]||0, y = puso(m,p), falta = redondo(q-y); return `<div class="ga-pone"><span class="ga-ico ga-ini" style="--c:var(--ga-${p})">${p[0]}</span><div class="grow"><b>${p} pone</b><small>${q?`${eur(y)} de ${eur(q)}`:eur(y)}</small>${q?`<div class="ga-barra"><i style="width:${Math.min(100,y/q*100)}%;background:var(--ga-${p})"></i></div>`:""}</div>${q&&falta<=0?`<span class="ga-listo">✓ Puesto</span>`:!act?(falta>0?`<small class="muted">faltaron ${eur0(falta)}</small>`:""):`<button class="sec small" onclick="GAentra('',{tipo:'aporte',quien:'${p}'${falta>0?`,monto:${falta}`:""}})">${falta>0?`Apuntar ${eur0(falta)}`:"＋ Añadir"}</button>`}</div>`; }).join("")}
    ${(()=>{ const deben = total(entradas().filter(e=>e.pend)); return `<div class="ga-pone"><button class="ga-toca ga-con" onclick="GAtab('trabajo')"><span class="ga-ico" style="--c:var(--ga-entra)">${soloRover()?"🐶":"💼"}</span><span><b>${soloRover()?"Rover":"Rover y otros trabajos"}</b><small>${eur(deTrab)}${act&&deben?` · por llegar ${eur0(deben)}`:""}</small></span></button>${act?`<button class="sec small" onclick="GAentra('',{tipo:'trabajo'})">＋ Añadir</button>`:""}</div>`; })()}
    ${deOtro>0?`<div class="ga-pone"><span class="ga-ico" style="--c:var(--ga-gris)">🎁</span><div class="grow"><b>Otro</b><small>${eur(deOtro)}</small></div></div>`:""}
    ${hayPlan?"":`<button class="sec small" style="margin-top:10px" onclick="GAcuenta()">Decir cuánto pone cada una al mes</button>`}
    <p class="ga-txt" style="margin:12px 0 0">${consejo()}</p></div>
  ${ms.length>1?`<div class="card"><h2>Entra y sale, mes a mes</h2><div class="ga-ley"><span><i style="background:var(--ga-entra)"></i>Entra</span><span><i style="background:var(--ga-sale)"></i>Sale</span></div><div class="ga-pares">${ms.map(x=>{ const a = aCasa(entraMes(x)), b = total(delMes(x).filter(g=>g.pago==="Casa")); return `<button class="${x===m?"on":""}" onclick="GAir('${x}')" aria-label="${nomMes(x)}: entra ${eur0(a)}, sale ${eur0(b)}"><span><i style="height:${a?Math.max(3,a/pico*84):1}px;background:var(--ga-entra)"></i><i style="height:${b?Math.max(3,b/pico*84):1}px;background:var(--ga-sale)"></i></span><b>${nomMes(x,{month:"short"}).replace(".","")}</b><small>${neto(a-b)}</small></button>`; }).join("")}</div></div>`:""}
  ${deudaHTML()}
  ${movs.length?`<div class="card"><h2>Movimientos de ${nomMes(m)}</h2>${movs.slice(0,verTodo?999:8).map(x=>x.h).join("")}${movs.length>8&&!verTodo?`<button class="sec small" style="width:100%;margin-top:8px" onclick="GAtodo()">Ver los ${movs.length}</button>`:""}</div>`:""}
  ${(S.entradasFijas||[]).length?`<div class="card"><div class="row"><div class="grow"><b>🔁 Entra cada mes</b><div class="muted">${S.entradasFijas.length} · ${eur(aCasa(S.entradasFijas))} a la cuenta</div></div><button class="sec small" onclick="GAentraFijas()">Ver</button></div></div>`:""}`;
}

/* ---- Gastos: el círculo ---- */
function vistaGastos(m){
  const l = delMes(m), o = porCat(l), og = porGrupo(l), t = total(l), act = m===mesHoy();
  if(elegida && !(og[elegida]>0)) elegida = null;
  const cmp = comparacion(m), oa = cmp ? porCat(cmp.l) : {}, ta = cmp ? total(cmp.l) : 0, topes = S.topes||{};
  const llave = m+"|"+Math.round(t), anima = llave!==dibujado; dibujado = llave;
  const R = 88, G = 34, L = (R+G/2+3)*2, pv = act ? porVenir() : [];
  const filas = [...new Set([...Object.keys(o).sort((a,b)=>o[b]-o[a]), ...CATS.map(c=>c[0]).filter(c=>oa[c]>0||topes[c]>0)])];
  const meses6 = serie(m,6), difs = cmp ? filas.map(c=>[c,(o[c]||0)-(oa[c]||0)]).sort((a,b)=>b[1]-a[1]) : [], sube = difs[0], baja = difs[difs.length-1];
  return `<div class="card ga-main">${navMes(m)}
    <div class="ga-circ"><svg viewBox="0 0 ${L} ${L}" class="${anima?"entra":""}"><defs><mask id="gaMasc" maskUnits="userSpaceOnUse" x="0" y="0" width="${L}" height="${L}"><circle class="ga-barre" cx="${L/2}" cy="${L/2}" r="${R}" fill="none" stroke="#fff" stroke-width="${G+4}" pathLength="100" stroke-dasharray="100.5 100" transform="rotate(-90 ${L/2} ${L/2})"/></mask></defs><g ${anima?'mask="url(#gaMasc)"':""}>${anillo(ordenadas(og), t, R, G, true)}</g></svg>
      <div class="ga-centro" id="gaCentro" onclick="GAelige('')">${centro(m,l,og)}</div></div><div id="gaSub">${subGrupo(l)}</div>
    ${l.length ? (cmp ? `<p class="ga-frase">${Math.abs(t-ta)<.5 ? `Lo mismo ${cmp.txt}` : `${flecha(t-ta)} ${cmp.txt}`}</p>` : `<p class="ga-frase muted">${act?`En ${nomMes(suma(m,1))} veréis aquí qué ha cambiado`:"Vuestro primer mes apuntado"}</p>`)
      : `<p class="ga-frase muted">${act?"Todavía no hay gastos este mes. Empezad por el último que recordéis.":"Este mes no hay nada apuntado."}</p>`}
    ${finGastos(m,t)}<div class="ga-acc"><button onclick="GAnuevo()">➕ Apuntar gasto</button><button class="sec" onclick="GAfoto()">📸 Ticket</button></div>
    ${pv.length?`<button class="ga-venir" onclick="GAfijos()">🔁 Aún por venir este mes: <b>${eur(total(pv))}</b> en ${pv.length} gasto${pv.length>1?"s fijos":" fijo"} ›</button>`:""}
  </div>
  ${filas.length?`<div class="card"><h2>En qué se va</h2>${filas.slice(0,verCats?99:8).map(c=>{ const v = o[c]||0, tp = +topes[c]||0, sr = meses6.map(x=>porCat(delMes(x))[c]||0), mx = Math.max(...sr,1);
      return `<button class="ga-fila" onclick="GAcat('${c}')"><span class="ga-ico" style="--c:${color(c)}">${cat(c)[1]}</span><span class="ga-nom"><b>${cat(c)[2]}</b><small>${tp?(v>tp?`⚠️ ${eur0(v-tp)} sobre el tope`:`de ${eur0(tp)} de tope`):`${t?Math.round(v/t*100):0}% del mes`}</small>${tp?`<span class="ga-tope${v>tp?" mal":""}"><i style="width:${Math.min(100,v/tp*100)}%;${v>tp?"":`background:${color(c)}`}"></i></span>`:""}</span>
        ${sr.length>1?`<span class="ga-spark" aria-hidden="true">${sr.map((x,i)=>`<i style="height:${x?Math.max(3,x/mx*26):1.5}px;${i===sr.length-1?`background:${color(c)}`:""}"></i>`).join("")}</span>`:""}
        <span class="ga-num"><b>${eur0(v)}</b>${cmp?flecha(v-(oa[c]||0),true):""}</span></button>`; }).join("")}${filas.length>8&&!verCats?`<button class="sec small" style="width:100%;margin-top:8px" onclick="GAverCats()">Ver las ${filas.length} categorías</button>`:""}
    ${cmp&&(sube[1]>=5||baja[1]<=-5)?`<p class="ga-txt" style="margin:12px 0 0">${[sube[1]>=5?`Lo que más sube: <b>${cat(sube[0])[2]}</b>`:"", baja[1]<=-5?`${sube[1]>=5?"lo":"Lo"} que más baja: <b>${cat(baja[0])[2]}</b>`:""].filter(Boolean).join("; ")}.</p>`:""}
    <p class="ga-nota">${cmp?`▲▼ más o menos ${cmp.txt}. `:""}Toca una para ver cada mes o ponerle un tope.</p></div>`:""}
  ${(()=>{ const ms = serie(mesHoy(),12); if(ms.length<2) return ""; return `<div class="card"><h2>Mes a mes</h2><div class="ga-tira" id="gaTira">${ms.map(x=>{ const lx = delMes(x), tx = total(lx); return `<button class="${x===m?"on":""}" onclick="GAir('${x}')" aria-label="${nomMes(x)}, ${eur0(tx)}"><svg viewBox="0 0 74 74">${anillo(ordenadas(porGrupo(lx)), tx, 28, 12)}</svg><b>${nomMes(x,{month:"short"}).replace(".","")}</b><small>${eur0(tx)}</small></button>`; }).join("")}</div></div>`; })()}
  ${deudaHTML()}
  ${l.length?`<div class="card"><div class="row" style="margin-bottom:6px"><h2 class="grow" style="margin:0">Gastos de ${nomMes(m)}</h2><button class="sec small" onclick="GAbusca()">🔎 Preguntar</button></div>${lista(l, verTodo?999:6)}${l.length>6&&!verTodo?`<button class="sec small" style="width:100%;margin-top:8px" onclick="GAtodo()">Ver los ${l.length}</button>`:""}</div>`:""}
  <div class="card ga-fijos"><div class="row"><div class="grow"><b>🔁 Gastos fijos</b><div class="muted">${(S.gastosFijos||[]).length?`${S.gastosFijos.length} cada mes · ${eur(total(S.gastosFijos))}`:"Alquiler, luz, internet… se apuntan solos"}</div></div><button class="sec small" onclick="GAfijos()">${(S.gastosFijos||[]).length?"Ver":"Añadir"}</button></div></div>`;
}

/* ---- Trabajo: lo que ganáis ---- */
const QUIEN = ["Juntas","Vale","Achi"];
const trabajoDe = id => (S.trabajos||[]).find(t=>t.id===id);
const perrosDe = l => { const o = {}; l.filter(e=>e.perro).forEach(e=>{ const k = limpio(e.perro), x = o[k] = o[k]||{ n:e.perro, v:0, t:0, u:"" }; x.v++; x.t += +e.monto||0; if(e.fecha>x.u){ x.u = e.fecha; x.n = e.perro; } }); return Object.values(o).sort((a,b)=>b.t-a.t); };
window.GAperro = n => { const l = entradas().filter(e=>!e.pend && limpio(e.perro)===limpio(n)).sort((a,b)=>b.fecha.localeCompare(a.fecha)); abrir(`<div class="ga"><div class="ga-saldo"><small>🐾 ${esc(n)}</small><b>${eur(total(l))}</b><em>${l.length} ${l.length>1?"veces":"vez"}</em></div>${l.slice(0,40).map(filaSuelta).join("")}<div class="row"><button class="sec small" onclick="cerrar();GAentra('',{tipo:'trabajo',trab:'rover',perro:this.dataset.p})" data-p="${esc(n)}">＋ Otro cobro</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`); };
const filaSuelta = e => filaEntra(e).replace('onclick="','onclick="cerrar();').replace(/<small>[^·<]*/,`<small>${dia(e.fecha)} `);
const soloRover = () => { const l = S.trabajos||[]; return l.length===1 && l[0].id==="rover"; };
const SERV = [["paseo","🦮","Paseo"],["aloja","🌙","Noches"],["guarde","☀️","Guardería"],["visita","🔑","Visita"]];
const servDe = e => SERV.find(x=>x[0]===e.serv);
const nomTrab = e => { const t = trabajoDe(e.trab), n = t ? t.nombre : e.desc || "Trabajo", s = servDe(e); return e.perro ? `${e.perro}${s?", "+s[2].toLowerCase():""}` : s ? `${n}, ${s[2].toLowerCase()}` : n; };
const emoTrab = e => (servDe(e)||[])[1] || (trabajoDe(e.trab)||{}).emoji || "💼";
function vistaTrabajo(m){
  const act = m===mesHoy(), tr = entradas().filter(e=>e.tipo==="trabajo"), co = tr.filter(e=>!e.pend), lm = co.filter(e=>e.fecha.slice(0,7)===m), t = total(lm), an = total(co.filter(e=>e.fecha.slice(0,4)===m.slice(0,4)));
  const pend = tr.filter(e=>e.pend).sort((a,b)=>a.fecha.localeCompare(b.fecha)), ms = serie(mesHoy(),6), vs = ms.map(x=>total(co.filter(e=>e.fecha.slice(0,7)===x))), pico = Math.max(...vs,1), casa = aCasa(lm);
  const por = QUIEN.map(q=>[q,total(lm.filter(e=>e.quien===q))]), proys = (S.trabajos||[]).map(p=>{ const l = co.filter(e=>e.trab===p.id); return { p, t:total(l), n:l.length, d:total(pend.filter(e=>e.trab===p.id)), u:l.reduce((a,e)=>e.fecha>a?e.fecha:a,"") }; }).sort((a,b)=>b.u.localeCompare(a.u)||b.t-a.t), perros = perrosDe(co).slice(0,8);
  if(!tr.length) return `<div class="card ga-main" style="text-align:center"><div style="font-size:2.8rem">🐶</div><h3 style="margin:6px 0">Lo que ganáis con Rover</h3><p class="ga-txt">Apuntad cada cobro, con el nombre del perrito si queréis. Va directo a la cuenta común, y aquí veréis cuánto ganáis al mes y qué falta por llegar.</p><div class="ga-acc"><button onclick="GAentra('',{tipo:'trabajo'})">🐶 Apuntar un cobro</button><button class="sec" onclick="GAentra('',{tipo:'trabajo',pend:true})">⏳ Por llegar</button></div></div>`;
  return `<div class="card ga-main">${navMes(m)}
    <div class="ga-saldo"><small>${act?"Lleváis ganado":"Ganasteis"}${soloRover()?" con Rover":" trabajando"}</small><b>${eur(t)}</b><em>En ${m.slice(0,4)}, ${eur0(an)} en total</em></div>
    ${t>0?`<div class="ga-flujo quien">${por.filter(x=>x[1]>0).map(([q,v])=>`<div><span>${q}</span><i><u style="width:${v/Math.max(...por.map(x=>x[1]))*100}%;background:var(--ga-${q})"></u></i><b>${eur0(v)}</b></div>`).join("")}</div>
      <p class="ga-frase">${casa>0?`<b>${eur0(casa)}</b> a la cuenta común${t-casa>.5?` y <b>${eur0(t-casa)}</b> para vosotras`:""}`:"Todo para vosotras, nada a la cuenta común"}</p>`:`<p class="ga-frase muted">${act?"Este mes aún no habéis cobrado nada":"Ese mes no hubo cobros"}</p>`}
    <div class="ga-acc"><button onclick="GAentra('',{tipo:'trabajo'})">🐶 Apuntar un cobro</button><button class="sec" onclick="GAentra('',{tipo:'trabajo',pend:true})">⏳ Por llegar</button></div>
  </div>
  ${pend.length?`<div class="card"><h2>⏳ Por llegar: ${eur(total(pend))}</h2>${pend.map(e=>{ const d = diasHasta(e.fecha); return `<div class="ga-pone"><button class="ga-toca" onclick="GAentra('${e.id}')"><b>${emoTrab(e)} ${esc(nomTrab(e))}</b><small class="${d<0?"rojo":""}">${eur(e.monto)} · ${d<0?`debía llegar ${dia(e.fecha)}`:d===0?"llega hoy":`llega ${dia(e.fecha)}`}</small></button><button class="small" onclick="GAcobrado('${e.id}')">✓ Cobrado</button></div>`; }).join("")}</div>`:""}
  ${perros.length?`<div class="card"><h2>Vuestros clientes de cuatro patas</h2>${perros.map(x=>`<button class="ga-fila" onclick="GAperro(this.dataset.p)" data-p="${esc(x.n)}"><span class="ga-ico" style="--c:var(--line)">🐾</span><span class="ga-nom"><b>${esc(x.n)}</b><small>${x.v} ${x.v>1?"veces":"vez"} · último ${dia(x.u)}</small></span><span class="ga-num"><b>${eur0(x.t)}</b></span></button>`).join("")}</div>`:""}
  ${rindeHTML(co)}
  ${!soloRover()&&proys.length?`<div class="card"><h2>Vuestros trabajos</h2>${proys.map(x=>`<button class="ga-fila" onclick="GAtrab('${x.p.id}')"><span class="ga-ico" style="--c:var(--line)">${x.p.emoji||"💼"}</span><span class="ga-nom"><b>${esc(x.p.nombre)}</b><small>${x.n?`${x.n} cobro${x.n>1?"s":""} · último ${dia(x.u)}`:"Sin cobros todavía"}${x.d?` · deben ${eur0(x.d)}`:""}</small></span><span class="ga-num"><b>${eur0(x.t)}</b></span></button>`).join("")}</div>`:""}
  ${ms.length>1&&vs.some(Boolean)?`<div class="card"><h2>Ganado cada mes</h2><div class="ga-pares uno">${ms.map((x,i)=>`<button class="${x===m?"on":""}" onclick="GAir('${x}')" aria-label="${nomMes(x)}: ${eur0(vs[i])}"><small>${eur0(vs[i])}</small><span><i style="height:${vs[i]?Math.max(3,vs[i]/pico*84):1}px;background:${x===m?"var(--ga-entra)":"var(--ga-gris)"}"></i></span><b>${nomMes(x,{month:"short"}).replace(".","")}</b></button>`).join("")}</div></div>`:""}
  ${lm.length?`<div class="card"><h2>Cobros de ${nomMes(m)}</h2>${lm.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(e=>filaEntra(e)).join("")}</div>`:""}`;
}
const dia = f => new Date(f+"T12:00").toLocaleDateString("es",{ day:"numeric", month:"short", ...(f.slice(0,4)!==hoy().slice(0,4)?{year:"numeric"}:{}) }).replace(".","");
const quienTxt = p => p==="Casa" ? "🏦 Cuenta común" : p;
const diaSem = f => new Date(f+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric"});
function filaGasto(g, cta){ const c = catDe(g);
  return `<button class="ga-fila" onclick="GAnuevo('${g.id}')"><span class="ga-ico" style="--c:${color(c)}">${cat(c)[1]}</span><span class="ga-nom"><b>${esc(g.desc||cat(c)[2])}</b><small>${diaSem(g.fecha)} · ${cta?cat(c)[2]:esc(quienTxt(g.pago))}${g.fijo?" · 🔁":""}</small></span><span class="ga-num"><b>${cta?"−":""}${eur(g.monto)}</b></span></button>`; }
const TIPOS = { aporte:["💰","Ponemos"], trabajo:["💼","Trabajo"], otro:["🎁","Otro"] };
function filaEntra(e, cta){ const t = e.tipo==="trabajo", n = t ? nomTrab(e) : e.desc || (e.tipo==="aporte" ? (e.quien==="Juntas" ? "Habéis puesto las dos" : `${e.quien} puso dinero`) : "Entró dinero");
  return `<button class="ga-fila" onclick="GAentra('${e.id}')"><span class="ga-ico" style="--c:var(--ga-entra)">${t?emoTrab(e):TIPOS[e.tipo][0]}</span><span class="ga-nom"><b>${esc(n)}</b><small>${diaSem(e.fecha)} · ${esc(e.quien)}${!cta&&e.casa>0?` · ${eur0(e.casa)} a la cuenta`:""}${cta&&t&&e.desc&&e.desc!==n?" · "+esc(e.desc):""}${e.fija?" · 🔁":""}</small></span><span class="ga-num"><b class="entra">+${eur(cta?e.casa:e.monto)}</b></span></button>`; }
function lista(l, n){ return l.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,n).map(g=>filaGasto(g)).join(""); }

/* ---------- Cuenta común ---------- */
/* media de los 3 últimos meses cerrados; el primer mes solo cuenta si empezaron a apuntar en su primera semana */
function media(){ const p = primeroDe(todos()), ms = serie(suma(mesHoy(),-1),3).filter(x=>x>p.slice(0,7) || (x===p.slice(0,7) && +p.slice(8,10)<=7)).filter(x=>delMes(x).length);
  return ms.length ? { v: ms.reduce((s,x)=>s+total(delMes(x)),0)/ms.length, n: ms.length } : null; }
function consejo(){
  const c = S.cuentaCasa||{}, pone = (+c.Vale||0)+(+c.Achi||0), med = media(); rv = med ? mesesBuenos().reduce((a,m,_,l)=>a+aCasa(entraMes(m).filter(e=>e.tipo==="trabajo"))/l.length,0) : 0; if(!med) return "Cuando tengáis un mes entero de gastos apuntado, os diré cuánto haría falta poner cada una.";
  return `La casa os cuesta de media <b>${eur0(med.v)}</b> al mes${pone ? (med.v<=pone+1 ? `, y con lo que ponéis llega.` : rv>1 && med.v<=pone+rv+1 ? `: llegáis gracias a Rover, que suma unos <b>${eur0(rv)}</b> al mes.` : `: con lo que ponéis${rv>1?" y lo de Rover":""} faltarían <b>${eur0(med.v-pone-rv)}</b>.`) : `. A medias, unos <b>${eur0(Math.ceil(med.v/2/5)*5)}</b> cada una.`}`;
}
/* cuadrar: base = lo que dice el banco menos todo lo apuntado, así lo que se apunte después suma o resta solo */
window.GAsaldo = () => { const s = saldo(); abrir(`<div class="ga"><h3>🏦 ¿Cuánto hay en la cuenta?</h3><p class="muted" style="margin-top:0">${s==null?"Mirad el banco y poned el número. Desde ahí, cada gasto y cada entrada que apuntéis lo cambia solo.":`Según lo apuntado hay <b>${s<0?"−":""}${eur(Math.abs(s))}</b>. Si el banco dice otra cosa, ponedlo aquí.`}</p>
  <div class="ga-cifra"><input id="gaS" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Saldo en euros" oninput="GAdif()"><span>€</span></div><p id="gaDif" class="ga-frase" role="status"></p>
  ${s==null?"":`<label class="ga-rep" id="gaDifG" hidden><input type="checkbox" id="gaDifC"><span>Apuntar lo que falta como gasto<small>En «Otros», para que salga en el círculo</small></span></label>`}
  <p class="muted" style="font-size:.78rem">Vachi no se conecta con vuestro banco.</p>
  <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAsaldoOk()">Guardar</button></div></div>`); };
const leeSaldo = () => { const t = $("#gaS").value.trim(); if(!/\d/.test(t)) return null; const v = lee(t); return /^[-−]/.test(t) ? -v : v; };
window.GAdif = () => { const s = saldo(), v = leeSaldo(), p = $("#gaDif"), g = $("#gaDifG"); if(s==null) return; const d = v==null ? 0 : redondo(v-s);
  p.textContent = v==null ? "" : Math.abs(d)<.01 ? "¡Cuadra! 🎉" : d<0 ? `Faltan ${eur(-d)} por apuntar en gastos` : `Hay ${eur(d)} de más: quizá falta apuntar una entrada`; if(g) g.hidden = d>-.01; };
window.GAsaldoOk = () => { const v = leeSaldo(); if(v==null){ toast("Pon cuánto hay 🙂"); return; } const s = saldo(), c = $("#gaDifC");
  if(s!=null && v<s && c && c.checked) S.gastos.unshift({ id:uid(), desc:"Sin apuntar", monto:redondo(s-v), pago:"Casa", fecha:hoy(), saldado:true, cat:"otros" });
  S.cuentaSaldo = { base:redondo(v-movido()), v, t:hoy(), en:Date.now() }; cerrar(); guardar(); toast(`🏦 En la cuenta hay ${v<0?"−":""}${eur(Math.abs(v))}`); };
function deudaHTML(){
  const n = todos().filter(g=>!g.saldado).length; if(!n) return ""; const b = balance();
  return `<div class="card"><h2>🤝 Entre vosotras</h2><div class="row"><div class="grow"><b>${Math.abs(b)<.01?"Estáis a mano":`${b>0?"Achi":"Vale"} le debe ${eur(Math.abs(b))} a ${b>0?"Vale":"Achi"}`}</b><div class="muted">De ${n} gasto${n>1?"s":""} que pagó una sola, a medias</div></div>${Math.abs(b)>=.01?`<button class="sec small" onclick="GAsaldar()">Saldado</button>`:""}</div></div>`;
}
window.GAsaldar = () => { const b = balance(); abrir(`<h3>¿Ya os habéis hecho la cuenta?</h3><p class="muted">${b>0?"Achi":"Vale"} le paga ${eur(Math.abs(b))} a ${b>0?"Vale":"Achi"} y quedáis a cero. Los gastos siguen en el mes.</p><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Aún no</button><button onclick="cerrar();saldar()">Sí, saldado</button></div>`); };
window.GAcuenta = () => { const c = S.cuentaCasa||{}; abrir(`<h3>🏦 ¿Cuánto ponéis al mes?</h3><p class="muted" style="margin-top:0">Lo que cada una mete en la cuenta de la casa. No hace falta que sea lo mismo.</p>
  ${PERSONAS.map(p=>`<label for="gaC${p}">${p} (€ al mes)</label><input id="gaC${p}" inputmode="decimal" placeholder="0" value="${c[p]?num(c[p],c[p]%1?2:0):""}">`).join("")}
  <p class="muted" style="font-size:.78rem">Es lo acordado. Cuando lo metáis de verdad, apuntadlo con «Entra dinero».</p>
  <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAcuentaOk()">Guardar</button></div>`); };
window.GAcuentaOk = () => { S.cuentaCasa = Object.fromEntries(PERSONAS.map(p=>[p, lee($("#gaC"+p).value)])); cerrar(); guardar(); };

/* ---------- Movimiento por la vista ---------- */
window.GAmes = d => GAir(suma(mesVisto(), d));
window.GAir = m => { mes = m; elegida = null; verTodo = false; const x = ($("#gaTira")||{}).scrollLeft; pintar(); const t = $("#gaTira"); if(t && x!=null) t.scrollLeft = x; };
window.GAtodo = () => { verTodo = true; pintar(); };
window.GAelige = c => { elegida = c && c!==elegida ? c : null; const m = mesVisto(), l = delMes(m); $("#gaCentro").innerHTML = centro(m, l, porGrupo(l)); $("#gaSub").innerHTML = subGrupo(l);
  document.querySelectorAll(".ga-gajo").forEach(g=>g.classList.toggle("flojo", !!elegida && g.dataset.c!==elegida)); };
window.GAcat = c => {
  const m = mesVisto(), ms = serie(m,6), v = ms.map(x=>porCat(delMes(x))[c]||0), mx = Math.max(...v,1), l = delMes(m).filter(g=>catDe(g)===c);
  abrir(`<div class="ga"><h3>${cat(c)[1]} ${cat(c)[2]}</h3>
    ${ms.length>1?`<div class="ga-barras">${ms.map((x,i)=>`<div><small>${eur0(v[i])}</small><i style="height:${v[i]?Math.max(4,v[i]/mx*96):2}px;background:${x===m?color(c):"var(--ga-gris)"}"></i><b>${nomMes(x,{month:"short"}).replace(".","")}</b></div>`).join("")}</div>
      <p class="muted" style="text-align:center;margin:6px 0 12px">De media, ${eur0(v.reduce((a,b)=>a+b,0)/v.length)} al mes${m===mesHoy()?`. ${nomMes(m).replace(/^./,z=>z.toUpperCase())} aún no ha terminado`:""}</p>`:""}
    ${l.length?lista(l,99).replace(/onclick="GAnuevo/g,'onclick="cerrar();GAnuevo'):`<div class="empty">Nada en ${nomMes(m)}</div>`}
    <label for="gaTp">Tope al mes (opcional)</label><div class="row" style="margin-top:0"><input id="gaTp" class="grow" inputmode="decimal" placeholder="Sin tope" value="${(S.topes||{})[c]?num(S.topes[c],S.topes[c]%1?2:0):""}"><button class="sec small" onclick="GAtope('${c}')">Guardar</button></div>
    <div class="row">${DE_ID.has(c)?"":`<button class="sec" onclick="GAcatBorra('${c}')" aria-label="Borrar categoría">🗑️</button>`}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
};
window.GAtope = c => { const v = lee($("#gaTp").value); S.topes = { ...(S.topes||{}) }; if(v) S.topes[c] = v; else delete S.topes[c]; cerrar(); guardar(); toast(v?`${cat(c)[1]} Tope de ${eur(v)} al mes`:"Sin tope"); };
window.GAtab = t => { tab = t; localStorage.setItem(TK_TAB, t); verTodo = false; dibujado = ""; pintar(); const x = $("#gaTira"); if(x) x.scrollLeft = 9999; };
window.GAbusca = q => { abrir(`<div class="ga"><h3>🔎 Pregunta a vuestro dinero</h3><input id="gaQ" autocomplete="off" placeholder="¿Cuánto en pizza este año?" aria-label="Pregunta o busca" value="${esc(q||"")}" oninput="GAbuscaYa(this.value)"><div class="ga-chips suelto" id="gaQe" style="margin-top:8px">${["Súper este mes","Comer fuera mes pasado","Rover este año"].map(x=>`<button type="button" onclick="gaQ.value=this.textContent;GAbuscaYa(gaQ.value)">${x}</button>`).join("")}</div><div id="gaQn" role="status"></div><div id="gaQl"></div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`); if(q) GAbuscaYa(q); };
window.GAbuscaYa = q => { const nota = $("#gaQn"), caja = $("#gaQl"), vacio = !q.trim(); $("#gaQe").hidden = !vacio; if(vacio){ nota.innerHTML = caja.innerHTML = ""; return; }
  const pm = /podemos|permitir/i.test(q) && lee((q.match(/\d[\d.,]*/)||[""])[0]); if(pm){ nota.innerHTML = `<button style="width:100%;margin-top:10px" onclick="cerrar();GApodemos(${pm})">🤔 ¿Podemos gastar ${eur(pm)}?</button>`; caja.innerHTML = ""; return; }
  const P = pregunta(q), ok = (x,t) => { const y = limpio(t); return x.fecha>=P.de && x.fecha<=P.a && P.ws.every(w=>y.includes(w) || (w.length>4 && y.includes(w.replace(/e?s$/,"")))); }, f = x => nomMes(x.fecha.slice(0,7),{month:"long",year:"numeric"});
  const g = P.solo==="e" ? [] : todos().filter(x=>ok(x,[x.desc,cat(catDe(x))[2],quienTxt(x.pago),f(x)].join(" "))), e = P.solo==="g" ? [] : entradas().filter(x=>!x.pend && ok(x,[x.desc,x.tipo==="trabajo"?nomTrab(x):"",(servDe(x)||[])[2],TIPOS[x.tipo][1],x.quien,x.perro,(trabajoDe(x.trab)||{}).nombre,f(x)].join(" ")));
  const res = (l,n,t) => { if(!l.length) return ""; const m = new Set(l.map(x=>x.fecha.slice(0,7))).size; return `<div class="ga-saldo"><small>${P.nom||"En total"}, ${t}</small><b>${eur(total(l))}</b><em>${l.length} ${n}${l.length>1?"s":""}${l.length>1?` · ${eur0(total(l)/l.length)} de media`:""}${m>1?` · en ${m} meses`:""}</em></div>`; };
  nota.innerHTML = res(g,"gasto","habéis gastado")+res(e,"entrada","ha entrado") || `<p class="ga-frase muted">No hay nada con eso${P.nom?`. Prueba sin «${P.nom.toLowerCase()}»`:""}</p>`;
  caja.innerHTML = [...g.map(x=>[x.fecha,filaGasto(x)]), ...e.map(x=>[x.fecha,filaEntra(x)])].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,40).map(([d,h])=>h.replace('onclick="','onclick="cerrar();').replace(/<small>[^·<]*/,`<small>${dia(d)} `)).join(""); };

/* ---------- Dinero que entra ---------- */
const conDeshacer = (txt, fn) => { if(window.ATconDeshacer) ATconDeshacer(txt, fn); else { fn(); toast(txt); } };
let E = null;
window.GAentra = (id, pre) => {
  const e = id && entradas().find(x=>x.id===id); if(id && !e) return; const d = e || pre || {};
  E = { id:e?e.id:"", tipo:d.tipo||"aporte", quien:d.quien||(d.tipo==="trabajo"?"Juntas":yo||"Vale"), pend:!!d.pend, trab:d.trab||"rover", perro:d.perro||"", serv:d.serv||"", rep: !e ? "todo" : e.casa>=e.monto-.004 ? "todo" : e.casa>0 ? "parte" : "nada", parte:e&&e.casa>0&&e.casa<e.monto?e.casa:0 };
  abrir(`<div class="ga"><h3>${e?"Editar":E.pend?"¿Cuánto va a llegar?":"¿Cuánto entra?"}</h3>
    <div class="ga-cifra"><input id="gaM" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cantidad en euros" value="${d.monto?num(d.monto,d.monto%1?2:0):""}" oninput="GAreparto()"><span>€</span></div>
    <label>¿De dónde viene?</label><div class="ga-chips tres dos">${[["Vale","Lo pone Vale"],["Achi","Lo pone Achi"],["trabajo",soloRover()?"🐶 Rover":"🐶 Trabajo"],["otro","🎁 Otro"]].map(([k,t])=>`<button type="button" class="${k===(E.tipo==="aporte"?E.quien:E.tipo)?"on":""}" onclick="GAet('${k}',this)">${t}</button>`).join("")}</div>
    <div id="gaEd"></div>
    <label for="gaD">Nota (opcional)</label><input id="gaD" maxlength="60" autocomplete="off" value="${esc(d.desc||"")}" placeholder="Propina, regalo de la abuela…">
    <label for="gaF" id="gaFt"></label><input id="gaF" type="date" value="${esc(d.fecha||hoy())}">
    ${e?"":`<label class="ga-rep" id="gaRl"><input type="checkbox" id="gaR"><span>🔁 Se repite cada mes<small>Se apuntará solo ese mismo día</small></span></label>`}
    <div class="row">${e?`<button class="sec" onclick="GAentraBorra('${e.id}')" aria-label="Borrar">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAentraOk()">Guardar</button></div></div>`);
  entraDet();
};
const marca = b => b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
function entraDet(){ const t = E.tipo==="trabajo", nom = ($("#gaNt")||{}).value||""; if(!t) E.pend = false; if(!E.id && E.pend && $("#gaF").value<=hoy()) $("#gaF").value = sumarDias(2);
  if($("#gaPr")) E.perro = $("#gaPr").value; if($("#gaP")) E.parte = lee($("#gaP").value);
  const varios = !soloRover() || E.trab==="+", nuevo = E.trab==="+" || !(S.trabajos||[]).length, rover = !nuevo && E.trab==="rover", suyos = rover ? perrosDe(entradas()).sort((a,b)=>b.u.localeCompare(a.u)).slice(0,6) : [];
  $("#gaEd").innerHTML = !t ? "" : `${varios?`<label>¿Qué trabajo?</label><div class="ga-chips suelto">${(S.trabajos||[]).map(p=>`<button type="button" class="${p.id===E.trab?"on":""}" onclick="GAetr('${p.id}')">${p.emoji||"💼"} ${esc(p.nombre)}</button>`).join("")}<button type="button" class="${nuevo?"on":""}" onclick="GAetr('+')">＋ Nuevo</button></div>`:""}
    ${nuevo?`<input id="gaNt" maxlength="40" autocomplete="off" placeholder="Nombre del trabajo" aria-label="Nombre del trabajo nuevo" value="${esc(nom)}" style="margin-top:6px">`:""}
    ${rover?`<label for="gaPr">¿Qué perrito? (opcional)</label>${suyos.length?`<div class="ga-chips suelto" style="margin-bottom:6px">${suyos.map(x=>`<button type="button" data-p="${esc(x.n)}" class="${limpio(x.n)===limpio(E.perro)?"on":""}" onclick="GAepr(this)">🐾 ${esc(x.n)}</button>`).join("")}</div>`:""}<input id="gaPr" maxlength="30" autocomplete="off" placeholder="Luna, Toby…" value="${esc(E.perro)}" oninput="GApista()">
      <div class="ga-chips cuatro" style="margin-top:8px">${SERV.map(([k,e,n])=>`<button type="button" class="${k===E.serv?"on":""}" onclick="GAese('${k}',this)"><span>${e}</span>${n}</button>`).join("")}</div><div id="gaUl"></div>`:""}
    <label>¿Quién lo ha hecho?</label><div class="ga-chips tres">${QUIEN.map(q=>`<button type="button" class="${q===E.quien?"on":""}" onclick="GAeq('${q}',this)">${q==="Juntas"?"💞 Las dos":q}</button>`).join("")}</div>
    <label class="ga-rep"><input type="checkbox" ${E.rep==="todo"?"checked":""} onchange="GAerep(this.checked?'todo':'parte')"><span>🏦 Va todo a la cuenta común</span></label>
    ${E.rep==="todo"?"":`<div class="ga-cifra ga-mini"><small>A la cuenta</small><input id="gaP" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cuánto va a la cuenta común" value="${E.parte?num(E.parte,E.parte%1?2:0):""}" oninput="GAreparto()"><span>€</span></div>`}<p id="gaRe" class="ga-nota" role="status"></p>
    <label class="ga-rep"><input type="checkbox" id="gaPe" ${E.pend?"checked":""} onchange="GAepe(this.checked)"><span>⏳ Todavía no ha llegado</span></label>
    ${varios?"":`<button type="button" class="ghost small" style="margin-top:6px;padding-left:0" onclick="GAetr('+')">¿Es de otro trabajo?</button>`}`;
  fechaEntra(); GAreparto(); pistaRover(); }
window.GApista = () => pistaRover();
function fechaEntra(){ const f = $("#gaF"); $("#gaFt").textContent = E.pend ? "¿Cuándo debería llegar?" : "Fecha"; if(E.pend) f.removeAttribute("max"); else { f.max = hoy(); if(f.value>hoy()) f.value = hoy(); } const r = $("#gaRl"); if(r){ r.hidden = E.pend; if(E.pend) $("#gaR").checked = false; } }
const parteCasa = m => E.tipo!=="trabajo" || E.rep==="todo" ? m : Math.min(m, lee(($("#gaP")||{}).value));
window.GAreparto = () => { const p = $("#gaRe"); if(!p) return; const m = lee($("#gaM").value), c = parteCasa(m), q = redondo(m-c); p.textContent = !m ? "" : [c>0?`${eur(c)} a la cuenta común`:"", q>0?(E.quien==="Juntas"?`${eur(q/2)} para cada una`:`${eur(q)} para ${E.quien}`):""].filter(Boolean).join(" · "); };
window.GAet = (k,b) => { if(k==="Vale"||k==="Achi"){ E.tipo = "aporte"; E.quien = k; } else { if(E.tipo!==k) E.quien = "Juntas"; E.tipo = k; } marca(b); entraDet(); };
window.GAeq = (q,b) => { E.quien = q; marca(b); GAreparto(); };
window.GAetr = t => { E.trab = t; entraDet(); if(t==="+") $("#gaNt").focus(); };
window.GAepr = b => { $("#gaPr").value = b.dataset.p; marca(b); pistaRover(); };
window.GAese = (k,b) => { E.serv = E.serv===k ? "" : k; marca(b); if(!E.serv) b.classList.remove("on"); pistaRover(); };
window.GAerep = k => { E.rep = k; entraDet(); if(k==="parte") $("#gaP").focus(); };
window.GAepe = v => { E.pend = v; const f = $("#gaF"); if(v && f.value<=hoy()) f.value = sumarDias(2); fechaEntra(); };
function emojiTrabajo(n){ const t = limpio(n); for(const [re,e] of [[/foto|boda|video/,"📷"],[/traduc|texto|escrib|articul|guion/,"✍️"],[/clase|profe|curso|taller/,"🎓"],[/disen|logo|ilustr|arte|pint/,"🎨"],[/web|app|program|codigo|informat/,"💻"],[/cocin|chef|cater|comida|pastel|tarta/,"👩‍🍳"],[/music|concierto|\bdj\b/,"🎵"],[/nomina|sueldo|salario/,"💼"],[/vend|tienda|wallapop|vinted|mercad/,"🛍️"],[/perr|gat|mascota/,"🐶"],[/limpi/,"🧽"],[/entren|depor|padel|hockey/,"🏅"]]) if(re.test(t)) return e; return "💼"; }
window.GAentraOk = () => {
  const monto = lee($("#gaM").value), t = E.tipo==="trabajo"; let fecha = $("#gaF").value || hoy(); if(!E.pend && fecha>hoy()) fecha = hoy();
  if(!monto){ toast("Pon cuánto es 🙂"); $("#gaM").focus(); return; }
  const nuevo = t && (E.trab==="+" || !(S.trabajos||[]).length) ? $("#gaNt").value.trim() : ""; if(t && !nuevo && !trabajoDe(E.trab)){ toast("Elige el trabajo o ponle nombre 🙂"); return; }
  const casa = redondo(parteCasa(monto));
  const desc = $("#gaD").value.trim(), rep = !E.id && $("#gaR").checked, x = E, rover = t && !nuevo && E.trab==="rover", perro = rover ? $("#gaPr").value.trim().replace(/^./,c=>c.toUpperCase()) : "", serv = rover ? E.serv : ""; cerrar();
  const hace = () => {
    S.entradas = S.entradas||[]; S.trabajos = S.trabajos||[]; let trab = t ? x.trab : "";
    if(nuevo){ const ya = S.trabajos.find(p=>limpio(p.nombre)===limpio(nuevo)); trab = ya ? ya.id : uid(); if(!ya) S.trabajos.push({ id:trab, nombre:nuevo.replace(/^./,c=>c.toUpperCase()), emoji:emojiTrabajo(nuevo) }); }
    const d = { tipo:x.tipo, monto, casa, quien:x.tipo==="otro"?"Juntas":x.quien, fecha, desc };
    if(x.id){ const e = S.entradas.find(y=>y.id===x.id); if(!e) return; Object.assign(e,d); [["trab",trab],["perro",perro],["serv",serv]].forEach(([k,v])=>{ if(v) e[k] = v; else delete e[k]; }); if(x.pend) e.pend = true; else delete e.pend; }
    else { let id = uid(), fija; if(rep){ fija = uid(); S.entradasFijas = S.entradasFijas||[]; const { fecha:_, ...b } = d; S.entradasFijas.push({ id:fija, ...b, ...(trab?{trab}:{}), ...(perro?{perro}:{}), ...(serv?{serv}:{}), dia:+fecha.slice(8,10), desde:fecha.slice(0,7), no:[] }); id = `ex-${fija}-${fecha.slice(0,7)}`; }
      S.entradas.unshift({ id, ...d, ...(trab?{trab}:{}), ...(perro?{perro}:{}), ...(serv?{serv}:{}), ...(x.pend?{pend:true}:{}), ...(fija?{fija}:{}) }); if(fija) ponerFijos(); }
    if(!x.pend) mes = fecha.slice(0,7); guardar(); };
  conDeshacer(x.pend ? `<i>⏳ Por llegar: ${eur(monto)}</i>` : casa>0 ? `<i>💰 ${eur(casa)} a la cuenta común</i>` : `<i>💼 ${eur(monto)} cobrados</i>`, hace);
};
window.GAentraBorra = id => { const e = entradas().find(x=>x.id===id); cerrar(); if(!e) return; conDeshacer(`<i>🗑️ ${eur(e.monto)} borrados</i>`, ()=>{
  if(e.fija){ const f = (S.entradasFijas||[]).find(x=>x.id===e.fija), m = id.slice(-7); if(f && !(f.no||[]).includes(m)) f.no = [...(f.no||[]), m]; }
  S.entradas = S.entradas.filter(x=>x.id!==id); guardar(); }); };
window.GAcobrado = id => { const e = entradas().find(x=>x.id===id); if(!e) return; conDeshacer(`<i>🎉 ${eur(e.monto)} cobrados</i>${e.casa>0?`<i class="ya">${eur(e.casa)} a la cuenta común</i>`:""}`, ()=>{ delete e.pend; e.fecha = hoy(); mes = null; guardar(); }); if(typeof confeti==="function") confeti(); };
window.GAentraFijas = () => abrir(`<div class="ga"><h3>🔁 Entra cada mes</h3><p class="muted" style="margin-top:0">Se apunta solo el día que toca. Si un mes cambia, edita ese mes.</p>${(S.entradasFijas||[]).map(f=>`<div class="ga-pone"><div class="grow"><b>${f.tipo==="trabajo"?`${emoTrab(f)} ${esc(nomTrab(f))}`:esc(f.desc||`${f.quien==="Juntas"?"Las dos":f.quien}`)}</b><small>${eur(f.monto)} · día ${f.dia}</small></div><button class="sec small" onclick="GAentraFijaBorra('${f.id}')">Parar</button></div>`).join("")||`<div class="empty">Ninguna</div>`}<div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
window.GAentraFijaBorra = id => { cerrar(); conDeshacer("<i>🔁 Ya no se repetirá</i><i class=\"ya\">Lo ya apuntado se queda</i>", ()=>{ S.entradasFijas = S.entradasFijas.filter(x=>x.id!==id); guardar(); }); };
window.GAtrab = id => { const p = trabajoDe(id); if(!p) return; const l = entradas().filter(e=>e.trab===id), co = l.filter(e=>!e.pend), pe = l.filter(e=>e.pend);
  abrir(`<div class="ga"><div class="row" style="margin:0 0 4px"><input id="gaTe" value="${esc(p.emoji||"💼")}" maxlength="8" aria-label="Emoji" style="width:58px;text-align:center;font-size:1.3rem"><input id="gaTn" class="grow" value="${esc(p.nombre)}" maxlength="40" aria-label="Nombre del trabajo"></div>
    <div class="ga-saldo"><small>Habéis cobrado</small><b>${eur(total(co))}</b><em>${pe.length?`y os deben ${eur(total(pe))}`:co.length?`${eur(aCasa(co))} fueron a la cuenta común`:""}</em></div>
    ${co.slice().sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,30).map(e=>filaEntra(e).replace('onclick="','onclick="cerrar();').replace(/<small>[^·<]*/,`<small>${dia(e.fecha)} `)).join("")}
    <div class="row">${l.length||id==="rover"?"":`<button class="sec" onclick="GAtrabBorra('${id}')" aria-label="Borrar trabajo">🗑️</button>`}<button class="sec small" onclick="cerrar();GAentra('',{tipo:'trabajo',trab:'${id}'})">💼 Cobro</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button><button onclick="GAtrabOk('${id}')">Guardar</button></div></div>`); };
window.GAtrabOk = id => { const p = trabajoDe(id), n = $("#gaTn").value.trim(); if(!p||!n) return; p.nombre = n; p.emoji = $("#gaTe").value.trim()||"💼"; cerrar(); guardar(); };
window.GAtrabBorra = id => { cerrar(); conDeshacer("<i>🗑️ Trabajo borrado</i>", ()=>{ S.trabajos = S.trabajos.filter(x=>x.id!==id); guardar(); }); };

/* ---------- Desde el botón ＋ (atajos.js): "12 euros de pizza", "cobramos 200 € de las fotos" ---------- */
window.GAdice = p => { const m = p.match(/(\d+(?:[.,]\d+)?)\s*(?:€|euros?(?![a-zñ])|eur(?![a-zñ]))/i); if(!m) return null; const monto = lee(m[1].replace(/\.(\d{3})$/,"$1")); if(!monto) return null;
  const r0 = (p.slice(0,m.index)+" "+p.slice(m.index+m[0].length)).replace(/\s+/g," ").trim(); if(/^(pagar|llevar|sacar|pedir|devolver|comprar|ingresar|dar|poner|transferir|cobrar|podemos|podr[ií]amos|nos podemos)(?![a-zñ])/i.test(r0.replace(/^¿/,""))) return null; // eso es una tarea
  const entra = /(^|\s)(ha entrado|han entrado|entran?|entraron|cobr[eéo]|cobramos|cobrado|ingres[eéo]|ingresamos|ingresado|(nos|me) (han )?pag(aron|ado|[oó])|(he|ha|hemos) puesto|puse|puso|pusimos|rover)(?=\s|$)/i.test(r0);
  const de = /(^|\s)rover(\s|$)/i.test(r0) ? "rover" : (x=>x?x[1].replace(/^./,c=>c.toUpperCase()).toLowerCase().replace(/^./,c=>c.toUpperCase()):/(^|\s)(he puesto|puse)(\s|$)/i.test(r0)?yo:"")(r0.match(/(?:^|\s)(vale|achi) (?:ha puesto|puso)(?=\s|$)/i));
  let n = r0.replace(/(^|\s)(ha entrado|han entrado|entran?|entraron|(vale|achi) (ha puesto|puso)|rover|(he|hemos|ha|han) (gastado|pagado|cobrado|puesto|ingresado)|nos han pagado|(nos|me) pag(aron|[oó])|cobr[eé]|cobramos|ingres[eé]|ingresamos|puse|pusimos|gast[eé]|gastamos|gastado|pagu[eé]|pagamos|cuesta|cost[oó]|gasto de|gasto)(?=\s|$)/gi," ").replace(/^\s*((en|de|del|por|para|el|la|los|las|un|una|a)\s+)+/i,"").replace(/\s+(en|de|por|para)\s*$/i,"").replace(/\s+/g," ").trim();
  if(de==="rover") n = ("Rover"+(n?": "+n.replace(/^(de|por|con) /i,"").replace(/^./,c=>c.toUpperCase()):"")); else if(de && entra) n = `${de} pone dinero`;
  return { d:entra?"entra":"gasto", de, n:(n||(entra?"Dinero":"Gasto")).replace(/^./,c=>c.toUpperCase()), cant:eur(monto), monto }; };
window.GAcoloca = o => { if(o.d==="entra"){ if(o.de==="rover"){ const perro = o.n.replace(/^Rover:? ?/,"").slice(0,30); S.entradas.unshift({ id:uid(), tipo:"trabajo", monto:o.monto, casa:o.monto, quien:"Juntas", fecha:hoy(), desc:"", trab:"rover", ...(perro?{perro}:{}) }); return; }
    if(o.de){ S.entradas.unshift({ id:uid(), tipo:"aporte", monto:o.monto, casa:o.monto, quien:o.de, fecha:hoy(), desc:"" }); return; }
    (S.entradas=S.entradas||[]).unshift({ id:uid(), tipo:"otro", monto:o.monto, casa:o.monto, quien:"Juntas", fecha:hoy(), desc:o.n==="Dinero"?"":o.n }); return; }
  const p = pagoUlt(); S.gastos.unshift({ id:uid(), desc:o.n, monto:o.monto, pago:p, fecha:hoy(), saldado:p==="Casa", cat:catDeTexto(o.n)||"otros" }); };

/* ---------- Apuntar / editar ---------- */
const PK = "vachi-gasto-pago";
const pagoUlt = () => { const p = localStorage.getItem(PK); return ["Casa",...PERSONAS].includes(p) ? p : (yo || "Casa"); };
let F = null; /* formulario abierto */
/* lo que más repetís en los últimos 90 días: un toque y solo falta la cantidad */
function habituales(){ const d = new Date(); d.setDate(d.getDate()-90); const lim = fechaLocal(d), m = {}; todos().filter(g=>!g.fijo && g.desc && g.fecha>=lim).forEach(g=>{ const k = limpio(g.desc), x = m[k] = m[k]||{ n:0, g }; x.n++; if(g.fecha>x.g.fecha) x.g = g; });
  const l = Object.values(m).filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,4); F_hab = l.map(x=>x.g); return l.length ? `<div class="ga-chips suelto" style="justify-content:center;margin-top:10px">${F_hab.map((g,i)=>`<button type="button" onclick="GAhab(${i})">${cat(catDe(g))[1]} ${esc(g.desc)}</button>`).join("")}</div>` : ""; }
let F_hab = [];
window.GAhab = i => { const g = F_hab[i]; if(!g) return; $("#gaD").value = g.desc; F.cat = catDe(g); F.mano = true; marcaCat(); pistaGasto(); $("#gaM").focus(); };
const pagosHTML = (sel,fn) => `<div class="ga-chips tres">${["Casa",...PERSONAS].map(p=>`<button type="button" class="${p===sel?"on":""}" onclick="${fn}('${p}',this)">${p==="Casa"?"🏦 Común":p}</button>`).join("")}</div>`;
let catsTodas = false;
const DE_ENTRADA = ["super","fuera","facturas","cosas","ocio","transporte","salud","cafes","limpieza"];
function catsHTML(sel){ misCats(); catsTodas = false; return `<div id="gaCats">${catsDentro(sel)}</div>`; }
const catBoton = (c,sel) => `<button type="button" data-c="${c[0]}" class="${c[0]===sel?"on":""}" onclick="GAfc('${c[0]}')"><span>${c[1]}</span>${esc(c[2])}</button>`;
function catsDentro(sel){ if(catsTodas) return GRUPOS.map(g=>`<small class="ga-gr">${g[1]} ${g[2]}</small><div class="ga-chips">${CATS.filter(c=>c[4]===g[0]).map(c=>catBoton(c,sel)).join("")}</div>`).join("")+`<button type="button" class="sec small" style="width:100%;margin-top:10px" onclick="GAcatNueva()">＋ Crear una categoría</button><div id="gaCn"></div>`;
  const n = {}, lim = sumarDias(-90); todos().forEach(g=>{ if(g.fecha>=lim){ const c = catDe(g); n[c] = (n[c]||0)+1; } }); const l = [...new Set([...Object.keys(n).sort((a,b)=>n[b]-n[a]).filter(c=>c!=="otros"), ...DE_ENTRADA])].slice(0,8); if(sel && !l.includes(sel)) l[7] = sel;
  return `<div class="ga-chips">${l.map(c=>catBoton(cat(c),sel)).join("")}<button type="button" onclick="GAcatsMas()"><span>➕</span>Ver todas</button></div>`; }
window.GAcatsMas = () => { catsTodas = true; $("#gaCats").innerHTML = catsDentro(F.cat); };
let CN = "otros";
window.GAcatNueva = () => { CN = "otros"; $("#gaCn").innerHTML = `<div class="ga-tk"><div class="row" style="margin:0"><input id="gaCe" maxlength="8" value="🏷️" aria-label="Emoji" style="width:58px;text-align:center;font-size:1.3rem"><input id="gaCo" class="grow" maxlength="24" autocomplete="off" placeholder="Nombre, por ejemplo Hockey" aria-label="Nombre de la categoría"></div><label>¿Con cuál va en el círculo?</label><div class="ga-chips suelto">${GRUPOS.map(g=>`<button type="button" class="${g[0]==="otros"?"on":""}" onclick="GAcg('${g[0]}',this)">${g[1]} ${g[2]}</button>`).join("")}</div><button type="button" style="width:100%;margin-top:10px" onclick="GAcatOk()">Crear</button></div>`; $("#gaCo").focus(); };
window.GAcg = (g,b) => { CN = g; marca(b); };
window.GAcatOk = () => { const n = $("#gaCo").value.trim(); if(!n){ toast("Ponle nombre 🙂"); return; } const ya = CATS.find(c=>limpio(c[2])===limpio(n)); let id = ya && ya[0];
  if(!ya){ id = "c"+String(uid()).replace(/[^a-z0-9]/gi,""); (S.catsGasto = S.catsGasto||[]).push({ id, nombre:n.replace(/^./,x=>x.toUpperCase()), emoji:$("#gaCe").value.trim()||"🏷️", g:CN }); misCats(); guardar(); } catsTodas = false; F.cat = id; F.mano = true; $("#gaCats").innerHTML = catsDentro(id); };
window.GAcatBorra = id => { cerrar(); conDeshacer(`<i>🗑️ Categoría borrada</i><i class="ya">Sus gastos pasan a Otros</i>`, ()=>{ S.catsGasto = (S.catsGasto||[]).filter(c=>c.id!==id); todos().forEach(g=>{ if(g.cat===id) g.cat = "otros"; }); (S.gastosFijos||[]).concat(S.gastosPlan||[]).forEach(g=>{ if(g.cat===id) g.cat = "otros"; }); misCats(); guardar(); }); };

window.GAnuevo = (id, pre) => {
  const g = id && todos().find(x=>x.id===id); if(id && !g) return;
  F = { id:g?g.id:"", cat:g?catDe(g):(pre&&pre.cat)||"", pago:g?g.pago:(pre&&pre.pago)||pagoUlt(), mano:!!(g||pre&&pre.cat), plan:!g&&pre&&pre.plan, planm:pre&&pre.planm };
  const d = g || pre || {}, h = mesVisto()===mesHoy() ? hoy() : mesVisto()+"-01";
  abrir(`<div class="ga"><h3>${g?"Editar gasto":"¿Cuánto ha sido?"}</h3>${pre&&pre.aviso?`<div class="ga-aviso">${esc(pre.aviso)}</div>`:""}
    <div class="ga-cifra"><input id="gaM" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cantidad en euros" value="${d.monto?num(d.monto,d.monto%1?2:0):""}"><span>€</span></div>
    ${g||pre&&pre.monto?"":habituales()}<label for="gaD">¿Qué fue? (opcional)</label><input id="gaD" maxlength="60" autocomplete="off" value="${esc(d.desc||"")}" placeholder="Mercadona, luz, pizza…" oninput="GAfd(this.value)"><p id="gaUg" class="ga-nota" style="margin:4px 0 0"></p>
    <label>Categoría</label>${catsHTML(F.cat)}
    <label>¿Quién pagó?</label>${pagosHTML(F.pago,"GAfp")}
    <label for="gaF">Fecha</label><input id="gaF" type="date" max="${hoy()}" value="${esc(d.fecha||h)}">
    ${g?"":`<label class="ga-rep"><input type="checkbox" id="gaR"><span>🔁 Se repite cada mes<small>Se apuntará solo ese mismo día</small></span></label>`}
    <div class="row">${g?`<button class="sec" onclick="GAborra('${g.id}')" aria-label="Borrar gasto">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAguarda()">Guardar</button></div></div>`);
};
const marcaCat = () => { const c = $("#gaCats"); if(F.cat && !c.querySelector(`[data-c="${F.cat}"]`)) c.innerHTML = catsDentro(F.cat); c.querySelectorAll("[data-c]").forEach(b=>b.classList.toggle("on", b.dataset.c===F.cat)); };
window.GAfc = c => { F.cat = c; F.mano = true; marcaCat(); };
window.GAfd = t => { pistaGasto(); if(F.mano) return; F.cat = catDeTexto(t); marcaCat(); };
window.GAfp = (p,b) => { F.pago = p; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); };
window.GAguarda = () => {
  const monto = lee($("#gaM").value), desc = $("#gaD").value.trim(); let fecha = $("#gaF").value || hoy(); if(fecha>hoy()) fecha = hoy();
  if(!monto){ toast("Pon cuánto ha costado 🙂"); $("#gaM").focus(); return; }
  if(!F.cat && !desc){ toast("Elige una categoría 🙂"); return; }
  const c = F.cat || "otros", datos = { desc: desc||cat(c)[2], monto, pago:F.pago, fecha, cat:c };
  if(F.id){ const g = todos().find(x=>x.id===F.id); if(!g){ cerrar(); return; } datos.saldado = datos.pago==="Casa" || (g.pago===datos.pago && !!g.saldado); Object.assign(g, datos); }
  else { let id = uid(), fijo; if($("#gaR").checked){ fijo = uid(); S.gastosFijos = S.gastosFijos||[]; S.gastosFijos.push({ id:fijo, desc:datos.desc, monto, cat:c, dia:+fecha.slice(8,10), pago:F.pago, desde:fecha.slice(0,7), no:[] }); id = `fx-${fijo}-${fecha.slice(0,7)}`; }
    S.gastos.unshift({ id, ...datos, saldado:datos.pago==="Casa", ...(fijo?{fijo}:{}), ...(F.plan?{plan:F.plan,planm:F.planm}:{}) }); if(fijo) ponerFijos(); localStorage.setItem(PK, F.pago); }
  mes = fecha.slice(0,7); elegida = null; cerrar(); guardar(); const tp = +(S.topes||{})[c]||0, lv = tp && mes===mesHoy() ? porCat(delMes(mes))[c]||0 : 0;
  toast(`${cat(c)[1]} ${eur(monto)} en ${cat(c)[2]}${lv>tp?`<br><small>⚠️ Os pasáis ${eur0(lv-tp)} del tope de este mes</small>`:lv>=tp*.8&&tp?`<br><small>Quedan ${eur0(tp-lv)} hasta el tope</small>`:""}`, lv&&lv>=tp*.8?4000:2200);
};
window.GAborra = id => {
  const g = todos().find(x=>x.id===id); cerrar(); if(!g) return;
  conDeshacer(`<i>🗑️ ${esc(g.desc)} borrado</i>`, ()=>{ if(g.fijo){ const f = (S.gastosFijos||[]).find(x=>x.id===g.fijo), m = id.slice(-7); if(f && !(f.no||[]).includes(m)) f.no = [...(f.no||[]), m]; }
  S.gastos = S.gastos.filter(x=>x.id!==id); guardar(); });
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
  GAnuevo("", r&&r.total ? { monto:r.total, desc:r.tienda||"", cat:catDeTexto(r.tienda), fecha:fechaBuena(r.fecha), aviso:r.seguro?"He leído esto en el ticket. Échale un ojo antes de guardar.":"No vi claro el total: es la suma de los productos. Compruébalo." } : { aviso:"No pude leer el total 😕 Escríbelo tú, es un segundo." }); };
/* bloque dentro de "Escanear el ticket del súper" (ticket.js lo llama) */
window.GAticketHTML = (info, items) => { const g = info.ga = info.ga || (()=>{ const s = items.reduce((a,x)=>a+(+x.precio||0),0), v = +info.total || Math.round(s*100)/100; return { ok:v>0, v:v?num(v,2):"", pago:pagoUlt(), seguro:!!+info.total }; })(); window.GAtk = g;
  return `<div class="ga ga-tk"><label class="ga-rep"><input type="checkbox" ${g.ok?"checked":""} onchange="GAtk.ok=this.checked"><span>💶 Apuntar en Gastos${g.v&&!g.seguro?"<small>Suma de los productos, compruébala</small>":""}</span></label><div class="ga-cifra ga-mini"><input inputmode="decimal" aria-label="Total del ticket" placeholder="0" value="${esc(g.v)}" oninput="GAtk.v=this.value;GAtk.ok=true;this.closest('.ga-tk').querySelector('input[type=checkbox]').checked=true"><span>€</span></div>${pagosHTML(g.pago,"GAtkp")}</div>`; };
window.GAtkp = (p,b) => { window.GAtk.pago = p; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); };
window.GAticketGuardar = info => { const g = info.ga, m = g && g.ok ? lee(g.v) : 0; if(!m) return 0; info.ga = null;
  S.gastos.unshift({ id:uid(), desc:(info.tienda||"Súper").slice(0,60), monto:m, pago:g.pago, fecha:fechaBuena(info.fecha), saldado:g.pago==="Casa", cat:"super" }); localStorage.setItem(PK, g.pago); return m; };

/* =================== Lo que el dinero deduce solo =================== */
const mediana = l => { const a = l.slice().sort((x,y)=>x-y), n = a.length; return n ? (n%2 ? a[(n-1)/2] : (a[n/2-1]+a[n/2])/2) : 0; };
const clave = t => limpio(t).replace(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/g," ").replace(/[^a-zñ ]/g," ").replace(/\s+/g," ").trim();
const nDia = f => +f.slice(8,10), dist = (a,b) => Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5), unos = n => Math.round(n/5)*5, unosE = n => eur0(Math.abs(unos(n)));

/* La categoría que ellas le ponen a ese sitio manda sobre la que adivina la app */
function aprende(txt){ const k = clave(txt); if(k.length<3) return ""; let mejor = "", l = [];
  todos().forEach(g=>{ if(IDX[g.cat]==null) return; const q = clave(g.desc); if(q.length<3 || !(q===k || k.startsWith(q+" ")) || q.length<mejor.length) return; if(q.length>mejor.length){ mejor = q; l = []; } l.push(g); });
  if(!l.length) return ""; l = l.sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,5); const o = {}; l.forEach(g=>{ o[g.cat] = (o[g.cat]||0)+1; });
  const c = Object.keys(o).sort((a,b)=>o[b]-o[a] || (a===l[0].cat?-1:1))[0]; return c==="otros" && o[c]<2 ? "" : c; }
const catDeTexto = t => { misCats(); return aprende2(t); };
const aprende2 = t => aprende(t) || adivina(t);

/* Meses cerrados que sirven para comparar: el primero, solo si empezaron a apuntar en su primera semana */
function mesesBuenos(){ const p = primeroDe(todos()); return [1,2,3].map(n=>suma(mesHoy(),-n)).filter(x=>(x>p.slice(0,7) || (x===p.slice(0,7) && nDia(p)<=7)) && delMes(x).length); }

/* Recibos que vienen una vez al mes y nadie ha puesto como fijos */
function repetidos(){ const h = mesHoy(), ms = [0,1,2,3].map(n=>suma(h,-n)), fij = new Set((S.gastosFijos||[]).map(f=>clave(f.desc))), gr = {};
  todos().forEach(g=>{ const k = clave(g.desc), i = ms.indexOf((g.fecha||"").slice(0,7)); if(g.fijo || g.plan || i<0 || !k || k==="sin apuntar" || fij.has(k)) return; (gr[k] = gr[k]||[[],[],[],[]])[i].push(g); });
  return Object.entries(gr).map(([k,p])=>{ if(p.some(x=>x.length>1)) return null; const esta = p[0][0]||null, antes = p.slice(1).map(x=>x[0]); if(!antes[0] || !antes[1] || !(antes[2]||esta)) return null;
    const ref = antes.filter(Boolean), ds = [...ref,esta].filter(Boolean).map(g=>nDia(g.fecha)); if(Math.max(...ds)-Math.min(...ds)>6) return null;
    const M = mediana(ref.map(g=>+g.monto)), cerca = x => ref.every(g=>Math.abs(g.monto-M)<=M*x), c = catDe(ref[0]), igual = cerca(.02); if(!RECIBO.has(c) && !["deporte","estudios","mascotas","transporte"].includes(c)) return null; if(!igual && !(RECIBO.has(c) && cerca(.45))) return null;
    return { k, desc:ref[0].desc, monto:redondo(M), dia:Math.round(mediana(ds)), cat:c, pago:ref[0].pago, esta, igual }; }).filter(Boolean); }

/* Gasto del día a día (sin recibos): lo normal de meses anteriores, corregido poco a poco con lo que va de este */
function ritmo(casa){ const fuera = new Set([...repetidos().map(r=>r.k), ...(S.gastosFijos||[]).map(f=>clave(f.desc))]), ms = mesesBuenos(), h = mesHoy(), D = nDia(hoy());
  const del = m => delMes(m).filter(g=>(!casa || g.pago==="Casa") && !g.fijo && !g.plan && !fuera.has(clave(g.desc))), act = del(h);
  if(!ms.length){ return D>=7 && act.length>=3 ? { dia:total(act)/D, n:0 } : null; }
  const hist = ms.map(m=>total(del(m))/diasMes(m)), b = mediana(hist), tapa = Math.max(b*8,1), va = act.reduce((a,g)=>a+Math.min(g.monto,tapa),0)/D, w = D/diasMes(h)*.5;
  const dia = b*(1-w)+va*w; return { dia, n:ms.length, lo:Math.min(...hist,dia), hi:Math.max(...hist,dia) }; }

/* ---- Gastos que vienen: una vez, cada 2, 3, 6 meses o cada año. No se apuntan solos: el importe suele cambiar ----
   S.gastosPlan {id,desc,monto,cat,pago,fecha,cada:0|2|3|6|12,no:[meses quitados]} · el gasto pagado lleva plan:id y planm:mes */
const entreMeses = (a,b) => (+b.slice(0,4)-+a.slice(0,4))*12 + +b.slice(5,7)-+a.slice(5,7);
function vecesPlan(p,de,a){ const r = [], m0 = p.fecha.slice(0,7); for(let m = m0>de?m0:de; m<=a; m = suma(m,1)){ const n = entreMeses(m0,m); if(n<0 || (p.cada ? n%p.cada : n)) continue; if((p.no||[]).includes(m) || todos().some(g=>g.plan===p.id && g.planm===m)) continue; r.push({ p, m, f:fechaFijo({ dia:nDia(p.fecha) },m) }); } return r; }
const planes = (de,a) => (S.gastosPlan||[]).flatMap(p=>vecesPlan(p,de,a)).sort((x,y)=>x.f.localeCompare(y.f));
/* lo que pone cada una: lo acordado o, si no lo han dicho, lo de siempre */
function sueleponer(p){ const q = +(S.cuentaCasa||{})[p]||0; if(q) return q; const l = [1,2,3].map(n=>puso(suma(mesHoy(),-n),p)).filter(v=>v>0); return l.length>=2 ? mediana(l) : 0; }

/* Lo que ya se sabe que va a pasar en la cuenta hasta un mes */
function eventos(fin){ const h = mesHoy(), hy = hoy(), man = sumarDias(1), ev = [], rp = repetidos().filter(r=>r.pago==="Casa");
  const pon = (f,v,n,t) => { if(Math.abs(v)>.004) ev.push({ f:f>hy?f:man, v, n, t }); };
  for(let m=h; m<=fin; m=suma(m,1)){ const vale = f => (f.desde||"")<=m && !(f.no||[]).includes(m) && fechaFijo(f,m)>hy;
    (S.gastosFijos||[]).filter(f=>f.pago==="Casa" && vale(f)).forEach(f=>pon(fechaFijo(f,m),-f.monto,f.desc,"fijo"));
    rp.forEach(r=>{ if(m!==h || !r.esta) pon(fechaFijo(r,m),-r.monto,r.desc,"recibo"); });
    const fe = (S.entradasFijas||[]).filter(vale); fe.forEach(f=>pon(fechaFijo(f,m),+f.casa||0,f.desc||(f.tipo==="trabajo"?nomTrab(f):`${f.quien} pone dinero`),"entra"));
    PERSONAS.forEach(p=>{ const q = sueleponer(p); if(!q) return; const su = entradas().filter(e=>e.tipo==="aporte" && e.quien===p && !e.pend && e.fecha>=suma(h,-3)+"-01");
      const ya = (m===h?puso(h,p):0) + fe.filter(f=>f.tipo==="aporte").reduce((a,f)=>a+(f.quien===p?+f.casa:f.quien==="Juntas"?f.casa/2:0),0);
      pon(fechaFijo({ dia:su.length?Math.round(mediana(su.map(e=>nDia(e.fecha)))):1 },m), Math.max(0,q-ya), `${p} pone`, "entra"); }); }
  planes(suma(h,-1),fin).filter(x=>x.p.pago==="Casa").forEach(x=>pon(x.f,-x.p.monto,x.p.desc,"plan"));
  entradas().filter(e=>e.pend && e.casa>0 && dist(e.fecha,hy)<=10).forEach(e=>pon(e.fecha,+e.casa,nomTrab(e),"entra"));
  return ev; }
const hayIngresos = () => PERSONAS.some(p=>sueleponer(p)>0) || (S.entradasFijas||[]).some(f=>f.casa>0);
/* n = cuántos meses después de este; aj = {mas:€ más al mes, rover:€ al mes, menos:% menos de día a día} para el ¿y si…? */
function futuro(n, aj){ const s = saldo(); if(s==null) return null; if(n==null) n = 1; if(!hayIngresos()) n = 0; const h = mesHoy(), fin = suma(h,n), r0 = ritmo(true), ev = eventos(fin); if(!r0 && !ev.length) return null;
  const r = r0 && aj && aj.menos ? { ...r0, dia:r0.dia*(1-aj.menos/100) } : r0; if(aj) for(let i=1;i<=n;i++){ const m = suma(h,i); if(aj.mas) ev.push({ f:m+"-01", v:aj.mas, n:"Poner más", t:"entra" }); if(aj.rover) ev.push({ f:m+"-15", v:aj.rover, n:"Rover", t:"entra" }); }
  const ult = fin+"-"+String(diasMes(fin)).padStart(2,"0"), obj = n && diasMes(h)-nDia(hoy())<2 ? suma(h,1) : h, dias = [], porDia = {}; ev.forEach(e=>{ porDia[e.f] = (porDia[e.f]||0)+e.v; }); let x = s;
  for(let d=1, f; d<420 && (f=sumarDias(d))<=ult; d++){ x += (porDia[f]||0) - (r?r.dia:0); dias.push({ f, v:x }); } if(!dias.length) return null;
  const hasta = dias.filter(d=>d.f.slice(0,7)<=obj), min = dias.reduce((a,d)=>d.v<a.v?d:a, { f:hoy(), v:s }); return { s, r, ev, dias, obj, hm:fin, n:hasta.length, fin:(hasta[hasta.length-1]||{v:s}).v, final:x, min, corta:dias.find(d=>d.v<0) }; }
/* cuánto más haría falta cada mes, desde el que viene, para acabar todos los meses sin bajar de cero.
   0 = solo es cuestión de días: el alquiler sale antes de que entre lo de ellas */
function haceFalta(f){ const h = mesHoy(); let m = 0; f.dias.forEach((d,i)=>{ const k = entreMeses(h,d.f.slice(0,7)), x = f.dias[i+1]; if(x && x.f.slice(0,7)===d.f.slice(0,7)) return; if(d.v<0 && k>0) m = Math.max(m,-d.v/k); }); return Math.ceil(m/5)*5; }
const deDias = f => f.corta && f.dias.filter((d,i,l)=>!l[i+1] || l[i+1].f.slice(0,7)!==d.f.slice(0,7)).every(d=>d.v>=0);
const arreglo = f => deDias(f) ? ` Es cuestión de días: entra dinero poco después. Si ponéis lo vuestro antes del ${dia(f.corta.f)}, arreglado.` : enRover(-f.min.v);
const mesesRover = () => { const ms = mesesBuenos(); return ms.length ? mediana(ms.map(m=>aCasa(entraMes(m).filter(e=>e.tipo==="trabajo")))) : 0; };
/* cuántos cobros normales de Rover cubren una cantidad */
function enRover(falta){ const l = entradas().filter(e=>e.trab==="rover" && !e.pend && e.casa>0).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,8); if(l.length<3) return ""; const m = mediana(l.map(e=>+e.casa)), n = Math.ceil(falta/m); return n<=10 ? ` Con ${n} cobro${n>1?"s":""} de Rover como los de siempre (${eur0(m)}) se arregla.` : ""; }

function previsionHTML(){ const f = futuro(); if(!f) return ""; return `<button class="ga-venir" onclick="GAprev()">🔮 ${f.obj===mesHoy()?"A fin de mes":`A fin de ${nomMes(f.obj)}`} ${f.fin<0?`<b class="rojo">faltarían unos ${unosE(f.fin)}</b>`:`quedarán <b>unos ${unosE(f.fin)}</b>`} ›</button>`; }
/* línea del saldo: lo pasado, seguida; lo previsto, a trazos */
let CU = [];
function curva(f){ const h = mesHoy(), t0 = S.cuentaSaldo.t>h+"-01" ? S.cuentaSaldo.t : h+"-01", pas = []; let x = f.s;
  for(let d=0; ; d--){ const g = sumarDias(d); if(g<t0) break; pas.unshift({ f:g, v:x }); x -= aCasa(entradas().filter(e=>!e.pend && e.fecha===g)) - total(todos().filter(y=>y.pago==="Casa" && y.fecha===g)); }
  CU = [...pas, ...f.dias]; const n = CU.length-1, vs = CU.map(p=>p.v), W = 320, H = 150, T = 20, B = 126, hi = Math.max(...vs,1), lo = Math.min(...vs,0), X = i => 8+i/n*(W-16), Y = v => B-(v-lo)/(hi-lo||1)*(B-T), i0 = pas.length-1, cam = l => l.map(([i,p],j)=>`${j?"L":"M"}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join("");
  const im = CU.findIndex(p=>p.f===f.min.f), cae = f.hm>suma(h,1) ? -1 : CU.findIndex(p=>p.f===suma(h,1)+"-01"), marcas = f.hm>suma(h,1) ? CU.map((p,i)=>[i,p.f]).filter(([i,g])=>X(i)-X(i0)>34 && g.slice(8)==="01") : [], anc = i => X(i)<50 ? "start" : X(i)>W-50 ? "end" : "middle", ar = im>i0+1;
  return `<svg class="ga-curva" viewBox="0 0 ${W} ${H}" role="img" aria-label="Saldo previsto: hoy ${eur0(f.s)}, lo más bajo ${eur0(unos(f.min.v))} el ${dia(f.min.f)}" onpointerdown="GAcu(event,this)" onpointermove="GAcu(event,this)">
    <line x1="8" x2="${W-8}" y1="${Y(0)}" y2="${Y(0)}" class="ga-ceje"/>${cae>0?`<line x1="${X(cae)}" x2="${X(cae)}" y1="${T-6}" y2="${B}" class="ga-ceje"/>`:""}
    <path d="${cam(CU.map((p,i)=>[i,p]).slice(0,i0+1))}" class="ga-cya"/><path d="${cam(CU.map((p,i)=>[i,p]).slice(i0))}" class="ga-cva"/>
    <circle cx="${X(i0)}" cy="${Y(f.s)}" r="5"/>${ar?`<circle cx="${X(im)}" cy="${Y(f.min.v)}" r="5" class="${f.min.v<0?"ga-cmal":""}"/>`:""}<line id="gaCuL" class="guia" y1="${T-6}" y2="${B}" x1="-9" x2="-9"/>
    <text x="${X(i0)}" y="${H-6}" text-anchor="${anc(i0)}">Hoy</text>${cae>0&&X(cae)-X(i0)>44&&W-X(cae)>30?`<text x="${X(cae)}" y="${H-6}" text-anchor="${anc(cae)}">1 ${nomMes(suma(h,1),{month:"short"}).replace(".","")}</text>`:""}${marcas.map(([i,g])=>`<line x1="${X(i)}" x2="${X(i)}" y1="${T-6}" y2="${B}" class="ga-ceje"/><text x="${X(i)}" y="${H-6}" text-anchor="${anc(i)}">${nomMes(g.slice(0,7),{month:"short"}).replace(".","")}</text>`).join("")}</svg><p id="gaCuT" class="ga-nota" role="status" style="text-align:center;margin:0 0 10px">Pasa el dedo por la línea para ver cada día</p>`; }
window.GAcu = (ev,el) => { const r = el.getBoundingClientRect(), k = (ev.clientX-r.left)/r.width*320, n = CU.length-1, i = Math.max(0,Math.min(n,Math.round((k-8)/304*n))), p = CU[i], x = 8+i/n*304; if(!p) return; const l = $("#gaCuL"); l.setAttribute("x1",x); l.setAttribute("x2",x); $("#gaCuT").innerHTML = `${dia(p.f)}: <b>${p.f>hoy()?"unos ":""}${p.v<0?"−":""}${p.f>hoy()?unosE(p.v):eur0(Math.abs(p.v))}</b>`; };
window.GAprev = () => { const f = futuro(); if(!f) return; const ev = f.ev.filter(e=>e.f.slice(0,7)<=f.obj), fila = (n,v,sub) => `<div class="ga-cta"><span>${n}${sub?`<small>${sub}</small>`:""}</span><b>${v>0?"+":"−"}${eur0(Math.abs(v))}</b></div>`, dd = f.r ? f.r.dia*f.n : 0;
  const lo = f.r&&f.r.n>1 ? f.fin+dd-f.r.hi*f.n : null, hi = lo!=null ? f.fin+dd-f.r.lo*f.n : null;
  abrir(`<div class="ga"><div class="ga-saldo"><small>🔮 Al acabar ${nomMes(f.obj)} ${f.fin<0?"faltarían":"quedarán"} unos</small><b class="${f.fin<0?"rojo":""}">${unosE(f.fin)}</b>${lo!=null&&unos(hi)-unos(lo)>=10?`<em>Entre ${lo<0?"−":""}${unosE(lo)} y ${hi<0?"−":""}${unosE(hi)}, según cómo gastáis</em>`:""}</div>
    ${curva(f)}<p class="ga-txt">${f.corta?`⚠️ El <b>${dia(f.corta.f)}</b> la cuenta se quedaría corta. En el peor momento faltarían unos <b>${unosE(f.min.v)}</b>.${arreglo(f)}`:f.min.f>hoy()?`El momento más justo será el <b>${dia(f.min.f)}</b>, con unos <b>${unosE(f.min.v)}</b>.`:"De aquí a entonces no bajáis de lo que hay hoy. 💚"}</p>
    <h2 style="margin:14px 0 4px">De dónde sale</h2><div class="ga-cta"><span>Hay ahora</span><b>${f.s<0?"−":""}${eur0(Math.abs(f.s))}</b></div>
    ${ev.sort((a,b)=>a.f.localeCompare(b.f)).map(e=>fila(esc(e.n),e.v,`${dia(e.f)} · ${e.t==="fijo"?"gasto fijo":e.t==="recibo"?"suele venir cada mes":e.t==="plan"?"lo teníais previsto":"por entrar"}`)).join("")}
    ${f.r?fila("Día a día",-dd,`${eur0(f.r.dia)} al día × ${f.n} días`):""}
    <p class="ga-nota">Es una estimación${f.r?(f.r.n?` con ${f.r.n===1?"vuestro último mes":`vuestros ${f.r.n} últimos meses`}`:" con lo que lleváis de mes, todavía con pocos datos"):" solo con lo fijo: cuando haya un mes entero apuntado contará también el día a día"}. Los cobros de Rover solo cuentan si los habéis puesto en «Por llegar».</p>
    <div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button><button class="sec" onclick="cerrar();GAtab('futuro')">🔭 Más adelante</button></div></div>`); };

/* ---- ¿Nos lo podemos permitir? ---- */
window.GApodemos = n => { if(saldo()==null){ GAsaldo(); toast("Primero, ¿cuánto hay en la cuenta? 🙂"); return; }
  abrir(`<div class="ga"><h3>🤔 ¿Nos lo podemos permitir?</h3><div class="ga-cifra"><input id="gaQm" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cuánto cuesta" value="${n?num(n,n%1?2:0):""}" oninput="GAverd()"><span>€</span></div><div id="gaV" role="status"></div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button><button id="gaVb" class="sec" hidden onclick="GAcompra()">🛒 Ya está, apúntalo</button></div></div>`); GAverd(); if(!n) $("#gaQm").focus(); };
window.GAcompra = () => { const m = lee($("#gaQm").value); cerrar(); GAnuevo("",{ monto:m, pago:"Casa" }); };
function veredicto(x){ const f = futuro(1), s = saldo(), lejos = futuro(6); if(!f) return { c:x<=s?"justo":"no", t:x<=s?`Hay dinero: quedarían <b>${eur0(s-x)}</b>.`:`En la cuenta hay <b>${eur0(s)}</b>: no llega.`, n:"Aún sé poco de vuestros meses. Con los gastos fijos y unas semanas apuntadas os diré si llegáis a todo." };
  const col = Math.max(50, unos(f.r?f.r.dia*7:50)), q = f.min.v-x, peor = f.min.f>hoy()?`El ${dia(f.min.f)}, que es lo más justo,`:"En el peor momento", t = [{ f:hoy(), v:s }, ...f.dias]; let i = t.length; while(i>0 && t[i-1].v-x>=col) i--;
  const pl = lejos && lejos.ev.find(e=>e.t==="plan" && e.f>f.dias[f.dias.length-1].f), luego = lejos && lejos.min.v-x<0 && lejos.min.v>=0 ? `Ojo más adelante: en ${nomMes(lejos.min.f.slice(0,7))} os faltarían unos ${unosE(lejos.min.v-x)}${pl?`, porque viene ${esc(pl.n)}`:""}.` : "";
  if(q>=col) return { c:luego?"justo":"si", t:`${peor} quedarían unos <b>${unosE(q)}</b>.`, n:luego }; if(f.min.v<0) return { c:"no", t:`Ya sin esto vais cortas: el ${dia(f.corta.f)} la cuenta bajaría de cero.${arreglo(f)}` };
  if(q>=0) return { c:"justo", t:`${peor} quedarían solo unos <b>${unosE(q)}</b>.`, n:luego };
  return { c:"no", t:`${peor} faltarían unos <b>${unosE(q)}</b>.${i<t.length-3&&i>0?` A partir del <b>${dia(t[i].f)}</b>, sí.`:enRover(-q)}` }; }
window.GAverd = () => { const x = lee($("#gaQm").value), c = $("#gaV"); $("#gaVb").hidden = !x; if(!x){ c.innerHTML = `<p class="ga-nota" style="text-align:center">Miro lo que hay, lo que falta por entrar, los recibos que vienen y lo que soléis gastar. Y miro seis meses adelante por si viene algo grande.</p>`; return; } const v = veredicto(x);
  c.innerHTML = `<div class="ga-ver ga-${v.c}"><b>${{ si:"💚 Sí, tranquilas", justo:"💛 Sí, pero justo", no:"🧡 Mejor esperar" }[v.c]}</b><span>${v.t}</span>${v.n?`<small>${v.n}</small>`:""}</div>`; };

/* ---- Ojo a esto: lo importante primero, tres como mucho ---- */
function avisos(){ const h = mesHoy(), hy = hoy(), D = nDia(hy), dm = diasMes(h), out = [], ms = mesesBuenos(), rp = repetidos(), pon = (id,p,e,t,a) => out.push({ id, p, e, t, a }), este = delMes(h), pc = porCat(este), dicho = new Set(), topes = S.topes||{}, pcm = ms.map(m=>porCat(delMes(m))), pcd = ms.map(m=>porCat(delMes(m,D)));
  const f = futuro(); if(f && f.corta) pon("corta-"+f.corta.f.slice(0,7),100,"⚠️",`El <b>${dia(f.corta.f)}</b> la cuenta se quedaría corta: faltarían unos <b>${unosE(f.min.v)}</b>.${arreglo(f)}`,["Ver por qué","GAprev()"]);
  const f6 = futuro(6); if(f6 && f6.corta && !(f&&f.corta)){ const q = haceFalta(f6), ms6 = entreMeses(h,f6.corta.f.slice(0,7)); pon("lejos-"+f6.corta.f.slice(0,7),80,"🔭",`En <b>${nomMes(f6.corta.f.slice(0,7))}</b>, dentro de ${ms6} meses, no llegaríais.${q?` Con <b>${eur0(q)}</b> más al mes desde ya, sí.`:arreglo(f6)}`,["Ver qué podéis hacer","GAtab('futuro')"]); }
  planes(suma(h,-2),suma(h,2)).forEach(x=>{ const d = dist(hy,x.f); if(d>21) return; pon(`plan-${x.p.id}-${x.m}`,d<=0?88:62,cat(x.p.cat)[1],d<=0?`¿Ya habéis pagado <b>${esc(x.p.desc)}</b>? Lo teníais previsto para ${dia(x.f)}, ${eur0(x.p.monto)}.`:`En ${d===1?"un día":d+" días"} toca <b>${esc(x.p.desc)}</b>: ${eur0(x.p.monto)}.`,d<=0?["Apuntar el pago",`GApagaPlan('${x.p.id}','${x.m}')`]:["Ver","GAtab('futuro')"]); });
  const claves = new Set((S.gastosPlan||[]).map(p=>clave(p.desc)));
  todos().filter(g=>g.monto>=50 && !g.fijo && !g.plan && g.fecha>suma(h,-12)+"-"+hy.slice(8) && g.fecha<=suma(h,-10)+"-31" && !claves.has(clave(g.desc))).forEach(g=>{ const k = clave(g.desc), c = catDe(g); if(!k || !(["seguros","impuestos","viajes","regalos","coche"].includes(c)) || todos().some(x=>x.id!==g.id && clave(x.desc)===k && dist(g.fecha,x.fecha)>20)) return; pon(`anual-${g.id}`,57,"📆",`El año pasado, por ${nomMes(g.fecha.slice(0,7))}, pagasteis <b>${esc(g.desc)}</b>: ${eur0(g.monto)}. ¿Lo cuento para este año?`,["Sí, contadlo",`GAanual('${g.id}')`]); });
  const gr = {}; todos().filter(g=>!g.fijo && !g.plan && RECIBO.has(catDe(g))).forEach(g=>{ const k = clave(g.desc); if(k) (gr[k] = gr[k]||[]).push(g); }); Object.entries(gr).forEach(([k,l])=>{ if(l.length<3 || claves.has(k)) return; l.sort((a,b)=>a.fecha.localeCompare(b.fecha)); const u = l.slice(-4), c = u.slice(1).map((g,i)=>dist(u[i].fecha,g.fecha)), n = c.every(x=>x>50&&x<72)?2:c.every(x=>x>80&&x<102)?3:0; if(n && dist(u[u.length-1].fecha,hy)<n*31) pon(`cada-${k}`,56,"🔁",`<b>${esc(u[u.length-1].desc)}</b> viene cada ${n} meses, unos ${eur0(mediana(u.map(g=>+g.monto)))}. ¿Lo tengo en cuenta?`,["Sí",`GAcada('${esc(k)}',${n})`]); });
  CATS.forEach(([c,e,n])=>{ if(ms.length<3 || RECIBO.has(c)) return; const [x,y,z] = pcm.map(o=>o[c]||0); if(z>=30 && y>z*1.07 && x>y*1.07 && x-z>=25) pon(`tira-${c}-${h}`,48,"📈",`<b>${n}</b> lleva tres meses subiendo: ${eur0(z)}, ${eur0(y)}, ${eur0(x)}. A este paso, ${eur0((x-z)/2*12)} más al año.`,["Ver",`GAcat('${c}')`]); });
  const rep = porRepartir(); if(rep.length>=3) pon("repartir",54,"🏷️",`Hay categorías nuevas. Puedo repartir <b>${rep.length}</b> gastos antiguos (por ejemplo, ${esc(rep[0][0].desc)} a ${esc(cat(rep[0][1])[2])}).`,["Repartirlos","GAreparte()"]);
  entradas().filter(e=>e.pend && e.fecha<hy).forEach(e=>pon("tarde-"+e.id,90,"⏳",`<b>${esc(nomTrab(e))}</b> debía llegar ${dia(e.fecha)}: ${eur(e.monto)}.`,["✓ Cobrado",`GAcobrado('${e.id}')`]));
  const rec = todos().filter(g=>g.fecha && dist(g.fecha,hy)<=31); rec.filter(g=>dist(g.fecha,hy)<=15 && !g.fijo && g.monto>=10).forEach(g=>{ const o = rec.find(x=>x.id!==g.id && Math.abs(x.monto-g.monto)<.005 && (x.fijo ? clave(x.desc)===clave(g.desc) && x.fecha.slice(0,7)===g.fecha.slice(0,7) : Math.abs(dist(x.fecha,g.fecha))<=1 && x.id<g.id && (clave(x.desc)===clave(g.desc) || (g.monto%1>.004 && catDe(x)===catDe(g)))));
    if(o) pon("doble-"+[o.id,g.id].sort().join("-"),85,"👯",`¿Está repetido? <b>${esc(g.desc)}</b> y <b>${esc(o.desc)}</b>, ${eur(g.monto)} cada uno (${o.fecha===g.fecha?dia(g.fecha):`${dia(o.fecha)} y ${dia(g.fecha)}`}).`,["Borrar uno",`GAborra('${g.id}')`]); });
  este.forEach(g=>{ const c = catDe(g); if(!g.fijo && !["facturas","piso"].includes(c)) return; const k = clave(g.desc), an = [1,2,3,4].map(n=>delMes(suma(h,-n)).filter(x=>clave(x.desc)===k)).filter(l=>l.length===1).map(l=>+l[0].monto); if(an.length<2 || este.filter(x=>clave(x.desc)===k).length>1) return; const M = mediana(an), d = g.monto-M;
    if(d>=5 && d>=M*.15){ dicho.add(c); pon("sube-"+g.id,75,"📈",`<b>${esc(g.desc)}</b> ha subido: ${eur(g.monto)}, unos ${eur0(d)} más de lo normal.`,["Ver",`GAbusca(${esc(JSON.stringify(g.desc))})`]); } });
  rp.forEach(r=>{ if(!r.esta && D>=r.dia+3) dicho.add(r.cat), pon(`falta-${r.k}-${h}`,70,"🧾",`¿Ha venido ya <b>${esc(r.desc)}</b>? Suele llegar sobre el día ${r.dia}, ${r.igual?"":"unos "}${eur0(r.monto)}.`,["Apuntarlo",`GAdeRecibo('${esc(r.k)}')`]);
    else if(r.igual) pon("fijo-"+r.k,60,"🔁",`<b>${esc(r.desc)}</b> se repite cada mes: ${eur(r.monto)} sobre el día ${r.dia}.`,["Que se apunte solo",`GAhazFijo('${esc(r.k)}')`]); });
  PERSONAS.forEach(p=>{ if((S.entradasFijas||[]).some(x=>x.tipo==="aporte" && x.quien===p)) return; const l = [0,1,2,3].map(n=>entraMes(suma(h,-n)).filter(e=>e.tipo==="aporte" && e.quien===p)); if(l.some(x=>x.length>1)) return; const a = l.map(x=>x[0]).filter(Boolean); if(a.length<3 || !l[1].length || !l[2].length) return; const d = a.map(e=>nDia(e.fecha)); if(a.some(e=>e.monto!==a[0].monto) || Math.max(...d)-Math.min(...d)>4) return;
    pon("aporte-"+p,55,"🔁",`${p} pone <b>${eur0(a[0].monto)}</b> cada mes sobre el día ${Math.round(mediana(d))}.`,["Que se apunte solo",`GAhazAporte('${p}')`]); });
  CATS.forEach(([c,e,n])=>{ const v = pc[c]||0, tp = +topes[c]||0; if(tp){ if(v<=tp && D<dm-1 && !RECIBO.has(c)){ const med = ms.length ? mediana(ms.map((m,i)=>(pcm[i][c]||0)/diasMes(m))) : D>=7 ? v/D : 0, fin = v+med*(dm-D); if(med>0 && fin>tp*1.05) pon(`ritmo-${c}-${h}`,65,e,`A este ritmo <b>${n}</b> se pasa del tope en unos ${unosE(fin-tp)}. Para no pasaros: <b>${eur0(Math.floor((tp-v)/(dm-D)))}</b> al día.`,["Ver",`GAcat('${c}')`]); } return; }
    if(ms.length<2 || dicho.has(c) || RECIBO.has(c)) return; const nor = pcd.reduce((a,o)=>a+(o[c]||0),0)/ms.length;
    if(nor>5 && v-nor>=30 && v>=nor*1.4) pon(`va-${c}-${h}`,50,e,`<b>${n}</b> va por delante: ${eur0(v)}, y a estas alturas soléis llevar ${eur0(nor)}.`,["Ver",`GAcat('${c}')`]);
    else if(D>=10 && nor-v>=20 && v<=nor*.6) pon(`bien-${c}-${h}`,30,"👏",`En <b>${n}</b> lleváis ${eur0(nor-v)} menos de lo normal.`); });
  const pe = {}; entradas().filter(e=>e.perro && !e.pend).forEach(e=>{ const k = limpio(e.perro); (pe[k] = pe[k]||{ n:e.perro, d:new Set() }).d.add(e.fecha); }); const esp = new Set(entradas().filter(e=>e.pend && e.perro).map(e=>limpio(e.perro)));
  Object.entries(pe).forEach(([k,x])=>{ const d = [...x.d].sort(); if(d.length<3 || esp.has(k)) return; const cada = mediana(d.slice(1).map((y,i)=>dist(d[i],y))), hace = dist(d[d.length-1],hy); if(hace>Math.max(21,cada*2.5) && hace<150) pon(`perro-${k}-${d[d.length-1]}`,45,"🐾",`Hace ${hace} días que no viene <b>${esc(x.n)}</b>; solía venir cada ${Math.round(cada)}. ¿Le escribís?`,["Ver",`GAperro(${esc(JSON.stringify(x.n))})`]); });
  const a = suma(h,-1), la = delMes(a); if(D<=7 && la.length>=3){ const t = total(la), b = delMes(suma(h,-2)), d = b.length ? t-total(b) : 0, ga = total(entraMes(a).filter(e=>e.tipo==="trabajo")), nom = nomMes(a); pon("cierre-"+a,58,"📅",`${nom[0].toUpperCase()+nom.slice(1)} cerrado: la casa costó <b>${eur0(t)}</b>${Math.abs(d)>=5?`, ${eur0(Math.abs(d))} ${d>0?"más":"menos"} que en ${nomMes(suma(h,-2))}`:""}${ga?`, y trabajando ganasteis <b>${eur0(ga)}</b>`:""}.`,["Verlo",`GAtab('gastos');GAir('${a}')`]); }
  if(ms.length>=2 && !Object.keys(topes).length){ const [c,v] = ["super","fuera","ocio"].map(c=>[c,ms.reduce((a,m)=>a+(porCat(delMes(m))[c]||0),0)/ms.length]).sort((x,y)=>y[1]-x[1])[0], r = Math.ceil(v/10)*10; if(v>=40) pon("tope-"+c,20,"🎯",`En <b>${cat(c)[2]}</b> soléis gastar ${eur0(v)} al mes. ¿Os aviso si pasáis de ${eur0(r)}?`,["Sí, avisadme",`GAponTope('${c}',${r})`]); }
  const visto = new Set((S.dineroVisto||[]).map(x=>x.id)); return out.filter(x=>!visto.has(x.id)).sort((x,y)=>y.p-x.p); }
let verAvisos = false, verCats = false;
window.GAverCats = () => { verCats = true; pintar(); };
const avisosHTML = () => { const l = avisos(); if(!l.length) return ""; return `<div class="card"><h2>🧠 Ojo a esto</h2>${l.slice(0,verAvisos?99:3).map(x=>`<div class="ga-ojo"><span>${x.e}</span><div class="grow"><p>${x.t.replace(/ €/g,"\u00a0€")}</p>${x.a?`<button class="sec small" onclick="${x.a[1]}">${x.a[0]}</button>`:""}</div><button class="ghost ga-x" data-k="${esc(x.id)}" onclick="GAvisto(this.dataset.k)" aria-label="Descartar">✕</button></div>`).join("")}${l.length>3&&!verAvisos?`<button class="sec small" style="width:100%;margin-top:8px" onclick="GAmasAvisos()">Ver ${l.length-3} más</button>`:""}</div>`; };
window.GAmasAvisos = () => { verAvisos = true; pintar(); };
window.GAvisto = k => { S.dineroVisto = [{ id:k, f:hoy() }, ...(S.dineroVisto||[]).filter(x=>x.id!==k)].slice(0,80); guardar(); };
window.GAdeRecibo = k => { const r = repetidos().find(x=>x.k===k); if(r) GAnuevo("",{ monto:r.igual?r.monto:0, desc:r.desc, cat:r.cat, pago:r.pago }); };
window.GAhazFijo = k => { const r = repetidos().find(x=>x.k===k); if(!r) return; conDeshacer(`<i>🔁 ${esc(r.desc)} se apuntará solo</i><i class="ya">${eur(r.monto)}, el día ${r.dia}</i>`, ()=>{ (S.gastosFijos = S.gastosFijos||[]).push({ id:uid(), desc:r.desc, monto:r.monto, cat:r.cat, dia:r.dia, pago:r.pago, desde:r.esta?suma(mesHoy(),1):mesHoy(), no:[] }); ponerFijos(); guardar(); }); };
window.GAhazAporte = p => { const l = entradas().filter(e=>e.tipo==="aporte" && e.quien===p && !e.pend).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,3); if(!l.length) return; const d = Math.round(mediana(l.map(e=>nDia(e.fecha)))), ya = l[0].fecha.slice(0,7)===mesHoy(); conDeshacer(`<i>🔁 Lo de ${p} se apuntará solo</i><i class="ya">${eur(l[0].monto)}, el día ${d}</i>`, ()=>{ (S.entradasFijas = S.entradasFijas||[]).push({ id:uid(), tipo:"aporte", monto:l[0].monto, casa:l[0].monto, quien:p, desc:l[0].desc||"", dia:d, desde:ya?suma(mesHoy(),1):mesHoy(), no:[] }); ponerFijos(); guardar(); }); };
window.GAponTope = (c,v) => { S.topes = { ...(S.topes||{}), [c]:v }; guardar(); toast(`${cat(c)[1]} Tope de ${eur(v)} al mes`); };

/* gastos apuntados cuando había nueve categorías que ahora tienen una más precisa dentro del mismo grupo */
const porRepartir = () => [...todos(), ...(S.gastosFijos||[])].map(g=>[g,GRUPOS.some(x=>x[0]===g.cat)?adivina(g.desc):""]).filter(([g,c])=>c && c!==g.cat && grupoDe(c)===g.cat);
window.GAreparte = () => { const l = porRepartir(); conDeshacer(`<i>🏷️ ${l.length} gastos en su sitio</i>`, ()=>{ l.forEach(([g,c])=>{ g.cat = c; }); guardar(); }); };
window.GAanual = id => { const g = todos().find(x=>x.id===id); if(!g) return; conDeshacer(`<i>📆 ${esc(g.desc)}, apuntado para este año</i>`, ()=>{ (S.gastosPlan = S.gastosPlan||[]).push({ id:uid(), desc:g.desc, monto:g.monto, cat:catDe(g), pago:g.pago, fecha:fechaFijo({ dia:nDia(g.fecha) },suma(g.fecha.slice(0,7),12)), cada:12, no:[] }); guardar(); }); };
window.GAcada = (k,n) => { const l = todos().filter(g=>clave(g.desc)===k).sort((a,b)=>b.fecha.localeCompare(a.fecha)), g = l[0]; if(!g) return; conDeshacer(`<i>🔁 ${esc(g.desc)}, cada ${n} meses</i>`, ()=>{ (S.gastosPlan = S.gastosPlan||[]).push({ id:uid(), desc:g.desc, monto:redondo(mediana(l.slice(0,4).map(x=>+x.monto))), cat:catDe(g), pago:g.pago, fecha:fechaFijo({ dia:nDia(g.fecha) },suma(g.fecha.slice(0,7),n)), cada:n, no:[] }); guardar(); }); };
window.GApagaPlan = (id,m) => { const p = (S.gastosPlan||[]).find(x=>x.id===id); if(p) GAnuevo("",{ monto:p.monto, desc:p.desc, cat:p.cat, pago:p.pago, plan:id, planm:m }); };

/* =================== Futuro: los próximos seis meses =================== */
const CADA = [[0,"Una vez"],[12,"Cada año"],[6,"Cada 6 meses"],[3,"Cada 3 meses"],[2,"Cada 2 meses"]];
function vistaFuturo(){ const f = futuro(6), h = mesHoy(), pl = planes(suma(h,-1),suma(h,12)), lista = `<div class="card"><div class="row" style="margin:0 0 4px"><h2 class="grow" style="margin:0">📌 Gastos que vienen</h2><button class="sec small" onclick="GAplan()">＋ Añadir</button></div>
    ${pl.length?pl.slice(0,12).map(x=>{ const d = dist(hoy(),x.f); return `<button class="ga-fila" onclick="GAplan('${x.p.id}')"><span class="ga-ico" style="--c:${color(x.p.cat)}">${cat(x.p.cat)[1]}</span><span class="ga-nom"><b>${esc(x.p.desc)}</b><small>${dia(x.f)}${d<0?" · sin apuntar":d<45?` · en ${d} día${d===1?"":"s"}`:` · en ${Math.round(d/30.4)} meses`}${x.p.cada?" · 🔁":""}</small></span><span class="ga-num"><b>${eur0(x.p.monto)}</b></span></button>`; }).join(""):`<p class="ga-txt" style="margin:6px 0 10px">Los que se olvidan hasta que llegan: seguro, vacaciones, regalos, dentista… Ponedlos aquí y os digo cuánto ir guardando.</p>`}
    <div class="ga-chips suelto" style="margin-top:10px">${[["✈️","Vacaciones","viajes",12],["🎁","Navidad y Reyes","regalos",12],["🎂","Cumpleaños","regalos",12],["🛡️","Seguro de casa","seguros",12],["🦷","Dentista","salud",0],["🐾","Veterinario","mascotas",12]].filter(x=>!(S.gastosPlan||[]).some(p=>clave(p.desc)===clave(x[1]))).map(x=>`<button onclick="GAplan('',{desc:'${x[1]}',cat:'${x[2]}',cada:${x[3]}})">${x[0]} ${x[1]}</button>`).join("")}</div>${apartar(pl)}</div>`;
  if(!f || !hayIngresos()) return `<div class="card ga-main" style="text-align:center"><div style="font-size:2.8rem">🔭</div><h3 style="margin:6px 0">Los próximos seis meses</h3><p class="ga-txt">${saldo()==null?"Necesito saber cuánto hay ahora en la cuenta.":"Necesito saber cuánto ponéis cada una al mes."} Con eso os digo cómo estaréis en ${nomMes(suma(h,6))} y qué mes irá más justo.</p><div class="ga-acc">${saldo()==null?`<button onclick="GAsaldo()">🏦 Poner lo que hay</button>`:`<button onclick="GAcuenta()">💰 Decir cuánto ponéis</button>`}</div></div>${lista}`;
  const ms = [0,1,2,3,4,5,6].map(i=>{ const m = suma(h,i), d = f.dias.filter(x=>x.f.slice(0,7)===m), ev = f.ev.filter(e=>e.f.slice(0,7)===m), dd = f.r?f.r.dia*d.length:0; return { m, en:ev.filter(e=>e.v>0).reduce((a,e)=>a+e.v,0), sa:dd-ev.filter(e=>e.v<0).reduce((a,e)=>a+e.v,0), q:d.length?d[d.length-1].v:null, bajo:d.reduce((a,x)=>Math.min(a,x.v),1e9), pl:ev.filter(e=>e.t==="plan") }; }).filter(x=>x.q!=null);
  const falta = f.corta ? haceFalta(f) : 0, rv = mesesRover(), cobro = mediana(entradas().filter(e=>e.trab==="rover" && !e.pend && e.casa>0).slice(0,8).map(e=>+e.casa)), ult = f.final, meses = entreMeses(h,f.hm), ah = (ult-f.fin)/meses;
  return `<div class="card ga-main"><div class="ga-saldo"><small>🔭 En ${nomMes(f.hm)} ${ult<0?"faltarían":"tendréis"} unos</small><b class="${ult<0?"rojo":""}">${unosE(ult)}</b><em>${Math.abs(ah)<5?"Os quedáis más o menos como estáis":ah>0?`Guardando unos ${unosE(ah)} al mes`:`Gastando unos ${unosE(ah)} más de lo que entra cada mes`}</em></div>
    ${curva(f)}
    ${f.corta?`<div class="ga-ver ga-no" style="text-align:left"><b>⚠️ ${nomMes(f.corta.f.slice(0,7)).replace(/^./,z=>z.toUpperCase())} no llega</b><span>El ${dia(f.corta.f)} la cuenta bajaría de cero.${deDias(f)?arreglo(f):falta?" Para arreglarlo, <b>una</b> de estas desde el mes que viene:":" Este mes va muy justo: adelantad lo que ponéis o retrasad un pago."}</span>${falta?`<ul class="ga-pasos"><li>Poner <b>${eur0(Math.ceil(falta/2/5)*5)}</b> más al mes cada una.</li>${cobro&&falta/cobro<=12?`<li>Meter unos <b>${eur0(falta)}</b> de Rover al mes, ${Math.ceil(falta/cobro)===1?"un cobro":Math.ceil(falta/cobro)+" cobros"} como los de siempre.</li>`:""}${f.r&&falta/30.4<f.r.dia*.6?`<li>Gastar <b>${eur0(Math.ceil(falta/30.4))}</b> menos al día: de ${eur0(f.r.dia)} a ${eur0(f.r.dia-falta/30.4)}.</li>`:""}</ul>${(x=>x&&x.corta?`<span>Y meted lo vuestro al empezar el mes, antes de que salgan los recibos: esos días vais muy justas.</span>`:"")(futuro(6,{ mas:falta }))}`:""}</div>`
      :`<p class="ga-txt">${f.min.f>hoy()?`Llegáis a todo. Lo más justo será el <b>${dia(f.min.f)}</b>, con unos <b>${unosE(f.min.v)}</b>.`:"Llegáis a todo, y nunca bajáis de lo que hay hoy. 💚"}</p>`}
    <button style="width:100%;margin-top:10px" onclick="GAysi()">🎛️ ¿Y si cambiamos algo?</button>
    ${rv>=5?`<p class="ga-nota">No cuento Rover, para ir sobre seguro. Con los ${eur0(rv)} al mes de siempre tendríais unos ${unosE(ult+rv*meses)}.</p>`:""}</div>
  <div class="card"><h2>Mes a mes</h2>${ms.map(x=>`<div class="ga-mm"><b>${nomMes(x.m,{month:"short"}).replace(".","")}</b><span>${x.m===h?"<small>Lo que falta</small>":""}<small>Entra ${eur0(x.en).replace(" ","\u00a0")} · sale ${eur0(x.sa).replace(" ","\u00a0")}</small>${x.pl.length?`<small class="ga-prev">${x.pl.map(e=>`📌 ${esc(e.n)} ${eur0(-e.v)}`).join(", ")}</small>`:""}</span><strong class="${x.bajo<0?"rojo":""}">${x.bajo<0?"⚠️ ":""}${x.q<0?"−":""}${unosE(x.q)}</strong></div>`).join("")}<p class="ga-nota">A la derecha, lo que quedaría al acabar cada mes. Son estimaciones${f.r&&f.r.n?` con vuestros últimos ${f.r.n>1?f.r.n+" meses":"gastos"}`:""}: cuanto más lejos, menos seguras.</p></div>
  ${lista}${colchonHTML()}`; }
/* cuánto guardar al mes para que cada cosa esté pagada cuando llegue */
function apartar(pl){ const h = mesHoy(), l = pl.filter(x=>x.p.pago==="Casa" && x.m>h); if(!l.length) return ""; let s = 0, q = 0; l.forEach(x=>{ s += x.p.monto; q = Math.max(q, s/entreMeses(h,x.m)); }); return `<p class="ga-txt" style="margin:12px 0 0">Para tenerlo todo a tiempo, id guardando <b>${eur0(Math.ceil(q/5)*5)}</b> al mes. Desde el mes que viene y en un año suman ${eur0(s)}.</p>`; }
function colchonHTML(){ const s = saldo(), ms = mesesBuenos(); if(s==null || !ms.length) return ""; const mes1 = ms.reduce((a,m)=>a+total(delMes(m).filter(g=>g.pago==="Casa")),0)/ms.length; if(mes1<50) return ""; const d = Math.max(0,Math.floor(s/mes1*30)), p = Math.min(100,Math.max(0,s/mes1*100));
  return `<div class="card"><h2>🛟 Vuestro colchón</h2><p class="ga-txt" style="margin:0 0 8px">Si dejara de entrar dinero, la casa aguantaría unos <b>${d>90?Math.round(d/30)+" meses":d+" días"}</b>.</p><div class="ga-barra"><i style="width:${p}%;background:var(--ga-entra)"></i></div><div class="ga-pie"><span>${eur0(Math.max(0,s))}</span><span>Un mes de casa: ${eur0(mes1)}</span></div></div>`; }

/* ---- ¿Y si…? ---- */
let Y = { mas:0, rover:0, menos:0 };
window.GAysi = () => { Y = { mas:0, rover:0, menos:0 }; const rg = (k,t,mx,st) => `<label for="gaY${k}">${t}</label><div class="ga-rg"><input id="gaY${k}" type="range" min="0" max="${mx}" step="${st}" value="0" oninput="GAy('${k}',+this.value)"><b id="gaYt${k}"></b></div>`;
  abrir(`<div class="ga"><h3>🎛️ ¿Y si…?</h3><div id="gaYr"></div>${rg("mas","Ponéis más al mes, cada una",200,10)}${rg("rover","Metéis de Rover al mes",400,20)}${rg("menos","Gastáis menos en el día a día",40,5)}<p class="ga-nota">Empieza a contar el mes que viene; lo del día a día, desde hoy.</p><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button><button id="gaYb" class="sec" hidden onclick="GAysiOk()">Poner esto cada mes</button></div></div>`); pintaY(); };
window.GAy = (k,v) => { Y[k] = v; pintaY(); };
function pintaY(){ const a = futuro(6), b = futuro(6,{ mas:Y.mas*2, rover:Y.rover, menos:Y.menos }); if(!b) return; $("#gaYtmas").textContent = "+"+eur0(Y.mas); $("#gaYtrover").textContent = "+"+eur0(Y.rover); $("#gaYtmenos").textContent = "−"+Y.menos+" %"; $("#gaYb").hidden = !Y.mas; const d = b.final-a.final;
  $("#gaYr").innerHTML = `<div class="ga-saldo"><small>En ${nomMes(b.hm)} ${b.final<0?"faltarían":"tendríais"} unos</small><b class="${b.final<0?"rojo":""}">${unosE(b.final)}</b><em>${d>=5?`${unosE(d)} más que ahora`:"Moved algo y mirad qué pasa"}</em></div>${curva(b)}<p class="ga-frase">${b.corta?deDias(b)?`💛 Llegáis si ponéis lo vuestro antes del ${dia(b.corta.f)}`:`⚠️ El ${dia(b.corta.f)} aún no llegáis`:"💚 Llegáis a todo"}</p>`; }
window.GAysiOk = () => { const m = Y.mas; cerrar(); const q = Object.fromEntries(PERSONAS.map(p=>[p, sueleponer(p)+m])); conDeshacer(`<i>💰 Acordado: ${PERSONAS.map(p=>`${p} ${eur0(q[p])}`).join(", ")} al mes</i>`, ()=>{ S.cuentaCasa = q; guardar(); }); };

/* ---- Añadir un gasto que viene ---- */
window.GAplan = (id,pre) => { const p = id && (S.gastosPlan||[]).find(x=>x.id===id); if(id && !p) return; const d = p||pre||{}; F = { plan:p?p.id:"", cat:d.cat||"", pago:d.pago||"Casa", mano:!!d.cat, cada:d.cada||0 }; const prox = p && (vecesPlan(p,suma(mesHoy(),-1),suma(mesHoy(),13))[0]||{}).m;
  abrir(`<div class="ga"><h3>${p?"Editar lo que viene":"¿Qué gasto viene?"}</h3><div class="ga-cifra"><input id="gaM" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Cantidad en euros" value="${d.monto?num(d.monto,d.monto%1?2:0):""}"><span>€</span></div><p class="ga-nota" style="text-align:center">Más o menos. Se ajusta al pagarlo.</p>
    <label for="gaD">¿Qué es?</label><input id="gaD" maxlength="60" autocomplete="off" value="${esc(d.desc||"")}" placeholder="Vacaciones, seguro, regalo…" oninput="GAfd(this.value)">
    <label for="gaF">¿Cuándo toca?</label><input id="gaF" type="date" value="${esc(d.fecha||"")}">
    <label>¿Se repite?</label><div class="ga-chips">${CADA.map(([k,t])=>`<button type="button" class="${k===F.cada?"on":""}" onclick="GAcd(${k},this)">${t}</button>`).join("")}</div>
    <label>Categoría</label>${catsHTML(F.cat)}<label>¿De dónde sale?</label>${pagosHTML(F.pago,"GAfp")}
    <div class="row">${p?`<button class="sec" onclick="GAplanBorra('${p.id}')" aria-label="Quitar">🗑️</button>${prox?`<button class="sec small" onclick="cerrar();GApagaPlan('${p.id}','${prox}')">✓ Pagado</button>`:""}`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="GAplanOk()">Guardar</button></div></div>`); };
window.GAcd = (k,b) => { F.cada = k; marca(b); };
window.GAplanOk = () => { const monto = lee($("#gaM").value), desc = $("#gaD").value.trim(), fecha = $("#gaF").value; if(!monto||!desc){ toast("Pon qué es y cuánto, más o menos 🙂"); return; } if(!fecha || (!F.plan && fecha<hoy())){ toast("¿Cuándo toca? Elige un día que aún no haya pasado 🙂"); return; }
  const d = { desc, monto, cat:F.cat||"otros", pago:F.pago, fecha, cada:F.cada }; S.gastosPlan = S.gastosPlan||[]; const p = S.gastosPlan.find(x=>x.id===F.plan); if(p) Object.assign(p,d); else S.gastosPlan.push({ id:uid(), ...d, no:[] }); cerrar(); guardar(); toast(`📌 ${esc(desc)}: ${eur(monto)}`); };
window.GAplanBorra = id => { cerrar(); conDeshacer("<i>🗑️ Quitado de lo que viene</i>", ()=>{ S.gastosPlan = S.gastosPlan.filter(x=>x.id!==id); guardar(); }); };

/* ---- Cómo acabará el mes en gastos ---- */
function finGastos(m,t){ if(m!==mesHoy()) return ""; const r = ritmo(false); if(!r || !r.n) return ""; const q = diasMes(m)-nDia(hoy()); if(q<2) return ""; const x = t+total(porVenir())+repetidos().filter(z=>!z.esta).reduce((a,z)=>a+z.monto,0)+r.dia*q, ms = mesesBuenos(), nor = ms.reduce((a,z)=>a+total(delMes(z)),0)/ms.length;
  return `<p class="ga-frase">🔮 Acabará en unos <b>${unosE(x)}</b><br><small class="muted">Lo normal son ${eur0(nor)}</small></p>`; }

/* ---- Rover: lo que más os da y "como la última vez" ---- */
function rindeHTML(co){ const l = SERV.map(s=>{ const x = co.filter(e=>e.serv===s[0]); return { s, n:x.length, m:x.length?total(x)/x.length:0 }; }).filter(x=>x.n).sort((a,b)=>b.m-a.m); if(l.length<2 || l.reduce((a,x)=>a+x.n,0)<4) return "";
  return `<div class="card"><h2>Qué os da más</h2><div class="ga-flujo ancho">${l.map(x=>`<div><span>${x.s[1]} ${x.s[2]}</span><i><u style="width:${x.m/l[0].m*100}%;background:var(--ga-entra)"></u></i><b>${eur0(x.m)}</b></div>`).join("")}</div><p class="ga-nota">De media por cada cobro, sin contar las horas que lleva. ${l.map(x=>`${x.s[2]}: ${x.n}`).join(" · ")}.</p></div>`; }
let UL = null;
function pistaRover(){ const c = $("#gaUl"); if(!c) return; const k = limpio(($("#gaPr")||{}).value).trim(), l = k ? entradas().filter(e=>e.trab==="rover" && e.id!==E.id && limpio(e.perro)===k).sort((a,b)=>b.fecha.localeCompare(a.fecha)) : []; UL = l.find(e=>!E.serv || e.serv===E.serv) || null; const s = UL && servDe(UL);
  c.innerHTML = UL && !E.id ? `<button type="button" class="ga-venir" onclick="GAigual()">↩️ Como la última vez: <b>${s?s[2]+", ":""}${eur(UL.monto)}</b></button>` : ""; }
window.GAigual = () => { if(!UL) return; E.serv = UL.serv||""; E.quien = UL.quien; E.rep = UL.casa>=UL.monto-.004?"todo":UL.casa>0?"parte":"nada"; if($("#gaP")) $("#gaP").value = ""; E.parte = E.rep==="parte"?UL.casa:0; $("#gaM").value = num(UL.monto,UL.monto%1?2:0); const p = E.parte; entraDet(); if(p){ E.parte = p; $("#gaP").value = num(p,p%1?2:0); GAreparto(); } };
function pistaGasto(){ const c = $("#gaUg"); if(!c) return; const k = clave($("#gaD").value), g = k.length>2 ? todos().filter(x=>clave(x.desc)===k).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0] : null; c.textContent = g ? `La última vez, ${eur(g.monto)} (${dia(g.fecha)})` : ""; }

/* ---- Preguntar: "cuánto hemos gastado en pizza este año" ---- */
const RUIDO = new Set("cuanto cuanta cuantos cuantas hemos he ha han habeis gastado gastamos gastar gasto gastos pagado pagamos ganado ganamos cobrado cobramos entrado puesto puso ponemos dinero euros euro total en de del el la los las un una con nos que por para y a al se va llevamos lleva hay mes meses ano año todo todos ultimos".split(" "));
function pregunta(q){ let t = " "+limpio(q).replace(/[¿?¡!.,]/g," ").replace(/\s+/g," ")+" ", de = "", a = "9", nom = ""; const h = mesHoy(), hoyM = [h+"-01","9"];
  const P = [[/ (este|el) mes pasado | mes pasado /,()=>[suma(h,-1)+"-01",suma(h,-1)+"-31",`En ${nomMes(suma(h,-1))}`]],[/ este mes /,()=>[...hoyM,"Este mes"]],[/ a[nñ]o pasado /,()=>{ const y = +h.slice(0,4)-1; return [y+"-01-01",y+"-12-31","En "+y]; }],[/ este a[nñ]o /,()=>[h.slice(0,4)+"-01-01","9","Este año"]],[/ esta semana /,()=>[sumarDias(-((new Date(hoy()+"T12:00").getDay()+6)%7)),"9","Esta semana"]],[/ ultimos (\d+) meses /,m=>[suma(h,1-Math.min(60,Math.max(1,+m[1])))+"-01","9",`Últimos ${m[1]} meses`]]];
  for(const [re,f] of P){ const m = t.match(re); if(m){ [de,a,nom] = f(m); t = t.replace(re," "); break; } }
  const solo = / (ganado|ganamos|cobrado|cobramos|entrado|puesto|puso|ponemos) /.test(t) ? "e" : / (gastado|gastamos|gastar|gastos?|pagado|pagamos) /.test(t) ? "g" : "";
  return { ws:t.split(" ").filter(w=>w && !RUIDO.has(w)), de, a, nom, solo }; }

/* ---------- Integración ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  try{ TITULOS.gastos = ["Nuestro","dinero"]; }catch(e){}
  const bm = V.mas; V.mas = () => { const t = total(delMes(mesHoy())), s = saldo(), d = entradas().filter(e=>e.pend && e.fecha<hoy()).length; return bm().replace(/<button class="tile" onclick="ir\('gastos'\)">[\s\S]*?<\/button>/,"").replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('gastos')"><span>💶</span><b>Dinero y gastos</b><small>${d?`⏳ ${d} cobro${d>1?"s":""} con retraso`:s!=null?`${s<0?"−":""}${eur0(Math.abs(s))} en la cuenta`:t?`${eur0(t)} en ${nomMes(mesHoy())}`:"Lo que entra y lo que sale"}</small></button>`); };
  const i0 = window.ir; window.ir = function(v){ if(v==="gastos"){ verAvisos = verCats = false; mes = null; elegida = null; verTodo = false; dibujado = ""; } const r = i0.apply(this, arguments); if(v==="gastos"){ const t = $("#gaTira"); if(t) t.scrollLeft = 9999; } return r; };
  try{ if(vista==="gastos" || vista==="mas") pintar(); }catch(e){}
  setTimeout(fijosAlDia, 9000); /* con tiempo para que llegue antes lo de la nube */
  document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) setTimeout(fijosAlDia, 5000); });
});

const st = document.createElement("style"); st.textContent = `
.ga{--ga0:#257de0;--ga1:#f47230;--ga2:#00b894;--ga3:#f2a600;--ga4:#ee7fac;--ga5:#008a17;--ga6:#6a4ce2;--ga7:#ec4647;--ga8:#8b8494;--ga-gris:#d5cddd;--ga-pista:#eee8f3;--ga-mas:#c2352f;--ga-menos:#0a7a45;--ga-entra:#00b894;--ga-sale:#f47230;--ga-Vale:var(--lila);--ga-Achi:#f0508c;--ga-Juntas:linear-gradient(90deg,#f0508c,#7c5cff)}
html.oscuro .ga{--ga0:#338ced;--ga1:#e76624;--ga2:#00a888;--ga3:#d28e05;--ga4:#e24d8b;--ga5:#0aac23;--ga6:#9887ef;--ga7:#eb6263;--ga8:#91899c;--ga-gris:#4a3f58;--ga-pista:#2f2639;--ga-mas:#ff8f88;--ga-menos:#5fd39a;--ga-entra:#00a888;--ga-sale:#e76624;--ga-Vale:#9887ef;--ga-Achi:#e24d8b}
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
.ga [hidden]{display:none!important}
.ga-tabs{display:flex;gap:4px;padding:4px;margin-bottom:12px;border-radius:18px;background:var(--vacio,#f5f1f8)}.ga-tabs button{flex:1;min-height:46px;padding:8px 4px;background:transparent;color:var(--ink);box-shadow:none;border-radius:14px;font-size:.9rem}.ga-tabs button span{display:block;font-size:1.15rem;line-height:1.2}.ga .ga-tabs button.on{background:var(--card);box-shadow:0 2px 8px #1e15281f}
.ga-saldo{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;padding:4px 0 8px;background:transparent;color:var(--ink);box-shadow:none;text-align:center}.ga-saldo small{color:var(--muted);font-weight:600;font-size:.84rem}.ga-saldo>b{font-family:Fredoka,system-ui;font-weight:600;font-size:2.5rem;line-height:1.1}.ga-saldo em{font-style:normal;font-weight:500;color:var(--muted);font-size:.8rem}.ga-saldo button{margin-top:6px}.ga .rojo{color:var(--ga-mas)!important}
html.oscuro .ga button.ga-saldo,html.oscuro .ga button.ga-fila,html.oscuro .ga button.ga-nav,html.oscuro .ga button.ga-toca{background:transparent}
.ga-flujo{display:grid;gap:8px;margin:6px 0 0}.ga-flujo div{display:flex;align-items:center;gap:10px}.ga-flujo span{width:44px;font-size:.86rem;color:var(--ink2);font-weight:600}.ga-flujo i{flex:1;height:16px;border-radius:5px;background:var(--ga-pista);overflow:hidden}.ga-flujo u{display:block;height:100%;border-radius:0 5px 5px 0}.ga-flujo b{min-width:64px;text-align:right;font-variant-numeric:tabular-nums}
.ga-pone{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}.ga-pone:last-of-type{border-bottom:0}.ga-pone b,.ga-pone small{display:block}.ga-pone small{color:var(--muted);font-weight:500;font-size:.8rem}.ga-pone .ga-barra{height:8px;margin-top:6px}.ga-pone>button{flex:none}.ga .ga-toca{flex:1;min-width:0;padding:0;background:transparent;color:var(--ink);box-shadow:none;text-align:left;font-weight:500}.ga-listo{flex:none;color:var(--ga-menos);font-weight:700;font-size:.84rem}
.ga-num b.entra{color:var(--ga-menos)}
.ga-ley{display:flex;gap:14px;font-size:.78rem;color:var(--ink2);margin-bottom:8px}.ga-ley i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
.ga-pares{display:flex;gap:2px}.ga-pares button{flex:1;min-width:0;max-width:84px;padding:8px 0;background:transparent;color:var(--ink);box-shadow:none;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:3px}.ga .ga-pares button.on{background:var(--vacio,#f5f1f8)}.ga-pares span{display:flex;align-items:flex-end;gap:2px;height:84px}.ga-pares i{width:13px;border-radius:4px 4px 0 0}.ga-pares.uno i{width:24px}.ga-pares b{font-size:.8rem}.ga-pares b::first-letter{text-transform:uppercase}.ga-pares small{font-size:.7rem;font-weight:600;color:var(--muted);white-space:nowrap}
html.oscuro .ga .ga-pares button:not(.on),html.oscuro .ga .ga-tira button:not(.on),html.oscuro .ga .ga-tabs button:not(.on){background:transparent}
.ga-chips.dos,.ga-chips.cuatro{grid-template-columns:repeat(2,1fr)}.ga-chips.cuatro{grid-template-columns:repeat(4,1fr)}.ga-chips.cuatro button{font-size:.7rem;padding:7px 2px}.ga-ini{font-family:Fredoka,system-ui;font-weight:600}.ga .ga-con{display:flex;align-items:center;gap:12px}
html.oscuro .ga button.ga-con{background:transparent}
html.oscuro .ga .ga-tabs button.on{background:#43365a}
dialog .ga>.row:last-child{position:sticky;bottom:-22px;margin:14px -22px -22px;padding:10px 22px 18px;background:var(--card);z-index:2}
.ga-tope{display:block;height:5px;border-radius:5px;background:var(--ga-pista);overflow:hidden;margin-top:4px;max-width:120px}.ga-tope i{display:block;height:100%;border-radius:5px}.ga-tope.mal i{background:var(--ga-mas)}
.ga-chips.suelto{display:flex;flex-wrap:wrap}.ga-chips.suelto button{padding:9px 12px;font-size:.84rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ga-cifra small{color:var(--muted);font-weight:600}
.ga-tk{border:1px solid var(--line);border-radius:16px;padding:10px 12px;margin-top:8px}.ga-tk label.ga-rep{margin:0}.ga-tk .ga-chips{margin-top:6px}
.ga-gr{display:block;margin:10px 0 5px;font-weight:600;color:var(--ink2)}.ga-sub{justify-content:center;margin-top:8px}.ga-sub b{margin-left:4px}
.ga-mm{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--line)}.ga-mm>b{width:36px}.ga-mm>b::first-letter{text-transform:uppercase}.ga-mm span{flex:1;min-width:0}.ga-mm small{display:block;color:var(--muted);font-size:.78rem}.ga-mm .ga-prev{color:var(--ink2)}.ga-mm strong{white-space:nowrap;font-variant-numeric:tabular-nums}
.ga-pasos{margin:8px 0 0;padding-left:20px;font-size:.92rem;line-height:1.5}.ga-rg{display:flex;align-items:center;gap:12px}.ga-rg input{flex:1;min-width:0;height:36px;padding:0;accent-color:#f0508c;background:transparent;border:0}.ga-rg b{min-width:66px;text-align:right}
.ga-dos{display:flex;gap:8px;margin-top:8px}.ga-dos button{flex:1;padding:11px 6px;font-size:.84rem}
.ga-ojo{display:flex;gap:10px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--line)}.ga-ojo:last-of-type{border-bottom:0}.ga-ojo>span{font-size:1.35rem;line-height:1.3}.ga-ojo p{margin:0;font-size:.9rem;line-height:1.42}.ga-ojo .grow button{margin-top:8px}.ga .ga-x{flex:none;width:40px;height:40px;margin:-8px -10px 0 0;padding:0;color:var(--muted);background:transparent;box-shadow:none}
.ga-cta{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:.9rem}.ga-cta small{display:block;color:var(--muted);font-size:.75rem}.ga-cta b{white-space:nowrap;font-variant-numeric:tabular-nums}
.ga-curva{display:block;width:100%;touch-action:pan-y}.ga-curva path{fill:none;stroke:var(--ga-Vale);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}.ga-curva .ga-cva{stroke-dasharray:1.5 5}.ga-curva circle{fill:var(--ga-Vale);stroke:var(--card);stroke-width:2}.ga-curva circle.ga-cmal{fill:var(--ga-mas)}.ga-curva .ga-ceje{stroke:var(--line);stroke-width:1}.ga-curva .ga-cguia{stroke:var(--muted);stroke-width:1}.ga-curva text{fill:var(--muted);font-size:11px;font-weight:600}
.ga-ver{border:2px solid var(--line);border-radius:18px;padding:14px;margin-top:8px;text-align:center}.ga-ver.ga-si{border-color:var(--ga-entra)}.ga-ver.ga-justo{border-color:var(--ga3)}.ga-ver.ga-no{border-color:var(--ga-sale)}.ga-ver>b{display:block;font-family:Fredoka,system-ui;font-weight:600;font-size:1.35rem;margin-bottom:4px}.ga-ver span{font-size:.92rem}.ga-ver small{display:block;color:var(--muted);margin-top:6px}
.ga-flujo.ancho span{width:104px}
.ga-barras{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin-top:8px}.ga-barras div{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;max-width:58px}.ga-barras i{width:24px;border-radius:4px 4px 0 0}.ga-barras small{font-size:.7rem;font-weight:600;white-space:nowrap}.ga-barras b{font-size:.75rem;color:var(--muted)}
`; document.head.appendChild(st);
})();
