---
tipo: decisiones
tags: [boceto, adr]
---
# Decisiones

| Fecha | Decisión | Por qué |
| --- | --- | --- |
| 2026-12-03 | HTML + JS sin build, como [[Tapiz]] | GitHub Pages lo sirve tal cual; nada que mantener. Vite + TS no aporta a este tamaño. |
| 2026-12-03 | SVG en vez de Canvas | Capas, recortes por pieza, exportar en vector y miniaturas recortando el `viewBox` del mismo dibujo. |
| 2026-12-03 | Trazo de boceto con filtro de desplazamiento sobre todo el dibujo | Un solo filtro: barato y coherente. Aplicarlo por pieza haría que rellenos y líneas se separen de forma distinta. |
| 2026-12-03 | "Fantasma" del lápiz debajo del dibujo | Así solo asoma en los bordes. Una pasada de solo líneas encima mostraría trazos ocultos (la cara bajo el pelo). |
| 2026-12-03 | Candados por grupo | Sin ellos, Sorpréndeme destruye lo que ya te gustó. |
| 2026-12-03 | Variar = solo colores, sin tocar la piel | La piel es identidad; los colores de ropa y pelo son lo que uno quiere explorar. |
| 2026-12-03 | Favoritos guardan el estado, no una imagen | Pesa poco, se redibuja con cualquier mejora del dibujo y permite exportar/importar en JSON. |
| 2026-12-03 | Nombre "Boceto" | Nombre de trabajo; se cambia en `index.html`, `manifest.webmanifest`, `js/i18n.js`. |
