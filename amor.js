/* =====================================================================
   Vachi · Botón "Necesito amor"
   Quien lo pulsa recibe al momento un mensaje de amor escrito por la otra,
   y a la otra le llega el aviso de que su pareja necesita amor.
   ===================================================================== */
window.V = window.V || {};

(function(){
  const base = window.EXTRAS_INICIAL;
  window.EXTRAS_INICIAL = () => ({
    ...base(),
    amor: {Vale: [], Achi: []},   // mensajes que cada una escribe PARA la otra
    pedidosAmor: []               // {id, de, ts, mensaje, atiende}
  });
})();

// Por defecto, por si la otra aún no ha escrito los suyos
const AMOR_DEFECTO = [
  "Eres mi persona favorita en todo el mundo 💕",
  "Lo estás haciendo mucho mejor de lo que crees",
  "Me encanta tu risa, aunque a veces suenes como aviota 🕊️",
  "Estoy orgullosa de ti, siempre",
  "Te elijo hoy y todos los días",
  "Respira hondo. Estoy contigo, pase lo que pase 🫂",
  "Gracias por ser mi casa",
  "Eres preciosa, por dentro y por fuera",
  "Abrazo virtual de 10 segundos: empieza… ¡ya! 🤗",
  "Contigo hasta lo aburrido es divertido",
  "No tienes que poder con todo hoy. Yo te ayudo",
  "Pienso en ti más de lo que te imaginas 💭"
];

function mensajesDe(p){ const m=((S.amor||{})[p]||[]).filter(Boolean); return m.length?m:AMOR_DEFECTO; }
const amorHoy = () => (S.pedidosAmor||[]).filter(x=>Date.now()-x.ts<12*3600e3);

window.amorHTML = function(){
  const pend = yo ? amorHoy().filter(x=>x.de!==yo&&!x.atiende) : [];
  const propios = yo ? ((S.amor||{})[yo]||[]).length : 0;
  return `
  ${pend.length?`<div class="card amor-alerta"><div class="latido">💗</div><div class="grow"><b>${esc(pend[0].de)} necesita amor ahora</b><div class="muted">Le llegó tu mensaje: «${esc(pend[0].mensaje)}»</div></div></div>
    <div class="row" style="gap:8px;margin:-6px 0 14px"><button class="grow" onclick="atenderAmor('${pend[0].id}','abrazo')">🫂 Voy con un abrazo</button><button class="sec grow" onclick="atenderAmor('${pend[0].id}','nota');setTimeout(()=>$('#nota')&&$('#nota').focus(),300)">💌 Notita</button></div>`:""}
  <button class="boton-amor" onclick="necesitoAmor()">
    <span class="corazones"><i>💗</i><i>💕</i><i>💖</i></span>
    <b>Necesito amor</b><small>${yo?`Un mensaje de ${otra(yo)} al momento`:"Toca y recibe un mensajito"}</small>
  </button>
  ${yo?`<button class="ghost" style="display:block;margin:-6px auto 14px;font-size:.8rem" onclick="editarMensajesAmor()">✏️ Mis mensajes para ${otra(yo)} (${propios||"usa los de Vachi"})</button>`:""}`;
};

window.necesitoAmor = function(){
  if(!yo){elegirPersona();return}
  const lista = mensajesDe(otra(yo));
  const ultimos = amorHoy().filter(x=>x.de===yo).map(x=>x.mensaje);
  const pool = lista.filter(m=>!ultimos.includes(m));
  const msg = (pool.length?pool:lista)[Math.floor(Math.random()*(pool.length||lista.length))];
  S.pedidosAmor = (S.pedidosAmor||[]).filter(x=>Date.now()-x.ts<7*86400e3);
  S.pedidosAmor.unshift({id:uid(), de:yo, ts:Date.now(), mensaje:msg, atiende:null});
  if(navigator.vibrate) navigator.vibrate([40,80,40]);
  abrir(`<div class="carta-amor">
      <div class="flotan">${["💗","💕","💖","💞","💓"].map((c,i)=>`<i style="left:${10+i*20}%;animation-delay:${i*.25}s">${c}</i>`).join("")}</div>
      <small>De ${otra(yo)} para ti</small>
      <div class="msg">${esc(msg)}</div>
      <div class="firma">— ${otra(yo)} 💕</div>
      <div class="muted" style="color:#ffffffbb;margin-top:14px">Ya le avisé de que necesitas amor</div>
      <button style="margin-top:16px;background:#fff;color:#f0508c" onclick="cerrar()">Gracias 🥹</button>
    </div>`);
  confeti(); guardar();
};

window.atenderAmor = function(id, como){
  const p=(S.pedidosAmor||[]).find(x=>x.id===id); if(!p||p.atiende)return;
  p.atiende=yo; p.como=como;
  darPuntos(yo,5,`Dio amor a ${p.de} 💗`,"nota");
  toast(como==="abrazo"?"🫂 ¡Corre a abrazarla! +5":"💌 Escríbele algo bonito abajo +5",2600);
  guardar();
};

window.editarMensajesAmor = function(){
  if(!yo){elegirPersona();return}
  S.amor=S.amor||{Vale:[],Achi:[]}; S.amor[yo]=S.amor[yo]||[];
  const lista=S.amor[yo];
  abrir(`<h3>💌 Mensajes para ${otra(yo)}</h3>
    <div class="muted" style="margin-bottom:10px">Cuando ${otra(yo)} pulse «Necesito amor», le saldrá uno de estos al azar. ${lista.length?"":"Mientras no escribas ninguno, usa los de Vachi."}</div>
    <div id="listaAmor">${lista.map((m,i)=>`<div class="item"><span class="grow">${esc(m)}</span><button class="ghost" onclick="S.amor[yo].splice(${i},1);guardar();editarMensajesAmor()">✕</button></div>`).join("")}</div>
    <div class="row" style="margin-top:10px"><input id="nuevoAmor" placeholder="Ej: Eres mi lugar favorito"><button onclick="const v=$('#nuevoAmor').value.trim();if(v){S.amor[yo].push(v);guardar();editarMensajesAmor()}">Añadir</button></div>
    <button class="sec" style="width:100%;margin-top:14px" onclick="cerrar()">Listo</button>`);
};

/* Aviso arriba en Inicio y en el resto de la app */
(function(){
  const base=window.avisosSuaves;
  window.avisosSuaves=function(){
    const a=base();
    if(yo){ const p=amorHoy().find(x=>x.de!==yo&&!x.atiende);
      if(p && vista!=="inicio") a.unshift(["💗",`${p.de} necesita amor ahora`,"ir('inicio')"]); }
    return a;
  };
})();

/* Estilos */
(function(){const st=document.createElement("style");st.textContent=`
.boton-amor{width:100%;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:2px;padding:20px 16px 18px;margin-bottom:14px;border-radius:24px;
  background:radial-gradient(120% 140% at 50% 0%,#ff9aa8 0%,#f0508c 45%,#7c5cff 100%);box-shadow:0 14px 34px #f0508c55,inset 0 1px 0 #ffffff55}
.boton-amor b{font:600 1.35rem Fredoka,system-ui;letter-spacing:-.01em}
.boton-amor small{font-size:.8rem;opacity:.9;font-weight:600}
.boton-amor .corazones{font-size:1.9rem;height:2.1rem;position:relative;width:100px}
.boton-amor .corazones i{font-style:normal;position:absolute;left:50%;top:0;transform:translateX(-50%);animation:pulso 1.4s ease-in-out infinite}
.boton-amor .corazones i:nth-child(2){left:20%;font-size:1.1rem;top:10px;animation-delay:.3s}
.boton-amor .corazones i:nth-child(3){left:80%;font-size:1.1rem;top:10px;animation-delay:.6s}
@keyframes pulso{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.18)}}
.boton-amor:active{transform:scale(.97)}
.amor-alerta{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#fff0f5,#f1edff);border-color:#f7c6d8}
.amor-alerta .latido{font-size:2rem;animation:latido 1s infinite}
.carta-amor{position:relative;overflow:hidden;margin:-22px;padding:34px 22px 22px;text-align:center;color:#fff;border-radius:22px;
  background:radial-gradient(130% 120% at 50% 0%,#ff9aa8,#f0508c 50%,#7c5cff)}
.carta-amor small{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;opacity:.85;font-weight:700}
.carta-amor .msg{font:italic 400 2rem/1.1 "Instrument Serif",Georgia,serif;margin:14px 0 8px;animation:aparece .7s cubic-bezier(.2,.9,.3,1.3)}
.carta-amor .firma{font-weight:700;opacity:.9}
.carta-amor .flotan i{position:absolute;bottom:-30px;font-style:normal;font-size:1.4rem;opacity:.8;animation:sube-amor 3.2s ease-in infinite}
@keyframes sube-amor{to{transform:translateY(-420px) rotate(20deg);opacity:0}}
.mini-tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}
.mini-tiles .tile{min-height:0}
.tile-nevera{background:linear-gradient(160deg,#eef4f8,#dfe8ef)}
.hoy-tarea{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f3eff6}.hoy-tarea:last-child{border-bottom:0}
.check{width:30px;height:30px;padding:0;border-radius:50%;background:#fff;border:2px solid #e6dced;box-shadow:none;flex:none}
`;document.head.appendChild(st)})();
