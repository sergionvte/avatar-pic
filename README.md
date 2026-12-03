# Avatar-pic

Web app para crear avatares a tinta, en blanco y negro y con carácter. Hermana de [Tapiz](https://github.com/sergionvte/tapiz): misma interfaz y mismas costumbres.

Estilo tipo Notion (no una copia): línea negra gruesa y pareja, rasgos mínimos, sin textura. La cara queda sin relleno y los detalles (pelo, barba, sombrero, ropa) llevan un **tono de tinta**: negro, rayado, punteado o blanco.

- **Cara:** forma, orejas, ojos, mirada, cejas, nariz, boca, arrugas y marcas (ojeras, cicatriz, curita…), pecas/lunar, mejillas, hoyuelos y **proporciones** (inclinación de la cabeza, ancho y largo de la cara, separación y tamaño de ojos, altura de rasgos, nariz, ancho de boca).
- **Pelo:** 19 peinados con variantes y su tono, 11 barbas, 9 bigotes y su tono.
- **Accesorios:** lentes, sombreros y su tono, "algo que lo distinga" (audífonos, lápiz en la oreja, flor, palillo, arete en la nariz, cubrebocas, collar, bufanda, corbatín) y aretes.
- **Ropa:** 15 prendas y su tono.
- **Estilo:** 9 trazos (limpio, plumilla, marcador, tinta, pincel seco, lápiz, crayón, boceto, trazo rápido), 8 texturas de papel (grano, kraft, acuarela, arrugado, papel viejo, periódico, lienzo), color de línea, temblor, grosor, sombra en el cuello, forma (cuadrado, redondeado, círculo), **tamaño del avatar** (más o menos margen), fondo (18 colores o cualquiera) y 38 decoraciones de fondo en 5 grupos (formas, patrones, garabatos, divertidos, tech) con su color e intensidad suave, media o fuerte.
- **Pixel art:** un interruptor cambia a un catálogo de piezas dibujadas a mano en 64×64 (estilo 16 bits): contorno de 1 pixel, luz de arriba a la izquierda y grises para sombras y brillos. Solo se muestran las piezas que tienen versión pixel. La descarga PNG y SVG sale en pixel art nítido.
- **Reflejar** nariz y boca (botón junto al candado).
- **Sorpréndeme** genera un avatar al azar; **Variar** deja las piezas y cambia tonos, mirada y proporciones. Los **candados** de cada grupo evitan que el azar toque lo que ya te gustó.
- **Favoritos** y **Recientes** en el navegador, con exportar/importar como respaldo. Enlace para compartir un avatar.
- Descarga **PNG** (512, 1024 o 2048 px, con fondo transparente opcional) o **SVG**.

Todo se dibuja en el navegador como SVG; no hay servidor, build ni dependencias.

## Código

| Archivo | Qué hace |
| --- | --- |
| `js/parts.js` | Catálogo de piezas y su dibujo (lienzo 512 × 512) |
| `js/pixel.js` | Sprites de pixel art hechos a mano (64×64), su armado por capas y la exportación a PNG o SVG |
| `js/render.js` | Compone el SVG por capas, aplica el filtro del trazo (temblor, grano, fantasma) y la textura de papel |
| `js/data.js` | Paletas, estado por defecto, recortes de miniaturas, candados |
| `js/app.js` | Interfaz: pestañas, azar, deshacer, favoritos, exportación |
| `js/i18n.js` | Textos en español e inglés |

Documentación para mantenerlo: [`docs/kb/`](docs/kb/Avatar-pic.md) (compatible con Obsidian).

## Probar en local

Abre `index.html` en el navegador (no necesita servidor).

## Publicar

GitHub Pages → *Deploy from a branch* → `main` / raíz. Ver [`docs/kb/Publicar en GitHub Pages.md`](docs/kb/Publicar%20en%20GitHub%20Pages.md).
