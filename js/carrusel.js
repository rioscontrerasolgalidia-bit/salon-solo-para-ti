/* carrusel.js: un solo carrusel para todo el sitio.
   Usa el deslizamiento nativo del navegador (fluido con el dedo y liviano).
   SPTcarrusel(contenedor, { auto: 5000 }) agrega flechas, puntos y, si se pide,
   avance automático que se pausa al tocar, al pasar el mouse o con "reducir movimiento". */
window.SPTcarrusel = (el, opt = {}) => {
  if (!el || el.dataset.carr) return;
  el.dataset.carr = '1';
  const items = () => [...el.children];
  const ctrl = document.createElement('div');
  ctrl.className = 'ctrl';
  ctrl.innerHTML = `<button class="fl" type="button" aria-label="Anterior">&#8592;</button><div class="puntos"></div><button class="fl" type="button" aria-label="Siguiente">&#8594;</button>`;
  el.after(ctrl);
  const [prev, puntos, next] = ctrl.children;
  const idx = () => { const x = el.scrollLeft, w = items()[0]?.offsetWidth || 1; return Math.round(x / (w + 16)); };
  const ir = i => { const n = items().length; i = (i + n) % n; const it = items()[i]; if (it) el.scrollTo({ left: it.offsetLeft - el.firstElementChild.offsetLeft, behavior: 'smooth' }); };
  const pintar = () => {
    const n = items().length, i = Math.min(idx(), n - 1);
    if (puntos.children.length !== n) puntos.innerHTML = items().map((_, k) => `<button type="button" aria-label="Ir a ${k + 1} de ${n}"></button>`).join('');
    [...puntos.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
    ctrl.hidden = n < 2;
  };
  prev.addEventListener('click', () => { ir(idx() - 1); pausar(); });
  next.addEventListener('click', () => { ir(idx() + 1); pausar(); });
  puntos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ir([...puntos.children].indexOf(b)); pausar(); } });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { ir(idx() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { ir(idx() - 1); e.preventDefault(); } });
  let t; el.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(pintar, 80); }, { passive: true });
  const ro = new ResizeObserver(pintar); ro.observe(el);
  new MutationObserver(pintar).observe(el, { childList: true });
  pintar();
  /* avance automático */
  let timer = null, pausadoHasta = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pausar(ms = 10000) { pausadoHasta = Date.now() + ms; }
  if (opt.auto && !reduce) {
    let encima = false;
    el.addEventListener('pointerdown', () => pausar(), { passive: true });
    el.addEventListener('mouseenter', () => { encima = true; });
    el.addEventListener('mouseleave', () => { encima = false; });
    el.addEventListener('focusin', () => pausar(15000));
    timer = setInterval(() => {
      if (encima || Date.now() < pausadoHasta || document.hidden) return;
      if (el.scrollWidth <= el.clientWidth + 4) return;
      ir(idx() + 1);
    }, opt.auto);
  }
  return { ir, destruir: () => { clearInterval(timer); ro.disconnect(); ctrl.remove(); } };
};
