/* carrusel.js: un solo carrusel para todo el sitio.
   Usa el deslizamiento nativo del navegador (fluido con el dedo y liviano).
   SPTcarrusel(contenedor, { auto: 5000 }) agrega flechas, puntos y, si se pide,
   avance automático que se pausa al tocar, al pasar el mouse o con "reducir movimiento".
   Al llegar al final vuelve al comienzo. */
window.SPTcarrusel = (el, opt = {}) => {
  if (!el || el.dataset.carr) return;
  el.dataset.carr = '1';
  const items = () => [...el.children];
  const ctrl = document.createElement('div');
  ctrl.className = 'ctrl';
  ctrl.innerHTML = `<button class="fl" type="button" aria-label="Anterior">&#8592;</button><div class="puntos"></div><button class="fl" type="button" aria-label="Siguiente">&#8594;</button>`;
  el.after(ctrl);
  const [prev, puntos, next] = ctrl.children;
  const max = () => el.scrollWidth - el.clientWidth;
  /* posición de scroll que deja la tarjeta al comienzo, o centrada en modo abanico */
  const pos = it => { const r = it.getBoundingClientRect(), e = el.getBoundingClientRect(); const izq = el.scrollLeft + r.left - e.left; return opt.centro ? izq + it.offsetWidth / 2 - el.clientWidth / 2 : izq - parseFloat(getComputedStyle(el).paddingLeft); };
  /* posiciones reales a las que se puede llegar (las últimas tarjetas comparten el final) */
  const paradas = () => { const m = max(); const p = []; items().forEach(it => { const x = Math.max(0, Math.min(pos(it), m)); if (!p.length || x - p[p.length - 1] > 4) p.push(x); }); return p; };
  const actual = () => { const p = paradas(), x = el.scrollLeft; let k = 0; p.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(p[k] - x)) k = i; }); return k; };
  const ir = i => { const p = paradas(); if (!p.length || i < -1) return; i = (i + p.length) % p.length; el.scrollTo({ left: p[i], behavior: 'smooth' }); };
  const pintar = () => {
    const p = paradas(), n = p.length;
    if (puntos.children.length !== n) puntos.innerHTML = p.map((_, k) => `<button type="button" aria-label="Ir a ${k + 1} de ${n}"></button>`).join('');
    const i = actual();
    [...puntos.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
    ctrl.hidden = n < 2 || max() < 5;
  };
  prev.addEventListener('click', () => { ir(actual() - 1); pausar(); });
  next.addEventListener('click', () => { ir(actual() + 1); pausar(); });
  puntos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ir([...puntos.children].indexOf(b)); pausar(); } });
  el.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { ir(actual() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { ir(actual() - 1); e.preventDefault(); } });
  /* modo abanico: la tarjeta del centro grande y adelante, las demás en semicírculo */
  let raf = 0;
  const abanico = () => {
    raf = 0;
    const e = el.getBoundingClientRect(), cx = e.left + e.width / 2;
    items().forEach(it => {
      const r = it.getBoundingClientRect();
      const d = Math.max(-2.5, Math.min(2.5, (r.left + r.width / 2 - cx) / (it.offsetWidth || 1)));
      const a = Math.abs(d);
      it.style.transform = `perspective(1000px) translateY(${(a * a * 14).toFixed(1)}px) rotateY(${(-d * 28).toFixed(1)}deg) scale(${(1 - Math.min(a, 1.6) * 0.17).toFixed(3)})`;
      it.style.opacity = (1 - Math.min(a, 2) * 0.28).toFixed(2);
      it.style.zIndex = 10 - Math.round(a * 2);
      it.classList.toggle('activo', a < 0.5);
    });
  };
  if (opt.centro) {
    el.classList.add('abanico');
    el.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(abanico); }, { passive: true });
    addEventListener('resize', abanico);
    /* tocar una tarjeta lateral la trae al centro */
    el.addEventListener('click', e => { const it = e.target.closest('.abanico > *'); if (it && !it.classList.contains('activo') && !e.target.closest('a,button')) { const p = paradas(); ir(p.indexOf(Math.max(0, Math.min(pos(it), max())))); } });
    new MutationObserver(abanico).observe(el, { childList: true });
    abanico();
  }
  let t; el.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(pintar, 80); }, { passive: true });
  const ro = new ResizeObserver(pintar); ro.observe(el);
  new MutationObserver(pintar).observe(el, { childList: true });
  el.addEventListener('load', pintar, true);
  pintar();
  /* avance automático */
  let timer = null, pausadoHasta = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pausar(ms = 10000) { pausadoHasta = Date.now() + ms; }
  if (opt.auto && !reduce) {
    let encima = false;
    el.addEventListener('pointerdown', () => pausar(), { passive: true });
    el.addEventListener('touchstart', () => pausar(), { passive: true });
    el.addEventListener('mouseenter', () => { encima = true; });
    el.addEventListener('mouseleave', () => { encima = false; });
    el.addEventListener('focusin', () => pausar(15000));
    timer = setInterval(() => {
      if (encima || Date.now() < pausadoHasta || document.hidden || max() < 5) return;
      ir(actual() + 1);
    }, opt.auto);
  }
  return { ir, destruir: () => { clearInterval(timer); ro.disconnect(); ctrl.remove(); } };
};
