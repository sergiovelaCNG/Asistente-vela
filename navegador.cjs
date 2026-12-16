// Banco en navegador de Despacho (P218 fase a) con Supabase simulado y DATOS FICTICIOS.
// Uso: node pruebas/navegador.cjs [carpeta-salida]. Necesita Playwright y Chrome (no corre en la integración de GitHub).
const PW = process.env.PLAYWRIGHT || 'playwright';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path'), http = require('http');
const dir = path.resolve(__dirname, '..'), out = process.argv[2] || path.join(require('os').tmpdir(), 'despacho-banco');
fs.mkdirSync(out, { recursive: true });
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  if (p === '/vendor/supabase.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(mock); }
  if (p === '/sw.js') { r.writeHead(404); return r.end(); }
  const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0);
const base = 'http://127.0.0.1:' + srv.address().port + '/index.html';
const res = []; const ok = (n, c, d) => res.push({ n, ok: !!c, d: c ? '' : (d || '') });
const SNAP = (dias, titulo) => JSON.stringify({ at: Date.now() - dias * 86400000, items: [{ id: 'sv', titulo, tipo: 'tarea', ambito: 'cng', prioridad: 'urgente', estado: 'pendiente' }] });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '');
const TOKEN = (aal, factores) => JSON.stringify({ access_token: b64({ alg: 'none' }) + '.' + b64({ aal }) + '.x', user: { email: 'ficticio@example.com', factors: factores } });
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  async function abrir(q, w, prep) {
    const ctx = await b.newContext({ viewport: { width: w || 1440, height: 900 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
    const errs = [], csp = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
    await p.route('**/api.open-meteo.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await p.addInitScript(() => { window.__vistos = ''; document.addEventListener('securitypolicyviolation', (e) => { (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI); });
      new MutationObserver(() => { if (document.body) window.__vistos += document.body.innerText.includes('SNAP-') ? document.body.innerText.match(/SNAP-[A-Z]+/g).join(',') : ''; }).observe(document, { childList: true, subtree: true, characterData: true }); });
    if (prep) await p.addInitScript(prep);
    await p.goto(base + (q || '')); await p.waitForTimeout(1800);
    return { ctx, p, errs, csp };
  }
  const sinCsp = async (x) => (await x.p.evaluate(() => window.__csp || [])).concat(x.csp);
  // 1. Sin verificación: la app carga en las tres anchuras, todas las pestañas, sin errores ni bloqueos de la política.
  for (const w of [390, 834, 1440]) {
    const x = await abrir('?mfa=no', w);
    ok(w + ' carga sin errores', x.errs.length === 0, x.errs.join(' | '));
    ok(w + ' Inicio visible', await x.p.isVisible('#pInicio'));
    const tabs = await x.p.$$eval('#dock [data-tab]', (e) => e.map((n) => n.dataset.tab));
    for (const t of tabs) { const el = await x.p.$(`#dock [data-tab="${t}"]`); if (await el.isVisible()) { await el.click(); await x.p.waitForTimeout(250); ok(`${w} pestaña ${t}`, await x.p.isVisible('#' + t)); } }
    await x.p.screenshot({ path: path.join(out, w + '-final.png') });
    const v = await sinCsp(x); ok(w + ' ningún bloqueo de la política de seguridad', v.length === 0, v.join(' | '));
    ok(w + ' sin errores tras recorrer pestañas', x.errs.length === 0, x.errs.join(' | '));
    await x.ctx.close();
  }
  // 2. Con una aplicación dada de alta y sesión sin código: pide el código y no carga datos.
  { const x = await abrir('?mfa=si');
    ok('mfa: muestra la pantalla de código', await x.p.isVisible('#lgCode'));
    ok('mfa: no muestra la app', !(await x.p.isVisible('#appView')));
    ok('mfa: oculta correo y contraseña', !(await x.p.isVisible('#lgPass')));
    await x.p.screenshot({ path: path.join(out, 'mfa-codigo.png') });
    await x.p.fill('#lgCode', '000000'); await x.p.click('#lgCodeOk'); await x.p.waitForTimeout(300);
    ok('mfa: código malo da error y no entra', /incorrecto/.test(await x.p.textContent('#lgStatus')) && !(await x.p.isVisible('#appView')));
    await x.p.fill('#lgCode', '123456'); await x.p.press('#lgCode', 'Enter'); await x.p.waitForTimeout(1500);
    ok('mfa: código bueno entra en la app', await x.p.isVisible('#appView') && await x.p.isVisible('#pInicio'));
    ok('mfa: sin errores', x.errs.length === 0, x.errs.join(' | ')); await x.ctx.close(); }
  // 3. Copia guardada: con sesión sin código no se pinta; caducada (8 días) no se pinta; reciente sin verificación sí.
  const prepSnap = (dias, titulo, factores, aal) => new Function(`localStorage.setItem('dp6.correos', JSON.stringify({ __CORREO_1__: 'ficticio@example.com' }));
    localStorage.setItem('sb-prueba-auth-token', ${JSON.stringify(TOKEN(aal, factores))}); localStorage.setItem('dp6.snap', ${JSON.stringify(SNAP(dias, titulo))});`);
  { const x = await abrir('?mfa=no', 1440, prepSnap(1, 'SNAP-RECIENTE', [], 'aal1')); ok('copia reciente se pinta al abrir (control)', (await x.p.evaluate(() => window.__vistos)).includes('SNAP-RECIENTE')); await x.ctx.close(); }
  { const x = await abrir('?mfa=no', 1440, prepSnap(8, 'SNAP-CADUCADA', [], 'aal1')); ok('copia de 8 días no se pinta', !(await x.p.evaluate(() => window.__vistos)).includes('SNAP-CADUCADA')); await x.ctx.close(); }
  { const x = await abrir('?mfa=si', 1440, prepSnap(1, 'SNAP-SINCODIGO', [{ id: 'f1', status: 'verified', factor_type: 'totp' }], 'aal1'));
    ok('con verificación pendiente la copia no se pinta', !(await x.p.evaluate(() => window.__vistos)).includes('SNAP-SINCODIGO')); await x.ctx.close(); }
  // 4. Cerrar sesión borra los datos guardados en el dispositivo.
  { const x = await abrir('?mfa=no', 1440);
    await x.p.evaluate(() => { localStorage.setItem('dp.chat', 'borrador ficticio'); localStorage.setItem('dp.suelta', 'nota ficticia'); });
    ok('antes de salir hay copia guardada', await x.p.evaluate(() => !!localStorage.getItem('dp6.snap')));
    await x.p.evaluate(() => document.getElementById('btnSalir').click()); await x.p.waitForTimeout(400);
    const quedan = await x.p.evaluate(() => ['dp6.snap', 'dp6.correos', 'dp.chat', 'dp.suelta', 'dp6.nov'].filter((k) => localStorage.getItem(k) !== null));
    ok('al salir no queda nada guardado', quedan.length === 0, quedan.join(','));
    ok('SIGNED_OUT recibido', (await x.p.evaluate(() => window.__mfa.eventos)).includes('SIGNED_OUT')); await x.ctx.close(); }
  // 5. Alta de una aplicación de verificación desde la app.
  { const x = await abrir('?mfa=no', 1440);
    ok('etiqueta «desactivada»', /desactivada/.test(await x.p.textContent('#btnDosPasos')));
    await x.p.evaluate(() => document.getElementById('btnDosPasos').click()); await x.p.waitForTimeout(300);
    ok('hoja de verificación abierta', await x.p.isVisible('#mfaOverlay'));
    await x.p.click('#mfaAnadir'); await x.p.waitForTimeout(300);
    ok('QR como imagen data: (permitida por la política)', /^data:image\/svg\+xml/.test(await x.p.getAttribute('#mfaQr', 'src')));
    await x.p.screenshot({ path: path.join(out, 'mfa-alta.png') });
    await x.p.fill('#mfaCode', '111111'); await x.p.click('#mfaVerificar'); await x.p.waitForTimeout(200);
    ok('alta: código malo da error', /incorrecto/.test(await x.p.textContent('#mfaStatus')));
    await x.p.fill('#mfaCode', '123456'); await x.p.click('#mfaVerificar'); await x.p.waitForTimeout(400);
    ok('alta: lista con una aplicación', (await x.p.$$('#mfaLista [data-quitar]')).length === 1);
    ok('etiqueta «activada (1)»', /activada \(1\)/.test(await x.p.textContent('#btnDosPasos')));
    const v = await sinCsp(x); ok('alta sin bloqueos de la política', v.length === 0, v.join(' | '));
    ok('alta sin errores', x.errs.length === 0, x.errs.join(' | ')); await x.ctx.close(); }
  // 6. Enlaces peligrosos en los datos no se pintan.
  for (const w of [390, 1440]) { const x = await abrir('?mfa=no&malo=1', w);
    for (const t of await x.p.$$eval('#dock [data-tab]', (e) => e.map((n) => n.dataset.tab))) { const el = await x.p.$(`#dock [data-tab="${t}"]`); if (await el.isVisible()) { await el.click(); await x.p.waitForTimeout(150); } }
    const n = await x.p.evaluate(() => document.querySelectorAll('a[href^="javascript:" i]').length);
    ok(w + ' ningún enlace javascript: en la página', n === 0, String(n)); ok(w + ' sin errores con datos hostiles', x.errs.length === 0, x.errs.join(' | ')); await x.ctx.close(); }
  await b.close(); srv.close();
  const mal = res.filter((r) => !r.ok);
  for (const r of res) console.log((r.ok ? 'OK   ' : 'FALLO') + ' ' + r.n + (r.d ? '  → ' + r.d : ''));
  console.log(`\n${res.length - mal.length}/${res.length} pruebas superadas · capturas en ${out}`);
  process.exit(mal.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
