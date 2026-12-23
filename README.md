# ESSENZ DECANTS

Sitio estático de catálogo para **ESSENZ DECANTS**, preparado para publicarse con GitHub Pages. Permite explorar fragancias, buscar por nombre o marca, filtrar por categoría, consultar presentaciones y precios, armar una selección de varios decants y enviar el pedido completo por WhatsApp.

## Vista general

- Diseño adaptable a celular, tablet y computadora.
- Catálogo organizado por categorías: nicho, diseñador y árabes.
- Búsqueda por nombre, marca o género.
- Filtros por categoría.
- Ficha de cada fragancia con tamaños y precios disponibles.
- Selección de varios productos, cantidades y total estimado.
- Envío del pedido preparado a WhatsApp.
- Selección guardada localmente en el navegador (`localStorage`).
- Galería de reseñas con visor de imágenes.
- Accesibilidad básica: botones reales, etiquetas, estados de filtros, cierre con `Escape` y soporte para movimiento reducido.
- Sin frameworks, compiladores ni dependencias externas.

## Estructura del proyecto

```text
ESSENZ_DECANTS/
├── index.html             # Estructura de la página y metadatos
├── favicon.svg            # Ícono del sitio
├── README.md              # Esta documentación
├── css/
│   └── styles.css         # Todos los estilos y puntos de adaptación
├── js/
│   ├── data.js            # Catálogo, precios, reseñas y contacto
│   └── app.js             # Búsqueda, filtros, modal, selección y WhatsApp
├── img/                   # Fotografías y fichas de fragancias
├── resenas/               # Imágenes de experiencias de clientes
└── sets/                  # Recursos gráficos de sets
```

## Cómo editar el catálogo

Abre `js/data.js`. Cada fragancia es un objeto dentro de `perfumes`.

### Publicar u ocultar una fragancia

- `visible: true`: aparece en el catálogo público.
- `visible: false`: permanece registrada en el código, pero no se muestra.
- `available: true`: permite elegir una presentación y agregarla al pedido.
- `available: false`: se muestra como agotada si también está visible.

Ejemplo:

```js
{
  id: 'ejemplo-fragancia-48',
  name: 'Nombre de la fragancia',
  brand: 'Marca',
  gender: 'Hombre',
  category: 'designer', // 'designer', 'arab' o 'nicho'
  image: 'img/ejemplo.png',
  imageDetail: 'img/ejemplo-detalle.png',
  sizes: {
    3: 60,
    5: 90,
    10: 150
  },
  fullBottlePrice: null,
  currency: 'MXN',
  available: true,
  visible: true,
  availableFrom: null
}
```

**Importante:** los importes de `sizes` son precios en pesos mexicanos. No agregues un tamaño si no lo ofreces. El sitio calcula automáticamente el precio inicial a partir de la presentación más económica disponible.

### Agregar una imagen

1. Coloca la imagen en `img/`.
2. Usa una ruta relativa, por ejemplo `img/mi-perfume.png`.
3. Escribe exactamente el mismo nombre (incluidas mayúsculas y extensión) en `image` o `imageDetail`.
4. Revisa la ruta antes de publicar. GitHub Pages distingue entre mayúsculas y minúsculas.

### Cambiar el número de WhatsApp

En la parte superior de `js/data.js`, edita:

```js
export const WHATSAPP_NUMBER = '527671033923';
```

Usa el formato internacional, solo números: código de país + número, sin `+`, espacios ni guiones. Para México normalmente comienza con `52`.

### Administrar las reseñas

En el arreglo `reviews` de `js/data.js` agrega, quita o reordena rutas de imágenes que existan dentro de `resenas/`.

### Administrar los sets

Se conservaron las imágenes originales dentro de `sets/`, pero no se publican porque el proyecto original no incluía nombres, descripciones ni precios para esos paquetes. Cuando tengas esos datos reales, se puede agregar una sección de sets sin inventar importes.

## Cómo probar el sitio localmente

Como el proyecto usa módulos JavaScript (`type="module"`), es mejor abrirlo mediante un servidor local en lugar de abrir `index.html` directamente.

Con Python instalado, abre una terminal dentro de la carpeta del proyecto y ejecuta:

```bash
python -m http.server 8000
```

Después abre esta dirección en el navegador:

```text
http://localhost:8000
```

También puedes usar la extensión **Live Server** de Visual Studio Code.

## Publicar los cambios en GitHub Pages

1. Descarga o conserva una copia de seguridad de la versión actual.
2. Ten una copia local del repositorio. Si todavía no la tienes, puedes clonarla:

```bash
git clone https://github.com/BNX317/ESSENZ_DECANTS.git
```

3. Descomprime este paquete. Copia **todo el contenido** de la carpeta `ESSENZ_DECANTS` dentro de la carpeta local del repositorio y acepta reemplazar archivos. `index.html` debe quedar directamente en la raíz, no dentro de una carpeta adicional.
4. Como algunas imágenes ahora tienen la extensión correcta (`.webp`, `.jpg` o `.png`), elimina del repositorio las versiones antiguas que ya no aparecen en este paquete. Conserva la carpeta `.git` que creó Git al clonar.
5. Abre una terminal en la carpeta del repositorio y revisa los cambios:

```bash
git status
```

6. Guarda y publica los cambios:

```bash
git add -A
git commit -m "Rediseña tienda y organiza catálogo"
git push origin main
```

7. En GitHub, abre **Settings → Pages** y confirma que la publicación siga apuntando a la rama `main` y a la carpeta `/ (root)` (o conserva la configuración que ya utiliza el repositorio).
8. Cuando termine el despliegue de GitHub Pages, actualiza la página publicada.

## Detalles técnicos que conviene conocer

- El sitio no tiene backend ni base de datos: el catálogo vive en `js/data.js`.
- La selección se guarda solo en el navegador del visitante. No se comparte entre dispositivos ni se convierte automáticamente en una venta.
- El botón de WhatsApp abre un mensaje preparado; el cliente todavía debe enviarlo y tú confirmar el pedido.
- El importe mostrado es una suma estimada de los precios guardados en el catálogo. No calcula envío ni otros cargos.
- Los datos de productos ocultos se mantienen en el archivo para que puedas prepararlos antes de publicarlos.
- Se conserva el código de medición de Google Analytics (`G-BTY4DX5FRR`) y Google Tag Manager (`GTM-M3R26DV2`) que ya existía en el sitio. Comprueba en Analytics que no se dupliquen eventos si ambos contenedores envían las mismas mediciones.

## Lista de verificación antes de publicar

- [ ] Confirmar precios y disponibilidad de cada fragancia visible.
- [ ] Confirmar el número de WhatsApp.
- [ ] Abrir cada producto y revisar sus imágenes.
- [ ] Probar búsqueda y filtros.
- [ ] Agregar dos o más presentaciones y comprobar el total.
- [ ] Enviar un pedido de prueba a WhatsApp y revisar el texto; no es necesario enviarlo.
- [ ] Comprobar la página desde un teléfono.
- [ ] Verificar que las mediciones de Google no estén duplicadas.

---

Hecho para ESSENZ DECANTS. Mantén este README actualizado cuando agregues nuevas funciones o cambies la forma de recibir pedidos.
