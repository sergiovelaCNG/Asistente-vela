/* Smart Panel de la oficina 1.1.0 (26/12/2026). Lee cada 5 minutos solo totales, con una clave propia de esta pantalla que Dirección autoriza y puede retirar.
   No usa la sesión de Despacho, ni n8n, ni IA. Dentro de panel-ajustes.html (?vista=1) no lee nada: recibe los datos de esa página. */
(function () {
  'use strict';
  var URLB = 'https://ykflueekyeqprolrblap.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_6EfiKCg6WZHftOYPKt24zA_wCpRDjBZ';
  var TZ = 'Europe/Madrid', KC = 'cng-panel-clave', KD = 'cng-panel-datos', CADA = 5 * 60000;
  var vista = window.parent !== window && new URLSearchParams(location.search).get('vista') === '1';
  if (window.parent !== window && !vista) { document.body.textContent = 'Abra la pantalla en su propia página.'; return; }
  var P = null, desfase = 0, leido = 0, sinRed = false, s = 1, giro = 0, enlazando = false, reloj;
  var $ = function (i) { return document.getElementById(i); };
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], NUM = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'];
  var UN = [['gf', 'Green fees'], ['es', 'Escuela'], ['fi', 'Fitting'], ['se', 'Servicios'], ['ti', 'Tienda'], ['go', 'Gourmet']];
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

  // El objetivo se reparte por igual entre los días del mes.
  function estado(v, t, d, n) {
    if (!t || !hay(v)) return ['none', hay(v) ? 'Sin objetivo' : 'NO INFO', 0];
    if (v >= t) return ['ok', 'Cumplido', v / t * 100];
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
    var faltan = S.length ? D - S.length : 0, em = estado(tot, T, D, n), va = T && hay(tot) ? tot / T * 100 : null;
    // Sin objetivo se compara con el mes anterior completo.
    var pv = P.prev, ma = pv ? MES[dia(pv.mes).getUTCMonth()] : '', vp = va === null && pv && hay(tot) ? pv.pct : null;

    // 1. El mes
    $('h1').textContent = !hay(tot) ? 'Ventas del mes' : va === null ? mayus(mes) + (cerrado ? ', mes cerrado' : ', hasta hoy') : va >= 100 ? 'Objetivo de ' + mes + ' cumplido' : cerrado ? mayus(mes) + ' se quedó por debajo' : em[0] === 'ok' ? 'El mes va al ritmo' : em[0] === 'warn' ? 'El mes va casi al ritmo' : 'El mes va por debajo del ritmo';
    $('hero').innerHTML = !hay(tot) ? ND : V ? pc(tot) : eu(tot);
    $('heroS').innerHTML = !hay(tot) ? (V ? 'Sin objetivo de ventas para este mes' : 'Todavía no han llegado las ventas') : V ? (vp === null ? 'del objetivo de ' + mes : 'de lo vendido en todo ' + ma) : va === null ? 'Ventas de ' + mes + ', sin IVA' + (vp === null ? '. Aún no hay objetivo' : '. El <b>' + pc(vp) + '</b> de lo vendido en todo ' + ma) : '<b>' + pc(va) + '</b> del objetivo de ' + mes + '. Ventas sin IVA';
    if (faltan > 0) $('heroS').innerHTML += '. Faltan ' + faltan + (faltan === 1 ? ' día' : ' días') + ' por llegar';
    if (S.length) linea(ac, S.map(function (e) { return e.d; }), T && !V ? T : V && vp === null ? 100 : 0, n); else $('ch').innerHTML = '';
    // Cierre previsto: la cifra baja no cuenta el mejor día. Con menos de cinco días no se da.
    med = hay(tot) && !faltan && D >= 5 && !cerrado;
    if (med) { alto = tot + tot / D * (n - D); bajo = tot + (tot - mx) / (D - 1) * (n - D); }
    var mil = function (v) { return nf(Math.round(v / 1000) * 1000); };
    $('f3').innerHTML = [cerrado ? ['Mes cerrado', texto(P.ref)] : ['Cierre previsto', !med ? ND : V ? nf(bajo) + ' a ' + pc(alto) + (vp === null ? '' : ' de ' + ma) : mil(bajo) + ' a ' + mil(alto) + ' €']].concat(V ? [] : [['Vendido hoy', hay(vivo.ventas_hoy) ? eu(vivo.ventas_hoy) : ND]])
      .map(function (e) { return '<div><span>' + e[0] + '</span><b>' + e[1] + '</b></div>'; }).join('');

    // 2. El club de un vistazo
    var r = P.r7 || [], ult = r[r.length - 1], ant = ult && r.filter(function (e) { return dif(ult.f, e.f) === 7; })[0], cam = ult && ant && +ant.v > 0 ? (ult.v / ant.v - 1) * 100 : null;
    var sg = cam === null ? '' : (Math.round(cam) > 0 ? '+' : '') + pc(cam), c = P.campo, abierto = c && c.fecha === h && c.estado ? /abiert/i.test(c.estado) : null, cl = P.clientes, q = cl ? cl.ok / cl.n * 100 : null;
    var C = [
      ['Ventas', va === null ? (vp === null ? '' : pc(vp)) : pc(va), va === null ? (vp === null ? 'del objetivo del mes' : 'de lo vendido en todo ' + ma + ', con el ' + pc(D / n * 100) + ' del mes ya pasado') : 'del objetivo, con el ' + pc(D / n * 100) + ' del mes ya pasado', va === null ? 'none' : em[0], va === null ? (hay(tot) ? 'Sin objetivo' : '') : em[1]],
      ['Próximos 7 días', sg, 'de importe reservado frente a hace una semana', cam === null ? 'none' : cam >= 0 ? 'ok' : cam >= -15 ? 'warn' : 'bad', cam === null ? '' : cam >= 0 ? 'Sube' : cam >= -15 ? 'Baja algo' : 'Baja'],
      ['Campo', abierto === null ? '' : abierto ? 'Abierto' : 'Cerrado', abierto === null ? 'Aún no ha llegado el parte de hoy' : hay(c.green) ? 'con el green a ' + esc(c.green) + ', según el parte de hoy' : 'según el parte de hoy', abierto === null ? 'none' : abierto ? 'ok' : 'bad', abierto === null ? '' : abierto ? 'Bien' : 'Cerrado'],
      ['Clientes', q === null ? '' : pc(q), 'de los correos contestados en 24 horas, en los últimos 30 días', q === null ? 'none' : q >= 90 ? 'ok' : q >= 75 ? 'warn' : 'bad', q === null ? '' : q >= 90 ? 'Bien' : q >= 75 ? 'Cerca del 90 %' : 'Por debajo']];
    var mal = C.filter(function (e) { return e[3] === 'warn' || e[3] === 'bad'; }).length, con = C.filter(function (e) { return e[3] !== 'none'; }).length;
    $('h2').textContent = !con ? 'El club de un vistazo' : !mal ? (con === 4 ? 'El club va bien en todo' : 'El club va bien') : mal === 1 ? 'El club va bien, con un punto que mirar' : 'El club tiene ' + NUM[mal].toLowerCase() + ' puntos que mirar';
    $('club').innerHTML = C.map(function (e) { return '<tr><td>' + e[0] + '</td><td class="' + (e[1] ? '' : 'ni') + '">' + (e[1] || 'NO INFO') + '</td><td>' + e[2] + '</td><td>' + (e[4] ? tag(e[3], e[4]) : '') + '</td></tr>'; }).join('');

    // 3. Unidades. Con visitas las cifras ya llegan como porcentaje del objetivo.
    var U = P.unidades || {}, E = UN.map(function (u) { var v = hay(U[u[0]]) ? +U[u[0]] : P.unidades && !V ? 0 : null, t = +o[u[0]] || 0; return { n: u[1], v: v, t: t, e: estado(v, t, D, n) }; });
    var lo = E.filter(function (e) { return e.e[0] === 'bad'; }), ob = E.some(function (e) { return e.e[0] !== 'none'; }), pu = (pv && pv.uni) || {}, cp = !ob && !!pv;
    E.forEach(function (e, i) { e.p = !e.t && hay(pu[UN[i][0]]) ? +pu[UN[i][0]] : null; if (e.p !== null) e.e = ['none', e.p > 100 ? 'Ya supera ' + ma : pc(e.p) + ' de ' + ma]; });
    $('h3').textContent = !ob ? 'Ventas por unidad' : !lo.length ? 'Las unidades van bien' : lo.length === 1 ? lo[0].n + ' va por debajo del ritmo' : NUM[lo.length] + ' unidades van por debajo del ritmo';
    $('u3').textContent = (P.parte ? 'Parte de las ventas de ' : 'Vendido en ') + (mes || 'el mes') + (V ? '' : ', con IVA') + (cp ? '. La barra compara con todo ' + ma + '; la marca señala el día de hoy' : ob ? '. La marca señala dónde habría que ir hoy' : '');
    $('units').innerHTML = E.map(function (e) { return '<tr><td>' + e.n + '</td><td>' + (!hay(e.v) ? '–' : V ? pc(e.v) : eu(e.v)) + '</td><td>' + ((e.t && hay(e.v)) || e.p !== null ? '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, e.p !== null ? e.p : e.v / e.t * 100)) + '%"></i><u style="left:' + D / n * 100 + '%"></u></div>' : '') + '</td><td>' + tag(e.e[0], e.e[1]) + '</td></tr>'; }).join('');

    // 4. Próximos días
    var tarde = h === hoy() && hm(ahora()) >= '13:30', Y = (P.dias || []).filter(function (e) { return e.f > h || (e.f === h && !tarde); }).slice(0, 6), Q = Y.filter(function (e) { return hay(e.libres); });
    var lib = Q.reduce(function (a, e) { return a + e.libres; }, 0), ml = Math.max.apply(null, Q.map(function (e) { return e.libres; }).concat(1)), en = Y.reduce(function (a, e) { return a + (+e.eur || 0); }, 0);
    $('h4').textContent = Q.length && Q.length === Y.length ? (lib === 1 ? 'Queda una plaza libre' : lib ? 'Quedan ' + nf(lib) + ' plazas libres' : 'No quedan plazas libres') + ' hasta el ' + texto(Y[Y.length - 1].f) : 'Próximos días';
    $('u4').textContent = 'Salidas al campo antes de las 13:30' + (V || !en ? '' : '. Reservado no es cobrado');
    if (!Y.length) for (var j = 0; j < 6; j++) Y.push({ f: new Date(dia(h).getTime() + (j + (tarde ? 1 : 0)) * 86400000).toISOString().slice(0, 10) });
    $('dy').style.gridTemplateColumns = 'repeat(' + Y.length + ',1fr)';
    $('dy').innerHTML = Y.map(function (e) {
      var cerr = e.libres === 0 && e.n === 0, x = !hay(e.libres) ? 'NO INFO' : cerr ? 'Sin salidas' : nf(e.libres), d = dia(e.f);
      return '<div class="' + (e.libres === ml && Q.length ? 'mx' : '') + '"><span class="n' + (hay(e.libres) && !cerr ? '' : ' ni') + '">' + x + '</span><i style="height:' + (hay(e.libres) ? e.libres / ml * 250 : 0) + 'px"></i><p>' + (e.f === h ? 'Hoy' : mayus(DS[d.getUTCDay()]) + ' ' + d.getUTCDate()) + '<small>' + (V ? (hay(e.n) ? nf(e.n) + ' reservas' : '') : hay(e.eur) ? eu(e.eur) + ' reservados' : '') + '</small></p></div>'; }).join('');
    $('r4').textContent = [V || !en ? '' : 'Ya hay reservados ' + eu(en) + ' en todo el club.', cam === null ? '' : 'A siete días vista, ' + (Math.round(cam) === 0 ? 'lo mismo' : 'un ' + pc(Math.abs(cam)) + (cam > 0 ? ' más' : ' menos')) + ' que hace una semana.'].join(' ').trim();

    // 5. Alquileres y Gourmet
    var am = P.alq_mes || {}, ah = vivo.alq_hoy || {}, ae = am.eur || {};
    $('e5').textContent = V ? 'Parte' : 'Importe';
    $('u5').textContent = 'Unidades cobradas en caja' + (am.desde && am.desde.slice(8) !== '01' ? '. El mes cuenta desde el ' + texto(am.desde) : '');
    $('alq').innerHTML = [['Buggies', 'buggies'], ['Carros eléctricos', 'carros_electricos'], ['Carros manuales', 'carros_manuales'], ['Sets de palos', 'sets_palos'], ['Palos sueltos', 'palos_sueltos']].map(function (e) {
      return '<tr><td>' + e[0] + '</td>' + [ah[e[1]], am[e[1]], ae[e[1]]].map(function (v, i) { return '<td class="' + (hay(v) ? '' : 'ni') + '">' + (!hay(v) ? 'NO INFO' : i < 2 ? nf(v) : V ? pc(v) : eu(v)) + '</td>'; }).join('') + '</tr>'; }).join('');
    var G = P.gourmet || [], sig = G.filter(function (e) { return e.f >= h; })[0], gu = sig || G[G.length - 1];
    $('h5').textContent = !gu ? 'Gourmet' : gu.f === h ? 'Gourmet, esta noche' : sig ? 'Gourmet, el ' + DS[dia(gu.f).getUTCDay()] : 'Gourmet, última noche';
    var ga = gu && G.filter(function (e) { return dif(gu.f, e.f) === 7; })[0], gd = ga ? gu.p - ga.p : null, gn = ga ? DS[dia(ga.f).getUTCDay()] + (sig ? ' pasado' : ' anterior') : '';
    $('g5').textContent = gd === null ? 'Personas con reserva' : gd === 0 ? 'Las mismas personas que el ' + gn : nf(Math.abs(gd)) + (Math.abs(gd) === 1 ? ' persona ' : ' personas ') + (gd > 0 ? 'más' : 'menos') + ' que el ' + gn;
    $('gou').className = 'n' + (gu ? '' : ' ni'); $('gou').textContent = gu ? nf(gu.p) : 'NO INFO';
    barras('c6', G.map(function (e) { return { v: e.p, on: e === gu, t: nf(e.p), e: e.f === h ? 'Hoy' : corta(e.f) }; }), 700, 330, 'Personas en Gourmet cada noche');

    // 6. Campo y torneos
    $('h6').textContent = abierto === null ? 'Campo y próximos torneos' : abierto ? 'El campo está abierto' : 'El campo está cerrado';
    $('k6').innerHTML = [[abierto !== null && hay(c.green) ? esc(c.green) : null, 'velocidad del green'], [hay(vivo.golf_hoy) ? nf(vivo.golf_hoy) : null, 'reservas hoy' + (function () { var e = !tarde && (P.dias || []).filter(function (e) { return e.f === h && hay(e.libres); })[0]; return e ? '<small>' + (e.libres === 1 ? 'Queda 1 plaza' : 'Quedan ' + nf(e.libres) + ' plazas') + '</small>' : ''; })()]].map(function (e) { return '<div><span class="n' + (e[0] === null ? ' ni' : '') + '">' + (e[0] === null ? 'NO INFO' : e[0]) + '</span><p>' + e[1] + '</p></div>'; }).join('');
    $('evs').innerHTML = (P.eventos || []).slice(0, 4).map(function (e) { var d = dia(e.f); return '<tr><td>' + d.getUTCDate() + ' ' + MES[d.getUTCMonth()].slice(0, 3) + '</td><td>' + esc(nombre(e.n)) + '</td></tr>'; }).join('') || '<tr><td colspan="2">No hay torneos en el calendario</td></tr>';

    // 7. Cancha, buggies y Aurora: carga manual, siempre con su fecha
    $('fu').innerHTML = [['cancha', 'Cancha de prácticas'], ['buggies', 'Buggies'], ['aurora', 'Aurora']].map(function (z) {
      var f = (P.fuentes || []).filter(function (e) { return e.id === z[0]; })[0], cf = (f && f.cifras || []).slice(0, 4), sub = f ? mayus(String(f.periodo || '')) + '. Leído el ' + corta(f.fecha) : '';
      if (z[0] === 'buggies') { cf = cf.filter(function (e) { return hay(e.v) && !/GolfManager/.test(e.k); }).slice(0, 1).concat([{ k: 'Alquilados hoy', v: hay(ah.buggies) ? nf(ah.buggies) : null }, { k: 'Alquilados este mes', v: hay(am.buggies) ? nf(am.buggies) : null }, { k: 'Salidas según el GPS', v: null }]); sub = 'Alquileres al día' + (f ? '. Flota leída el ' + corta(f.fecha) : ''); }
      if (z[0] === 'aurora' && f && f.estado === 'pruebas') sub += '. En pruebas';
      return '<div><h3>' + z[1] + '</h3><p>' + esc(sub) + '</p><table class="tb"><tbody>' + (cf.length ? cf : [{ k: 'Datos', v: null }]).map(function (e) { return '<tr><td>' + esc(e.k) + '</td><td class="' + (hay(e.v) ? '' : 'ni') + '">' + (hay(e.v) ? esc(e.v) : 'NO INFO') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }).join('');
    $('msg').textContent = a.mensaje || '';
    tic(); ve(s);
  }
  function ve(i) {
    s = i;
    for (var k = 1; k < 10; k++) $('s' + k).classList.toggle('on', enlazando ? k === 9 : noche() && !vista ? k === 8 : k === s);
    [].forEach.call(document.querySelectorAll('.dots i'), function (e, k) { e.classList.toggle('on', k + 1 === s); });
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
  function pon(d, cuando, vivo) { P = d; leido = cuando; if (vivo) desfase = Date.parse(d.ahora) - Date.now(); pinta(); clearInterval(giro); if (!vista) giro = setInterval(function () { ve(s % 7 + 1); }, d.ajustes.segundos * 1000); }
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
  if (vista) { window.PANEL = { pon: function (d) { pon(d, Date.now(), true); }, ve: ve }; if (window.parent.panelListo) window.parent.panelListo(); return; }
  window.addEventListener('keydown', function (e) { if (P && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) ve((s + (e.key === 'ArrowRight' ? 0 : 5)) % 7 + 1); });
  window.addEventListener('online', function () { if (sinRed) { clearTimeout(reloj); lee(); } });
  var luz = function () { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () {}); }; luz(); document.addEventListener('visibilitychange', luz);
  try { var g = JSON.parse(localStorage.getItem(KD)); if (g && g.d && g.d.ok) { sinRed = true; pon(g.d, g.t, false); } } catch (e) {}
  lee();
})();
