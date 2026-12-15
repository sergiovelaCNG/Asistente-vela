# Publicar Despacho

1. `node pruebas/estaticas.mjs` sin fallos (también corre sola en GitHub en cada subida).
2. Banco en navegador con datos ficticios: `node pruebas/navegador.cjs` (necesita Playwright y Chrome).
3. Subir la versión en `index.html` (`despacho-version`) y la caché en `sw.js` (`CACHE`); deben coincidir.
4. `node pruebas/huellas.mjs` para regenerar `HUELLAS.txt`.
5. Mensaje del commit: `Pnnn · Vx.y · despacho-vNN · qué cambia`.
6. Tras publicar, comprobar que las huellas de lo servido coinciden con `HUELLAS.txt`.

Marcha atrás: volver a publicar el commit anterior (cambia la caché, así que los dispositivos recogen la versión anterior al abrir).
