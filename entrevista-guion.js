/* =====================================================================
   Vachi · 💼 Entrevista para novia del mes — 2/3: el guion
   J = jefa de Recursos Humanos · C = candidata. Cada trozo son líneas
   separadas por "|" con el formato de aventura-director.js.
   Pregunta: { id, tema (en el acta), area (para el cargo), p, ops:[
     [ lo que contesta, cómo lo actúa, qué pasa después, cláusula ] ] }
   Ojo: este archivo es público (GitHub Pages). Aquí solo van bromas que
   valen para cualquier pareja; lo vuestro se escribe dentro de la app.
   ===================================================================== */
(function(){
"use strict";
const A = window.AV_; if(!A || !A.NM) return;

const PREG = [
 { id:"pies", tema:"Pies fríos", area:"Calefacción de Pies", p:"¿Qué experiencia tiene calentando pies fríos?", ops:[
   ["Dos inviernos en primera línea. Y sin guantes.","decidida, nmexplica","J (sorpresa, nmecha): ¿Sin guantes? Eso ya no lo hace nadie.","Calentará los pies de la empresa sin gritar al primer contacto."],
   ["Ninguna. Yo soy la de los pies fríos.","picara, nmexplica","J (enfado, nmbrazos): O sea, que viene usted buscando estufa.|C (feliz): Con contrato, si puede ser.","Podrá apoyar los pies helados en la empresa avisando con tres segundos."],
   ["Tengo un máster en calcetines.","decidida, senalar","J (pensar, nmecha): ¿Homologado?|C (miedo, nmnervios): De lana.","Aportará sus propios calcetines, a ser posible iguales."]] },
 { id:"hueco", tema:"El hueco del currículum", area:"Besos Atrasados", p:"Explíqueme este hueco sin besos en su currículum.", ops:[
   ["Estaba resfriada. Fueron los tres días más largos de mi vida.","triste, nmexplica","J (triste): Me consta. Yo estaba al otro lado de la puerta con la sopa.","Recuperará los besos perdidos por enfermedad, con intereses."],
   ["Es un error de imprenta. Ahí había besos.","miedo, nmnervios","J (pensar, nmescribe): Lo mandaré al laboratorio.|N: No hay laboratorio.","Todo beso deberá quedar registrado, aunque sea en la mejilla."],
   ["Puedo rellenarlo ahora mismo, si quiere.","picara, nmecha","FX: corazones|J (sorpresa): Esto es una entrevista seria.|J (amor): Luego.","Rellenará los huecos sin besos en cuanto se detecten."]] },
 { id:"cinco", tema:"Dentro de cinco años", area:"Planes a Largo Plazo", p:"¿Dónde se ve dentro de cinco años?", ops:[
   ["Ahí. En su silla.","decidida, senalar","FX: temblor|J (miedo, nmnervios): La silla es de la empresa.|C (picara): La empresa es de las dos.","No aspirará a la silla de la jefa. El regazo es negociable."],
   ["En el sofá, con usted, sin haber elegido serie todavía.","feliz, nmexplica","J (risa, reir): Por fin una candidata realista.","La elección de serie no superará los cuarenta minutos."],
   ["En una casa con jardín y demasiadas plantas.","amor, nmexplica","J (amor, nmecha): ¿Cuántas son demasiadas?|C (picara): Una menos de las que querré.","Se autoriza una planta más. La última. De verdad."]] },
 { id:"defecto", tema:"Mayor defecto", area:"Autocrítica", p:"Dígame su mayor defecto. Y no me diga que es perfeccionista.", ops:[
   ["Soy perfeccionista.","decidida, nmexplica","J (enfado, nmbrazos): …|C (miedo, nmnervios): Era una prueba, ¿verdad?|J (enfado): Siempre es una prueba.","Se le permite tener defectos, pero no ese."],
   ["Quiero demasiado. También sus patatas.","picara, nmexplica","J (sorpresa, nmmesa): ¡Dijo usted que no quería patatas!","Si dice que no quiere patatas, se pedirán dos raciones."],
   ["Empiezo las historias por el final y luego no sé volver.","pensar, nmexplica","J (pensar): ¿Y cómo empezó lo nuestro?|C (amor): Aquí. En esta silla. Ahora le cuento el resto.","Contará las historias enteras, aunque sea desordenadas."]] },
 { id:"equipo", tema:"Trabajo en equipo", area:"Muebles y Convivencia", p:"¿Sabe trabajar en equipo? Póngame un ejemplo.", ops:[
   ["Monté un mueble con mi pareja y seguimos juntas.","decidida, nmexplica","J (sorpresa, nmecha): ¿Sobraron tornillos?|C (miedo, nmnervios): Once.","Los tornillos sobrantes se guardarán y no se hablará de ellos."],
   ["Sí. Yo digo «tú puedes» y la otra puede.","feliz, celebrar","J (pensar, nmescribe): Liderazgo.","Animará desde el sofá con un volumen razonable."],
   ["Doblamos una sábana bajera. No hubo heridos.","decidida, senalar","FX: brillo|J (sorpresa, celebrar): ¡Eso es imposible!","Queda nombrada responsable de la sábana bajera."]] },
 { id:"daigual", tema:"El protocolo «da igual»", area:"Gestión de Crisis", p:"Su novia le dice «da igual». ¿Cuál es el protocolo?", ops:[
   ["Evacuar el edificio.","miedo, nmnervios","FX: temblor|J (decidida, nmescribe): Con calma y sin ascensor. Correcto.","Ante un «da igual», mantendrá la calma y buscará la salida."],
   ["No da igual. Nunca ha dado igual.","decidida, nmexplica","J (feliz, celebrar): ¡La primera que acierta!|C (sorpresa): ¿Cuántas se han presentado?|J (picara): Una.","Reconocerá un «da igual» a cien metros."],
   ["Llevarle algo de comer y esperar a una distancia prudente.","pensar, nmexplica","J (amor, nmescribe): ¿Dulce o salado?|C (decidida): Las dos cosas. No soy una novata.","En caso de duda, comida. En caso de mucha duda, dos comidas."]] },
 { id:"idiomas", tema:"Idiomas", area:"Traducción de Silencios", p:"¿Qué idiomas habla?", ops:[
   ["Español, inglés y «mmm» de recién levantada.","sueno, nmexplica","J (pensar): Diga algo en el último.|C (sueno): Mmm.|J (sorpresa): Qué acento más bueno.","Se aceptará «mmm» como respuesta hasta las diez de la mañana."],
   ["Silencio. Nivel medio.","pensar, nmbrazos","J (picara, nmbrazos): …|C (miedo): …|C (feliz): ¿Que cierre la ventana?|J (sorpresa): Impresionante.","Interpretará los silencios de la empresa y acertará a veces."],
   ["El idioma del amor.","picara, nmecha","J (enfado, nmescribe): Eso lo ponen todas.|C (picara): Lo mío es con acento.","Hablará el idioma del amor también antes del café."]] },
 { id:"referencias", tema:"Referencias", area:"Relaciones Públicas", p:"¿Puede darme referencias de su último puesto?", ops:[
   ["Llame a mi madre. Resérvese la tarde.","risa, nmexplica","J (miedo, nmnervios): Ya me llamó ella a mí.","La madre de la trabajadora podrá opinar. Va a hacerlo igual."],
   ["Mi última jefa fue usted. El mes pasado.","picara, senalar","J (sorpresa, nmecha): Ya decía yo que me sonaba esa cara.","Se reconoce la antigüedad desde el primer beso."],
   ["La planta del salón. Sigue viva.","decidida, senalar","FX: brillo|J (sorpresa, celebrar): ¿La del salón? ¡Si era de plástico!|C (decidida): Y mire qué lozana.","Regará las plantas, incluidas las de plástico."]] },
 { id:"motivo", tema:"Motivación", area:"Compañía Permanente", p:"¿Por qué quiere este puesto?", ops:[
   ["Por el horario. Veinticuatro horas con usted.","amor, nmecha","FX: corazones|J (amor): Hay que fichar.|C (amor): Ficho con un beso.","Jornada de veinticuatro horas, con pausa para el bocadillo."],
   ["Por la comida. No le voy a mentir.","decidida, nmexplica","J (risa, reir): Se agradece la franqueza.","El puesto incluye dieta completa y algo de picar entre horas."],
   ["Porque ya tengo las llaves.","picara, nmexplica","J (sorpresa, nmecha): Eso explica cómo ha entrado.","Conservará las llaves. Y su mitad del armario."]] },
 { id:"croqueta", tema:"La última croqueta", area:"Reparto de Croquetas", p:"Queda una sola croqueta. ¿Qué hace?", ops:[
   ["La parto en dos. El trozo grande, para usted.","amor, nmexplica","J (amor, nmescribe): Apunto «trozo grande». Lo apunto dos veces.","La última croqueta se reparte. El trozo grande es de la empresa."],
   ["¿Qué croqueta?","miedo, nmnervios","J (enfado, nmecha): Tiene usted pan rallado en la pajarita.|C (miedo): Es caspa.|J (asco): Peor me lo pone.","Las croquetas estarán vigiladas por una cámara."],
   ["Defenderla con mi vida hasta que llegue la salsa.","decidida, celebrar","J (feliz, celebrar): ¡Honor! ¡Croqueta! ¡Salsa!","Protegerá la comida de la empresa frente a visitas y familiares."]] },
 { id:"informatica", tema:"Informática", area:"Corazones Digitales", p:"¿Qué nivel de informática tiene?", ops:[
   ["Mando corazones desde tres aplicaciones distintas.","feliz, nmexplica","J (pensar, nmescribe): ¿A la vez?|C (decidida): Una vez mandé cuatro.","Mandará al menos un corazón al día sin motivo aparente."],
   ["Apagar y encender. También en persona: se llama siesta.","sueno, nmexplica","J (feliz, nmescribe): Mantenimiento preventivo. Muy bien.","Se reiniciará con siesta cuando se quede colgada."],
   ["Avanzado. Sé dónde están todas las contraseñas.","decidida, senalar","J (feliz): ¿Dónde?|C (picara): En un papel.|J (pensar): ¿Y el papel?|C (miedo, nmnervios): …","Sabrá dónde está el papel."]] },
 { id:"presion", tema:"Trabajo bajo presión", area:"Abrazos de Alta Presión", p:"¿Trabaja bien bajo presión?", ops:[
   ["Si la presión es un abrazo, rindo el doble.","amor, nmecha","J (amor): Tomo nota.|J (picara): Y medidas.","La presión máxima permitida será la de un abrazo fuerte."],
   ["Una vez elegí la cena en menos de una hora.","decidida, nmexplica","J (sorpresa, nmecha): ¿Sin decir «lo que tú quieras»?|C (decidida): Lo dije solo dos veces.","Propondrá cena. «Lo que tú quieras» no es una cena."],
   ["Cerré una maleta sentándome encima.","decidida, saltar","FX: temblor|J (feliz, nmescribe): ¿Y se abrió?|C (miedo): En el aeropuerto.","Será la encargada oficial de sentarse en las maletas."]] },
 { id:"viajar", tema:"Disponibilidad para viajar", area:"Expediciones", p:"¿Tiene disponibilidad para viajar?", ops:[
   ["Total. La maleta sigue hecha del viaje anterior.","picara, nmexplica","J (pensar, nmecha): ¿Y eso que huele?|C (miedo, nmnervios): Recuerdos.","Deshará la maleta antes de que caduque."],
   ["Hasta el fin del mundo. ¿Hay desayuno incluido?","feliz, nmecha","J (feliz, nmescribe): Bufé.|C (risa, celebrar): ¡Contráteme!","Seguirá a la empresa al fin del mundo si hay bufé."],
   ["Sí, pero la ventanilla es mía.","decidida, nmbrazos","J (enfado, nmmesa): La ventanilla es de la empresa.|C (picara): A la ida, suya. A la vuelta, mía.|J (pensar): Qué buena es.","Ventanilla alterna: ida para una, vuelta para la otra."]] },
 { id:"talento", tema:"Talento oculto", area:"Artes Escénicas", p:"¿Tiene algún talento oculto?", ops:[
   ["Este.","risa, bailar","ACTO: C=bailar|FX: confeti|J (sorpresa): ¿Lo tiene en más tallas?","Bailará en la cocina cuando la situación lo requiera."],
   ["Encuentro a la primera el lado frío de la almohada.","decidida, nmexplica","J (amor, nmecha): ¿Lo comparte?|C (picara): Depende del sueldo.","El lado frío de la almohada será de uso compartido."],
   ["Sé qué hay en la nevera sin abrirla.","pensar, nmexplica","J (picara, nmbrazos): ¿Qué hay?|C (decidida): Medio limón.|J (sorpresa, nmmesa): ¡Siempre hay medio limón!","Velará por el medio limón, símbolo de esta casa."]] },
 { id:"vacaciones", tema:"Vacaciones", area:"Descanso Conjunto", p:"¿Cuántos días de vacaciones necesita?", ops:[
   ["Ninguno. Esto ya son vacaciones.","amor, nmecha","FX: corazones|J (amor): …|J (decidida, nmescribe): Perdón. Se me ha metido algo en el ojo. Un corazón.","No se conceden vacaciones de la relación. Tampoco se han pedido."],
   ["Los que sean, pero con usted.","feliz, nmexplica","J (feliz, nmescribe): Eso no son vacaciones, es un traslado.","Las vacaciones se disfrutarán en pareja y con crema solar."],
   ["Uno. Para echarla de menos.","triste, nmexplica","J (triste): ¿Un día entero?|C (amor): Media mañana.","Podrá echar de menos a la empresa media mañana al año."]] },
 { id:"logro", tema:"Mayor logro", area:"Grandes Hazañas", p:"¿De qué logro está más orgullosa?", ops:[
   ["De hacerla reír cuando no quería reírse.","picara, nmexplica","J (enfado, nmbrazos): A mí no me hace reír nadie.|C (picara, nmecha): …|J (risa, reir): ¡Pare!","Hará reír a la jefa como mínimo una vez al día."],
   ["De subir toda la compra en un solo viaje.","decidida, celebrar","J (sorpresa, nmecha): ¿Con la garrafa?|C (decidida): Con la garrafa.","La compra se sube en un viaje. El orgullo, en otro."],
   ["De haberla conocido. Lo demás fue papeleo.","amor, nmecha","FX: corazones|J (amor): Me lo pone usted muy difícil para ser imparcial.","Conocer a la jefa cuenta como mérito y desempata siempre."]] },
 { id:"electro", tema:"Si fuera un electrodoméstico", area:"Electrodomésticos", p:"Si fuera un electrodoméstico, ¿cuál sería?", ops:[
   ["La nevera. Siempre encendida y llena de sorpresas.","picara, nmexplica","J (pensar, nmescribe): Y con algo caducado al fondo.|C (miedo): Eso es del inquilino anterior.","Permanecerá encendida. Cerrar bien la puerta."],
   ["El microondas. Dos minutos y estoy contenta.","feliz, celebrar","J (feliz): ¿Y hace «ping»?|C (risa): Ping.","Hará «ping» cuando esté contenta."],
   ["La aspiradora. Me como todo lo que cae.","decidida, senalar","J (asco, nmecha): ¿También debajo del sofá?|C (picara): Ahí está lo mejor.","Regla de los cinco segundos, ampliable a diez."]] },
 { id:"serie", tema:"El capítulo prohibido", area:"Lealtad Televisiva", p:"¿Ha visto alguna vez un capítulo sin su pareja?", ops:[
   ["Jamás. Pregúntele al televisor.","miedo, nmnervios","J (enfado, nmecha): Ya hemos hablado con el televisor.|C (miedo): Quiero hablar con mi abogada.","No verá capítulos a escondidas. El televisor es testigo."],
   ["Uno. Y lo volví a ver haciéndome la sorprendida.","triste, nmexplica","J (sorpresa, nmmesa): ¡Sabía que ese «¡hala!» era falso!","Los «¡hala!» deberán ser auténticos."],
   ["Solo el resumen. El resumen no cuenta.","picara, nmbrazos","J (pensar, nmescribe): Consultaré la jurisprudencia.|N: La jurisprudencia es un cojín.","El «anteriormente en» se podrá ver sola."]] },
 { id:"tecnica", tema:"Técnica de besos", area:"Besos", p:"Describa su técnica de besos.", ops:[
   ["Frente, nariz y boca. Siempre en ese orden.","amor, nmexplica","J (pensar, nmescribe): ¿Y si hay prisa?|C (decidida): No hay prisa.","Orden oficial: frente, nariz y boca. Sin atajos."],
   ["Por la espalda y por sorpresa.","picara, nmecha","J (miedo, nmnervios): ¿Mientras friego?|C (picara): Sobre todo mientras friega.","Los besos por sorpresa no requieren cita previa."],
   ["Prefiero la prueba práctica.","picara, nmecha","FX: corazones|J (sorpresa): Tome asiento.|C (feliz): Ya estoy sentada.|J (amor): Más cerca.","Se harán pruebas prácticas de besos sin previo aviso."]] },
 { id:"preguntas", tema:"Preguntas para la empresa", area:"Preguntas Incómodas", p:"¿Tiene usted alguna pregunta para la empresa?", ops:[
   ["¿Se puede dormir en horario laboral?","sueno, nmexplica","J (feliz, nmescribe): Se recomienda.","Derecho a siesta, manta incluida."],
   ["¿Quién es la guapa de la foto de su mesa?","picara, nmecha","J (amor, nmnervios): …|J (amor): Es usted.","La jefa tendrá siempre una foto de la trabajadora en la mesa."],
   ["¿Cuándo empiezo?","feliz, celebrar","J (amor, nmecha): Empezó hace tiempo. Esto es para regularizarlo.","Fecha de inicio: el día que se conocieron."]] }
];

/* ================= Tipos de jefa ================= */
const JEFAS = {
 hielo:{ emo:"🧊", nom:"De hielo", hola:"J (enfado, nmbrazos): Siéntese.|C (miedo, nmnervios): Ya estoy sentada.|J (enfado): Pues siéntese más.",
   n:{ 1:["J (asco): Un uno. Por venir.","J (enfado): Un uno. Y porque no hay medios."], 2:["J (enfado): Un dos. He visto cosas peores. Pocas.","J (asco): Un dos. Me duele la mano de escribirlo."], 3:["J (decidida): Un tres. No se emocione.","J (enfado): Un tres. Eso, en mi idioma, es un piropo."], 4:["J (pensar): Un cuatro. No se lo diga a nadie.","J (decidida): Un cuatro. Se me ha escapado el boli.","J (enfado): Un cuatro. ¿Está contenta? No conteste."], 5:["J (enfado): Un cinco. No estoy llorando.","J (triste): Un cinco. Es la alergia.","J (enfado): Un cinco. Y deje de sonreír, que me contagia."] }, libre:["J (enfado, nmbrazos): Llevo treinta años en esto y nunca había oído esa respuesta.","J (decidida, nmescribe): Lo apunto. Con bolígrafo rojo.","J (enfado, nmecha): Repítalo. Más despacio. Mirándome a los ojos."],
   fin:"J (enfado, nmbrazos): Ya la llamaremos.|C (sorpresa): Pero si vivimos juntas.|J (enfado): Ya. La. Llamaremos." },
 amiga:{ emo:"🥰", nom:"Demasiado simpática", hola:"J (risa, celebrar): ¡Pasa, pasa! ¡Qué ilusión! ¿Quieres un café? ¿Dos cafés?|C (miedo, nmnervios): ¿Esto es la entrevista?|J (feliz): ¡Esto es una fiesta con preguntas!",
   n:{ 1:["J (triste): Un uno, pero con muchísimo cariño.","J (triste): Un uno. Lo siento más yo que tú."], 2:["J (feliz): ¡Un dos! ¡Es casi un tres!","J (feliz): ¡Un dos! ¡Como nosotras!"], 3:["J (feliz): ¡Un tres! ¡Vas genial, cielo!","J (risa): ¡Un tres! ¡Le pongo una carita sonriente!"], 4:["J (risa): ¡Un cuatro! ¡Que me la llevo a casa!","J (amor): ¡Un cuatro! ¡Voy a llamar a mi madre!","J (risa): ¡Un cuatro! ¿Se puede aplaudir? ¡Aplaudo!"], 5:["J (amor): ¡Un cinco! ¡Que alguien traiga una tarta!","J (risa): ¡Otro cinco! ¡Me quedo sin cincos!","J (amor): ¡Un cinco! ¡Con purpurina!"] }, libre:["J (risa, reir): ¡Me encanta! ¡No he entendido nada!","J (amor, nmecha): Ay. ¿Te puedo dar un abrazo? No sé si es legal.","J (feliz, celebrar): ¡Eso lo pongo en una taza!"],
   fin:"J (feliz, celebrar): ¡Te llamamos seguro!|C (feliz): ¿Cuándo?|J (triste, nmnervios): No sé decir adiós. ¿Y si te quedas a cenar?" },
 espia:{ emo:"🕵️", nom:"Desconfiada", hola:"J (picara, nmecha): Así que dice usted que es usted.|C (miedo, nmnervios): Sí.|J (picara): Eso diría alguien que no lo es.",
   n:{ 1:["J (enfado): Un uno. Y la estamos vigilando.","J (picara): Un uno. Sé que lo ha hecho a propósito."], 2:["J (pensar): Un dos. Demasiado casual.","J (enfado): Un dos. Esa planta la ha mirado raro."], 3:["J (picara): Un tres. Justo lo que quería que yo pusiera.","J (pensar): Un tres. Ni alto ni bajo. Muy lista."], 4:["J (pensar): Un cuatro. ¿Quién la envía?","J (picara): Un cuatro. Se lo doy para ver qué hace con él.","J (pensar): Un cuatro. Casi me convence. Casi."], 5:["J (sorpresa): Un cinco. Es demasiado perfecta. Sospechoso.","J (picara): Un cinco. O es mi novia o es muy buena actriz.","J (enfado): Un cinco. Voy a revisar si hay micrófonos."] }, libre:["J (picara, nmecha): Interesante. Eso mismo dijo la otra candidata. Que era usted.","J (pensar, nmescribe): Comprobaremos eso con el satélite.","J (enfado, nmmesa): ¿Quién le ha chivado la respuesta? ¿La planta?"],
   fin:"J (picara, nmecha): Puede irse. Por la puerta. Como si nada.|C (pensar): ¿Hay otra salida?|J (sorpresa, nmescribe): Pregunta por las salidas. Lo sabía." },
 coqueta:{ emo:"😏", nom:"Que disimula fatal", hola:"J (picara, nmecha): Vaya. Quiero decir: buenos días.|C (picara): Buenos días.|J (amor, nmnervios): Hace calor, ¿no? Será la calefacción. Que está apagada.",
   n:{ 1:["J (picara): Un uno. Tendrá que venir a revisión. Cada noche.","J (picara): Un uno. Pero qué bien le queda."], 2:["J (picara): Un dos. Podemos subirlo cenando.","J (amor): Un dos. De nota. De guapa, otra cosa."], 3:["J (amor): Un tres. El cuatro se lo doy en persona.","J (picara): Un tres. Acérquese, que no lo ve bien."], 4:["J (amor): Un cuatro. Me falta objetividad.","J (picara): Un cuatro. El punto que falta es por hacerme sudar.","J (amor): Un cuatro. ¿He dicho cuatro? No me mire así."], 5:["J (amor): Un cinco. ¿Tiene novia? Ah, sí. Yo.","J (amor): Un cinco. Y mi teléfono. Otra vez.","J (picara): Un cinco. No tengo números más altos."] }, libre:["J (amor, nmecha): Perdone, no la estaba escuchando. Le estaba mirando la pajarita.","J (picara, nmescribe): Apunto «guapa». Digo, «apta».","J (amor, nmnervios): Se me ha caído el boli. Tres veces."],
   fin:"J (picara): Ya la llamaremos.|C (picara, nmecha): ¿Tiene mi número?|J (amor): Me lo sé de memoria." }
};

/* ================= Trozos comunes ================= */
const SALA = [
 "N: Planta tercera. Departamento de Recursos Humanos y Mimos.|C (miedo): Tranquila. El puesto ya es tuyo. Solo hay que ganarlo otra vez.|N: ¡Turno catorce!|C (sorpresa): ¡Yo! ¡Soy yo! Bueno, no hay nadie más.",
 "N: Llevaba esperando cuarenta minutos. Había llegado con treinta y nueve de adelanto.|C (pensar): ¿Y si hay otra candidata? ¿Y si es más guapa? ¿Y si es ella la jefa?|N: ¡Que pase la siguiente!|C (decidida): Voy. Pajarita recta, corazón torcido.",
 "N: Hoy se cubría un puesto muy delicado.|C (decidida): Experiencia: toda. Motivación: toda. Pantalones: planchados.|C (miedo): Por delante.|N: ¡Siguiente!"
];
const PASO = ["J (decidida): Siguiente pregunta.","J (pensar): Muy bien. Continuemos.","J (decidida): Vamos con lo importante.","J (picara): Ahora viene la difícil.","J (pensar): Aquí tengo otra duda.","J (decidida): Esto no lo pregunto a todas."];
const INCI = [
 { id:"robot", t:"ENTRA: robot|ROBOT (feliz): Café. Para. La. Jefa.|J (feliz): Gracias. Es el becario.|C (sorpresa): ¿Y cobra en besos?|ROBOT (triste): No. Me. Pagan.|SALE: robot" },
 { id:"gato", t:"ENTRA: gato|GATO (normal): Miau.|J (decidida): Es de Contabilidad. No le aguante la mirada.|C (miedo, nmnervios): Me la está aguantando él.|GATO (feliz): Miau.|J (sorpresa): Le ha caído bien. Eso no pasa nunca.|SALE: gato" },
 { id:"madre", t:"FX: brillo|N: Sonó el teléfono de la mesa.|J (decidida, nmexplica): Recursos Humanos. No. Sí. No, mamá, estoy en una reunión.|J (triste): Que si la candidata está comiendo bien.|C (feliz): Dígale que sí. Y que gracias por los táperes." },
 { id:"luz", t:"@oscuro|FX: flash|J (picara, nmecha): Aquí las preguntas las hago yo.|C (miedo, nmnervios): Siempre las ha hecho usted.|J (picara): Me lo habían recomendado en un curso.|@claro|J (decidida): Seguimos." },
 { id:"abuela", t:"ENTRA: abuela|SEÑORA (feliz): ¿Aquí es lo del dentista?|J (decidida): No, señora. Aquí es lo del amor.|SEÑORA (feliz): Ah. Eso duele más. Contrátela, mujer, que hace buena pareja con usted.|SALE: abuela|J (sorpresa, nmescribe): Lo pongo como carta de recomendación." }
];
const RETOS = {
 abrazo:{ tit:"Prueba práctica: el abrazo", ayuda:"Mantén pulsado y suelta justo a los 5 segundos. Sin reloj.", tema:"Abrazo de cinco segundos",
   antes:"J (decidida): Prueba práctica. Un abrazo de cinco segundos exactos. Ni uno más.|C (feliz): ¿Y si me paso?|J (picara): Constará en acta.",
   bien:"J (amor, abrazar): Cinco segundos clavados. ¿Es usted un reloj suizo?|C (amor, abrazar): Soy su novia.", medio:"J (feliz, abrazar): Casi. La falta de precisión se compensa con ganas.", mal:"J (sorpresa, abrazar): Eso no son cinco segundos.|C (picara): Es que con usted pierdo la noción del tiempo.",
   cl:["Los abrazos durarán cinco segundos exactos. La trabajadora ya sabe.","Los abrazos durarán cinco segundos, más o menos.","Los abrazos durarán lo que ella diga. Contar no es lo suyo."] },
 croqueta:{ tit:"Prueba práctica: la croqueta", ayuda:"Pulsa para acercarte cuando la jefa escriba. Suelta cuando te mire.", tema:"Robo de croqueta",
   antes:"OBJETO: nmcroqueta|J (decidida): En esta mesa hay una croqueta. Es mía. Voy a escribir un momento sin mirar.|C (picara): ¿Es una prueba?|J (enfado, nmescribe): No sé de qué me habla.",
   bien:"C (picara): Mmm.|J (sorpresa, nmmesa): ¡No está! ¡La croqueta no está!|J (feliz): Iniciativa. Me gusta.", medio:"C (miedo): Solo la estaba mirando.|J (picara): Con los dedos.", mal:"J (enfado, nmmesa): ¡Manos arriba! ¡Y la bechamel donde yo la vea!|C (triste): Tenía hambre. Y sueños.",
   cl:["Roba croquetas con talento. Se la contrata para que esté de nuestro lado.","Se le permite mirar las croquetas de cerca.","No podrá quedarse a solas con una croqueta."] }
};
/* rango según la nota media (1 a 5) */
const RANGO = [[0,["Becaria","Novia en prácticas"]],[2.2,["Auxiliar","Técnica"]],[3.2,["Responsable","Novia sénior"]],[4,["Jefa de Equipo","Subdirectora"]],[4.6,["Directora General","Presidenta Vitalicia"]]];
const PEQUE = ["La letra pequeña se leerá en voz alta y en la cama.","Este contrato se renueva cada mes, aunque no haya más candidatas.","En caso de duda, tiene razón la que haya dormido menos.","El despido no está contemplado. La siesta, sí.","Cualquier reclamación se presentará con un beso previo."];

Object.assign(A.NM, { PREG, JEFAS, SALA, PASO, INCI, RETOS, RANGO, PEQUE });
})();
