// Guarda la app en el móvil para que abra rápido y sin internet.
const CACHE = "vachi-v55";
const ARCHIVOS = ["./", "index.html", "config.js", "nevera3d.js", "emojis.js", "extras.js", "avatares.js", "cita.js", "horario2.js", "planes-pro.js", "radar.js", "cita-pro.js", "captura.js", "horoscopo.js", "movimiento.js", "recetas.js", "ticket.js", "donde.js", "tablero.js","badge-96.png","juegos2.js","pelea.js","portera.js","buceo.js","sintonia.js","teletrabajo.js","cine.js","turnos.js","capsula.js","sonidos.js","voz.js","epocas-arte.js","epocas-retos.js","epocas.js","aventura-cine.js","aventura-mundos.js","aventura-director.js","aventura-historias.js","aventura.js","copias.js","planeta-3d.js","planeta.js","jefes.js","tareas.js", "estamos.js", "menu.js", "hucha.js", "viajes.js", "pregunta.js", "musica.js", "fechas.js", "limpieza.js", "recompensas.js","fichas.js","logros.js", "recordatorios.js", "oscuro.js", "mundo.js", "amor.js", "hogar.js", "push.js", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "icon-180.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  // Cada archivo por separado: si uno falla, la app igual se instala.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARCHIVOS.map(a => c.add(a).catch(() => null)))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "vachi-share").map(k => caches.delete(k)))));
  self.clients.claim();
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
// Primero la red (para recibir actualizaciones), si no hay internet usa la copia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error())))
  );
});

// Aviso de los martes (Android con la app instalada; sin servidor)
self.addEventListener("periodicsync", e => {
  if (e.tag !== "vachi-martes") return;
  e.waitUntil((async () => {
    const d = new Date(); if (d.getDay() !== 2 || d.getHours() < 9) return;
    const marca = "./__aviso-" + d.toISOString().slice(0, 10), c = await caches.open(CACHE);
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
