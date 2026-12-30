/* =====================================================================
   Vachi · 🎓 Tutoriales absurdos (1/3): los guiones
   (Achi, 26 dic: idea 54. Guías muy serias de cosas que ya sabéis hacer)
   SEMANALES: uno cada jueves, en este orden, y vuelta a empezar.
   INDIRECTAS: siempre disponibles, pensadas para mandárselas a la otra.
   Formato de cada paso: ["Instrucción.", `líneas`]
     P (emoción, pose): lo dice la profesora      A (…): lo dice la alumna
     X (…): lo dice el objeto                     N: la voz del Instituto
     E: 0.8        cómo de hecho está (0 mal … 1 perfecto), lo dibuja el objeto
     FX: temblor   efectos del motor de la aventura
   En los textos: {A} alumna, {P} profesora, {Y} quien mira, {O} la otra.
   La alumna cambia: en los semanales se turnan y, si es un envío, es quien
   lo recibe. Por eso aquí no hay manías de ninguna de las dos (este archivo
   es público).
   Para añadir uno: copiar un bloque, cambiar el id y elegir un objeto de
   tutoriales-arte.js. Si se toca el orden de SEMANALES, cambiar también la
   lista de avisos del servidor.
   Los tutoriales nuevos se añaden siempre al final de su lista.
   ===================================================================== */
(function(){
const SEMANALES = [
{ id:"armario", tit:"Cómo cerrar un armario", nivel:"Nivel experto", lug:"cuarto", x:"armario", nom:"El armario",
  pasos:[
  ["Localice la puerta.", `P (senalar): Es la parte que se mueve.
A (pensar): ¿La que lleva abierta desde el martes?
X (enfado): Desde el lunes.`],
  ["Empuje.", `A (empujar, decidida): Hecho. Siguiente paso.
E: 0.72
P (enfado, enfado): Eso no es cerrar. Eso es una sugerencia.`],
  ["No, {A}, hasta el final.", `A (picara): Si casi no se nota.
X: Se me ve una manga.
E: 0.9`],
  ["Espere el clic.", `P (mirar): Silencio, por favor.
E: 1
A (sorpresa): ¿Eso ha sido el armario o mi rodilla?`],
  ["Aléjese sin volver a abrirlo.", `A (feliz, andar): Lo he conseguido. Ay, la sudadera.
E: 0.1
X (triste): Volvemos al paso uno.
P (risa, reir): Todo el mundo suspende aquí.`]],
  prac:{ txt:"Cierre el armario. Entero.", btn:"Mantenga para empujar", casi:"No, {Y}, hasta el final." },
  ex:[["¿Cuándo está cerrado un armario?", ["Cuando casi no se ve la manga","Cuando hace clic","Cuando pasa {O} y lo cierra"], 1, "El clic es la única autoridad competente."],
  ["Ha quedado abierto un dedo. ¿Qué hace?", ["Empujar un dedo más","Llamarlo ventilación","Cambiar de habitación"], 0, "La ventilación es para los quesos."],
  ["«Ya lo cierro luego» significa…", ["Luego","Nunca","Que lo cierra {O}"], 2, "Estudio realizado en una sola casa. Resultados concluyentes."]],
  dip:"Máster en Cierre Completo de Armarios" },

{ id:"rollo", tit:"Cómo cambiar el rollo de papel", nivel:"Nivel heroico", lug:"bano", x:"rollo", nom:"El portarrollos",
  pasos:[
  ["Reconozca el problema.", `A (feliz): Todavía queda.
X (triste): Queda cartón.
P (enfado, enfado): El cartón no cuenta como papel.`],
  ["Descarte la teoría de que se cambia solo.", `A (pensar): Yo siempre lo he visto cambiado.
P: ¿Y quién cree que lo cambiaba?
A (sorpresa): ¿Había alguien?`],
  ["Coja un rollo nuevo.", `A (decidida): ¿Y lo dejo encima de la cisterna?
P (miedo, miedo): Eso lo hizo el curso anterior. Ya no hablamos de ellas.`],
  ["Insértelo en el soporte. El soporte es eso.", `A (agachada, decidida): Entra. ¡Entra!
E: 1
X (feliz): Hacía años que no me sentía así.`],
  ["Resista el impulso de pedir aplausos.", `A (celebrar, risa): ¡Lo he cambiado yo! ¡Yo!
FX: confeti
P (picara): Un aplauso. Uno.`]],
  prac:{ txt:"Coloque el rollo en el soporte.", btn:"Mantenga para encajar", casi:"Encima no. Dentro." },
  ex:[["Quedan dos cuadraditos. ¿Qué hace?", ["Dejarlos como homenaje","Cambiar el rollo","Salir muy despacio"], 1, "Dos cuadraditos no son una herencia."],
  ["¿Dónde va el rollo nuevo?", ["En el soporte","Encima del viejo","Cerca, que se note la intención"], 0, "La intención no se puede cortar en trozos."],
  ["¿Por dónde debe caer el papel?", ["Por delante","Por detrás","Prefiero no discutir hoy"], 2, "Única respuesta que conserva la pareja."]],
  dip:"Ingeniería Superior de Portarrollos" },

{ id:"salir", tit:"Cómo salir de casa en cinco minutos", nivel:"Nivel teórico", lug:"salon", x:"puerta", nom:"La puerta",
  pasos:[
  ["Anuncie que ya está lista.", `A (feliz): ¡Ya estoy!
P (mirar): Va usted descalza.
A (picara): Ya estoy emocionalmente.`],
  ["Busque las llaves.", `A (agachada): Las tenía en la mano.
P: Las tiene en la mano.
A (enfado, enfado): En la otra mano.`],
  ["Vuelva a por el móvil.", `A (correr, sorpresa): Un segundo.
N: Han transcurrido once minutos.
X (sueno): Yo sigo aquí, abierta para nada.`],
  ["Vuelva a por lo que ha recordado al coger el móvil.", `P (llorar, triste): Teníamos mesa a las nueve.
A: ¿De qué día?`],
  ["Salga. Cruce la puerta con el cuerpo entero.", `E: 1
A (andar, decidida): ¿Hemos cerrado el gas?
P (sorpresa): No tenemos gas.`]],
  prac:{ txt:"Abra la puerta y salga.", btn:"Mantenga para salir", casi:"Se le ha olvidado algo. Siga." },
  ex:[["«Cinco minutos» equivale a…", ["Trescientos segundos","Un capítulo corto","Lo que haga falta"], 2, "Unidad de tiempo reconocida por el Instituto."],
  ["¿Dónde estaban las llaves?", ["En la otra chaqueta","En la mano","Donde ya había mirado"], 2, "Aparecen a la tercera, por orgullo."],
  ["Ya en la calle, ¿qué toca?", ["Volver a mirar si ha cerrado","Caminar con dignidad","Preguntar adónde íbamos"], 0, "Había cerrado. Siempre había cerrado."]],
  dip:"Grado en Salidas Puntuales (convocatoria extraordinaria)" },

{ id:"nevera", tit:"Cómo mirar la nevera por sexta vez", nivel:"Nivel esperanza", lug:"cocina", x:"nevera", nom:"La nevera",
  pasos:[
  ["Ábrala como si fuera la primera vez.", `A (feliz): A ver qué hay.
X: Lo mismo que hace cuatro minutos.`],
  ["Contemple el interior en silencio.", `A (mirar): Falta algo.
P (picara): Falta que cocine alguien.`],
  ["Desplace un yogur para ver si detrás ha crecido una pizza.", `A (sorpresa): Detrás hay otro yogur.
X (sueno): Es una familia.`],
  ["Suspire y acepte la situación.", `A (llorar, triste): No hay nada.
P (senalar): Hay huevos, queso, tomate y dignidad.
A: Nada que ya esté hecho.`],
  ["Cierre la puerta hasta la séptima.", `E: 1
X (feliz): Gracias. Tenía frío yo.
A (pensar): ¿Y si ahora sí?`]],
  prac:{ txt:"Cierre la nevera sin volver a mirar.", btn:"Mantenga para cerrar", casi:"Está mirando. La hemos visto." },
  ex:[["¿Qué ha cambiado desde la quinta vez?", ["Nada","Usted, que ahora tiene más hambre","El yogur se siente observado"], 1, "La nevera no evoluciona. Usted sí."],
  ["¿Qué es «no hay nada»?", ["Una nevera vacía","Una nevera llena de ingredientes","Un estado de ánimo"], 1, "Ingredientes: comida que aún le exige algo."],
  ["¿Cuánto puede estar abierta la puerta?", ["Lo que dure la decisión","Hasta que pite","Hasta que {O} pregunte"], 2, "El pitido es solo una opinión."]],
  dip:"Doctorado en Contemplación de Neveras" },

{ id:"luz", tit:"Cómo apagar la luz al salir", nivel:"Nivel básico, en teoría", lug:"salon", x:"lampara", nom:"La lámpara",
  pasos:[
  ["Compruebe si sigue en la habitación.", `P: ¿Está usted aquí?
A (pensar): Creo que sí.
P (feliz): Entonces la luz se queda.`],
  ["Salga.", `A (andar, feliz): Adiós, salón.
X (sorpresa): ¿Y yo?`],
  ["Vuelva.", `A (triste): Se me ha olvidado algo.
P (enfado, enfado): Una cosa redonda, brillante, a la altura de sus ojos.`],
  ["Localice el interruptor. Pruebe el correcto.", `A (senalar): Este.
FX: flash
P: Ese es el del pasillo.
A: ¿Y este?
FX: temblor
P (miedo, miedo): Ese nadie sabe qué hace.`],
  ["Apague con un solo dedo.", `E: 1
X (sueno): Buenas noches. Por fin.
A (miedo, miedo): ¿Y ahora cómo salgo?`]],
  prac:{ txt:"Apague la luz.", btn:"Mantenga para apagar", casi:"Eso es el del pasillo." },
  ex:[["No hay nadie en el salón. La luz debe estar…", ["Encendida, por si vuelve","Apagada","Encendida, para que no se sienta sola"], 1, "La lámpara prefiere estar sola. Lo hemos hablado."],
  ["¿Cuántos interruptores hay que probar?", ["Uno","Todos","Todos menos el correcto, y luego el correcto"], 2, "Procedimiento homologado."],
  ["¿Qué hace el interruptor misterioso?", ["Nada","Algo en casa del vecino","No se pregunta"], 1, "El vecino lleva dos años sin dormir."]],
  dip:"Técnica Especialista en Apagado de Luces" },

{ id:"sabana", tit:"Cómo doblar una sábana bajera", nivel:"Nivel imposible", lug:"cuarto", x:"sabana", nom:"La sábana",
  pasos:[
  ["Encuentre las cuatro esquinas.", `A (feliz): Una, dos, tres…
P: ¿Y la cuarta?
X (picara): La cuarta es un mito.`],
  ["Junte esquina con esquina.", `A (tirar, decidida): Creo que lo tengo.
P (sorpresa): Eso es mi manga.`],
  ["Forme un rectángulo.", `E: 0.35
A (enfado): ¿Esto es un rectángulo?
P (pensar): Es una medusa.`],
  ["Reconozca que ha perdido.", `A (llorar, triste): No se puede. Nadie puede.
N: El Instituto lo confirma. Nadie puede.`],
  ["Haga una bola y guárdela al fondo.", `E: 1
A (celebrar, feliz): ¡Perfecta!
X (feliz): Es la primera vez que me entienden.`]],
  prac:{ txt:"Haga la bola.", btn:"Mantenga para compactar", casi:"Aún se le ve una esquina." },
  ex:[["¿Qué forma tiene una sábana bajera bien doblada?", ["Rectángulo","Bola","Lo que quepa en el cajón"], 2, "La geometría termina donde empieza el cajón."],
  ["¿Para qué sirve la goma?", ["Para sujetar el colchón","Para humillar","Para atacar a las tres de la mañana"], 1, "Función principal, según el fabricante."],
  ["¿Quién sabe doblarla de verdad?", ["Mi madre","Una señora de un vídeo","{O}, eso dice"], 0, "Y nunca ha explicado cómo."]],
  dip:"Cátedra de Bolas de Sábana" },

{ id:"planta", tit:"Cómo regar una planta sin dramas", nivel:"Nivel sensible", lug:"salon", x:"planta", nom:"La planta",
  pasos:[
  ["Pregúntese cuándo la regó por última vez.", `A (pensar): Hace poco.
X (triste): En otoño.
A (sorpresa): Un otoño reciente.`],
  ["Toque la tierra con un dedo.", `A (agachada): Está un poco seca.
P (mirar): Eso es arena.`],
  ["Eche agua. En la planta.", `FX: agua
A (feliz): Bebe, pequeña.
P (sorpresa): Eso era el enchufe.`],
  ["No compense seis semanas en una tarde.", `FX: agua
FX: agua
X (miedo): ¡Me ahogo! ¡Ahora me ahogo!`],
  ["Pídale perdón y dele un nombre.", `E: 1
A (amor): Se va a llamar Paciencia.
X (feliz): Me llamaba Marta.`]],
  prac:{ txt:"Riegue con moderación.", btn:"Mantenga para regar", casi:"Un poquito más. Un poquito." },
  ex:[["La planta está amarilla. ¿Qué necesita?", ["Agua","Menos agua","Que alguien se decida"], 2, "Las tres respuestas la han matado alguna vez."],
  ["¿Cada cuánto se riega?", ["Cuando la tierra está seca","Cuando me siento culpable","Los días de luna llena"], 0, "La culpa encharca las raíces."],
  ["¿Hay que hablarle?", ["Sí, con cariño","Sí, con excusas","Solo si contesta"], 0, "Si contesta, avise a {O}."]],
  dip:"Licenciatura en Perdones Botánicos" },

{ id:"mando", tit:"Cómo encontrar el mando", nivel:"Nivel arqueóloga", lug:"salon", x:"sofa", nom:"El sofá",
  pasos:[
  ["Acuse a la otra persona.", `A (senalar, enfado): Lo tenías tú.
P (enfado, enfado): Lo tenías tú.
X (picara): Lo tengo yo.`],
  ["Levántese. Está sentada encima.", `A (sorpresa): No estoy sentada encima.
P: Ahora no. Hace un momento.`],
  ["Meta la mano entre los cojines.", `A (agachada, asco): He tocado algo blando.
X: Es de 2023. Déjelo donde está.`],
  ["Catalogue los hallazgos.", `A (feliz): Dos horquillas, un calcetín y una almendra.
P (sorpresa): ¡Mi almendra!`],
  ["Encuentre el mando justo al rendirse.", `E: 1
A (celebrar, feliz): ¡Aquí!
P (pensar): Eso es el del aire acondicionado.`]],
  prac:{ txt:"Levante el cojín.", btn:"Mantenga para excavar", casi:"Más al fondo. Con valor." },
  ex:[["¿Dónde está el mando?", ["Entre los cojines","En la cocina, inexplicablemente","Lo tiene {O}"], 0, "También ha estado en la nevera. No se investigó."],
  ["¿Qué se hace con la almendra?", ["Devolverla a su sitio","Comérsela","No se responde sin abogada"], 2, "Muy bien. No firme nada."],
  ["¿Sirve gritar «¿y el mando?»?", ["Sí, aparece","No, pero alivia","Solo si se grita dos veces"], 1, "Tiene efectos terapéuticos demostrados."]],
  dip:"Arqueóloga Titular de Sofás" },

{ id:"alarma", tit:"Cómo levantarse con la primera alarma", nivel:"Nivel ciencia ficción", lug:"cuarto", hora:"amanecer", x:"despertador", nom:"El despertador",
  pasos:[
  ["Oiga la alarma.", `FX: temblor
X (enfado): ¡Las siete! ¡Son las siete!
A (almohada, dormida, sueno): No es para mí.`],
  ["Apáguela sin negociar.", `A (almohada, dormida, sueno): Cinco minutos.
X (picara): Eso dijo hace cinco minutos.`],
  ["Recuerde por qué la puso a esa hora.", `A (almohada, dormida, sueno): La puse para ir a correr.
P (risa, reir): Perdón. Siga.`],
  ["Saque un pie de la cama.", `A (almohada, dormida, dolor): Hace frío ahí fuera.
P: Hay veintidós grados.`],
  ["Póngase de pie. Las dos piernas, a la vez.", `E: 1
A (saltar, sorpresa): ¡Estoy de pie!
P (feliz): Es sábado. Vuelva a la cama.
A (almohada, dormida, amor): Sobresaliente.`]],
  prac:{ txt:"Apague la alarma y no vuelva.", btn:"Mantenga para madrugar", casi:"Cinco minutos no. Ahora." },
  ex:[["¿Cuántas alarmas son razonables?", ["Una","Siete, en escalera","Las que hagan falta para despertar a {O}"], 2, "A {O} ya la hemos despertado. No está contenta."],
  ["«Cinco minutos más» son…", ["Cinco minutos","Cuarenta","Una filosofía"], 1, "Cuarenta, con margen de error de otros cuarenta."],
  ["¿Qué hace el botón de posponer?", ["Aplaza el problema","Lo multiplica","Lo abraza"], 1, "Cada pulsación añade una alarma y resta una ducha."]],
  dip:"Capitana General de las Siete de la Mañana" },

{ id:"calcetines", tit:"Cómo emparejar calcetines", nivel:"Nivel estadístico", lug:"cuarto", x:"calcetines", nom:"Los calcetines",
  pasos:[
  ["Extienda los calcetines sobre una superficie.", `A (feliz): Hay diecisiete.
P (pensar): Es un número impar.
X (triste): Ya lo sabemos.`],
  ["Busque dos iguales.", `A (mirar): Estos dos son negros.
P (enfado, enfado): Uno es azul muy oscuro.
A (sorpresa): ¿Desde cuándo?`],
  ["Entreviste a los que están solos.", `P: ¿Dónde está su pareja?
X (triste): Entró en la lavadora y no salió.`],
  ["No los guarde «por si aparece el otro».", `A (triste): ¿Y si aparece?
P: Lleva tres mudanzas esperando.`],
  ["Junte a los dos que queden y no haga preguntas.", `E: 1
X (amor): Somos muy diferentes, pero funciona.
A (amor, abrazar): Como nosotras.`]],
  prac:{ txt:"Una a esta pareja.", btn:"Mantenga para emparejar", casi:"Con cariño, que se están conociendo." },
  ex:[["¿Adónde van los calcetines perdidos?", ["A la lavadora","A una vida mejor","Detrás del radiador"], 1, "Nos escriben por Navidad."],
  ["¿Son iguales el negro y el azul muy oscuro?", ["No","De noche, sí","Con zapatos, sí"], 2, "Los zapatos son el mejor invento contra la verdad."],
  ["¿Qué hace un calcetín sin pareja?", ["Esperar","Limpiar el polvo","Vivir su mejor momento"], 2, "Está haciendo cerámica."]],
  dip:"Casamentera Oficial de Calcetines" },

{ id:"serie", tit:"Cómo elegir qué ver en menos de una hora", nivel:"Nivel diplomático", lug:"salon", hora:"noche", x:"tele", nom:"La tele",
  pasos:[
  ["Diga que le da igual.", `A (feliz): A mí me da igual.
P: ¿Esta?
A (asco): Esa no.`],
  ["Vea todos los tráileres.", `N: Han transcurrido treinta y cinco minutos.
X (sueno): Me sé el catálogo de memoria. Es triste.`],
  ["Añada doce títulos a la lista.", `A (decidida): Para otro día.
P (pensar): ¿Y de la lista ponemos algo?
A (risa, reir): De la lista no se ve nada.`],
  ["Vuelva a la serie de siempre.", `E: 1
A (celebrar, amor): ¡Esta! ¡La hemos visto cuatro veces!
P (amor): Por eso.`],
  ["Quédese dormida en el minuto tres.", `A (dormida, sueno): La estoy viendo.
P: ¿Quién es ese?
A (dormida, sueno): El malo. Creo.`]],
  prac:{ txt:"Pulse «Reproducir» sin mirar otra.", btn:"Mantenga para decidir", casi:"Deje el catálogo. Suéltelo." },
  ex:[["«Me da igual» significa…", ["Que le da igual","Que no le da igual, pero no sabe qué","Que elija {O}, y luego veremos"], 2, "Trampa clásica. Entra en todos los exámenes."],
  ["¿Para qué sirve «Mi lista»?", ["Para ver cosas","Para no verlas con orden","Para presumir"], 1, "Es un cementerio con carátulas."],
  ["{O} se ha dormido. ¿Se puede seguir viendo?", ["Sí","Jamás","Sí, y fingir sorpresa mañana"], 1, "Aquí se rompen familias."]],
  dip:"Embajadora Plenipotenciaria del Sofá" },

{ id:"basura", tit:"Cómo bajar la basura sin negociar", nivel:"Nivel sindical", lug:"cocina", x:"basura", nom:"El cubo",
  pasos:[
  ["Mire el cubo a los ojos.", `X (dolor): Ya no me cabe nada.
A (empujar, decidida): Cabe. Si aprieta, cabe.`],
  ["Deje de apretar.", `P (enfado, enfado): No es un acordeón.
X (triste): Me duele el brik de leche.`],
  ["Recuerde a quién le tocaba.", `A (senalar): A usted.
P (senalar): A usted.
N: Le tocaba a {A}.`],
  ["Cierre la bolsa con dos nudos y ninguna queja.", `E: 0.6
A (picara): La dejo junto a la puerta, que ya la bajo.
P (miedo, miedo): No. Junto a la puerta no.`],
  ["Baje. Con la bolsa.", `E: 1
A (andar, feliz): Ya he bajado.
P (pensar): ¿Y la bolsa?
X (risa): En la puerta. La veo desde aquí.`]],
  prac:{ txt:"Saque la bolsa del cubo.", btn:"Mantenga para sacarla", casi:"Sin apretar. Hacia fuera." },
  ex:[["El cubo está lleno. ¿Qué hace?", ["Cambiar la bolsa","Colocar encima con equilibrio","Avisar a {O} de lo bonito que está"], 0, "Lo segundo se llama escultura y tiene su mérito."],
  ["¿Es la entrada de casa un contenedor?", ["No","Durante un rato, sí","Según el día"], 0, "«Durante un rato» fue el martes."],
  ["¿A quién le toca hoy?", ["A mí","A {O}","A quien ha hecho este tutorial"], 0, "Respuesta valiente. Queda registrada."]],
  dip:"Alta Comisionada de la Bolsa de Basura" },

/* ----- 27 dic: ocho semanas más (Achi: «Necesito más tutoriales») ----- */
{ id:"tarro", tit:"Cómo abrir un tarro", nivel:"Nivel fuerza bruta", lug:"cocina", x:"tarro", nom:"El tarro",
  pasos:[
  ["Rechace toda ayuda.", `P: ¿Quiere que lo intente yo?
A (decidida): No hace falta.
X (picara): Eso dijo la anterior.`],
  ["Gire hacia el lado correcto.", `A (dolor, empujar): ¡No se mueve!
P (mirar): Lo está usted cerrando.
X (feliz): Nunca he estado tan cerrado.`],
  ["Pruebe los métodos tradicionales.", `A (pensar): Agua caliente, un trapo, golpecitos…
P: ¿Y pedírselo por favor?
X: Eso no lo ha probado nadie.`],
  ["Gire otra vez, con cara de enfado.", `E: 1
A (sorpresa, saltar): ¡Se ha abierto!
X (triste): Dos años guardando el vacío.`],
  ["Escuche con elegancia la frase inevitable.", `P (picara): Se lo había dejado yo casi abierto.
A (enfado, enfado): No.
P (risa, reir): Casi, casi abierto.`]],
  prac:{ txt:"Gire la tapa hasta el final.", btn:"Mantenga para girar", casi:"Hacia el otro lado, {Y}." },
  ex:[["¿Hacia dónde se abre?", ["A la izquierda","A la derecha","Hacia donde no lo está intentando"], 2, "Ley universal. También vale para los USB."],
  ["No se abre. ¿Qué hace?", ["Dárselo a {O} con indiferencia","Cenar otra cosa","Mudarse"], 0, "La indiferencia es la parte difícil."],
  ["{O} lo abre a la primera. ¿Qué dice?", ["Gracias","«Lo había aflojado yo»","Nada, y mira por la ventana"], 1, "Frase protegida como patrimonio de la humanidad."]],
  dip:"Cerrajera Mayor de Pepinillos" },

{ id:"cuadro", tit:"Cómo colgar un cuadro recto", nivel:"Nivel a ojo", lug:"salon", x:"cuadro", nom:"La pera del cuadro",
  pasos:[
  ["Aléjese dos pasos y opine.", `P (pensar): Está un poco torcido.
A (enfado, enfado): La torcida es la pared.
X (triste): Me estoy cayendo de la mesa.`],
  ["Corrija un milímetro.", `A (decidida): Un toquecito y ya.
E: 0.5
X (miedo): ¡Eso no era un milímetro!`],
  ["Atienda las indicaciones de quien mira.", `P (senalar): Más arriba. No. Más abajo.
A (enfado): ¿Más abajo que antes o más abajo que ahora?
P (pensar): Más como estaba.`],
  ["Use el nivel. La burbuja no tiene favoritas.", `E: 1
P (sorpresa): Está recto.
A (celebrar, feliz): ¡Recto! ¡Está recto!`],
  ["Déjelo así aunque parezca torcido.", `A (pensar): Yo ahora lo veo peor.
X (enfado): No me toque.
P (miedo, miedo): Aléjese de la pera.`]],
  prac:{ txt:"Enderece el cuadro.", btn:"Mantenga para enderezar", casi:"Un pelín más. Un pelín, {Y}." },
  ex:[["¿Cuándo está recto un cuadro?", ["Cuando lo dice el nivel","Cuando lo dice {O}","Nunca del todo"], 1, "El nivel no duerme en esta casa."],
  ["¿Cuántos agujeros son normales en la pared?", ["Uno","Tres, y el cuadro los tapa","La pared ya venía así"], 1, "Por eso existen los cuadros grandes."],
  ["¿Qué significa «a ojo»?", ["Con mucha experiencia","Sin buscar el metro","Con los dos cerrados"], 1, "El metro está donde el celo. Es decir, no está."]],
  dip:"Perita en Horizontalidad" },

{ id:"compra", tit:"Cómo subir toda la compra en un viaje", nivel:"Nivel levantamiento de orgullo", lug:"cocina", x:"compra", nom:"Las bolsas",
  pasos:[
  ["Calcule cuántos viajes son razonables.", `P: Dos viajes.
A (picara): Dos viajes son para gente con tiempo.
X (miedo): Somos once kilos.`],
  ["Reparta las bolsas entre los diez dedos.", `A (decidida): Una aquí, otra aquí. Los meñiques también trabajan.
P (miedo, miedo): Ese dedo se ha puesto morado.`],
  ["Levante con las piernas, no con el orgullo.", `E: 0.7
A (dolor): Es… con… el orgullo.
X (risa): La lechuga va arrastrando.`],
  ["Rechace ayuda por segunda vez.", `P (ofrecer): Deme una.
A (enfado): Si quito una, se descompensa todo.`],
  ["Llegue. Busque las llaves con la barbilla.", `E: 1
A (celebrar, feliz): ¡Un viaje! ¡Uno solo!
P (pensar): Falta el agua.
A (llorar, triste): El agua no.`]],
  prac:{ txt:"Levante todas las bolsas.", btn:"Mantenga para cargar", casi:"Se ha quedado una en el suelo." },
  ex:[["Hay nueve bolsas y dos manos. ¿Cuántos viajes?", ["Uno","Dos","Uno, y una semana de fisioterapia"], 2, "El récord se paga después."],
  ["¿Dónde van los huevos?", ["Arriba del todo","Debajo de las latas","En otra bolsa, por separado"], 0, "Los huevos viajan en primera clase."],
  ["¿Dónde están las bolsas reutilizables?", ["En la mano","En casa, dentro de otra bolsa","Son cuarenta y siguen creciendo"], 2, "Nadie las compró. Se reproducen."]],
  dip:"Levantadora Olímpica de Bolsas" },

{ id:"tuper", tit:"Cómo encontrar la tapa del táper", nivel:"Nivel cita a ciegas", lug:"cocina", x:"tuper", nom:"El táper",
  pasos:[
  ["Abra el armario con las manos por delante.", `FX: temblor
A (susto, sorpresa): ¡Se me han caído todos encima!
P: Eso es el sistema de archivo.`],
  ["Cuente recipientes y tapas.", `A (contar, pensar): Nueve recipientes. Catorce tapas.
P (sorpresa): ¿De dónde salen las otras cinco?
X (triste): De relaciones anteriores.`],
  ["Pruebe una que parece la buena.", `E: 0.6
A (feliz): Esta entra.
X (dolor): Por tres esquinas.
P (enfado, enfado): Tiene cuatro.`],
  ["No cierre la cuarta con celo.", `A (picara): Con celo no se nota.
P (negar, enfado): Se nota en la mochila.`],
  ["Escuche el clac. Es amor.", `E: 1
X (amor): Eras tú. Todo este tiempo eras tú.
A (amor): Voy a llorar por un táper.`]],
  prac:{ txt:"Cierre las cuatro esquinas.", btn:"Mantenga para cerrar", casi:"Ha saltado una esquina." },
  ex:[["¿Por qué hay más tapas que recipientes?", ["Los recipientes se prestan","Las tapas se reproducen","Es mejor no saberlo"], 0, "Su madre tiene seis. Y no piensa devolverlos."],
  ["¿Qué se hace con una tapa viuda?", ["Tirarla","Guardarla, por si acaso","Usarla de plato"], 1, "Lleva ahí desde 2019. Por si acaso."],
  ["¿Qué hay dentro del táper del fondo?", ["Lentejas","Algo que fueron lentejas","Una nueva forma de vida"], 2, "Ya sabe decir hola."]],
  dip:"Celestina Oficial de Tapas y Táperes" },

{ id:"funda", tit:"Cómo poner la funda del edredón", nivel:"Nivel exorcismo", lug:"cuarto", x:"funda", nom:"La funda",
  pasos:[
  ["Localice la entrada.", `A (pensar): Por aquí no es.
P: Eso es una manga del pijama.
X (picara): Frío, frío.`],
  ["Meta el edredón por las esquinas.", `A (decidida): Ya tengo una esquina.
P (mirar): Es la misma esquina que antes.`],
  ["No entre usted también.", `A (miedo, miedo): ¿Hola? Está oscuro.
X (feliz): Bienvenida.
P (sorpresa): ¿Está usted dentro de la funda?`],
  ["Sacuda. Una persona por cada lado.", `E: 0.7
P (dolor): ¡Me ha dado con un botón!
A (risa, reir): Eso es que está entrando.`],
  ["Abroche los botones. Sobra uno siempre.", `E: 1
A (celebrar, feliz): ¡Ya tiene forma de edredón!
X (triste): Me lavan el sábado.
A (llorar, triste): No.`]],
  prac:{ txt:"Estire la funda hasta las esquinas.", btn:"Mantenga para sacudir", casi:"Hay un bulto. ¿Es usted, {Y}?" },
  ex:[["Hay un bulto en el centro. ¿Qué es?", ["El edredón","Un calcetín","{O}"], 2, "Entró a por una esquina y no volvió."],
  ["¿Cuántas personas hacen falta?", ["Una","Dos","Dos y una mediadora"], 2, "La mediadora sujeta los botones."],
  ["¿Dónde está la abertura?", ["En el lado corto","En el último lado que se mira","Cosida, por venganza"], 1, "Tiene cuatro lados y siempre es el quinto."]],
  dip:"Exorcista Titulada de Fundas Nórdicas" },

{ id:"maleta", tit:"Cómo hacer la maleta para dos días", nivel:"Nivel por si acaso", lug:"cuarto", x:"maleta", nom:"La maleta",
  pasos:[
  ["Saque solo lo necesario.", `A (contar, feliz): Siete camisetas, dos abrigos y un bañador.
P: Son dos días. En enero.
A (picara): Por si acaso.`],
  ["Elimine los «por si acaso».", `P (senalar): ¿Y estos tacones?
A (decidida): Por si nos invitan a una boda.
X (sorpresa): ¿A qué boda?`],
  ["Siéntese encima con respeto.", `E: 0.6
X (dolor): ¡Tengo un límite!
A (empujar, decidida): Y yo tengo un secador.`],
  ["Cierre. Recoja la manga que asoma.", `E: 1
A (celebrar, feliz): ¡Cerrada!
P (pensar): ¿Ha metido el pijama?
A (miedo, miedo): No me haga esto.`],
  ["Compruebe lo único importante.", `P: ¿Ropa interior?
A (pensar): Llevo tres libros.
P (risa, reir): Pues que tenga buena lectura.`]],
  prac:{ txt:"Cierre la maleta.", btn:"Mantenga para apretar", casi:"Se ha escapado una manga." },
  ex:[["¿Cuántas bragas hacen falta para dos días?", ["Dos","Tres","Once, no se sabe nunca"], 2, "En esto la ciencia es unánime."],
  ["¿Qué se queda siempre en casa?", ["El cargador","La vergüenza","El bañador, el único día de playa"], 0, "Y en el hotel se queda el otro."],
  ["¿Cómo vuelve la ropa?", ["Doblada","Hecha una bola","Multiplicada"], 2, "Misma ropa, el doble de sitio. Misterio sin resolver."]],
  dip:"Ingeniera de Compresión de Equipaje" },

{ id:"telefonillo", tit:"Cómo contestar al telefonillo", nivel:"Nivel espionaje", lug:"salon", x:"telefonillo", nom:"El telefonillo",
  pasos:[
  ["Quédese inmóvil cuando suene.", `FX: temblor
X (feliz): ¡Riiing!
A (miedo, miedo): No respire. Quizá se vaya.
P (susurro, pensar): La luz está encendida.`],
  ["Pregunte si esperaban a alguien.", `P (susurro): ¿Esperamos a alguien?
A (susurro, miedo): Yo no espero a nadie desde 2020.`],
  ["Decida quién contesta.", `A (senalar): Usted está más cerca.
P (enfado, enfado): Estoy en pijama.
A (sorpresa): Es por voz.`],
  ["Descuelgue y diga algo adulto.", `E: 1
A (decidida): ¿Sí?
X: Un paquete.
A (celebrar, amor): ¡Un paquete! ¡Haberlo dicho!`],
  ["Finja que no sabe qué ha comprado.", `P (cadera, picara): ¿Qué es?
A (pensar): Ni idea. Será del vecino.
X (picara): Pone su nombre. Y «urgente».`]],
  prac:{ txt:"Descuelgue. Es solo una persona.", btn:"Mantenga para contestar", casi:"Sigue sonando. La han oído." },
  ex:[["Suena y no espera a nadie. ¿Qué hace?", ["Contestar","Bajar el volumen de la tele","Tirarse al suelo"], 2, "Reacción de manual. Rápida y sin ruido."],
  ["«Soy yo». ¿Quién es?", ["{O}","Nadie lo sabe","Se abre igual"], 2, "Así entró el vendedor de enciclopedias."],
  ["¿Es para nosotras el paquete?", ["Sí","No, pero nos interesa","Sí, y {O} no debe verlo"], 2, "Este tribunal no ha visto nada."]],
  dip:"Agente Doble del Portal" },

{ id:"estanteria", tit:"Cómo montar un mueble sin separarse", nivel:"Nivel terapia de pareja", lug:"salon", x:"estanteria", nom:"La estantería",
  pasos:[
  ["Tire las instrucciones con seguridad.", `A (decidida): Esto es de sentido común.
P (mirar): Dice «no apriete todavía».
A (sorpresa): Ya he apretado.`],
  ["Identifique la pieza B.", `P: Páseme la B.
A (pensar): Todas son la B.
X (triste): Yo soy una P.`],
  ["Sujete ahí. No, ahí.", `P (senalar, enfado): ¡Ahí!
A (enfado, enfado): ¡Ahí estoy sujetando!
X (miedo): No discutan delante de mí.`],
  ["Enderece el conjunto y crea en él.", `E: 1
A (celebrar, feliz): ¡Se sostiene sola!
P (miedo, miedo): No la mire muy fuerte.`],
  ["Guarde el tornillo que sobra.", `A (contar, pensar): Sobra uno.
X (miedo): ¿Cuál?
P (decidida): Uno decorativo.`]],
  prac:{ txt:"Enderece la estantería.", btn:"Mantenga para empujar", casi:"Se inclina. Como la relación." },
  ex:[["Sobran cuatro tornillos. ¿Qué significa?", ["Que sobraban","Que falta algo","Que vienen de regalo"], 1, "Cada tornillo es una noticia."],
  ["¿Quién tiene la razón durante el montaje?", ["Las instrucciones","{O}","El mueble"], 0, "Están en la basura, pero la tienen."],
  ["¿Cuánto se tarda en montarla?", ["Una hora, según la caja","Una tarde","Hasta que una llora"], 2, "La caja la escribió alguien soltero."]],
  dip:"Arquitecta de Muebles con Tornillo de Sobra" }
];

const INDIRECTAS = [
{ id:"vaso", tit:"Cómo meter el vaso en el lavavajillas", nivel:"Nivel últimos cuarenta centímetros", lug:"cocina", x:"lavavajillas", nom:"El lavavajillas",
  pasos:[
  ["Acerque el vaso a la cocina.", `A (feliz, andar): Hasta aquí, perfecto.
P (picara): Hasta aquí llega todo el mundo.`],
  ["No lo deje encima.", `A (pensar): Lo dejo encima para que se vea que lo he traído.
X (triste): Estoy justo debajo. Vacío.`],
  ["Abra la puerta del aparato.", `A (sorpresa): ¿Se abre?
P (enfado, enfado): Por delante. Desde que lo compramos.`],
  ["Meta el vaso boca abajo.", `E: 1
A (decidida): Dentro.
X (feliz): ¡Un vaso! ¡Un vaso de verdad!`],
  ["No lo celebre como si fuera un parto.", `A (celebrar, risa): ¡Ha sido precioso!
FX: confeti
P (risa, reir): Enhorabuena. Pesa doscientos gramos.`]],
  prac:{ txt:"Meta el vaso. Dentro.", btn:"Mantenga para meterlo", casi:"Eso es encima, {Y}." },
  ex:[["¿Qué distancia hay de «encima» a «dentro»?", ["Cuarenta centímetros","Un abismo","Lo que tarde {O}"], 0, "Medido con cinta. Dos veces."],
  ["¿Hay que aclarar el vaso antes?", ["Sí","No","Eso ya es otra discusión"], 2, "Correcto. Hoy no toca."],
  ["El lavavajillas está limpio y lleno. ¿Qué hace?", ["Vaciarlo","Cerrarlo sin hacer ruido","Usar vasos directamente de ahí"], 0, "Lo segundo lo oímos todas."]],
  dip:"Piloto de Vasos, categoría Interior" },

{ id:"mensaje", tit:"Cómo contestar un mensaje ya leído", nivel:"Nivel dos rayitas azules", lug:"salon", x:"movil", nom:"El móvil",
  pasos:[
  ["Lea el mensaje.", `A (feliz): ¡Qué bonito!
X (picara): Ha pasado a azul. Ya no hay vuelta atrás.`],
  ["No conteste dentro de su cabeza.", `A (sorpresa): Ya he contestado.
P (pensar): ¿Con qué dedos?
A (triste): Con el corazón.`],
  ["Mueva los pulgares.", `A (decidida): Voy. Un momento, un vídeo de un perro.
N: Han transcurrido dos horas.`],
  ["Escriba al menos una palabra. «Jaja» son dos.", `P (llorar, triste): Le pregunté qué cenábamos.
A (risa): Jaja.`],
  ["Pulse enviar.", `E: 1
FX: corazones
X (feliz): ¡Enviado! Llevaba en borradores desde marzo.
P (amor): Ha puesto un corazón. La perdono.`]],
  prac:{ txt:"Conteste.", btn:"Mantenga para contestar", casi:"Sigue en su cabeza. Pulse más." },
  ex:[["¿Contestar mentalmente cuenta?", ["No","Sí, si es bonito","Cuenta para mí"], 0, "El servicio no llega tan lejos."],
  ["Han pasado seis horas. ¿Qué escribe?", ["«Perdona, ahora lo veo»","La verdad","Un corazón, y a correr"], 2, "El corazón prescribe todos los delitos."],
  ["{O} ha escrito «ok.» con punto. ¿Qué significa?", ["Que está de acuerdo","Que hay que ir a casa ya","Que le gusta puntuar"], 1, "Corra."]],
  dip:"Operadora de Pulgares de Primera Clase" },

{ id:"edredon", tit:"Cómo compartir el edredón", nivel:"Nivel derecho internacional", lug:"cuarto", hora:"noche", x:"cama", nom:"El edredón",
  pasos:[
  ["Mida el edredón. Hay para dos.", `P (senalar): La mitad es suya y la otra mitad, mía.
A (picara): Mi mitad es la que está encima de mí.`],
  ["Duérmase sin girar sobre sí misma.", `A (dormida, sueno): Yo no me giro.
X (dolor): Soy una croqueta.`],
  ["Escuche a la persona que tiembla a su lado.", `P (miedo, miedo): Tengo los pies en otro clima.
A (dormida, sueno): Yo estoy bien.`],
  ["Devuelva el territorio ocupado.", `E: 0.7
A (tirar, decidida): Le cedo esta esquina.
P: Esa esquina es una etiqueta.`],
  ["Acérquese. Dos personas ocupan menos juntas.", `E: 1
A (abrazar, amor): Así sobra edredón.
X (amor): Cuarenta años diciéndolo.`]],
  prac:{ txt:"Reparta el edredón.", btn:"Mantenga para ceder", casi:"Esa esquina también." },
  ex:[["¿Qué parte del edredón le corresponde?", ["La mitad","Lo que alcance dormida","Toda, por antigüedad"], 0, "Dormida no se firman tratados."],
  ["Son las cuatro y tiene frío. ¿Qué hace?", ["Tirar de golpe","Pegarse a {O}","Escribir a su abogada"], 1, "Con los pies fríos incluidos. Es legal."],
  ["¿Serían mejor dos edredones?", ["Sí","No","Lo negaré todo"], 1, "Entonces, ¿a quién se le echa la culpa?"]],
  dip:"Mediadora Internacional de Edredones" },

{ id:"abrazo", tit:"Cómo dar un abrazo sin motivo", nivel:"Nivel muy recomendable", lug:"salon", x:"abrazometro", nom:"El abrazómetro",
  pasos:[
  ["Detecte a la otra persona en la casa.", `A (mirar): Está en el salón.
P (feliz): Estoy en el salón.`],
  ["Acérquese sin pedir nada después.", `P (pensar): ¿Qué quiere?
A (feliz): Nada.
P (sorpresa): ¿Qué ha roto?`],
  ["Rodee con los dos brazos. Los dos.", `E: 0.4
A (abrazar, amor): Así.
X (sueno): Eso es un saludo de empresa.`],
  ["Aguante más de seis segundos.", `E: 0.8
P (abrazar, amor): Uno, dos, tres…
A (abrazar, amor): No cuente. Abrace.`],
  ["Suelte la última.", `E: 1
FX: corazones
X (amor): ¡Récord de la casa!
P (abrazar, amor): Un poquito más.`]],
  prac:{ txt:"Abrace hasta el final.", btn:"Mantenga el abrazo", casi:"Todavía no. Nadie suelta todavía." },
  ex:[["¿Cuánto dura un buen abrazo?", ["Dos segundos","Más de seis","Hasta que se queme la cena"], 2, "Y se pide una pizza."],
  ["¿Hace falta un motivo?", ["Sí","No","El motivo es {O}"], 2, "El tribunal se ha emocionado un poco."],
  ["Acaba de terminar este tutorial. ¿Y ahora?", ["Otro tutorial","Ir a buscar a {O}","Pensarlo"], 1, "Deje el móvil. Vaya."]],
  dip:"Abrazadora Profesional sin Ánimo de Lucro" },

{ id:"perdon", tit:"Cómo pedir perdón con comida", nivel:"Nivel nuclear", lug:"cocina", x:"campana", nom:"La bandeja",
  pasos:[
  ["Admita que hay algo que perdonar.", `A (pensar): Yo no he hecho nada.
X (picara): Entonces, ¿por qué me ha puesto un lacito?`],
  ["Elija el plato según la gravedad.", `P: Un café es para un despiste.
A (miedo): ¿Y para lo del fin de semana?
P (enfado, enfado): Tres platos y postre.`],
  ["No se coma la prueba por el camino.", `A (sorpresa): He comprobado que estaba buena.
X (triste): Éramos doce croquetas.`],
  ["Destape con ceremonia.", `E: 1
FX: brillo
A (senalar, amor): Lo siento, y hay croquetas.
P (sorpresa): Hay siete.`],
  ["Diga «lo siento» con la boca vacía.", `A (triste): Lo shiento.
P (risa, reir): Trague.
A (amor): Lo siento.
P (abrazar, amor): Perdonada. Páseme otra.`]],
  prac:{ txt:"Destape la bandeja.", btn:"Mantenga para destapar", casi:"Más ceremonia." },
  ex:[["¿Qué dice una croqueta?", ["Lo siento","Lo siento mucho","Tengo jamón"], 1, "Tres croquetas equivalen a una carta."],
  ["¿Cuántas puede comerse por el camino?", ["Ninguna","Una, por calidad","Las que no se noten"], 1, "El control de calidad es legal. Uno."],
  ["¿Se puede pedir perdón sin comida?", ["Sí, y también vale","Es arriesgado","No lo hemos probado"], 0, "Pero nadie se queja si además hay croquetas."]],
  dip:"Chef Diplomática en Croquetas de Paz" },

{ id:"pasta", tit:"Cómo cerrar la pasta de dientes", nivel:"Nivel convivencia avanzada", lug:"bano", x:"dentifrico", nom:"El dentífrico",
  pasos:[
  ["Use una cantidad humana.", `A (feliz): Un poquito.
X (dolor): ¡Eso es medio tubo!`],
  ["Apriete desde abajo.", `A (pensar): ¿Abajo es por aquí?
P (enfado, enfado): Eso es el centro. Es justo lo contrario.`],
  ["Localice el tapón.", `A (agachada): Ha rodado.
P: ¿Hacia dónde?
A (miedo, miedo): Hacia el sitio del que nada vuelve.`],
  ["Enrosque. Gire hasta que ya no gire.", `E: 0.85
A (decidida): Puesto.
P (mirar): Está apoyado.`],
  ["No, {A}. Enroscado.", `E: 1
X (feliz): Vuelvo a sentirme fresca.
P (amor): Diez años de convivencia ganados.`]],
  prac:{ txt:"Enrosque el tapón.", btn:"Mantenga para enroscar", casi:"Apoyado no es puesto." },
  ex:[["¿Por dónde se aprieta el tubo?", ["Por abajo","Por el centro","Por donde pille"], 0, "Por el centro se aprietan las relaciones."],
  ["El tapón está apoyado encima. ¿Está cerrado?", ["Sí","No","Está presentado"], 1, "Presentado, pero no contratado."],
  ["¿Y la pasta del lavabo?", ["Se limpia","Se seca sola y ya es decoración","Es de {O}"], 0, "La número tres se ha oído en ambos lados del baño."]],
  dip:"Oficial Enroscadora de Tapones" },

/* ----- 27 dic: catorce más ----- */
{ id:"sarten", tit:"Cómo fregar la sartén que está en remojo", nivel:"Nivel remojo indefinido", lug:"cocina", x:"sarten", nom:"La sartén",
  pasos:[
  ["Admita que el remojo no friega.", `A (feliz): La he dejado en remojo.
X (sueno): Desde el jueves.
P (enfado, enfado): El agua ya tiene opiniones.`],
  ["Meta la mano en el agua.", `A (asco, asco): He tocado un macarrón.
X: Se llama Luis. Vive aquí.`],
  ["Encuentre la esponja.", `A (pensar): ¿La esponja o lo que queda de ella?
P (mirar): Tiene memoria de todas las cenas.`],
  ["Frote. El movimiento es circular.", `E: 0.7
X (risa): ¡Ahí, ahí! ¡Cosquillas!
A (decidida): Se le ve el fondo.`],
  ["Aclare, y no la deje escurriendo hasta junio.", `E: 1
X (feliz): ¡Soy plateada!
A (sorpresa): Yo la compré negra.
P (risa, reir): La compró plateada.`]],
  prac:{ txt:"Frote hasta que brille.", btn:"Mantenga para frotar", casi:"Eso no brilla, {Y}. Eso está mojado." },
  ex:[["¿Cuánto dura un remojo?", ["Diez minutos","Hasta que lo friegue {O}","Una generación"], 1, "Se ha observado en libertad."],
  ["¿Qué es lo pegado del fondo?", ["Sabor","Carbón","La cena del martes"], 2, "Y la del lunes, debajo."],
  ["¿Quién friega hoy?", ["Quien no ha cocinado","{O}","La que está leyendo esto"], 2, "La hemos visto leerlo."]],
  dip:"Restauradora de Sartenes Antiguas" },

{ id:"jarra", tit:"Cómo rellenar la jarra del agua", nivel:"Nivel un dedo de agua", lug:"cocina", x:"jarra", nom:"La jarra",
  pasos:[
  ["Observe el nivel de la jarra.", `A (feliz): Queda.
X (triste): Quedan tres gotas.
A (picara): Tres gotas es quedar.`],
  ["No la devuelva a la nevera así.", `P (enfado, enfado): ¿Quién guarda una jarra vacía?
A (pensar): Vacía del todo no está. Por eso.`],
  ["Localice el grifo. Está donde siempre.", `P (senalar): A un metro.
A (dolor): Un metro de ida y otro de vuelta.`],
  ["Ábralo y espere sin mirar el móvil.", `E: 0.85
X (feliz): ¡Más! ¡Más arriba!
A (sorpresa): Han sido nueve segundos.
P: Toda una vida evitándolos.`],
  ["Ciérrela, guárdela y no pida medalla.", `E: 1
A (celebrar, feliz): ¿Hay medalla?
P (picara): Hay agua fría.
X (amor): Es mejor.`]],
  prac:{ txt:"Llene la jarra. Hasta arriba.", btn:"Mantenga para llenar", casi:"Eso es un dedo de agua, {Y}." },
  ex:[["¿Cuándo está vacía una jarra?", ["Cuando no queda nada","Cuando no llega a un vaso","Cuando la coge {O}"], 1, "Menos de un vaso es una nota de rescate."],
  ["¿Cuánto se tarda en llenarla?", ["Nueve segundos","Una tarde","No me consta"], 0, "Lo hemos cronometrado. Con testigos."],
  ["¿Y la cubitera?", ["También se rellena","Eso es otro curso","Tiene un cubito, y basta"], 0, "Un cubito solo se siente muy frío por dentro."]],
  dip:"Comandante de Aguas Interiores" },

{ id:"patatas", tit:"Cómo cerrar una bolsa de patatas", nivel:"Nivel crujiente", lug:"cocina", x:"patatas", nom:"La bolsa",
  pasos:[
  ["Pare de comer.", `A (feliz): La última.
X (picara): Lleva catorce últimas.`],
  ["Reconozca que un nudo no es un cierre.", `A (decidida): La enrollo y ya está.
X (triste): Me desenrollo en cuanto se van.
P (enfado, enfado): Y mañana saben a cartón.`],
  ["Expulse el aire con cuidado.", `FX: temblor
A (susto, sorpresa): ¡Ha explotado!
P (mirar): Hay patatas en la lámpara.`],
  ["Ponga la pinza.", `E: 1
X (feliz): Hermética. Qué sensación.
P (sorpresa): ¡Teníamos pinzas!
A (picara): Doce. En el cajón de al lado.`],
  ["Aguante más de diez minutos sin volver.", `A (pensar): Solo quería comprobar la pinza.
P (cadera, picara): Tiene sal en la barbilla.`]],
  prac:{ txt:"Doble la bolsa y ponga la pinza.", btn:"Mantenga para cerrar", casi:"Eso está doblado, no cerrado." },
  ex:[["¿Qué es «la última»?", ["La última","La primera de otras seis","Un concepto abstracto"], 1, "La última nunca viaja sola."],
  ["Solo quedan migas. ¿Qué se hace?", ["Beberlas de la bolsa","Guardarlas con pinza","Dejárselas a {O} con una nota"], 0, "Inclinación recomendada: cuarenta y cinco grados."],
  ["¿Por qué viene media bolsa de aire?", ["Para protegerlas","Para enseñarnos a perder","Lo pagamos aparte"], 1, "Una lección de vida con sabor jamón."]],
  dip:"Guardiana de lo Crujiente" },

{ id:"cafe", tit:"Cómo llevar un café a la cama", nivel:"Nivel puntos extra", lug:"cocina", hora:"amanecer", x:"cafetera", nom:"La cafetera",
  pasos:[
  ["Levántese antes que la otra persona.", `A (almohada, dormida, sueno): Ya voy.
X (feliz): ¡Buenos días! ¡Soy muy ruidosa!
P (susurro): Más bajo.`],
  ["Recuerde cómo lo toma.", `A (pensar): Con leche. Sin azúcar. ¿O al revés?
P (enfado, enfado): Llevamos años juntas.
A (miedo, miedo): Al revés de qué, quería decir.`],
  ["Sirva sin dejar huella en la encimera.", `E: 1
X (feliz): Ni una gota.
P (mirar): Hay una gota.
A (picara): Es decorativa.`],
  ["Camine despacio con la taza llena.", `A (andar, miedo): No me hable. No me haga reír.
P (picara): ¿Se acuerda del pato?
A (risa, reir): ¡El pato no!`],
  ["Entréguelo y no diga lo que le ha costado.", `P (amor): ¿Me ha traído un café?
A (amor): No es nada.
N: Se ha levantado a las siete. Lo contará hasta marzo.`]],
  prac:{ txt:"Sirva el café sin derramarlo.", btn:"Mantenga para servir", casi:"Eso ha caído en el platito." },
  ex:[["¿Cómo se despierta a {O}?", ["Con el olor del café","Con luz","Con un informe del día"], 0, "Nada de temas serios antes del segundo sorbo."],
  ["¿Hasta dónde se llena la taza?", ["Hasta arriba","Hasta donde sepa caminar","Un dedito, y se inventa una excusa"], 1, "Conózcase a sí misma. Es la mitad del café."],
  ["¿Hay que esperar algo a cambio?", ["No","Un beso","Que mañana le toque a {O}"], 1, "Con sabor a café. Es la moneda oficial."]],
  dip:"Barista de Dormitorio" },

{ id:"vater", tit:"Cómo bajar la tapa del váter", nivel:"Nivel dos segundos", lug:"bano", x:"vater", nom:"El váter",
  pasos:[
  ["Dese la vuelta antes de irse.", `A (feliz, andar): Listo.
X (triste): ¿Así me va a dejar?
P (senalar): Mire atrás.`],
  ["Localice la tapa.", `A (sorpresa): ¿Esto se mueve?
P: Tiene bisagras. No están de adorno.`],
  ["Coja la tapa con dos dedos.", `A (asco, asco): ¿Con mis dedos?
P (enfado, enfado): Los de sus pies no llegan.`],
  ["Bájela. No la suelte.", `E: 1
X (feliz): Qué silencio. Qué caballerosidad.
A (picara): Soy una dama.
P (picara): Hasta ahora no constaba.`],
  ["Lávese las manos y salga con la cabeza alta.", `A (celebrar, feliz): Dos segundos. He tardado dos segundos.
X (amor): Han sido los mejores del día.`]],
  prac:{ txt:"Baje la tapa. Despacio.", btn:"Mantenga para bajar", casi:"A medias no sirve. Es una tapa, no una opinión." },
  ex:[["¿Por qué se baja la tapa?", ["Por higiene","Por elegancia","Porque el cepillo de dientes está ahí mismo"], 2, "Piense en ello esta noche. Buenas noches."],
  ["¿Cuánto se tarda?", ["Dos segundos","No tengo tiempo","Depende del viento"], 0, "En ese tiempo no se pierde ningún tren."],
  ["Son las tres de la mañana y está oscuro. ¿Qué agradecería?", ["Una tapa bien puesta","Una luz","No encontrarse a {O} ahí"], 0, "Nadie olvida la primera vez que se sentó sin mirar."]],
  dip:"Excelentísima Bajadora de Tapas" },

{ id:"toalla", tit:"Cómo colgar la toalla mojada", nivel:"Nivel gravedad", lug:"bano", x:"toalla", nom:"La toalla",
  pasos:[
  ["Compruebe dónde ha caído.", `X (triste): En el suelo. Otra vez.
A (pensar): En el suelo también se seca.
P (negar, enfado): En el suelo se cría.`],
  ["No la ponga encima de la cama.", `A (feliz): ¿Y si la dejo en la cama?
P (sorpresa): ¿En mi lado?
A (picara): En el mío estaba la ropa.`],
  ["Levántela del suelo.", `E: 0.6
X (dolor): Peso cuatro kilos. Todo es agua.
A (dolor): Y a mí me duele el brazo.`],
  ["Cuélguela estirada. Hecha un churro no.", `E: 1
X (feliz): ¡Noto el aire!
P (feliz): Eso es una toalla con futuro.`],
  ["Pida otra solo si esta ha muerto.", `A (picara): ¿Cojo una limpia?
P (enfado, enfado): Hay siete en uso.
A (sorpresa): Pero somos dos.`]],
  prac:{ txt:"Cuelgue la toalla. Extendida.", btn:"Mantenga para colgar", casi:"El pomo de la puerta no es un toallero." },
  ex:[["¿Dónde se seca una toalla?", ["Colgada","En la silla","Encima de {O}"], 0, "{O} ya venía seca de casa."],
  ["¿A qué huele una toalla olvidada?", ["A lago","A perro mojado, y no tenemos perro","A las dos cosas"], 2, "El perro ha pedido que retiremos la comparación."],
  ["¿De quién es la toalla azul?", ["Mía","De {O}","De quien llegue antes"], 0, "Registrada ante notaria."]],
  dip:"Tendedora Vertical de Toallas" },

{ id:"desague", tit:"Cómo quitar los pelos del desagüe", nivel:"Nivel película de miedo", lug:"bano", x:"desague", nom:"La criatura",
  pasos:[
  ["Reconozca las señales.", `A (pensar): El agua me llega por los tobillos.
P (cadera, picara): Lo llama «baño de pies».
X (sueno): Duermo aquí abajo.`],
  ["Determine de quién son los pelos.", `A (senalar): Son suyos.
P (enfado, enfado): Son suyos.
X (feliz): Soy de las dos. Soy vuestra.`],
  ["Tire. No mire. Tire.", `E: 0.6
A (asco, asco): ¡Sigue saliendo!
X (feliz): ¡Mamá!
P (miedo, miedo): Ha hablado.`],
  ["Termine lo que ha empezado.", `E: 1
A (susto, sorpresa): ¡Es más alta que yo!
X (sorpresa): ¡Cuánta luz hay aquí arriba!`],
  ["Despídase. No la deje pegada a la pared.", `A (triste): Le había cogido cariño.
P (negar, enfado): A la basura.
X (picara): Volveré. Os laváis el pelo mañana.`]],
  prac:{ txt:"Saque a la criatura entera.", btn:"Mantenga para tirar", casi:"Se ha vuelto a meter. Tiene miedo." },
  ex:[["¿De quién son los pelos?", ["Míos","De {O}","De un comité"], 2, "Se han reunido y han votado por unanimidad."],
  ["¿Cada cuánto se limpia?", ["Cada semana","Cuando flotan los botes","Cuando pida un nombre"], 0, "Si ya tiene nombre, llega usted tarde."],
  ["Ha pegado los pelos en la pared de la ducha. ¿Por qué?", ["Para tirarlos luego","Es arte","Para que {O} los salude"], 0, "Luego. Esa preciosa palabra."]],
  dip:"Cazadora de Criaturas del Desagüe" },

{ id:"hacercama", tit:"Cómo hacer la cama en un minuto", nivel:"Nivel hotel de una estrella", lug:"cuarto", hora:"amanecer", x:"hacercama", nom:"La cama",
  pasos:[
  ["Compruebe que no queda nadie dentro.", `P (mirar): Ahí hay un bulto.
A (sorpresa): Creía que era usted.
X (picara): Es un cojín. Lleva ahí desde Semana Santa.`],
  ["Rebata el argumento de siempre.", `A (picara): ¿Para qué, si esta noche se deshace?
P (cadera, decidida): Ayer también comió, y hoy ha vuelto a comer.
A (pensar): Buen argumento.`],
  ["Estire. Por los dos lados.", `E: 0.7
A (dolor): Si tiro de aquí, falta allí.
X (risa): Bienvenida a mi vida.`],
  ["Alise la última arruga.", `E: 1
P (sorpresa): Parece de catálogo.
A (celebrar, feliz): ¡Que nadie se siente!`],
  ["Siéntese.", `A (sueno, bostezo): Solo a ver qué tal ha quedado.
X (amor): Cinco estrellas.
P (risa, reir): Y a dormir otra vez.`]],
  prac:{ txt:"Estire hasta que no quede ni una arruga.", btn:"Mantenga para estirar", casi:"Hay una arruga con forma de {O}." },
  ex:[["¿Quién hace la cama?", ["La última en salir","La primera en protestar","Las dos, y sale en la mitad"], 2, "Medio minuto cada una. Casi ni se nota."],
  ["¿Cuántos cojines decorativos hacen falta?", ["Dos","Los que quepan","Ninguno, pero ahí están"], 2, "Nadie los usa. Nadie los tira."],
  ["Echar la colcha por encima de todo, ¿es hacer la cama?", ["Sí","No","Es confianza"], 0, "El tribunal ha levantado la colcha y la ha vuelto a bajar."]],
  dip:"Gobernanta de Hotel de Una Estrella" },

{ id:"zapatillas", tit:"Cómo salir a pasear sin ganas", nivel:"Nivel sofá", lug:"salon", x:"zapatillas", nom:"La zapatilla",
  pasos:[
  ["Anuncie que hace un día precioso.", `P (feliz): ¡Hace un día precioso!
A (sueno, bostezo): Se ve muy bien desde aquí.
X (triste): Yo no he salido en semanas.`],
  ["Agote las excusas.", `A (contar, pensar): Llueve, hace sol y me duele el pelo.
P (cadera, picara): ¿Llueve y hace sol?
A (decidida): Precisamente.`],
  ["Póngase una zapatilla.", `X (feliz): ¡Un pie! ¡Un pie de verdad!
A (sueno): Descanso un poco antes de la otra.`],
  ["Ate los cordones. No los esconda.", `E: 1
P (sorpresa): Un lazo. Con sus dos orejas.
A (celebrar, feliz): Me lo enseñaron con cinco años y sigue funcionando.`],
  ["Salga y reconozca que era buena idea.", `A (andar, feliz): Pues se está bien.
P (celebrar, risa): ¡Que conste en acta!
A (picara): Diez minutos. Y luego, tortilla.`]],
  prac:{ txt:"Ate los cordones.", btn:"Mantenga para atar", casi:"Eso es un nudo ciego, {Y}." },
  ex:[["¿Cuál es la excusa más usada?", ["Está nublado","Ya me he puesto el pijama","Empieza mi serie"], 1, "El pijama es un contrato."],
  ["¿Cuántos pasos son un paseo?", ["Diez mil","Hasta la terraza del bar","De la cama al sofá"], 1, "Ida, caña y vuelta. Circuito homologado."],
  ["¿Qué se dice al volver?", ["Qué bien nos ha sentado","Mañana, otra vez","Que alguien me quite las zapatillas"], 0, "Y se dice mirando a {O}, que tenía razón."]],
  dip:"Exploradora de Terrazas Cercanas" },

{ id:"cargador", tit:"Cómo cargar el móvil antes del uno por ciento", nivel:"Nivel deportes de riesgo", lug:"salon", x:"cargador", nom:"La batería",
  pasos:[
  ["Lea el primer aviso.", `X (miedo): Queda el veinte por ciento.
A (feliz): Uf, muchísimo.`],
  ["Lea el segundo aviso.", `X (miedo): ¡Diez!
A (pensar): Con diez se vive una tarde entera.
P (mano_cara, enfado): Está viendo un vídeo en máxima calidad.`],
  ["Busque el cable propio.", `A (picara): Uso el suyo, que está más cerca.
P (enfado, enfado): Está enchufado a mi móvil.
A (sorpresa): Ya no.`],
  ["Enchufe. Por el lado que sí entra.", `A (decidida): Así no. Así tampoco. Así.
P: Era el primero.
E: 1
X (feliz): ¡Ay, qué gusto!`],
  ["No lo desenchufe al cinco por ciento.", `A (feliz): Con esto tiro.
X (triste): Tira usted, no yo.
P (risa, reir): Mañana, misma hora, mismo drama.`]],
  prac:{ txt:"Enchufe y espere.", btn:"Mantenga para cargar", casi:"Dos por ciento. Enhorabuena, no llega." },
  ex:[["¿Cuándo se carga un móvil?", ["Por la noche","Cuando se apaga","Cuando {O} necesita el cable"], 2, "Coincidencia estudiada en todo el mundo."],
  ["¿De quién es el cargador bueno?", ["Mío","De {O}, y por eso es el bueno","De la casa"], 1, "El propio está pelado y solo carga si se sujeta."],
  ["Uno por ciento. ¿Qué hace?", ["Llamar a {O}","Hacer una foto del uno por ciento","Bajar el brillo y rezar"], 1, "Murió como vivió. Sin espacio."]],
  dip:"Electricista de Última Hora" },

{ id:"foto", tit:"Cómo hacerle una foto a su novia", nivel:"Nivel alto riesgo", lug:"salon", x:"camara", nom:"La cámara",
  pasos:[
  ["Acepte el encargo.", `P (feliz): ¿Me hace una foto?
A (feliz): Ya está.
P (enfado, enfado): No estaba lista.
A (sorpresa): Ha dicho que ya.`],
  ["Encuadre. Los pies también son suyos.", `P (mirar): Aquí salgo sin pies.
A (picara): Es un primer plano.
X (risa): Es un plano de la lámpara.`],
  ["Haga más de una.", `A (decidida): He hecho cuarenta y siete.
P (triste): En todas tengo los ojos cerrados.
X (picara): Es que parpadea con mucha constancia.`],
  ["Dispare en el momento justo.", `FX: flash
E: 1
P (sorpresa): Oiga. Esta es bonita.
X (feliz): He sido yo.`],
  ["No diga «sales igual que siempre».", `A (feliz): Sale usted igual que siempre.
P (cadera, enfado): ¿Y eso qué quiere decir?
A (amor): Guapísima. Quería decir guapísima.`]],
  prac:{ txt:"Enfoque y dispare.", btn:"Mantenga para enfocar", casi:"Ha salido su dedo, {Y}." },
  ex:[["¿Cuántas fotos son suficientes?", ["Una","Cincuenta","Una más de las que tenga paciencia"], 2, "La buena siempre es la siguiente."],
  ["{O} dice «sal tú también». ¿Qué hace?", ["Negarse","Salir y sonreír","Salir con los ojos cerrados"], 1, "Dentro de veinte años será su favorita."],
  ["¿Se puede subir sin preguntar?", ["No","Si sale bien, sí","Solo si salgo bien yo"], 0, "Correcto. La respuesta contraria duerme en el sofá."]],
  dip:"Fotógrafa de Cámara de Su Majestad" },

{ id:"nota", tit:"Cómo dejar una nota bonita", nivel:"Nivel romántico portátil", lug:"cocina", x:"nota", nom:"La nota",
  pasos:[
  ["Encuentre un bolígrafo que escriba.", `A (contar, enfado): Este no. Este tampoco. Este es un rímel.
X (sueno): Sigo en blanco.`],
  ["Piense algo que no sea la lista de la compra.", `A (decidida): «Falta leche».
P (triste): Me he emocionado un segundo.
X (picara): Es prosa social.`],
  ["Escriba o dibuje. Vale un corazón torcido.", `E: 1
P (pensar): ¿Es una patata?
A (enfado, enfado): Es un corazón.
X (amor): Es un corazón con carácter.`],
  ["Déjela donde la vaya a encontrar.", `A (picara): Dentro del zapato.
P (sorpresa): ¿Dentro del zapato?
A (feliz): Ahí mira seguro.`],
  ["Márchese sin esperar la reacción.", `A (susurro, picara): Me voy. No miro. No me importa.
P (amor): ¡Qué bonita!
A (celebrar, amor): ¡Lo he oído!`]],
  prac:{ txt:"Dibuje el corazón entero.", btn:"Mantenga para dibujar", casi:"Medio corazón es otra cosa muy distinta." },
  ex:[["¿Qué se escribe en una nota bonita?", ["«Te quiero»","«Saca la basura»","«Te quiero. Saca la basura»"], 2, "Eficacia y ternura en una sola frase."],
  ["¿Cuánto se guarda una nota así?", ["Un día","Hasta la próxima limpieza","Toda la vida, en un cajón"], 2, "Mire en el cajón de {O}. O mejor no. Pero están."],
  ["Acaba de aprender a hacerlas. ¿Y ahora?", ["Escribir una de verdad","Esperar a San Valentín","Mandar un emoji"], 0, "Hay papel en la cocina. Nosotras no miramos."]],
  dip:"Poeta Residente de la Nevera" },

{ id:"razon", tit:"Cómo tener razón sin decirlo", nivel:"Nivel monje tibetano", lug:"salon", x:"trofeo", nom:"El trofeo",
  pasos:[
  ["Confirme que tenía razón.", `P (sorpresa): Era por la otra calle.
A (picara): Ah.
X (feliz): ¡Mi momento! ¡Brillo!`],
  ["Contenga la primera frase.", `A (tapa_boca, dolor): Mmmmm.
P (mirar): ¿Le pasa algo?
A (dolor): Nada. Nada de nada.`],
  ["Contenga también la ceja.", `P (senalar, enfado): Esa ceja lo está diciendo.
A (picara): La ceja es independiente.`],
  ["Tape el trofeo.", `E: 1
X (triste): Pero si yo solo quería que me vieran.
A (decidida): Lo sabremos usted y yo.`],
  ["Disfrute en silencio. Hasta que no pueda más.", `P (amor): Gracias por no decirlo.
A (feliz): ¿Decir qué?
N: Han transcurrido cuatro segundos.
A (celebrar, risa): ¡SE LO DIJE!`]],
  prac:{ txt:"Tape el «te lo dije».", btn:"Mantenga para callarse", casi:"Se le ha escapado un «ajá»." },
  ex:[["Tenía razón. ¿Qué hace?", ["Callarse","Callarse muy fuerte","Mandar un mensaje a su hermana"], 1, "Se oye desde la cocina, pero cuenta."],
  ["¿Qué significa «lo que tú digas»?", ["Que sí","Que no","Que esto sigue el jueves"], 2, "Traiga usted los apuntes."],
  ["¿Quién tiene razón en esta casa?", ["Yo","{O}","La que pide perdón antes"], 2, "Esa gana dos cosas: la razón y la cena."]],
  dip:"Maestra Zen del Te Lo Dije" },

{ id:"historia", tit:"Cómo escuchar una historia ya contada", nivel:"Nivel amor verdadero", lug:"salon", x:"gramofono", nom:"El gramófono",
  pasos:[
  ["Reconozca los primeros compases.", `P (feliz): ¿Le he contado lo del ascensor?
A (sorpresa): ¿Lo del ascensor?
X (picara): Once veces.`],
  ["No diga el final.", `P (explicar, feliz): Y entonces se abre la puerta…
A (tapa_boca, dolor): Mmm.
X (miedo): Aguante. Aguante.`],
  ["Haga las preguntas de siempre.", `A (sorpresa): ¿Y quién estaba dentro?
P (celebrar, risa): ¡Mi jefe! ¡Con la peluca al revés!`],
  ["Dele cuerda y deje que suene.", `E: 1
X (feliz): Cara B: lo del ascensor, versión larga.
A (amor): Esta es la buena.`],
  ["Ríase donde toca. Porque sigue teniendo gracia.", `P (risa, reir): ¡Al revés!
A (risa, reir2): ¡La peluca!
N: Duodécima vez. Mismo resultado.`]],
  prac:{ txt:"Dele cuerda con cariño.", btn:"Mantenga para escuchar", casi:"No diga «ya me lo has contado»." },
  ex:[["{O} empieza la historia de siempre. ¿Qué dice?", ["«Esa me la sé»","«¿Y qué pasó?»","El final"], 1, "Tres palabras que valen un viaje."],
  ["¿Cambia algo la duodécima vez?", ["No","El jefe es cada vez más alto","La peluca tiene ya más papel"], 1, "Ahora mide dos metros y lleva capa."],
  ["¿Cuál es su propia historia repetida?", ["No tengo","Pregúntele a {O}","Es que la mía es buena"], 1, "{O} se la sabe. Y siempre pregunta qué pasó."]],
  dip:"Oyente Honoraria de la Cara B" }
];
/* 0 · 1 · 2 · 3 aciertos: aquí nadie se va sin diploma */
const NOTAS = [
  { n:"Suspensa con honores", t:"El tribunal nunca había visto nada igual." },
  { n:"Aprobada por insistencia", t:"Ha habido debate. Ha ganado el cansancio." },
  { n:"Notable, con sospechas", t:"Demasiado bien para no haber copiado." },
  { n:"Matrícula de honor", t:"El tribunal se ha puesto de pie. Dos se han vuelto a sentar." }
];
const NUEVOS = { sem:12, ind:6 };     // los que había el 26 dic; los de después van detrás en la numeración para que los diplomas ya sacados no cambien de número
const IND = ["Lo he visto y he pensado en ti", "Sin prisa, pero hoy", "Hay examen y pienso preguntarte", "Es para una amiga", "No es por nada", "Con todo mi amor y un poco de rencor"];
window.TUTO = { NUEVOS, SEMANALES, INDIRECTAS, NOTAS, IND, todos:[...SEMANALES.slice(0,NUEVOS.sem), ...INDIRECTAS.slice(0,NUEVOS.ind), ...SEMANALES.slice(NUEVOS.sem), ...INDIRECTAS.slice(NUEVOS.ind)] };
})();
