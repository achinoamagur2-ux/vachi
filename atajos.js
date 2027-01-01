/* =====================================================================
   Vachi · Menos pasos (Achi, 30 dic)
   1. Botón ＋ siempre a mano: «leche, huevos y lavar toallas», escrito o
      dictado, y cada cosa va a su sitio (compra, tareas, recordatorios).
   2. Deslizar a la derecha para terminar: una misión queda hecha y un
      producto de la nevera "se acabó".
   3. Deshacer: guarda cómo estaba lo que toca cada acción y revierte
      solo eso, sin pisar lo que la otra haya cambiado mientras tanto.
   Los accesos de Android (dejar pulsado el icono) están en manifest.json.
   Se carga después de sofa.js y antes de navegar.js.
   ===================================================================== */
(function(){
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/n\u0303/g,"ñ").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim();
const may = s => { s = s.trim(); return s.charAt(0).toUpperCase()+s.slice(1); };
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const vib = n => { try{ navigator.vibrate && navigator.vibrate(n); }catch(e){} };
const $id = i => document.getElementById(i);

/* ===================== Deshacer ===================== */
const J = JSON.stringify, clon = x => x===undefined ? undefined : JSON.parse(J(x));
const est = x => J(x, (k,v)=> v&&typeof v==="object"&&!Array.isArray(v) ? Object.keys(v).sort().reduce((o,q)=>(o[q]=v[q],o),{}) : v);
const igual = (a,b) => est(a)===est(b), esObj = x => !!x && typeof x==="object" && !Array.isArray(x);
/* de "desp" (lo que dejó la acción) vuelve a "antes", respetando lo que ahora sea distinto */
function volver(desp, antes, ahora){
  if(igual(ahora, desp)) return clon(antes);
  if(igual(antes, desp)) return clon(ahora);
  if([desp,antes,ahora].every(x=>typeof x==="number")) return ahora + antes - desp;   // puntos: solo se quitan los de esta acción
  if(esObj(antes) && esObj(ahora)){ const o = {}, d = esObj(desp) ? desp : {};
    new Set([...Object.keys(ahora),...Object.keys(antes)]).forEach(k=>{ const v = volver(d[k], antes[k], ahora[k]); if(v!==undefined) o[k] = v; }); return o; }
  if(Array.isArray(antes) && Array.isArray(ahora)){
    const k = i => (i&&typeof i==="object"&&i.id) ? "id:"+i.id : "j:"+est(i), mapa = l => new Map((Array.isArray(l)?l:[]).map(i=>[k(i),i])), d = mapa(desp), a = mapa(antes), h = mapa(ahora), out = [];
    new Set([...ahora.map(k).filter(x=>!a.has(x)), ...antes.map(k)]).forEach(id=>{ const v = volver(d.get(id), a.get(id), h.get(id)); if(v!==undefined) out.push(v); });
    return out; }
  return clon(ahora);
}
window.ATconDeshacer = (html, fn) => barra(html, anota(fn));
let ult = null, reloj = 0;
const foto = () => { const o = {}; Object.keys(S).forEach(k=>{ if(k!=="actualizado") o[k] = J(S[k]); }); return o; };
function cambios(f0){ const f1 = foto(), c = {}; new Set([...Object.keys(f0),...Object.keys(f1)]).forEach(k=>{ if(f0[k]!==f1[k]) c[k] = [f0[k], f1[k]]; }); return c; }
/* hace algo y devuelve cómo deshacerlo */
function anota(fn, mas){ const f = foto(); fn(); return { ...mas, pasos:[cambios(f)] }; }
function barra(html, acc, ms){
  ult = acc; clearTimeout(reloj); let b = $id("atBarra");
  if(!b){ b = document.createElement("div"); b.id = "atBarra"; b.setAttribute("role","status"); document.body.appendChild(b); }
  b.innerHTML = `<span>${html}</span><button onclick="ATdeshacer()">Deshacer</button>`; b.classList.remove("ve"); void b.offsetWidth; b.classList.add("ve");
  reloj = setTimeout(quitaBarra, ms||8000);
}
function quitaBarra(){ clearTimeout(reloj); const b = $id("atBarra"); if(b) b.classList.remove("ve"); ult = null; }
window.ATdeshacer = () => { const a = ult; if(!a) return; quitaBarra();
  a.pasos.slice().reverse().forEach(p=>Object.keys(p).forEach(k=>{ const [x,y] = p[k], de = t => t===undefined ? undefined : JSON.parse(t), v = volver(de(y), de(x), S[k]); if(v===undefined) delete S[k]; else S[k] = v; }));
  a.hecho = true; if(a.alVolver) a.alVolver(); guardar(); sonar("suave"); vib(10); toast(a.voz||"↩️ Deshecho", 2200); };

/* ===================== Entender lo que se escribe ===================== */
const NUMS = { un:"1",una:"1",uno:"1",dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",doce:"12",medio:"medio",media:"media" };
const UNI = "kg|kilos?|gr?|gramos|l|litros?|ml|docenas?|paquetes?|botes?|latas?|botellas?|bolsas?|cajas?|barras?|bricks?|packs?|cartones|carton|tarros?|manojos?|unidades";
const NUMRE = "\\d+(?:[.,]\\d+)?|"+Object.keys(NUMS).sort((a,b)=>b.length-a.length).join("|");
const NOVERBO = new Set("azucar bar mar caviar calamar collar pilar taller alfiler alquiler mujer ayer cualquier poster placer lider super hogar lugar altar cancer cojin par titular familiar militar radar bazar paladar azahar mascar tupper toner router lavar_ropa".split(" "));
const ORDENES = new Set("lava lavad friega fregad barre barred saca sacad tira tirad recoge recoged ordena ordenad limpia limpiad pon poned tiende tended dobla doblad riega regad llama llamad paga pagad cambia cambiad arregla arreglad revisa revisad haz haced lleva llevad guarda guardad prepara preparad pide pedid reserva reservad manda mandad busca buscad aspira aspirad".split(" "));
const COSAS_TAREA = new Set("lavadora lavadoras colada basura cama camas bano banos cita llamada limpieza plancha reunion medico dentista itv aspiradora platos veterinario peluqueria".split(" "));
const DIAS = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"], MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const comida = s => !!(window.esComidaExacta && esComidaExacta(s));
const limpieza = s => { const r = window.LMreconocer && LMreconocer(s); return !!(r && r.k); };
const conocido = s => comida(s) || limpieza(s) || (typeof emojiDe==="function" && emojiDe(s)!=="🍱");
const sinArt = s => s.replace(/^\s*(el|la|los|las|unos|unas)\s+/i,"");
const INF = /^[a-zñ]*(ar|er|ir)(l[aeo]s?|me|nos|se)?$/;
const esVerbo = p => { const w = norm(p).split(" ")[0]; return !!w && !comida(w) && ((INF.test(w) && !NOVERBO.has(w) && w.length>1) || (ORDENES.has(w) && norm(p).includes(" "))); };
const sing = s => norm(s).split(" ").map(w=>w.replace(/([rlnd])es$/,"$1").replace(/s$/,"")).join(" ");
const mismo = (a,b) => sing(a)===sing(b);

/* fechas: "mañana", "el lunes", "el 14", "14 de enero", "en 3 días". Devuelve { f, resto } o null */
function fecha(t){
  const h = new Date(hoy()+"T12:00"), mas = n => { const d = new Date(h); d.setDate(d.getDate()+n); return fechaLocal(d); };
  const P = "(?:para |antes de )?(?:el |este |la |del )?";
  const prueba = (re, fn) => { const m = t.match(re); if(!m) return null; const f = fn(m); return f ? { f, resto:(t.slice(0,m.index)+" "+t.slice(m.index+m[0].length)).replace(/\s+/g," ").trim() } : null; };
  const deDia = (d,m,a) => { d = +d; if(d<1||d>31) return null; let x = new Date(a?+a:h.getFullYear(), m, d, 12); if(!a && x < h) x = new Date(h.getFullYear()+(m===null?0:1), m, d, 12); return x.getDate()===d ? fechaLocal(x) : null; };
  return prueba(/\s*(?:para )?pasado ma[ñn]ana(?= |$)/i, ()=>mas(2))
    || prueba(/\s*(?:para )?ma[ñn]ana por la (ma[ñn]ana|tarde|noche)(?= |$)/i, ()=>mas(1))
    || (/\b(la|esta|cada|las) ma[ñn]anas?/i.test(t) ? null : prueba(/(^|\s)(?:para )?ma[ñn]ana(?= |$)/i, ()=>mas(1)))
    || prueba(/\s*(?:dentro de|en) (\d+|un|una|dos|tres|cuatro|cinco|seis|siete) (d[ií]as?|semanas?)(?= |$)/i, m=>mas((+m[1]||+NUMS[m[1].toLowerCase()])*(/^s/i.test(m[2])?7:1)))
    || prueba(/\s*(?:para )?la semana que viene(?= |$)/i, ()=>mas(((8-h.getDay())%7)||7))
    || prueba(new RegExp("\\s*"+P+"(\\d{1,2}) de ("+MESES.join("|")+")(?: (?:de |del )?(\\d{4}))?(?= |$)","i"), m=>deDia(m[1], MESES.indexOf(m[2].toLowerCase()), m[3]))
    || prueba(new RegExp("\\s*"+P+"(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?(?= |$)","i"), m=>+m[2]>=1&&+m[2]<=12 ? deDia(m[1], +m[2]-1, m[3]) : null)
    || prueba(new RegExp("(^|\\s)(?:para |antes d)?(?:el |este )(?:pr[oó]ximo )?(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)(?: que viene)?(?= |$)","i"), m=>mas(((DIAS.indexOf(norm(m[2]))-h.getDay()+7)%7)||7))
    || prueba(/\s*(?:para )?el (?:d[ií]a )?(\d{1,2})(?= |$)(?! (?:de|kilos?|euros?))/i, m=>{ const d = +m[1]; for(let i=0;i<3;i++){ const x = new Date(h.getFullYear(), h.getMonth()+i, d, 12); if(x.getDate()===d && x>=h) return fechaLocal(x); } return null; });
}

/* "leche huevos pan de molde" dictado sin comas: se corta donde empieza otro producto conocido */
const PREP = new Set("de del con sin para al a en por tipo sabor".split(" ")), ART = new Set("el la los las".split(" "));
const CABEZA = new Set("helado zumo jugo batido salsa mermelada sopa caldo pizza infusion crema".split(" "));
const MATIZ = new Set("molida picada natural integral entero entera fresco fresca dulce picante rallado rallada tinto rosado cocido frito tostado molido congelado congelada light".split(" "));
function trocea(txt){
  const pal = txt.trim().split(/\s+/), n = pal.map(norm); if(pal.length<2) return [txt.trim()];
  if(comida(n.join(" "))) return [txt.trim()];
  const out = []; let cur = [], sabe = false, pega = false, cab = false;
  const corta = () => { if(cur.length) out.push(cur.join(" ")); cur = []; sabe = pega = cab = false; };
  for(let i=0;i<pal.length;){
    const num = /^\d/.test(n[i]) || NUMS[n[i]];
    if(sabe && !pega && num && i+1<pal.length) corta();
    let L = 0; for(let k=Math.min(4,pal.length-i);k>0;k--) if(comida(n.slice(i,i+k).join(" "))){ L = k; break; }
    if(!L) for(let k=1;k<=Math.min(3,pal.length-i);k++) if(limpieza(n.slice(i,i+k).join(" "))){ L = k; break; }
    if(L){ const m = L===1 && MATIZ.has(n[i]);
      if(sabe && !pega && !cab && !m) corta();
      cab = !sabe && CABEZA.has(n[i]) && L===1; cur.push(...pal.slice(i,i+L)); sabe = true; pega = false; i += L; continue; }
    if(ART.has(n[i]) && sabe && !pega){ corta(); i++; continue; }
    if(PREP.has(n[i])) pega = true; else if(!ART.has(n[i]) && !num){ if(pega) sabe = true; pega = false; }
    cur.push(pal[i]); i++;
  }
  corta(); return out;
}
/* "2 latas de atún" → { n:"Atún", cant:"2 latas" } */
function cantidad(t){
  t = sinArt(t.trim()); let m = t.match(new RegExp("^("+NUMRE+")\\s*(?:("+UNI+")(?=\\s))?\\s*(?:de\\s+)?(.+)$","i")), num = "", u = "", r = "";
  if(m && (/^\d/.test(m[1]) ? true : /\s/.test(t.charAt(m[1].length)))){ num = NUMS[m[1].toLowerCase()]||m[1]; u = m[2]||""; r = m[3]; }
  else if((m = t.match(/^((?:media )?docena|(?:medio )?kilo|(?:medio )?litro)(\s+y medio)?\s+de\s+(.+)$/i))){ num = (m[1]+(m[2]||"")).toLowerCase(); r = m[3]; }
  else return { n:may(t), cant:"" };
  if(u && limpieza(u+" de "+r) && !limpieza(r)) { r = u+" de "+r; u = ""; }          // "2 bolsas de basura"
  r = sinArt(r.replace(/^y medi[oa]\s+(de\s+)?/i, ()=>{ num += " y medio"; return ""; }));
  return { n:may(r), cant: num==="1" && !u ? "" : (num.replace(".",",")+(u?" "+u:"")).trim() };
}

const RELLENO = /^(?:y|tambi[eé]n|luego|despu[eé]s|adem[aá]s|ah|eh|oye|vachi|por favor|porfa|apunta(?:r|me)?|a[ñn]ad[ei]r?|anota(?:r)?)\s+/i;
const DEBER = /^(?:hay que|tengo que|tenemos que|tienes que|toca|acord[ae]rse de|acordarme de|acu[eé]rdate de|recu[eé]rdame|recordarme|recordar|no olvidar(?:me de)?|que no se (?:me|nos) olvide)\s+/i;
const FALTA = /^(?:(?:me|nos) )?(?:falta|faltan|hace falta|hacen falta|necesito|necesitamos|queremos)\s+/i;
const COMPRAR = /^(?:ir a )?(?:comprar|compra|comprad|traer|trae|coger|coge|pillar|pilla)(?:me|nos)?\s+(?!entradas|billete|vuelo|regalo)/i;
const ACABO = /^(?:ya )?(?:no (?:nos )?(?:queda|quedan|hay)(?: m[aá]s)?|se (?:me |nos )?(?:ha |han )?(?:acabado|terminado|acab[oó]|acabaron|termin[oó]|terminaron))\s+/i;
const ACABO2 = /\s+(?:ya )?se (?:me |nos )?(?:ha |han )?(?:acabado|terminado|acab[oó]|acabaron|termin[oó]|terminaron)$/i;

/* devuelve [{ k, d, n, cant, f, para, rep }]; d = compra | tarea | rec | acabo */
function entiende(texto){
  let t = String(texto||"").replace(/[•·*]|^\s*-\s+/gm,",").replace(/[\n;]+/g,",").replace(/[.!?¡¿]+(?=\s|$)/g,",").replace(/[¡¿"«»]/g," ").replace(/(\d),(\d)/g,"$1.$2").replace(/\bpor ?fa(vor)?\b/gi,"")
    .replace(/\by (medi[oa]|cuarto|pico)\b/gi,"y\u2060$1").replace(/\b(treinta|cuarenta|cincuenta) y /gi,"$1\u2060y\u2060");
  const out = []; let ctx = "";
  t.split(",").forEach(grupo=>{ let viaY = false;
    grupo.split(/\s+(?:y|e|y tambi[eé]n|tambi[eé]n|adem[aá]s|y luego|luego)\s+/i).forEach(p0=>{
      let p = p0.replace(/\s+/g," ").trim(), a; const conY = viaY; viaY = true;
      while((a = p.replace(RELLENO,""))!==p) p = a; if(!p || /^(y|e)$/i.test(p)) return;
      p = p.replace(/y\u2060/g,"y ").replace(/\u2060/g," ");
      let fx = fecha(p); if(fx && fx.resto && !p.startsWith(fx.resto) && (esVerbo(fx.resto) || DEBER.test(fx.resto))) p = fx.resto; else fx = null;   // "mañana ir al médico"
      const deb = DEBER.test(p), mio = /^(?:recu[eé]rdame|recordarme|acordarme)/i.test(p); p = p.replace(DEBER,"");
      const din = window.GAdice && GAdice(p); if(din){ ctx = ""; out.push(din); return; }   // "12 euros de pizza"
      const prev = out[out.length-1];
      if(ACABO.test(p) || ACABO2.test(p)){ const c = cantidad(p.replace(ACABO,"").replace(ACABO2,"")); ctx = "acabo"; out.push({ d:"acabo", n:c.n, cant:"" }); return; }
      if(FALTA.test(p)){ p = p.replace(FALTA,""); if(!esVerbo(p)) ctx = "compra"; }
      if(COMPRAR.test(p)){ p = p.replace(COMPRAR,""); ctx = "compra"; }
      else if(esVerbo(p) || deb || (COSAS_TAREA.has(norm(sinArt(p)).split(" ")[0]) && !conocidoCompra(p))) ctx = "tarea";
      else if(conY && prev && (prev.d==="tarea"||prev.d==="rec") && ctx==="tarea"){
        const obj = norm(prev.n).split(" ").slice(1).filter(w=>!ART.has(w)).join(" ");
        if(!conocidoCompra(p) || (obj && conocidoCompra(obj))){ prev.n += " y "+p; return; }     // "limpiar cocina y baño"
        ctx = "compra";
      }
      else if(ctx==="tarea") ctx = "compra";
      if(ctx==="tarea"){
        let m = p.match(/\s+(?:para|que lo haga) (vale|achi)$/i), para = m ? may(m[1].toLowerCase()) : "Ambas"; if(m) p = p.slice(0,m.index);
        let rep = "una vez"; m = p.match(/\s+(cada d[ií]a|todos los d[ií]as|a diario|cada semana|todas las semanas)$/i); if(m){ rep = /d[ií]a|diario/i.test(m[1]) ? "diaria" : "semanal"; p = p.slice(0,m.index); }
        const sem = p.match(/\s+(?:cada|todos los) (domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)s?$/i);
        const fe = sem ? fecha("el "+sem[1]) : fx ? { f:fx.f, resto:p } : fecha(p);
        if(fe && (sem || fe.resto)){ out.push({ d:"rec", n:may(sem ? p.slice(0,sem.index) : fe.resto), f:fe.f, rep: sem ? "semana" : "una", para: mio && yo ? yo : para }); return; }
        out.push({ d:"tarea", n:may(p.replace(/\s+(?:para )?hoy$/i,"")), para, rep }); return;
      }
      const d = ctx==="acabo" ? "acabo" : "compra";
      trocea(p).forEach(x=>{ const c = cantidad(x); if(c.n) out.push({ d, n:c.n, cant: d==="acabo" ? "" : c.cant }); });
    });
  });
  const vistos = {}; out.forEach(o=>{ const b = o.d+"|"+norm(o.n); vistos[b] = (vistos[b]||0)+1; o.k = b+"|"+vistos[b]; });
  return out.filter(o=>!/\|[2-9]\d*$/.test(o.k));
}
const conocidoCompra = p => { const s = norm(sinArt(p)); return comida(s) || limpieza(s) || s.split(" ").some(w=>comida(w) && w.length>2) && !/^(nevera|horno|cocina)/.test(s); };
window.ATentiende = entiende;

/* ===================== Mandar cada cosa a su sitio ===================== */
const SITIOS = [["compra","🛒 A la compra"],["tarea","✅ Tarea"],["rec","⏰ Recordatorio"],["casa","🧊 Ya hay en casa"],["acabo","🔴 Se acabó"],["gasto","💶 Gasto"],["entra","💰 Entra en la cuenta"],["nada","✕ No apuntar"]];
const enNevera = n => S.nevera.find(i=>norm(i.nombre)===norm(n)) || S.nevera.find(i=>mismo(i.nombre,n));
const pendiente = n => S.compras.find(c=>!c.hecho && mismo(c.nombre,n));
function coloca(o){ // devuelve "ya" si ya estaba
  if(o.monto){ if(o.d==="gasto"||o.d==="entra") return GAcoloca(o); o = { ...o, cant:"" }; }
  if(o.d==="tarea"){ if(S.tareas.some(t=>!tareaHecha(t) && norm(t.titulo).replace(/\b(el|la|los|las) /g,"")===norm(o.n).replace(/\b(el|la|los|las) /g,""))) return "ya";
    S.tareas.push({ id:uid(), titulo:o.n, puntos:5, repite:o.rep&&/diaria|semanal/.test(o.rep)?o.rep:"una vez", para:o.para||"Ambas", hechoEn:null, por:null }); return; }
  if(o.d==="rec"){ (S.recordatorios = S.recordatorios||[]).push({ id:uid(), titulo:o.n, proxima:o.f||sumarDias(1), emoji:"⏰", rep:o.rep==="semana"?"semana":"una", n:3, para:o.para||"Ambas", de:yo }); return; }
  if(o.d==="casa"){ const i = enNevera(o.n); if(i){ if(o.cant) i.cantidad = o.cant; return "ya"; } S.nevera.push({ id:uid(), nombre:o.n, lugar:NVsitio(o.n), cantidad:o.cant||"", caduca:"", emoji:"" }); return; }
  let c = pendiente(o.n);
  if(o.d==="acabo"){
    if(c && c.agot) return "ya";
    const i = enNevera(o.n), limp = !i && limpieza(o.n);
    if(!c){ if(i) c = nuevaDeNevera(i); else S.compras.push(c = { id:uid(), nombre:o.n, hecho:false, por:yo }); }
    if(!limp){ c.limp = false; c.nvp = i ? sacarAcabados([i]) : []; c.agot = true; if(i && S.nevera.some(n=>mismo(n.nombre,o.n))){ c.agot = false; c.nvp = null; c.nv = null; } }
    return; }
  if(c){ if(o.cant && c.cant!==o.cant){ c.cant = o.cant; return; } return "ya"; }
  const i = enNevera(o.n); c = i ? nuevaDeNevera(i) : { id:uid(), nombre:o.n, hecho:false, por:yo }; if(!i) S.compras.push(c); if(o.cant) c.cant = o.cant;
}
const lista = l => l.length<2 ? l.join("") : l.slice(0,-1).join(", ")+" y "+l[l.length-1];
const dia = f => { const k = diasHasta(f); return k===0?"hoy":k===1?"mañana":new Date(f+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric",month:"short"}); };
const EMO = { compra:"🛒", tarea:"✅", rec:"⏰", casa:"🧊", acabo:"🔴", gasto:"💶", entra:"💰" };

let borrador = "", fijos = {}, items = [], voz = null, cuenta = 0;
const calcula = t => entiende(t).map(o=>fijos[o.k] ? { ...o, d:fijos[o.k], f:o.f || (fijos[o.k]==="rec" ? sumarDias(1) : undefined) } : o);
function pinta(){ const l = $id("atL"), g = $id("atOk"); if(!l) return; items = calcula(borrador);
  const t = $id("atT"); t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight+2, 190)+"px";
  const n = items.filter(o=>o.d!=="nada").length;
  l.innerHTML = items.map((o,i)=>`<div class="at-it${o.d==="nada"?" no":""}"><span class="at-e">${o.d==="compra"||o.d==="casa"||o.d==="acabo" ? (limpieza(o.n)?"🧴":emojiDe(o.n)==="🍱"?"🛒":emojiDe(o.n)) : EMO[o.d]||"✕"}</span><span class="grow"><b>${esc(o.n)}</b>${o.d==="rec"?`<small>${dia(o.f)}, aviso a las 9:00</small>`:o.cant&&o.d!=="tarea"?`<small>${esc(o.cant)}</small>`:o.para&&o.para!=="Ambas"?`<small>Para ${esc(o.para)}</small>`:""}</span>
    <select aria-label="Dónde va ${esc(o.n)}" onchange="ATmueve(${i},this.value)">${SITIOS.filter(([k])=>o.monto||(k!=="gasto"&&k!=="entra")).map(([k,t])=>`<option value="${k}"${k===o.d?" selected":""}>${t}</option>`).join("")}</select></div>`).join("");
  g.disabled = !n; g.querySelector("span").textContent = n>1 ? `Apuntar ${n} cosas` : "Apuntar"; }
window.ATmueve = (i,d) => { para(); fijos[items[i].k] = d; pinta(); };
window.ATescribe = v => { para(); borrador = v; pinta(); };
window.ATtecla = e => { if(e.key==="Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); ATapunta(); } };
window.ATabre = () => { if(!yo){ elegirPersona(); return; } fijos = {}; sonar("toque"); vib(8);
  abrir(`<h3>¿Qué apunto?</h3><div class="at-campo"><textarea id="atT" rows="2" enterkeyhint="done" autocapitalize="sentences" placeholder="leche, huevos y lavar toallas" aria-label="Escribe o dicta lo que quieras apuntar" oninput="ATescribe(this.value)" onkeydown="ATtecla(event)">${esc(borrador)}</textarea>
    <button id="atMic" type="button" aria-label="Dictar" aria-pressed="false" onclick="ATdicta()"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg></button></div>
    <p id="atM" class="muted" role="status"></p><div id="atL"></div>
    <div class="row"><button class="ghost" onclick="cerrar()">Cancelar</button><button id="atOk" class="grow" onclick="ATapunta()" disabled><span>Apuntar</span></button></div>`);
  const t = $id("atT"); t.focus(); t.setSelectionRange(t.value.length, t.value.length); pinta(); };
window.ATapunta = () => { para(); calla(); const l = calcula(borrador).filter(o=>o.d!=="nada"); if(!l.length) return;
  const texto = borrador, puesto = {}, ya = [];
  borrador = ""; cerrar();
  const acc = anota(()=>{ l.forEach(o=>{ if(coloca(o)==="ya") ya.push(o.n); else (puesto[o.d] = puesto[o.d]||[]).push(o.n+(o.d==="rec"?` (${dia(o.f||sumarDias(1))})`:"")); }); guardar(); }, { voz:"↩️ Deshecho. Lo que escribiste sigue en el ＋", alVolver:()=>{ borrador = texto; } });
  const ks = Object.keys(puesto); sonar(ks.length?"envio":"toque"); vib([10,30,10]);
  const corto = a => a.length>4 ? lista([...a.slice(0,3), `${a.length-3} más`]) : lista(a);
  barra(ks.map(k=>`<i>${EMO[k]} ${esc(corto(puesto[k]))}</i>`).join("")+(ya.length?`<i class="ya">👍 ${esc(corto(ya))} ya estaba${ya.length>1?"n":""}</i>`:""), acc, 9000);
  if(!Object.keys(acc.pasos[0]).length){ $id("atBarra").querySelector("button").remove(); }
  ks.forEach(k=>{ const b = document.querySelector(`nav button[data-v="${{compra:"compras",acabo:"compras",tarea:"tareas",casa:"nevera",rec:"mas"}[k]}"]`); if(b){ b.classList.remove("mv-recibe"); void b.offsetWidth; b.classList.add("mv-recibe"); } }); };

/* ---------- dictar ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform||"") && navigator.maxTouchPoints>1);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const dice = t => { const m = $id("atM"); if(m) m.textContent = t; };
function calla(){ const v = voz; voz = null; if(v){ v.onresult = v.onend = v.onerror = null; try{ v.abort(); }catch(e){} } const b = $id("atMic"); if(b){ b.classList.remove("oye"); b.setAttribute("aria-pressed","false"); } }
function para(){ if(!cuenta) return; clearTimeout(cuenta); cuenta = 0; const g = $id("atOk"); if(g) g.classList.remove("cuenta"); dice(""); }
window.ATdicta = () => { para();
  if(voz){ try{ voz.stop(); }catch(e){} return; }
  const t = $id("atT");
  if(IOS || !SR){ t.focus(); dice(IOS ? "Toca el micrófono del teclado y habla. Separa con «y» o con una pausa." : "Este navegador no deja dictar aquí. Usa el micrófono del teclado."); return; }
  const antes = borrador.trim() ? borrador.trim().replace(/,$/,"")+", " : ""; let algo = false, fallo = "";
  let r; try{ r = new SR(); r.lang = /^es/i.test(navigator.language||"") ? navigator.language : "es-ES"; r.interimResults = true; r.continuous = false; }catch(e){ dice("No puedo usar el micrófono aquí. Prueba con el del teclado."); return; }
  r.onresult = e => { const x = [...e.results].map(y=>y[0].transcript.trim()).filter(Boolean).join(" "); if(!x) return; algo = true; borrador = antes+x; if($id("atT")){ $id("atT").value = borrador; pinta(); } };
  r.onerror = e => { fallo = e.error; };
  r.onend = () => { if(voz!==r) return; calla(); if(!$id("atT")) return;
    if(!algo){ dice(/not-allowed|service/.test(fallo) ? "Falta el permiso del micrófono. Dáselo a Vachi en los ajustes del móvil, o usa el del teclado." : fallo==="network" ? "Sin conexión no puedo escuchar. Escríbelo y ya está." : "No te he oído. Toca el micrófono y prueba otra vez."); return; }
    if(!items.some(o=>o.d!=="nada")) return;
    dice("Se apunta solo en 3 segundos. Toca la pantalla si quieres cambiar algo."); $id("atOk").classList.add("cuenta"); cuenta = setTimeout(()=>{ if(cuenta && $id("atT")) ATapunta(); }, 3200); };
  t.blur(); voz = r; const b = $id("atMic"); b.classList.add("oye"); b.setAttribute("aria-pressed","true"); dice("Te escucho…"); sonar("grabar1");
  try{ r.start(); }catch(e){ calla(); dice("No puedo usar el micrófono ahora."); } };
const dlg = $id("dlg");
dlg.addEventListener("pointerdown", e=>{ if(cuenta && !e.target.closest("#atOk")) para(); });
dlg.addEventListener("close", ()=>{ para(); calla(); });

document.body.insertAdjacentHTML("beforeend", `<button id="atMas" aria-label="Apuntar algo: compra, tarea o recordatorio" onclick="ATabre()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`);

/* ===================== Deshacer también en los botones de siempre ===================== */
const corta = s => esc(s.length>34 ? s.slice(0,32).trim()+"…" : s);
let ultTarea = null;
const fin0 = window.TMfin; window.TMfin = function(id){ const t = S.tareas.find(x=>x.id===id); if(!t || tareaHecha(t)) return; const visto = localStorage.getItem("vachi-jefe-visto"), jefe = S.jefeId===id;
  const a = anota(()=>fin0.apply(this, arguments), { tarea:id, alVolver:()=>{ if(!jefe) return; if(visto) localStorage.setItem("vachi-jefe-visto", visto); document.querySelectorAll(".tm-victoria,.jfe").forEach(x=>x.remove()); } }); ultTarea = a; barra(`<i>✅ ${corta(t.titulo)}</i>`, a); };
const ac0 = window.seAcabo; window.seAcabo = function(id){ const i = S.nevera.find(x=>x.id===id); if(!i) return; const a = anota(()=>ac0.apply(this, arguments)); $id("toast").classList.remove("show"); barra(`<i>🔴 ${corta(i.nombre)} se acabó</i><i class="ya">Está en la compra</i>`, a); };
/* si la misión era la del jefe, cae un segundo después: si ya se ha deshecho no cae, y si cae, se deshace todo junto */
const de0 = window.TMderrotar; window.TMderrotar = function(id, yaHecha){ const a = ultTarea;
  if(!yaHecha || !a || a.tarea!==id) return de0.apply(this, arguments);
  if(a.hecho) return;
  const b = anota(()=>de0.apply(this, arguments)); a.pasos.push(b.pasos[0]); };
const en0 = window.JFentrada; if(en0) window.JFentrada = function(o){ if(o && o.t && o.t.id!==S.jefeId) return; return en0.apply(this, arguments); };   // el jefe que iba a salir ya no es ese

/* ===================== Deslizar a la derecha ===================== */
const idDe = (el, f) => { const b = el.matches(`[onclick*="${f}("]`) ? el : el.querySelector(`[onclick*="${f}("]`), m = b && b.getAttribute("onclick").match(new RegExp(f+"\\('([^']+)'")); return m ? m[1] : ""; };
function fila(e){ if(!e.closest || !e.closest("#app")) return null; let el;
  if(vista==="tareas"){ if((el = e.closest(".tm-carta"))) return { el, id:el.dataset.id, t:"tarea" }; if((el = e.closest(".tm-jefe"))) return { el, id:idDe(el,"TMverJefe"), t:"tarea" };
    if((el = e.closest(".es-bateria .item"))) return { el, id:idDe(el,"completarTarea"), t:"tarea" }; }
  if(vista==="nevera" && (el = e.closest(".item[data-id]"))) return { el, id:el.dataset.id, t:"acabo" };
  return null; }
let D = null;
const quieta = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ocupada0 = window.ocupada; window.ocupada = () => !!(D && D.on) || ocupada0();   // nada se repinta con el dedo encima
const tapaClic = () => { const f = e=>{ e.stopPropagation(); e.preventDefault(); }; addEventListener("click", f, { capture:true, once:true }); setTimeout(()=>removeEventListener("click", f, true), 350); };
function suelta(){ const d = D; D = null; document.documentElement.classList.remove("at-des"); if(typeof pintarLuego!=="undefined" && pintarLuego) setTimeout(()=>pintarSeguro(), 260); return d; }
function limpia(el){ ["transform","transition","animation","z-index","position","opacity"].forEach(p=>el.style.removeProperty(p)); el.querySelectorAll(":scope>.at-fondo").forEach(x=>x.remove()); }
function atras(d){ d.el.style.transition = "transform .25s cubic-bezier(.3,1.3,.5,1)"; d.el.style.transform = "none"; setTimeout(()=>{ if(!D || D.el!==d.el) limpia(d.el); }, 270); }
document.addEventListener("pointerdown", e=>{ if(D || !e.isPrimary || e.button>0 || e.clientX<22) return; const f = fila(e.target); if(!f || !f.id) return; D = { ...f, x:e.clientX, y:e.clientY, p:e.pointerId, t0:e.timeStamp, on:false, dx:0 }; }, { passive:true });
document.addEventListener("pointermove", e=>{ if(!D || e.pointerId!==D.p) return; const dx = e.clientX-D.x, dy = e.clientY-D.y;
  if(!D.on){ if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx) || dx<-10){ D = null; return; }
    if(dx<12 || dx<Math.abs(dy)*1.3) return;
    if(!D.el.isConnected){ D = null; return; }
    D.on = true; D.x += 12; D.lim = Math.min(112, D.el.offsetWidth*.45); try{ D.el.setPointerCapture(D.p); }catch(x){}
    document.documentElement.classList.add("at-des"); D.el.style.setProperty("animation","none","important"); D.el.style.transition = "none"; D.el.style.position = "relative"; D.el.style.zIndex = 3;
    D.el.insertAdjacentHTML("afterbegin", `<span class="at-fondo ${D.t}" aria-hidden="true"><em>${D.t==="tarea"?"✓":"✕"}</em><b>${D.t==="tarea"?"Hecha":"Se acabó"}</b></span>`); }
  D.dx = Math.max(0, e.clientX-D.x); const v = D.dx>D.lim ? D.lim+(D.dx-D.lim)*.45 : D.dx; D.el.style.transform = `translateX(${v}px)`;
  const f = D.el.querySelector(":scope>.at-fondo"); if(f) f.style.width = v+"px";
  const ya = D.dx>=D.lim; if(ya!==!!D.ya){ D.ya = ya; if(f) f.classList.toggle("ya", ya); if(ya) vib(12); } }, { passive:true });
document.addEventListener("pointercancel", ()=>{ if(!D) return; const d = suelta(); if(d.on) atras(d); });
document.addEventListener("pointerup", e=>{ if(!D || e.pointerId!==D.p) return; const d = suelta(); if(!d.on) return; tapaClic();
  const rapido = d.dx>60 && d.dx/(e.timeStamp-d.t0)>.7;
  if(!(d.ya || rapido) || !d.el.isConnected){ atras(d); return; }
  if(!yo){ atras(d); elegirPersona(); return; }
  const r = d.el.getBoundingClientRect(); vib([12,30,20]);
  if(!quieta()){ d.el.style.transition = "transform .22s ease-in,opacity .22s"; d.el.style.transform = `translateX(${innerWidth}px)`; d.el.style.opacity = 0; }
  document.documentElement.classList.add("at-des");
  setTimeout(()=>{ document.documentElement.classList.remove("at-des"); if(d.t==="tarea") TMdesliza(d.id, Math.max(125, Math.min(innerWidth-125, r.left-d.dx+r.width/2)), r.top+r.height/2); else seAcabo(d.id);
    if(d.el.isConnected) limpia(d.el); }, quieta()?0:220); });

const st = document.createElement("style"); st.textContent = `
body{padding-bottom:calc(164px + env(safe-area-inset-bottom))}
#atMas{position:fixed;right:max(16px,calc(50% - 280px));bottom:calc(88px + env(safe-area-inset-bottom));z-index:6;width:58px;height:58px;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--grad);color:#fff;box-shadow:0 8px 22px #c0407f59,0 0 0 3px var(--bg)}
#atMas svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}
#btnNueva,#btnInstalar,#entPast{margin-bottom:62px}
#atBarra{position:fixed;left:max(12px,calc(50% - 280px));right:max(84px,calc(50% - 212px));bottom:calc(88px + env(safe-area-inset-bottom));z-index:10000;min-height:58px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:8px 6px 8px 14px;border-radius:20px;background:#1e1528;color:#fff;box-shadow:0 12px 30px #1e152855;opacity:0;visibility:hidden;transform:translateY(16px);transition:opacity .22s,transform .3s var(--ease),visibility 0s .25s}
#atBarra.ve{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .3s var(--ease)}
#atBarra span{flex:1;min-width:0;font-size:.86rem;font-weight:650;line-height:1.3}#atBarra i{display:block;font-style:normal;overflow-wrap:anywhere}#atBarra i.ya{font-weight:500;color:#cfc3dc}
#atBarra button{flex:none;min-height:44px;padding:8px 12px;background:transparent;box-shadow:none;color:#ffb3d1;font-size:.88rem;font-weight:750}
html.oscuro #atBarra{background:#33273f}html.oscuro #atBarra button{background:transparent;color:#ffb3d1}
#dlg:has(#atT){margin-top:calc(56px + env(safe-area-inset-top));margin-bottom:auto}
.at-campo{position:relative}.at-campo textarea{min-height:76px;padding-right:62px;font-size:1.05rem;resize:none}
#atMic{position:absolute;right:8px;top:14px;width:48px;height:48px;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--pink2);color:var(--pink-d);box-shadow:none}
#atMic svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#atMic.oye{background:#d3264f;color:#fff;animation:at-oye 1.2s ease-in-out infinite}@keyframes at-oye{50%{box-shadow:0 0 0 9px #d3264f33}}
html.oscuro #atMic:not(.oye){color:#ff9ac6}
#atM{margin:8px 2px 0;min-height:0}#atM:empty{display:none}
#atL{margin-top:8px;max-height:42vh;overflow-y:auto}
.at-it{display:flex;align-items:center;gap:10px;min-height:54px;padding:4px 0;border-bottom:1px solid var(--line)}.at-it:last-child{border:0}
.at-e{flex:none;font-size:1.35rem;width:28px;text-align:center}.at-it b{display:block;overflow-wrap:anywhere;line-height:1.25}.at-it small{display:block;color:var(--muted);font-size:.78rem}
.at-it.no b{text-decoration:line-through;color:var(--muted)}
.at-it select{flex:none;width:auto;max-width:152px;min-height:44px;padding:8px;font-size:.84rem;font-weight:650}
#atOk{position:relative;min-height:48px}#atOk span{position:relative;z-index:1}
#atOk.cuenta::before{content:"";position:absolute;inset:0;background:#1e152840;transform-origin:0 0;animation:at-cuenta 3.2s linear both}@keyframes at-cuenta{from{transform:scaleX(0)}}
.tm-carta,.tm-jefe,.es-bateria .item,#app .item[data-id]{touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none}
html.at-des #app{overflow-x:clip}
.at-fondo{position:absolute;right:100%;top:0;bottom:0;width:0;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;border-radius:14px;background:#cfeede;color:#0d5c3e;font-size:.86rem;transition:background-color .15s,color .15s}
.at-fondo em{font-style:normal;font-weight:900;font-size:1.05rem}.at-fondo b{font-weight:750}
.at-fondo.acabo{background:#ffe1e4;color:#a3202b}.at-fondo.ya{background:#137a54;color:#fff}.at-fondo.acabo.ya{background:#c62b38;color:#fff}
@media (prefers-reduced-motion:reduce){#atMic.oye{animation:none;box-shadow:0 0 0 6px #d3264f44}}`;
document.head.appendChild(st);
})();
