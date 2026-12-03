---
tipo: decisiones
tags: [avatar-pic, adr]
---
# Decisiones

| Fecha | Decisión | Por qué |
| --- | --- | --- |
| 2026-12-03 | HTML + JS sin build, como [[Tapiz]] | GitHub Pages lo sirve tal cual; nada que mantener. Vite + TS no aporta a este tamaño. |
| 2026-12-03 | SVG en vez de Canvas | Capas, recortes por pieza, exportar en vector y miniaturas recortando el `viewBox` del mismo dibujo. |
| 2026-12-03 | Trazo de boceto con filtro de desplazamiento sobre todo el dibujo | Un solo filtro: barato y coherente. Aplicarlo por pieza haría que rellenos y líneas se separen de forma distinta. |
| 2026-12-03 | "Fantasma" del lápiz debajo del dibujo | Así solo asoma en los bordes. Una pasada de solo líneas encima mostraría trazos ocultos (la cara bajo el pelo). |
| 2026-12-03 | Candados por grupo | Sin ellos, Sorpréndeme destruye lo que ya te gustó. |
| 2026-12-03 | Variar = solo colores, sin tocar la piel | La piel es identidad; los colores de ropa y pelo son lo que uno quiere explorar. *(Reemplazada abajo.)* |
| 2026-12-03 | Rediseño: blanco y negro, sin relleno de piel; detalles con tono de tinta (negro, rayado, punteado, blanco) | Pedido: menos genéricos, con personalidad, estilo boceto o una línea. Costo: sin color de piel no hay forma directa de mostrar tono de piel; se podría ofrecer un sombreado leve de cara si se pide. |
| 2026-12-03 | Personalidad = asimetría + proporciones + detalles narrativos | Lo genérico viene de caras simétricas con rasgos en el mismo sitio. Se agregaron inclinación, mirada, ceja escéptica, sonrisa ladeada, proporciones por rasgo y extras (lápiz en la oreja, curita, audífonos). |
| 2026-12-03 | ~~"Una línea" como trazo~~ → reemplazado por "Limpio" | Lo que se buscaba era el estilo, no la técnica de un trazo continuo. |
| 2026-12-03 | Estilo por defecto tipo Notion (referencia de estilo, no copia): trazo "Limpio" grueso y parejo (sw 4.2, temblor mínimo), sin papel, sin fantasma, sin sombra de cuello, fondo liso, ojos de punto | Pedido explícito. El azar favorece pelo negro sólido y ojos de punto; rayado/punteado quedan como opción. Boceto y Tinta siguen disponibles en Estilo. |
| 2026-12-03 | Rizado y afro con silueta de bucles irregulares + espirales sueltas | La versión de círculos en fila con el mismo arco blanco se veía como un patrón de sellos, no como pelo. |
| 2026-12-03 | Variantes por peinado (`hairVar`) en vez de más peinados sueltos | Agrupa versiones del mismo corte (largo, fleco, lado) y no infla la lista principal. Se quitaron los rizos sueltos sobre la frente: se veían como manchas fuera del pelo. |
| 2026-12-03 | Variar = mismas piezas, otros tonos, mirada y proporciones | En B/N ya no hay colores que variar; lo que cambia el carácter sin cambiar las piezas son proporciones y mirada. |
| 2026-12-03 | Favoritos guardan el estado, no una imagen | Pesa poco, se redibuja con cualquier mejora del dibujo y permite exportar/importar en JSON. |
| 2026-12-03 | Hoyuelos como grupo propio (antes una opción de arrugas) | Así se combinan con arrugas, pecas y rubor. Los guardados con `lines: "hoyuelos"` se migran solos. |
| 2026-12-03 | Tamaño del avatar con ancla abajo (256, 512) | Al alejar, el busto sigue apoyado en el borde; con el ancla anterior (y = 500) quedaba una franja vacía abajo. El cambio desplaza el dibujo 1 px: imperceptible. Máximo 130 %: más arriba se corta el pelo. |
| 2026-12-03 | Orejas con borde interior escondido bajo la cara | Con forma de cara y ancho variables, una oreja pegada a un punto fijo dejaba huecos. |
| 2026-12-03 | Patrones de fondo en el mismo tono del fondo, con intensidad elegible | Mantiene el estilo B/N: el avatar es lo que contrasta y el fondo acompaña. "Fuerte" existe para quien quiera más presencia. |
| 2026-12-03 | Patillas de pelo bajo sombreros anchos | Antes el pelo corto desaparecía y el avatar se veía calvo con sombrero. |
| 2026-12-03 | Torso con hombros caídos, común a todas las prendas (`body()`) | El torso anterior era un domo de lados rectos ("campana") y cada prenda copiaba su propia silueta. También se rehicieron la capucha (se veía como burbujas), el cuello alto (parecía tubo), la chamarra (el cierre parecía escalera) y la de tirantes (sus líneas parecían cárdigan). |
| 2026-12-03 | Rendimiento en celular: sin filtro en miniaturas ni con temblor imperceptible, miniaturas solo en pantalla y por tandas, sombra sin `filter` | Medido con CPU ×6: tocar una pieza pasaba de 340–575 ms a 80–120 ms; filtros en la página de 157 a 0, nodos de 15 mil a 2,500. El costo: "Limpio" con temblor ≤ 66 ya no lleva el desplazamiento de 0.9 px, que no se veía. |
| 2026-12-03 | Color del patrón mezclado con el fondo según la intensidad | Así "suave" sigue siendo suave con cualquier color, y "fuerte" da el color puro. |
| 2026-12-03 | Trazos y texturas como mosaicos con muestra (antes botones de texto y una casilla de papel) | Con 9 trazos y 8 papeles el nombre no basta para elegir. Los mosaicos usan una cara de muestra fija y van como `<img>`: con la cara del usuario, "Sorpréndeme" redibujaba sus filtros y pasaba de ~120 a ~330 ms (CPU ×6). |
| 2026-12-03 | Grano del lápiz/crayón como motas color papel encima de la tinta (`atop`), no como transparencia | Volver transparente la tinta también vaciaba los rellenos blancos de la cara y se veía el fondo a través. Se descartó un "sangrado" de tinta con desenfoque: dejaba todo borroso. |
| 2026-12-03 | Decoraciones en grupos con encabezado | Con 38 opciones la lista plana ya no se podía recorrer. |
| 2026-12-03 | ~~Pixel art calculado del vector~~ (reemplazado, ver abajo) | Son más de 200 piezas: dos versiones de cada una serían imposibles de mantener. Bajar la resolución sin más ensuciaba la cara (líneas rotas, grises, la tinta comiéndose todo). Lo que funcionó: líneas de ~1 px antes de bajar, color mayoritario por pixel, esqueleto de 1 px y tramas para los patrones. Se probó y descartó: quitar rellenos para sacar las líneas (aparecían las líneas tapadas) y muestrear el centro de cada pixel (se perdían líneas). |
| 2026-12-03 | Resoluciones 64 (Retro 16 bits), 128 (por defecto) y 256 | El usuario pidió ver detalles de los contornos; abajo de 64 ya no se distinguía la cara. En 256 las líneas quedan de 2 px para que no se vea como el vector con ruido. |
| 2026-12-03 | Barba de sombra y sombreado en medio tono en pixel art | En puntos de tinta pura se veía como una malla; un tono intermedio es como lo hacen los pixel artists. |
| 2026-12-03 | Pixel art con sprites dibujados a mano (64×64) y un catálogo curado, en vez de convertir el vector | El usuario probó la conversión y no le gustó: no se veía como pixel art hecho a propósito. Se hizo primero una muestra (1 cara, 3 ojos, 3 bocas, 3 peinados, 2 prendas) para fijar estilo; la aprobó y se dibujó el resto. Se eligió un catálogo de ~85 piezas y no las ~270 del vector: las piezas sin sprite se ocultan en modo pixel y una elegida antes se dibuja con un sustituto. Resolución 64 (estilo SNES), sin selector de tamaño. |
| 2026-12-03 | `overflow-anchor: none` en el panel | Al elegir una pieza, el "scroll anchoring" de Chrome movía la lista (de 30 a 300 px) cuando se redibujaban las miniaturas. Ya pasaba antes, pero con 38 decoraciones se notaba mucho. El panel no tiene contenido que cambie de alto sobre lo que ves, así que el anclaje no aporta nada. |
| 2026-12-03 | Nombre "Avatar-pic" (antes "Boceto", nombre de trabajo) | Coincide con el repo. Claves de localStorage `avatar-pic-*`. |
| 2026-12-03 | El cuello termina en el punto donde la prenda toca el hombro (`neck` por prenda) | El cuello terminaba 6 px más afuera que el escote y asomaba como un pico en ambos hombros en todas las prendas; en cuello alto, además, se veía un triángulo de piel entre el cuello y el hombro. |
| 2026-12-03 | Ropa 12 unidades más abajo (`BODY_DY`), cuello más largo | Con el cuello corto los hombros quedaban pegados a la barbilla y el avatar se veía encogido. La ropa y los extras del cuerpo se dibujan con `translate(0 12)` y el cuello se alarga lo mismo; en cuello alto, el cuello de la prenda sigue llegando a la barbilla y los hombros arrancan directo de él (antes hacían un escalón). |
