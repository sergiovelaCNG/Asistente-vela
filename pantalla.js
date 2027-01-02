/* Smart Panel de la oficina 1.6.2 (02/01/2027). Lee cada 5 minutos solo totales, con una clave propia de esta pantalla que Dirección autoriza y puede retirar.
   No usa la sesión de Despacho, ni n8n, ni IA. Dentro de panel-ajustes.html (?vista=1) no lee nada: recibe los datos de esa página. */
(function () {
  'use strict';
  var URLB = 'https://ykflueekyeqprolrblap.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_6EfiKCg6WZHftOYPKt24zA_wCpRDjBZ';
  var TZ = 'Europe/Madrid', KC = 'cng-panel-clave', KD = 'cng-panel-datos', CADA = 5 * 60000;
  var vista = window.parent !== window && new URLSearchParams(location.search).get('vista') === '1';
  if (window.parent !== window && !vista) { document.body.textContent = 'Abra la pantalla en su propia página.'; return; }
  var P = null, desfase = 0, leido = 0, sinRed = false, s = 6, giro = 0, enlazando = false, reloj;
  var $ = function (i) { return document.getElementById(i); };
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], NUM = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'];
  var UN = [['gf', 'Green fees'], ['es', 'Escuela'], ['fi', 'Fitting'], ['se', 'Servicios'], ['ti', 'Tienda'], ['go', 'Gourmet'], ['ot', 'Otros']];
  var FAM = { 'GREEN FEES': 'Green fees', SERVICIOS: 'Servicios', 'TIENDA NUEVA': 'la Tienda', GOURMET: 'Gourmet', ESCUELA: 'la Escuela' };
  // Orden de paso. La pantalla 7 sale de la rotación cuando ninguno de sus datos tiene menos de ocho días.
  var SEC = [['Hoy', [6, 2]], ['Ventas', [1, 3, 14, 17, 12, 5, 15]], ['Campo', [4, 10, 7]], ['Clientes', [13, 16, 11]]];
  function seccion() { return SEC.filter(function (e) { return e[1].indexOf(s) >= 0; })[0] || SEC[0]; }
  function orden() { var c = P && (P.fuentes || []).some(function (f) { return f.fecha && dif(P.hoy, f.fecha) < 8; }); return SEC.reduce(function (a, e) { return a.concat(e[1]); }, []).filter(function (k) { return k !== 7 || c; }); }
  function sig(n) { var o = orden(), i = o.indexOf(s); return o[(i + n + o.length) % o.length]; }
  // El parte llega en mayúsculas.
  function frase(t) { t = String(t || '').trim(); return t && t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\. )(.)/g, function (m, a, b) { return a + b.toUpperCase(); }) : t; }
  var IC = { ok: '<circle cx="12" cy="12" r="10"/>', warn: '<path d="M12 2 23 21H1z"/>', bad: '<path d="M1 4h22L12 22z"/>', none: '<path d="M2 10h20v4H2z"/>' };
  var ND = '<span class="ni">NO INFO</span>';

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function nf(n) { return (n < 0 ? '−' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function eu(n) { return nf(n) + ' €'; }
  function pc(n) { return nf(n) + '\u00a0%'; }
  function hay(v) { return v !== null && v !== undefined && v !== ''; }
  function tag(c, t) { return '<span class="s ' + c + '"><svg viewBox="0 0 24 24">' + IC[c] + '</svg><span>' + t + '</span></span>'; }
  function dia(f) { var p = f.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); }
  function corta(f) { var d = dia(f); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); }
  function texto(f) { var d = dia(f); return d.getUTCDate() + ' de ' + MES[d.getUTCMonth()]; }
  function dif(a, b) { return Math.round((dia(a) - dia(b)) / 86400000); }
  function ahora() { return new Date(Date.now() + desfase); }
  function hm(d) { return d.toLocaleTimeString('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }); }
  function hoy() { return ahora().toLocaleDateString('en-CA', { timeZone: TZ }); }
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  // Los nombres del calendario llegan en mayúsculas y con abreviaturas internas.
  function nombre(t) {
    t = String(t || '').replace(/^[FP]\s+/, '').trim();
    if (t !== t.toUpperCase() || t.length < 6) return t;
    var m = ' de del la las el los y e por en a '.split(' ');
    return mayus(t.toLowerCase().replace(/\bcto\b\.?/g, 'campeonato').replace(/\b(\d) cat\b\.?/g, '$1.ª categoría').replace(/\bamater\b/g, 'amateur')
      .split(' ').map(function (w) { return m.indexOf(w) >= 0 ? w : mayus(w); }).join(' ')).replace(/Categoría/g, 'categoría');
  }

  // El objetivo se reparte por igual entre los días del mes. Con menos de cinco días de ventas no se juzga el ritmo.
  function estado(v, t, d, n) {
    if (!t || !hay(v)) return ['none', hay(v) ? 'Sin objetivo' : 'NO INFO', 0];
    if (v >= t) return ['ok', 'Cumplido', v / t * 100];
    if (d < 5) return ['none', 'Aún es pronto', 0];
    var r = v / (t * d / n) * 100;
    return r >= 100 ? ['ok', 'En ritmo', r] : r >= 90 ? ['warn', 'Cerca del ritmo', r] : ['bad', 'Por debajo', r];
  }
  function barras(id, datos, ancho, alto, txt) {
    if (!datos.length) { $(id).innerHTML = ''; return; }
    var mx = Math.max.apply(null, datos.map(function (a) { return a.v; })) || 1, paso = ancho / datos.length, w = paso * .62;
    $(id).innerHTML = '<svg viewBox="0 0 ' + ancho + ' ' + alto + '" preserveAspectRatio="xMinYMax meet" role="img" aria-label="' + txt + '">' + datos.map(function (a, i) {
      var h = Math.max(2, a.v / mx * (alto - 90)), x = i * paso, y = alto - 42 - h;
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="var(--' + (a.on ? 'data' : 'soft') + ')"/>' +
        (a.t ? '<text class="v" x="' + (x + w / 2) + '" y="' + (y - 12) + '" text-anchor="middle">' + a.t + '</text>' : '') +
        (a.e ? '<text x="' + (x + w / 2) + '" y="' + (alto - 6) + '" text-anchor="middle">' + a.e + '</text>' : '');
    }).join('') + '</svg>';
  }
  function linea(ac, ds, T, n) {
    var W = 1190, H = 300, Pw = W - 150, q = H - 50, B = 40, mx = Math.max(T, Math.max.apply(null, ac), 1) * 1.02, D = ds[ds.length - 1];
    var x = function (d) { return (d - 1) / (n - 1) * Pw; }, y = function (v) { return 10 + q - v / mx * q; };
    var m = MES[dia(P.ref).getUTCMonth()].slice(0, 3), marcas = [[1, '1 ' + m, 'start'], [8, '8', 'middle'], [15, '15', 'middle'], [22, '22', 'middle'], [n, String(n), 'end']];
    var g = '<line x1="0" x2="' + Pw + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--line)" stroke-width="2"/>' + marcas.map(function (a) { return '<text x="' + x(a[0]) + '" y="' + (H - 2) + '" text-anchor="' + a[2] + '">' + a[1] + '</text>'; }).join('');
    if (T) g += '<line x1="0" y1="' + y(T / n) + '" x2="' + Pw + '" y2="' + y(T) + '" stroke="var(--soft)" stroke-width="3"/><text x="' + (Pw + 18) + '" y="' + (y(T) + 9) + '">Objetivo</text>';
    g += '<polyline points="' + ac.map(function (v, i) { return x(ds[i]) + ',' + y(v); }).join(' ') + '" fill="none" stroke="var(--data)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + x(D) + '" cy="' + y(ac[ac.length - 1]) + '" r="11" fill="var(--data)" stroke="var(--st)" stroke-width="5"/>';
    $('ch').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Ventas acumuladas del mes frente al objetivo">' + g + '</svg>';
  }

  function pinta() {
    if (!P) return;
    var a = P.ajustes, V = a.visitas, o = P.obj || {}, T = +o.to || 0, S = P.serie || [], n = P.dias_mes || 30, D = P.ref ? dia(P.ref).getUTCDate() : 0, h = P.hoy;
    var mes = P.ref ? MES[dia(P.ref).getUTCMonth()] : '', cerrado = D === n, vivo = P.vivo || {}, tot = null, ac = [], med, bajo, alto, mx;
    document.documentElement.classList.toggle('osc', !!a.oscuro);
    $('esc').src = 'img/panel-escudo-' + (a.oscuro ? 'oscuro' : 'claro') + '.png';
    if (S.length) { tot = 0; S.forEach(function (e) { tot += +e.v; ac.push(tot); }); mx = Math.max.apply(null, S.map(function (e) { return +e.v; })); }
    if (hay(tot) && hay(P.tot)) tot = +P.tot;
    var iva = String(P.version || '') >= '1.5' ? 'sin IVA' : 'con IVA', em = estado(tot, T, D, n), va = T && hay(tot) ? tot / T * 100 : null;
    // Sin objetivo se compara con el mes anterior completo.
    var pv = P.prev, ma = pv ? MES[dia(pv.mes).getUTCMonth()] : '', vp = va === null && pv && hay(tot) ? pv.pct : null;

    // 1. El mes
    $('h1').textContent = !hay(tot) ? 'Ventas del mes' : va === null ? mayus(mes) + (cerrado ? ', mes cerrado' : ', hasta hoy') : va >= 100 ? 'Objetivo de ' + mes + ' cumplido' : cerrado ? mayus(mes) + ' se quedó por debajo' : D < 5 ? mayus(mes) + ' acaba de empezar' : em[0] === 'ok' ? 'El mes va al ritmo' : em[0] === 'warn' ? 'El mes va casi al ritmo' : 'El mes va por debajo del ritmo';
    $('hero').innerHTML = !hay(tot) ? ND : V ? pc(tot) : eu(tot);
    $('heroS').innerHTML = !hay(tot) ? (V ? 'Sin objetivo de ventas para este mes' : 'Todavía no han llegado las ventas') : V ? (vp === null ? 'del objetivo de ' + mes : 'de lo vendido en todo ' + ma) : va === null ? 'Vendido en ' + mes + ', ' + iva + (vp === null ? '. Aún no hay objetivo' : '. El <b>' + pc(vp) + '</b> de todo ' + ma) : '<b>' + pc(va) + '</b> del objetivo de ' + mes + '. Ventas ' + iva;
    if (S.length) linea(ac, S.map(function (e) { return e.d; }), T && !V ? T : V && vp === null ? 100 : 0, n); else $('ch').innerHTML = '';
    // Cierre previsto: lo vendido, lo de hoy si ya supera a un día normal y el resto a la media; la cifra baja no cuenta el mejor día. Con menos de cinco días no se da.
    med = hay(tot) && D >= 5 && !cerrado;
    if (med) { var vh = dif(h, P.ref) === 1 ? +(V ? vivo.hoy_pc : vivo.ventas_hoy) || 0 : 0, m1 = tot / D, m2 = (tot - mx) / (D - 1), q1 = n - D - 1; alto = tot + Math.max(vh, m1) + m1 * q1; bajo = tot + Math.max(vh, m2) + m2 * q1; }
    var mil = function (v) { return nf(Math.round(v / 1000) * 1000); };
    $('f3').innerHTML = [cerrado ? ['Mes cerrado', texto(P.ref)] : ['Cierre previsto', !med ? ND : V ? (nf(bajo) === nf(alto) ? '' : nf(bajo) + ' a ') + pc(alto) + (vp === null ? '' : ' de ' + ma) : (mil(bajo) === mil(alto) ? '' : mil(bajo) + ' a ') + mil(alto) + ' €']].concat(V ? [] : [['Vendido hoy', hay(vivo.ventas_hoy) ? eu(vivo.ventas_hoy) : ND, vivo.hoy_de ? eu(vivo.hoy_de.v) + ' son de ' + esc(FAM[vivo.hoy_de.u] || mayus(String(vivo.hoy_de.u).toLowerCase())) : '']]).concat(V || !hay(P.bruto) ? [] : [['Con IVA', eu(P.bruto)]])
      .map(function (e) { return '<div><span>' + e[0] + '</span><b>' + e[1] + '</b>' + (e[2] ? '<small>' + e[2] + '</small>' : '') + '</div>'; }).join('');

    // 2. El club de un vistazo
    var r = P.r7 || [], ult = r[r.length - 1], ant = ult && r.filter(function (e) { return dif(ult.f, e.f) === 7; })[0], cam = ult && ant && +ant.v > 0 ? (ult.v / ant.v - 1) * 100 : null;
    var sg = cam === null ? '' : (Math.round(cam) > 0 ? '+' : '') + pc(cam), c = P.campo, abierto = c && c.fecha === h && c.estado ? /abiert/i.test(c.estado) : null, cl = P.clientes && +P.clientes.n > 0 ? P.clientes : null, q = cl ? cl.ok / cl.n * 100 : null;
    var C = [
      ['Ventas', va === null ? (vp === null ? '' : pc(vp)) : pc(va), va === null ? (vp === null ? 'del objetivo del mes' : 'de lo vendido en todo ' + ma + ', con el ' + pc(D / n * 100) + ' del mes ya pasado') : 'del objetivo, con el ' + pc(D / n * 100) + ' del mes ya pasado', va === null ? 'none' : em[0], va === null ? (hay(tot) ? 'Sin objetivo' : '') : em[1]],
      ['Próximos 7 días', sg, 'de importe reservado frente a hace una semana', cam === null ? 'none' : cam >= 0 ? 'ok' : cam >= -15 ? 'warn' : 'bad', cam === null ? '' : cam >= 0 ? 'Sube' : cam >= -15 ? 'Baja algo' : 'Baja'],
      ['Campo', abierto === null ? '' : abierto ? 'Abierto' : 'Cerrado', abierto === null ? 'Aún no ha llegado el parte de hoy' : [hay(c.bandera) ? 'bandera en posición ' + esc(String(c.bandera).toLowerCase()) : '', hay(c.green) ? 'green a ' + esc(c.green) : ''].filter(Boolean).join(' y ') || 'según el parte de hoy', abierto === null ? 'none' : abierto ? 'ok' : 'bad', abierto === null ? '' : abierto ? 'Bien' : 'Cerrado'],
      ['Clientes', q === null ? '' : pc(q), cl && cl.dias ? 'contestados en 24 horas: ' + nf(cl.ok) + ' de ' + nf(cl.n) + ' en los últimos 7 días' : 'contestados en 24 horas', q === null ? 'none' : q >= 90 ? 'ok' : q >= 75 ? 'warn' : 'bad', q === null ? '' : q >= 90 ? 'Bien' : q >= 75 ? 'Cerca del 90 %' : 'Por debajo']];
    var jg = P.jug; C.splice(2, 0, ['Jugadores', jg ? nf(jg.n) : '', jg ? 'con reserva en ' + mes + ', ' + nf(jg.media) + ' al día de media' : 'con reserva en el mes', 'none', '']);
    var mal = C.filter(function (e) { return e[3] === 'warn' || e[3] === 'bad'; }).length, con = C.filter(function (e) { return e[3] !== 'none'; }).length;
    $('h2').textContent = !con ? 'El club de un vistazo' : !mal ? (con === 4 ? 'El club va bien en todo' : 'El club va bien') : mal === 1 ? 'El club va bien, con un punto que mirar' : 'El club tiene ' + NUM[mal].toLowerCase() + ' puntos que mirar';
    $('club').innerHTML = C.map(function (e) { return '<tr><td>' + e[0] + '</td><td class="' + (e[1] ? '' : 'ni') + '">' + (e[1] || 'NO INFO') + '</td><td>' + e[2] + '</td><td>' + (e[4] ? tag(e[3], e[4]) : '') + '</td></tr>'; }).join('');

    // 3. Unidades. Con visitas las cifras ya llegan como porcentaje del objetivo.
    var U = P.unidades || {}, E = UN.map(function (u) { var v = hay(U[u[0]]) ? +U[u[0]] : P.unidades && !V ? 0 : null, t = +o[u[0]] || 0; return { n: u[1], v: v, t: t, e: estado(v, t, D, n) }; });
    var lo = E.filter(function (e) { return e.e[0] === 'bad'; }), ob = E.some(function (e) { return e.t && hay(e.v); }), pu = (pv && pv.uni) || {}, cp = !ob && !!pv;
    if (!hay(U.ot)) E.pop();
    var UB = P.uni_b || {};
    E.forEach(function (e, i) { var k = UN[i][0]; e.c = !V && hay(UB[k]) && Math.abs(UB[k] - U[k]) > 50 ? +UB[k] : null; e.p = !e.t && hay(pu[UN[i][0]]) ? +pu[UN[i][0]] : null; if (e.p !== null) e.e = ['none', e.p >= 200 ? nf(Math.floor(e.p / 100)) + ' veces ' + ma : e.p > 100 ? 'Ya supera ' + ma : pc(e.p) + ' de ' + ma]; });
    $('h3').textContent = !ob || D < 5 ? 'Ventas por unidad' : !lo.length ? 'Las unidades van bien' : lo.length === 1 ? lo[0].n + ' va por debajo del ritmo' : NUM[lo.length] + ' unidades van por debajo del ritmo';
    $('u3').textContent = (P.parte ? 'Parte de las ventas de ' : 'Vendido en ') + (mes || 'el mes') + (V ? '' : ', ' + iva + (hay(P.tot) ? '. En total, ' + eu(P.tot) : '')) + (cp ? '. La barra compara con todo ' + ma + '; la marca señala el día de hoy' : ob ? '. La marca señala dónde habría que ir hoy' : '');
    $('units').innerHTML = E.map(function (e) { return '<tr><td>' + e.n + (e.c === null || e.c === undefined ? '' : '<small>' + eu(e.c) + ' con IVA</small>') + '</td><td>' + (!hay(e.v) ? '–' : V ? pc(e.v) : eu(e.v)) + '</td><td>' + ((e.t && hay(e.v)) || e.p !== null ? '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, e.p !== null ? e.p : e.v / e.t * 100)) + '%"></i><u style="left:' + D / n * 100 + '%"></u></div>' : '') + '</td><td>' + tag(e.e[0], e.e[1]) + '</td></tr>'; }).join('');

    // 4. Ocupación de los próximos días
    var jj = P.juegan || {}, jm = jj.mes, ja = jj.ant;
    var tarde = h === hoy() && hm(ahora()) >= '13:30', Y = (P.dias || []).filter(function (e) { return e.f > h || (e.f === h && !tarde); }).slice(0, 6), Q = Y.filter(function (e) { return hay(e.libres); });
    // Ocupación: jugadores entre plazas a la venta. Hoy, con las plazas de primera hora, porque las salidas pasadas ya no cuentan como libres.
    Y.forEach(function (e) { var j = e.f === h && hay(vivo.cap) ? +vivo.man : e.man, t = e.f === h ? (hay(vivo.cap) ? +vivo.cap : null) : hay(e.man) && hay(e.libres) ? e.man + e.libres : null; e.oc = t ? Math.min(100, j / t * 100) : null; });
    if (Y.length && Y[0].f === h && !hay(Y[0].oc)) { Y.shift(); Q = Q.filter(function (e) { return e.f !== h; }); }
    var lib = Q.reduce(function (a, e) { return a + e.libres; }, 0), en = Y.reduce(function (a, e) { return a + (+e.eur || 0); }, 0);
    $('h4').textContent = Q.length && Q.length === Y.length ? (lib === 1 ? 'Queda una plaza libre' : lib ? 'Quedan ' + nf(lib) + ' plazas libres' : 'No quedan plazas libres') + ' hasta el ' + texto(Y[Y.length - 1].f) : 'Próximos días';
    $('u4').textContent = 'Ocupación de las salidas antes de las 13:30: jugadores con reserva sobre plazas a la venta';
    if (!Y.length) for (var j = 0; j < 6; j++) Y.push({ f: new Date(dia(h).getTime() + (j + (tarde ? 1 : 0)) * 86400000).toISOString().slice(0, 10) });
    $('dy').style.gridTemplateColumns = 'repeat(' + Y.length + ',1fr)';
    $('dy').innerHTML = Y.map(function (e) {
      var cerr = e.libres === 0 && e.n === 0, x = cerr ? 'Sin salidas' : hay(e.oc) ? pc(e.oc) : 'NO INFO', d = dia(e.f);
      return '<div><span class="n' + (hay(e.oc) && !cerr ? '' : ' ni') + '">' + x + '</span><b' + (hay(e.oc) && !cerr ? '' : ' class="no"') + '><i style="height:' + (hay(e.oc) ? e.oc : 0) + '%"></i></b><p>' + (e.f === h ? 'Hoy' : mayus(DS[d.getUTCDay()]) + ' ' + d.getUTCDate()) + '<small>' + (!hay(e.libres) || cerr ? '' : e.libres === 0 ? 'Completo' : e.libres === 1 ? '1 plaza libre' : nf(e.libres) + ' plazas libres') + '</small></p></div>'; }).join('');
    $('r4').textContent = [jm && jm.dcap >= 5 ? 'En ' + mes + ' se ha llenado el ' + pc(jm.man / jm.cap * 100) + ' de media.' : '', V || !en ? '' : 'Ya hay reservados ' + eu(en) + ' en todo el club; no todo está cobrado.', cam === null ? '' : 'A siete días vista, ' + (Math.round(cam) === 0 ? 'lo mismo' : 'un ' + pc(Math.abs(cam)) + (cam > 0 ? ' más' : ' menos')) + ' que hace una semana.'].join(' ').trim();

    // 5. Alquileres: ayer, hoy y este mes, en unidades e importe. Con visitas, solo unidades.
    var am = P.alq_mes || {}, al = P.alq || {}, aA = al.ayer || {}, aH = al.hoy || {}, KA = [['Buggies', 'buggies'], ['Carros eléctricos', 'carros_electricos'], ['Carros manuales', 'carros_manuales'], ['Sets de palos', 'sets_palos'], ['Palos sueltos', 'palos_sueltos']];
    var ta = function (z) { return z.eur ? KA.reduce(function (x, e) { return x + (+z.eur[e[1]] || 0); }, 0) : null; };
    $('h5').textContent = V || ta(am) === null ? 'Alquileres' : 'Alquileres: ' + eu(ta(am)) + ' este mes';
    $('u5').textContent = 'Unidades cobradas en caja' + (V ? '' : ' e importe. No llevan IVA') + (am.desde && am.desde.slice(8) !== '01' ? '. El mes cuenta desde el ' + texto(am.desde) : '');
    $('alq').innerHTML = KA.map(function (e) { return '<tr><td>' + e[0] + '</td>' + [aA, aH, am].map(function (z) { var u = z[e[1]], q = z.eur && z.eur[e[1]]; return '<td class="' + (hay(u) ? '' : 'ni') + '">' + (hay(u) ? nf(u) : 'NO INFO') + '</td><td class="e">' + (V || !hay(q) ? '' : eu(q)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      (V ? '' : '<tr class="to"><td>Total</td>' + [aA, aH, am].map(function (z) { return '<td></td><td class="e">' + (ta(z) === null ? '' : eu(ta(z))) + '</td>'; }).join('') + '</tr>');
    // Buggies que salen (Pace) frente a cobrados. La diferencia no prueba un impago: hay salidas gratuitas y buggies que salen dos veces.
    var pa = P.pace, dA = hay(aA.pace) && hay(aA.buggies) ? aA.pace - aA.buggies : null;
    $('bug').innerHTML = [['Buggies que salieron ayer', hay(aA.pace) ? nf(aA.pace) : null], ['Cobrados ayer', hay(aA.buggies) ? nf(aA.buggies) : null], ['Diferencia', dA === null ? null : nf(dA)]].map(function (e) { return '<div><span>' + e[0] + '</span><b class="' + (e[1] === null ? 'ni' : '') + '">' + (e[1] === null ? 'NO INFO' : e[1]) + '</b></div>'; }).join('') +
      '<p>' + (pa && pa.dias > 1 ? 'Desde el ' + texto(pa.desde) + ' han salido ' + nf(pa.salen) + ' y se han cobrado ' + nf(pa.cobran) + '. ' : '') + 'Las salidas las cuenta Pace. Hay salidas gratuitas y buggies que salen dos veces.</p>';

    // 14. Green fees ya jugados y vendidos
    var gf = P.gf || {}, gy = gf.ayer || {}, g7 = gf.s7 || {}, gp = gf.p7 || {}, gm = gf.mes || {}, gA = gf.ant || {}, jA = P.juegan && P.juegan.ant, gd2 = gf.dias || [];
    var va7 = function (x, y) { if (!hay(x) || !(+y > 0)) return ''; var q = Math.round((x / y - 1) * 100); return q === 0 ? 'igual que los 7 días anteriores' : pc(Math.abs(q)) + (q > 0 ? ' más' : ' menos') + ' que los 7 días anteriores'; };
    $('u14').textContent = 'Jugadores con reserva' + (V ? '' : ' y green fees vendidos cada día. No llevan IVA');
    $('k14').innerHTML = [[gy.f ? (dif(h, gy.f) === 1 ? 'Ayer, ' + DS[dia(gy.f).getUTCDay()] : mayus(DS[dia(gy.f).getUTCDay()])) + ' ' + dia(gy.f).getUTCDate() : 'Ayer', gy.n, gy.eur, ''], ['Últimos 7 días', g7.n, g7.eur, va7(g7.n, gp.n)], [mes ? mayus(mes) : 'Este mes', P.jug && P.jug.n, gm.eur, jA && jA.n ? 'Todo ' + MES[+jA.f.slice(5) - 1] + ': ' + nf(jA.n) + (V || !hay(gA.eur) ? '' : ' y ' + eu(gA.eur)) : '']].map(function (e) {
      return '<div><p>' + e[0] + '</p><span class="n' + (hay(e[1]) ? '' : ' ni') + '">' + (hay(e[1]) ? nf(e[1]) : 'NO INFO') + '</span><b>' + (!hay(e[1]) ? '' : 'jugadores' + (V || !hay(e[2]) ? '' : ' y ' + eu(e[2]) + ' vendidos')) + '</b><small>' + e[3] + '</small></div>'; }).join('');
    $('b14').textContent = gd2.length ? 'Jugadores de cada día de ' + mes : '';
    var gx = Math.max.apply(null, gd2.map(function (e) { return +e.n; }).concat(0));
    barras('c14', gd2.map(function (e, i) { return { v: +e.n, on: i === gd2.length - 1, t: gd2.length < 16 || +e.n === gx || i === gd2.length - 1 ? nf(e.n) : '', e: String(e.d) }; }), 1728, 300, 'Jugadores de cada día del mes');

    // 15. Gourmet
    var G = P.gourmet || [], sig = G.filter(function (e) { return e.f >= h; })[0], gu = sig || G[G.length - 1];
    $('h15').textContent = !gu ? 'Gourmet' : gu.f === h ? 'Gourmet, esta noche' : sig ? 'Gourmet, el ' + DS[dia(gu.f).getUTCDay()] : 'Gourmet, última noche';
    var ga = gu && G.filter(function (e) { return dif(gu.f, e.f) === 7; })[0], gd = ga ? gu.p - ga.p : null, gn = ga ? DS[dia(ga.f).getUTCDay()] + (sig ? ' pasado' : ' anterior') : '';
    $('g5').textContent = gd === null ? 'Personas con reserva' : gd === 0 ? 'Las mismas personas que el ' + gn : nf(Math.abs(gd)) + (Math.abs(gd) === 1 ? ' persona ' : ' personas ') + (gd > 0 ? 'más' : 'menos') + ' que el ' + gn;
    $('gou').className = 'n' + (gu ? '' : ' ni'); $('gou').textContent = gu ? nf(gu.p) : 'NO INFO';
    barras('c6', G.map(function (e) { return { v: e.p, on: e === gu, t: nf(e.p), e: e.f === h ? 'Hoy' : corta(e.f) }; }), 1728, 400, 'Personas en Gourmet cada noche');

    // 6. Hoy en el campo: solo el parte de hoy
    var parte = c && c.fecha === h ? c : null, ins = parte && parte.inst || [], pl = !tarde && (P.dias || []).filter(function (e) { return e.f === h && hay(e.libres); })[0];
    $('h6').textContent = abierto === null ? 'Hoy en el campo' : abierto ? 'El campo está abierto' : 'El campo está cerrado';
    $('k6').innerHTML = [['Posición de bandera', parte && frase(parte.bandera)], ['Velocidad del green', parte && parte.green], ['Jugadores hoy', hay(vivo.golf_hoy) ? nf(vivo.golf_hoy) : null, pl ? (pl.libres === 1 ? 'Queda 1 plaza' : pl.libres ? 'Quedan ' + nf(pl.libres) + ' plazas' : 'No quedan plazas') : P.jug ? 'Media del mes: ' + nf(P.jug.media) : '']].map(function (e) {
      return '<div><p>' + e[0] + '</p><span class="n' + (hay(e[1]) ? String(e[1]).length > 5 ? ' lg' : '' : ' ni') + '">' + (hay(e[1]) ? esc(e[1]) : 'NO INFO') + '</span><small>' + (e[2] || '') + '</small></div>'; }).join('');
    var filas = parte ? [['Buggies', frase(parte.buggies) || 'Sin norma en el parte de hoy', String(parte.buggies || '').length > 60 ? '' : 'gr']] : [['Buggies', ''], ['Parte del campo', 'Aún no ha llegado el de hoy']];
    if (parte && parte.aviso) filas.push(['Aviso', frase(parte.aviso)]);
    // Las instalaciones con el mismo horario van juntas.
    var gi = []; ins.forEach(function (e) { var x = (/abiert/i.test(e.e) ? '' : frase(e.e) + '. ') + (frase(e.d).replace(/^desde/i, /abiert/i.test(e.e) ? 'Abierto desde' : 'Desde') || (/abiert/i.test(e.e) ? 'Abierto' : '')), y = gi.filter(function (z) { return z[1] === x; })[0]; if (y) y[0].push(e.n); else gi.push([[e.n], x]); });
    // Con textos largos solo caben las instalaciones que no están abiertas.
    if (parte && (String(parte.buggies || '') + String(parte.aviso || '')).length > 150) { gi = gi.filter(function (z) { return !/^Abierto/.test(z[1]); }).reduce(function (x, z) { return x.concat(z[0]); }, []); gi = gi.length ? [[['Sin abrir'], gi.join(', ')]] : []; }
    gi.slice(0, 4).forEach(function (e) { var k = e[0].map(function (z, i) { return i ? z.charAt(0).toLowerCase() + z.slice(1) : z; }); filas.push([k.length > 1 ? k.slice(0, -1).join(', ') + ' y ' + k[k.length - 1] : k[0], e[1]]); });
    $('parte').innerHTML = filas.map(function (e) { return '<tr class="' + (e[2] || '') + '"><td>' + esc(e[0]) + '</td><td class="' + (e[1] ? '' : 'ni') + '">' + esc(e[1] || 'NO INFO') + '</td></tr>'; }).join('');

    // 13. Quién juega. Repite quien ya había jugado en los 60 días anteriores; solo cuentan las reservas con ficha de cliente.
    var xr = function (z) { return z && z.cc ? z.rep / z.cc * 100 : null; }, xo = function (z) { return z && z.n ? z.on / z.n * 100 : null; }, xa2 = function (z) { return z && z.n + z.an > 0 ? z.an / (z.n + z.an) * 100 : null; }, sp = function (v) { return v === null ? null : pc(v); };
    $('h13').textContent = xr(jm) === null ? 'Quién juega' : nf(Math.round(xr(jm) / 10)) + ' de cada 10 jugadores repiten';
    $('u13').textContent = (mes ? mayus(mes) + '. ' : '') + 'Repite quien ya había jugado aquí en los 60 días anteriores';
    $('k13').innerHTML = [['Ya habían venido', sp(xr(jm)), 'de los jugadores con ficha'], ['Reservan por internet', sp(xo(jm)), 'en la web o en la App CNG'], ['Se anulan', sp(xa2(jm)), 'de las plazas reservadas']].map(function (e) { return '<div><p>' + e[0] + '</p><span class="n' + (e[1] ? '' : ' ni') + '">' + (e[1] || 'NO INFO') + '</span><small>' + e[2] + '</small></div>'; }).join('');
    $('m13').textContent = jm ? mayus(MES[+jm.f.slice(5) - 1]) : 'Este mes'; $('a13').textContent = ja ? mayus(MES[+ja.f.slice(5) - 1]) : 'Mes anterior';
    $('jue').innerHTML = [['Jugadores', function (z) { return nf(z === jm && P.jug ? P.jug.n : z.n); }], ['Ya habían venido', function (z) { return sp(xr(z)); }], ['Reservan por internet', function (z) { return sp(xo(z)); }], ['Plazas anuladas', function (z) { return nf(z.an); }]].map(function (e) {
      return '<tr><td>' + e[0] + '</td>' + [jm, ja].map(function (z) { var v = z ? e[1](z) : null; return '<td class="' + (v ? '' : 'ni') + '">' + (v || 'NO INFO') + '</td>'; }).join('') + '</tr>'; }).join('');
    $('n13').textContent = P.ref && P.ref < '2027-01-02' ? 'Hay reservas registradas desde el 3 de noviembre: lo que repiten sale algo bajo hasta enero' : '';

    // 16. Cómo reservan: App CNG, web y el resto
    var xp = function (z, k) { return !z || !z.n || !hay(z.app) ? null : k === 'app' ? +z.app : k === 'web' ? z.on - z.app : z.n - z.on; }, xs = function (z, k) { var v = xp(z, k); return v === null ? null : pc(k === 'otro' ? 100 - Math.round(z.app / z.n * 100) - Math.round((z.on - z.app) / z.n * 100) : v / z.n * 100); };
    var RV = [['App CNG', 'app'], ['Web', 'web'], ['Teléfono, correo o en el club', 'otro']];
    $('h16').textContent = xo(jm) === null ? 'Cómo reservan' : 'El ' + pc(xo(jm)) + ' reserva por internet'; $('u16').textContent = (mes ? mayus(mes) + '. ' : '') + 'Parte de los jugadores según por dónde se hizo la reserva';
    $('k16').innerHTML = RV.map(function (e) { var v = xs(jm, e[1]); return '<div><p>' + e[0] + '</p><span class="n' + (v ? '' : ' ni') + '">' + (v || 'NO INFO') + '</span><small>' + (v ? nf(xp(jm, e[1])) + ' jugadores' : '') + '</small></div>'; }).join('');
    $('m16').textContent = $('m13').textContent; $('a16').textContent = $('a13').textContent;
    $('res').innerHTML = RV.map(function (e) { return '<tr><td>' + e[0] + '</td>' + [jm, ja].map(function (z) { var v = xp(z, e[1]); return '<td class="' + (v === null ? 'ni' : '') + '">' + (v === null ? 'NO INFO' : nf(v) + '<small>' + xs(z, e[1]) + '</small>') + '</td>'; }).join('') + '</tr>'; }).join('');

    // 17. Green fees por tipo: jugadores según la tarifa de su reserva. Es la tarifa, no lo cobrado: un alumno puede jugar con tarifa de federado a 0 €.
    var tp = P.tipos || {}, tm = tp.mes && tp.mes.g ? tp.mes : null, tA = tp.ant && tp.ant.g ? tp.ant : null, TI = [['f18', 'Federados, 18 hoyos'], ['f9', 'Federados, 9 hoyos'], ['inv', 'Invitaciones'], ['tor', 'Torneos'], ['ext', 'Extranjeros y turoperadores'], ['jov', 'Jóvenes, tarifa reducida'], ['fed', 'Federación'], ['otr', 'Otros']];
    var ts = function (z) { return z ? TI.reduce(function (x, e) { return x + (+z.g[e[0]] || 0); }, 0) : 0; }, nT = ts(tm), nA = ts(tA), p1 = function (v, n) { var q = v / n * 100; return q > 0 && q < 9.95 ? q.toFixed(1).replace('.', ',') + '\u00a0%' : pc(q); };
    $('h17').textContent = !nT ? 'Green fees por tipo' : 'El ' + pc((+tm.g.f18 + +tm.g.f9) / nT * 100) + ' juega con tarifa de federado';
    $('u17').textContent = 'Jugadores ' + (tm ? 'de ' + MES[+tm.f.slice(5) - 1] + ' ' : '') + 'según la tarifa de su reserva' + (nT ? '. En total, ' + nf(nT) : '');
    $('m17').textContent = tm ? mayus(MES[+tm.f.slice(5) - 1]) : 'Este mes'; $('a17').textContent = tA ? mayus(MES[+tA.f.slice(5) - 1]) : 'Mes anterior';
    $('tip').innerHTML = TI.map(function (e) { var v = nT ? +tm.g[e[0]] || 0 : null, w = nA ? +tA.g[e[0]] || 0 : null;
      return '<tr><td>' + e[1] + '</td><td class="' + (v === null ? 'ni' : '') + '">' + (v === null ? 'NO INFO' : nf(v) + '<small>' + p1(v, nT) + '</small>') + '</td><td>' + (v === null ? '' : '<div class="bar"><i style="width:' + v / nT * 100 + '%"></i></div>') + '</td><td class="' + (w === null ? 'ni' : '') + '">' + (w === null ? 'NO INFO' : p1(w, nA)) + '</td></tr>'; }).join('');

    // 10. Próximos torneos
    $('evs').innerHTML = (P.eventos || []).slice(0, 6).map(function (e) { var d = dia(e.f), g = e.h && e.h !== e.f ? dia(e.h) : null, q = dif(e.f, h), m = function (z) { return MES[z.getUTCMonth()].slice(0, 3); };
      return '<tr><td>' + d.getUTCDate() + (g ? (g.getUTCMonth() === d.getUTCMonth() ? '' : ' ' + m(d)) + ' al ' + g.getUTCDate() + ' ' + m(g) : ' ' + m(d)) + '</td><td>' + esc(nombre(e.n)) + '</td><td>' + (q <= 0 ? 'En juego' : q === 1 ? 'Mañana' : 'Faltan ' + q + ' días') + '</td></tr>'; }).join('') || '<tr><td colspan="3">No hay torneos en el calendario</td></tr>';

    // 11. Extranjeros. Los turoperadores van aparte: la tarifa no dice la nacionalidad.
    var x = P.ext, xm = x && x.mes, xa = x && x.ant, xf = x && x.fut, gs = P.gasto, nm = function (e) { return e ? MES[+e.f.slice(5) - 1] : ''; };
    var dos = function (v) { return (Math.round(v * 100) / 100).toFixed(2).replace('.', ',') + ' €'; };
    $('h11').textContent = !xm ? 'Jugadores extranjeros' : xm.n === 1 ? 'Un jugador extranjero en ' + nm(xm) : nf(xm.n) + ' jugadores extranjeros en ' + nm(xm);
    $('u11').textContent = 'Con tarifa de extranjero, hasta hoy. Los turoperadores van aparte';
    // Nacionales: los green fees y jugadores del mes, menos los de tarifa de extranjero y turoperadores.
    var jn = P.jug && xm && P.ref && xm.f === P.ref.slice(0, 7) ? P.jug.n - xm.n - xm.tn : 0, gn2 = gs && !V && jn > 0 ? (gs.gf * P.jug.n - xm.eur - xm.teur) / jn : null;
    $('k11').innerHTML = [V ? ['Green fees', xm && hay(xm.pc) ? pc(xm.pc) : null, xa ? 'de los de todo ' + nm(xa) : ''] : ['Green fee de un extranjero', xm && xm.n ? eu(xm.eur / xm.n) : null, gn2 > 0 ? 'Un nacional paga ' + eu(gn2) + ' de media' : 'de media'],
      ['Peso en el campo', xm && P.jug && P.jug.n && P.ref && xm.f === P.ref.slice(0, 7) ? (xm.n / P.jug.n * 100).toFixed(1).replace('.', ',') + '\u00a0%' : null, 'de los jugadores del mes'],
      ['Ya reservados', xf ? nf(xf.n) : null, xf ? 'desde mañana' + (V ? '' : ', ' + eu(xf.eur)) + (xf.tn ? '. Y ' + nf(xf.tn) + ' de turoperadores' : '') : '']].map(function (e) { return '<div><p>' + e[0] + '</p><span class="n' + (hay(e[1]) ? '' : ' ni') + '">' + (hay(e[1]) ? e[1] : 'NO INFO') + '</span><small>' + e[2] + '</small></div>'; }).join('');
    $('m11').textContent = xm ? mayus(nm(xm)) : 'Este mes'; $('a11').textContent = xa ? mayus(nm(xa)) + ' completo' : 'Mes anterior';
    $('ext').innerHTML = [['Jugadores', function (e) { return nf(e.n); }], ['Jugadores de turoperadores', function (e) { return nf(e.tn); }]].concat(V ? [] : [['Green fees, con turoperadores', function (e) { return eu(e.eur + e.teur); }], ['Alquileres', function (e) { return eu(e.alq); }], ['Tienda', function (e) { return eu(e.tienda); }]]).map(function (e) {
      return '<tr><td>' + e[0] + '</td>' + [xm, xa].map(function (z) { return '<td class="' + (z ? '' : 'ni') + '">' + (z ? e[1](z) : 'NO INFO') + '</td>'; }).join('') + '</tr>'; }).join('');
    $('n11').textContent = V ? '' : 'Importes sin IVA. Alquileres y tienda: solo lo cobrado en la ficha «CNG EXTRANJEROS» o con producto de extranjero';

    // 12. Gasto por jugador
    var g3 = gs ? [['Green fee', +gs.gf], ['Tienda', +gs.ti], ['Alquileres', +gs.alq]] : [['Green fee'], ['Tienda'], ['Alquileres']], gt = gs ? g3[0][1] + g3[1][1] + g3[2][1] : 0;
    $('h12').textContent = V ? 'En qué gasta cada jugador' : 'Gasto medio por jugador';
    $('u12').textContent = (mes ? mayus(mes) + '. ' : '') + 'Todos los jugadores, nacionales y extranjeros' + (V ? '' : ', ' + iva) + '. No cuenta Escuela, Fitting, bolas, bonos ni restaurante';
    $('k12').className = 'n' + (gs ? '' : ' ni'); $('k12').textContent = gs ? (V ? pc(g3[0][1]) : dos(gt)) : 'NO INFO'; $('q12').textContent = V ? 'de su gasto es el green fee' : 'suma de green fee, tienda y alquileres';
    $('gas').innerHTML = g3.map(function (e) { return '<tr><td>' + e[0] + '</td><td class="' + (gs ? '' : 'ni') + '">' + (!gs ? 'NO INFO' : V ? pc(e[1]) : dos(e[1])) + '</td><td>' + (gs ? '<div class="bar"><i style="width:' + Math.max(0, e[1] / gt * 100) + '%"></i></div>' : '') + '</td></tr>'; }).join('');

    // 7. Cancha, buggies y Aurora, siempre con su fecha. Lo que tiene más de siete días no se enseña.
    var Z = [['cancha', 'Cancha de prácticas'], ['buggies', 'Buggies'], ['aurora', 'Aurora']], zf = Z.filter(function (z) { return (P.fuentes || []).some(function (e) { return e.id === z[0] && e.fecha && dif(h, e.fecha) < 8; }); });
    if (!zf.length) zf = Z;
    var zn = zf.map(function (z, i) { return i && z[0] !== 'aurora' ? z[1].toLowerCase() : z[1].replace(' de prácticas', zf.length > 1 ? '' : ' de prácticas'); });
    $('h7').textContent = zn.length > 1 ? zn.slice(0, -1).join(', ') + ' y ' + zn[zn.length - 1] : zn[0];
    $('fu').style.gridTemplateColumns = 'repeat(' + zf.length + ',1fr)';
    $('fu').innerHTML = zf.map(function (z) {
      var f = (P.fuentes || []).filter(function (e) { return e.id === z[0]; })[0], cf = (f && f.cifras || []).slice(0, 4), sub = f ? mayus(String(f.periodo || '')) + '. Leído el ' + corta(f.fecha) : '';
      if (z[0] === 'buggies') { cf = [['Salieron ayer', aA.pace], ['Cobrados ayer', aA.buggies], ['Cobrados hoy', aH.buggies], ['Cobrados este mes', am.buggies]].map(function (e) { return { k: e[0], v: hay(e[1]) ? nf(e[1]) : null }; }); sub = 'Salidas según Pace; cobrados, en caja'; }
      if (z[0] === 'aurora' && f && f.estado === 'pruebas') sub += '. En pruebas';
      return '<div><h3>' + z[1] + '</h3><p>' + esc(sub) + '</p><table class="tb"><tbody>' + (cf.length ? cf : [{ k: 'Datos', v: null }]).map(function (e) { return '<tr><td>' + esc(e.k) + '</td><td class="' + (hay(e.v) ? '' : 'ni') + '">' + (hay(e.v) ? esc(e.v) : 'NO INFO') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }).join('');
    $('msg').textContent = a.mensaje || '';
    tic(); ve(s);
  }
  function ve(i) {
    s = i; var o = orden(); if (o.indexOf(s) < 0 && !vista) s = o[0];
    for (var k = 1; k < 18; k++) $('s' + k).classList.toggle('on', enlazando ? k === 9 : noche() && !vista ? k === 8 : k === s);
    var z = seccion();
    $('sec').innerHTML = SEC.map(function (e) { return '<span' + (e === z ? ' class="on"' : '') + '>' + e[0] + '</span>'; }).join('');
    $('dots').innerHTML = o.filter(function (k) { return z[1].indexOf(k) >= 0; }).map(function (k) { return '<i' + (k === s ? ' class="on"' : '') + '></i>'; }).join('');
  }
  function noche() { if (!P) return false; var t = hm(ahora()), a = P.ajustes; return a.desde < a.hasta ? t < a.desde || t >= a.hasta : t < a.desde && t >= a.hasta; }
  function tic() {
    var t = hm(ahora()), d = ahora(), f = hoy();
    $('hora').textContent = $('hora7').textContent = t;
    $('fecha').textContent = mayus(DS[dia(f).getUTCDay()]) + ', ' + texto(f);
    if (!P) return;
    var viejo = P.ref && dif(f, P.ref) > 2;
    $('pie').textContent = sinRed ? 'Sin conexión. Datos del ' + corta(P.hoy) + ' a las ' + hm(new Date(leido + desfase)) : !P.ref ? '' : (viejo ? 'Ventas sin actualizar desde el ' : 'Ventas a cierre del ') + corta(P.ref);
    if (!vista && t === '05:00' && d.getSeconds() < 20 && performance.now() > 120000) fetch('pantalla.html', { cache: 'no-store' }).then(function (r) { if (r.ok) location.reload(); }).catch(function () {});
  }
  function rpc(fn, cuerpo) {
    var ab = window.AbortController ? new AbortController() : null, t = ab && setTimeout(function () { ab.abort(); }, 20000);
    return fetch(URLB + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), signal: ab ? ab.signal : undefined, cache: 'no-store' })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function pon(d, cuando, vivo) { P = d; leido = cuando; if (vivo) desfase = Date.parse(d.ahora) - Date.now();
    // Si un dato inesperado rompe una pantalla, las demás siguen viéndose y el fallo queda en la consola.
    try { pinta(); } catch (e) { if (window.console) console.error('Smart Panel: ' + e.message); tic(); ve(s); }
     clearInterval(giro); if (!vista) giro = setInterval(function () { ve(sig(1)); }, d.ajustes.segundos * 1000); }
  function clave(nueva) {
    var k = null; try { k = localStorage.getItem(KC); } catch (e) {}
    if (nueva || !/^[0-9a-f]{64}$/.test(k || '')) { k = [].map.call(crypto.getRandomValues(new Uint8Array(32)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); try { localStorage.setItem(KC, k); } catch (e) {} }
    return k;
  }
  function aviso(t, cod, txt) { enlazando = true; $('h8').textContent = t; $('cod').textContent = cod; $('t8').textContent = txt; ve(s); }
  function lee() {
    rpc('panel_pantalla', { p_clave: clave() }).then(function (d) {
      if (!d || !d.ok) return enlaza();
      sinRed = false; enlazando = false; pon(d, Date.now(), true);
      try { localStorage.setItem(KD, JSON.stringify({ d: d, t: Date.now() })); } catch (e) {}
      reloj = setTimeout(lee, CADA);
    }).catch(function () {
      sinRed = true; if (P) tic(); else aviso('No hay conexión', '', 'Se vuelve a intentar cada medio minuto.');
      reloj = setTimeout(lee, 30000);
    });
  }
  function enlaza() {
    try { localStorage.removeItem(KD); } catch (e) {} P = null; clearInterval(giro);
    return rpc('panel_pedir', { p_clave: clave() }).then(function (r) {
      if (r.retirado) clave(true);
      if (r.ok) aviso('Autorizar esta pantalla', r.codigo, 'Escriba este código en la página de ajustes del Smart Panel. Caduca a los 15 minutos y entonces sale otro.');
      else aviso('Preparando la pantalla', '', 'Un momento, por favor.');
      reloj = setTimeout(lee, 5000);
    });
  }
  function encaja() { var k = Math.min(innerWidth / 1920, innerHeight / 1080); $('stage').style.transform = 'translate(' + (innerWidth - 1920 * k) / 2 + 'px,' + (innerHeight - 1080 * k) / 2 + 'px) scale(' + k + ')'; }
  window.addEventListener('resize', encaja); encaja();
  setInterval(function () { tic(); if (P) ve(s); }, 10000);
  if (vista) { window.PANEL = { pon: function (d) { pon(d, Date.now(), true); }, ve: ve, orden: orden }; if (window.parent.panelListo) window.parent.panelListo(); return; }
  window.addEventListener('keydown', function (e) { if (P && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) ve(sig(e.key === 'ArrowRight' ? 1 : -1)); });
  window.addEventListener('online', function () { if (sinRed) { clearTimeout(reloj); lee(); } });
  var luz = function () { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () {}); }; luz(); document.addEventListener('visibilitychange', luz);
  try { var g = JSON.parse(localStorage.getItem(KD)); if (g && g.d && g.d.ok) { sinRed = true; pon(g.d, g.t, false); } } catch (e) {}
  lee();
})();
