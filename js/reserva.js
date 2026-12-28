/* reserva.js: formulario de reserva.
   Llega con #oferta-<id> o #servicio-<categoria>--<servicio> para preseleccionar.
   Al enviar valida y abre WhatsApp con un mensaje ordenado.
   Para usar AgendaPro o Reservo, cambia SPT.reservas en js/config.js. */
(() => {
const form = document.getElementById('reserva');
if (!form) return;
const C = window.SPT, { $, esc, clp, getJSON } = window.SPTU;

if (C.reservas.proveedor !== 'whatsapp' && C.reservas.urlAgenda) {
  $('#agenda-externa').hidden = false;
  $('#agenda-externa a').href = C.reservas.urlAgenda;
}

const f = form.elements;
let cats = [], ofertas = [], oferta = null;
const hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
f.fecha.min = hoy.toISOString().slice(0, 10);

const fillServ = (catId, servId) => {
  const c = cats.find(x => x.id === catId);
  f.servicio.innerHTML = '<option value="">Elige un servicio</option>' + (c ? c.servicios.map(s => `<option value="${esc(s.id)}">${esc(s.nombre)}</option>`).join('') : '');
  f.servicio.disabled = !c;
  if (servId) f.servicio.value = servId;
};
const showOferta = () => {
  const b = $('#oferta-box');
  if (!oferta) { b.hidden = true; f.codigo.value = ''; return; }
  b.hidden = false;
  $('#oferta-txt').innerHTML = `<b>Oferta web: ${esc(oferta.nombre)}</b><span>${esc((oferta.serviciosIncluidos || []).join(' + '))}</span><span>Precio oferta ${clp(oferta.precioOferta)} · Código <strong>${esc(oferta.codigo)}</strong></span>`;
  f.codigo.value = oferta.codigo;
};

Promise.all([getJSON('data/servicios.json'), getJSON('data/ofertas.json'), getJSON('data/sucursales.json')]).then(([s, o, suc]) => {
  cats = s; ofertas = o.filter(x => window.SPTofertaVigente ? window.SPTofertaVigente(x) : true);
  f.sucursal.innerHTML = '<option value="">Elige una sucursal</option>' + suc.map(x => `<option>${esc(x.nombre)}</option>`).join('');
  f.categoria.innerHTML = '<option value="">Elige una categoría</option>' + cats.map(c => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join('');
  fillServ('');
  applyHash();
}).catch(() => { $('#form-err').textContent = 'No se pudieron cargar los servicios. Escríbenos directo por WhatsApp.'; });

function applyHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('oferta-')) {
    oferta = ofertas.find(o => o.id === h.slice(7)) || null;
    if (oferta) {
      /* si el id de la oferta coincide con un servicio, se preselecciona */
      for (const c of cats) { const s = c.servicios.find(x => x.id === oferta.id); if (s) { f.categoria.value = c.id; fillServ(c.id, s.id); break; } }
      if (oferta.sucursal && oferta.sucursal !== 'Ambas') f.sucursal.value = oferta.sucursal;
    }
  } else if (h.startsWith('servicio-')) {
    const [cid, sid] = h.slice(9).split('--');
    if (cats.some(c => c.id === cid)) { f.categoria.value = cid; fillServ(cid, sid); }
  }
  showOferta();
}
window.addEventListener('hashchange', applyHash);
f.categoria.addEventListener('change', () => fillServ(f.categoria.value));
$('#quitar-oferta').addEventListener('click', () => { oferta = null; showOferta(); history.replaceState(null, '', location.pathname); });

/* validación */
const rules = {
  sucursal: v => v ? '' : 'Elige una sucursal.',
  categoria: v => (v || oferta) ? '' : 'Elige una categoría.',
  servicio: v => (v || oferta) ? '' : 'Elige un servicio.',
  fecha: v => !v ? 'Elige una fecha.' : (v < f.fecha.min ? 'La fecha no puede ser anterior a hoy.' : ''),
  bloque: v => v ? '' : 'Elige mañana o tarde.',
  nombre: v => v.trim().length >= 2 ? '' : 'Escribe tu nombre.',
  telefono: v => /^(\+?56)?\s*9\s*\d{4}\s*\d{4}$/.test(v.replace(/[\s-]/g, ' ').trim()) ? '' : 'Escribe un celular chileno, por ejemplo +56 9 1234 5678.'
};
const check = k => {
  const msg = rules[k](f[k].value || '');
  const el = $('#e-' + k); el.textContent = msg;
  const ctrl = k === 'bloque' ? form.querySelectorAll('[name=bloque]') : [f[k]];
  ctrl.forEach(c => c.setAttribute('aria-invalid', !!msg));
  return !msg;
};
Object.keys(rules).forEach(k => (k === 'bloque' ? form.querySelectorAll('[name=bloque]') : [f[k]]).forEach(c => c.addEventListener('change', () => check(k))));

form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = Object.keys(rules).filter(k => !check(k));
  if (bad.length) { (bad[0] === 'bloque' ? form.querySelector('[name=bloque]') : f[bad[0]]).focus(); return; }
  const cat = cats.find(c => c.id === f.categoria.value);
  const serv = cat?.servicios.find(s => s.id === f.servicio.value);
  const que = oferta ? `el pack "${oferta.nombre}"` : serv.nombre;
  const fecha = new Date(f.fecha.value + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const lineas = [
    `Hola, quiero reservar ${que} en ${f.sucursal.value}${oferta ? ` con la oferta web ${oferta.codigo}` : ''}.`,
    '',
    oferta ? `• Oferta web: ${oferta.nombre} · código ${oferta.codigo} (${clp(oferta.precioOferta)})` : null,
    oferta ? `• Incluye: ${(oferta.serviciosIncluidos || []).join(', ')}` : null,
    serv ? `• Servicio: ${cat.nombre} / ${serv.nombre}` : null,
    `• Sucursal: ${f.sucursal.value}`,
    `• Fecha preferida: ${fecha}`,
    `• Bloque: ${f.bloque.value}`,
    `• Nombre: ${f.nombre.value.trim()}`,
    `• Teléfono: ${f.telefono.value.trim()}`
  ].filter(l => l !== null);
  const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(lineas.join('\n'))}`;
  $('#ok').hidden = false;
  $('#ok a').href = url;
  window.location.href = url;
});
})();
