# Cambios realizados en ESSENZ DECANTS

## Diseño y experiencia de compra

- Se creó una identidad visual más consistente con una paleta carbón, marfil y champagne.
- Se rehízo la portada con una propuesta de valor clara y acceso directo al catálogo.
- Se agregó navegación por secciones, búsqueda y filtros por categoría.
- Se rediseñaron las tarjetas para mostrar marca, fragancia y precio inicial.
- Se agregó una ficha de producto con selección de mililitros y precio.
- Se creó una selección tipo carrito para pedir varios decants en un solo mensaje.
- Se agregaron controles de cantidad, eliminación de productos y suma estimada.
- Se conservó el canal de atención por WhatsApp.
- Se reordenó la galería de reseñas y se añadió navegación entre imágenes ampliadas.
- Se adaptó la interfaz a pantallas móviles y se incluyeron estados de foco y movimiento reducido.

## Organización técnica

- `index.html`: estructura y metadatos.
- `css/styles.css`: estilos y reglas responsive.
- `js/data.js`: catálogo, contacto y reseñas.
- `js/app.js`: lógica de interacción, filtros, modal, carrito y WhatsApp.
- `favicon.svg`: ícono de ESSENZ.
- `README.md`: instalación, edición del catálogo y publicación.

## Conservación de contenido

- Se conservaron los 47 productos originales, incluidos los que aún no están visibles.
- Se mantienen los 15 productos que estaban publicados como visibles.
- Se conservaron los precios de decants del catálogo original.
- Se conservaron las 16 imágenes de reseñas.
- Se conservaron los recursos gráficos de la carpeta `sets/`; no se publican mientras falten precios y descripciones confirmados.
- Se conservó la configuración de Google Analytics y Google Tag Manager que ya existía.

## Correcciones

- Se corrigieron errores tipográficos evidentes en algunos nombres de productos y marcas.
- Se corrigió la ruta de detalle de Hawas London, que apuntaba a un archivo inexistente.
- Se renombraron 71 imágenes para que la extensión coincida con el formato real del archivo (WebP, JPEG o PNG). Esto evita depender de que el navegador detecte un formato distinto al MIME anunciado por el servidor.
- Se retiró `img/hawasld.jpg`, que estaba vacío y no podía mostrarse.
- Se solucionó el precio inicial de las tarjetas para fragancias que no ofrecen presentación de 3 ml: ahora se calcula a partir del tamaño de menor precio disponible.

## Límites actuales

- Es una tienda estática: no hay backend, base de datos, inventario en tiempo real, pasarela de pago ni panel administrativo.
- El carrito solo prepara un mensaje de WhatsApp y guarda la selección en el navegador actual.
- El total es estimado y no contempla envío ni otros cargos.
- La disponibilidad final debe confirmarse por WhatsApp.
