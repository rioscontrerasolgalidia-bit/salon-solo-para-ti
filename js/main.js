/* main.js: base común de todas las páginas.
   Header, menú móvil a pantalla completa, barra de anuncios, footer, barra fija
   inferior, WhatsApp flotante, interruptores de secciones (data/config.json),
   galería con lightbox y sucursales. */
(() => {
const C = window.SPT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clp = n => (n == null || n === '') ? '[PRECIO]' : '$' + Number(n).toLocaleString('es-CL');
const wa = txt => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`;
const tel = 'tel:+' + C.whatsapp;
const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
const externa = () => C.reservas.proveedor !== 'whatsapp' && C.reservas.urlAgenda;
/* Enlace para reservar un servicio: agenda externa si está configurada, si no WhatsApp */
const reservaServicio = nombre => externa() ? C.reservas.urlAgenda : wa(`Hola, quiero reservar ${nombre}. ¿Qué disponibilidad tienen?`);
const reservarURL = hash => externa() ? C.reservas.urlAgenda : 'reservar.html' + (hash ? '#' + hash : '');
const foto = (src, alt, txt = '[FOTO]', attrs = '') => src
  ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${attrs}>`
  : `<div class="ph" role="img" aria-label="Foto pendiente: ${esc(alt)}">${esc(txt)}<small>[FOTO]</small></div>`;
const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.2-.2-.2-.5-.4Z"/></svg>';
const ICON_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* config.json: textos e interruptores. Si falla, todo queda visible. */
const cfg = getJSON('data/config.json').catch(() => ({ secciones: {} }));
window.SPTU = { $, $$, esc, clp, wa, tel, getJSON, reservarURL, reservaServicio, foto, ICON_WA, ICON_TEL, cfg, reduce };

const page = document.body.dataset.page;
const inicio = page === 'inicio' ? '' : 'index.html';
const links = [['Servicios', inicio + '#servicios'], ['Ofertas', inicio + '#ofertas'], ['Catálogo', 'catalogo.html', 'catalogo'], ['Academia', 'academia.html', 'academia'], ['Yesenia', inicio + '#sobre'], ['Preguntas', inicio + '#preguntas'], ['Sucursales', inicio + '#sucursales']];

/* header */
const hdr = $('#hdr');
if (hdr) hdr.innerHTML = `<div class="wrap">
  <a class="logo" href="index.html"><img src="img/logo/emblema.webp" alt="" width="44" height="44"><span>Solo Para Ti</span></a>
  <nav class="menu" aria-label="Principal">${links.map(([t, h, p]) => `<a href="${h}"${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn sm" href="${reservarURL()}">Reservar</a>
  <button class="hamb" id="hamb" aria-label="Abrir menú" aria-expanded="false" aria-controls="mmenu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>`;

/* menú móvil a pantalla completa */
const mm = document.createElement('nav');
mm.className = 'mmenu'; mm.id = 'mmenu'; mm.hidden = true; mm.setAttribute('aria-label', 'Menú');
mm.innerHTML = `<button class="cerrar" aria-label="Cerrar menú">&times;</button><span class="script">Solo Para Ti</span>${links.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}<a class="btn" href="${reservarURL()}">Reservar hora</a>`;
document.body.append(mm);
const hamb = $('#hamb');
const abrir = o => { mm.hidden = !o; document.body.classList.toggle('bloq', o); hamb?.setAttribute('aria-expanded', o); (o ? $('.cerrar', mm) : hamb)?.focus(); };
hamb?.addEventListener('click', () => abrir(true));
$('.cerrar', mm).addEventListener('click', () => abrir(false));
mm.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mm.hidden) abrir(false); });

/* footer, barra inferior y flotante */
const ft = $('#ft');
if (ft) ft.outerHTML = `<div class="aviso">Cupos limitados: las ofertas web valen solo reservando desde este sitio.</div>
<footer><div class="wrap">
 <div class="fl"><img src="img/logo/logo.webp" alt="Logo Solo Para Ti, Belleza y Estética" width="120" height="146"><p style="margin-top:12px">Centro de Estética y Belleza en Villa Alemana y San Felipe.</p></div>
 <div><h3>Contacto</h3><ul><li><a href="https://wa.me/${C.whatsapp}">WhatsApp ${esc(C.whatsappVisible)}</a></li><li><a href="${tel}">Llamar ${esc(C.whatsappVisible)}</a></li><li><a href="https://www.instagram.com/${C.instagram}/">Instagram @${esc(C.instagram)}</a></li></ul></div>
 <div><h3>Salón</h3><ul><li><a href="${inicio}#servicios">Servicios</a></li><li><a href="${inicio}#ofertas">Ofertas relámpago</a></li><li><a href="${inicio}#sobre">Sobre Yesenia</a></li><li><a href="${inicio}#equipo">Trabaja con nosotras</a></li><li><a href="${inicio}#sucursales">Sucursales</a></li><li><a href="${reservarURL()}">Reservar hora</a></li></ul></div>
 <div><h3>Más</h3><ul><li><a href="catalogo.html">Tienda de productos</a></li><li><a href="academia.html">Academia Solo Para Ti</a></li><li><a href="${inicio}#consejos">Consejos de belleza</a></li><li><a href="${inicio}#preguntas">Preguntas frecuentes</a></li></ul></div>
 <small>© ${new Date().getFullYear()} Salón Solo Para Ti</small></div></footer>`;
document.body.insertAdjacentHTML('beforeend', `<a class="wa" href="https://wa.me/${C.whatsapp}" aria-label="Escríbenos por WhatsApp">${ICON_WA}</a>`);

cfg.then(c => {
  const on = k => (c.secciones || {})[k] !== false;
  /* oculta las secciones desactivadas */
  $$('[data-sec]').forEach(el => { if (!on(el.dataset.sec)) el.hidden = true; });
  /* barra de anuncios */
  if (on('barraAnuncios') && c.anuncios?.length && hdr) {
    const msgs = [...c.anuncios, ...c.anuncios, ...c.anuncios];
    hdr.insertAdjacentHTML('beforebegin', `<div class="anuncios" role="region" aria-label="Anuncios"><div class="pista">${[...msgs, ...msgs].map((m, i) => `<span${i >= msgs.length ? ' aria-hidden="true"' : ''}>${esc(m)}</span>`).join('')}</div></div>`);
  }
  /* barra fija inferior en celular */
  if (on('barraInferior')) {
    document.body.insertAdjacentHTML('beforeend', `<div class="bfija"><a class="btn sec-b" href="${tel}">${ICON_TEL}Llamar</a><a class="btn" href="https://wa.me/${C.whatsapp}">${ICON_WA}Reservar por WhatsApp</a></div>`);
    document.body.classList.add('con-barra');
  }
});

const fail = (el, what) => { el.innerHTML = `<p class="vacio">No se pudo cargar ${what}. Escríbenos por <a href="https://wa.me/${C.whatsapp}">WhatsApp</a>.</p>`; };
window.SPTU.fail = fail;

/* galería + lightbox */
const gal = $('#gal');
if (gal) {
  const items = $$('button', gal);
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Foto ampliada');
  lb.innerHTML = '<button class="x" aria-label="Cerrar">&times;</button><button class="nv pv" aria-label="Anterior">&#8592;</button><figure style="margin:0"><img alt=""><p></p></figure><button class="nv nx" aria-label="Siguiente">&#8594;</button>';
  document.body.append(lb);
  let cur = 0, last;
  const open = i => { cur = (i + items.length) % items.length; const im = $('img', items[cur]); $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = im.alt; lb.classList.add('open'); $('.x', lb).focus(); };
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
})();
