/* =========================================================
   Nevera de Vachi: la puerta, el interior y la lista
   - La puerta (la eligió Achi, 30 dic): coral, con la foto de las dos, la cita, el
     próximo plan, el pósit "Ahora", el jefe, la compra y las letras. Todo son datos
     suyos. Un toque abre la puerta o lleva a esa sección; manteniendo pulsado, los
     imanes se mueven (S.imanes, igual en los dos móviles).
   - Por dentro: un estante por tipo de comida, con el nombre de cada cosa.
   - La lista: buscador, "Usar pronto", sitios, tipos de comida y orden.
   Abrir una puerta y elegir el sitio en la lista es lo mismo (subVista.nevera).
   La hoja de la puerta lleva data-fijo: oscuro.js no la convierte y su noche
   está dibujada aparte con las variables --k-*.
   ========================================================= */
(function(){
/* ---- Emoji según el nombre del producto ---- */
const EMOJIS=[
 ["leche|milk|yogur|kefir","🥛"],["huevo","🥚"],["queso","🧀"],["mantequilla","🧈"],["jamon|jamón|pavo|embutido|chorizo|salame","🥓"],
 ["pollo","🍗"],["carne|filete|bistec|res|cerdo|vacuno","🥩"],["pescado|salmon|salmón|atun|atún|merluza","🐟"],["gamba|camaron|camarón|marisco","🦐"],
 ["manzana","🍎"],["pera","🍐"],["platano|plátano|banana","🍌"],["naranja|mandarina","🍊"],["limon|limón","🍋"],["uva","🍇"],["fresa|frutilla","🍓"],
 ["sandia|sandía","🍉"],["piña","🍍"],["palta|aguacate","🥑"],["tomate","🍅"],["zanahoria","🥕"],["lechuga|ensalada|espinaca|verdura","🥬"],["brocoli|brócoli","🥦"],
 ["pepino","🥒"],["pimiento|aji|ají","🫑"],["cebolla","🧅"],["ajo","🧄"],["papa|patata","🥔"],["choclo|maiz|maíz","🌽"],["champi|seta","🍄"],
 ["pan","🍞"],["arroz","🍚"],["pasta|fideo|espagueti","🍝"],["pizza","🍕"],["helado","🍨"],["hielo","🧊"],["chocolate","🍫"],["galleta","🍪"],["pastel|torta|tarta","🍰"],
 ["cerveza","🍺"],["vino","🍷"],["jugo|zumo","🧃"],["agua","💧"],["bebida|refresco|coca|soda","🥤"],["cafe|café","☕"],["te |té","🍵"],
 ["salsa|ketchup|mayonesa|mostaza","🥫"],["miel","🍯"],["mermelada","🍓"],["sopa|caldo","🍲"],["sushi","🍣"],["empanada","🥟"],["sandwich|sándwich","🥪"],
 ["fruta","🍎"],["congelad","🧊"],["sobras|tupper|comida","🍱"]];
window.emojiDe=function(nombre){const n=" "+(nombre||"").toLowerCase()+" ";for(const[re,e]of EMOJIS)if(new RegExp(re).test(n))return e;return "🍱"};

/* ---- Tipos de comida ---- */
const TIPOS = [
 ["verdura","🥬","Verduras","🥑🍅🍆🥕🌽🌶🫑🥒🥬🥦🧄🧅🥔🍠🍄🫛🫚🌿"],
 ["fruta","🍎","Fruta","🍎🍏🍐🍌🍊🍋🍇🍓🫐🍒🍑🥭🍍🍉🍈🥝🥥"],
 ["lacteo","🧀","Lácteos y huevos","🥛🍶🥚🧀🧈🍦"],
 ["carne","🍗","Carne y pescado","🥩🍗🍖🥓🌭🍣🍤🦪🍢🦴🍔🐟🦐"],
 ["plato","🍲","Platos y sobras","🍱🥗🍲🥘🍕🥟🌮🌯🥙🧆🥪🍳🍛🍙🥡🥧🫕🍽"],
 ["pan","🍞","Pan y masas","🍞🥖🥐🥯🫓🥞🧇"],
 ["seco","🍝","Pasta, arroz y legumbres","🍝🍜🍚🌾🫘🥣"],
 ["salsa","🥫","Salsas y conservas","🥫🫙🫗🫒"],
 ["especia","🧂","Especias y azúcar","🧂🍯"],
 ["dulce","🍪","Dulces y picoteo","🍫🍪🍰🧁🍩🍮🍨🍬🍿🥨🥜🍟🍡🥮"],
 ["bebida","🧃","Bebidas","🧃🥤💧🧊☕🍵🧋🍺🍷🥂🥃🍸🧉🍼"],
 ["otro","🧺","Otras cosas",""]
];
const T = Object.fromEntries(TIPOS.map(t=>[t[0],t]));
const DE_EMOJI = {}; TIPOS.forEach(([id,,,l])=>[...l].forEach(e=>{ DE_EMOJI[e] = id; }));
const nrm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim();
/* el nombre dice más que el emoji: "tomate frito" no es verdura */
const POR_NOMBRE = [
 ["salsa",/tomate (frito|triturado)|passata|(pure|concentrado|salsa|pasta) de |\bsalsa\b|en lata|\blatas? de|conserva|hummus|humus|baba ?ganu|guacamole|leche de coco|crema de (mani|cacao)|mermelada|pepinillo|sriracha|tabasco|harissa|zhug|schug/],
 ["especia",/merken|paprika|pimenton( |$)(?!rojo|verde)|aji de color|en polvo|leche condensada/],
 ["pan",/pan rallado/],["dulce",/\bpasas?\b|patatas? fritas|papas fritas/],
 ["plato",/sobras|tupper|tuper|\btaper|preparad|croqueta|guiso/]
];
const base = e => [...String(e||"")][0];
const tipoAuto = i => { const n = nrm(i.nombre); for(const [t,re] of POR_NOMBRE) if(re.test(n)) return t;
  const a = base(emojiDe(i.nombre)); if(a!=="🍱") return DE_EMOJI[a]||"otro"; return (i.emoji && DE_EMOJI[base(i.emoji)]) || (/comida|almuerzo|bento|lunch|vianda|\bplato/.test(n) ? "plato" : "otro"); };
const tipoDe = window.NVtipo = i => T[i.cat] ? i.cat : tipoAuto(i);
window.NVtiposOpc = i => `<option value="">Automático${i.nombre?` (${T[tipoAuto(i)][2]})`:""}</option>` + TIPOS.map(([id,e,n])=>`<option value="${id}"${i.cat===id?" selected":""}>${e} ${n}</option>`).join("");

/* ---- Estado ---- */
let q = "", cat = "", abriendo = 0;
const SITIOS = ["Nevera","Congelador","Despensa"];
const ICO = { Todo:"🏠", Nevera:"🧊", Congelador:"❄️", Despensa:"🫙" };
const orden = () => localStorage.getItem("vachi-nv-orden2")||"tipo";
const sitio = () => subVista.nevera||"Todo";
const az = (a,b) => nvAZ(a,b);
const cad = (a,b) => (a.caduca||"9999").localeCompare(b.caduca||"9999")||nvAZ(a,b);
const corto = i => { const d = diasHasta(i.caduca); return d===null?"":i.aprox&&d<1?"revisar":i.aprox&&d<60?`~${d} ${d===1?"día":"días"}`:d<0?"caducó":d===0?"hoy":d===1?"mañana":d>59?Math.round(d/30)+" meses":d+" días"; };

/* ---- La puerta ---- */
const IM = c => `<i class="im" style="background:${c}"></i>`;
const may = t => t.charAt(0).toUpperCase()+t.slice(1), min = t => t.charAt(0).toLowerCase()+t.slice(1);
const animoDe = p => { const a = ((S.animo||{})[hoy()]||{})[p]; return a && typeof a.v==="number" ? a.v : null; };
const quienOtra = () => yo==="Vale"?"Achi":"Vale";
function jefe(){ try{ const t = S.jefeId && S.tareas.find(x=>x.id===S.jefeId); if(!t || tareaHecha(t) || !window.jefeSVG) return null;
  const max = Math.max(10, Math.round(t.puntos*3*(window.jefeMult?jefeMult():1))), d = S.jefeDano&&S.jefeDano.id===t.id ? S.jefeDano.n||0 : 0;
  return { t, n:(jefeDe(t).nombre||"El jefe"), svg:jefeSVG(Math.max(0,1-d/max), t, ()=>"👾") }; }catch(e){ return null; } }
/* el pósit: lo que toca ahora, de más a menos importante */
let turnoPosit = 0;
function ahora(){
  const l = [], o = quienOtra(), a = yo ? animoDe(o) : null;
  if(a!==null && a<=1) l.push({ t:`${o} tiene un día difícil`, b:"Mandarle amor", f:"NVamor()" });
  const c = S.nevera.filter(i=>{ const d = diasHasta(i.caduca); return d!==null&&d>=0&&d<=1&&i.lugar!=="Congelador"; }).sort(cad)[0];
  if(c){ const d = diasHasta(c.caduca), rec = NVreceta(c.id); l.push({ t:`${may(c.nombre)}: ${c.aprox?"mejor usarlo ya":d?"caduca mañana":"caduca hoy"}`, b:rec?"Ver qué cocinar":"Sacarlo", f:rec?`verReceta('${encodeURIComponent(rec)}')`:`sacarProducto('${c.id}')` }); }
  const q = NVduda(); if(q) l.push({ t:`¿Queda ${min(q.nombre)}?`, b:"Se acabó", f:`seAcabo('${q.id}')`, b2:"Aún queda", f2:`NVqueda('${q.id}')` });
  const j = jefe(); if(j) l.push({ t:`${j.n} sigue suelto`, b:"Ver la misión", f:"ir('tareas')" });
  const n = S.compras.filter(x=>!x.hecho).length; if(n) l.push({ t:n===1?"Falta una cosa por comprar":`Faltan ${n} cosas por comprar`, b:"Ver la compra", f:"ir('compras')" });
  return l;
}
function posit(){
  const l = ahora(); if(!l.length) return `<p>Ahora</p><h3>Nada pendiente. A descansar.</h3>`;
  const k = turnoPosit%l.length, a = l[k];
  return `<p>Ahora${l.length>1?`, ${k+1} de ${l.length}`:""}</p><h3>${esc(a.t)}</h3><button class="pri" onclick="${a.f}">${a.b}</button>${a.b2?`<button class="sec2" onclick="${a.f2}">${a.b2}</button>`:l.length>1?`<button class="sec2" onclick="NVluego()">Luego</button>`:""}`;
}
window.NVluego = () => { turnoPosit++; const e = document.getElementById("nvPosit"); if(e){ e.innerHTML = posit(); e.classList.remove("pone"); void e.offsetWidth; e.classList.add("pone"); } };
window.NVamor = () => { ir("inicio"); setTimeout(()=>{ const n = document.getElementById("nota"); if(n){ n.scrollIntoView({ block:"center" }); n.focus(); } }, 350); };
const BANDERA = { chile:`<svg viewBox="0 0 90 60" aria-hidden="true"><rect width="90" height="60" rx="6" fill="#fff"/><path d="M0 30H90V54a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6Z" fill="#d52b1e"/><path d="M6 0H30V30H0V6A6 6 0 0 1 6 0Z" fill="#0039a6"/><path transform="translate(15 15)" d="M0-9 2.2-2.8H9L3.6 1.2 5.6 7.6 0 3.8-5.6 7.6-3.6 1.2-9-2.8H-2.2Z" fill="#fff"/></svg>`,
  israel:`<svg viewBox="0 0 90 60" aria-hidden="true"><rect width="90" height="60" rx="6" fill="#fff"/><path d="M0 8H90V17H0ZM0 43H90V52H0Z" fill="#0038b8"/><path d="M45 20 53.5 35H36.5ZM45 40 36.5 25H53.5Z" fill="none" stroke="#0038b8" stroke-width="2.2"/></svg>` };
/* sitio de cada cosa: en % del ancho y del alto; lo que mueven se guarda en S.imanes como "x,y" */
const donde = (k,x,y,g) => { const m = String((S.imanes||{})[k]||"").match(/^(-?[\d.]+),(-?[\d.]+)$/); return `data-k="${k}" style="left:${m?m[1]:x}%;top:${m?m[2]:y}%;--r:${g}deg"`; };
const cosa = (cl,k,x,y,g,dentro,ira,aria) => `<div class="cosa ${cl}" ${donde(k,x,y,g)}${ira?` data-ir="${ira}" role="button" tabindex="0" aria-label="${esc(aria)}"`:""}>${dentro}</div>`;
function puertaHTML(){
  const o = quienOtra(), tristes = ["Vale","Achi"].filter(p=>{ const v = animoDe(p); return v!==null&&v<=1; });
  const cara = p => { const v = animoDe(p); return `<svg viewBox="-92 -96 184 178" aria-hidden="true">${modeloSVG(p, v!==null&&v<=1?"triste":v===2?"normal":"feliz")}</svg>`; };
  const pie = tristes.length===2 ? "Hoy, mimos" : tristes.length ? `${tristes[0]}, día difícil` : "Vale y Achi";
  const c = typeof citaActual==="function" ? citaActual() : null, dc = c ? diasHasta(S.citaFecha) : null;
  const ev = S.eventos.filter(e=>diasHasta(e.fecha)>=0).sort((a,b)=>a.fecha.localeCompare(b.fecha)), pl = ev.find(e=>/chile|santiago|concepci|israel|tel aviv|jerusal/i.test(e.titulo)) || ev[0];
  const pais = pl && (/chile|santiago|concepci/i.test(pl.titulo) ? "chile" : /israel|tel aviv|jerusal/i.test(pl.titulo) ? "israel" : ""), dp = pl ? diasHasta(pl.fecha) : 0;
  const j = jefe(), comp = S.compras.filter(x=>!x.hecho), st = ((S.deco||{}).stickers||[]).slice(0,9), PS = [[45,29],[82,3],[46,8],[3,45],[88,48],[58,46],[4,90],[58,91],[45,56]];
  return `<div class="nv-pu" id="nvpu"><i class="nv-bri"></i><b class="nv-mar">vachi</b><i class="nv-jun"></i>
    <button class="nv-asa" onclick="NVabre('Congelador')" aria-label="Abrir el congelador"></button><button class="nv-asa ab" onclick="NVabre('Nevera')" aria-label="Abrir la nevera"></button>
    ${cosa("pola","pola",5,12,-5,`${IM("#7c5cff")}<div class="caras">${cara("Vale")}${cara("Achi")}</div><span>${pie}</span>`,"estamos",`Vuestra foto: ${pie}. Ver cómo estáis`)}
    ${cosa("bil","bil",49.5,11,4,`${IM("#ffd36b")}<small>Noche de cita</small><b>${c?may(new Date(S.citaFecha+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric"}).replace(",","")):"¿Cuándo?"}</b><em>${dc===0?"¡es hoy!":dc===1?"es mañana":"admite 2"}</em>`,"cita","Noche de cita")}
    ${pl?cosa("chi","chi",62,31,-7,`${pais?BANDERA[pais]:`<span class="emo-pl">${esc(pl.emoji||"📅")}</span>`}<b>${dp===0?"¡hoy!":dp===1?"mañana":dp+" días"}</b>`,"calendario",`${pl.titulo}, ${dp===0?"hoy":`en ${dp} días`}`):""}
    ${cosa("pos","pos",5,51,-2,`<i class="cel"></i><div id="nvPosit">${posit()}</div>`)}
    ${j?cosa("kri","kri",64,49.5,6,`${j.svg}<b>${esc(j.n.split(/ de[l ]/)[0])}</b>`,"tareas",`${j.n}: ir a Tareas`):""}
    ${cosa("lis","lis",60,69.5,-3,`${IM("#5cc9b4")}<b>Compra</b>${comp.length?comp.slice(0,3).map(x=>`<span>${esc(may(x.nombre))}</span>`).join("")+(comp.length>3?`<span>y ${comp.length-3} más</span>`:""):"<span>Está todo</span>"}`,"compras","Lista de la compra")}
    ${[["A","#ffd36b",6,89.5],["M","#5cc9b4",18,90.5],["O","#fff",33.5,89.5],["R","#a893ff",46,90.5]].map(([l,col,x,y],i)=>cosa("let","l"+i,x,y,[-8,6,-4,9][i],`<b style="color:${col}">${l}</b>`)).join("")}
    ${window.FIsticker?st.map((id,i)=>cosa("pega","st-"+id,PS[i][0],PS[i][1],[-8,10,6,-6,4,-10,8,-4,12][i],FIsticker(id,.9))).join(""):""}
  </div>`;
}

/* ---- Por dentro ---- */
function dentro(l){
  const its = S.nevera.filter(i=>i.lugar===l).sort(az), g = {}; its.forEach(i=>(g[tipoDe(i)]=g[tipoDe(i)]||[]).push(i));
  const deCajon = t => l==="Nevera" && (t==="fruta"||t==="verdura");
  const ord = TIPOS.map(t=>t[0]).filter(t=>g[t]), arr = ord.filter(t=>!deCajon(t)), caj = ord.filter(deCajon);
  const prod = i => { const [s] = semaforo(i.caduca); return `<button class="prod ${s}" data-id="${i.id}" onclick="sacarProducto('${i.id}',this)"><span class="pe">${emojiProducto(i)}</span>${s==="bad"||s==="warn"?`<i class="sem">${corto(i)}</i>`:""}<small>${esc(i.nombre)}</small></button>`; };
  const est = t => `<section class="k-est${deCajon(t)?" cajon":""}" style="--n:${g[t].length};--t:${Math.round(T[t][2].length*6.6+14)}px"><h4>${T[t][2]}</h4><div class="k-fila">${g[t].map(prod).join("")}</div></section>`;
  return `<div class="k-dentro ${l}"><div class="k-tira"></div>
    <div class="k-cab"><b>${l}</b><span>${its.length} ${its.length===1?"cosa":"cosas"}</span><button onclick="NVabre('Todo')">Cerrar</button></div>
    ${its.length?`<div class="k-ests">${arr.map(est).join("")}</div>${caj.length?`<div class="k-ests cajones">${caj.map(est).join("")}</div>`:""}`:`<div class="k-vacio">Aquí no hay nada todavía<br><button class="small" onclick="editarProducto()">Meter algo</button></div>`}</div>`;
}
window.nevera3dHTML = () => { const l = sitio(); return `<div class="nv2${l!=="Todo"?" abierta":""}" id="escena">${puertaHTML()}<div id="nvDentro">${l!=="Todo"?dentro(l):""}</div></div>`; };

/* ---- La lista ---- */
function fila(i, letra){
  const lejos = diasHasta(i.caduca)>59 && orden()!=="cad", t = lejos?"":corto(i), [s] = semaforo(i.caduca), c = quedaEnLista(i), solo = sitio()!=="Todo";
  return `<div class="item nv-f" data-id="${i.id}">${letra!=null?`<span class="cp-l">${letra}</span>`:""}<span class="nv-tile ${s}" onclick="editarProducto('${i.id}')"><span>${emojiProducto(i)}</span></span>
    <div class="grow" onclick="editarProducto('${i.id}')"><b>${esc(i.nombre)}</b><small>${[i.cantidad&&esc(i.cantidad), solo&&!q?"":i.lugar].filter(Boolean).join(" · ")}${t?`${i.cantidad||!solo||q?" · ":""}<em class="${s}">${t}</em>`:""}</small></div>
    <div class="nv-acc"><button class="nv-b${c?" on":""}" aria-pressed="${!!c}" aria-label="Requiere comprar ${esc(i.nombre)}" onclick="requiereComprar('${i.id}')">${c?CP_ICO.ok:CP_ICO.carro}<span>${c?"En lista":"Comprar"}</span></button><button class="nv-b fin" aria-label="Se acabó ${esc(i.nombre)}" onclick="seAcabo('${i.id}')">${CP_ICO.fin}<span>Se acabó</span></button></div></div>`;
}
const conLetra = its => { let l = ""; return its.map(i=>{ const x = nrm(i.nombre).charAt(0).toUpperCase()||"#", n = x!==l; l = x; return fila(i, n?x:""); }).join(""); };
const casa = i => { const n = " "+nrm(i.nombre), t = " "+nrm(T[tipoDe(i)][2])+" "+nrm(i.lugar); return nrm(q).split(" ").every(p=>n.includes(" "+p)||t.includes(" "+p)||p.length>2&&n.includes(p)); };
function noHay(){
  const n = q.trim(), c = S.compras.find(c=>!c.hecho&&nrm(c.nombre).includes(nrm(n)));
  return `<div class="card nv-nohay"><div>${emojiDe(n)}</div><b>No hay «${esc(n)}» en casa</b>${c?`<small>${esc(c.nombre)} ya está en la lista de la compra.</small><button class="sec" onclick="ir('compras')">Ver la compra</button>`:`<button onclick="NVapunta()">Apuntarlo en la compra</button>`}</div>`;
}
function lista(){
  const l = sitio(), o = orden();
  if(q.trim()){ let r = S.nevera.filter(casa), casi = false; const o2 = NVbuscaOtra(q); if(!o2.casi) o2.l.forEach(i=>r.includes(i)||r.push(i)); else if(!r.length){ r = o2.l; casi = true; } r.sort(az); return r.length ? `<div class="card nv-res"><h2>${casi?`No hay «${esc(q.trim())}». ¿Buscabas esto?`:`${r.length===1?"1 cosa":r.length+" cosas"} con «${esc(q.trim())}»`}</h2>${r.map(i=>fila(i)).join("")}</div>` : noHay(); }
  const todo = S.nevera.filter(i=>l==="Todo"||i.lugar===l), hay = TIPOS.filter(t=>todo.some(i=>tipoDe(i)===t[0])); if(cat && !hay.some(t=>t[0]===cat)) cat = "";
  const its = todo.filter(i=>!cat||tipoDe(i)===cat).sort(o==="cad"?cad:az);
  const pronto = todo.filter(i=>{ const d = diasHasta(i.caduca); return d!==null&&d<=3; }).sort(cad);
  const sabe = NVsabeHTML(), n = x => S.nevera.filter(i=>x==="Todo"||i.lugar===x).length;
  const cuerpo = !its.length ? `<div class="card"><div class="empty">Vacío por aquí 🫙</div></div>` : o==="tipo"
    ? hay.filter(t=>!cat||t[0]===cat).map(t=>{ const g = its.filter(i=>tipoDe(i)===t[0]); return `<section class="card nv-g"><h3><span>${t[1]}</span>${t[2]}<i>${g.length}</i></h3>${g.map(i=>fila(i)).join("")}</section>`; }).join("")
    : `<div class="card">${o==="az"?conLetra(its):its.map(i=>fila(i)).join("")}</div>`;
  return `${pronto.length&&!cat&&o!=="cad"?`<section class="nv-pronto"><h3>Usar pronto</h3><div>${pronto.map(i=>`<button class="${semaforo(i.caduca)[0]}" onclick="sacarProducto('${i.id}')"><span>${emojiProducto(i)}</span><b>${esc(i.nombre)}</b><small>${corto(i)}</small></button>`).join("")}</div>${l==="Todo"?sabe.recetas:""}</section>`:""}
  ${l==="Todo"&&!cat?sabe.dudas:""}
  <div class="tabs nv-sit">${["Todo",...SITIOS].map(x=>`<button class="${x===l?"on":""}" onclick="NVabre('${x}')">${x}<i>${n(x)}</i></button>`).join("")}</div>
  <div class="nv-tipos">${hay.length>1?`<button class="${cat?"":"on"}" onclick="NVcat('')">Todos</button>`+hay.map(t=>`<button class="${cat===t[0]?"on":""}" onclick="NVcat('${t[0]}')">${t[1]} ${t[2]}</button>`).join(""):""}</div>
  <div class="nv-orden"><span>Ordenar:</span>${[["tipo","Por tipo"],["az","A–Z"],["cad","Caduca antes"]].map(([k,t])=>`<button class="${o===k?"on":""}" onclick="NVorden('${k}')">${t}</button>`).join("")}</div>
  ${cuerpo}
  <div class="muted" style="text-align:center"><b>Comprar</b>: aún queda, pero va a la lista. <b>Se acabó</b>: sale de aquí y va a la lista en rojo (también deslizando a la derecha).</div>`;
}
const LUPA = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`;
window.neveraHTML = () => {
  if(typeof vistaPrevia!=="undefined" && vistaPrevia!=="nevera"){ q = ""; cat = ""; subVista.nevera = "Todo"; }
  return `<div class="nv-busca"><label class="nv-campo">${LUPA}<input id="nvQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar en casa" aria-label="Buscar en la nevera, el congelador y la despensa" value="${esc(q)}" oninput="NVbusca(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></label><button class="sec" onclick="escanearTicket()">🧾 Ticket</button><button onclick="editarProducto()">Añadir</button></div>
  <div id="nvTodo" class="${q.trim()?"buscando":""}">${nevera3dHTML()}<div id="nvLista">${lista()}</div></div>`;
};
const repinta = () => { const e = document.getElementById("nvLista"); if(e) e.innerHTML = lista(); };
window.NVbusca = v => { q = v; const t = document.getElementById("nvTodo"); if(t) t.classList.toggle("buscando", !!q.trim()); repinta(); };
window.NVcat = c => { const x = document.querySelector(".nv-tipos"), s = x?x.scrollLeft:0; cat = c===cat?"":c; repinta(); const y = document.querySelector(".nv-tipos"); if(y) y.scrollLeft = s; };
window.NVorden = o => { localStorage.setItem("vachi-nv-orden2", o); repinta(); };
window.NVapunta = () => { const n = q.trim(); if(!n) return; S.compras.push({ id:uid(), nombre:n.charAt(0).toUpperCase()+n.slice(1), hecho:false, por:yo }); toast(`🛒 ${esc(n)} a la lista`); q = ""; guardar(); pintar(); };

/* ---- Abrir y cerrar ---- */
const quieta = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
window.NVabre = function(l){
  const e = document.getElementById("escena"), antes = sitio(); if(!e || l===antes) return;
  subVista.nevera = l; cat = ""; repinta(); const d = document.getElementById("nvDentro"), turno = ++abriendo;
  document.getElementById("app").classList.remove("quieto"); if(navigator.vibrate) navigator.vibrate(12);
  if(l==="Todo"){ e.classList.remove("abierta"); setTimeout(()=>{ if(turno===abriendo){ d.innerHTML = ""; e.classList.remove("desp"); } }, quieta()?0:650); return; }
  if(antes==="Todo"){ sonidoPuerta(); e.classList.toggle("desp", l==="Despensa"); }
  d.innerHTML = dentro(l); void e.offsetWidth; e.classList.add("abierta");
  const y0 = e.getBoundingClientRect().top; if(y0<0 || y0>innerHeight*.6) scrollTo({ top:scrollY+y0-90, behavior:quieta()?"auto":"smooth" });
};
window.abrirPuerta = c => NVabre(c==="c"?"Congelador":c==="n"?"Nevera":sitio()==="Todo"?"Nevera":"Todo");
function sonidoPuerta(){
  try{const a=window._ac=window._ac||new (window.AudioContext||window.webkitAudioContext)();
    const len=a.sampleRate*0.25,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*.25;
    const s=a.createBufferSource(),f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=700;s.buffer=b;s.connect(f);f.connect(a.destination);s.start();}catch(e){}
}
/* Un toque abre o lleva a su sección. Con el dedo quieto un momento, el imán se despega y se mueve;
   si el dedo se va antes, la página baja como siempre. Con ratón se arrastra directamente. */
let G = null, alto = 10;
const coge = () => { if(!G) return; G.on = true; G.c.classList.add("co"); G.c.style.zIndex = ++alto; if(navigator.vibrate) navigator.vibrate(15); };
const suelta = guarda => { const g = G; G = null; if(!g) return; clearTimeout(g.r); g.c.classList.remove("co"); if(!g.on) return g;
  if(guarda && g.mov) S.imanes = { ...(S.imanes||{}), [g.c.dataset.k]:`${g.nx.toFixed(1)},${g.ny.toFixed(1)}` }; return g; };
document.addEventListener("pointerdown", e=>{ if(!e.isPrimary || !e.target.closest) return; const c = e.target.closest(".nv2 .cosa"); if(!c || e.target.closest("button")) return;
  const p = c.parentNode; G = { c, id:e.pointerId, x:e.clientX, y:e.clientY, l:c.offsetLeft, t:c.offsetTop, W:p.clientWidth, H:p.clientHeight, raton:e.pointerType==="mouse" }; G.r = setTimeout(coge, 230); });
document.addEventListener("pointermove", e=>{ if(!G || e.pointerId!==G.id) return; const dx = e.clientX-G.x, dy = e.clientY-G.y;
  if(!G.on){ if(Math.hypot(dx,dy)<8) return; if(G.raton){ clearTimeout(G.r); coge(); } else { suelta(); return; } }
  if(Math.hypot(dx,dy)>4) G.mov = true; const w = G.c.offsetWidth, h = G.c.offsetHeight, cl = (v,a,b)=>Math.min(Math.max(v,a),b);
  G.nx = cl(G.l+dx, -w*.15, G.W-w*.85)/G.W*100; G.ny = cl(G.t+dy, 0, G.H-h*.8)/G.H*100; G.c.style.left = G.nx+"%"; G.c.style.top = G.ny+"%"; });
document.addEventListener("touchmove", e=>{ if(G && G.on && e.cancelable) e.preventDefault(); }, { passive:false });
document.addEventListener("contextmenu", e=>{ if(e.target.closest && e.target.closest(".nv2 .cosa")) e.preventDefault(); });
let recien = 0;
document.addEventListener("pointerup", e=>{ if(!G || e.pointerId!==G.id) return; const g = suelta(true); if(g && g.on){ recien = Date.now(); if(g.mov) guardar(); } });
document.addEventListener("pointercancel", e=>{ if(G && e.pointerId===G.id){ const g = suelta(true); if(g && g.mov) guardar(); } });
const toca = e => { if(!e.target.closest || Date.now()-recien<350) return; const p = e.target.closest("#nvpu"); if(!p || e.target.closest("button")) return;
  const c = e.target.closest(".cosa"); if(c){ if(c.dataset.ir) ir(c.dataset.ir); return; }
  const r = p.getBoundingClientRect(); NVabre((e.clientY-r.top)/r.height<.47 ? "Congelador" : "Nevera"); };
document.addEventListener("click", toca);
document.addEventListener("keydown", e=>{ if((e.key==="Enter"||e.key===" ") && e.target.matches && e.target.matches(".nv2 .cosa[data-ir]")){ e.preventDefault(); ir(e.target.dataset.ir); } });
document.addEventListener("DOMContentLoaded", ()=>{ const ocup = window.ocupada; if(ocup) window.ocupada = () => !!(G&&G.on) || ocup(); });

/* ---- Sacar un producto ---- */
window.sacarProducto=function(id,el){
  const i=S.nevera.find(x=>x.id===id); if(!i) return;
  if(el) el.classList.add("sacando"); if(navigator.vibrate) navigator.vibrate(15);
  setTimeout(()=>{
    const[s,t]=semaforo(i.caduca);
    const num=parseFloat(i.cantidad);
    abrir(`<div class="ficha"><div class="emo">${emojiProducto(i)}</div>
      <h3 style="margin:6px 0 2px">${esc(i.nombre)}</h3>
      <div class="muted">${esc(i.lugar)}${i.cantidad?" · "+esc(i.cantidad):""}</div>
      <div style="margin:10px 0"><span class="dot ${s}" style="display:inline-block;vertical-align:middle"></span> <b>${t}</b>${i.caduca?` <span class="muted">(${i.aprox?"calculado por Vachi":esc(i.caduca)})</span>`:""}${NVdura(i)?`<div class="muted">${NVdura(i)}</div>`:""}</div>
      <div class="row wrap" style="justify-content:center">
        ${!isNaN(num)&&num>1?`<button onclick="usarUno('${i.id}')">Usé uno 😋</button>`:""}
        <button class="sec" onclick="cerrar();requiereComprar('${i.id}')">${quedaEnLista(i)?"Quitar de la lista ↩️":"Requiere comprar 🛒"}</button>
        <button class="sec" onclick="cerrar();seAcabo('${i.id}')">Se acabó 🔴</button>
        <button class="sec" onclick="cerrar();editarProducto('${i.id}')">Editar ✏️</button>
      </div>
      <button class="ghost" style="margin-top:8px" onclick="cerrar()">Devolver a la nevera</button></div>`);
    const d=document.getElementById("dlg");
    d.addEventListener("close",()=>el&&el.classList.remove("sacando"),{once:true});
  },380);
};
window.usarUno=function(id){
  const i=S.nevera.find(x=>x.id===id);
  const num=parseFloat(i.cantidad);
  i.cantidad=String(i.cantidad).replace(/[\d.]+/,String(num-1));
  if(typeof contarSalvada==="function") contarSalvada(i);
  cerrar(); toast(`😋 Quedan ${esc(i.cantidad)} de ${esc(i.nombre)}`); guardar();
};

/* ---- Aspecto ---- */
/* la puerta: hoja fija, con su noche dibujada; oscuro.js no la convierte */
const sc=document.createElement("style");sc.dataset.fijo="1";sc.textContent=`
.nv2{--p1:#f0637c;--p2:#ff8494;--p3:#ff7a8a;--p4:#e2566f;--k-i1:#fff;--k-i2:#dcebf8;--k-e:#fff;--k-t:#1e1528;--k-t2:#54627a;--k-m1:#d99f6c;--k-m2:#b97c4c;--k-m3:#8d5a35;
  position:relative;margin-bottom:14px;min-height:480px;border-radius:26px;box-shadow:var(--sombra);perspective:1300px;overflow:hidden;background:radial-gradient(90% 60% at 50% 20%,#fffbe6,#d3e5f6);isolation:isolate}
html.oscuro .nv2{--p1:#8f2f63;--p2:#b8447a;--p3:#a93c71;--p4:#7c2656}
body[class*="tema-"] .nv2{--p1:color-mix(in srgb,var(--pink) 84%,#40204a);--p2:color-mix(in srgb,var(--pink) 80%,#fff);--p3:color-mix(in srgb,var(--pink) 88%,#fff);--p4:color-mix(in srgb,var(--pink) 76%,#40204a)}
html.oscuro body[class*="tema-"] .nv2{--p1:color-mix(in srgb,var(--pink) 52%,#1e1030);--p2:color-mix(in srgb,var(--pink) 68%,#2a1840);--p3:color-mix(in srgb,var(--pink) 62%,#2a1840);--p4:color-mix(in srgb,var(--pink) 44%,#1e1030)}
.nv-pu{position:absolute;z-index:5;left:0;right:0;top:0;height:480px;border-radius:26px;transform-origin:0 50%;cursor:pointer;color:#1e1528;transition:transform .7s cubic-bezier(.5,.05,.2,1),opacity .3s,visibility 0s;background:linear-gradient(90deg,var(--p1),var(--p2) 16%,var(--p3) 70%,var(--p4));backface-visibility:hidden;-webkit-backface-visibility:hidden}
.nv2.abierta .nv-pu{transform:rotateY(-100deg);visibility:hidden;transition:transform .7s cubic-bezier(.5,.05,.2,1),opacity .3s,visibility 0s .7s}.nv2.abierta.desp .nv-pu{transform:none;opacity:0}
.nv-bri{position:absolute;left:5%;top:0;bottom:0;width:7%;background:linear-gradient(90deg,#fff0,#fff5,#fff0)}html.oscuro .nv-bri{opacity:.45}
.nv-jun{position:absolute;left:0;right:0;top:47.2%;height:6px;background:#1e152838;box-shadow:0 2px 0 #ffffff55}
#app .nv-asa{position:absolute;right:8px;top:9%;width:12px;height:32%;min-height:0;padding:0;border:0;border-radius:8px;background:linear-gradient(90deg,#fff,#c9cede 45%,#8f96ae);box-shadow:-5px 5px 10px #1e152840}#app .nv-asa.ab{top:52%;height:36%}.nv-asa::after{content:"";position:absolute;inset:-6px -9px -6px -14px}
.nv-mar{position:absolute;left:6%;top:12px;font:600 34px/1 Fredoka,system-ui;color:#fff;text-shadow:0 2px 0 #b3344f,0 4px 8px #1e152840}
.nv2 .cosa{position:absolute;transform:rotate(var(--r));touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-shadow:0 5px 12px #1e152840;transition:scale .15s,box-shadow .15s}
.nv2 .cosa.co{scale:1.07;box-shadow:0 18px 30px #1e152855}
.im{position:absolute;left:50%;top:-10px;width:22px;height:22px;margin-left:-11px;border-radius:50%;box-shadow:inset -3px -3px 0 #0002,0 3px 5px #1e152855}
.pola{width:40%;background:#fff;padding:8px 8px 5px;border-radius:3px;text-align:center;font:700 19px/1.15 Caveat,cursive}.caras{display:flex;padding:9px 2px 0;border-radius:2px;margin-bottom:3px;background:linear-gradient(#bfe3f7 0 62%,#8fd0a4 62%);overflow:hidden}.caras svg{display:block;width:50%}
.bil{width:37%;padding:14px 11px 8px;background:#1e1528;color:#fff;border-radius:10px;line-height:1.25}.bil small,.bil em{display:block;font-size:12.5px;font-style:normal;opacity:.88}.bil b{display:block;font:500 20px/1.2 Fredoka,system-ui;white-space:nowrap}
.chi{width:21%;border-radius:8px;text-align:center;background:#fff;padding:4px 4px 5px;font:600 15px/1.2 Fredoka,system-ui}.chi svg{display:block;width:100%;margin-bottom:2px}.emo-pl{display:block;font-size:34px;line-height:1.25}.chi b{font-weight:600}
.pos{width:52%;padding:19px 13px 9px;background:linear-gradient(170deg,#fff2a0,#ffe066);border-radius:2px 2px 22px 2px}
.cel{position:absolute;left:32%;top:-9px;width:36%;height:19px;background:#ffffffa8;transform:rotate(-2deg)}
.pos h3{margin:1px 0 9px;font:600 19px/1.17 Fredoka,system-ui;min-height:44px;color:#1e1528;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pos p{margin:0;font-size:12.5px;font-weight:700;color:#6b5510}
#app .pos .pri{width:100%;min-height:42px;padding:0 6px;border-radius:21px;background:#1e1528;color:#fff;font-size:14px;box-shadow:none}#app .pos .sec2{width:100%;min-height:36px;padding:0;background:none;color:#4a3b08;font-size:14px;box-shadow:none}
.pone{animation:pone .35s both cubic-bezier(.3,1.5,.5,1)}@keyframes pone{from{transform:scale(1.18);opacity:0}}
.nv2 .kri{width:22%;box-shadow:none;text-align:center;filter:drop-shadow(0 5px 5px #1e152844);font:600 14.5px/1.1 Fredoka,system-ui;color:#fff}.kri svg{display:block;width:100%;height:68px;overflow:visible}.kri b{font-weight:600}
.lis{width:30%;padding:16px 10px 9px;background:#fff;font:700 18.5px/1.08 Caveat,cursive;border-radius:2px}.lis b{display:block;font:600 15.5px/1.2 Fredoka,system-ui;margin-bottom:3px}.lis span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nv2 .let,.nv2 .pega{box-shadow:none}.let b{display:block;font:700 44px/1 Fredoka,system-ui;text-shadow:0 2px 0 #1e152830,0 5px 6px #1e152838}.pega{filter:drop-shadow(0 3px 3px #1e152840)}.pega svg{display:block}
/* por dentro */
.k-dentro{position:relative;z-index:3;min-height:480px;padding:12px 12px 14px;color:var(--k-t);background:radial-gradient(120% 200px at 50% 0,#fffdf0,transparent),linear-gradient(var(--k-i1),var(--k-i2));box-shadow:inset 0 0 0 5px #fff,inset 0 0 0 6px #c4d6ea;border-radius:26px}
.k-dentro.Congelador{--k-i1:#eef8ff;--k-i2:#cfe6f7}
.k-tira{position:absolute;left:24%;right:24%;top:7px;height:5px;border-radius:0 0 6px 6px;background:#fff;box-shadow:0 2px 18px 6px #ffeeb0}
.k-cab{display:flex;align-items:baseline;gap:8px;padding:8px 6px 8px 8px}
.k-cab b{font:600 1.24rem/1 Fredoka,system-ui}.k-cab span{flex:1;font-size:.8rem;color:var(--k-t2)}
.nv2 .k-cab button{padding:8px 14px;font-size:.82rem;border-radius:99px;background:#fff;color:#3d3150;box-shadow:0 2px 7px #3d315026}
.k-ests{display:flex;flex-wrap:wrap;gap:12px 8px}.k-est{flex:var(--n) 1 calc(var(--n)*74px);min-width:min(100%,max(104px,var(--t)));max-width:100%}
.k-est h4{margin:0 0 2px;padding:0 6px;font-size:.69rem;font-weight:700;color:var(--k-t2);white-space:nowrap}
.k-fila{display:flex;overflow-x:auto;scrollbar-width:none;position:relative;background:linear-gradient(#0000 47px,#a9cfe6 47px,#e4f3fc 50px,#c4dff0 54px,#0000 54px)}.k-fila::-webkit-scrollbar{display:none}
.nv2 .prod{position:relative;flex:0 0 74px;padding:7px 2px 2px;background:none;box-shadow:none;border-radius:12px;color:var(--k-t);font-weight:600;overflow:visible}
.prod .pe{display:block;font-size:36px;line-height:42px;height:42px;filter:drop-shadow(0 4px 2px #2b4a6033)}.nv2 .prod small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:9px;font-size:.7rem;line-height:1.22;overflow-wrap:anywhere}
.nv2 .prod .sem{position:absolute;right:1px;top:1px;padding:2px 6px;border-radius:99px;font-style:normal;font-size:.64rem;font-weight:800;line-height:1.2;background:#ffd977;color:#5c3b00}.nv2 .prod.bad .sem{background:#d8343c;color:#fff}
.k-dentro .prod.sacando .pe{transform:translateY(-10px) scale(1.25)}.prod .pe{transition:transform .3s cubic-bezier(.2,.9,.3,1.3)}
.cajones{margin-top:14px}.k-est.cajon{border-radius:8px 8px 16px 16px;padding:7px 2px 7px;background:linear-gradient(#d3f0df,#bfe6d2);box-shadow:inset 0 0 0 2px #ffffffb0,0 3px 7px #2b4a6024}
.k-est.cajon .k-fila{background:none}.k-est.cajon h4{color:#2c6a4c}.k-est.cajon .prod small{margin-top:3px}
.k-dentro.Despensa{background:linear-gradient(90deg,var(--k-m3),#0000 9%,#0000 91%,var(--k-m3)),linear-gradient(#fbead2,#f0d5b1);box-shadow:inset 0 0 0 7px var(--k-m2)}.k-dentro.Despensa .k-tira{display:none}
.k-dentro.Despensa .k-fila{background:linear-gradient(#0000 47px,#c98f5e 47px,#a86f43 55px,#0000 55px)}.k-dentro.Despensa .prod small{margin-top:10px}
.k-vacio{text-align:center;padding:70px 10px;line-height:2.4;color:var(--k-t2)}
html.oscuro .k-dentro{filter:brightness(.93)}
@media (max-width:375px){.pos h3{font-size:17.5px}.bil b{font-size:18px}.pola{font-size:17.5px}}
@media (prefers-reduced-motion:reduce){.nv2 .nv-pu,.nv2.abierta .nv-pu,.pone{transition:none;animation:none}}
`;document.head.appendChild(sc);
/* el buscador y la lista: esta sí la convierte */
const st=document.createElement("style");st.textContent=`
.nv-busca{display:flex;gap:7px;margin-bottom:12px}
.nv-busca button{flex:none;padding:10px 12px;font-size:.86rem;white-space:nowrap}
.nv-campo{position:relative;flex:1;min-width:0;margin:0}.nv-campo svg{position:absolute;left:12px;top:50%;width:19px;height:19px;margin-top:-9.5px;fill:none;stroke:var(--muted);stroke-width:2.2;stroke-linecap:round;pointer-events:none}
#app .nv-campo input{padding-left:38px;padding-right:8px;height:46px;border-radius:14px}
.buscando .nv2{display:none}
/* lista */
.nv-pronto{margin-bottom:14px}.nv-pronto h3{margin:0 2px 8px;font:600 1.05rem/1.2 Fredoka,system-ui}
.nv-pronto>div{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 4px}.nv-pronto>div::-webkit-scrollbar,.nv-tipos::-webkit-scrollbar{display:none}
.nv-pronto>div button{flex:0 0 98px;padding:9px 7px 9px;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:17px;background:#fff3d0;color:#4f3500;box-shadow:none}.nv-pronto>div button.bad{background:#ffe3e6;color:#8f1d22}
.nv-pronto>div span{font-size:1.7rem;line-height:1.15}.nv-pronto>div b{width:100%;font-size:.78rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nv-pronto>div small{font-size:.74rem;font-weight:700}
html.oscuro .nv-pronto>div button{color:#ffdf9a}html.oscuro .nv-pronto>div button.bad{color:#ffb3b7}
.nv-sit{margin-bottom:10px}.nv-sit button{padding:8px 6px}.nv-sit i{font-style:normal;font-size:.74rem;opacity:.65;margin-left:4px}
.nv-tipos{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 8px;padding:0 16px}
.nv-tipos button{flex:none;padding:8px 12px;border-radius:99px;font-size:.8rem;background:var(--card);color:var(--ink2);box-shadow:inset 0 0 0 1px var(--line)}.nv-tipos button.on{background:var(--pink2);color:var(--pink-d);box-shadow:inset 0 0 0 1.5px var(--pink)}
html.oscuro .nv-tipos button.on{color:#ff9ac6}
.nv-orden{margin:4px 2px 12px}
.nv-g{padding:12px 14px 6px}.nv-g h3{display:flex;align-items:center;gap:8px;margin:0 0 2px;font:600 1.02rem/1.2 Fredoka,system-ui}.nv-g h3 span{font-size:1.15rem}.nv-g h3 i{margin-left:auto;font-style:normal;font-size:.82rem;color:var(--muted)}
.nv-f{gap:10px;padding:9px 0}.nv-f .grow b{display:block;line-height:1.25;overflow-wrap:anywhere}.nv-f small{display:block;color:var(--muted);font-size:.78rem;line-height:1.35}
.nv-f em{font-style:normal}.nv-f em.warn{color:#8a5a00;font-weight:700}.nv-f em.bad{color:#b3262b;font-weight:700}html.oscuro .nv-f em.warn{color:#ffcf70}html.oscuro .nv-f em.bad{color:#ff9a9f}
.nv-f .nv-acc{gap:4px}.nv-f .nv-b{width:54px;white-space:nowrap}
.nv-res h2{text-transform:none;letter-spacing:0;font-size:.86rem}
.nv-nohay{text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 16px}.nv-nohay div{font-size:3rem;line-height:1.1}
.ficha{text-align:center}.ficha .emo{font-size:84px;line-height:1.1}
@media (max-width:375px){.nv-busca button{padding:10px 10px;font-size:.8rem}.nv-f .nv-b{width:50px}.nv-sit button{font-size:.77rem;padding:8px 4px}.nv-sit i{margin-left:3px}.nv-f .nv-b.fin span{font-size:.64rem}}
`;document.head.appendChild(st);
})();
