/* =====================================================================
   Vachi · INICIO "Hogar"
   Composición editorial: una escena viva con cielo según la hora,
   las dos ventanas en arco con las mascotas, el corazón "Necesito amor"
   flotando sobre el borde, y debajo un bento con piezas distintas:
   billete de la noche de cita, nevera ilustrada, anillo de puntos,
   pósit de tareas y la frase del día en tinta.
   ===================================================================== */
window.V = window.V || {};

function momentoDelDia(){
  const h=new Date().getHours();
  return h<6?"noche":h<11?"manana":h<17?"dia":h<20?"atardecer":"noche";
}
const SALUDO={manana:"Buenos días",dia:"Buenas tardes",atardecer:"Buenas tardes",noche:"Buenas noches"};

function cieloHTML(m){
  const estrellas = m==="noche" ? Array.from({length:26},(_,i)=>{const x=(i*37)%100,y=(i*53)%62,s=(i%3)+1;return `<i class="estrella" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${(i%7)*.4}s"></i>`}).join("") : "";
  const astro = m==="noche" ? `<div class="astro luna"></div>` : m==="atardecer" ? `<div class="astro sol-bajo"></div>` : `<div class="astro sol"></div>`;
  return `<div class="cielo capa" data-p="6">${estrellas}${astro}</div>
    <div class="nube capa n1" data-p="14"></div><div class="nube capa n2" data-p="10"></div>
    <div class="blob capa b1" data-p="22"></div><div class="blob capa b2" data-p="18"></div>
    <div class="destellos capa" data-p="28"><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>
    <div class="colina"></div><div class="grano"></div>`;
}

function corazonOrbe(){
  return `<svg viewBox="0 0 120 110" class="orbe-svg" aria-hidden="true">
    <defs>
      <radialGradient id="oc" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffd1dc"/><stop offset=".35" stop-color="#ff7a8a"/><stop offset=".75" stop-color="#f0508c"/><stop offset="1" stop-color="#9b3fd6"/></radialGradient>
      <radialGradient id="ob" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#7c5cff" stop-opacity=".55"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M60 104C24 80 4 58 4 34 4 16 18 4 34 4c11 0 20 6 26 16C66 10 75 4 86 4c16 0 30 12 30 30 0 24-20 46-56 70z" fill="url(#oc)"/>
    <path d="M60 104C24 80 4 58 4 34 4 16 18 4 34 4c11 0 20 6 26 16C66 10 75 4 86 4c16 0 30 12 30 30 0 24-20 46-56 70z" fill="url(#ob)"/>
    <ellipse cx="34" cy="26" rx="16" ry="10" fill="#fff" opacity=".55" transform="rotate(-28 34 26)"/>
    <circle cx="24" cy="40" r="3.5" fill="#fff" opacity=".7"/>
  </svg>`;
}

window.hogarHTML = function(){
  const m=momentoDelDia(), oscuro=(m==="noche"||m==="atardecer");
  const f=new Date().toLocaleDateString("es",{weekday:"long",day:"numeric",month:"long"});
  const disp=disponibles(), meta=S.metas.filter(x=>!x.canjeada).sort((a,b)=>a.costo-b.costo)[0];
  const pct=meta?Math.min(100,disp/meta.costo*100):100;
  const pend=S.tareas.filter(t=>!tareaHecha(t));
  const porCaducar=S.nevera.filter(i=>{const d=diasHasta(i.caduca);return d!==null&&d<=3}).sort((a,b)=>a.caduca.localeCompare(b.caduca));
  const frases=S.frases.filter(x=>x.texto), fr=frases.length?frases[new Date().getDate()%frases.length]:null;
  const c=typeof citaActual==="function"?citaActual():null, dc=c?diasHasta(S.citaFecha):null;
  const citaEstado=!c?"":c.res?"Plan listo ✨":c.Vale&&c.Achi?"¡A tirar los dados! 🎲":yo&&c[yo]?`Esperando a ${otra(yo)}…`:"Elige tu modo";
  const pedidosAmor=yo?amorHoy().filter(x=>x.de!==yo&&!x.atiende):[];
  const prox=S.eventos.filter(e=>diasHasta(e.fecha)>=0).sort((a,b)=>a.fecha.localeCompare(b.fecha))[0];
  const items=S.nevera.slice(0,6).map(i=>typeof emojiProducto==="function"?emojiProducto(i):"🥫");

  return `
  <section class="hogar t-${m} ${oscuro?"oscuro":""}" id="hogar">
    ${cieloHTML(m)}
    <div class="hh-txt">
      <small>${f}</small>
      <h1>${SALUDO[m]},<br><em>${yo?esc(yo):"amor"}</em></h1>
      <div class="hh-meta">${S.racha.dias?`<span>🔥 ${S.racha.dias} día${S.racha.dias>1?"s":""} seguidos</span>`:""}<span>💞 ${disp} puntitos juntas</span></div>
    </div>
    <div class="ventanas">${parejaSVG()}</div>
    ${window.CAicono?CAicono():""}
  </section>
  <button class="orbe ${pedidosAmor.length?"llama":""}" onclick="necesitoAmor()" aria-label="Necesito amor">
      <span class="anillo"></span><span class="anillo a2"></span>${corazonOrbe()}
    </button>
  <div class="orbe-txt"><b>Necesito amor</b><span>${yo?`Toca y ${otra(yo)} te dice algo bonito`:"Toca el corazón"}</span>
    ${yo?`<button class="ghost" onclick="editarMensajesAmor()">✏️ Mis mensajes para ${otra(yo)}</button>`:""}</div>

  ${pedidosAmor.length?`<div class="amor-llamada"><div class="latido">💗</div><div class="grow"><b>${esc(pedidosAmor[0].de)} necesita amor ahora</b><small>Le llegó: «${esc(pedidosAmor[0].mensaje)}»</small></div></div>
    <div class="row" style="gap:8px;margin:-4px 0 16px"><button class="grow" onclick="atenderAmor('${pedidosAmor[0].id}','abrazo')">🫂 Voy con un abrazo</button><button class="sec grow" onclick="atenderAmor('${pedidosAmor[0].id}','nota');setTimeout(()=>$('#nota')&&$('#nota').focus(),300)">💌 Notita</button></div>`:""}

  ${avisosHTML()}

  <div class="bento">
    ${c?`<button class="billete" onclick="ir('cita')">
      <div class="b-izq">
        <small>Noche de cita · admite 2</small>
        <div class="b-fecha"><em>${new Date(S.citaFecha+"T12:00").toLocaleDateString("es",{weekday:"long"})}</em> ${new Date(S.citaFecha+"T12:00").getDate()}</div>
        <div class="b-estado">${citaEstado}</div>
        <div class="b-modos">${["Vale","Achi"].map(p=>`<span class="${c[p]?"ok":""}">${p} ${c[p]?(c.res?modo(p==="Vale"?c.res.mV:c.res.mA)[1]:"✓"):"⏳"}</span>`).join("")}</div>
      </div>
      <div class="b-talon"><b>${dc===0?"HOY":dc}</b><small>${dc===0?"💘":dc===1?"día":"días"}</small></div>
    </button>`:""}

    ${window.CAtarjeta?CAtarjeta():""}

    <button class="b-nevera" onclick="ir('nevera')">
      <div class="mini-nevera"><div class="mn-c"><i></i>${items.slice(0,3).map(e=>`<span>${e}</span>`).join("")}</div><div class="mn-p"><i></i><span class="iman">💗</span></div></div>
      <div class="b-pie"><b>Nuestra nevera</b><small>${porCaducar.length?`<span class="alerta">${porCaducar.length} por caducar</span>`:`${S.nevera.length} cosas dentro`}</small></div>
    </button>

    <button class="b-anillo" onclick="ir('metas')">
      <div class="anillo-prog" style="--p:${pct}"><div><b>${disp}</b><small>${meta?`de ${meta.costo}`:"puntos"}</small></div></div>
      <div class="b-pie"><b>${meta?esc(meta.titulo):"¡Metas cumplidas!"}</b><small>Vale ${S.puntos.Vale||0} · Achi ${S.puntos.Achi||0}</small></div>
    </button>

    <div class="posit">
      <i class="cinta"></i>
      <h3>${pend.length?"Hoy toca":"¡Todo hecho!"}</h3>
      ${pend.length?pend.slice(0,3).map(t=>`<div class="pt"><button class="check" aria-label="Hecha" onclick="completarTarea('${t.id}')"></button><span class="grow">${esc(t.titulo)}</span><small>+${t.puntos}</small></div>`).join(""):`<div class="pt">Descansad, os lo habéis ganado 💤</div>`}
      ${pend.length?`<div class="pt-acc"><button class="ghost" onclick="modoEnfoque()">🎯 Enfoque</button><button class="ghost" onclick="rueda()">🎡 Rueda</button></div>`:""}
    </div>
  </div>

  ${animoHoyHTML()}

  ${fr?`<figure class="tinta"><span class="comillas">“</span><blockquote>${esc(fr.texto)}</blockquote><figcaption>— ${esc(fr.quien)} · frase del día</figcaption></figure>`:""}

  ${prox?`<div class="card" onclick="ir('calendario')" style="cursor:pointer"><div class="evento" style="border:0;padding:0"><span class="emo">${esc(prox.emoji||"📅")}</span><div class="grow"><div class="muted">Próximo plan</div><b>${esc(prox.titulo)}</b></div><div class="cuenta"><b>${diasHasta(prox.fecha)||"¡Hoy!"}</b>${diasHasta(prox.fecha)?"<small>días</small>":""}</div></div></div>`:""}
  ${new Date().getDay()===0?`<button class="aviso" style="width:100%;margin-bottom:14px" onclick="ir('resumen')"><span>✨</span><span class="grow">Es domingo: ¡mirad vuestro resumen de la semana!</span><span class="flecha">›</span></button>`:""}

  <div class="card"><h2>Notita de amor</h2>
    <div class="row"><input id="nota" placeholder="Escríbele algo bonito..."><button onclick="enviarNota()">Enviar</button></div>
    ${S.notas&&S.notas.length?`<div style="margin-top:10px">${S.notas.slice(0,3).map(n=>`<div class="item"><span class="grow">${esc(n.texto)}</span><span class="muted">${esc(n.de)}</span></div>`).join("")}</div>`:""}
    ${vocesHTML()}
  </div>
  <div class="grid2"><button class="tile" onclick="ir('juegos')"><span>🎲</span><b>Juegos de pareja</b><small>${S.rondas.filter(r=>r.estado!=="cerrada").length?"¡Tienen una ronda en juego!":"¿Cuánto os conocéis?"}</small></button><button class="tile" onclick="ruletaCena()"><span>🍽️</span><b>¿Qué cenamos?</b><small>Con lo que hay</small></button></div>`;
};

/* ---------- Profundidad: la escena se mueve un poco con el dedo o al inclinar el móvil ---------- */
(function(){
  let tx=0,ty=0,raf=0;
  function aplicar(){raf=0;const h=document.getElementById("hogar");if(!h)return;
    h.querySelectorAll(".capa").forEach(c=>{const p=+c.dataset.p||10;c.style.translate=`${tx*p}px ${ty*p}px`});
    const v=h.querySelector(".ventanas"); if(v) v.style.transform=`rotateY(${tx*4}deg) rotateX(${-ty*3}deg)`;}
  function mover(x,y){tx=Math.max(-1,Math.min(1,x));ty=Math.max(-1,Math.min(1,y));if(!raf)raf=requestAnimationFrame(aplicar)}
  addEventListener("pointermove",e=>{if(!document.getElementById("hogar"))return;mover(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)},{passive:true});
  addEventListener("deviceorientation",e=>{if(e.gamma==null||!document.getElementById("hogar"))return;mover(e.gamma/25,(e.beta-45)/25)},{passive:true});
})();

/* ---------- Estilos ---------- */
(function(){
  const l=document.createElement("link");l.rel="stylesheet";
  l.href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Caveat:wght@600;700&display=swap";
  document.head.appendChild(l);
  const st=document.createElement("style");st.textContent=`
.hogar{position:relative;margin:-16px -16px 0;height:540px;overflow:hidden;border-radius:0 0 40px 40px;isolation:isolate;color:#1e1528;perspective:900px}
.hogar.t-manana{background:linear-gradient(180deg,#ffe8d9 0%,#ffcfdc 45%,#d9ccff 100%)}
.hogar.t-dia{background:linear-gradient(180deg,#bfe4ff 0%,#e8e4ff 50%,#ffd6e4 100%)}
.hogar.t-atardecer{background:linear-gradient(180deg,#ff9a8b 0%,#f0508c 48%,#6d4bd8 100%);color:#fff}
.hogar.t-noche{background:radial-gradient(120% 80% at 70% 0%,#4a2d7a 0%,#2a1840 45%,#160f22 100%);color:#fff}
.hogar .capa{position:absolute;transition:translate .25s ease-out;will-change:translate}
.hogar .cielo{inset:0}
.estrella{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:titila 3s ease-in-out infinite}
@keyframes titila{50%{opacity:.25}}
.astro{position:absolute;border-radius:50%}
.astro.sol{width:150px;height:150px;right:-30px;top:-20px;background:radial-gradient(circle,#fff6d8 0%,#ffd98a 40%,#ffb37a00 70%)}
.astro.sol-bajo{width:220px;height:220px;right:-50px;top:90px;background:radial-gradient(circle,#fff1c4 0%,#ffb37a 35%,#ff7a8a00 70%)}
.astro.luna{width:70px;height:70px;right:34px;top:34px;background:radial-gradient(circle at 35% 35%,#fffaf0,#e9dcff 60%,#cbb8f5);box-shadow:0 0 40px #e9dcff88,0 0 120px #b69cff55}
.astro.luna::after{content:"";position:absolute;width:14px;height:14px;border-radius:50%;background:#d9c9f5;left:40px;top:18px;box-shadow:-22px 22px 0 -3px #ddd0f7}
.nube{height:46px;border-radius:999px;background:#ffffffb0;filter:blur(1px)}
.nube::before,.nube::after{content:"";position:absolute;background:inherit;border-radius:50%}
.nube.n1{width:120px;left:-30px;top:150px;animation:deriva 26s linear infinite alternate}.nube.n1::before{width:56px;height:56px;left:22px;top:-26px}.nube.n1::after{width:40px;height:40px;left:62px;top:-16px}
.nube.n2{width:90px;right:-10px;top:250px;opacity:.7;animation:deriva 32s linear infinite alternate-reverse}.nube.n2::before{width:44px;height:44px;left:16px;top:-20px}
.t-noche .nube{opacity:.08}.t-atardecer .nube{background:#ffd6c9a0}
@keyframes deriva{to{transform:translateX(60px)}}
.blob{border-radius:50%;filter:blur(40px);opacity:.65;mix-blend-mode:soft-light}
.blob.b1{width:260px;height:260px;left:-80px;top:260px;background:#ff7a8a}
.blob.b2{width:240px;height:240px;right:-90px;top:60px;background:#7c5cff}
.destellos{inset:0;pointer-events:none}
.destellos i{position:absolute;font-style:normal;color:#fff;font-size:14px;text-shadow:0 0 10px #fff;animation:brilla 2.8s ease-in-out infinite}
.destellos i:nth-child(1){left:12%;top:36%}.destellos i:nth-child(2){left:86%;top:44%;animation-delay:.7s;font-size:10px}
.destellos i:nth-child(3){left:50%;top:30%;animation-delay:1.4s;font-size:9px}.destellos i:nth-child(4){left:28%;top:86%;animation-delay:2s}
@keyframes brilla{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}
.colina{position:absolute;left:-10%;right:-10%;bottom:-120px;height:220px;border-radius:50% 50% 0 0;background:linear-gradient(180deg,#ffffff70,#ffffff20);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.t-noche .colina{background:linear-gradient(180deg,#ffffff14,#ffffff05)}
.grano{position:absolute;inset:0;pointer-events:none;opacity:.22;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.hh-txt{position:relative;z-index:2;padding:26px 24px 0}
.hh-txt small{font-size:.7rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;opacity:.65}
.hh-txt h1{margin:6px 0 8px;font:400 2.75rem/.95 "Instrument Serif",Georgia,serif;letter-spacing:-.02em}
.hh-txt h1 em{font-style:italic;background:linear-gradient(90deg,#f0508c,#7c5cff);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:1.18em;padding-right:6px}
.oscuro .hh-txt h1 em{background:linear-gradient(90deg,#ffd1dc,#fff,#d9ccff);-webkit-background-clip:text;background-clip:text}
.hh-meta{display:flex;gap:8px;flex-wrap:wrap}
.hh-meta span{font-size:.74rem;font-weight:700;padding:5px 10px;border-radius:999px;background:#ffffff8c;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.oscuro .hh-meta span{background:#ffffff1f}
.ventanas{position:relative;z-index:2;margin:18px 22px 0;transform-style:preserve-3d;transition:transform .3s ease-out}
.hogar .vivo{gap:14px}
.hogar .vivo .esc{border-radius:999px 999px 26px 26px;background:#fff;padding:7px;box-shadow:0 22px 40px #1e152840,0 2px 0 #ffffff inset;overflow:visible}
.hogar .vivo .esc:nth-child(1){transform:rotate(-2.5deg) translateY(4px)}.hogar .vivo .esc:nth-child(2){transform:rotate(2deg)}
.hogar .vivo .esc svg{border-radius:999px 999px 20px 20px;aspect-ratio:240/290;object-fit:cover}
.hogar .vivo .lbl{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%) rotate(-3deg);white-space:nowrap;background:#1e1528;color:#fff;font:700 1.05rem "Caveat",cursive;padding:3px 12px 4px;border-radius:10px;box-shadow:0 6px 14px #1e152840;letter-spacing:.01em}
.hogar .vivo .esc:nth-child(2) .lbl{transform:translateX(-50%) rotate(2.5deg);background:#fff;color:#1e1528}
.orbe{position:relative;z-index:3;display:block;margin:-62px auto 0;width:112px;height:104px;padding:0;background:none;box-shadow:none;border-radius:50%;-webkit-tap-highlight-color:transparent}
.orbe-svg{position:relative;width:100%;height:100%;filter:drop-shadow(0 14px 18px #9b3fd666);animation:late 1.6s ease-in-out infinite}
@keyframes late{0%,100%{transform:scale(1)}12%{transform:scale(1.08)}24%{transform:scale(.98)}36%{transform:scale(1.05)}}
.orbe .anillo{position:absolute;left:50%;top:50%;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:2px solid #ffffffaa;animation:onda 2.4s ease-out infinite}
.orbe .anillo.a2{animation-delay:1.2s}
@keyframes onda{from{transform:scale(.7);opacity:.9}to{transform:scale(1.9);opacity:0}}
.orbe:active .orbe-svg{transform:scale(.9)}
.orbe.llama .orbe-svg{animation-duration:.8s}
.orbe-txt{text-align:center;margin:6px 0 18px}
.orbe-txt b{display:block;font:400 1.7rem/1 "Instrument Serif",Georgia,serif;font-style:italic;color:var(--ink)}
.orbe-txt span{display:block;font-size:.78rem;color:var(--muted);margin-top:4px}
.orbe-txt .ghost{font-size:.76rem;margin-top:2px}
.amor-llamada{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:22px;margin-bottom:12px;color:#fff;background:linear-gradient(120deg,#f0508c,#7c5cff);box-shadow:0 14px 30px #f0508c44}
.amor-llamada small{display:block;opacity:.85;font-size:.8rem}.amor-llamada .latido{font-size:2rem;animation:late 1s infinite}
.bento{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
.bento>button,.bento>div{border-radius:26px;text-align:left;box-shadow:0 10px 30px #2a173f14;border:0}
.billete{grid-column:1/-1;display:flex;padding:0;overflow:hidden;color:#fff;background:#1e1528;position:relative}
.billete::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 140% at 0% 0%,#f0508c66,transparent 60%),radial-gradient(80% 120% at 100% 100%,#7c5cff66,transparent 60%)}
.b-izq{position:relative;flex:1;padding:18px 18px 16px}
.b-izq small{font-size:.66rem;letter-spacing:.2em;text-transform:uppercase;opacity:.7;font-weight:700}
.b-fecha{font:400 2.2rem/1 "Instrument Serif",Georgia,serif;margin:6px 0 4px}.b-fecha em{text-transform:capitalize}
.b-estado{font-size:.82rem;font-weight:600;opacity:.9}
.b-modos{display:flex;gap:6px;margin-top:10px}.b-modos span{font-size:.72rem;font-weight:700;padding:4px 9px;border-radius:999px;background:#ffffff14;border:1px dashed #ffffff40}
.b-modos span.ok{background:#ffffff26;border-style:solid;border-color:#ffffff55}
.b-talon{position:relative;width:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:2px dashed #ffffff40;background:linear-gradient(160deg,#ff7a8a,#f0508c 50%,#7c5cff)}
.b-talon::before,.b-talon::after{content:"";position:absolute;left:-12px;width:22px;height:22px;border-radius:50%;background:var(--bg)}
.b-talon::before{top:-11px}.b-talon::after{bottom:-11px}
.b-talon b{font:600 2.4rem/1 Fredoka,system-ui}.b-talon small{font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.b-nevera,.b-anillo{background:#fff;color:var(--ink);padding:14px;display:flex;flex-direction:column;gap:10px;min-height:196px}
.b-nevera{background:linear-gradient(170deg,#f1f6fa,#dde7ef)}
.b-pie b{display:block;font-size:.95rem;letter-spacing:-.01em}.b-pie small{color:var(--muted);font-size:.74rem;font-weight:600}
.b-pie .alerta{color:#e5484d}
.mini-nevera{flex:1;display:grid;grid-template-columns:1.3fr 1fr;gap:3px;padding:6px;border-radius:16px;background:linear-gradient(180deg,#fff,#e7eef4);box-shadow:inset 0 0 0 1px #d5e0e9,0 10px 18px #9fb3c455;transform:perspective(400px) rotateY(-8deg)}
.mn-c,.mn-p{position:relative;border-radius:10px;background:linear-gradient(180deg,#fbfdff,#eef3f7);box-shadow:inset 0 0 0 1px #dde6ee}
.mn-c{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:2px;font-size:1.2rem;background:linear-gradient(180deg,#fff9e6,#eef3f7);box-shadow:inset 0 0 18px #fff3c4}
.mn-c i,.mn-p i{position:absolute;top:30%;width:3px;height:26px;border-radius:3px;background:#b9c7d3}
.mn-c i{right:4px}.mn-p i{left:4px}
.iman{position:absolute;right:8px;top:12px;font-size:.9rem;transform:rotate(12deg)}
.anillo-prog{flex:1;display:grid;place-items:center}
.anillo-prog>div{width:112px;height:112px;border-radius:50%;display:grid;place-content:center;text-align:center;
  background:radial-gradient(closest-side,#fff 78%,transparent 79% 100%),conic-gradient(from -90deg,#ff7a8a,#f0508c calc(var(--p)*.5%),#7c5cff calc(var(--p)*1%),#f1ecf5 0)}
.anillo-prog b{font:600 2rem/1 Fredoka,system-ui;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.anillo-prog small{font-size:.7rem;color:var(--muted);font-weight:700}
.posit{grid-column:1/-1;position:relative;padding:22px 18px 14px;background:linear-gradient(180deg,#fff7c9,#ffef9e);color:#3d3320;transform:rotate(-.8deg);
  box-shadow:0 18px 26px -12px #8a6d0055,0 1px 0 #fff inset!important;border-radius:6px 6px 26px 6px!important}
.posit .cinta{position:absolute;left:50%;top:-10px;width:90px;height:22px;transform:translateX(-50%) rotate(2deg);background:#ffffff99;box-shadow:0 1px 3px #0001;backdrop-filter:blur(2px)}
.posit h3{margin:0 0 6px;font:700 1.7rem/1 "Caveat",cursive;color:var(--posit-h,#c2367a)}
.pt{display:flex;align-items:center;gap:10px;padding:7px 0;font:600 1.3rem/1.1 "Caveat",cursive;border-bottom:1px dashed #d8c56f}
.pt:last-of-type{border-bottom:0}.pt small{font:700 .75rem "Plus Jakarta Sans",system-ui;color:#a08420}
.posit .check{width:26px;height:26px;border:2px solid #c2a83c;background:#fffbe3}
.pt-acc{display:flex;gap:4px;justify-content:flex-end}.pt-acc .ghost{color:#8a6d00;font-size:.78rem}
.tinta{position:relative;margin:0 0 14px;padding:26px 22px 20px;border-radius:26px;background:#1e1528;color:#fff;overflow:hidden}
.tinta::after{content:"";position:absolute;inset:0;opacity:.25;mix-blend-mode:overlay;background-image:inherit}
.tinta .comillas{position:absolute;right:18px;top:-6px;font:400 9rem/1 "Instrument Serif",serif;color:#f0508c;opacity:.5}
.tinta blockquote{margin:0;font:italic 400 1.75rem/1.12 "Instrument Serif",Georgia,serif;position:relative}
.tinta figcaption{margin-top:12px;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:.6}
#app.entra .hogar .ventanas{animation:entraV .9s cubic-bezier(.2,.9,.3,1.2) both}
#app.entra .orbe{animation:entraO 1s .35s cubic-bezier(.2,1.4,.4,1) both}
@keyframes entraV{from{opacity:0;transform:translateY(40px) scale(.92)}}
@keyframes entraO{from{opacity:0;transform:scale(.3)}}
body:has(.hogar.t-manana) header{background:#ffe8d9e6!important}
body:has(.hogar.t-dia) header{background:#bfe4ffe6!important}
body:has(.hogar.t-atardecer) header{background:#ff9a8be6!important}
body:has(.hogar.t-noche) header{background:#3d2562e6!important}
body:has(.hogar.oscuro) header h1{background:linear-gradient(90deg,#fff,#ffd1dc);-webkit-background-clip:text;background-clip:text}
body:has(.hogar.oscuro) header h1 small{color:#ffffffcc;-webkit-text-fill-color:#ffffffcc}
/* Al atardecer el cielo es claro arriba: el nombre va en granate para que se lea */
body:has(.hogar.t-atardecer) header h1{background:linear-gradient(90deg,#5a1030,#7a1c4c);-webkit-background-clip:text;background-clip:text}
body:has(.hogar.t-atardecer) header h1 small{color:#5a1030;-webkit-text-fill-color:#5a1030}
body:has(.hogar) header{border-bottom-color:transparent;box-shadow:none}
@media (prefers-reduced-motion:reduce){.hogar *,.orbe *{animation:none!important}}
`;document.head.appendChild(st);
})();
