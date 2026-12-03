# Boceto — creador de avatares estilo dibujo (diseño)

## Intención
App web estática (GitHub Pages) para crear avatares con trazo de boceto y mucha personalización. Hermana de **Tapiz** (sergionvte/tapiz): misma interfaz, mismas costumbres (Sorpréndeme, Variar, favoritos, enlace, deshacer, ES/EN), pero el producto es un avatar, no un fondo de pantalla.

## Objetivos
- Personalizar: forma de cara, piel, ojos (+color), cejas, nariz, boca, pecas, rubor, peinado (+color), barba, bigote (+color de vello), lentes (+color), sombrero (+color), aretes (+color), camisa (+color), fondo.
- Botón **Sorpréndeme** (todo aleatorio) y **Variar** (solo colores). **Candados** por grupo para que lo aleatorio no toque lo que ya te gustó.
- **Favoritos** e **historial reciente** en el navegador; exportar/importar favoritos como respaldo (JSON).
- Descargar **PNG** (512/1024/2048, fondo opcional transparente) y **SVG**. Enlace para compartir (`#a=`).
- Estilo de dibujo configurable: trazo (lápiz/tinta/marcador), relleno (color/pastel/solo línea), color de línea, temblor, grosor, sombreado con rayado.

## No-objetivos
Cuentas, backend, sincronización entre dispositivos, animación, subir fotos.

## Anti-objetivos
Que se vea como clip-art vectorial limpio (pierde el carácter de boceto). Que dependa de build/npm para publicarse.

## Enfoques considerados
1. **HTML + JS + SVG sin build (elegido).** Igual que Tapiz; Pages lo sirve tal cual.
2. Vite + TypeScript con GitHub Actions: más estructura, pero pipeline y dependencias sin necesidad real.
3. Canvas en vez de SVG: descartado; SVG permite capas, recortes por parte, export vectorial y miniaturas por recorte de viewBox.

## Diseño
- Avatar = SVG 512×512 compuesto por capas (pelo detrás → capucha → orejas → cuello → camisa → cara → pecas/rubor → barba → boca → bigote → nariz → ojos → cejas → aretes → pelo frente → lentes → sombrero). El sombrero enmascara el pelo dentro de su copa.
- Trazo de boceto: filtro `feTurbulence + feDisplacementMap` sobre todo el dibujo; en lápiz, una segunda pasada "fantasma" con otra semilla para doble línea. Textura de papel con ruido.
- Lado derecho de piezas simétricas = espejo del izquierdo.
- Miniaturas de cada opción = el avatar actual con esa opción, recortado (viewBox) a la zona de la pieza.
- Archivos: `js/i18n.js`, `js/data.js` (paletas, estado por defecto), `js/parts.js` (catálogo y dibujo), `js/render.js` (composición SVG), `js/app.js` (interfaz).

## Decisiones del builder
Nombre "Boceto"; catálogos concretos; pesos de aleatoriedad; Variar = solo colores (no piel).
