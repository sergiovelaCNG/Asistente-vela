// Despacho V7 · service worker. Guarda la carcasa completa (también la librería de Supabase y las tipografías, que ahora van en la
// propia carpeta) para que la app abra sin cobertura. Los datos vienen de Supabase; el último estado lo guarda la propia app.
const CACHE = 'despacho-v106'; // Finanzas con gráficos (24/12/2026): eventos-cng-v16.js 4.4.0 y calendario-v16.css. Marcha atrás: caché v107. // «Equipo» dentro de Despacho (24/12/2026): despacho-equipo.js/.css, equipo 1.1.0. Marcha atrás: caché v105.
// v102: plataforma del equipo 1.0.0.
// v100: V16.5 (23/12/2026): permisos de edición por área.
// v98: V16.4 (23/12/2026): colores por tipo (mantenimiento verde, restaurante amarillo, grupos terracota, otros gris) · eventos-cng-v16.js 4.2.1. Marcha atrás: caché v99.
// v94: // Peticiones al equipo 1.0.0 (peticiones.js/.css): pestaña en el calendario y en Despacho. Antes: despacho-v92. // V16.2 (22/12/2026): ventana «Datos y sincronización» rehecha (eventos-cng-v16.js 4.1.1). Marcha atrás a V16.1: caché v93.
// V16.1: // V16 (21/12/2026): calendario de eventos V16 (calendario.html + eventos-cng-v16.js 4.1.0 + calendario-v16.css). Marcha atrás a V14.5: caché v91.
// // V14.5 (P230, 21/12/2026): en móvil, pulsar un día del mes abre la ficha o la lista del día (eventos-cng.js 3.0.4). Marcha atrás a V14.4: caché v82.
// V14.4 (P230, 21/12/2026): en móvil sin recuadros de tipos ni caja de GolfDirecto (eventos-cng.js 3.0.3). Marcha atrás a V14.3: caché v80.
// V14.3 (P230, 21/12/2026): calendario en móvil como app: filtros plegados, GolfDirecto en una línea, pestañas abajo, botón + flotante (eventos-cng.js 3.0.2, calendario-v14.css). Incluye la V14.2 (no publicada; v75/v76 sin usar). Marcha atrás a V14.1: caché v78.
// V14.1 (CAL-GOOGLE, 21/12/2026): el calendario de eventos permite «Entrar con Google» con la cuenta @cngolf.es (calendario.js 1.2.0); solo cuentas del CNG (gancho hook_antes_alta).
// V14.0 (P230, 21/12/2026): calendario de eventos con el diseño de la maqueta V14 (eventos-cng.js 3.0.0, calendario-v14.css nueva). v68 y v70 quedan para las marchas atrás de P229 y CAL-GOOGLE; v69 para CAL-GOOGLE V13.5.
// V13.4 (P229, 19/12/2026): «Gestionar» edita cualquier apartado del torneo o del evento (eventos-cng.js 2.2.0).
// V13.3 (P228, 19/12/2026): el calendario muestra los datos vivos de GolfDirecto (eventos-cng.js 2.1.0).
// V13.2.1 (19/12/2026): el botón Asistente abre la conversación para escribir, sin dictado automático; escribir a mano para el dictado.
// V13.2 (P226, 19/12/2026): paneles de «El centro de un vistazo» (Ventas según maqueta, Campo, Torneos, Equipo, Correo, Auditoría), Torneos de hoy con Pool privado, desglose de ventas corregido.
// V13.1 (19/12/2026): calendario de eventos según la maqueta aprobada (calendario.html/.css, eventos-cng.js/.css 2.0.0); se suben fonts/inter-*.woff e img/campo-bandera.webp, que faltaban en el repositorio desde V13.0 y hacían fallar la instalación de la caché v62. // V13.0 (P224, 18/12/2026): diseño de la maqueta V6 (v13-base.css generado, v13.css, v13.js; Inter, escudo a color y fotografías del campo). // V12.10.1 (17/12/2026): «Cerrar» ya no desaparece al pulsar «Ver los N» en Correo (v10.js). // V12.10 (17/12/2026): Torneos muestra el calendario de eventos (calendario.html?en=despacho en un marco, misma sesión; despacho-eventos.js/.css; eventos-cng.js/.css en caché; cng-calendar-live sale de Despacho). V12.9.2 (16/12/2026): página compartible calendario.html (solo lectura, invitados). V12.9.1 (16/12/2026): enlace directo al calendario (#calendario). V12.9 (CAL-SYNC-20261216, 16/12/2026): calendario conectado en Torneos (cng-calendar-live.js/.css). V12.8 (P218 fase a): política de seguridad de contenido, enlaces solo https, copia local con caducidad de 7 días, verificación en dos pasos. V12.7 (13/12/2026): pestaña «Auditoría Caddy Master» (P211). V12.6 (12/12/2026): escudo oficial a una tinta, alta resolución, con «Centro Nacional» (P205). V12.4 (12/12/2026): «Campo hoy» rediseñada; Reuniones pregunta antes de preparar las que no convocas; fuera tarjetas info@ y notas de torneo (P204). V12.3 (12/12/2026): «Campo hoy» lee el parte de campo del 18A (P203); fuera el aviso «Parte de campo desde el correo». V12.2 (12/12/2026): «Te necesita» en lista, «Trabajan ahora» al final, «Campo hoy» (bandera, buggies, green). // V12.1 (P200, 12/12/2026): libreta en cada reunión y en cada torneo. // V12.0.1 (12/12/2026): texto de «Pasar» en la tarjeta de lo pendiente. // P198 (12/12/2026): V12, Inicio con indicadores y Correo unido a Clientes (v12.js/v12.css). // P199 (12/12/2026): «Pasar» reenvía directamente, sin firma (textos del diálogo); ranking de respuestas con todos los empleados. // P196 (12/12/2026): fichajes de hoy en Trabajan hoy (p196.css + app.js). // P194 (12/12/2026): V11 Executive Intelligence, capa visual (v11.css/v11.js) + P195. // P191 (10/12/2026): V10.0.1, nombres funcionales de agentes (solo textos visibles). // P190 (10/12/2026): V10, capa ejecutiva (Correo, centro de decisiones, buscador). // P175 (09/12/2026): V9.3, Torneos · Eustaquio (solo lectura). // P174 (08/12/2026): V9.2, Reuniones · Cleopoldo. // P173 (08/12/2026): V9.1, «Esperan tu respuesta» en Inicio y filtro «Míos». // P171 (08/12/2026): V9, interfaz ejecutiva (carril lateral, asistente fijo en ordenador, estados de acciones). // P170 (06/12/2026): conversación desde el micro; turnos Hoy/Mañana. // P162 (30/11/2026): icono de la app con el escudo en blanco sobre el azul del informe (antes, la «D»)
const SHELL = ["./", "./index.html", "./app.js", "./v10.js", "./v10.css", "./v11.js", "./v11.css", "./p195.js", "./p195.css", "./p196.css", "./v12.js", "./v12.css", "./p211.js", "./p211.css", "./despacho-eventos.js", "./despacho-eventos.css", "./v13-base.css", "./v13.css", "./v13.js", "./fonts/inter-100-500.woff", "./fonts/inter-501-900.woff", "./img/campo-bandera.webp", "./eventos-cng.js", "./eventos-cng.css", "./calendario.html", "./calendario.js", "./calendario.css", "./calendario-v14.css", "./eventos-cng-v16.js", "./calendario-v16.css", "./peticiones.js", "./peticiones.css", "./equipo.html", "./equipo.css", "./equipo.js", "./puente.js", "./despacho-equipo.js", "./despacho-equipo.css", "./calendario-v16.html", "./vendor/supabase.js", "./manifest.webmanifest", "./escudo.png", "./escudo-cng-mono.png", "./escudo-cng-mono-solo.png", "./escudo-blanco.png", "./logo-color.png", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./fonts/ibm-plex-mono-latin-500-normal.woff2", "./fonts/newsreader-latin-400-normal.woff2", "./fonts/newsreader-latin-500-normal.woff2", "./fonts/schibsted-grotesk-latin-400-normal.woff2", "./fonts/schibsted-grotesk-latin-500-normal.woff2", "./fonts/schibsted-grotesk-latin-600-normal.woff2", "./fonts/schibsted-grotesk-latin-700-normal.woff2"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('despacho-') === 0 && k.indexOf('despacho-v6-') !== 0 && k.indexOf('despacho-v7-') !== 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Tipografías, librería e imágenes: primero la copia guardada. Lo demás (index.html, app.js): primero la red, con 4 s de margen,
// para ver siempre la última versión; si no hay red, la copia guardada.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const guardar = (r) => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; };
  if (/\/(fonts|vendor)\/|\.png$/.test(url.pathname)) { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(guardar))); return; }
  e.respondWith(new Promise((resolve) => {
    let hecho = false; const fin = (r) => { if (!hecho && r) { hecho = true; resolve(r); } };
    const copia = () => caches.match(e.request).then((r) => r || caches.match('./index.html'));
    const t = setTimeout(() => copia().then(fin), 4000);
    fetch(e.request).then((r) => { clearTimeout(t); guardar(r); fin(r); }).catch(() => { clearTimeout(t); copia().then((r) => { fin(r || Response.error()); }); });
  }));
});
// Avisos al móvil (fase 2): los manda la función «despacho-avisar» de Supabase.
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Despacho', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, data: d.url || './' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { for (const c of cs) { if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) return c.focus(); } return self.clients.openWindow(e.notification.data || './'); }));
});
