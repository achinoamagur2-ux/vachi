# 🧊💕 Vachi
*La casa de Vale y Achi*

Nuestra nevera virtual: qué tenemos, qué falta, tareas de casa con puntitos, metas (citas y caprichos), ruleta de tareas, notitas de amor y nuestras frases legendarias.

Es una **PWA**: una web que se instala como app en iPhone y en Android, sin pasar por App Store ni Play Store.

## 1. Publicarla gratis con GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `vachi`) y sube todos estos archivos.
2. En el repo: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`** → Save.
3. En un minuto tendrás la dirección: `https://TU-USUARIO.github.io/vachi/`

## 2. Que las dos vean lo mismo (Firebase, gratis)

Sin este paso la app funciona, pero cada móvil guarda sus propios datos.

1. Entra en <https://console.firebase.google.com> → **Crear proyecto** (puedes desactivar Analytics).
2. **Compilación → Firestore Database → Crear base de datos** (modo producción, la ubicación más cercana).
3. En **Reglas**, pega esto y publica:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /hogares/{hogar} {
         allow read, write: if true;
       }
     }
   }
   ```
4. **Configuración del proyecto (⚙️) → Tus apps → Web (</>)** → registra la app y copia el bloque `firebaseConfig`.
5. Pégalo en `config.js` en lugar de `firebase: null`, y cambia `codigoHogar` por algo único y difícil de adivinar (funciona como la llave de su casa virtual).

> Con esas reglas, cualquiera que sepa el `codigoHogar` podría leer los datos. Para cerrarlos, usa la **llave de casa** (abajo).

### La llave de casa

`python3 publicar.py` crea dos cuentas (una por persona) con la misma llave, publica la app y espera a que cada una la escriba **una vez** en su móvil. Después te da las reglas nuevas, ya copiadas, y comprueba que nadie de fuera puede leer ni escribir.

- Para repetir solo el último paso o comprobar que sigue cerrado: `python3 publicar.py llave`
- La llave queda apuntada en `llave-de-casa.txt`, solo en tu ordenador. No la subas a GitHub.
- ¿Olvidada? Vuelve a ejecutar `publicar.py` y pide una nueva: no se pierde ningún dato.

## 3. Instalarla en el móvil

- **iPhone (Vale):** abrir el enlace en **Safari** → botón Compartir → **Añadir a pantalla de inicio**.
- **Android (Achi):** abrir el enlace en **Chrome** → menú ⋮ → **Instalar app** (o "Añadir a pantalla de inicio").

La primera vez, cada una elige "Soy Vale" o "Soy Achi" para que los puntos vayan a la persona correcta.

## 4. Notificaciones (llegan con la app cerrada)

`publicar.py` monta gratis un mini-servidor en Cloudflare (`push-worker.js`) y escribe su dirección en `config.js`.
Avisa de: «necesito amor», ánimo bajo y lo que necesita, peticiones de ayuda del horario, notitas,
modos y plan de la noche de cita, y cada martes a las 9:30 (hora del móvil) recuerda la noche de cita.

- **Android (Chrome):** abre Vachi → aviso «Activa las notificaciones» (o Más → 🔔) → Permitir.
- **iPhone (iOS 16.4 o más):** Safari → Compartir → «Añadir a pantalla de inicio» → abre Vachi DESDE EL ICONO → Soy Vale → 🔔 Activar → Permitir.
- En Más → 🔔 Notificaciones, si ya están activas, tocar manda una notificación de prueba.

## Qué tiene

- 🧊 **Nevera / Congelador / Despensa** con semáforo de caducidad (🟢 bien, 🟡 usar pronto, 🔴 caducado).
- 🛒 **Compras**: en la nevera, "Comprar" lo apunta sin sacarlo (aún queda) y "Se acabó" lo saca y lo pone en rojo en la lista, que va de la A a la Z; al volver del súper, "Guardar en la nevera" (+10 ⭐).
- ✅ **Tareas** diarias, semanales o de una vez, con puntos, afirmaciones positivas y confeti.
- ⚡ **Modo enfoque TDAH**: una sola tarea en pantalla y un temporizador de 15 min.
- 🎡 **Ruleta de tareas** que gira de verdad (con clic-clic y vibración) y decide quién hace qué.
- 🎯 **Metas**: juntan puntitos y los canjean por una cita, una peli, lo que quieran.
- 🔥 **Racha** de días seguidos y 🥚→🐣→🐱→🦄 **mascota** que crece con los puntos.
- 💌 **Notitas de amor** (+3 ⭐) y 😂 **frases graciosas**, con una frase al azar en el inicio.

## Publicar con el asistente

En vez de hacer los pasos 1 y 2 a mano, ejecuta `python3 publicar.py` (en Windows `py publicar.py`) en esta carpeta y te guía por todo.

## La nevera 3D

Al abrir la app aparece la nevera: toca una puerta para abrirla, arrastra para girarla y toca un producto para sacarlo, ver cuándo caduca, marcar "usé uno" o "se acabó". Las frutas y verduras van solas al cajón, y las bebidas, salsas y huevos a la puerta.

## Moverse por Vachi

- El botón atrás de Android (o deslizar desde el borde en el iPhone) vuelve a la pantalla anterior y cierra lo que esté abierto. Las secciones tienen también una flecha arriba.
- **Botón ＋** (abajo a la derecha, en toda la app): escribe o dicta «leche, huevos y lavar toallas» y cada cosa va a la compra, a tareas o a recordatorios, con «Deshacer».
- **Deslizar a la derecha:** una misión queda hecha; un producto de la nevera, se acabó. También con «Deshacer».
- **Dejar pulsado el icono (Android):** abre directamente la compra, el reloj de trabajo o el check-in.
- **Más** está ordenado por grupos y tiene un buscador que encuentra secciones y también vuestras cosas (nevera, compra, tareas, recetas, planes…).
- La app se guarda en el móvil y abre sin conexión. Las versiones nuevas entran solas y completas; si estás en mitad de algo, aparece el botón "Vachi se ha actualizado".
- Al añadir un archivo .js nuevo: ponerlo en index.html y en ARCHIVOS de publicar.py. Las huellas de sw.js las calcula publicar.py.

## Más secciones (botón "Más")

- 🎲 **Juegos de pareja**: "¿Cuánto me conoces?" (una responde sobre sí misma en secreto, la otra adivina y la primera dice si acertó), "¿Quién es más probable?" (votan sin verse) y cartas de verdad o reto.
- 💻 **Teletrabajo juntas**: "Teletrabajar juntas" (una llama, la otra dice que sí y el reloj empieza a la vez), tandas de trabajo en bucle (al acabar preguntan cuánto descanso y luego toca otra), una entrenadora que grita y saca tarjetas si os salís de la app, duelo del día con meta de horas, "Solo 5 minutos", rondas con descansos, tres cosas para hoy, pensamientos aparcados, cierre del día y un despacho común que crece con las horas. Los avisos con el móvil bloqueado los manda el servidor (publicar.py).
- 🍽️ **¿Qué cenamos?**: propone recetas con lo que hay, priorizando lo que caduca pronto.
- 🌠 **Lista de deseos**: de Vale, de Achi o de las dos; se puede reservar un deseo en secreto para regalarlo.
- 💶 **Nuestro dinero**: saldo de la cuenta común, lo que pone cada una, lo que ganáis trabajando y lo que os deben. En Gastos, un círculo por mes con las categorías y cómo cambian, gastos fijos, foto del ticket, cuenta común y quién le debe a quién.
- 📅 **Calendario** con cuenta atrás para citas, aniversarios y viajes.
- 🌡️ **Termómetro del ánimo** diario, 🏅 **retos semanales con medallas**, 🥦 **comida salvada**.
- 🎙️ **Notas de voz** (hasta 20 s, se guardan las 4 últimas) y 📸 **cápsula de recuerdos** que se desbloquea con puntos.
- 🌙 **Avisos suaves** al abrir la app y ✨ **resumen de la semana** (los domingos aparece en el inicio).

> Los avisos aparecen al abrir la app. Notificaciones con la app cerrada necesitarían un servidor de notificaciones; se puede añadir más adelante.

## Identidad de marca

- **Nombre:** vachi (en minúsculas, como marca). Lema: *la casa de Vale y Achi*.
- **Logo:** un corazón que también es una nevera (línea de la puerta y dos manillas), sobre un degradado coral → frambuesa → uva.
- **Colores:** Coral `#FF7A8A` · Frambuesa `#F0508C` · Uva `#7C5CFF` · Tinta `#1E1528` · Nube `#F7F4F9`.
- **Tipografías:** Fredoka (marca y números) y Plus Jakarta Sans (textos), de Google Fonts.
