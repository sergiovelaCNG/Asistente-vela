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

// ---------- P246 fase 5 · Correo: respuesta a clientes ----------
// Una sola definición en todo Despacho: primera respuesta a cada cliente en 24 h (eq_correo_leer().tiempos), la misma que ve el equipo.
// Quién contesta (respuestas_clientes) solo lo puede leer Dirección: primeras respuestas, con la misma definición que el porcentaje.
(function () {
  'use strict';
  const D = window.DP10; if (!D) return;
  const esc = D.esc; const $ = (s, r) => (r || document).querySelector(s);
  const GR = ['Campo y reservas', 'Escuela', 'Torneos', 'Extranjeros', 'Eventos', 'Tienda', 'Fitting', 'Otras consultas'];
  const R = { t: null, correos: null, filas: null, at: 0, err: null, errF: null, cargando: false }; let todos = false; const TOPE = 5;
  const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const dur = (m) => m === null || m === undefined ? '—' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? (m / 60).toLocaleString('es-ES', { maximumFractionDigits: m < 600 ? 1 : 0 }) + ' h' : (m / 1440).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' días';
  const pct = (t) => t && t.n >= 5 ? Math.floor(100 * t.en24 / t.n) : null;
  const tono = (p) => p === null ? '' : p >= 90 ? 'ok' : p >= 75 ? 'am' : 'rj';
  const corta = (k) => { const x = String(k).split('-'); return +x[2] + '/' + +x[1]; };
  async function cargar() {
    if (!D.sb || R.cargando || Date.now() - R.at < 5 * 60e3) return; R.cargando = true;
    const [a, b] = await Promise.all([
      Promise.resolve(D.sb.rpc('eq_correo_leer')).catch((e) => ({ error: e })),
      Promise.resolve(D.sb.from('respuestas_clientes').select('thread_id,quien,at,espera_min,bandeja').gte('at', new Date(Date.now() - 36 * 86400e3).toISOString()).order('at', { ascending: true }).limit(3000)).catch((e) => ({ error: e })),
    ]);
    if (!a.error && a.data && a.data.tiempos) { R.t = a.data.tiempos; R.correos = a.data.correos || []; R.err = null; } else R.err = 'no se pudo leer';
    if (!b.error) { R.filas = b.data || []; R.errF = null; } else R.errF = 'no se pudo leer';
    R.at = Date.now(); R.cargando = false; try { D.render(); } catch (e) { console.error('Correo', e); }
  }
  const hoyN = () => { if (!R.filas) return null; const h = D.ymd(D.today()); return new Set(R.filas.filter((x) => D.localDay(x.at) === h).map((x) => x.thread_id)).size; };
  // Lo usan Inicio y el panel lateral (v12.js y v13.js)
  D.correoTiempos = () => { cargar(); const T = R.t && R.t.total, p = pct(T); return p === null ? null : { pct: p, n: T.n, en24: T.en24, sin: T.sin, med: T.med, nHoy: hoyN() }; };
  D.correoEstado = () => R.err || (R.t ? 'pocos' : 'cargando');
  function semanas(L) {
    return '<div class="crSem"><h3>Semana a semana</h3>' + L.slice().reverse().map((x) => { const p = pct(x); return '<div class="crS"><span>Del ' + corta(x.k) + '</span><span class="v12gauge"><i class="' + tono(p) + '" style="width:' + (p || 0) + '%"></i><em style="left:90%"></em></span><b class="' + tono(p) + '">' + (p === null ? 'Pocos datos' : p + ' %') + '</b><small>' + x.en24 + ' de ' + x.n + '</small></div>'; }).join('') + '<p class="v11nota">La raya marca el objetivo, 90 %.</p></div>';
  }
  // Mismas reglas que eq_correo_tiempos: primera respuesta de cada conversación que empezó el cliente, en las bandejas del equipo.
  const BAN = ['—', 'Atención al Cliente', 'Licencias', 'Extranjeros', 'Eventos', 'Tienda'];
  const inicio = (id) => { try { return /^[0-9a-f]{10,16}$/.test(id) ? Number(BigInt('0x' + id) >> 20n) : null; } catch (e) { return null; } };
  const desde = () => { const L = ((R.t || {}).semanas || []).map((x) => x.k).sort(); return L.length ? new Date(L[0] + 'T00:00:00').getTime() : null; };
  function primeras() {
    const d = desde(); if (!R.filas || d === null) return null; const v = new Set(), L = [];
    R.filas.forEach((x) => { if (v.has(x.thread_id)) return; v.add(x.thread_id); const i = inicio(x.thread_id); if (i === null || i < d || !BAN.includes(x.bandeja || '—') || typeof x.espera_min !== 'number' || Math.abs(Date.parse(x.at) - x.espera_min * 60e3 - i) > 180e3) return; L.push(x); });
    return { L, vistos: v };
  }
  function pierde() {
    const S = (R.t.semanas || []).reduce((a, x) => ({ n: a.n + x.n, e: a.e + x.en24, s: a.s + x.sin }), { n: 0, e: 0, s: 0 }), tarde = S.n - S.e - S.s; if (S.n < 5) return '';
    const f = S.s + tarde, q = {}, P = primeras(), d = desde();
    if (P) (R.correos || []).forEach((x) => { const i = inicio(x.id); if (i !== null && i >= d && i < Date.now() - 86400e3 && !P.vistos.has(x.id)) q[x.grupo] = (q[x.grupo] || 0) + 1; });
    const ar = Object.entries(q).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(k) + ' ' + n).join(', ');
    return '<div class="crSem"><h3>Dónde se pierde, desde el ' + corta(D.localDay(new Date(d).toISOString())) + '</h3>' + (!f ? '<p class="crF">Todos los clientes han tenido respuesta en 24 horas.</p>' :
      '<ul class="crL"><li><b class="' + (S.s ? 'rj' : '') + '">' + S.s + '</b><span>' + (S.s === 1 ? 'sigue' : 'siguen') + ' sin respuesta pasadas 24 horas' + (ar ? '<small>' + ar + '</small>' : '') + '</span></li><li><b>' + tarde + '</b><span>' + (tarde === 1 ? 'se contestó' : 'se contestaron') + ' después de 24 horas</span></li></ul>') + '</div>';
  }
  let perQ = '7'; document.addEventListener('click', (e) => { const b = e.target.closest('[data-qrp]'); if (!b) return; perQ = b.dataset.qrp; D.render(); const n = $('[data-qrp="' + perQ + '"]'); if (n) n.focus(); });
  function personas() {
    const P = primeras(); if (!P || !P.L.length) return ''; const d7 = Date.now() - 7 * 864e5, L0 = P.L.filter((x) => perQ === '28' || inicio(x.thread_id) >= d7), por = {};
    L0.forEach((x) => { const q = x.quien || 'Sin identificar', o = por[q] || (por[q] = { n: 0, e: 0 }); o.n++; if (x.espera_min <= 1440) o.e++; });
    const L = Object.entries(por).sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], 'es')), N = L0.length, R0 = L.map((x) => 100 * x[1].n / N), F = R0.map(Math.floor); let f = 100 - F.reduce((a, b) => a + b, 0); R0.map((v, i) => [v - F[i], i]).sort((a, b) => b[0] - a[0]).forEach((z) => { if (f > 0) { F[z[1]]++; f--; } });
    return '<div class="v10h"><h2>Quién responde</h2><span class="v10n">' + pl(N, 'cliente contestado', 'clientes contestados') + '</span></div><div class="qrTab" role="group" aria-label="Periodo">' + [['7', '7 días'], ['28', 'Desde el ' + corta(D.localDay(new Date(desde()).toISOString()))]].map((x) => '<button type="button" data-qrp="' + x[0] + '" aria-pressed="' + (perQ === x[0]) + '">' + x[1] + '</button>').join('') + '</div><div>' + L.map(([q, o], i) => '<div class="qr"><span>' + esc(q) + '</span><span class="v12gauge"><i style="width:' + F[i] + '%"></i></span><b>' + F[i] + ' %</b><small>' + pl(o.n, 'cliente', 'clientes') + ', ' + o.e + ' en 24 h</small></div>').join('') + '</div><p class="v11nota">Porcentaje de clientes a los que cada persona dio la primera respuesta. Solo lo ves tú. Depende de los turnos: no mide quién trabaja más.</p>';
  }
  function html() {
    const T = R.t && R.t.total, cab = '<div class="v10h"><h2>Respuesta a clientes</h2><span class="v10n">todo el equipo · últimos 7 días</span></div>';
    if (!T) return cab + '<p class="v10vacio">' + (R.err ? 'No se ha podido leer ahora. Se vuelve a intentar en unos minutos.' : 'Cargando…') + '</p>';
    const p = pct(T), falta = Math.ceil(T.n * 0.9) - T.en24;
    return cab + (R.err || R.t.viejo ? '<p class="v11nota">El dato puede estar atrasado: la última lectura es antigua.</p>' : '') +
      '<div class="v11met"><div><span>Contestados en 24 horas</span><b class="' + tono(p) + '">' + (p === null ? '—' : p + ' %') + '</b><small>' + T.en24 + ' de ' + pl(T.n, 'cliente', 'clientes') + '. Objetivo: 90 %</small></div>' +
      '<div><span>Espera habitual</span><b>' + (p === null || T.med === null ? '—' : dur(T.med)) + '</b><small>' + (T.med === null ? 'más de la mitad sigue sin respuesta' : 'la mitad espera menos que esto') + '</small></div></div>' +
      '<p class="crF">' + (p === null ? 'Hay menos de 5 clientes en estos días: no se da porcentaje.' : falta > 0 ? 'Faltaron ' + pl(falta, 'cliente', 'clientes') + ' para llegar al objetivo.' : 'Objetivo cumplido.') + (hoyN() === null ? '' : ' Hoy se ha contestado a ' + pl(hoyN(), 'cliente', 'clientes') + '.') + '</p>' +
      ((R.t.semanas || []).length ? semanas(R.t.semanas) : '') + pierde() +
      '<p class="v11nota">Cuenta desde que escribe el cliente hasta la primera respuesta de una persona, en horas seguidas, con noches y festivos. No cuentan las respuestas automáticas, los proveedores ni los correos internos. Las respuestas se actualizan cinco veces al día' + (R.t.at ? '; la última, ' + (D.localDay(R.t.at) === D.ymd(D.today()) ? 'hoy' : 'el ' + corta(D.localDay(R.t.at))) + ' a las ' + D.hhmm(R.t.at) : '') + '.</p>';
  }
  function areas() {
    const cab = '<div class="v10h"><h2>Sin contestar, por área</h2><span class="v10n">' + (R.correos ? R.correos.length : '') + '</span></div>';
    if (!R.correos) return cab + '<p class="v10vacio">' + (R.err ? 'No se ha podido leer ahora.' : 'Cargando…') + '</p>';
    const g = (k) => (R.t.grupos || []).find((x) => x.k === k);
    const F = GR.map((k) => { const v = R.correos.filter((x) => (x.grupo || 'Otras consultas') === k); return { k, n: v.length, d: Math.max(0, ...v.map((x) => x.dias || 0)), p: pct(g(k)) }; });
    const conP = F.some((x) => x.p !== null);
    return cab + '<table class="v11tab crA"><thead><tr><th>Área</th><th>Esperan</th><th>El más antiguo</th>' + (conP ? '<th>En 24 h</th>' : '') + '</tr></thead><tbody>' + F.map((x) => '<tr' + (x.n ? '' : ' class="cero"') + '><td>' + x.k + '</td><td>' + (x.n || '–') + '</td><td' + (x.d >= 3 ? ' class="rj"' : '') + '>' + (!x.n ? '–' : x.d ? pl(x.d, 'día', 'días') : 'de hoy') + '</td>' + (conP ? '<td class="' + tono(x.p) + '">' + (x.p === null ? '–' : x.p + ' %') + '</td>' : '') + '</tr>').join('') + '</tbody></table><p class="v11nota">Son los del equipo. Los de tu bandeja están en «Mi correo».</p>';
  }
  // Solo lo que se le ha escapado al equipo: más de 48 h (la revisión redondea los días hacia arriba: 3 = más de 48 h). Lo demás lo lleva el equipo en su lista.
  function escapado() {
    const r = D.state.revision, P = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null, cab = (n) => '<div class="v10h"><h2>Se le ha pasado al equipo</h2>' + (n ? '<span class="v10n">' + n + '</span>' : '') + '<span class="v10src">más de 48 horas' + (r && r.at ? ' · comprobado a las ' + D.hhmm(r.at) : '') + '</span></div>';
    if (!P) return cab(0) + '<p class="v10vacio">Todavía no hay revisión del correo: no se sabe si hay clientes esperando.</p>';
    const gr = {}; (R.correos || []).forEach((x) => { gr[x.id] = x.grupo; });
    const L = P.map((p, k) => ({ p, k })).filter((x) => x.p.bandeja !== 'Sergio' && x.p.dias >= 3).sort((a, b) => b.p.dias - a.p.dias);
    if (!L.length) return cab(0) + '<p class="crOk">Nada. Ningún cliente lleva más de 48 horas esperando.</p>';
    const fila = ({ p, k }) => { const u = p.enlace ? D.urlOk(p.enlace) : '', t = esc(p.asunto || 'Sin asunto');
      return '<li class="v10m"><span class="v10age r">' + p.dias + ' d</span><span class="v10mt">' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : t) + '<small>' + esc(gr[p.thread_id] || p.area || '') + (/^pregunta abierta/i.test(p.estado || '') ? ' · hay una pregunta sin contestar' : '') + '</small></span><span class="v10acts">' + (u ? '<a class="v10b" href="' + esc(u) + '" target="_blank" rel="noopener">Gmail</a><button type="button" class="v10b" data-v10fwd="' + k + '">Pasar</button>' : '') + '</span></li>'; };
    return cab(L.length) + '<ul class="v10ml">' + (todos ? L : L.slice(0, TOPE)).map(fila).join('') + '</ul>' + (L.length > TOPE ? '<button type="button" class="v10b v10mas-dec" data-crtodos>' + (todos ? 'Ver solo los ' + TOPE + ' más antiguos' : 'Ver los ' + L.length) + '</button>' : '');
  }
  function pintar() {
    cargar(); const c = $('#v10Correo'); if (!c) return;
    let a = $('#crAreas'); const pb = a && c.contains(a) ? a : [...c.querySelectorAll('section.v10card')].find((s) => { const h = s.querySelector('h2'); return h && h.textContent === 'Por bandeja'; });
    if (!pb) return;
    let t = $('#crTarde'); const cols = c.querySelector('.v10cols');
    if (!D.v10VistaAct || D.v10VistaAct() !== 'equipo' || !cols) { if (t) t.remove(); }
    else { if (!t || !c.contains(t)) { t = document.createElement('section'); t.id = 'crTarde'; t.className = 'v10card'; t.setAttribute('aria-label', 'Se le ha pasado al equipo'); } if (cols.previousElementSibling !== t) cols.before(t); t.innerHTML = escapado(); }
    pb.id = 'crAreas'; pb.innerHTML = areas();
    let s = $('#v11Resp'); if (!s || !c.contains(s)) { s = document.createElement('section'); s.id = 'v11Resp'; s.className = 'v10card v11resp'; s.setAttribute('aria-label', 'Respuesta a clientes'); }
    if (s.nextElementSibling !== pb && !(s.nextElementSibling && s.nextElementSibling.id === 'quienRes' && s.nextElementSibling.nextElementSibling === pb)) pb.before(s); s.innerHTML = html(); let u = $('#quienRes'); if (!u || !c.contains(u)) { u = document.createElement('section'); u.id = 'quienRes'; u.className = 'v10card v11resp'; u.setAttribute('aria-label', 'Quién responde'); } const c1 = c.querySelector('.v10cols > .v10col'); if (c1 && innerWidth > 1000 && !c1.contains(s)) { if (c1.firstElementChild !== u) c1.prepend(u); } else if (s.nextElementSibling !== u) s.after(u); u.innerHTML = personas(); u.hidden = !u.innerHTML;
  }
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-crtodos]')) return; todos = !todos; D.render(); const b = $('[data-crtodos]'); if (b) b.focus(); });
  const prev = D.render; D.render = function () { if (prev) prev.apply(this, arguments); try { pintar(); } catch (e) { console.error('Correo', e); } };
  try { pintar(); } catch (e) { console.error('Correo', e); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cargar(); });
})();
