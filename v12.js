// Despacho · V12 (P198 · 12/12/2026 · Sr. Vela): Inicio con indicadores y Correo unificado con Clientes.
// Capa sobre V11.4: solo lee lo que la app ya tiene cargado (state.vivo, revision, items, solicitudes) y respuestas_clientes (P197).
// No escribe nada. No sustituye datos reales por cifras fijas: lo que no llega sale «—» o «no disponible».
// Inicio: frase de estado · Te necesita (el carrusel de siempre) · El club ahora · Ahora en el club (ventas por familia,
// reservas por unidad, quién trabaja con su fichaje, alquileres, clientes respondidos en 24 h) · Por áreas · tu día · lo que viene.
// «Mi centro de decisiones» sale de Inicio: sigue entero en Asuntos. Correo: «Mi correo» | «Clientes y equipo» (lo que era Clientes).
(function () {
  'use strict';
  const D = window.DP10; if (!D || !D.state) return;
  D.decOn = false; // V12: sin «Mi centro de decisiones» en Inicio, «A tu firma» vuelve a «Te necesita» (no se pierde nada)
  const $ = (s) => document.querySelector(s);
  const esc = D.esc;
  const eur = (n) => typeof n === 'number' && isFinite(n) ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: 'always' }).format(Math.round(n)) + ' €' : '—';
  const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const min = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const mayus = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;

  // ---------- datos ----------
  function vivoHoy() { const vd = D.state.vivo && D.state.vivo.datos; return vd && vd.fecha === D.ymd(D.today()) ? vd : null; }
  function revision() { return D.state.revision || null; }
  function pendientes() { const r = revision(); return r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo : null; }
  // Clientes respondidos en 24 h (P197): últimos 7 días, mismo origen que «Respuestas a clientes».
  const R = { filas: null, at: 0, err: null, cargando: false };
  async function cargarR() {
    if (R.cargando || !D.sb || Date.now() - R.at < 5 * 60000) return; R.cargando = true;
    try {
      const desde = new Date(Date.now() - 7 * 86400e3).toISOString();
      const { data, error } = await D.sb.from('respuestas_clientes').select('thread_id,at,espera_min').gte('at', desde).limit(5000);
      if (error) R.err = error.message; else { R.filas = data || []; R.err = null; }
    } catch (e) { R.err = String(e); }
    R.at = Date.now(); R.cargando = false; pintarInicio();
  }
  function resp24() {
    if (!R.filas || !R.filas.length) return null;
    const e = R.filas.map((x) => x.espera_min).filter((x) => typeof x === 'number').sort((a, b) => a - b);
    if (!e.length) return null;
    const dentro = e.filter((x) => x <= 1440).length; const med = e.length % 2 ? e[(e.length - 1) / 2] : (e[e.length / 2 - 1] + e[e.length / 2]) / 2;
    const hoy = D.ymd(D.today()); const nHoy = R.filas.filter((x) => D.localDay(x.at) === hoy).length;
    return { pct: Math.round(100 * dentro / e.length), n: e.length, med, nHoy };
  }
  const dur = (m) => m === null || m === undefined ? '—' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0') : Math.round(m / 1440 * 10) / 10 + ' d';

  // ---------- Inicio ----------
  function asegurar(id, despues, cls, label) {
    let el = document.getElementById(id); const ref = typeof despues === 'string' ? $(despues) : despues;
    if (!el) { el = document.createElement('section'); el.id = id; el.className = cls; if (label) el.setAttribute('aria-label', label); }
    if (ref && ref.parentNode && ref.nextElementSibling !== el) ref.after(el);
    return el;
  }
  function trabajan(vd) {
    const t = vd && vd.unidades && vd.unidades.turnos; const hoy = t && t.hoy; if (!hoy || typeof hoy !== 'object') return null;
    const now = ahoraMin(); const fich = t.fichajes === true; const out = [];
    Object.keys(hoy).forEach((dep) => {
      const L = Array.isArray(hoy[dep]) ? hoy[dep] : []; if (!L.length) return;
      let dentro = 0, tarde = 0, sinF = 0, fuera = 0, porVenir = 0; const ent = [];
      L.forEach((p) => {
        const d = min(p.desde), h = min(p.hasta), e = min(p.entrada), s = min(p.salida);
        if (fich && e !== null) ent.push(p.entrada);
        if (fich && e !== null && d !== null && e > d + 5) tarde++;
        if (fich) { if (e !== null && s === null) dentro++; else if (s !== null) fuera++; else if (d !== null && now > d + 5 && (h === null || now < h)) sinF++; else porVenir++; }
        else if (d !== null && h !== null && d <= now && now < h) dentro++; else if (h !== null && now >= h) fuera++; else porVenir++;
      });
      out.push({ dep, total: L.length, dentro, tarde, sinF, fuera, porVenir, ent: ent.sort() });
    });
    out.sort((a, b) => b.dentro - a.dentro || a.dep.localeCompare(b.dep, 'es'));
    return { fich, leidos: t.fichajes_leidos || null, deps: out };
  }
  function bloque(t, sub, cuerpo, go) {
    return '<div class="v12bl"' + (go ? ' data-go="' + go + '" role="button" tabindex="0"' : '') + '><div class="v12blh"><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' + cuerpo + '</div>';
  }
  function pintarAhora() {
    const el = asegurar('v12Ahora', '#hClub', 'v12card v12ahora', 'Ahora en el club'); const vd = vivoHoy(); const u = vd && vd.unidades;
    const hora = vd && vd.generado ? D.hhmm(vd.generado) : null; const bl = [];
    // 1 · Ventas por familia
    const vh = u && u.ventas_hoy; const fam = vh && vh.por_familia && typeof vh.por_familia === 'object' ? Object.entries(vh.por_familia).filter((x) => typeof x[1] === 'number' && x[1] > 0).sort((a, b) => b[1] - a[1]) : [];
    if (fam.length) {
      const mx = fam[0][1];
      bl.push(bloque('Ventas por familia', 'hoy · con IVA' + (hora ? ' · ' + hora : ''), fam.slice(0, 7).map(([k, v]) => '<div class="v12hb"><span>' + esc(mayus(k)) + '</span><i style="--w:' + Math.max(3, Math.round(100 * v / mx)) + '%"></i><b>' + eur(v) + '</b></div>').join('') +
        (fam.length > 7 ? '<p class="v12t">y ' + pl(fam.length - 7, 'familia más', 'familias más') + '</p>' : '') + '<p class="v12t">Registro de ventas de GolfManager, no es caja ni contabilidad. Total ' + eur(vh.total) + '.</p>', 'pCentro:neg'));
    } else bl.push(bloque('Ventas por familia', null, '<p class="v12t">No disponible en esta lectura.</p>', 'pCentro:neg'));
    // 2 · Reservas por unidad: hoy, mañana y próximos 7 días
    const un = u && u.hoy ? Object.keys(u.hoy) : [];
    if (un.length) {
      const c = (o, k) => o && o[k] && typeof o[k].reservas === 'number' ? o[k].reservas : null;
      const f = (n) => n === null ? '—' : String(n);
      bl.push(bloque('Reservas por unidad', 'hoy · mañana · 7 días', '<table class="v12tab"><thead><tr><th></th><th>Hoy</th><th>Mañana</th><th>7 días</th></tr></thead><tbody>' +
        un.map((k) => '<tr><td>' + esc(k) + '</td><td>' + f(c(u.hoy, k)) + '</td><td>' + f(c(u.manana, k)) + '</td><td>' + f(c(u.d7, k)) + '</td></tr>').join('') + '</tbody></table>' +
        '<p class="v12t">Reservas activas en GolfManager (sin anuladas ni alquileres).</p>', 'pCentro:neg'));
    }
    // 3 · Trabajan ahora, con fichaje
    const tr = trabajan(vd);
    if (tr && tr.deps.length) {
      const tot = tr.deps.reduce((a, x) => a + x.total, 0), den = tr.deps.reduce((a, x) => a + x.dentro, 0), tar = tr.deps.reduce((a, x) => a + x.tarde, 0), sf = tr.deps.reduce((a, x) => a + x.sinF, 0);
      bl.push(bloque('Trabajan ahora', tr.fich ? 'turno y fichaje' + (tr.leidos ? ' · ' + D.hhmm(tr.leidos) : '') : 'según turno (sin fichajes)',
        '<p class="v12big"><b>' + den + '</b> dentro de ' + tot + ' con turno hoy</p>' + tr.deps.map((x) => '<div class="v12per"><span class="v12sem ' + (x.sinF ? 'rj' : x.tarde ? 'am' : 'vd') + '"></span><b>' + esc(x.dep) + '</b><span>' + x.dentro + ' dentro' + (x.fuera ? ' · ' + x.fuera + ' ya salió' + (x.fuera > 1 ? 'n' : '') : '') + (x.porVenir ? ' · ' + x.porVenir + ' entra' + (x.porVenir > 1 ? 'n' : '') + ' luego' : '') + '</span>' +
          (x.sinF || x.tarde ? '<small>' + [x.sinF ? pl(x.sinF, 'sin fichar', 'sin fichar') : '', x.tarde ? pl(x.tarde, 'entrada con retraso', 'entradas con retraso') : ''].filter(Boolean).join(' · ') + '</small>' : '') + '</div>').join('') +
        (tr.fich ? '<p class="v12t">' + (sf ? pl(sf, 'persona sin fichar', 'personas sin fichar') + ' con el turno empezado. ' : '') + (tar ? pl(tar, 'entrada', 'entradas') + ' más de 5 min tarde. ' : 'Todos en hora. ') + 'Toca para ver cada persona.</p>' : ''), 'pCentro:dTurnos'));
    } else bl.push(bloque('Trabajan ahora', null, '<p class="v12t">Turnos no disponibles en esta lectura.</p>', 'pCentro:dTurnos'));
    // 4 · Alquileres y clientes respondidos
    const al = u && u.alquileres && u.alquileres.hoy && typeof u.alquileres.hoy === 'object' ? u.alquileres.hoy : null;
    const AL = { buggies: 'Buggies', carros_electricos: 'Carros eléctricos', carros_manuales: 'Carros manuales', sets_palos: 'Juegos de palos', palos_sueltos: 'Palos sueltos' };
    const r24 = resp24();
    bl.push(bloque('Clientes y alquileres', null,
      '<div class="v12kpi"><small>Clientes respondidos en 24 h · 7 días</small><b class="' + (r24 ? (r24.pct >= 90 ? 'ok' : r24.pct >= 75 ? 'am' : 'rj') : '') + '">' + (r24 ? r24.pct + ' %' : '—') + '</b>' +
        (r24 ? '<span class="v12gauge"><i style="width:' + r24.pct + '%"></i><em style="left:90%"></em><em class="b" style="left:75%"></em></span><span class="v12t">Objetivo 90 % · mediana ' + esc(dur(r24.med)) + ' · ' + r24.nHoy + ' hoy · desde el 12/12/2026</span>' : '<span class="v12t">' + (R.err ? 'No se pudo leer.' : R.filas ? 'Aún sin respuestas registradas.' : 'Cargando…') + '</span>') + '</div>' +
      (al ? '<div class="v12al">' + Object.keys(AL).filter((k) => typeof al[k] === 'number').map((k) => '<span><b>' + al[k] + '</b>' + AL[k] + '</span>').join('') + '</div><p class="v12t">Alquileres vendidos hoy' + (typeof u.alquileres.importe === 'number' ? ' · ' + eur(u.alquileres.importe) : '') + '</p>' : ''), null));
    // V12.2 (12/12/2026 · Sr. Vela): «Trabajan ahora» va debajo de «Clientes y alquileres».
    const iT = bl.findIndex((x) => x.includes('<b>Trabajan ahora</b>')); if (iT >= 0) bl.push(bl.splice(iT, 1)[0]);
    el.innerHTML = '<div class="hh"><span class="lab on">Ahora en el club</span><span class="lab">' + esc(hora ? 'GolfManager ' + hora : '') + '</span></div><div class="v12grid">' + bl.join('') + '</div>';
  }
  function pintarAreas() {
    let el = document.getElementById('v12Areas');
    if (!el) { el = document.createElement('section'); el.id = 'v12Areas'; el.className = 'v12card v12areas'; el.setAttribute('aria-label', 'Por áreas'); }
    const colA = $('#tablero .v11a'); if (colA) { if (el.parentNode !== colA) colA.appendChild(el); } else { const at = $('#tablero .att'); if (at && at.nextElementSibling !== el) at.after(el); }
    const hoy = D.ymd(D.today()); const items = (D.state.items || []).filter((x) => x.estado === 'pendiente' && (x.ambito || 'cng') !== 'personal');
    const venc = items.filter((x) => x.fecha_limite && String(x.fecha_limite).slice(0, 10) < hoy).length;
    let firma = 0; try { firma = (D.firmaList() || []).length; } catch (e) { /* */ }
    const deleg = items.filter((x) => x.tipo === 'seguimiento'); let delV = 0; try { delV = (D.vencidosEnc() || []).length; } catch (e) { /* */ }
    const pend = pendientes(); const mios = pend ? pend.filter((p) => p.bandeja === 'Sergio') : null; const eq = pend ? pend.filter((p) => p.bandeja !== 'Sergio') : null;
    const late = (L) => L ? L.filter((p) => typeof p.dias === 'number' && p.dias >= 2).length : 0;
    const recl = eq ? eq.filter((p) => /reclama/i.test(p.area || '')).length : 0;
    const filas = [
      { n: 'Asuntos', go: 'pTuyo', v: items.length, sem: venc ? 'rj' : firma ? 'am' : 'vd', txt: items.length + ' abiertos' + (venc ? ' · ' + venc + ' vencidos' : '') + (firma ? ' · ' + firma + ' a tu firma' : '') },
      { n: 'Mi correo', go: 'pCorreo', vista: 'mio', v: mios ? mios.length : null, sem: late(mios) ? 'rj' : mios && mios.length ? 'am' : 'vd', txt: mios === null ? 'sin revisión todavía' : mios.length ? mios.length + ' sin responder' + (late(mios) ? ' · ' + late(mios) + ' de 2 días o más' : '') : 'al día' },
      { n: 'Clientes y equipo', go: 'pCorreo', vista: 'equipo', v: eq ? eq.length : null, sem: recl || late(eq) ? 'rj' : eq && eq.length ? 'am' : 'vd', txt: eq === null ? 'sin revisión todavía' : eq.length ? eq.length + ' esperando' + (recl ? ' · ' + pl(recl, 'reclamación', 'reclamaciones') : '') + (late(eq) ? ' · ' + late(eq) + ' de 2 días o más' : '') : 'al día' },
      { n: 'Delegado', go: 'pTuyo', v: deleg.length, sem: delV ? 'am' : 'vd', txt: deleg.length ? pl(deleg.length, 'encargo', 'encargos') + (delV ? ' · ' + delV + ' sin contestar a tiempo' : '') : 'nada delegado pendiente' },
    ];
    const mal = filas.filter((f) => f.sem !== 'vd'); const bien = filas.filter((f) => f.sem === 'vd');
    el.innerHTML = '<div class="hh"><span class="lab on">Por áreas</span></div><div class="v12ar">' +
      mal.map((f) => '<button type="button" class="v12row" data-v12go="' + f.go + '"' + (f.vista ? ' data-v12vista="' + f.vista + '"' : '') + '><span class="v12sem ' + f.sem + '"></span><span class="an">' + esc(f.n) + '</span><span class="av">' + esc(f.txt) + '</span><span class="go">›</span></button>').join('') +
      (bien.length ? '<div class="v12ok"><span class="v12sem vd"></span><span>En orden:</span>' + bien.map((f) => '<button type="button" class="v12chip" data-v12go="' + f.go + '"' + (f.vista ? ' data-v12vista="' + f.vista + '"' : '') + '>' + esc(f.n) + '</button>').join('') + '</div>' : '') + '</div>';
    return mal;
  }
  function pintarVeredicto() {
    const el = asegurar('v12Ver', '#hAcc', 'v12ver', 'Estado del día');
    const n = document.querySelectorAll('#attRow > *').length;
    const hs = D.syncHoy ? D.syncHoy() : null; const sem = hs && hs.campo && hs.campo.semaforo ? String(hs.campo.semaforo).toLowerCase() : null;
    const vd = vivoHoy(); const tr = trabajan(vd); const partes = [];
    if (sem) partes.push('campo en ' + sem);
    if (tr && tr.deps.length) { const sf = tr.deps.reduce((a, x) => a + x.sinF, 0); partes.push(sf ? pl(sf, 'persona sin fichar', 'personas sin fichar') : tr.deps.reduce((a, x) => a + x.dentro, 0) + ' personas trabajando'); }
    const vh = vd && vd.unidades && vd.unidades.ventas_hoy; if (vh && typeof vh.total === 'number') partes.push(eur(vh.total) + ' vendidos hoy');
    el.innerHTML = '<p class="v12vtx"><span class="v12sem ' + (n ? 'am' : 'vd') + '"></span><b>' + (D.state.loaded ? (n ? (n === 1 ? '1 cosa te necesita.' : n + ' cosas te necesitan.') : 'Nada te necesita ahora.') : 'Cargando…') + '</b> ' + esc(partes.length ? mayus(partes.join(' · ')) + '.' : '') + '</p>';
    const t = $('#attT'); if (t && t.textContent !== 'Te necesita') t.textContent = 'Te necesita';
    const att = $('#tablero section.att'); if (att && el.nextElementSibling !== att) el.after(att); // «Te necesita» sube, a todo el ancho
  }
  // «A tu firma» tiene que estar en «Te necesita» si hay algo a tu firma (antes lo cubría el centro de decisiones de Inicio).
  let repintando = false;
  function asegurarFirma() {
    if (repintando || !D.state.loaded || !D.renderInicio) return;
    let n = 0; try { n = (D.firmaList() || []).length + (D.vencidosEnc() || []).length; } catch (e) { return; }
    const hay = Array.from(document.querySelectorAll('#attRow > *')).some((x) => /A tu firma/.test(x.textContent));
    if (n > 0 && !hay) { repintando = true; D.decOn = false; try { D.renderInicio(); } catch (e) { /* */ } repintando = false; }
  }
  // «Mi centro de decisiones» (recomendación, aplazar, pedir borrador, preguntar) se muda a Asuntos, arriba: no se pierde.
  function moverDec() { const d = document.getElementById('v10Dec'), t = document.getElementById('pTuyo'); if (!d || !t) return; if (d.parentNode !== t || t.firstElementChild !== d) t.prepend(d); d.classList.add('v12dec'); }
  // ---------- Campo: bandera, buggies, green (V12.2 · 12/12/2026 · Sr. Vela) ----------
  // Del parte del campo que trae el Informe Diario (sync.datos.campo). Lo que no venga en el parte sale como «no disponible».
  // P203 · parte de campo del día leído por el 18A (negocio_vivo id 'campo'); manda sobre el Informe Diario
  let campoPedido = 0;
  function cargarParteCampo(forzar) {
    if (!D.sb || (!forzar && Date.now() - campoPedido < 120000)) return; campoPedido = Date.now();
    D.sb.from('negocio_vivo').select('datos,at').eq('id', 'campo').limit(1).then(({ data, error }) => {
      if (error || !data || !data[0]) return; const prev = JSON.stringify(D.state.campoParte || null);
      D.state.campoParte = data[0].datos || null;
      if (JSON.stringify(D.state.campoParte) !== prev) { try { pintarCampoInicio(); pintarCampoCentro(); } catch (e) { console.error('V12 parte campo', e); } }
    }, () => {});
  }
  function parteHoy() {
    const p = D.state.campoParte; if (!p || !p.fecha) return null;
    const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' });
    return p.fecha === hoy ? p : null;
  }
  function campoHoy() {
    const r = campoInforme(); const p = parteHoy(); if (!p) return r;
    const low = (x) => { const t = String(x || '').trim(); const may = (t.match(/[A-ZÁÉÍÓÚÑ]/g) || []).length, min = (t.match(/[a-záéíóúñ]/g) || []).length; return t.length > 3 && may > 3 * min ? t.charAt(0) + t.slice(1).toLowerCase().replace(/(\d)h\b/g, '$1 h') : t; };
    const corto = { 'Campo de golf': 'Campo', 'Putting green': 'Putting', 'Zona de approach': 'Approach', 'Campo de prácticas': 'Prácticas' };
    const aper = (p.instalaciones || []).map((i) => (corto[i.nombre] || i.nombre) + ': ' + (i.detalle ? i.detalle.replace(/\.$/, '') : String(i.estado || '').toLowerCase())).join(' · ');
    const hora = p.at ? new Date(p.at).toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' }) : '';
    const b = r || { sem: null, puntos: null, tend: null, resumen: '' };
    return Object.assign({}, b, { bandera: p.bandera || (r && r.bandera) || null, buggies: p.buggies ? low(p.buggies) : (r && r.buggies) || null,
      green: p.green ? String(p.green) : (r && r.green) || null, aper: aper || (r && r.aper) || '', nota: p.otra || '', enlace: p.enlace || (r && r.enlace) || null,
      inst: Array.isArray(p.instalaciones) ? p.instalaciones : null, hora: hora, sinParte: false, aviso: '', fuente: 'Parte de campo' + (hora ? ' de las ' + hora : '') });
  }
  D.v12resp24 = () => { cargarR(); return resp24(); }; // P226: panel de Correo (misma lectura, como mucho cada 5 min)
  D.v12campoHoy = () => campoHoy(); D.v12cargarParteCampo = (f) => cargarParteCampo(f); // V13 (P224): lectura para el Inicio V6
  function campoInforme() {
    const hs = D.syncHoy ? D.syncHoy() : null; const c = hs && hs.campo; if (!c) return null;
    const obs = String(c.observaciones || '');
    const sinParte = /no recibido|no se localiz/i.test(obs);
    const band = obs.match(/bandera\s*:?\s*([0-9]+|[A-Za-z]+)/i);
    const low = (x) => { const t = String(x || '').trim(); return /^[A-ZÁÉÍÓÚÑ0-9 º·,.:()-]+$/.test(t) && t.length > 3 ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
    const nota = sinParte ? '' : obs.replace(/posici[oó]n de bandera\s*:?\s*[^·]*·?\s*/i, '').trim();
    const aper = String(c.instalaciones || '').trim();
    return { sem: c.semaforo || null, puntos: typeof c.puntos === 'number' ? c.puntos : null, tend: c.tendencia || null, bandera: band ? band[1] : null,
      buggies: c.buggies ? low(c.buggies) : null, green: c.green != null && c.green !== '' ? String(c.green) : null, aper: /no las detalla/i.test(aper) ? '' : aper,
      nota: low(nota), resumen: c.resumen || '', enlace: c.enlace || null, sinParte, aviso: sinParte ? obs : '' };
  }
  const nd = (v) => v ? '<b>' + esc(v) + '</b>' : '<b class="v12nd">no disponible</b>';
  const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  // P204 · «Campo hoy» rediseñada: condiciones de juego en grande, instalaciones con su estado y la nota del parte
  const ICO = {
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4" /><path d="M6 4h11l-2.5 4L17 12H6" /></svg>',
    green: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M8 12c2-3 6-3 8 0" /></svg>',
    buggy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15h16l-2-6H9L7 4H4" /><circle cx="7.5" cy="17.5" r="2" /><circle cx="16.5" cy="17.5" r="2" /></svg>'
  };
  function pintarCampoCentro() {
    const hoyD = $('#dHoy'); if (!hoyD) return;
    let el = document.getElementById('v12Campo');
    if (!el) { el = document.createElement('section'); el.id = 'v12Campo'; el.className = 'v12card v12campo'; el.setAttribute('aria-label', 'Campo hoy'); }
    if (hoyD.nextElementSibling !== el) hoyD.after(el);
    const c = campoHoy();
    const fecha = new Date().toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long' });
    const cab = (der) => '<div class="cf-top"><div><span class="cf-k">Campo hoy</span><span class="cf-d">' + esc(fecha) + '</span></div>' + (der || '') + '</div>';
    if (!c) { el.innerHTML = cab('') + '<p class="cf-vacio">' + (D.state.loaded ? 'Pendiente del parte de campo. Suele llegar entre las 8:00 y las 10:30.' : 'Cargando…') + '</p>'; return; }
    const semC = { verde: 'vd', amarillo: 'am', ambar: 'am', 'ámbar': 'am', naranja: 'am', rojo: 'rj' }[String(c.sem || '').toLowerCase()] || '';
    const sem = c.sem ? '<span class="cf-sem ' + semC + '"><i></i>' + esc(cap(String(c.sem).toLowerCase())) + (c.puntos !== null ? ' · ' + c.puntos + '/100' : '') + '</span>' : '';
    const val = (v) => v ? esc(v) : '<em>sin dato</em>';
    const bug = String(c.buggies || ''); const corte = bug.search(/\bdespu[eé]s\s*:?/i);
    const bug1 = corte > 0 ? bug.slice(0, corte).trim().replace(/[.;,]\s*$/, '') : bug; const bug2 = corte > 0 ? bug.slice(corte).replace(/^despu[eé]s\s*:?\s*/i, '').trim() : '';
    const corto = { 'Campo de golf': 'Campo', 'Putting green': 'Putting green', 'Zona de approach': 'Approach', 'Campo de prácticas': 'Prácticas' };
    const inst = (c.inst || []).map((i) => { const est = String(i.estado || '').toLowerCase(); const ok = /^abiert/.test(est), ko = /^cerrad/.test(est);
      const det = String(i.detalle || '').replace(/^(abierto|abierta|cerrado|cerrada)\s*/i, '').replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase());
      return '<li class="' + (ok ? 'ok' : ko ? 'ko' : '') + '"><i></i><b>' + esc(corto[i.nombre] || i.nombre) + '</b><span>' + esc(ok ? 'Abierto' : ko ? 'Cerrado' : (i.estado || '')) + (det ? ' · ' + esc(det) : '') + '</span></li>'; }).join('');
    el.innerHTML = cab(sem) +
      (c.sinParte ? '<p class="v12aviso">' + esc(c.aviso) + '</p>' : '') +
      '<div class="cf-cond"><div class="cf-big"><span class="cf-ic">' + ICO.flag + '</span><span class="cf-l">Posición de bandera</span><b>' + val(c.bandera) + '</b></div>' +
      '<div class="cf-big"><span class="cf-ic">' + ICO.green + '</span><span class="cf-l">Velocidad de green</span><b>' + val(c.green) + '</b></div></div>' +
      '<div class="cf-bug"><span class="cf-ic">' + ICO.buggy + '</span><div><span class="cf-l">Norma de buggies</span><b>' + val(bug1) + '</b>' + (bug2 ? '<small>Después: ' + esc(bug2) + '</small>' : '') + '</div></div>' +
      (inst ? '<ul class="cf-inst">' + inst + '</ul>' : c.aper ? '<p class="cf-aper">' + esc(c.aper) + '</p>' : '') +
      (c.nota ? '<p class="cf-nota">' + esc(c.nota) + '</p>' : '') +
      (c.resumen ? '<p class="v12t">' + esc(c.resumen) + '</p>' : '') +
      '<div class="cf-pie"><span>' + esc(c.fuente || 'Informe diario') + '</span>' + (c.enlace ? '<a href="' + esc(D.urlOk(c.enlace)) + '" target="_blank" rel="noopener">Abrir el parte</a>' : '') + '</div>';
  }
  function pintarCampoInicio() {
    const hc = $('#hClub'); if (!hc) return;
    let el = document.getElementById('v12CampoMini');
    if (!el) { el = document.createElement('p'); el.id = 'v12CampoMini'; el.className = 'v12mini'; el.setAttribute('data-go', 'pCentro:v12Campo'); el.setAttribute('role', 'button'); el.tabIndex = 0; }
    if (el.parentNode !== hc) hc.appendChild(el);
    const c = campoHoy();
    el.innerHTML = !c ? '<span>Campo:</span> sin parte todavía' : c.sinParte ? '<span>Campo:</span> parte de hoy no recibido · bandera y buggies sin dato'
      : '<span>Bandera</span> ' + esc(c.bandera || '—') + (/Buggies:/.test(hc.textContent.replace(el.textContent, '')) ? '' : ' · <span>Buggies</span> ' + esc(c.buggies || '—')) + ' · <span>Green</span> ' + esc(c.green || '—');
  }
  function pintarInicio() {
    if (!$('#tablero')) return;
    asegurarFirma();
    try { pintarVeredicto(); } catch (e) { console.error('V12 veredicto', e); }
    try { pintarAhora(); } catch (e) { console.error('V12 ahora', e); }
    try { pintarAreas(); } catch (e) { console.error('V12 areas', e); }
    try { cargarParteCampo(); pintarCampoInicio(); pintarCampoCentro(); } catch (e) { console.error('V12 campo', e); }
    // «Desde ayer» pasa al final, junto al resumen del día
    const ch = $('#v10Cambios'), tp = $('#tParte'); if (ch && tp && tp.previousElementSibling !== ch) tp.before(ch);
    cargarR();
  }

  // ---------- Correo + Clientes ----------
  function pintarCorreo() {
    const pc = $('#pCorreo'), vc = $('#v10Correo'), cli = $('#pClientes'); if (!pc || !vc) return;
    let box = $('#v12Cli'); if (!box) { box = document.createElement('div'); box.id = 'v12Cli'; box.className = 'v12cli'; }
    if (box.parentNode !== pc) vc.after(box);
    if (cli) Array.from(cli.children).forEach((c) => box.appendChild(c));
    pc.dataset.vista = D.v10VistaAct ? D.v10VistaAct() : 'mio';
    const pend = pendientes();
    if (pend) document.querySelectorAll('#v10Correo [data-v10vista]').forEach((b) => {
      const n = pend.filter((p) => (b.dataset.v10vista === 'mio') === (p.bandeja === 'Sergio')).length;
      if (!b.querySelector('.v12n')) b.insertAdjacentHTML('beforeend', ' <span class="v12n"></span>'); b.querySelector('.v12n').textContent = n;
    });
  }

  // ---------- navegación ----------
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-v12go]'); if (!g) return;
    if (g.dataset.v12vista && D.v10Vista) D.v10Vista(g.dataset.v12vista);
    D.setTab(g.dataset.v12go);
  });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest && e.target.closest('.v12bl[data-go]'); if (g) { e.preventDefault(); g.click(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { R.at = 0; cargarR(); } });

  const prev = D.render; D.render = function () { if (prev) prev.apply(this, arguments); D.decOn = false; try { if (D.renderInicio) D.renderInicio(); } catch (e) { /* */ } try { pintarInicio(); } catch (e) { console.error('V12', e); } try { moverDec(); } catch (e) { /* */ } try { pintarCorreo(); } catch (e) { console.error('V12 correo', e); } };
  try { pintarInicio(); pintarCorreo(); moverDec(); } catch (e) { /* */ }
  setInterval(() => { if (!document.hidden) { try { asegurarFirma(); pintarVeredicto(); } catch (e) { /* */ } } }, 3000);
})();
