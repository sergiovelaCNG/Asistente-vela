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
    requests: 'm4 12 16-7-6 15-3-6z',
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
  // P234 (27/12/2026 · Sr. Vela): de 00:00 a 08:00 lo del día nuevo aún no existe. Hasta que llega se enseña el cierre de AYER, siempre
  // rotulado «ayer»; nunca se presenta como de hoy. En cuanto hay lectura, parte o informe de hoy, mandan ellos. Desde las 08:00, como siempre.
  const madrugada = () => { const n = nowMin(); return n !== null && n < 8 * 60; };
  const ayerYmd = () => addYmd(hoyYmd(), -1);
  function cierreAyer() { const v = S.vivo, d = v && v.datos, w = S.vivoRaw && S.vivoRaw.datos; return madrugada() && d && d.deAyer && w && w.fecha === ayerYmd() && w.unidades ? w : null; }
  const cierreHora = () => { const w = cierreAyer(); return w ? hm(w.generado) : ''; };
  const selloVivo = () => { const d = vivo(); return d ? (d.deAyer ? 'ayer ' : '') + vivoHora() : ''; };
  const ventasAyer = () => { const w = cierreAyer(), vh = w && w.unidades.ventas_hoy; return vh && vh.version === 'P86' && vh.fecha === w.fecha && typeof vh.total === 'number' ? vh : null; };
  function informeAyer() { const s = S.sync; return madrugada() && s && s.datos && D.localDay(s.at) === ayerYmd() ? s.datos : null; }
  function parteAyer() {
    const p = S.campoParte; if (!madrugada() || !p || p.fecha !== ayerYmd()) return null;
    const h = hm(p.at);
    return { ayer: true, bandera: p.bandera || null, green: p.green ? String(p.green) : null, buggies: p.buggies || null, nota: p.otra || '', enlace: p.enlace || null, inst: Array.isArray(p.instalaciones) ? p.instalaciones : null, sinParte: false, aviso: '', fuente: 'Parte de campo de ayer' + (h ? ', ' + h : '') };
  }
  const ventasHoy = () => { const d = vivo(); const vh = d && d.unidades.ventas_hoy; return vh && vh.version === 'P86' && vh.fecha === hoyYmd() && typeof vh.total === 'number' ? vh : null; };
  const syncHoy = () => (D.syncHoy ? D.syncHoy() : null);
  const campo = () => { try { return D.v12campoHoy ? D.v12campoHoy() : null; } catch (e) { return null; } };
  const unidad = (o, k, f) => { const u = o && o[k]; return u && typeof u[f] === 'number' ? u[f] : null; };

  // ---------- estado de la vista ----------
  P.super = 'M12 2.5 4 6v5.5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6ZM8 12h2l1.5-3 2 6 1.2-3H17';
  P.sales = P.euro;
  const NAV = { sales: 'Ventas', home: 'Inicio', super: 'Supervisor', tasks: 'Asuntos', requests: 'Peticiones', mail: 'Correo', agenda: 'Agenda', field: 'Campo', staff: 'Fichajes', tournaments: 'Torneos', team: 'Equipo', audit: 'Auditoría' };
  const LEG = { sales: 'pInicio', home: 'pInicio', super: 'pInicio', tasks: 'pTuyo', requests: 'pPeticiones', mail: 'pCorreo', agenda: 'pReuniones', field: 'pCentro', staff: 'pInicio', tournaments: 'pTorneos', team: 'pEquipo', audit: 'pAuditoria' };
  const V = { page: 'home', dayKey: null, dept: 'all', stateKey: 'all', needle: '', unitFilter: 'all', trend: 'Golf', barIndex: null, agendaDate: null, edicion: null, seen: '' };
  try { const p = sessionStorage.getItem('dp13.page'); if (p && (NAV[p] || p === 'personal')) V.page = p; } catch (e) { /* */ }
  const ORDEN = ['field', 'tournaments', 'staff', 'partes', 'mail', 'audit', 'sales'];
  function portada() { try { const x = JSON.parse(localStorage.getItem('dp13.portada') || 'null'); if (Array.isArray(x) && x.length && x.every((k) => ORDEN.includes(k))) return x.includes('partes') || localStorage.getItem('dp13.partes') ? x : x.concat('partes'); } catch (e) { /* */ } return ORDEN.slice(); }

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
    const cm = $('#cleoMain'); if (cm) { new MutationObserver(agMarca).observe(cm, { childList: true }); agMarca(); } // P262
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
    return { super: (window.DPSUP || {}).pendientes || 0, requests: (window.DPPET || {}).pendientes || 0, team: (window.DPEQUIPO || {}).pendientes || 0, tasks: prioridades().length, mail: correo().mios, staff: (() => { const m = teamModel('hoy'); return m && m.read ? totals(m.items).alerts : 0; })(), audit: auditoria().pend || 0 };
  }
  // Smart Panel de la oficina (26/12/2026): enlace a su página, en otra pestaña y con la misma sesión.
  P.tele = 'M3 5h18v12H3ZM8 21h8M12 17v4';
  const aPanel = (h) => h.replace(/^<button type="button"/, '<a href="panel-ajustes.html" target="_blank" rel="noopener" style="text-decoration:none"').replace(/ data-v6a="[^"]*"/, '').replace(/<\/button>$/, '</a>');
  function navbtn(k, c) {
    const n = c[k]; const act = V.page === k;
    return '<button type="button" data-go6="' + k + '" data-v6a="go:' + k + '" class="navbtn ' + (act ? 'active' : '') + '" ' + (act ? 'aria-current="page"' : '') + ' aria-label="' + NAV[k] + '" title="' + NAV[k] + '">' + icon(k) + '<span class="navtxt">' + NAV[k] + '</span>' + (n ? '<span class="num">' + n + '</span>' : '') + '</button>';
  }
  function pintarRail() {
    if (V.visita) { rail.innerHTML = K('<aside aria-label="Barra lateral"><div class="brand row">' + seal + '<div><b>Centro Nacional de Golf</b></div></div><nav aria-label="Principal">' + navbtn('home', {}) + '</nav><div class="grow"></div>' + btn('visita', icon('lock') + '<span class="navtxt">Salir</span>', 'navbtn', 'Salir del modo visitas') + '</aside>'); return; }
    const c = counts(); const nm = nombre();
    rail.innerHTML = K('<aside aria-label="Barra lateral"><div class="brand row">' + seal + '<div><b>Despacho</b><small>Dirección Deportiva</small></div></div>' +
      btn('search', icon('search', 18) + '<span>Buscar</span><kbd>Ctrl K</kbd>', 'searchbtn', 'Buscar en Despacho') +
      '<nav aria-label="Principal"><div class="group">Mi despacho</div>' + ['home', 'super', 'tasks', 'requests', 'mail', 'agenda'].map((k) => navbtn(k, c)).join('') +
      '<div class="group">Gestión del CNG</div>' + ['field', 'sales', 'staff', 'tournaments', 'team', 'audit'].map((k) => navbtn(k, c)).join('') + aPanel(btn('', icon('tele') + '<span class="navtxt">Smart Panel</span>', 'navbtn', 'Smart Panel')) + '</nav><div class="grow"></div>' +
      btn('personal', icon('user') + '<span class="navtxt">Personal</span>', 'navbtn ' + (V.page === 'personal' ? 'active' : ''), 'Personal') +
      btn('prefs', icon('settings') + '<span class="navtxt">Ajustes</span>', 'navbtn', 'Ajustes') +
      btn('profile', '<span class="avatar">' + esc(nm.slice(0, 1).toUpperCase()) + 'V</span><div class="grow"><b>' + esc(nm) + ' Vela</b><small>Dirección Deportiva</small></div>' + icon('switch', 16), 'account row', 'Perfil y acceso') + '</aside>');
  }
  function fechaLarga() { return cap(new Date().toLocaleDateString('es-ES', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
  function pintarCabecera() {
    const home = V.page === 'home'; const t = V.page === 'personal' ? 'Personal' : NAV[V.page];
    const al = avisos().length, ojo = ib('visita', V.visita ? 'lock' : 'eye', V.visita ? 'Salir del modo visitas' : 'Modo visitas', 'ojo5' + (V.visita ? ' on' : ''));
    const stamp = home ? (vivoHora() ? ' · GolfManager ' + selloVivo() : '') : '';
    hdr.innerHTML = K('<header class="top line"><div class="row tit">' + (home ? btn('profile', seal + '<div><b>Despacho</b><small class="mobdate">' + esc(new Date().toLocaleDateString('es-ES', { timeZone: TZ, day: 'numeric', month: 'short' })) + esc(stamp.replace('GolfManager ', '')) + '</small></div>', 'mobile mobrand', 'Perfil y acceso') : '') +
      '<h1 class="' + (home ? 'homeTitle' : '') + '">' + esc(t) + '</h1><span class="date">' + esc(fechaLarga()) + '<span class="fixedStamp">' + esc(stamp) + '</span></span></div><div class="actions">' +
      (V.visita ? ojo + ib('theme', isDark() ? 'sun' : 'moon', isDark() ? 'Modo claro' : 'Modo oscuro') + '</div></header>' : btn('nueva', icon('plus', 20) + '<span>Nueva</span>', 'ib nueva5', 'Nueva') + ojo + btn('ask', orb + 'Asistente', 'orbwrap') + ib('search', 'search', 'Buscar', 'mobile') + ib('theme', isDark() ? 'sun' : 'moon', isDark() ? 'Modo claro' : 'Modo oscuro') + ib('alerts', 'bell', 'Avisos' + (al ? ' · ' + al : ''), al && V.seen !== firmaAvisos() ? 'alert' : '') + '</div></header>'));
  }
  function pintarDock() {
    if (V.visita) { dock.innerHTML = K('<nav class="dock" aria-label="Navegación móvil">' + btn('visita', icon('lock', 22) + 'Salir del modo visitas', 'tap active') + '</nav>'); return; }
    const d = (k) => btn('go:' + k, icon(k, 22) + NAV[k], 'tap ' + (V.page === k ? 'active' : ''));
    dock.innerHTML = K('<nav class="dock" aria-label="Navegación móvil">' + d('home') + d('tasks') + btn('ask', orb + 'Asistente', 'ask') + d('mail') + btn('more', icon('more', 23) + 'Más', ['home', 'tasks', 'mail'].includes(V.page) ? '' : 'active') + '</nav>');
  }

  // ---------- asuntos: prioridades con las reglas de app.js ----------
  const PRIO = { urgente: 0, alta: 1, normal: 2, baja: 3 };
  function prioridades() {
    const cng = S.items.filter((it) => (it.ambito || 'cng') === 'cng' && D.open(it) && !D.snoozed(it));
    const firma = cng.filter((it) => (it.tipo === 'tarea' || !it.tipo) && !D.blocker(it) && !D.isInc(it))
      .filter((it) => it.prioridad === 'urgente' || it.prioridad === 'alta' || (D.daysUntil(it.fecha_limite) !== null && D.daysUntil(it.fecha_limite) <= 1));
    // P246 fase 6: misma regla que el centro de decisiones (P247): lo que espera al equipo o al cliente no es prioridad tuya.
    const ajeno = (it) => it.origen === 'agente_correo' && !!it.turno && it.turno !== 'sergio' && !it.pospuesto_hasta && !!(it.extra && it.extra.plazo_auto);
    const enc = cng.filter((it) => it.tipo === 'seguimiento' && !ajeno(it) && D.daysUntil(it.fecha_limite) !== null && D.daysUntil(it.fecha_limite) <= 0);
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
    return btn('task:' + it.id, '<span class="mark5">' + icon(ic, 19) + '</span><span class="content5"><strong>' + esc(it.origen === 'agente_correo' && it.detalle ? it.detalle : (D.tituloDe ? D.tituloDe(it) : it.titulo) || 'Asunto sin título') + '</strong><small>' + esc(sub) + '</small></span><span class="limit5">' + esc(cap(lim)) + (venc ? '<em>Vencido</em>' : n === 0 ? '<em>Vence hoy</em>' : '') + '</span>' + icon('right', 15, 'go5'), 'decision5' + (venc ? ' late5' : ''));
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
    const MC = D.miCorreo ? D.miCorreo() : null, mios = MC ? MC.map((x) => x.p) : null; // P246 F9
    const borr = (S.solicitudes || []).filter((s) => s.tipo === 'borrador' && (s.estado === 'pendiente' || s.estado === 'error')).length;
    return { ok: !!pend, mios: mios ? mios.length : 0, viejos: mios ? mios.filter((p) => typeof p.dias === 'number' && p.dias >= 2).length : 0, equipo: pend ? pend.filter((p) => p.bandeja !== 'Sergio').length : 0, borr, at: r && r.at };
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
  // P226 (19/12/2026 · Sr. Vela): la ACTIVIDAD OPERATIVA de Inicio no es el RECUENTO ESTADÍSTICO del Agente de Torneos.
  // `cuenta_torneo` solo decide si una competición computa como torneo (lo calcula el Agente de Torneos); aquí no se usa para
  // ocultar nada: un Pool privado del día ocupa el campo y debe verse. Se excluyen solo las canceladas, anuladas o aplazadas
  // (salen aparte como aviso). Fechas como texto AAAA-MM-DD en hora de Madrid; «hoy» = fecha_inicio <= hoy <= fecha_fin.
  // Que una competición sea de hoy no significa que esté en curso: solo se dice «programada para hoy» y su estado tal como consta.
  const MOD = { P: 'Propio CNG', F: 'Federativo', PO: 'Pool privado', PR: 'Profesional', PB: 'Pruebas RFEG', A: 'Amateur', AB: 'Abierto', B: 'Benéfico' };
  const CAT = { TORNEO: 'Torneo', POOL: 'Pool', INTERCLUBES: 'Interclubes', SIN_CODIGO: 'Sin código' };
  const modalidad = (c) => MOD[c.codigo] || CAT[c.categoria] || (c.codigo ? 'Código ' + c.codigo : 'Sin modalidad');
  const NOVALE = /cancel|anulad|aplazad|suspend/i;
  function nombreTorneo(c) {
    let n = String(c.nombre_oficial || c.nombre || 'Competición').trim();
    if (!c.nombre_oficial && c.codigo) n = n.replace(new RegExp('^' + c.codigo.replace(/[^A-Z]/gi, '') + '\\s+', 'i'), '');
    return cap(n);
  }
  function agendaTorneos() {
    const E = S.eus; if (!E || !E.cargado) return { ok: false, error: E && E.error };
    if (E.error) return { ok: false, error: E.error };
    const hoy = hoyYmd(), man = addYmd(hoy, 1);
    const fin = (c) => c.fecha_fin || c.fecha_inicio;
    const vivas = (E.filas || []).filter((c) => c && c.fecha_inicio && fin(c) >= hoy).sort((a, b) => String(a.fecha_inicio).localeCompare(String(b.fecha_inicio)) || String(a.salida || '').localeCompare(String(b.salida || '')));
    const act = vivas.filter((c) => !NOVALE.test(c.estado || '')), caidas = vivas.filter((c) => NOVALE.test(c.estado || '') && c.fecha_inicio <= addYmd(hoy, 14));
    const en = (d) => act.filter((c) => c.fecha_inicio <= d && d <= fin(c));
    const H = en(hoy), M = en(man).filter((c) => !H.includes(c)), Px = act.filter((c) => c.fecha_inicio > man);
    const dec = ((E.estado && E.estado.alertas) || []).filter((x) => x.nivel === 'decision');
    return { ok: true, hoy: H, manana: M, prox: Px, caidas, decisiones: dec.length, dec, at: E.at };
  }
  // Compatibilidad: avisos y otros usos piden el «siguiente» evento operativo.
  function proximoTorneo() { const t = agendaTorneos(); if (!t.ok) return t; const c = t.hoy[0] || t.manana[0] || t.prox[0] || null; return Object.assign(t, { c }); }
  function diaTorneo(c) {
    const hoy = hoyYmd(), f = c.fecha_fin || c.fecha_inicio;
    if (c.fecha_inicio <= hoy && hoy <= f) { if (f === c.fecha_inicio) return 'Hoy'; const n = Math.round((new Date(hoy) - new Date(c.fecha_inicio)) / 864e5) + 1, t = Math.round((new Date(f) - new Date(c.fecha_inicio)) / 864e5) + 1; return 'Hoy · día ' + n + ' de ' + t; }
    if (c.fecha_inicio === addYmd(hoy, 1)) return 'Mañana';
    return cap(shortDay(c.fecha_inicio));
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
    key = key || V.dayKey || (cierreAyer() ? 'ayer' : autoDay()); if (key === 'ayer' && !cierreAyer()) key = 'hoy';
    const ayer = key === 'ayer', d = ayer ? cierreAyer() : vivo(); const info = d && d.unidades.turnos, campoT = ayer ? 'hoy' : key;
    if (!info || info.version !== 'P81' || !info[campoT]) return null;
    // P234: los fichajes leídos ayer no valen para los turnos de hoy (salían todos «sin registro»).
    const groups = info[campoT], read = campoT === 'hoy' && !d.deAyer && info.fichajes === true, clock = read ? madridTime(info.fichajes_leidos) : '', at = toMinute(clock) ?? nowMin();
    if (at === null || typeof groups !== 'object' || !Object.values(groups).some(Array.isArray)) return null;
    const names = [...new Set(AREAS.concat(Object.keys(groups)))], items = [];
    for (const a of names) { if (!Array.isArray(groups[a])) continue; const rows = groups[a].filter((x) => x && typeof x === 'object').map((x) => Object.assign(parsePunch(x, campoT, read, at), { area: a })); rows.sort((p, q) => (p.start ?? 1e5) - (q.start ?? 1e5)); items.push(...rows); }
    items.forEach((p, i) => { p.id = i; });
    const known = names.filter((a) => Array.isArray(groups[a]));
    return { items, names, known, read, at, clock, key, fichajes: info.fichajes, partial: known.length < names.length, ayer };
  }
  const equipoDia = () => teamModel('ayer') || teamModel('hoy'); // P234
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
    const ns = (window.DPSUP || {}).pendientes; if (ns) L.push(['go:super', 'super', 'amber', cantidad(ns, 'decisión del supervisor te espera', 'decisiones del supervisor te esperan'), 'Supervisor']);
    const ne = (window.DPEQUIPO || {}).pendientes; if (ne) L.push(['go:team', 'team', 'amber', cantidad(ne, 'necesidad del equipo por responder', 'necesidades del equipo por responder'), 'Equipo']);
    return L;
  }
  const firmaAvisos = () => avisos().map((x) => x[0] + x[3]).join('|');

  // ---------- INICIO ----------
  // Sin conexión y sin copia guardada: las listas vacías no significan «nada pendiente».
  const caido = () => !!S.loadErr && !S.snapAt;
  function estadoCampo() {
    const c = campo();
    const pa = !c || c.sinParte ? parteAyer() : null;
    if (pa) return { abierto: null, txt: 'Parte de hoy aún sin llegar · se muestra el de ayer', c: pa };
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
    const nota = !esCampo && c.nota && !c.ayer ? '<span>' + icon('pin', 17) + esc(String(c.nota).replace(/\.$/, '').slice(0, 60)) + '</span>' : '';
    return '<div class="courseNotes"><span>' + icon('golf', 18) + 'Bandera ' + v(c.bandera) + '</span><span>' + icon('speed', 18) + '<em class="velFull">Velocidad de green ' + v(c.green) + '</em><em class="velShort">Vel. green ' + v(c.green) + '</em></span><span>' + icon('cart', 20) + esc(lowBug(c.buggies) || 'Buggies: sin dato') + '</span>' + nota + '</div>';
  }
  function saludo() { const h = (nowMin() ?? 600) / 60; return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }
  function hero(esCampo) {
    const e = estadoCampo(); const n = prioridades().length, m = citas().filter((x) => new Date(x.inicio).toLocaleDateString('en-CA', { timeZone: TZ }) === hoyYmd()).length;
    const beacon = e.abierto === true ? '' : e.abierto === false ? ' closed' : ' unknown';
    const titulo = esCampo ? (e.c && e.c.nota && !e.c.ayer ? String(e.c.nota).replace(/\.$/, '') : e.txt) : saludo() + ', ' + nombre();
    return '<section class="hero arHero ' + (esCampo ? 'courseBanner' : '') + '"><div class="arTop"><span class="arOpen"><i class="beacon' + beacon + '"></i>' + esc(e.txt) + '</span>' + btn('part', 'Ver parte ' + icon('right', 15), 'toPart') + '</div>' +
      '<div class="arHeadline"><h2>' + esc(titulo) + '</h2>' + (esCampo ? '' : '<p>' + btn('go:tasks', n ? cantidad(n, 'asunto pendiente', 'asuntos pendientes') : caido() ? 'Asuntos no disponibles' : 'Sin asuntos pendientes', 'jumpNote') + ' · ' + btn('go:agenda', m ? cantidad(m, 'cita por delante', 'citas por delante') : caido() ? 'Agenda no disponible' : 'Sin más citas hoy', 'jumpNote') + '</p>') + '</div>' + conditions(esCampo) + '</section>';
  }
  function estadoInicio() {
    const d = vivo(); const u = d && d.unidades;
    const golfT = unidad(u && u.hoy, 'Golf', 'reservas'), golfH = unidad(u && u.hoy_hechas, 'Golf', 'reservas') ?? (golfT !== null ? 0 : null);
    const escT = unidad(u && u.hoy, 'Escuela', 'reservas'), escH = unidad(u && u.hoy_hechas, 'Escuela', 'reservas') ?? (escT !== null ? 0 : null);
    const hv = vivoHora();
    const field = d ? { icon: 'golf', label: 'Campo y escuela', title: golfT === null ? 'Golf: ' + ND.toLowerCase() : cantidad(Math.max(0, golfT - golfH), 'salida pendiente', 'salidas pendientes'), note: (escT === null ? 'Clases: no disponible' : cantidad(Math.max(0, escT - escH), 'clase pendiente', 'clases pendientes')) + ' · ' + selloVivo(), a: 'p:field' }
      : { icon: 'golf', label: 'Campo y escuela', title: 'Sin actualizar', note: 'GolfManager sin lectura de hoy', a: 'p:field', attention: true };
    const t = agendaTorneos();
    const nom = (L) => L.length === 1 ? nombreTorneo(L[0]) : cantidad(L.length, 'evento', 'eventos');
    const tournaments = t.error ? { icon: 'tournaments', label: 'Torneos', title: 'No disponible', note: 'Lectura de competiciones fallida', a: 'p:tournaments', attention: true }
      : !t.ok ? { icon: 'tournaments', label: 'Torneos', title: 'Cargando calendario…', note: 'Competiciones del CNG', a: 'p:tournaments' }
      : t.hoy.length ? { icon: 'tournaments', label: 'Torneos', title: nom(t.hoy), note: (t.hoy.length === 1 ? diaTorneo(t.hoy[0]) + ' · ' + modalidad(t.hoy[0]) : 'Hoy · ' + t.hoy.map(nombreTorneo).join(', ')) + (t.manana.length ? ' · Mañana: ' + nom(t.manana) : '') + (t.decisiones ? ' · ' + cantidad(t.decisiones, 'decisión', 'decisiones') : ''), a: 'p:tournaments', attention: !!t.decisiones, tag: 'Hoy' }
      : t.manana.length ? { icon: 'tournaments', label: 'Torneos', title: nom(t.manana), note: 'Mañana · ' + (t.manana.length === 1 ? modalidad(t.manana[0]) : t.manana.map(nombreTorneo).join(', ')) + ' · Hoy sin competiciones' + (t.decisiones ? ' · ' + cantidad(t.decisiones, 'decisión', 'decisiones') : ''), a: 'p:tournaments', attention: !!t.decisiones }
      : t.prox.length ? { icon: 'tournaments', label: 'Torneos', title: nombreTorneo(t.prox[0]), note: cap(shortDay(t.prox[0].fecha_inicio)) + ' · ' + modalidad(t.prox[0]) + (t.decisiones ? ' · ' + cantidad(t.decisiones, 'decisión', 'decisiones') : ''), a: 'p:tournaments', attention: !!t.decisiones }
        : { icon: 'tournaments', label: 'Torneos', title: 'Sin fechas próximas', note: 'Ver el calendario de eventos', a: 'p:tournaments' };
    const m = equipoDia();
    let staff;
    if (!m) staff = { icon: 'staff', label: 'Equipo', title: 'Turnos no disponibles', note: 'Sin lectura válida del cuadrante', a: 'p:staff', attention: true };
    else if (!m.read) staff = { icon: 'staff', label: 'Equipo', title: 'Fichajes no disponibles', note: 'Solo cuadrante · ' + cantidad(totals(m.items).all, 'turno', 'turnos'), a: 'p:staff', attention: true };
    else { const z = totals(m.items); const al = [z.missing ? z.missing + ' sin fichar' : '', z.late ? cantidad(z.late, 'retraso', 'retrasos') : '', z.review ? z.review + ' por comprobar' : '', z.absent ? cantidad(z.absent, 'ausencia', 'ausencias') : ''].filter(Boolean).join(' · ');
      staff = { icon: 'staff', label: 'Equipo', title: z.alerts ? cantidad(z.alerts, 'fichaje por revisar', 'fichajes por revisar') : z.inside + ' en el centro', note: (al || 'Sin avisos') + ' · ' + m.clock, a: 'p:staff', attention: !!z.alerts };
      if (m.ayer) { staff.title = z.alerts ? staff.title : 'Jornada sin avisos'; staff.note = 'Ayer · ' + staff.note; } }
    const c = correo();
    const mail = !c.ok ? { icon: 'mail', label: 'Correo', title: caido() ? 'No disponible' : 'Sin revisión del correo', note: caido() ? 'Sin conexión' : 'Aún sin datos de hoy', a: 'p:mail', attention: true }
      : { icon: 'mail', label: 'Correo', title: cantidad(c.mios, 'mensaje pendiente', 'mensajes pendientes'), note: (c.borr ? cantidad(c.borr, 'borrador', 'borradores') : 'Sin borradores') + (c.viejos ? ' · ' + c.viejos + ' con más de 2 días' : '') + (c.equipo ? ' · ' + c.equipo + ' del equipo' : ''), a: 'p:mail', attention: c.viejos > 0 };
    const a = auditoria();
    const audit = !a.ok ? { icon: 'audit', label: 'Auditoría', title: a.error ? 'No disponible' : 'Sin leer todavía', note: 'Caddy Master · control interno', a: 'p:audit' }
      : { icon: 'audit', label: 'Auditoría', title: a.pend ? cantidad(a.pend, 'caso por revisar', 'casos por revisar') : a.casos ? 'Todos con anotación' : 'Sin casos abiertos', note: (a.evaluado === false ? 'NO EVALUADA · ' : '') + (a.fecha ? 'Control del ' + a.fecha : 'Caddy Master'), a: 'p:audit', attention: a.pend > 0 || a.evaluado === false };
    const vh = ventasHoy(), va = vh ? null : ventasAyer();
    const sales = va ? { icon: 'euro', label: 'Ventas', title: money(va.total), note: 'Ayer · con IVA · corte ' + cierreHora() + (va.completo === false ? ' · incompleto' : ''), a: 'p:sales' }
      : vh ? { icon: 'euro', label: 'Ventas', title: money(vh.total), note: 'Con IVA · corte ' + vivoHora() + (vh.completo === false ? ' · incompleto' : ''), a: 'p:sales' }
      : { icon: 'euro', label: 'Ventas', title: d ? ND : 'Sin actualizar', note: 'Ventas de hoy de GolfManager', a: 'p:sales', attention: true };
    // Partes diarios del equipo: una sola línea y solo si algo falla. Lo calcula despacho-equipo.js con su misma lectura.
    const pz = (window.DPEQUIPO || {}).partes, pf = pz || [];
    const partes = { icon: 'audit', label: 'Partes diarios', title: !pz ? 'Sin leer todavía' : !pf.length ? 'Nada pendiente' : pf.length === 1 ? pf[0].t : 'Partes diarios: ' + pf.length + ' cosas que mirar', note: pf.length === 1 ? pf[0].n : pf.length ? pf.map((x) => x.t).join('. ') : 'Campo, Gestión de Juego y cancha', a: 'partes:' + (pf.length ? pf[0].v : 'gj'), attention: pf.length > 0 };
    return { field, tournaments, staff, partes, mail, audit, sales };
  }
  // Acciones del asistente por estado (en curso, para confirmar…): las mismas pastillas del Inicio anterior (#hAcc de app.js).
  function accAsistente() {
    const h = $('#hAcc'); if (!h || h.hidden) return '';
    const b = [...h.querySelectorAll('[data-v9g]')]; if (!b.length) return '';
    return '<div class="v13acc"><span>Asistente</span>' + b.map((x) => '<button type="button" data-v6a="acc:' + esc(x.dataset.v9g) + '">' + esc(x.textContent.trim()) + '</button>').join('') + '</div>';
  }
  // P261 (01/01/2027 · Sr. Vela): Inicio más corto. «Decide hoy» (tres como máximo) y un solo bloque del centro: cifras de hoy con lo que es
  // normal y, debajo, una línea por cada cosa que mirar. Sustituye a «El centro de un vistazo», «Esperan tu respuesta» y «Tus prioridades».
  function filaCorreo5(x) {
    const p = x.p, u = p.enlace ? D.urlOk(p.enlace) : '';
    return '<a class="decision5 correo5"' + (u ? ' href="' + esc(u) + '" target="_blank" rel="noopener"' : ' href="#" data-v6a="go:mail"') + '><span class="mark5">' + icon('mail', 19) + '</span><span class="content5"><strong>' + esc(x.frase || p.asunto || 'Sin asunto') + '</strong><small>' + esc([x.ayuda ? x.ayuda + ' pide ayuda' : 'Espera tu respuesta', x.frase ? p.asunto : p.area, x.prot ? 'datos protegidos' : ''].filter(Boolean).join(' · ')) + '</small></span><span class="limit5">' + esc(cap(x.hace)) + (x.fecha ? '<em>Fecha: ' + esc(x.fecha.txt) + '</em>' : '') + '</span>' + icon('right', 15, 'go5') + '</a>';
  }
  // Orden: un compañero que pide ayuda, vencido, vence hoy, correo con dos días o más (o con fecha de hoy o mañana) y el resto de prioridades. Un mismo hilo sale una vez.
  // Si hay correo que corre prisa, uno de los tres sitios es siempre suyo: lo vencido no puede taparlo.
  function decisiones5() {
    const PT = prioridades(), M = (D.miCorreo && D.miCorreo()) || null, n = (it) => D.daysUntil(it.fecha_limite), vistos = new Set(), L = [];
    const mete = (tipo, x, hilo) => { if (hilo && vistos.has(hilo)) return; if (hilo) vistos.add(hilo); L.push({ tipo, x }); };
    const prisa = (it) => n(it) !== null && n(it) <= 0;
    (M || []).filter((x) => x.ayuda).forEach((x) => mete('correo', x, x.p.thread_id)); // P246 F9: primero, el equipo que pide ayuda
    PT.filter(prisa).forEach((it) => mete('asunto', it, it.hilo_id));
    (M || []).filter((x) => (typeof x.p.dias === 'number' && x.p.dias >= 2) || (x.fecha && x.fecha.n <= 1)).forEach((x) => mete('correo', x, x.p.thread_id));
    PT.filter((it) => !prisa(it)).forEach((it) => mete('asunto', it, it.hilo_id));
    const T = L.slice(0, 3), c = L.find((y) => y.tipo === 'correo');
    if (c && !T.includes(c)) T[2] = c;
    return { T, mas: L.length - T.length, asuntos: PT.length, correos: M ? M.length : null };
  }
  function decideHoy() {
    const d = decisiones5();
    return '<section class="card focus5 decide5"><div class="line heading5"><h2>Decide hoy</h2><div class="enl5">' + navLink('go:tasks', 'Asuntos · ' + d.asuntos) + navLink('mailmio', 'Correo · ' + (d.correos === null ? '—' : d.correos)) + '</div></div><div class="rows5">' +
      (d.T.map((y) => y.tipo === 'correo' ? filaCorreo5(y.x) : lineaAsunto(y.x)).join('') || '<div class="nothing5">' + icon(caido() ? 'info' : 'check', 24) + '<strong>' + (caido() ? 'Asuntos no disponibles · sin conexión' : S.loaded ? 'Hoy no tienes nada que decidir' : 'Cargando…') + '</strong>' + navLink('newtask', 'Crear asunto') + '</div>') + '</div>' +
      (d.mas > 0 ? '<p class="mas5">Y ' + d.mas + ' más en Asuntos y Correo.</p>' : '') + '</section>';
  }
  // Lo normal: reservas que había, a esta misma hora, en los ocho últimos días iguales de la semana (reservas_historico, solo Dirección).
  // Del segundo valor más bajo al segundo más alto. Con menos de cinco días con dato no se enseña rango.
  const NORMAL5 = { clave: '', r: {}, cargando: false, at: 0 };
  async function leerNormal() {
    const d = vivo(); if (!d || !d.generado || !D.sb || NORMAL5.cargando) return;
    const clave = d.fecha + '|' + d.generado; if (NORMAL5.clave === clave || Date.now() - NORMAL5.at < 60000) return;
    NORMAL5.cargando = true; NORMAL5.at = Date.now();
    try {
      const dias = Array.from({ length: 8 }, (_, i) => addYmd(d.fecha, -7 * (i + 1))), g = Date.parse(d.generado), r = {};
      await Promise.all(['Golf', 'Escuela', 'Fitting'].map(async (u) => {
        const { data, error } = await D.sb.from('reservas_historico').select('generado,fecha,reservas').eq('unidad', u).in('fecha', dias).limit(1000);
        if (error) throw error;
        const V5 = dias.map((f, i) => {
          const ref = g - (i + 1) * 7 * 864e5; let mejor = null;
          (data || []).forEach((x) => { const dif = Math.abs(Date.parse(x.generado) - ref); if (x.fecha === f && typeof x.reservas === 'number' && dif <= 70 * 6e4 && (!mejor || dif < mejor.dif)) mejor = { dif, v: x.reservas }; });
          return mejor ? mejor.v : null;
        }).filter((v) => v !== null).sort((a, b) => a - b);
        if (V5.length >= 5) r[u] = { de: V5[1], a: V5[V5.length - 2], n: V5.length };
      }));
      NORMAL5.r = r; NORMAL5.clave = clave;
    } catch (e) { NORMAL5.r = {}; NORMAL5.clave = ''; }
    NORMAL5.cargando = false; if (V.page === 'home') render(true);
  }
  function normal5(u, v) {
    const d = vivo(), r = d && NORMAL5.clave === d.fecha + '|' + d.generado ? NORMAL5.r[u] : null; if (!r || v === null) return ['', ''];
    const z = r.de === r.a ? digits(r.de) : digits(r.de) + ' a ' + digits(r.a);
    return v < r.de ? ['baja5', 'Por debajo de lo normal, ' + z] : v > r.a ? ['alta5', 'Por encima de lo normal, ' + z] : ['', 'Lo normal: ' + z];
  }
  const DIAS5 = () => { const w = new Date(hoyYmd() + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long' }); return /s$/.test(w) ? w : w + 's'; };
  function centro5() {
    const d = vivo(), u = d && d.unidades, vh = ventasHoy(), va = vh ? null : ventasAyer(), cw = cierreAyer(), stale = D.gmStale ? D.gmStale() : '';
    const res = (k) => unidad(u && u.hoy, k, 'reservas'), quedan = (k, t) => { const n = res(k); return n === null ? '' : digits(Math.max(0, n - (unidad(u && u.hoy_hechas, k, 'reservas') || 0))) + ' ' + t; };
    const alta = (k, ic, t, pend) => { const v = res(k), z = normal5(k, v); return btn('p:field', '<span class="tit5">' + icon(ic, 18) + t + '</span><b>' + (v === null ? '—' : digits(v)) + '</b><small class="' + z[0] + '">' + esc(v === null ? (d ? 'Sin reservas en la lectura' : 'Sin actualizar') : z[1] || quedan(k, pend)) + '</small>' + (v !== null && z[1] ? '<small>' + esc(quedan(k, pend)) + '</small>' : ''), 'cif5'); };
    const ua = cw ? cw.unidades.alquileres : u && u.alquileres, alq = ua && ua.version === 'P111' && ua.hoy ? ua.hoy : null;
    const baja = (k, t) => btn('p:field', '<span class="tit5">' + t + '</span><b>' + (alq && typeof alq[k] === 'number' ? digits(alq[k]) : '—') + '</b><small>' + (alq && typeof alq[k] === 'number' ? (cw ? 'Cobrados ayer' : 'Cobrados hoy') : 'Sin dato') + '</small>', 'cif5 cif5b');
    const v = vh || va;
    const rv = vh && VT.sem ? ', a esta hora: ' + euro0(VT.sem) : vh && diaVal('ventas', addYmd(hoyYmd(), -7)) !== null ? ', al cierre: ' + euro0(diaVal('ventas', addYmd(hoyYmd(), -7))) : '';
    const ventas = btn('vent:hoy', '<span class="tit5">' + icon('euro', 18) + (va ? 'Ventas de ayer' : 'Ventas') + '</span><b>' + (v ? esc(euro0(v.total)) : '—') + '</b><small>' + (v ? 'Con IVA, hasta las ' + esc(va ? cierreHora() : vivoHora()) : 'Sin actualizar') + '</small>' + (v && v.completo === false ? '<small class="baja5">Lectura incompleta</small>' : rv ? '<small>' + esc(cap(new Date(hoyYmd() + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long' })) + ' pasado' + rv) + '</small>' : ''), 'cif5');
    const per = V.per5 || 'hoy', tabs = '<div class="per5">' + segments('per5', PERS, per) + '</div>'; // P263
    const sub = d ? (d.deAyer ? 'Reservas de hoy según la lectura de ayer a las ' : 'Hoy, con la lectura de las ') + vivoHora() + '.' : 'GolfManager no tiene lectura de hoy.';
    return '<section class="card centro5"><div class="cab5"><h2>Cómo va el centro</h2><p>' + esc(per === 'hoy' ? sub + (stale ? ' ' + cap(stale) + '.' : '') + ' Toca una cifra para ver el detalle.' : rango5(+per.slice(1)) + ', días cerrados. Toca una cifra para ver el detalle.') + '</p>' + tabs + '</div>' + (per !== 'hoy' ? cifras5(per) : '<div class="cifs5">' +
      alta('Golf', 'golf', 'Reservas', 'por salir') + ventas + alta('Escuela', 'team', 'Clases', 'por dar') + alta('Fitting', 'speed', 'Fitting', 'por hacer') + '</div><div class="cifs5 cifs5b">' + baja('buggies', 'Buggies') + baja('carros_electricos', 'Carros eléctricos') + baja('carros_manuales', 'Carros manuales') + '</div>') + mirar5() + '</section>';
  }
  // Una línea por cada cosa que mirar. Un dato que no ha llegado también sale: el silencio no puede parecer «todo bien».
  function mirar5() {
    const R = estadoInicio(), c = correo(), F = [];
    portada().forEach((k) => {
      const x = R[k]; if (!x) return;
      if (k === 'mail') {
        if (!c.ok) { F.push([x.a, 'mail', 'Correo: ' + x.title.toLowerCase(), x.note]); return; }
        const pasado = S.revision.pendientes_equipo.filter((p) => p.bandeja !== 'Sergio' && typeof p.dias === 'number' && p.dias >= 3).length;
        if (pasado) F.push(['mailteam', 'mail', cantidad(pasado, 'correo del equipo de más de 48 horas', 'correos del equipo de más de 48 horas'), 'Sin contestar']);
        if (c.borr) F.push(['go:mail', 'mail', cantidad(c.borr, 'borrador sin enviar', 'borradores sin enviar'), 'Un borrador no cuenta como respuesta']);
        return;
      }
      if (k === 'sales') { if (x.attention && vivo()) F.push([x.a, 'euro', 'Ventas de hoy no disponibles', x.note]); return; }
      if (k === 'tournaments') { if (x.tag || x.attention) F.push([x.a, x.icon, x.tag ? 'Torneo hoy: ' + x.title : x.title === 'No disponible' ? 'Torneos no disponibles' : x.title, x.note]); return; }
      if (k === 'audit') { if (x.attention || x.title === 'No disponible') F.push([x.a, x.icon, x.title === 'No disponible' ? 'Auditoría no disponible' : x.title === 'Todos con anotación' || x.title === 'Sin casos abiertos' ? 'Auditoría no evaluada' : x.title.replace(/ por revisar/, ' de auditoría por revisar'), x.note]); return; }
      if (k === 'field') { if (x.attention) F.push([x.a, x.icon, 'Reservas sin actualizar', x.note]); return; }
      if (x.attention) F.push([x.a, x.icon, x.title, x.note]);
    });
    return '<div class="mirar5"><div class="mirc5"><h3>Para mirar</h3>' + btn('layout5', icon('tune5', 16) + 'Personalizar', 'textbtn edit5') + '</div>' + (F.map((x) => btn(x[0], icon(x[1], 19) + '<span class="mirt5"><strong>' + esc(x[2]) + '</strong><small>' + esc(x[3]) + '</small></span>' + icon('right', 15, 'go5'), 'mirf5')).join('') || '<p class="nada5">' + (caido() ? 'Sin conexión: no se puede comprobar.' : S.loaded ? 'Nada más que mirar ahora.' : 'Cargando…') + '</p>') + '</div>';
  }
  function pageHome() {
    const C5 = citas(); leerNormal(); leerVentas();
    return '<div class="arView desk5 corto5">' + hero(false) + accAsistente() + '<div class="topRow5">' + decideHoy() +
      '<section class="card timing5"><div class="line heading5"><h2>Próximas citas</h2>' + navLink('go:agenda', 'Ver agenda') + '</div>' +
      '<div class="rows5 next5">' + (C5.slice(0, 3).map(lineaCita).join('') || '<div class="nothing5">' + icon('agenda', 22) + '<strong>' + (caido() ? 'Agenda no disponible · sin conexión' : S.loaded ? 'Sin próximas citas' : 'Cargando…') + '</strong>' + navLink('go:agenda', 'Ver agenda') + '</div>') + '</div></section></div>' +
      centro5() + '<div class="end5">' + btn('sources', icon('info', 15) + '<span>Datos de ' + esc(new Date().toLocaleDateString('es-ES', { timeZone: TZ, day: 'numeric', month: 'short' })) + ' · <b>Fuentes y horas</b></span>', 'row sm') + btn('cambios', icon('alert', 15) + ' Desde ayer', 'row sm') + btn('daily', icon('agenda', 15) + ' Resumen de la jornada', 'row sm') + '</div>' + '</div>';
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
    panel('Personalizar Inicio', '<div><h2>Para mirar</h2><p class="sm explain5">Elige de qué quieres avisos en Inicio y en qué orden. Cada uno sale solo cuando hay algo que mirar. «Decide hoy», las cifras y la agenda se mantienen visibles.</p></div><div class="prefs5">' + lista + '</div><div class="note5">La preferencia se guarda en este dispositivo.</div>' + primary('save5', 'Aplicar cambios') + secondary('restore5', 'Recuperar el orden inicial'));
    if (accion) { const sh = layer.querySelector('.k-sheet'); if (sh) sh.scrollTop = y; const b = layer.querySelector('[data-v6a="' + accion + '"]'); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  function cambiarInicio(a, b, c, action) {
    if (a === 'layout5') { V.edicion = null; ajustesInicio(); return; }
    if (!V.edicion) return; const { orden, visibles } = V.edicion;
    if (a === 'save5') { const p = orden.filter((k) => visibles.includes(k)); try { localStorage.setItem('dp13.portada', JSON.stringify(p)); localStorage.setItem('dp13.partes', '1'); } catch (e) { /* */ } V.edicion = null; close(); render(true); toast('Inicio actualizado'); return; }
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
    panel('Parte del campo', '<div class="minihero"></div><div><h2>' + esc(e.txt) + '</h2><small>' + esc(c.fuente || 'Informe diario') + ' · ' + esc(dayName(c.ayer ? ayerYmd() : hoyYmd())) + '</small></div>' +
      (c.sinParte ? info('Parte no recibido', c.aviso || 'El informe no localizó el parte de hoy.') : '') + (c.nota ? info('Nota del parte', c.nota) : '') +
      list([['Posición de bandera', c.bandera || 'Sin dato'], ['Velocidad de green', c.green || 'Sin dato'], ['Buggies', lowBug(c.buggies).replace(/^Buggies /, '') || 'Sin dato']].concat(inst)) +
      (ci && (ci.semaforo || ci.puntos) ? info('Informe de Dirección', [ci.semaforo ? 'Campo ' + cap(String(ci.semaforo).toLowerCase()) : '', typeof ci.puntos === 'number' ? ci.puntos + '/100' : '', ci.tendencia ? cap(ci.tendencia) : ''].filter(Boolean).join(' · ') + '. Lectura del Informe Diario de las ' + ((sy && sy.informe_hora) || '—') + '.') : '') +
      '<small>El parte indica las condiciones de circulación. La disponibilidad de buggies se consulta en recepción.</small>' + (c.enlace ? '<a class="v13link" href="' + esc(D.urlOk(c.enlace)) + '" target="_blank" rel="noopener">Abrir el parte original</a>' : '') + primary('go:field', 'Ir a Campo'));
  }
  // ---------- P226 · paneles de «El centro de un vistazo» (maqueta Despacho-CNG-Inicio-Ventas, 19/12/2026) ----------
  // Estructura común: cabecera con el indicador principal, fecha y hora → lo esencial → desglose visual → avisos →
  // información complementaria → explicación técnica plegada → acceso a la sección completa. Todo con código y con los datos
  // ya cargados; abrir un panel no llama a la IA. Lo que no tiene fuente se dice; nunca se pinta un cero en su lugar.
  const chip7 = ([t, tone]) => '<span class="p7chip ' + (tone || 'info') + '">' + icon(tone === 'ok' ? 'check' : tone === 'warn' || tone === 'bad' ? 'alert' : 'info', 13) + esc(t) + '</span>';
  const top7 = (o) => '<header class="p7top"><p class="p7eyebrow">' + esc(o.eyebrow) + '</p><p class="p7big ' + (o.tone || '') + '">' + esc(o.big) + '</p>' + (o.sub ? '<p class="p7sub">' + esc(o.sub) + '</p>' : '') + (o.chips && o.chips.length ? '<div class="p7chips">' + o.chips.map(chip7).join('') + '</div>' : '') + '</header>';
  const sec7 = (title, body, extra) => body ? '<section class="p7sec"><div class="p7sechead"><h3>' + esc(title) + '</h3>' + (extra || '') + '</div>' + body + '</section>' : '';
  const fold7 = (title, body) => body ? '<details class="p7fold"><summary><span>' + esc(title) + '</span>' + icon('right', 15, 'p7chev') + '</summary><div class="p7foldbody">' + body + '</div></details>' : '';
  const kv7 = (rows) => '<div class="p7kv">' + rows.filter(Boolean).map(([t, v, tone]) => '<div class="p7kvrow"><span>' + esc(t) + '</span><b class="' + (tone || '') + '">' + esc(v) + '</b></div>').join('') + '</div>';
  const tiles7 = (L) => '<div class="p7tiles">' + L.filter(Boolean).map(([lab, val, sub, tone]) => '<div class="p7tile ' + (tone || '') + '"><span>' + esc(lab) + '</span><b>' + esc(val) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>').join('') + '</div>';
  const note7 = (html, tone) => '<p class="p7note ' + (tone || '') + '">' + html + '</p>';
  const pct7 = (a, b) => b > 0 ? Math.max(0, Math.min(100, a / b * 100)) : 0;
  function prog7(lab, done, tot, sub, doneTxt) {
    if (tot === null || tot === undefined) return kv7([[lab, ND]]);
    return '<div class="p7prog"><div class="p7proghead"><span>' + esc(lab) + '</span><b>' + digits(Math.max(0, tot - done)) + ' <em>pendientes de ' + digits(tot) + '</em></b></div><span class="p7track" aria-hidden="true"><i style="width:' + pct7(done, tot).toFixed(1) + '%"></i></span>' +
      '<small>' + esc((doneTxt || 'Ya pasadas') + ': ' + digits(done) + (sub ? ' · ' + sub : '')) + '</small></div>';
  }
  // Barras con eje común: positivas a la derecha, negativas a la izquierda, misma escala en los dos sentidos.
  function ledger7(rows, fmt, opts) {
    opts = opts || {};
    if (!rows.length) return '';
    const max = Math.max.apply(null, rows.map((r) => Math.abs(r[1]))) || 1, neg = rows.some((r) => r[1] < 0);
    const ax = neg ? 50 : 0, span = (neg ? 50 : 100) * 0.96;
    return '<div class="p7ledger' + (V.bars === false ? ' nobars' : '') + (neg ? ' hasneg' : '') + '">' + rows.map(([l, v, ex, tone]) =>
      '<div class="p7lrow' + (v < 0 ? ' neg' : '') + (tone ? ' ' + tone : '') + '"><span class="p7lname">' + esc(l) + (ex ? '<em>' + esc(ex) + '</em>' : '') + '</span>' +
      '<span class="p7plot" aria-hidden="true">' + (neg ? '<i class="p7axis" style="left:' + ax + '%"></i>' : '') + '<i class="p7bar" style="' + (v < 0 ? 'right:' + (100 - ax) : 'left:' + ax) + '%;width:' + (Math.abs(v) / max * span).toFixed(2) + '%"></i></span>' +
      '<b>' + esc(fmt(v)) + '</b></div>').join('') + (opts.total ? '<div class="p7ltotal"><span>' + esc(opts.total[0]) + '</span><b>' + esc(opts.total[1]) + '</b></div>' : '') + '</div>';
  }
  const barsBtn = () => btn('bars', V.bars === false ? 'Mostrar barras' : 'Ocultar barras', 'p7switch');
  const dm = (d) => d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '';
  const cents = (n) => Math.round(Number(n) * 100);

  // ---------- VENTAS ----------
  const FAM = { 'GREEN FEES': 'Green fees', 'TIENDA NUEVA': 'Tienda', 'SERVICIOS': 'Servicios', 'ESCUELA': 'Escuela', 'GOURMET': 'Gourmet', 'BONOS GREENFEES': 'Bonos de green fees', 'OTRAS': 'Otras', 'RECARGAS': 'Recargas' };
  const famTxt = (k) => FAM[k] || cap(String(k).toLowerCase());
  function ventasModelo() {
    const vh = ventasHoy() || ventasAyer(); if (!vh) return null;
    const pf = vh.por_familia && typeof vh.por_familia === 'object' ? vh.por_familia : null;
    const fam = pf ? Object.entries(pf).filter((x) => typeof x[1] === 'number' && isFinite(x[1])).sort((a, b) => b[1] - a[1]) : [];
    const suma = fam.reduce((a, [, v]) => a + cents(v), 0), tot = cents(vh.total), completo = vh.completo !== false;
    const raras = pf ? Object.values(pf).filter((v) => typeof v !== 'number' || !isFinite(v)).length : 0;
    const check = !fam.length ? ['El desglose por familia no viene en esta lectura', 'warn', 'sin']
      : !completo || raras ? ['Desglose incompleto: no se puede validar contra el total', 'warn', 'incompleto']
      : suma === tot ? ['El desglose coincide con el total', 'ok', 'ok']
      : ['Diferencia de ' + importe((tot - suma) / 100) + ' entre las familias y el total · requiere revisión', 'bad', 'dif'];
    return { vh, fam, suma, tot, completo, check };
  }
  function salesPanel() {
    const M = ventasModelo(), ca = ventasHoy() ? null : ventasAyer() && cierreAyer(), d = ca || vivo(), sy = syncHoy() || informeAyer(), ng = sy && sy.negocio, hv = ca ? cierreHora() : vivoHora(), st = ca ? '' : D.gmStale ? D.gmStale() : '', diaV = ca ? 'ayer' : 'hoy';
    const otros = ng ? fold7('Otros indicadores económicos (no se suman a las ventas)',
      '<div class="p7group"><h4>Devengo · sin IVA, por fecha de uso</h4>' + kv7([['Día ' + (dm(ng.fecha_datos) || 'anterior'), euro0(ng.devengado_ayer)]]) + '<small>Lo prestado ese día (green fees jugados, clases dadas…) aunque se cobrara otro día. Sin IVA ni borradores.</small></div>' +
      '<div class="p7group"><h4>Cobros · caja</h4>' + kv7([['Cobrado el ' + (dm(ng.fecha_datos) || 'día anterior'), euro0(ng.cobrado_ayer)], ['Caja y cobros de hoy', 'No disponible en Despacho']]) + '<small>Movimientos de cobro. No coinciden con las ventas: hay ventas pendientes de pago y cobros de ventas de otros días.</small></div>' +
      '<div class="p7group"><h4>Anticipos</h4>' + kv7([['Venta anticipada del ' + (dm(ng.fecha_datos) || 'día anterior'), euro0(ng.venta_anticipada_ayer)]]) + '<small>Vendido ese día para usar otro día.</small></div>' +
      '<div class="p7group"><h4>Facturación</h4>' + kv7([['Facturas emitidas', 'No disponible en Despacho']]) + '<small>Business Central no está conectado.</small></div>' +
      '<small>' + esc((ng.fuente || 'Informe Diario') + (sy.informe_hora ? ' · informe ' + (syncHoy() ? '' : 'de ayer ') + 'de las ' + sy.informe_hora : '')) + '</small>')
      : fold7('Otros indicadores económicos', note7('El Informe Diario de hoy no ha llegado todavía: devengo, cobros y anticipos no están disponibles.', 'warn'));
    const nav = '<div class="p7nav">' + primary('go:field', 'Abrir Campo') + secondary('sources', 'Fuentes y horas') + '</div>';
    if (!M) {
      panel('Ventas del centro', top7({ eyebrow: 'Ventas de hoy · con IVA', big: d ? ND : 'Sin actualizar', tone: 'muted', sub: d ? 'La lectura de GolfManager de las ' + hv + ' no trae ventas válidas de hoy.' : 'No hay lectura de GolfManager de hoy.', chips: [['Sin dato: no se muestra un cero', 'warn']] }) + otros + nav);
      return;
    }
    const { vh, fam, check } = M;
    const rows = fam.map(([k, v]) => [famTxt(k), v, k === 'TIENDA NUEVA' ? 'incluida en el total' : '']);
    const alq = d && d.unidades.alquileres && d.unidades.alquileres.version === 'P111' ? d.unidades.alquileres : null;
    const tienda = fam.find(([k]) => k === 'TIENDA NUEVA');
    const negativas = fam.filter(([, v]) => v < 0);
    const comp = [
      typeof vh.anticipada === 'number' && vh.anticipada > 0 ? '<li><b>' + esc(money(vh.anticipada)) + '</b> del total son ventas de ' + diaV + ' para usar otro día. Están incluidas en el total.</li>' : '',
      alq && typeof alq.importe === 'number' ? '<li>Alquileres: <b>' + esc(money(alq.importe)) + '</b> (buggies, carros y palos). Ya están dentro de sus familias: no se suman aparte.</li>' : '',
      tienda ? '<li>Tienda: <b>' + esc(importe(tienda[1])) + '</b>. Es la familia Tienda del desglose, ya incluida en el total.</li>' : '',
      negativas.map(([k, v]) => '<li class="neg">' + esc(famTxt(k)) + ': <b>' + esc(importe(v)) + '</b>. Saldo negativo de la familia en la lectura. La lectura no indica si viene de anulaciones, devoluciones u otro motivo.</li>').join('')
    ].filter(Boolean).join('');
    const estado = [vh.completo === false ? ['Lectura incompleta', 'warn'] : ['Lectura completa', 'ok']].concat(ca ? [['Última lectura de ayer · las de hoy, desde las 07:20', 'info']] : []).concat(st ? [[cap(st), 'warn']] : []);
    panel('Ventas del centro',
      top7({ eyebrow: 'Ventas de ' + diaV + ' · con IVA', big: money(vh.total), sub: cap(dayName(ca ? ayerYmd() : hoyYmd())) + ' · hasta las ' + hv + ' · ' + digits(vh.lineas) + ' líneas', chips: estado }) +
      sec7('Desglose por familia', ledger7(rows, importe, { total: ['Total con IVA', money(vh.total)] }) || note7('Sin desglose por familia en esta lectura.', 'warn'), fam.length ? barsBtn() : '') +
      '<div class="p7check ' + check[1] + '">' + icon(check[1] === 'ok' ? 'check' : 'alert', 15) + '<span>' + esc(check[0]) + '</span></div>' +
      (comp ? sec7('Para leer bien el total', '<ul class="p7list">' + comp + '</ul>') : '') +
      fold7('Cómo se calcula', kv7([['Líneas de venta contadas', digits(vh.lineas)], ['Borradores excluidos', importe(vh.borradores)], ['Recargas de bonos y monedero excluidas', importe(vh.recargas)], ['Incluido: ventas para otro día', importe(vh.anticipada)], ['Suma de familias', money(M.suma / 100)], ['Total con IVA', money(vh.total)]]) +
        '<p>GolfManager · ventas creadas ' + diaV + ' (hora de Madrid), con IVA. Se incluyen las pendientes de pago, las anulaciones restan por su importe y se excluyen los borradores (estado 0) y las recargas de bono o monedero. Es el mismo cálculo que «Ventas netas» del Informe Diario.</p>' +
        kv7([['Fuente', 'GolfManager → flujo D4 (cada hora) → Supabase'], ['Criterio', 'P86 · ventas por fecha de creación'], ['Lectura', hv ? diaV + ' a las ' + hv : ND], ['Comprobación', 'Suma de familias frente al total, en céntimos']])) +
      otros + nav);
  }

  // ---------- CAMPO Y ESCUELA ----------
  function fieldPanel() {
    const d = vivo(), e = estadoCampo(), c = e.c, hv = vivoHora();
    const tonoCampo = e.abierto === true ? 'ok' : e.abierto === false ? 'bad' : 'warn';
    const nav = '<div class="p7nav">' + primary('go:field', 'Abrir Campo') + secondary('part', 'Parte completo') + '</div>';
    const parte = c ? (c.ayer ? note7('Es el parte de <b>ayer</b>; el de hoy aún no ha llegado.', 'warn') : '') + kv7([['Bandera', c.bandera || 'Sin dato'], ['Velocidad de green', c.green || 'Sin dato'], ['Buggies', lowBug(c.buggies).replace(/^Buggies /, '') || 'Sin dato']]) + (c.nota ? note7(esc(c.nota)) : '') : note7('El parte de Caddy Master de hoy no ha llegado.', 'warn');
    if (!d) { panel('Campo y escuela', top7({ eyebrow: 'Campo y escuela · hoy', big: 'Sin actualizar', tone: 'muted', sub: 'No hay lectura de GolfManager de hoy. No se muestran cifras.', chips: [[e.txt, tonoCampo]] }) + sec7('Estado del campo', parte) + nav); return; }
    const u = d.unidades, val = (o, k, f) => unidad(o, k, f), hecho = (k, f) => val(u.hoy_hechas, k, f) ?? (val(u.hoy, k, f) !== null ? 0 : null);
    const gT = val(u.hoy, 'Golf', 'reservas'), gH = hecho('Golf', 'reservas');
    const cT = val(u.hoy, 'Escuela', 'reservas'), cH = hecho('Escuela', 'reservas'), aT = val(u.hoy, 'Escuela', 'personas'), aH = hecho('Escuela', 'personas');
    const cmp = d.comparativa && d.comparativa.hoy, ref = cmp && cmp.unidades && cmp.unidades.Golf;
    const compara = ref && typeof ref.semana_pasada === 'number' && cmp.fecha_ref === addYmd(hoyYmd(), -7) && cmp.ref && hm(cmp.ref) && gT !== null
      ? note7('Reservas de golf: <b>' + digits(gT) + '</b> hoy frente a <b>' + digits(ref.semana_pasada) + '</b> el ' + esc(shortDay(cmp.fecha_ref)) + ' en la lectura de las ' + esc(hm(cmp.ref)) + ' (' + (gT - ref.semana_pasada >= 0 ? '+' : '−') + digits(Math.abs(gT - ref.semana_pasada)) + ').' + (!hv || Math.abs(toMinute(hm(cmp.ref)) - toMinute(hv)) > 30 ? ' Las horas de lectura no coinciden: la comparación es orientativa.' : '')) : '';
    const cw = cierreAyer(), ua = cw ? cw.unidades.alquileres : u.alquileres, alq = ua && ua.version === 'P111' && ua.hoy ? ua : null;
    const A = [['buggies', 'Buggies'], ['carros_electricos', 'Carros eléctricos'], ['carros_manuales', 'Carros manuales'], ['sets_palos', 'Sets de palos'], ['palos_sueltos', 'Palos sueltos']];
    const otras = [['Sesiones de fitting', val(u.hoy, 'Fitting', 'reservas')], ['Bahías de Gourmet', val(u.hoy, 'Gourmet Experience', 'reservas')], ['Personas en Gourmet', val(u.hoy, 'Gourmet Experience', 'personas')]].filter((x) => x[1] !== null && x[1] > 0);
    const mT = val(u.manana, 'Golf', 'reservas'), mC = val(u.manana, 'Escuela', 'reservas');
    panel('Campo y escuela',
      top7({ eyebrow: 'Campo y escuela · hoy', big: gT === null ? ND : cantidad(Math.max(0, gT - gH), 'salida pendiente', 'salidas pendientes'), tone: gT === null ? 'muted' : '', sub: gT === null ? 'Golf sin dato en la lectura de ' + (d.deAyer ? 'ayer a ' : '') + 'las ' + hv : 'De ' + digits(gT) + ' reservas de golf · lectura de ' + (d.deAyer ? 'ayer a ' : '') + 'las ' + hv, chips: [[e.txt, tonoCampo]].concat(D.gmStale && D.gmStale() ? [[cap(D.gmStale()), 'warn']] : []) }) +
      sec7('Golf', prog7('Reservas de golf', gH, gT, 'por hora de reserva', 'Con la hora ya pasada') + compara) +
      sec7('Escuela', prog7('Clases', cH, cT, '', 'Con la hora ya pasada') + prog7('Alumnos', aH, aT, '', 'Con la hora ya pasada')) +
      (otras.length ? sec7('Otras unidades', kv7(otras.map(([t, v]) => [t, digits(v)]))) : '') +
      sec7(cw ? 'Alquileres de ayer' : 'Alquileres de hoy', alq ? tiles7(A.map(([k, t]) => typeof alq.hoy[k] === 'number' ? [t, digits(alq.hoy[k]), 'unidades'] : null)) + '<small>Unidades vendidas en el TPV, no reservas.' + (typeof alq.importe === 'number' ? ' Importe: ' + esc(money(alq.importe)) + ', incluido en las ventas.' : '') + '</small>' : note7('Alquileres sin dato en esta lectura.', 'warn')) +
      sec7('Mañana', kv7([['Reservas de golf', mT === null ? ND : digits(mT)], ['Clases', mC === null ? ND : digits(mC)]])) +
      sec7('Estado del campo', parte) +
      fold7('Cómo se calcula', '<p>«Lo normal» en Inicio: reservas que había a esta misma hora en los últimos ' + esc(DIAS5()) + ' (hasta ocho), sin contar el valor más alto ni el más bajo. Hacen falta al menos cinco días con dato.</p><p>Reservas activas de GolfManager: sin anuladas, sin extras, sin alquileres y sin borradores caducados. «Con la hora ya pasada» cuenta las reservas cuya hora de inicio ya ha llegado en la lectura: <b>no es control de asistencia</b> (check-in) ni confirma que el jugador haya salido.</p>' +
        kv7([['Fuente', 'GolfManager → flujo D4 (cada hora)'], ['Lectura', (d.deAyer ? 'ayer' : 'hoy') + ' a las ' + hv], ['Versión', String(u.version || '—')], ['Franjas horarias y ocupación', 'Sin dato: la lectura no trae franjas ni capacidad, así que no se calcula ocupación']])) + nav);
  }

  // ---------- TORNEOS ----------
  const EV = { lista: null, at: 0, error: '', cargando: false };
  async function cargarEventosClub() {
    if (EV.cargando || !D.sb || Date.now() - EV.at < 10 * 60000) return; EV.cargando = true;
    try { const { data, error } = await D.sb.rpc('cal_eventos'); if (error) throw error; EV.lista = (data && Array.isArray(data.eventos)) ? data.eventos : []; EV.error = ''; } catch (e) { EV.error = String(e.message || e); }
    EV.at = Date.now(); EV.cargando = false;
    const sh = layer && layer.querySelector('[data-p7="tournaments"]'); if (sh) { const y = (layer.querySelector('.k-sheet') || {}).scrollTop || 0; tournPanel(); const s2 = layer.querySelector('.k-sheet'); if (s2) s2.scrollTop = y; }
  }
  const keyT = (x) => norm(x).replace(/^(po|pr|pb|ab|a|b|f|p)\s+/, '').replace(/[^a-z0-9]/g, '');
  function inscritosGM(c, cuando) {
    const d = vivo(), tg = d && d.unidades.torneos_gm, L = tg && Array.isArray(tg[cuando]) ? tg[cuando] : [];
    const k = keyT(c.nombre), g = L.find((x) => { const y = keyT(x.nombre); return k && y && (k === y || k.includes(y) || y.includes(k)); });
    return g && typeof g.inscritos === 'number' ? g.inscritos + (typeof g.plazas === 'number' && g.plazas > 0 ? ' de ' + g.plazas : '') + ' inscritos' + (g.espera ? ' · ' + g.espera + ' en espera' : '') : '';
  }
  function fixture7(c) {
    const hoy = hoyYmd(), es = c.fecha_inicio <= hoy && hoy <= (c.fecha_fin || c.fecha_inicio), dt = new Date((es ? hoy : c.fecha_inicio) + 'T12:00:00');
    const cuando = es ? 'hoy' : c.fecha_inicio === addYmd(hoy, 1) ? 'manana' : '';
    const meta = [c.salida ? 'Salida ' + String(c.salida).slice(0, 5) : '', c.hoyos ? c.hoyos + ' hoyos' : '', c.cupo ? 'Cupo ' + c.cupo : '', cuando ? inscritosGM(c, cuando) : '', c.estado ? cap(String(c.estado)) : ''].filter(Boolean).join(' · ');
    const flags = [c.cuenta_torneo === false ? ['No computa como torneo en las estadísticas', 'info'] : null, (c.avisos_dato || []).length ? [cantidad(c.avisos_dato.length, 'aviso de datos', 'avisos de datos'), 'warn'] : null].filter(Boolean);
    return btn('ficha:' + c.id, '<span class="p7date ' + (es ? 'now' : '') + '">' + esc(dt.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase()) + '<b>' + dt.getDate() + '</b></span>' +
      '<span class="p7fx"><small>' + esc(diaTorneo(c) + ' · ' + modalidad(c)) + '</small><strong>' + esc(nombreTorneo(c)) + '</strong>' + (meta ? '<em>' + esc(meta) + '</em>' : '') + (flags.length ? '<span class="p7chips">' + flags.map(chip7).join('') + '</span>' : '') + '</span>' + trail, 'p7fixture');
  }
  function tournPanel() {
    const t = agendaTorneos(); cargarEventosClub();
    const nav = '<div class="p7nav">' + primary('go:tournaments', 'Abrir el calendario de eventos') + '</div>';
    if (!t.ok) { panel('Torneos y eventos', top7({ eyebrow: 'Torneos · hoy', big: t.error ? ND : 'Cargando…', tone: 'muted', sub: t.error ? 'No se han podido leer las competiciones.' : 'Leyendo el calendario de competiciones.' }) + nav); return; }
    const hoy = hoyYmd(), lim = addYmd(hoy, 45);
    const prox = t.prox.filter((c) => c.fecha_inicio <= lim).slice(0, 6);
    const ev = (EV.lista || []).filter((e) => e && e.fecha_inicio && (e.fecha_fin || e.fecha_inicio) >= hoy && e.fecha_inicio <= addYmd(hoy, 14) && !NOVALE.test(e.estado || '')).sort((a, b) => String(a.fecha_inicio + (a.hora_inicio || '')).localeCompare(String(b.fecha_inicio + (b.hora_inicio || ''))));
    const TIPO = { grupo: 'Grupo', restaurante: 'Restaurante', ocio: 'Ocio', otro: 'Evento', torneo: 'Torneo' };
    const evRow = (e) => '<div class="p7evrow"><span>' + esc(e.fecha_inicio <= hoy ? 'Hoy' : e.fecha_inicio === addYmd(hoy, 1) ? 'Mañana' : cap(shortDay(e.fecha_inicio))) + (e.hora_inicio ? ' · ' + esc(String(e.hora_inicio).slice(0, 5)) : '') + '</span><b>' + esc(e.nombre || 'Evento') + '</b><small>' + esc([TIPO[e.tipo] || cap(e.tipo || ''), e.asistentes ? e.asistentes + ' asistentes' : '', e.lugar && norm(e.lugar) !== norm(TIPO[e.tipo] || e.tipo) ? e.lugar : ''].filter(Boolean).join(' · ')) + '</small></div>';
    const big = t.hoy.length === 1 ? nombreTorneo(t.hoy[0]) : t.hoy.length ? cantidad(t.hoy.length, 'competición hoy', 'competiciones hoy') : 'Hoy sin competiciones';
    panel('Torneos y eventos',
      '<div data-p7="tournaments" hidden></div>' +
      top7({ eyebrow: cap(dayName(hoy)), big, tone: t.hoy.length ? '' : 'muted', sub: t.hoy.length ? t.hoy.map((c) => modalidad(c)).join(' · ') : t.manana.length ? 'Mañana: ' + t.manana.map(nombreTorneo).join(', ') : 'Siguiente: ' + (t.prox[0] ? nombreTorneo(t.prox[0]) + ' · ' + shortDay(t.prox[0].fecha_inicio) : 'sin fecha'), chips: (t.decisiones ? [[cantidad(t.decisiones, 'decisión pendiente', 'decisiones pendientes'), 'warn']] : []).concat(t.hoy.some((c) => c.cuenta_torneo === false) ? [['Incluye actividad que no computa como torneo', 'info']] : []) }) +
      sec7('Hoy', t.hoy.length ? t.hoy.map(fixture7).join('') : note7('No hay competiciones programadas hoy.')) +
      sec7('Mañana', t.manana.length ? t.manana.map(fixture7).join('') : note7('No hay competiciones programadas mañana.')) +
      sec7('Próximas', prox.length ? prox.map(fixture7).join('') : note7('Sin competiciones en los próximos 45 días.')) +
      (t.dec.length ? sec7('Decisiones pendientes', '<ul class="p7list">' + t.dec.slice(0, 6).map((x) => '<li>' + esc(x.texto || x.tipo || 'Decisión') + '</li>').join('') + '</ul>') : '') +
      (t.caidas.length ? sec7('Aplazadas o canceladas', '<ul class="p7list">' + t.caidas.map((c) => '<li>' + esc(nombreTorneo(c)) + ' · ' + esc(shortDay(c.fecha_inicio)) + ' · <b>' + esc(cap(c.estado)) + '</b></li>').join('') + '</ul>') : '') +
      sec7('Otros eventos del club · 14 días', EV.lista ? (ev.map(evRow).join('') || note7('Sin otros eventos en el calendario.')) : EV.error ? note7('El calendario de eventos no está disponible ahora.', 'warn') : note7('Leyendo el calendario de eventos…')) +
      fold7('Cómo se elige lo que se muestra', '<p>Se muestran todas las competiciones de la hoja TORNEOS que el Agente de Torneos deja en Supabase, también los Pool privados y las que no computan como torneo, porque ocupan el campo. Que una competición sea de hoy no significa que haya empezado: se indica su estado tal como consta. Las canceladas, anuladas o aplazadas salen aparte.</p><p>El recuento estadístico y las clasificaciones del Agente de Torneos no cambian: «computa como torneo» lo decide su código en la hoja.</p>' +
        kv7([['Fuente', 'Supabase · competiciones (Agente de Torneos)'], ['Lectura', t.at ? hm(t.at) : 'al abrir Despacho'], ['Inscritos', 'GolfManager, solo si el torneo está dado de alta allí'], ['Otros eventos', 'Calendario de eventos del CNG']])) + nav);
  }
  function abrirFicha(id) {
    close(); go('tournaments');
    setTimeout(() => { const f = $('#eusFold'); if (f) f.open = true; const b = document.querySelector('[data-eus="abrir"][data-id="' + CSS.escape(id) + '"]'); if (b) { if (b.getAttribute('aria-expanded') !== 'true') b.click(); const b2 = document.querySelector('[data-eus="abrir"][data-id="' + CSS.escape(id) + '"]'); if (b2) b2.scrollIntoView({ block: 'start', behavior: 'smooth' }); } else toast('Ficha en el calendario de eventos'); }, 120);
  }

  // ---------- EQUIPO Y FICHAJES ----------
  const GRUPO = { inside: 'ok', out: 'ok', past: 'ok', later: 'info', near: 'info', plan: 'info', scheduled: 'info', review: 'warn', none: 'warn', missing: 'bad', absent: 'mute', unknown: 'mute' };
  function staffPanel() {
    const m = equipoDia(), diaE = m && m.ayer ? 'ayer' : 'hoy', nav = '<div class="p7nav">' + primary('go:staff', 'Abrir Fichajes') + '</div>';
    if (!m) { panel('Equipo', top7({ eyebrow: 'Equipo · hoy', big: 'Turnos no disponibles', tone: 'muted', sub: 'No hay una lectura válida del cuadrante de hoy.' }) + nav); return; }
    const z = totals(m.items), items = m.items, n = (g) => items.filter((p) => GRUPO[p.status] === g).length;
    const seg = [['ok', 'Correcto', n('ok')], ['info', 'Previsto o por entrar', n('info')], ['warn', 'Por comprobar', n('warn')], ['bad', 'Sin fichar', n('bad')], ['mute', 'Ausencias y sin horario', n('mute')]];
    const tot = items.length || 1;
    const barra = '<div class="p7stack" aria-hidden="true">' + seg.filter((s) => s[2]).map((s) => '<i class="' + s[0] + '" style="width:' + (s[2] / tot * 100).toFixed(2) + '%"></i>').join('') + '</div><div class="p7legend">' + seg.map((s) => '<span class="' + s[0] + '"><i></i>' + esc(s[1]) + ' <b>' + s[2] + '</b></span>').join('') + '</div>';
    const motivo = (p) => p.status === 'missing' ? 'Sin fichar · turno desde ' + fmtTime(p.start) : p.late ? 'Entrada ' + fmtTime(p.tin) + ' · ' + p.diff + ' min tarde' : p.status === 'review' ? 'Registro por comprobar' : p.status === 'none' ? 'Turno terminado sin registro' : labels[p.status];
    const alertas = items.filter((p) => p.alert).sort((a, b) => (GRUPO[a.status] === 'bad' ? 0 : 1) - (GRUPO[b.status] === 'bad' ? 0 : 1));
    const areas = m.names.filter((a) => items.some((p) => p.area === a)).map((a) => { const L = items.filter((p) => p.area === a); const t2 = totals(L); return [a, t2.all, t2.inside, t2.alerts]; });
    const man = teamModel(m.ayer ? 'hoy' : 'manana');
    panel('Equipo',
      top7({ eyebrow: 'Equipo · ' + diaE, big: m.read ? cantidad(z.inside, 'persona dentro', 'personas dentro') : 'Fichajes no disponibles', tone: m.read ? '' : 'muted', sub: (m.read ? 'Fichajes de ' + (m.ayer ? 'ayer a ' : '') + 'las ' + m.clock : 'Solo cuadrante: sin lectura de fichajes') + ' · ' + cantidad(z.all, 'turno previsto', 'turnos previstos'), chips: m.read ? (z.alerts ? [[cantidad(z.alerts, 'situación requiere revisión', 'situaciones requieren revisión'), 'warn']] : [['Sin incidencias en la lectura', 'ok']]) : [['Un turno previsto no es una presencia', 'info']] }) +
      (m.read ? sec7('Situación del equipo', barra) : '') +
      (m.read ? sec7('Requieren intervención', alertas.length ? alertas.slice(0, 8).map((p) => btn('employee:' + m.key + ':' + p.id, '<span class="p7dot ' + GRUPO[p.status] + '"></span><span class="p7fx"><strong>' + esc(p.name) + '</strong><em>' + esc(p.area + ' · ' + motivo(p)) + '</em></span>' + trail, 'p7person')).join('') + (alertas.length > 8 ? '<small>Y ' + (alertas.length - 8) + ' más en Fichajes.</small>' : '') : note7('Nada que revisar ahora.', 'ok')) : '') +
      sec7('Por departamento', '<div class="p7kv">' + areas.map(([a, all, ins, al]) => '<div class="p7kvrow"><span>' + esc(a) + '</span><b>' + (m.read ? ins + ' dentro · ' : '') + cantidad(all, 'previsto', 'previstos') + (al ? ' · <em class="warn">' + al + ' por revisar</em>' : '') + '</b></div>').join('') + '</div>') +
      sec7(m.ayer ? 'Hoy' : 'Mañana', man ? kv7([['Turnos previstos (cuadrante)', digits(totals(man.items).all)], ['Ausencias previstas', digits(totals(man.items).absent)]]) : note7('Cuadrante de ' + (m.ayer ? 'hoy' : 'mañana') + ' no disponible.')) +
      fold7('Cómo se lee', '<p>«Dentro» exige un fichaje de entrada real. Un turno previsto nunca cuenta como presencia. «Por entrar» y «Previsto» salen del cuadrante. Los retrasos se cuentan a partir de 5 minutos sobre la hora del turno. Ámbar indica revisión y rojo, un turno ya empezado sin fichaje.</p>' + kv7([['Fuente', 'GolfManager · cuadrante (P81) y fichajes'], ['Lectura de fichajes', m.read ? m.clock : 'Sin lectura']])) +
      nav + (z.alerts ? secondary('staffissue', 'Ver solo lo que requiere revisión') : ''));
  }

  // ---------- CORREO ----------
  function mailPanel() {
    const c = correo(), r = S.revision, P = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null;
    const nav = '<div class="p7nav">' + primary('go:mail', 'Abrir Correo') + secondary('mailteam', 'Buzón del equipo') + '</div>';
    if (!c.ok) { panel('Correo', top7({ eyebrow: 'Correo · pendientes', big: caido() ? ND : 'Sin revisión', tone: 'muted', sub: caido() ? 'Sin conexión con Despacho.' : 'La revisión del correo de hoy aún no ha llegado.' }) + nav); return; }
    const mios = (D.miCorreo() || []).map((x) => x.p), equipo = P.filter((p) => p.bandeja !== 'Sergio');
    const dias = (p) => typeof p.dias === 'number' ? p.dias : null;
    const tramo = (L) => [['1 día o menos', L.filter((p) => dias(p) !== null && dias(p) <= 1).length], ['2 días', L.filter((p) => dias(p) === 2).length], ['3 a 6 días', L.filter((p) => dias(p) >= 3 && dias(p) <= 6).length], ['7 días o más', L.filter((p) => dias(p) >= 7).length]].filter((x) => x[1]);
    const porB = {}; equipo.forEach((p) => { const k = p.bandeja || 'Sin bandeja'; porB[k] = (porB[k] || 0) + 1; });
    const r24 = D.v12resp24 ? D.v12resp24() : null;
    const tono24 = r24 ? (r24.pct >= 90 ? 'ok' : r24.pct >= 75 ? 'warn' : 'bad') : '';
    const fila = (p) => (p.enlace && D.urlOk(p.enlace) ? '<a class="p7mail" href="' + esc(D.urlOk(p.enlace)) + '" target="_blank" rel="noopener">' : '<a class="p7mail" href="#" data-v6a="go:mail">') + '<span class="p7dot ' + (dias(p) >= 2 ? 'warn' : 'info') + '"></span><span class="p7fx"><strong>' + esc(p.asunto || 'Sin asunto') + '</strong><em>' + esc([p.area, dias(p) !== null ? (dias(p) <= 1 ? 'Menos de 24 h' : 'Hace ' + dias(p) + ' días') : ''].filter(Boolean).join(' · ')) + '</em></span>' + icon('right', 16, 'trail') + '</a>';
    panel('Correo',
      top7({ eyebrow: 'Correo · pendientes de respuesta', big: cantidad(c.mios, 'espera tu respuesta', 'esperan tu respuesta'), sub: 'Revisión de las ' + hm(c.at), chips: [c.viejos ? [cantidad(c.viejos, 'con más de 2 días', 'con más de 2 días'), 'warn'] : null, c.borr ? [cantidad(c.borr, 'borrador por revisar', 'borradores por revisar'), 'info'] : null, c.equipo ? [c.equipo + ' del equipo', 'info'] : null].filter(Boolean) }) +
      sec7('Requieren tu intervención', mios.length ? mios.slice(0, 6).map(fila).join('') + (mios.length > 6 ? '<small>Y ' + (mios.length - 6) + ' más en Correo.</small>' : '') : note7('Nada pendiente en tu bandeja.', 'ok')) +
      (P.length ? sec7('Antigüedad de lo pendiente', ledger7(tramo(P).map(([t, v], i) => [t, v, '', i >= 1 ? 'warn' : '']), (v) => cantidad(v, 'correo', 'correos')), barsBtn()) : '') +
      (equipo.length ? sec7('Pendientes del equipo por bandeja', ledger7(Object.entries(porB).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v]), (v) => digits(v))) : '') +
      sec7('Respuesta en 24 horas · 7 días', r24 ? '<div class="p7gauge"><div class="p7proghead"><span>Clientes contestados en 24 h</span><b class="' + tono24 + '">' + r24.pct + ' %</b></div><span class="p7track ' + tono24 + '"><i style="width:' + r24.pct + '%"></i><em style="left:90%"></em><em class="b" style="left:75%"></em></span><small>Objetivo 90 % · aviso por debajo del 75 % · ' + r24.en24 + ' de ' + r24.n + ' clientes' + (r24.sin ? ' · ' + r24.sin + ' sin respuesta más de 24 h' : '') + '</small></div>' : note7('Indicador no disponible ahora.', 'warn')) +
      sec7('Borradores preparados', kv7([['Borradores pendientes de revisar', digits(c.borr)]]) + '<small>Un borrador no es una respuesta: no cuenta en el indicador de 24 horas hasta que se envía.</small>') +
      fold7('Cómo se calcula', '<p>Pendientes: los hilos que la revisión del correo deja sin respuesta, por bandeja. «Más de 2 días» usa los días que da la revisión, redondeados hacia arriba. La revisión no marca urgencia, así que no se muestra un recuento de urgentes.</p>' + kv7([['Fuente', 'Revisión del correo y primera respuesta a cada cliente'], ['Última revisión', c.at ? hm(c.at) : ND]])) + nav);
  }

  // ---------- AUDITORÍA ----------
  function auditPanel() {
    const A = window.DP211, nav = '<div class="p7nav">' + primary('go:audit', 'Abrir Auditoría') + '</div>';
    if (!A || !A.datos) { panel('Auditoría', top7({ eyebrow: 'Auditoría · Caddy Master', big: A && A.error ? ND : 'Sin leer todavía', tone: 'muted', sub: A && A.error ? 'No se pudo leer la auditoría.' : 'La lectura se hace al abrir Despacho.', chips: [['Información incompleta', 'warn']] }) + nav); return; }
    const dd = A.datos, casos = Array.isArray(dd.casos) ? dd.casos : [];
    const ult = {}; (A.anot || []).forEach((x) => { if (!ult[x.codigo]) ult[x.codigo] = x; });
    const pend = casos.filter((c) => !ult[c.codigo]), hechos = casos.filter((c) => ult[c.codigo]);
    const abiertos = (dd.abiertos || []).filter((x) => !ult[x.codigo] || ult[x.codigo].resultado === 'abierto');
    const nivel = (r) => { const t = String(r || '').toLowerCase(); return t.startsWith('a') ? 'Alto' : t.startsWith('m') ? 'Medio' : 'Bajo'; };
    const est = dd.evaluado === false ? ['Pendiente de evaluar', 'warn'] : !casos.length ? ['Sin incidencias', 'ok'] : pend.length ? ['Incidencias detectadas', 'bad'] : ['Todo revisado', 'ok'];
    const porNivel = ['Alto', 'Medio', 'Bajo'].map((k) => [k, casos.filter((c) => nivel(c.riesgo) === k).length, '', k === 'Alto' ? 'bad' : k === 'Medio' ? 'warn' : '']).filter((x) => x[1]);
    const RES = { hablado: 'Hablado', explicado: 'Explicado', corregido: 'Corregido', sancionado: 'Sancionado', autorizado: 'Autorizado', abierto: 'Sigue abierto' };
    const porRes = {}; hechos.forEach((c) => { const k = RES[ult[c.codigo].resultado] || ult[c.codigo].resultado; porRes[k] = (porRes[k] || 0) + 1; });
    const seguro = casos.reduce((a, c) => a + (c.eurosSeguro > 0 ? c.eurosSeguro : 0), 0), conf = casos.reduce((a, c) => a + (!(c.eurosSeguro > 0) && typeof c.euros === 'number' ? c.euros : 0), 0);
    panel('Auditoría',
      top7({ eyebrow: 'Auditoría · Caddy Master', big: pend.length ? cantidad(pend.length, 'caso por revisar', 'casos por revisar') : casos.length ? 'Todos anotados' : 'Sin casos', tone: pend.length ? 'warnTxt' : '', sub: 'Auditoría de la noche: ' + (dd.fechaTexto || dd.fecha || '—') + ' · generada a las ' + hm(A.at), chips: [est].concat(dd.evaluado === false ? [['NO EVALUADA: no equivale a «sin incidencias»', 'warn']] : []) }) +
      tiles7([['Casos de la noche', digits(casos.length)], ['Por revisar', digits(pend.length), '', pend.length ? 'warn' : 'ok'], ['Anotados', digits(hechos.length), '', 'ok'], ['Abiertos de noches anteriores', digits(abiertos.length), '', abiertos.length ? 'warn' : '']]) +
      (porNivel.length ? sec7('Casos por riesgo', ledger7(porNivel, (v) => digits(v))) : '') +
      (seguro || conf ? sec7('Importe en juego', kv7([['Comprobado', euro0(seguro), seguro ? 'neg' : ''], ['Por confirmar', euro0(conf)]])) : '') +
      (pend.length ? sec7('Pendientes de revisar', pend.slice(0, 6).map((c) => btn('auditcase:' + c.codigo, '<span class="p7dot ' + (nivel(c.riesgo) === 'Alto' ? 'bad' : nivel(c.riesgo) === 'Medio' ? 'warn' : 'info') + '"></span><span class="p7fx"><strong>' + esc(c.titulo || c.codigo) + '</strong><em>' + esc(c.codigo + ' · riesgo ' + nivel(c.riesgo).toLowerCase()) + '</em></span>' + trail, 'p7person')).join('')) : '') +
      (hechos.length ? sec7('Revisados esta noche', kv7(Object.entries(porRes).map(([k, v]) => [k, digits(v)]))) : '') +
      fold7('Cómo se lee', '<p>Sin incidencias: la auditoría se hizo y no encontró casos. Pendiente de evaluar: la auditoría no llegó a evaluar el día (no es un día limpio). Información incompleta: no se pudo leer. Incidencia detectada: hay casos sin anotar. Revisado: todos los casos tienen anotación.</p>' + (dd.veredicto ? '<p><b>Veredicto:</b> ' + esc(dd.veredicto) + '</p>' : '') + kv7([['Fuente', 'Auditoría nocturna (flujo 24) y tus anotaciones'], ['Lectura', hm(A.at)]])) + nav);
  }
  function abrirCaso(cod) { close(); go('audit'); setTimeout(() => { const el = document.getElementById('p211-' + cod); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 150); }
  function detalle(k) {
    V.panel7 = k;
    return ({ sales: salesPanel, field: fieldPanel, tournaments: tournPanel, staff: staffPanel, mail: mailPanel, audit: auditPanel }[k] || salesPanel)();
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
  function morePanel() { panel('Más', '<div>' + ['super', 'requests', 'agenda', 'field', 'sales', 'staff', 'tournaments', 'team', 'audit'].map((k) => row('go:' + k, k, 'blue', NAV[k], k === 'team' && counts().team ? cantidad(counts().team, 'necesidad espera su respuesta', 'necesidades esperan su respuesta') : '')).join('') + aPanel(row('', 'tele', 'blue', 'Smart Panel')).replace('text-decoration:none', 'text-decoration:none;color:inherit') + row('visita', 'eye', 'blue', 'Modo visitas', 'Esconde importes, correos y nombres') + row('personal', 'user', 'violet', 'Personal') + row('profile', 'user', 'violet', 'Mi perfil y acceso') + row('prefs', 'settings', 'gray', 'Ajustes') + '</div>'); }
  function eventPanel(id) {
    const e = (S.events || []).find((x) => String(x.id) === String(id)); if (!e) return;
    const d = new Date(e.inicio).toLocaleDateString('en-CA', { timeZone: TZ });
    const pr = S.prep && S.prep[e.id];
    const asis = (e.asistentes || []).map((a) => (a.nombre || String(a.email || '').split('@')[0])).filter(Boolean);
    panel('Agenda y reuniones', '<h2>' + esc(D.evName ? D.evName(e) : e.titulo) + '</h2>' + list([['Día', cap(dayName(d))], ['Hora', e.todo_el_dia ? 'Todo el día' : hm(e.inicio) + (e.fin ? ' – ' + hm(e.fin) : '')], ['Lugar', e.ubicacion || 'Sin ubicación']].concat(asis.length ? [['Asistentes', String(asis.length)]] : [])) +
      (e.mi_respuesta === 'needsAction' ? info('Convocatoria', 'No has respondido todavía.') : '') + (pr && pr.texto ? info('Preparación', pr.texto) : '') +
      (e.enlace ? '<a class="v13link" href="' + esc(D.urlOk(e.enlace)) + '" target="_blank" rel="noopener">Abrir en Google Calendar</a>' : '') + primary('go:agenda', 'Ver la agenda') + secondary('nf:asunto:' + String(D.evName ? D.evName(e) : e.titulo).slice(0, 110), 'Seguir este tema') + (modoAnular(e) ? btn('anular:' + e.id, modoAnular(e) === 'anular' ? 'Anular la reunión' : 'No voy a ir', '!v13anular') : ''));
  }
  // P253: solo citas con hora, sin terminar, que no sean torneos (mandan en su hoja) ni reservas (mandan en GolfManager).
  function modoAnular(e) {
    if (!e || !D.pedirAnular || e.todo_el_dia || !e.inicio || D.isTorneo(e) || D.isReserva(e) || new Date(e.fin || e.inicio).getTime() <= Date.now()) return '';
    return e.organiza === true ? 'anular' : e.organiza === false && e.mi_respuesta ? 'declinar' : '';
  }
  let anulando = false;
  function anularPanel(id) {
    const e = (S.events || []).find((x) => String(x.id) === String(id)), modo = modoAnular(e); if (!modo) return;
    const mia = modo === 'anular', d = new Date(e.inicio).toLocaleDateString('en-CA', { timeZone: TZ });
    const n = Math.max(0, (e.asistentes || []).length - (e.mi_respuesta ? 1 : 0));
    panel(mia ? 'Anular la reunión' : 'No voy a ir', '<h2>' + esc(D.evName ? D.evName(e) : e.titulo) + '</h2>' + list([['Día', cap(dayName(d))], ['Hora', hm(e.inicio) + (e.fin ? ' – ' + hm(e.fin) : '')]]) +
      '<div class="tint"><div class="msg">' + esc(mia
        ? 'Se anula en Google Calendar y desaparece de Despacho. ' + (n ? 'Google avisa por correo a ' + (n === 1 ? 'la persona convocada.' : 'las ' + n + ' personas convocadas.') : 'No hay nadie más convocado: no se avisa a nadie.')
        : 'La convoca otra persona, así que la reunión sigue en pie. Google le comunica que no vas y deja de salir en Despacho.') + (e.serie ? ' La reunión se repite: solo cambia la de este día.' : '') + '</div></div>' +
      '<p class="!v13anSt" role="status" aria-live="polite"></p>' + btn('anularsi:' + e.id, mia ? 'Sí, anular' : 'Sí, avisar de que no voy', '!v13anular !lleno') + secondary('event:' + e.id, 'Volver'));
  }
  async function anularYa(id) {
    const e = (S.events || []).find((x) => String(x.id) === String(id)), modo = modoAnular(e); if (!modo || anulando) return;
    anulando = true; const st = layer.querySelector('.v13anSt'), bs = [...layer.querySelectorAll('.v13anular,.k-secondary')];
    bs.forEach((b) => { b.disabled = true; }); if (st) st.textContent = 'Enviando a Google Calendar…';
    let r; try { r = await D.pedirAnular(e, modo); } catch (x) { r = { ok: false, texto: 'No se ha podido confirmar. Compruébalo en Google Calendar.' }; }
    anulando = false; const sigue = st && st.isConnected;
    if (r.ok) { if (sigue) close(); toast(modo === 'anular' ? 'Reunión anulada en Google Calendar.' : 'Hecho: consta que no vas.'); return; }
    if (sigue) { st.textContent = r.texto; st.classList.add('mal'); bs.forEach((b) => { b.disabled = false; }); } else toast(r.texto);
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
    // P249: la agenda se puede ver por semana o por mes; se recuerda la última elegida.
    let vista = 'mes'; try { if (localStorage.getItem('dp13.agenda') === 'semana') vista = 'semana'; } catch (e) { /* */ }
    const mes = vista === 'mes', DL = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const rejilla = () => {
      const m = date.slice(0, 7), a = new Date(m + '-01T12:00:00Z'), ini = addYmd(m + '-01', -((a.getUTCDay() + 6) % 7)), n = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)).getUTCDate();
      const tot = Math.ceil(((a.getUTCDay() + 6) % 7 + n) / 7) * 7;
      return '<div class="card month"><h2>' + esc(cap(a.toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' }))) + '</h2><div class="mgrid">' + DL.map((d) => '<small class="mhead">' + d + '</small>').join('') +
        Array.from({ length: tot }, (_, i) => { const d = addYmd(ini, i), L = d < hoy ? [] : delDia(d);
          return btn('date:' + d, '<b>' + (+d.slice(8)) + '</b>' + L.slice(0, 3).map((e) => '<span class="mev ' + (D.isTorneo(e) ? 'green' : D.isReserva(e) ? 'amber' : 'blue') + '">' + esc((e.todo_el_dia ? '' : hm(e.inicio) + ' ') + (D.evName ? D.evName(e) : e.titulo)) + '</span>').join('') + (L.length > 3 ? '<i>+' + (L.length - 3) + '</i>' : ''),
            'mday ' + (d.slice(0, 7) !== m ? 'fuera ' : '') + (d < hoy ? 'pasado ' : '') + (d === hoy ? 'hoy ' : '') + (d === date ? 'selected' : ''), dayName(d) + (L.length ? ', ' + L.length + (L.length === 1 ? ' cita' : ' citas') : '')); }).join('') + '</div></div>'; };
    if ((V.agTab || 'cal') !== 'cal') return agTabs(); // P262
    return agTabs() + avisoChoque() + '<div class="stack v13agenda"><div class="toolbar"><div class="row">' + ib(mes ? 'mes:-1' : 'week:-1', 'left', mes ? 'Mes anterior' : 'Semana anterior') + btn('date:' + hoy, 'Hoy', 'chip') + ib(mes ? 'mes:1' : 'week:1', 'right', mes ? 'Mes siguiente' : 'Semana siguiente') + segments('agvista', { semana: 'Semana', mes: 'Mes' }, vista) + '</div></div>' +
      (mes ? rejilla() : '<div class="card week strip">' + week.map((d, i) => btn('date:' + d, DL[i] + '<b>' + (+d.slice(8)) + '</b><em style="visibility:' + (delDia(d).length ? 'visible' : 'hidden') + '"></em>', 'day ' + (d === date ? 'selected' : ''), dayName(d))).join('') + '</div>') +
      group(cap(dayName(date)), pasado ? empty('Despacho solo carga la agenda desde hoy.') : (evs.map(slot).join('') || empty('No hay citas previstas.')), '', '', pasado ? '' : evs.length) + '</div>';
  }

  // ---------- CAMPO ----------
  function opDetail() {
    const d = vivo(); if (!d) return '<section class="card arCard operation4" id="v6operation"><div class="line"><h2>Actividad</h2><small>GolfManager</small></div>' + empty('Sin lectura de GolfManager de hoy. No se muestran cifras.') + '</section>';
    const u = d.unidades; const f = V.unitFilter;
    const R = [['Golf', 'golf', 'Golf', 'reservas'], ['Clases', 'agenda', 'Escuela', 'reservas'], ['Alumnos', 'team', 'Escuela', 'personas'], ['Fitting', 'fit', 'Fitting', 'reservas'], ['Bahías de Gourmet', 'food', 'Gourmet Experience', 'reservas'], ['Personas en Gourmet', 'food', 'Gourmet Experience', 'personas']];
    const val = (o, k, c) => unidad(o, k, c);
    let headers, rows, intro, caption, track = null;
    const cw = f === 'gear' ? cierreAyer() : null, alq = cw ? cw.unidades.alquileres : u.alquileres;
    if (f === 'gear') {
      const A = [['Buggies', 'buggies'], ['Carros eléctricos', 'carros_electricos'], ['Carros manuales', 'carros_manuales'], ['Sets de palos', 'sets_palos'], ['Palos sueltos', 'palos_sueltos']];
      const ok = alq && alq.hoy; const tot = ok ? A.reduce((s, [, k]) => s + (alq.hoy[k] || 0), 0) : null;
      headers = ['Material', cw ? 'Vendidos ayer' : 'Vendidos hoy']; rows = A.map(([n, k]) => '<tr><th scope="row"><span class="unitName">' + icon(k.indexOf('palo') >= 0 ? 'bag' : 'cart', 17) + esc(n) + '</span></th><td>' + (ok ? digits(alq.hoy[k] || 0) : '—') + '</td></tr>');
      intro = ok ? '<strong>' + digits(tot) + '</strong><small>unidades · ' + money(alq.importe) + '</small>' : '<strong>' + ND + '</strong><small>alquileres</small>';
      caption = 'Unidades vendidas ' + (cw ? 'ayer' : 'hoy') + ' en el TPV. En el CNG los alquileres no se reservan: no hay devoluciones ni material disponible en esta lectura. Sin Gourmet, anuladas ni borradores.';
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
    return '<section class="card arCard operation4" id="v6operation"><div class="line"><h2>Actividad</h2><small>GolfManager · ' + esc(selloVivo()) + '</small></div>' +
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
    return '<section id="v6fieldTrend" class="card arCard opInset trendPanel blue"><div class="opHead"><h2>Evolución</h2>' + segments('trend', { Golf: 'Golf', Escuela: 'Clases' }, unit) + '</div><div class="readBar"><span aria-live="polite"><b>' + (v === null ? 'Sin lectura' : v + ' reservas') + '</b> · ' + esc(wd(days[k]) + ' ' + (+days[k].slice(8))) + (k === 7 ? ' · ' + esc(selloVivo() || 'hoy') : ' · última lectura') + '</span></div><div class="barArea">' + bars + '</div><div class="opFoot"><small>' + (sinHist ? 'Histórico no disponible todavía.' : 'Última lectura guardada de cada día (reservas_historico). Hoy, la de ' + (d && d.deAyer ? 'ayer a ' : '') + 'las ' + esc(vivoHora() || '—') + '.') + ' Histórico de Tienda: no disponible en Despacho.</small></div></section>';
  }
  function fieldSales() {
    const va = ventasHoy() ? null : ventasAyer(), vh = ventasHoy() || va; const tienda = vh && vh.por_familia && typeof vh.por_familia['TIENDA NUEVA'] === 'number' ? vh.por_familia['TIENDA NUEVA'] : null;
    return '<section class="card arCard fieldSales"><div class="line"><h2>Ventas con IVA' + (va ? ' · ayer' : '') + '</h2><small>' + esc(va ? cierreHora() : vivoHora() || '—') + '</small></div>' +
      btn('sales', '<span>Centro<strong>' + esc(vh ? money(vh.total) : ND) + '</strong></span>' + icon('right', 17), 'saleLine') +
      btn('sales', '<span>Tienda <em>familia TIENDA NUEVA</em><strong>' + esc(tienda === null ? ND : money(tienda)) + '</strong></span>' + icon('right', 17), 'saleLine') +
      '<small class="arNote">Tienda está incluida en el total del centro. Mismo cálculo que Inicio (P86).</small></section>';
  }
  function seguimiento() {
    const sy = syncHoy() || informeAyer(), ci = sy && sy.campo, cl = sy && sy.clientes, dA = sy && !syncHoy();
    const inf = ci ? [dA ? 'Ayer' : '', ci.semaforo ? cap(String(ci.semaforo).toLowerCase()) : '', typeof ci.puntos === 'number' ? ci.puntos + '/100' : '', ci.tendencia ? cap(ci.tendencia) : '', sy.informe_hora || ''].filter(Boolean).join(' · ') : 'Sin Informe Diario de hoy';
    const rec = cl && typeof cl.reclamaciones_sin_respuesta === 'number' ? cl.reclamaciones_sin_respuesta : null;
    return '<section class="card arCard pulse"><h2>Seguimiento</h2>' + row('report4', 'field', ci && /rojo/i.test(ci.semaforo || '') ? 'red' : 'amber', 'Informe de Dirección', inf) +
      row('clients4', 'team', rec ? 'amber' : 'green', 'Clientes', rec === null ? 'Sin dato de reclamaciones hoy' : (dA ? 'Ayer: ' : '') + (rec ? cantidad(rec, 'reclamación sin respuesta', 'reclamaciones sin respuesta') : 'Sin reclamaciones pendientes de respuesta')) + '</section>';
  }
  function report4() {
    const sy = syncHoy() || informeAyer(), ci = sy && sy.campo, ng = sy && sy.negocio, dA = sy && !syncHoy();
    if (!sy) { panel('Informe de Dirección', info('Sin informe de hoy', 'El Informe Diario se lee a primera hora. No se muestran cifras de otro día.')); return; }
    panel('Informe de Dirección', '<h2>' + esc(cap(dayName(dA ? ayerYmd() : hoyYmd()))) + '</h2><small>' + (dA ? 'Informe de ayer; el de hoy llega hacia las 09:15' : 'Informe Diario') + ' · ' + esc(sy.informe_hora || hm(S.sync.at)) + '</small>' + (ci && ci.semaforo ? badge('Campo · ' + cap(String(ci.semaforo).toLowerCase()) + (typeof ci.puntos === 'number' ? ' · ' + ci.puntos + '/100' : '') + (ci.tendencia ? ' · ' + cap(ci.tendencia) : ''), /rojo/i.test(ci.semaforo) ? 'red' : /verde/i.test(ci.semaforo) ? 'green' : 'amber') : '') +
      (ng ? list([['Ocupación del campo (lectura del informe)', typeof ng.ocupacion_hoy === 'number' ? String(ng.ocupacion_hoy).replace('.', ',') + ' %' : ND], [dA ? 'Jugadores previstos ese día (informe)' : 'Jugadores previstos hoy (informe)', ng.jugadores_hoy ?? ND], [dA ? 'Green fees del día anterior' : 'Green fees de ayer', ng.green_fees_ayer ?? ND], ['Internacionales', typeof ng.cuota_internacional === 'number' ? String(ng.cuota_internacional).replace('.', ',') + ' %' : ND], ['Reservado próximos 7 días', euro0(ng.reservado_7d)]]) : '') +
      info('Jugadores y green fees', 'Los jugadores del informe y los green fees son indicadores distintos y no se usan como equivalentes. Las reservas de Campo salen de GolfManager cada hora y pueden diferir de la lectura del informe.') +
      (ci && ci.resumen ? info('Resumen', ci.resumen) : '') + secondary('part', 'Ver parte del campo'));
  }
  function clients4() {
    const sy = syncHoy() || informeAyer(), cl = sy && sy.clientes;
    const v = (x) => typeof x === 'number' ? String(x) : ND;
    panel('Atención al cliente', '<h2>Seguimiento de clientes</h2><small>' + esc(sy ? 'Informe ' + (syncHoy() ? '' : 'de ayer ') + 'de las ' + (sy.informe_hora || '') : 'Sin informe de hoy') + '</small>' + list([['Reclamaciones sin respuesta', v(cl && cl.reclamaciones_sin_respuesta)], ['Casos con dinero de clientes pendiente', v(cl && cl.dinero_pendiente)]]) + '<small>Las consultas generales de correo se miden por separado, en Correo · Clientes y equipo.</small>' + secondary('mailteam', 'Ver Clientes y equipo'));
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
    let key = V.dayKey || (cierreAyer() ? 'ayer' : autoDay()); if (key === 'ayer' && !cierreAyer()) key = autoDay(); const m = teamModel(key), z = m && totals(m.items);
    const manana = addYmd(hoyYmd(), 1);
    const message = !m ? 'Sin lectura válida' : key === 'manana' ? z.all + ' turnos previstos · ' + cap(dayName(manana)) : m.ayer ? 'Jornada de ayer' : m.read ? cantidad(z.inside, 'persona dentro', 'personas dentro') : cantidad(z.planned, 'persona en horario previsto', 'personas en horario previsto');
    const subtitle = !m ? 'No se han calculado presencias.' : key === 'manana' ? 'Solo cuadrante · Sin fichajes de mañana' : m.read ? z.all + ' con turno ' + (m.ayer ? 'ayer' : 'hoy') + ' · ' + (m.clock ? 'Fichajes leídos ' + (m.ayer ? 'ayer ' : '') + 'a las ' + m.clock : 'Hora no disponible') : 'Fichajes no disponibles · Solo cuadrante';
    return '<div class="staffPage"><div class="shiftCover"><div><div class="shiftTag">' + icon('team', 16) + ' Equipo · GolfManager ' + esc(selloVivo() || '') + '</div><h2>' + esc(message) + '</h2><div class="sampletime">' + esc(subtitle) + '</div></div><div class="shiftTools">' + segments('shift', cierreAyer() ? { ayer: 'Ayer', hoy: 'Hoy' } : { hoy: 'Hoy', manana: 'Mañana' }, key) + btn('askshift', icon('settings', 16) + '<span>Preguntar al asistente</span>', 'sourceMode', 'Preguntar al asistente por los turnos') + '</div></div>' +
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
    panel('Detalle del turno', '<div class="row">' + box('team', 'violet') + '<div><h2>' + esc(p.name) + '</h2><small>' + esc(cap(dayName(key === 'ayer' ? ayerYmd() : key === 'hoy' ? hoyYmd() : addYmd(hoyYmd(), 1)))) + '</small></div></div>' + staffStatus(p) + list(pairs) + (p.off ? '' : '<div class="detailAxis">' + axes(m).tracks(p) + '</div>' + timelineKey(m)) + info('Lectura del registro', note) + '<small>GolfManager · ' + (m.read && m.clock ? 'Fichajes de las ' + m.clock : 'Cuadrante') + '</small>' + (V.page === 'staff' ? secondary('close', 'Volver al equipo') : primary('go:staff', 'Ver todos los turnos')));
  }

  // ---------- pintado ----------
  function pageHtml() {
    if (V.visita) return pageVisita(); // P262
    if (V.page === 'home') return pageHome();
    if (V.page === 'field') return pageField();
    if (V.page === 'staff') return pageStaff();
    if (V.page === 'sales') return pageSales(); // P263
    if (V.page === 'super') return window.DPSUP ? window.DPSUP.pagina() : '';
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
    if (V.visita && k !== 'home') { k = 'home'; target = undefined; }
    if (k === 'agenda') V.agTab = V.agIr || 'cal';
    V.agIr = '';
    if (k === 'personal') { V.page = 'personal'; const t = $('#tabPer'); if (t) t.click(); }
    else {
      V.page = k; if (k === 'staff') { V.stateKey = 'all'; V.dept = 'all'; V.needle = ''; }
      if (k === 'agenda') V.agendaDate = hoyYmd();
      if (S.view !== 'cng') { const t = $('#tabCng'); if (t) t.click(); }
      D.setTab(LEG[k], target);
    }
    try { sessionStorage.setItem('dp13.page', V.page); } catch (e) { /* */ }
    if (k === 'super' && window.DPSUP) window.DPSUP.leer();
    pintado = ''; render(); if (!target) main.scrollTop = 0;
    else requestAnimationFrame(() => { const el = document.getElementById(target); if (el) el.scrollIntoView({ block: 'start' }); });
  }
  // Las secciones conservadas pueden cambiar de pestaña por su cuenta (enlaces internos): se sigue su estado.
  const LEG2V = { pPeticiones: 'requests', pTuyo: 'tasks', pCorreo: 'mail', pClientes: 'mail', pReuniones: 'agenda', pCentro: 'field', pTorneos: 'tournaments', pEquipo: 'team', pAuditoria: 'audit' };
  function seguirLegacy() {
    if (V.page === 'personal') { if ($('#per') && $('#per').hidden) { V.page = 'home'; render(); } return; }
    const vis = Object.keys(LEG2V).find((id) => { const el = document.getElementById(id); return el && !el.hidden && !$('#cng').hidden; });
    if (vis && LEG2V[vis] !== V.page) { V.page = LEG2V[vis]; if (V.page === 'agenda') V.agTab = 'reu'; pintado = ''; render(); }
    else if (!vis && $('#pInicio') && !$('#pInicio').hidden && !['home', 'staff', 'super', 'sales'].includes(V.page)) { V.page = 'home'; pintado = ''; render(); }
    if ($('#per') && !$('#per').hidden && V.page !== 'personal') { V.page = 'personal'; render(); }
  }

  // ---------- P262 · botón «Nueva» ----------
  // Asuntos, incidencias y decisiones se guardan en la misma tabla y con los mismos campos que ya usa app.js. Nada avisa a nadie.
  // Citas y correos se abren ya escritos en Google: se guardan o se envían allí.
  const QUIEN = ['Yo', 'Caddy Master', 'Gestión de Juego', 'Mantenimiento', 'Escuela', 'Gerencia', 'Finanzas'];
  const nfTxt = (id) => { const x = document.getElementById(id); return x ? x.value.trim() : ''; }, nfVal = (n) => { const x = layer.querySelector('input[name="' + n + '"]:checked'); return x ? x.value : ''; };
  const nfCampo = (id, t, o) => { o = o || {}; return '<label>' + esc(t) + (o.area ? '<textarea id="' + id + '" rows="3" maxlength="' + (o.max || 800) + '" placeholder="' + esc(o.ph || '') + '"></textarea>' : '<input id="' + id + '" type="' + (o.tipo || 'text') + '" maxlength="' + (o.max || 120) + '" value="' + esc(o.v || '') + '" placeholder="' + esc(o.ph || '') + '"' + (o.min ? ' min="' + o.min + '"' : '') + ' autocomplete="off">') + '</label>'; };
  const nfChips = (n, t, L, v) => '<div role="radiogroup" aria-label="' + esc(t) + '"><h3>' + esc(t) + '</h3><div class="nfCh">' + L.map((x) => '<label class="nfC"><input type="radio" name="' + n + '" value="' + esc(x[0]) + '"' + (x[0] === v ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>').join('') + '</div></div>';
  const nfDia = (v) => nfCampo('nfDia', 'Para cuándo', { tipo: 'date', v: v, min: hoyYmd() });
  function nfForm(t, cuerpo, a, b, nota) { panel(t, '<div class="nf">' + cuerpo + '<p class="nfMal" role="alert" hidden></p>' + primary('nfg:' + a, b) + '</div>' + (nota ? '<p class="nfNota">' + esc(nota) + '</p>' : ''), '#nfTit'); }
  function nfMal(t) { const f = layer.querySelector('.k-nfMal'); if (f) { f.textContent = t; f.hidden = false; } }
  function nueva() {
    panel('Nueva', '<div>' + [['nf:asunto', 'tasks', 'Asunto', 'Con quien se encarga, fecha y siguiente paso'], ['nf:peticion', 'requests', 'Petición al equipo', 'Caddy Master o Gestión de Juego'], ['nf:cita', 'agenda', 'Cita o reunión', 'Se abre en Google Calendar ya escrita'],
      ['nf:incidencia', 'alert', 'Incidencia en el campo', 'Avería, riego, búnkeres, señalética'], ['nf:correo', 'mail', 'Borrador de correo', 'Se abre en Gmail ya escrito'], ['nf:decision', 'check', 'Decisión', 'Opciones, recomendación y quién decide']].map((x) => row(x[0], x[1], 'blue', x[2], x[3])).join('') + '</div>');
  }
  function nfAbre(k, tema) {
    if (k === 'peticion') { go('requests'); let n = 0; const t = setInterval(() => { const x = document.querySelector('#petDespacho [data-c="texto"]'); if (x && x.offsetParent) { x.focus(); clearInterval(t); } else if (++n > 20) clearInterval(t); }, 150); return; }
    if (k === 'asunto') return nfForm(tema ? 'Seguir este tema' : 'Asunto', nfCampo('nfTit', 'Qué hay que hacer', { v: tema }) + nfChips('nfQ', 'Quién se encarga', QUIEN.map((x) => [x, x]), 'Yo') + nfDia(addYmd(hoyYmd(), tema ? 3 : 1)) + nfCampo('nfTxt', 'Siguiente paso', { area: true }), 'asunto', 'Guardar', 'Queda en Asuntos. No avisa a nadie: si quieres que el equipo lo vea, usa «Petición al equipo».');
    if (k === 'incidencia') return nfForm('Incidencia en el campo', nfCampo('nfTit', 'Qué pasa') + nfCampo('nfLu', 'Dónde', { ph: 'Hoyo, tee, caminos…', max: 60 }) + nfChips('nfQ', 'Quién lo mira', ['Mantenimiento', 'Gestión de Juego', 'Caddy Master'].map((x) => [x, x]), 'Mantenimiento') + nfDia(hoyYmd()), 'incidencia', 'Anotar', 'Sale en Campo, en Incidencias. No avisa a nadie.');
    if (k === 'decision') return nfForm('Decisión', nfCampo('nfTit', 'Qué hay que decidir') + nfCampo('nfTxt', 'Opciones', { area: true, ph: 'Una por línea' }) + nfCampo('nfRec', 'Qué recomiendas', { max: 300 }) + nfChips('nfQ', 'Quién decide', ['Yo', 'Gerencia', 'Finanzas'].map((x) => [x, x]), 'Yo') + nfDia(addYmd(hoyYmd(), 3)), 'decision', 'Guardar', 'Queda en Asuntos. No avisa a nadie.');
    if (k === 'cita') return nfForm('Cita o reunión', nfCampo('nfTit', 'Título') + nfCampo('nfDia', 'Día', { tipo: 'date', v: addYmd(hoyYmd(), 1), min: hoyYmd() }) + nfCampo('nfHo', 'Hora', { tipo: 'time', v: '10:00' }) + nfChips('nfD', 'Cuánto dura', [['30', '30 min'], ['60', '1 hora'], ['90', '1 h 30'], ['120', '2 horas']], '60') + nfCampo('nfLu', 'Dónde') + nfCampo('nfTxt', 'Orden del día', { area: true, ph: 'Un punto por línea' }), 'cita', 'Abrir en Google Calendar', 'Allí la guardas e invitas a quien quieras. Después aparece en tu Agenda.');
    if (k === 'correo') return nfForm('Borrador de correo', nfCampo('nfTit', 'Asunto') + nfCampo('nfTxt', 'Mensaje', { area: true, max: 1500 }), 'correo', 'Abrir en Gmail', 'El destinatario lo pones en Gmail. Desde aquí no se envía nada.');
  }
  const abreFuera = (base, q) => window.open(base + Object.entries(q).filter((x) => x[1]).map((x) => x[0] + '=' + encodeURIComponent(x[1])).join('&'), '_blank', 'noopener');
  let nfGuardando = false;
  async function nfGuarda(k) {
    if (nfGuardando) return;
    const t = nfTxt('nfTit'), dia = nfTxt('nfDia'), q = nfVal('nfQ'), txt = nfTxt('nfTxt'), lu = nfTxt('nfLu');
    if (t.length < 3) return nfMal({ cita: 'Escribe el título.', correo: 'Escribe el asunto.', decision: 'Escribe qué hay que decidir.', incidencia: 'Escribe qué pasa.' }[k] || 'Escribe qué hay que hacer.');
    if (k === 'correo') { abreFuera('https://mail.google.com/mail/?view=cm&fs=1&', { su: t, body: txt }); close(); return; }
    if (k !== 'correo' && !/^\d{4}-\d\d-\d\d$/.test(dia)) return nfMal('Elige el día.');
    if (dia < hoyYmd()) return nfMal('Ese día ya ha pasado.');
    if (k === 'cita') {
      const ho = nfTxt('nfHo'); if (!/^\d\d:\d\d$/.test(ho)) return nfMal('Elige la hora.');
      const a = new Date(dia + 'T' + ho + ':00Z'), f = (x) => x.toISOString().slice(0, 19).replace(/[-:]/g, '');
      abreFuera('https://calendar.google.com/calendar/render?action=TEMPLATE&', { text: t, dates: f(a) + '/' + f(new Date(a.getTime() + 6e4 * +nfVal('nfD'))), ctz: TZ, location: lu, details: txt }); close(); return;
    }
    const mio = q === 'Yo', doc = { titulo: cap((k === 'decision' && !/^decidir/i.test(t) ? 'Decidir: ' : '') + t + (lu ? ', ' + lu : '')).slice(0, 160), tipo: k === 'incidencia' || mio ? 'tarea' : 'seguimiento', ambito: 'cng', prioridad: k === 'asunto' ? 'normal' : 'alta', estado: 'pendiente', fecha_limite: dia, persona: mio ? null : q, detalle: (k === 'decision' && txt ? 'Opciones:\n' : '') + txt || null, origen: 'app' };
    if (k === 'decision' && nfTxt('nfRec')) doc.recomendacion = nfTxt('nfRec');
    if (k === 'incidencia') doc.extra = { incidencia: true };
    const b = layer.querySelector('[data-v6a="nfg:' + k + '"]'); nfGuardando = true; if (b) { b.disabled = true; b.textContent = 'Guardando…'; }
    let r; try { r = await D.sb.from('asuntos').insert(doc).select('*').single(); } catch (e) { r = { error: e }; }
    nfGuardando = false;
    if (r.error || !r.data) { if (b && b.isConnected) { b.disabled = false; b.textContent = 'Guardar'; } return nfMal('No se ha podido guardar. Lo que has escrito sigue aquí: inténtalo de nuevo.'); }
    if (!S.items.some((x) => x.id === r.data.id)) S.items.push(r.data);
    if (b && b.isConnected) close();
    document.dispatchEvent(new Event('visibilitychange')); /* relee y repinta todas las secciones, como al volver a la aplicación */ pintado = ''; render(true); toast(k === 'incidencia' ? 'Anotada. Está en Campo, en Incidencias' : 'Guardado. Está en Asuntos');
  }

  // ---------- P262 · modo visitas ----------
  // Lista cerrada: solo se pinta lo que se puede enseñar. Lo demás no se dibuja, y ninguna otra acción responde.
  V.visita = false; try { V.visita = sessionStorage.getItem('dp13.visita') === '1'; } catch (e) { /* */ }
  H.classList.toggle('visita5', V.visita);
  function visita() {
    V.visita = !V.visita; try { sessionStorage.setItem('dp13.visita', V.visita ? '1' : ''); } catch (e) { /* */ }
    H.classList.toggle('visita5', V.visita); go('home'); toast(V.visita ? 'Modo visitas: sin importes, correos ni nombres' : 'Vuelves a verlo todo');
  }
  const pVisita = (a) => !V.visita || /^(visita|close|theme|trend|pick)(:|$)/.test(a) || a === 'go:home';
  function pageVisita() {
    const d = vivo(), u = d && d.unidades, t = agendaTorneos(), n = (k) => unidad(u && u.hoy, k, 'reservas');
    const cif = (k, ic, x) => '<div class="cif5"><span class="tit5">' + icon(ic, 18) + x + '</span><b>' + (n(k) === null ? '—' : digits(n(k))) + '</b><small>' + (d ? 'Hoy' : 'Sin actualizar') + '</small></div>';
    const lin = (c, x) => '<div class="mirf5">' + icon('tournaments', 19) + '<span class="mirt5"><strong>' + esc(nombreTorneo(c)) + '</strong><small>' + x + '</small></span></div>';
    const T = t.ok ? (t.hoy || []).map((c) => lin(c, 'Hoy')).concat((t.manana || []).map((c) => lin(c, 'Mañana'))) : [];
    return '<div class="arView desk5 corto5 pagvis5">' + hero(true).replace(/<h2>[\s\S]*?<\/h2>/, '<h2>Centro Nacional de Golf</h2>').replace(/<button[^>]*toPart[\s\S]*?<\/button>/, '') +
      '<section class="card centro5 vis5"><div class="cab5"><h2>Hoy en el centro</h2><p>' + (d ? 'Reservas según GolfManager, a las ' + esc(vivoHora()) + '.' : 'Sin lectura de hoy.') + '</p></div><div class="cifs5">' + cif('Golf', 'golf', 'Reservas') + cif('Escuela', 'team', 'Clases') + cif('Fitting', 'speed', 'Fitting') + '</div>' + (T.length ? '<div class="mirar5">' + T.join('') + '</div>' : '') + '</section>' + dailyGraph() + '</div>';
  }

  // ---------- P262 · Agenda con las reuniones dentro ----------
  // Las secciones del Agente de Reuniones son las mismas de siempre (app.js); aquí solo se reparten en pestañas.
  const AGT = { 'Próximas reuniones': 'reu', 'Ideas para reuniones': 'reu', 'Compromisos de reuniones': 'acu', 'Actas por confirmar': 'act', 'Histórico': 'act' };
  function agMarca() { const m = $('#cleoMain'); if (m) [...m.children].forEach((x) => { const h = x.querySelector('h2'); x.dataset.ag = AGT[h ? h.textContent.trim() : ''] || 'reu'; }); }
  function agTabs() {
    const hoy = hoyYmd(), C = S.cleo || {}, P0 = Object.values(S.prep || {}), L = P0.concat(C.hist || []);
    const n = { reu: P0.filter((p) => (p.tipo || p.estado || p.dosier) && p.fecha >= hoy && p.estado !== 'cancelada').length, acu: (S.items || []).filter((a) => a.origen === 'reunion' && a.estado === 'pendiente').length, act: L.filter((p, i) => p.acta && !p.acta_confirmada && L.findIndex((x) => x.id === p.id) === i).length };
    const t = (x, k) => x + (n[k] ? ' · ' + n[k] : '');
    H.dataset.agt = V.agTab || 'cal'; agMarca();
    return '<div class="agTabs">' + segments('agtab', { cal: 'Calendario', reu: t('Reuniones', 'reu'), acu: t('Acuerdos', 'acu'), act: t('Actas', 'act') }, V.agTab || 'cal') + '</div>';
  }
  const aMin = (x) => { const m = /(\d{1,2}):(\d\d)/.exec(x || ''); return m ? +m[1] * 60 + +m[2] : null; };
  function choques() {
    const t = S.eus && S.eus.cargado && !S.eus.error ? S.eus.filas || [] : [], out = [];
    for (let i = 0; i < 14; i++) {
      const d = addYmd(hoyYmd(), i), T = t.filter((c) => c && c.fecha_inicio && c.fecha_inicio <= d && d <= (c.fecha_fin || c.fecha_inicio) && !NOVALE.test(c.estado || '') && aMin(c.salida) !== null);
      if (T.length) (S.events || []).filter((e) => e.dia === d && !e.todo_el_dia && e.inicio && !D.isTorneo(e) && !D.isReserva(e) && e.mi_respuesta !== 'declined').forEach((e) => { const c = T.find((x) => Math.abs(aMin(hm(e.inicio)) - aMin(x.salida)) <= 90); if (c && !out.some((x) => x.e.id === e.id)) out.push({ d, e, c }); });
    }
    return out;
  }
  function avisoChoque() {
    const L = choques(); if (!L.length) return ''; const x = L[0];
    return btn('event:' + x.e.id, icon('alert', 18) + '<span><strong>' + esc(cap(dayName(x.d))) + ': «' + esc(D.evName ? D.evName(x.e) : x.e.titulo) + '» coincide con ' + esc(nombreTorneo(x.c)) + '</strong><small>La cita es a las ' + esc(hm(x.e.inicio)) + ' y la salida del torneo, a las ' + esc((/\d{1,2}:\d\d/.exec(x.c.salida) || [''])[0]) + (L.length > 1 ? '. Hay ' + cantidad(L.length - 1, 'coincidencia más', 'coincidencias más') + ' en 14 días' : '') + '</small></span>' + icon('right', 15), 'choque5');
  }

  // ---------- P262 · Auditoría: «Sancionado» y «Autorizado» piden motivo ----------
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-p211="res"]'); if (!b || !/^(sancionado|autorizado)$/.test(b.dataset.r)) return;
    const n = [...document.querySelectorAll('.p211nota')].find((x) => x.dataset.c === b.dataset.c); if (!n || n.value.trim().length > 4) return;
    e.preventDefault(); e.stopPropagation(); let f = n.parentElement.querySelector('.falta5'); if (!f) { f = document.createElement('p'); f.className = 'falta5'; f.setAttribute('role', 'alert'); n.after(f); }
    f.textContent = 'Escribe el motivo antes de marcar «' + b.textContent.trim() + '»: queda en el registro.'; n.focus();
  }, true);

  // ---------- P263 · Ventas y periodos ----------
  // Sin flujo ni tabla nuevos. Ventas: finanzas_cfo (CFO Cockpit) trae el acumulado del mes con IVA; cada día es la diferencia entre dos
  // acumulados. Reservas: última lectura de cada día (reservas_historico). Alquileres: panel_alquileres. Un día sin dato es null, nunca cero.
  const VT = { at: 0, cargando: false, ok: null, dias: {}, meses: [], ult: '', alq: {}, sem: null, r: {}, rAt: {}, rCarga: {}, rMal: {} };
  const r2 = (n) => Math.round(n * 100) / 100, PERS = { hoy: 'Hoy', d7: '7 días', d30: '30 días' }, repinta5 = () => { if (V.page === 'home' || V.page === 'sales') render(true); };
  async function leerVentas() {
    if (!D.sb || VT.cargando || Date.now() - VT.at < (VT.ok ? 6e5 : 6e4)) return;
    VT.cargando = true; VT.at = Date.now();
    try {
      const d = vivo(), [f, a, s] = await Promise.all([
        D.sb.from('finanzas_cfo').select('id,vm:datos->ingresos->venta_mes,um:datos->ingresos->por_unidad_mes').gte('id', addYmd(hoyYmd(), -760)).order('id', { ascending: true }).limit(1000),
        D.sb.from('panel_alquileres').select('fecha,buggies:datos->buggies,carros_electricos:datos->carros_electricos,carros_manuales:datos->carros_manuales,v:datos->uso->v').gte('fecha', addYmd(hoyYmd(), -70)).limit(200),
        D.sb.from('ventas_historico').select('generado,total').eq('fecha', addYmd(hoyYmd(), -7)).limit(100)]);
      if (f.error) throw f.error;
      const L = (f.data || []).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.id) && typeof x.vm === 'number').map((x) => ({ f: addYmd(x.id, -1), t: x.vm, u: Object.fromEntries((Array.isArray(x.um) ? x.um : []).filter((z) => z && typeof z.venta === 'number').map((z) => [String(z.unidad), z.venta])) })).sort((x, y) => x.f < y.f ? -1 : 1);
      const dias = {}, mes = {};
      L.forEach((x, i) => {
        const p = L[i - 1], uno = x.f.slice(8) === '01';
        if (uno || (p && p.f === addYmd(x.f, -1))) { const q = uno ? { t: 0, u: {} } : p, u = {}; new Set(Object.keys(x.u).concat(Object.keys(q.u))).forEach((k) => { const v = r2((x.u[k] || 0) - (q.u[k] || 0)); if (v) u[k] = v; }); dias[x.f] = { t: r2(x.t - q.t), u }; }
        mes[x.f.slice(0, 7)] = x;
      });
      VT.dias = dias; VT.ult = L.length ? L[L.length - 1].f : ''; VT.meses = Object.keys(mes).sort().map((m) => ({ m, t: mes[m].t, u: mes[m].u, hasta: mes[m].f, entero: addYmd(mes[m].f, 1).slice(0, 7) !== m })); VT.ok = L.length > 0;
      if (!a.error) { VT.alq = {}; (a.data || []).forEach((x) => { VT.alq[x.fecha] = x; }); }
      // Ventas a esta misma hora, hace siete días
      VT.sem = null; if (!s.error && d && d.generado) { const ref = Date.parse(d.generado) - 7 * 864e5; let m = null; (s.data || []).forEach((x) => { const z = Math.abs(Date.parse(x.generado) - ref); if (z <= 70 * 6e4 && typeof x.total === 'number' && (!m || z < m.z)) m = { z, v: x.total }; }); VT.sem = m && m.v; }
    } catch (e) { VT.ok = !!VT.ult; }
    VT.cargando = false; repinta5();
  }
  // Reservas por día (Golf, Escuela y Fitting). Solo se piden al abrir un periodo.
  async function leerReservas(n) {
    const k = 'd' + n, c = hoyYmd() + k; if (!D.sb || VT.rCarga[k] || VT.rAt[k] === c || Date.now() - (VT.rMal[k] || 0) < 6e4) return;
    VT.rCarga[k] = true;
    try {
      const ini = addYmd(hoyYmd(), -2 * n - 2), R = {};
      await Promise.all(['Golf', 'Escuela', 'Fitting'].map(async (u) => {
        for (let p = 0; p < 8; p++) {
          const { data, error } = await D.sb.from('reservas_historico').select('generado,fecha,reservas').eq('unidad', u).gte('fecha', ini).lt('fecha', hoyYmd()).order('generado', { ascending: false }).range(p * 1000, p * 1000 + 999);
          if (error) throw error;
          (data || []).forEach((x) => { const z = (R[x.fecha] = R[x.fecha] || {}), g = Date.parse(x.generado); if (D.localDay(x.generado) !== x.fecha || typeof x.reservas !== 'number') return; if (!z[u] || g > z[u].g) z[u] = { g, v: x.reservas }; });
          if (!data || data.length < 1000) break;
        }
      }));
      VT.r = Object.assign({}, VT.r, R); VT.rAt[k] = c;
    } catch (e) { VT.rMal[k] = Date.now(); }
    VT.rCarga[k] = false; repinta5();
  }
  // Si ese día hubo lectura y una unidad no aparece, es que no tenía reservas. Sin ninguna, solo es cero si el panel anotó cero jugadores (cierre).
  const diaRes = (u, f) => { const x = VT.r[f]; if (x && x[u]) return x[u].v; return (x && Object.keys(x).length) || (VT.alq[f] && VT.alq[f].v === 0) ? 0 : null; };
  const diaVal = (k, f) => k === 'ventas' ? (VT.dias[f] ? VT.dias[f].t : null) : ['Golf', 'Escuela', 'Fitting'].includes(k) ? diaRes(k, f) : VT.alq[f] && typeof VT.alq[f][k] === 'number' ? VT.alq[f][k] : null;
  const finPer = () => VT.ult && VT.ult >= addYmd(hoyYmd(), -4) && VT.ult < hoyYmd() ? VT.ult : ayerYmd();
  function periodo5(k, n) {
    const a = finPer(), B = Array.from({ length: n }, (_, i) => { const f = addYmd(a, i - n + 1); return [f, diaVal(k, f)]; }), A = Array.from({ length: n }, (_, i) => diaVal(k, addYmd(a, i - 2 * n + 1)));
    const suma = (L) => { const C = L.filter((v) => v !== null); return C.length ? r2(C.reduce((x, y) => x + y, 0)) : null; }, t = suma(B.map((x) => x[1])), falta = B.filter((x) => x[1] === null).length, ref = A.includes(null) ? null : suma(A);
    return { B, t, falta, ref, dif: falta || !(ref > 0) || t === null ? null : Math.round((t / ref - 1) * 100) };
  }
  const corto5 = (f) => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', ''), rango5 = (n) => 'Del ' + corto5(addYmd(finPer(), 1 - n)) + ' al ' + corto5(finPer());
  const diftx = (d) => d === 0 ? 'Igual que' : (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + ' % frente a';
  const IND5 = { Golf: ['Reservas', 'golf', 'Reservas de golf al cierre de cada día. No dice si vinieron.'], ventas: ['Ventas', 'euro', 'Con IVA, por fecha de venta. No es caja.'], Escuela: ['Clases', 'team', 'Reservas de Escuela al cierre de cada día.'], Fitting: ['Fitting', 'speed', 'Reservas de Fitting al cierre de cada día.'], buggies: ['Buggies', 'field', 'Alquileres cobrados.'], carros_electricos: ['Carros eléctricos', 'field', 'Alquileres cobrados.'], carros_manuales: ['Carros manuales', 'field', 'Alquileres cobrados.'] };
  // P264: hubo lectura y no había nada reservado (por ejemplo, la Escuela en vacaciones). No se pinta como una caída del 100 %.
  const CERO5 = { Golf: 'Sin reservas', Escuela: 'Sin clases', Fitting: 'Sin citas', buggies: 'Sin alquileres', carros_electricos: 'Sin alquileres', carros_manuales: 'Sin alquileres' };
  const fmt5 = (k, v) => v === null ? '—' : k === 'ventas' ? euro0(v) : digits(v);
  // Las siete cifras de Inicio, en 7 o 30 días
  function cifras5(per) {
    const n = +per.slice(1); leerVentas(); leerReservas(n);
    const car = VT.cargando || VT.rCarga[per], una = (k, b) => {
      const p = periodo5(k, n), s = p.t === null ? (car ? 'Cargando…' : 'Sin dato') : p.falta ? (p.falta === 1 ? 'Falta 1 día' : 'Faltan ' + p.falta + ' días') : p.t === 0 && CERO5[k] ? CERO5[k] + (p.ref > 0 ? ' · los ' + n + ' días anteriores, ' + digits(p.ref) : '') : p.dif === null ? 'Sin periodo anterior' : diftx(p.dif) + ' los ' + n + ' anteriores';
      return btn(k === 'ventas' ? 'vent:' + per : 'per5d:' + k, '<span class="tit5">' + (b ? '' : icon(IND5[k][1], 18)) + IND5[k][0] + '</span><b>' + esc(fmt5(k, p.t)) + '</b><small>' + esc(s) + '</small>', 'cif5' + (b ? ' cif5b' : ''));
    };
    return '<div class="cifs5">' + ['Golf', 'ventas', 'Escuela', 'Fitting'].map((k) => una(k)).join('') + '</div><div class="cifs5 cifs5b">' + ['buggies', 'carros_electricos', 'carros_manuales'].map((k) => una(k, 1)).join('') + '</div>';
  }
  function barras5(B, k, ac, sel) {
    const mx = Math.max(...B.map((x) => x[1] || 0), 1), m = B.length > 12;
    return '<div class="vtBs' + (m ? ' muchas' : '') + '">' + B.map((x, i) => {
      const cu = '<span class="vtV">' + (m ? '' : esc(x[1] === null ? '—' : k === 'ventas' ? (x[1] / 1000).toLocaleString('es-ES', { maximumFractionDigits: Math.abs(x[1]) < 1e5 ? 1 : 0 }) : digits(x[1]))) + '</span><i style="height:' + (x[1] === null ? 0 : Math.max(2, x[1] / mx * 130)).toFixed(0) + 'px"></i><small>' + (m ? (i % 5 === 0 || i === B.length - 1 ? +x[0].slice(8) : '&nbsp;') : esc(x[2] || new Date(x[0] + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')) + '<em>' + esc(x[3] || String(+x[0].slice(8))) + '</em>') + '</small>';
      const t = (x[4] || cap(dayName(x[0]))) + ': ' + (x[1] === null ? 'sin dato' : fmt5(k, x[1]));
      return ac ? btn(ac + ':' + i, cu, 'vtB' + (sel === i ? ' sel' : ''), t) : '<div class="vtB" role="img" aria-label="' + esc(t) + '">' + cu + '</div>';
    }).join('') + '</div>' + (k === 'ventas' && !m ? '<p class="vtN">En miles de euros.</p>' : '');
  }
  function pPer5(k) {
    const n = +(V.per5 || 'd7').slice(1) || 7, p = periodo5(k, n), C = p.B.filter((x) => x[1] !== null), I = IND5[k], al = C.slice().sort((a, b) => b[1] - a[1])[0], un = (v) => digits(v);
    panel(I[0], top7({ eyebrow: I[0] + ' · ' + n + ' días', big: p.t === null ? ND : digits(p.t), tone: p.t === null ? 'muted' : '', sub: rango5(n) + '. ' + I[2], chips: [p.falta ? [p.falta === 1 ? 'Falta 1 día' : 'Faltan ' + p.falta + ' días', 'warn'] : p.t === 0 && CERO5[k] ? [CERO5[k] + ' en estos ' + n + ' días', 'info'] : p.dif === null ? ['Sin periodo anterior completo', 'info'] : [diftx(p.dif) + ' los ' + n + ' anteriores', 'info']] }) +
      (C.length ? sec7('Día a día', barras5(p.B, k)) + kv7([['Media por día', (p.t / C.length).toLocaleString('es-ES', { maximumFractionDigits: 1 })], ['Día más alto', un(al[1]) + ', ' + corto5(al[0])]].concat(p.ref === null ? [] : [['Los ' + n + ' días anteriores', un(p.ref)]])) : '') + '<div class="p7nav">' + primary('go:field', 'Abrir Campo') + secondary('close', 'Cerrar') + '</div>');
  }
  // Página Ventas
  const UNI5 = { 'Green fees': 'Green fees', 'Tienda nueva': 'Tienda', 'Gourmet Experience': 'Gourmet', 'Bonos greenfees': 'Bonos de green fees' }, uniTxt = (k) => UNI5[k] || famTxt(k.toUpperCase());
  function pageSales() {
    leerVentas();
    const per = V.vper || 'hoy', hoy = hoyYmd(), vh = ventasHoy(), va = vh ? null : ventasAyer(), v = vh || va; let B, t, ti, sub = '', fam, sel = null;
    const junta = (L) => { const u = {}; L.forEach((x) => Object.entries(x || {}).forEach(([k, z]) => { u[k] = r2((u[k] || 0) + z); })); return Object.entries(u); };
    const famV = v && v.por_familia ? Object.entries(v.por_familia).filter((x) => typeof x[1] === 'number').map(([k, z]) => [famTxt(k), z]) : [];
    if (per === 'hoy') {
      const fh = va ? ayerYmd() : hoy; B = Array.from({ length: 8 }, (_, i) => { const f = addYmd(fh, i - 7); return [f, f === fh ? (v ? v.total : null) : diaVal('ventas', f)]; });
      sel = V.vsel >= 0 && V.vsel < 8 ? V.vsel : 7; t = B[sel][1]; ti = cap(dayName(B[sel][0])) + (sel === 7 && v ? ', hasta las ' + (va ? cierreHora() : vivoHora()) : ''); fam = sel === 7 ? famV : junta([(VT.dias[B[sel][0]] || {}).u]).map(([k, z]) => [uniTxt(k), z]);
      if (sel === 7 && vh) { const r = VT.sem, c = diaVal('ventas', addYmd(hoy, -7)), w = new Date(hoy + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long' }); sub = r ? 'El ' + w + ' pasado, a esta hora: ' + euro0(r) : c !== null ? 'El ' + w + ' pasado cerró en ' + euro0(c) : ''; }
    } else if (per === 'meses') {
      B = VT.meses.slice(-12).map((x) => { const q = new Date(x.m + '-15T12:00:00'); return [x.m + '-01', x.t, cap(q.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')), x.m.slice(0, 4), cap(q.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })) + (x.entero ? '' : ', hasta el día ' + +x.hasta.slice(8))]; });
      const M = VT.meses.slice(-12); sel = V.vsel >= 0 && V.vsel < B.length ? V.vsel : B.length - 1; t = B.length ? B[sel][1] : null; ti = B.length ? B[sel][4] : 'Por meses'; fam = B.length ? junta([M[sel].u]).map(([k, z]) => [uniTxt(k), z]) : [];
      const p = M[sel - 1]; if (p && M[sel].entero && p.entero && p.t > 0) sub = diftx(Math.round((t / p.t - 1) * 100)) + ' ' + B[sel - 1][4].toLowerCase();
    } else {
      const n = +per.slice(1), p = periodo5('ventas', n); B = p.B; sel = V.vsel >= 0 && V.vsel < n ? V.vsel : null; t = sel === null ? p.t : B[sel][1]; ti = sel === null ? rango5(n) : cap(dayName(B[sel][0]));
      fam = junta((sel === null ? B : [B[sel]]).map((x) => (VT.dias[x[0]] || {}).u)).map(([k, z]) => [uniTxt(k), z]);
      sub = sel !== null ? '' : p.falta && p.t !== null ? (p.falta === 1 ? 'Falta 1 día: no está' : 'Faltan ' + p.falta + ' días: no están') + ' en la suma' : p.dif !== null ? diftx(p.dif) + ' los ' + n + ' días anteriores' : p.t !== null ? 'Todavía no hay ' + n + ' días anteriores completos para comparar' : '';
    }
    fam.sort((a, b) => b[1] - a[1]); const mx = Math.max(...fam.map((x) => x[1]), 1), nada = t === null, car = VT.cargando || VT.ok === null;
    return '<div class="arView vtP"><section class="card vtC"><div class="vtCab"><div><p class="vtN">' + esc(ti) + ' · con IVA</p><p class="vtGr">' + esc(nada ? (car ? 'Cargando…' : ND) : per === 'hoy' ? money(t) : euro0(t)) + '</p>' + (sub ? '<p class="vtS">' + esc(sub) + '</p>' : '') + (sel !== null && per !== 'hoy' && per !== 'meses' ? btn('vsel:-1', 'Ver todo el periodo', 'textbtn') : '') + '</div>' + segments('vper', Object.assign({}, PERS, { meses: 'Meses' }), per) + '</div>' +
      (VT.ok === false ? '<p class="vtN">El histórico de ventas no está disponible ahora. ' + btn('vret', 'Reintentar', 'textbtn') + '</p>' : B.length ? barras5(B, 'ventas', 'vsel', sel) : '') + '</section>' +
      '<div class="vtDos"><section class="card vtC"><h2>Por unidad</h2>' + (fam.length ? fam.map(([k, z]) => '<div class="vtF"><span><strong>' + esc(k) + '</strong><span class="vtR"><i style="width:' + Math.max(0, z / mx * 100).toFixed(1) + '%"></i></span></span><b>' + esc(euro0(z)) + '<small>' + (t > 0 && z >= 0 ? (z / t * 100).toLocaleString('es-ES', { maximumFractionDigits: z / t < .01 ? 1 : 0 }) + ' %' : '') + '</small></b></div>').join('') : '<p class="vtN">' + (car ? 'Cargando…' : 'Sin desglose para estas fechas.') + '</p>') + (fam.some((x) => x[1] < 0) ? '<p class="vtN">Un importe negativo son anulaciones o correcciones registradas en esas fechas.</p>' : '') + '</section>' +
      '<section class="card vtC"><h2>Para leerlo bien</h2><dl class="vtD"><dt>Vendido</dt><dd>Lo que se ve aquí: lo registrado en esas fechas, se use cuando se use.</dd><dt>Prestado</dt><dd>Lo jugado o dado en esas fechas, sin IVA. No sale aquí.</dd><dt>Cobrado</dt><dd>Lo que entra en caja. No sale aquí.</dd></dl>' + btn('p:sales', 'Ver el detalle de hoy' + icon('right', 15), 'textbtn navLink') + '<p class="vtN">Los días cerrados y los meses salen de las cifras de Finanzas, desde noviembre de 2026, que es cuando empieza GolfManager.</p></section></div></div>';
  }

  // ---------- acciones ----------
  function legacyClick(sel) { const b = $(sel); if (b) b.click(); }
  function abrirAsunto(id) { const it = S.items.find((x) => String(x.id) === String(id)); if (it) D.openEditor(it); }
  function act(action, ev) {
    if (!pVisita(action)) { toast('Oculto en modo visitas'); return; }
    const [a, b, c] = action.split(':');
    if (/^(layout5|save5|restore5|show5|move5)$/.test(a)) return cambiarInicio(a, b, c, action);
    switch (a) {
      case 'go': return go(b);
      case 'partes': go('team'); if (window.DPEQUIPO && window.DPEQUIPO.verPartes) window.DPEQUIPO.verPartes(b); return;
      case 'legacy': if (b === 'mfa') { close(); return legacyClick('#btnDosPasos'); } V.agIr = b === 'pReuniones' ? 'reu' : ''; return go(LEG2V[b] || 'home', c);
      case 'close': return close();
      case 'nueva': return nueva(); // P262
      case 'nf': return nfAbre(b, action.slice(4 + b.length));
      case 'nfg': return nfGuarda(b);
      case 'visita': return visita();
      case 'agtab': V.agTab = b; pintado = ''; render(true); main.scrollTop = 0; { const x = pages.querySelector('[data-v6a="agtab:' + b + '"]'); if (x) x.focus({ preventScroll: true }); } return;
      case 'theme': return toggleTheme();
      case 'search': close(); return legacyClick('#v10Buscar');
      // V13.2.1: el botón Asistente abre la conversación para escribir (como #hAsist); el dictado queda en el micrófono del panel.
      case 'ask': close(); return legacyClick($('#hAsist') ? '#hAsist' : '#orb');
      case 'alerts': return avisosPanel();
      case 'prefs': return prefsPanel();
      case 'profile': return profilePanel();
      case 'more': return morePanel();
      case 'personal': return go('personal');
      case 'logout': close(); return legacyClick('#btnSalir');
      case 'part': return partePanel();
      case 'sales': return detalle('sales');
      case 'p': return detalle(b);
      case 'bars': { V.bars = V.bars === false; const sh = layer.querySelector('.k-sheet'), y = sh ? sh.scrollTop : 0; detalle(V.panel7 || 'sales'); const s2 = layer.querySelector('.k-sheet'); if (s2) s2.scrollTop = y; const t = layer.querySelector('[data-v6a="bars"]'); if (t) t.focus({ preventScroll: true }); return; }
      case 'ficha': return abrirFicha(action.slice(6));
      case 'auditcase': return abrirCaso(b);
      case 'sources': return fuentesPanel();
      case 'daily': return dailyPanel();
      case 'cambios': return cambiosPanel();
      case 'acc': { const x = $('#hAcc [data-v9g="' + CSS.escape(b) + '"]'); if (x) x.click(); return; }
      case 'report4': return report4();
      case 'clients4': return clients4();
      case 'mailmio': close(); go('mail'); try { if (D.v10Vista) D.v10Vista('mio'); } catch (e) { /* */ } return;
      case 'mailteam': close(); go('mail'); try { if (D.v10Vista) D.v10Vista('equipo'); } catch (e) { /* */ } return;
      case 'newtask': return go('tasks', 'h-firma');
      case 'task': close(); return abrirAsunto(action.slice(5));
      case 'event': return eventPanel(action.slice(6));
      case 'anular': return anularPanel(action.slice(7)); // P253
      case 'anularsi': return anularYa(action.slice(9));
      case 'staffissue': V.page = 'staff'; go('staff'); V.stateKey = 'issue'; pintado = ''; return render(true);
      case 'shift': V.dayKey = b; V.stateKey = 'all'; pintado = ''; return render(true);
      case 'shiftstate': V.stateKey = V.stateKey === b ? 'all' : b; pintado = ''; return render(true);
      case 'shiftclear': V.stateKey = 'all'; V.dept = 'all'; V.needle = ''; close(); pintado = ''; return render(true);
      case 'dept': V.dept = action.slice(5); pintado = ''; return render(true);
      case 'selectdept': { const m = teamModel(); const opts = ['all'].concat(m ? m.names : AREAS); return panel('Departamento', '<div>' + opts.map((n) => row('changearea:' + n, V.dept === n ? 'check' : 'team', 'blue', n === 'all' ? 'Todo el equipo' : n)).join('') + '</div>'); }
      case 'changearea': V.dept = action.slice(11); close(); pintado = ''; return render(true);
      case 'findp': return panel('Buscar en el equipo', '<input type="search" autocomplete="off" id="v6findp" aria-label="Nombre o puesto" placeholder="Nombre o puesto" value="' + esc(V.needle) + '"><div id="v6findResults">' + staffSearchResults(V.needle) + '</div>', '#v6findp');
      case 'employee': return worker(b, +c);
      case 'askshift': { const k = V.dayKey || (cierreAyer() ? 'ayer' : autoDay()); close(); try { D.openChat(false, { tarjeta: 'turnos', rotulo: 'Turnos de ' + (k === 'manana' ? 'mañana' : k === 'ayer' ? 'ayer' : 'hoy'), dia: k === 'manana' ? addYmd(hoyYmd(), 1) : k === 'ayer' ? ayerYmd() : hoyYmd() }); } catch (e) { legacyClick('#orb'); } return; }
      case 'units': V.unitFilter = b; pintado = ''; return render(true);
      case 'per5': V.per5 = b; pintado = ''; return render(true); // P263
      case 'per5d': return pPer5(b);
      case 'vent': V.vper = b; V.vsel = -1; return go('sales');
      case 'vper': V.vper = b; V.vsel = -1; pintado = ''; return render(true);
      case 'vsel': { const n = +b, f = V.vsel === n ? -1 : n; V.vsel = f; pintado = ''; render(true); const x = pages.querySelector('[data-v6a="vsel:' + n + '"]'); if (x) x.focus({ preventScroll: true }); return; }
      case 'vret': VT.at = 0; VT.ok = null; leerVentas(); pintado = ''; return render(true);
      case 'trend': V.trend = b; V.barIndex = null; pintado = ''; return render(true);
      case 'pick': V.barIndex = +b; pintado = ''; return render(true);
      case 'week': { const d = V.agendaDate || hoyYmd(); V.agendaDate = addYmd(d, 7 * (+b)); pintado = ''; return render(true); }
      case 'mes': { const d = (V.agendaDate || hoyYmd()).slice(0, 7).split('-').map(Number), x = new Date(Date.UTC(d[0], d[1] - 1 + (+b), 1)).toISOString().slice(0, 10), h = hoyYmd(); V.agendaDate = x.slice(0, 7) === h.slice(0, 7) ? h : x; pintado = ''; return render(true); }
      case 'agvista': try { localStorage.setItem('dp13.agenda', b); } catch (e) { /* */ } pintado = ''; return render(true);
      case 'date': V.agendaDate = b; pintado = ''; return render(true);
      default: return /^sup/.test(a) && window.DPSUP ? window.DPSUP.act(action) : undefined;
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
  document.addEventListener('keydown', (e) => { if (V.visita && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // P262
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
  { const pe = $('#pEquipo'); if (pe) obs.observe(pe, { attributes: true, attributeFilter: ['hidden'] }); }
  { const pp = $('#pPeticiones'); if (pp) obs.observe(pp, { attributes: true, attributeFilter: ['hidden'] }); }
  window.addEventListener('pet-cuenta', () => { if (cont) { pintado = ''; render(true); } });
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
  window.DP13 = { ui: { icon, btn, panel, close, toast, badge }, V, render, go, act, prioridades, estadoInicio, teamModel, ventasHoy, fichajesLeidos: () => { const m = teamModel('hoy'); return !m || !m.read ? 0 : m.partial ? 1 : 2; }, hayAyer: () => !!cierreAyer() };
  arrancar();
})();
