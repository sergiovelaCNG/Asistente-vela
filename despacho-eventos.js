/* Calendario de eventos dentro de Despacho · despacho-eventos 1.0.0 (V12.10 · despacho-v60, 17/12/2026).
   Torneos muestra la página calendario.html?en=despacho (mismo origen, misma sesión de Despacho) en un marco.
   Lo que se mejore en calendario.html / eventos-cng.* aparece aquí sin tocar Despacho. Sin datos propios ni IA.
   Enlace directo: …/Asistente-vela/#calendario (o #eventos) abre Torneos en cuanto la sesión está dentro. */
(function (win) {
  'use strict';
  const doc = win.document;
  const SRC = 'calendario-despacho.html?en=despacho';
  const frame = doc.getElementById('cngEventosFrame');
  const tab = doc.getElementById('pTorneos');
  const app = doc.getElementById('appView');
  if (!frame || !tab) return;
  const visible = () => !tab.hidden && !(app && app.hidden);
  /* Carga perezosa: el calendario solo se pide la primera vez que se abre Torneos. */
  const load = () => { if (visible() && !frame.getAttribute('src')) frame.setAttribute('src', SRC); };
  const obs = new win.MutationObserver(load);
  [tab, app].forEach((el) => { if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
  load();
  const reload = doc.getElementById('cngEventosRecargar');
  if (reload) reload.addEventListener('click', () => { frame.setAttribute('src', SRC); });
  if (/^#(calendario|eventos)$/i.test((win.location && win.location.hash) || '')) {
    let done = false;
    const go = () => {
      const bridge = win.DP10;
      if (done || !app || app.hidden || !bridge || typeof bridge.setTab !== 'function') return;
      done = true; deep.disconnect(); bridge.setTab('pTorneos');
    };
    const deep = new win.MutationObserver(go);
    if (app) deep.observe(app, { attributes: true, attributeFilter: ['hidden'] });
    win.setTimeout(go, 0);
  }
  win.CNGEventosDespacho = { VERSION: '1.0.0', SRC };
})(window);
