# P261 · Inicio y Supervisor de Despacho · PREPARADO, SIN PUBLICAR (01/01/2027)
Base: web publicada despacho-v156 (huellas comprobadas el 01/01/2027).
## Alcance
Inicio: foto, «Decide hoy» (máximo 3), próximas citas, un solo «Cómo va el centro» y «Para mirar». «Driving Range, buggies y Aurora» plegada.
Supervisor: arriba lo que falla y lo que espera decisión; el resto plegado.
«Lo normal» en Reservas, Clases y Fitting: tabla reservas_historico, ocho últimos días iguales de la semana, a la misma hora (±70 min), mínimo cinco días.
## Exclusiones
Ventas y alquileres sin rango (necesitan permiso de lectura en Supabase). Sin periodos, buggies, pestaña Ventas, modo visitas ni «Nueva». No toca Supabase, n8n ni permisos.
## Cómo subir
Los 5 ficheros de `subir/` a la raíz del repositorio (caché despacho-v158). Después, comparar huellas con SHA256.txt.
## Marcha atrás
Los 5 ficheros de `marcha-atras/` (los publicados hoy, caché despacho-v159). Siguiente caché libre: v160.
## Pruebas (datos inventados)
pru.cjs a 1360, 390 y 820: sin fallos. par.cjs a 1360 y 390: los botones de otras nueve pantallas, iguales que en la versión publicada; madrugada y modo claro.
Sin probar: sesión real y iPhone.
