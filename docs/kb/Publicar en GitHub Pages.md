---
tipo: receta
tags: [avatar-pic, despliegue]
---
# Publicar en GitHub Pages

1. Lleva los cambios a `main` (merge de la rama de trabajo).
2. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)`**.
3. La URL queda en `https://sergionvte.github.io/avatar-pic/`.

No hace falta Actions ni `.nojekyll`: no hay archivos que empiecen con `_`.

**Caché:** los archivos se piden con `?v=N` en `index.html`. Sube `N` cuando cambies CSS o JS para que los navegadores no usen la versión vieja.
