/* =========================================================
   Nevera 3D de Vachi
   Hecha con CSS 3D (sin librerías): funciona fluida en iPhone y Android.
   - Toca la manilla o la puerta para abrir / cerrar.
   - Arrastra para girar la nevera y verla desde un lado.
   - Toca un producto para sacarlo y mirarlo.
   ========================================================= */
(function(){
const css = `
.escena{position:relative;height:570px;perspective:1100px;perspective-origin:50% 35%;touch-action:pan-y;user-select:none;-webkit-user-select:none;overflow:hidden;margin:0 0 14px;border-radius:26px;
  background:radial-gradient(ellipse at 50% 10%,#ffffff 0%,#f6eef8 50%,#ebe1f1 100%);box-shadow:0 1px 2px #22172b0a,0 8px 24px #22172b0d;border:1px solid #f1ecf5}
.escena .suelo{position:absolute;left:0;right:0;bottom:0;height:118px;background:linear-gradient(#e6dbee,#d9cce6)}
.escena .zocalo{position:absolute;left:0;right:0;bottom:116px;height:3px;background:#cdbfdc}
.nv-esc{transition:transform .9s cubic-bezier(.3,.9,.3,1)}
.escena.abierta .nv-esc{transform:translateX(44px) scale(.8)}
.nv.anim{transition:transform .9s cubic-bezier(.3,.9,.3,1)}
.nv-esc{position:absolute;left:50%;top:40px;width:260px;height:470px;margin-left:-130px;transform-style:preserve-3d;transform-origin:50% 100%}
.nv{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .15s ease-out}
.nv *{transform-style:preserve-3d}
.sombra{position:absolute;left:-40px;right:-40px;bottom:-22px;height:44px;border-radius:50%;background:radial-gradient(ellipse,#3a244055,transparent 70%);transform:translateZ(-75px) rotateX(90deg) translateZ(-1px);}
.cara-ext{position:absolute;background:linear-gradient(90deg,#c9ccd3,#eef0f3 40%,#d5d8de 70%,#b9bdc5);}
.lado-i{left:0;top:0;width:150px;height:470px;transform-origin:left center;transform:rotateY(90deg)}
.lado-d{left:260px;top:0;width:150px;height:470px;transform-origin:left center;transform:rotateY(90deg)}
.lado-d.cara-ext{background:linear-gradient(90deg,#b4b8c0,#dfe2e7 50%,#c3c7ce)}
.techo{left:0;top:0;width:260px;height:150px;transform-origin:top center;transform:rotateX(-90deg);background:linear-gradient(#d9dce1,#f1f2f5)}
.base{left:0;top:470px;width:260px;height:150px;transform-origin:top center;transform:rotateX(-90deg);background:#9ea3ab}
.trasera{left:0;top:0;width:260px;height:470px;transform:translateZ(-150px);background:#aeb2ba}
/* interior */
.int{position:absolute;background:#f6f8fb}
.int-fondo{left:8px;top:8px;width:244px;height:454px;transform:translateZ(-140px);
  background:linear-gradient(180deg,#ffffff 0%,#eef3f8 60%,#e4ebf2 100%);box-shadow:inset 0 0 40px #b8c6d655}
.int-i{left:8px;top:8px;width:140px;height:454px;transform-origin:left center;transform:rotateY(90deg);background:linear-gradient(90deg,#e9eef4,#fbfcfe)}
.int-d{left:252px;top:8px;width:140px;height:454px;transform-origin:left center;transform:rotateY(90deg);background:linear-gradient(90deg,#dde4ec,#f4f7fa)}
.int-t{left:8px;top:8px;width:244px;height:140px;transform-origin:top center;transform:rotateX(-90deg);background:#fff}
.int-b{left:8px;top:462px;width:244px;height:140px;transform-origin:top center;transform:rotateX(-90deg);background:#e3e9f0}
.marco{position:absolute;left:0;top:0;width:260px;height:470px;pointer-events:none;
  border:8px solid #e9ebef;border-radius:6px;box-sizing:border-box;background:transparent;transform:translateZ(0.5px)}
.divisor{position:absolute;left:0;width:260px;height:150px;top:150px;transform-origin:top center;transform:rotateX(-90deg);
  background:linear-gradient(#d4d8de,#f3f4f6);}
.divisor-f{position:absolute;left:0;top:144px;width:260px;height:14px;background:linear-gradient(#e9ebef,#cfd3d9);transform:translateZ(0.6px)}
.luz{position:absolute;left:60px;top:9px;width:140px;height:6px;border-radius:4px;background:#fff;transform:translateZ(-60px) rotateX(-90deg);box-shadow:0 0 30px 14px #fffbe6;opacity:0;transition:opacity .4s}
.luz.c{top:159px}
.abierta-n .luz.n,.abierta-c .luz.c{opacity:1}
.resplandor{position:absolute;left:8px;width:244px;pointer-events:none;transform:translateZ(-139px);opacity:0;transition:opacity .5s;
  background:radial-gradient(ellipse at 50% 0%,#fffbe0cc,transparent 70%)}
.resplandor.n{top:158px;height:300px}.resplandor.c{top:8px;height:136px}
.abierta-n .resplandor.n,.abierta-c .resplandor.c{opacity:1}
/* estantes de cristal */
.estante{position:absolute;left:8px;width:244px;height:138px;transform-origin:top center;transform:translateZ(-2px) rotateX(-90deg);
  background:linear-gradient(#cfe8f6aa,#e9f6fdcc);border-top:3px solid #ffffffee;box-shadow:0 0 0 1px #a9cbe055}
.estante-borde{position:absolute;left:8px;width:244px;height:4px;background:linear-gradient(#ffffff,#b5d6ea);transform:translateZ(-1px)}
.cajon{position:absolute;left:14px;width:232px;height:62px;transform:translateZ(-8px);border-radius:0 0 10px 10px;
  background:linear-gradient(#dff1f9cc,#bfe0efcc);border:2px solid #ffffffcc;box-shadow:inset 0 6px 12px #ffffff99}
.cajon-tit{position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:9px;font-weight:700;color:#6b8aa0;letter-spacing:1px}
/* productos */
.fila{position:absolute;left:12px;width:236px;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;gap:2px;height:52px}
.prod{position:relative;font-size:32px;line-height:1;cursor:pointer;transition:transform .45s cubic-bezier(.2,.9,.3,1.3),filter .3s;filter:drop-shadow(0 4px 3px #0003);padding:0 1px}
.prod:hover{transform:translateZ(10px) translateY(-4px)}
.prod .pe{display:inline-block;transform-origin:50% 90%;animation:nv-respira 3.4s ease-in-out infinite;animation-delay:calc(var(--pi,0) * -.37s)}
@keyframes nv-respira{50%{transform:translateY(-1.5px) scale(1.04,.98)}}
.prod.warn .pe{animation:nv-respira 3.4s ease-in-out infinite,nv-nervio 3s ease-in-out infinite;animation-delay:calc(var(--pi,0) * -.37s),calc(var(--pi,0) * -.5s)}
@keyframes nv-nervio{0%,86%,100%{rotate:0deg}89%{rotate:-7deg}93%{rotate:7deg}96%{rotate:-4deg}}
.prod.bad .pe{filter:saturate(.75) hue-rotate(-12deg)}
.nv-olor{position:absolute;left:50%;top:-10px;font-style:normal;font-size:12px;color:#7cb342;font-weight:900;pointer-events:none;animation:nv-olor 2.2s ease-in infinite}
@keyframes nv-olor{0%{opacity:0;transform:translate(-50%,6px) scaleX(.8)}30%{opacity:.9}100%{opacity:0;transform:translate(-30%,-12px) scaleX(1.2)}}
.prod.nv-boing .pe{animation:nv-boing .6s cubic-bezier(.3,1.6,.5,1)}
@keyframes nv-boing{0%{transform:scale(1)}25%{transform:scale(1.35,.75) translateY(3px)}50%{transform:scale(.85,1.2) translateY(-8px) rotate(-6deg)}75%{transform:scale(1.08,.95)}100%{transform:none}}
.abierta-n .prod,.abierta-c .prod{animation:nv-salta .6s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(.25s + var(--pi,0) * .035s)}
@keyframes nv-salta{from{opacity:0;transform:translateY(14px) scale(.4)}}
#app.quieto .prod{animation-delay:-60s!important}
@media (prefers-reduced-motion:reduce){.prod .pe,.nv-olor,.abierta-n .prod,.abierta-c .prod{animation:none!important}}
.prod .sem{position:absolute;right:-1px;top:-2px;width:9px;height:9px;border-radius:50%;border:1.5px solid #fff}
.prod .sem.ok{background:#3fbf7f}.prod .sem.warn{background:#ffbf3c}.prod .sem.bad{background:#ff5c5c;animation:nv-latido 1s infinite}
@keyframes nv-latido{50%{transform:scale(1.35)}}
.prod.sacando{transform:translateZ(260px) translateY(-30px) scale(1.4)!important;filter:drop-shadow(0 20px 14px #0004);z-index:9}
.mas{font-size:12px;font-weight:800;color:#6b8aa0;background:#fff;border-radius:10px;padding:2px 6px;align-self:center}
/* puertas */
.puerta{position:absolute;left:0;width:260px;transform-origin:left center;transition:transform 1s cubic-bezier(.3,.9,.3,1);transform:translateZ(2px)}
.puerta.c{top:0;height:146px}
.puerta.n{top:152px;height:318px}
.abierta-c .puerta.c,.abierta-n .puerta.n{transform:translateZ(2px) rotateY(-112deg)}
.puerta .cara{transform-style:flat!important;position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:8px}
.puerta .frente{background:linear-gradient(100deg,#d7dade 0%,#f7f8fa 28%,#e4e6ea 46%,#fbfbfc 62%,#d2d5da 100%);
  box-shadow:inset 0 0 0 1px #ffffffaa,inset 0 -3px 6px #0001;cursor:pointer}
.puerta .frente::after{content:"";position:absolute;inset:0;border-radius:8px;background:repeating-linear-gradient(90deg,#ffffff00 0 2px,#ffffff10 2px 3px)}
.manilla{position:absolute;right:16px;width:12px;border-radius:6px;background:linear-gradient(90deg,#8c9199,#f3f4f6 45%,#a3a8b0);
  box-shadow:-3px 2px 5px #0003;transform:translateZ(14px)}
.puerta.c .manilla{bottom:14px;height:70px}.puerta.n .manilla{top:14px;height:130px}
.canto{position:absolute;top:0;left:260px;width:30px;height:100%;transform-origin:left center;transform:rotateY(90deg);background:linear-gradient(90deg,#c8ccd2,#e9ebee)}
.puerta .dentro{transform:rotateY(180deg);background:linear-gradient(90deg,#eef2f6,#fafbfd);border:6px solid #d9dfe7;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-around;padding:6px 10px}
.balda{position:relative;height:52px;display:flex;align-items:flex-end;justify-content:center;gap:2px;border-bottom:16px solid #cfe5f2cc;border-radius:0 0 6px 6px;box-shadow:0 3px 0 #b5d2e2}
.balda .prod{font-size:26px;transform:translateY(12px)}
/* imanes */
.iman{position:absolute;transform:translateZ(3px);font-size:11px;font-weight:700;color:#3a2440;pointer-events:auto}
.nota{left:28px;top:60px;width:108px;padding:10px 8px 8px;background:#fff59a;box-shadow:2px 4px 8px #0002;transform:translateZ(3px) rotate(-4deg);line-height:1.5;cursor:pointer}
.nota::before{content:"";position:absolute;top:-7px;left:44px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff9cc0,#e0457f)}
.corazon{left:30px;top:34px;padding:6px 10px;border-radius:14px;background:linear-gradient(135deg,#ff7aa8,#b49cff);color:#fff;box-shadow:2px 3px 6px #0003;transform:translateZ(3px) rotate(5deg)}
.foto{left:150px;top:180px;width:62px;height:70px;background:#fff;padding:5px 5px 14px;box-shadow:2px 4px 8px #0002;transform:translateZ(3px) rotate(6deg);text-align:center;font-size:30px;line-height:52px}
.foto span{display:block;background:linear-gradient(135deg,#ffd3e2,#ece6ff);height:50px}
.marca{position:absolute;left:0;right:0;bottom:10px;text-align:center;font:600 10px/1 -apple-system,sans-serif;letter-spacing:3px;color:#9aa0a8;transform:translateZ(3px)}
.pista{position:absolute;left:16px;right:16px;bottom:14px;text-align:center;color:#8b7f96;font-size:.76rem;font-weight:500}
.botones-nv{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px;z-index:2}
.botones-nv{left:12px;right:12px;flex-direction:row;justify-content:space-between}
.botones-nv button{padding:8px 12px;font-size:.8rem;background:#ffffffe6;color:#22172b;box-shadow:0 2px 8px #22172b14;border:1px solid #fff;backdrop-filter:blur(8px)}
.ficha{text-align:center}
.ficha .emo{font-size:84px;line-height:1.1;animation:sale .5s cubic-bezier(.2,.9,.3,1.4)}
@keyframes sale{from{transform:scale(.3) translateY(40px);opacity:0}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---- Emoji según el nombre del producto ---- */
const EMOJIS=[
 ["leche|milk|yogur|kefir","🥛"],["huevo","🥚"],["queso","🧀"],["mantequilla","🧈"],["jamon|jamón|pavo|embutido|chorizo|salame","🥓"],
 ["pollo","🍗"],["carne|filete|bistec|res|cerdo|vacuno","🥩"],["pescado|salmon|salmón|atun|atún|merluza","🐟"],["gamba|camaron|camarón|marisco","🦐"],
 ["manzana","🍎"],["pera","🍐"],["platano|plátano|banana","🍌"],["naranja|mandarina","🍊"],["limon|limón","🍋"],["uva","🍇"],["fresa|frutilla","🍓"],
 ["sandia|sandía","🍉"],["piña","🍍"],["palta|aguacate","🥑"],["tomate","🍅"],["zanahoria","🥕"],["lechuga|ensalada|espinaca|verdura","🥬"],["brocoli|brócoli","🥦"],
 ["pepino","🥒"],["pimiento|aji|ají","🫑"],["cebolla","🧅"],["ajo","🧄"],["papa|patata","🥔"],["choclo|maiz|maíz","🌽"],["champi|seta","🍄"],
 ["pan","🍞"],["arroz","🍚"],["pasta|fideo|espagueti","🍝"],["pizza","🍕"],["helado","🍨"],["hielo","🧊"],["chocolate","🍫"],["galleta","🍪"],["pastel|torta|tarta","🍰"],
 ["cerveza","🍺"],["vino","🍷"],["jugo|zumo","🧃"],["agua","💧"],["bebida|refresco|coca|soda","🥤"],["cafe|café","☕"],["te |té","🍵"],
 ["salsa|ketchup|mayonesa|mostaza","🥫"],["miel","🍯"],["mermelada","🍓"],["sopa|caldo","🍲"],["sushi","🍣"],["empanada","🥟"],["sandwich|sándwich","🥪"],
 ["fruta","🍎"],["congelad","🧊"],["sobras|tupper|comida","🍱"]];
window.emojiDe=function(nombre){const n=" "+(nombre||"").toLowerCase()+" ";for(const[re,e]of EMOJIS)if(new RegExp(re).test(n))return e;return "🍱"};

const esFrutaVerdura=n=>/manzana|pera|platano|plátano|banana|naranja|mandarina|limon|limón|uva|fresa|frutilla|sandia|piña|palta|aguacate|tomate|zanahoria|lechuga|espinaca|verdura|brocoli|brócoli|pepino|pimiento|cebolla|ajo|papa|patata|choclo|fruta|champi/i.test(n);
const esPuerta=n=>/leche|jugo|zumo|agua|bebida|refresco|coca|cerveza|vino|salsa|ketchup|mayonesa|mostaza|huevo|mantequilla|mermelada|soda/i.test(n);

let puertas={n:false,c:false}, giro={x:-4,y:-22}, arrastre=null;

function prodHTML(i,peq){
  const[s]=semaforo(i.caduca);
  const k = (window._nvPi = ((window._nvPi||0) + 1) % 40);
  return `<div class="prod ${s}" data-id="${i.id}" title="${esc(i.nombre)}" style="--pi:${k}" onpointerdown="this.classList.remove('nv-boing');void this.offsetWidth;this.classList.add('nv-boing')"><span class="pe">${emojiProducto(i)}</span>${s==="bad"?`<i class="nv-olor">〰</i>`:""}${s!=="none"?`<i class="sem ${s}"></i>`:""}</div>`;
}
function filaHTML(items,max,top){
  const vis=items.slice(0,items.length>max?max-1:max), resto=items.length-vis.length; // deja sitio para el "+N" sin salirse de la nevera
  return `<div class="fila" style="top:${top}px;transform:translateZ(-55px)">${vis.map(i=>prodHTML(i)).join("")}${resto>0?`<span class="mas">+${resto}</span>`:""}</div>`;
}

window.nevera3dHTML=function(){
  const az=(a,b)=>String(a.nombre||"").localeCompare(String(b.nombre||""),"es",{sensitivity:"base",numeric:true});
  const enNevera=S.nevera.filter(i=>i.lugar==="Nevera").sort(az), enCongelador=S.nevera.filter(i=>i.lugar==="Congelador").sort(az);
  const cajon=enNevera.filter(i=>esFrutaVerdura(i.nombre));
  const puerta=enNevera.filter(i=>!esFrutaVerdura(i.nombre)&&esPuerta(i.nombre));
  const estantes=enNevera.filter(i=>!cajon.includes(i)&&!puerta.includes(i));
  // si hay demasiadas cosas en la puerta, pasan a los estantes
  while(puerta.length>8) estantes.push(puerta.pop());
  const filas=[estantes.slice(0,5),estantes.slice(5,10),estantes.slice(10)];
  const faltan=S.compras.filter(c=>!c.hecho).length;
  const pronto=S.nevera.filter(i=>{const d=diasHasta(i.caduca);return d!==null&&d<=3}).length;
  const cls=(puertas.n?"abierta-n ":"")+(puertas.c?"abierta-c":"");
  return `
  <div class="escena ${puertas.n||puertas.c?"abierta":""}" id="escena">
    <div class="suelo"></div><div class="zocalo"></div>
    <div class="botones-nv">
      <button onclick="abrirPuerta('ambas')">${puertas.n||puertas.c?"Cerrar":"Abrir"} 🚪</button>
      <button onclick="editarProducto()">+ Meter</button>
    </div>
    <div class="nv-esc">
    <div class="nv ${cls}" id="nv" style="transform:rotateX(${giro.x}deg) rotateY(${giro.y}deg)">
      <div class="sombra"></div>
      <div class="cara-ext trasera"></div>
      <div class="cara-ext lado-i"></div><div class="cara-ext lado-d"></div>
      <div class="cara-ext techo"></div><div class="cara-ext base"></div>
      <div class="int int-fondo"></div><div class="int int-i"></div><div class="int int-d"></div><div class="int int-t"></div><div class="int int-b"></div>
      <div class="resplandor c"></div><div class="resplandor n"></div>
      <div class="luz c"></div><div class="luz n"></div>

      <!-- congelador -->
      ${filaHTML(enCongelador,5,88)}
      <div class="divisor"></div><div class="divisor-f"></div>

      <!-- nevera -->
      ${filaHTML(filas[0],5,204)}
      <div class="estante" style="top:258px"></div><div class="estante-borde" style="top:256px"></div>
      ${filaHTML(filas[1],5,284)}
      <div class="estante" style="top:338px"></div><div class="estante-borde" style="top:336px"></div>
      ${filaHTML(filas[2],5,362)}
      <div class="fila" style="top:404px;transform:translateZ(-50px)">${cajon.slice(0,cajon.length>6?5:6).map(i=>prodHTML(i)).join("")}${cajon.length>6?`<span class="mas">+${cajon.length-5}</span>`:""}</div>
      <div class="cajon" style="top:400px"><div class="cajon-tit">FRUTAS Y VERDURAS</div></div>
      <div class="marco"></div>

      <!-- puerta congelador -->
      <div class="puerta c" onclick="abrirPuerta('c',event)">
        <div class="cara frente"><div class="manilla"></div>
          <div class="iman corazon">Vale 💕 Achi</div>
        </div>
        <div class="cara dentro"><div class="balda" style="border-bottom-width:12px;height:40px">${enCongelador.slice(4,8).map(i=>prodHTML(i)).join("")}</div></div>
        <div class="canto"></div>
      </div>
      <!-- puerta nevera -->
      <div class="puerta n" onclick="abrirPuerta('n',event)">
        <div class="cara frente"><div class="manilla"></div>
          <div class="iman nota" onclick="event.stopPropagation();vista='compras';pintar()">🛒 Faltan ${faltan}<br>⏰ Usar pronto: ${pronto}<br><span style="font-weight:400">toca para ir a compras</span></div>
          <div class="iman foto"><span>👩‍❤️‍👩</span></div>
          <div class="marca">V A C H I</div>
        </div>
        <div class="cara dentro">
          <div class="balda">${puerta.slice(0,4).map(i=>prodHTML(i)).join("")}</div>
          <div class="balda">${puerta.slice(4,8).map(i=>prodHTML(i)).join("")}</div>
          <div class="balda" style="opacity:.6"></div>
        </div>
        <div class="canto"></div>
      </div>
    </div>
    </div>
    <div class="pista">Toca una puerta para abrirla · arrastra para girar · toca un producto para sacarlo</div>
  </div>`;
};

window.abrirPuerta=function(cual,ev){
  if(arrastre&&arrastre.movio) return;
  if(ev&&ev.target.closest(".prod")) return;
  if(cual==="ambas"){const a=!(puertas.n||puertas.c);puertas.n=a;puertas.c=a}
  else puertas[cual]=!puertas[cual];
  const nv=document.getElementById("nv"); if(!nv) return;
  nv.classList.toggle("abierta-n",puertas.n); nv.classList.toggle("abierta-c",puertas.c);
  document.getElementById("escena").classList.toggle("abierta",puertas.n||puertas.c);
  giro.y=(puertas.n||puertas.c)?8:-22; giro.x=-4;
  nv.classList.add("anim"); nv.style.transform=`rotateX(${giro.x}deg) rotateY(${giro.y}deg)`;
  setTimeout(()=>nv.classList.remove("anim"),950);
  const b=document.querySelector(".botones-nv button"); if(b) b.textContent=(puertas.n||puertas.c?"Cerrar":"Abrir")+" 🚪";
  if(navigator.vibrate) navigator.vibrate(12);
  if(puertas[cual]||cual==="ambas") sonidoPuerta();
};
function sonidoPuerta(){
  try{const a=window._ac=window._ac||new (window.AudioContext||window.webkitAudioContext)();
    const len=a.sampleRate*0.25,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*.25;
    const s=a.createBufferSource(),f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=700;s.buffer=b;s.connect(f);f.connect(a.destination);s.start();}catch(e){}
}

/* ---- Sacar un producto ---- */
window.sacarProducto=function(id,el){
  const i=S.nevera.find(x=>x.id===id); if(!i) return;
  if(el) el.classList.add("sacando"); if(navigator.vibrate) navigator.vibrate(15);
  setTimeout(()=>{
    const[s,t]=semaforo(i.caduca);
    const num=parseFloat(i.cantidad);
    abrir(`<div class="ficha"><div class="emo">${emojiProducto(i)}</div>
      <h3 style="margin:6px 0 2px">${esc(i.nombre)}</h3>
      <div class="muted">${esc(i.lugar)}${i.cantidad?" · "+esc(i.cantidad):""}</div>
      <div style="margin:10px 0"><span class="dot ${s}" style="display:inline-block;vertical-align:middle"></span> <b>${t}</b>${i.caduca?` <span class="muted">(${esc(i.caduca)})</span>`:""}</div>
      <div class="row wrap" style="justify-content:center">
        ${!isNaN(num)&&num>1?`<button onclick="usarUno('${i.id}')">Usé uno 😋</button>`:""}
        <button class="sec" onclick="cerrar();requiereComprar('${i.id}')">${quedaEnLista(i)?"Quitar de la lista ↩️":"Requiere comprar 🛒"}</button>
        <button class="sec" onclick="cerrar();seAcabo('${i.id}')">Se acabó 🔴</button>
        <button class="sec" onclick="cerrar();editarProducto('${i.id}')">Editar ✏️</button>
      </div>
      <button class="ghost" style="margin-top:8px" onclick="cerrar()">Devolver a la nevera</button></div>`);
    const d=document.getElementById("dlg");
    d.addEventListener("close",()=>el&&el.classList.remove("sacando"),{once:true});
  },380);
};
window.usarUno=function(id){
  const i=S.nevera.find(x=>x.id===id);
  const num=parseFloat(i.cantidad);
  i.cantidad=String(i.cantidad).replace(/[\d.]+/,String(num-1));
  if(typeof contarSalvada==="function") contarSalvada(i);
  cerrar(); toast(`😋 Quedan ${esc(i.cantidad)} de ${esc(i.nombre)}`); guardar();
};

/* ---- Girar arrastrando ---- */
document.addEventListener("pointerdown",e=>{
  const esc_=e.target.closest("#escena"); if(!esc_) return;
  arrastre={x:e.clientX,y:e.clientY,gx:giro.x,gy:giro.y,movio:false,prod:e.target.closest(".prod")};
});
document.addEventListener("pointermove",e=>{
  if(!arrastre) return;
  const dx=e.clientX-arrastre.x, dy=e.clientY-arrastre.y;
  if(Math.abs(dx)>6) arrastre.movio=true;
  if(!arrastre.movio) return;
  giro.y=Math.max(-55,Math.min(55,arrastre.gy+dx*0.35));
  giro.x=Math.max(-14,Math.min(8,arrastre.gx-dy*0.08));
  const nv=document.getElementById("nv"); if(nv) nv.style.transform=`rotateX(${giro.x}deg) rotateY(${giro.y}deg)`;
});
document.addEventListener("pointerup",e=>{
  if(!arrastre) return;
  const a=arrastre;
  if(!a.movio&&a.prod){ sacarProducto(a.prod.dataset.id,a.prod); }
  // Red de seguridad: en algunos móviles el 3D no detecta bien el toque en la puerta;
  // si tocas la nevera y no cayó en una puerta ni en un producto, abrimos la puerta de esa zona.
  else if(!a.movio && !e.target.closest(".puerta,.prod,button,.iman")){
    const nv=document.getElementById("nv"); const r=nv&&nv.getBoundingClientRect();
    const abierta=document.getElementById("escena").classList.contains("abierta");
    const prod=abierta&&[...document.querySelectorAll("#nv .prod")].find(p=>{const b=p.getBoundingClientRect();return b.width>2&&e.clientX>=b.left-4&&e.clientX<=b.right+4&&e.clientY>=b.top-4&&e.clientY<=b.bottom+4});
    if(prod) sacarProducto(prod.dataset.id,prod);
    else if(r && e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom)
      abrirPuerta((e.clientY-r.top)/r.height<0.27?"c":"n");
  }
  setTimeout(()=>{arrastre=null},0);
});
document.addEventListener("pointercancel",()=>{arrastre=null});
})();
