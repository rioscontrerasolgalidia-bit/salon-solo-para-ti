/* tienda.js: catálogo de productos con compra directa.
   Toda compra pasa por la función comprar(): hoy usa el link de pago de Mercado Pago
   de cada producto (o WhatsApp si no tiene link). Para pasar a un carrito con
   Checkout de Mercado Pago o Flow, se cambia SPT.pagos.modo en js/config.js y se
   completa Carrito.pagar(); las tarjetas no cambian. */
(() => {
const box = document.getElementById('prods');
if (!box) return;
const C = window.SPT, U = window.SPTU;
const { $, $$, esc, clp, wa, getJSON, cfg, ICON_WA } = U;
const PRINC = ['VERB', 'Olaplex', 'JUSTK'];
const NEC = { color: 'Color', volumen: 'Volumen', caida: 'Caída', reparacion: 'Reparación', hidratacion: 'Hidratación', rizos: 'Rizos' };
const dcto = p => (p.precioAnterior && p.precio && p.precioAnterior > p.precio) ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
const agotado = p => p.stock === 0;

/* ---- compra ---- */
const Carrito = {
  items: [],
  agregar(p) { this.items.push({ id: p.id, nombre: `${p.marca} ${p.nombre}`, precio: p.precio, cantidad: 1 }); },
  /* Pendiente: crear la preferencia de pago en un servidor (Mercado Pago Checkout Pro o Flow)
     y redirigir a su URL. Ver README, sección "Pasar a carrito". */
  pagar() { console.warn('Carrito: falta conectar el checkout (ver README).'); }
};
const comprar = p => {
  if (C.pagos?.modo === 'carrito') return { tipo: 'boton', texto: 'Agregar al carrito' };
  const href = p.linkPago || C.pagos?.linkGeneral;
  if (href) return { tipo: 'link', href, texto: 'Comprar ahora' };
  return { tipo: 'pendiente', texto: 'Comprar ahora' };
};
window.SPTcarrito = Carrito;

Promise.all([getJSON('data/productos.json'), cfg]).then(([list, c]) => {
  const banners = c.categoriasTienda || {};
  const q = new URLSearchParams(location.search);
  const f = { marca: q.get('marca') || '', nec: q.get('necesidad') || '', orden: 'destacados' };
  if (f.marca && !PRINC.includes(f.marca) && f.marca !== 'Otros' && !list.some(p => p.marca === f.marca)) f.marca = '';
  const marcas = [...PRINC, 'Otros'];
  const extra = f.marca && !marcas.includes(f.marca) ? [f.marca] : [];
  const btns = (k, opts, act) => [['', 'Todas'], ...opts].map(([v, t]) => `<button class="tab" data-k="${k}" data-v="${esc(v)}" aria-pressed="${v === act}">${esc(t)}</button>`).join('');
  $('#f-marca').innerHTML = btns('marca', [...marcas, ...extra].map(m => [m, m]), f.marca);
  $('#f-nec').innerHTML = btns('nec', Object.entries(NEC), f.nec);
  const coincideMarca = p => !f.marca || (f.marca === 'Otros' ? !PRINC.includes(p.marca) : p.marca === f.marca);
  const ordenar = arr => {
    const nul = (a, b, fn) => (a == null) - (b == null) || (a != null && b != null ? fn(a, b) : 0);
    const o = {
      destacados: (a, b) => (b.destacado === true) - (a.destacado === true),
      vendidos: (a, b) => nul(a.rankingVentas, b.rankingVentas, (x, y) => x - y),
      menor: (a, b) => nul(a.precio, b.precio, (x, y) => x - y),
      mayor: (a, b) => nul(a.precio, b.precio, (x, y) => y - x),
      az: (a, b) => (a.marca + ' ' + a.nombre).localeCompare(b.marca + ' ' + b.nombre, 'es')
    }[f.orden];
    return arr.map((p, i) => [p, i]).sort((a, b) => o(a[0], b[0]) || a[1] - b[1]).map(x => x[0]);
  };
  const tarjeta = p => {
    const d = dcto(p), ago = agotado(p), cp = comprar(p);
    const accion = ago ? `<span class="btn sm" aria-disabled="true">Agotado</span>`
      : cp.tipo === 'boton' ? `<button class="btn sm" data-add="${esc(p.id)}">${esc(cp.texto)}</button>`
      : cp.tipo === 'pendiente' ? `<button class="btn sm" type="button" data-pend>${esc(cp.texto)}</button>`
      : `<a class="btn sm" href="${esc(cp.href)}" target="_blank" rel="noopener">${esc(cp.texto)}</a>`;
    return `<article class="pr">
      <div class="foto${p.imagen2 ? ' doble' : ''}">
        <div class="etqs">${d ? `<span class="etq">${d}% OFF</span>` : ''}${ago ? '<span class="etq ago">Agotado</span>' : ''}${p.tipo === 'kit' ? '<span class="etq kit">Kit</span>' : ''}</div>
        ${p.imagen ? `<img src="${esc(p.imagen)}" alt="${esc(p.marca + ' ' + p.nombre)}" loading="lazy" decoding="async" width="600" height="600">` : `<div class="ph" role="img" aria-label="Foto pendiente">${esc(p.marca)}<small>[FOTO]</small></div>`}
        ${p.imagen2 ? `<img class="img2" src="${esc(p.imagen2)}" alt="" loading="lazy" decoding="async" width="600" height="600">` : ''}
      </div>
      <div class="in"><span class="marca">${esc(p.marca)}</span><h3>${esc(p.nombre)}</h3><p>${esc(p.paraQue)}</p>
      ${p.incluye ? `<p>Incluye: ${p.incluye.map(esc).join(', ')}</p>` : ''}
      <div class="pz"><b>${clp(p.precio)}</b>${p.precioAnterior ? `<s><span class="sr">Antes </span>${clp(p.precioAnterior)}</s>` : ''}</div>
      ${accion}
      ${ago ? '' : '<p class="nota">Pago seguro con Mercado Pago. Retiro en sucursal o envío a coordinar.</p>'}</div></article>`;
  };
  const draw = () => {
    const b = banners[f.nec || 'todas'] || banners.todas || {};
    $('#b-tit').textContent = f.marca && !f.nec ? (f.marca === 'Otros' ? 'Otras marcas' : f.marca) : (b.titulo || 'Tienda');
    $('#b-frase').textContent = b.frase || '';
    const vis = ordenar(list.filter(p => coincideMarca(p) && (!f.nec || (p.necesidades || []).includes(f.nec))));
    $('#n-prods').textContent = vis.length === 1 ? '1 producto' : vis.length + ' productos';
    box.innerHTML = vis.length ? vis.map(tarjeta).join('') : '<p class="vacio" style="grid-column:1/-1">No hay productos con ese filtro.</p>';
  };
  $('.filtros').addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (!b) return;
    f[b.dataset.k] = b.dataset.v;
    $$('.tab', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b));
    const u = new URL(location.href); u.searchParams.delete('marca'); u.searchParams.delete('necesidad');
    if (f.marca) u.searchParams.set('marca', f.marca); if (f.nec) u.searchParams.set('necesidad', f.nec);
    history.replaceState(null, '', u);
    draw();
  });
  $('#orden').addEventListener('change', e => { f.orden = e.target.value; draw(); });
  /* segunda foto al tocar en celular */
  box.addEventListener('touchstart', e => { const fo = e.target.closest('.foto.doble'); if (fo) fo.classList.toggle('ver2'); }, { passive: true });
  box.addEventListener('click', e => { if (e.target.closest('[data-pend]')) aviso('El pago con Mercado Pago estará disponible muy pronto.'); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { Carrito.agregar(list.find(p => p.id === b.dataset.add)); b.textContent = 'Agregado'; } });
  draw();
}).catch(() => U.fail(box, 'el catálogo'));

function aviso(txt) {
  document.querySelector('.toast.pago')?.remove();
  const t = document.createElement('div'); t.className = 'toast pago'; t.setAttribute('role', 'status');
  t.innerHTML = `<div><p>${esc(txt)}</p></div><button class="x" aria-label="Cerrar aviso">&times;</button>`;
  document.body.append(t); t.querySelector('.x').onclick = () => t.remove(); setTimeout(() => t.remove(), 4000);
}
})();
