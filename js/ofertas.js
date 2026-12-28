/* ofertas.js: ofertas relámpago (packs de servicios) desde data/ofertas.json.
   Oculta solas las vencidas o sin cupos, muestra el descuento, el contador y los cupos,
   y el botón abre WhatsApp con el nombre del pack y su código. */
(() => {
const vigente = (o, now = Date.now()) => new Date(o.inicio).getTime() <= now && new Date(o.fin).getTime() > now && (o.cupos == null || o.cupos > 0);
window.SPTofertaVigente = vigente;
const box = document.getElementById('lista-ofertas');
if (!box) return;
const { esc, clp, getJSON, foto, wa } = window.SPTU;
const pad = n => String(n).padStart(2, '0');
const dcto = o => (o.precioAnterior && o.precioOferta && o.precioAnterior > o.precioOferta) ? '-' + Math.round((1 - o.precioOferta / o.precioAnterior) * 100) + '%' : null;
const msg = o => `Hola, quiero reservar la oferta web "${o.nombre}" (código ${o.codigo})${o.sucursal && o.sucursal !== 'Ambas' ? ' en ' + o.sucursal : ''}. ¿Qué horas tienen disponibles?`;

getJSON('data/ofertas.json').then(list => {
  window.SPTofertas = list.filter(o => vigente(o));
  const render = () => {
    const vis = list.filter(o => vigente(o));
    if (!vis.length) { box.innerHTML = '<p class="vacio">Por ahora no hay ofertas relámpago activas. Síguenos en Instagram para enterarte de las próximas.</p>'; return false; }
    box.innerHTML = vis.map(o => { const d = dcto(o); return `<article class="of" data-fin="${esc(o.fin)}">
      <div class="of-foto">${foto(o.imagen, o.nombre, o.nombre)}<span class="dcto">${d ? esc(d) : '-[X]%'}</span></div>
      <div class="of-body">
        <span class="of-tag">Solo web · ${o.sucursal === 'Ambas' ? 'Ambas sucursales' : esc(o.sucursal)}</span>
        <h3>${esc(o.nombre)}</h3>
        <ul class="incl" aria-label="Incluye">${(o.serviciosIncluidos || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <div class="precios"><s><span class="sr">Antes </span>${clp(o.precioAnterior)}</s><b>${clp(o.precioOferta)}</b></div>
        <div class="reloj" role="timer" aria-label="Tiempo restante de la oferta"><div><b data-u="d">--</b><small>días</small></div><div><b data-u="h">--</b><small>horas</small></div><div><b data-u="m">--</b><small>min</small></div><div><b data-u="s">--</b><small>seg</small></div></div>
        <p class="cupos">${o.cupos == null ? '<strong>Cupos limitados</strong>' : `Quedan <strong>${esc(o.cupos)} ${o.cupos == 1 ? 'cupo' : 'cupos'}</strong>`}</p>
        <a class="btn" href="${wa(msg(o))}">Reservar con esta oferta</a>
      </div></article>`; }).join('');
    window.SPTcarrusel?.(box);
    return true;
  };
  if (!render()) return;
  const tick = () => {
    const now = Date.now(); let vencio = false;
    box.querySelectorAll('.of').forEach(c => {
      const ms = new Date(c.dataset.fin).getTime() - now;
      if (ms <= 0) { vencio = true; return; }
      const t = Math.floor(ms / 1000), v = { d: Math.floor(t / 86400), h: pad(Math.floor(t % 86400 / 3600)), m: pad(Math.floor(t % 3600 / 60)), s: pad(t % 60) };
      c.querySelectorAll('[data-u]').forEach(b => { b.textContent = v[b.dataset.u]; });
    });
    if (vencio) render();
  };
  tick();
  const timer = setInterval(tick, 1000);
  window.addEventListener('pagehide', () => clearInterval(timer));
}).catch(() => { box.innerHTML = '<p class="vacio">No se pudieron cargar las ofertas.</p>'; });
})();
