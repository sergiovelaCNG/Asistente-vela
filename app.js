// Despacho · app de Sergio Vela. Datos en Supabase (proyecto asistente-vela), solo visibles con su sesión.
// V3 (08/11/2026 · Sr. Vela, P109): cabecera corta + barra de saltos; tres bloques (Ahora · Hoy · Seguimiento); «Hoy» en una sola
// tarjeta (línea del día, baldosas, turnos como franja horaria); negocio plegado; «A tu firma» con dos botones; Libreta como notas.
// P110 (14/11/2026 · Sr. Vela): «jugadores hoy» (baldosa y tarjeta Golf) en vivo desde GolfManager vía D4, con su hora; el Informe
// Diario de la mañana queda como respaldo y la ocupación sigue siendo la del Informe, etiquetada con su hora.
// P111 (14/11/2026 · Sr. Vela): alquileres (buggies, carros eléctricos y manuales) como casilla propia en «Negocio de hoy», y en
// «Hoy en el centro» filas de jugadores de golf y de alquileres con hoy · ya dados · quedan (GolfManager vía D4 V1.6.0).
// V4 (14/11/2026 · Sr. Vela): azul y tarjetas limpias; cinco bloques (Ahora · Lo tuyo · El centro · Equipo · Seguimiento); las salidas
// reservadas en GolfManager a su nombre no son reuniones (una línea plegada, fuera de choques y cifras); el parte marca lo nuevo y dice
// «sin cambios» cuando repite; asunto vacío del buzón con respaldo; aplazar (mañana · lunes · semana · fecha) y «esperando a» en el editor;
// estado tranquilo cuando no hay nada suyo; Personal con vencimientos de 30 días.
// V6 (21/11/2026 · Sr. Vela): tablero de inicio, cuatro pestañas con barra inferior y micrófono, escudo, novedades, modo torneo,
// dato caducado, tendencia de 7 días, Clientes, incidencias dictadas, deshacer y último estado guardado. Lo nuevo va al final, en «V6».
// V4.1 (15/11/2026 · Sr. Vela): de medianoche a la primera lectura del día, «Hoy», «Trabajan hoy» y la ocupación usan el bloque
// «mañana» de la última lectura de GolfManager de ayer, etiquetado «de ayer HH:MM». Lo que no trae ese bloque (ventas de hoy,
// ya dadas) sale «no disponible», nunca 0. El Informe Diario (campo, clientes) sigue esperando a la sincronización de la mañana.
(function () {
  'use strict';
  const CONFIG = {
    url: 'https://ykflueekyeqprolrblap.supabase.co',
    key: 'sb_publishable_6EfiKCg6WZHftOYPKt24zA_wCpRDjBZ',
    // Ordenar al instante vía n8n (OpenAI). Vacío: lo ordena la tarea de cada hora.
    ordenarUrl: '',
  };
  const $ = (s, r) => (r || document).querySelector(s);
  // V3.1 · los desplegables con id recuerdan cómo los dejaste (solo en este navegador).
  const openPref = {};
  document.querySelectorAll('details[id]').forEach((d) => {
    try { const v = localStorage.getItem('dp6.open.' + d.id); if (v === '1') { d.open = true; openPref[d.id] = true; } else if (v === '0') { d.open = false; openPref[d.id] = true; } } catch (e) {}
    d.addEventListener('toggle', () => { if (d.dataset.auto) { delete d.dataset.auto; return; } try { localStorage.setItem('dp6.open.' + d.id, d.open ? '1' : '0'); } catch (e) {} });
  });
  // Abierto por defecto según el dato (p. ej. Equipo cuando hay clientes esperando), salvo que ya lo hayas dejado como quieres.
  function defaultOpen(id, val) { const d = document.getElementById(id); if (!d || openPref[id] || d.open === !!val) return; d.dataset.auto = '1'; d.open = !!val; }
  // La barra de saltos abre el desplegable al que lleva.
  document.addEventListener('click', (ev) => { const a = ev.target.closest('.jumps a'); if (!a) return; const t = document.querySelector(a.getAttribute('href')); const d = t && t.closest('details'); if (d && !d.open) d.open = true; });
  const sb = window.supabase.createClient(CONFIG.url, CONFIG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  const state = { items: [], view: 'cng', events: [], prep: {}, briefing: null, briefingPrev: null, revision: null, libreta: [], solicitudes: [], sync: null, vivoRaw: null, semana: null, editing: null, busy: false, mailItem: null, loaded: false };
  const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const DIAS3 = ['dom','lun','mar','mié','jue','vie','sáb'];
  const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const MES3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const PRIO = { urgente: 0, alta: 1, normal: 2, baja: 3 };
  const CODIGOS = { P: 'propio', F: 'federativo', PO: 'pool', PR: 'privado', PB: 'privado benéfico', A: 'abierto', AB: 'abierto benéfico', B: 'benéfico' };
  const PED = { pedido: 'pedido', confirmado: 'confirmado', enviado: 'en camino', entregado: 'entregado', incidencia: 'incidencia' };
  const KIND = { tarea: 'Para hacer', seguimiento: 'Encargo', hablar: 'Hablar con', idea: 'Idea', vencimiento: 'Vencimiento', pedido: 'Pedido' };
  // P144 (26/11/2026) · los correos no van en el código: las marcas __CORREO_n__ se resuelven con la fila «correos_app» de Supabase
  // (función correos_app, solo para tu usuario). Se guardan en este dispositivo para poder abrir sin red.
  const CORREOS_K = 'dp6.correos';
  let CORREOS = {}; try { CORREOS = JSON.parse(localStorage.getItem(CORREOS_K) || '{}') || {}; } catch (e) { CORREOS = {}; }
  const MARCA_RE = /__CORREO_\d+__/g;
  const correo = (m) => (CORREOS && typeof CORREOS[m] === 'string' ? CORREOS[m] : '');
  // Cada campo guarda su plantilla con la marca (data-c*) y se vuelve a pintar cuando llegan o cambian los correos.
  function aplicarCorreos(root) {
    const pon = (el, k, v) => { if (el.dataset[k] === undefined && /__CORREO_\d+__/.test(v || '')) el.dataset[k] = v; return el.dataset[k]; };
    (root || document).querySelectorAll('option, input').forEach((el) => {
      if (el.tagName === 'OPTION') {
        const v = pon(el, 'cv', el.value); if (v !== undefined) el.value = v.replace(MARCA_RE, (m) => correo(m) || m);
        const t = pon(el, 'ct', el.textContent); if (t !== undefined) el.textContent = t.replace(MARCA_RE, (m) => correo(m) || 'correo del equipo');
      } else {
        const v = pon(el, 'cv', el.getAttribute('value') || ''); if (v !== undefined && (!el.value || /__CORREO_\d+__/.test(el.value) || el.dataset.cvAuto === '1')) { el.value = v.replace(MARCA_RE, (m) => correo(m)); el.dataset.cvAuto = '1'; }
        const ph = pon(el, 'cp', el.placeholder || ''); if (ph !== undefined) el.placeholder = ph.replace(MARCA_RE, (m) => correo(m) || 'nombre@cngolf.es');
      }
    });
  }
  async function cargarCorreos() {
    try {
      const { data, error } = await sb.rpc('correos_app');
      if (error || !data || typeof data !== 'object') return false;
      CORREOS = data; try { localStorage.setItem(CORREOS_K, JSON.stringify(data)); } catch (e) {}
      aplicarCorreos(document); return true;
    } catch (e) { return false; }
  }
  async function esSergio(session) {
    const u = session && session.user; if (!u) return false;
    if (correo('__CORREO_1__') && u.email === correo('__CORREO_1__')) return true;
    try { const { data, error } = await sb.rpc('es_sergio'); return !error && data === true; } catch (e) { return false; }
  }
  aplicarCorreos(document);
  // V6 · incidencia del día: un asunto marcado en `extra`; vive solo en Centro › Incidencias.
  const isInc = (it) => !!(it && it.extra && it.extra.incidencia);

  // ---------- fechas ----------
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function today() { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parseYmd(s) { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null; const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); }
  function daysUntil(s) { const d = parseYmd(s); return d ? Math.round((d - today()) / 86400000) : null; }
  function localDay(iso) { if (!iso) return null; const d = new Date(iso); return isNaN(d) ? null : ymd(d); }
  function hhmm(iso) { const d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  // V4.1: lectura de GolfManager válida para hoy. Si es de ayer y trae el bloque «mañana», ese bloque pasa a ser el de hoy.
  function vivoDelDia(raw) {
    const d = raw && raw.datos; if (!d || d.fecha === ymd(today())) return raw;
    const u = d.unidades; if (d.fecha !== ymd(addDays(today(), -1)) || !u || !u.manana || typeof u.manana !== 'object') return raw;
    const mov = (x, extra) => x && typeof x === 'object' ? Object.assign({}, x, { hoy: x.manana, manana: null }, extra || {}) : x;
    const u2 = Object.assign({}, u, { hoy: u.manana, manana: null, ventas_hoy: null, hoy_hechas: null,
      turnos: mov(u.turnos), torneos_gm: mov(u.torneos_gm), alquileres: mov(u.alquileres, { hoy_hechas: null }) });
    const cmp = d.comparativa && d.comparativa.manana ? { hoy: d.comparativa.manana } : null;
    return Object.assign({}, raw, { datos: Object.assign({}, d, { fecha: ymd(today()), unidades: u2, comparativa: cmp, deAyer: true }) });
  }
  Object.defineProperty(state, 'vivo', { get() { return vivoDelDia(this.vivoRaw); }, set(v) { this.vivoRaw = v; } });
  const horaVivo = (d) => d && d.generado ? (d.deAyer ? 'de ayer ' : '') + hhmm(d.generado) : '';
  function fmtShort(s) { const d = parseYmd(s); return d ? DIAS3[d.getDay()] + ' ' + d.getDate() : ''; }
  function relDate(s) { const n = daysUntil(s); if (n === null) return ''; if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer'; if (n < 0) return 'hace ' + (-n) + ' d'; return fmtShort(s); }
  function ago(iso) { const d = localDay(iso); if (!d) return ''; const n = -daysUntil(d); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' d'; }
  function addRecurrence(s, rec) {
    const d = parseYmd(s) || today();
    if (rec === 'semanal') d.setDate(d.getDate() + 7); else if (rec === 'mensual') d.setMonth(d.getMonth() + 1);
    else if (rec === 'trimestral') d.setMonth(d.getMonth() + 3); else if (rec === 'anual') d.setFullYear(d.getFullYear() + 1); else return null;
    return ymd(d);
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // P218 (V12.8): los enlaces que vienen de datos solo se pintan si empiezan por https:// o mailto:. Lo demás queda en «#».
  const urlOk = (u) => { const s = String(u == null ? '' : u).trim(); return /^(https:\/\/|mailto:)/i.test(s) ? s : '#'; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // ---------- acceso ----------
  function lgStatus(m, err) { const s = $('#lgStatus'); s.textContent = m || ''; s.classList.toggle('err', !!err); }
  $('#lgIn').addEventListener('click', async () => {
    const email = $('#lgEmail').value.trim(), password = $('#lgPass').value;
    if (!email || !password) { lgStatus('Escribe tu correo y tu contraseña.', true); return; }
    lgStatus('Entrando…');
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) lgStatus('No se pudo entrar: revisa el correo y la contraseña.', true);
  });
  // P218 (V12.8): retirado el código de «crear acceso». El alta de usuarios se cierra en Supabase.
  $('#btnSalir').addEventListener('click', async () => { await sb.auth.signOut(); });

  // ---------- cabecera y pestañas ----------
  function header() {
    const t = new Date();
    $('#dateLine').textContent = DIAS3[t.getDay()] + ' ' + t.getDate() + ' ' + MES3[t.getMonth()] + ' · ' + pad(t.getHours()) + ':' + pad(t.getMinutes());
    const h = t.getHours();
    $('#greet').innerHTML = (h < 13 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches') + ', Sergio';
  }
  try { const v = localStorage.getItem('dp.view'); if (v === 'personal' || v === 'cng') state.view = v; } catch (e) {}
  function applyView() {
    $('#tabCng').setAttribute('aria-selected', String(state.view === 'cng'));
    $('#tabPer').setAttribute('aria-selected', String(state.view === 'personal'));
    $('#cng').hidden = state.view !== 'cng'; $('#per').hidden = state.view !== 'personal';
    // V4: la barra de saltos y la frescura del equipo son de la vista CNG.
    const j = $('.jumps'); if (j) j.hidden = state.view !== 'cng'; const f = $('#fresh'); if (f) f.hidden = state.view !== 'cng'; applyTab();
  }
  $('#tabCng').addEventListener('click', () => { state.view = 'cng'; try { localStorage.setItem('dp.view', 'cng'); } catch (e) {} applyView(); });
  $('#tabPer').addEventListener('click', () => { state.view = 'personal'; try { localStorage.setItem('dp.view', 'personal'); } catch (e) {} applyView(); });
  applyView();

  // ---------- clasificación ----------
  const open = (it) => it.estado !== 'hecho' && it.estado !== 'cancelado';
  const cng = () => state.items.filter((it) => (it.ambito || 'cng') === 'cng');
  const per = () => state.items.filter((it) => it.ambito === 'personal');
  function blocker(it) { if (!it || !it.bloqueado_por) return null; const b = state.items.find((x) => x.id === it.bloqueado_por); return b && open(b) ? b : null; }
  function snoozed(it) { return it.pospuesto_hasta && daysUntil(it.pospuesto_hasta) > 0; }
  function urgency(it) {
    const n = daysUntil(it.fecha_limite);
    let s = (PRIO[it.prioridad] ?? 2) * 10;
    if (n !== null) s += n <= 0 ? -25 : n <= 3 ? -12 : n <= 7 ? -4 : 0;
    if (it.novedad) s -= 2;
    if (it.recomendacion) s -= 6;
    if (it.origen === 'informe' || it.origen === 'gmail') s -= 3;
    return s;
  }
  function firmaList() {
    return cng().filter((it) => open(it) && (it.tipo === 'tarea' || !it.tipo) && !blocker(it) && !snoozed(it) && !isInc(it))
      .filter((it) => it.prioridad === 'urgente' || it.prioridad === 'alta' || (daysUntil(it.fecha_limite) !== null && daysUntil(it.fecha_limite) <= 1))
      .sort((a, b) => urgency(a) - urgency(b)); // P247: sin recorte a 3; el total que se enseña es el real
  }
  // P88 (31/10/2026 · Sr. Vela): encargos con el plazo vencido (2 días laborables por defecto) suben a «A tu firma». Solo aviso:
  // nunca se prepara un recordatorio sin que Sergio pulse «Recordar».
  // P247 (30/12/2026 · Sr. Vela): el agente de correo abre un asunto por hilo con plazo automático de 2 días. Solo sube a decisiones si el turno
  // es de Sergio; los que esperan al equipo, al cliente o a nadie siguen en Asuntos y en Correo. Sin recorte a 3: al cerrar uno ya no sale otro escondido.
  const noEsMio = (it) => it.origen === 'agente_correo' && !!it.turno && it.turno !== 'sergio' && !it.pospuesto_hasta && !!(it.extra && it.extra.plazo_auto); // lo que él aplazó o fechó a mano sí vuelve
  // Los correos con datos protegidos llevan todos el mismo título a propósito: se distinguen por el día y la hora de entrada.
  function tituloDe(it) {
    const t = String(it.titulo || ''); if (!/^Correo con datos protegidos/.test(t) || !it.created_at) return t;
    return t + ' · entró el ' + fmtShort(localDay(it.created_at)) + ' a las ' + hhmm(it.created_at);
  }
  function vencidosEnc() {
    return cng().filter((it) => open(it) && it.tipo === 'seguimiento' && !noEsMio(it) && !snoozed(it) && daysUntil(it.fecha_limite) !== null && daysUntil(it.fecha_limite) <= 0)
      .sort((a, b) => String(a.fecha_limite).localeCompare(String(b.fecha_limite)));
  }
  function pendingRequest(it) { return state.solicitudes.find((s) => s.asunto_id === it.id && s.estado === 'pendiente'); }
  function chipsFor(it) {
    const c = []; const n = daysUntil(it.fecha_limite);
    if (n !== null) c.push('<span class="chip ' + (n <= 0 ? 'crit' : n <= 3 ? 'flag' : '') + '">' + (n < 0 ? 'vencido ' + relDate(it.fecha_limite) : 'plazo ' + relDate(it.fecha_limite)) + '</span>');
    if (it.prioridad === 'urgente' && !(n !== null && n <= 0)) c.push('<span class="chip crit">urgente</span>');
    if (it.persona) c.push('<span class="chip">' + esc(it.persona) + '</span>');
    if (it.origen === 'informe') c.push('<span class="chip">informe</span>');
    return c.join('');
  }

  // ---------- render ----------
  function renderParte() {
    const el = $('#parte'); const b = state.briefing;
    if (!b || !b.texto) return;
    const lines = String(b.texto).split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const at = b.at ? (localDay(b.at) === ymd(today()) ? 'hoy ' : DIAS[new Date(b.at).getDay()] + ' ') + hhmm(b.at) : '';
    // V2.2 (22/10/2026): el parte se escribe cada 3 h; lo que se ha cerrado después se enseña debajo para que no lo contradiga.
    const desde = b.at ? new Date(b.at).getTime() : 0;
    const cerrados = cng().filter((it) => it.estado === 'hecho' && it.hecho_at && new Date(it.hecho_at).getTime() > desde && it.tipo !== 'idea')
      .sort((x, y) => String(y.hecho_at).localeCompare(String(x.hecho_at)));
    const despues = cerrados.length ? '<div class="since"><b>Resuelto después de escribirlo</b><ul>' + cerrados.slice(0, 4).map((it) =>
      '<li>' + esc(it.titulo) + ' <span class="muted">· ' + (it.extra && it.extra.auto_cierre ? 'se cerró solo' : 'lo cerraste tú') + ' a las ' + hhmm(it.hecho_at) + '</span></li>').join('') +
      (cerrados.length > 4 ? '<li class="muted">y ' + (cerrados.length - 4) + ' más en «Hecho»</li>' : '') + '</ul></div>' : '';
    const pal = (s) => new Set(norm(s).replace(/[^a-z0-9& ]/g, ' ').split(/\s+/).filter((w) => w.length >= 5));
    const cerradoEn = (l) => { const w = pal(l); return cerrados.some((it) => { let n = 0; pal(it.titulo).forEach((x) => { if (w.has(x)) n++; }); return n >= 2; }); };
    // V4: frente al parte anterior, lo nuevo lleva un punto; si repite entero, se dice «sin cambios desde las HH:MM».
    const prev = state.briefingPrev && state.briefingPrev.texto ? new Set(String(state.briefingPrev.texto).split(/\n+/).map((s) => s.trim()).filter(Boolean)) : null;
    const nuevas = prev ? lines.filter((l) => !prev.has(l)) : lines;
    const sinCambios = prev && !nuevas.length && state.briefingPrev.at;
    const cls = (l) => [cerrados.length && cerradoEn(l) ? 'done' : '', prev && nuevas.length && nuevas.length < lines.length && !prev.has(l) ? 'new' : ''].filter(Boolean).join(' ');
    el.innerHTML = lines.map((l) => { const c = cls(l); return '<p' + (c ? ' class="' + c + '"' : '') + '>' + esc(l) + '</p>'; }).join('') + despues + calmHtml() +
      (at ? '<span class="when">Resumen de ' + esc(at) + (sinCambios ? ' · sin cambios desde las ' + hhmm(state.briefingPrev.at) : nuevas.length && nuevas.length < lines.length ? ' · «nuevo» es lo que no estaba en el resumen anterior' : '') + (cerrados.length ? ' · lo tachado ya está resuelto' : '') + '</span>' : '');
  }
  // V4 · estado tranquilo: si no hay nada suyo (firma, tareas, encargos), una sola línea en vez de secciones vacías.
  function calmHtml() {
    if (!state.loaded) return '';
    const mios = cng().filter((it) => open(it) && it.tipo !== 'idea' && it.tipo !== 'hablar' && !snoozed(it));
    if (mios.length) return '';
    const r = state.revision; const eq = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo.length : null;
    const man = ymd(addDays(today(), 1)); const evm = eventsOn(man).filter((e) => !isReserva(e) && !isRecordatorio(e));
    const tor = evm.filter(isTorneo); const reu = evm.filter(isReunion);
    const manana = tor.length ? 'torneo ' + torneoName(tor[0]).nombre : reu.length ? reu.length + (reu.length === 1 ? ' reunión' : ' reuniones') : 'sin agenda';
    return '<p class="calm">Nada tuyo pendiente' + (eq === null ? '' : ' · ' + eq + (eq === 1 ? ' cliente esperando al equipo' : ' clientes esperando al equipo')) + ' · mañana ' + esc(manana) + '</p>';
  }
  function encargoCard(it, i) {
    const n = daysUntil(it.fecha_limite); const pr = pendingRequest(it);
    const enc = it.extra && it.extra.encargo; const pasado = enc && enc.at ? localDay(enc.at) : localDay(it.created_at);
    const quien = it.persona || (enc && enc.nombre) || 'el equipo';
    const cuando = n === 0 ? 'vence hoy' : 'vencido ' + relDate(it.fecha_limite);
    return '<article class="firma urg enc' + (state.openMore && state.openMore.has(it.id) ? ' open' : '') + '" data-id="' + esc(it.id) + '">' +
      '<div class="fhead"><span class="fnum">' + (i + 1) + '</span><h3>' + esc(tituloDe(it)) + '</h3>' +
      '<p class="why">Encargo a <b>' + esc(quien) + '</b>' + (pasado ? ' desde el ' + esc(fmtShort(pasado)) : '') + ': ' + esc(cuando) + ' y sin respuesta del equipo.</p>' +
      '<div class="chips"><span class="chip crit">encargo ' + esc(cuando) + '</span><span class="chip">' + esc(quien) + '</span></div></div>' +
      (it.novedad ? '<p class="nov"><b>Último</b>' + esc(it.novedad) + '</p>' : '') +
      (pr ? '<p class="pend">Recordatorio pedido a las ' + hhmm(pr.at) + ': estará en tus borradores de Gmail en breve.</p>' : '') +
      '<div class="acts">' + (pr ? '<button class="btn go" data-action="done">Hecho</button>' : '<button class="btn go" data-action="nudge">Recordar</button><button class="btn" data-action="done">Hecho</button>') +
      '<button class="btn ghost" data-action="more">' + (state.openMore && state.openMore.has(it.id) ? 'Menos' : 'Más') + '</button></div>' +
      '<div class="more">' + (it.enlace ? '<a class="mini" href="' + esc(urlOk(it.enlace)) + '" target="_blank" rel="noopener">Abrir hilo</a>' : '') +
      '<button class="mini" data-action="later">Aplazar</button><button class="mini" data-action="edit">Editar</button></div></article>';
  }
  function renderFirma() {
    const list = firmaList(); const venc = vencidosEnc();
    $('#firmaN').textContent = list.length || venc.length ? 'por urgencia' : '';
    const encHtml = venc.map((it, j) => encargoCard(it, list.length + j)).join('');
    $('#firma').innerHTML = (list.length ? list.map((it, i) => {
      const n = daysUntil(it.fecha_limite); const urg = it.prioridad === 'urgente' || (n !== null && n <= 0);
      const pr = pendingRequest(it);
      return '<article class="firma' + (urg ? ' urg' : '') + (state.openMore && state.openMore.has(it.id) ? ' open' : '') + '" data-id="' + esc(it.id) + '">' +
        '<div class="fhead"><span class="fnum">' + (i + 1) + '</span><h3>' + esc(it.titulo) + '</h3>' +
        (it.detalle ? '<p class="why">' + esc(it.detalle) + '</p>' : '') + '<div class="chips">' + chipsFor(it) + '</div></div>' +
        (it.novedad ? '<p class="nov"><b>Novedad</b>' + esc(it.novedad) + '</p>' : '') +
        (it.recomendacion ? '<p class="reco"><b>Recomiendo</b>' + esc(it.recomendacion) + '</p>' : '') +
        (pr ? '<p class="pend">' + (pr.tipo === 'reenvio' ? 'Reenvío a ' + esc(pr.para_nombre || pr.para || 'info@') + ' pedido a las ' : 'Borrador pedido a las ') + hhmm(pr.at) + (pr.tipo === 'reenvio' ? ': sale en breve.</p>' : ': estará en tus borradores de Gmail en breve.</p>') : '') +
        // V3: dos acciones a la vista (Hecho y Más); el resto se despliega. P108: nada se envía solo.
        '<div class="acts"><button class="btn go" data-action="done">Hecho</button><button class="btn ghost" data-action="more">' + (state.openMore && state.openMore.has(it.id) ? 'Menos' : 'Más') + '</button></div>' +
        '<div class="more">' + (pr ? '' : '<button class="mini" data-action="mail">Pedir borrador</button>' + (it.enlace ? '<button class="mini" data-action="fwd">Pasar al equipo</button>' : '')) +
        (it.enlace ? '<a class="mini" href="' + esc(urlOk(it.enlace)) + '" target="_blank" rel="noopener">Abrir hilo</a>' : '') +
        '<button class="mini" data-action="later">Aplazar</button><button class="mini" data-action="edit">Editar</button></div></article>';
    }).join('') : '') + encHtml || '<p class="empty-s">Nada urgente que firmar. Lo demás está en «Tus tareas».</p>';
    const fallos = state.solicitudes.filter((s) => s.estado === 'error');
    if (fallos.length) $('#firma').innerHTML = fallos.map((s) => { const it = state.items.find((x) => x.id === s.asunto_id); return '<p class="pend">No pude preparar el ' + (s.tipo === 'reenvio' ? 'reenvío' : 'borrador') + (it ? ' de «' + esc(it.titulo) + '»' : s.enlace ? ' del correo de «Equipo»' : '') + ': ' + esc(s.resultado || 'error') + '</p>'; }).join('') + $('#firma').innerHTML;
  }
  // Agenda: copia del calendario que mantienen las tareas automáticas.
  const isTorneo = (e) => !!e.torneo;
  // P108 (08/11/2026 · Sr. Vela): un recordatorio dictado («recuérdame X a las 12») se pone en el calendario como evento corto «⏰ X»;
  // en la app no cuenta como reunión y se enseña como aviso.
  const isRecordatorio = (e) => /^\u23f0/.test(String(e.titulo || ''));
  // V4: salidas que Sergio reserva en GolfManager a su nombre (el calendario las recibe como «SERGIO VELA TORRES - GF … - Tee 1»):
  // no son reuniones. Van en una sola línea y no cuentan en choques, cifras ni «reuniones vistas».
  const isReserva = (e) => /^SERGIO VELA TORRES\s*-/i.test(String(e.titulo || '')) || /\s-\s*Tee\s*\d+\s*$/i.test(String(e.titulo || ''));
  const isReunion = (e) => !e.todo_el_dia && !isTorneo(e) && !isRecordatorio(e) && !isReserva(e);
  function eventsOn(day) { return state.events.filter((e) => e.dia <= day && day <= (e.dia_fin || e.dia)); }
  function torneoName(e) { const s = String(e.titulo || '').trim(); const m = s.match(/^(PO|PR|PB|AB|A|B|F|P)\s+(.+)$/); return m ? { codigo: m[1], nombre: nice(m[2]) } : { codigo: null, nombre: nice(s) }; }
  function timeRange(e) {
    if (e.todo_el_dia) { const a = e.dia, b = e.dia_fin || e.dia; return a === b ? 'todo el día' : parseYmd(a).getDate() + '–' + parseYmd(b).getDate() + ' ' + MES3[parseYmd(b).getMonth()]; }
    return hhmm(e.inicio) + (e.fin ? '–' + hhmm(e.fin) : '');
  }
  function clashes(evs) {
    // V3: los choques se miran solo entre reuniones; un torneo o un recordatorio ⏰ no «se pisa» con nada.
    const timed = evs.filter((e) => !e.todo_el_dia && e.inicio && e.fin && e.mi_respuesta !== 'declined' && !isTorneo(e) && !isRecordatorio(e) && !isReserva(e)); const set = new Set();
    for (let i = 0; i < timed.length; i++) for (let j = i + 1; j < timed.length; j++) {
      const a = timed[i], b = timed[j];
      if (new Date(a.inicio) < new Date(b.fin) && new Date(b.inicio) < new Date(a.fin)) { set.add(a.id); set.add(b.id); }
    }
    return set;
  }
  function hablarFor(e) {
    const att = (e.asistentes || []).map((a) => norm((a.nombre || '') + ' ' + String(a.email || '').split('@')[0].replace(/[._]/g, ' ')));
    if (!att.length) return [];
    return cng().filter((it) => open(it) && it.tipo === 'hablar' && it.persona).filter((it) => { const first = norm(it.persona).split(/\s+/)[0]; return first.length > 2 && att.some((a) => a.split(/\s+/).includes(first)); });
  }
  function agendaDays() {
    const days = []; const now = new Date();
    for (let i = 0; i < 10 && days.length < 3; i++) {
      const d = addDays(today(), i), ds = ymd(d);
      let evs = eventsOn(ds);
      if (i === 0) evs = evs.filter((e) => e.todo_el_dia || !e.fin || new Date(e.fin) > now);
      if (evs.length) days.push({ d, ds, evs });
    }
    return days;
  }
  // V3 · «Hoy» en una tarjeta: línea del día (todos los eventos de hoy, también los pasados, tachados), baldosas y turnos.
  // Los días siguientes van debajo, compactos. Recordatorios «⏰» (P108) se enseñan como aviso, no como reunión.
  function evKind(e) { return isTorneo(e) ? { cls: 'tor', txt: 'torneo' } : isRecordatorio(e) ? { cls: 'rec', txt: 'aviso' } : e.todo_el_dia ? { cls: 'dia', txt: 'todo el día' } : { cls: '', txt: 'reunión' }; }
  function evName(e) {
    if (isTorneo(e)) { const tn = torneoName(e); return (tn.codigo ? tn.codigo + ' · ' : '') + tn.nombre; }
    if (isRecordatorio(e)) return String(e.titulo).replace(/^⏰\s*/, '');
    return e.titulo || '(sin título)';
  }
  function renderAgenda() {
    const now = new Date(); const hoy = ymd(today());
    const todos = eventsOn(hoy).slice().sort((a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio));
    const reservas = todos.filter(isReserva); const evs = todos.filter((e) => !isReserva(e));
    const cl = clashes(evs);
    const reun = evs.filter(isReunion);
    const tor = evs.filter(isTorneo);
    const sub = [];
    reun.slice(0, 2).forEach((e) => sub.push(hhmm(e.inicio) + ' ' + String(e.titulo || '').slice(0, 28)));
    if (reun.length > 2) sub.push('+' + (reun.length - 2));
    if (tor.length) { const tc = torneoName(tor[0]); sub.push('torneo' + (tc.codigo ? ' ' + tc.codigo : '')); }
    const hs = $('#hoySub'); if (hs) hs.textContent = sub.join(' · ');
    const tl = $('#tl');
    if (tl) {
      tl.innerHTML = evs.length ? evs.map((e) => {
        const k = evKind(e); const fin = e.fin ? new Date(e.fin) : null; const ini = e.inicio ? new Date(e.inicio) : null;
        const past = !e.todo_el_dia && fin && fin <= now; const cur = !e.todo_el_dia && ini && fin && ini <= now && now < fin;
        const att = (e.asistentes || []).filter((a) => a.email !== correo('__CORREO_1__')).map((a) => (a.nombre || String(a.email || '').split('@')[0]).split(' ')[0]).filter(Boolean);
        const name = evName(e);
        const link = e.enlace ? '<a href="' + esc(urlOk(e.enlace)) + '" target="_blank" rel="noopener">' + esc(name) + '</a>' : esc(name);
        const lines = [];
        if (cl.has(e.id)) lines.push('<p class="p warn"><b>Choque</b>se pisa con otra reunión</p>');
        if (e.mi_respuesta === 'needsAction') lines.push('<p class="p warn"><b>Sin responder</b>no has contestado a la convocatoria</p>');
        const pr = state.prep[e.id]; if (pr && pr.texto) lines.push('<p class="p"><b>Prepara</b>' + esc(pr.texto) + '</p>');
        const hb = isTorneo(e) || isRecordatorio(e) ? [] : hablarFor(e); if (hb.length) lines.push('<p class="p"><b>Saca</b>' + esc(hb.map((h) => h.titulo).join(' · ')) + '</p>');
        return '<div class="ev' + (past ? ' past' : cur ? ' now' : '') + '"><span class="t">' + esc(e.todo_el_dia ? 'día' : hhmm(e.inicio)) + '</span><span class="s">' + link +
          (att.length && !isTorneo(e) && !isRecordatorio(e) ? '<small>con ' + esc(att.slice(0, 4).join(', ')) + (att.length > 4 ? ' y ' + (att.length - 4) + ' más' : '') + '</small>' : '') + '</span>' +
          '<span class="k ' + k.cls + '">' + k.txt + '</span>' + lines.join('') + '</div>';
      }).join('') : '<div class="ev"><span class="t">—</span><span class="s muted">' + (state.loaded ? 'Sin reuniones ni torneos hoy.' : 'Cargando la agenda…') + '</span><span></span></div>';
      // V4: las salidas reservadas a su nombre, en una línea (horas, con ×n si se repiten), sin tachar ni contar.
      if (reservas.length) {
        const horas = {}; reservas.forEach((e) => { const h = e.inicio ? hhmm(e.inicio) : '—'; horas[h] = (horas[h] || 0) + 1; });
        const txt = Object.keys(horas).sort().map((h) => h + (horas[h] > 1 ? ' ×' + horas[h] : '')).join(' · ');
        tl.innerHTML += '<div class="ev res"><span class="t">' + reservas.length + '</span><span class="s">' + (reservas.length === 1 ? 'salida reservada a tu nombre' : 'salidas reservadas a tu nombre') + '<small>' + esc(txt) + ' · GolfManager</small></span><span class="k res">reservas</span></div>';
      }
    }
    // Próximos días (hasta 3 con eventos, sin hoy)
    const el = $('#agenda'); if (!el) return;
    const days = []; for (let i = 1; i < 10 && days.length < 3; i++) { const d = addDays(today(), i), ds = ymd(d); const ev = eventsOn(ds).filter((e) => !isReserva(e)); if (ev.length) days.push({ d, ds, evs: ev }); }
    const dp = $('#dProx'); if (dp) dp.hidden = !days.length;
    const ps = $('#proxS'); if (ps && days.length) { const f = days[0]; const fe = f.evs.slice().sort((a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio))[0];
      ps.textContent = (f.ds === ymd(addDays(today(), 1)) ? 'mañana' : fmtShort(f.ds)) + ' · ' + (fe.todo_el_dia ? '' : hhmm(fe.inicio) + ' ') + evName(fe) + (f.evs.length > 1 ? ' · +' + (f.evs.length - 1) : '') + (days.length > 1 ? ' · ' + (days.length - 1) + (days.length === 2 ? ' día más' : ' días más') : ''); }
    el.innerHTML = days.length ? '<div class="day"><div class="dayh"><h3>Próximos días</h3></div>' + days.map(({ d, ds, evs: dv }) => {
      dv.sort((a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio));
      const title = (ds === ymd(addDays(today(), 1)) ? 'Mañana · ' : '') + DIAS[d.getDay()].replace(/^./, (c) => c.toUpperCase()) + ' ' + d.getDate();
      return '<div class="nd"><h4>' + esc(title) + '</h4>' + dv.map((e) => { const k = evKind(e); const pr = state.prep[e.id];
        return '<div class="ev"><span class="t">' + esc(timeRange(e)) + '</span><span class="s">' + esc(evName(e)) + (pr && pr.texto ? '<small>' + esc(pr.texto) + '</small>' : '') + '</span><span class="k ' + k.cls + '">' + k.txt + '</span></div>'; }).join('') + '</div>';
    }).join('') + '</div>' : '';
  }
  // P144 (26/11/2026 · Sr. Vela: «si yo reenvío un correo al equipo… debería aparecer… y luego si lo han contestado o no»).
  // Los reenvíos llegan de n8n D2 → despacho-equipo como encargos con extra.encargo.via = 'gmail' y su estado. Fichas con recuento
  // que filtran (sin respuesta · bloqueado abiertos; contestado · resuelto sin correo · cerrado, los cerrados solos de 7 días)
  // y filtro por área y por destinatario. Sin filtros, la lista es la de siempre.
  const DEL_EST = [['sin_respuesta', 'Sin respuesta'], ['bloqueado', 'Bloqueado'], ['contestado', 'Contestado'], ['resuelto_sin_correo', 'Resuelto sin correo'], ['cerrado', 'Cerrado']];
  const DEL_ABIERTO = { sin_respuesta: 1, bloqueado: 1 };
  state.delFx = state.delFx || { est: '', area: '', para: '' };
  const encOf = (it) => (it && it.extra && it.extra.encargo) || null;
  function delEstado(it) {
    const e = encOf(it) || {};
    if (open(it)) return e.estado === 'bloqueado' ? 'bloqueado' : 'sin_respuesta';
    if (it.estado !== 'hecho' || !(it.extra && it.extra.auto_cierre)) return '';
    return e.estado === 'resuelto_sin_correo' || e.estado === 'cerrado' ? e.estado : 'contestado';
  }
  const delArea = (it) => { const e = encOf(it) || {}; return String(e.area || e.bandeja || '').trim() || 'Sin área'; };
  const delPara = (it) => { const e = encOf(it) || {}; return String(e.nombre || it.persona || '').trim() || 'Sin asignar'; };
  function delUniverso() {
    const desde = ymd(addDays(today(), -7));
    return cng().filter((it) => it.tipo === 'seguimiento' && (open(it) || (delEstado(it) && localDay(it.hecho_at || it.updated_at) >= desde)));
  }
  function delFxHtml(uni) {
    const fx = state.delFx;
    const base = uni.filter((it) => (!fx.area || delArea(it) === fx.area) && (!fx.para || delPara(it) === fx.para));
    const n = {}; base.forEach((it) => { const s = delEstado(it); n[s] = (n[s] || 0) + 1; });
    const fichas = DEL_EST.filter(([k]) => n[k] || fx.est === k || k === 'sin_respuesta' || k === 'contestado')
      .map(([k, t]) => '<button type="button" class="dfx' + (DEL_ABIERTO[k] ? ' ab' : '') + (k === 'bloqueado' && n[k] ? ' bl' : '') + '" data-fx="est" data-v="' + k + '" aria-pressed="' + (fx.est === k) + '">' + esc(t) + ' <b>' + (n[k] || 0) + '</b></button>').join('');
    const sel = (campo, fn, todos) => {
      const vals = [...new Set(uni.map(fn))].sort((a, b) => a.localeCompare(b, 'es'));
      if (vals.length < 2 && !fx[campo]) return '';
      return '<select class="dsel" data-fx="' + campo + '" aria-label="' + todos + '"><option value="">' + todos + '</option>' + vals.map((v) => '<option value="' + esc(v) + '"' + (fx[campo] === v ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>';
    };
    const filtros = sel('area', delArea, 'Todas las áreas') + sel('para', delPara, 'Todos los destinatarios');
    const quitar = fx.est || fx.area || fx.para ? '<button type="button" class="mini" data-fx="limpiar">Quitar filtros</button>' : '';
    return '<div class="delfx"><div class="dfxs">' + fichas + '</div>' + (filtros || quitar ? '<div class="dsels">' + filtros + quitar + '</div>' : '') + '</div>';
  }
  function delResueltoHtml(it) {
    const ac = (it.extra && it.extra.auto_cierre) || {}; const e = encOf(it) || {};
    const st = { contestado: 'contestado', resuelto_sin_correo: 'sin correo', cerrado: 'cerrado' }[delEstado(it)] || 'resuelto';
    return '<div class="del res" data-id="' + esc(it.id) + '"><span class="okm" aria-hidden="true">✓</span>' +
      '<div><span class="who">' + esc(delPara(it)) + (e.area ? ' · ' + esc(e.area) : '') + '</span><p class="what">' + esc(it.titulo) + '</p>' +
      (ac.motivo ? '<p class="note">' + esc(ac.motivo.charAt(0).toUpperCase() + ac.motivo.slice(1)) + '.</p>' : '') + '</div>' +
      '<span class="state done">' + esc(st) + ' · ' + esc(ago(it.hecho_at || it.updated_at)) + '</span>' +
      '<div class="acts">' + (it.enlace ? '<a class="mini" href="' + esc(urlOk(it.enlace)) + '" target="_blank" rel="noopener">Correo</a>' : '') +
      '<button class="mini" data-action="reopen">Reabrir</button></div></div>';
  }
  function renderDelegado() {
    const fx = state.delFx; const uni = delUniverso(); const fxHtml = delFxHtml(uni);
    const filtra = (it) => (!fx.area || delArea(it) === fx.area) && (!fx.para || delPara(it) === fx.para);
    if (fx.est && !DEL_ABIERTO[fx.est]) {
      const res = uni.filter((it) => !open(it) && delEstado(it) === fx.est && filtra(it))
        .sort((a, b) => String(b.hecho_at || b.updated_at).localeCompare(String(a.hecho_at || a.updated_at)));
      $('#delN').textContent = plural(res.length, 'resuelto', 'resueltos') + ' en 7 días';
      defaultOpen('dDel', true);
      $('#delegado').innerHTML = fxHtml + (res.length ? res.map(delResueltoHtml).join('') : '<p class="empty-s">Nada en los últimos 7 días con este filtro.</p>');
      return;
    }
    const enF = new Set(vencidosEnc().map((x) => x.id));
    const conFx = !!(fx.est || fx.area || fx.para);
    const list = cng().filter((it) => open(it) && (it.tipo === 'seguimiento' || it.tipo === 'pedido') && (conFx || !enF.has(it.id)))
      .filter((it) => !conFx || (it.tipo === 'seguimiento' && filtra(it) && (!fx.est || delEstado(it) === fx.est))).sort((a, b) => urgency(a) - urgency(b));
    const venc = list.filter((it) => it.tipo !== 'pedido' && daysUntil(it.fecha_limite) !== null && daysUntil(it.fecha_limite) <= 0).length; const ped = list.filter((it) => it.tipo === 'pedido').length;
    $('#delN').textContent = list.length ? [(list.length - ped) + (list.length - ped === 1 ? ' encargo' : ' encargos'), venc ? venc + (venc === 1 ? ' vencido' : ' vencidos') : '', ped ? ped + (ped === 1 ? ' pedido' : ' pedidos') : '', !conFx && enF.size ? enF.size + ' más en «A tu firma»' : ''].filter(Boolean).join(' · ') : enF.size ? plural(enF.size, 'encargo vencido', 'encargos vencidos') + ', en «A tu firma»' : 'no esperas nada de nadie';
    defaultOpen('dDel', list.length > 0 || conFx);
    $('#delegado').innerHTML = fxHtml + (list.length ? list.map((it) => {
      const enc = encOf(it);
      const who = it.tipo === 'pedido' ? (it.proveedor || 'Proveedor') + (it.persona ? ' · ' + it.persona : '') : delPara(it) + (enc && enc.area ? ' · ' + enc.area : '') + (enc && enc.via === 'gmail' ? ' · reenviado' : '');
      // P88: el plazo del encargo se lee como plazo («vence hoy», «vencido hace 2 d»), no como «para hace 2 d».
      const nd = daysUntil(it.fecha_limite);
      const st = it.tipo === 'pedido' ? (PED[it.pedido_estado] || 'pedido') + (it.pedido_estado_at ? ' · ' + ago(it.pedido_estado_at) : '')
        : (delEstado(it) === 'bloqueado' ? 'bloqueado · ' : '') + (nd === null ? 'desde ' + ago(it.created_at) : nd < 0 ? 'vencido ' + relDate(it.fecha_limite) : nd === 0 ? 'vence hoy' : 'plazo ' + relDate(it.fecha_limite));
      const pr = pendingRequest(it);
      return '<div class="del" data-id="' + esc(it.id) + '"><button class="tick" data-action="done" aria-label="Marcar como resuelto"></button>' +
        '<div><span class="who">' + esc(who) + '</span><p class="what">' + esc(tituloDe(it)) + '</p>' +
        (it.novedad ? '<p class="note">' + esc(it.novedad) + '</p>' : it.detalle ? '<p class="note">' + esc(it.detalle) + '</p>' : '') +
        (pr ? '<p class="pend">Recordatorio pedido: estará en tus borradores de Gmail en breve.</p>' : '') + '</div>' +
        '<span class="state' + (it.pedido_estado === 'entregado' ? ' done' : it.tipo !== 'pedido' && nd !== null && nd <= 0 ? ' late' : '') + '">' + esc(st) + '</span>' +
        '<div class="acts">' + (it.tipo !== 'pedido' && !pr ? '<button class="mini" data-action="nudge">Recordar</button>' : '') +
          (it.tracking ? '<a class="mini" href="' + esc(urlOk(it.tracking)) + '" target="_blank" rel="noopener">Seguimiento</a>' : '') +
          (it.enlace ? '<a class="mini" href="' + esc(urlOk(it.enlace)) + '" target="_blank" rel="noopener">Correo</a>' : '') +
          '<button class="mini" data-action="edit">Editar</button></div></div>';
    }).join('') : conFx ? '<p class="empty-s">Nada abierto con este filtro.</p>' : '<p class="empty-s">No esperas nada de nadie. Si sueltas «encargar a…» o reenvías un correo al equipo, aparecerá aquí.</p>');
  }
  // P144 · fichas y filtros de Delegado (no llevan data-id: no pasan por el manejador general)
  function delFxSet(campo, v) { if (campo === 'limpiar') state.delFx = { est: '', area: '', para: '' }; else state.delFx[campo] = state.delFx[campo] === v && campo === 'est' ? '' : v; renderDelegado(); }
  $('#delegado').addEventListener('click', (e) => { const b = e.target.closest('button[data-fx]'); if (b) delFxSet(b.dataset.fx, b.dataset.v || ''); });
  $('#delegado').addEventListener('change', (e) => { const s = e.target.closest('select[data-fx]'); if (s) delFxSet(s.dataset.fx, s.value); });
  function renderRadar() {
    const rows = []; const hoy = ymd(today()), fin = ymd(addDays(today(), 14)); const seen = {};
    state.events.filter(isTorneo).forEach((e) => {
      const a = e.dia, b = e.dia_fin || e.dia; if (b < hoy || a > fin) return;
      const key = a + e.titulo; if (seen[key]) return; seen[key] = 1;
      const tn = torneoName(e);
      rows.push({ d: a, label: a === b ? fmtShort(a) : parseYmd(a).getDate() + '–' + parseYmd(b).getDate() + ' ' + MES3[parseYmd(b).getMonth()], n: (tn.codigo ? tn.codigo + ' · ' : '') + tn.nombre, k: CODIGOS[tn.codigo] || 'torneo', cls: 'tor' });
    });
    cng().filter((it) => open(it) && it.fecha_limite && it.fecha_limite <= fin && it.tipo !== 'idea').forEach((it) => {
      rows.push({ d: it.fecha_limite, label: daysUntil(it.fecha_limite) < 0 ? 'vencido' : relDate(it.fecha_limite), n: it.titulo, k: it.tipo === 'vencimiento' ? 'vencimiento' : 'tuyo', cls: 'mine' + (daysUntil(it.fecha_limite) < 0 ? ' lim' : '') });
    });
    rows.sort((a, b) => a.d.localeCompare(b.d));
    const rs = $('#radarS'); if (rs) { const nt = rows.filter((r) => r.cls === 'tor').length; const nm = rows.length - nt; rs.textContent = rows.length ? [nt ? nt + (nt === 1 ? ' torneo' : ' torneos') : '', nm ? nm + (nm === 1 ? ' plazo tuyo' : ' plazos tuyos') : ''].filter(Boolean).join(' · ') + ' en 14 días' : 'nada en los próximos 14 días'; }
    $('#radar').innerHTML = rows.length ? rows.map((r) => '<li class="' + r.cls + '"><span class="d">' + esc(r.label) + '</span><span class="n">' + esc(r.n) + '</span><span class="k">' + esc(r.k) + '</span></li>').join('')
      : '<li><span class="d">—</span><span class="n muted">Nada en los próximos 14 días.</span></li>';
  }
  function renderLibreta() {
    // Libreta V3 (08/11/2026 · Sr. Vela): la Libreta es el cajón de los pensamientos sueltos, no una segunda lista de tareas.
    // Lo que se convierte en tarea, encargo o «hablar con» vive solo en su sitio (A tu firma, Tus tareas, Hablar, Delegado).
    // Aquí quedan: las notas que aún se están ordenando (para que conste que llegaron), las reuniones y recordatorios
    // recién puestos en el calendario (hasta que pasen) y las ideas por tema.
    // Antes (V2, 18/10): listaba también las tareas de los últimos 7 días, repetidas con las otras secciones.
    const vistos = new Set(); const ordenando = []; const reuniones = []; const recordatorios = [];
    state.libreta.forEach((l) => {
      if (l.estado !== 'ordenada') { ordenando.push(l); return; }
      (Array.isArray(l.salidas) ? l.salidas : []).forEach((o) => {
        // P83: reuniones dictadas que ya están en el calendario (hasta que pasen)
        if (o && o.tipo === 'reunion' && o.evento_id) { if (o.fecha_limite >= ymd(today()) && !vistos.has('ev:' + o.evento_id)) { vistos.add('ev:' + o.evento_id); reuniones.push(o); } return; }
        // P108: recordatorios con hora puestos en el calendario (hasta que pasen)
        if (o && o.tipo === 'recordatorio' && o.evento_id) { if (o.fecha_limite >= ymd(today()) && !vistos.has('ev:' + o.evento_id)) { vistos.add('ev:' + o.evento_id); recordatorios.push(o); } return; }
      });
    });
    const htmlOrd = ordenando.map((l) => { const t = String(l.texto || '').replace(/\s+/g, ' ').trim(); return '<li><span class="kind">Ordenando</span><span class="muted">' + esc(t.length > 70 ? t.slice(0, 70) + '…' : t) + '</span></li>'; }).join('');
    reuniones.sort((x, y) => (x.fecha_limite + x.hora).localeCompare(y.fecha_limite + y.hora));
    const htmlReu = reuniones.map((o) => '<li class="plain"><span><span class="kind">Reunión</span> ' + esc(o.titulo) +
      (o.ya_estaba ? ' <span class="link">· ya estaba en tu calendario</span>' : ' <span class="link">· puesta en tu calendario</span>') +
      (Array.isArray(o.invitados) && o.invitados.length ? '<br><span class="muted">Invitación enviada a: ' + esc(o.invitados.map((e) => e.split('@')[0].split('.').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')).join(', ')) + '</span>' : '') +
      (Array.isArray(o.sin_invitar) && o.sin_invitar.length ? '<br><span class="pend">Sin invitar: ' + esc(o.sin_invitar.join(' · ')) + '</span>' : '') +
      (Array.isArray(o.choca) && o.choca.length ? '<br><span class="pend">Coincide con: ' + esc(o.choca.join(' · ')) + '</span>' : '') + '</span>' +
      '<span class="r">' + esc(relDate(o.fecha_limite) + ' · ' + (o.hora || '')) + (o.enlace ? ' <a class="mini" href="' + esc(urlOk(o.enlace)) + '" target="_blank" rel="noopener">Calendar</a>' : '') + '</span></li>').join('');
    recordatorios.sort((x, y) => (x.fecha_limite + (x.hora || '')).localeCompare(y.fecha_limite + (y.hora || '')));
    const htmlRec = recordatorios.map((o) => '<li class="plain"><span><span class="kind">Recordatorio</span> ' + esc(o.titulo) +
      ' <span class="link">· aviso en tu calendario</span><br><span class="muted">La tarea sigue en tu lista hasta que la marques hecha.</span></span>' +
      '<span class="r">' + esc(relDate(o.fecha_limite) + ' · ' + (o.hora || '')) + (o.enlace ? ' <a class="mini" href="' + esc(urlOk(o.enlace)) + '" target="_blank" rel="noopener">Calendar</a>' : '') + '</span></li>').join('');
    $('#libreta').innerHTML = (htmlOrd ? '<ul class="outs">' + htmlOrd + '</ul>' : '') + (htmlReu || htmlRec ? '<ul class="fl">' + htmlReu + htmlRec + '</ul>' : '');
    const ideas = cng().filter((it) => open(it) && it.tipo === 'idea');
    const ls = $('#libS'); if (ls) ls.textContent = [ideas.length ? ideas.length + (ideas.length === 1 ? ' idea' : ' ideas') : 'sin ideas apuntadas', ordenando.length ? ordenando.length + ' ordenando' : '', recordatorios.length ? recordatorios.length + (recordatorios.length === 1 ? ' aviso puesto' : ' avisos puestos') : ''].filter(Boolean).join(' · ');
    // V3 · ideas como notas: tema arriba, texto, fecha y «→ tarea» (la convierte en tarea sin pasar por Editar).
    ideas.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    $('#temas').innerHTML = ideas.length ? '<div class="notes">' + ideas.map((it) =>
      '<div class="nt" data-id="' + esc(it.id) + '"><span class="tema">' + esc(it.tema || 'Sin tema') + '</span><p data-action="edit">' + esc(it.titulo) + '</p>' +
      '<div class="foot"><small>' + esc(it.created_at ? (localDay(it.created_at) === ymd(today()) ? 'hoy' : fmtShort(localDay(it.created_at))) : '') + '</small><button class="mini" data-action="totask">→ tarea</button></div></div>').join('') + '</div>'
      : (htmlOrd || htmlReu || htmlRec ? '' : '<p class="empty-s">Sin ideas apuntadas. Lo que sueltes sin pedirme una tarea se guarda aquí.</p>');
  }
  // Hecho V1 (18/10/2026 · Sr. Vela): pestaña al final con lo ya hecho de los últimos 14 días, agrupado por día, con opción de reabrir.
  // P144 · en CNG, «Hecho» separa lo que cerraste tú de lo que se cerró solo (respuesta del equipo, nota interna, 00 Cerrado).
  state.hechoFx = state.hechoFx || 'tu';
  const autoC = (it) => !!(it.extra && it.extra.auto_cierre);
  function hechoHtml(lista, modo) {
    const desde = ymd(addDays(today(), -14)); const hoy = ymd(today()); const ayer = ymd(addDays(today(), -1));
    const todos = lista.filter((it) => it.estado === 'hecho' && (it.hecho_at || it.updated_at) && localDay(it.hecho_at || it.updated_at) >= desde);
    const nSolo = todos.filter(autoC).length, nTu = todos.length - nSolo;
    const hechos = todos.filter((it) => !modo || (modo === 'solo' ? autoC(it) : !autoC(it)))
      .sort((a, b) => String(b.hecho_at || b.updated_at).localeCompare(String(a.hecho_at || a.updated_at)));
    let dia = ''; let html = '';
    hechos.forEach((it) => {
      const at = it.hecho_at || it.updated_at; const d = localDay(at);
      if (d !== dia) { dia = d; html += '<li class="plain dia"><span class="label">' + esc(d === hoy ? 'Hoy' : d === ayer ? 'Ayer' : fmtShort(d)) + '</span><span></span></li>'; }
      html += '<li class="plain" data-id="' + esc(it.id) + '"><span>✓ ' + esc(it.titulo) + (it.extra && it.extra.auto_cierre ? ' <span class="auto">se cerró solo: ' + esc(it.extra.auto_cierre.motivo || '') + '</span>' : '') + (it.persona ? ' <span class="muted">· ' + esc(it.persona) + '</span>' : '') + '</span><span class="r">' + hhmm(at) + ' <button class="mini" data-action="reopen">reabrir</button></span></li>';
    });
    const seg = modo ? '<li class="plain hfx"><span><button type="button" class="dfx" data-hfx="tu" aria-pressed="' + (modo === 'tu') + '">Lo cerraste tú <b>' + nTu + '</b></button> '
      + '<button type="button" class="dfx" data-hfx="solo" aria-pressed="' + (modo === 'solo') + '">Se cerró solo <b>' + nSolo + '</b></button></span><span></span></li>' : '';
    const vacio = modo === 'solo' ? 'Nada se ha cerrado solo en las dos últimas semanas.' : modo === 'tu' ? 'No has cerrado nada en las dos últimas semanas.' : 'Nada hecho en las dos últimas semanas.';
    return { n: todos.length, html: seg + (html || '<li class="plain"><span class="muted">' + vacio + '</span><span></span></li>') };
  }
  function renderHecho() {
    const c = hechoHtml(cng(), state.hechoFx); $('#nHecho').textContent = c.n || ''; $('#hecho').innerHTML = c.html;
    const p = hechoHtml(per()); $('#nPerHecho').textContent = p.n || ''; $('#perHecho').innerHTML = p.html;
  }
  $('#hecho').addEventListener('click', (e) => { const b = e.target.closest('button[data-hfx]'); if (!b) return; state.hechoFx = b.dataset.hfx; renderHecho(); });
  function rowLi(it, right) {
    const b = blocker(it); const sz = snoozed(it);
    return '<li class="' + (b || sz ? 'blk' : '') + '" data-id="' + esc(it.id) + '"><button class="tick" data-action="done" aria-label="Marcar como hecha"></button><span class="t" data-action="edit">' + esc(it.titulo) + (b ? ' · antes: ' + esc(b.titulo) : '') + '</span><span class="r">' + esc(right != null ? right : b ? 'esperando' : sz ? 'aplazada · ' + relDate(it.pospuesto_hasta) : it.fecha_limite ? relDate(it.fecha_limite) : '') + '</span></li>';
  }
  function renderFolds() {
    const firmaIds = new Set(firmaList().map((x) => x.id));
    const tareas = cng().filter((it) => open(it) && (it.tipo === 'tarea' || !it.tipo || it.tipo === 'vencimiento') && !firmaIds.has(it.id) && !isInc(it)).sort((a, b) => ((blocker(a) || snoozed(a)) ? 1 : 0) - ((blocker(b) || snoozed(b)) ? 1 : 0) || urgency(a) - urgency(b));
    defaultOpen('dTareas', tareas.length > 0);
    // V3.1: «Tus tareas» va en el bloque Hoy, plegable, con resumen (cuántas, vencidas y para hoy).
    const venc = tareas.filter((it) => daysUntil(it.fecha_limite) !== null && daysUntil(it.fecha_limite) < 0).length;
    const paraHoy = tareas.filter((it) => daysUntil(it.fecha_limite) === 0).length;
    const ts = $('#tareasS'); if (ts) ts.textContent = tareas.length ? [tareas.length + (tareas.length === 1 ? ' pendiente' : ' pendientes'), venc ? venc + (venc === 1 ? ' vencida' : ' vencidas') : '', paraHoy ? paraHoy + ' para hoy' : ''].filter(Boolean).join(' · ') + ' · además de las de «A tu firma»' : 'nada más apuntado';
    $('#tareas').innerHTML = tareas.length ? tareas.map((it) => rowLi(it)).join('') : '<li class="plain"><span class="muted">Nada más apuntado.</span><span></span></li>';
    const hablar = cng().filter((it) => open(it) && it.tipo === 'hablar').sort((a, b) => norm(a.persona).localeCompare(norm(b.persona)));
    const hs = $('#hablarS'); if (hs) hs.textContent = hablar.length ? hablar.length + (hablar.length === 1 ? ' persona' : ' personas') : 'nadie pendiente';
    defaultOpen('dHablar', hablar.length > 0);
    $('#hablar').innerHTML = hablar.length ? hablar.map((it) => rowLi(it, it.persona || '')).join('') : '<li class="plain"><span class="muted">Nada pendiente de hablar con nadie.</span><span></span></li>';
    const r = state.revision;
    const hoy = ymd(today());
    const mios = cng().filter((it) => it.estado === 'hecho' && localDay(it.hecho_at) === hoy).sort((a, b) => String(a.hecho_at).localeCompare(String(b.hecho_at)));
    const rv = r && localDay(r.at) === hoy ? r : null;
    const resEq = rv && Array.isArray(rv.resueltos_equipo) && rv.resueltos_equipo.length ? rv.resueltos_equipo : null;
    const eqTxt = resEq ? 'equipo ' + resEq.length + (typeof rv.hilos_informe === 'number' ? ' de ' + rv.hilos_informe : '') : rv ? 'equipo: ver detalle' : 'equipo no disponible';
    $('#cierreLine').textContent = 'Hoy: ' + (mios.length === 1 ? '1 cerrada por ti' : mios.length + ' cerradas por ti') + ' · ' + eqTxt;
    $('#cierre').innerHTML = (mios.map((it) => '<li class="plain"><span>✓ ' + esc(it.titulo) + '</span><span class="r">' + hhmm(it.hecho_at) + '</span></li>').join('') +
      (resEq ? resEq.map((x) => '<li class="plain"><span>Equipo · ' + esc(x.asunto || '') + (x.como ? ' · ' + esc(x.como) : '') + '</span><span class="r">' + esc(x.quien || '') + '</span></li>').join('') : rv && rv.resumen ? '<li class="plain"><span>Equipo · ' + esc(rv.resumen) + '</span><span></span></li>' : '')) ||
      '<li class="plain"><span class="muted">Nada cerrado todavía hoy.</span><span></span></li>';
    // V4: lo que ya sale en «Próximos 30 días» no se repite en Pendiente.
    const vencIds = new Set(perVencList().map((x) => x.id));
    const pp = per().filter((it) => open(it) && it.tipo !== 'idea' && !vencIds.has(it.id)).sort((a, b) => urgency(a) - urgency(b));
    $('#nPer').textContent = pp.length || ''; $('#perList').innerHTML = pp.length ? pp.map((it) => rowLi(it)).join('') : '<li class="plain"><span class="muted">Nada pendiente.</span><span></span></li>';
    const pi = per().filter((it) => open(it) && it.tipo === 'idea');
    $('#nPerIdeas').textContent = pi.length || ''; $('#perIdeas').innerHTML = pi.length ? pi.map((it) => rowLi(it, it.tema || '')).join('') : '<li class="plain"><span class="muted">Sin ideas personales apuntadas.</span><span></span></li>';
    const pc = per().filter((it) => it.estado === 'hecho' && localDay(it.hecho_at) === hoy);
    $('#perCierre').textContent = 'Hoy: ' + (pc.length === 1 ? '1 cerrada' : pc.length + ' cerradas');
    $('#perCerradas').innerHTML = pc.length ? pc.map((it) => '<li class="plain"><span>✓ ' + esc(it.titulo) + '</span><span class="r">' + hhmm(it.hecho_at) + '</span></li>').join('') : '<li class="plain"><span class="muted">Nada cerrado todavía hoy.</span><span></span></li>';
  }
  // Equipo · buzón V2 (22/10/2026 · Sr. Vela): sección visible, ordenada por antigüedad, con estado y bandeja; resueltos plegados.
  function eqEstado(p) {
    const s = norm(p.estado || '');
    if (s.includes('pregunta')) return { cls: 'q', txt: 'espera 2.ª respuesta' };
    if (s.includes('parado')) return { cls: 'x', txt: 'parado' };
    return { cls: '', txt: 'sin respuesta' };
  }
  // P72 · reenvío pedido desde «Equipo» (sin asunto): se reconoce por el enlace del hilo.
  function eqPedido(enlace) { return state.solicitudes.find((s) => s.tipo === 'reenvio' && s.estado === 'pendiente' && !s.asunto_id && s.enlace === enlace); }
  function eqAsunto(p) { const s = String(p.asunto || '').replace(/\s*\((parado|sección)[^)]*\)\s*$/i, '').trim(); return s || ('Sin asunto' + (p.bandeja ? ' · ' + p.bandeja : '')); } // V4: nunca una fila vacía
  // V9.1 (08/12/2026 · Sr. Vela, P173): lo de tu bandeja. «dias» llega redondeado hacia arriba, así que 2 o más = más de 24 h.
  const MIA = 'Sergio';
  const esMio = (p) => p.bandeja === MIA;
  function misAtrasados(pend) { return (pend || []).filter((p) => esMio(p) && typeof p.dias === 'number' && p.dias >= 2).sort((a, b) => b.dias - a.dias); }
  function renderEquipo() {
    const r = state.revision; const el = $('#equipo');
    if (!r) { $('#nEquipo').textContent = ''; el.innerHTML = '<p class="empty-s">Aún sin datos: el informe y las revisiones lo rellenan.</p>'; return; }
    const pend = (Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : []).slice()
      .sort((a, b) => (b.dias ?? -1) - (a.dias ?? -1));
    const res = Array.isArray(r.resueltos_equipo) ? r.resueltos_equipo : [];
    const cuando = r.at ? (localDay(r.at) === ymd(today()) ? 'hoy ' : fmtShort(localDay(r.at)) + ' ') + hhmm(r.at) : '';
    const viejo = pend.length ? pend.slice().sort((a, b) => (b.dias ?? -1) - (a.dias ?? -1))[0] : null;
    $('#nEquipo').textContent = [pend.length ? pend.length + (pend.length === 1 ? ' correo esperando' : ' correos esperando') + (pend.some(esMio) ? ', ' + pend.filter(esMio).length + ' en tu bandeja' : '') + (viejo && typeof viejo.dias === 'number' ? ' · el más antiguo ' + viejo.dias + ' d' : '') : 'al día', res.length ? res.length + (res.length === 1 ? ' resuelto hoy' : ' resueltos hoy') : '', cuando ? 'revisado ' + cuando : ''].filter(Boolean).join(' · ');
    defaultOpen('dEq', pend.length > 0);
    const porB = {}; pend.forEach((p) => { const k = p.bandeja || 'Sin bandeja'; porB[k] = (porB[k] || 0) + 1; });
    // V4: antigüedad a la vista (hoy · 1-2 d · 3 d o más) y después las bandejas.
    const ag = { hoy: 0, rec: 0, vie: 0 }; pend.forEach((p) => { const d = typeof p.dias === 'number' ? p.dias : null; if (d === null) return; if (d <= 0) ag.hoy++; else if (d < 3) ag.rec++; else ag.vie++; });
    const ages = [ag.vie ? '<span class="chip crit">' + ag.vie + ' de 3 d o más</span>' : '', ag.rec ? '<span class="chip flag">' + ag.rec + ' de 1-2 d</span>' : '', ag.hoy ? '<span class="chip">' + ag.hoy + ' de hoy</span>' : ''].join('');
    // V6.1: las pestañitas filtran la lista (por antigüedad o por bandeja); otra pulsación quita el filtro.
    if (state.eqFilter && !pend.some(eqMatch)) state.eqFilter = null;
    const nMios = pend.filter(esMio).length;
    const sum = (nMios ? fchip('mine', 'b:' + MIA, 'Míos ' + nMios) : '') + (ag.vie ? fchip('crit', 'e:vie', ag.vie + ' de 3 d o más') : '') + (ag.rec ? fchip('flag', 'e:rec', ag.rec + ' de 1-2 d') : '') + (ag.hoy ? fchip('', 'e:hoy', ag.hoy + ' de hoy') : '') + (() => { const m = modoAreas(); const por = {}; pend.forEach((p) => { const k = grupoDe(p, m); por[k] = (por[k] || 0) + 1; }); return Object.keys(por).filter((k) => !(m !== 'area' && k === MIA)).sort((a, b) => por[b] - por[a] || a.localeCompare(b)).map((k) => fchip('plain', (m === 'area' ? 'a:' : 'b:') + k, k + ' ' + por[k])).join(''); })();
    state.eqPend = pend;
    const rows = pend.map((p, i) => {
      if (!eqMatch(p)) return '';
      const d = typeof p.dias === 'number' ? p.dias : null; const st = eqEstado(p);
      const pr = p.enlace ? eqPedido(p.enlace) : null;
      const pasar = !p.enlace ? '' : pr ? '<span class="eqfwd-ok">Reenvío a ' + esc(pr.para_nombre || pr.para || '') + ' pedido</span>'
        : '<button class="mini" data-eqfwd="' + i + '">Pasar</button>';
      const age = d === null ? '—' : d === 0 ? 'hoy' : d + '<small>d</small>';
      const link = p.enlace ? '<a href="' + esc(urlOk(p.enlace)) + '" target="_blank" rel="noopener">' + esc(eqAsunto(p)) + '</a>' : esc(eqAsunto(p));
      const extra = /pasada|cerrar/i.test(p.estado || '') ? '<span>fecha pasada: responder o cerrar</span>' : '';
      return '<li><span class="age' + (d >= 7 ? ' hot' : d >= 3 ? ' warm' : '') + '">' + age + '</span><span class="asu">' + link + '</span>' +
        (p.enlace ? '<span class="eqbtns"><a class="mini go" href="' + esc(urlOk(p.enlace)) + '" target="_blank" rel="noopener">Gmail</a>' + pasar + '</span>' : '<span></span>') +
        '<span class="sub"><span class="st ' + st.cls + '">' + esc(st.txt) + '</span><span>' + esc(p.area ? p.area + (p.bandeja && p.bandeja !== p.area ? ' · bandeja ' + p.bandeja : '') : (p.bandeja || '')) + '</span>' + extra + '</span></li>';
    }).join('');
    const resHtml = res.length ? '<details class="res"><summary>' + res.length + (res.length === 1 ? ' resuelto' : ' resueltos') + ' desde el informe</summary><ul>' +
      res.map((x) => '<li><span class="t">' + (x.enlace ? '<a href="' + esc(urlOk(x.enlace)) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(x.asunto || '') + '</a>' : esc(x.asunto || '')) + '</span><span class="r">' + esc(x.quien || '') + '</span></li>').join('') + '</ul></details>' : '';
    // V3: al día = una línea; los resueltos en texto corrido (quién y qué), sin desplegable.
    const resTxt = res.length ? '<p class="res"><b>' + res.length + (res.length === 1 ? ' resuelto' : ' resueltos') + '</b> desde el informe · ' + esc(res.slice(0, 4).map((x) => (x.quien && x.quien !== '—' ? String(x.quien).split(' ')[0] + ' (' + String(x.asunto || '').slice(0, 40) + ')' : String(x.asunto || '').slice(0, 40))).join(' · ')) + (res.length > 4 ? ' · y ' + (res.length - 4) + ' más' : '') + '</p>' : '';
    el.innerHTML = (pend.length
      ? '<div class="eqsum">' + sum + '</div>' + (state.eqFilter ? '<p class="eqfil"><span>Viendo ' + pend.filter(eqMatch).length + ' de ' + pend.length + '</span><button type="button" class="mini" data-eqf="">Ver todos</button></p>' : '') + '<ul class="eqlist">' + rows + '</ul>' + resHtml
      : '<div class="eqok">✓ El equipo está al día <small>ningún cliente esperando respuesta</small></div>' + resTxt) +
      '<p class="eqmeta">Comprobado en Gmail ' + esc(cuando) + '.</p>';
  }
  // Tarjeta de juego (V2 22/10/2026): las cuatro cifras del día; cada casilla lleva a su sección.
  // V6: las cifras de cabecera pasan al tablero de inicio (renderInicio, al final).
  function renderScore() { renderInicio(); }
  // V2.1 (22/10/2026): frescura de los datos del equipo, cifras de negocio y cierre de semana.
  const eur = (n) => typeof n === 'number' && isFinite(n) ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €' : null;
  function renderFresh() {
    const el = $('#fresh'); const r = state.revision; const h = new Date().getHours();
    if (!r || !r.at) { el.textContent = state.loaded ? 'Sin revisión del equipo todavía hoy.' : ''; el.className = 'fresh'; return; }
    const mins = (Date.now() - new Date(r.at).getTime()) / 60000; const hoy = localDay(r.at) === ymd(today());
    const viejo = h >= 8 && h < 23 && mins > 210;
    el.className = 'fresh' + (viejo ? ' late' : '');
    el.textContent = viejo ? 'Ojo: los datos del equipo son de ' + (hoy ? 'las ' : fmtShort(localDay(r.at)) + ', ') + hhmm(r.at) + '. La última comprobación no ha llegado.'
      : 'Equipo comprobado ' + (hoy ? 'a las ' + hhmm(r.at) : 'el ' + fmtShort(localDay(r.at))) + '.';
  }
  // P87 (31/10/2026): cabecera verde = ocupación del día por unidad (por FECHA DE USO: quién está ese día en el centro,
  // da igual cuándo se pagó; Gourmet solo abre jue-vie-sáb) → total de reservas → total facturado HOY (ventas registradas
  // hoy en GolfManager, sean para hoy o para otro día). Orden fijo: Escuela clases · Alumnos · Gourmet personas · Fitting · Golf.
  // Desde las 19:00 la ocupación es la de MAÑANA (P80); lo facturado es siempre de hoy. Sin dato = «—», nunca 0 inventado.
  // Comparativa con la semana pasada (P80) solo en Gourmet (bahías), Fitting y Golf; nunca en Escuela.
  function renderReservas() {
    const el = $('#bizres'); const v = state.vivo; const d = v && v.datos; const u = d && d.unidades;
    if (!u || !u.hoy || d.fecha !== ymd(today())) { el.hidden = true; return null; }
    const noche = new Date().getHours() >= 19 && u.manana && typeof u.manana === 'object';
    const blq = noche ? u.manana : u.hoy; const cuando = noche ? 'mañana' : 'hoy';
    const cmp = d.comparativa && d.comparativa[noche ? 'manana' : 'hoy'];
    const d7 = u.d7 || {};
    const val = (x, c) => x && typeof x[c] === 'number' ? x[c] : (u.completo ? 0 : null);
    const ref = cmp && cmp.fecha_ref ? fmtShort(cmp.fecha_ref) : '';
    const flecha = (a, n, que) => {
      if (n === null || !cmp || !cmp.unidades || !cmp.unidades[a]) return '';
      const sp = cmp.unidades[a].semana_pasada; if (typeof sp !== 'number') return '';
      const dl = n - sp; const c = dl > 0 ? 'up' : dl < 0 ? 'dn' : 'eq';
      return '<span class="cmp ' + c + '">' + (dl > 0 ? '▲ +' + dl : dl < 0 ? '▼ ' + dl : '= ') + (que ? ' ' + que : '') + ' vs ' + esc(ref) + ' (' + sp + ')</span>';
    };
    const fN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const cel = (n, et, sub, extra) => '<div><b>' + (n === null ? '—' : esc(fN(n))) + '</b><span class="et">' + esc(et) + '</span>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + (extra || '') + '</div>';
    const s7 = (a, c) => { const x = val(d7[a], c); return '7 d · ' + (x === null ? '—' : fN(x)); };
    const E = 'Escuela', G = 'Gourmet Experience', F = 'Fitting';
    const golfKey = Object.keys(blq).concat(Object.keys(d7)).find((a) => /golf|campo|green/i.test(a) && !/gourmet/i.test(a));
    const gB = val(blq[G], 'reservas');
    const fijas = [E, G, F, golfKey];
    const otras = Object.keys(blq).filter((a) => !fijas.includes(a));
    const totN = u.completo ? Object.keys(blq).reduce((t, a) => t + (val(blq[a], 'reservas') || 0), 0) : null;
    // Rejilla 3 × 2: la sexta casilla es el total de reservas (antes iba aparte).
    const cells = [
      cel(val(blq[E], 'reservas'), 'clases', s7(E, 'reservas')),
      cel(val(blq[E], 'personas'), 'alumnos', s7(E, 'personas')),
      cel(val(blq[G], 'personas'), 'en Gourmet', (gB === null ? '—' : gB) + (gB === 1 ? ' bahía' : ' bahías'), flecha(G, gB)),
      cel(val(blq[F], 'reservas'), 'fitting', s7(F, 'reservas'), flecha(F, val(blq[F], 'reservas'))),
      golfKey ? cel(val(blq[golfKey], 'reservas'), 'golf', s7(golfKey, 'reservas'), flecha(golfKey, val(blq[golfKey], 'reservas')))
        : '<div><b>—</b><span class="et">golf</span><span>hasta el 02/11</span></div>'
    ];
    // P111 (14/11/2026 · Sr. Vela): alquileres (buggies, carros eléctricos y manuales) como casilla propia; por la noche, los de mañana.
    // No entran en el total de reservas (no son una unidad de negocio). Sin lectura = «—».
    const alq = u.alquileres && u.alquileres.version === 'P111' ? u.alquileres : null;
    const alqK = noche && alq && alq.fuente !== 'ventas' ? 'manana' : 'hoy'; const alqB = alq && alq[alqK] ? alq[alqK] : null;
    const alqT = (x) => x ? (x.buggies || 0) + (x.carros_electricos || 0) + (x.carros_manuales || 0) + (x.sets_palos || 0) + (x.palos_sueltos || 0) : null;
    cells.push(cel(alqT(alqB), 'alquileres', alqB ? (alqB.buggies || 0) + ' buggies · ' + (alqB.carros_electricos || 0) + ' eléctricos · ' + (alqB.carros_manuales || 0) + ' manuales' + ((alqB.sets_palos || 0) + (alqB.palos_sueltos || 0) ? ' · ' + (alqB.sets_palos || 0) + ' sets de palos · ' + (alqB.palos_sueltos || 0) + ' palos sueltos' : '') : 'no disponible',
      alq && alq.d7 ? '<span class="cmp eq">7 d · ' + esc(fN(alqT(alq.d7))) + '</span>' : ''));
    // Unidades nuevas que aparezcan en GolfManager no se pierden: van detrás, con su nº de reservas.
    otras.forEach((a) => cells.push(cel(val(blq[a], 'reservas'), a, s7(a, 'reservas'))));
    cells.push('<div class="sum"><b>' + (totN === null ? '—' : esc(fN(totN))) + '</b><span class="et">reservas · total</span></div>');
    el.hidden = false;
    el.innerHTML = '<p class="bizcap">Ocupación ' + cuando + ' · GolfManager ' + esc(horaVivo(d)) + (u.completo ? '' : ' · <b>lectura incompleta</b>') + '</p><div class="biz occ">' + cells.join('') + '</div>';
    if (!u.completo) return { n: null, cuando };
    return { n: Object.keys(blq).reduce((t, a) => t + (val(blq[a], 'reservas') || 0), 0), cuando };
  }
  // Total de reservas del día mostrado + total facturado HOY (ventas_hoy de D4, P86: con IVA, sin borradores ni recargas).
  // Lo facturado no tiene por qué cuadrar con la ocupación: incluye lo cobrado hoy para otros días (p. ej. Gourmet).
  function renderTotal(res) {
    const el = $('#biztot'); const vd = state.vivo && state.vivo.datos;
    const vh = vd && vd.fecha === ymd(today()) && vd.unidades ? vd.unidades.ventas_hoy : null;
    const fac = vh && vh.version === 'P86' && vh.fecha === ymd(today()) ? eur(vh.total) : null;
    el.hidden = false;
    el.innerHTML = '<div class="fact"><span class="et">Facturado hoy</span><b>' + esc(fac || '—') + '</b><span>' + (fac ? 'con IVA · ' + esc(hhmm(vd.generado)) + (vh.completo === false ? ' · incompleto' : '') : 'no disponible') + '</span></div>';
  }
  function renderBiz() {
    const res = renderReservas(); renderTotal(res);
    // V3 · el negocio sale del encabezado y va plegado: una línea resumen y el detalle al tocar.
    const neg = $('#neg'); if (!neg) return;
    const vd = state.vivo && state.vivo.datos; const vh = vd && vd.fecha === ymd(today()) && vd.unidades ? vd.unidades.ventas_hoy : null;
    const fac = vh && vh.version === 'P86' && vh.fecha === ymd(today()) ? eur(vh.total) : null;
    const hay = (res && res.n !== null) || fac;
    neg.hidden = !hay && !res;
    if (neg.hidden) return;
    const partes = [];
    if (res && res.n !== null) partes.push(res.n + ' reservas ' + res.cuando); else if (res) partes.push('ocupación ' + res.cuando + ' (lectura incompleta)');
    if (fac) partes.push('facturado ' + fac);
    $('#negT').textContent = partes.length ? partes.join(' · ') : 'Negocio de hoy';
    $('#negS').textContent = 'GolfManager' + (vd && vd.generado ? ' ' + horaVivo(vd) : '') + ' · ocupación por unidad y ventas del día';
  }
  // P81 (28/10/2026): quién trabaja en Caddy Master, Gestión de Juego y Fitting (turnos de GolfManager vía D4).
  // V3 (08/11/2026 · Sr. Vela): como franja horaria, una barra por persona agrupada por departamento, con la hora actual marcada;
  // quien está dentro de su turno, en verde fuerte. Desde las 19:00, los de mañana. Ausentes al pie, sin motivo. Sin dato = «no disponible».
  // P196 (12/12/2026 · Sr. Vela): debajo de la barra del turno, la presencia real según los fichajes de GolfManager (D4 V1.10.0):
  // entrada y salida (o «dentro»), en ámbar si la entrada pasa de 5 min sobre el turno, y «sin fichar» si ya empezó y no hay fichaje.
  // Sin lectura de fichajes no se pinta nada (nunca una hora inventada).
  function p196Fichaje(p, a, nowMin, pct, toMin) {
    const e = toMin(p.entrada), s = toMin(p.salida);
    if (e === null) return a !== null && nowMin > a + 5 ? '<span class="fich no"><small>sin fichar</small></span>' : '';
    const fin = s !== null ? s : Math.max(e, nowMin);
    const tarde = a !== null && e > a + 5;
    return '<span class="fich' + (tarde ? ' tarde' : '') + '"><span class="ftrack"><span class="fbar" style="left:' + pct(e).toFixed(1) + '%;width:' + Math.max(0.8, pct(fin) - pct(e)).toFixed(1) + '%"></span></span><small>entrada ' + esc(p.entrada) + (s !== null ? ' · salida ' + esc(p.salida) : ' · dentro') + '</small></span>';
  }
  function renderTurnos() {
    const el = $('#turnos'); const v = state.vivo; const d = v && v.datos; const u = d && d.unidades; const t = u && u.turnos;
    const noche = new Date().getHours() >= 19;
    const tT = $('#turnosT'), tS = $('#turnosS');
    const cual = state.turnosVista === 'hoy' || state.turnosVista === 'manana' ? state.turnosVista : (noche ? 'manana' : 'hoy'); // P170: se puede elegir el día
    if (tT) tT.textContent = cual === 'manana' ? 'Trabajan mañana' : 'Trabajan hoy';
    if (!d || d.fecha !== ymd(today()) || !t || t.version !== 'P81') {
      if (tS) tS.textContent = state.loaded ? 'turnos no disponibles ahora mismo' : 'cargando…';
      el.innerHTML = ''; return;
    }
    const blq = t[cual] || {};
    const DEPS = ['Caddy Master', 'Gestión de Juego', 'Fitting'];
    const toMin = (s) => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
    let lo = 7 * 60, hi = 21 * 60; const todos = []; const aus = [];
    DEPS.forEach((dep) => (Array.isArray(blq[dep]) ? blq[dep] : []).forEach((p) => { if (p.ausente) { aus.push(p.nombre); return; } const a = toMin(p.desde), b = toMin(p.hasta); if (a !== null && b !== null) { lo = Math.min(lo, Math.floor(a / 60) * 60); hi = Math.max(hi, Math.ceil(b / 60) * 60); } todos.push(p); }));
    const span = Math.max(60, hi - lo); const pct = (m) => Math.max(0, Math.min(100, (m - lo) / span * 100));
    const ahora = new Date(); const nowMin = ahora.getHours() * 60 + ahora.getMinutes();
    const nowPct = cual === 'hoy' && nowMin >= lo && nowMin <= hi ? pct(nowMin) : null;
    const nowStyle = nowPct === null ? '' : ' style="--now:' + nowPct.toFixed(1) + '%"';
    const ticks = []; for (let h = Math.ceil(lo / 60) + 1; h < hi / 60; h += 2) ticks.push('<i style="left:' + pct(h * 60).toFixed(1) + '%">' + h + '</i>');
    const first = (n) => String(n || '').trim().split(/\s+/).slice(0, 1).join(' ');
    const names = {}; todos.forEach((p) => { const f = first(p.nombre); names[f] = (names[f] || 0) + 1; });
    const label = (p) => { const parts = String(p.nombre || '').trim().split(/\s+/); const f = parts[0] || ''; return names[f] > 1 && parts[1] ? f + ' ' + parts[1].charAt(0) + '.' : f; };
    const dentroN = nowPct === null ? null : todos.filter((p) => { const a = toMin(p.desde), b = toMin(p.hasta); return a !== null && b !== null && a <= nowMin && nowMin < b; }).length;
    if (tS) tS.textContent = [todos.length + (todos.length === 1 ? ' persona' : ' personas'), dentroN === null ? null : dentroN + ' ahora dentro', aus.length ? aus.length + (aus.length === 1 ? ' ausencia' : ' ausencias') : null, 'GolfManager ' + horaVivo(d)].filter(Boolean).join(' · ');
    let html = '<div class="ticks"' + nowStyle + '><span></span><span class="track">' + ticks.join('') + (nowPct === null ? '' : '<b></b>') + '</span></div>';
    DEPS.forEach((dep) => {
      const gente = (Array.isArray(blq[dep]) ? blq[dep] : []).filter((p) => !p.ausente);
      html += '<div class="grp">' + esc(dep) + (gente.length ? '' : ' <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:500">· nadie con turno</span>') + '</div>';
      gente.sort((a, b) => (toMin(a.desde) || 0) - (toMin(b.desde) || 0)).forEach((p) => {
        const a = toMin(p.desde), b = toMin(p.hasta);
        const dentro = nowPct !== null && a !== null && b !== null && a <= nowMin && nowMin < b;
        const rol = p.rol ? String(p.rol).toLowerCase().replace(/\s+/g, ' ').trim() : '';
        const bar = a !== null && b !== null && b > a ? '<span class="bar" style="left:' + pct(a).toFixed(1) + '%;width:' + (pct(b) - pct(a)).toFixed(1) + '%"><small>' + esc(String(p.desde).replace(/^0/, '').replace(/:00$/, '') + '–' + String(p.hasta).replace(/^0/, '').replace(/:00$/, '')) + '</small></span>' : '<span class="bar nodata"><small>sin horario</small></span>';
        const fz = cual === 'hoy' && t.fichajes === true ? p196Fichaje(p, a, nowMin, pct, toMin) : ''; // P196
        html += '<div class="row' + (dentro ? ' now' : '') + (fz ? ' hasf' : '') + '"' + nowStyle + '><span class="n" title="' + esc(p.nombre) + '">' + esc(label(p)) + (rol ? '<em>' + esc(rol) + '</em>' : '') + '</span><span class="hrs">' + (a !== null && b !== null ? esc(p.desde + ' – ' + p.hasta) : 'sin horario') + '</span><span class="track">' + bar + '</span>' + fz + '</div>';
      });
    });
    const p196Pie = cual === 'hoy' && t.fichajes === true ? 'Cuadrante y fichajes de GolfManager' + (t.fichajes_leidos ? ' (fichajes leídos a las ' + chHora(t.fichajes_leidos) + ')' : '') + '.' : cual === 'hoy' && t.fichajes === false ? 'Cuadrante de GolfManager. Fichajes no disponibles en esta lectura.' : 'Cuadrante de GolfManager, no fichaje real.'; // P196
    html += '<div class="aus">' + (aus.length ? 'Ausentes: ' + esc(aus.map(first).join(' · ')) + '. ' : '') + p196Pie + '</div>';
    el.innerHTML = turnosBarra(cual) + html;
  }
  // P110 (14/11/2026 · Sr. Vela): «jugadores hoy» en vivo desde GolfManager (D4, cada 30 min: reservas activas de golf de hoy,
  // sin buggies ni carros) con su hora; si no hay lectura de hoy, el dato del Informe Diario de la mañana, etiquetado con su hora.
  // La ocupación sigue siendo la del Informe (GolfManager calcula el % sobre plazas que no se pueden reproducir aquí).
  function jugadoresVivo() {
    const vd = state.vivo && state.vivo.datos; const u = vd && vd.fecha === ymd(today()) && vd.unidades && vd.unidades.hoy ? vd.unidades : null;
    if (!u) return null;
    const k = Object.keys(u.hoy).find((a) => /golf|campo|green/i.test(a) && !/gourmet/i.test(a));
    const n = k && u.hoy[k] && typeof u.hoy[k].reservas === 'number' ? u.hoy[k].reservas : null; // sin lectura completa o sin golf: null, nunca 0
    return n === null ? null : { n, hora: vd.generado ? horaVivo(vd) : null };
  }
  // V3 · Baldosas de «Hoy»: semáforo del campo, jugadores, ocupación y reclamaciones (Informe Diario vía sync). Sin dato = «—».
  function renderTiles() {
    const el = $('#tiles'); if (!el) return;
    const s = state.sync; const hoyS = s && localDay(s.at) === ymd(today()) ? s.datos || {} : null;
    const c = hoyS && hoyS.campo; const n = (hoyS && hoyS.negocio) || {}; const cl = hoyS && hoyS.clientes;
    const sem = c && c.semaforo ? String(c.semaforo) : null; const semCls = sem ? (SEMCLS[sem.toLowerCase()] || '') : '';
    const tile = (val, txt, cls) => '<div><b class="' + (cls || '') + '">' + val + '</b><span>' + esc(txt) + '</span></div>';
    const rec = cl ? cl.reclamaciones_sin_respuesta : null;
    const jv = jugadoresVivo(); const infH = hoyS && hoyS.informe_hora ? ' · informe ' + hoyS.informe_hora : '';
    el.innerHTML = tile(sem ? '<span class="dot ' + semCls + '"></span>' + esc(sem.charAt(0) + sem.slice(1).toLowerCase()) : '—', 'campo' + (c && typeof c.puntos === 'number' ? ' · ' + c.puntos + '/100' : '') + (c && c.tendencia ? ' · ' + esc(c.tendencia) : ''), semCls) +
      (jv ? tile(esc(String(jv.n)), 'jugadores' + (jv.hora ? ' · ' + jv.hora : '')) : tile(n.jugadores_hoy != null ? esc(String(n.jugadores_hoy)) : '—', 'jugadores' + (n.jugadores_hoy != null ? infH : ''))) +
      tile(n.ocupacion_hoy != null ? esc(n.ocupacion_hoy + ' %') : '—', 'ocupación' + (n.ocupacion_hoy != null ? infH : '')) +
      tile(rec == null ? '—' : esc(String(rec)), rec === 1 ? 'reclamación sin respuesta' : 'reclamaciones sin respuesta', rec > 0 ? 'bad' : rec === 0 ? 'ok' : '');
  }
  // P82 (28/10/2026): «Operación de hoy» — campo, torneo del día, golf, clientes y tiempo. Todo copiado de su fuente
  // (Informe Diario vía sync, GolfManager vía D4, Calendar vía agenda). Lo que no hay se dice; nunca 0 inventado.
  const SEMCLS = { verde: 'ok', 'ámbar': 'warn', ambar: 'warn', rojo: 'bad' };
  function cardOp(titulo, cuerpo, pie, cls) { return '<div class="op' + (cls ? ' ' + cls : '') + '"><h3>' + titulo + '</h3>' + cuerpo + (pie ? '<p class="opf">' + pie + '</p>' : '') + '</div>'; }
  function renderOperacion() {
    const el = $('#operacion'); const s = state.sync; const hoyS = s && localDay(s.at) === ymd(today()) ? s.datos || {} : null;
    const noche = new Date().getHours() >= 19; const dia = noche ? ymd(addDays(today(), 1)) : ymd(today());
    $('#opSub').textContent = (noche ? 'de mañana · ' : '') + (hoyS && hoyS.informe_hora ? 'informe de las ' + hoyS.informe_hora : 'sin informe de hoy');
    const cards = [];
    // V17 (31/10/2026): el total facturado sale solo en la cabecera; aquí queda el reparto y la tabla.
    // P86 (29/10/2026): Hoy en el centro — ventas registradas de hoy (total) y lo ya dado hoy por unidad (GolfManager vía D4).
    // Siempre del día de hoy, también por la noche (es el cierre del día). Sin capacidad conocida no se da %, solo dadas de reservadas.
    const vd = state.vivo && state.vivo.datos; const vu = vd && vd.fecha === ymd(today()) ? vd.unidades : null;
    if (vu) {
      const vh = vu.ventas_hoy; const hh = vu.hoy_hechas || {}; const hb = vu.hoy || {};
      // Tabla: total del día, lo ya dado (empezado a la hora de la lectura) y lo que queda.
      // P111 (14/11/2026 · Sr. Vela): también jugadores de golf (salidas ya dadas a la hora de la lectura) y alquileres (buggies, carros).
      const tr = (et, t, h) => '<tr><th>' + et + '</th><td>' + t + '</td><td>' + h + '</td><td>' + Math.max(0, t - h) + '</td></tr>';
      const golfK = Object.keys(hb).find((a) => /golf|campo|green/i.test(a) && !/gourmet/i.test(a));
      const filasGolf = golfK && hb[golfK] && hb[golfK].reservas > 0 ? tr('Jugadores de golf', hb[golfK].reservas, (hh[golfK] && hh[golfK].reservas) || 0) : '';
      const FIL = [['Escuela', 'reservas', 'Clases'], ['Escuela', 'personas', 'Alumnos'], ['Fitting', 'reservas', 'Sesiones de fitting'], ['Gourmet Experience', 'reservas', 'Bahías de Gourmet'], ['Gourmet Experience', 'personas', 'Personas en Gourmet']];
      const alq = vu.alquileres && vu.alquileres.version === 'P111' && vu.alquileres.hoy ? vu.alquileres : null;
      const ALQ = [['buggies', 'Buggies'], ['carros_electricos', 'Carros eléctricos'], ['carros_manuales', 'Carros manuales'], ['sets_palos', 'Sets de palos'], ['palos_sueltos', 'Palos sueltos']];
      const filasAlq = alq ? ALQ.filter(([k]) => alq.hoy[k] > 0).map(([k, et]) => tr(et, alq.hoy[k], (alq.hoy_hechas && alq.hoy_hechas[k]) || 0)).join('') : '';
      const filas = filasGolf + FIL.filter(([k, c]) => hb[k] && hb[k][c] > 0).map(([k, c, et]) => tr(et, hb[k][c], (hh[k] && hh[k][c]) || 0)).join('') + filasAlq;
      const din = vh && vh.version === 'P86' ? (typeof vh.anticipada === 'number' && vh.anticipada > 0 && typeof vh.total === 'number' ? '<p>De lo facturado hoy: <b>' + esc(eur(vh.anticipada)) + '</b> para otros días (reservas futuras, p. ej. Gourmet) · <b>' + esc(eur(vh.total - vh.anticipada)) + '</b> para hoy</p>' : '') + '<p class="muted">Con IVA · sin borradores ni recargas' + (vh.completo === false ? ' · lectura incompleta' : '') + '</p>'
        : '<p class="muted">Ventas de hoy: no disponibles en esta lectura.</p>';
      const cuerpo = din + (filas ? '<table class="tdia"><thead><tr><th></th><th>Hoy</th><th>Ya dadas</th><th>Quedan</th></tr></thead><tbody>' + filas + '</tbody></table>'
        : '<p class="muted">Hoy no hay salidas, clases ni sesiones reservadas.</p>');
      cards.push(cardOp('Hoy en el centro · ' + esc(horaVivo(vd)), cuerpo, 'Ventas registradas en GolfManager (no es contabilidad). Golf desde el 02/11.'));
    }
    // Campo (parte del día: siempre el de hoy; por la noche se avisa de que es el de hoy)
    const c = hoyS && hoyS.campo;
    if (c && (c.semaforo || c.resumen)) {
      const sem = String(c.semaforo || '').toLowerCase();
      const cab = '<p class="sem ' + (SEMCLS[sem] || '') + '"><b>' + esc(c.semaforo || '—') + '</b>' + (typeof c.puntos === 'number' ? ' · ' + c.puntos + '/100' : '') + (c.tendencia ? ' · ' + esc(c.tendencia) : '') + '</p>';
      // V3.2 (Sr. Vela): la tarjeta del campo, estructurada: estado · filas de dato (green, buggies, bandera) · aperturas · nota del parte.
      const low = (x) => { const t = String(x || '').trim(); return /^[A-ZÁÉÍÓÚÑ0-9 º·,.:()-]+$/.test(t) && t.length > 3 ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
      const filas = [];
      if (c.green != null && c.green !== '') filas.push(['Velocidad de green', esc(String(c.green))]);
      if (c.buggies) filas.push(['Buggies', esc(low(c.buggies))]);
      const obs = String(c.observaciones || '');
      const band = obs.match(/bandera\s*:?\s*([0-9]+|[A-Za-z]+)/i);
      if (band) filas.push(['Bandera', esc(band[1])]);
      const resto = obs.replace(/posici[oó]n de bandera\s*:?\s*[^·]*·?\s*/i, '').trim();
      if (resto) filas.push(['Nota', esc(low(resto))]);
      const aper = String(c.instalaciones || '').split(/\s*·\s*/).map((x) => x.trim()).filter(Boolean).map((x) => {
        const m = x.match(/^(.*?):\s*(?:abiert[oa]s?\s*)?(?:desde\s*(?:las\s*)?)?(\d{1,2}[:.]\d{2}|\d{1,2}\s*h|cerrad[oa])\s*$/i);
        return m ? '<li><span>' + esc(low(m[1])) + '</span><b>' + esc(m[2].replace('.', ':')) + '</b></li>' : '<li><span>' + esc(low(x)) + '</span><b></b></li>';
      }).join('');
      const det = (filas.length ? '<div class="crows">' + filas.map(([k, v]) => '<div><span>' + k + '</span><b>' + v + '</b></div>').join('') + '</div>' : '') +
        (aper ? '<ul class="aper">' + aper + '</ul>' : '') +
        (c.resumen ? '<p class="muted" style="font-size:13px">' + esc(c.resumen) + '</p>' : '');
      cards.push(cardOp('Campo' + (noche ? ' · parte de hoy' : ''), cab + det, c.enlace ? '<a href="' + esc(urlOk(c.enlace)) + '" target="_blank" rel="noopener">Abrir el parte</a>' : '', SEMCLS[sem] || ''));
    } else cards.push(cardOp('Campo', '<p class="muted">' + (state.loaded ? 'Pendiente del Informe Diario (llega hacia las 09:00).' : 'Cargando…') + '</p>'));
    // Torneo del día: calendario + informe + GolfManager
    const tors = state.events.filter((e) => isTorneo(e) && e.dia <= dia && dia <= (e.dia_fin || e.dia));
    const v = state.vivo && state.vivo.datos; const tg = v && v.fecha === ymd(today()) && v.unidades && v.unidades.torneos_gm;
    const gm = tg && Array.isArray(tg[noche ? 'manana' : 'hoy']) ? tg[noche ? 'manana' : 'hoy'] : [];
    const inf = !noche && hoyS && Array.isArray(hoyS.torneo_hoy) ? hoyS.torneo_hoy : [];
    const key = (x) => norm(x).replace(/^(po|pr|pb|ab|a|b|f|p) · /, '').replace(/[^a-z0-9]/g, '');
    const igual = (x, y) => { const a = key(x), b = key(y); return !!a && !!b && (a === b || a.includes(b) || b.includes(a)); };
    const nombres = [];
    tors.map((e) => { const t = torneoName(e); return (t.codigo ? t.codigo + ' · ' : '') + t.nombre; }).concat(gm.map((g) => g.nombre))
      .forEach((x) => { if (!nombres.some((y) => igual(x, y))) nombres.push(x); });
    if (nombres.length) {
      cards.push(cardOp(noche ? 'Torneo de mañana' : 'Torneo de hoy', nombres.map((n) => {
        const g = gm.find((x) => igual(x.nombre, n));
        const i = inf.find((x) => igual(x.nombre || '', n));
        const datos = [];
        if (g && g.salida) datos.push('salida ' + g.salida);
        if (g && typeof g.inscritos === 'number') datos.push(g.inscritos + (typeof g.plazas === 'number' ? ' de ' + g.plazas : '') + ' inscritos' + (g.espera ? ' · ' + g.espera + ' en espera' : ''));
        if (i && i.bandera) datos.push('bandera ' + i.bandera);
        if (i && typeof i.asuntos === 'number' && i.asuntos > 0) datos.push(i.asuntos + (i.asuntos === 1 ? ' asunto abierto' : ' asuntos abiertos'));
        return '<p><b>' + esc(n) + '</b>' + (datos.length ? '<br><span class="muted">' + esc(datos.join(' · ')) + '</span>' : '') + '</p>';
      }).join(''), !gm.length ? 'Inscritos y salidas desde GolfManager cuando los torneos se gestionen allí.' : ''));
    }
    // Golf: green fees, ocupación, internacionales (desde el 02/11)
    const n = hoyS && hoyS.negocio || {};
    const jv = jugadoresVivo(); // P110: jugadores de hoy en vivo (GolfManager vía D4); si no, el Informe Diario
    const kp = [['Green fees ayer', n.green_fees_ayer != null ? String(n.green_fees_ayer) : null], ['Ocupación hoy' + (n.ocupacion_hoy != null && hoyS && hoyS.informe_hora ? ' · informe ' + hoyS.informe_hora : ''), n.ocupacion_hoy != null ? n.ocupacion_hoy + ' %' : null],
      jv ? ['Jugadores hoy' + (jv.hora ? ' · GolfManager ' + jv.hora : ''), String(jv.n)] : ['Jugadores hoy' + (n.jugadores_hoy != null && hoyS && hoyS.informe_hora ? ' · informe ' + hoyS.informe_hora : ''), n.jugadores_hoy != null ? String(n.jugadores_hoy) : null],
      ['Internacionales', n.cuota_internacional != null ? n.cuota_internacional + ' %' : null]];
    const algunGolf = kp.some((x) => x[1] != null);
    cards.push(cardOp('Golf', '<div class="kpis">' + kp.map(([k, x]) => '<div><b>' + esc(x == null ? '—' : x) + '</b><span>' + esc(k) + '</span></div>').join('') + '</div>',
      algunGolf ? '' : 'Sin datos hasta el paso a GolfManager (02/11).'));
    // Clientes: reclamaciones, dinero de clientes pendiente, devoluciones (sin nombres)
    const cl = hoyS && hoyS.clientes;
    if (cl) {
      const rec = cl.reclamaciones_sin_respuesta;
      cards.push(cardOp('Clientes', '<p class="sem ' + (rec > 0 ? 'bad' : rec === 0 ? 'ok' : '') + '"><b>' + (rec == null ? '—' : rec) + '</b> ' + (rec === 1 ? 'reclamación sin respuesta' : 'reclamaciones sin respuesta') + '</p>' +
        (cl.dinero_pendiente != null ? '<p><b>' + esc(cl.dinero_pendiente) + '</b> con dinero de cliente pendiente' + (cl.dinero_tipos ? '<br><span class="muted">' + esc(cl.dinero_tipos) + '</span>' : '') + '</p>' : '') +
        (cl.devoluciones_7d ? '<p class="muted">Devoluciones 7 días: ' + esc(cl.devoluciones_7d) + '</p>' : ''), '', rec > 0 ? 'bad' : ''));
    } else cards.push(cardOp('Clientes', '<p class="muted">' + (state.loaded ? 'Pendiente del Informe Diario.' : 'Cargando…') + '</p>'));
    el.innerHTML = cards.join('');
    renderTiempo(dia);
  }
  // Tiempo: solo informativo (decisión de Sr. Vela: no penaliza ni decide). Open-Meteo, coordenadas aproximadas del CNG.
  let tiempoCache = null;
  async function renderTiempo(dia) {
    const el = $('#opTiempo'); const pinta = () => { const t = tiempoCache && tiempoCache.dias && tiempoCache.dias[dia]; el.textContent = t ? (dia === ymd(today()) ? 'Hoy' : 'Mañana') + ': ' + t : ''; };
    if (tiempoCache && Date.now() - tiempoCache.at < 3 * 3600e3) { pinta(); return; }
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=40.51&longitude=-3.70&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FMadrid&forecast_days=2');
      if (!r.ok) return; const j = await r.json(); const d = j.daily || {}; const dias = {};
      (d.time || []).forEach((t, i) => { dias[t] = Math.round(d.temperature_2m_min[i]) + '–' + Math.round(d.temperature_2m_max[i]) + ' °C · lluvia ' + d.precipitation_probability_max[i] + ' % · viento ' + Math.round(d.wind_speed_10m_max[i]) + ' km/h'; });
      tiempoCache = { at: Date.now(), dias }; pinta();
    } catch (e) { /* informativo: si falla, no se muestra */ }
  }
  // P88 (31/10/2026 · Sr. Vela): cierre semanal calculado en el momento desde los datos (función semana_resumen de Supabase, sin IA).
  // Lunes: semana anterior completa; resto de días: semana en curso. Comparativa con el mismo tramo de la semana anterior.
  // Desplegado de viernes a lunes; plegado el resto. Sin dato = «no disponible», nunca 0 inventado.
  let semanaAbierta = false;
  function renderSemana() {
    const w = state.semana; const box = $('#semanaFold');
    if (!w || w.version !== 'P88') { box.hidden = true; return; }
    box.hidden = false;
    const dow = new Date().getDay();
    if (!semanaAbierta) { semanaAbierta = true; box.open = dow === 5 || dow === 6 || dow === 0 || dow === 1; }
    $('#semanaLine').textContent = (w.cerrada ? 'Semana pasada' : 'Tu semana') + ' · ' + fmtShort(w.desde) + ' a ' + fmtShort(w.hasta);
    const N = (x) => typeof x === 'number' ? x : null;
    const ref = w.cerrada ? 'semana anterior' : 'mismo tramo de la semana anterior';
    const cmp = (a, b, bueno) => {
      if (N(a) === null || N(b) === null) return '';
      const d = a - b; const c = bueno && d > 0 ? ' up' : bueno && d < 0 ? ' dn' : '';
      return '<span class="cmp' + c + '">' + (d > 0 ? '▲ +' + d : d < 0 ? '▼ ' + d : '= igual') + ' vs ' + ref + ' (' + b + ')</span>';
    };
    const num = (x) => N(x) === null ? 'no disponible' : String(x);
    // V4: la comparativa va debajo del concepto (en móvil no cabe a la derecha).
    const fila = (t, sub, r, extra) => '<li class="plain"><span>' + t + (sub ? '<span class="sub">' + sub + '</span>' : '') + (extra || '') + '</span><span class="r"><b>' + esc(r) + '</b></span></li>';
    const lista = (arr, f) => (Array.isArray(arr) ? arr : []).map(f).join('<br>');
    const dd = (x) => x ? fmtShort(x) : '';
    const an = w.anterior || {}; const eq = w.equipo || {};
    let html = '';
    html += fila('Cerradas por ti', N(w.cerradas_solas) ? w.cerradas_solas + (w.cerradas_solas === 1 ? ' se cerró sola' : ' se cerraron solas') : '', num(w.cerradas), cmp(w.cerradas, an.cerradas, true));
    html += fila('Entraron nuevas', '', num(w.entraron), cmp(w.entraron, an.entraron, false));
    html += fila('El equipo resolvió', N(eq.resueltos) === null ? 'sin revisiones del buzón esta semana' : 'hilos del buzón · ' + eq.dias_con_dato + (eq.dias_con_dato === 1 ? ' día con dato' : ' días con dato') + (N(eq.pendientes_ahora) !== null ? ' · ' + eq.pendientes_ahora + (eq.pendientes_ahora === 1 ? ' pendiente ahora' : ' pendientes ahora') : ''), num(eq.resueltos), cmp(eq.resueltos, an.equipo_resueltos, true));
    if (N(w.cerradas_personal)) html += fila('Personales cerradas', '', String(w.cerradas_personal));
    if (Array.isArray(w.parados) && w.parados.length) html += fila('Parados más de 7 días', lista(w.parados, (x) => esc(x.titulo) + (x.persona ? ' · ' + esc(x.persona) : '') + ' · ' + x.dias + ' d'), String(w.parados.length));
    if (Array.isArray(w.delegado_vencido) && w.delegado_vencido.length) html += fila('Encargos vencidos', lista(w.delegado_vencido, (x) => esc(x.titulo) + (x.persona ? ' · ' + esc(x.persona) : '') + ' · ' + esc(dd(x.fecha))), String(w.delegado_vencido.length));
    const p = w.proxima || {};
    html += '<li class="plain dia"><span class="label">Semana que viene · ' + esc(dd(p.desde)) + ' a ' + esc(dd(p.hasta)) + '</span><span></span></li>';
    const pl = p.plazos || [], en = p.encargos || [], to = p.torneos || [];
    if (pl.length) html += fila('Tus plazos', lista(pl, (x) => esc(dd(x.fecha)) + ' · ' + esc(x.titulo)), String(pl.length));
    if (en.length) html += fila('Encargos que vencen', lista(en, (x) => esc(dd(x.fecha)) + ' · ' + esc(x.titulo) + (x.persona ? ' · ' + esc(x.persona) : '')), String(en.length));
    if (to.length) html += fila('Torneos', lista(to, (x) => { const t = torneoName({ titulo: x.titulo }); return esc(x.dia_fin && x.dia_fin !== x.dia ? dd(x.dia) + '–' + parseYmd(x.dia_fin).getDate() : dd(x.dia)) + ' · ' + esc((t.codigo ? t.codigo + ' · ' : '') + t.nombre); }), String(to.length));
    if (!pl.length && !en.length && !to.length) html += '<li class="plain"><span class="muted">Nada con fecha: ni plazos tuyos, ni encargos, ni torneos.</span><span></span></li>';
    html += '<li class="plain"><span class="muted" style="font-size:12px">Calculado ' + esc(hhmm(w.calculado)) + ' con tus asuntos, el buzón y el calendario.</span><span></span></li>';
    $('#semana').innerHTML = html;
  }
  function renderAll() { /* P170: la tarjeta «libreta» de la conversación se pinta con los datos nuevos */ if (chat && chat.listo && chAbierto()) setTimeout(chatPintar, 0); header(); renderScore(); renderFresh(); renderBiz(); renderOperacion(); renderTiles(); renderTurnos(); renderSemana(); renderParte(); renderFirma(); renderAgenda(); renderDelegado(); renderEquipo(); renderRadar(); renderLibreta(); renderPerVenc(); renderFolds(); renderHecho(); renderClientes(); renderAreas(); renderIncidencias(); renderVigilar(); renderTendencia(); renderResumenes(); renderReuniones(); renderTorneos(); /* V10 (P190) */ try { if (window.DP10 && window.DP10.render) window.DP10.render(); } catch (e) { console.error('V10', e); } }

  // ---------- datos ----------
  function showBanner(msg, err) { const b = $('#banner'); b.textContent = msg; b.className = 'banner' + (err ? ' err' : ''); b.hidden = !msg; }
  async function loadTable(t) {
    // P88: el cierre semanal se calcula en Supabase (semana_resumen) cada vez que se carga; ya no se lee de `cierres`.
    if (t === 'semana') { const { data, error } = await sb.rpc('semana_resumen'); if (!error) state.semana = data || null; return; }
    const hoy = ymd(addDays(today(), -1));
    let q;
    if (t === 'asuntos') q = sb.from('asuntos').select('*');
    else if (t === 'agenda') q = sb.from('agenda').select('*').gte('dia_fin', hoy).order('dia');
    else if (t === 'prep') q = sb.from('prep').select('*').gte('fecha', hoy);
    else if (t === 'briefings') q = sb.from('briefings').select('*').order('at', { ascending: false }).limit(2);
    else if (t === 'revisiones') q = sb.from('revisiones').select('*').order('at', { ascending: false }).limit(1);
    else if (t === 'libreta') q = sb.from('libreta').select('*').order('at', { ascending: false }).limit(20);
    else if (t === 'sync') q = sb.from('sync').select('*').order('id', { ascending: false }).limit(1);
    else if (t === 'negocio_vivo') q = sb.from('negocio_vivo').select('*').eq('id', 'reservas').limit(1);
    else if (t === 'solicitudes') q = sb.from('solicitudes').select('*').or('estado.eq.pendiente,and(estado.eq.error,hecha_at.gt.' + new Date(Date.now() - 864e5).toISOString() + ')');
    else return;
    const { data, error } = await q;
    if (error) { state.loadErr = true; if (!state.snapAt && !state.loadedAt) showBanner('No se pudieron cargar tus datos (' + error.message + '). Comprueba la conexión.', true); return; }
    if (t === 'asuntos') state.items = data.map((x) => (enCurso.has(x.id) ? Object.assign(x, enCurso.get(x.id)) : x)); // P247: una lectura lanzada antes de guardar no resucita lo que se acaba de cerrar
    else if (t === 'agenda') state.events = data.filter((e) => e.mi_respuesta !== 'declined'); // P253: lo que has dicho que no vas deja de salir
    else if (t === 'prep') { const m = {}; data.forEach((p) => { m[p.id] = p; }); state.prep = m; }
    else if (t === 'briefings') { state.briefing = data[0] || null; state.briefingPrev = data[1] || null; }
    else if (t === 'revisiones') state.revision = data[0] || null;
    else if (t === 'libreta') state.libreta = data;
    else if (t === 'solicitudes') state.solicitudes = data;
    else if (t === 'sync') state.sync = data[0] || null;
    else if (t === 'negocio_vivo') state.vivo = data[0] || null;
  }
  const TABLES = ['asuntos', 'agenda', 'prep', 'briefings', 'revisiones', 'libreta', 'solicitudes', 'sync', 'negocio_vivo'];
  const SEMANA_DE = ['asuntos', 'agenda', 'revisiones'];
  async function loadAll() {
    state.loadErr = false;
    await Promise.all(TABLES.concat('semana').map(loadTable));
    // V6: si carga bien, se guarda el estado; si no hay red, se sigue viendo el último con su hora.
    if (!state.loadErr) { state.snapAt = null; state.loadedAt = Date.now(); await loadHist(); await loadExtra(); saveSnap(); showBanner(''); }
    else { if (!state.snapAt && state.loadedAt) state.snapAt = state.loadedAt; if (state.snapAt) showBanner(snapTxt(), true); }
    state.loaded = true; renderAll();
  }
  let channel = null, reloadTimer = {};
  function subscribe() {
    if (channel) return;
    channel = sb.channel('despacho');
    TABLES.forEach((t) => channel.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => {
      clearTimeout(reloadTimer[t]); reloadTimer[t] = setTimeout(async () => { await loadTable(t); if (SEMANA_DE.includes(t)) await loadTable('semana'); renderAll(); }, 250);
    }));
    channel.subscribe();
    chatArranque(); // P170
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#appView') && !$('#appView').hidden) loadAll(); });

  // P247: el cambio se ve al instante y se guarda detrás. Si Supabase no lo guarda, vuelve a como estaba y lo dice.
  const enCurso = new Map();
  async function patch(it, data) {
    const id = it.id; const antes = {}; const base = state.items.find((x) => x.id === id) || it;
    Object.keys(data).forEach((k) => { antes[k] = base[k] === undefined ? null : base[k]; });
    const pon = (d) => { Object.assign(it, d); const v = state.items.find((x) => x.id === id); if (v && v !== it) Object.assign(v, d); renderAll(); };
    const marca = Object.assign({}, enCurso.get(id), data); enCurso.set(id, marca); pon(data);
    let error = null;
    try { const r = await sb.from('asuntos').update(data).eq('id', id).select('id'); error = r.error || (Array.isArray(r.data) && !r.data.length ? { message: 'el asunto ya no está o la sesión ha caducado' } : null); } catch (e) { error = e; }
    const suelta = () => { if (enCurso.get(id) === marca) enCurso.delete(id); };
    if (error) { const ultimo = enCurso.get(id) === marca; suelta(); if (ultimo) pon(antes); showBanner('No se pudo guardar el cambio (' + (error.message || 'sin conexión') + ').', true); return false; }
    setTimeout(suelta, 5000); return true;
  }
  function newItem(p) {
    return { titulo: p.titulo, tipo: p.tipo || 'tarea', ambito: p.ambito || 'cng', prioridad: p.prioridad || 'normal', estado: 'pendiente',
      fecha_limite: p.fecha_limite || null, persona: p.persona || null, recurrencia: p.recurrencia || null, detalle: p.detalle || null, tema: p.tema || null,
      relacionado_con: p.relacionado_con || null, libreta_id: p.libreta_id || null, origen: p.origen || 'app' };
  }
  // V6: al marcar hecho sale un aviso con «Deshacer» durante unos segundos.
  // P247: un mismo hilo puede tener dos seguimientos (el del agente de correo y el encargo al reenviarlo): se cierran juntos.
  const esSeguimientoDeHilo = (x) => x.origen === 'agente_correo' || /^enc-/.test(String(x.id));
  async function markDone(it) {
    const otros = it.hilo_id && esSeguimientoDeHilo(it) ? cng().filter((x) => x.id !== it.id && x.hilo_id === it.hilo_id && open(x) && esSeguimientoDeHilo(x)) : [];
    const cierre = { estado: 'hecho', hecho_at: new Date().toISOString() };
    const res = await Promise.all([it].concat(otros).map((x) => patch(x, cierre)));
    if (!res[0]) return;
    const cerrados = otros.filter((x, i) => res[i + 1]);
    let nextId = null;
    if (it.tipo === 'vencimiento' && it.recurrencia && it.fecha_limite) {
      const next = addRecurrence(it.fecha_limite, it.recurrencia);
      if (next) { const { data } = await sb.from('asuntos').insert(newItem({ titulo: it.titulo, tipo: 'vencimiento', ambito: it.ambito, prioridad: it.prioridad, fecha_limite: next, recurrencia: it.recurrencia, detalle: it.detalle, origen: 'recurrencia' })).select('id').single(); nextId = data && data.id ? data.id : null; }
    }
    toast('Hecho: ' + tituloDe(it).slice(0, 90) + (cerrados.length ? ' (y su encargo)' : ''), async () => {
      if (nextId) { await sb.from('asuntos').delete().eq('id', nextId); state.items = state.items.filter((x) => x.id !== nextId); }
      await Promise.all([it].concat(cerrados).map((x) => patch(x, { estado: 'pendiente', hecho_at: null })));
    });
  }

  // ---------- acciones ----------
  let ultimoHecho = 0;
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]'); if (!btn) return;
    const host = btn.closest('[data-id]'); if (!host) return;
    const it = state.items.find((x) => x.id === host.dataset.id); if (!it) return;
    const a = btn.dataset.action;
    if (a === 'more') { state.openMore = state.openMore || new Set(); const o = host.classList.toggle('open'); if (o) state.openMore.add(it.id); else state.openMore.delete(it.id); btn.textContent = o ? 'Menos' : 'Más'; return; }
    if (a === 'totask') { patch(it, { tipo: 'tarea', prioridad: it.prioridad || 'normal', tema: null }); return; }
    if (a === 'done') { if (Date.now() - ultimoHecho < 600) return; ultimoHecho = Date.now(); markDone(it); } // P247: una doble pulsación no cierra también el siguiente
    else if (a === 'reopen') patch(it, { estado: 'pendiente', hecho_at: null });
    else if (a === 'edit') openEditor(it);
    else if (a === 'mail') openMail(it, 'borrador');
    else if (a === 'fwd') openFwd(it);
    else if (a === 'nudge') openMail(it, 'recordatorio');
    else if (a === 'later') openLater(it);
  });

  // ---------- soltar ----------
  try { const d = localStorage.getItem('dp.suelta'); if (d) $('#suelta').value = d; } catch (e) {}
  $('#suelta').addEventListener('input', () => { try { localStorage.setItem('dp.suelta', $('#suelta').value); } catch (e) {} });
  function sStatus(m, err) { const s = $('#soltarStatus'); s.textContent = m || ''; s.classList.toggle('err', !!err); }
  const TIPOS = ['tarea', 'seguimiento', 'hablar', 'idea', 'vencimiento'];
  function cleanOut(o) {
    return { tipo: TIPOS.includes(o.tipo) ? o.tipo : 'tarea', titulo: String(o.titulo || '').trim().slice(0, 160), ambito: o.ambito === 'personal' ? 'personal' : 'cng',
      prioridad: ['urgente', 'alta', 'normal', 'baja'].includes(o.prioridad) ? o.prioridad : 'normal', fecha_limite: parseYmd(o.fecha_limite) ? String(o.fecha_limite).slice(0, 10) : null,
      persona: o.persona ? String(o.persona).trim().slice(0, 80) : null, tema: o.tema ? String(o.tema).trim().slice(0, 60) : null,
      detalle: o.detalle ? String(o.detalle).trim().slice(0, 300) : null, relacionado_id: o.relacionado_id ? String(o.relacionado_id) : null,
      recurrencia: ['semanal', 'mensual', 'trimestral', 'anual'].includes(o.recurrencia) ? o.recurrencia : null };
  }
  // Ordenar al instante con n8n si está configurado; si no, queda para la tarea de cada hora.
  async function ordenarAhora(entry) {
    if (!CONFIG.ordenarUrl) return false;
    const { data: { session } } = await sb.auth.getSession(); if (!session) return false;
    const abiertos = state.items.filter(open).slice(0, 80).map((it) => ({ id: it.id, titulo: it.titulo, tipo: it.tipo, persona: it.persona || null, ambito: it.ambito }));
    const temas = Array.from(new Set(state.items.filter((it) => it.tipo === 'idea' && it.tema).map((it) => it.tema)));
    const reuniones = state.events.filter((e) => !e.todo_el_dia).slice(0, 30).map((e) => e.dia + ' ' + e.titulo);
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(CONFIG.ordenarUrl, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token },
        body: JSON.stringify({ texto: entry.texto, hoy: ymd(today()), abiertos, temas, reuniones }) });
      if (!r.ok) return false;
      const out = await r.json();
      const outs = (out && Array.isArray(out.salidas) ? out.salidas : []).map(cleanOut).filter((o) => o.titulo);
      if (!outs.length) return false;
      const salidas = [];
      for (const o of outs) {
        const rel = o.relacionado_id ? state.items.find((x) => x.id === o.relacionado_id) : null;
        if (rel && open(rel) && o.tipo !== 'idea' && o.tipo !== 'hablar') {
          const now = new Date(); const upd = { novedad: pad(now.getHours()) + ':' + pad(now.getMinutes()) + ' · de tu Libreta: ' + o.titulo };
          if (o.fecha_limite && !rel.fecha_limite) upd.fecha_limite = o.fecha_limite;
          await sb.from('asuntos').update(upd).eq('id', rel.id);
          salidas.push({ item_id: rel.id, tipo: rel.tipo || 'tarea', titulo: o.titulo, ambito: rel.ambito || 'cng', persona: o.persona, fecha_limite: o.fecha_limite, tema: null, relacionado: rel.titulo, sumado: true });
          continue;
        }
        const doc = newItem({ titulo: o.titulo, tipo: o.tipo, ambito: o.ambito, prioridad: o.prioridad, fecha_limite: o.fecha_limite, persona: o.persona, tema: o.tipo === 'idea' ? (o.tema || 'Sin tema') : null,
          detalle: o.detalle, recurrencia: o.recurrencia, relacionado_con: rel ? rel.id : null, libreta_id: entry.id, origen: 'libreta' });
        const { data: ins, error } = await sb.from('asuntos').insert(doc).select('id').single();
        if (error) throw error;
        salidas.push({ item_id: ins.id, tipo: o.tipo, titulo: o.titulo, ambito: o.ambito, persona: o.persona, fecha_limite: o.fecha_limite, tema: doc.tema, relacionado: rel ? rel.titulo : null, sumado: false });
      }
      await sb.from('libreta').update({ estado: 'ordenada', salidas, ordenada_at: new Date().toISOString() }).eq('id', entry.id);
      return salidas.length;
    } catch (e) { return false; } finally { clearTimeout(to); }
  }
  $('#btnSoltar').addEventListener('click', async () => {
    const texto = $('#suelta').value.trim(); if (!texto || state.busy) return;
    stopMic();
    // V6 · incidencia del día: con el botón «Incidencia» marcado, o si empiezas diciendo «incidencia…», se apunta directamente
    // en Centro › Incidencias (no pasa por la Libreta, así no se duplica como tarea).
    const incOn = $('#chipInc').getAttribute('aria-pressed') === 'true'; const incRe = /^\s*incidencia\b[\s:,.;-]*/i;
    if (incOn || incRe.test(texto)) {
      const titulo = texto.replace(incRe, '').trim().replace(/^./, (c) => c.toUpperCase()).slice(0, 160);
      if (!titulo) { sStatus('Di o escribe qué ha pasado.', true); return; }
      state.busy = true; $('#btnSoltar').disabled = true; sStatus('Guardando…');
      const doc = newItem({ titulo, tipo: 'tarea', ambito: 'cng', prioridad: 'alta', origen: 'app' }); doc.extra = { incidencia: true };
      const { error: e2 } = await sb.from('asuntos').insert(doc);
      state.busy = false; $('#btnSoltar').disabled = false;
      if (e2) { sStatus('No se pudo guardar (' + e2.message + '). El texto sigue en la caja.', true); return; }
      $('#suelta').value = ''; try { localStorage.removeItem('dp.suelta'); } catch (e) {} $('#chipInc').setAttribute('aria-pressed', 'false');
      sStatus('Incidencia apuntada.'); await loadTable('asuntos'); renderAll(); setTimeout(() => { sStatus(''); closeSoltar(); }, 1100); return;
    }
    state.busy = true; $('#btnSoltar').disabled = true; sStatus('Guardando…');
    const { data: entry, error } = await sb.from('libreta').insert({ texto, estado: 'sin_ordenar', origen: 'app' }).select('*').single();
    if (error) { sStatus('No se pudo guardar (' + error.message + '). El texto sigue en la caja.', true); state.busy = false; $('#btnSoltar').disabled = false; return; }
    $('#suelta').value = ''; try { localStorage.removeItem('dp.suelta'); } catch (e) {}
    sStatus(CONFIG.ordenarUrl ? 'Guardado. Ordenando…' : 'Guardado. Lo ordeno en unos minutos.');
    const n = await ordenarAhora(entry);
    if (CONFIG.ordenarUrl) sStatus(n ? (n === 1 ? 'Ordenado: 1 elemento.' : 'Ordenado: ' + n + ' elementos.') : 'Guardado. No he podido ordenarlo ahora; lo hago en unos minutos.');
    state.busy = false; $('#btnSoltar').disabled = false;
    await loadTable('libreta'); await loadTable('asuntos'); renderAll(); setTimeout(() => { sStatus(''); closeSoltar(); }, 1400);
  });

  // ---------- dictado (si Safari lo permite; si no, el micrófono del teclado) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, recBase = '';
  if (SR) $('#btnMic').hidden = false;
  function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} } }
  $('#btnMic').addEventListener('click', () => {
    if (rec) { stopMic(); return; }
    try { rec = new SR(); } catch (e) { $('#btnMic').hidden = true; return; }
    rec.lang = 'es-ES'; rec.interimResults = true; rec.continuous = true;
    recBase = $('#suelta').value ? $('#suelta').value.replace(/\s*$/, ' ') : '';
    rec.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; $('#suelta').value = recBase + t; };
    rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { sStatus('El dictado no está permitido aquí: usa el micrófono del teclado.', true); $('#btnMic').hidden = true; try { $('#suelta').focus(); } catch (e2) {} } };
    rec.onend = () => { rec = null; $('#btnMic').setAttribute('aria-pressed', 'false'); try { localStorage.setItem('dp.suelta', $('#suelta').value); } catch (e) {} };
    $('#btnMic').setAttribute('aria-pressed', 'true');
    try { rec.start(); } catch (e) { rec = null; $('#btnMic').setAttribute('aria-pressed', 'false'); }
  });

  // ---------- editor ----------
  function openEditor(it) {
    state.editing = it;
    $('#edTitulo').value = it.titulo || ''; $('#edTipo').value = KIND[it.tipo] ? it.tipo : 'tarea'; $('#edAmbito').value = it.ambito || 'cng';
    $('#edPrio').value = it.prioridad || 'normal'; $('#edFecha').value = it.fecha_limite || ''; $('#edPersona').value = it.persona || ''; $('#edPara').value = it.para || '';
    $('#edTema').value = it.tema || ''; $('#edRec').value = it.recurrencia || ''; $('#edDetalle').value = it.detalle || ''; $('#edStatus').textContent = '';
    // V4: aplazada hasta y «esperando a» (otro asunto abierto del mismo ámbito).
    $('#edPosp').value = it.pospuesto_hasta || '';
    const sel = $('#edBloq'); const otros = state.items.filter((x) => open(x) && x.id !== it.id && (x.ambito || 'cng') === (it.ambito || 'cng') && x.tipo !== 'idea').sort((a, b) => norm(a.titulo).localeCompare(norm(b.titulo)));
    sel.innerHTML = '<option value="">Nada</option>' + otros.map((x) => '<option value="' + esc(x.id) + '">' + esc(String(x.titulo || '').slice(0, 70)) + '</option>').join('');
    sel.value = it.bloqueado_por && otros.some((x) => x.id === it.bloqueado_por) ? it.bloqueado_por : '';
    $('#edDelete').textContent = 'Eliminar'; $('#edDelete').dataset.armed = '';
    $('#edFwd').hidden = !it.enlace || !open(it) || !!pendingRequest(it);
    $('#overlay').hidden = false;
  }
  function closeEditor() { $('#overlay').hidden = true; state.editing = null; }
  $('#edCancel').addEventListener('click', closeEditor);
  $('#overlay').addEventListener('click', (e) => { if (e.target === $('#overlay')) closeEditor(); });
  $('#edSave').addEventListener('click', async () => {
    if (!state.editing) return;
    const titulo = $('#edTitulo').value.trim(); if (!titulo) { $('#edStatus').textContent = 'El título no puede estar vacío.'; return; }
    const data = { titulo, tipo: $('#edTipo').value, ambito: $('#edAmbito').value, prioridad: $('#edPrio').value, fecha_limite: $('#edFecha').value || null,
      persona: $('#edPersona').value.trim() || null, para: $('#edPara').value.trim() || null, tema: $('#edTema').value.trim() || null,
      recurrencia: $('#edRec').value || null, detalle: $('#edDetalle').value.trim() || null,
      pospuesto_hasta: $('#edPosp').value || null, bloqueado_por: $('#edBloq').value || null };
    const ex = state.editing.extra; if (ex && ex.plazo_auto && data.fecha_limite !== (state.editing.fecha_limite ? String(state.editing.fecha_limite).slice(0, 10) : null)) data.extra = Object.assign({}, ex, { plazo_auto: false }); // P247: plazo puesto a mano
    $('#edSave').disabled = true;
    const { error } = await sb.from('asuntos').update(data).eq('id', state.editing.id);
    $('#edSave').disabled = false;
    if (error) $('#edStatus').textContent = 'No se pudo guardar (' + error.message + ').';
    else { Object.assign(state.editing, data); closeEditor(); renderAll(); }
  });
  $('#edDelete').addEventListener('click', async () => {
    const b = $('#edDelete');
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = '¿Seguro? Eliminar'; return; }
    if (!state.editing) return;
    const { error } = await sb.from('asuntos').delete().eq('id', state.editing.id);
    if (error) $('#edStatus').textContent = 'No se pudo eliminar (' + error.message + ').';
    else { state.items = state.items.filter((x) => x.id !== state.editing.id); closeEditor(); renderAll(); }
  });

  // ---------- aplazar (V4) ----------
  function nextMonday() { const d = today(); const n = (8 - d.getDay()) % 7 || 7; return addDays(d, n); }
  function openLater(it) {
    state.laterItem = it;
    $('#lTitle').textContent = 'Aplazar';
    $('#lSub').textContent = '«' + String(it.titulo || '').slice(0, 90) + '». ' + (it.pospuesto_hasta && daysUntil(it.pospuesto_hasta) > 0 ? 'Ahora está aplazada hasta ' + relDate(it.pospuesto_hasta) + '. Sigue en tu lista, pero no te la pongo delante hasta entonces.' : 'Sigue en tu lista, pero no te la pongo delante hasta ese día.');
    $('#lFecha').value = ''; $('#lStatus').textContent = ''; $('#lOk').disabled = false; $('#lQuitar').hidden = !snoozed(it);
    if (!$('#overlay').hidden) closeEditor();
    $('#laterOverlay').hidden = false;
  }
  function closeLater() { $('#laterOverlay').hidden = true; state.laterItem = null; }
  async function aplazar(hasta) { const it = state.laterItem; if (!it) return; $('#lOk').disabled = true; await patch(it, { pospuesto_hasta: hasta }); closeLater(); }
  $('#laterOverlay').addEventListener('click', (e) => { if (e.target === $('#laterOverlay')) { closeLater(); return; } const b = e.target.closest('[data-later]'); if (!b) return; const v = b.dataset.later; aplazar(ymd(v === 'lunes' ? nextMonday() : addDays(today(), Number(v)))); });
  $('#lOk').addEventListener('click', () => { const v = $('#lFecha').value; if (!v) { $('#lStatus').textContent = 'Elige un día o pulsa una de las opciones.'; return; } if (daysUntil(v) <= 0) { $('#lStatus').textContent = 'Tiene que ser un día posterior a hoy.'; return; } aplazar(v); });
  $('#lQuitar').addEventListener('click', () => aplazar(null));
  $('#lCancel').addEventListener('click', closeLater);

  // ---------- Personal · próximos 30 días (V4) ----------
  function perVencList() {
    const fin = ymd(addDays(today(), 30));
    return per().filter((it) => open(it) && it.tipo !== 'idea' && it.fecha_limite && it.fecha_limite <= fin && !snoozed(it)).sort((a, b) => String(a.fecha_limite).localeCompare(String(b.fecha_limite)));
  }
  function renderPerVenc() {
    const el = $('#perVenc'); if (!el) return; const list = perVencList();
    const venc = list.filter((it) => daysUntil(it.fecha_limite) < 0).length;
    const n = $('#nPerVenc'); if (n) n.textContent = list.length ? list.length + (venc ? ' · ' + venc + (venc === 1 ? ' vencido' : ' vencidos') : '') : '';
    const REC = { semanal: 'cada semana', mensual: 'cada mes', trimestral: 'cada trimestre', anual: 'cada año' };
    el.innerHTML = list.length ? list.map((it) => { const d = parseYmd(it.fecha_limite); const nd = daysUntil(it.fecha_limite);
      return '<div class="vrow' + (nd < 0 ? ' late' : nd <= 3 ? ' soon' : '') + '" data-id="' + esc(it.id) + '"><span class="vd"><b>' + d.getDate() + '</b><small>' + MES3[d.getMonth()] + '</small></span>' +
        '<span class="vt" data-action="edit">' + esc(it.titulo) + '<small>' + esc([nd < 0 ? 'vencido ' + relDate(it.fecha_limite) : nd === 0 ? 'hoy' : nd === 1 ? 'mañana' : 'en ' + nd + ' días', it.tipo === 'vencimiento' ? 'vencimiento' : '', REC[it.recurrencia] || ''].filter(Boolean).join(' · ')) + '</small></span>' +
        '<button class="tick" data-action="done" aria-label="Marcar como hecho"></button></div>'; }).join('')
      : '<p class="empty-s">Nada que venza en los próximos 30 días. Suelta «seguro del coche el 12 de diciembre, cada año» y aparecerá aquí.</p>';
  }

  // ---------- pedir borrador ----------
  function openMail(it, tipo) {
    state.mailItem = { it, tipo };
    $('#mTitle').textContent = (tipo === 'recordatorio' ? 'Pedir recordatorio · ' : 'Pedir borrador · ') + (it.titulo || '');
    $('#mInstr').value = ''; $('#mStatus').textContent = ''; $('#mPedir').disabled = false;
    $('#mailOverlay').hidden = false;
  }
  function closeMail() { $('#mailOverlay').hidden = true; state.mailItem = null; }
  $('#mCancel').addEventListener('click', closeMail);
  $('#mailOverlay').addEventListener('click', (e) => { if (e.target === $('#mailOverlay')) closeMail(); });
  $('#mPedir').addEventListener('click', async () => {
    if (!state.mailItem) return;
    $('#mPedir').disabled = true;
    const { it, tipo } = state.mailItem;
    const { error } = await sb.from('solicitudes').insert({ tipo, asunto_id: it.id, instrucciones: $('#mInstr').value.trim() || null });
    if (error) { $('#mStatus').textContent = 'No se pudo pedir (' + error.message + ').'; $('#mPedir').disabled = false; return; }
    closeMail(); await loadTable('solicitudes'); renderAll();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key !== 'Escape') return; if (!$('#laterOverlay').hidden) closeLater(); else if (!$('#fwdOverlay').hidden) closeFwd(); else if (!$('#mailOverlay').hidden) closeMail(); else if (!$('#overlay').hidden) closeEditor(); });

  // ---------- pasar al equipo (V1 · 18/10/2026) ----------
  // P199 (12/12/2026 · Sr. Vela): reenvía directamente, sin borrador ni firma (solo su nota si la escribe). Por defecto a __CORREO_2__.
  function openFwd(it) {
    state.fwdItem = it;
    $('#fTitle').textContent = 'Pasar al equipo · ' + (it.titulo || '');
    $('#fAyuda').textContent = it.equipo
      ? 'Reenvía el hilo tal cual, sin firma: solo tu nota si la escribes. Se envía al momento. Lo vigilo como encargo durante 2 días laborables: si el equipo responde se cierra solo; si no, te aviso en «A tu firma».'
      : 'Reenvía el correo original tal cual, sin firma: solo tu nota si la escribes. Se envía al momento. Pasa a «Delegado y en espera» con plazo de 2 días laborables: si el equipo responde se cierra solo; si no, te aviso en «A tu firma».';
    aplicarCorreos(document); $('#fPara').value = correo('__CORREO_2__') || '__CORREO_2__'; $('#fOtroWrap').hidden = true; $('#fOtro').value = '';
    $('#fNota').value = ''; $('#fStatus').textContent = ''; $('#fPedir').disabled = false;
    if (!$('#overlay').hidden) closeEditor();
    $('#fwdOverlay').hidden = false;
  }
  function closeFwd() { $('#fwdOverlay').hidden = true; state.fwdItem = null; }
  $('#edFwd').addEventListener('click', () => { if (state.editing) openFwd(state.editing); });
  $('#fPara').addEventListener('change', () => { $('#fOtroWrap').hidden = $('#fPara').value !== 'otro'; });
  $('#fCancel').addEventListener('click', closeFwd);
  $('#fwdOverlay').addEventListener('click', (e) => { if (e.target === $('#fwdOverlay')) closeFwd(); });
  $('#equipo').addEventListener('click', (e) => {
    const b = e.target.closest('[data-eqfwd]'); if (!b) return;
    const p = (state.eqPend || [])[Number(b.dataset.eqfwd)]; if (!p || !p.enlace) return;
    openFwd({ equipo: true, titulo: eqAsunto(p), enlace: p.enlace });
  });
  // V12 (P198): «Pasar» desde Reclamaciones y Dinero (sin asunto propio: se trata como un correo del equipo).
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-casofwd]'); if (!b) return; openFwd({ equipo: true, titulo: b.dataset.t || 'Correo', enlace: b.dataset.casofwd }); });
  $('#fPedir').addEventListener('click', async () => {
    const it = state.fwdItem; if (!it) return;
    const sel = $('#fPara'); const otro = sel.value === 'otro';
    const para = (otro ? $('#fOtro').value : sel.value).trim().toLowerCase();
    if (/__correo_\d+__/.test(para)) { $('#fStatus').textContent = 'Aún no se han cargado los correos del equipo: vuelve a intentarlo con conexión.'; cargarCorreos(); return; }
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(para)) { $('#fStatus').textContent = 'Escribe un correo válido.'; return; }
    const nombre = otro ? para : sel.options[sel.selectedIndex].dataset.nombre || para;
    $('#fPedir').disabled = true;
    const { error } = await sb.from('solicitudes').insert({ tipo: 'reenvio', asunto_id: it.equipo ? null : it.id, enlace: it.equipo ? it.enlace : null, para, para_nombre: nombre, instrucciones: $('#fNota').value.trim() || null });
    if (error) { $('#fStatus').textContent = 'No se pudo pedir (' + error.message + ').'; $('#fPedir').disabled = false; return; }
    closeFwd(); await loadTable('solicitudes'); renderAll();
  });
  // P195 (12/12/2026 · Sr. Vela): «Cerrar» un hilo sin contestar (ya hablado por teléfono, en persona…). Pide a despacho-procesar
  // que ponga la etiqueta «00 Cerrado» en Gmail; no envía nada al cliente. Un cierre no cuenta como respuesta. Devuelve true si se pidió.
  async function pedirCierre(p, motivo) {
    if (!p || !p.enlace) return false;
    if (state.solicitudes.some((s) => s.tipo === 'cerrar' && s.estado === 'pendiente' && s.enlace === p.enlace)) return true;
    const { error } = await sb.from('solicitudes').insert({ tipo: 'cerrar', asunto_id: null, enlace: p.enlace, instrucciones: [eqAsunto(p), motivo].filter(Boolean).join(' · ') || null });
    if (error) { toast('No se pudo pedir el cierre (' + error.message + ').'); return false; }
    await loadTable('solicitudes'); renderAll(); return true;
  }
  // P253: anular una reunión que convocas (modo «anular») o decir que no vas a la de otra persona (modo «declinar»).
  // La hace Google Calendar a través de despacho-anular → n8n D1. Devuelve { ok, texto } cuando Google lo confirma o falla.
  async function pedirAnular(e, modo) {
    let id;
    try {
      const r = await sb.from('solicitudes').insert({ tipo: 'anular', evento: { id: e.id, inicio: e.inicio, titulo: e.titulo || '', modo } }).select('id').single();
      if (r.error) return { ok: false, texto: 'No se ha podido pedir (' + r.error.message + ').' };
      id = r.data.id;
    } catch (x) { return { ok: false, texto: 'Sin conexión. No se ha tocado la reunión.' }; }
    for (let i = 0; i < 30; i++) {
      await new Promise((ok) => setTimeout(ok, 1500));
      try {
        const { data } = await sb.from('solicitudes').select('estado,resultado').eq('id', id).single();
        if (data && data.estado === 'hecha') { await Promise.all([loadTable('agenda'), loadTable('prep')]); renderAll(); return { ok: true, texto: data.resultado || '' }; }
        if (data && data.estado === 'error') return { ok: false, texto: data.resultado || 'No se ha podido hacer.' };
      } catch (x) { /* se vuelve a mirar */ }
    }
    return { ok: false, texto: 'Google Calendar aún no lo ha confirmado. Compruébalo allí antes de repetirlo.' };
  }
  function cierrePedido(enlace) { return state.solicitudes.find((s) => s.tipo === 'cerrar' && (s.estado === 'pendiente' || s.estado === 'error') && s.enlace === enlace) || null; }


  // ================= V6 (21/11/2026 · Sr. Vela) =================
  // Tablero de inicio en casillas, cuatro pestañas con barra inferior, color solo cuando algo pide atención, novedades desde la
  // última visita, modo torneo, dato caducado a la vista, tendencia de 7 días, Clientes con su detalle cuando el informe lo envíe,
  // incidencias dictadas, deshacer al marcar hecho y último estado guardado para abrir sin cobertura.
  const svg = (d, s) => '<svg aria-hidden="true" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const I_GO = '<path d="M9 6l6 6-6 6"></path>';
  const lab = (t) => '<span class="lab">' + esc(t) + '</span>';
  const sub = (t, cls) => '<span class="sub' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
  const big = (v, cls) => '<span class="big' + (cls ? ' ' + cls : '') + '">' + esc(v) + '</span>';
  const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  const minsAgo = (iso) => iso ? (Date.now() - new Date(iso).getTime()) / 60000 : null;
  const deDia = () => { const h = new Date().getHours(); return h >= 8 && h < 22; };

  // ---------- pestañas ----------
  function applyTab() {
    if (state.tab === 'pClientes') state.tab = 'pCorreo'; // V12 (P198): Clientes vive dentro de Correo («Clientes y equipo»)
    const cur = state.tab || 'pInicio';
    ['pInicio', 'pTuyo', 'pCorreo', 'pCentro', 'pClientes', 'pReuniones', 'pTorneos', 'pAuditoria', 'pPeticiones', 'pEquipo'].forEach((t) => { const el = document.getElementById(t); if (el) el.hidden = t !== cur; }); // P211: + Auditoría
    document.querySelectorAll('#dock [data-tab]').forEach((b) => { const on = state.view === 'cng' && b.dataset.tab === cur; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    const rp = document.getElementById('railPer'); if (rp) { rp.classList.toggle('on', state.view === 'personal'); if (state.view === 'personal') rp.setAttribute('aria-current', 'page'); else rp.removeAttribute('aria-current'); } // V9
  }
  function setTab(t, target) {
    if (t === 'pClientes') { t = 'pCorreo'; try { if (window.DP10 && window.DP10.v10Vista) window.DP10.v10Vista('equipo'); } catch (e) {} } // V12 (P198)
    state.tab = t;
    if (state.view !== 'cng') { state.view = 'cng'; try { localStorage.setItem('dp.view', 'cng'); } catch (e) {} applyView(); }
    applyTab();
    // V12.0.1: al abrir Reuniones o Torneos se leen sus datos al momento (antes esperaba al siguiente refresco y Reuniones decía «apagado»).
    try { if (t === 'pReuniones') renderReuniones(); else if (t === 'pTorneos') renderTorneos(); else if (t === 'pAuditoria' && window.DP10 && window.DP10.renderAuditoria) window.DP10.renderAuditoria(); else if (t === 'pPeticiones' && window.DP10 && window.DP10.renderPeticiones) window.DP10.renderPeticiones(); } catch (e) { /* */ } // P211
    const el = target && document.getElementById(target);
    if (el && !el.hidden) { const d = el.closest('details'); if (d && !d.open) { d.dataset.auto = '1'; d.open = true; } requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); }
    else window.scrollTo(0, 0);
  }
  document.addEventListener('click', (ev) => {
    const g = ev.target.closest('[data-go]'); if (g) { const p = g.dataset.go.split(':'); setTab(p[0], p[1]); return; }
    const b = ev.target.closest('#dock [data-tab]'); if (b) setTab(b.dataset.tab);
  });
  $('#tabCng').addEventListener('click', applyTab); $('#tabPer').addEventListener('click', applyTab);
  $('#parteMas').addEventListener('click', () => { $('#tParte').classList.toggle('cut'); renderResumenes(); });

  // ---------- novedades desde la última visita ----------
  // Se compara cada casilla con cómo estaba la última vez que cerraste la app (o la dejaste más de 5 minutos). Las cifras que cambian
  // en cada lectura (jugadores, facturado, turnos) no cuentan: siempre serían «novedad».
  let novBase = null; const novNow = {};
  try { novBase = JSON.parse(localStorage.getItem('dp6.novNext') || localStorage.getItem('dp6.nov') || 'null'); if (novBase) localStorage.setItem('dp6.nov', JSON.stringify(novBase)); } catch (e) {}
  function setTile(id, html, o) {
    const el = document.getElementById(id); if (!el) return; o = o || {};
    el.innerHTML = html; el.hidden = !!o.hidden; el.classList.toggle('crit', !!o.crit); el.classList.toggle('stale', !!o.stale);
    if (o.go) el.dataset.go = o.go;
    let nov = false;
    if (o.sig != null && !o.hidden) { novNow[id] = String(o.sig); nov = !!(state.loaded && !state.snapAt && novBase && novBase.sigs && novBase.sigs[id] != null && novBase.sigs[id] !== String(o.sig)); }
    el.classList.toggle('nw', nov);
  }
  let hiddenAt = 0;
  function guardarVisita() { if (state.loaded && !state.snapAt) { try { localStorage.setItem('dp6.novNext', JSON.stringify({ at: Date.now(), sigs: novNow })); } catch (e) {} } }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); guardarVisita(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 5 * 60000) { try { novBase = JSON.parse(localStorage.getItem('dp6.novNext') || 'null') || novBase; localStorage.setItem('dp6.nov', JSON.stringify(novBase)); } catch (e) {} }
  });
  window.addEventListener('pagehide', guardarVisita);

  // ---------- dato caducado ----------
  function gmStale() {
    const vd = state.vivo && state.vivo.datos; if (!state.loaded) return null;
    if (!vd || !vd.generado || vd.fecha !== ymd(today())) return 'sin lectura de GolfManager';
    if (vd.deAyer) return null;
    return deDia() && minsAgo(vd.generado) > 90 ? 'sin lectura desde ' + hhmm(vd.generado) : null;
  }
  function syncHoy() { const s = state.sync; return s && localDay(s.at) === ymd(today()) ? s.datos || {} : null; }
  function informeStale() { if (!state.loaded || syncHoy()) return null; return new Date().getHours() * 60 + new Date().getMinutes() >= 9 * 60 + 30 ? 'sin informe de hoy' : 'a la espera del informe'; }
  function buzonStale() { const r = state.revision; if (!state.loaded) return null; if (!r || !r.at) return 'sin revisión del buzón'; return deDia() && minsAgo(r.at) > 90 ? 'revisado ' + (localDay(r.at) === ymd(today()) ? '' : fmtShort(localDay(r.at)) + ' ') + hhmm(r.at) : null; }

  // ---------- línea del día ----------
  // V7 (25/11/2026 · Sr. Vela): la esfera pasa a ser una línea de 7 a 21 h; cada reunión es un bloque con su duración,
  // los avisos un rombo y la hora actual una marca. Lo ya pasado queda sombreado.
  function dayLine(evs, cl, now) {
    const h0 = 7, h1 = 21; const pc = (h) => Math.max(0, Math.min(100, (h - h0) / (h1 - h0) * 100));
    const hOf = (iso) => { const d = new Date(iso); return d.getHours() + d.getMinutes() / 60; };
    const hNow = now.getHours() + now.getMinutes() / 60;
    let s = '<span class="dline"><span class="dtrack" role="img" aria-label="Tu día de 7 a 21 h">';
    if (hNow > h0) s += '<span class="dpast" style="width:' + pc(hNow).toFixed(1) + '%"></span>';
    evs.forEach((e) => {
      const a = hOf(e.inicio); if (a > h1) return;
      if (isRecordatorio(e)) { if (a >= h0) s += '<span class="dv r" style="left:' + pc(a).toFixed(1) + '%"></span>'; return; }
      const b = e.fin ? Math.max(hOf(e.fin), a + .25) : a + .5; if (b < h0) return;
      const past = e.fin && new Date(e.fin) <= now;
      s += '<span class="dv' + (past ? ' p' : cl.has(e.id) ? ' c' : '') + '" style="left:' + pc(a).toFixed(1) + '%;width:' + Math.max(1.8, pc(b) - pc(a)).toFixed(1) + '%"></span>';
    });
    if (hNow >= h0 && hNow <= h1) s += '<span class="dnow" style="left:' + pc(hNow).toFixed(1) + '%"></span>';
    return s + '</span><span class="dhrs" aria-hidden="true">' + [7, 10, 13, 16, 19, 21].map((h) => '<i' + (h === 7 ? ' class="a"' : h === 21 ? ' class="z"' : '') + ' style="left:' + pc(h).toFixed(1) + '%">' + h + '</i>').join('') + '</span></span>';
  }
  function enCuanto(d, now) { const m = Math.round((d - now) / 60000); if (m < 1) return 'ahora'; if (m < 60) return 'en ' + m + ' min'; const h = Math.floor(m / 60), r = m % 60; return 'en ' + h + ' h' + (r ? ' ' + r + ' min' : ''); }

  // ---------- cálculos compartidos ----------
  function tareasList() { const ids = new Set(firmaList().map((x) => x.id)); return cng().filter((it) => open(it) && (it.tipo === 'tarea' || !it.tipo || it.tipo === 'vencimiento') && !ids.has(it.id) && !isInc(it)); }
  function encargosList() { return cng().filter((it) => open(it) && (it.tipo === 'seguimiento' || it.tipo === 'pedido')); }
  function incidenciasList() { return cng().filter((it) => open(it) && isInc(it)).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))); }
  const keyT = (x) => norm(x).replace(/^(po|pr|pb|ab|a|b|f|p) · /, '').replace(/[^a-z0-9]/g, '');
  const igualT = (x, y) => { const a = keyT(x), b = keyT(y); return !!a && !!b && (a === b || a.includes(b) || b.includes(a)); };
  function torneoHoy() {
    const hoy = ymd(today()); const cal = state.events.filter((e) => isTorneo(e) && e.dia <= hoy && hoy <= (e.dia_fin || e.dia));
    const vd = state.vivo && state.vivo.datos; const tg = vd && vd.fecha === hoy && vd.unidades && vd.unidades.torneos_gm; const gm = tg && Array.isArray(tg.hoy) ? tg.hoy : [];
    const hs = syncHoy(); const inf = hs && Array.isArray(hs.torneo_hoy) ? hs.torneo_hoy : [];
    const nombres = []; cal.map((e) => { const t = torneoName(e); return (t.codigo ? t.codigo + ' · ' : '') + t.nombre; }).concat(gm.map((g) => g.nombre)).forEach((x) => { if (x && !nombres.some((y) => igualT(x, y))) nombres.push(x); });
    return nombres.map((n) => { const m = String(n).match(/^(PO|PR|PB|AB|A|B|F|P) · (.+)$/); return { nombre: nice(m ? m[2] : n), codigo: m ? m[1] : null, gm: gm.find((x) => igualT(x.nombre, n)) || null, inf: inf.find((x) => igualT(x.nombre || '', n)) || null }; });
  }
  function turnosAhora() {
    const vd = state.vivo && state.vivo.datos; const t = vd && vd.fecha === ymd(today()) && vd.unidades && vd.unidades.turnos;
    if (!t || t.version !== 'P81') return null;
    const noche = new Date().getHours() >= 19; const blq = t[noche ? 'manana' : 'hoy'] || {};
    const toMin = (s) => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
    const now = new Date().getHours() * 60 + new Date().getMinutes(); let total = 0, dentro = 0, aus = 0;
    Object.keys(blq).forEach((dep) => (Array.isArray(blq[dep]) ? blq[dep] : []).forEach((p) => { if (p.ausente) { aus++; return; } total++; const a = toMin(p.desde), b = toMin(p.hasta); if (a !== null && b !== null && a <= now && now < b) dentro++; }));
    return { noche, total, dentro, aus };
  }
  // V7 · «Lo que viene» en Inicio: una ficha por cita de los próximos 14 días; un torneo de varios días sale una sola vez.
  function vieneFichas() {
    const out = []; const seen = {};
    const orden = (a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio);
    for (let i = 1; i <= 14; i++) { const d = addDays(today(), i), ds = ymd(d);
      eventsOn(ds).filter((e) => !isReserva(e)).sort(orden).forEach((e) => {
        const k = e.dia + '|' + e.titulo; if (seen[k]) return; seen[k] = 1;
        const t = isTorneo(e); const fin = e.dia_fin && e.dia_fin !== e.dia ? parseYmd(e.dia_fin) : null;
        out.push({ dia: DIAS3[d.getDay()], num: d.getDate(), nombre: t ? torneoName(e).nombre : evName(e), tor: t,
          pie: t ? 'torneo' + (fin ? ' · hasta el ' + fin.getDate() : '') : isRecordatorio(e) ? 'aviso' : e.todo_el_dia || !e.inicio ? 'todo el día' : hhmm(e.inicio) });
      }); }
    return out;
  }
  function renderViene() {
    const el = $('#vCards'); if (!el) return; const f = vieneFichas(); const MAX = 10;
    const vn = $('#vnN'); if (vn) vn.textContent = f.length ? f.length + ' en 14 días' : '14 días';
    el.innerHTML = f.length ? f.slice(0, MAX).map((x) => '<button type="button" class="vcard' + (x.tor ? ' tor' : '') + '" data-go="pCentro:dViene"><span class="vfd">' + lab(x.dia) + '<b>' + x.num + '</b></span><span class="vt3">' + esc(x.nombre) + '</span><span class="vk3">' + esc(x.pie) + '</span></button>').join('') +
      (f.length > MAX ? '<button type="button" class="vcard" data-go="pCentro:dViene"><span class="vfd">' + lab('y') + '<b>' + (f.length - MAX) + '</b></span><span class="vt3">más en la agenda</span><span class="vk3">ver todo</span></button>' : '')
      : '<p class="vnone2">' + (state.loaded ? 'Nada en la agenda en los próximos 14 días.' : 'Cargando la agenda…') + '</p>';
  }
  function vieneTxt() {
    const hoy = ymd(today()), fin = ymd(addDays(today(), 14));
    const tor = new Set(state.events.filter((e) => isTorneo(e) && (e.dia_fin || e.dia) >= hoy && e.dia <= fin).map((e) => e.dia + e.titulo)).size;
    let prox = '';
    for (let i = 1; i < 10 && !prox; i++) { const ds = ymd(addDays(today(), i)); const ev = eventsOn(ds).filter((e) => !isReserva(e)).sort((a, b) => (a.todo_el_dia ? '0' : '1' + a.inicio).localeCompare(b.todo_el_dia ? '0' : '1' + b.inicio)); if (ev.length) prox = (i === 1 ? 'mañana' : fmtShort(ds)) + ' · ' + (isTorneo(ev[0]) ? torneoName(ev[0]).nombre : evName(ev[0])) + (ev.length > 1 ? ' +' + (ev.length - 1) : ''); }
    const partes = [prox, tor ? plural(tor, 'torneo', 'torneos') + ' en 14 días' : ''].filter(Boolean);
    return { txt: partes.length ? partes.join(' · ') : 'nada en los próximos días', tor, prox };
  }

  // ---------- Inicio V7 · cabina ----------
  // V7 (25/11/2026 · Sr. Vela): Inicio deja de ser un tablero de casillas. Cuatro bloques, en este orden:
  //   1. El club ahora: medidor del campo + jugadores, facturado y quién trabaja.
  //   2. Pide tu atención: una tarjeta por excepción, calculada aquí con los mismos datos que usan Lo tuyo, Centro y Clientes
  //      (nunca texto de IA), ordenadas por gravedad y con su botón. Lo que no es excepción queda en fichas pequeñas debajo.
  //   3. Tu día: línea de 7 a 21 h y la siguiente reunión.
  //   4. Lo que viene: fichas de los próximos 14 días.
  // El número de cada pestaña de la barra es el de tarjetas de «Pide tu atención» que llevan a ella.
  const I7 = {
    chat: '<path d="M4 5h16v11H10l-6 4z"></path><path d="M12 8v3.5M12 13.6v.4"></path>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"></path><path d="M13.5 6.5l4 4"></path>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"></rect><path d="M4 7.5l8 6 8-6"></path>',
    euro: '<path d="M17.5 6.5a7 7 0 100 11M5 10.5h8M5 13.5h8"></path>',
    flag: '<path d="M7 20V4l9 3.5L7 11"></path><path d="M4 20h10"></path>',
    team: '<circle cx="9" cy="9" r="3"></circle><path d="M3.5 19c.6-3 2.7-4.5 5.5-4.5s4.9 1.5 5.5 4.5"></path><path d="M15.5 6.5a3 3 0 010 5.6M17.5 14.8c1.7.6 2.7 2 3 4.2"></path>',
    alert: '<path d="M12 4l9 15.5H3z"></path><path d="M12 10v4M12 16.6v.4"></path>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"></path><circle cx="12" cy="12" r="2.5"></circle>',
    cal: '<rect x="4" y="5.5" width="16" height="14" rx="2"></rect><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"></path>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
  };
  const diasTxt = (n) => n === 0 ? 'hoy' : plural(n, 'día', 'días');
  const mayus = (s) => { const t = String(s || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  function attDots() {
    const row = $('#attRow'), d = $('#attDots'); if (!row || !d) return;
    const cs = row.querySelectorAll('.acard'); if (cs.length < 2) { d.innerHTML = ''; return; }
    let i = Math.round(row.scrollLeft / (cs[0].offsetWidth + 10)); if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4 && row.scrollLeft > 0) i = cs.length - 1;
    i = Math.max(0, Math.min(cs.length - 1, i));
    d.innerHTML = Array.from(cs).map((_, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('');
  }
  (function () { const row = $('#attRow'); if (!row) return; let t = 0; row.addEventListener('scroll', () => { if (t) return; t = requestAnimationFrame(() => { t = 0; attDots(); }); }, { passive: true }); })();

  function renderInicio() {
    const now = new Date(); const hoy = ymd(today()); const L = state.loaded;
    const ld = $('#liveDot'); if (ld) ld.classList.toggle('on', !!(L && !state.snapAt && state.loadedAt && Date.now() - state.loadedAt < 12 * 60000));

    // Fuentes: Informe Diario (sync), GolfManager (vivo) y revisión del buzón; cada una con su aviso de dato caducado.
    const hs = syncHoy(); const stI = informeStale(); const stG = gmStale(); const stB = buzonStale();
    const vd = state.vivo && state.vivo.datos; const vu = vd && vd.fecha === hoy ? vd.unidades : null;
    const cp = hs && hs.campo; const sem = cp && cp.semaforo ? String(cp.semaforo) : null; const semC = sem ? (SEMCLS[sem.toLowerCase()] || '') : '';
    const inc = incidenciasList(); const tors = torneoHoy(); const t0 = tors[0];

    // ---- 1 · El club ahora
    const pts = cp && typeof cp.puntos === 'number' ? Math.max(0, Math.min(100, Math.round(cp.puntos))) : null;
    const RR = 53.5, CC = 2 * Math.PI * RR;
    const gauge = '<button type="button" class="gauge ' + semC + '" data-go="' + (inc.length ? 'pCentro:dInc' : 'pCentro:dOp') + '" aria-label="Campo' + (sem ? ': ' + esc(sem.toLowerCase()) : '') + (pts !== null ? ', ' + pts + ' de 100' : '') + '">' +
      '<span class="ring"><svg aria-hidden="true" width="116" height="116" viewBox="0 0 116 116" fill="none"><circle class="trk" cx="58" cy="58" r="' + RR + '" stroke-width="9"></circle>' +
      (pts !== null ? '<circle class="arc" cx="58" cy="58" r="' + RR + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (CC * pts / 100).toFixed(1) + ' ' + CC.toFixed(1) + '"></circle>' : '') + '</svg>' +
      '<span class="gin"><b>' + (pts !== null ? pts : '—') + '</b><i>' + esc(sem ? sem.charAt(0) + sem.slice(1).toLowerCase() : L ? 'sin parte' : '…') + '</i></span></span>' +
      lab('Campo' + (cp && cp.tendencia ? ' · ' + cp.tendencia : '')) + '</button>';
    const hstat = (icon, label, val, sb, o) => '<button type="button" class="hstat' + (o.stale ? ' stale' : '') + '" data-go="' + o.go + '">' + svg(I7[icon], 18) + '<span class="hb"><span class="hl"><span>' + esc(label) + '</span><b>' + esc(val) + '</b></span>' +
      (typeof o.bar === 'number' ? '<span class="bar"><i style="width:' + Math.max(0, Math.min(100, o.bar)).toFixed(1) + '%"></i></span>' : '') + '<span class="hs">' + esc(sb) + '</span></span></button>';
    const jv = jugadoresVivo(); const nInf = hs && hs.negocio && hs.negocio.jugadores_hoy != null ? hs.negocio.jugadores_hoy : null;
    const gk = vu && vu.hoy ? Object.keys(vu.hoy).find((a) => /golf|campo|green/i.test(a) && !/gourmet/i.test(a)) : null;
    const dadas = gk && vu.hoy_hechas && vu.hoy_hechas[gk] && typeof vu.hoy_hechas[gk].reservas === 'number' ? vu.hoy_hechas[gk].reservas : null;
    const sJug = jv ? hstat('flag', 'Jugadores', String(jv.n), stG || (dadas !== null ? dadas + ' ya dadas' : 'reservas de golf de hoy'), { go: 'pCentro:neg', stale: !!stG, bar: dadas !== null && jv.n > 0 ? dadas / jv.n * 100 : undefined })
      : nInf !== null ? hstat('flag', 'Jugadores', String(nInf), 'del informe' + (hs.informe_hora ? ' ' + hs.informe_hora : ''), { go: 'pCentro:neg' })
      : hstat('flag', 'Jugadores', '—', stG || (L ? 'no disponible' : 'cargando…'), { go: 'pCentro:neg', stale: true });
    const vh = vu ? vu.ventas_hoy : null; const fac = vh && vh.version === 'P86' && vh.fecha === hoy ? eur(vh.total) : null;
    const antic = fac && typeof vh.anticipada === 'number' && vh.anticipada > 0 ? eur(vh.anticipada) : null;
    const sFac = hstat('euro', 'Facturado', fac || '—', stG || (fac ? 'con IVA' + (antic ? ' · ' + antic + ' para otros días' : '') : L ? 'no disponible' : 'cargando…'), { go: 'pCentro:neg', stale: !!stG || !fac });
    const tu = turnosAhora();
    const sTur = hstat('team', tu && tu.noche ? 'Trabajan mañana' : 'Trabajan', tu ? (tu.noche ? String(tu.total) : tu.dentro + ' de ' + tu.total) : '—',
      stG || (tu ? (tu.noche ? 'con turno · ' : '') + (tu.aus ? plural(tu.aus, 'ausencia', 'ausencias') : 'sin ausencias') : L ? 'turnos no disponibles' : 'cargando…'), { go: 'pCentro:dTurnos', stale: !!stG || !tu });
    const low = (x) => { const t = String(x || '').trim(); return /^[A-ZÁÉÍÓÚÑ0-9 º·,.:()-]+$/.test(t) && t.length > 3 ? t.toLowerCase() : t; };
    const chips = [];
    if (cp && cp.buggies) chips.push(['Buggies: ' + low(cp.buggies), 'nd']);
    if (L) chips.push([inc.length ? plural(inc.length, 'incidencia abierta', 'incidencias abiertas') : 'Sin incidencias', inc.length ? 'bad' : 'ok']);
    const oc = hs && hs.negocio && hs.negocio.ocupacion_hoy != null ? hs.negocio.ocupacion_hoy : null;
    if (oc !== null) chips.push(['Ocupación ' + String(oc).replace('.', ',') + ' %' + (hs.informe_hora ? ' · informe ' + hs.informe_hora : ''), 'nd']);
    if (stI) chips.push([mayus(stI), 'warn']);
    const hc = $('#hClub');
    if (hc) hc.innerHTML = '<div class="hh"><span class="lab on">El club ahora</span><span class="lab' + (stG ? ' bad' : '') + '">' + esc(stG || (vd && vd.generado && vd.fecha === hoy ? 'GolfManager ' + horaVivo(vd) : '')) + '</span></div>' +
      '<div class="hmain">' + gauge + '<div class="hstats">' + sJug + sFac + sTur + '</div></div>' +
      (chips.length ? '<div class="hchips">' + chips.map((x) => '<span class="hchip ' + x[1] + '">' + esc(x[0]) + '</span>').join('') + '</div>' : '');

    // ---- Modo torneo: el día de torneo su casilla va bajo el panel, a todo el ancho
    if (t0) {
      const g = t0.gm, i = t0.inf; const kv = [];
      const ins = g && typeof g.inscritos === 'number' ? g.inscritos : null; const pz = g && typeof g.plazas === 'number' && g.plazas > 0 ? g.plazas : null;
      if (i && i.bandera) kv.push(['Bandera', i.bandera]); if (g && g.salida) kv.push(['Salida', g.salida]);
      if (ins !== null) kv.push(['Inscritos', ins + (pz ? ' de ' + pz : '')]); if (g && g.espera) kv.push(['En espera', g.espera]);
      if (i && typeof i.asuntos === 'number' && i.asuntos > 0) kv.push([i.asuntos === 1 ? 'Asunto abierto' : 'Asuntos abiertos', i.asuntos]);
      setTile('tTorneo', lab('Torneo hoy' + (t0.codigo && CODIGOS[t0.codigo] ? ' · ' + CODIGOS[t0.codigo] : '') + (tors.length > 1 ? ' · y ' + (tors.length - 1) + ' más' : '')) + '<span class="name">' + esc(t0.nombre) + '</span>' +
        (kv.length ? '<span class="kvs">' + kv.map((x) => '<span class="kv"><i>' + esc(x[0]) + '</i><b>' + esc(String(x[1])) + '</b></span>').join('') + '</span>' : sub('sin más datos del torneo todavía')) +
        (ins !== null && pz ? '<span class="bar"><i style="width:' + Math.min(100, ins / pz * 100).toFixed(1) + '%"></i></span>' : ''), { sig: t0.nombre + '#' + ins });
    } else setTile('tTorneo', '', { hidden: true });

    // ---- 3 · Tu día (se calcula antes que las tarjetas: un choque de reuniones es una de ellas)
    const delDia = eventsOn(hoy).filter((e) => !isReserva(e)); const cl = clashes(delDia);
    const conHora = delDia.filter((e) => !e.todo_el_dia && e.inicio && !isTorneo(e));
    const reun = conHora.filter((e) => !isRecordatorio(e)).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
    const cur = reun.find((e) => e.fin && new Date(e.inicio) <= now && now < new Date(e.fin));
    const nx = reun.find((e) => new Date(e.inicio) > now);
    const foco = cur || nx; let cab = 'Hoy', what = L ? (reun.length ? 'Sin más reuniones hoy' : 'Sin reuniones hoy') : 'Cargando la agenda…', chipH = '';
    if (cur) { cab = 'Ahora · hasta las ' + hhmm(cur.fin); what = evName(cur); }
    else if (nx) { cab = 'Siguiente · ' + enCuanto(new Date(nx.inicio), now); what = hhmm(nx.inicio) + ' · ' + evName(nx); }
    const otra = foco && cl.has(foco.id) ? reun.find((e) => e.id !== foco.id && cl.has(e.id) && new Date(e.inicio) < new Date(foco.fin) && new Date(foco.inicio) < new Date(e.fin)) : null;
    if (foco && cl.has(foco.id)) chipH = '<span class="chip crit">se pisa' + (otra ? ' con ' + hhmm(otra.inicio) : '') + '</span>';
    else if (foco && foco.mi_respuesta === 'needsAction') chipH = '<span class="chip flag">sin responder</span>';
    setTile('tDia', '<span class="dh"><span class="lab on">Tu día</span>' + lab(L ? (reun.length ? plural(reun.length, 'reunión', 'reuniones') : 'sin reuniones') : '') + '</span>' + dayLine(conHora, cl, now) +
      '<span class="nx"><span class="nxt"><span class="nxh">' + lab(cab) + chipH + '</span><span class="what">' + esc(what) + '</span></span>' + svg(I_GO, 18) + '</span>',
      { sig: reun.map((e) => e.id + (e.inicio || '')).join('|') + '#' + cl.size });

    // Parte
    const b = state.briefing; const pl = $('#parteLab'); if (pl) pl.textContent = b && b.at ? 'Resumen del día · escrito ' + (localDay(b.at) === hoy ? 'a las ' : 'el ' + DIAS3[new Date(b.at).getDay()] + ' a las ') + hhmm(b.at) : 'Resumen del día';

    // ---- 2 · Pide tu atención
    const att = [];
    // Reclamaciones sin respuesta (mismo recuento que la pestaña Clientes)
    const c = hs && hs.clientes; const RB = cliBloque(c, 'reclamaciones'), DB = cliBloque(c, 'dinero'); const rec = RB.n, din = DB.n;
    if (rec > 0) {
      const x = (RB.lista || []).slice().sort((p, q) => (q.dias_sin_respuesta || 0) - (p.dias_sin_respuesta || 0))[0];
      const d = x && typeof x.dias_sin_respuesta === 'number' ? x.dias_sin_respuesta : x && typeof x.dias_abierta === 'number' ? x.dias_abierta : null;
      const link = rec === 1 && x && x.enlace && /^https:\/\//i.test(x.enlace) ? x.enlace : null;
      att.push({ k: 'rec', tone: 'crit', icon: 'chat', cat: rec === 1 ? 'Reclamación' : 'Reclamaciones', pill: d === null ? String(rec) : diasTxt(d), title: rec === 1 ? 'Reclamación sin respuesta' : rec + ' reclamaciones sin respuesta',
        meta: x ? [x.area || x.bandeja, rec === 1 ? (x.asunto || x.titulo) : 'la más antigua, ' + (d === null ? 'sin fecha' : diasTxt(d))].filter(Boolean).join(' · ') : (hs && hs.informe_hora ? 'según el informe de las ' + hs.informe_hora : 'según el informe'),
        act: link ? 'Abrir el hilo' : 'Ver reclamaciones', href: link, go: 'pClientes:dRecl', sig: rec + '#' + d });
    }
    // Esperan tu respuesta: clientes de tu bandeja con más de 24 h, cada uno con acceso directo al correo
    const mios = misAtrasados(state.revision && Array.isArray(state.revision.pendientes_equipo) ? state.revision.pendientes_equipo : []);
    if (mios.length) att.push({ k: 'mios', tone: mios[0].dias >= 3 ? 'crit' : 'flag', icon: 'mail', cat: 'Tu correo', pill: diasTxt(mios[0].dias),
      title: plural(mios.length, 'espera', 'esperan') + ' tu respuesta', meta: 'más de 24 h' + (mios.length > 3 ? ' · se ven los 3 más antiguos' : '') + (stB ? ' · ' + stB : ''),
      list: mios.slice(0, 3).map((p) => ({ t: eqAsunto(p), d: diasTxt(p.dias), href: p.enlace && /^https:\/\//i.test(p.enlace) ? p.enlace : null })),
      act: 'Ver los míos', go: 'pClientes:dEq', eqf: 'b:' + MIA, sig: mios.map((p) => p.thread_id || p.enlace || p.asunto || '').sort().join('|') });
    // A tu firma (y encargos con el plazo vencido)
    const firma = firmaList(), encV = vencidosEnc(), tareas = tareasList();
    const nF = firma.length + encV.length; const vencF = firma.filter((it) => { const n = daysUntil(it.fecha_limite); return n !== null && n < 0; });
    const venc = vencF.length + encV.length; const hoyN = firma.filter((it) => daysUntil(it.fecha_limite) === 0).length;
    // V10 (P190): con el centro de decisiones activo, «A tu firma» no se repite en Pide tu atención.
    if (nF > 0 && !(window.DP10 && window.DP10.decOn)) {
      const viejoF = vencF.concat(encV).map((it) => it.fecha_limite).filter(Boolean).sort()[0]; const nV = viejoF ? daysUntil(viejoF) : null;
      const uno = nF === 1 ? (firma[0] || encV[0]) : null;
      att.push({ k: 'firma', tone: venc ? 'crit' : hoyN ? 'flag' : 'n', icon: 'pen', cat: 'A tu firma', pill: venc ? plural(venc, 'vencido', 'vencidos') : hoyN ? (hoyN === 1 ? 'vence hoy' : hoyN + ' vencen hoy') : String(nF),
        title: uno ? (uno.titulo || 'Un asunto espera tu firma') : nF + ' asuntos esperan tu firma',
        meta: venc ? (nV !== null && nV < 0 ? (venc === 1 ? 'venció ' : 'el más antiguo venció ') + relDate(viejoF) : 'el plazo acaba hoy') : hoyN ? 'el plazo acaba hoy' : tareas.length ? 'y ' + plural(tareas.length, 'tarea', 'tareas') + ' en tu lista' : 'prioridad alta o plazo cercano',
        act: nF === 1 ? 'Abrir' : 'Ver los ' + nF, go: 'pTuyo:h-firma', sig: firma.map((x) => x.id).concat(encV.map((x) => x.id)).join('|') + '#' + venc });
    }
    // Incidencias abiertas
    if (inc.length) att.push({ k: 'inc', tone: 'crit', icon: 'alert', cat: inc.length === 1 ? 'Incidencia' : 'Incidencias', pill: inc.length === 1 ? (ago(inc[0].created_at) || 'abierta') : inc.length + ' abiertas',
      title: inc.length === 1 ? (inc[0].titulo || 'Incidencia abierta') : inc.length + ' incidencias abiertas', meta: inc.length === 1 ? 'sin cerrar' : 'la última: ' + (inc[0].titulo || ''), act: 'Ver incidencias', go: 'pCentro:dInc', sig: inc.map((x) => x.id).join('|') });
    // Campo en rojo (el ámbar se ve en el medidor; no es una excepción)
    if (semC === 'bad') att.push({ k: 'campo', tone: 'crit', icon: 'flag', cat: 'Campo', pill: pts !== null ? pts + '/100' : 'rojo', title: 'Campo en rojo', meta: cp.resumen || 'según el parte de hoy', act: 'Ver el parte', go: 'pCentro:dOp', sig: 'rojo' });
    // Reglas de Vigilar en alerta
    const al = (Array.isArray(state.vig) ? state.vig : []).filter((r) => r.activa && r.en_alerta);
    if (al.length) att.push({ k: 'vig', tone: 'crit', icon: 'eye', cat: 'Vigilar', pill: al.length + ' en alerta', title: al[0].titulo || 'Regla en alerta', meta: al.length > 1 ? 'y ' + (al.length - 1) + ' más en alerta' : 'la regla ha saltado', act: 'Ver las reglas', go: 'pCentro:dVig', sig: al.map((r) => r.id).sort().join('|') });
    // Agenda: la reunión en curso o la siguiente se pisa con otra, o no has respondido a la convocatoria
    if (foco && cl.has(foco.id)) att.push({ k: 'choque', tone: 'flag', icon: 'cal', cat: 'Agenda', pill: hhmm(foco.inicio), title: 'Dos reuniones se pisan', meta: evName(foco) + (otra ? ' y la de las ' + hhmm(otra.inicio) : ''), act: 'Ver el día', go: 'pCentro:dHoy', sig: foco.id + '#' + (otra ? otra.id : '') });
    else if (foco && foco.mi_respuesta === 'needsAction') att.push({ k: 'conv', tone: 'flag', icon: 'cal', cat: 'Agenda', pill: hhmm(foco.inicio), title: 'Convocatoria sin responder', meta: evName(foco), act: 'Ver el día', go: 'pCentro:dHoy', sig: String(foco.id) });
    // Buzón del equipo: solo es excepción cuando algún cliente lleva 3 días o más esperando
    const r = state.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null;
    const viejo = pend && pend.length ? Math.max.apply(null, pend.map((p) => typeof p.dias === 'number' ? p.dias : 0)) : 0;
    const buzonCard = !!(pend && pend.length && viejo >= 3);
    if (buzonCard) {
      const ar = areasList().filter((a) => a.ahora > 0 && a.max_dias !== null).sort((p, q) => q.max_dias - p.max_dias)[0];
      att.push({ k: 'buzon', tone: viejo >= 7 ? 'crit' : 'flag', icon: 'mail', cat: 'Buzón del equipo', pill: diasTxt(viejo), title: ar ? ar.nombre + ': ' + ar.ahora + ' esperando' : plural(pend.length, 'cliente esperando', 'clientes esperando'),
        meta: plural(pend.length, 'cliente esperando', 'clientes esperando') + ' en total' + (stB ? ' · ' + stB : ''), act: 'Ver el buzón', go: 'pClientes:dEq', sig: pend.map((p) => p.enlace || p.asunto || '').sort().join('|') });
    }
    // Asuntos de dinero: excepción cuando alguno lleva 3 días o más sin respuesta
    const dVie = (DB.lista || []).filter((x) => typeof x.dias_sin_respuesta === 'number' && x.dias_sin_respuesta >= 3).length;
    const dinCard = din > 0 && dVie > 0;
    if (dinCard) att.push({ k: 'din', tone: 'flag', icon: 'euro', cat: 'Dinero', pill: plural(din, 'abierto', 'abiertos'), title: 'Asuntos de dinero', meta: dVie + (dVie === 1 ? ' lleva' : ' llevan') + ' 3 días o más sin respuesta', act: 'Ver los asuntos', go: 'pClientes:dDin', sig: din + '#' + dVie });

    const ORD = { crit: 0, flag: 1, n: 2 }; att.sort((p, q) => ORD[p.tone] - ORD[q.tone]);
    Object.keys(novNow).forEach((k) => { if (k.indexOf('att:') === 0) delete novNow[k]; }); novNow.v = '7';
    const novOk = !!(L && !state.snapAt && novBase && novBase.sigs && novBase.sigs.v === '7');
    const row = $('#attRow');
    if (row) {
      const sl = row.scrollLeft;
      row.innerHTML = att.length ? att.map((a) => {
        const id = 'att:' + a.k; novNow[id] = String(a.sig); const nov = novOk && novBase.sigs[id] !== String(a.sig);
        return '<article class="acard ' + a.tone + (nov ? ' nw' : '') + (att.length === 1 ? ' solo' : '') + '"><div class="at"><span class="ai"><span class="isq">' + svg(I7[a.icon], 17) + '</span>' + lab(a.cat) + '</span><span class="apill">' + esc(a.pill) + '</span></div>' +
          '<div class="ab"><b>' + esc(a.title) + '</b><span>' + esc(a.meta) + '</span></div>' +
          (a.list ? '<ul class="amine">' + a.list.map((x) => { const in_ = '<em>' + esc(x.t) + '</em><i>' + esc(x.d) + '</i>'; return '<li>' + (x.href ? '<a href="' + esc(urlOk(x.href)) + '" target="_blank" rel="noopener">' + in_ + '</a>' : '<div>' + in_ + '</div>') + '</li>'; }).join('') + '</ul>' : '') +
          (a.href ? '<a class="abtn" href="' + esc(urlOk(a.href)) + '" target="_blank" rel="noopener">' + esc(a.act) + '</a>' : '<button type="button" class="abtn" data-go="' + a.go + '"' + (a.eqf ? ' data-eqf="' + esc(a.eqf) + '" data-ir="1"' : '') + '>' + esc(a.act) + '</button>') + '</article>'; }).join('')
        : '<div class="acalm"><span class="isq">' + svg(I7.ok, 17) + '</span><span class="ct2"><b>' + (L ? 'Nada pide tu atención' : 'Cargando…') + '</b><span>' +
          esc(L ? ([rec === null ? (stI || 'sin dato de reclamaciones') : '', pend === null ? (stB || 'sin revisión del buzón') : ''].filter(Boolean).join(' · ') || 'Sin reclamaciones, vencidos ni incidencias') : '') + '</span></span></div>';
      row.scrollLeft = sl;
    }
    const an = $('#attN'); if (an) an.textContent = att.length ? plural(att.length, 'asunto', 'asuntos') : '';
    attDots();
    // Lo que no es excepción, en fichas: no se pierde el dato y no grita
    const ch = [];
    if (pend !== null && !buzonCard) ch.push(['Buzón del equipo', pend.length ? pend.length + ' esperando' : 'al día', 'pClientes:dEq']);
    if (din !== null && !dinCard) ch.push(['Dinero', din ? plural(din, 'abierto', 'abiertos') : 'nada abierto', 'pClientes:dDin']);
    if (tareas.length) ch.push(['Tareas', String(tareas.length), 'pTuyo:dTareas']);
    const nEnc = encargosList().length; if (nEnc) ch.push(['Delegado', String(nEnc), 'pTuyo:dDel']);
    const ac = $('#attChips'); if (ac) ac.innerHTML = ch.map((x) => '<button type="button" class="achip" data-go="' + x[2] + '">' + esc(x[0]) + '<b>' + esc(x[1]) + '</b></button>').join('');

    // ---- 4 · Lo que viene
    renderViene();

    // Punto azul: lo que ha cambiado desde la última visita
    const nNov = document.querySelectorAll('#tablero .nw').length; const pn = $('#parteNov');
    if (pn) pn.hidden = !(nNov && novBase && novBase.at); if (pn) pn.textContent = nNov && novBase && novBase.at ? 'El punto azul marca lo que ha cambiado desde tu última visita, ' + (localDay(new Date(novBase.at).toISOString()) === hoy ? '' : 'el ' + fmtShort(localDay(new Date(novBase.at).toISOString())) + ' ') + hhmm(new Date(novBase.at).toISOString()) : '';

    // Barra inferior: tarjetas de «Pide tu atención» que llevan a cada pestaña
    const badge = (id, n, crit) => { const el = document.getElementById(id); if (!el) return; el.hidden = !n; el.textContent = n || ''; el.classList.toggle('crit', !!crit); };
    const de = (p) => att.filter((a) => a.go.indexOf(p) === 0);
    ['pTuyo:bTuyo', 'pCentro:bCentro', 'pClientes:bCli'].forEach((x) => { const p = x.split(':'); const l = de(p[0]); badge(p[1], l.length, l.some((a) => a.tone === 'crit')); });
  }

  // ---------- Clientes ----------
  // El informe envía hoy solo recuentos. Cuando envíe el detalle (clientes.reclamaciones y clientes.dinero: asunto, días, área, estado,
  // importe, enlace) se lista aquí caso a caso; mientras tanto se dice el recuento y que el detalle no ha llegado. Nunca un dato inventado.
  // P129 (21/11/2026) · contrato de `sync.datos.clientes` versión 1: listas `reclamaciones` y `dinero` con su `*_meta`.
  // Lista null + meta.disponible = false → sin dato. Lista vacía + disponible = true → cero real. La hora válida es meta.leido_at.
  function casoRow(x, tipo, dup) {
    const ds = typeof x.dias_sin_respuesta === 'number' ? x.dias_sin_respuesta : null; const da = typeof x.dias_abierta === 'number' ? x.dias_abierta : typeof x.dias === 'number' ? x.dias : null;
    const d = ds !== null ? ds : da; const hot = tipo === 'rec' ? (d !== null && d >= 1) || /cr[ií]tica/i.test(x.nivel || '') : ds !== null && ds >= 3;
    const est = tipo === 'din' && x.estado_hilo ? x.estado_hilo : x.estado;
    const donde = [x.area, x.bandeja].filter(Boolean).filter((v, i, l) => l.indexOf(v) === i).join(' · ');
    const meta = [donde, typeof x.importe === 'number' ? eur(x.importe) : '', ds !== null && da !== null && da !== ds ? 'abierto hace ' + (da === 0 ? 'hoy' : da + ' d') : '', x.hilos_total > 1 ? x.hilos_total + ' hilos' : '', dup ? 'también en reclamaciones' : ''].filter(Boolean).map(esc).join(' · ');
    const inner = '<span class="age">' + (d === null ? '—' : d === 0 ? 'hoy' : d + ' d') + '</span><span class="ct"><b>' + esc(x.asunto || x.titulo || 'Sin asunto') + '</b><span>' + (est ? '<em>' + esc(est) + '</em>' + (meta ? ' · ' : '') : '') + meta + '</span></span>';
    // V12 (P198 · Sr. Vela): Gmail, Pasar y Cerrar en cada caso con enlace (antes, la fila entera abría Gmail).
    return x.enlace && /^https:\/\//i.test(x.enlace) ? '<div class="crow v12crow' + (hot ? ' hot' : '') + '">' + inner + '<span class="eqbtns casoacts"><a class="mini go" href="' + esc(urlOk(x.enlace)) + '" target="_blank" rel="noopener">Gmail</a><button type="button" class="mini" data-casofwd="' + esc(x.enlace) + '" data-t="' + esc(x.asunto || x.titulo || '') + '">Pasar</button></span></div>'
      : '<div class="crow' + (hot ? ' hot' : '') + '">' + inner + '<span></span></div>';
  }
  function cliBloque(c, k) {
    const lista = c && Array.isArray(c[k]) ? c[k] : null; const m = c && c[k + '_meta'] && typeof c[k + '_meta'] === 'object' ? c[k + '_meta'] : null;
    const cuenta = c ? (k === 'reclamaciones' ? c.reclamaciones_sin_respuesta : c.dinero_pendiente) : null; const n = lista ? lista.length : typeof cuenta === 'number' ? cuenta : cuenta != null && isFinite(Number(cuenta)) ? Number(cuenta) : null;
    const hoy = ymd(today()); const leido = m && m.leido_at ? (localDay(m.leido_at) === hoy ? 'leído a las ' + hhmm(m.leido_at) : 'leído el ' + fmtShort(localDay(m.leido_at)) + ' ' + hhmm(m.leido_at)) : '';
    return { lista, n, leido, sinDetalle: !lista, motivo: m && m.disponible === false ? (m.motivo || 'no disponible') : '', foto: c && c.informe && typeof c.informe === 'object' ? c.informe : null };
  }
  function renderClientes() {
    const hs = syncHoy(); const c = hs && hs.clientes; const stI = informeStale();
    const R = cliBloque(c, 'reclamaciones'), D = cliBloque(c, 'dinero'); const rec = R.n, din = D.n;
    const r = state.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null; const res = r && Array.isArray(r.resueltos_equipo) ? r.resueltos_equipo : null;
    const cel = (v, t, crit) => '<div><b' + (crit ? ' class="crit"' : '') + '>' + (v === null ? '—' : esc(String(v))) + '</b><span>' + esc(t) + '</span></div>';
    $('#cliPulse').innerHTML = cel(rec, rec === 1 ? 'reclamación' : 'reclamaciones', rec > 0) + cel(din, din === 1 ? 'asunto de dinero' : 'asuntos de dinero') + cel(pend ? pend.filter((p) => !esMio(p)).length : null, 'esperando al equipo') + cel(res ? res.length : null, res && res.length === 1 ? 'resuelto hoy' : 'resueltos hoy');
    const hora = hs && hs.informe_hora ? 'informe de las ' + hs.informe_hora : '';
    const sinDet = (B) => B.motivo ? 'Sin detalle ahora (' + B.motivo + ').' : 'El detalle todavía no ha llegado; se actualiza con cada revisión del buzón.';
    $('#reclS').textContent = rec === null ? (stI || 'sin dato') : (rec ? plural(rec, 'sin respuesta', 'sin respuesta') : 'ninguna sin respuesta') + (R.leido || hora ? ' · ' + (R.leido || hora) : '');
    $('#reclList').innerHTML = R.lista && R.lista.length ? '<div class="cbody">' + R.lista.slice().sort((a, b) => (b.dias_sin_respuesta || 0) - (a.dias_sin_respuesta || 0)).map((x) => casoRow(x, 'rec')).join('') + '</div>'
      : rec === null ? '<p class="cnote">' + esc(L0(stI, 'Hoy no hay dato de reclamaciones.')) + '</p>'
      : rec === 0 ? '<p class="cnote">Ninguna reclamación sin respuesta.</p>'
      : '<p class="cnote"><b>' + esc(rec === 1 ? '1 reclamación sin respuesta.' : rec + ' reclamaciones sin respuesta.') + '</b> ' + esc(sinDet(R)) + '</p>';
    const enRec = {}; (R.lista || []).forEach((x) => { if (x.thread_id) enRec[String(x.thread_id).toLowerCase()] = 1; });
    const foto = D.foto && typeof D.foto.dinero_pendiente === 'number' && D.lista && D.foto.dinero_pendiente !== din ? D.foto.dinero_pendiente + ' en el informe' + (D.foto.hora ? ' de las ' + D.foto.hora : '') : '';
    $('#dinS').textContent = din === null ? (stI || 'sin dato') : din ? [plural(din, 'abierto', 'abiertos'), foto, D.leido].filter(Boolean).join(' · ') : 'ninguno abierto' + (D.leido ? ' · ' + D.leido : '');
    const pie = '<p class="cnote">Son asuntos de correo abiertos donde hay dinero de por medio, no importes pendientes de pago. ' + (c && c.dinero_tipos ? esc(c.dinero_tipos) + '. ' : '') + (c && c.devoluciones_7d ? 'Devoluciones en 7 días: ' + esc(c.devoluciones_7d) + '.' : '') + '</p>';
    $('#dinList').innerHTML = D.lista && D.lista.length ? '<div class="cbody">' + D.lista.slice().sort((a, b) => (b.dias_sin_respuesta === null || b.dias_sin_respuesta === undefined ? -1 : b.dias_sin_respuesta) - (a.dias_sin_respuesta === null || a.dias_sin_respuesta === undefined ? -1 : a.dias_sin_respuesta) || (b.dias_abierta || 0) - (a.dias_abierta || 0)).map((x) => casoRow(x, 'din', x.thread_id && enRec[String(x.thread_id).toLowerCase()])).join('') + '</div>' + pie
      : din === null ? '<p class="cnote">' + esc(L0(stI, 'Hoy no hay dato de asuntos de dinero.')) + '</p>'
      : din === 0 ? '<p class="cnote">Ningún asunto de dinero abierto.' + (c && c.devoluciones_7d ? '<br>Devoluciones en 7 días: ' + esc(c.devoluciones_7d) + '.' : '') + '</p>'
      : '<p class="cnote"><b>' + esc(plural(din, 'asunto de dinero abierto', 'asuntos de dinero abiertos')) + '.</b> ' + esc(sinDet(D)) + '</p>' + pie;
    defaultOpen('dRecl', rec > 0); defaultOpen('dDin', din > 0);
  }
  function L0(stale, otro) { return stale ? stale.charAt(0).toUpperCase() + stale.slice(1) + '.' : otro; }

  // ---------- Incidencias del día (las dictas tú) ----------
  function renderIncidencias() {
    const list = incidenciasList(); const hoy = ymd(today());
    const cerradas = cng().filter((it) => isInc(it) && it.estado === 'hecho' && localDay(it.hecho_at) === hoy).length;
    $('#incS').textContent = [list.length ? plural(list.length, 'abierta', 'abiertas') : 'ninguna abierta', cerradas ? plural(cerradas, 'resuelta hoy', 'resueltas hoy') : ''].filter(Boolean).join(' · ');
    defaultOpen('dInc', list.length > 0);
    $('#incidencias').innerHTML = list.length ? list.map((it) => { const d = localDay(it.created_at); return rowLi(it, d === hoy ? hhmm(it.created_at) : ago(it.created_at)); }).join('')
      : '<li class="plain"><span class="muted">Sin incidencias abiertas.</span><span></span></li>';
  }

  // ---------- Tendencia de 7 días (lecturas guardadas de GolfManager) ----------
  async function loadHist() {
    if (state.histAt && Date.now() - state.histAt < 30 * 60000) return;
    const desde = ymd(addDays(today(), -7)), hasta = ymd(today()); let rows = [];
    for (let p = 0; p < 4; p++) {
      const { data, error } = await sb.from('reservas_historico').select('fecha,unidad,reservas,generado').gte('fecha', desde).lte('fecha', hasta).order('generado', { ascending: false }).range(p * 1000, p * 1000 + 999);
      if (error || !Array.isArray(data)) return; rows = rows.concat(data); if (data.length < 1000) break;
    }
    const last = {}; rows.forEach((x) => { const k = x.fecha + '|' + x.unidad; if (!last[k] || String(x.generado) > String(last[k].generado)) last[k] = x; });
    state.hist = Object.keys(last).map((k) => last[k]); state.histAt = Date.now();
  }
  function renderTendencia() {
    const el = $('#tend'); if (!el) return; const h = Array.isArray(state.hist) ? state.hist : [];
    const golf = h.filter((x) => /golf|campo|green/i.test(x.unidad) && !/gourmet/i.test(x.unidad));
    if (golf.length < 2) { el.hidden = true; return; }
    const por = {}; golf.forEach((x) => { por[x.fecha] = x; }); const hoy = ymd(today()); const dias = []; for (let i = 7; i >= 0; i--) dias.push(ymd(addDays(today(), -i)));
    const max = Math.max.apply(null, dias.map((d) => por[d] ? por[d].reservas || 0 : 0).concat(1));
    el.hidden = false;
    el.innerHTML = lab('Golf · últimos 7 días') + '<div class="bars">' + dias.map((d) => { const x = por[d]; const n = x ? x.reservas || 0 : null;
      return '<div class="col' + (d === hoy ? ' hoy' : '') + '"><b>' + (n === null ? '—' : n) + '</b><i style="height:' + (n === null ? 0 : Math.max(3, n / max * 60)).toFixed(0) + 'px"></i><small>' + DIAS3[parseYmd(d).getDay()].slice(0, 1) + '</small></div>'; }).join('') + '</div>' +
      '<p>Reservas de golf en la última lectura de cada día' + (por[hoy] ? '; hoy, a las ' + hhmm(por[hoy].generado) : '') + '.</p>';
  }

  // ---------- resúmenes de módulos ----------
  function renderResumenes() {
    // El tablero enseña la primera línea del parte; el resto se despliega sin salir de la casilla
    const pm = $('#parteMas'); const tp = $('#tParte');
    if (pm && tp) { const extra = $('#parte').querySelectorAll('p:not(.calm):not(.empty)').length - 1 + ($('#parte').querySelector('.since') ? 1 : 0); const cut = tp.classList.contains('cut');
      const largo = [...$('#parte').querySelectorAll('p:not(.calm):not(.empty)')].some((x) => x.scrollHeight > x.clientHeight + 2); pm.hidden = extra <= 0; pm.textContent = cut ? 'Ampliar · ' + extra + ' más' : 'Recoger'; pm.setAttribute('aria-expanded', String(!cut)); }

    const v = $('#vieneS'); if (v) v.textContent = vieneTxt().txt;
    const c = $('#cerradoS'); if (c && $('#cierreLine')) c.textContent = $('#cierreLine').textContent.replace(/^Hoy: /, 'hoy ');
  }

  // ---------- hoja para soltar o dictar ----------
  function openSoltar(dictar) { $('#soltarOverlay').hidden = false; if (dictar && SR && !rec && !$('#btnMic').hidden) $('#btnMic').click(); else setTimeout(() => { try { $('#suelta').focus(); } catch (e) {} }, 60); }
  function closeSoltar() { stopMic(); $('#soltarOverlay').hidden = true; }
  $('#orb').addEventListener('click', () => { if (chatOn()) openChat(true); else openSoltar(true); }); // P170: con la conversación encendida, el micro la abre
  $('#sCerrar').addEventListener('click', closeSoltar);
  $('#soltarOverlay').addEventListener('click', (e) => { if (e.target === $('#soltarOverlay')) closeSoltar(); });
  $('#chipInc').addEventListener('click', () => { const b = $('#chipInc'); b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('#soltarOverlay').hidden) closeSoltar(); });

  // ---------- aviso con «Deshacer» ----------
  let toastTimer = null;
  function toast(msg, undo) {
    const t = $('#toast'); t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" class="mini" id="toastUndo">Deshacer</button>' : '');
    t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 6000);
    if (undo) $('#toastUndo').addEventListener('click', async () => { t.hidden = true; clearTimeout(toastTimer); await undo(); });
  }

  // ---------- último estado guardado (abre al instante y sin cobertura) ----------
  // P218 (V12.8): la copia guardada caduca a los 7 días; al cerrar sesión (o si Supabase la cierra) se borra todo lo guardado.
  const SNAP_TTL = 7 * 86400000;
  const LOCAL_DATOS = ['dp6.snap', 'dp6.nov', 'dp6.novNext', 'dp6.correos', 'dp.chat', 'dp.suelta'];
  function borrarLocal() { try { LOCAL_DATOS.forEach((k) => localStorage.removeItem(k)); } catch (e) {} try { sessionStorage.clear(); } catch (e) {} CORREOS = {}; }
  const SNAP = 'dp6.snap'; const SNAPK = ['items', 'events', 'prep', 'briefing', 'briefingPrev', 'revision', 'libreta', 'solicitudes', 'sync', 'vivoRaw', 'semana', 'hist', 'vig', 'metricas', 'avisos', 'areas', 'resp'];
  function saveSnap() { try { const o = { at: Date.now() }; SNAPK.forEach((k) => { o[k] = state[k]; }); localStorage.setItem(SNAP, JSON.stringify(o)); } catch (e) {} }
  function loadSnap() { try { const s = JSON.parse(localStorage.getItem(SNAP) || 'null'); if (!s || !Array.isArray(s.items)) return false; if (!(s.at > 0) || Date.now() - s.at > SNAP_TTL) { localStorage.removeItem(SNAP); return false; } SNAPK.forEach((k) => { if (s[k] !== undefined && s[k] !== null) state[k] = s[k]; }); state.snapAt = s.at; return true; } catch (e) { return false; } }
  function storedUserOk() { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) { const v = JSON.parse(localStorage.getItem(k)); const u = v && (v.user || (v.currentSession && v.currentSession.user)); if (u && u.email && u.email === correo('__CORREO_1__')) return true; } } } catch (e) {} return false; }
  function snapTxt() { const iso = new Date(state.snapAt).toISOString(); return 'Sin conexión: ves los datos de ' + (localDay(iso) === ymd(today()) ? 'las ' : 'el ' + fmtShort(localDay(iso)) + ', ') + hhmm(iso) + '.'; }
  $('#btnSalir').addEventListener('click', () => { borrarLocal(); });

  // ---------- apariencia: automática, noche o día ----------
  const TEMAS = ['auto', 'dark', 'light']; const TEMAN = { auto: 'Automática', dark: 'Noche', light: 'Día' };
  function temaActual() { try { const t = localStorage.getItem('dp6.theme'); return TEMAS.includes(t) ? t : 'auto'; } catch (e) { return 'auto'; } }
  function applyTheme() {
    const t = temaActual(); if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
    $('#btnTema').textContent = 'Apariencia: ' + TEMAN[t];
    const dark = t === 'dark' || (t === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#0A1220' : '#F2F4F7');
  }
  $('#btnTema').addEventListener('click', () => { try { localStorage.setItem('dp6.theme', TEMAS[(TEMAS.indexOf(temaActual()) + 1) % 3]); } catch (e) {} applyTheme(); });
  applyTheme();

  // El reloj de la cabecera y la esfera avanzan cada minuto; los datos se recargan cada 5 minutos mientras la app está a la vista.
  setInterval(() => { if (!document.hidden && !$('#appView').hidden) { header(); renderInicio(); } }, 60000);
  setInterval(() => { if (!document.hidden && !$('#appView').hidden && navigator.onLine !== false) loadAll(); }, 5 * 60000);

  // ================= V6.1 (21/11/2026 · Sr. Vela) =================
  // «Vigilar» y avisos al móvil (fase 2 de Supabase), buzón por bandeja y responsable, filtro por pestañitas en «Esperando
  // respuesta del equipo», parte como lista numerada y nombres de torneo sin mayúsculas corridas.
  const fmtN = (v) => v === null || v === undefined || v === '' ? '—' : String(Math.round(Number(v) * 100) / 100).replace('.', ',');
  const OPS = { '<': 'menor que', '<=': 'menor o igual que', '>': 'mayor que', '>=': 'mayor o igual que', '=': 'igual a' };
  const I_PLUS = '<path d="M12 5v14M5 12h14"></path>';

  // ---------- carga de lo nuevo (si la fase 2 no estuviera instalada, estos módulos simplemente no salen) ----------
  let canal6 = null, extraT = null;
  async function loadExtra() {
    const [v, m, a, ar, rp] = await Promise.all([
      sb.from('vigilancias').select('*').order('created_at'), sb.from('vigilar_metricas').select('*').order('orden'),
      sb.from('avisos').select('*').order('at', { ascending: false }).limit(12), sb.rpc('buzon_areas', { p_dias: 7 }), sb.from('despacho_responsables').select('*')]);
    if (!v.error && Array.isArray(v.data)) state.vig = v.data; if (!m.error && Array.isArray(m.data)) state.metricas = m.data;
    if (!a.error && Array.isArray(a.data)) state.avisos = a.data; if (!ar.error && ar.data && Array.isArray(ar.data.areas)) state.areas = ar.data;
    if (!rp.error && Array.isArray(rp.data)) state.resp = rp.data;
    if (!canal6 && !v.error) {
      const re = () => { clearTimeout(extraT); extraT = setTimeout(async () => { await loadExtra(); renderAll(); }, 300); };
      canal6 = sb.channel('despacho6').on('postgres_changes', { event: '*', schema: 'public', table: 'vigilancias' }, re).on('postgres_changes', { event: '*', schema: 'public', table: 'avisos' }, re); canal6.subscribe();
    }
    pushEstado();
  }

  // ---------- Vigilar ----------
  function metrica(k) { return (state.metricas || []).find((x) => x.clave === k) || { clave: k, nombre: k, unidad: '', fuente: '' }; }
  function conUnidad(v, u) { return fmtN(v) + (u === '' ? '' : u === '/100' ? '/100' : ' ' + u); }
  function renderVigilar() {
    const d = $('#dVig'); const list = Array.isArray(state.vig) ? state.vig : null;
    if (!d) return; d.hidden = list === null; if (list === null) { setTile('tVig', '', { hidden: true }); return; }
    const al = list.filter((r) => r.activa && r.en_alerta);
    $('#vigS').textContent = list.length ? [plural(list.length, 'regla', 'reglas'), al.length ? al.length + ' en alerta' : 'ninguna en alerta'].join(' · ') : 'sin reglas todavía';
    $('#vigList').innerHTML = list.length ? list.map((r) => { const m = metrica(r.metrica); const est = !r.activa ? 'off' : r.en_alerta ? 'bad' : r.valor === null || r.valor === undefined ? 'nd' : 'ok';
      return '<button type="button" class="vgrow ' + est + '" data-vig="' + esc(r.id) + '"><span class="dot"></span><span class="vt2"><b>' + esc(r.titulo) + '</b><span>' + esc(m.nombre + ' ' + ({ '>=': '≥', '<=': '≤' }[r.op] || r.op) + ' ' + conUnidad(r.umbral, m.unidad)) + ' · ' +
        (!r.activa ? 'en pausa' : r.valor === null || r.valor === undefined ? 'sin dato ahora' : 'ahora ' + esc(conUnidad(r.valor, m.unidad))) + (r.evaluada_at && r.activa ? ' · ' + hhmm(r.evaluada_at) : '') + '</span></span><span class="go">' + svg(I_GO, 18) + '</span></button>'; }).join('')
      : '<p class="cnote">Sin reglas. Añade la primera con el botón de abajo.</p>';
    // avisos
    const av = Array.isArray(state.avisos) ? state.avisos : []; const hoy = ymd(today());
    $('#avList').innerHTML = av.length ? av.slice(0, 8).map((a) => '<li class="plain"><span>' + esc(a.titulo) + (a.cuerpo ? '<span class="sub">' + esc(a.cuerpo) + '</span>' : '') + '</span><span class="r">' + esc((localDay(a.at) === hoy ? '' : fmtShort(localDay(a.at)) + ' ') + hhmm(a.at)) + '</span></li>').join('')
      : '<li class="plain"><span class="muted">Todavía no hay avisos.</span><span></span></li>';
    const p = state.push || 'cargando'; const ps = $('#pushS'), pb = $('#btnPush'), pt = $('#btnPushTest');
    ps.textContent = p === 'activo' ? 'Avisos activados en este dispositivo.' : p === 'denegado' ? 'Los avisos están bloqueados para Despacho en los ajustes de este dispositivo.'
      : p === 'no' ? 'Aquí no se pueden activar avisos. En el iPhone: añade Despacho a la pantalla de inicio y ábrelo desde ese icono.' : p === 'inactivo' ? 'Este dispositivo todavía no recibe avisos.' : '';
    pb.hidden = p !== 'inactivo'; pt.hidden = p !== 'activo';
    // casilla del tablero
    setTile('tVig', lab('Vigilar') + '<span class="go">' + sub(al.length ? al.length + ' en alerta · ' + al[0].titulo : list.length ? 'todo en orden · ' + plural(list.length, 'regla', 'reglas') : 'sin reglas') + svg(I_GO, 16) + '</span>',
      { crit: al.length > 0, sig: al.map((r) => r.id).sort().join('|') });
  }
  function openVig(r) {
    state.vigEdit = r || null; const ms = state.metricas || [];
    $('#vgMet').innerHTML = ms.map((m) => '<option value="' + esc(m.clave) + '">' + esc(m.nombre) + (m.unidad ? ' (' + esc(m.unidad) + ')' : '') + ' · ' + esc(m.fuente) + '</option>').join('');
    $('#vgTitle').textContent = r ? 'Regla' : 'Nueva regla';
    $('#vgTitulo').value = r ? r.titulo : ''; $('#vgMet').value = r ? r.metrica : (ms[0] ? ms[0].clave : ''); $('#vgOp').value = r ? r.op : '>';
    $('#vgUmbral').value = r ? String(r.umbral).replace('.', ',') : ''; $('#vgDesde').value = r ? r.desde_hora : 7; $('#vgHasta').value = r ? r.hasta_hora : 22;
    $('#vgActiva').checked = r ? !!r.activa : true; $('#vgDel').hidden = !r; $('#vgDel').textContent = 'Eliminar'; $('#vgDel').dataset.armed = ''; $('#vgStatus').textContent = '';
    $('#vigOverlay').hidden = false;
  }
  function closeVig() { $('#vigOverlay').hidden = true; state.vigEdit = null; }
  $('#vigList').addEventListener('click', (e) => { const b = e.target.closest('[data-vig]'); if (!b) return; const r = (state.vig || []).find((x) => x.id === b.dataset.vig); if (r) openVig(r); });
  $('#btnVigNew').addEventListener('click', () => openVig(null));
  $('#vgCancel').addEventListener('click', closeVig);
  $('#vigOverlay').addEventListener('click', (e) => { if (e.target === $('#vigOverlay')) closeVig(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !$('#vigOverlay').hidden) closeVig(); });
  $('#vgSave').addEventListener('click', async () => {
    const st = $('#vgStatus'); const umbral = Number(String($('#vgUmbral').value).trim().replace(',', '.'));
    const desde = Number($('#vgDesde').value), hasta = Number($('#vgHasta').value); const met = $('#vgMet').value, op = $('#vgOp').value;
    if (!met) { st.textContent = 'Elige qué vigilar.'; return; }
    if (String($('#vgUmbral').value).trim() === '' || !isFinite(umbral)) { st.textContent = 'Escribe el valor a partir del cual avisar.'; return; }
    if (!(desde >= 0 && desde <= 23 && hasta >= 1 && hasta <= 24 && desde < hasta)) { st.textContent = 'El horario va de 0 a 24 y «desde» tiene que ser menor que «hasta».'; return; }
    const m = metrica(met); const titulo = ($('#vgTitulo').value.trim() || (m.nombre + ' ' + OPS[op] + ' ' + conUnidad(umbral, m.unidad))).slice(0, 160);
    const data = { titulo, metrica: met, op, umbral, desde_hora: desde, hasta_hora: hasta, activa: $('#vgActiva').checked };
    // Si cambia la condición, la regla vuelve a empezar: no arrastra la alerta de la condición anterior.
    const r = state.vigEdit; if (r && (r.metrica !== met || r.op !== op || Number(r.umbral) !== umbral)) Object.assign(data, { en_alerta: false, alerta_desde: null, valor: null, evaluada_at: null });
    $('#vgSave').disabled = true;
    const { error } = r ? await sb.from('vigilancias').update(data).eq('id', r.id) : await sb.from('vigilancias').insert(data);
    $('#vgSave').disabled = false;
    if (error) { st.textContent = 'No se pudo guardar (' + error.message + ').'; return; }
    closeVig(); await loadExtra(); renderAll(); toast(r ? 'Regla guardada.' : 'Regla creada: se comprueba cada 5 minutos.');
  });
  $('#vgDel').addEventListener('click', async () => {
    const b = $('#vgDel'); if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = '¿Seguro? Eliminar'; return; }
    if (!state.vigEdit) return; const { error } = await sb.from('vigilancias').delete().eq('id', state.vigEdit.id);
    if (error) { $('#vgStatus').textContent = 'No se pudo eliminar (' + error.message + ').'; return; }
    closeVig(); await loadExtra(); renderAll();
  });

  // ---------- avisos al móvil ----------
  const b64uBytes = (s) => { const t = String(s).replace(/-/g, '+').replace(/_/g, '/'); const p = t + '='.repeat((4 - (t.length % 4)) % 4); const raw = atob(p); const out = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return out; };
  async function pushEstado() {
    let e = 'no';
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
        if (Notification.permission === 'denied') e = 'denegado';
        else { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && Notification.permission === 'granted' ? await reg.pushManager.getSubscription() : null; e = s ? 'activo' : 'inactivo'; }
      }
    } catch (err) { e = 'no'; }
    if (state.push !== e) { state.push = e; renderVigilar(); }
  }
  $('#btnPush').addEventListener('click', async () => {
    const ps = $('#pushS'); const b = $('#btnPush'); b.disabled = true;
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { state.push = perm === 'denied' ? 'denegado' : 'inactivo'; renderVigilar(); return; }
      const { data: pub, error: e1 } = await sb.rpc('avisos_clave_publica');
      if (e1 || !pub) { ps.textContent = 'El servidor de avisos no ha dado su clave' + (e1 ? ' (' + e1.message + ')' : '') + '. Inténtalo en un minuto.'; return; }
      const reg = await navigator.serviceWorker.ready; const opts = { userVisibleOnly: true, applicationServerKey: b64uBytes(pub) };
      let s = await reg.pushManager.getSubscription();
      if (!s) { try { s = await reg.pushManager.subscribe(opts); } catch (err) { const old = await reg.pushManager.getSubscription(); if (old) { await old.unsubscribe(); s = await reg.pushManager.subscribe(opts); } else throw err; } }
      const j = s.toJSON(); const ua = navigator.userAgent; const disp = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Navegador';
      const { error: e2 } = await sb.from('push_subs').upsert({ endpoint: s.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, dispositivo: disp, activa: true, fallos: 0 }, { onConflict: 'endpoint' });
      if (e2) { ps.textContent = 'No se pudo registrar este dispositivo (' + e2.message + ').'; return; }
      state.push = 'activo'; renderVigilar(); toast('Avisos activados en este dispositivo.');
    } catch (err) { ps.textContent = 'No se pudieron activar los avisos (' + (err && err.message ? err.message : err) + ').'; }
    finally { b.disabled = false; }
  });
  $('#btnPushTest').addEventListener('click', async () => {
    const { error } = await sb.from('avisos').insert({ tipo: 'prueba', titulo: 'Aviso de prueba', cuerpo: 'Si lo ves en el móvil, los avisos funcionan.' });
    toast(error ? 'No se pudo enviar la prueba (' + error.message + ').' : 'Prueba enviada: debería llegar en unos segundos.');
  });

  // ---------- buzón por bandeja y responsable ----------
  // Extranjeros es de Mónica y Escuela de Jessica (lo guarda Supabase, no el código): aquí se ve si cada bandeja está al día.
  function respDe(nombre) { const n = norm(nombre); const r = (state.resp || []).find((x) => x.patron && n.includes(norm(x.patron))); return r || null; }
  // Gmail etiqueta cada correo con un Área (Escuela CNG, Extranjeros…) y con un Responsable (Atención al Cliente, Sergio…).
  // Aquí se mide por Área, que es lo que lleva cada responsable de verdad; mientras la revisión guardada no traiga el área, por bandeja.
  function modoAreas() {
    const r = state.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : [];
    return pend.some((p) => p && 'area' in p) || (!pend.length && !!(state.areas && state.areas.area_desde)) ? 'area' : 'bandeja';
  }
  function grupoDe(p, modo) { return modo === 'area' ? (p.area || 'Sin área') : (p.bandeja || 'Sin bandeja'); }
  function areasList() {
    const r = state.revision; const pend = r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : [];
    const modo = modoAreas(); const pre = modo === 'area' ? 'a:' : 'b:'; const por = {};
    const fila = (k) => por[k] || (por[k] = { nombre: k, clave: pre + k, ahora: 0, max_dias: null, salieron: null, serie: [], en: [] });
    pend.forEach((p) => { const o = fila(grupoDe(p, modo)); o.ahora++; if (typeof p.dias === 'number') o.max_dias = Math.max(o.max_dias === null ? 0 : o.max_dias, p.dias); if (modo === 'area' && p.bandeja && !o.en.includes(p.bandeja)) o.en.push(p.bandeja); });
    const hist = state.areas ? (modo === 'area' ? state.areas.por_area : state.areas.areas) : null;
    (Array.isArray(hist) ? hist : []).forEach((h) => { const o = fila(h.bandeja); o.salieron = h.salieron; o.serie = Array.isArray(h.serie) ? h.serie : []; });
    // las áreas con responsable salen siempre: «al día» también es un dato. Sin dato por área todavía, se dice, no se inventa.
    (state.resp || []).forEach((x) => { if (!Object.keys(por).some((k) => norm(k).includes(norm(x.patron)))) Object.assign(fila(x.area), modo === 'area' ? {} : { sinDato: true, clave: '' }); });
    return Object.keys(por).map((k) => Object.assign(por[k], { resp: respDe(k), modo })).sort((a, b) => (b.resp ? 1 : 0) - (a.resp ? 1 : 0) || b.ahora - a.ahora || a.nombre.localeCompare(b.nombre));
  }
  function areasResumen() { return areasList().filter((a) => a.resp).map((a) => a.nombre + ': ' + (a.sinDato ? 'sin dato aún' : a.ahora ? a.ahora + (a.max_dias ? ' · ' + a.max_dias + ' d' : '') : 'al día')); }
  function renderAreas() {
    const d = $('#dAreas'); if (!d) return; const r = state.revision; d.hidden = !r; if (!r) return;
    const list = areasList(); const modo = modoAreas(); const dias = []; for (let i = 6; i >= 0; i--) dias.push(ymd(addDays(today(), -i)));
    $('#areasT').textContent = modo === 'area' ? 'Por área y responsable' : 'Por bandeja y responsable';
    const res = areasResumen(); $('#areasS').textContent = res.length ? res.join(' · ') : plural(list.length, modo === 'area' ? 'área' : 'bandeja', modo === 'area' ? 'áreas' : 'bandejas');
    const max = Math.max.apply(null, list.map((a) => Math.max.apply(null, a.serie.map((s) => s.n).concat(a.ahora, 1))));
    // por área solo hay historia desde que la revisión guarda el área: se dice desde cuándo
    const desde = modo === 'area' && state.areas && state.areas.area_desde ? localDay(state.areas.area_desde) : null;
    const periodo = desde && desde > dias[0] ? (desde === ymd(today()) ? 'desde hoy' : 'desde el ' + fmtShort(desde)) : 'en 7 días';
    $('#areasList').innerHTML = list.map((a) => { const por = {}; a.serie.forEach((s) => { por[s.dia] = s.n; }); const hot = a.max_dias !== null && a.max_dias >= 3;
      const bars = a.serie.length ? '<span class="spark" role="img" aria-label="Pendientes al final de cada uno de los últimos 7 días">' + dias.map((x) => '<i style="height:' + (por[x] ? Math.max(3, Math.round(por[x] / max * 22)) : 2) + 'px"' + (por[x] ? '' : ' class="z"') + '></i>').join('') + '</span>' : '<span class="spark"></span>';
      const sub2 = [a.resp ? a.resp.responsable : '', a.en.filter((x) => norm(x) !== norm(a.nombre)).length ? 'asignados a ' + a.en.filter((x) => norm(x) !== norm(a.nombre)).join(', ') : ''].filter(Boolean).join(' · ');
      return '<button type="button" class="arow' + (hot ? ' hot' : '') + (a.clave && state.eqFilter === a.clave ? ' sel' : '') + '" data-eqf="' + esc(a.clave) + '" data-ir="1"' + (a.ahora ? '' : ' disabled') + '>' +
        '<span class="an"><b>' + esc(a.nombre) + '</b>' + (sub2 ? '<span>' + esc(sub2) + '</span>' : '') + '</span>' + bars +
        '<span class="ast">' + (a.sinDato ? '<b class="nd">sin dato</b><span>por área, aún</span>' : a.ahora ? '<b>' + esc(a.ahora) + '</b><span>' + (a.max_dias === null ? 'esperando' : a.max_dias === 0 ? 'de hoy' : 'hasta ' + a.max_dias + ' d') + '</span>' : '<b class="ok">al día</b><span>nada esperando</span>') + '</span>' +
        (a.sinDato ? '<span class="aft">La revisión del buzón guardada todavía no trae el área de cada correo. Llega con la próxima pasada (cada 30 minutos).</span>' : '') +
        (a.salieron !== null && !(a.salieron === 0 && desde === ymd(today())) ? '<span class="aft">' + (a.salieron === 1 ? '1 hilo ha salido' : a.salieron + ' hilos han salido') + ' de pendientes ' + periodo + '</span>' : '') + '</button>'; }).join('');
  }

  // ---------- filtro de «Esperando respuesta del equipo» por pestañita ----------
  function eqMatch(p) {
    const f = state.eqFilter; if (!f) return true; const d = typeof p.dias === 'number' ? p.dias : null;
    if (f === 'e:vie') return d !== null && d >= 3; if (f === 'e:rec') return d !== null && d > 0 && d < 3; if (f === 'e:hoy') return d !== null && d <= 0;
    if (f.slice(0, 2) === 'a:') return (p.area || 'Sin área') === f.slice(2);
    return f.slice(0, 2) === 'b:' && (p.bandeja || 'Sin bandeja') === f.slice(2);
  }
  function fchip(cls, key, txt) { return '<button type="button" class="chip fbtn ' + cls + '" data-eqf="' + esc(key) + '" aria-pressed="' + (state.eqFilter === key ? 'true' : 'false') + '">' + esc(txt) + '</button>'; }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-eqf]'); if (!b || b.disabled) return;
    const k = b.dataset.eqf; if (b.dataset.ir && !k) return; state.eqFilter = state.eqFilter === k && !b.dataset.ir ? null : k; if (k === '') state.eqFilter = null;
    renderEquipo(); renderAreas();
    if (b.dataset.ir) { const d = $('#dEq'); if (d && !d.open) { d.dataset.auto = '1'; d.open = true; } requestAnimationFrame(() => d.scrollIntoView({ block: 'start' })); }
  });

  // ---------- nombres en mayúsculas corridas → nombre propio ----------
  const SIGLAS = /^(RFEG|CNG|WAGR|PGA|LET|FGM|AESGOLF|AECG|RCG|CG|II|III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XX|XXI|XXV|XXX|U\d+|SUB-?\d+)$/;
  const MENUDAS = /^(de|del|la|las|el|los|y|e|en|a|al|por|con|para)$/;
  function nice(s) {
    s = String(s || '').trim(); if (!s || s !== s.toUpperCase() || !/[A-ZÁÉÍÓÚÑ]{3}/.test(s)) return s;
    return s.split(/(\s+|-)/).map((w, i) => { if (!/[A-ZÁÉÍÓÚÑ]/.test(w) || SIGLAS.test(w) || /\d/.test(w)) return w; const l = w.toLowerCase(); return i > 0 && MENUDAS.test(l) ? l : l.charAt(0).toUpperCase() + l.slice(1); }).join('');
  }

  // ---------- arranque ----------
  async function showFor(session) {
    // P218 (V12.8): con la verificación en dos pasos activada, sin el código no se carga nada.
    if (session && session.user && await mfaPendiente()) { mfaPedir(); return; }
    mfaOcultar();
    let ok = !!(session && session.user) && await esSergio(session);
    if (ok) await cargarCorreos();
    // V6: sin red y con tu sesión guardada en este dispositivo, se abre con el último estado guardado.
    const sinRed = !ok && !session && navigator.onLine === false && storedUserOk();
    if (sinRed) ok = true;
    $('#loginView').hidden = ok; $('#appView').hidden = !ok; $('#dock').hidden = !ok;
    if (session && !ok) lgStatus('Este acceso es solo para Sergio Vela.', true);
    if (!ok) return;
    if (!state.loaded && !state.snapAt) loadSnap();
    header(); applyTab(); renderAll();
    if (sinRed) { state.loaded = true; if (state.snapAt) showBanner(snapTxt(), true); else showBanner('Sin conexión y sin datos guardados todavía.', true); renderAll(); return; }
    await loadAll(); subscribe();
  }
  // ================= P170 · Conversación de Despacho · V8 (06/12/2026 · Sr. Vela) =================
  // Se abre desde el micro dorado cuando el interruptor «preguntar» está encendido (ajustes.chat_interruptores). Apagado, el micro
  // abre la hoja de siempre y nada de esto se ve. La app solo escribe mensajes suyos en `chat` y cambia el estado de `acciones`
  // (confirmar, deshacer, descartar); lo demás lo hace la función despacho-chat. Nada sale sin su toque y sin vencer el margen.
  var chat = { sw: null, msgs: [], acc: {}, canal: null, ctx: null, t: null, reloj: null, local: [], dicho: null, rec: null, base: '', listo: false };
  function chatOn() { return !!(chat && chat.sw && chat.sw.preguntar === true); }
  function chHora(iso) { try { return new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso)); } catch (e) { return ''; } }
  function chUrl(u) { return /^https:\/\//i.test(String(u || '')) ? esc(u) : ''; }
  function chStatus(msg, err) { const s = $('#chStatus'); s.textContent = msg || ''; s.classList.toggle('err', !!err); }
  function chAbierto() { return !$('#chatOverlay').hidden; }

  async function chatArranque() {
    try { const { data } = await sb.from('ajustes').select('valor').eq('clave', 'chat_interruptores').maybeSingle(); chat.sw = data && data.valor ? JSON.parse(data.valor) : null; } catch (e) { chat.sw = null; }
    if (typeof renderTurnos === 'function') { try { renderTurnos(); } catch (e) {} }
    v9AutoAbrir(); v9Estados(); // V9
    if (chatOn() && !chat.v9Cargado) { chat.v9Cargado = true; chatCargar(); } // V9: estados de las acciones también en Inicio
    if (!chatOn() || chat.canal) return;
    chat.canal = sb.channel('despacho-chat');
    ['chat', 'acciones'].forEach((t) => chat.canal.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => { clearTimeout(chat.t); chat.t = setTimeout(chatCargar, 150); }));
    chat.canal.subscribe();
  }
  async function chatCargar() {
    const [m, a] = await Promise.all([
      sb.from('chat').select('*').gte('at', new Date(Date.now() - 36 * 3600e3).toISOString()).order('at', { ascending: false }).limit(80),
      sb.from('acciones').select('*').gte('at', new Date(Date.now() - 7 * 86400e3).toISOString()).order('at', { ascending: false }).limit(40),
    ]);
    if (m.error || a.error) { chStatus('No se pudo cargar la conversación.', true); return; }
    const antes = chat.acc; // V9: para detectar acciones que acaban de terminar
    chat.msgs = (m.data || []).slice().reverse(); chat.acc = {}; (a.data || []).forEach((x) => { chat.acc[x.id] = x; });
    v9Transiciones(antes, chat.acc);
    chatPintar(); chatDecir();
  }

  // ---------- tarjetas ----------
  function chPunto(e) { return '<i class="pt' + (e === 'crit' || e === 'aviso' || e === 'ok' ? ' ' + e : '') + '"></i>'; }
  function chFila(f) {
    const u = chUrl(f.enlace);
    return '<div class="chrow">' + chPunto(f.estado) + '<div class="tx"><b>' + (u ? '<a href="' + u + '" target="_blank" rel="noopener">' + esc(f.titulo) + '</a>' : esc(f.titulo)) + '</b>' + (f.sub ? '<small>' + esc(f.sub) + '</small>' : '') + '</div>' + (f.etiqueta ? '<span class="chtag' + (f.estado === 'crit' || f.estado === 'aviso' ? ' ' + f.estado : '') + '">' + esc(f.etiqueta) + '</span>' : '') + '</div>';
  }
  function chUltimaDe(accionId) { let id = null; chat.msgs.forEach((m) => { if (m.tarjeta && m.tarjeta.accion_id === accionId) id = m.id; }); return id; }
  function chAcciones(a, tj) {
    if (!a) return '';
    const id = esc(a.id); const d = a.datos || {};
    const gm = d.thread_id ? 'https://mail.google.com/mail/u/0/#all/' + encodeURIComponent(d.thread_id) : 'https://mail.google.com/mail/u/0/#drafts';
    if (a.estado === 'lista') {
      const enviar = chat.sw && chat.sw.enviar === true;
      return (a.resultado ? '<p class="chsrc">' + esc(a.resultado) + '</p>' : '') + '<div class="chacts">' +
        (enviar ? '<button type="button" class="btn go" data-ch="confirmar" data-id="' + id + '">' + (tj.modo === 'reenvio' ? 'Pasar al equipo' : 'Enviar') + '</button>' : '<a class="btn go" href="' + gm + '" target="_blank" rel="noopener">Abrir en Gmail</a>') +
        (tj.modo === 'reenvio' ? '' : '<button type="button" class="btn" data-ch="corregir">Corregir</button>') +
        '<button type="button" class="btn ghost" data-ch="descartar" data-id="' + id + '">Descartar</button></div>';
    }
    if (a.estado === 'confirmada') {
      const s = Math.max(0, Math.ceil((Date.parse(a.no_antes_de) - Date.now()) / 1000)) || 0;
      return '<div class="chsale"><b class="chseg">' + (s > 0 ? s : '') + '</b><span>' + (s > 0 ? 'Sale en ' + s + ' s' : 'Saliendo…') + '</span>' + (s > 0 ? '<button type="button" class="btn" data-ch="deshacer" data-id="' + id + '">Deshacer</button>' : '') + '</div>';
    }
    if (a.estado === 'ejecutando') return '<div class="chsale"><b class="chseg"></b><span>Enviando…</span></div>';
    if (a.estado === 'hecha') return '<div class="chrow suelta">' + chPunto('ok') + '<div class="tx"><b>' + esc(a.resultado || 'Enviado') + '</b><small>Queda en el registro de hoy</small></div></div>';
    if (a.estado === 'error') return '<div class="chrow suelta">' + chPunto('crit') + '<div class="tx"><b>No ha salido</b><small>' + esc(a.resultado || '') + '</small></div></div><div class="chacts"><button type="button" class="btn" data-ch="reintentar" data-id="' + id + '">Volver a intentarlo</button><a class="btn ghost" href="' + gm + '" target="_blank" rel="noopener">Abrir en Gmail</a></div>';
    return '<p class="chsrc">Descartado. El borrador sigue en Gmail por si lo quieres.</p>';
  }
  function chLibreta(id) {
    const n = (state.libreta || []).find((x) => x.id === id);
    if (!n || n.estado !== 'ordenada') return '<p class="chpens">Ordenando…</p>';
    const sal = Array.isArray(n.salidas) ? n.salidas : [];
    if (!sal.length) return '<p class="chsrc">Guardado en la Libreta.</p>';
    return '<div class="chcard">' + sal.map((o) => {
      const fecha = o.fecha_limite ? fmtShort(parseYmd(o.fecha_limite)) : '';
      let sub = '', est = 'ok';
      if (o.error) { sub = 'No se pudo: ' + o.error; est = 'crit'; }
      else if (o.tipo === 'reunion') { sub = 'En tu calendario · ' + [fecha, o.hora].filter(Boolean).join(' · ') + (o.invitados && o.invitados.length ? ' · ' + o.invitados.length + (o.invitados.length === 1 ? ' invitación enviada' : ' invitaciones enviadas') : '') + (o.ya_estaba ? ' · ya estaba' : ''); if (o.choca && o.choca.length) { sub += ' · Choca con «' + o.choca.join('», «') + '»'; est = 'aviso'; } if (o.sin_invitar && o.sin_invitar.length) { sub += ' · Sin invitar: ' + o.sin_invitar.join(', '); est = 'aviso'; } }
      else if (o.tipo === 'recordatorio') sub = 'Aviso en su calendario · ' + [fecha, o.hora].filter(Boolean).join(' · ');
      else if (o.sumado) sub = 'Añadido a «' + (o.relacionado || 'un asunto abierto') + '»';
      else if (o.tipo === 'idea') { sub = 'Idea guardada en la Libreta'; est = ''; }
      else sub = [{ tarea: 'Tarea', seguimiento: 'Seguimiento', hablar: 'Para hablar', vencimiento: 'Vencimiento', pedido: 'Pedido' }[o.tipo] || 'Apuntado', o.persona, fecha].filter(Boolean).join(' · ');
      return chFila({ titulo: o.titulo || 'Apuntado', sub, estado: est });
    }).join('') + '</div>';
  }
  function chTarjeta(tj, m, esUltimo) {
    if (!tj || typeof tj !== 'object') return '';
    const src = tj.fuente ? '<p class="chsrc">' + esc(tj.fuente) + '</p>' : '';
    if (tj.tipo === 'lista') return '<div class="chcard">' + (tj.filas || []).map(chFila).join('') + '</div>' + (tj.mas ? '<p class="chsrc">y ' + Number(tj.mas) + ' más</p>' : '') + src;
    if (tj.tipo === 'cifras') return '<div class="chcifras">' + (tj.celdas || []).map((c) => '<div><span>' + esc(c.rotulo) + '</span><b>' + esc(c.valor) + '</b>' + (c.sub ? '<small>' + esc(c.sub) + '</small>' : '') + '</div>').join('') + '</div>' + src;
    if (tj.tipo === 'turnos') return '<div class="chcard">' + (tj.grupos || []).map((g) => '<div class="chgrp">' + esc(g.dep) + '</div>' + ((g.personas || []).length ? g.personas.map((p) => '<div class="chrow"><div class="tx"><b>' + esc(p.nombre) + '</b>' + (p.rol ? '<small>' + esc(p.rol) + '</small>' : '') + '</div><span class="hrs">' + esc(p.desde && p.hasta ? p.desde + ' – ' + p.hasta : 'sin horario') + '</span></div>').join('') : '<div class="chrow"><div class="tx"><small>Nadie con turno</small></div></div>')).join('') + '</div>' + (tj.ausencias ? '<p class="chsrc">' + Number(tj.ausencias) + (Number(tj.ausencias) === 1 ? ' ausencia' : ' ausencias') + ' · cuadrante, no fichaje real</p>' : '') + src;
    if (tj.tipo === 'borrador') {
      if (chUltimaDe(tj.accion_id) !== m.id) return '<p class="chsrc">Versión anterior del borrador.</p>';
      const a = chat.acc[tj.accion_id];
      return v9Pill(a) + '<div class="chcard chmail"><div class="hd"><span>PARA</span><span>' + esc(tj.para) + '</span><span>ASUNTO</span><span>' + esc(tj.asunto) + '</span></div><div class="bd">' + esc(tj.cuerpo) + '</div><div class="base">' + esc(tj.base || '') + '</div>' + (tj.avisos || []).map((w) => '<div class="warn">' + esc(w) + '</div>').join('') + '</div>' + chAcciones(a, tj);
    }
    if (tj.tipo === 'elegir') return '<div class="chopts">' + (tj.opciones || []).map((o, i) => '<button type="button" data-ch="elegir" data-m="' + esc(m.id) + '" data-i="' + i + '"' + (esUltimo ? '' : ' disabled') + '>' + esc(o.rotulo) + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</button>').join('') + '</div>';
    if (tj.tipo === 'libreta') return chLibreta(tj.libreta_id);
    if (tj.tipo === 'aviso') return '<p class="chsrc">' + esc(tj.texto || '') + '</p>';
    return '';
  }
  var LZAT={home:['Ponme al día','¿Qué es lo más urgente?','¿Qué correos esperan respuesta?'],tasks:['¿Qué es lo más urgente?','Cierra los dos primeros','Recuérdame mañana llamar a la federación'],mail:['¿Qué correos esperan respuesta?','Prepara una respuesta','¿Y los correos del equipo?'],staff:['¿Quién no ha fichado?','¿A qué hora ha fichado cada uno?','¿Quién trabaja mañana?'],field:['¿Cómo va el campo?','¿Cómo van las ventas?','¿Cuántas bolsas hay listas?'],tournaments:['¿Qué torneos hay esta semana?','Recuérdame el lunes revisar los horarios del torneo','¿Cómo va el campo?'],team:['¿Cuántas bolsas hay listas?','¿Qué delegué y sigue sin respuesta?','Pide a Caddy Master que revise los carros'],requests:['¿Qué delegué y sigue sin respuesta?','Pide a Caddy Master que revise los carros','¿Quién trabaja hoy?']};
  function chVacio() {
    const hoy = ymd(today());
    const hechas = Object.keys(chat.acc).map((k) => chat.acc[k]).filter((a) => a.estado === 'hecha' && a.hecha_at && ymd(new Date(a.hecha_at)) === hoy).sort((x, y) => String(y.hecha_at).localeCompare(String(x.hecha_at))).slice(0, 4);
    const lzk = document.documentElement.getAttribute('data-v6page'); const atajos = LZAT[lzk] || LZAT.home;
    return '<div class="chvacio"><p class="hola">¿En qué te ayudo?</p><p class="lz-hs">Pregunta por el día, pide que apunte o cierre algo, o que prepare un correo.</p>' +
      (hechas.length ? '<span class="lbl">Enviado hoy</span><div class="chcard">' + hechas.map((a) => '<div class="chrow">' + chPunto('ok') + '<div class="tx"><b>' + esc(a.resumen || 'Correo enviado') + '</b></div><span class="hrs">' + esc(chHora(a.hecha_at)) + '</span></div>').join('') + '</div>' : '') +
      '<span class="lbl">Prueba con</span><div class="chopts">' + atajos.map((t) => '<button type="button" data-ch="atajo">' + esc(t) + '</button>').join('') + '</div></div>';
  }
  function lzSig(m, u) { const s = u && m.tarjeta && m.tarjeta.siguientes; return s && s.length ? '<div class="lz-sig">' + s.map((x) => typeof x === 'string' ? '<button type="button" data-ch="atajo">' + esc(x) + '</button>' : '<button type="button" class="ir"' + (x.go ? ' data-go="' + esc(x.go) + '"' : /^(p:sales|part)$/.test(x.v6 || '') ? ' data-v6="' + esc(x.v6) + '"' : '') + '>' + esc(x.t) + '</button>').join('') + '</div>' : ''; }
  function chatPintar(alFinal) {
    const log = $('#chLog'); if (!log) return;
    const abajo = alFinal || log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    const todos = chat.msgs.concat(chat.local.filter((l) => !chat.msgs.some((x) => x.id === l.id)));
    const contestado = {}; todos.forEach((m) => { if (m.rol === 'despacho' && m.responde_a) contestado[m.responde_a] = true; });
    const ultimoEl = todos.filter((m) => m.rol === 'despacho').pop();
    let html = '';
    todos.forEach((m) => {
      if (m.rol === 'yo') {
        const t = m.texto || (m.contexto && m.contexto.eleccion ? 'Esa' : '');
        html += '<div class="chyo' + (m.estado === 'error' ? ' err' : '') + '">' + esc(t) + '</div>';
        if (!contestado[m.id] && m.estado !== 'error' && m.estado !== 'listo') html += '<p class="chpens">' + (Date.now() - Date.parse(m.at) > 180000 ? 'No ha llegado la respuesta. Vuelve a preguntármelo.' : '<span class="lz-pen" role="status"><i></i><i></i><i></i>Buscando en tus datos</span>') + '</p>';
      } else {
        html += '<div class="chel">' + (m.texto ? '<p class="lead">' + esc(m.texto) + '</p>' : '') + chTarjeta(m.tarjeta, m, ultimoEl && ultimoEl.id === m.id) + lzSig(m, ultimoEl && ultimoEl.id === m.id) + '</div>';
      }
    });
    log.innerHTML = html || chVacio();
    if (abajo) log.scrollTop = log.scrollHeight;
    // cuenta atrás viva mientras algo esté esperando su margen para salir
    const espera = Object.keys(chat.acc).some((k) => chat.acc[k].estado === 'confirmada' || chat.acc[k].estado === 'ejecutando');
    if (espera && !chat.reloj && chAbierto()) chat.reloj = setInterval(() => { if (!chAbierto()) { clearInterval(chat.reloj); chat.reloj = null; return; } chatPintar(); }, 500);
    if (!espera && chat.reloj) { clearInterval(chat.reloj); chat.reloj = null; }
    v9Estados(); // V9
  }
  // Respuesta en voz alta (extra «voz»): solo la frase, una vez, y solo con la conversación abierta.
  function chatDecir() {
    const u = chat.msgs.filter((m) => m.rol === 'despacho').pop();
    if (!u || u.id === chat.dicho) return;
    const primera = chat.dicho === null; chat.dicho = u.id;
    if (primera || !chAbierto() || !(chat.sw && chat.sw.extras && chat.sw.extras.voz === true) || !('speechSynthesis' in window) || !u.texto) return;
    try { window.speechSynthesis.cancel(); const v = new SpeechSynthesisUtterance(u.texto); v.lang = 'es-ES'; window.speechSynthesis.speak(v); } catch (e) {}
  }

  // ---------- escribir y actuar ----------
  function chAlto() { const t = $('#chTxt'); t.style.height = 'auto'; t.style.height = Math.min(132, t.scrollHeight + 2) + 'px'; }
  function chCtx() { const c = $('#chCtx'); if (chat.ctx) { c.hidden = false; c.innerHTML = 'Sobre: ' + esc(chat.ctx.rotulo) + '<button type="button" aria-label="Quitar" data-ch="sinctx">×</button>'; } else { c.hidden = true; c.innerHTML = ''; } }
  async function chatEnviar(texto, contexto) {
    const t = String(texto || '').trim(); if (!t && !contexto) return;
    chStatus('');
    const tmp = { id: 'local-' + Date.now(), rol: 'yo', texto: t, estado: 'nuevo', at: new Date().toISOString(), contexto: contexto || null };
    chat.local.push(tmp); chatPintar(true);
    const ctx = contexto || (chat.ctx ? { tarjeta: chat.ctx.tarjeta, dia: chat.ctx.dia || null } : null);
    const { data, error } = await sb.from('chat').insert({ rol: 'yo', texto: t, contexto: ctx }).select('*').single();
    chat.local = chat.local.filter((x) => x !== tmp);
    if (error) { chStatus('No se pudo enviar (' + error.message + '). El texto sigue en la caja.', true); if (!$('#chTxt').value) { $('#chTxt').value = t; chAlto(); } chatPintar(); return; }
    if (!chat.msgs.some((x) => x.id === data.id)) chat.msgs.push(data);
    chat.ctx = null; chCtx(); chatPintar(true);
  }
  async function chAccion(id, de, a) {
    const { data, error } = await sb.from('acciones').update({ estado: a }).eq('id', id).eq('estado', de).select('*');
    if (error || !data || !data.length) { chStatus(de === 'confirmada' ? 'Ya había salido: no se puede deshacer.' : 'No se pudo' + (error ? ' (' + error.message + ')' : ': ha cambiado mientras tanto') + '.', true); await chatCargar(); return; }
    chat.acc[id] = data[0]; chStatus(''); chatPintar();
  }
  function chStopMic() { if (chat.rec) { try { chat.rec.stop(); } catch (e) {} } }
  function openChat(dictar, ctx, sinFoco) {
    $('#chatOverlay').hidden = false; v9Marca(true); chat.ctx = ctx || null; chCtx(); chStatus('');
    try { const d = localStorage.getItem('dp.chat'); if (d && !$('#chTxt').value) { $('#chTxt').value = d; chAlto(); } } catch (e) {}
    chatPintar(true); chatArranque(); chatCargar();
    if (dictar && SR && !chat.rec && !ctx) $('#chMic').click(); else if (!sinFoco) setTimeout(() => { try { $('#chTxt').focus(); } catch (e) {} }, 60);
  }
  function closeChat() { chStopMic(); try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {} $('#chatOverlay').hidden = true; v9Marca(false); if (chat.reloj) { clearInterval(chat.reloj); chat.reloj = null; } }

  if (SR) $('#chMic').hidden = false;
  $('#chMic').addEventListener('click', () => {
    if (chat.rec) { chStopMic(); return; }
    let r; try { r = new SR(); } catch (e) { $('#chMic').hidden = true; return; }
    chat.rec = r; chat.base = $('#chTxt').value ? $('#chTxt').value.trim() + ' ' : '';
    r.lang = 'es-ES'; r.interimResults = true; r.continuous = true;
    r.onresult = (ev) => { let s = ''; for (let i = 0; i < ev.results.length; i++) s += ev.results[i][0].transcript; $('#chTxt').value = chat.base + s; chAlto(); try { localStorage.setItem('dp.chat', $('#chTxt').value); } catch (e) {} };
    r.onend = r.onerror = () => { chat.rec = null; $('#chMic').setAttribute('aria-pressed', 'false'); };
    $('#chMic').setAttribute('aria-pressed', 'true');
    try { r.start(); } catch (e) { chat.rec = null; $('#chMic').setAttribute('aria-pressed', 'false'); }
  });
  // P245 · pedir algo al equipo desde el asistente: la petición la crea esta app con la sesión de Dirección (pet_crear) y el motor lo comprueba después.
  async function chPedir(b, o) {
    const p = o.valor.pedir; b.disabled = true; chStatus('Pidiéndolo…');
    if (!o.clave) o.clave = crypto.randomUUID(); // un segundo toque no la duplica
    try {
      const { data, error } = await sb.rpc('pet_crear', { p: { texto: p.texto, areas: p.areas, dia: p.dia, clave: o.clave } });
      if (error || !data || !data.id) throw new Error((error && error.message) || 'sin respuesta');
      chStatus(''); chatEnviar(o.rotulo, { eleccion: { continuar: 'pedido', id: data.id } });
    } catch (e) { b.disabled = false; chStatus('No se ha podido pedir. Inténtalo otra vez o hazlo desde Peticiones.'); }
  }
  function chMandar() { const t = $('#chTxt').value.trim(); if (!t) return; chStopMic(); $('#chTxt').value = ''; $('#chTxt').placeholder = 'Escribe o dicta…'; chAlto(); try { localStorage.removeItem('dp.chat'); } catch (e) {} chatEnviar(t); }
  $('#chEnviar').addEventListener('click', chMandar);
  $('#chTxt').addEventListener('input', (ev) => { if (chat.rec && ev.isTrusted) chStopMic(); /* V13.2.1: si escribe a mano, el dictado se para y no le pisa el texto */ chAlto(); try { localStorage.setItem('dp.chat', $('#chTxt').value); } catch (e) {} });
  $('#chTxt').addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); chMandar(); } });
  $('#chCerrar').addEventListener('click', closeChat);
  $('#chSolo').addEventListener('click', () => { const t = $('#chTxt').value; closeChat(); openSoltar(false); if (t && !$('#suelta').value) { $('#suelta').value = t; $('#chTxt').value = ''; } });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && chAbierto() && !v9Fijo()) closeChat(); });
  $('#chatOverlay').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ch]'); if (!b) return;
    const que = b.dataset.ch, id = b.dataset.id;
    if (que === 'confirmar') { b.disabled = true; chAccion(id, 'lista', 'confirmada'); }
    else if (que === 'deshacer') { b.disabled = true; chAccion(id, 'confirmada', 'lista'); }
    else if (que === 'descartar') chAccion(id, 'lista', 'descartada');
    else if (que === 'reintentar') chAccion(id, 'error', 'lista');
    else if (que === 'corregir') { const t = $('#chTxt'); t.placeholder = '¿Qué cambio? Más corto, añade que…'; t.focus(); }
    else if (que === 'atajo') chatEnviar(b.textContent);
    else if (que === 'sinctx') { chat.ctx = null; chCtx(); }
    else if (que === 'elegir') { const m = chat.msgs.find((x) => x.id === b.dataset.m); const o = m && m.tarjeta && m.tarjeta.opciones && m.tarjeta.opciones[Number(b.dataset.i)]; if (o && o.valor && o.valor.pedir) chPedir(b, o); else if (o) chatEnviar(o.rotulo, { eleccion: o.valor }); }
  });
  // Turnos de Centro: Hoy / Mañana, y «Preguntar» con la tarjeta como contexto (solo con la conversación encendida).
  function turnosBarra(cual) {
    return '<div class="tseg"><div class="dos" role="group" aria-label="Día"><button type="button" data-tv="hoy" aria-pressed="' + (cual === 'hoy') + '">Hoy</button><button type="button" data-tv="manana" aria-pressed="' + (cual === 'manana') + '">Mañana</button></div>' + (chatOn() ? '<button type="button" class="ask" data-ask="turnos" data-dia="' + cual + '">Preguntar</button>' : '') + '</div>';
  }
  $('#turnos').addEventListener('click', (ev) => {
    const v = ev.target.closest('[data-tv]'); if (v) { state.turnosVista = v.dataset.tv; renderTurnos(); return; }
    const a = ev.target.closest('[data-ask]'); if (a) openChat(false, { tarjeta: 'turnos', rotulo: 'Turnos de ' + (a.dataset.dia === 'manana' ? 'mañana' : 'hoy'), dia: ymd(addDays(today(), a.dataset.dia === 'manana' ? 1 : 0)) });
  });

  // ================= V9 · interfaz ejecutiva (08/12/2026 · Sr. Vela, P171) =================
  // Solo presentación. El asistente vive en un panel lateral fijo en ordenador (≥ 1180 px), plegable y ampliable; en tablet es
  // un cajón y en móvil, pantalla completa, como en V8. Las acciones se agrupan por su estado REAL de public.acciones
  // (lista · confirmada/ejecutando · hecha · error) y de public.solicitudes (pendiente · error). Cuando una acción termina,
  // se recargan asuntos, solicitudes, libreta y agenda para que los módulos cambien sin esperar. No escribe nada nuevo.
  const V9K = 'dp9.panel';
  const v9mq = window.matchMedia('(min-width: 1180px)');
  function v9Pref() { try { return localStorage.getItem(V9K) || 'abierto'; } catch (e) { return 'abierto'; } }
  function v9Guardar(v) { try { localStorage.setItem(V9K, v); } catch (e) {} }
  function v9Fijo() { return v9mq.matches && document.documentElement.classList.contains('v9dock'); }
  function v9Marca(abierto) {
    const h = document.documentElement, fijo = abierto && v9mq.matches, ancho = fijo && v9Pref() === 'ancho';
    h.classList.toggle('v9dock', fijo); h.classList.toggle('v9ancho', ancho); h.classList.toggle('v9chat', !!abierto && !fijo);
    const o = $('#orb'); if (o) o.setAttribute('aria-pressed', String(!!abierto));
    const w = $('#chAncho'); if (w) { w.setAttribute('aria-pressed', String(ancho)); w.setAttribute('aria-label', ancho ? 'Reducir el panel' : 'Ampliar el panel'); }
    const c = $('#chCerrar'); if (c) c.setAttribute('aria-label', fijo ? 'Plegar el panel' : 'Cerrar');
    if (v9mq.matches) v9Guardar(abierto ? (v9Pref() === 'ancho' ? 'ancho' : 'abierto') : 'cerrado');
  }
  function v9AutoAbrir() {
    if (!v9mq.matches || !chatOn() || chAbierto() || v9Pref() === 'cerrado' || $('#appView').hidden) return;
    openChat(false, null, true);
  }
  v9mq.addEventListener('change', (e) => {
    if (e.matches) { if (chAbierto()) v9Marca(true); else v9AutoAbrir(); }
    else { document.documentElement.classList.remove('v9dock', 'v9ancho', 'v9chat'); if (chAbierto()) { chStopMic(); $('#chatOverlay').hidden = true; $('#orb').setAttribute('aria-pressed', 'false'); } }
  });
  $('#chAncho').addEventListener('click', () => { v9Guardar(v9Pref() === 'ancho' ? 'abierto' : 'ancho'); v9Marca(true); });
  $('#railPer').addEventListener('click', () => { $('#tabPer').click(); window.scrollTo(0, 0); });
  function v9Tema() { const t = $('#railTemaT'); if (t) t.textContent = ($('#btnTema').textContent || 'Apariencia').replace(/^Apariencia:\s*/, ''); }
  $('#railTema').addEventListener('click', () => { $('#btnTema').click(); v9Tema(); }); v9Tema();
  $('#hAsist').addEventListener('click', () => { if (chatOn()) openChat(false); else openSoltar(false); });

  // ---------- estados de las acciones ----------
  const V9G = [
    { k: 'propuesta', t: 'Por confirmar', d: 'Propuestas: esperan tu toque' },
    { k: 'curso', t: 'En curso', d: 'Confirmadas o ejecutándose' },
    { k: 'hecha', t: 'Ejecutadas hoy', d: 'Hechas hoy' },
    { k: 'fallida', t: 'Fallidas', d: 'No han salido' },
  ];
  const V9TIPO = { responder: 'Respuesta', correo_nuevo: 'Correo nuevo', reenviar: 'Pasar al equipo', borrador: 'Borrador pedido', reenvio: 'Reenvío pedido', recordatorio: 'Recordatorio' };
  function v9Grupo(a) {
    if (a.estado === 'lista') return 'propuesta';
    if (a.estado === 'confirmada' || a.estado === 'ejecutando' || a.estado === 'pendiente') return 'curso';
    if (a.estado === 'hecha') return a.hecha_at && localDay(a.hecha_at) === ymd(today()) ? 'hecha' : '';
    if (a.estado === 'error') return 'fallida';
    return '';
  }
  function v9Lista() {
    const acc = Object.keys(chat.acc || {}).map((k) => Object.assign({ origen: 'acciones' }, chat.acc[k]));
    const sol = (state.solicitudes || []).map((x) => Object.assign({ origen: 'solicitudes' }, x));
    return acc.concat(sol).map((a) => Object.assign(a, { g: v9Grupo(a) })).filter((a) => a.g)
      .sort((x, y) => String(y.hecha_at || y.at || y.created_at || '').localeCompare(String(x.hecha_at || x.at || x.created_at || '')));
  }
  function v9Pill(a) {
    if (!a) return '';
    const g = v9Grupo(a) || (a.estado === 'descartada' ? 'descartada' : '');
    const txt = { propuesta: 'Por confirmar', curso: a.estado === 'ejecutando' ? 'Ejecutando' : 'Confirmada', hecha: 'Ejecutada', fallida: 'Fallida', descartada: 'Descartada' }[g] || (a.estado === 'hecha' ? 'Ejecutada' : '');
    return txt ? '<span class="stpill st-' + (g || 'hecha') + '"><i class="sti"></i>' + esc(txt) + '</span>' : '';
  }
  let v9Filtro = '';
  function v9Chips(cuenta, enInicio) {
    return V9G.map((g) => {
      const n = cuenta[g.k] || 0; if (enInicio && !n) return '';
      return '<button type="button" class="stc st-' + g.k + '" data-v9g="' + g.k + '" title="' + esc(g.d) + '" aria-pressed="' + (!enInicio && v9Filtro === g.k) + '"' + (n || enInicio ? '' : ' disabled') + '><i class="sti"></i>' + esc(g.t) + ' <b>' + n + '</b></button>';
    }).join('');
  }
  function v9Estados() {
    const lista = v9Lista(); const cuenta = {}; lista.forEach((a) => { cuenta[a.g] = (cuenta[a.g] || 0) + 1; });
    const e = $('#chEstado'); if (e) e.innerHTML = lista.length ? v9Chips(cuenta, false) : '';
    const h = $('#hAcc'); if (h) { const html = v9Chips(cuenta, true); h.innerHTML = html; h.hidden = !html; }
    const s = $('#hAsistS'); if (s) s.textContent = chatOn() ? 'Escribe o dicta: cerrar asuntos, correos, reuniones…' : 'Suelta lo que tengas en la cabeza: va a la Libreta';
    const l = $('#chAcList');
    if (l) {
      if (!v9Filtro || !cuenta[v9Filtro]) { v9Filtro = cuenta[v9Filtro] ? v9Filtro : ''; l.hidden = true; l.innerHTML = ''; return; }
      l.hidden = false;
      l.innerHTML = lista.filter((a) => a.g === v9Filtro).map((a) => {
        const d = a.datos || {}; const u = d.thread_id ? 'https://mail.google.com/mail/u/0/#all/' + encodeURIComponent(d.thread_id) : (a.enlace && /^https:\/\//.test(a.enlace) ? a.enlace : '');
        const cuando = a.hecha_at || a.at || a.created_at; const sub = [V9TIPO[a.tipo] || a.tipo, cuando ? chHora(cuando) : '', a.g === 'fallida' && a.resultado ? a.resultado : ''].filter(Boolean).join(' · ');
        return '<div class="chrow">' + chPunto(a.g === 'hecha' ? 'ok' : a.g === 'fallida' ? 'crit' : a.g === 'curso' ? 'aviso' : '') + '<div class="tx"><b>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(a.resumen || a.titulo || V9TIPO[a.tipo] || 'Acción') + '</a>' : esc(a.resumen || a.titulo || V9TIPO[a.tipo] || 'Acción')) + '</b><small>' + esc(sub) + '</small></div>' + v9Pill(a) + '</div>';
      }).join('') || '<p class="vac">Nada en este estado.</p>';
    }
  }
  $('#chEstado').addEventListener('click', (ev) => { const b = ev.target.closest('[data-v9g]'); if (!b || b.disabled) return; v9Filtro = v9Filtro === b.dataset.v9g ? '' : b.dataset.v9g; v9Estados(); });
  $('#hAcc').addEventListener('click', (ev) => { const b = ev.target.closest('[data-v9g]'); if (!b) return; v9Filtro = b.dataset.v9g; if (chatOn()) openChat(false); v9Estados(); });

  // ---------- actualización de los módulos tras ejecutar ----------
  let v9RefT = null;
  function v9Refrescar() {
    clearTimeout(v9RefT);
    v9RefT = setTimeout(async () => { await Promise.all(['asuntos', 'solicitudes', 'libreta', 'agenda'].map(loadTable)); renderAll(); v9Estados(); }, 300);
  }
  function v9Transiciones(antes, ahora) {
    if (!antes || !Object.keys(antes).length) return; // primera carga: nada que avisar
    let cambio = false;
    Object.keys(ahora).forEach((id) => {
      const a = ahora[id], b = antes[id]; if (!b || a.estado === b.estado) return;
      if (a.estado === 'hecha') { cambio = true; toast('Ejecutada: ' + (a.resultado || a.resumen || 'acción')); }
      else if (a.estado === 'error') { cambio = true; toast('Ha fallado: ' + (a.resumen || 'acción') + (a.resultado ? ' · ' + a.resultado : '')); }
    });
    if (cambio) v9Refrescar();
  }
  v9Estados();
  chat.listo = true;

  // ---------- Reuniones · Cleopoldo (P174 · V9.2 · 08/12/2026 · Sr. Vela) ----------
  // Módulo de la secretaría de reuniones dentro de Despacho. Solo lee `prep` y `asuntos` (lo que ya carga la app) y, al tocar,
  // escribe en sus propias filas: decisión manual sobre una reunión, ideas tratadas o movidas, confirmación del acta.
  // No envía nada, no toca el calendario y no asigna compromisos a nadie sin su toque. Sin datos aún (Cleopoldo apagado), muestra lo que hay.
  const CLEO_TIPOS = { directores: 'Directores', alberto: 'Alberto · Gerencia', judith: 'Judith · Finanzas', rfeg: 'RFEG', tecnologia: 'Tecnología e IA', proyecto: 'Proyecto', comercial: 'Comercial', equipo: 'Equipo', caddy_master: 'Caddy Master', campo: 'Campo', competiciones: 'Competiciones', proveedor: 'Proveedor', cliente: 'Cliente', formacion: 'Formación', externa: 'Externa', otra: 'Interna', personal: 'Personal' };
  const CLEO_DESTINOS = ['directores', 'alberto', 'judith', 'equipo', 'rfeg', 'caddy_master', 'campo', 'competiciones', 'tecnologia', 'comercial'];
  const CLEO_ESTADO = { preparada: ['Preparada', 'ok'], sin_preparar: ['Dosier básico', 'aviso'], error: ['Con error', 'crit'], detectada: ['Detectada', 'neutro'], preparando: ['Preparando', 'neutro'], cancelada: ['Cancelada', 'neutro'], celebrada: ['Celebrada', 'neutro'], acta_lista: ['Acta por confirmar', 'aviso'] };
  state.cleo = state.cleo || { abierta: null, q: '', hist: null, ultima: null };
  const cleoIdeas = () => (state.items || []).filter((a) => a.origen === 'cleopoldo' && a.estado === 'pendiente');
  const cleoComp = () => (state.items || []).filter((a) => a.origen === 'reunion' && a.estado === 'pendiente');
  const cleoNat = (n) => (n === 'inferencia' ? '<span class="cl-nat inf">inferencia</span>' : n === 'verificado' ? '<span class="cl-nat ok">verificado</span>' : n === 'recomendacion' ? '<span class="cl-nat rec">recomendación</span>' : '');
  function cleoIdeasDe(p) {
    const parts = (p.participantes || []).map((x) => String(x.nombre || '').toLowerCase());
    return cleoIdeas().filter((i) => { const d = (i.extra && i.extra.cleo && i.extra.cleo.destino) || {}; if (d.clave === p.tipo) return true; if (d.clave === 'persona' && d.persona) { const n = d.persona.toLowerCase().split(' ')[0]; return parts.some((x) => x.split(' ').includes(n)) || String(p.titulo || '').toLowerCase().includes(n); } return false; });
  }
  async function cleoCargarExtra() {
    try { const { data } = await sb.from('ajustes').select('clave,valor').in('clave', ['cleopoldo', 'cleopoldo_ultima']); const m = {}; (data || []).forEach((r) => { try { m[r.clave] = JSON.parse(r.valor); } catch (e) {} }); state.cleo.cfg = m.cleopoldo || null; state.cleo.ultima = m.cleopoldo_ultima || null; } catch (e) {} state.cleo.leido = true;
  }
  async function cleoCargarHist() {
    const desde = ymd(addDays(today(), -365));
    const { data, error } = await sb.from('prep').select('id,fecha,titulo,tipo,estado,acta,acta_confirmada,participantes,inicio').gte('fecha', desde).not('acta', 'is', null).order('fecha', { ascending: false }).limit(200);
    state.cleo.hist = error ? [] : (data || []);
  }
  // V12.1 (P200 · 12/12/2026 · Sr. Vela): libreta en cada reunión y en cada torneo. Lo anotado es un asunto («hablar» en reuniones, como las ideas dictadas; «idea» en torneos):
  // en reuniones con origen 'cleopoldo' y destino = el tipo de la reunión (el Agente de Reuniones ya lo lleva a su dosier);
  // en torneos con origen 'eustaquio' y extra.eus.competicion_id (lo lee el Agente de Torneos en la ficha del torneo).
  state.notaBorr = state.notaBorr || {};
  function notaBox(k, id, ph) {
    const v = state.notaBorr[k + ':' + id] || '';
    return '<div class="nb-box"><textarea class="nb-txt" rows="2" maxlength="2000" data-nb-k="' + k + '" data-nb-id="' + esc(id) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '">' + esc(v) + '</textarea>' +
      '<button type="button" class="mini nb-go" data-nb-go="' + k + '" data-id="' + esc(id) + '">Anotar</button></div>';
  }
  const eusNotas = (cid) => (state.items || []).filter((a) => a.origen === 'eustaquio' && a.estado === 'pendiente' && a.extra && a.extra.eus && a.extra.eus.competicion_id === cid);
  document.addEventListener('input', (ev) => { const t = ev.target; if (t && t.dataset && t.dataset.nbK) state.notaBorr[t.dataset.nbK + ':' + t.dataset.nbId] = t.value; });
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-nb-go]'); if (!b) return;
    const k = b.dataset.nbGo, id = b.dataset.id; const txt = String(state.notaBorr[k + ':' + id] || '').trim();
    if (!txt) { toast('Escribe la nota primero.'); return; }
    const ahora = new Date().toISOString(); const titulo = txt.length > 140 ? txt.slice(0, 137) + '…' : txt;
    let doc;
    if (k === 'cleo') {
      const p = Object.values(state.prep || {}).concat(state.cleo.hist || []).find((x) => x.id === id); if (!p) return;
      const clave = p.tipo || 'sin_clasificar';
      doc = { ...newItem({ titulo, detalle: txt.length > 140 ? txt : null, tipo: 'hablar', origen: 'cleopoldo' }),
        extra: { cleo: { v: 1, original: txt, dictada_at: ahora, destino: { clave, etiqueta: 'Reunión · ' + (CLEO_TIPOS[clave] || 'sin clasificar'), persona: null }, confianza: 'alta', nota_app: { reunion_id: p.id, reunion: p.titulo || null, at: ahora } } } };
    } else {
      const c = (state.eus.filas || []).find((x) => x.id === id); if (!c) return;
      doc = { ...newItem({ titulo, detalle: txt.length > 140 ? txt : null, tipo: 'idea', origen: 'eustaquio', tema: 'Torneo · ' + c.nombre }),
        extra: { eus: { competicion_id: c.id, competicion: c.nombre, fecha_inicio: c.fecha_inicio, nota_app: { at: ahora } } } };
    }
    b.disabled = true;
    const { data, error } = await sb.from('asuntos').insert(doc).select('*').single();
    b.disabled = false;
    if (error) { toast('No se pudo guardar la nota (' + error.message + ').'); return; }
    delete state.notaBorr[k + ':' + id]; state.items = (state.items || []).concat([data]);
    toast(k === 'cleo' ? 'Anotado para esta reunión.' : 'Anotado para este torneo.');
    if (k === 'cleo') renderReuniones(); else renderTorneos();
  });
  function cleoDosierHtml(p) {
    const d = p.dosier || {}; const vivas = cleoIdeasDe(p); const ya = new Set(d.ideas_ids || []);
    const L = (t, arr, f) => (arr && arr.length ? '<h4>' + t + '</h4><ul>' + arr.map(f).join('') + '</ul>' : '');
    const idea = (i) => { const prop = (d.ideas || []).find((x) => x.id === i.id); return '<li><b>' + esc(i.titulo) + '</b>' + (ya.has(i.id) ? '' : ' <span class="cl-nat rec">nueva</span>') + (prop && prop.propuesta ? '<br><span class="muted">' + esc(prop.propuesta) + '</span>' : '') + '</li>'; };
    return '<div class="cl-dos">' +
      (d.resumen ? '<p class="cl-res">' + esc(d.resumen) + '</p>' : '') + (d.objetivo ? '<p><b>Objetivo.</b> ' + esc(d.objetivo) + '</p>' : '') +
      L('Sus ideas para esta reunión', vivas, idea) +
      L('Orden del día', d.orden_del_dia, (x) => '<li>' + esc(x.punto) + (x.minutos ? ' <span class="muted">· ' + x.minutos + ' min</span>' : '') + (x.objetivo ? '<br><span class="muted">' + esc(x.objetivo) + '</span>' : '') + '</li>') +
      L('Datos', d.datos, (x) => '<li>' + esc(x.indicador) + ': <b>' + esc(x.valor) + '</b>' + (x.comparacion ? ' <span class="muted">(' + esc(x.comparacion) + ')</span>' : '') + ' <span class="muted">· ' + esc(x.fuente || '') + '</span> ' + cleoNat('verificado') + '</li>') +
      L('Compromisos pendientes', d.compromisos, (x) => '<li' + (x.estado === 'vencido' ? ' class="cl-venc"' : '') + '>' + esc(x.que) + ' <span class="muted">· ' + esc(x.quien || 'no consta') + ' · ' + esc(/^\d{4}-\d{2}-\d{2}$/.test(x.plazo || '') ? 'plazo ' + relDate(x.plazo) : (x.plazo || 'sin plazo')) + (x.estado === 'vencido' ? ' · vencido' : '') + '</span></li>') +
      L('Decisiones a tomar', d.decisiones, (x) => '<li><b>' + esc(x.pregunta) + '</b>' + (x.opciones && x.opciones.length ? '<br><span class="muted">Opciones: ' + esc(x.opciones.join(' · ')) + '</span>' : '') + (x.recomendacion ? '<br>' + cleoNat('recomendacion') + ' ' + esc(x.recomendacion) : '') + '</li>') +
      L('Riesgos', d.riesgos, (x) => '<li>' + esc(x.texto) + ' ' + cleoNat(x.naturaleza) + '</li>') +
      L('Oportunidades', d.oportunidades, (x) => '<li>' + esc(x.texto) + ' ' + cleoNat(x.naturaleza) + '</li>') +
      L('Preguntas que conviene hacer', d.preguntas, (x) => '<li>' + esc(x) + '</li>') +
      L('Antecedentes', d.antecedentes, (x) => '<li>' + esc(x.texto) + ' <span class="muted">· ' + esc(x.fuente || '') + '</span></li>') +
      L('Resultados esperados', d.resultados_esperados, (x) => '<li>' + esc(x) + '</li>') +
      L('No disponible', d.no_disponible, (x) => '<li class="muted">' + esc(x) + '</li>') +
      '<p class="cl-pie">' + (d.sin_ia ? 'Dosier básico, sin IA.' : d.modelo ? 'Preparado con ' + esc(({ 'claude-opus-5-5': 'Claude Opus 5.5', 'claude-sonnet-5-5': 'Claude Sonnet 5.5', 'claude-haiku-5-5': 'Claude Haiku 5.5' })[d.modelo] || d.modelo) : '') + (d.generado_at ? ' · ' + esc(relDate(String(d.generado_at).slice(0, 10))) + ' ' + hhmm(d.generado_at) : '') + (d.actualizado_at ? ' · ideas actualizadas ' + hhmm(d.actualizado_at) : '') + (d.avisos && d.avisos.length ? ' · ' + esc(d.avisos.join(' · ')) : '') + '</p>' +
      '<h4>Anotar para esta reunión</h4>' + notaBox('cleo', p.id, 'Algo que quieras tratar o preparar en esta reunión…') + '<p class="cl-pie">Va a «Sus ideas para esta reunión» y el Agente de Reuniones lo usa al preparar el dosier.</p>' +
      '<p class="cl-acc"><button type="button" class="mini" data-cleo="descartar" data-id="' + esc(p.id) + '">No es una reunión</button></p></div>';
  }
  // P251: nombres que se sugieren (se puede escribir cualquier otro): Sergio, convocados y responsables de las actas del último año.
  const cleoYo = (n) => /^(yo|sergio|sergio vela.*|sr\.? vela)$/i.test(String(n || '').trim());
  function cleoGente() {
    const m = new Map(); const mete = (n) => { n = String(n || '').trim(); if (n && !cleoYo(n) && !m.has(norm(n))) m.set(norm(n), n); };
    Object.values(state.prep || {}).concat(state.cleo.hist || []).forEach((p) => { (p.participantes || []).forEach((x) => mete(x && x.nombre)); (((p.acta || {}).compromisos) || []).forEach((c) => mete(c.quien)); });
    ['Caddy Master', 'Gestión de Juego', 'Mantenimiento', 'Escuela'].forEach(mete);
    return ['Sergio Vela'].concat([...m.values()].sort((a, b) => a.localeCompare(b, 'es')));
  }
  // Los guardados van en fila y parten siempre del acta recién leída, para no pisar otro cambio.
  let cleoCola = Promise.resolve();
  const cleoActas = (id) => [state.prep && state.prep[id]].concat(state.cleo.hist || []).filter((x) => x && x.id === id);
  function cleoCambia(id, fn) {
    const t = cleoCola.then(async () => {
      const { data, error } = await sb.from('prep').select('acta,acta_confirmada').eq('id', id).single(); if (error) throw error;
      if (data.acta_confirmada) throw new Error('el acta ya está confirmada');
      const acta = { ...data.acta, compromisos: (data.acta.compromisos || []).map((c) => ({ ...c })) }; fn(acta.compromisos);
      const r = await sb.from('prep').update({ acta }).eq('id', id).eq('acta_confirmada', false).select('id'); if (r.error) throw r.error;
      if (!r.data || !r.data.length) throw new Error('el acta ha cambiado');
      cleoActas(id).forEach((p) => { p.acta = acta; }); return acta;
    });
    cleoCola = t.catch(() => {}); return t;
  }
  const cleoAlto = (t) => { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = (t.scrollHeight + 2) + 'px'; };
  document.addEventListener('input', (ev) => { if (ev.target.matches && ev.target.matches('.cl-que')) cleoAlto(ev.target); });
  window.addEventListener('resize', () => document.querySelectorAll('.cl-que').forEach(cleoAlto));
  document.addEventListener('change', async (ev) => {
    const el = ev.target; if (!el.closest) return; const li = el.closest('.cl-ce'); if (!li) return;
    const id = li.closest('[data-acta]').dataset.acta, i = +li.dataset.i, k = el.dataset.cleoEd || 'pasa';
    const pl = cleoActas(id)[0]; const antes = pl && (pl.acta.compromisos || [])[i]; if (!antes) return; const que0 = antes.que;
    let v = k === 'pasa' ? el.checked : el.value.trim();
    if (k === 'que' && !v) { if (!antes.a_mano) { el.value = que0 || ''; cleoAlto(el); toast('El compromiso no puede quedar sin texto. Si no lo quieres, desmárcalo.'); } return; }
    if (k === 'plazo') { if (v && (v < '2020-01-01' || v > '2099-12-31')) return; if (!v && el.validity && el.validity.badInput) return; }
    if (k !== 'pasa' && k !== 'que' && !v) v = null;
    if (k === 'pasa') li.classList.toggle('no', !v);
    const av = li.closest('.cl-dos').querySelector('.cl-guard'); if (av) av.textContent = 'Guardando…';
    try { await cleoCambia(id, (cs) => { const c = cs[i]; if (!c || (c.que !== que0 && c.que !== (((cleoActas(id)[0] || {}).acta || {}).compromisos || [])[i]?.que)) throw new Error('el acta ha cambiado; vuelve a abrirla'); c[k] = v; c.editado_at = new Date().toISOString(); }); if (av) av.textContent = 'Guardado'; }
    catch (e) { if (av) av.textContent = 'Sin guardar'; toast('No se ha podido guardar el cambio: ' + String((e && e.message) || e).slice(0, 80)); if (k === 'pasa') { el.checked = !v; li.classList.toggle('no', v); } else { el.value = antes[k] || ''; if (k === 'que') cleoAlto(el); } }
  });
  // Mientras escribe, una recarga de datos no le quita el campo: se repinta al salir.
  const cleoEditando = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('.cl-ce') && a.matches('textarea,input:not([type=checkbox])')); };
  document.addEventListener('focusout', (ev) => { if (ev.target.closest && ev.target.closest('.cl-ce')) setTimeout(() => { if (state.cleo.espera && !cleoEditando()) cleoCola.then(() => { if (!cleoEditando()) renderReuniones(); }); }, 700); });
  function cleoActaHtml(p) {
    const a = p.acta || {};
    // P251: responsable, plazo y texto se cambian aquí; cada cambio se guarda solo en el acta.
    const cs = (a.compromisos || []).map((c, i) => c.quitado ? '' : '<li class="cl-ce' + (c.pasa === false ? ' no' : '') + '" data-i="' + i + '"><input type="checkbox" class="cl-ck" data-cleo-comp="' + i + '"' + (c.pasa === false ? '' : ' checked') + ' aria-label="Pasar a tu lista: ' + esc(c.que || 'compromiso nuevo') + '">' +
      '<textarea rows="1" maxlength="160" class="cl-que" data-cleo-ed="que" aria-label="Qué hay que hacer" placeholder="Qué hay que hacer">' + esc(c.que || '') + '</textarea>' +
      '<div class="cl-campos"><label>Responsable<input type="text" maxlength="80" autocomplete="off" list="cleoGente" data-cleo-ed="quien" placeholder="Sin responsable" value="' + esc(c.quien || '') + '"></label>' +
      '<label>Plazo<input type="date" data-cleo-ed="plazo" value="' + esc(/^\d{4}-\d{2}-\d{2}$/.test(c.plazo || '') ? c.plazo : '') + '"></label>' +
      (c.a_mano ? '<button type="button" class="mini" data-cleo="quitarcomp" data-id="' + esc(p.id) + '" data-i="' + i + '">Quitar</button>' : '') + '</div>' +
      (c.a_mano ? '' : '<span class="muted cl-ev">' + (c.naturaleza === 'compromiso' ? '' : 'Tarea propuesta · ') + '«' + esc(c.evidencia || '') + '»</span>') + '</li>').join('');
    const conf = p.acta_confirmada;
    return '<div class="cl-dos">' + (a.resumen ? '<p class="cl-res">' + esc(a.resumen) + '</p>' : '') +
      ((a.decisiones || []).length ? '<h4>Decisiones</h4><ul>' + a.decisiones.map((x) => '<li>' + esc(x.texto) + ' <span class="cl-nat ' + (x.naturaleza === 'decision' ? 'ok">decisión' : 'rec">propuesta') + '</span><br><span class="muted cl-ev">«' + esc(x.evidencia || '') + '»</span></li>').join('') + '</ul>' : '') +
      (conf ? '' : '<h4>Compromisos</h4><p class="cl-ayuda">Pon quién lo hace y para cuándo; también puedes corregir el texto. Desmarca lo que no quieras en tu lista. Se guarda solo y no se avisa a nadie. Al confirmar, lo que lleve otra persona y plazo pasa a tus encargos.</p>' +
        (cs ? '<ul class="cl-ces">' + cs + '</ul>' : '') + '<datalist id="cleoGente">' + cleoGente().map((x) => '<option value="' + esc(x) + '"></option>').join('') + '</datalist>' +
        '<p class="cl-acc"><button type="button" class="mini" data-cleo="nuevocomp" data-id="' + esc(p.id) + '">Añadir compromiso</button> <span class="cl-guard" role="status"></span></p>') +
      ((a.pendientes || []).length ? '<h4>Queda pendiente</h4><ul>' + a.pendientes.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      ((a.borradores || []).length ? '<h4>Borradores de comunicación (no se envían)</h4><ul>' + a.borradores.map((x) => '<li><b>' + esc(x.asunto) + '</b> <span class="muted">· para ' + esc(x.para) + '</span><br>' + esc(x.cuerpo) + '</li>').join('') + '</ul>' : '') +
      (p.acta_confirmada ? '<p class="cl-pie">Acta confirmada.</p>' : '<p class="cl-acc"><button type="button" class="mini" data-cleo="confirmar" data-id="' + esc(p.id) + '">Confirmar acta</button></p>') + '</div>';
  }
  function renderReuniones() {
    const el = document.getElementById('cleoMain'); if (!el) return;
    if (cleoEditando()) { state.cleo.espera = true; return; } state.cleo.espera = false; // P251
    const hoy = ymd(today()); const C = state.cleo; const u = C.ultima;
    const tab = document.getElementById('pReuniones');
    if (tab && !tab.hidden && !C.cargado) { C.cargado = true; Promise.all([cleoCargarExtra(), cleoCargarHist()]).then(renderReuniones).catch(() => {}); }
    const preps = Object.values(state.prep || {}).filter((p) => p.tipo || p.estado || p.dosier);
    const prox = preps.filter((p) => p.fecha >= hoy && p.estado !== 'cancelada').sort((a, b) => String(a.fecha + (a.inicio || '')).localeCompare(String(b.fecha + (b.inicio || ''))));
    const actas = Object.values(state.prep || {}).concat(C.hist || []).filter((p, i, arr) => p.acta && !p.acta_confirmada && arr.findIndex((x) => x.id === p.id) === i);
    const est = document.getElementById('cleoEstado');
    if (est) {
      const off = !(C.cfg && C.cfg.activo);
      est.innerHTML = !C.leido ? 'Leyendo el estado del Agente de Reuniones…' : off ? '<span class="cl-nat">apagado</span> El Agente de Reuniones está preparado pero apagado: sus ideas y consultas ya se guardan cuando lo encienda.'
        : (u ? 'Última pasada ' + esc(relDate(String(u.at).slice(0, 10))) + ' ' + hhmm(u.at) + (u.ia === false ? ' · IA apagada (dosier básico)' : '') + (u.bloqueo_ia ? ' · <b>IA en pausa hoy: ' + esc(u.bloqueo_motivo || '') + '</b>' : '') + (u.digest ? '<br>' + esc(u.digest.cuerpo) : '') : 'Aún no ha pasado ninguna preparación.');
    }
    const fila = (p) => {
      const e = CLEO_ESTADO[p.estado] || ['—', 'neutro']; const n = cleoIdeasDe(p).length; const ab = C.abierta === p.id;
      return '<li class="cl-reu' + (ab ? ' on' : '') + '"><button type="button" class="cl-cab" data-cleo="abrir" data-id="' + esc(p.id) + '" aria-expanded="' + ab + '"><span class="cl-h">' + esc(relDate(p.fecha)) + (p.inicio ? ' · ' + hhmm(p.inicio) : '') + '</span><span class="cl-t">' + esc(p.titulo || '') + '</span><span class="cl-m"><span class="kind">' + esc(CLEO_TIPOS[p.tipo] || 'Reunión') + '</span>' + (n ? ' · ' + n + (n === 1 ? ' idea' : ' ideas') : '') + (p.privada ? ' · privada' : '') + '</span><span class="cl-e ' + e[1] + '">' + e[0] + '</span></button>' + (ab ? cleoDosierHtml(p) : '') + '</li>';
    };
    const ideas = cleoIdeas(); const grupos = {};
    ideas.forEach((i) => { const d = (i.extra && i.extra.cleo && i.extra.cleo.destino) || { etiqueta: 'Pendiente de clasificar', clave: 'sin_clasificar' }; (grupos[d.etiqueta] = grupos[d.etiqueta] || []).push(i); });
    const sel = (i) => '<select class="cl-sel" data-cleo-mover="' + esc(i.id) + '" aria-label="Mover a otra reunión"><option value="">Mover a…</option>' + CLEO_DESTINOS.map((k) => '<option value="' + k + '">' + esc(CLEO_TIPOS[k]) + '</option>').join('') + '</select>';
    const comp = cleoComp().sort((a, b) => String(a.fecha_limite || '9').localeCompare(String(b.fecha_limite || '9')));
    const q = (C.q || '').trim().toLowerCase();
    let busc = '';
    if (q.length >= 3) {
      const hits = [];
      (C.hist || []).forEach((p) => { const a = p.acta || {}; [...(a.decisiones || []).map((x) => x.texto), ...(a.temas || []).map((x) => x.tema + ': ' + (x.texto || ''))].forEach((t) => { if (String(t).toLowerCase().includes(q)) hits.push({ t, s: p.titulo + ' · ' + p.fecha }); }); });
      Object.values(state.prep || {}).forEach((p) => { if ((p.titulo + ' ' + JSON.stringify(p.dosier || {})).toLowerCase().includes(q)) hits.push({ t: p.titulo, s: 'Dosier · ' + p.fecha }); });
      (state.items || []).filter((a) => ['cleopoldo', 'reunion'].includes(a.origen) && (a.titulo + ' ' + (a.detalle || '')).toLowerCase().includes(q)).forEach((a) => hits.push({ t: a.titulo, s: (a.origen === 'reunion' ? 'Compromiso' : 'Idea') + ' · ' + (a.estado === 'pendiente' ? 'pendiente' : a.estado) }));
      busc = hits.length ? '<ul class="fl">' + hits.slice(0, 15).map((h) => '<li class="plain"><span>' + esc(h.t) + '<span class="sub">' + esc(h.s) + '</span></span><span></span></li>').join('') + '</ul>' : '<p class="empty-s">Nada sobre «' + esc(C.q) + '».</p>';
    }
    el.innerHTML =
      '<section><div class="shead"><h2>Próximas reuniones</h2><span class="lab">' + prox.length + '</span></div>' + (prox.length ? '<ul class="cl-lista">' + prox.map(fila).join('') + '</ul>' : '<p class="empty-s">No hay reuniones preparadas ni detectadas. Se preparan todos los días a las 18:00 para el día siguiente.</p>') +
      (() => { // P204: las que no convocas tú no se preparan solas; aquí te pregunta
        const ex = (u && u.excluidas) || []; const pre = ex.filter((x) => /^convocada por otra persona/.test(x.motivo || '')); const resto = ex.filter((x) => !pre.includes(x));
        const btn = (x, acc, txt) => '<button type="button" class="mini" data-cleo="' + acc + '" data-id="' + esc(x.id) + '" data-fecha="' + esc(x.dia) + '" data-titulo="' + esc(x.titulo) + '">' + txt + '</button>';
        const li = (x, conNo) => '<li class="plain"><span>' + esc(x.titulo) + '<span class="sub">' + esc([relDate(x.dia), x.hora, conNo ? 'la convoca otra persona' : x.motivo].filter(Boolean).join(' · ')) + '</span></span><span class="r">' + btn(x, 'forzar', 'Preparar') + (conNo ? ' ' + btn(x, 'nopreparar', 'No') : '') + '</span></li>';
        return (pre.length ? '<div class="cl-preg"><h4 class="cl-g">¿Las preparo? No las has convocado tú</h4><ul class="fl">' + pre.map((x) => li(x, true)).join('') + '</ul></div>' : '') +
          (resto.length ? '<details class="fold"><summary><span>No preparadas (no parecen reuniones)</span><span class="label">' + resto.length + '</span></summary><ul class="fl">' + resto.map((x) => li(x, false)).join('') + '</ul></details>' : '');
      })() + '</section>' +
      '<section><div class="shead"><h2>Ideas para reuniones</h2><span class="lab">' + ideas.length + '</span></div>' + (ideas.length ? Object.keys(grupos).map((g) => '<h4 class="cl-g">' + esc(g) + '</h4><ul class="fl">' + grupos[g].map((i) => { const arr = ((i.extra.cleo || {}).vista_en || []).length; return '<li class="plain"><span>' + esc(i.titulo) + '<span class="sub">Apuntada ' + esc(relDate(String(i.created_at).slice(0, 10))) + (arr > 1 ? ' · lleva ' + arr + ' reuniones sin tratar' : '') + '</span></span><span class="r">' + sel(i) + ' <button type="button" class="mini" data-cleo="tratada" data-id="' + esc(i.id) + '">Tratada</button></span></li>'; }).join('') + '</ul>').join('') : '<p class="empty-s">Sin ideas pendientes. Dígale al asistente «para la próxima reunión con…».</p>') + '</section>' +
      (actas.length ? '<section><div class="shead"><h2>Actas por confirmar</h2><span class="lab">' + actas.length + '</span></div><ul class="cl-lista">' + actas.map((p) => '<li class="cl-reu on" data-acta="' + esc(p.id) + '"><div class="cl-cab"><span class="cl-h">' + esc(relDate(p.fecha)) + '</span><span class="cl-t">' + esc(p.titulo || '') + '</span></div>' + cleoActaHtml(p) + '</li>').join('') + '</ul></section>' : '') +
      '<section><div class="shead"><h2>Compromisos de reuniones</h2><span class="lab">' + comp.length + '</span></div>' + (comp.length ? '<ul class="fl">' + comp.slice(0, 20).map((a) => '<li class="plain' + (a.fecha_limite && a.fecha_limite < hoy ? ' cl-venc' : '') + '"><span>' + esc(a.titulo) + '<span class="sub">' + esc([a.persona || 'sin responsable', a.fecha_limite ? 'plazo ' + relDate(a.fecha_limite) : 'sin plazo'].join(' · ')) + '</span></span><span class="r"><button type="button" class="mini" data-cleo="cambiar" data-id="' + esc(a.id) + '" aria-label="Cambiar: ' + esc(a.titulo) + '">Cambiar</button></span></li>').join('') + '</ul>' : '<p class="empty-s">Sin compromisos abiertos.</p>') + '</section>' +
      '<section><div class="shead"><h2>Histórico</h2><span class="lab">' + (C.hist ? C.hist.length + ' actas' : '') + '</span></div><input type="search" class="cl-q" id="cleoQ" placeholder="Buscar en actas, dosieres, ideas y compromisos…" value="' + esc(C.q || '') + '">' + busc +
      (C.hist && !q ? '<ul class="fl">' + C.hist.slice(0, 12).map((p) => '<li class="plain"><span>' + esc(p.titulo) + '<span class="sub">' + esc(p.fecha + ' · ' + ((p.acta && p.acta.decisiones) || []).length + ' decisiones · ' + (p.acta_confirmada ? 'confirmada' : 'sin confirmar')) + '</span></span><span></span></li>').join('') + '</ul>' : '') + '</section>';
    el.querySelectorAll('.cl-que').forEach(cleoAlto); requestAnimationFrame(() => el.querySelectorAll('.cl-que').forEach(cleoAlto));
  }
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-cleo]'); if (!b) return;
    const id = b.dataset.id; const accion = b.dataset.cleo; const ahora = new Date().toISOString();
    if (accion === 'abrir') { state.cleo.abierta = state.cleo.abierta === id ? null : id; renderReuniones(); return; }
    if (accion === 'cambiar') { const it = (state.items || []).find((x) => x.id === id); if (it) openEditor(it); return; } // P251
    let foco = null;
    b.disabled = true;
    try {
      if (accion === 'tratada') {
        const it = (state.items || []).find((x) => x.id === id); if (!it) return;
        const extra = { ...(it.extra || {}), cleo: { ...((it.extra || {}).cleo || {}), cierre: { at: ahora, motivo: 'tratada' } } };
        const { error } = await sb.from('asuntos').update({ estado: 'hecho', hecho_at: ahora, extra }).eq('id', id).eq('estado', 'pendiente'); if (error) throw error;
        Object.assign(it, { estado: 'hecho', hecho_at: ahora, extra }); toast('Idea tratada: ' + String(it.titulo).slice(0, 60));
      } else if (accion === 'descartar') {
        const p = state.prep[id]; const manual = { forzar: false, at: ahora };
        const { error } = await sb.from('prep').update({ manual, estado: 'cancelada' }).eq('id', id); if (error) throw error;
        if (p) Object.assign(p, { manual, estado: 'cancelada' }); state.cleo.abierta = null; toast('Fuera: el Agente de Reuniones no la volverá a preparar.');
      } else if (accion === 'nopreparar') { // P204
        const fila = { id, fecha: b.dataset.fecha, titulo: b.dataset.titulo, texto: '', manual: { forzar: false, at: ahora }, estado: 'cancelada' };
        const { error } = await sb.from('prep').upsert(fila, { onConflict: 'id' }); if (error) throw error;
        state.prep[id] = { ...(state.prep[id] || {}), ...fila }; const ul = state.cleo && state.cleo.ultima; if (ul && ul.excluidas) { const x = ul.excluidas.find((e) => e.id === id); if (x) x.motivo = 'descartada por Sr. Vela'; } toast('De acuerdo: esa no la preparo.');
      } else if (accion === 'forzar') {
        const fila = { id, fecha: b.dataset.fecha, titulo: b.dataset.titulo, texto: '', manual: { forzar: true, tipo: 'otra', at: ahora }, estado: 'detectada' };
        const { error } = await sb.from('prep').upsert(fila, { onConflict: 'id' }); if (error) throw error;
        state.prep[id] = { ...(state.prep[id] || {}), ...fila }; toast('Hecho: la preparo en la próxima pasada.');
      } else if (accion === 'nuevocomp') { // P251
        const acta = await cleoCambia(id, (cs) => { const u = cs.findIndex((c) => c.a_mano && !c.que && !c.quitado); if (u < 0) cs.push({ que: '', quien: null, plazo: null, naturaleza: 'compromiso', evidencia: '', a_mano: true }); });
        foco = acta.compromisos.findIndex((c) => c.a_mano && !c.que && !c.quitado);
      } else if (accion === 'quitarcomp') {
        const i = +b.dataset.i; await cleoCambia(id, (cs) => { if (cs[i] && cs[i].a_mano) { cs[i].quitado = true; cs[i].pasa = false; } });
      } else if (accion === 'confirmar') {
        await cleoCola; // P251: primero, lo que aún se esté guardando
        if ([...b.closest('[data-acta]').querySelectorAll('.cl-guard')].some((x) => x.textContent === 'Sin guardar')) { toast('Hay un cambio sin guardar. Vuelve a ponerlo antes de confirmar.'); return; }
        const p = state.prep[id] || (state.cleo.hist || []).find((x) => x.id === id); if (!p || !p.acta) return;
        const leida = await sb.from('prep').select('acta,acta_confirmada').eq('id', id).single(); if (leida.error) throw leida.error;
        if (leida.data.acta_confirmada) { cleoActas(id).forEach((x) => { x.acta_confirmada = true; }); toast('Esta acta ya estaba confirmada.'); return; }
        const firma = (x) => JSON.stringify(((x || {}).compromisos || []).map((c) => [c.que, c.quien || '', c.plazo || '', c.pasa !== false, !!c.quitado]));
        if (firma(leida.data.acta) !== firma(p.acta)) { cleoActas(id).forEach((x) => { x.acta = leida.data.acta; }); toast('El acta ha cambiado en otro sitio. Revísala y vuelve a confirmar.'); return; }
        const filas = (p.acta.compromisos || []).map((c, i) => ({ c, i })).filter(({ c }) => c.pasa !== false && !c.quitado && String(c.que || '').trim()).map(({ c, i }) => ({
          id: ('reu-' + p.id + '-' + i).slice(0, 120), titulo: String(c.que).slice(0, 160), tipo: c.quien && c.plazo && !cleoYo(c.quien) ? 'seguimiento' : 'tarea', ambito: 'cng', prioridad: 'normal', estado: 'pendiente',
          fecha_limite: c.plazo || null, persona: c.quien || null, origen: 'reunion', tema: 'reunion',
          detalle: ('Acta de «' + p.titulo + '» (' + p.fecha + ').' + (c.evidencia ? ' Evidencia: «' + c.evidencia + '»' : ' Añadido a mano.')).slice(0, 1000),
          extra: { cleo: { clave: p.tipo, reunion_id: p.id, acta_at: ahora, naturaleza: c.naturaleza } } }));
        if (filas.length) { const { error } = await sb.from('asuntos').upsert(filas, { onConflict: 'id', ignoreDuplicates: true }); if (error) throw error; }
        for (const iid of (p.acta.ideas_tratadas || [])) await sb.from('asuntos').update({ estado: 'hecho', hecho_at: ahora }).eq('id', iid).eq('origen', 'cleopoldo').eq('estado', 'pendiente');
        const { error: e2 } = await sb.from('prep').update({ acta_confirmada: true }).eq('id', p.id); if (e2) throw e2;
        cleoActas(p.id).forEach((x) => { x.acta_confirmada = true; }); await loadTable('asuntos'); toast('Acta confirmada' + (filas.length ? ': ' + filas.length + ' compromiso' + (filas.length === 1 ? '' : 's') + ' en tu lista.' : '.'));
      }
    } catch (e) { toast('No se ha podido guardar: ' + String((e && e.message) || e).slice(0, 80)); }
    finally { b.disabled = false; renderReuniones(); if (foco !== null) { const t = document.querySelector('[data-acta="' + CSS.escape(id) + '"] .cl-ce[data-i="' + foco + '"] .cl-que'); if (t) t.focus(); } }
  });
  document.addEventListener('change', async (ev) => {
    const s = ev.target.closest('[data-cleo-mover]'); if (!s || !s.value) return;
    const it = (state.items || []).find((x) => x.id === s.dataset.cleoMover); if (!it) return;
    const k = s.value; const ahora = new Date().toISOString();
    const extra = { ...(it.extra || {}), cleo: { ...((it.extra || {}).cleo || {}), destino: { clave: k, etiqueta: 'Reunión · ' + CLEO_TIPOS[k], persona: null }, confianza: 'alta', reasignada_at: ahora } };
    const { error } = await sb.from('asuntos').update({ extra }).eq('id', it.id).eq('estado', 'pendiente');
    if (error) { toast('No se ha podido mover: ' + error.message); return; }
    it.extra = extra; toast('Movida a ' + CLEO_TIPOS[k] + '.'); renderReuniones();
  });
  document.addEventListener('input', (ev) => { if (ev.target && ev.target.id === 'cleoQ') { state.cleo.q = ev.target.value; clearTimeout(state.cleo.t); state.cleo.t = setTimeout(() => { renderReuniones(); const q = document.getElementById('cleoQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); } });
  document.addEventListener('click', (ev) => { if (ev.target.closest('#dock [data-tab="pReuniones"]')) setTimeout(renderReuniones, 0); });

  // ---------- Torneos · Eustaquio (P175 · V9.3 · 09/12/2026 · Sr. Vela) ----------
  // Vista de solo lectura de Eustaquio, asistente de Dirección de Competiciones. Lee `competiciones`, `competicion_cambios` y
  // `ajustes.eustaquio_estado` (los escribe el flujo 30 a las 06:00 desde la hoja TORNEOS). No escribe nada, no envía nada,
  // no toca GolfDirecto ni GolfManager. Los hitos se calculan aquí con la misma tabla del núcleo de Eustaquio (V0.1.1).
  const EUS_HITOS = [
    { c: 'T-60', d: -60, q: 'Planificación, viabilidad y disponibilidad' },
    { c: 'T-30', d: -30, q: 'Condiciones deportivas, económicas y documentación' },
    { c: 'T-21', d: -21, q: 'Preparación previa a la apertura de inscripciones', ins: true },
    { c: 'APERTURA', d: -20, q: 'Verificación de apertura de inscripciones', ins: true, campo: 'apertura_inscripciones' },
    { c: 'T-15', d: -15, q: 'Evolución de inscripciones y necesidades' },
    { c: 'T-7', d: -7, q: 'Preparación operativa integral' },
    { c: 'T-3', d: -3, q: 'Pendientes y decisiones urgentes' },
    { c: 'CIERRE', d: null, q: 'Cierre de inscripciones (hándicaps y horarios los hace una persona)', ins: true, campo: 'cierre_inscripciones' },
    { c: 'DOSIER', d: -1, q: 'Dosier definitivo del torneo (18:00)' },
    { c: 'DÍA', d: 0, q: 'Apoyo operativo bajo demanda' },
    { c: 'T+1', d: 1, fin: true, q: 'Resultados, incidencias y cierre operativo' },
    { c: 'T+7', d: 7, fin: true, q: 'Seguimiento económico y evaluación' },
  ];
  const EUS_INS = { P: true, A: true, AB: true, B: true, F: false, PR: false, PB: false, PO: false };
  const EUS_COD = { P: 'Propio CNG', F: 'Federación', PO: 'Pool', PR: 'Profesional', PB: 'Pruebas RFEG', A: 'Amateur', AB: 'Abierto', B: 'Benéfico' };
  const EUS_CAT = { TORNEO: ['Cuenta', 'ok'], SIN_CODIGO: ['Sin código', 'aviso'], POOL: ['Pool', 'neutro'], INTERCLUBES: ['Interclubes', 'neutro'], GRUPO: ['Grupo', 'neutro'], LIGA_MATCH: ['Liga Match', 'neutro'], ANULADO: ['Anulado', 'neutro'] };
  state.eus = state.eus || { cargado: false, filas: [], cambios: [], estado: null, abierta: null, filtro: 'todas', q: '', error: null };
  const eusDia = (s, n) => ymd(addDays(new Date(s + 'T12:00:00'), n));
  const EUS_D = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], EUS_M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const eusF = (s) => { if (!s) return ''; const r = relDate(s); if (r === 'hoy' || r === 'mañana' || r === 'ayer') return r; const d = new Date(s + 'T12:00:00'); return EUS_D[d.getDay()] + ' ' + d.getDate() + ' ' + EUS_M[d.getMonth()]; };
  function eusHitos(c) {
    const ins = c.inscripcion_cng != null ? c.inscripcion_cng : !!EUS_INS[c.codigo];
    const canc = c.categoria === 'ANULADO' || c.estado === 'cancelada';
    return EUS_HITOS.map((h) => {
      let f = h.d === null ? null : eusDia(h.fin ? (c.fecha_fin || c.fecha_inicio) : c.fecha_inicio, h.d);
      if (h.campo && c[h.campo]) f = String(c[h.campo]).slice(0, 10);
      let aplica = true, motivo = '';
      if (h.ins && !ins) { aplica = false; motivo = 'inscripción del organizador o la federación'; }
      if (c.categoria === 'POOL' && ['T-30', 'T-21', 'APERTURA', 'T-15', 'CIERRE'].includes(h.c)) { aplica = false; motivo = 'pool, sin inscripción del CNG'; }
      if (canc) { aplica = h.c === 'T+7'; motivo = aplica ? '' : 'cancelada'; }
      if (aplica && !f) motivo = 'fecha según la circular: no registrada';
      return { c: h.c, q: h.q, f, aplica, motivo };
    });
  }
  const eusSiguiente = (c, hoy) => eusHitos(c).find((h) => h.aplica && h.f && h.f >= hoy) || null;
  async function eusCargar() {
    const desde = ymd(addDays(today(), -10)); const hace30 = addDays(today(), -30).toISOString();
    const [a, b, e] = await Promise.all([
      sb.from('competiciones').select('id,nombre,nombre_oficial,codigo,categoria,cuenta_torneo,fecha_inicio,fecha_fin,hoyos,salida,estado,organizador,inscripcion_cng,apertura_inscripciones,cierre_inscripciones,publicacion_horarios,cupo,enlaces,avisos_dato,reprogramada_desde,updated_at').gte('fecha_fin', desde).order('fecha_inicio').limit(400),
      sb.from('competicion_cambios').select('at,competicion_id,tipo,antes,ahora,material').gte('at', hace30).order('at', { ascending: false }).limit(60),
      sb.from('ajustes').select('valor').eq('clave', 'eustaquio_estado').maybeSingle(),
    ]);
    const C = state.eus;
    C.error = a.error ? a.error.message : null;
    C.filas = a.data || []; C.cambios = b.data || [];
    try { C.estado = e.data ? JSON.parse(e.data.valor) : null; } catch (x) { C.estado = null; }
    C.cargado = true; C.at = Date.now();
  }
  function eusBadge() {
    const b = document.getElementById('bTor'); if (!b) return;
    const n = ((state.eus.estado && state.eus.estado.alertas) || []).filter((x) => x.nivel === 'decision').length;
    b.hidden = !n; b.textContent = n;
  }
  function eusFicha(c) {
    const hoy = ymd(today());
    const hs = eusHitos(c).map((h) => '<li class="' + (h.aplica ? (h.f && h.f < hoy ? 'tr-pas' : h.f === hoy ? 'tr-hoy' : '') : 'tr-na') + '"><span class="tr-hc">' + esc(h.c) + '</span><span>' + esc(h.q) + '<span class="sub">' + (h.aplica ? (h.f ? esc(eusF(h.f)) : '') : 'No aplica') + (h.motivo ? ' · ' + esc(h.motivo) : '') + '</span></span></li>').join('');
    const nd = (v) => (v == null || v === '' ? '<span class="muted">no disponible</span>' : esc(v));
    const fecha = (v) => (v ? esc(String(v).slice(0, 16).replace('T', ' ')) : '<span class="muted">no disponible</span>');
    const datos = [['Código', c.codigo ? c.codigo + ' · ' + (EUS_COD[c.codigo] || '') : null], ['Cuenta como torneo', c.cuenta_torneo ? 'Sí' : 'No'], ['Hoyos', c.hoyos], ['Salida', c.salida], ['Organiza', c.organizador], ['Cupo', c.cupo]]
      .map((x) => '<li><span>' + esc(x[0]) + '</span><b>' + nd(x[1]) + '</b></li>').join('') +
      [['Apertura de inscripciones', c.apertura_inscripciones], ['Cierre de inscripciones', c.cierre_inscripciones], ['Publicación de horarios', c.publicacion_horarios]].map((x) => '<li><span>' + esc(x[0]) + '</span><b>' + fecha(x[1]) + '</b></li>').join('');
    const av = (c.avisos_dato || []).map((x) => '<li>' + esc(x) + '</li>').join('');
    return '<div class="cl-dos">' + (c.reprogramada_desde ? '<p class="tr-aviso">Reprogramada: antes ' + esc(c.reprogramada_desde) + '</p>' : '') +
      (av ? '<h4>Avisos del dato</h4><ul>' + av + '</ul>' : '') +
      '<h4>Tus notas para este torneo</h4>' + (eusNotas(c.id).length ? '<ul class="nb-list">' + eusNotas(c.id).map((n) => '<li data-id="' + esc(n.id) + '"><span>' + esc(n.detalle || n.titulo) + '<span class="sub">' + esc(relDate(String(n.created_at || '').slice(0, 10) || ymd(today()))) + '</span></span><button type="button" class="mini" data-action="done">Hecho</button></li>').join('') + '</ul>' : '') +
      notaBox('eus', c.id, 'Algo que preparar, revisar o recordar para este torneo…') +
      '<h4>Ficha</h4><ul class="tr-datos">' + datos + '</ul>' +
      '<h4>Hitos de supervisión</h4><ul class="tr-hitos">' + hs + '</ul>' +
      '<p class="cl-pie">Fuente: hoja TORNEOS (flujo 30, cada día a las 06:00). Lo que no está en la hoja figura como «no disponible». El Agente de Torneos no publica, no envía ni toca hándicaps, horarios o tarjetas.</p></div>';
  }
  function renderTorneos() {
    const el = document.getElementById('eusMain'); if (!el) return;
    const C = state.eus; const tab = document.getElementById('pTorneos');
    if ((!C.cargado || Date.now() - (C.at || 0) > 600000) && !C.cargando && (tab && !tab.hidden)) { C.cargando = true; eusCargar().then(() => { C.cargando = false; renderTorneos(); eusBadge(); }).catch((e) => { C.cargando = false; C.cargado = true; C.error = String((e && e.message) || e); renderTorneos(); }); }
    const est = document.getElementById('eusEstado'); const E = C.estado; const hoy = ymd(today());
    if (est) est.innerHTML = !C.cargado ? 'Cargando…' : C.error ? '<b>No se han podido leer las competiciones:</b> ' + esc(C.error)
      : E ? 'Última revisión ' + esc(relDate(String(E.at).slice(0, 10))) + ' ' + hhmm(E.at) + ' · ' + esc((E.pestanas || []).join(' y ')) + ' · ' + (E.competiciones || 0) + ' competiciones, ' + (E.cuentan_como_torneo || 0) + ' cuentan como torneo' : 'El Agente de Torneos aún no ha hecho ninguna revisión.';
    if (!C.cargado) { el.innerHTML = ''; return; }
    const F = C.filas; const porId = {}; F.forEach((c) => { porId[c.id] = c; });
    // Hoy toca: hitos que vencen hoy (calculados con la ficha de hoy).
    const hoyToca = [];
    F.forEach((c) => eusHitos(c).forEach((h) => { if (h.aplica && h.f === hoy) hoyToca.push({ c, h }); }));
    const decis = ((E && E.alertas) || []).filter((x) => x.nivel === 'decision');
    const idDe = (clave) => String(clave || '').split(':')[1];
    const prox = F.filter((c) => c.fecha_fin >= hoy && c.fecha_inicio <= eusDia(hoy, 60) && c.categoria !== 'ANULADO');
    const fila = (c) => {
      const cat = EUS_CAT[c.categoria] || [c.categoria || '—', 'neutro']; const ab = C.abierta === c.id; const sig = eusSiguiente(c, hoy);
      const dias = esc(eusF(c.fecha_inicio)) + (c.fecha_fin && c.fecha_fin !== c.fecha_inicio ? ' → ' + esc(String(+c.fecha_fin.slice(8, 10))) : '');
      return '<li class="cl-reu' + (ab ? ' on' : '') + '"><button type="button" class="cl-cab" data-eus="abrir" data-id="' + esc(c.id) + '" aria-expanded="' + ab + '"><span class="cl-h">' + dias + '</span><span class="cl-t">' + esc(c.nombre) + '</span><span class="cl-m">' + (c.codigo ? '<span class="kind">' + esc(c.codigo) + '</span> · ' : '') + (sig ? esc(sig.c) + ' ' + esc(eusF(sig.f)) + ' · ' + esc(sig.q) : 'Sin hitos pendientes') + ((c.avisos_dato || []).length ? ' · ⚠️' : '') + (eusNotas(c.id).length ? ' · ' + eusNotas(c.id).length + (eusNotas(c.id).length === 1 ? ' nota' : ' notas') : '') + '</span><span class="cl-e ' + cat[1] + '">' + cat[0] + '</span></button>' + (ab ? eusFicha(c) : '') + '</li>';
    };
    // Calendario completo con filtro y búsqueda.
    const fl = C.filtro; const q = (C.q || '').trim().toLowerCase();
    const todo = F.filter((c) => c.fecha_fin >= hoy).filter((c) => fl === 'todas' || (fl === 'cuentan' && c.cuenta_torneo) || (fl === 'sin' && c.categoria === 'SIN_CODIGO') || (fl === 'pool' && c.categoria === 'POOL')).filter((c) => !q || (c.nombre + ' ' + (c.codigo || '')).toLowerCase().includes(q));
    const meses = {}; todo.forEach((c) => { const k = c.fecha_inicio.slice(0, 7); (meses[k] = meses[k] || []).push(c); });
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const chip = (k, t) => '<button type="button" class="mini' + (fl === k ? ' tr-on' : '') + '" data-eus="filtro" data-f="' + k + '" aria-pressed="' + (fl === k) + '">' + t + '</button>';
    const camb = C.cambios.filter((x) => x.tipo !== 'carga_inicial');
    el.innerHTML =
      '<section><div class="shead"><h2>Hoy</h2><span class="lab">' + hoyToca.length + '</span></div>' + (hoyToca.length ? '<ul class="fl">' + hoyToca.map((x) => '<li class="plain"><span><b>' + esc(x.h.c) + '</b> · ' + esc(x.c.nombre) + '<span class="sub">' + esc(x.h.q) + ' · torneo ' + esc(eusF(x.c.fecha_inicio)) + '</span></span><span class="r"><button type="button" class="mini" data-eus="ver" data-id="' + esc(x.c.id) + '">Ver</button></span></li>').join('') + '</ul>' : '<p class="empty-s">Ningún hito vence hoy.</p>') + '</section>' +
      '<section><div class="shead"><h2>Decisiones pendientes</h2><span class="lab">' + decis.length + '</span></div>' + (decis.length ? '<ul class="fl">' + decis.map((x) => { const c = porId[idDe(x.clave)]; return '<li class="plain"><span>' + esc(x.texto) + '<span class="sub">' + (x.tipo === 'falta_codigo' ? 'Poner el código en la hoja TORNEOS (P, F, PO, PR, PB, A, AB o B). Hasta entonces no cuenta como torneo.' : x.tipo === 'discrepancia_codigo' ? 'Corregir el código en la hoja.' : esc(x.tipo || '')) + '</span></span><span class="r">' + (c ? '<button type="button" class="mini" data-eus="ver" data-id="' + esc(c.id) + '">Ver</button>' : '') + '</span></li>'; }).join('') + '</ul>' : '<p class="empty-s">Nada que decidir.</p>') + '</section>' +
      '<section><div class="shead"><h2>Próximos 60 días</h2><span class="lab">' + prox.length + '</span></div>' + (prox.length ? '<ul class="cl-lista">' + prox.map(fila).join('') + '</ul>' : '<p class="empty-s">No hay competiciones en los próximos 60 días.</p>') + '</section>' +
      '<section><div class="shead"><h2>Cambios en la hoja</h2><span class="lab">30 días · ' + camb.length + '</span></div>' + (camb.length ? '<ul class="fl">' + camb.slice(0, 20).map((x) => { const c = porId[x.competicion_id]; const n = (c && c.nombre) || (x.ahora && x.ahora.nombre) || (x.antes && x.antes.nombre) || x.competicion_id; return '<li class="plain"><span>' + esc(n) + '<span class="sub">' + esc(({ nueva: 'Nueva', aplazada: 'Cambio de fecha', cancelada: 'Cancelada', modificada: 'Modificada', desaparecida: 'Ya no está en la hoja' })[x.tipo] || x.tipo) + ' · ' + esc(relDate(String(x.at).slice(0, 10))) + (x.material === false ? ' · menor' : '') + '</span></span><span></span></li>'; }).join('') + '</ul>' : '<p class="empty-s">Sin cambios desde la carga inicial.</p>') + '</section>' +
      '<section><div class="shead"><h2>Calendario</h2><span class="lab">' + todo.length + '</span></div><p class="cl-acc">' + chip('todas', 'Todas') + chip('cuentan', 'Cuentan') + chip('sin', 'Sin código') + chip('pool', 'Pools') + '</p><input type="search" class="cl-q" id="eusQ" placeholder="Buscar competición o código…" value="' + esc(C.q || '') + '">' +
      (todo.length ? Object.keys(meses).map((k) => '<h4 class="cl-g">' + MES[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4) + '</h4><ul class="cl-lista">' + meses[k].map(fila).join('') + '</ul>').join('') : '<p class="empty-s">Nada con ese filtro.</p>') + '</section>';
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-eus]'); if (!b) return; const C = state.eus;
    if (b.dataset.eus === 'abrir') { C.abierta = C.abierta === b.dataset.id ? null : b.dataset.id; renderTorneos(); return; }
    if (b.dataset.eus === 'ver') { C.abierta = b.dataset.id; renderTorneos(); const li = document.querySelector('[data-eus="abrir"][data-id="' + b.dataset.id + '"]'); if (li) li.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (b.dataset.eus === 'filtro') { C.filtro = b.dataset.f; renderTorneos(); }
  });
  document.addEventListener('input', (ev) => { if (ev.target && ev.target.id === 'eusQ') { state.eus.q = ev.target.value; clearTimeout(state.eus.t); state.eus.t = setTimeout(() => { renderTorneos(); const q = document.getElementById('eusQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); } });
  document.addEventListener('click', (ev) => { if (ev.target.closest('#dock [data-tab="pTorneos"]')) setTimeout(renderTorneos, 0); });
  setTimeout(async () => { try { const { data } = await sb.auth.getSession(); if (data && data.session && !state.eus.cargado) await eusCargar(); eusBadge(); } catch (e) {} }, 4000);

  sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_OUT') borrarLocal(); showFor(session); });
  // V6: si este dispositivo recuerda tu sesión y hay un estado guardado, se pinta al instante mientras se comprueba la sesión
  // (sin cobertura, comprobarla puede tardar; no hace falta esperar para ver lo último que cargaste).
  if (storedUserOk() && storedAalOk() && loadSnap()) {
    $('#loginView').hidden = true; $('#appView').hidden = false; $('#dock').hidden = false; header(); applyTab(); renderAll();
    if (navigator.onLine === false) { state.loaded = true; showBanner(snapTxt(), true); renderAll(); }
  }
  sb.auth.getSession().then(({ data }) => showFor(data.session));
  // ---------- P218 fase a (V12.8) · verificación en dos pasos (código de una aplicación, TOTP) ----------
  // La app sabe pedir el código y dar de alta o quitar aplicaciones. Mientras no haya ninguna dada de alta, se entra como siempre.
  // Exigirlo en el servidor (políticas «solo con verificación» en Supabase) es un paso aparte, con su autorización.
  // Supabase no da códigos de recuperación: la vía de recuperación son dos aplicaciones (móvil y respaldo en otro dispositivo).
  function jwtAal(tok) { try { const p = String(tok || '').split('.')[1]; const j = JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))); return j && j.aal || 'aal1'; } catch (e) { return 'aal1'; } }
  function storedAalOk() {
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^sb-.*-auth-token$/.test(k)) continue;
      const v = JSON.parse(localStorage.getItem(k)); const u = v && v.user; const fs = (u && Array.isArray(u.factors)) ? u.factors : [];
      if (fs.some((f) => f && f.status === 'verified') && jwtAal(v.access_token) !== 'aal2') return false; } } catch (e) { return false; }
    return true;
  }
  async function mfaPendiente() {
    try { const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); return !error && !!data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2'; } catch (e) { return false; }
  }
  function mfaVista(pedir) {
    ['#lgEmail', '#lgPass'].forEach((s) => { const f = $(s) && $(s).closest('.f'); if (f) f.hidden = pedir; });
    $('#lgIn').hidden = pedir; $('#lgMfa').hidden = !pedir; $('#lgCodeOk').hidden = !pedir; $('#lgOtra').hidden = !pedir;
  }
  function mfaPedir() {
    $('#loginView').hidden = false; $('#appView').hidden = true; $('#dock').hidden = true;
    mfaVista(true); $('#lgCode').value = ''; lgStatus('Escribe el código de 6 cifras de tu aplicación de verificación.');
    try { $('#lgCode').focus(); } catch (e) {}
  }
  function mfaOcultar() { if (!$('#lgMfa').hidden) { mfaVista(false); lgStatus(''); } }
  async function mfaVerificados() { const { data, error } = await sb.auth.mfa.listFactors(); if (error || !data) return []; return (data.all || data.totp || []).filter((f) => f.factor_type === 'totp' && f.status === 'verified'); }
  async function mfaComprobar() {
    const code = $('#lgCode').value.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) { lgStatus('El código tiene 6 cifras.', true); return; }
    lgStatus('Comprobando…');
    const fs = await mfaVerificados();
    for (const f of fs) { const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code }); if (!error) { lgStatus(''); return; } }
    lgStatus('Código incorrecto o caducado. Prueba con el siguiente que muestre la aplicación.', true);
  }
  $('#lgCodeOk').addEventListener('click', mfaComprobar);
  $('#lgCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); mfaComprobar(); } });
  $('#lgOtra').addEventListener('click', async () => { await sb.auth.signOut(); mfaVista(false); lgStatus(''); });
  // Alta y baja de aplicaciones (Más › Verificación en dos pasos).
  const mfa = { pendiente: null };
  function mfaMsg(m, err) { const s = $('#mfaStatus'); s.textContent = m || ''; s.classList.toggle('err', !!err); }
  async function mfaEtiqueta() {
    const b = $('#btnDosPasos'); if (!b) return;
    try { const n = (await mfaVerificados()).length; b.textContent = 'Verificación en dos pasos: ' + (n ? 'activada (' + n + ')' : 'desactivada'); } catch (e) {}
  }
  async function mfaPintar() {
    const { data } = await sb.auth.mfa.listFactors(); const todos = (data && data.all) || [];
    for (const f of todos) { if (f.status !== 'verified' && f.id !== mfa.pendiente) { try { await sb.auth.mfa.unenroll({ factorId: f.id }); } catch (e) {} } }
    const ver = todos.filter((f) => f.factor_type === 'totp' && f.status === 'verified');
    $('#mfaLista').innerHTML = ver.length ? ver.map((f) => '<li><span>' + esc(f.friendly_name || 'Aplicación') + ' <span class="muted">· desde ' + esc(localDay(f.created_at) || '') + '</span></span> <button type="button" class="btn ghost" data-quitar="' + esc(f.id) + '">Quitar</button></li>').join('') : '<li class="muted">Ninguna aplicación dada de alta.</li>';
    $('#mfaEstado').textContent = ver.length === 0 ? 'Desactivada: se entra solo con la contraseña.' : ver.length === 1 ? 'Activada con una aplicación. Añade una segunda en otro dispositivo como respaldo: Supabase no da códigos de recuperación.' : 'Activada con ' + ver.length + ' aplicaciones.';
    mfaEtiqueta();
  }
  function mfaAbrir() { mfa.pendiente = null; $('#mfaAlta').hidden = true; mfaMsg(''); $('#mfaOverlay').hidden = false; mfaPintar(); }
  function mfaCerrarHoja() { $('#mfaOverlay').hidden = true; mfa.pendiente = null; $('#mfaQr').removeAttribute('src'); $('#mfaSecreto').textContent = ''; }
  $('#btnDosPasos').addEventListener('click', mfaAbrir);
  $('#mfaCerrar').addEventListener('click', mfaCerrarHoja);
  $('#mfaAnadir').addEventListener('click', async () => {
    mfaMsg('Preparando…');
    const t = new Date(); const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Despacho ' + ymd(t) + ' ' + hhmm(t.toISOString()) });
    if (error || !data || !data.totp) { mfaMsg('No se pudo preparar el alta (' + ((error && error.message) || 'sin respuesta') + ').', true); return; }
    mfa.pendiente = data.id; const qr = String(data.totp.qr_code || '');
    $('#mfaQr').src = qr.indexOf('data:') === 0 ? qr : 'data:image/svg+xml;utf-8,' + encodeURIComponent(qr);
    $('#mfaSecreto').textContent = data.totp.secret || ''; $('#mfaCode').value = ''; $('#mfaAlta').hidden = false;
    mfaMsg('Escanea el código con la aplicación (o escribe la clave) y pon aquí el código de 6 cifras.');
  });
  $('#mfaVerificar').addEventListener('click', async () => {
    const code = $('#mfaCode').value.replace(/\s+/g, ''); if (!mfa.pendiente) return;
    if (!/^\d{6}$/.test(code)) { mfaMsg('El código tiene 6 cifras.', true); return; }
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: mfa.pendiente, code });
    if (error) { mfaMsg('Código incorrecto o caducado. Prueba con el siguiente.', true); return; }
    mfa.pendiente = null; $('#mfaAlta').hidden = true; $('#mfaQr').removeAttribute('src'); $('#mfaSecreto').textContent = '';
    mfaMsg('Aplicación dada de alta. Desde ahora, al entrar se pedirá el código.'); mfaPintar();
  });
  $('#mfaLista').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-quitar]'); if (!b) return;
    if (!window.confirm('¿Quitar esta aplicación de verificación? Si es la única, se volverá a entrar solo con la contraseña.')) return;
    const { error } = await sb.auth.mfa.unenroll({ factorId: b.dataset.quitar });
    if (error) { mfaMsg('No se pudo quitar: para hacerlo hay que haber entrado con el código (' + error.message + ').', true); return; }
    try { await sb.auth.refreshSession(); } catch (err) {}
    mfaMsg('Aplicación quitada.'); mfaPintar();
  });
  sb.auth.getSession().then(({ data }) => { if (data && data.session) mfaEtiqueta(); }).catch(() => {});
  // ---------- V10 · puente de solo lectura para la capa ejecutiva (P190 · 10/12/2026 · Sr. Vela) ----------
  // v10.js pinta Correo, el centro de decisiones, los cambios desde ayer, el buscador y el menú «Más» con estos mismos datos y acciones.
  // No añade lecturas ni escrituras: reutiliza las funciones existentes (abrir editor, aplazar, pedir borrador, pasar al equipo, Hecho).
  window.DP10 = Object.assign(window.DP10 || {}, { sb /* P197: lectura de respuestas_clientes */, state, esc, urlOk, cng, open, daysUntil, relDate, ymd, today, hhmm, localDay, isInc, setTab,
    firmaList, vencidosEnc, tituloDe /* P247 */, misAtrasados, pendingRequest, gmStale, informeStale, buzonStale, syncHoy,
    openEditor, openLater, openFwd, markDone, pedirCierre, cierrePedido, pedirAnular /* P253 */, eqAsunto, openMailAsunto: (it, tipo) => openMail(it, tipo), openChat, renderInicio, chatSw: () => (chat && chat.sw) || null, toggleTema: () => $('#btnTema').click(),
    /* V13 (P224): solo lectura, para pintar el diseño V6 con las mismas reglas */ blocker, snoozed, urgency, isTorneo, isReserva, isReunion, isRecordatorio, evName, eventsOn, tareasList, encargosList, chatOn: () => chatOn(), chAbierto: () => chAbierto() });
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
})();

