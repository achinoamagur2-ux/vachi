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
/* ---------- huasa (Achi, 17 dic, con fotos de Vale en Fiestas Patrias) ---------- */
const banderines=`<path d="M-124 -96 Q0 -66 124 -96" stroke="#7a6a5a" stroke-width="1.5" fill="none"/>${[-108,-84,-60,-36,-12,12,36,60,84,108].map((x,i)=>{const y=-96+30*(1-Math.pow(x/124,2));return `<path d="M${x-10} ${y-1} L${x+10} ${y-1} L${x} ${y+17}Z" fill="${["#d52b1e","#fff","#0039a6"][i%3]}" stroke="#0001"/>`}).join("")}`;
const chupalla=(c,banda,brillo)=>`<g><path d="M-98 -50 C-98 -66 -50 -72 0 -72 C50 -72 98 -66 98 -50 C98 -42 50 -40 0 -40 C-50 -40 -98 -42 -98 -50Z" fill="${c}" stroke="#0006" stroke-width="1.5"/><path d="M-90 -54 C-60 -64 60 -64 90 -54" stroke="${brillo}" stroke-width="2" fill="none" opacity=".5"/><path d="M-40 -60 L-37 -92 C-20 -96 20 -96 37 -92 L40 -60 C20 -56 -20 -56 -40 -60Z" fill="${c}" stroke="#0006" stroke-width="1.5"/><path d="M-37 -92 C-20 -98 20 -98 37 -92 C20 -88 -20 -88 -37 -92Z" fill="${brillo}" opacity=".35"/><path d="M-40 -60 C-20 -56 20 -56 40 -60 L39.2 -68 C20 -64 -20 -64 -39.2 -68Z" fill="${banda}"/></g>`;
const volante=(x,y)=>`<g fill="#fff" stroke="#d9d6e3" stroke-width="1.2"><path d="M${x-13} ${y-6} q4 -9 9 -3 q4 -8 9 -1 q5 -6 8 2 q-2 10 -13 11 q-11 0 -13 -9z"/></g>`;
function huasaFront(q,blanca){
  const ch=blanca?"#f7f5f0":"#2346b8", bor=blanca?"#1e1528":"#1a3590";
  const panel=l=>`<path d="M${l*24} 110 C${l*46} 113 ${l*68} 120 ${l*77} 136 C${l*84} 150 ${l*78} 180 ${l*72} 198 L${l*30} 198 C${l*26} 168 ${l*20} 140 ${l*16} 116Z" fill="${ch}" stroke="${bor}" stroke-width="${blanca?3:2}"/><path d="M${l*16} 116 L${l*36} 140 L${l*22} 150" fill="none" stroke="${bor}" stroke-width="2.5"/>${[150,164,178].map(y=>`<circle cx="${l*32}" cy="${y}" r="2.6" fill="${blanca?"#1e1528":"#d9dbe6"}"/>`).join("")}`;
  const cuello=blanca?`<path d="M-6 116 l6 4 6 -4 -4 72 h-4z" fill="#15131a"/><path d="M-10 112 q10 10 20 0 l-6 8 h-8z" fill="#15131a"/>`
    :`<path d="M0 118 q-20 -14 -22 -2 q2 10 22 2 q20 8 22 -2 q-2 -12 -22 2z" fill="#2a62d6"/><circle cx="0" cy="118" r="4.5" fill="#1a49b0"/><path d="M-2 120 l-8 58" stroke="#d52b1e" stroke-width="6" stroke-linecap="round"/><path d="M2 120 l6 52" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M2 120 l6 52" stroke="#e4e1ec" stroke-width="1" fill="none"/>`;
  const tela=`<path d="${TORSO}" fill="#fbfaf7"/>${[124,138,152,166,180].map(y=>`<path d="M-14 ${y} q7 6 14 0 q7 6 14 0" stroke="#dedbe6" stroke-width="2.2" fill="none"/>`).join("")}
    ${panel(-1)}${panel(1)}<path d="M-72 198 H72 V212 H-72Z" fill="#17151a"/><rect x="-9" y="199" width="18" height="12" rx="2" fill="none" stroke="#c8ccd6" stroke-width="2.5"/>
    <path d="M-72 212 H72 L92 262 H-92Z" fill="${blanca?"#17151a":"#2346b8"}"/><path d="M-40 214 l-10 48 M0 214 v48 M40 214 l10 48" stroke="#0003" stroke-width="3"/>${cuello}`;
  return `<g transform="translate(0 -6) scale(.84)">${tela}</g>
  <g>${brazoC(ch,-40,160,-1,q)}${volante(-40,168)}</g>
  <g class="av-mano">${brazoC(ch,72,36,1,q)}${volante(70,48)}<g class="av-pan"><path d="M72 32 L98 6 Q106 14 116 10 Q114 22 120 30 L94 50 Q88 42 80 44 Q80 36 72 32Z" fill="#fff" stroke="#c9c4d6" stroke-width="1.5"/><path d="M80 38 L104 16 M88 44 L112 22" stroke="#ece9f2" stroke-width="1.5"/></g></g>
  ${chupalla("#17151a","#3a3640","#6b6672")}`;
}
/* ---------- días especiales (Achi, 17 dic): las mascotas se disfrazan ese día ---------- */
const JANUCA=[["2026-12-04","2026-12-12"],["2027-12-24","2028-01-01"],["2028-12-12","2028-12-20"]];
function fiestaHoy(){
  let forz=window.VACHI_FIESTA;try{forz=forz||new URLSearchParams(location.search).get("fiesta")}catch(e){}
  const h=typeof hoy==="function"?hoy():new Date().toISOString().slice(0,10), y=+h.slice(0,4), md=h.slice(5);
  const anio=md==="12-31"?y+1:y;
  if(forz){const [id,quien]=forz.split("-");return {id,quien:quien||"Vale",anio:md>"06"?y+1:y,noche:5}}
  const fs=(typeof S!=="undefined"&&S&&S.fechas)||[];
  for(const f of fs){if(!f.fecha||f.fecha.slice(5)!==md)continue;
    if(/cumple/i.test(f.titulo||"")){const quien=/vale/i.test(f.titulo)?"Vale":/achi/i.test(f.titulo)?"Achi":null;if(quien)return {id:"cumple",quien}}
    if(f.tipo==="desde"&&f.fecha<h)return {id:"aniversario"}}
  if(md>="12-24"&&md<="12-26")return {id:"navidad"};
  if(md==="12-31"||md==="01-01")return {id:"anio",anio};
  if(md==="01-06")return {id:"reyes"};
  if(md==="02-14")return {id:"sanvalentin"};
  if(md>="09-17"&&md<="09-19")return {id:"patrias"};
  if(md==="10-31")return {id:"halloween"};
  for(const [a,b] of JANUCA)if(h>=a&&h<=b)return {id:"januca",noche:Math.min(8,Math.round((new Date(h)-new Date(a))/864e5)+1)};
  return null;
}
window.fiestaHoy=fiestaHoy;
/* accesorios de cabeza: van encima de la mascota (también en el tablero y los juegos) */
const gorroNavidad=`<g><path d="M-54 -58 C-50 -104 14 -118 50 -100 C66 -92 76 -78 80 -60 C70 -74 56 -84 38 -82 C46 -74 52 -66 54 -58Z" fill="#d7263d"/><path d="M-20 -96 C0 -108 24 -106 40 -98" stroke="#ff5a6e" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/><rect x="-62" y="-70" width="124" height="22" rx="11" fill="#fff"/><g fill="#e9eef5">${[-46,-26,-6,14,34,52].map(x=>`<circle cx="${x}" cy="${-59+(x%3)}" r="4"/>`).join("")}</g><circle cx="80" cy="-58" r="11" fill="#fff"/><circle cx="77" cy="-61" r="4" fill="#e9eef5"/></g>`;
const gorroFiesta=(a,b)=>`<g transform="rotate(14 0 -60)"><path d="M-28 -58 L6 -108 L34 -56Z" fill="${a}"/><path d="M-18 -73 L22 -75 M-8 -88 L14 -90" stroke="${b}" stroke-width="6" stroke-linecap="round"/><path d="M-28 -58 Q4 -50 34 -56" stroke="${b}" stroke-width="4" fill="none"/><g class="av-pompon"><circle cx="6" cy="-108" r="7" fill="${b}"/><path d="M6 -108 l-8 -6 M6 -108 l8 -7 M6 -108 l0 -10" stroke="${b}" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
const gafasAnio=n=>`<g><g fill="#ffffff26" stroke="#e8b53a" stroke-width="4.5"><circle cx="-20" cy="4" r="16"/><circle cx="20" cy="4" r="16"/></g><path d="M-4 2 q4 -4 8 0 M-36 0 l-14 -4 M36 0 l14 -4" stroke="#e8b53a" stroke-width="4" fill="none"/>
  <text x="0" y="-17" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="31" letter-spacing="1" fill="#ffd54a" stroke="#8a5a00" stroke-width="3" paint-order="stroke">${n}</text><g class="av-brilla" fill="#fff"><path d="M-44 -40 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M42 -44 l1.5 4.5 4.5 1.5 -4.5 1.5 -1.5 4.5 -1.5 -4.5 -4.5 -1.5 4.5 -1.5z"/></g></g>`;
const corazonP=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C-22 -2 -18 -20 -8 -20 C-3 -20 0 -16 0 -12 C0 -16 3 -20 8 -20 C18 -20 22 -2 0 12Z" fill="${c}"/>`;
const gafasCorazon=`<g>${corazonP(-20,6,1.15,"#ff4f86")}${corazonP(20,6,1.15,"#ff4f86")}<g opacity=".35">${corazonP(-22,2,.5,"#fff")}${corazonP(18,2,.5,"#fff")}</g><path d="M-4 0 q4 -4 8 0 M-40 -2 l-12 -4 M40 -2 l12 -4" stroke="#d6336c" stroke-width="3.5" fill="none"/></g>`;
const corona=`<g><path d="M-44 -56 L-48 -96 L-26 -76 L0 -106 L26 -76 L48 -96 L44 -56Z" fill="#f3c33b" stroke="#c9961e" stroke-width="3" stroke-linejoin="round"/><rect x="-46" y="-66" width="92" height="12" rx="4" fill="#e0aa25"/>${[["-24","#d52b1e"],["0","#2f6fd8"],["24","#2bb673"]].map(([x,c])=>`<circle cx="${x}" cy="-60" r="4.5" fill="${c}"/>`).join("")}<circle cx="0" cy="-106" r="5" fill="#fff6c8"/><circle cx="-48" cy="-96" r="4" fill="#fff6c8"/><circle cx="48" cy="-96" r="4" fill="#fff6c8"/></g>`;
const bruja=c=>`<g><ellipse cx="0" cy="-56" rx="80" ry="13" fill="#231a2e"/><path d="M-40 -60 C-30 -86 -16 -100 4 -108 C14 -112 30 -104 46 -94 C30 -96 22 -94 18 -84 C26 -74 34 -66 40 -60Z" fill="#231a2e"/><path d="M-39 -62 Q0 -56 40 -62 L36 -72 Q0 -66 -35 -72Z" fill="${c}"/><rect x="-6" y="-72" width="12" height="11" rx="2" fill="none" stroke="#f3c33b" stroke-width="2.5"/></g>`;
const coronaFlores=`<g><path d="M-56 -50 Q0 -78 56 -50" stroke="#5bb46a" stroke-width="4" fill="none"/>${[[-52,-50,"#ff7a8a"],[-34,-62,"#ffd36b"],[-14,-68,"#f0508c"],[6,-70,"#fff"],[26,-66,"#7C5CFF"],[44,-58,"#ff7a8a"],[56,-48,"#ffd36b"]].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(r=>`<ellipse cx="0" cy="-5" rx="4" ry="6" fill="${c}" transform="rotate(${r})"/>`).join("")}<circle r="3" fill="#ffb02e"/></g>`).join("")}</g>`;
function accesorio(F,q){if(!F)return "";
  switch(F.id){
    case "navidad":return gorroNavidad;
    case "anio":return gafasAnio(F.anio)+gorroFiesta(q==="Vale"?"#7C5CFF":"#F0508C","#ffd54a");
    case "reyes":return corona;
    case "sanvalentin":return gafasCorazon;
    case "patrias":return q==="Vale"?chupalla("#17151a","#3a3640","#6b6672"):chupalla("#e9dfc6","#17151a","#fffaf0");
    case "halloween":return bruja(q==="Vale"?"#7C5CFF":"#f28c28");
    case "cumple":return gorroFiesta(q===F.quien?"#F0508C":"#5ad1a0","#fff3a8");
    case "aniversario":return coronaFlores;
    case "sol":return `<g><path d="M-46 -4 h36 q4 0 4 4 v6 q-2 14 -20 14 q-18 0 -20 -14z M10 -4 h36 q4 0 4 4 v6 q-2 14 -20 14 q-18 0 -20 -14z" fill="#1b1b1f"/><path d="M-6 0 q6 -5 12 0" stroke="#1b1b1f" stroke-width="4" fill="none"/><path d="M-40 0 l10 0 M16 0 l10 0" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/><path d="M-46 -2 l-10 -4 M46 -2 l10 -4" stroke="#1b1b1f" stroke-width="4"/></g>`;
    case "lana":return `<g><path d="M-58 -50 C-56 -112 56 -112 58 -50Z" fill="#e2483d"/>${[-40,-20,0,20,40].map(x=>`<path d="M${x} -54 q-6 -24 0 -46" stroke="#c0392b" stroke-width="4" fill="none"/>`).join("")}<rect x="-62" y="-62" width="124" height="18" rx="9" fill="#fff4e0"/><path d="M-56 -53 h112" stroke="#e8dcc3" stroke-width="3" stroke-dasharray="4 5"/><circle cx="0" cy="-106" r="13" fill="#fff4e0"/></g>`;
    case "reno":return `<g stroke="#8a5a32" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-34 -64 C-40 -86 -52 -96 -60 -110 M-44 -86 L-62 -90 M-50 -100 L-44 -112"/><path d="M34 -64 C40 -86 52 -96 60 -110 M44 -86 L62 -90 M50 -100 L44 -112"/></g><path d="M-52 -54 Q0 -82 52 -54" stroke="#d7263d" stroke-width="5" fill="none"/><circle cx="0" cy="22" r="8" fill="#e2263d"/><circle cx="-2" cy="19" r="2.5" fill="#fff" opacity=".7"/>`;
    case "panuelo":return `<g transform="translate(-42 -56) rotate(-20)">${[0,72,144,216,288].map(r=>`<ellipse cx="0" cy="-10" rx="8" ry="12" fill="#e2263d" transform="rotate(${r})"/>`).join("")}<circle r="6" fill="#ffd36b"/><path d="M8 10 q16 10 30 4" stroke="#2f8a5a" stroke-width="4" fill="none"/></g>`;
    case "gatita":return `<g><path d="M-52 -54 Q0 -84 52 -54" stroke="#1e1528" stroke-width="5" fill="none"/><path d="M-50 -58 L-46 -100 L-18 -74Z" fill="#1e1528"/><path d="M-44 -66 L-42 -90 L-26 -74Z" fill="#ff9fc0"/><path d="M50 -58 L46 -100 L18 -74Z" fill="#1e1528"/><path d="M44 -66 L42 -90 L26 -74Z" fill="#ff9fc0"/></g>`;
    case "aureola":return `<g class="av-aureola"><ellipse cx="0" cy="-108" rx="36" ry="9" fill="none" stroke="#ffe27a" stroke-width="7"/><ellipse cx="0" cy="-108" rx="36" ry="9" fill="none" stroke="#fff6c8" stroke-width="2.5"/></g>`;
  }return "";}
/* disfraz comprado en la tiendita de juegos (fichas.js): S.puestos = {Vale:"corona", ...} */
const puestoDe=q=>{try{const p=((S.vestir||{})[q]||{}).cabeza;return p?{id:p,anio:new Date().getFullYear()+1}:null}catch(e){return null}};
/* ropa comprada en la tiendita: se dibuja encima del busto de modeloSVG (no en las escenas de Inicio, que llevan su propia ropa) */
const TORSO_R="M-66 200 L-66 124 Q-64 98 -30 90 Q0 108 30 90 Q64 98 66 124 L66 200Z";
function ropaSVG(q){let r=null;try{r=((S.vestir||{})[q]||{}).ropa}catch(e){}if(!r)return "";
  const cuello=`<path d="M-30 90 Q0 112 30 90" fill="none" stroke="#0003" stroke-width="3"/>`;
  switch(r){
    case "chile":return `<g><path d="${TORSO_R}" fill="#d52b1e"/><path d="M-66 150 h132 v50 h-132z" fill="#fff" opacity=".0"/><path d="M-30 90 Q0 112 30 90 L22 96 Q0 114 -22 96Z" fill="#fff"/><rect x="-50" y="120" width="28" height="20" fill="#2f5fb3"/><path d="M-36 124 l2.4 5 5.4.4 -4.1 3.5 1.3 5.3 -5 -3 -5 3 1.3 -5.3 -4.1 -3.5 5.4 -.4z" fill="#fff"/><text x="20" y="168" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#fff">10</text>${cuello}</g>`;
    case "israel":return `<g><path d="${TORSO_R}" fill="#fff"/><rect x="-66" y="112" width="132" height="9" fill="#1d4fa8"/><rect x="-66" y="176" width="132" height="9" fill="#1d4fa8"/><path d="M0 134 L12 154 H-12Z M0 162 L12 142 H-12Z" fill="none" stroke="#1d4fa8" stroke-width="3"/><path d="M-30 90 Q0 112 30 90 L22 96 Q0 114 -22 96Z" fill="#1d4fa8"/>${cuello}</g>`;
    case "pijama":return `<g><path d="${TORSO_R}" fill="#ffc2d8"/><g fill="#fff" opacity=".9">${[[-44,120],[-10,140],[30,122],[-40,170],[8,180],[44,160]].map(([x,y])=>`<path transform="translate(${x} ${y}) scale(.9)" d="M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z"/>`).join("")}</g><path d="M0 104 V200" stroke="#f78fb3" stroke-width="3"/><circle cx="0" cy="130" r="3" fill="#f78fb3"/><circle cx="0" cy="160" r="3" fill="#f78fb3"/><path d="M-30 90 Q-14 110 0 104 Q14 110 30 90" fill="none" stroke="#f78fb3" stroke-width="6"/></g>`;
    case "sudadera":return `<g><path d="${TORSO_R}" fill="#7C5CFF"/><path d="M-34 90 Q0 122 34 90" fill="none" stroke="#6b4fd8" stroke-width="10"/><path transform="translate(0 150) scale(1.8)" d="M0 8 C-14 -2 -8 -14 0 -6 C8 -14 14 -2 0 8Z" fill="#fff"/><text y="182" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="13" fill="#fff">VACHI</text><path d="M-14 104 v22 M14 104 v22" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`;
    case "capa":return `<g><path d="M-62 108 Q-92 160 -84 204 L-62 204Z M62 108 Q92 160 84 204 L62 204Z" fill="#e2263d"/><path d="M-62 108 Q-40 94 -30 90 Q0 110 30 90 Q40 94 62 108 Q30 116 0 116 Q-30 116 -62 108Z" fill="#c81d33"/><circle cx="-26" cy="104" r="6" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/><circle cx="26" cy="104" r="6" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/><path d="M-12 150 l12 -14 12 14 -12 14z" fill="#ffd36b" stroke="#e0a400" stroke-width="2"/></g>`;
  }return "";}
window.VACHI_ROPA_SVG=ropaSVG;
window.VACHI_ACC_SVG=(id,q)=>accesorio({id,anio:new Date().getFullYear()+1},q);
/* escenas de Inicio donde ya llevan algo en la cabeza: ahí no se pone el disfraz */
const TAPADA=new Set(["capucha","huasa","chef","pintora","bucear","piscina","surf"]);
/* escenas de fiesta: fondo + ropa + lo que llevan en las manos */
const estrellasFondo=(c="#fff")=>`<g fill="${c}" class="av-brilla">${[[-100,-70],[-70,-100],[96,-80],[70,-100],[-104,20],[104,10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join("")}</g>`;
const copa=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-9 -34 h18 l-3 22 q-6 6 -12 0z" fill="#fff8d6" stroke="#e8b53a" stroke-width="2"/><path d="M-8 -26 h16 l-2 14 q-6 5 -12 0z" fill="#ffd54a"/><path d="M0 -10 v14 M-7 4 h14" stroke="#e8b53a" stroke-width="2.5"/><g class="av-burbuja" fill="#fff"><circle cx="-2" cy="-22" r="1.6"/><circle cx="3" cy="-17" r="1.3"/></g></g>`;
const regalo=(x,y,c,l)=>`<g transform="translate(${x} ${y})"><rect x="-22" y="-16" width="44" height="34" rx="3" fill="${c}"/><rect x="-25" y="-22" width="50" height="10" rx="3" fill="${c}" stroke="#0002"/><rect x="-4" y="-22" width="8" height="40" fill="${l}"/><path d="M0 -22 q-14 -14 -16 -4 q2 6 16 4 q14 2 16 -4 q-2 -10 -16 4z" fill="${l}"/></g>`;
const tarta=n=>`<g transform="translate(0 158)"><rect x="-34" y="-10" width="68" height="30" rx="6" fill="#ffd1dc"/><path d="M-34 -2 q8 8 17 0 t17 0 t17 0 t17 0" fill="#fff" stroke="#fff" stroke-width="5"/><ellipse cx="0" cy="22" rx="42" ry="6" fill="#e8e3f2"/>${Array.from({length:n},(_,i)=>{const x=-20+i*40/Math.max(1,n-1);return `<rect x="${x-2}" y="-26" width="4" height="16" fill="${["#7C5CFF","#5ad1a0","#ffd36b"][i%3]}"/><path class="av-llama" d="M${x} -36 q5 6 0 10 q-5 -4 0 -10z" fill="#ffb02e"/>`}).join("")}</g>`;
function actFiesta(F,q){
  const V=q==="Vale", n=V?"Vale":"Achi";
  switch(F.id){
  case "navidad":return {bg:"#1f3557",txt:V?"¡Feliz Navidad! 🎄":"¡Jo, jo, jo! 🎅",
    back:`<path d="M-124 -84 Q0 -50 124 -84" stroke="#2c5a3a" stroke-width="3" fill="none"/>${[-104,-74,-44,-14,16,46,76,106].map((x,i)=>`<circle class="av-luz" style="animation-delay:${i*.25}s" cx="${x}" cy="${-84+34*(1-Math.pow(x/124,2))+6}" r="5" fill="${["#ff4f5e","#ffd54a","#5ad1a0","#6fb8ff"][i%4]}"/>`).join("")}<g class="nieve" fill="#fff">${[[-96,-30],[-60,10],[90,-40],[70,30],[-100,80],[100,90],[-30,-60],[30,-70]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g><path d="M-120 186 Q0 170 120 186 V220 H-120Z" fill="#eef4fb"/>`,
    front:q=>`${camiseta("#c8243a",`<path d="M-72 176 ${Array.from({length:14},(_,i)=>`l5.5 ${i%2?-9:9}`).join(" ")} L72 176" stroke="#fff" stroke-width="4" fill="none"/>${[-40,0,40].map(x=>`<path d="M${x} 200 l-10 16 h20z M${x} 190 l-8 13 h16z" fill="#2c8a4a"/><circle cx="${x}" cy="188" r="2.5" fill="#ffd54a"/>`).join("")}${[-50,-20,20,50].map(x=>`<circle cx="${x}" cy="150" r="3" fill="#fff"/>`).join("")}`)}
      ${V?`${brazoC("#c8243a",-26,166,-1,q)}${brazoC("#c8243a",26,166,1,q)}${regalo(0,156,"#2f8f5b","#ffd54a")}`:`${brazoC("#c8243a",-48,160,-1,q)}${brazoC("#c8243a",46,120,1,q)}<g transform="translate(46 108)"><rect x="-12" y="-4" width="24" height="26" rx="4" fill="#fff" stroke="#e1dbe9" stroke-width="2"/><path d="M12 2 q10 0 10 8 q0 8 -10 8" stroke="#e1dbe9" stroke-width="3" fill="none"/><ellipse cx="0" cy="-2" rx="11" ry="3" fill="#7a4a2e"/><g class="vapor"><path d="M-4 -8 q-4 -6 0 -12 M4 -8 q-4 -6 0 -12" stroke="#fff" stroke-width="2.5" fill="none"/></g></g>`}${gorroNavidad}`};
  case "anio":return {bg:"#251a44",txt:`¡Feliz ${F.anio}! 🥂`,
    back:`${estrellasFondo()}${[[-74,-64,"#ffd54a"],[78,-50,"#ff6fa3"],[-86,40,"#7fd6ff"]].map(([x,y,c],i)=>`<g class="av-fuego" style="animation-delay:${i*.6}s" transform="translate(${x} ${y})">${[0,30,60,90,120,150,180,210,240,270,300,330].map(r=>`<path d="M0 -8 V-24" transform="rotate(${r})" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`).join("")}</g>`).join("")}<g fill="#ffd54a" class="confeti">${[[-60,-100],[40,-90],[90,-104],[-100,-20]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="5" height="9" fill="${["#ffd54a","#ff6fa3","#7fd6ff","#5ad1a0"][i]}"/>`).join("")}</g>`,
    front:q=>`${camiseta(V?"#1f1a2e":"#3b2f63",[...Array(18)].map((_,i)=>`<circle cx="${-60+(i*37)%120}" cy="${120+(i*23)%110}" r="2.6" fill="#ffd54a" opacity=".85"/>`).join(""))}${brazoC(V?"#1f1a2e":"#3b2f63",-48,162,-1,q)}<g class="av-brindis">${brazoC(V?"#1f1a2e":"#3b2f63",62,78,1,q)}${copa(62,72)}</g>${gafasAnio(F.anio)}${gorroFiesta(V?"#7C5CFF":"#F0508C","#ffd54a")}`};
  case "reyes":return {bg:"#fff4e0",txt:V?"Reina Vale 👑":"Día de Reyes 👑",back:estrellasFondo("#f3c33b"),
    front:q=>`${camiseta(V?"#6b3fa0":"#2f5fb3",`<path d="M-24 112 L-10 236 M24 112 L10 236" stroke="#f3c33b" stroke-width="4"/>`)}${brazoC(V?"#6b3fa0":"#2f5fb3",-30,164,-1,q)}${brazoC(V?"#6b3fa0":"#2f5fb3",30,164,1,q)}<g transform="translate(0 160)"><ellipse rx="44" ry="15" fill="#e0a25a"/><ellipse rx="22" ry="6" fill="#fff4e0"/>${[[-30,-4,"#d52b1e"],[-10,-11,"#2bb673"],[14,-10,"#ffb02e"],[32,-2,"#d52b1e"]].map(([x,y,c])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${c}"/>`).join("")}</g>${corona}`};
  case "sanvalentin":return {bg:"#ffe3ea",txt:V?"Vale enamorada 💘":"Achi enamorada 💘",
    back:[[-90,60,"#ff7a8a"],[80,40,"#f0508c"],[-60,-60,"#ffb3c4"],[96,-70,"#ff7a8a"]].map(([x,y,c],i)=>`<g class="av-sube" style="animation-delay:${i*.7}s">${corazonP(x,y,.9,c)}</g>`).join(""),
    front:q=>`${camiseta("#f0508c",corazonP(0,170,1.4,"#fff"))}${brazoC("#f0508c",-46,160,-1,q)}${V?`${brazoC("#f0508c",44,130,1,q)}<g transform="translate(44 126)"><path d="M0 0 V-46" stroke="#2b8a4a" stroke-width="4"/><path d="M0 -28 q10 -6 14 2 q-8 4 -14 -2z" fill="#2b8a4a"/><path d="M-10 -52 q10 -16 20 0 q2 12 -10 14 q-12 -2 -10 -14z" fill="#d6233c"/><path d="M-4 -52 q4 -6 8 0" stroke="#a5122a" stroke-width="2" fill="none"/></g>`:`${brazoC("#f0508c",50,140,1,q)}<path d="M50 140 Q60 60 70 0" stroke="#999" stroke-width="1.5" fill="none"/><g class="av-sube2">${corazonP(70,-6,2.2,"#ff4f86")}</g>`}${gafasCorazon}`};
  case "patrias":return V?{bg:"#e9f1ff",txt:"¡Viva Chile! 🇨🇱",back:banderines,anim:"av-cueca",front:q=>huasaFront(q,false)}
    :{bg:"#e9f1ff",txt:"Achi a la cueca 🇨🇱",back:banderines,anim:"av-cueca",
    front:q=>`<g transform="translate(0 -6) scale(.84)"><path d="${TORSO}" fill="#fbfaf7"/></g>${brazoC("#ece6d6",-40,160,-1,q)}<g transform="translate(0 -6) scale(.84)"><path d="M-30 108 L30 108 L104 150 L96 236 L-96 236 L-104 150Z" fill="#1f2647"/>${[[132,"#efe7d6"],[148,"#d52b1e"],[170,"#efe7d6"],[188,"#d52b1e"],[212,"#efe7d6"]].map(([y,c])=>`<path d="M-104 ${y} L104 ${y}" stroke="${c}" stroke-width="${c==="#d52b1e"?10:7}" clip-path="url(#chamanto)"/>`).join("")}<clipPath id="chamanto"><path d="M-30 108 L30 108 L104 150 L96 236 L-96 236 L-104 150Z"/></clipPath><path d="M-30 108 L30 108 L104 150 L96 236 L-96 236 L-104 150Z" fill="none" stroke="#efe7d6" stroke-width="7"/><path d="M-14 106 l14 10 14 -10" stroke="#efe7d6" stroke-width="4" fill="none"/></g>
      <g class="av-mano">${brazoC("#ece6d6",72,36,1,q)}<g class="av-pan"><path d="M72 32 L98 6 Q106 14 116 10 Q114 22 120 30 L94 50 Q88 42 80 44 Q80 36 72 32Z" fill="#fff" stroke="#c9c4d6" stroke-width="1.5"/><path d="M80 38 L104 16 M88 44 L112 22" stroke="#ece9f2" stroke-width="1.5"/></g></g>${chupalla("#e9dfc6","#17151a","#fffaf0")}`};
  case "halloween":return {bg:"#2b1838",txt:V?"Vale brujita 🎃":"Achi brujita 🦇",
    back:`<circle cx="76" cy="-70" r="26" fill="#fff3c4"/><circle cx="66" cy="-76" r="5" fill="#f1e2a8"/>${[[-80,-60],[-40,-90],[30,-30]].map(([x,y],i)=>`<g class="av-murci" style="animation-delay:${i*.4}s" transform="translate(${x} ${y})"><path d="M0 0 q-8 -8 -18 -4 q4 2 4 6 q-6 0 -8 4 q10 -2 22 2 q12 -4 22 -2 q-2 -4 -8 -4 q0 -4 4 -6 q-10 -4 -18 4z" fill="#140c1c"/></g>`).join("")}<path d="M-120 190 Q0 176 120 190 V220 H-120Z" fill="#1a0f22"/>`,
    front:q=>`${camiseta(V?"#3b2a55":"#1f1a24",V?"":`<path d="M-70 150 L70 150" stroke="#f28c28" stroke-width="6"/>`)}${brazoC(V?"#3b2a55":"#1f1a24",-46,162,-1,q)}${brazoC(V?"#3b2a55":"#1f1a24",34,160,1,q)}<g transform="translate(30 168)"><ellipse rx="26" ry="21" fill="#f28c28"/><path d="M-10 -20 q10 -3 20 0 M0 -21 v-7" stroke="#2b7a3a" stroke-width="4" fill="none"/><path d="M-12 -6 l5 -6 5 6z M2 -6 l5 -6 5 6z" fill="#3b1a05"/><path class="av-llama2" d="M-12 6 q12 10 24 0 q-6 4 -12 2 q-6 2 -12 -2z" fill="#ffe27a"/></g>${bruja(V?"#7C5CFF":"#f28c28")}`};
  case "januca":return {bg:"#e8f0ff",txt:`Janucá Sameaj 🕎${F.noche?` · ${F.noche}ª noche`:""}`,
    back:`<g transform="translate(${V?-70:70} -40)"><path d="M0 30 v30 M-16 64 h32" stroke="#c9961e" stroke-width="5" stroke-linecap="round"/>${[-4,-3,-2,-1,0,1,2,3,4].map(i=>{const x=i*10,alto=i===0?-34:-24;const enc=i===0||[4,3,2,1,-1,-2,-3,-4].indexOf(i)<(F.noche||8);return `<path d="M${x} 30 V${alto+10}" stroke="#c9961e" stroke-width="3"/><rect x="${x-2}" y="${alto}" width="4" height="10" fill="#6fa8ff"/>${enc?`<path class="av-llama" d="M${x} ${alto-9} q4 5 0 8 q-4 -3 0 -8z" fill="#ffb02e"/>`:""}`}).join("")}<path d="M-40 30 q40 22 80 0" stroke="#c9961e" stroke-width="4" fill="none"/></g>`,
    front:q=>`${camiseta("#2f5fb3",`<path d="M-56 120 Q0 160 56 120" stroke="#fff" stroke-width="10" fill="none"/><path d="M-56 120 Q0 160 56 120" stroke="#9cc2ff" stroke-width="3" fill="none"/>`)}${brazoC("#2f5fb3",-46,162,-1,q)}${brazoC("#2f5fb3",V?36:40,V?148:150,1,q)}${V?`<g transform="translate(36 134)"><ellipse rx="16" ry="12" fill="#d99a4e"/><ellipse cy="-4" rx="14" ry="7" fill="#fff"/><circle cx="2" cy="-4" r="3.5" fill="#d6233c"/></g>`:`<g transform="translate(40 128) rotate(12)" class="av-perinola"><path d="M-12 -14 h24 v18 l-12 14 -12 -14z" fill="#6fa8ff" stroke="#2f5fb3" stroke-width="2"/><path d="M0 -14 v-8" stroke="#2f5fb3" stroke-width="4"/><text y="0" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="sans-serif">נ</text></g>`}`};
  case "cumple":{const yo=q===F.quien;return {bg:"#fff0f6",txt:yo?`¡Feliz cumple, ${n}! 🎂`:`Cumple de ${F.quien} 🎁`,
    back:`${[[-88,-50,"#ff7a8a"],[-60,-80,"#7C5CFF"],[84,-60,"#ffd36b"]].map(([x,y,c],i)=>`<g class="av-sube2" style="animation-delay:${i*.5}s"><ellipse cx="${x}" cy="${y}" rx="15" ry="19" fill="${c}"/><path d="M${x} ${y+19} q-4 20 2 40" stroke="#999" stroke-width="1.2" fill="none"/></g>`).join("")}<g class="confeti">${[[-30,-100,"#ff7a8a"],[30,-96,"#5ad1a0"],[100,0,"#7C5CFF"],[-104,10,"#ffd36b"]].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="5" height="9" fill="${c}"/>`).join("")}</g>`,
    front:q=>`${camiseta(V?"#F0508C":"#7C5CFF")}${brazoC(V?"#F0508C":"#7C5CFF",-30,162,-1,q)}${brazoC(V?"#F0508C":"#7C5CFF",30,162,1,q)}${yo?tarta(3):regalo(0,156,"#5ad1a0","#fff")}${gorroFiesta(yo?"#F0508C":"#5ad1a0","#fff3a8")}`}}
  case "aniversario":return {bg:"#ffeef2",txt:"¡Feliz aniversario! 💞",
    back:[[-90,-40,"#ff7a8a"],[86,-30,"#f0508c"],[-70,60,"#ffb3c4"],[90,70,"#ff7a8a"]].map(([x,y,c],i)=>`<g class="av-sube" style="animation-delay:${i*.6}s">${corazonP(x,y,.8,c)}</g>`).join(""),
    front:q=>`${camiseta(V?"#fff":"#ffd1dc",corazonP(0,170,1.2,"#F0508C"))}${brazoC(V?"#fff":"#ffd1dc",-46,162,-1,q)}<g class="av-brindis">${brazoC(V?"#fff":"#ffd1dc",62,78,1,q)}${copa(62,72)}</g>${coronaFlores}`};
  }
  return null;
}
document.head.insertAdjacentHTML("beforeend",`<style>
.av-aureola{animation:av-aureola 2.4s ease-in-out infinite}@keyframes av-aureola{50%{transform:translateY(-4px)}}
.av-cueca{transform-box:fill-box;transform-origin:50% 100%;animation:av-cueca 1.1s ease-in-out infinite}@keyframes av-cueca{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-3px)}}
.av-pan{transform-box:fill-box;transform-origin:0% 100%;animation:av-pan .55s ease-in-out infinite alternate}@keyframes av-pan{to{transform:rotate(-16deg) scaleX(1.1)}}
.av-mano{animation:av-mano 1.1s ease-in-out infinite}@keyframes av-mano{50%{transform:translate(-3px,4px)}}
.av-luz{animation:av-luz 1s steps(1) infinite}@keyframes av-luz{50%{opacity:.35}}
.av-fuego{transform-box:fill-box;transform-origin:50% 50%;animation:av-fuego 1.8s ease-out infinite}@keyframes av-fuego{0%{transform:scale(.2);opacity:0}20%{opacity:1}100%{transform:scale(1.25);opacity:0}}
.av-brilla{animation:av-luz 1.4s steps(1) infinite}
.av-brindis{animation:av-brindis 1.6s ease-in-out infinite}@keyframes av-brindis{50%{transform:translate(-3px,-5px) rotate(-2deg)}}
.av-burbuja{animation:sudor 1.2s ease-in infinite}
.av-pompon{transform-box:fill-box;transform-origin:50% 100%;animation:av-pan .7s ease-in-out infinite alternate}
.av-sube{animation:av-sube 3.2s ease-in-out infinite}@keyframes av-sube{0%{transform:translateY(10px);opacity:0}30%,70%{opacity:1}100%{transform:translateY(-30px);opacity:0}}
.av-sube2{animation:flota 2.6s ease-in-out infinite}
.av-llama{transform-box:fill-box;transform-origin:50% 100%;animation:av-llama .5s ease-in-out infinite alternate}@keyframes av-llama{to{transform:scale(.8,1.15)}}
.av-llama2{animation:av-luz 1.2s steps(1) infinite}
.av-murci{animation:av-murci 3s ease-in-out infinite}@keyframes av-murci{50%{transform:translate(14px,-10px)}}
.av-burb circle{animation:sudor 1.6s ease-in infinite}.av-burb circle:nth-child(2){animation-delay:.5s}.av-burb circle:nth-child(3){animation-delay:1s}
.av-matraz{animation:av-brindis 2.4s ease-in-out infinite}.av-molec{transform-box:fill-box;transform-origin:50% 50%;animation:av-molec 8s linear infinite}@keyframes av-molec{to{transform:rotate(360deg)}}
.av-taza{animation:av-brindis 2.6s ease-in-out infinite}.av-rasgueo2{animation:av-mano .35s ease-in-out infinite alternate}.av-brazoA{animation:av-mano .5s ease-in-out infinite alternate}.av-brazoB{animation:av-mano .5s .25s ease-in-out infinite alternate}
.av-pasa{animation:av-pasa 1.4s linear infinite}@keyframes av-pasa{from{transform:translateX(30px)}to{transform:translateX(-30px)}}
.av-come{animation:av-brindis 1.2s ease-in-out infinite}.av-lluvia{animation:av-lluvia .6s linear infinite}@keyframes av-lluvia{from{transform:translate(4px,-14px)}to{transform:translate(-4px,14px)}}
.av-matkot{animation:av-brindis .7s ease-in-out infinite}.av-pelotita{animation:av-pelo 1.4s ease-in-out infinite}@keyframes av-pelo{0%,100%{transform:translate(0,0)}50%{transform:translate(-190px,6px)}}
.av-respiro{animation:camina 3s ease-in-out infinite}.av-pincel{animation:av-mano .6s ease-in-out infinite alternate}.av-sentadilla{animation:av-sent 1.8s ease-in-out infinite}@keyframes av-sent{50%{transform:translateY(-10px)}}
.av-perinola{transform-box:fill-box;transform-origin:50% 100%;animation:av-pan .4s ease-in-out infinite alternate}
@media (prefers-reduced-motion:reduce){[class^="av-"]{animation:none!important}}
</style>`);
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
 ordenador:{q:"Vale",txt:"Vale con el ordenador 💻",bg:"#eeeaff",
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
   ${brazoC("url(#jaspe)",-62,170,-1,q)}${brazoC("url(#jaspe)",62,170,1,q)}`},
 empanadas:{q:"Vale",txt:"Vale y sus empanadas 🥟",bg:"#fff3e0",
   back:`<g fill="#f6dcc0">${[-100,-70,-40,-10,20,50,80].map((x,i)=>`<rect x="${x}" y="${-110+(i%2)*14}" width="26" height="26" rx="3"/>`).join("")}</g><rect x="-120" y="176" width="240" height="40" fill="#b9825a"/>`,
   front:q=>`${camiseta("#c0392b",`<path d="M-40 122 Q0 132 40 122 L44 236 H-44Z" fill="#fff8ee"/><path d="M-40 122 L-26 110 M40 122 L26 110" stroke="#fff8ee" stroke-width="6"/><path d="M-30 170 h60" stroke="#f0d9bf" stroke-width="3"/><circle cx="20" cy="150" r="3" fill="#e8c9a4"/>`)}
   ${brazoC("#c0392b",-46,156,-1,q)}${brazoC("#c0392b",46,156,1,q)}<rect x="-62" y="150" width="124" height="12" rx="4" fill="#9aa0aa" stroke="#6b707a" stroke-width="2"/>
   ${[-42,-14,14,42].map(x=>`<g transform="translate(${x} 146)"><path d="M-13 2 A13 11 0 0 1 13 2Z" fill="#e7a548" stroke="#b9772b" stroke-width="1.5"/><path d="M-12 1 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0" stroke="#b9772b" stroke-width="1.2" fill="none"/></g>`).join("")}
   <g class="vapor"><path d="M-30 128 q-6 -8 0 -16 q6 -8 0 -16 M10 126 q-6 -8 0 -16 q6 -8 0 -16" stroke="#d8c3ae" stroke-width="3" fill="none"/></g>`},
 once:{q:"Vale",txt:"Hora de once ☕",bg:"#f6eadf",
   back:`<rect x="-100" y="-96" width="70" height="84" rx="6" fill="#bfe3ff" stroke="#e6d3bf" stroke-width="6"/><path d="M-65 -96 v84 M-100 -54 h70" stroke="#e6d3bf" stroke-width="4"/><rect x="-120" y="170" width="240" height="50" fill="#c98a5a"/><path d="M-120 170 h240" stroke="#a56a3e" stroke-width="4"/>`,
   front:q=>`${camiseta("#8e6ccf",`${[150,176,202].map(y=>`<path d="M-74 ${y} h148" stroke="#a88ee0" stroke-width="5" stroke-dasharray="6 4"/>`).join("")}`)}
   ${brazoC("#8e6ccf",-50,164,-1,q)}<g class="av-taza">${brazoC("#8e6ccf",34,96,1,q)}<g transform="translate(30 84)"><path d="M-12 -10 h24 l-3 22 h-18z" fill="#fff" stroke="#d9cfe3" stroke-width="2"/><path d="M12 -4 q9 0 8 8 q-1 6 -9 6" stroke="#d9cfe3" stroke-width="3" fill="none"/><ellipse cy="-9" rx="11" ry="3" fill="#a5643a"/></g>
   <g class="vapor"><path d="M26 66 q-5 -7 0 -14 q5 -7 0 -14" stroke="#cbbfb3" stroke-width="3" fill="none"/></g></g>
   <g transform="translate(-40 176)"><ellipse rx="24" ry="11" fill="#e6b26a" stroke="#c48a3e" stroke-width="2"/><path d="M-8 -9 v18 M8 -9 v18" stroke="#c48a3e" stroke-width="2"/></g><g transform="translate(70 180)"><ellipse rx="16" ry="11" fill="#5c8a3a"/><ellipse cx="-2" rx="11" ry="8" fill="#c8e08a"/><circle cx="-3" r="4" fill="#8a5a2b"/></g>`},
 guitarra:{q:"Vale",txt:"Vale con la guitarra 🎸",bg:"#fdebd3",back:notas,
   front:q=>`${camiseta("#1f6f8b",`<path d="M-30 150 h60" stroke="#2f88a8" stroke-width="4"/>`)}<g class="av-rasgueo">
   <g transform="rotate(24 10 160)"><rect x="-96" y="154" width="86" height="11" rx="3" fill="#6b3e1f"/><rect x="-112" y="150" width="20" height="19" rx="4" fill="#4a2a14"/>${[-60,-44,-28].map(x=>`<path d="M${x} 154 v11" stroke="#d9b46a" stroke-width="1.5"/>`).join("")}
   <path d="M-14 160 C-14 136 12 132 22 144 C34 128 66 136 64 160 C66 184 34 192 22 176 C12 188 -14 184 -14 160Z" fill="#d98a3d" stroke="#7a4a22" stroke-width="3"/><circle cx="26" cy="160" r="8" fill="#3b2412"/><path d="M-100 158 H50 M-100 162 H50" stroke="#f3efe6" stroke-width=".8"/><rect x="40" y="152" width="6" height="16" fill="#3b2412"/></g></g>
   ${brazoC("#1f6f8b",-70,118,-1,q)}<g class="av-rasgueo2">${brazoC("#1f6f8b",30,150,1,q)}</g>`},
 corriendo:{q:"Vale",txt:"Vale corriendo 🏃‍♀️",bg:"#e8f6ee",anim:"camina",
   back:`<g class="av-pasa" stroke="#bfe3cc" stroke-width="5" stroke-linecap="round">${[[-110,-60],[60,-20],[-90,40],[70,80],[-100,120]].map(([x,y])=>`<path d="M${x} ${y} h40"/>`).join("")}</g><path d="M-120 190 Q0 176 120 190 V220 H-120Z" fill="#9fd4b0"/>`,
   front:q=>`${tirantes(q,"#ff5a6e","#fff",`<path d="M-60 200 h120" stroke="#fff" stroke-width="4"/>`)}<g class="av-brazoA">${brazoT(q,-30,72,-1)}</g><g class="av-brazoB">${brazoT(q,44,150,1)}</g>
   <path d="M-56 -36 Q0 -54 56 -36 L54 -26 Q0 -44 -54 -26Z" fill="#ff5a6e"/><path d="M48 -6 q6 10 0 14 q-6 -4 0 -14z" fill="#7cc8ff" class="sudor"/>
   <rect x="52" y="140" width="16" height="12" rx="4" fill="#1e1528"/><rect x="55" y="142" width="10" height="8" rx="2" fill="#5ad1a0"/>`},
 peli:{q:"Vale",txt:"Noche de peli 🍿",bg:"#2b2440",
   back:`<rect x="-110" y="-100" width="220" height="70" rx="8" fill="#3d3560"/><rect x="-104" y="-94" width="208" height="58" rx="5" fill="#8fd3ff" opacity=".25" class="brillo"/><g fill="#ffe27a" class="av-brilla">${[[-90,30],[96,40],[-100,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join("")}</g>`,
   front:q=>`${camiseta("#e9e4f2")}<path d="M-90 120 C-60 104 -20 112 0 120 C30 108 70 104 92 122 L100 214 H-100Z" fill="#f0508c"/><g fill="#ff8fb4">${[[-60,150],[-20,170],[30,150],[60,180],[-70,190],[10,200]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join("")}</g>
   <g transform="translate(30 150)"><path d="M-22 -18 L22 -18 L16 30 L-16 30Z" fill="#fff"/><path d="M-12 -18 L-9 30 M0 -18 V30 M12 -18 L9 30" stroke="#e5484d" stroke-width="6"/>${[[-16,-22],[-6,-27],[6,-25],[16,-21],[0,-19],[-10,-18],[11,-17]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff6d6" stroke="#f2d48a" stroke-width="1"/>`).join("")}</g>
   <g class="av-come">${brazoC("#e9e4f2",24,124,1,q)}</g>${brazoC("#e9e4f2",-36,150,-1,q)}`},
 lluvia:{q:"Vale",txt:"Lluvia en Conce ☔",bg:"#cfd9e6",
   back:`<g class="av-lluvia" stroke="#8fa8c4" stroke-width="2.5" stroke-linecap="round">${[-110,-80,-50,-20,10,40,70,100].map((x,i)=>`<path d="M${x} ${-100+(i%3)*30} l-6 16 M${x+14} ${20+(i%2)*30} l-6 16 M${x-6} ${120+(i%3)*10} l-6 16"/>`).join("")}</g><ellipse cx="-70" cy="200" rx="40" ry="7" fill="#a9bdd4"/>`,
   front:q=>`${camiseta("#ffcf3a",`<path d="M0 110 V236" stroke="#e0a92b" stroke-width="3"/>${[140,170,200].map(y=>`<circle cx="-10" cy="${y}" r="4" fill="#e0a92b"/>`).join("")}<path d="M-30 112 q30 18 60 0" stroke="#e0a92b" stroke-width="4" fill="none"/>`)}
   ${brazoC("#ffcf3a",-44,160,-1,q)}${brazoC("#ffcf3a",60,84,1,q)}<path d="M60 92 V-90" stroke="#3b2a20" stroke-width="4"/><path d="M60 92 q0 12 -10 12" stroke="#3b2a20" stroke-width="4" fill="none"/>
   <path d="M-56 -70 Q20 -150 116 -70 Q102 -80 88 -70 Q74 -80 60 -70 Q46 -80 32 -70 Q18 -80 4 -70 Q-10 -80 -24 -70 Q-38 -80 -56 -70Z" fill="#F0508C" stroke="#c23a72" stroke-width="2"/><path d="M60 -70 Q50 -110 20 -128 M60 -70 Q70 -110 100 -104" stroke="#c23a72" stroke-width="2" fill="none"/>`},
 matkot:{q:"Achi",txt:"Matkot en Tel Aviv 🏓",bg:"#bfe6ff",
   back:`<circle cx="-80" cy="-80" r="16" fill="#ffd36b"/><rect x="-120" y="40" width="240" height="40" fill="#3aa0d8"/><path d="M-120 44 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" class="olas"/><rect x="-120" y="80" width="240" height="140" fill="#f4d9a0"/>`,
   front:q=>`${tirantes(q,"#ff7a8a","#fff")}${brazoT(q,-46,164,-1)}<g class="av-matkot">${brazoT(q,62,50,1)}<g transform="translate(70 26) rotate(20)"><rect x="-3" y="10" width="6" height="22" rx="3" fill="#7a4a22"/><circle r="17" fill="#c98a4a" stroke="#7a4a22" stroke-width="2.5"/><circle r="11" fill="#d99a5a"/></g></g>
   <circle class="av-pelotita" cx="96" cy="-98" r="6" fill="#ff5a2b" stroke="#c23a12" stroke-width="1.5"/>`},
 yoga:{q:"Achi",txt:"Achi haciendo yoga 🧘‍♀️",bg:"#eef7ee",anim:"av-respiro",
   back:`<g transform="translate(-92 120)"><rect x="-14" y="10" width="28" height="30" rx="5" fill="#d9822b"/><path d="M0 10 C-20 -10 -16 -30 0 -40 C16 -30 20 -10 0 10Z M0 10 C-26 0 -34 -14 -30 -24 M0 10 C26 0 34 -14 30 -24" fill="#5bb46a" stroke="#3f9a4e" stroke-width="2"/></g><rect x="-110" y="194" width="220" height="12" rx="6" fill="#7C5CFF" opacity=".6"/>`,
   front:q=>`${tirantes(q,"#7C5CFF","#c9b8ff")}${brazoT(q,-7,150,-1)}${brazoT(q,7,150,1)}<path d="M-8 156 L0 120 L8 156Z" fill="${piel[q]}" stroke="#0002"/><g transform="translate(0 182)"><path d="M0 -10 C-6 -2 -6 6 0 10 C6 6 6 -2 0 -10Z M0 10 C-10 4 -18 4 -22 0 C-16 10 -8 12 0 10 C8 12 16 10 22 0 C18 4 10 4 0 10Z" fill="#c9b8ff"/></g><g class="av-brilla" fill="#c9b8ff"><circle cx="-80" cy="-60" r="3"/><circle cx="84" cy="-30" r="3"/><circle cx="70" cy="-90" r="2"/></g>`},
 camara:{q:"Achi",txt:"Achi fotógrafa 📸",bg:"#eaf3ff",
   back:`<path d="M-120 80 L-70 10 L-30 50 L20 -20 L120 90 V220 H-120Z" fill="#b8d4c0"/><path d="M-70 10 l-10 14 h20z M20 -20 l-12 16 h24z" fill="#fff"/>`,
   front:q=>`${camiseta("#2f4858",`<path d="M-50 112 Q0 196 50 112" stroke="#1e1528" stroke-width="5" fill="none"/>`)}${brazoC("#2f4858",-36,144,-1,q)}${brazoC("#2f4858",36,144,1,q)}
   <g transform="translate(0 140)"><rect x="-36" y="-18" width="72" height="44" rx="8" fill="#1e1528"/><rect x="-22" y="-26" width="22" height="10" rx="3" fill="#1e1528"/><circle cx="4" cy="4" r="15" fill="#3a3f52" stroke="#9aa6b8" stroke-width="3"/><circle cx="4" cy="4" r="7" fill="#5b8cc7"/><circle cx="1" cy="1" r="2.5" fill="#fff"/><rect x="20" y="-12" width="10" height="6" rx="2" fill="#F0508C"/></g>
   <rect class="selfie" x="-120" y="-110" width="240" height="330" fill="#fff" opacity="0"/>`},
 bici:{q:"Achi",txt:"Achi en bici 🚲",bg:"#e6f4ff",anim:"camina",
   back:`<g class="av-pasa" fill="#9cc3a0">${[-100,-20,60].map(x=>`<circle cx="${x}" cy="-60" r="18"/><rect x="${x-3}" y="-44" width="6" height="30" fill="#7a5a3a"/>`).join("")}</g><rect x="-120" y="190" width="240" height="30" fill="#8a8f99"/><path d="M-120 204 h240" stroke="#fff" stroke-width="3" stroke-dasharray="16 12" class="av-pasa"/>`,
   front:q=>`${camiseta("#5ad1a0",`<path d="M-77 150 h154" stroke="#3fb586" stroke-width="6"/>`)}<circle cx="0" cy="218" r="40" fill="none" stroke="#1e1528" stroke-width="7"/><path d="M0 178 V150" stroke="#7C5CFF" stroke-width="6"/>
   <path d="M-66 150 Q0 132 66 150" stroke="#7C5CFF" stroke-width="7" fill="none" stroke-linecap="round"/>${brazoC("#5ad1a0",-62,150,-1,q)}${brazoC("#5ad1a0",62,150,1,q)}<circle cx="40" cy="138" r="6" fill="#ffd36b" stroke="#1e1528" stroke-width="1.5"/>
   <path d="M-60 -30 C-60 -96 60 -96 60 -30 Z" fill="#F0508C" stroke="#1e1528" stroke-width="3"/><path d="M-20 -86 V-40 M20 -86 V-40" stroke="#ff8fb4" stroke-width="5"/><path d="M-62 -30 H62" stroke="#1e1528" stroke-width="4" stroke-linecap="round"/>`},
 jala:{q:"Achi",txt:"Achi horneando jalá 🍞",bg:"#fff4e3",
   back:`<rect x="-120" y="170" width="240" height="50" fill="#c98a5a"/><g fill="#fff" opacity=".7">${[[-80,-60],[70,-80],[90,10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>`,
   front:q=>`${camiseta("#f2e6d0",`<path d="M-40 122 Q0 132 40 122 L44 236 H-44Z" fill="#7C5CFF"/><path d="M-40 122 L-26 110 M40 122 L26 110" stroke="#7C5CFF" stroke-width="6"/>`)}<g fill="#fff"><circle cx="-30" cy="30" r="3"/><circle cx="-24" cy="34" r="2"/></g>
   ${brazoC("#f2e6d0",-52,160,-1,q)}${brazoC("#f2e6d0",52,160,1,q)}<rect x="-64" y="158" width="128" height="12" rx="5" fill="#a5703e"/>
   <g transform="translate(0 146)">${[-36,-18,0,18,36].map((x,i)=>`<ellipse cx="${x}" cy="0" rx="13" ry="${10-Math.abs(i-2)}" fill="#d98a3d" stroke="#a5602a" stroke-width="1.5" transform="rotate(${i%2?20:-20} ${x} 0)"/>`).join("")}<g fill="#fff3cf">${[-30,-12,6,24,38].map(x=>`<ellipse cx="${x}" cy="-4" rx="1.6" ry="1"/>`).join("")}</g></g>
   <g class="vapor"><path d="M-10 122 q-6 -8 0 -16 q6 -8 0 -16 M14 124 q-6 -8 0 -16" stroke="#d8c3ae" stroke-width="3" fill="none"/></g>`},
 hamaca:{q:"Achi",txt:"Achi en la hamaca 📖",bg:"#fff8e8",
   back:`${[-1,1].map(l=>`<path d="M${l*112} 210 Q${l*104} 40 ${l*100} -40" stroke="#8a5a3a" stroke-width="8" fill="none"/><path d="M${l*100} -40 q${-l*30} -24 ${-l*60} -6 M${l*100} -40 q${-l*20} -40 ${-l*50} -44 M${l*100} -40 q${l*10} -40 ${l*-6} -60" stroke="#4f9a5a" stroke-width="10" fill="none" stroke-linecap="round"/>`).join("")}`,
   front:q=>`${tirantes(q,"#5ad1a0","#fff")}<path d="M-112 120 Q0 230 112 120 L112 140 Q0 250 -112 140Z" fill="#ffb347" opacity=".95"/><path d="M-112 120 Q0 230 112 120 M-90 150 Q0 230 90 150" stroke="#e08a2b" stroke-width="2" fill="none" stroke-dasharray="6 4"/>
   ${brazoT(q,-26,146,-1)}${brazoT(q,26,146,1)}<g transform="translate(0 132)"><path d="M0 0 L-34 -6 L-34 20 L0 26Z" fill="#fff" stroke="#d9cfe3" stroke-width="1.5"/><path d="M0 0 L34 -6 L34 20 L0 26Z" fill="#fff" stroke="#d9cfe3" stroke-width="1.5"/><path d="M-36 -8 L0 -2 L36 -8 L36 22 L0 28 L-36 22Z" fill="none" stroke="#e5484d" stroke-width="3"/><g class="lineas" stroke="#cfc7da" stroke-width="1.5"><path d="M-28 2 h20 M-28 8 h22 M8 2 h20 M8 8 h18"/></g></g>${solGafas.replace('<g>','<g transform="translate(0 -62) scale(.8)">')}`},
 acampada:{q:"Achi",txt:"Achi de acampada ⛺",bg:"#1d2b45",
   back:`${[[-100,-90],[-60,-70],[40,-100],[90,-60],[-20,-96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff" class="av-brilla"/>`).join("")}<path d="M-120 150 L-82 60 L-44 150Z" fill="#f28c28"/><path d="M-82 60 L-82 150" stroke="#c96a12" stroke-width="3"/><path d="M-120 170 Q0 150 120 170 V220 H-120Z" fill="#2b4a3a"/>`,
   front:q=>`${camiseta("#c0392b",`${[-50,-20,10,40].map(x=>`<path d="M${x} 112 V236" stroke="#8e2a1f" stroke-width="4"/>`).join("")}${[140,170,200].map(y=>`<path d="M-77 ${y} h154" stroke="#8e2a1f" stroke-width="4"/>`).join("")}`)}${brazoC("#c0392b",-46,162,-1,q)}${brazoC("#c0392b",58,146,1,q)}
   <path d="M58 146 L104 116" stroke="#8a5a3a" stroke-width="3"/><rect x="100" y="108" width="12" height="10" rx="3" fill="#fff6e8" stroke="#e2cba8"/>
   <g transform="translate(86 190)"><path d="M-20 10 l40 -8 M-20 2 l40 8" stroke="#6b3e1f" stroke-width="6" stroke-linecap="round"/><path class="av-llama" d="M-14 2 C-18 -14 -4 -16 0 -34 C4 -16 18 -14 14 2Z" fill="#ff8a3d"/><path class="av-llama" d="M-7 2 C-8 -8 0 -10 0 -20 C2 -10 8 -8 7 2Z" fill="#ffd36b"/></g>`},
 pintora:{q:"Achi",txt:"Achi pintora 🎨",bg:"#f7f1ff",
   back:`<g transform="translate(-74 -40)"><path d="M-10 110 L10 -10 M30 110 L10 -10" stroke="#a5703e" stroke-width="5"/><rect x="-36" y="-30" width="72" height="80" rx="3" fill="#fff" stroke="#a5703e" stroke-width="4"/><circle cx="-12" cy="-6" r="12" fill="#ffd36b"/><path d="M-30 40 Q-10 10 10 28 T32 20 V46 H-30Z" fill="#5ad1a0"/><path d="M-26 14 q14 -10 28 0" stroke="#7C5CFF" stroke-width="4" fill="none"/></g>`,
   front:q=>`${camiseta("#ffffff",`${[[-40,150,"#F0508C"],[30,180,"#7C5CFF"],[-10,210,"#ffd36b"],[50,140,"#5ad1a0"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join("")}`)}
   ${brazoC("#ffffff",-48,150,-1,q)}<g transform="translate(-52 150) rotate(-15)"><path d="M-30 0 C-30 -22 20 -26 30 -6 C38 10 14 8 10 18 C4 30 -30 22 -30 0Z" fill="#e8c9a0" stroke="#a5703e" stroke-width="2"/>${[[-18,-8,"#F0508C"],[-4,-14,"#7C5CFF"],[12,-12,"#5ad1a0"],[-16,8,"#ffd36b"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`).join("")}</g>
   <g class="av-pincel">${brazoC("#ffffff",50,110,1,q)}<path d="M50 110 L74 64" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/><path d="M74 64 l4 -10" stroke="#F0508C" stroke-width="5" stroke-linecap="round"/></g>
   <g transform="rotate(-10 0 -60)"><ellipse cx="8" cy="-66" rx="62" ry="20" fill="#e5484d"/><ellipse cx="8" cy="-60" rx="56" ry="8" fill="#c23a3a"/><path d="M8 -86 v-8" stroke="#c23a3a" stroke-width="5" stroke-linecap="round"/></g>`},
 surf:{q:"Achi",txt:"Achi surfeando 🏄‍♀️",bg:"#bfe9ff",
   back:`<path d="M-120 110 C-80 60 -40 40 0 50 C-30 70 -20 100 10 110 Z" fill="#3aa0d8"/><path d="M-120 110 C-80 60 -40 40 0 50" stroke="#fff" stroke-width="5" fill="none"/><g transform="translate(82 40) rotate(8)"><path d="M0 -140 C26 -100 26 100 0 150 C-26 100 -26 -100 0 -140Z" fill="#ffd36b" stroke="#1e1528" stroke-width="3"/><path d="M0 -130 V140" stroke="#F0508C" stroke-width="6"/></g><rect x="-120" y="170" width="240" height="50" fill="#2f8fc8" class="olas"/>`,
   front:q=>`${camiseta("#1e1528",`<path d="M-77 136 L77 136" stroke="#5ad1a0" stroke-width="6"/><path d="M0 110 V200" stroke="#3a3446" stroke-width="3"/>`)}${brazoC("#1e1528",-46,160,-1,q)}${brazoC("#1e1528",70,90,1,q)}`},
 gym:{q:"Achi",txt:"Achi en el gym 🏋️‍♀️",bg:"#eeeaf6",
   back:`<path d="M-104 -100 V210 M104 -100 V210" stroke="#b9b3c4" stroke-width="10"/><path d="M-104 30 h20 M104 30 h-20" stroke="#8f879c" stroke-width="6"/>`,
   front:q=>`${tirantes(q,"#1e1528","#F0508C")}<g class="av-sentadilla"><rect x="-116" y="92" width="232" height="8" rx="4" fill="#6b707a"/>${[-1,1].map(l=>`<rect x="${l*96-6}" y="68" width="12" height="56" rx="3" fill="#F0508C"/><rect x="${l*84-5}" y="74" width="10" height="44" rx="3" fill="#7C5CFF"/>`).join("")}
   ${brazoT(q,-38,96,-1)}${brazoT(q,38,96,1)}</g><path d="M46 -26 q6 10 0 14 q-6 -4 0 -14z" fill="#7cc8ff" class="sudor"/>`},
 huasa:{q:"Vale",txt:"Vale a bailar cueca 🇨🇱",bg:"#e9f1ff",anim:"av-cueca",
   back:banderines,
   front:q=>huasaFront(q,Math.random()<.5)},
 cientifica:{q:"Achi",txt:"Achi científica 🧪",bg:"#e6f6f3",
   back:`<g><rect x="-120" y="-40" width="240" height="6" fill="#b9d6cf"/>${[[-100,"#7C5CFF",18],[-74,"#5ad1a0",24],[70,"#F0508C",20],[96,"#ffd36b",16]].map(([x,c,h])=>`<rect x="${x-6}" y="${-40-h}" width="12" height="${h}" rx="5" fill="#ffffffb0" stroke="#9fbfb8" stroke-width="1.5"/><rect x="${x-5}" y="${-40-h*.55}" width="10" height="${h*.55-1}" rx="4" fill="${c}"/>`).join("")}</g>
   <g class="av-molec" stroke="#7aa9a0" stroke-width="2.5" fill="none"><path d="M-96 30 l14 -8 14 8 v16 l-14 8 -14 -8z"/><path d="M-68 30 l12 -10"/><circle cx="-54" cy="18" r="5" fill="#F0508C" stroke="none"/></g>
   <g transform="translate(92 40)" stroke="#7aa9a0" stroke-width="2.5" fill="none"><path d="M0 -20 q14 10 0 20 q-14 10 0 20 M14 -20 q-14 10 0 20 q14 10 0 20"/><path d="M2 -12 h10 M2 12 h10" stroke="#7C5CFF"/></g>`,
   front:q=>`${camiseta("#fdfdfb",`<path d="M-26 112 L-6 236 M26 112 L6 236" stroke="#dfe6e4" stroke-width="3"/><path d="M-26 112 L-8 150 L-30 150 Z M26 112 L8 150 L30 150 Z" fill="#eef2f1"/><path d="M-20 116 L0 150 L20 116" fill="#7C5CFF"/><rect x="30" y="160" width="26" height="22" rx="3" fill="#eef2f1" stroke="#dfe6e4" stroke-width="2"/><path d="M36 156 v14 M44 154 v16" stroke="#F0508C" stroke-width="3" stroke-linecap="round"/><rect x="12" y="194" width="52" height="16" rx="3" fill="#fff" stroke="#c9d6d3"/><text x="38" y="206" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e1528" font-family="sans-serif">Dra. Achi</text>`)}${cadena}
   ${brazoC("#fdfdfb",-44,150,-1,q)}<g transform="translate(-44 150) rotate(-20)"><rect x="-4" y="-42" width="10" height="44" rx="5" fill="#ffffffc0" stroke="#9fbfb8" stroke-width="1.5"/><rect x="-3" y="-20" width="8" height="21" rx="4" fill="#5ad1a0"/></g>
   <g class="av-matraz">${brazoC("#fdfdfb",50,128,1,q)}<g transform="translate(50 110)"><path d="M-6 -30 h12 v18 l18 30 q3 8 -6 8 h-36 q-9 0 -6 -8 l18 -30z" fill="#ffffffb8" stroke="#9fbfb8" stroke-width="2"/><path d="M-13 4 h26 l7 12 q2 6 -5 6 h-30 q-7 0 -5 -6z" fill="#7C5CFF"/><g class="av-burb" fill="#c9b8ff"><circle cx="-2" cy="-14" r="3"/><circle cx="4" cy="-26" r="2.4"/><circle cx="-1" cy="-38" r="3.4"/></g></g></g>
   <g fill="#ffffff40" stroke="#4ab3a0" stroke-width="3.5"><rect x="-42" y="-12" width="38" height="28" rx="11"/><rect x="4" y="-12" width="38" height="28" rx="11"/></g><path d="M-4 0 h8 M-42 0 l-12 -4 M42 0 l12 -4" stroke="#4ab3a0" stroke-width="3.5" fill="none"/>`}
};
const DE={Vale:["leer","pesas","portera","campeona","padel","master","ordenador","entrevista","chile","pijama","sudadera","barco","capucha","capucha","huasa","empanadas","once","guitarra","corriendo","peli","lluvia"],Achi:["bucear","estudiar","musica","piscina","excursion","portatil","viajar","remo","chef","cientifica","cientifica","matkot","yoga","camara","bici","jala","hamaca","acampada","pintora","surf","gym"]};
/* ---------- más actividades (30 dic) ----------
   En la portada del sofá solo se ve el cuerpo y lo que va en front: el fondo (back) no sale
   y la manta tapa desde y≈155. Lo importante de cada escena va en front y por encima de ahí. */
const G=(x,y,s,e="")=>`<g transform="translate(${x} ${y}) ${e}">${s}</g>`;
const vaho=(x,y)=>G(x,y,`<g class="vapor"><path d="M-6 0 q-6 -8 0 -16 q6 -8 0 -16 M7 0 q-6 -8 0 -16 q6 -8 0 -16" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/></g>`);
const chispa=(x,y,c="#ffd36b",s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 L2.4 -2.4 9 0 2.4 2.4 0 9 -2.4 2.4 -9 0 -2.4 -2.4z" fill="${c}"/>`;
Object.assign(ACT,{
 mascarilla:{q:"Vale",txt:"Vale en modo spa 🧖‍♀️",bg:"#e6f7ee",sinPelo:true,
   back:`<g class="av-brilla">${chispa(-92,-70,"#8fd3b0")}${chispa(92,-50,"#ffb3cb")}${chispa(80,60,"#8fd3b0",.8)}</g>`,
   front:q=>`${camiseta("#ffd9e6",`<path d="M-30 110 L4 176 L-6 236 H-64 C-74 196 -84 150 -77 136 C-68 122 -50 114 -30 110Z" fill="#ffc7da"/><path d="M-30 110 L4 176 M30 110 L4 176 L-4 236" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`)}
   <path fill-rule="evenodd" d="M0 -36 C34 -36 46 -14 46 14 C46 44 26 63 0 63 C-26 63 -46 44 -46 14 C-46 -14 -34 -36 0 -36Z M-19 32 C-19 20 19 20 19 32 C19 46 -19 46 -19 32Z" fill="#9fdcb8"/><path d="M-36 34 q6 14 18 20 M30 -22 q9 8 10 20" stroke="#c9f0d8" stroke-width="5" fill="none" stroke-linecap="round"/>
   ${[-19,19].map(x=>G(x,3,`<circle r="15" fill="#5fae5c"/><circle r="12.4" fill="#dff3c0"/><g fill="#a9d58a">${[0,60,120,180,240,300].map(a=>`<ellipse rx="1.8" ry="3.4" transform="rotate(${a}) translate(0 -6.2)"/>`).join("")}</g>`)).join("")}
   <path d="M-60 -18 C-74 -74 -44 -112 2 -112 C48 -112 74 -74 60 -18 C36 -44 -36 -44 -60 -18Z" fill="#ff9dbd"/><path d="M-50 -40 C-40 -84 0 -100 34 -74 M-24 -46 C-8 -72 24 -76 50 -52" stroke="#f0769f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 -112 C-20 -112 -30 -96 -18 -84 C-4 -74 26 -80 30 -96 C30 -106 18 -112 4 -112Z" fill="#ffb7d0"/><path d="M-10 -92 q14 6 30 -6" stroke="#f0769f" stroke-width="3" fill="none" stroke-linecap="round"/>
   ${brazoC("#ffc7da",-40,146,-1,q)}${G(-40,130,`<path d="M-17 -8 h34 l-4 20 q-13 6 -26 0z" fill="#fff"/><ellipse cy="-8" rx="17" ry="5" fill="#9fdcb8"/><path d="M-12 4 h24" stroke="#ffb3cb" stroke-width="4"/>`)}
   <g class="av-unta">${brazoC("#ffc7da",66,68,1,q)}<path d="M64 62 L52 42" stroke="#c98a4a" stroke-width="6" stroke-linecap="round"/><path d="M55 46 L45 32 q-1 -8 7 -6 l9 14z" fill="#9fdcb8"/></g>`},
 plantas:{q:"Vale",txt:"Vale riega sus plantas 🪴",bg:"#edf8e6",
   back:`<rect x="-120" y="176" width="240" height="44" fill="#d9b48a"/>${G(-92,150,`<path d="M0 10 C-30 -10 -24 -50 -14 -60 M0 10 C0 -30 6 -50 14 -66 M0 10 C24 -10 26 -30 24 -40" stroke="#4f9a5a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-18 8 h36 l-5 26 h-26z" fill="#ff7a8a"/>`)}`,
   front:q=>`${camiseta("#fff6e4",`<path d="M-42 128 H42 L58 236 H-58Z" fill="#5f8fd0"/><path d="M-42 130 L-34 108 M42 130 L34 108" stroke="#5f8fd0" stroke-width="11"/><circle cx="-38" cy="134" r="4" fill="#ffd36b"/><circle cx="38" cy="134" r="4" fill="#ffd36b"/>`)}
   ${G(-16,138,`<g class="av-crece"><path d="M0 -14 C0 -36 -2 -46 0 -58" stroke="#3f8f4d" stroke-width="4" fill="none"/><path d="M0 -26 C-10 -44 -30 -42 -34 -36 C-28 -22 -12 -20 0 -26Z" fill="#5bb46a"/><path d="M0 -36 C8 -54 26 -52 32 -46 C26 -32 12 -30 0 -36Z" fill="#6fc77c"/><path d="M0 -20 C10 -30 22 -28 26 -22 C18 -12 8 -14 0 -20Z" fill="#4fa55d"/>${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-70" rx="6" ry="9" fill="#ff7fa6" transform="rotate(${a} 0 -62)"/>`).join("")}<circle cy="-62" r="5" fill="#ffd36b"/></g><path d="M-23 -16 h46 l-6 34 h-34z" fill="#e07a45"/><rect x="-26" y="-20" width="52" height="11" rx="4" fill="#f08f58"/>`)}${brazoC("#fff6e4",-32,152,-1,q)}
   <g class="av-riega">${brazoC("#fff6e4",88,100,1,q)}<g transform="translate(2 28)"><path d="M50 58 L24 34" stroke="#3aa6a0" stroke-width="8" stroke-linecap="round"/><path d="M12 38 L30 22 L36 30 L20 46Z" fill="#2f8b86"/><path d="M48 46 h42 l4 42 h-50z" fill="#4dc2bb"/><path d="M90 52 q24 6 4 32" stroke="#3aa6a0" stroke-width="7" fill="none"/><path d="M56 54 l-2 26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>${mano(94,68,q)}</g></g>
   <g class="av-gotas" fill="#5cb8f5">${[[8,76],[16,80],[0,81],[9,88]].map(([x,y])=>`<path d="M${x} ${y} q5 8 0 11 q-5 -3 0 -11z"/>`).join("")}</g>`},
 karaoke:{q:"Vale",txt:"Vale en el karaoke 🎤",bg:"#2d1a52",anim:"baila",
   back:`<path d="M-120 -110 L-20 210 H-120Z" fill="#F0508C" opacity=".25" class="brillo"/><path d="M120 -110 L20 210 H120Z" fill="#7C5CFF" opacity=".35" class="brillo"/>`,
   front:q=>`${tirantes(q,"#7C5CFF","#ffd36b",`<g fill="#ffd36b" class="av-brilla">${[[-40,170],[-14,186],[18,170],[44,190],[0,214],[-50,206],[34,216]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4"/>`).join("")}</g>`)}
   <g class="av-canta">${brazoT(q,30,74,1)}<path d="M40 92 L22 58" stroke="#2a2340" stroke-width="11" stroke-linecap="round"/><circle cx="18" cy="50" r="13" fill="#c9cede"/><path d="M8 46 q10 8 20 2 M9 53 q9 6 18 0 M14 39 q0 12 6 23" stroke="#8990a8" stroke-width="1.6" fill="none"/><path d="M15 61 l13 -7" stroke="#ffd36b" stroke-width="4"/>${mano(33,78,q)}</g>
   <g class="av-saluda">${brazoT(q,-92,22,-1)}<path d="M-96 14 l-6 -15 M-90 12 l2 -16" stroke="${piel[q]}" stroke-width="7" stroke-linecap="round"/></g>
   ${notas}`},
 completo:{q:"Vale",txt:"Completo italiano 🌭",bg:"#fff0dd",
   front:q=>`${camiseta("#1f4fa8",`<path d="M-70 158 H70" stroke="#fff" stroke-width="12"/><path d="M-70 172 H70" stroke="#d52b1e" stroke-width="12"/>`)}
   <path d="M-22 92 L0 116 L22 92 L16 88 Q0 100 -16 88Z" fill="#fff" stroke="#e2dbe8" stroke-width="1.5"/>
   <g class="av-muerde">${brazoC("#1f4fa8",-52,112,-1,q)}${brazoC("#1f4fa8",52,112,1,q)}${G(0,96,`<path d="M-64 2 C-64 -14 64 -14 64 2 C62 30 -62 30 -64 2Z" fill="#e3a559"/><path d="M-58 12 Q0 32 58 12" stroke="#c78337" stroke-width="3" fill="none"/><rect x="-74" y="-13" width="148" height="17" rx="8.5" fill="#b5452f"/><path d="M-62 -10 Q-56 -21 -46 -13 Q-36 -25 -24 -14 Q-12 -25 0 -14 Q12 -25 24 -14 Q36 -25 46 -13 Q56 -21 62 -10 Q30 2 0 0 Q-30 2 -62 -10Z" fill="#8cc152"/>${[-46,-28,-8,12,30,48].map((x,i)=>`<rect x="${x-5}" y="${-24+i%2*4}" width="10" height="9" rx="2.5" fill="#e5383b" transform="rotate(${i*23} ${x} -19)"/>`).join("")}<path d="M-56 -12 q9 -11 18 0 t18 0 t18 0 t18 0 t18 0 t18 0" stroke="#fffbe8" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,"rotate(-4)")}${mano(-54,108,q)}${mano(54,104,q)}</g>`},
 nieve:{q:"Vale",txt:"Vale en la nieve 🎿",bg:"#cfe8fb",tapada:true,
   back:`<path d="M-120 100 L-60 10 L-20 70 L40 -10 L120 100 V220 H-120Z" fill="#fff"/>`,
   front:q=>`${camiseta("#F0508C",`<path d="M-77 150 H77" stroke="#fff" stroke-width="12"/><path d="M0 116 V236" stroke="#c23a72" stroke-width="4"/>`)}<path d="M-34 78 Q0 96 34 78 L37 98 Q0 116 -37 98Z" fill="#5ad1c0"/><path d="M18 96 l16 34 14 -6 -14 -34z" fill="#46b8a8"/>
   <path d="M-60 -24 C-66 -78 -36 -96 0 -96 C36 -96 66 -78 60 -24Z" fill="#7C5CFF"/><path d="M-60 -54 Q0 -72 60 -54" stroke="#fff" stroke-width="7" fill="none" stroke-dasharray="10 8"/><rect x="-65" y="-40" width="130" height="19" rx="9.5" fill="#9b82ff"/><circle cy="-100" r="15" fill="#fff"/><path d="M-9 -104 q9 -8 18 0 M-8 -95 q8 7 16 0" stroke="#d8d0f5" stroke-width="2.5" fill="none"/>
   ${G(0,3,`<rect x="-46" y="-17" width="92" height="34" rx="17" fill="#ffb347" stroke="#fff" stroke-width="6"/><path d="M-30 9 L-12 -10 M-20 11 L-4 -8 M18 9 L32 -7" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`)}
   ${[-1,1].map(l=>`<g class="${l<0?"av-basA":"av-basB"}"><path d="M${l*84} 60 L${l*98} 190" stroke="#2b3550" stroke-width="6" stroke-linecap="round"/>${brazoC("#F0508C",l*86,86,l,q)}<circle cx="${l*86}" cy="86" r="15" fill="#5ad1c0"/><rect x="${l*80-6}" y="50" width="12" height="20" rx="5" fill="#1e1528"/></g>`).join("")}
   <g class="nieve" fill="#fff">${[[-100,-90],[96,-96],[-70,-60],[74,-40],[-104,10],[104,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.4"/>`).join("")}</g>`},
 gamer:{q:"Vale",txt:"Vale gamer 🎮",bg:"#231a3d",tapada:true,
   back:`<rect x="-110" y="-104" width="220" height="60" rx="10" fill="#7C5CFF" opacity=".4" class="brillo"/>`,
   front:q=>`${camiseta("#2a2340",`<path d="M0 112 V236" stroke="#4a3f70" stroke-width="3"/>${corazonP(-34,166,1,"#F0508C")}`)}
   <path d="M-56 4 C-62 -98 62 -98 56 4" stroke="#ff8fb4" stroke-width="10" fill="none" stroke-linecap="round"/>${[-1,1].map(l=>`<path d="M${l*50} -56 L${l*54} -100 L${l*18} -76Z" fill="#ff8fb4" stroke="#ff8fb4" stroke-width="6" stroke-linejoin="round"/><path d="M${l*45} -66 L${l*48} -88 L${l*30} -76Z" fill="#fff0f6"/><rect x="${l*58-13}" y="-12" width="26" height="48" rx="13" fill="#ff8fb4"/><rect x="${l*60-5}" y="-3" width="10" height="30" rx="5" fill="#8ffcff" class="brillo"/>`).join("")}<path d="M-58 34 Q-52 54 -26 50" stroke="#1e1528" stroke-width="4" fill="none"/><circle cx="-24" cy="50" r="6" fill="#1e1528"/>
   <g class="av-mando">${brazoC("#2a2340",-42,136,-1,q)}${brazoC("#2a2340",42,136,1,q)}${G(0,126,`<path d="M-34 -20 H34 C54 -20 62 14 54 28 C46 36 36 22 26 14 H-26 C-36 22 -46 36 -54 28 C-62 14 -54 -20 -34 -20Z" fill="#f7f4ff" stroke="#cfc4ee" stroke-width="2.5"/><path d="M-34 -10 v15 M-41.5 -2.5 h15" stroke="#5a4a8c" stroke-width="5.5" stroke-linecap="round"/><g class="av-botones"><circle cx="34" cy="-10" r="4" fill="#ffd36b"/><circle cx="42" cy="-2" r="4" fill="#F0508C"/><circle cx="26" cy="-2" r="4" fill="#5ad1a0"/><circle cx="34" cy="6" r="4" fill="#5cb8f5"/></g><circle cx="-12" cy="6" r="6.5" fill="#5a4a8c"/><circle cx="12" cy="6" r="6.5" fill="#5a4a8c"/><rect x="-7" y="-14" width="14" height="5" rx="2.5" fill="#7C5CFF"/>`)}${mano(-52,138,q)}${mano(52,138,q)}</g>
   <g class="av-punto" font-family="Fredoka" font-weight="700"><text x="72" y="-62" font-size="20" fill="#ffd36b" stroke="#1e1528" stroke-width="4" paint-order="stroke">+100</text></g>`},
 tejer:{q:"Vale",txt:"Vale teje una bufanda 🧶",bg:"#ffeef2",
   front:q=>`${camiseta("#e8a13a",`<path d="M-76 160 H76 M-72 184 H72 M-68 208 H68" stroke="#f3c06d" stroke-width="7" stroke-dasharray="9 7"/><path d="M-26 114 Q0 138 26 114" stroke="#c98322" stroke-width="10" fill="none"/>`)}
   <g>${G(0,120,`<path d="M-30 -8 H30 V56 H-30Z" fill="#ff7a9c"/>${[2,16,30,44].map((y,i)=>`<path d="M-30 ${y} q5 6 10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="${i%2?"#fff":"#ffc2d2"}" stroke-width="4" fill="none"/>`).join("")}`)}</g>
   <g class="av-agujaA">${brazoC("#e8a13a",-44,130,-1,q)}<path d="M-58 138 L26 96" stroke="#c9b8ff" stroke-width="6" stroke-linecap="round"/><circle cx="-60" cy="139" r="6" fill="#7C5CFF"/>${mano(-42,130,q)}</g>
   <g class="av-agujaB">${brazoC("#e8a13a",44,130,1,q)}<path d="M58 138 L-26 96" stroke="#c9b8ff" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="139" r="6" fill="#7C5CFF"/>${mano(42,130,q)}</g>
   <path d="M30 116 C60 90 76 116 88 96" stroke="#ff7a9c" stroke-width="3.5" fill="none"/>${G(92,84,`<g class="av-ovillo"><circle r="21" fill="#ff7a9c"/><path d="M-18 -9 Q0 -20 17 -12 M-21 2 Q0 -10 21 1 M-17 12 Q0 2 18 11 M-9 -18 Q-16 0 -5 20 M6 -20 Q-2 0 9 19" stroke="#e0527a" stroke-width="2.6" fill="none"/></g>`)}`},
 helado:{q:"Vale",txt:"Vale y su helado 🍦",bg:"#fff0f7",
   front:q=>`${tirantes(q,"#ff9f6b","#fff",`${[[-44,176],[-10,196],[30,176],[52,206],[-34,216],[12,226]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#fff"/>`).join("")}`)}${brazoT(q,-50,152,-1)}
   <path d="M-7 36 h14 l-1 9 q-6 6 -12 0z" fill="#f0708c" class="av-lengua"/>
   <g class="av-lame">${brazoT(q,50,116,1)}${G(46,98,`<path d="M-17 -10 L17 -10 L2 38 Q0 42 -2 38Z" fill="#e6a65a"/><path d="M-13 0 L9 16 M-9 12 L5 24 M13 0 L-9 16 M9 12 L-5 24" stroke="#bd7a30" stroke-width="2"/><circle cx="-10" cy="-20" r="15" fill="#ff9dbd"/><circle cx="11" cy="-20" r="15" fill="#8fd8c0"/><circle cx="0" cy="-41" r="16" fill="#fff3d6"/><path d="M-22 -10 q5 11 9 1 q6 12 12 0 q6 10 11 0 q5 7 12 -2" fill="#ff9dbd"/><circle cx="4" cy="-59" r="6" fill="#e5383b"/><path d="M5 -64 q3 -9 10 -10" stroke="#4f9a5a" stroke-width="2.4" fill="none"/><path d="M-7 -46 l5 -3 M4 -38 l5 2 M-6 -34 l4 3" stroke="#7C5CFF" stroke-width="2.6" stroke-linecap="round"/>`,"rotate(-10)")}${mano(50,120,q)}</g>`},
 carta:{q:"Vale",txt:"Vale escribe a su amor 💌",bg:"#ffe8ee",
   front:q=>`${camiseta("#c8325c",`<path d="M-26 114 Q0 138 26 114" stroke="#fff" stroke-width="8" fill="none"/>`)}
   ${G(-4,122,`<rect x="-46" y="-24" width="92" height="64" rx="5" fill="#fffaf2" stroke="#ecd9c6" stroke-width="2"/><path class="escrito" d="M-34 -8 q6 -7 12 0 t12 0 t12 0 t12 0 t12 0" stroke="#7C5CFF" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-34 8 h44 M-34 20 h30" stroke="#e4d6ea" stroke-width="3" stroke-linecap="round"/>${corazonP(30,20,.7,"#F0508C")}`,"rotate(-5)")}
   ${brazoC("#c8325c",-50,142,-1,q)}<g class="lapiz">${brazoC("#c8325c",46,122,1,q)}<path d="M38 128 L62 86" stroke="#ffd36b" stroke-width="8" stroke-linecap="round"/><path d="M60 90 L63 84" stroke="#F0508C" stroke-width="9" stroke-linecap="round"/><path d="M36 131 l3 -5" stroke="#3b2a20" stroke-width="5" stroke-linecap="round"/>${mano(46,120,q)}</g>
   <g class="av-suben">${corazonP(-82,62,.8,"#F0508C")}${corazonP(-94,20,.6,"#ff9dbd")}${corazonP(86,44,.7,"#ff7a9c")}${corazonP(96,0,.5,"#F0508C")}</g>`},
 maquillaje:{q:"Vale",txt:"Vale y su pintalabios 💄",bg:"#fde8f3",
   front:q=>`${tirantes(q,"#1e1528","#F0508C")}
   <g class="av-pinta">${brazoT(q,54,66,1)}<path d="M52 62 L34 46" stroke="#1e1528" stroke-width="13" stroke-linecap="round"/><path d="M38 50 L30 42" stroke="#ffd36b" stroke-width="12"/><path d="M31 47 L20 34 q6 -7 12 0 l5 6z" fill="#e0245e"/>${mano(55,67,q)}</g>
   <path d="M-13 27 q6 -5 13 -1 q7 -4 13 1 q-13 6 -26 0z" fill="#e0245e" opacity=".85"/>
   <g class="av-espejo">${brazoT(q,-62,122,-1)}<path d="M-62 124 V90" stroke="#ff8fb4" stroke-width="9" stroke-linecap="round"/><circle cx="-62" cy="62" r="30" fill="#ff8fb4"/><circle cx="-62" cy="62" r="23.5" fill="#d8efff"/><path d="M-76 66 L-58 44 M-66 74 L-46 52" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>${mano(-62,122,q)}</g>
   <g class="destellos">${chispa(80,-60)}${chispa(-88,-58,"#ff8fb4",1.2)}${chispa(94,-14,"#ff8fb4",.8)}</g>`},

 ceramica:{q:"Achi",txt:"Achi con la cerámica 🏺",bg:"#f6ebe0",
   front:q=>`${camiseta("#8fb8a8",`<path d="M-40 124 H40 L56 236 H-56Z" fill="#6b4a3a"/><path d="M-40 126 L-30 108 M40 126 L30 108" stroke="#6b4a3a" stroke-width="9"/>`)}<path d="M-40 34 l9 5 M34 40 l8 -4" stroke="#b5734a" stroke-width="5" stroke-linecap="round"/>
   <ellipse cx="0" cy="152" rx="62" ry="11" fill="#8a8f9c"/><ellipse cx="0" cy="149" rx="56" ry="8" fill="#b9bec9"/>
   <g class="av-torno"><path d="M-22 148 C-44 128 -38 108 -20 100 C-14 96 -16 90 -22 84 H22 C16 90 14 96 20 100 C38 108 44 128 22 148Z" fill="#c9784a"/><ellipse cy="84" rx="22" ry="5.5" fill="#8f4d2a"/><path d="M-33 116 Q0 126 33 116 M-34 128 Q0 138 34 128" stroke="#a85c34" stroke-width="3" fill="none"/><path d="M-22 106 Q-32 114 -30 126" stroke="#e8a27a" stroke-width="5" fill="none" stroke-linecap="round"/></g>
   ${brazoT(q,-42,122,-1,"#8fb8a8")}${brazoT(q,42,122,1,"#8fb8a8")}<g fill="#b5734a"><circle cx="-45" cy="118" r="4"/><circle cx="44" cy="126" r="4"/><circle cx="38" cy="117" r="2.5"/></g>`},
 barista:{q:"Achi",txt:"Achi barista ☕",bg:"#f3e6d8",
   front:q=>`${camiseta("#fdf8f0",`<path d="M-38 126 H38 L54 236 H-54Z" fill="#2f5d50"/><path d="M-38 128 L-28 108 M38 128 L28 108" stroke="#2f5d50" stroke-width="9"/>`)}
   ${brazoC("#fdf8f0",-40,144,-1,q)}${G(-22,124,`<path d="M-30 -14 H30 C30 12 18 24 0 24 C-18 24 -30 12 -30 -14Z" fill="#ff7a8a"/><path d="M29 -8 q18 0 14 13 q-4 11 -20 9" stroke="#ff7a8a" stroke-width="6" fill="none"/><ellipse cy="-14" rx="30" ry="9.5" fill="#fff"/><ellipse cy="-14" rx="26" ry="7.5" fill="#9a5f35"/><path d="M0 -8.5 C-16 -13 -9 -20 0 -16.5 C9 -20 16 -13 0 -8.5Z" fill="#fff6e6"/>`)}${mano(-52,132,q)}
   <g class="av-vierte">${brazoC("#fdf8f0",68,76,1,q)}<path d="M28 58 L64 46 L74 86 Q56 98 38 88Z" fill="#c3c9d6"/><path d="M28 58 L16 62 L32 72Z" fill="#c3c9d6"/><path d="M66 56 q20 0 14 24" stroke="#9aa2b3" stroke-width="6" fill="none"/><path d="M42 62 l5 20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>${mano(80,72,q)}</g>
   <path class="av-chorro" d="M17 63 Q4 74 -2 106" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>${vaho(-46,96)}`},
 pizza:{q:"Achi",txt:"Achi lanza la pizza 🍕",bg:"#ffeacb",
   front:q=>`${camiseta("#fff",`<path d="M-20 114 L0 134 L20 114" fill="#e5383b"/><path d="M-71 178 H71 L64 236 H-64Z" fill="#e5383b"/><path d="M-22 152 v4 M-22 170 v4" stroke="#c9c2d4" stroke-width="6" stroke-linecap="round"/>`)}
   <g class="av-lanza">${brazoC("#fff",-72,-66,-1,q)}${brazoC("#fff",72,-66,1,q)}</g>
   <g class="av-vuela">${G(0,-106,`<ellipse cy="4" rx="66" ry="19" fill="#c98a3d"/><ellipse rx="66" ry="18" fill="#eebb6a"/><ellipse rx="56" ry="13.5" fill="#d9402f"/><ellipse rx="53" ry="12" fill="#ffd873"/>${[[-34,-2],[-12,5],[14,-5],[36,2],[-6,-7],[24,6]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="7.5" ry="3.6" fill="#c8382c"/>`).join("")}${[[-23,3],[3,0],[28,-3],[-42,3]].map(([x,y])=>`<path d="M${x-5} ${y} q5 -5 10 0 q-5 4 -10 0z" fill="#4f9a4a"/>`).join("")}`)}</g>
   <g fill="#fff"><circle cx="-34" cy="38" r="3.5"/><circle cx="-28" cy="44" r="2.2"/></g>`},
 escalada:{q:"Achi",txt:"Achi escalando 🧗‍♀️",bg:"#e9dfd2",tapada:true,
   back:`${[[-90,-70,"#F0508C"],[70,-84,"#5ad1a0"],[-100,60,"#ffd36b"],[96,90,"#7C5CFF"]].map(([x,y,c])=>`<path transform="translate(${x} ${y})" d="M-14 4 C-16 -12 4 -16 13 -7 C20 4 8 14 -4 13 C-10 13 -13 10 -14 4Z" fill="${c}"/>`).join("")}`,
   front:q=>`${tirantes(q,"#ff7a3d","#fff",`<path d="M-66 214 H66" stroke="#1e1528" stroke-width="13"/>`)}
   <path d="M-58 -30 C-64 -86 -34 -100 0 -100 C34 -100 64 -86 58 -30 Q0 -50 -58 -30Z" fill="#5ad1a0"/><path d="M-58 -30 Q0 -50 58 -30" stroke="#2f9c7a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-24 -86 q-6 14 -6 28 M0 -90 V-58 M24 -86 q6 14 6 28" stroke="#2f9c7a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-52 -26 C-50 30 -30 66 0 70 C30 66 50 30 52 -26" stroke="#1e1528" stroke-width="3.5" fill="none"/>
   <path d="M66 -110 C74 -40 70 60 6 150" stroke="#7C5CFF" stroke-width="8" fill="none"/><path d="M66 -110 C74 -40 70 60 6 150" stroke="#fff" stroke-width="8" fill="none" stroke-dasharray="4 13"/>
   ${G(6,140,`<path d="M-9 -14 h18 q6 0 6 7 v18 q0 7 -7 7 h-16 q-7 0 -7 -7 v-18 q0 -7 6 -7z" fill="none" stroke="#c3c9d6" stroke-width="5.5"/>`)}
   <g class="av-trepaA">${brazoT(q,70,-22,1)}</g><g class="av-trepaB">${brazoT(q,34,110,-1)}</g>
   <g class="av-polvo" fill="#fff"><circle cx="86" cy="-34" r="5"/><circle cx="94" cy="-22" r="3.5"/><circle cx="84" cy="-12" r="3"/></g>`},
 dj:{q:"Achi",txt:"DJ Achi en la casa 🎛️",bg:"#1b1533",anim:"baila",tapada:true,
   back:`<g class="brillo"><path d="M-120 -110 L-10 200 H-80Z" fill="#5ad1c0" opacity=".3"/><path d="M120 -110 L10 200 H80Z" fill="#F0508C" opacity=".3"/></g>`,
   front:q=>`${camiseta("#F0508C",`<path d="M-76 146 L76 172" stroke="#ffd36b" stroke-width="12"/><path d="M-74 164 L74 190" stroke="#5ad1c0" stroke-width="7"/>`)}${cadena}
   ${cascos.replace(/#1b1b1f/g,"#ffd36b").replace(/#3a3a42/g,"#c98f1e")}${solGafas}
   ${G(0,142,`<rect x="-88" y="-20" width="176" height="56" rx="9" fill="#2b2447" stroke="#5a4a8c" stroke-width="2.5"/>${[-54,54].map(x=>G(x,4,`<g class="av-disco"><circle r="21" fill="#0f0b1e"/><circle r="16" fill="none" stroke="#3b3260" stroke-width="2"/><circle r="8" fill="${x<0?"#5ad1c0":"#F0508C"}"/><path d="M0 -20 V-10" stroke="#fff" stroke-width="3" opacity=".7"/></g>`)).join("")}<g class="av-ecu">${[-16,-6,4,14].map((x,i)=>`<rect x="${x-3}" y="-12" width="7" height="24" rx="2" fill="${["#5ad1a0","#ffd36b","#ff7a8a","#c9b8ff"][i]}"/>`).join("")}</g>`)}
   <g class="av-scratch">${brazoC("#F0508C",-54,134,-1,q)}</g><g class="av-saluda2">${brazoC("#F0508C",92,6,1,q)}<path d="M89 -3 l-5 -15 M97 -3 l4 -15" stroke="${piel[q]}" stroke-width="7" stroke-linecap="round"/></g>${notas}`},
 puzle:{q:"Achi",txt:"Achi y el puzle eterno 🧩",bg:"#e9f3ff",
   front:q=>{const pz=c=>`<path d="M-15 -15 H-5 C-9 -26 9 -26 5 -15 H15 V-5 C26 -9 26 9 15 5 V15 H-15 V5 C-4 9 -4 -9 -15 -5Z" fill="${c}" stroke="#1e152833" stroke-width="1.5"/>`;return `${camiseta("#ffd36b",`<path d="M-76 156 H76 M-70 190 H70" stroke="#fff" stroke-width="9"/>`)}
   ${G(0,140,`<rect x="-74" y="-26" width="148" height="62" rx="7" fill="#b5845a"/><rect x="-67" y="-20" width="134" height="50" rx="4" fill="#e9d3b4"/>${[[-50,-3,"#7C5CFF"],[-20,-3,"#F0508C"],[40,-3,"#5ad1a0"],[-50,27,"#5cb8f5"],[-20,27,"#ffb347"],[10,27,"#ff7a8a"],[40,27,"#7C5CFF"]].map(([x,y,c])=>G(x,y,pz(c))).join("")}`)}
   ${brazoC("#ffd36b",-62,134,-1,q)}<g class="av-encaja">${G(22,78,pz("#ff9dbd"),"rotate(14) scale(1.15)")}${brazoC("#ffd36b",44,80,1,q)}</g>
   <g class="piensa"><circle cx="66" cy="-62" r="5" fill="#fff"/><circle cx="80" cy="-78" r="7.5" fill="#fff"/>${G(98,-98,`<circle r="14" fill="#fff"/><text y="7" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#7C5CFF">?</text>`)}</g>`}},
 mercado:{q:"Achi",txt:"Achi vuelve del mercado 🥖",bg:"#eaf7df",
   front:q=>`${camiseta("#3f6fb5",`<path d="M0 116 V236" stroke="#2f5690" stroke-width="3"/><path d="M-26 112 L-6 140 L0 118 L6 140 L26 112" fill="#5f8fd0"/>`)}${brazoC("#3f6fb5",60,150,1,q)}
   <g class="av-bolsa">${G(-4,118,`<path d="M18 0 L38 -62" stroke="#c98338" stroke-width="19" stroke-linecap="round"/><path d="M18 0 L38 -62" stroke="#e6a958" stroke-width="14" stroke-linecap="round"/><path d="M20 -22 l13 1 M25 -38 l13 1 M30 -54 l13 1" stroke="#fff0cf" stroke-width="3.5" stroke-linecap="round"/>
     <path d="M-34 -8 C-54 -34 -44 -48 -36 -44 C-38 -60 -24 -60 -20 -48 C-12 -58 0 -50 -8 -36 L-16 -6Z" fill="#5bb46a"/><path d="M-26 -6 L-34 -36 M-22 -6 L-20 -40" stroke="#a7e0a0" stroke-width="3"/>
     <circle cx="4" cy="-12" r="14" fill="#e5383b"/><path d="M4 -24 q0 -6 5 -8" stroke="#3f8f4d" stroke-width="3" fill="none"/><path d="M-3 -17 q3 -5 7 -5" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
     <path d="M-42 -8 H42 L34 58 H-34Z" fill="#f4ead8"/><path d="M-42 -8 H42 L41 0 H-41Z" fill="#e0d1b6"/>${corazonP(0,26,1.2,"#F0508C")}`)}${brazoC("#3f6fb5",30,140,-1,q)}</g>`},
 hummus:{q:"Achi",txt:"Achi y su hummus 🫓",bg:"#fff3dc",
   front:q=>`${camiseta("#2f8f8a",`<path d="M-26 114 Q0 140 26 114" stroke="#fff" stroke-width="5" fill="none"/>`)}${cadena}
   ${brazoC("#2f8f8a",-54,138,-1,q)}${G(-10,132,`<path d="M-54 -8 H54 C50 20 28 30 0 30 C-28 30 -50 20 -54 -8Z" fill="#3f6fd8"/><path d="M-48 6 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#fff" stroke-width="3" fill="none"/><ellipse cy="-8" rx="54" ry="15" fill="#5a86e8"/><ellipse cy="-9" rx="47" ry="11.5" fill="#ecd3a0"/><ellipse cy="-9" rx="22" ry="5.5" fill="#d9b464"/><ellipse cx="2" cy="-9" rx="14" ry="3.2" fill="#b8a02c"/><g fill="#d59a4a">${[[-34,-9],[-26,-14],[30,-13],[36,-7]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g><g fill="#4f9a4a">${[[-12,-15],[14,-16],[-18,-4],[20,-3]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2"/>`).join("")}</g><path d="M-6 -3 l3 1 M6 -14 l3 1" stroke="#c8382c" stroke-width="3" stroke-linecap="round"/>`)}
   <g class="av-moja">${brazoC("#2f8f8a",52,90,1,q)}<path d="M48 90 C28 74 14 92 14 108 C30 116 52 112 48 90Z" fill="#f0cf95" stroke="#c98f4a" stroke-width="2.5"/><path d="M26 92 l3 3 M34 98 l3 2 M24 102 l3 1" stroke="#b9773a" stroke-width="3.5" stroke-linecap="round"/>${mano(53,90,q)}</g>`},
 estrellas:{q:"Achi",txt:"Achi mira las estrellas 🔭",bg:"#141a3d",
   back:estrellasFondo(),
   front:q=>`${camiseta("#3b3f8c",`<g fill="#ffd36b">${[[-44,160],[34,176],[-10,206],[52,212]].map(([x,y])=>`<path transform="translate(${x} ${y}) scale(.9)" d="M0 -9 L2.4 -2.4 9 0 2.4 2.4 0 9 -2.4 2.4 -9 0 -2.4 -2.4z"/>`).join("")}</g>`)}<path d="M-34 78 Q0 96 34 78 L37 96 Q0 114 -37 96Z" fill="#ff7a8a"/>
   <path d="M44 74 L20 170 M44 74 L74 170 M44 74 L46 170" stroke="#6b4a3a" stroke-width="6" stroke-linecap="round"/>
   <g class="av-telesc">${G(48,62,`<rect x="-34" y="-11" width="62" height="22" rx="5" fill="#f7f4ff"/><rect x="24" y="-16" width="40" height="32" rx="6" fill="#F0508C"/><rect x="58" y="-18" width="9" height="36" rx="4" fill="#c23a72"/><rect x="-44" y="-7" width="14" height="14" rx="4" fill="#2b2447"/><path d="M-24 -4 h44" stroke="#cfc4ee" stroke-width="4" stroke-linecap="round"/>`,"rotate(-38)")}</g>
   ${brazoC("#3b3f8c",-34,144,-1,q)}${brazoC("#3b3f8c",58,84,1,q)}
   <g class="destellos">${chispa(104,-68,"#ffe27a",1.3)}${chispa(80,-94,"#fff",.9)}${chispa(-90,-72,"#ffe27a",1.1)}</g><path class="av-fugaz" d="M-110 -100 l34 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`},
 flores:{q:"Achi",txt:"Achi trae flores 💐",bg:"#ffeaf0",
   front:q=>{const f=(x,y,c,s=1)=>G(x,y,`${[0,72,144,216,288].map(a=>`<circle cy="-8" r="7.5" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="5.5" fill="#ffd36b"/>`,`scale(${s})`),t=(x,y,c)=>G(x,y,`<path d="M-12 -8 L-7 -18 L0 -10 L7 -18 L12 -8 C14 8 6 13 0 13 C-6 13 -14 8 -12 -8Z" fill="${c}"/>`);
   return `${camiseta("#f7f1e6",`<path d="M-76 152 H76 M-73 170 H73 M-69 188 H69 M-66 206 H66" stroke="#3f5fa8" stroke-width="6"/>`)}
   <g class="av-ofrece">${brazoC("#f7f1e6",-24,146,-1,q)}${G(4,108,`<g stroke="#4f9a5a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 30 L-38 -12 M0 30 L38 -12 M0 30 V-22 M0 30 L-20 -20 M0 30 L20 -20"/></g><path d="M-46 0 C-58 -10 -56 -22 -50 -26 C-40 -20 -36 -8 -36 0Z M46 0 C58 -10 56 -22 50 -26 C40 -20 36 -8 36 0Z" fill="#5bb46a"/>${t(-20,-28,"#ff7a3d")}${t(20,-28,"#7C5CFF")}${f(-36,-10,"#ff8fb4")}${f(36,-10,"#ff8fb4")}${f(0,-20,"#fff",1.15)}${f(-15,0,"#F0508C",.9)}${f(16,0,"#ffb347",.9)}<path d="M-46 0 Q0 24 46 0 L12 46 H-12Z" fill="#c9b8ff"/><path d="M-46 0 Q-14 18 -4 46 H-12Z M46 0 Q14 18 4 46 H12Z" fill="#a995f0"/><path d="M-13 38 h26" stroke="#F0508C" stroke-width="7" stroke-linecap="round"/>`)}${brazoC("#f7f1e6",30,146,1,q)}</g>
   <g class="av-suben">${corazonP(-84,30,.7,"#F0508C")}${corazonP(86,20,.8,"#ff7a9c")}${corazonP(94,-20,.5,"#F0508C")}${corazonP(-94,-10,.5,"#ff9dbd")}</g>`}}
});
const NUEVAS={Vale:["mascarilla","plantas","karaoke","completo","nieve","gamer","tejer","helado","carta","maquillaje"],Achi:["ceramica","barista","pizza","escalada","dj","puzle","mercado","hummus","estrellas","flores"]};
DE.Vale.push(...NUEVAS.Vale);DE.Achi.push(...NUEVAS.Achi);
["mascarilla","nieve","gamer","pizza","escalada","dj"].forEach(a=>TAPADA.add(a));
const SIN_GAFAS=new Set(["mascarilla","nieve","maquillaje","karaoke"]);
const cssMas=`
.av-unta,.av-riega,.av-canta,.av-saluda,.av-saluda2,.av-muerde,.av-basA,.av-basB,.av-agujaA,.av-agujaB,.av-lame,.av-pinta,.av-espejo,.av-vierte,.av-lanza,.av-trepaA,.av-trepaB,.av-scratch,.av-encaja,.av-bolsa,.av-moja,.av-telesc,.av-ofrece,.av-mando{transform-box:view-box;animation:av-uno 2.4s ease-in-out infinite}
.av-unta{--t:translate(-5px,9px)}.av-riega{--t:rotate(-5deg);transform-origin:90px 110px}.av-canta{--t:translate(-3px,-4px);animation-duration:1s}
.av-saluda{--t:rotate(-9deg);transform-origin:-55px 108px;animation-duration:1.2s}.av-saluda2{--t:rotate(8deg);transform-origin:55px 108px;animation-duration:1s}
.av-muerde{--t:translate(0,-26px) scale(1.02);animation-duration:3s}.av-basA{--t:translateY(-9px);animation-duration:1.3s}.av-basB{--t:translateY(-9px);animation-duration:1.3s;animation-delay:-.65s}
.av-mando{--t:rotate(5deg) translateY(-3px);transform-origin:0 130px;animation-duration:.9s}
.av-agujaA{--t:rotate(-6deg);transform-origin:-44px 130px;animation-duration:.9s}.av-agujaB{--t:rotate(6deg);transform-origin:44px 130px;animation-duration:.9s;animation-delay:-.45s}
.av-lame{--t:translate(-9px,-9px);animation-duration:2.6s}.av-pinta{--t:translate(-9px,-2px);animation-duration:1.4s}.av-espejo{--t:rotate(4deg);transform-origin:-62px 122px}
.av-vierte{--t:rotate(-5deg);transform-origin:80px 80px;animation-duration:3s}.av-lanza{--t:translateY(-13px);animation-duration:1.8s}
.av-trepaA{--t:translate(1px,16px);animation-duration:2s}.av-trepaB{--t:translate(5px,-9px);animation-duration:2s}
.av-scratch{--t:translate(9px,3px);animation-duration:.5s}.av-encaja{--t:translate(-9px,30px);animation-duration:3s}.av-bolsa{--t:translateY(-5px);animation-duration:1.6s}
.av-moja{--t:translate(-12px,16px)}.av-telesc{--t:rotate(-6deg);transform-origin:48px 66px;animation-duration:4s}.av-ofrece{--t:translateY(-8px) scale(1.03);transform-origin:0 150px}
@keyframes av-uno{0%,100%{transform:none}50%{transform:var(--t)}}
.av-crece{transform-box:fill-box;transform-origin:50% 100%;animation:pend 2.4s ease-in-out infinite alternate}
.av-gotas path{animation:sudor 1.1s linear infinite}.av-gotas path:nth-child(2){animation-delay:.3s}.av-gotas path:nth-child(3){animation-delay:.6s}.av-gotas path:nth-child(4){animation-delay:.8s}
.av-botones circle{animation:piensa .8s infinite}.av-botones circle:nth-child(2n){animation-delay:.4s}
.av-punto{animation:nota 2.2s ease-in-out infinite}
.av-ovillo,.av-disco{transform-box:fill-box;transform-origin:50% 50%;animation:av-gira 4s linear infinite}.av-disco{animation-duration:1.8s}@keyframes av-gira{to{transform:rotate(360deg)}}
.av-lengua{transform-box:fill-box;transform-origin:50% 0;animation:av-lengua 2.6s ease-in-out infinite}@keyframes av-lengua{0%,20%,80%,100%{transform:scaleY(.2)}50%{transform:scaleY(1)}}
.av-suben path{animation:av-suben 3s ease-in infinite}.av-suben path:nth-child(2){animation-delay:.8s}.av-suben path:nth-child(3){animation-delay:1.5s}.av-suben path:nth-child(4){animation-delay:2.2s}@keyframes av-suben{0%{opacity:0;translate:0 14px}25%{opacity:1}100%{opacity:0;translate:0 -46px}}
.av-torno{transform-box:view-box;transform-origin:0 150px;animation:av-torno .7s ease-in-out infinite alternate}@keyframes av-torno{from{transform:scaleX(.97) skewX(-1deg)}to{transform:scaleX(1.03) skewX(1deg)}}
.av-chorro{animation:brillo 1.5s ease-in-out infinite}
.av-vuela{transform-box:view-box;transform-origin:0 -106px;animation:av-vuela 1.8s ease-in-out infinite}@keyframes av-vuela{0%,100%{transform:translateY(16px) rotate(-7deg)}50%{transform:translateY(-10px) rotate(7deg)}}
.av-polvo circle{animation:sudor 2s ease-in infinite}.av-polvo circle:nth-child(2){animation-delay:.5s}.av-polvo circle:nth-child(3){animation-delay:1s}
.av-ecu rect{transform-box:fill-box;transform-origin:50% 100%;animation:av-ecu .6s ease-in-out infinite alternate}.av-ecu rect:nth-child(2){animation-delay:-.2s}.av-ecu rect:nth-child(3){animation-delay:-.45s}.av-ecu rect:nth-child(4){animation-delay:-.3s}@keyframes av-ecu{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
.av-fugaz{animation:av-fugaz 4s ease-in infinite}@keyframes av-fugaz{0%,60%{opacity:0;transform:none}68%{opacity:1}90%,100%{opacity:0;transform:translate(150px,54px)}}
`;
/* ---------- segunda tanda (30 dic): mismas reglas que la de arriba ---------- */
const burb=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#d6ecff"/>`;
Object.assign(ACT,{
 sushi:{q:"Vale",txt:"Vale y su sushi 🍣",bg:"#e9f5f0",
   front:q=>`${camiseta("#e5484d",`<path d="M-30 110 L8 176 M30 110 L-2 164" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`)}${brazoC("#e5484d",-58,142,-1,q)}
   ${G(-6,140,`<rect x="-62" y="-6" width="124" height="14" rx="4" fill="#3b2a35"/><path d="M-46 8 v10 M46 8 v10" stroke="#3b2a35" stroke-width="9"/>${[-44,-16].map(x=>G(x,-14,`<rect x="-12" y="-9" width="24" height="18" rx="7" fill="#1f3b34"/><ellipse cy="-8" rx="12" ry="5.5" fill="#fff"/><ellipse cy="-8" rx="5.5" ry="2.8" fill="${x<-20?"#ff7a4d":"#8cc152"}"/>`)).join("")}${G(20,-13,`<rect x="-15" y="-5" width="30" height="13" rx="6" fill="#fff"/><path d="M-18 -3 Q0 -18 18 -3 Q0 3 -18 -3Z" fill="#ff8a5c"/><path d="M-7 -9 l4 8 M3 -10 l4 8" stroke="#ffd0b8" stroke-width="2.4"/>`)}<circle cx="49" cy="-11" r="6" fill="#a5d66a"/>`)}
   <g class="av-pica">${brazoC("#e5484d",68,84,1,q)}<path d="M80 92 L22 52 M84 82 L26 44" stroke="#c98a4a" stroke-width="5" stroke-linecap="round"/>${G(20,46,`<rect x="-15" y="-5" width="30" height="14" rx="6" fill="#fff"/><path d="M-18 -3 Q0 -19 18 -3 Q0 3 -18 -3Z" fill="#ff8a5c"/><path d="M-7 -9 l4 8 M3 -10 l4 8" stroke="#ffd0b8" stroke-width="2.4"/>`,"rotate(28)")}${mano(70,84,q)}</g>`},
 boxeo:{q:"Vale",txt:"Vale boxeando 🥊",bg:"#ffe3df",tapada:true,
   front:q=>`${tirantes(q,"#1e1528","#ffd36b")}<path d="M-55 -20 Q0 -40 55 -20 L53 -36 Q0 -58 -53 -36Z" fill="#e5383b"/><path d="M-50 -28 Q0 -48 50 -28" stroke="#fff" stroke-width="3.5" fill="none"/>
   ${[-1,1].map(l=>`<g class="${l<0?"av-golA":"av-golB"}">${brazoT(q,l*62,86,l)}${G(l*56,60,`<path d="M-21 8 C-27 -20 -10 -31 6 -28 C24 -25 27 -6 20 11 L16 24 H-15Z" fill="#e5383b"/><path d="M-21 0 C-32 -4 -32 -20 -20 -21 C-12 -21 -10 -11 -13 -4Z" fill="#c92a2d" transform="scale(-1 1)"/><rect x="-18" y="18" width="37" height="14" rx="5" fill="#fff"/><path d="M-8 -20 q8 -5 16 0" stroke="#ff8f91" stroke-width="5" fill="none" stroke-linecap="round"/>`,l<0?"scale(1.05)":"scale(-1.05 1.05)")}</g>`).join("")}
   <g class="av-pum">${G(96,4,`<path d="M0 -20 L5 -7 18 -11 10 0 19 10 6 8 1 21 -5 8 -18 11 -10 1 -18 -10 -5 -7Z" fill="#ffd36b" stroke="#ff9f2e" stroke-width="2"/>`)}</g>`},
 maga:{q:"Vale",txt:"Vale hace magia 🪄",bg:"#241a45",tapada:true,
   front:q=>`${camiseta("#2a2340",`<path d="M-26 112 L0 168 L26 112Z" fill="#fff"/><path d="M-26 112 L-4 172 L-30 160Z M26 112 L4 172 L30 160Z" fill="#7C5CFF"/>`)}<path d="M0 104 L-17 95 V114Z M0 104 L17 95 V114Z" fill="#F0508C"/><circle cy="104" r="4.5" fill="#c23a72"/>
   ${brazoC("#2a2340",-60,146,-1,q)}${G(-30,130,`<g class="av-conejo"><path d="M-11 -34 C-19 -62 -7 -66 -5 -38Z M9 -34 C15 -62 3 -66 3 -38Z" fill="#fff"/><path d="M-10 -38 C-14 -54 -8 -56 -7 -40Z M8 -38 C11 -54 5 -56 5 -40Z" fill="#ffb3cb"/><circle cy="-22" r="18" fill="#fff"/><circle cx="-7" cy="-25" r="2.6" fill="#1e1528"/><circle cx="6" cy="-25" r="2.6" fill="#1e1528"/><path d="M-3 -19 h5 l-2.5 3z" fill="#F0508C"/><circle cx="-12" cy="-18" r="3" fill="#ffc9da"/><circle cx="11" cy="-18" r="3" fill="#ffc9da"/></g><path d="M-26 -8 H26 L22 36 H-22Z" fill="#110b22"/><path d="M-26 0 H26 L25 9 H-25Z" fill="#F0508C"/><ellipse cy="-8" rx="36" ry="7" fill="#1e1636"/><ellipse cy="-9" rx="25" ry="3.5" fill="#3a2e63"/><circle cx="-13" cy="-9" r="6" fill="#fff"/><circle cx="13" cy="-9" r="6" fill="#fff"/>`)}
   <g class="av-varita">${brazoC("#2a2340",70,72,1,q)}<path d="M74 78 L52 22" stroke="#110b22" stroke-width="7" stroke-linecap="round"/><path d="M55 30 L52 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${mano(71,73,q)}</g>
   <g class="destellos">${chispa(58,-2,"#ffd36b",1.5)}${chispa(86,-20,"#ff9dbd")}${chispa(92,16,"#8ffcff",.9)}</g>
   <path d="M-34 -68 L-30 -108 Q0 -116 30 -108 L34 -68Z" fill="#110b22"/><path d="M-34 -80 Q0 -72 34 -80 L34 -68 Q0 -60 -34 -68Z" fill="#7C5CFF"/><ellipse cy="-64" rx="58" ry="10" fill="#1e1636"/>`},
 bateria:{q:"Vale",txt:"Vale a la batería 🥁",bg:"#ffe9d6",anim:"camina",
   front:q=>`${camiseta("#1e1528",`<path d="M8 132 L-12 172 H2 L-8 206 L20 160 H6 L18 132Z" fill="#ffd36b"/>`)}
   ${G(-34,138,`<path d="M-34 -4 V26 Q0 40 34 26 V-4Z" fill="#F0508C"/><path d="M-22 4 V31 M0 8 V35 M22 4 V31" stroke="#ffd3e2" stroke-width="3"/><ellipse cy="-4" rx="34" ry="11" fill="#c9cede"/><ellipse cy="-5" rx="30" ry="8.5" fill="#fff"/>`)}${G(38,142,`<path d="M-30 -4 V26 Q0 38 30 26 V-4Z" fill="#7C5CFF"/><path d="M-18 4 V30 M0 7 V33 M18 4 V30" stroke="#d6cbff" stroke-width="3"/><ellipse cy="-4" rx="30" ry="10" fill="#c9cede"/><ellipse cy="-5" rx="26" ry="7.5" fill="#fff"/>`)}
   <g class="av-plato"><ellipse cx="88" cy="94" rx="30" ry="7" fill="#f3c33b" transform="rotate(-10 88 94)"/><circle cx="88" cy="90" r="4" fill="#c9961e"/></g><path d="M89 98 V170" stroke="#8a8f9c" stroke-width="4"/>
   <g class="av-palA">${brazoC("#1e1528",-76,92,-1,q)}<path d="M-82 86 L-34 124" stroke="#e0a55c" stroke-width="6" stroke-linecap="round"/><circle cx="-33" cy="125" r="4.5" fill="#e0a55c"/>${mano(-75,92,q)}</g><g class="av-palB">${brazoC("#1e1528",74,68,1,q)}<path d="M80 62 L40 112" stroke="#e0a55c" stroke-width="6" stroke-linecap="round"/><circle cx="39" cy="113" r="4.5" fill="#e0a55c"/>${mano(74,69,q)}</g>
   ${notas}`},
 pirata:{q:"Vale",txt:"Capitana Vale 🏴‍☠️",bg:"#cdeaf5",tapada:true,
   front:q=>`${camiseta("#fff",`${[134,154,174,194,214].map(y=>`<path d="M-35 ${y} H35" stroke="#e5383b" stroke-width="9"/>`).join("")}<path d="M-77 136 C-60 118 -46 114 -30 110 L-34 236 H-64 C-74 196 -84 150 -77 136Z M77 136 C60 118 46 114 30 110 L34 236 H64 C74 196 84 150 77 136Z" fill="#2b2447"/><path d="M-31 112 L-34 236 M31 112 L34 236" stroke="#ffd36b" stroke-width="5"/>`)}
   <path d="M-52 -12 L54 -30" stroke="#1e1528" stroke-width="4"/><path d="M4 -10 C4 -14 34 -18 36 -12 C38 6 30 20 20 20 C10 20 4 8 4 -10Z" fill="#1e1528"/>
   <path d="M-80 -44 C-70 -84 -42 -66 -34 -96 C-16 -116 16 -116 34 -96 C42 -66 70 -84 80 -44 C46 -62 -46 -62 -80 -44Z" fill="#1e1528"/><path d="M-80 -44 C-46 -62 46 -62 80 -44" stroke="#ffd36b" stroke-width="5" fill="none" stroke-linecap="round"/>${G(0,-84,`<path d="M-13 12 L13 -2 M-13 -2 L13 12" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M-10 -5 a10 10 0 1 1 20 0 q0 5 -5 7 v4 h-10 v-4 q-5 -2 -5 -7z" fill="#fff"/><circle cx="-4" cy="-5" r="2.8" fill="#1e1528"/><circle cx="4" cy="-5" r="2.8" fill="#1e1528"/>`)}
   ${brazoC("#2b2447",64,146,1,q)}<g class="av-catalejo">${G(-60,8,`<rect x="-14" y="-11" width="30" height="22" rx="4" fill="#c98a4a"/><rect x="-36" y="-14" width="26" height="28" rx="4" fill="#8a5a3a"/><rect x="-40" y="-16" width="8" height="32" rx="3" fill="#ffd36b"/><rect x="12" y="-8" width="20" height="16" rx="3" fill="#8a5a3a"/><rect x="12" y="-10" width="5" height="20" rx="2" fill="#ffd36b"/>`,"rotate(7)")}${brazoC("#2b2447",-66,24,-1,q)}</g>
   ${G(40,122,`<g class="av-tesoro"><path d="M-30 4 H30 V34 H-30Z" fill="#a5603a"/><path d="M-30 4 C-30 -22 30 -22 30 4Z" fill="#8a4a2a"/><path d="M-30 4 H30" stroke="#ffd36b" stroke-width="6"/><rect x="-7" y="-3" width="14" height="15" rx="3" fill="#ffd36b"/><circle cy="4" r="2.5" fill="#1e1528"/></g>`)}`},
 globos:{q:"Vale",txt:"Vale con sus globos 🎈",bg:"#e4f3ff",anim:"camina",
   front:q=>`${camiseta("#ffd36b",`<path d="M-24 112 Q0 134 24 112" stroke="#fff" stroke-width="9" fill="none"/>${corazonP(0,176,1.8,"#F0508C")}`)}${brazoC("#ffd36b",-46,150,-1,q)}
   <g class="av-globos"><path d="M80 74 Q84 20 60 -56 M80 74 Q92 10 96 -40 M80 74 Q100 40 110 6" stroke="#fff" stroke-width="2.5" fill="none"/>${[[58,-84,"#7C5CFF"],[98,-66,"#F0508C"],[112,-22,"#5ad1a0"]].map(([x,y,c])=>G(x,y,`<path d="M0 31 l-5 8 h10z" fill="${c}"/><ellipse rx="23" ry="28" cy="4" fill="${c}"/><path d="M-12 -6 q3 -9 10 -11" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".65"/>`)).join("")}${brazoC("#ffd36b",80,72,1,q)}</g>`},
 cazuela:{q:"Vale",txt:"Cazuela calentita 🍲",bg:"#fff1dc",
   front:q=>`${camiseta("#6f8f5f",`${[140,168,196].map(y=>`<path d="M-76 ${y} H76" stroke="#8fb07c" stroke-width="6" stroke-dasharray="12 8"/>`).join("")}<path d="M-26 114 Q0 138 26 114" stroke="#56734a" stroke-width="11" fill="none"/>`)}
   ${brazoC("#6f8f5f",-62,138,-1,q)}${G(-8,130,`<path d="M-56 -10 H56 C54 18 32 32 0 32 C-32 32 -54 18 -56 -10Z" fill="#a5522f"/><path d="M-50 6 Q0 22 50 6" stroke="#c77a4e" stroke-width="4" fill="none"/><ellipse cy="-10" rx="56" ry="15" fill="#c0683e"/><ellipse cy="-10" rx="49" ry="11" fill="#f0b64f"/>${G(-26,-14,`<rect x="-13" y="-8" width="26" height="14" rx="6" fill="#ffe07a"/><path d="M-7 -8 v13 M0 -8 v14 M7 -8 v13 M-12 -1 h24" stroke="#e0a92b" stroke-width="1.6"/>`)}<path d="M4 -8 C2 -22 22 -24 26 -10 C22 -3 8 -3 4 -8Z" fill="#ff9447"/><ellipse cx="-2" cy="-5" rx="8" ry="4" fill="#fff0b8"/><g fill="#4f9a4a"><circle cx="-6" cy="-15" r="2.2"/><circle cx="34" cy="-9" r="2.2"/><circle cx="14" cy="-2" r="2"/><circle cx="-38" cy="-7" r="2"/></g>`)}${vaho(-44,98)}
   <g class="av-cuchara">${brazoC("#6f8f5f",72,82,1,q)}<path d="M76 80 L30 60" stroke="#c3c9d6" stroke-width="6" stroke-linecap="round"/><ellipse cx="22" cy="55" rx="14" ry="8.5" fill="#c3c9d6" transform="rotate(20 22 55)"/><ellipse cx="22" cy="53" rx="10.5" ry="5.5" fill="#f0b64f" transform="rotate(20 22 53)"/>${mano(73,82,q)}</g>`},
 detective:{q:"Vale",txt:"Detective Vale 🔎",bg:"#e8e0d2",tapada:true,
   front:q=>`${camiseta("#c39a6b",`<path d="M-28 110 L0 150 L-32 172 L-52 122Z M28 110 L0 150 L32 172 L52 122Z" fill="#a97f52"/><path d="M0 150 V236" stroke="#8f683f" stroke-width="4"/><circle cx="-14" cy="192" r="5" fill="#6b4a2a"/><circle cx="14" cy="192" r="5" fill="#6b4a2a"/>`)}
   <path d="M-60 -34 C-62 -86 -32 -98 0 -98 C32 -98 62 -86 60 -34 Q0 -58 -60 -34Z" fill="#b98f5e"/><path d="M-30 -94 L-26 -46 M0 -98 V-50 M30 -94 L26 -46 M-58 -62 Q0 -84 58 -62" stroke="#8f683f" stroke-width="3" fill="none"/><path d="M-62 -34 Q0 -64 62 -34 Q30 -26 0 -28 Q-30 -26 -62 -34Z" fill="#a97f52"/><path d="M0 -98 l-15 -9 v18z M0 -98 l15 -9 v18z" fill="#8f683f"/>
   ${brazoC("#c39a6b",-44,146,-1,q)}${G(-40,130,`<rect x="-21" y="-18" width="42" height="34" rx="4" fill="#7C5CFF"/><rect x="-16" y="-13" width="32" height="24" rx="2" fill="#fffaf0"/><path d="M-11 -6 h18 M-11 1 h22 M-11 7 h13" stroke="#cbb9a2" stroke-width="2.5"/>`,"rotate(-8)")}${mano(-54,142,q)}
   <g class="av-lupa">${brazoC("#c39a6b",70,82,1,q)}<path d="M70 82 L48 40" stroke="#6b4a2a" stroke-width="11" stroke-linecap="round"/><circle cx="24" cy="6" r="31" fill="#d8f0ff"/><circle cx="24" cy="6" r="30" fill="${piel[q]}" opacity=".85"/><path d="M4 -16 q20 -11 40 0" stroke="${P.vPelo}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="8" rx="15" ry="18" fill="#2b1a12"/><circle cx="29" cy="1" r="6" fill="#fff"/><circle cx="19" cy="15" r="3" fill="#fff"/><circle cx="24" cy="6" r="31" fill="none" stroke="#ffd36b" stroke-width="7"/><path d="M4 -4 q4 -12 14 -17" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>${mano(68,79,q)}</g>`},
 espuma:{q:"Vale",txt:"Baño de espuma 🛁",bg:"#d9f1fb",sinPelo:true,tapada:true,
   front:q=>`${pielTorso(q)}<path d="M-50 -34 C-56 -84 -28 -96 0 -96 C28 -96 56 -84 50 -34 C34 -44 -34 -44 -50 -34Z" fill="${P.vPelo}"/><path d="M-49 -38 C-59 -18 -56 0 -51 12 M49 -38 C59 -18 56 0 51 12" stroke="${P.vPelo}" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="4" cy="-98" rx="27" ry="21" fill="${P.vPelo}"/><path d="M-12 -104 q14 -12 30 2 M-8 -92 q14 8 28 -2" stroke="${P.vPeloL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-22 -80 Q4 -70 28 -80" stroke="#F0508C" stroke-width="8" fill="none" stroke-linecap="round"/>
   ${[[-24,-86,11],[-10,-116,9],[16,-120,12],[30,-104,9]].map(a=>burb(...a)).join("")}
   <g class="av-frota">${brazoT(q,64,56,1)}<path d="M66 54 L38 100" stroke="#e0a55c" stroke-width="7" stroke-linecap="round"/>${G(74,42,`<rect x="-15" y="-10" width="30" height="16" rx="7" fill="#e0a55c"/><path d="M-12 -10 v-9 M-6 -10 v-11 M0 -10 v-11 M6 -10 v-11 M12 -10 v-9" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,"rotate(28)")}${mano(64,58,q)}</g>
   ${[[-74,142,20],[-46,132,19],[-18,140,21],[14,134,20],[44,142,21],[74,136,19],[-60,160,22],[-28,162,24],[6,160,23],[38,164,23],[68,160,22],[-88,162,17],[92,160,16]].map(a=>burb(...a)).join("")}
   ${G(-52,112,`<g class="av-pato"><path d="M-22 4 C-22 -8 -8 -8 0 -4 C10 0 20 -2 24 -12 C30 10 16 22 0 22 C-14 22 -22 16 -22 4Z" fill="#ffd36b"/><circle cx="-9" cy="-14" r="13" fill="#ffd36b"/><path d="M-20 -14 l-13 3 l13 6z" fill="#ff9447"/><circle cx="-12" cy="-17" r="2.6" fill="#1e1528"/><path d="M2 6 q9 7 15 -3" stroke="#e8a92b" stroke-width="3" fill="none" stroke-linecap="round"/></g>`)}
   <g class="av-suben2">${[[-92,60,7],[90,20,9],[-84,10,5],[98,-30,6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff66" stroke="#fff" stroke-width="2"/>`).join("")}</g>`},
 heroina:{q:"Vale",txt:"Supervale al rescate 🦸‍♀️",bg:"#dfe6ff",tapada:true,
   front:q=>`<path d="M-52 96 C-100 130 -112 176 -104 214 L-50 200Z M52 96 C100 130 112 176 104 214 L50 200Z" fill="#e5383b" class="av-capa"/>${camiseta("#3f4fd8",`${G(0,166,`<path d="M-34 -22 H34 L44 -6 L0 36 L-44 -6Z" fill="#ffd36b" stroke="#e5383b" stroke-width="5" stroke-linejoin="round"/><text y="14" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#e5383b">V</text>`)}`)}<path d="M-46 98 Q0 122 46 98 L38 86 Q0 106 -38 86Z" fill="#e5383b"/>
   <path fill-rule="evenodd" d="M-52 -8 C-40 -20 -14 -16 0 -8 C14 -16 40 -20 52 -8 C52 14 38 22 22 20 C10 18 4 14 0 12 C-4 14 -10 18 -22 20 C-38 22 -52 14 -52 -8Z M-31 3 a12 10 0 1 0 24 0 a12 10 0 1 0 -24 0Z M7 3 a12 10 0 1 0 24 0 a12 10 0 1 0 -24 0Z" fill="#e5383b"/>
   ${brazoC("#3f4fd8",-60,152,-1,q)}<g class="av-vuelo">${brazoC("#3f4fd8",80,-58,1,q)}<circle cx="80" cy="-62" r="15" fill="#e5383b"/><path d="M72 -34 l17 1" stroke="#ffd36b" stroke-width="6" stroke-linecap="round"/></g>
   <g class="destellos">${chispa(-90,-60,"#ffd36b",1.3)}${chispa(104,-92,"#ffd36b",1.2)}${chispa(-98,20,"#fff")}</g>`},

 apicultora:{q:"Achi",txt:"Achi y sus abejas 🐝",bg:"#fff3c4",tapada:true,
   front:q=>`${camiseta("#fffdf4",`<path d="M0 116 V236" stroke="#e2dcc4" stroke-width="4"/><path d="M-28 112 Q0 130 28 112" stroke="#e2dcc4" stroke-width="7" fill="none"/>`)}
   <path d="M-62 -44 C-76 10 -70 70 -46 92 Q0 108 46 92 C70 70 76 10 62 -44Z" fill="#fff" opacity=".3" stroke="#d9d0b0" stroke-width="2.5"/><path d="M-36 -78 C-34 -104 34 -104 36 -78 L40 -52 H-40Z" fill="#f0d28a"/><path d="M-40 -60 Q0 -50 40 -60" stroke="#F0508C" stroke-width="8" fill="none"/><ellipse cy="-50" rx="82" ry="13" fill="#f0d28a"/><path d="M-78 -48 Q0 -34 78 -48" stroke="#d9b05e" stroke-width="3" fill="none"/>
   ${brazoC("#fffdf4",-46,144,-1,q)}${brazoC("#fffdf4",46,144,1,q)}${G(0,124,`<rect x="-30" y="-18" width="60" height="54" rx="12" fill="#ffb52e"/><path d="M-30 -4 q15 8 30 0 t30 0 V-8 q0 -10 -12 -10 h-36 q-12 0 -12 10z" fill="#ffd98a"/><rect x="-26" y="-28" width="52" height="12" rx="4" fill="#e5484d"/><rect x="-20" y="2" width="40" height="22" rx="4" fill="#fff"/><text y="18" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#c97d10">MIEL</text><path d="M-22 -10 v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`)}${mano(-34,138,q)}${mano(34,138,q)}
   ${[[-88,6,1],[90,40,-1],[78,-84,1]].map(([x,y,s],i)=>`<g class="av-abeja" style="animation-delay:-${i*.8}s">${G(x,y,`<ellipse cx="-3" cy="-11" rx="6" ry="9" fill="#e4f5ff" opacity=".95" transform="rotate(-20)"/><ellipse cx="6" cy="-10" rx="5" ry="8" fill="#e4f5ff" opacity=".95" transform="rotate(20)"/><ellipse rx="14" ry="10" fill="#ffc933"/><path d="M-3 -9.5 V9.5 M4 -9 V9" stroke="#1e1528" stroke-width="4"/><circle cx="-9" cy="-2" r="1.9" fill="#1e1528"/><path d="M14 0 l6 0" stroke="#1e1528" stroke-width="3"/>`,`scale(${s*1.15} 1.15)`)}</g>`).join("")}`},
 churros:{q:"Achi",txt:"Chocolate con churros 🍫",bg:"#f7e4d4",
   front:q=>`${camiseta("#b84a6b",`<path d="M-26 114 Q0 140 26 114" stroke="#ffd3e2" stroke-width="8" fill="none"/>`)}${brazoC("#b84a6b",-54,142,-1,q)}
   ${G(-22,126,`<path d="M-31 -14 H31 L26 26 Q0 34 -26 26Z" fill="#fff"/><path d="M30 -8 q20 0 16 15 q-4 12 -20 9" stroke="#fff" stroke-width="7" fill="none"/><ellipse cy="-14" rx="31" ry="10" fill="#f1e8f5"/><ellipse cy="-14" rx="26" ry="7.5" fill="#4a2517"/><path d="M-12 -15 q8 -4 16 0" stroke="#7d4a33" stroke-width="3" fill="none" stroke-linecap="round"/>${corazonP(0,10,.9,"#F0508C")}`)}${mano(-55,134,q)}${vaho(-46,96)}
   <g class="av-moja">${brazoC("#b84a6b",64,70,1,q)}<path d="M72 56 L20 94" stroke="#b8772f" stroke-width="18" stroke-linecap="round"/><path d="M72 56 L20 94" stroke="#e3a452" stroke-width="13" stroke-linecap="round"/><path d="M68 54 L22 88 M73 61 L27 95" stroke="#c98435" stroke-width="2.2"/><path d="M34 84 L18 95" stroke="#4a2517" stroke-width="18" stroke-linecap="round"/><g fill="#fff"><circle cx="54" cy="66" r="1.7"/><circle cx="47" cy="77" r="1.7"/><circle cx="62" cy="67" r="1.7"/></g>${mano(66,66,q)}</g>`},
 piano:{q:"Achi",txt:"Achi al piano 🎹",bg:"#ece6ff",anim:"mece",
   front:q=>`${camiseta("#1e1528",`<path d="M-26 112 L0 168 L26 112Z" fill="#fff"/><path d="M-28 110 L-2 172 L-34 158Z M28 110 L2 172 L34 158Z" fill="#3a3158"/>`)}<path d="M0 102 L-16 94 V111Z M0 102 L16 94 V111Z" fill="#F0508C"/><circle cy="102" r="4" fill="#c23a72"/>
   ${G(0,132,`<path d="M-92 -8 H92 V40 H-92Z" fill="#F0508C"/><rect x="-86" y="-2" width="172" height="40" fill="#fff"/>${Array.from({length:12},(_,i)=>`<path d="M${-86+(i+1)*13.2} -2 V38" stroke="#d6cfe3" stroke-width="1.6"/>`).join("")}${[0,1,3,4,5,7,8,10,11].map(i=>`<rect x="${-86+(i+1)*13.2-4}" y="-2" width="8" height="21" rx="1.5" fill="#1e1528"/>`).join("")}<path d="M-92 -8 H92" stroke="#ff9dbd" stroke-width="5"/>`)}
   <g class="av-tecA">${brazoC("#1e1528",-46,136,-1,q)}</g><g class="av-tecB">${brazoC("#1e1528",46,136,1,q)}</g>${notas}`},
 cupcakes:{q:"Achi",txt:"Achi decora cupcakes 🧁",bg:"#ffeef6",
   front:q=>`${camiseta("#bfe6ff",`<path d="M-40 122 H40 L56 236 H-56Z" fill="#fff"/><path d="M-40 124 L-28 108 M40 124 L28 108" stroke="#fff" stroke-width="9"/>${[[-20,150],[16,166],[-8,196],[30,200]].map(([x,y])=>corazonP(x,y,.6,"#ff9dbd")).join("")}`)}
   ${brazoC("#bfe6ff",-48,152,-1,q)}${G(-20,134,`<path d="M-29 0 H29 L21 34 H-21Z" fill="#7C5CFF"/><path d="M-19 2 l4 30 M-6 2 l2 30 M7 2 l-1 30 M20 2 l-4 30" stroke="#a995f0" stroke-width="3.5"/><path d="M-33 2 C-38 -14 -22 -16 -22 -16 C-22 -30 -10 -30 -8 -30 C-6 -42 8 -42 8 -30 C22 -30 22 -16 22 -16 C38 -14 34 2 30 4 Q0 12 -33 2Z" fill="#ff9dbd"/><path d="M-22 -14 Q0 -4 22 -15 M-9 -29 Q2 -23 10 -29" stroke="#ff7fa6" stroke-width="3" fill="none" stroke-linecap="round"/>${[[-18,-6,"#ffd36b"],[-4,-18,"#8ffcff"],[12,-8,"#fff"],[20,-3,"#ffd36b"],[-26,0,"#fff"],[2,-5,"#7C5CFF"]].map(([x,y,c],i)=>`<rect x="${x}" y="${y}" width="6" height="2.8" rx="1.4" fill="${c}" transform="rotate(${i*50} ${x} ${y})"/>`).join("")}`)}
   <g class="av-manga">${brazoC("#bfe6ff",70,64,1,q)}<path d="M54 34 Q76 28 86 46 L30 88 L20 86 L22 77Z" fill="#fff" stroke="#e6d6e6" stroke-width="2"/><path d="M50 50 L30 78 L38 80 L64 60Z" fill="#ffc2d6"/><path d="M30 78 L18 91 L31 88Z" fill="#9aa2b3"/>${mano(66,56,q)}<path d="M58 50 q8 -4 14 2" stroke="#e2b293" stroke-width="2.5" fill="none"/></g>`},
 cometa:{q:"Achi",txt:"Achi vuela su cometa 🪁",bg:"#c9ebff",
   front:q=>`${camiseta("#ff9f6b",`<path d="M-76 150 H76" stroke="#fff" stroke-width="12"/>`)}${brazoC("#ff9f6b",-36,140,-1,q)}
   <path class="av-hilo" d="M66 76 Q104 26 77 -47" stroke="#fff" stroke-width="2.5" fill="none"/><g class="av-cometa">${G(88,-86,`<path d="M0 -36 L27 -4 L0 40 L-27 -4Z" fill="#F0508C"/><path d="M0 -36 L27 -4 H0Z M0 40 L-27 -4 H0Z" fill="#7C5CFF"/><path d="M0 -36 V40 M-27 -4 H27" stroke="#fff" stroke-width="2.5"/><path d="M0 40 q-14 12 -4 24 t-6 24" stroke="#ffd36b" stroke-width="3" fill="none"/>${[[-7,54],[-5,74]].map(([x,y],i)=>`<path d="M${x} ${y} l-10 -5 v10z M${x} ${y} l10 -5 v10z" fill="${i?"#5ad1a0":"#ffd36b"}"/>`).join("")}`,"rotate(18)")}</g>
   ${brazoC("#ff9f6b",66,80,1,q)}<rect x="52" y="68" width="28" height="13" rx="5" fill="#ffd36b" transform="rotate(-18 66 74)"/>${mano(66,82,q)}`},
 pesca:{q:"Achi",txt:"¡Achi ha pescado algo! 🎣",bg:"#cfeef0",tapada:true,
   front:q=>`${camiseta("#5c8a5a",`<path d="M-77 136 C-60 118 -46 114 -30 110 L-22 236 H-64 C-74 196 -84 150 -77 136Z M77 136 C60 118 46 114 30 110 L22 236 H64 C74 196 84 150 77 136Z" fill="#d9b98a"/><rect x="-60" y="164" width="28" height="24" rx="4" fill="#c09c68"/><rect x="32" y="164" width="28" height="24" rx="4" fill="#c09c68"/>`)}
   <path d="M-46 -52 C-48 -98 48 -98 46 -52Z" fill="#5c8a5a"/><path d="M-48 -58 Q0 -44 48 -58 L74 -30 Q0 -8 -74 -30Z" fill="#6fa36c"/><path d="M-47 -58 Q0 -44 47 -58" stroke="#ffd36b" stroke-width="6" fill="none"/>
   <g class="av-cana">${brazoC("#d9b98a",48,124,1,q)}${brazoC("#d9b98a",20,146,-1,q)}<path d="M14 158 L96 -76" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M68 4 L98 -84" stroke="#c98a4a" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="112" r="10" fill="#c3c9d6" stroke="#8990a8" stroke-width="3"/>${mano(38,132,q)}${mano(20,148,q)}</g>
   <path d="M98 -84 Q-10 -128 -88 -30" stroke="#fff" stroke-width="2" fill="none"/><g class="av-pezc">${G(-88,8,`<path d="M0 -38 C22 -24 22 8 0 24 C-22 8 -22 -24 0 -38Z" fill="#ff9447"/><path d="M0 20 L-16 40 Q0 32 16 40Z" fill="#ff7a3d"/><path d="M-15 -14 Q0 -6 15 -14 M-17 2 Q0 10 17 2" stroke="#fff" stroke-width="5" fill="none"/><circle cx="-6" cy="-23" r="4.5" fill="#fff"/><circle cx="-6" cy="-23" r="2.2" fill="#1e1528"/><circle cx="7" cy="-23" r="4.5" fill="#fff"/><circle cx="7" cy="-23" r="2.2" fill="#1e1528"/>`)}</g>
   <g class="av-gotas" fill="#5cb8f5">${[[-100,54],[-78,52],[-90,60]].map(([x,y])=>`<path d="M${x} ${y} q5 8 0 11 q-5 -3 0 -11z"/>`).join("")}</g>`},
 loro:{q:"Achi",txt:"Achi y el loro cotilla 🦜",bg:"#d9f3dd",
   front:q=>`${camiseta("#fff",`${[[-46,150],[34,142],[-10,184],[46,196],[-40,212]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*40})"><path d="M0 0 C-16 -6 -18 -22 -14 -26 C-4 -22 2 -12 0 0Z M0 0 C16 -6 18 -22 14 -26 C4 -22 -2 -12 0 0Z" fill="${i%2?"#F0508C":"#5ad1a0"}"/></g>`).join("")}`)}${brazoC("#fff",-42,146,-1,q)}
   ${brazoC("#fff",78,92,1,q)}<g class="av-loro">${G(80,44,`<path d="M10 22 L22 66 L8 60 L4 26Z" fill="#3f6fd8"/><path d="M4 24 L10 62 L-2 56Z" fill="#ffd36b"/><path d="M-18 -10 C-22 -40 20 -44 22 -12 C26 14 16 38 2 38 C-14 38 -16 12 -18 -10Z" fill="#e5383b"/><path d="M8 -4 C26 0 28 24 14 38 C4 28 2 10 8 -4Z" fill="#3f6fd8"/><path d="M10 4 C20 6 22 16 16 24 C9 18 8 12 10 4Z" fill="#ffd36b"/><ellipse cx="-8" cy="-18" rx="9.5" ry="10" fill="#fff"/><circle cx="-8" cy="-19" r="4" fill="#1e1528"/><circle cx="-6.5" cy="-20.5" r="1.4" fill="#fff"/><path d="M-17 -16 C-32 -18 -32 0 -24 4 C-22 -4 -18 -6 -14 -7Z" fill="#ffb52e"/><path d="M-8 38 v7 M4 38 v7" stroke="#8a8f9c" stroke-width="4" stroke-linecap="round"/>`)}</g>
   <g class="av-bla">${G(62,-66,`<path d="M-32 -20 H34 a12 12 0 0 1 12 12 v10 a12 12 0 0 1 -12 12 H22 l-4 13 l-11 -13 H-32 a12 12 0 0 1 -12 -12 v-10 a12 12 0 0 1 12 -12z" fill="#fff" stroke="#e2dbf0" stroke-width="2"/><text x="1" y="4" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="17" fill="#1e1528">¡guapa!</text>`)}</g>`},
 manitas:{q:"Achi",txt:"Achi la manitas 🔨",bg:"#ffeccb",tapada:true,
   front:q=>`${camiseta("#e9e4f2",`<path d="M-42 126 H42 L58 236 H-58Z" fill="#3f6fb5"/><path d="M-42 128 L-34 108 M42 128 L34 108" stroke="#3f6fb5" stroke-width="12"/><circle cx="-38" cy="132" r="4.5" fill="#ffd36b"/><circle cx="38" cy="132" r="4.5" fill="#ffd36b"/>`)}
   <path d="M-56 -34 C-62 -90 -32 -102 0 -102 C32 -102 62 -90 56 -34Z" fill="#ffc933"/><path d="M-14 -101 H14 V-42 H-14Z" fill="#ffdb70"/><path d="M-68 -34 Q0 -54 68 -34 Q66 -24 56 -26 Q0 -40 -56 -26 Q-66 -24 -68 -34Z" fill="#f0b01e"/>
   ${G(12,142,`<rect x="-62" y="-10" width="124" height="22" rx="4" fill="#d99a5a"/><path d="M-52 -3 h40 M-4 4 h50 M20 -4 h26" stroke="#b5743a" stroke-width="2.5" stroke-linecap="round"/><path d="M-4 -10 v-20 M-10 -31 h12" stroke="#8990a8" stroke-width="5" stroke-linecap="round"/>`)}${brazoC("#e9e4f2",-34,132,-1,q)}
   <g class="av-martillo">${brazoC("#e9e4f2",78,64,1,q)}<path d="M88 74 L36 42" stroke="#c98a4a" stroke-width="9" stroke-linecap="round"/>${G(33,40,`<path d="M-9 -23 H9 V20 Q0 25 -9 20Z" fill="#8990a8"/><rect x="-11" y="12" width="22" height="13" rx="3" fill="#6b7288"/>`,"rotate(-4)")}${mano(78,67,q)}</g>
   <g class="av-pum">${chispa(28,98,"#ffd36b",1.1)}${chispa(-14,96,"#ff9f2e",.9)}</g>`},
 malabares:{q:"Achi",txt:"Achi malabarista 🤹‍♀️",bg:"#fff0f5",tapada:true,
   front:q=>`${camiseta("#fff",`${[-62,-34,-6,22,50].map((x,i)=>`<path d="M${x} ${Math.abs(x)>40?128:110} V236" stroke="${i%2?"#7C5CFF":"#F0508C"}" stroke-width="13"/>`).join("")}`)}<path d="M-38 92 Q-30 114 -19 98 Q-10 118 0 100 Q10 118 19 98 Q30 114 38 92 Q0 82 -38 92Z" fill="#ffd36b"/>
   <path d="M-46 -52 L-68 -88 L-24 -74 L0 -114 L24 -74 L68 -88 L46 -52 Q0 -70 -46 -52Z" fill="#7C5CFF"/><path d="M-24 -74 L0 -114 L24 -74 L14 -61 Q0 -64 -14 -61Z" fill="#F0508C"/>${[[-68,-88],[0,-114],[68,-88]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#ffd36b"/>`).join("")}<circle cx="0" cy="22" r="9" fill="#e5383b"/><circle cx="-3" cy="19" r="2.6" fill="#fff" opacity=".8"/>
   <g class="av-malA">${brazoC("#fff",-82,82,-1,q)}</g><g class="av-malB">${brazoC("#fff",82,82,1,q)}</g>
   ${["#e5383b","#5ad1a0","#ffb52e","#5cb8f5"].map((c,i)=>`<g class="av-bolam" style="animation-delay:-${i*.6}s"><circle r="12" fill="${c}"/><path d="M-6 -4 q2 -4 6 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join("")}`},
 sandia:{q:"Achi",txt:"Achi y su sandía 🍉",bg:"#e2f7e6",
   front:q=>`${tirantes(q,"#5cb8f5","#fff",`${[170,196,222].map(y=>`<path d="M-74 ${y} H74" stroke="#fff" stroke-width="6"/>`).join("")}`)}
   <g class="av-muerde">${brazoT(q,-54,96,-1)}${brazoT(q,54,96,1)}${G(0,78,`<path d="M-70 -14 A70 62 0 0 0 70 -14Z" fill="#3f9a4e"/><path d="M-62 -14 A62 53 0 0 0 62 -14Z" fill="#dff5c4"/><path d="M-56 -14 A56 46 0 0 0 56 -14Z" fill="#ff5a6e"/><path d="M-20 -15 a10 10 0 0 0 20 0 a10 10 0 0 0 20 0z" fill="${P.aPiel}"/>${[[-38,-4],[-22,8],[-4,12],[14,14],[32,0],[-8,24],[42,-7]].map(([x,y])=>`<path d="M${x} ${y-4} q4 5 0 8 q-4 -3 0 -8z" fill="#1e1528"/>`).join("")}`)}${mano(-60,92,q)}${mano(60,92,q)}</g>
   ${solGafas.replace('<g>','<g transform="translate(0 -62) scale(.8)">')}`}
});
DE.Vale.push("sushi","boxeo","maga","bateria","pirata","globos","cazuela","detective","espuma","heroina");
DE.Achi.push("apicultora","churros","piano","cupcakes","cometa","pesca","loro","manitas","malabares","sandia");
["boxeo","maga","pirata","detective","espuma","heroina","apicultora","pesca","manitas","malabares"].forEach(a=>TAPADA.add(a));
["boxeo","pirata","detective","espuma","heroina"].forEach(a=>SIN_GAFAS.add(a));
const cssMas2=`
.av-pica,.av-golA,.av-golB,.av-varita,.av-palA,.av-palB,.av-plato,.av-catalejo,.av-tesoro,.av-globos,.av-cuchara,.av-lupa,.av-frota,.av-pato,.av-vuelo,.av-conejo,.av-tecA,.av-tecB,.av-manga,.av-cometa,.av-cana,.av-pezc,.av-loro,.av-martillo,.av-malA,.av-malB,.av-abeja{transform-box:view-box;animation:av-uno 2.4s ease-in-out infinite}
.av-pica{--t:translate(-6px,-8px)}.av-golA{--t:translate(14px,-22px) scale(1.08);animation-duration:1.1s}.av-golB{--t:translate(-14px,-22px) scale(1.08);animation-duration:1.1s;animation-delay:-.55s}
.av-varita{--t:rotate(-10deg);transform-origin:70px 80px;animation-duration:1.6s}.av-conejo{--t:translateY(17px);animation-duration:3.2s}
.av-palA{--t:rotate(-13deg);transform-origin:-76px 92px;animation-duration:.45s}.av-palB{--t:rotate(13deg);transform-origin:74px 68px;animation-duration:.45s;animation-delay:-.22s}.av-plato{--t:rotate(5deg);transform-origin:88px 94px;animation-duration:.45s}
.av-catalejo{--t:rotate(-6deg);transform-origin:-55px 108px;animation-duration:3.4s}.av-tesoro{--t:translateY(-4px)}.av-globos{--t:rotate(5deg);transform-origin:80px 74px;animation-duration:3.2s}
.av-cuchara{--t:translate(-9px,-10px)}.av-lupa{--t:translate(-7px,5px);animation-duration:3s}.av-frota{--t:translate(6px,-12px);animation-duration:1s}.av-pato{--t:rotate(9deg) translateY(-4px);transform-origin:-52px 130px;animation-duration:1.8s}
.av-vuelo{--t:translateY(-9px);animation-duration:1.6s}.av-capa{transform-box:view-box;transform-origin:0 96px;animation:av-capa 1.1s ease-in-out infinite alternate}@keyframes av-capa{from{transform:skewX(-3deg)}to{transform:skewX(4deg) scaleX(1.05)}}
.av-tecA{--t:translate(17px,-5px);animation-duration:.9s}.av-tecB{--t:translate(-15px,-6px);animation-duration:1.1s}.av-manga{--t:translate(-7px,5px);animation-duration:1.6s}
.av-cometa{--t:translate(-9px,8px) rotate(-5deg);transform-origin:88px -50px;animation-duration:2.8s}.av-hilo{animation:av-hilo 2.8s ease-in-out infinite;transform-box:view-box;transform-origin:66px 76px}@keyframes av-hilo{50%{transform:rotate(-3deg)}}
.av-cana{--t:rotate(-3deg);transform-origin:20px 150px;animation-duration:1.2s}.av-pezc{--t:rotate(14deg);transform-origin:-88px -30px;animation-duration:.6s}
.av-loro{--t:rotate(-7deg);transform-origin:80px 88px;animation-duration:1.2s}.av-bla{transform-box:fill-box;transform-origin:70% 100%;animation:av-bla 3.6s ease-in-out infinite}@keyframes av-bla{0%,10%,92%,100%{opacity:0;transform:scale(.6)}20%,84%{opacity:1;transform:none}}
.av-martillo{--t:rotate(-24deg) translate(0,6px);transform-origin:84px 74px;animation-duration:.8s}.av-pum{animation:av-pum .8s steps(1) infinite}@keyframes av-pum{0%{opacity:0}40%{opacity:1}70%{opacity:0}}
.av-malA{--t:translateY(-13px);animation-duration:1.2s}.av-malB{--t:translateY(-13px);animation-duration:1.2s;animation-delay:-.6s}.av-bolam{animation:av-bolam 2.4s linear infinite}
@keyframes av-bolam{0%,100%{transform:translate(-84px,58px)}8%{transform:translate(-86px,4px)}20%{transform:translate(-62px,-84px)}32%{transform:translate(0,-134px)}44%{transform:translate(62px,-84px)}56%{transform:translate(86px,4px)}64%{transform:translate(84px,58px)}82%{transform:translate(0,112px)}}
.av-abeja{--t:translate(-9px,-12px);animation-duration:1.7s}.av-suben2 circle{animation:av-suben 3.4s ease-in infinite}.av-suben2 circle:nth-child(2){animation-delay:.9s}.av-suben2 circle:nth-child(3){animation-delay:1.7s}.av-suben2 circle:nth-child(4){animation-delay:2.5s}
`;
let actual={Vale:null,Achi:null}, gafas=false;
function elegir(q,auto){const F=fiestaHoy();if(F&&(actual[q]!=="fiesta"||(auto&&Math.random()<.7))){actual[q]="fiesta";if(q==="Vale")gafas=false;return "fiesta"}const l=DE[q];let n;do{n=l[Math.floor(Math.random()*l.length)]}while(l.length>1&&n===actual[q]);actual[q]=n;if(q==="Vale")gafas=n==="sudadera"?true:(n==="barco"||n==="capucha"||n==="huasa"||SIN_GAFAS.has(n))?false:["leer","ordenador"].includes(n)?Math.random()<.8:Math.random()<.4;return n}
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
const st=document.createElement("style");st.textContent=css.replace("@media (prefers-reduced-motion:reduce){.vivo *",()=>cssMas+cssMas2+"@media (prefers-reduced-motion:reduce){.vivo *");document.head.appendChild(st);

function escena(q){
  const F=actual[q]==="fiesta"?fiestaHoy():null, a=(F&&actFiesta(F,q))||ACT[actual[q]==="fiesta"?DE[q][0]:actual[q]], animo=((S.animo||{})[hoy()]||{})[q], exp=animo&&animo.v<=1?"triste":(animo&&animo.v===2?"normal":"feliz");
  const modelo=q==="Vale"?vale(exp,gafas,actual[q]==="capucha"||!!a.sinPelo):achi(exp);
  const flota=actual[q]==="bucear"?' class="flota"':"";
  return `<div class="esc" onclick="cambiarActividad('${q}')"><svg viewBox="-120 -110 240 320">
    <defs><linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset=".45" stop-color="#bfe6f5"/><stop offset="1" stop-color="#3aa0d8"/></linearGradient><linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd6ff"/><stop offset="1" stop-color="#1e88c8"/></linearGradient></defs>
    <rect x="-120" y="-110" width="240" height="330" fill="${a.bg}"/>${a.back||""}
    <g${flota}><g class="${a.anim||""}"><g class="cuerpo">${modelo}${!fiestaHoy()&&!TAPADA.has(actual[q])?accesorio(puestoDe(q),q):""}${a.front(q)}</g></g></g></svg><div class="lbl">${a.txt}</div></div>`;
}
window.modeloSVG=(q,exp="feliz")=>(q==="Vale"?vale(exp,false):achi(exp))+ropaSVG(q)+accesorio(fiestaHoy()||puestoDe(q),q);
window.parejaSVG=function(){return `<div class="vivo" id="pareja">${escena("Vale")}${escena("Achi")}</div>`};
window.ponerActividad=(q,a,g)=>{actual[q]=a;if(g!==undefined)gafas=g};
window.cambiarActividad=function(q){elegir(q);if(typeof pintar==="function")pintar()};
/* con la app abierta, cada minuto cambian de escena (solo se repinta la pareja, sin tocar lo demás) */
setInterval(()=>{const p=document.getElementById("pareja");if(!p||document.hidden||document.querySelector("dialog[open]"))return;
  elegir("Vale",1);elegir("Achi",1);const t=document.createElement("div");t.innerHTML=window.parejaSVG();
  p.classList.add("cambia");setTimeout(()=>{const q=document.getElementById("pareja");if(q){q.innerHTML=t.firstElementChild.innerHTML;q.classList.remove("cambia")}},380)},window.VACHI_CAMBIO_MS||60000);
window.celebrarPareja=function(){const p=document.getElementById("pareja");if(!p)return;p.classList.remove("fiesta");void p.offsetWidth;p.classList.add("fiesta");setTimeout(()=>p.classList.remove("fiesta"),2000)};
})();
