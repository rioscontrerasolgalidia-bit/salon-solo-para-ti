/* main.js: header, menú, footer, WhatsApp flotante y render de servicios,
   galería, sucursales, catálogo y academia (según lo que exista en cada página). */
(() => {
const C = window.SPT;
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clp = n => (n == null || n === '') ? '[PRECIO]' : '$' + Number(n).toLocaleString('es-CL');
const wa = txt => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`;
const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
const reservarURL = hash => (C.reservas.proveedor !== 'whatsapp' && C.reservas.urlAgenda) ? C.reservas.urlAgenda : 'reservar.html' + (hash ? '#' + hash : '');
const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.2-.2-.2-.5-.4Z"/></svg>';
window.SPTU = { $, esc, clp, wa, getJSON, reservarURL, ICON_WA };

/* header */
const page = document.body.dataset.page;
const inicio = page === 'inicio' ? '' : 'index.html';
const links = [['Servicios', inicio + '#servicios'], ['Ofertas', inicio + '#ofertas'], ['Catálogo', 'catalogo.html', 'catalogo'], ['Academia', 'academia.html', 'academia'], ['Sucursales', inicio + '#sucursales']];
const hdr = $('#hdr');
if (hdr) hdr.innerHTML = `<div class="wrap">
  <a class="logo" href="index.html"><img src="img/logo/emblema.webp" alt="" width="44" height="44"><span>Solo Para Ti</span></a>
  <nav class="menu" id="menu" aria-label="Principal">${links.map(([t, h, p]) => `<a href="${h}"${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn sm" href="${reservarURL()}">Reservar</a>
  <button class="hamb" id="hamb" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;
const hamb = $('#hamb'), menu = $('#menu');
hamb?.addEventListener('click', () => { const o = menu.classList.toggle('open'); hamb.setAttribute('aria-expanded', o); hamb.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú'); });
menu?.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); hamb.setAttribute('aria-expanded', false); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('open')) { menu.classList.remove('open'); hamb.setAttribute('aria-expanded', false); hamb.focus(); } });

/* footer + flotante */
const ft = $('#ft');
if (ft) ft.outerHTML = `<div class="aviso">Cupos limitados: las ofertas web valen solo reservando desde este sitio.</div>
<footer><div class="wrap">
 <div class="fl"><img src="img/logo/logo.webp" alt="Logo Solo Para Ti, Belleza y Estética" width="120" height="146"><p style="margin-top:12px">Centro de Estética y Belleza en Villa Alemana y San Felipe.</p></div>
 <div><h3>Contacto</h3><ul><li><a href="https://wa.me/${C.whatsapp}">WhatsApp ${esc(C.whatsappVisible)}</a></li><li><a href="https://www.instagram.com/${C.instagram}/">Instagram @${esc(C.instagram)}</a></li></ul></div>
 <div><h3>Salón</h3><ul><li><a href="${inicio}#servicios">Servicios</a></li><li><a href="${inicio}#ofertas">Ofertas relámpago</a></li><li><a href="${inicio}#sucursales">Sucursales</a></li><li><a href="${reservarURL()}">Reservar hora</a></li></ul></div>
 <div><h3>Más</h3><ul><li><a href="catalogo.html">Catálogo de productos</a></li><li><a href="academia.html">Academia Solo Para Ti</a></li><li><a href="${inicio}#galeria">Galería</a></li></ul></div>
 <small>© ${new Date().getFullYear()} Salón Solo Para Ti</small></div></footer>`;
document.body.insertAdjacentHTML('beforeend', `<a class="wa" href="https://wa.me/${C.whatsapp}" aria-label="Escríbenos por WhatsApp">${ICON_WA}</a>`);

const fail = (el, what) => { el.innerHTML = `<p class="vacio">No se pudo cargar ${what}. Escríbenos por <a href="https://wa.me/${C.whatsapp}">WhatsApp</a>.</p>`; };

/* servicios */
const sv = $('#svc');
if (sv) getJSON('data/servicios.json').then(cats => {
  const tabs = $('#svc-tabs');
  tabs.innerHTML = cats.map((c, i) => `<button class="tab" role="tab" id="t-${esc(c.id)}" aria-controls="svc" aria-selected="${i === 0}">${esc(c.nombre)}</button>`).join('');
  const show = i => {
    const c = cats[i];
    [...tabs.children].forEach((b, j) => b.setAttribute('aria-selected', j === i));
    sv.setAttribute('aria-labelledby', 't-' + c.id);
    sv.innerHTML = `<div class="cat-foto">${c.imagen ? `<img src="${esc(c.imagen)}" alt="${esc(c.nombre)} en Salón Solo Para Ti" loading="lazy">` : `<div class="ph" role="img" aria-label="Foto pendiente">${esc(c.nombre)}</div>`}</div>
    <ul class="lista">${c.servicios.map(s => `<li><div><h3>${esc(s.nombre)}</h3>${s.descripcion ? `<p>${esc(s.descripcion)}</p>` : ''}</div>
      <div class="desde">desde<b>${clp(s.precioDesde)}</b></div>
      ${s.detalle ? `<div class="zonas">${s.detalle.map(z => `<span>${esc(z)}</span>`).join('')}</div>` : ''}
      <a class="btn sm sec-b" href="${reservarURL('servicio-' + c.id + '--' + s.id)}">Reservar</a></li>`).join('')}</ul>`;
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) show([...tabs.children].indexOf(b)); });
  tabs.addEventListener('keydown', e => { const i = [...tabs.children].findIndex(b => b.getAttribute('aria-selected') === 'true'); const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + cats.length) % cats.length; show(n); tabs.children[n].focus(); } });
  show(0);
}).catch(() => fail(sv, 'los servicios'));

/* galería + lightbox */
const gal = $('#gal');
if (gal) {
  const items = [...gal.querySelectorAll('button')];
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Foto ampliada');
  lb.innerHTML = '<button class="x" aria-label="Cerrar">&times;</button><button class="nv pv" aria-label="Anterior">&#8592;</button><figure style="margin:0"><img alt=""><p></p></figure><button class="nv nx" aria-label="Siguiente">&#8594;</button>';
  document.body.append(lb);
  let cur = 0, last;
  const open = i => { cur = (i + items.length) % items.length; const im = items[cur].querySelector('img'); $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = items[cur].querySelector('figcaption')?.textContent || im.alt; lb.classList.add('open'); $('.x', lb).focus(); };
  const close = () => { lb.classList.remove('open'); last?.focus(); };
  items.forEach((b, i) => b.addEventListener('click', () => { last = b; open(i); }));
  $('.x', lb).addEventListener('click', close);
  $('.pv', lb).addEventListener('click', () => open(cur - 1));
  $('.nx', lb).addEventListener('click', () => open(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1); });
}

/* sucursales */
const sc = $('#sucs');
if (sc) getJSON('data/sucursales.json').then(list => {
  sc.innerHTML = list.map(s => {
    const q = encodeURIComponent(s.direccion.startsWith('[') ? s.mapa : `${s.direccion}, ${s.comuna}, Chile`);
    return `<article class="suc">
      <iframe title="Mapa sucursal ${esc(s.nombre)}" src="https://maps.google.com/maps?q=${q}&z=14&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <div class="in"><h3>${esc(s.nombre)}</h3><dl><dt>Dirección</dt><dd>${esc(s.direccion)}, ${esc(s.comuna)}</dd><dt>Horario</dt><dd>${esc(s.horario)}</dd></dl>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn sm" href="${wa(`Hola, tengo una consulta para la sucursal ${s.nombre}.`)}">${ICON_WA}WhatsApp</a>
      <a class="btn sm sec-b" href="https://www.google.com/maps/search/?api=1&query=${q}">Cómo llegar</a></div></div></article>`;
  }).join('');
}).catch(() => fail(sc, 'las sucursales'));

/* catálogo */
const pr = $('#prods');
if (pr) getJSON('data/productos.json').then(list => {
  const NEC = { color: 'Color', volumen: 'Volumen', caida: 'Caída', reparacion: 'Reparación', hidratacion: 'Hidratación', rizos: 'Rizos' };
  const marcas = [...new Set(list.map(p => p.marca))];
  const f = { marca: '', nec: '' };
  const btns = (k, opts) => [['', 'Todas'], ...opts].map(([v, t]) => `<button class="tab" data-k="${k}" data-v="${esc(v)}" aria-pressed="${v === ''}">${esc(t)}</button>`).join('');
  $('#f-marca').innerHTML = btns('marca', marcas.map(m => [m, m]));
  $('#f-nec').innerHTML = btns('nec', Object.entries(NEC));
  const draw = () => {
    const vis = list.filter(p => (!f.marca || p.marca === f.marca) && (!f.nec || p.necesidades.includes(f.nec)));
    $('#n-prods').textContent = vis.length === 1 ? '1 producto' : vis.length + ' productos';
    pr.innerHTML = vis.length ? vis.map(p => `<article class="pr">
      ${p.imagen ? `<img src="${esc(p.imagen)}" alt="${esc(p.marca + ' ' + p.nombre)}" loading="lazy" width="600" height="600">` : `<div class="ph" role="img" aria-label="Foto pendiente">${esc(p.marca)}</div>`}
      <div class="in"><span class="marca">${esc(p.marca)}</span><h3>${esc(p.nombre)}</h3><p>${esc(p.paraQue)}</p><span class="pz">${clp(p.precio)}</span>
      <a class="btn sm" href="${wa(`Hola, lo quiero: ${p.marca} ${p.nombre}. ¿Está disponible?`)}">Lo quiero</a></div></article>`).join('')
      : '<p class="vacio" style="grid-column:1/-1">No hay productos con ese filtro.</p>';
  };
  $('.filtros').addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; f[b.dataset.k] = b.dataset.v; b.parentElement.querySelectorAll('.tab').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();
}).catch(() => fail(pr, 'el catálogo'));
const gift = $('#gift-btn');
if (gift) gift.href = wa('Hola, quiero comprar una Gift Card digital de Solo Para Ti.');

/* academia */
const cu = $('#cursos');
if (cu) getJSON('data/cursos.json').then(list => {
  cu.innerHTML = list.map(c => `<article class="cu">
    ${c.imagen ? `<img src="${esc(c.imagen)}" alt="${esc(c.nombre)}" loading="lazy">` : `<div class="ph" role="img" aria-label="Foto pendiente">Academia</div>`}
    <div class="in"><span class="tipo">${esc(c.tipo)}</span><h3>${esc(c.nombre)}</h3><p>${esc(c.resumen)}</p>
    <div class="chips">${c.datos.map(d => `<span>${esc(d)}</span>`).join('')}</div>
    ${c.malla.length ? `<h4>${c.id === 'salones' ? 'Incluye' : 'Malla'}</h4><ol>${c.malla.map(m => `<li>${esc(m)}</li>`).join('')}</ol>` : ''}
    <p><strong>Valor:</strong> ${clp(c.precio)}</p>
    <a class="btn" href="${wa(`Hola, quiero inscribirme en: ${c.nombre}. ¿Me envían información?`)}">Quiero inscribirme</a></div></article>`).join('');
}).catch(() => fail(cu, 'los cursos'));
})();
