/* =====================================================================
   Vachi · La llave de casa (30 dic, Achi: que solo podáis leerlo vosotras)
   - publicar.py crea dos cuentas de Firebase (una por persona) con la misma llave
     y deja en config.js:  entrada: { Vale: correo, Achi: correo, ids: [...] }
   - Cada móvil escribe la llave UNA vez. Firebase la recuerda, también sin conexión.
   - Sin "entrada" en config.js todo funciona como antes.
   - Firestore no se carga hasta que se entra (ver iniciarNube en index.html): así
     ninguna sección intenta leer la nube antes de tiempo. Lo del móvil nunca se toca.
   - Las peticiones al servidor de avisos llevan dentro el pase de quien ha entrado.
   Tiene que cargarse justo después de config.js.
   ===================================================================== */
(function(){
const cfg = window.VYA_CONFIG || {}, E = cfg.firebase && cfg.firebase.apiKey && cfg.entrada && cfg.entrada.Vale && cfg.entrada.Achi ? cfg.entrada : null;
const correos = E ? [E.Vale, E.Achi].map(c=>c.toLowerCase()) : [];
let auth = null, dentro = !E, avisaDentro, pospuesta = false, primera = false;
const pase = new Promise(ok=>{ avisaDentro = ok; });
const quien = () => { try{ return yo; }catch(e){ return localStorage.getItem("valeyachi-yo") || ""; } };
/* «Kiwi, faro TREN luna 42» y «kiwi-faro-tren-luna-42» son la misma llave (publicar.py hace lo mismo) */
const limpia = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const mia = u => !!(u && u.email && correos.includes(u.email.toLowerCase()));

const VE = window.VachiEntrada = {
  hace: !!E, limpia,
  estado: () => !E ? "sin" : dentro ? "dentro" : "fuera",
  /* la llama iniciarNube con Firebase ya cargado: se cumple cuando este móvil ha entrado */
  espera(){
    /* No usamos ventanas de Google: sin esto, en el móvil Firebase espera a cargar una antes de reconocer a nadie */
    if(!window.gapi) window.gapi = { load:(n,o)=>{ if(o && o.ontimeout) o.ontimeout(); } };
    auth = firebase.auth();
    return new Promise(ok=>{
      auth.onAuthStateChanged(u=>{
        if(mia(u)){ if(dentro) return;
          /* recién escrita la llave: se abre de nuevo para que todas las secciones arranquen ya con la nube */
          if(primera){ try{ sessionStorage.setItem("vachi-llave-ok","1"); }catch(e){} location.reload(); return; }
          dentro = true; document.body.classList.remove("sin-llave"); quita(); avisaDentro(); ok(); return; }
        if(u){ auth.signOut().catch(()=>{}); return; }                      // la llave cambió: hay que escribir la nueva
        if(dentro){ location.reload(); return; }                            // sesión cerrada con la app abierta
        document.body.classList.add("sin-llave"); primera = true; pastilla(); ofrece();
      });
    });
  },
  abrir(){ pospuesta = false; pinta(); },
  async salir(){ if(!auth || !confirm("¿Cerrar la sesión de este móvil? Tendrás que escribir la llave de casa para volver a compartir.")) return; await auth.signOut(); },
  /* apunta que esta persona ya tiene la llave puesta: publicar.py lo mira antes de cerrar los datos */
  apunta(){ const q = quien(); if(!E || !["Vale","Achi"].includes(q)) return; const k = "vachi-llave-"+q, v = E[q]; if(localStorage.getItem(k)===v) return;
    firebase.firestore().collection("hogares").doc((cfg.codigoHogar||"vale-y-achi")+"__llaves").set({ [q]:v }, { merge:true }).then(()=>localStorage.setItem(k,v)).catch(()=>{}); }
};

/* ---------- el pase en las peticiones al servidor ---------- */
if(E && cfg.push){
  const srv = cfg.push.replace(/\/+$/,"")+"/", red = window.fetch.bind(window), pausa = ms => new Promise(r=>setTimeout(r,ms));
  window.fetch = async (u, o) => {
    if(typeof u==="string" && u.startsWith(srv) && o && typeof o.body==="string" && o.body[0]==="{" && o.body[1]==='"'){
      try{
        if(!dentro) await Promise.race([pase, pausa(5000)]);
        const t = dentro && auth.currentUser && await Promise.race([auth.currentUser.getIdToken(), pausa(5000)]);
        if(t) o = { ...o, body:'{"llave":"'+t+'",'+o.body.slice(1) };
      }catch(e){}
    }
    return red(u, o);
  };
}
if(!E) return;

addEventListener("load",()=>{ try{ if(sessionStorage.getItem("vachi-llave-ok")){ sessionStorage.removeItem("vachi-llave-ok"); toast(`🔑 Ya estás en casa, ${quien()}`,3500); } }catch(e){} });

/* ---------- pantalla ---------- */
const $e = id => document.getElementById(id);
const quita = () => { ["entrada","entPast"].forEach(i=>{ const e = $e(i); if(e) e.remove(); }); };
function pastilla(){ if($e("entPast") || dentro) return; const b = document.createElement("button"); b.id = "entPast"; b.type = "button"; b.innerHTML = "🔑 Falta la llave de casa · <u>Ponerla</u>"; b.onclick = VE.abrir; document.body.appendChild(b); }
/* se enseña sola cuando ya se sabe quién eres y no hay otra ventana delante */
function ofrece(){ const t = setInterval(()=>{ if(dentro || pospuesta || $e("entrada")){ clearInterval(t); return; }
  if(!quien() || document.querySelector("dialog[open],.pl,.avt,.tut,.cn-ov,.cn-mt,.hc,.jfe,#epViaje,#tt,#trn,#plnX")) return; clearInterval(t); pinta(); }, 500); }
function pinta(){
  if($e("entrada")) return;
  const q = quien(); if(!q){ try{ elegirPersona(); }catch(e){} ofrece(); return; }
  const otra = q==="Vale" ? "Achi" : "Vale", d = document.createElement("div"); d.id = "entrada"; d.className = "ent"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-labelledby","entT");
  const muneca = p => { try{ return window.modeloSVG ? `<svg viewBox="-90 -100 180 180">${window.modeloSVG(p,"feliz")}</svg>` : ""; }catch(e){ return ""; } };
  d.innerHTML = `<form class="ent-c" novalidate>
    <div class="ent-m" aria-hidden="true"><i>${muneca("Vale")}</i><b>🔑</b><i>${muneca("Achi")}</i></div>
    <h2 id="entT">Hola, ${q}</h2>
    <p>Escribe la llave de casa. Es la misma para las dos y solo se pide una vez en este móvil.</p>
    <label for="entK">Llave de casa</label>
    <input id="entK" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="cuatro palabras y un número" aria-describedby="entE">
    <div id="entE" class="ent-e" role="alert"></div>
    <button type="submit" id="entB">Entrar en casa</button>
    <button type="button" class="ent-g" id="entN" aria-label="Cerrar, ahora no">Ahora no</button>
    <small>¿No la tienes? Está en el ordenador desde el que publicáis Vachi, en el archivo <b>llave-de-casa.txt</b>. Mientras tanto puedes usar la app: lo que guardes se queda en este móvil y ${otra} lo verá cuando entres.</small>
    <button type="button" class="ent-g ent-q" id="entQ">No soy ${q}</button></form>`;
  document.body.appendChild(d);
  const err = t => { $e("entE").textContent = t; };
  $e("entN").onclick = () => { pospuesta = true; d.remove(); pastilla(); };
  $e("entQ").onclick = () => { d.remove(); try{ elegirPersona(); }catch(e){} ofrece(); };
  $e("entK").oninput = () => err("");
  d.querySelector("form").onsubmit = async ev => {
    ev.preventDefault(); const k = limpia($e("entK").value), b = $e("entB"); if(b.disabled) return;
    if(k.length<6){ err("Escribe la llave completa, con todas sus palabras."); $e("entK").focus(); return; }
    b.disabled = true; b.textContent = "Abriendo…"; err("");
    try{
      await auth.signInWithEmailAndPassword(E[q], k);
    }catch(e){
      const c = (e && e.code) || "";
      err(/network|timeout|internal-error/.test(c) ? "No hay conexión ahora mismo. Prueba otra vez en un momento."
        : /too-many/.test(c) ? "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar."
        : /operation-not-allowed|configuration-not-found|user-disabled|api-key/.test(c) ? "La entrada no está activada en Firebase. Vuelve a ejecutar publicar.py y te dirá qué falta."
        : "Esa no es la llave. Revisa que estén todas las palabras y el número.");
      b.disabled = false; b.textContent = "Entrar en casa"; $e("entK").select();
    }
  };
  setTimeout(()=>{ if($e("entK") && matchMedia("(hover:hover)").matches) $e("entK").focus(); },300);
}

document.head.insertAdjacentHTML("beforeend", `<style>
.ent{position:fixed;inset:0;z-index:9000;background:var(--bg,#fff5f8);color:var(--ink,#302044);overflow:auto;overscroll-behavior:contain;display:flex;padding:calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom))}
.ent-c{margin:auto;width:100%;max-width:380px;display:flex;flex-direction:column;gap:10px;text-align:center}
.ent-m{display:flex;justify-content:center;align-items:center;gap:8px}.ent-m i{width:104px;height:104px;display:block}.ent-m svg{width:100%;height:100%;display:block}.ent-m b{font-size:2rem}
.ent h2{margin:4px 0 0;font-size:1.6rem}.ent p{margin:0 0 6px;line-height:1.45}
.ent label{text-align:left;font-weight:600;font-size:.88rem;margin:0}
.ent input{width:100%;box-sizing:border-box;font-size:17px;padding:14px;margin:0}
.ent-e{min-height:1.3em;font-size:.88rem;line-height:1.35;text-align:left;color:#b3123c}html.oscuro .ent-e{color:#ff9db3}
.ent #entB{padding:15px;font-size:1.02rem}.ent #entB:disabled{opacity:.65}
.ent button.ent-g,html.oscuro .ent button.ent-g{background:none;border:0;box-shadow:none;color:var(--ink2,#6d5f80);min-height:44px;padding:8px}
.ent small{font-size:.82rem;line-height:1.45;color:var(--ink2,#6d5f80)}
#entPast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));z-index:55;border-radius:999px;padding:12px 18px;white-space:nowrap;font-size:.88rem;background:#1e1528;color:#fff;box-shadow:0 10px 30px #0004;border:0}
</style>`);
})();
