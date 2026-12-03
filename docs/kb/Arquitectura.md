---
tipo: arquitectura
tags: [boceto, codigo]
---
# Arquitectura

Sin build ni dependencias: `index.html` carga scripts clásicos en este orden (todos comparten el ámbito global):

```mermaid
graph LR
  i18n[js/i18n.js<br>textos ES/EN, t(), tn()] --> app
  data[js/data.js<br>paletas, DEFAULT_AVATAR,<br>CROPS, LOCKS] --> parts
  parts[js/parts.js<br>CATALOG de piezas] --> render
  render[js/render.js<br>renderAvatar(), zoomBox()] --> app[js/app.js<br>interfaz]
  data --> app
```

## Dibujo (`renderAvatar(state, opts)` → texto SVG)
- Lienzo de 512 × 512. Referencias: centro x = 256, línea de ojos y = 236 (ojo izquierdo x = 216), boca ≈ 300.
- La figura se escala ×1.1 alrededor de (256, 500) (`ZOOM`) para que la cabeza llene el cuadro. Los recortes de miniatura (`CROPS`) están en coordenadas sin zoom y pasan por `zoomBox()`.
- **Orden de capas** (de atrás hacia adelante): espalda de la prenda (capucha) → pelo de atrás (o "cráneo" del color del pelo) → orejas → cuello → prenda → cara → pecas → rubor → barba → boca → bigote → nariz → ojos → cejas → aretes → pelo de enfrente → lentes → sombrero.
- El sombrero define `mask: [x0, x1, y]`: oculta el pelo dentro de la copa.
- Las piezas simétricas se dibujan solo del lado izquierdo (`left`) y se reflejan con `c.mirror()`. Si el lado derecho es distinto (guiño), la pieza trae `right`.
- Las barbas se recortan con la silueta de la cara (`c.clip(c.faceD)`), así su borde exterior es la mandíbula.
- **Trazo a mano:** todo el dibujo pasa por `feTurbulence + feDisplacementMap`. En el trazo de lápiz, una copia "fantasma" con otra semilla y opacidad 0.32 asoma por los bordes. La textura de papel es ruido encima de todo.
- Los IDs de `defs` llevan prefijo `uid`, porque en la página conviven muchos SVG (vista previa, miniaturas, favoritos).

## Contexto de dibujo `c`
`c.path(d, fill, o)`, `c.line(d, o)`, `c.circle`, `c.ellipse`, `c.strands` (mechones), `c.curl`, `c.frame` (armazón con contorno), `c.mirror`, `c.clip`, `c.hatch`, `c.dots`.
- Opciones `o`: `raw` (no aplicar el modo de relleno), `noStroke`, `sw` (multiplicador de grosor), `color` (color de línea), `opacity`, `dash`.
- Colores disponibles: `c.skin`, `c.hair`, `c.beard`, `c.eyeColor`, `c.frameColor`, `c.hatColor`, `c.earring`, `c.shirt`, `c.bg`, `c.ink`.
- El modo de relleno ("pastel" aclara; "solo línea" pinta todo color papel) se aplica en `fillOf()` salvo con `raw`.

## Interfaz (`js/app.js`)
- `GROUPS` define qué selector va en qué pestaña. `kind: "color"` muestra muestras de color; si no, miniaturas. `when` oculta grupos que no aplican.
- Las miniaturas solo se dibujan en la pestaña abierta, y cada una guarda su firma (`_sig`) para no redibujar si nada cambió.
- `localStorage`: `boceto-state` (estado + pestaña + candados), `boceto-favs`, `boceto-recent`, `boceto-lang`.
- Enlace: `#a=` + JSON en base64url con las `DESIGN_KEYS`.

## Trampas conocidas
- `styles.css` trae de Tapiz la regla de íconos `svg { stroke: currentColor }`. Los SVG del avatar llevan `class="av"` y una regla que la anula. Sin ella, los elementos sin `stroke` explícito (pecas, puntos) salen con contorno.
- Las claves de pieza se repiten entre catálogos (`puntos` existe en ojos, nariz y decoración). Al editar con buscar/reemplazar, ancla al catálogo correcto.
