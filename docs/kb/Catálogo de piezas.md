---
tipo: referencia
tags: [avatar-pic, catalogo]
---
# Catálogo de piezas

La clave del estado está entre paréntesis. La fuente de verdad es `js/parts.js` (`CATALOG`).

| Grupo | Opciones |
| --- | --- |
| Cara (`face`) | ovalada, redonda, cuadrada, corazón, alargada, diamante, mandíbula ancha, rectangular |
| Orejas (`ears`) | normales, pequeñas, grandes, despegadas, de duende |
| Ojos (`eyes`) | abiertos, puntos, grandes, entrecerrados, felices, relajados, pestañas, sorpresa, cerrados, guiño, brillantes, rayitas, aburridos, desconfiado, lagrimita, cansados |
| Mirada (`gaze`) | al frente, izquierda, derecha, arriba, abajo |
| Cejas (`brows`) | natural, escéptica (una levantada), gruesas, arqueadas, rectas, enojadas, preocupadas, uniceja, finas, pobladas, cortas, sin cejas |
| Nariz (`nose`) | recta, botón, redonda, respingada, grande, aguileña, ancha, puntitos, chata, larga, con bulto |
| Boca (`mouth`) | pícara, sonrisa, risa, sonrisa ladeada, neutral, mueca, silbando, sorpresa, lengua, triste, labios, nerviosa, torcida, colmillo, beso, mordiéndose el labio, chimuela, dientes, sonrisota, tímida, carcajada, ¡guácala!, dientes de conejo, puchero |
| Arrugas y marcas (`lines`) | ninguno, ojeras, patas de gallo, de expresión, frente, cicatriz, curita, barbilla partida |
| Pecas (`freckles`) | sin pecas, pocas, muchas, lunar |
| Mejillas (`blush`) | sin rubor, rayitas, sombreado, espiral |
| Hoyuelos (`dimples`) | sin hoyuelos, junto a la boca, en los cachetes, solo uno. Antes eran una opción de arrugas: `lines: "hoyuelos"` se migra a `dimples: "sonrisa"` al cargar. |
| Peinado (`hair`) | calvo, rapado, despeinado, corto, raya de lado, copete, rizado, afro, rastas, largo lacio, ondulado, bob, chongo, cola de caballo, mohicano, picos, trenzas, flequillo de lado, melena |
| Variante (`hairVar`, 0–2) | cada peinado trae las suyas: calvo (liso, con lados, con mechón), rapado (parejo, con línea, más tupido), despeinado (normal, corto, al otro lado), corto (normal, al otro lado, casquete), raya de lado (izq., der., con volumen), copete (normal, alto, al otro lado), rizado (corto, mediano, largo), afro (grande, mediano, con banda), rastas (sueltas, recogidas, cortas), largo (raya en medio, con fleco, raya de lado), ondulado (largo, mediano, con fleco), bob (con fleco, raya en medio, asimétrico), chongo (alto, dos chongos, bajo), coleta (der., izq., dos coletas), mohicano (picos, liso, corto), picos (normal, cortos), trenzas (dos, una, cortas), flequillo (izq., der., corto), melena (normal, con fleco, raya en medio) |
| Barba (`beard`) | sin barba, sombra, corta, larga, candado, chiva, patillas, completa, leñador, contorno, chivo largo |
| Bigote (`mustache`) | sin bigote, clásico, manubrio, herradura, lápiz, morsa, cepillo, grueso, puntas arriba |
| Lentes (`glasses`) | sin lentes, redondos, cuadrados, aviador, ojo de gato, de sol, medio aro, hexagonales, pequeños, de pasta, para leer, corazones, visera, monóculo |
| Sombrero (`hat`) | sin sombrero, gorra, gorro, fedora, vaquero, boina, copa, pescador, corona, moño, paliacate, gorra al revés |
| Algo que lo distinga (`extra`) | nada, audífonos, lápiz en la oreja, flor, palillo, arete en la nariz, cubrebocas · de cuerpo: collar, bufanda, corbatín |
| Aretes (`earrings`) | sin aretes, broquel, aro, gota, argollas, doble |
| Prenda (`shirt`) | camiseta, rayas, cuello V, sudadera, camisa, cuadros, cuello alto, saco, overol, polo, chamarra, blusa, hawaiana, sin mangas, chaleco |
| Decoración (`deco`) | **Formas:** liso, círculo, mancha, arco, explosión, marco · **Patrones:** puntos, lunares, medio tono, rayas, diagonales cruzadas, cuadrícula, libreta, cuadros, ondas, zigzag, rayos · **Garabatos:** garabato, rayones de plumón, espiral, marcas de cómic, doodles, remolinos · **Divertidos:** destellos, corazones, confeti, nubes, arcoíris, burbujas, música, espacio, rayitos, flores · **Tech:** circuito, píxeles, código, binario, red, ventanas |
| Trazo (`stroke`) | limpio, plumilla, marcador, tinta, pincel seco, lápiz, crayón, boceto, trazo rápido |
| Pixel art (`pixel`) | apagado · encendido: sprites de 64×64 hechos a mano (lista abajo) |
| Reflejar (`noseFlip`, `mouthFlip`) | nariz y boca, cada una por su lado |
| Textura del papel (`texture`) | sin textura, grano, kraft, acuarela, arrugado, papel viejo, periódico, lienzo |
| Intensidad del patrón (`decoStrength`) | suave, media, fuerte (`DECO_STRENGTH` en `js/data.js`) |
| Color del patrón (`decoColor`) | automático (`""`), `DECO_COLORS` (blanco, negro, amarillo, coral, rosa, lila, azul, turquesa, verde, arena) o cualquiera con el selector. Pinta patrones y mancha. |

Tonos (`hairTone`, `beardTone`, `hatTone`, `shirtTone`): negro, rayado, punteado, blanco. `beardTone: ""` = igual que el pelo.
Proporciones (`TRAITS` en `js/data.js`, `[mín, máx, defecto, dispersión]`): `tilt`, `eyeGap`, `eyeSize`, `featY`, `noseSize`, `mouthW`, `faceW` (ancho de la cara), `faceH` (largo).
Tamaño del avatar (`zoom`, 70–130 %, por defecto 110): en Estilo → Forma y tamaño. No lo toca el azar.
Colores (solo fondo y línea): `BGS` (18: claros, pastel más intensos, azul marino y negro), `INKS`. Cualquier otro se elige con el selector nativo.

Para agregar opciones: [[Cómo agregar una pieza]].

## Piezas con versión pixel art

Solo estas se ven con el modo pixel encendido (`PX.SETS` en `js/pixel.js`); el resto se oculta.

| Grupo | Sprites |
|---|---|
| Cara | ovalada, redonda, cuadrada, alargada |
| Orejas | normales, pequeñas, grandes |
| Ojos | puntos, abiertos, grandes, sorpresa, entrecerrados, felices, cerrados, guiño |
| Cejas | natural, escéptica, gruesas, enojadas, preocupadas, sin cejas |
| Nariz | recta, botón, redonda, grande, puntitos, chata |
| Boca | pícara, sonrisa, risa, ladeada, neutral, triste, sorpresa, lengua, dientes, sonrisota |
| Pecas / rubor | pocas, muchas, lunar · rayitas, sombreado |
| Peinado | calvo, rapado, corto, raya de lado, despeinado, rizado, afro, largo lacio, bob, chongo, cola de caballo, mohicano |
| Barba / bigote | sombra, corta, completa, chiva · clásico, manubrio, lápiz |
| Lentes | redondos, cuadrados, de pasta, de sol, aviador |
| Sombrero | gorra, gorro, fedora, boina, corona |
| Extra / aretes | audífonos, palillo, cubrebocas · broquel, aro |
| Prenda | camiseta, rayas, cuello V, sudadera, camisa, polo, saco, cuadros |
| Decoración | círculo, puntos, rayas, cuadrícula, destellos, corazones, píxeles |
