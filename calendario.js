/* Calendario de competiciones compartible del CNG · calendario 1.3.0 (23/12/2026: puede ir dentro de equipo.html, con la misma sesión).
   1.2.0 (V14.1 · CAL-GOOGLE, 21/12/2026; 1.1.0 en V12.10; 1.0.0 en V12.9.2).
   1.2.0: «Entrar con Google» (flujo PKCE de Supabase). Solo cuentas del CNG: lo impiden la pantalla de Google de tipo Interno
   y el gancho hook_antes_alta de Supabase; qué ve cada uno lo sigue decidiendo cal_rol (dominio = lectura; cifras solo por lista).
   Página aparte de Despacho, solo lectura. Sesión propia (no comparte la de Despacho en este navegador).
   Lo que ve cada persona lo decide Supabase con la función cal_compartido: aquí no hay datos embebidos ni claves secretas
   (la clave publicable es pública por diseño; sin cuenta autorizada no devuelve nada). Sin modelos de IA. */
(function () {
  'use strict';
  const CONFIG = { url: 'https://ykflueekyeqprolrblap.supabase.co', key: 'sb_publishable_6EfiKCg6WZHftOYPKt24zA_wCpRDjBZ' };
  const $ = (id) => document.getElementById(id);
  if (!window.supabase || !window.supabase.createClient) { const m = $('ccLoginMsg'); if (m) m.textContent = 'No se ha podido cargar la página. Recarga.'; $('ccLogin').hidden = false; return; }
  /* 1.1.0 (V12.10): con ?en=despacho y dentro del propio Despacho (mismo origen) usa la sesión de Despacho, sin volver a entrar.
     Si lo enmarca cualquier otra web, no se muestra (protección frente a páginas que lo incrustan). */
  let framed = false, sameTop = false;
  try { framed = window.top !== window.self; sameTop = framed && window.top.location.origin === window.location.origin; } catch (e) { sameTop = false; }
  if (framed && !sameTop) { document.body.textContent = 'Abre el calendario en su propia página.'; return; }
  const enDespacho = sameTop && new URLSearchParams(window.location.search).get('en') === 'despacho';
  if (enDespacho) document.body.classList.add('en-despacho');
  /* 1.3.0: dentro de la plataforma del equipo (equipo.html). La sesión es la de siempre del calendario. */
  const enEquipo = sameTop && new URLSearchParams(window.location.search).get('en') === 'equipo';
  if (enEquipo) document.body.classList.add('en-equipo');
  /* P264: Equipo dentro de Despacho (Despacho > equipo-despacho.html?en=despacho > este calendario) usa la sesión de Despacho, sin volver a entrar. */
  let equipoDeDespacho = false;
  try { equipoDeDespacho = enEquipo && window.parent !== window.top && window.parent.parent === window.top && new URLSearchParams(window.parent.location.search).get('en') === 'despacho'; } catch (e) { equipoDeDespacho = false; }
  const conDespacho = enDespacho || equipoDeDespacho;
  const vieneDelEquipo = () => { try { return !framed && window.sessionStorage.getItem('cng-equipo') === '1'; } catch (e) { return false; } };
  /* 1.2.0: fuera de Despacho la página recoge la vuelta de Google (?code=…, PKCE). Dentro de Despacho no cambia nada. */
  const vuelta = new URLSearchParams(window.location.search), vueltaHash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const errVuelta = vuelta.get('error_description') || vueltaHash.get('error_description') || vuelta.get('error') || vueltaHash.get('error');
  if (errVuelta) {
    const limpia = new URL(window.location.href);
    ['error', 'error_code', 'error_description'].forEach((k) => limpia.searchParams.delete(k));
    limpia.hash = '';
    window.history.replaceState(window.history.state, '', limpia.toString());
  }
  const auth = { persistSession: true, autoRefreshToken: true, detectSessionInUrl: !conDespacho && !errVuelta, flowType: 'pkce' };
  if (!conDespacho) auth.storageKey = 'cng-calendario-sesion';
  const sb = window.supabase.createClient(CONFIG.url, CONFIG.key, { auth });
  let session = null;
  window.CNGCalendarioCompartido = { sb, signedIn: () => !!session };
  function show() {
    const inside = !!session;
    if (inside && vieneDelEquipo()) { window.sessionStorage.removeItem('cng-equipo'); window.location.replace('equipo.html'); return; }
    $('ccLogin').hidden = inside;
    $('ccUserBox').hidden = !inside;
    $('cngLiveCalendar').hidden = !inside;
    if (!inside) $('ccPwd').hidden = true;
    if (equipoDeDespacho && !inside) { $('ccLoginForm').hidden = true; $('ccGoogleBtn').hidden = true; $('ccGoogleMsg').textContent = 'Tu sesión de Despacho ha caducado. Vuelve a entrar en Despacho.'; }
    if (enDespacho && !inside) $('ccLoginMsg').textContent = 'Tu sesión de Despacho ha caducado. Vuelve a entrar en Despacho.';
    $('ccUser').textContent = inside ? (session.user && session.user.email) || '' : '';
  }
  sb.auth.onAuthStateChange((event, s) => { session = s || null; show(); });
  sb.auth.getSession().then((r) => { session = (r && r.data && r.data.session) || null; show(); }).catch(() => { session = null; show(); });
  $('ccLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('ccEmail').value.trim().toLowerCase(), password = $('ccPass').value, msg = $('ccLoginMsg'), btn = $('ccLoginBtn');
    if (!email || !password) { msg.textContent = 'Escribe tu correo y tu contraseña.'; return; }
    btn.disabled = true; msg.textContent = 'Entrando…';
    try {
      const r = await sb.auth.signInWithPassword({ email, password });
      if (r.error) msg.textContent = /invalid/i.test(r.error.message || '') ? 'Correo o contraseña incorrectos.' : 'No se ha podido entrar: ' + (r.error.message || 'error');
      else { msg.textContent = ''; $('ccPass').value = ''; }
    } catch (err) { msg.textContent = 'Sin conexión o servicio no disponible. Inténtalo de nuevo.'; }
    btn.disabled = false;
  });
  function textoError(t) {
    const x = String(t || '').replace(/\+/g, ' ');
    if (/centro nacional de golf|cuentas del/i.test(x)) return 'Solo pueden entrar cuentas del Centro Nacional de Golf. Usa tu correo del CNG.';
    if (/access_denied|cancel/i.test(x)) return 'Has cancelado la entrada con Google.';
    return 'No se ha podido entrar con Google. Inténtalo de nuevo o usa la contraseña.';
  }
  if (errVuelta && $('ccGoogleMsg')) $('ccGoogleMsg').textContent = textoError(errVuelta);
  const gBtn = $('ccGoogleBtn');
  if (gBtn) {
    if (enDespacho) gBtn.hidden = true;
    gBtn.addEventListener('click', async () => {
      const msg = $('ccGoogleMsg');
      gBtn.disabled = true; msg.textContent = 'Abriendo Google…';
      try {
        const destino = new URL('calendario.html', window.location.href).toString();
        const r = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: destino, skipBrowserRedirect: enEquipo, queryParams: { prompt: 'select_account' } } });
        if (r.error) { msg.textContent = textoError(r.error.message); gBtn.disabled = false; }
        else if (enEquipo) { window.sessionStorage.setItem('cng-equipo', '1'); window.top.location.href = r.data.url; } /* Google no se abre dentro de un marco */
      } catch (err) { msg.textContent = 'Sin conexión o servicio no disponible. Inténtalo de nuevo.'; gBtn.disabled = false; }
    });
  }
  $('ccOut').addEventListener('click', async () => { try { await sb.auth.signOut(); } catch (e) { /* la sesión local se borra igualmente */ } session = null; show(); });
  $('ccPwdOpen').addEventListener('click', () => { $('ccPwd').hidden = false; $('ccPwdMsg').textContent = ''; $('ccNew1').focus(); });
  $('ccPwdClose').addEventListener('click', () => { $('ccPwd').hidden = true; $('ccNew1').value = ''; $('ccNew2').value = ''; });
  $('ccPwdForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const a = $('ccNew1').value, b = $('ccNew2').value, msg = $('ccPwdMsg');
    if (a.length < 10) { msg.textContent = 'Mínimo 10 caracteres.'; return; }
    if (a !== b) { msg.textContent = 'Las dos contraseñas no coinciden.'; return; }
    msg.textContent = 'Guardando…';
    try {
      const r = await sb.auth.updateUser({ password: a });
      msg.textContent = r.error ? 'No se ha podido cambiar: ' + (r.error.message || 'error') : 'Contraseña cambiada.';
      if (!r.error) { $('ccNew1').value = ''; $('ccNew2').value = ''; }
    } catch (err) { msg.textContent = 'Sin conexión. Inténtalo de nuevo.'; }
  });
})();
