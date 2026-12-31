/* =====================================================================
   Vachi · 🎩 La vuelta al mundo en 50 noches — 1/2: la historia
   (Achi, 31 dic: "más interesante, con más giros, texto más inteligente
   y profundo, algo que captura más del tren nocturno"). Aprobada el 31 dic.
   Cada escena va después del invitado de esa noche. Una línea, una cosa:
     Nombre: lo que dice        * lo que se ve o se oye      > telegrama
     #papel título | texto      #golpes 3    #toca 3 | texto del botón
     #entra Punto   #sale       #osc  #luz   #decide  #carta  #cartas  #permiso
   queda:1 = el invitado sigue en el compartimento durante la escena.
   res = lo que se apunta en la libreta. hilo = ciudades que quedan unidas.
   No cambiar los textos de tren-datos.js: muchas pistas están allí.
   ===================================================================== */
window.TRAMA = (()=>{
"use strict";
/* La noche normal que Vale recuerda en Bali. Es inventada: si Achi cuenta una de verdad, se cambia aquí y en ningún sitio más. */
const MARTES = `Vale: Un martes tú llegaste empapada y yo había hecho sopa. No pasó nada más. Lo pienso muchísimo.
Achi: La sopa estaba salada.
Vale: La sopa estaba salada.`;
const FALTA = "FALTA UN DÍA EN EL MUNDO Y CREEN QUE LO LLEVA ESTE TREN STOP TENÉIS CINCUENTA NOCHES Y YA HAN EMPEZADO STOP", TAPAOS = "NO LE PREGUNTÉIS A REMEI QUÉ DÍA ES STOP TAPAOS LOS PIES STOP N.";
const E = {};
const GENTE = { Remei:["revisora del tren","1 mono gris #3d3a78 gafas gorra"], Punto:["inspector de la Compañía","1 corto gris #6b7080 bigote gafas sombrero"], "Señora Nena":["vecina de toda la vida","1 rizos blanco #d8577a gafas aros delantal"] };

/* ---- El primer telegrama: la primera noche que cada una sube después de estrenar la historia ---- */
E.telegrama = { t:"Falta un día", res:"Un telegrama firmado N. dice que falta un día en el mundo y que creen que lo lleva vuestro tren. En el compartimento de al lado, que está cerrado, alguien contesta a los golpes.", g:`
* Debajo del plato hay un papel. Todavía está tibio.
> ${FALTA} ${TAPAOS}
Vale: ¿Cómo va a faltar un día?
Achi: A mí me faltan casi todos los domingos.
#entra Remei
Vale: Remei. ¿Qué día es hoy?
* Remei pica el billete. Lo pica otra vez, en el mismo agujero.
Remei: De noche todavía no es ningún día. Por eso se viaja tan bien.
Achi: Qué bonito.
Vale: Qué bonito, y qué manera de no contestar.
#osc
* Remei baja la luz.
#golpes 3
* Tres golpes en la pared, despacio, como quien llama a una puerta que conoce.
Vale: ¿Quién viaja ahí al lado?
Remei: Nadie. Ese compartimento está cerrado desde que yo tenía el pelo negro.
#toca 3 | Contesta con tres golpes
* Al otro lado, alguien se lo piensa.
#golpes 4
* Y contesta con cuatro.
#luz` };

E.cartagena = { t:"La carta en blanco", queda:1, res:"Un hombre de gris le pagó una carta a Libardo y no supo dictarla. La mandó en blanco, a una tal R.", g:`
* Libardo cierra el tintero.
Libardo: Una vez vino un hombre de gris. Pagó una página por adelantado y no dictó nada. Estuvo una hora mirando el papel.
Achi: ¿No sabía qué decir?
Libardo: Al revés, señorita. El que no sabe qué decir habla muchísimo.
Vale: ¿Y qué hizo usted?
Libardo: Doblé la hoja en blanco y la metí en el sobre. Me pidió que pusiera una sola letra. Una R.
Libardo: Al salir miró el reloj de la plaza, después miró el suyo, y corrigió el de la plaza.` };

E.machupicchu = { t:"Cincuenta y una puntadas", queda:1, hilo:[["cartagena","machupicchu"]], res:"La manta de vuestra cama es el mapa del viaje y la tejió la madre de Yanet. Hay cincuenta paradas y cincuenta y una puntadas. En una esquina, dos letras: R y P.", g:`
Yanet: ¿Me dejan ver esa manta? La de su cama.
* La extiende en la mesa y la recorre con el dedo, sin llegar a tocarla.
Yanet: Esta la tejió mi madre.
Achi: No puede ser. Venía con el tren.
Yanet: Mi madre tejía caminos. Aquí está el mar. Aquí, una montaña que todavía no han visto. Cada puntada roja es una parada.
Vale: Cincuenta paradas.
Yanet: Cuéntelas.
* Vale las cuenta dos veces. La segunda, en voz alta, por si acaso.
Vale: Cincuenta y una.
Achi: Se le escaparía una de más.
Yanet: ¿A mi madre? No se le escapaba ni la sal.
* En una esquina hay dos letras bordadas, muy juntas. Una R y una P.` };

E.uyuni = { t:"El tren del revés", res:"En el espejo del salar, el compartimento cerrado tenía la luz encendida y dos siluetas dentro. En la ventana de verdad no había nadie.", g:`
* El tren va tan despacio que parece que lo lleven en brazos. Abajo, en el agua, viaja otro tren, del revés.
Achi: Ahí estamos. La tercera ventana.
* Vale saluda. Abajo, Vale saluda.
Achi: ¿Y la cuarta?
Vale: La cuarta es el compartimento cerrado.
Achi: Pues ahí abajo tiene la luz encendida.
* Hay dos siluetas. Una está sentada junto al cristal. La otra le pone algo sobre los hombros.
Vale: Asómate y mira la de verdad.
* Achi se asoma. La ventana de verdad está a oscuras. Vuelve a mirar abajo.
Achi: Vale. No te gires muy deprisa.
Vale: ¿Qué?
Achi: Nos están saludando.` };

E.valparaiso = { t:"El ascensor sube solo", res:"El ascensor en miniatura subió sin que nadie lo empujara. Traía un telegrama de N., escrito en el azul que Lautaro no consiguió colocar: la prueba 43, el mar de ayer.", g:`
#osc
* Apagáis la luz. En la balda, el ascensor en miniatura está abajo del todo.
* Y entonces sube. Solo. Despacito, con su ruido de cadena.
Vale: Lo has empujado tú.
Achi: Tengo las dos manos en una galleta.
* Llega arriba y se para. Debajo había un papel, doblado hasta parecer un billete.
#luz
> MAÑANA HAY PAN STOP NO PREGUNTÉIS POR MÍ STOP PREGUNTAD POR ELLA STOP N.
* Por detrás, el papel es azul. Hay algo escrito a lápiz, con letra de Lautaro.
#papel Prueba 43 | El mar de ayer. Todavía no lo ha querido nadie.
Vale: ¿Quién es «ella»?
* En el pasillo, los pasos de Remei se paran un momento. Luego siguen.` };

E.concepcion = { t:"N.", queda:1, hilo:[["valparaiso","concepcion"]], res:"La Señora Nena fue la cocinera del tren y os eligió a vosotras. Dice que N. es ella, y que Remei no miente: omite.", g:`
Vale: Señora Nena. Los telegramas son suyos.
Señora Nena: ¿Y quién más iba a andar prometiendo pan? N de Nena, pues.
Achi: ¿Y qué hace usted metida en esto?
Señora Nena: Yo cocinaba en este tren, mija. Dos ollas, un hornillo y el mundo entero subiéndose con hambre.
Vale: Nunca me lo contó.
Señora Nena: Nunca preguntaste. A una vecina nadie le pregunta de dónde viene. Creen que una nace en el portal.
Señora Nena: Cuando supe que lo iban a cerrar, le escribí a la Remei. Le puse: tengo a dos.
Señora Nena: Una organiza a todo el mundo y después convida su colación. La otra tiene cara de buena persona y se ríe con la boca llena.
* Achi intenta decir algo, pero tiene la boca llena.
Vale: ¿Y el día que falta? ¿Lo tiene Remei?
* La Señora Nena dobla el paño en cuatro. Después, en ocho.
Señora Nena: La Remei no miente, mija. Omite, que requiere más talento.
Achi: ¿Y el primer telegrama, cómo lo puso debajo del plato?
Señora Nena: ¿Debajo del plato? Ay, a cierta edad una ya no se acuerda de todo lo que hace. Coman, que se enfría.` };

E.torres = { t:"El gorro tiene dueño", hilo:[["cartagena","torres"]], res:"El gorro perdido es de A. Punto, inspector de la Compañía de Horarios. Remei lo conoce y ha colgado el gorro en la puerta, por si vuelve a por él.", g:`
* El gorro pica. Vale le da la vuelta y encuentra una etiqueta cosida con una paciencia terrible.
#papel Compañía de Horarios · Inspección | A. Punto. Si se pierde, devuélvase antes de las seis.
Achi: ¿Antes de las seis de qué día?
Vale: De todos, me parece.
#entra Remei
Remei: ¿De dónde habéis sacado eso?
Achi: Se lo llevó el viento.
Remei: No. El viento se lleva los gorros de la gente distraída. Ese hombre no se ha distraído en su vida.
Vale: Lo conoce.
Remei: Conozco a todos los que llegan a su hora. Son poquísimos.
* Cuelga el gorro en la puerta, por dentro. Se lo piensa y lo gira, para que no se vea el nombre.
Remei: Que se seque. Por si vuelve a por él.` };

E.buenosaires = { t:"La página arrancada", queda:1, hilo:[["buenosaires","barcelona"]], res:"La última página es del diario de Remei. Hubo otra vuelta al mundo, hace treinta años, y alguien la arrancó en la noche 47. Con pena, según Malena.", g:`
Malena: Esa página no es de ningún libro mío. Los conozco a todos, y ella no lleva número.
Achi: Por detrás hay más.
#papel Noche 47 | Me ha pedido que volvamos a casa. Lo ha dicho sin levantar la voz, mirando el reloj, como quien lee el nombre de una estación. Y entonces
Vale: Se corta ahí.
Malena: No se corta. La arrancaron. Miren el borde: quien rompe con rabia tira para abajo. Acá tiraron despacito, para un lado.
Achi: ¿Y eso qué quiere decir?
Malena: Que le dio pena. Mi marido arranca así.
Vale: Yo conozco esta letra. Es la de los billetes.
* Sacáis los vuestros. La misma R, con una pierna un poco más larga que la otra.
Achi: Remei ya hizo este viaje.
Vale: Y se quedó en la cuarenta y siete.
Malena: Hay dos maneras de que algo no se termine nunca. Arrancar la última página, o no dejar de leer.` };

E.baobabs = { t:"Dos sobres", queda:1, hilo:[["cartagena","baobabs"]], res:"La carta en blanco era para Remei. La leyó hasta que se hizo de noche. Habéis escrito una carta cada una, que se abre cuando acabe el viaje.", g:`
Haja: ¿Les conté lo de la carta vacía? Venía de Cartagena. Buen papel, lacre y una letra.
Achi: Una R.
Haja: Se la di a la revisora del tren, que entonces era joven y tenía prisa. La abrió ahí mismo, de pie.
Vale: Y sonrió dos días.
Haja: Eso me lo contó el maquinista. Yo solo vi el primero.
Achi: Pero si no ponía nada.
Haja: Llevo cartas toda la vida, señorita. Las que lo dicen todo se leen una vez. Aquella la leyó hasta que se hizo de noche.
* Haja deja dos sobres encima de la mesa.
Haja: Uno cada una, para la otra. Se cierran hoy y se abren cuando acabe el viaje. Los guardo en el árbol. Es muy buen buzón: nunca ha tenido prisa.
#carta` };

E.giza = { t:"Se busca un día", queda:1, hilo:[["torres","giza"]], res:"La Compañía busca un día entero, desaparecido hace treinta años. Dentro del peón había una nota de P.: jaque en 27 noches. Eso cae en la 47.", g:`
Mahmud: Esta semana han pegado esto en la pirámide pequeña. En la grande no se atrevieron.
#papel Se busca | Un día. Entero, con su mañana y su noche. Desaparecido hace treinta años. Quien lo tenga, que lo devuelva sin usar. Compañía de Horarios
Achi: ¿Cómo se pierde un día?
Mahmud: Yo pierdo uno cada vez que viene mi cuñado.
* Vale le da vueltas al peón. Suena. Lo desenrosca y dentro hay un papelito.
#papel Dentro del peón | Jaque en 27 noches. P.
Vale: Estamos en la veinte. Veinte y veintisiete...
Achi: Cuarenta y siete.
* Mahmud mira el tablero, después a la Esfinge, después el tablero.
Mahmud: Entonces llevo años perdiendo contra un señor.
Mahmud: No se lo digan a ella. Creía que jugaba bien.` };

E.petra = { t:"La niña del farol", queda:1, hilo:[["marrakech","petra"]], res:"Samar era la niña del farol de Marrakech. Su hermano contó siete noches y en casa habían pasado ocho. Los dos contaron bien. Depende de hacia dónde camines.", g:`
Samar: Ese farolito de la balda es de Marrakech.
Achi: Nos lo dio Zineb. Lo hizo para una niña que tenía miedo a la oscuridad.
Samar: Al mes se lo devolví.
* Tardáis un segundo.
Achi: Eras tú.
Samar: Le dije que ya no tenía miedo. Era mentira. Es que pensé que habría otra niña que tuviera más.
* Lo enciende con el cabo de la vela. La pared se llena de puntitos.
Vale: ¿Y tu hermano? El que llegó a cenar un día tarde.
Samar: Jura que contó bien. Siete noches fuera. En casa habíamos contado ocho.
Vale: Uno de los dos se equivocó.
Samar: Eso dijimos. Mi madre le calentó la cena y dijo que no. Que las noches no las cuenta quien quiere, sino quien camina, y que depende de hacia dónde.` };

E.capadocia = { t:"Una linterna en la vía", queda:1, hilo:[["giza","capadocia"]], res:"El inspector paró el tren y lo registró vagón por vagón. Desde fuera se veía el compartimento de al lado encendido, con dos personas dentro que os miraban.", g:`
* El tren frena en seco. Fuera, una linterna recorre los vagones de uno en uno. No se salta ninguno.
Remei: Es la Compañía. Yo no he visto nada, vosotras no habéis visto nada y el globo es de la señora.
Una voz fuera: Veintitrés minutos y medio de retraso. Abran, por favor.
Achi: Ha dicho por favor.
Vale: Los peores siempre lo dicen.
Defne: Yo tengo sitio para dos. Lo que no tengo es volante.
#decide`, decide:{ p:"La linterna está a dos vagones.", ops:["Subir al globo","Esconderos en el tren"], ramas:[`
* El suelo se va sin hacer ruido. Vale tiene los ojos cerrados y la mano de Achi cogida con las dos suyas.
Defne: ¿Ven? No se mueve nada.
Achi: Ábrelos, que se ve el tren entero.
* Vuestro compartimento está a oscuras. Es normal, porque estáis aquí arriba. El de al lado tiene la luz encendida.
Vale: Hay dos personas.
Achi: Y miran hacia arriba.`,`
* Os metéis en el armario de las mantas. Cabe una persona y media. Sobra el brazo de alguien.
* Los pasos se paran delante. La luz entra por la rendija, os encuentra y sigue de largo.
Achi: Nos ha visto.
Vale: Nos ha visto y se ha callado.
* Por la ventana, el tren dibuja sus luces en la tierra. La vuestra está apagada. La de al lado, no. En ella hay dos sombras, y miran hacia aquí.`],
  igual:"{O} hizo lo mismo que tú. Os cruzasteis sin saberlo.", distinto:"{O} hizo lo contrario. En algún punto de esa noche os estuvisteis buscando." } };

E.estambul = { t:"Huele a señor", queda:1, antes:"capadocia", pre:{ ii:"* Todavía os queda viento del globo en el pelo.", jj:"* Aún lleváis pelusa del armario de las mantas.", ij:"* Una trae viento en el pelo y la otra pelusa de manta. Paşa os huele a las dos y no dice nada." }, res:"Paşa se queda en el tren. Dice que la manta huele a señor y que hay algo debajo de vuestro asiento, y algo más al otro lado de la pared.", g:`
Paşa: He decidido que el ratito empieza ahora.
Paşa: El servicio es correcto. La manta, excelente, aunque huele a señor.
Vale: ¿A qué señor?
Paşa: Colonia, papel carbón y puntualidad.
* Mira debajo de vuestro asiento un buen rato. Después mira la pared, un rato más largo todavía.
Achi: ¿Qué hay ahí?
Paşa: ¿Debajo o al otro lado?
Vale: Las dos cosas.
Paşa: Una pregunta por noche. Son las normas del tren, y ya me la habéis gastado en el señor.
* Se duerme encima del cascabel, para que no suene.` };

E.venecia = { t:"Un remo a cada lado", queda:1, hilo:[["venecia","buenosaires"]], res:"La pareja de las tres vueltas en góndola eran Remei y Punto. Él decía «a casa». Ella decía «una noche más».", g:`
Tullio: Aquella pareja... Ella llevaba gorra de revisora. Él miraba el reloj, luego a ella, luego el reloj. Como si tuviera que elegir.
Achi: ¿Y por qué discutían?
Tullio: Él decía: «A casa». Ella decía: «Una noche más». Media hora, las dos frases, sin subir la voz.
Vale: Eso no es discutir.
Tullio: No. Es un remo a cada lado. Si los dos tiran hacia el mismo sitio, la barca avanza. Si no, gira.
Tullio: He vivido cuarenta años de la gente que gira.
Achi: Nosotras giramos por la cena.
Tullio: Todos dicen que es por la cena.` };

E.paris = { t:"Adónde van los minutos", queda:1, hilo:[["paris","giza"]], res:"El tiempo que se roba no desaparece: se lo queda alguien, y guarda el calor. La pared del compartimento de al lado está caliente.", g:`
Colette: Cinco minutos cada noche, veinte años. Lo calculé con harina. Son veinticinco días.
Vale: ¿Y nadie los echó de menos?
Colette: Un minuto que quitas no desaparece. Alguien se lo queda. El panadero de enfrente dice que sus noches son larguísimas.
Achi: Entonces, si alguien robara un día entero...
Colette: Estaría en algún sitio, y caliente. El tiempo robado es como el pan: guarda el calor de quien lo sacó.
* Apoya la mano en la pared del compartimento de al lado. La aparta enseguida.
Colette: Ahí, por ejemplo.` };

E.londres = { t:"El reloj del sótano", queda:1, hilo:[["londres","giza"]], res:"El reloj de la Compañía va un día atrasado desde hace treinta años. Y su inspector, el hombre más puntual que existe, pide cada año cinco minutos más.", g:`
Percy: La Compañía tiene su propio reloj, en un sótano. Es exactísimo. Y va un día atrasado.
Vale: Eso es lo contrario de exacto.
Percy: No, señorita. No ha perdido un segundo jamás. Perdió un día, una vez, hace treinta años, y desde entonces lo lleva con enorme dignidad.
Achi: Como quien lleva un agujero en el abrigo bueno.
Percy: Hay un inspector que viene a verlo cada año. Llega a las seis en punto y siempre me pide lo mismo.
Vale: ¿Qué le pide?
Percy: Que ponga el penique. Cinco minutos más. El hombre más puntual de Europa, y los pide como quien pide dinero prestado.
Achi: ¿Y para qué los quiere?
Percy: Nunca lo ha dicho. Pero mientras duran, mira hacia la vía.` };

E.edimburgo = { t:"Alguien aplaude", queda:1, hilo:[["edimburgo","barcelona"],["edimburgo","estambul"]], res:"Anselmo Punto viajaba debajo de vuestro asiento desde la primera noche. Acusa a Remei de haber robado el día, y ella no lo niega. Morag ha contado otra vez: siguen sobrando dos.", g:`
Morag: Voy a contar, si no os importa. Es deformación profesional. Vale, una. Achi, dos. Y yo.
* Se queda con el dedo en el aire.
Morag: Siempre me sale uno de más. Pero hoy me salen muchos.
Achi: ¿Y si soplo el silbato?
#silbato
* Achi sopla. Un segundo de silencio. Y debajo del asiento, alguien aplaude. Dos palmadas, muy correctas.
#sale
#entra Punto
* Sale un hombre de gris, con vuestra manta doblada en el brazo y polvo en las rodillas.
Punto: Disculpen. Es que lo del silbato ha estado muy bien hecho.
Vale: ¿Cuánto tiempo lleva ahí?
Punto: Desde Barcelona.
Achi: ¡Usted es el que dobla la manta!
Punto: Es que no se puede dejar una manta así, señorita.
Punto: Anselmo Punto, de la Compañía. Este tren circula con un día robado, y sé quién lo robó.
* Remei está en la puerta. No parece sorprendida. Parece recién peinada.
Remei: Claro que lo robé, Anselmo. Y claro que te oí subir. Toses con horario.
#decide
* Morag se asoma desde el andén.
Morag: Oíd. He vuelto a contar.
Vale: ¿Y ya sale?
Morag: No. Con él, con Remei y sin mí, siguen sobrando dos.`, decide:{ p:"¿Qué hacéis con el inspector?", ops:["Que se baje en la próxima","Hacerle sitio"], ramas:[`
Vale: En la próxima, se baja.
Punto: Es lo correcto. Yo haría lo mismo.
* Se queda de pie en el pasillo, con la manta. Pasa una parada. Nadie le abre la puerta y nadie pregunta por qué.
Remei: Está atascada.
* No está atascada.`,`
Achi: Siéntese, hombre, que ahí abajo hay corriente.
Punto: No está previsto.
Vale: Ya. Siéntese igual.
* Se sienta en el borde, como si el asiento fuera de otra persona. Al rato apoya la espalda. Después de treinta noches, debe de ser un acontecimiento.`],
  igual:"{O} decidió lo mismo.", distinto:"{O} decidió lo contrario, así que el inspector pasó la noche con medio cuerpo en el pasillo y medio en el asiento." } };

E.tromso = { t:"Una vela en la ventana", antes:"edimburgo", pre:{ ii:"* Punto llama a la puerta. Sigue sin sentarse.", jj:"* Punto ocupa su esquina del asiento. Ya casi la llena.", ij:"* Punto se queda en el umbral, que es donde no molesta a ninguna de las dos." }, hilo:[["tromso","cartagena"]], res:"Punto y Remei llevaban el tren juntos. Él quería volver a casa y ella pedía siempre una noche más. Esperó veintinueve noches una respuesta a su carta en blanco. Se bajó en la 47.", g:`
#entra Punto
* La vela está en la ventana. Punto la mira como si la vela le debiera algo.
Punto: Lo llevábamos entre los dos. Ella picaba los billetes y yo ponía la hora.
Achi: ¿Y qué pasó?
Punto: Que íbamos a dar la vuelta al mundo y volver. Lo de volver lo decía yo.
Vale: Y ella pedía una noche más.
Punto: Le mandé una carta desde Cartagena. No supe escribirla y la mandé igual. Esperé la respuesta veintinueve noches.
Punto: Soy un hombre puntual, señorita. No sé esperar de otra manera que mirando el reloj.
Achi: ¿Y no contestó?
Punto: No. Me bajé en la cuarenta y siete, tan deprisa que me dejé el paraguas. Y me hice inspector, para tener un motivo profesional.
Vale: ¿Un motivo para qué?
Punto: Para seguir preguntando dónde está este tren.` };

E.amsterdam = { t:"Lo que había en el canal", queda:1, hilo:[["amsterdam","rio"],["amsterdam","paris"]], res:"Joost ha pescado el zapato derecho de Iara y un baúl con una R. Llevaba años en el agua y está caliente. Alguien lo dejó allí con cuidado, para no encontrarlo.", g:`
Joost: Hoy he sacado dos cosas raras. Un zapato dorado, el derecho...
Achi: ¡El de Iara! ¡Tenemos el izquierdo!
Joost: ... y esto.
* Un baúl pequeño, con un candado y una R pintada. Chorrea. Vale le pone la mano encima.
Vale: Está caliente.
Joost: Llevaba años en el fondo. A su alrededor no había hielo ni en enero. Los patos dormían encima.
Achi: Lo dijo Colette. El tiempo robado guarda el calor.
Vale: ¿Se le caería a alguien?
Joost: Lo que se cae queda de lado. Esto estaba de pie. Alguien lo dejó ahí con cuidado, para no encontrarlo.
* En el pasillo, Remei se ha puesto a silbar. Nunca silba.` };

E.praga = { t:"Lo que dice la madera", queda:1, hilo:[["praga","buenosaires"]], res:"Honza lo ha soltado todo: Remei arrancó la página, hundió el baúl y frena el tren cada noche. El inspector quiere que lleguéis. Ella, no.", g:`
Milena: Honza quiere deciros algo. Yo no tengo nada que ver, os aviso.
Honza: La mala es la vuestra.
Vale: ¿Cómo dice?
Honza: La revisora. Ella arrancó la página. Ella hundió el baúl. Y ella frena el tren, un poquito cada noche, en las curvas, cuando nadie mira.
Achi: Pero el inspector es él.
Honza: Él quiere que lleguéis. La que no quiere es ella.
* Honza tiene la boca cerrada. Milena tiene las dos manos encima de la mesa.
Milena: Es de madera. Los de madera no saben quedar bien.
Vale: Remei nos trajo hasta aquí.
Honza: Eso mismo. Os dice siempre adónde vais. ¿Os ha dicho alguna vez cuándo se acaba?` };

E.samarcanda = { t:"El azul que faltaba", queda:1, hilo:[["samarcanda","valparaiso"]], res:"El azul que Dilnoza buscaba era la prueba 43 de Lautaro. No es un color: es un día. Alguien ha sabido guardar una mañana.", g:`
Vale: Espera. Nosotras tenemos un azul.
* El papel de la prueba 43. Dilnoza lo pone al lado de la tesela y da tres pasos atrás, hasta chocar con la puerta. Después se sienta en el suelo.
Dilnoza: Nueve años. ¿De dónde lo habéis sacado?
Achi: De un pintor de Valparaíso. Una señora quería la casa del color del mar, y a este le dijo que no, que era el mar de ayer.
Dilnoza: Claro. Por eso no me salía. Yo buscaba un color, y esto es un día.
Vale: ¿Un día?
Dilnoza: Los que hicieron mi pared no pintaron el cielo. Pintaron el de aquella mañana. Eso no se mezcla. Se guarda.
Achi: ¿Se puede guardar una mañana?
* Dilnoza se pone el papel en la mejilla.
Dilnoza: Alguien lo ha hecho. Está tibio.` };

E.seul = { t:"Dentro del baúl", queda:1, hilo:[["seul","concepcion"],["seul","amsterdam"]], res:"La llave de la Señora Nena abre el baúl. Dentro está la mañana que falta. Remei la ganó dando la vuelta sola y no la devolvió. El día no va dentro del tren: el tren va dentro del día.", g:`
Ha-eun: Este candado es de los buenos. No lo abre nadie.
* Lo mira más de cerca y se ríe.
Ha-eun: Nadie de fuera, quiero decir. Es una cerradura de portal. ¿Tenéis alguna llave que no abra nada?
Vale: La de la Señora Nena.
* Entra a la primera.
* Dentro no hay dinero, ni joyas, ni relojes. Dentro hay una mañana.
* Luz de las nueve, de lado. Olor a café. Una radio, lejos, en otra casa. Alguien ha bajado a por pan y está a punto de volver.
#sale
#entra Remei
Remei: Cerradlo, que se enfría.
Vale: Lo robó de verdad.
Remei: Lo gané. Cuando él se bajó, seguí yo sola. Al llegar me sobraba un día y nadie supo decirme de quién era.
Achi: ¿Y lo tiró a un canal?
Remei: Lo hundí para dejar de asomarme. No sirvió.
Vale: Entonces, ya no lo lleva en el tren.
Remei: No habéis entendido nada todavía, hijas. El día no va dentro del tren. El tren va dentro del día.
Remei: ¿De dónde creíais que salían las noches?` };

E.tokio = { t:"El paraguas", queda:1, hilo:[["tokio","tromso"],["tokio","cartagena"]], res:"La respuesta de Remei estaba en el paraguas de Punto desde hacía treinta años: «Deja una luz encendida. Llego tarde». Él la dejó todas las noches, sin saberlo.", g:`
* Kaori deja un paraguas sobre la mesa. Es negro, de caballero, con el mango gastado por un solo lado.
Kaori: Treinta años en la estantería. Nunca lo reclamó nadie.
#sale
#entra Punto
Punto: No sabía que lo había perdido. Creí que lo había dejado.
Vale: ¿No es lo mismo?
Punto: No. Una cosa es un descuido y la otra, una decisión. Llevo treinta años presumiendo de la segunda.
* Achi lo abre dentro del tren, que trae mala suerte. Cae un papel doblado en cuatro.
* Punto lo lee de pie. Es muy corto, pero tarda.
Achi: ¿Qué pone?
#papel Letra de Remei | Deja una luz encendida. Llego tarde.
* Nadie dice nada durante un túnel entero.
Vale: ¿Y la dejó?
Punto: Todas las noches. Yo creía que era una manía.
* La puerta del pasillo está entornada. Remei lleva un rato ahí, con la gorra en la mano.
Remei: ¿Cuál?
Punto: La de la cocina.
Remei: Esa gasta muchísimo.
Punto: Sí.` };

E.bangkok = { t:"El del puente", queda:1, hilo:[["bangkok","londres"]], res:"Punto es el señor de las postales de Ploy. Cada año sale a buscar el tren con muchísimo tiempo, y cada año llega tarde. Es a lo único que ha llegado tarde en su vida.", g:`
Ploy: ¿Quién es el señor del pasillo?
* Punto intenta esconderse detrás del extintor. No es un hombre que sepa esconderse de pie.
Ploy: ¡El del puente! ¡El de las postales!
Punto: Me temo que me confunde, señorita.
Ploy: ¡Tres semáforos cantando! ¿Cómo le voy a confundir?
Vale: Usted es el que perdió el avión.
Punto: Aquel y muchos otros. Cada año averiguo por dónde va a pasar el tren y salgo con tiempo. Con muchísimo tiempo.
Achi: ¿Y?
Punto: Y siempre hay un puente, o una balada, o una señora con una maleta que no puede sola.
Vale: Dicen que en treinta años no ha llegado tarde a nada.
Punto: A nada. Solo a esto.
* Ploy no contesta. Pone la balada, bajita. Él se la sabe entera.` };

E.agra = { t:"Un té y una frase", hilo:[["agra","tokio"]], res:"Punto tenía una frase preparada para Remei y le salió «cuidado, que quema». Después hizo cuentas: el tren ya debía un día antes de salir. La apuesta no se puede ganar, y Remei lo sabe desde la primera noche.", g:`
* El tren para dos minutos. En el andén, Punto compra dos tés. Remei está al fondo, contando vagones que ya sabe cuántos son.
#entra Punto
Punto: Tengo la frase preparada.
Achi: ¿Quiere ensayarla?
Punto: Llevo treinta años ensayándola.
* Sale. Cruza el andén. Llega. Abre la boca. Pasan cincuenta segundos.
Punto: Cuidado, que quema.
* Remei coge el vaso, sopla y le sonríe un poco al té.
* Punto vuelve y se pone a hacer cuentas en una servilleta, que es lo que hace cuando no sabe qué hacer. De pronto, deja de escribir.
Punto: No sale.
Vale: ¿La frase?
Punto: La apuesta. Este tren ya debía un día antes de arrancar. Aunque no pare nunca, llega un día tarde. No se puede ganar. No se ha podido nunca.
Achi: ¿Y la Compañía lo sabe?
Punto: Me pidieron que lo calculara yo. Firmé el papel hace tres meses y no pregunté para qué era.
Vale: Hay que decírselo a Remei.
Punto: Remei lo sabe desde la primera noche.` };

E.bali = { t:"El día sin dueño", hilo:[["bali","buenosaires"]], res:"Remei os ofreció quedaros para siempre dentro de su día, donde nada se acaba. Se oía respirar en el compartimento de al lado. Alguien roncaba como Vale.", g:`
#osc
* No hay una sola luz en la isla, ni en el tren. Punto está sentado en el pasillo, justo donde se bajó hace treinta años. Esta vez se ha quitado los zapatos.
#entra Remei
* Remei habla a oscuras, y a oscuras parece más joven.
Remei: Podéis quedaros. Dentro de este día no suena ningún despertador. No hay lunes, no hay facturas y la cena está siempre a punto.
Remei: Llevo treinta años buscando a quién ofrecérselo.
Achi: ¿Y se acaba?
Remei: Nunca. Esa es la gracia.
Vale: ¿Y los martes?
Remei: ¿Quién quiere un martes?
* Vale tarda en contestar. Se oye el agua, y a Achi, que está pensando, porque ha dejado de masticar.
${MARTES}
Remei: Aquí podríais tener esa noche siempre.
Achi: Ya. Pero si es siempre, no llego. Y a mí lo que me gustó fue llegar.
#decide
* Remei no dice nada. Al rato pregunta, muy bajito, si en Barcelona siguen poniendo flores en las aceras.
Vale: En todas.
* Y en ese silencio, que es el más grande del mundo, se oye respirar al otro lado de la pared. Son dos. Una ronca un poco.
Achi: Ronca como tú.
#luz`, decide:{ p:"Remei espera. No tiene prisa: es lo único que le sobra.", ops:["Una noche más","A casa"], ramas:[`
* Os quedáis. Nadie enciende nada. La cena está a punto, como dijo.
* La noche dura lo que queréis. Y luego, un poco más de lo que queréis.
Achi: Oye. Esto está muy bien.
Vale: Está muy bien.
Achi: ¿Qué cenamos mañana?
* Os miráis, aunque no se vea nada. Es una tontería de pregunta. Os ponéis los zapatos las dos a la vez.`,`
* Achi busca los zapatos a tientas. Encuentra los de Vale y se los pone a Vale.
Vale: Gracias por la noche, Remei. De verdad.
Remei: De nada. Ojalá yo hubiera sabido decirlo así.`],
  igual:"{O} respondió lo mismo que tú, y a oscuras.", distinto:"{O} respondió lo contrario. Os esperasteis. Es lo que se hace." } };

E.sidney = { t:"¡Otra! ¡Otra!", queda:1, antes:"bali", pre:{ ii:"* Desde que decidisteis bajaros del día sin dueño, los minutos hacen ruido. No es un ruido feo.", jj:"* Desde que elegisteis volver a casa, el tren parece ir un poco más deprisa. Ya nadie lo frena en las curvas.", ij:"* Una dijo «una noche más» y la otra dijo «a casa». Esta noche os habéis sentado más cerca." }, hilo:[["sidney","uyuni"]], res:"Matilda cantó para el vagón vacío y alguien gritó «¡Otra!» desde el fondo, con la voz de Achi. Achi estaba a vuestro lado, con la boca llena.", g:`
Matilda: Los jueves canto para los asientos vacíos. Hoy no sé ni qué día es. ¿Os importa si...?
#osc
* Canta. No es perfecta. Es mejor.
* Cuando termina, nadie se mueve. Y desde el fondo del vagón, a oscuras, alguien grita.
Una voz: ¡Otra! ¡Otra!
Vale: Achi, qué vergüenza.
* Achi señala su propia boca. La tiene llena.
* Matilda enfoca la última fila con la linterna. Hay dos asientos bajados. Se levantan solos, despacio, como cuando alguien acaba de irse.
Matilda: Son un público estupendo. En esta parada vienen siempre las dos.
#luz` };

E.tekapo = { t:"La valla", queda:1, hilo:[["tekapo","petra"],["tekapo","machupicchu"]], res:"Dorotea ha contado a los del compartimento de al lado. Dice que son dos y que son iguales que vosotras. Mañana saltáis la valla que hay en medio del mar.", g:`
Dorotea: ¿Puedo contaros otra vez? Es que me había dormido y me he despertado con una duda.
Dorotea: Una. Dos.
* Se levanta, sale al pasillo y se asoma a la puerta cerrada de al lado.
Dorotea: Una. Dos.
Vale: Ahí no hay nadie.
Dorotea: Son muy majas. Una está doblando una manta y la otra dice que no ha doblado una manta en su vida.
* Achi abre la boca. La cierra.
Dorotea: Sois iguales. Me pasa siempre cerca de esta valla: salto, caigo al otro lado y resulta que es ayer.
Vale: ¿Qué valla?
Dorotea: La de en medio del mar. No se ve. Mañana la saltáis vosotras.
* Con su lana, Vale cose el hilo suelto de la manta. Es la puntada cincuenta y una.` };

E.rapanui = { t:"La cuenta", hilo:[["rapanui","petra"],["rapanui","londres"],["rapanui","barcelona"]], res:"Habéis viajado siempre hacia el este, y al cruzar la línea del cambio de fecha se gana un día. Era vuestro. Se lo disteis al tren sin discutirlo, y la deuda está pagada.", g:`
#entra Punto
* Punto ha puesto dos relojes encima de la mesa: el suyo y el de la Compañía.
Punto: Cincuenta noches y un día de deuda. Hemos perdido. Quería decirlo yo.
* Nadie contesta. Paşa se sienta encima del reloj de la Compañía. Punto lo aparta con mucho cuidado y se queda muy quieto.
Punto: No coinciden.
Achi: ¿Se ha parado el suyo?
Punto: Yo no me paro.
Punto: Hacia el este. Han dado la vuelta entera hacia el este. Cada noche, un poco más corta que la anterior. Cincuenta veces un poco.
Vale: En cristiano, Anselmo.
Punto: Que al venir hacia aquí han saltado la línea donde cambia la fecha. Han ganado un día. Entero, con su mañana.
* Se ríe. Le sale oxidado, como una puerta que llevara treinta años cerrada.
Remei: Podéis quedároslo. Yo me lo quedé.
* Está encima de la mesa, y está tibio. Un día sin lunes delante ni detrás.
Vale: ¿Cuánto debía el tren?
Punto: Uno.
* Os miráis. Es la primera vez en todo el viaje que no discutís.
Achi: Pues cóbrese.
Punto: ¿No quieren pensarlo?
Vale: Si lo pensamos, hacemos una lista. Cóbrese.
#papel Compañía de Horarios | Tren nocturno. Sale: cuando hace falta. Llega: siempre. Deuda saldada. A. Punto` };

/* ---- La noche que no está en el billete ---- */
E.final = { t:"La noche 51", hilo:[["barcelona","concepcion"]], res:"N. erais vosotras. Nosotras.", g:`
#osc
* La puerta del vagón no se abre. La que está abierta es la de al lado.
#luz
* El compartimento que llevaba treinta años cerrado. Dos tazas tibias. Migas de galleta. Una manta, doblada.
Achi: Esa taza es la mía. Tiene la mella.
Vale: Y esa letra es la mía.
* Encima de la mesa hay un telegrama a medio escribir.
> ${FALTA}
Achi: N. no era la Señora Nena.
#entra Señora Nena
Señora Nena: Yo mandé el del pan, mija. ¿Qué otros?
Vale: Ene de nosotras.
* Un día perdido y un día ganado, uno encima del otro. Durante una vuelta entera, el tren ha llevado dos veces a las mismas viajeras: las que iban y las que ya sabían.
Achi: Acábalo tú, que yo me estoy riendo.
* Vale coge el lápiz. No le hace falta pensar. Ya sabe cómo termina.
> ${TAPAOS}
#sale
#osc
* Solo queda avisarlas.
#toca 3 | Llama a la pared
* Silencio. Al otro lado, alguien levanta la mano.
#golpes 3
#toca 4 | Contesta con cuatro
* Se oye una voz, muy lejos, que es la de Vale: «¿Quién viaja ahí al lado?».
#luz
#entra Remei
* En Barcelona amanece. Remei se baja con una maleta pequeña. Mira al suelo.
Remei: Siguen poniendo flores.
* Punto la espera con el paraguas abierto. No llueve. En una cocina, en un tercer piso, hay una luz amarilla encendida. Gasta muchísimo.
#sale
* Paşa se ha quedado con la gorra y con el tren. Dice que es solo un ratito.
#cartas
#permiso
#papel Primera página de un diario en blanco | Y entonces` };

/* ---- La pared: lo último que se oye cada noche [golpes, texto] ---- */
const PARED = {
barcelona:[0,"Al otro lado de la pared, alguien deja caer un zapato. El otro tarda."],
lisboa:[1,"Un golpe en la pared. Luego nada, como si se hubieran arrepentido."],
marrakech:[0,"Por una rendija de la pared entran puntitos de luz. Vuestro farol está apagado."],
nuevayork:[2,"Dos golpes. Alguien pide silencio. Alguien se ríe."],
nuevaorleans:[0,"Al lado, un pie lleva el ritmo. No está tocando nadie."],
lahabana:[3,"Tres golpes, muy despacio. Achi dice que es la calefacción. El tren no tiene calefacción."],
chichen:[0,"En el techo aparece una serpiente de sombra. La linterna está en el compartimento de al lado."],
cartagena:[0,"Esta noche no hay golpes. Solo el ruido de alguien que escribe, tacha y vuelve a empezar."],
machupicchu:[0,"Al otro lado, alguien sacude una manta. La dobla mal y la vuelve a sacudir."],
uyuni:[2,"Dos golpes en la pared. Y otros dos, más flojos, desde el reflejo."],
atacama:[0,"Una voz cuenta estrellas, muy bajito. Se equivoca en la misma que tú."],
valparaiso:[1,"Un golpe seco. En la balda, el ascensor vuelve a bajar."],
concepcion:[0,"Huele a pan recién hecho. La Señora Nena se bajó hace un buen rato."],
torres:[4,"Cuatro golpes. El gorro de la puerta se balancea, y aquí dentro no hay viento."],
buenosaires:[0,"Al lado, alguien pasa una página. Espera. La vuelve a pasar hacia atrás."],
rio:[0,"Al otro lado bailan. Por el compás, les falta un zapato."],
ciudaddelcabo:[1,"Algo pequeño rueda por el suelo de al lado y choca con la pared. Una piedra, seguramente."],
baobabs:[0,"Se oye rasgar un sobre. Una voz dice: «Todavía no»."],
serengeti:[1,"Un golpe tremendo, como de alguien que se cae. Y enseguida: «Estoy bien»."],
giza:[1,"Un toque en la pared. Es el ruido exacto de una pieza sobre un tablero."],
petra:[0,"Por debajo de la puerta de al lado se apaga una luz, y otra, y otra. Alguien les da las buenas noches."],
jaffa:[0,"Junto a la puerta cerrada hay una piel de naranja, entera, pelada de una vez. Achi las pela así."],
capadocia:[2,"Dos golpes. Suenan por fuera, a la altura de la ventana."],
estambul:[0,"El cascabel suena una vez. Paşa está dormido encima."],
santorini:[0,"En la pared, a la altura del hombro, hay una mano pintada de azul. Todavía está fresca."],
roma:[2,"Al otro lado caen dos monedas. Suenan a la vez."],
venecia:[3,"Tres golpes, cada uno más lejos, como si el compartimento de al lado diera vueltas."],
paris:[0,"Un crujido de croissant. Y una voz culpable: «Se me ha caído»."],
londres:[0,"El reloj del pasillo da la una. Cinco minutos después, vuelve a dar la una."],
edimburgo:[2,"Dos golpes. Y un aplauso muy flojito, para no molestar."],
reikiavik:[1,"La piedra que no hay que mover se ha movido. Ahora está pegada a la pared."],
tromso:[0,"En la ventana de al lado también hay una vela. Se ve su luz en la nieve."],
copenhague:[0,"Al otro lado arrastran un sofá. Por el ruido, es la mitad que faltaba."],
amsterdam:[1,"Suena un timbre de bicicleta. El vuestro está en la balda, quieto."],
praga:[0,"Una voz de madera da las buenas noches. Dos voces le contestan."],
samarcanda:[0,"Durante un segundo, la rendija de la pared se pone azul. Azul de ayer."],
gobi:[0,"Silba una tetera. Al lado ya están sirviendo dos tazas."],
muralla:[2,"Dos golpes de luz por debajo de la puerta cerrada. Dos luces: hay cena."],
seul:[4,"Cuatro golpes. Suenan como una clave muy fácil."],
tokio:[0,"Al otro lado, alguien sacude un paraguas. Fuera no llueve."],
kioto:[0,"Una voz dice: «Salió». Otra contesta: «Ya te lo dije»."],
halong:[0,"Al lado, alguien levanta la tapa de una olla. Otra persona suspira."],
angkor:[0,"Te apoyas en la pared. Tardas un segundo en notar que al otro lado también se ha apoyado alguien."],
bangkok:[0,"Al otro lado tararean la balada de Punto. Se equivocan en el mismo sitio que vosotras."],
agra:[0,"Se oye soplar. Y una voz: «Cuidado, que quema»."],
katmandu:[2,"Dos mochilas caen al suelo. Una voz cansada: «Hasta esa piedra»."],
bali:[0,"No se oye nada. Nada de nada. Y aun así, sabes que están despiertas."],
sidney:[0,"Al lado, alguien canta en voz baja. Desafina con mucha confianza."],
tekapo:[4,"Una voz cuenta: «Una, dos, tres, cuatro». Y otra: «Ya estamos todas»."],
rapanui:[0,"Por primera vez, la luz del compartimento de al lado está apagada."] };
/* Noches en que N. repite algo que la viajera dijo o escribió: {X} es su propia nota o su propia pregunta */
const ECO = { copenhague:"«{X}» STOP LO DIJISTE TÚ EN {C} STOP AQUÍ AL LADO LO SEGUIMOS DICIENDO STOP N.", gobi:"«{X}» STOP ESO FUE EN {C} STOP NO NOS LO HA CONTADO NADIE STOP N.", angkor:"«{X}» STOP {C} STOP TODAVÍA NOS ACORDAMOS DE LA CARA QUE PUSISTE STOP N." };
/* Segunda vuelta: ahora el compartimento de al lado sois vosotras */
const VUELTA2 = [
"Ahora la pared la tenéis al otro lado. Por la rendija se las oye discutir por la ventana.","Una de ellas ha dicho tu nombre. Le has contestado antes de acordarte de que no puedes.","Al otro lado, alguien no ha doblado la manta. Achi dice que ella tampoco. Las dos mienten.","Acaban de reírse, y sabes exactamente de qué.","Se han quedado calladas a la vez. Tú sabes que mañana lo entenderán.","Han apagado la luz. Dejáis la vuestra un rato más, por si miran."];
return { E, GENTE, PARED, ECO, VUELTA2 };
})();
