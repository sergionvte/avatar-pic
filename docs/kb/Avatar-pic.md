---
tipo: moc
proyecto: avatar-pic
repo: sergionvte/avatar-pic
tags: [avatar-pic, proyecto]
actualizado: 2026-12-03
---
# Avatar-pic — mapa del proyecto

Creador de avatares a tinta en blanco y negro, con personalidad (asimetría, proporciones, mirada, detalles). Web estática para GitHub Pages, hermana de [[Tapiz]] (misma interfaz).

## Notas
- [[Arquitectura]]: archivos, orden de capas, cómo se dibuja.
- [[Catálogo de piezas]]: todas las opciones disponibles.
- [[Cómo agregar una pieza]]: receta paso a paso.
- [[Decisiones]]: por qué está hecho así.
- [[Publicar en GitHub Pages]]: despliegue.
- [[Pendientes]]: ideas y deuda conocida.

## En una línea
Estado → `renderAvatar()` → SVG 512 × 512 en tinta + tonos, con filtro de temblor → vista previa, miniaturas, PNG/SVG.
