# Avatar-pic

Web app para crear avatares a tinta, en blanco y negro y con carácter. Hermana de [Tapiz](https://github.com/sergionvte/tapiz): misma interfaz y mismas costumbres.

Estilo tipo Notion (no una copia): línea negra gruesa y pareja, rasgos mínimos, sin textura. La cara queda sin relleno y los detalles (pelo, barba, sombrero, ropa) llevan un **tono de tinta**: negro, rayado, punteado o blanco.

- **Cara:** forma, ojos, mirada, cejas, nariz, boca, arrugas y marcas (ojeras, cicatriz, curita…), pecas/lunar, mejillas y **proporciones** (inclinación de la cabeza, separación y tamaño de ojos, altura de rasgos, nariz, ancho de boca).
- **Pelo:** 18 peinados y su tono, barba, bigote y su tono.
- **Accesorios:** lentes, sombreros y su tono, "algo que lo distinga" (audífonos, lápiz en la oreja, flor, palillo, collar, bufanda, corbatín) y aretes.
- **Ropa:** 9 prendas y su tono.
- **Estilo:** trazo (limpio, tinta, boceto), color de línea, temblor, grosor, sombra en el cuello, forma (cuadrado, redondeado, círculo), fondo y decoración.
- **Sorpréndeme** genera un avatar al azar; **Variar** deja las piezas y cambia tonos, mirada y proporciones. Los **candados** de cada grupo evitan que el azar toque lo que ya te gustó.
- **Favoritos** y **Recientes** en el navegador, con exportar/importar como respaldo. Enlace para compartir un avatar.
- Descarga **PNG** (512, 1024 o 2048 px, con fondo transparente opcional) o **SVG**.

Todo se dibuja en el navegador como SVG; no hay servidor, build ni dependencias.

## Código

| Archivo | Qué hace |
| --- | --- |
| `js/parts.js` | Catálogo de piezas y su dibujo (lienzo 512 × 512) |
| `js/render.js` | Compone el SVG por capas y aplica el filtro de trazo a mano |
| `js/data.js` | Paletas, estado por defecto, recortes de miniaturas, candados |
| `js/app.js` | Interfaz: pestañas, azar, deshacer, favoritos, exportación |
| `js/i18n.js` | Textos en español e inglés |

Documentación para mantenerlo: [`docs/kb/`](docs/kb/Avatar-pic.md) (compatible con Obsidian).

## Probar en local

Abre `index.html` en el navegador (no necesita servidor).

## Publicar

GitHub Pages → *Deploy from a branch* → `main` / raíz. Ver [`docs/kb/Publicar en GitHub Pages.md`](docs/kb/Publicar%20en%20GitHub%20Pages.md).
