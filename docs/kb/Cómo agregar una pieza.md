---
tipo: receta
tags: [boceto, receta]
---
# Cómo agregar una pieza

1. **Dibuja en el lienzo de 512.** Usa las referencias de [[Arquitectura]] (ojos en y = 236, etc.). Usa solo comandos absolutos `M L C Q Z` para que se lea fácil.
2. **Agrega la entrada** al catálogo en `js/parts.js`:
   ```js
   miPieza: { n: ["Nombre ES", "Name EN"], draw: (c) => c.path("M…Z", c.hatColor) },
   ```
   - Piezas simétricas (ojos, cejas, rubor, aretes): usa `left` y el lado derecho sale reflejado.
   - Peinados: `front` (sobre la cara) y, si el pelo cae por detrás, `back`. Si el peinado es al ras, agrega `noSkull: true`.
   - Sombreros: agrega `mask: [x0, x1, y]` con la caja donde el pelo debe ocultarse.
3. **Colores:** usa los de `c` (`c.hair`, `c.shirt`…). Para tonos derivados usa `c.shade(color, ±0.x)`. Usa `{ raw: true }` solo si el color no debe aclararse en modo pastel ni volverse papel en "solo línea".
4. **Azar:** si la pieza es rara o "especial", ajusta su peso en `randomAvatar()` (`js/app.js`).
5. **Revisa:** abre `index.html`, ve a la pestaña y compara la miniatura con el avatar grande. Si la miniatura se corta, ajusta `CROPS` en `js/data.js`.
6. Si agregas un grupo nuevo: entrada en `CATALOG`, en `DEFAULT_AVATAR`, en `GROUPS` (`js/app.js`), en `CROPS`, en `LOCKS` y su texto `g_<clave>` en `js/i18n.js`.
7. Actualiza [[Catálogo de piezas]].
