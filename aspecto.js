/* ============================================================
   aspecto.js — capa de diseño común de Vachi (se carga la última)
   Afina el aspecto de toda la app sin cambiar cómo funciona:
   cabecera de cristal, tarjetas con
   luz, botones con relieve, campos suaves, etiquetas con acento,
   estados vacíos con halo y modo oscuro a juego.
   ============================================================ */
(function(){
  const css = document.createElement("style");
  css.id = "aspecto-css";
  css.textContent = `
/* ---------- base ---------- */
html{-webkit-tap-highlight-color:transparent}
::selection{background:#f0508c33}
*{scrollbar-width:none}*::-webkit-scrollbar{display:none}
body{text-rendering:optimizeLegibility;font-feature-settings:"ss01","cv11"}

/* ---------- cabecera de cristal ---------- */
header{background:color-mix(in srgb,var(--bg) 72%,transparent)!important;-webkit-backdrop-filter:saturate(1.6) blur(18px);backdrop-filter:saturate(1.6) blur(18px);border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent)}

/* ---------- títulos de sección ---------- */
.titulo-vista h2{text-wrap:balance}
.titulo-vista small{display:inline-flex;align-items:center;gap:6px}
.titulo-vista small::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--grad);box-shadow:0 0 0 3px #f0508c1f}
.card>h2:first-child,.card>.row>h2{display:flex;align-items:center;gap:6px}

/* ---------- tarjetas con luz ---------- */
.card{border-color:color-mix(in srgb,var(--line) 80%,transparent);box-shadow:0 1px 0 #ffffffcc inset,0 1px 2px #22172b0a,0 10px 30px -8px #5a164018,0 2px 8px -2px #22172b0d}
.card.hero{box-shadow:0 1px 0 #ffffff55 inset,0 18px 40px -14px #c0407f66}
html.oscuro .card{box-shadow:0 1px 0 #ffffff0d inset,0 10px 30px -10px #0009}

/* ---------- casillas (los iconos no se tocan) ---------- */
.tile{border-color:color-mix(in srgb,var(--line) 80%,transparent);box-shadow:0 1px 0 #fff inset,0 1px 2px #22172b0a,0 10px 24px -10px #5a164022}
.tile b{font-weight:750}
.tile small{opacity:.95}
html.oscuro .tile{box-shadow:0 1px 0 #ffffff0d inset,0 10px 24px -12px #000a}

/* ---------- botones ---------- */
button:active{transform:scale(.96)}
.sec,button.sec{background:color-mix(in srgb,var(--card) 88%,#7c5cff);border-color:color-mix(in srgb,var(--line) 70%,#7c5cff22);font-weight:650;box-shadow:0 1px 0 #fff inset,0 2px 6px -2px #5a164014}
html.oscuro .sec,html.oscuro button.sec{background:#251d31;box-shadow:none}

/* ---------- campos ---------- */
input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{background:color-mix(in srgb,var(--card) 70%,var(--bg));border-color:color-mix(in srgb,var(--line) 90%,transparent);border-radius:14px}
input::placeholder,textarea::placeholder{color:color-mix(in srgb,var(--muted) 75%,transparent)}

/* ---------- casillas de marcar ---------- */
.check{position:relative}.check::before{content:"";position:absolute;inset:-9px;border-radius:50%}
.check{transition:transform .25s var(--ease),background-color .25s,border-color .25s}
.check:not(.done):hover{border-color:#f0508c88}
.check.done{background-color:transparent;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E"),linear-gradient(135deg,#34d399,#14b88a);background-size:16px,100%;background-repeat:no-repeat;background-position:center;border-color:transparent;box-shadow:0 4px 10px -3px #14b88a88}

/* ---------- filas de lista ---------- */
.item{border-bottom-color:color-mix(in srgb,var(--line) 70%,transparent)}
.item:last-child{border-bottom:0}

/* ---------- pestañas ---------- */
.tabs{background:color-mix(in srgb,var(--line) 85%,transparent);box-shadow:0 1px 2px #22172b0f inset}
.tabs button.on{box-shadow:0 1px 0 #fff inset,0 2px 8px -2px #22172b26}
html.oscuro .tabs button.on{background:#2c2338;color:var(--ink)}

/* ---------- chips ---------- */
.chip.on,.chips-ayuda button.on{box-shadow:0 4px 12px -4px #f0508c66}

/* ---------- estados vacíos ---------- */
.empty{position:relative}
.empty::before{content:"";display:block;width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffe4ec 45%,#ede6ff);box-shadow:0 8px 20px -8px #c0407f55;opacity:.9}
html.oscuro .empty::before{background:radial-gradient(circle at 35% 30%,#3a2a48,#2a1f35 60%);box-shadow:none}

/* ---------- barra de abajo ---------- */
nav{-webkit-backdrop-filter:saturate(1.8) blur(20px)!important;backdrop-filter:saturate(1.8) blur(20px)!important}
nav button.on{position:relative}
nav button.on::after{content:"";position:absolute;bottom:3px;left:50%;width:16px;height:3px;margin-left:-8px;border-radius:3px;background:var(--grad)}

/* ---------- diálogos ---------- */
#dlg{border-radius:26px!important;box-shadow:0 30px 80px -20px #2a0f3a66,0 0 0 1px #ffffff40 inset!important}
#dlg::backdrop{background:radial-gradient(120% 80% at 50% 100%,#5a164055,#1e152866);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}

/* ---------- avisos (toast) ---------- */
#toast,.toast{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}

@media (prefers-reduced-motion:reduce){button:active{transform:none}}
`;
  document.head.appendChild(css);
})();
