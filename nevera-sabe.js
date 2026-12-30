/* =====================================================================
   Vachi · Lo que la nevera aprende (Achi, 30 dic: "hazlo incluso más inteligente")
   Sin IA ni servidor: todo sale de lo que vais marcando.
   - S.vida = [{id, k, n, q, e, s, cd}]: cada cosa que entra (e) y cuándo se acaba (s).
     k = nombre normalizado (palta = aguacate); q = unidades; cd = días hasta caducar puestos a mano;
     s "-" = compra que cuenta para el ritmo pero no para la duración.
   - Producto: ent = día que entró ("" = ya estaba, no se sabe); vis = día en que dijisteis "aún queda";
     aprox = la fecha de caducidad la puso Vachi.
   Se carga después de nevera3d.js.
   ===================================================================== */
(function(){
const nrm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim();
/* Chile, España y formas de decir lo mismo; la primera es la que manda */
const IGUALES = ["palta|aguacate","fresa|frutilla","patata|papa","melocoton|durazno","maiz|choclo|mazorca|elote","guisante|arveja|chicharo","judia|poroto|alubia|frijol|habichuela","platano|banana","albaricoque|damasco","mantequilla|manteca","batata|boniato|camote","pimiento|morron","zumo|jugo","gamba|camaron|langostino","ternera|vacuno|res","tarta|torta|pastel","refresco|bebida|gaseosa","yogur|yogurt|yoghurt","hummus|humus","tahini|tahina|tehina","nata|crema","pepinillo|pickle","calabacin|zucchini","cacahuete|mani","galleta|galletita","bocadillo|sandwich|sanguche","puerro|poro","remolacha|betarraga","sandia|melon de agua","alcachofa|alcaucil","queso|quesillo"];
const MAPA = {}; IGUALES.forEach(l=>{ const p = l.split("|"); p.forEach(x=>{ MAPA[x] = p[0]; }); });
const uno = w => { if(w.length<4) return MAPA[w]||w; if(MAPA[w]) return MAPA[w]; const a = w.replace(/s$/,""), b = w.replace(/es$/,""); return MAPA[a]||MAPA[b]||(/[aeiou]$/.test(a)?a:b); };
const VACIAS = new Set(["de","del","la","el","los","las","con","sin","y","en","al","mercadona","lidl","aldi","carrefour","dia","hacendado","bonpreu","caprabo"]);
const palabras = s => nrm(s).split(" ").filter(w=>w&&!VACIAS.has(w)).map(uno);
const clave = s => palabras(s).join(" ") || nrm(s);
const vida = () => S.vida || [];
const entre = (a,b) => Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
const uds = c => { const m = String(c||"").trim().match(/^(\d+)( ?(uds?|unidades|botes?|latas?|bricks?|botellas?|paquetes?|bolsas?|barras?|tarros?))?$/i); return m && +m[1]>0 && +m[1]<60 ? +m[1] : null; };
const mediana = l => { const a = l.slice().sort((x,y)=>x-y), n = a.length; return n ? (n%2 ? a[(n-1)/2] : (a[n/2-1]+a[n/2])/2) : null; };

/* ---- Lo aprendido de un producto ---- */
function habito(nombre){
  const k = clave(nombre), r = vida().filter(x=>x.k===k).sort((a,b)=>a.e.localeCompare(b.e)); if(!r.length) return null;
  const dias = [...new Set(r.map(x=>x.e))], cada = dias.slice(1).map((d,i)=>entre(dias[i],d)).filter(d=>d>=2).slice(-5);
  const fin = r.filter(x=>x.s && x.s!=="-" && entre(x.e,x.s)>=1).slice(-5), porUd = fin.length>1 && fin.every(x=>x.q);
  const dura = fin.length>1 ? mediana(fin.map(x=>entre(x.e,x.s)/(porUd?x.q:1))) : cada.length>1 ? mediana(cada) : null;
  return { k, n:r[r.length-1].n, ult:dias[dias.length-1], veces:dias.length, cada:cada.length>1?mediana(cada):null, dura, porUd };
}
/* cuánto debería durar lo que hay ahora, con las unidades que entraron */
function duracion(i){ const h = habito(i.nombre); if(!h || !h.dura) return null; const r = vida().find(x=>x.id==="v-"+i.id), q = h.porUd ? (r&&r.q)||1 : 1; return Math.max(1, Math.round(h.dura*q)); }
window.NVdura = i => { const d = duracion(i); return d ? `Os dura ${d===1?"un día":`unos ${d} días`}` : ""; };

/* ---- Sitio y caducidad cuando nadie los pone ---- */
window.NVsitio = nombre => { const k = clave(nombre), r = vida().filter(x=>x.k===k&&x.l).pop(); if(r) return r.l;
  const n = nrm(nombre), t = NVtipo({ nombre }); if(/helado|congelad|\bhielo/.test(n)) return "Congelador";
  if(["seco","especia","dulce","pan"].includes(t) || /cafe|\bte\b|infusion|aceite|vinagre|en lata|\blatas?\b|conserva|tomate (frito|triturado)|miel|patata|papas?\b|cebolla|\bajos?\b|platano/.test(n)) return "Despensa";
  return "Nevera"; };
const EST = [[/pescado|salmon|merluza|gamba|marisco|bacalao|lubina|dorada/,2],[/picada|molida|hamburgues/,2],[/pollo|pavo entero|pechuga/,3],[/sobras|tupper|taper|guiso/,3],[/jamon|embutido|chorizo|fuet|fiambre/,14],[/carne|ternera|cerdo|filete|lomo|costilla/,4],
  [/pan rallado|pan tostado/,0],[/^pan\b|baguette|barra de pan|hallulla|marraqueta/,4],[/leche de coco|condensada/,0],[/^leche/,8],[/nata\b|^crema\b/,10],[/yogur|kefir/,14],[/hummus|humus|guacamole/,7],[/queso (fresco|crema)|mozzarella|ricotta|requeson/,9],[/queso/,25],[/huevo/,21],
  [/frito|triturado|lata|bote|conserva|seca|en polvo|congelad/,0],[/fresa|frutilla|frambuesa|mora|arandano/,4],[/lechuga|espinaca|rucula|canonigo|champi|seta|brote/,5],[/palta|aguacate|platano|banana|melocoton|durazno/,5],[/tomate|pepino|calabacin|pimiento|brocoli|berenjena|uva|pera|kiwi|mango/,7],[/zanahoria|manzana|naranja|limon|repollo|coliflor/,16]];
function caducaria(i){ if(i.lugar==="Congelador") return 0; const k = clave(i.nombre), v = vida().filter(x=>x.k===k&&x.cd>0).slice(-5).map(x=>x.cd); if(v.length) return Math.round(mediana(v));
  const n = nrm(i.nombre), r = EST.find(([re])=>re.test(n)); return r ? r[1] : 0; }

/* ---- Aprender: se mira en cada guardado qué ha entrado ---- */
function aprende(){
  const h = hoy();
  if(!S.vida){ S.vida = []; S.nevera.forEach(i=>{ if(i.ent===undefined) i.ent = ""; }); return; }
  S.nevera.forEach(i=>{
    if(i.ent===undefined){ i.ent = h;
      if(!i.caduca){ const d = caducaria(i); if(d>0){ i.caduca = sumarDias(d); i.aprox = true; } }
      S.vida.push({ id:"v-"+i.id, k:clave(i.nombre), n:i.nombre, l:i.lugar, q:uds(i.cantidad), e:h, s:"" }); }
    if(!i.ent) return; const r = S.vida.find(x=>x.id==="v-"+i.id); if(!r) return;
    if(r.s) r.s = "";                                             // ha vuelto: se deshizo el "Se acabó"
    if(r.l!==i.lugar) r.l = i.lugar; const k = clave(i.nombre); if(r.k!==k){ r.k = k; r.n = i.nombre; }
    const cd = i.caduca && !i.aprox ? entre(i.ent, i.caduca) : 0; if((r.cd||0)!==cd && cd>=0) r.cd = cd; });
  /* comprado cuando aún quedaba: cuenta como compra */
  S.compras.forEach(c=>{ const id = "j-"+c.id, x = S.vida.findIndex(r=>r.id===id); if(c.hecho && c.jun && x<0) S.vida.push({ id, k:clave(c.nombre), n:c.nombre, e:h, s:"-" }); if(!c.hecho && x>=0) S.vida.splice(x,1); });
  /* quitado sin "Se acabó": si es de hoy fue un error; si no, solo cuenta la compra */
  const hay = new Set(S.nevera.map(i=>"v-"+i.id)); S.vida = S.vida.filter(r=>r.s || hay.has(r.id) || r.e!==h); S.vida.forEach(r=>{ if(!r.s && !hay.has(r.id)) r.s = "-"; });
  if(S.vida.length>420){ const n = {}; S.vida = S.vida.slice().reverse().filter(r=>(n[r.k]=(n[r.k]||0)+1)<=8).slice(0,380).reverse(); }
}
const sa0 = () => { const f = window.sacarAcabados; window.sacarAcabados = function(items){ const h = hoy(); items.forEach(i=>{ const r = vida().find(x=>x.id==="v-"+i.id); if(r) r.s = h; }); return f.apply(this, arguments); }; };
document.addEventListener("DOMContentLoaded", ()=>{ sa0(); const g = window.guardar; window.guardar = function(){ try{ aprende(); }catch(e){ console.warn("nevera-sabe", e.message); } return g.apply(this, arguments); }; });

/* ---- Preguntas: "¿se está acabando?" y "soléis comprar" ---- */
const DE_SERIE = i => { const t = NVtipo(i); return i.lugar==="Congelador" ? 0 : t==="pan" ? 5 : i.lugar!=="Nevera" ? 0 : { plato:4, carne:5, fruta:9, verdura:10 }[t] || (/^leche\b/.test(nrm(i.nombre)) ? 9 : 0); };
function dudas(){
  const h = hoy(), l = [];
  S.nevera.forEach(i=>{ if(!i.ent) return; const va = entre(i.ent, h), d = duracion(i), lim = d || DE_SERIE(i); if(!lim) return;
    if(i.vis && entre(i.vis, h) < Math.max(2, Math.round(lim*.35))) return;
    const quedan = lim-va; if(quedan > (d&&d>=6 ? 1 : 0)) return; if(quedan>0 && quedaEnLista(i)) return;
    l.push({ i, quedan, t: d ? `Os dura unos ${d} días y lleva ${va}` : `Lleva ${va} días en casa` }); });
  return l.sort((a,b)=>a.quedan-b.quedan);
}
function toca(){
  const h = hoy(), en = new Set([...S.nevera.map(i=>clave(i.nombre)), ...S.compras.filter(c=>!c.hecho).map(c=>clave(c.nombre))]), no = S.vidaNo||{};
  return [...new Set(vida().map(r=>r.k))].filter(k=>!en.has(k)&&!(no[k]&&entre(no[k],h)<7)).map(k=>{ const r = vida().filter(x=>x.k===k).pop(); return habito(r.n); })
    .filter(x=>x && x.veces>=3 && x.cada && entre(x.ult,h)>=x.cada-1 && entre(x.ult,h)<x.cada*4).sort((a,b)=>entre(b.ult,h)/b.cada-entre(a.ult,h)/a.cada);
}
let todas = false;
window.NVtodasDudas = () => { todas = true; pintar(); };
window.NVqueda = id => { const i = S.nevera.find(x=>x.id===id); if(!i) return; i.vis = hoy(); toast(`👍 Aún queda ${esc(i.nombre)}`, 1600); guardar(); };
window.NVpide = k => { const x = habito(vida().filter(r=>r.k===k).pop().n); S.compras.push({ id:uid(), nombre:x.n, hecho:false, por:yo }); toast(`🛒 ${esc(x.n)} a la lista`, 1600); guardar(); };
window.NVahoraNo = k => { S.vidaNo = { ...(S.vidaNo||{}), [k]:hoy() }; guardar(); };
const J = s => esc(JSON.stringify(s));
function dudasHTML(){
  const d = dudas().map(x=>`<div class="nv-d" data-d="${x.i.id}"><span>${emojiProducto(x.i)}</span><div><b>${x.quedan>0?`${esc(x.i.nombre)}: casi no queda`:`¿Queda ${esc(x.i.nombre.charAt(0).toLowerCase()+x.i.nombre.slice(1))}?`}</b><small>${x.t}</small></div><p><button class="sec" onclick="NVqueda('${x.i.id}')">Aún queda</button>${x.quedan>0?`<button class="sec si" onclick="requiereComprar('${x.i.id}')">Comprar</button>`:`<button class="sec si" onclick="seAcabo('${x.i.id}')">Se acabó</button>`}</p></div>`);
  const c = toca().map(x=>`<div class="nv-d"><span>${emojiDe(x.n)}</span><div><b>${esc(x.n)}: ya toca</b><small>Lo compráis cada ${Math.round(x.cada)} días</small></div><p><button class="sec" onclick="NVahoraNo(${J(x.k)})">Ahora no</button><button class="sec si" onclick="NVpide(${J(x.k)})">Comprar</button></p></div>`);
  const t = d.concat(c), v = todas ? t : t.slice(0,3); if(!t.length) return "";
  return `<section class="card nv-dudas"><h3>¿Se está acabando?</h3>${v.join("")}${t.length>v.length?`<button class="ghost" onclick="NVtodasDudas()">Ver ${t.length-v.length} más</button>`:""}</section>`;
}

/* ---- Qué cocinar con lo que caduca ---- */
function recetas(){
  const u = S.nevera.filter(i=>{ const d = diasHasta(i.caduca); return d!==null && d>=0 && d<=3 && i.lugar!=="Congelador"; }); if(!u.length || !window.todasLasRecetas) return [];
  const casa = S.nevera.map(i=>palabras(i.nombre)), en = (alts, l) => alts.some(a=>{ const p = palabras(a); return p.length && p.every(w=>l.includes(w)); });
  const r = todasLasRecetas().filter(x=>x.i.length>1).map(x=>{ const alt = x.i.map(g=>g.split("|")), usa = u.filter(i=>en(alt.flat(), palabras(i.nombre))), falta = alt.filter(a=>!casa.some(l=>en(a,l))).map(a=>a[0]); return { x, usa, falta, p: usa.length*1.2 + (1-falta.length/x.i.length)*1.6 + (S.recetasFav[x.n]?.4:0) - (/dulce|desayuno/.test(x.c)?.5:0) }; })
    .filter(o=>o.usa.length && o.falta.length<=2 && o.falta.length<o.x.i.length*.6).sort((a,b)=>b.p-a.p||(a.x.t||99)-(b.x.t||99));
  const out = [], ya = new Set(); r.forEach(o=>{ if(out.length<2 && (!out.length || o.usa.some(i=>!ya.has(i.id)))){ out.push(o); o.usa.forEach(i=>ya.add(i.id)); } }); return out;
}
const y = l => l.length<2 ? l.join("") : l.slice(0,-1).join(", ")+" y "+l[l.length-1];
function recetasHTML(){ return recetas().map(o=>`<button class="nv-rec" onclick="verReceta('${encodeURIComponent(o.x.n)}')"><span>${o.x.e}</span><div><b>${esc(o.x.n)}</b><small>Gasta ${esc(y(o.usa.slice(0,3).map(i=>i.nombre.toLowerCase())))}. ${o.falta.length?`Falta${o.falta.length>1?"n":""} ${esc(y(o.falta))}`:"Tenéis todo"}</small></div><i>${o.x.t?o.x.t+" min":""}</i></button>`).join(""); }

/* ---- Buscador ---- */
function lev(a,b,max){ if(Math.abs(a.length-b.length)>max) return 9; let p = [...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ const c = [i]; for(let j=1;j<=b.length;j++) c[j] = Math.min(p[j]+1, c[j-1]+1, p[j-1]+(a[i-1]===b[j-1]?0:1)); p = c; } return p[b.length]; }
/* igual aunque se llame de otra forma; y si no sale nada, lo que se escribe parecido */
window.NVbuscaOtra = q => { const w = palabras(q); if(!w.length) return { l:[], casi:false };
  const l = S.nevera.filter(i=>{ const p = palabras(i.nombre); return w.every(x=>p.some(z=>z===x||x.length>3&&z.startsWith(x))); }); if(l.length) return { l, casi:false };
  const m = x => x.length>=7 ? 2 : x.length>=4 ? 1 : 0; return { l:S.nevera.filter(i=>{ const p = palabras(i.nombre); return w.every(x=>m(x) && p.some(z=>lev(x,z,m(x))<=m(x))); }), casi:true }; };

/* para el pósit de la puerta */
window.NVduda = () => { const x = dudas().find(d=>d.quedan<=0); return x ? x.i : null; };
window.NVreceta = id => { const o = recetas().find(o=>o.usa.some(i=>i.id===id)); return o ? o.x.n : ""; };
window.NVsabeHTML = () => ({ dudas:dudasHTML(), recetas:recetasHTML() });
document.head.insertAdjacentHTML("beforeend", `<style>
.nv-dudas{padding:14px}.nv-dudas h3{margin:0 0 4px;font:600 1.05rem/1.2 Fredoka,system-ui}
.nv-d{display:grid;grid-template-columns:34px 1fr;gap:2px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.nv-d:last-of-type{border-bottom:0;padding-bottom:0}
.nv-d>span{font-size:1.65rem;line-height:1;text-align:center}.nv-d b{display:block;line-height:1.25;overflow-wrap:anywhere}.nv-d small{color:var(--muted);font-size:.79rem}
.nv-d p{grid-column:2;display:flex;gap:7px;margin:6px 0 0}.nv-d p button{flex:1;padding:9px 6px;min-height:40px;font-size:.84rem}
#app .nv-d .si{background:var(--pink2);color:var(--pink-d);border-color:transparent}html.oscuro #app .nv-d .si{color:#ff9ac6}
.nv-dudas .ghost{width:100%;margin-top:6px}
.nv-rec{display:flex;align-items:center;gap:11px;width:100%;margin-top:8px;padding:10px 13px;text-align:left;background:var(--card);color:var(--ink);border-radius:17px;box-shadow:var(--sombra)}
.nv-rec span{font-size:1.7rem;line-height:1}.nv-rec div{flex:1;min-width:0}.nv-rec b{display:block;line-height:1.25}.nv-rec small{display:block;color:var(--muted);font-size:.78rem;line-height:1.3;font-weight:500}.nv-rec i{font-style:normal;font-size:.76rem;font-weight:700;color:var(--ink2);white-space:nowrap}
</style>`);
})();
