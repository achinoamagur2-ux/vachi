/* =====================================================================
   Vachi · Modo oscuro
   En vez de reescribir los estilos de cada sección, lee todas las hojas
   de estilo de la app y genera su versión nocturna: fondos claros →
   tintas moradas profundas, texto oscuro → claro, y deja intactos los
   colores de marca, las ilustraciones y las mascotas.
   Preferencia por móvil (localStorage "vachi-tema"): auto | claro | oscuro.
   ===================================================================== */
(function(){
const KEY = "vachi-tema";
const tema = () => localStorage.getItem(KEY) || "auto";
const media = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches:false, addEventListener(){} };
const activo = () => tema()==="oscuro" || (tema()==="auto" && media.matches);

/* ---- Color ---- */
function parse(c){
  c = c.trim().toLowerCase();
  if(c==="white") return [255,255,255,1]; if(c==="black") return [0,0,0,1];
  let m = c.match(/^#([0-9a-f]{3,8})$/);
  if(m){ let h = m[1]; if(h.length<=4) h = h.split("").map(x=>x+x).join(""); const n = [0,2,4,6].map(i=>h.slice(i,i+2)).filter(Boolean).map(x=>parseInt(x,16)); return [n[0],n[1],n[2], n.length>3 ? n[3]/255 : 1]; }
  m = c.match(/^rgba?\(([^)]+)\)$/); if(m){ const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return [p[0],p[1],p[2], p[3]==null?1:p[3]]; }
  return null;
}
function hsl([r,g,b]){ r/=255; g/=255; b/=255; const mx = Math.max(r,g,b), mn = Math.min(r,g,b), l = (mx+mn)/2; let h = 0, s = 0;
  if(mx!==mn){ const d = mx-mn; s = l>.5 ? d/(2-mx-mn) : d/(mx+mn); h = mx===r ? (g-b)/d+(g<b?6:0) : mx===g ? (b-r)/d+2 : (r-g)/d+4; h *= 60; } return [h,s,l]; }
const css = (h,s,l,a) => `hsla(${h.toFixed(0)},${(s*100).toFixed(0)}%,${(l*100).toFixed(1)}%,${+a.toFixed(3)})`;
function mapa(col, tipo){
  const c = parse(col); if(!c) return col; const [h,s,l] = hsl(c), a = c[3];
  if(tipo==="fondo"){
    if(a < .5) return col;
    if(l >= .7){ const nl = .105 + (1-l)*.55; return s < .12 ? css(275,.24,nl,a) : css(h, Math.min(s*.45,.45), nl+.02, a); }
    if(l < .2) return css(h||275, Math.max(s,.2), .24, a);
    return col;
  }
  if(tipo==="texto"){ if(l < .42 || (l < .56 && s < .3)) return css(h||275, Math.min(s,.35), .93 - l*.45, a); return col; }
  if(tipo==="borde"){ if(l >= .78 && a >= .3) return css(s<.12?275:h, Math.min(s*.5,.3), .24, a); return col; }
  return col;
}
const HAY = /#[0-9a-fA-F]{3,8}\b|rgba?\(|\bwhite\b|\bblack\b/;
const RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b/g;
const tipoDe = p => /^(background-color|background-image)$/.test(p) ? "fondo" : /^(color|-webkit-text-fill-color|caret-color)$/.test(p) ? "texto" : /border.*color|outline-color/.test(p) ? "borde" : null;

/* ---- Hoja nocturna ---- */
function selectores(sel){ return sel.split(",").map(s=>{ s = s.trim(); if(/^:root/.test(s)) return "html.oscuro"+s.slice(5); if(/^html\b/.test(s)) return "html.oscuro"+s.slice(4); return "html.oscuro "+s; }).join(","); }
function convertir(reglas, out){
  for(const r of reglas){
    if(r.type===4 && r.cssRules){ const sub = []; convertir(r.cssRules, sub); if(sub.length) out.push(`@media ${r.conditionText||r.media.mediaText}{${sub.join("")}}`); continue; }
    if(r.type!==1 || !r.style) continue;
    const dec = [];
    /* Letras rellenas con un degradado: el degradado es el color del texto, no un fondo */
    const enLetra = (r.style.getPropertyValue("-webkit-background-clip") || r.style.getPropertyValue("background-clip")) === "text";
    for(let i=0;i<r.style.length;i++){ const p = r.style[i], t = tipoDe(p); if(!t) continue;
      const v = r.style.getPropertyValue(p); if(!v || v.includes("var(")) continue;
      /* Se repiten también los colores que no cambian (p. ej. el estado ".on" de un botón):
         así conservan su prioridad frente a la versión nocturna de la regla base */
      const nv = v.replace(RE, m=>mapa(m, enLetra && t==="fondo" ? "texto" : t)); if(nv!==v || HAY.test(v)) dec.push(`${p}:${nv}${r.style.getPropertyPriority(p)?" !important":""}`); }
    if(dec.length) out.push(`${selectores(r.selectorText)}{${dec.join(";")}}`);
  }
}
const BASE = `html.oscuro{color-scheme:dark;--bg:#120d18;--card:#1d1627;--ink:#f4edf9;--ink2:#d6c9e2;--muted:#9d8fac;--line:#2f2639;--pink2:#3a1d2b;--lila2:#25203f;--lila-t:#b9a8ff;--posit-h:#ff9ac6;--lpt-b:#4fd6a2;--lpt-m:#ffb347;--lpt-x:#ff85b3;--sombra:0 1px 2px #0006,0 8px 24px #0005}
html.oscuro body{background:radial-gradient(1200px 500px at 100% -10%,#3a1630 0%,transparent 60%),radial-gradient(900px 500px at -20% 0%,#221a45 0%,transparent 55%),#120d18;background-attachment:fixed}
html.oscuro input,html.oscuro select,html.oscuro textarea{background:#241c30;color:var(--ink);border-color:#3a3046}
html.oscuro input::placeholder,html.oscuro textarea::placeholder{color:#7d6f8c}
html.oscuro dialog{background:#1d1627;color:var(--ink)}
html.oscuro img{filter:brightness(.92)}
html.oscuro .tablero,html.oscuro .vj-mapa,html.oscuro .hu-tarro{filter:brightness(.88) saturate(.95)}
html.oscuro ::selection{background:#f0508c66}
html.oscuro{--vacio:#2a2234;--privado:#4a3f58}
html.oscuro .mn-prog span{mix-blend-mode:normal;color:#fff}`;
let hecho = "";
function construir(){
  const out = [];
  for(const sh of document.styleSheets){ if(sh.ownerNode && (sh.ownerNode.id==="vachi-oscuro" || sh.ownerNode.dataset.fijo)) continue; let rs; try{ rs = sh.cssRules; }catch(e){ continue; } if(rs) convertir(rs, out); }
  const txt = out.join("\n") + "\n" + BASE; if(txt===hecho) return; hecho = txt;
  let el = document.getElementById("vachi-oscuro"); if(!el){ el = document.createElement("style"); el.id = "vachi-oscuro"; }
  el.textContent = txt; document.head.appendChild(el);
}
function aplicar(){
  const on = activo(); document.documentElement.classList.toggle("oscuro", on);
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", on ? "#120d18" : "#f7f4f9");
  if(on) construir();
}
window.ponerTema = t => { localStorage.setItem(KEY, t); aplicar(); try{ pintar(); }catch(e){} toast(t==="oscuro"?"🌙 Modo oscuro":t==="claro"?"☀️ Modo claro":"🌗 Automático, como el móvil"); };
window.elegirTema = () => abrir(`<h3 style="margin-top:0">Apariencia</h3>
  <div class="os-temas">${[["auto","🌗","Automático","Como el móvil"],["claro","☀️","Claro","Siempre de día"],["oscuro","🌙","Oscuro","Para la noche"]].map(([k,e,t,s])=>`<button class="${tema()===k?"on":""}" onclick="cerrar();ponerTema('${k}')"><span>${e}</span><b>${t}</b><small>${s}</small></button>`).join("")}</div>
  <div class="row" style="margin-top:12px"><span class="grow"></span><button class="ghost" onclick="cerrar()">Cerrar</button></div>`);

/* Aplicar pronto (evita el destello blanco) y rehacer cuando se añaden estilos */
if(activo()) document.documentElement.classList.add("oscuro");
let t0 = null; const rehacer = () => { clearTimeout(t0); t0 = setTimeout(()=>{ if(activo()) construir(); }, 120); };
document.addEventListener("DOMContentLoaded", ()=>{
  aplicar();
  new MutationObserver(ms=>{ if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeName==="STYLE"&&n.id!=="vachi-oscuro"||n.nodeName==="LINK"))) rehacer(); }).observe(document.head, {childList:true});
  media.addEventListener && media.addEventListener("change", aplicar);
  const bm = V.mas; V.mas = () => bm().replace('<div class="grid2">', `<div class="grid2"><button class="tile" onclick="elegirTema()"><span>${activo()?"🌙":"☀️"}</span><b>Apariencia</b><small>${{auto:"Automático",claro:"Modo claro",oscuro:"Modo oscuro"}[tema()]}</small></button>`);
});
const st = document.createElement("style"); st.textContent = `
.os-temas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.os-temas button{display:flex;flex-direction:column;align-items:center;gap:2px;background:#fbf8fd;color:var(--ink);box-shadow:none;border:2px solid #f1ebf6;border-radius:18px;padding:12px 4px}
.os-temas button span{font-size:1.8rem}.os-temas button small{font-size:.66rem;color:var(--muted)}.os-temas button.on{border-color:#f0508c}
`; document.head.appendChild(st);
})();
