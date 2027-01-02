// Despacho V10 · Executive (P190 · 10/12/2026 · Sr. Vela). Capa ejecutiva sobre V9.3: SOLO interfaz.
// · Carril en grupos (Mi despacho · Gestión del CNG · Ámbito personal) y, en móvil, barra Inicio · Asuntos · Asistente · Correo · Más.
// · Inicio: «Mi centro de decisiones», «Desde ayer» y estado de actualización por fuente.
// · Correo: pendientes reales del buzón (mi bandeja / equipo), borradores y reenvíos pedidos (nunca cuentan como respondidos), resueltos.
// · Buscador global (Ctrl K o «/») y menú «Más».
// No hace lecturas ni escrituras nuevas: usa window.DP10 (puente de app.js) y las acciones existentes (data-action, editor, reenvío).
(function () {
  'use strict';
  const D = window.DP10; if (!D) return;
  D.decOn = true; // «A tu firma» deja de repetirse en «Pide tu atención»: lo cubre el centro de decisiones.
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = D.esc;
  const ICON = {
    search: '<path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    more: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const ic = (n, s) => '<svg aria-hidden="true" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + '</svg>';
  const DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const cuando = (iso) => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; return (D.localDay(iso) === D.ymd(D.today()) ? 'hoy ' : DIA[d.getDay()] + ' ' + d.getDate() + ' ') + D.hhmm(iso); };

  // ---------- armazón: carril y barra móvil ----------
  const dock = $('#dock');
  function armazon() {
    if (!dock || dock.dataset.v10armado) return; dock.dataset.v10armado = '1';
    const t = (id) => dock.querySelector('[data-tab="' + id + '"]');
    const lab = (b, txt) => { const s = b && b.querySelector('span'); if (s) s.textContent = txt; };
    lab(t('pTuyo'), 'Asuntos'); lab(t('pCentro'), 'Campo y operación'); lab(t('pReuniones'), 'Agenda y reuniones'); lab(t('pTorneos'), 'Torneos'); lab(t('pClientes'), 'Clientes');
    const correo = document.createElement('button'); correo.type = 'button'; correo.dataset.tab = 'pCorreo';
    correo.innerHTML = ic('mail', 22) + '<span>Correo</span><i id="bCorreo" hidden></i>';
    const orb = $('#orb'); orb.after(correo);
    const secs = dock.querySelectorAll('.rsec'); if (secs[0]) secs[0].textContent = 'Mi despacho';
    const g2 = document.createElement('span'); g2.className = 'rsec'; g2.setAttribute('aria-hidden', 'true'); g2.textContent = 'Gestión del CNG';
    // Orden del carril: Inicio · Asuntos · Correo · Agenda | Gestión: Campo y operación · Torneos · Clientes | Personal
    const reu = t('pReuniones'); correo.after(reu); reu.after(g2); g2.after(t('pCentro')); t('pCentro').after(t('pTorneos')); t('pTorneos').after(t('pClientes'));
    const buscar = document.createElement('button'); buscar.type = 'button'; buscar.className = 'v10buscar'; buscar.id = 'v10Buscar';
    buscar.innerHTML = ic('search', 18) + '<span>Buscar</span><kbd>Ctrl K</kbd>'; buscar.addEventListener('click', abrirBuscador);
    dock.querySelector('.rbrand').after(buscar);
    const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'v10mas'; mas.id = 'v10Mas';
    mas.innerHTML = ic('more', 22) + '<span>Más</span>'; mas.addEventListener('click', abrirMas); dock.appendChild(mas);
  }

  // ---------- Inicio: centro de decisiones ----------
  function decisiones() {
    const vistos = new Set(); const lista = [];
    D.firmaList().concat(D.vencidosEnc()).forEach((it) => { if (!vistos.has(it.id)) { vistos.add(it.id); lista.push(it); } });
    return lista;
  }
  function plazo(it) {
    const n = D.daysUntil(it.fecha_limite);
    if (n === null) return it.prioridad === 'urgente' || it.prioridad === 'alta' ? '<span class="v10p a">Prioridad ' + esc(it.prioridad) + '</span>' : '<span class="v10p">Sin plazo</span>';
    return '<span class="v10p ' + (n < 0 ? 'r' : n <= 1 ? 'a' : '') + '">' + (n < 0 ? 'Vencido ' : 'Plazo ') + esc(D.relDate(it.fecha_limite)) + '</span>';
  }
  const ORIGEN = { informe: 'Informe diario', gmail: 'Correo', agente_correo: 'Correo', equipo: 'Equipo', libreta: 'Libreta', cleopoldo: 'Agente de Reuniones', reunion: 'Reunión', chat: 'Asistente' };
  function renderDecisiones() {
    const el = $('#v10Dec'); if (!el) return;
    const L = decisiones();
    const MAX = 3; let todas = false; try { todas = sessionStorage.getItem('dp10.dec') === 'todas'; } catch (e) { /* */ }
    const filas = (todas ? L : L.slice(0, MAX)).map((it) => {
      const porque = it.detalle || it.novedad || '';
      const rec = it.recomendacion ? '<p class="v10rec"><b>Recomendación del sistema</b> ' + esc(it.recomendacion) + '</p>' : '';
      const fuente = (ORIGEN[it.origen] || it.origen || 'Despacho') + (it.persona ? ' · ' + it.persona : '');
      const req = D.pendingRequest(it);
      return '<article class="v10dec" data-id="' + esc(it.id) + '"><div class="v10dq"><h3>' + esc(D.tituloDe ? D.tituloDe(it) : it.titulo) + '</h3>' +
        '<dl>' + (porque ? '<dt>Por qué</dt><dd>' + esc(porque) + '</dd>' : '') + '<dt>Cuándo</dt><dd>' + plazo(it) + '</dd>' +
        '<dt>Sustento</dt><dd>' + esc(fuente) + (it.enlace ? ' · <a href="' + esc(D.urlOk(it.enlace)) + '" target="_blank" rel="noopener">abrir el original</a>' : '') + (req ? ' · <span class="v10p">' + (req.tipo === 'borrador' ? 'borrador pedido, sin enviar' : 'petición en curso') + '</span>' : '') + '</dd></dl>' + rec + '</div>' +
        '<div class="v10acts"><button type="button" class="v10b pr" data-action="done">Hecho</button><button type="button" class="v10b" data-action="edit">Ficha</button>' +
        '<button type="button" class="v10b" data-action="later">Aplazar</button>' + (it.enlace ? '<button type="button" class="v10b" data-action="mail">Pedir borrador</button>' : '') +
        '<button type="button" class="v10b" data-v10ask="' + esc(it.id) + '">Preguntar</button></div></article>';
    }).join('');
    el.hidden = false;
    el.innerHTML = '<div class="v10h"><h2>Mi centro de decisiones</h2><span class="v10n">' + (L.length ? L.length + (L.length === 1 ? ' espera tu firma' : ' esperan tu firma') : 'nada pendiente') + '</span><span class="v10src">Asuntos de Despacho</span></div>' +
      (L.length ? filas + (L.length > MAX ? '<button type="button" class="v10b v10mas-dec" id="v10DecMas">' + (todas ? 'Ver solo las 3 primeras' : 'Ver las ' + L.length) + '</button>' : '') : '<p class="v10vacio">No hay decisiones a tu firma. Lo que entre por informe, correo o reuniones aparecerá aquí con su plazo.</p>');
  }

  // ---------- Inicio: desde ayer ----------
  function renderCambios() {
    const el = $('#v10Cambios'); if (!el) return;
    const s = D.syncHoy(); const r = D.state.revision; const ayer = D.ymd(new Date(D.today().getTime() - 864e5));
    const hechos = D.state.items.filter((it) => it.estado === 'hecho' && it.hecho_at && D.localDay(it.hecho_at) >= ayer).length;
    const inc = D.state.items.filter((it) => D.open(it) && D.isInc(it) && it.created_at && D.localDay(it.created_at) >= ayer).length;
    const res = r && Array.isArray(r.resueltos_equipo) ? r.resueltos_equipo.length : null;
    const c = [
      ['Asuntos nuevos', s ? s.nuevos : null, 'informe'], ['Cerrados por el informe', s ? s.cerrados : null, 'informe'],
      ['Cerrados por ti', hechos, 'Despacho'], ['Correos resueltos por el equipo', res, 'revisión de correo'], ['Incidencias nuevas', inc, 'Despacho'],
    ];
    el.hidden = false;
    el.innerHTML = '<div class="v10h"><h2>Desde ayer</h2><span class="v10src">' + (s ? 'Informe de ' + esc(cuando(D.state.sync.at)) : 'Sin informe de hoy todavía') + '</span></div><div class="v10chg">' +
      c.map(([t, v, f]) => '<div><b>' + (v === null || v === undefined ? '—' : esc(v)) + '</b><span>' + esc(t) + '</span><small>' + (v === null || v === undefined ? 'no disponible' : esc(f)) + '</small></div>').join('') + '</div>';
  }

  // ---------- estado de actualización por fuente ----------
  function fuentes() {
    const S = D.state; const v = S.vivo; const sy = S.sync; const r = S.revision;
    return [
      ['GolfManager (ventas, ocupación, turnos)', v && v.at, D.gmStale()],
      ['Informe diario', sy && sy.at, D.informeStale()],
      ['Revisión del correo', r && r.at, D.buzonStale()],
    ];
  }
  function renderFresh() {
    const el = $('#v10Fresh'); if (!el) return;
    const F = fuentes(); const malas = F.filter((f) => f[2]).length;
    el.hidden = false; el.className = 'v10fresh' + (malas ? ' warn' : '');
    el.innerHTML = '<i></i>' + (malas ? malas + (malas === 1 ? ' fuente atrasada' : ' fuentes atrasadas') : 'Datos al día');
    el.title = F.map((f) => f[0] + ': ' + (f[1] ? cuando(f[1]) : 'sin lectura') + (f[2] ? ' (' + f[2] + ')' : '')).join('\n');
  }
  function verFuentes() {
    hoja('Actualización de los datos', '<p class="v10vacio">Cada dato dice de dónde sale y a qué hora se leyó.</p><table class="v10t"><tbody>' +
      fuentes().map((f) => '<tr><td>' + esc(f[0]) + '</td><td class="n">' + esc(f[1] ? cuando(f[1]) : '—') + '</td><td>' + (f[2] ? '<span class="v10p a">' + esc(f[2]) + '</span>' : '<span class="v10p ok">al día</span>') + '</td></tr>').join('') +
      '<tr><td>Business Central (contabilidad)</td><td class="n">—</td><td><span class="v10p">sin conectar</span></td></tr></tbody></table>');
  }

  // ---------- Correo ----------
  const C = { vista: 'mio', abierto: {} }; const TOPE = 8;
  D.v10Vista = (k) => { if (k !== 'mio' && k !== 'equipo') return; C.vista = k; try { localStorage.setItem('dp10.correo', k); } catch (e) {} try { D.render(); } catch (e) { renderCorreo(); } }; // V12 (P198): repinta todo (V11 y P195 añaden su parte a Correo)
  D.v10VistaAct = () => C.vista;
  try { const v = localStorage.getItem('dp10.correo'); if (v === 'mio' || v === 'equipo') C.vista = v; /* V12: sin «Todo» */ } catch (e) {}
  // P246 fase 6 · qué piden (la frase que ya escribe el agente de correo en Asuntos) y si hablan de una fecha de los próximos 7 días.
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fechaCerca(t) {
    const h = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' }), h0 = Date.parse(h + 'T00:00:00Z'), Y = +h.slice(0, 4); let mejor = null;
    const mira = (d, m, a) => { d = +d; m = +m; if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return;
      (a ? [+a < 100 ? 2000 + +a : +a] : [Y, Y + 1]).forEach((y) => { const f = new Date(Date.UTC(y, m - 1, d)); if (f.getUTCDate() !== d) return; const n = Math.round((f - h0) / 864e5); if (n >= 0 && n <= 7 && (mejor === null || n < mejor.n)) mejor = { n, txt: n === 0 ? 'hoy' : n === 1 ? 'mañana' : d + ' de ' + MESES[m - 1] }; }); };
    String(t || '').replace(/(^|[^\d\/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d\/])/g, (_, x, d, m, a) => { mira(d, m, a); return ''; })
      .replace(new RegExp('(\\d{1,2}) de (' + MESES.join('|') + ')(?: de (\\d{4}))?', 'gi'), (_, d, m, a) => { mira(d, MESES.indexOf(m.toLowerCase()) + 1, a); return ''; });
    return mejor;
  }
  function correoFicha(p) {
    const L = (D.state.items || []).filter((x) => p.thread_id && x.hilo_id === p.thread_id && x.origen === 'agente_correo').sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
    const u = L[0], prot = L.some((x) => /^Correo con datos protegidos/.test(x.titulo || ''));
    const frase = !prot && u && u.detalle ? String(u.detalle).trim() : '';
    return { p, frase, prot, fecha: prot ? null : fechaCerca((p.asunto || '') + ' · ' + frase), hace: typeof p.dias !== 'number' ? '' : p.dias <= 1 ? 'menos de 24 h' : 'hace ' + p.dias + ' días' };
  }
  // Primero lo que habla de una fecha cercana; después, lo más antiguo.
  // P246 F9 (02/01/2027, Sr. Vela: «mi equipo necesita ayuda»): un compañero que le pide ayuda. Sale de Asuntos (agente de correo, turno suyo), sin esperar a la revisión del buzón.
  const hilos = (p) => String(p.thread_id || '').toLowerCase();
  function pidenAyuda() {
    const sol = D.state.solicitudes || [], vistos = new Set();
    return (D.state.items || []).filter((x) => x.origen === 'agente_correo' && x.estado === 'pendiente' && x.turno === 'sergio' && /^Pide ayuda · /.test(x.novedad || '') && x.hilo_id && x.enlace
      && !sol.some((s) => s.tipo === 'cerrar' && s.estado === 'hecha' && s.enlace === x.enlace && String(s.at || '') > String(x.turno_desde || '')))
      .sort((a, b) => String(a.turno_desde || '').localeCompare(String(b.turno_desde || ''))).filter((x) => !vistos.has(x.hilo_id) && vistos.add(x.hilo_id));
  }
  const haceRato = (t) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 6e4)); return !Number.isFinite(m) ? '' : m < 1 ? 'ahora mismo' : m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.floor(m / 60) + ' h' : m < 2880 ? 'hace 1 día' : 'hace ' + Math.floor(m / 1440) + ' días'; };
  // Orden: quien pide ayuda, lo que habla de una fecha cercana y, después, lo más antiguo. Un hilo sale una vez.
  D.miCorreo = () => { const r = D.state.revision, A = pidenAyuda(), ids = new Set(A.map((x) => String(x.hilo_id).toLowerCase())); if (!(r && Array.isArray(r.pendientes_equipo)) && !A.length) return null;
    const M = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo.filter((p) => p.bandeja === 'Sergio') : [];
    const ay = A.map((x) => { const q = M.find((p) => hilos(p) === String(x.hilo_id).toLowerCase()), prot = /^Correo con datos protegidos/.test(x.titulo || ''), ms = Date.now() - Date.parse(x.turno_desde);
      const p = Object.assign({ thread_id: x.hilo_id, enlace: x.enlace, bandeja: 'Sergio', estado: 'sin respuesta' }, q || {}, { area: 'Tu equipo', asunto: (q && q.asunto) || (prot ? 'Problema de un cliente' : x.titulo), dias: Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 864e5)) : null });
      const f = correoFicha(p); return Object.assign(f, { ayuda: String(x.novedad).split(' · ')[1] || 'Un compañero', desde: x.turno_desde, hace: haceRato(x.turno_desde) }); });
    return ay.concat(M.filter((p) => !ids.has(hilos(p))).map(correoFicha).sort((a, b) => (a.fecha ? a.fecha.n : 99) - (b.fecha ? b.fecha.n : 99) || (b.p.dias ?? -1) - (a.p.dias ?? -1))); };
  function renderCorreo() {
    const el = $('#v10Correo'); if (!el) return;
    const r = D.state.revision;
    const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo.slice().sort((a, b) => (b.dias ?? -1) - (a.dias ?? -1)) : null;
    const res = r && Array.isArray(r.resueltos_equipo) ? r.resueltos_equipo : [];
    const mio = (p) => p.bandeja === 'Sergio';
    const ver = (pend || []).filter((p) => C.vista === 'todo' || (C.vista === 'mio' ? mio(p) : !mio(p)));
    const urg = ver.filter((p) => typeof p.dias === 'number' && (p.dias >= 2 || /reclama/i.test(p.area || '')));
    const resto = ver.filter((p) => !urg.includes(p));
    const sol = (D.state.solicitudes || []).filter((s) => s.estado === 'pendiente' || s.estado === 'error');
    const solTxt = (s) => { const it = s.asunto_id && D.state.items.find((x) => x.id === s.asunto_id); return (s.tipo === 'borrador' ? 'Borrador pedido' : s.tipo === 'recordatorio' ? 'Recordatorio pedido' : s.tipo === 'reenvio' ? 'Reenvío pedido' + (s.para_nombre ? ' a ' + s.para_nombre : '') : s.tipo === 'cerrar' ? 'Cierre pedido (sin respuesta)' + (s.instrucciones ? ' · ' + s.instrucciones : '') : 'Petición') + (it ? ' · ' + it.titulo : ''); };
    const fila = (p) => {
      const d = typeof p.dias === 'number' ? p.dias : null; const k = r.pendientes_equipo.indexOf(p);
      const est = String(p.estado || ''); const pasada = /fecha de servicio pasada/i.test(est); const preg = /^pregunta abierta/i.test(est);
      return '<li class="v10m"><span class="v10age ' + (d >= 3 ? 'r' : d >= 2 ? 'a' : '') + '">' + (d === null ? '—' : d === 0 ? 'hoy' : d + ' d') + '</span>' +
        '<span class="v10mt">' + (p.enlace ? '<a href="' + esc(D.urlOk(p.enlace)) + '" target="_blank" rel="noopener">' + esc(p.asunto || 'Sin asunto') + '</a>' : esc(p.asunto || 'Sin asunto')) +
        '<small>' + esc([p.area, p.bandeja && p.bandeja !== p.area ? 'bandeja ' + p.bandeja : '', preg ? 'pregunta abierta' : est ? 'sin respuesta' : ''].filter(Boolean).join(' · ')) + (pasada ? ' <span class="v10p a">fecha de servicio pasada: responder o cerrar</span>' : '') + '</small></span>' +
        '<span class="v10acts">' + (p.enlace ? '<a class="v10b" href="' + esc(D.urlOk(p.enlace)) + '" target="_blank" rel="noopener">Gmail</a><button type="button" class="v10b" data-v10fwd="' + k + '">Pasar</button>' : '') + '</span></li>';
    };
    const filaMia = (x) => { const p = x.p, d = typeof p.dias === 'number' ? p.dias : null, k = x.ayuda ? 'h:' + p.thread_id : r.pendientes_equipo.indexOf(p), t = x.frase || p.asunto || 'Sin asunto', u = p.enlace ? esc(D.urlOk(p.enlace)) : '';
      return '<li class="v10m pcM"><span class="v10age ' + (d >= 3 ? 'r' : d >= 2 ? 'a' : '') + '">' + (d === null ? '—' : x.ayuda && d < 1 ? 'hoy' : d + ' d') + '</span><span class="v10mt">' + (x.ayuda ? '<span class="v10p a pcF">' + esc(x.ayuda) + ' pide ayuda</span>' : '') + (x.fecha ? '<span class="v10p a pcF">Fecha: ' + esc(x.fecha.txt) + '</span>' : '') + (u ? '<a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t)) +
        '<small>' + esc([x.frase ? p.asunto : '', x.ayuda ? x.hace : p.area, x.prot ? 'datos protegidos: ábrelo en Gmail' : ''].filter(Boolean).join(' · ')) + '</small></span>' +
        '<span class="v10acts">' + (u ? '<a class="v10b" href="' + u + '" target="_blank" rel="noopener">Gmail</a><button type="button" class="v10b" data-v10fwd="' + k + '">Pasar</button>' : '') + '</span></li>'; };
    const corta = (id, L, fn) => { const ab = C.abierto[id]; return '<ul class="v10ml">' + (ab ? L : L.slice(0, TOPE)).map(fn).join('') + '</ul>' + (L.length > TOPE ? '<button type="button" class="v10b v10mas-dec" data-v10abre="' + id + '">' + (ab ? 'Ver solo los ' + TOPE + ' primeros' : 'Ver los ' + L.length) + '</button>' : ''); };
    const grupo = (id, t, L, vacio, nota) => '<section class="v10card" data-v10g="' + id + '"><div class="v10h"><h2>' + t + '</h2><span class="v10n">' + L.length + '</span>' + (nota ? '<span class="v10src">' + nota + '</span>' : '') + '</div>' + (L.length ? corta(id, L, fila) : '<p class="v10vacio">' + vacio + '</p>') + '</section>';
    const porB = {}; (pend || []).forEach((p) => { const b = p.bandeja || 'Sin bandeja'; porB[b] = porB[b] || { n: 0, late: 0 }; porB[b].n++; if (typeof p.dias === 'number' && p.dias >= 2) porB[b].late++; });
    const maxB = Math.max(1, ...Object.values(porB).map((x) => x.n));
    el.innerHTML = '<div class="v10top"><div><h1 class="v10t1">Correo</h1><p class="v10sub">Lo que espera respuesta de verdad. Un borrador no cuenta como respondido. ' + (r && r.at ? 'Comprobado en Gmail ' + esc(cuando(r.at)) + '.' : 'Aún sin revisión del correo.') + '</p></div>' +
      '<div class="v10seg" role="group" aria-label="Bandeja">' + [['mio', 'Mi correo'], ['equipo', 'Clientes y equipo']].map(([k, t]) => '<button type="button" data-v10vista="' + k + '" aria-pressed="' + (C.vista === k) + '">' + t + '</button>').join('') + '</div></div>' +
      (pend === null && !(D.miCorreo() || []).length ? '<p class="v10vacio">Sin datos de correo todavía: el informe y las revisiones lo rellenan.</p>' :
        '<div class="v10cols"><div class="v10col">' + (C.vista === 'mio' ? ((L) => '<section class="v10card" data-v10g="mios"><div class="v10h"><h2>Esperan tu respuesta</h2><span class="v10n">' + L.length + '</span><span class="v10src">primero tu equipo y lo que tiene fecha cercana</span></div>' + (L.length ? corta('mios', L, filaMia) : '<p class="v10vacio">Nadie espera respuesta tuya.</p>') + '</section>')(D.miCorreo() || []) : grupo('urg', 'Urgente', urg, 'Nada urgente en esta bandeja.', 'más de 2 días o reclamación') + grupo('pend', 'Pendiente', resto, 'Nada más pendiente.', 'última palabra del cliente')) +
        '<section class="v10card"><div class="v10h"><h2>Borradores y peticiones en curso</h2><span class="v10n">' + sol.length + '</span><span class="v10src">no cuentan como respuesta</span></div>' +
        (sol.length ? '<ul class="v10ml">' + sol.map((s) => '<li class="v10m"><span class="v10age ' + (s.estado === 'error' ? 'r' : 'a') + '">' + (s.estado === 'error' ? 'error' : 'sin enviar') + '</span><span class="v10mt">' + esc(solTxt(s)) + '<small>' + esc(cuando(s.at)) + '</small></span><span></span></li>').join('') + '</ul>' : '<p class="v10vacio">Ningún borrador ni reenvío pendiente.</p>') + '</section>' + '</div>' +
        '<div class="v10col"><section class="v10card"><div class="v10h"><h2>Por bandeja</h2><span class="v10src">pendientes · en negrita, más de 2 días</span></div><div class="v10bars">' +
        (Object.keys(porB).length ? Object.entries(porB).sort((a, b) => b[1].n - a[1].n).map(([b, x]) => '<div class="v10bar"><span>' + esc(b) + '</span><span class="v10bt"><i style="width:' + Math.round(100 * x.n / maxB) + '%"></i></span><span class="n">' + x.n + (x.late ? ' · <b>' + x.late + '</b>' : '') + '</span></div>').join('') : '<p class="v10vacio">El equipo está al día.</p>') +
        '</div></section><section class="v10card"><div class="v10h"><h2>Informativo</h2></div><p class="v10vacio">Los avisos automáticos (meteorología, RFEG, auditoría de Caddy Master) no cuentan como pendientes: se leen en el informe del día.</p></section></div></div>' +
        '<section class="v10card" data-v10g="res"><div class="v10h"><h2>Resuelto</h2><span class="v10n">' + res.length + '</span><span class="v10src">desde el informe</span></div>' +
        (res.length ? corta('res', res, (x) => '<li class="v10m"><span class="v10age ok">✓</span><span class="v10mt">' + (x.enlace ? '<a href="' + esc(D.urlOk(x.enlace)) + '" target="_blank" rel="noopener">' + esc(x.asunto || '') + '</a>' : esc(x.asunto || '')) + '<small>' + esc([x.quien, x.como].filter(Boolean).join(' · ')) + '</small></span><span></span></li>') : '<p class="v10vacio">Nada resuelto desde el informe.</p>') + '</section>'); // P246 F8: lo resuelto, abajo del todo
    const n = (pend || []).filter((p) => mio(p) && typeof p.dias === 'number' && p.dias >= 2).length;
    const b = $('#bCorreo'); if (b) { b.hidden = !n; b.textContent = n || ''; }
  }

  // ---------- hoja (panel) genérica ----------
  function hoja(titulo, html) {
    let o = $('#v10Hoja');
    if (!o) { o = document.createElement('div'); o.id = 'v10Hoja'; o.className = 'v10ov'; o.hidden = true; o.innerHTML = '<div class="v10sheet" role="dialog" aria-modal="true" aria-labelledby="v10HojaT"><div class="v10sh"><h2 id="v10HojaT"></h2><button type="button" class="v10x" aria-label="Cerrar">×</button></div><div class="v10sb"></div></div>'; document.body.appendChild(o);
      o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('.v10x')) cerrarHoja(); }); }
    $('#v10HojaT', o).textContent = titulo; $('.v10sb', o).innerHTML = html; o.hidden = false; $('.v10x', o).focus();
    return o;
  }
  function cerrarHoja() { const o = $('#v10Hoja'); if (o) o.hidden = true; }

  // ---------- menú «Más» (móvil) ----------
  function abrirMas() {
    const it = [['pPeticiones', 'Peticiones al equipo'], ['pCentro', 'Campo y operación'], ['pTorneos', 'Torneos'], ['pEquipo', 'Equipo'], ['pReuniones', 'Agenda y reuniones'], ['pAuditoria', 'Auditoría Caddy Master']]; // P211 // V12: Clientes está dentro de Correo
    hoja('Más', '<div class="v10menu">' + it.map(([t, n]) => '<button type="button" data-go="' + t + '">' + esc(n) + '</button>').join('') +
      '<button type="button" data-v10="personal">Personal</button><button type="button" data-v10="buscar">Buscar</button><button type="button" data-v10="fuentes">Actualización de los datos</button><button type="button" data-v10="tema">Apariencia</button><button type="button" data-v10="dospasos">Verificación en dos pasos</button></div>');
  }

  // ---------- buscador global ----------
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  let B = { sel: 0, res: [] };
  function indice() {
    const S = D.state; const out = [];
    [['pInicio', 'Inicio'], ['pTuyo', 'Asuntos'], ['pPeticiones', 'Peticiones al equipo'], ['pCorreo', 'Correo'], ['pReuniones', 'Agenda y reuniones'], ['pCentro', 'Campo y operación'], ['pTorneos', 'Torneos'], ['pEquipo', 'Equipo: necesidades, Greenkeeper, Escuela, clientes, material y documentos'], ['pClientes', 'Clientes'], ['pAuditoria', 'Auditoría Caddy Master']].forEach(([t, n]) => out.push({ k: 'Pantalla', t: n, go: t })); // P211
    (S.items || []).filter(D.open).forEach((it) => out.push({ k: (it.ambito || 'cng') === 'personal' ? 'Personal' : 'Asunto', t: it.titulo, sub: [it.persona, it.tema].filter(Boolean).join(' · '), it }));
    const r = S.revision; (r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : []).forEach((p) => out.push({ k: 'Correo', t: p.asunto || 'Sin asunto', sub: [p.area, p.bandeja].filter(Boolean).join(' · '), url: p.enlace }));
    (S.events || []).forEach((e) => out.push({ k: 'Agenda', t: e.titulo, sub: e.dia, go: 'pReuniones' }));
    ((S.eus && S.eus.filas) || []).forEach((c) => out.push({ k: 'Torneo', t: c.nombre, sub: c.fecha_inicio, go: 'pTorneos' }));
    return out;
  }
  function pintarBuscador() {
    const q = norm($('#v10Q').value).trim(); const I = indice();
    B.res = (q ? I.filter((x) => norm(x.t + ' ' + (x.sub || '')).includes(q)) : I.filter((x) => x.k === 'Pantalla' || x.k === 'Asunto')).slice(0, 12);
    B.sel = Math.min(B.sel, Math.max(0, B.res.length - 1));
    $('#v10Res').innerHTML = B.res.length ? B.res.map((x, i) => '<button type="button" class="v10r' + (i === B.sel ? ' on' : '') + '" data-v10r="' + i + '" role="option" aria-selected="' + (i === B.sel) + '"><span class="v10k">' + esc(x.k) + '</span><span class="v10rt">' + esc(x.t) + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>' + (x.url ? ic('ext', 16) : '') + '</button>').join('') : '<p class="v10vacio">Sin resultados.</p>';
  }
  function abrirBuscador() {
    const o = hoja('Buscar', '<input id="v10Q" type="search" placeholder="Asuntos, correos, torneos, reuniones, pantallas…" autocomplete="off" aria-label="Buscar"><div id="v10Res" role="listbox"></div><p class="v10ayuda">↑ ↓ para moverse · Intro para abrir · Esc para cerrar</p>');
    o.classList.add('busca'); B.sel = 0; pintarBuscador(); const q = $('#v10Q'); q.focus();
    q.addEventListener('input', () => { B.sel = 0; pintarBuscador(); });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { B.sel = Math.min(B.sel + 1, B.res.length - 1); pintarBuscador(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { B.sel = Math.max(B.sel - 1, 0); pintarBuscador(); e.preventDefault(); }
      else if (e.key === 'Enter') { elegir(B.res[B.sel]); e.preventDefault(); }
    });
  }
  function elegir(x) {
    if (!x) return; cerrarHoja(); const o = $('#v10Hoja'); if (o) o.classList.remove('busca');
    if (x.it) { if ((x.it.ambito || 'cng') === 'personal') $('#tabPer').click(); D.openEditor(x.it); return; }
    if (x.url) { const u = D.urlOk(x.url); if (u !== '#') window.open(u, '_blank', 'noopener'); return; }
    if (x.go) D.setTab(x.go);
  }

  // ---------- eventos ----------
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-v10r]'); if (r) { elegir(B.res[Number(r.dataset.v10r)]); return; }
    const v = e.target.closest('[data-v10vista]'); if (v) { D.v10Vista(v.dataset.v10vista); return; }
    const ab = e.target.closest('[data-v10abre]'); if (ab) { C.abierto[ab.dataset.v10abre] = !C.abierto[ab.dataset.v10abre]; try { D.render(); } catch (er) { renderCorreo(); } return; } // V12.10.1 (17/12/2026): «Ver los N» repinta todo, para que no se pierdan «Cerrar» (P195) ni las secciones de V11
    const f = e.target.closest('[data-v10fwd]'); if (f) { const rv = D.state.revision; const kf = f.dataset.v10fwd, p = kf.startsWith('h:') ? ((D.miCorreo() || []).find((x) => x.p.thread_id === kf.slice(2)) || {}).p : rv && Array.isArray(rv.pendientes_equipo) ? rv.pendientes_equipo[Number(kf)] : null; if (p && p.enlace) D.openFwd({ equipo: true, titulo: p.asunto || 'Sin asunto', enlace: p.enlace }); return; }
    const a = e.target.closest('[data-v10ask]'); if (a) { const it = D.state.items.find((x) => x.id === a.dataset.v10ask); if (it) { const t = $('#chTxt'); if (t && !t.value) t.value = 'Sobre «' + it.titulo + '»: '; D.openChat(false); } return; }
    const m = e.target.closest('[data-v10]'); if (m) { const k = m.dataset.v10; cerrarHoja(); if (k === 'buscar') abrirBuscador(); else if (k === 'fuentes') verFuentes(); else if (k === 'tema') D.toggleTema(); else if (k === 'dospasos') { const b = document.getElementById('btnDosPasos'); if (b) b.click(); } else if (k === 'personal') $('#tabPer').click(); return; }
    if (e.target.closest('#v10Fresh')) { verFuentes(); return; }
    if (e.target.closest('#v10Hoja [data-go]')) cerrarHoja();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { if (!$('#appView') || $('#appView').hidden) return; e.preventDefault(); abrirBuscador(); return; }
    if (e.key === 'Escape') { const o = $('#v10Hoja'); if (o && !o.hidden) { cerrarHoja(); e.stopPropagation(); } return; }
    if (e.key === '/' && !e.target.matches('input, textarea, select, [contenteditable]') && $('#appView') && !$('#appView').hidden) { e.preventDefault(); abrirBuscador(); }
  }, true);

  armazon();
  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('#v10DecMas')) return;
    try { sessionStorage.setItem('dp10.dec', sessionStorage.getItem('dp10.dec') === 'todas' ? '' : 'todas'); } catch (x) { /* */ }
    renderDecisiones();
  });
  // ---------- asistente: qué puede hacer ahora (interruptores de ajustes, solo lectura) ----------
  function estadoAsistente() {
    const box = $('#chatOverlay .chatbox'); if (!box) return;
    let el = $('#v10ChModo'); if (!el) { el = document.createElement('p'); el.id = 'v10ChModo'; el.className = 'v10chmodo'; const hd = $('.chhd', box); if (hd) hd.after(el); else return; }
    const sw = D.chatSw ? D.chatSw() : null;
    if (!sw) { el.textContent = 'Estado del asistente no disponible.'; return; }
    const on = (v) => v === true;
    const partes = [['Preguntas', on(sw.preguntar)], ['Órdenes', on(sw.ordenes)], ['Enviar correos', on(sw.enviar)], ['Voz', on(sw.extras && sw.extras.voz)]];
    el.innerHTML = partes.map(([t, v]) => '<span class="' + (v ? 'on' : '') + '">' + t + ': ' + (v ? 'sí' : 'apagado') + '</span>').join('');
  }
  { const ov = $('#chatOverlay'); if (ov) new MutationObserver(() => { if (!ov.hidden) estadoAsistente(); }).observe(ov, { attributes: true, attributeFilter: ['hidden'] }); }
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#orb, #hAsist, #chAncho')) setTimeout(estadoAsistente, 400); });

  D.render = function () { renderDecisiones(); renderCambios(); renderFresh(); renderCorreo(); estadoAsistente(); };
  // app.js puede haber pintado ya (sus lecturas terminan antes de que cargue este fichero): primera pintura aquí.
  if (!$('#appView').hidden) { try { D.renderInicio(); } catch (e) { /* */ } D.render(); }
})();
