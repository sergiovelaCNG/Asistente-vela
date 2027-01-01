/* Supervisor de IA dentro de Despacho · despacho-supervisor 1.1.0
   1.1.0 (P261, 01/01/2027, Sr. Vela): arriba, lo que falla y lo que espera tu decisión; el resto se abre al tocarlo. No cambia ningún dato ni acción.
   Estado del sistema, decisiones, órdenes, hallazgos y arreglos. Lee de Supabase con una sola función (sup_leer): al abrir y cada dos minutos
   mientras la pantalla está a la vista. No llama a n8n ni a ningún modelo de IA. Lo que no se ha comprobado sale como «Sin evaluar», nunca como bien. */
(function () {
  'use strict';
  const D = window.DP10, W = window.DP13; if (!D || !D.sb || !W || !W.ui || window.DPSUP) return;
  const { icon, btn, panel, close, toast, badge } = W.ui, esc = D.esc, TZ = 'Europe/Madrid', app = document.getElementById('appView');
  const E = { bien: ['Bien', 'check'], atencion: ['Atención', 'alert'], falla: ['Falla', 'close'], no_evaluado: ['Sin evaluar', 'eye'] };
  const ORD = ['falla', 'atencion', 'no_evaluado', 'bien'], GR = { informes: 'Informes', club: 'El club', sistema: 'El sistema' };
  const EST = { abierto: ['Abierto', 'red'], en_arreglo: ['En arreglo', 'blue'], espera_decision: ['Espera tu decisión', 'amber'], por_verificar: ['Falta verlo en real', 'violet'], cerrado: ['Cerrado', 'gray'] };
  const T = { d: null, error: '', at: 0, filtro: 'todo', texto: '', nota: '', ocupado: false, sin: true, ab: {} };

  // ---------- fechas: siempre respecto a la hora del servidor ----------
  let desfase = 0;
  const ahora = () => Date.now() + desfase;
  const ymd = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: TZ });
  const hm = (t) => new Date(t).toLocaleTimeString('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const dias = (f) => Math.round((Date.parse(ymd(ahora()) + 'T12:00:00Z') - Date.parse(String(f).slice(0, 10) + 'T12:00:00Z')) / 864e5);
  const dm = (f) => { const p = String(f).slice(0, 10).split('-'); return +p[2] + '/' + p[1]; };
  const cuando = (t) => { const n = dias(ymd(t)); return (n === 0 ? 'hoy' : n === -1 ? 'mañana' : n === 1 ? 'ayer' : 'el ' + dm(ymd(t))) + ' a las ' + hm(t); };
  const hace = (n) => n <= 0 ? 'hoy' : n === 1 ? 'desde ayer' : n + ' días';
  const num = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const parr = (t) => esc(t).replace(/\n/g, '<br>');
  const enlace = (u, t, css) => u && /^https:\/\/claude\.ai\//.test(u) ? '<a class="' + (css || 'textbtn') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + icon('right', 15) + '</a>' : '';

  // ---------- señales directas: un dato parado se ve sin esperar a la pasada siguiente ----------
  // Pieza → [señal, minutos de margen, desde qué hora se exige, hasta qué hora]. Fuera de su horario no se exige nada.
  const VIVO = { golfmanager: ['golfmanager', 150, 9, 23], campo: ['campo', 'hoy', 12.5, 24], informe: ['informe', 'hoy', 15, 24] };
  function piezas() {
    const v = (T.d && T.d.vivo) || {}, h = new Date(ahora()).toLocaleTimeString('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).split(':'), hora = +h[0] + h[1] / 60;
    return ((T.d && T.d.piezas) || []).map((p) => {
      const r = VIVO[p.id]; if (!r) return p; const at = v[r[0]], leido = at ? 'Último dato ' + cuando(at) : 'Sin ningún dato';
      const tarde = hora >= r[2] && hora < r[3] && (!at || (r[1] === 'hoy' ? ymd(at) !== ymd(ahora()) : ahora() - Date.parse(at) > r[1] * 6e4));
      return tarde ? Object.assign({}, p, { estado: 'falla', resumen: leido, parado: true }) : Object.assign({}, p, { leido });
    });
  }
  const retraso = () => { const p = T.d && T.d.pasada; return !!p && ahora() > Date.parse(p.proxima_at) + 45 * 6e4; };
  const pend = () => ((T.d && T.d.decisiones) || []).filter((x) => x.estado === 'pendiente');
  const hall = (id) => T.d.hallazgos.find((x) => x.id === id);

  // ---------- piezas de la pantalla ----------
  const punto = (e) => '<i class="sup-dot sup-' + e + '" aria-hidden="true"></i>';
  function anillo(P) {
    const n = P.length, R = 82, C = 100, paso = 360 / n, hueco = n > 1 ? 3.2 : 0, pt = (g, r) => { const a = (g - 90) * Math.PI / 180; return (C + r * Math.cos(a)).toFixed(2) + ' ' + (C + r * Math.sin(a)).toFixed(2); };
    const S = P.slice().sort((a, b) => ORD.indexOf(a.estado) - ORD.indexOf(b.estado));
    return '<div class="sup-ring"><svg viewBox="0 0 200 200" role="img" aria-label="' + esc(ORD.map((e) => P.filter((p) => p.estado === e).length + ' ' + E[e][0].toLowerCase()).join(', ')) + '">' +
      S.map((p, i) => '<path class="sup-' + p.estado + '" data-v6a="suppieza:' + esc(p.id) + '" d="M' + pt(i * paso + hueco / 2, R) + 'A' + R + ' ' + R + ' 0 0 1 ' + pt((i + 1) * paso - hueco / 2, R) + '"><title>' + esc(p.nombre + ' · ' + E[p.estado][0]) + '</title></path>').join('') +
      '</svg><div><b>' + P.filter((p) => p.estado === 'bien').length + '</b><small>de ' + n + ' bien</small></div></div>';
  }
  function cabecera(P) {
    const c = (e) => P.filter((p) => p.estado === e).length, f = c('falla'), a = c('atencion'), s = c('no_evaluado'), d = pend().length, p = T.d.pasada, tarde = retraso();
    const tit = tarde ? 'El supervisor no ha pasado' : f ? num(f, 'cosa falla', 'cosas fallan') : a ? 'Nada falla' : 'Todo en orden';
    const sub = tarde ? 'Tenía que pasar ' + cuando(p.proxima_at) + '. Lo de abajo puede estar viejo.' : [a ? num(a, 'pide atención', 'piden atención') : '', s ? num(s, 'está sin evaluar', 'están sin evaluar') : '', d ? num(d, 'decisión te espera', 'decisiones te esperan') : 'nada espera tu decisión'].filter(Boolean).join(', ') + '.';
    return '<section class="sup-hero' + (tarde ? ' sup-tarde' : '') + '"><div class="sup-lead"><span class="sup-live"><i></i>' + (p ? 'Última pasada ' + esc(cuando(p.at)) : 'Aún sin ninguna pasada') + '</span><h2>' + esc(tit) + '</h2><p>' + esc(sub.charAt(0).toUpperCase() + sub.slice(1)) + '</p>' +
      (p && !tarde ? '<span class="sup-next">' + icon('clock', 16) + 'Próxima, ' + esc(cuando(p.proxima_at)) + '</span>' : '') + '</div>' + (P.length ? anillo(P) : '') + '</section>';
  }
  // Línea que abre y cierra un bloque. Lo abierto se recuerda mientras no se recargue la página.
  const abre = (k, ic, t, sub) => '<button type="button" id="supab-' + k + '" class="sup-abre" data-v6a="supabre:' + k + '" aria-expanded="' + !!T.ab[k] + '">' + (ic ? icon(ic, 20) : '') + '<span class="copy"><b>' + esc(t) + '</b><small>' + esc(sub) + '</small></span>' + icon('down', 16) + '</button>';
  const pliega = (k, ic, t, sub, cuerpo) => '<div class="sup-pl">' + abre(k, ic, t, sub) + (T.ab[k] ? '<div class="sup-plc ' + ({ ord: 'sup-chat', est: 'sup-estado', jor: 'sup-diac', hal: 'sup-hall', arr: 'sup-arr' }[k] || '') + '">' + cuerpo() + '</div>' : '') + '</div>';
  const filaPieza = (p) => btn('suppieza:' + p.id, punto(p.estado) + '<span class="copy"><b>' + esc(p.nombre) + '</b><small>' + esc(p.resumen || p.leido || '') + '</small></span><span class="sup-vh">' + E[p.estado][0] + '</span>' + icon('right', 15, 'trail'), 'sup-pz');
  function loQueFalla(P) {
    const f = P.filter((p) => p.estado === 'falla'), a = P.filter((p) => p.estado === 'atencion'), s = P.filter((p) => p.estado === 'no_evaluado'), resto = a.concat(s);
    const tit = f.length ? 'Lo que falla' : retraso() ? 'Sin comprobar' : a.length ? 'Nada falla' : s.length ? 'Nada falla de lo comprobado' : 'Todo bien';
    return '<section class="card sup-hay"><div class="line sectionhead"><h2>' + tit + '</h2></div>' + (f.map(filaPieza).join('') || '<p class="sup-nada">' + (retraso() ? 'El supervisor no ha pasado a su hora: lo último que se sabe puede estar viejo.' : 'Ninguna pieza ha fallado en la última pasada.') + '</p>') +
      (resto.length ? btn('supver', '<span class="copy"><b>' + [a.length ? num(a.length, 'pide atención', 'piden atención') : '', s.length ? num(s.length, 'sin evaluar', 'sin evaluar') : ''].filter(Boolean).join(' y ') + '</b><small>' + esc(resto.map((p) => p.nombre).join(', ')) + '</small></span>' + icon('right', 16), 'sup-abre') : '') + '</section>';
  }
  function decision(x) {
    const hecha = x.estado !== 'pendiente';
    if (hecha) return '<article class="sup-dec sup-hecha"><h3>' + esc(x.pregunta) + '</h3><p class="sup-elegida">' + icon('check', 18) + '<span><b>' + esc((x.opciones[x.eleccion] || {}).t || '') + '</b><small>' + (x.estado === 'aplicada' ? 'Aplicada' + (x.resultado ? '. ' + esc(x.resultado) : '') : 'Decidido ' + esc(cuando(x.decidida_at)) + '. Se aplica en la próxima pasada.') + '</small></span>' + (x.estado === 'decidida' ? btn('supcambia:' + x.id, 'Cambiar', 'textbtn') : '') + '</p></article>';
    const rec = x.opciones[x.recomendada];
    if (!T.ab['d' + x.id]) return '<article class="sup-dec sup-cerrada">' + abre('d' + x.id, '', x.pregunta, rec ? 'Recomendado: ' + rec.t : 'Toca para ver las opciones') + '</article>';
    return '<article class="sup-dec"><h3>' + esc(x.pregunta) + '</h3>' + (x.contexto ? '<p>' + parr(x.contexto) + '</p>' : '') + '<div class="sup-ops">' + (x.vale_aqui ? x.opciones.map((o, i) => btn('supdec:' + x.id + ':' + i, '<b>' + esc(o.t) + (i === x.recomendada ? '<em>Recomendada</em>' : '') + '</b><small>' + esc(o.c) + '</small>', 'sup-op' + (i === x.recomendada ? ' sup-rec' : ''))).join('')
      : x.opciones.map((o, i) => '<div class="sup-op sup-lee"><b>' + esc(o.t) + (i === x.recomendada ? '<em>Recomendada</em>' : '') + '</b><small>' + esc(o.c) + '</small></div>').join('')) + '</div>' +
      '<div class="sup-pie">' + (x.vale_aqui ? (x.porque ? '<span>' + esc(x.porque) + '</span>' : '<span></span>') : '<span>Esta se aprueba en su hilo.</span>') + enlace(x.hilo_url, x.vale_aqui ? 'Ver el hilo' : 'Decidir en el hilo', x.vale_aqui ? 'textbtn' : 'primary') + '</div>' + btn('supabre:d' + x.id, 'Plegar', 'textbtn sup-pleg') + '</article>';
  }
  function ordenes() {
    const M = T.d.mensajes.slice(-4), ej = ['Revisa el Informe Diario de hoy', '¿Qué has arreglado esta semana?', '¿Por qué falla esto?'], p = T.d.pasada;
    return (M.length ? '<div class="sup-msgs">' + M.map((m) => '<p class="sup-yo">' + parr((m.hallazgo ? m.hallazgo + ' · ' : '') + m.texto) + '</p>' + (m.respuesta ? '<p class="sup-el">' + parr(m.respuesta) + '</p>' : '<p class="sup-esp">' + icon('clock', 14) + 'Recibida. La atiende ' + (p && !retraso() ? cuando(p.proxima_at) : 'en la próxima pasada') + '.</p>')).join('') + '</div>' : '') +
      '<textarea id="supTxt" rows="2" maxlength="1000" aria-label="Orden o pregunta para el supervisor" placeholder="Escribe una orden o una pregunta">' + esc(T.texto) + '</textarea>' + (M.length ? '' : '<div class="sup-ej">' + ej.map((t, i) => btn('supej:' + i, esc(t), 'sup-chip')).join('') + '</div>') +
      '<div class="sup-pie">' + enlace(p && p.hilo_url, 'Hablar ahora mismo') + btn('supenvia', 'Enviar', 'primary') + '</div>';
  }
  function estado(P) {
    const f = T.filtro, c = (e) => P.filter((p) => p.estado === e).length, seg = (k, t, n) => '<button type="button" id="supf-' + k + '" class="sup-chip' + (f === k ? ' sup-on' : '') + '" aria-pressed="' + (f === k) + '" data-v6a="supfiltro:' + k + '">' + (k === 'todo' ? '' : punto(k)) + esc(t) + ' <b>' + n + '</b></button>';
    return '<div class="sup-seg">' + seg('todo', 'Todo', P.length) + ORD.filter(c).map((e) => seg(e, E[e][0], c(e))).join('') + '</div><div class="sup-cols">' +
      Object.keys(GR).map((g) => { const L = P.filter((p) => p.grupo === g && (f === 'todo' || p.estado === f)); return L.length ? '<div><h3>' + GR[g] + '</h3>' + L.map(filaPieza).join('') + '</div>' : ''; }).join('') + '</div>';
  }
  function dia() {
    const p = T.d.pasada, L = (p && p.dia) || []; if (!L.length) return '';
    return '<div class="sup-dia" tabindex="0" role="group" aria-label="Lo que ha ido saliendo, por horas">' + L.map((x) => btn('suppieza:' + x.p, '<b>' + esc(x.h) + '</b>' + punto(x.e) + '<small>' + esc(x.n) + '</small>', 'sup-hito', x.h + ' ' + x.n + ', ' + E[x.e][0])).join('') + '</div>';
  }
  function abiertos() {
    const PESO = { abierto: 0, espera_decision: 1, en_arreglo: 2, por_verificar: 3 }, G = { alta: 0, media: 1, baja: 2 }, L = T.d.hallazgos.filter((h) => h.estado !== 'cerrado').sort((a, b) => PESO[a.estado] - PESO[b.estado] || G[a.gravedad] - G[b.gravedad] || dias(b.detectado) - dias(a.detectado));
    return (L.map((h) => { const n = dias(h.detectado), solo = !h.responsable, viejo = solo && n > 7;
      return btn('suphall:' + h.id, '<span class="sup-edad' + (viejo ? ' sup-viejo' : '') + '"><b>' + Math.max(0, n) + '</b><small>' + (n === 1 ? 'día' : 'días') + '</small></span><span class="copy"><b>' + esc(h.titulo) + '</b><small>' + esc(h.pieza) + ' · ' + (solo ? '<strong class="sup-solo">sin responsable</strong>' : esc(h.responsable)) + '</small></span>' + badge(EST[h.estado][0], EST[h.estado][1]) + icon('right', 16, 'trail'), 'sup-fila'); }).join('') || '<p class="sup-nada">' + icon('check', 22) + 'No hay hallazgos abiertos.</p>');
  }
  function arreglos() {
    const A = T.d.hallazgos.filter((h) => h.aplicado_at).sort((a, b) => Date.parse(b.aplicado_at) - Date.parse(a.aplicado_at)), S = A.filter((h) => h.autorizado === 'supervisor'), C = A.filter((h) => h.autorizado !== 'supervisor'), L = T.sin ? S : C;
    const tab = (on, a, t, n) => '<button type="button" id="' + a + '" class="sup-chip' + (on ? ' sup-on' : '') + '" aria-pressed="' + on + '" data-v6a="' + a + '">' + t + ' <b>' + n + '</b></button>';
    return '<div class="sup-seg">' + tab(T.sin, 'supsin', 'Sin preguntarte', S.length) + tab(!T.sin, 'supcon', 'Con tu visto bueno', C.length) + '</div>' +
      (L.map((h) => btn('suphall:' + h.id, '<span class="iconbox ' + (h.verificado_at ? 'green' : 'violet') + '">' + icon(h.verificado_at ? 'check' : 'clock', 21) + '</span><span class="copy"><b>' + esc(h.pieza) + '</b><small>' + esc(cuando(h.aplicado_at).replace(/^./, (c) => c.toUpperCase())) + ' · ' + (h.verificado_at ? 'comprobado en real' : 'se comprueba el ' + dm(h.verificar_el || h.aplicado_at)) + '</small></span>' + icon('right', 16, 'trail'), 'sup-fila')).join('') ||
      '<p class="sup-nada">' + (T.sin ? 'Todavía nada. Cuando arregle algo por su cuenta aparecerá aquí, con un botón para volver atrás.' : 'Nada en los últimos 30 días.') + '</p>');
  }
  function pagina() {
    if (!T.d) return '<div class="sup"><section class="card sup-nada">' + (T.error ? icon('info', 24) + '<b>No disponible</b><span>' + esc(T.error) + '</span>' + btn('supleer', 'Volver a intentarlo', 'secondary') : 'Cargando…') + '</section></div>';
    const P = piezas(), Q = T.d.decisiones.slice().sort((a, b) => (a.estado === 'pendiente' ? 0 : 1) - (b.estado === 'pendiente' ? 0 : 1));
    const H = T.d.hallazgos, ab = H.filter((h) => h.estado !== 'cerrado'), abiertosN = ab.length, viejos = ab.filter((h) => !h.responsable && dias(h.detectado) > 7).length, arreglosN = H.filter((h) => h.aplicado_at).length, pasada = T.d.pasada, esperan = T.d.mensajes.slice(-4).filter((m) => !m.respuesta).length;
    return '<div class="sup">' + (T.error ? '<p class="sup-aviso">' + icon('info', 17) + 'Sin conexión. Es lo leído a las ' + hm(T.at) + '.</p>' : '') + cabecera(P) +
      '<div class="sup-dos">' + loQueFalla(P) + '<section class="card sup-decs"><div class="line sectionhead"><div class="row"><h2>Esperan tu decisión</h2><span class="num">' + pend().length + '</span></div></div>' + (Q.map(decision).join('') || '<p class="sup-nada">' + icon('check', 22) + 'Nada espera tu decisión.</p>') + '</section></div><section class="card sup-mas">' + pliega('ord', 'requests', 'Dale una orden', esperan ? num(esperan, 'orden sin atender todavía', 'órdenes sin atender todavía') : 'Una orden o una pregunta para el supervisor', ordenes) +
      pliega('est', 'eye', 'Cómo está todo', P.filter((p) => p.estado === 'bien').length + ' de ' + P.length + ' bien', () => estado(P)) + pliega('hal', 'alert', 'Hallazgos abiertos', abiertosN ? num(abiertosN, 'abierto', 'abiertos') + (viejos ? ', ' + num(viejos, 'lleva', 'llevan') + ' más de 7 días sin responsable' : '') : 'Ninguno', abiertos) +
      (pasada && (pasada.dia || []).length ? pliega('jor', 'agenda', dias(ymd(pasada.at)) === 0 ? 'La jornada de hoy' : 'La jornada del ' + dm(ymd(pasada.at)), 'Lo que ha ido saliendo, por horas', dia) : '') + pliega('arr', 'check', 'Arreglado', arreglosN ? num(arreglosN, 'arreglo', 'arreglos') + ' en los últimos 30 días' : 'Nada en los últimos 30 días', arreglos) + '</section></div>';
  }

  // ---------- fichas ----------
  const dato = (t, v) => v ? '<div class="datarow"><span>' + esc(t) + '</span><b>' + esc(v) + '</b></div>' : '';
  function fichaPieza(id) {
    const p = piezas().find((x) => x.id === id); if (!p) return; const L = (p.hallazgos || []).map(hall).filter(Boolean);
    panel(p.nombre, '<div class="sup-cab"><span class="sup-pill sup-' + p.estado + '">' + icon(E[p.estado][1], 16) + E[p.estado][0] + '</span><h2>' + esc(p.resumen) + '</h2></div>' + (p.parado ? '<div class="tint">El dato no se ha actualizado en su horario. Lo ha detectado la pantalla, sin esperar al supervisor.</div>' : '') + (p.detalle ? '<p class="sup-txt">' + parr(p.detalle) + '</p>' : '') +
      '<div>' + dato('Comprobado', p.comprobado_at ? cuando(p.comprobado_at) : 'Nunca') + dato('Dato', p.leido ? p.leido.replace('Último dato ', '') : '') + '</div>' + (L.length ? '<div><h3>Hallazgos</h3>' + L.map((h) => btn('suphall:' + h.id, '<span class="copy"><b>' + esc(h.titulo) + '</b><small>' + EST[h.estado][0] + '</small></span>' + icon('right', 16, 'trail'), 'sup-fila')).join('') + '</div>' : '') +
      btn('suppide:' + p.id, 'Pedir que lo revise', 'secondary'));
  }
  function fichaHall(id) {
    const h = hall(id); if (!h) return; const pedido = T.d.mensajes.some((m) => m.tipo === 'volver_atras' && m.hallazgo === id && !m.respondida_at);
    panel(h.id + ' · ' + h.pieza, '<div class="sup-cab">' + badge(EST[h.estado][0], EST[h.estado][1]) + '<h2>' + esc(h.titulo) + '</h2></div><p class="sup-txt">' + parr(h.detalle) + '</p><div>' + dato('Detectado', dm(h.detectado) + ' · ' + hace(dias(h.detectado))) + dato('Responsable', h.responsable || 'Sin responsable') + dato('Evidencia', h.evidencia) + '</div>' +
      (h.aplicado_at ? '<div><h3>El arreglo</h3>' + dato('Publicado', cuando(h.aplicado_at)) + dato('Autorizado por', h.autorizado === 'supervisor' ? 'El supervisor, sin preguntar' : 'Ti') + dato('Versión', h.version_activa) + dato('Versión anterior', h.marcha_atras) + dato('Prueba', h.prueba) + dato('Comprobado en real', h.verificado_at ? cuando(h.verificado_at) : 'Pendiente, el ' + dm(h.verificar_el || h.aplicado_at)) + '</div>' : '') +
      (h.aplicado_at && h.marcha_atras ? pedido ? '<div class="tint">Has pedido volver a la versión anterior. Se hace en la próxima pasada.</div>' : btn('supatras:' + h.id, 'Volver a la versión anterior', 'secondary') : '') + enlace(h.hilo_url, 'Abrir el hilo'));
  }
  function confirmar(x, i) {
    const o = x.opciones[i]; T.nota = '';
    panel('Tu decisión', '<div class="sup-cab"><h2>' + esc(o.t) + '</h2></div><p class="sup-txt">' + esc(o.c) + '</p><label>Algo que añadir (opcional)<textarea id="supNota" rows="3" maxlength="500"></textarea></label>' + btn('supok:' + x.id + ':' + i, 'Confirmar', 'primary') + '<small>Se aplica en la próxima pasada. Hasta entonces puedes cambiarla.</small>');
  }

  // ---------- lectura y escritura ----------
  const pinta = () => { if (W.V.page === 'super') W.render(true); };
  const recibe = (d) => { if (!d || !Array.isArray(d.piezas)) throw new Error('Respuesta incompleta'); const n = pend().length; T.d = d; T.at = Date.now(); T.error = ''; desfase = Date.parse(d.ahora) - Date.now(); if (Math.abs(desfase) < 6e4) desfase = 0; window.DPSUP.pendientes = pend().length; if (n !== pend().length) window.dispatchEvent(new Event('pet-cuenta')); };
  const legible = (e) => { const m = String((e && e.message) || ''); return /sup_|schema cache|does not exist/i.test(m) ? 'El registro del supervisor aún no está instalado.' : /permiso/i.test(m) ? 'Esta cuenta no tiene acceso.' : 'No se ha podido leer el registro.'; };
  async function leer() { if (T.ocupado || !app || app.hidden) return; T.ocupado = true; try { const r = await D.sb.rpc('sup_leer'); if (r.error) throw r.error; recibe(r.data); } catch (e) { T.error = legible(e); } finally { T.ocupado = false; pinta(); } }
  async function escribe(fn, arg, ok) {
    if (T.ocupado) { toast('Un momento, se está leyendo'); return false; } T.ocupado = true; let bien = false;
    try { const r = await D.sb.rpc(fn, arg); if (r.error) throw r.error; recibe(r.data); bien = true; } catch (e) { toast(/^(Esa|Esta|Ya|Ese|Hay|Opción)/.test((e && e.message) || '') ? e.message : 'No se ha guardado. Inténtalo otra vez.'); } finally { T.ocupado = false; }
    if (bien) { close(); toast(ok); } pinta(); return bien;
  }
  function act(action) {
    const [a, b, c] = action.split(':'), dec = (id) => T.d.decisiones.find((x) => String(x.id) === id);
    switch (a) {
      case 'supleer': T.error = ''; pinta(); return leer();
      case 'supabre': { T.ab[b] = !T.ab[b]; pinta(); const x = document.getElementById('supab-' + b); if (x) x.focus({ preventScroll: true }); return undefined; }
      case 'supver': { T.ab.est = true; T.filtro = 'todo'; pinta(); const x = document.getElementById('supab-est'); if (x) { x.scrollIntoView({ block: 'start' }); x.focus({ preventScroll: true }); } return undefined; }
      case 'supfiltro': T.filtro = T.filtro === b ? 'todo' : b; return pinta();
      case 'supsin': T.sin = true; return pinta();
      case 'supcon': T.sin = false; return pinta();
      case 'suppieza': return fichaPieza(b);
      case 'suphall': return fichaHall(b);
      case 'supdec': return confirmar(dec(b), +c);
      case 'supok': return escribe('sup_decidir', { p_id: +b, p_opcion: +c, p_nota: T.nota || null }, 'Decisión guardada');
      case 'supcambia': return escribe('sup_decidir', { p_id: +b, p_opcion: null, p_nota: null }, 'Vuelve a estar pendiente');
      case 'supatras': return escribe('sup_ordenar', { p_texto: 'Volver a la versión anterior', p_tipo: 'volver_atras', p_hallazgo: b }, 'Pedido. Se hace en la próxima pasada');
      case 'suppide': { const p = piezas().find((x) => x.id === b); return escribe('sup_ordenar', { p_texto: 'Revisa ' + p.nombre, p_tipo: 'orden', p_hallazgo: null }, 'Orden enviada'); }
      case 'supej': { T.texto = ['Revisa el Informe Diario de hoy', '¿Qué has arreglado esta semana?', '¿Por qué falla '][+b]; pinta(); const t = document.getElementById('supTxt'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } return undefined; }
      case 'supenvia': { const t = T.texto.trim(); if (t.length < 2) { const x = document.getElementById('supTxt'); if (x) x.focus(); return undefined; } return escribe('sup_ordenar', { p_texto: t, p_tipo: 'orden', p_hallazgo: null }, 'Orden enviada').then((ok) => { if (ok) { T.texto = ''; pinta(); } }); }
      default: return undefined;
    }
  }
  document.addEventListener('input', (e) => { if (e.target.id === 'supTxt') T.texto = e.target.value; else if (e.target.id === 'supNota') T.nota = e.target.value; });
  window.DPSUP = { VERSION: '1.1.0', pendientes: 0, pagina, act, leer, T };
  // Una lectura al entrar en Despacho (para el número del menú), otra al abrir la pantalla y cada dos minutos mientras esté a la vista.
  const entra = () => { if (app && !app.hidden) leer(); else { T.d = null; T.texto = ''; window.DPSUP.pendientes = 0; } };
  if (app) new MutationObserver(entra).observe(app, { attributes: true, attributeFilter: ['hidden'] });
  setInterval(() => { if (!document.hidden && W.V.page === 'super') leer(); }, 120000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && W.V.page === 'super' && Date.now() - T.at > 60000) leer(); });
  entra();
})();
