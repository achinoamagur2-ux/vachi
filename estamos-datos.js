/* =====================================================================
   Vachi · Cómo estamos · lo que se pregunta (31 dic)
   Bancos de emociones, causas, escalas que rotan, preguntas de
   seguimiento, cierre del día y experimentos. Aquí solo hay textos y
   reglas: las pantallas están en estamos.js y el análisis en estamos-mas.js.
   Reglas para tocarlo: las claves (primer valor) NO se cambian nunca, son
   lo que queda guardado; los textos sí. ${o} es el nombre de la otra.
   ===================================================================== */
window.ESD = (function(){
const D = {};
D.ENERGIA = [["🪫","Agotada"],["😮‍💨","Baja"],["🙂","Normal"],["💪","Con pilas"],["⚡","A tope"]];
D.ESTRES  = [["🧘","Nada"],["🌤️","Poco"],["😬","Algo"],["🌀","Mucho"],["🌋","Al tope"]];
D.SUENO = [["😫","Fatal"],["🥱","Mal"],["😐","Regular"],["😌","Bien"],["😴","Genial"]];
D.PAREJA = [["🌧️","Lejos"],["😕","Regular"],["🙂","Bien"],["🥰","Muy unidas"],["💞","De cine"]];

/* Emociones por zona del mapa: a = agradable, i = intensa. Zonas: ai, at (agradable tranquila), di, dt */
D.EMOS = [
 ["alegre","😄","Alegre","ai"],["ilusionada","🤩","Ilusionada","ai"],["orgullosa","🦁","Orgullosa","ai"],["enamorada","🥰","Enamorada","ai"],["divertida","😂","Divertida","ai"],["motivada","🚀","Motivada","ai"],["inspirada","💡","Inspirada","ai"],["valiente","🔥","Valiente","ai"],["sorprendida","😲","Sorprendida","ai"],
 ["tranquila","😌","Tranquila","at"],["agradecida","🙏","Agradecida","at"],["querida","🫶","Querida","at"],["segura","🏡","Segura","at"],["aliviada","😮‍💨","Aliviada","at"],["satisfecha","☺️","Satisfecha","at"],["conectada","🔗","Conectada","at"],["esperanzada","🌱","Esperanzada","at"],["presente","🪷","Presente","at"],
 ["ansiosa","😰","Ansiosa","di"],["abrumada","🌊","Abrumada","di"],["irritable","😤","Irritable","di"],["enfadada","😡","Enfadada","di"],["con_miedo","😨","Con miedo","di"],["frustrada","🧱","Frustrada","di"],["celosa","💢","Celosa","di"],["inquieta_e","🐝","Inquieta","di"],["avergonzada","🙈","Avergonzada","di"],["saturada","📢","Saturada de estímulos","di"],
 ["cansada","🥱","Cansada","dt"],["triste","😢","Triste","dt"],["sola","🫥","Sola","dt"],["nostalgica","🍂","Nostálgica","dt"],["aburrida","😑","Aburrida","dt"],["insegura","🫣","Insegura","dt"],["desanimada","🌧️","Desanimada","dt"],["culpable","🪨","Culpable","dt"],["decepcionada","💔","Decepcionada","dt"],["apagada","🕯️","Apagada","dt"],["bloqueada","🧊","Bloqueada","dt"]];
D.EMO = Object.fromEntries(D.EMOS.map(t=>[t[0],t]));
D.ZONA = { ai:"Con energía y a gusto", at:"En calma y a gusto", di:"Con tensión", dt:"Con poca energía" };

/* Lo que ha influido, por grupos. Las claves antiguas siguen dentro */
D.GRUPOS = [
 ["Cuerpo",[["sueno_bien","🛌","Dormí bien"],["sueno_mal","😴","Dormí mal"],["deporte","🏃‍♀️","Deporte"],["descanso","🛋️","Descanso"],["comida","🍝","Comida"],["regla","🩸","Regla"],["salud","🤒","Salud"]]],
 ["Día a día",[["trabajo","💼","Trabajo"],["estudio","📚","Estudio"],["casa","🧺","La casa"],["dinero","💶","Dinero"],["papeleo","🗂️","Papeleo"],["prisas","⏰","Prisas"],["logro","🏆","Un logro"],["pantallas","📱","Pantallas"]]],
 ["Gente",[["juntas","🫶","Tiempo juntas"],["cita","💞","Cita"],["discusion","🌧️","Discusión"],["familia","👨‍👩‍👧","Familia"],["amigas","🥂","Amigas"],["lejos","✈️","Echar de menos"],["ratosola","🌙","Tiempo para mí"]]],
 ["Alrededor",[["sol","☀️","Sol"],["gris","☔","Día gris"],["naturaleza","🌿","Naturaleza"],["ruido","🔊","Ruido"],["musica","🎧","Música"],["noticias","📰","Noticias"],["estres","😵‍💫","Estrés"]]]];
D.TAGS = D.GRUPOS.flatMap(g=>g[1]); D.TAG = Object.fromEntries(D.TAGS.map(t=>[t[0],t]));

D.CUERPO = [["cabeza","🤕","Dolor de cabeza"],["tripa","🫃","Tripa"],["espalda","🦴","Espalda"],["tension","🪨","Tensión"],["mandibula","😬","Mandíbula apretada"],["pecho","🫁","Opresión en el pecho"],["regla","🩸","Regla"],["resfriada","🤧","Resfriada"],["alergia","🌼","Alergia"],["hambre","🍽️","Hambre"],["inquieta","🦵","Inquieta"],["pesada","🧱","Pesada"],["en_forma","🏋️‍♀️","En forma"],["ligera","🪶","Ligera"],["mimosa","🧸","Necesito contacto"]];
D.CUE = Object.fromEntries(D.CUERPO.map(t=>[t[0],t])); D.CUE_BIEN = new Set(["en_forma","ligera","mimosa","hambre"]);
D.NECES = [["mimos","🫂","Mimos y abrazos"],["hablar","🗣️","Hablar un rato"],["escucha","👂","Que me escuches sin arreglarlo"],["espacio","🌙","Un poco de espacio"],["ayuda","🧺","Ayuda con las tareas"],["plan","🎈","Un plan juntas"],["calma","🕯️","Calma y silencio"],["animo","📣","Que me animes"],["comida","🍜","Que alguien cocine"],["paseo","🚶‍♀️","Salir a tomar el aire"],["risas","😂","Reírnos"],["dormir","🛌","Acostarnos pronto"],["nada","✅","Nada, estoy bien"]];
D.NEC = Object.fromEntries(D.NECES.map(t=>[t[0],t]));

/* Escalas que rotan (0 a 4). inv = cuanto más, peor */
D.ESCALAS = {
 foco:["🎯","Concentración","¿Cómo ha ido la concentración?",["Imposible","A ratos","Normal","Bien","Muy fina"]],
 carga:["🧠","Carga mental","¿Cuántas cosas llevas en la cabeza?",["Ninguna","Pocas","Unas cuantas","Muchas","Demasiadas"],1],
 calma:["🍃","Calma","¿Has tenido ratos de calma?",["Ninguno","Uno corto","Alguno","Varios","Casi todo el día"]],
 motiv:["🚀","Ganas","¿Qué ganas has tenido de hacer cosas?",["Cero","Pocas","Normales","Bastantes","Muchas"]],
 amable:["🤍","Trato conmigo","¿Cómo te has tratado hoy?",["Muy dura","Algo dura","Normal","Con cariño","Como a una amiga"]],
 social:["🫂","Compañía","¿Te has sentido acompañada?",["Nada","Poco","Algo","Bastante","Mucho"]],
 sentido:["🌟","Sentido","¿Has hecho algo que te importa?",["Nada","Poco","Algo","Bastante","Mucho"]],
 control:["🧭","Control","¿Has sentido que llevabas tú el día?",["Para nada","Poco","A medias","Bastante","Del todo"]] };
/* Escalas de pareja: una al día */
D.PAREJAS = {
 escuchada:["👂","Escuchada","¿Te has sentido escuchada por ${o}?",["Nada","Poco","Algo","Bastante","Mucho"]],
 reparto:["⚖️","Reparto","¿Cómo has visto hoy el reparto de la casa?",["Muy injusto","Algo injusto","Pasable","Justo","Muy justo"]],
 ratos:["⏳","Rato de calidad","¿Habéis tenido un rato para vosotras?",["Nada","Unos minutos","Un ratito","Un buen rato","Mucho"]],
 carino:["🤗","Cariño","¿Ha habido cariño hoy?",["Nada","Poco","Algo","Bastante","Mucho"]],
 risa:["😂","Risas","¿Os habéis reído juntas?",["Nada","Poco","Algo","Bastante","Mucho"]],
 equipo:["🤝","Equipo","¿Habéis funcionado como equipo?",["Nada","Poco","A medias","Bastante","Del todo"]],
 decir:["💬","Decirlo","¿Has podido decirle lo que pensabas?",["Nada","Poco","A medias","Casi todo","Todo"]] };

/* Cierre: cada día de la semana cambia de forma (0 = domingo) */
D.CIERRE = {
 1:["🧭","Intención de la semana","¿Qué te gustaría cuidar esta semana?",1,["Dormir mejor, ir con menos prisa…"]],
 2:["🙏","Tres cosas buenas de hoy","Pequeñas también valen",3,["Un café rico","Una llamada bonita","Terminar algo"]],
 3:["🔎","Lo que he aprendido","Algo que hoy has entendido de ti o de la vida",1,["Que necesito parar antes de…"]],
 4:["🙏","Tres cosas buenas de hoy","Pequeñas también valen",3,["Una canción","Un mensaje","Comer rico"]],
 5:["🏆","Tres cosas que he sacado adelante","Las invisibles también cuentan",3,["Contestar aquel correo","Poner una lavadora","Pedir ayuda"]],
 6:["📸","El momento del día","Si hoy fuera una foto, ¿cuál sería?",1,["Nosotras en el sofá con…"]],
 0:["🌙","Tres cosas buenas de la semana","Para cerrar la semana",3,["Un rato juntas","Un logro","Una risa"]] };

/* Preguntas abiertas. c = cuándo encaja: bien, mal, todo, findes, pareja */
D.PREGS = [
 ["¿Qué ha sido lo mejor de hoy, aunque sea pequeño?","todo"],["¿Qué te ha costado más hoy?","todo"],["¿De qué te sientes orgullosa esta semana?","todo"],["¿Qué te gustaría que ${o} supiera de tu día?","pareja"],["¿Qué te ha hecho reír hoy?","todo"],["¿Qué necesitas soltar antes de dormir?","mal"],["¿Qué harías mañana si todo saliera bien?","todo"],["¿Qué momento con ${o} recuerdas de esta semana?","pareja"],["¿Qué te da paz últimamente?","todo"],["¿Qué pequeña cosa te cuidaría mañana?","mal"],["¿Qué has aprendido de ti hoy?","todo"],["¿Qué te preocupa y qué parte depende de ti?","mal"],["¿A quién te gustaría dar las gracias?","bien"],["¿Qué canción describiría tu día?","todo"],
 ["Si hoy tuviera un título, ¿cuál sería?","todo"],["¿Qué le dirías a una amiga que hubiera tenido tu día?","mal"],["¿Qué has hecho hoy que hace un año te costaba?","bien"],["¿Qué has dejado para luego y por qué?","todo"],["¿En qué momento te has sentido más tú?","bien"],["¿Qué te ha drenado la energía?","mal"],["¿Qué te la ha devuelto?","todo"],["¿Qué límite has puesto o te habría gustado poner?","mal"],["¿Qué estás esperando con ganas?","bien"],["¿Qué emoción has escondido hoy?","mal"],["¿Cuándo te has sentido cuidada?","pareja"],["¿Qué detalle de ${o} te ha gustado esta semana?","pareja"],["¿Qué te gustaría repetir de hoy?","bien"],["¿Qué quitarías de mañana si pudieras?","mal"],["¿Con quién te apetece hablar pronto?","todo"],["¿Qué ha sido más fácil de lo que esperabas?","bien"],
 ["¿Qué pensamiento se ha repetido hoy?","mal"],["¿Es un hecho o una historia que te estás contando?","mal"],["¿Qué necesita tu cuerpo ahora mismo?","todo"],["¿Qué te ha sorprendido hoy?","todo"],["¿Qué te gustaría pedirle a ${o} y no le has pedido?","pareja"],["¿Qué has elegido tú hoy, de verdad?","todo"],["¿Qué has dicho que sí queriendo decir que no?","todo"],["¿Qué lugar te ha sentado bien?","bien"],["¿Qué te haría el finde más ligero?","finde"],["¿Qué plan tonto te apetece hacer con ${o}?","finde"],["¿Has descansado o solo has parado?","finde"],["¿Qué te gustaría recordar de hoy dentro de un año?","bien"],["¿Qué parte de hoy ya no puedes cambiar y puedes dejar ir?","mal"],["¿Qué ruido te sobra?","mal"],["¿Qué te ha enseñado un error reciente?","todo"],["¿Cómo sabrías que mañana ha ido bien?","todo"]];

/* Seguimiento: preguntas que nacen de lo de hoy, de ayer y de los últimos días.
   [clave, texto, opciones cortas (se guarda el número), permite escribir] */
D.SIG = {
 nec:["¿Tuviste lo que necesitabas ayer?",["Sí","A medias","No"],1],
 man:["¿Cómo ha ido lo que te propusiste ayer?",["Hecho","A medias","No tocaba"],0],
 exp:["Tu experimento: ¿lo has hecho hoy?",["Sí","No"],0],
 acu:["Lo que acordasteis en la reunión: ¿cómo va?",["Bien","A medias","Se nos olvida"],0],
 baja:["Ayer estabas mejor. ¿Qué ha pesado hoy?",["Algo concreto","Se ha ido juntando","No lo sé"],1],
 sube:["Hoy estás mejor que ayer. ¿Qué ha ayudado?",["Algo que hice","Alguien","El descanso","No lo sé"],1],
 noche:["Llevas varias noches regulares. ¿Qué te quita el sueño?",["Preocupaciones","Pantallas","Horarios","Ruido o calor","No lo sé"],1],
 cuerpo:["Llevas varios días con ${x}. ¿Cómo va?",["Mejor","Igual","Peor"],0],
 estres:["¿De dónde viene más el estrés?",["Trabajo o estudio","La casa","Gente","Mi cabeza","De todo"],1],
 ansia:["Con la ansiedad: ¿qué parte depende de ti hoy?",["Ninguna","Una pequeña","Bastante"],1],
 triste:["¿Qué te vendría mejor ahora?",["Compañía","Llorar un rato","Distraerme","Dormir"],1],
 enfado:["¿Qué hay debajo del enfado?",["Cansancio","Algo injusto","Me he sentido poco vista","No lo sé"],1],
 agobio:["De todo lo que tienes, ¿qué puede esperar?",["Casi todo","Alguna cosa","Nada"],1],
 lejos:["¿Qué os acercaría un poco?",["Hablarlo","Un rato tranquilo","Un abrazo","Dejar pasar la noche"],1],
 sola:["¿Con quién te gustaría hablar mañana?",["Con ${o}","Familia","Una amiga","Con nadie, está bien"],0],
 racha:["Llevas varios días a gusto. ¿Qué estás haciendo bien?",["Descansar","Moverme","Estar con gente","Ir con calma"],1],
 bloqueo:["Para desbloquearte, ¿cuál sería el primer paso de dos minutos?",["Lo tengo claro","Necesito ayuda para verlo"],1] };

/* Mañana, una cosa pequeña */
D.MANANA = [["andar","🚶‍♀️","Andar 10 minutos"],["agua","💧","Beber más agua"],["pronto","🛌","Acostarme antes"],["movil","📵","Un rato sin móvil"],["parar","☕","Una pausa de verdad"],["llamar","📞","Llamar a alguien"],["primero","🐸","Lo difícil, lo primero"],["rato","💞","Un rato con ${o}"],["orden","🧹","Ordenar 5 minutos"],["nadam","🌙","Nada, solo descansar"]];
D.MAN = Object.fromEntries(D.MANANA.map(t=>[t[0],t]));

/* Lo que cada una quiera seguir (se elige; por defecto, nada). Vive solo en su móvil */
D.SIGO = [["mover","🚶‍♀️","Moverme"],["fuera","🌳","Salir a la calle"],["agua","💧","Beber agua"],["medic","💊","Medicación"],["cafe","☕","Café por la tarde"],["alcohol","🍷","Alcohol"],["fumar","🚬","Fumar"],["siesta","😴","Siesta"],["leer","📖","Leer"],["crear","🎨","Algo creativo"],["medita","🧘","Meditar o respirar"],["sinmovil","📵","Noche sin pantallas"],["comer","🥗","Comer a mis horas"],["musicah","🎧","Música"],["amigash","🥂","Ver a alguien"],["listas","📝","Hacer mi lista del día"]];

/* Experimentos de 7 días */
D.EXPS = [["pronto","🛌","Acostarme 30 minutos antes"],["andar","🚶‍♀️","Andar 10 minutos al día"],["sinmovil","📵","La última media hora, sin móvil"],["fuera","🌳","Salir a la luz por la mañana"],["cafe","☕","Nada de café después de las 15:00"],["pausa","🍃","Una pausa de 5 minutos a media tarde"],["lista","📝","Escribir solo 3 cosas para el día"],["rato","💞","15 minutos juntas sin pantallas"],["gracias","💌","Decirle a ${o} algo que agradezco"],["ordenn","🧹","5 minutos de orden antes de dormir"]];

/* Bienestar de dos semanas: índice WHO-5 de la OMS */
D.WHO = ["Me he sentido alegre y de buen humor","Me he sentido tranquila y relajada","Me he sentido activa y con energía","Me he despertado fresca y descansada","Mi vida cotidiana ha estado llena de cosas que me interesan"];
D.WHO_OP = ["Nunca","De vez en cuando","Menos de la mitad del tiempo","Más de la mitad del tiempo","La mayor parte del tiempo","Todo el tiempo"];

/* Para ahora mismo, según el estado */
D.AHORA = {
 di:[["🫁","Respirar un minuto","Baja las pulsaciones. Lo hacemos juntas.","ESrespira()"],["🧊","Agua fría en las muñecas","Treinta segundos. Corta el bucle.",""],["📝","Sácalo de la cabeza","Escribe todo lo que te ronda, sin orden, y deja una sola cosa para mañana.",""]],
 dt:[["🌳","Cinco minutos de aire","Asómate o baja a la calle. Sin objetivo.",""],["🎧","Una canción que te guste","Entera y sin hacer nada más.",""],["🛋️","Permiso para parar","Hoy basta con lo mínimo. Mañana se sigue.",""]],
 at:[["📸","Guárdalo","Quédate un momento con lo que ha funcionado hoy.",""],["💌","Cuéntaselo a ${o}","Lo bueno compartido dura más.",""]],
 ai:[["🚀","Aprovecha el empujón","Haz ahora esa cosa pequeña que llevas días dejando.",""],["💃","Celébralo","Un baile en la cocina también cuenta.",""]] };
return D;
})();
