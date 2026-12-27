/* =====================================================================
   Vachi · Nuestro recetario
   +100 recetas (chilenas, españolas, del mundo, rápidas, desayunos y
   dulces) y las recetas propias de Vale y Achi, sincronizadas.
   "¿Qué cenamos?" usa todas y prioriza lo que hay en la nevera.
   Se carga después de cita.js y antes del script principal.
   ===================================================================== */
window.V = window.V || {};

(function(){
  const base = window.EXTRAS_INICIAL;
  window.EXTRAS_INICIAL = () => ({
    ...base(),
    recetas: [],      // propias: {id, n, e, c, t, ing:[..], pasos, de, fecha}
    recetasFav: {}    // { "nombre de receta": true|false }
  });
})();

const CATS_RECETA = [
  ["chile","🇨🇱","Chilenas"], ["espana","🇪🇸","Españolas"], ["israel","🇮🇱","Israelíes"], ["mundo","🌍","Del mundo"],
  ["rapida","⚡","Rápidas"], ["veggie","🥦","Veggie"], ["desayuno","☕","Desayunos"], ["dulce","🍰","Dulces"]
];

/* [nombre, emoji, categoría, minutos, ingredientes ("a|alternativa;b;c"), pasos, veggie?] */
const R = [
 // ---------- Chilenas ----------
 ["Pastel de choclo","🌽","chile",80,"choclo|maiz;carne;cebolla;pollo;huevo;aceituna","Sofríe cebolla con la carne picada (el pino). Pon pino, pollo, huevo y aceitunas en una fuente, cubre con choclo molido con albahaca y leche, azúcar por encima y al horno 30 min."],
 ["Porotos con riendas","🍲","chile",60,"poroto|alubia|frijol;fideo|tallarin|pasta;zapallo|calabaza;cebolla","Cuece los porotos remojados. Sofríe cebolla, pimentón y ajo, añade zapallo en cubos y los porotos. Al final los tallarines partidos hasta que estén blandos.",1],
 ["Cazuela de vacuno","🍲","chile",90,"carne|vacuno|osobuco;papa|patata;zapallo|calabaza;choclo|maiz;arroz","Hierve la carne con cebolla, zanahoria y sal 1 h. Añade papas y zapallo, luego choclo y un puñado de arroz. Sirve con cilantro."],
 ["Cazuela de pollo","🍲","chile",60,"pollo;papa|patata;zapallo|calabaza;choclo|maiz;arroz","Dora el pollo, cubre con agua y hierve con cebolla y zanahoria. Agrega papas, zapallo, choclo y arroz hasta que todo esté tierno."],
 ["Charquicán","🥘","chile",45,"carne;papa|patata;zapallo|calabaza;cebolla;choclo|maiz|arveja","Sofríe cebolla y carne picada. Añade papas y zapallo en cubos con un poco de agua, cuece y aplasta un poco. Sirve con huevo frito."],
 ["Empanadas de pino","🥟","chile",120,"harina;carne;cebolla;huevo;aceituna","Prepara el pino con mucha cebolla, carne, comino y ají de color. Rellena la masa con pino, huevo duro y aceituna, cierra y hornea 25 min."],
 ["Sopaipillas","🟠","chile",40,"harina;zapallo|calabaza;mantequilla|manteca","Mezcla harina con zapallo cocido y aplastado, mantequilla y sal. Estira, corta círculos, pínchalos y fríelos. ¡Con pebre!",1],
 ["Completo italiano","🌭","chile",15,"pan;salchicha|vienesa;palta|aguacate;tomate;mayonesa","Calienta la vienesa, ponla en el pan con tomate picado, palta molida y mayo casera."],
 ["Chorrillana","🍟","chile",35,"papa|patata;carne;cebolla;huevo","Fríe papas. Saltea carne en tiras con cebolla y un chorrito de cerveza. Pon todo encima de las papas con huevos fritos."],
 ["Humitas","🌽","chile",70,"choclo|maiz;cebolla;albahaca","Muele el choclo, mézclalo con cebolla sofrita y albahaca. Envuelve en hojas de choclo, amarra y cuece en agua 40 min.",1],
 ["Pebre","🌶️","chile",10,"tomate;cebolla;cilantro;aji|chile","Pica muy fino tomate, cebolla, cilantro y ají. Aliña con aceite, vinagre o limón y sal.",1],
 ["Ensalada chilena","🥗","chile",10,"tomate;cebolla","Tomate en gajos y cebolla en pluma (pasada por agua). Aceite, sal y cilantro.",1],
 ["Pollo arvejado","🍗","chile",50,"pollo;arveja|guisante;zanahoria;cebolla","Dora el pollo, sofríe cebolla y zanahoria, añade arvejas y un poco de caldo. Cocina tapado 30 min. Con arroz."],
 ["Carbonada","🍲","chile",60,"carne;papa|patata;zapallo|calabaza;zanahoria;arroz","Sofríe carne en cubos con cebolla, añade verduras en cubos y agua. Cuece y agrega un poco de arroz al final."],
 ["Pantrucas","🍜","chile",50,"harina;carne;huevo;cebolla","Haz un caldo con carne y verduras. Estira masa de harina y agua, córtala en trozos y cuécelos en el caldo. Al final un huevo batido."],
 ["Tortilla de acelga","🥬","chile",25,"acelga|espinaca;huevo;cebolla","Saltea cebolla y acelga picada, mezcla con huevo batido y cuaja por los dos lados.",1],
 ["Lomo a lo pobre","🥩","chile",35,"carne|lomo|filete;papa|patata;cebolla;huevo","Fríe papas, cebolla en pluma y huevos. Sella el lomo a fuego alto. Todo junto en el plato."],
 ["Machas a la parmesana","🦪","chile",20,"macha|almeja|marisco;queso;mantequilla","Pon las machas en su concha con mantequilla, vino blanco y queso parmesano. Gratina 8 min."],
 ["Paila marina","🍤","chile",40,"marisco|pescado|almeja|chorito;cebolla;tomate","Sofríe cebolla, ajo y tomate, añade caldo y vino blanco. Agrega mariscos y pescado 8 min. Cilantro al final."],
 ["Budín de zapallo italiano","🥒","chile",45,"zapallo italiano|calabacin;huevo;queso;cebolla","Saltea zapallito y cebolla, mezcla con huevos, leche y queso. Al horno hasta que cuaje.",1],
 ["Pastel de papas","🥔","chile",60,"papa|patata;carne;cebolla;huevo","Puré de papas. Pino de carne con cebolla. Capa de pino, huevo duro, capa de puré y gratina."],
 ["Churrasco italiano","🥪","chile",20,"pan;carne|filete;tomate;palta|aguacate","Carne fina a la plancha en pan frica o marraqueta, con tomate, palta y mayo."],
 ["Lentejas con arroz","🍛","chile",45,"lenteja;arroz;cebolla;zanahoria","Sofríe cebolla, zanahoria y pimentón, añade lentejas y agua. Cocina 30 min con un poco de arroz.",1],
 // ---------- Españolas ----------
 ["Tortilla de patatas","🍳","espana",40,"huevo;papa|patata;cebolla","Fríe a fuego suave patata y cebolla en láminas. Escúrrelas, mézclalas con huevo batido y cuaja por los dos lados.",1],
 ["Gazpacho","🍅","espana",15,"tomate;pepino;pimiento;ajo","Tritura tomate, pepino, pimiento, ajo, aceite, vinagre y sal. Muy frío.",1],
 ["Salmorejo","🥣","espana",15,"tomate;pan;ajo;huevo","Tritura tomate con pan, ajo, aceite y sal hasta que quede cremoso. Encima huevo duro y jamón.",1],
 ["Paella de verduras","🥘","espana",50,"arroz;pimiento;judia verde|poroto verde;tomate;alcachofa|calabacin","Sofríe verduras y tomate, añade el arroz y el caldo con azafrán. Cocina 18 min sin remover y reposa.",1],
 ["Paella mixta","🥘","espana",60,"arroz;pollo;marisco|gamba|camaron;pimiento;tomate","Dora el pollo, sofríe pimiento y tomate, añade arroz y caldo con azafrán. Los mariscos los últimos 8 min."],
 ["Pisto","🍆","espana",40,"calabacin|zapallo italiano;pimiento;tomate;cebolla;berenjena","Pocha cebolla y pimiento, añade calabacín y berenjena, luego tomate. Cocina lento. Con huevo frito.",1],
 ["Patatas bravas","🌶️","espana",30,"papa|patata;tomate;pimenton","Fríe o asa patatas en dados. Salsa brava: sofrito de tomate con pimentón picante. Y alioli si hay.",1],
 ["Croquetas de jamón","🧆","espana",90,"jamon;leche;harina;mantequilla;huevo;pan rallado","Bechamel espesa con jamón picado, enfría, forma croquetas, pasa por huevo y pan rallado y fríe."],
 ["Lentejas estofadas","🍲","espana",50,"lenteja;chorizo;zanahoria;papa|patata;cebolla","Sofríe cebolla, zanahoria y chorizo, añade lentejas, patata, pimentón y agua. 40 min a fuego suave."],
 ["Fabada","🫘","espana",120,"faba|alubia|poroto;chorizo;morcilla","Cuece las fabes remojadas con chorizo, morcilla y panceta a fuego muy suave, 2 h asustándolas con agua fría."],
 ["Albóndigas en salsa","🧆","espana",50,"carne;pan;huevo;tomate|cebolla","Mezcla carne, pan mojado en leche, huevo y ajo. Forma bolas, dóralas y cocínalas 20 min en salsa de tomate."],
 ["Pan con tomate","🍞","espana",5,"pan;tomate","Tuesta el pan, frota tomate maduro, aceite y sal. Con jamón si hay.",1],
 ["Huevos rotos","🍳","espana",30,"huevo;papa|patata;jamon|chorizo","Patatas fritas, encima huevos fritos y jamón. Se rompen en la mesa."],
 ["Gambas al ajillo","🍤","espana",15,"gamba|camaron;ajo","Aceite con ajo laminado y guindilla, añade las gambas 2 min y perejil. Pan para mojar."],
 ["Ensaladilla rusa","🥗","espana",40,"papa|patata;zanahoria;huevo;atun;mayonesa","Cuece patata, zanahoria y huevo, pícalos, mezcla con atún, aceitunas y mayonesa. Fría."],
 ["Pollo al ajillo","🍗","espana",40,"pollo;ajo","Dora el pollo troceado, añade ajos, vino blanco y laurel y deja reducir tapado 20 min."],
 ["Merluza en salsa verde","🥘","espana",25,"merluza|pescado;ajo;perejil","Ajo en aceite, harina, vino y caldo de pescado. Añade la merluza y perejil y mueve la cazuela 8 min."],
 ["Espinacas con garbanzos","🥬","espana",25,"espinaca;garbanzo;ajo;pan","Fríe ajo y pan, tritúralos con comino y pimentón. Saltea espinacas, añade garbanzos y el majado.",1],
 ["Sopa de ajo","🧄","espana",25,"ajo;pan;huevo","Dora ajo y pan del día anterior, pimentón y caldo. Al final escalfa un huevo."],
 ["Bocadillo de calamares","🥖","espana",20,"calamar;pan;harina","Calamar en anillas enharinado y frito dentro de pan crujiente. Con limón o alioli."],
 ["Pimientos de padrón","🫑","espana",10,"pimiento","Fríe los pimientos enteros en aceite muy caliente hasta que se arruguen. Sal gorda.",1],
 // ---------- Israelíes ----------
 ["Sabich","🥙","israel",30,"pita|pan;berenjena;huevo;tahini|sesamo;tomate","Berenjena frita en rodajas, huevo duro, ensalada israelí, tahini y amba en pan de pita.",1],
 ["Jachnun","🥐","israel",600,"harina;mantequilla;huevo;tomate","Masa enrollada con mantequilla, toda la noche al horno suave en olla tapada con huevos. Con tomate rallado y zhug.",1],
 ["Malawach","🫓","israel",30,"harina|masa de hojaldre;mantequilla;huevo;tomate","Masa laminada con mantequilla frita en sartén hasta que esté crujiente. Con tomate rallado, huevo duro y zhug.",1],
 ["Ensalada israelí","🥗","israel",10,"tomate;pepino;cebolla;limon","Tomate, pepino y cebolla picados muy finos, limón, aceite, sal y perejil.",1],
 ["Shawarma de pollo","🥙","israel",40,"pollo;pita|pan;cebolla;tahini|yogur","Muslos de pollo con comino, cúrcuma, pimentón y ajo, dorados en tiras con cebolla. En pita con tahini y ensalada."],
 ["Schnitzel","🍗","israel",25,"pollo;huevo;pan rallado;limon","Pechuga fina por huevo y pan rallado con sésamo, frita. Con limón, puré o ensalada."],
 ["Majadra","🍚","israel",45,"lenteja;arroz;cebolla","Lentejas y arroz con comino, coronados con mucha cebolla frita crujiente. Con yogur.",1],
 ["Matbucha","🌶️","israel",60,"tomate;pimiento;ajo","Tomate y pimiento asado cocinados lento con ajo, pimentón y aceite hasta que quede como mermelada. Para mojar pan.",1],
 ["Bourekas de queso","🥐","israel",40,"hojaldre|masa;queso;huevo","Cuadrados de hojaldre rellenos de queso y huevo, pintados con huevo y sésamo. 200 °C 20 min.",1],
 ["Ptitim con verduras","🍲","israel",20,"ptitim|cuscus|pasta;cebolla;pimiento|zanahoria|calabacin","Tuesta el ptitim en aceite, añade caldo y cuece 10 min. Mezcla con verduras salteadas.",1],
 ["Meorav yerushalmi","🥙","israel",30,"pollo;cebolla;pita|pan","Pollo (y menudencias si hay) a fuego altísimo con cebolla, comino, cúrcuma y baharat. En pita con tahini."],
 ["Chraime","🥘","israel",35,"pescado|merluza|reineta;tomate;pimiento;ajo","Salsa picante de tomate, ajo, pimentón y comino. El pescado dentro 12 min. Cilantro."],
 ["Shakshuka verde","🍳","israel",25,"huevo;espinaca|acelga;cebolla;queso|feta","Espinaca y acelga con cebolla y ajo, haz huecos, huevos y feta. Tapado hasta que cuajen.",1],
 ["Labneh con za'atar","🥣","israel",10,"yogur;pan|pita","Yogur colado toda la noche con sal. Con aceite, za'atar y pan caliente.",1],
 ["Sopa de kubbe","🍲","israel",90,"semola|bulgur;carne;calabaza|zapallo|remolacha|betarraga","Bolitas de sémola rellenas de carne cocidas en sopa ácida de verduras (calabaza o remolacha) con limón."],
 ["Jalá","🍞","israel",180,"harina;huevo;levadura;azucar","Masa de harina, huevos, aceite, azúcar y levadura. Trenza, pinta con huevo y sésamo y hornea 30 min.",1],
 ["Sufganiyot","🍩","dulce",120,"harina;levadura;huevo;mermelada","Bollitos de masa con levadura fritos, rellenos de mermelada y con azúcar glas. ¡De Janucá!",1],
 ["Rugelach de chocolate","🥐","dulce",60,"harina;mantequilla;queso crema|queso;chocolate","Masa de mantequilla y queso crema, estira en círculo, unta chocolate, corta triángulos y enrolla. 180 °C 20 min.",1],
 ["Galletas de tahini","🍪","dulce",25,"tahini|sesamo;harina;azucar;mantequilla","Mezcla tahini, mantequilla, azúcar y harina. Bolitas aplastadas, 180 °C 12 min.",1],
 // ---------- Del mundo ----------
 ["Pasta carbonara","🍝","mundo",20,"pasta|fideo|espagueti;huevo;queso;tocino|bacon|panceta|jamon","Dora el tocino. Mezcla yemas con queso y pimienta. Junta la pasta recién escurrida fuera del fuego con un poco de agua de cocción."],
 ["Pasta al pomodoro","🍝","mundo",20,"pasta|fideo|espagueti;tomate;ajo","Ajo en aceite, tomate triturado 10 min, albahaca y sal. Mezcla con la pasta.",1],
 ["Pasta al pesto","🌿","mundo",15,"pasta|fideo;albahaca;queso;nuez|pinon","Tritura albahaca, queso, frutos secos, ajo y aceite. Mezcla con la pasta y un poco de agua de cocción.",1],
 ["Lasaña","🍝","mundo",90,"lasana|pasta;carne;tomate;queso;leche","Boloñesa + bechamel + placas en capas. Queso encima y horno 35 min."],
 ["Risotto de champiñones","🍄","mundo",35,"arroz;champinon|hongo|seta;cebolla;queso","Sofríe cebolla, nacara el arroz, añade caldo poco a poco removiendo. Champiñones salteados, mantequilla y queso al final.",1],
 ["Pizza casera","🍕","mundo",60,"harina|masa;queso;tomate","Masa (harina, agua, levadura, aceite), salsa de tomate, mozzarella y lo que haya. Horno a tope 12 min.",1],
 ["Ñoquis con salsa","🥔","mundo",60,"papa|patata;harina;huevo;tomate|queso","Puré de patata con harina y huevo, forma ñoquis, cuécelos hasta que floten y salsa al gusto.",1],
 ["Curry de garbanzos","🍛","mundo",30,"garbanzo;leche de coco|coco;tomate;cebolla;arroz","Sofríe cebolla, ajo, jengibre y curry. Añade tomate, garbanzos y leche de coco 15 min. Con arroz.",1],
 ["Pollo tikka masala","🍛","mundo",45,"pollo;yogur;tomate;nata|crema;arroz","Marina el pollo en yogur y especias, dóralo. Salsa de tomate, cebolla, garam masala y nata. Con arroz."],
 ["Dal de lentejas","🍲","mundo",35,"lenteja;cebolla;tomate;arroz","Lentejas rojas cocidas con cúrcuma. Aparte sofríe cebolla, ajo, comino y tomate y mézclalo.",1],
 ["Pad thai","🍜","mundo",30,"fideo de arroz|fideo|tallarin;huevo;gamba|pollo|tofu;mani|cacahuete","Saltea pollo o gambas, añade huevo, fideos hidratados y salsa (tamarindo o soja, azúcar, lima). Maní y cebollín."],
 ["Arroz frito","🍚","mundo",20,"arroz;huevo;arveja|guisante|zanahoria;soja","Arroz del día anterior salteado a fuego alto con verduras, huevo revuelto y salsa de soja.",1],
 ["Wok de verduras","🥢","mundo",20,"arroz|fideo;pimiento|zanahoria|brocoli|calabacin;soja","Verduras en tiras a fuego muy alto, salsa de soja, ajo y jengibre. Sobre arroz o fideos.",1],
 ["Ramen casero","🍜","mundo",30,"fideo|ramen;huevo;caldo;cebolla","Caldo con soja, miso o jengibre. Fideos, huevo a medio cocer, cebollín y lo que haya (pollo, champiñones)."],
 ["Tacos de pollo","🌮","mundo",30,"tortilla;pollo;cebolla;tomate|palta|aguacate","Pollo en tiras con comino y pimentón. En tortillas con cebolla, cilantro, tomate y palta."],
 ["Quesadillas","🌮","mundo",15,"queso;tortilla;jamon|pollo|champinon","Tortilla, queso y relleno, dobla y dora por los dos lados en sartén."],
 ["Burritos","🌯","mundo",30,"tortilla;arroz;poroto|frijol;carne|pollo;queso","Arroz, frijoles, carne o pollo, queso y salsa. Enrolla bien y dóralo."],
 ["Guacamole con totopos","🥑","mundo",10,"palta|aguacate;tomate;cebolla;limon|lima;totopo|nacho","Aplasta palta con lima, sal, cebolla, tomate y cilantro.",1],
 ["Chili con carne","🌶️","mundo",50,"carne;poroto|frijol|alubia;tomate;cebolla","Sofríe cebolla y carne, añade comino, pimentón y chile, tomate y frijoles. 30 min. Con arroz o nachos."],
 ["Lomo saltado","🥩","mundo",30,"carne|lomo;tomate;cebolla;papa|patata;arroz","Carne en tiras a fuego altísimo, cebolla y tomate en gajos, soja y vinagre. Con papas fritas y arroz."],
 ["Ceviche","🍣","mundo",25,"pescado|reineta|merluza;limon|lima;cebolla;cilantro","Pescado en cubos con jugo de limón, cebolla morada, cilantro, ají y sal. 10 min y listo."],
 ["Hummus","🫘","israel",10,"garbanzo;limon;ajo;tahini|sesamo","Tritura garbanzos con limón, ajo, tahini, aceite y un poco de agua. Pimentón por encima.",1],
 ["Shakshuka","🍳","israel",30,"huevo;tomate;pimiento;cebolla","Sofríe cebolla y pimiento con comino y pimentón, añade tomate, haz huecos y cuaja los huevos tapados.",1],
 ["Falafel","🧆","israel",40,"garbanzo;cebolla;perejil|cilantro;ajo","Tritura garbanzos remojados (crudos) con cebolla, ajo, hierbas y comino. Forma bolitas y fríe.",1],
 ["Hamburguesas caseras","🍔","mundo",25,"carne;pan;lechuga|tomate|queso","Forma las hamburguesas con sal y pimienta, plancha fuerte, queso encima y al pan con lo que haya."],
 ["Pollo teriyaki","🍗","mundo",25,"pollo;soja;arroz;miel|azucar","Dora el pollo, añade soja, miel o azúcar, ajo y jengibre y reduce hasta que brille. Con arroz y sésamo."],
 ["Poke bowl","🥗","mundo",20,"arroz;salmon|atun|pollo;palta|aguacate;pepino","Arroz, pescado o pollo, palta, pepino, zanahoria, sésamo y salsa de soja."],
 ["Fajitas","🌯","mundo",25,"tortilla;pollo|carne;pimiento;cebolla","Tiras de pollo, pimiento y cebolla salteadas con especias. En tortillas calientes."],
 ["Arepas","🫓","mundo",30,"harina de maiz|harina pan;queso;palta|aguacate|pollo","Masa de harina de maíz precocida, agua y sal. Dóralas, ábrelas y rellena (reina pepiada, queso...)."],
 ["Ensalada César","🥗","mundo",20,"lechuga;pollo;queso;pan","Lechuga, pollo a la plancha, crutones, parmesano y salsa César."],
 ["Ensalada griega","🥗","mundo",10,"tomate;pepino;queso|feta;aceituna;cebolla","Tomate, pepino, cebolla morada, aceitunas y feta. Orégano y aceite.",1],
 ["Ensalada caprese","🍅","mundo",5,"tomate;mozzarella|queso;albahaca","Rodajas de tomate y mozzarella, albahaca, aceite, sal.",1],
 ["Crema de zapallo","🎃","mundo",35,"zapallo|calabaza;cebolla;papa|patata","Cuece zapallo, cebolla y papa en caldo, tritura y un chorrito de crema.",1],
 ["Sopa de tomate","🍅","mundo",30,"tomate;cebolla;ajo","Sofríe cebolla y ajo, añade tomate y caldo 20 min y tritura. Con queso fundido en pan.",1],
 ["Bibimbap","🍚","mundo",35,"arroz;huevo;carne|tofu;zanahoria|espinaca","Arroz con verduras salteadas por separado, carne, huevo frito y salsa picante gochujang."],
 ["Gyozas","🥟","mundo",50,"masa de gyoza|harina;carne|cerdo;repollo|col","Relleno de carne, repollo, ajo y jengibre. Cierra, dora la base y termina al vapor."],
 ["Moussaka","🍆","mundo",80,"berenjena;carne;tomate;leche","Berenjena asada en capas con carne en salsa de tomate y canela, bechamel encima y horno."],
 ["Tortilla española con verduras","🥚","mundo",35,"huevo;papa|patata;espinaca|calabacin|pimiento","Como la de patatas pero con las verduras que sobren salteadas.",1],
 // ---------- Rápidas ----------
 ["Huevos revueltos con tostadas","🍳","rapida",10,"huevo;pan","Huevos a fuego suave removiendo, mantequilla y sal. Sobre pan tostado.",1],
 ["Sándwich mixto","🥪","rapida",8,"pan;jamon;queso","Pan, jamón y queso a la plancha con un poco de mantequilla."],
 ["Tostadas con palta","🥑","rapida",5,"palta|aguacate;pan","Pan tostado, palta aplastada, limón, sal y escamas de ají. Con huevo si hay.",1],
 ["Pasta con atún","🍝","rapida",15,"pasta|fideo;atun;tomate","Pasta con salsa de tomate y atún desmigado. Orégano."],
 ["Arroz a la cubana","🍚","rapida",20,"arroz;huevo;tomate;platano|banana","Arroz blanco, tomate frito, huevo frito y plátano frito.",1],
 ["Tortilla francesa","🍳","rapida",5,"huevo","Huevos batidos con sal, en sartén caliente, dobla y listo. Con queso si hay.",1],
 ["Wrap de pollo","🌯","rapida",15,"tortilla;pollo;lechuga;tomate","Pollo a la plancha en tiras, lechuga, tomate y salsa en tortilla."],
 ["Salmón con arroz","🍣","rapida",25,"salmon|pescado;arroz","Salmón a la plancha con piel hacia abajo, sal y limón. Con arroz y verdura."],
 ["Pollo al horno con papas","🍗","rapida",60,"pollo;papa|patata","Pollo y papas con aceite, ajo, romero y sal. 200 °C 50 min."],
 ["Pechuga a la plancha con ensalada","🍗","rapida",15,"pollo;lechuga|tomate","Pechuga fina con sal y especias a la plancha. Ensalada con lo que haya."],
 ["Pescado al horno","🥘","rapida",25,"pescado|merluza|salmon;papa|patata|limon","Pescado sobre papas laminadas o limón, aceite, ajo y perejil. 200 °C 15–20 min."],
 ["Sopa de verduras","🍲","rapida",30,"zanahoria;papa|patata;cebolla|verdura","Verduras en cubos cocidas en caldo con un poco de fideo o arroz.",1],
 ["Huevos rancheros","🍳","rapida",20,"huevo;tortilla;tomate;poroto|frijol","Tortilla dorada, frijoles, huevo frito y salsa de tomate picante.",1],
 ["Nachos gratinados","🧀","rapida",15,"nacho|totopo;queso;poroto|frijol|carne","Totopos con queso y frijoles al horno 8 min. Guacamole y pebre.",1],
 ["Revuelto de champiñones","🍄","rapida",15,"champinon|hongo|seta;huevo;ajo","Champiñones con ajo salteados y huevo revuelto encima. Perejil.",1],
 ["Ensalada de garbanzos","🥗","rapida",10,"garbanzo;tomate;cebolla;pepino|pimiento","Garbanzos cocidos con verduras picadas, aceite, limón y comino.",1],
 ["Arroz con pollo","🍗","rapida",40,"arroz;pollo;pimiento|cebolla","Dora el pollo, sofríe cebolla y pimiento, añade arroz y caldo. 18 min tapado."],
 ["Tostas de queso de cabra","🧀","rapida",10,"pan;queso;miel|tomate","Pan, rulo de cabra, gratinar y un hilo de miel o tomate confitado.",1],
 ["Crema de verduras","🥣","rapida",30,"zanahoria|calabacin|brocoli|zapallo;papa|patata;cebolla","Cuece las verduras que haya con papa y cebolla, tritura con un chorrito de aceite.",1],
 ["Hot dogs","🌭","rapida",10,"salchicha|vienesa;pan","Salchichas calientes en el pan con lo que guste: cebolla, mostaza, palta."],
 // ---------- Desayunos ----------
 ["Panqueques","🥞","desayuno",25,"huevo;leche;harina","Mezcla huevo, leche y harina, crepes finos en sartén. Con manjar o fruta.",1],
 ["Pancakes esponjosos","🥞","desayuno",20,"huevo;leche;harina;polvo de hornear|levadura","Masa espesa con polvo de hornear, pancakes gorditos a fuego medio. Miel y fruta.",1],
 ["Avena nocturna","🥣","desayuno",5,"avena;leche|yogur;fruta|platano","Avena con leche o yogur en un frasco toda la noche. Por la mañana fruta y canela.",1],
 ["Bowl de yogur con fruta","🥣","desayuno",5,"yogur;fruta|platano|fresa|frutilla|manzana","Yogur, fruta picada, granola o avena y miel.",1],
 ["Batido de frutas","🥤","desayuno",5,"platano|banana|fresa|frutilla;leche|yogur","Tritura fruta con leche o yogur y hielo.",1],
 ["Smoothie verde","🥤","desayuno",5,"espinaca;platano|banana;manzana|pina","Espinaca, plátano, manzana o piña y agua o leche. Tritura.",1],
 ["Tostadas francesas","🍞","desayuno",15,"pan;huevo;leche","Pan mojado en huevo con leche y canela, dorado en mantequilla. Miel.",1],
 ["Huevos benedictinos","🍳","desayuno",25,"huevo;pan;jamon;mantequilla","Pan tostado, jamón, huevo pochado y salsa holandesa."],
 ["Chilaquiles","🌶️","desayuno",20,"totopo|tortilla;tomate;queso;huevo","Totopos en salsa de tomate picante, queso, crema y huevo frito.",1],
 ["Marraqueta con huevo","🍳","desayuno",10,"pan;huevo;palta|aguacate","Marraqueta tostada con huevo revuelto o frito y palta.",1],
 // ---------- Dulces ----------
 ["Brownie","🍫","dulce",40,"chocolate;mantequilla;huevo;harina;azucar","Funde chocolate y mantequilla, mezcla con azúcar, huevos y poca harina. 180 °C 22 min.",1],
 ["Galletas con chips de chocolate","🍪","dulce",30,"harina;mantequilla;azucar;huevo;chocolate","Bate mantequilla con azúcar, huevo, harina y chips. Bolitas, 180 °C 10 min.",1],
 ["Bizcocho de yogur","🍰","dulce",50,"yogur;huevo;harina;azucar","El vaso de yogur mide: 1 yogur, 3 harina, 2 azúcar, 1 aceite, 3 huevos, levadura. 180 °C 35 min.",1],
 ["Flan","🍮","dulce",60,"huevo;leche;azucar","Caramelo en el molde, huevos con leche y azúcar encima. Baño maría 45 min y enfriar.",1],
 ["Arroz con leche","🍚","dulce",45,"arroz;leche;azucar","Arroz cocido lento en leche con canela y cáscara de limón. Azúcar al final.",1],
 ["Leche asada","🍮","dulce",60,"leche;huevo;azucar","Leche, huevos, azúcar y vainilla en fuente con caramelo. Horno hasta que dore por encima.",1],
 ["Crema catalana","🍮","dulce",30,"leche;huevo;azucar","Crema de yemas, leche y maicena con canela y limón. Azúcar quemada encima.",1],
 ["Torrijas","🍞","dulce",25,"pan;leche;huevo;azucar","Pan empapado en leche con canela, pasado por huevo, frito y con azúcar.",1],
 ["Tiramisú","☕","dulce",30,"bizcocho|galleta;cafe;queso|mascarpone;huevo","Bizcochos mojados en café, crema de mascarpone con huevo y azúcar, cacao. Nevera 4 h.",1],
 ["Mousse de chocolate","🍫","dulce",20,"chocolate;huevo|nata|crema","Chocolate fundido con yemas, claras a punto de nieve con movimientos suaves. Frío 3 h.",1],
 ["Kuchen de manzana","🍎","dulce",60,"manzana;harina;mantequilla;huevo","Masa quebrada, manzana en láminas, crema de huevo y azúcar encima. 180 °C 40 min.",1],
 ["Crumble de manzana","🍏","dulce",40,"manzana;harina;mantequilla;azucar","Manzana con canela en fuente, migas de harina, mantequilla y azúcar encima. Horno 30 min.",1],
 ["Sopaipillas pasadas","🟠","dulce",20,"sopaipilla|harina;chancaca|azucar","Sopaipillas en almíbar de chancaca con canela y cáscara de naranja.",1],
 ["Calzones rotos","🥨","dulce",40,"harina;huevo;mantequilla;azucar","Masa de harina, huevo, mantequilla y azúcar, corta tiras con un corte, pasa una punta y fríe. Azúcar flor.",1],
 ["Mote con huesillo","🍑","dulce",30,"mote|trigo;durazno|huesillo","Huesillos remojados cocidos con chancaca y canela. Frío con mote.",1]
];
const sinTilde = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const RECETAS_BASE = R.map(([n,e,c,t,i,p,v])=>({n,e,c,t,i:i.split(";"),p,v:!!v,base:true}));
window.RECETAS_BASE = RECETAS_BASE;

/* Todas: base + propias (las propias tienen ingredientes en texto libre) */
function todasLasRecetas(){
  const propias=(S.recetas||[]).map(r=>({n:r.n,e:r.e||"🍽️",c:r.c||"propia",t:+r.t||0,i:(r.ing||[]).map(x=>sinTilde(x).replace(/[^a-zñ0-9 ]/g,"").trim()).filter(Boolean).map(x=>x.replace(/(es|s)$/,"")),ingTxt:r.ing||[],p:r.pasos||"",id:r.id,de:r.de,propia:true}));
  return propias.concat(RECETAS_BASE);
}
window.todasLasRecetas=todasLasRecetas;

/* Cuánto de cada receta hay en la nevera */
function cruzar(r,items){
  let tiene=0,urgente=0;const faltan=[],hay=[];
  r.i.forEach(ing=>{const alts=ing.split("|").map(sinTilde);const m=items.find(x=>alts.some(a=>x.n.includes(a)));
    if(m){tiene++;hay.push(ing.split("|")[0]);if(m.d!==null&&m.d<=3)urgente++}else faltan.push(ing.split("|")[0])});
  return{tiene,urgente,faltan,hay,score:(r.i.length?tiene/r.i.length:0)+urgente*.3-(r.c==="dulce"||r.c==="desayuno"?.05:0)};
}
function itemsNevera(){return S.nevera.map(i=>({n:sinTilde(i.nombre),d:diasHasta(i.caduca)}))}

/* "¿Qué cenamos?" ahora usa todas las recetas (sustituye a la versión de extras.js) */
window.recetasPosibles=function(){
  const items=itemsNevera();
  return todasLasRecetas().filter(r=>r.c!=="dulce"&&r.c!=="desayuno"||r.propia).map(r=>({...r,...cruzar(r,items)})).filter(r=>r.tiene>0).sort((a,b)=>b.score-a.score||(a.t||99)-(b.t||99));
};
(function(){
  const orig=window.ruletaCena;
  window.ruletaCena=function(){
    orig();
    const d=$("#dlg"); if(!d) return;
    const row=d.querySelector(".row"); if(row&&!d.querySelector(".ver-recetario")) row.insertAdjacentHTML("afterend",`<button class="sec ver-recetario" style="margin-top:10px;width:100%" onclick="cerrar();ir('recetas')">📖 Ver el recetario (${todasLasRecetas().length} recetas)</button>`);
  };
})();

/* ---------- Vista: Nuestro recetario ---------- */
let filtroRec={cat:"todas",q:"",solo:false};
const nombreCat=c=>{const k=CATS_RECETA.find(x=>x[0]===c);return k?k[1]+" "+k[2]:"💛 Nuestras"};
V.recetas = () => {
  const items=itemsNevera(), q=sinTilde(filtroRec.q);
  let lista=todasLasRecetas().map(r=>({...r,...cruzar(r,items)}));
  if(filtroRec.cat==="nuestras") lista=lista.filter(r=>r.propia);
  else if(filtroRec.cat==="fav") lista=lista.filter(r=>S.recetasFav[r.n]);
  else if(filtroRec.cat==="veggie") lista=lista.filter(r=>r.v);
  else if(filtroRec.cat!=="todas") lista=lista.filter(r=>r.c===filtroRec.cat);
  if(q) lista=lista.filter(r=>sinTilde(r.n+" "+r.i.join(" ")).includes(q));
  if(filtroRec.solo) lista=lista.filter(r=>r.tiene>0).sort((a,b)=>b.score-a.score);
  const chips=[["todas","✨","Todas"],["nuestras","💛","Nuestras"],["fav","❤️","Favoritas"]].concat(CATS_RECETA);
  return `
  <div class="card rec-hero"><div><small>${todasLasRecetas().length} recetas · ${(S.recetas||[]).length} nuestras</small><b>¿Qué cocinamos?</b></div>
    <button onclick="formReceta()" aria-label="Añadir receta">＋ Receta</button></div>
  <input id="recBusca" class="rec-busca" placeholder="🔎 Buscar receta o ingrediente…" value="${esc(filtroRec.q)}" oninput="filtroRec.q=this.value;pintarRecLista()">
  <div class="rec-chips">${chips.map(([k,e,t])=>`<button class="chip${filtroRec.cat===k?" on":""}" onclick="filtroRec.cat='${k}';pintar()">${e} ${t}</button>`).join("")}</div>
  <label class="rec-solo"><input type="checkbox" ${filtroRec.solo?"checked":""} onchange="filtroRec.solo=this.checked;pintar()"> Solo lo que puedo hacer con lo que hay en la nevera</label>
  <div id="recLista">${listaRecHTML(lista)}</div>`;
};
function listaRecHTML(lista){
  if(!lista.length) return `<div class="empty">No hay recetas así${filtroRec.cat==="nuestras"?" todavía. ¡Añadid la primera! 👩‍🍳":""}</div>`;
  return `<div class="card">${lista.map(r=>`<div class="item rec-item" onclick="verReceta('${encodeURIComponent(r.n)}')">
    <span class="rec-emoji">${r.e}</span><span class="grow"><b>${esc(r.n)}</b>${S.recetasFav[r.n]?" ❤️":""}<br><span class="muted">${r.propia?"💛 de "+esc(r.de||"nosotras"):nombreCat(r.c)}${r.t?" · "+r.t+" min":""}</span></span>
    ${r.i.length?`<span class="pill${r.faltan.length?"":" pink"}">${r.faltan.length?r.tiene+"/"+r.i.length:"¡todo!"}</span>`:""}</div>`).join("")}</div>`;
}
window.pintarRecLista=function(){const el=$("#recLista");if(!el)return;const items=itemsNevera(),q=sinTilde(filtroRec.q);
  let lista=todasLasRecetas().map(r=>({...r,...cruzar(r,items)}));
  if(filtroRec.cat==="nuestras") lista=lista.filter(r=>r.propia); else if(filtroRec.cat==="fav") lista=lista.filter(r=>S.recetasFav[r.n]); else if(filtroRec.cat==="veggie") lista=lista.filter(r=>r.v); else if(filtroRec.cat!=="todas") lista=lista.filter(r=>r.c===filtroRec.cat);
  if(q) lista=lista.filter(r=>sinTilde(r.n+" "+r.i.join(" ")).includes(q)); if(filtroRec.solo) lista=lista.filter(r=>r.tiene>0).sort((a,b)=>b.score-a.score);
  el.innerHTML=listaRecHTML(lista)};
window.filtroRec=filtroRec;

window.verReceta=function(nEnc){
  const n=decodeURIComponent(nEnc), r=todasLasRecetas().find(x=>x.n===n); if(!r) return;
  const c=cruzar(r,itemsNevera()), fav=!!S.recetasFav[r.n];
  const ings=r.propia?r.ingTxt.map((t,k)=>[t,c.hay.includes(r.i[k])]):r.i.map(x=>[x.split("|")[0],c.hay.includes(x.split("|")[0])]);
  abrir(`<div class="rec-ficha"><div class="rec-top"><span>${r.e}</span><div><b>${esc(r.n)}</b><div class="muted">${r.propia?"💛 Receta de "+esc(r.de||"nosotras"):nombreCat(r.c)}${r.t?" · ⏱️ "+r.t+" min":""}${r.v?" · 🥦":""}</div></div></div>
    ${ings.length?`<h4>Ingredientes</h4><div class="rec-ings">${ings.map(([t,ok])=>`<span class="${ok?"ok":""}">${ok?"✓":"○"} ${esc(t)}</span>`).join("")}</div>`:""}
    ${r.p?`<h4>Cómo se hace</h4><p class="rec-pasos">${esc(r.p).replace(/\n/g,"<br>")}</p>`:""}
    <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:14px">
      <button class="sec" onclick="favReceta('${nEnc}')">${fav?"💔 Quitar de favoritas":"❤️ Favorita"}</button>
      ${c.faltan.length?`<button class="sec" onclick="faltaACompra('${nEnc}')">🛒 Añadir lo que falta (${c.faltan.length})</button>`:""}
      <button onclick="cenamosEsta('${nEnc}')">😋 ¡Esta cenamos!</button>
      ${r.propia?`<button class="sec" onclick="formReceta('${r.id}')">✏️ Editar</button>`:""}
      <button class="sec" onclick="cerrar()">Cerrar</button></div></div>`);
};
window.favReceta=function(nEnc){const n=decodeURIComponent(nEnc);S.recetasFav={...S.recetasFav,[n]:!S.recetasFav[n]};guardar();verReceta(nEnc)};
window.faltaACompra=function(nEnc){
  const n=decodeURIComponent(nEnc),r=todasLasRecetas().find(x=>x.n===n);if(!r)return;const c=cruzar(r,itemsNevera());let k=0;
  const nombres=r.propia?r.ingTxt.filter((t,i)=>!c.hay.includes(r.i[i])):c.faltan;
  nombres.forEach(f=>{const nom=f.charAt(0).toUpperCase()+f.slice(1);if(!S.compras.some(x=>!x.hecho&&sinTilde(x.nombre)===sinTilde(nom))){S.compras.push({id:uid(),nombre:nom,hecho:false,por:yo});k++}});
  guardar();cerrar();toast(k?`🛒 ${k} cosa${k>1?"s":""} añadida${k>1?"s":""} a la compra`:"Ya estaba todo en la lista 👍");
};
window.cenamosEsta=function(nEnc){const n=decodeURIComponent(nEnc);cerrar();toast(`😋 ¡Hoy toca ${esc(n)}!`);typeof confeti==="function"&&confeti()};

/* ---------- Añadir / editar / borrar recetas propias ---------- */
window.formReceta=function(id){
  const r=id?(S.recetas||[]).find(x=>x.id===id):null;
  abrir(`<h3 style="margin-top:0">${r?"✏️ Editar receta":"👩‍🍳 Nuestra receta"}</h3>
   <div class="row" style="gap:8px"><input id="frE" value="${esc(r?r.e:"🍽️")}" maxlength="4" style="width:58px;text-align:center;font-size:1.4rem"><input id="frN" placeholder="Nombre (ej. Pasta de Achi)" value="${esc(r?r.n:"")}" style="flex:1"></div>
   <div class="row" style="gap:8px;margin-top:8px"><select id="frC" style="flex:1"><option value="propia">💛 Nuestra</option>${CATS_RECETA.map(([k,e,t])=>`<option value="${k}"${r&&r.c===k?" selected":""}>${e} ${t}</option>`).join("")}</select>
     <input id="frT" type="number" min="0" placeholder="min" value="${r&&r.t?r.t:""}" style="width:80px"></div>
   <label class="muted" style="display:block;margin-top:10px">Ingredientes (uno por línea)</label>
   <textarea id="frI" rows="5" placeholder="Pasta&#10;Tomate&#10;Ajo">${esc(r?(r.ing||[]).join("\n"):"")}</textarea>
   <label class="muted" style="display:block;margin-top:8px">Cómo se hace (opcional)</label>
   <textarea id="frP" rows="4" placeholder="Los pasos, los trucos, el secreto…">${esc(r?r.pasos||"":"")}</textarea>
   <div class="row" style="margin-top:12px;gap:8px">${r?`<button class="sec" onclick="borrarReceta('${r.id}')">🗑️ Borrar</button>`:""}<button class="sec" onclick="cerrar()">Cancelar</button><button onclick="guardarReceta('${r?r.id:""}')" style="flex:1">Guardar</button></div>`,
   d=>setTimeout(()=>{const n=d.querySelector("#frN");n&&!n.value&&n.focus()},50));
};
window.guardarReceta=function(id){
  const n=$("#frN").value.trim(); if(!n){toast("Ponle un nombre 🙂");return}
  const datos={n,e:$("#frE").value.trim()||"🍽️",c:$("#frC").value,t:+$("#frT").value||0,ing:$("#frI").value.split("\n").map(x=>x.trim()).filter(Boolean),pasos:$("#frP").value.trim()};
  S.recetas=S.recetas||[];
  if(id){const r=S.recetas.find(x=>x.id===id);if(r)Object.assign(r,datos)}
  else{S.recetas.push({id:uid(),...datos,de:yo,fecha:hoy()});if(typeof darPuntos==="function")darPuntos(yo,5,"Receta nueva: "+n,"receta")}
  guardar();cerrar();filtroRec.cat="nuestras";if(vista!=="recetas")ir("recetas");else pintar();toast(id?"Receta guardada ✨":"¡Receta añadida al recetario! +5⭐");
};
window.borrarReceta=function(id){
  const r=(S.recetas||[]).find(x=>x.id===id); if(!r) return;
  abrir(`<div class="focus"><div style="font-size:2.4rem">🗑️</div><div class="task">¿Borrar «${esc(r.n)}»?</div><div class="muted">Se borra para las dos.</div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="sec" onclick="formReceta('${id}')">No</button><button onclick="S.recetas=S.recetas.filter(x=>x.id!=='${id}');guardar();cerrar();pintar();toast('Receta borrada')">Sí, borrar</button></div></div>`);
};

/* ---------- Tarjeta en "Más" ---------- */
(function(){
  const base=V.mas;
  V.mas=()=>base().replace('<button class="tile" onclick="ruletaCena()">',`<button class="tile" onclick="ir('recetas')"><span>📖</span><b>Recetario</b><small>${todasLasRecetas().length} recetas · ${(S.recetas||[]).length} nuestras</small></button><button class="tile" onclick="ruletaCena()">`);
})();

/* ---------- Estilos ---------- */
(function(){const st=document.createElement("style");st.textContent=`
.rec-hero{display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(135deg,#ffb36b,#ff7a8a 60%,#f0508c);color:#fff;border:0}
.rec-hero small{display:block;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.9}
.rec-hero b{font-family:Fredoka,system-ui;font-size:1.35rem;font-weight:600}
.rec-hero>div{min-width:0}.card.rec-hero button{flex:none;background:var(--rec-bl);color:var(--rec-ro);box-shadow:none;white-space:nowrap;padding:10px 12px}:root{--rec-bl:#fff;--rec-ro:#b02f62}
.rec-busca{width:100%;box-sizing:border-box;margin:12px 0 8px}
.rec-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.rec-chips::-webkit-scrollbar{display:none}
.chip{flex:0 0 auto;background:#fff;color:var(--ink);border:1.5px solid #f1ecf5;box-shadow:none;padding:7px 12px;font-size:.82rem;border-radius:999px}
.chip.on{background:#1e1528;color:#fff;border-color:#1e1528}
.rec-solo{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;font-size:.84rem;margin:6px 2px 10px;color:var(--muted);text-align:left}.rec-solo input{width:20px!important;height:20px;margin:0;flex:0 0 20px;accent-color:#f0508c}
.rec-item{cursor:pointer}.rec-emoji{font-size:1.6rem;width:34px;text-align:center}
.rec-ficha .rec-top{display:flex;gap:12px;align-items:center}.rec-ficha .rec-top>span{font-size:2.8rem}
.rec-ficha .rec-top b{font-family:Fredoka,system-ui;font-size:1.3rem;font-weight:600}
.rec-ficha h4{margin:14px 0 6px;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.rec-ings{display:flex;flex-wrap:wrap;gap:6px}.rec-ings span{background:#f6f2f9;border-radius:999px;padding:5px 10px;font-size:.84rem}
.rec-ings span.ok{background:#e4f8ee;color:#1d7a4c;font-weight:700}
.rec-pasos{line-height:1.5;margin:0}
#dlg textarea{width:100%;box-sizing:border-box}
`;document.head.appendChild(st)})();
