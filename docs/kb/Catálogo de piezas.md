---
tipo: referencia
tags: [avatar-pic, catalogo]
---
# Catálogo de piezas

La clave del estado está entre paréntesis. La fuente de verdad es `js/parts.js` (`CATALOG`).

| Grupo | Opciones |
| --- | --- |
| Cara (`face`) | ovalada, redonda, cuadrada, corazón, alargada, diamante, mandíbula ancha |
| Ojos (`eyes`) | abiertos, puntos, grandes, entrecerrados, felices, relajados, pestañas, sorpresa, cerrados, guiño, brillantes, rayitas, aburridos, desconfiado, lagrimita, cansados |
| Mirada (`gaze`) | al frente, izquierda, derecha, arriba, abajo |
| Cejas (`brows`) | natural, escéptica (una levantada), gruesas, arqueadas, rectas, enojadas, preocupadas, uniceja, finas, sin cejas |
| Nariz (`nose`) | recta, botón, redonda, respingada, grande, aguileña, ancha, puntitos |
| Boca (`mouth`) | pícara, sonrisa, risa, sonrisa ladeada, neutral, mueca, silbando, sorpresa, lengua, triste, labios, nerviosa, torcida, colmillo, beso, mordiéndose el labio, chimuela, dientes |
| Arrugas y marcas (`lines`) | ninguno, ojeras, patas de gallo, de expresión, hoyuelos, frente, cicatriz, curita, barbilla partida |
| Pecas (`freckles`) | sin pecas, pocas, muchas, lunar |
| Mejillas (`blush`) | sin rubor, rayitas, sombreado, espiral |
| Peinado (`hair`) | calvo, rapado, despeinado, corto, raya de lado, copete, rizado, afro, rastas, largo lacio, ondulado, bob, chongo, cola de caballo, mohicano, picos, trenzas, flequillo de lado, melena |
| Variante (`hairVar`, 0–2) | cada peinado trae las suyas: calvo (liso, con lados, con mechón), rapado (parejo, con línea, más tupido), despeinado (normal, corto, al otro lado), corto (normal, al otro lado, casquete), raya de lado (izq., der., con volumen), copete (normal, alto, al otro lado), rizado (corto, mediano, largo), afro (grande, mediano, con banda), rastas (sueltas, recogidas, cortas), largo (raya en medio, con fleco, raya de lado), ondulado (largo, mediano, con fleco), bob (con fleco, raya en medio, asimétrico), chongo (alto, dos chongos, bajo), coleta (der., izq., dos coletas), mohicano (picos, liso, corto), picos (normal, cortos), trenzas (dos, una, cortas), flequillo (izq., der., corto), melena (normal, con fleco, raya en medio) |
| Barba (`beard`) | sin barba, sombra, corta, larga, candado, chiva, patillas |
| Bigote (`mustache`) | sin bigote, clásico, manubrio, herradura, lápiz, morsa |
| Lentes (`glasses`) | sin lentes, redondos, cuadrados, aviador, ojo de gato, de sol, medio aro, hexagonales, pequeños, de pasta, para leer, corazones, visera, monóculo |
| Sombrero (`hat`) | sin sombrero, gorra, gorro, fedora, vaquero, boina, copa, pescador, corona, moño |
| Algo que lo distinga (`extra`) | nada, audífonos, lápiz en la oreja, flor, palillo · de cuerpo: collar, bufanda, corbatín |
| Aretes (`earrings`) | sin aretes, broquel, aro, gota |
| Prenda (`shirt`) | camiseta, rayas, cuello V, sudadera, camisa, cuadros, cuello alto, saco, overol |
| Decoración (`deco`) | liso, círculo, garabato, puntos, rayas, rayos |

Tonos (`hairTone`, `beardTone`, `hatTone`, `shirtTone`): negro, rayado, punteado, blanco. `beardTone: ""` = igual que el pelo.
Proporciones (`TRAITS` en `js/data.js`, `[mín, máx, defecto, dispersión]`): `tilt`, `eyeGap`, `eyeSize`, `featY`, `noseSize`, `mouthW`.
Colores (solo fondo y línea): `BGS`, `INKS`. Cualquier otro se elige con el selector nativo.

Para agregar opciones: [[Cómo agregar una pieza]].
