// Despacho V11 · «Executive Intelligence» (P194 · 12/12/2026). SOLO interfaz: marca del carril. Sin lecturas ni escrituras.
(function () {
  'use strict';
  const tx = document.querySelector('#dock .rbrand .rtx');
  if (tx && !tx.dataset.v11) {
    tx.dataset.v11 = '1';
    tx.innerHTML = '<b>CNG · Despacho</b><span class="v11who">Sergio Vela</span><small>Centro Nacional de Golf</small>';
  }
})();
// Inicio en dos columnas (como la referencia): se MUEVEN los mismos nodos, con sus id y eventos; nada se copia ni se vuelve a pintar.
(function () {
  'use strict';
  const home = document.getElementById('tablero'); const club = document.getElementById('hClub');
  if (!home || !club || home.dataset.v11) return; home.dataset.v11 = '1';
  const colA = document.createElement('div'); colA.className = 'v11col v11a';
  const colB = document.createElement('div'); colB.className = 'v11col v11b';
  club.after(colA); colA.after(colB);
  const att = home.querySelector('section.att'); const vsec = home.querySelector('section.vsec');
  ['v10Dec'].forEach((id) => { const e = document.getElementById(id); if (e) colA.appendChild(e); });
  if (att) colA.appendChild(att);
  ['tTorneo', 'tDia'].forEach((id) => { const e = document.getElementById(id); if (e) colB.appendChild(e); });
  if (vsec) colB.appendChild(vsec);
  ['tParte', 'parteNov', 'v10Cambios'].forEach((id) => { const e = document.getElementById(id); if (e) colB.appendChild(e); });
})();

// ---------- V11.1 · «Respuestas a clientes» (paquete Executive Intelligence r2) ----------
// Solo lectura sobre los datos que ya carga app.js (state.revision). No añade consultas, escrituras ni envíos.
// · Actividad general: hilos «respondido» con persona, de la última revisión del correo (incluye internos y proveedores).
// · Solo clientes: sin datos válidos todavía (la revisión no clasifica remitentes ni guarda la hora de respuesta): se muestra como pendiente.
(function () {
  'use strict';
  const D = window.DP10; if (!D) return;
  const esc = D.esc; const $ = (s, r) => (r || document).querySelector(s);
  let vista = 'general'; try { vista = sessionStorage.getItem('dp11.resp') || 'general'; } catch (e) { /* */ }
  const cuando = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; return (D.localDay(iso) === D.ymd(D.today()) ? 'hoy ' : d.getDate() + '/' + (d.getMonth() + 1) + ' ') + D.hhmm(iso); };
  function datos() {
    const r = D.state.revision; if (!r || !Array.isArray(r.resueltos_equipo)) return null;
    const por = {}; const otros = {}; let n = 0;
    r.resueltos_equipo.forEach((x) => {
      if (x.como === 'respondido' && x.quien) { por[x.quien] = (por[x.quien] || 0) + 1; n++; }
      else { const k = x.como || 'sin detalle'; otros[k] = (otros[k] || 0) + 1; }
    });
    return { at: r.at, total: r.resueltos_equipo.length, n, por: Object.entries(por).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')), otros: Object.entries(otros) };
  }
  function html() {
    const d = datos();
    const tabs = '<div class="v10seg v11seg" role="group" aria-label="Respuestas">' + [['clientes', 'Solo clientes'], ['general', 'Actividad general']].map(([k, t]) => '<button type="button" data-v11resp="' + k + '" aria-pressed="' + (vista === k) + '">' + t + '</button>').join('') + '</div>';
    let cuerpo;
    if (vista === 'clientes') {
      cuerpo = '<table class="v11tab"><thead><tr><th>Empleado</th><th>Conversaciones</th><th>% del equipo</th><th>Tiempo medio</th></tr></thead><tbody><tr><td colspan="4" class="v11sd">Sin datos válidos</td></tr></tbody></table>' +
        '<div class="v11pend"><b>Pendiente de integración</b><p>La revisión del correo no distingue clientes de compañeros, proveedores y automatismos, ni guarda la hora de la primera respuesta. Hasta que lo haga, un top 6 de clientes sería inventado. El remitente compartido info@cngolf.es tampoco identifica por sí solo al empleado.</p></div>';
    } else if (!d) {
      cuerpo = '<p class="v10vacio">Sin revisión del correo todavía.</p>';
    } else {
      const max = Math.max(1, ...d.por.map((x) => x[1]));
      cuerpo = (d.por.length ? '<div class="v10bars">' + d.por.map(([q, k]) => '<div class="v10bar"><span>' + esc(q) + '</span><span class="v10bt"><i style="width:' + Math.round(100 * k / max) + '%"></i></span><span class="n">' + k + '</span></div>').join('') + '</div>' : '<p class="v10vacio">Ningún hilo con respuesta atribuida en esta revisión.</p>') +
        '<p class="v11nota">' + d.n + ' hilos con respuesta atribuida a ' + d.por.length + (d.por.length === 1 ? ' persona' : ' personas') + ', dentro de ' + d.total + ' resueltos desde el informe' +
        (d.otros.length ? ' (otros cierres: ' + d.otros.map(([k, v]) => v + ' ' + esc(k)).join(', ') + ')' : '') + '. Incluye internos y proveedores: no es un ranking de clientes. Un cierre no es una respuesta.</p>';
    }
    return '<div class="v10h"><h2>Respuestas a clientes</h2><span class="v10n">hasta 6 empleados</span><span class="v10src">' + (d && d.at ? 'revisión ' + esc(cuando(d.at)) : '') + '</span></div>' + tabs + cuerpo;
  }
  function metricas() {
    return '<div class="v10h"><h2>Respuestas y pendientes del día</h2><span class="v10src">pendiente de datos diarios</span></div><div class="v11met">' +
      [['Tiempo medio de primera respuesta', 'falta la hora de la primera respuesta'], ['Respondidos del día', 'falta el recuento diario de recibidos'], ['Sin responder del día', 'falta el recuento diario de recibidos']].map(([t, s]) => '<div><span>' + t + '</span><b aria-label="sin dato">—</b><small>' + s + '</small></div>').join('') + '</div>';
  }
  function pintar() {
    const c = $('#v10Correo');
    if (c) {
      const pb = [...c.querySelectorAll('section.v10card')].find((s) => { const h = s.querySelector('h2'); return h && h.textContent === 'Por bandeja'; });
      if (pb) {
        let s = $('#v11Resp'); if (!s || !c.contains(s)) { s = document.createElement('section'); s.id = 'v11Resp'; s.className = 'v10card v11resp'; s.setAttribute('aria-label', 'Respuestas a clientes'); }
        pb.after(s); s.innerHTML = html();
        let m = $('#v11Met'); if (!m || !c.contains(m)) { m = document.createElement('section'); m.id = 'v11Met'; m.className = 'v10card'; m.setAttribute('aria-label', 'Respuestas y pendientes del día'); }
        s.after(m); m.innerHTML = metricas();
      }
    }
    const cli = $('#pClientes');
    if (cli) { let s = $('#v11RespCli'); if (!s) { s = document.createElement('section'); s.id = 'v11RespCli'; s.className = 'v10card v11resp'; s.setAttribute('aria-label', 'Respuestas a clientes'); cli.appendChild(s); } s.innerHTML = html(); }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v11resp]'); if (!b) return;
    vista = b.dataset.v11resp; try { sessionStorage.setItem('dp11.resp', vista); } catch (er) { /* */ }
    pintar(); const otra = document.querySelector((b.closest('#v11RespCli') ? '#v11RespCli' : '#v11Resp') + ' [data-v11resp="' + vista + '"]'); if (otra) otra.focus();
  });
  const prev = D.render; D.render = function () { if (prev) prev.apply(this, arguments); try { pintar(); } catch (e) { console.error('V11', e); } };
  try { pintar(); } catch (e) { console.error('V11', e); }

  // ---------- ampliaciones de la referencia que necesitan datos o procesos nuevos: visibles y marcadas, sin simular ----------
  const PEND = {
    pClientes: ['Escribir, responder y reenviar desde info@cngolf.es', 'Necesita una conexión de envío con el buzón compartido y su autorización. Hoy Despacho solo pide borradores y reenvíos (aparecen en Correo como «sin enviar»).'],
    pCentro: ['Parte de campo desde el correo y fichajes', 'Banderas, green y buggies necesitan leer el parte que llega por correo. Entrada, salida y puntualidad necesitan la fuente de fichajes: un turno previsto no es un fichaje.'],
    pTorneos: ['Notas y acuerdos editables por torneo', 'Necesita una tabla donde guardarlos. Mientras no exista, se usan los asuntos (Libreta) y las fichas del Agente de Torneos.'],
  };
  Object.entries(PEND).forEach(([tab, [t, p]]) => {
    const el = document.getElementById(tab); if (!el || el.querySelector('.v11pendc')) return;
    const s = document.createElement('section'); s.className = 'v10card v11pendc'; s.setAttribute('aria-label', t);
    s.innerHTML = '<div class="v10h"><h2>' + t + '</h2><span class="v10p a">pendiente de integración</span></div><p class="v10vacio">' + p + '</p>';
    el.appendChild(s);
  });
})();

