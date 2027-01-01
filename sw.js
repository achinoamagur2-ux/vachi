// Guarda la app en el móvil para que abra rápido y sin internet.
const HUELLAS = {"index.html":"ae7b1768d4d5","entrada.js":"1062d51ff2a1","nevera3d.js":"21751ee4446d","nevera-sabe.js":"41e7ee6b3de2","emojis.js":"5178672cf4fc","extras.js":"b6795b27cc56","juegos2.js":"229a1a8bc3f3","pelea.js":"f49f30448493","portera.js":"9f699b3373e8","buceo.js":"f0f59e758361","sintonia.js":"885e21fa1707","teletrabajo-arte.js":"8336ef8d1b14","teletrabajo.js":"54fd097c45e3","cine.js":"cd2b22fa6f70","turnos.js":"23f647d91d59","capsula.js":"58af6adb25c9","sonidos.js":"e1fba26d31ab","voz.js":"28b515490383","cita.js":"576fc051cb7c","horario2.js":"a5b81b10a151","planes-pro.js":"849262600b87","radar.js":"c2d3edaf4238","cita-pro.js":"1bb54ae3cc6b","captura.js":"26a6a016dd14","horoscopo.js":"d9a4c63416f5","recetas.js":"e379e69383f9","ticket.js":"8538e4721663","donde.js":"f5e30ce79b5e","tablero.js":"5ee0bce38673","jefes.js":"862e2f8c1076","tareas.js":"5c525c4afba3","estamos-datos.js":"b5b88eb84c56","estamos.js":"ec0e9a09e48f","estamos-mas.js":"a7354188bf5d","menu.js":"9d0440b4c34c","hucha.js":"5b633a96fe2d","gastos.js":"c8ede91d33b8","viajes.js":"585b855fd24b","pregunta.js":"2fc687f40695","musica.js":"bf93edd927ee","fechas.js":"f7ac7e95700c","limpieza.js":"59ddf2e93e6f","recompensas.js":"1f7362d3dcdd","fichas.js":"f91b62d48d04","armario.js":"13892ca26208","casa.js":"8e9a16672df2","orden.js":"2a1bba844a46","logros.js":"2c07d9ddd25e","recordatorios.js":"436ab47abe3a","oscuro.js":"d7a08e4768b1","amor.js":"df66d2629b18","hogar.js":"274f2b1a4288","avatares.js":"457e44d137e7","aventura-cine.js":"0c0bd2d93e7b","aventura-mundos.js":"fdd360c3511b","aventura-director.js":"09f611032199","aventura-historias.js":"2777903fb5d2","aventura.js":"92cc6b1662bd","uvas-cine.js":"cd30e3758d8a","entrevista-cine.js":"39498dc97d37","entrevista-guion.js":"b6ee861e5b10","entrevista.js":"aba1a9fe9465","tren-datos.js":"c33f11b0ecd1","tren-arte.js":"147ac7920f2f","tren-trama-textos.js":"cb2fcd967459","tren-trama.js":"07193d57cbfb","tren.js":"4117b60439c1","epocas-arte.js":"97f6c8f92f44","epocas-retos.js":"1518d8e99b2f","epocas.js":"72ea9a5d82af","uvas.js":"99f7d3b2d5b1","copias.js":"24f8331fa4fe","planeta-3d.js":"0e8783182a02","planeta.js":"374073a87669","planeta-suelo.js":"d47ed5976eb5","planeta-himno.js":"b00730d45a20","tutoriales-guiones.js":"45dbb94dd141","tutoriales-arte.js":"68a79ccadb80","tutoriales.js":"3b4efd336e45","push.js":"c2fbef30b68e","movimiento.js":"08b247ed64b6","aspecto.js":"3fa6784dd9de","sofa.js":"e0d89664aa93","atajos.js":"23c6ef312d5d","avisos.js":"1b6748c3a1a9","navegar.js":"d52e94248914","mundo.js":"bbd0358b4faf","manifest.json":"5028490ab46d","icon.svg":"5784032e5f24","icon-180.png":"cbdb84a63cd7","icon-192.png":"61833c0be52f","icon-512.png":"ae5df332d64b","icon-maskable-512.png":"59df3d2a2311","badge-96.png":"188eafa71aab"}; // huellas
/* Achi (27 dic): la app abre SIEMPRE desde el móvil (al instante, también con mala cobertura) y se actualiza por detrás.
   - HUELLAS (la escribe publicar.py) dice qué versión de cada archivo toca. Una versión nueva solo entra entera:
     se copia lo que no ha cambiado, se baja lo que sí, y si algo no cuadra se queda la que había y se reintenta al abrir otro día.
   - config.js no lleva huella (lo escribe el asistente en cada casa): se usa el guardado y se refresca por detrás. */
const VERSION = (() => { let h = 5381; for (const c of JSON.stringify(HUELLAS)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); })();
const CACHE = "vachi-" + VERSION, FUERA = "vachi-fuera", MUSICA = "vachi-tren-musica", VIDEO = "vachi-tren-video", REINO = "vachi-reino", FIJAS = [CACHE, FUERA, MUSICA, VIDEO, REINO, "vachi-share", "vachi-planes"];
const aHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const huella = async r => aHex(await crypto.subtle.digest("SHA-256", await r.arrayBuffer())).slice(0, 12);
const url = a => new URL(a, self.registration.scope).href;

async function traer(c, a, h, viejas) {
  if (await c.match(url(a))) return;
  for (const v of viejas) { const r = await v.match(url(a)); if (r && await huella(r.clone()) === h) return c.put(url(a), r); }
  // GitHub guarda copias unos minutos: si llega la antigua, se pide otra vez saltándose esa copia
  for (const q of ["", "?v=" + h]) {
    const r = await fetch(url(a) + q, { cache: "reload" });
    if (r.ok && await huella(r.clone()) === h) return c.put(url(a), new Response(await r.blob(), { headers: { "Content-Type": r.headers.get("Content-Type") || "" } }));
  }
  throw new Error("Vachi: " + a + " aún no está al día");
}
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), viejas = await Promise.all((await caches.keys()).filter(k => k !== CACHE && !FIJAS.includes(k)).map(k => caches.open(k)));
    const cola = Object.entries(HUELLAS), uno = async () => { for (let x; (x = cola.shift());) await traer(c, x[0], x[1], viejas); };
    await Promise.all([...Array(8)].map(uno));
    if (!await c.match(url("config.js"))) { const r = await fetch(url("config.js"), { cache: "reload" }); if (r.ok) await c.put(url("config.js"), r); }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => !FIJAS.includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
// 📸 Compartir con Vachi (Android): una captura o un enlace de Instagram llega aquí y se abre en Horario para leerlo con IA
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "POST" || !u.pathname.endsWith("/share-target")) return;
  e.respondWith((async () => {
    try { const fd = await e.request.formData(), c = await caches.open("vachi-share"), f = fd.get("img");
      await c.delete("./__share-img");
      if (f && f.size) await c.put("./__share-img", new Response(f, { headers: { "Content-Type": f.type || "image/jpeg" } }));
      await c.put("./__share-txt", new Response([fd.get("title"), fd.get("text"), fd.get("url")].filter(Boolean).join("\n")));
    } catch (x) { }
    return Response.redirect(new URL("./?v=horario&captura=1", self.registration.scope).href, 303);
  })());
});
// Las letras de Google y la librería de la nube no cambian nunca con la misma dirección: se guardan para abrir sin esperar a la red
const DE_FUERA = /^https:\/\/(fonts\.googleapis\.com\/css2|fonts\.gstatic\.com\/|www\.gstatic\.com\/firebasejs\/)/;
self.addEventListener("fetch", e => {
  const r0 = e.request; if (r0.method !== "GET") return;
  if (DE_FUERA.test(r0.url)) {
    e.respondWith((async () => { const c = await caches.open(FUERA), g = await c.match(r0.url); if (g) return g;
      const r = await fetch(r0.url, { mode: "cors", credentials: "omit" }).catch(() => fetch(r0)); if (r.ok) e.waitUntil(c.put(r0.url, r.clone())); return r; })());
    return;
  }
  if (!r0.url.startsWith(self.registration.scope)) return;
  // Música del tren: cada destino se baja la noche que toca y se guardan los 12 últimos, también al actualizar la app
  if (r0.url.includes("/tren-musica/")) {
    e.respondWith((async () => { const c = await caches.open(MUSICA), g = await c.match(r0.url); if (g) return g;
      const r = await fetch(r0); if (r.status === 200) { const k = r.clone(); e.waitUntil(c.put(r0.url, k).then(async () => { const t = await c.keys(); await Promise.all(t.slice(0, Math.max(0, t.length - 12)).map(x => c.delete(x))); }).catch(() => {})); } return r; })());
    return;
  }
  // El reino de los deseos (Nochevieja): imágenes y música, guardadas aparte para que a medianoche no haga falta red. Con ?v= nuevo se cambian
  if (r0.url.startsWith(url("uvas/"))) {
    if (r0.headers.has("range")) return;
    e.respondWith((async () => { const c = await caches.open(REINO), g = await c.match(r0.url); if (g) return g;
      const r = await fetch(r0); if (r.status === 200) { const k = r.clone(); e.waitUntil(c.delete(r0.url, { ignoreSearch: true }).then(() => c.put(r0.url, k)).catch(() => {})); } return r; })());
    return;
  }
  // Episodios en vídeo del tren: se guardan los tres últimos (viaje y vagón). Lo que pide el reproductor a trozos va directo a la red
  if (r0.url.includes("/tren-video/")) {
    if (r0.headers.has("range")) return;
    e.respondWith((async () => { const c = await caches.open(VIDEO), g = await c.match(r0.url); if (g) return g;
      const r = await fetch(r0); if (r.status === 200) { const k = r.clone(); e.waitUntil(c.put(r0.url, k).then(async () => { const t = await c.keys(); await Promise.all(t.slice(0, Math.max(0, t.length - 6)).map(x => c.delete(x))); }).catch(() => {})); } return r; })());
    return;
  }
  const u = new URL(r0.url); let a = u.origin + u.pathname; if (r0.mode === "navigate" && a === self.registration.scope) a = url("index.html");
  e.respondWith((async () => {
    const c = await caches.open(CACHE), g = await c.match(a);
    const red = () => fetch(r0).then(r => { if (r.ok && r.status === 200) { const k = r.clone(); e.waitUntil(c.put(a, k)); } return r; });
    if (g) { if (a === url("config.js")) e.waitUntil(fetch(a, { cache: "no-cache", signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined }).then(r => r.ok && c.put(a, r)).catch(() => {})); return g; }
    return red().catch(async () => (r0.mode === "navigate" && await c.match(url("index.html"))) || Response.error());
  })());
});

// Aviso de los martes (Android con la app instalada; sin servidor)
self.addEventListener("periodicsync", e => {
  if (e.tag !== "vachi-martes") return;
  e.waitUntil((async () => {
    const d = new Date(); if (d.getDay() !== 2 || d.getHours() < 9) return;
    const marca = "./__aviso-" + [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-"), c = await caches.open(CACHE);
    if (await c.match(marca)) return;
    await c.put(marca, new Response("1"));
    await self.registration.showNotification("💘 Hoy es noche de cita", { body: "¿En qué modo estás? Entra a Vachi y elige", icon: "icon-192.png", badge: "badge-96.png", data: "./?v=cita" });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) return c.focus().then(w => (w || c).navigate ? (w || c).navigate(url) : null).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});

// Notificaciones push (llegan con la app cerrada)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { cuerpo: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Vachi 💕", {
    body: d.cuerpo || "", icon: "icon-192.png", badge: "badge-96.png", tag: d.tag || "vachi", renotify: true,
    vibrate: [60, 40, 60], data: d.url || "./"
  }));
});
self.addEventListener("pushsubscriptionchange", e => {
  // El navegador renovó la suscripción: la app la vuelve a registrar al abrirse.
});
