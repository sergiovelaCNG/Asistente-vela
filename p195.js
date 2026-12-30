// Despacho · P195 (12/12/2026 · Sr. Vela): botón «Cerrar» (sin responder) junto a «Pasar» en Correo y Clientes.
// Usa el puente window.DP10 (pedirCierre/cierrePedido en app.js). Funciona con V10.0.x y con la capa V11.
// ---------- P195 · «Cerrar» junto a «Pasar» (Correo y Clientes) ----------
// Pide el cierre con la etiqueta «00 Cerrado» por la vía de siempre (tabla solicitudes → despacho-procesar → n8n D1). No envía nada.
(function () {
  'use strict';
  const D = window.DP10; if (!D || !D.pedirCierre) return;
  const esc = D.esc;
  const porEnlace = (u) => { const r = D.state.revision; return r && Array.isArray(r.pendientes_equipo) ? r.pendientes_equipo.find((p) => p.enlace === u) : null; };
  function boton(cont, enlace) {
    if (!cont || cont.querySelector('[data-v11cerrar],.v11cerr')) return;
    const ped = D.cierrePedido(enlace);
    if (ped && ped.estado === 'pendiente') { const s = document.createElement('span'); s.className = 'v11cerr' + (ped.estado === 'error' ? ' err' : ''); s.textContent = ped.estado === 'error' ? 'Cierre con error' : 'Cierre pedido'; if (ped.resultado) s.title = ped.resultado; cont.appendChild(s); return; }
    const b = document.createElement('button'); b.type = 'button'; b.className = cont.closest('#equipo, .casoacts') ? 'mini' : 'v10b'; { const tb = cont.parentElement && cont.parentElement.querySelector('b'); if (tb) b.dataset.t = tb.textContent; } b.dataset.v11cerrar = enlace; b.textContent = ped ? 'Reintentar cierre' : 'Cerrar'; if (ped && ped.resultado) b.title = 'El cierre anterior falló: ' + ped.resultado;
    b.title = 'Cerrar sin responder: pone «00 Cerrado» en el hilo y deja de contar como pendiente'; cont.appendChild(b);
  }
  function pintar() {
    document.querySelectorAll('#v10Correo .v10acts').forEach((c) => { const a = c.querySelector('a.v10b[href]'); if (a && c.querySelector('[data-v10fwd]')) boton(c, a.getAttribute('href')); });
    document.querySelectorAll('#equipo .eqbtns, .casoacts').forEach((c) => { const a = c.querySelector('a[href]'); if (a) boton(c, a.getAttribute('href')); });
  }
  let dlg = null, actual = null, previo = null;
  const aviso = (t, mal) => { const s = dlg.querySelector('.v11cSt'); s.textContent = t; s.classList.toggle('err', !!mal); }; // P246 F8
  function abrir(p) {
    actual = p; previo = document.activeElement;
    if (!dlg) {
      dlg = document.createElement('div'); dlg.className = 'v11ov'; dlg.hidden = true;
      dlg.innerHTML = '<div class="v11dlg" role="dialog" aria-modal="true" aria-labelledby="v11cT"><h2 id="v11cT">Cerrar sin responder</h2><p class="v11cA"></p>' +
        '<p class="v11cTx">Pone la etiqueta «00 Cerrado» en el hilo de Gmail y deja de contar como pendiente. No se envía nada al cliente. Si el cliente vuelve a escribir, se reabre solo.</p>' +
        '<fieldset><legend>Motivo</legend><div class="v11chips">' + ['Hablado por teléfono', 'Resuelto en persona', 'Contestado desde otro correo', 'Ya no procede'].map((m) => '<button type="button" aria-pressed="false" data-v11mot="' + m + '">' + m + '</button>').join('') + '</div>' +
        '<label class="v11lab" for="v11cOtro">Otro motivo</label><input id="v11cOtro" type="text" maxlength="140" autocomplete="off"></fieldset>' +
        '<p class="v11cSt" aria-live="polite"></p><div class="v11cBtns"><button type="button" class="v10b" data-v11c="no">Cancelar</button><button type="button" class="v10b pr" data-v11c="si">Cerrar hilo</button></div></div>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', async (e) => {
        if (e.target === dlg) return cerrarDlg();
        const m = e.target.closest('[data-v11mot]'); if (m) { const on = m.getAttribute('aria-pressed') !== 'true'; dlg.querySelectorAll('[data-v11mot]').forEach((x) => x.setAttribute('aria-pressed', 'false')); m.setAttribute('aria-pressed', String(on)); aviso(''); return; }
        const c = e.target.closest('[data-v11c]'); if (!c) return;
        if (c.dataset.v11c === 'no') return cerrarDlg();
        const si = dlg.querySelector('[data-v11c="si"]'); if (si.disabled) return;
        const chip = dlg.querySelector('[data-v11mot][aria-pressed="true"]'); const otro = dlg.querySelector('#v11cOtro').value.trim();
        if (!chip && !otro) { aviso('Falta el motivo: elige uno de arriba o escríbelo.', true); dlg.querySelector('[data-v11mot]').focus(); return; } // P246 (30/12/2026): sin motivo no se cierra
        si.disabled = true; aviso('Pidiendo el cierre…');
        const ok = await D.pedirCierre(actual, [chip ? chip.dataset.v11mot : '', otro].filter(Boolean).join(' · '));
        si.disabled = false; if (ok) cerrarDlg(); else aviso('No se pudo pedir. Inténtalo de nuevo.', true);
      });
      dlg.addEventListener('input', () => aviso(''));
      dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrarDlg(); } });
    }
    dlg.querySelector('.v11cA').innerHTML = '<b>' + esc(D.eqAsunto(p)) + '</b>' + (p.bandeja ? ' · bandeja ' + esc(p.bandeja) : '');
    dlg.querySelectorAll('[data-v11mot]').forEach((x) => x.setAttribute('aria-pressed', 'false')); dlg.querySelector('#v11cOtro').value = ''; aviso('');
    dlg.hidden = false; dlg.querySelector('[data-v11c="no"]').focus();
  }
  function cerrarDlg() { if (dlg) dlg.hidden = true; actual = null; if (previo && previo.focus) previo.focus(); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-v11cerrar]'); if (!b) return; const p = porEnlace(b.dataset.v11cerrar) || { enlace: b.dataset.v11cerrar, asunto: b.dataset.t || '' }; abrir(p); }); // V12: también Reclamaciones y Dinero
  const prev = D.render; D.render = function () { if (prev) prev.apply(this, arguments); try { pintar(); } catch (e) { console.error('V11 cerrar', e); } };
  try { pintar(); } catch (e) { /* */ }
})();
