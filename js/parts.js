"use strict";
// ---------- avatar parts ----------
// Every part draws into a 512 × 512 canvas through the drawing context `c` (see render.js).
// Left-side geometry is drawn once and mirrored with c.mirror() for the right side.
// Reference points: head centre x = 256, eye line y = 236 (left eye x = 216), mouth ≈ 300.
// Each option: { n: [es, en], ...drawing functions }. The first option of each group is the "none"
// or default one used when a stored id is unknown.

// Points along an ellipse arc (degrees, 0 = right, 90 = up) — used for curls and afro clouds.
function arcPoints(cx, cy, rx, ry, a0, a1, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1))) * Math.PI / 180;
    pts.push([cx + rx * Math.cos(a), cy - ry * Math.sin(a)]);
  }
  return pts;
}

// ---------- face ----------
// w = half width at the eye line (ears and glasses arms attach there), chin = lowest point.
const FACES = {
  ovalada: { n: ["Ovalada", "Oval"], w: 96, chin: 340,
    d: "M256 116 C318 116 352 162 352 226 C352 292 310 340 256 340 C202 340 160 292 160 226 C160 162 194 116 256 116 Z" },
  redonda: { n: ["Redonda", "Round"], w: 104, chin: 336,
    d: "M256 122 C324 122 360 168 360 234 C360 298 314 336 256 336 C198 336 152 298 152 234 C152 168 188 122 256 122 Z" },
  cuadrada: { n: ["Cuadrada", "Square"], w: 96, chin: 340,
    d: "M256 118 C320 118 352 150 352 210 L350 282 C348 322 312 340 256 340 C200 340 164 322 162 282 L160 210 C160 150 192 118 256 118 Z" },
  corazon: { n: ["Corazón", "Heart"], w: 97, chin: 344,
    d: "M256 116 C322 116 356 158 354 218 C352 272 316 320 256 344 C196 320 160 272 158 218 C156 158 190 116 256 116 Z" },
  alargada: { n: ["Alargada", "Long"], w: 90, chin: 350,
    d: "M256 106 C314 106 346 150 346 218 C346 294 312 350 256 350 C200 350 166 294 166 218 C166 150 198 106 256 106 Z" },
  diamante: { n: ["Diamante", "Diamond"], w: 98, chin: 342,
    d: "M256 114 C300 114 332 150 350 214 C360 250 336 300 300 326 C282 338 268 342 256 342 C244 342 230 338 212 326 C176 300 152 250 162 214 C180 150 212 114 256 114 Z" },
};

const EARS = (c) => {
  const x = 256 - c.w;
  const ear = c.path(`M${x + 3} 212 C${x - 18} 202 ${x - 25} 262 ${x + 3} 270 Z`, c.skin)
    + c.line(`M${x - 6} 226 C${x - 12} 236 ${x - 10} 250 ${x - 2} 256`, { sw: 0.7 });
  return ear + c.mirror(ear);
};

const NECK = (c) => {
  let m = c.path("M230 290 L230 356 C228 368 214 372 194 374 L256 452 L318 374 C298 372 284 368 282 356 L282 290 Z", c.skin);
  // Shadow under the chin.
  const sh = "M230 316 C244 350 268 350 282 316 L282 346 C268 360 244 360 230 346 Z";
  m += c.shading ? c.path(sh, c.hatch(c.shade(c.skin, -0.35)), { raw: true, noStroke: true })
    : c.path(sh, c.shade(c.skin, -0.12), { noStroke: true });
  return m;
};

// ---------- eyes (left eye centred on 216, 236) ----------
const eyeOpen = (c) =>
  c.ellipse(216, 236, 15, 12, "#ffffff")
  + c.circle(216, 237, 8, c.eyeColor)
  + c.circle(216, 237, 3.8, c.ink, { raw: true, noStroke: true })
  + c.circle(219, 234, 2.2, "#ffffff", { raw: true, noStroke: true })
  + c.line("M200 233 Q216 219 232 233", { sw: 1.5 });
const eyeHappy = (c) => c.line("M202 242 Q216 226 230 242", { sw: 1.5 });
const EYES = {
  abiertos: { n: ["Abiertos", "Open"], left: eyeOpen },
  puntos: { n: ["Puntos", "Dots"], left: (c) => c.ellipse(216, 236, 6, 8, c.ink, { raw: true, noStroke: true }) + c.circle(218, 233, 2, "#ffffff", { raw: true, noStroke: true }) },
  felices: { n: ["Felices", "Happy"], left: eyeHappy },
  relajados: { n: ["Relajados", "Relaxed"], left: (c) =>
      c.path("M201 234 Q216 251 231 234 Z", "#ffffff")
      + c.path("M208 234 Q208 245 216 245 Q224 245 224 234 Z", c.eyeColor, { sw: 0.6 })
      + c.path("M212 234 Q212 240 216 240 Q220 240 220 234 Z", c.ink, { raw: true, noStroke: true })
      + c.line("M197 233 Q216 228 235 233", { sw: 1.6 }) },
  almendrados: { n: ["Almendrados", "Almond"], left: (c) => {
      const d = "M198 237 Q216 221 234 236 Q216 249 198 237 Z";
      const clip = c.clip(d);
      return c.path(d, "#ffffff")
        + `<g clip-path="${clip}">${c.circle(216, 236, 7, c.eyeColor, { sw: 0.6 })}${c.circle(216, 236, 3.4, c.ink, { raw: true, noStroke: true })}</g>`
        + c.circle(218.5, 233.5, 1.8, "#ffffff", { raw: true, noStroke: true })
        + c.line("M195 236 Q216 218 237 235", { sw: 1.6 }); } },
  pestanas: { n: ["Pestañas", "Lashes"], left: (c) => eyeOpen(c)
      + c.line("M229 228 L236 221 M223 224 L227 215 M216 222 L217 213", { sw: 0.9 }) },
  sorprendidos: { n: ["Sorpresa", "Surprised"], left: (c) =>
      c.circle(216, 236, 13, "#ffffff")
      + c.circle(216, 236, 3.6, c.ink, { raw: true, noStroke: true }) },
  dormidos: { n: ["Cerrados", "Closed"], left: (c) =>
      c.line("M202 236 Q216 247 230 236", { sw: 1.5 }) + c.line("M206 242 L203 248 M216 245 L216 251 M226 242 L229 248", { sw: 0.7 }) },
  guino: { n: ["Guiño", "Wink"], left: eyeOpen, right: eyeHappy },
  cansados: { n: ["Cansados", "Tired"], left: (c) =>
      c.path("M201 236 Q216 250 231 236 Q216 230 201 236 Z", "#ffffff")
      + c.circle(216, 240, 5, c.eyeColor, { sw: 0.6 })
      + c.circle(216, 240, 2.4, c.ink, { raw: true, noStroke: true })
      + c.line("M199 235 Q216 228 233 235", { sw: 1.6 })
      + c.line("M204 254 Q216 260 228 254", { sw: 0.6 }) },
};

// ---------- eyebrows (left brow) ----------
const BROWS = {
  natural: { n: ["Natural", "Natural"], left: (c) => c.path("M198 212 C206 202 222 200 234 206 L233 211 C222 206 208 207 199 215 Z", c.browColor, { sw: 0.7 }) },
  gruesas: { n: ["Gruesas", "Thick"], left: (c) => c.path("M195 213 C203 197 224 195 237 203 L236 213 C222 207 208 208 196 219 Z", c.browColor, { sw: 0.7 }) },
  arqueadas: { n: ["Arqueadas", "Arched"], left: (c) => c.path("M198 214 C204 194 224 192 235 205 L232 209 C222 199 208 201 201 216 Z", c.browColor, { sw: 0.7 }) },
  rectas: { n: ["Rectas", "Straight"], left: (c) => c.path("M197 208 L235 205 L235 212 L197 215 Z", c.browColor, { sw: 0.7 }) },
  enojadas: { n: ["Enojadas", "Angry"], left: (c) => c.path("M197 200 L237 211 L235 218 L196 207 Z", c.browColor, { sw: 0.7 }) },
  preocupadas: { n: ["Preocupadas", "Worried"], left: (c) => c.path("M197 213 L235 200 L237 207 L199 219 Z", c.browColor, { sw: 0.7 }) },
  finas: { n: ["Finas", "Thin"], left: (c) => c.line("M199 211 Q216 199 234 206", { sw: 1.2, color: c.browInk }) },
  ninguna: { n: ["Sin cejas", "None"], left: () => "" },
};

// ---------- nose ----------
const NOSES = {
  boton: { n: ["Botón", "Button"], draw: (c) => c.line("M247 266 Q256 277 265 266") },
  recta: { n: ["Recta", "Straight"], draw: (c) => c.line("M258 236 L250 268 Q256 276 266 270") },
  redonda: { n: ["Redonda", "Round"], draw: (c) => c.line("M244 260 Q242 278 256 278 Q270 278 268 260") + c.line("M250 271 Q252 274 255 272 M257 272 Q260 274 262 271", { sw: 0.7 }) },
  respingada: { n: ["Respingada", "Upturned"], draw: (c) => c.line("M253 244 Q247 266 253 271 Q261 274 267 266") },
  grande: { n: ["Grande", "Big"], draw: (c) => c.path("M254 232 C260 250 276 262 270 276 C264 286 248 284 242 276", c.shade(c.skin, -0.06), { open: true }) },
  puntos: { n: ["Puntitos", "Dots"], draw: (c) => c.circle(250, 268, 2.4, c.ink, { raw: true, noStroke: true }) + c.circle(262, 268, 2.4, c.ink, { raw: true, noStroke: true }) },
  triangular: { n: ["Triangular", "Triangle"], draw: (c) => c.path("M256 244 L245 272 L267 272 Z", c.shade(c.skin, -0.1), { sw: 0.8 }) },
};

// ---------- mouth ----------
const DARK_MOUTH = "#6E2A2E", TONGUE = "#E07A86";
const MOUTHS = {
  sonrisa: { n: ["Sonrisa", "Smile"], draw: (c) => c.line("M236 297 Q256 316 276 297") + c.line("M233 294 L237 299 M279 294 L275 299", { sw: 0.7 }) },
  risa: { n: ["Risa", "Laugh"], draw: (c) =>
      c.path("M230 293 Q256 330 282 293 Q256 300 230 293 Z", DARK_MOUTH, { raw: true })
      + c.path("M236 296 Q256 302 276 296 L273 304 Q256 309 239 304 Z", "#ffffff", { sw: 0.6 })
      + c.path("M245 316 Q256 306 267 316 Q256 322 245 316 Z", TONGUE, { raw: true, noStroke: true }) },
  neutral: { n: ["Neutral", "Neutral"], draw: (c) => c.line("M240 302 Q256 304 272 302") },
  picara: { n: ["Pícara", "Smirk"], draw: (c) => c.line("M240 303 Q260 309 277 293") },
  sorpresa: { n: ["Sorpresa", "Surprised"], draw: (c) => c.ellipse(256, 306, 9, 11, DARK_MOUTH, { raw: true }) },
  lengua: { n: ["Lengua", "Tongue"], draw: (c) =>
      c.path("M246 303 Q245 324 256 324 Q267 324 266 303 Z", TONGUE, { raw: true })
      + c.line("M256 307 L256 317", { sw: 0.6 })
      + c.line("M233 299 Q256 312 279 299") },
  triste: { n: ["Triste", "Sad"], draw: (c) => c.line("M238 310 Q256 295 274 310") },
  labios: { n: ["Labios", "Lips"], draw: (c) =>
      c.path("M233 300 Q245 289 256 295 Q267 289 279 300 Q256 305 233 300 Z", "#C8586C")
      + c.path("M233 300 Q256 305 279 300 Q268 317 256 317 Q244 317 233 300 Z", "#D9707F") },
  dientes: { n: ["Dientes", "Teeth"], draw: (c) =>
      c.path("M249 301 L249 310 L263 310 L263 301 Z", "#ffffff", { sw: 0.7 }) + c.line("M256 302 L256 310", { sw: 0.5 })
      + c.line("M235 296 Q256 312 277 296") },
};

// ---------- freckles & blush ----------
const FRECKLE_PTS = [[208, 258], [216, 264], [224, 257], [200, 266], [212, 272], [228, 268], [244, 256], [268, 256],
  [304, 258], [296, 264], [288, 257], [312, 266], [300, 272], [284, 268], [220, 250], [292, 250], [236, 262], [276, 262],
  [206, 280], [306, 280], [250, 250], [262, 250]];
const FRECKLES = {
  ninguna: { n: ["Sin pecas", "None"], draw: () => "" },
  pocas: { n: ["Pocas", "A few"], draw: (c) => FRECKLE_PTS.slice(0, 10).map(([x, y], i) => c.circle(x, y, 1.9 + (i % 3) * 0.35, c.freckleColor, { raw: true, noStroke: true })).join("") },
  muchas: { n: ["Muchas", "Lots"], draw: (c) => FRECKLE_PTS.map(([x, y], i) => c.circle(x, y, 1.7 + (i % 3) * 0.4, c.freckleColor, { raw: true, noStroke: true })).join("") },
  lunar: { n: ["Lunar", "Beauty mark"], draw: (c) => c.circle(292, 290, 3, c.shade(c.skin, -0.55), { raw: true, noStroke: true }) },
};
const BLUSHES = {
  ninguno: { n: ["Sin rubor", "None"], left: () => "" },
  rubor: { n: ["Rubor", "Blush"], left: (c) => c.ellipse(204, 276, 18, 9, "#F08A8A", { raw: true, noStroke: true, opacity: 0.45 }) },
  rayitas: { n: ["Rayitas", "Lines"], left: (c) => c.ellipse(204, 276, 17, 8, "#F08A8A", { raw: true, noStroke: true, opacity: 0.25 })
      + c.line("M193 280 L199 271 M201 281 L207 272 M209 282 L215 273", { sw: 0.7, color: "#C8505A" }) },
};

// ---------- hair ----------
// front: drawn over the face. back: drawn behind the head. Both are hidden inside a hat's crown.
const capFront = "M152 214 C142 140 190 100 256 100 C322 100 370 140 360 214 C350 180 330 158 300 150 C270 142 242 142 212 150 C182 158 162 180 152 214 Z";
const partFront = "M150 230 C140 140 192 94 256 94 C320 94 372 140 362 230 C354 190 338 160 300 142 C286 132 270 120 258 104 C244 120 226 132 212 140 C176 158 158 190 150 230 Z";
const HAIRS = {
  calvo: { n: ["Calvo", "Bald"] },
  rapado: { n: ["Rapado", "Buzz"], noSkull: true, front: (c) =>
      c.path("M156 206 C150 138 192 100 256 100 C320 100 362 138 356 206 C346 176 330 158 300 150 C272 144 240 144 212 150 C182 158 166 176 156 206 Z", c.hair, { opacity: 0.85, sw: 0.7 })
      + c.path("M156 206 C150 138 192 100 256 100 C320 100 362 138 356 206 C346 176 330 158 300 150 C272 144 240 144 212 150 C182 158 166 176 156 206 Z", c.dots(c.shade(c.hair, -0.4)), { raw: true, noStroke: true }) },
  corto: { n: ["Corto", "Short"], front: (c) =>
      c.path("M150 214 C138 140 186 92 256 92 C330 92 376 138 362 214 C356 190 350 172 340 160 C310 168 262 166 222 146 C210 166 180 182 150 214 Z", c.hair)
      + c.strands("M222 146 C232 128 248 112 270 104 M300 112 C320 122 334 140 340 160 M176 160 C190 130 210 112 236 104") },
  copete: { n: ["Copete", "Quiff"], front: (c) =>
      c.path("M150 212 C140 154 160 96 226 82 C254 62 318 66 344 96 C368 124 368 176 360 212 C354 186 346 168 334 158 C300 160 256 156 220 148 C196 160 168 180 150 212 Z", c.hair)
      + c.strands("M226 82 C252 96 280 104 330 112 M206 112 C240 118 280 124 322 132 M240 70 C270 76 300 84 330 98") },
  rizado: { n: ["Rizado", "Curly"], front: (c) => {
      let m = c.path("M152 222 C140 124 198 92 256 92 C314 92 372 124 360 222 C344 186 304 166 256 166 C208 166 168 186 152 222 Z", c.hair, { noStroke: true });
      for (const [x, y] of arcPoints(256, 186, 100, 88, -12, 192, 13)) m += c.circle(x, y, 26, c.hair) + c.curl(x, y, 9);
      for (const [x, y] of arcPoints(256, 232, 96, 66, 22, 158, 7)) m += c.circle(x, y, 17, c.hair) + c.curl(x, y, 6);
      return m; } },
  afro: { n: ["Afro", "Afro"],
    back: (c) => {
      let m = "";
      for (const [x, y] of arcPoints(256, 180, 150, 132, 0, 342, 20)) m += c.circle(x, y, 38, c.hair);
      return m + c.ellipse(256, 180, 150, 132, c.hair, { noStroke: true })
        + c.strands("M170 120 q8 -8 16 0 M330 110 q8 -8 16 0 M150 200 q8 -8 16 0 M346 210 q8 -8 16 0 M250 70 q8 -8 16 0 M200 84 q8 -8 16 0 M300 80 q8 -8 16 0");
    },
    front: (c) => {
      let m = c.path("M156 220 C146 140 196 108 256 108 C316 108 366 140 356 220 C340 184 300 170 256 170 C212 170 172 184 156 220 Z", c.hair, { noStroke: true });
      for (const [x, y] of arcPoints(256, 238, 98, 68, 14, 166, 9)) m += c.circle(x, y, 16, c.hair);
      return m;
    } },
  largo: { n: ["Largo lacio", "Long straight"],
    back: (c) => c.path("M256 90 C332 90 374 136 370 214 C368 296 382 366 392 420 L120 420 C130 366 144 296 142 214 C138 136 180 90 256 90 Z", c.shade(c.hair, -0.08))
      + c.strands("M156 270 C152 320 156 370 162 412 M356 270 C360 320 356 370 350 412 M140 330 C140 360 136 390 132 414"),
    front: (c) => c.path(partFront, c.hair) + c.strands("M258 106 C236 124 200 150 178 190 M258 106 C282 124 316 150 336 190 M258 106 C246 136 224 150 196 168") },
  ondulado: { n: ["Ondulado", "Wavy"],
    back: (c) => c.path("M256 88 C336 88 378 140 372 214 C368 260 390 290 378 330 C368 362 394 392 384 426 L128 426 C118 392 144 362 134 330 C122 290 144 260 140 214 C134 140 176 88 256 88 Z", c.shade(c.hair, -0.08))
      + c.strands("M150 260 C140 290 158 320 146 350 C138 380 156 400 148 420 M362 260 C372 290 354 320 366 350 C374 380 356 400 364 420"),
    front: (c) => c.path("M148 252 C136 150 186 92 256 92 C328 92 376 146 364 252 C360 212 352 182 332 160 C300 150 268 140 236 122 C220 160 182 192 148 252 Z", c.hair)
      + c.strands("M236 122 C226 150 196 178 170 214 M262 110 C290 126 320 138 340 160 M246 106 C276 120 304 130 330 140") },
  bob: { n: ["Bob", "Bob"],
    back: (c) => c.path("M256 92 C338 92 374 146 370 236 C368 290 374 322 362 338 C330 344 182 344 150 338 C138 322 144 290 142 236 C138 146 174 92 256 92 Z", c.shade(c.hair, -0.08)),
    front: (c) => c.path("M150 236 C140 140 190 94 256 94 C322 94 372 140 362 236 C358 210 354 192 348 182 L164 182 C158 192 154 210 150 236 Z", c.hair)
      + c.strands("M190 182 L194 166 M222 182 L224 168 M256 182 L256 166 M290 182 L288 168 M322 182 L318 166 M200 120 C230 106 282 106 312 120") },
  chongo: { n: ["Chongo", "Bun"], front: (c) =>
      c.circle(256, 82, 34, c.hair) + c.curl(256, 82, 14)
      + c.path(capFront, c.hair)
      + c.strands("M212 150 C220 126 236 112 250 106 M300 150 C292 126 276 112 262 106 M180 170 C190 140 212 120 236 110") },
  coleta: { n: ["Cola de caballo", "Ponytail"],
    back: (c) => c.path("M318 128 C382 140 402 222 388 302 C380 348 356 384 330 396 C344 348 352 302 342 252 C336 212 322 180 300 150 Z", c.shade(c.hair, -0.05))
      + c.strands("M340 170 C368 210 372 270 360 340 M326 190 C350 230 352 290 344 350"),
    front: (c) => c.path(capFront, c.hair) + c.strands("M212 150 C230 124 270 110 320 128 M190 168 C210 136 250 118 300 120") },
  mohicano: { n: ["Mohicano", "Mohawk"], noSkull: true, front: (c) =>
      c.path("M156 206 C150 138 192 100 256 100 C320 100 362 138 356 206 C346 176 330 158 300 150 C272 144 240 144 212 150 C182 158 166 176 156 206 Z", c.dots(c.shade(c.hair, -0.2)), { raw: true, noStroke: true })
      + c.path("M228 168 C222 140 226 108 232 70 L244 96 L250 54 L262 92 L272 58 L276 98 L288 76 C290 110 290 140 284 168 C268 160 244 160 228 168 Z", c.hair)
      + c.strands("M256 160 L256 90 M242 160 L240 100 M270 160 L274 100") },
  picos: { n: ["Picos", "Spiky"], front: (c) =>
      c.path("M150 214 C144 170 150 140 160 128 L150 100 L186 110 L190 72 L222 96 L240 56 L264 90 L290 60 L300 98 L336 80 L332 116 L366 116 L352 148 C362 170 364 192 360 214 C350 186 336 166 316 156 C280 166 230 164 196 152 C176 166 160 186 150 214 Z", c.hair)
      + c.strands("M196 152 L204 118 M240 154 L244 102 M280 156 L286 104 M316 156 L322 118") },
  trenzas: { n: ["Trenzas", "Braids"], front: (c) => {
      let m = c.path("M152 222 C142 140 192 96 256 96 C320 96 370 140 360 222 C352 186 336 158 300 142 C286 132 270 120 258 104 C244 120 226 132 212 140 C176 158 160 186 152 222 Z", c.hair)
        + c.strands("M258 106 C236 124 204 148 182 180 M258 106 C282 124 312 148 334 180");
      const braid = (x) => {
        let b = "";
        for (let y = 226; y <= 380; y += 26) b += c.ellipse(x, y, 15, 17, c.hair);
        return b + c.path(`M${x - 7} 396 L${x + 7} 396 L${x + 6} 404 L${x - 6} 404 Z`, c.accent) + c.path(`M${x - 8} 404 L${x - 12} 428 L${x + 12} 428 L${x + 8} 404 Z`, c.hair);
      };
      return m + braid(142) + braid(370);
    } },
  flequillo: { n: ["Flequillo de lado", "Side fringe"],
    back: (c) => c.path("M256 96 C330 96 372 146 368 240 C366 280 370 302 360 312 L152 312 C142 302 146 280 144 240 C140 146 182 96 256 96 Z", c.shade(c.hair, -0.08)),
    front: (c) => c.path("M148 236 C138 136 194 92 262 94 C330 96 372 140 362 230 C356 200 348 180 336 166 C304 198 252 222 184 246 C186 216 194 194 208 176 C182 188 160 210 148 236 Z", c.hair)
      + c.strands("M336 166 C300 190 256 206 214 222 M320 140 C290 170 250 188 206 200 M300 110 C260 130 230 150 208 176") },
  mediano: { n: ["Melena", "Shoulder"],
    back: (c) => c.path("M256 90 C334 90 374 140 370 220 C368 286 378 330 372 372 C340 382 300 372 290 360 L222 360 C212 372 172 382 140 372 C134 330 144 286 142 220 C138 140 178 90 256 90 Z", c.shade(c.hair, -0.08))
      + c.strands("M160 280 C158 320 160 350 154 372 M352 280 C354 320 352 350 358 372"),
    front: (c) => c.path("M150 244 C140 140 192 94 256 94 C320 94 372 140 362 244 C356 200 344 168 320 150 C300 162 270 160 244 140 C226 160 196 170 176 166 C162 186 154 212 150 244 Z", c.hair)
      + c.strands("M244 140 C236 120 240 104 256 96 M320 150 C310 128 296 112 276 102") },
};

// ---------- facial hair (colour: c.beard) ----------
// Beards are clipped to the face so their outer edge is the jaw line.
const BEARD_REGION = "M100 236 L160 236 C176 262 196 278 214 286 C226 276 244 272 256 274 C268 272 286 276 298 286 C316 278 336 262 352 236 L412 236 L412 460 L100 460 Z";
const BEARDS = {
  ninguna: { n: ["Sin barba", "None"], draw: () => "" },
  sombra: { n: ["Sombra", "Stubble"], draw: (c) => {
      const clip = c.clip(c.faceD);
      return `<g clip-path="${clip}">${c.path(BEARD_REGION, c.beard, { raw: true, noStroke: true, opacity: 0.16 })}${c.path(BEARD_REGION, c.dots(c.shade(c.beard, -0.1)), { raw: true, noStroke: true })}</g>`;
    } },
  corta: { n: ["Corta", "Short"], draw: (c) => {
      const clip = c.clip(c.faceD);
      return `<g clip-path="${clip}">${c.path(BEARD_REGION, c.beard)}</g>`
        + c.path(`M214 ${c.chin - 16} C226 ${c.chin + 12} 286 ${c.chin + 12} 298 ${c.chin - 16} Z`, c.beard)
        + c.strands(`M190 300 q6 6 12 0 M310 300 q6 6 12 0 M244 ${c.chin - 6} q6 6 12 0 M262 ${c.chin - 2} q6 6 12 0`, c.beard);
    } },
  larga: { n: ["Larga", "Long"], draw: (c) => {
      const clip = c.clip(c.faceD), x0 = 256 - c.w + 12, x1 = 256 + c.w - 12;
      return c.path(`M${x0} 290 C${x0 + 10} ${c.chin + 40} 236 ${c.chin + 84} 256 ${c.chin + 92} C276 ${c.chin + 84} ${x1 - 10} ${c.chin + 40} ${x1} 290 Z`, c.beard)
        + `<g clip-path="${clip}">${c.path(BEARD_REGION, c.beard)}</g>`
        + c.strands(`M226 ${c.chin + 4} C230 ${c.chin + 34} 244 ${c.chin + 60} 254 ${c.chin + 76} M286 ${c.chin + 4} C282 ${c.chin + 34} 268 ${c.chin + 60} 258 ${c.chin + 76} M256 ${c.chin + 10} L256 ${c.chin + 60}`, c.beard);
    } },
  candado: { n: ["Candado", "Goatee"], draw: (c) =>
      c.path(`M228 294 C224 318 234 ${c.chin + 4} 256 ${c.chin + 8} C278 ${c.chin + 4} 288 318 284 294 C278 312 270 318 256 318 C242 318 234 312 228 294 Z`, c.beard) },
  chiva: { n: ["Chiva", "Soul patch"], draw: (c) =>
      c.path(`M246 320 C244 ${c.chin - 2} 268 ${c.chin - 2} 266 320 C260 324 252 324 246 320 Z`, c.beard) },
  patillas: { n: ["Patillas", "Sideburns"], draw: (c) => {
      const clip = c.clip(c.faceD);
      const side = `<g clip-path="${clip}">${c.path("M120 204 L178 204 L176 282 L120 300 Z", c.beard)}</g>`;
      return side + c.mirror(side); // faces are symmetric, so the same clip works mirrored
    } },
};
const MUSTACHES = {
  ninguno: { n: ["Sin bigote", "None"], draw: () => "" },
  clasico: { n: ["Clásico", "Classic"], draw: (c) => c.path("M256 284 C246 278 228 280 222 294 C234 292 246 294 256 290 C266 294 278 292 290 294 C284 280 266 278 256 284 Z", c.beard) },
  manubrio: { n: ["Manubrio", "Handlebar"], draw: (c) => c.path("M256 284 C244 278 226 282 218 290 C210 294 205 286 210 279 C202 288 209 302 222 298 C236 296 248 292 256 290 C264 292 276 296 290 298 C303 302 310 288 302 279 C307 286 302 294 294 290 C286 282 268 278 256 284 Z", c.beard) },
  herradura: { n: ["Herradura", "Horseshoe"], draw: (c) => c.path("M256 283 C240 279 224 283 221 292 L221 326 L230 326 L232 297 C240 292 250 292 256 291 C262 292 272 292 280 297 L282 326 L291 326 L291 292 C288 283 272 279 256 283 Z", c.beard) },
  lapiz: { n: ["Lápiz", "Pencil"], draw: (c) => c.path("M234 290 Q256 283 278 290 L278 293 Q256 288 234 293 Z", c.beard, { sw: 0.6 }) },
  morsa: { n: ["Morsa", "Walrus"], draw: (c) => c.path("M256 279 C236 275 219 282 217 301 C221 309 229 304 233 309 C237 302 245 307 250 302 C254 307 258 307 262 302 C267 307 275 302 279 309 C283 304 291 309 295 301 C293 282 276 275 256 279 Z", c.beard) },
};

// ---------- glasses (colour: c.frame) ----------
const lensTint = "rgba(255,255,255,0.22)";
const GLASSES = {
  ninguno: { n: ["Sin lentes", "None"] },
  redondos: { n: ["Redondos", "Round"], lens: "circle", bridge: "M240 232 Q256 222 272 232", arm: 192 },
  cuadrados: { n: ["Cuadrados", "Square"], lens: "M188 222 Q188 216 194 216 L238 216 Q244 216 244 222 L244 250 Q244 256 238 256 L194 256 Q188 256 188 250 Z", bridge: "M244 230 Q256 222 268 230", arm: 188 },
  aviador: { n: ["Aviador", "Aviator"], lens: "M190 222 C200 214 236 214 244 222 C248 246 236 262 216 262 C196 262 186 240 190 222 Z", bridge: "M244 224 Q256 218 268 224 M240 217 L272 217", arm: 190 },
  gato: { n: ["Ojo de gato", "Cat-eye"], lens: "M182 214 C200 218 226 216 246 224 C246 246 232 258 214 258 C196 258 188 240 182 214 Z", bridge: "M246 228 Q256 222 266 228", arm: 184 },
  sol: { n: ["De sol", "Sunglasses"], lens: "M186 220 Q186 214 192 214 L240 214 Q246 214 246 220 L244 246 Q242 258 228 258 L202 258 Q188 258 187 246 Z", bridge: "M246 226 Q256 220 266 226", arm: 186, dark: true },
  mediaRaya: { n: ["Medio aro", "Browline"], lens: "M190 226 C192 252 240 256 244 226", top: "M187 224 C200 212 236 212 245 223", bridge: "M245 226 Q256 220 267 226", arm: 188 },
};
function drawGlasses(c, g) {
  const lensD = g.lens === "circle" ? "M216 210 C230 210 240 220 240 234 C240 248 230 258 216 258 C202 258 192 248 192 234 C192 220 202 210 216 210 Z" : g.lens;
  const fill = g.dark ? "#1b1b22" : lensTint;
  let left = "";
  if (g.top) left += c.path(lensD, "none", { raw: true, sw: 0.8, color: c.frameColor }) + c.frame(g.top, 2.4);
  else left += c.path(lensD, fill, { raw: true, noStroke: true, opacity: g.dark ? 0.92 : 1 }) + c.frame(lensD, 1.5);
  if (g.dark) left += c.line("M200 224 L212 236 M208 222 L222 236", { sw: 0.7, color: "rgba(255,255,255,0.55)" });
  left += c.frame(`M${g.arm} 228 L${256 - c.w + 2} 224`, 1.1);
  return left + c.mirror(left) + c.frame(g.bridge, 1.2);
}

// ---------- hats (colour: c.hatColor). mask: [x0, x1, y] hides hair inside the crown ----------
const HATS = {
  ninguno: { n: ["Sin sombrero", "None"] },
  gorra: { n: ["Gorra", "Cap"], mask: [140, 372, 168], draw: (c) =>
      c.path("M152 166 C150 88 198 48 256 48 C314 48 362 88 360 166 Z", c.hatColor)
      + c.line("M256 50 L256 162 M206 58 C192 96 188 136 190 164 M306 58 C320 96 324 136 322 164", { sw: 0.7 })
      + c.circle(256, 49, 7, c.shade(c.hatColor, -0.15))
      + c.path("M150 162 C196 148 316 148 362 162 C374 176 364 198 256 202 C148 198 138 176 150 162 Z", c.shade(c.hatColor, -0.18)) },
  gorro: { n: ["Gorro", "Beanie"], mask: [136, 376, 186], draw: (c) =>
      c.circle(256, 50, 22, c.shade(c.hatColor, 0.25)) + c.curl(256, 50, 8) + c.curl(248, 42, 5) + c.curl(266, 56, 5)
      + c.path("M150 182 C146 98 198 62 256 62 C314 62 366 98 362 182 Z", c.hatColor)
      + c.path("M144 158 C200 148 312 148 368 158 L370 196 C312 186 200 186 142 196 Z", c.shade(c.hatColor, -0.15))
      + c.line([162, 182, 202, 222, 242, 262, 282, 302, 322, 342].map((x) => `M${x} ${155 + Math.abs(x - 256) * 0.03} L${x} ${186 + Math.abs(x - 256) * 0.03}`).join(" "), { sw: 0.6 }) },
  fedora: { n: ["Fedora", "Fedora"], mask: [130, 382, 170], draw: (c) =>
      c.path("M108 160 C140 134 372 134 404 160 C384 182 128 182 108 160 Z", c.hatColor)
      + c.path("M176 154 C170 104 196 66 236 70 C248 80 264 80 276 70 C316 66 342 104 336 154 Z", c.hatColor)
      + c.path("M174 132 C230 138 282 138 338 132 L337 154 C282 160 230 160 175 154 Z", c.shade(c.hatColor, -0.45)) },
  vaquero: { n: ["Vaquero", "Cowboy"], mask: [118, 394, 176], draw: (c) =>
      c.path("M184 156 C176 112 190 70 230 74 L256 88 L282 74 C322 70 336 112 328 156 Z", c.hatColor)
      + c.path("M182 138 C230 144 282 144 330 138 L329 154 C282 160 230 160 183 154 Z", c.shade(c.hatColor, -0.35))
      + c.path("M94 128 C118 158 160 168 256 168 C352 168 394 158 418 128 C424 160 398 188 256 190 C114 188 88 160 94 128 Z", c.shade(c.hatColor, -0.08)) },
  boina: { n: ["Boina", "Beret"], mask: [146, 376, 176], draw: (c) =>
      c.path("M240 92 L244 76 L252 78 L250 92 Z", c.shade(c.hatColor, -0.2))
      + c.path("M148 176 C128 140 160 94 236 90 C320 84 382 116 374 158 C366 180 320 176 256 176 C200 176 164 186 148 176 Z", c.hatColor)
      + c.path("M158 168 C200 180 316 180 354 166 L356 182 C316 196 200 196 156 184 Z", c.shade(c.hatColor, -0.18)) },
  copa: { n: ["Copa", "Top hat"], mask: [160, 352, 166], draw: (c) =>
      c.path("M190 154 L196 40 C230 32 282 32 316 40 L322 154 Z", c.hatColor)
      + c.path("M192 126 L320 126 L321 150 L191 150 Z", c.shade(c.hatColor, 0.35))
      + c.path("M148 158 C176 140 336 140 364 158 C350 178 162 178 148 158 Z", c.hatColor) },
  pescador: { n: ["Pescador", "Bucket"], mask: [150, 362, 150], draw: (c) =>
      c.path("M180 136 C178 88 206 58 256 58 C306 58 334 88 332 136 Z", c.hatColor)
      + c.line("M184 120 C230 126 282 126 328 120", { sw: 0.7 })
      + c.path("M170 128 L342 128 L380 184 C330 200 182 200 132 184 Z", c.shade(c.hatColor, -0.1))
      + c.line("M150 180 C200 190 312 190 362 180", { sw: 0.6, dash: "5 6" }) },
  corona: { n: ["Corona", "Crown"], mask: [184, 328, 140], draw: (c) =>
      c.path("M184 150 L176 82 L214 116 L238 66 L256 108 L274 66 L298 116 L336 82 L328 150 Z", "#E8C25A")
      + c.circle(256, 132, 7, "#D9485F") + c.circle(222, 136, 5, "#3A86FF") + c.circle(290, 136, 5, "#2E8B57")
      + c.circle(176, 80, 5, "#E8C25A") + c.circle(336, 80, 5, "#E8C25A") + c.circle(238, 64, 5, "#E8C25A") + c.circle(274, 64, 5, "#E8C25A") },
  diadema: { n: ["Moño", "Bow"], mask: null, draw: (c) =>
      c.path("M168 176 C190 128 322 128 344 176", "none", { raw: true, sw: 2.4, color: c.shade(c.hatColor, -0.2), open: true })
      + c.path("M300 140 C316 112 350 118 346 140 C350 162 316 168 300 140 Z", c.hatColor)
      + c.path("M300 140 C286 112 252 118 256 140 C252 162 286 168 300 140 Z", c.hatColor)
      + c.circle(300, 140, 8, c.shade(c.hatColor, -0.2)) },
};

// ---------- earrings (colour: c.earring) ----------
const EARRINGS = {
  ninguno: { n: ["Sin aretes", "None"] },
  broquel: { n: ["Broquel", "Stud"], left: (c) => c.circle(256 - c.w - 9, 266, 4.5, c.earring, { sw: 0.6 }) },
  aro: { n: ["Aro", "Hoop"], left: (c) => c.path(`M${256 - c.w - 9} 266 C${256 - c.w - 24} 268 ${256 - c.w - 22} 292 ${256 - c.w - 8} 290 C${256 - c.w + 4} 288 ${256 - c.w + 2} 268 ${256 - c.w - 9} 266`, "none", { raw: true, sw: 2.2, color: c.earring, open: true }) },
  gota: { n: ["Gota", "Drop"], left: (c) => c.line(`M${256 - c.w - 9} 266 L${256 - c.w - 9} 278`, { sw: 0.8, color: c.earring })
      + c.path(`M${256 - c.w - 9} 278 C${256 - c.w - 17} 288 ${256 - c.w - 15} 298 ${256 - c.w - 9} 298 C${256 - c.w - 3} 298 ${256 - c.w - 1} 288 ${256 - c.w - 9} 278 Z`, c.earring, { sw: 0.6 }) },
};

// ---------- clothes (colour: c.shirt) ----------
const BODY_CREW = "M92 512 C94 430 124 392 200 372 C220 396 292 396 312 372 C388 392 418 430 420 512 Z";
const SHIRTS = {
  camiseta: { n: ["Camiseta", "T-shirt"], draw: (c) =>
      c.path(BODY_CREW, c.shirt)
      + c.path("M200 372 C220 396 292 396 312 372 L317 379 C294 409 218 409 195 379 Z", c.shade(c.shirt, -0.12), { sw: 0.8 })
      + c.line("M148 512 C146 474 146 450 152 432 M364 512 C366 474 366 450 360 432", { sw: 0.7 }) },
  cuelloV: { n: ["Cuello V", "V-neck"], draw: (c) =>
      c.path("M92 512 C94 430 124 392 200 372 L256 432 L312 372 C388 392 418 430 420 512 Z", c.shirt)
      + c.path("M200 372 L256 432 L312 372 L318 379 L256 444 L194 379 Z", c.shade(c.shirt, -0.12), { sw: 0.8 })
      + c.line("M148 512 C146 474 146 450 152 432 M364 512 C366 474 366 450 360 432", { sw: 0.7 }) },
  rayas: { n: ["Rayas", "Stripes"], draw: (c) => {
      const clip = c.clip(BODY_CREW);
      const stripe = c.shade(c.shirt, -0.3);
      let s = "";
      for (let y = 410; y < 520; y += 24) s += c.line(`M80 ${y} C200 ${y + 4} 312 ${y + 4} 432 ${y}`, { sw: 3.2, color: stripe });
      return c.path(BODY_CREW, c.shirt) + `<g clip-path="${clip}">${s}</g>` + c.path(BODY_CREW, "none", { raw: true, sw: 1 })
        + c.path("M200 372 C220 396 292 396 312 372 L317 379 C294 409 218 409 195 379 Z", c.shade(c.shirt, -0.12), { sw: 0.8 });
    } },
  sudadera: { n: ["Sudadera", "Hoodie"],
    back: (c) => c.path("M168 396 C158 340 212 314 256 314 C300 314 354 340 344 396 Z", c.shade(c.shirt, -0.14)),
    draw: (c) => c.path("M92 512 C94 430 124 392 196 376 C214 404 298 404 316 376 C388 392 418 430 420 512 Z", c.shirt)
      + c.path("M196 376 C214 404 298 404 316 376 L322 386 C300 418 212 418 190 386 Z", c.shade(c.shirt, -0.1), { sw: 0.8 })
      + c.line("M236 408 L232 458 M276 408 L280 458", { sw: 1, color: c.shade(c.shirt, 0.6) })
      + c.circle(232, 461, 3.5, c.shade(c.shirt, 0.6), { sw: 0.5 }) + c.circle(280, 461, 3.5, c.shade(c.shirt, 0.6), { sw: 0.5 })
      + c.line("M190 512 L202 470 L310 470 L322 512", { sw: 0.8 }) },
  camisa: { n: ["Camisa", "Shirt"], draw: (c) =>
      c.path("M92 512 C94 430 124 392 200 372 L256 422 L312 372 C388 392 418 430 420 512 Z", c.shirt)
      + c.path("M204 362 L256 420 L224 432 L190 382 Z", c.shade(c.shirt, 0.18), { sw: 0.9 })
      + c.path("M308 362 L256 420 L288 432 L322 382 Z", c.shade(c.shirt, 0.18), { sw: 0.9 })
      + c.line("M256 424 L256 512", { sw: 0.8 })
      + c.circle(264, 450, 3.2, c.shade(c.shirt, -0.25), { sw: 0.5 }) + c.circle(264, 480, 3.2, c.shade(c.shirt, -0.25), { sw: 0.5 })
      + c.line("M148 512 C146 474 146 450 152 432 M364 512 C366 474 366 450 360 432", { sw: 0.7 }) },
  cuelloAlto: { n: ["Cuello alto", "Turtleneck"], draw: (c) =>
      c.path("M92 512 C94 430 124 392 200 374 C230 382 282 382 312 374 C388 392 418 430 420 512 Z", c.shirt)
      + c.path("M224 318 C240 326 272 326 288 318 L296 380 C276 394 236 394 216 380 Z", c.shade(c.shirt, -0.08))
      + c.line("M220 342 C240 352 272 352 292 342 M218 362 C240 372 272 372 294 362", { sw: 0.7 })
      + c.line("M148 512 C146 474 146 450 152 432 M364 512 C366 474 366 450 360 432", { sw: 0.7 }) },
  saco: { n: ["Saco", "Blazer"], draw: (c) =>
      c.path("M198 372 C222 384 290 384 314 372 L256 476 Z", "#F4F1EA")
      + c.path("M252 392 L260 392 L264 452 L256 466 L248 452 Z", c.shade(c.shirt, -0.35), { sw: 0.8 })
      + c.path("M92 512 C94 430 124 392 200 372 L256 476 L312 372 C388 392 418 430 420 512 Z", c.shirt)
      + c.path("M200 372 L256 476 L240 482 L212 430 L222 418 Z", c.shade(c.shirt, -0.14), { sw: 0.8 })
      + c.path("M312 372 L256 476 L272 482 L300 430 L290 418 Z", c.shade(c.shirt, -0.14), { sw: 0.8 })
      + c.circle(256, 496, 4, c.shade(c.shirt, -0.3), { sw: 0.5 })
      + c.line("M148 512 C146 474 146 450 152 432 M364 512 C366 474 366 450 360 432", { sw: 0.7 }) },
  tirantes: { n: ["Overol", "Overalls"], draw: (c) =>
      c.path(BODY_CREW, "#F4F1EA")
      + c.path("M200 372 C220 396 292 396 312 372 L317 379 C294 409 218 409 195 379 Z", c.shade("#F4F1EA", -0.08), { sw: 0.8 })
      + c.path("M176 512 L180 450 L332 450 L336 512 Z", c.shirt)
      + c.path("M184 388 L204 382 L214 452 L194 452 Z", c.shirt) + c.path("M328 388 L308 382 L298 452 L318 452 Z", c.shirt)
      + c.circle(204, 446, 4, "#E0B44C", { sw: 0.5 }) + c.circle(308, 446, 4, "#E0B44C", { sw: 0.5 })
      + c.path("M226 470 L286 470 L286 500 L226 500 Z", c.shade(c.shirt, -0.08), { sw: 0.7 }) },
};

// ---------- background decoration (colour: c.bg) ----------
const DECOS = {
  ninguno: { n: ["Liso", "Plain"], draw: () => "" },
  circulo: { n: ["Círculo", "Circle"], draw: (c) => c.circle(256, 212, 190, c.shade(c.bg, -0.07), { raw: true, noStroke: true }) },
  garabato: { n: ["Garabato", "Scribble"], draw: (c) => {
      // Three loose loops around the head, like a quick pencil circle.
      let d = "";
      for (let i = 0, a = 0; a < Math.PI * 6.2; i++, a += 0.07) {
        const r = 178 + 12 * Math.sin(a * 1.3) + 5 * Math.sin(a * 3.1);
        d += `${i ? " L" : "M"}${(256 + r * Math.cos(a)).toFixed(1)} ${(212 + r * 0.97 * Math.sin(a)).toFixed(1)}`;
      }
      return c.line(d, { sw: 0.9, color: c.shade(c.bg, -0.22) });
    } },
  puntos: { n: ["Puntos", "Dots"], draw: (c) => {
      let m = "";
      for (let y = 18; y < 512; y += 34) for (let x = 18 + ((y / 34) % 2) * 17; x < 512; x += 34) m += `<circle cx="${x}" cy="${y}" r="3.2" fill="${c.shade(c.bg, -0.14)}"/>`;
      return m;
    } },
  rayas: { n: ["Rayas", "Stripes"], draw: (c) => {
      let d = "";
      for (let k = -512; k < 512; k += 30) d += `M${k} 512 L${k + 512} 0 `;
      return c.line(d, { sw: 3, color: c.shade(c.bg, -0.06) });
    } },
  rayos: { n: ["Rayos", "Sunburst"], draw: (c) => {
      let m = "";
      for (let i = 0; i < 18; i += 1) {
        const a0 = i * Math.PI / 9, a1 = a0 + Math.PI / 18;
        m += `<path d="M256 212 L${(256 + 520 * Math.cos(a0)).toFixed(1)} ${(212 + 520 * Math.sin(a0)).toFixed(1)} L${(256 + 520 * Math.cos(a1)).toFixed(1)} ${(212 + 520 * Math.sin(a1)).toFixed(1)} Z" fill="${c.shade(c.bg, -0.07)}"/>`;
      }
      return m;
    } },
};

// Groups as shown in the UI: state key → catalogue.
const CATALOG = {
  face: FACES, eyes: EYES, brows: BROWS, nose: NOSES, mouth: MOUTHS, freckles: FRECKLES, blush: BLUSHES,
  hair: HAIRS, beard: BEARDS, mustache: MUSTACHES, glasses: GLASSES, hat: HATS, earrings: EARRINGS,
  shirt: SHIRTS, deco: DECOS,
};
