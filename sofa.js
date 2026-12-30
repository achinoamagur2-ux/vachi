/* =====================================================================
   Vachi · LA PORTADA DEL SOFÁ
   Cambia solo la parte de arriba de Inicio: Vale y Achi en su sofá,
   delante de una ventana con Barcelona a la hora que es.
   No dibuja a las mascotas: coge las de parejaSVG (actividades, fiestas,
   ropa de la tiendita, ánimo y épocas) y las sienta en el sofá, así que
   lo que se añada allí aparece aquí solo.
   Sobre la manta se asoman el jefe de la semana y lo que caduca.
   ===================================================================== */
(function(){
const R=(x,y,w,h,f,r=0,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const D=(d,f,e="")=>`<path d="${d}" fill="${f}" ${e}/>`;
const L=(d,s,w,e="")=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${e}/>`;
const C=(x,y,r,f,e="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const cor=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-17-2-14-16-6-16-2-16 0-13 0-10 0-13 2-16 6-16 14-16 17-2 0 9Z" fill="${f}"/>`;
const v=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const epoca=()=>{ try{ if(window.fiestaHoy&&fiestaHoy()) return ""; return window.epocaPuesta && epocaPuesta() || ""; }catch(e){ return ""; } };

/* Barcelona a lo lejos: chimeneas, Sagrada Família, torre Glòries y bloques */
const ciudad=()=>`<g fill="var(--sf-lejos)">${D("M-60 140V104H-30V96H-12V112H8V96H22V110H34V88Q40 70 46 88V110H58V100H74V140Z","var(--sf-lejos)")}
  ${D("M96 140V104L99 70 102 104V90L106 56 110 90V84L114 46 118 84V90L122 56 126 90V104L129 70 132 104V140Z","var(--sf-lejos)")}${R(142,102,22,40,"var(--sf-lejos)")}${R(168,92,16,50,"var(--sf-lejos)")}${D("M196 140V84Q196 62 205 58 214 62 214 84V140Z","var(--sf-lejos)")}${R(222,98,26,44,"var(--sf-lejos)")}${R(254,106,20,34,"var(--sf-lejos)")}${D("M284 140V108L300 92 316 108V140Z","var(--sf-lejos)")}${R(322,96,18,44,"var(--sf-lejos)")}${R(346,104,24,40,"var(--sf-lejos)")}${R(376,90,40,50,"var(--sf-lejos)")}</g>
  <g class="sf-noche" fill="#ffd98a">${v(26,i=>R(-6+(i*47)%372,104+(i*13)%30,2.6,3.4,"#ffd98a"))}</g>`;

function sala(m){
  const noche=m==="noche", tarde=m==="atardecer", ep=epoca();
  const astro=noche?`${C(286,190,40,"#fff0d4",'opacity=".13"')}${C(286,190,25,"#fff0d4")}${C(278,183,5,"#ecd4ae")}${C(294,197,7,"#ecd4ae")}`
    :tarde?`${C(196,292,74,"#ffe2a0",'opacity=".3"')}${C(196,292,40,"#ffdf94")}`
    :`${C(290,192,42,"#ffd66b",'opacity=".28"')}${C(290,192,27,"#ffd66b")}`;
  const nube=(x,y,s)=>`<g class="sf-nube" transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${tarde?.55:.92}"><ellipse rx="38" ry="11"/><circle cx="-8" cy="-10" r="16"/><circle cx="13" cy="-6" r="11"/></g>`;
  const fuera=ep&&window.EpArte&&EpArte.FONDO[ep]
    ? `<g transform="translate(-8 112) scale(1.04)">${EpArte.FONDO[ep]()}</g>`
    : `${R(0,90,393,330,"url(#sf-cielo)")}<g class="capa" data-p="4">${noche?v(30,i=>C(38+(i*67)%320,126+(i*41)%150,.8+i%3*.5,"#fff",`class="sf-est" style="animation-delay:${(i%7)*.4}s"`)):""}${astro}${noche?"":nube(100,196,.85)+nube(214,160,.5)}</g>
      <g class="capa" data-p="8"><g transform="translate(14 192) scale(1 1.05)">${ciudad()}</g>${D("M-20 336Q190 318 420 338V440H-20Z","var(--sf-hierba)")}</g>`;
  return `<svg class="sf-sala" viewBox="0 0 393 590" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><clipPath id="sf-arco"><path d="M30 420V286a166.5 166.5 0 0 1 333 0V420Z"/></clipPath>
  <linearGradient id="sf-cielo" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--sf-c1)"/><stop offset=".6" stop-color="var(--sf-c2)"/><stop offset="1" stop-color="var(--sf-c3)"/></linearGradient>
  <radialGradient id="sf-luz"><stop stop-color="#ffcf8a" stop-opacity=".42"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient></defs>
  ${R(-60,-60,520,700,"var(--sf-pared)")}<g fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2.5">${v(60,i=>`<path d="M${-20+(i%6)*78+(Math.floor(i/6)%2)*39} ${40+Math.floor(i/6)*46}a24 24 0 0 1 48 0"/>`)}</g>
  <path d="M20 420V286a176.5 176.5 0 0 1 353 0V420Z" fill="var(--sf-marco)"/><g clip-path="url(#sf-arco)">${fuera}</g>
  ${L("M196.5 114V420M24 292H369","var(--sf-marco)",6.5)}
  ${L("M-10 150Q90 176 196 138T404 150","#1e1528",1.3,'opacity=".45"')}${[[22,157.5],[62,162],[104,160],[146,153],[188,141],[230,132],[272,128.5],[314,130.5],[356,138.5]].map(([x,y],i)=>`${noche||tarde?C(x,y+7,11,"#ffe08a",'opacity=".28"'):""}${C(x,y+6,4.8,noche||tarde?"#ffe9a8":"#fff6d8",`class="sf-bom" style="animation-delay:${i%3*.7}s"`)}`).join("")}
  <!-- sofá -->${D("M-30 640V396Q-30 360 8 360H385Q423 360 423 396V640Z","var(--sf-sofa2)")}${D("M-30 640V412Q0 380 60 380H333Q393 380 423 412V640Z","var(--sf-sofa)")}${L("M196.5 382V560","var(--sf-sofa2)",3)}
  ${R(-16,404,60,60,"#ffd36b",12,'transform="rotate(-12 14 434)"')}<g transform="rotate(11 379 434)">${R(349,404,60,60,"#7c5cff",12)}${cor(379,437,1.2,"#fff")}</g>
  ${noche?C(196,400,280,"url(#sf-luz)"):""}</svg>`;
}
const manta=`<svg class="sf-manta" viewBox="0 0 393 590" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${D("M-30 640V494Q20 460 74 465 130 457 196 449 262 457 322 465 374 460 423 494V640Z","#fff")}${D("M-30 640V510Q22 477 74 483 130 475 196 467 262 475 322 483 374 477 423 510V640Z","var(--sf-manta)")}
  ${[[30,502],[86,490],[142,505],[196,486],[252,505],[308,490],[362,504],[4,534],[58,536],[114,528],[170,540],[226,528],[282,540],[338,530],[392,536],[30,570],[86,566],[142,576],[252,576],[308,566],[362,572]].map(([x,y])=>cor(x,y,.75,"var(--sf-manta2)")).join("")}</svg>`;

/* Lo pendiente se mete bajo la manta */
function invitados(){
  let h="";
  try{ const t=S.jefeId&&(S.tareas||[]).find(x=>x.id===S.jefeId);
    if(t&&!tareaHecha(t)&&window.jefeSVG){ const max=Math.max(10,Math.round(t.puntos*3*(window.jefeMult?jefeMult():1))), d=S.jefeDano&&S.jefeDano.id===t.id?S.jefeDano.n||0:0;
      h+=`<button class="sf-inv iz" onclick="ir('tareas')" aria-label="El jefe de la semana, ir a Tareas">${jefeSVG(Math.max(0,1-d/max),t,()=>"👾")}</button>`; } }catch(e){}
  try{ const i=(S.nevera||[]).filter(x=>{const d=diasHasta(x.caduca);return d!==null&&d<=1&&!(x.aprox&&d<0)}).sort((a,b)=>a.caduca.localeCompare(b.caduca))[0];
    if(i){ const d=diasHasta(i.caduca); h+=`<button class="sf-inv de" onclick="ir('nevera')" aria-label="${esc(i.nombre)}, ir a la nevera"><span>${emojiProducto(i)}</span><i>${d<0?"Caducado":d===0?"Caduca hoy":"Caduca mañana"}</i></button>`; } }catch(e){}
  return h;
}

/* Se queda con la mascota y lo que lleva; el fondo de su foto ya es el salón */
function sentar(html){
  const t=document.createElement("template"); t.innerHTML=html; const p=t.content.firstElementChild; if(!p) return html;
  p.querySelectorAll(".esc").forEach((e,i)=>{ e.classList.add(i?"sf-a":"sf-v");
    const svg=e.querySelector("svg"), c=svg&&svg.querySelector(".cuerpo,.ep-cuerpo"); if(!c) return;
    let top=c; while(top.parentNode!==svg) top=top.parentNode;
    [...svg.children].forEach(x=>{ if(x!==top&&x.tagName.toLowerCase()!=="defs") x.remove(); }); });
  p.insertAdjacentHTML("beforeend",manta+invitados()); return p.outerHTML;
}
window.cieloHTML=m=>sala(m);
document.addEventListener("DOMContentLoaded",()=>{ const base=window.parejaSVG; window.parejaSVG=function(){ return sentar(base.apply(this,arguments)); }; try{ pintar(); }catch(e){} });

const st=document.createElement("style"); st.textContent=`
.hogar{--sf-pared:#4a62d8;--sf-marco:#fff;--sf-c1:#5fb6f2;--sf-c2:#b5dcfa;--sf-c3:#ffe0d2;--sf-lejos:#8fb4e6;--sf-hierba:#7cc48f;--sf-sofa:#ff8f9b;--sf-sofa2:#f4707f;--sf-manta:#5a45c9;--sf-manta2:#7a66e6;
 height:auto!important;aspect-ratio:393/590;background:var(--sf-pared)!important;color:#fff!important}
.hogar.t-manana{--sf-pared:#5b74e6;--sf-c1:#93cbfa;--sf-c2:#dcd4fb;--sf-c3:#ffd0c8;--sf-lejos:#b9a9dd}
.hogar.t-atardecer{--sf-pared:#4f3fa8;--sf-marco:#ffe9e2;--sf-c1:#6d4bd8;--sf-c2:#ff8f8b;--sf-c3:#ffd08a;--sf-lejos:#8a4a94;--sf-hierba:#4a4a7c;--sf-sofa:#f77f90;--sf-sofa2:#dd6177}
.hogar.t-noche{--sf-pared:#2b3794;--sf-marco:#c9bcf0;--sf-c1:#160d33;--sf-c2:#4a2a80;--sf-c3:#c9628f;--sf-lejos:#2f1f5e;--sf-hierba:#1f2450;--sf-sofa:#d96a80;--sf-sofa2:#b84f69;--sf-manta:#4836ad;--sf-manta2:#6553d0}
.hogar .sf-noche{display:none}.hogar.t-noche .sf-noche{display:block}
.sf-sala,.sf-manta{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.hogar svg .capa{position:static}
.hogar .hh-txt{padding:16px 104px 0 20px;color:#fff}
.hogar .hh-txt small{opacity:.9;letter-spacing:.09em}
.hogar .hh-txt h1{font-size:min(2.35rem,9.2vw);margin:3px 0 7px;white-space:nowrap}.hogar .hh-txt h1 br{display:none}
.hogar .hh-txt h1 em{font-size:1.08em;margin-left:.16em;background:none!important;color:#ffd3e2;-webkit-text-fill-color:#ffd3e2}
.hogar .hh-meta{flex-wrap:nowrap;gap:6px}.hogar .hh-meta span{background:#ffffff26!important;color:#fff!important;white-space:nowrap;font-size:.76rem}
body:has(.hogar.t-dia) header{background:#4a62d8!important}body:has(.hogar.t-manana) header{background:#5b74e6!important}body:has(.hogar.t-atardecer) header{background:#4f3fa8!important}body:has(.hogar.t-noche) header{background:#2b3794!important}
html:not(.ep-on) body:has(.hogar[id]) header h1,html:not(.ep-on) body:has(.hogar[id]) header h1 small{background:none!important;-webkit-text-fill-color:#fff!important;color:#fff!important}
.hogar .ventanas{position:absolute;inset:0;margin:0;transform:none!important;transform-style:flat}
.hogar .vivo{display:block;position:absolute;inset:0;margin:0}
.hogar .vivo .esc{position:static;transform:none!important;background:none!important;box-shadow:none!important;padding:0;border-radius:0;overflow:visible}
.hogar .vivo .esc>svg{position:absolute;width:52%;aspect-ratio:240/320;top:36.8%;height:auto;border-radius:0;overflow:visible;object-fit:fill}
.hogar .vivo .sf-v>svg{left:-.5%}.hogar .vivo .sf-a>svg{left:48.5%}
.hogar .vivo .sf-manta{z-index:1}
.hogar .vivo .lbl,.hogar .vivo .esc:nth-child(2) .lbl{z-index:3;left:24%;bottom:7.4%;font-size:min(1.05rem,3.9vw);transform:translateX(-50%) rotate(-2deg);max-width:44%;text-wrap:balance;width:max-content;white-space:normal;text-align:center;line-height:1.05;background:#fff;color:#1e1528;padding:4px 11px 5px}
.hogar .vivo .esc:nth-child(2) .lbl{left:76%;transform:translateX(-50%) rotate(2deg)}
.sf-inv{position:absolute;z-index:2;padding:0;background:none!important;box-shadow:none!important;border:0;overflow:visible;color:#1e1528}
.sf-inv.iz{left:-1%;bottom:17.5%;width:19%}.sf-inv.iz svg{display:block;width:100%;height:auto;overflow:visible}
.sf-inv.de{right:1.5%;bottom:14.6%;display:flex;flex-direction:column;align-items:flex-end}.sf-inv.de span{margin-right:6px;font-size:2.1rem;line-height:1;filter:drop-shadow(0 4px 5px #0004);animation:sf-asoma 3.4s ease-in-out infinite}
.sf-inv.de i{font:700 .72rem "Plus Jakarta Sans",system-ui;background:#fff;border-radius:99px;padding:3px 9px;margin-top:1px;white-space:nowrap}
@keyframes sf-asoma{50%{transform:translateY(-4px) rotate(4deg)}}
.sf-nube{animation:sf-nube 24s ease-in-out infinite alternate}@keyframes sf-nube{to{translate:26px 0}}
.sf-est{animation:titila 3s ease-in-out infinite}.t-noche .sf-bom,.t-atardecer .sf-bom{animation:titila 5s ease-in-out infinite}
.hogar+.orbe{margin-top:-46px}
body:has(.hogar[id]) header{border-bottom-color:transparent!important}
.hogar .ca-ico{right:12px;top:8px;bottom:auto;width:78px}
html.ep-on .hogar{--sf-pared:var(--ep-c0);background:var(--ep-c0)!important;color:var(--ep-ct)!important}
html.ep-on .hogar .hh-txt,html.ep-on .hogar .hh-txt h1 em{color:var(--ep-ct);-webkit-text-fill-color:currentColor}
html.ep-on .hogar[id] .hh-txt h1{font-size:min(calc(1.62rem*var(--ep-esc)),6.6vw);margin:5px 0 9px}html.ep-on .hogar[id] .hh-txt h1 em{font-size:1em}
@media (max-width:375px){.hogar .ca-ico{right:8px;width:62px}.hogar .hh-meta{gap:4px}.hogar .hh-meta span{padding:5px 7px;font-size:.72rem}}
@media (min-width:500px){.hogar{width:460px;margin:12px auto 0;border-radius:40px}.hogar .hh-txt h1{font-size:2.35rem}}
@media (prefers-reduced-motion:reduce){.sf-sala *,.sf-inv *{animation:none!important}}
`; document.head.appendChild(st);
})();
