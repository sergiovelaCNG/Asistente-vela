/* Cancha, buggies y Aurora en el Inicio de Despacho · despacho-fuentes 1.1.2 (25/12/2026).
   1.1.2 (Sr. Vela): la tarjeta va debajo de «Tus prioridades» y «Próximas citas», no encima.
   1.1.1: el Inicio de V13 pinta sus clases con el prefijo k- (función K de v13.js); la 1.1.0 buscaba «.desk5 > .status5» y no encontraba dónde ponerse.
   Añade al Inicio una tarjeta con tres bloques: cancha (Toptracer), buggies (Pace) y Aurora (GolfPilot).
   Los datos están en la tabla panel_fuentes de Supabase y solo se leen con la sesión iniciada (RLS: Dirección). En la web
   pública NO hay ninguna cifra (la 1.0.0, que las llevaba en un fichero, no llegó a subirse). Hoy se cargan a mano; cada bloque
   enseña la fecha de su dato y, si tiene más de DIAS_VIEJO días, lo avisa. Sin IA, sin n8n y sin llamadas a los proveedores. */
(function () {
  'use strict';
  if (window.DPFUENTES) return;
  var VERSION = '1.1.2', TABLA = 'panel_fuentes', DIAS_VIEJO = 10, TZ = 'Europe/Madrid';
  var ESTADOS = { real: 'Datos reales', pruebas: 'En pruebas', nd: 'No disponible' };
  var datos = null, fallo = false, pedido = false, pendiente = false, ocupado = false;
  var app = document.getElementById('appView');
  window.DPFUENTES = { VERSION: VERSION };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hoyMadrid() { return new Date().toLocaleDateString('en-CA', { timeZone: TZ }); }
  function dias(fecha) { var a = Date.parse(fecha + 'T00:00:00Z'), b = Date.parse(hoyMadrid() + 'T00:00:00Z'); return isNaN(a) || isNaN(b) ? null : Math.round((b - a) / 86400000); }
  function fechaCorta(f) { var p = String(f || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : 'sin fecha'; }
  function urlSegura(u) { return /^https:\/\//i.test(String(u || '')) ? u : ''; }

  function bloque(b) {
    var est = ESTADOS[b.estado] ? b.estado : 'nd', n = dias(b.fecha);
    var viejo = est !== 'nd' && n !== null && n > DIAS_VIEJO;
    var cifras = (b.cifras || []).map(function (c) {
      var nd = c.v == null || c.v === '';
      return '<div class="fz-c' + (nd ? ' fz-nd' : '') + '"><span>' + esc(c.k) + '</span><strong>' + (nd ? 'NO DISPONIBLE' : esc(c.v)) + '</strong>' +
        (c.d ? '<em class="fz-' + (c.dir === 'sube' ? 'up' : c.dir === 'baja' ? 'down' : 'flat') + '">' + (c.dir === 'sube' ? '▲ ' : c.dir === 'baja' ? '▼ ' : '') + esc(c.d) + '</em>' : '') + '</div>';
    }).join('');
    var u = urlSegura(b.url);
    return '<article class="fz-b fz-' + est + (viejo ? ' fz-viejo' : '') + '">' +
      '<header><div><h3>' + esc(b.nombre) + '</h3><small>' + esc(b.fuente) + '</small></div><span class="fz-pill">' + ESTADOS[est] + '</span></header>' +
      '<p class="fz-fecha">' + (viejo ? 'Dato de hace ' + n + ' días · ' : '') + 'Último dato: ' + esc(fechaCorta(b.fecha)) + (b.periodo ? ' · ' + esc(b.periodo) : '') + (b.carga ? ' · ' + esc(b.carga) : '') + '</p>' +
      '<div class="fz-cifras">' + cifras + '</div>' +
      (b.nota ? '<p class="fz-nota">' + esc(b.nota) + '</p>' : '') +
      (u ? '<a class="fz-ir" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir ' + esc(b.fuente) + ' ↗</a>' : '') + '</article>';
  }
  function cuerpo() {
    if (fallo) return '<p class="fz-vacio">NO DISPONIBLE · no se han podido leer los datos de cancha, buggies y Aurora.</p>';
    if (!datos) return '<p class="fz-vacio">Cargando…</p>';
    return '<div class="fz-grid">' + (datos.bloques || []).map(bloque).join('') + '</div>';
  }
  function pinta() {
    pendiente = false;
    var ref = document.querySelector('.k-desk5 > .k-topRow5') || document.querySelector('.k-desk5 > section.k-status5');
    if (!ref || !dentro()) return;
    var s = document.getElementById('fuentes5');
    var html = '<div class="k-line k-heading5"><h2>Cancha, buggies y Aurora</h2><span class="fz-carga">Carga manual</span></div>' + cuerpo();
    if (s && s.previousElementSibling === ref) { if (s.dataset.h !== String(html.length) + (datos ? 'd' : fallo ? 'f' : 'c')) { s.innerHTML = html; s.dataset.h = String(html.length) + (datos ? 'd' : fallo ? 'f' : 'c'); } return; }
    if (s) s.remove();
    s = document.createElement('section'); s.id = 'fuentes5'; s.className = 'k-card fuentes5'; s.setAttribute('aria-label', 'Cancha, buggies y Aurora');
    s.innerHTML = html; s.dataset.h = String(html.length) + (datos ? 'd' : fallo ? 'f' : 'c');
    ref.after(s);
    if (!pedido) lee();
  }
  function agenda() { if (pendiente) return; pendiente = true; (window.requestAnimationFrame || setTimeout)(pinta); }
  function dentro() { return !!(window.DP10 && window.DP10.sb) && !(app && app.hidden); }
  function lee() {
    if (ocupado || !dentro()) return;
    pedido = true; ocupado = true;
    Promise.resolve(window.DP10.sb.from(TABLA).select('id,orden,datos').order('orden'))
      .then(function (r) {
        if (!r || r.error || !Array.isArray(r.data) || !r.data.length) throw new Error('sin datos');
        datos = { bloques: r.data.map(function (f) { return Object.assign({}, f.datos, { id: f.id }); }) }; fallo = false;
      })
      .catch(function () { fallo = !datos; })
      .then(function () { ocupado = false; agenda(); });
  }
  // Al cerrar la sesión no queda ninguna cifra en memoria ni en pantalla.
  function salida() { if (app && app.hidden && (datos || pedido)) { datos = null; fallo = false; pedido = false; var s = document.getElementById('fuentes5'); if (s) s.remove(); } }
  new MutationObserver(agenda).observe(document.body, { childList: true, subtree: true });
  if (app) new MutationObserver(function () { salida(); agenda(); }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
  // Con la app abierta todo el día (pantalla de oficina), vuelve a leer cada hora: una lectura de Supabase, no gasta n8n.
  setInterval(function () { if (!document.hidden && document.getElementById('fuentes5')) lee(); }, 3600000);
  agenda();
})();
