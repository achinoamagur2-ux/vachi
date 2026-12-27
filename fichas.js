/* =====================================================================
   Vachi · La tiendita 🪙  (fichas de juego, marcador del mes)
   Achi lo pidió el 17 dic: los juegos dan fichas (no ⭐ de metas) y se
   gastan en un puestito con toldo y las mascotas de dependientas:
     👗 Armario   – gafas, gorros, coronas, capas, pijamas a juego,
                    camisetas de Chile e Israel (para ti o de regalo)
     🥊 Combate   – escenarios (Valparaíso, Mar Muerto, mansión, espacio),
                    trajes y golpes especiales nuevos
     🎟️ Cartas    – vales canjeables (desayuno, peli, masaje, hoy no friego,
                    comodín de enfado). Le llegan a la otra y se canjean
                    cuando quieras.
     🏡 Decoración – temas de color, marcos de Inicio y stickers de nevera
     ✨ Oferta de la semana (-40%) y objetos de edición limitada.
   Datos (todo con id para que se fusione bien entre los dos móviles):
     S.fichasLog  [{id,q,n,m,f}]          fichas ganadas
     S.tiendita   [{id,item,de,para,coste,f}]  compras (para = Vale/Achi/Ambas)
     S.vestir     {Vale:{cabeza,ropa,traje,golpe}, Achi:{…}}
     S.deco       {tema, marco, stickers:[…]}
     S.vales      [{id,item,de,para,estado,f,pedido,hecho}]
     S.premiosMes [{id:"pm-AAAA-MM",…}]
   ===================================================================== */
(function(){
const yoA = () => { try{ return yo }catch(e){ return "" } };
const otraDe = p => p==="Vale" ? "Achi" : "Vale";
const sonar = t => { try{ typeof VSonido==="function" && VSonido(t); }catch(e){} };
const COLOR = { Vale:"#7C5CFF", Achi:"#F0508C" };
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const mesDe = f => { const d = new Date(f); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); };
const mesHoy = () => mesDe(Date.now());
const nombreMes = m => MESES[+m.slice(5)-1];
const md = () => { const d = new Date(); return String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const CORAZON = "M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z";

/* ---------- catálogo ---------- */
// slot: cabeza | ropa | traje | golpe (por persona) · escenario | tema | marco | sticker (de las dos) · vale (carta canjeable)
const ITEMS = [
  // 👗 armario · cabeza
  { id:"sol",         estante:"armario", slot:"cabeza", nom:"Gafas de sol",          coste:12 },
  { id:"cumple",      estante:"armario", slot:"cabeza", nom:"Gorrito de fiesta",     coste:10 },
  { id:"sanvalentin", estante:"armario", slot:"cabeza", nom:"Gafas de corazón",      coste:15 },
  { id:"lana",        estante:"armario", slot:"cabeza", nom:"Gorro de lana",         coste:18 },
  { id:"navidad",     estante:"armario", slot:"cabeza", nom:"Gorro de Navidad",      coste:15 },
  { id:"gatita",      estante:"armario", slot:"cabeza", nom:"Orejitas de gata",      coste:20 },
  { id:"halloween",   estante:"armario", slot:"cabeza", nom:"Sombrero de bruja",     coste:20 },
  { id:"patrias",     estante:"armario", slot:"cabeza", nom:"Chupalla de huasa",     coste:25 },
  { id:"aniversario", estante:"armario", slot:"cabeza", nom:"Corona de flores",      coste:25 },
  { id:"reyes",       estante:"armario", slot:"cabeza", nom:"Corona de reina",       coste:35 },
  { id:"aureola",     estante:"armario", slot:"cabeza", nom:"Aureola de angelita",   coste:40 },
  // 👗 armario · ropa
  { id:"sudadera",    estante:"armario", slot:"ropa", nom:"Sudadera Vachi",          coste:20 },
  { id:"chile",       estante:"armario", slot:"ropa", nom:"Camiseta de Chile",       coste:25 },
  { id:"israel",      estante:"armario", slot:"ropa", nom:"Camiseta de Israel",      coste:25 },
  { id:"pijama",      estante:"armario", slot:"ropa", nom:"Pijama a juego",          coste:30, txt:"Si las dos lo tenéis puesto, ¡vais a juego!" },
  { id:"capa",        estante:"armario", slot:"ropa", nom:"Capa de superheroína",    coste:35 },
  // 🥊 combate
  { id:"esc-valpo",   estante:"combate", slot:"escenario", esc:"valpo",   nom:"Valparaíso de colores", coste:40 },
  { id:"esc-muerto",  estante:"combate", slot:"escenario", esc:"muerto",  nom:"Mar Muerto",            coste:45 },
  { id:"esc-mansion", estante:"combate", slot:"escenario", esc:"mansion", nom:"Mansión embrujada",     coste:50 },
  { id:"esc-espacio", estante:"combate", slot:"escenario", esc:"espacio", nom:"El espacio",            coste:60 },
  { id:"kimono",      estante:"combate", slot:"traje", nom:"Kimono de karate",       coste:30 },
  { id:"espacial",    estante:"combate", slot:"traje", nom:"Traje de astronauta",    coste:40 },
  { id:"armadura",    estante:"combate", slot:"traje", nom:"Armadura dorada",        coste:60 },
  { id:"corazon",     estante:"combate", slot:"golpe", nom:"Golpe: Corazonazo 💘",   coste:35, txt:"Tu ataque especial lanza un corazón gigante" },
  { id:"estrella",    estante:"combate", slot:"golpe", nom:"Golpe: Estrella fugaz",  coste:45, txt:"Tu ataque especial lanza una estrella con cola" },
  ...Object.entries(window.PL_GOLPES||{}).map(([k,g])=>({ id:"g-"+k, estante:"combate", slot:"golpe", nom:`Golpe: ${g.nom} ${g.emo}`, coste:g.coste, txt:g.txt })),
  // 🎟️ cartas canjeables
  { id:"v-peli",      estante:"cartas", slot:"vale", nom:"Yo elijo la peli",         coste:20, emo:"🎬", txt:"Y la otra no puede quejarse" },
  { id:"v-friego",    estante:"cartas", slot:"vale", nom:"Hoy no friego",            coste:30, emo:"🧽", txt:"Los platos de hoy, para la otra" },
  { id:"v-masaje",    estante:"cartas", slot:"vale", nom:"Masaje de 10 minutos",     coste:35, emo:"💆‍♀️", txt:"Sin móvil y con cariño" },
  { id:"v-desayuno",  estante:"cartas", slot:"vale", nom:"Desayuno en la cama",      coste:40, emo:"🥐", txt:"Con café o té como te guste" },
  { id:"v-enfado",    estante:"cartas", slot:"vale", nom:"Comodín de enfado",        coste:50, emo:"🫂", txt:"Se usa en medio de un enfado: paramos y nos abrazamos" },
  // 🏡 decoración
  { id:"tema-conce",  estante:"deco", slot:"tema", nom:"Atardecer en Conce",         coste:30, cols:["#ff8a5c","#8a4fd8","#fff1ea"] },
  { id:"tema-telaviv",estante:"deco", slot:"tema", nom:"Mar de Tel Aviv",            coste:30, cols:["#1fa2c8","#ffb84a","#eef9fd"] },
  { id:"tema-lavanda",estante:"deco", slot:"tema", nom:"Lavanda",                    coste:25, cols:["#a07cff","#6b4fd8","#f5f1ff"] },
  { id:"tema-menta",  estante:"deco", slot:"tema", nom:"Menta fresca",               coste:25, cols:["#22b38a","#2f86c9","#eefbf6"] },
  { id:"tema-rosa",   estante:"deco", slot:"tema", nom:"Oro rosa",                   coste:35, cols:["#d98a8a","#b8865a","#fff5f1"] },
  { id:"marco-polaroid", estante:"deco", slot:"marco", nom:"Marco Polaroid",         coste:15 },
  { id:"marco-dorado",   estante:"deco", slot:"marco", nom:"Marco dorado",           coste:20 },
  { id:"marco-flores",   estante:"deco", slot:"marco", nom:"Marco de flores",        coste:25 },
  { id:"marco-luces",    estante:"deco", slot:"marco", nom:"Luces de feria",         coste:30 },
  { id:"marco-neon",     estante:"deco", slot:"marco", nom:"Marco de neón",          coste:30 },
  { id:"st-chile",    estante:"deco", slot:"sticker", nom:"Imán de Chile",           coste:15 },
  { id:"st-israel",   estante:"deco", slot:"sticker", nom:"Imán de Israel",          coste:15 },
  { id:"st-va",       estante:"deco", slot:"sticker", nom:"Corazón V+A",             coste:15 },
  { id:"st-pizza",    estante:"deco", slot:"sticker", nom:"Porción de pizza",        coste:15 },
  { id:"st-arcoiris", estante:"deco", slot:"sticker", nom:"Arcoíris",                coste:15 },
  { id:"st-palmera",  estante:"deco", slot:"sticker", nom:"Palmera de Tel Aviv",     coste:15 },
  { id:"st-conce",    estante:"deco", slot:"sticker", nom:"Imán de Conce",           coste:15 },
  { id:"st-foto",     estante:"deco", slot:"sticker", nom:"Foto de las mascotas",    coste:20 },
  // ✨ edición limitada (solo en su temporada)
  { id:"reno",        estante:"armario", slot:"cabeza", nom:"Cuernos de reno",       coste:30, limitada:["12-01","01-06"] },
  { id:"st-copo",     estante:"deco", slot:"sticker", nom:"Copo de nieve brillante", coste:20, limitada:["12-01","01-06"] },
  { id:"esc-jeru",    estante:"combate", slot:"escenario", esc:"jeru", nom:"Jerusalén dorada", coste:50, limitada:["12-01","01-06"] },
  { id:"st-cristal",  estante:"deco", slot:"sticker", nom:"Corazón de cristal",      coste:25, limitada:["02-01","02-20"] },
  { id:"panuelo",     estante:"armario", slot:"cabeza", nom:"Flor de cueca",         coste:25, limitada:["09-01","09-30"] },
  { id:"st-calabaza", estante:"deco", slot:"sticker", nom:"Calabaza sonriente",      coste:20, limitada:["10-15","11-02"] }
];
const POR_PERSONA = new Set(["cabeza","ropa","traje","golpe"]);
const enTemporada = it => { if(!it.limitada) return true; const [a,b] = it.limitada, h = md(); return a<=b ? (h>=a && h<=b) : (h>=a || h<=b); };
const diasQuedan = it => { const [,b] = it.limitada, d = new Date(); let y = d.getFullYear(); let fin = new Date(`${y}-${b}T23:59:00`); if(fin < d) fin = new Date(`${y+1}-${b}T23:59:00`); return Math.max(0, Math.ceil((fin-d)/864e5)); };
window.TIENDA_ITEMS = ITEMS;

/* ---------- saldo ---------- */
const vLog = () => (S.fichasLog = S.fichasLog || []);
const vTienda = () => (S.tiendita = S.tiendita || []);
const vVales = () => (S.vales = S.vales || []);
const ganadas = q => vLog().reduce((s,e)=>s+(e.q===q?e.n:0),0);
const gastadas = q => vTienda().reduce((s,t)=>s+(t.de===q?t.coste:0),0);
const saldo = q => ganadas(q) - gastadas(q);
const tiene = (id, q) => vTienda().some(t=>t.item===id && (t.para===q || t.para==="Ambas" || !q));
const vestido = (q, slot) => ((S.vestir||{})[q]||{})[slot] || null;
const marcador = mes => { const m = {Vale:0, Achi:0}; vLog().forEach(e=>{ if(mesDe(e.f)===mes && m[e.q]!=null) m[e.q]+=e.n; }); return m; };
function semana(){ const d = new Date(); const ini = new Date(d.getFullYear(),0,1); return Math.floor(((d-ini)/864e5 + ini.getDay())/7) + d.getFullYear()*60; }
function oferta(){ const ok = ITEMS.filter(i=>!i.limitada && i.slot!=="vale"); const it = ok[(semana()*7+3) % ok.length]; return { ...it, antes:it.coste, coste:Math.max(5, Math.round(it.coste*.6)) }; }
const precio = it => { const o = oferta(); return o.id===it.id ? o.coste : it.coste; };
window.fichasDe = saldo;
window.tiendaTiene = tiene;

function ganarFicha(q, n, motivo){
  if(!["Vale","Achi"].includes(q)) q = yoA() || "Achi";
  n = Math.max(1, Math.round(n));
  vLog().push({ id:uid(), q, n, m:String(motivo||"Juego").slice(0,60), f:new Date().toISOString() });
  try{ toast(`+${n} 🪙 ${q}<br><small>${esc(motivo||"")}</small>`, 2600); }catch(e){}
  sonar("monedas");
}
window.ganarFicha = ganarFicha;

/* ---------- dibujos de cada cosa ---------- */
function mascota(q, prueba){ // prueba = {slot:id} para probarse algo
  const v = S.vestir; const nv = JSON.parse(JSON.stringify(v||{})); if(prueba){ nv[q] = { ...(nv[q]||{}), ...prueba }; }
  S.vestir = nv; try{ return modeloSVG(q, "feliz"); } finally { S.vestir = v; }
}
function stickerSVG(id, s){
  s = s||1; const W = `<svg viewBox="-24 -24 48 48" width="${44*s}" height="${44*s}" class="fi-st">`;
  const sombra = `<ellipse cx="2" cy="20" rx="14" ry="3" fill="rgba(0,0,0,.15)"/>`;
  const iman = (inner, fondo="#fff") => `${W}${sombra}<circle r="19" fill="${fondo}" stroke="#0002" stroke-width="1.5"/>${inner}<ellipse cx="-7" cy="-10" rx="7" ry="4" fill="#fff" opacity=".5"/></svg>`;
  switch(id){
    case "st-chile": return `${W}${sombra}<g transform="rotate(-8)"><rect x="-20" y="-13" width="40" height="26" rx="3" fill="#fff"/><rect x="-20" y="0" width="40" height="13" fill="#d52b1e"/><rect x="-20" y="-13" width="14" height="13" fill="#2f5fb3"/><path d="M-13 -10 l1.6 3.4 3.7.3 -2.8 2.4.9 3.6 -3.4-2 -3.4 2 .9-3.6 -2.8-2.4 3.7-.3z" fill="#fff"/><rect x="-20" y="-13" width="40" height="26" rx="3" fill="none" stroke="#0002"/></g></svg>`;
    case "st-israel": return `${W}${sombra}<g transform="rotate(6)"><rect x="-20" y="-13" width="40" height="26" rx="3" fill="#fff" stroke="#0002"/><rect x="-20" y="-10" width="40" height="3.5" fill="#1d4fa8"/><rect x="-20" y="6.5" width="40" height="3.5" fill="#1d4fa8"/><path d="M0 -6 L5 3 H-5Z M0 6 L5 -3 H-5Z" fill="none" stroke="#1d4fa8" stroke-width="1.6"/></g></svg>`;
    case "st-va": return `${W}${sombra}<path transform="scale(2.3)" d="${CORAZON}" fill="#F0508C" stroke="#c93a6f" stroke-width=".6"/><text y="4" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="9" fill="#fff">V+A</text></svg>`;
    case "st-pizza": return `${W}${sombra}<path d="M-16 -14 Q0 -22 16 -14 L0 20Z" fill="#ffcf6b" stroke="#d99a3a" stroke-width="2"/><path d="M-16 -14 Q0 -22 16 -14" stroke="#c87a2a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-6" r="3" fill="#e2483d"/><circle cx="5" cy="0" r="3" fill="#e2483d"/><circle cx="-1" cy="8" r="2.4" fill="#e2483d"/></svg>`;
    case "st-arcoiris": return `${W}${sombra}${["#e2483d","#ff9f43","#ffd36b","#5ad1a0","#4fa3ff","#7C5CFF"].map((c,i)=>`<path d="M${-20+i*3} 10 A${20-i*3} ${20-i*3} 0 0 1 ${20-i*3} 10" stroke="${c}" stroke-width="3.2" fill="none"/>`).join("")}<ellipse cx="-17" cy="11" rx="7" ry="4" fill="#fff"/><ellipse cx="17" cy="11" rx="7" ry="4" fill="#fff"/></svg>`;
    case "st-palmera": return iman(`<rect x="-19" y="4" width="38" height="12" fill="#ffd59a"/><path d="M0 12 Q3 0 1 -8" stroke="#7a5232" stroke-width="3" fill="none"/>${[0,1,2,3,4].map(a=>`<ellipse cx="${1+Math.cos(a*1.26-1.4)*8}" cy="${-8+Math.sin(a*1.26-1.4)*3}" rx="9" ry="2.6" fill="#2f8a5a" transform="rotate(${a*72-40} ${1+Math.cos(a*1.26-1.4)*8} ${-8+Math.sin(a*1.26-1.4)*3})"/>`).join("")}<circle cx="11" cy="-11" r="4" fill="#ffcf4a"/>`, "#8fd3ff");
    case "st-conce": return iman(`<rect x="-4" y="-12" width="8" height="22" fill="#fff"/><path d="M-6 -12 L0 -19 L6 -12Z" fill="#fff"/><circle cy="-8" r="2" fill="#5a4a8a"/><text y="17" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="6" fill="#fff">CONCE</text>`, "#5a3d8a");
    case "st-foto": return `${W}${sombra}<g transform="rotate(-6)"><rect x="-18" y="-20" width="36" height="40" rx="2" fill="#fff" stroke="#0002"/><rect x="-14" y="-16" width="28" height="26" fill="#ffe1ec"/><g transform="translate(-6 -2) scale(.09)">${mascota("Vale")}</g><g transform="translate(6 -2) scale(.09)">${mascota("Achi")}</g><path d="M-6 15 h12" stroke="#c93a6f" stroke-width="1.5"/></g></svg>`;
    case "st-copo": return iman(`<g stroke="#fff" stroke-width="2.4" stroke-linecap="round">${[0,60,120].map(r=>`<path transform="rotate(${r})" d="M0 -13 V13 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9"/>`).join("")}</g>`, "#6fb8ff");
    case "st-cristal": return `${W}${sombra}<path transform="scale(2.3)" d="${CORAZON}" fill="#ffd1e3" stroke="#fff" stroke-width=".8" opacity=".9"/><path d="M-10 -10 L-2 4 M4 -12 L8 -2" stroke="#fff" stroke-width="2" opacity=".8"/></svg>`;
    case "st-calabaza": return iman(`<ellipse rx="15" ry="12" cy="3" fill="#ff8a1f"/><path d="M-8 3 Q0 10 8 3" stroke="#5a2a00" stroke-width="2" fill="none"/><path d="M-7 -2 l3 -4 3 4Z M1 -2 l3 -4 3 4Z" fill="#5a2a00"/><rect x="-1.5" y="-14" width="3" height="6" fill="#4a7a2a"/>`, "#2a1f3a");
  }
  return "";
}
function previa(it, q){
  if(it.slot==="cabeza"||it.slot==="ropa") return `<svg viewBox="-110 -125 220 240" class="fi-prev">${mascota(q, {[it.slot]:it.id})}</svg>`;
  if(it.slot==="traje") return `<div class="fi-traje fi-traje-${it.id}"><svg viewBox="-110 -125 220 240">${mascota(q)}</svg></div>`;
  if(it.slot==="golpe" && /^g-/.test(it.id)){ const g = (window.PL_GOLPES||{})[it.id.slice(2)]||{}; return `<div class="fi-golpe fi-g-${g.mov||"recto"}" style="--gc:${g.col||"#ffd36b"}"><i></i><span>${g.emo||"💥"}</span><b>${esc(g.grito||"")}</b></div>`; }
  if(it.slot==="golpe") return `<div class="fi-golpe">${it.id==="corazon" ? `<svg viewBox="-40 -30 80 60"><path transform="scale(2.6)" d="${CORAZON}" fill="#F0508C"/><path d="M-36 0 h-0" /></svg>` : `<svg viewBox="-50 -30 100 60"><path d="M-46 4 Q-20 0 0 -2 Q-20 -6 -46 -12" fill="#ffd36b" opacity=".5"/><path d="M10 -16 l4 9 10 1 -7.5 6.5 2.5 10 -9 -5.5 -9 5.5 2.5 -10 -7.5 -6.5 10 -1z" fill="#ffd36b" stroke="#e0a400"/></svg>`}</div>`;
  if(it.slot==="escenario"){ const src = window.PLescenaMini ? PLescenaMini(it.esc) : ""; return src ? `<img class="fi-esc" src="${src}" alt="">` : `<div class="fi-esc"></div>`; }
  if(it.slot==="vale") return `<div class="fi-vale"><span>${it.emo}</span><b>VALE POR</b><small>${esc(it.nom)}</small></div>`;
  if(it.slot==="tema") return `<div class="fi-tema" style="background:linear-gradient(135deg,${it.cols[0]},${it.cols[1]})"><i style="background:${it.cols[2]}"></i><i style="background:${it.cols[0]}"></i><i style="background:${it.cols[1]}"></i></div>`;
  if(it.slot==="marco") return `<div class="fi-marco-prev ${it.id}"><div class="esc"><svg viewBox="-110 -125 220 240">${mascota(q)}</svg></div></div>`;
  if(it.slot==="sticker") return `<div class="fi-st-prev">${stickerSVG(it.id, 1.6)}</div>`;
  return "";
}

/* ---------- la tienda ---------- */
let estante = (()=>{ try{ return new URLSearchParams(location.search).get("estante") || "oferta"; }catch(e){ return "oferta"; } })();
const ESTANTES = [["oferta","✨","Novedades"],["mio","🎒","Lo mío"],["armario","👗","Armario"],["combate","🥊","Combate"],["cartas","🎟️","Cartas"],["deco","🏡","Decoración"]];
function puestito(y){
  const o = otraDe(y);
  return `<div class="fi-puesto">
    <svg viewBox="0 0 360 210" class="fi-puesto-svg" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="fiMad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d89a62"/><stop offset="1" stop-color="#a8703f"/></linearGradient>
        <linearGradient id="fiCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9f1"/><stop offset="1" stop-color="#fff7ec"/></linearGradient></defs>
      <rect x="18" y="40" width="324" height="170" rx="10" fill="url(#fiCielo)"/>
      <g class="fi-dep" style="animation-delay:.2s"><g transform="translate(110 132) scale(.5)">${mascota("Vale")}</g></g>
      <g class="fi-dep"><g transform="translate(250 132) scale(-.5 .5)">${mascota("Achi")}</g></g>
      <g transform="translate(180 118)"><rect x="-26" y="-22" width="52" height="34" rx="6" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/><text y="2" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="13" fill="#7a4a06">🪙</text><text y="-28" text-anchor="middle" font-family="Caveat,cursive" font-size="15" fill="#c93a6f">¡pasa, pasa!</text></g>
      <rect x="10" y="150" width="340" height="60" rx="8" fill="url(#fiMad)"/><rect x="10" y="150" width="340" height="9" rx="4" fill="#e9b07a"/>
      <g fill="#ffffff55">${[40,120,200,280].map(x=>`<rect x="${x}" y="166" width="40" height="2"/>`).join("")}</g>
      <g transform="translate(60 176)"><circle r="12" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/><circle cx="18" cy="6" r="10" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/></g>
      <g transform="translate(300 172)"><rect x="-16" y="-8" width="32" height="22" rx="4" fill="#F0508C"/><path d="M-16 -2 h32 M0 -8 v22" stroke="#ffd36b" stroke-width="3"/><path d="M0 -8 q-10 -10 -12 -2 q6 2 12 2 q10 -10 12 -2 q-6 2 -12 2" fill="#ffd36b"/></g>
      <g class="fi-toldo">${Array.from({length:12},(_,i)=>`<path d="M${i*30} 12 H${i*30+30} V44 Q${i*30+15} 62 ${i*30} 44Z" fill="${i%2?"#fff":"#FF7A8A"}" stroke="#f0508c33"/>`).join("")}</g>
      <rect x="0" y="4" width="360" height="12" rx="6" fill="#F0508C"/>
      <g transform="translate(180 4)"><rect x="-104" y="-4" width="208" height="26" rx="13" fill="#1E1528"/><text y="14" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#ffd36b" letter-spacing="1">LA TIENDITA DE VACHI</text></g>
    </svg>
    <div class="fi-bolsa"><div><small>Tus fichas</small><b id="fiSaldo">${saldo(y)}</b></div><span>🪙</span><em>${esc(o)}: ${saldo(o)} 🪙</em></div>
  </div>`;
}
function tarjeta(it, y){
  const o = otraDe(y), por = POR_PERSONA.has(it.slot);
  const mio = por ? tiene(it.id, y) : tiene(it.id), puesto = por && vestido(y, it.slot)===it.id;
  const p = precio(it), ofe = oferta().id===it.id;
  const regalo = por && vTienda().find(t=>t.item===it.id && t.para===y && t.de!==y);
  let estado = "";
  if(it.slot==="vale") estado = `<em class="fi-precio">${p} 🪙</em>`;
  else if(mio) estado = puesto ? `<em class="fi-tag puesto">Puesto ✓</em>` : (it.slot==="escenario"||it.slot==="sticker"||it.slot==="tema"||it.slot==="marco") && activo(it) ? `<em class="fi-tag puesto">En uso ✓</em>` : `<em class="fi-tag">Es tuyo</em>`;
  else estado = `<em class="fi-precio${ofe?" ofe":""}">${ofe?`<s>${it.coste}</s> `:""}${p} 🪙</em>`;
  return `<button class="fi-item${mio&&it.slot!=="vale"?" mio":""}${puesto?" puesto":""}${it.limitada?" limitada":""}" onclick="FIver('${it.id}')">
    ${ofe?`<span class="fi-cinta">-40%</span>`:""}${it.limitada?`<span class="fi-cinta lim">Edición limitada</span>`:""}
    ${previa(it, y)}<b>${esc(it.nom)}</b>${regalo?`<small class="fi-regalo">🎁 de ${esc(regalo.de)}</small>`:""}${estado}</button>`;
}
function activo(it){ const d = S.deco||{}; if(it.slot==="tema") return d.tema===it.id; if(it.slot==="marco") return d.marco===it.id; if(it.slot==="sticker") return (d.stickers||[]).includes(it.id); return false; }
function grupo(titulo, items, y, nota){ return items.length ? `<div class="fi-grupo"><h3>${titulo}</h3>${nota?`<p class="muted fi-nota">${nota}</p>`:""}<div class="fi-grid">${items.map(i=>tarjeta(i,y)).join("")}</div></div>` : ""; }
/* ---------- 🎒 Lo mío: todo lo comprado, con su botón y para qué sirve (Achi: "si compré algo, ¿ahora qué hago?") ---------- */
const DONDE = { cabeza:"Se ve en tu mascota: Inicio, metas, juegos y combate", ropa:"Se ve en tu mascota: Inicio, metas, juegos y combate",
  traje:"Lo llevas al pelear en Vachi Combate", golpe:"Sale al pulsar ✨ (especial) en Vachi Combate", escenario:"Elígelo en «Escenario» al empezar un combate",
  tema:"Cambia los colores de la app en los dos móviles", marco:"Decora las ventanitas de las mascotas en Inicio", sticker:"Pegado en la puerta de la nevera (pestaña Nevera)" };
function accionMia(it, y){
  if(POR_PERSONA.has(it.slot)) return vestido(y, it.slot)===it.id ? `<button class="small ghost" onclick="event.stopPropagation();FIponer('${it.id}')">Quitármelo</button>` : `<button class="small" onclick="event.stopPropagation();FIponer('${it.id}')">${it.slot==="golpe"?"Usar":"Ponérmelo"} ✨</button>`;
  if(it.slot==="escenario") return `<button class="small" onclick="event.stopPropagation();PLabrir();PLopc('escena','${it.esc}')">🥊 Jugar</button>`;
  return activo(it) ? `<button class="small ghost" onclick="event.stopPropagation();FIdeco('${it.id}')">Quitar</button>` : `<button class="small" onclick="event.stopPropagation();FIdeco('${it.id}')">Usar ✨</button>`;
}
function loMio(y){
  const mios = ITEMS.filter(it=>it.slot!=="vale" && (POR_PERSONA.has(it.slot) ? tiene(it.id, y) : tiene(it.id)));
  const fila = it => { const reg = POR_PERSONA.has(it.slot) && vTienda().find(t=>t.item===it.id && t.para===y && t.de!==y);
    const on = POR_PERSONA.has(it.slot) ? vestido(y, it.slot)===it.id : activo(it);
    return `<div class="fi-mio${on?" on":""}" onclick="FIver('${it.id}')"><div class="fi-mio-p">${previa(it, y)}</div><div class="grow"><b>${esc(it.nom)}</b><small>${reg?`🎁 Regalo de ${esc(reg.de)} · `:""}${on?"✓ En uso · ":""}${DONDE[it.slot]||""}</small></div>${accionMia(it, y)}</div>`; };
  const grupos = [["👗 Para tu mascota", ["cabeza","ropa"]], ["🥊 Para el combate", ["traje","golpe","escenario"]], ["🏡 Decoración de casa", ["tema","marco","sticker"]]];
  const vales = misVales(y);
  return `<div class="fi-guia"><b>¿Compraste algo? Así se usa:</b>
      <span>👗 <b>Ropa y gorros</b>: se ponen solos al comprarlos. Aquí puedes quitártelos o cambiarlos.</span>
      <span>🥊 <b>Golpes y trajes</b>: abre Vachi Combate y pulsa ✨ para el especial. <b>Escenarios</b>: elígelos antes de empezar.</span>
      <span>🎟️ <b>Cartas</b>: pulsa «Canjear» cuando quieras y a la otra le llega el aviso. Ella pulsa «¡Hecho!» al cumplirla.</span>
      <span>🏡 <b>Decoración</b>: se pone sola en los dos móviles. Los stickers están en la puerta de la nevera.</span></div>
    ${vales || ""}
    ${grupos.map(([t,sl])=>{ const l = mios.filter(i=>sl.includes(i.slot)); return l.length ? `<div class="fi-grupo"><h3>${t}</h3>${l.map(fila).join("")}</div>` : ""; }).join("")}
    ${!mios.length && !vales ? `<div class="empty">Aún no tienes nada. ¡Juega un rato, gana 🪙 y date un capricho! 🎲</div>` : ""}`;
}
function contenido(y){
  const vis = ITEMS.filter(enTemporada);
  if(estante==="oferta"){
    const o = oferta(), lim = vis.filter(i=>i.limitada);
    const prox = ITEMS.filter(i=>i.limitada && !enTemporada(i)).slice(0,3);
    return `<div class="fi-oferta"><div class="fi-oferta-t"><small>Oferta de la semana</small><b>${esc(o.nom)}</b><span><s>${o.antes} 🪙</s> ${o.coste} 🪙 · cambia el lunes</span><button class="small" onclick="FIver('${o.id}')">Lo quiero</button></div><div class="fi-oferta-p">${previa(o, y)}</div></div>
      ${lim.length ? grupo(`⏳ Edición limitada · quedan ${diasQuedan(lim[0])} días`, lim, y, "Solo se pueden comprar en su temporada. Si te lo quedas, es tuyo para siempre.") : ""}
      ${prox.length ? `<div class="fi-grupo"><h3>🔜 Próximamente</h3><div class="fi-prox">${prox.map(i=>`<span>🔒 ${esc(i.nom)} <small>desde el ${+i.limitada[0].slice(3)} de ${MESES[+i.limitada[0].slice(0,2)-1]}</small></span>`).join("")}</div></div>` : ""}
      ${misVales(y)}
      ${marcadorHTML()}`;
  }
  if(estante==="mio") return loMio(y);
  if(estante==="armario") return `<div class="fi-espejo"><svg viewBox="-110 -125 220 240">${mascota(y)}</svg><div><b>Tu mascota ahora</b><small>Se ve en Inicio, en las metas, en los juegos y en el combate. En días de fiesta manda el disfraz de la fiesta.</small>${(vestido(y,"cabeza")||vestido(y,"ropa"))?`<button class="small ghost" onclick="FIquitarTodo()">Quitármelo todo</button>`:""}${vestido("Vale","ropa")==="pijama"&&vestido("Achi","ropa")==="pijama"?`<em class="fi-juego">💞 ¡Vais en pijama a juego!</em>`:""}</div></div>
    ${grupo("🎩 Para la cabeza", vis.filter(i=>i.estante==="armario"&&i.slot==="cabeza"), y)}${grupo("👕 Ropa", vis.filter(i=>i.estante==="armario"&&i.slot==="ropa"), y)}`;
  if(estante==="combate") return grupo("🏟️ Escenarios", vis.filter(i=>i.slot==="escenario"), y, "Se desbloquean para las dos.") + grupo("🥋 Trajes de combate", vis.filter(i=>i.slot==="traje"), y, "Solo se ven en Vachi Combate.") + grupo("💥 Golpes especiales", vis.filter(i=>i.slot==="golpe"), y, "Cambian el dibujo de tu ataque especial ✨.") + `<button class="fi-jugar" onclick="PLabrir()">🥊 Ir a Vachi Combate</button>`;
  if(estante==="cartas") return `<p class="muted fi-nota">Compras la carta y a ${esc(otraDe(y))} le llega el aviso: te debe ese favor. La canjeas cuando quieras y ella la marca como cumplida.</p>${grupo("🎟️ Vales canjeables", vis.filter(i=>i.slot==="vale"), y)}${misVales(y)}`;
  if(estante==="deco") return grupo("🎨 Temas de color", vis.filter(i=>i.slot==="tema"), y, "Cambia los colores de la app en los dos móviles.") + grupo("🖼️ Marcos de Inicio", vis.filter(i=>i.slot==="marco"), y, "El marco de las ventanitas de las mascotas.") + grupo("🧲 Stickers de nevera", vis.filter(i=>i.slot==="sticker"), y, "Se pegan en la puerta de la nevera (pestaña Nevera).");
  return "";
}
V.tiendita = () => { const y = yoA() || "Achi";
  return `${puestito(y)}<div class="fi-tabs">${ESTANTES.map(([k,e,n])=>`<button class="${estante===k?"on":""}" onclick="FIestante('${k}')"><span>${e}</span>${n}</button>`).join("")}</div><div class="fi-cont">${contenido(y)}</div>`; };
window.FIestante = k => { estante = k; pintar(); };

/* ---------- ficha de producto y compra ---------- */
window.FIver = id => {
  const it = ITEMS.find(i=>i.id===id); if(!it) return; const y = yoA() || "Achi", o = otraDe(y), por = POR_PERSONA.has(it.slot), p = precio(it);
  const mio = por ? tiene(id, y) : (it.slot!=="vale" && tiene(id)), suyo = por && tiene(id, o);
  let acc = "";
  if(it.slot==="vale") acc = `<button class="fi-comprar" onclick="FIcomprar('${id}','${y}')">Comprar vale · ${p} 🪙</button>`;
  else if(mio){
    if(por) acc = vestido(y, it.slot)===id ? `<button class="ghost" onclick="FIponer('${id}')">Quitármelo</button>` : `<button class="fi-comprar" onclick="FIponer('${id}')">${it.slot==="golpe"?"Usar este golpe":"Ponérmelo"} ✨</button>`;
    else if(it.slot==="escenario") acc = `<button class="fi-comprar" onclick="cerrar();PLabrir();PLopc('escena','${it.esc}')">🥊 Jugar aquí</button>`;
    else acc = activo(it) ? `<button class="ghost" onclick="FIdeco('${id}')">Quitar</button>` : `<button class="fi-comprar" onclick="FIdeco('${id}')">Usar ✨</button>`;
  } else {
    acc = `<button class="fi-comprar" onclick="FIcomprar('${id}','${por?y:"Ambas"}')">${por?"Para mí":"Comprar para las dos"} · ${p} 🪙</button>`;
  }
  if(por && !suyo) acc += `<button class="ghost" onclick="FIcomprar('${id}','${o}')">🎁 Regalárselo a ${esc(o)} · ${p} 🪙</button>`;
  const big = (it.slot==="cabeza"||it.slot==="ropa") ? `<div class="fi-det-dos"><div><svg viewBox="-110 -125 220 240">${mascota(y,{[it.slot]:id})}</svg><small>Tú</small></div><div><svg viewBox="-110 -125 220 240">${mascota(o,{[it.slot]:id})}</svg><small>${esc(o)}</small></div></div>` : `<div class="fi-det-uno">${previa(it, y)}</div>`;
  abrir(`<div class="fi-det">${big}<h3>${esc(it.nom)}</h3>${it.txt?`<p class="muted">${esc(it.txt)}</p>`:""}${it.limitada?`<p class="fi-lim">⏳ Edición limitada · quedan ${diasQuedan(it)} días</p>`:""}
    <div class="fi-det-saldo">Tienes <b>${saldo(y)} 🪙</b>${saldo(y)<p && !mio ? ` · te faltan ${p-saldo(y)}` : ""}</div>
    <div class="fi-det-b">${acc}<button class="ghost" onclick="cerrar()">Seguir mirando</button></div></div>`);
};
window.FIcomprar = (id, para) => {
  const y = yoA(); if(!y){ try{ elegirPersona(); }catch(e){} return; }
  const it = ITEMS.find(i=>i.id===id); if(!it || !enTemporada(it)) return; const p = precio(it);
  if(saldo(y) < p){ toast(`🪙 Te faltan ${p-saldo(y)} fichas. ¡A jugar un rato! 🎲`); sonar("error"); const d = document.querySelector(".fi-det"); d && (d.classList.remove("fi-no"), void d.offsetWidth, d.classList.add("fi-no")); return; }
  vTienda().push({ id:uid(), item:id, de:y, para, coste:p, f:new Date().toISOString() });
  if(it.slot==="vale"){ vVales().push({ id:uid(), item:id, de:y, para:otraDe(y), estado:"activa", f:new Date().toISOString() }); }
  else if(POR_PERSONA.has(it.slot) && para===y){ S.vestir = { ...(S.vestir||{}), [y]: { ...((S.vestir||{})[y]||{}), [it.slot]: id } }; }
  else if(!POR_PERSONA.has(it.slot) && it.slot!=="escenario"){ aplicarDeco(it, true); }
  guardar(); cerrar(); animCompra(it, para, y);
  const o = otraDe(y);
  try{
    if(it.slot==="vale") avisarA(o, `🎟️ ${y} tiene un vale`, `"${it.nom}". Lo canjeará cuando quiera 😏`, "./?v=tiendita", "vale");
    else if(para===o) avisarA(o, "🎁 ¡Un regalo de la tiendita!", `${y} te ha regalado: ${it.nom}. Póntelo en 🎒 Lo mío`, "./?v=tiendita&estante=mio", "tiendita");
    else if(para==="Ambas") avisarA(o, "✨ Novedad en casa", `${y} ha comprado: ${it.nom}`, "./?v=tiendita", "tiendita");
  }catch(e){}
};
function animCompra(it, para, y){
  const el = document.createElement("div"); el.className = "fi-compra";
  const txt = it.slot==="vale" ? "¡Vale guardado!" : para===y ? "¡Es tuyo!" : para==="Ambas" ? "¡Para las dos!" : `¡Regalo para ${para}!`;
  const pista = it.slot==="vale" ? `Está en 🎒 Lo mío: pulsa «Canjear» cuando quieras` : (para!==y && para!=="Ambas") ? `A ${esc(para)} le llega el aviso y se lo pone desde 🎒 Lo mío`
    : it.slot==="cabeza"||it.slot==="ropa" ? "Ya lo llevas puesto ✨ Míralo en Inicio" : it.slot==="traje" ? "Ya lo llevas en Vachi Combate 🥋" : it.slot==="golpe" ? "Ya es tu especial: pulsa ✨ en Vachi Combate"
    : it.slot==="escenario" ? "Elígelo en «Escenario» al empezar un combate" : it.slot==="sticker" ? "Ya está pegado en la puerta de la nevera 🧲" : "Ya está puesto en los dos móviles ✨";
  el.innerHTML = `<div class="fi-compra-in"><div class="fi-compra-bolsa"><svg viewBox="-60 -70 120 130"><path d="M-40 -30 H40 L48 52 H-48Z" fill="#F0508C"/><path d="M-40 -30 H40 L42 -18 H-42Z" fill="#c93a6f"/><path d="M-18 -30 V-44 Q0 -66 18 -44 V-30" stroke="#1E1528" stroke-width="5" fill="none"/><path transform="translate(0 14) scale(2)" d="${CORAZON}" fill="#ffd36b"/></svg><div class="fi-compra-item">${previa(it, para==="Ambas"||it.slot==="vale"?y:para)}</div></div><b>${txt}</b><small>${esc(it.nom)}</small><em class="fi-pista">${pista}</em></div>`;
  for(let i=0;i<10;i++){ const c = document.createElement("i"); c.className = "fi-moneda-vuela"; c.textContent = "🪙"; c.style.setProperty("--x", (Math.random()*200-100)+"px"); c.style.animationDelay = (i*60)+"ms"; el.appendChild(c); }
  el.onclick = () => el.remove(); document.body.appendChild(el); sonar("monedas"); setTimeout(()=>sonar("exito"), 500);
  try{ confeti(); }catch(e){}
  setTimeout(()=>{ el.classList.add("fuera"); setTimeout(()=>el.remove(), 400); }, 3600); pintar();
}
window.FIponer = id => { const y = yoA(); if(!y) return; const it = ITEMS.find(i=>i.id===id); if(!it) return;
  const cur = vestido(y, it.slot); S.vestir = { ...(S.vestir||{}), [y]: { ...((S.vestir||{})[y]||{}), [it.slot]: cur===id ? null : id } };
  guardar(); sonar("toque"); cerrar(); pintar(); };
window.FIquitarTodo = () => { const y = yoA(); S.vestir = { ...(S.vestir||{}), [y]: { ...((S.vestir||{})[y]||{}), cabeza:null, ropa:null } }; guardar(); pintar(); };

/* ---------- decoración ---------- */
function aplicarDeco(it, poner){
  const d = { tema:null, marco:null, stickers:[], ...(S.deco||{}) };
  if(it.slot==="tema") d.tema = poner ? it.id : null;
  if(it.slot==="marco") d.marco = poner ? it.id : null;
  if(it.slot==="sticker"){ const s = new Set(d.stickers||[]); poner ? s.add(it.id) : s.delete(it.id); d.stickers = [...s]; }
  S.deco = d;
}
window.FIdeco = id => { const it = ITEMS.find(i=>i.id===id); if(!it) return; aplicarDeco(it, !activo(it)); guardar(); cerrar(); sonar("toque"); pintar(); };
function ponerDeco(){
  const d = (typeof S!=="undefined" && S && S.deco) || {}; const b = document.body; if(!b) return;
  const quiere = [d.tema ? "tema-"+d.tema.replace("tema-","") : "", d.marco||""].filter(Boolean);
  [...b.classList].filter(c=>c.startsWith("tema-")||c.startsWith("marco-")).forEach(c=>{ if(!quiere.includes(c)) b.classList.remove(c); });
  quiere.forEach(c=>b.classList.add(c));
}
setInterval(ponerDeco, 1500);
// stickers en la puerta de la nevera
const POS = [[22,18,-8],[150,26,10],[34,120,6],[170,150,-6],[90,70,4],[140,250,-10],[30,230,8],[180,90,-4],[80,190,12]];
function stickersHTML(){ const st = ((S.deco||{}).stickers||[]); if(!st.length) return "";
  return `<div class="fi-nev-st">${st.map((id,i)=>{ const [x,y,r] = POS[i%POS.length]; return `<span style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">${stickerSVG(id, 1)}</span>`; }).join("")}</div>`; }

/* ---------- vales canjeables ---------- */
function misVales(y){
  const mios = vVales().filter(v=>v.de===y && v.estado!=="cumplida"), debo = vVales().filter(v=>v.para===y && v.estado!=="cumplida");
  if(!mios.length && !debo.length) return "";
  const nom = v => ITEMS.find(i=>i.id===v.item) || { nom:v.item, emo:"🎟️" };
  return `<div class="fi-grupo"><h3>🎟️ Vuestros vales</h3>
    ${mios.map(v=>{ const it = nom(v); return `<div class="fi-vale-fila"><span>${it.emo}</span><div class="grow"><b>${esc(it.nom)}</b><small>${v.estado==="pedida"?`⏳ Canjeado: ${esc(v.para)} lo tiene que cumplir`:`Te lo debe ${esc(v.para)}`}</small></div>${v.estado==="activa"?`<button class="small" onclick="FIcanjear('${v.id}')">Canjear</button>`:""}</div>`; }).join("")}
    ${debo.map(v=>{ const it = nom(v); return `<div class="fi-vale-fila debo"><span>${it.emo}</span><div class="grow"><b>${esc(it.nom)}</b><small>${v.estado==="pedida"?`🔔 ¡${esc(v.de)} lo ha canjeado!`:`Se lo debes a ${esc(v.de)} 😅`}</small></div>${v.estado==="pedida"?`<button class="small" onclick="FIcumplirVale('${v.id}')">¡Hecho! 💝</button>`:""}</div>`; }).join("")}</div>`;
}
window.FIcanjear = id => { const v = vVales().find(x=>x.id===id); if(!v) return; const it = ITEMS.find(i=>i.id===v.item) || {};
  v.estado = "pedida"; v.pedido = new Date().toISOString(); guardar(); sonar("envio");
  try{ avisarA(v.para, `🎟️ ¡${v.de} canjea un vale!`, it.id==="v-enfado" ? "Comodín de enfado: paramos y nos abrazamos 🫂" : `"${it.nom}". ¡Te toca cumplirlo!`, "./?v=tiendita", "vale-"+v.id); }catch(e){}
  if(it.id==="v-enfado") abrazo(v); else toast(`🎟️ Canjeado. ${v.para} ya lo sabe 😏`); pintar(); };
window.FIcumplirVale = id => { const v = vVales().find(x=>x.id===id); if(!v) return; const it = ITEMS.find(i=>i.id===v.item) || {};
  v.estado = "cumplida"; v.hecho = new Date().toISOString(); guardar(); sonar("exito"); try{ confeti(); }catch(e){}
  try{ avisarA(v.de, "💝 ¡Vale cumplido!", `${v.para} ha cumplido: ${it.nom}`, "./?v=tiendita", "vale-"+v.id); }catch(e){} pintar(); };
function abrazo(v){
  const el = document.createElement("div"); el.className = "fi-abrazo";
  el.innerHTML = `<div class="fi-abrazo-in"><svg viewBox="-150 -120 300 240"><g transform="translate(-40 0) scale(.6)">${modeloSVG("Vale","celebra")}</g><g transform="translate(40 0) scale(-.6 .6)">${modeloSVG("Achi","celebra")}</g></svg><b>Paramos y nos abrazamos 🫂</b><small>Comodín de enfado usado. Respirad, abrazo de 20 segundos, y luego habláis con calma.</small><div class="fi-abrazo-t" id="fiAbT">20</div><button onclick="this.closest('.fi-abrazo').remove()">Ya estamos mejor 💗</button></div>`;
  document.body.appendChild(el); sonar("amor");
  let n = 20; const t = setInterval(()=>{ n--; const e = document.getElementById("fiAbT"); if(!e || n<0){ clearInterval(t); return; } e.textContent = n || "💗"; }, 1000);
  for(let i=0;i<14;i++){ const c = document.createElement("i"); c.className = "fi-cor"; c.textContent = ["💗","💞","💖"][i%3]; c.style.left = (10+Math.random()*80)+"%"; c.style.animationDelay = (Math.random()*3)+"s"; el.appendChild(c); }
}
window.valesPendientes = () => { const y = yoA(); if(!y) return []; return vVales().filter(v=>v.para===y && v.estado==="pedida").map(v=>{ const it = ITEMS.find(i=>i.id===v.item)||{}; return { id:"vale"+v.id, ico:"🎟️", juego:"Vale canjeado", txt:`${v.de} canjea: ${it.nom||""}`, accion:`ir('tiendita')` }; }); };
// el comodín de enfado también se abre en el móvil de la otra
let abrazosVistos = null;
setInterval(()=>{ try{ const y = yoA(); if(!y || typeof S==="undefined") return; if(!abrazosVistos){ abrazosVistos = new Set(vVales().filter(v=>v.estado!=="activa").map(v=>v.id)); return; }
  vVales().forEach(v=>{ if(v.item==="v-enfado" && v.para===y && v.estado==="pedida" && !abrazosVistos.has(v.id)){ abrazosVistos.add(v.id); abrazo(v); } else if(v.estado!=="activa") abrazosVistos.add(v.id); }); }catch(e){} }, 2500);

/* ---------- marcador del mes y premio ---------- */
const PREMIOS = ["Desayuno en la cama 🥐","Masaje de 15 minutos 💆‍♀️","Elijo la peli y tú las palomitas 🎬","Te libro de una tarea de la semana ✋","Cena que cocinas tú 🍝","Paseo a donde yo quiera 🌅","Una tarde sin móviles, solo nosotras 📵","Un helado pagado por ti 🍦"];
function mesAnteriorConJuego(){ const ms = [...new Set(vLog().map(e=>mesDe(e.f)))].filter(m=>m<mesHoy()).sort(); return ms.length ? ms[ms.length-1] : null; }
function premioPendiente(){
  const m = mesAnteriorConJuego(); if(!m) return null; const mk = marcador(m); if(mk.Vale===mk.Achi) return null;
  const gan = mk.Vale>mk.Achi?"Vale":"Achi", id = "pm-"+m, p = (S.premiosMes||[]).find(x=>x.id===id) || null;
  if(p && p.cumplido) return null; return { id, mes:m, gan, per:otraDe(gan), mk, p };
}
function marcadorHTML(){
  const mes = mesHoy(), m = marcador(mes), tot = m.Vale+m.Achi, lider = m.Vale===m.Achi ? null : (m.Vale>m.Achi?"Vale":"Achi");
  const hd = new Date(), fin = new Date(hd.getFullYear(), hd.getMonth()+1, 0).getDate() - hd.getDate(), pv = tot ? m.Vale/tot*100 : 50;
  const pp = premioPendiente(), y = yoA(); let premio = "";
  if(pp){
    if(!pp.p) premio = pp.gan===y
      ? `<div class="fi-premio"><b>🏆 ¡Ganaste ${nombreMes(pp.mes)} ${pp.mk[pp.gan]}–${pp.mk[pp.per]}!</b><small>Elige tu premio. ${esc(pp.per)} lo tiene que cumplir 😏</small><div class="fi-premios">${PREMIOS.map((t,i)=>`<button class="chip" onclick="FIpremio(${i})">${esc(t)}</button>`).join("")}<button class="chip" onclick="FIpremio(-1)">✍️ Otro…</button></div></div>`
      : `<div class="fi-premio"><b>🏆 ${esc(pp.gan)} ganó ${nombreMes(pp.mes)}</b><small>Está eligiendo su premio… prepárate 😅</small></div>`;
    else premio = `<div class="fi-premio"><b>🏆 Premio de ${nombreMes(pp.mes)} para ${esc(pp.gan)}</b><div class="fi-premio-t">${esc(pp.p.premio)}</div>${pp.per===y?`<button onclick="FIcumplido()">¡Cumplido! 💝</button>`:`<small>${esc(pp.per)} te lo debe 😌</small>`}</div>`;
  }
  return `<div class="card fi-marc"><div class="fi-marc-h"><b>🏆 Marcador de ${nombreMes(mes)}</b><small>${fin===0?"¡Último día!":`Quedan ${fin} días`}</small></div>
    <div class="fi-vs"><div class="${lider==="Vale"?"lider":""}"><svg viewBox="-80 -110 160 140">${modeloSVG("Vale","feliz")}</svg><b style="color:${COLOR.Vale}">${m.Vale}</b><span>Vale${lider==="Vale"?" 👑":""}</span></div>
      <div class="fi-barra"><i style="width:${pv}%;background:${COLOR.Vale}"></i><i style="width:${100-pv}%;background:${COLOR.Achi}"></i></div>
      <div class="${lider==="Achi"?"lider":""}"><svg viewBox="-80 -110 160 140">${modeloSVG("Achi","feliz")}</svg><b style="color:${COLOR.Achi}">${m.Achi}</b><span>Achi${lider==="Achi"?" 👑":""}</span></div></div>
    <small class="muted">Fichas ganadas este mes. Quien gane el mes elige un premio de verdad y la otra lo cumple.</small>${premio}</div>`;
}
window.FImarcadorHTML = marcadorHTML;
window.FIpremio = i => { const pp = premioPendiente(); if(!pp || pp.gan!==yoA()) return;
  const g = t => { S.premiosMes = (S.premiosMes||[]).filter(x=>x.id!==pp.id).concat([{ id:pp.id, mes:pp.mes, gan:pp.gan, premio:t, f:new Date().toISOString() }]); guardar(); sonar("exito"); try{ confeti(); }catch(e){}
    try{ avisarA(pp.per, "🏆 ¡Premio del mes!", `${pp.gan} ha elegido: ${t}`, "./?v=juegos", "premio"); }catch(e){} pintar(); };
  if(i>=0) return g(PREMIOS[i]);
  abrir(`<h3>✍️ Tu premio</h3><input id="fiPrem" placeholder="Lo que quieras (con cariño 😇)"><div class="row" style="margin-top:12px"><span class="grow"></span><button onclick="(()=>{const v=document.getElementById('fiPrem').value.trim();if(v){cerrar();window._fiP(v)}})()">Elegir</button></div>`, d=>setTimeout(()=>d.querySelector("#fiPrem").focus(),50));
  window._fiP = g; };
window.FIcumplido = () => { const pp = premioPendiente(); if(!pp || !pp.p) return; const p = (S.premiosMes||[]).find(x=>x.id===pp.id); p.cumplido = new Date().toISOString(); guardar(); sonar("exito"); try{ confeti(); }catch(e){}
  try{ avisarA(pp.gan, "💝 ¡Premio cumplido!", `${pp.per} ha cumplido: ${p.premio}`, "./?v=juegos", "premio"); }catch(e){} pintar(); };

/* ---------- conexión con la app ---------- */
document.addEventListener("DOMContentLoaded", ()=>{
  const bj = V.juegos;
  V.juegos = () => { let h = bj(); const y = yoA() || "Achi";
    const bloque = `<button class="fi-tile" onclick="ir('tiendita')"><span class="fi-tile-toldo"></span><span class="fi-tile-m">🪙</span><span class="grow"><b>${saldo(y)} fichas</b><small>La tiendita: armario, combate, cartas y decoración</small></span><i>›</i></button>${marcadorHTML()}`;
    const k = h.indexOf('<button class="pl-tile"'); return k>=0 ? h.slice(0,k) + bloque + h.slice(k) : bloque + h; };
  const bn = V.nevera;
  if(bn) V.nevera = () => { const h = bn(); const marca = `<div class="puerta n"`; const i = h.indexOf(marca); if(i<0) return h;
    const j = h.indexOf('<div class="manilla"></div>', i); if(j<0) return h; const k = j + '<div class="manilla"></div>'.length; return h.slice(0,k) + stickersHTML() + h.slice(k); };
  const bm = V.mas;
  if(bm) V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile fi-tile-mas" onclick="ir('tiendita')"><span>🛍️</span><b>La tiendita</b><small>${saldo(yoA()||"Achi")} 🪙 fichas</small></button>`);
  ponerDeco();
});

document.head.insertAdjacentHTML("beforeend", `<style>
/* temas de color (se aplican en los dos móviles) */
body.tema-conce{--pink:#ff7a4a;--pink-d:#e2582a;--lila:#8a4fd8;--pink2:#ffe6dc;--lila2:#f1e8ff;--bg:#fff4ee;--grad:linear-gradient(135deg,#ffb06b 0%,#ff7a4a 40%,#8a4fd8 100%)}
body.tema-telaviv{--pink:#1fa2c8;--pink-d:#16809f;--lila:#ff9f2a;--pink2:#e2f6fc;--lila2:#fff3e0;--bg:#f1fafd;--grad:linear-gradient(135deg,#5ad1f0 0%,#1fa2c8 45%,#ffb84a 100%)}
body.tema-lavanda{--pink:#a07cff;--pink-d:#7f5ae6;--lila:#6b4fd8;--pink2:#f1ecff;--lila2:#ebe5ff;--bg:#f7f4ff;--grad:linear-gradient(135deg,#c9b4ff 0%,#a07cff 45%,#6b4fd8 100%)}
body.tema-menta{--pink:#22b38a;--pink-d:#16906e;--lila:#2f86c9;--pink2:#e3f8f0;--lila2:#e5f1fb;--bg:#f2fbf8;--grad:linear-gradient(135deg,#7ee0c0 0%,#22b38a 45%,#2f86c9 100%)}
body.tema-rosa{--pink:#d98a8a;--pink-d:#bf6f6f;--lila:#b8865a;--pink2:#fbecea;--lila2:#f6ede4;--bg:#fff8f5;--grad:linear-gradient(135deg,#f3c1b6 0%,#d98a8a 45%,#b8865a 100%)}
body[class*="tema-"]{background:var(--bg)}
/* marcos de Inicio */
body.marco-dorado .vivo .esc,.fi-marco-prev.marco-dorado .esc{border:4px solid #e0b23a;box-shadow:inset 0 0 0 3px #fff3c4,0 6px 16px rgba(224,178,58,.45)}
body.marco-polaroid .vivo .esc,.fi-marco-prev.marco-polaroid .esc{background:#fff!important;padding:7px 7px 0;border-radius:6px!important;box-shadow:0 6px 16px rgba(30,21,40,.25);transform:rotate(-1.5deg)}
body.marco-polaroid .vivo .esc+.esc{transform:rotate(1.5deg)}body.marco-polaroid .vivo .lbl{font-family:Caveat,cursive;font-size:1rem}
body.marco-flores .vivo .esc,.fi-marco-prev.marco-flores .esc{border:3px solid #ffb3cf;overflow:visible!important}
body.marco-flores .vivo .esc::before,.fi-marco-prev.marco-flores .esc::before{content:"🌸🌼";position:absolute;top:-10px;left:-8px;font-size:20px;z-index:3}
body.marco-flores .vivo .esc::after,.fi-marco-prev.marco-flores .esc::after{content:"🌷🌸";position:absolute;bottom:20px;right:-8px;font-size:20px;z-index:3}
body.marco-luces .vivo .esc,.fi-marco-prev.marco-luces .esc{border:5px dotted #ffd36b;animation:fi-luces 1.2s steps(2) infinite}
@keyframes fi-luces{50%{border-color:#ff7a8a}}
body.marco-neon .vivo .esc,.fi-marco-prev.marco-neon .esc{border:2px solid #7ff0ff;box-shadow:0 0 10px #7ff0ff,0 0 22px #7C5CFF,inset 0 0 10px #7ff0ff;animation:fi-neon 3s infinite}
@keyframes fi-neon{0%,92%,100%{opacity:1}94%{opacity:.6}96%{opacity:1}97%{opacity:.7}}
/* stickers en la nevera */
.fi-nev-st{position:absolute;inset:0;pointer-events:none;z-index:2}.fi-nev-st span{position:absolute;filter:drop-shadow(0 2px 2px rgba(0,0,0,.2))}
/* tienda */
.fi-puesto{position:relative;margin:-4px -4px 10px}
.fi-puesto-svg{display:block;width:100%;height:auto;filter:drop-shadow(0 10px 22px rgba(240,80,140,.2))}
.fi-dep{animation:fi-dep 2.6s ease-in-out infinite}@keyframes fi-dep{50%{transform:translateY(-3px)}}
.fi-toldo{animation:fi-toldo 4s ease-in-out infinite;transform-origin:50% 0}@keyframes fi-toldo{50%{transform:scaleY(1.04)}}
.fi-bolsa{position:absolute;right:10px;bottom:8px;display:flex;align-items:center;gap:6px;background:#1E1528;color:#fff;border-radius:16px;padding:5px 10px 5px 12px;white-space:nowrap;box-shadow:0 6px 16px rgba(30,21,40,.35)}.fi-bolsa>div{display:flex;align-items:center;gap:7px}
.fi-bolsa small{display:block;font-size:.62rem;opacity:.7;font-weight:700;text-transform:uppercase}.fi-bolsa b{font:700 1.4rem/1 Fredoka,system-ui;color:#ffd36b}.fi-bolsa span{font-size:1.5rem;animation:fi-gira 3s infinite}
.fi-bolsa em{position:absolute;top:50%;margin-top:-11px;right:calc(100% + 6px);font-style:normal;font-size:.7rem;background:#fff;color:#1E1528;border-radius:99px;padding:2px 8px;box-shadow:0 2px 6px #0002;white-space:nowrap}
@keyframes fi-gira{50%{transform:rotateY(180deg)}}
.fi-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:none}.fi-tabs::-webkit-scrollbar{display:none}
.fi-tabs button{flex:0 0 auto;display:flex;align-items:center;gap:5px;background:#fff;color:var(--ink);border:1.5px solid #ece4f2;box-shadow:none;border-radius:999px;padding:8px 13px;font-weight:700;font-size:.85rem}
.fi-tabs button.on{background:#1E1528;color:#fff;border-color:#1E1528}
.fi-grupo{margin:10px 0 16px}.fi-grupo h3{margin:0 2px 6px;font-size:1rem}.fi-nota{margin:-2px 2px 8px;font-size:.82rem}
.fi-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
@media(min-width:520px){.fi-grid{grid-template-columns:repeat(3,1fr)}}
.fi-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 8px 10px;border-radius:20px;background:#fff;border:2px solid #f0e8f6;color:var(--ink);box-shadow:0 4px 12px rgba(30,21,40,.05);text-align:center;overflow:hidden;transition:transform .15s}
.fi-item:active{transform:scale(.97)}.fi-item b{font-size:.84rem;line-height:1.2}
.fi-item.mio{border-color:#d9ccff}.fi-item.puesto{border-color:#F0508C;box-shadow:0 0 0 3px #F0508C22}
.fi-item.limitada{background:linear-gradient(160deg,#fff8e1,#fff)}
.fi-precio{font-style:normal;font-weight:800;font-size:.85rem;background:#fff3c4;color:#7a4a06;border-radius:99px;padding:3px 10px}.fi-precio.ofe{background:#F0508C;color:#fff}.fi-precio s{opacity:.7;font-weight:600}
.fi-tag{font-style:normal;font-size:.75rem;font-weight:800;color:#6b4fd8;background:#efebff;border-radius:99px;padding:3px 10px}.fi-tag.puesto{background:#F0508C;color:#fff}
.fi-regalo{color:#F0508C;font-weight:800;font-size:.7rem}
.fi-cinta{position:absolute;top:10px;left:-30px;transform:rotate(-35deg);background:#F0508C;color:#fff;font-size:.62rem;font-weight:800;padding:2px 34px;z-index:2}.fi-cinta.lim{background:#8f6500;left:-36px;font-size:.55rem}
.fi-prev{width:100%;height:104px}
.fi-traje{width:100%;height:104px;border-radius:14px;display:grid;place-items:center;overflow:hidden}.fi-traje svg{height:104px}
.fi-traje-kimono{background:repeating-linear-gradient(45deg,#f7f7f7 0 10px,#eee 10px 20px)}.fi-traje-espacial{background:radial-gradient(circle at 70% 30%,#3a3f8a,#0b1035)}.fi-traje-armadura{background:linear-gradient(135deg,#fff3c4,#e0a400)}
.fi-golpe{position:relative;overflow:hidden}.fi-golpe>i{position:absolute;left:8%;right:30%;top:50%;height:6px;margin-top:-3px;border-radius:9px;background:linear-gradient(90deg,transparent,var(--gc));opacity:.7;animation:fi-gestela 1.4s ease-in-out infinite}
.fi-golpe>span{position:absolute;left:50%;top:50%;width:3rem;height:3rem;margin:-1.5rem 0 0 -1.5rem;display:grid;place-items:center;font-size:2.6rem;line-height:1;animation:fi-gvuela 1.4s ease-in-out infinite;filter:drop-shadow(0 0 10px var(--gc))}
.fi-golpe>b{position:absolute;right:8px;top:8px;font:700 .8rem Fredoka,system-ui;color:#fff;-webkit-text-stroke:3px #1E1528;paint-order:stroke;transform:rotate(-8deg);animation:fi-ggrito 1.4s ease-in-out infinite}
@keyframes fi-gvuela{0%{left:20%}60%{left:72%}100%{left:20%}}@keyframes fi-gestela{50%{opacity:.25}}@keyframes fi-ggrito{0%,55%{opacity:0;transform:scale(.6) rotate(-8deg)}65%,85%{opacity:1;transform:scale(1.1) rotate(-8deg)}}
.fi-g-gira>span{animation:fi-gvuela 1.4s ease-in-out infinite,fi-ggira .5s linear infinite}@keyframes fi-ggira{to{rotate:360deg}}
.fi-g-bota>span{animation:fi-gvuela 1.4s ease-in-out infinite,fi-gbota .35s ease-in-out infinite alternate}@keyframes fi-gbota{to{translate:0 -18px}}
.fi-g-ondula>span,.fi-g-zig>span{animation:fi-gvuela 1.4s ease-in-out infinite,fi-gbota .22s ease-in-out infinite alternate}
.fi-g-crece>span{animation:fi-gvuela 1.4s ease-in-out infinite,fi-gcrece 1.4s ease-in infinite}@keyframes fi-gcrece{0%{scale:.6}70%{scale:1.5}}
.fi-g-arco>span{animation:fi-gvuela 1.4s ease-in-out infinite,fi-garco 1.4s ease-in-out infinite}@keyframes fi-garco{0%,100%{translate:0 0}30%{translate:0 -26px}}
.fi-golpe{width:100%;height:104px;border-radius:14px;background:radial-gradient(circle,#3a2470,#140d24);display:grid;place-items:center}.fi-golpe svg{width:70%;animation:fi-golpe 1.4s ease-in-out infinite}@keyframes fi-golpe{50%{transform:translateX(10px) scale(1.08)}}
.fi-esc{width:100%;height:96px;object-fit:cover;border-radius:12px;display:block;background:#eee}
.fi-vale{width:100%;height:96px;border-radius:12px;background:linear-gradient(135deg,#fff3c4,#ffd36b);border:2px dashed #e0a400;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}
.fi-vale::before,.fi-vale::after{content:"";position:absolute;top:50%;width:16px;height:16px;border-radius:50%;background:#fff;transform:translateY(-50%)}.fi-vale::before{left:-10px}.fi-vale::after{right:-10px}
.fi-vale span{font-size:1.8rem}.fi-vale b{font:700 .7rem Fredoka;letter-spacing:2px;color:#7a4a06}.fi-vale small{font-size:.7rem;color:#7a4a06;font-weight:700;padding:0 8px}
.fi-tema{width:100%;height:96px;border-radius:12px;display:flex;align-items:flex-end;justify-content:center;gap:6px;padding:10px}.fi-tema i{width:22px;height:22px;border-radius:50%;border:3px solid #fff}
.fi-marco-prev{width:100%;height:110px;display:grid;place-items:center}.fi-marco-prev .esc{position:relative;width:78px;border-radius:16px;overflow:hidden;background:linear-gradient(#ffe1ec,#efe6ff)}.fi-marco-prev svg{display:block;width:100%}
.fi-st-prev{width:100%;height:96px;border-radius:12px;background:linear-gradient(100deg,#d7dade,#f7f8fa 40%,#e4e6ea);display:grid;place-items:center}
.fi-oferta{display:flex;gap:10px;align-items:center;padding:14px;border-radius:22px;background:radial-gradient(130% 130% at 0% 0%,#ffe1ec,#fff3c4);border:2px solid #ffd36b;margin-bottom:12px}
.fi-oferta-t{flex:1}.fi-oferta-t small{display:block;font-weight:800;color:#c93a6f;text-transform:uppercase;font-size:.7rem}.fi-oferta-t b{display:block;font:700 1.25rem/1.15 Fredoka,system-ui}.fi-oferta-t span{display:block;font-size:.85rem;margin:2px 0 8px}
.fi-oferta-p{width:130px;flex:none}.fi-oferta-p>*{height:110px!important}
.fi-prox{display:flex;flex-direction:column;gap:6px}.fi-prox span{background:#fbf8fd;border-radius:12px;padding:8px 12px;font-weight:700;font-size:.85rem}.fi-prox small{color:var(--muted);font-weight:600}
.fi-espejo{display:flex;gap:12px;align-items:center;background:radial-gradient(circle at 30% 40%,#fff,#f3efff);border-radius:22px;padding:10px 14px;border:2px solid #ece4f2;margin-bottom:6px}
.fi-espejo svg{width:120px;height:130px;flex:none}.fi-espejo b{display:block;font-family:Fredoka}.fi-espejo small{display:block;color:var(--muted);font-size:.78rem;margin:4px 0 8px}.fi-juego{display:block;font-style:normal;font-weight:800;color:#F0508C;font-size:.85rem}
.fi-jugar{width:100%;margin-top:4px}
.fi-det{text-align:center}.fi-det h3{margin:8px 0 4px}.fi-det .muted{margin:0 0 8px}
.fi-det-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fi-det-dos div{background:radial-gradient(circle,#fff,#f3efff);border-radius:18px;padding:6px}.fi-det-dos svg{width:100%;height:150px}.fi-det-dos small{font-weight:800;color:var(--muted)}
.fi-det-uno>*{height:150px!important;width:100%}
.fi-lim{color:#b07a00;font-weight:800;font-size:.85rem}
.fi-det-saldo{margin:6px 0 12px;font-size:.9rem}
.fi-det-b{display:flex;flex-direction:column;gap:8px}.fi-comprar{background:linear-gradient(180deg,#ffe58a,#ffb84a)!important;color:#5a3a06!important;font-weight:800;box-shadow:0 4px 0 #c97a1a!important}
.fi-no{animation:fi-no .4s}@keyframes fi-no{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.fi-compra{position:fixed;inset:0;z-index:8700;display:grid;place-items:center;background:rgba(30,21,40,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);animation:hc-in .25s}.fi-compra.fuera{animation:hc-out .4s forwards}
.fi-pista{font-style:normal;font-weight:700;font-size:.9rem;background:rgba(255,255,255,.16);border-radius:14px;padding:8px 14px;max-width:290px;margin-top:4px}
.fi-guia{display:flex;flex-direction:column;gap:6px;background:linear-gradient(135deg,#fff7e0,#ffeef5);border:2px solid #ffe08a;border-radius:20px;padding:12px 14px;margin-bottom:10px;font-size:.84rem;line-height:1.35}.fi-guia>b{font:700 1rem Fredoka,system-ui}
.fi-mio{display:flex;align-items:center;gap:10px;padding:8px;border-radius:16px;background:var(--card,#fff);border:2px solid var(--line,#eee);margin-bottom:8px;cursor:pointer}.fi-mio.on{border-color:#7ed6a5;background:#f2fff7}
.fi-mio-p{width:64px;height:64px;flex:none;border-radius:12px;overflow:hidden;display:grid;place-items:center}.fi-mio-p>*{transform:scale(.62);transform-origin:center}.fi-mio-p>svg{transform:none;width:100%;height:100%;background:#fbf3fa}.fi-mio b{display:block;font-size:.9rem}.fi-mio small{display:block;font-size:.74rem;color:var(--muted)}
.fi-compra-in{text-align:center;color:#fff;display:flex;flex-direction:column;align-items:center;gap:6px}.fi-compra-in b{font:700 1.7rem Fredoka,system-ui}.fi-compra-in small{opacity:.85}
.fi-compra-bolsa{position:relative;width:180px;height:190px;animation:fi-bolsa .7s cubic-bezier(.3,1.6,.5,1)}.fi-compra-bolsa svg{width:100%;height:100%}
.fi-compra-item{position:absolute;left:50%;top:0;width:120px;transform:translateX(-50%);animation:fi-sale .9s .35s cubic-bezier(.3,1.5,.5,1) both}.fi-compra-item>*{height:110px!important;width:120px}
@keyframes fi-bolsa{from{transform:scale(.3) rotate(-20deg)}}@keyframes fi-sale{from{transform:translate(-50%,80px) scale(.3);opacity:0}to{transform:translate(-50%,-70px)}}
.fi-moneda-vuela{position:absolute;left:50%;top:50%;font-style:normal;font-size:24px;animation:fi-mv 1s ease-in forwards;opacity:0}
@keyframes fi-mv{0%{opacity:1;transform:translate(var(--x),-260px)}100%{opacity:0;transform:translate(-10px,20px) scale(.5)}}
.fi-vale-fila{display:flex;align-items:center;gap:10px;background:#fff;border:2px dashed #ffd36b;border-radius:16px;padding:10px 12px;margin-top:8px}.fi-vale-fila>span{font-size:1.6rem}.fi-vale-fila b{display:block}.fi-vale-fila small{color:var(--muted);font-size:.78rem}
.fi-vale-fila.debo{border-color:#F0508C;background:#fff5f9}
.fi-abrazo{position:fixed;inset:0;z-index:8800;display:grid;place-items:center;background:radial-gradient(circle,#ffb3cf,#c93a6f);overflow:hidden;animation:hc-in .4s}
.fi-abrazo-in{position:relative;z-index:2;text-align:center;color:#fff;padding:20px;display:flex;flex-direction:column;align-items:center;gap:8px}.fi-abrazo-in svg{width:280px;animation:fi-dep 2s infinite}
.fi-abrazo-in b{font:700 1.6rem Fredoka,system-ui}.fi-abrazo-in small{max-width:300px;opacity:.95}.fi-abrazo-t{font:700 3rem Fredoka,system-ui}
.fi-cor{position:absolute;bottom:-40px;font-style:normal;font-size:28px;animation:fi-sube 4s linear infinite}@keyframes fi-sube{to{transform:translateY(-110vh) rotate(30deg)}}
.fi-tile{display:flex;align-items:center;gap:12px;width:100%;padding:14px;margin:0 0 12px;border:0;border-radius:20px;text-align:left;color:#5a3a06;background:linear-gradient(135deg,#fff3c4,#ffd36b);box-shadow:0 8px 20px rgba(255,184,74,.3);position:relative;overflow:hidden;padding-top:22px}
.fi-tile-toldo{position:absolute;left:0;right:0;top:0;height:12px;background:repeating-linear-gradient(90deg,#FF7A8A 0 18px,#fff 18px 36px);border-radius:0 0 8px 8px}
.fi-tile-m{font-size:2rem}.fi-tile b{display:block;font:700 1.2rem Fredoka,system-ui}.fi-tile small{font-size:.78rem;opacity:.85}.fi-tile i{font-style:normal;font-size:1.5rem}
.fi-marc-h{display:flex;justify-content:space-between;align-items:baseline;gap:2px 12px;flex-wrap:wrap}.fi-marc-h small{color:var(--muted)}
.fi-vs{display:flex;align-items:center;gap:8px;margin:8px 0}.fi-vs>div:not(.fi-barra){display:flex;flex-direction:column;align-items:center;width:74px}
.fi-vs svg{width:60px;height:52px}.fi-vs b{font:700 1.5rem/1 Fredoka,system-ui}.fi-vs span{font-size:.75rem;font-weight:700}
.fi-vs .lider svg{animation:fi-dep 1.2s ease-in-out infinite}
.fi-barra{flex:1;display:flex;height:14px;border-radius:99px;overflow:hidden;background:#eee}.fi-barra i{display:block;height:100%;transition:width .6s}
.fi-premio{margin-top:12px;background:linear-gradient(135deg,#fff8e1,#ffeef6);border-radius:16px;padding:12px;text-align:center}.fi-premio b{display:block}.fi-premio small{display:block;color:var(--muted);margin:2px 0 8px}
.fi-premio-t{font:700 1.15rem Fredoka,system-ui;margin:6px 0 10px}.fi-premios{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
</style>`);
})();
