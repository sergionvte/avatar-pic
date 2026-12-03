---
tipo: arquitectura
tags: [avatar-pic, codigo]
---
# Arquitectura

Sin build ni dependencias: `index.html` carga scripts clásicos en este orden (todos comparten el ámbito global):

```mermaid
graph LR
  i18n[js/i18n.js<br>textos ES/EN, t(), tn()] --> app
  data[js/data.js<br>tonos, TRAITS, DEFAULT_AVATAR,<br>CROPS, LOCKS] --> parts
  parts[js/parts.js<br>CATALOG de piezas] --> render
  render[js/render.js<br>renderAvatar(), zoomBox()] --> app[js/app.js<br>interfaz]
  data --> app
```

## Dibujo (`renderAvatar(state, opts)` → texto SVG)
- Lienzo de 512 × 512. Referencias: centro x = 256, línea de ojos y = 236 (ojo izquierdo x = 216), boca ≈ 300.
- La figura se escala alrededor de (256, 512), el borde de abajo, así el busto siempre se apoya abajo: `st.zoom` (70–130 %, por defecto `ZOOM` = 1.1). Menos zoom = más margen. Las miniaturas siempre usan 110 % (las de orejas y aretes, además, sin pelo ni sombrero para que se vean) y sus recortes (`CROPS`, en coordenadas sin zoom) pasan por `zoomBox()`.
- **Blanco y negro:** la piel es papel (`PAPER`). Pelo, barba, sombrero y ropa llevan un tono de `TONES`: negro = tinta, blanco = papel, rayado y punteado = patrones (`<pattern>`) con fondo papel. Sus líneas interiores usan el color de contraste (`c.hairLine`…: blanco sobre negro, tinta en los demás).
- **Orden de capas** (de atrás hacia adelante): espalda de la prenda (capucha) → **[cabeza, atrás]** pelo de atrás (o "cráneo" del tono del pelo) → orejas → cuello → prenda → extras de cuerpo (collar, bufanda, corbatín) → **[cabeza]** cara → pecas → mejillas → barba → arrugas → hoyuelos → boca → bigote → nariz → ojos → cejas → aretes → pelo de enfrente → lentes → sombrero → extras de cabeza.
- **Inclinación:** los dos grupos **[cabeza]** giran `tilt` grados alrededor de (256, 330); cuello, ropa y extras de cuerpo no.
- **Proporciones (`TRAITS`)** se aplican con `transform` por rasgo: ojos (separación, tamaño, altura) dentro de cada lado antes de reflejar, así siguen simétricos; cejas y arrugas de ojos los siguen; nariz se escala en (256, 262); boca y bigote se estiran en x alrededor de (256, 300). Los lentes siguen a los ojos y el puente se estira para seguir uniéndolos (`drawGlasses` en `render.js`, usa `h` = medio hueco del puente).
- **Ancho y largo de la cara (`faceW`, `faceH`):** `scalePath()` escala numéricamente la silueta alrededor de (256, 236) y ajusta `c.w`, `c.chin` y `c.faceD`. Todo lo que lee esos valores se acomoda solo: orejas, barbas, patitas de lentes, aretes, barbilla partida.
- **Orejas (`EARS`, `drawEar`):** van detrás de la cara y su borde interior se mete bajo ella, así nunca queda hueco aunque la cara se angoste (corazón, diamante). `earLobe()` da el lóbulo (`c.lx`, `c.ly`) donde cuelgan los aretes.
- **Hoyuelos (`DIMPLES`):** `cheek: true` siguen a las mejillas; los demás, a la boca (`mouthT`).
- **Barbas con `mouthHole`** (corta, completa, leñador) dibujan un parche de papel bajo la boca para que se lea sobre una barba negra.
- **Extras con `t`:** `"mouth"` (palillo) sigue a la boca; `"nose"` (arete en la nariz) sigue a la nariz.
- **Mirada:** `c.gx`/`c.gy` desplazan las pupilas; en el lado reflejado se invierte `gx` para que ambos ojos miren igual.
- El sombrero define `mask: [x0, x1, y]`: oculta el pelo dentro de la copa. Con sombreros anchos (máscara de más de 180 px) se dibujan patillas de pelo bajo el ala (`hatSideburns`), así el pelo corto no desaparece; no aplica a calvo ni rapado.
- **Fondo:** los patrones (`DECOS`) usan `c.dk(amt)`. En automático (`decoColor: ""`) es el color de fondo oscurecido `amt × intensidad` (suave 1, media 1.8, fuerte 2.8; tope 0.6), y en fondos oscuros se aclara. Con un color elegido (`decoColor`), es ese color mezclado sobre el fondo según la intensidad (`mix`: 0.45, 0.75, 1). Helpers: `smoothClosed()` (curva cerrada suave, para la mancha), `jitter()` (un elemento por celda, movido al azar estable, para destellos, corazones y confeti).
- Las piezas simétricas se dibujan solo del lado izquierdo (`left`) y se reflejan con `c.mirror()`. Si el lado derecho es distinto (guiño), la pieza trae `right`.
- Las barbas se recortan con la silueta de la cara (`c.clip(c.faceD)`), así su borde exterior es la mandíbula.
- **Trazos (`STROKES`, en `js/data.js`):** `limpio` (por defecto, estilo Notion: grueso, sin filtro), `plumilla`, `marcador`, `tinta`, `pincel` (seco), `lapiz`, `crayon`, `boceto`, `rapido`. Cada uno es datos: `sw` grosor, `rough` temblor, `freq` qué tan apretado tiembla, `ghost` opacidad de la pasada fantasma, `grain: [k, b]` motas color papel sobre la tinta (alfa = k·ruido + b) y `grainFreq` su tamaño (dos números = vetas, para el pincel).
- **Texturas de papel (`texture`):** nombres en `TEXTURES` (`js/data.js`), dibujo en `TEXTURE_FX` (`js/render.js`): cada una devuelve `[defs, capa]` y la capa va encima de todo, casi siempre con `mix-blend-mode: multiply` (tinte, fibras, manchas, relieve con `feDiffuseLighting`, viñeta, trama de puntos, tejido). No se aplica con fondo transparente. El antiguo `paper: true` se migra a `texture: "grano"`.
- **Selectores con muestra:** trazo y textura son mosaicos (`CATALOG.stroke`, `CATALOG.texture`) que sí muestran el efecto (`renderAvatar(..., { thumb: true, fx: true })`). Van como `<img>` con el SVG en data URL (se rasteriza una vez y no se repintan los filtros) y con una cara de muestra fija, para que "Sorpréndeme" no los redibuje: los de trazo solo siguen el grosor; los de papel, fondo, tinta y trazo.
- **Decoraciones agrupadas:** cada entrada de `DECOS` lleva `g` (`basico`, `patron`, `garabato`, `divertido`, `tech`; nombres en `DECO_GROUPS`) y la cuadrícula pone un encabezado `.tiles-head` al cambiar de grupo. Helpers nuevos: `star5()`, `spiralD()`.
- **Rendimiento (celular):** el filtro de trazo a mano es lo más caro de pintar. Solo se aplica si el desplazamiento pasa de 1.2 (no se nota por debajo, así que "Limpio" con su temblor por defecto va sin filtro) y nunca en miniaturas (salvo los selectores de trazo y textura). Las miniaturas se dibujan solo cuando están en pantalla o cerca (`IntersectionObserver`, 600 px de margen), en tandas de ~10 ms por cuadro, y no se redibujan si solo cambió algo que no se ve en ellas (temblor, semilla, textura). La sombra de la vista previa es `box-shadow` del marco (`data-shape`), no un `filter` CSS sobre el SVG.
- **Trazo a mano:** un solo filtro sobre todo el dibujo: `feTurbulence + feDisplacementMap` (temblor) y, si hay `grain`, ruido convertido en motas blancas que se pegan solo a lo dibujado (`feComposite operator="atop"`): la tinta se rompe y los rellenos blancos siguen blancos. En boceto y trazo rápido una copia "fantasma" con otra semilla asoma por los bordes.
- **Pixel art (`js/pixel.js`, `state.pixel`):** sprites de 64×64 **dibujados a mano**, no se calcula del vector. Todo vive en el objeto global `PX` (IIFE, para no chocar con `HAIRS`, `EYES`… de `parts.js`). Estilo: contorno de 1 px en tinta, luz de arriba a la izquierda, paleta corta: `K` tinta, `W` papel, `g`/`m`/`G` grises mezclados de la tinta (sombra, medio, brillo sobre negro), `r` rubor, `B` fondo, `D` color del patrón. Las piezas se definen como sprites ASCII (`.` nada, `#` relleno del tono, `%` brillo, `P` pupila que se mueve con la mirada) o como máscaras por filas (`spans`, `sym`, `disc`, `ell`) que `fill()` rellena y contornea. Capas: fondo → pelo de atrás → cuello y ropa → cara (orejas, cabeza, pecas, barba, ojos, cejas, nariz, boca, bigote, cubrebocas, aretes) → pelo de enfrente (proyecta sombra `g` en la frente) → lentes → sombrero (borra el pelo arriba de su ala) → audífonos → forma del marco. Tonos (`TONE`): negro, rayado = gris oscuro, punteado = gris medio, blanco. Proporciones que respeta: separación de ojos, altura de facciones, ancho de cara; la mirada mueve la pupila 1 px si cabe. `PX.SETS` dice qué piezas tienen sprite; en la UI las demás llevan `.no-px` y se ocultan, los grupos sin sprites (`PX_HIDE` en `app.js`) también, y "Sorpréndeme" solo elige entre las que tienen. Una pieza guardada sin sprite se dibuja con su sustituto (`FALLBACK`), sin tocar el estado. Vista previa: `<canvas class="px">` con `image-rendering: pixelated`; miniaturas: recorte del sprite (`PX.thumb`, recortes propios en `CROPS` de `pixel.js`). PNG: canvas escalado sin suavizar; SVG: un `path` de rectángulos por color.
- **Reflejar nariz y boca (`noseFlip`, `mouthFlip`):** `matrix(-1 0 0 1 512 0)` antes de su transform. La boca usa `mouthFT` (boca y extras con `t: "mouth"`); el bigote no se refleja.
- Los IDs de `defs` llevan prefijo `uid`, porque en la página conviven muchos SVG (vista previa, miniaturas, favoritos).

## Contexto de dibujo `c`
`c.path(d, fill, o)`, `c.line(d, o)`, `c.circle`, `c.ellipse`, `c.strands(d, color?)` (mechones), `c.curl`, `c.tube(d, ancho, relleno?)` (trazo grueso con contorno: rastas, diadema), `c.frame` (armazón de lentes), `c.mirror`, `c.clip`, `c.hatch(k)` y `c.dots(k)` (rayado/punteado transparente: sombras, rubor, barba de días).
- Opciones `o`: `noStroke`, `sw` (multiplicador de grosor), `color` (color de línea), `opacity`, `dash`.
- Rellenos: `c.skin` (papel), `c.ink`, `c.hair`/`c.hairLine`, `c.brow`, `c.beard`/`c.beardLine`, `c.hat`/`c.hatLine`, `c.hatBand`/`c.hatLine2` (cinta en tono opuesto al sombrero), `c.shirt`/`c.shirtLine`/`c.shirtStripe`, `c.bg`. Geometría: `c.w`, `c.chin`, `c.faceD`.

## Interfaz (`js/app.js`)
- `GROUPS` define qué selector va en qué pestaña. `kind`: sin valor = miniaturas, `"tone"` = muestras de tono, `"gaze"` = control segmentado, `"traits"` = deslizadores. `when` oculta grupos que no aplican.
- Las miniaturas se dibujan con `tilt: 0` para que los recortes fijos encuadren cada rasgo.
- `randomLook()` = tonos, mirada, fondo y proporciones (lo que cambia **Variar**). `randomAvatar()` = piezas + `randomLook()`. Las proporciones salen cerca del valor por defecto (suma de tres aleatorios), así casi todas las caras son creíbles y unas pocas exageradas.
- Las miniaturas solo se dibujan en la pestaña abierta, y cada una guarda su firma (`_sig`) para no redibujar si nada cambió.
- `localStorage`: `avatar-pic-state` (estado + pestaña + candados), `avatar-pic-favs`, `avatar-pic-recent`, `avatar-pic-lang`.
- Enlace: `#a=` + JSON en base64url con las `DESIGN_KEYS`.

## Trampas conocidas
- `styles.css` trae de Tapiz la regla de íconos `svg { stroke: currentColor }`. Los SVG del avatar llevan `class="av"` y una regla que la anula. Sin ella, los elementos sin `stroke` explícito (pecas, puntos) salen con contorno.
- Las claves de pieza se repiten entre catálogos (`puntos` existe en ojos, nariz y decoración). Al editar con buscar/reemplazar, ancla al catálogo correcto.
