/* inicio.js: secciones de la página principal.
   Portada (video o foto), servicios destacados, "Quiero…", servicios por categoría,
   carrusel de marcas, "¿Para quién?", equipo, consejos, preguntas y la ventanita de ofertas. */
(() => {
const U = window.SPTU, C = window.SPT;
const { $, $$, esc, getJSON, foto, wa, reservaServicio, ICON_WA, cfg, reduce, fail } = U;

/* portada: textos de config.json y video si existe */
cfg.then(c => {
  const p = c.portada || {};
  if (p.titulo) $('#p-titulo').textContent = p.titulo;
  if (p.subtitulo) $('#p-sub').textContent = p.subtitulo;
  if (p.imagenEscritorio) $('#p-src').srcset = p.imagenEscritorio;
  if (p.imagenMovil) $('#p-img').src = p.imagenMovil;
  if (p.video && !reduce && !navigator.connection?.saveData) {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, preload: 'metadata', poster: p.imagenEscritorio || '' });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.addEventListener('error', () => v.remove(), true);
    v.addEventListener('loadeddata', () => { $('.portada picture').after(v); v.play().catch(() => {}); }, { once: true });
    v.src = p.video;
  }
  /* para quién */
  const pq = $('#paraq-lista');
  if (pq && c.paraQuien) pq.innerHTML = c.paraQuien.map(t => `<li>${esc(t)}</li>`).join('');
  /* ventanita de ofertas: una vez por visita, solo si hay ofertas vigentes */
  const vt = c.ventanita || {};
  if ((c.secciones || {}).ventanita === false) return;
  let visto = false; try { visto = sessionStorage.getItem('spt-ventanita') === '1'; } catch (e) {}
  if (visto) return;
  setTimeout(() => {
    if (!(window.SPTofertas || []).length) return;
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<img src="img/logo/emblema.webp" alt=""><div><p>${esc(vt.texto || 'Tienes ofertas relámpago disponibles reservando por la web')}</p><a href="#ofertas">${esc(vt.enlace || 'Ver tus ofertas')}</a></div><button class="x" aria-label="Cerrar aviso">&times;</button>`;
    document.body.append(t);
    const cerrar = () => { t.remove(); try { sessionStorage.setItem('spt-ventanita', '1'); } catch (e) {} };
    $('.x', t).addEventListener('click', cerrar);
    $('a', t).addEventListener('click', cerrar);
  }, (vt.segundos || 4) * 1000);
});

/* servicios destacados */
const dst = $('#destacados');
if (dst) getJSON('data/destacados.json').then(list => {
  dst.innerHTML = list.map(d => `<article class="dst">${foto(d.imagen, d.titulo, d.titulo)}
    <div class="in"><small>${esc(d.subtitulo)}</small><h3>${esc(d.titulo)}</h3><p>${esc(d.beneficio)}</p>
    ${d.enlace ? `<a class="btn sm" href="${esc(d.enlace)}">Ver la Academia</a>` : `<a class="btn sm" href="${reservaServicio(d.servicio)}">${ICON_WA}Reservar por WhatsApp</a>`}</div></article>`).join('');
  window.SPTcarrusel(dst);
}).catch(() => fail(dst, 'los servicios destacados'));

/* "Quiero…" */
const qt = $('#q-tabs'), qc = $('#q-card');
if (qt) getJSON('data/necesidades.json').then(list => {
  qt.innerHTML = list.map((n, i) => `<button class="tab" role="tab" id="q-${esc(n.id)}" aria-controls="q-card" aria-selected="${i === 0}">${esc(n.pestana)}</button>`).join('');
  const show = (i, anim) => {
    const n = list[i];
    [...qt.children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    qc.setAttribute('aria-labelledby', 'q-' + n.id);
    qc.className = 'qcard' + (anim ? ' anim' : '');
    qc.innerHTML = `<div class="marca-agua" aria-hidden="true">${Array(4).fill(`<span>${esc(n.palabra)} ${esc(n.palabra)} ${esc(n.palabra)}</span>`).join('')}</div>
      <div class="foto">${foto(n.imagen, n.servicio, n.palabra)}</div>
      <h3>${esc(n.servicio)}</h3><p>${esc(n.descripcion)}</p>
      <a class="btn" href="${reservaServicio(n.servicio)}">${ICON_WA}Reservar este servicio</a>`;
  };
  qt.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) show([...qt.children].indexOf(b), true); });
  qt.addEventListener('keydown', e => { const i = [...qt.children].findIndex(b => b.getAttribute('aria-selected') === 'true'); const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + list.length) % list.length; show(n, true); qt.children[n].focus(); } });
  show(0);
}).catch(() => fail(qc, 'las recomendaciones'));

/* servicios por categoría (sin precios) */
const sv = $('#svc');
if (sv) getJSON('data/servicios.json').then(cats => {
  const tabs = $('#svc-tabs');
  tabs.innerHTML = cats.map((c, i) => `<button class="tab" role="tab" id="t-${esc(c.id)}" aria-controls="svc" aria-selected="${i === 0}">${esc(c.nombre)}</button>`).join('');
  const show = i => {
    const c = cats[i];
    [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    sv.setAttribute('aria-labelledby', 't-' + c.id);
    sv.innerHTML = `<div class="cat-foto">${foto(c.imagen, c.nombre + ' en Salón Solo Para Ti', c.nombre)}</div>
    <ul class="lista">${c.servicios.map(s => `<li><div><h3>${esc(s.nombre)}</h3>${s.descripcion ? `<p>${esc(s.descripcion)}</p>` : ''}</div>
      ${s.detalle ? `<div class="zonas">${s.detalle.map(z => `<span>${esc(z)}</span>`).join('')}</div>` : ''}
      <a class="btn sm sec-b" href="${reservaServicio(s.nombre)}">${ICON_WA}Consultar disponibilidad</a></li>`).join('')}</ul>`;
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) show([...tabs.children].indexOf(b)); });
  tabs.addEventListener('keydown', e => { const i = [...tabs.children].findIndex(b => b.getAttribute('aria-selected') === 'true'); const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + cats.length) % cats.length; show(n); tabs.children[n].focus(); } });
  show(0);
}).catch(() => fail(sv, 'los servicios'));

/* carrusel de marcas */
const mc = $('#marcas');
if (mc) getJSON('data/marcas.json').then(list => {
  const item = (m, oculto) => `<a href="catalogo.html?marca=${encodeURIComponent(m.nombre)}"${oculto ? ' aria-hidden="true" tabindex="-1"' : ''} aria-label="Ver productos ${esc(m.nombre)}">${m.logo ? `<img src="${esc(m.logo)}" alt="${esc(m.nombre)}" loading="lazy" onerror="this.replaceWith(document.createTextNode(this.alt))">` : esc(m.nombre)}</a>`;
  const rep = [...list, ...list];
  mc.innerHTML = `<div class="pista">${rep.map(m => item(m)).join('')}${rep.map(m => item(m, true)).join('')}</div>`;
  /* en celular: tocar pausa / reanuda */
  mc.addEventListener('touchstart', () => mc.classList.toggle('pausa'), { passive: true });
}).catch(() => { mc.hidden = true; });

/* equipo */
const eq = $('#equipo-lista');
if (eq) getJSON('data/equipo.json').then(list => {
  eq.innerHTML = list.map((m, i) => `<article class="miembro${i === 0 ? ' duena' : ''}">
    <div class="foto">${foto(m.foto, m.nombre, m.nombre.startsWith('[') ? 'Nuestro equipo' : m.nombre.split(' ')[0])}</div>
    <div class="in"><span class="nivel">${esc(m.cargo)}</span><h3>${esc(m.nombre)}</h3><p>${esc(m.bio)}</p>
    ${m.especialidades?.length ? `<div class="chips" aria-label="Especialidades">${m.especialidades.map(s => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
    <p class="dispo">${esc(m.disponibilidad)}</p>
    ${m.instagram ? `<a class="ig" href="https://www.instagram.com/${esc(m.instagram)}/">Instagram @${esc(m.instagram)}</a>` : '<span class="nota">Instagram: [INSTAGRAM]</span>'}
    </div></article>`).join('');
}).catch(() => fail(eq, 'el equipo'));
const gb = $('#gift-btn');
if (gb) gb.href = wa('Hola, quiero comprar una Gift Card digital de Solo Para Ti.');
const tb = $('#trabaja-btn');
if (tb) tb.href = wa('Hola, quiero trabajar con ustedes en Solo Para Ti. Les cuento sobre mí:');

/* consejos */
const ar = $('#arts');
if (ar) getJSON('data/articulos.json').then(list => {
  ar.innerHTML = list.map(a => `<a class="art" href="articulo.html?a=${encodeURIComponent(a.id)}">
    <div class="foto">${foto(a.imagen, a.titulo, 'Consejos')}</div>
    <h3><b>${esc(a.numero)}</b><span>${esc(a.titulo)}</span></h3><span class="mas">Leer artículo</span></a>`).join('');
}).catch(() => fail(ar, 'los artículos'));

/* preguntas frecuentes */
const fq = $('#faq');
if (fq) getJSON('data/preguntas.json').then(list => {
  fq.innerHTML = list.map(q => `<details><summary>${esc(q.pregunta)}</summary><p>${esc(q.respuesta)}</p></details>`).join('');
}).catch(() => fail(fq, 'las preguntas'));
})();
