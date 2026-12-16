/* =========================================================
   Vachi · Vale y Achi en vivo
   Personajes ilustrados a partir de sus fotos. Cada vez que se abre
   la app, cada una aparece haciendo algo distinto, animado en vivo:
   Vale: leyendo, pesas, portera de hockey, campeona con trofeo, pádel, máster, ordenador, entrevista, bandera de Chile, pijama de leopardo, sudadera azul, barco · Achi: buceando, estudiando, música con cascos, piscina, excursión, portátil.
   Rasgos: Vale pelo largo rizado oscuro, sonrisa grande, aros dorados con hoja, a veces gafas negras. Achi pelo ondulado castaño con mechas rubias, aro dorado en la nariz, tatuajes finos (faro en el antebrazo, tulipanes en el pecho).
   Toca la escena para cambiar de actividad.
   ========================================================= */
window.VALE_GAFAS = false;   // a veces con gafas y a veces sin: se decide en cada actividad
window.AVATAR_DE = { Vale: "vale", Achi: "achi" };

(function(){
/* ---------- piezas ---------- */
const P={vPiel:"#d9a27c",vPielS:"#c4875f",vPelo:"#22150f",vPeloL:"#4a2e22",aPiel:"#f3cdb2",aPielS:"#e2b293",aPelo:"#5e3a22",aPeloL:"#8a5a38"};
function ondas(x0,y0,y1,w,amp,n,lado){ // mechón ondulado largo: borde exterior ondulado
  let pts=[];for(let i=0;i<=n;i++){const t=i/n,y=y0+(y1-y0)*t;pts.push([x0+lado*(w*Math.min(1,t*3))+lado*Math.sin(t*Math.PI*3.2)*amp,y])}
  let inner=[];for(let i=n;i>=0;i--){const t=i/n,y=y0+(y1-y0)*t;inner.push([x0+lado*(w*.25)+lado*Math.sin(t*Math.PI*3.2+.6)*amp*.8-lado*12*t,y])}
  const all=pts.concat(inner);let d=`M${all[0][0]} ${all[0][1]}`;for(let i=1;i<all.length;i++){const [x,y]=all[i],[px,py]=all[i-1];d+=` Q${px} ${py} ${(px+x)/2} ${(py+y)/2}`}return d+"Z";
}
function ojo(x,y,exp,lado){
  if(exp==="feliz"||exp==="celebra") return `<path d="M${x-9} ${y+2} q9 -10 18 0" stroke="#22150f" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  return `<g class="ojo"><ellipse cx="${x}" cy="${y+1}" rx="8" ry="${exp==="triste"?8:10}" fill="#2b1a12"/><circle cx="${x+2.5}" cy="${y-3}" r="3.2" fill="#fff"/><circle cx="${x-2.5}" cy="${y+5}" r="1.5" fill="#fff"/></g>
  <path d="M${x+lado*7} ${y-7} l${lado*4} -3" stroke="#22150f" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
}
function ceja(x,y,exp,lado,c,w=3.6){const t=exp==="triste"?`M${x-10} ${y+lado*2} q10 ${-4} 20 ${-lado*4}`:`M${x-10} ${y+2} q10 -7 20 -2`;return `<path d="${t}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`}
function bocaV(exp){
  if(exp==="triste") return `<path d="M-10 36 q10 -8 20 0" stroke="#7a2e2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<path d="M-19 27 q19 ${exp==="celebra"?30:24} 38 0 q-19 6 -38 0z" fill="#7a2232"/><path d="M-16 28.5 q16 5 32 0 l-1.5 5 q-14.5 3.5 -29 0z" fill="#fff"/><path d="M-9 ${exp==="celebra"?44:40} q9 4 18 0" fill="#e8708a"/>`;
}
function bocaA(exp){
  if(exp==="triste") return `<path d="M-8 36 q8 -6 16 0" stroke="#8a3a32" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if(exp==="celebra") return `<path d="M-14 28 q14 22 28 0z" fill="#8a2a3a"/><path d="M-11 29 q11 4 22 0 l-1 4 q-10 3 -20 0z" fill="#fff"/>`;
  return `<path d="M-11 30 q11 10 22 0" stroke="#a0453e" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
}
function vale(exp="feliz",gafas=window.VALE_GAFAS,sinPelo=false){
  const lado=(l)=>ondas(l*40,-36,178,60,15,30,l);
  return `
  <!-- pelo de atrás -->
  ${sinPelo?"":`<path d="M0 -84 C-58 -86 -86 -44 -80 6 C-76 46 -98 74 -84 112 C-74 140 -98 160 -78 184 L78 184 C98 160 74 140 84 112 C98 74 76 46 80 6 C86 -44 58 -86 0 -84Z" fill="${P.vPelo}"/>
  <path d="${lado(-1)}" fill="${P.vPelo}"/><path d="${lado(1)}" fill="${P.vPelo}"/>`}
  <g transform="translate(0 -6) scale(.84)">
  <path d="M-24 110 C-46 113 -68 120 -77 136 C-84 150 -74 196 -64 236 L64 236 C74 196 84 150 77 136 C68 120 46 113 24 110 Z" fill="#2f3033"/><path d="M-70 140 C-60 170 -60 200 -58 236 M70 140 C60 170 60 200 58 236" stroke="#45474c" stroke-width="3" fill="none" opacity=".7"/><path d="M-77 136 q8 -10 20 -14 M77 136 q-8 -10 -20 -14" stroke="#45474c" stroke-width="2" fill="none" opacity=".6"/><path d="M-6 170 L-8 236 M6 170 L8 236" stroke="#23242a" stroke-width="2"/>
  <path d="M-26 118 L0 168 L26 118Z" fill="#f4ede2"/><g fill="#b8463a"><path d="M-14 128 l6 -8 6 8z M2 128 l6 -8 6 8z"/></g><g fill="#3d5f8a"><path d="M-8 142 l8 -8 8 8z"/></g><path d="M-6 154 l6 -6 6 6z" fill="#d79a2b"/>
  <path d="M-44 114 C-34 128 -24 150 -2 172 C-22 166 -46 150 -58 126Z M44 114 C34 128 24 150 2 172 C22 166 46 150 58 126Z" fill="#efe6d8"/>
  <path d="M-46 118 q10 22 28 42 M46 118 q-10 22 -28 42" stroke="#ddd0bd" stroke-width="3" fill="none" stroke-dasharray="2 4"/></g>
  <path d="M-13 62 h26 v34 q-13 8 -26 0z" fill="${P.vPielS}"/>
  <ellipse cx="0" cy="10" rx="53" ry="57" fill="${P.vPiel}"/>
  <ellipse cx="-50" cy="14" rx="8" ry="12" fill="${P.vPielS}"/><ellipse cx="50" cy="14" rx="8" ry="12" fill="${P.vPielS}"/>
  ${[-1,1].map(l=>`<g class="pend"><circle cx="${l*51}" cy="${33}" r="7" fill="none" stroke="#e5b84a" stroke-width="2.2"/><path d="M${l*51} 39 q6 9 0 21 q-6 -12 0 -21z" fill="#e5b84a" stroke="#c99a2b" stroke-width="1"/><path d="M${l*51} 42 v15" stroke="#c99a2b" stroke-width=".8"/></g>`).join("")}
  <!-- flequillo y mechones delanteros con raya al lado -->
  <path d="M6 -56 C-34 -60 -56 -30 -54 20 C-60 -6 -52 -32 -30 -44 C-10 -54 -2 -50 6 -56Z" fill="${P.vPelo}"/>
  <path d="M6 -56 C40 -58 58 -30 54 20 C52 -10 40 -34 20 -40 C14 -42 8 -50 6 -56Z" fill="${P.vPelo}"/>
  <path d="M0 -70 C-40 -70 -58 -40 -58 -6 C-50 -36 -26 -54 6 -56 C34 -54 50 -36 58 -6 C58 -40 40 -70 0 -70Z" fill="${P.vPelo}"/>
  <path d="M-30 -56 q-16 20 -18 52 M26 -56 q18 22 20 50" stroke="${P.vPeloL}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  ${sinPelo?"":`<path d="M-66 20 q-12 18 0 36 q12 18 0 36 q-12 18 0 36 M66 20 q12 18 0 36 q-12 18 0 36 q12 18 0 36 M-84 60 q-10 16 0 32 q10 16 0 32 M84 60 q10 16 0 32 q-10 16 0 32" stroke="${P.vPeloL}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>`}
  <!-- cara -->
  ${ceja(-20,-14,exp,1,P.vPelo)}${ceja(20,-14,exp,-1,P.vPelo)}
  ${ojo(-19,4,exp,-1)}${ojo(19,4,exp,1)}
  ${gafas?`<g fill="#ffffff18" stroke="#121212" stroke-width="4"><circle cx="-20" cy="4" r="17"/><circle cx="20" cy="4" r="17"/></g><path d="M-3 2 q3 -3 6 0 M-37 0 l-12 -4 M37 0 l12 -4" stroke="#121212" stroke-width="3.5" fill="none"/>`:""}
  <ellipse cx="0" cy="20" rx="3" ry="2" fill="${P.vPielS}"/>
  <ellipse cx="-33" cy="26" rx="12" ry="7" fill="#ff7f8f" opacity=".5"/><ellipse cx="33" cy="26" rx="12" ry="7" fill="#ff7f8f" opacity=".5"/>
  <g fill="#a8673f" opacity=".5"><circle cx="-26" cy="16" r="1.2"/><circle cx="-31" cy="19" r="1.2"/><circle cx="26" cy="16" r="1.2"/><circle cx="31" cy="19" r="1.2"/></g>
  <g transform="translate(0 4) scale(.82)">${bocaV(exp)}</g>`;
}
function achi(exp="feliz"){
  const lado=(l)=>ondas(l*38,-24,124,42,9,24,l);
  return `
  <path d="M0 -78 C-52 -80 -76 -40 -72 8 C-70 40 -84 62 -72 90 L72 90 C84 62 70 40 72 8 C76 -40 52 -80 0 -78Z" fill="${P.aPelo}"/>
  <path d="${lado(-1)}" fill="${P.aPelo}"/><path d="${lado(1)}" fill="${P.aPelo}"/>
  <g transform="translate(0 -6) scale(.84)"><path d="M-24 110 C-46 113 -68 120 -77 136 C-84 150 -74 196 -64 236 L64 236 C74 196 84 150 77 136 C68 120 46 113 24 110 Z" fill="#26282c"/><path d="M-70 140 C-60 170 -60 200 -58 236 M70 140 C60 170 60 200 58 236" stroke="#3b3d42" stroke-width="3" fill="none" opacity=".7"/><path d="M-77 136 q8 -10 20 -14 M77 136 q-8 -10 -20 -14" stroke="#3b3d42" stroke-width="2" fill="none" opacity=".6"/><path d="M0 134 V236" stroke="#3b3d42" stroke-width="3"/><rect x="-3" y="150" width="6" height="12" rx="2" fill="#9aa0a8"/>
  <path d="M-24 120 q24 26 48 0 l6 10 q-30 30 -60 0z" fill="#3a3c41"/><rect x="18" y="150" width="30" height="5" rx="2" fill="#e8e8e8" opacity=".8"/></g>
  <path d="M-12 64 h24 v38 q-12 8 -24 0z" fill="${P.aPielS}"/>
  <ellipse cx="0" cy="12" rx="50" ry="54" fill="${P.aPiel}"/>
  <ellipse cx="-47" cy="16" rx="7" ry="11" fill="${P.aPielS}"/><ellipse cx="47" cy="16" rx="7" ry="11" fill="${P.aPielS}"/>
  <path d="M-4 -64 C-40 -64 -58 -30 -54 18 C-50 -14 -36 -34 -12 -40 C-2 -44 -2 -54 -4 -64Z" fill="${P.aPelo}"/>
  <path d="M-4 -64 C36 -66 58 -36 52 22 C50 -8 38 -30 18 -38 C8 -42 0 -50 -4 -64Z" fill="${P.aPelo}"/>
  <path d="M0 -76 C-44 -76 -60 -40 -56 0 C-48 -34 -24 -52 -4 -58 C24 -56 46 -40 56 0 C60 -40 44 -76 0 -76Z" fill="${P.aPelo}"/>
  <path d="M-26 -52 q-14 22 -16 50 M24 -50 q14 22 16 46" stroke="${P.aPeloL}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g class="mechas" stroke="#d2a466" fill="none" stroke-linecap="round" opacity=".8"><path d="M-8 -72 C-30 -62 -44 -40 -48 -6" stroke-width="5"/><path d="M4 -70 C28 -62 42 -42 46 -10" stroke-width="4"/><path d="M-16 -66 C-26 -54 -34 -40 -36 -26" stroke-width="3"/><path d="M-62 30 q-8 14 0 28 q8 14 0 28" stroke-width="4"/><path d="M60 40 q8 14 0 28 q-8 12 0 24" stroke-width="3.5"/></g>
  ${ceja(-18,-12,exp,1,"#3b2418",4.6)}${ceja(18,-12,exp,-1,"#3b2418",4.6)}
  ${ojo(-18,6,exp,-1)}${ojo(18,6,exp,1)}
  <ellipse cx="0" cy="21" rx="3" ry="2" fill="${P.aPielS}"/><path d="M3.5 21 a3.6 3.6 0 1 0 2.5 4.2" stroke="#e5b84a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="-31" cy="28" rx="12" ry="7" fill="#ff8a9a" opacity=".55"/><ellipse cx="31" cy="28" rx="12" ry="7" fill="#ff8a9a" opacity=".55"/>
  <g transform="translate(0 4) scale(.85)">${bocaA(exp)}</g>`;
}

/* ---------- brazos y manos ---------- */
const piel={Vale:P.vPiel,Achi:P.aPiel}, manga={Vale:"#2f3033",Achi:"#26282c"};
const mano=(x,y,q)=>`<circle cx="${x}" cy="${y}" r="11" fill="${piel[q]}"/>`;
const brazo=(q,x1,y1,x2,y2)=>{x1=Math.sign(x1)*66*.84;y1=136*.84-6;const d=`M${x1} ${y1} Q${(x1+x2)/2+(x1<0?-14:14)} ${(y1+y2)/2+10} ${x2} ${y2}`;return `<path d="${d}" stroke="#141519" stroke-width="26" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${manga[q]}" stroke-width="21" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".08" transform="translate(-4 -3)"/>${mano(x2,y2,q)}`};


const TORSO="M-24 110 C-46 113 -68 120 -77 136 C-84 150 -74 196 -64 236 L64 236 C74 196 84 150 77 136 C68 120 46 113 24 110 Z";
const camiseta=(c,extra="")=>`<g transform="translate(0 -6) scale(.84)"><path d="${TORSO}" fill="${c}"/><path d="M-22 110 q22 22 44 0" fill="none" stroke="#0002" stroke-width="5"/>${extra}</g>`;
const brazoC=(c,x2,y2,lado,q)=>{const x1=lado*66*.84,y1=136*.84-6,d=`M${x1} ${y1} Q${(x1+x2)/2+lado*14} ${(y1+y2)/2+10} ${x2} ${y2}`;return `<path d="${d}" stroke="#0003" stroke-width="25" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="21" stroke-linecap="round" fill="none"/>${mano(x2,y2,q)}`};

/* ---------- piezas nuevas (fotos 16 dic) ---------- */
const pielTorso=q=>`<g transform="translate(0 -6) scale(.84)"><path d="${TORSO}" fill="${piel[q]}"/></g>`;
const tatuPecho=`<g stroke="#3b2a2a" stroke-width="1.5" fill="none" opacity=".7" stroke-linecap="round"><path d="M0 148 V122 M0 148 C-3 138 -9 130 -15 124 M0 148 C3 138 9 130 15 124"/><path d="M-21 124 q6 -11 12 0 q-6 4 -12 0z M9 124 q6 -11 12 0 q-6 4 -12 0z M-6 120 q6 -13 12 0 q-6 4 -12 0z"/><path d="M-1 136 q-9 -1 -13 -8 M1 136 q9 -1 13 -8"/></g>`;
/* camiseta de tirantes: piel + tela con escote; extra va en coords del torso */
const tirantes=(q,c,ribete="",extra="",tatu=q==="Achi")=>`${pielTorso(q)}<g transform="translate(0 -6) scale(.84)">${tatu?tatuPecho:""}<path d="M-50 114 L-40 112 C-34 138 -16 150 0 150 C16 150 34 138 40 112 L50 114 C56 130 70 140 74 152 L64 236 L-64 236 L-74 152 C-70 140 -56 130 -50 114Z" fill="${c}"/>${ribete?`<path d="M-50 114 L-40 112 C-34 138 -16 150 0 150 C16 150 34 138 40 112 L50 114" stroke="${ribete}" stroke-width="4" fill="none"/>`:""}${extra}</g>`;
const cadena=`<path d="M-13 80 q13 18 26 0" stroke="#e5b84a" stroke-width="2" fill="none"/><circle cx="0" cy="89" r="2.4" fill="#e5b84a"/>`;
/* brazo desnudo (o con manga corta); Achi lleva el faro tatuado en el antebrazo */
const brazoT=(q,x2,y2,lado,manga)=>{const x1=lado*66*.84,y1=136*.84-6,cx=(x1+x2)/2+lado*14,cy=(y1+y2)/2+10,d=`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`,
  B=t=>[(1-t)*(1-t)*x1+2*t*(1-t)*cx+t*t*x2,(1-t)*(1-t)*y1+2*t*(1-t)*cy+t*t*y2],[tx,ty]=B(.66),[sx,sy]=B(.22);
  return `<path d="${d}" stroke="#0003" stroke-width="25" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${piel[q]}" stroke-width="21" stroke-linecap="round" fill="none"/>${manga?`<circle cx="${sx}" cy="${sy}" r="15" fill="${manga}"/>`:""}
  ${q==="Achi"&&lado===1?`<g transform="translate(${tx} ${ty}) scale(.8)" stroke="#3b2a2a" stroke-width="1.2" fill="none" opacity=".55"><path d="M-2.5 6 L-1.5 -4 h3 L2.5 6z M-3.5 -4 h7 M0 -4 v-3 M-1 -7 h2 M3 -6 l5 -2 M3 -4 l5 1"/></g>`:""}${mano(x2,y2,q)}`};
const cascos=`<path d="M-57 6 C-62 -96 62 -96 57 6" stroke="#1b1b1f" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-50 -48 C-36 -82 36 -82 50 -48" stroke="#3a3a42" stroke-width="3" fill="none"/>
  <rect x="-70" y="-10" width="24" height="46" rx="11" fill="#1b1b1f"/><rect x="46" y="-10" width="24" height="46" rx="11" fill="#1b1b1f"/><rect x="-64" y="-2" width="8" height="30" rx="4" fill="#3a3a42"/><rect x="56" y="-2" width="8" height="30" rx="4" fill="#3a3a42"/>`;
const cascosCuello=`<path d="M-30 94 Q0 76 30 94" stroke="#1b1b1f" stroke-width="7" fill="none"/><ellipse cx="-32" cy="98" rx="15" ry="11" fill="#1b1b1f"/><ellipse cx="32" cy="98" rx="15" ry="11" fill="#1b1b1f"/><ellipse cx="-32" cy="96" rx="8" ry="5" fill="#3a3a42"/><ellipse cx="32" cy="96" rx="8" ry="5" fill="#3a3a42"/>`;
const leopardo=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 26 C-40 2 -40 -28 -20 -30 C-8 -31 0 -22 0 -16 C0 -22 8 -31 20 -30 C40 -28 40 2 0 26Z" fill="#c99a5b" stroke="#1E1528" stroke-width="2.4"/>
  <g fill="none" stroke="#2a1a12" stroke-width="3" stroke-linecap="round">${[[-20,-16],[-6,-6],[12,-18],[16,0],[-18,4],[0,12],[-26,-6],[24,-12]].map(([a,b],i)=>`<path d="M${a-4} ${b} q4 -5 8 0"/>`).join("")}</g>
  <g fill="#b0706e">${[[-20,-14],[-6,-4],[12,-16],[16,2],[-18,6],[0,14]].map(([a,b])=>`<circle cx="${a}" cy="${b+1}" r="2"/>`).join("")}</g></g>`;
const solGafas=`<g><circle cx="-20" cy="4" r="16" fill="#2a1d18" stroke="#7a4524" stroke-width="4"/><circle cx="20" cy="4" r="16" fill="#2a1d18" stroke="#7a4524" stroke-width="4"/><path d="M-4 2 q4 -4 8 0 M-36 0 l-14 -4 M36 0 l14 -4" stroke="#7a4524" stroke-width="3.5" fill="none"/><path d="M-29 -3 l8 -5 M11 -3 l8 -5" stroke="#ffffff70" stroke-width="3" stroke-linecap="round"/></g>`;
const notas=`<g class="notas" font-family="Fredoka" font-weight="700">${[[-100,-60,"♪","#F0508C",22],[86,-40,"♫","#7C5CFF",26],[-92,40,"♫","#ff9f2e",20],[92,60,"♪","#5ad1a0",22]].map(([x,y,t,c,f])=>`<text x="${x}" y="${y}" fill="${c}" font-size="${f}">${t}</text>`).join("")}</g>`;
/* ---------- actividades: [fondo, delante del cuerpo, texto] ---------- */
const ACT={
 leer:{q:"Vale",txt:"Vale está leyendo 📖",bg:"#fff3e6",
   front:q=>`${brazo(q,-60,140,-34,150)}${brazo(q,60,140,34,150)}
   <g transform="translate(0 150)"><path d="M0 -6 L-56 -14 L-56 34 L0 42z" fill="#fff" stroke="#d9cfc4" stroke-width="2"/><path d="M0 -6 L56 -14 L56 34 L0 42z" fill="#fff" stroke="#d9cfc4" stroke-width="2"/>
   <path d="M-48 2 h38 M-48 10 h34 M-48 18 h38 M10 2 h38 M10 10 h34 M10 18 h36" stroke="#cfc6d6" stroke-width="2"/>
   <g class="pagina"><path d="M0 -6 L56 -14 L56 34 L0 42z" fill="#fbf7f2" stroke="#d9cfc4" stroke-width="2"/></g>
   <path d="M-60 34 L0 44 L60 34 L60 40 L0 50 L-60 40z" fill="#F0508C"/></g>`},
 pesas:{q:"Vale",txt:"Vale está entrenando 💪",bg:"#eaf6ff",
   front:q=>`<g class="pesa-i">${brazo(q,-60,140,-70,92)}<rect x="-96" y="84" width="52" height="16" rx="5" fill="#444"/><rect x="-104" y="76" width="12" height="32" rx="4" fill="#F0508C"/><rect x="-48" y="76" width="12" height="32" rx="4" fill="#F0508C"/></g>
   <g class="pesa-d">${brazo(q,60,140,70,92)}<rect x="44" y="84" width="52" height="16" rx="5" fill="#444"/><rect x="36" y="76" width="12" height="32" rx="4" fill="#7C5CFF"/><rect x="92" y="76" width="12" height="32" rx="4" fill="#7C5CFF"/></g>
   <g class="sudor"><path d="M44 -30 q6 10 0 14 q-6 -4 0 -14z" fill="#7cc8ff"/></g>`},
 ordenador:{q:"Vale",txt:"Vale está con el ordenador 💻",bg:"#eeeaff",
   front:q=>`<g transform="translate(0 150)"><path d="M-70 40 h140 l-10 -8 h-120z" fill="#b9bcc4"/><rect x="-58" y="-34" width="116" height="74" rx="6" fill="#2b2d36"/><rect x="-52" y="-28" width="104" height="62" rx="3" fill="#1d1f2b"/>
   <g class="lineas"><rect x="-44" y="-20" width="40" height="5" rx="2" fill="#F0508C"/><rect x="-44" y="-10" width="64" height="5" rx="2" fill="#7C5CFF"/><rect x="-44" y="0" width="30" height="5" rx="2" fill="#5ad1a0"/><rect x="-44" y="10" width="54" height="5" rx="2" fill="#ffd36b"/><rect class="cursor" x="14" y="10" width="4" height="7" fill="#fff"/></g>
   <circle cx="0" cy="-31" r="1.5" fill="#666"/></g>
   <g class="tecleo">${brazo(q,-60,140,-30,196)}${brazo(q,60,140,30,196)}</g><rect x="-52" y="122" width="104" height="62" fill="#9b8cff" opacity=".12" class="brillo"/>`},
 entrevista:{q:"Vale",txt:"Vale tiene una entrevista 🎤",bg:"#f1ecff",
   back:`<g transform="translate(-104 -96)"><rect width="56" height="22" rx="11" fill="#1E1528"/><circle class="rec" cx="14" cy="11" r="5" fill="#ff3b4f"/><text x="24" y="15" font-family="Plus Jakarta Sans" font-size="11" font-weight="800" fill="#fff">REC</text></g>`,
   front:q=>`${brazo(q,-58,140,-62,170)}<g class="micro">${brazo(q,58,140,26,64)}<rect x="20" y="40" width="12" height="30" rx="4" fill="#333" transform="rotate(-20 26 56)"/><circle cx="18" cy="34" r="12" fill="#777" transform="rotate(-20 26 56)"/><rect x="12" y="44" width="16" height="6" fill="#F0508C" transform="rotate(-20 26 56)"/></g>
   <g transform="translate(40 -92)"><path d="M0 0 h64 a12 12 0 0 1 12 12 v16 a12 12 0 0 1 -12 12 h-44 l-12 10 v-10 h-8 a12 12 0 0 1 -12 -12 v-16 a12 12 0 0 1 12 -12z" fill="#fff" stroke="#e2dbf0" stroke-width="2"/><g class="habla"><circle cx="18" cy="20" r="4" fill="#7C5CFF"/><circle cx="32" cy="20" r="4" fill="#7C5CFF"/><circle cx="46" cy="20" r="4" fill="#7C5CFF"/></g></g>`},
 chile:{q:"Vale",txt:"¡Viva Chile! 🇨🇱",bg:"#e6f2ff",
   front:q=>`<path d="M-70 210 L-70 -100" stroke="#8a6a4a" stroke-width="6" stroke-linecap="round"/><circle cx="-70" cy="-102" r="6" fill="#e5b84a"/>
   <g class="bandera"><rect x="-67" y="-96" width="120" height="40" fill="#fff"/><rect x="-67" y="-56" width="120" height="40" fill="#d52b1e"/><rect x="-67" y="-96" width="40" height="40" fill="#0039a6"/>
   <path transform="translate(-47 -76) scale(1.1)" d="M0 -11 L3 -3 11 -3 4.5 2 7 10 0 5 -7 10 -4.5 2 -11 -3 -3 -3z" fill="#fff"/></g>
   <g class="iza">${brazo(q,-58,140,-74,40)}</g>${brazo(q,58,140,64,150)}`},
 portera:{q:"Vale",txt:"Vale, la mejor portera 🥅",bg:"#e3f4e1",
   back:`<rect x="-120" y="150" width="240" height="70" fill="#5aa85a"/><g stroke="#fff" stroke-width="3" fill="none" opacity=".9"><path d="M-110 -40 h220 v190"/><path d="M-110 -40 v190"/></g><g stroke="#ffffff66" stroke-width="1.5"><path d="M-90 -40 v190 M-60 -40 v190 M-30 -40 v190 M0 -40 v190 M30 -40 v190 M60 -40 v190 M90 -40 v190 M-110 -10 h220 M-110 20 h220 M-110 50 h220 M-110 80 h220 M-110 110 h220"/></g>`,
   front:q=>`${camiseta("#c6f24e",`<text x="0" y="190" text-anchor="middle" font-family="Fredoka" font-size="44" fill="#1E1528">1</text>`)}
   <g class="parada">${brazoC("#c6f24e",-86,96,-1,q)}<path d="M-100 76 l-16 -22 l14 -8 l14 20z" fill="#ff7a1a" stroke="#1E1528" stroke-width="3"/>
   ${brazoC("#c6f24e",80,150,1,q)}<path d="M78 150 L104 40" stroke="#1E1528" stroke-width="8" stroke-linecap="round"/><path d="M104 40 q10 -6 6 -18" stroke="#1E1528" stroke-width="8" fill="none" stroke-linecap="round"/></g>
   <g class="bolap"><circle cx="0" cy="0" r="8" fill="#fff" stroke="#ccc" stroke-width="2"/></g>
   <g fill="none" stroke="#e8e8e8" stroke-width="5" opacity=".95"><path d="M-46 -40 C-46 -96 46 -96 46 -40"/></g>
   <g stroke="#ffffff" stroke-width="3" fill="none" opacity=".75"><path d="M-44 -18 q44 10 88 0 M-40 30 q40 22 80 0 M-20 -16 v60 M20 -16 v60"/></g>
   <path d="M-56 -50 C-56 -110 56 -110 56 -50 L58 -30 L-58 -30z" fill="#ff7a1a"/>`},
 campeona:{q:"Vale",txt:"¡Campeona! 🏆",bg:"#fff4cf",
   front:q=>`${camiseta("#e0242f",`<path d="M-40 112 l-6 30 M40 112 l6 30" stroke="#fff" stroke-width="4"/>`)}
   <path d="M-16 92 L0 140 L16 92" stroke="#d52b1e" stroke-width="7" fill="none"/><path d="M-16 92 L0 140 L16 92" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="0" cy="146" r="12" fill="#f3c33b" stroke="#c99a1e" stroke-width="3"/><text x="0" y="151" text-anchor="middle" font-family="Fredoka" font-size="12" fill="#a07612">1</text>
   <g class="trofeo"><g transform="translate(0 -74) scale(.9)"><path d="M-26 -30 h52 v20 a26 26 0 0 1 -52 0z" fill="#f3c33b"/><path d="M-26 -24 q-30 0 -34 18 M26 -24 q30 0 34 18" stroke="#f3c33b" stroke-width="6" fill="none"/><rect x="-5" y="14" width="10" height="14" fill="#d9a52b"/><rect x="-18" y="28" width="36" height="10" rx="2" fill="#3b2a20"/><path d="M-14 -24 v16" stroke="#fff8" stroke-width="4"/></g>
   ${brazoC("#e0242f",-60,-60,-1,q)}${brazoC("#e0242f",60,-60,1,q)}</g>
   <g class="confeti">${[[-90,-90,"#F0508C"],[80,-80,"#7C5CFF"],[-70,-20,"#5ad1a0"],[94,-20,"#ff9f2e"],[0,-110,"#e0242f"]].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="8" height="12" fill="${c}"/>`).join("")}</g>`},
 padel:{q:"Vale",txt:"Vale Padelera 🎾",bg:"#e4ecff",
   back:`<rect x="-120" y="150" width="240" height="70" fill="#2f5fd0"/><path d="M-120 150 h240" stroke="#fff" stroke-width="3"/><g stroke="#1E1528" stroke-width="1.5" opacity=".35"><path d="M-120 -110 v260 M-80 -110 v260 M-40 -110 v260 M0 -110 v260 M40 -110 v260 M80 -110 v260 M-120 -60 h240 M-120 -10 h240 M-120 40 h240 M-120 90 h240"/></g>`,
   front:q=>`${camiseta("#1d3f8f",`<path d="M-70 150 L70 190" stroke="#4fa3ff" stroke-width="10"/><path d="M-70 175 L70 215" stroke="#4fa3ff" stroke-width="6"/>`)}
   ${brazoC("#1d3f8f",-60,170,-1,q)}<g class="pala">${brazoC("#1d3f8f",76,60,1,q)}<rect x="72" y="40" width="8" height="26" rx="3" fill="#1E1528" transform="rotate(30 76 56)"/><ellipse cx="96" cy="14" rx="24" ry="30" fill="#1E1528" transform="rotate(30 96 14)"/><ellipse cx="96" cy="14" rx="18" ry="24" fill="#F0508C" transform="rotate(30 96 14)"/><g fill="#1E1528">${[[90,6],[100,10],[94,18],[104,22],[88,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join("")}</g></g>
   <g class="pelota"><circle cx="60" cy="-70" r="9" fill="#d7f43e"/><path d="M53 -74 q7 6 14 0" stroke="#fff" stroke-width="1.5" fill="none"/></g>`},
 master:{q:"Vale",txt:"Vale ya es Master Girly 🎓",bg:"#efe9ff",
   front:q=>`${camiseta("#1E1528",`<path d="M-24 110 L0 160 L24 110" fill="#7C5CFF"/>`)}
   <g class="birrete"><g transform="translate(0 -70)"><path d="M-36 6 v18 q36 14 72 0 v-18z" fill="#1E1528"/><path d="M0 -20 L66 0 L0 20 L-66 0z" fill="#26203a"/><path d="M0 0 L50 4 V34" stroke="#ffd36b" stroke-width="3" fill="none"/><g class="borla"><path d="M50 34 l-5 16 h10z" fill="#ffd36b"/></g></g></g>
   ${brazoC("#1E1528",-40,150,-1,q)}${brazoC("#1E1528",40,150,1,q)}
   <g transform="translate(0 156) rotate(-8)"><rect x="-56" y="-8" width="112" height="22" rx="11" fill="#fffaf0" stroke="#e2d7c0" stroke-width="2"/><rect x="-6" y="-10" width="12" height="26" fill="#d52b1e"/></g>
   <g class="destellos">${[[-86,-70],[84,-90],[90,-20]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -8 L2 -2 8 0 2 2 0 8 -2 2 -8 0 -2 -2z" fill="#ffd36b"/>`).join("")}</g>`},
 bucear:{q:"Achi",txt:"Achi está buceando 🤿",bg:"url(#agua)",
   back:`<g class="algas"><path d="M-100 220 q-12 -30 0 -60 q12 -30 0 -60" stroke="#3fae8a" stroke-width="8" fill="none"/><path d="M100 220 q12 -30 0 -54 q-12 -24 0 -50" stroke="#2f9c7a" stroke-width="8" fill="none"/></g>
     <g class="pez"><path d="M0 0 q14 -10 28 0 q-14 10 -28 0z M28 0 l10 -8 v16z" fill="#ffb347" transform="translate(-140 -40)"/></g>`,
   front:q=>`<g transform="translate(0 4)"><rect x="-44" y="-12" width="88" height="34" rx="16" fill="#7fd3ff" opacity=".55" stroke="#1E1528" stroke-width="5"/><path d="M-48 2 q-14 -40 0 -74 M48 2 q14 -40 0 -74" stroke="#1E1528" stroke-width="5" fill="none"/>
   <path d="M44 4 q20 0 20 -30 v-34" stroke="#F0508C" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="58" y="-70" width="12" height="14" rx="4" fill="#F0508C"/></g>
   ${brazo(q,-58,140,-90,110)}${brazo(q,58,140,90,110)}
   <g class="burbujas"><circle cx="66" cy="-80" r="6" fill="#fff" opacity=".8"/><circle cx="74" cy="-80" r="4" fill="#fff" opacity=".8"/><circle cx="60" cy="-80" r="3" fill="#fff" opacity=".8"/></g>`},
 estudiar:{q:"Achi",txt:"Achi está estudiando 📚",bg:"#fff8de",
   front:q=>`<g transform="translate(0 160)"><rect x="-64" y="-20" width="128" height="60" rx="6" fill="#fff" stroke="#e5dcc4" stroke-width="2" transform="rotate(-4)"/>
   <g stroke="#c7d5f2" stroke-width="2"><path d="M-54 -8 h108 M-54 4 h108 M-54 16 h108 M-54 28 h108" transform="rotate(-4)"/></g>
   <path class="escrito" d="M-50 0 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#1E1528" stroke-width="2.5" fill="none" transform="rotate(-4)"/></g>
   <g class="lapiz">${brazo(q,56,140,30,150)}<path d="M26 150 l-6 -40" stroke="#ffd36b" stroke-width="8" stroke-linecap="round"/><path d="M27 156 l-2 -8" stroke="#333" stroke-width="3"/></g>
   ${brazo(q,-56,140,-40,170)}
   <g class="piensa"><circle cx="66" cy="-70" r="5" fill="#c9b8ff"/><circle cx="80" cy="-84" r="7" fill="#c9b8ff"/><circle cx="98" cy="-102" r="10" fill="#c9b8ff"/></g>
   <g transform="translate(-96 120)"><rect width="30" height="40" rx="3" fill="#7C5CFF"/><rect x="4" y="-8" width="30" height="40" rx="3" fill="#F0508C"/></g>`},
 musica:{q:"Achi",txt:"Achi escuchando música 🎧",bg:"#ffe9f1",anim:"baila",back:notas,
   front:q=>`${tirantes(q,"#8d9096","#d23b3b")}${cadena}${cascos}
   ${brazoT(q,-46,176,-1)}<rect x="-58" y="160" width="22" height="36" rx="5" fill="#1E1528" transform="rotate(-10 -47 178)"/><rect x="-55" y="164" width="16" height="26" rx="3" fill="#7C5CFF" transform="rotate(-10 -47 178)"/>
   ${brazoT(q,60,24,1)}`},
 piscina:{q:"Achi",txt:"Achi en la piscina 🏊‍♀️",bg:"#5ab8e8",
   back:`<rect x="-120" y="-110" width="240" height="70" fill="#6fae5c"/><g fill="#4e8f43">${[-100,-64,-30,8,44,82].map(x=>`<circle cx="${x}" cy="-48" r="16"/>`).join("")}</g><rect x="-120" y="-44" width="240" height="18" fill="#d8c7a6"/><path d="M-120 -26 h240" stroke="#b9a684" stroke-width="3"/><rect x="-120" y="-26" width="240" height="50" fill="#4aa9dc"/>${[-1,1].map(l=>`<path d="M${l*55} 108 Q${l*150} 30 ${l*46} -46" stroke="#0003" stroke-width="25" stroke-linecap="round" fill="none"/><path d="M${l*55} 108 Q${l*150} 30 ${l*46} -46" stroke="${P.aPiel}" stroke-width="21" stroke-linecap="round" fill="none"/>`).join("")}`,
   front:q=>`${tirantes(q,"#2e5a3c")}
   <g class="olas"><path d="M-160 104 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V230 H-160z" fill="#4cc3f0" opacity=".9"/><path d="M-150 124 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffffffaa" stroke-width="3" fill="none"/></g>
   <g class="destellos">${[[-70,150],[60,170],[10,196]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2z" fill="#fff"/>`).join("")}</g>`},
 excursion:{q:"Achi",txt:"Achi de senderismo 🥾",bg:"#dff0ff",anim:"camina",
   back:`<circle cx="80" cy="-78" r="18" fill="#ffd36b"/><path d="M-120 60 L-60 -30 L-20 20 L30 -50 L120 50 V220 H-120z" fill="#9cc3a0"/><path d="M-60 -30 l-12 18 h24z M30 -50 l-14 20 h28z" fill="#fff"/><path d="M-120 110 Q0 70 120 110 V220 H-120z" fill="#7aa986"/>
     <rect x="-80" y="76" width="160" height="84" rx="26" fill="#2f6fd6"/><rect x="-60" y="70" width="120" height="20" rx="10" fill="#2559b0"/>`,
   front:q=>`${camiseta("#2bb3b1")}<path d="M-46 92 C-40 120 -34 150 -30 186 M46 92 C40 120 34 150 30 186" stroke="#22467a" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="-40" y="140" width="80" height="7" rx="3" fill="#22467a"/>
   ${brazoT(q,-32,124,-1,"#2bb3b1")}${brazoT(q,32,124,1,"#2bb3b1")}<rect x="22" y="128" width="16" height="12" rx="3" fill="#1E1528"/><rect x="25" y="130" width="10" height="8" rx="2" fill="#5ad1a0"/>`},
 portatil:{q:"Achi",txt:"Achi con el portátil 💻",bg:"#eef0ff",
   front:q=>`${tirantes(q,"#1b1b1f","","<path d='M-60 178 h120' stroke='#fff' stroke-width='5'/>")}${cascosCuello}
   <g transform="translate(0 150)"><path d="M-70 40 h140 l-10 -8 h-120z" fill="#b9bcc4"/><rect x="-58" y="-34" width="116" height="74" rx="6" fill="#c9ccd4"/><rect x="-6" y="-2" width="12" height="12" rx="3" fill="#F0508C"/><path d="M-2 4 h4" stroke="#fff" stroke-width="1.5"/></g>
   <g class="tecleo">${brazoT(q,-30,196,-1)}${brazoT(q,30,196,1)}</g>`},
 pijama:{q:"Vale",txt:"Vale en pijama de leopardo 🤍",bg:"#3b3270",
   back:`<circle cx="76" cy="-80" r="16" fill="#fff4cf"/><circle cx="84" cy="-86" r="14" fill="#3b3270"/><g class="destellos">${[[-96,-80],[-60,-96],[96,-20],[-100,10]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -6 L1.6 -1.6 6 0 1.6 1.6 0 6 -1.6 1.6 -6 0 -1.6 -1.6z" fill="#ffd36b"/>`).join("")}</g>
     <g class="zzz" font-family="Fredoka" font-weight="700" fill="#c9b8ff"><text x="60" y="-36" font-size="16">z</text><text x="72" y="-52" font-size="20">z</text><text x="86" y="-70" font-size="24">Z</text></g>`,
   front:q=>`${camiseta("#f7f4ef",`${leopardo(0,176,1.25)}<text x="20" y="228" font-family="Caveat" font-size="14" fill="#1E1528">be kind</text><g fill="none" stroke="#e5ddd0" stroke-width="2">${[[-56,150],[50,140],[-40,214],[56,206]].map(([x,y])=>`<path d="M${x} ${y} q4 -4 8 0 q4 4 8 0"/>`).join("")}</g>`)}
   ${brazoC("#f7f4ef",-66,176,-1,q)}${brazoC("#f7f4ef",66,176,1,q)}`},
 sudadera:{q:"Vale",txt:"Vale con su sudadera azul 💙",bg:"#e6efff",
   front:q=>`${camiseta("#2347c8",`<path d="M-40 196 h80 l10 40 h-100z" fill="#1d3aa6"/><path d="M-10 112 v30 M10 112 v30" stroke="#e8ecff" stroke-width="3" stroke-linecap="round"/><text x="-56" y="160" font-family="Fredoka" font-size="12" fill="#fff" opacity=".9">oo</text>`)}
   <path fill-rule="evenodd" fill="#2347c8" d="M0 -100 C-74 -100 -90 -30 -82 30 C-78 72 -52 100 -10 104 L10 104 C52 100 78 72 82 30 C90 -30 74 -100 0 -100Z M0 -54 C-34 -54 -58 -30 -58 10 C-58 50 -32 74 0 74 C32 74 58 50 58 10 C58 -30 34 -54 0 -54Z"/>
   <path d="M0 -100 C-4 -80 -4 -66 0 -56" stroke="#1d3aa6" stroke-width="3" fill="none"/><path d="M-58 10 C-58 -30 -34 -54 0 -54 C34 -54 58 -30 58 10" stroke="#1a3290" stroke-width="5" fill="none"/>
   <path d="${ondas(-46,40,170,22,9,18,-1)}" fill="${P.vPelo}"/>
   ${brazoC("#2347c8",-14,132,-1,q)}${brazoC("#2347c8",14,132,1,q)}<g class="selfie"><rect x="-13" y="92" width="26" height="46" rx="6" fill="#c98a6a"/><circle cx="-4" cy="100" r="4" fill="#2b2b2b"/><circle cx="5" cy="100" r="4" fill="#2b2b2b"/></g>`},
 barco:{q:"Vale",txt:"Vale en el barco ☀️",bg:"#cfe6f2",anim:"mece",
   back:`<path d="M-120 -30 L-70 -44 L-30 -34 L20 -46 L60 -36 L120 -42 V-20 H-120z" fill="#9fb8c8"/><rect x="-120" y="-24" width="240" height="70" fill="#6aa9c4"/><rect x="-120" y="40" width="240" height="180" rx="18" fill="#a06640"/><path d="M-120 60 h240" stroke="#8a5434" stroke-width="3"/>`,
   front:q=>`${pielTorso(q)}<g transform="translate(0 -6) scale(.84)"><path d="M-14 112 L-34 140 M14 112 L34 140" stroke="#ef7c6a" stroke-width="4"/><path d="M-3 176 L-36 136 L-50 180 Q-26 188 -3 176Z M3 176 L36 136 L50 180 Q26 188 3 176Z" fill="#ef7c6a"/><path d="M-66 214 h132 l3 22 h-138z" fill="#2c5aa8"/><g fill="none" stroke="#bcd0f0" stroke-width="2">${[-50,-20,10,40].map(x=>`<circle cx="${x}" cy="225" r="5"/>`).join("")}</g></g>${solGafas}
   ${brazoT(q,-56,176,-1)}${brazoT(q,24,178,1)}<rect x="12" y="150" width="20" height="32" rx="4" fill="#1d3f9a"/><path d="M14 162 q8 6 16 -2" stroke="#e0242f" stroke-width="3" fill="none"/><path d="M14 186 l20 0 M14 190 l20 0" stroke="#e0242f" stroke-width="2.5"/>`},
 viajar:{q:"Achi",txt:"Achi de viaje ✈️",bg:"#ffeede",
   back:`<g class="avion"><g transform="translate(-150 -84)"><path d="M0 0 h40 q10 0 10 5 q0 5 -10 5 h-40z" fill="#fff" stroke="#c9c2d6" stroke-width="1.5"/><path d="M16 4 l-10 -14 h8 l14 14z M16 6 l-10 14 h8 l14 -14z M2 4 l-6 -10 h5 l7 10z" fill="#7C5CFF"/></g></g><path class="estela" d="M-120 -76 h60" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>
     <g transform="translate(-112 76)"><rect width="52" height="74" rx="10" fill="#F0508C"/><rect x="14" y="-16" width="24" height="18" rx="6" fill="none" stroke="#1E1528" stroke-width="5"/><path d="M12 10 v54 M40 10 v54" stroke="#c63a72" stroke-width="5"/><circle cx="12" cy="80" r="5" fill="#1E1528"/><circle cx="40" cy="80" r="5" fill="#1E1528"/><circle cx="26" cy="30" r="9" fill="#ffd36b"/></g>`,
   front:q=>`${camiseta("#f4f1ea",`<path d="M-52 118 L-28 112 L0 170 L28 112 L52 118 L66 236 H-66Z" fill="#3c5aa6"/>${[[-40,160],[40,160],[-30,210],[30,210],[0,220]].map(([x,y])=>`<path d="M${x} ${y-20} l14 20 l-14 20 l-14 -20z" fill="#b8463a"/>`).join("")}<path d="M-54 140 L54 230 M54 140 L-54 230" stroke="#d9c39a" stroke-width="1.5" stroke-dasharray="4 4"/>`)}
   ${brazoC("#f4f1ea",-70,150,-1,q)}<g class="pasaporte">${brazoC("#f4f1ea",42,70,1,q)}<g transform="translate(40 58) rotate(-12)"><rect x="-12" y="-30" width="26" height="34" rx="3" fill="#7a1f2e"/><circle cx="1" cy="-14" r="6" fill="none" stroke="#e5b84a" stroke-width="2"/><path d="M-6 -2 h14" stroke="#e5b84a" stroke-width="1.5"/></g></g>`},
 remo:{q:"Achi",txt:"Achi remando en el mar 🛶",bg:"url(#mar)",anim:"mece",
   back:`<circle cx="-80" cy="-80" r="16" fill="#ffd36b"/><path d="M-120 -10 q30 -10 60 0 t60 0 t60 0 t60 0 V220 H-120z" fill="#2f8fc8" opacity=".35"/>`,
   front:q=>`${tirantes(q,"#26282c")}<g transform="translate(0 -6) scale(.84)"><path d="M-56 118 L-30 114 C-26 150 -20 170 -18 236 H-66 L-74 152 Z M56 118 L30 114 C26 150 20 170 18 236 H66 L74 152 Z" fill="#ff7a1a"/><path d="M-60 180 h40 M20 180 h40" stroke="#1E1528" stroke-width="5"/></g>
   <g class="remar"><path d="M-110 40 L110 140" stroke="#e5b84a" stroke-width="7" stroke-linecap="round"/><path d="M-120 26 q-8 14 6 30 l14 -6 q-4 -18 -20 -24z M120 154 q8 -14 -6 -30 l-14 6 q4 18 20 24z" fill="#F0508C"/>${brazoT(q,-40,78,-1)}${brazoT(q,40,114,1)}</g>
   <path d="M-120 156 C-60 150 60 150 120 156 L104 186 C40 196 -40 196 -104 186Z" fill="#ffd36b" stroke="#1E1528" stroke-width="3"/><path d="M-100 170 C-40 176 40 176 100 170" stroke="#e0a92b" stroke-width="3" fill="none"/>
   <g class="olas"><path d="M-160 182 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V230 H-160z" fill="#2f8fc8"/><path d="M-150 196 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffffff99" stroke-width="3" fill="none"/></g>`},
 chef:{q:"Achi",txt:"Chef Achi 👩‍🍳",bg:"#fff1e3",
   back:`<g fill="#f3d9bf">${[-100,-70,-40,-10,20,50,80].map(x=>`<rect x="${x}" y="-110" width="28" height="28"/>`).join("")}</g><rect x="-120" y="170" width="240" height="50" fill="#c98a5a"/><path d="M-120 170 h240" stroke="#a56a3e" stroke-width="4"/>`,
   front:q=>`${camiseta("#ffffff",`<path d="M-24 112 L-10 236 M24 112 L10 236" stroke="#e6e1da" stroke-width="3"/>${[150,180,210].map(y=>`<circle cx="-16" cy="${y}" r="4" fill="#1E1528"/><circle cx="16" cy="${y}" r="4" fill="#1E1528"/>`).join("")}<path d="M-30 112 q30 18 60 0" stroke="#F0508C" stroke-width="8" fill="none"/>`)}
   <g transform="translate(0 -60)"><path d="M-40 20 h80 v-14 h-80z" fill="#fff" stroke="#e6e1da" stroke-width="2"/><path d="M-40 8 C-62 4 -64 -30 -40 -32 C-38 -56 -6 -62 0 -44 C8 -62 40 -56 40 -32 C64 -30 62 4 40 8Z" fill="#fff" stroke="#e6e1da" stroke-width="2"/></g>
   ${brazoC("#ffffff",-46,150,-1,q)}<g class="sarten">${brazoC("#ffffff",60,150,1,q)}<path d="M58 150 L26 146" stroke="#1E1528" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="142" rx="30" ry="9" fill="#2b2b33"/><ellipse cx="0" cy="139" rx="24" ry="6" fill="#44444e"/></g>
   <g class="tortilla"><ellipse cx="0" cy="124" rx="18" ry="6" fill="#ffcf5a" stroke="#e2a92b" stroke-width="2"/></g>
   <g class="vapor"><path d="M-40 120 q-6 -8 0 -16 q6 -8 0 -16 M-26 116 q-6 -8 0 -16" stroke="#c9b8a8" stroke-width="3" fill="none"/></g>`},
 capucha:{q:"Vale",txt:"Vale abrigadita 🤍",bg:"#f6e3d6",
   back:`<g class="nieve" fill="#fff">${[[-96,-90],[-60,-40],[90,-96],[70,-30],[-100,40],[100,60],[-30,-100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join("")}</g>`,
   front:q=>`<defs><pattern id="jaspe" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#d3d2d6"/><path d="M0 2 h3 M3 5.5 h3 M5 1 h1.5" stroke="#a3a2a8" stroke-width="1.1"/><path d="M1 4.5 h1.5 M4.5 3 h1.5" stroke="#ecebef" stroke-width="1.3"/></pattern></defs>
   ${camiseta("url(#jaspe)",`<path d="M0 110 V236" stroke="#6f6e74" stroke-width="3"/><path d="M-3 110 V236 M3 110 V236" stroke="#d6b35c" stroke-width="1" stroke-dasharray="2 2"/><path d="M-77 136 q8 -10 20 -14 M77 136 q-8 -10 -20 -14" stroke="#2a2a2e" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>`)}
   <path fill-rule="evenodd" fill="url(#jaspe)" d="M0 -90 C-70 -90 -86 -26 -80 34 C-76 76 -50 104 -8 108 L8 108 C50 104 76 76 80 34 C86 -26 70 -90 0 -90Z M0 -42 C-30 -42 -50 -20 -50 14 C-50 50 -28 72 0 72 C28 72 50 50 50 14 C50 -20 30 -42 0 -42Z"/>
   <path d="M0 -42 C-30 -42 -50 -20 -50 14 C-50 50 -28 72 0 72 C28 72 50 50 50 14 C50 -20 30 -42 0 -42Z" fill="none" stroke="#e6e5ea" stroke-width="13" stroke-dasharray="8 2.5" stroke-linecap="round"/>
   <path d="M0 -90 V-50" stroke="#2a2a2e" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M-58 -52 C-30 -70 30 -70 58 -52" stroke="#2a2a2e" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>
   <circle cx="-22" cy="84" r="4.5" fill="none" stroke="#d6b35c" stroke-width="2.5"/><circle cx="24" cy="84" r="4.5" fill="none" stroke="#d6b35c" stroke-width="2.5"/>
   <g class="lazo" stroke="#1b1b1f" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-22 84 Q-6 94 2 92 Q12 94 24 84"/><path d="M2 92 q-18 -6 -14 8 q4 8 14 -8 q16 -10 18 4 q-2 10 -18 -4"/><path d="M2 92 q-6 30 -12 44 M2 92 q8 30 6 50"/></g>
   ${brazoC("url(#jaspe)",-62,170,-1,q)}${brazoC("url(#jaspe)",62,170,1,q)}`}
};
const DE={Vale:["leer","pesas","portera","campeona","padel","master","ordenador","entrevista","chile","pijama","sudadera","barco","capucha","capucha"],Achi:["bucear","estudiar","musica","piscina","excursion","portatil","viajar","remo","chef"]};
let actual={Vale:null,Achi:null}, gafas=false;
function elegir(q){const l=DE[q];let n;do{n=l[Math.floor(Math.random()*l.length)]}while(l.length>1&&n===actual[q]);actual[q]=n;if(q==="Vale")gafas=n==="sudadera"?true:(n==="barco"||n==="capucha")?false:["leer","ordenador"].includes(n)?Math.random()<.8:Math.random()<.4;return n}
elegir("Vale");elegir("Achi");

const css=`
.vivo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:2px}
.vivo .esc{border-radius:20px;overflow:hidden;background:#ffffff26;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}
.vivo svg{display:block;width:100%}
.vivo .lbl{background:#ffffffeb;color:#1E1528;font-size:.72rem;font-weight:700;padding:7px 8px;text-align:center;line-height:1.25}
.vivo .cuerpo{transform-box:fill-box;transform-origin:50% 100%;animation:respira 3.2s ease-in-out infinite}
.vivo .ojo{transform-box:fill-box;transform-origin:50% 50%;animation:parpadeo 4.6s infinite}
@keyframes respira{50%{transform:translateY(-2px) scale(1.008,.994)}}
@keyframes parpadeo{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.pagina{transform-box:fill-box;transform-origin:0% 50%;animation:pagina 2.6s ease-in-out infinite}
@keyframes pagina{0%,40%{transform:scaleX(1)}70%,100%{transform:scaleX(-1)}}
.pesa-i,.pesa-d{transform-box:view-box;animation:curl 1.4s ease-in-out infinite}
.pesa-d{animation-delay:.7s}
@keyframes curl{0%,100%{transform:translateY(46px)}50%{transform:translateY(0)}}
.sudor{animation:sudor 1.4s ease-in infinite}@keyframes sudor{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(22px)}}
.palo{transform-box:fill-box;transform-origin:30% 0%;animation:palo 1.6s ease-in-out infinite}
@keyframes palo{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-14deg)}}
.bola{animation:bola 1.6s ease-in-out infinite}@keyframes bola{0%,45%{transform:translateX(26px)}55%{transform:translateX(26px)}100%{transform:translateX(-140px)}}
.tecleo circle:nth-of-type(1){animation:tecla .3s infinite alternate}.tecleo circle:nth-of-type(2){animation:tecla .3s .15s infinite alternate}
@keyframes tecla{to{transform:translateY(-4px)}}
.lineas rect{animation:linea 3s steps(1) infinite}.lineas rect:nth-child(2){animation-delay:.6s}.lineas rect:nth-child(3){animation-delay:1.2s}.lineas rect:nth-child(4){animation-delay:1.8s}
@keyframes linea{0%{opacity:0}20%,100%{opacity:1}}
.cursor{animation:cursor .8s steps(1) infinite}@keyframes cursor{50%{opacity:0}}
.brillo{animation:brillo 2s ease-in-out infinite}@keyframes brillo{50%{opacity:.25}}
.flota{animation:flota 3.4s ease-in-out infinite}@keyframes flota{50%{transform:translateY(-8px) rotate(-2deg)}}
.burbujas circle{animation:burbuja 2.4s ease-in infinite}.burbujas circle:nth-child(2){animation-delay:.8s}.burbujas circle:nth-child(3){animation-delay:1.6s}
@keyframes burbuja{0%{opacity:0;transform:translateY(0)}15%{opacity:.9}100%{opacity:0;transform:translateY(-90px) translateX(8px)}}
.algas path{transform-box:fill-box;transform-origin:50% 100%;animation:alga 3s ease-in-out infinite alternate}@keyframes alga{to{transform:skewX(8deg)}}
.pez{animation:pez 7s linear infinite}@keyframes pez{to{transform:translateX(320px)}}
.lapiz{transform-box:fill-box;animation:lapiz 1.2s ease-in-out infinite}@keyframes lapiz{0%,100%{transform:translate(-30px,0)}50%{transform:translate(20px,-3px)}}
.escrito{stroke-dasharray:90;animation:escribe 2.4s linear infinite}@keyframes escribe{from{stroke-dashoffset:90}to{stroke-dashoffset:0}}
.piensa circle{animation:piensa 1.8s infinite}.piensa circle:nth-child(2){animation-delay:.3s}.piensa circle:nth-child(3){animation-delay:.6s}@keyframes piensa{0%,100%{opacity:.2}50%{opacity:1}}
.vivo.fiesta .cuerpo{animation:salto .55s cubic-bezier(.3,1.6,.5,1) 3}
@keyframes salto{50%{transform:translateY(-16px)}}
.rec{animation:cursor 1s steps(1) infinite}
.habla circle{animation:piensa 1.2s infinite}.habla circle:nth-child(2){animation-delay:.2s}.habla circle:nth-child(3){animation-delay:.4s}
.micro{transform-box:fill-box;transform-origin:100% 100%;animation:micro 2.2s ease-in-out infinite}@keyframes micro{50%{transform:rotate(-5deg)}}
.bandera{transform-box:fill-box;transform-origin:0% 50%;animation:ondea 1.3s ease-in-out infinite alternate}@keyframes ondea{0%{transform:skewY(-4deg) scaleX(1)}100%{transform:skewY(5deg) scaleX(.93)}}
.parada{transform-box:view-box;animation:parada 1.8s ease-in-out infinite}@keyframes parada{0%,60%,100%{transform:translate(0,0)}75%{transform:translate(-8px,-6px)}}
.bolap{animation:bolap 1.8s ease-in infinite}@keyframes bolap{0%{transform:translate(110px,120px) scale(.6);opacity:0}10%{opacity:1}70%{transform:translate(-80px,80px) scale(1)}100%{transform:translate(-150px,200px) scale(1);opacity:0}}
.trofeo{animation:trofeo 1.6s ease-in-out infinite}@keyframes trofeo{50%{transform:translateY(-10px)}}
.confeti rect{animation:conf 2s linear infinite}.confeti rect:nth-child(2n){animation-delay:.7s}.confeti rect:nth-child(3n){animation-delay:1.3s}@keyframes conf{0%{transform:translateY(-20px) rotate(0);opacity:0}15%{opacity:1}100%{transform:translateY(120px) rotate(360deg);opacity:0}}
.pala{transform-box:fill-box;transform-origin:0% 100%;animation:pala 1.4s ease-in-out infinite}@keyframes pala{0%,100%{transform:rotate(10deg)}45%{transform:rotate(-28deg)}}
.pelota{animation:pelota 1.4s ease-in-out infinite}@keyframes pelota{0%,100%{transform:translate(-60px,40px)}45%{transform:translate(20px,70px)}75%{transform:translate(-90px,-10px)}}
.borla{transform-box:fill-box;transform-origin:50% 0%;animation:alga 1s ease-in-out infinite alternate}
.birrete{animation:trofeo 2.4s ease-in-out infinite}
.destellos path{animation:piensa 1.4s infinite}.destellos path:nth-child(2){animation-delay:.4s}.destellos path:nth-child(3){animation-delay:.8s}
.baila{transform-box:view-box;transform-origin:0 200px;animation:baila 1s ease-in-out infinite alternate}@keyframes baila{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.notas text{animation:nota 2.6s ease-in-out infinite}.notas text:nth-child(2){animation-delay:.6s}.notas text:nth-child(3){animation-delay:1.2s}.notas text:nth-child(4){animation-delay:1.8s}@keyframes nota{0%{opacity:0;transform:translateY(10px)}30%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
.olas{animation:olas 3s ease-in-out infinite alternate}@keyframes olas{to{transform:translateX(38px)}}
.camina{animation:camina .8s ease-in-out infinite}@keyframes camina{50%{transform:translateY(-5px)}}
.mece{transform-box:view-box;transform-origin:0 200px;animation:baila 3s ease-in-out infinite alternate}
.zzz text{animation:piensa 2.4s infinite}.zzz text:nth-child(2){animation-delay:.5s}.zzz text:nth-child(3){animation-delay:1s}
.vapor{animation:vapor 2s ease-in-out infinite}@keyframes vapor{0%{opacity:0;transform:translateY(4px)}50%{opacity:.9}100%{opacity:0;transform:translateY(-10px)}}
.selfie{animation:selfie 3s steps(1) infinite}@keyframes selfie{0%,92%{filter:none}94%{filter:brightness(2.2)}}
.pend{transform-box:fill-box;transform-origin:50% 0;animation:pend 2.6s ease-in-out infinite alternate}@keyframes pend{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.avion{animation:pez 6s linear infinite}.estela{animation:cursor 1s steps(1) infinite}
.pasaporte{animation:trofeo 1.8s ease-in-out infinite}
.remar{transform-box:view-box;transform-origin:0 90px;animation:remar 1.6s ease-in-out infinite alternate}@keyframes remar{from{transform:rotate(-12deg)}to{transform:rotate(10deg)}}
.sarten{transform-box:view-box;transform-origin:60px 140px;animation:sarten 1.6s ease-in-out infinite}@keyframes sarten{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}}
.tortilla{transform-box:fill-box;transform-origin:50% 50%;animation:tortilla 1.6s ease-in-out infinite}@keyframes tortilla{0%,15%,100%{transform:translateY(12px) rotate(0)}50%{transform:translateY(-20px) rotate(180deg)}85%{transform:translateY(12px) rotate(360deg)}}
.nieve circle{animation:conf 4s linear infinite}.nieve circle:nth-child(2n){animation-delay:1.3s}.nieve circle:nth-child(3n){animation-delay:2.6s}
.lazo{transform-box:fill-box;transform-origin:50% 0;animation:pend 2.2s ease-in-out infinite alternate}
.vivo .esc>*{transition:opacity .38s ease}.vivo.cambia .esc>*{opacity:0}
@media (prefers-reduced-motion:reduce){.vivo *{animation:none!important}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

function escena(q){
  const a=ACT[actual[q]], animo=((S.animo||{})[hoy()]||{})[q], exp=animo&&animo.v<=1?"triste":(animo&&animo.v===2?"normal":"feliz");
  const modelo=q==="Vale"?vale(exp,gafas,actual[q]==="capucha"):achi(exp);
  const flota=actual[q]==="bucear"?' class="flota"':"";
  return `<div class="esc" onclick="cambiarActividad('${q}')"><svg viewBox="-120 -110 240 320">
    <defs><linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset=".45" stop-color="#bfe6f5"/><stop offset="1" stop-color="#3aa0d8"/></linearGradient><linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd6ff"/><stop offset="1" stop-color="#1e88c8"/></linearGradient></defs>
    <rect x="-120" y="-110" width="240" height="330" fill="${a.bg}"/>${a.back||""}
    <g${flota}><g class="${a.anim||""}"><g class="cuerpo">${modelo}${a.front(q)}</g></g></g></svg><div class="lbl">${a.txt}</div></div>`;
}
window.modeloSVG=(q,exp="feliz")=>q==="Vale"?vale(exp,false):achi(exp);
window.parejaSVG=function(){return `<div class="vivo" id="pareja">${escena("Vale")}${escena("Achi")}</div>`};
window.ponerActividad=(q,a,g)=>{actual[q]=a;if(g!==undefined)gafas=g};
window.cambiarActividad=function(q){elegir(q);if(typeof pintar==="function")pintar()};
/* con la app abierta, cada minuto cambian de escena (solo se repinta la pareja, sin tocar lo demás) */
setInterval(()=>{const p=document.getElementById("pareja");if(!p||document.hidden||document.querySelector("dialog[open]"))return;
  elegir("Vale");elegir("Achi");const t=document.createElement("div");t.innerHTML=window.parejaSVG();
  p.classList.add("cambia");setTimeout(()=>{const q=document.getElementById("pareja");if(q){q.innerHTML=t.firstElementChild.innerHTML;q.classList.remove("cambia")}},380)},window.VACHI_CAMBIO_MS||60000);
window.celebrarPareja=function(){const p=document.getElementById("pareja");if(!p)return;p.classList.remove("fiesta");void p.offsetWidth;p.classList.add("fiesta");setTimeout(()=>p.classList.remove("fiesta"),2000)};
})();
