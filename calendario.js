/* Calendario de competiciones compartible del CNG · calendario 1.1.0 (V12.10, 17/12/2026; 1.0.0 en V12.9.2).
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
  const auth = { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false };
  if (!enDespacho) auth.storageKey = 'cng-calendario-sesion';
  const sb = window.supabase.createClient(CONFIG.url, CONFIG.key, { auth });
  let session = null;
  window.CNGCalendarioCompartido = { sb, signedIn: () => !!session };
  function show() {
    const inside = !!session;
    $('ccLogin').hidden = inside;
    $('ccUserBox').hidden = !inside;
    $('cngLiveCalendar').hidden = !inside;
    if (!inside) $('ccPwd').hidden = true;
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
