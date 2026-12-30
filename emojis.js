/* =====================================================================
   Vachi · Emojis de la nevera
   - Reconoce cientos de alimentos por su nombre (también chilenos e
     israelíes) y elige el emoji solo.
   - Selector con más de 150 emojis de comida para elegirlo a mano.
   Se carga después de nevera3d.js y antes del script principal.
   ===================================================================== */
(function(){
const norm = s => " "+String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim()+" ";

/* emoji: palabras (sin tildes). Las frases más largas ganan a las cortas. */
const DIC = {
 "🥛":"leche|leche entera|leche descremada|leche semi|leche sin lactosa|lactosa|kefir|leche de avena|leche de almendra|leche de soja|bebida vegetal|cuajada|leche condensada|leche evaporada",
 "🥥":"coco|leche de coco|crema de coco|coco rallado",
 "🍶":"yogur|yogurt|yoghurt|skyr|actimel|danone|yogur griego|leben|lebenia",
 "🥚":"huevo|huevos|clara|claras|yema",
 "🧀":"queso|quesillo|mozzarella|mozarella|parmesano|cheddar|gouda|edam|manchego|feta|brie|camembert|ricotta|mascarpone|queso crema|philadelphia|requeson|queso fresco|queso rallado|queso mantecoso|queso de cabra|cottage|gvina|tzfatit|bulgarit|labneh|labane|halloumi",
 "🧈":"mantequilla|margarina|manteca|ghee",
 "🍦":"crema|nata|crema de leche|nata montada|chantilly|crema batida",
 "🥓":"bacon|tocino|panceta|beicon",
 "🍖":"jamon|jamon serrano|jamon cocido|pavo|fiambre|embutido|mortadela|pastrami|lomo embuchado|cecina",
 "🌭":"salchicha|vienesa|hot dog|frankfurt|longaniza|chorizo|salame|salami|fuet|morcilla|prieta|butifarra|kabanos|merguez",
 "🍗":"pollo|pechuga|muslo|trutro|alita|alitas|ala de pollo|nuggets|pavo entero|schnitzel|shnitzel",
 "🥩":"carne|filete|bistec|res|vacuno|ternera|cerdo|chuleta|costilla|lomo|lomo liso|lomo vetado|entraña|asado|plateada|posta|osobuco|cordero|carne molida|carne picada|molida|picada|hamburguesa|churrasco|sobrecostilla|abastero|punta de ganso|tapapecho|pulpa|solomillo|secreto|presa|kebab|shawarma|kufta|kofta",
 "🍣":"pescado|salmon|atun|merluza|reineta|congrio|corvina|bacalao|lenguado|trucha|sardina|anchoa|boqueron|jurel|caballa|dorada|lubina|tilapia|pez espada|palometa|panga|ceviche",
 "🍤":"gamba|gambas|camaron|camarones|langostino|langostinos|marisco|mariscos",
 "🍤 ":"calamar|calamares|pulpo|sepia|chipiron",
 "🍤  ":"cangrejo|jaiba|centolla|surimi|palito de cangrejo|kanikama",
 "🦪":"ostra|ostion|almeja|almejas|chorito|choritos|mejillon|mejillones|macha|machas|pure de mariscos|navaja|loco|locos|erizo",
 "🍙":"sushi|sashimi|nigiri|maki|handroll|onigiri|bola de arroz",
 "🍎":"manzana|manzanas|manzana roja|fruta|frutas",
 "🍏":"manzana verde|granny smith",
 "🍐":"pera|peras|membrillo",
 "🍌":"platano|platanos|banana|bananas|banano",
 "🍊":"naranja|naranjas|mandarina|mandarinas|clementina|pomelo|toronja",
 "🍋":"limon|limones|lima|limas|limon de pica",
 "🍇":"uva|uvas|pasas|uva pasa",
 "🍓":"fresa|fresas|frutilla|frutillas",
 "🫐":"arandano|arandanos|mora|moras|frambuesa|frambuesas|frutos rojos|frutos del bosque|grosella|maqui|murta|calafate",
 "🍒":"cereza|cerezas|guinda|guindas",
 "🍑":"durazno|duraznos|melocoton|melocotones|nectarin|nectarina|damasco|albaricoque|huesillo|huesillos",
 "🥭":"mango|mangos|papaya|papayas|maracuya|lucuma|chirimoya|guayaba|caqui|kaki",
 "🍍":"pina|anana",
 "🍉":"sandia|sandias",
 "🍈":"melon|melones|melon tuna",
 "🥝":"kiwi|kiwis",
 "🫒":"aceituna|aceitunas|oliva|olivas|olivo",
 "🥑":"palta|paltas|aguacate|aguacates|guacamole",
 "🍅":"tomate|tomates|tomate cherry|cherry|tomate triturado|tomate frito|passata|pure de tomate|concentrado de tomate|salsa de tomate",
 "🍆":"berenjena|berenjenas",
 "🥕":"zanahoria|zanahorias",
 "🌽":"choclo|maiz|mazorca|elote|palomitas|cabritas|pop corn|popcorn|humita|humitas|pastelera",
 "🌶️":"aji|ajies|chile|chiles|guindilla|jalapeno|merken|cacho de cabra|aji de color|pimenton|paprika|harissa|zhug|schug|sriracha|tabasco|aji verde|rocoto|pasta de aji",
 "🫑":"pimiento|pimientos|pimenton rojo|pimenton verde|morron|pimiento rojo|pimiento verde",
 "🥒":"pepino|pepinos|pepinillo|pepinillos|calabacin|calabacines|zapallo italiano|zucchini",
 "🥬":"lechuga|lechugas|espinaca|espinacas|acelga|acelgas|kale|col rizada|rucula|ruca|canonigo|canonigos|berro|berros|ensalada|mezcla de hojas|repollo|col|lombarda|bok choy|endivia|escarola",
 "🥦":"brocoli|brocolis|coliflor|romanesco|coles de bruselas|repollito",
 "🧄":"ajo|ajos|ajo en polvo",
 "🧅":"cebolla|cebollas|cebolla morada|cebollin|cebolleta|puerro|puerros|chalota|cebollino|cebolla de verdeo",
 "🥔":"papa|papas|patata|patatas|papas fritas congeladas|camote|batata|boniato|yuca|mandioca",
 "🍠":"camote asado|batata asada",
 "🍄":"champinon|champinones|champiñon|seta|setas|hongo|hongos|portobello|shiitake|girgola",
 "🫛":"arveja|arvejas|guisante|guisantes|poroto verde|porotos verdes|judia verde|judias verdes|vainita|haba|habas|edamame",
 "🫘":"poroto|porotos|frijol|frijoles|alubia|alubias|judia|judias|lenteja|lentejas|garbanzo|garbanzos|legumbre|legumbres|soja|fabes",
 "🥜":"mani|cacahuete|cacahuetes|crema de mani|mantequilla de mani|frutos secos|nuez|nueces|almendra|almendras|avellana|avellanas|pistacho|pistachos|anacardo|anacardos|castana|castanas|pinon|pinones|semillas|chia|linaza|sesamo|pepitas|maravilla",
 "🫚":"jengibre|curcuma|raiz",
 "🌿":"albahaca|perejil|cilantro|menta|hierbabuena|oregano|romero|tomillo|laurel|eneldo|hierbas|zaatar|za atar|ciboulette|salvia|estragon|apio|hinojo|alcachofa|esparrago|esparragos|cardo",
 "🧂":"sal|sal gruesa|sal de mar|pimienta|especias|comino|canela|nuez moscada|clavo|curry|garam masala|baharat|condimento|caldo en cubo|cubito|avecrem|sazonador|ajinomoto|levadura|polvo de hornear|bicarbonato|gelatina|maicena|fecula",
 "🌾":"harina|harina integral|harina de maiz|harina pan|semola|salvado|trigo|mote|bulgur|cuscus|ptitim|quinoa|quinua|avena|cebada|centeno|polenta|chuchoca",
 "🍞":"pan|marraqueta|hallulla|pan de molde|pan integral|baguette|barra de pan|pan blanco|pan amasado|dobladita|colisa|pan frica|ciabatta|jala|challah|tostadas|pan rallado|biscote",
 "🥖":"baguette|barra|pan frances|flauta",
 "🥐":"croissant|cruasan|medialuna|medialunas|bollo|bolleria|napolitana|rugelach|burekas|bourekas|boreka|hojaldre|masa de hojaldre",
 "🥯":"bagel|bagels|beigele|roscon",
 "🫓":"pita|pitas|lafa|pan arabe|tortilla de trigo|tortillas de trigo|tortilla mexicana|wrap|wraps|tortilla|tortillas|malawach|jachnun|arepa|arepas|naan|chapati|pan plano|masa de empanada|masas de empanada|tapa de empanada",
 "🥞":"panqueque|panqueques|pancake|pancakes|crepe|crepes|tortitas|waffle|gofre",
 "🧇":"waffle|waffles|gofres",
 "🍝":"pasta|fideo|fideos|espagueti|espaguetis|spaghetti|tallarin|tallarines|macarron|macarrones|penne|lasana|canelones|noquis|gnocchi|ravioles|raviolis|tortellini|corbatas|espirales|cabello de angel",
 "🍜":"ramen|fideos instantaneos|maruchan|udon|soba|fideo de arroz|sopa instantanea",
 "🍚":"arroz|arroz blanco|arroz integral|arroz basmati|arroz jazmin|arroz bomba|risotto|arroz grano largo",
 "🍛":"curry|dal|majadra|mujadara|arroz con pollo",
 "🍲":"sopa|sopas|caldo|crema de verduras|guiso|estofado|cazuela|charquican|porotos con riendas|lentejas guisadas|cocido|fabada|consome|ajiaco",
 "🥘":"paella|paella congelada|pisto|shakshuka|matbucha|chraime",
 "🍕":"pizza|pizzas|masa de pizza",
 "🍔":"hamburguesas|burger",
 "🍟":"papas fritas|patatas fritas|papitas|chips|lays|pringles|ramitas|snack",
 "🥟":"empanada|empanadas|dumpling|gyoza|gyozas|ravioli chino|wonton|pierogi|kubbe|kibbeh|kube",
 "🌮":"taco|tacos",
 "🌯":"burrito|burritos|fajita|fajitas|durum",
 "🥙":"falafel|sabich|pita rellena|kebab en pan|hummus|humus|baba ganush|babaganoush",
 "🧆":"falafel|croquetas|croqueta|albondiga|albondigas|kofte",
 "🥗":"ensalada preparada|ensalada cesar|tabule|tabbouleh|ensalada israeli|ensalada chilena|ensaladilla",
 "🥪":"sandwich|sandwiches|sanguche|sanguchito|bocadillo|bocata|emparedado|tostado",
 "🍳":"huevo frito|tortilla de patatas|tortilla espanola|omelette|revuelto",
 "🍱":"sobras|tupper|tuper|taper|comida|preparado|plato preparado|almuerzo|vianda|lunch|bento",
 "🥫":"lata|latas|conserva|conservas|enlatado|atun en lata|sardinas en lata|choclo en lata|garbanzos en lata|salsa|ketchup|katchup|mayonesa|mostaza|salsa de soja|soja salsa|salsa bbq|barbacoa|pesto|salsa golf|salsa verde|salsa blanca|bechamel|vinagreta|aderezo|chimichurri|pebre|amba",
 "🫙":"tahini|tahina|tehina|pasta de sesamo|frasco|bote|tarro|encurtido|encurtidos|chucrut|kimchi|alcaparras|mermelada|confitura|dulce de membrillo|manjar|dulce de leche|nutella|crema de cacao|silan|miel de datil|pickles",
 "🍯":"miel|miel de abeja|sirope|jarabe|almibar|chancaca|melaza|agave|stevia|azucar|azucar flor|azucar rubia|panela|edulcorante|sucralosa",
 "🫗":"aceite|aceite de oliva|aceite vegetal|aceite de girasol|aceite de maravilla|vinagre|vinagre de manzana|aceto|balsamico",
 "🍫":"chocolate|chocolates|cacao|chocolatina|bombon|bombones|sahne nuss|trencito|super 8|kitkat|nutella",
 "🍪":"galleta|galletas|galletitas|oreo|triton|cookies|cookie|rosquilla|alfajor|alfajores|criollitas|soda|digestive|bamba|bissli|wafer|obleas",
 "🍰":"pastel|torta|tarta|kuchen|cheesecake|bizcocho|queque|budin|brazo de reina|tres leches|selva negra",
 "🧁":"magdalena|magdalenas|muffin|muffins|cupcake|cupcakes|cuchufli",
 "🍩":"donut|donuts|dona|donas|berlin|berlines|sufganiya|sufganiyot|churro|churros|calzones rotos|sopaipilla|sopaipillas",
 "🍮":"flan|leche asada|creme brulee|crema catalana|natillas|postre|postres|jalea|mousse|arroz con leche|semola con leche|malabi|sufle",
 "🍨":"helado|helados|sorbete|gelato|paleta|polo|cassata|mantecado",
 "🍬":"caramelo|caramelos|chicle|chicles|gomitas|gominolas|golosina|golosinas|chupeta|chupetin|halva|halvah|turron|mazapan",
 "🍿":"cabritas|palomitas|pochoclo",
 "🥨":"pretzel|pretzels|galletas saladas|crackers|tostaditas|grisines",
 "🥣":"cereal|cereales|granola|muesli|copos|corn flakes|zucaritas|chocapic|avena instantanea|porridge",
 "🧃":"jugo|jugos|zumo|zumos|nectar|nectares|jugo de naranja|caja de jugo|watts",
 "🥤":"bebida|bebidas|refresco|refrescos|coca|coca cola|cocacola|fanta|sprite|pepsi|soda|gaseosa|tonica|bilz|pap|kem|limonada|ginger ale|energetica|red bull|monster|isotonica|gatorade",
 "💧":"agua|agua mineral|agua con gas|agua sin gas|bidon|botella de agua",
 "🧊":"hielo|hielos|cubitos|congelado|congelados|congelada|congeladas",
 "☕":"cafe|cafes|cafe molido|cafe en grano|nescafe|capsulas|capsula|espresso|descafeinado|cafe instantaneo",
 "🍵":"te|tes|te verde|te negro|infusion|infusiones|manzanilla|matcha|rooibos|hierbas para te|bolsitas de te|yerba mate|mate|cedron|boldo|nana",
 "🧋":"bubble tea|te con leche|chai",
 "🍺":"cerveza|cervezas|birra|lager|ipa|stout|chela|schop|kunstmann|cristal|escudo|goldstar|maccabi",
 "🍷":"vino|vinos|vino tinto|tinto|carmenere|cabernet|merlot|malbec|syrah|pais",
 "🥂":"vino blanco|espumante|champan|champagne|cava|prosecco|rosado|sauvignon|chardonnay",
 "🥃":"pisco|ron|whisky|whiskey|vodka|tequila|gin|ginebra|licor|aguardiente|arak|fernet|jagermeister|vermut|vermouth|mezcal",
 "🍸":"coctel|coctail|cocktail|martini|piscola|piscosour|pisco sour|terremoto|mojito|aperol|spritz|cola de mono",
 "🍼":"biberon|formula|leche de formula|papilla",
 "🥡":"comida china|chaw fan|chau fan|takeaway|para llevar|delivery",
 "🍢":"brocheta|brochetas|anticucho|anticuchos|pincho|pinchos|shishlik",
 "🥧":"pie|pie de limon|quiche|pastel de choclo|pastel de papas|pastelera de choclo|tarta salada",
 "🫕":"fondue|raclette",
 "🍡":"dango|mochi",
 "🥮":"pastel de luna",
 "🦴":"hueso|huesos|caldo de huesos",
 "🧉":"mate|yerba|yerba mate|bombilla",
 "🍽️":"menu|plato"
};
const PALABRAS=[];
for(const [e,lista] of Object.entries(DIC)) for(const p of lista.split("|")) PALABRAS.push([norm(p),e.trim()]);
const GENERICAS=new Set([" congelado "," congelados "," congelada "," congeladas "," fruta "," frutas "," comida "," preparado "," plato "," menu "," salsa "," lata "," latas "," conserva "," conservas "," frasco "," bote "," tarro "," bebida "," bebidas "," snack "]);
PALABRAS.sort((a,b)=>(GENERICAS.has(a[0])-GENERICAS.has(b[0]))||b[0].length-a[0].length);
/* plural simple: "tomates" -> "tomate", "limones" -> "limon" */
const variantes=n=>{const s=new Set([n]);s.add(n.replace(/ ([a-zñ]+?)(es) /g," $1 "));s.add(n.replace(/ ([a-zñ]+?)s /g," $1 "));return[...s]};
window.EMOJIS_RECONOCIDOS=PALABRAS.length;
/* ¿es justo un alimento conocido? (para el botón ＋, atajos.js) */
const EXACTAS=new Set(PALABRAS.map(x=>x[0]));
window.esComidaExacta=s=>variantes(norm(s)).some(v=>EXACTAS.has(v));
window.emojiDe=function(nombre){
  const vs=variantes(norm(nombre));
  for(const [p,e] of PALABRAS) if(vs.some(v=>v.includes(p))) return e;
  return "🍱";
};
window.emojiProducto=i=>(i&&i.emoji)||emojiDe(i&&i.nombre);

/* ---------- Selector manual ---------- */
const GRUPOS=[
 ["Frutas","🍎🍏🍐🍊🍋🍋‍🟩🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🫒🥑"],
 ["Verduras","🥦🥬🥒🌶️🫑🌽🥕🧄🧅🥔🍠🍆🍄🍄‍🟫🫛🫘🫚🌿☘️🍀🌱🪴🍃🌾💐🌻🌸"],
 ["Carnes y pescado","🥩🍗🍖🥓🌭🍔🍤🍣🍙🍥🦪🍢🥘🍱🥙🌮🥟🍳🦴"],
 ["Lácteos y huevos","🥛🧀🧈🥚🍳🍶🍼🍦🍨🧁"],
 ["Pan y masas","🍞🥖🥐🥯🫓🥨🥞🧇🌾🍕🥪🌮🌯🥙🫔🥟🥠🥧🍘🍪"],
 ["Platos","🍝🍜🍲🥘🍛🍚🍙🍘🥗🍱🥡🍢🍡🥫🧆🫕🍿🥣🍟🍔🌭🥪🍳🥞"],
 ["Dulces","🍰🎂🧁🍩🍪🍫🍬🍭🍮🍯🍨🍧🥮🍡🍦🥧🍓🍒"],
 ["Bebidas","💧🥤🧃🧋☕🍵🧉🍺🍻🍷🥂🍾🥃🍸🍹🧊🫖🍶🥛🫗🥥"],
 ["Frutos secos y despensa","🥜🌰🫘🌾🍚🧂🫙🫗🍯🥫🧈🫒🍝🥣🧄🫚"],
 ["Cocina","🍳🥄🍴🍽️🥢🔪🫕🥘🫖☕🧑‍🍳👩‍🍳🧺🛒🧊❄️🔥♨️⏲️🌡️"],
 ["Hogar y limpieza","🧻🧼🧽🧴🪥🪒🧹🧺🪣🧷🕯️💡🔋🪫🧯🗑️🛁🚿🧦👕🪟🛏️🧸🪴"],
 ["Salud y bebé","💊🩹🌡️🧴🍼🧷🧸🩺💉🫧🪥"],
 ["Mascotas","🦴🐾🥫🧶🎾🪶"],
 ["Cocinas del mundo","🇨🇱🇮🇱🇪🇸🇮🇹🇫🇷🇬🇷🇲🇽🇺🇸🇯🇵🇰🇷🇨🇳🇹🇭🇮🇳🇻🇳🇱🇧🇹🇷🇲🇦🇵🇪🇦🇷🇧🇷🇩🇪🇬🇧🇵🇹"],
 ["Etiquetas","❤️🩷🧡💛💚🩵💙💜🤎🖤🤍⭐🌟✨🏷️📌📦🎁🆕✅⚠️🚫♻️⏰🔥❄️🧊💯🥇🔝💸🛍️"],
 ["Fiestas","🎂🎉🥳🎄🕎🎃💘🪔🕯️🎁🍾🥂🎊🎈💝🍫🌹"]
];
const RECIENTES_K="vachi-emo-recientes";
const recientes=()=>{try{return JSON.parse(localStorage.getItem(RECIENTES_K)||"[]")}catch(e){return[]}};
const TODOS=[...new Set(GRUPOS.flatMap(([,s])=>[...new Intl.Segmenter("es",{granularity:"grapheme"}).segment(s)].map(x=>x.segment)))];
window.EMOJIS_COMIDA=TODOS;

window.campoEmojiHTML=function(i){
  const e=i.emoji||emojiDe(i.nombre);
  return `<label>Emoji</label><div class="emo-campo"><button type="button" class="emo-actual" id="pEmoBtn" onclick="abrirEmojis()">${e}</button>
    <div class="grow"><b id="pEmoTxt">${i.emoji?"Elegido a mano":"Automático"}</b><small class="muted">Toca para elegir entre ${TODOS.length} emojis</small></div>
    <input type="hidden" id="pEmo" value="${i.emoji||""}"></div>
    <div class="emo-panel" id="emoPanel" hidden>
      <input type="search" class="emo-busca" placeholder="🔎 Buscar: queso, limpieza…" oninput="buscarEmoji(this.value)">
      <div class="emo-tabs">${recientes().length?`<button type="button" class="chip on" onclick="tabEmoji(-1,this)">🕘 Recientes</button>`:""}${GRUPOS.map(([g],k)=>`<button type="button" class="chip${k||recientes().length?"":" on"}" onclick="tabEmoji(${k},this)">${g}</button>`).join("")}</div>
      <div class="emo-grid" id="emoGrid"></div>
      <button type="button" class="ghost" style="width:100%" onclick="emojiAuto()">✨ Volver a automático</button>
    </div>`;
};
const grafemas=s=>[...new Intl.Segmenter("es",{granularity:"grapheme"}).segment(s)].map(x=>x.segment);
const botonesEmo=l=>l.map(e=>`<button type="button" onclick="ponerEmoji('${e}')">${e}</button>`).join("");
window.tabEmoji=function(k,b){const g=document.getElementById("emoGrid");if(!g)return;
  g.innerHTML=botonesEmo(k<0?recientes():[...new Set(grafemas(GRUPOS[k][1]))]);
  if(b){b.parentNode.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));b.classList.add("on")}};
window.buscarEmoji=function(q){const g=document.getElementById("emoGrid");if(!g)return;const n=norm(q||"").trim();if(!n){tabEmoji(recientes().length?-1:0);return}
  const r=new Set();PALABRAS.forEach(([p,e])=>{if(p.includes(n))r.add(e)});GRUPOS.forEach(([gn,es])=>{if(norm(gn).includes(n))grafemas(es).forEach(e=>r.add(e))});
  g.innerHTML=r.size?botonesEmo([...r].slice(0,80)):`<div class="muted" style="grid-column:1/-1;padding:8px">Nada con «${esc(q)}» 🤔</div>`};
window.abrirEmojis=function(){const p=document.getElementById("emoPanel");if(!p)return;p.hidden=!p.hidden;if(!p.hidden){tabEmoji(recientes().length?-1:0);p.scrollIntoView({block:"nearest",behavior:"smooth"})}};
window.ponerEmoji=function(e){try{localStorage.setItem(RECIENTES_K,JSON.stringify([e,...recientes().filter(x=>x!==e)].slice(0,24)))}catch(_){}document.getElementById("pEmo").value=e;document.getElementById("pEmoBtn").textContent=e;document.getElementById("pEmoTxt").textContent="Elegido a mano";document.getElementById("emoPanel").hidden=true};
window.emojiAuto=function(){const n=document.getElementById("pNombre");document.getElementById("pEmo").value="";document.getElementById("pEmoBtn").textContent=emojiDe(n?n.value:"");document.getElementById("pEmoTxt").textContent="Automático";document.getElementById("emoPanel").hidden=true};
/* mientras escribe el nombre, el emoji automático se actualiza */
document.addEventListener("input",e=>{if(e.target.id!=="pNombre")return;const h=document.getElementById("pEmo"),b=document.getElementById("pEmoBtn");if(h&&b&&!h.value)b.textContent=emojiDe(e.target.value)});

const st=document.createElement("style");st.textContent=`
.emo-campo{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.emo-campo .grow{display:flex;flex-direction:column}
.emo-actual{width:58px;height:58px;padding:0;font-size:2rem;background:#fff6f9;border:2px dashed #f0a6c2;box-shadow:none;border-radius:18px;color:inherit}
.emo-panel{background:#faf7fc;border-radius:18px;padding:10px;margin:8px 0}
.emo-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;scrollbar-width:none}.emo-tabs::-webkit-scrollbar{display:none}
.emo-tabs .chip{flex:0 0 auto;background:#fff;color:var(--ink);border:1.5px solid #f1ecf5;box-shadow:none;padding:6px 11px;font-size:.78rem;border-radius:999px}
.emo-tabs .chip.on{background:#1e1528;color:#fff;border-color:#1e1528}
.emo-busca{width:100%;margin-bottom:8px}
.emo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;max-height:210px;overflow-y:auto}
.emo-grid button{font-size:1.6rem;padding:6px 0;background:#fff;box-shadow:none;border-radius:12px;color:inherit;min-height:44px}
`;document.head.appendChild(st);
})();
