/* Une calendario.html con equipo.html (plataforma del equipo 1.0.0). Solo actúa dentro de ese marco y solo habla con su mismo origen;
   si el calendario se abre en su propia página no hace nada. */
(function () {
  'use strict';
  if (!document.body.classList.contains('en-equipo')) return;
  const EV = window.CNGEventos, O = window.location.origin, $ = (id) => document.getElementById(id);
  const h = document.querySelector('#ccLogin h1'); if (h) h.textContent = 'Acceso del equipo';
  const pon = (q, t) => { const e = document.querySelector(q); if (e) e.textContent = t; };
  pon('#ccLogin h1 + p', 'Entre con su cuenta de Google del Centro Nacional de Golf. El acceso es personal.');
  pon('#ccLogin .cc-sep span', 'o con la contraseña que le ha facilitado Dirección Deportiva');
  const di = (m) => window.parent.postMessage(m, O);
  const hay = (t) => { const b = document.querySelector('.tabs [data-tab="' + t + '"]'); return !!b && getComputedStyle(b).display !== 'none'; };
  const huella = () => { const a = EV && EV.agenda(); return a ? a.length + ':' + a.reduce((n, e) => (n * 31 + (e.f + e.ff + e.n + e.h).split('').reduce((x, c) => (x * 31 + c.charCodeAt(0)) | 0, 7)) | 0, 7) : ''; };
  let antes = '', ult = '', quiere = null;
  function mira() {
    const dentro = !$('cngLiveCalendar').hidden, fuera = !$('ccLogin').hidden;
    if (!dentro && !fuera) return; // todavía no se sabe si hay sesión
    const av = $('avBadge'), m = { eq: 'estado', dentro, tabs: dentro ? ['pet', 'cal', 'av', 'pl', 'fin', 'inf'].filter(hay) : [], av: av && !av.hidden ? av.textContent : '', datos: dentro && getComputedStyle($('syncBtn')).display !== 'none', correo: dentro ? $('ccUser').textContent : '', ag: huella() }, k = JSON.stringify(m);
    if (k !== antes) { antes = k; di(m); }
    if (!dentro || !EV) return;
    if (quiere && hay(quiere)) { if (EV.tab() !== quiere) EV.ir(quiere); ult = quiere; quiere = null; } else if (EV.tab() !== ult) { ult = EV.tab(); di({ eq: 'tab', t: ult }); }
  }
  setInterval(mira, 300);
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || e.origin !== O || !e.data) return; const d = e.data;
    if (d.ir) { if (hay(d.ir)) { quiere = null; if (EV.tab() !== d.ir) EV.ir(d.ir); ult = d.ir; window.scrollTo(0, 0); } else quiere = d.ir; }
    if (d.haz === 'datos') $('syncBtn').click(); else if (d.haz === 'clave') { $('ccPwdOpen').click(); window.scrollTo(0, 0); } else if (d.haz === 'salir') $('ccOut').click(); else if (d.haz === 'estado') antes = '';
  });
})();
