/* =====================================================================
   Vachi · El armario de limpieza (la hermana de la nevera)
   Los productos de casa como botes dibujados en un armario: el líquido
   enseña cuánto queda y la carita cómo va. Cuando algo está en las
   últimas y no hay repuesto, se apunta solo en la compra; al marcarlo
   como comprado vuelve al armario (nunca a la nevera).
   Datos: S.limpio = [{id,nombre,k,f,col,cat,modo,nivel,rep,uds,ini,min,
                       ab (abierto), rev (última revisión), dura}]
   Se carga después de ticket.js, fichas.js y limpieza.js.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), limpio: [] });
})();
(function(){
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
const yoA = () => { try{ return yo }catch(e){ return "" } };
const POCO = 25;

/* ---------- Catálogo: clave, nombre, forma, color, sección, modo, química, cómo se reconoce ---------- */
const CATS = [["cocina","🍳","Cocina"],["bano","🛁","Baño"],["ropa","🧺","Ropa"],["suelos","🪣","Suelos y superficies"],["papel","🧻","Papel y bolsas"],["utiles","🧽","Utensilios"]];
const CAT = Object.fromEntries(CATS.map(c=>[c[0],c]));
/* unidades que suele traer un paquete y con cuántas avisar */
const PAQ = { pastillas:[30,5], capsulas:[20,4], higienico:[6,2], cocinap:[2,0], esponja:[3,1], bayeta:[3,0] };
const CATALOGO = [
  ["lavavajillas","Lavavajillas","squeezy","#35c08a","cocina","nivel","",/^lavavajillas|jabon.*(platos|loza)|lavaloza|fairy/],
  ["pastillas","Pastillas lavavajillas","caja","#4a8df0","cocina","uds","",/(pastilla|capsula|tableta)s?.*(lavavaj|lavaplat)|lavavaj.*(pastilla|capsula|maquina)/],
  ["sal","Sal del lavavajillas","bolsa","#7fb7e8","cocina","nivel","",/\bsal\b.*lavavaj/],
  ["abrillantador","Abrillantador","botella","#6bb8ff","cocina","nivel","",/abrillantador/],
  ["quitagrasas","Quitagrasas","spray","#ff9d3c","cocina","nivel","",/quitagras|antigras|desengras/],
  ["vitro","Limpiador de vitro","squeezy","#8a7bff","cocina","nivel","",/vitro/],
  ["antical","Antical","spray","#29b6c9","bano","nivel","acido",/antical|quitacal|viakal/],
  ["wc","Limpiador de váter","pato","#3f7df0","bano","nivel","wc",/\bwc\b|vater|inodoro|\bpato\b/],
  ["bano","Limpiador de baño","spray","#4cc7e6","bano","nivel","",/limpia.*bano|bano.*limpia/],
  ["desatascador","Desatascador","botella","#e5484d","bano","nivel","sosa",/desatasc/],
  ["detergente","Detergente de ropa","garrafa","#7c5cff","ropa","nivel","",/detergente|ariel|skip\b|norit/],
  ["capsulas","Cápsulas de lavadora","caja","#9a6bff","ropa","uds","",/capsula.*(ropa|lavadora|deterg)|deterg.*capsula|\bpods\b/],
  ["suavizante","Suavizante","garrafa","#ff8fb8","ropa","nivel","",/suavizante/],
  ["quitamanchas","Quitamanchas","bote","#f0508c","ropa","nivel","oxi",/quitamancha|vanish|percarbonato/],
  ["lejia","Lejía","garrafa","#ffd23f","suelos","nivel","lejia",/lejia|cloro\b(?!f)/],
  ["friegasuelos","Friegasuelos","botella","#3ccf9b","suelos","nivel","",/friegasuelo|limpia ?suelo|fregasuelo/],
  ["multiusos","Multiusos","spray","#f0508c","suelos","nivel","",/multiuso|limpiahogar|^limpiador( general| de hogar| del hogar)?$/],
  ["cristales","Limpiacristales","spray","#54a8ff","suelos","nivel","",/cristal|limpiavidrio/],
  ["amoniaco","Amoniaco","botella","#b9c7d6","suelos","nivel","amoniaco",/amoniaco/],
  ["vinagre","Vinagre de limpieza","botella","#e7dfae","suelos","nivel","acido",/vinagre.*limpi/],
  ["bicarbonato","Bicarbonato de limpieza","bolsa","#dfe6ee","suelos","nivel","",/bicarbonato.*limpi/],
  ["alcohol","Alcohol de limpieza","botella","#a8d8f5","suelos","nivel","alcohol",/alcohol.*(limpi|96|70)/],
  ["polvo","Limpiamuebles","aerosol","#c98a4b","suelos","nivel","",/limpia ?mueble|abrillanta.*madera|quita ?polvo/],
  ["ambientador","Ambientador","aerosol","#7ed6a5","suelos","nivel","",/ambientador/],
  ["higienico","Papel higiénico","rollo","#ffffff","papel","uds","",/papel hig|papel.*(vater|bano)|confort\b/],
  ["cocinap","Papel de cocina","rolloc","#ffffff","papel","uds","",/papel.*cocina|rollo.*cocina|toalla nova|papel absorbente/],
  ["basura","Bolsas de basura","bolsas","#5b6474","papel","uds","",/bolsas?.*(basura|organic|recicl)/],
  ["servilletas","Servilletas","caja","#ff9fb6","papel","uds","",/servilleta/],
  ["esponja","Estropajos","esponja","#ffd23f","utiles","uds","",/estropajo|esponja|salvauna/],
  ["bayeta","Bayetas","bayeta","#5cc8ff","utiles","uds","",/bayeta|microfibra|\btrapos?\b|panos? de cocina/],
  ["guantes","Guantes","guante","#ff7aa8","utiles","uds","",/guantes/],
  ["fregona","Recambio de fregona","fregona","#4aa3ff","utiles","uds","",/fregona|\bmopa/],
  ["escoba","Escoba","escoba","#ff8a5c","utiles","uds","",/escoba|recogedor/],
  ["toallitas","Toallitas limpiadoras","caja","#6fd0c0","papel","uds","",/toallita.*(limpi|desinf|hogar)/]
].map(a=>({paq:PAQ[a[0]]||[1,0],k:a[0],n:a[1],f:a[2],col:a[3],cat:a[4],modo:a[5],q:a[6],re:a[7]}));
/* lo concreto antes que lo general (p. ej. "limpiador de baño" antes que "limpiador") */
const ORDEN_RE = ["pastillas","capsulas","sal","abrillantador","vitro","wc","bano","cristales","polvo","toallitas","friegasuelos","vinagre","bicarbonato","alcohol","basura","higienico","cocinap","lavavajillas","detergente"];
const PORK = Object.fromEntries(CATALOGO.map(c=>[c.k,c]));
const RECO = [...ORDEN_RE.map(k=>PORK[k]), ...CATALOGO.filter(c=>!ORDEN_RE.includes(c.k))];
const COMIDA = /ensalada|patatas|\bte\b|infusion|congelad|(papel|bolsa).*horno|albal|aluminio|film|cristalizad|galleta|chocolate/;
/* producto de limpieza que no está en el catálogo (p. ej. "limpiador de horno") */
const GEN = { k:"", n:"", f:"botella", col:"#7c5cff", cat:"suelos", modo:"nivel", q:"", paq:[1,0] };
const reconocer = n => { const s = norm(n); return RECO.find(c=>c.re.test(s) && !(COMIDA.test(s) && !/basura/.test(s))) || (/^limpia|limpiador|desinfectante/.test(s) ? GEN : null); };
window.LMreconocer = reconocer;
const FORMAS = [["spray","Pulverizador"],["botella","Botella"],["garrafa","Garrafa"],["squeezy","Bote"],["pato","Cuello curvo"],["bote","Tarro"],["bolsa","Bolsa"],["aerosol","Aerosol"],["caja","Caja"],["rollo","Rollo"],["esponja","Esponja"],["bayeta","Bayeta"],["guante","Guantes"],["escoba","Escoba"]];
const COLORES = ["#f0508c","#ff9d3c","#ffd23f","#35c08a","#29b6c9","#4a8df0","#7c5cff","#b9c7d6"];

/* ---------- Dibujos ---------- */
const mez = (hex, con, p) => { const h = x => [1,3,5].map(i=>parseInt(x.slice(i,i+2),16)), a = h(hex), b = h(con); return "#"+a.map((v,i)=>Math.round(v*(1-p)+b[i]*p).toString(16).padStart(2,"0")).join(""); };
/* cuerpo (lo que se llena), y0–y1 del líquido, tapón y altura de la etiqueta */
const LIQ = {
  spray:  { c:"M26 40 Q26 34 31 32 L45 32 Q50 34 51 42 L56 60 Q58 66 58 72 L58 98 Q58 104 52 104 L22 104 Q16 104 16 98 L16 72 Q16 66 19 60 Z", a:36, b:104, et:80,
    t:(k,o)=>`<path d="M30 24 h16 v9 h-16z" fill="${o}"/><path d="M20 9 H46 Q54 9 54 17 V25 H29 V18 H20Z" fill="${k}"/><rect x="12" y="8" width="9" height="11" rx="2" fill="${o}"/><path d="M28 19 q-1 11 -9 14" fill="none" stroke="${o}" stroke-width="4.5" stroke-linecap="round"/>` },
  botella:{ c:"M28 27 H46 Q46 35 51 40 Q56 45 56 53 V98 Q56 104 50 104 H24 Q18 104 18 98 V53 Q18 45 23 40 Q28 35 28 27Z", a:32, b:104, et:76,
    t:(k,o)=>`<rect x="26" y="10" width="22" height="17" rx="4" fill="${k}"/><path d="M31 13v11M37 13v11M43 13v11" stroke="${o}" stroke-width="1.6" opacity=".6"/>` },
  garrafa:{ c:"M20 30 H42 Q58 32 62 46 V97 Q62 104 55 104 H19 Q12 104 12 97 V46 Q12 34 20 30Z", a:34, b:104, et:80,
    t:(k,o)=>`<rect x="18" y="12" width="24" height="18" rx="4" fill="${k}"/><path d="M18 22h24" stroke="${o}" stroke-width="2" opacity=".55"/>`, asa:true },
  squeezy:{ c:"M25 30 H47 Q57 34 57 48 Q57 58 53 66 Q58 74 57 92 Q57 104 48 104 H24 Q15 104 15 92 Q14 74 19 66 Q15 58 15 48 Q15 34 25 30Z", a:34, b:104, et:80,
    t:(k,o)=>`<path d="M27 30 L29 20 H43 L45 30Z" fill="${k}"/><rect x="31" y="9" width="10" height="12" rx="3" fill="${o}"/>` },
  pato:   { c:"M24 40 Q24 34 30 33 H46 Q56 36 57 50 V97 Q57 104 50 104 H22 Q15 104 15 97 V56 Q15 46 24 40Z", a:37, b:104, et:80,
    t:(k,o)=>`<path d="M30 33 V25 Q30 17 22 17 L16 19 L13 12 Q22 7 32 9 Q46 12 46 26 V33Z" fill="${k}"/><path d="M13 12 l3 7" stroke="${o}" stroke-width="3" stroke-linecap="round"/>` },
  bote:   { c:"M14 40 H60 V96 Q60 104 52 104 H22 Q14 104 14 96Z", a:42, b:104, et:76, t:(k,o)=>`<rect x="11" y="25" width="52" height="16" rx="5" fill="${k}"/><path d="M11 35h52" stroke="${o}" stroke-width="2" opacity=".5"/>` },
  bolsa:  { c:"M16 34 H58 L61 98 Q61 104 54 104 H20 Q13 104 13 98Z", a:38, b:104, et:78, t:(k,o)=>`<path d="M14 34 L18 22 L24 26 L30 21 L37 26 L44 21 L50 26 L56 22 L60 34Z" fill="${k}"/><path d="M16 34h42" stroke="${o}" stroke-width="3"/>` },
  aerosol:{ c:"M20 38 Q20 32 27 31 H47 Q54 32 54 38 V98 Q54 104 48 104 H26 Q20 104 20 98Z", a:34, b:104, et:76, t:(k,o)=>`<path d="M25 31 V21 Q25 12 37 12 Q49 12 49 21 V31Z" fill="${k}"/><rect x="33" y="15" width="8" height="5" rx="2" fill="${o}"/>` }
};
const cara = (x, y, h) => { /* h: 0 vacío · 1 poco · 2 medio · 3 lleno */
  const t = "#2b1d38", ojos = h===3 ? `<path d="M${x-9} ${y} q3 -4 6 0 M${x+3} ${y} q3 -4 6 0" fill="none" stroke="${t}" stroke-width="2.2" stroke-linecap="round"/>` : h===0 ? `<path d="M${x-9} ${y} h6 M${x+3} ${y} h6" stroke="${t}" stroke-width="2.2" stroke-linecap="round"/>` : `<circle cx="${x-6}" cy="${y-1}" r="2.1" fill="${t}"/><circle cx="${x+6}" cy="${y-1}" r="2.1" fill="${t}"/>`;
  const boca = h===3 ? `<path d="M${x-4} ${y+4} q4 6 8 0z" fill="#d63b76"/>` : h===2 ? `<path d="M${x-3} ${y+5} q3 3 6 0" fill="none" stroke="${t}" stroke-width="2" stroke-linecap="round"/>` : h===1 ? `<ellipse cx="${x}" cy="${y+6}" rx="2.2" ry="2.8" fill="${t}"/>` : `<path d="M${x-3} ${y+6} h6" stroke="${t}" stroke-width="2" stroke-linecap="round"/>`;
  return `<g class="lm-cara">${ojos}${boca}${h>=2?`<circle cx="${x-11}" cy="${y+4}" r="2.4" fill="#ff7aa8" opacity=".5"/><circle cx="${x+11}" cy="${y+4}" r="2.4" fill="#ff7aa8" opacity=".5"/>`:""}</g>`; };
const pct = p => p.modo==="uds" ? (p.uds>0 ? Math.max(8, Math.min(100, p.uds/Math.max(p.ini||p.uds, 1)*100)) : 0) : Math.max(0, Math.min(100, +p.nivel||0));
const estado = p => p.modo==="uds" ? ((+p.uds||0)<=0 ? 0 : p.uds<=(p.min??0) ? 1 : pct(p)>66 ? 3 : 2) : pct(p)<=(p.lav?0:3) ? 0 : pct(p)<=POCO ? 1 : pct(p)>66 ? 3 : 2;
function dibujo(p, forzar, de){
  const col = /^#[0-9a-f]{6}$/i.test(p.col||"") ? p.col : "#7c5cff", o = mez(col,"#1e1528",.34), l = mez(col,"#ffffff",.72), v = forzar==null ? pct(p) : forzar, h = forzar==null ? estado(p) : v<=3?0:v<=POCO?1:v>66?3:2, id = "lm-"+p.f+"-"+col.slice(1);
  let s = "";
  const L = LIQ[p.f];
  if(L){
    const y = L.b - (L.b-L.a)*v/100;
    s = `<defs><clipPath id="${id}"><path d="${L.c}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${mez(col,"#ffffff",.22)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${o}"/></linearGradient></defs>
      ${L.t(col===("#ffffff")?"#dfe6ee":col, o)}
      <path d="${L.c}" fill="${l}" fill-opacity=".9"/>
      <g clip-path="url(#${id})"><g class="lm-liq${de!=null?" baja":""}" style="transform:translateY(${y.toFixed(1)}px)${de!=null?`;--de:${(L.b-(L.b-L.a)*de/100).toFixed(1)}px`:""}"><path class="lm-onda" d="M-40 0 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V110 H-40Z" fill="url(#${id}g)"/></g>
        <path d="M22 34 V104" stroke="#fff" stroke-width="5" opacity=".38" stroke-linecap="round"/></g>
      ${L.asa?`<path d="M46 47 Q55 48 55 56 V68 Q55 73 50 73 H46Z" fill="#5a3b2b" fill-opacity=".55"/>`:""}
      <path d="${L.c}" fill="none" stroke="${o}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="${p.f==="garrafa"?17:20}" y="${L.et-11}" width="${p.f==="garrafa"?38:34}" height="24" rx="8" fill="#fffdf9" opacity=".95"/>${cara(p.f==="garrafa"?36:37, L.et-1, h)}`;
  } else {
    const b = `stroke="${o}" stroke-width="2.4" stroke-linejoin="round"`, F = {
      caja: `<path d="M10 52 H64 V98 Q64 104 58 104 H16 Q10 104 10 98Z" fill="${col}" ${b}/><path d="M10 52 L17 38 H57 L64 52Z" fill="${mez(col,"#ffffff",.35)}" ${b}/><path d="M28 38 h18 l3 14 h-24z" fill="${o}" opacity=".35"/><rect x="18" y="64" width="38" height="28" rx="8" fill="#fffdf9"/>${cara(37,77,h)}`,
      rollo: `${v>66?`<g transform="translate(0 -38)">${rolloH(false)}</g>`:""}${rolloH(true,h)}`,
      rolloc:`<ellipse cx="37" cy="26" rx="21" ry="8" fill="#fff" stroke="#cbbfd8" stroke-width="2.2"/><path d="M16 26 V96 Q37 110 58 96 V26 Q37 40 16 26Z" fill="#fff" stroke="#cbbfd8" stroke-width="2.2"/><ellipse cx="37" cy="26" rx="7" ry="3" fill="#c79a6b"/><path d="M16 52 Q37 66 58 52 M16 82 Q37 96 58 82" stroke="#9ecbff" stroke-width="2.4" fill="none" stroke-dasharray="4 4"/>${cara(37,73,h)}`,
      bolsas:`<path d="M10 58 Q10 48 20 48 H56 Q64 48 64 58 V94 Q64 104 54 104 H20 Q10 104 10 94Z" fill="${col}" ${b}/><path d="M20 48 Q28 56 20 64 Q12 56 20 48Z" fill="${o}"/><path d="M52 48 q4 -14 -6 -18 q-3 9 -9 9 q-6 0 -9 -8 q-8 6 -3 17z" fill="${mez(col,"#ffffff",.18)}" ${b}/><path d="M27 47 h24" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/><rect x="22" y="66" width="34" height="26" rx="8" fill="#fffdf9"/>${cara(39,78,h)}`,
      esponja:`<path d="M9 66 Q9 60 15 60 H59 Q65 60 65 66 V96 Q65 104 57 104 H17 Q9 104 9 96Z" fill="${col}" ${b}/><path d="M9 70 V64 Q9 54 17 54 H57 Q65 54 65 64 V70Z" fill="#2fae78" stroke="#1c7a53" stroke-width="2.4"/><g fill="${o}" opacity=".28"><circle cx="16" cy="80" r="2.4"/><circle cx="58" cy="78" r="3"/><circle cx="20" cy="96" r="3"/><circle cx="54" cy="97" r="2"/></g><g fill="#fff" opacity=".85" class="lm-pompa"><circle cx="20" cy="44" r="5"/><circle cx="30" cy="36" r="3"/><circle cx="55" cy="45" r="4"/></g>${cara(37,86,h)}`,
      bayeta:`<path d="M8 76 Q22 68 37 76 T66 74 V96 Q52 106 37 98 T8 98Z" fill="${mez(col,"#1e1528",.14)}" ${b}/><path d="M10 54 Q24 46 38 54 T64 52 V84 Q50 94 36 86 T10 86Z" fill="${col}" ${b}/><path d="M10 60 Q24 52 38 60 T64 58" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8" stroke-dasharray="3 4"/>${cara(37,73,h)}`,
      guante:`<path d="M20 104 V70 L11 58 Q7 51 13 48 Q18 46 22 53 L25 58 V28 Q25 22 30 22 Q35 22 35 28 V20 Q35 14 40 14 Q45 14 45 20 V28 Q45 23 50 23 Q54 23 54 29 V38 Q54 34 58 34 Q62 34 62 40 V68 Q62 76 57 82 V104Z" fill="${col}" ${b}/><path d="M35 28 V48 M45 28 V48 M54 38 V50" stroke="${o}" stroke-width="2"/><rect x="17" y="94" width="43" height="11" rx="4" fill="${mez(col,"#ffffff",.4)}" ${b}/>${cara(41,68,h)}`,
      fregona:`<path d="M37 6 V54" stroke="#c98a4b" stroke-width="6" stroke-linecap="round"/><path d="M22 60 Q22 50 37 50 Q52 50 52 60 V66 H22Z" fill="${col}" ${b}/><path d="M22 66 Q8 86 12 102 Q18 107 23 101 Q28 108 34 102 Q38 108 44 102 Q50 107 54 101 Q60 105 63 100 Q64 84 52 66Z" fill="#fffaf2" stroke="#cbbfd8" stroke-width="2.4"/><path d="M27 70 Q22 86 23 100 M47 70 Q53 86 54 100" stroke="${mez(col,"#ffffff",.4)}" stroke-width="3" fill="none"/>${cara(37,84,h)}`,
      escoba:`<path d="M37 4 V54" stroke="#c98a4b" stroke-width="6" stroke-linecap="round"/><path d="M20 62 Q20 50 37 50 Q54 50 54 62 L62 102 Q37 108 12 102Z" fill="${col}" ${b}/><path d="M22 92 L20 103 M32 94 L31 105 M43 94 L44 105 M52 92 L55 103" stroke="${o}" stroke-width="2.4"/>${cara(37,76,h)}` };
    s = F[p.f] || F.caja;
  }
  return `<svg viewBox="0 0 74 108" class="lm-svg e${h}" aria-hidden="true">${s}</svg>`;
}
function rolloH(conCara, h){ return `<path d="M10 74 Q10 64 20 64 H56 Q66 64 66 84 Q66 104 56 104 H20 Q10 104 10 94Z" fill="#fff" stroke="#cbbfd8" stroke-width="2.2"/><ellipse cx="56" cy="84" rx="9" ry="20" fill="#f6f0fa" stroke="#cbbfd8" stroke-width="2.2"/><ellipse cx="56" cy="84" rx="3.4" ry="7.5" fill="#c79a6b"/><path d="M12 101 v5 h12 v-3" fill="#fff" stroke="#cbbfd8" stroke-width="2"/>${conCara?cara(28,83,h):""}`; }

/* ---------- Cuánto queda y para cuántos días ---------- */
const dias = f => f ? Math.max(0, -diasHasta(f)) : 0;
/* Solo con datos vuestros: ritmo desde que se abrió, o lo que duró el anterior */
function quedan(p){
  if(estado(p)===0) return null;
  const lleno = p.modo==="uds" ? (p.ini||p.uds) : 100, ahora = p.modo==="uds" ? p.uds : p.nivel, usado = lleno-ahora, d = p.ab && p.rev ? diasHasta(p.rev)-diasHasta(p.ab) : 0;
  let r = null;
  if(d>=4 && usado>=lleno*.2) r = d*ahora/usado; else if(p.dura) r = p.dura*ahora/lleno;
  if(r==null) return null;
  return Math.round(r - dias(p.rev));
}
const cuanto = d => d<=0 ? "Quizá ya quede poco: échale un ojo" : d===1 ? "Queda para 1 día" : d<21 ? `Queda para unos ${d} días` : d<60 ? `Queda para unas ${Math.round(d/7)} semanas` : `Queda para unos ${Math.round(d/30)} meses`;
const texto = p => p.modo==="uds" ? (p.uds>0 ? `${p.uds} ${p.uds===1?"unidad":"unidades"}` : "No queda") : ["Se acabó","Queda poco","Por la mitad","Casi lleno"][estado(p)];

/* ---------- Compra ---------- */
const L = () => { if(!Array.isArray(S.limpio)) S.limpio = []; return S.limpio; };
const busca = id => L().find(x=>x.id===id);
const compraDe = p => (S.compras||[]).find(c=>!c.hecho && (c.limp===p.id || norm(c.nombre)===norm(p.nombre)));
const productoDe = c => busca(c.limp) || L().find(p=>norm(p.nombre)===norm(c.nombre)) || (r => r && r.k && L().find(p=>p.k===r.k))(reconocer(c.nombre)) || null;
const esLimp = c => c.limp===false ? false : !!(c.limp || reconocer(c.nombre));
const falta = p => estado(p)<=1 && !(p.rep>0);
function apuntar(p, auto){ if(compraDe(p)) return false; S.compras.push({ id:uid(), nombre:p.nombre, hecho:false, por:yoA(), limp:p.id, ...(auto?{auto:true}:{}) }); return true; }
function revisarCompra(p){ if(falta(p)) return S.limpManual ? false : apuntar(p, true); S.compras = S.compras.filter(c=>!(c.auto && !c.hecho && c.limp===p.id)); return false; }
const nuevoDe = (c, nombre) => ({ id:uid(), nombre:nombre||c.n, k:c.k||"", f:c.f, col:c.col, cat:c.cat, modo:c.modo, nivel:100, rep:0, uds:c.modo==="uds"?(c.paq||[1])[0]:0, ini:c.modo==="uds"?(c.paq||[1])[0]:0, min:(c.paq||[1,0])[1], ab:hoy(), rev:hoy() });
const vib = n => { try{ navigator.vibrate && navigator.vibrate(n); }catch(e){} };

/* ---------- Lavados (Achi, 26 dic): cuántas lavadoras quedan de detergente ---------- */
const DELAV = ["detergente","suavizante"];
const kDe = p => p.k || (reconocer(p.nombre)||{}).k || "";
const lavados = p => kDe(p)==="capsulas" ? p.uds||0 : p.lav ? Math.round((p.nivel||0)*p.lav/100) : null;
const lavTxt = n => `${n} lavado${n===1?"":"s"}`;
const conQueLavo = () => L().filter(p=>["detergente","capsulas"].includes(kDe(p)) && estado(p)>0).sort((a,b)=>(lavados(b)!=null)-(lavados(a)!=null)||String(b.ult||"").localeCompare(String(a.ult||"")))[0] || null;
/* gasta un lavado de un producto; si era el último abre el repuesto o lo apunta en la compra */
function gastar(p){ const k = kDe(p); if(k==="capsulas") p.uds = Math.max(0,(p.uds||0)-1); else if(p.lav) p.nivel = Math.max(0, Math.round((lavados(p)-1)/p.lav*1000)/10); else return;
  p.rev = p.ult = hoy(); if(estado(p)===0 || lavados(p)===0){ const d = dias(p.ab); if(d>=3) p.dura = Math.round(p.dura ? (p.dura+d)/2 : d); if(p.modo==="nivel" && p.rep>0){ p.rep--; p.nivel = 100; p.ab = hoy(); } } revisarCompra(p); }
function lavadoraPuesta(){ const p = conQueLavo(); if(!p || lavados(p)==null) return null; gastar(p); L().filter(x=>kDe(x)==="suavizante" && x.lav && estado(x)>0).slice(0,1).forEach(gastar); return p; }
const avisoLav = p => { const n = lavados(p); return n ? `🧺 Queda${n===1?"":"n"} ${lavTxt(n)}` : `🛒 Era el último lavado: ${esc(p.nombre)} va a la compra`; };
window.LMlavadora = () => { const m = (S.micro||[]).find(x=>/poner.*lavadora/i.test(x.t) && x.ultima!==hoy());
  if(m && window.hechaMicro){ hechaMicro(m.id); return; } /* cuenta también como tarea de la zona Ropa (y descuenta el lavado allí) */
  const p = lavadoraPuesta(); if(p){ guardar(); vib(14); toast(avisoLav(p), 2600); } };
window.LMlavmas = id => { const p = busca(id); if(!p) return; if(kDe(p)==="capsulas") p.uds = (p.uds||0)+1; else p.nivel = Math.min(100, Math.round((lavados(p)+1)/p.lav*1000)/10); p.rev = hoy(); revisarCompra(p); guardar(); LMver(id); };
window.LMlavmenos = id => { const p = busca(id); if(!p) return; gastar(p); guardar(); LMver(id); vib(10); };
window.LMlavtotal = (id, v) => { const p = busca(id); if(!p) return; p.lav = Math.max(0, Math.min(500, Math.round(+v)||0)); guardar(); LMver(id); };
function tarjetaLav(){ const p = conQueLavo(); if(!p) return ""; const n = lavados(p), q = quedan(p);
  return `<div class="lm-lava"><div class="lm-tambor"><i></i></div><div class="grow" onclick="LMver('${p.id}')">${n==null ? `<b>¿Cuántos lavados trae?</b><small>Miradlo en la etiqueta del detergente y Vachi los cuenta.</small>` : `<b>Queda${n===1?"":"n"} ${lavTxt(n)}</b><small>${esc(p.nombre)}${q!=null&&q>0?` · ${cuanto(q).toLowerCase()}`:""}</small>`}</div>${n==null?`<button class="small" onclick="LMver('${p.id}')">Decirlo</button>`:`<button class="small" onclick="LMlavadora()">Puse una lavadora</button>`}</div>`; }
const fichaLav = p => { if(!DELAV.includes(kDe(p)) || p.modo!=="nivel") return ""; const n = lavados(p);
  return `<div class="lm-rep"><label for="lmL" style="flex:1;margin:0;font-size:.92rem;color:inherit;font-weight:400">Lavados que trae el envase</label><input id="lmL" type="number" inputmode="numeric" min="0" max="500" value="${p.lav||""}" placeholder="40" style="width:84px;text-align:center" onchange="LMlavtotal('${p.id}',this.value)"></div>
    ${n!=null?`<div class="lm-rep"><span><b>Queda${n===1?"":"n"} ${lavTxt(n)}</b></span><button class="sec small" onclick="LMlavmenos('${p.id}')" aria-label="Un lavado menos">−</button><button class="sec small" onclick="LMlavmas('${p.id}')" aria-label="Un lavado más">＋</button></div>`:""}`; };

/* ---------- Vista ---------- */
let filtro = "todo", abierto = false;
const interruptor = v => `<div class="lm-dos" role="tablist"><button class="${v==="nevera"?"on":""}" onclick="ir('nevera')">🧊 Comida</button><button class="${v==="armario"?"on":""}" onclick="ir('armario')">🧴 Limpieza${L().filter(falta).length?`<i>${L().filter(falta).length}</i>`:""}</button></div>`;
/* el líquido baja desde donde lo visteis la última vez en este móvil hasta donde está ahora */
let vistoAntes = (()=>{ try{ return JSON.parse(localStorage.getItem("vachi-armario-visto"))||{} }catch(e){ return {} } })();
const recordarVisto = () => { const n = {}; L().forEach(p=>{ n[p.id] = Math.round(pct(p)); }); if(JSON.stringify(n)===JSON.stringify(vistoAntes)) return; vistoAntes = n; try{ localStorage.setItem("vachi-armario-visto", JSON.stringify(n)); }catch(e){} };
const botella = p => { const e = estado(p), rep = p.modo==="nivel" ? p.rep||0 : 0;
  return `<button class="lm-p e${e}" onclick="LMver('${p.id}')" aria-label="${esc(p.nombre)}: ${texto(p)}">${dibujo(p, null, (a=>Math.round(pct(p))===a ? null : a)(vistoAntes[p.id]??100))}${p.modo==="uds"?`<i class="lm-n">×${p.uds||0}</i>`:rep?`<i class="lm-n">+${rep}</i>`:""}<span class="lm-et"><b>${esc(p.nombre)}</b></span></button>`; };
V.armario = () => {
  const todos = L().slice().sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),"es",{sensitivity:"base"}));
  if(!todos.length) return interruptor("armario") + `<div class="lm-mueble vacio"><div class="lm-corn"></div><div class="lm-balda"><div class="lm-fila">${["lavavajillas","multiusos","lejia","higienico"].map(k=>`<span class="lm-p fant">${dibujo({...nuevoDe(PORK[k])})}</span>`).join("")}</div><div class="lm-tabla"></div></div></div>
    <div class="card" style="text-align:center"><div class="lm-tit">Vuestro armario está por estrenar</div><p class="muted" style="margin:6px 0 14px;font-size:.92rem">Tocad lo que tenéis en casa y se coloca solo. Se tarda un minuto.</p><button onclick="LMcatalogo()">Llenar el armario</button></div>`;
  const pocos = todos.filter(p=>estado(p)<=1), faltan = todos.filter(falta), sinRev = todos.filter(p=>dias(p.rev)>=14);
  const cats = CATS.filter(([k])=>todos.some(p=>p.cat===k)); if(filtro!=="todo" && !cats.some(c=>c[0]===filtro)) filtro = "todo";
  const ver = cats.filter(([k])=>filtro==="todo"||k===filtro), entra = !abierto; abierto = true;
  const riesgo = mezclas(todos); setTimeout(recordarVisto, 900);
  return interruptor("armario") + `
  <div class="lm-res"><div><b>${faltan.length ? `Falta${faltan.length>1?"n":""} ${faltan.length} cosa${faltan.length>1?"s":""}` : pocos.length ? "Hay repuesto de todo" : "No falta nada"}</b><small>${faltan.length ? esc(faltan.slice(0,3).map(p=>p.nombre).join(", "))+(faltan.length>3?"…":"") : `${todos.length} producto${todos.length>1?"s":""} en casa`}</small></div>
    ${faltan.length ? (faltan.some(p=>!compraDe(p)) ? `<button class="small" onclick="LMapuntarTodo()">🛒 Apuntar</button>` : `<button class="small sec" onclick="ir('compras')">🛒 En la lista ✓</button>`) : ""}</div>
  ${filtro==="todo"||filtro==="ropa"?tarjetaLav():""}
  ${cats.length>1?`<div class="lm-filtros">${[["todo","","Todo"],...cats].map(([k,e,n])=>`<button class="${filtro===k?"on":""}" onclick="LMfiltro('${k}')">${e} ${n}</button>`).join("")}</div>`:""}
  <div class="lm-mueble${entra?" abre":""}"><div class="lm-corn"></div>${ver.map(([k,e,n])=>`<div class="lm-balda"><div class="lm-cat">${e} ${n}</div><div class="lm-fila">${todos.filter(p=>p.cat===k).map(botella).join("")}${`<span class="lm-p hueco"></span>`.repeat((4-todos.filter(p=>p.cat===k).length%4)%4)}</div><div class="lm-tabla"></div></div>`).join("")}
    <div class="lm-patas"></div>${entra?`<div class="lm-puerta i"><u></u></div><div class="lm-puerta d"><u></u></div>`:""}</div>
  <div class="lm-acc"><button onclick="LMcatalogo()">＋ Añadir</button><button class="sec" onclick="LMrepaso()">👀 Repaso${sinRev.length?` <i>${sinRev.length}</i>`:""}</button><button class="sec" onclick="LMcon()">🪄 ¿Con qué limpio…?</button></div>
  ${riesgo.length?`<button class="lm-ojo" onclick="LMmezclas()"><span>⚠️</span><div><b>Estos dos, nunca juntos</b><small>${esc(riesgo[0].a)} y ${esc(riesgo[0].b)}: ${riesgo[0].por}</small></div><em>Ver</em></button>`:""}
  <div class="lm-auto"><div><b>Apuntar solo lo que se acaba</b><small>Cuando queda poco y no hay repuesto, va a la compra.</small></div><button class="lp-sw${S.limpManual?"":" on"}" aria-label="Apuntar solo lo que se acaba" onclick="LMauto()"><i></i></button></div>`;
};
window.LMfiltro = k => { filtro = k; pintar(); };
window.LMauto = () => { S.limpManual = !S.limpManual; if(!S.limpManual) L().forEach(p=>falta(p)&&apuntar(p,true)); guardar(); };
window.LMapuntarTodo = () => { let n = 0; L().filter(falta).forEach(p=>{ if(apuntar(p)) n++; }); guardar(); toast(`🛒 ${n} cosa${n===1?"":"s"} en la lista de la compra`); };

/* ---------- Ficha ---------- */
window.LMver = id => { const p = busca(id); if(!p) return; const q = quedan(p), m = QUI[quimDe(p)], en = compraDe(p);
  abrir(`<div class="lm-ficha"><div class="lm-gran" id="lmG">${dibujo(p)}</div><div class="lm-fd"><h3>${esc(p.nombre)}</h3><b id="lmT">${texto(p)}</b><small id="lmQ">${q==null?"Vachi aprenderá cuánto os dura":cuanto(q)}</small></div></div>
    ${p.modo==="uds" ? `<div class="lm-mas"><button class="sec" onclick="LMuds('${id}',-1)" aria-label="Quitar una">−</button><b>${p.uds||0}</b><button class="sec" onclick="LMuds('${id}',1)" aria-label="Añadir una">＋</button></div>`
      : `<label for="lmR">¿Cuánto queda?</label><input id="lmR" class="lm-r" type="range" min="0" max="100" step="5" value="${pct(p)}" style="--c:${p.col}" oninput="LMprev('${id}',this.value)" onchange="LMnivel('${id}',this.value)">
         <div class="lm-rapido">${[[100,"Lleno"],[50,"Mitad"],[20,"Poco"]].map(([v,t])=>`<button class="sec small" onclick="LMnivel('${id}',${v},true)">${t}</button>`).join("")}</div>
         <div class="lm-rep"><span>Repuestos sin abrir</span><button class="sec small" onclick="LMrep('${id}',-1)" aria-label="Quitar repuesto">−</button><b>${p.rep||0}</b><button class="sec small" onclick="LMrep('${id}',1)" aria-label="Añadir repuesto">＋</button></div>`}
    ${fichaLav(p)}
    ${m?`<div class="lm-quim">⚠️ <span><b>No mezclar</b> con ${m.no}.</span></div>`:""}
    <div class="lm-botones"><button onclick="LMacabo('${id}')">${p.modo==="nivel"&&p.rep>0?"Se acabó, abro el repuesto":"Se acabó"}</button>${en?`<button class="sec" onclick="cerrar();ir('compras')">🛒 Está en la lista ✓</button>`:`<button class="sec" onclick="LMcomprar('${id}')">🛒 Apuntar a la compra</button>`}
    ${yoA()&&typeof avisarA==="function"&&(window.VYA_CONFIG||{}).push?`<button class="sec" onclick="LMpedir('${id}')">📣 Pedírselo a ${esc(otra(yoA()))}</button>`:""}</div>
    <div class="row"><button class="ghost" onclick="LMeditar('${id}')">✏️ Editar</button><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`); };
window.LMprev = (id, v) => { const p = busca(id), g = document.getElementById("lmG"), t = document.getElementById("lmT"); if(!p||!g) return; g.innerHTML = dibujo(p, +v); t.textContent = texto({...p, nivel:+v}); };
function poner(p, v){ v = Math.max(0, Math.min(100, +v)); if(v > pct(p)+30){ p.ab = hoy(); } p.nivel = v; p.rev = hoy(); }
window.LMnivel = (id, v, rep) => { const p = busca(id); if(!p) return; poner(p, v); const ap = revisarCompra(p); guardar(); LMver(id); if(rep) vib(12); if(ap) toast(`🛒 Queda poco: ${esc(p.nombre)} va a la compra`); };
window.LMuds = (id, d) => { const p = busca(id); if(!p) return; p.uds = Math.max(0, (p.uds||0)+d); if(d>0){ p.ini = Math.max(p.ini||0, p.uds); if(p.uds===1) p.ab = hoy(); } p.rev = hoy(); const ap = revisarCompra(p); guardar(); LMver(id); vib(8); if(ap) toast(`🛒 Queda poco: ${esc(p.nombre)} va a la compra`); };
window.LMrep = (id, d) => { const p = busca(id); if(!p) return; p.rep = Math.max(0, (p.rep||0)+d); revisarCompra(p); guardar(); LMver(id); vib(8); };
window.LMacabo = id => { const p = busca(id); if(!p) return; const d = dias(p.ab); if(d>=3 && estado(p)!==0) p.dura = Math.round(p.dura ? (p.dura+d)/2 : d); p.rev = hoy();
  if(p.modo==="nivel" && p.rep>0){ p.rep--; p.nivel = 100; p.ab = hoy(); toast(`🧴 ${esc(p.nombre)} nuevo abierto. ${p.rep?`Queda${p.rep>1?"n":""} ${p.rep} de repuesto`:"Era el último repuesto"}`, 2800); }
  else { p.nivel = 0; p.uds = 0; apuntar(p); toast(`🛒 ${esc(p.nombre)} añadido a compras`); }
  cerrar(); guardar(); };
window.LMcomprar = id => { const p = busca(id); if(!p) return; apuntar(p); guardar(); cerrar(); toast(`🛒 ${esc(p.nombre)} añadido a compras`); };
window.LMpedir = id => { const p = busca(id); if(!p) return; apuntar(p); guardar(); try{ avisarA(otra(yoA()), `🧴 ${estado(p)===0?"Se acabó":"Queda poco"}: ${p.nombre}`, `${yoA()} te pide que lo compres si pasas por el súper`, "./?v=compras", "armario"); }catch(e){} cerrar(); toast(`📣 Avisada ${esc(otra(yoA()))}, y apuntado en la compra`); };

/* ---------- Añadir y editar ---------- */
let sel = new Set();
window.LMcatalogo = () => { sel = new Set(); pintarCat(); };
function pintarCat(){ const ya = new Set(L().map(p=>p.k));
  abrir(`<h3 style="margin-bottom:2px">¿Qué tenéis en casa?</h3><div class="muted">Tocad todo lo que haya. Entra como lleno y luego lo ajustáis.</div>
    <div class="lm-catalogo">${CATS.map(([k,e,n])=>`<h4>${e} ${n}</h4><div class="lm-cg">${CATALOGO.filter(c=>c.cat===k).map(c=>`<button class="${sel.has(c.k)?"on":""}${ya.has(c.k)?" ya":""}" ${ya.has(c.k)?"disabled":""} data-k="${c.k}" aria-pressed="${sel.has(c.k)}" onclick="LMsel('${c.k}',this)">${dibujo(nuevoDe(c))}<b>${c.n}</b></button>`).join("")}</div>`).join("")}</div>
    <div class="lm-pie"><button class="sec" onclick="LMeditar('')">Otro producto</button><button id="lmMeter" onclick="LMmeter()" disabled>Colocar</button></div>`); }
window.LMsel = (k, b) => { sel.has(k) ? sel.delete(k) : sel.add(k); b.classList.toggle("on", sel.has(k)); b.setAttribute("aria-pressed", sel.has(k)); vib(8); const m = document.getElementById("lmMeter"); m.disabled = !sel.size; m.textContent = sel.size ? `Colocar ${sel.size}` : "Colocar"; };
window.LMmeter = () => { const n = sel.size; if(!n) return; sel.forEach(k=>{ if(!L().some(p=>p.k===k)) L().push(nuevoDe(PORK[k])); }); sel.clear(); abierto = false; cerrar(); guardar(); toast(`🧴 ${n} producto${n>1?"s":""} en el armario`); };
let ED = null;
window.LMeditar = id => { const p = busca(id); ED = p ? {...p} : { ...nuevoDe(GEN,""), id:"", nombre:"", tocado:false }; pintarEd(); };
function pintarEd(){ const p = ED;
  abrir(`<h3>${p.id?"Editar":"Nuevo"} producto</h3><div class="lm-edc"><div class="lm-gran" id="lmE">${dibujo(p)}</div><div class="grow"><label for="lmN">Nombre</label><input id="lmN" value="${esc(p.nombre)}" placeholder="Limpiador de horno" oninput="LMed('nombre',this.value)"></div></div>
    <label>Forma</label><div class="lm-ff">${FORMAS.map(([f,n])=>`<button class="${p.f===f?"on":""}" title="${n}" aria-label="${n}" onclick="LMed('f','${f}')">${dibujo({...p,f,nivel:70,uds:3,ini:3})}</button>`).join("")}</div>
    <label>Color</label><div class="lm-cc">${COLORES.map(c=>`<button class="${p.col===c?"on":""}" style="background:${c}" aria-label="Color ${c}" onclick="LMed('col','${c}')"></button>`).join("")}</div>
    <div class="lm-2"><div><label for="lmC">Sección</label><select id="lmC" onchange="LMed('cat',this.value)">${CATS.map(([k,e,n])=>`<option value="${k}"${p.cat===k?" selected":""}>${e} ${n}</option>`).join("")}</select></div>
      <div><label for="lmM">Se mide por</label><select id="lmM" onchange="LMed('modo',this.value)"><option value="nivel"${p.modo==="nivel"?" selected":""}>Cuánto queda</option><option value="uds"${p.modo==="uds"?" selected":""}>Unidades</option></select></div></div>
    ${p.modo==="uds"?`<div class="lm-2"><div><label for="lmU">Hay</label><input id="lmU" type="number" min="0" max="999" value="${p.uds||0}" oninput="LMed('uds',this.value)"></div><div><label for="lmI">Avisar si quedan</label><input id="lmI" type="number" min="0" max="999" value="${p.min??0}" oninput="LMed('min',this.value)"></div></div>`:""}
    <div class="row">${p.id?`<button class="sec" onclick="LMborrar('${p.id}')">Borrar</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="LMguardar()">Guardar</button></div>`); }
window.LMed = (c, v) => { if(!ED) return; if(c==="uds"||c==="min") v = Math.max(0, Math.min(999, Math.round(+v)||0)); ED[c] = v;
  if(c==="nombre"){ if(!ED.id && !ED.tocado){ const r = reconocer(v); if(r && r.k!==ED.k){ Object.assign(ED,{k:r.k,f:r.f,col:r.col,cat:r.cat,modo:r.modo}); if(r.modo==="uds"&&!ED.uds){ ED.uds = r.paq[0]; ED.min = r.paq[1]; } const foco = document.getElementById("lmN").selectionStart; pintarEd(); const n = document.getElementById("lmN"); n.focus(); n.setSelectionRange(foco,foco); } } return; }
  if(c==="uds"||c==="min"){ document.getElementById("lmE").innerHTML = dibujo({...ED,ini:Math.max(ED.ini||0,ED.uds)}); return; }
  ED.tocado = true; const y = document.getElementById("dlg").scrollTop; pintarEd(); document.getElementById("dlg").scrollTop = y; };
window.LMguardar = () => { const n = (ED.nombre||"").trim(); if(!n){ document.getElementById("lmN").focus(); toast("Ponle un nombre"); return; }
  const { tocado, ...d } = ED; d.nombre = n; if(d.modo==="uds") d.ini = Math.max(d.ini||0, d.uds||0, 1); const real = busca(d.id);
  if(real){ const cambio = real.uds!==d.uds; Object.assign(real, { nombre:d.nombre, f:d.f, col:d.col, cat:d.cat, modo:d.modo, uds:d.uds, ini:d.ini, min:d.min }); if(cambio) real.rev = hoy(); revisarCompra(real); }
  else { d.id = uid(); L().push(d); revisarCompra(d); }
  cerrar(); guardar(); };
let bor = 0; window.LMborrar = id => { if(Date.now()-bor>3000){ bor = Date.now(); toast("Toca otra vez para borrarlo"); return; } bor = 0; S.limpio = L().filter(p=>p.id!==id); S.compras.forEach(c=>{ if(c.limp===id) c.limp = true; }); cerrar(); guardar(); };

/* ---------- Repaso rápido: de uno en uno, primero lo que hace más que no se mira ---------- */
let RP = null;
window.LMrepaso = () => { const ids = L().slice().sort((a,b)=>dias(b.rev)-dias(a.rev)||pct(a)-pct(b)).slice(0,12).map(p=>p.id); if(!ids.length) return; RP = { ids, i:0, ap:0 }; pintarRep(); };
function pintarRep(){ const p = busca(RP.ids[RP.i]); if(!p){ RP.i++; return RP.i<RP.ids.length ? pintarRep() : finRep(); }
  const ops = p.modo==="uds" ? (PORK[p.k]||{paq:[1]}).paq[0]>=20 ? [[0,"Ninguna"],[5,"5"],[10,"10"],[20,"20"],[30,"30"],[40,"40+"]] : [[0,"Ninguna"],[1,"1"],[2,"2"],[4,"4"],[6,"6"],[10,"10+"]] : [[0,"Nada"],[20,"Poco"],[50,"Mitad"],[100,"Lleno"]];
  abrir(`<div class="lm-rp"><div class="bar"><i style="width:${RP.i/RP.ids.length*100}%"></i></div><small>${RP.i+1} de ${RP.ids.length}</small><div class="lm-gran g">${dibujo(p)}</div><h3>${esc(p.nombre)}</h3><p class="muted">${p.modo==="uds"?"¿Cuántas hay?":"¿Cuánto queda?"}</p>
    <div class="lm-ops n${ops.length}">${ops.map(([v,t])=>`<button class="sec" onclick="LMrp(${v})">${t}</button>`).join("")}</div><div class="row"><button class="ghost" onclick="LMrp(null)">Saltar</button><span class="grow"></span><button class="ghost" onclick="LMrpFin()">Terminar</button></div></div>`); }
window.LMrp = v => { const p = busca(RP.ids[RP.i]); if(p && v!=null){ if(p.modo==="uds"){ if(v>(p.uds||0)) p.ab = hoy(); p.uds = v; p.ini = Math.max(p.ini||0, v); p.rev = hoy(); } else poner(p, v); if(revisarCompra(p)) RP.ap++; RP.n = (RP.n||0)+1; guardar(); vib(10); }
  RP.i++; RP.i<RP.ids.length ? pintarRep() : finRep(); };
window.LMrpFin = () => finRep();
function finRep(){ const n = RP.n||0, ap = RP.ap; if(!n){ cerrar(); return; }
  const premio = n>=Math.min(3,L().length) && (!S.limpRepaso || -diasHasta(S.limpRepaso)>=7); if(premio){ S.limpRepaso = hoy(); darPuntos(yoA(), 5, "Repaso del armario 🧴", "limpieza"); guardar(); }
  abrir(`<div class="focus"><div style="font-size:3rem">🫧</div><div class="task">Armario al día</div><p class="muted">${n} producto${n>1?"s":""} revisado${n>1?"s":""}${ap?` y ${ap} apuntado${ap>1?"s":""} en la compra`:". No hace falta comprar nada nuevo"}.${premio?" +5⭐":""}</p><div class="row" style="justify-content:center">${ap?`<button onclick="cerrar();ir('compras')">Ver la compra</button>`:""}<button class="${ap?"sec":""}" onclick="cerrar()">Listo</button></div></div>`); }

/* ---------- Lo que nunca se mezcla ---------- */
const QUI = {
  lejia:{ n:"Lejía", no:"amoniaco, vinagre, antical, limpiador de váter ácido, alcohol ni agua oxigenada" },
  amoniaco:{ n:"Amoniaco", no:"lejía ni productos que la lleven" },
  acido:{ n:"Ácidos (antical, vinagre)", no:"lejía, desatascador ni agua oxigenada" },
  wc:{ n:"Limpiador de váter", no:"lejía ni otros productos: muchos llevan ácido y otros llevan lejía" },
  alcohol:{ n:"Alcohol", no:"lejía" },
  sosa:{ n:"Desatascador", no:"ningún otro producto, y menos ácidos o lejía" },
  oxi:{ n:"Quitamanchas con oxígeno", no:"lejía, vinagre ni antical" } };
const PARES = [["lejia","amoniaco","suelta gases tóxicos (cloraminas)"],["lejia","acido","suelta gas cloro"],["lejia","wc","puede soltar gas cloro"],["sosa","acido","reacciona con mucho calor y salpica"],["sosa","lejia","puede soltar gases y calor"],["lejia","alcohol","forma sustancias tóxicas"],["lejia","oxi","reacciona con fuerza"]];
const quimDe = p => { const r = PORK[p.k] || reconocer(p.nombre); return r ? r.q : ""; };
function mezclas(ps){ const por = {}; ps.forEach(p=>{ const q = quimDe(p); if(q && !por[q]) por[q] = p.nombre; }); return PARES.filter(([a,b])=>por[a]&&por[b]).map(([a,b,t])=>({a:por[a],b:por[b],por:t})); }
window.LMmezclas = () => abrir(`<h3>⚠️ Nunca juntos</h3><p class="muted" style="margin-top:0">Podéis tenerlos en casa sin problema. Lo importante es no usarlos a la vez ni uno detrás de otro sin aclarar bien.</p>
  ${mezclas(L()).map(m=>`<div class="lm-par"><b>${esc(m.a)}</b><i>✕</i><b>${esc(m.b)}</b><small>${m.por}</small></div>`).join("")}
  <div class="lm-quim"><span>Si se mezclan por error: salid, ventilad y no respiréis el gas. Toxicología, 24 h: <a href="tel:+34915620420"><b>91 562 04 20</b></a>. Si alguien se encuentra mal, <a href="tel:112"><b>112</b></a>.</span></div>
  <div class="row"><span class="grow"></span><button onclick="cerrar()">Entendido</button></div>`);

/* ---------- ¿Con qué limpio…? ---------- */
const CON = [
  ["🍳","Grasa de la cocina",["quitagrasas","lavavajillas","bayeta"],"Echa el quitagrasas, espera unos minutos y retira con bayeta húmeda. Con la placa fría."],
  ["🚿","Cal en grifos y mampara",["antical","vinagre","bayeta"],"Deja actuar unos minutos y aclara bien. En mármol o piedra natural no: el ácido se los come."],
  ["🚽","Váter",["wc","guantes"],"Aplica bajo el borde, deja actuar lo que diga el bote, frota y tira de la cadena. Sin añadir lejía."],
  ["🖤","Moho en las juntas",["lejia","guantes"],"Ventila, ponte guantes, usa la lejía diluida y sola, espera unos minutos y aclara mucho."],
  ["🪞","Espejos y cristales",["cristales","bayeta","cocinap"],"Poco producto en el trapo, no en el espejo. Termina con uno seco para que no queden marcas."],
  ["🍝","Mancha de grasa en la ropa",["lavavajillas","quitamanchas","detergente"],"Una gota de lavavajillas, frota con cuidado, espera 10 minutos y a la lavadora. Prueba antes en una esquina."],
  ["🍷","Vino en la tela",["cocinap","quitamanchas"],"Absorbe sin frotar, moja con agua fría y quitamanchas. Cuanto antes, mejor."],
  ["🔥","Vitrocerámica",["vitro","bayeta"],"Siempre fría. Crema, bayeta suave y aclarar. Nada de estropajo verde."],
  ["🪵","Suelo de madera o parqué",["friegasuelos","fregona"],"Fregona muy escurrida y un producto apto para madera. El agua de más lo hincha."],
  ["🧊","La nevera por dentro",["bicarbonato","bayeta"],"Agua templada con un poco de bicarbonato, y secar. No deja olor en la comida."],
  ["🛋️","Polvo de los muebles",["bayeta","polvo"],"Bayeta de microfibra apenas húmeda, de arriba abajo. El suelo, al final."] ];
window.LMcon = i => { if(i==null) return abrir(`<h3>🪄 ¿Con qué limpio…?</h3><div class="lm-con">${CON.map(([e,n],k)=>`<button onclick="LMcon(${k})"><span>${e}</span>${n}</button>`).join("")}</div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
  const [e,n,ks,t] = CON[i]; abrir(`<h3>${e} ${n}</h3><div class="lm-usa">${ks.map(k=>{ const p = L().find(x=>x.k===k), c = PORK[k], hay = p && estado(p)>0; return `<div class="${hay?"":"no"}">${dibujo(hay?p:nuevoDe(c))}<b>${esc(hay?p.nombre:c.n)}</b><small>${hay?texto(p):p?"Se acabó":"No lo tenéis"}</small></div>`; }).join("")}</div><p style="line-height:1.55;margin:12px 0">${t}</p><div class="muted">Mirad siempre la etiqueta del producto.</div><div class="row"><button class="ghost" onclick="LMcon()">‹ Otra cosa</button><span class="grow"></span><button onclick="cerrar()">¡A ello!</button></div>`); };

/* ---------- Unión con compra, ticket, nevera, zonas y Más ---------- */
function comprar(c){ let p = productoDe(c);
  if(!p){ const r = reconocer(c.nombre); p = nuevoDe(r||GEN, c.nombre); L().push(p); c.lmv = { q:"nuevo" }; }
  else if(p.modo==="uds"){ const n = Math.max(1, (PORK[p.k]||{paq:[p.ini||1]}).paq[0]); c.lmv = { q:"uds", n, ini:p.ini||0 }; p.uds = (p.uds||0)+n; p.ini = Math.max(p.uds, n); p.ab = p.rev = hoy(); }
  else if(estado(p)===0){ c.lmv = { q:"nivel", n:+p.nivel||0, ab:p.ab||"" }; p.nivel = 100; p.ab = p.rev = hoy(); }
  else { c.lmv = { q:"rep" }; p.rep = (p.rep||0)+1; }
  c.limp = p.id; return p; }
function descomprar(c){ const p = busca(c.limp), v = c.lmv||{}; if(p){ if(v.q==="nuevo"){ S.limpio = L().filter(x=>x.id!==p.id); c.limp = true; } else if(v.q==="uds"){ p.uds = Math.max(0,(p.uds||0)-v.n); p.ini = v.ini||p.ini; } else if(v.q==="nivel"){ p.nivel = v.n; p.ab = v.ab; } else if(v.q==="rep") p.rep = Math.max(0,(p.rep||0)-1); } c.lmv = null; }
window.LMmarcar = id => { const c = S.compras.find(x=>x.id===id); if(!c) return; c.hecho = !c.hecho; if(c.hecho){ const p = comprar(c); toast(`🧴 ${esc(p.nombre)} ya está en el armario`,1800); } else { descomprar(c); toast(`↩️ ${esc(c.nombre)} vuelve a la lista`,1600); } guardar(); };
window.LMlisto = () => { const h = S.compras.filter(c=>c.hecho&&esLimp(c)); if(!h.length) return; S.compras = S.compras.filter(c=>!h.includes(c)); darPuntos(yoA(), 5, `Compra de limpieza guardada (${h.length})`, "compras"); guardar(); };
window.LMnoes = id => { const c = S.compras.find(x=>x.id===id); if(!c) return; c.limp = false; guardar(); toast(`🧊 ${esc(c.nombre)} pasa a comida`); };
window.LMsies = id => { const c = S.compras.find(x=>x.id===id); if(!c) return; c.limp = true; cerrar(); guardar(); toast(`🧴 ${esc(c.nombre)} pasa a limpieza`); };
window.LMmover = () => abrir(`<h3>¿Qué es de limpieza?</h3><div class="lm-con">${S.compras.filter(c=>!c.hecho&&!esLimp(c)).map(c=>`<button onclick="LMsies('${c.id}')">${esc(c.nombre)}</button>`).join("")}</div><div class="row"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
function tarjetaCompra(){ const cs = S.compras.filter(esLimp).sort(nvAZ), seAcabo_ = c => { const p = productoDe(c); return !!p && estado(p)===0 && !(p.rep>0); }, pend = cs.filter(c=>!c.hecho), hechos = cs.filter(c=>c.hecho), comida = S.compras.some(c=>!c.hecho&&!esLimp(c));
  const mini = c => { const p = productoDe(c), r = reconocer(c.nombre); return `<span class="lm-mini">${dibujo(p ? {...p,nivel:100,uds:9,ini:9} : nuevoDe(r||GEN))}</span>`; };
  if(!cs.length) return comida ? `<button class="ghost lm-mover" onclick="LMmover()">🧴 ¿Hay algo de limpieza en la lista? Sepáralo</button>` : "";
  return `<div class="card lm-compra"><div class="row"><h2 class="grow" style="margin:0">🧴 Limpieza de casa (${pend.length})</h2>${hechos.length?`<button class="small" onclick="LMlisto()">Listo, limpiar</button>`:""}</div>
    ${pend.map(c=>`<div class="item${seAcabo_(c)?" cp-f agot":""}">${`<button class="check" aria-label="Comprado: ${esc(c.nombre)}" onclick="LMmarcar('${c.id}')"></button>`}${mini(c)}<span class="grow"><b style="font-weight:650">${esc(c.nombre)}</b>${c.cant?` <span class="muted">${esc(c.cant)}</span>`:""}${seAcabo_(c)?`<small>Se acabó</small>`:c.auto?`<small class="muted" style="display:block">Se está acabando</small>`:""}</span><button class="ghost" title="Es comida" aria-label="Pasar a comida" onclick="LMnoes('${c.id}')">🧊</button><button class="ghost" aria-label="Quitar" onclick="borrar('compras','${c.id}')">✕</button></div>`).join("")}
    ${hechos.map(c=>`<div class="item"><button class="check done" aria-label="Desmarcar ${esc(c.nombre)}" onclick="LMmarcar('${c.id}')"></button>${mini(c)}<span class="grow done-text">${esc(c.nombre)}</span><small class="muted">en el armario</small></div>`).join("")}
    ${comida?`<button class="ghost lm-mover" onclick="LMmover()">Separar otra cosa de la lista</button>`:""}</div>`; }
/* la lista de comida se pinta sin lo de limpieza; el resto de la vista sigue siendo la original */
const sinLimp = f => { const t = S.compras; S.compras = t.filter(c=>!esLimp(c)); try{ return f(); }finally{ S.compras = t; } };

document.addEventListener("DOMContentLoaded", ()=>{
  try{ TITULOS.armario = ["Armario de","limpieza"]; }catch(e){}
  if(V.compras){ const b = V.compras; V.compras = () => { const h = sinLimp(b), t = tarjetaCompra(), i = h.indexOf('<button class="tk-lanzar"'); return i<0 ? h+t : h.slice(0,i)+t+h.slice(i); }; }
  if(V.nevera){ const b = V.nevera; V.nevera = () => interruptor("nevera") + b(); }
  /* si algo de limpieza se marca o se guarda por el camino de siempre, va al armario igualmente */
  const mc = window.marcarCompra; window.marcarCompra = function(id){ const c = S.compras.find(x=>x.id===id); return c && esLimp(c) && !c.nev ? LMmarcar(id) : mc.apply(this, arguments); };
  const gc = window.guardarCompra; window.guardarCompra = function(){ const h = S.compras.filter(c=>c.hecho&&esLimp(c)&&!c.nev); h.forEach(c=>c.hecho=false); try{ return gc.apply(this, arguments); } finally { if(h.length){ h.forEach(c=>{ c.hecho = true; }); guardar(); } } };
  /* ticket del súper */
  const lim = x => { if(x.lm!=null) return x.lm; const r = reconocer(x.nombre); return !!r || (x.tipo==="limpieza" && !/champu|gel\b|desodor|dent|compresa|tampon|panal|maquinilla|crema|algodon|pilas|bombilla|bano y ducha/.test(norm(x.nombre))); };
  if(window.revisarTicket && window.meterTicket){
    const rv = window.revisarTicket; window.revisarTicket = function(){ const t = window.TK(); t.forEach(x=>{ if(!x.lmv0){ x.lmv0 = true; if(x.nombre && lim(x)) x.ok = true; } }); rv.apply(this, arguments);
      document.querySelectorAll("#dlg .tk-it").forEach((el,k)=>{ const x = t[k]; if(!x||!x.nombre||!lim(x)) return; const f = el.querySelector(".tk-fila"); if(!f) return; f.querySelectorAll("select,input[type=date]").forEach(n=>n.remove()); f.insertAdjacentHTML("beforeend", `<span class="lm-tk">🧴 Al armario de limpieza</span>`); const s = el.querySelector(".tk-chk span"); if(s) s.innerHTML = `<i class="lm-mini">${dibujo(nuevoDe(reconocer(x.nombre)||GEN))}</i>`; }); };
    const mt = window.meterTicket; window.meterTicket = function(){ const t = window.TK(), mios = t.filter(x=>x.ok&&x.nombre.trim()&&lim(x)), resto = t.filter(x=>x.ok&&x.nombre.trim()).length-mios.length, tachar = !document.getElementById("tkCompra") || document.getElementById("tkCompra").checked;
      mios.forEach(x=>{ const r = reconocer(x.nombre), p0 = L().find(p=>norm(p.nombre)===norm(x.nombre)) || (r && r.k && L().find(p=>p.k===r.k)), c = tachar && S.compras.find(c=>!c.hecho && esLimp(c) && (norm(c.nombre)===norm(x.nombre) || (p0 && productoDe(c)===p0) || (r && r.k && (reconocer(c.nombre)||{}).k===r.k)));
        const n = Math.max(1, +x.unidades||1), item = c || { id:uid(), nombre:x.nombre.trim(), limp:p0?p0.id:true };
        if(c) c.hecho = true; const p = comprar(item); if(p.modo==="nivel" && n>1) p.rep = (p.rep||0)+n-1; if(c && n>1) c.lmv = null; x.ok = false; });
      const r = mt.apply(this, arguments); if(mios.length) toast(`🧴 ${mios.length} al armario de limpieza${resto?` · 🧊 ${resto} a la nevera`:""} · +5⭐`, 3400); return r; };
  }
  /* marcar "Poner una lavadora" en Zonas, modo foco o Tareas gasta un lavado */
  if(window.darPuntos){ const dp = window.darPuntos; window.darPuntos = function(q, n, motivo, tipo){ const r = dp.apply(this, arguments);
    if((tipo==="limpieza"||tipo==="tarea") && /(poner|puse|hacer).*lavadora/i.test(motivo||"")){ const p = lavadoraPuesta(); if(p) setTimeout(()=>toast(avisoLav(p), 2600), 2400); } return r; }; }
  /* limpieza por zonas: lo que vais a necesitar */
  if(window.verZona){ const vz = window.verZona, Z = { cocina:["cocina"], bano:["bano"], ropa:["ropa"], salon:["suelos"], dormitorio:["suelos"], entrada:["suelos"] };
    window.verZona = function(id){ vz.apply(this, arguments); const cs = Z[String(id).replace(/^z-/,"")] || ["suelos"], ps = L().filter(p=>cs.includes(p.cat)).sort((a,b)=>estado(a)-estado(b)).slice(0,6), an = document.querySelector("#dlg .lp-focos"); if(!ps.length || !an) return;
      an.insertAdjacentHTML("beforebegin", `<div class="lm-zona">${ps.map(p=>`<button onclick="LMver('${p.id}')" aria-label="${esc(p.nombre)}">${dibujo(p)}<small>${esc(p.nombre)}</small></button>`).join("")}</div>`); }; }
  if(V.limpieza){ const b = V.limpieza; V.limpieza = () => { const f = L().filter(falta).length; return b() + `<button class="lm-ir" onclick="ir('armario')"><span>🧴</span><div><b>Armario de limpieza</b><small>${L().length ? f ? `Falta${f>1?"n":""} ${f} producto${f>1?"s":""}` : `${L().length} productos, no falta nada` : "Qué productos tenéis y cuánto queda"}</small></div><i>›</i></button>`; }; }
  const bm = V.mas; if(bm) V.mas = () => { const f = L().filter(falta).length; return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('armario')"><span>🧴</span><b>Armario de limpieza</b><small>${L().length ? f ? `Falta${f>1?"n":""} ${f}` : "No falta nada" : "Estrénalo"}</small></button>`); };
  try{ if(["armario","nevera","compras","limpieza","mas"].includes(vista)) pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.lm-dos{display:flex;gap:4px;padding:4px;border-radius:18px;background:#ece6f1;margin-bottom:14px}
.lm-dos button{flex:1;background:transparent;color:var(--ink2);box-shadow:none;border-radius:14px;padding:10px;font-size:.92rem}.lm-dos button.on{background:#fff;color:var(--ink);box-shadow:0 2px 8px #22172b1a}
.lm-dos i{font-style:normal;display:inline-block;margin-left:6px;min-width:19px;padding:0 5px;border-radius:10px;background:#d63b76;color:#fff;font-size:.72rem;line-height:19px}
.lm-res{display:flex;align-items:center;gap:10px;margin:0 4px 12px}.lm-res>div{flex:1;min-width:0}.lm-res b{display:block;font:600 1.3rem/1.2 Fredoka,system-ui}.lm-res small{color:var(--muted);font-size:.84rem}
.lm-tit{font:600 1.3rem/1.2 Fredoka,system-ui}
.lm-filtros{display:flex;gap:6px;overflow-x:auto;margin:0 -16px 12px;padding:2px 16px;scrollbar-width:none}.lm-filtros::-webkit-scrollbar{display:none}
.lm-filtros button{flex:none;background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none;border-radius:999px;padding:8px 13px;font-size:.84rem}.lm-filtros button.on{background:#d63b76;border-color:#d63b76;color:#fff}
.lm-mueble{position:relative;border-radius:22px;padding:18px 12px 14px;margin-bottom:14px;background-color:#8a5638;background-image:repeating-linear-gradient(90deg,#0000 0 58px,#0000001c 58px 60px),linear-gradient(180deg,#7a4a30,#9a6343);box-shadow:inset 0 0 0 7px #c98f64,inset 0 0 0 9px #00000026,inset 0 14px 30px 6px #00000047,0 14px 30px #4a2a1830;perspective:900px}
.lm-corn{position:absolute;left:-5px;right:-5px;top:-6px;height:14px;border-radius:8px;background:linear-gradient(#e2ad80,#b87c52);box-shadow:0 4px 8px #0003}
.lm-patas{height:0}.lm-balda{position:relative;margin-bottom:14px}.lm-balda:last-of-type{margin-bottom:0}
.lm-cat{display:inline-block;margin:4px 0 2px 6px;padding:3px 10px;border-radius:7px;background:#fff3df;color:#5e3820;font:600 .8rem Fredoka,system-ui;box-shadow:0 2px 4px #0003;transform:rotate(-1deg)}
.lm-fila{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));row-gap:0;padding:0 4px;align-items:end}
.lm-p{position:relative;display:flex;flex-direction:column;align-items:center;background:none!important;box-shadow:none;padding:8px 0 0;border-radius:10px;overflow:visible;min-width:0;color:#fff}
.lm-p::before{content:"";position:absolute;left:0;right:0;bottom:33px;height:9px;background:linear-gradient(#e5b288,#bd8156);box-shadow:0 5px 7px #0004;z-index:0}
.lm-p .lm-svg{position:relative;z-index:1;width:76%;max-width:78px;margin-bottom:4px;transform-origin:50% 100%;transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
.lm-svg{display:block;overflow:visible;filter:drop-shadow(0 3px 3px #0003)}
.lm-p:active .lm-svg{transform:scale(1.08) rotate(-4deg)}.lm-p.e0 .lm-svg{opacity:.62}
.lm-p.e1 .lm-svg{animation:lm-tiembla 4s ease-in-out infinite}@keyframes lm-tiembla{0%,84%,100%{transform:none}88%{transform:rotate(-5deg)}92%{transform:rotate(5deg)}96%{transform:rotate(-2deg)}}
.lm-tabla{display:none}.lm-p.hueco{height:52px;padding:0}
.lm-liq.baja{animation:lm-baja 1.5s .75s cubic-bezier(.45,.05,.3,1) both}@keyframes lm-baja{from{transform:translateY(var(--de))}}
.lm-mueble .lm-onda{animation:lm-onda 5s linear infinite}
.lm-lava{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:12px 14px;margin-bottom:12px}.lm-lava b{display:block;font:600 1.08rem/1.2 Fredoka,system-ui}.lm-lava small{color:var(--muted);font-size:.8rem;line-height:1.3;display:block}.lm-lava button{flex:none;max-width:104px;line-height:1.2}
.lm-tambor{flex:none;width:46px;height:46px;border-radius:50%;border:4px solid #cfc3dc;background:#dff1ff;overflow:hidden;position:relative}.lm-tambor i{position:absolute;inset:45% -30% -40%;border-radius:38%;background:#7c5cff;animation:lm-gira 5s linear infinite}@keyframes lm-gira{to{transform:rotate(1turn)}}
.lm-et{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;height:34px;margin-top:4px;width:calc(100% - 4px);padding:0 2px}.lm-et b{letter-spacing:-.02em;font-size:.7rem;line-height:1.12;font-weight:700;color:#fff6ea;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;hyphens:auto}
.lm-p.e0 .lm-et b,.lm-p.e1 .lm-et b{color:#ffd9a0}
.lm-n{position:absolute;z-index:2;top:4px;right:2px;font:600 .74rem/20px Fredoka,system-ui;padding:0 7px;border-radius:10px;background:#fff3df;color:#5e3820;box-shadow:0 2px 4px #0003}
.lm-p.e0 .lm-n,.lm-p.e1 .lm-n{background:#d63b76;color:#fff}
.lm-p.fant .lm-svg{filter:grayscale(.7);opacity:.55}.lm-p.fant::before{bottom:0}
.lm-liq{transition:transform .5s cubic-bezier(.2,.9,.3,1.1)}
#lmG .lm-onda{animation:lm-onda 2.6s linear infinite}@keyframes lm-onda{to{transform:translateX(40px)}}
.lm-puerta{position:absolute;top:7px;bottom:7px;width:calc(50% - 7px);background:linear-gradient(135deg,#ff9aa5,#f0508c);border-radius:12px;box-shadow:inset 0 0 0 10px #ffffff2e;pointer-events:none;z-index:4;backface-visibility:hidden}
.lm-puerta u{position:absolute;top:46%;width:9px;height:44px;border-radius:6px;background:#fff3df;box-shadow:0 3px 5px #0003}
.lm-puerta.i{left:7px;transform-origin:0 50%;animation:lm-abre-i .95s .12s cubic-bezier(.6,.05,.3,1) both}.lm-puerta.i u{right:14px}
.lm-puerta.d{right:7px;transform-origin:100% 50%;animation:lm-abre-d .95s .12s cubic-bezier(.6,.05,.3,1) both}.lm-puerta.d u{left:14px}
@keyframes lm-abre-i{to{transform:rotateY(-105deg);opacity:0;visibility:hidden}}@keyframes lm-abre-d{to{transform:rotateY(105deg);opacity:0;visibility:hidden}}
.lm-acc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.lm-acc button:last-child{grid-column:1/-1}.lm-acc i{font-style:normal;background:#d63b76;color:#fff;border-radius:9px;padding:0 6px;font-size:.74rem}
.lm-ojo,.lm-ir{display:flex;width:100%;align-items:center;gap:12px;text-align:left;background:#fff6e0;color:#5c3d00;box-shadow:none;border-radius:18px;padding:12px 14px;margin-bottom:12px}.lm-ojo>div,.lm-ir>div{flex:1;min-width:0}.lm-ojo b,.lm-ir b{display:block;font-size:.92rem}.lm-ojo small,.lm-ir small{font-weight:500;font-size:.8rem;line-height:1.3;display:block}.lm-ojo em{font-style:normal;font-size:.84rem;text-decoration:underline}
.lm-ir{background:var(--card);color:var(--ink);border:1px solid var(--line)}.lm-ir small{color:var(--muted)}.lm-ir span{font-size:1.6rem}.lm-ir i{font-style:normal;font-size:1.5rem;color:var(--muted)}
.lm-auto{display:flex;align-items:center;gap:12px;padding:4px 6px 14px}.lm-auto>div{flex:1}.lm-auto b{display:block;font-size:.9rem}.lm-auto small{color:var(--muted);font-size:.8rem}
.lm-ficha,.lm-edc{display:flex;gap:16px;align-items:center}.lm-gran{width:96px;flex:none;padding:8px 10px;border-radius:20px;background:linear-gradient(#fdf1e6,#f6dfcb)}.lm-gran.g{width:150px;margin:14px auto 12px;padding:12px 20px}
.lm-fd h3{margin:0 0 4px}.lm-fd b{display:block}.lm-fd small{color:var(--muted);font-size:.84rem}
input.lm-r{-webkit-appearance:none;appearance:none;height:34px;padding:0;border:0;background:transparent!important;box-shadow:none!important;touch-action:pan-y}
.lm-r::-webkit-slider-runnable-track{height:14px;border-radius:8px;background:linear-gradient(90deg,#8882,var(--c));border:1px solid #8884}.lm-r::-moz-range-track{height:14px;border-radius:8px;background:linear-gradient(90deg,#8882,var(--c))}
.lm-r::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-10px;border-radius:50%;background:#fff;border:4px solid #d63b76;box-shadow:0 3px 8px #0003}.lm-r::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#fff;border:4px solid #d63b76}
.lm-rapido{display:flex;gap:6px;margin-top:6px}.lm-rapido button{flex:1;padding:10px 4px}
.lm-rep{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:.92rem}.lm-rep span{flex:1}.lm-rep button{width:44px;height:40px;padding:0;font-size:1.1rem}.lm-rep b{min-width:18px;text-align:center}
.lm-mas{display:flex;align-items:center;justify-content:center;gap:22px;margin:16px 0 4px}.lm-mas button{width:56px;height:56px;padding:0;font-size:1.5rem;border-radius:18px}.lm-mas b{font:600 2.4rem Fredoka,system-ui;min-width:56px;text-align:center}
.lm-quim{display:flex;gap:8px;background:#fff6e0;color:#5c3d00;border-radius:14px;padding:10px 12px;font-size:.86rem;line-height:1.4;margin-top:14px}.lm-quim a{color:inherit}
.lm-botones{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.lm-catalogo h4{margin:16px 0 8px;font:600 1rem Fredoka,system-ui}.lm-cg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.lm-cg button{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fbf6f1;color:var(--ink);border:2px solid transparent;box-shadow:none;padding:10px 4px 8px;border-radius:16px}.lm-cg .lm-svg{width:46px}.lm-cg b{font-size:.74rem;line-height:1.15;min-height:2.3em;display:grid;place-items:center;text-align:center}
.lm-cg button.on{border-color:#d63b76;background:#ffe9f1}.lm-cg button.on::before{content:"✓";position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:50%;background:#d63b76;color:#fff;font:700 .8rem/22px system-ui}.lm-cg button.ya{opacity:.4}
.lm-pie{position:sticky;bottom:-22px;display:flex;gap:8px;background:var(--card);margin:14px -22px -22px;padding:12px 22px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -8px 18px #22172b14;z-index:3}.lm-pie button{flex:1}
.lm-ff{display:flex;gap:6px;overflow-x:auto;margin:0 -22px;padding:2px 22px 6px;scrollbar-width:none}.lm-ff button{flex:none;width:58px;padding:7px 9px;background:#fbf6f1;box-shadow:none;border:2px solid transparent;border-radius:14px}.lm-ff button.on{border-color:#d63b76}
.lm-cc{display:flex;gap:8px;flex-wrap:wrap}.lm-cc button{width:36px;height:36px;padding:0;border-radius:50%;box-shadow:none;border:3px solid transparent}.lm-cc button.on{border-color:var(--ink)}
.lm-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.lm-rp{text-align:center}.lm-rp h3{margin:0}.lm-rp p{margin:4px 0 14px}.lm-rp>small{display:block;margin-top:8px;color:var(--muted)}.lm-ops{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.lm-ops.n6{grid-template-columns:repeat(3,1fr)}.lm-ops button{padding:15px 4px}
.lm-par{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px 10px;text-align:center;padding:12px 0;border-bottom:1px solid var(--line)}.lm-par i{font-style:normal;color:#d63b76;font-weight:800}.lm-par small{grid-column:1/-1;color:var(--muted)}
.lm-con{display:flex;flex-direction:column;gap:6px}.lm-con button{display:flex;gap:12px;align-items:center;text-align:left;background:#f8f3fb;color:var(--ink);box-shadow:none;padding:12px 14px}.lm-con span{font-size:1.3rem}
.lm-usa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.lm-usa>div{display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px;background:#fbf6f1;border-radius:16px;padding:10px 4px}.lm-usa .lm-svg{width:44px}.lm-usa b{font-size:.76rem;line-height:1.15}.lm-usa small{font-size:.74rem;color:var(--muted)}.lm-usa .no .lm-svg{filter:grayscale(1);opacity:.4}
.lm-mini{display:inline-block;width:24px;flex:none}.lm-mover{width:100%;font-size:.84rem;margin-bottom:10px}.lm-tk{font-size:.8rem;font-weight:700;color:#127a52}
.lm-zona{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-top:10px}.lm-zona button{flex:none;width:68px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#fbf6f1;color:var(--ink);box-shadow:none;padding:8px 4px;border-radius:14px}.lm-zona .lm-svg{width:32px}.lm-zona small{font-size:.7rem;line-height:1.1;font-weight:600}
@media (prefers-reduced-motion:reduce){.lm-puerta{display:none}}
`; document.head.appendChild(st);
})();
