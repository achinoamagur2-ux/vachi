/* =====================================================================
   Vachi · 📖 Aventura a dos finales — 3/5: el director
   Lee un guion en líneas y lo rueda: cámara, clima, efectos, música,
   voces y subtítulos. El mismo formato sirve para las historias escritas
   a mano y para las que escribe la IA:

     LUGAR: bosque | noche | niebla        MUSICA: misterio
     N: texto del narrador                 VALE (miedo, corre): texto
     ACTO: Vale=trepar, Achi=caer          ENTRA: zorro · SALE: zorro
     ZORRO (feliz): texto                  PON: hoguera · QUITA: hoguera
     OBJETO: mapa | texto                  FX: temblor
     DECIDE VALE: pregunta / A) … líneas … / B) … líneas … / FIN
     RETO: ritmo | texto / BIEN) … / MAL) … / FIN
     SECRETO: pregunta / A) … / B) … / C) …
     SI A) … FIN   (A, B, C, GIRO, IDEA, ORO, PLATA, VALE=A, ACHI=B)

   Lo que no entiende lo salta: una línea rara de la IA nunca para la peli.
   ===================================================================== */
(function(){
"use strict";
const A = window.AV_, { W, L, TAU, rad, cl, mez, sua, azar, de, lienzo, rr, corazon, CARA, POSES, EMO, ALIAS_ACC, ALIAS_EMO, OBJ, COSA, crearActriz, actriz, ponerAcc, HORAS, LUGARES, ALIAS_LUGAR, BICHOS, ALIAS_BICHO } = A;
const limpio = s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9= ]/g," ").replace(/\s+/g," ").trim();
/* "bosque oscuro" → bosque: busca la primera palabra conocida */
function conocida(txt, tabla, alias){ const n = limpio(txt); if(!n) return null; for(const w of [n, ...n.split(" ")]){ if(tabla[w]) return w; if(alias && alias[w]) return alias[w]; if(w.endsWith("s")){ const u = w.slice(0,-1); if(tabla[u]) return u; if(alias && alias[u]) return alias[u]; } } return null; }
const CLIMAS = { nieve:1, lluvia:1, tormenta:1, niebla:1, hojas:1, luciernagas:1, polvo:1, burbujas:1, estrellas:1, ceniza:1, petalos:1, viento:1, ninguno:1 };
const FXS = { temblor:1, rayo:1, explosion:1, brillo:1, corazones:1, humo:1, confeti:1, agua:1, derrumbe:1, flash:1, viento:1, lento:1 };
const ALIAS_FX = { terremoto:"temblor", tiembla:"temblor", relampago:"rayo", trueno:"rayo", boom:"explosion", magia:"brillo", destello:"brillo", luz:"brillo", amor:"corazones", corazon:"corazones", polvo:"humo", fiesta:"confeti", salpicadura:"agua", splash:"agua", ola:"agua", avalancha:"derrumbe", rocas:"derrumbe", piedras:"derrumbe", fogonazo:"flash" };
const RETOS = { ritmo:1, rapido:1, equilibrio:1, flechas:1 };
const ALIAS_RETO = { tocar:"rapido", pulsar:"rapido", fuerza:"rapido", correr:"rapido", anillo:"ritmo", salto:"ritmo", tiempo:"ritmo", memoria:"flechas", pasos:"flechas", baile:"flechas", puente:"equilibrio" };
const MUSICAS = { aventura:1, misterio:1, ternura:1, tension:1, alegre:1, detective:1, espacio:1, epica:1, silencio:1 };
const ALIAS_MUS = { suspense:"tension", miedo:"misterio", romantica:"ternura", amor:"ternura", triste:"ternura", accion:"tension", feliz:"alegre", fiesta:"alegre", final:"epica", triunfo:"epica" };
const HORA_AL = { manana:"dia", tarde:"dia", mediodia:"dia", alba:"amanecer", ocaso:"atardecer", madrugada:"noche", oscuridad:"oscuro" };

/* ================= Leer el guion ================= */
function leerGuion(txt){
  const out = { titulo:"", nodos:[] }, pila = [];
  let lista = out.nodos;
  const cerrar = ()=>{ const p = pila.pop(); lista = pila.length ? pila[pila.length-1].lista : out.nodos; return p; };
  const abre = n=>{ lista.push(n); pila.push({ n, lista:null }); lista = null; };
  const mete = n=>{ if(lista) lista.push(n); };
  const cierraRamas = ()=>{ while(pila.length && ["decide","reto","secreto"].includes(pila[pila.length-1].n.t)) cerrar(); };
  for(let ln of String(txt||"").split(/\r?\n/)){
    ln = ln.replace(/^[\s>*#•-]+/,"").replace(/\*\*/g,"").trim(); if(!ln || /^(```|===|---)/.test(ln)) continue;
    if(/^FIN\b\.?$/i.test(ln)){ if(pila.length) cerrar(); continue; }
    let m = ln.match(/^SI\s+([A-ZÁÉÍÓÚa-z=0-9 ]{1,14})\)\s*(.*)$/);
    if(m){ cierraRamas(); while(pila.length && pila[pila.length-1].n.t==="si") cerrar(); const n = { t:"si", c:limpio(m[1]).toUpperCase().replace(/ /g,""), nodos:[] }; mete(n); pila.push({ n, lista:n.nodos }); lista = n.nodos; if(m[2]) mete({ t:"habla", q:"N", txt:m[2] }); continue; }
    const top = pila.length ? pila[pila.length-1] : null;
    m = ln.match(/^([A-D])\s*[).:]\s*(.+)$/);
    if(m && top && (top.n.t==="decide" || top.n.t==="secreto")){ const o = { txt:m[2].replace(/^["«]([^"»]*)["»]$/,"$1").slice(0,110), nodos:[] }; if(top.n.ops.length<4){ top.n.ops.push(o); top.lista = lista = o.nodos; } continue; }
    m = ln.match(/^(BIEN|MAL|EXITO|ÉXITO|FALLO)\s*[).:]\s*(.*)$/i);
    if(m && top && top.n.t==="reto"){ const k = /^(BIEN|E|É)/i.test(m[1]) ? "bien" : "mal"; top.lista = lista = top.n[k]; if(m[2]) mete({ t:"habla", q:"N", txt:m[2] }); continue; }
    m = ln.match(/^([^:()\[\]]{1,28}?)\s*(?:[(\[]([^)\]]*)[)\]])?\s*:\s*(.*)$/);
    if(!m){ if(ln.length>12 && lista) mete({ t:"habla", q:"N", txt:ln.slice(0,260) }); continue; }
    const K = limpio(m[1]).toUpperCase(), par = m[2]||"", v = m[3].trim(), partes = v.split("|").map(x=>x.trim());
    if(K==="TITULO" || K==="CAPITULO"){ if(!out.titulo) out.titulo = v.replace(/^["«]|["»]$/g,"").slice(0,60); continue; }
    if(K==="RESUMEN"){ out.resumen = v.slice(0,300); continue; }
    if(K==="LUGAR"){ cierraRamas(); const lug = conocida(partes[0],LUGARES,ALIAS_LUGAR); if(lug) mete({ t:"lugar", lug, hora:conocida(partes[1],HORAS,HORA_AL), clima:conocida(partes[2],CLIMAS,{ nevada:"nieve", llueve:"lluvia", nublado:"niebla", bruma:"niebla", despejado:"ninguno", tormentoso:"tormenta" }) }); continue; }
    if(K==="MUSICA"){ const mu = conocida(v,MUSICAS,ALIAS_MUS); if(mu) mete({ t:"musica", m:mu }); continue; }
    if(K==="FX" || K==="EFECTO"){ const f = conocida(v,FXS,ALIAS_FX); if(f) mete({ t:"fx", f }); continue; }
    if(K==="ENTRA" || K==="SALE"){ const b = conocida(v,BICHOS,ALIAS_BICHO); if(b) mete({ t:K==="ENTRA"?"entra":"sale", b, nom:nombreDe(v,b) }); continue; }
    if(K==="PON" || K==="QUITA"){ const b = conocida(v,COSA,{ fuego:"hoguera", fogata:"hoguera", carpa:"tienda", bote:"barca", ovni:"nave", tesoro:"cofre", piedra:"roca" }); if(b) mete({ t:K==="PON"?"pon":"quita", b }); continue; }
    if(K==="OBJETO"){ const o = conocida(partes[0],OBJ,{ cristal:"gema", diamante:"gema", joya:"gema", nota:"carta", diario:"libro", te:"taza", chocolate:"taza", foto:"camara", frasco:"pocion" }); mete({ t:"objeto", o:o||"carta", txt:(partes[1]||"").slice(0,200) }); continue; }
    if(K==="ACTO"){ const r = {}; v.split(/[,;]/).forEach(x=>{ const [a,b] = x.split("="); const q = limpio(a), acc = conocida(b,POSES,ALIAS_ACC); if(!acc) return; if(q==="vale"||q==="ambas"||q==="las dos") r.Vale = acc; if(q==="achi"||q==="ambas"||q==="las dos") r.Achi = acc; }); if(r.Vale||r.Achi) mete({ t:"acto", r }); continue; }
    m = K.match(/^DECIDE (VALE|ACHI)$/);
    if(m){ cierraRamas(); if(lista) abre({ t:"decide", q:m[1]==="VALE"?"Vale":"Achi", preg:v.slice(0,150), ops:[] }); continue; }
    if(K==="RETO"){ cierraRamas(); if(lista) abre({ t:"reto", tipo:conocida(partes[0],RETOS,ALIAS_RETO)||"ritmo", preg:(partes[1]||partes[0]).slice(0,110), bien:[], mal:[] }); continue; }
    if(K==="SECRETO"){ while(pila.length) cerrar(); abre({ t:"secreto", preg:v.slice(0,150), ops:[] }); continue; }
    if(!v || !lista) continue;
    let q = null, nom = "";
    if(K==="N"||K==="NARRADOR"||K==="NARRADORA") q = "N"; else if(K==="VALE") q = "Vale"; else if(K==="ACHI") q = "Achi"; else if(/^(LAS DOS|AMBAS|VALE Y ACHI|ACHI Y VALE)$/.test(K)) q = "2";
    else { const b = conocida(K,BICHOS,ALIAS_BICHO); if(b){ q = "b:"+b; nom = nombreDe(m0(ln),b); } else if(K.length<=24){ q = "b:*"; nom = titulo(m0(ln)); } else q = "N"; }
    const n = { t:"habla", q, txt:v.replace(/^["«“]|["»”]$/g,"").slice(0,300) }; if(nom) n.nom = nom;
    for(const tk of par.split(/[,;\/]/)){ const e = conocida(tk,EMO,ALIAS_EMO), a = conocida(tk,POSES,ALIAS_ACC), o = conocida(tk,OBJ); if(a && !n.a) n.a = a; else if(e && !n.e) n.e = e; else if(o) n.o = o; }
    mete(n);
  }
  // una decisión con menos de dos opciones no es una decisión
  const poda = l=>l.filter(n=>{ if(n.t==="decide"||n.t==="secreto"){ n.ops = n.ops.filter(o=>o.txt); if(n.ops.length<2) return false; n.ops.forEach(o=>o.nodos = poda(o.nodos)); } if(n.t==="reto"){ n.bien = poda(n.bien); n.mal = poda(n.mal); } if(n.t==="si") n.nodos = poda(n.nodos); return true; });
  out.nodos = poda(out.nodos);
  let kd = 0, kr = 0; const num = l=>l.forEach(n=>{ if(n.t==="decide"){ n.k = kd++; n.ops.forEach(o=>num(o.nodos)); } if(n.t==="reto"){ n.k = kr++; num(n.bien); num(n.mal); } if(n.t==="si") num(n.nodos); }); num(out.nodos);
  return out;
}
const m0 = ln=>ln.split(/[(\[:]/)[0].trim();
const titulo = s=>s.toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase()).slice(0,24);
const nombreDe = (v,b)=>{ const t = titulo(String(v).trim()); return t && t.length<=22 ? t : BICHOS[b].nom; };
function resumenGuion(g){ let habla = 0, dec = 0, ret = 0, sec = null; const anda = l=>l.forEach(n=>{ if(n.t==="habla") habla++; if(n.t==="decide"){ dec++; n.ops.forEach(o=>anda(o.nodos)); } if(n.t==="reto"){ ret++; anda(n.bien); anda(n.mal); } if(n.t==="si") anda(n.nodos); if(n.t==="secreto") sec = n; }); anda(g.nodos); return { habla, dec, ret, sec }; }

/* ================= Música y voces (sin archivos) ================= */
const Son = (()=>{
  let ac = null, sal = null, com = null, mus = null, dest = null, modo = null, reloj = 0, paso = 0, sig = 0;
  const pref = ()=>{ try{ return JSON.parse(localStorage.getItem("vachi-sonido")) || { son:true, vol:.6 }; }catch(e){ return { son:true, vol:.6 }; } };
  const MODOS = {   // acordes (semitonos desde La2=110) · compás en s · timbre · arpegio
    aventura:{ b:[[0,7,16,19],[5,12,16,21],[-4,8,12,19],[-2,10,14,19]], v:.24, on:"triangle", arp:[0,2,1,3,2,1,3,2], bajo:1, perc:1 },
    misterio:{ b:[[0,3,7,14],[-4,3,8,12],[1,5,8,13],[0,3,7,11]], v:.42, on:"sine", arp:[0,3,-1,2,-1,3,1,-1] },
    ternura: { b:[[3,10,15,19],[0,7,15,19],[-4,8,12,15],[-2,10,14,17]], v:.33, on:"sine", arp:[0,1,2,3,2,1,2,1], brillo:1 },
    tension: { b:[[0,3,6,12],[0,3,6,13],[-1,2,5,11],[0,4,7,10]], v:.17, on:"sawtooth", arp:[0,0,2,0,1,0,3,0], bajo:1, perc:2, suave:.4 },
    alegre:  { b:[[3,7,10,15],[8,12,15,20],[10,14,17,22],[3,7,10,19]], v:.2, on:"triangle", arp:[0,2,3,2,1,2,3,1], bajo:1, perc:1, brillo:1 },
    detective:{ b:[[0,7,10,15],[-2,5,10,14],[-4,3,8,12],[-5,2,7,11]], v:.3, on:"triangle", arp:[0,-1,2,1,-1,3,2,-1], bajo:2 },
    espacio: { b:[[0,7,14,19],[3,10,17,22],[-4,3,10,15],[-2,5,12,17]], v:.38, on:"sine", arp:[0,2,3,-1,1,3,2,-1], brillo:1 },
    epica:   { b:[[3,10,15,19],[-2,10,14,17],[0,7,15,19],[-4,8,12,15]], v:.22, on:"triangle", arp:[0,1,2,3,2,3,1,2], bajo:1, perc:2, brillo:1 }
  };
  function abre(){ if(!ac){ const C = window.AudioContext||window.webkitAudioContext; if(!C) return null; ac = new C(); sal = ac.createGain(); sal.gain.value = 2.1; com = ac.createDynamicsCompressor(); com.threshold.value = -14; com.ratio.value = 6; sal.connect(com); com.connect(ac.destination); mus = ac.createGain(); mus.gain.value = 1; mus.connect(sal); } if(ac.state==="suspended") ac.resume().catch(()=>{}); return ac; }
  const vol = ()=>{ const p = pref(); return p.son===false ? 0 : (p.vol??.6); };
  function nota(f,t,d,{ on="sine", v=.1, at=.01, a=mus, gl=0 }={}){ const o = ac.createOscillator(), g = ac.createGain(); o.type = on; o.frequency.setValueAtTime(f,t); if(gl) o.frequency.exponentialRampToValueAtTime(f*gl,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+at); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); g.connect(a); o.start(t); o.stop(t+d+.05); }
  function ruido(t,d,v,fr,tipo="bandpass",a=sal){ const n = ac.createBuffer(1,Math.max(1,ac.sampleRate*d|0),ac.sampleRate), x = n.getChannelData(0); for(let i=0;i<x.length;i++) x[i] = (Math.random()*2-1)*Math.pow(1-i/x.length,1.6); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; f.type = tipo; f.frequency.value = fr; g.gain.value = v; s.connect(f); f.connect(g); g.connect(a); s.start(t); }
  const hz = s=>110*Math.pow(2,s/12);
  function tic(){ if(!ac || !modo || !MODOS[modo]) return; const M = MODOS[modo], V = vol(); if(sig<ac.currentTime) sig = ac.currentTime+.05;
    while(sig < ac.currentTime+.35){ const comp = (paso/8|0)%M.b.length, i = paso%8, ch = M.b[comp];
      if(V>0){ if(i===0) ch.forEach((s,k)=>nota(hz(s),sig,M.v*8.6,{ on:"sine", v:.034*V, at:.5 })); const a = M.arp[i]; if(a>=0){ nota(hz(ch[a]+12),sig,M.v*3.2,{ on:M.on, v:.05*V*(M.suave||1) }); if(M.brillo) nota(hz(ch[a]+24),sig+.012,M.v*2.6,{ v:.018*V }); }
        if(M.bajo && i%(M.bajo===2?2:4)===0) nota(hz(ch[0]-12),sig,M.v*3,{ on:"triangle", v:.1*V });
        if(M.perc){ if(i%4===0) nota(92,sig,.16,{ v:.16*V, gl:.45 }); if(M.perc===2?i%2===1:i%4===2) ruido(sig,.05,.05*V,5200,"highpass",mus); } }
      sig += M.v; paso++; } }
  setInterval(()=>{ try{ tic(); }catch(e){} },120);
  return {
    abre, musica(m){ if(m==="silencio") m = null; if(m===modo) return; if(m && !abre()) return; const t = ac?ac.currentTime:0; if(ac){ mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(modo?.35:0,t); mus.gain.linearRampToValueAtTime(1,t+1.1); } modo = m; paso = 0; },
    baja(si){ if(ac) mus.gain.linearRampToValueAtTime(si?.35:1, ac.currentTime+.3); },
    voz(q){ if(!ac || !vol()) return; const f = q==="Vale"?430:q==="Achi"?355:q&&q.startsWith("b:")?(BICHOS[q.slice(2)]||{ voz:300 }).voz:0; if(f) nota(f*azar(.9,1.14),ac.currentTime,.075,{ on:q==="b:robot"?"square":"triangle", v:.045*vol(), a:sal }); },
    fx(k){ if(!abre()) return; const t = ac.currentTime, V = vol(); if(!V) return;
      ({ temblor(){ ruido(t,1.2,.5*V,95,"lowpass"); }, rayo(){ ruido(t+.08,1.6,.6*V,190,"lowpass"); ruido(t,.12,.3*V,2600); }, explosion(){ ruido(t,.9,.75*V,240,"lowpass"); nota(110,t,.6,{ v:.3*V, gl:.3, a:sal }); }, brillo(){ [0,4,7,12,16].forEach((s,i)=>nota(880*Math.pow(2,s/12),t+i*.06,.5,{ v:.06*V, a:sal })); }, corazones(){ [0,5,9].forEach((s,i)=>nota(660*Math.pow(2,s/12),t+i*.1,.5,{ v:.07*V, a:sal })); }, humo(){ ruido(t,.6,.16*V,700); }, confeti(){ [0,4,7,12].forEach((s,i)=>nota(523*Math.pow(2,s/12),t+i*.08,.4,{ on:"triangle", v:.09*V, a:sal })); }, agua(){ ruido(t,.8,.32*V,900); }, derrumbe(){ for(let i=0;i<5;i++) ruido(t+i*.17,.4,.36*V,170+i*40,"lowpass"); }, flash(){ ruido(t,.1,.2*V,3000); }, viento(){ ruido(t,1.6,.22*V,520); },
        corte(){ ruido(t,.22,.05*V,1500); }, decide(){ nota(440,t,.5,{ v:.09*V, a:sal }); nota(660,t+.11,.6,{ v:.08*V, a:sal }); }, elige(){ nota(660,t,.12,{ on:"triangle", v:.1*V, a:sal }); nota(990,t+.08,.25,{ on:"triangle", v:.1*V, a:sal }); }, tic(){ nota(1300,t,.05,{ on:"square", v:.03*V, a:sal }); }, bien(){ [0,4,7,12].forEach((s,i)=>nota(587*Math.pow(2,s/12),t+i*.07,.35,{ on:"triangle", v:.1*V, a:sal })); }, mal(){ nota(300,t,.3,{ on:"triangle", v:.1*V, gl:.6, a:sal }); nota(220,t+.16,.4,{ on:"triangle", v:.1*V, gl:.6, a:sal }); }, giro(){ [12,8,3,0,-4].forEach((s,i)=>nota(330*Math.pow(2,s/12),t+i*.09,.4,{ on:"sawtooth", v:.045*V, a:sal })); }, juntas(){ [0,4,7,11,14,19].forEach((s,i)=>nota(440*Math.pow(2,s/12),t+i*.08,.9,{ v:.07*V, a:sal })); } }[k]||(()=>{}))(); },
    pista(){ if(!abre()) return null; if(!dest){ dest = ac.createMediaStreamDestination(); com.connect(dest); } return dest.stream; }
  };
})();

/* ================= La película ================= */
const LETRA = "'Plus Jakarta Sans',system-ui,sans-serif", TIT = "Fredoka,system-ui,sans-serif", SERIF = "'Instrument Serif',Georgia,serif";
const PUNTUAL = new Set(["saltar","senalar","celebrar","caer","saludar","reir","llorar","mirar","pensar","enfado","miedo","empujar","tirar","agachada","besar","abrazar"]);
const FUGA = Symbol("fuera");
const brillos = {};
function brillo(k){ if(brillos[k]) return brillos[k]; const c = lienzo(128,128), x = c.getContext("2d"), g = x.createRadialGradient(64,64,2,64,64,64); g.addColorStop(0,k); g.addColorStop(.35,k+"88"); g.addColorStop(1,k+"00"); x.fillStyle = g; x.fillRect(0,0,128,128); return brillos[k] = c; }

function crear(cv, op={}){
  const c = cv.getContext("2d", { alpha:false });
  let H = 700, S = 460, px = 1, raf = 0, ult = 0, vivo = true, viñeta = null;
  const P = { t:0, vel:1, pausa:false, lug:null, hora:"dia", clima:null, traje:op.traje||"casa", grupo:{ x:0, v:0 }, act:{ Vale:crearActriz("Vale"), Achi:crearActriz("Achi") }, bichos:[], cosas:[], part:[], cam:{ x:0, y:0, z:1, r:0 }, meta:{ x:0, y:0, z:1 }, toma:"general", tomaT:0, corteT:0, sub:null, obj:null, shake:0, flash:0, fkol:"#fff", cort:1, cortM:0, iris:null, cartel:null, esperas:[], prog:0, tot:1, cancel:0, bandas:1, lento:0 };
  const cache = new Map();
  P.act.Vale.hx = -58; P.act.Achi.hx = 58; P.act.Vale.x = -58; P.act.Achi.x = 58; P.act.Achi.dir = -1;
  A.prepararCabeza("Vale"); A.prepararCabeza("Achi");

  /* ---------- fondos ---------- */
  function fondoDe(lug, hora){
    const k = lug+"/"+hora+"/"+px; if(cache.has(k)){ const v = cache.get(k); cache.delete(k); cache.set(k,v); return v; }
    const D = LUGARES[lug], Hh = HORAS[hora], out = [];
    for(const cp of D.capas()){ const e = Math.min(px, cp.p<.6?1.25:1.7), lx = lienzo(L*e,(cp.bot-cp.top)*e), x = lx.getContext("2d"); x.scale(e,e); x.translate(0,-cp.top); cp.d(x);
      if(!D.interior && lug!=="cueva" && lug!=="submarino" && cp.p<.95 && cp.p>.04 && lug!=="planeta"){ x.globalCompositeOperation = "source-atop"; x.globalAlpha = (1-cp.p)*(hora==="dia"?.34:.46); x.fillStyle = Hh.niebla; x.fillRect(0,cp.top,L,cp.bot-cp.top); }
      out.push({ p:cp.p, top:cp.top, h:cp.bot-cp.top, img:lx }); }
    (D.vivo||[]).forEach(v=>out.push({ p:v.p, vivo:v.d })); out.sort((a,b)=>a.p-b.p);
    cache.set(k,out); while(cache.size>3){ const v = cache.keys().next().value; cache.get(v).forEach(z=>{ if(z.img) z.img.width = z.img.height = 1; }); cache.delete(v); }
    return out;
  }
  function cieloDe(hora){ const h = HORAS[hora], g = c.createLinearGradient(0,0,0,S+30); h.cielo.forEach((k,i)=>g.addColorStop(i/2,k)); return g; }
  const ESTR = Array.from({length:70}, (_,i)=>[(i*137.5)%W, (i*i*7.3)%430, .5+(i%5)*.32, i]);

  /* ---------- medidas ---------- */
  function medir(){ const r = cv.getBoundingClientRect(), w = r.width||W, h = r.height||700, d = Math.min(op.dpr||2, window.devicePixelRatio||1, 1180/w); cv.width = Math.round(w*d); cv.height = Math.round(h*d); px = cv.width/W; H = cv.height/px; S = H*.655; cache.clear(); viñeta = null; P.H = H; }
  P.medir = medir;

  /* ---------- cámara ---------- */
  function fija(x,y,z){ P.meta.x = x; P.meta.z = z; P.meta.y = y===null ? 0 : y-(H*.4-S)/z; }
  function encuadra(tipo, corte){
    P.toma = tipo; P.tomaT = 0; const g = P.grupo.x, V = P.act.Vale, Q = P.act.Achi, alto = LUGARES[P.lug]?.agua===2 ? -40 : 0;
    const cara = a=>[a.x+a.dir*16, -134*a.esc+((["sentada","agachada","remar"].includes(a.acc))?28:0)+(P.lug==="mar"?-14:0)+((a.acc==="volar"||a.acc==="nadar")?-58:0)];
    if(tipo==="Vale" || tipo==="Achi"){ const [x,y] = cara(P.act[tipo]); fija(x,y,2.15); }
    else if(tipo==="dos"){ fija((V.x+Q.x)/2, -96+alto, cl(300/(Math.abs(V.x-Q.x)+130),1.05,1.75)); }
    else if(tipo.startsWith("b:")){ const b = P.bichos.find(z=>z.b===tipo.slice(2)) || P.bichos[0]; if(b){ const al = BICHOS[b.b].alto; fija(b.x+b.dir*10, -al*.72-(BICHOS[b.b].vuela?20:0), cl(210/al,1.15,2)); } else return encuadra("general",corte); }
    else if(tipo==="cerca") fija(g, -84+alto, 1.32);
    else { const n = P.bichos.length; fija(g+(n>1?56:n?16:0), null, n>1?.8:n?.92:1.04); }
    if(corte){ P.cam.x = P.meta.x+azar(-6,6); P.cam.y = P.meta.y; P.cam.z = P.meta.z*.985; P.corteT = P.t; }
  }
  P.encuadra = encuadra;
  /* sube la escena para que un panel que empieza en `y` (px de pantalla) no les tape la cara */
  P.despeja = y=>{ const e = cv.clientWidth/W || 1; P.meta.y = cl((S-(y/e+38))/P.meta.z,0,190); };

  /* ---------- reparto ---------- */
  function coloca(){ const n = P.bichos.length; const u = n ? [-112,-10] : [-58,58]; P.act.Vale.hx = u[0]; P.act.Achi.hx = u[1]; P.bichos.forEach((b,i)=>{ b.hx = (n>1?92:104)+i*112; }); }
  function saca(b){ const x = P.bichos.find(z=>z.b===b); if(x) x.fuera = 1; }
  function mete(b, nom){ if(P.bichos.some(z=>z.b===b && !z.fuera)) return; P.bichos = P.bichos.filter(z=>z.b!==b); if(P.bichos.length>=2) P.bichos.shift(); const lado = 1; P.bichos.push({ b, nom, x:P.grupo.x+lado*300, hx:104, dir:-1, t:azar(0,5), hab:0, ab:0, emo:"normal" }); coloca(); }

  /* ---------- efectos ---------- */
  const nueva = o=>{ if(P.part.length<230) P.part.push({ t:0, ...o }); };
  function fx(f, ox){ Son.fx(f); const x = ox??P.cam.x, y = -90; try{ if(navigator.vibrate && ["temblor","explosion","derrumbe","rayo"].includes(f)) navigator.vibrate(f==="explosion"?[70,40,140]:[40,30,60]); }catch(e){}
    if(f==="temblor") P.shake = 15; else if(f==="rayo"){ P.flash = 1; P.fkol = "#e8f0ff"; P.shake = 7; P.rayo = { t:P.t, x:azar(60,W-60), s:Math.random()*999|0 }; }
    else if(f==="flash"){ P.flash = 1; P.fkol = "#fff"; }
    else if(f==="explosion"){ P.flash = .9; P.fkol = "#ffd9a0"; P.shake = 20; for(let i=0;i<46;i++){ const a = Math.random()*TAU, v = azar(60,340); nueva({ k:"humo", x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-40, v:azar(.5,1.3), r:azar(8,26), c:de(["#ffb04c","#ff6a2e","#ffe08a","#6a4a4e"]) }); } }
    else if(f==="brillo") for(let i=0;i<34;i++){ const a = Math.random()*TAU, r = azar(10,120); nueva({ k:"estr", x:x+Math.cos(a)*r, y:y+Math.sin(a)*r, vx:0, vy:-22, v:azar(.6,1.6), r:azar(3,8), c:de(["#fff","#ffe27a","#d7c8ff"]) }); }
    else if(f==="corazones") for(let i=0;i<22;i++) nueva({ k:"cor", x:x+(i%2?1:-1)*azar(82,135), y:azar(-165,-10), vx:(i%2?1:-1)*azar(0,16), vy:azar(-70,-34), v:azar(1.2,2.4), r:azar(5,12), c:de(["#ff5f8f","#ff9ab8","#7c5cff","#ffd36b"]) });
    else if(f==="humo") for(let i=0;i<24;i++) nueva({ k:"humo", x:x+azar(-70,70), y:azar(-60,0), vx:azar(-40,40), vy:azar(-70,-16), v:azar(.8,1.8), r:azar(12,30), c:"#e6dff0" });
    else if(f==="confeti") for(let i=0;i<70;i++) nueva({ k:"conf", x:x+azar(-170,170), y:azar(-430,-260), vx:azar(-26,26), vy:azar(50,130), v:azar(2,3.4), r:azar(4,8), c:de(["#ff5f8f","#ffd36b","#5ad1a0","#7c5cff","#7fd8ff"]) });
    else if(f==="agua") for(let i=0;i<44;i++) nueva({ k:"gota", x:x+azar(-70,70), y:azar(-20,10), vx:azar(-120,120), vy:azar(-360,-130), g:620, v:azar(.7,1.3), r:azar(3,7), c:de(["#bfe9ff","#7fd0f0","#fff"]) });
    else if(f==="derrumbe"){ P.shake = 18; for(let i=0;i<18;i++) nueva({ k:"roca", x:x+azar(-190,190), y:azar(-620,-360), vx:azar(-20,20), vy:azar(60,180), g:720, v:2, r:azar(8,22), c:de(["#847d92","#6b657a","#a39cb0"]) }); }
    else if(f==="viento") P.rafaga = 2.2; else if(f==="lento") P.lento = 2.4; }
  P.fx = fx;
  const clima = Array.from({length:70}, (_,i)=>({ x:Math.random()*W, y:Math.random()*900, s:Math.random(), f:Math.random()*TAU }));
  function pintaClima(dt){ const k = P.clima; if(!k || k==="ninguno") return; const D = LUGARES[P.lug]; c.save(); const v = P.act.Vale.acc==="correr"||P.act.Achi.acc==="correr" ? 150 : P.grupo.v*.6, raf = P.rafaga>0?170:0;
    const mueve = (o,vx,vy)=>{ o.x += (vx-v-raf)*dt; o.y += vy*dt; if(o.y>H+12){ o.y = -12; o.x = Math.random()*W; } if(o.y<-14) o.y = H+10; if(o.x<-16) o.x += W+30; if(o.x>W+16) o.x -= W+30; };
    if(k==="lluvia"||k==="tormenta"){ c.strokeStyle = "rgba(200,225,255,.55)"; c.lineWidth = 1.5; c.beginPath(); for(const o of clima){ mueve(o,-70,760+o.s*320); c.moveTo(o.x,o.y); c.lineTo(o.x+3+o.s*2+raf*.04,o.y-16-o.s*12); } c.stroke(); if(k==="tormenta" && !P.pausa && Math.random()<dt*.14) fx("rayo"); }
    else if(k==="niebla"){ const b = brillo("#e6e6f6"); for(let i=0;i<7;i++){ c.globalAlpha = .17; const x = ((i*173+P.t*(9+i*3)-P.cam.x*.5)%(W+420)+W+420)%(W+420)-210; c.drawImage(b,x-230,S-150+Math.sin(i*2.1)*90,460,210); } }
    else for(let i=0;i<clima.length;i++){ const o = clima[i]; if(k==="nieve"){ mueve(o,Math.sin(P.t*1.1+o.f)*24-10,46+o.s*74); c.fillStyle = "#fff"; c.globalAlpha = .55+o.s*.45; c.beginPath(); c.arc(o.x,o.y,1.3+o.s*2.9,0,TAU); c.fill(); }
      else if(k==="luciernagas"||k==="polvo"){ if(i>34) break; mueve(o,Math.sin(P.t*.7+o.f)*16,Math.cos(P.t*.6+o.f*2)*13); c.globalAlpha = (k==="polvo"?.28:.9)*(.5+.5*Math.sin(P.t*2.4+o.f)); const r = k==="polvo"?4:11; c.drawImage(brillo(k==="polvo"?"#ffffff":"#e8ff8a"),o.x-r,o.y-r,r*2,r*2); }
      else if(k==="burbujas"){ if(i>30) break; mueve(o,Math.sin(P.t*2+o.f)*18,-40-o.s*60); c.globalAlpha = .7; c.strokeStyle = "#dff8ff"; c.lineWidth = 1.4; c.beginPath(); c.arc(o.x,o.y,2+o.s*6,0,TAU); c.stroke(); }
      else if(k==="ceniza"){ mueve(o,Math.sin(P.t+o.f)*20-14,i%3?44+o.s*40:-50-o.s*50); c.globalAlpha = .75; c.fillStyle = i%3?"#6a5a66":"#ffa04c"; c.fillRect(o.x,o.y,2+o.s*2.6,2+o.s*2.6); }
      else if(k==="hojas"||k==="petalos"||k==="viento"){ if(i>26) break; mueve(o,-46-o.s*60,38+o.s*42); c.globalAlpha = .92; c.fillStyle = k==="petalos"?["#ffb8d0","#ff8fb4","#fff"][i%3]:["#e2793c","#d8a53c","#a94f34","#7fae4a"][i%4]; c.save(); c.translate(o.x,o.y+Math.sin(P.t*2+o.f)*9); c.rotate(P.t*1.6+o.f); c.beginPath(); c.ellipse(0,0,5+o.s*3,2.6+Math.abs(Math.sin(P.t*3+o.f))*2,0,0,TAU); c.fill(); c.restore(); }
      else if(k==="estrellas"){ if(i>3) break; const q = (P.t*.34+o.s)%1; c.globalAlpha = Math.sin(q*Math.PI); c.strokeStyle = "#fff"; c.lineWidth = 2; const x = o.f/TAU*W+q*150, y = 40+o.s*150+q*78; c.beginPath(); c.moveTo(x,y); c.lineTo(x-46,y-24); c.stroke(); } }
    c.restore(); }

  /* ---------- un paso de tiempo ---------- */
  function paso(dt){
    P.t += dt; P.tomaT += dt; if(P.rafaga>0) P.rafaga -= dt; if(P.lento>0) P.lento -= dt;
    P.shake *= Math.pow(.03,dt); P.flash = Math.max(0,P.flash-dt*2.3); P.cort += (P.cortM-P.cort)*(1-Math.pow(.0025,dt));
    const agua2 = LUGARES[P.lug]?.agua===2, corre = ["Vale","Achi"].map(q=>P.act[q].acc==="correr"?150:P.act[q].acc==="andar"||P.act[q].acc==="remar"||P.act[q].acc==="nadar"?52:P.act[q].acc==="empujar"?14:0), v = Math.max(...corre);
    P.grupo.v += (v-P.grupo.v)*Math.min(1,dt*4); P.grupo.x += P.grupo.v*dt;
    for(const q of ["Vale","Achi"]){ const a = P.act[q]; a.ta += dt; a.mezT = Math.min(1,a.mezT+dt/.26); a.parT -= dt; if(a.parT<0) a.parT = azar(1.6,4.6);
      const tx = P.grupo.x+a.hx, dx = tx-a.x; a.x += dx*Math.min(1,dt*4.2); if(P.grupo.v>16) a.dir = 1; else if(a.mira) a.dir = a.mira;
      if(agua2 && a.acc==="quieta") ponerAcc(a,"volar",P.t);
      const vx = (a.x-a.xAnt)/Math.max(dt,.001); a.xAnt = a.x; a.peloV += ((-cl(vx,-190,190)*.13*a.dir-(P.rafaga>0?16:0)+Math.sin(P.t*1.6+a.hx)*2.2)-a.pelo)*dt*34; a.peloV *= Math.pow(.0016,dt); a.pelo += a.peloV*dt*5;
      const h = a.hab>0; a.ab += ((h ? Math.max(0,Math.sin(P.t*19+a.hx)*.55+Math.sin(P.t*31)*.4+.18) : 0)-a.ab)*Math.min(1,dt*26);
      a.mx += ((a.mxM||0)-a.mx)*Math.min(1,dt*7); a.my += ((a.myM||0)-a.my)*Math.min(1,dt*7); }
    for(const b of P.bichos){ b.t += dt; const tx = b.fuera ? P.grupo.x+360 : P.grupo.x+b.hx, dx = tx-b.x; const vm = Math.max(150,P.grupo.v+90); b.x += cl(dx,-vm*dt,vm*dt); b.anda = Math.abs(dx)>4 || P.grupo.v>16; b.dir = b.fuera ? 1 : P.grupo.v>16 ? 1 : -1; b.ab += ((b.hab>0?Math.max(0,Math.sin(P.t*17)*.6+Math.sin(P.t*29)*.4+.2):0)-b.ab)*Math.min(1,dt*24); }
    if(P.bichos.some(b=>b.fuera && b.x>P.grupo.x+330)){ P.bichos = P.bichos.filter(b=>!(b.fuera && b.x>P.grupo.x+330)); coloca(); }
    for(const o of P.cosas) o.edad += dt;
    for(const p of P.part){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; if(p.g) p.vy += p.g*dt; if(p.k==="humo"){ p.vx *= Math.pow(.2,dt); p.vy *= Math.pow(.3,dt); } if(p.k==="roca" && p.y>-4 && p.vy>0){ p.vy *= -.32; p.y = -4; } }
    P.part = P.part.filter(p=>p.t<p.v);
    // la cámara sigue a quien encuadra, con un acercamiento lento
    const T = P.toma, seg = Math.min(1,dt*(P.grupo.v>16?6:3.1)), mt = { ...P.meta }; if(T==="Vale"||T==="Achi"){ const a = P.act[T]; mt.x = a.x+a.dir*16; mt.z += Math.min(.24,P.tomaT*.03); } else if(T==="dos"){ mt.x = (P.act.Vale.x+P.act.Achi.x)/2; mt.z += Math.min(.14,P.tomaT*.018); } else if(!T.startsWith("b:")){ mt.x = P.grupo.x+(P.bichos.length?26:0)+Math.sin(P.t*.21)*9; mt.z += Math.min(.1,P.tomaT*.012); }
    P.cam.x += (mt.x-P.cam.x)*seg; P.cam.y += (mt.y-P.cam.y)*seg; P.cam.z += (mt.z-P.cam.z)*seg; P.cam.r = LUGARES[P.lug]?.balanceo ? Math.sin(P.t*1.25)*.022 : P.lug==="mar" ? Math.sin(P.t*.9)*.014 : 0;
    // subtítulos que se escriben solos
    const s = P.sub; if(s && s.n<s.txt.length){ const a = s.n|0; s.n = Math.min(s.txt.length, s.n+dt*(s.q==="N"?40:36)); if((s.n|0)!==a && (s.n|0)%3===0 && /[a-záéíóúñ]/i.test(s.txt[s.n|0]||"")) Son.voz(s.q); if(s.n>=s.txt.length) callan(); }
    if(P.obj) P.obj.t += dt; if(P.cartel) P.cartel.t += dt;
    for(const e of [...P.esperas]){ e.s -= dt; if(e.s<=0){ P.esperas.splice(P.esperas.indexOf(e),1); e.ok(); } }
  }
  const callan = ()=>{ P.act.Vale.hab = P.act.Achi.hab = 0; P.bichos.forEach(b=>b.hab = 0); };

  /* ---------- dibujar ---------- */
  function mundo(p, f){ const z = 1+(P.cam.z-1)*Math.pow(p,.75); c.save(); c.translate(W/2,S); c.scale(z,z); c.translate(-P.cam.x*p,-P.cam.y*Math.min(1,p)); f(z); c.restore(); }
  function dibuja(){
    const D = LUGARES[P.lug]; c.setTransform(px,0,0,px,0,0); c.globalAlpha = 1; if(!D){ c.fillStyle = "#0b0716"; c.fillRect(0,0,W,H); if(P.cartel) cartel(); return; }
    const Hh = HORAS[P.hora], capas = fondoDe(P.lug,P.hora);
    c.save(); const tx = (Math.random()-.5)*P.shake+Math.sin(P.t*1.1)*.9, ty = (Math.random()-.5)*P.shake+Math.cos(P.t*1.4)*.7; c.translate(W/2+tx,H/2+ty); c.rotate(P.cam.r); c.scale(1.03,1.03); c.translate(-W/2,-H/2);
    // cielo
    c.fillStyle = D.espacio ? "#0b0a26" : cieloDe(P.hora); c.fillRect(-20,-20,W+40,H+40);
    if(Hh.estrellas || D.espacio){ c.fillStyle = "#fff"; for(const [x,y,r,i] of ESTR){ c.globalAlpha = .45+.5*Math.sin(P.t*1.7+i*1.3); c.fillRect(x,y,r*1.5,r*1.5); } c.globalAlpha = 1; }
    const as = Hh.astro; if(as && !D.interior && !D.espacio && D.agua!==2){ const ax = as[1]-P.cam.x*.01, ay = S+as[2]*(S/470); c.globalAlpha = .85; c.drawImage(brillo(as[0]),ax-as[3]*3.6,ay-as[3]*3.6,as[3]*7.2,as[3]*7.2); c.globalAlpha = 1; c.fillStyle = as[0]; c.beginPath(); c.arc(ax,ay,as[3],0,TAU); c.fill(); if(P.hora==="noche"){ c.fillStyle = "rgba(180,175,220,.5)"; c.beginPath(); c.arc(ax-7,ay-5,5,0,TAU); c.arc(ax+8,ay+7,3.6,0,TAU); c.fill(); } }
    if(D.cielo && !D.espacio){ c.save(); c.translate(0,S); if(P.hora==="noche") c.globalAlpha = .3; if(P.hora!=="noche") D.cielo(c,P.t); c.restore(); }
    let hechas = false; const actores = ()=>{ if(!hechas){ hechas = true; reparto(); } };
    for(const k of capas){ if(k.p>1) actores();
      if(k.img){ mundo(k.p, z=>{ const vis = W/z/2+12, cx = P.cam.x*k.p, i0 = Math.floor((cx-vis+W/2)/L), i1 = Math.floor((cx+vis+W/2)/L); for(let i=i0;i<=i1;i++) c.drawImage(k.img,i*L-W/2,k.top,L+.6,k.h); }); }
      else { const z = 1+(P.cam.z-1)*Math.pow(Math.min(1,k.p),.75); c.save(); c.translate(W/2-(P.cam.x-P.grupo.x)*k.p*z,S-P.cam.y*Math.min(1,k.p)*z); c.scale(z,z); k.vivo(c,P.t,P.grupo.x); c.restore(); } }
    actores();
    // luz de la hora y focos
    const luz = D.luz && P.hora===D.hora ? D.luz : Hh.luz; if(luz && !(D.interior && P.hora==="atardecer")){ c.globalCompositeOperation = "multiply"; c.fillStyle = luz; c.fillRect(-20,-20,W+40,H+40); c.globalCompositeOperation = "source-over"; }
    c.globalCompositeOperation = "lighter";
    const foco = (k,r,x,y,al,p=1)=>mundo(p,()=>{ c.globalAlpha = al*(.9+.1*Math.sin(P.t*9+x)); c.drawImage(brillo(k),x-r,y-r,r*2,r*2); });
    if(P.hora!=="dia") (D.luces||[]).forEach(([k,r,x,y,al])=>foco(k,r,P.grupo.x+x,y,al)); for(const o of P.cosas) if(COSA[o.b].luz){ const [k,r,y] = COSA[o.b].luz; foco(k,r,o.x,y,P.hora==="dia"?.3:.62); }
    for(const b of P.bichos) if(BICHOS[b.b].brillo) foco(BICHOS[b.b].brillo,130,b.x,-80,.4);
    for(const q of ["Vale","Achi"]){ const a = P.act[q]; if(a.obj==="antorcha") foco("#ff9a3c",190,a.x+a.dir*34,-104,.6); if(a.obj==="linterna") mundo(1,()=>{ const g = c.createRadialGradient(a.x+a.dir*34,-78,4,a.x+a.dir*120,-70,240); g.addColorStop(0,"rgba(255,240,190,.75)"); g.addColorStop(1,"rgba(255,240,190,0)"); c.globalAlpha = .7; c.fillStyle = g; c.beginPath(); c.moveTo(a.x+a.dir*34,-82); c.lineTo(a.x+a.dir*330,-190); c.lineTo(a.x+a.dir*330,50); c.lineTo(a.x+a.dir*34,-70); c.fill(); }); }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    particulas(); pintaClima(P.pausa?0:Math.min(.05,P.dtV||0));
    if(P.rayo && P.t-P.rayo.t<.24){ let x = P.rayo.x, y = -10, s = P.rayo.s; c.strokeStyle = "#fff"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x,y); while(y<S-60){ s = (s*73+41)%997; x += (s/997-.5)*56; y += 28; c.lineTo(x,y); } c.stroke(); }
    c.restore();
    if(P.flash>0){ c.globalAlpha = Math.min(.92,P.flash); c.fillStyle = P.fkol; c.fillRect(0,0,W,H); c.globalAlpha = 1; }
    if(!viñeta){ viñeta = lienzo(98,Math.round(H/4)); const x = viñeta.getContext("2d"), g = x.createRadialGradient(49,H/8,20,49,H/8,H/6.2); g.addColorStop(0,"rgba(10,4,24,0)"); g.addColorStop(1,"rgba(10,4,24,.5)"); x.fillStyle = g; x.fillRect(0,0,98,H/4); } c.drawImage(viñeta,0,0,W,H);
    if(P.obj) objeto(); { const g = c.createLinearGradient(0,0,0,120); g.addColorStop(0,"rgba(7,4,15,.62)"); g.addColorStop(1,"rgba(7,4,15,0)"); c.fillStyle = g; c.fillRect(0,0,W,120); }
    subtitulo(); if(P.cartel) cartel();
    if(P.cort>.004){ if(P.iris){ const r = Math.max(0,(1-P.cort))*H*.75; c.fillStyle = "#07040f"; c.beginPath(); c.rect(0,0,W,H); c.arc(W/2,H*.45,r,0,TAU,true); c.fill("evenodd"); } else { c.globalAlpha = cl(P.cort,0,1); c.fillStyle = "#07040f"; c.fillRect(0,0,W,H); c.globalAlpha = 1; } }
  }
  function reparto(){ mundo(1,()=>{ const D = LUGARES[P.lug], mar = P.lug==="mar"; const by = mar?Math.sin(P.t*1.7)*3-14:P.lug==="puente"?Math.sin(P.t*2.2)*1.6:0;
      for(const o of P.cosas) if(!COSA[o.b].delante){ c.save(); c.translate(o.x,0); const k = sua(o.edad/.45); c.scale(k,k); COSA[o.b].d(c,P.t,o); c.restore(); }
      for(const b of P.bichos){ c.save(); const B = BICHOS[b.b]; c.translate(b.x,mar&&!B.vuela?-14+by*.2:B.vuela?-6:0); if(!B.vuela){ c.fillStyle = "rgba(12,8,30,.28)"; c.beginPath(); c.ellipse(0,2,34,6,0,0,TAU); c.fill(); } c.scale(b.dir,1); B.d(c,P.t+b.t*.0001,{ hab:b.hab>0, ab:b.ab, emo:b.emo, anda:b.anda, corre:P.grupo.v>100, fuego:b.fuego }); c.restore(); }
      const orden = P.act.Vale.acc==="caer" ? ["Vale","Achi"] : ["Achi","Vale"];
      for(const pasada of [1,2]) for(const q of orden){ const a = P.act[q]; if(!a.vis) continue; c.save(); c.translate(a.x,by); actriz(c,a,P.traje,P.t,pasada); c.restore(); }
      if(mar){ c.save(); c.translate(P.grupo.x+(P.bichos.length?-50:0),4); COSA.barca.d(c,P.t); c.restore(); } }); }
  function particulas(){ if(!P.part.length) return; mundo(1,()=>{ for(const p of P.part){ const k = 1-p.t/p.v; c.globalAlpha = Math.min(1,k*1.8); c.fillStyle = p.c; if(p.k==="cor") corazon(c,p.x+Math.sin(p.t*4+p.r)*6,p.y,p.r); else if(p.k==="estr"){ const r = p.r*Math.sin((1-k)*Math.PI); c.beginPath(); c.moveTo(p.x,p.y-r*1.5); c.quadraticCurveTo(p.x,p.y,p.x+r*1.5,p.y); c.quadraticCurveTo(p.x,p.y,p.x,p.y+r*1.5); c.quadraticCurveTo(p.x,p.y,p.x-r*1.5,p.y); c.quadraticCurveTo(p.x,p.y,p.x,p.y-r*1.5); c.fill(); } else if(p.k==="conf"){ c.save(); c.translate(p.x,p.y); c.rotate(p.t*5+p.r); c.fillRect(-p.r/2,-p.r/4,p.r,p.r/2); c.restore(); } else if(p.k==="humo"){ const r = p.r*(2.5-k*.9); c.globalAlpha = Math.min(.8,k*1.4); c.drawImage(brillo(p.c),p.x-r,p.y-r,r*2,r*2); } else { c.beginPath(); c.arc(p.x,p.y,p.r,0,TAU); c.fill(); } } c.globalAlpha = 1; }); }
  function objeto(){ const o = P.obj, k = sua(o.t/.35)*(o.fin?1-sua((o.t-o.fin)/.25):1); if(o.fin && k<=0){ P.obj = null; return; } c.globalAlpha = k*.72; c.fillStyle = "#150b2a"; c.fillRect(0,0,W,H); c.globalAlpha = k; c.save(); c.translate(W/2,H*.4); c.save(); c.rotate(P.t*.25); c.fillStyle = "rgba(255,220,140,.13)"; for(let i=0;i<12;i++){ c.rotate(TAU/12); c.beginPath(); c.moveTo(0,0); c.lineTo(-34,-330); c.lineTo(34,-330); c.fill(); } c.restore(); c.drawImage(brillo("#ffd98a"),-170,-170,340,340); const e = 1.95*(.6+.4*k)*(1+Math.sin(P.t*2)*.03); c.rotate(Math.sin(P.t*1.3)*.07); c.scale(e,e); (OBJ[o.o]||OBJ.carta)(c,P.t); c.restore(); c.globalAlpha = 1; }
  function lineas(txt, w){ const out = []; let l = ""; for(const p of txt.split(" ")){ const n = l?l+" "+p:p; if(c.measureText(n).width>w && l){ out.push(l); l = p; } else l = n; } if(l) out.push(l); return out; }
  function subtitulo(){ const s = P.sub, y0 = H*.735; P.osc = (P.osc||0)+((s&&!P.sinSub?1:.35)-(P.osc||0))*.12; c.globalAlpha = P.osc; const g = c.createLinearGradient(0,y0-34,0,H); g.addColorStop(0,"rgba(9,4,20,0)"); g.addColorStop(.32,"rgba(9,4,20,.74)"); g.addColorStop(1,"rgba(7,3,16,.96)"); c.fillStyle = g; c.fillRect(0,y0-34,W,H); c.globalAlpha = 1; if(!s || P.sinSub) return;
    const n = s.q==="N"; c.textBaseline = "alphabetic"; let tam = n?23:18.5; const fu = ()=>n?`${tam}px ${SERIF}`:`600 ${tam}px ${LETRA}`; c.font = fu(); if(!s.l || s.lH!==H){ s.l = lineas(s.txt,W-52); while(s.l.length>(n?5:5) && tam>14){ tam -= 1; c.font = fu(); s.l = lineas(s.txt,W-48); } s.tam = tam; s.lH = H; } tam = s.tam; c.font = fu();
    let y = y0+20; if(!n){ c.font = `700 15px ${TIT}`; const w = c.measureText(s.nom).width+22; c.fillStyle = s.col; c.beginPath(); rr(c,24,y-15,w,23,11.5); c.fill(); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(s.nom,35,y+1.5); y += 34; c.font = fu(); } else y += 6;
    c.fillStyle = n?"#ffeccf":"#fff"; c.textAlign = n?"center":"left"; let q = s.n|0; for(const l of s.l){ if(q<=0) break; const t = l.slice(0,q); if(n && q<l.length){ c.textAlign = "left"; c.fillText(t,(W-c.measureText(l).width)/2,y); c.textAlign = "center"; } else c.fillText(t,n?W/2:26,y); q -= l.length+1; y += tam*1.3; }
    if(s.n>=s.txt.length && !P.auto){ c.globalAlpha = .5+.5*Math.sin(P.t*5); c.fillStyle = "#ffd36b"; c.beginPath(); c.moveTo(W-31,H-24); c.lineTo(W-17,H-24); c.lineTo(W-24,H-15); c.fill(); c.globalAlpha = 1; } }
  function cartel(){ const k = P.cartel, a = sua(k.t/.5)*(1-sua((k.t-k.d+.5)/.5)); if(k.t>k.d){ P.cartel = null; return; } c.globalAlpha = a*.5; c.fillStyle = "#0a0418"; c.fillRect(0,0,W,H); c.globalAlpha = a; c.textAlign = "center"; c.fillStyle = "#ffd36b"; c.font = `600 14px ${TIT}`; const sp = k.a.split("").join("\u200a"); c.fillText(sp,W/2,H*.2-(1-a)*10); c.fillStyle = "#fff"; let tam = 46; c.font = `${tam}px ${SERIF}`; let l = lineas(k.b,W-56); while(l.length>3 && tam>28){ tam -= 4; c.font = `${tam}px ${SERIF}`; l = lineas(k.b,W-56); } l.forEach((x,i)=>c.fillText(x,W/2,H*.2+50+i*tam*1.02+(1-a)*14)); c.fillStyle = "#ffd36b"; c.fillRect(W/2-34*a,H*.2+66+(l.length-1)*tam*1.02,68*a,2.4); c.globalAlpha = 1; }

  /* ---------- bucle ---------- */
  function bucle(ts){ if(!vivo) return; raf = requestAnimationFrame(bucle); const dt = Math.min(.1,(ts-ult)/1000||0); ult = ts; if(document.hidden) return; const d = P.pausa?0:dt*P.vel*(P.lento>0?.35:1); P.dtV = d; if(d) paso(d); try{ dibuja(); }catch(e){ if(!P.err){ P.err = e; console.warn("aventura:", e); } } }
  P.avanzaPrueba = (seg,n=1)=>{ for(let i=0;i<n;i++) paso(seg/n); P.dtV = seg/n; dibuja(); };
  P.para = ()=>{ cancelAnimationFrame(raf); }; P.arranca = ()=>{ cancelAnimationFrame(raf); ult = performance.now(); raf = requestAnimationFrame(bucle); };

  /* ---------- rodar el guion ---------- */
  const espera = s=>new Promise(ok=>P.esperas.push({ s, ok })).then(()=>{ if(P.cancel) throw FUGA; });
  P.espera = espera;
  /* toque: primero termina de escribir, luego pasa a la siguiente */
  P.siguiente = ()=>{ const s = P.sub; if(s && s.n<s.txt.length){ s.n = s.txt.length; callan(); return; } if(P.alSaltar) P.alSaltar(); if(P.saltable){ const l = P.esperas; P.esperas = []; l.forEach(e=>e.ok()); } };
  const HL = { traje:null };
  async function lugar(n, primero){ const D = LUGARES[n.lug]; if(P.lug && !primero){ P.iris = Math.random()<.45; P.cortM = 1; await espera(.55); }
    P.lug = n.lug; P.hora = n.hora||D.hora; P.clima = n.clima||null; if(D.agua===2 && !P.clima) P.clima = "burbujas"; P.bichos = []; P.cosas = []; P.part = []; P.obj = null; P.sub = null; P.grupo.x = 0; P.grupo.v = 0; coloca();
    for(const q of ["Vale","Achi"]){ const a = P.act[q]; a.x = a.xAnt = a.hx; a.obj = null; a.mira = q==="Vale"?1:-1; a.dir = a.mira; a.acc = "quieta"; a.mezT = 1; a.emo = "normal"; a.pelo = a.peloV = 0; if(D.agua===2) a.acc = "volar"; }
    P.cort = 1; fondoDe(P.lug,P.hora); encuadra("general",true); P.cam.z = 1.22; P.cam.x += 40; Son.musica(n.musica||D.musica); P.cortM = 0; await espera(primero?.25:.5); }
  function mira(q){ const V = P.act.Vale, Q = P.act.Achi, b = P.bichos[0]; const a = (x,d,m)=>{ x.mira = d; x.mxM = m; };
    if(q==="Vale"){ a(V,1,.2); a(Q,-1,-.1); } else if(q==="Achi"){ if(b && Math.random()<.4) a(Q,1,.2); else a(Q,-1,.1); a(V,1,.1); } else if(q&&q.startsWith("b:")){ a(V,1,.2); a(Q,1,.2); } else { a(V,1,0); a(Q,b?1:-1,0); } }
  const COL = q=>q==="Vale"?CARA.Vale.color:q==="Achi"?CARA.Achi.color:q==="2"?"#e85a9b":"#2f9a8a";
  let racha = 0;
  async function habla(n){
    const q = n.q, as = q==="2"?["Vale","Achi"]:(q==="Vale"||q==="Achi")?[q]:[]; for(const z of ["Vale","Achi"]){ const a = P.act[z]; if(PUNTUAL.has(a.acc) && !(as.includes(z) && n.a===a.acc)) ponerAcc(a,"quieta",P.t); }
    mira(q); let b = null;
    if(q.startsWith("b:")){ const id = q.slice(2); b = id==="*" ? P.bichos[P.bichos.length-1] : P.bichos.find(z=>z.b===id && !z.fuera); if(!b && id!=="*"){ mete(id,n.nom); b = P.bichos.find(z=>z.b===id); await espera(.7); } if(b){ b.hab = 1; b.emo = n.e||"normal"; if(["feliz","risa","amor"].includes(b.emo)) b.emo = "feliz"; } }
    for(const z of as){ const a = P.act[z]; if(n.a) ponerAcc(a,n.a,P.t); a.emo = n.e||(a.emo==="normal"?"normal":a.emo); if(!n.e && racha%3===2) a.emo = "normal"; a.hab = 1; if(n.o) a.obj = n.o; }
    if((n.a==="andar"||n.a==="correr"||n.a==="remar"||n.a==="nadar") && as.length===1){ const o = P.act[as[0]==="Vale"?"Achi":"Vale"]; if(["quieta","volar"].includes(o.acc)) ponerAcc(o,n.a,P.t); }
    if(n.a==="abrazar"||n.a==="besar"){ P.act.Vale.hx = -36; P.act.Achi.hx = 36; for(const z of ["Vale","Achi"]) ponerAcc(P.act[z],n.a,P.t); P.act.Vale.mira = 1; P.act.Achi.mira = -1; } else if(!["abrazar","besar"].includes(P.act.Vale.acc)) coloca();
    // qué plano toca: la cámara no se repite dos veces igual si puede evitarlo
    racha++; const mov = P.grupo.v>16||["andar","correr","remar","nadar","caer","saltar","celebrar","bailar","trepar","volar"].includes(n.a); let t = q==="N" ? (racha%2?"general":"cerca") : q==="2" ? "dos" : b ? (racha%3?q:"general") : as.length ? (mov ? (racha%2?"cerca":"general") : (["abrazar","besar"].includes(n.a)?"dos":P.toma===q?"dos":q)) : "general"; if(t!==P.toma){ const co = Math.random()<.72 && P.t-P.corteT>.9; encuadra(t,co); if(co) Son.fx("corte"); } else P.tomaT = 0;
    const txt = n.txt; P.sub = { q, txt, n:0, nom:n.nom||(q==="2"?"Vale y Achi":q==="Vale"||q==="Achi"?q:b?BICHOS[b.b].nom:""), col:COL(q) }; if(P.leer) P.leer(n);
    P.prog++; op.alAvanzar && op.alAvanzar(P.prog,P.tot);
    P.saltable = true; try{ while(P.sub && P.sub.n<P.sub.txt.length) await espera(.08); callan(); for(let i=0;i<110 && P.ocupada && P.ocupada();i++) await espera(.1); if(P.auto!==false) await espera(Math.max(1.15,txt.length*.032+.55)*(P.ritmo||1)); else await espera(1e6); }finally{ P.saltable = false; callan(); }
  }
  const rodar = async (l,h)=>{ for(let i=0;i<l.length;i++){ const n = l[i]; if(P.cancel) throw FUGA;
      if(n.t==="lugar"){ const pri = !P.lug||P.quitaLugar; P.quitaLugar = false; await lugar(n, pri); } else if(n.t==="habla") await habla(n); else if(n.t==="musica") Son.musica(n.m);
      else if(n.t==="fx"){ fx(n.f); if(["temblor","derrumbe","explosion","rayo"].includes(n.f)) for(const q of ["Vale","Achi"]) P.act[q].emo = n.f==="rayo"?"sorpresa":"miedo"; await espera(.75); }
      else if(n.t==="acto"){ for(const q in n.r){ ponerAcc(P.act[q],n.r[q],P.t); } if(Object.values(n.r).some(x=>x==="abrazar"||x==="besar")){ P.act.Vale.hx = -36; P.act.Achi.hx = 36; P.act.Vale.mira = 1; P.act.Achi.mira = -1; } P.sub = null; encuadra(Math.random()<.5?"general":"cerca",Math.random()<.5); await espera(1.25); }
      else if(n.t==="entra"){ mete(n.b,n.nom); encuadra("general",false); await espera(1.1); } else if(n.t==="sale"){ saca(n.b); await espera(.6); }
      else if(n.t==="pon"){ P.cosas = P.cosas.filter(o=>o.b!==n.b).slice(-2); const lado = [0,-150,150][P.cosas.length]; P.cosas.push({ b:n.b, x:P.grupo.x+(n.b==="hoguera"?(P.bichos.length?-58:0):n.b==="barca"?0:lado||8), edad:0 }); await espera(.45); } else if(n.t==="quita") P.cosas = P.cosas.filter(o=>o.b!==n.b);
      else if(n.t==="objeto"){ P.obj = { o:n.o, t:0 }; Son.fx("brillo"); if(n.txt) await habla({ t:"habla", q:"N", txt:n.txt }); else await espera(1.6); if(P.obj) P.obj.fin = P.obj.t; await espera(.25); }
      else if(n.t==="si"){ if(h.cond && h.cond(n.c)) await rodar(n.nodos,h); }
      else if(n.t==="decide"){ P.act[n.q].emo = "pensar"; ponerAcc(P.act[n.q],LUGARES[P.lug]?.agua===2?"volar":"pensar",P.t); encuadra(n.q,true); P.sub = null; Son.fx("decide"); P.vel = .55; let r; try{ r = await h.decide(n); }finally{ P.vel = 1; } if(P.cancel) throw FUGA; ponerAcc(P.act[n.q],"quieta",P.t); P.act[n.q].emo = "decidida"; if(r!=null && n.ops[r]) await rodar(n.ops[r].nodos,h); }
      else if(n.t==="reto"){ P.sub = null; encuadra(P.bichos.length?"general":"cerca",false); const r = await h.reto(n); if(P.cancel) throw FUGA; await rodar(r?n.bien:n.mal,h); }
      else if(n.t==="secreto"){ P.sub = null; encuadra("dos",true); P.vel = .6; try{ await h.secreto(n); }finally{ P.vel = 1; } if(P.cancel) throw FUGA; } } };
  P.rodar = async (guion,h={})=>{ P.cancel = 0; P.prog = 0; P.tot = Math.max(1,resumenGuion(guion).habla); try{ if(guion.nodos[0] && guion.nodos[0].t!=="lugar" && !P.lug) await lugar({ lug:"casa" },true); await rodar(guion.nodos,h); return true; }catch(e){ if(e===FUGA) return false; throw e; } };
  P.titular = async (a,b,d=3)=>{ P.cartel = { a, b, t:0, d }; P.saltable = true; try{ await espera(d-.2); }finally{ P.saltable = false; if(P.cartel && P.cartel.t<P.cartel.d-.5) P.cartel.t = P.cartel.d-.5; } };
  P.irA = (lug,hora,cli)=>{ P.lug = lug; P.hora = hora||LUGARES[lug].hora; P.clima = cli||null; P.cort = 1; P.cortM = 0; P.bichos = []; P.cosas = []; P.grupo.x = P.grupo.v = 0; coloca(); for(const q of ["Vale","Achi"]){ const a = P.act[q]; a.x = a.xAnt = a.hx; a.mira = q==="Vale"?1:-1; } encuadra("general",true); };
  P.pausar = si=>{ P.pausa = si; Son.baja(si); };
  P.cierra = ()=>{ vivo = false; P.cancel = 1; cancelAnimationFrame(raf); P.esperas.splice(0).forEach(e=>e.ok()); cache.forEach(v=>v.forEach(z=>{ if(z.img) z.img.width = 1; })); cache.clear(); Son.musica(null); };
  P.corta = ()=>{ P.cancel = 1; P.esperas.splice(0).forEach(e=>e.ok()); };
  P.mete = mete; P.pon = (b,x)=>P.cosas.push({ b, x, edad:0 }); P.poner = (q,acc,emo)=>{ ponerAcc(P.act[q],acc,P.t); if(emo) P.act[q].emo = emo; };
  medir(); return P;
}
Object.assign(A, { leerGuion, resumenGuion, Son, crear, FUGA, conocida, limpio });
})();
