/* articulo.js: muestra un artículo de data/articulos.json según articulo.html?a=<id>. */
(() => {
const { $, esc, getJSON, foto } = window.SPTU;
const box = $('#articulo');
const id = new URLSearchParams(location.search).get('a');
getJSON('data/articulos.json').then(list => {
  const a = list.find(x => x.id === id) || list[0];
  if (!a) { box.innerHTML = '<p class="vacio">Artículo no encontrado.</p>'; return; }
  const t = `${a.numero} ${a.titulo}`;
  document.title = `${t.charAt(0).toUpperCase() + t.slice(1)} | Salón Solo Para Ti`;
  document.querySelector('meta[name=description]')?.setAttribute('content', a.resumen && !a.resumen.startsWith('[') ? a.resumen : `Consejos de belleza de Salón Solo Para Ti: ${t}.`);
  box.innerHTML = `<a href="index.html#consejos" class="nota">&#8592; Volver a consejos</a>
    <span class="script">Consejos de belleza</span>
    <h1><span style="font-size:1.4em">${esc(a.numero)}</span> ${esc(a.titulo)}</h1>
    <p class="nota">${esc(a.fecha)}</p>
    <div class="foto">${foto(a.imagen, a.titulo, 'Consejos')}</div>
    <div class="cuerpo">${a.contenido.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <h2 style="font-size:26px;margin-top:20px">Más consejos</h2>
    <ul>${list.filter(x => x.id !== a.id).map(x => `<li><a href="articulo.html?a=${encodeURIComponent(x.id)}">${esc(x.numero)} ${esc(x.titulo)}</a></li>`).join('')}</ul>`;
}).catch(() => { box.innerHTML = '<p class="vacio">No se pudo cargar el artículo.</p>'; });
})();
