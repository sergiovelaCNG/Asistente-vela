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
// · Solo clientes (P197, 12/12/2026): respuestas del CNG a clientes de los últimos 7 días (tabla respuestas_clientes, que llena
//   despacho-respuestas desde n8n D2 V1.12.0: sin correos entre empleados, proveedores, informes, avisos ni publicidad).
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
  // P197 · respuestas a clientes: se leen como mucho cada 5 min (y al volver a la pestaña). Si falla la lectura se conserva la última.
  const R = { filas: null, at: 0, err: null, cargando: false };
  async function cargarR(forzar) {
    if (!D.sb || R.cargando || (!forzar && Date.now() - R.at < 5 * 60e3)) return;
    R.cargando = true;
    try {
      const { data, error } = await D.sb.from('respuestas_clientes').select('thread_id,quien,at,espera_min').gte('at', new Date(Date.now() - 7 * 86400e3).toISOString()).order('at', { ascending: false }).limit(3000);
      if (error) R.err = error.message; else { R.filas = data || []; R.err = null; }
    } catch (e) { R.err = String(e && e.message || e); }
    R.at = Date.now(); R.cargando = false; try { pintar(); } catch (e) { /* */ }
  }
  const mediana = (a) => { const v = a.filter((x) => Number.isFinite(x)).sort((x, y) => x - y); if (!v.length) return null; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2); };
  const dur = (min) => min === null ? '—' : min < 60 ? min + ' min' : min < 1440 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : Math.round(min / 144) / 10 + ' d';
  function ranking() {
    const f = R.filas || []; const por = {}; const hilos = new Set();
    f.forEach((x) => { const q = x.quien || '—'; const p = por[q] || (por[q] = { hilos: new Set(), esperas: [], n: 0 }); p.hilos.add(x.thread_id); p.esperas.push(x.espera_min); p.n++; hilos.add(x.thread_id); });
    const tot = [...Object.values(por)].reduce((t, p) => t + p.hilos.size, 0);
    return { total: hilos.size, filas: Object.entries(por).map(([q, p]) => ({ q, c: p.hilos.size, n: p.n, pct: tot ? Math.round(100 * p.hilos.size / tot) : 0, med: mediana(p.esperas) })).sort((a, b) => b.c - a.c || a.q.localeCompare(b.q, 'es')) };
  }
  function cuerpoClientes() {
    if (R.filas === null) return R.err ? '<p class="v10vacio">No se pudieron leer las respuestas a clientes (' + esc(R.err) + ').</p>' : '<p class="v10vacio">Cargando respuestas a clientes…</p>';
    const r = ranking();
    if (!r.filas.length) return '<p class="v10vacio">Todavía no hay respuestas a clientes registradas en los últimos 7 días. Se empiezan a guardar con cada pasada del buzón (cada 30 min).</p>';
    return '<table class="v11tab"><thead><tr><th>Empleado</th><th title="Conversaciones con clientes respondidas">Conv.</th><th title="Parte del equipo">%</th><th title="Mediana desde el mensaje del cliente">Tarda</th></tr></thead><tbody>' +
      r.filas.map((x) => '<tr><td>' + esc(x.q) + '</td><td>' + x.c + '</td><td>' + x.pct + ' %</td><td>' + esc(dur(x.med)) + '</td></tr>').join('') + '</tbody></table>' +
      '<p class="v11nota">Últimos 7 días · ' + r.total + ' conversaciones con clientes respondidas. Si en un hilo contestan varios, cuenta para cada uno que respondió a un mensaje del cliente. Sin correos entre empleados, proveedores, informes, avisos ni publicidad. Tiempo de respuesta = mediana desde el mensaje del cliente. Cuenta desde el 12/12/2026: los días anteriores no se registraron.' + (R.err ? ' Última lectura fallida: se muestran los datos anteriores.' : '') + '</p>';
  }
  function html() {
    const d = datos(); cargarR(false);
    const tabs = '<div class="v10seg v11seg" role="group" aria-label="Respuestas">' + [['clientes', 'Solo clientes'], ['general', 'Actividad general']].map(([k, t]) => '<button type="button" data-v11resp="' + k + '" aria-pressed="' + (vista === k) + '">' + t + '</button>').join('') + '</div>';
    let cuerpo;
    if (vista === 'clientes') {
      cuerpo = cuerpoClientes();
    } else if (!d) {
      cuerpo = '<p class="v10vacio">Sin revisión del correo todavía.</p>';
    } else {
      const max = Math.max(1, ...d.por.map((x) => x[1]));
      cuerpo = (d.por.length ? '<div class="v10bars">' + d.por.map(([q, k]) => '<div class="v10bar"><span>' + esc(q) + '</span><span class="v10bt"><i style="width:' + Math.round(100 * k / max) + '%"></i></span><span class="n">' + k + '</span></div>').join('') + '</div>' : '<p class="v10vacio">Ningún hilo con respuesta atribuida en esta revisión.</p>') +
        '<p class="v11nota">' + d.n + ' hilos con respuesta atribuida a ' + d.por.length + (d.por.length === 1 ? ' persona' : ' personas') + ', dentro de ' + d.total + ' resueltos desde el informe' +
        (d.otros.length ? ' (otros cierres: ' + d.otros.map(([k, v]) => v + ' ' + esc(k)).join(', ') + ')' : '') + '. Incluye internos y proveedores: no es un ranking de clientes. Un cierre no es una respuesta.</p>';
    }
    const src = vista === 'clientes' ? (R.filas && R.filas.length ? 'última respuesta ' + esc(cuando(R.filas[0].at)) : '') : (d && d.at ? 'revisión ' + esc(cuando(d.at)) : '');
    return '<div class="v10h"><h2>Respuestas a clientes</h2><span class="v10n">todo el equipo · 7 días</span><span class="v10src">' + src + '</span></div>' + tabs + cuerpo;
  }
  function metricas() {
    // P197: hoy, con las respuestas a clientes guardadas. «Sin responder» sale de la revisión del buzón (pendientes reales de ahora).
    const hoy = D.ymd(D.today()); const f = (R.filas || []).filter((x) => D.localDay(x.at) === hoy);
    const med = R.filas ? mediana(f.map((x) => x.espera_min)) : null; const conv = new Set(f.map((x) => x.thread_id)).size;
    const r = D.state.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo.filter((p) => String(p.estado || '').startsWith('sin respuesta')).length : null;
    const celda = (t, v, s) => '<div><span>' + t + '</span><b' + (v === '—' ? ' aria-label="sin dato"' : '') + '>' + esc(String(v)) + '</b><small>' + s + '</small></div>';
    return '<div class="v10h"><h2>Respuestas y pendientes del día</h2><span class="v10src">' + (R.filas ? 'clientes, hoy' : 'cargando…') + '</span></div><div class="v11met">' +
      celda('Tiempo de respuesta (mediana)', R.filas && f.length ? dur(med) : '—', R.filas ? (f.length ? f.length + ' respuestas a clientes hoy' : 'sin respuestas a clientes hoy todavía') : 'cargando') +
      celda('Conversaciones respondidas hoy', R.filas ? conv : '—', 'clientes, sin internos ni proveedores') +
      celda('Sin responder ahora', pend === null ? '—' : pend, pend === null ? 'sin revisión del buzón' : 'pendientes reales del buzón') + '</div>';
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
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cargarR(false); }); // P197

  // ---------- ampliaciones de la referencia que necesitan datos o procesos nuevos: visibles y marcadas, sin simular ----------
  const PEND = {
    pClientes: ['Responder o escribir como info@cngolf.es', '«Pasar» ya reenvía el correo al momento, sin firma ni texto (solo tu nota si la escribes). Lo que falta es contestar al cliente o escribir correos nuevos firmando como info@: eso necesita una conexión con el buzón compartido y tu autorización.'],
    pCentro: ['Parte de campo desde el correo', 'Banderas, green y buggies necesitan leer el parte que llega por correo. Los fichajes de hoy (entrada y salida) ya salen en «Trabajan hoy» desde GolfManager, con la lectura de cada hora (P196).'],
    pTorneos: ['Notas y acuerdos editables por torneo', 'Necesita una tabla donde guardarlos. Mientras no exista, se usan los asuntos (Libreta) y las fichas del Agente de Torneos.'],
  };
  Object.entries(PEND).forEach(([tab, [t, p]]) => {
    const el = document.getElementById(tab); if (!el || el.querySelector('.v11pendc')) return;
    const s = document.createElement('section'); s.className = 'v10card v11pendc'; s.setAttribute('aria-label', t);
    s.innerHTML = '<div class="v10h"><h2>' + t + '</h2><span class="v10p a">pendiente de integración</span></div><p class="v10vacio">' + p + '</p>';
    el.appendChild(s);
  });
})();

