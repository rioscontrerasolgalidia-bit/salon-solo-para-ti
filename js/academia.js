/* academia.js: certificación, formación avanzada, próxima masterclass y carrusel de promociones. */
(() => {
const U = window.SPTU;
const { $, esc, wa, getJSON, cfg, fail } = U;

cfg.then(c => { const f = $('#prox-fecha'); if (f) f.textContent = `${c.proximaMasterclass || '[FECHA]'} Próxima Masterclass`; });
const pb = $('#prox-btn'); if (pb) pb.href = wa('Hola, quiero reservar mi cupo en la próxima Masterclass.');

const tarjeta = c => `<article class="cu">
  ${c.imagen ? `<img src="${esc(c.imagen)}" alt="${esc(c.nombre)}" loading="lazy">` : `<div class="ph" role="img" aria-label="Foto pendiente">Academia<small>[FOTO]</small></div>`}
  <div class="in"><div class="chips"><span class="tipo">${esc(c.tipo)}${c.certificado ? ' · Con certificado' : ''}</span>${c.modalidad ? `<span class="modal${/online/i.test(c.modalidad) && !c.modalidad.startsWith('[') ? ' on' : ''}">${esc(c.modalidad)}</span>` : ''}</div><h3>${esc(c.nombre)}</h3><p>${esc(c.resumen)}</p>
  ${c.certificadoPor ? `<div class="cert">${c.logoCertificado ? `<img src="${esc(c.logoCertificado)}" alt="Logo ${esc(c.certificadoPor)}" width="120" height="60" loading="lazy" onerror="this.remove()">` : ''}<span>Certificado avalado por <strong>${esc(c.certificadoPor)}</strong></span></div>` : ''}
  <div class="chips">${c.datos.map(d => `<span>${esc(d)}</span>`).join('')}</div>
  ${c.malla.length ? `<h4>Malla</h4><ol>${c.malla.map(m => `<li>${esc(m)}</li>`).join('')}</ol>` : ''}
  <a class="btn" href="${wa(`Hola, quiero inscribirme en: ${c.nombre}. ¿Me envían información?`)}">${c.seccion === 'certificacion' ? 'Consultar ahora' : 'Reservar mi cupo'}</a></div></article>`;

const ce = $('#certificacion-lista'), av = $('#avanzada-lista');
getJSON('data/cursos.json').then(list => {
  if (ce) ce.innerHTML = list.filter(c => c.seccion === 'certificacion').map(tarjeta).join('') || '<p class="vacio">Pronto nuevos cursos.</p>';
  if (av) { av.innerHTML = list.filter(c => c.seccion !== 'certificacion').map(tarjeta).join('') || '<p class="vacio">Pronto nuevas fechas.</p>'; window.SPTcarrusel(av, { centro: true }); }
}).catch(() => { if (ce) fail(ce, 'los cursos'); });

const pr = $('#promos');
if (pr) getJSON('data/promos-academia.json').then(list => {
  pr.innerHTML = list.map(p => {
    const href = p.enlace === 'whatsapp' ? wa(p.mensaje || `Hola, quiero información sobre: ${p.titulo}`) : p.enlace;
    return `<article class="promo"><div class="img">${p.imagen ? `<img src="${esc(p.imagen)}" alt="${esc(p.alt)}" loading="lazy">` : `<div class="ph" role="img" aria-label="${esc(p.alt)}">${esc(p.titulo)}<small>[IMAGEN]</small></div>`}</div>
      <div class="in"><a class="btn sm" href="${esc(href)}">${esc(p.boton)}</a></div></article>`;
  }).join('');
  window.SPTcarrusel(pr, { auto: 5000 });
}).catch(() => fail(pr, 'las promociones'));
})();
