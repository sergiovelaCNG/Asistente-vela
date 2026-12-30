/* Peticiones al equipo · 1.0.0 (22/12/2026). Tareas del día para Caddy Master y Gestión de Juego.
   Un solo módulo para las dos pantallas: la pestaña del calendario (equipo y consulta) y la de Despacho (Dirección).
   Quién ve y quién marca lo decide Supabase (pet_rol, pet_leer, pet_marcar…): aquí no hay datos, permisos ni claves. Sin modelos de IA. */
(function () {
  'use strict';
  const CM = 'Caddy Master', GJ = 'Gestión de Juego', TODOS = 'Todo el equipo', TZ = 'Europe/Madrid';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TRAZO = {
    ok: 'm5 12.5 4.5 4.5L19 7.5', no: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M6.300 6.300l11.400 11.400', rep: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5',
    per: 'M12 4.400a3.600 3.600 0 1 0 0 7.200a3.600 3.600 0 1 0 0-7.200M5 20c.6-4 3.400-6 7-6s6.400 2 7 6', cal: 'M6.500 5.500h11A2.500 2.500 0 0 1 20 8v9.500a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 17.500V8a2.500 2.500 0 0 1 2.500-2.500M4 10h16M8.500 3.500v4M15.500 3.500v4',
    foto: 'M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4zM12 10.300a3.200 3.200 0 1 0 0 6.400a3.200 3.200 0 1 0 0-6.400', mic: 'M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3'
  };
  const ic = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + TRAZO[n] + '"/></svg>';
  const DIAS = [['L', 'Lunes'], ['M', 'Martes'], ['X', 'Miércoles'], ['J', 'Jueves'], ['V', 'Viernes'], ['S', 'Sábado'], ['D', 'Domingo']];
  const F = (o) => new Intl.DateTimeFormat('es-ES', Object.assign({ timeZone: TZ }, o));
  const hora = (iso) => F({ hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const diaDe = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));
  const suma = (k, n) => new Date(Date.parse(k + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const largo = (k) => { const t = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(k + 'T12:00:00Z')); return t.charAt(0).toUpperCase() + t.slice(1); };
  const corto = (k) => new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(k + 'T12:00:00Z'));
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)));
  const borrador = () => ({ texto: '', area: CM, cuando: 'Hoy', fecha: '', urgente: false, persona: '', repite: 'No', dias: [], clave: uuid() });

  function montar(root, op) {
    const sb = op.sb, S = { d: null, err: '', leido: null, f: 'Todas', b: borrador(), h: null, ocupado: false, pedido: 0, activo: true, como: false };
    root.classList.add('pet');
    root.innerHTML = '<div class="pet-w"><div class="pet-err" role="alert" hidden></div><div data-z="cab"></div><div data-z="form"></div><div data-z="lis"><p class="pet-nada">Cargando las peticiones…</p></div></div><dialog class="pet-hoja" aria-labelledby="petTit"></dialog><div class="pet-toast" role="status" aria-live="polite"></div>';
    const z = (n) => root.querySelector('[data-z="' + n + '"]'), dlg = root.querySelector('dialog'), toast = root.querySelector('.pet-toast'), errBox = root.querySelector('.pet-err');
    const rol = () => (S.d ? S.d.rol : null), dir = () => rol() === 'direccion' && !S.como, eq = () => rol() === 'equipo' || S.como; // P247: S.como = Dirección mirando la pantalla del equipo, sin poder marcar
    const lista = () => (S.d ? S.d.peticiones : []);
    const deHoy = (t) => t.dia <= S.d.hoy, busca = (id) => lista().find((t) => t.id === id);
    const area = (t) => t.areas.join(' y ');
    const rep = (ds) => (ds.length === 7 ? 'Cada día' : ds.map((n) => DIAS[n - 1][0]).join(', '));

    // ---------- lectura ----------
    async function cargar(callado) {
      const n = ++S.pedido;
      try {
        const r = await sb.rpc('pet_leer');
        if (n !== S.pedido) return;
        if (r.error) throw r.error;
        S.d = r.data; S.err = ''; S.leido = new Date();
      } catch (e) {
        if (n !== S.pedido) return;
        S.err = e && e.code === '42501' ? 'Tu cuenta no tiene acceso a las peticiones.' : 'No se han podido leer las peticiones.' + (S.leido ? ' Ves las de las ' + hora(S.leido) + '.' : '');
        if (e && e.code === '42501') S.d = null;
      }
      pintar(callado);
    }
    function pintar(callado) {
      errBox.hidden = !S.err; if (S.err) errBox.innerHTML = esc(S.err) + ' <button type="button" data-a="recargar">Reintentar</button>';
      if (!S.d) { z('cab').innerHTML = ''; z('form').innerHTML = ''; z('lis').innerHTML = S.err ? '' : '<p class="pet-nada">Cargando las peticiones…</p>'; return cuenta(); }
      z('cab').innerHTML = (rol() === 'direccion' && op.verComo ? barraComo() : '') + (dir() ? cabDir() : cabEquipo());
      if (dir()) { if (!callado || !z('form').innerHTML) pintaForm(); } else z('form').innerHTML = '';
      z('lis').innerHTML = dir() ? listasDir() : listasEquipo();
      const i = root.querySelector('.pet-barra i'); if (i) i.style.width = i.dataset.p + '%';
      cuenta();
    }
    const cuenta = () => { if (op.alContar) op.alContar(S.d ? lista().filter((t) => t.estado === 'pendiente' && deHoy(t)).length : 0, S.d ? lista().filter((t) => t.estado === 'no_se_puede').length : 0); };

    // ---------- piezas ----------
    const peso = (t) => (t.atrasada ? 0 : t.urgente ? 1 : 2);
    const orden = (a, b) => peso(a) - peso(b) || (a.creada_at < b.creada_at ? -1 : 1);
    const tags = (t) => '<div class="pet-tags">' + (t.atrasada ? '<span class="r">Atrasada</span>' : '') + (t.urgente ? '<span class="r">Urgente</span>' : '') + '<span>' + esc(area(t)) + '</span>' + (t.persona ? '<span class="a">' + ic('per') + 'Para ' + esc(t.persona) + '</span>' : '') + (t.repite ? '<span class="n">' + ic('rep') + esc(rep(t.repite)) + '</span>' : '') + '</div>';
    const cuandoPedida = (t) => { const k = diaDe(t.creada_at); return (k === S.d.hoy ? '' : k === suma(S.d.hoy, -1) ? 'Ayer, ' : corto(k) + ', ') + hora(t.creada_at); };
    const quien = (t) => esc(t.hecha_por) + (dir() && t.marcado_por && t.marcado_por !== t.hecha_por ? ' (la marcó ' + esc(t.marcado_por) + ')' : '');
    function fila(t, extra) {
      const h = t.estado === 'hecha', n = t.estado === 'no_se_puede', s = t.estado === 'sin_hacer';
      const det = h ? quien(t) + ' · ' + (diaDe(t.marcado_at) === S.d.hoy ? '' : esc(corto(diaDe(t.marcado_at))) + ', ') + hora(t.marcado_at) + (t.nota ? '<br>' + esc(t.nota) : '')
        : n ? 'No se puede: ' + esc(t.motivo) + '<br>' + esc(t.marcado_por) + ' · ' + hora(t.marcado_at)
          : s ? 'Sin hacer · ' + esc(corto(t.dia)) : esc(t.dia === suma(S.d.hoy, 1) ? 'Mañana' : corto(t.dia)) + ' · ' + esc(area(t)) + (t.aplazada ? '<br>Aplazada: ' + esc(t.aplazada) + '<br>' + esc(t.aplazada_por) + ' · ' + hora(t.aplazada_at) : '');
      return '<div class="pet-fila"><span class="pet-ic ' + (h ? '' : n || s ? 'r' : 'n') + '">' + ic(h ? 'ok' : n || s ? 'no' : 'cal') + '</span><div class="pet-fx"><b>' + esc(t.texto) + '</b><span class="pet-meta">' + det + '</span></div>' +
        '<span class="pet-fa">' + (t.foto ? bot('foto', t, 'Foto', 'lnk') : '') + (extra || '') + '</span></div>';
    }
    const bot = (a, t, txt, cls, mas) => '<button type="button" class="pet-b ' + (cls || 's') + '" data-a="' + a + '" data-id="' + t.id + '"' + (mas || '') + '>' + txt + '</button>';
    const sec = (tit, n, c) => '<section class="pet-sec"><h2>' + tit + ' <span>' + n + '</span></h2>' + c + '</section>';
    const caja = (c) => '<div class="pet-lista">' + c + '</div>', nada = (t) => '<p class="pet-nada">' + t + '</p>';

    // ---------- equipo y consulta ----------
    function cabEquipo() {
      const V = lista().filter(enFiltro), pen = V.filter((t) => t.estado === 'pendiente' && deHoy(t)).length, he = V.filter((t) => t.estado === 'hecha').length, tot = pen + he + V.filter((t) => t.estado === 'no_se_puede').length;
      const T = op.torneos ? op.torneos() : [];
      return '<header class="pet-hero"><h1>' + (pen ? pen + ' por hacer hoy' : tot ? 'Nada pendiente hoy' : 'Sin peticiones para hoy') + '</h1><p>' + esc(largo(S.d.hoy)) + (tot ? ' · ' + he + ' de ' + tot + (he === 1 ? ' hecha' : ' hechas') : '') + '</p><div class="pet-barra"><i data-p="' + (tot ? Math.round(he / tot * 100) : 0) + '"></i></div></header>' +
        T.map((t) => '<button type="button" class="pet-tor" data-a="torneo" data-id="' + esc(t.id) + '"><span><b>' + esc(t.nombre) + '</b><small>' + esc([t.salida, t.oficina ? 'Oficina: ' + t.oficina : 'Oficina por confirmar'].filter(Boolean).join(' · ')) + '</small></span><i>Ver ficha</i></button>').join('') +
        (eq() ? '' : '<p class="pet-lee">Puedes consultar las peticiones. Solo Caddy Master y Gestión de Juego las marcan.</p>') +
        '<div class="pet-seg" role="group" aria-label="Área">' + ['Todas', CM, GJ].map((a) => '<button type="button" data-a="filtro" data-v="' + a + '" aria-pressed="' + (S.f === a) + '">' + a + '</button>').join('') + '</div>';
    }
    const enFiltro = (t) => (S.f === 'Todas' || t.areas.includes(S.f)) && (!S.como || t.estado === 'pendiente' || t.estado === 'no_se_puede' || (t.estado === 'hecha' && diaDe(t.marcado_at) === S.d.hoy)); // el equipo no recibe lo de días anteriores
    const barraComo = () => '<div class="pet-como">' + (S.como ? '<p>Así ven esta pantalla Caddy Master y Gestión de Juego. Aquí los botones no marcan nada.</p>' : '') + '<button type="button" class="pet-b s" data-a="como">' + (S.como ? 'Volver a mi vista' : 'Ver como el equipo') + '</button></div>';
    function listasEquipo() {
      const V = lista().filter(enFiltro), pen = V.filter((t) => t.estado === 'pendiente' && deHoy(t)).sort(orden), no = V.filter((t) => t.estado === 'no_se_puede'), he = V.filter((t) => t.estado === 'hecha').sort((a, b) => (a.marcado_at < b.marcado_at ? 1 : -1)), pr = V.filter((t) => t.estado === 'pendiente' && !deHoy(t));
      return '<div class="pet-cols">' + sec('Por hacer', pen.length, pen.map((t) => '<article class="pet-t"><div class="pet-enc">' + tags(t) + '<span class="pet-meta">' + esc(cuandoPedida(t)) + '</span></div><h3>' + esc(t.texto) + '</h3>' +
        (eq() ? '<div class="pet-ac">' + bot('hecha', t, ic('ok') + 'Hecho', 'p') + (t.repite ? '' : bot('manana', t, 'Mañana', 's', ' aria-label="Pasar a mañana"')) + bot('no_se_puede', t, 'No se puede') + '</div>' : '') + '</article>').join('') || nada('No queda nada pendiente.')) +
        '<div class="pet-cols2">' + (no.length ? sec('No se ha podido', no.length, caja(no.map((t) => fila(t)).join(''))) : '') + sec('Hechas hoy', he.length, he.length ? caja(he.map((t) => fila(t, eq() ? bot('editar', t, 'Editar', 'lnk') : '')).join('')) : nada('Aquí irán saliendo las terminadas.')) +
        (pr.length ? sec('Próximos días', pr.length, caja(pr.map((t) => fila(t)).join(''))) : '') + '</div></div>';
    }

    // ---------- Dirección ----------
    function cabDir() {
      const L = lista(), pen = L.filter((t) => t.estado === 'pendiente' && deHoy(t)), at = pen.filter((t) => t.atrasada).length, no = L.filter((t) => t.estado === 'no_se_puede').length, he = L.filter((t) => t.estado === 'hecha' && diaDe(t.marcado_at) === S.d.hoy).length;
      return '<div class="pet-tit"><h1>Peticiones</h1><span class="pet-meta">' + esc(largo(S.d.hoy)) + '</span></div><div class="pet-kp"><div><b>' + pen.length + '</b>Pendientes</div><div class="' + (at ? 'r' : '') + '"><b>' + at + '</b>Atrasadas</div><div class="' + (no ? 'r' : '') + '"><b>' + no + '</b>No se puede</div><div class="g"><b>' + he + '</b>Hechas hoy</div></div>';
    }
    const chip = (c, v, on, txt, mas) => '<button type="button" class="pet-chip" data-a="' + c + '" data-v="' + esc(v) + '" aria-pressed="' + !!on + '"' + (mas || '') + '>' + esc(txt || v) + '</button>';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let mic = null;
    function pintaForm() {
      const b = S.b, chips = (c, k, L) => '<div class="pet-chips">' + L.map((v) => chip(c, v, b[k] === v)).join('') + '</div>', gente = (S.d.personas || []).filter((p) => b.area === 'Las dos' || p.area === b.area);
      z('form').innerHTML = '<section class="pet-panel"><h2>Pedir algo al equipo</h2><label class="pet-campo"><span>Qué hay que hacer</span><textarea data-c="texto" rows="2" maxlength="400" placeholder="Por ejemplo: cambiar los tees del hoyo 3">' + esc(b.texto) + '</textarea></label>' +
        '<div class="pet-f2"><div class="pet-campo"><span>Para quién</span>' + chips('f-area', 'area', [CM, GJ, 'Las dos']) + '</div>' +
        '<div class="pet-campo"><span>Se repite</span>' + chips('f-repite', 'repite', ['No', 'Cada día', 'Ciertos días']) + (b.repite === 'Ciertos días' ? '<div class="pet-chips pet-dias">' + DIAS.map((d, i) => chip('f-dia', i + 1, b.dias.includes(i + 1), d[0], ' aria-label="' + d[1] + '"')).join('') + '</div>' : '') + '</div>' +
        '<div class="pet-campo"><span>Cuándo</span><div class="pet-chips">' + (b.repite === 'No' ? ['Hoy', 'Mañana', 'Otro día'].map((v) => chip('f-cuando', v, b.cuando === v)).join('') : '') + chip('f-urgente', '1', b.urgente, 'Urgente') + '</div>' + (b.repite === 'No' && b.cuando === 'Otro día' ? '<input type="date" data-c="fecha" aria-label="Fecha" min="' + S.d.hoy + '" max="' + suma(S.d.hoy, 365) + '" value="' + esc(b.fecha) + '">' : '') + '</div>' +
        '<label class="pet-campo"><span>Etiquetar a alguien (opcional)</span><select data-c="persona"><option value="">Cualquiera del área</option>' + gente.map((p) => '<option value="' + p.id + '"' + (String(p.id) === b.persona ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('') + '</select></label></div>' +
        '<div class="pet-pie"><span class="pet-meta">' + (b.repite !== 'No' ? 'Las que se repiten salen en su lista, sin correo.' : b.cuando === 'Hoy' ? 'Al pedirla sale un correo a quien trabaja hoy en esa área.' : 'El correo saldrá la mañana de ese día, a quien trabaje.') + '</span>' + (SR ? '<button type="button" class="pet-b s" data-a="dictar" aria-pressed="' + !!mic + '">' + ic('mic') + (mic ? 'Parar' : 'Dictar') + '</button>' : '') + '<button type="button" class="pet-b p" data-a="pedir"' + (S.ocupado ? ' disabled' : '') + '>Pedir</button></div></section>';
    }
    function avisoTxt(t) {
      const a = t.aviso || {}, viejo = a.at && Date.now() - Date.parse(a.at) > 3 * 60e3, re = ' ' + bot('d-avisar', t, 'Enviar otra vez', 'lnk');
      if (t.repite) return '';
      if (a.estado === 'enviado') return 'Correo a ' + a.n + (a.n === 1 ? ' persona' : ' personas') + (a.todos ? ', toda el área: no se pudieron leer los turnos' : '') + ' · ' + hora(a.at);
      if (a.estado === 'sin_turno') return 'Hoy ya no queda nadie de turno: el correo saldrá a las 07:30';
      if (a.estado === 'error' || ((a.estado === 'pedido' || a.estado === 'enviando') && viejo)) return '<span class="r">El correo no ha salido.</span>' + re;
      if (a.estado) return 'Enviando el correo…';
      return deHoy(t) ? 'Correo pendiente' + re : 'El correo saldrá ese día a las 07:30';
    }
    function listasDir() {
      const L = lista(), pen = L.filter((t) => t.estado === 'pendiente' && deHoy(t)).sort(orden), no = L.filter((t) => t.estado === 'no_se_puede'), fut = L.filter((t) => t.estado === 'pendiente' && !deHoy(t)), ap = fut.filter((t) => t.aplazada), pr = fut.filter((t) => !t.aplazada);
      const he = L.filter((t) => t.estado === 'hecha').sort((a, b) => (a.marcado_at < b.marcado_at ? 1 : -1)), hh = he.filter((t) => diaDe(t.marcado_at) === S.d.hoy), ant = he.filter((t) => diaDe(t.marcado_at) !== S.d.hoy).concat(L.filter((t) => t.estado === 'sin_hacer')).sort((a, b) => ((b.marcado_at ? diaDe(b.marcado_at) : b.dia) < (a.marcado_at ? diaDe(a.marcado_at) : a.dia) ? -1 : 1));
      const tarj = (t, cuerpo, pie) => '<article class="pet-t">' + tags(t) + '<h3>' + esc(t.texto) + '</h3>' + (cuerpo || '') + '<div class="pet-chips">' + pie + '</div></article>';
      const col = (a) => { const l = pen.filter((t) => t.areas.includes(a)); return sec(a, l.length + (l.length === 1 ? ' pendiente' : ' pendientes'), l.map((t) => '<article class="pet-t">' + tags(t) + '<h3>' + esc(t.texto) + '</h3><div class="pet-pie"><span class="pet-meta">' + (t.repite ? 'Sale sola en su lista' : 'Pedida ' + esc(cuandoPedida(t).toLowerCase()) + '<br>' + avisoTxt(t)) + '</span>' + bot('d-retirar', t, 'Retirar', 'lnk') + '</div></article>').join('') || nada('Nada pendiente.')); };
      const rs = S.d.repetidas || [];
      return (no.length ? sec('Necesitan tu respuesta', no.length, no.map((t) => tarj(t, '<p class="pet-q"><b>No se puede.</b> ' + esc(t.motivo) + '<br>' + esc(t.marcado_por) + ' · ' + (diaDe(t.marcado_at) === S.d.hoy ? '' : esc(corto(diaDe(t.marcado_at))) + ', ') + hora(t.marcado_at) + '</p>', (t.repite && t.dia !== S.d.hoy ? '' : bot('d-reabrir', t, 'Volver a pedirla', 's m')) + bot('d-retirar', t, 'Cerrarla', 's m'))).join('')) : '') +
        (ap.length ? sec('Pasadas a otro día por el equipo', ap.length, ap.map((t) => tarj(t, '<p class="pet-q z"><b>Motivo:</b> ' + esc(t.aplazada) + '<br>' + esc(t.aplazada_por) + ' · ' + hora(t.aplazada_at) + '</p>', bot('d-mantener', t, 'Mantener para hoy', 's m') + bot('d-retirar', t, 'Retirar', 's m'))).join('')) : '') +
        '<div class="pet-cols d">' + col(CM) + col(GJ) + '</div>' + sec('Hechas hoy', hh.length, hh.length ? caja(hh.map((t) => fila(t, bot('d-reabrir', t, 'Reabrir', 'lnk'))).join('')) : nada('Todavía ninguna.')) +
        (pr.length ? sec('Próximos días', pr.length, caja(pr.map((t) => fila(t, bot('d-retirar', t, 'Retirar', 'lnk'))).join(''))) : '') +
        (rs.length ? sec('Se repiten', rs.length, caja(rs.map((r) => '<div class="pet-fila"><span class="pet-ic n">' + ic('rep') + '</span><div class="pet-fx"><b>' + esc(r.texto) + '</b><span class="pet-meta">' + esc(rep(r.dias) + ' · ' + r.areas.join(' y ')) + (r.persona ? ' · Para ' + esc(r.persona) : '') + '</span></div><span class="pet-fa">' + bot('d-parar', r, 'Dejar de repetir', 'lnk') + '</span></div>').join(''))) : '') +
        (ant.length ? '<details class="pet-ant"><summary>Últimos 7 días <span>' + ant.filter((t) => t.estado === 'hecha').length + ' hechas, ' + ant.filter((t) => t.estado === 'sin_hacer').length + ' sin hacer</span></summary>' + caja(ant.map((t) => fila(t)).join('')) + '</details>' : '');
    }

    // ---------- avisos en pantalla ----------
    let tm;
    function avisa(txt, deshacer) {
      clearTimeout(tm); toast.innerHTML = '<div><span>' + esc(txt) + '</span>' + (deshacer ? '<button type="button" data-a="deshacer">Deshacer</button>' : '') + '</div>'; S.des = deshacer || null;
      tm = setTimeout(() => { toast.innerHTML = ''; S.des = null; }, deshacer ? 8000 : 5000);
    }
    const errTxt = (e) => (e && e.code === '22023' ? e.message : e && e.code === '42501' ? 'Tu cuenta no puede hacer este cambio.' : 'No se ha guardado. Comprueba la conexión e inténtalo de nuevo.');
    async function manda(fn, p) { // devuelve la respuesta, o null si no se ha guardado (y lo dice)
      if (S.ocupado) return null; S.ocupado = true;
      try {
        const r = await sb.rpc(fn, { p }); if (r.error) throw r.error;
        if (r.data && r.data.ok === false) { avisa(r.data.motivo === 'en_curso' ? 'El correo ya se está enviando.' : 'Alguien la ha cambiado mientras tanto. La lista está actualizada.'); await cargar(true); return null; }
        return r.data;
      } catch (e) { const m = root.querySelector('.pet-hoja[open] .pet-msg'); if (m) m.textContent = errTxt(e); else avisa(errTxt(e)); return null; } finally { S.ocupado = false; }
    }

    // ---------- hoja: quién lo ha hecho, motivo, foto ----------
    function abre(k, t) {
      S.vuelve = { a: k, id: t.id };
      S.h = { k, id: t.id, rev: t.rev, texto: t.texto, quien: k === 'editar' ? (t.hecha_persona ? String(t.hecha_persona) : t.hecha_por) : String((S.d.yo || {}).id || ''), nota: k === 'editar' ? t.nota || '' : '', motivo: '', foto: null, tenia: !!t.foto && k === 'editar' };
      pintaHoja(); if (!dlg.open) dlg.showModal(); const p = dlg.querySelector('.pet-b.p'); if (p && !p.disabled) p.focus(); else { const c = dlg.querySelector('button'); if (c) c.focus(); }
    }
    function pintaHoja() {
      const h = S.h, he = h.k === 'hecha' || h.k === 'editar', mio = (S.d.yo || {}), orden2 = mio.area === GJ ? [GJ, CM] : [CM, GJ], tiene = h.foto || (h.tenia && h.foto !== '');
      const grupo = (a) => '<div class="pet-campo"><span>' + a + '</span><div class="pet-chips">' + S.d.personas.filter((p) => p.area === a).map((p) => chip('quien', p.id, h.quien === String(p.id), p.nombre + (p.id === mio.id ? ' (yo)' : ''))).join('') + '</div></div>';
      dlg.innerHTML = '<div class="pet-hc"><div><h2 id="petTit">' + { hecha: '¿Quién lo ha hecho?', editar: '¿Quién lo ha hecho?', no_se_puede: 'No se puede realizar', manana: 'Pasar a mañana' }[h.k] + '</h2><p class="pet-meta">' + esc(h.texto) + '</p></div>' +
        (he ? '<div class="pet-campo"><span>Entre varios</span><div class="pet-chips">' + [TODOS, CM, GJ].map((v) => chip('quien', v, h.quien === v)).join('') + '</div></div>' + orden2.map(grupo).join('') +
          '<label class="pet-campo"><span>Nota (opcional)</span><input type="text" data-c="nota" maxlength="400" value="' + esc(h.nota) + '"></label>' +
          '<div class="pet-foto">' + (h.foto ? '<img src="' + h.foto + '" alt="Foto elegida">' : '') + '<label class="pet-b s m">' + ic('foto') + (tiene ? 'Cambiar foto' : 'Añadir foto (opcional)') + '<input type="file" accept="image/*" data-c="foto" aria-label="Añadir foto"></label>' + (tiene ? '<button type="button" class="pet-b lnk" data-a="sinfoto">Quitar</button>' : '') + '</div><p class="pet-meta">Si haces foto, que no salgan personas.</p>'
          : '<div class="pet-chips">' + (h.k === 'manana' ? ['Falta de tiempo', 'Falta material', 'Campo ocupado', 'Meteorología'] : ['Falta material', 'Equipo averiado', 'Zona no accesible']).map((v) => chip('motivo', v, false)).join('') + '</div><label class="pet-campo"><span>Indica el motivo</span><textarea data-c="motivo" rows="3" maxlength="400">' + esc(h.motivo) + '</textarea></label>') +
        '<p class="pet-msg" role="alert"></p><div class="pet-ha"><button type="button" class="pet-b p" data-a="confirmar"' + (he ? (h.quien ? '' : ' disabled') : h.motivo.trim().length < 3 ? ' disabled' : '') + '>' + { hecha: 'Marcar como hecha', editar: 'Guardar', no_se_puede: 'Confirmar', manana: 'Pasar a mañana' }[h.k] + '</button><button type="button" class="pet-b s" data-a="cerrar">Cancelar</button></div></div>';
    }
    function cierra() { S.h = null; if (dlg.open) dlg.close(); }
    dlg.addEventListener('close', () => { S.h = null; dlg.innerHTML = ''; const v = S.vuelve, b = v && root.querySelector('[data-a="' + v.a + '"][data-id="' + v.id + '"]'); if (b) b.focus({ preventScroll: true }); });
    async function reduce(f) { // JPEG de como mucho 1.280 px y ~300 KB, sin metadatos (ni ubicación)
      const im = await createImageBitmap(f); let lado = 1280, q = 0.75;
      for (let i = 0; i < 6; i++) {
        const e = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * e)); c.height = Math.max(1, Math.round(im.height * e));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', q); if (u.length < 390000) return u; lado *= 0.75; q -= 0.05;
      }
      throw new Error('grande');
    }
    async function confirmar() {
      const h = S.h; if (!h || S.ocupado) return; const b = dlg.querySelector('[data-a="confirmar"]'); b.disabled = true; dlg.querySelector('.pet-msg').textContent = 'Guardando…';
      const p = { id: h.id, rev: h.rev, accion: h.k }; if (h.k === 'hecha' || h.k === 'editar') { p.quien = h.quien; p.nota = h.nota; if (h.foto !== null) p.foto = h.foto; } else p.motivo = h.motivo;
      const per = S.d.personas.find((x) => String(x.id) === h.quien), r = await manda('pet_marcar', p);
      if (!r) { if (dlg.open && !dlg.querySelector('.pet-msg').textContent.startsWith('Guardando')) b.disabled = false; else cierra(); return; }
      cierra(); await cargar(true);
      avisa({ hecha: 'Hecha por ' + (per ? per.nombre : h.quien) + '.', editar: 'Cambios guardados.', no_se_puede: 'Motivo registrado. La petición queda en revisión.', manana: 'Petición aplazada a mañana. El motivo queda registrado.' }[h.k], h.k === 'editar' ? null : { id: r.id, rev: r.rev });
    }
    async function verFoto(t) {
      S.vuelve = { a: 'foto', id: t.id }; const pon = (c) => { dlg.innerHTML = '<div class="pet-hc"><div><h2 id="petTit">Foto</h2><p class="pet-meta">' + esc(t.texto) + '</p></div>' + c + '<button type="button" class="pet-b p" data-a="cerrar">Cerrar</button></div>'; };
      pon('<p class="pet-meta">Cargando…</p>'); dlg.showModal();
      try { const r = await sb.rpc('pet_foto', { p_id: t.id }); if (r.error) throw r.error; if (!dlg.open) return; pon(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.data || '') ? '<img class="pet-grande" src="' + r.data + '" alt="Foto al terminar">' : '<p class="pet-meta">La foto ya no está: se borran a los 90 días.</p>'); } catch (e) { if (dlg.open) pon('<p class="pet-meta">No se ha podido abrir la foto. Inténtalo de nuevo.</p>'); }
    }

    // ---------- Dirección: pedir y dictar ----------
    async function pedir() {
      const b = S.b, foco = (c) => { const n = root.querySelector('[data-c="' + c + '"]'); if (n) n.focus(); };
      if (mic) mic.stop();
      if (b.texto.trim().length < 3) { avisa('Escribe primero qué hay que hacer.'); return foco('texto'); }
      if (b.repite === 'No' && b.cuando === 'Otro día' && !b.fecha) { avisa('Elige el día.'); return foco('fecha'); }
      if (b.repite === 'Ciertos días' && !b.dias.length) return avisa('Elige al menos un día.');
      const p = { texto: b.texto, areas: b.area === 'Las dos' ? [CM, GJ] : [b.area], urgente: b.urgente, persona: b.persona, clave: b.clave };
      if (b.repite !== 'No') p.dias = b.repite === 'Cada día' ? [1, 2, 3, 4, 5, 6, 7] : b.dias; else p.dia = b.cuando === 'Hoy' ? S.d.hoy : b.cuando === 'Mañana' ? suma(S.d.hoy, 1) : b.fecha;
      const bt = root.querySelector('[data-a="pedir"]'); bt.disabled = true; const r = await manda('pet_crear', p);
      if (!r) { bt.disabled = false; return; }
      S.b = borrador(); S.b.area = b.area; pintaForm(); await cargar(true);
      avisa(b.repite !== 'No' ? 'Pedida. Saldrá en su lista.' : p.dia === S.d.hoy ? 'Pedida. El correo está saliendo.' : 'Pedida. El correo saldrá esa mañana.');
      if (p.dia === S.d.hoy) [5000, 15000, 40000].forEach((ms) => setTimeout(() => cargar(true), ms));
    }
    function dictar() {
      if (mic) return mic.stop();
      const base = S.b.texto ? S.b.texto.replace(/\s*$/, ' ') : '';
      try { mic = new SR(); } catch (e) { return avisa('Aquí no se puede dictar. Usa el micrófono del teclado.'); }
      mic.lang = 'es-ES'; mic.interimResults = true; mic.continuous = true;
      mic.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; S.b.texto = (base + t).slice(0, 400); const n = root.querySelector('[data-c="texto"]'); if (n) n.value = S.b.texto; };
      mic.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') avisa('El dictado no está permitido aquí. Usa el micrófono del teclado.'); };
      mic.onend = () => { mic = null; pintaForm(); };
      try { mic.start(); pintaForm(); } catch (e) { mic = null; }
    }
    async function direccion(ac, t) {
      const r = await manda('pet_direccion', { id: t.id, rev: t.rev, accion: ac }); if (!r) return; await cargar(true);
      avisa({ reabrir: t.repite ? 'Vuelve a estar pendiente.' : 'Vuelve a estar pendiente. Sale otro correo al equipo.', mantener: 'Se mantiene para hoy. Sale otro correo al equipo.', retirar: t.estado === 'no_se_puede' ? 'Cerrada.' : 'Retirada de la lista.', avisar: 'El correo está saliendo.', parar_repetida: 'Ya no se repetirá.' }[ac]);
      if (ac !== 'retirar' && ac !== 'parar_repetida') [5000, 15000].forEach((ms) => setTimeout(() => cargar(true), ms));
    }

    // ---------- pulsaciones ----------
    root.addEventListener('click', async (ev) => {
      if (ev.target === dlg) return cierra();
      const n = ev.target.closest('[data-a]'); if (!n || !root.contains(n)) return; const a = n.dataset.a, v = n.dataset.v, id = +n.dataset.id, t = busca(id), b = S.b;
      const refoco = () => { const m = [...root.querySelectorAll('[data-a="' + a + '"]')].find((x) => x.dataset.v === v); if (m) m.focus({ preventScroll: true }); };
      if (a === 'recargar') return cargar(); if (a === 'cerrar') return cierra(); if (a === 'confirmar') return confirmar();
      if (a === 'como') { S.como = !S.como; S.f = 'Todas'; pintar(); const m = root.querySelector('[data-a="como"]'); if (m) m.focus({ preventScroll: true }); return; }
      if (S.como && ['hecha', 'editar', 'no_se_puede', 'manana'].includes(a)) return avisa('Es una vista de consulta: solo el equipo marca las peticiones.');
      if (a === 'filtro') { S.f = v; pintar(true); return refoco(); }
      if (a === 'torneo') return op.abrirTorneo && op.abrirTorneo(n.dataset.id);
      if (a === 'quien') { S.h.quien = v; pintaHoja(); return refoco(); }
      if (a === 'motivo') { S.h.motivo = v + '. '; pintaHoja(); const x = dlg.querySelector('textarea'); x.focus(); return x.setSelectionRange(400, 400); }
      if (a === 'sinfoto') { S.h.foto = S.h.tenia ? '' : null; return pintaHoja(); }
      if (a === 'deshacer') { const d = S.des; toast.innerHTML = ''; if (d && await manda('pet_marcar', { id: d.id, rev: d.rev, accion: 'deshacer' })) { await cargar(true); avisa('Deshecho. Vuelve a estar como antes.'); } return; }
      if (a === 'pedir') return pedir(); if (a === 'dictar') return dictar();
      if (a.startsWith('f-')) {
        if (a === 'f-area') { b.area = v; b.persona = ''; } else if (a === 'f-cuando') b.cuando = v; else if (a === 'f-repite') b.repite = v; else if (a === 'f-urgente') b.urgente = !b.urgente; else if (a === 'f-dia') b.dias = b.dias.includes(+v) ? b.dias.filter((x) => x !== +v) : b.dias.concat(+v).sort();
        pintaForm(); return refoco();
      }
      if (a === 'd-parar') return direccion('parar_repetida', { id });
      if (!t) return; if (a === 'foto') return verFoto(t);
      if (a.startsWith('d-')) return direccion(a.slice(2), t);
      if (['hecha', 'editar', 'no_se_puede', 'manana'].includes(a)) abre(a, t);
    });
    root.addEventListener('input', (ev) => {
      const c = ev.target.dataset.c; if (c === 'texto' || c === 'fecha' || c === 'persona') S.b[c] = ev.target.value; if (!S.h) return;
      if (c === 'nota' || c === 'motivo') S.h[c] = ev.target.value; if (c === 'motivo') dlg.querySelector('[data-a="confirmar"]').disabled = ev.target.value.trim().length < 3;
    });
    root.addEventListener('change', async (ev) => {
      if (ev.target.dataset.c !== 'foto' || !ev.target.files[0]) return; const h = S.h, m = dlg.querySelector('.pet-msg'); m.textContent = 'Preparando la foto…';
      try { const u = await reduce(ev.target.files[0]); if (S.h === h) { h.foto = u; pintaHoja(); } } catch (e) { if (S.h === h) m.textContent = 'No se ha podido usar esa foto. Prueba con otra o sigue sin foto.'; }
    });

    // Se actualiza sola cada minuto con la página a la vista, y al volver a ella. Nunca con una hoja abierta.
    const libre = () => S.activo && !document.hidden && !dlg.open && !S.ocupado;
    const rel = setInterval(() => { if (libre()) cargar(true); }, 60000);
    const vuelve = () => { if (libre() && (!S.leido || Date.now() - S.leido > 5000)) cargar(true); };
    document.addEventListener('visibilitychange', vuelve); window.addEventListener('online', vuelve);
    cargar();
    return { cargar, pintar: () => pintar(true), quitar() { S.activo = false; S.pedido++; clearInterval(rel); clearTimeout(tm); document.removeEventListener('visibilitychange', vuelve); window.removeEventListener('online', vuelve); if (dlg.open) dlg.close(); const nuevo = root.cloneNode(false); root.replaceWith(nuevo); } };
  }

  // ================= Calendario: pestaña «Peticiones» =================
  function enCalendario() {
    const api = window.CNGCalendarioCompartido, EV = window.CNGEventos; if (!api || !EV || document.body.classList.contains('en-despacho')) return;
    let inst = null, uid = null, turno = 0;
    const guarda = (v) => { try { if (v) sessionStorage.setItem('cng-ir', v); else sessionStorage.removeItem('cng-ir'); } catch (e) { /* */ } }, leeIr = () => { try { return sessionStorage.getItem('cng-ir'); } catch (e) { return null; } };
    if (location.hash === '#peticiones') guarda('peticiones'); // el enlace del correo sigue valiendo después de entrar con Google
    async function entra(s) {
      const id = s && s.user ? s.user.id : null; if (id === uid) return; uid = id; const n = ++turno;
      if (inst) { inst.quitar(); inst = null; } document.body.classList.remove('pet-ok'); const bd = document.getElementById('petBadge'); if (bd) bd.hidden = true;
      if (!id) return;
      let r; try { r = await api.sb.rpc('pet_rol'); } catch (e) { r = { error: e }; } if (n !== turno) return;
      if (r.error && r.error.code !== 'PGRST202') { uid = null; setTimeout(() => { if (n === turno) entra(s); }, 15000); }
      const rol = r.error ? null : r.data, pide = leeIr() === 'peticiones' || location.hash === '#peticiones'; guarda(null);
      if (!rol) { if (EV.tab() === 'pet') EV.ir('cal'); return; }
      document.body.classList.add('pet-ok');
      inst = montar(document.getElementById('petView'), { sb: api.sb, torneos: () => EV.torneosHoy(), abrirTorneo: (x) => EV.abrir(x), alContar: (k) => { const b = document.getElementById('petBadge'); if (b) { b.textContent = k ? String(k) : ''; b.hidden = !k; } } });
      EV.alCargar(() => { if (inst) inst.pintar(); });
      if (pide || (rol === 'equipo' && !location.hash)) EV.ir('pet');
    }
    api.sb.auth.onAuthStateChange((e, s) => setTimeout(() => entra(s), 0));
    api.sb.auth.getSession().then((r) => entra(r && r.data && r.data.session)).catch(() => {});
  }

  // ================= Despacho: pestaña «Peticiones» de Dirección =================
  function enDespacho() {
    const D = window.DP10; if (!D || !D.sb) return; let inst = null;
    const ref = document.getElementById('pReuniones'); if (!ref || document.getElementById('pPeticiones')) return;
    const s = document.createElement('section'); s.className = 'tab'; s.id = 'pPeticiones'; s.setAttribute('aria-label', 'Peticiones al equipo'); s.hidden = true; s.innerHTML = '<div id="petDespacho"></div>'; ref.after(s);
    const dock = document.querySelector('#dock [data-tab="pTuyo"]');
    if (dock) { const b = document.createElement('button'); b.type = 'button'; b.dataset.tab = 'pPeticiones'; b.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 16-7-6 15-3-6z"/></svg><span>Peticiones</span>'; dock.after(b); }
    window.DPPET = { pendientes: 0, sinPoder: 0 };
    const abre = () => { if (inst) inst.cargar(true); else inst = montar(document.getElementById('petDespacho'), { sb: D.sb, verComo: true, alContar: (n, k) => { window.DPPET = { pendientes: n, sinPoder: k }; window.dispatchEvent(new Event('pet-cuenta')); } }); };
    D.renderPeticiones = abre;
    D.sb.auth.onAuthStateChange((e, ses) => setTimeout(() => { if (!ses && inst) { inst.quitar(); inst = null; } else if (ses && !inst) abre(); }, 0));
    D.sb.auth.getSession().then((r) => { if (r && r.data && r.data.session && !inst) abre(); }).catch(() => {});
    const hash = () => { if (/^#peticiones$/i.test(location.hash) && D.setTab) { try { D.setTab('pPeticiones'); } catch (e) { /* */ } } };
    window.addEventListener('hashchange', hash); setTimeout(hash, 600); setTimeout(hash, 2500);
  }
  window.CNGPeticiones = { VERSION: '1.1.0', montar };
  if (document.getElementById('petView')) enCalendario(); else enDespacho();
})();
