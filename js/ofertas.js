/* ofertas.js: lee data/ofertas.json, oculta las vencidas o sin cupos,
   muestra el contador regresivo y lleva a la reserva con la oferta preseleccionada. */
(() => {
const vigente = (o, now = Date.now()) => new Date(o.inicio).getTime() <= now && new Date(o.fin).getTime() > now && (o.cupos == null || o.cupos > 0);
window.SPTofertaVigente = vigente;
const box = document.getElementById('lista-ofertas');
if (!box) return;
const { esc, clp, getJSON, reservarURL } = window.SPTU;
const pad = n => String(n).padStart(2, '0');

getJSON('data/ofertas.json').then(list => {
  const render = () => {
    const vis = list.filter(o => vigente(o));
    if (!vis.length) { box.innerHTML = '<p class="vacio" style="grid-column:1/-1">Por ahora no hay ofertas relámpago activas. Síguenos en Instagram para enterarte de las próximas.</p>'; return false; }
    box.innerHTML = vis.map(o => `<article class="of" data-fin="${esc(o.fin)}">
      ${o.imagen ? `<img class="of-img" src="${esc(o.imagen)}" alt="${esc(o.servicio)}" loading="lazy" width="800" height="450">` : ''}
      <div class="of-body">
        <span class="of-tag">Precio web · ${esc(o.sucursal)}</span>
        <h3>${esc(o.servicio)}</h3>
        <div class="precios">${o.precioNormal != null ? `<s aria-label="Precio normal ${clp(o.precioNormal)}">${clp(o.precioNormal)}</s>` : `<s>${clp(null)}</s>`}<b>${clp(o.precioWeb)}</b></div>
        <div class="reloj" role="timer" aria-label="Tiempo restante de la oferta"><div><b data-u="d">--</b><small>días</small></div><div><b data-u="h">--</b><small>horas</small></div><div><b data-u="m">--</b><small>min</small></div><div><b data-u="s">--</b><small>seg</small></div></div>
        <p class="cupos">${o.cupos == null ? '<strong>Cupos limitados</strong>' : `Quedan <strong>${esc(o.cupos)} ${o.cupos == 1 ? 'cupo' : 'cupos'}</strong>`}</p>
        <a class="btn" href="${reservarURL('oferta-' + o.id)}">Reservar con este precio</a>
      </div></article>`).join('');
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
