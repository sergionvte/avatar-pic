# Boceto

Web app para crear avatares con trazo de boceto. Hermana de [Tapiz](https://github.com/sergionvte/tapiz): misma interfaz y mismas costumbres.

- **Cara:** forma, piel, ojos y su color, cejas, nariz, boca, pecas/lunar, rubor.
- **Pelo:** 16 peinados, color, barba, bigote y color del vello.
- **Accesorios:** lentes, sombreros y aretes, cada uno con su color.
- **Ropa:** 8 prendas y su color.
- **Estilo:** trazo (lápiz, tinta, marcador), relleno (color, pastel, solo línea), color de línea, temblor, grosor, sombreado con rayitas, forma (cuadrado, redondeado, círculo), fondo y decoración.
- **Sorpréndeme** genera un avatar al azar; **Variar** cambia solo los colores. Los **candados** de cada grupo evitan que el azar toque lo que ya te gustó.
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

Documentación para mantenerlo: [`docs/kb/`](docs/kb/Boceto.md) (compatible con Obsidian).

## Probar en local

Abre `index.html` en el navegador (no necesita servidor).

## Publicar

GitHub Pages → *Deploy from a branch* → `main` / raíz. Ver [`docs/kb/Publicar en GitHub Pages.md`](docs/kb/Publicar%20en%20GitHub%20Pages.md).
