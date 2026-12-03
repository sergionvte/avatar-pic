---
tipo: receta
tags: [avatar-pic, receta]
---
# Cómo agregar una pieza

1. **Dibuja en el lienzo de 512.** Usa las referencias de [[Arquitectura]] (ojos en y = 236, etc.). Usa solo comandos absolutos `M L C Q Z` para que se lea fácil.
2. **Agrega la entrada** al catálogo en `js/parts.js`:
   ```js
   miPieza: { n: ["Nombre ES", "Name EN"], draw: (c) => c.path("M…Z", c.hat) },
   ```
   - Piezas simétricas (ojos, cejas, mejillas, arrugas, aretes): usa `left` y el lado derecho sale reflejado. En arrugas, `eyes: true` hace que la pieza siga a los ojos.
   - Extras: `body: true` si va en el cuerpo (no gira con la cabeza). `t: "mouth"` o `t: "nose"` para que siga a la boca o a la nariz.
   - Barbas que tapan la boca: `mouthHole: true`. Usa `c.w`, `c.chin` y `c.faceD` (ya escalados por ancho/largo de cara), nunca medidas fijas de la cara.
   - Orejas: entrada en `EARS` con `k` (tamaño), `out` (qué tanto salen), `tip` (puntiaguda). Aretes: dibuja desde `c.lx`, `c.ly` (el lóbulo).
   - Hoyuelos: `left` y, si van en el cachete, `cheek: true`.
   - Peinados: `front` (sobre la cara) y, si el pelo cae por detrás, `back`. Si el peinado es al ras, agrega `noSkull: true`. Si el pelo es tan voluminoso que debe asomar alrededor del sombrero (afro), agrega `bigBack: true` y su `back` no se oculta.
   - Variantes de peinado: `vars: [V("Nombre", "Name", opciones)]`. El dibujo lee `c.hv` (0, 1, 2). Opciones que aplica `render.js` sin código extra: `mirror` (al otro lado), `t` (transform del frente), `tb` (transform de la parte de atrás); `sy(base, k)` estira en vertical fijando `y = base`. Si `back` devuelve "" se dibuja el "cráneo"; `skullToo` lo dibuja siempre. Al cambiar de peinado la variante vuelve a 0, y el candado del peinado también congela la variante.
   - Pelo rizado: no apiles círculos (se ve como sellos). Usa `bumpy(puntos, alto)` para una silueta de bucles irregulares (los puntos en sentido horario) y `spiral(c, x, y, r, giro)` solo para rizos sueltos sobre la piel. El interior va sólido: las espirales blancas dentro del pelo se quitaron a pedido. `curlyFront()` ya arma un fleco rizado.
   - Lentes: `lens` (lado izquierdo), `bridge`, `h` (medio hueco del puente), `arm` (x donde nace la patita), `armY` si no está a la altura 228, `k` para armazón más grueso, `dark` para mica oscura, `wide` para una sola pieza que cubre ambos ojos (visera), `single` para monóculo.
   - Sombreros: agrega `mask: [x0, x1, y]` con la caja donde el pelo debe ocultarse.
   - Decoraciones: agrega `g` con su grupo (`DECO_GROUPS`) y colócala junto a las de su grupo (el orden define los encabezados). Pinta con `c.dk(amt)`, nunca un color fijo, para que respeten color e intensidad del patrón. Helpers: `jitter()`, `fillP()`, `strokeP()`, `star5()`, `spiralD()`, `sparkle()`, `heart()`, `cloud()`.
   - Trazos: solo datos en `STROKES` (`sw`, `rough`, `freq`, `ghost`, `grain`, `grainFreq`); el filtro lo arma `render.js`.
   - Texturas de papel: nombre en `TEXTURES` (`js/data.js`) y su función en `TEXTURE_FX` (`js/render.js`) que devuelve `[defs, capa]`; usa `mix-blend-mode: multiply` para teñir sin tapar el dibujo.
   - Prendas: arma el torso con `body(escote, [x, y] izq., [x, y] der.)`. Así todas comparten los mismos hombros y solo cambia el escote (`BODY_CREW` = cuello redondo, `BODY_V` = cuello V). Mangas: `SLEEVES`. Si tu escote no empieza en los hombros del cuello redondo (`[200, 372]` y `[312, 372]`), ponle `neck: [[x, y] izq., [x, y] der.]` con los puntos donde empieza: el cuello termina ahí y no se asoma un pico por encima del hombro (en cuello alto van debajo del cuello de la prenda). Ojo: la ropa se dibuja desplazada `BODY_DY` (hoy −16, o sea 16 más arriba) respecto a sus coordenadas, y su borde de abajo va en y=540 (no 512) para que nunca quede hueco, así que dibújala en las coordenadas de siempre; si una parte debe quedar fija respecto a la cara (como el borde del cuello alto), réstale `BODY_DY`. Detalles sobre la tela en `c.shirtLine` para que se vean sobre negro.
3. **Blanco y negro:** rellena con el tono de su grupo (`c.hair`, `c.beard`, `c.hat`, `c.shirt`) o con `PAPER`/`c.ink`. Las líneas interiores sobre un tono van en su contraste (`c.hairLine`, `c.shirtLine`…), si no, desaparecen sobre el negro. Sombras: `c.hatch()` o `c.dots()`, nunca grises. La cara no lleva relleno: es `c.skin` (papel).
4. **Azar:** si la pieza es rara o "especial", ajusta su peso en `randomAvatar()` (`js/app.js`).
5. **Pixel art:** una pieza nueva del vector no aparece en modo pixel hasta que tenga sprite. Para dárselo: agrégalo en `js/pixel.js` (sprite ASCII o máscara por filas, en la tabla de su grupo: `EYES`, `MOUTHS`, `HAIR`, `SHIRTS`…) y, si el grupo usa una lista fija, en `PX.SETS`. Mantén el estilo: contorno de 1 px, luz de arriba a la izquierda, solo los códigos de color de la paleta. Si no le haces sprite, ponle un sustituto en `FALLBACK` para que una elección guardada se vea parecida.
6. **Revisa:** abre `index.html`, ve a la pestaña y compara la miniatura con el avatar grande. Si la miniatura se corta, ajusta `CROPS` en `js/data.js`.
7. Si agregas un grupo nuevo: entrada en `CATALOG`, en `DEFAULT_AVATAR`, en `GROUPS` (`js/app.js`), en `CROPS`, en `randomAvatar()`, en `LOCKS` y su texto `g_<clave>` en `js/i18n.js`.
8. Actualiza [[Catálogo de piezas]].
