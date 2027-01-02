/* Plataforma del equipo dentro de Despacho · despacho-equipo 1.1.0 (02/01/2027): avisa en Inicio si falla un parte diario. Antes, 1.0.0 (24/12/2026).
   Muestra equipo.html?en=despacho en un marco (mismo origen, misma sesión): Necesidades, Greenkeeper, Escuela, Clientes, Material, Documentos y Permisos.
   Son los mismos datos que ve el equipo; lo que se mejore en equipo.* aparece aquí solo. Sin datos propios ni IA. Enlace directo: …/Asistente-vela/#equipo */
(function () {
  'use strict';
  const D = window.DP10, ref = document.getElementById('pTorneos'), app = document.getElementById('appView');
  if (!D || !D.sb || !ref || document.getElementById('pEquipo')) return;
  const SRC = 'equipo-despacho.html?en=despacho', O = window.location.origin;
  const s = document.createElement('section'); s.className = 'tab'; s.id = 'pEquipo'; s.setAttribute('aria-label', 'Equipo'); s.hidden = true;
  s.innerHTML = '<div class="ev-bar"><button type="button" id="equipoRecargar">Recargar</button><a href="equipo.html" target="_blank" rel="noopener">Abrir como lo ve el equipo ↗</a></div><iframe id="equipoFrame" title="Plataforma del equipo" referrerpolicy="same-origin"></iframe>';
  ref.after(s);
  const dock = document.querySelector('#dock [data-tab="pTorneos"]');
  if (dock) { const b = document.createElement('button'); b.type = 'button'; b.dataset.tab = 'pEquipo'; b.innerHTML = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c.8-7 12.200-7 13 0M16 5a3 3 0 0 1 0 6M18 14c2 .8 3.200 2.800 3.500 6"/></svg><span>Equipo</span>'; dock.after(b); }
  const marco = document.getElementById('equipoFrame'), visible = () => !s.hidden && !(app && app.hidden);
  // Se pide la primera vez que se abre. Al cerrar la sesión se vacía.
  const carga = () => { if (visible() && !marco.getAttribute('src')) marco.setAttribute('src', SRC); else if (app && app.hidden && marco.getAttribute('src')) { marco.removeAttribute('src'); cuenta(0); E.partes = null; } };
  const E = window.DPEQUIPO = { VERSION: '1.1.0', pendientes: 0, partes: null, verPartes };
  const avisa = () => window.dispatchEvent(new Event('pet-cuenta'));
  function cuenta(n) { const antes = E.pendientes; E.pendientes = n; if (antes !== n) avisa(); }
  // Partes diarios: solo lo que ya no puede pasar por normal. Nada hasta que el equipo empiece a usarlos, ni los días en que el campo no abre.
  function fallos(d, t) {
    const F = [], P = d.partes || [], C = d.canchas || [], hoy = d.hoy, i = (d.infos || []).find((x) => x.dia === hoy), campo = i && i.inst && i.inst.campo && i.inst.campo.e;
    const dia = (f) => f === new Date(Date.parse(hoy + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10) ? 'de ayer' : 'del ' + new Date(f + 'T12:00:00Z').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', timeZone: 'UTC' }).replace(',', '');
    if (P.length && t >= '10:00' && !P.some((x) => x.dia === hoy) && campo !== 'no' && campo !== 'hielo') F.push({ v: 'gj', t: 'Parte de hoy sin abrir', n: 'Gestión de Juego. Son más de las 10:00' });
    P.filter((x) => x.dia < hoy && x.estado === 'abierto').slice(0, 1).forEach((x) => F.push({ v: 'gj', t: 'Parte ' + dia(x.dia) + ' sin cerrar', n: 'Gestión de Juego' }));
    const av = C.filter((x) => x.dia < hoy).sort((a, b) => a.dia < b.dia ? -1 : 1).flatMap((x) => (x.inc || []).filter((z) => !z.res).map((z) => ({ dia: x.dia, z })));
    if (av.length) F.push({ v: 'cancha', t: av.length === 1 ? 'Incidencia de cancha sin resolver' : av.length + ' incidencias de cancha sin resolver', n: 'Desde el parte ' + dia(av[0].dia) });
    return F;
  }
  function partes(d) { const t = new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }), a = JSON.stringify(E.partes); E.partes = fallos(d, t); if (JSON.stringify(E.partes) !== a) avisa(); }
  // Abre «Partes diarios» en la pestaña que toca (mismo origen: se pulsa dentro del marco cuando ya está listo).
  function verPartes(v) {
    const w = marco.contentWindow; if (marco.getAttribute('src') && w) { try { w.location.hash = 'parte'; } catch (e) { /* */ } } else marco.setAttribute('src', SRC + '#parte');
    let n = 0; const r = setInterval(() => { let b = null; try { b = marco.contentDocument.querySelector('[data-a="ppes"][data-e="' + v + '"]'); } catch (e) { /* */ } if (b) b.click(); if (b || ++n > 40) clearInterval(r); }, 250);
  }
  // Cuántas necesidades esperan respuesta: una lectura al entrar y otra cada cinco minutos. Con la sección abierta, lo dice ella misma.
  let ocupado = false;
  async function lee() { if (ocupado || document.hidden || !app || app.hidden) return; ocupado = true; try { const r = await D.sb.rpc('eq_leer'); if (!r.error && r.data && !app.hidden) { cuenta((r.data.necesidades || []).filter((x) => x.estado === 'pendiente').length); partes(r.data); } } catch (e) { /* sin conexión: se conserva el último número */ } ocupado = false; }
  window.addEventListener('message', (e) => { if (e.origin === O && e.source === marco.contentWindow && e.data && e.data.eq === 'cuenta') cuenta(+e.data.n || 0); });
  document.getElementById('equipoRecargar').addEventListener('click', () => marco.setAttribute('src', SRC));
  const obs = new MutationObserver(() => { carga(); if (!app.hidden && !lee.hecha) { lee.hecha = true; lee(); } if (app.hidden) lee.hecha = false; });
  [s, app].forEach((x) => { if (x) obs.observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
  if (app && !app.hidden) { lee.hecha = true; lee(); }
  setInterval(lee, 300000);
  let ido = false; const hash = () => { if (/^#equipo$/i.test(location.hash) && app && !app.hidden && !ido && D.setTab) { ido = true; D.setTab('pEquipo'); } };
  window.addEventListener('hashchange', () => { ido = false; hash(); }); [600, 2500, 6000].forEach((t) => setTimeout(hash, t));
})();
