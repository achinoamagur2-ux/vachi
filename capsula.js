/* =====================================================================
   Vachi · Cápsula del tiempo (pedida por Achi, 16 dic)
   Cartas que solo se abren en una fecha. Cada vez que se deja una carta
   hay una animación "histórica": la carta se enrolla, entra en una
   cápsula de latón, la tapa se enrosca, se sella con lacre, se graba la
   fecha y la cápsula se entierra bajo el árbol. Al llegar el día, brilla
   y se desentierra.
   ===================================================================== */
window.V = window.V || {};
(function(){
const base = window.EXTRAS_INICIAL;
window.EXTRAS_INICIAL = () => ({ ...base(), capsulas: [] });
})();
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const otraA = () => { try{ return otra(yo) }catch(e){ return "" } };
const av = (para, t, c) => { try{ window.avisarA && window.avisarA(para, t, c, "./", "capsula"); }catch(e){} };
const sonar = t => { try{ window.VSonido && VSonido(t); }catch(e){} };
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };
const fLarga = f => new Date(f+"T12:00").toLocaleDateString("es",{day:"numeric",month:"long",year:"numeric"});
const sumarDias = n => { const d = new Date(); d.setDate(d.getDate()+n); return fechaLocal(d); };
const sumarMeses = n => { const d = new Date(); d.setMonth(d.getMonth()+n); return fechaLocal(d); };
const LACRES = [["#b3202a","Rojo"],["#6b2fa0","Morado"],["#1f6b4f","Verde"],["#c08a1e","Oro"]];
const caps = () => (S.capsulas = S.capsulas || []);
const lista = c => c.abre <= hoy();
const visibleParaMi = c => c.para==="Ambas" || c.para===yoA() || c.de===yoA();

/* ---------- Dibujo de la cápsula (latón, remaches, ojo de buey, placa) ---------- */
function capsulaSVG(lacre, fecha, extra=""){
  return `<defs><linearGradient id="cpLaton" x1="0" x2="1"><stop offset="0" stop-color="#7a5418"/><stop offset=".18" stop-color="#e9c46a"/><stop offset=".35" stop-color="#fff1b8"/><stop offset=".55" stop-color="#d4a339"/><stop offset="1" stop-color="#6b4612"/></linearGradient>
    <linearGradient id="cpTapa" x1="0" x2="1"><stop offset="0" stop-color="#5e3f10"/><stop offset=".3" stop-color="#c9963a"/><stop offset=".45" stop-color="#ffe6a0"/><stop offset="1" stop-color="#5e3f10"/></linearGradient>
    <radialGradient id="cpCristal" cx=".35" cy=".3"><stop offset="0" stop-color="#e8fbff"/><stop offset=".5" stop-color="#7fb8c9"/><stop offset="1" stop-color="#2d5566"/></radialGradient></defs>
  <g class="cp-cuerpo"><rect x="-34" y="-40" width="68" height="120" rx="12" fill="url(#cpLaton)" stroke="#3a2608" stroke-width="2.5"/>
    ${[-28,-8,12,32,52,72].map(y=>`<circle cx="-27" cy="${y}" r="2" fill="#5a3c0e"/><circle cx="27" cy="${y}" r="2" fill="#5a3c0e"/>`).join("")}
    <path d="M-34 -22 H34 M-34 62 H34" stroke="#5a3c0e" stroke-width="2"/>
    <circle cx="0" cy="8" r="15" fill="url(#cpCristal)" stroke="#3a2608" stroke-width="3"/><circle cx="0" cy="8" r="18" fill="none" stroke="#b07f2a" stroke-width="2.5" stroke-dasharray="2 4"/>
    <g class="cp-rollo-dentro" opacity="0"><rect x="-9" y="2" width="18" height="12" rx="5" fill="#f3e3c0"/><rect x="-2" y="2" width="4" height="12" fill="${lacre}"/></g>
    <rect x="-24" y="34" width="48" height="20" rx="3" fill="#f1d58a" stroke="#3a2608" stroke-width="1.5"/><text class="cp-fecha" x="0" y="47.5" text-anchor="middle" font-size="7.5" font-family="'Instrument Serif',Georgia,serif" fill="#3a2608">${fecha||""}</text></g>
  <g class="cp-tapa"><rect x="-38" y="-58" width="76" height="22" rx="8" fill="url(#cpTapa)" stroke="#3a2608" stroke-width="2.5"/>
    ${[-30,-18,-6,6,18,30].map(x=>`<path d="M${x} -56 v18" stroke="#5a3c0e" stroke-width="1.6" opacity=".7"/>`).join("")}
    <rect x="-10" y="-68" width="20" height="12" rx="4" fill="url(#cpTapa)" stroke="#3a2608" stroke-width="2"/></g>
  <g class="cp-lacre" opacity="0"><path d="M0 -64 c9 -2 15 3 14 10 c4 6 -1 12 -8 12 c-4 5 -12 4 -14 -1 c-8 0 -11 -8 -6 -13 c-2 -7 6 -11 14 -8z" fill="${lacre}" stroke="#00000033"/><path d="M0 -46 c-6 -4 -8 -8 -5 -11 c2 -2 4 -1 5 1 c1 -2 3 -3 5 -1 c3 3 1 7 -5 11z" fill="#ffffff55"/></g>${extra}`;
}

/* ---------- Vista: el jardín con cápsulas enterradas por capas ---------- */
V.capsula = () => {
  const y = yoA(), cs = caps().filter(visibleParaMi).slice().sort((a,b)=>a.abre.localeCompare(b.abre));
  const enterradas = cs.filter(c=>!c.abierta), abiertas = cs.filter(c=>c.abierta).reverse(), listas = enterradas.filter(lista);
  const H = 250 + Math.max(1, enterradas.length)*86;
  const capas = ["#8a5a36","#7a4c2c","#6a4026","#5a3520","#4a2c1b"];
  return `<div class="cp-hero"><div class="cp-sepia"></div>
    <div class="cp-titulo"><small>Est. ${new Date().getFullYear()}</small><b>Cápsula del tiempo</b><i>de Vale y Achi</i></div>
    <svg class="cp-jardin" viewBox="0 0 360 ${H}">
      <defs><linearGradient id="cpCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e3b8"/><stop offset="1" stop-color="#f3d39a"/></linearGradient></defs>
      <rect width="360" height="170" fill="url(#cpCielo)"/><circle cx="300" cy="50" r="26" fill="#fff4d6" opacity=".9"/>
      <g opacity=".55"><path d="M0 150 Q80 110 160 140 T360 130 V170 H0Z" fill="#c9a46a"/></g>
      <g transform="translate(78 6)"><g class="cp-arbol"><path d="M176 170 C172 120 168 100 180 70 C190 100 186 130 184 170Z" fill="#6b4422"/><path d="M180 96 L150 80 M182 110 L214 92" stroke="#6b4422" stroke-width="5" stroke-linecap="round"/>
        <circle cx="150" cy="70" r="30" fill="#7fa35a"/><circle cx="196" cy="56" r="36" fill="#8fb565"/><circle cx="222" cy="86" r="26" fill="#7a9e55"/><circle cx="170" cy="40" r="24" fill="#9cc070"/></g>
      </g><text x="12" y="${H-12}" font-size="9" fill="#f3d39a" font-family="Georgia,serif" opacity=".6">✦ Bajo este árbol guardamos el futuro ✦</text>
      ${capas.map((c,i)=>`<rect x="0" y="${170+i*(H-170)/capas.length}" width="360" height="${(H-170)/capas.length+1}" fill="${c}"/>`).join("")}
      <path d="M0 170 ${Array.from({length:18},(_,i)=>`Q${i*20+10} ${164+(i%2)*10} ${i*20+20} 170`).join(" ")} V176 H0Z" fill="#5c7a3a"/>
      ${Array.from({length:26},(_,i)=>`<circle cx="${(i*53)%360}" cy="${190+(i*97)%(H-200)}" r="${1+(i%3)}" fill="#00000026"/>`).join("")}
      ${enterradas.map((c,i)=>{ const x = i%2 ? 250 : 110, yy = 220 + i*86, ok = lista(c), dias = diasHasta(c.abre);
        return `<g class="cp-enterrada${ok?" lista":""}" onclick="CPtocar('${c.id}')" transform="translate(${x} ${yy})">
          ${ok?`<circle r="56" fill="url(#cpBrillo${i})" class="cp-aura"/><radialGradient id="cpBrillo${i}"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>`:""}
          <g transform="rotate(${i%2?-78:78}) scale(.42)">${capsulaSVG(c.lacre||"#b3202a", "")}</g>
          <g transform="translate(${i%2?-118:58} -14)"><rect width="66" height="34" rx="6" fill="#f3e3c0" stroke="#3a2608" stroke-width="1.2"/>
            <text x="33" y="14" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3a2608">${ok?"¡Ya se abre!":dias===1?"Mañana":`Faltan ${dias} días`}</text>
            <text x="33" y="26" text-anchor="middle" font-size="7.5" fill="#6b4c22" font-family="Georgia,serif">${esc(new Date(c.abre+"T12:00").toLocaleDateString("es",{day:"numeric",month:"short",year:"numeric"}))}</text></g></g>`; }).join("")}
      ${!enterradas.length?`<text x="180" y="230" text-anchor="middle" font-size="12" fill="#f3d39a" font-family="Georgia,serif">Aún no hay ninguna cápsula enterrada</text>`:""}
    </svg>
    <button class="cp-boton" onclick="CPescribir()">✒️ Escribir una carta al futuro</button></div>
  ${listas.length?`<div class="card cp-aviso">✨ <b>${listas.length===1?"Hay una cápsula lista":"Hay "+listas.length+" cápsulas listas"}</b> para desenterrar. Tócala en el jardín.</div>`:""}
  ${enterradas.length?`<div class="card"><h2>Enterradas</h2>${enterradas.map(c=>`<div class="cp-fila" onclick="CPtocar('${c.id}')"><span>${lista(c)?"✨":"⏳"}</span><div class="grow"><b>${esc(c.titulo||"Carta al futuro")}</b><small>de ${esc(c.de)} para ${c.para==="Ambas"?"las dos":esc(c.para)} · se abre el ${fLarga(c.abre)}</small></div><i class="cp-sello" style="--l:${c.lacre}"></i></div>`).join("")}</div>`:""}
  ${abiertas.length?`<div class="card"><h2>Cartas abiertas</h2>${abiertas.map(c=>`<div class="cp-fila" onclick="CPleer('${c.id}')"><span>📜</span><div class="grow"><b>${esc(c.titulo||"Carta al futuro")}</b><small>escrita el ${fLarga(c.creada)} · abierta el ${fLarga(c.abiertaFecha||c.abre)}</small></div></div>`).join("")}</div>`:""}`;
};

/* ---------- Escribir ---------- */
window.CPescribir = () => {
  const ani = (S.fechas||[]).find(f=>f.tipo==="desde" || f.tipo==="anual");
  let proxAni = ""; if(ani && ani.fecha){ const d = new Date(ani.fecha+"T12:00"), n = new Date(); d.setFullYear(n.getFullYear()); if(fechaLocal(d) <= hoy()) d.setFullYear(n.getFullYear()+1); proxAni = fechaLocal(d); }
  const pres = [["En 1 mes",sumarMeses(1)],["En 6 meses",sumarMeses(6)],["En 1 año",sumarMeses(12)],["En 5 años",sumarMeses(60)], ...(proxAni?[[`${ani.emoji||"💞"} ${ani.titulo||"Aniversario"}`,proxAni]]:[])];
  abrir(`<div class="cp-papel"><h3>✒️ Carta al futuro</h3>
    <input id="cpT" placeholder="Título (ej.: Para cuando vivamos en Chile)">
    <textarea id="cpX" rows="7" placeholder="Querida Vale del futuro…"></textarea>
    <label>¿Para quién?</label><div class="row" style="gap:6px">${[["Ambas","Para las dos"],[otraA(),"Para "+otraA()],[yoA(),"Para mí"]].map(([v,n],i)=>`<button type="button" class="chip cp-para${i?"":" on"}" data-v="${esc(v)}" onclick="document.querySelectorAll('.cp-para').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${esc(n)}</button>`).join("")}</div>
    <label>¿Cuándo se abre?</label><div class="cp-cuando">${pres.map(([n,f],i)=>`<button type="button" class="chip cp-f${i===2?" on":""}" data-f="${f}" onclick="document.querySelectorAll('.cp-f').forEach(b=>b.classList.remove('on'));this.classList.add('on');document.getElementById('cpF').value='${f}'">${esc(n)}</button>`).join("")}</div>
    <input type="date" id="cpF" value="${sumarMeses(12)}" min="${sumarDias(1)}" onchange="document.querySelectorAll('.cp-f').forEach(b=>b.classList.remove('on'))">
    <label>Lacre</label><div class="row" style="gap:10px">${LACRES.map(([c,n],i)=>`<button type="button" class="cp-lacre-b${i?"":" on"}" style="--l:${c}" title="${n}" data-c="${c}" onclick="document.querySelectorAll('.cp-lacre-b').forEach(b=>b.classList.remove('on'));this.classList.add('on')"></button>`).join("")}</div>
    <div class="muted" style="margin-top:8px;font-size:.82rem">🔒 Nadie podrá leerla, ni tú, hasta ese día.</div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="ghost" onclick="cerrar()">Cancelar</button><button class="grow" onclick="CPsellar()">Sellar y enterrar ⏳</button></div></div>`);
};
window.CPsellar = () => {
  const texto = $("#cpX").value.trim(), abre = $("#cpF").value; if(!texto){ toast("Escribe algo bonito primero 💌"); return; } if(!abre || abre<=hoy()){ toast("Elige una fecha futura 📅"); return; }
  const c = { id:uid(), de:yoA(), para:document.querySelector(".cp-para.on").dataset.v, titulo:$("#cpT").value.trim(), texto, abre, creada:hoy(), lacre:document.querySelector(".cp-lacre-b.on").dataset.c, abierta:false };
  caps().push(c);
  /* Aviso el día que se abre (lo manda el servidor a las 9:00) */
  (S.recordatorios = S.recordatorios||[]).push({ id:"cap-"+c.id, titulo:"¡Hoy se abre una cápsula del tiempo! 💌", proxima:abre, emoji:"⏳", rep:"una", n:1, para:c.para, de:c.de });
  cerrar(); guardar(); animacionSellar(c);
  if(c.para!==yoA()) av(otraA(), "⏳ Cápsula del tiempo", `${yoA()} ha enterrado una carta que se abre el ${fLarga(abre)}`);
};

/* ---------- La animación histórica ---------- */
function animacionSellar(c){
  const fecha = new Date(c.abre+"T12:00").toLocaleDateString("es",{day:"2-digit",month:"2-digit",year:"numeric"});
  const ov = document.createElement("div"); ov.className = "cp-cine"; ov.innerHTML = `<div class="cp-grano"></div><div class="cp-vineta"></div>
    <svg viewBox="-120 -170 240 330" class="cp-escena">
      <g class="cp-suelo"><path d="M-130 120 Q0 104 130 120 V170 H-130Z" fill="#6a4026"/><path d="M-130 120 Q0 104 130 120" stroke="#5c7a3a" stroke-width="7" fill="none"/><ellipse class="cp-hoyo" cx="0" cy="122" rx="44" ry="10" fill="#2e1b0e"/></g>
      <g class="cp-carta"><rect x="-46" y="-150" width="92" height="64" rx="3" fill="#f6e7c6" stroke="#b99a62"/>${[0,1,2,3].map(i=>`<path d="M-36 ${-136+i*12} H${30-i*8}" stroke="#8a6a3a" stroke-width="1.6" stroke-linecap="round" class="cp-renglon" style="animation-delay:${.15+i*.18}s"/>`).join("")}<text x="34" y="-92" font-size="9" fill="#8a6a3a" font-family="Caveat,cursive" text-anchor="end">${esc(c.de)}</text></g>
      <g class="cp-rollo"><rect x="-11" y="-132" width="22" height="34" rx="9" fill="#f3e3c0" stroke="#b99a62"/><rect x="-11" y="-118" width="22" height="5" fill="${c.lacre}"/></g>
      <g class="cp-capsula">${capsulaSVG(c.lacre, "")}</g>
      <g class="cp-tierra">${Array.from({length:14},(_,i)=>`<circle cx="${-40+((i*29)%80)}" cy="${-40-(i%4)*12}" r="${3+(i%3)}" fill="#5a3520" class="cp-terron" style="animation-delay:${7.4+i*.05}s"/>`).join("")}</g>
      <g class="cp-brote"><path d="M0 116 C0 100 2 94 0 86" stroke="#4f8a3a" stroke-width="3" fill="none"/><path d="M0 96 c-10 -6 -14 -2 -14 2 c6 2 10 1 14 -2z M0 92 c10 -8 15 -3 15 1 c-6 3 -11 2 -15 -1z" fill="#6cb24f"/></g>
    </svg>
    <div class="cp-texto"><b>Sellada</b><span>hasta el ${fLarga(c.abre)}</span></div><button class="cp-saltar">Toca para cerrar</button>`;
  document.body.appendChild(ov);
  const placa = ov.querySelector(".cp-fecha"); let k = 0;
  const pasos = [[600,()=>sonar("papel")],[2200,()=>{ sonar("abrir"); }],[3600,()=>{ sonar("rosca"); vib([30,80,30,80,30]); }],[5000,()=>{ sonar("sello"); vib(60); }],
    [5600,()=>{ const t = setInterval(()=>{ placa.textContent = fecha.slice(0, ++k); sonar("grabar"); if(k>=fecha.length) clearInterval(t); }, 70); }],[7200,()=>{ sonar("tierra"); vib([20,40,20]); }],[9000,()=>{ sonar("exito"); }]];
  const ts = pasos.map(([t,f])=>setTimeout(f,t)), fin = () => { ts.forEach(clearTimeout); ov.classList.add("fuera"); setTimeout(()=>{ ov.remove(); try{pintar()}catch(e){} }, 500); };
  ov.querySelector(".cp-saltar").onclick = fin; ov.onclick = e => { if(e.target===ov || e.target.classList.contains("cp-vineta")) fin(); };
  setTimeout(fin, 12500);
}

/* ---------- Desenterrar y leer ---------- */
window.CPtocar = id => { const c = caps().find(x=>x.id===id); if(!c) return;
  if(!lista(c)){ sonar("toque"); vib(15); abrir(`<div style="text-align:center"><svg viewBox="-60 -80 120 170" style="width:120px">${capsulaSVG(c.lacre, new Date(c.abre+"T12:00").toLocaleDateString("es",{day:"2-digit",month:"2-digit",year:"numeric"}))}</svg>
    <h3>${esc(c.titulo||"Carta al futuro")}</h3><div class="muted">De ${esc(c.de)} para ${c.para==="Ambas"?"las dos":esc(c.para)}<br>Enterrada el ${fLarga(c.creada)}</div>
    <div class="cp-cuenta">🔒 Se abre en <b>${diasHasta(c.abre)} días</b></div><button class="ghost" style="width:100%" onclick="cerrar()">Paciencia… 🌱</button></div>`); return; }
  if(c.para!=="Ambas" && c.para!==yoA()){ abrir(`<div style="text-align:center"><div style="font-size:2.6rem">💌</div><h3>Esta es para ${esc(c.para)}</h3><div class="muted">Ya se puede abrir. ¡Que la abra ella!</div><button style="width:100%;margin-top:12px" onclick="cerrar()">Ok</button></div>`); return; }
  desenterrar(c);
};
function desenterrar(c){
  const ov = document.createElement("div"); ov.className = "cp-cine abrir"; ov.innerHTML = `<div class="cp-grano"></div><div class="cp-vineta"></div>
    <svg viewBox="-120 -170 240 330" class="cp-escena"><g class="cp-suelo"><path d="M-130 120 Q0 104 130 120 V170 H-130Z" fill="#6a4026"/><path d="M-130 120 Q0 104 130 120" stroke="#5c7a3a" stroke-width="7" fill="none"/></g>
      <g class="cp-luz"><circle r="90" fill="#ffe9a0" opacity=".35"/>${Array.from({length:12},(_,i)=>`<path d="M0 0 L${Math.cos(i*Math.PI/6)*130} ${Math.sin(i*Math.PI/6)*130}" stroke="#ffe9a0" stroke-width="6" opacity=".35"/>`).join("")}</g>
      <g class="cp-sube">${capsulaSVG(c.lacre, new Date(c.abre+"T12:00").toLocaleDateString("es",{day:"2-digit",month:"2-digit",year:"numeric"}))}</g></svg>
    <div class="cp-texto"><b>${esc(c.titulo||"Carta al futuro")}</b><span>escrita el ${fLarga(c.creada)}</span></div>`;
  document.body.appendChild(ov); sonar("tierra"); vib([20,40,20]);
  setTimeout(()=>{ sonar("rosca"); vib([30,80,30]); }, 1600); setTimeout(()=>sonar("abrir"), 2800);
  setTimeout(()=>{ c.abierta = true; c.abiertaFecha = hoy(); S.recordatorios = (S.recordatorios||[]).filter(r=>r.id!=="cap-"+c.id); guardar(); ov.classList.add("fuera"); setTimeout(()=>{ ov.remove(); CPleer(c.id, true); }, 450);
    if(c.de!==yoA()) av(c.de, "📜 ¡Han abierto tu cápsula!", `${yoA()} acaba de leer tu carta del ${fLarga(c.creada)}`); }, 3900);
}
window.CPleer = (id, nueva) => { const c = caps().find(x=>x.id===id); if(!c) return; if(nueva){ sonar("exito"); setTimeout(()=>{ try{confeti()}catch(e){} }, 300); }
  abrir(`<div class="cp-pergamino${nueva?" nuevo":""}"><div class="cp-perg-borde"></div><small>${fLarga(c.creada)}</small><h3>${esc(c.titulo||"Carta al futuro")}</h3>
    <div class="cp-letra">${esc(c.texto).replace(/\n/g,"<br>")}</div><div class="cp-firma">— ${esc(c.de)}</div><i class="cp-sello g" style="--l:${c.lacre}"></i></div>
    <button style="width:100%;margin-top:10px" onclick="cerrar()">Guardar en el corazón 💛</button>`); };

document.addEventListener("DOMContentLoaded", ()=>{
  const bm = V.mas; V.mas = () => { const n = caps().filter(c=>!c.abierta && lista(c) && visibleParaMi(c)).length;
    return bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="ir('capsula')"><span>⏳</span><b>Cápsula del tiempo</b><small>${n?`✨ ${n} lista${n>1?"s":""} para abrir`:"Cartas para el futuro"}</small></button>`); };
  try{ const ba = window.avisosSuaves; if(ba) window.avisosSuaves = () => { const r = ba() || [], n = caps().filter(c=>!c.abierta && lista(c) && visibleParaMi(c)).length; if(n) r.unshift(["⏳", n===1?"¡Una cápsula del tiempo ya se puede abrir!":`¡${n} cápsulas del tiempo ya se pueden abrir!`, "ir('capsula')"]); return r; }; }catch(e){}
});

const css = document.createElement("style"); css.textContent = `
.cp-hero{position:relative;border-radius:28px;overflow:hidden;background:#3a2412;box-shadow:0 16px 34px #3a241244;margin-bottom:12px;text-align:center;padding-bottom:16px;border:3px solid #2a1a0c}
.cp-sepia{position:absolute;inset:0;pointer-events:none;background:radial-gradient(130% 90% at 50% 20%,transparent 55%,#2a1a0c99);z-index:2}
.cp-titulo{position:absolute;top:12px;left:0;right:0;z-index:3;color:var(--cap-t,#4a2e12);display:flex;flex-direction:column;align-items:center;line-height:1}
.cp-titulo small{font:600 .62rem Georgia,serif;letter-spacing:.25em;text-transform:uppercase}.cp-titulo b{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:2rem}.cp-titulo i{font-family:Caveat,cursive;font-size:1.15rem}
.cp-jardin{width:100%;display:block}.cp-arbol{transform-origin:180px 170px;animation:cp-mece 6s ease-in-out infinite}@keyframes cp-mece{50%{transform:rotate(1.2deg)}}
.cp-enterrada{cursor:pointer}.cp-enterrada.lista>g:nth-of-type(1){animation:cp-late 1.6s ease-in-out infinite}.cp-aura{animation:cp-aura 2s ease-in-out infinite}@keyframes cp-aura{50%{opacity:.5}}@keyframes cp-late{50%{transform:translateY(-4px) rotate(78deg) scale(.44)}}
.cp-boton{position:relative;z-index:3;background:linear-gradient(135deg,#c9963a,#8a5a1a);color:#fff8e6;border:2px solid #f3d39a;font-family:Georgia,serif;font-weight:700;margin-top:-6px;box-shadow:0 8px 18px #0006}
.cp-aviso{background:linear-gradient(135deg,#fff4d6,#ffe9a0)}
.cp-fila{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #f1ecf5;cursor:pointer}.cp-fila>span{font-size:1.4rem}.cp-fila small{display:block;color:#7a6f88}
.cp-sello{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffffff55,transparent 40%),var(--l);box-shadow:0 2px 4px #0004;flex:none}.cp-sello.g{position:absolute;right:16px;bottom:14px;width:46px;height:46px}
.cp-papel textarea,.cp-papel input:not([type=date]){font-family:Caveat,cursive;font-size:1.25rem;background:repeating-linear-gradient(#fbf3df 0 27px,#e8d7b0 27px 28px);border-color:#e1cc9e}
.cp-cuando{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.cp-lacre-b{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffffff55,transparent 45%),var(--l);border:3px solid #fff;box-shadow:0 0 0 2px #e6dff0;padding:0}.cp-lacre-b.on{box-shadow:0 0 0 3px #1e1528}
.cp-cuenta{margin:12px 0;font-size:1.05rem}
.cp-cine{position:fixed;inset:0;z-index:9999;background:radial-gradient(90% 70% at 50% 40%,#5a3a1c,#1c1007);display:flex;flex-direction:column;align-items:center;justify-content:center;animation:cp-entra .5s both;filter:sepia(.25)}
.cp-cine.fuera{animation:cp-sale .5s both}@keyframes cp-entra{from{opacity:0}}@keyframes cp-sale{to{opacity:0}}
.cp-grano{position:absolute;inset:-50%;background-image:radial-gradient(#ffffff10 1px,transparent 1px);background-size:3px 3px;animation:cp-grano .3s steps(2) infinite;pointer-events:none}@keyframes cp-grano{50%{transform:translate(1px,-2px)}}
.cp-vineta{position:absolute;inset:0;box-shadow:inset 0 0 120px 40px #000c;animation:cp-flicker 4s infinite}@keyframes cp-flicker{0%,100%{opacity:1}47%{opacity:.85}50%{opacity:1}52%{opacity:.9}}
.cp-escena{width:min(330px,86vw);overflow:visible}
.cp-texto{color:#f3d39a;text-align:center;font-family:"Instrument Serif",Georgia,serif;margin-top:6px;opacity:0;animation:cp-aparece 1s 9s both}.cp-cine.abrir .cp-texto{animation-delay:.4s}
.cp-texto b{display:block;font-weight:400;font-size:2.2rem;letter-spacing:.04em}.cp-texto span{font-family:Caveat,cursive;font-size:1.3rem}@keyframes cp-aparece{from{opacity:0;transform:translateY(10px)}to{opacity:1}}
.cp-saltar{position:absolute;bottom:28px;background:transparent;color:#f3d39a99;border:1px solid #f3d39a44;font-size:.8rem}
/* Secuencia de sellado (12 s) */
.cp-carta{transform-box:fill-box;transform-origin:50% 0;animation:cp-enrolla 1.2s .9s both}.cp-renglon{stroke-dasharray:80;stroke-dashoffset:80;animation:cp-escribe .5s both}@keyframes cp-escribe{to{stroke-dashoffset:0}}
@keyframes cp-enrolla{to{transform:scaleY(.08) scaleX(.3);opacity:0}}
.cp-rollo{opacity:0;animation:cp-rollo 1.6s 1.9s both}@keyframes cp-rollo{0%{opacity:0;transform:translateY(0)}15%{opacity:1}60%{transform:translateY(40px)}92%{opacity:1;transform:translateY(118px) scale(.6)}100%{opacity:0;transform:translateY(124px) scale(.5)}}
.cp-capsula{transform:translateY(40px);animation:cp-cap-entra 1s .2s both}@keyframes cp-cap-entra{from{transform:translateY(240px)}}
.cp-capsula .cp-tapa{animation:cp-tapa 3.2s 1.6s both;transform-box:fill-box;transform-origin:50% 50%}
@keyframes cp-tapa{0%{transform:none}18%{transform:translate(52px,-40px) rotate(28deg)}55%{transform:translate(52px,-40px) rotate(28deg)}70%{transform:translate(0,-14px) rotate(0)}75%{transform:translate(0,-10px) scaleX(.94)}80%{transform:translate(0,-6px) scaleX(1)}85%{transform:translate(0,-3px) scaleX(.94)}90%{transform:translate(0,-1px) scaleX(1)}100%{transform:none}}
.cp-capsula .cp-rollo-dentro{animation:cp-dentro .1s 3.4s both}@keyframes cp-dentro{to{opacity:1}}
.cp-capsula .cp-lacre{transform-box:fill-box;transform-origin:50% 50%;animation:cp-lacre .7s 4.9s cubic-bezier(.3,1.7,.5,1) both}@keyframes cp-lacre{0%{opacity:0;transform:translateY(-80px) scale(1.8)}60%{opacity:1;transform:scale(.8,1.15)}100%{opacity:1;transform:none}}
.cp-cine:not(.abrir) .cp-capsula>g:not(.cp-tapa):not(.cp-lacre){}
.cp-cine:not(.abrir) .cp-capsula{animation:cp-cap-entra 1s .2s both,cp-entierra 1.6s 7.2s cubic-bezier(.5,0,.8,.4) forwards}@keyframes cp-entierra{0%{transform:translateY(40px)}20%{transform:translateY(32px) rotate(-3deg)}100%{transform:translateY(190px) scale(.7);opacity:0}}
.cp-terron{opacity:0;animation:cp-terron .9s both}@keyframes cp-terron{0%{opacity:0;transform:translateY(-40px)}30%{opacity:1}100%{opacity:1;transform:translateY(160px)}}
.cp-hoyo{animation:cp-hoyo .6s 8.6s both}@keyframes cp-hoyo{to{rx:0;ry:0}}
.cp-brote{transform-box:fill-box;transform-origin:50% 100%;transform:scale(0);animation:cp-brote 1s 8.8s cubic-bezier(.3,1.6,.5,1) both}@keyframes cp-brote{to{transform:scale(1)}}
/* Desenterrar */
.cp-sube{animation:cp-sube 1.6s cubic-bezier(.2,.8,.2,1) both}@keyframes cp-sube{from{transform:translateY(220px) rotate(-8deg)}to{transform:translateY(0)}}
.cp-cine.abrir .cp-tapa{transform-box:fill-box;transform-origin:50% 50%;animation:cp-desenrosca 1.4s 1.6s both}@keyframes cp-desenrosca{0%{transform:none}50%{transform:translateY(-8px) scaleX(.94)}100%{transform:translate(70px,-90px) rotate(60deg);opacity:0}}
.cp-luz{opacity:0;animation:cp-luz 1.4s 2.6s both}@keyframes cp-luz{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:scale(1.4) rotate(30deg)}}
.cp-pergamino{position:relative;background:radial-gradient(120% 120% at 30% 20%,#fbf1d8,#efd9a8);border-radius:6px;padding:22px 18px 60px;color:#3a2608;box-shadow:inset 0 0 40px #b9945a66;font-family:Georgia,serif}
.cp-pergamino.nuevo{animation:cp-desenrolla .9s cubic-bezier(.2,.8,.2,1) both;transform-origin:50% 0}@keyframes cp-desenrolla{from{transform:scaleY(.05);opacity:0}}
.cp-pergamino small{letter-spacing:.15em;text-transform:uppercase;font-size:.65rem;color:#8a6a3a}.cp-pergamino h3{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:1.7rem;margin:4px 0 10px}
.cp-letra{font-family:Caveat,cursive;font-size:1.35rem;line-height:1.35;max-height:48vh;overflow:auto}.cp-firma{font-family:Caveat,cursive;font-size:1.4rem;text-align:right;margin-top:10px}
@media (prefers-reduced-motion:reduce){.cp-cine *,.cp-hero *{animation-duration:.01s!important;animation-delay:0s!important}}`;
document.head.appendChild(css);
})();
