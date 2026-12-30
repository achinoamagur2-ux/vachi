/* =====================================================================
   Vachi · ¿Dónde está…?
   Plano ilustrado de la casa (sin fotos) que se monta como un puzle:
   habitaciones → muebles dibujados que se abren → cosas con emoji y nota.
   Buscar ilumina la casa como un mapa del tesoro. «¡Vale, ayuda!» avisa
   a la otra para que responda y quede guardado.
   Se carga después de ticket.js y antes del script principal.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), casaHabs: null, casaMuebles: null, cosas: [], ayudasDonde: [], encontradas: [] });
})();

(function(){
const C = 25, COLS = 12, FILAS = 21;           // celda del plano (unidades SVG)
const sinT = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");

/* ---------- Catálogo ---------- */
const HABS = {
  entrada:  {n:"Entrada",    e:"🚪", c:"#ffe3c7", s:"baldosa"},
  salon:    {n:"Salón",      e:"🛋️", c:"#ffd9e4", s:"madera"},
  cocina:   {n:"Cocina",     e:"🍳", c:"#fff1b8", s:"baldosa"},
  dormitorio:{n:"Dormitorio",e:"🛏️", c:"#e5dcff", s:"madera"},
  bano:     {n:"Baño",       e:"🛁", c:"#cfeeff", s:"azulejo"},
  despacho: {n:"Despacho",   e:"💻", c:"#dff5e3", s:"madera"},
  pasillo:  {n:"Pasillo",    e:"👣", c:"#f3ece4", s:"madera"},
  terraza:  {n:"Terraza",    e:"🪴", c:"#e2f7d4", s:"baldosa"},
  lavadero: {n:"Lavadero",   e:"🧺", c:"#e6f0f7", s:"azulejo"},
  vestidor: {n:"Vestidor",   e:"👗", c:"#fde2f3", s:"alfombra"},
  trastero: {n:"Trastero",   e:"📦", c:"#ece5da", s:"baldosa"},
  invitados:{n:"Cuarto de invitados", e:"🧳", c:"#e9e3ff", s:"alfombra"},
  habitacion:{n:"Habitación", e:"🛏️", c:"#ffe4d1", s:"alfombra"}
};
const MUEBLES = {
  armario:   {n:"Armario",     w:2, h:1.3},
  cajonera:  {n:"Cajonera",    w:1.5, h:1.2},
  mesilla:   {n:"Mesilla",     w:1, h:1},
  estanteria:{n:"Estantería",  w:2, h:1.4},
  escritorio:{n:"Escritorio",  w:2, h:1.1},
  alacena:   {n:"Alacena",     w:2, h:1.2},
  mueble_tv: {n:"Mueble TV",   w:2.4, h:1},
  zapatero:  {n:"Zapatero",    w:1.6, h:1},
  botiquin:  {n:"Botiquín",    w:1, h:1},
  caja:      {n:"Caja",        w:1.2, h:1},
  perchero:  {n:"Perchero",    w:1, h:1.4},
  maleta:    {n:"Maleta",      w:1.1, h:1.2},
  cesta:     {n:"Cesta",       w:1.1, h:1},
  lavabo:    {n:"Mueble del lavabo", w:1.6, h:1.1}
};
/* Dibujos de muebles (vista frontal, estilo Vachi). w,h en unidades SVG */
function dibujoMueble(t,w,h){
  const T="#3b2a55", M="#d9a66b", Mo="#b9844a", B="#fff8ee";
  const r=(x,y,ww,hh,f,ex="")=>`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="3" fill="${f}" stroke="${T}" stroke-width="1.6" ${ex}/>`;
  const tir=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.6" fill="${T}"/>`;
  switch(t){
    case "armario": return r(0,0,w,h,M)+`<rect x="3" y="3" width="${w-6}" height="${h-6}" fill="#5b4377"/><path d="M5 8 H${w-5}" stroke="#c9b8ff" stroke-width="1.6"/>${["#f0508c","#ffd36b","#5ad1a0","#7c5cff","#ff9f2e"].map((c,k)=>`<path d="M${8+k*(w-16)/5} 8 l-3 4 v${h*.45} h7 v${-h*.45} l-3 -4z" fill="${c}"/>`).join("")}<g class="puerta pi">${r(2,2,w/2-2,h-4,"#e8b97c")}${tir(w/2-4,h/2)}</g><g class="puerta pd">${r(w/2,2,w/2-2,h-4,"#e8b97c")}${tir(w/2+4,h/2)}</g>`;
    case "cajonera": case "mesilla": case "zapatero": case "lavabo": {
      const n=t==="mesilla"?2:t==="zapatero"?2:t==="lavabo"?2:3, hh=(h-4)/n; let s=r(0,0,w,h,t==="lavabo"?"#f4f7fb":M);
      if(t==="lavabo") s=`<ellipse cx="${w/2}" cy="-2" rx="${w/3}" ry="4" fill="#fff" stroke="${T}" stroke-width="1.4"/>`+s;
      for(let i=0;i<n;i++) s+=`<g class="cajon" style="--i:${i}">${r(3,2+i*hh+1,w-6,hh-2,t==="lavabo"?"#e6eef7":"#e8b97c")}<rect x="${w/2-5}" y="${2+i*hh+hh/2-1}" width="10" height="2.4" rx="1.2" fill="${T}"/></g>`;
      return s;}
    case "estanteria": { let s=r(0,0,w,h,M); const n=3,hh=(h-4)/n,cs=["#f0508c","#7c5cff","#5ad1a0","#ffb347","#4fa3ff"];
      for(let i=0;i<n;i++){s+=`<rect x="2" y="${2+(i+1)*hh-1.5}" width="${w-4}" height="2" fill="${Mo}"/>`;let x=5;for(let k=0;k<5&&x<w-8;k++){const bw=3+((k*7+i*3)%3);s+=`<rect x="${x}" y="${2+i*hh+3+(k%2)}" width="${bw}" height="${hh-5-(k%2)}" rx="1" fill="${cs[(k+i)%5]}"/>`;x+=bw+1.4}}
      return s;}
    case "escritorio": return `<rect x="0" y="0" width="${w}" height="5" rx="2" fill="${M}" stroke="${T}" stroke-width="1.6"/><rect x="3" y="5" width="4" height="${h-5}" fill="${Mo}" stroke="${T}" stroke-width="1.2"/><g class="cajon">${r(w-20,5,17,h/2,"#e8b97c")}<rect x="${w-14}" y="${5+h/4-1}" width="6" height="2.2" rx="1" fill="${T}"/></g><rect x="${w/2-9}" y="-11" width="18" height="11" rx="2" fill="#2b2d36"/><rect x="${w/2-7}" y="-9" width="14" height="7" fill="#9b8cff"/>`;
    case "alacena": return r(0,0,w,h,"#ffffff")+`<rect x="3" y="3" width="${w-6}" height="${h-6}" fill="#f3e9f7"/><path d="M3 ${h/2} H${w-3}" stroke="#d9c9e6" stroke-width="2"/>${[0,1,2,3].map(k=>`<rect x="${7+k*(w-14)/4}" y="${h/2-11}" width="7" height="10" rx="2" fill="${["#ffd36b","#f0508c","#5ad1a0","#7c5cff"][k]}"/>`).join("")}<g class="puerta pi">${r(2,2,w/2-2,h-4,"#fde7ef")}${tir(w/2-4,h/2)}</g><g class="puerta pd">${r(w/2,2,w/2-2,h-4,"#fde7ef")}${tir(w/2+4,h/2)}</g>`;
    case "mueble_tv": return `<rect x="${w/2-14}" y="-15" width="28" height="15" rx="2" fill="#1e1528"/><rect x="${w/2-12}" y="-13" width="24" height="11" fill="#4a3d70"/>`+r(0,0,w,h,M)+`<g class="cajon">${r(3,3,w/2-4,h-6,"#e8b97c")}</g><g class="cajon" style="--i:1">${r(w/2+1,3,w/2-4,h-6,"#e8b97c")}</g>`;
    case "botiquin": return r(0,0,w,h,"#ffffff")+`<g class="puerta pi">${r(2,2,w-4,h-4,"#fff")}<path d="M${w/2} ${h/2-6} v12 M${w/2-6} ${h/2} h12" stroke="#e5484d" stroke-width="3.4"/></g>`;
    case "caja": return `<g class="tapa"><path d="M-1 3 L${w/2} -3 L${w+1} 3 L${w/2} 8z" fill="#e6c08a" stroke="${T}" stroke-width="1.4"/></g>`+r(0,3,w,h-3,"#d8aa6c")+`<path d="M${w/2} 3 v${h-3}" stroke="#b9844a" stroke-width="2"/>`;
    case "perchero": return `<path d="M${w/2} 2 V${h}" stroke="${Mo}" stroke-width="3"/><path d="M${w/2-8} ${h} h16" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${w/2}" cy="3" r="3" fill="${M}" stroke="${T}"/><path d="M${w/2} 6 q-9 4 -8 14 q8 -2 8 -10z" fill="#7c5cff" stroke="${T}" stroke-width="1.2"/><path d="M${w/2} 6 q9 4 8 12 q-8 -1 -8 -9z" fill="#f0508c" stroke="${T}" stroke-width="1.2"/>`;
    case "maleta": return `<path d="M${w/2-5} 2 v-5 h10 v5" fill="none" stroke="${T}" stroke-width="2"/>`+`<g class="tapa">${r(0,2,w,h-2,"#4fa3ff")}</g><path d="M${w/3} 4 v${h-4} M${2*w/3} 4 v${h-4}" stroke="#2f6fd6" stroke-width="2"/>`;
    case "cesta": return `<g class="tapa"><path d="M2 4 q${w/2-2} -9 ${w-4} 0" fill="none" stroke="${Mo}" stroke-width="2.2"/></g><path d="M0 4 h${w} l-3 ${h-4} h${-(w-6)}z" fill="#e9c58f" stroke="${T}" stroke-width="1.5"/><path d="M3 10 h${w-6} M4 16 h${w-8}" stroke="#c99a5b" stroke-width="1.6"/>`;
  }
  return r(0,0,w,h,M);
}

/* Objetos: emoji automático */
const OBJ = [["billetera","👛"],["audifono","🎧"],["lentes de sol","🕶️"],["lente","👓"],["anteojo","👓"],["celular","📱"],["notebook","💻"],["computador","💻"],["polera","👕"],["poleron","🧥"],["encendedor","🔥"],["remedio","💊"],["parche","🩹"],["aro","💎"],["control","📺"],["llave","🔑"],["coche","🚗"],["cartera","👛"],["monedero","👛"],["billetera","👛"],["dinero","💶"],["tarjeta","💳"],["casco","🎧"],["auricular","🎧"],["airpod","🎧"],["cargador","🔌"],["cable","🔌"],["enchufe","🔌"],["pasaporte","🛂"],["dni","🪪"],["carnet","🪪"],["documento","📄"],["papeles","📄"],["contrato","📄"],["factura","🧾"],["gafas de sol","🕶️"],["gafa","👓"],["lentilla","👁️"],["medicina","💊"],["pastilla","💊"],["ibuprofeno","💊"],["paracetamol","💊"],["tirita","🩹"],["termometro","🌡️"],["pila","🔋"],["bateria","🔋"],["powerbank","🔋"],["tijera","✂️"],["cinta","📎"],["celo","📎"],["boli","🖊️"],["lapiz","✏️"],["libreta","📓"],["cuaderno","📓"],["libro","📚"],["linterna","🔦"],["herramienta","🧰"],["destornillador","🪛"],["martillo","🔨"],["taladro","🔧"],["paraguas","☂️"],["mando","📺"],["consola","🎮"],["portatil","💻"],["ordenador","💻"],["tablet","📱"],["ipad","📱"],["movil","📱"],["telefono","📱"],["camara","📷"],["reloj","⌚"],["anillo","💍"],["joya","💍"],["collar","📿"],["pendiente","💎"],["maquillaje","💄"],["pintalabios","💄"],["perfume","🧴"],["crema","🧴"],["protector","🧴"],["cepillo","🪥"],["peine","🪮"],["secador","💨"],["plancha","🔥"],["bufanda","🧣"],["guante","🧤"],["gorro","🧢"],["gorra","🧢"],["zapatilla","👟"],["zapato","👞"],["bota","🥾"],["chaqueta","🧥"],["abrigo","🧥"],["camiseta","👕"],["ropa","👕"],["bañador","🩱"],["bikini","👙"],["sabana","🛏️"],["toalla","🧺"],["manta","🛋️"],["vela","🕯️"],["mechero","🔥"],["regalo","🎁"],["bolsa","🛍️"],["mochila","🎒"],["maleta","🧳"],["bolso","👜"],["costura","🧵"],["aguja","🪡"],["hilo","🧵"],["pegamento","🧪"],["bombilla","💡"],["alargador","🔌"],["router","📡"],["wifi","📡"],["contraseña","🔐"],["pin","🔐"],["mascarilla","😷"],["tupper","🥡"],["termo","🧉"],["botella","🍶"],["yoga","🧘"],["esterilla","🧘"],["pesa","🏋️"],["bici","🚲"],["casco de bici","⛑️"],["raqueta","🎾"],["pala","🎾"],["pelota","⚽"],["juego","🎲"],["puzzle","🧩"],["foto","🖼️"],["album","📔"],["pendrive","💾"],["usb","💾"],["disco","💽"],["sello","📮"],["sobre","✉️"],["carta","✉️"],["vino","🍷"],["chocolate","🍫"]].sort((a,b)=>b[0].length-a[0].length);
const emojiObjeto = n => { const s=sinT(n); for(const [k,e] of OBJ) if(k.length<4 ? new RegExp("\\b"+k+"s?\\b").test(s) : s.includes(k)) return e; return "📦"; };
const FAVS = [["Llaves","🔑"],["Cartera","👛"],["Cascos","🎧"],["Cargador","🔌"],["Pasaporte","🛂"]];

/* ---------- Casa por defecto (se puede cambiar todo) ---------- */
function casaInicial(){
  /* Vuestra casa real (Achi la describió el 16 dic): entrada abajo, pasillo hacia el salón;
     a la izquierda habitación, estudio y cocina; a la derecha el baño 1; al fondo el salón grande,
     la habitación pequeña a su izquierda y el dormitorio principal con su baño a la izquierda. */
  const h=(id,t,x,y,w,hh,nombre)=>({id,tipo:t,nombre:nombre||HABS[t].n,x,y,w,h:hh});
  const m=(id,t,x,y,nombre)=>({id,tipo:t,nombre:nombre||MUEBLES[t].n,x,y});
  return {
    habs:[h("c-banop","bano",0,0,4,4,"Baño principal"),h("c-dorm","dormitorio",4,0,8,4,"Dormitorio principal"),
      h("c-peq","habitacion",0,4,5,5,"Habitación pequeña"),h("c-salon","salon",5,4,7,5,"Salón grande"),
      h("c-coc","cocina",0,9,5,4),h("c-est","despacho",0,13,5,4,"Estudio"),h("c-hab","habitacion",0,17,5,4),
      h("c-pas","pasillo",5,9,3,9),h("c-ent","entrada",5,18,3,3),h("c-bano1","bano",8,11,4,4,"Baño 1")],
    muebles:[m("m7","lavabo",0.5,0.5,"Lavabo del baño principal"),
      m("m9","armario",4.5,0.4,"Armario grande"),m("m12","cajonera",6.8,0.5),m("m10","mesilla",8.5,0.5,"Mesilla de Vale"),m("m11","mesilla",8.5,2.1,"Mesilla de Achi"),
      m("m16","armario",0.4,4.5,"Armario pequeño"),
      m("m2","estanteria",5.4,4.4),m("m1","mueble_tv",8.6,4.5),
      m("m3","alacena",0.4,9.5),m("m4","cajonera",2.2,10.9,"Cajones de la cocina"),
      m("m13","escritorio",0.5,13.6),m("m18","estanteria",2.9,13.4,"Estantería del estudio"),m("m14","caja",3.4,15.1,"Caja de cables"),
      m("m17","armario",0.4,17.5),
      m("m6","perchero",6.0,15.4),m("m5","zapatero",5.7,18.4),
      m("m15","lavabo",8.4,11.4,"Lavabo del baño 1"),m("m8","botiquin",8.5,12.9)]
  };
}
/* Si seguís con la casa de ejemplo, se cambia sola por la vuestra (las cosas guardadas siguen en su mueble) */
const CASA_EJEMPLO = "h1,salon,0,0,7,6|h2,cocina,7,0,5,6|h3,entrada,0,6,4,3|h4,bano,8,6,4,4|h5,pasillo,4,6,4,3|h6,dormitorio,0,9,8,7|h7,despacho,8,10,4,6";
function casaReal(){
  if(!S.casaHabs || S.casaV2) return;
  const firma = S.casaHabs.map(h=>[h.id,h.tipo,h.x,h.y,h.w,h.h].join(",")).join("|");
  if(firma!==CASA_EJEMPLO){ S.casaV2 = true; return; }
  const c = casaInicial(), viejos = S.casaMuebles||[];
  c.muebles.forEach(m=>{ const v=viejos.find(x=>x.id===m.id); if(v && v.nombre!==MUEBLES[v.tipo].n && !["m4","m10","m11","m14"].includes(v.id)) m.nombre=v.nombre; });
  S.casaHabs = c.habs; S.casaMuebles = c.muebles; S.casaV2 = true; setTimeout(()=>{ try{guardar()}catch(e){} },0);
}
const habs = () => { casaReal(); return S.casaHabs || (S.casaV2 = true, S.casaHabs = casaInicial().habs); };
const muebles = () => S.casaMuebles || (S.casaMuebles = casaInicial().muebles);
const mueble = id => muebles().find(x=>x.id===id);
const habDe = m => { if(!m) return null; const t=MUEBLES[m.tipo]||{w:1,h:1}, cx=m.x+t.w/2, cy=m.y+t.h/2; return habs().find(h=>cx>=h.x&&cx<=h.x+h.w&&cy>=h.y&&cy<=h.y+h.h) || null; };
/* Sitios que no son un mueble del plano: se guardan como mueble "x:…" */
const FUERA = { "x:Vale":["🙋‍♀️","Lo tiene Vale"], "x:Achi":["🙋","Lo tiene Achi"], "x:mochila":["🎒","En una mochila o bolso"], "x:coche":["🚗","En el coche"], "x:trabajo":["💼","En el trabajo"], "x:prestado":["🤝","Prestado"], "x:nada":["❔","Sin sitio apuntado"] };
const FUERA_ELEGIBLES = Object.keys(FUERA).filter(k=>k!=="x:nada");
const sitioTxt = id => { if(FUERA[id]) return FUERA[id][1]; const m=mueble(id); if(!m) return FUERA["x:nada"][1]; const h=habDe(m); return [h&&h.nombre, m.nombre].filter(Boolean).join(" › "); };
const rutaDe = c => sitioTxt(c.mueble);
const sinSitio = c => !FUERA[c.mueble] && !mueble(c.mueble) || c.mueble==="x:nada";
/* Cambiar una cosa de sitio: recuerda los tres últimos y no arrastra la nota del sitio viejo */
function ponEn(c,mId,nota){
  if(c.mueble!==mId){ if(c.mueble && !sinSitio(c)) c.antes=[{m:c.mueble,n:c.nota||"",f:c.fecha||""},...(c.antes||[]).filter(x=>x.m!==c.mueble&&x.m!==mId)].slice(0,3); c.nota=""; }
  c.mueble=mId; if(nota) c.nota=nota; c.fecha=hoy(); c.por=yo;
}
const hace = f => { const n=f?-diasHasta(String(f).slice(0,10)):NaN; return isNaN(n)?"":n<=0?"hoy":n===1?"ayer":n<14?`hace ${n} días`:n<60?`hace ${Math.round(n/7)} semanas`:`hace ${Math.round(n/30)} meses`; };
const frescura = c => { const h=hace(c.fecha); return h?`Visto ahí ${h}${c.por?` por ${esc(c.por)}`:""}`:""; };

/* ---------- Vida de una petición de ayuda ----------
   Sin contestar: 3 días en el Inicio de la otra y 7 en la sección.
   Contestada: en el Inicio hasta que se abre la sección (o 7 días); la respuesta se queda en la sección hasta cerrarla (o 7 días).
   Así ningún aviso se queda pegado aunque nadie lo toque. */
const DIA = 864e5, edad = f => { const t=Date.parse(f||""); return isNaN(t)?999:(Date.now()-t)/DIA; };
const ayudas = () => S.ayudasDonde || (S.ayudasDonde=[]);
const ayuda = id => ayudas().find(a=>a.id===id);
const sinResp = a => !a.resp && !a.fin && edad(a.fecha)<7;
const conResp = a => !!a.resp && !a.fin && edad(a.resp.fecha)<7;
/* Abrir la sección ya cuenta como verlas, se llegue desde donde se llegue */
function darPorVistas(){
  if(!yo || document.visibilityState==="hidden") return;
  const l=(S.ayudasDonde||[]).filter(a=>a.de===yo&&a.resp&&!a.visto); if(!l.length) return;
  l.forEach(a=>a.visto=1); guardar();
}
function quitarPush(){ try{ navigator.serviceWorker.getRegistration().then(r=>r&&r.getNotifications&&r.getNotifications()).then(l=>(l||[]).forEach(n=>/^donde-/.test(n.tag)&&n.close())).catch(()=>{}); }catch(e){} }

/* ---------- Estado de la vista ---------- */
let modo = "ver", busca = "", foco = null, selMueble = null;   // modo: ver | editar | responder
window.DONDE = { get modo(){return modo} };


/* ---------- Ambiente: camas, sofá, cocina, baños (decoración, no se abren) ---------- */
const Tn="#3b2a55";
function ambiente(h){
  const X=v=>(h.x+v)*C, Y=v=>(h.y+v)*C, R=h.x+h.w, B=h.y+h.h, n=sinT(h.nombre);
  const cama=(x,y,w,hh,c)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${hh}" rx="6" fill="#fff" stroke="${Tn}" stroke-width="1.6"/><rect x="3" y="${hh*.34}" width="${w-6}" height="${hh*.62}" rx="5" fill="${c}" stroke="${Tn}" stroke-width="1.2"/><path d="M3 ${hh*.44} H${w-3}" stroke="#ffffff88" stroke-width="2"/>${w>40?`<rect x="5" y="4" width="${w/2-8}" height="${hh*.22}" rx="4" fill="#fbf6ff" stroke="${Tn}" stroke-width="1"/><rect x="${w/2+3}" y="4" width="${w/2-8}" height="${hh*.22}" rx="4" fill="#fbf6ff" stroke="${Tn}" stroke-width="1"/>`:`<rect x="5" y="4" width="${w-10}" height="${hh*.22}" rx="4" fill="#fbf6ff" stroke="${Tn}" stroke-width="1"/>`}</g>`;
  const planta=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="6" fill="#d98a5a" stroke="${Tn}" stroke-width="1.2"/><circle cx="-4" cy="-5" r="5" fill="#5ab875"/><circle cx="4" cy="-6" r="5" fill="#4fa865"/><circle cy="-10" r="5" fill="#6cc27a"/></g>`;
  switch(h.tipo){
    case "dormitorio": case "habitacion": case "invitados": {
      const doble=h.w>=6, w=(doble?1.9:1.4)*C, hh=2.5*C; return cama((R-(doble?2.3:1.85))*C, Y(.45), w, hh, h.tipo==="dormitorio"?"#b9a6ff":"#ffc7a6"); }
    case "salon": return `<ellipse cx="${(R-2.4)*C}" cy="${(B-2.6)*C}" rx="${1.9*C}" ry="${.9*C}" fill="#ffffff77" stroke="#ffb3cb" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>
      <g transform="translate(${(R-3.9)*C} ${(B-1.9)*C})"><rect width="${3*C}" height="${1.1*C}" rx="9" fill="#f0508c" stroke="${Tn}" stroke-width="1.6"/><rect x="5" y="4" width="${3*C-10}" height="${.55*C}" rx="6" fill="#ff8fb3"/><rect x="${1.5*C-1}" y="4" width="2" height="${.55*C}" fill="#e0407c"/><circle cx="12" cy="${.9*C}" r="4" fill="#ffd36b"/></g>
      <rect x="${(R-3.0)*C}" y="${(B-3.3)*C}" width="${1.2*C}" height="${.7*C}" rx="5" fill="#e8b97c" stroke="${Tn}" stroke-width="1.4"/><circle cx="${(R-2.6)*C}" cy="${(B-3)*C}" r="3" fill="#fff"/>${planta((R-.6)*C,(B-.7)*C)}`;
    case "cocina": return `<g transform="translate(${(R-1.15)*C} ${Y(.4)})"><rect width="${.95*C}" height="${3*C}" rx="4" fill="#fff" stroke="${Tn}" stroke-width="1.6"/>${[.5,1.15].map(v=>`<circle cx="${.47*C}" cy="${v*C}" r="7" fill="none" stroke="${Tn}" stroke-width="1.6"/><circle cx="${.47*C}" cy="${v*C}" r="3" fill="#ff8a5a"/>`).join("")}<rect x="4" y="${1.8*C}" width="${.95*C-8}" height="${.9*C}" rx="5" fill="#cfeeff" stroke="${Tn}" stroke-width="1.2"/><circle cx="${.47*C}" cy="${2.25*C}" r="2" fill="${Tn}"/></g>
      <g transform="translate(${X(.6)} ${(B-1.9)*C})"><circle cx="${.7*C}" cy="${.4*C}" r="${.55*C}" fill="#fff" stroke="${Tn}" stroke-width="1.4"/><circle cx="${.7*C}" cy="${.4*C}" r="5" fill="#ffd36b"/></g>`;
    case "bano": { const ppal=n.includes("principal"); return `<g transform="translate(${(R-1.5)*C} ${Y(.35)})"><rect width="${1.2*C}" height="${1.3*C}" rx="4" fill="#e6f5ff" stroke="${Tn}" stroke-width="1.6"/><path d="M3 3 L${1.2*C-3} ${1.3*C-3} M${1.2*C-3} 3 L3 ${1.3*C-3}" stroke="#9fd2f2" stroke-width="1"/><circle cx="${.6*C}" cy="${.65*C}" r="3" fill="#7cb7e0"/></g>
      <g transform="translate(${(R-1.15)*C} ${(ppal?h.y+1.85:B-1.55)*C})"><rect x="2" y="0" width="${.7*C-4}" height="7" rx="2" fill="#fff" stroke="${Tn}" stroke-width="1.4"/><ellipse cx="${.35*C}" cy="${.62*C}" rx="${.33*C}" ry="${.42*C}" fill="#fff" stroke="${Tn}" stroke-width="1.6"/><ellipse cx="${.35*C}" cy="${.62*C}" rx="${.2*C}" ry="${.27*C}" fill="#e6f5ff"/></g>`; }
    case "despacho": return `<circle cx="${X(1.6)}" cy="${Y(2.25)}" r="7" fill="#7c5cff" stroke="${Tn}" stroke-width="1.4"/>${planta((R-.6)*C,(B-.7)*C)}`;
    case "pasillo": return `<rect x="${X(.7)}" y="${Y(.8)}" width="${(h.w-1.4)*C}" height="${(h.h-1.6)*C}" rx="8" fill="#e7c6a8" opacity=".55"/><rect x="${X(.7)+5}" y="${Y(.8)+5}" width="${(h.w-1.4)*C-10}" height="${(h.h-1.6)*C-10}" rx="5" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4" opacity=".8"/>`;
    case "entrada": return "";
  }
  return "";
}
/* Puertas entre habitaciones: donde una habitación toca el pasillo, el salón o la entrada (y el baño dentro del dormitorio) */
const CONECTA = ["pasillo","salon","entrada"];
function puertas(hs){
  let out = ""; const hecho = new Set();
  const va = (a,b) => CONECTA.includes(b.tipo) || (a.tipo==="bano" && b.tipo==="dormitorio");
  hs.forEach(a=>{ const conectores = hs.filter(b=>b!==a && va(a,b));
    // con qué conector abre: preferir pasillo, luego dormitorio (baño en suite), salón, entrada
    const orden = ["dormitorio","pasillo","salon","entrada"]; conectores.sort((p,q)=>orden.indexOf(p.tipo)-orden.indexOf(q.tipo));
    for(const b of conectores){ const k=[a.id,b.id].sort().join(); if(hecho.has(k)) continue;
      if(CONECTA.includes(a.tipo) && CONECTA.includes(b.tipo) && !(a.tipo==="pasillo"||b.tipo==="pasillo")) continue;
      let seg=null;
      if(Math.abs(a.x+a.w-b.x)<.01 || Math.abs(b.x+b.w-a.x)<.01){ const x=Math.abs(a.x+a.w-b.x)<.01?a.x+a.w:a.x, y0=Math.max(a.y,b.y), y1=Math.min(a.y+a.h,b.y+b.h); if(y1-y0>=1) seg={v:1,x,c:(y0+y1)/2}; }
      else if(Math.abs(a.y+a.h-b.y)<.01 || Math.abs(b.y+b.h-a.y)<.01){ const y=Math.abs(a.y+a.h-b.y)<.01?a.y+a.h:a.y, x0=Math.max(a.x,b.x), x1=Math.min(a.x+a.w,b.x+b.w); if(x1-x0>=1) seg={v:0,y,c:(x0+x1)/2}; }
      if(!seg) continue; hecho.add(k);
      const L=.9*C;
      out += seg.v ? `<g class="dn-puerta"><rect x="${seg.x*C-6}" y="${seg.c*C-L/2}" width="12" height="${L}" fill="#fffaf4"/><path d="M${seg.x*C} ${seg.c*C-L/2} A${L} ${L} 0 0 1 ${seg.x*C+(a.x<b.x?-1:1)*L*.7} ${seg.c*C+L*.2}" fill="none" stroke="#b9a8cf" stroke-width="1.2" stroke-dasharray="2 3"/></g>`
                   : `<g class="dn-puerta"><rect x="${seg.c*C-L/2}" y="${seg.y*C-6}" width="${L}" height="12" fill="#fffaf4"/><path d="M${seg.c*C-L/2} ${seg.y*C} A${L} ${L} 0 0 0 ${seg.c*C+L*.2} ${seg.y*C+(a.y<b.y?-1:1)*L*.7}" fill="none" stroke="#b9a8cf" stroke-width="1.2" stroke-dasharray="2 3"/></g>`;
      if(!CONECTA.includes(a.tipo) || a.tipo==="bano") break; }
  });
  return out;
}
/* ---------- Plano SVG ---------- */
function planoSVG(){
  const W=COLS*C, H=FILAS*C, hs=habs(), ms=muebles();
  const mObj = foco ? mueble((cosaPorId(foco)||{}).mueble) : null, objetivo = mObj, hObj = habDe(mObj);
  const entrada = hs.find(h=>h.tipo==="entrada") || hs[0];
  const pat = `<defs>
    <pattern id="p-madera" width="${C}" height="8" patternUnits="userSpaceOnUse"><rect width="${C}" height="8" fill="transparent"/><path d="M0 7.5 H${C}" stroke="#0000000f" stroke-width="1"/><path d="M${C*0.6} 0 v8" stroke="#00000009"/></pattern>
    <pattern id="p-baldosa" width="${C/2}" height="${C/2}" patternUnits="userSpaceOnUse"><path d="M0 0 H${C/2} M0 0 V${C/2}" stroke="#0000000d" stroke-width="1"/></pattern>
    <pattern id="p-azulejo" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 H8 M0 0 V8" stroke="#ffffff99" stroke-width="1.2"/></pattern>
    <pattern id="p-alfombra" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" fill="#00000012"/></pattern>
    <filter id="sombra" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#3b2a55" flood-opacity=".18"/></filter>
    <radialGradient id="luz"><stop offset="0" stop-color="#fff6a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6a8" stop-opacity="0"/></radialGradient>
  </defs>`;
  const habsSVG = hs.map(h=>{const t=HABS[h.tipo]||HABS.salon, x=h.x*C, y=h.y*C, w=h.w*C, hh=h.h*C, apagada=objetivo&&h!==hObj;
    return `<g class="hab${apagada?" apagada":""}${h===hObj?" brilla":""}" data-hab="${h.id}">
      <rect x="${x+2}" y="${y+2}" width="${w-4}" height="${hh-4}" rx="10" fill="${t.c}"/>
      <rect x="${x+2}" y="${y+2}" width="${w-4}" height="${hh-4}" rx="10" fill="url(#p-${t.s})"/>
      <rect x="${x+2}" y="${y+2}" width="${w-4}" height="${hh-4}" rx="10" fill="none" stroke="#3b2a55" stroke-width="3.2"/>
      <text x="${x+10}" y="${y+hh-10}" class="hab-n">${t.e} ${esc(h.nombre)}</text>
      ${modo==="editar"?`<g class="tirador" data-res="${h.id}"><circle cx="${x+w-8}" cy="${y+hh-8}" r="9" fill="#f0508c"/><path d="M${x+w-12} ${y+hh-6} l6 -6 M${x+w-9} ${y+hh-5} l3 -3" stroke="#fff" stroke-width="1.8"/></g>`:""}
    </g>`}).join("");
  const abajo = entrada && entrada.y+entrada.h >= FILAS-.01;
  const px = entrada ? (abajo ? (entrada.x+entrada.w/2)*C : entrada.x*C) : 0, py = entrada ? (abajo ? (entrada.y+entrada.h)*C : (entrada.y+entrada.h/2)*C) : 0;
  const puerta = !entrada ? "" : abajo
    ? `<g class="puerta-casa"><rect x="${px-16}" y="${py-5}" width="32" height="9" rx="3" fill="#f0508c"/><circle cx="${px}" cy="${py+10}" r="7" fill="#fff" stroke="#f0508c" stroke-width="2"/><text x="${px}" y="${py+13}" text-anchor="middle" style="font-size:8px">🏠</text></g>`
    : `<g class="puerta-casa"><rect x="${px-4}" y="${py-14}" width="8" height="28" rx="3" fill="#f0508c"/><circle cx="${px-9}" cy="${py}" r="6" fill="#fff" stroke="#f0508c" stroke-width="2"/><text x="${px-9}" y="${py+3}" text-anchor="middle" style="font-size:7px">🏠</text></g>`;
  const mueblesSVG = ms.map(m=>{const t=MUEBLES[m.tipo]||MUEBLES.caja, w=t.w*C, h=t.h*C, n=cosasDe(m.id).length, es=mObj&&m.id===mObj.id, apagado=objetivo&&!es;
    return `<g class="mueble${es?" objetivo":""}${apagado?" apagada":""}${selMueble===m.id?" sel":""}" data-mueble="${m.id}" transform="translate(${m.x*C} ${m.y*C})">
      ${es?`<circle cx="${w/2}" cy="${h/2}" r="${Math.max(w,h)*1.1}" fill="url(#luz)" class="halo"/>`:""}
      <g filter="url(#sombra)">${dibujoMueble(m.tipo,w,h)}</g>
      ${n?`<g class="cuenta"><circle cx="${w}" cy="0" r="7" fill="#1e1528"/><text x="${w}" y="3" text-anchor="middle">${n}</text></g>`:""}
      <rect x="-4" y="-6" width="${w+8}" height="${h+12}" fill="transparent"/>
    </g>`}).join("");
  let ruta = "";
  if(mObj && entrada){
    const t=MUEBLES[mObj.tipo], x1=abajo?px:px+6, y1=abajo?py-8:py, x2=mObj.x*C+t.w*C/2, y2=mObj.y*C+t.h*C/2;
    const cx=(x1+x2)/2+(y2<y1?-40:40), cy=(y1+y2)/2;
    const pas = hs.find(h=>h.tipo==="pasillo"), yv = abajo&&pas ? Math.max(pas.y*C+C/2, Math.min(y1-10, y2+t.h*C/2+8)) : null;
    ruta = `<path class="ruta" d="${yv!==null ? `M${x1} ${y1} V${yv} Q${x1} ${y2+t.h*C/2+4} ${x2} ${y2+t.h*C/2+4}` : `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2+t.h*C/2+4}`}" fill="none" stroke="#e5484d" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
      <g class="equis" transform="translate(${x2} ${y2})"><circle r="16" fill="none" stroke="#e5484d" stroke-width="2.5" class="onda"/><path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  return `<svg class="plano ${modo}" id="plano" viewBox="-6 -18 ${W+12} ${H+40}">${pat}
    <rect x="-6" y="-18" width="${W+12}" height="${H+40}" fill="transparent"/>
    <g filter="url(#sombra)">${habsSVG}</g><g class="dn-amb" pointer-events="none">${hs.map(h=>`<g class="${objetivo&&h!==hObj?"apagada":""}">${ambiente(h)}</g>`).join("")}</g><g pointer-events="none">${puertas(hs)}</g>${puerta}${mueblesSVG}${ruta}</svg>`;
}

/* ---------- Cosas ---------- */
const cosasDe = id => (S.cosas||[]).filter(c=>c.mueble===id);
const cosaPorId = id => (S.cosas||[]).find(c=>c.id===id);
const VACIAS = new Set("donde esta estan mi mis tu tus el la lo los las un una unos unas de del al en que hay busco buscar encuentro encontrar no se y a he dejado deje puse puesto guarde guardado guardada guardados guardadas".split(" "));
const raiz = w => w.length>3 ? w.replace(/(es|s|e)$/,"") : w;
const IGUALES = {};
["cartera billetera monedero","cascos auriculares audifonos airpods","gafas lentes anteojos","mando control","movil telefono celular","portatil ordenador notebook computador","chaqueta abrigo parka","camiseta polera","sudadera poleron","zapatillas tenis","pastillas medicinas remedios medicamentos","tiritas parches curitas","pendientes aros aretes","pintalabios labial","coche auto carro","mechero encendedor","mochila bolso","celo cinta"].forEach(l=>{ const g=l.split(" ").map(raiz); g.forEach(w=>IGUALES[w]=g[0]); });
const palabras = s => sinT(s).split(/[^a-z0-9ñ]+/).filter(w=>w&&!VACIAS.has(w)).map(raiz);
function unaErrata(a,b){ // una letra de más, de menos, cambiada o dos bailadas
  if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
const casa1 = (p,t) => p===t || (p.length>1&&t.startsWith(p)) || (IGUALES[p]&&IGUALES[p]===IGUALES[t]);
function buscar(q){
  const ps=palabras(q), l=S.cosas||[]; if(!ps.length) return [];
  const todas=(f,texto)=>l.filter(c=>{const ts=palabras(texto(c));return ps.every(p=>ts.some(t=>f(p,t)))});
  const N=c=>c.nombre, D=c=>c.nombre+" "+(c.nota||"");
  for(const [f,t] of [[casa1,N],[casa1,D],[unaErrata,N],[casa1,c=>D(c)+" "+rutaDe(c)]]){ const r=todas(f,t); if(r.length) return r; }
  return [];
}
/* «llaves en el zapatero», «el cargador está en la mesilla de Vale»: qué cosa y en qué sitios puede ser */
function frase(q){
  const m=String(q||"").trim().match(/^(.+?)\s+(?:est[aá]n?\s+)?(?:en|dentro de|encima de|sobre)\s+(.+)$/i); if(!m) return null;
  const que=m[1].replace(/^\s*(?:(?:he )?(?:dejado|dej[eé]|puse|puesto|guard[eé]|guardado)\s+)?(?:(?:el|la|los|las|mi|mis|un|una)\s+)?/i,"").replace(/\s+(?:est[aá]n?|guardad[oa]s?)$/i,"").trim();
  const ps=palabras(m[2]); if(!palabras(que).length||!ps.length) return null;
  const pares=[...muebles().map(x=>{ const h=habDe(x), tm=palabras(x.nombre+" "+MUEBLES[x.tipo].n), th=palabras(h?h.nombre+" "+HABS[h.tipo].n:"");
      const a=ps.filter(p=>tm.some(t=>casa1(p,t)||unaErrata(p,t))).length, b=ps.filter(p=>!tm.some(t=>casa1(p,t))&&th.some(t=>casa1(p,t))).length; return [x.id, a?a*2+b:b*.5]; }),
    ...FUERA_ELEGIBLES.filter(k=>k!=="x:Vale"&&k!=="x:Achi").map(k=>[k, ps.some(p=>palabras(FUERA[k][1]).some(t=>casa1(p,t)))?2:0])];
  const max=Math.max(...pares.map(p=>p[1])); if(max<=0) return null;
  const ids=pares.filter(p=>p[1]===max).map(p=>p[0]).slice(0,6);
  const sabe=palabras(sitioTxt(ids[0])), sobra=ps.some(p=>!sabe.some(t=>casa1(p,t)||unaErrata(p,t)));
  return { que:que.charAt(0).toUpperCase()+que.slice(1), ids, nota:sobra?m[2].trim():"" };
}

/* ---------- Vista ---------- */
let orden = "az", todas = false;
const fila = c => `<button class="dn-item" onclick="dnFoco('${c.id}')"><span>${esc(c.emoji||"📦")}</span><b>${esc(c.nombre)}</b><small>${esc(rutaDe(c))}${c.nota?` · ${esc(c.nota)}`:""}</small></button>`;
function peticionesHTML(){
  const otraP = yo ? otra(yo) : "Vale", l = [...(S.ayudasDonde||[])].reverse(), out = [];
  if(!yo) return "";
  l.filter(a=>sinResp(a)&&a.de!==yo).forEach(a=>{ const c=cosaIgual(a.que), sabe=c&&!sinSitio(c);
    out.push(`<div class="dn-sos"><div class="dn-sos-t"><span class="latido">🆘</span><div class="grow"><b>${esc(a.de)} busca: ${esc(a.que)}</b><small>${esc(hace(a.fecha))}${sabe?` · lo último apuntado: ${esc(rutaDe(c))}`:""}</small></div></div>
      <div class="dn-sos-b">${sabe?`<button onclick="dnSigue('${a.id}')">Sigue ahí 👍</button>`:""}<button onclick="responderAyuda('${a.id}')">${sabe?"Está en otro sitio":"Sé dónde está"}</button><button class="ghost" onclick="noLoHeVisto('${a.id}')">No lo he visto 🤷</button></div></div>`); });
  l.filter(a=>conResp(a)&&a.de===yo).forEach(a=>{
    if(a.resp.novisto){ out.push(`<div class="dn-espera"><b>🤷 ${esc(a.resp.por)} tampoco ha visto: ${esc(a.que)}</b>${a.resp.nota?`<small>💭 «${esc(a.resp.nota)}»</small>`:""}<div class="dn-acc"><button onclick="dnAparecio('${a.id}')">¡Ya apareció! 🎉</button><button class="ghost" onclick="dnFin('${a.id}')">Cerrar</button></div></div>`); return; }
    const c=cosaPorId(a.resp.cosa); if(!c) return;
    out.push(`<div class="dn-espera dn-resp"><b>${esc(c.emoji||"📍")} ${esc(c.nombre)}: ${esc(rutaDe(c))}</b><small>${c.nota?`${esc(c.nota)} · `:""}te lo dijo ${esc(a.resp.por)} ${esc(hace(a.resp.fecha))}</small><div class="dn-acc"><button onclick="dnFin('${a.id}',1)">¡Lo tengo! 🎉</button>${mueble(c.mueble)?`<button class="sec" onclick="dnFoco('${c.id}')">Ver en el plano</button>`:""}<button class="ghost" onclick="noEsta('${c.id}')">No está ahí</button></div></div>`); });
  l.filter(a=>sinResp(a)&&a.de===yo).forEach(a=>out.push(`<div class="dn-espera"><b>⏳ Le has preguntado a ${esc(otraP)}: ${esc(a.que)}</b><small>${esc(hace(a.fecha))}, aún sin respuesta</small><div class="dn-acc"><button onclick="dnAparecio('${a.id}')">¡Ya apareció! 🎉</button><button class="ghost" onclick="dnFin('${a.id}')">Ya no hace falta</button></div></div>`));
  l.filter(a=>conResp(a)&&a.de!==yo&&a.resp.novisto).forEach(a=>out.push(`<div class="dn-espera"><b>🔦 ${esc(a.de)} sigue buscando: ${esc(a.que)}</b><div class="dn-acc"><button onclick="responderAyuda('${a.id}')">Ahora sí sé dónde está</button></div></div>`));
  return out.join("");
}
function chipsHTML(){ // primero lo que más buscáis, luego lo típico
  const usadas=(S.cosas||[]).filter(c=>c.vb>0).sort((a,b)=>b.vb-a.vb).slice(0,6), ya=new Set(usadas.map(c=>c.id));
  return usadas.map(c=>`<button class="chip" onclick="dnFoco('${c.id}')">${esc(c.emoji||"📦")} ${esc(c.nombre)}</button>`).join("")
    + FAVS.filter(([n])=>!buscar(n).some(c=>ya.has(c.id))).map(([n,e])=>`<button class="chip" onclick="dnBuscar('${n}',true)">${e} ${n}</button>`).join("");
}
function listaHTML(){
  const l=[...(S.cosas||[])].sort((a,b)=>a.nombre.localeCompare(b.nombre,"es",{sensitivity:"base"}));
  if(!l.length) return `<div class="card dn-todo"><h2>Todo lo guardado</h2><div class="muted">Aún no hay nada. Escribe arriba «llaves en el zapatero» y queda apuntado.</div></div>`;
  const cab=`<div class="dn-cab"><h2>Todo lo guardado</h2><div class="dn-orden"><button class="${orden==="az"?"on":""}" aria-pressed="${orden==="az"}" onclick="dnOrden('az')">A–Z</button><button class="${orden==="sitio"?"on":""}" aria-pressed="${orden==="sitio"}" onclick="dnOrden('sitio')">Por sitio</button></div></div>`;
  if(orden==="sitio"){ const g=new Map(); l.forEach(c=>{ const m=mueble(c.mueble), h=habDe(m), k=h?HABS[h.tipo].e+" "+h.nombre:sinSitio(c)?"❔ Sin sitio apuntado":"🎒 Fuera de los muebles"; g.set(k,[...(g.get(k)||[]),c]); });
    return `<div class="card dn-todo">${cab}${[...g].map(([k,v])=>`<h3>${esc(k)}</h3><div class="dn-lista">${v.map(fila).join("")}</div>`).join("")}</div>`; }
  const n=todas?l.length:8;
  return `<div class="card dn-todo">${cab}<div class="dn-lista">${l.slice(0,n).map(fila).join("")}</div>${l.length>8?`<button class="sec dn-mas" onclick="dnTodas()">${todas?"Ver menos":`Ver las ${l.length}`}</button>`:""}</div>`;
}
V.donde = () => {
  const otraP = yo ? otra(yo) : "Vale", n=(S.cosas||[]).length;
  const salvada = (S.ayudasDonde||[]).filter(a=>a.de===yo&&a.resp&&!a.resp.novisto).length;
  const res = busca ? buscar(busca) : [], obj = foco ? cosaPorId(foco) : null;
  const mov = String(DN_RESP||"").startsWith("mover:") ? cosaPorId(DN_RESP.slice(6)) : null, queResp = mov ? mov.nombre : (ayuda(DN_RESP)||{}).que||"";
  return `
  <div class="dn-hero"><div><small>${n} ${n===1?"cosa guardada":"cosas guardadas"} · ${muebles().length} muebles</small><b>¿Dónde está…?</b>
    <span>${salvada?`${otraP} te ha salvado ${salvada} ${salvada===1?"vez":"veces"} 🦸‍♀️`:"El mapa del tesoro de casa"}</span></div><div class="dn-lupa">🔎</div></div>
  ${modo==="ver"?peticionesHTML():""}
  ${modo==="responder"?`<div class="dn-modo"><span class="grow">👆 Toca el mueble donde está <b>${esc(queResp)}</b></span><button class="ghost" onclick="dnModo('ver')">Cancelar</button></div>
  <div class="dn-chips dn-fuera"><small>¿No está en un mueble?</small>${FUERA_ELEGIBLES.map(k=>`<button class="chip" onclick="dnResponde('${k}')">${FUERA[k][0]} ${FUERA[k][1]}</button>`).join("")}</div>`:""}
  ${modo==="editar"?`<div class="dn-modo">✏️ Arrastra habitaciones y muebles. El círculo rosa cambia el tamaño. <button onclick="dnModo('ver')">Listo ✓</button></div>`:""}
  ${modo==="ver"?`<div class="dn-busca"><input id="dnBusca" placeholder="¿Qué buscas?" aria-label="¿Qué buscas?" value="${esc(busca)}" oninput="dnBuscar(this.value)" autocomplete="off" enterkeyhint="search"><small>Para apuntar algo, escríbelo tal cual: «llaves en el zapatero»</small></div>
  <div class="dn-favs">${chipsHTML()}</div>`:""}
  <div id="dnRes">${modo==="ver"?resultadosHTML(res,obj):""}</div>
  <div class="dn-casa">${planoSVG()}</div>
  ${modo==="ver"?`<div class="row" style="gap:8px;margin:10px 0 14px"><button class="sec" style="flex:1" onclick="dnModo('editar')">✏️ Editar el plano</button><button class="sec" style="flex:1" onclick="nuevaCosa()">➕ Guardar una cosa</button></div>${listaHTML()}`:""}
  ${modo==="editar"?editarHTML():""}`;
};
function resultadosHTML(res,obj){
  const otraP = yo ? otra(yo) : "Vale";
  if(obj){ const viejo=(obj.antes||[]).filter(x=>FUERA[x.m]||mueble(x.m));
    return `<div class="dn-encontrado"><span class="e">${esc(obj.emoji||"📦")}</span><div class="grow"><b>${esc(obj.nombre)}</b><small>${esc(rutaDe(obj))}${obj.nota?` · <i>${esc(obj.nota)}</i>`:""}</small>${frescura(obj)&&!sinSitio(obj)?`<small class="dn-fresca">${frescura(obj)}</small>`:""}${viejo.length?`<small class="dn-fresca">Antes: ${viejo.map(x=>esc(sitioTxt(x.m))).join(", ")}</small>`:""}</div><button class="ghost dn-x" aria-label="Cerrar" onclick="dnFoco(null)">✕</button>
     <div class="dn-acc">${sinSitio(obj)?`<button onclick="moverCosa('${obj.id}')">Decir dónde está</button>`:`<button onclick="loEncontre('${obj.id}')">¡Lo encontré! +5⭐</button><button class="sec" onclick="noEsta('${obj.id}')">No está ahí</button>`}<button class="ghost" onclick="editarCosa('${obj.id}')">✏️ Editar</button></div></div>`; }
  if(!busca.trim()) return "";
  const f=frase(busca);
  if(f) return `<div class="dn-nada"><b>${emojiObjeto(f.que)} ¿Apunto «${esc(f.que)}» aquí?</b><div class="dn-acc">${f.ids.map((id,k)=>`<button class="${k?"sec":""}" onclick="dnApunta('${id}')">📍 ${esc(sitioTxt(id))}</button>`).join("")}</div></div>`;
  if(!res.length) return `<div class="dn-nada"><b>No tengo apuntado dónde está «${esc(busca)}»</b><div class="dn-acc"><button onclick="pedirAyudaDonde()">🆘 ¡${esc(otraP)}, ayuda!</button><button class="sec" onclick="dnGuardaBusca()">Ya sé dónde, lo guardo</button></div></div>`;
  return `<div class="dn-lista">${res.map(fila).join("")}</div>`;
}
function editarHTML(){
  return `<div class="card dn-paleta"><h2>Añadir habitación</h2><div class="dn-chips">${Object.entries(HABS).map(([k,t])=>`<button class="chip" onclick="nuevaHab('${k}')">${t.e} ${t.n}</button>`).join("")}</div>
   <h2 style="margin-top:14px">Añadir mueble</h2><div class="dn-chips">${Object.entries(MUEBLES).map(([k,t])=>`<button class="chip mini-mueble" onclick="nuevoMueble('${k}')"><svg viewBox="-4 -16 ${t.w*C+8} ${t.h*C+20}" width="30" height="24">${dibujoMueble(k,t.w*C,t.h*C)}</svg>${t.n}</button>`).join("")}</div>
   <div class="muted" style="margin-top:10px">Toca una habitación o un mueble (sin arrastrar) para cambiarle el nombre o quitarlo.</div></div>`;
}

/* ---------- Acciones ---------- */
let DN_RESP = null;
window.dnModo = m => { modo=m; selMueble=null; if(m!=="responder") DN_RESP=null; if(m==="editar"){foco=null;busca=""} pintar(); };
const cosaIgual = que => { const k=palabras(que).sort().join(" "), l=S.cosas||[]; return l.find(c=>sinT(c.nombre).trim()===sinT(que).trim()) || (k&&l.find(c=>palabras(c.nombre).sort().join(" ")===k)) || null; };
window.dnOrden = o => { orden=o; pintar(); };
window.dnTodas = () => { todas=!todas; pintar(); };
window.dnGuardaBusca = () => nuevaCosa(busca.trim());
window.dnApunta = mId => { const f=frase(busca); if(!f) return; let c=cosaIgual(f.que);
  if(!c){ c={id:uid(),nombre:f.que,emoji:emojiObjeto(f.que),mueble:mId,nota:""}; S.cosas=S.cosas||[]; S.cosas.push(c); }
  ponEn(c,mId,f.nota); busca=""; foco=c.id; const i=$("#dnBusca"); if(i) i.blur(); guardar(); toast(`📍 ${esc(c.nombre)}: ${esc(rutaDe(c))}`); };
window.dnBuscar = (q,ya) => { busca=q; const r=frase(q)?[]:buscar(q); foco = r.length===1 ? r[0].id : null;
  if(ya){pintar();return} const d=$("#dnRes"); if(d) d.innerHTML=resultadosHTML(r,foco?cosaPorId(foco):null); const p=$("#plano"); if(p) p.outerHTML=planoSVG(); conectarPlano(); };
window.dnFoco = id => { foco=id; if(!id) busca=""; modo="ver"; DN_RESP=null; pintar(); if(id) setTimeout(()=>{const o=document.querySelector(".dn-encontrado");o&&o.scrollIntoView({block:"start",behavior:"smooth"})},60); };
window.loEncontre = id => { const c=cosaPorId(id); if(!c) return; c.vb=(c.vb||0)+1; c.fecha=hoy(); c.por=yo; ayudas().forEach(a=>{ if(a.de===yo&&!a.fin&&(a.resp?a.resp.cosa===id:cosaIgual(a.que)===c)) a.fin=1; }); const k=id+"|"+hoy();
  S.encontradas=S.encontradas||[]; const ya=S.encontradas.some(x=>x.k===k&&x.quien===yo);
  if(!ya){S.encontradas.push({id:uid(),k,quien:yo,fecha:hoy()});darPuntos(yo,5,`Encontró ${c.nombre} sin preguntar 🕵️‍♀️`,"encontrado")}
  foco=null;busca="";guardar();toast(ya?"¡Bien! 🎉":"🕵️‍♀️ ¡Encontrado sin preguntar! +5⭐");typeof confeti==="function"&&confeti(); };
window.noEsta = id => { const c=cosaPorId(id); if(!c) return; const viejo=(c.antes||[]).filter(x=>FUERA[x.m]||mueble(x.m));
  abrir(`<div class="focus"><div style="font-size:2.4rem">${esc(c.emoji||"📦")}</div><div class="task">¿No está en ${esc(rutaDe(c))}?</div>
  ${viejo.length?`<div class="muted" style="margin-top:8px">Mira donde estaba antes: <b>${viejo.map(x=>esc(sitioTxt(x.m)+(x.n?` (${x.n})`:""))).join(", ")}</b></div>`:""}
  <div class="row" style="justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap"><button onclick="cerrar();moverCosa('${id}')">Ya sé dónde está ahora</button><button class="sec" onclick="cerrar();pedirAyudaDonde('${id}')">🆘 Pedir ayuda</button></div></div>`); };
window.moverCosa = id => { modo="responder"; DN_RESP="mover:"+id; foco=null; busca=""; pintar(); scrollTo(0,0); };

/* «¡Vale, ayuda!» */
window.pedirAyudaDonde = id => {
  const c=id?cosaPorId(id):null, que=c?c.nombre:busca.trim(); if(!que) return;
  if(!yo){ elegirPersona(); return; }
  if(c) c.vb=(c.vb||0)+1;
  // si ya se lo habías preguntado, se renueva esa petición en vez de abrir otra
  ayudas().filter(x=>x.de===yo&&!x.fin&&(sinT(x.que)===sinT(que)||(c&&((x.resp||{}).cosa===c.id||cosaIgual(x.que)===c)))).forEach(x=>x.fin=1);
  ayudas().push({id:uid(),de:yo,que,fecha:new Date().toISOString(),resp:null});
  busca=""; foco=null; const i=$("#dnBusca"); if(i) i.blur(); guardar();
  if(window.avisarA) avisarA(otra(yo),`🆘 ${yo} no encuentra: ${que}`,"Toca y dile dónde está, queda guardado","./?v=donde","donde-"+sinT(que));
  toast(`🆘 Se lo he preguntado a ${otra(yo)}`);
};
/* Cerrar una petición; «¡Lo tengo!» confirma además que el sitio era bueno */
window.dnFin = (id,ok) => { const a=ayuda(id); if(!a) return; a.fin=1; a.visto=1; const c=ok&&a.resp&&cosaPorId(a.resp.cosa); if(c){ c.vb=(c.vb||0)+1; c.fecha=hoy(); } guardar(); if(ok){ toast("🎉 ¡Encontrado!"); typeof confeti==="function"&&confeti(); } };
/* «¡Ya apareció!»: se cierra y se apunta el sitio en el momento */
window.dnAparecio = id => { const a=ayuda(id); if(!a) return; a.fin=1; a.visto=1; guardar(); const c=cosaIgual(a.que); if(c) moverCosa(c.id); else nuevaCosa(a.que.charAt(0).toUpperCase()+a.que.slice(1)); };
window.dnSigue = id => { const a=ayuda(id), c=a&&cosaIgual(a.que); if(!c) return; contesta(a,c.mueble,""); };
window.dnResponde = mId => guardarRespuesta(mId);
window.responderAyuda = id => { modo="responder"; DN_RESP=id; foco=null; busca=""; pintar(); scrollTo(0,0); };
function guardarRespuesta(mId){
  if(String(DN_RESP).startsWith("mover:")){const c=cosaPorId(DN_RESP.slice(6));if(c){ponEn(c,mId);ayudas().forEach(a=>{if(a.de===yo&&!a.fin&&(a.resp?a.resp.cosa===c.id:cosaIgual(a.que)===c))a.fin=1})}modo="ver";DN_RESP=null;foco=c?c.id:null;guardar();if(c)toast(`📍 ${esc(c.nombre)}: ${esc(rutaDe(c))}`);return}
  const a=(S.ayudasDonde||[]).find(x=>x.id===DN_RESP); if(!a) return;
  abrir(`<h3 style="margin-top:0">${emojiObjeto(a.que)} ${esc(a.que)}</h3><div class="muted">${esc(sitioTxt(mId))}</div>
    <label>¿Dónde exactamente? (opcional)</label><input id="dnNota" placeholder="cajón de arriba, a la izquierda">
    <div class="row" style="margin-top:12px;gap:8px"><button class="sec" onclick="cerrar()">Cancelar</button><button style="flex:1" onclick="enviarRespuestaDonde('${mId}')">Decírselo a ${esc(a.de)} 💌</button></div>`,d=>setTimeout(()=>d.querySelector("#dnNota").focus(),50));
}
window.enviarRespuestaDonde = mId => { const a=ayuda(DN_RESP); if(!a) return; const nota=$("#dnNota").value.trim(); cerrar(); contesta(a,mId,nota); };
function contesta(a,mId,nota){
  let c=cosaIgual(a.que); S.cosas=S.cosas||[];
  if(!c){ c={id:uid(),nombre:a.que.charAt(0).toUpperCase()+a.que.slice(1),emoji:emojiObjeto(a.que),mueble:mId,nota:""}; S.cosas.push(c); }
  ponEn(c,mId,nota);
  a.resp={por:yo,cosa:c.id,fecha:new Date().toISOString()}; a.visto=0;
  darPuntos(yo,3,`Salvó a ${a.de}: ${a.que} 🦸‍♀️`,"ayuda");
  modo="ver"; DN_RESP=null; guardar();
  if(window.avisarA) avisarA(a.de,`📍 ${a.que}: ${rutaDe(c)}`,c.nota||`${yo} te lo ha dejado apuntado`,"./?v=donde","donde-"+sinT(a.que));
  toast(`💌 Se lo dije a ${esc(a.de)} y quedó guardado`);
}

/* «No lo he visto» (idea de Vale): la otra contesta aunque no sepa dónde está */
window.noLoHeVisto = id => { const a=(S.ayudasDonde||[]).find(x=>x.id===id); if(!a) return;
  abrir(`<h3 style="margin-top:0">🤷 ${esc(a.que)}</h3><div class="muted">Le digo a ${esc(a.de)} que no lo has visto.</div>
    <label>¿Alguna pista? (opcional)</label><input id="dnPista" placeholder="Quizás en el coche, o en la mochila…">
    <div class="row" style="margin-top:12px;gap:8px"><button class="sec" onclick="cerrar()">Cancelar</button><button style="flex:1" onclick="enviarNoVisto('${id}')">Enviar a ${esc(a.de)} 💌</button></div>`,d=>setTimeout(()=>d.querySelector("#dnPista").focus(),50)); };
window.enviarNoVisto = id => { const a=(S.ayudasDonde||[]).find(x=>x.id===id); if(!a) return; const nota=($("#dnPista")||{}).value?.trim()||"";
  a.resp={por:yo,novisto:true,nota,fecha:new Date().toISOString()}; a.visto=0; cerrar(); guardar();
  if(window.avisarA) avisarA(a.de,`🤷 ${yo} no ha visto: ${a.que}`,nota?`Pista: ${nota}`:"Tendréis que buscarlo juntas 🔦","./?v=donde","donde-"+sinT(a.que));
  toast(`💌 Le he dicho a ${a.de} que no lo has visto`); };

/* Abrir un mueble (la cajita) */
window.abrirMueble = id => {
  const m=mueble(id); if(!m) return; const t=MUEBLES[m.tipo], w=t.w*C*2.2, h=t.h*C*2.2, cs=cosasDe(id), hb=habDe(m);
  const sale=cs.slice(0,6).map((c,k)=>`<text x="${w*(k+1)/(Math.min(cs.length,6)+1)}" y="${h*.55}" text-anchor="middle" class="sale" style="--k:${k}">${c.emoji}</text>`).join("");
  abrir(`<div class="dn-cajita"><div class="dn-dibujo abriendo"><svg viewBox="-10 -36 ${w+20} ${h+46}"><g transform="scale(2.2)">${dibujoMueble(m.tipo,t.w*C,t.h*C)}</g>${sale}</svg></div>
    <div class="dn-tit"><b>${esc(m.nombre)}</b><small>${hb?HABS[hb.tipo].e+" "+esc(hb.nombre):""}</small></div>
    <div class="dn-cosas">${cs.length?cs.map(c=>`<button class="dn-cosa" onclick="editarCosa('${c.id}')"><span>${c.emoji}</span><div class="grow"><b>${esc(c.nombre)}</b>${c.nota?`<small>${esc(c.nota)}</small>`:""}</div><i>✏️</i></button>`).join(""):`<div class="muted" style="text-align:center;padding:10px">Aún está vacío. ¿Qué guardáis aquí?</div>`}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="sec" onclick="cerrar()">Cerrar</button><button style="flex:1" onclick="nuevaCosa('', '${id}')">➕ Guardar algo aquí</button></div></div>`);
};
window.nuevaCosa = (nombre="", mId="") => editarCosa(null, nombre, mId);
window.editarCosa = (id, nombre="", mId="") => {
  const c = id ? cosaPorId(id) : {nombre, emoji:emojiObjeto(nombre), mueble:mId||(selMueble||""), nota:""};
  const opts = habs().map(h=>{const ms=muebles().filter(m=>habDe(m)===h);return ms.length?`<optgroup label="${HABS[h.tipo].e} ${esc(h.nombre)}">${ms.map(m=>`<option value="${m.id}"${m.id===c.mueble?" selected":""}>${esc(m.nombre)}</option>`).join("")}</optgroup>`:""}).join("");
  abrir(`<h3 style="margin-top:0">${id?"Editar":"Guardar"} una cosa</h3>
    <div class="row" style="gap:8px"><button type="button" class="emo-actual" id="dnEmo" onclick="this.nextElementSibling.focus()">${c.emoji}</button><input id="dnNom" placeholder="Cargador del móvil" value="${esc(c.nombre)}" oninput="document.getElementById('dnEmo').textContent=emojiObjeto(this.value)" style="flex:1"></div>
    <label>¿Dónde está?</label><select id="dnMue">${opts}<optgroup label="🎒 Fuera de los muebles">${Object.keys(FUERA).map(k=>`<option value="${k}"${k===c.mueble||(k==="x:nada"&&id&&sinSitio(c))?" selected":""}>${FUERA[k][1]}</option>`).join("")}</optgroup></select>
    <label>¿Dónde exactamente? (opcional)</label><input id="dnNot" placeholder="cajón de arriba, izquierda" value="${esc(c.nota||"")}">
    <div class="row" style="margin-top:12px;gap:8px">${id?`<button class="sec" onclick="S.cosas=S.cosas.filter(x=>x.id!=='${id}');guardar();cerrar();pintar()">🗑️</button>`:""}<button class="sec" onclick="cerrar()">Cancelar</button><button style="flex:1" onclick="guardarCosa('${id||""}')">Guardar 📍</button></div>`,
    d=>setTimeout(()=>{const n=d.querySelector("#dnNom");!n.value&&n.focus()},50));
};
window.emojiObjeto = emojiObjeto;
window.guardarCosa = id => {
  const nombre=$("#dnNom").value.trim(); if(!nombre){toast("Ponle un nombre 🙂");return}
  const mId=$("#dnMue").value, nota=$("#dnNot").value.trim(); S.cosas=S.cosas||[];
  let c=id?cosaPorId(id):cosaIgual(nombre); // si ya existe con ese nombre, se mueve en vez de duplicarla
  if(!c){ c={id:uid(),mueble:mId}; S.cosas.push(c); }
  c.nombre=nombre; c.emoji=$("#dnEmo").textContent; ponEn(c,mId); c.nota=nota;
  busca=""; foco=null; cerrar(); guardar(); toast(`📍 ${esc(nombre)}: ${esc(rutaDe(c))}`);
};

/* Editar plano */
window.nuevaHab = t => { const hs=habs(); let y=0; hs.forEach(h=>y=Math.max(y,h.y+h.h)); if(y>FILAS-3) y=0;
  hs.push({id:uid(),tipo:t,nombre:HABS[t].n,x:0,y:Math.min(y,FILAS-3),w:4,h:3}); guardar(); pintar(); toast("Arrástrala a su sitio 👆"); };
window.nuevoMueble = t => { const h=habs()[0]; muebles().push({id:uid(),tipo:t,nombre:MUEBLES[t].n,x:(h?h.x:0)+.6,y:(h?h.y:0)+.8}); guardar(); pintar(); toast("Arrástralo a su sitio 👆"); };
function editarHab(id){ const h=habs().find(x=>x.id===id); if(!h) return;
  abrir(`<h3 style="margin-top:0">${HABS[h.tipo].e} Habitación</h3><label>Nombre</label><input id="dnHn" value="${esc(h.nombre)}">
   <label>Tipo</label><select id="dnHt">${Object.entries(HABS).map(([k,t])=>`<option value="${k}"${k===h.tipo?" selected":""}>${t.e} ${t.n}</option>`).join("")}</select>
   <div class="row" style="margin-top:12px;gap:8px"><button class="sec" onclick="S.casaHabs=S.casaHabs.filter(x=>x.id!=='${id}');guardar();cerrar();pintar()">🗑️ Quitar</button><button style="flex:1" onclick="(()=>{const h=S.casaHabs.find(x=>x.id==='${id}');h.nombre=$('#dnHn').value.trim()||h.nombre;h.tipo=$('#dnHt').value;guardar();cerrar();pintar()})()">Guardar</button></div>`); }
function editarMuebleDatos(id){ const m=mueble(id); if(!m) return;
  abrir(`<h3 style="margin-top:0">${esc(MUEBLES[m.tipo].n)}</h3><label>Nombre</label><input id="dnMn" value="${esc(m.nombre)}" placeholder="Mesilla de Achi">
   <div class="row" style="margin-top:12px;gap:8px"><button class="sec" onclick="S.casaMuebles=S.casaMuebles.filter(x=>x.id!=='${id}');(S.cosas||[]).forEach(c=>{if(c.mueble==='${id}'){c.mueble='x:nada';c.nota=''}});cerrar();guardar()">🗑️ Quitar</button><button style="flex:1" onclick="(()=>{const m=S.casaMuebles.find(x=>x.id==='${id}');m.nombre=$('#dnMn').value.trim()||m.nombre;guardar();cerrar();pintar()})()">Guardar</button></div>`); }

/* Gestos sobre el plano: tocar / arrastrar / redimensionar */
function conectarPlano(){
  const svg=$("#plano"); if(!svg||svg.dataset.ok) return; svg.dataset.ok=1;
  const pt=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  let drag=null;
  svg.addEventListener("pointerdown",e=>{
    const res=e.target.closest("[data-res]"), mu=e.target.closest("[data-mueble]"), hb=e.target.closest("[data-hab]");
    const p=pt(e);
    if(modo!=="editar"){ drag={tap:true,mu:mu&&mu.dataset.mueble,x0:e.clientX,y0:e.clientY}; return; }
    if(res){const h=habs().find(x=>x.id===res.dataset.res);drag={tipo:"res",o:h,w0:h.w,h0:h.h,p0:p};}
    else if(mu){const m=mueble(mu.dataset.mueble);drag={tipo:"mue",o:m,x0:m.x,y0:m.y,p0:p,el:mu};}
    else if(hb){const h=habs().find(x=>x.id===hb.dataset.hab);drag={tipo:"hab",o:h,x0:h.x,y0:h.y,p0:p,el:hb,dentro:muebles().filter(m=>habDe(m)===h).map(m=>[m,m.x,m.y])};}
    if(drag){drag.mov=false;svg.setPointerCapture(e.pointerId);e.preventDefault()}
  });
  svg.addEventListener("pointermove",e=>{
    if(!drag||drag.tap) return; const p=pt(e), dx=(p.x-drag.p0.x)/C, dy=(p.y-drag.p0.y)/C;
    if(Math.abs(dx)+Math.abs(dy)>.15) drag.mov=true; if(!drag.mov) return;
    const r=v=>Math.round(v*2)/2;
    if(drag.tipo==="res"){drag.o.w=Math.max(2,Math.min(COLS-drag.o.x,Math.round(drag.w0+dx)));drag.o.h=Math.max(2,Math.min(FILAS-drag.o.y,Math.round(drag.h0+dy)));}
    if(drag.tipo==="hab"){const nx=Math.max(0,Math.min(COLS-drag.o.w,Math.round(drag.x0+dx))),ny=Math.max(0,Math.min(FILAS-drag.o.h,Math.round(drag.y0+dy)));drag.dentro.forEach(([m,x,y])=>{m.x=x+(nx-drag.x0);m.y=y+(ny-drag.y0)});drag.o.x=nx;drag.o.y=ny;}
    if(drag.tipo==="mue"){const t=MUEBLES[drag.o.tipo];drag.o.x=Math.max(0,Math.min(COLS-t.w,r(drag.x0+dx)));drag.o.y=Math.max(0,Math.min(FILAS-t.h,r(drag.y0+dy)));}
    const t=document.createElement("div");t.innerHTML=planoSVG();svg.innerHTML=t.firstElementChild.innerHTML;
  });
  const fin=e=>{
    if(!drag) return; const d=drag; drag=null;
    if(d.tap){ if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<8&&d.mu){ if(modo==="responder") guardarRespuesta(d.mu); else abrirMueble(d.mu);} return; }
    if(!d.mov){ if(d.tipo==="mue") editarMuebleDatos(d.o.id); else if(d.tipo==="hab") editarHab(d.o.id); return; }
    guardar();
  };
  svg.addEventListener("pointerup",fin); svg.addEventListener("pointercancel",()=>{drag=null});
}
window.conectarPlano = conectarPlano;
/* Tras cada pintado, conectar gestos */
let enSeccion = false;
document.addEventListener("visibilitychange",()=>{ try{ if(vista==="donde"&&document.visibilityState==="visible"){ quitarPush(); darPorVistas(); } }catch(e){} });
new MutationObserver(()=>{ try{ if(vista==="donde"){ conectarPlano(); if(!enSeccion){ enSeccion=true; quitarPush(); } darPorVistas(); } else enSeccion=false; }catch(e){} }).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- Integración ---------- */
window.DN_RESP_get = () => DN_RESP;
/* La ✕ del aviso de Inicio: lo quita de ahí; en la sección sigue */
window.dnCalla = id => { const a=ayuda(id); if(!a) return; if(a.de===yo) a.visto=1; else a.callado={...(a.callado||{}),[yo]:1}; guardar(); };
(function(){ const b=window.avisosSuaves; window.avisosSuaves=function(){ const a=b?b():[];
  if(!yo) return a; const l=[...(S.ayudasDonde||[])].reverse();
  const p=l.filter(x=>sinResp(x)&&x.de!==yo&&!(x.callado||{})[yo]&&edad(x.fecha)<3); if(p.length) a.unshift(["🆘",`${p[0].de} no encuentra: ${p[0].que}. ¿Le dices dónde está?`,"ir('donde')",`dnCalla('${p[0].id}')`]);
  const r=l.find(x=>conResp(x)&&x.de===yo&&!x.visto), c=r&&!r.resp.novisto&&cosaPorId(r.resp.cosa);
  if(r&&(c||r.resp.novisto)) a.unshift([c?"📍":"🤷",c?`${c.nombre}: ${rutaDe(c)}${c.nota?" · "+c.nota:""}`:`${r.resp.por} tampoco ha visto: ${r.que}`,"ir('donde')",`dnCalla('${r.id}')`]);
  return a; }; })();
(function(){ const b=V.mas; V.mas=()=>b().replace('<div class="grid2">',`<div class="grid2"><button class="tile tile-donde" onclick="ir('donde')"><span>🗝️</span><b>¿Dónde está…?</b><small>${(S.cosas||[]).length} cosas en el plano</small></button>`); })();

/* ---------- Estilos ---------- */
const st=document.createElement("style");st.textContent=`
#app:has(>.dn-hero){overflow-x:clip}.dn-encontrado{scroll-margin-top:72px}
.dn-sos-t{display:flex;align-items:center;gap:10px}.dn-sos-b{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.dn-sos-b button{padding:9px 12px;font-size:.86rem;flex:1 1 auto}
.dn-busca small{display:block;color:var(--muted);font-size:.78rem;padding:6px 4px 0}
.dn-espera b,.dn-espera small{display:block}.dn-espera small{color:var(--ink2);margin-top:2px}.dn-espera .dn-acc{margin-top:10px}.dn-resp{border:2px solid #ffd36b}
.dn-fresca{opacity:.8;font-size:.76rem;margin-top:2px}.dn-x{align-self:flex-start;padding:6px 10px;min-width:36px;min-height:36px}
.dn-fuera{align-items:center}.dn-fuera small{flex-basis:100%;color:var(--ink2)}
.dn-cab{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.dn-cab h2{margin:0}
.dn-orden{display:flex;gap:4px}.dn-orden button{background:transparent;color:var(--ink2);box-shadow:none;padding:7px 12px;font-size:.82rem;border-radius:999px;border:1.5px solid var(--line)}.dn-orden button.on{background:#7c5cff;color:#fff;border-color:#7c5cff}
.dn-todo h3{font-size:.86rem;margin:14px 0 4px;color:var(--ink2)}.dn-mas{width:100%;margin-top:8px}
.dn-hero{display:flex;align-items:center;gap:12px;padding:18px;border-radius:24px;background:radial-gradient(120% 140% at 0% 0%,#3b2a55,#1e1528);color:#fff;margin-bottom:12px;position:relative;overflow:hidden}
.dn-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle 80px at calc(100% - 50px) calc(100% - 40px),#ffd36b55,transparent 70%)}
.dn-hero>div:first-child{flex:1;z-index:1}.dn-hero small{display:block;font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;opacity:.7;font-weight:700}
.dn-hero b{display:block;font-family:"Instrument Serif",serif;font-weight:400;font-size:2.1rem;line-height:1.05;margin:2px 0}
.dn-hero span{font-family:Caveat,cursive;font-size:1.2rem;color:#ffd36b}
.dn-lupa{font-size:2.6rem;z-index:1;animation:dn-lupa 3s ease-in-out infinite}@keyframes dn-lupa{50%{transform:rotate(-14deg) translate(-4px,-3px)}}
.dn-busca input{font-size:1.05rem;padding:14px 16px;border-radius:16px;box-shadow:var(--sombra)}
.dn-favs,.dn-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 0 4px;scrollbar-width:none;flex-wrap:nowrap}.dn-chips{flex-wrap:wrap}.dn-favs::-webkit-scrollbar{display:none}
.dn-favs .chip,.dn-chips .chip{flex:0 0 auto;background:#fff;color:var(--ink);border:1.5px solid #f1ecf5;box-shadow:none;padding:7px 12px;font-size:.84rem;border-radius:999px;display:flex;align-items:center;gap:6px}
.dn-casa{background:#fffaf4;border-radius:24px;padding:10px;box-shadow:var(--sombra);border:1px solid #f1ecf5;margin-top:8px;touch-action:pan-y pinch-zoom}
.plano{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}
.plano.editar{touch-action:none}.plano.editar .hab,.plano.editar .mueble{cursor:grab}
.hab-n{font:700 10px "Plus Jakarta Sans",system-ui;fill:#3b2a55}
.hab,.mueble{transition:opacity .4s,filter .4s}.apagada{opacity:.28;filter:grayscale(.6)}
.mueble{cursor:pointer}.mueble.sel{filter:drop-shadow(0 0 4px #f0508c)}
.mueble .cuenta text{font:800 8px "Plus Jakarta Sans",system-ui;fill:#fff}
.mueble.objetivo>g[filter]{animation:dn-parpadea 1s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes dn-parpadea{50%{transform:scale(1.12);filter:drop-shadow(0 0 8px #ffd36b)}}
.halo{animation:dn-halo 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes dn-halo{50%{opacity:.55;transform:scale(1.2)}}
.hab.brilla>rect:first-child{filter:drop-shadow(0 0 10px #ffd36b)}
.ruta{animation:dn-ruta 1.2s linear infinite}@keyframes dn-ruta{to{stroke-dashoffset:-18}}
.equis .onda{animation:dn-onda 1.4s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes dn-onda{from{transform:scale(.4);opacity:1}to{transform:scale(1.6);opacity:0}}
.plano.responder .mueble{animation:dn-respira-m 1.2s ease-in-out infinite}@keyframes dn-respira-m{50%{opacity:.6}}
.dn-encontrado{display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:#fff;border-radius:20px;padding:12px 14px;box-shadow:0 10px 30px #f0508c22;border:2px solid #ffd36b;margin-top:6px}
.dn-encontrado .e{font-size:2.2rem}.dn-encontrado b{font-family:Fredoka,system-ui;font-size:1.15rem}.dn-encontrado small{display:block;color:var(--ink2)}
.dn-acc{display:flex;gap:6px;flex-basis:100%;flex-wrap:wrap}.dn-acc button{padding:9px 12px;font-size:.86rem}
.dn-lista{display:flex;flex-direction:column;gap:6px;margin-top:6px}.dn-nada .dn-acc{margin-top:8px}
.dn-item{display:grid;grid-template-columns:34px 1fr;text-align:left;background:#fff;color:var(--ink);border:1px solid var(--line);box-shadow:none;padding:10px 12px;border-radius:14px;align-items:center}
.dn-item span{grid-row:span 2;font-size:1.5rem}.dn-item small{color:var(--muted);font-weight:500}
.dn-nada{background:#fff;border-radius:18px;padding:14px;border:1px dashed #e0d4ee;margin-top:6px}
.dn-sos{background:linear-gradient(135deg,#ff7a8a,#f0508c);color:#fff;border-radius:18px;padding:12px 14px;margin-bottom:10px}
.dn-sos b{display:block}.dn-sos small{opacity:.85}.dn-sos button{background:#fff;color:#c43a6f;box-shadow:none}.dn-sos .latido{font-size:1.6rem}
.dn-espera{background:#f6f2f9;border-radius:14px;padding:10px 12px;font-size:.88rem;margin-bottom:10px}
.dn-modo{background:#1e1528;color:#fff;border-radius:14px;padding:10px 12px;font-size:.88rem;margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.dn-modo button{margin-left:auto;padding:6px 12px}
.dn-modo .ghost{color:#fff}
.dn-paleta{margin-top:12px}.mini-mueble svg{display:block}
.dn-cajita{text-align:center}.dn-dibujo{max-width:220px;margin:0 auto;perspective:600px}.dn-dibujo svg{width:100%;height:auto;overflow:visible}
.dn-dibujo .puerta{transform-box:fill-box;animation:dn-abre-i .9s cubic-bezier(.3,1.4,.5,1) .15s forwards}
.dn-dibujo .puerta.pi{transform-origin:0 50%}.dn-dibujo .puerta.pd{transform-origin:100% 50%;animation-name:dn-abre-d}
@keyframes dn-abre-i{to{transform:perspective(200px) rotateY(-70deg)}}@keyframes dn-abre-d{to{transform:perspective(200px) rotateY(70deg)}}
.dn-dibujo .cajon{transform-box:fill-box;animation:dn-cajon .7s cubic-bezier(.3,1.5,.5,1) calc(.15s + var(--i,0)*.12s) forwards}@keyframes dn-cajon{to{transform:translate(0,3px) scale(1.12,1.06)}}
.dn-dibujo .tapa{transform-box:fill-box;transform-origin:0 100%;animation:dn-tapa .8s cubic-bezier(.3,1.5,.5,1) .15s forwards}@keyframes dn-tapa{to{transform:rotate(-28deg) translate(-2px,-4px)}}
.dn-dibujo .sale{font-size:22px;opacity:0;animation:dn-sale .6s cubic-bezier(.3,1.6,.5,1) calc(.7s + var(--k)*.12s) forwards}@keyframes dn-sale{from{opacity:0;transform:translateY(10px) scale(.4)}to{opacity:1;transform:translateY(-8px) scale(1)}}
.dn-tit b{display:block;font-family:Fredoka,system-ui;font-size:1.3rem;font-weight:600;margin-top:4px}.dn-tit small{color:var(--muted)}
.dn-cosas{margin-top:12px;display:flex;flex-direction:column;gap:6px;text-align:left;max-height:40vh;overflow:auto}
.dn-cosa{display:flex;align-items:center;gap:10px;background:#faf7fc;color:var(--ink);box-shadow:none;border-radius:14px;padding:10px 12px;text-align:left;animation:dn-sube .4s ease both}
.dn-cosa span{font-size:1.5rem}.dn-cosa small{display:block;color:var(--muted);font-weight:500}.dn-cosa i{font-style:normal;opacity:.5}
@keyframes dn-sube{from{opacity:0;transform:translateY(8px)}}
.tile-donde{background:linear-gradient(135deg,#3b2a55,#1e1528)!important;color:#fff!important}.tile-donde small{color:#ffffffb0!important}
`;document.head.appendChild(st);
})();
