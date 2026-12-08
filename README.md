# Sitio web Salón Solo Para Ti

Sitio estático en HTML, CSS y JavaScript puros. No necesita instalación ni paso de build: se sube la carpeta tal cual.

## Estructura

```
index.html       Inicio: hero, ofertas relámpago, servicios, galería, sobre Yesenia, sucursales
catalogo.html    Catálogo de productos con filtros y Gift Card
academia.html    Cursos y capacitaciones
reservar.html    Formulario de reserva (abre WhatsApp)
css/styles.css   Todos los estilos
js/config.js     WhatsApp, Instagram y sistema de reservas  <- configuración
js/main.js       Menú, footer, servicios, galería, sucursales, catálogo, academia
js/ofertas.js    Ofertas relámpago y contador
js/reserva.js    Validación del formulario y mensaje de WhatsApp
data/*.json      Todo el contenido editable
img/logo  img/galeria  img/productos  img/equipo
```

## Marcadores pendientes

Busca en todo el proyecto estos textos y reemplázalos:

- `[DIRECCIÓN]` y `[HORARIO]`: en `data/sucursales.json`, y también en el bloque `schema.org` dentro del `<head>` de cada página HTML.
- `[PRECIO]`: en los JSON aparece como `null`. Escribe el número sin puntos ni signo (ej. `25000`) y el sitio muestra `$25.000`.
- `[DOMINIO]`: en el `<head>` de cada página (canonical, Open Graph y schema). Cámbialo por tu dominio real, por ejemplo `soloparati.cl`.

## Editar ofertas relámpago (`data/ofertas.json`)

```json
{
  "id": "laser-rostro",                       // único, sin espacios ni tildes
  "servicio": "Depilación láser rostro",      // texto de la tarjeta
  "categoria": "depilacion",                  // id de la categoría en servicios.json
  "precioNormal": 120000,                     // se muestra tachado (null = [PRECIO])
  "precioWeb": 99000,                         // precio solo web
  "inicio": "2026-12-01T00:00:00-03:00",      // desde cuándo se ve
  "fin": "2026-12-31T23:59:00-03:00",         // el contador cuenta hasta aquí
  "cupos": 5,                                 // null = "Cupos limitados"; 0 = se oculta
  "sucursal": "Ambas",                        // "Villa Alemana", "San Felipe" o "Ambas"
  "codigo": "WEB-LASER-ROSTRO",               // va en el mensaje de WhatsApp
  "imagen": "img/galeria/depilacion-laser.webp"  // o null
}
```

- Las ofertas aparecen solas al llegar `inicio` y desaparecen solas al pasar `fin` o con `cupos: 0`.
- Usa `-03:00` en verano y `-04:00` en invierno (hora de Chile).
- Los cupos no se descuentan solos: actualiza el número a mano cuando confirmes reservas.
- Si el id de la oferta es igual al id de un servicio de `servicios.json`, el formulario deja ese servicio preseleccionado.

## Editar servicios y precios (`data/servicios.json`)

Cada categoría tiene `id`, `nombre`, `imagen` y una lista de `servicios`. Cada servicio:

```json
{ "id": "balayage", "nombre": "Balayage", "descripcion": "Texto corto o null", "precioDesde": 45000, "detalle": null }
```

`detalle` es una lista opcional de zonas o ítems, por ejemplo las zonas del láser.

## Editar productos (`data/productos.json`)

```json
{
  "id": "justk-volumizing",
  "marca": "JUSTK",
  "nombre": "Volumizing",
  "paraQue": "Más cuerpo y volumen para cabellos finos.",
  "necesidades": ["volumen"],       // color, volumen, caida, reparacion, hidratacion, rizos
  "precio": null,
  "imagen": "img/productos/justk-volumizing.webp"
}
```

Los filtros por marca se crean solos con las marcas que existan. Revisa los textos de "para qué sirve": son descripciones generales de cada línea.

## Cursos y sucursales

- `data/cursos.json`: `nombre`, `tipo`, `resumen`, `datos` (chips), `malla` (lista), `precio`, `imagen`.
- `data/sucursales.json`: `direccion`, `horario`, `whatsapp` y `mapa` (el texto que busca Google Maps). Con la dirección completa, el mapa apunta a ella automáticamente.

## Fotos

- Agrega fotos en WebP (máx. 1000 px de ancho) en la carpeta que corresponda y escribe su ruta en el JSON.
- Donde una foto falta (`"imagen": null`), aparece un marcador elegante del mismo tamaño.
- La galería está en `index.html`, en la sección `id="galeria"`: copia un `<button>` y cambia la foto, el texto alternativo y la etiqueta.
- La foto de "Sobre Yesenia" es `img/equipo/salon.webp`. Reemplázala por un retrato en alta resolución cuando lo tengas.

## WhatsApp, Instagram y agenda (`js/config.js`)

Cambia ahí el número y el Instagram. Para pasar a una agenda real (AgendaPro o Reservo):

```js
reservas: { proveedor: "agendapro", urlAgenda: "https://tu-link-de-agendapro" }
```

Con eso, todos los botones "Reservar" llevan a la agenda. Para volver a WhatsApp, deja `proveedor: "whatsapp"`.

## Probar en tu computador

Los JSON se cargan con `fetch`, así que el sitio no funciona abriendo el archivo con doble clic. Levanta un servidor local en la carpeta:

```
python3 -m http.server 8000
```

y abre http://localhost:8000

## Publicar

- **Netlify**: entra a app.netlify.com/drop y arrastra la carpeta completa.
- **Vercel**: `vercel` desde la carpeta, o importa el repositorio; no requiere configuración.
- **Hosting común (cPanel)**: sube todo el contenido a `public_html` por el administrador de archivos o FTP.

Después de publicar, reemplaza `[DOMINIO]` y prueba el enlace en el validador de Facebook (Sharing Debugger) y en la Prueba de resultados enriquecidos de Google.
