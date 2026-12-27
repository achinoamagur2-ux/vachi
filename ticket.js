/* =====================================================================
   Vachi · Escanear el ticket del súper
   1) Foto del ticket → la IA del servidor de Vachi (Cloudflare Workers AI,
      gratis) lo convierte en productos con nombres normales.
   2) Si no hay servidor o falla → lectura en el propio móvil (Tesseract)
      + limpieza inteligente de líneas y abreviaturas.
   3) Pantalla para revisar y corregir antes de meterlo en la nevera.
   ===================================================================== */
(function(){
const sinT = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const SERV = () => ((window.VYA_CONFIG||{}).push||"").replace(/\/$/,"");
const HOGAR = () => (window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi";
let TK = [], TK_INFO = {};

/* ---------- Imagen ---------- */
function cargarImagen(file){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{ok(im)};im.onerror=ko;im.src=u})}
function lienzo(im,max){const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c}
/* Para leer en el móvil: gris, contraste estirado y más tamaño */
function paraOCR(im){
  const ancho=Math.min(2200,Math.max(1400,im.width)),k=ancho/im.width;
  const c=document.createElement("canvas");c.width=ancho;c.height=Math.round(im.height*k);
  const x=c.getContext("2d");x.drawImage(im,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data;const hist=new Uint32Array(256);
  for(let i=0;i<p.length;i+=4){const g=(p[i]*.299+p[i+1]*.587+p[i+2]*.114)|0;p[i]=g;hist[g]++}
  let tot=p.length/4,acc=0,lo=0,hi=255;for(let i=0;i<256;i++){acc+=hist[i];if(acc>tot*.02){lo=i;break}}acc=0;for(let i=255;i>=0;i--){acc+=hist[i];if(acc>tot*.02){hi=i;break}}
  const r=Math.max(1,hi-lo);for(let i=0;i<p.length;i+=4){let g=(p[i]-lo)*255/r;g=g<0?0:g>255?255:g;g=g<110?g*.55:Math.min(255,g*1.15);p[i]=p[i+1]=p[i+2]=g}
  x.putImageData(d,0,0);return c;
}

/* ---------- Limpieza de líneas (respaldo sin IA) ---------- */
const ABREV={
 "semi desn":"semidesnatada","semi desnat":"semidesnatada","pech pollo":"pechuga de pollo","pech poll":"pechuga de pollo","liq":"líquido","liquid":"líquido","tom frit":"tomate frito",
 "lech":"leche","lch":"leche","semi":"semidesnatada","semid":"semidesnatada","desn":"desnatada","desnat":"desnatada","ent":"entera","s/lact":"sin lactosa","slact":"sin lactosa","sin lact":"sin lactosa",
 "yog":"yogur","yogs":"yogures","nat":"natural","grieg":"griego","grie":"griego","qso":"queso","qeso":"queso","rall":"rallado","lonch":"lonchas","lonc":"lonchas","fresc":"fresco","tierno":"tierno","semic":"semicurado","cur":"curado",
 "mant":"mantequilla","mantq":"mantequilla","marg":"margarina","huev":"huevos","hvos":"huevos","hue":"huevos","doc":"docena",
 "poll":"pollo","pech":"pechuga","fil":"fileteada","filet":"fileteada","muslo":"muslos","tern":"ternera","cerd":"cerdo","pic":"picada","picad":"picada","hamb":"hamburguesa","burg":"hamburguesa","salch":"salchichas","chor":"chorizo","jam":"jamón","jamon":"jamón","serr":"serrano","coc":"cocido","pav":"pavo","bac":"bacon",
 "salm":"salmón","merl":"merluza","bacal":"bacalao","atun":"atún","gamb":"gambas","lang":"langostinos","mejill":"mejillones",
 "tom":"tomate","tomat":"tomate","cherr":"cherry","lech.":"lechuga","lechug":"lechuga","ceb":"cebolla","ceboll":"cebolla","zanah":"zanahoria","zan":"zanahoria","pat":"patata","patat":"patatas","pim":"pimiento","pimi":"pimiento","calab":"calabacín","berenj":"berenjena","brocol":"brócoli","champ":"champiñón","champi":"champiñón","pep":"pepino","esp":"espinacas","espin":"espinacas",
 "manz":"manzana","plat":"plátano","platan":"plátano","nar":"naranja","naranj":"naranja","mand":"mandarina","fres":"fresas","uva":"uvas","limon":"limón","lim":"limón","agua":"aguacate",
 "pan":"pan","bag":"baguette","barr":"barra","mold":"molde","integ":"integral","int":"integral","tost":"tostado","bimb":"pan de molde",
 "arr":"arroz","macarr":"macarrones","espag":"espaguetis","spag":"espaguetis","fid":"fideos","harin":"harina","azuc":"azúcar","az":"azúcar","acei":"aceite","aceit":"aceite","ac":"aceite","oliv":"oliva","vir":"virgen","ext":"extra","vin":"vinagre","sal":"sal",
 "gall":"galletas","choc":"chocolate","cacao":"cacao","cerv":"cerveza","refr":"refresco","zum":"zumo","beb":"bebida","cafe":"café","caf":"café","capsul":"cápsulas","infus":"infusión",
 "garb":"garbanzos","lent":"lentejas","alub":"alubias","cons":"conserva","tom frito":"tomate frito","frit":"frito","tritur":"triturado","hum":"hummus","humm":"hummus",
 "congel":"congelado","cong":"congelado","ult":"ultracongelado","pizz":"pizza","heladx":"helado","hel":"helado",
 "deterg":"detergente","suav":"suavizante","lavav":"lavavajillas","lejia":"lejía","papel hig":"papel higiénico","p.hig":"papel higiénico","champu":"champú","gel":"gel"
};
const NO_COMIDA=/detergente|suavizante|lavavajillas|lej[ií]a|papel|servillet|bolsa basura|champ[uú]|gel |desodor|pasta dent|cepillo|esponja|friegasuelos|limpiador|ambientador|compresa|tamp[oó]n|pa[ñn]al|toallit|maquinilla|crema facial|algod[oó]n|pilas|bombilla/i;
const RUIDO=/total|subtotal|i\.?v\.?a|base imp|cuota|tarjeta|efectivo|cambio|entregad|importe|factura|n\.?i\.?f|c\.?i\.?f|tel[eé]f|gracias|devoluc|ticket|caja\b|cajer|fecha|hora\b|operaci|autoriz|visa|mastercard|contactless|descuento|\bdto\b|ahorr|cup[oó]n|puntos|bolsa(?!s? (de )?basura)|socio|club|www|\.com|\.es\b|calle|c\/|avda|avenida|s\.a\.|s\.l\.|mercadona|lidl|carrefour|alcampo|eroski|aldi|consum|supermercado|art[ií]culos|unidades|€\/kg|eur\/kg|p\.v\.p|precio|pago|copia|cliente|vuelva|horario|abierto|domingo|lunes|n[º°]|ref\b|terminal|comercio|aid:|arc:|pin|firma|redondeo|saldo|vale|promoci|gesamt|summe/i;
function expandir(t){
  let s=" "+sinT(t).replace(/[^a-zñ0-9/. ]/g," ").replace(/\s+/g," ")+" ";
  for(const [k,v] of Object.entries(ABREV).sort((a,b)=>b[0].length-a[0].length)){s=s.replace(new RegExp(" "+k.replace(/[.\/]/g,"\\$&")+"\\.? ","g")," "+v+" ")}
  s=s.replace(/ \d+(?:[.,]\d+)? ?(?:x|×) ?\d+(?:[.,]\d+)? ?(?:l|ml|cl|g|gr|kg|uds?)\b/g,"").replace(/ \d+(?:[.,]\d+)? ?(?:l|ml|cl|g|gr|kg|uds?|u)\b/g,"").replace(/\b\d+\b/g,"").replace(/\s+/g," ").trim();
  s=s.split(' ').map(w=>TILDES[w]||w).join(' ');
  return s.charAt(0).toUpperCase()+s.slice(1);
}
const TILDES={platano:'plátano',platanos:'plátanos',clasico:'clásico',clasica:'clásica',jamon:'jamón',atun:'atún',salmon:'salmón',cafe:'café',limon:'limón',limones:'limones',azucar:'azúcar',champinon:'champiñón',champinones:'champiñones',calabacin:'calabacín',brocoli:'brócoli',melon:'melón',sandia:'sandía',pina:'piña',lejia:'lejía',organico:'orgánico',ecologico:'ecológico',iberico:'ibérico',platanos:'plátanos',maiz:'maíz',jalapenos:'jalapeños',espanol:'español',espanola:'española',corazon:'corazón',algodon:'algodón',jabon:'jabón',limpion:'limpión',higienico:'higiénico',liquido:'líquido',mani:'maní',cereales:'cereales',pure:'puré',merken:'merkén'};
window.ticketDeTexto=function(texto){
  const out=[];
  for(let l of String(texto).split(/\n/)){
    l=l.replace(/[|_~`"'«»]/g," ").replace(/\s+/g," ").trim();
    if(l.length<3||RUIDO.test(l)) continue;
    if(/^\s*[-–]?\s*\d+[.,]\d{2}\s*[€A-Z]?\s*$/.test(l)) continue;            // línea solo precio
    const sx=l.match(/^(\d{1,2})\s*[xX×]\s*\d+[.,]\d{2}/);if(sx){if(out.length)out[out.length-1].unidades=+sx[1];continue}  // "2 x 0,89" de la línea anterior
    if(/\d[.,]\d{3}\s*kg\s*(x|×)/i.test(l)) continue;                      // 0,456 kg x 2,99 €/kg
    let u=1;const mu=l.match(/^(\d{1,2})\s*[xX×*]?\s+(?=[A-Za-zÁ-úñÑ])/);if(mu){u=+mu[1];l=l.slice(mu[0].length)}
    const mx=l.match(/\s(\d{1,2})\s*[xX×]\s*\d+[.,]\d{2}/);if(mx){u=+mx[1]}
    const cant=(l.match(/\d+(?:[.,]\d+)?\s?(?:x|×)\s?\d+(?:[.,]\d+)?\s?(?:l|ml|cl|g|gr|kg)\b|\d+(?:[.,]\d+)?\s?(?:l|ml|cl|g|gr|kg)\b/i)||[""])[0];
    l=l.replace(/\s\d{1,2}\s*[xX×]\s*\d+[.,]\d{2}.*$/,"").replace(/(\s+-?\d+[.,]\d{2}\s*[€A-Z]?)+\s*$/,"").replace(/\b\d{6,}\b/g,"").trim();
    if((l.match(/[a-zA-ZÁ-úñÑ]/g)||[]).length<3) continue;
    const nombre=expandir(l); if(nombre.length<3) continue;
    const prev=out.find(x=>x.nombre===nombre); if(prev){prev.unidades+=u;continue}
    out.push({nombre,unidades:u,cantidad:cant.replace(/\s+/g," "),tipo:NO_COMIDA.test(nombre)?"limpieza":"comida",lugar:"",dias:0});
  }
  return out;
};

/* ---------- Dónde se guarda y cuánto dura (si la IA no lo dijo) ---------- */
function deducir(x){
  const n=sinT(x.nombre);
  if(!x.lugar){x.lugar=/congel|helado|pizza|hielo|ultracong/.test(n)?"Congelador":/arroz|pasta|macarr|espague|fideo|harina|azucar|aceite|vinagre|sal\b|lata|conserva|galleta|cereal|cafe|te\b|infusion|garbanzo|lenteja|alubia|patata|cebolla|ajo|platano|pan\b|baguette|molde|chocolate|cacao|tomate frito|triturado|miel|mermelada|agua|refresco|cerveza|vino|zumo|bebida|snack|patatas fritas|frutos secos|detergente|papel|lejia|gel|champu/.test(n)?"Despensa":"Nevera"}
  if(!x.dias){x.dias=x.lugar==="Congelador"?90:/pollo|pechuga|carne|ternera|cerdo|picada|pescado|salmon|merluza|gamba|marisco/.test(n)?2:/leche|nata/.test(n)?10:/yogur|queso fresco|hummus/.test(n)?14:/queso|jamon|embutido|chorizo|pavo/.test(n)?12:/huevo/.test(n)?21:/pan\b|baguette/.test(n)?3:/fresa|frutilla|lechuga|espinaca|cherry|aguacate|palta/.test(n)?4:/manzana|naranja|platano|pera|tomate|zanahoria|pimiento|calabacin|fruta|verdura/.test(n)?7:x.lugar==="Despensa"?0:7}
  return x;
}
const fechaMas=d=>{if(!d)return"";const f=new Date();f.setDate(f.getDate()+d);return fechaLocal(f)};

/* ---------- Leer ---------- */
async function porIA(im){
  const s=SERV(); if(!s) throw new Error("sin-servidor");
  const img=lienzo(im,1600).toDataURL("image/jpeg",.85);
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),60000);
  const r=await fetch(s+"/ticket",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hogar:HOGAR(),imagen:img}),signal:ctl.signal});
  clearTimeout(t);const j=await r.json().catch(()=>({}));
  if(!r.ok||!Array.isArray(j.items)) throw new Error(j.error||("http-"+r.status));
  return j;
}
function cargarTesseract(){return window.Tesseract?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=ok;s.onerror=()=>ko(new Error("sin-internet"));document.head.appendChild(s)})}
async function enMovil(im,progreso){
  await cargarTesseract();
  const w=await Tesseract.createWorker("spa",1,{logger:m=>{if(m.status==="recognizing text")progreso(Math.round(m.progress*100))}});
  try{await w.setParameters({tessedit_pageseg_mode:"6",preserve_interword_spaces:"1"});const {data}=await w.recognize(paraOCR(im));return {items:ticketDeTexto(data.text),texto:data.text,modelo:"móvil"}}
  finally{w.terminate()}
}

/* ---------- Solo el total (Gastos de la casa) ---------- */
function totalDeTexto(texto){
  let mejor=0,nivel=0;
  for(const l0 of String(texto||"").split(/\n/)){
    const l=sinT(l0); if(/sub\s*-?total|articul|ahorr|descuent|\biva\b|i\.v\.a|base|cuota|puntos|entregad|cambio/.test(l)) continue;
    const n=/total\s*(a pagar|eur|compra|€|\()|a pagar|importe total/.test(l)?3:/t[o0]tal/.test(l)?2:/importe|tarjeta|efectivo|visa|mastercard/.test(l)?1:0; if(!n) continue;
    const ms=l.replace(/(\d)\s*([.,])\s*(\d{2})(?!\d)/g,"$1$2$3").match(/\d{1,3}(?:[.,]\d{3})*[.,]\d{2}(?!\d)|\d+[.,]\d{2}(?!\d)/g); if(!ms) continue;
    const u=ms[ms.length-1],v=parseFloat(u.slice(0,-3).replace(/[.,]/g,"")+"."+u.slice(-2));
    if(v>0&&(n>nivel||n===nivel&&v>mejor)){mejor=v;nivel=n}
  }
  return mejor;
}
window.TKtotalDeTexto=totalDeTexto;
window.TKleerTotal=async function(file){
  const im=await cargarImagen(file);let r=null;
  try{r=await porIA(im);if(+r.total>0)return{total:+r.total,tienda:r.tienda||"",fecha:r.fecha||"",seguro:true}}catch(e){}
  try{const m=await enMovil(im,()=>{}),t=totalDeTexto(m.texto);if(t)return{total:t,tienda:(r&&r.tienda)||"",fecha:(r&&r.fecha)||"",seguro:true}}catch(e){}
  const s=r?Math.round((r.items||[]).reduce((a,x)=>a+(+x.precio||0),0)*100)/100:0;
  return s?{total:s,tienda:r.tienda||"",fecha:r.fecha||"",seguro:false}:null;
};

/* ---------- Pantallas ---------- */
window.escanearTicket=function(){
  abrir(`<div class="tk"><div class="tk-cab"><span>🧾</span><div><b>Escanear el ticket</b><small>Hazle una foto y lo meto en la nevera</small></div></div>
    <ol class="tk-tips"><li>Ticket estirado, sobre algo oscuro</li><li>Que salga entero y con buena luz</li><li>Si es muy largo, haz dos fotos (una y luego otra)</li></ol>
    <label class="tk-btn">📸 Hacer foto<input type="file" accept="image/*" capture="environment" onchange="leerTicketFoto(this.files[0])" hidden></label>
    <label class="tk-btn sec">🖼️ Elegir de la galería<input type="file" accept="image/*" onchange="leerTicketFoto(this.files[0])" hidden></label>
    <div class="muted" style="text-align:center;margin-top:8px">${SERV()?"✨ Lectura con IA activada":"Se lee en el móvil. Con el servidor de Vachi se activa la lectura con IA (más precisa)."}</div>
    <button class="ghost" style="width:100%;margin-top:4px" onclick="cerrar()">Cancelar</button></div>`);
};
window.leerTicketFoto=async function(file){
  if(!file) return;
  const pinta=(t,p)=>{const d=$("#dlg");d.innerHTML=`<div class="tk tk-leyendo"><div class="tk-scan"><div class="tk-papel"></div><i></i></div><b>${t}</b>${p!=null?`<div class="tk-barra"><i style="width:${p}%"></i></div>`:""}<small class="muted">Un momentito…</small></div>`;if(!d.open)d.showModal()};
  pinta("Leyendo el ticket…");
  let im; try{im=await cargarImagen(file)}catch(e){pinta("No pude abrir la foto 😕");return}
  let res=null, aviso="";
  try{res=await porIA(im)}catch(e){
    aviso=e.message==="sin-servidor"?"":e.message==="limite"?"Hoy ya se usaron todas las lecturas con IA; lo leo en el móvil.":"La IA no respondió; lo leo en el móvil.";
    try{pinta("Leyendo en el móvil…",0);res=await enMovil(im,p=>pinta("Leyendo en el móvil…",p))}
    catch(e2){$("#dlg").innerHTML=`<div class="focus"><div style="font-size:2.4rem">📵</div><div class="task">No pude leer el ticket</div><div class="muted">${e2.message==="sin-internet"?"Hace falta internet la primera vez.":"Prueba con otra foto con más luz."}</div><div class="row" style="justify-content:center;margin-top:12px"><button onclick="escanearTicket()">Probar otra vez</button></div></div>`;return}
  }
  TK=(res.items||[]).map(x=>deducir({...x,ok:x.tipo!=="limpieza"&&x.tipo!=="higiene"&&x.tipo!=="otro"}));
  TK_INFO={tienda:res.tienda||"",total:+res.total||totalDeTexto(res.texto),fecha:res.fecha||"",modelo:res.modelo||"",aviso,texto:res.texto||""};
  revisarTicket();
};
const optLugar=l=>["Nevera","Congelador","Despensa"].map(x=>`<option${x===l?" selected":""}>${x}</option>`).join("");
window.revisarTicket=function(){
  const n=TK.filter(x=>x.ok).length;
  $("#dlg").innerHTML=`<div class="tk"><div class="tk-cab"><span>🧾</span><div><b>${TK.length?`He encontrado ${TK.length} producto${TK.length>1?"s":""}`:"No encontré productos"}</b><small>${TK_INFO.tienda?esc(TK_INFO.tienda)+" · ":""}${TK_INFO.modelo==="móvil"?"leído en el móvil":"leído con IA ✨"} · revisa y corrige</small></div></div>
   ${TK_INFO.aviso?`<div class="tk-aviso">${esc(TK_INFO.aviso)}</div>`:""}
   <div class="tk-lista">${TK.map((x,k)=>`<div class="tk-it${x.ok?"":" off"}">
     <label class="tk-chk"><input type="checkbox" ${x.ok?"checked":""} onchange="TKset(${k},'ok',this.checked)"><span>${emojiDe(x.nombre)}</span></label>
     <div class="tk-dat"><input class="tk-nom" value="${esc(x.nombre)}" oninput="TKset(${k},'nombre',this.value)">
       <div class="tk-fila"><span class="tk-u"><button class="ghost" onclick="TKu(${k},-1)">−</button><b>${x.unidades}</b><button class="ghost" onclick="TKu(${k},1)">+</button></span>
       <select onchange="TKset(${k},'lugar',this.value)">${optLugar(x.lugar)}</select>
       <input type="date" value="${fechaMas(x.dias)}" onchange="TKset(${k},'cad',this.value)" title="Caduca"></div></div></div>`).join("")}</div>
   <button class="ghost" style="width:100%" onclick="TKotro()">➕ Añadir otro producto</button>
   <label class="tk-opc"><input type="checkbox" id="tkCompra" checked> Tachar de la lista de la compra lo que coincida</label>
   ${window.GAticketHTML&&TK.length?GAticketHTML(TK_INFO,TK):""}
   <div class="row" style="gap:8px;margin-top:10px"><button class="sec" onclick="escanearTicket()">📸 Otra foto</button><button style="flex:1" onclick="meterTicket()" ${n?"":"disabled"}>Meter ${n} en casa 🏠</button></div></div>`;
};
window.TK=()=>TK;
window.TKotro=()=>{ TK.push({nombre:"",unidades:1,cantidad:"",lugar:"Nevera",dias:7,ok:true}); revisarTicket(); };
window.TKset=(k,c,v)=>{const x=TK[k];if(!x)return;if(c==="cad"){x.cad=v}else x[c]=v;if(c==="ok"){revisarTicket()}else if(c==="nombre"){const e=document.querySelectorAll(".tk-chk span")[k];if(e)e.textContent=emojiDe(v)}};
window.TKu=(k,d)=>{TK[k].unidades=Math.max(1,TK[k].unidades+d);revisarTicket()};
window.meterTicket=function(){
  const sel=TK.filter(x=>x.ok&&x.nombre.trim());let tachadas=0;
  sel.forEach(x=>{const c=x.unidades>1?`${x.unidades}${x.cantidad?" × "+x.cantidad:""}`:(x.cantidad||"1");
    S.nevera.push({id:uid(),nombre:x.nombre.trim(),lugar:x.lugar,cantidad:c,caduca:x.cad!==undefined?x.cad:fechaMas(x.dias),emoji:""})});
  if($("#tkCompra")&&$("#tkCompra").checked){
    S.compras.filter(c=>!c.hecho).forEach(c=>{const a=sinT(c.nombre).split(" ")[0];if(a.length>=3&&sel.some(x=>sinT(x.nombre).split(" ").some(w=>w.startsWith(a)||a.startsWith(w)&&w.length>=4))){c.hecho=true;c.tk=1;tachadas++}});
  }
  if(typeof darPuntos==="function") darPuntos(yo,5,"Escaneó el ticket 🧾","ticket");
  S.tickets=(S.tickets||0)+1;
  if(window.GAticketGuardar) GAticketGuardar(TK_INFO); // 💶 y a Gastos de la casa
  guardar();cerrar();toast(`🏠 ${sel.length} producto${sel.length!==1?"s":""} en casa${tachadas?` · ${tachadas} tachado${tachadas>1?"s":""} de la compra`:""} · +5⭐`,3200);
  if(typeof confeti==="function")confeti();
};

/* ---------- Botones en Nevera y Compras ---------- */
document.addEventListener("DOMContentLoaded",()=>{
  const bt=t=>`<button class="tk-lanzar" onclick="escanearTicket()"><span>🧾</span><b>${t}</b><small>Foto del ticket → todo a la nevera</small><i>›</i></button>`;
  if(V.nevera){const b=V.nevera;V.nevera=()=>bt("Escanear el ticket del súper")+b()}
  if(V.compras){const b=V.compras;V.compras=()=>b()+bt("¿Ya compraste? Escanea el ticket")}
  if(typeof pintar==="function"&&(vista==="nevera"||vista==="compras"))pintar();
});

const st=document.createElement("style");st.textContent=`
.tk-lanzar{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-bottom:14px;padding:14px 16px;border-radius:20px;background:linear-gradient(135deg,#1e1528,#3b2a55);box-shadow:0 10px 24px #1e152833;flex-wrap:wrap}
.tk-lanzar span{font-size:1.8rem}.tk-lanzar b{flex:1;font-size:1rem}.tk-lanzar small{order:3;flex-basis:100%;margin:-10px 0 0 46px;opacity:.75;font-weight:500;font-size:.78rem}.tk-lanzar i{font-style:normal;font-size:1.6rem;opacity:.6}
.tk-cab{display:flex;gap:12px;align-items:center;margin-bottom:10px}.tk-cab>span{font-size:2.4rem}.tk-cab b{font-family:Fredoka,system-ui;font-size:1.2rem;font-weight:600;display:block}.tk-cab small{color:var(--muted);font-size:.8rem}
.tk-tips{margin:4px 0 14px;padding-left:20px;color:var(--ink2);font-size:.88rem;line-height:1.6}
.tk-btn{display:block;text-align:center;padding:14px;border-radius:14px;background:var(--grad);color:#fff;font-weight:700;margin-top:8px;cursor:pointer}
.tk-btn.sec{background:#fff;color:var(--ink);border:1px solid var(--line)}
.tk-leyendo{text-align:center;padding:10px 0}.tk-leyendo b{display:block;margin:14px 0 6px;font-family:Fredoka,system-ui;font-size:1.15rem}
.tk-scan{position:relative;width:110px;height:140px;margin:0 auto;overflow:hidden}
.tk-papel{position:absolute;inset:0;background:repeating-linear-gradient(#fff 0 10px,#ece6f1 10px 12px);border-radius:6px;box-shadow:0 8px 20px #1e152822;clip-path:polygon(0 0,100% 0,100% 94%,90% 100%,80% 94%,70% 100%,60% 94%,50% 100%,40% 94%,30% 100%,20% 94%,10% 100%,0 94%)}
.tk-scan i{position:absolute;left:-10%;right:-10%;height:4px;background:#f0508c;box-shadow:0 0 18px 4px #f0508c88;animation:tkscan 1.6s ease-in-out infinite alternate}
@keyframes tkscan{from{top:4%}to{top:92%}}
.tk-barra{height:8px;background:#f1ecf5;border-radius:9px;overflow:hidden;margin:6px 20px}.tk-barra i{display:block;height:100%;background:var(--grad);transition:width .3s}
.tk-aviso{background:#fff6e0;color:#8a5a00;border-radius:12px;padding:8px 12px;font-size:.84rem;margin-bottom:8px}
.tk-lista{max-height:52vh;overflow-y:auto;margin:0 -4px 6px;padding:0 4px}
.tk-it{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #f3eff6;align-items:flex-start}.tk-it.off{opacity:.45}
.tk-chk{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0}.tk-chk input{width:20px;height:20px;accent-color:#f0508c;margin:0}.tk-chk span{font-size:1.6rem}
.tk-dat{flex:1;min-width:0}.tk-nom{padding:8px 10px!important;font-weight:650}
.tk-fila{display:flex;gap:6px;margin-top:6px;align-items:center}.tk-fila select,.tk-fila input{padding:6px 8px!important;font-size:.8rem;min-width:0}
.tk-fila select{flex:1}.tk-fila input{flex:1.2}
.tk-u{display:flex;align-items:center;background:#f6f2f9;border-radius:10px}.tk-u button{padding:4px 9px;font-size:1rem;color:var(--ink)}.tk-u b{min-width:16px;text-align:center;font-size:.85rem}
.tk-opc{display:flex;gap:8px;align-items:center;font-size:.84rem;color:var(--ink2);margin:8px 0 0}.tk-opc input{width:18px;height:18px;accent-color:#f0508c;margin:0}
`;document.head.appendChild(st);
})();
