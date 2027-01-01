/* =====================================================================
   Vachi · Cómo estamos
   Check-in diario y su seguimiento (rehecho el 31 dic: más amplio, distinto
   cada día y con memoria de lo que se contestó antes).
     estamos-datos.js  textos, escalas y reglas de las preguntas (ESD)
     estamos.js        registro, privacidad, check-in, Inicio y vista (ESN)
     estamos-mas.js    evolución, patrones, reunión, bienestar e informe (ESM)
   PRIVACIDAD: cada bloque del check-in puede ser "Compartido" (va al
   documento común) o "Solo yo" 🔒. Lo privado vive SOLO en este móvil
   (localStorage "vachi-privado"); nunca se sube a la nube.
   ===================================================================== */
(function(){
const D = window.ESD, { ENERGIA, ESTRES, SUENO, PAREJA, TAG, EMO, CUE, NEC } = D;
const LPRIV = "vachi-privado", LPREF = "vachi-priv-pref", LBOR = "vachi-ck-borrador", LMODO = "vachi-ck-modo", LSIGO = "vachi-sigo";
const ESCALA = { // colores del mosaico (tormenta → sol)
  v:["#5b6b8c","#9bb0d4","#f1dd96","#ffb38a","#ff6f91"] };
const COLOR = { Vale:"#7c5cff", Achi:"#f0508c" };
/* Candados: un candado guarda junto todo su bloque de campos */
const GRUPO = { v:["v","e","p"], emo:["emo"], st:["st"], tags:["tags","tagn"], sq:["sq","sh"], cuerpo:["cuerpo"], hab:["hab"], esc:["esc"], sig:["sig"], nec:["nec"], par:["par","parx"], gotra:["gotra"], gra:["gra","gf"], pr:["pr"], man:["man"], diario:["diario"], who:["who"] };
const PRIV_SERIE = new Set(["hab","sig","who"]);   // de serie, solo para una misma
const META = new Set(["hecho","_priv","necAt","secreto","fin","atiende","nota","necesita"]);

const leer = (k,d) => { try{ return JSON.parse(localStorage.getItem(k)) || d }catch(e){ return d } };
/* Se lee cientos de veces al pintar un año: solo se vuelve a interpretar si ha cambiado */
let pvTxt = null, pvObj = {};
const priv = () => { const t = localStorage.getItem(LPRIV); if(t!==pvTxt){ pvTxt = t; try{ pvObj = JSON.parse(t) || {}; }catch(e){ pvObj = {}; } } return pvObj; };
const pref = () => leer(LPREF, {});
const yoA = () => { try{ return yo }catch(e){ return "" } };
const dia = (off, base) => { const d = new Date((base||hoy())+"T12:00"); d.setDate(d.getDate()+off); return fechaLocal(d); };

/* Registro de una persona un día: compartido (+ lo privado si es una misma) */
function reg(p, d){
  const c = ((S.animo||{})[d]||{})[p];
  const r = c ? {...c} : null;
  if(p===yoA()){ const pr = priv()[d]; if(pr){ const o = r || {}; for(const f in pr){ o[f] = pr[f]; } o._priv = Object.keys(pr); return o; } }
  return r;
}
const completoR = r => !!r && (!!r.fin || ["v","e","st","sq","par"].filter(f=>r[f]!=null).length >= 4 && !!(r.diario || (r.gra||[]).length || r.pr));
const tiene = r => r && (r.v!=null || r.hecho);

/* Guarda campos de un día respetando qué es privado */
function guardarDia(d, campos, privados, fin){
  const y = yoA(); if(!y) return;
  S.animo[d] = S.animo[d] || {}; const r = S.animo[d][y] = S.animo[d][y] || {};
  const P = priv(), pr = P[d] = P[d] || {};
  for(const f in campos){
    const v = campos[f], vacio = v==null || v==="" || (typeof v==="object" && !Object.keys(v).length);
    if(privados.has(f)){ if(vacio) delete pr[f]; else pr[f] = v; delete r[f]; }
    else { if(vacio) delete r[f]; else r[f] = v; delete pr[f]; }
  }
  r.hecho = 1; if(fin) r.fin = Math.max(fin, r.fin||0);
  if(!Object.keys(pr).length) delete P[d];
  Object.keys(P).forEach(k=>{ if(diasHasta(k) < -400) delete P[k]; });
  localStorage.setItem(LPRIV, JSON.stringify(P));
  poda(y); archiva(y);
}
/* El documento común tiene un tope: a los 100 días se quita el detalle fino de lo mío y a los 200, el día entero.
   El ánimo compartido queda para siempre en S.animoAno: una letra por día. */
function poda(y){
  Object.keys(S.animo).forEach(k=>{ const n = diasHasta(k); if(n < -200){ delete S.animo[k]; return; }
    const r = n < -100 && S.animo[k][y]; if(r) ["p","tagn","sig","hab","man","gf"].forEach(f=>delete r[f]); });
}
const diaAno = d => Math.round((Date.UTC(+d.slice(0,4), +d.slice(5,7)-1, +d.slice(8)) - Date.UTC(+d.slice(0,4),0,1))/864e5);
function archiva(y){
  if(!y) return; const A = S.animoAno = S.animoAno || {}, M = A[y] = A[y] || {};
  Object.keys(S.animo||{}).forEach(k=>{ const r = S.animo[k][y]; if(!r) return; const a = k.slice(0,4), i = diaAno(k), c = r.v!=null ? String(r.v) : ".";
    const t = (M[a]||"").padEnd(366, "."); if(t[i]!==c) M[a] = t.slice(0,i)+c+t.slice(i+1); });
}
/* Un número de un día: campo simple, escala que rota ("esc.foco") o de pareja ("parx.risa") */
function valor(p, d, campo){
  const r = reg(p, d);
  if(campo.includes(".")){ const [a,b] = campo.split("."); return r && r[a] && r[a][b]!=null ? r[a][b] : null; }
  if(r && r[campo]!=null) return r[campo];
  if(campo==="v"){ const c = ((((S.animoAno||{})[p]||{})[d.slice(0,4)])||"")[diaAno(d)]; if(c>="0" && c<="4") return +c; }
  return null;
}

/* Racha: días seguidos con check-in (hoy o ayer cuentan como "sigue viva") */
function racha(p, juntas){
  const ok = d => juntas ? PERSONAS.every(q=>tiene(reg(q,d))) : tiene(reg(p,d));
  let off = ok(hoy()) ? 0 : -1, n = 0;
  while(n < 400 && ok(dia(off))){ n++; off--; }
  return n;
}

/* ---------- El check-in ----------
   Tres ritmos (un minuto, tranquilo, a fondo). Los pasos y las preguntas cambian con lo de hoy,
   lo de ayer y lo de los últimos días. Se guarda un borrador a cada toque. */
let CK = null;
const MODOS = { 1:["⚡","Un minuto","Lo justo"], 2:["🌿","Tranquilo","Unos tres minutos"], 3:["🔎","A fondo","Con todo"] };
const PASO = { mapa:["💗","Ánimo"], causas:["🧩","Influye"], cuerpo:["🌙","Cuerpo"], rapido:["🌙","Cuerpo"], sig:["🧵","Sigue"], medidas:["📏","Medidas"], nos:["💞","Nosotras"], cierre:["✍️","Cierre"], manana:["🌅","Mañana"] };
const ORDEN = { 1:["mapa","rapido","sig","nos","manana"], 2:["mapa","causas","cuerpo","sig","nos","cierre","manana"], 3:["mapa","causas","cuerpo","medidas","sig","nos","cierre","manana"] };
const zonaDe = p => (p[0]>=50?"a":"d")+(p[1]>=50?"i":"t");
const semillaDe = t => { let h = 7; for(const c of t) h = (h*31 + c.charCodeAt(0)) >>> 0; return h; };
const nDia = d => Math.round(new Date(d+"T12:00").getTime()/864e5);
const quita = (t, x) => t.replace(/\$\{o\}/g, otra(yoA()||"Vale")).replace(/\$\{x\}/g, x||"");
const sigo = () => leer(LSIGO, []);
const sigoDic = () => Object.fromEntries([...D.SIGO, ...sigo().filter(x=>Array.isArray(x)&&x[3])].map(t=>[t[0],t]));
const borrador = () => { const b = leer(LBOR, null); return b && b.y===yoA() && b.dia===hoy() ? b : null; };
const experimento = p => (S.esExp||[]).find(x=>x.quien===p && !x.fin && nDia(hoy())-nDia(x.ini) < x.dias);
const textoSig = (k, x, p) => D.SIG[k][0].replace("${x}", x||"").replace("${o}", otra(p||yoA()||"Vale")) + (x && !D.SIG[k][0].includes("${x}") ? ` (${x})` : "");
const nomMan = (m, p) => !m ? "" : D.MAN[m.k] ? D.MAN[m.k][2].replace("${o}", otra(p)) : m.t||"";

/* Qué preguntas de seguimiento tocan. Devuelve [clave, detalle] por orden de importancia */
function siguientes(y, d, C, modo){
  const out = [], mete = (k, x) => { if(!out.some(o=>o[0]===k)) out.push([k, x||""]); };
  const ay = reg(y, dia(-1,d)) || {}, ult = n => [...Array(n)].map((_,i)=>reg(y, dia(-1-i,d))||{}), hace = (k,n) => ult(n).some(r=>r.sig && r.sig[k]);
  const ex = d===hoy() && experimento(y), emo = new Set(C.emo||[]), algo = (...k) => k.some(x=>emo.has(x));
  if(ex) mete("exp", (D.EXPS.find(e=>e[0]===ex.k)||[])[2] ? quita(D.EXPS.find(e=>e[0]===ex.k)[2]) : ex.t);
  const pide = (ay.nec||[]).filter(k=>k!=="nada"&&NEC[k]); if(pide.length) mete("nec", pide.map(k=>NEC[k][2].toLowerCase()).join(", "));
  if(ay.man && ay.man.k!=="nadam") mete("man", nomMan(ay.man, y));
  const w = new Date(d+"T12:00").getDay(), re = (S.esReu||{})[lunesDe(dia(-7,d))]; if((w===3||w===6) && re && (re.acuerdos||[]).length) mete("acu", re.acuerdos.map(a=>a.t).join(" · ").slice(0,90));
  if(modo===1) return out.slice(0,1);
  const fijas = out.length;
  if(C.v!=null && ay.v!=null && C.v<=ay.v-2) mete("baja"); if(C.v!=null && ay.v!=null && C.v>=ay.v+2) mete("sube");
  const mal = [C, ...ult(2)].filter(r=>r.sq!=null && r.sq<=1).length; if(mal>=3 && !hace("noche",4)) mete("noche");
  const pers = (C.cuerpo||[]).find(k=>!D.CUE_BIEN.has(k) && k!=="regla" && ult(2).every(r=>(r.cuerpo||[]).includes(k))); if(pers && CUE[pers]) mete("cuerpo", CUE[pers][2].toLowerCase());
  if(algo("bloqueada")) mete("bloqueo"); if(algo("ansiosa","con_miedo","inquieta_e")) mete("ansia"); if(algo("abrumada","saturada")) mete("agobio"); if(algo("enfadada","irritable","frustrada")) mete("enfado");
  if(algo("triste","desanimada","decepcionada")) mete("triste"); if(algo("sola")) mete("sola"); if(C.par!=null && C.par<=1) mete("lejos"); if(C.st!=null && C.st>=3 && !hace("estres",3)) mete("estres");
  if(C.v>=3 && ult(3).every(r=>r.v>=3) && !hace("racha",7)) mete("racha");
  return out.slice(0, Math.max(fijas, 0) + (modo===3 ? 3 : 1)).slice(0, modo===3 ? 5 : 3);
}
/* Dos escalas al día: una rota y la otra es la que más flojea (sin repetir la de ayer) */
function escalasDe(y, d, C){
  const ks = Object.keys(D.ESCALAS), n = nDia(d) + (y==="Vale"?3:0), a = ks[n % ks.length], ay = (reg(y, dia(-1,d))||{}).esc || {};
  const emo = new Set(C.emo||[]), guia = emo.has("bloqueada") ? "foco" : emo.has("abrumada")||emo.has("saturada") ? "carga" : emo.has("ansiosa") ? "calma" : emo.has("sola") ? "social" : emo.has("culpable")||emo.has("insegura") ? "amable" : "";
  let b = guia && guia!==a ? guia : "";
  if(!b){ const m = ks.filter(k=>k!==a && ay[k]==null).map(k=>{ const v = [...Array(14)].map((_,i)=>valor(y, dia(-1-i,d), "esc."+k)).filter(x=>x!=null).map(x=>D.ESCALAS[k][4]?4-x:x); return [k, v.length>=2 ? v.reduce((s,x)=>s+x,0)/v.length : 9]; }).sort((p,q)=>p[1]-q[1])[0]; b = m && m[1]<2 ? m[0] : ks[(n+4) % ks.length]; if(b===a) b = ks[(n+5) % ks.length]; }
  return [a, b];
}
const parejaDe = d => { const ks = Object.keys(D.PAREJAS); return ks[nDia(d) % ks.length]; };
/* Pregunta abierta: encaja con el día y no se repite en 40 días */
function preguntaDe(y, d, C, salto){
  const w = new Date(d+"T12:00").getDay(), v = C.v, vale = new Set(["todo","pareja", ...(v!=null&&v<=1?["mal"]:v>=3?["bien"]:["bien","mal"]), ...(w===0||w===6?["finde"]:[])]);
  const vistas = new Set([...Array(40)].map((_,i)=>((reg(y, dia(-1-i,d))||{}).pr||{}).q).filter(Boolean));
  let l = D.PREGS.filter(p=>vale.has(p[1])).map(p=>quita(p[0])); const libres = l.filter(q=>!vistas.has(q)); if(libres.length) l = libres;
  return l[(semillaDe(d+y) + (salto||0)*7) % l.length];
}

window.checkin = (vIni, cual) => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const d = cual===-1 ? dia(-1) : hoy(), b = d===hoy() && borrador(), r = reg(y, d) || {}, pf = pref(), pv = new Set(r._priv||[]);
  if(b && vIni==null) CK = { ...b, priv:new Set(b.priv) };
  else {
    const C = {}; Object.values(GRUPO).flat().forEach(f=>{ if(r[f]!=null) C[f] = JSON.parse(JSON.stringify(r[f])); });
    if(vIni!=null) C.v = vIni; if(C.v!=null && !C.p) C.p = [C.v*20+10, C.e!=null?C.e*20+10:50];
    C.secreto = (priv()[d]||{}).secreto || "";
    const P = new Set(Object.keys(GRUPO).filter(g=>{ const hay = GRUPO[g].filter(f=>r[f]!=null); return hay.length ? hay.some(f=>pv.has(f)) : g==="v" ? !!(pf.v||pf.e) : pf[g]!=null ? pf[g] : PRIV_SERIE.has(g); }));
    CK = { y, dia:d, modo:+(localStorage.getItem(LMODO)||2), paso:"mapa", C, priv:P, sig:null, salto:0 };
  }
  abrir(`<div class="es-ck es-ck3"><div id="esCk"></div></div>`); pintaCk(1);
};
const guardaBor = () => { if(CK && CK.dia===hoy()) try{ localStorage.setItem(LBOR, JSON.stringify({...CK, priv:[...CK.priv]})); }catch(e){} };
function pasosCk(){ if(!CK.sig || CK.paso==="mapa" || CK.paso==="causas" || CK.paso==="cuerpo") CK.sig = siguientes(CK.y, CK.dia, CK.C, CK.modo);
  return ORDEN[CK.modo].filter(p=>p!=="sig" || CK.sig.length); }

const lock = g => `<button type="button" class="es-lock${CK.priv.has(g)?" priv":""}" data-g="${g}" aria-pressed="${CK.priv.has(g)}" onclick="ESlock(this)"><span class="a">👀 Compartido</span><span class="b">🔒 Solo yo</span></button>`;
const sec = (t, g, h, sub) => `<div class="es-sec"><div class="es-h"><h4>${t}</h4>${g?lock(g):""}</div>${sub?`<small class="es-nota es-sub">${sub}</small>`:""}${h}</div>`;
const fila = (f, lista) => { const [a,b] = f.split("."), v = b ? (CK.C[a]||{})[b] : CK.C[a]; return `<div class="es-opc">${lista.map(([e,t],i)=>`<button type="button" class="${v===i?"on":""}" aria-pressed="${v===i}" onclick="ESpon(this,'${f}',${i})"><span>${e}</span><small>${t}</small></button>`).join("")}</div>`; };
const pasosTxt = (f, x, inv) => { const [a,b] = f.split("."), v = (CK.C[a]||{})[b]; return `<div class="es-lik">${x.map((t,i)=>`<button type="button" class="${v===i?"on":""}" aria-pressed="${v===i}" onclick="ESpon(this,'${f}',${i})"><i style="height:${8+i*5}px"></i><small>${t}</small></button>`).join("")}</div>`; };
const chips = (f, lista) => `<div class="es-tags">${lista.map(([k,e,t])=>{ const on = (CK.C[f]||[]).includes(k), n = f==="tags" ? (CK.C.tagn||{})[k] : 0; return `<button type="button" class="${on?"on":""}${n===1?" mas":n===-1?" menos":""}" aria-pressed="${on}" onclick="ESchip(this,'${f}','${k}')">${e} ${t}${f==="tags"?`<em>${n===1?"👍":n===-1?"👎":""}</em>`:""}</button>`; }).join("")}</div>`;
const texto = (f, n, ph, filas) => `<textarea rows="${filas||2}" maxlength="${n}" placeholder="${esc(ph)}" oninput="ESescribe('${f}',this.value)">${esc(CK.C[f]||"")}</textarea>`;

const PAG = {
  mapa(){ const C = CK.C, z = C.p ? zonaDe(C.p) : null;
    return `<div class="es-modo" role="group" aria-label="Cuánto rato tengo">${Object.entries(MODOS).map(([k,[e,t,s]])=>`<button type="button" class="${CK.modo==k?"on":""}" aria-pressed="${CK.modo==k}" onclick="ESmodo(${k})"><b>${e} ${t}</b><small>${s}</small></button>`).join("")}</div>
    ${sec("¿Dónde estás ahora?","v",`<div class="es-mapa-c"><span class="n">Mucha energía</span><div class="es-mapa" id="esMapa" tabindex="0" role="application" aria-label="Mapa del ánimo. Usa las flechas para moverte" onclick="ESmapa(event)" onkeydown="ESmapaTecla(event)"><i class="cx"></i><i class="cy"></i><span class="es-pin${C.p?"":" no"}" id="esPin"></span></div><span class="s">Poca energía</span><span class="o">Mal</span><span class="e">Bien</span></div><p class="es-lugar" id="esLugar" aria-live="polite"></p>`)}
    <div id="esEmos">${emosHTML(z)}</div>`; },
  rapido(){ return sec("¿Cómo has dormido?","sq",fila("sq",SUENO)) + sec("Estrés de hoy","st",fila("st",ESTRES)); },
  causas(){ return `<div class="es-sec"><div class="es-h"><h4>¿Qué ha influido hoy?</h4>${lock("tags")}</div><small class="es-nota es-sub">Un toque: te ha sumado 👍. Dos: te ha restado 👎. Tres: se quita.</small>${D.GRUPOS.map(([n,l])=>`<h5 class="es-gru">${n}</h5>${chips("tags",l)}`).join("")}</div>` + sec("Estrés","st",fila("st",ESTRES)); },
  cuerpo(){ const h = CK.C.sh; return sec("¿Cómo has dormido?","sq",fila("sq",SUENO)+`<div class="es-horas"><span>🛏️ Horas</span><button type="button" aria-label="Media hora menos" onclick="ESh(-.5)">−</button><b id="esSh">${h!=null?String(h).replace(".",",")+" h":"sin poner"}</b><button type="button" aria-label="Media hora más" onclick="ESh(.5)">+</button></div>`) + sec("Mi cuerpo hoy","cuerpo",chips("cuerpo",D.CUERPO)) + (CK.modo==2 ? habSec() : ""); },
  medidas(){ const ks = CK.esc = CK.esc || escalasDe(CK.y, CK.dia, CK.C); return ks.map((k,i)=>{ const e = D.ESCALAS[k]; return sec(`${e[0]} ${e[2]}`, i?"":"esc", pasosTxt("esc."+k, e[3])); }).join("") + `<small class="es-nota">Estas dos cambian cada día. Así, en una semana se ve casi todo sin preguntarlo todo.</small>` + habSec(1); },
  sig(){ return `<div class="es-h es-h1"><h4>Siguiendo el hilo</h4>${lock("sig")}</div>` + CK.sig.map(([k,x])=>{ const q = D.SIG[k], v = (CK.C.sig||{})[k]||{}; return `<div class="es-sec es-sigq"><h4>${esc(textoSig(k,x))}</h4><div class="es-tags">${q[1].map((t,i)=>`<button type="button" class="${v.o===i?"on":""}" aria-pressed="${v.o===i}" onclick="ESsig(this,'${k}',${i})">${esc(quita(t))}</button>`).join("")}</div>${q[2]?`<input maxlength="140" placeholder="Si quieres, cuéntalo" value="${esc(v.t||"")}" oninput="ESsigT('${k}',this.value)">`:""}</div>`; }).join(""); },
  nos(){ const o = esc(otra(CK.y)), k = parejaDe(CK.dia), e = D.PAREJAS[k];
    return sec("¿Cómo me siento con nosotras?","par",fila("par",PAREJA) + (CK.modo>1 ? `<h5 class="es-preg">${e[0]} ${esc(quita(e[2]))}</h5>${pasosTxt("parx."+k, e[3])}` : ""))
      + sec("¿Qué necesito?","nec",chips("nec",D.NECES),`Si lo compartes, a ${o} le llega un aviso. Mañana te pregunto si lo tuviste.`)
      + (CK.modo>1 ? sec(`💌 Algo que agradezco a ${o}`,"gotra",texto("gotra",200,"Gracias por…")) : ""); },
  cierre(){ const w = CK.C.gf!=null ? CK.C.gf : new Date(CK.dia+"T12:00").getDay(), c = D.CIERRE[w], g = CK.C.gra||[]; CK.C.pr = CK.C.pr || { q:preguntaDe(CK.y, CK.dia, CK.C, 0), r:"" };
    return sec(`${c[0]} ${c[1]}`,"gra",[...Array(c[3])].map((_,i)=>`<input class="es-gra" maxlength="120" value="${esc(g[i]||"")}" placeholder="${esc(c[4][i]||"")}" oninput="ESgra(${i},this.value,${w})">`).join(""),c[2])
      + `<div class="es-sec"><div class="es-h"><h4 id="esPq">❓ ${esc(CK.C.pr.q)}</h4>${lock("pr")}</div><textarea rows="3" maxlength="400" placeholder="Lo que te salga" oninput="ESprT(this.value)">${esc(CK.C.pr.r)}</textarea><button type="button" class="es-otra" onclick="ESotraP()">🔀 Otra pregunta</button></div>`; },
  manana(){ const m = CK.C.man||{}; return sec("Mañana, una sola cosa pequeña","man",`<div class="es-tags">${D.MANANA.map(([k,e,t])=>`<button type="button" class="${m.k===k?"on":""}" aria-pressed="${m.k===k}" onclick="ESman(this,'${k}')">${e} ${esc(quita(t))}</button>`).join("")}</div><input id="esManT" maxlength="70" placeholder="O escríbela tú" value="${esc(m.k?"":m.t||"")}" oninput="ESmanT(this.value)">`)
      + sec("Una línea de hoy","diario",texto("diario",280,"Hoy…"))
      + `<div class="es-sec es-secreto"><div class="es-h"><h4>🔒 Solo para mí</h4><span class="es-solo">Nunca sale de este móvil</span></div>${texto("secreto",1000,"Lo que quieras guardarte")}</div>`; }
};
function habSec(vacio){ const l = sigo(), dic = sigoDic(), ks = l.map(x=>Array.isArray(x)?x[0]:x).filter(k=>dic[k]);
  if(!ks.length) return vacio ? `<div class="es-sec"><div class="es-h"><h4>Lo que yo sigo</h4></div><small class="es-nota es-sub">Elige lo que quieras vigilar (medicación, café, moverte…) y en Patrones verás si te cambia el día.</small><button type="button" class="sec small" onclick="ESsigoElige()">Elegir qué seguir</button></div>` : "";
  return `<div class="es-sec"><div class="es-h"><h4>Lo que yo sigo</h4>${lock("hab")}</div><div class="es-habs">${ks.map(k=>{ const v = (CK.C.hab||{})[k]; return `<div><span>${dic[k][1]} ${esc(dic[k][2])}</span><span class="es-sn"><button type="button" class="${v===1?"on":""}" aria-pressed="${v===1}" onclick="EShab(this,'${k}',1)">Sí</button><button type="button" class="${v===0?"on":""}" aria-pressed="${v===0}" onclick="EShab(this,'${k}',0)">No</button></span></div>`; }).join("")}</div><button type="button" class="es-otra" onclick="ESsigoElige()">Cambiar la lista</button></div>`; }
function emosHTML(z){ const sel = new Set(CK.C.emo||[]), todas = CK.todas || !z, l = todas ? D.EMOS : D.EMOS.filter(e=>e[3]===z || sel.has(e[0]));
  return !z && !sel.size && !CK.todas ? "" : sec("Ponle nombre","emo",chips("emo", l)+(todas?"":`<button type="button" class="es-otra" onclick="EStodas()">Ver todas las emociones</button>`),"Las que encajen. Cuanto más concreta, más te ayudará luego."); }

function pintaCk(entra){
  const c = document.getElementById("esCk"); if(!c || !CK) return; const ps = pasosCk(); if(!ps.includes(CK.paso)) CK.paso = ps[Math.min(CK.i||0, ps.length-1)];
  const i = CK.i = ps.indexOf(CK.paso), fin = i===ps.length-1, ayer = CK.dia!==hoy(), todo = Object.keys(GRUPO).every(g=>g==="who"||CK.priv.has(g));
  c.innerHTML = `<div class="es-ck-top"><b>${ayer?"Check-in de ayer":"Mi check-in"}</b><span>${new Date(CK.dia+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</span></div>
    <div class="es-pasos${ps.length>6?" muchos":""}" style="grid-template-columns:repeat(${ps.length},1fr)">${ps.map((p,k)=>`<button type="button" class="${k===i?"on":k<i?"ok":""}" aria-label="${PASO[p][1]}"${k===i?' aria-current="step"':""} onclick="ESir('${p}')"><span>${PASO[p][0]}</span><small>${PASO[p][1]}</small></button>`).join("")}<i class="es-barra"><b style="width:${(i+1)/ps.length*100}%"></b></i></div>
    <section class="es-pagina${entra?" "+(entra<0?"atras":"entra"):""}">${PAG[CK.paso]()}</section>
    ${i===0?`<button type="button" class="es-todo${todo?" priv":""}" aria-pressed="${todo}" onclick="EStodoPriv()">${todo?"🔒 Hoy, todo solo para mí":"👀 Tú decides qué se comparte · <u>hoy, todo para mí</u>"}</button>`:""}
    <div class="row es-nav" style="gap:8px"><button class="ghost" onclick="${i?`ESir('${ps[i-1]}')`:"cerrar()"}">${i?"← Atrás":"Cerrar"}</button><span class="grow"></span>${fin||CK.C.v==null?"":`<button class="sec" onclick="guardarCheckin()">Guardar ya</button>`}<button onclick="${fin?"guardarCheckin(1)":`ESir('${ps[i+1]}')`}">${fin?"Guardar 💕":"Siguiente →"}</button></div>`;
  if(CK.paso==="mapa") ponPin();
  if(entra) try{ document.getElementById("dlg").scrollTop = 0; }catch(e){}
  guardaBor();
}
function ponPin(){ const p = CK.C.p, pin = document.getElementById("esPin"), l = document.getElementById("esLugar"); if(!pin) return;
  if(!p){ l.innerHTML = "Toca el mapa donde te encuentres"; return; }
  pin.classList.remove("no"); pin.style.left = p[0]+"%"; pin.style.top = (100-p[1])+"%"; pin.textContent = ANIMOS[CK.C.v][0];
  l.innerHTML = `<b>${ANIMOS[CK.C.v][1]}</b> · energía ${ENERGIA[CK.C.e!=null?CK.C.e:Math.min(4,Math.floor(p[1]/20))][1].toLowerCase()}<small>${D.ZONA[zonaDe(p)]}</small>`; }
function mueve(x, y){ const C = CK.C, antes = C.p ? zonaDe(C.p) : ""; x = Math.max(3,Math.min(97,x)); y = Math.max(3,Math.min(97,y)); C.p = [Math.round(x),Math.round(y)]; C.v = Math.min(4,Math.floor(x/20)); C.e = Math.min(4,Math.floor(y/20));
  ponPin(); if(zonaDe(C.p)!==antes) document.getElementById("esEmos").innerHTML = emosHTML(zonaDe(C.p)); if(!antes) pintaCk(); guardaBor(); }
Object.assign(window, {
  ESmapa(ev){ const m = document.getElementById("esMapa").getBoundingClientRect(); mueve((ev.clientX-m.left)/m.width*100, 100-(ev.clientY-m.top)/m.height*100); },
  ESmapaTecla(ev){ const k = { ArrowLeft:[-10,0], ArrowRight:[10,0], ArrowUp:[0,10], ArrowDown:[0,-10] }[ev.key]; if(!k) return; ev.preventDefault(); const p = CK.C.p||[50,50]; mueve(p[0]+k[0], p[1]+k[1]); const m = document.getElementById("esMapa"); if(m) m.focus(); },
  ESir(p){ const ps = pasosCk(), a = ps.indexOf(CK.paso), b = ps.indexOf(p); CK.paso = p; pintaCk(b<a?-1:1); },
  ESmodo(m){ CK.modo = m; localStorage.setItem(LMODO, m); const d = document.getElementById("dlg"), t = d.scrollTop; pintaCk(); d.scrollTop = t; },
  ESlock(b){ const g = b.dataset.g, p = !CK.priv.has(g); CK.priv[p?"add":"delete"](g); b.classList.toggle("priv", p); b.setAttribute("aria-pressed", p); guardaBor(); },
  EStodoPriv(){ const ks = Object.keys(GRUPO), todo = ks.every(g=>g==="who"||CK.priv.has(g)), pf = pref(); CK.todoPriv = !todo; CK.priv = new Set(todo ? ks.filter(g=>pf[g]!=null?pf[g]:PRIV_SERIE.has(g)) : ks); if(todo && ks.every(g=>g==="who"||CK.priv.has(g))) CK.priv = new Set(PRIV_SERIE); pintaCk(); },
  ESpon(b, f, i){ const [a,k] = f.split("."), C = CK.C, o = k ? (C[a] = C[a]||{}) : C, c = k||a, quit = o[c]===i; if(quit) delete o[c]; else o[c] = i;
    b.parentNode.querySelectorAll("button").forEach(x=>{ const on = x===b && !quit; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); guardaBor(); },
  ESchip(b, f, k){ const C = CK.C, l = C[f] = C[f]||[], i = l.indexOf(k); let on = i<0;
    if(f==="tags"){ const n = C.tagn = C.tagn||{}; if(i<0){ l.push(k); n[k] = 1; } else if(n[k]===1){ n[k] = -1; on = true; } else { l.splice(i,1); delete n[k]; }
      b.classList.toggle("mas", n[k]===1); b.classList.toggle("menos", n[k]===-1); b.querySelector("em").textContent = n[k]===1?"👍":n[k]===-1?"👎":""; }
    else if(i<0){ if(f==="nec"){ if(k==="nada" || l.includes("nada")){ l.length = 0; b.parentNode.querySelectorAll(".on").forEach(x=>{ x.classList.remove("on"); x.setAttribute("aria-pressed", false); }); } } l.push(k); } else l.splice(i,1);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); guardaBor(); },
  EStodas(){ CK.todas = 1; document.getElementById("esEmos").innerHTML = emosHTML(CK.C.p?zonaDe(CK.C.p):null); },
  ESescribe(f, v){ CK.C[f] = v; guardaBor(); },
  ESh(n){ const C = CK.C; C.sh = C.sh==null ? 7 : Math.max(0, Math.min(14, C.sh+n)); document.getElementById("esSh").textContent = String(C.sh).replace(".",",")+" h"; guardaBor(); },
  ESsig(b, k, i){ const o = CK.C.sig = CK.C.sig||{}, v = o[k] = o[k]||{}, quit = v.o===i, x = (CK.sig.find(s=>s[0]===k)||[])[1]; if(quit) delete v.o; else v.o = i; if(x) v.x = x; if(v.o==null && !v.t) delete o[k];
    b.parentNode.querySelectorAll("button").forEach(z=>{ const on = z===b && !quit; z.classList.toggle("on", on); z.setAttribute("aria-pressed", on); }); guardaBor(); },
  ESsigT(k, t){ const o = CK.C.sig = CK.C.sig||{}, v = o[k] = o[k]||{}, x = (CK.sig.find(s=>s[0]===k)||[])[1]; if(t.trim()) v.t = t; else delete v.t; if(x) v.x = x; if(v.o==null && !v.t) delete o[k]; guardaBor(); },
  ESgra(i, t, w){ const g = CK.C.gra = CK.C.gra||[]; while(g.length<=i) g.push(""); g[i] = t; CK.C.gf = w; guardaBor(); },
  ESprT(t){ CK.C.pr.r = t; guardaBor(); },
  ESotraP(){ let q = CK.C.pr.q, n = 0; while(q===CK.C.pr.q && n++<9) q = preguntaDe(CK.y, CK.dia, CK.C, ++CK.salto); CK.C.pr.q = q; document.getElementById("esPq").textContent = "❓ "+q; guardaBor(); },
  ESman(b, k){ const m = CK.C.man, quit = m && m.k===k; CK.C.man = quit ? null : { k }; b.parentNode.querySelectorAll("button").forEach(z=>{ const on = z===b && !quit; z.classList.toggle("on", on); z.setAttribute("aria-pressed", on); }); document.getElementById("esManT").value = ""; guardaBor(); },
  ESmanT(t){ CK.C.man = t.trim() ? { t } : null; document.querySelectorAll(".es-pagina .es-sec:first-child .es-tags .on").forEach(z=>z.classList.remove("on")); guardaBor(); },
  EShab(b, k, v){ const h = CK.C.hab = CK.C.hab||{}, quit = h[k]===v; if(quit) delete h[k]; else h[k] = v; b.parentNode.querySelectorAll("button").forEach(z=>{ const on = z===b && !quit; z.classList.toggle("on", on); z.setAttribute("aria-pressed", on); }); guardaBor(); }
});

/* Elegir qué sigue cada una (dentro del check-in o desde Informe). La lista vive solo en este móvil */
window.ESsigoElige = () => { const l = sigo(), ks = new Set(l.map(x=>Array.isArray(x)?x[0]:x)), mias = l.filter(x=>Array.isArray(x)&&x[3]), dentro = !!document.getElementById("esCk");
  const h = `<div class="es-ck es-ck3"><div class="es-ck-top"><b>Lo que yo sigo</b></div><p class="muted" style="margin:0 0 10px">Se contesta con un sí o un no en el check-in. Mejor pocas: con tres o cuatro basta. La lista solo está en este móvil.</p>
    <div class="es-tags" id="esSigo">${[...D.SIGO,...mias].map(([k,e,t])=>`<button type="button" data-k="${k}" class="${ks.has(k)?"on":""}" aria-pressed="${ks.has(k)}" onclick="this.classList.toggle('on')">${e} ${esc(t)}</button>`).join("")}</div>
    <label style="display:block;margin-top:14px">Añadir una mía<input id="esSigoN" maxlength="30" placeholder="Por ejemplo: estirar"></label>
    <div class="row es-nav" style="gap:8px"><span class="grow"></span><button onclick="ESsigoGuarda(${dentro})">Guardar</button></div></div>`;
  if(dentro){ document.getElementById("dlg").innerHTML = h; document.getElementById("dlg").scrollTop = 0; } else abrir(h); };
window.ESsigoGuarda = dentro => { const mias = Object.fromEntries(sigo().filter(x=>Array.isArray(x)&&x[3]).map(x=>[x[0],x])), l = [...document.querySelectorAll("#esSigo .on")].map(b=>mias[b.dataset.k]||b.dataset.k), n = document.getElementById("esSigoN").value.trim();
  if(n) l.push(["m"+Date.now().toString(36), "🔹", n, 1]); localStorage.setItem(LSIGO, JSON.stringify(l));
  if(dentro && CK){ document.getElementById("dlg").innerHTML = `<div class="es-ck es-ck3"><div id="esCk"></div></div>`; pintaCk(); } else { cerrar(); pintar(); toast("Listo. Te lo preguntaré en el check-in"); } };

window.guardarCheckin = fin => {
  if(!CK) return; const { y, dia:d, C, modo } = CK, antes = reg(y, d) || {}, esHoy = d===hoy();
  const campos = {}, privados = new Set(); for(const g in GRUPO) for(const f of GRUPO[g]){ if(g==="who") continue; let v = C[f];
      if(typeof v==="string") v = v.trim(); if(f==="gra") v = (v||[]).map(x=>x.trim()).filter(Boolean); if(f==="pr") v = v && v.r.trim() ? { q:v.q, r:v.r.trim() } : null; if(f==="man" && v && v.t) v = { t:v.t.trim() };
      campos[f] = v; if(CK.priv.has(g)) privados.add(f); }
  if(!(campos.gra||[]).length) campos.gf = null;
  if(esHoy && !CK.todoPriv){ const pf = {}; Object.keys(GRUPO).forEach(g=>pf[g] = CK.priv.has(g)); delete pf.who; if(pref().who!=null) pf.who = pref().who; localStorage.setItem(LPREF, JSON.stringify(pf)); }
  const ya = S.historial.some(h=>h.quien===y&&h.tipo==="cuidado"&&fechaLocal(new Date(h.fecha))===hoy());
  guardarDia(d, campos, privados, fin ? modo : 0);
  const P = priv(), se = (C.secreto||"").trim(); if(se) (P[d] = P[d]||{}).secreto = se; else if(P[d]){ delete P[d].secreto; if(!Object.keys(P[d]).length) delete P[d]; } localStorage.setItem(LPRIV, JSON.stringify(P));
  const ex = esHoy && experimento(y), re = C.sig && C.sig.exp; if(ex && re && re.o!=null) (ex.hechos = ex.hechos||{})[d] = re.o===0 ? 1 : 0;
  if(esHoy) localStorage.removeItem(LBOR);
  const r = reg(y, d) || {}, completo = completoR(r), pts = esHoy && !ya && C.v!=null;
  if(pts) darPuntos(y, completo ? 4 : 2, completo ? "Check-in completo 💗" : "Se cuidó con su check-in 💗", "cuidado");
  // avisos a la otra: lo que necesito y lo que le agradezco (solo si está compartido y es nuevo)
  if(esHoy) try{ const o = otra(y), nec = (campos.nec||[]).filter(k=>k!=="nada"&&NEC[k]), nuevoNec = !privados.has("nec") && nec.length && JSON.stringify(campos.nec)!==JSON.stringify(antes.nec||[]), nuevaGr = !privados.has("gotra") && campos.gotra && campos.gotra!==antes.gotra;
    if(nuevoNec){ const s = ((S.animo[d]||{})[y]||{}); delete s.necAt; }
    if(typeof avisarA==="function" && (nuevoNec || nuevaGr)) avisarA(o, nuevoNec ? `💗 ${y} ha hecho su check-in` : `💌 ${y} te da las gracias`, nuevoNec ? `Hoy necesita: ${nec.map(k=>NEC[k][1]+" "+NEC[k][2].toLowerCase()).join(", ")}` : campos.gotra.slice(0,120), "./?v=estamos", "checkin"); }catch(e){}
  guardar(); syncCheckin(); CK = null;
  if(!esHoy || C.v==null){ cerrar(); toast(esHoy ? "Anotado 💕" : "Ayer también cuenta. Anotado 💕", 2600); return; }
  finalCk(y, r, completo, privados);
};
/* Pantalla final: qué significa lo de hoy y una sola cosa para ahora */
function finalCk(y, r, completo, privados){
  const dlg = document.getElementById("dlg"), n = racha(y), o = otra(y), prev = [...Array(30)].map((_,i)=>valor(y, dia(-1-i), "v")).filter(x=>x!=null), m = prev.length>=5 ? prev.reduce((s,x)=>s+x,0)/prev.length : null;
  const dif = m==null ? "" : r.v-m >= .6 ? "Hoy estás por encima de tu media del mes." : r.v-m <= -.6 ? "Hoy estás por debajo de tu media del mes. Un día así no la cambia." : "Hoy estás en tu media del mes.";
  const z = r.p ? zonaDe(r.p) : r.v>=2 ? "at" : "dt", ops = D.AHORA[z], a = ops[nDia(hoy()) % ops.length]; let dato = ""; try{ dato = window.ESM ? ESM.datoDelDia(y) : ""; }catch(e){}
  const necO = r.v<=1 && !privados.has("v") && !(r.nec||[]).length;
  dlg.innerHTML = `<div class="es-ck es-fin"><div class="es-fin-c" style="--c:${ESCALA.v[r.v]}">${ANIMOS[r.v][0]}</div>
    <h3>${r.v<=1 ? "Gracias por contármelo" : completo ? "Check-in completo" : "Anotado"}</h3>
    <p class="es-fin-s">${n>1?`🔥 ${n} días cuidándote${dif?" · ":""}`:""}${dif}</p>
    ${dato?`<div class="es-fin-d"><small>Hoy he visto esto</small><p>${dato}</p></div>`:""}
    <div class="es-fin-a"><span>${a[0]}</span><div class="grow"><b>${a[1]}</b><small>${esc(quita(a[2]))}</small></div>${a[3]?`<button class="small" onclick="${a[3]}">Empezar</button>`:""}</div>
    ${necO?`<button class="sec" style="width:100%;margin-top:10px" onclick="cerrar();ESpideAmor(${r.v})">💌 Pedirle algo a ${esc(o)}</button>`:""}
    <div class="row" style="gap:8px;margin-top:14px"><button class="sec grow" onclick="cerrar();EStab('evo');ir('estamos')">📈 Evolución</button><button class="grow" onclick="cerrar()">Listo</button></div></div>`;
  dlg.scrollTop = 0; if(!dlg.open) dlg.showModal(); if(completo && r.v>1) try{ confeti(); }catch(e){}
}
window.ESpideAmor = v => ORIG.ponerAnimo(v);
window.ESrespira = () => { const dlg = document.getElementById("dlg"); dlg.innerHTML = `<div class="es-resp"><h3>Un minuto</h3><div class="es-aire"><i></i><b id="esAire">Coge aire</b></div><p class="muted" id="esResp">Sigue el círculo. Cuatro segundos dentro, seis fuera.</p><button class="ghost" onclick="cerrar()">Parar</button></div>`; if(!dlg.open) dlg.showModal();
  let s = 0; const t = setInterval(()=>{ const b = document.getElementById("esAire"); if(!b || !dlg.open) return clearInterval(t); s++; if(s>=60){ clearInterval(t); dlg.querySelector(".es-aire").classList.add("ya"); b.textContent = "Hecho"; document.getElementById("esResp").textContent = "¿Notas los hombros un poco más abajo?"; dlg.querySelector("button").textContent = "Cerrar"; return; } b.textContent = s%10<4 ? "Coge aire" : "Suelta"; }, 1000); };

/* Toque rápido desde el inicio (pensado para TDAH: un toque y listo) */
const ORIG = { ponerAnimo: window.ponerAnimo };
window.ponerAnimo = v => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const privado = !!(pref().v || pref().e);
  if(v<=1 && !privado){ ORIG.ponerAnimo(v); return; }
  guardarDia(hoy(), {v}, new Set(privado?["v","e","p"]:[])); guardar();
  toast(`${ANIMOS[v][0]} Anotado${privado?" (solo para ti 🔒)":""} · <button class="small sec" onclick="checkin()">Añadir más</button>`, 3500);
};
/* Lo usa el flujo de "¿qué necesitas?": ahora completa el registro en vez de pisarlo */
window.guardarAnimo = (v, necesita, nota) => {
  const y = yoA(); S.animo[hoy()] = S.animo[hoy()] || {};
  const r = S.animo[hoy()][y] = S.animo[hoy()][y] || {};
  Object.assign(r, { v, nota, necesita, atiende:null, hecho:1 });
  const P = priv(); if(P[hoy()]) { delete P[hoy()].v; localStorage.setItem(LPRIV, JSON.stringify(P)); }
  poda(y); archiva(y);
  toast(v<=1 ? ((necesita||[]).length ? `🫂 ${otra(y)} ya lo sabe. Te queremos` : "Te mando un abrazo enorme 🫂") : "¡Anotado! 💕", 3000);
  guardar();
};

/* ---------- Tarjeta del inicio ---------- */
const barras = r => `<div class="es-mini"><span title="Energía">${r&&r.e!=null?ENERGIA[r.e][0]:"·"}<i><b style="width:${r&&r.e!=null?(r.e+1)*20:0}%;background:#22b07d"></b></i></span><span title="Estrés">${r&&r.st!=null?ESTRES[r.st][0]:"·"}<i><b style="width:${r&&r.st!=null?(r.st+1)*20:0}%;background:#ff9f43"></b></i></span></div>`;
window.animoHoyHTML = () => {
  const y = yoA(), a = S.animo[hoy()]||{}, mio = y ? reg(y, hoy()) : null, n = y ? racha(y) : 0;
  return `<div class="card es-home"><div class="row"><h2 class="grow" style="margin:0">¿Cómo estamos hoy?</h2>${n>1?`<span class="es-racha">🔥 ${n}</span>`:""}</div>
    <div class="es-duo">${PERSONAS.map(p=>{ const r = reg(p, hoy()), v = r&&r.v!=null ? r.v : null, oculto = r && r.hecho && v===null && p!==y;
      return `<div class="es-per" style="--c:${COLOR[p]}"><div class="es-cara" style="background:${v!==null?ESCALA.v[v]:"var(--vacio,#f3eef7)"}">${v!==null?ANIMOS[v][0]:oculto?"🔒":"❔"}</div>
        <div class="grow"><b>${p}</b><small>${v!==null?ANIMOS[v][1]:oculto?"Se lo guarda hoy":"Sin registrar"}</small>${barras(r)}</div></div>`; }).join("")}</div>
    ${PERSONAS.map(p=>{ const r = reg(p, hoy()); return r&&r.diario ? `<div class="es-linea"><b style="color:${COLOR[p]}">${p}:</b> ${esc(r.diario)}</div>` : ""; }).join("")}
    ${necesitaHTML(a)}
    ${(()=>{ const o = y && otra(y), r = o && reg(o, hoy()); if(!r) return ""; let h = "";
      if((r.nec||[]).some(k=>k!=="nada")) h += `<div class="es-necO"><b>💗 Hoy ${esc(o)} necesita</b><div>${r.nec.map(k=>NEC[k]?`<span>${NEC[k][1]} ${NEC[k][2]}</span>`:"").join("")}</div>${r.necAt?`<small>✅ ${esc(r.necAt)} se encarga</small>`:`<button class="small" onclick="ESmeEncargo()">Me encargo 💗</button>`}</div>`;
      if(r.gotra) h += `<div class="es-grO">💌 <b>${esc(o)} te agradece:</b> ${esc(r.gotra)}</div>`;
      if(compartido(r)) h += `<button class="es-verO" onclick="esVerHoy()">💌 Ver todo lo que ha compartido ${esc(o)} hoy ›</button>`;
      return h; })()}
    ${y?`<div class="es-rapido">${ANIMOS.map(([e,t],i)=>`<button class="${mio&&mio.v===i?"on":""}" title="${t}" onclick="ponerAnimo(${i})">${e}</button>`).join("")}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="sec small grow" onclick="checkin()">${borrador()?"✍️ Seguir check-in":completoR(mio)?"✅ Check-in hecho":"✍️ Check-in"}</button><button class="sec small grow" onclick="ir('estamos')">📈 Seguimiento</button></div>`:""}</div>`;
};

window.ESmeEncargo = () => { const y = yoA(), o = otra(y), r = ((S.animo||{})[hoy()]||{})[o]; if(!r) return; r.necAt = y; guardar(); pintar();
  try{ avisarA(o, `💗 ${y} se encarga`, `Ha visto lo que necesitas hoy y va a por ello`, "./?v=estamos", "checkin"); }catch(e){} toast(`💗 ${o} lo sabrá`); };
/* ---------- Resumen emocional de la semana ---------- */
function resumenSemana(){
  const lun = lunesDe(), dias = [...Array(7)].map((_,i)=>dia(i, lun)).filter(d=>diasHasta(d)<=0);
  const filas = PERSONAS.map(p=>{
    const rs = dias.map(d=>[d,reg(p,d)]).filter(([,r])=>r&&r.v!=null);
    if(!rs.length) return `<div class="es-rs"><b style="color:${COLOR[p]}">${p}</b><span class="muted">Sin registros esta semana todavía</span></div>`;
    const m = rs.reduce((s,[,r])=>s+r.v,0)/rs.length, mejor = rs.slice().sort((a,b)=>b[1].v-a[1].v)[0];
    const cuenta = {}; rs.forEach(([,r])=>(r.tags||[]).forEach(t=>cuenta[t]=(cuenta[t]||0)+1));
    const top = Object.entries(cuenta).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>TAG[k]?TAG[k][1]:"").join(" ");
    return `<div class="es-rs"><b style="color:${COLOR[p]}">${p}</b><span class="es-rs-e">${ANIMOS[Math.round(m)][0]}</span><span>${rs.length} día${rs.length>1?"s":""} · mejor el ${new Date(mejor[0]+"T12:00").toLocaleDateString("es",{weekday:"long"})}${top?` · ${top}`:""}</span></div>`;
  }).join("");
  const todos = PERSONAS.flatMap(p=>dias.map(d=>reg(p,d))).filter(r=>r&&r.v!=null), m = todos.length ? todos.reduce((s,r)=>s+r.v,0)/todos.length : null;
  const msg = m===null ? "Cuando registréis algún día, aquí os contaré cómo ha ido la semana." :
    m >= 3 ? "Ha sido una semana bonita. Guardad lo que funcionó y repetidlo 💞" :
    m >= 2 ? "Una semana normal, con sus cosas. Lo estáis haciendo bien, de verdad 🌿" :
    "Ha sido una semana pesada. No hace falta arreglarlo todo: un plan tranquilo juntas puede ayudar 🫂";
  return `<div class="card es-resumen${new Date().getDay()===0?" domingo":""}"><h2>${new Date().getDay()===0?"🌙 Resumen del domingo":"Esta semana"}</h2>${filas}<p class="es-msg">${msg}</p></div>`;
}

/* Lo que ha apuntado una persona un día (de la otra solo llega lo compartido) */
function detalleReg(p, r, y, d){
  const pv = new Set(r._priv||[]), l = f => pv.has(f) ? ` <span class="es-candado" title="Solo yo">🔒</span>` : "", chip = (lista, dic, f, x) => (lista||[]).length ? `<div class="es-tg">${lista.map(k=>dic[k]?`<span>${dic[k][1]} ${dic[k][2]}${x?x(k):""}</span>`:"").join("")}${l(f)}</div>` : "";
  const est = [r.v!=null?`${ANIMOS[r.v][0]} ${ANIMOS[r.v][1]}${l("v")}`:p!==y?"🔒 Se lo guardó":"", r.e!=null?`${ENERGIA[r.e][0]} ${ENERGIA[r.e][1]}${l("e")}`:"", r.st!=null?`${ESTRES[r.st][0]} estrés ${ESTRES[r.st][1].toLowerCase()}${l("st")}`:""].filter(Boolean).join(" · ");
  const esc_ = (o, dic, f) => o && Object.keys(o).length ? `<div class="es-esc">${Object.entries(o).map(([k,v])=>dic[k]?`<span>${dic[k][0]} ${dic[k][1]}: <b>${dic[k][3][v]||""}</b></span>`:"").join("")}${l(f)}</div>` : "";
  const cie = D.CIERRE[r.gf!=null?r.gf:2] || D.CIERRE[2], sg = r.sig ? Object.entries(r.sig).filter(([k])=>D.SIG[k]) : [];
  const man = r.man ? (D.MAN[r.man.k] ? D.MAN[r.man.k][1]+" "+D.MAN[r.man.k][2].replace("${o}", otra(p)) : "🌱 "+esc(r.man.t||"")) : "";
  return `<div class="es-dia" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b>
    <div>${est}</div>
    ${chip(r.emo, EMO, "emo")}
    ${chip(r.tags, TAG, "tags", k=>(r.tagn||{})[k]===-1?" 👎":(r.tagn||{})[k]===1?" 👍":"")}
    ${r.sq!=null||r.sh!=null?`<div>🌙 ${r.sq!=null?SUENO[r.sq][0]+" "+SUENO[r.sq][1]:""}${r.sh!=null?`${r.sq!=null?" · ":""}${String(r.sh).replace(".",",")} h`:""}${l("sq")}</div>`:""}
    ${chip(r.cuerpo, CUE, "cuerpo")}
    ${esc_(r.esc, D.ESCALAS, "esc")}
    ${r.hab && Object.keys(r.hab).length ? `<div class="es-tg">${Object.entries(r.hab).map(([k,v])=>{ const h = sigoDic()[k]; return h?`<span>${v?"✓":"–"} ${h[1]} ${esc(h[2])}</span>`:""; }).join("")}${l("hab")}</div>`:""}
    ${(r.nec||[]).length?`<div>💗 Necesitaba: ${r.nec.map(k=>NEC[k]?NEC[k][1]+" "+NEC[k][2].toLowerCase():"").join(", ")}${l("nec")}</div>`:""}
    ${r.par!=null?`<div>💞 Nosotras: ${PAREJA[r.par][0]} ${PAREJA[r.par][1]}${l("par")}</div>`:""}
    ${esc_(r.parx, D.PAREJAS, "parx")}
    ${r.gotra?`<p class="es-d">💌 ${esc(r.gotra)}${l("gotra")}</p>`:""}
    ${(r.gra||[]).length?`<div class="es-gr">${r.gra.map(g=>`<span>${cie[0]} ${esc(g)}</span>`).join("")}${l("gra")}</div>`:""}
    ${sg.length?`<div class="es-sg">${sg.map(([k,v])=>`<span><small>${esc(textoSig(k, v.x, p))}</small>${v.o!=null&&D.SIG[k][1][v.o]?esc(D.SIG[k][1][v.o].replace("${o}",otra(p))):""}${v.t?`${v.o!=null?". ":""}${esc(v.t)}`:""}</span>`).join("")}${l("sig")}</div>`:""}
    ${r.pr?`<p class="es-d"><small>❓ ${esc(r.pr.q)}</small><br>${esc(r.pr.r)}${l("pr")}</p>`:""}
    ${man?`<div>🌅 Para el día siguiente: ${man}${l("man")}</div>`:""}
    ${r.who!=null?`<div>🌡️ Bienestar de dos semanas: <b>${sumaWho(r.who)}/100</b>${l("who")}</div>`:""}
    ${r.diario?`<p class="es-d">${esc(r.diario)}${l("diario")}</p>`:""}
    ${p===y&&r.secreto?`<p class="es-d es-sec2">🔒 ${esc(r.secreto)}</p>`:""}</div>`;
}
const sumaWho = w => [...String(w)].reduce((s,c)=>s+(+c),0)*4;

/* Tarjeta "Lo que habéis compartido": las respuestas de las dos, día a día */
let esVer = 0;
window.esVerHoy = () => { esVer = 0; tab = "hoy"; ir("estamos"); setTimeout(()=>{ const c = document.querySelector(".es-compartido"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"}); }, 350); };
window.ESver = n => { esVer = Math.max(-60, Math.min(0, esVer + n)); pintar(); };
const compartido = r => r && Object.keys(r).some(k => !META.has(k));
function compartidoHTML(){
  const y = yoA(), d = dia(esVer), o = y ? otra(y) : null;
  const orden = y ? [o, y] : PERSONAS;
  const fechaT = esVer===0 ? "Hoy" : esVer===-1 ? "Ayer" : new Date(d+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"short"});
  const bloque = p => { const r = reg(p, d);
    if(!tiene(r)) return `<div class="es-dia es-vacio" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b><span class="muted">${p===y?(esVer===0?"Aún no has hecho tu check-in":"No hiciste check-in"):(esVer===0?"Aún no ha hecho su check-in de hoy":"Ese día no hizo check-in")}</span></div>`;
    if(p!==y && !compartido(r)) return `<div class="es-dia es-vacio" style="--c:${COLOR[p]}"><b style="color:${COLOR[p]}">${p}</b><span class="muted">🔒 Ese día se lo guardó todo para ella</span></div>`;
    return detalleReg(p, r, y, d); };
  return `<div class="card es-compartido"><div class="row"><h2 class="grow" style="margin:0">💌 Lo que habéis compartido</h2></div>
    <div class="es-nav-dia"><button class="ghost" onclick="ESver(-1)" ${esVer<=-60?"disabled":""}>‹</button><b class="es-may">${fechaT}</b><button class="ghost" onclick="ESver(1)" ${esVer>=0?"disabled":""}>›</button></div>
    ${orden.map(bloque).join("")}
    <small class="muted">Aquí ves todo lo que la otra marca como 👀 Compartido. Lo de "Solo yo" 🔒 nunca sale de su móvil.</small></div>`;
}

/* ---------- Día concreto ---------- */
window.verDiaEs = d => {
  const y = yoA();
  abrir(`<h3 style="margin-top:0;" class="es-may">${new Date(d+"T12:00").toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"})}</h3>
    ${PERSONAS.map(p=>{ const r = reg(p,d); if(!tiene(r)) return `<div class="es-dia"><b style="color:${COLOR[p]}">${p}</b><span class="muted">Sin check-in</span></div>`; return detalleReg(p, r, y, d); }).join("")}
    <div class="row" style="margin-top:12px"><span class="grow"></span>${d===hoy()&&y?`<button class="sec" onclick="cerrar();checkin()">✍️ ${tiene(reg(y,d))?"Editar":"Hacer"} mi check-in</button>`:""}<button class="ghost" onclick="cerrar()">Cerrar</button></div>`);
};

/* ---------- Aviso de las 21:30 (push-worker.js) ----------
   Al servidor solo va la fecha en que esta persona completó su check-in, para que esa noche no le suene. */
const SRV = ((window.VYA_CONFIG||{}).push||"").replace(/\/+$/,"");
let ckEnvia = false;
async function syncCheckin(){
  const y = yoA(), d = hoy(), m = y+"|"+d; if(!SRV || !y || ckEnvia || localStorage.getItem("vachi-ck-sync")===m) return;
  try{ if(!completoR(reg(y, d))) return; }catch(e){ return; }
  ckEnvia = true;
  try{ const r = await fetch(SRV+"/checkin", { method:"POST", headers:{"Content-Type":"application/json"}, keepalive:true, body: JSON.stringify({ hogar:(window.VYA_CONFIG||{}).codigoHogar||"vale-y-achi", quien:y, dia:d, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
    if(r.ok) localStorage.setItem("vachi-ck-sync", m); }catch(e){}
  ckEnvia = false;
}
addEventListener("load", ()=>{ setTimeout(syncCheckin, 3000); setInterval(syncCheckin, 20000);
  if(!/[?&]checkin=1/.test(location.search)) return; history.replaceState(null, "", location.pathname+"?v=estamos");
  let n = 0; const t = setInterval(()=>{ if(++n>20) return clearInterval(t); if(!yoA() || document.querySelector("dialog[open]")) return; clearInterval(t); checkin(); }, 700); });

/* ---------- Vista: cinco pestañas ---------- */
let tab = "hoy";
const TABS = [["hoy","Hoy"],["evo","Evolución"],["pat","Patrones"],["nos","Nosotras"],["inf","Informe"]];
window.EStab = t => { tab = t; if(vista==="estamos"){ pintar(); } };
function hoyHTML(){
  const y = yoA(), r = y && reg(y, hoy()), ay = y && reg(y, dia(-1)), nV = racha(y||"Vale"), nJ = racha(null, true), b = borrador(), M = window.ESM;
  const alguna = y && [...Array(14)].some((_,i)=>tiene(reg(y, dia(-2-i)))), hecho = completoR(r), dSem = new Date().getDay();
  return `${dSem===0 ? resumenSemana() : ""}
  <div class="es-top">
    <div class="es-hoy">${PERSONAS.map(p=>{ const x = reg(p,hoy()); return `<div style="--c:${COLOR[p]}"><span class="e">${x&&x.v!=null?ANIMOS[x.v][0]:x&&x.hecho?"🔒":"❔"}</span><b>${p}</b></div>`; }).join("")}</div>
    <div class="es-rachas"><div><b>🔥 ${nV}</b><small>días cuidándote</small></div><div><b>💞 ${nJ}</b><small>días juntas</small></div></div>
  </div>
  ${y?`<button class="es-cta" onclick="checkin()">${b?"✍️ Seguir donde lo dejé":hecho?"✍️ Editar mi check-in de hoy":tiene(r)?"✨ Completar mi check-in de hoy":"✨ Hacer mi check-in de hoy"}</button>`:""}
  ${y && alguna && !tiene(ay) ? `<button class="es-ayer" onclick="checkin(null,-1)">Ayer se te pasó. ¿Lo apuntamos en un minuto?</button>`:""}
  ${y && M ? M.senalesHTML(y) + M.whoTarjeta(y) : ""}
  ${compartidoHTML()}
  <div class="card es-privacidad"><b>🔒 Sobre lo privado</b><p>Lo que marcas como "Solo yo" se guarda únicamente en este móvil: ni ${y?otra(y):"la otra"} ni la nube pueden verlo. Si cambias de móvil o borras la app, eso privado se pierde.</p></div>`;
}
V.estamos = () => { const M = window.ESM;
  return `<div class="es-tabs" role="tablist">${TABS.map(([k,t])=>`<button role="tab" aria-selected="${tab===k}" class="${tab===k?"on":""}" onclick="EStab('${k}')">${t}</button>`).join("")}</div>`
    + (tab==="hoy" || !M ? hoyHTML() : tab==="evo" ? M.evolucion() : tab==="pat" ? M.patrones() : tab==="nos" ? M.nosotras() : M.informe()); };
window.ESN = { reg, valor, tiene, dia, nDia, yoA, racha, priv, pref, leer, guardarDia, completoR, sigo, sigoDic, experimento, nomMan, quita, zonaDe, sumaWho, COLOR, ESCALA, LPREF, resumenSemana, diaAno };

/* ---------- Integraciones ---------- */
(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const y = yoA(), r = y && reg(y, hoy());
    if(y && new Date().getDay()===0) a.push(["🌙","Es domingo: ya está vuestro resumen emocional de la semana","ir('estamos')"]);
    if(r && r.e!=null && r.e<=1) a.push(["🪫","Hoy tienes poca energía. En Tareas te dejo solo las pequeñitas 💛","ir('tareas')"]);
  }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bt = V.tareas;
  V.tareas = () => { let h = bt(); try{ const y = yoA(), r = y && reg(y, hoy());
    if(r && r.e!=null && r.e<=1){ const pend = S.tareas.filter(t=>!tareaHecha(t)&&(t.para==="Ambas"||t.para===y)).sort((a,b)=>a.puntos-b.puntos).slice(0,3);
      if(pend.length) h = `<div class="card es-bateria"><h2>🪫 Modo batería baja</h2><p class="muted" style="margin:0 0 8px">Hoy basta con una cosita. Empieza por la más pequeña:</p>${pend.map(t=>`<div class="item"><button class="check" onclick="completarTarea('${t.id}')"></button><b class="grow">${esc(t.titulo)}</b><span class="pill">+${t.puntos}⭐</span></div>`).join("")}<small class="muted">Lo demás puede esperar. Descansar también cuenta 🌙</small></div>` + h; } }catch(e){}
    return h; };
  archiva(yoA());
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('estamos')"><span>📈</span><b>Cómo estamos</b><small>${racha(yoA())>1?`🔥 ${racha(yoA())} días cuidándote`:"Ánimo, energía y diario"}</small></button>`);
  try{ if(vista==="estamos") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.es-home .es-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.es-per{display:flex;gap:10px;align-items:center;background:#fbf8fd;border-radius:18px;padding:10px;border:1.5px solid color-mix(in srgb,var(--c) 22%,transparent)}
.es-per b{display:block;font-family:Fredoka,system-ui}.es-per small{color:var(--muted);font-size:.74rem;display:block}
.es-cara{width:46px;height:46px;border-radius:16px;display:grid;place-items:center;font-size:1.6rem;flex:0 0 46px;box-shadow:inset 0 -3px 0 #0000001a}
.es-mini{display:flex;flex-direction:column;gap:3px;margin-top:4px}.es-mini span{display:flex;align-items:center;gap:4px;font-size:.72rem}
.es-mini i{flex:1;height:5px;border-radius:9px;background:#eee6f3;overflow:hidden;display:block}.es-mini i b{display:block;height:100%;border-radius:9px}
.es-linea{font-family:Caveat,cursive;font-size:1.2rem;margin-top:8px;line-height:1.2}
.es-racha{background:#fff1e6;color:#d0611b;font-weight:800;border-radius:999px;padding:3px 10px;font-size:.85rem}
.es-rapido{display:flex;justify-content:space-between;margin-top:12px;gap:6px}
.es-rapido button{flex:1;font-size:1.5rem;padding:8px 0;background:#fff;border:2px solid #f1ecf5;box-shadow:none;border-radius:14px;transition:transform .15s}
.es-rapido button.on{border-color:#f0508c;background:#fff0f5;transform:scale(1.08)}
.es-may{display:inline-block}.es-may::first-letter,.es-ck-top span::first-letter{text-transform:uppercase}.es-ck-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}.es-ck-top b{font-family:Fredoka,system-ui;font-size:1.3rem}.es-ck-top span{color:var(--muted);font-size:.8rem;display:inline-block}
.es-sec{padding:10px 0;border-bottom:1px solid #f3edf6}.es-sec:last-of-type{border:0}
.es-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.es-h h4{margin:0;font-size:.92rem}
.es-lock{flex:none;font-size:.72rem;padding:4px 10px;border-radius:999px;background:#eefaf3;color:#127a52;box-shadow:none;border:1px solid #c8eed9;white-space:nowrap}
.es-lock .b{display:none}.es-lock.priv{background:#1e1528;color:#fff;border-color:#1e1528}.es-lock.priv .a{display:none}.es-lock.priv .b{display:inline}
.es-solo{font-size:.72rem;color:var(--muted)}
.es-opc{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.es-opc button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 2px;background:#fbf8fd;border:2px solid transparent;box-shadow:none;border-radius:14px;color:var(--ink)}
.es-opc button span{font-size:1.45rem}.es-opc button small{font-size:.62rem;font-weight:700;color:var(--ink2)}
.es-opc button.on{border-color:#f0508c;background:#fff0f5}
.es-tags{display:flex;flex-wrap:wrap;gap:6px}.es-tags button{padding:6px 10px;font-size:.8rem;border-radius:999px;background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none}
.es-tags button.on{background:#7c5cff;color:#fff;border-color:#7c5cff}
.es-ck textarea{width:100%;box-sizing:border-box;border-radius:14px;border:1.5px solid #ece4f2;padding:10px;font:inherit;resize:vertical}
.es-secreto{background:#1e1528;color:#fff;border-radius:18px;padding:12px;margin-top:8px}.es-secreto .es-solo{color:#ffffffaa}.es-secreto textarea{background:#2b2138;border-color:#3d3150;color:#fff}
.es-top{display:flex;gap:10px;margin-bottom:10px}
.es-hoy{flex:1;display:flex;gap:8px;background:radial-gradient(130% 120% at 0 0,#ffe0e8,#efe6ff);border-radius:22px;padding:12px;justify-content:space-around}
.es-hoy>div{display:flex;flex-direction:column;align-items:center}.es-hoy .e{font-size:2rem;width:54px;height:54px;display:grid;place-items:center;background:#fff;border-radius:18px;box-shadow:0 6px 14px #1e152814;border:2px solid var(--c)}
.es-hoy b{font-size:.8rem;margin-top:4px}
.es-rachas{display:flex;flex-direction:column;gap:8px}.es-rachas>div{background:#fff;border-radius:16px;padding:8px 12px;box-shadow:var(--sombra);text-align:center;flex:1;display:flex;flex-direction:column;justify-content:center}
.es-rachas b{font-family:Fredoka,system-ui;font-size:1.15rem}.es-rachas small{font-size:.66rem;color:var(--muted)}
.es-cta{width:100%;margin-bottom:12px;padding:14px;font-size:1rem}
.es-seg{display:inline-flex;background:#f4eff8;border-radius:999px;padding:3px}.es-seg button{background:none;box-shadow:none;color:var(--ink2);padding:5px 12px;font-size:.8rem;border-radius:999px}.es-seg button.on{background:#fff;color:var(--ink);box-shadow:0 2px 6px #1e152818}
.es-seg2{margin:10px 0 4px}
.es-graf{width:100%;height:auto;display:block}.es-ax{font:700 9px "Plus Jakarta Sans",system-ui;fill:#a397ad}
.es-ln{stroke-dasharray:900;stroke-dashoffset:900;animation:es-dibuja 1.1s ease-out forwards}@keyframes es-dibuja{to{stroke-dashoffset:0}}
.es-ley{display:flex;gap:14px;justify-content:center;font-size:.74rem;color:var(--muted);margin-top:6px;flex-wrap:wrap}.es-ley .pt{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
.es-semh,.es-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.es-semh{margin:10px 0 4px;text-align:center;font-size:.68rem;font-weight:800;color:var(--muted)}
.es-c{aspect-ratio:1;border-radius:10px;border:0;padding:0;box-shadow:none;position:relative;background:linear-gradient(135deg,var(--a) 0 50%,var(--b) 50% 100%);animation:es-pop .35s backwards}
.es-c:nth-child(7n+2){animation-delay:.03s}.es-c:nth-child(7n+3){animation-delay:.06s}.es-c:nth-child(7n+4){animation-delay:.09s}.es-c:nth-child(7n+5){animation-delay:.12s}.es-c:nth-child(7n+6){animation-delay:.15s}.es-c:nth-child(7n){animation-delay:.18s}
@keyframes es-pop{from{transform:scale(.6);opacity:0}}
.es-c small{position:absolute;top:2px;left:4px;font-size:.6rem;font-weight:800;color:#1e1528aa}
.es-c.hoy{outline:2.5px solid #1e1528;outline-offset:1px}.es-c.fut{opacity:.35}.es-c.vacia{background:none;animation:none}
.es-mitad i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;margin-right:4px;background:linear-gradient(135deg,var(--a) 0 50%,var(--b) 50% 100%)}
.es-escala{display:flex;justify-content:center;gap:8px;margin-top:6px;font-size:.8rem}.es-escala i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:2px;vertical-align:middle}
.es-pat-p{border-left:4px solid var(--c);padding:2px 0 2px 10px;margin:8px 0}.es-pat-p p{margin:4px 0;font-size:.88rem}
.es-entrada{border-left:4px solid var(--c);padding:6px 10px;margin:8px 0;background:#fbf8fd;border-radius:0 12px 12px 0;cursor:pointer}
.es-entrada small{color:var(--muted);font-size:.7rem;text-transform:capitalize}.es-entrada p{margin:2px 0;font-family:Caveat,cursive;font-size:1.2rem;line-height:1.2}
.es-sec2{color:#5a4a6b;opacity:.9}
.es-rs{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:.86rem}.es-rs b{width:42px}.es-rs-e{font-size:1.5rem}
.es-msg{font-family:"Instrument Serif",serif;font-size:1.15rem;font-style:italic;margin:10px 0 0}
.es-resumen.domingo{background:linear-gradient(160deg,#2b1f45,#1e1528);color:#fff}.es-resumen.domingo h2{color:#fff}.es-resumen.domingo .muted{color:#ffffffaa}
.es-dia{padding:10px 0;border-bottom:1px solid #f3edf6}.es-dia b{display:block;margin-bottom:3px}.es-d{margin:6px 0 0;font-family:Caveat,cursive;font-size:1.25rem}
.es-tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.es-tg span{font-size:.74rem;background:#f4eff8;border-radius:999px;padding:2px 8px}
.es-candado{font-size:.75rem}
.es-compartido .es-dia{border-left:4px solid var(--c,#eee);padding:10px 12px;margin:10px 0;background:var(--bg);border-radius:14px}
.es-compartido .es-dia>div{font-size:.9rem;margin:3px 0}
.es-compartido .es-vacio{display:flex;flex-direction:column;gap:2px}
.es-nav-dia{display:flex;align-items:center;justify-content:space-between;margin:10px 0 2px;background:var(--bg);border-radius:12px;padding:2px}
.es-nav-dia button{font-size:1.3rem;padding:4px 14px}.es-nav-dia button:disabled{opacity:.3}
.es-verO{width:100%;margin-top:8px;background:#fff0f5;color:var(--pink-d);box-shadow:none;border:1px solid #ffd1e0;font-size:.85rem;padding:9px 12px;text-align:left}
html.oscuro .es-verO{background:#3a1d2b;border-color:#5a2d42;color:#ffb3cc}
.es-privacidad{background:#fbf8fd;font-size:.84rem}.es-privacidad p{margin:6px 0 0;color:var(--ink2)}
.es-bateria{background:linear-gradient(160deg,#fff7e8,#fff);border:1.5px solid #ffe2b0}

.es-ck2{position:relative}
.es-pasos{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 12px;padding-bottom:8px}
.es-pasos>button{background:none;box-shadow:none;border:0;padding:4px 0;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--muted);opacity:.65;transition:opacity .2s,transform .2s}
.es-pasos>button span{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-size:1.1rem;background:#f5f0fa;transition:background .25s,transform .25s}
.es-pasos>button small{font-size:.6rem;font-weight:700;line-height:1.1;text-align:center}
.es-pasos>button.on{opacity:1;color:var(--ink)}.es-pasos>button.on span{background:linear-gradient(135deg,#ff7a8a,#7c5cff);transform:scale(1.12);box-shadow:0 6px 14px #7c5cff44}
.es-pasos>button.ok{opacity:1}.es-pasos>button.ok span{background:#e3f7ee}
.es-barra{position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:9px;background:#f1ecf6;overflow:hidden}.es-barra b{display:block;height:100%;width:20%;background:linear-gradient(90deg,#ff7a8a,#7c5cff);transition:width .45s cubic-bezier(.3,1.3,.5,1)}
.es-tags.es-emo button,.es-tags.es-cue button,.es-tags.es-nec button{transition:transform .15s,background .2s}.es-tags button.on{animation:es-pop .25s}@keyframes es-pop{50%{transform:scale(1.1)}}
.es-horas{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:.85rem;font-weight:700}.es-horas input{flex:1;accent-color:#7c5cff}.es-horas b{min-width:46px;text-align:right;font-family:Fredoka,system-ui;color:#7c5cff}
.es-nota{display:block;color:var(--muted);font-size:.74rem;margin-top:6px}
.es-gra{width:100%;box-sizing:border-box;margin-top:6px}
.es-necO{margin-top:10px;border-radius:16px;padding:10px 12px;background:linear-gradient(135deg,#fff0f5,#f1ecff);border:1.5px solid #f6d3e1}.es-necO b{display:block;font-size:.9rem}
.es-necO div{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.es-necO span{background:#fff;border-radius:999px;padding:3px 9px;font-size:.78rem;font-weight:700}.es-necO small{color:#127a52;font-weight:700}
.es-grO{margin-top:8px;font-family:Caveat,cursive;font-size:1.2rem;line-height:1.2;background:#fffaf0;border-radius:14px;padding:8px 10px}
.es-gr{display:flex;flex-direction:column;gap:2px;font-size:.85rem;margin-top:4px}
.es-conc-p{border-left:4px solid var(--c);padding-left:10px;margin-top:12px}.es-conc-p>b{font-family:Fredoka,system-ui;color:var(--c)}
.es-conc-i{display:flex;gap:10px;align-items:flex-start;margin-top:6px;animation:es-entra .4s both}.es-conc-i span{font-size:1.2rem;width:34px;height:34px;border-radius:12px;background:#f6f1fb;display:grid;place-items:center;flex:none}.es-conc-i p{margin:0;font-size:.86rem;line-height:1.35}
.es-conc-i:nth-child(3){animation-delay:.06s}.es-conc-i:nth-child(4){animation-delay:.12s}.es-conc-i:nth-child(5){animation-delay:.18s}@keyframes es-entra{from{opacity:0;transform:translateY(8px)}}
.es-seg2{flex-wrap:wrap}
.es-ck3 .es-nav,.es-inf .es-nav{position:sticky;bottom:-22px;margin:12px -22px -22px!important;padding:10px 22px 16px;background:linear-gradient(transparent,var(--card,#fff) 30%);z-index:3}.es-ck3 .es-nav button{white-space:nowrap;padding:10px 12px;font-size:.85rem;flex:none}.es-ck3 .es-nav .grow{min-width:0}
@media (max-width:379px){.es-ck3 .es-nav{gap:5px!important}.es-ck3 .es-nav button{padding:10px 9px;font-size:.8rem}}
#dlg:focus{outline:none}.es-pasos.muchos>button:not(.on) small{visibility:hidden}.es-pasos.muchos>button{overflow:visible}.es-pasos.muchos>button small{white-space:nowrap}
.es-pagina.entra{animation:es-pasaA .32s cubic-bezier(.2,.9,.3,1)}.es-pagina.atras{animation:es-pasaB .32s cubic-bezier(.2,.9,.3,1)}@keyframes es-pasaA{from{opacity:0;transform:translateX(26px)}}@keyframes es-pasaB{from{opacity:0;transform:translateX(-26px)}}
.es-modo{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--bg);border-radius:16px;padding:4px;margin-bottom:4px}.es-modo button{background:none;box-shadow:none;color:var(--ink2);border-radius:13px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:1px}.es-modo b{font-size:.8rem;white-space:nowrap}.es-modo small{font-size:.66rem;color:var(--muted);font-weight:500}.es-modo button.on{background:var(--card);color:var(--ink);box-shadow:0 2px 8px #1e15281f}
.es-mapa-c{display:grid;grid-template:"n n n" auto "o m e" auto "s s s" auto/auto 1fr auto;gap:3px 6px;align-items:center;max-width:330px;margin:0 auto}.es-mapa-c>span{font-size:.68rem;font-weight:700;color:var(--muted);text-align:center}.es-mapa-c .n{grid-area:n}.es-mapa-c .s{grid-area:s}.es-mapa-c .o{grid-area:o;writing-mode:vertical-rl;transform:rotate(180deg)}.es-mapa-c .e{grid-area:e;writing-mode:vertical-rl;transform:rotate(180deg)}
:root{--es-mapa:radial-gradient(90% 90% at 0 0,#ff8f7ecc,#ff8f7e00 70%),radial-gradient(90% 90% at 100% 0,#ffc94dcc,#ffc94d00 70%),radial-gradient(90% 90% at 0 100%,#7f9be0cc,#7f9be000 70%),radial-gradient(90% 90% at 100% 100%,#63cfa0cc,#63cfa000 70%)}html.oscuro .es-c small{color:#fff;text-shadow:0 0 3px #000c,0 1px 1px #000c}
.es-mapa{grid-area:m;position:relative;aspect-ratio:1.18;border-radius:22px;overflow:hidden;cursor:crosshair;background-color:#f6eef6;background-image:var(--es-mapa);box-shadow:inset 0 0 0 1px #1e152814}.es-mapa:focus-visible{outline:3px solid var(--lila);outline-offset:2px}
.es-mapa .cx,.es-mapa .cy{position:absolute;background:#ffffffa6}.es-mapa .cx{left:0;right:0;top:50%;height:1.5px}.es-mapa .cy{top:0;bottom:0;left:50%;width:1.5px}
.es-pin{position:absolute;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:1.75rem;box-shadow:0 6px 18px #1e152840,0 0 0 4px #ffffff80;transition:left .3s cubic-bezier(.3,1.4,.5,1),top .3s cubic-bezier(.3,1.4,.5,1);pointer-events:none}.es-pin.no{display:none}
.es-lugar{text-align:center;margin:10px 0 0;font-size:.92rem;min-height:2.6em;color:var(--ink2)}.es-lugar b{color:var(--ink)}.es-lugar small{display:block;color:var(--muted);font-size:.76rem}
.es-sub{margin:-4px 0 8px}.es-gru{margin:12px 0 6px;font-size:.76rem;color:var(--muted);font-weight:700}.es-preg{margin:14px 0 8px;font-size:.88rem}.es-h1{padding-top:6px}.es-sigq h4{margin:0 0 8px;font-size:.92rem;line-height:1.35}.es-ck3 .es-sigq input{width:100%;margin-top:8px}.es-ck3 .es-sec>h4{margin:0 0 6px;font-size:.92rem}.es-ck3 .es-sec>input,.es-ck3 .es-sec>label input{width:100%;box-sizing:border-box;margin-top:6px}
.es-tags button em{font-style:normal}.es-tags button em:not(:empty){margin-left:4px}.es-tags button.on.mas{background:#1b7f5b;border-color:#1b7f5b}.es-tags button.on.menos{background:#b4483a;border-color:#b4483a}
.es-lik{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;align-items:end}.es-lik button{background:var(--bg);color:var(--ink);box-shadow:none;border:2px solid transparent;border-radius:14px;padding:8px 2px;height:74px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px}.es-lik i{width:12px;border-radius:4px;background:var(--lila);opacity:.38}.es-lik small{font-size:.64rem;font-weight:700;line-height:1.1;color:var(--ink2);min-height:2.2em;display:grid;place-items:center;text-align:center}.es-lik button.on{border-color:#7c5cff;background:var(--lila2)}.es-lik button.on i{opacity:1}
.es-horas button{width:42px;height:42px;padding:0;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:none;font-size:1.3rem;flex:none}.es-horas span{flex:1}.es-horas b{min-width:74px;text-align:center;color:var(--ink)}
.es-otra{background:none;box-shadow:none;color:var(--lila-t,#5b3fd6);font-size:.82rem;padding:10px 4px;margin-top:2px}
.es-habs>div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;font-size:.9rem}.es-sn{display:flex;gap:5px;flex:none}.es-sn button{min-width:52px;padding:8px 10px;border-radius:12px;background:var(--bg);color:var(--ink);box-shadow:none;border:2px solid transparent;font-size:.84rem}.es-sn button.on{border-color:#7c5cff;background:var(--lila2)}
.es-todo{width:100%;background:none;box-shadow:none;color:var(--muted);font-size:.76rem;font-weight:500;padding:10px 0 2px}.es-todo.priv{color:var(--ink);font-weight:700}
.es-fin{text-align:center}.es-fin-c{width:84px;height:84px;border-radius:28px;margin:4px auto 12px;display:grid;place-items:center;font-size:2.8rem;background:var(--c);box-shadow:0 12px 28px #1e152822}.es-fin h3{margin:0 0 4px;font-size:1.35rem}.es-fin-s{margin:0;color:var(--ink2);font-size:.92rem}
.es-fin-d{margin-top:14px;text-align:left;background:var(--bg);border-radius:18px;padding:12px 14px}.es-fin-d small{color:var(--muted);font-weight:700;font-size:.74rem}.es-fin-d p{margin:3px 0 0;font-size:.92rem;line-height:1.4}
.es-fin-a{display:flex;align-items:center;gap:12px;text-align:left;margin-top:10px;padding:12px 14px;border:1.5px solid var(--line);border-radius:18px}.es-fin-a span{font-size:1.6rem}.es-fin-a small{display:block;color:var(--muted);font-size:.8rem;line-height:1.35}
.es-resp{text-align:center}.es-aire{position:relative;width:220px;height:220px;margin:10px auto;display:grid;place-items:center}.es-aire i{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#9b83ff,#6fcfb0);animation:es-aire 10s ease-in-out infinite}.es-aire b{position:relative;color:#1e1528;font-size:1.1rem;background:#ffffffd9;border-radius:99px;padding:6px 14px}.es-aire.ya i{animation:none;transform:scale(.7)}@keyframes es-aire{0%,100%{transform:scale(.5)}40%{transform:scale(1)}}
.es-tabs{display:flex;gap:2px;background:var(--card);border-radius:18px;padding:4px;margin-bottom:12px;box-shadow:var(--sombra);overflow-x:auto;scrollbar-width:none}.es-tabs button{flex:1 0 auto;background:none;box-shadow:none;color:var(--ink2);padding:11px 9px;font-size:.8rem;border-radius:14px}.es-tabs button.on{background:var(--ink);color:var(--card)}
.es-ayer{width:100%;margin:-4px 0 12px;background:var(--lila2);color:var(--ink);box-shadow:none;font-size:.84rem;padding:11px}
.es-senal{display:flex;gap:12px;background:var(--card);border-radius:20px;padding:14px;margin-bottom:12px;box-shadow:var(--sombra);border-left:5px solid #7c5cff}.es-senal.g{border-color:#d63b76}.es-senal>span{font-size:1.5rem}.es-senal b{font-size:.94rem}.es-senal p{margin:3px 0 0;font-size:.86rem;line-height:1.42;color:var(--ink2)}.es-senal a{color:inherit;font-weight:800;text-decoration:underline}
.es-who{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:var(--card);color:var(--ink);box-shadow:var(--sombra);border-radius:20px;padding:14px;margin-bottom:12px}.es-who span{font-size:1.5rem}.es-who small{display:block;color:var(--muted);font-weight:500;font-size:.78rem;line-height:1.35;margin-top:2px}
.es-wop{display:grid;gap:8px}.es-wop button{padding:13px;text-align:left}.es-b2{position:relative;display:block}.es-wr{text-align:center;margin:12px 0}.es-wr b{font-family:Fredoka,system-ui;font-size:3.2rem;line-height:1}.es-wr small{color:var(--muted);margin-left:6px}
.es-chk{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;padding:10px 0;font-size:.9rem;color:var(--ink)}.es-chk input{width:22px!important;height:22px;flex:none;margin:0!important;accent-color:#7c5cff}
.es-seg3{display:grid;grid-auto-flow:column;grid-auto-columns:1fr}.es-seg3 button{padding:8px 4px}.es-quien{display:flex;margin-bottom:12px}.es-quien button{flex:1;padding:9px}
.es-chips{display:flex;gap:6px;overflow-x:auto;margin:12px -4px 6px;padding:0 4px 4px;scrollbar-width:none}.es-chips button{flex:none;background:var(--bg);color:var(--ink2);box-shadow:none;border-radius:99px;padding:8px 13px;font-size:.8rem;border:1.5px solid transparent}.es-chips button.on{border-color:var(--ink);color:var(--ink);background:var(--card)}
.es-ley .pt{padding:0}
.es-lee{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:.78rem;min-height:2.7em;align-items:center;color:var(--ink2)}.es-lee i,.es-kpi th i,.es-ano small i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}
.es-graf{touch-action:pan-y}.es-rej{stroke:var(--line);stroke-width:1}.es-em{font-size:12px}.es-pt{stroke:var(--card);stroke-width:2}.es-cruz{stroke:var(--muted);stroke-width:1;stroke-dasharray:3 3}.es-graf .es-ln{stroke-dasharray:1;stroke-dashoffset:1}
.es-tabla summary{cursor:pointer;font-size:.82rem;color:var(--muted);padding:10px 0 4px}.es-tabla{max-height:320px;overflow:auto}.es-tabla table{width:100%;border-collapse:collapse;font-size:.8rem}.es-tabla th,.es-tabla td{text-align:left;padding:7px 6px 7px 0;border-bottom:1px solid var(--line)}
.es-kpi{width:100%;border-collapse:collapse;margin-top:8px;font-size:.88rem;font-variant-numeric:tabular-nums}.es-kpi th{text-align:left;font-weight:600;padding:9px 6px 9px 0;border-bottom:1px solid var(--line)}.es-kpi td{padding:9px 6px 9px 0;border-bottom:1px solid var(--line);white-space:nowrap}.es-kpi td small{margin-left:6px;font-size:.72rem;color:var(--muted)}.es-kpi small.bien{color:var(--lpt-b,#127a52)}.es-kpi small.mal{color:var(--lpt-x,#b8336a)}.es-kpi tr:last-child>*{border:0}
.es-ano{margin-bottom:12px}.es-ano small{font-size:.8rem}.es-ano svg{width:100%;display:block;margin-top:6px}
.es-fac-f{display:grid;grid-template-columns:minmax(0,1.25fr) 1fr 38px;gap:8px;align-items:center;padding:5px 0;font-size:.84rem}.es-fac-f small{display:block;color:var(--muted);font-size:.7rem}.es-fac-f .b{position:relative;height:16px;background:linear-gradient(var(--line),var(--line)) 50% 0/1px 100% no-repeat}.es-fac-f .b i{position:absolute;top:2px;height:12px}.es-fac-f .b .mas{left:50%;background:#2a9d74;border-radius:0 4px 4px 0}.es-fac-f .b .menos{right:50%;background:#d8604a;border-radius:4px 0 0 4px}.es-fac-f .b .n1{opacity:.5}.es-fac-f>b{text-align:right;font-variant-numeric:tabular-nums}
.es-sem{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:128px;margin-top:8px}.es-sem>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%}.es-sem i{width:100%;max-width:24px;border-radius:5px 5px 0 0}.es-sem b{font-size:.76rem}.es-sem small{color:var(--muted);font-size:.72rem}
.es-exp{display:flex;gap:12px;align-items:center}.es-exp span{font-size:1.7rem}.es-exp small{display:block;color:var(--muted);font-size:.78rem}.es-exd{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:12px 0}.es-exd button{padding:0;aspect-ratio:1;border-radius:12px;background:var(--bg);color:var(--ink2);box-shadow:none;font-size:.9rem}.es-exd button.si{background:#1b7f5b;color:#fff}.es-exd button.no{background:var(--vacio);color:var(--ink2)}.es-exd button:disabled{opacity:.5}
.es-reu p{margin:0 0 12px;font-size:.92rem;line-height:1.45}.es-reu-e{display:flex;gap:18px;font-weight:700;margin-bottom:12px}.es-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.es-tiles>div{background:var(--bg);border-radius:16px;padding:10px;text-align:center}.es-tiles b{font-family:Fredoka,system-ui;font-size:1.2rem;display:block}.es-tiles small{font-size:.7rem;color:var(--muted);line-height:1.25;display:block}.es-acu{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)}
.es-esc{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:.8rem;color:var(--ink2)}.es-sg{display:grid;gap:6px;margin-top:6px}.es-sg span{font-size:.88rem}.es-sg small{display:block;color:var(--muted);font-size:.74rem}
.es-inf iframe{width:100%;height:62vh;border:1px solid var(--line);border-radius:14px;background:#fff}
@media (prefers-reduced-motion:reduce){.es-pagina,.es-pin,.es-ln,.es-aire i{animation:none!important;transition:none!important}.es-graf .es-ln{stroke-dashoffset:0}.es-aire i{transform:scale(.8)}}
`; document.head.appendChild(st);
})();
