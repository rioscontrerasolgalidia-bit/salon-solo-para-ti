/* decor.js: parallax muy suave de las hojas de helecho decorativas.
   Solo mueve las que están en pantalla y se apaga con "reducir movimiento". */
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const hojas = [...document.querySelectorAll('.deco[data-px]')];
if (!hojas.length) return;
const vis = new Set();
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)));
hojas.forEach(h => io.observe(h));
let pend = false;
const mover = () => {
  pend = false;
  const vh = innerHeight;
  vis.forEach(h => {
    const r = h.parentElement.getBoundingClientRect();
    const p = (r.top + r.height / 2 - vh / 2) / vh;            // -1 .. 1 aprox.
    h.style.transform = `translate3d(0,${(p * -40 * (+h.dataset.px || 1)).toFixed(1)}px,0)`;
  });
};
addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
mover();
})();
