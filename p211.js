// Despacho · P211 · Auditoría Caddy Master · V1.0.0 (13/12/2026, pedido por Sr. Vela)
// Pestaña propia para trabajar la auditoría de cada noche: casos por persona con todo su detalle, botones de resultado y nota
// dentro de la app. Lee negocio_vivo id 'auditoria' (lo deja el 24 cada noche) y escribe en auditoria_anotaciones; el 30 pasa
// esas anotaciones al registro que lee la auditoría antes de juzgar (P210). Informativa: no crea asuntos, riesgos ni decisiones.
(function () {
  'use strict';
  const D = window.DP10; if (!D || !D.state || !D.sb) return;
  const esc = D.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const RES = [
    ['hablado', 'Hablado', 'Hablada'], ['explicado', 'Explicado', 'Explicada'], ['corregido', 'Corregido', 'Corregida'],
    ['sancionado', 'Sancionado', 'Sancionada'], ['autorizado', 'Autorizado', 'Autorizada'], ['abierto', 'Sigue abierto', 'Abierta']
  ];
  const RESN = {}; RES.forEach(([k, a, b]) => { RESN[k] = { boton: a, estado: b }; });
  const S = { datos: null, at: null, anot: [], cargando: false, leido: false, error: '', vista: 'noche', abierto: {}, nota: {}, guardando: {} };
  window.DP211 = S;

  const eur = (n) => (typeof n === 'number' && isFinite(n)) ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' }).format(n) + ' €' : '—';
  const nivel = (r) => { const t = String(r || '').toLowerCase(); return t.startsWith('a') ? 'alto' : t.startsWith('m') ? 'medio' : 'bajo'; };
  const PART = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
  const nombre = (s) => String(s || '').toLowerCase().split(/\s+/).filter(Boolean).map((w, i) => (i && PART.has(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const corto = (s) => { const w = nombre(s).split(' '); const o = [w[0]]; for (let i = 1; i < w.length; i++) { o.push(w[i]); if (!PART.has(w[i])) break; } return o.join(' '); };
  const hora = (iso) => { try { return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const diaHora = (iso) => { try { const d = new Date(iso); return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }) + ' ' + hora(iso); } catch (e) { return ''; } };

  // ---------- datos ----------
  async function cargar(forzar) {
    if (S.cargando) return; if (!forzar && S.leido && S.t && Date.now() - S.t < 120000) return;
    S.cargando = true;
    try {
      const [a, b] = await Promise.all([
        D.sb.from('negocio_vivo').select('datos,at').eq('id', 'auditoria').limit(1),
        D.sb.from('auditoria_anotaciones').select('id,codigo,resultado,nota,quien,at,sincronizado_at,error').order('at', { ascending: false }).limit(400)
      ]);
      if (a.error) throw a.error; if (b.error) throw b.error;
      S.datos = a.data && a.data[0] ? a.data[0].datos : null; S.at = a.data && a.data[0] ? a.data[0].at : null;
      S.anot = b.data || []; S.error = ''; S.t = Date.now();
    } catch (e) { S.error = 'No se pudo leer la auditoría (' + (e.message || e) + ').'; }
    S.cargando = false; S.leido = true;
    const ae = document.activeElement; if (!(ae && ae.classList && ae.classList.contains('p211nota'))) pintar();
    pintarContador();
  }
  const ultima = (cod) => S.anot.find((x) => x.codigo === cod) || null; // la más reciente manda (vienen ordenadas)

  async function anotar(cod, res) {
    if (!/^C\d{1,5}$/.test(cod) || !RESN[res] || S.guardando[cod]) return;
    const nota = String(S.nota[cod] || '').replace(/\s+/g, ' ').trim().slice(0, 500);
    S.guardando[cod] = true; pintar();
    const { data, error } = await D.sb.from('auditoria_anotaciones').insert({ codigo: cod, resultado: res, nota: nota || null }).select('id,codigo,resultado,nota,quien,at,sincronizado_at,error').limit(1);
    S.guardando[cod] = false;
    if (error) { aviso('No se guardó ' + cod + ': ' + (error.message || error)); pintar(); return; }
    if (data && data[0]) S.anot.unshift(data[0]);
    S.nota[cod] = ''; S.abierto[cod] = false; aviso(cod + ' anotado como «' + RESN[res].estado + '».');
    pintar(); pintarContador();
  }
  function aviso(t) { const el = $('#p211Aviso'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(S.tAviso); S.tAviso = setTimeout(() => { el.hidden = true; }, 4000); }

  // ---------- piezas ----------
  const badge = (r) => { const n = nivel(r); return '<span class="p211b ' + n + '">' + (n === 'alto' ? 'Alto' : n === 'medio' ? 'Medio' : 'Bajo') + '</span>'; };
  function importe(c) {
    if (c.eurosSeguro > 0) return '<b class="crit">' + eur(c.euros) + '</b><small>' + (c.eurosSeguro < c.euros ? eur(c.eurosSeguro) + ' comprobado' : 'comprobado') + '</small>';
    if (typeof c.euros === 'number') return '<b class="flag">' + eur(c.euros) + '</b><small>por confirmar</small>';
    return '<small>sin valorar</small>';
  }
  function estadoDe(cod) {
    const a = ultima(cod); if (!a) return '';
    const r = RESN[a.resultado] || { estado: a.resultado };
    return '<div class="p211est ' + esc(a.resultado) + '"><b>' + esc(r.estado) + '</b><span>' + esc(diaHora(a.at)) + (a.sincronizado_at ? ' · en el registro' : ' · pasa al registro en unos minutos') + '</span>' +
      (a.nota ? '<q>' + esc(a.nota) + '</q>' : '') + '<button type="button" class="p211lnk" data-p211="cambiar" data-c="' + esc(cod) + '">Cambiar</button></div>';
  }
  function acciones(cod, compacto) {
    const a = ultima(cod);
    if (a && !S.abierto[cod]) return estadoDe(cod);
    const g = S.guardando[cod];
    const prin = ['hablado', 'explicado', 'corregido', 'sancionado'];
    return '<div class="p211acc' + (compacto ? ' cmp' : '') + '">' +
      '<div class="p211chips" role="group" aria-label="Resultado de ' + esc(cod) + '">' +
      prin.map((k) => '<button type="button" class="p211chip ' + k + '" data-p211="res" data-r="' + k + '" data-c="' + esc(cod) + '"' + (g ? ' disabled' : '') + '>' + RESN[k].boton + '</button>').join('') +
      '<button type="button" class="p211chip p211x" data-p211="res" data-r="autorizado" data-c="' + esc(cod) + '"' + (g ? ' disabled' : '') + '>Autorizado</button>' +
      (a ? '<button type="button" class="p211lnk" data-p211="cancelar" data-c="' + esc(cod) + '">Dejar como estaba</button>' : '') + '</div>' +
      '<textarea class="p211nota" data-c="' + esc(cod) + '" maxlength="500" rows="' + (compacto ? 1 : 2) + '" placeholder="Nota opcional: qué explicó, qué se corrigió… (escríbela antes de tocar el resultado)">' + esc(S.nota[cod] || '') + '</textarea>' +
      (g ? '<p class="p211g">Guardando…</p>' : '') + '</div>';
  }
  const fila = (t, x, cls) => x ? '<div class="p211f' + (cls ? ' ' + cls : '') + '"><span>' + t + '</span><div>' + x + '</div></div>' : '';
  function starter(c) {
    const st = c.starter || {}; const k = Object.keys(st); if (!k.length) return '';
    return k.map((r) => { const v = st[r]; const cl = /check-in hecho/.test(v) ? 'ok' : /no presentado/.test(v) ? 'crit' : 'mut'; return '<span class="p211st"><span>' + esc(r) + '</span> <b class="' + cl + '">' + esc(v) + '</b></span>'; }).join('');
  }
  function caso(c) {
    const preg = (c.preguntas || []).filter(Boolean);
    return '<article class="p211caso" id="p211-' + esc(c.codigo) + '">' +
      '<header><div>' + badge(c.riesgo) + ' <span class="p211cod">' + esc(c.codigo) + '</span><h4>' + esc(c.titulo) + '</h4></div><div class="p211imp">' + importe(c) + '</div></header>' +
      fila('Qué pasó', esc(c.quePaso)) + fila('Por qué se marca', esc(c.porQue), 'mut') + fila('Starter (check-in en GolfManager)', starter(c), 'ok') + fila('Ojo', esc(c.ojo), 'flag') +
      (preg.length ? '<div class="p211preg"><span>Qué preguntar</span>' + preg.map((q, i) => '<p' + (i ? '' : ' class="pri"') + '>' + esc(q) + '</p>').join('') + '</div>' : '') +
      (c.cierre ? '<p class="p211cierre"><b>Se cierra con:</b> ' + String(c.cierre).split(/\s+\/\s+/).map(esc).join('<br>') + '</p>' : '') +
      (c.evidencia ? '<details class="p211ev"><summary>Evidencia en GolfManager</summary><p>' + esc(c.evidencia) + (c.ref ? ' · ' + esc(c.ref) : '') + '</p></details>' : '') +
      acciones(c.codigo) + '</article>';
  }
  function porPersona(lista) {
    const pp = {}; lista.forEach((c) => { const k = c.empleado || 'Sin persona identificada'; (pp[k] = pp[k] || []).push(c); });
    const ORD = { alto: 0, medio: 1, bajo: 2 };
    return Object.keys(pp).sort((a, b) => pp[b].reduce((x, c) => x + (c.eurosSeguro || 0), 0) - pp[a].reduce((x, c) => x + (c.eurosSeguro || 0), 0) || pp[b].length - pp[a].length)
      .map((p) => { const cs = pp[p].slice().sort((a, b) => ORD[nivel(a.riesgo)] - ORD[nivel(b.riesgo)] || (b.eurosSeguro || 0) - (a.eurosSeguro || 0));
        const pend = cs.filter((c) => !ultima(c.codigo)).length;
        const ini = nombre(p).split(' ').filter((w, i) => !i || !PART.has(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
        return '<section class="p211per"><header><span class="p211av">' + esc(ini) + '</span><div><b>' + esc(nombre(p)) + '</b><small>' + cs.length + (cs.length === 1 ? ' caso' : ' casos') + (pend ? ' · ' + pend + ' sin anotar' : ' · todo anotado') + '</small></div></header>' +
          cs.map(caso).join('') + '</section>'; }).join('');
  }
  function anteriores() {
    const d = S.datos; const L = (d && d.abiertos || []).filter((r) => { const a = ultima(r.codigo); return !a || a.resultado === 'abierto' || S.abierto[r.codigo]; });
    if (!L.length) return '<p class="p211vacio">No queda nada abierto de noches anteriores.</p>';
    const hoy = Date.now();
    return '<p class="p211nota0">Se dan por habladas solas a los 7 días si no anotas otra cosa.</p><ul class="p211ant">' + L.map((r) => {
      const dias = r.fechaIso ? Math.floor((hoy - new Date(r.fechaIso + 'T12:00:00').getTime()) / 86400000) : null;
      return '<li><div class="p211al">' + badge(r.riesgo) + ' <span class="p211cod">' + esc(r.codigo) + '</span> <b>' + esc(r.titulo || 'Sin título') + '</b><small>' + esc(corto(r.empleado)) + ' · ' + esc(r.fecha || '') + (dias !== null ? ' · ' + (dias >= 7 ? 'se cierra sola hoy' : 'se cierra sola en ' + (7 - dias) + ' d') : '') + (typeof r.euros === 'number' && r.euros ? ' · ' + eur(r.euros) : '') + '</small></div>' + acciones(r.codigo, true) + '</li>';
    }).join('') + '</ul>';
  }
  function anotado() {
    if (!S.anot.length) return '<p class="p211vacio">Todavía no has anotado nada desde Despacho.</p>';
    const vistos = new Set();
    return '<ul class="p211hist">' + S.anot.filter((a) => { if (vistos.has(a.codigo)) return false; vistos.add(a.codigo); return true; }).slice(0, 80).map((a) =>
      '<li><span class="p211cod">' + esc(a.codigo) + '</span> <b class="p211r ' + esc(a.resultado) + '">' + esc((RESN[a.resultado] || {}).estado || a.resultado) + '</b>' + (a.nota ? ' <q>' + esc(a.nota) + '</q>' : '') +
      '<small>' + esc(diaHora(a.at)) + ' · ' + (a.error ? 'no pasó al registro: ' + esc(a.error) : a.sincronizado_at ? 'en el registro' : 'pasa al registro en unos minutos') + '</small></li>').join('') + '</ul>';
  }

  // ---------- pantalla ----------
  function pintar() {
    const el = $('#p211Main'); if (!el) return;
    const tab = $('#pAuditoria'); if (tab && tab.hidden) return;
    const d = S.datos;
    if (!S.leido) { el.innerHTML = '<p class="p211vacio">Leyendo la auditoría…</p>'; return; }
    if (S.error && !d) { el.innerHTML = '<p class="p211vacio">' + esc(S.error) + '</p>'; return; }
    if (!d) { el.innerHTML = '<p class="p211vacio">Todavía no hay ninguna auditoría en Despacho. La primera llega con la ejecución de las 23:05.</p>'; return; }
    const casos = (d.casos || []); const cm = casos.filter((c) => !c.otro), ot = casos.filter((c) => c.otro);
    const pendN = casos.filter((c) => !ultima(c.codigo)).length;
    const antN = (d.abiertos || []).filter((r) => { const a = ultima(r.codigo); return !a || a.resultado === 'abierto'; }).length;
    const cf = d.cifras || {}; const conf = Math.max(0, (cf.total || 0) - (cf.seguro || 0));
    const est = d.evaluado === false ? ['mut', 'No emitida', 'La revisión no se completó: el resultado es desconocido, no «sin incidencias».']
      : cf.altos > 0 ? ['crit', 'Con salvedades', cf.altos + (cf.altos === 1 ? ' caso' : ' casos') + ' de riesgo alto' + (cf.seguro ? ' y ' + eur(cf.seguro) + ' de diferencia comprobada.' : '.')]
      : cf.incidencias > 0 ? ['flag', 'Con observaciones', 'Sin riesgo alto. Quedan casos por confirmar o explicar.'] : ['ok', 'Sin salvedades', 'Las pruebas no encontraron diferencias.'];
    const viejo = d.fecha && d.fecha < D.ymd(new Date(Date.now() - 36 * 3600e3));
    const seg = (k, t, n) => '<button type="button" role="tab" aria-selected="' + (S.vista === k) + '" class="' + (S.vista === k ? 'on' : '') + '" data-p211="vista" data-v="' + k + '">' + t + (n !== undefined ? ' <i>' + n + '</i>' : '') + '</button>';
    el.innerHTML =
      '<div class="p211cab"><div class="p211con ' + est[0] + '"><span>Conclusión · ' + esc(d.fechaTexto || d.fecha) + '</span><b>' + est[1] + '</b><p>' + esc(est[2]) + '</p>' + (viejo ? '<p class="p211old">Es la auditoría del ' + esc(d.fecha) + ': la de anoche no ha llegado todavía.</p>' : '') + '</div>' +
      '<div class="p211kpi"><div><span>Comprobado</span><b class="' + (cf.seguro ? 'crit' : '') + '">' + eur(cf.seguro || 0) + '</b></div><div><span>Por confirmar</span><b class="' + (conf ? 'flag' : '') + '">' + eur(conf) + '</b></div>' +
      '<div><span>Casos de anoche</span><b>' + casos.length + '</b><small>' + (cf.altos || 0) + ' altos · ' + (cf.medios || 0) + ' medios</small></div><div><span>Sin anotar</span><b>' + (pendN + antN) + '</b><small>' + pendN + ' de anoche · ' + antN + ' anteriores</small></div></div></div>' +
      '<div class="p211seg" role="tablist">' + seg('noche', 'Anoche', pendN) + seg('ant', 'Anteriores', antN) + seg('hist', 'Anotado') + '</div>' +
      '<p class="p211aviso" id="p211Aviso" role="status" hidden></p>' +
      (S.vista === 'noche' ? (casos.length ? porPersona(cm) + (ot.length ? '<h3 class="p211h3">Otros departamentos · fuera de las cifras de Caddy Master</h3>' + porPersona(ot) : '') : '<p class="p211vacio">Anoche no hubo casos.</p>')
        : S.vista === 'ant' ? anteriores() : anotado()) +
      '<p class="p211pie">Lo que anotes aquí pasa al registro en unos minutos y la auditoría de esta noche lo tiene en cuenta: lo explicado no se vuelve a marcar y lo sancionado o corregido que se repita sale como reincidencia. Actualizado ' + esc(diaHora(S.at)) + '.</p>';
  }
  function pintarContador() {
    const b = $('#dock [data-tab="pAuditoria"] i.p211n'); if (!b || !S.datos) return;
    const n = (S.datos.casos || []).filter((c) => !ultima(c.codigo)).length; b.textContent = n ? String(n) : ''; b.hidden = !n;
  }

  // ---------- montaje ----------
  function montar() {
    if (!$('#pAuditoria')) {
      const ref = $('#pReuniones'); if (!ref) return;
      const s = document.createElement('section'); s.className = 'tab'; s.id = 'pAuditoria'; s.setAttribute('aria-label', 'Auditoría Caddy Master'); s.hidden = true;
      s.innerHTML = '<div class="shead"><h2>Auditoría Caddy Master</h2><span class="lab">Control interno · informativa</span></div><div id="p211Main"></div>';
      ref.after(s);
    }
    const dock = $('#dock');
    if (dock && !$('#dock [data-tab="pAuditoria"]')) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.tab = 'pAuditoria';
      b.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"></path><path d="M9 12l2 2 4-4"></path></svg><span>Auditoría</span><i class="p211n" hidden></i>';
      const r = $('#dock [data-tab="pReuniones"]'); if (r) r.after(b); else dock.appendChild(b);
    }
  }
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-p211]');
    if (t) {
      const k = t.dataset.p211, c = t.dataset.c;
      if (k === 'res') anotar(c, t.dataset.r);
      else if (k === 'vista') { S.vista = t.dataset.v; pintar(); }
      else if (k === 'cambiar') { S.abierto[c] = true; pintar(); const ta = document.querySelector('.p211nota[data-c="' + c + '"]'); if (ta) ta.focus(); }
      else if (k === 'cancelar') { S.abierto[c] = false; pintar(); }
      return;
    }
    if (ev.target.closest('[data-tab="pAuditoria"], [data-go="pAuditoria"]')) setTimeout(() => { pintar(); cargar(); }, 0);
  });
  document.addEventListener('input', (ev) => { const ta = ev.target.closest && ev.target.closest('.p211nota'); if (ta) S.nota[ta.dataset.c] = ta.value; });
  D.renderAuditoria = function () { montar(); pintar(); cargar(); };
  montar();
  const prev = D.render; D.render = function () { if (prev) prev.apply(this, arguments); try { montar(); pintarContador(); } catch (e) { /* */ } };
  // Enlace directo desde el correo: …/Asistente-vela/#auditoria abre esta pestaña
  const irSiHash = () => { if (/^#auditoria$/i.test(location.hash) && D.setTab) { try { D.setTab('pAuditoria'); D.renderAuditoria(); } catch (e) { /* */ } } };
  window.addEventListener('hashchange', irSiHash); setTimeout(irSiHash, 600); setTimeout(irSiHash, 2500);
  setTimeout(() => cargar(), 1500);
  setInterval(() => { if (!document.hidden) cargar(true); }, 300000);
})();
