/* =====================================================================
   Vachi · Cómo estamos · el seguimiento (31 dic)
   Evolución (7 días a un año), patrones con su grado de certeza,
   experimentos de 7 días, reunión semanal de pareja, bienestar de dos
   semanas (índice WHO-5 de la OMS) e informe para imprimir o llevar a
   consulta. Todo se calcula en el móvil: nada de esto va al servidor.
   Cada una ve lo suyo con lo privado incluido; de la otra, lo compartido.
   ===================================================================== */
(function(){
const D = window.ESD, N = window.ESN, { reg, valor, tiene, dia, nDia, yoA, racha, leer, COLOR, ESCALA, quita } = N;
const media = a => a.length ? a.reduce((s,x)=>s+x,0)/a.length : null, desv = a => { const m = media(a); return a.length>1 ? Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)) : 0; };
const f1 = x => (Math.abs(x)<.05?0:x).toFixed(1).replace(".",","), may = t => t.charAt(0).toUpperCase()+t.slice(1);
const fLarga = d => new Date(d+"T12:00").toLocaleDateString("es",{weekday:"short",day:"numeric",month:"short"});
const dias = (n, off=0) => [...Array(n)].map((_,i)=>dia(i-n+1-off));
const vals = (p, ds, c) => ds.map(d=>valor(p,d,c)).filter(x=>x!=null);

/* ---------- Medidas: todo va de 0 a 4 por dentro y se enseña de 1 a 5 ---------- */
const CAMPOS = { v:["Ánimo",i=>ANIMOS[i][0],i=>ANIMOS[i][1]], e:["Energía",i=>D.ENERGIA[i][0],i=>D.ENERGIA[i][1]], st:["Estrés",i=>D.ESTRES[i][0],i=>D.ESTRES[i][1],1], sq:["Sueño",i=>D.SUENO[i][0],i=>D.SUENO[i][1]], par:["Nosotras",i=>D.PAREJA[i][0],i=>D.PAREJA[i][1]] };
for(const k in D.ESCALAS) CAMPOS["esc."+k] = [D.ESCALAS[k][1], i=>i+1, i=>D.ESCALAS[k][3][i], D.ESCALAS[k][4]];
let rango = 30, campo = "v", quien = "", anual = false;
window.ESgraf = (r, c) => { if(r) rango = r; if(c) campo = c; pintar(); };
window.ESquien = p => { quien = p; pintar(); };
window.ESanual = v => { anual = v; pintar(); };

/* Media móvil de 7 días: necesita al menos 3 registros en la ventana */
const suave = (p, ds, c) => ds.map(d=>{ const v = [...Array(7)].map((_,i)=>valor(p, dia(-i,d), c)).filter(x=>x!=null); return v.length>=3 ? media(v) : null; });
let G = null;
function grafica(c, n){
  const W = 340, H = 168, L = 28, R = 8, T = 12, B = 22, ds = dias(n), x = i => L + i*(W-L-R)/(n-1), yv = v => T + (4-v)*(H-T-B)/4, I = CAMPOS[c];
  const serie = PERSONAS.map(p=>({ p, dia:ds.map(d=>valor(p,d,c)), lin:n<=7 ? ds.map(d=>valor(p,d,c)) : suave(p, ds, c) })); G = { ds, serie, c, n };
  const camino = a => { let s = "", prev = null; a.forEach((v,i)=>{ if(v==null){ if(n>7) prev = null; return; } const X = x(i), Y = yv(v); s += prev ? ` L${X.toFixed(1)} ${Y.toFixed(1)}` : `M${X.toFixed(1)} ${Y.toFixed(1)}`; prev = 1; }); return s; };
  const eje = ds.map((d,i)=>{ const f = new Date(d+"T12:00"), t = n<=7 ? "LMXJVSD"[(f.getDay()+6)%7] : n<=30 ? (i%7===1?`${f.getDate()}/${f.getMonth()+1}`:"") : n<=90 ? (f.getDate()===1?f.toLocaleDateString("es",{month:"short"}):"") : (f.getDate()===1&&f.getMonth()%2===0?f.toLocaleDateString("es",{month:"short"}):""); return t ? `<text x="${x(i).toFixed(1)}" y="${H-5}" text-anchor="${i>n-3&&n>7?"end":"middle"}" class="es-ax">${t}</text>` : ""; }).join("");
  const hay = serie.some(s=>s.dia.some(v=>v!=null));
  if(!hay) return `<div class="empty">Todavía no hay datos de ${I[0].toLowerCase()} en estos días.</div>`;
  return `<div class="es-lee" id="esLee">${leeDia(null)}</div><svg viewBox="0 0 ${W} ${H}" class="es-graf" role="img" aria-label="${I[0]} de Vale y Achi en ${n} días. Debajo hay una tabla con los datos" onpointerdown="ESlee(event)" onpointermove="ESlee(event)">
    ${[0,1,2,3,4].map(v=>`<line x1="${L}" x2="${W-R}" y1="${yv(v)}" y2="${yv(v)}" class="es-rej"/><text x="2" y="${yv(v)+4}" class="${c.includes(".")?"es-ax":"es-em"}">${I[1](v)}</text>`).join("")}${eje}
    ${n>7 && n<=90 ? serie.map(s=>s.dia.map((v,i)=>v==null?"":`<circle cx="${x(i).toFixed(1)}" cy="${yv(v).toFixed(1)}" r="1.8" fill="${COLOR[s.p]}" opacity=".32"/>`).join("")).join("") : ""}
    ${serie.map(s=>`<path d="${camino(s.lin)}" pathLength="1" fill="none" stroke="${COLOR[s.p]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="es-ln"/>${n<=7?s.lin.map((v,i)=>v==null?"":`<circle cx="${x(i)}" cy="${yv(v)}" r="4.5" fill="${COLOR[s.p]}" class="es-pt"/>`).join(""):""}`).join("")}
    <line id="esCruz" y1="${T}" y2="${H-B}" x1="-9" x2="-9" class="es-cruz"/></svg>`;
}
function leeDia(i){ if(!G) return ""; const I = CAMPOS[G.c]; if(i==null) return `<span class="muted">Toca la gráfica para ver un día</span>`; const d = G.ds[i];
  return `<b>${fLarga(d)}</b>${G.serie.map(s=>`<span><i style="background:${COLOR[s.p]}"></i>${s.p}: ${s.dia[i]!=null?`${I[2](s.dia[i])}`:"sin dato"}</span>`).join("")}`; }
window.ESlee = ev => { if(!G || (ev.type==="pointermove" && ev.pointerType==="touch" && !ev.isPrimary)) return; const sv = ev.currentTarget, b = sv.getBoundingClientRect(), X = (ev.clientX-b.left)/b.width*340, n = G.n, i = Math.max(0, Math.min(n-1, Math.round((X-28)/(304/(n-1)))));
  const c = document.getElementById("esCruz"), x = 28+i*304/(n-1); c.setAttribute("x1",x); c.setAttribute("x2",x); document.getElementById("esLee").innerHTML = leeDia(i); };
function tablaHTML(){ const l = G ? G.ds.map((d,i)=>[d,i]).filter(([,i])=>G.serie.some(s=>s.dia[i]!=null)).reverse() : []; if(!l.length) return "";
  return `<details class="es-tabla"><summary>Ver en tabla</summary><table><thead><tr><th>Día</th>${PERSONAS.map(p=>`<th>${p}</th>`).join("")}</tr></thead><tbody>${l.map(([d,i])=>`<tr onclick="verDiaEs('${d}')"><td>${fLarga(d)}</td>${G.serie.map(s=>`<td>${s.dia[i]!=null?CAMPOS[G.c][2](s.dia[i]):"·"}</td>`).join("")}</tr>`).join("")}</tbody></table></details>`; }

/* Comparación con el periodo anterior */
function filaKpi(c, n){ const I = c==="sh" ? ["Horas de sueño"] : CAMPOS[c], celda = p => { const a = vals(p, dias(n), c), b = vals(p, dias(n, n), c), m = media(a), d = a.length>=3 && b.length>=3 ? m-media(b) : null, um = c==="sh" ? .3 : .2;
    if(m==null) return `<td class="muted">·</td>`; const t = d==null || Math.abs(d)<um ? (d==null?"":`<small>igual</small>`) : `<small class="${(d>0)!==!!I[3]?"bien":"mal"}">${d>0?"▲":"▼"} ${f1(Math.abs(d))}</small>`;
    return `<td><b>${f1(c==="sh"?m:m+1)}</b>${t}</td>`; };
  return `<tr><th scope="row">${I[0]}</th>${PERSONAS.map(celda).join("")}</tr>`; }
function kpiHTML(n){ return `<div class="card"><h2>En números</h2><small class="muted">Media de ${nomRango(n)}, de 1 a 5, y cambio frente al periodo anterior.</small><table class="es-kpi"><thead><tr><th></th>${PERSONAS.map(p=>`<th><i style="background:${COLOR[p]}"></i>${p}</th>`).join("")}</tr></thead><tbody>${["v","e","st","sq","sh","par"].map(c=>filaKpi(c,n)).join("")}
  <tr><th scope="row">Altibajos</th>${PERSONAS.map(p=>{ const a = vals(p,dias(n),"v"); if(a.length<5) return `<td class="muted">·</td>`; const s = desv(a); return `<td class="es-txt">${s<.7?"Pocos":s<1.15?"Algunos":"Muchos"}</td>`; }).join("")}</tr>
  <tr><th scope="row">Días apuntados</th>${PERSONAS.map(p=>`<td><b>${dias(n).filter(d=>tiene(reg(p,d))||valor(p,d,"v")!=null).length}</b><small>de ${n}</small></td>`).join("")}</tr></tbody></table></div>`; }
const nomRango = n => n===7?"7 días":n===30?"30 días":n===90?"3 meses":"un año";

/* ---------- Mosaico del mes y año entero ---------- */
let mesOff = 0; window.ESmes = k => { mesOff = Math.min(0, mesOff + k); pintar(); };
const colDe = (p, d) => { const v = valor(p,d,"v"), r = reg(p,d); return v!=null ? ESCALA.v[v] : r&&r.hecho ? "var(--privado,#d9d2e3)" : "var(--vacio,#f3eef7)"; };
const escalaHTML = `<div class="es-escala">${ANIMOS.map(([e],i)=>`<span><i style="background:${ESCALA.v[i]}"></i>${e}</span>`).join("")}<span><i style="background:var(--privado,#d9d2e3)"></i>🔒</span></div>`;
function mosaico(){
  const cab = `<div class="row" style="margin-bottom:8px"><h2 class="grow" style="margin:0">Calendario</h2><div class="es-seg">${[[false,"Mes"],[true,"Año"]].map(([v,t])=>`<button class="${anual===v?"on":""}" onclick="ESanual(${v})">${t}</button>`).join("")}</div></div>`;
  if(anual){ const ds = dias(364), ini = (new Date(ds[0]+"T12:00").getDay()+6)%7, w = 6.1;
    return `<div class="card es-mes">${cab}${PERSONAS.map(p=>{ const n = ds.filter(d=>valor(p,d,"v")!=null).length; return `<div class="es-ano"><small><i style="background:${COLOR[p]}"></i><b>${p}</b> · ${n} días</small><svg viewBox="0 0 ${53*w+2} ${7*w+11}" role="img" aria-label="Ánimo de ${p} en el último año">${ds.map((d,i)=>{ const k = i+ini; return `<rect x="${(Math.floor(k/7)*w).toFixed(1)}" y="${(k%7*w).toFixed(1)}" width="5.2" height="5.2" rx="1.3" style="fill:${colDe(p,d)}"/>${d.slice(8)==="01"?`<text x="${(Math.floor(k/7)*w).toFixed(1)}" y="${7*w+8}" class="es-ax" style="font-size:7px">${new Date(d+"T12:00").toLocaleDateString("es",{month:"narrow"})}</text>`:""}`; }).join("")}</svg></div>`; }).join("")}${escalaHTML}</div>`; }
  const b = new Date(); b.setDate(1); b.setMonth(b.getMonth()+mesOff); const y = b.getFullYear(), m = b.getMonth(), nd = new Date(y,m+1,0).getDate(), hueco = (b.getDay()+6)%7, cel = [...Array(hueco)].map(()=>`<span class="es-c vacia"></span>`);
  for(let d=1; d<=nd; d++){ const f = fechaLocal(new Date(y,m,d,12)), fut = diasHasta(f)>0; cel.push(`<button class="es-c${f===hoy()?" hoy":""}${fut?" fut":""}" ${fut?"disabled":`onclick="verDiaEs('${f}')"`} aria-label="${fLarga(f)}" style="--a:${colDe("Vale",f)};--b:${colDe("Achi",f)}"><small>${d}</small></button>`); }
  return `<div class="card es-mes">${cab}<div class="row"><button class="small ghost" aria-label="Mes anterior" onclick="ESmes(-1)">‹</button><b class="grow" style="text-align:center">${may(b.toLocaleDateString("es",{month:"long"}))} ${y}</b><button class="small ghost" aria-label="Mes siguiente" onclick="ESmes(1)" ${mesOff>=0?"disabled":""}>›</button></div>
    <div class="es-semh">${"LMXJVSD".split("").map(l=>`<span>${l}</span>`).join("")}</div><div class="es-grid">${cel.join("")}</div>
    <div class="es-ley"><span class="es-mitad"><i style="--a:#7c5cff;--b:var(--vacio,#f3eef7)"></i>Vale arriba</span><span class="es-mitad"><i style="--a:var(--vacio,#f3eef7);--b:#f0508c"></i>Achi abajo</span></div>${escalaHTML}</div>`;
}
function evolucion(){
  const usadas = Object.keys(D.ESCALAS).map(k=>"esc."+k).filter(c=>PERSONAS.some(p=>vals(p, dias(rango), c).length>=3)); if(rango===365 && campo!=="v") campo = "v"; if(campo.includes(".") && !usadas.includes(campo)) campo = "v";
  const cs = rango===365 ? ["v"] : ["v","e","st","sq","par",...usadas];
  return `<div class="card"><div class="es-seg es-seg3">${[[7,"7 días"],[30,"30 días"],[90,"3 meses"],[365,"Un año"]].map(([k,t])=>`<button class="${rango===k?"on":""}" aria-pressed="${rango===k}" onclick="ESgraf(${k})">${t}</button>`).join("")}</div>
    <div class="es-chips">${cs.map(k=>`<button class="${campo===k?"on":""}" aria-pressed="${campo===k}" onclick="ESgraf(0,'${k}')">${CAMPOS[k][0]}</button>`).join("")}</div>
    ${grafica(campo, rango)}
    <div class="es-ley"><span><i class="pt" style="background:${COLOR.Vale}"></i>Vale</span><span><i class="pt" style="background:${COLOR.Achi}"></i>Achi</span>${rango>7?`<span>Línea: media de 7 días</span>`:""}</div>${tablaHTML()}</div>
  ${kpiHTML(rango===365?90:rango)}
  ${mosaico()}
  ${whoHistoria()}
  ${diarioHTML()}`;
}
function diarioHTML(){ const y = yoA(), l = [...Array(30)].map((_,i)=>dia(-i)).flatMap(d=>PERSONAS.map(p=>[d,p,reg(p,d)])).filter(([,,r])=>r&&(r.diario||r.secreto)).slice(0,10);
  return `<div class="card"><h2>Nuestro diario</h2>${l.length ? l.map(([d,p,r])=>`<div class="es-entrada" onclick="verDiaEs('${d}')" style="--c:${COLOR[p]}"><small>${fLarga(d)} · ${p}</small>${r.diario?`<p>${esc(r.diario)}${(r._priv||[]).includes("diario")?" 🔒":""}</p>`:""}${p===y&&r.secreto?`<p class="es-sec2">🔒 ${esc(r.secreto)}</p>`:""}</div>`).join("") : `<div class="empty">Con una línea al día basta.</div>`}</div>`; }

/* ---------- Patrones: comparar días con y sin algo ----------
   Diferencia de ánimo entre los días en que pasa y los que no, con la prueba t de Welch.
   Pocos días o poca diferencia = no se enseña. Es relación, no causa, y así se dice. */
function efecto(con, sin){ if(con.length<3 || sin.length<3) return null; const d = media(con)-media(sin), va = Math.max(desv(con)**2,.15)/con.length + Math.max(desv(sin)**2,.15)/sin.length, t = Math.abs(d)/Math.sqrt(va), n = Math.min(con.length, sin.length);
  const nivel = n>=8 && t>=3 ? 3 : n>=5 && t>=2.2 ? 2 : Math.abs(d)>=.5 && t>=1.5 ? 1 : 0; return nivel ? { d, n:con.length, nivel } : null; }
const NIVEL = ["","Puede ser casualidad","Bastante claro","Muy claro"];
function factores(p, n=90){
  const ds = dias(n).map(d=>[d,reg(p,d)]).filter(([,r])=>r&&r.v!=null), out = [], v = l => l.map(([,r])=>r.v); if(ds.length<8) return [];
  const prueba = (id, e, t, si, no, filtra) => { const u = filtra ? ds.filter(filtra) : ds, x = efecto(v(u.filter(si)), v(u.filter(no||(z=>!si(z))))); if(x) out.push({ id, e, t, ...x }); };
  D.TAGS.forEach(([k,e,t])=>prueba("t."+k, e, t, ([,r])=>(r.tags||[]).includes(k), null, ([,r])=>(r.tags||[]).length || r.fin>1));
  D.CUERPO.filter(c=>!D.CUE_BIEN.has(c[0])).forEach(([k,e,t])=>prueba("c."+k, e, t, ([,r])=>(r.cuerpo||[]).includes(k), null, ([,r])=>(r.cuerpo||[]).length || r.fin>1));
  if(p===yoA()){ const dic = N.sigoDic(); Object.keys(dic).forEach(k=>prueba("h."+k, dic[k][1], dic[k][2], ([,r])=>r.hab[k]===1, ([,r])=>r.hab[k]===0, ([,r])=>r.hab&&r.hab[k]!=null)); }
  prueba("sh","🛏️","Dormir 7 horas o más", ([,r])=>r.sh>=7, ([,r])=>r.sh<7, ([,r])=>r.sh!=null);
  prueba("sq","😴","Dormir bien", ([,r])=>r.sq>=3, ([,r])=>r.sq<=2, ([,r])=>r.sq!=null);
  prueba("st","🌀","Mucho estrés", ([,r])=>r.st>=3, ([,r])=>r.st<3, ([,r])=>r.st!=null);
  prueba("fi","🎉","Fin de semana", ([d])=>[0,6].includes(new Date(d+"T12:00").getDay()));
  /* Si ella misma marca casi siempre que algo resta (o suma) y la cuenta sale al revés, es un cruce con otra cosa: no se enseña */
  const dice = k => ds.reduce((s,[,r])=>s+((r.tagn||{})[k]||0), 0);
  return out.filter(x=>!x.id.startsWith("t.") || dice(x.id.slice(2))*x.d >= 0).sort((a,b)=>b.nivel-a.nivel || Math.abs(b.d)-Math.abs(a.d));
}
/* Lo de hoy en el ánimo de mañana */
function manana(p, n=90){ const ds = dias(n), out = [], par = ds.slice(0,-1).map((d,i)=>[reg(p,d), valor(p,ds[i+1],"v")]).filter(([r,m])=>r&&m!=null); if(par.length<10) return [];
  const mira = (e,t,si,hay) => { const u = par.filter(([r])=>hay(r)), x = efecto(u.filter(([r])=>si(r)).map(z=>z[1]), u.filter(([r])=>!si(r)).map(z=>z[1])); if(x && x.nivel>1) out.push({e,t,...x}); };
  ["deporte","juntas","cita","discusion","descanso","naturaleza","amigas","ratosola","pantallas"].forEach(k=>mira(D.TAG[k][1], D.TAG[k][2], r=>(r.tags||[]).includes(k), r=>(r.tags||[]).length||r.fin>1));
  if(p===yoA()){ const dic = N.sigoDic(); Object.keys(dic).forEach(k=>mira(dic[k][1], dic[k][2], r=>r.hab[k]===1, r=>r.hab&&r.hab[k]!=null)); }
  return out.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,3); }
function porSemana(p, n=90){ const a = [[],[],[],[],[],[],[]]; dias(n).forEach(d=>{ const v = valor(p,d,"v"); if(v!=null) a[(new Date(d+"T12:00").getDay()+6)%7].push(v); }); return a.map(x=>x.length>=2 ? media(x) : null); }
function barrasFac(l){ const mx = Math.max(1, ...l.map(x=>Math.abs(x.d))); return `<div class="es-fac">${l.map(x=>`<div class="es-fac-f" title="${NIVEL[x.nivel]}"><span class="t">${x.e} ${esc(x.t)}<small>${x.n} días · ${NIVEL[x.nivel].toLowerCase()}</small></span><span class="b"><i class="${x.d>0?"mas":"menos"} n${x.nivel}" style="width:${Math.abs(x.d)/mx*50}%"></i></span><b>${x.d>0?"+":"−"}${f1(Math.abs(x.d))}</b></div>`).join("")}</div>`; }
function segunTu(p){ const c = {}; dias(30).forEach(d=>{ const n = (reg(p,d)||{}).tagn||{}; for(const k in n){ (c[k] = c[k]||[0,0])[n[k]>0?0:1]++; } }); const l = Object.entries(c).filter(([k])=>D.TAG[k]), top = i => l.filter(([,x])=>x[i]>=2 && x[i]>x[1-i]).sort((a,b)=>b[1][i]-a[1][i]).slice(0,4); const a = top(0), b = top(1); if(!a.length && !b.length) return "";
  const ch = (z,i) => z.map(([k,x])=>`<span>${D.TAG[k][1]} ${D.TAG[k][2]} <b>${x[i]}</b></span>`).join(""); return `<div class="card"><h2>Lo que más marcas</h2><small class="muted">Últimos 30 días, según tus propias respuestas.</small>${a.length?`<h5 class="es-gru">👍 Suma</h5><div class="es-tg">${ch(a,0)}</div>`:""}${b.length?`<h5 class="es-gru">👎 Resta</h5><div class="es-tg">${ch(b,1)}</div>`:""}</div>`; }
function frases(p){ // lecturas en palabras
  const tu = p===yoA(), out = [], rs = dias(30).map(d=>reg(p,d)).filter(tiene); if(rs.length<4) return out;
  const cuenta = f => { const c = {}; rs.forEach(r=>(r[f]||[]).forEach(k=>c[k]=(c[k]||0)+1)); return Object.entries(c).sort((a,b)=>b[1]-a[1]); };
  const e = cuenta("emo").filter(([k])=>D.EMO[k]); if(e.length){ const tot = e.reduce((s,x)=>s+x[1],0), bu = e.filter(([k])=>D.EMO[k][3][0]==="a").reduce((s,x)=>s+x[1],0); out.push(["🎨",`${tu?"Te has sentido":"Se ha sentido"} sobre todo ${e.slice(0,3).map(([k])=>D.EMO[k][2].toLowerCase()).join(", ")}. El ${Math.round(bu/tot*100)} % han sido emociones agradables y ${tu?"has usado":"ha usado"} ${e.length} palabras distintas.`]); }
  const ps = porSemana(p), con = ps.map((v,i)=>[i,v]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]); if(con.length>=5 && con[con.length-1][1]-con[0][1]>=.6){ const nd = ["lunes","martes","miércoles","jueves","viernes","sábados","domingos"]; out.push(["📅",`Los ${nd[con[0][0]]} suelen costar más y los ${nd[con[con.length-1][0]]} son los mejores.`]); }
  const c = cuenta("cuerpo").find(([k,n])=>n>=3 && D.CUE[k] && !D.CUE_BIEN.has(k)); if(c) out.push(["🩺",`${D.CUE[c[0]][2]} ha salido ${c[1]} veces este mes.${c[1]>=8&&tu?" Si no se va, coméntaselo a tu médica.":""}`]);
  const nn = cuenta("nec").find(([k])=>k!=="nada"&&D.NEC[k]); if(nn && nn[1]>=2) out.push(["💗",`Lo que más ${tu?"has pedido":"ha pedido"}: ${D.NEC[nn[0]][2].toLowerCase()} (${nn[1]} veces).`]);
  const m = rs.map(r=>r.sig&&r.sig.man).filter(x=>x&&x.o!=null&&x.o<2); if(m.length>=3) out.push(["🌅",`De lo que ${tu?"te propones":"se propone"}, sale adelante el ${Math.round(m.filter(x=>x.o===0).length/m.length*100)} %.`]);
  return out; }
function patrones(){
  const y = yoA(), p = quien || y || "Vale", tu = p===y, l = factores(p), su = l.filter(x=>x.d>0).slice(0,5), ba = l.filter(x=>x.d<0).slice(0,5), mn = manana(p), ws = porSemana(p), fr = frases(p), regs = dias(90).filter(d=>valor(p,d,"v")!=null).length;
  return `<div class="es-seg es-quien">${PERSONAS.map(q=>`<button class="${p===q?"on":""}" aria-pressed="${p===q}" onclick="ESquien('${q}')">${q===y?"Yo":q}</button>`).join("")}</div>
  <div class="card"><h2>Qué ${tu?"te":"le"} cambia el día</h2>${l.length ? `<small class="muted">Diferencia en el ánimo entre los días con y sin cada cosa. Últimos 3 meses, ${regs} días.</small>
      ${su.length?`<h5 class="es-gru">Con esto, mejor</h5>${barrasFac(su)}`:""}${ba.length?`<h5 class="es-gru">Con esto, peor</h5>${barrasFac(ba)}`:""}
      <small class="es-nota">Van juntas, pero una no tiene por qué causar la otra. Para salir de dudas, prueba un experimento.</small>`
    : `<div class="empty">${regs<8?`Hacen falta al menos 8 días apuntados. ${tu?"Llevas":"Lleva"} ${regs}.`:"Por ahora nada destaca. Con más días se verá mejor."}</div>`}</div>
  ${mn.length?`<div class="card"><h2>Y al día siguiente</h2>${mn.map(x=>`<div class="es-conc-i"><span>${x.e}</span><p><b>${esc(x.t)}</b>: el ánimo del día siguiente suele ${x.d>0?"subir":"bajar"} ${f1(Math.abs(x.d))}.</p></div>`).join("")}</div>`:""}
  ${ws.filter(x=>x!=null).length>=5?`<div class="card"><h2>Por día de la semana</h2><div class="es-sem">${ws.map((v,i)=>`<div><b>${v!=null?f1(v+1):""}</b><i style="height:${v!=null?10+v*17:3}px;background:${v!=null?COLOR[p]:"var(--vacio)"}"></i><small>${"LMXJVSD"[i]}</small></div>`).join("")}</div></div>`:""}
  ${fr.length?`<div class="card"><h2>En palabras</h2>${fr.map(([e,t])=>`<div class="es-conc-i"><span>${e}</span><p>${t}</p></div>`).join("")}</div>`:""}
  ${tu?segunTu(p):""}
  ${tu?expHTML(p,l):""}
  ${tu?"":`<p class="es-nota" style="text-align:center">De ${p} solo se usa lo que comparte.</p>`}`;
}
function datoDelDia(y){ const l = factores(y).filter(x=>x.nivel>1).slice(0,4), f = frases(y).slice(0,3).map(x=>x[1]), r = [...l.map(x=>`${x.e} <b>${esc(x.t)}</b>: esos días tu ánimo ${x.d>0?"sube":"baja"} ${f1(Math.abs(x.d))} de media.`), ...f]; return r.length ? r[nDia(hoy()) % r.length] : ""; }

/* ---------- Experimentos de 7 días ---------- */
const nomExp = x => { const e = D.EXPS.find(e=>e[0]===x.k); return e ? [e[1], quita(e[2])] : ["🧪", x.t]; };
function expHTML(y, l){ const act = N.experimento(y), hechos = (S.esExp||[]).filter(x=>x.quien===y && !N.experimento(y) || x.quien===y && x!==act).slice(-3).reverse();
  let h = `<div class="card"><h2>🧪 Experimento de 7 días</h2>`;
  if(act){ const n = nomExp(act), k = nDia(hoy())-nDia(act.ini); h += `<div class="es-exp"><span>${n[0]}</span><div class="grow"><b>${esc(n[1])}</b><small>Día ${k+1} de ${act.dias}</small></div></div><div class="es-exd">${[...Array(act.dias)].map((_,i)=>{ const d = dia(i,act.ini), v = (act.hechos||{})[d]; return `<button type="button" ${i>k?"disabled":""} class="${v===1?"si":v===0?"no":""}" aria-label="${fLarga(d)}: ${v===1?"hecho":v===0?"no hecho":"sin marcar"}" onclick="ESexpD('${act.id}','${d}')">${v===1?"✓":v===0?"–":i+1}</button>`; }).join("")}</div><button class="ghost small" onclick="ESexpFin('${act.id}')">Dejarlo</button>`; }
  else h += `<p class="muted" style="margin:0 0 10px">Cambia una sola cosa durante una semana. Al final comparo tu ánimo con el de las dos semanas anteriores.</p><div class="es-tags">${D.EXPS.map(([k,e,t])=>`<button type="button" onclick="ESexpNuevo('${k}')">${e} ${esc(quita(t))}</button>`).join("")}</div>`;
  const re = hechos.map(x=>{ const n = nomExp(x), r = resExp(x); return `<div class="es-conc-i"><span>${n[0]}</span><p><b>${esc(n[1])}</b><br>${r}</p></div>`; }).join(""); return h + (re?`<h5 class="es-gru">Los anteriores</h5>${re}`:"") + `</div>`; }
function resExp(x){ const ds = [...Array(x.dias)].map((_,i)=>dia(i,x.ini)).filter(d=>diasHasta(d)<=0), n = Object.values(x.hechos||{}).filter(v=>v===1).length, a = vals(x.quien, ds, "v"), b = vals(x.quien, [...Array(14)].map((_,i)=>dia(-1-i,x.ini)), "v"); let t = `${n} de ${x.dias} días hechos. `; if(n<4 || a.length<4 || b.length<4) return t+"Faltan datos para comparar.";
  const d = media(a)-media(b); return t + (Math.abs(d)<.3 ? "Tu ánimo se quedó igual." : `Tu ánimo ${d>0?"subió":"bajó"} ${f1(Math.abs(d))}.${d>0?" Parece que te sienta bien.":""}`); }
Object.assign(window, {
  ESexpNuevo(k){ const y = yoA(); if(!y || N.experimento(y)) return; (S.esExp = S.esExp||[]).push({ id:uid(), quien:y, k, ini:hoy(), dias:7, hechos:{} }); const mios = S.esExp.filter(x=>x.quien===y); if(mios.length>12) S.esExp.splice(S.esExp.indexOf(mios[0]),1); guardar(); toast("🧪 Empieza hoy. Te preguntaré cada día en el check-in", 3000); },
  ESexpD(id, d){ const x = (S.esExp||[]).find(z=>z.id===id); if(!x) return; const h = x.hechos = x.hechos||{}; h[d] = h[d]===1 ? 0 : 1; guardar(); },
  ESexpFin(id){ const x = (S.esExp||[]).find(z=>z.id===id); if(x){ x.fin = 1; guardar(); } }
});

/* ---------- Señales: algo ha cambiado y conviene mirarlo ---------- */
function senalesHTML(y){
  const out = [], a = vals(y, dias(7), "v"), b = vals(y, dias(60,7), "v"), ult = dias(14).map(d=>valor(y,d,"v")).filter(x=>x!=null), bajos = ult.filter(x=>x<=1).length;
  const sq = vals(y, dias(5), "sq"), st = vals(y, dias(4), "st"), w = ultimoWho(y), grave = bajos>=7 || (w && diasHasta(w[0])>=-14 && w[1]<=28);
  if(grave) out.push(["🫂","Llevas unos días muy cuesta arriba",`No tienes que poder con todo sola. Cuéntaselo a ${otra(y)} o a alguien de confianza, y pide cita con tu médica: esto también se trata. Si alguna vez piensas en hacerte daño, el <a href="tel:024">024</a> atiende gratis a cualquier hora, y el <a href="tel:112">112</a> si es urgente.`,"g"]);
  else if(a.length>=4 && b.length>=10 && media(a) <= media(b)-.8) out.push(["🌧️","Semana más baja de lo habitual",`Tu ánimo está ${f1(media(b)-media(a))} por debajo de tu media. Baja el listón estos días y pide lo que necesites.`]);
  if(sq.length>=4 && media(sq)<=1.25) out.push(["🌙","Tu sueño necesita atención","Varias noches malas seguidas. Prueba a acostarte media hora antes y deja el móvil fuera de la cama."]);
  if(st.length>=3 && st.every(x=>x>=3)) out.push(["🌀","Varios días con mucho estrés","Elige una cosa que pueda esperar y quítala de la lista de mañana."]);
  if(!out.length && a.length>=5 && b.length>=10 && media(a) >= media(b)+.6) out.push(["🌤️","Vas mejor que de costumbre","Mira en Patrones qué ha cambiado para poder repetirlo."]);
  const o = otra(y), sa = vals(o, dias(5), "v"); if(sa.length>=3 && media(sa)<=1.2) out.push(["💗",`${o} lleva unos días bajos`,"Pregúntale cómo está sin intentar arreglarlo. Escuchar ya ayuda."]);
  return out.map(([e,t,x,g])=>`<div class="es-senal${g?" g":""}"><span>${e}</span><div><b>${esc(t)}</b><p>${x}</p></div></div>`).join("");
}

/* ---------- Bienestar de dos semanas (WHO-5) ---------- */
const whos = p => dias(200).map(d=>[d,(reg(p,d)||{}).who]).filter(x=>x[1]!=null).map(([d,w])=>[d,N.sumaWho(w),w]);
const ultimoWho = p => whos(p).pop();
function whoTarjeta(y){ const u = ultimoWho(y), q = u ? 14+diasHasta(u[0]) : 0; if(q>0) return ""; return `<button class="es-who" onclick="ESwho()"><span>🌡️</span><div class="grow"><b>${u?"Toca medir tu bienestar":"Mide tu bienestar"}</b><small>Cinco preguntas sobre las dos últimas semanas. Es el cuestionario de la OMS.</small></div>›</button>`; }
let WQ = null;
window.ESwho = () => { if(!yoA()) return elegirPersona(); WQ = { r:[], priv:N.pref().who!==false }; abrir(`<div class="es-ck es-ck3" id="esWho"></div>`); pintaWho(); };
function pintaWho(){ const c = document.getElementById("esWho"), i = WQ.r.length; if(!c) return;
  if(i<5) c.innerHTML = `<div class="es-ck-top"><b>Bienestar</b><span>${i+1} de 5</span></div><i class="es-barra es-b2"><b style="width:${(i+1)*20}%"></b></i><p class="muted" style="margin:12px 0 4px">En las dos últimas semanas…</p><h3 style="margin:0 0 12px">${D.WHO[i]}</h3><div class="es-wop">${D.WHO_OP.map((t,k)=>[t,k]).reverse().map(([t,k])=>`<button type="button" class="sec" onclick="ESwhoR(${k})">${t}</button>`).join("")}</div><div class="row es-nav"><button class="ghost" onclick="${i?"ESwhoA()":"cerrar()"}">${i?"← Atrás":"Ahora no"}</button></div>`;
  else { const t = WQ.r.reduce((s,x)=>s+x,0)*4, ant = ultimoWho(yoA()), dif = ant && ant[0]!==hoy() ? t-ant[1] : null;
    c.innerHTML = `<div class="es-ck-top"><b>Tu resultado</b></div><div class="es-wr"><b>${t}</b><small>de 100</small></div><i class="es-barra es-b2"><b style="width:${t}%"></b></i><p>${textoWho(t, WQ.r)}</p>${dif!=null?`<p class="muted">${Math.abs(dif)<10?"Parecido a la última vez.":`${dif>0?"Ha subido":"Ha bajado"} ${Math.abs(dif)} puntos desde la última vez, un cambio que cuenta.`}</p>`:""}<label class="es-chk"><input type="checkbox" id="esWhoP" ${WQ.priv?"checked":""}> 🔒 Guardarlo solo para mí</label><div class="row es-nav"><button class="ghost" onclick="ESwhoA()">← Atrás</button><span class="grow"></span><button onclick="ESwhoG()">Guardar</button></div>`; } }
const textoWho = (t, r) => t<=28 ? "Es una puntuación baja. No es un diagnóstico, pero sí un buen motivo para hablarlo con tu médica." : t<52 || r.some(x=>x<=1) ? "Hay algo que mirar con cariño. No es un diagnóstico. Si dentro de dos semanas sigue igual, coméntaselo a tu médica." : t<76 ? "Un bienestar razonable, con margen para cuidarte." : "Un bienestar alto. Fíjate en qué estás haciendo estos días.";
Object.assign(window, { ESwhoR(k){ WQ.r.push(k); pintaWho(); }, ESwhoA(){ WQ.r.pop(); pintaWho(); },
  ESwhoG(){ const p = document.getElementById("esWhoP").checked; localStorage.setItem(N.LPREF, JSON.stringify({ ...N.pref(), who:p })); N.guardarDia(hoy(), { who:WQ.r.join("") }, new Set(p?["who"]:[])); cerrar(); guardar(); toast("🌡️ Guardado. Te lo recuerdo en dos semanas"); } });
function whoHistoria(){ const y = yoA(); if(!y) return ""; const l = PERSONAS.map(p=>[p,whos(p)]).filter(([,w])=>w.length); if(!l.length) return "";
  return `<div class="card"><h2>🌡️ Bienestar de dos semanas</h2>${l.map(([p,w])=>{ const n = w.length, W = 300, x = i => n<2 ? W/2 : 14+i*(W-28)/(n-1), yy = v => 74-v*.58; return `<div class="es-ano"><small><i style="background:${COLOR[p]}"></i><b>${p}</b> · último: ${w[n-1][1]} de 100 (${fLarga(w[n-1][0])})</small><svg viewBox="0 0 ${W} 82" role="img" aria-label="Bienestar de ${p}: ${w.map(z=>z[1]).join(", ")}"><line x1="0" x2="${W}" y1="${yy(50)}" y2="${yy(50)}" class="es-rej"/><text x="0" y="${yy(50)-3}" class="es-ax">50</text><path d="${w.map((z,i)=>(i?"L":"M")+x(i)+" "+yy(z[1])).join(" ")}" fill="none" stroke="${COLOR[p]}" stroke-width="2.4"/>${w.map((z,i)=>`<circle cx="${x(i)}" cy="${yy(z[1])}" r="4.5" fill="${COLOR[p]}" class="es-pt"/>`).join("")}</svg></div>`; }).join("")}<small class="muted">Índice WHO-5 de la Organización Mundial de la Salud. Orienta, no diagnostica.</small></div>`; }

/* ---------- Nosotras ---------- */
const semana = () => lunesDe();
const reu = l => (S.esReu||{})[l];
function nosotras(){
  const y = yoA(); if(!y) return `<div class="card empty">Elige quién eres para ver esto.</div>`; const o = otra(y), l = semana(), r = reu(l)||{}, mia = r[y], suya = r[o], las = mia && suya, w = new Date().getDay();
  const pend = ([1,2].map(k=>reu(dia(-7*k, l))).find(x=>x && (x.acuerdos||[]).length)||{}).acuerdos||[];
  const ds = dias(30), dos = ds.filter(d=>PERSONAS.every(p=>valor(p,d,"v")!=null)), cerca = dos.filter(d=>Math.abs(valor("Vale",d,"v")-valor("Achi",d,"v"))<=1).length;
  const cub = p => { const a = ds.map(d=>((reg(p,d)||{}).sig||{}).nec).filter(x=>x&&x.o!=null); return a.length>=3 ? Math.round(a.reduce((s,x)=>s+[1,.5,0][x.o],0)/a.length*100) : null; };
  const esc5 = Object.entries(D.PAREJAS).map(([k,e])=>[k,e,...PERSONAS.map(p=>media(vals(p, dias(60), "parx."+k)))]).filter(x=>x[2]!=null||x[3]!=null);
  const gr = ds.slice().reverse().flatMap(d=>PERSONAS.map(p=>[d,p,(reg(p,d)||{}).gotra])).filter(x=>x[2]).slice(0,8);
  return `<div class="card es-reu"><h2>🛋️ Vuestra reunión de la semana</h2>
      ${las ? `<p>Las dos habéis preparado vuestra parte. Buscad un rato tranquilo y abridla juntas.</p><button style="width:100%" onclick="ESreuVer('${l}')">${(r.acuerdos||[]).length?"Ver la reunión y los acuerdos":"Abrir la reunión"}</button><button class="es-otra" onclick="ESreuPrep()">Cambiar mi parte</button>`
      : `<p>Veinte minutos para lo bueno, un tema pendiente y una petición. Cada una prepara su parte a solas y se abre cuando estén las dos.</p><div class="es-reu-e"><span>${mia?"✅":"⬜"} ${y}</span><span>${suya?"✅":"⬜"} ${o}</span></div><button style="width:100%" onclick="ESreuPrep()">${mia?"Cambiar mi parte":`Preparar mi parte${w===0?" hoy":""}`}</button>${mia&&!suya?`<small class="es-nota">Falta ${o}. Le hemos avisado.</small>`:""}`}</div>
  ${pend.length?`<div class="card"><h2>🤝 Lo que acordasteis</h2>${pend.map(a=>`<label class="es-chk"><input type="checkbox" ${a.hecho?"checked":""} onchange="ESacuerdo('${a.id}',this.checked)"> ${esc(a.t)}</label>`).join("")}</div>`:""}
  <div class="card"><h2>Cómo vamos juntas</h2><div class="es-tiles"><div><b>${dos.length>=5?Math.round(cerca/dos.length*100)+" %":"·"}</b><small>de los días, con ánimo parecido</small></div>${PERSONAS.map(p=>`<div><b>${cub(p)!=null?cub(p)+" %":"·"}</b><small>de lo que pidió ${p}, lo tuvo</small></div>`).join("")}</div>
    ${esc5.length?`<table class="es-kpi"><thead><tr><th>Últimos 60 días</th>${PERSONAS.map(p=>`<th><i style="background:${COLOR[p]}"></i>${p}</th>`).join("")}</tr></thead><tbody>${esc5.map(([k,e,a,b])=>`<tr><th scope="row">${e[0]} ${e[1]}</th>${[a,b].map(v=>`<td>${v!=null?`<b>${f1(v+1)}</b>`:"·"}</td>`).join("")}</tr>`).join("")}</tbody></table><small class="muted">De 1 a 5. Si una nota se separa mucho de la otra, ahí hay una buena conversación.</small>`:`<p class="muted">Aquí saldrán las notas de escucha, reparto, cariño y risas según vayáis contestando.</p>`}</div>
  ${gr.length?`<div class="card"><h2>💌 Os habéis dado las gracias</h2>${gr.map(([d,p,t])=>`<div class="es-entrada" style="--c:${COLOR[p]}"><small>${fLarga(d)} · ${p}</small><p>${esc(t)}</p></div>`).join("")}</div>`:""}
  ${N.resumenSemana()}`;
}
const LREU = "vachi-reu-borrador";
window.ESreuPrep = () => { const y = yoA(), o = esc(otra(y)), l = semana(), b = leer(LREU,null), r = (b && b.l===l && b.y===y ? b.d : (reu(l)||{})[y]) || {}, g = r.g || [...Array(7)].map((_,i)=>(reg(y,dia(i,l))||{}).gotra).filter(Boolean).slice(0,5), t = r.t||{};
  const ta = (id, v, ph) => `<textarea id="${id}" rows="2" maxlength="300" placeholder="${ph}">${esc(v||"")}</textarea>`;
  abrir(`<div class="es-ck es-ck3" id="esReuF" oninput="ESreuB()"><div class="es-ck-top"><b>Mi parte de la reunión</b></div><p class="muted" style="margin:0">${o} no lo verá en la app hasta que haya preparado la suya.</p>
    <div class="es-sec"><h4>1 · Lo que te agradezco esta semana</h4><small class="es-nota es-sub">Cosas concretas. Con tres va bien, cinco es mejor.</small>${[0,1,2,3,4].map(i=>`<input class="es-rg" maxlength="140" value="${esc(g[i]||"")}" placeholder="${i?"Y también…":"Cuando el martes me…"}">`).join("")}</div>
    <div class="es-sec"><h4>2 · Qué nos ha ido bien</h4>${ta("esRb",r.b,"Nos organizamos mejor con…")}</div>
    <div class="es-sec"><h4>3 · Un tema, solo uno</h4><small class="es-nota es-sub">Habla de ti, no de ella. Si no hay ninguno, déjalo vacío.</small><label>Me siento…<input id="esRt1" maxlength="140" value="${esc(t.s||"")}"></label><label>cuando…<input id="esRt2" maxlength="200" value="${esc(t.c||"")}"></label><label>y necesito…<input id="esRt3" maxlength="200" value="${esc(t.n||"")}"></label></div>
    <div class="es-sec"><h4>4 · La semana que viene me sentiría más querida si…</h4>${ta("esRp",r.p,"Una cosa concreta y pequeña")}</div>
    <div class="row es-nav"><button class="ghost" onclick="cerrar()">Luego sigo</button><span class="grow"></span><button onclick="ESreuG()">Lista mi parte</button></div></div>`); };
const datosReu = () => { const q = i => document.getElementById(i).value.trim(); return { g:[...document.querySelectorAll(".es-rg")].map(x=>x.value.trim()).filter(Boolean), b:q("esRb"), t:{ s:q("esRt1"), c:q("esRt2"), n:q("esRt3") }, p:q("esRp") }; };
Object.assign(window, {
  ESreuB(){ localStorage.setItem(LREU, JSON.stringify({ y:yoA(), l:semana(), d:datosReu() })); },
  ESreuG(){ const y = yoA(), l = semana(), d = datosReu(); if(!d.g.length && !d.b && !d.p && !d.t.s && !d.t.n){ toast("Escribe al menos una cosa"); return; } const R = S.esReu = S.esReu||{}, nueva = !(R[l]||{})[y]; (R[l] = R[l]||{})[y] = d; Object.keys(R).sort().slice(0,-26).forEach(k=>delete R[k]); localStorage.removeItem(LREU); cerrar(); guardar();
    const o = otra(y), dos = !!R[l][o]; if(nueva) try{ avisarA(o, "🛋️ Vuestra reunión de la semana", dos ? "Las dos partes están listas. Buscad un rato para abrirla juntas" : `${y} ya ha preparado su parte. Falta la tuya`, "./?v=estamos", "reunion"); }catch(e){} toast(dos ? "Ya estáis las dos. Podéis abrirla" : `Guardada. Falta la parte de ${o}`, 3000); },
  ESreuVer(l){ const r = reu(l)||{}, y = yoA(), bl = (t, f) => { const h = PERSONAS.map(p=>[p, r[p] ? f(r[p]) : ""]).filter(x=>x[1]); return h.length ? `<div class="es-sec"><h4>${t}</h4>${h.map(([p,x])=>`<div class="es-entrada" style="--c:${COLOR[p]}"><small>${p}</small>${x}</div>`).join("")}</div>` : ""; }, P = t => t?`<p>${esc(t)}</p>`:"", ac = r.acuerdos||[];
    const h = `<div class="es-ck es-ck3"><div class="es-ck-top"><b>La reunión</b><span>Semana del ${new Date(l+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long"})}</span></div>
      ${bl("1 · Gracias por…", x=>(x.g||[]).map(P).join(""))}${bl("2 · Nos ha ido bien", x=>P(x.b))}
      ${bl("3 · Un tema", x=>x.t&&(x.t.s||x.t.n)?P([x.t.s&&`Me siento ${x.t.s}`, x.t.c&&`cuando ${x.t.c}`, x.t.n&&`y necesito ${x.t.n}`].filter(Boolean).join(" ")):"")}
      <p class="es-nota">Una habla y la otra repite con sus palabras lo que ha entendido. Luego cambiáis. Si os calentáis, parad veinte minutos y volved.</p>
      ${bl("4 · Me sentiría más querida si…", x=>P(x.p))}
      <div class="es-sec"><h4>🤝 Lo que acordáis</h4><small class="es-nota es-sub">Tres como mucho, y pequeñas. Os preguntaré cómo van.</small>${ac.map(a=>`<div class="es-acu"><span class="grow">${esc(a.t)}</span><button class="ghost small" aria-label="Quitar" onclick="ESacuQ('${l}','${a.id}')">✕</button></div>`).join("")}${ac.length<3?`<div class="row" style="gap:8px;margin-top:8px"><input class="grow" id="esAcu" maxlength="100" placeholder="Los jueves, cena sin móvil"><button onclick="ESacuN('${l}')">Añadir</button></div>`:""}</div>
      <div class="row es-nav"><span class="grow"></span><button onclick="cerrar();pintar()">Cerrar</button></div></div>`; const d = document.getElementById("dlg"); if(d.open) d.innerHTML = h; else abrir(h); },
  ESacuN(l){ const i = document.getElementById("esAcu"), t = i.value.trim(); if(!t) return; const r = S.esReu[l]; (r.acuerdos = r.acuerdos||[]).push({ id:uid(), t }); guardar(); ESreuVer(l); },
  ESacuQ(l, id){ const r = S.esReu[l]; r.acuerdos = r.acuerdos.filter(a=>a.id!==id); guardar(); ESreuVer(l); },
  ESacuerdo(id, v){ Object.values(S.esReu||{}).forEach(r=>(r.acuerdos||[]).forEach(a=>{ if(a.id===id){ if(v) a.hecho = 1; else delete a.hecho; } })); guardar(); }
});

/* ---------- Informe ---------- */
let INF = { n:30, txt:false, par:false };
window.ESinf = (k, v) => { INF[k] = v; pintar(); };
function informe(){
  const y = yoA(); if(!y) return `<div class="card empty">Elige quién eres para ver esto.</div>`; const n = dias(INF.n).filter(d=>valor(y,d,"v")!=null).length;
  return `<div class="card"><h2>📄 Mi informe</h2><p class="muted" style="margin:0 0 10px">Un resumen claro para ti o para llevar a la médica o a la psicóloga. Sale solo lo tuyo, con lo privado incluido.</p>
    <div class="es-seg es-seg3">${[[30,"30 días"],[90,"3 meses"],[180,"6 meses"]].map(([k,t])=>`<button class="${INF.n===k?"on":""}" aria-pressed="${INF.n===k}" onclick="ESinf('n',${k})">${t}</button>`).join("")}</div>
    <label class="es-chk"><input type="checkbox" ${INF.txt?"checked":""} onchange="ESinf('txt',this.checked)"> Incluir lo que he escrito en el diario</label><label class="es-chk"><input type="checkbox" ${INF.par?"checked":""} onchange="ESinf('par',this.checked)"> Incluir cómo me siento en la pareja</label>
    ${n<5?`<div class="empty">Hay ${n} días apuntados en este periodo. Con cinco ya se puede hacer.</div>`:`<button style="width:100%;margin-top:10px" onclick="ESinfVer()">Ver el informe</button><button class="es-otra" onclick="ESinfDatos()">Descargar mis datos en una hoja de cálculo</button>`}</div>
  <div class="card"><h2>Mi check-in</h2><p class="muted" style="margin:0 0 10px">Lo que quieras vigilar cada día: medicación, café, moverte, o algo tuyo.</p>${N.sigo().length?`<div class="es-tg" style="margin-bottom:10px">${N.sigo().map(x=>N.sigoDic()[Array.isArray(x)?x[0]:x]).filter(Boolean).map(h=>`<span>${h[1]} ${esc(h[2])}</span>`).join("")}</div>`:""}<button class="sec" style="width:100%" onclick="ESsigoElige()">Elegir lo que sigo</button></div>
  <div class="card"><h2>Cómo se calcula</h2><p class="es-nota" style="font-size:.84rem">Las líneas son la media de los últimos 7 días. En Patrones se comparan los días con y sin cada cosa, y solo aparece lo que se nota de verdad; «puede ser casualidad» significa que aún faltan días. Nada de esto diagnostica. Todas las cuentas se hacen en tu móvil.</p></div>`;
}
function infHTML(){
  const y = yoA(), n = INF.n, ds = dias(n), rs = ds.map(d=>[d,reg(y,d)]).filter(([,r])=>tiene(r)), cs = ["v","e","st","sq",...(INF.par?["par"]:[])], cuenta = f => { const c = {}; rs.forEach(([,r])=>(r[f]||[]).forEach(k=>c[k]=(c[k]||0)+1)); return Object.entries(c).sort((a,b)=>b[1]-a[1]); }, ff = d => new Date(d+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"});
  const mini = c => { const a = suave(y, ds, c), W = 320, H = 74, x = i => 4+i*(W-8)/(n-1), yy = v => H-8-v*(H-16)/4; let s = "", pr = 0; a.forEach((v,i)=>{ if(v==null){ pr = 0; return; } s += (pr?"L":"M")+x(i).toFixed(1)+" "+yy(v).toFixed(1); pr = 1; }); const v = vals(y,ds,c), b = vals(y,dias(n,n),c), m = media(v);
    return `<div class="g"><h3>${CAMPOS[c][0]} <span>${m!=null?f1(m+1)+" de 5":"sin datos"}${b.length>=3&&m!=null?` · antes ${f1(media(b)+1)}`:""}</span></h3><svg viewBox="0 0 ${W} ${H}">${[0,2,4].map(k=>`<line x1="0" x2="${W}" y1="${yy(k)}" y2="${yy(k)}" stroke="#ddd"/>`).join("")}${ds.map((d,i)=>{ const q = valor(y,d,c); return q==null?"":`<circle cx="${x(i).toFixed(1)}" cy="${yy(q).toFixed(1)}" r="1.5" fill="#999"/>`; }).join("")}<path d="${s}" fill="none" stroke="#5b3fd6" stroke-width="2"/></svg></div>`; };
  const sh = vals(y,ds,"sh"), bajos = rs.filter(([,r])=>r.v!=null&&r.v<=1).length, conV = rs.filter(([,r])=>r.v!=null).length, w = whos(y).filter(([d])=>ds.includes(d)), fa = factores(y, Math.max(90,n)).filter(x=>x.nivel>1).slice(0,8), dic = N.sigoDic(), hab = {}; rs.forEach(([,r])=>{ for(const k in r.hab||{}){ const h = hab[k] = hab[k]||[0,0]; h[1]++; h[0] += r.hab[k]; } });
  const li = (l, dd) => l.slice(0,8).filter(([k])=>dd[k]).map(([k,c])=>`${dd[k][2]} (${c})`).join(", ") || "sin datos";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe de ${y}</title><style>body{font:14px/1.5 system-ui,sans-serif;color:#1e1528;background:#fff;max-width:760px;margin:0 auto;padding:24px}h1{font-size:22px;margin:0}h2{font-size:15px;margin:22px 0 6px;border-bottom:1px solid #ddd;padding-bottom:4px}h3{font-size:13px;margin:0}h3 span{font-weight:400;color:#555}.gg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.g{break-inside:avoid}svg{width:100%;display:block}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:4px 8px 4px 0;border-bottom:1px solid #eee;vertical-align:top}.n{color:#555;font-size:12px}@page{margin:16mm}</style></head><body>
  <h1>Seguimiento de ${y}</h1><p class="n">Del ${ff(ds[0])} al ${ff(ds[n-1])}. ${rs.length} días apuntados de ${n}. Datos anotados por ella misma en su móvil.</p>
  <h2>Resumen</h2><table><tr><th>Días con ánimo bajo (1 o 2 de 5)</th><td>${bajos} de ${conV}</td></tr><tr><th>Horas de sueño, de media</th><td>${sh.length?f1(media(sh))+" h":"sin datos"}</td></tr>${w.length?`<tr><th>Bienestar WHO-5 (0 a 100)</th><td>${w.map(([d,t])=>`${t} (${new Date(d+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})})`).join(", ")}</td></tr>`:""}<tr><th>Emociones más repetidas</th><td>${li(cuenta("emo"),D.EMO)}</td></tr><tr><th>Cuerpo</th><td>${li(cuenta("cuerpo"),D.CUE)}</td></tr><tr><th>Lo que más ha influido</th><td>${li(cuenta("tags"),D.TAG)}</td></tr>${Object.keys(hab).length?`<tr><th>Lo que sigue a diario</th><td>${Object.entries(hab).filter(([k])=>dic[k]).map(([k,h])=>`${esc(dic[k][2])}: ${h[0]} de ${h[1]} días`).join(", ")}</td></tr>`:""}</table>
  <h2>Evolución</h2><div class="gg">${cs.map(mini).join("")}</div><p class="n">Puntos: cada día. Línea: media de 7 días. En estrés, más alto es más estrés.</p>
  ${fa.length?`<h2>Relación con el ánimo</h2><table>${fa.map(x=>`<tr><th>${esc(x.t)}</th><td>${x.d>0?"+":"−"}${f1(Math.abs(x.d))} puntos · ${x.n} días · ${NIVEL[x.nivel].toLowerCase()}</td></tr>`).join("")}</table><p class="n">Diferencia de ánimo medio entre los días con y sin cada cosa. No indica causa.</p>`:""}
  ${INF.txt?`<h2>Diario</h2><table>${rs.filter(([,r])=>r.diario||r.pr).map(([d,r])=>`<tr><th style="white-space:nowrap">${new Date(d+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short"})}</th><td>${r.diario?esc(r.diario):""}${r.pr?`${r.diario?"<br>":""}<span class="n">${esc(r.pr.q)}</span> ${esc(r.pr.r)}`:""}</td></tr>`).join("")}</table>`:""}
  <p class="n" style="margin-top:24px">Este informe orienta y no sustituye una valoración profesional.${w.length?" WHO-5: Organización Mundial de la Salud.":""}</p></body></html>`; }
const baja = async (nom, tipo, txt) => { const f = new File([txt], nom, { type:tipo }); try{ if(navigator.canShare && navigator.canShare({ files:[f] })){ await navigator.share({ files:[f] }); return; } }catch(e){ if(e && e.name==="AbortError") return; } const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 9000); };
Object.assign(window, {
  ESinfVer(){ abrir(`<div class="es-ck es-inf"><div class="es-ck-top"><b>Mi informe</b></div><iframe id="esInf" title="Informe" sandbox="allow-same-origin allow-modals"></iframe><div class="row es-nav" style="gap:8px"><button class="ghost" onclick="cerrar()">Cerrar</button><span class="grow"></span><button class="sec" onclick="ESinfManda()">Compartir</button><button onclick="ESinfPrint()">PDF</button></div></div>`); document.getElementById("esInf").srcdoc = infHTML(); },
  ESinfPrint(){ try{ const w = document.getElementById("esInf").contentWindow; w.focus(); w.print(); }catch(e){ ESinfManda(); } },
  ESinfManda(){ baja(`informe-${yoA().toLowerCase()}-${hoy()}.html`, "text/html", infHTML()); },
  ESinfDatos(){ const y = yoA(), dic = N.sigoDic(), c = v => { let t = String(v==null?"":v); if(/^[=+\-@]/.test(t)) t = "'"+t; return `"${t.replace(/"/g,'""')}"`; }, no = (l,d) => (l||[]).map(k=>d[k]?d[k][2]:k).join(", "), mas1 = v => v==null?"":v+1, es = Object.keys(D.ESCALAS), pa = INF.par ? Object.keys(D.PAREJAS) : [];
    const cab = ["Fecha","Ánimo (1-5)","Energía (1-5)","Estrés (1-5)","Sueño (1-5)","Horas de sueño",...(INF.par?["Nosotras (1-5)"]:[]),"Emociones","Influye","Cuerpo","Lo que sigo","Bienestar WHO-5",...es.map(k=>D.ESCALAS[k][1]+" (1-5)"),...pa.map(k=>D.PAREJAS[k][1]+" (1-5)"),...(INF.txt?["Diario"]:[])];
    const f = dias(INF.n).map(d=>[d,reg(y,d)]).filter(([,r])=>tiene(r)).map(([d,r])=>[d,mas1(r.v),mas1(r.e),mas1(r.st),mas1(r.sq),r.sh!=null?String(r.sh).replace(".",","):"",...(INF.par?[mas1(r.par)]:[]),no(r.emo,D.EMO),no(r.tags,D.TAG),no(r.cuerpo,D.CUE),Object.entries(r.hab||{}).filter(([k])=>dic[k]).map(([k,v])=>`${dic[k][2]}: ${v?"sí":"no"}`).join(", "),r.who!=null?N.sumaWho(r.who):"",...es.map(k=>mas1((r.esc||{})[k])),...pa.map(k=>mas1((r.parx||{})[k])),...(INF.txt?[r.diario||""]:[])]);
    baja(`check-in-${y.toLowerCase()}-${hoy()}.csv`, "text/csv", "\ufeff"+[cab,...f].map(l=>l.map(c).join(";")).join("\r\n")); }
});
window.ESM = { evolucion, patrones, nosotras, informe, senalesHTML, whoTarjeta, datoDelDia, factores, efecto };
})();
