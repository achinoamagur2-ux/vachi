/* =====================================================================
   Vachi · 📖 Aventura a dos finales — 4/5: las historias
   · PATAGONIA: escrita entera a mano (5 capítulos, dos finales). Funciona
     sin internet y sin IA.
   · IDEAS: puntos de partida; los capítulos los escribe la IA del servidor
     con lo que habéis decidido.
   · COMODINES: capítulos de reserva por si la IA no contesta, para que una
     aventura empezada nunca se quede a medias.
   Ojo: este archivo es público (GitHub). Nada de vuestra vida privada aquí.
   ===================================================================== */
(function(){
"use strict";
const PATAGONIA = [
`TITULO: El mapa al revés
LUGAR: montaña | dia | viento
N: Patagonia. El último sitio del mundo antes de que el mundo se acabe.
VALE (feliz, andar): ¡Mira qué maravilla! ¿Has visto esas torres? Y tú querías ir a un centro comercial.
ACHI (decidida, andar, mapa): Shh. Estoy navegando. Según el mapa, el refugio está… detrás de esa montaña.
VALE (pensar, mirar): Llevas una hora diciendo «detrás de esa montaña».
ACHI (normal, mapa): Es que hay muchas montañas, Vale. No es culpa mía. Es culpa de las montañas.
OBJETO: mapa | Un mapa antiguo, comprado a un señor sin dientes que les aseguró: «Es buenísimo. Casi nunca miente».
VALE (sorpresa, senalar): Achi… lo tienes al revés.
ACHI (miedo): …
ACHI (picara): Lo sabía. Quería ver si estabas atenta.
FX: viento
N: El viento se levantó de golpe, como si alguien muy grande acabara de suspirar.
ENTRA: zorro
ZORRO (feliz): Buenas. ¿Eso es un mapa? ¿Es comestible?
DECIDE ACHI: Un zorro que habla mira tu mapa con mucho interés. ¿Qué haces?
A) Esconder el mapa detrás de la espalda
ACHI (enfado): Ni se te ocurra. Este mapa es mío. Lo leo mal, pero es mío.
ZORRO (enfado): Qué carácter. Pues os vais a perder con muchísima personalidad.
VALE (risa, reir): Me cae bien este zorro.
B) Preguntarle el camino al zorro
ACHI (decidida, agachada): Señor Zorro, ¿el refugio, por favor?
ZORRO (feliz): ¡Por fin alguien con educación! Seguid el río. Y si oís cantar al hielo… no le cantéis de vuelta.
VALE (miedo): ¿Cómo que «cantar al hielo»?
C) Dárselo. Total, lo leías al revés
ACHI (amor, senalar): Toma. Contigo tendrá una vida mejor.
ZORRO (feliz): ¡Ñam! Sabe a norte. Os debo una, humana del revés.
VALE (sorpresa): ¡Se ha comido Chile entero!
FIN
SALE: zorro
FX: rayo
LUGAR: montaña | atardecer | tormenta
MUSICA: tension
VALE (miedo, correr): ¡Corre! ¡Eso no es una nube, es una mudanza de nubes!
ACHI (miedo, correr): ¡Estoy corriendo! ¡Esta es mi cara de correr!
RETO: rapido | ¡El viento os arrastra! Toca rápido para agarraros a la roca
BIEN)
ACTO: Vale=tirar, Achi=tirar
VALE (decidida, tirar): ¡Te tengo! ¡No te suelto ni aunque me lo pidas!
ACHI (amor): No te lo voy a pedir.
MAL)
ACTO: Vale=caer, Achi=caer
N: Rodaron cuesta abajo con la elegancia de dos croquetas.
ACHI (dolor): ¿Estás bien?
VALE (risa): He perdido la dignidad, pero tengo las dos piernas.
FIN
LUGAR: bosque | noche | lluvia
N: Cuando pudieron mirar alrededor, el camino había desaparecido. Y era de noche.
ACHI (miedo, linterna): Vale. Digo, Vale, vale. No pasa nada.
DECIDE VALE: Achi está nerviosa y lo disimula fatal. ¿Qué haces?
A) Abrazarla sin decir nada
VALE (amor, abrazar): Ven aquí.
ACHI (amor, abrazar): …Vale. Ahora sí que no pasa nada.
FX: corazones
B) Contarle un chiste malísimo
VALE (picara): ¿Qué le dice un glaciar a otro? «Me dejas helado».
ACHI (enfado): Te voy a dejar aquí.
ACHI (risa, reir): …es muy malo. Dime otro.
C) Fingir que tú también tienes miedo
VALE (miedo, miedo): Uy, qué susto, un árbol. Cógeme la mano, que yo sola no puedo.
ACHI (decidida): Tranquila. Yo te protejo. Quédate detrás de mí.
VALE (picara): Funciona siempre.
FIN
FX: brillo
N: Entonces las vieron. Tres cosas a la vez, porque la Patagonia no sabe hacer las cosas de una en una.
VALE (sorpresa, senalar): Una luz en una ventana.
ACHI (sorpresa, senalar): Una cueva que… ¿está cantando?
ZORRO (picara): Y yo, que pasaba por aquí. Conozco un atajo. Es peligrosísimo, os va a encantar.
SECRETO: La noche cae. ¿Hacia dónde vais?
A) A la ventana con luz
B) A la cueva que canta
C) Por el atajo del zorro`,

`TITULO: La brújula que no apunta al norte
SI A)
LUGAR: casa | noche | ninguno
PON: mesa
N: La luz era de una cabaña. Y la cabaña, de una señora que ya tenía tres tazas puestas en la mesa.
SEÑORA (feliz): Llegáis tarde. Se os enfría la once.
VALE (amor, sentada, empanada): Achi. Hay empanadas. No me preguntes nada más en toda la noche.
ACHI (pensar): Señora, ¿cómo sabía que éramos tres tazas?
SEÑORA (normal): Dos sois vosotras. La tercera es para quien os viene siguiendo.
FIN
SI B)
LUGAR: cueva | oscuro | polvo
N: La cueva cantaba bajito, como quien friega los platos creyendo que está sola.
ACHI (miedo, linterna): ¿Hola? ¿Se admiten turistas?
ENTRA: abuela
SEÑORA (feliz): Turistas no. Invitadas sí. Pasad, que os estaba calentando el agua.
VALE (sorpresa): ¿Vive usted aquí dentro?
SEÑORA (normal): Solo los días que canta el hielo. Alguien tiene que hacerle la segunda voz.
FIN
SI C)
LUGAR: bosque | noche | luciernagas
ENTRA: zorro
ZORRO (feliz, corre): ¡Por aquí! ¡Por aquí no! ¡Por aquí otra vez!
VALE (dolor, andar): Este atajo ha durado cuatro horas.
ZORRO (feliz): Sin mí habríais tardado tres.
ENTRA: abuela
SEÑORA (risa): Zorro, deja de pasear a la gente. Venid, chicas. Tengo fuego y tengo respuestas.
SALE: zorro
FIN
SI GIRO)
LUGAR: bosque | noche | tormenta
N: Una tiró hacia un lado. La otra, hacia el otro. Y el suelo, que odia las discusiones, se abrió.
FX: derrumbe
ACTO: Vale=caer, Achi=caer
LUGAR: cueva | oscuro | polvo
ACHI (dolor): ¿Hemos caído las dos en el mismo agujero?
VALE (feliz): Por lo menos en esto sí hemos coincidido.
ENTRA: abuela
SEÑORA (risa): ¡Dos semanas llevo esperando a que alguien caiga por ahí! Pasad, pasad. Cuidado con el escalón. Bueno, tarde.
FIN
MUSICA: misterio
PON: hoguera
ACTO: Vale=sentada, Achi=sentada
SEÑORA (triste): El viento está enfadado. ¿Lo habéis notado?
ACHI (sentada, dolor): Me ha tirado por una montaña, señora. Algo he notado.
SEÑORA (normal): Hace años, alguien partió en dos el Corazón del Glaciar. Desde entonces el hielo canta solo, y el viento busca la otra mitad.
OBJETO: gema | El Corazón del Glaciar: una piedra que late. Entera, hace que el viento duerma. Partida, no deja dormir a nadie.
VALE (decidida): ¿Y dónde están las mitades?
SEÑORA (picara): Una la guarda el Grande, arriba, en el hielo. La otra… eso os lo dirá esto.
OBJETO: brujula | Una brújula vieja. La aguja no señalaba el norte. Señalaba justo entre las dos.
DECIDE VALE: La brújula no apunta al norte: apunta a lo que más falta te hace. ¿Se lo dices a Achi?
A) Decírselo en voz alta
VALE (amor): Achi… me está señalando a ti.
ACHI (sorpresa): Será el imán de la nevera, que lo llevo en el bolsillo.
ACHI (amor): …A mí también me señala a ti.
FX: corazones
B) Guardarte el secreto con una sonrisa
VALE (picara): Funciona perfecta. No preguntes.
ACHI (pensar): Has puesto una cara. Esa cara es de algo.
VALE (feliz): De nada. Tú camina a mi lado y no nos perdemos.
C) Darle un golpecito, que estará rota
VALE (pensar): Toc, toc.
FX: brillo
SEÑORA (sorpresa): ¡No le des golpes, que es sensible!
N: La aguja dio tres vueltas, ofendida, y volvió a apuntar exactamente a Achi.
FIN
RETO: flechas | La señora os enseña el silbido que calma al viento. ¡Repítelo!
BIEN)
ACTO: Vale=bailar, Achi=bailar
FX: brillo
SEÑORA (feliz): ¡Eso es! Lo silbáis mejor que yo, y yo me lo inventé.
MAL)
FX: viento
SEÑORA (risa): Eso ha sido… un insulto. En idioma viento. Bastante gordo.
ACHI (miedo): ¿Se lo ha tomado mal?
SEÑORA (feliz): Fatal. Pero le habéis llamado la atención, que ya es algo.
FIN
LUGAR: montaña | amanecer | niebla
MUSICA: aventura
VALE (decidida, andar, brujula): Glaciar, allá vamos.
ACHI (sueno, andar): ¿No podía estar enfadado un viento que se levantara más tarde?
DECIDE ACHI: En el camino hay un huevo enorme, solo y calentito. ¿Qué haces?
A) Llevártelo abrigado en la bufanda
ACHI (amor, agachada, huevo): Hola, pequeñín. Soy Achi. Ahora eres mi problema.
VALE (sorpresa): ¿Eso se está MOVIENDO?
ACHI (feliz, huevo): Se llama Tortilla.
B) Taparlo con ramas y seguir
ACHI (triste, agachada): Que te encuentre tu mamá. Y que tu mamá sea pequeña.
N: Desde muy arriba, algo con alas miró a Achi y decidió que le caía bien.
C) Llamar a Vale, que ella sabe de bichos chilenos
VALE (pensar): Eso no es chileno. Eso no es ni de este siglo.
ACHI (miedo): ¿Lo dejamos?
VALE (miedo): Lo dejamos. Despacito. Sin mirarlo a los ojos que no tiene.
FIN
VALE (sorpresa, mirar): Ahí está el hielo. Y hay tres formas de llegar. Ninguna me gusta.
SECRETO: ¿Cómo cruzáis hasta el glaciar?
A) Por el puente colgante que cruje
B) En la barca, entre los témpanos
C) Por el bosque, dando un rodeo`,

`TITULO: El Grande
SI A)
LUGAR: puente | dia | viento
ACHI (miedo, andar): No mires abajo. No mires abajo. He mirado abajo.
RETO: equilibrio | El puente se balancea. ¡Mantened el equilibrio!
BIEN)
VALE (decidida, andar): Un pie, luego el otro. Como en el pasillo de casa a las tres de la mañana.
ACHI (feliz): ¡Lo hemos cruzado! ¡Soy una cabra! ¡Soy una cabra preciosa!
MAL)
FX: temblor
ACTO: Vale=tirar, Achi=trepar
VALE (enfado, tirar): ¡Sube! ¡Que me quedo sin copiloto!
ACHI (dolor, trepar): ¡He perdido un guante! ¡Era mi guante favorito!
FIN
FIN
SI B)
LUGAR: mar | amanecer | niebla
VALE (decidida, remar): Rema a la derecha. ¡A la otra derecha!
ACHI (enfado, remar): ¡Remar en el mar es lo mío! ¡Esto es una sopa con piedras de hielo!
FX: agua
PINGÜINO (normal): Perdonad. ¿Vais al glaciar? ¿Me acercáis?
ACHI (sorpresa): ¿No sabes nadar?
PINGÜINO (feliz): Claro que sé. Pero hoy es mi día libre.
SALE: pinguino
FIN
SI C)
LUGAR: bosque | dia | hojas
VALE (feliz, andar): ¿Ves? Un paseo tranquilo.
ENTRA: puma
PUMA (normal): Buenos días.
ACTO: Vale=miedo, Achi=miedo
ACHI (miedo): Buenos… buenos días, señor puma.
PUMA (feliz): Señora. ¿Habéis visto un huevo? No es mío, pero me preocupa.
VALE (miedo): Qué… considerada.
SALE: puma
FIN
SI GIRO)
LUGAR: puente | dia | viento
VALE (enfado, senalar): ¡He dicho por aquí!
ACHI (enfado, senalar): ¡Y yo he dicho por allá!
FX: viento
N: El viento, harto, decidió por ellas. Las levantó como a dos calcetines.
ACTO: Vale=volar, Achi=volar
VALE (sorpresa, volar): ¡Esto no estaba en la lista de opciones!
ENTRA: condor
CÓNDOR (normal): Primera vez que vuelan, ¿verdad? Se les nota en los gritos.
FIN
LUGAR: glaciar | dia | nieve
N: El glaciar era azul por dentro. Y cantaba. Una sola nota, larguísima, como si esperara respuesta.
ACHI (sorpresa, mirar): Es la cosa más bonita que he visto.
VALE (picara): ¿Perdona?
ACHI (picara): La segunda. La segunda cosa más bonita.
FX: temblor
VALE (miedo): ¿Eso has sido tú?
ACHI (miedo): Ojalá.
ENTRA: yeti
MUSICA: tension
N: Era el Grande. Y era grande de una forma muy poco razonable.
EL GRANDE (enfado): ¿QUIÉN. PISA. MI. TECHO?
DECIDE VALE: El Grande te mira fijamente. Dices…
A) «Perdón. Nos hemos quitado los zapatos en espíritu»
VALE (miedo, saludar): Perdón. Es un techo precioso. Muy bien mantenido.
EL GRANDE (sorpresa): …¿De verdad? Lo barro los jueves.
B) «Señor, usted lo que necesita es un abrazo»
VALE (decidida, senalar): Usted lo que tiene es mucho frío y muy pocos abrazos.
EL GRANDE (triste): …¿Cómo lo sabes?
ACHI (sorpresa): ¿CÓMO LO SABES?
C) «Achi, esto te toca a ti»
VALE (picara, senalar): Mi abogada responderá por mí.
ACHI (sorpresa): ¡¿Qué?!
EL GRANDE (normal): Buenas tardes, abogada.
FIN
RETO: ritmo | El Grande golpea el suelo. ¡Salta justo a tiempo!
BIEN)
ACTO: Vale=saltar, Achi=saltar
EL GRANDE (feliz): ¡JA! ¡Nadie había saltado conmigo desde hace trescientos años!
MAL)
ACTO: Vale=caer, Achi=caer
EL GRANDE (triste): Ay. Perdón. No controlo. Por eso no me invitan a cumpleaños.
FIN
MUSICA: ternura
EL GRANDE (triste): Yo guardo media piedra. La otra media se la llevó mi mejor amigo cuando nos enfadamos. Ya no recuerdo por qué fue.
OBJETO: gema | Media piedra azul. Latía despacio, como un corazón que se ha quedado esperando.
DECIDE ACHI: El Grande está a punto de llorar hielo. ¿Qué haces?
A) Sentarte a su lado, en silencio
ACHI (triste, sentada): …
EL GRANDE (feliz): Se te da muy bien no decir nada. Es dificilísimo.
B) Contarle cómo hacéis las paces vosotras
ACHI (amor): Nosotras también discutimos. Luego una hace té, y la otra finge que no estaba esperando ese té.
VALE (sorpresa): ¡Sabía que lo hacías a propósito!
EL GRANDE (feliz): Té. Apunto. Té.
C) Prometerle que encontraréis a su amigo
ACHI (decidida, senalar): Lo vamos a encontrar. Te lo prometo.
VALE (sorpresa): ¿Lo prometemos? Vale. Lo prometemos.
EL GRANDE (feliz): Nadie me había prometido nada tan rápido.
FIN
EL GRANDE (normal): La otra mitad está debajo. En lo más hondo del hielo. Y no está sola.
SECRETO: ¿Cómo bajáis al corazón del glaciar?
A) Le pedís al Grande que venga con vosotras
B) Bajáis solas y en silencio
C) Bajáis cantando la nota del hielo`,

`TITULO: Debajo del hielo
SI A)
LUGAR: cueva | oscuro | nieve
ENTRA: yeti
EL GRANDE (miedo): No me gusta la oscuridad. No se lo digáis a nadie.
VALE (amor): Dame la mano. Bueno. Dame el dedo.
SALE: yeti
N: El túnel se estrechó. El Grande no cabía. «Os espero aquí», dijo. «Contad en voz alta, para que os oiga».
FIN
SI B)
LUGAR: cueva | oscuro | nieve
ACHI (picara, andar, linterna): Bajamos en silencio. Como ninjas.
FX: humo
ACHI (dolor): He pisado algo. Era yo.
VALE (risa, reir): Qué ninja.
FIN
SI C)
LUGAR: cueva | oscuro | luciernagas
ACTO: Vale=bailar, Achi=bailar
N: Cantaron la nota del hielo. El hielo se quedó callado de la emoción. Y, luego, les contestó.
FX: brillo
VALE (amor): Nos está haciendo la segunda voz.
FIN
SI GIRO)
LUGAR: cueva | oscuro | polvo
ACHI (enfado): ¡Que en silencio!
VALE (enfado): ¡QUE CANTANDO!
FX: derrumbe
N: Gritar «en silencio» dentro de un glaciar es, técnicamente, un error.
ACTO: Vale=caer, Achi=caer
ACHI (dolor): Ha sido culpa de las dos.
VALE (dolor): Sesenta-cuarenta.
FIN
FX: temblor
MUSICA: tension
N: Una pared de hielo cayó entre las dos. De pronto, cada una estaba en un lado.
VALE (miedo, empujar): ¡Achi! ¡¿Me oyes?!
ACHI (miedo, empujar): ¡Te oigo! ¡Te veo borrosa! ¡Estás guapa hasta borrosa!
DECIDE VALE: Estás sola. A tu lado hay una antorcha apagada y un hueco oscuro. ¿Qué haces?
A) Meterte por el hueco sin pensarlo
VALE (decidida, trepar): Si me lo pienso, no voy.
N: Se metió. Salió con el pelo lleno de escarcha y una cuerda en la mano.
VALE (feliz, cuerda): ¡He encontrado una cuerda! ¡Y un calcetín! ¡El calcetín no es nuestro!
B) Encender la antorcha y derretir el hielo
VALE (decidida, antorcha): Tranquila. Voy a derretir un glaciar.
FX: humo
N: No derritió el glaciar. Pero abrió una ventanita del tamaño de una mano.
C) Seguir hablando con Achi para que no tenga miedo
VALE (amor): Cuéntame algo. Lo que sea. No pares.
N: Y Achi contó. Y mientras contaba, ninguna de las dos se dio cuenta de que ya no temblaban.
FIN
DECIDE ACHI: En tu lado hay algo que respira. Despacio. Muy grande. ¿Qué haces?
A) Acercarte de puntillas
ACHI (miedo, andar): Hola, cosa que respira. Vengo en son de paz.
B) Silbar el silbido de la señora
ACHI (decidida): Fiuuu… fiu, fiu.
FX: viento
N: El aire se quedó quieto por primera vez en trescientos años.
C) Hacerte la muerta. Muy bien hecha
ACTO: Achi=caer
ACHI (sueno, caer): Estoy muerta. Llevo semanas así.
FIN
ENTRA: dragon
DRAGÓN (sueno): …¿Quién ha apagado la luz del todo?
ACHI (sorpresa): ¡Es un dragón! ¡Vale, es un DRAGÓN!
VALE (sorpresa): ¡¿Grande o pequeño?!
ACHI (miedo): ¡DRAGÓN!
DRAGÓN (triste): Yo soy el mejor amigo. El que se llevó la otra mitad. Llevo trescientos años ensayando cómo pedir perdón.
VALE (amor): …Ay. Son dos tontos que se echan de menos.
RETO: rapido | ¡Empujad el hielo desde los dos lados a la vez!
BIEN)
FX: explosion
ACTO: Vale=abrazar, Achi=abrazar
VALE (amor, abrazar): No vuelvas a estar al otro lado de nada.
ACHI (amor, abrazar): Trato hecho.
FX: corazones
MAL)
FX: humo
DRAGÓN (normal): Apartad. Llevo tres siglos sin estornudar.
FX: explosion
N: El dragón estornudó. Donde había una pared, ahora había un charco tibio y dos despeinadas.
ACHI (amor, abrazar): Hueles a barbacoa. Te he echado de menos.
FIN
OBJETO: gema | La segunda mitad. Cuando la acercaron a la primera, las dos empezaron a latir a la vez.
FX: temblor
DRAGÓN (miedo): El techo se cae. Hay tiempo para una sola cosa. Una.
SECRETO: El glaciar se rompe. ¿Qué hacéis?
A) Unir las dos mitades aquí y ahora
B) Correr a por el Grande para que lo hagan ellos
C) Salir volando a lomos del dragón`,

`TITULO: El corazón entero
SI A)
LUGAR: cueva | oscuro | ceniza
ACTO: Vale=llevar, Achi=llevar
VALE (decidida, gema): A la de tres.
ACHI (decidida): ¿A la de tres o después de tres?
FX: brillo
FIN
SI B)
LUGAR: cueva | oscuro | ceniza
ACHI (decidida, correr): ¡GRANDE! ¡Aquí hay alguien que lleva trescientos años ensayando!
ENTRA: yeti
EL GRANDE (sorpresa): …¿Tú?
FX: brillo
FIN
SI C)
LUGAR: montaña | amanecer | nieve
ACTO: Vale=volar, Achi=volar
VALE (risa, volar): ¡Estamos volando en un dragón! ¡Que alguien haga una foto!
ACHI (miedo, volar): ¡Yo tengo los ojos cerrados! ¡Descríbemelo!
FX: viento
FIN
SI GIRO)
LUGAR: cueva | oscuro | ceniza
VALE (senalar, enfado): ¡Por ahí!
ACHI (senalar, enfado): ¡Por AHÍ!
N: Señalaron a la vez. Hacia sitios distintos. El hielo, por no discutir, se rompió por los dos.
FX: derrumbe
FIN
LUGAR: glaciar | amanecer | nieve
ENTRA: yeti
ENTRA: dragon
MUSICA: ternura
EL GRANDE (triste): Has engordado.
DRAGÓN (feliz): Tú has encogido.
EL GRANDE (feliz): Te he echado de menos, lagartija.
DECIDE ACHI: Los dos se miran sin saber qué hacer. Tú…
A) Les juntas las manos
ACHI (decidida, empujar): Venga. Mano, garra. Garra, mano. Así.
DRAGÓN (feliz): Qué mandona. Me gusta.
B) Preguntas si alguien quiere té
ACHI (feliz, taza): ¿Té?
EL GRANDE (feliz): ¡TÉ! ¡Es lo del té! ¡Funciona!
C) Lloras tú más que ellos
ACHI (triste, llorar): Es que son tan grandes… y tan tontos…
VALE (amor): Ya está, ya está. Suéltalo.
FIN
RETO: ritmo | Encajad las dos mitades cuando latan a la vez
BIEN)
FX: brillo
N: Clac. Encajaron a la primera, como si nunca se hubieran separado.
MAL)
FX: flash
N: Al tercer intento, el dragón sugirió darle la vuelta a una. Clac.
ACHI (picara): Estaba al revés. No digáis nada.
FIN
DECIDE VALE: El viento se calma y te ofrece un deseo pequeño. ¿Qué pides?
A) Volver aquí algún día
VALE (feliz): Volver. Con mejor calzado.
B) Que nunca os falte camino que recorrer
VALE (amor): Que siempre nos quede algún sitio donde perdernos.
C) Un bocadillo
VALE (picara): Un bocadillo. Llevo tres capítulos sin comer.
FX: brillo
N: Y apareció. De jamón. El viento sabe escuchar.
FIN
SI ORO)
MUSICA: epica
FX: corazones
N: El hielo volvió a cantar. Pero esta vez a dos voces.
EL GRANDE (feliz): Habéis venido sin mapa, sin plan y sin guantes. Y aun así habéis ido juntas.
DRAGÓN (feliz): La piedra no estaba rota porque la partieran. Estaba rota porque cada uno tiraba hacia un lado.
ACHI (amor, abrazar): Nosotras tiramos hacia el mismo.
VALE (amor, abrazar): Casi siempre.
ACHI (risa): Casi siempre.
LUGAR: casa | atardecer | ninguno
MUSICA: ternura
N: Meses después, en una casa muy lejos del hielo, llegó una carta con olor a humo.
OBJETO: carta | «Queridas pequeñas: hemos puesto un puesto de té en el glaciar. Va fatal. Somos felicísimos. Volved».
VALE (feliz): ¿Reservo los vuelos?
ACHI (decidida, mapa): Yo llevo el mapa.
VALE (amor, besar): Llévalo. Contigo me pierdo donde quieras.
FX: confeti
FIN
SI PLATA)
MUSICA: alegre
N: El hielo volvió a cantar. Un poco desafinado, porque ellas dos seguían discutiendo la letra.
DRAGÓN (feliz): Sois el desastre más coordinado que he visto nunca.
EL GRANDE (feliz): No estáis de acuerdo en NADA. Y aquí estáis. Las dos.
VALE (picara): Es nuestro método.
ACHI (risa): No tenemos método.
VALE (risa, reir): Ese es el método.
LUGAR: casa | noche | ninguno
N: Volvieron a casa con frío en los pies, barro en el pelo y un ruidito dentro de la mochila.
ACHI (miedo): Vale. La mochila ha hecho «crac».
OBJETO: huevo | Alguien había metido un huevo ahí dentro. Con una nota: «Es solo un fin de semana. Gracias. — El dragón».
FX: humo
VALE (sorpresa): Achi… nos han dejado de canguros.
ACHI (amor): ¿Puede dormir con nosotras?
FX: explosion
VALE (risa): Ha dicho que sí. Y también que adiós, cortinas.
FX: confeti
FIN`
];

/* ---------- ideas para que las escriba la IA ---------- */
const IDEAS = [
  { id:"patagonia", emo:"🏔️", tit:"Perdidas en la Patagonia", sub:"Un mapa del revés, un zorro que habla y un glaciar que canta", traje:"montana", lug:"montana", hora:"atardecer", clima:"nieve", bicho:"zorro", mano:1, caps:5 },
  { id:"empanada", emo:"🕵️‍♀️", tit:"El robo de la Empanada de Oro", sub:"Dos detectives, una ciudad de noche y demasiados sospechosos", traje:"detective", lug:"ciudad", hora:"noche", clima:"lluvia", bicho:"gato", lugs:["ciudad","mansion","pueblo","mansion","ciudad"], premisa:"Vale y Achi son detectives privadas. Han robado la Empanada de Oro del museo la noche antes de su gran exposición. Todos los sospechosos mienten fatal." },
  { id:"piratas", emo:"🏴‍☠️", tit:"El tesoro del capitán llorón", sub:"Piratas, un loro chivato y una isla que cambia de sitio", traje:"pirata", lug:"mar", hora:"dia", clima:"ninguno", bicho:"capitan", lugs:["mar","playa","templo","cueva","mar"], premisa:"Vale es capitana pirata y Achi su timonel. Un capitán que llora por todo les vende el mapa de una isla que cambia de sitio cada noche. Su loro sabe la verdad y cobra por contarla." },
  { id:"espacio", emo:"🚀", tit:"Avería a tres galaxias de casa", sub:"Una nave rota, un robot dramático y un planeta que da besos", traje:"espacio", lug:"nave", hora:"noche", clima:"ninguno", bicho:"robot", lugs:["nave","planeta","cueva","planeta","nave"], premisa:"La nave de Vale y Achi se avería lejísimos de la Tierra. El robot de a bordo es muy dramático y se despide cada cinco minutos. El planeta de abajo parece vivo y ha empezado a dejarles regalos." },
  { id:"mansion", emo:"👻", tit:"La herencia de la tía Remedios", sub:"Una mansión, un fantasma celoso y una puerta que no estaba ayer", traje:"gala", lug:"mansion", hora:"noche", clima:"ninguno", bicho:"fantasma", lugs:["mansion","mansion","bosque","cueva","mansion"], premisa:"Vale y Achi heredan una mansión de una tía que no recuerdan tener. Para quedársela deben pasar allí una noche entera. El fantasma residente es celoso, coqueto y pésimo asustando." },
  { id:"atlantida", emo:"🐙", tit:"La ciudad que ronca bajo el mar", sub:"Un pulpo guía, burbujas y una puerta con tres cerraduras", traje:"buzo", lug:"submarino", hora:"dia", clima:"burbujas", bicho:"pulpo", lugs:["mar","submarino","submarino","templo","playa"], premisa:"Buceando, Vale y Achi oyen roncar al fondo del mar. Es una ciudad hundida que lleva mil años dormida. Un pulpo guía turístico sin turistas les pide que la despierten sin que se enfade." },
  { id:"desierto", emo:"🐫", tit:"El oasis que solo aparece si discutes", sub:"Arena, espejismos y una reina que perdió su corona", traje:"explorador", lug:"desierto", hora:"atardecer", clima:"polvo", bicho:"guanaco", lugs:["desierto","templo","cueva","desierto","templo"], premisa:"En pleno desierto, Vale y Achi descubren que el oasis solo aparece cuando discuten y se esfuma cuando se reconcilian. Dentro vive una reina antigua que necesita recuperar su corona." },
  { id:"casa", emo:"🏠", tit:"Encogidas en vuestra propia cocina", sub:"Medís tres centímetros y el gato del vecino tiene hambre", traje:"casa", lug:"casa", hora:"atardecer", clima:"ninguno", bicho:"gato", lugs:["casa","bosque","cueva","casa","casa"], premisa:"Vale y Achi despiertan midiendo tres centímetros en su propia cocina. La alfombra es un bosque, el desagüe una cueva, y el gato del vecino ha entrado por la ventana. Tienen que llegar a la nevera antes del anochecer." }
];

/* ---------- capítulos de reserva: valen para cualquier historia ---------- */
const COMODIN = {
  abre: i=>`TITULO: ${i.tit}
LUGAR: ${i.lug} | ${i.hora} | ${i.clima||"ninguno"}
N: ${(i.premisa||i.sub).replace(/\n/g," ").slice(0,250)}
VALE (sorpresa, mirar): Achi… dime que esto lo tenías planeado.
ACHI (picara): Totalmente. Desde hace unos siete segundos.
ENTRA: ${i.bicho}
${i.bicho.toUpperCase()} (normal): Vosotras dos. Os estaba esperando. Bueno, a otras dos. Pero me servís.
DECIDE VALE: Alguien muy raro dice que os estaba esperando. ¿Qué contestas?
A) «¿Y se paga bien?»
VALE (picara): Antes de nada: ¿esto se paga?
${i.bicho.toUpperCase()} (sorpresa): En gloria. Y en bocadillos.
B) «Achi, detrás de mí»
VALE (decidida): Quédate detrás de mí, Achi.
ACHI (amor): Qué guapa te pones cuando das órdenes.
FIN
FX: temblor
VALE (miedo, correr): ¡Primero corremos y luego preguntamos!
RETO: rapido | ¡Salid de aquí! Toca lo más rápido que puedas
BIEN)
ACHI (feliz, celebrar): ¡Qué velocidad! ¡Ni nos ha dado tiempo a tener miedo!
MAL)
ACTO: Vale=caer, Achi=caer
VALE (dolor): Hemos salido. Con los dientes, pero hemos salido.
FIN
OBJETO: llave | En el suelo había una llave. Tenía grabadas dos iniciales: una V y una A.
DECIDE ACHI: La llave está caliente y vibra. ¿Qué haces con ella?
A) Guardártela y no soltarla
ACHI (decidida, llave): Esto se viene conmigo.
B) Dársela a Vale
ACHI (amor): Guárdala tú, que contigo no se pierde nada.
VALE (amor, llave): La llevo pegada al corazón.
FIN
N: La llave tiró de ellas. Quería ir a alguna parte. O a tres.
SECRETO: ¿Hacia dónde seguís la llave?
A) Hacia el ruido raro
B) Hacia la luz
C) Hacia donde huele a comida`,
  medio: [ (i,l)=>`TITULO: La puerta que hacía preguntas
LUGAR: ${l}
SI GIRO)
FX: viento
N: Cada una tiró de la llave hacia un lado. La llave, ofendida, eligió un tercero.
ACTO: Vale=volar, Achi=volar
FIN
SI A)
N: El ruido raro resultó ser alguien intentando silbar. Muy mal.
FIN
SI B)
N: La luz las llevó hasta el sitio más inesperado de todos.
FIN
SI C)
VALE (feliz, andar): Mi nariz nunca se equivoca. Bueno, casi nunca.
FIN
PON: puerta
ACHI (sorpresa, senalar): Una puerta. Sola. En medio de nada.
VALE (pensar, pensar): ¿Llamamos?
FX: brillo
N: «Solo pasa quien sepa decir algo bonito de la otra», dijo la puerta. Porque la puerta hablaba. Claro.
DECIDE ACHI: La puerta espera. ¿Qué dices de Vale?
A) Algo muy romántico
ACHI (amor): Que cuando entra en un sitio, el sitio mejora.
FX: corazones
VALE (amor): …Me has pillado sin preparar.
B) Algo muy sincero
ACHI (picara): Que no hay nadie con quien me guste más perderme.
VALE (feliz): Pues hoy lo estás disfrutando muchísimo.
C) Algo muy absurdo
ACHI (risa): Que huele a sábado.
N: La puerta se lo pensó. «Lo acepto», dijo. «Yo también lo he notado».
FIN
RETO: flechas | La cerradura tiene música. ¡Repite la secuencia!
BIEN)
FX: brillo
VALE (feliz, celebrar): ¡Clic! ¡Somos unas ladronas elegantísimas!
MAL)
FX: humo
N: La cerradura estornudó y se abrió por pura pena.
FIN
DECIDE VALE: Al otro lado hay un regalo con tu nombre. ¿Lo abres?
A) Abrirlo ahora mismo
FX: confeti
VALE (sorpresa): ¡Es confeti! ¡Lo tengo hasta en las pestañas!
B) Guardarlo para abrirlo con Achi
VALE (amor): Lo abrimos juntas cuando salgamos de esta.
FIN
FX: temblor
ACHI (miedo): Algo viene. Algo grande. Y viene cantando.
SECRETO: Algo enorme se acerca cantando. ¿Qué hacéis?
A) Esconderos detrás de la puerta
B) Cantar con ello
C) Salir a su encuentro`,
  (i,l)=>`TITULO: El que cantaba
LUGAR: ${l}
SI A)
ACTO: Vale=agachada, Achi=agachada
ACHI (picara, agachada): Aquí no nos ve nadie.
FIN
SI B)
ACTO: Vale=bailar, Achi=bailar
VALE (feliz, bailar): ¡Lalalá! ¡No me sé la letra!
FIN
SI C)
VALE (decidida, andar): Buenas. Venimos a presentarnos.
FIN
SI GIRO)
N: Una se escondió. La otra salió cantando. Fue, objetivamente, el peor plan posible.
FIN
ENTRA: yeti
MONSTRUO (feliz): ¡Público! ¡Por fin! ¡Llevo años ensayando!
ACHI (sorpresa): ¿No nos vas a comer?
MONSTRUO (triste): Todo el mundo pregunta lo mismo. Nadie pregunta por el estribillo.
DECIDE VALE: El monstruo quiere que le digas la verdad sobre su canción.
A) Decirle que es preciosa
VALE (feliz): Es… potente. Se siente en los huesos.
MONSTRUO (feliz): ¡En los HUESOS! ¡Justo lo que buscaba!
B) Ofrecerte a hacerle los coros
VALE (decidida): Lo que te falta es un coro. Y tienes delante a dos coristas.
MONSTRUO (feliz): Creo que voy a llorar.
FIN
RETO: ritmo | ¡Marcad el ritmo del concierto!
BIEN)
ACTO: Vale=bailar, Achi=bailar
FX: confeti
MONSTRUO (feliz): ¡El mejor concierto de mi vida! ¡Y el primero!
MAL)
FX: temblor
MONSTRUO (feliz): No habéis dado ni una. ¡Ha sido vanguardista!
FIN
DECIDE ACHI: De agradecimiento, te ofrece una cosa de su mochila.
A) Una poción que brilla
ACHI (pensar, pocion): ¿Qué hace?
MONSTRUO (normal): Ni idea. A mí me puso los pies azules.
B) Un mapa que se dibuja solo
ACHI (feliz, mapa): ¡Mira, Vale! ¡Salimos nosotras! ¡Y nos ha sacado guapas!
FIN
MONSTRUO (normal): Lo que buscáis está al final. Pero el final tiene dos puertas. Siempre las tiene.
SECRETO: Antes de la última puerta, ¿qué hacéis?
A) Descansar un rato junto al fuego
B) Seguir ya, sin parar
C) Haceros una promesa` ],
  fin: (i,l)=>`TITULO: Las dos puertas
LUGAR: ${l}
SI A)
PON: hoguera
ACTO: Vale=sentada, Achi=sentada
VALE (amor, sentada): Pase lo que pase, este rato me lo quedo.
FIN
SI B)
ACHI (decidida, andar): Si paro, me lo pienso. Y si me lo pienso, no voy.
FIN
SI C)
VALE (amor): Prométeme que salimos juntas.
ACHI (amor): Prometido. Y si no, salimos discutiendo. Pero juntas.
FIN
SI GIRO)
N: No se pusieron de acuerdo ni en cómo llegar al final. Llegaron igual.
FIN
ENTRA: ${i.bicho}
${i.bicho.toUpperCase()} (feliz): ¡Habéis llegado! Tenía cero esperanzas. Enhorabuena.
DECIDE ACHI: Delante, dos puertas idénticas. ¿Cómo eliges?
A) A cara o cruz
ACHI (picara): Cara, izquierda. Cruz, también izquierda. Me gusta la izquierda.
B) Cerrando los ojos y escuchando
ACHI (sueno): Esa. La que suena a casa.
FIN
RETO: equilibrio | El suelo se inclina. ¡Mantened el equilibrio hasta la puerta!
BIEN)
VALE (feliz, celebrar): ¡Ni una gota derramada!
MAL)
ACTO: Vale=caer, Achi=caer
N: Entraron rodando. Pero entraron.
FIN
SI ORO)
MUSICA: epica
FX: brillo
OBJETO: gema | Al otro lado estaba lo que buscaban. Y solo se podía coger entre las dos.
VALE (amor, abrazar): Lo hemos hecho.
ACHI (amor, abrazar): Lo hemos hecho juntas, que es la parte difícil.
FX: corazones
LUGAR: casa | atardecer | ninguno
N: Y cuando por fin volvieron a casa, la casa les pareció el mejor lugar de toda la aventura.
VALE (amor, besar): ¿Repetimos mañana?
ACHI (feliz): Mañana. Pero desayunamos primero.
FX: confeti
FIN
SI PLATA)
MUSICA: alegre
FX: humo
N: La puerta daba… a su propia casa. Por el armario. Con alguien más dentro.
LUGAR: casa | noche | ninguno
ENTRA: ${i.bicho}
${i.bicho.toUpperCase()} (feliz): ¡Qué piso tan mono! ¿Cuál es mi habitación?
VALE (sorpresa): Achi. Nos ha seguido.
ACHI (risa, reir): Bueno… querías visitas.
VALE (risa): El tesoro era un compañero de piso. Fantástico.
FX: confeti
FIN`
};
function capituloReserva(idea, n, total){
  const l = (idea.lugs && idea.lugs[(n-1)%idea.lugs.length]) || idea.lug || "bosque";
  if(n===1) return COMODIN.abre({ hora:"dia", bicho:"zorro", sub:"", ...idea }); if(n>=total) return COMODIN.fin({ bicho:"zorro", ...idea }, l);
  return COMODIN.medio[(n-2)%COMODIN.medio.length]({ bicho:"zorro", ...idea }, l);
}
Object.assign(window.AV_, { PATAGONIA, IDEAS, capituloReserva });
})();
