# Sitio web Salón Solo Para Ti

Sitio estático en HTML, CSS y JavaScript puros. No necesita instalación ni paso de build: se sube la carpeta tal cual (GitHub Pages, Netlify, Vercel o un hosting común).

## Estructura

```
index.html       Inicio: portada, ofertas, destacados, círculos, "Quiero…", servicios, marcas,
                 ¿para quién?, galería, sobre Yesenia, equipo, consejos, preguntas, sucursales
catalogo.html    Tienda de productos con filtros, orden y pago con Mercado Pago
academia.html    Próxima masterclass, promociones, certificación y formación avanzada
reservar.html    Formulario de reserva (abre WhatsApp)
articulo.html    Página de cada consejo (articulo.html?a=<id>)
css/styles.css   Todos los estilos
js/config.js     WhatsApp, Instagram, reservas y pagos   <- configuración
js/main.js       Header, menú móvil, anuncios, footer, barra inferior, galería, sucursales
js/carrusel.js   Carrusel único para todo el sitio
js/inicio.js     Secciones de la página principal
js/ofertas.js    Ofertas relámpago (packs) y contador
js/tienda.js     Tienda y función de compra
js/academia.js   Cursos y promociones de la academia
js/articulo.js   Página de artículo
js/decor.js      Movimiento suave de la hoja de helecho
js/reserva.js    Validación del formulario y mensaje de WhatsApp
data/*.json      Todo el contenido editable
img/             logo, portada, video, galeria, productos, equipo, marcas, academia/promos,
                 articulos, decoracion
```

## Marcadores pendientes

Busca estos textos en todo el proyecto y reemplázalos cuando tengas la información:

- `[PRECIO]`: en los JSON aparece como `null`. Escribe el número sin puntos ni signo (ej. `25000`) y el sitio muestra `$25.000`.
- `[DIRECCIÓN]` y `[HORARIO]`: en `data/sucursales.json` y en el bloque `schema.org` del `<head>` de cada página.
- `[FECHA]`, `[NOMBRE]`, `[BIOGRAFÍA]`, `[ESPECIALIDAD]`, `[SUCURSAL]`, `[DÍAS]`, `[DISPONIBILIDAD]`, `[RESPUESTA]`, `[CONTENIDO]`, `[RESUMEN]`: en los JSON de la academia, el equipo, las preguntas y los artículos.
- `[FOTO]` / `[IMAGEN]`: aparecen en pantalla donde falta una foto. Se reemplazan escribiendo la ruta de la imagen en el JSON (campo `imagen` o `foto`).
- `[DOMINIO]`: en el `<head>` de cada página (canonical, Open Graph y schema). Cámbialo por tu dominio real.

## Activar o desactivar secciones (`data/config.json`)

En `"secciones"`, cambia `true` por `false` para ocultar cualquier bloque:

```
barraAnuncios, portada, ofertas, destacados, circulos, quiero, servicios, marcas, paraQuien,
galeria, sobre, equipo, articulos, preguntas, sucursales, ventanita, barraInferior,
giftCard, academiaBanner, academiaPromos, certificacion, formacionAvanzada
```

En el mismo archivo se editan:
- `portada`: título, subtítulo, video e imágenes de fondo.
- `anuncios`: mensajes de la barra superior que se desplaza.
- `proximaMasterclass`: fecha del banner de la academia, por ejemplo `"15 de marzo"`.
- `ventanita`: texto y segundos de espera de la notificación de ofertas.
- `paraQuien`: la lista "¿Para quién es Solo Para Ti?".
- `categoriasTienda`: título y frase del banner de la tienda para cada necesidad.

## Portada con video

1. Guarda el video como `img/video/hero.mp4`: horizontal, sin sonido, de 10 a 20 segundos y **menos de 5 MB**.
2. Listo: se activa solo. Mientras no exista, se muestra la foto de `img/portada/`, que también sirve de imagen de póster.
3. El video no se carga si la usuaria tiene activado "reducir movimiento" o el modo de ahorro de datos.

Para comprimirlo: `ffmpeg -i original.mov -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart hero.mp4`

## Ofertas relámpago (`data/ofertas.json`)

Cada oferta es un pack de servicios:

```json
{
  "id": "pack-mirada-cabello",                 // único, sin espacios ni tildes
  "nombre": "Pack mirada y cabello",           // título de la tarjeta
  "serviciosIncluidos": ["Ondulación de pestañas", "Corte", "Hidratación capilar"],
  "precioAnterior": 60000,                     // se muestra tachado (null = [PRECIO])
  "precioOferta": 45000,                       // precio oferta destacado
  "inicio": "2027-01-01T00:00:00-03:00",       // desde cuándo se ve
  "fin": "2027-01-31T23:59:00-03:00",          // el contador cuenta hasta aquí
  "cupos": 5,                                  // null = "Cupos limitados"; 0 = se oculta
  "sucursal": "Ambas",                         // "Villa Alemana", "San Felipe" o "Ambas"
  "codigo": "WEB-PACK-MIRADA",                 // va en el mensaje de WhatsApp
  "imagen": "img/galeria/cejas-pestanas.webp"  // o null para el marcador
}
```

- La etiqueta de descuento (`-25%`) se calcula sola cuando hay precio anterior y precio oferta. Mientras falte uno, muestra `-[X]%`.
- Las ofertas aparecen al llegar `inicio` y desaparecen solas al pasar `fin` o con `cupos: 0`.
- Usa `-03:00` en verano y `-04:00` en invierno (hora de Chile).
- Los cupos no se descuentan solos: actualiza el número cuando confirmes reservas.
- El botón "Reservar con esta oferta" abre WhatsApp con el nombre del pack y su código.

## Servicios (`data/servicios.json`, `destacados.json`, `necesidades.json`)

- Los servicios **no llevan precio**. Cada uno tiene el botón "Consultar disponibilidad" que abre WhatsApp con el nombre del servicio.
- `servicios.json`: categorías con `nombre`, `imagen` y su lista de `servicios` (`nombre`, `descripcion`, `detalle` opcional).
- `destacados.json`: las 5 tarjetas grandes. Si `enlace` tiene valor (como en Masterclass), el botón lleva ahí en vez de a WhatsApp.
- `necesidades.json`: las pestañas de "Quiero…". `palabra` es la palabra grande que se repite de fondo.

## Productos y tienda (`data/productos.json`)

```json
{
  "id": "justk-volumizing",
  "marca": "JUSTK",
  "nombre": "Volumizing",
  "paraQue": "Más cuerpo y volumen para cabellos finos.",
  "necesidades": ["volumen"],        // color, volumen, caida, reparacion, hidratacion, rizos
  "precio": 18000,                   // null = [PRECIO]
  "precioAnterior": 24000,           // si es mayor que precio, aparece tachado y "25% OFF"
  "stock": null,                     // 0 = "Agotado"; null o número = disponible
  "linkPago": "",                    // link de pago de Mercado Pago (ver abajo)
  "imagen": "img/productos/justk-volumizing.webp",
  "imagen2": null,                   // segunda foto al pasar el mouse o tocar
  "destacado": false,                // aparece primero en "Destacados"
  "rankingVentas": null,             // 1 = el más vendido, 2 = el segundo…
  "tipo": "producto",                // "producto" o "kit"
  "incluye": ["…"]                   // solo para kits
}
```

- Filtros de marca: VERB, Olaplex, JUSTK y "Otros" (todas las demás marcas).
- Al tocar una marca en el carrusel de marcas se abre la tienda filtrada (`catalogo.html?marca=VERB`).
- Para agregar un producto, copia uno existente, cambia el `id` y los datos, y pon su foto en `img/productos/`.

## Pago con Mercado Pago (links de pago)

### Crear un link de pago por producto
1. Entra a tu cuenta en **mercadopago.cl** (o en la app de Mercado Pago).
2. Ve a **Cobrar → Link de pago** (en la app: **Cobrar → Link de pago**).
3. Escribe el nombre del producto y su precio, y desactiva "el cliente elige el monto".
4. Crea el link y cópialo (empieza con `https://mpago.la/…` o `https://link.mercadopago.cl/…`).
5. Pégalo en `data/productos.json`, en el campo `linkPago` del producto:
   ```json
   "linkPago": "https://mpago.la/2AbCdEf"
   ```
6. Guarda y publica. El botón **"Comprar ahora"** abre ese link.

Mientras un producto no tenga link propio, "Comprar ahora" usa el link general de `js/config.js` (`pagos.linkGeneral`). Si ese campo también está vacío, el botón muestra el aviso "El pago con Mercado Pago estará disponible muy pronto".

Si cambias el precio de un producto, crea un link nuevo con el precio nuevo y reemplázalo.

### Recibir aviso de cada venta
Mercado Pago avisa cada pago a tu correo; no hay que programar nada:
1. En Mercado Pago, entra a **Tu perfil → Notificaciones** (o **Configuración → Notificaciones**).
2. Activa las notificaciones por **correo** de "Pagos recibidos" o "Ventas", y revisa que el correo de la cuenta sea el que usas.
3. En la app, activa también las notificaciones push.

Cada aviso muestra qué link se pagó, el monto y los datos del comprador para coordinar el retiro o el envío.

### Pasar a carrito (más adelante)
Para que una clienta pague varios productos juntos:
1. En `js/config.js` cambia `pagos: { modo: "link" }` por `pagos: { modo: "carrito" }`. Las tarjetas mostrarán "Agregar al carrito".
2. Falta completar `Carrito.pagar()` en `js/tienda.js`. Mercado Pago **Checkout Pro** y **Flow** exigen crear el pago desde un servidor con tu clave privada, que nunca debe ir en el sitio. Lo usual es una función serverless (Netlify Functions o Vercel Functions) que recibe el carrito, crea la preferencia de pago y devuelve la URL para redirigir.
3. Las tarjetas y los filtros no cambian: todo pasa por la función `comprar()`.

## Academia (`data/cursos.json`, `promos-academia.json`)

- `cursos.json`: `seccion` es `"certificacion"` (botón "Consultar ahora") o `"avanzada"` (las Masterclass, en carrusel, con botón "Reservar mi cupo"). `certificado: true` agrega "Con certificado"; `certificadoPor` y `logoCertificado` muestran el sello (logo en `img/academia/congrepech.png`). Los cursos no llevan precio.
- `modalidad`: escribe `"Online"` o `"Presencial"` en cada curso. Las 4 Masterclass vienen con `[ONLINE / PRESENCIAL]`, `[TEMA]`, `[FECHA]`, `[DURACIÓN]` y `[DESCRIPCIÓN]` para completar. Para agregar o quitar una Masterclass, copia o borra un bloque.
- `promos-academia.json`: las imágenes del carrusel de promociones. Pon el flyer en `img/academia/promos/` y su ruta en `imagen`. Se muestra completo, sin recortes. `enlace: "whatsapp"` abre WhatsApp con el texto de `mensaje`; también puedes poner otra dirección.
- El carrusel avanza cada 5 segundos y se pausa al tocarlo o pasar el mouse.

## Gift Card

Está en la página de inicio, debajo de "Todos los servicios". El botón abre WhatsApp. Se oculta con `"giftCard": false` en `data/config.json`.

## Equipo, preguntas y consejos

- `equipo.json`: la primera persona aparece destacada (Yesenia). Campos: `nombre`, `cargo`, `foto`, `bio`, `especialidades`, `instagram` (sin @), `disponibilidad`.
- `preguntas.json`: `pregunta` y `respuesta`. Completa los `[RESPUESTA]`.
- `articulos.json`: `id` (va en el enlace), `numero` (el número grande), `titulo`, `resumen`, `imagen`, `fecha` y `contenido` (una lista de párrafos).

## Marcas (`data/marcas.json`)

`nombre` y `logo`. Mientras `logo` sea `null`, la marca se muestra escrita con la tipografía del sitio. Para usar el logo oficial, pon el archivo en `img/marcas/` (SVG o PNG con fondo transparente) y escribe su ruta. Usa solo logos que la marca o tu proveedor te hayan entregado para uso comercial.

## Sucursales (`data/sucursales.json`)

`direccion`, `horario`, `whatsapp` y `mapa` (el texto que busca Google Maps). Con la dirección completa, el mapa apunta a ella automáticamente.

## Fotos

- Usa WebP de máximo 1000 px de ancho (portada: 1920 px). Herramienta gratis: squoosh.app.
- Donde una foto falta (`null`), aparece un marcador elegante del mismo tamaño.
- La galería está en `index.html`, sección `id="galeria"`: copia un `<button>` y cambia la foto, el texto alternativo y la etiqueta.
- La hoja de helecho es `img/decoracion/helecho.svg` (dibujo propio). Si prefieres otra con licencia libre, reemplaza ese archivo con el mismo nombre.

## WhatsApp, Instagram y agenda (`js/config.js`)

Cambia ahí el número y el Instagram. Para pasar a una agenda real (AgendaPro o Reservo):

```js
reservas: { proveedor: "agendapro", urlAgenda: "https://tu-link-de-agendapro" }
```

Con eso, todos los botones de reserva de servicios llevan a la agenda.

## Probar en tu computador

Los JSON se cargan con `fetch`, así que abrir el archivo con doble clic no funciona. Levanta un servidor local en la carpeta:

```
python3 -m http.server 8000
```

y abre http://localhost:8000

## Publicar

El sitio está conectado a GitHub Pages: cada cambio que se sube a la rama `main` se publica solo en
https://rioscontrerasolgalidia-bit.github.io/salon-solo-para-ti/ en uno o dos minutos.

También funciona en:
- **Netlify**: app.netlify.com → Add new site → Import from GitHub (incluye `netlify.toml`).
- **Vercel**: importa el repositorio (incluye `vercel.json`).
- **Hosting común (cPanel)**: sube todo el contenido a `public_html`.
