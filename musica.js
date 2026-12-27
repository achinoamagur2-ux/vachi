/* =====================================================================
   Vachi · Nuestra playlist
   Canciones que una le dedica a la otra y las "nuestras". Vinilo que
   gira con la canción del día, enlaces a Spotify / YouTube.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), canciones: [] });
})();
(function(){
const MOMENTOS = [["nuestra","💞","La nuestra"],["bailar","💃","Para bailar"],["llorar","🥹","Para llorar"],["viaje","🚗","De viaje"],["cocina","🍳","Para cocinar"],["calma","🌙","Para calmarse"],["recuerdo","📸","Un recuerdo"]];
const COLOR = { Vale:"#7c5cff", Achi:"#f0508c", Ambas:"#ff9f43" };
const yoA = () => { try{ return yo }catch(e){ return "" } };
let filtro = "todas";

const hash = s => [...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0, 7);
const delDia = () => { const cs = S.canciones||[]; if(!cs.length) return null; return cs[hash(hoy())%cs.length]; };
const enlace = c => c.enlace || `https://open.spotify.com/search/${encodeURIComponent(c.titulo+" "+(c.artista||""))}`;
const yt = c => `https://www.youtube.com/results?search_query=${encodeURIComponent(c.titulo+" "+(c.artista||""))}`;
const tono = c => { const h = hash(c.titulo+c.artista)%360; return `hsl(${h} 75% 62%)`; };

function vinilo(c, grande){
  return `<div class="mu-vinilo${grande?" g":""}" style="--t:${tono(c)}"><div class="mu-disco"><i></i><b>${esc(c.emoji||"🎵")}</b></div></div>`;
}

V.musica = () => {
  const y = yoA(), cs = (S.canciones||[]).slice().sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||"")), d = delDia();
  const grupos = filtro==="todas" ? cs : cs.filter(c=> filtro==="para-mi" ? c.para===y : filtro==="mias" ? c.de===y : c.momento===filtro);
  return `
  ${d?`<div class="mu-hero">${vinilo(d,true)}<div class="mu-hero-t"><small>La canción de hoy</small><b>${esc(d.titulo)}</b><span>${esc(d.artista||"")}</span>
    <em>${d.para==="Ambas"?"💞 De las dos":`De ${esc(d.de)} para ${esc(d.para)}`}</em>
    <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><a class="mu-btn" href="${esc(enlace(d))}" target="_blank" rel="noopener">▶︎ Escuchar</a><a class="mu-btn sec" href="${esc(yt(d))}" target="_blank" rel="noopener">YouTube</a></div></div></div>`
  :`<div class="card" style="text-align:center"><div style="font-size:3rem">💿</div><h2>Vuestra banda sonora</h2><p class="muted">Dedicaos canciones: la de vuestra primera cita, la que os hace bailar en la cocina, la que suena en los viajes…</p></div>`}
  <button class="es-cta" onclick="formCancion()">🎵 Dedicar una canción</button>
  <div class="mu-filtros">${[["todas","Todas"],["para-mi","Para mí 💌"],["mias","Las que dediqué"]].concat(MOMENTOS.map(m=>[m[0],m[1]+" "+m[2]])).map(([k,t])=>`<button class="${filtro===k?"on":""}" onclick="MUfiltro('${k}')">${t}</button>`).join("")}</div>
  <div class="card mu-lista">${grupos.length ? grupos.map(c=>{ const m = MOMENTOS.find(x=>x[0]===c.momento), nueva = c.para===y && !(c.oida||{})[y];
    return `<div class="mu-it" onclick="verCancion('${c.id}')">${vinilo(c)}<div class="grow"><b>${esc(c.titulo)}${nueva?` <span class="mu-nueva">nueva</span>`:""}</b><small>${esc(c.artista||"")}${m?` · ${m[1]} ${m[2]}`:""}</small>
      <small style="color:${COLOR[c.de]||"#888"}">${c.para==="Ambas"?"💞 Nuestra":`${esc(c.de)} → ${esc(c.para)}`}</small></div><span class="mu-cor">${(c.likes||{})[otraSafe(c.de)]?"❤️":""}</span></div>`; }).join("")
    : `<div class="empty">Nada por aquí todavía 🎶</div>`}</div>`;
};
const otraSafe = p => p==="Vale" ? "Achi" : p==="Achi" ? "Vale" : "";
window.MUfiltro = k => { filtro = k; pintar(); };

window.verCancion = id => {
  const c = S.canciones.find(x=>x.id===id); if(!c) return; const y = yoA(), m = MOMENTOS.find(x=>x[0]===c.momento);
  if(y && c.para===y){ c.oida = {...(c.oida||{}), [y]:1}; guardar(); }
  abrir(`<div class="focus">${vinilo(c,true)}<div class="task">${esc(c.titulo)}</div><div class="muted">${esc(c.artista||"")}${m?` · ${m[1]} ${m[2]}`:""}</div>
    <div style="margin:6px 0"><span class="pill">${c.para==="Ambas"?"💞 De las dos":`De ${esc(c.de)} para ${esc(c.para)}`}</span></div>
    ${c.nota?`<p class="quote" style="margin:10px 0">${esc(c.nota)}</p>`:""}
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px">
      <a class="mu-btn" href="${esc(enlace(c))}" target="_blank" rel="noopener">▶︎ Spotify</a><a class="mu-btn sec" href="${esc(yt(c))}" target="_blank" rel="noopener">YouTube</a>
      ${y&&c.de!==y?`<button class="sec" onclick="likeCancion('${c.id}')">${(c.likes||{})[y]?"❤️ Te encanta":"🤍 Me encanta"}</button>`:""}
      ${c.de===y?`<button class="sec" onclick="formCancion('${c.id}')">✏️</button>`:""}<button class="ghost" onclick="cerrar()">Cerrar</button></div></div>`);
};
window.likeCancion = id => { const c = S.canciones.find(x=>x.id===id), y = yoA(); c.likes = {...(c.likes||{}), [y]: !(c.likes||{})[y]};
  if(c.likes[y] && typeof avisarA==="function" && c.de!==y) try{ avisarA(c.de, `❤️ A ${y} le encanta`, c.titulo, "./?v=musica", "musica"); }catch(e){}
  guardar(); verCancion(id); };

window.formCancion = id => {
  const y = yoA(); if(!y){ elegirPersona(); return; }
  const c = id ? S.canciones.find(x=>x.id===id) : {titulo:"", artista:"", para: otraSafe(y), momento:"nuestra", enlace:"", nota:"", emoji:"🎵"};
  abrir(`<h3 style="margin-top:0">🎵 ${id?"Editar canción":"Dedicar una canción"}</h3>
    <label>Canción</label><input id="muT" value="${esc(c.titulo)}" placeholder="Te Amo – Franco de Vita">
    <label>Artista</label><input id="muA" value="${esc(c.artista||"")}" placeholder="Artista">
    <label>Para</label><div class="row" style="gap:6px">${[otraSafe(y),"Ambas"].map(p=>`<button type="button" class="chip hu-q${c.para===p?" on":""}" data-p="${p}" onclick="this.parentNode.querySelectorAll('.hu-q').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${p==="Ambas"?"💞 Para las dos":"💌 "+p}</button>`).join("")}</div>
    <label>Es una canción…</label><div class="tb-tipos">${MOMENTOS.map(([k,e,t])=>`<button type="button" class="chip${c.momento===k?" on":""}" data-t="${k}" onclick="this.parentNode.querySelectorAll('.chip').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e} ${t}</button>`).join("")}</div>
    <label>Enlace de Spotify o YouTube (opcional)</label><input id="muL" value="${esc(c.enlace||"")}" placeholder="https://open.spotify.com/…" inputmode="url">
    <label>¿Por qué esta canción?</label><input id="muN" value="${esc(c.nota||"")}" placeholder="Sonaba la noche que…">
    <div class="row" style="margin-top:14px;gap:8px">${id?`<button class="sec" onclick="borrar('canciones','${id}');cerrar()">🗑️</button>`:""}<span class="grow"></span><button class="ghost" onclick="cerrar()">Cancelar</button><button onclick="guardarCancion('${id||""}')">${id?"Guardar":"Dedicar 💌"}</button></div>`);
};
window.guardarCancion = id => {
  const titulo = $("#muT").value.trim(); if(!titulo){ toast("¿Qué canción es? 🎶"); return; }
  let en = $("#muL").value.trim(); if(en && !/^https:\/\//.test(en)) en = "";
  const p = document.querySelector(".hu-q.on"), m = document.querySelector(".tb-tipos .on"), y = yoA();
  const mo = m ? m.dataset.t : "nuestra", datos = { titulo, artista:$("#muA").value.trim(), para: p ? p.dataset.p : "Ambas", momento: mo, enlace: en, nota:$("#muN").value.trim(), emoji:(MOMENTOS.find(x=>x[0]===mo)||[])[1]||"🎵" };
  S.canciones = S.canciones || [];
  if(id) Object.assign(S.canciones.find(x=>x.id===id), datos);
  else { S.canciones.push({id:uid(), ...datos, de:y, fecha:hoy()}); darPuntos(y, 2, `Dedicó «${titulo}» 🎵`, "musica");
    if(datos.para!=="Ambas" && typeof avisarA==="function") try{ avisarA(datos.para, `🎵 ${y} te ha dedicado una canción`, titulo + (datos.artista?" · "+datos.artista:""), "./?v=musica", "musica"); }catch(e){} }
  cerrar(); guardar(); toast(id ? "Guardada 🎶" : "💌 ¡Dedicada!");
};

(function(){ const b = window.avisosSuaves; window.avisosSuaves = function(){ const a = b ? b() : [];
  try{ const y = yoA(), n = (S.canciones||[]).filter(c=>c.para===y && !(c.oida||{})[y]); if(n.length) a.unshift(["🎵", `${n[0].de} te ha dedicado «${n[0].titulo}»`, `verCancion('${n[0].id}')`]); }catch(e){}
  return a; }; })();
document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('musica')"><span>💿</span><b>Nuestra playlist</b><small>${(S.canciones||[]).length===1?"1 canción":(S.canciones||[]).length+" canciones"}</small></button>`);
  try{ if(vista==="musica") pintar(); }catch(e){}
});

const st = document.createElement("style"); st.textContent = `
.mu-hero{display:flex;gap:14px;align-items:center;background:linear-gradient(150deg,#2a1d3f,#1e1528 60%);color:#fff;border-radius:26px;padding:16px;margin-bottom:12px;overflow:hidden}
.mu-hero-t{flex:1;min-width:0}.mu-hero-t small{font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;font-weight:800;color:#ffb3c6}
.mu-hero-t b{display:block;font-family:Fredoka,system-ui;font-size:1.3rem;line-height:1.15;margin-top:2px}.mu-hero-t span{display:block;opacity:.75;font-size:.86rem}.mu-hero-t em{display:block;font-style:normal;font-size:.74rem;opacity:.75;margin-top:4px}
.mu-btn{display:inline-flex;white-space:nowrap;align-items:center;gap:4px;background:#12803a;color:#fff;font-weight:800;border-radius:999px;padding:7px 14px;text-decoration:none;font-size:.82rem}.mu-btn.sec{background:#ffffff22;color:inherit;border:1.5px solid currentColor}
.focus .mu-btn.sec{color:var(--ink);background:#fff}
.mu-vinilo{width:48px;height:48px;flex:0 0 48px;position:relative}.mu-vinilo.g{width:110px;height:110px;flex:0 0 110px;margin:0 auto}
.mu-disco{position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle,#18121f 0 2px,#2b2235 2px 4px);box-shadow:0 6px 16px #0006,inset 0 0 0 2px #000;display:grid;place-items:center;animation:mu-gira 4s linear infinite}
.mu-disco::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 40deg,#ffffff22 50deg,transparent 70deg 220deg,#ffffff18 230deg,transparent 250deg)}
.mu-disco i{position:absolute;width:42%;height:42%;border-radius:50%;background:var(--t);box-shadow:inset 0 0 0 2px #0002}
.mu-disco b{position:relative;font-size:.9rem}.mu-vinilo.g .mu-disco b{font-size:1.6rem}
.mu-lista .mu-disco{animation-play-state:paused}
@keyframes mu-gira{to{transform:rotate(360deg)}}
.mu-filtros{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;padding-bottom:2px}.mu-filtros button{flex:0 0 auto;white-space:nowrap;background:#fff;color:var(--ink);box-shadow:none;border:1.5px solid #ece4f2;border-radius:999px;padding:6px 12px;font-size:.8rem}.mu-filtros button.on{background:#1e1528;color:#fff;border-color:#1e1528}
.mu-it{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #f3edf6;cursor:pointer}.mu-it:last-child{border:0}
.mu-it b{display:block;line-height:1.2}.mu-it small{display:block;font-size:.74rem;color:var(--muted)}
.mu-nueva{background:#f0508c;color:#fff;font-size:.62rem;border-radius:999px;padding:1px 7px;vertical-align:middle}
`; document.head.appendChild(st);
})();
