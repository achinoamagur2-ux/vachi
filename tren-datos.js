/* =====================================================================
   Vachi · 🚂 Tren nocturno por el mundo — 1/3: las 50 paradas
   (Achi, 26 dic: "que cada día sea otro destino, en todo el mundo, a las
   21 con una notificación")
   Cada parada: un sitio real, alguien que sube con una historia inventada,
   algo de comer y un recuerdo para la balda. Se recorren en orden, una por
   noche; al llegar a la 50 el tren da otra vuelta.
   Para añadir paradas: otra P(…) al FINAL, un dibujo en tren-arte.js (LUGAR
   y RECUERDO con el mismo id) y su línea en AVISO_TREN de push-worker.js.
   No cambiar el orden de las que ya hay: el número de noche es su posición.
   ===================================================================== */
(function(){
"use strict";
const L = [];
/* id · ciudad · país · bandera · lat · lon · zona horaria · suelo · clima · cielo · gancho del aviso ·
   pasajero "Nombre, quién es | piel peinado color ropa extras" · historia · [pregunta, respuesta] ×2 ·
   comida "nombre | forma | color | color 2" · recuerdo "nombre | nota" · lo que dice Vale · lo que dice Achi */
const P = (id,c,p,b,lat,lon,tz,suelo,clima,cielo,gancho,quien,h,q1,q2,com,rec,V,A)=>{
  const [qn,ql] = quien.split(" | "), [nom,rol] = qn.split(", "), [cn,cf,c1,c2] = com.split(" | "), [rn,rt] = rec.split(" | ");
  L.push({ id,c,p,b,lat,lon,tz,suelo,clima,cielo,gancho, q:{ nom, rol, look:ql }, h, pr:[q1,q2], com:{ n:cn, f:cf, c1, c2 }, rec:{ n:rn, t:rt }, V, A }); };

P("barcelona","Barcelona","España","🇪🇸",41.4,2.17,"Europe/Madrid","ciudad","estrellas","malva","La primera noche. La revisora os espera con dos billetes",
 "Remei, revisora del tren | 1 mono gris #3d3a78 gafas gorra",
 ["Buenas noches. Vale y Achi, ¿verdad? Llevo tres semanas guardando este compartimento.","Las normas son pocas: aquí nadie tiene prisa, nadie friega y los zapatos se quitan.","Este tren no sale en ningún horario. Solo para donde hay alguien con algo que contar."],
 ["¿Y cuándo volvemos a casa?","Cada mañana. Os despertaréis en vuestra cama y creeréis que fue un sueño. Mirad la balda."],["¿Quién más viaja en el tren?","Cada noche alguien distinto. Hubo uno que subió solo por la manta. Lo entendí perfectamente."],
 "Pan con tomate | plato | #e2583e | #f0c987","Un panot de flor | La baldosa de las aceras de Barcelona. Para no olvidar de dónde salisteis.",
 "Yo la ventana, tú el pasillo. No se negocia.","He traído calcetines gordos. Para las dos.");
P("lisboa","Lisboa","Portugal","🇵🇹",38.72,-9.14,"Europe/Lisbon","ciudad","estrellas","ambar","Sube un tranviario que perdió algo en una curva",
 "Duarte, conductor de tranvía | 1 corto gris #2f6f8f bigote gorra",
 ["Treinta años llevé el tranvía 28. Conozco cada curva por el ruido que hace.","En una de ellas, una mujer sacaba siempre la mano por la ventana y me dejaba una naranja.","Nunca le pregunté el nombre. Un día quitaron la parada y me quedé sin fruta y sin historia."],
 ["¿La volvió a ver?","La semana pasada, en el supermercado. Llevaba naranjas. Me dijo: «Ya era hora de que bajara»."],["¿Cuál es la mejor curva?","La que te obliga a agarrarte a quien va al lado. Funciona mejor que cualquier poema."],
 "Pastel de nata tibio | tarta | #f2b84b | #c9803a","Un azulejo azul | Pintado a mano. Si lo acercas al oído, no suena nada, pero apetece.",
 "Ese señor se ha casado con la de las naranjas, fijo.","Voy a frenar en todas las curvas contigo.");
P("marrakech","Marrakech","Marruecos","🇲🇦",31.63,-7.99,"Africa/Casablanca","desierto","faroles","ambar","Una fabricante de faroles busca la sombra perfecta",
 "Zineb, hace faroles | 3 largo negro #b8453a aros panuelo",
 ["Yo no vendo luz. La luz la pone cualquiera. Yo vendo las sombras que hace.","Cada farol tiene un dibujo distinto. Hice uno para una niña que tenía miedo a la oscuridad.","Le llenó el cuarto de estrellas. Al mes me lo devolvió: ya no lo necesitaba."],
 ["¿Y qué hizo con ese farol?","Lo llevo en la bolsa. Siempre aparece alguien que lo necesita una temporada."],["¿Qué sombra nos harías a nosotras?","Dos personas en un sofá discutiendo qué serie poner. Es más difícil de lo que parece."],
 "Té de menta y dulces de almendra | te | #7fae4a | #d9a441","Un farolito de latón | Encendido, llena la pared de puntitos.",
 "Quiero uno para el pasillo. Y otro para el baño.","Tu sombra y la mía hacen un monstruo monísimo.");
P("nuevayork","Nueva York","Estados Unidos","🇺🇸",40.71,-74.01,"America/New_York","ciudad","lluvia","noche","Un portero de noche conoce los secretos de 212 vecinos",
 "Walter, portero de noche | 4 corto gris #7a2f45 gafas gorra",
 ["De noche, un edificio de cuarenta pisos respira. Lo juro. Suben y bajan los ascensores solos.","La del 14 toca el piano a las tres. El del 15 cree que es la radio y baila.","Llevan seis años bailando y tocando juntos y no lo sabe ninguno de los dos."],
 ["¿No se lo va a decir?","Estuve a punto. Luego estropeé el ascensor a propósito con los dos dentro. A veces hay que ayudar."],["¿Qué se aprende de noche?","Que casi todo el mundo baja en pijama a por helado. Hasta la gente importante."],
 "Porción de pizza doblada | pizza | #e9a53b | #cf3f34","Una bola de nieve | Con un edificio diminuto y una ventana encendida en el 14.",
 "Yo soy la que baja en pijama a por helado.","¿Y si nuestros vecinos también bailan cuando cantas?");
P("nuevaorleans","Nueva Orleans","Estados Unidos","🇺🇸",29.95,-90.07,"America/Chicago","ciudad","luciernagas","malva","Una trompetista solo sabe tocar canciones alegres",
 "Odette, trompetista | 5 rizos negro #e0a030 aros",
 ["Me echaron de tres orquestas serias. Intentaba tocar algo triste y salía contento.","Una vez toqué en una despedida muy triste. La gente acabó bailando en la calle.","La abuela de la familia vino a verme. Yo pensé que me caía una bronca."],
 ["¿Qué le dijo la abuela?","«Niña, eso era justo lo que él habría pedido». Y me pagó con una tarta entera."],["¿Tocas algo para dormir?","Lo intento. Pero avisad si se os mueve un pie, que entonces paro."],
 "Buñuelos con montaña de azúcar | bunuelos | #e8b062 | #ffffff","Una trompeta de bolsillo | No suena. Mejor para los vecinos.",
 "Se me ha movido un pie. Dos veces.","Tienes azúcar en la nariz. No te lo quites.");
P("lahabana","La Habana","Cuba","🇨🇺",23.11,-82.37,"America/Havana","mar","estrellas","rosa","Un mecánico lleva 40 años arreglando el mismo coche",
 "Osvaldo, mecánico | 4 calva negro #2a9d8f bigote",
 ["Mi carro es del 56. Del original le quedan el volante y el mal carácter.","El motor es de una lancha, las luces de un camión y el asiento era del cine del barrio.","Mi hija dice que ya es otro coche. Yo le digo que yo también, y me sigue llamando papá."],
 ["¿Cómo se llama el coche?","Paciencia. Porque la tiene ella, no yo."],["¿Adónde le gustaría ir con él?","Al Malecón, despacito, con la ventana abierta. O sea, donde ya voy. Qué suerte, ¿no?"],
 "Ropa vieja con arroz y frijoles | cuenco | #a8452c | #2b1a18","Un coche azul de hojalata | Le falta una rueda. Es a propósito: así no se marcha.",
 "Yo también tengo el mal carácter original.","Nuestra lavadora se va a llamar Paciencia.");
P("chichen","Chichén Itzá","México","🇲🇽",20.68,-88.57,"America/Merida","selva","luciernagas","turquesa","Una astrónoma sube con una serpiente hecha de luz",
 "Itzel, astrónoma | 3 trenzas negro #1f8a70 gafas",
 ["Dos veces al año, el sol dibuja una serpiente bajando por la escalera de esa pirámide.","De pequeña fui a verla y estaba nublado. Lloré tanto que mi abuelo sacó una linterna.","Se subió a una silla e hizo la serpiente con la mano en la pared del comedor."],
 ["¿Y luego viste la de verdad?","Muchas veces. Es enorme y perfecta. Me sigue gustando más la del comedor."],["¿Qué se ve hoy en el cielo?","Venus se ha ido ya, pero dejó dicho que os tapéis los pies."],
 "Cochinita pibil en tortilla | taco | #d9762b | #e75a8d","Una pirámide de obsidiana | Pequeñita. Para que el sol tenga dónde bajar en casa.",
 "Yo también habría llorado. Bastante más.","Mañana te hago una serpiente con la linterna del móvil.");
P("cartagena","Cartagena de Indias","Colombia","🇨🇴",10.42,-75.55,"America/Bogota","mar","faroles","rosa","Alguien vende cartas de amor sin firmar",
 "Libardo, escribe cartas | 3 corto gris #f0ead8 sombrero gafas",
 ["Escribo cartas de amor para quien no se atreve. Cobro por página. Por la verdad no cobro.","Un hombre me encargó una para su esposa. Ella, la misma tarde, me encargó otra para él.","Los senté en mi mesa, me fui a por café y tardé dos horas en volver."],
 ["¿Las cartas decían lo mismo?","Las dos pedían perdón por lo del cuñado. Nunca supe qué hizo el cuñado."],["¿Cómo empieza una buena carta?","Con una tontería. «Hoy vi un perro que andaba como tú». A partir de ahí, sola."],
 "Arepa de huevo crujiente | arepa | #eeb23f | #fff1c4","Un sobre con lacre | Vacío. La carta la ponéis vosotras.",
 "Hoy vi una paloma que andaba como tú.","¿Eso era la carta o un ataque?");
P("machupicchu","Machu Picchu","Perú","🇵🇪",-13.16,-72.55,"America/Lima","montana","niebla","turquesa","Una tejedora lleva un mapa escondido en la manta",
 "Yanet, tejedora | 3 trenzas negro #c43b5b sombrero poncho",
 ["En mi pueblo las mantas se leen. Esta raya es el río. Esta de aquí, el puente.","Mi madre tejió el camino a casa por si alguno se perdía. Éramos siete hermanos.","Ninguno se perdió nunca. Pero todos volvíamos a preguntar por dónde era."],
 ["¿Para qué preguntaban?","Para que ella nos lo explicara otra vez con el dedo, muy despacio."],["¿Qué tejerías de nosotras?","Dos rayas que se cruzan todo el rato. Y un punto suelto, que siempre lo hay."],
 "Sopa de quinua humeante | cuenco | #d9b45a | #6f9a3e","Una llama de lana | Mira mal a todo el mundo. Es su forma de querer.",
 "Esa llama tiene mi cara de los lunes.","Yo soy el punto suelto.");
P("uyuni","Salar de Uyuni","Bolivia","🇧🇴",-20.13,-67.49,"America/La_Paz","salar","estrellas","turquesa","El suelo es un espejo y alguien camina por el cielo",
 "Wilma, guía del salar | 3 trenzas negro #7c5cff sombrero bufanda",
 ["Cuando llueve, el salar se vuelve espejo. No se ve dónde acaba el suelo.","Una vez un niño me preguntó si podía pisar las estrellas o se rompían.","Le dije que pisara flojito. Cruzamos tres kilómetros de puntillas, los catorce del grupo."],
 ["¿Se rompió alguna?","Una. La pisé yo. No se lo contéis a nadie."],["¿Y si te pierdes ahí?","Te paras y esperas. En un sitio así, perderse es la mitad de la excursión."],
 "Salteña jugosa | empanada | #e0953f | #b4642a","Un cristal de sal | Sabe a mar que se quedó arriba.",
 "Voy a ir de puntillas al baño por si acaso.","He visto dos lunas. Me quedo la de abajo.");
P("atacama","San Pedro de Atacama","Chile","🇨🇱",-22.91,-68.2,"America/Santiago","desierto","estrellas","noche","La noche con más estrellas de todo el viaje",
 "Nahuel, cuida telescopios | 2 corto negro #35507a gafas lana",
 ["Trabajo de noche con un telescopio. Mi pega es cuidar que nadie encienda una linterna.","Aquí casi nunca llueve. Pero hay años que llueve un poco y el desierto se llena de flores.","Las semillas estaban abajo, esperando. Algunas llevaban años ahí, tranquilitas."],
 ["¿Y si no llueve?","Siguen esperando. No están tristes ni nada. Son semillas, cachái, saben hacerlo."],["¿Qué es lo más raro que has visto?","Una luz que se movía. Era mi jefe buscando las llaves del auto."],
 "Sopaipillas con pebre | sopaipilla | #e9a23c | #d8432f","Un frasco con arena y cielo | Agítalo y vuelve a ser de noche.",
 "¡Ha dicho cachái! ¡Estamos en casa!","Vale, no llores, que es solo una sopaipilla.");
P("valparaiso","Valparaíso","Chile","🇨🇱",-33.05,-71.62,"America/Santiago","mar","faroles","rosa","Un pintor sube con 43 colores de una misma casa",
 "Lautaro, pinta casas | 2 rizos castano #f2a03d barba",
 ["En mi cerro las casas se pintaban con lo que sobraba de los barcos. Por eso ninguna combina.","Una señora me pidió su casa «del color del mar». Hice cuarenta y tres pruebas.","A todas les decía que no. Que ese era el mar de ayer."],
 ["¿Cómo lo arreglaste?","Le puse una ventana más grande. Lloró, me dio un tecito y listo el pollo."],["¿De qué color nos pintarías?","A una color ascensor antiguo y a la otra color siesta. Juntas quedan regio."],
 "Chorrillana para compartir | plato | #c98a3a | #f4d169","Un ascensor de cerro en miniatura | Sube si lo empujas. Como el de verdad algunos días.",
 "Color ascensor antiguo soy yo. Lo tomo como piropo.","Yo soy color siesta. Me representa.");
P("concepcion","Concepción","Chile","🇨🇱",-36.83,-73.05,"America/Santiago","mar","lluvia","turquesa","Esta parada la pidió alguien que os conoce",
 "Señora Nena, vecina de toda la vida | 1 rizos blanco #d8577a gafas aros delantal",
 ["¡Mi niña! Pero si estái igualita. Ya, siéntese, que está lloviendo y el Biobío viene con pena.","Yo a la Vale le guardaba el pan. Llegaba con las rodillas peladas y el pelo hecho un nido.","Y usted es la Achi. Me la imaginaba más alta, pero tiene cara de buena persona."],
 ["¿Cómo era Vale de chica?","Mandona. Organizaba a todos los cabros de la cuadra y después les convidaba su colación."],["¿Nos da la bendición?","Ya la tienen hace rato, pues. Coman, que están en los huesos."],
 "Pan amasado con palta y tecito | pan | #e3b06b | #7fb04b","Una llave del portal de siempre | Ya no abre nada. Abre todo.",
 "No estoy llorando. Es la lluvia. Dentro del tren.","Tiene cara de saber todos tus secretos. Me siento a su lado.");
P("torres","Torres del Paine","Chile","🇨🇱",-50.94,-73.0,"America/Punta_Arenas","nieve","nieve","hielo","El viento de la Patagonia sube al tren sin billete",
 "Ingrid, guardaparques | 1 trenzas rubio #c9502e lana bufanda",
 ["Aquí el viento tiene nombre y horario. A las cuatro se lleva los gorros.","Tengo una caja con ciento doce gorros perdidos. Ninguno de mi talla.","Un invierno los colgué todos en la cerca. Cuando soplaba, parecía que saludaban."],
 ["¿Alguien volvió a por el suyo?","Un caballero, ocho años después. Se lo puso, me miró y se quedó a vivir en el pueblo."],["¿Has visto un puma?","Él me ha visto a mí. Es distinto. Nos respetamos los horarios."],
 "Chocolate caliente con calafate | taza | #6a3a2a | #5b3a8c","Un gorro perdido | El número 113. Alguien lo echará de menos.",
 "Este gorro es mío ahora. Lo dice el viento.","Ese señor no volvió por el gorro.");
P("buenosaires","Buenos Aires","Argentina","🇦🇷",-34.6,-58.38,"America/Argentina/Buenos_Aires","ciudad","estrellas","malva","Una librera regala libros con la última página arrancada",
 "Malena, librera de noche | 1 melena negro #5a3f8c gafas",
 ["Mi librería abre de diez de la noche a cuatro de la mañana. Los insomnes leen más.","Un cliente arrancaba la última página de cada novela. ¡Una barbaridad!","Lo seguí. Las pegaba en la pared de su cuarto. Decía que así nada se terminaba."],
 ["¿Lo denunciaste?","Me casé con él. Pero los libros se los presto contados, no soy tonta."],["¿Qué libro nos recomiendas?","Uno que las dos lean a la vez y se peleen. Tres páginas de ventaja ya es traición."],
 "Alfajor de dulce de leche | alfajor | #8a5630 | #f3e4c8","Una última página | Dice «y entonces». Nada más.",
 "Tú siempre haces trampa y lees el final.","Es investigación preventiva.");
P("rio","Río de Janeiro","Brasil","🇧🇷",-22.95,-43.2,"America/Sao_Paulo","mar","luciernagas","turquesa","Una bailarina sube con un solo zapato",
 "Iara, bailarina | 4 rizos negro #f2c230 aros",
 ["Perdí el zapato bailando, no pregunten cuándo. Creo que fue el jueves. O un jueves.","Mi profesora decía: el ritmo no se aprende, se deja de estorbar.","Un día se fue la luz en plena clase. Seguimos. Fue la vez que mejor bailamos."],
 ["¿Y si alguien baila fatal?","Mejor. Quien baila fatal no está pensando en la foto."],["¿Vas a buscar el zapato?","No, no. El zapato me buscará a mí. Lo eduqué bien."],
 "Pão de queijo recién hecho | pan | #f0c258 | #fff0b8","Un zapato dorado | El izquierdo. Por si aparece ella a por él.",
 "Yo no bailo fatal. Bailo con carácter.","Baila otra vez, que apago la luz.");
P("ciudaddelcabo","Ciudad del Cabo","Sudáfrica","🇿🇦",-33.92,18.42,"Africa/Johannesburg","mar","niebla","hielo","Se ha colado un pingüino. Tiene opiniones",
 "Bernardo, pingüino | pinguino",
 ["Buenas. No me miren así. En mi playa también entran ustedes y yo no digo nada.","Los míos regalamos piedras. Eliges una buena, la llevas en el pico y la dejas a sus pies.","A mi pareja le llevé la misma piedra once veces. La devolvía a la orilla para ver si volvía yo."],
 ["¿Y siempre volvías?","Once de once. A la doceava ya vino ella a buscarme."],["¿Tienes frío?","Voy de traje a todas partes. El frío me respeta."],
 "Pastel de especias y rooibos | te | #c4522e | #e0a95a","Una piedra lisa | La número doce. Trátala con respeto.",
 "¿Me regalarías una piedra once veces?","Te regalé un táper que nunca devolviste. Es parecido.");
P("baobabs","Avenida de los Baobabs","Madagascar","🇲🇬",-20.25,44.42,"Indian/Antananarivo","sabana","polvo","ambar","Los árboles están al revés y alguien sabe por qué",
 "Haja, cartero en bici | 4 corto negro #3a7d5c gorra",
 ["Reparto cartas en bicicleta. Doce kilómetros entre una puerta y la siguiente.","Dicen que estos árboles presumían tanto que alguien los plantó cabeza abajo.","Yo creo que lo eligieron ellos. Con las raíces arriba se oyen mejor las estrellas."],
 ["¿Cuál fue la carta más importante?","Una vacía. Solo decía el nombre en el sobre. La señora la abrió y sonrió dos días."],["¿No te cansas?","Mucho. Por eso tengo un baobab favorito. Me apoyo y le cuento quién ha escrito a quién."],
 "Buñuelos de arroz, mofo gasy | bunuelos | #e3a55c | #f6e2b5","Una semilla de baobab | Crece despacio. En unos mil años avisa.",
 "Mil años. Vamos a necesitar una maceta mejor.","Yo la riego. Bueno, tú me lo recuerdas.");
P("serengeti","Serengueti","Tanzania","🇹🇿",-2.33,34.83,"Africa/Dar_es_Salaam","sabana","estrellas","ambar","Una veterinaria acaba de ayudar a nacer a alguien muy alto",
 "Neema, veterinaria | 5 trenzas negro #8b9a3b gafas",
 ["Perdón por las botas. Acabo de ver nacer a una jirafa. Caen de dos metros, ¿sabían?","Lo primero que hacen en la vida es darse un golpe tremendo.","Y antes de una hora ya están de pie, temblando, como si dijeran: vale, ¿y ahora qué?"],
 ["¿Le pusiste nombre?","Martes. No es martes. Tenía cara de martes."],["¿Qué hace la madre?","La empuja con el hocico para que se levante. Sin prisa, pero sin parar. Como las buenas madres."],
 "Chapati con coco y lentejas | pan | #dfae6a | #c9702b","Una jirafa de madera | Se cae mucho. Se levanta siempre.",
 "Yo tardo más de una hora en levantarme.","Y también tiemblas y dices «y ahora qué».");
P("giza","Guiza","Egipto","🇪🇬",29.98,31.13,"Africa/Cairo","desierto","estrellas","ambar","Un vigilante nocturno juega al ajedrez con la Esfinge",
 "Mahmud, vigilante de noche | 3 corto gris #7a6a4a bigote bufanda",
 ["Vigilo la Esfinge. Es un trabajo tranquilo: en cuatro mil quinientos años no se ha movido.","Por las noches le monto el tablero de ajedrez. Yo muevo mis piezas y las suyas.","Voy perdiendo. No me lo explico."],
 ["¿Hace trampas?","Todavía no la he pillado. Pero esa sonrisa no es normal."],["¿Qué le cuenta?","Lo del trabajo, lo de mi mujer, lo de la rodilla. Escucha muy bien. Le falta dar consejos."],
 "Koshari con cebolla crujiente | cuenco | #c98b3e | #b03a2a","Un peón de ajedrez | Lo encontró entre las patas de la Esfinge. Eso dice.",
 "Te gana a ti, me gana a mí. Que juegue ella.","Tú también tienes esa sonrisa cuando mientes.");
P("petra","Petra","Jordania","🇯🇴",30.33,35.44,"Asia/Amman","desierto","faroles","rosa","Hay que cruzar un desfiladero de velas para llegar",
 "Samar, enciende las velas | 2 largo negro #a33e5c panuelo",
 ["Las noches de visita encendemos más de mil velas en el suelo del desfiladero. Una a una.","Todo el mundo cruza callado. Nadie se lo pide. Les sale.","Al final del todo aparece la fachada rosa y siempre hay alguien que aprieta una mano."],
 ["¿Y quién las apaga?","Yo también. Es la parte bonita. Me quedo sola y les doy las buenas noches por orden."],["¿Se ha perdido alguien?","Mi hermano. Se paró a mirar el cielo y llegó a cenar un día tarde."],
 "Mansaf en miniatura | plato | #efe2c4 | #a9683a","Un cabo de vela | Le queda media hora de luz. Para una ocasión.",
 "Dame la mano. No, no pasa nada. Dámela.","Ya la tenías cogida desde el desfiladero.");
P("jaffa","Jaffa","Israel","🇮🇱",32.05,34.75,"Asia/Jerusalem","mar","estrellas","turquesa","Un naranjo flota en el aire y tiene dueña",
 "Tzipora, cuida un naranjo | 1 rizos gris #e58a2b gafas aros",
 ["En una callejuela de Jaffa hay un naranjo colgado del aire, dentro de una maceta enorme.","Los turistas creen que es arte. Y lo es. Pero alguien tiene que regarlo, ¿no?","Me subo a la escalera, le echo agua y le digo: tú tranquilo, que raíces no es lo mismo que suelo."],
 ["¿Le contesta?","Da naranjas. ¿Qué más quieres que te diga un árbol?"],["¿Tú también viniste de lejos?","Todo el mundo aquí vino de lejos. Por eso discutimos tanto y cocinamos tan bien."],
 "Sabich con mucho tahini | pita | #e6bd7a | #6a3f7a","Una maceta con alas | Para plantar lo que sea, donde sea.",
 "Raíces no es lo mismo que suelo. Me la guardo.","Esa señora es mi tía. Todas son mi tía.");
P("capadocia","Capadocia","Turquía","🇹🇷",38.64,34.83,"Europe/Istanbul","montana","globos","rosa","Un globo pide permiso para amarrar en vuestra ventana",
 "Defne, piloto de globo | 1 melena castano #e0554f gafas bufanda",
 ["¿Les importa si ato el globo a su vagón? Es solo un momento. Voy sin prisa y sin volante.","La gente me pregunta siempre adónde vamos. Yo les digo: adonde quiera el aire.","Los nerviosos preguntan otra vez a los cinco minutos. A los diez ya no pregunta nadie."],
 ["¿Alguna vez da miedo?","Al despegar. Luego te das cuenta de que no se mueve nada. Solo se mueve la tierra."],["¿Dónde has aterrizado más raro?","En una boda. Me sentaron en la mesa de los primos."],
 "Pide de queso recién horneado | pan | #e2aa5a | #fbe3a2","Una cesta de globo diminuta | Caben un garbanzo y un sueño.",
 "¿Un vehículo sin volante? Ni hablar.","Conducir contigo ya es un poco así.");
P("estambul","Estambul","Turquía","🇹🇷",41.01,28.98,"Europe/Istanbul","mar","lluvia","malva","El gato más importante de la ciudad exige asiento",
 "Paşa, gato callejero | gato",
 ["Miau. Era broma, hablo perfectamente. Vengo de inspeccionar siete pescaderías.","En esta ciudad los gatos no tenemos dueño. Tenemos empleados. Unos quince millones.","Dormí en una librería, una mezquita y un barco. Siempre había alguien que decía «no lo despiertes»."],
 ["¿Cuál es tu sitio favorito?","El regazo que esté más calentito y con más prisa por levantarse."],["¿Te quedas con nosotras?","Un ratito. Ese «ratito» lo decido yo y puede durar años."],
 "Simit con sésamo y té | rosco | #c98438 | #f5dfaa","Un cascabel sin gato | Si suena de noche, no preguntéis.",
 "Shhh. No lo despiertes.","Llevo una hora sin mover la pierna. Vale la pena.");
P("santorini","Santorini","Grecia","🇬🇷",36.46,25.38,"Europe/Athens","mar","estrellas","turquesa","Alguien pinta cada noche la isla para que amanezca blanca",
 "Stavros, pinta paredes | 2 corto blanco #3f7fc4 bigote boina",
 ["Todo esto es blanco porque lo pintamos. Cada primavera. No se pinta solo, ¿eh?","Mi mujer hacía las cúpulas azules y yo las paredes. Ella siempre me manchaba. Siempre.","En nuestra casa hay una pared blanca con una mano azul. Esa no la repinto."],
 ["¿Es la mano de ella?","La suya encima de la mía. Fue una guerra larga. Ganó."],["¿Cuál es el truco del blanco?","Tres capas y no mirar el reloj. Y una radio con canciones que te sepas."],
 "Tomatokeftedes y queso feta | brocheta | #d2542f | #ffffff","Una cúpula azul | Mancha un poco los dedos. Es parte del encanto.",
 "Si pintamos el salón, te mancho seguro.","Ya lo sé. Llevaré ropa vieja.");
P("roma","Roma","Italia","🇮🇹",41.89,12.49,"Europe/Rome","ciudad","estrellas","ambar","Una señora recoge las monedas de la fuente y lee los deseos",
 "Ornella, pesca monedas | 1 mono castano #4a7a5a aros",
 ["Recogemos las monedas de la fuente con una escoba larga. Van para quien no tiene.","Mis compañeros solo ven dinero. Yo voy adivinando los deseos por cómo cayeron.","Una moneda de canto es un examen. Dos pegadas, está claro lo que es."],
 ["¿Qué deseo se repite más?","«Que todo siga igual». La gente es más feliz de lo que dice."],["¿Tú qué pides?","Que nadie tire las llaves otra vez. Tres juegos este mes."],
 "Tonnarelli cacio e pepe | cuenco | #f0d68a | #3a2d22","Dos monedas pegadas | No se separan ni con agua caliente. Lo hemos probado.",
 "Yo pedí que todo siga igual. Contigo.","Yo pedí otro plato de esta pasta.");
P("venecia","Venecia","Italia","🇮🇹",45.44,12.33,"Europe/Rome","agua","niebla","malva","La niebla ha escondido la ciudad. Sube quien la encuentra",
 "Tullio, gondolero jubilado | 1 corto blanco #26364f barba sombrero",
 ["Con niebla no se rema con los ojos, se rema con la oreja. Cada puente suena diferente.","Una noche llevé a una pareja que discutía por el camino al hotel. Media hora discutiendo.","Me callé y di tres vueltas a la misma isla. A la tercera ya se estaban riendo."],
 ["¿Les cobró las tres vueltas?","Una. Las otras dos eran medicina y yo no soy médico."],["¿No echa de menos remar?","Remo en la bañera. Mi mujer finge que hay corriente."],
 "Cicchetti de bacalao | pan | #f4ead2 | #7a4a2a","Un remo pequeñito | Para salir de las discusiones dando rodeos.",
 "La próxima vez que discutamos, tres vueltas a la manzana.","Con helado en la segunda.");
P("paris","París","Francia","🇫🇷",48.86,2.29,"Europe/Paris","ciudad","lluvia","noche","Una panadera roba cinco minutos cada madrugada",
 "Colette, panadera | 0 mono pelirrojo #e9e2f0 panuelo delantal",
 ["Me levanto a las tres. París a esa hora es mía, de los barrenderos y de una paloma.","El pan tarda lo que tarda. Le puedes gritar, que no sube antes. Lo tengo comprobado.","Así que mientras tanto subo a la azotea cinco minutos y veo apagarse la torre."],
 ["¿Tiene un secreto su pan?","Lo dejo dormir toda la noche. A la gente también le funciona."],["¿Qué piensa en esos cinco minutos?","En nada. Me costó veinte años aprenderlo."],
 "Croissant que cruje demasiado | cruasan | #dc9440 | #f7d08a","Una miga gigante | No es una miga. Es el croissant que se le cayó a Vale.",
 "Se me cayó. No fue adrede. Bueno.","El pan duerme toda la noche. Aprende.");
P("londres","Londres","Reino Unido","🇬🇧",51.5,-0.12,"Europe/London","ciudad","niebla","noche","El relojero que cuida la campana más puntual del mundo",
 "Percy, da cuerda al reloj | 0 calva gris #4a5568 bigote gafas",
 ["Al gran reloj lo ajustamos con monedas viejas. Un penique encima del péndulo y va más deprisa.","Menos de medio segundo al día. Con una moneda se cambia la hora de una ciudad.","Una noche puse una de más. Todo Londres llegó antes a casa y nadie supo por qué."],
 ["¿Lo despidieron?","Me trajeron una taza de té. Aquí es lo máximo que se puede hacer por alguien."],["¿Usted llega puntual?","Jamás. En casa del relojero, cuchara de palo."],
 "Scone con nata y mermelada | bunuelos | #e4b777 | #c93a55","Un penique antiguo | Póngalo encima de un rato bueno para que dure.",
 "¿Se puede poner al revés para dormir más?","Pon dos, que mañana no quiero madrugar.");
P("edimburgo","Edimburgo","Reino Unido","🇬🇧",55.95,-3.19,"Europe/London","montana","lluvia","hielo","Un fantasma muy educado pregunta si está ocupado",
 "Morag, guía de fantasmas | 0 largo pelirrojo #2f5d50 boina bufanda",
 ["Hago visitas de fantasmas por los callejones. En doce años no he visto ni uno.","Pero cada noche cuento el grupo al salir y al volver. Y siempre vuelve uno más.","Ya ni pregunto. Le guardo sitio y le cobro como estudiante."],
 ["¿Es simpático?","Aplaude al final. Es el único que aplaude cuando llueve."],["¿Hay alguno en este tren?","No. Bueno. ¿Esa manta estaba ya doblada cuando llegaron?"],
 "Galletas de mantequilla y té | galleta | #ecc98a | #b98244","Un silbato de guía | Si lo soplas, alguien aplaude.",
 "Yo no doblé la manta. ¿Tú doblaste la manta?","Yo no he doblado una manta en mi vida.");
P("reikiavik","Reikiavik","Islandia","🇮🇸",64.14,-21.93,"Atlantic/Reykjavik","nieve","aurora","verde","Las luces del norte han llegado antes que vosotras",
 "Sigga, conduce la quitanieves | 0 trenzas rubio #3f74b5 lana bufanda",
 ["En mi país, si vas a hacer una carretera y hay una roca de elfos, la carretera se aparta.","No es que creamos. Es que tampoco cuesta nada ser amable.","Yo con la quitanieves hago lo mismo. Hay una curva que rodeo y nadie me ha dicho nada."],
 ["¿Los has visto?","Una mañana la roca estaba limpia de nieve y yo no había pasado todavía."],["¿Qué se hace en una noche tan larga?","Piscina caliente, sopa y amigos. En ese orden y otra vez."],
 "Sopa de cordero | cuenco | #a9773f | #e08a3a","Una piedra que no hay que mover | Ponedla donde quiera ella.",
 "Esta piedra quiere estar en tu mesita.","Bañera caliente, sopa y tú. En ese orden.");
P("tromso","Tromsø","Noruega","🇳🇴",69.65,18.96,"Europe/Oslo","nieve","aurora","verde","Aquí el sol lleva semanas durmiendo",
 "Aslak, pescador | 0 corto rubio #b8443a barba lana",
 ["En invierno el sol no sale durante casi dos meses. Se va a dormir y nos deja la llave.","El día que vuelve, los niños comen bollos y salen a saludarlo. Aparece unos minutos y ya.","Mi hijo pequeño le gritó: «¡Has tardado mucho!». Y todos pensamos lo mismo."],
 ["¿No se hace duro?","A ratos. Por eso ponemos velas en las ventanas. No para ver, para que te vean."],["¿Y en verano?","No se pone nunca. Pinto la casa a medianoche y el vecino corta el césped. Un desastre."],
 "Bollo relleno de crema | tarta | #dda35a | #5a2f24","Una vela de ventana | Para que la otra sepa que estás en casa.",
 "Yo te dejo la luz del pasillo. Es lo mismo.","Por eso siempre llego bien.");
P("copenhague","Copenhague","Dinamarca","🇩🇰",55.68,12.59,"Europe/Copenhagen","agua","nieve","malva","Una arquitecta diseña sillas para dos personas y media",
 "Freja, hace muebles | 0 melena rubio #d9a62e gafas",
 ["Diseño sillas. Es más difícil que un rascacielos: al rascacielos no se le sienta nadie encima.","Una pareja me pidió un sofá para dos. Medí, dibujé, lo entregué. Lo devolvieron.","Se sentaban siempre en la misma esquina. Sobraba medio sofá."],
 ["¿Qué hiciste con el sofá?","Lo corté. Ahora es un sofá para dos personas que ocupan una. Se vende muchísimo."],["¿Cuál es la silla perfecta?","La que tiene una chaqueta encima. Significa que alguien vive ahí."],
 "Rollo de canela | rosco | #c8834a | #fff3df","Una sillita de madera | Con una chaqueta diminuta encima.",
 "Eso de la chaqueta lo has escrito tú.","Mi silla no es desorden. Es diseño danés.");
P("amsterdam","Ámsterdam","Países Bajos","🇳🇱",52.37,4.9,"Europe/Amsterdam","agua","lluvia","noche","Un buzo rescata bicicletas del fondo del canal",
 "Joost, pesca bicicletas | 0 corto castano #e0722f barba",
 ["Sacamos miles de bicis al año del fondo de los canales. Miles. Nadie sabe cómo llegan.","Una salió con la cesta intacta. Dentro había un candado cerrado, muy bien cerrado.","Alguien la protegió de los ladrones y se le olvidó protegerla del agua."],
 ["¿Encontró a la dueña?","Sí. Me dijo: «Ah, ahí la dejé». Como quien encuentra unas gafas."],["¿Qué más hay ahí abajo?","Un piano. Los días de corriente, los patos juran que suena."],
 "Stroopwafel sobre el té | galleta | #c98a45 | #8a4f22","Un timbre de bicicleta | Aún tiene agua. Suena a pato.",
 "Eso me pasa a mí con las llaves.","Y conmigo en el supermercado.");
P("praga","Praga","Chequia","🇨🇿",50.09,14.41,"Europe/Prague","agua","nieve","malva","Una titiritera sube con alguien en la maleta",
 "Milena, titiritera | 0 mono castano #8c3f5e aros gafas",
 ["No se asusten si la maleta habla. Es Honza. Es de madera y muy maleducado.","Lo hizo mi abuelo durante un invierno sin nada que comer. Decía que era para no estar solos.","Honza ha hecho reír a cuatro generaciones y todavía no ha dado las gracias a nadie."],
 ["¿Podemos saludarlo?","Dice que mañana. Que ya se ha quitado los hilos y le da vergüenza."],["¿Qué es lo más difícil?","Que respire. Si el muñeco no respira, nadie le cree. Con las personas pasa igual."],
 "Trdelník con azúcar y canela | rosco | #d09a55 | #f9e6c0","Una marioneta con un hilo | Solo uno. El de saludar.",
 "Honza me cae bien. Tenemos el mismo carácter.","Ha dicho tu nombre. La maleta. Lo he oído.");
P("samarcanda","Samarcanda","Uzbekistán","🇺🇿",39.65,66.98,"Asia/Samarkand","desierto","estrellas","turquesa","Una restauradora busca el azul que falta",
 "Dilnoza, restaura mosaicos | 2 trenzas negro #1f7a9c panuelo aros",
 ["Llevo nueve años con la misma pared. Tiene unos cien mil trocitos. Yo he puesto treinta mil.","Hay un azul que ya nadie sabe hacer. Pruebo una mezcla cada viernes.","Se acerca. Mi aprendiz dice que es el mismo. Yo le digo que mire otra vez, con hambre."],
 ["¿Y si no lo encuentras?","Dejaré un hueco. El que venga después tendrá algo que buscar. Es un regalo."],["¿Qué haces cuando te cansas?","Doy tres pasos atrás. De cerca siempre parece que falta todo."],
 "Pan redondo con sello | pan | #d99c4c | #f1d193","Una tesela azul | Casi el azul. Casi.",
 "Tres pasos atrás. Eso me lo apunto.","Y con hambre. Eso ya lo hago yo sola.");
P("gobi","Desierto del Gobi","Mongolia","🇲🇳",43.5,104.0,"Asia/Ulaanbaatar","sabana","estrellas","noche","Una casa redonda se ha mudado al lado de la vía",
 "Oyuna, vive en una yurta | 1 trenzas negro #3b6fb0 lana bufanda",
 ["Mi casa se monta en un par de horas. La puerta mira siempre al sur. Lo demás da igual.","Nos mudamos cuatro veces al año. La gente cree que así no tienes hogar.","Pero la tetera va siempre en el centro. Donde está la tetera, estás en casa."],
 ["¿Quién carga la tetera?","Mi abuela. En moto. No se la confía a nadie."],["¿Y si llega alguien de noche?","Entra. No se pregunta. Primero té, después el nombre."],
 "Té con leche y buuz al vapor | bollos | #f3e6d2 | #a5673a","Una tetera abollada | Donde esté, estáis en casa.",
 "La nuestra es la freidora de aire. Va siempre en el centro.","Primero té, después el nombre. Qué bien.");
P("muralla","Gran Muralla","China","🇨🇳",40.43,116.57,"Asia/Shanghai","montana","niebla","hielo","Un mensajero corre de torre en torre con un recado",
 "Abuelo Lin, cuenta escalones | 1 calva blanco #a83232 barba gafas",
 ["He contado los escalones de mi tramo cuarenta veces. Nunca me da el mismo número.","Mi nieta dice que es porque hablo mientras cuento. Tiene razón, pero no pienso callarme.","Antes avisaban con humo de torre a torre. Ahora ella me manda un corazón por el móvil."],
 ["¿Usted le contesta?","Con una foto de mi pulgar. No es adrede. Ya es tradición."],["¿Cuántos escalones hay?","Los justos para llegar cansado y con ganas de contarlo."],
 "Empanadillas al vapor | bollos | #f7ecd8 | #7fae5a","Un farol de torre | Una luz: todo bien. Dos: hay cena.",
 "Dos luces. Siempre dos luces.","Voy a mandarte mi pulgar todos los días.");
P("seul","Seúl","Corea del Sur","🇰🇷",37.55,126.99,"Asia/Seoul","ciudad","nieve","rosa","Alguien colecciona las llaves de los candados del amor",
 "Ha-eun, cerrajera | 1 melena negro #e66a8a gafas",
 ["En la torre de la colina la gente cuelga candados y tira la llave. Muy romántico.","Pero luego algunos vuelven. «Es que era el candado de la bici». Y me llaman a mí.","He abierto doscientos. Ni una sola vez fue por desamor. Siempre era la bici."],
 ["¿Tú colgaste uno?","Con clave. 1, 2, 3, 4. Si alguien lo quiere abrir, que entre."],["¿Qué haces con las llaves perdidas?","Un móvil para mi ventana. Suena precioso cuando nieva."],
 "Tteokbokki picante | cuenco | #dd3f2b | #f8e2d0","Un candado abierto | Se queda porque quiere.",
 "Yo no te pongo candado. Te pongo la manta.","Pica muchísimo. No, no, estoy bien. Agua.");
P("tokio","Tokio","Japón","🇯🇵",35.68,139.76,"Asia/Tokyo","ciudad","lluvia","malva","Alguien devuelve paraguas perdidos con un mensaje dentro",
 "Kaori, objetos perdidos | 1 corto negro #42568c gafas",
 ["En mi oficina de objetos perdidos entran miles de paraguas cada vez que llueve.","Casi nadie viene a por ellos. Así que a algunos les dejo una nota dentro, enrollada.","Cuando alguien lo abre por fin, le cae encima un papel: «Que hoy te salga bien»."],
 ["¿Alguien te ha respondido?","Un paraguas volvió con otra nota: «Salió bien». Lo tengo en el armario."],["¿Lo más raro que guardas?","Una tarta de cumpleaños. Pusimos velas. No íbamos a dejarla sola."],
 "Ramen de medianoche | cuenco | #e7b45a | #f7ead0","Un paraguas transparente | Ábrelo despacio. Lleva algo dentro.",
 "Quiero esconderte notas en el paraguas.","Yo pierdo el paraguas antes de leerlas.");
P("kioto","Kioto","Japón","🇯🇵",34.97,135.77,"Asia/Tokyo","montana","petalos","rosa","Un zorro muy elegante vigila las puertas rojas",
 "Kon, zorro mensajero | zorro",
 ["Con permiso. Soy zorro de santuario. Contrato fijo. Llevo mensajes entre la gente y el arroz.","Hay miles de puertas rojas en mi montaña. Cada una la puso alguien que quería dar las gracias.","Mucha gente entra a pedir. Los que me gustan son los que vuelven solo a decir «salió»."],
 ["¿Se puede pedir algo hoy?","Una cosa. Cortita. Y si os sale, volved a contármelo."],["¿Eres un zorro de verdad?","¿Y vosotras sois personas de verdad, a estas horas, en un tren?"],
 "Inari, arroz en tofu dulce | bollos | #d99a4a | #fff8ea","Una puertecita roja | Pasad por ella cuando algo os salga bien.",
 "He pedido lo de siempre.","Yo he pedido que se cumpla lo tuyo.");
P("halong","Bahía de Ha Long","Vietnam","🇻🇳",20.91,107.18,"Asia/Bangkok","mar","farolillos","turquesa","Un barco vende sopa entre montañas que flotan",
 "Linh, cocina en un barco | 2 mono negro #3aa17e delantal",
 ["Vendo sopa remando. Entre esas rocas hay pasillos que solo conocen los barcos pequeños.","Cuentan que las islas son las joyas que escupió un dragón para proteger la bahía.","Mi hija pregunta si el dragón se quedó sin dientes. Le digo que le hacemos sopa por eso."],
 ["¿El dragón se come la sopa?","Por la mañana la olla está vacía. Mi marido dice que ha sido él. Mi marido miente fatal."],["¿Cuál es el truco del caldo?","Que hierva flojito toda la noche y que nadie le levante la tapa por curiosidad."],
 "Pho con hierbas frescas | cuenco | #d9a663 | #5ea04a","Un diente de dragón | Es una caracola. No se lo digáis a la niña.",
 "Tú eres la que levanta la tapa.","Solo un poquito. Por ciencia.");
P("angkor","Angkor Wat","Camboya","🇰🇭",13.41,103.87,"Asia/Phnom_Penh","selva","luciernagas","ambar","Los árboles abrazan los templos y no piensan soltarlos",
 "Sopheap, jardinero de ruinas | 3 corto negro #6a8a4a sombrero",
 ["Mi trabajo es convencer a los árboles de que no se coman el templo.","Pero hay uno que si lo quitas, se cae el muro. Y si se cae el muro, se muere el árbol.","Llevan siglos sujetándose. Ya no se sabe quién aguanta a quién."],
 ["¿Y qué haces con ese?","Le barro las hojas y le doy los buenos días a los dos."],["¿Te da miedo estar solo?","Hay ranas, grillos y monjes que madrugan. Silencio, lo que se dice silencio, aquí no hay."],
 "Amok en hoja de plátano | hoja | #e4b24a | #4e8a3c","Una raíz con forma de mano | Sujeta papeles, llaves y lo que haga falta.",
 "Quién aguanta a quién es una pregunta interesante.","Los martes tú. El resto, yo.");
P("bangkok","Bangkok","Tailandia","🇹🇭",13.74,100.49,"Asia/Bangkok","agua","farolillos","malva","Una conductora de tuk-tuk conoce el atajo al amanecer",
 "Ploy, conduce un tuk-tuk | 2 melena negro #e04f8a gafas",
 ["Mi tuk-tuk tiene luces rosas, dos altavoces y ningún miedo.","Un señor muy serio me pidió ir deprisa al aeropuerto. Había atasco. Le puse karaoke.","Perdió el avión. Me manda una postal cada año. Firma: «El del puente»."],
 ["¿Qué cantasteis?","Una balada tremenda. Tres semáforos. El de al lado hizo los coros."],["¿Cuál es el atajo?","Cruzar el mercado de flores a las cuatro. No es más corto. Es que huele muy bien."],
 "Mango con arroz glutinoso | plato | #f7b52e | #fffaf0","Una guirnalda de jazmín | Huele a las cuatro de la mañana.",
 "Yo canto, tú haces los coros. Como en el coche.","No tenemos coche. Es la ducha.");
P("agra","Agra","India","🇮🇳",27.17,78.04,"Asia/Kolkata","agua","niebla","rosa","Un palacio blanco cambia de color según quién lo mire",
 "Kabir, prepara té en la estación | 3 corto negro #c96a2b bigote",
 ["Chai, chai. Cuarenta años en el andén. El tren para dos minutos: da para un té y una frase.","Todos vienen a ver el gran monumento al amor. Lo hizo un emperador. Tardó unos veinte años.","Yo a mi mujer le hago el té cada mañana. Llevo más años que él y no he usado ni un elefante."],
 ["¿Qué frase le dice a la gente?","«Cuidado, que quema». Sirve para el té y para casi todo."],["¿Y ella qué dice del té?","Que le falta azúcar. Desde 1986. Yo sigo intentándolo."],
 "Chai con jengibre y samosa | te | #c98a55 | #d99a3f","Un vasito de barro | Se hace para un solo té. Este se ha librado.",
 "Le falta azúcar. Pero sigue intentándolo.","Sin elefante también vale, ¿no?");
P("katmandu","Katmandú","Nepal","🇳🇵",27.71,85.32,"Asia/Kathmandu","nieve","banderas","hielo","Una sherpa explica cómo se sube una montaña sin prisa",
 "Pasang, guía de montaña | 2 trenzas negro #d8433a lana bufanda",
 ["He subido muy alto. La gente cree que lo difícil es la cima. Lo difícil es el martes.","El tercer día, cuando no se ve nada y llevas los calcetines mojados. Eso es la montaña.","Ahí siempre paro y saco galletas. He visto a gente fortísima llorar con una galleta."],
 ["¿Qué les dices?","«Hasta esa piedra». Nunca digo la cima. Solo hasta esa piedra. Y luego otra."],["¿Qué dicen las banderas?","Llevan oraciones escritas. El viento las lee y las reparte. Es el mejor cartero del mundo."],
 "Momos con salsa picante | bollos | #f6ead6 | #cf4a2c","Una banderita de colores | Colgadla donde haya corriente.",
 "Hasta esa piedra. Mañana, igual.","Yo llevo las galletas. Siempre.");
P("bali","Bali","Indonesia","🇮🇩",-8.28,115.17,"Asia/Makassar","agua","luciernagas","turquesa","Hoy en la isla no se enciende ninguna luz",
 "Wayan, toca en una orquesta | 3 corto negro #7a4fb0 panuelo",
 ["En mi isla hay un día al año en que todo se para. Ni luces, ni coches, ni aviones.","Se llama Nyepi, el día del silencio. La gente se queda en casa y no hace nada. A propósito.","La primera vez que mi hijo vio las estrellas esa noche, preguntó quién las había encendido."],
 ["¿Y qué le contestaste?","Que nadie. Que siempre estaban ahí y éramos nosotros los que hacíamos ruido."],["¿Por qué te llamas Wayan?","Porque nací el primero. Aquí muchos primeros se llaman así. En mi orquesta hay seis."],
 "Nasi campur en hoja | hoja | #f3ead4 | #d5552f","Una campanita de gamelán | Suena más bonito el silencio de después.",
 "Un día sin hacer nada. Lo pongo en el calendario.","Ya lo tenemos. Se llama domingo.");
P("sidney","Sídney","Australia","🇦🇺",-33.86,151.21,"Australia/Sydney","mar","estrellas","malva","Una cantante de ópera solo canta en la ducha",
 "Matilda, acomodadora de la ópera | 0 rizos pelirrojo #2f5fa8 aros",
 ["Trabajo en la ópera, pero no canto. Acomodo. Llevo linterna y muchísima discreción.","Un día se retrasó la función. Mil quinientas personas esperando. Y a mí me dio por tararear.","Se me olvidó que llevaba el micrófono de los avisos."],
 ["¿Qué pasó?","Silencio. Y luego un señor de la última fila gritó: «¡Otra!». Era mi padre. Pero contó."],["¿Cantarás algún día en serio?","Los jueves, cuando se van todos. Los asientos vacíos son un público estupendo."],
 "Pavlova con fruta | tarta | #fffaf2 | #e2405e","Una linterna de acomodadora | Alumbra lo justo para encontrar tu sitio.",
 "En la ducha yo también lleno estadios.","¡Otra! ¡Otra!");
P("tekapo","Lago Tekapo","Nueva Zelanda","🇳🇿",-44.0,170.48,"Pacific/Auckland","nieve","estrellas","noche","Una oveja insomne pide que la cuenten",
 "Dorotea, oveja con insomnio | oveja",
 ["Buenas noches. Sé lo que estáis pensando. Todo el mundo se duerme contándonos. ¿Y nosotras, qué?","He probado a contar personas. Pero os movéis mucho y siempre hay una que se va al baño.","Aquí el cielo está protegido por ley. Apagan las farolas para que se vea. Es un detalle."],
 ["¿Quieres que te contemos?","Una. Ya está. Qué bien lo hacéis. Me pesan los párpados."],["¿Qué te quita el sueño?","Una vez salté una valla y no recuerdo si volví. Pienso mucho en eso."],
 "Tostada con miel de manuka | pan | #e0a546 | #f3c95a","Un ovillo de lana | De Dorotea. Ha dicho que tiene más.",
 "Una. Dos. ¿Se ha dormido? Se ha dormido.","Tres somos nosotras. Buenas noches.");
P("rapanui","Rapa Nui","Chile","🇨🇱",-27.12,-109.35,"Pacific/Easter","costa","estrellas","malva","Los gigantes de piedra miran hacia vuestra ventana",
 "Tía Merahi, cuida a los moái | 3 largo negro #d9622e aros",
 ["Esta es la última parada antes de que el tren dé la vuelta. Después, puro mar.","A los moái casi todos los ponían mirando al pueblo, no al mar. Vigilaban a los suyos.","De chica yo les contaba mis cosas. No contestan, pero ninguno se ha ido."],
 ["¿Cómo los movieron?","Dicen los viejos que caminaron. Yo les creo. He visto moverse cosas más pesadas por cariño."],["¿Y ahora qué viene?","La segunda vuelta. El tren pasa por los mismos sitios, pero ustedes ya no son las mismas."],
 "Po'e, pan dulce de plátano | pan | #a8632f | #f0b85a","Un moái que mira hacia dentro | Ponedlo mirando a la cama. Vigila a las suyas.",
 "Cincuenta noches contigo en un tren. Otra vuelta, por favor.","Yo no me he bajado en ninguna.");

window.TREN = { L };
})();
