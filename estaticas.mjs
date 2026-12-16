// Pruebas estáticas de Despacho (P218 fase a). Sin dependencias: node pruebas/estaticas.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const leer = (f) => readFileSync(path.join(R, f), 'utf8');
const res = []; const ok = (n, c, d) => res.push({ n, ok: !!c, d: c ? '' : (d || '') });
const html = leer('index.html'); const sw = leer('sw.js');
const capas = readdirSync(R).filter((f) => f.endsWith('.js') && f !== 'sw.js');

// 1. Política de seguridad de contenido
const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/) || [])[1] || '';
ok('CSP declarada', csp);
for (const d of ["default-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-src 'none'", "form-action 'none'"]) ok('CSP incluye ' + d, csp.includes(d));
const scriptSrc = (csp.match(/script-src ([^;]+)/) || [])[1] || '';
ok('CSP sin unsafe-inline ni unsafe-eval en scripts', scriptSrc && !/unsafe-(inline|eval)/.test(scriptSrc), scriptSrc);
const conn = (csp.match(/connect-src ([^;]+)/) || [])[1] || '';
ok('CSP conexiones solo a Supabase del proyecto y open-meteo', conn.split(/\s+/).every((x) => ["'self'", 'https://ykflueekyeqprolrblap.supabase.co', 'wss://ykflueekyeqprolrblap.supabase.co', 'https://api.open-meteo.com'].includes(x)), conn);
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
for (const s of inline) { const h = "'sha256-" + createHash('sha256').update(s).digest('base64') + "'"; ok('huella CSP del script en línea', scriptSrc.includes(h), h); }
ok('sin manejadores en línea (onclick=…) en index.html', !/<[^>]+\son[a-z]+=/i.test(html));
for (const f of capas) {
  const s = leer(f);
  ok(f + ': sin manejadores en línea en el HTML que pinta', !/<[a-z][^>]*\son(click|load|error|mouseover|focus|input|change|submit)=/i.test(s));
  ok(f + ': sin javascript: en enlaces', !/href=["']javascript:/i.test(s));
  ok(f + ': sin eval ni new Function', !/\beval\(|new Function\(/.test(s));
  try { new vm.Script(s, { filename: f }); ok(f + ': sintaxis', true); } catch (e) { ok(f + ': sintaxis', false, e.message); }
  // 2. enlaces que vienen de datos
  const malos = [...s.matchAll(/href="' \+ esc\(([^)]*)\)/g)].map((m) => m[1]).filter((x) => !/^(D\.)?urlOk\(/.test(x) && !/^u\b|^gm\b/.test(x));
  ok(f + ': enlaces de datos pasan por urlOk', malos.length === 0, malos.join(', '));
}
// 3. retirada del alta y escapado de los dos campos
const app = leer('app.js');
ok('sin signUp en app.js', !/auth\.signUp\(/.test(app));
ok('tendencia escapada', app.includes("esc(c.tendencia)"));
ok('a.ahora escapado', app.includes("esc(a.ahora)"));
// 4. urlOk se comporta como se espera
const def = (app.match(/const urlOk = (\(u\) => \{[^\n]+\});/) || [])[1];
ok('urlOk definida', def);
if (def) {
  const urlOk = vm.runInNewContext(def);
  const casos = [['https://mail.google.com/x', 'https://mail.google.com/x'], ['  https://a.b ', 'https://a.b'], ['mailto:a@b.es', 'mailto:a@b.es'], ['javascript:alert(1)', '#'], ['JaVaScRiPt:x', '#'], ['http://inseguro', '#'], ['data:text/html,x', '#'], [null, '#'], ['', '#'], ['//otro.host', '#']];
  for (const [i, o] of casos) ok('urlOk(' + JSON.stringify(i) + ')', urlOk(i) === o, String(urlOk(i)));
}
// 5. copia local con caducidad y borrado
ok('caducidad de 7 días de la copia local', /SNAP_TTL = 7 \* 86400000/.test(app) && /Date\.now\(\) - s\.at > SNAP_TTL/.test(app));
ok('borrado de datos locales al salir y en SIGNED_OUT', /'#btnSalir'\)\.addEventListener\('click', \(\) => \{ borrarLocal\(\); \}\)/.test(app) && /ev === 'SIGNED_OUT'\) borrarLocal\(\)/.test(app));
// 6. segundo factor
ok('puerta de verificación en dos pasos antes de cargar datos', /async function showFor\(session\) \{\n[^\n]*\n\s+if \(session && session\.user && await mfaPendiente\(\)\) \{ mfaPedir\(\); return; \}/.test(app));
for (const id of ['lgCode', 'lgCodeOk', 'lgOtra', 'btnDosPasos', 'mfaOverlay', 'mfaQr', 'mfaCode', 'mfaVerificar', 'mfaAnadir', 'mfaLista']) ok('index.html tiene #' + id, html.includes('id="' + id + '"'));
// 7. versión coherente y ficheros de la carcasa
const ver = (html.match(/<meta name="despacho-version" content="([^"]+)">/) || [])[1] || '';
const cache = (sw.match(/const CACHE = '([^']+)'/) || [])[1] || '';
ok('versión de index.html y caché del service worker coinciden', ver.endsWith(cache), ver + ' / ' + cache);
const shell = JSON.parse((sw.match(/const SHELL = (\[[^\]]+\])/) || [])[1] || '[]');
for (const f of shell.filter((x) => x !== './')) ok('carcasa: existe ' + f, existsSync(path.join(R, f)));
for (const m of html.matchAll(/<(?:script src|link rel="(?:stylesheet|manifest)" href)="([^"]+)"/g)) ok('carcasa: incluye ' + m[1], shell.includes('./' + m[1]));
// 8. sin secretos ni direcciones internas
const todo = capas.map(leer).join('\n') + html + sw;
const prohibidos = [[/eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, 'JWT'], [/sb_secret_/, 'clave secreta de Supabase'], [/service_role/, 'service_role'], [/x-cng-despacho|x-despacho-secreto/i, 'cabecera interna'], [/n8n\.[a-z0-9.-]+|\.app\.n8n\.cloud/i, 'dirección de n8n'], [/golfmanager\.com/i, 'dirección de GolfManager'], [/[A-Za-z0-9._%+-]+@(?:cngolf\.es|centronacionalgolf\.com)/g, 'correo corporativo']];
for (const [re, n] of prohibidos) { const m = (todo.match(re) || []).filter((x) => x !== 'nombre@cngolf.es'); ok('sin ' + n + ' en el código publicado', m.length === 0, m.slice(0, 3).join(', ')); }

const mal = res.filter((r) => !r.ok);
for (const r of res) console.log((r.ok ? 'OK   ' : 'FALLO') + ' ' + r.n + (r.d ? '  → ' + r.d : ''));
console.log(`\n${res.length - mal.length}/${res.length} pruebas superadas`);
process.exit(mal.length ? 1 : 0);
