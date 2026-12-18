// Despacho V13 · diseño de la maqueta V6 (Despacho-CNG-v6.html, aprobada por Sr. Vela el 18/12/2026) · P224 · V13.0.0
// Capa de presentación sobre V12.10.1. No añade escrituras ni llamadas de IA: lee el mismo estado que ya carga app.js (puente window.DP10)
// y reutiliza sus acciones (editor, aplazar, pasar, borrador, asistente, buscador). Las secciones con lógica propia (Asuntos, Correo,
// Reuniones, Torneos, Auditoría, Personal y los bloques únicos de Campo) se conservan y se visten con el lenguaje V6.
// Lo que no tiene fuente se muestra como «No disponible» o «Sin actualizar», nunca como cero.
(function () {
  'use strict';
  const D = window.DP10; if (!D || !D.state) return;
  const H = document.documentElement; H.classList.add('v13');
  const S = D.state; const esc = D.esc;
  const $ = (s, r) => (r || document).querySelector(s);

  // ---------- iconos (trazos de la maqueta V6) ----------
  const P = {
    tune5: 'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m7 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
    speed: 'M3 19a10 10 0 1 1 18 0Zm9-5 5-6M6 13h1m5-7v1m5 6h1m-6 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
    bag: 'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3', food: 'M4 3v6a3 3 0 0 0 6 0V3m-3 0v18m12 0V3c-3 0-5 5-5 10h5',
    fit: 'M5 4l15 15-3 3L2 7l3-3Zm3 3-2 2m5 1-2 2m5 1-2 2m5 1-2 2',
    staff: 'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-1q0-6 9-6M22 17a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5-3v3l2 1',
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    mail: 'M5 4.5h14q3 0 3 3v9q0 3-3 3H5q-3 0-3-3v-9q0-3 3-3ZM3 6l7.6 6a2.3 2.3 0 0 0 2.8 0L21 6',
    tasks: 'M6 3.5h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3Zm1 9 3.5 3.5L17 9',
    agenda: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7.5 3v4m9-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1',
    field: 'M8 18V2l11 4.5L8 10m-3 4a8 3.5 0 1 0 7-1', golf: 'M11 18V2l9 3.8L11 10M7 14c-7 1-7 6 3 7 11 1 15-6 5-7',
    tournaments: 'M6 3h12v5q0 7-6 7T6 8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-4 1h8',
    audit: 'M12 2 3.8 5v6q0 7 8.2 11 8.2-4 8.2-11V5ZM8.5 11.6l2.4 2.5 4.9-5',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16.2 16.2 21 21',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4',
    moon: 'M20.5 14.5A9 9 0 0 1 9.5 3.2a9.2 9.2 0 1 0 11 11.3Z',
    bell: 'M18.5 10c0-9.2-13-9.2-13 0 0 5-2.2 5-2.2 7q0 .8 1.6.8h14.2q1.6 0 1.6-.8c0-2-2.2-2-2.2-7ZM10 21q2 2 4 0M12 2v1.2',
    down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', left: 'm15 6-6 6 6 6', switch: 'm8 9 4-4 4 4m-8 6 4 4 4-4',
    close: 'M6 6l12 12M6 18 18 6', plus: 'M4 12h16M12 4v16', check: 'm4 12 5 5 11-11',
    more: 'M5 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
    settings: 'M10 2h4l.7 2.4 2.1 1.2 2.5-.5 2 3.5-1.8 1.9v3l1.8 1.9-2 3.5-2.5-.5-2.1 1.2L14 22h-4l-.7-2.4-2.1-1.2-2.5.5-2-3.5 1.8-1.9v-3L2.7 8.6l2-3.5 2.5.5 2.1-1.2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    cart: 'M3 4h15l1 2H4zm2 2 2 8m8-8 2 8M3 14h17l2 4h-2m-5 0H9m-5 0H2v-7h4M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm11 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM12 14l2-4m-1-1 3 2',
    team: 'M13.5 8a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 1 1 8.5 0ZM2 21v-1q0-5 7.2-5t7.3 5v1m0-17q6 4 0 8m2 3q4 1 3.5 6',
    euro: 'M19 5a8.6 8.6 0 1 0 0 14M3 10h12M3 14h11', clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2',
    user: 'M16.5 8a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM4 21q0-6 8-6t8 6',
    info: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 11.7v5M12 7.5v.1',
    pen: 'm4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zm10-10 5 5M3 21h18',
    pin: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    out: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    alert: 'M12 3 2 20h20L12 3Zm0 7v4m0 3v.1', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  };
  const icon = (n, s, c) => '<svg class="i ' + (c || '') + '" xmlns="http://www.w3.org/2000/svg" width="' + (s || 21) + '" height="' + (s || 21) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[n] || P.info) + '"/></svg>';
  // Las clases de la maqueta llevan el prefijo k- para no chocar con las de las versiones anteriores (v13-base.css).
  const K = (html) => String(html).replace(/class="([^"]*)"/g, (a, c) => 'class="' + c.split(/\s+/).filter(Boolean).map((t) => t.charAt(0) === '!' ? t.slice(1) : 'k-' + t).join(' ') + '"');
  const btn = (a, html, css, name) => '<button type="button" class="' + (css || '') + '" data-v6a="' + esc(a) + '"' + (name ? ' aria-label="' + esc(name) + '" title="' + esc(name) + '"' : '') + '>' + html + '</button>';
  const ib = (a, i, n, cls) => btn(a, icon(i, 20), 'ib ' + (cls || ''), n);
  const orb = '<span class="orb" aria-hidden="true"></span>';
  const seal = '<span class="seal" role="img" aria-label="Centro Nacional de Golf"></span>';
  const trail = icon('right', 18, 'trail');
  const badge = (s, c, extra) => '<span class="tag ' + (c || 'blue') + ' ' + (extra || '') + '">' + esc(s) + '</span>';
  const box = (i, c) => '<span class="iconbox ' + c + '">' + icon(i, 22) + '</span>';
  const row = (a, i, c, t, s, tag) => btn(a, box(i, c) + '<span class="copy"><b>' + esc(t) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' + (tag || '') + trail, 'item');
  const head = (title, act, txt, n) => '<div class="line sectionhead"><div class="row"><h2>' + esc(title) + '</h2>' + (n !== undefined && n !== '' ? '<span class="num">' + esc(n) + '</span>' : '') + '</div>' + (act ? btn(act, txt, 'textbtn') : '') + '</div>';
  const group = (title, body, a, link, n) => '<section class="card listcard">' + head(title, a, link, n) + body + '</section>';
  const list = (rows) => '<div>' + rows.map(([t, v]) => '<div class="datarow"><span>' + esc(t) + '</span><b>' + esc(v) + '</b></div>').join('') + '</div>';
  const info = (title, text) => '<div class="tint"><h3>' + esc(title) + '</h3><div class="msg">' + esc(text) + '</div></div>';
  const primary = (a, t) => btn(a, t, 'primary'), secondary = (a, t) => btn(a, t, 'secondary');
  const navLink = (a, t) => btn(a, esc(t) + icon('right', 15), 'textbtn navLink');
  const segments = (a, items, active) => '<div class="seg">' + Object.entries(items).map(([v, l]) => '<button type="button" data-v6a="' + a + ':' + v + '" aria-pressed="' + (v === active) + '" class="choice ' + (v === active ? 'active' : '') + '">' + esc(l) + '</button>').join('') + '</div>';
  const empty = (t) => '<div class="empty">' + icon('check', 24) + esc(t) + '</div>';
  const cantidad = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const ND = 'No disponible';

  // ---------- tiempo (Europe/Madrid) ----------
  const TZ = 'Europe/Madrid';
  const hoyYmd = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
  const addYmd = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const hm = (iso) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); };
  const dayName = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const shortDay = (d) => new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
  const toMinute = (s) => { const m = String(s || '').trim().match(/^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/); return m ? +m[1] * 60 + (+m[2]) : null; };
  const fmtTime = (n) => Number.isFinite(n) ? String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0') : '—';
  const nowMin = () => toMinute(hm(new Date().toISOString()));
  const madridTime = (s) => { if (toMinute(s) !== null) return fmtTime(toMinute(s)); return hm(s); };

  // ---------- cifras ----------
  const money = (n) => typeof n === 'number' && isFinite(n) ? n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : ND;
  const importe = (n) => typeof n === 'number' && n < 0 ? '−' + money(-n) : money(n);
  const euro0 = (n) => typeof n === 'number' && isFinite(n) ? Math.round(n).toLocaleString('de-DE') + ' €' : ND;
  const digits = (n) => Number.isFinite(n) ? Number(n).toLocaleString('de-DE') : '—';

  // ---------- fuentes (las mismas que ya lee app.js) ----------
  // negocio_vivo 'reservas' (D4 · GolfManager cada hora): reservas por unidad, alquileres, turnos y fichajes, ventas de hoy.
  function vivo() { const v = S.vivo; const d = v && v.datos; return d && d.fecha === hoyYmd() && d.unidades ? d : null; }
  const vivoHora = () => { const d = vivo(); return d ? hm(d.generado || (S.vivo && S.vivo.at)) : ''; };
  const ventasHoy = () => { const d = vivo(); const vh = d && d.unidades.ventas_hoy; return vh && vh.version === 'P86' && vh.fecha === hoyYmd() && typeof vh.total === 'number' ? vh : null; };
  const syncHoy = () => (D.syncHoy ? D.syncHoy() : null);
  const campo = () => { try { return D.v12campoHoy ? D.v12campoHoy() : null; } catch (e) { return null; } };
  const unidad = (o, k, f) => { const u = o && o[k]; return u && typeof u[f] === 'number' ? u[f] : null; };

  // ---------- estado de la vista ----------
  const NAV = { home: 'Inicio', tasks: 'Asuntos', mail: 'Correo', agenda: 'Agenda', field: 'Campo', staff: 'Fichajes', tournaments: 'Torneos', audit: 'Auditoría' };
  const LEG = { home: 'pInicio', tasks: 'pTuyo', mail: 'pCorreo', agenda: 'pReuniones', field: 'pCentro', staff: 'pInicio', tournaments: 'pTorneos', audit: 'pAuditoria' };
  const V = { page: 'home', dayKey: null, dept: 'all', stateKey: 'all', needle: '', unitFilter: 'all', trend: 'Golf', barIndex: null, agendaDate: null, edicion: null, seen: '' };
  try { const p = sessionStorage.getItem('dp13.page'); if (p && (NAV[p] || p === 'personal')) V.page = p; } catch (e) { /* */ }
  const ORDEN = ['field', 'tournaments', 'staff', 'mail', 'audit', 'sales'];
  function portada() { try { const x = JSON.parse(localStorage.getItem('dp13.portada') || 'null'); if (Array.isArray(x) && x.length && x.every((k) => ORDEN.includes(k))) return x; } catch (e) { /* */ } return ORDEN.slice(); }

  // ---------- tema ----------
  const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() { const t = H.getAttribute('data-theme'); return t === 'dark' || ((!t || t === 'auto') && mqDark.matches); }
  function syncTheme() { H.classList.toggle('v13dark', isDark()); const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', isDark() ? '#0d1522' : '#f3f5f9'); }
  function toggleTheme() { const next = isDark() ? 'light' : 'dark'; try { localStorage.setItem('dp6.theme', next); } catch (e) { /* */ } H.setAttribute('data-theme', next); syncTheme(); render(true); toast(next === 'dark' ? 'Modo oscuro' : 'Modo claro'); }
  new MutationObserver(syncTheme).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  mqDark.addEventListener('change', () => { syncTheme(); render(true); });
  syncTheme();

  // ---------- armazón ----------
  let cont, frame, rail, main, hdr, pages, dock, layer, toastEl, lastFocus, toastT;
  function armar() {
    if (cont) return;
    cont = document.createElement('div'); cont.id = 'v6cont';
    frame = document.createElement('div'); frame.id = 'v6frame';
    rail = document.createElement('div'); rail.id = 'v6rail'; rail.className = 'v6';
    main = document.createElement('main'); main.id = 'v6main'; main.tabIndex = -1;
    const wrap = document.createElement('div'); wrap.className = 'v13wrap';
    hdr = document.createElement('div'); hdr.id = 'v6head'; hdr.className = 'v6';
    pages = document.createElement('div'); pages.id = 'v6pages'; pages.className = 'v6';
    dock = document.createElement('div'); dock.id = 'v6dock'; dock.className = 'v6';
    layer = document.createElement('div'); layer.id = 'v6layer'; layer.className = 'v6';
    toastEl = document.createElement('div'); toastEl.id = 'v6toast'; toastEl.setAttribute('role', 'status');
    const app = $('#appView');
    app.parentNode.insertBefore(cont, app);
    wrap.append(hdr, pages, app); main.append(wrap);
    frame.append(rail, main, dock, layer, toastEl); cont.append(frame);
    // El asistente se abre bajo demanda como panel (diseño V6), sin quedar fijo a la derecha en ordenador.
    try { localStorage.setItem('dp9.panel', 'cerrado'); } catch (e) { /* */ }
    if (H.classList.contains('v9dock')) { const c = $('#chCerrar'); if (c) c.click(); }
    cont.addEventListener('click', onClick);
    layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
    layer.addEventListener('submit', onSubmit);
    layer.addEventListener('input', onInput);
    pages.addEventListener('input', onInput);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && layer.firstChild) { close(); } });
    ocultarDuplicados();
  }
  // En Campo se conservan de la vista anterior solo los bloques que no tienen equivalente V6 (incidencias, reglas y avisos, lo que viene).
  function ocultarDuplicados() {
    ['tiles', 'opTiempo', 'dHoy', 'neg', 'dOp', 'dTurnos', 'v12Campo'].forEach((id) => { const el = document.getElementById(id); if (el) el.classList.add('v13oculto'); });
  }

  // ---------- capa (paneles de detalle) ----------
  function panel(title, body, focus) {
    if (!layer.firstChild) lastFocus = document.activeElement;
    frame.querySelectorAll('#v6rail,#v6main,#v6dock').forEach((x) => { x.inert = true; });
    layer.innerHTML = K('<section class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="line sheethead"><div class="row"><b>' + esc(title) + '</b></div>' + ib('close', 'close', 'Cerrar') + '</div><div class="stack">' + body + '</div></section>');
    const f = focus ? layer.querySelector(focus) : layer.querySelector('[data-v6a="close"]'); if (f) f.focus({ preventScroll: true });
  }
  function close() { layer.innerHTML = ''; frame.querySelectorAll('#v6rail,#v6main,#v6dock').forEach((x) => { x.inert = false; }); if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); }
  function toast(t) { clearTimeout(toastT); toastEl.textContent = t; toastT = setTimeout(() => { toastEl.textContent = ''; }, 2900); }

  // ---------- carril, cabecera y barra móvil ----------
  function nombre() { const g = ($('#greet') && $('#greet').textContent) || ''; const m = g.match(/,\s*([^\s,.!]+)/); return m ? m[1] : 'Sergio'; }
  function counts() {
    return { tasks: prioridades().length, mail: correo().mios, staff: (() => { const m = teamModel('hoy'); return m && m.read ? totals(m.items).alerts : 0; })(), audit: auditoria().pend || 0 };
  }
  function navbtn(k, c) {
    const n = c[k]; const act = V.page === k;
    return '<button type="button" data-go6="' + k + '" data-v6a="go:' + k + '" class="navbtn ' + (act ? 'active' : '') + '" ' + (act ? 'aria-current="page"' : '') + ' aria-label="' + NAV[k] + '" title="' + NAV[k] + '">' + icon(k) + '<span class="navtxt">' + NAV[k] + '</span>' + (n ? '<span class="num">' + n + '</span>' : '') + '</button>';
  }
  function pintarRail() {
    const c = counts(); const nm = nombre();
    rail.innerHTML = K('<aside aria-label="Barra lateral"><div class="brand row">' + seal + '<div><b>Despacho</b><small>Dirección Deportiva</small></div></div>' +
      btn('search', icon('search', 18) + '<span>Buscar</span><kbd>Ctrl K</kbd>', 'searchbtn', 'Buscar en Despacho') +
      '<nav aria-label="Principal"><div class="group">Mi despacho</div>' + ['home', 'tasks', 'mail', 'agenda'].map((k) => navbtn(k, c)).join('') +
      '<div class="group">Gestión del CNG</div>' + ['field', 'staff', 'tournaments', 'audit'].map((k) => navbtn(k, c)).join('') + '</nav><div class="grow"></div>' +
      btn('personal', icon('user') + '<span class="navtxt">Personal</span>', 'navbtn ' + (V.page === 'personal' ? 'active' : ''), 'Personal') +
      btn('prefs', icon('settings') + '<span class="navtxt">Ajustes</span>', 'navbtn', 'Ajustes') +
      btn('profile', '<span class="avatar">' + esc(nm.slice(0, 1).toUpperCase()) + 'V</span><div class="grow"><b>' + esc(nm) + ' Vela</b><small>Dirección Deportiva</small></div>' + icon('switch', 16), 'account row', 'Perfil y acceso') + '</aside>');
  }
  function fechaLarga() { return cap(new Date().toLocaleDateString('es-ES', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
  function pintarCabecera() {
    const home = V.page === 'home'; const t = V.page === 'personal' ? 'Personal' : NAV[V.page];
    const al = avisos().length;
    const stamp = home ? (vivoHora() ? ' · GolfManager ' + vivoHora() : '') : '';
    hdr.innerHTML = K('<header class="top line"><div class="row tit">' + (home ? btn('profile', seal + '<div><b>Despacho</b><small class="mobdate">' + esc(new Date().toLocaleDateString('es-ES', { timeZone: TZ, day: 'numeric', month: 'short' })) + esc(stamp) + '</small></div>', 'mobile mobrand', 'Perfil y acceso') : '') +
      '<h1 class="' + (home ? 'homeTitle' : '') + '">' + esc(t) + '</h1><span class="date">' + esc(fechaLarga()) + '<span class="fixedStamp">' + esc(stamp) + '</span></span></div><div class="actions">' +
      btn('ask', orb + 'Asistente', 'orbwrap') + ib('search', 'search', 'Buscar', 'mobile') + ib('theme', isDark() ? 'sun' : 'moon', isDark() ? 'Modo claro' : 'Modo oscuro') + ib('alerts', 'bell', 'Avisos' + (al ? ' · ' + al : ''), al && V.seen !== firmaAvisos() ? 'alert' : '') + '</div></header>');
  }
  function pintarDock() {
    const d = (k) => btn('go:' + k, icon(k, 22) + NAV[k], 'tap ' + (V.page === k ? 'active' : ''));
    dock.innerHTML = K('<nav class="dock" aria-label="Navegación móvil">' + d('home') + d('tasks') + btn('ask', orb + 'Asistente', 'ask') + d('mail') + btn('more', icon('more', 23) + 'Más', ['home', 'tasks', 'mail'].includes(V.page) ? '' : 'active') + '</nav>');
  }

  // ---------- asuntos: prioridades con las reglas de app.js ----------
  const PRIO = { urgente: 0, alta: 1, normal: 2, baja: 3 };
  function prioridades() {
    const cng = S.items.filter((it) => (it.ambito || 'cng') === 'cng' && D.open(it) && !D.snoozed(it));
    const firma = cng.filter((it) => (it.tipo === 'tarea' || !it.tipo) && !D.blocker(it) && !D.isInc(it))
      .filter((it) => it.prioridad === 'urgente' || it.prioridad === 'alta' || (D.daysUntil(it.fecha_limite) !== null && D.daysUntil(it.fecha_limite) <= 1));
    const enc = cng.filter((it) => it.tipo === 'seguimiento' && D.daysUntil(it.fecha_limite) !== null && D.daysUntil(it.fecha_limite) <= 0);
    const vistos = new Set(); const L = [];
    firma.concat(enc).forEach((it) => { if (!vistos.has(it.id)) { vistos.add(it.id); L.push(it); } });
    return L.sort((a, b) => D.urgency(a) - D.urgency(b));
  }
  const ORIGEN = { informe: 'Informe diario', gmail: 'Correo', equipo: 'Equipo', libreta: 'Libreta', cleopoldo: 'Agente de Reuniones', reunion: 'Reunión', chat: 'Asistente', eustaquio: 'Agente de Torneos' };
  function lineaAsunto(it) {
    const n = D.daysUntil(it.fecha_limite); const venc = n !== null && n < 0;
    const req = D.pendingRequest(it);
    const sub = [it.tema || ORIGEN[it.origen] || 'Despacho', req ? (req.tipo === 'borrador' ? 'Borrador pedido' : 'Petición en curso') : it.tipo === 'seguimiento' ? 'Seguimiento' : (it.prioridad === 'urgente' || it.prioridad === 'alta') ? 'A tu firma' : 'Plazo cercano'].join(' · ');
    const lim = n === null ? (it.prioridad ? cap(it.prioridad) : 'Sin plazo') : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : venc ? D.relDate(it.fecha_limite) : D.relDate(it.fecha_limite);
    const ic = it.tipo === 'seguimiento' ? 'team' : it.enlace ? 'mail' : /torneo|competic/i.test((it.tema || '') + ' ' + (it.titulo || '')) ? 'tournaments' : 'tasks';
    return btn('task:' + it.id, '<span class="mark5">' + icon(ic, 19) + '</span><span class="content5"><strong>' + esc(it.titulo || 'Asunto sin título') + '</strong><small>' + esc(sub) + '</small></span><span class="limit5">' + esc(cap(lim)) + (venc ? '<em>Vencido</em>' : n === 0 ? '<em>Vence hoy</em>' : '') + '</span>' + icon('right', 15, 'go5'), 'decision5' + (venc ? ' late5' : ''));
  }

  // ---------- agenda ----------
  function citas() {
    const ahora = Date.now();
    return (S.events || []).filter((e) => !e.todo_el_dia && !D.isTorneo(e) && !D.isReserva(e) && e.inicio && (e.fin ? new Date(e.fin).getTime() > ahora : new Date(e.inicio).getTime() > ahora - 3600e3))
      .sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  }
  function lineaCita(e, idx) {
    const ini = new Date(e.inicio).getTime(), fin = e.fin ? new Date(e.fin).getTime() : ini, ahora = Date.now();
    const d = new Date(e.inicio).toLocaleDateString('en-CA', { timeZone: TZ }); const hoy = hoyYmd();
    const dia = d === hoy ? '' : d === addYmd(hoy, 1) ? 'Mañana' : cap(shortDay(d));
    const actual = ini <= ahora && ahora < fin; const delta = Math.round((ini - ahora) / 60000);
    const focus = idx === 0 && d === hoy;
    const sello = actual ? 'En curso' : focus && delta >= 0 && delta < 60 ? (delta ? 'En ' + delta + ' min' : 'Ahora') : '';
    const lugar = e.ubicacion || (e.enlace ? 'En línea' : '');
    return btn('event:' + e.id, '<span class="time5">' + esc(hm(e.inicio)) + '</span><span class="track5" aria-hidden="true"><i></i></span><span class="content5"><strong>' + esc(D.evName ? D.evName(e) : e.titulo) + '</strong><small>' + (dia ? '<b>' + esc(dia) + '</b>' + (lugar ? ' · ' : '') : '') + esc(lugar || (dia ? '' : 'Sin ubicación')) + '</small></span>' + (sello ? '<span class="soon5">' + esc(sello) + '</span>' : '') + icon('right', 15, 'go5'), 'meet5' + (focus ? ' imminent5' : ''));
  }

  // ---------- correo ----------
  function correo() {
    const r = S.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null;
    const mios = pend ? pend.filter((p) => p.bandeja === 'Sergio') : null;
    const borr = (S.solicitudes || []).filter((s) => s.tipo === 'borrador' && (s.estado === 'pendiente' || s.estado === 'error')).length;
    return { ok: !!pend, mios: mios ? mios.length : 0, viejos: mios ? mios.filter((p) => typeof p.dias === 'number' && p.dias >= 2).length : 0, equipo: pend ? pend.length - mios.length : 0, borr, at: r && r.at };
  }

  // ---------- auditoría (P211) ----------
  function auditoria() {
    const A = window.DP211; if (!A || !A.datos) return { ok: false, error: A && A.error };
    const anot = new Set((A.anot || []).map((x) => x.codigo));
    const casos = Array.isArray(A.datos.casos) ? A.datos.casos : [];
    const pend = casos.filter((c) => !anot.has(c.codigo));
    return { ok: true, casos: casos.length, pend: pend.length, evaluado: A.datos.evaluado, veredicto: A.datos.veredicto, fecha: A.datos.fechaTexto || A.datos.fecha, at: A.at, primero: pend[0] };
  }

  // ---------- torneos (competiciones, Agente de Torneos) ----------
  // Mismo rótulo que la ficha del Agente de Torneos (app.js EUS_COD).
  const EUS_COD = { P: 'Propio CNG', F: 'Federación', PO: 'Pool', PR: 'Profesional', PB: 'Pruebas RFEG', A: 'Amateur', AB: 'Abierto', B: 'Benéfico' };
  function proximoTorneo() {
    const E = S.eus; if (!E || !E.cargado) return { ok: false };
    const hoy = hoyYmd();
    const L = (E.filas || []).filter((c) => c.cuenta_torneo !== false && c.fecha_fin >= hoy && !/cancel|anulad|aplazad/i.test(c.estado || '')).sort((a, b) => String(a.fecha_inicio).localeCompare(String(b.fecha_inicio)));
    return { ok: true, c: L[0] || null, mismoDia: L[0] ? L.filter((c) => c.fecha_inicio === L[0].fecha_inicio).length : 0, decisiones: ((E.estado && E.estado.alertas) || []).filter((x) => x.nivel === 'decision').length };
  }

  // ---------- turnos y fichajes (GolfManager · D4 P81/P196). Un turno previsto nunca se presenta como presencia confirmada. ----------
  const AREAS = ['Caddy Master', 'Gestión de Juego', 'Fitting'];
  const labels = { inside: 'Dentro', out: 'Salió', missing: 'Sin fichar', later: 'Por entrar', near: 'Inicio de turno', absent: 'Ausencia', plan: 'Previsto', scheduled: 'En horario', past: 'Turno finalizado', unknown: 'Sin horario', review: 'Revisar registro', none: 'Sin registro' };
  const tones = { inside: 'green', out: 'gray', missing: 'red', later: 'blue', near: 'blue', absent: 'gray', plan: 'blue', scheduled: 'blue', past: 'gray', unknown: 'gray', review: 'amber', none: 'gray' };
  function parsePunch(p, day, has, at) {
    const start = toMinute(p.desde), end = toMinute(p.hasta), off = !!p.ausente;
    const tin = has && !off ? toMinute(p.entrada) : null, tout = has && !off ? toMinute(p.salida) : null;
    const late = tin !== null && start !== null && tin > start + 5, diff = tin !== null && start !== null ? tin - start : null;
    const planned = !off && start !== null && end !== null && start <= at && at < end;
    let status = 'unknown';
    if (off) status = 'absent';
    else if (day === 'manana') status = start === null || end === null ? 'unknown' : 'plan';
    else if (!has) status = planned ? 'scheduled' : start === null || end === null ? 'unknown' : end <= at ? 'past' : 'plan';
    else if ((p.entrada && tin === null) || (p.salida && tout === null) || (tout !== null && tin === null) || (tin !== null && (tin > at || (tout !== null && (tout < tin || tout > at))))) status = 'review';
    else if (tout !== null) status = 'out';
    else if (tin !== null) status = 'inside';
    else if (start === null) status = 'unknown';
    else if (start > at) status = 'later';
    else if (at <= start + 5) status = 'near';
    else if (end !== null && end <= at) status = 'none';
    else status = 'missing';
    return { name: p.nombre || 'Sin nombre', role: p.rol || 'Sin puesto', start, end, off, planned, tin, tout, diff, late, status, alert: late || ['missing', 'review', 'none'].includes(status) };
  }
  function teamModel(key) {
    key = key || V.dayKey || autoDay();
    const d = vivo(); const info = d && d.unidades.turnos;
    if (!info || info.version !== 'P81' || !info[key]) return null;
    const groups = info[key], read = key === 'hoy' && info.fichajes === true, clock = read ? madridTime(info.fichajes_leidos) : '', at = toMinute(clock) ?? nowMin();
    if (at === null || typeof groups !== 'object' || !Object.values(groups).some(Array.isArray)) return null;
    const names = [...new Set(AREAS.concat(Object.keys(groups)))], items = [];
    for (const a of names) { if (!Array.isArray(groups[a])) continue; const rows = groups[a].filter((x) => x && typeof x === 'object').map((x) => Object.assign(parsePunch(x, key, read, at), { area: a })); rows.sort((p, q) => (p.start ?? 1e5) - (q.start ?? 1e5)); items.push(...rows); }
    items.forEach((p, i) => { p.id = i; });
    const known = names.filter((a) => Array.isArray(groups[a]));
    return { items, names, known, read, at, clock, key, fichajes: info.fichajes, partial: known.length < names.length };
  }
  const autoDay = () => (nowMin() ?? 0) >= 19 * 60 ? 'manana' : 'hoy';
  function totals(items) {
    const n = (k) => items.filter((p) => p.status === k).length;
    return { inside: n('inside'), missing: n('missing'), later: n('later'), absent: n('absent'), out: n('out'), late: items.filter((p) => p.late).length, all: items.filter((p) => !p.off).length, planned: items.filter((p) => p.planned).length, alerts: items.filter((p) => p.alert).length, review: n('review') + n('none'), near: n('near') };
  }

  // ---------- avisos ----------
  function avisos() {
    const L = [];
    prioridades().filter((it) => { const n = D.daysUntil(it.fecha_limite); return n !== null && n < 0; }).forEach((it) => L.push(['task:' + it.id, 'tasks', 'red', it.titulo, 'Plazo vencido ' + D.relDate(it.fecha_limite)]));
    const m = teamModel('hoy'); if (m && m.read) { const z = totals(m.items); if (z.alerts) L.push(['go:staff', 'staff', 'amber', cantidad(z.alerts, 'fichaje por revisar', 'fichajes por revisar'), 'Lectura de las ' + m.clock]); }
    const c = correo(); if (c.viejos) L.push(['go:mail', 'mail', 'amber', cantidad(c.viejos, 'correo tuyo con más de 2 días', 'correos tuyos con más de 2 días'), 'Correo']);
    if (c.borr) L.push(['go:mail', 'mail', 'blue', cantidad(c.borr, 'borrador sin enviar', 'borradores sin enviar'), 'Un borrador no cuenta como respuesta']);
    const a = auditoria(); if (a.ok && a.pend) L.push(['go:audit', 'audit', 'amber', cantidad(a.pend, 'caso sin anotación', 'casos sin anotación'), 'Auditoría de Caddy Master']);
    const inc = S.items.filter((it) => D.open(it) && D.isInc(it)); if (inc.length) L.push(['legacy:pCentro:dInc', 'alert', 'red', cantidad(inc.length, 'incidencia abierta', 'incidencias abiertas'), inc[0].titulo || '']);
    const al = (Array.isArray(S.vig) ? S.vig : []).filter((r) => r.activa && r.en_alerta); if (al.length) L.push(['legacy:pCentro:dVig', 'eye', 'red', cantidad(al.length, 'regla en alerta', 'reglas en alerta'), al[0].titulo || '']);
    const t = proximoTorneo(); if (t.ok && t.decisiones) L.push(['go:tournaments', 'tournaments', 'amber', cantidad(t.decisiones, 'decisión de torneos', 'decisiones de torneos'), 'Agente de Torneos']);
    return L;
  }
  const firmaAvisos = () => avisos().map((x) => x[0] + x[3]).join('|');

  // ---------- INICIO ----------
  // Sin conexión y sin copia guardada: las listas vacías no significan «nada pendiente».
  const caido = () => !!S.loadErr && !S.snapAt;
  function estadoCampo() {
    const c = campo();
    if (!c || c.sinParte) return { abierto: null, txt: c && c.sinParte ? 'Parte de campo de hoy sin recibir' : 'Parte de campo sin recibir', c };
    const inst = (c.inst || []).find((i) => /campo de golf/i.test(i.nombre || '')) || null;
    const est = inst ? String(inst.estado || '').toLowerCase() : '';
    const det = inst && inst.detalle ? String(inst.detalle).replace(/\.$/, '') : '';
    const desde = det.match(/desde las?\s*(\d{1,2}[:.]\d{2})/i);
    if (/^abiert/.test(est)) return { abierto: true, txt: 'Campo abierto' + (desde ? ' desde las ' + desde[1].replace('.', ':') : ''), c };
    if (/^cerrad/.test(est)) return { abierto: false, txt: 'Campo cerrado' + (det && !/^cerrad/i.test(det) ? ' · ' + det : ''), c };
    return { abierto: null, txt: 'Estado del campo: ' + (inst ? (inst.estado || 'sin dato') : 'sin dato en el parte'), c };
  }
  const lowBug = (b) => { let t = String(b || '').trim(); if (!t) return ''; if (/^[^a-záéíóúñ]+$/.test(t)) t = t.toLowerCase(); if (/buggi/i.test(t)) return t.charAt(0).toUpperCase() + t.slice(1); return 'Buggies ' + t.charAt(0).toLowerCase() + t.slice(1); };
  function conditions(esCampo) {
    const { c } = estadoCampo(); if (!c || c.sinParte) return '<div class="courseNotes"><span>' + icon('info', 18) + 'Bandera, green y buggies: sin parte de hoy</span></div>';
    const v = (x) => x ? esc(x) : 'sin dato';
    const nota = !esCampo && c.nota ? '<span>' + icon('pin', 17) + esc(String(c.nota).replace(/\.$/, '').slice(0, 60)) + '</span>' : '';
    return '<div class="courseNotes"><span>' + icon('golf', 18) + 'Bandera ' + v(c.bandera) + '</span><span>' + icon('speed', 18) + '<em class="velFull">Velocidad de green ' + v(c.green) + '</em><em class="velShort">Vel. green ' + v(c.green) + '</em></span><span>' + icon('cart', 20) + esc(lowBug(c.buggies) || 'Buggies: sin dato') + '</span>' + nota + '</div>';
  }
  function saludo() { const h = (nowMin() ?? 600) / 60; return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }
  function hero(esCampo) {
    const e = estadoCampo(); const n = prioridades().length, m = citas().filter((x) => new Date(x.inicio).toLocaleDateString('en-CA', { timeZone: TZ }) === hoyYmd()).length;
    const beacon = e.abierto === true ? '' : e.abierto === false ? ' closed' : ' unknown';
    const titulo = esCampo ? (e.c && e.c.nota ? String(e.c.nota).replace(/\.$/, '') : e.txt) : saludo() + ', ' + nombre();
    return '<section class="hero arHero ' + (esCampo ? 'courseBanner' : '') + '"><div class="arTop"><span class="arOpen"><i class="beacon' + beacon + '"></i>' + esc(e.txt) + '</span>' + btn('part', 'Ver parte ' + icon('right', 15), 'toPart') + '</div>' +
      '<div class="arHeadline"><h2>' + esc(titulo) + '</h2>' + (esCampo ? '' : '<p>' + btn('go:tasks', n ? cantidad(n, 'asunto pendiente', 'asuntos pendientes') : caido() ? 'Asuntos no disponibles' : 'Sin asuntos pendientes', 'jumpNote') + ' · ' + btn('go:agenda', m ? cantidad(m, 'cita por delante', 'citas por delante') : caido() ? 'Agenda no disponible' : 'Sin más citas hoy', 'jumpNote') + '</p>') + '</div>' + conditions(esCampo) + '</section>';
  }
  function estadoInicio() {
    const d = vivo(); const u = d && d.unidades;
    const golfT = unidad(u && u.hoy, 'Golf', 'reservas'), golfH = unidad(u && u.hoy_hechas, 'Golf', 'reservas') ?? (golfT !== null ? 0 : null);
    const escT = unidad(u && u.hoy, 'Escuela', 'reservas'), escH = unidad(u && u.hoy_hechas, 'Escuela', 'reservas') ?? (escT !== null ? 0 : null);
    const hv = vivoHora();
    const field = d ? { icon: 'golf', label: 'Campo y escuela', title: golfT === null ? 'Golf: ' + ND.toLowerCase() : cantidad(Math.max(0, golfT - golfH), 'jugador por salir', 'jugadores por salir'), note: (escT === null ? 'Clases: no disponible' : cantidad(Math.max(0, escT - escH), 'clase pendiente', 'clases pendientes')) + ' · ' + hv, a: 'go:field' }
      : { icon: 'golf', label: 'Campo y escuela', title: 'Sin actualizar', note: 'GolfManager sin lectura de hoy', a: 'go:field', attention: true };
    const t = proximoTorneo();
    const tournaments = (S.eus && S.eus.error) ? { icon: 'tournaments', label: 'Torneos', title: 'No disponible', note: 'Lectura de competiciones fallida', a: 'go:tournaments', attention: true }
      : !t.ok ? { icon: 'tournaments', label: 'Torneos', title: 'Cargando calendario…', note: 'Competiciones del CNG', a: 'go:tournaments' }
      : t.c ? { icon: 'tournaments', label: 'Torneos', title: t.c.nombre || t.c.nombre_oficial || 'Torneo', note: cap(shortDay(t.c.fecha_inicio)) + (t.mismoDia > 1 ? ' · ' + t.mismoDia + ' torneos' : t.c.codigo ? ' · ' + (EUS_COD[t.c.codigo] || t.c.codigo) : '') + (t.decisiones ? ' · ' + cantidad(t.decisiones, 'decisión', 'decisiones') : ''), a: 'go:tournaments', attention: !!t.decisiones }
        : { icon: 'tournaments', label: 'Torneos', title: 'Sin fecha próxima', note: 'Ver planificación', a: 'go:tournaments' };
    const m = teamModel('hoy');
    let staff;
    if (!m) staff = { icon: 'staff', label: 'Equipo', title: 'Turnos no disponibles', note: 'Sin lectura válida del cuadrante', a: 'go:staff', attention: true };
    else if (!m.read) staff = { icon: 'staff', label: 'Equipo', title: 'Fichajes no disponibles', note: 'Solo cuadrante · ' + cantidad(totals(m.items).all, 'turno', 'turnos'), a: 'go:staff', attention: true };
    else { const z = totals(m.items); const al = [z.missing ? z.missing + ' sin fichar' : '', z.late ? cantidad(z.late, 'retraso', 'retrasos') : '', z.review ? z.review + ' por comprobar' : '', z.absent ? cantidad(z.absent, 'ausencia', 'ausencias') : ''].filter(Boolean).join(' · ');
      staff = { icon: 'staff', label: 'Equipo', title: z.alerts ? cantidad(z.alerts, 'fichaje por revisar', 'fichajes por revisar') : z.inside + ' en el centro', note: (al || 'Sin avisos') + ' · ' + m.clock, a: z.alerts ? 'staffissue' : 'go:staff', attention: !!z.alerts }; }
    const c = correo();
    const mail = !c.ok ? { icon: 'mail', label: 'Correo', title: caido() ? 'No disponible' : 'Sin revisión del correo', note: caido() ? 'Sin conexión' : 'Aún sin datos de hoy', a: 'go:mail', attention: true }
      : { icon: 'mail', label: 'Correo', title: cantidad(c.mios, 'mensaje pendiente', 'mensajes pendientes'), note: (c.borr ? cantidad(c.borr, 'borrador', 'borradores') : 'Sin borradores') + (c.viejos ? ' · ' + c.viejos + ' con más de 2 días' : '') + (c.equipo ? ' · ' + c.equipo + ' del equipo' : ''), a: 'go:mail', attention: c.viejos > 0 };
    const a = auditoria();
    const audit = !a.ok ? { icon: 'audit', label: 'Auditoría', title: a.error ? 'No disponible' : 'Sin leer todavía', note: 'Caddy Master · control interno', a: 'go:audit' }
      : { icon: 'audit', label: 'Auditoría', title: a.pend ? cantidad(a.pend, 'caso por revisar', 'casos por revisar') : a.casos ? 'Todos con anotación' : 'Sin casos abiertos', note: (a.evaluado === false ? 'NO EVALUADA · ' : '') + (a.fecha ? 'Control del ' + a.fecha : 'Caddy Master'), a: 'go:audit', attention: a.pend > 0 || a.evaluado === false };
    const vh = ventasHoy();
    const sales = vh ? { icon: 'euro', label: 'Ventas', title: money(vh.total), note: 'Con IVA · corte ' + vivoHora() + (vh.completo === false ? ' · incompleto' : ''), a: 'sales' }
      : { icon: 'euro', label: 'Ventas', title: d ? ND : 'Sin actualizar', note: 'Ventas de hoy de GolfManager', a: 'sales', attention: true };
    return { field, tournaments, staff, mail, audit, sales };
  }
  function bloqueArea(k, x) {
    return btn(x.a, '<span class="top5">' + icon(x.icon, 17) + '<span>' + esc(x.label) + '</span>' + icon('right', 15, 'go5') + '</span><strong>' + esc(x.title) + '</strong><small>' + esc(x.note) + '</small>', 'area5' + (x.attention ? ' needs5' : '') + ' unit5-' + k);
  }
  // Acciones del asistente por estado (en curso, para confirmar…): las mismas pastillas del Inicio anterior (#hAcc de app.js).
  function accAsistente() {
    const h = $('#hAcc'); if (!h || h.hidden) return '';
    const b = [...h.querySelectorAll('[data-v9g]')]; if (!b.length) return '';
    return '<div class="v13acc"><span>Asistente</span>' + b.map((x) => '<button type="button" data-v6a="acc:' + esc(x.dataset.v9g) + '">' + esc(x.textContent.trim()) + '</button>').join('') + '</div>';
  }
  function pageHome() {
    const P5 = prioridades(), C5 = citas(), res = estadoInicio(), vis = portada();
    const primera = C5[0]; const agLink = 'go:agenda';
    return '<div class="arView desk5">' + hero(false) + accAsistente() +
      '<section class="card status5"><div class="line heading5"><h2>El centro de un vistazo</h2>' + btn('layout5', icon('tune5', 16) + 'Personalizar', 'textbtn edit5') + '</div>' +
      '<div class="areas5 size5-' + vis.length + '">' + vis.map((k) => bloqueArea(k, res[k])).join('') + '</div></section>' +
      '<div class="topRow5"><section class="card focus5"><div class="line heading5"><h2>Tus prioridades</h2>' + navLink('go:tasks', P5.length > 3 ? 'Ver los ' + P5.length : 'Ver asuntos') + '</div>' +
      '<div class="rows5">' + (P5.slice(0, 3).map(lineaAsunto).join('') || '<div class="nothing5">' + icon(caido() ? 'info' : 'check', 24) + '<strong>' + (caido() ? 'Asuntos no disponibles · sin conexión' : S.loaded ? 'Sin asuntos pendientes' : 'Cargando…') + '</strong>' + navLink('newtask', 'Crear asunto') + '</div>') + '</div></section>' +
      '<section class="card timing5"><div class="line heading5"><h2>Próximas citas</h2>' + navLink(agLink, 'Ver agenda') + '</div>' +
      '<div class="rows5 next5">' + (C5.slice(0, 3).map(lineaCita).join('') || '<div class="nothing5">' + icon('agenda', 22) + '<strong>' + (caido() ? 'Agenda no disponible · sin conexión' : S.loaded ? 'Sin próximas citas' : 'Cargando…') + '</strong>' + navLink('go:agenda', 'Ver agenda') + '</div>') + '</div></section></div>' +
      '<div class="end5">' + btn('sources', icon('info', 15) + '<span>Datos de ' + esc(new Date().toLocaleDateString('es-ES', { timeZone: TZ, day: 'numeric', month: 'short' })) + ' · <b>Fuentes y horas</b></span>', 'row sm') + btn('cambios', icon('alert', 15) + ' Desde ayer', 'row sm') + btn('daily', icon('agenda', 15) + ' Resumen de la jornada', 'row sm') + '</div>' + (primera ? '' : '') + '</div>';
  }
  function ajustesInicio(accion) {
    const res = estadoInicio();
    if (!V.edicion) { const p = portada(); V.edicion = { orden: p.concat(ORDEN.filter((k) => !p.includes(k))), visibles: p.slice() }; }
    const { orden, visibles } = V.edicion;
    const lista = orden.map((k, i) => {
      const x = res[k], on = visibles.includes(k);
      const mover = (arriba, des) => '<button type="button" class="adjustMove" aria-label="' + (arriba ? 'Subir ' : 'Bajar ') + esc(x.label) + '" data-v6a="move5:' + k + ':' + (arriba ? 'up' : 'down') + '" ' + (des ? 'disabled' : '') + '>' + icon('down', 16, arriba ? 'rotate5' : '') + '</button>';
      return '<div class="layoutRow5">' + icon(x.icon, 18) + '<b>' + esc(x.label) + '</b>' + mover(true, i === 0) + mover(false, i === orden.length - 1) + '<button type="button" class="switch5" role="switch" aria-label="Mostrar ' + esc(x.label) + '" aria-checked="' + on + '" data-v6a="show5:' + k + '"><i></i></button></div>';
    }).join('');
    const y = accion ? (layer.querySelector('.k-sheet') || {}).scrollTop || 0 : 0;
    panel('Personalizar Inicio', '<div><h2>El centro de un vistazo</h2><p class="sm explain5">Elige los apartados que quieres ver y ordénalos con las flechas. La cabecera, tus prioridades y la agenda se mantienen visibles.</p></div><div class="prefs5">' + lista + '</div><div class="note5">La preferencia se guarda en este dispositivo.</div>' + primary('save5', 'Aplicar cambios') + secondary('restore5', 'Recuperar el orden inicial'));
    if (accion) { const sh = layer.querySelector('.k-sheet'); if (sh) sh.scrollTop = y; const b = layer.querySelector('[data-v6a="' + accion + '"]'); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  function cambiarInicio(a, b, c, action) {
    if (a === 'layout5') { V.edicion = null; ajustesInicio(); return; }
    if (!V.edicion) return; const { orden, visibles } = V.edicion;
    if (a === 'save5') { const p = orden.filter((k) => visibles.includes(k)); try { localStorage.setItem('dp13.portada', JSON.stringify(p)); } catch (e) { /* */ } V.edicion = null; close(); render(true); toast('Inicio actualizado'); return; }
    if (a === 'restore5') { V.edicion = { orden: ORDEN.slice(), visibles: ORDEN.slice() }; ajustesInicio(action); return; }
    if (!orden.includes(b)) return;
    if (a === 'show5') { if (visibles.includes(b)) { if (visibles.length === 1) { toast('Deja al menos un apartado visible'); return; } visibles.splice(visibles.indexOf(b), 1); } else visibles.push(b); }
    else if (a === 'move5') { const i = orden.indexOf(b), j = i + (c === 'up' ? -1 : 1); if (j < 0 || j >= orden.length) return; [orden[i], orden[j]] = [orden[j], orden[i]]; }
    ajustesInicio(action);
  }

  // ---------- paneles de Inicio ----------
  function partePanel() {
    const e = estadoCampo(), c = e.c, sy = syncHoy(), ci = sy && sy.campo;
    if (!c) { panel('Parte del campo', info('Sin parte de hoy', 'El parte de Caddy Master suele llegar entre las 8:00 y las 10:30. El lector lo busca cada 30 minutos de 7:00 a 11:30.') + secondary('go:field', 'Ir a Campo')); return; }
    const inst = (c.inst || []).map((i) => [i.nombre || 'Instalación', [cap(String(i.estado || '').toLowerCase()), i.detalle && !new RegExp('^' + String(i.estado || '').slice(0, 5), 'i').test(i.detalle) ? i.detalle : (i.detalle || '')].filter(Boolean).join(' · ').replace(/^(Abierto|Cerrado) · (Abierto|Cerrado)/i, '$1')]);
    panel('Parte del campo', '<div class="minihero"></div><div><h2>' + esc(e.txt) + '</h2><small>' + esc(c.fuente || 'Informe diario') + ' · ' + esc(dayName(hoyYmd())) + '</small></div>' +
      (c.sinParte ? info('Parte no recibido', c.aviso || 'El informe no localizó el parte de hoy.') : '') + (c.nota ? info('Nota del parte', c.nota) : '') +
      list([['Posición de bandera', c.bandera || 'Sin dato'], ['Velocidad de green', c.green || 'Sin dato'], ['Buggies', lowBug(c.buggies).replace(/^Buggies /, '') || 'Sin dato']].concat(inst)) +
      (ci && (ci.semaforo || ci.puntos) ? info('Informe de Dirección', [ci.semaforo ? 'Campo ' + cap(String(ci.semaforo).toLowerCase()) : '', typeof ci.puntos === 'number' ? ci.puntos + '/100' : '', ci.tendencia ? cap(ci.tendencia) : ''].filter(Boolean).join(' · ') + '. Lectura del Informe Diario de las ' + ((sy && sy.informe_hora) || '—') + '.') : '') +
      '<small>El parte indica las condiciones de circulación. La disponibilidad de buggies se consulta en recepción.</small>' + (c.enlace ? '<a class="!v13link" href="' + esc(D.urlOk(c.enlace)) + '" target="_blank" rel="noopener">Abrir el parte original</a>' : '') + primary('go:field', 'Ir a Campo'));
  }
  function salesPanel() {
    const vh = ventasHoy(), sy = syncHoy(), ng = sy && sy.negocio;
    const fam = vh && vh.por_familia && typeof vh.por_familia === 'object' ? Object.entries(vh.por_familia).filter((x) => typeof x[1] === 'number').sort((a, b) => b[1] - a[1]) : [];
    const famTxt = (k) => ({ 'GREEN FEES': 'Green fees', 'TIENDA NUEVA': 'Tienda', 'SERVICIOS': 'Servicios', 'ESCUELA': 'Escuela', 'GOURMET': 'Gourmet', 'BONOS GREENFEES': 'Bonos de green fees', 'OTRAS': 'Otras' }[k] || cap(String(k).toLowerCase()));
    const alq = vivo() && vivo().unidades.alquileres;
    const ledger = fam.map(([k, v]) => '<div class="!v13fila"><span>' + esc(famTxt(k)) + (k === 'TIENDA NUEVA' ? ' <em>incluida en el total</em>' : '') + '</span><b class="' + (v < 0 ? 'negative' : '') + '">' + esc(importe(v)) + '</b></div>').join('');
    const body = vh ? '<div class="sheetAmount"><h2>' + esc(money(vh.total)) + '</h2><small>' + esc(dayName(hoyYmd())) + ' · hasta las ' + esc(vivoHora()) + ' · Con IVA' + (vh.completo === false ? ' · lectura incompleta' : '') + '</small></div>' +
      '<div class="mathBox"><h3>Cómo se calcula</h3>' + list([['Líneas de venta contadas', digits(vh.lineas)], ['Borradores excluidos', importe(vh.borradores)], ['Recargas de bonos y monedero excluidas', importe(vh.recargas)], ['De lo contado, para usar otro día', importe(vh.anticipada)], ['Ventas de hoy con IVA', money(vh.total)]]) +
      '<p>GolfManager · ventas creadas hoy (hora de Madrid), con IVA, sin borradores (estado 0) y sin recargas de bono o monedero. Las anulaciones restan por su importe. Las ventas pendientes de pago cuentan. Es el mismo cálculo que «Ventas netas» del Informe Diario (criterio P86, flujo D4).</p></div>' +
      '<div><h3>Desglose por familia</h3><div class="!v13ledger">' + (ledger || '<p class="sm">Sin desglose.</p>') + '</div></div>' +
      (alq && typeof alq.importe === 'number' ? info('Alquileres', 'Buggies, carros y palos vendidos hoy suman ' + money(alq.importe) + '. Ese importe ya está dentro de su familia en el total: no se suma aparte.') : '')
      : info('Ventas de hoy', vivo() ? 'La lectura de GolfManager no trae ventas válidas de hoy. Se muestra «No disponible» en lugar de un cero.' : 'Sin lectura de GolfManager de hoy.');
    const otros = ng ? '<div><h3>Otros indicadores (no se suman a las ventas de hoy)</h3>' + list([['Devengado ' + (ng.fecha_datos ? 'del ' + ng.fecha_datos.slice(8, 10) + '/' + ng.fecha_datos.slice(5, 7) : 'de ayer') + ' · sin IVA, por fecha de uso', euro0(ng.devengado_ayer)], ['Cobrado ' + (ng.fecha_datos ? 'el ' + ng.fecha_datos.slice(8, 10) + '/' + ng.fecha_datos.slice(5, 7) : 'ayer') + ' · caja', euro0(ng.cobrado_ayer)], ['Venta anticipada de ese día', euro0(ng.venta_anticipada_ayer)]]) + '<small>' + esc(ng.fuente || 'Informe Diario') + '. Ventas, devengo y cobros son tres cálculos distintos: no deben compararse entre sí como si fueran el mismo dato.</small></div>' : '';
    panel('Ventas del centro', body + otros + '<small>Este indicador refleja ventas por fecha de creación. Los cobros, las facturas emitidas y el devengo por fecha de uso sin IVA requieren cálculos distintos.</small>' + secondary('go:field', 'Ver Campo'));
  }
  function fuentesPanel() {
    const sy = S.sync, r = S.revision, A = window.DP211, cp = S.campoParte;
    const fila = (t, at, stale, extra) => [t, at ? (D.localDay(at) === hoyYmd() ? 'hoy ' : new Date(at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + ' ') + hm(at) + (stale ? ' · ' + stale : '') + (extra || '') : 'Sin lectura'];
    panel('Fuentes y horas', '<div><h2>De dónde sale cada dato</h2><p class="sm">Cada indicador dice su fuente y la hora de la última lectura. Abrir Despacho no genera llamadas de IA: los indicadores se calculan con código a partir de estas lecturas.</p></div>' +
      list([fila('GolfManager · reservas, alquileres, ventas y turnos (D4, cada hora)', S.vivo && (S.vivo.datos && S.vivo.datos.generado || S.vivo.at), D.gmStale()),
        fila('Fichajes (GolfManager)', vivo() && vivo().unidades.turnos && vivo().unidades.turnos.fichajes_leidos),
        fila('Parte de campo (18A)', cp && (cp.at || cp.leido)),
        fila('Informe Diario', sy && sy.at, D.informeStale()),
        fila('Revisión del correo', r && r.at, D.buzonStale()),
        fila('Auditoría de Caddy Master', A && A.at),
        ['Business Central (contabilidad)', 'Sin conectar'], ['Caja y cobros de hoy', 'No disponible en Despacho']]) + secondary('close', 'Cerrar'));
  }
  function dailyPanel() {
    const P5 = prioridades(), C5 = citas().filter((x) => new Date(x.inicio).toLocaleDateString('en-CA', { timeZone: TZ }) === hoyYmd()), res = estadoInicio();
    const br = S.briefing;
    panel('Resumen de la jornada', '<div><h2>' + esc(cap(dayName(hoyYmd()))) + '</h2><small>Datos de las ' + esc(hm(new Date().toISOString())) + ' · Madrid</small></div>' +
      (br && br.texto ? info('Parte del asistente · ' + hm(br.at), br.texto) : '') +
      (P5.length ? '<div><h3>Asuntos</h3>' + P5.slice(0, 6).map((it) => row('task:' + it.id, 'tasks', D.daysUntil(it.fecha_limite) < 0 ? 'red' : 'blue', it.titulo, D.relDate(it.fecha_limite) || it.prioridad || '')).join('') + '</div>' : info('Asuntos', 'Sin asuntos prioritarios.')) +
      '<div><h3>Agenda de hoy</h3>' + (C5.map((e) => row('event:' + e.id, 'agenda', 'violet', D.evName ? D.evName(e) : e.titulo, hm(e.inicio) + (e.ubicacion ? ' · ' + e.ubicacion : ''))).join('') || '<small>Sin más citas hoy.</small>') + '</div>' +
      '<div><h3>Operaciones</h3>' + row('part', 'field', 'green', 'Parte de hoy', estadoCampo().txt) + ORDEN.filter((k) => k !== 'field').map((k) => { const x = res[k]; return row(x.a, x.icon, x.attention ? 'amber' : 'blue', x.label + ' · ' + x.title, x.note); }).join('') + '</div>' +
      secondary('cambios', 'Desde ayer') + secondary('sources', 'Fuentes y horas de lectura'));
  }
  function cambiosPanel() {
    const s = syncHoy(), r = S.revision, ayer = addYmd(hoyYmd(), -1);
    const hechos = S.items.filter((it) => it.estado === 'hecho' && it.hecho_at && D.localDay(it.hecho_at) >= ayer).length;
    const inc = S.items.filter((it) => D.open(it) && D.isInc(it) && it.created_at && D.localDay(it.created_at) >= ayer).length;
    const v = (x) => x === null || x === undefined ? ND : String(x);
    panel('Desde ayer', list([['Asuntos nuevos (informe)', v(s ? s.nuevos : null)], ['Cerrados por el informe', v(s ? s.cerrados : null)], ['Cerrados por ti', String(hechos)], ['Correos resueltos por el equipo', v(r && Array.isArray(r.resueltos_equipo) ? r.resueltos_equipo.length : null)], ['Incidencias nuevas', String(inc)]]) + '<small>' + esc(s ? 'Informe de las ' + (s.informe_hora || hm(S.sync.at)) : 'Sin informe de hoy todavía') + '</small>');
  }
  function avisosPanel() {
    V.seen = firmaAvisos(); try { sessionStorage.setItem('dp13.vistos', V.seen); } catch (e) { /* */ } pintarCabecera();
    const L = avisos(); const e = estadoCampo();
    panel('Avisos', '<small>' + esc(cap(dayName(hoyYmd()))) + ' · ' + esc(hm(new Date().toISOString())) + '</small><div>' + L.map((x) => row(x[0], x[1], x[2], x[3], x[4])).join('') + row('part', 'field', e.abierto === false ? 'red' : 'green', 'Parte de campo', e.txt) + '</div>' + (L.length ? '' : '<small>Sin avisos pendientes.</small>'));
  }
  function prefsPanel() {
    panel('Ajustes', '<div>' + row('theme', isDark() ? 'sun' : 'moon', 'blue', isDark() ? 'Usar modo claro' : 'Usar modo oscuro', 'Se guarda en este dispositivo') + row('layout5', 'tune5', 'green', 'Personalizar Inicio', 'Apartados de «El centro de un vistazo»') +
      row('legacy:mfa', 'lock', 'violet', 'Verificación en dos pasos', ($('#btnDosPasos') && $('#btnDosPasos').textContent.replace(/\s+/g, ' ').trim()) || 'Seguridad de acceso') +
      row('legacy:pCentro:dVig', 'bell', 'amber', 'Reglas de vigilancia y avisos al móvil', 'En Campo') + row('sources', 'info', 'blue', 'Fuentes y horas', 'Lecturas de cada dato') + row('logout', 'out', 'gray', 'Cerrar sesión') + '</div><small>Despacho ' + esc(($('meta[name="despacho-version"]') || {}).content || '') + '</small>');
  }
  function profilePanel() {
    const nm = nombre();
    panel('Mi perfil', '<div class="row"><span class="avatar" style="width:60px;height:60px;font-size:20px">' + esc(nm.slice(0, 1)) + 'V</span><div><h2>' + esc(nm) + ' Vela</h2><small>Dirección Deportiva · Centro Nacional de Golf</small></div></div><div>' +
      row('go:home', 'home', 'blue', 'Despacho', 'Centro Nacional de Golf') + row('personal', 'user', 'violet', 'Personal', 'Libreta y asuntos separados del CNG') + row('prefs', 'settings', 'gray', 'Ajustes') + row('logout', 'out', 'gray', 'Cerrar sesión') + '</div>');
  }
  function morePanel() { panel('Más', '<div>' + ['agenda', 'field', 'staff', 'tournaments', 'audit'].map((k) => row('go:' + k, k, 'blue', NAV[k])).join('') + row('personal', 'user', 'violet', 'Personal') + row('profile', 'user', 'violet', 'Mi perfil y acceso') + row('prefs', 'settings', 'gray', 'Ajustes') + '</div>'); }
  function eventPanel(id) {
    const e = (S.events || []).find((x) => String(x.id) === String(id)); if (!e) return;
    const d = new Date(e.inicio).toLocaleDateString('en-CA', { timeZone: TZ });
    const pr = S.prep && S.prep[e.id];
    const asis = (e.asistentes || []).map((a) => (a.nombre || String(a.email || '').split('@')[0])).filter(Boolean);
    panel('Agenda y reuniones', '<h2>' + esc(D.evName ? D.evName(e) : e.titulo) + '</h2>' + list([['Día', cap(dayName(d))], ['Hora', e.todo_el_dia ? 'Todo el día' : hm(e.inicio) + (e.fin ? ' – ' + hm(e.fin) : '')], ['Lugar', e.ubicacion || 'Sin ubicación']].concat(asis.length ? [['Asistentes', String(asis.length)]] : [])) +
      (e.mi_respuesta === 'needsAction' ? info('Convocatoria', 'No has respondido todavía.') : '') + (pr && pr.texto ? info('Preparación', pr.texto) : '') +
      (e.enlace ? '<a class="!v13link" href="' + esc(D.urlOk(e.enlace)) + '" target="_blank" rel="noopener">Abrir en Google Calendar</a>' : '') + primary('go:agenda', 'Ver la agenda y las notas de reuniones'));
  }

  // ---------- ASUNTOS / CORREO / TORNEOS / AUDITORÍA: secciones conservadas con su lógica ----------
  // Cada una se presenta bajo la cabecera V6; sus botones (Hecho, Ficha, Aplazar, Pasar, Cerrar, Gmail, libreta…) siguen siendo los de siempre.
  // Las secciones conservadas (Asuntos, Correo, Torneos, Auditoría, Personal) ya traen su propio encabezado: no se repite.
  function pageLegacy(k) { return k === 'agenda' ? pageAgenda() : ''; }

  // ---------- AGENDA ----------
  function pageAgenda() {
    const hoy = hoyYmd(); const date = V.agendaDate || hoy;
    const base = new Date(date + 'T12:00:00'); base.setDate(base.getDate() - (base.getDay() + 6) % 7);
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() + i); return d.toLocaleDateString('en-CA'); });
    const delDia = (d) => (S.events || []).filter((e) => e.dia <= d && d <= (e.dia_fin || e.dia)).sort((a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio));
    const evs = delDia(date);
    const slot = (e) => btn('event:' + e.id, '<span class="time">' + esc(e.todo_el_dia ? 'Día' : hm(e.inicio)) + '</span><span class="bar"></span><span class="copy"><b>' + esc(D.evName ? D.evName(e) : e.titulo) + '</b><small>' + esc([e.ubicacion, D.isTorneo(e) ? 'Torneo' : D.isReserva(e) ? 'Reserva de juego' : '', e.mi_respuesta === 'needsAction' ? 'Sin responder' : ''].filter(Boolean).join(' · ') || 'Sin ubicación') + '</small></span>' + trail, 'item slot ' + (D.isTorneo(e) ? 'green' : D.isReserva(e) ? 'amber' : 'blue'));
    const pasado = date < hoy;
    return '<div class="stack v13agenda"><div class="toolbar"><div class="row">' + ib('week:-1', 'left', 'Semana anterior') + btn('date:' + hoy, 'Hoy', 'chip') + ib('week:1', 'right', 'Semana siguiente') + '</div>' + btn('legacy:pReuniones:cleoMain', icon('team', 18) + 'Reuniones y notas', 'primary') + '</div>' +
      '<div class="card week strip">' + week.map((d, i) => btn('date:' + d, ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][i] + '<b>' + (+d.slice(8)) + '</b><em style="visibility:' + (delDia(d).length ? 'visible' : 'hidden') + '"></em>', 'day ' + (d === date ? 'selected' : ''), dayName(d))).join('') + '</div>' +
      group(cap(dayName(date)), pasado ? empty('Despacho solo carga la agenda desde hoy.') : (evs.map(slot).join('') || empty('No hay citas previstas.')), '', '', pasado ? '' : evs.length) + '</div>';
  }

  // ---------- CAMPO ----------
  function opDetail() {
    const d = vivo(); if (!d) return '<section class="card arCard operation4" id="v6operation"><div class="line"><h2>Actividad</h2><small>GolfManager</small></div>' + empty('Sin lectura de GolfManager de hoy. No se muestran cifras.') + '</section>';
    const u = d.unidades, alq = u.alquileres; const f = V.unitFilter;
    const R = [['Golf', 'golf', 'Golf', 'reservas'], ['Clases', 'agenda', 'Escuela', 'reservas'], ['Alumnos', 'team', 'Escuela', 'personas'], ['Fitting', 'fit', 'Fitting', 'reservas'], ['Bahías de Gourmet', 'food', 'Gourmet Experience', 'reservas'], ['Personas en Gourmet', 'food', 'Gourmet Experience', 'personas']];
    const val = (o, k, c) => unidad(o, k, c);
    let headers, rows, intro, caption, track = null;
    if (f === 'gear') {
      const A = [['Buggies', 'buggies'], ['Carros eléctricos', 'carros_electricos'], ['Carros manuales', 'carros_manuales'], ['Sets de palos', 'sets_palos'], ['Palos sueltos', 'palos_sueltos']];
      const ok = alq && alq.hoy; const tot = ok ? A.reduce((s, [, k]) => s + (alq.hoy[k] || 0), 0) : null;
      headers = ['Material', 'Vendidos hoy']; rows = A.map(([n, k]) => '<tr><th scope="row"><span class="unitName">' + icon(k.indexOf('palo') >= 0 ? 'bag' : 'cart', 17) + esc(n) + '</span></th><td>' + (ok ? digits(alq.hoy[k] || 0) : '—') + '</td></tr>');
      intro = ok ? '<strong>' + digits(tot) + '</strong><small>unidades · ' + money(alq.importe) + '</small>' : '<strong>' + ND + '</strong><small>alquileres</small>';
      caption = 'Unidades vendidas hoy en el TPV. En el CNG los alquileres no se reservan: no hay devoluciones ni material disponible en esta lectura. Sin Gourmet, anuladas ni borradores.';
    } else if (f === 'week') {
      headers = ['Unidad', '7 días']; rows = R.filter((r) => r[3] === 'reservas' || r[0] === 'Alumnos').map(([n, ic, k, c]) => '<tr><th scope="row"><span class="unitName">' + icon(ic, 17) + esc(n) + '</span></th><td>' + (val(u.d7, k, c) === null ? '—' : digits(val(u.d7, k, c))) + '</td></tr>');
      intro = '<strong>Previsión</strong><small>Hoy y los seis días siguientes</small>'; caption = 'Reservas activas de GolfManager. Reservas y personas son unidades distintas: no se suman.';
    } else if (f === 'people') {
      headers = ['Unidad', 'Hoy', 'Atendidas', 'Quedan']; rows = R.filter((r) => r[3] === 'personas').map(([n, ic, k, c]) => { const t = val(u.hoy, k, c), h = val(u.hoy_hechas, k, c) ?? (t !== null ? 0 : null); return '<tr><th scope="row"><span class="unitName">' + icon(ic, 17) + esc(n) + '</span></th><td>' + (t ?? '—') + '</td><td>' + (h ?? '—') + '</td><td class="' + (t - h ? 'leftToDo' : 'cleared') + '">' + (t === null ? '—' : t - h) + '</td></tr>'; });
      intro = '<strong>Asistencia</strong><small>Escuela y Gourmet</small>'; caption = 'Estas personas están dentro de las clases y bahías. Se cuentan aparte de las reservas.';
    } else {
      const R4 = R.filter((r) => r[3] === 'reservas');
      const T = R4.map(([, , k, c]) => val(u.hoy, k, c)).filter((x) => x !== null), Hh = R4.map(([, , k, c]) => val(u.hoy_hechas, k, c) ?? 0);
      const tot = T.reduce((s, n) => s + n, 0), hech = R4.reduce((s, [, , k, c], i) => s + (val(u.hoy, k, c) === null ? 0 : Hh[i]), 0);
      headers = ['Unidad', 'Hoy', 'Iniciadas', 'Quedan']; rows = R4.map(([n, ic, k, c]) => { const t = val(u.hoy, k, c), h = val(u.hoy_hechas, k, c) ?? (t !== null ? 0 : null); return '<tr><th scope="row"><span class="unitName">' + icon(ic, 17) + esc(n) + '</span></th><td>' + (t ?? '—') + '</td><td>' + (h ?? '—') + '</td><td class="' + (t - h ? 'leftToDo' : 'cleared') + '">' + (t === null ? '—' : t - h) + '</td></tr>'; });
      intro = '<strong>' + digits(tot) + '</strong><small>' + digits(hech) + ' iniciadas · ' + digits(tot - hech) + ' pendientes</small>'; track = tot ? hech / tot : 0;
      caption = 'Golf cuenta jugadores, fitting cuenta sesiones y Gourmet cuenta bahías. ' + (u.criterio ? 'Criterio: ' + u.criterio + '.' : '') + (u.completo === false ? ' Lectura incompleta.' : '');
    }
    return '<section class="card arCard operation4" id="v6operation"><div class="line"><h2>Actividad</h2><small>GolfManager · ' + esc(vivoHora()) + '</small></div>' +
      segments('units', { all: 'Reservas', people: 'Personas', gear: 'Alquileres', week: '7 días' }, f) + '<div class="briefNumber" aria-live="polite">' + intro + '</div>' +
      (track !== null ? '<div class="arTrack"><span style="width:' + (track * 100).toFixed(1) + '%"></span></div>' : '') +
      '<table class="opTable arTable"><thead><tr>' + headers.map((h) => '<th scope="col">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table><small class="arNote">' + esc(caption) + '</small></section>';
  }
  function dailyGraph() {
    const unit = V.trend; const h = Array.isArray(S.hist) ? S.hist : null; const hoy = hoyYmd();
    const days = Array.from({ length: 8 }, (_, i) => addYmd(hoy, i - 7));
    const d = vivo();
    const values = days.map((dd) => { if (dd === hoy) return d ? unidad(d.unidades.hoy, unit, 'reservas') : null; const r = h && h.find((x) => x.fecha === dd && x.unidad === unit); return r && typeof r.reservas === 'number' ? r.reservas : null; });
    const top = Math.max(1, ...values.filter((x) => x !== null));
    const k = V.barIndex ?? 7; const v = values[k];
    const wd = (dd) => cap(new Date(dd + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', ''));
    const bars = values.map((z, j) => { const t = wd(days[j]) + ' ' + (+days[j].slice(8)) + ' · ' + (z === null ? 'sin lectura' : z + ' reservas');
      return '<button type="button" class="barPick ' + (j === k ? 'chosen' : '') + '" data-v6a="pick:' + j + '" aria-label="' + esc(t) + '" aria-pressed="' + (j === k) + '" title="' + esc(t) + '"><span class="vSpace"><span class="pillar" style="height:' + (z === null ? 0 : z / top * 100) + '%"><span>' + (z === null ? '—' : z) + '</span></span></span><span class="xDay">' + esc(wd(days[j])) + '<b>' + (+days[j].slice(8)) + '</b></span></button>'; }).join('');
    const sinHist = !h;
    return '<section id="v6fieldTrend" class="card arCard opInset trendPanel blue"><div class="opHead"><h2>Evolución</h2>' + segments('trend', { Golf: 'Golf', Escuela: 'Clases' }, unit) + '</div><div class="readBar"><span aria-live="polite"><b>' + (v === null ? 'Sin lectura' : v + ' reservas') + '</b> · ' + esc(wd(days[k]) + ' ' + (+days[k].slice(8))) + (k === 7 ? ' · ' + esc(vivoHora() || 'hoy') : ' · última lectura') + '</span></div><div class="barArea">' + bars + '</div><div class="opFoot"><small>' + (sinHist ? 'Histórico no disponible todavía.' : 'Última lectura guardada de cada día (reservas_historico). Hoy, la de las ' + esc(vivoHora() || '—') + '.') + ' Histórico de Tienda: no disponible en Despacho.</small></div></section>';
  }
  function fieldSales() {
    const vh = ventasHoy(); const tienda = vh && vh.por_familia && typeof vh.por_familia['TIENDA NUEVA'] === 'number' ? vh.por_familia['TIENDA NUEVA'] : null;
    return '<section class="card arCard fieldSales"><div class="line"><h2>Ventas con IVA</h2><small>' + esc(vivoHora() || '—') + '</small></div>' +
      btn('sales', '<span>Centro<strong>' + esc(vh ? money(vh.total) : ND) + '</strong></span>' + icon('right', 17), 'saleLine') +
      btn('sales', '<span>Tienda <em>familia TIENDA NUEVA</em><strong>' + esc(tienda === null ? ND : money(tienda)) + '</strong></span>' + icon('right', 17), 'saleLine') +
      '<small class="arNote">Tienda está incluida en el total del centro. Mismo cálculo que Inicio (P86).</small></section>';
  }
  function seguimiento() {
    const sy = syncHoy(), ci = sy && sy.campo, cl = sy && sy.clientes;
    const inf = ci ? [ci.semaforo ? cap(String(ci.semaforo).toLowerCase()) : '', typeof ci.puntos === 'number' ? ci.puntos + '/100' : '', ci.tendencia ? cap(ci.tendencia) : '', sy.informe_hora || ''].filter(Boolean).join(' · ') : 'Sin Informe Diario de hoy';
    const rec = cl && typeof cl.reclamaciones_sin_respuesta === 'number' ? cl.reclamaciones_sin_respuesta : null;
    return '<section class="card arCard pulse"><h2>Seguimiento</h2>' + row('report4', 'field', ci && /rojo/i.test(ci.semaforo || '') ? 'red' : 'amber', 'Informe de Dirección', inf) +
      row('clients4', 'team', rec ? 'amber' : 'green', 'Clientes', rec === null ? 'Sin dato de reclamaciones hoy' : rec ? cantidad(rec, 'reclamación sin respuesta', 'reclamaciones sin respuesta') : 'Sin reclamaciones pendientes de respuesta') + '</section>';
  }
  function report4() {
    const sy = syncHoy(), ci = sy && sy.campo, ng = sy && sy.negocio;
    if (!sy) { panel('Informe de Dirección', info('Sin informe de hoy', 'El Informe Diario se lee a primera hora. No se muestran cifras de otro día.')); return; }
    panel('Informe de Dirección', '<h2>' + esc(cap(dayName(hoyYmd()))) + '</h2><small>Informe Diario · ' + esc(sy.informe_hora || hm(S.sync.at)) + '</small>' + (ci && ci.semaforo ? badge('Campo · ' + cap(String(ci.semaforo).toLowerCase()) + (typeof ci.puntos === 'number' ? ' · ' + ci.puntos + '/100' : '') + (ci.tendencia ? ' · ' + cap(ci.tendencia) : ''), /rojo/i.test(ci.semaforo) ? 'red' : /verde/i.test(ci.semaforo) ? 'green' : 'amber') : '') +
      (ng ? list([['Ocupación del campo (lectura del informe)', typeof ng.ocupacion_hoy === 'number' ? String(ng.ocupacion_hoy).replace('.', ',') + ' %' : ND], ['Jugadores previstos hoy (informe)', ng.jugadores_hoy ?? ND], ['Green fees de ayer', ng.green_fees_ayer ?? ND], ['Internacionales', typeof ng.cuota_internacional === 'number' ? String(ng.cuota_internacional).replace('.', ',') + ' %' : ND], ['Reservado próximos 7 días', euro0(ng.reservado_7d)]]) : '') +
      info('Jugadores y green fees', 'Los jugadores del informe y los green fees son indicadores distintos y no se usan como equivalentes. Las reservas de Campo salen de GolfManager cada hora y pueden diferir de la lectura del informe.') +
      (ci && ci.resumen ? info('Resumen', ci.resumen) : '') + secondary('part', 'Ver parte del campo'));
  }
  function clients4() {
    const sy = syncHoy(), cl = sy && sy.clientes;
    const v = (x) => typeof x === 'number' ? String(x) : ND;
    panel('Atención al cliente', '<h2>Seguimiento de clientes</h2><small>' + esc(sy ? 'Informe de las ' + (sy.informe_hora || '') : 'Sin informe de hoy') + '</small>' + list([['Reclamaciones sin respuesta', v(cl && cl.reclamaciones_sin_respuesta)], ['Casos con dinero de clientes pendiente', v(cl && cl.dinero_pendiente)]]) + '<small>Las consultas generales de correo se miden por separado, en Correo · Clientes y equipo.</small>' + secondary('mailteam', 'Ver Clientes y equipo'));
  }
  function pageField() {
    return '<div class="arView fieldPage">' + hero(true) + '<div class="courseGrid"><div class="arColumn">' + opDetail() + seguimiento() + '</div><div class="arColumn">' + dailyGraph() + fieldSales() + '</div></div>' +
      '<div class="v13intro"><h2 class="!v13h">Incidencias, reglas y lo que viene</h2><small>Bloques de la vista anterior que se conservan tal cual.</small></div></div>';
  }

  // ---------- FICHAJES ----------
  function axes(m) {
    const ts = m.items.flatMap((x) => [x.start, x.end, x.tin, x.tout]).filter(Number.isFinite), lo = Math.floor(Math.min(420, ...ts) / 60) * 60, hi = Math.ceil(Math.max(1260, ...ts) / 60) * 60;
    const pos = (t) => Math.max(0, Math.min(100, (t - lo) * 100 / (hi - lo))).toFixed(3) + '%';
    let marks = ''; for (let t = lo + 60; t < hi; t += 120) marks += '<span style="left:' + pos(t) + '">' + String(t / 60).padStart(2, '0') + '</span>';
    const now = m.key === 'hoy' && m.at >= lo && m.at <= hi ? '<i class="nowNeedle" style="left:' + pos(m.at) + '"></i>' : '';
    const bar = (a, b, c) => a !== null && b !== null && b >= a ? '<i class="' + c + '" style="left:' + pos(a) + ';right:calc(100% - ' + pos(b) + ')"></i>' : '';
    const tracks = (p) => '<div class="tracks" aria-hidden="true"><div class="saxis">' + marks + '</div><div class="trackPlan">' + bar(p.start, p.end, 'spanPlan') + '</div>' + (m.read ? '<div class="trackPunch">' + bar(p.tin, p.tout ?? m.at, p.late ? 'spanLate' : 'spanPunch') + '</div>' : '') + now + '</div>';
    return { marks, tracks };
  }
  const rangeText = (p) => p.off ? 'Ausencia' : p.start === null && p.end === null ? 'Sin horario' : fmtTime(p.start) + ' – ' + fmtTime(p.end);
  const staffStatus = (p) => '<span class="punchStatus ' + tones[p.status] + '"><i></i>' + labels[p.status] + (p.late ? ' <em class="lateNum">+' + p.diff + ' min</em>' : '') + '</span>';
  function staffRow(p, m, axis) {
    return btn('employee:' + m.key + ':' + p.id, '<span class="empname"><b>' + esc(p.name) + '</b><small>' + esc(p.role) + '</small></span><span class="empShift"><small>Turno previsto</small>' + esc(rangeText(p)) + '</span>' + (m.read ? '<span class="empIn ' + (p.late ? 'lateIn' : '') + '"><small>Entrada</small>' + fmtTime(p.tin) + '</span><span class="empOut"><small>Salida</small>' + fmtTime(p.tout) + '</span>' : '') + axis.tracks(p) + staffStatus(p) + trail, 'empLine');
  }
  const headShift = (m, axis) => '<div class="empLine empHead" aria-hidden="true"><span>Persona y puesto</span><span>Turno previsto</span>' + (m.read ? '<span>Entrada</span><span>Salida</span>' : '') + '<div class="saxis">' + axis.marks + '</div><span>Estado</span><span></span></div>';
  function staffMatches(p) {
    if (V.dept !== 'all' && p.area !== V.dept) return false;
    if (V.stateKey === 'issue' ? !p.alert : V.stateKey === 'late' ? !p.late : V.stateKey !== 'all' && p.status !== V.stateKey) return false;
    return !V.needle || norm(p.name + ' ' + p.role + ' ' + p.area).includes(norm(V.needle));
  }
  function deptSummary(m, rows, a) {
    if (!m.known.includes(a)) return ND; const z = totals(rows), out = [];
    out.push(m.read ? z.inside + ' de ' + z.all + ' dentro' : z.all + ' con turno');
    if (z.out) out.push(cantidad(z.out, 'salida', 'salidas')); if (z.later) out.push(z.later + ' por entrar'); if (z.late) out.push(cantidad(z.late, 'retraso', 'retrasos')); if (z.missing) out.push(z.missing + ' sin fichar'); if (z.absent) out.push(cantidad(z.absent, 'ausencia', 'ausencias'));
    return out.join(' · ');
  }
  function listShifts(m) {
    if (!m) return '<div class="card inset"><h3>Turnos no disponibles</h3><p class="middleNote" style="margin-top:8px">Falta una lectura válida de la jornada en GolfManager. No se pueden confirmar los turnos ni las entradas.</p></div>';
    const axis = axes(m), matches = m.items.filter(staffMatches), using = !!V.needle || V.stateKey !== 'all' || V.dept !== 'all'; let out = '';
    for (const a of m.names) {
      const all = m.items.filter((p) => p.area === a), shown = matches.filter((p) => p.area === a && !p.off);
      if (!shown.length && using) continue;
      out += '<section class="card deptCard ' + (m.read ? '' : 'planonly') + '"><div class="deptHead"><h3>' + esc(a) + '</h3><small>' + esc(deptSummary(m, all, a)) + '</small></div>' + (shown.length ? headShift(m, axis) + shown.map((p) => staffRow(p, m, axis)).join('') : '<p class="middleNote" style="padding:16px 0">' + (m.known.includes(a) ? 'Nadie con turno.' : 'Cuadrante no disponible para esta área.') + '</p>') + '</section>';
    }
    const off = matches.filter((p) => p.off);
    if (off.length) out += '<div class="card inset"><h3>Ausencias · ' + off.length + '</h3>' + off.map((p) => row('employee:' + m.key + ':' + p.id, 'user', 'gray', p.name, p.area + ' · ' + p.role, badge('Ausencia', 'gray', 'optional'))).join('') + '</div>';
    return out || '<div class="card inset"><h3>Sin coincidencias</h3><p class="middleNote" style="margin:8px 0">Prueba con otro nombre o cambia los filtros.</p>' + secondary('shiftclear', 'Ver todo el equipo') + '</div>';
  }
  function timelineKey(m) { return '<div class="legend"><span><i></i>Turno previsto</span>' + (m.read ? '<span><i class="actual"></i>Fichaje</span><span><i class="late"></i>Retraso &gt; 5 min</span>' : '') + (m.key === 'hoy' ? '<span><i class="cutoff"></i>' + fmtTime(m.at) + '</span>' : '') + '</div>'; }
  function shiftsSummary(m) {
    if (!m) return ''; const z = totals(m.items);
    const kpis = m.read ? [['inside', 'Dentro', z.inside, 'team', 'green'], ['later', 'Por entrar', z.later, 'clock', 'blue'], ['out', 'Salidas', z.out, 'check', 'gray'], ['late', 'Retrasos', z.late, 'clock', 'amber'], ['missing', 'Sin fichar', z.missing, 'user', 'red'], ['absent', 'Ausencias', z.absent, 'agenda', 'gray']] : [['all', 'Con turno', z.all, 'team', 'blue'], ['absent', 'Ausencias', z.absent, 'agenda', 'gray']];
    return '<div class="card kpis ' + (m.read ? '' : 'two') + '">' + kpis.map(([k, l, n, i, t]) => '<button type="button" data-v6a="shiftstate:' + k + '" class="kpi ' + t + '" aria-pressed="' + (V.stateKey === k) + '"><span class="klabel">' + icon(i, 17) + l + '</span><b>' + n + '</b></button>').join('') + '</div>';
  }
  function filters(m) {
    if (!m) return ''; const z = totals(m.items); const deps = { all: 'Todo el equipo' }; m.names.forEach((a) => { deps[a] = a; });
    return '<div class="shiftFilter">' + btn('selectdept', esc(V.dept === 'all' ? 'Todo el equipo' : V.dept) + icon('down', 15), 'pickdept') + '<div class="depSwitch">' + segments('dept', deps, V.dept) + '</div><div class="row shiftInput">' + ib('findp', 'search', 'Buscar en el equipo', 'mobileFinder') + (m.read ? btn('shiftstate:issue', 'Por revisar · ' + z.alerts, 'issues ' + (V.stateKey === 'issue' ? 'chosen' : '')) : '') +
      '<label>' + icon('search', 17) + '<input id="v6staffSearch" autocomplete="off" type="search" aria-label="Buscar persona o puesto" placeholder="Buscar persona" value="' + esc(V.needle) + '"></label></div></div>' +
      (V.stateKey !== 'all' || V.dept !== 'all' ? '<div class="row resetfilters">' + badge([V.dept !== 'all' ? V.dept : null, V.stateKey !== 'all' ? ({ late: 'Entrada tarde', issue: 'Por revisar', out: 'Ya salieron' }[V.stateKey] || labels[V.stateKey] || 'Con turno') : null].filter(Boolean).join(' · '), 'blue') + btn('shiftclear', 'Quitar filtros', 'textbtn') + '</div>' : '') + timelineKey(m);
  }
  function pageStaff() {
    const key = V.dayKey || autoDay(); const m = teamModel(key), z = m && totals(m.items);
    const manana = addYmd(hoyYmd(), 1);
    const message = !m ? 'Sin lectura válida' : key === 'manana' ? z.all + ' turnos previstos · ' + cap(dayName(manana)) : m.read ? cantidad(z.inside, 'persona dentro', 'personas dentro') : cantidad(z.planned, 'persona en horario previsto', 'personas en horario previsto');
    const subtitle = !m ? 'No se han calculado presencias.' : key === 'manana' ? 'Solo cuadrante · Sin fichajes de mañana' : m.read ? z.all + ' con turno hoy · ' + (m.clock ? 'Fichajes leídos a las ' + m.clock : 'Hora no disponible') : 'Fichajes no disponibles · Solo cuadrante';
    return '<div class="staffPage"><div class="shiftCover"><div><div class="shiftTag">' + icon('team', 16) + ' Equipo · GolfManager ' + esc(vivoHora() || '') + '</div><h2>' + esc(message) + '</h2><div class="sampletime">' + esc(subtitle) + '</div></div><div class="shiftTools">' + segments('shift', { hoy: 'Hoy', manana: 'Mañana' }, key) + btn('askshift', icon('settings', 16) + '<span>Preguntar al asistente</span>', 'sourceMode', 'Preguntar al asistente por los turnos') + '</div></div>' +
      shiftsSummary(m) + filters(m) + '<div id="v6staffList" class="stack" aria-live="polite">' + listShifts(m) + '</div><p class="source" style="text-align:center">' + (m && m.read ? 'Las entradas tardías también se cuentan en su estado de presencia. ' : '') + 'Cuadrante y fichajes de GolfManager (Caddy Master, Gestión de Juego y Fitting). Un turno previsto no acredita la presencia.</p></div>';
  }
  function worker(key, id) {
    const m = teamModel(key), p = m && m.items[id]; if (!p) return;
    const pairs = [['Departamento', p.area], ['Puesto', p.role]];
    if (!p.off) { pairs.push(['Turno previsto', rangeText(p)]);
      if (m.read) { pairs.push(['Entrada', p.tin === null ? (p.status === 'missing' ? 'Sin fichar' : 'Sin registro') : fmtTime(p.tin)], ['Salida', p.tout !== null ? fmtTime(p.tout) : p.status === 'inside' ? 'Sigue dentro' : 'Sin registro']);
        if (p.diff !== null) pairs.push(['Respecto al inicio', p.diff === 0 ? 'A la hora prevista' : Math.abs(p.diff) + ' min ' + (p.diff > 0 ? 'después' : 'antes')]);
        if (p.tin !== null && p.status !== 'review') { const t = (p.tout ?? m.at) - p.tin; pairs.push([p.tout === null ? 'Desde la entrada' : 'Entre fichajes', Math.floor(t / 60) + ' h ' + t % 60 + ' min']); } } }
    const note = p.off ? 'La ausencia se muestra sin indicar el motivo.' : key === 'manana' ? 'Solo se muestra el turno previsto de mañana.' : !m.read ? 'Fichajes no disponibles. El horario previsto no acredita la presencia.' : p.status === 'missing' ? 'Han pasado más de cinco minutos desde el inicio del turno y no figura una entrada. Comprueba el registro antes de sacar conclusiones.' : p.late ? 'La entrada supera en más de cinco minutos el inicio previsto. Comprueba si hubo un cambio de turno.' : p.status === 'inside' ? 'Hay un fichaje de entrada y no se ha registrado una salida en la última lectura.' : p.status === 'later' ? 'El turno todavía no ha empezado.' : p.status === 'out' ? 'Hay una hora de entrada y otra de salida.' : 'Revisa el cuadrante y la última lectura disponible.';
    panel('Detalle del turno', '<div class="row">' + box('team', 'violet') + '<div><h2>' + esc(p.name) + '</h2><small>' + esc(cap(dayName(key === 'hoy' ? hoyYmd() : addYmd(hoyYmd(), 1)))) + '</small></div></div>' + staffStatus(p) + list(pairs) + (p.off ? '' : '<div class="detailAxis">' + axes(m).tracks(p) + '</div>' + timelineKey(m)) + info('Lectura del registro', note) + '<small>GolfManager · ' + (m.read && m.clock ? 'Fichajes de las ' + m.clock : 'Cuadrante') + '</small>' + (V.page === 'staff' ? secondary('close', 'Volver al equipo') : primary('go:staff', 'Ver todos los turnos')));
  }

  // ---------- pintado ----------
  function pageHtml() {
    if (V.page === 'home') return pageHome();
    if (V.page === 'field') return pageField();
    if (V.page === 'staff') return pageStaff();
    return pageLegacy(V.page);
  }
  let pintado = '';
  function render(keep) {
    if (!cont || $('#appView').hidden) return;
    H.setAttribute('data-v6page', V.page);
    const y = main.scrollTop;
    pintarRail(); pintarCabecera(); pintarDock();
    const html = K(pageHtml()); const firmaHtml = V.page + '|' + html;
    if (firmaHtml !== pintado) { const ae = document.activeElement; const foc = ae && ae.id && pages.contains(ae) ? ae.id : ''; const sel = foc && ae.selectionStart;
      pages.innerHTML = keep ? html : '<div class="k-show">' + html + '</div>'; pintado = firmaHtml;
      if (foc) { const n = document.getElementById(foc); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(sel, sel); } catch (e) { /* */ } } } }
    if (keep) main.scrollTop = y;
  }
  function go(k, target) {
    close();
    if (k === 'personal') { V.page = 'personal'; const t = $('#tabPer'); if (t) t.click(); }
    else {
      V.page = k; if (k === 'staff') { V.stateKey = 'all'; V.dept = 'all'; V.needle = ''; }
      if (k === 'agenda') V.agendaDate = hoyYmd();
      if (S.view !== 'cng') { const t = $('#tabCng'); if (t) t.click(); }
      D.setTab(LEG[k], target);
    }
    try { sessionStorage.setItem('dp13.page', V.page); } catch (e) { /* */ }
    pintado = ''; render(); if (!target) main.scrollTop = 0;
    else requestAnimationFrame(() => { const el = document.getElementById(target); if (el) el.scrollIntoView({ block: 'start' }); });
  }
  // Las secciones conservadas pueden cambiar de pestaña por su cuenta (enlaces internos): se sigue su estado.
  const LEG2V = { pTuyo: 'tasks', pCorreo: 'mail', pClientes: 'mail', pReuniones: 'agenda', pCentro: 'field', pTorneos: 'tournaments', pAuditoria: 'audit' };
  function seguirLegacy() {
    if (V.page === 'personal') { if ($('#per') && $('#per').hidden) { V.page = 'home'; render(); } return; }
    const vis = Object.keys(LEG2V).find((id) => { const el = document.getElementById(id); return el && !el.hidden && !$('#cng').hidden; });
    if (vis && LEG2V[vis] !== V.page) { V.page = LEG2V[vis]; pintado = ''; render(); }
    else if (!vis && $('#pInicio') && !$('#pInicio').hidden && !['home', 'staff'].includes(V.page)) { V.page = 'home'; pintado = ''; render(); }
    if ($('#per') && !$('#per').hidden && V.page !== 'personal') { V.page = 'personal'; render(); }
  }

  // ---------- acciones ----------
  function legacyClick(sel) { const b = $(sel); if (b) b.click(); }
  function abrirAsunto(id) { const it = S.items.find((x) => String(x.id) === String(id)); if (it) D.openEditor(it); }
  function act(action, ev) {
    const [a, b, c] = action.split(':');
    if (/^(layout5|save5|restore5|show5|move5)$/.test(a)) return cambiarInicio(a, b, c, action);
    switch (a) {
      case 'go': return go(b);
      case 'legacy': if (b === 'mfa') { close(); return legacyClick('#btnDosPasos'); } return go(LEG2V[b] || 'home', c);
      case 'close': return close();
      case 'theme': return toggleTheme();
      case 'search': close(); return legacyClick('#v10Buscar');
      case 'ask': close(); return legacyClick('#orb');
      case 'alerts': return avisosPanel();
      case 'prefs': return prefsPanel();
      case 'profile': return profilePanel();
      case 'more': return morePanel();
      case 'personal': return go('personal');
      case 'logout': close(); return legacyClick('#btnSalir');
      case 'part': return partePanel();
      case 'sales': return salesPanel();
      case 'sources': return fuentesPanel();
      case 'daily': return dailyPanel();
      case 'cambios': return cambiosPanel();
      case 'acc': { const x = $('#hAcc [data-v9g="' + CSS.escape(b) + '"]'); if (x) x.click(); return; }
      case 'report4': return report4();
      case 'clients4': return clients4();
      case 'mailteam': close(); go('mail'); try { if (D.v10Vista) D.v10Vista('equipo'); } catch (e) { /* */ } return;
      case 'newtask': return go('tasks', 'h-firma');
      case 'task': close(); return abrirAsunto(action.slice(5));
      case 'event': return eventPanel(action.slice(6));
      case 'staffissue': V.page = 'staff'; go('staff'); V.stateKey = 'issue'; pintado = ''; return render(true);
      case 'shift': V.dayKey = b; V.stateKey = 'all'; pintado = ''; return render(true);
      case 'shiftstate': V.stateKey = V.stateKey === b ? 'all' : b; pintado = ''; return render(true);
      case 'shiftclear': V.stateKey = 'all'; V.dept = 'all'; V.needle = ''; close(); pintado = ''; return render(true);
      case 'dept': V.dept = action.slice(5); pintado = ''; return render(true);
      case 'selectdept': { const m = teamModel(); const opts = ['all'].concat(m ? m.names : AREAS); return panel('Departamento', '<div>' + opts.map((n) => row('changearea:' + n, V.dept === n ? 'check' : 'team', 'blue', n === 'all' ? 'Todo el equipo' : n)).join('') + '</div>'); }
      case 'changearea': V.dept = action.slice(11); close(); pintado = ''; return render(true);
      case 'findp': return panel('Buscar en el equipo', '<input type="search" autocomplete="off" id="v6findp" aria-label="Nombre o puesto" placeholder="Nombre o puesto" value="' + esc(V.needle) + '"><div id="v6findResults">' + staffSearchResults(V.needle) + '</div>', '#v6findp');
      case 'employee': return worker(b, +c);
      case 'askshift': { const k = V.dayKey || autoDay(); close(); try { D.openChat(false, { tarjeta: 'turnos', rotulo: 'Turnos de ' + (k === 'manana' ? 'mañana' : 'hoy'), dia: k === 'manana' ? addYmd(hoyYmd(), 1) : hoyYmd() }); } catch (e) { legacyClick('#orb'); } return; }
      case 'units': V.unitFilter = b; pintado = ''; return render(true);
      case 'trend': V.trend = b; V.barIndex = null; pintado = ''; return render(true);
      case 'pick': V.barIndex = +b; pintado = ''; return render(true);
      case 'week': { const d = V.agendaDate || hoyYmd(); V.agendaDate = addYmd(d, 7 * (+b)); pintado = ''; return render(true); }
      case 'date': V.agendaDate = b; pintado = ''; return render(true);
      default: return undefined;
    }
  }
  function staffSearchResults(q) { const m = teamModel(); if (!m) return ''; const f = m.items.filter((p) => norm(p.name + ' ' + p.role + ' ' + p.area).includes(norm(q))); return K(f.map((p) => row('employee:' + m.key + ':' + p.id, 'team', 'blue', p.name, p.area + ' · ' + rangeText(p) + (m.read && p.tin !== null ? ' · Entrada ' + fmtTime(p.tin) : ''))).join('') || '<p class="middleNote">No se han encontrado coincidencias.</p>'); }
  function onClick(ev) { const b = ev.target.closest('[data-v6a]'); if (!b || !cont.contains(b)) return; ev.preventDefault(); act(b.dataset.v6a, ev); }
  function onSubmit(ev) { ev.preventDefault(); }
  function onInput(ev) {
    const t = ev.target;
    if (t.id === 'v6staffSearch') { V.needle = t.value; const l = $('#v6staffList'); const m = teamModel(); if (l) l.innerHTML = K(listShifts(m)); }
    if (t.id === 'v6findp') { V.needle = t.value; const r = $('#v6findResults'); if (r) r.innerHTML = staffSearchResults(t.value); }
  }
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && cont && !$('#appView').hidden) { /* el buscador de V10 ya escucha Ctrl K */ } });

  // ---------- arranque y repintado ----------
  try { V.seen = sessionStorage.getItem('dp13.vistos') || ''; } catch (e) { /* */ }
  function arrancar() {
    const app = $('#appView'); if (!app || app.hidden) { H.classList.remove('v13on'); return; }
    armar(); H.classList.add('v13on');
    if (V.page !== 'home' && V.page !== 'personal' && LEG[V.page]) { try { D.setTab(LEG[V.page]); } catch (e) { /* */ } }
    // Auditoría y parte de campo: una lectura al abrir (Supabase, sin IA), luego cada 2 minutos como máximo por su propia caché.
    try { if (D.renderAuditoria && !window.DP211.leido) D.renderAuditoria(); } catch (e) { /* */ }
    try { if (D.v12cargarParteCampo) D.v12cargarParteCampo(); } catch (e) { /* */ }
    render();
  }
  const prevRender = D.render;
  D.render = function () { if (prevRender) prevRender.apply(this, arguments); try { ocultarDuplicados(); render(true); } catch (e) { console.error('V13', e); } };
  new MutationObserver(arrancar).observe($('#appView'), { attributes: true, attributeFilter: ['hidden'] });
  const obs = new MutationObserver(() => { if (cont) seguirLegacy(); });
  ['pInicio', 'pTuyo', 'pCorreo', 'pCentro', 'pClientes', 'pReuniones', 'pTorneos', 'per', 'cng'].forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
  setTimeout(() => { const a = $('#pAuditoria'); if (a) obs.observe(a, { attributes: true, attributeFilter: ['hidden'] }); }, 0);
  // Reloj: el Inicio cambia «En 9 min», saludos y estados con el paso del tiempo sin volver a leer datos.
  setInterval(() => { if (cont && !document.hidden && !layer.firstChild) render(true); }, 60000);
  // Lecturas que llegan después (auditoría, competiciones, parte de campo): se repinta al cambiar su firma, sin pedir datos.
  let firma = '';
  setInterval(() => {
    if (!cont || document.hidden) return;
    const A = window.DP211 || {}, E = S.eus || {};
    const f = [A.leido, A.at, (A.anot || []).length, A.error, E.cargado, E.at, (E.filas || []).length, E.error, JSON.stringify(S.campoParte || null).length, S.loaded, ($('#hAcc') || {}).textContent].join('|');
    if (f !== firma) { firma = f; if (!layer.firstChild) { pintado = ''; render(true); } }
  }, 1500);
  window.DP13 = { V, render, go, act, prioridades, estadoInicio, teamModel, ventasHoy };
  arrancar();
})();
