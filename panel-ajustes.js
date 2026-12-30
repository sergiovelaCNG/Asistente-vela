/* Ajustes del Smart Panel 1.4.0 (30/12/2026). Usa la sesión de Despacho de este navegador; Supabase solo deja pasar a Dirección. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, F = [['to', 'Ventas totales, €'], ['gf', 'Green fees, €'], ['es', 'Escuela, €'], ['fi', 'Fitting, €'], ['se', 'Servicios, €'], ['ti', 'Tienda, €'], ['go', 'Gourmet, €']];
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], R = null, sel = 6;
  if (window.top !== window.self) { document.body.textContent = 'Abra los ajustes en su propia página.'; return; }
  function di(t, mal) { $('est').textContent = t; $('est').className = mal ? 'mal' : ''; }
  function nf(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function vista() { var m = $('marco').contentWindow; if (R && m && m.PANEL) { m.PANEL.pon(R.vista); m.PANEL.ve(sel); } }
  window.panelListo = vista;
  var sb = window.supabase.createClient('https://ykflueekyeqprolrblap.supabase.co', 'sb_publishable_6EfiKCg6WZHftOYPKt24zA_wCpRDjBZ', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  $('dir').textContent = new URL('pantalla.html', location.href).href.replace('https://', '');
  $('obj').innerHTML = F.map(function (f) { return '<label>' + f[1] + '<input id="o-' + f[0] + '" inputmode="numeric" placeholder="Sin objetivo"></label>'; }).join('');
  F.forEach(function (f) { $('o-' + f[0]).addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 8); e.target.value = v ? nf(v) : ''; }); });

  function objetivos() { var o = R.objetivos[$('mes').value] || {}; F.forEach(function (f) { $('o-' + f[0]).value = o[f[0]] ? nf(o[f[0]]) : ''; }); }
  function meses() {
    var p = R.vista.hoy.split('-'), y = +p[0], m = +p[1] - 2, h = '', i, d;
    for (i = 0; i < 14; i++) { d = new Date(Date.UTC(y, m + i, 1)); h += '<option value="' + d.toISOString().slice(0, 7) + '">' + MES[d.getUTCMonth()] + ' de ' + d.getUTCFullYear() + '</option>'; }
    $('mes').innerHTML = h; $('mes').value = (R.vista.ref || R.vista.hoy).slice(0, 7);
  }
  function accesos() {
    var u = $('acc'); u.textContent = '';
    if (!R.accesos.length) { u.innerHTML = '<li>Todavía no hay ninguno.</li>'; return; }
    R.accesos.forEach(function (a) {
      var li = document.createElement('li'), t = document.createElement('span'), s = document.createElement('small'), b = document.createElement('button');
      t.textContent = a.nombre; s.textContent = a.visto ? 'Última lectura: ' + new Date(a.visto).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Aún no ha leído'; t.appendChild(s);
      b.type = 'button'; b.textContent = 'Retirar';
      b.addEventListener('click', function () { if (b.textContent === 'Retirar') { b.textContent = '¿Seguro? Retirar'; return; } manda({ op: 'retirar', id: a.id }, 'Televisor retirado. Dejará de recibir datos en unos minutos.', b); });
      li.appendChild(t); li.appendChild(b); u.appendChild(li);
    });
  }
  function ajustes() { var a = R.ajustes; $('mensaje').value = a.mensaje; $('desde').value = a.desde.slice(0, 5); $('hasta').value = a.hasta.slice(0, 5); $('segundos').value = a.segundos; }
  function modos() { ['oscuro', 'visitas'].forEach(function (k) { $(k).setAttribute('aria-pressed', !!R.ajustes[k]); }); }
  ['oscuro', 'visitas'].forEach(function (k) { $(k).addEventListener('click', function () { var p = { op: 'ajustes' }; p[k] = !R.ajustes[k]; manda(p, (k === 'oscuro' ? 'Versión oscura' : 'Modo visitas') + (p[k] ? ' activado.' : ' desactivado.').replace('activado', k === 'oscuro' ? 'activada' : 'activado'), $(k)); }); });
  function manda(p, bien, boton) {
    if (boton) boton.disabled = true;
    return sb.rpc('panel_direccion', { p: p }).then(function (r) {
      if (boton) boton.disabled = false;
      if (r.error) { di(r.error.code === '42501' ? 'Esta cuenta no puede cambiar los ajustes del panel.' : 'No se ha podido completar. Inténtelo de nuevo.', true); return false; }
      if (!r.data.ok) { di('Ese código no vale o ha caducado. Escriba el que se ve ahora en el televisor.', true); return false; }
      R = r.data; di(bien || ''); accesos(); modos(); vista(); return true;
    }, function () { if (boton) boton.disabled = false; di('No hay conexión. Inténtelo de nuevo.', true); return false; });
  }
  function envia(id, f) { $(id).addEventListener('submit', function (e) { e.preventDefault(); f(e.target.querySelector('.pri')); }); }
  envia('fo', function (b) { var d = {}; F.forEach(function (f) { var v = $('o-' + f[0]).value.replace(/\D/g, ''); if (v) d[f[0]] = +v; }); manda({ op: 'objetivos', mes: $('mes').value, datos: d }, 'Objetivos de ' + $('mes').selectedOptions[0].textContent + ' guardados.', b); });
  envia('fa', function (b) { manda({ op: 'ajustes', mensaje: $('mensaje').value, desde: $('desde').value, hasta: $('hasta').value, segundos: +$('segundos').value }, 'Ajustes guardados. El televisor los recoge en unos minutos.', b); });
  envia('fc', function (b) { manda({ op: 'autorizar', codigo: $('codigo').value, nombre: $('nombre').value || 'Oficina' }, 'Televisor autorizado. Empezará en unos segundos.', b).then(function (ok) { if (ok) $('codigo').value = $('nombre').value = ''; }); });
  $('mes').addEventListener('change', objetivos);
  $('ver').addEventListener('click', function (e) { if (!e.target.dataset.s) return; sel = +e.target.dataset.s; marca(); vista(); if (giro) rota(true); });
  function marca() { [].forEach.call($('ver').querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', +b.dataset.s === sel); }); } marca();
  // Rotación y pantalla completa de la vista previa. Mientras rota, vuelve a leer los datos cada 5 minutos.
  var giro = 0, lectura = 0, luz = null;
  function va(n) { var m = $('marco').contentWindow, o = m && m.PANEL ? m.PANEL.orden() : [6]; sel = o[(o.indexOf(sel) + n + o.length) % o.length]; marca(); vista(); }
  function rota(si) {
    clearInterval(giro); clearInterval(lectura); giro = 0;
    if (si) { giro = setInterval(function () { va(1); }, R.ajustes.segundos * 1000); lectura = setInterval(function () { manda({ op: 'leer' }); }, 300000); }
    $('rotar').setAttribute('aria-pressed', !!si); $('rotar').textContent = si ? 'Parar la rotación' : 'Rotar pantallas';
  }
  $('rotar').addEventListener('click', function () { rota(!giro); });
  $('completa').addEventListener('click', function () {
    if (!$('tv').requestFullscreen) { di('Este navegador no permite la pantalla completa. Pruebe con Chrome o Edge en un ordenador.', true); return; }
    $('tv').requestFullscreen().then(function () { if (!giro) rota(true); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { luz = l; }).catch(function () {}); }).catch(function () { di('No se ha podido abrir la pantalla completa. Inténtelo de nuevo.', true); });
  });
  document.addEventListener('fullscreenchange', function () { if (document.fullscreenElement) return; rota(false); if (luz) { luz.release(); luz = null; } });
  document.addEventListener('keydown', function (e) { if (document.fullscreenElement && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) va(e.key === 'ArrowRight' ? 1 : -1); });
  sb.auth.getSession().then(function (r) {
    if (!r.data || !r.data.session) { di('Entre primero en Despacho en este navegador y vuelva a abrir esta página.', true); return; }
    manda({ op: 'leer' }).then(function (ok) { if (!ok) return; $('app').hidden = false; meses(); objetivos(); ajustes(); vista(); });
  }).catch(function () { di('No hay conexión. Inténtelo de nuevo.', true); });
})();
