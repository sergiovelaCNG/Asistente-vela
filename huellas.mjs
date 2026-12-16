// Escribe HUELLAS.txt con la versión publicada y la huella SHA-256 de cada fichero servido. Uso: node pruebas/huellas.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = readFileSync(path.join(R, 'index.html'), 'utf8'); const sw = readFileSync(path.join(R, 'sw.js'), 'utf8');
const ver = (html.match(/<meta name="despacho-version" content="([^"]+)">/) || [])[1];
const shell = JSON.parse(sw.match(/const SHELL = (\[[^\]]+\])/)[1]).filter((x) => x !== './').map((x) => x.slice(2));
const files = [...new Set(['sw.js', ...shell])].sort();
const lines = files.map((f) => createHash('sha256').update(readFileSync(path.join(R, f))).digest('hex') + '  ' + f);
writeFileSync(path.join(R, 'HUELLAS.txt'), '# Despacho ' + ver + '\n' + lines.join('\n') + '\n');
console.log('HUELLAS.txt · ' + ver + ' · ' + files.length + ' ficheros');
