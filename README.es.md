<p align="center"><img src="icon.svg" width="96" alt="Icono de Avatar-pic"></p>

<h1 align="center">Avatar-pic</h1>

<p align="center">Avatares a tinta, en blanco y negro y con carácter.</p>

<p align="center"><a href="https://sergionvte.github.io/avatar-pic/"><b>Abrir Avatar-pic</b></a> · <a href="README.md">English</a> · Español</p>

<p align="center"><img src="docs/imagenes/avatares.png" width="760" alt="Ocho avatares a tinta con distintos peinados, lentes, sombreros, barbas y ropa"></p>

Avatar-pic es una web para dibujar avatares con líneas de tinta gruesas y parejas. Eliges cada pieza o lo dejas al azar, y descargas el resultado como imagen o como dibujo vectorial. No hay servidor ni nada que instalar. Está en español e inglés, y sigue el idioma del navegador.

## Qué hace

| Sección | Opciones |
|---|---|
| **Cara** | 8 formas, 16 tipos de ojos, 24 bocas, 11 narices, cejas, orejas, arrugas, pecas, mejillas y hoyuelos, además de proporciones y mirada |
| **Pelo** | 19 peinados con variantes, 10 barbas y 8 bigotes |
| **Accesorios** | 13 lentes, 11 sombreros, 5 tipos de aretes y 9 detalles, como audífonos, una flor o una bufanda |
| **Ropa** | 15 prendas |
| **Estilo** | 9 trazos, 7 texturas de papel, 38 decoraciones de fondo, 18 colores de fondo o cualquier otro, forma y tamaño |

El pelo, la barba, el sombrero y la ropa pueden ir en negro, blanco, rayado o punteado.

- **Pixel art:** un interruptor cambia a piezas dibujadas a mano en 64 × 64. Solo se muestran las que tienen versión pixel.
- **Sorpréndeme** crea un avatar al azar. **Variar** deja las piezas y cambia tonos, mirada y proporciones.
- **Los candados** evitan que el azar toque lo que ya te gustó.
- **Favoritos y recientes**, que puedes exportar e importar como respaldo, y un enlace para compartir cada avatar.
- **Descarga** en PNG, a 512, 1024 o 2048 px y con fondo transparente opcional, o en SVG.

## Privacidad

Los avatares se dibujan y se guardan en tu navegador. La página solo descarga las tipografías de Google Fonts.

## Límites conocidos

- El pixel art tiene menos piezas que el estilo a tinta.
- Los favoritos no se sincronizan entre dispositivos: usa exportar e importar.

## Desarrollo

HTML, CSS y JavaScript, sin dependencias ni compilación. Abre `index.html` en el navegador.

| Archivo | Qué hace |
|---|---|
| `js/parts.js` | Catálogo de piezas y su dibujo, en un lienzo de 512 × 512 |
| `js/pixel.js` | Sprites de pixel art y su exportación |
| `js/render.js` | Une las capas y aplica el trazo y el papel |
| `js/data.js` | Paletas, trazos, avatar inicial y recortes de las miniaturas |
| `js/app.js` | Interfaz, azar, deshacer, favoritos y exportación |
| `js/i18n.js` | Español e inglés |

[`docs/kb/`](docs/kb/Avatar-pic.md) explica la arquitectura, las decisiones y [cómo agregar una pieza](docs/kb/C%C3%B3mo%20agregar%20una%20pieza.md).

Al cambiar un archivo JS o CSS, sube el número `?v=` en `index.html`. Cada subida a `main` se publica con GitHub Pages.

## Licencia

Todavía no se ha elegido una. Mientras no haya un archivo `LICENSE`, se reservan todos los derechos.

---

Una de [mis herramientas](https://github.com/sergionvte/tools/blob/main/README.es.md). Comparte interfaz con [Tapiz](https://github.com/sergionvte/tapiz).
