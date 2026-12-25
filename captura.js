/* =====================================================================
   Vachi · 📸 De Instagram a plan (Achi, 25 dic: "hazlo en el nivel más
   avanzado, un producto final, piensa en todos los detalles").
   - Tres formas de pasarlo: captura (o foto de un cartel), enlace o texto
     copiado. En Android también "Compartir → Vachi" desde Instagram
     (share_target del manifest; el service worker lo guarda y abre aquí).
   - La IA del servidor (/captura) saca qué es, fechas, hora, sitio, precio,
     entradas y quién lo publica, y dice lo que no tiene claro.
   - Antes de guardar se revisa y se corrige todo. Al momento se ve si
     estáis libres (las dos, solo una o ninguna), si entra en el
     presupuesto, el tiempo que hará y si ya tenéis algo ese día.
   - Se guarda como plan (calendario de Vachi + S.capturas, que cuenta como
     evento real en "Vuestra semana" y en el buscador), se propone a la
     otra con aviso, va a Google Calendar o se monta la salida completa.
   - Si se repite (mismo título y fecha) no se duplica.
   ===================================================================== */
(function(){
const PERS = ["Vale","Achi"];
const yoQ = () => (typeof yo!=="undefined" && (yo==="Vale"||yo==="Achi")) ? yo : null;
const otraQ = q => q==="Vale" ? "Achi" : "Vale";
const A = () => window.H2api;
const SRV = () => (window.VYA_CONFIG||{}).push || "";
const HOG = () => (window.VYA_CONFIG||{}).codigoHogar || "vale-y-achi";
const CATS = [["musica","🎵","Música"],["teatro","🎭","Teatro"],["humor","😂","Humor"],["expos","🖼️","Expo"],["cine","🎬","Cine"],["talleres","✂️","Taller"],["gastro","🍷","Comida"],["deporte","🏃","Deporte"],["rutas","🗺️","Ruta"],["mercados","🛍️","Mercado"],["charlas","🎤","Charla"],["fiesta","🎉","Fiesta"],["otro","✨","Otro"]];
const FRV = [["manana",9,13,"mañana"],["comida",13,16,"mediodía"],["tarde",16,20,"tarde"],["noche",20,24,"noche"]];
const DLN = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
let CAP = null;   // lo que se está revisando

/* ---------- entrada ---------- */
window.CAPabrir = () => {
  if(!SRV()){ toast("Hace falta el servidor de Vachi (se pone con publicar.py)"); return; }
  abrir(`<div class="cap"><h3>📸 De Instagram a plan</h3>
    <p class="muted" style="font-size:13px;margin-top:0">¿Visteis algo chulo en Instagram, TikTok o un cartel? Pásamelo: leo la fecha, el sitio y el precio, miro si estáis libres y lo guardo.</p>
    <label class="cap-sube"><input type="file" accept="image/*" onchange="CAPfoto(this.files[0])"><span>🖼️</span><b>Subir captura o foto</b><small>Lo más fiable: captura del post con el texto</small></label>
    <div class="cap-o">o</div>
    <textarea id="capTxt" rows="3" placeholder="Pega aquí el enlace del post o el texto copiado"></textarea>
    <div class="row" style="gap:8px;margin-top:8px"><button class="ghost" onclick="cerrar()">Cancelar</button><span class="grow"></span><button onclick="CAPtexto()">🧠 Leer</button></div>
    <details class="cap-ayuda"><summary>Truco en Android</summary><p>En Instagram toca ➤ <b>Compartir</b> → <b>Vachi</b> (con la app instalada) y se abre aquí solo. En iPhone: haz captura y súbela aquí.</p></details></div>`);
};
window.CAPtexto = () => { const v = (document.getElementById("capTxt")?.value||"").trim(); if(!v){ toast("Pega un enlace o un texto 🙂"); return; }
  const url = (v.match(/https?:\/\/\S+/)||[""])[0]; leer({ texto: v.replace(url,"").trim(), url }); };
window.CAPfoto = async (file) => { if(!file) return; try{ leer({ imagen: await comprimir(file) }); }catch(e){ toast("No pude abrir esa imagen"); } };
function comprimir(file){ return new Promise((ok,ko)=>{ const u = URL.createObjectURL(file), im = new Image();
  im.onload = ()=>{ const k = Math.min(1, 1400/Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width*k); c.height = Math.round(im.height*k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .85)); };
  im.onerror = ko; im.src = u; }); }
async function leer(datos){
  abrir(`<div class="cap-lee"><div class="cap-scan">${datos.imagen?`<img src="${datos.imagen}" alt="">`:`<span>🔗</span>`}<i></i></div><b>Leyendo el post…</b><small>Busco fecha, hora, sitio y precio</small></div>`);
  const c = S.ciudad && typeof S.ciudad==="object" ? S.ciudad.nom : "Barcelona";
  try{ const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 60000);
    const r = await fetch(SRV()+"/captura", { method:"POST", signal:ctl.signal, headers:{"Content-Type":"application/json"}, body: JSON.stringify({ hogar:HOG(), ciudad:c, hoy:`${DLN[new Date().getDay()]} ${fechaLocal(new Date())}`, ...datos }) });
    clearTimeout(to); const j = await r.json();
    if(!r.ok){ const m = { limite:"Hoy ya he leído muchas: mañana más 😉", "enlace-cerrado":"Instagram no me deja leer ese enlace. Haz una captura del post y súbela 📸", "sin-ia":"Falta la IA en el servidor (publicar.py)" }[j.error] || "No he podido leerlo. Prueba con una captura donde se vea el texto";
      abrir(`<h3>😕 ${esc(m)}</h3><div class="row" style="gap:8px"><button class="ghost" onclick="cerrar()">Cerrar</button><span class="grow"></span><button onclick="CAPabrir()">Probar otra vez</button></div>`); return; }
    if(j.es_evento===false && !j.fechas?.length) toast("No parece un evento, pero te dejo revisarlo");
    const hoyF = fechaLocal(new Date()), fut = (j.fechas||[]).filter(f=>f>=hoyF);
    CAP = { t:j.titulo||"", fechas: j.fechas||[], i: fut[0] || (j.fechas||[])[0] || "", hh:j.hora||"", hf:j.hora_fin||"", lugar:j.lugar||"", dir:j.direccion||"", pr:j.precio, precio_txt:j.precio_txt||"",
      url:j.entradas || datos.url || "", cuenta:j.cuenta||"", cat: CATS.some(c=>c[0]===j.categoria) ? j.categoria : "otro", resumen:j.resumen||"", dudas:j.dudas||[], conf:j.confianza??.5, foto: datos.imagen || j.img || "", pasada: (j.fechas||[]).length>0 && !fut.length };
    revisar();
  }catch(e){ abrir(`<h3>📶 No llegué al servidor</h3><p class="muted">Comprueba la conexión y prueba otra vez.</p><button onclick="CAPabrir()">Volver</button>`); }
}

/* ---------- comprobaciones al momento ---------- */
function franjaDe(hh){ const m = String(hh||"").match(/^(\d{1,2})/); if(!m) return null; const h = +m[1]; return FRV.find(f=>h>=f[1] && h<f[2]) || (h<9 ? FRV[0] : FRV[3]); }
function libre(q, fecha, f){ const o = (S.horarioDias?.[fecha]||{})[q]; if(Array.isArray(o)) return o.includes(f); const wd = (new Date(fecha+"T12:00").getDay()+6)%7; return ((S.horario?.[q]||{})[wd]||[]).includes(f); }
function chequeo(c){
  const out = [];
  if(!c.i) return [["⚠️","Falta la fecha: ponla para ver si estáis libres","mal"]];
  const hoyF = fechaLocal(new Date()); if(c.i < hoyF) out.push(["⏰","Esa fecha ya pasó. ¿Es de otro año o se repite?","mal"]);
  const fr = franjaDe(c.hh);
  if(fr){ const v = libre("Vale", c.i, fr[0]), a = libre("Achi", c.i, fr[0]);
    out.push(v&&a ? ["💞",`Las dos estáis libres el ${DLN[new Date(c.i+"T12:00").getDay()]} por la ${fr[3]}`,"ok"] : v||a ? ["🌿",`Solo ${v?"Vale":"Achi"} está libre esa ${fr[3]}`,"medio"] : ["🙈",`Ninguna está libre esa ${fr[3]} según el horario`,"mal"]); }
  else { const fs = FRV.filter(f=>libre("Vale",c.i,f[0]) && libre("Achi",c.i,f[0])).map(f=>f[3]); out.push(fs.length ? ["💞",`Ese día estáis libres las dos por la ${fs.join(" y ")}`,"ok"] : ["🕐","Sin hora: ponla para comprobar el horario","medio"]); }
  const p = S.presupuesto; if(c.pr!=null && p!=null && p<999) out.push(c.pr<=p ? ["✅",`Entra en vuestro presupuesto (${p} € por persona)`,"ok"] : ["💸",`Se pasa ${String(Math.round((c.pr-p)*100)/100).replace(".",",")} € de vuestro presupuesto`,"mal"]);
  const ya = (S.eventos||[]).filter(e=>e.fecha===c.i && !/^📸/.test(e.emoji||"")); if(ya.length) out.push(["📅",`Ese día ya tenéis: ${ya.map(e=>e.titulo).slice(0,2).join(", ")}`,"medio"]);
  try{ const api = A(); if(api && fr && api.lluviaEn){ const t = api.lluviaEn(c.i, [fr[0],"","",fr[1],fr[2]]); if(t) out.push([t.lluvia>=50?"🌧️":"☀️", `${t.lluvia>=50?"Puede llover":"Buen tiempo"} · ${t.temp}°`, t.lluvia>=50?"medio":"ok"]); } }catch(e){}
  if((S.capturas||[]).some(x=>x.t.toLowerCase()===c.t.toLowerCase() && x.i===c.i)) out.push(["♻️","Ya lo teníais guardado","medio"]);
  return out;
}
function chequeoHTML(){ return chequeo(CAP).map(([e,t,k])=>`<div class="cap-ch ${k}"><span>${e}</span>${esc(t)}</div>`).join(""); }
window.CAPcampo = (k, v) => { if(!CAP) return; CAP[k] = k==="pr" ? (v==="" ? null : +String(v).replace(",",".")) : v; const el = document.getElementById("capCheck"); if(el) el.innerHTML = chequeoHTML(); };
window.CAPcat = k => { CAP.cat = k; document.querySelectorAll(".cap-cats .chip").forEach(b=>b.classList.toggle("on", b.dataset.k===k)); };

/* ---------- revisar ---------- */
function revisar(){
  const c = CAP, conf = c.conf>=.75 ? "alta" : c.conf>=.45 ? "media" : "baja";
  abrir(`<div class="cap-rev">
    <div class="cap-top">${c.foto?`<img src="${esc(c.foto)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:""}<div><small>Esto es lo que he leído · seguridad ${conf}</small>${c.cuenta?`<span class="cap-cta">${esc(c.cuenta)}</span>`:""}${c.resumen?`<p>${esc(c.resumen)}</p>`:""}</div></div>
    ${c.dudas.length?`<div class="cap-dudas">🤔 No lo tengo claro: ${c.dudas.map(esc).join(" · ")}</div>`:""}
    <label>Qué</label><input value="${esc(c.t)}" oninput="CAPcampo('t',this.value)" placeholder="Nombre del plan">
    <div class="cap-2"><div><label>Día</label>${c.fechas.length>1?`<select onchange="CAPcampo('i',this.value)">${c.fechas.map(f=>`<option value="${f}"${f===c.i?" selected":""}>${DLN[new Date(f+"T12:00").getDay()]} ${+f.slice(8)}/${+f.slice(5,7)}</option>`).join("")}</select>`:`<input type="date" value="${esc(c.i)}" onchange="CAPcampo('i',this.value)">`}</div>
      <div><label>Hora</label><input type="time" value="${esc(c.hh)}" onchange="CAPcampo('hh',this.value)"></div></div>
    <label>Dónde</label><input value="${esc(c.lugar)}" oninput="CAPcampo('lugar',this.value)" placeholder="Sitio">${c.dir?`<small class="muted">${esc(c.dir)}</small>`:""}
    <div class="cap-2"><div><label>Precio por persona (€)</label><input inputmode="decimal" value="${c.pr==null?"":c.pr}" oninput="CAPcampo('pr',this.value)" placeholder="${esc(c.precio_txt||"¿?")}"></div>
      <div><label>Entradas</label><input value="${esc(c.url)}" oninput="CAPcampo('url',this.value)" placeholder="https://…"></div></div>
    <div class="cap-cats">${CATS.map(([k,e,t])=>`<button class="chip${c.cat===k?" on":""}" data-k="${k}" onclick="CAPcat('${k}')">${e} ${t}</button>`).join("")}</div>
    <div id="capCheck" class="cap-check">${chequeoHTML()}</div>
    <div class="cap-acc">
      <button onclick="CAPguardar()">💾 Guardar como plan</button>
      ${yoQ()?`<button class="sec" onclick="CAPguardar('proponer')">💌 Proponer a ${otraQ(yoQ())}</button>`:""}
      <button class="sec" onclick="CAPguardar('cal')">📅 Google Calendar</button>
      <button class="sec" onclick="CAPguardar('salida')">✨ Salida completa</button>
      ${c.lugar?`<a class="cap-mapa" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([c.lugar, c.dir, S.ciudad?.nom||""].filter(Boolean).join(" "))}" target="_blank" rel="noopener">🧭 Cómo llegar</a>`:""}
    </div><button class="ghost" style="width:100%" onclick="cerrar()">Cancelar</button></div>`);
}

/* ---------- guardar ---------- */
window.CAPguardar = (modo) => {
  const c = CAP; if(!c) return; if(!c.t.trim()){ toast("Ponle un nombre 🙂"); return; } if(!c.i){ toast("Falta el día"); return; }
  S.capturas = S.capturas || []; S.eventos = S.eventos || [];
  const titulo = c.t.trim().slice(0,80), hora = c.hh || "";
  let cap = S.capturas.find(x=>x.t.toLowerCase()===titulo.toLowerCase() && x.i===c.i);
  if(!cap){ cap = { id:uid(), t:titulo, i:c.i, f:c.i, hh:hora, lugar:c.lugar.slice(0,80), pr:c.pr??null, precio_txt:c.precio_txt.slice(0,40), url:c.url.slice(0,300), cat:c.cat, cuenta:c.cuenta.slice(0,40), resumen:c.resumen.slice(0,160), por:yoQ()||"", en:Date.now() }; S.capturas.push(cap); S.capturas = S.capturas.slice(-60); }
  if(!S.eventos.some(e=>e.fecha===c.i && e.titulo===titulo)) S.eventos.push({ id:uid(), titulo, fecha:c.i, emoji:"📸", nota:[hora, c.lugar, c.pr===0?"gratis":c.pr!=null?c.pr+" €":"", c.url].filter(Boolean).join(" · ").slice(0,300) });
  try{ window.RDclic && RDclic("add", { t:titulo, i:c.i, lugar:c.lugar, hh:hora, pr:c.pr }, ""); }catch(e){}
  guardar();
  if(modo==="proponer"){ const q = yoQ(); try{ avisarA(otraQ(q), `📸 ${q} te propone un plan`, `${titulo} · ${DLN[new Date(c.i+"T12:00").getDay()]} ${+c.i.slice(8)}${hora?" a las "+hora:""}${c.lugar?" · "+c.lugar:""}`, "./?v=horario", "captura"); }catch(e){} toast(`💌 Propuesto a ${otraQ(q)}`); }
  if(modo==="cal"){ const d = c.i.replace(/-/g,""), m = hora.match(/^(\d{2}):(\d{2})/), fin = c.hf.match(/^(\d{2}):(\d{2})/);
    const fechas = m ? `${d}T${m[1]}${m[2]}00/${d}T${fin?fin[1]+fin[2]:String(Math.min(23,+m[1]+2)).padStart(2,"0")+m[2]}00` : `${d}/${d}`;
    window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo)}&dates=${fechas}&details=${encodeURIComponent([c.resumen, c.url, "Guardado con Vachi 💞"].filter(Boolean).join("\n"))}&location=${encodeURIComponent([c.lugar, c.dir].filter(Boolean).join(", "))}&ctz=Europe/Madrid`, "_blank", "noopener"); }
  if(modo==="salida" && typeof PPplan==="function"){ const fr = franjaDe(hora) || FRV[2];
    window.PPfijo = { tipo:"agenda", h:{ id:"captura", e:"📸", n:"Lo que guardasteis" }, tit:titulo, sub:c.resumen, donde:c.lugar, hora, url:c.url, img:"", precio:c.pr, lat:null, lon:null, fuente:"Captura" }; PPplan(c.i, fr[0], "", 0, window.PPfijo); return; }
  cerrar(); if(!modo) toast("📸 ¡Guardado! Ya sale en vuestra semana y en el calendario"); try{ confeti(); }catch(e){}
  if(typeof pintar==="function" && vista==="horario") pintar();
};
window.CAPborrar = id => { S.capturas = (S.capturas||[]).filter(x=>x.id!==id); guardar(); pintar(); };

/* ---------- tarjeta en Horario ---------- */
function tarjetaHTML(){
  const hoyF = fechaLocal(new Date()), prox = (S.capturas||[]).filter(c=>c.i>=hoyF).sort((a,b)=>a.i.localeCompare(b.i)).slice(0,4);
  return `<div class="card cap-card"><div class="cap-card-h"><div><b>📸 ¿Visteis algo en Instagram?</b><small>Captura, enlace o texto: lo leo y lo guardo como plan</small></div><button onclick="CAPabrir()">Pasármelo</button></div>
    ${prox.length?`<div class="cap-list">${prox.map(c=>`<div class="cap-it"><span>${(CATS.find(k=>k[0]===c.cat)||CATS[12])[1]}</span><div><b>${esc(c.t)}</b><small>${DLN[new Date(c.i+"T12:00").getDay()]} ${+c.i.slice(8)}/${+c.i.slice(5,7)}${c.hh?" · "+esc(c.hh):""}${c.lugar?" · "+esc(c.lugar):""}${c.por?" · de "+esc(c.por):""}</small></div>${c.url?`<a href="${esc(c.url)}" target="_blank" rel="noopener">🔗</a>`:""}<button class="ghost" onclick="CAPborrar('${c.id}')">✕</button></div>`).join("")}</div>`:""}</div>`;
}
document.addEventListener("DOMContentLoaded", ()=>{ const base = V.horario; if(!base) return;
  V.horario = () => { const h = base(), m = '<div class="card"><div class="h2-tit"><h2>Nuestra semana</h2>', i = h.indexOf(m);
    return i>0 ? h.slice(0,i) + tarjetaHTML() + h.slice(i) : h + tarjetaHTML(); }; });

/* ---------- lo compartido desde otra app (Android) ---------- */
async function compartido(){
  if(!/[?&]captura=1/.test(location.search)) return;
  history.replaceState(null, "", location.pathname + "?v=horario");
  try{ const c = await caches.open("vachi-share"), ri = await c.match("./__share-img"), rt = await c.match("./__share-txt");
    const txt = rt ? await rt.text() : ""; await c.delete("./__share-img"); await c.delete("./__share-txt");
    if(ri){ const b = await ri.blob(); return leer({ imagen: await comprimir(b), texto: txt }); }
    if(txt){ const url = (txt.match(/https?:\/\/\S+/)||[""])[0]; return leer({ texto: txt.replace(url,"").trim(), url }); }
  }catch(e){}
  CAPabrir();
}
window.addEventListener("load", ()=>setTimeout(compartido, 900));

const st = document.createElement("style"); st.textContent = `
.cap h3{margin-top:0}.cap-sube{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px dashed #d9c9ef;border-radius:20px;padding:18px;cursor:pointer;background:#faf6ff;text-align:center}
.cap-sube input{display:none}.cap-sube span{font-size:34px}.cap-sube b{font-size:15px}.cap-sube small{font-size:12px;color:#7a6f86}
.cap-o{text-align:center;color:#9a8fa8;margin:8px 0;font-size:13px}.cap-ayuda{font-size:12.5px;margin-top:10px;color:#6a5a7d}
.cap-lee{text-align:center;padding:10px 0}.cap-lee b{display:block;margin-top:12px}.cap-lee small{color:#7a6f86}
.cap-scan{position:relative;width:170px;height:220px;margin:0 auto;border-radius:18px;overflow:hidden;background:#f1ecff;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px #7c5cff33}
.cap-scan img{width:100%;height:100%;object-fit:cover}.cap-scan span{font-size:54px}.cap-scan i{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#f0508c,transparent);box-shadow:0 0 14px #f0508c;animation:cap-scan 1.4s ease-in-out infinite alternate}
@keyframes cap-scan{from{top:4%}to{top:94%}}
.cap-rev label{display:block;font-weight:700;font-size:12.5px;margin:9px 0 3px;color:#4a3d5a}.cap-rev input,.cap-rev select{width:100%;box-sizing:border-box;min-width:0}.cap-2>div{min-width:0}
.cap-top{display:flex;gap:10px;align-items:flex-start}.cap-top img{width:74px;height:94px;object-fit:cover;border-radius:12px;flex:none}.cap-top small{font-size:11.5px;color:#7a6f86}.cap-top p{margin:4px 0 0;font-size:13.5px}
.cap-cta{display:inline-block;background:linear-gradient(90deg,#f58529,#dd2a7b,#8134af);color:#fff;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:700;margin-left:4px}
.cap-dudas{background:#fff4d6;border-radius:12px;padding:7px 10px;font-size:12.5px;margin-top:8px}
.cap-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cap-cats{display:flex;flex-wrap:wrap;gap:4px;margin-top:10px}
.cap-check{display:flex;flex-direction:column;gap:5px;margin-top:12px}.cap-ch{display:flex;gap:8px;align-items:center;border-radius:12px;padding:7px 10px;font-size:13px;font-weight:600}.cap-ch.ok{background:#e3f7ee;color:#11603f}.cap-ch.medio{background:#fff4d6;color:#7a5600}.cap-ch.mal{background:#ffe3e8;color:#9b1c40}
.cap-acc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.cap-acc button:first-child{grid-column:1/-1}.cap-mapa{grid-column:1/-1;text-align:center;font-weight:700;color:#7c5cff;font-size:14px;padding:6px}
.cap-card{background:linear-gradient(120deg,#fff,#fff3f8)}.cap-card-h{display:flex;align-items:center;gap:10px}.cap-card-h>div{flex:1}.cap-card-h b{display:block;font-size:15px}.cap-card-h small{font-size:12px;color:#7a6f86}
.cap-card-h button{background:linear-gradient(90deg,#f58529,#dd2a7b,#8134af);color:#fff;border:0;font-weight:800;white-space:nowrap}
.cap-list{margin-top:8px}.cap-it{display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid #f3edf6}.cap-it>span{font-size:22px}.cap-it>div{flex:1;min-width:0}.cap-it b{display:block;font-size:13.5px}.cap-it small{font-size:11.5px;color:#7a6f86}.cap-it a{text-decoration:none}
`; document.head.appendChild(st);
})();
