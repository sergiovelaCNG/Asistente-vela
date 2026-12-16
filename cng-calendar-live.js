/* CAL-SYNC-20261216 · Calendario conectado del Despacho · 1.2.0 (V12.9.2: enlace directo #calendario y página compartible calendario.html, solo lectura).
   Lee las fichas compartidas (competiciones, controles, notas y cambios) con la misma sesión y las mismas políticas de Despacho.
   Escribe solo a través de las acciones que Despacho ya tenía (editor de asuntos y «Hecho»). Sin modelos de IA, sin servicios
   externos y sin datos reales embebidos: todo lo que pinta llega de Supabase después de iniciar sesión. */
(function (global, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (global && global.document) { global.CNGCalendarSync = api; api.mount(global); }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const VERSION = '1.2.0', PAGE_SIZE = 500, REFRESH_MS = 60000, STALE_MS = 3 * 60000, TZ = 'Europe/Madrid';
  const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const CONTROL = { C01: 'Tipología', C02: 'Disponibilidad de campo', C04: 'Condiciones aprobadas', C05: 'Condiciones aprobadas', C06: 'Circular', C08: 'Cartel', C09: 'GolfDirecto', C10: 'Inscripciones', C12: 'Microsite y documentación', C19: 'Comité', C20: 'Cierre y hándicaps', C21: 'Horarios', C23: 'Publicación', C24: 'Reservas', C26: 'Preparación del campo' };
  const KINDS = [['torneo', 'Torneos'], ['pool', 'Pools'], ['interclubes', 'Interclubes'], ['otra', 'Otras actividades']];
  const KIND_NAME = Object.fromEntries(KINDS);
  const LINK_NAME = { golfdirecto: 'GolfDirecto', reglamento: 'Reglamento', circular: 'Circular', cartel: 'Cartel', horarios: 'Horarios', resultados: 'Resultados', drive: 'Documentación', inscripcion: 'Inscripción', microsite: 'Microsite', golfmanager: 'GolfManager' };
  const STATUS = { pendiente: 'Pendiente', hecho: 'Hecho', no_aplica: 'No aplica', bloqueado: 'Bloqueado', cancelado: 'Cancelado', programada: 'Programada', confirmada: 'Confirmada', celebrada: 'Celebrada', cerrada: 'Cerrada', cancelada: 'Cancelada', aplazada: 'Aplazada', propuesta: 'Propuesta' };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (cents) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100);
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
  const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  /* Fecha de hoy en Madrid, sea cual sea la zona del dispositivo. */
  const today = (now) => new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now || new Date());
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const fmtDate = (d) => isDate(d) ? d.split('-').reverse().join('/') : 'Sin fecha';
  const fmtStamp = (d) => { const t = Date.parse(d || ''); return Number.isFinite(t) ? new Date(t).toLocaleString('es-ES', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'No disponible'; };
  const weekday = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'short', timeZone: 'UTC' });
  function https(value) { return typeof value === 'string' && /^https:\/\/[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?(?::[0-9]{1,5})?(?:[/?#][^\\\s<>"']*)?$/.test(value) ? value : ''; }
  function title(c) { return c.nombre_oficial || c.nombre || 'Actividad sin título'; }
  /* Tipos reales de la hoja TORNEOS (TORNEO, POOL, INTERCLUBES, SIN_CODIGO). Lo desconocido va a «Otras», nunca se inventa. */
  function kind(c) {
    const k = String(c.categoria || '').toUpperCase();
    if (k === 'POOL') return 'pool';
    if (k === 'INTERCLUBES') return 'interclubes';
    if (k === 'TORNEO' || c.cuenta_torneo === true) return 'torneo';
    return 'otra';
  }
  function cancelled(c) { return c.estado === 'cancelada' || String(c.categoria || '').toUpperCase() === 'ANULADO'; }
  function statusLabel(s) { return STATUS[s] || s || 'Sin estado'; }
  function noteCompetition(a) { return a?.extra?.eus?.competicion_id || a?.extra?.eustaquio?.competicion_id || a?.extra?.competicion_id || null; }
  function endOf(c) { return c.fecha_fin || c.fecha_inicio; }
  function covers(c, date) { return c.fecha_inicio <= date && endOf(c) >= date; }

  function buildSnapshot(competitions, controls, notes, changes, sourceStatus, now) {
    const seen = new Set(), rows = [];
    for (const c of competitions) {
      if (!c || !c.id || seen.has(c.id)) throw Error('Fichas sin identidad o duplicadas: se conserva la lectura anterior.');
      seen.add(c.id);
      if (!isDate(c.fecha_inicio) || !isDate(endOf(c)) || endOf(c) < c.fecha_inicio) throw Error('La ficha ' + c.id + ' no tiene fechas válidas: se conserva la lectura anterior.');
      rows.push({ ...c, controls: [], notes: [], changes: [] });
    }
    const index = new Map(rows.map((c) => [c.id, c]));
    let orphanNotes = 0;
    controls.forEach((k) => { if (index.has(k.competicion_id)) index.get(k.competicion_id).controls.push(k); });
    notes.forEach((a) => { const id = noteCompetition(a); if (index.has(id)) index.get(id).notes.push(a); else orphanNotes++; });
    changes.forEach((a) => { if (index.has(a.competicion_id)) index.get(a.competicion_id).changes.push(a); });
    rows.sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio) || a.id.localeCompare(b.id));
    const maxOf = (list, key) => list.reduce((m, x) => (x && x[key] && String(x[key]) > m ? String(x[key]) : m), '');
    return {
      rows, sourceStatus: sourceStatus || null, loadedAt: new Date(now || Date.now()).toISOString(),
      counts: { competiciones: competitions.length, controles: controls.length, notas: notes.length, cambios: changes.length, notasSinFicha: orphanNotes },
      lastRecordUpdate: maxOf(competitions, 'updated_at') || null, lastChange: maxOf(changes, 'at') || null
    };
  }
  /* Lectura completa por páginas con recuento exacto. Cualquier error, página corta o cambio de recuento anula la lectura. */
  async function readAll(sb, table, fields, orders, filters, signal) {
    const rows = []; let total = null;
    for (let page = 0; page < 200; page++) {
      let q = sb.from(table).select(fields, { count: 'exact' });
      for (const f of filters || []) if (f && f.or) q = q.or(f.or);
      for (const o of orders) q = q.order(o, { ascending: true });
      q = q.range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      if (signal && q.abortSignal) q = q.abortSignal(signal);
      const r = await q;
      if (r.error) throw Error(table + ': ' + (r.error.message || 'error de lectura'));
      if (!Array.isArray(r.data) || !Number.isSafeInteger(r.count) || r.count < 0) throw Error('Lectura incompleta de ' + table + '.');
      if (total === null) total = r.count; else if (total !== r.count) throw Error('Los datos de ' + table + ' cambiaron durante la lectura; se reintentará.');
      if (r.data.length === 0 && rows.length < total) throw Error('Paginación incompleta de ' + table + '.');
      rows.push(...r.data);
      if (rows.length === total) return rows;
      if (rows.length > total) throw Error('Recuento incoherente de ' + table + '.');
    }
    throw Error('La lectura de ' + table + ' supera el límite de seguridad; no se muestra como completa.');
  }
  const COMP_FIELDS = 'id,nombre,nombre_oficial,codigo,categoria,cuenta_torneo,anio,edicion,fecha_inicio,fecha_fin,hoyos,salida,estado,organizador,responsable,cupo,inscripcion_cng,apertura_inscripciones,cierre_inscripciones,publicacion_horarios,reprogramada_desde,ids_externos,enlaces,organizativo,economico,avisos_dato,fuente,updated_at';
  const NOTE_FILTER = 'extra->eus->>competicion_id.not.is.null,extra->eustaquio->>competicion_id.not.is.null,extra->>competicion_id.not.is.null';
  async function fetchSnapshot(sb, signal) {
    const values = await Promise.all([
      readAll(sb, 'competiciones', COMP_FIELDS, ['fecha_inicio', 'id'], [], signal),
      readAll(sb, 'competicion_controles', 'competicion_id,control_id,estado,critico,vence,evidencia,fuente,actualizado_at', ['competicion_id', 'control_id'], [], signal),
      readAll(sb, 'asuntos', 'id,titulo,tipo,estado,detalle,fecha_limite,origen,extra,created_at,updated_at', ['id'], [{ or: NOTE_FILTER }], signal),
      readAll(sb, 'competicion_cambios', 'id,at,competicion_id,tipo,material,origen', ['id'], [], signal),
      (async () => {
        /* El estado del Agente de Torneos vive en ajustes. Si las políticas no dejan leerlo, se dice «no disponible»: no es un fallo de la lectura. */
        try {
          let q = sb.from('ajustes').select('valor').eq('clave', 'eustaquio_estado');
          if (signal && q.abortSignal) q = q.abortSignal(signal);
          const r = await q.maybeSingle();
          if (r.error || !r.data || !r.data.valor) return null;
          return JSON.parse(r.data.valor);
        } catch (e) { if (e && e.name === 'AbortError') throw e; return null; }
      })()
    ]);
    return buildSnapshot(...values);
  }
  /* Modo compartido (calendario.html): una sola lectura por función de Supabase que decide qué ve cada invitado.
     Sin notas ni tareas internas; la economía solo llega a quien tiene permiso. Recuentos comprobados: nada se muestra como completo si no cuadra. */
  async function fetchShared(sb, signal) {
    let q = sb.rpc('cal_compartido');
    if (signal && q.abortSignal) q = q.abortSignal(signal);
    const r = await q;
    if (r.error) throw Error(r.error.code === '42501' ? 'Tu usuario no está autorizado para ver el calendario. Pide acceso a Dirección Deportiva.' : 'Calendario: ' + (r.error.message || 'error de lectura'));
    const d = r.data;
    if (!d || !Array.isArray(d.fichas) || !Array.isArray(d.controles) || !Array.isArray(d.cambios) || !d.recuento) throw Error('Lectura incompleta del calendario.');
    if (d.recuento.fichas !== d.fichas.length || d.recuento.controles !== d.controles.length || d.recuento.cambios !== d.cambios.length) throw Error('Recuento incoherente: no se muestra como completo.');
    const snap = buildSnapshot(d.fichas, d.controles, [], d.cambios, null);
    snap.role = typeof d.rol === 'string' ? d.rol : 'lectura';
    snap.rows.forEach((c) => { c.notesHidden = true; });
    return snap;
  }
  function recordedCash(c) {
    const v = c.economico?.golfdirecto_captura_parcial;
    if (!v || v.currency !== 'EUR' || !Number.isSafeInteger(v.paid_amount_cents) || v.paid_amount_cents < 0) return null;
    return v;
  }
  function yearRows(snapshot, year) { return snapshot.rows.filter((c) => Number(c.fecha_inicio.slice(0, 4)) <= year && Number(endOf(c).slice(0, 4)) >= year); }
  function aggregate(rows) {
    const total = { paid: 0, withCash: 0, operations: 0, byKind: { torneo: 0, pool: 0, interclubes: 0, otra: 0 }, cancelled: 0 };
    rows.forEach((c) => {
      total.byKind[kind(c)]++; if (cancelled(c)) total.cancelled++;
      const cash = recordedCash(c);
      if (cash) { total.paid += cash.paid_amount_cents; total.withCash++; if (Number.isSafeInteger(cash.paid_operations)) total.operations += cash.paid_operations; }
    });
    return total;
  }
  function safeLinks(c) { return Object.entries(c.enlaces || {}).filter(([, v]) => https(v)).map(([key, url]) => ({ name: LINK_NAME[key] || 'Documento', url })); }
  function pending(c) { return c.notes.filter((a) => a.estado === 'pendiente' && a.tipo !== 'idea'); }
  function upcoming(rows, from, days) { const until = addDays(from, days - 1); return rows.filter((c) => c.fecha_inicio <= until && endOf(c) >= from); }
  /* Frescura de lo que se ve: la vista se declara desactualizada si falló la última lectura, no hay conexión o la última correcta es antigua. */
  function freshness(snapshot, error, online, now) {
    if (!snapshot) return { stale: true, age: null };
    const age = (now || Date.now()) - Date.parse(snapshot.loadedAt);
    return { stale: !!error || online === false || age > STALE_MS, age };
  }
  function ageText(ms) { if (ms === null || !Number.isFinite(ms)) return ''; const m = Math.round(ms / 60000); return m < 1 ? 'hace menos de un minuto' : m < 60 ? 'hace ' + m + ' min' : 'hace ' + Math.round(m / 60) + ' h'; }

  function chip(c) { return '<span class="lc-chip ' + kind(c) + (cancelled(c) ? ' cancelled' : '') + '">' + esc(title(c)) + '</span>'; }
  function eventCard(c) {
    const p = pending(c).length;
    return '<button class="lc-event ' + kind(c) + (cancelled(c) ? ' cancelled' : '') + '" type="button" data-lc-open="' + esc(c.id) + '"><small>' + esc(fmtDate(c.fecha_inicio)) + (endOf(c) !== c.fecha_inicio ? ' → ' + esc(fmtDate(endOf(c))) : '') + (c.salida ? ' · ' + esc(c.salida) : '') + ' · ' + esc(KIND_NAME[kind(c)]) + (c.codigo ? ' · ' + esc(c.codigo) : '') + '</small><strong>' + esc(title(c)) + '</strong><span>' + (cancelled(c) ? 'Cancelada · ' : '') + (c.notesHidden ? esc(statusLabel(c.estado)) + (c.responsable ? ' · ' + esc(c.responsable) : '') : p ? p + (p === 1 ? ' pendiente' : ' pendientes') : 'Sin pendientes registrados') + '</span></button>';
  }
  function miniMonth(rows, y, m, todayKey) {
    const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    let s = '<article class="lc-mini"><button type="button" data-lc-month="' + m + '">' + MONTHS[m] + ' <span aria-hidden="true">↗</span></button><div class="lc-week">' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => '<span>' + x + '</span>').join('') + '</div><div class="lc-days">';
    for (let k = 0; k < first; k++) s += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const date = dateKey(y, m, d), es = rows.filter((c) => covers(c, date));
      s += '<button type="button" data-lc-date="' + date + '" class="' + (date === todayKey ? 'is-today' : '') + (es.length ? ' has' : '') + '" aria-label="' + esc(fmtDate(date)) + ': ' + es.length + (es.length === 1 ? ' actividad' : ' actividades') + '">' + d + '<span class="lc-dots">' + Array.from(new Set(es.map(kind))).map((k) => '<i class="' + k + '"></i>').join('') + '</span></button>';
    }
    return s + '</div></article>';
  }
  function monthGrid(rows, y, m, todayKey, selectedDate) {
    const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    let s = '<div class="lc-grid-head" aria-hidden="true">' + ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((x) => '<span>' + x + '</span>').join('') + '</div><div class="lc-grid">';
    for (let k = 0; k < first; k++) s += '<span class="lc-blank"></span>';
    for (let d = 1; d <= days; d++) {
      const date = dateKey(y, m, d), es = rows.filter((c) => covers(c, date));
      s += '<article class="lc-day' + (es.length ? ' has-events' : '') + (date === todayKey ? ' is-today' : '') + (date === selectedDate ? ' is-selected' : '') + '"><button type="button" class="lc-date" data-lc-date="' + date + '" aria-label="' + esc(fmtDate(date)) + '">' + d + '<small>' + esc(weekday(date)) + '</small></button><div class="lc-day-events">' +
        es.map((c) => '<button type="button" class="lc-pick" data-lc-open="' + esc(c.id) + '">' + chip(c) + '</button>').join('') + (es.length ? '' : '<small class="lc-muted lc-empty">Sin actividad registrada</small>') + '</div></article>';
    }
    return s + '</div>';
  }
  function preparation(c) {
    const p = c.organizativo?.calendario_expediente?.preparacion;
    if (p) return '<div class="lc-callout"><strong>Preparación declarada por Dirección</strong><p>' + esc(p.texto || 'Preparación declarada.') + '</p><small>' + esc(p.fuente || 'Fuente no documentada') + ' · ' + (p.completitud_documental === true ? 'Documentación declarada completa' : 'Verificación documental pendiente') + '</small></div>';
    return '<p class="lc-muted">La preparación global no está documentada en la ficha. Los controles registrados se muestran más abajo.</p>';
  }
  function documentsState(c) {
    const docs = c.organizativo?.calendario_expediente?.documentos;
    if (!docs || typeof docs !== 'object') return '';
    const label = { localizado_y_leido: 'Localizado y leído', no_localizado_en_esta_revision: 'No localizado en la última revisión (no implica que falte)', no_localizada_en_esta_revision: 'No localizada en la última revisión (no implica que falte)' };
    return '<ul class="lc-docs">' + Object.entries(docs).map(([k, v]) => '<li><strong>' + esc((LINK_NAME[k] || k).replace(/_/g, ' ')) + '</strong> · ' + esc(label[v?.estado] || v?.estado || 'Sin estado') + (v?.version ? ' · v' + esc(v.version) : '') + ((u) => u ? ' · <a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">abrir ↗</a>' : '')(https(v?.url)) + '</li>').join('') + '</ul>';
  }
  function detail(c, opts) {
    const o = opts || {};
    if (!c) return '<p class="lc-muted">Pulsa una actividad o un día para abrir su ficha.</p>';
    const tasks = pending(c), cash = recordedCash(c), links = safeLinks(c);
    const facts = [['Tipo', KIND_NAME[kind(c)] + (c.codigo ? ' · código ' + c.codigo : '')], ['Cuenta como torneo', c.cuenta_torneo === true ? 'Sí' : c.cuenta_torneo === false ? 'No' : null], ['Hora de salida', c.salida], ['Hoyos', c.hoyos], ['Responsable', c.responsable], ['Organiza', c.organizador], ['Cupo', c.cupo], ['Apertura de inscripciones', c.apertura_inscripciones && fmtStamp(c.apertura_inscripciones)], ['Cierre de inscripciones', c.cierre_inscripciones && fmtStamp(c.cierre_inscripciones)], ['Publicación de horarios', c.publicacion_horarios && fmtStamp(c.publicacion_horarios)]];
    const shown = facts.filter(([, v]) => v !== null && v !== undefined && v !== ''), missing = facts.filter(([, v]) => v === null || v === undefined || v === '').map(([k]) => k.toLowerCase());
    return '<header class="lc-detail-head"><small>' + esc(fmtDate(c.fecha_inicio)) + (endOf(c) !== c.fecha_inicio ? ' → ' + esc(fmtDate(endOf(c))) : '') + ' · ' + esc(statusLabel(c.estado)) + (cancelled(c) ? ' · CANCELADA' : '') + '</small><h3>' + esc(title(c)) + '</h3>' + (c.nombre_oficial && c.nombre !== c.nombre_oficial ? '<p class="lc-muted">En la hoja: ' + esc(c.nombre) + '</p>' : '') + (c.reprogramada_desde ? '<p class="lc-warn">Reprogramada: antes ' + esc(c.reprogramada_desde) + '</p>' : '') + '</header>' +
      preparation(c) +
      '<div class="lc-meta">' + shown.map(([k, v]) => '<span><small>' + esc(k) + '</small>' + esc(v) + '</span>').join('') + '</div>' +
      (missing.length ? '<p class="lc-muted">No registrado en la ficha: ' + esc(missing.join(', ')) + '.</p>' : '') +
      (o.shared ? '' : '<div class="lc-section-head"><h4>Pendientes · ' + tasks.length + '</h4>' + (o.canNote ? '<button type="button" class="lc-btn" data-lc-note="' + esc(c.id) + '">+ Nota o tarea</button>' : '') + '</div>' +
      (tasks.length ? tasks.map((a) => '<article class="lc-task"><strong>' + esc(a.titulo) + '</strong>' + (a.detalle ? '<p>' + esc(a.detalle) + '</p>' : '') + '<small>' + esc(a.fecha_limite ? 'Vence ' + fmtDate(a.fecha_limite) : 'Sin fecha límite registrada') + ' · ' + esc(a.origen || 'origen no documentado') + '</small><div class="lc-actions"><button type="button" class="lc-btn" data-lc-task="' + esc(a.id) + '">Abrir en Despacho</button><button type="button" class="lc-btn" data-lc-done="' + esc(a.id) + '">Hecho</button></div></article>').join('') : '<p class="lc-muted">Sin tareas pendientes registradas. Esto no acredita que la actividad esté preparada.</p>') +
      (c.notes.some((a) => a.tipo === 'idea' || a.estado !== 'pendiente') ? '<details><summary>Notas y tareas completadas</summary>' + c.notes.filter((a) => a.tipo === 'idea' || a.estado !== 'pendiente').map((a) => '<p><strong>' + esc(a.titulo) + '</strong> · ' + esc(a.tipo === 'idea' && a.estado === 'pendiente' ? 'Nota' : statusLabel(a.estado)) + (a.detalle ? '<br>' + esc(a.detalle) : '') + '</p>').join('') + '</details>' : '')) +
      '<h4>Controles de preparación · ' + c.controls.length + ' registrados</h4>' + (c.controls.length ? '<div class="lc-controls">' + c.controls.map((k) => '<article><div><strong>' + esc(CONTROL[k.control_id] || 'Control ' + k.control_id) + '</strong><small>' + esc(k.control_id) + (k.critico ? ' · Crítico' : '') + (k.vence ? ' · vence ' + esc(fmtDate(k.vence)) : '') + '</small></div><span class="lc-pill ' + (k.estado === 'hecho' ? 'done' : '') + '">' + esc(statusLabel(k.estado)) + '</span><p>' + esc(k.evidencia || 'Sin evidencia registrada') + '</p><small>Revisado ' + esc(fmtStamp(k.actualizado_at)) + '</small></article>').join('') + '</div>' : '<p class="lc-muted">No hay controles registrados para esta actividad.</p>') +
      '<h4>Documentación</h4>' + (links.length ? '<div class="lc-links">' + links.map(({ name, url: u }) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(name) + ' ↗</a>').join('') + '</div>' : '<p class="lc-muted">Sin enlaces documentales registrados; no implica que los documentos no existan.</p>') + documentsState(c) +
      (o.finance === false ? '' : '<h4>Economía de la actividad</h4>' + (cash ? '<div class="lc-callout"><small>Cobros registrados · Fuente ' + esc(cash.source || 'GolfDirecto') + '</small><div class="lc-money">' + money(cash.paid_amount_cents) + '</div><p>' + esc(cash.paid_operations ?? 'No disponible') + ' operaciones · ' + (cash.coverage === 'complete' ? 'Cobertura declarada completa' : 'Cobertura PARCIAL') + ' · IVA ' + esc(cash.vat === 'unknown' ? 'sin desglosar' : cash.vat || 'no documentado') + '</p><small>Captura ' + esc(cash.captured ? fmtDate(cash.captured) : 'sin fecha') + '. No representa ingreso neto ni balance final' + (cash.finance_validated === true ? '' : ' y no está validado por Finanzas') + '.</small></div>' : '<p class="lc-muted">Economía no disponible en la ficha. No se interpreta como cero.</p>')) +
      (Array.isArray(c.avisos_dato) && c.avisos_dato.length ? '<div class="lc-callout lc-callout-warn"><strong>Avisos de la fuente</strong>' + c.avisos_dato.map((v) => '<p>' + esc(typeof v === 'string' ? v : (v && (v.texto || v.mensaje)) || JSON.stringify(v)) + '</p>').join('') + '</div>' : '') +
      '<details><summary>Procedencia e historial</summary><p>Fuente: ' + esc(c.fuente || 'No documentada') + ' · Ficha actualizada ' + esc(fmtStamp(c.updated_at)) + '</p>' + c.changes.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 20).map((a) => '<p>' + esc(fmtStamp(a.at)) + ' · ' + esc(a.tipo) + (a.material === false ? ' · menor' : '') + ' · ' + esc(a.origen || '') + '</p>').join('') + '<small>Registro ' + esc(c.id) + '</small></details>';
  }

  function mount(win) {
    const doc = win.document, host = doc.getElementById('cngLiveCalendar');
    if (!host) return null;
    /* 1.2.0: calendario.html monta el mismo calendario en modo compartido, con su propia sesión y sin nada de Despacho. */
    const shared = host.dataset && host.dataset.lcModo === 'compartido';
    const bridge = shared ? win.CNGCalendarioCompartido : win.DP10;
    if (!bridge || !bridge.sb) return null;
    const t0 = today();
    const ui = { snapshot: null, error: '', loading: false, view: 'year', year: Number(t0.slice(0, 4)), month: Number(t0.slice(5, 7)) - 1, date: t0, range: 7, selected: null, q: '', kind: '', showEmpty: false, timer: null, generation: 0, inflight: null, controller: null, retry: 0 };
    const active = () => shared ? doc.visibilityState !== 'hidden' && typeof bridge.signedIn === 'function' && bridge.signedIn() : doc.visibilityState !== 'hidden' && !doc.getElementById('pTorneos')?.hidden && !doc.getElementById('appView')?.hidden && bridge.state && bridge.state.view === 'cng';
    function matches(c) {
      if (ui.kind && kind(c) !== ui.kind) return false;
      if (!ui.q) return true;
      const q = ui.q.toLocaleLowerCase('es');
      return [title(c), c.nombre, c.codigo, c.responsable].join(' ').toLocaleLowerCase('es').includes(q);
    }
    function syncLine(snap, fr) {
      if (snap && fr.stale) return '<p class="lc-sync is-stale" role="status"><strong>Datos desactualizados.</strong> ' + (ui.error ? esc(ui.error) + ' ' : win.navigator.onLine === false ? 'Sin conexión. ' : '') + 'Última lectura correcta: ' + esc(fmtStamp(snap.loadedAt)) + ' (' + esc(ageText(fr.age)) + ').</p>';
      if (snap && shared) return '<p class="lc-sync" role="status">Actualizado ' + esc(fmtStamp(snap.loadedAt)) + ' · ' + snap.counts.competiciones + ' fichas y ' + snap.counts.controles + ' controles leídos completos · se refresca cada minuto mientras la página esté abierta.</p>';
      if (snap) return '<p class="lc-sync" role="status">Actualizado ' + esc(fmtStamp(snap.loadedAt)) + ' · ' + snap.counts.competiciones + ' fichas, ' + snap.counts.controles + ' controles y ' + snap.counts.notas + ' notas leídas completas · se refresca cada minuto mientras Torneos esté abierto.</p>';
      if (ui.error) return '<p class="lc-sync is-stale" role="status"><strong>No se ha podido leer el calendario.</strong> ' + esc(ui.error) + '</p>';
      return '<p class="lc-sync" role="status">' + (ui.loading ? 'Leyendo las fichas compartidas…' : shared ? 'Inicia sesión para consultar el calendario.' : 'Inicia sesión en Despacho para consultar el calendario.') + '</p>';
    }
    function render() {
      const snap = ui.snapshot, tk = today(), rows = snap ? yearRows(snap, ui.year) : [], filtered = rows.filter(matches), tot = aggregate(rows);
      const fr = freshness(snap, ui.error, win.navigator.onLine);
      const years = new Set([ui.year]);
      if (snap) snap.rows.forEach((c) => { for (let y = Number(c.fecha_inicio.slice(0, 4)); y <= Number(endOf(c).slice(0, 4)) && y < Number(c.fecha_inicio.slice(0, 4)) + 20; y++) years.add(y); });
      const yearList = Array.from(years).sort((a, b) => a - b);
      const detailRow = snap?.rows.find((c) => c.id === ui.selected);
      const st = snap?.sourceStatus;
      let content = '';
      if (snap) {
        if (ui.view === 'year') {
          const next = snap.rows.filter((c) => matches(c) && !cancelled(c) && endOf(c) >= tk).slice(0, 4);
          content = '<section class="lc-horizon"><div class="lc-section-head"><h3>En el horizonte</h3><button type="button" class="lc-btn" data-lc-view="agenda">Ver agenda ↗</button></div><div class="lc-agenda">' + (next.length ? next.map(eventCard).join('') : '<p class="lc-muted">No hay actividades próximas registradas con este filtro.</p>') + '</div></section>' +
            '<div class="lc-section-head"><h3>' + ui.year + ', de un vistazo</h3><small>Pulsa un mes o un día</small></div><div class="lc-year">' + MONTHS.map((_, m) => miniMonth(filtered, ui.year, m, tk)).join('') + '</div>';
        } else if (ui.view === 'month') {
          content = '<div class="lc-section-head"><h3>' + MONTHS[ui.month] + ' ' + ui.year + '</h3><div class="lc-actions"><label class="lc-only-mobile"><input type="checkbox" id="lcEmpty" ' + (ui.showEmpty ? 'checked' : '') + '> Mostrar días sin actividad</label><button type="button" class="lc-btn" data-lc-shift="-1" aria-label="Mes anterior">‹</button><button type="button" class="lc-btn" data-lc-shift="1" aria-label="Mes siguiente">›</button></div></div><div class="lc-month' + (ui.showEmpty ? ' show-empty' : '') + '">' + monthGrid(filtered, ui.year, ui.month, tk, ui.date) + '</div>';
        } else {
          const list = upcoming(snap.rows.filter(matches), ui.date, ui.range);
          const byDay = []; for (let i = 0; i < ui.range; i++) { const d = addDays(ui.date, i), es = list.filter((c) => covers(c, d)); if (es.length) byDay.push([d, es]); }
          content = '<div class="lc-section-head"><h3>' + (ui.range === 1 ? 'Un día' : 'Próximos ' + ui.range + ' días') + '</h3><div class="lc-actions"><label>Desde <input id="lcFrom" type="date" value="' + esc(ui.date) + '"></label><nav class="lc-seg" aria-label="Rango">' + [1, 7, 30].map((n) => '<button type="button" data-lc-range="' + n + '" aria-pressed="' + (ui.range === n) + '">' + (n === 1 ? '1 día' : n + ' días') + '</button>').join('') + '</nav><button type="button" class="lc-btn" data-lc-print>Imprimir</button></div></div>' +
            '<div class="lc-agenda-days">' + (byDay.length ? byDay.map(([d, es]) => '<section><h4>' + esc(weekday(d)) + ' ' + esc(fmtDate(d)) + (d === tk ? ' · hoy' : '') + '</h4><div class="lc-agenda">' + es.map(eventCard).join('') + '</div></section>').join('') : '<p class="lc-muted">Sin actividades registradas en ese rango. Un día vacío no acredita que el campo esté disponible.</p>') + '</div>';
        }
      }
      host.innerHTML = '<header class="lc-header"><div><small>CENTRO NACIONAL DE GOLF · ' + (shared ? 'CALENDARIO DE COMPETICIONES' : 'CALENDARIO CONECTADO') + '</small><h2>El año, bajo control.</h2><p>' + (shared ? 'Consulta en vivo, solo lectura.' : 'La misma ficha de Despacho y del Agente de Torneos.') + '</p></div><button type="button" class="lc-btn" data-lc-refresh ' + (ui.loading ? 'disabled' : '') + '>' + (ui.loading ? 'Actualizando…' : 'Actualizar ahora') + '</button></header>' +
        syncLine(snap, fr) +
        '<details class="lc-source"><summary>Procedencia y cobertura</summary>' +
        (shared ? '' : '<p>Agente de Torneos: ' + (st && st.at ? 'última revisión ' + esc(fmtStamp(st.at)) + (Date.now() - Date.parse(st.at) > 36 * 3600000 ? ' · <strong>tiene más de 36 horas; comprueba el agente.</strong>' : '') : 'estado no disponible con los permisos actuales de la app (no se interpreta como fallo ni como revisión correcta).') + '</p>') +
        (snap ? '<p>Última modificación de una ficha: ' + esc(fmtStamp(snap.lastRecordUpdate)) + ' · último cambio registrado desde la hoja: ' + esc(fmtStamp(snap.lastChange)) + '.' + (snap.counts.notasSinFicha ? ' ' + snap.counts.notasSinFicha + ' notas apuntan a fichas que ya no existen.' : '') + '</p>' : '') +
        (shared ? '<p>Se muestran todas las fichas del calendario de competiciones del CNG, con años y ediciones separados. Página de solo lectura: los cambios se hacen en Dirección Deportiva. Son consultas a la base de datos, sin llamadas a modelos de IA.</p>' : '<p>Se muestran todas las fichas registradas en Despacho, con años y ediciones separados. Este refresco no consulta GolfDirecto ni la hoja: lee lo que el Agente de Torneos y Despacho han guardado. Son consultas a la base de datos, sin llamadas a modelos de IA.</p>') + '<p>Un día vacío no acredita disponibilidad del campo. Las cantidades parciales conservan esa condición.</p></details>' +
        '<div class="lc-toolbar"><label>Año <select id="lcYear">' + yearList.map((y) => '<option value="' + y + '" ' + (y === ui.year ? 'selected' : '') + '>' + y + '</option>').join('') + '</select></label><nav class="lc-seg" aria-label="Vistas del calendario">' + [['year', 'Año completo'], ['month', 'Calendario mensual'], ['agenda', 'Hoy y próximos días']].map(([key, label]) => '<button type="button" data-lc-view="' + key + '" aria-pressed="' + (ui.view === key) + '">' + label + '</button>').join('') + '</nav><button type="button" class="lc-btn" data-lc-today>Hoy</button></div>' +
        '<div class="lc-filter"><label>Buscar <input id="lcSearch" type="search" value="' + esc(ui.q) + '" placeholder="Nombre, código o responsable"></label><label>Tipo <select id="lcKind"><option value="">Todos</option>' + KINDS.map(([v, n]) => '<option value="' + v + '" ' + (v === ui.kind ? 'selected' : '') + '>' + n + '</option>').join('') + '</select></label><span>' + filtered.length + ' de ' + rows.length + ' fichas en ' + ui.year + '</span></div>' +
        '<div class="lc-legend">' + KINDS.map(([k, n]) => '<span><i class="' + k + '"></i>' + n + '</span>').join('') + '<span><i class="cancelled"></i>Cancelada</span></div>' + content +
        (snap && (!shared || snap.role === 'finanzas' || snap.role === 'direccion') ? '<details class="lc-economy"><summary>Economía del año · datos registrados</summary><div class="lc-meta">' + KINDS.map(([k, n]) => '<span><small>' + n + '</small>' + tot.byKind[k] + '</span>').join('') + '<span><small>Cobros parciales conocidos</small>' + (tot.withCash ? money(tot.paid) : 'No disponible') + '</span></div><p>' + tot.withCash + ' de ' + rows.length + ' fichas de ' + ui.year + ' tienen cobros estructurados en EUR. IVA y resultado final pendientes de conciliación. El total no depende de los filtros visuales.</p></details>' : '') +
        '<section class="lc-detail" aria-live="polite">' + detail(detailRow, shared ? { shared: true, finance: snap?.role === 'finanzas' || snap?.role === 'direccion' } : { canNote: !!doc.getElementById('eusMain') }) + '</section>';
      const search = doc.getElementById('lcSearch');
      search.oninput = () => { ui.q = search.value; const cur = search.selectionStart; render(); const next = doc.getElementById('lcSearch'); next.focus(); if (cur !== null) next.setSelectionRange(cur, cur); };
      doc.getElementById('lcYear').onchange = (e) => { ui.year = Number(e.target.value); render(); };
      doc.getElementById('lcKind').onchange = (e) => { ui.kind = e.target.value; render(); };
      const from = doc.getElementById('lcFrom'); if (from) from.onchange = (e) => { if (isDate(e.target.value)) { ui.date = e.target.value; render(); } };
      const empty = doc.getElementById('lcEmpty'); if (empty) empty.onchange = (e) => { ui.showEmpty = !!e.target.checked; render(); };
    }
    function schedule() { win.clearTimeout(ui.timer); ui.timer = null; if (active()) ui.timer = win.setTimeout(() => refresh(), Math.min(300000, REFRESH_MS * Math.pow(2, ui.retry))); }
    function clear() { ui.generation++; if (ui.controller) ui.controller.abort(); ui.controller = null; ui.snapshot = null; ui.selected = null; ui.error = ''; ui.loading = false; ui.inflight = null; win.clearTimeout(ui.timer); ui.timer = null; render(); }
    async function refresh() {
      if (!active()) return;
      if (ui.inflight) return ui.inflight;
      const generation = ui.generation;
      ui.inflight = (async () => {
        if (win.navigator.onLine === false) { ui.error = 'No hay conexión.'; render(); schedule(); return; }
        ui.loading = true; render();
        const controller = new win.AbortController(); ui.controller = controller;
        const timeout = win.setTimeout(() => controller.abort(), 25000);
        try {
          const session = await bridge.sb.auth.getSession();
          if (generation !== ui.generation) return;
          if (session.error || !session.data || !session.data.session) { clear(); return; }
          const snap = shared ? await fetchShared(bridge.sb, controller.signal) : await fetchSnapshot(bridge.sb, controller.signal);
          if (generation !== ui.generation) return;
          ui.snapshot = snap; ui.error = ''; ui.retry = 0;
        } catch (e) {
          if (generation === ui.generation) { ui.error = e && e.name === 'AbortError' ? 'La lectura ha tardado demasiado; se reintentará.' : (e && e.message) || 'No se pudo completar la lectura.'; ui.retry = Math.min(3, ui.retry + 1); }
        } finally {
          win.clearTimeout(timeout);
          if (generation === ui.generation) { ui.loading = false; ui.controller = null; render(); schedule(); }
        }
      })();
      const current = ui.inflight;
      try { await current; } finally { if (ui.inflight === current) ui.inflight = null; }
    }
    function scrollDetail() { const d = host.querySelector('.lc-detail'); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    function findTask(id) { return ((bridge.state && bridge.state.items) || []).find((a) => a.id === id); }
    host.addEventListener('click', async (e) => {
      const button = e.target.closest('button'); if (!button || !host.contains(button)) return;
      const d = button.dataset;
      if (d.lcRefresh !== undefined) { refresh(); return; }
      if (d.lcView) { ui.view = d.lcView; render(); return; }
      if (d.lcRange) { ui.range = Number(d.lcRange) || 7; render(); return; }
      if (d.lcPrint !== undefined) { if (win.print) win.print(); return; }
      if (d.lcMonth !== undefined) { ui.month = Number(d.lcMonth); ui.view = 'month'; render(); return; }
      if (d.lcToday !== undefined) { ui.date = today(); ui.year = Number(ui.date.slice(0, 4)); ui.month = Number(ui.date.slice(5, 7)) - 1; ui.view = 'agenda'; render(); return; }
      if (d.lcShift) { const dt = new Date(Date.UTC(ui.year, ui.month + Number(d.lcShift), 1)); ui.year = dt.getUTCFullYear(); ui.month = dt.getUTCMonth(); render(); return; }
      if (d.lcDate) { ui.date = d.lcDate; ui.year = Number(ui.date.slice(0, 4)); ui.month = Number(ui.date.slice(5, 7)) - 1; const c = ui.snapshot && ui.snapshot.rows.find((x) => covers(x, ui.date) && matches(x)); if (ui.view === 'year') ui.view = 'month'; ui.selected = c ? c.id : null; render(); if (c) scrollDetail(); return; }
      if (d.lcOpen) { ui.selected = d.lcOpen; render(); scrollDetail(); return; }
      if (d.lcTask) { const t = findTask(d.lcTask); if (t && bridge.openEditor) bridge.openEditor(t); else { ui.error = 'Esa tarea ha cambiado o aún no está cargada en Despacho; pulsa «Actualizar ahora».'; render(); } return; }
      if (d.lcDone) {
        const t = findTask(d.lcDone);
        if (!t || !bridge.markDone) { ui.error = 'Esa tarea ha cambiado o aún no está cargada en Despacho; pulsa «Actualizar ahora».'; render(); return; }
        button.disabled = true;
        try { await bridge.markDone(t); } catch (err) { ui.error = 'No se pudo marcar como hecha: ' + ((err && err.message) || 'error'); }
        await refresh(); return;
      }
      if (d.lcNote) {
        /* Reutiliza la libreta del torneo que ya tenía Despacho (P200): abre la supervisión y la ficha de esa competición. */
        const fold = doc.getElementById('eusFold'); if (fold) fold.open = true;
        let trigger = doc.createElement('button'); trigger.type = 'button'; trigger.hidden = true; trigger.dataset.eus = 'ver'; trigger.dataset.id = d.lcNote;
        (doc.getElementById('eusMain') || host).appendChild(trigger); trigger.click(); trigger.remove(); trigger = null;
      }
    });
    const wake = () => { if (active()) { if (!ui.snapshot || ui.error || Date.now() - Date.parse(ui.snapshot.loadedAt) > 5000) refresh(); else schedule(); } else { win.clearTimeout(ui.timer); ui.timer = null; } };
    doc.addEventListener('visibilitychange', wake);
    win.addEventListener('focus', wake); win.addEventListener('online', wake);
    win.addEventListener('offline', () => { ui.error = 'Sin conexión.'; render(); });
    const observer = new win.MutationObserver(wake);
    ['pTorneos', 'appView', 'cng'].forEach((id) => { const el = doc.getElementById(id); if (el) observer.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
    bridge.sb.auth.onAuthStateChange((event) => { win.setTimeout(() => { if (event === 'SIGNED_OUT') clear(); else wake(); }, 0); });
    /* 1.1.1: enlace directo …/Asistente-vela/#calendario → abre Torneos con el calendario en cuanto la sesión está dentro. */
    if (/^#calendario$/i.test((win.location && win.location.hash) || '')) {
      let shown = false;
      const goCal = () => {
        const app = doc.getElementById('appView');
        if (shown || !app || app.hidden || !bridge || typeof bridge.setTab !== 'function') return;
        shown = true; deepObs.disconnect(); bridge.setTab('pTorneos');
      };
      const deepObs = new win.MutationObserver(goCal);
      const appEl = doc.getElementById('appView'); if (appEl) deepObs.observe(appEl, { attributes: true, attributeFilter: ['hidden'] });
      win.setTimeout(goCal, 0);
    }
    render(); wake();
    return { refresh, render, getSnapshot: () => ui.snapshot, getState: () => ui, stop: () => { clear(); observer.disconnect(); }, version: VERSION };
  }
  return { VERSION, PAGE_SIZE, REFRESH_MS, STALE_MS, esc, https, title, kind, cancelled, noteCompetition, covers, today, addDays, buildSnapshot, readAll, fetchSnapshot, fetchShared, eventCard, yearRows, aggregate, recordedCash, upcoming, freshness, detail, miniMonth, monthGrid, mount };
});
