"use strict";
// ---------- avatar parts ----------
// Black-and-white line art on a 512 × 512 canvas, drawn through the context `c` (see render.js).
// Skin is paper (c.skin); hair, beard, hats and clothes take an ink tone (c.hair, c.beard, c.hat,
// c.shirt) and their inner lines use the contrasting colour (c.hairLine…: white on black, ink otherwise).
// Left-side geometry is drawn once (`left`) and mirrored for the right side; `right` overrides it.
// Reference points: head centre x = 256, eye line y = 236 (left eye x = 216), mouth ≈ 300.
// The first option of each group is the fallback used when a stored id is unknown.

// Points along an ellipse arc (degrees, 0 = right, 90 = up; a0 > a1 runs clockwise on screen).
function arcPoints(cx, cy, rx, ry, a0, a1, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1))) * Math.PI / 180;
    pts.push([cx + rx * Math.cos(a), cy - ry * Math.sin(a)]);
  }
  return pts;
}

// Stable pseudo-random 0…1 from an integer (curl sizes must not change between renders).
const hash01 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Closed outline through `pts` with a round bump on every segment, bulging to the left of the
// direction of travel: outwards for a clockwise outline (screen coordinates). b = bump height.
function bumpy(pts, b, seed = 0) {
  const f = (n) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (b * 1.33 * (0.65 + 0.7 * hash01(i + seed))) / L;
    const nx = (y1 - y0) * k, ny = -(x1 - x0) * k;
    d += ` C${f(x0 + nx)} ${f(y0 + ny)} ${f(x1 + nx)} ${f(y1 + ny)} ${f(x1)} ${f(y1)}`;
  }
  return d + " Z";
}
// Curly fringe: a bumpy cap whose lower edge is a row of curls over the forehead.
// Solid inside: the outline alone reads as curls.
const CURLY_HAIRLINE = [[352, 228], [342, 198], [320, 176], [290, 166], [256, 163], [222, 166], [192, 176], [170, 198], [160, 228]];
const curlyFront = (c, top) => {
  const outer = arcPoints(256, 180, 114, top, 206, -26, 15);
  return c.path(bumpy(outer.concat(CURLY_HAIRLINE), 14), c.hair);
};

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
  pera: { n: ["Mandíbula ancha", "Wide jaw"], w: 94, chin: 340,
    d: "M256 120 C306 120 340 156 346 210 C352 262 360 300 336 324 C316 340 286 342 256 342 C226 342 196 340 176 324 C152 300 160 262 166 210 C172 156 206 120 256 120 Z" },
  rectangular: { n: ["Rectangular", "Oblong"], w: 92, chin: 352,
    d: "M256 106 C314 106 348 138 348 196 L346 296 C344 336 312 352 256 352 C200 352 168 336 166 296 L164 196 C164 138 198 106 256 106 Z" },
};

// Ears (drawn behind the face): the inner edge tucks under the face, so they stay attached whatever its
// shape or width. k = size, out = how far they stick out, tip = pointed. earLobe → where earrings hang.
const f1 = (n) => n.toFixed(1);
function drawEar(c, e) {
  const k = e.k || 1, out = e.out || 0, x = 256 - c.w, cy = 241, top = cy - 29 * k, bot = cy + 29 * k;
  const outer = e.tip
    ? `C${f1(x - 6 - out)} ${f1(top - 6)} ${f1(x - 18 - out)} ${f1(top - 18)} ${f1(x - 28 - out)} ${f1(top - 26)} C${f1(x - 26 - out)} ${f1(cy - 6)} ${f1(x - 24 - out)} ${f1(bot - 4)} ${f1(x + 2)} ${f1(bot)}`
    : `C${f1(x - 18 * k - out)} ${f1(cy - 39 * k)} ${f1(x - 25 * k - out)} ${f1(cy + 21 * k)} ${f1(x + 2)} ${f1(bot)}`;
  const ix = (n) => f1(x + n * k - out * 0.6), iy = (n) => f1(cy + n * k);
  const ear = c.path(`M${f1(x + 24)} ${f1(top + 10)} L${f1(x + 2)} ${f1(top)} ${outer} L${f1(x + 24)} ${f1(bot - 10)} Z`, c.skin)
    + c.line(`M${ix(-6)} ${iy(-15)} C${ix(-12)} ${iy(-5)} ${ix(-10)} ${iy(9)} ${ix(-2)} ${iy(15)} M${ix(-9)} ${iy(-1)} Q${ix(-4)} ${iy(-3)} ${ix(-3)} ${iy(3)}`, { sw: 0.6 });
  return ear + c.mirror(ear);
}
const earLobe = (c, e) => [256 - c.w - 9 * (e.k || 1) - (e.out || 0) * 0.45, 241 + 25 * (e.k || 1)];
const EARS = {
  normales: { n: ["Normales", "Regular"] },
  pequenas: { n: ["Pequeñas", "Small"], k: 0.8 },
  grandes: { n: ["Grandes", "Big"], k: 1.22, out: 3 },
  salidas: { n: ["Despegadas", "Sticking out"], k: 1.05, out: 12 },
  duende: { n: ["De duende", "Elf"], tip: true },
};

// The neck flares out and ends exactly where the shirt's neckline meets the shoulders (`neck` on the
// shirt, default the crew neck's), so no corner of it pokes out past the shoulder line.
// Clothes (and extras worn on the body) are drawn BODY_DY lower than their coordinates (negative = higher):
// it sets the neck length. Clothes run past the bottom edge (to 540) so moving them up leaves no gap.
const BODY_DY = -16;
const NECK = (c, shirt = {}) => {
  const [l, r] = (shirt.neck || [[200, 372], [312, 372]]).map(([x, y]) => [x, y + BODY_DY]);
  let m = c.path(`M230 290 L230 ${356 + BODY_DY} C228 ${366 + BODY_DY} ${l[0] + 14} ${l[1] - 2} ${l[0]} ${l[1]} L256 ${452 + BODY_DY} L${r[0]} ${r[1]} C${r[0] - 14} ${r[1] - 2} 284 ${366 + BODY_DY} 282 ${356 + BODY_DY} L282 290 Z`, c.skin);
  if (c.shading) m += c.path("M230 316 C244 350 268 350 282 316 L282 346 C268 360 244 360 230 346 Z", c.hatch(), { noStroke: true });
  return m;
};

// ---------- eyes (left eye centred on 216, 236; c.gx / c.gy = gaze offset) ----------
const pupil = (c, r, dx = 0, dy = 0) =>
  c.circle(216 + c.gx + dx, 237 + c.gy + dy, r, c.ink, { noStroke: true })
  + c.circle(218 + c.gx * 1.2 + dx, 234.5 + c.gy + dy, Math.max(1.2, r * 0.3), PAPER, { noStroke: true });
const eyeOpen = (c) => {
  const d = "M200 236 Q216 222 232 236 Q216 249 200 236 Z";
  return c.path(d, PAPER, { sw: 0.7 }) + `<g clip-path="${c.clip(d)}">${pupil(c, 6)}</g>` + c.line("M199 235 Q216 219 233 234", { sw: 1.4 });
};
const eyeHappy = (c) => c.line("M202 242 Q216 226 230 242", { sw: 1.4 });
const eyeDot = (c) => c.ellipse(216 + c.gx * 0.5, 236 + c.gy * 0.5, 5, 7, c.ink, { noStroke: true });
const eyeShiny = (c) => c.ellipse(216 + c.gx * 0.6, 236 + c.gy * 0.6, 7.5, 10, c.ink, { noStroke: true })
  + c.circle(218.8 + c.gx * 0.6, 231.8 + c.gy * 0.6, 2.8, PAPER, { noStroke: true });
const EYES = {
  abiertos: { n: ["Abiertos", "Open"], left: eyeOpen },
  puntos: { n: ["Puntos", "Dots"], left: eyeDot },
  grandes: { n: ["Grandes", "Big"], left: (c) => c.circle(216, 236, 15, PAPER, { sw: 0.9 }) + pupil(c, 8, 0, -1) + c.circle(211 + c.gx, 241 + c.gy, 1.5, PAPER, { noStroke: true }) },
  entrecerrados: { n: ["Entrecerrados", "Squint"], left: (c) =>
      c.ellipse(216 + c.gx, 237, 4.5, 3, c.ink, { noStroke: true }) + c.line("M200 233 Q216 227 232 233", { sw: 1.5 }) + c.line("M203 241 Q216 244 229 241", { sw: 0.8 }) },
  felices: { n: ["Felices", "Happy"], left: eyeHappy },
  relajados: { n: ["Relajados", "Relaxed"], left: (c) => {
      const d = "M201 234 Q216 251 231 234 Z";
      return c.path(d, PAPER, { sw: 0.7 }) + `<g clip-path="${c.clip(d)}">${pupil(c, 6, 0, 2)}</g>` + c.line("M197 233 Q216 228 235 233", { sw: 1.6 }); } },
  pestanas: { n: ["Pestañas", "Lashes"], left: (c) => eyeOpen(c) + c.line("M229 228 L236 221 M223 224 L227 215 M216 222 L217 213", { sw: 0.9 }) },
  sorprendidos: { n: ["Sorpresa", "Surprised"], left: (c) => c.circle(216, 236, 13, PAPER, { sw: 0.9 }) + c.circle(216 + c.gx * 1.2, 236 + c.gy, 3.4, c.ink, { noStroke: true }) },
  dormidos: { n: ["Cerrados", "Closed"], left: (c) => c.line("M202 236 Q216 247 230 236", { sw: 1.4 }) + c.line("M206 242 L203 248 M216 245 L216 251 M226 242 L229 248", { sw: 0.7 }) },
  guino: { n: ["Guiño", "Wink"], left: eyeOpen, right: eyeHappy },
  brillantes: { n: ["Brillantes", "Shiny"], left: eyeShiny },
  rayitas: { n: ["Rayitas", "Flat"], left: (c) => c.line("M207 237 L225 237", { sw: 1.2 }) },
  aburridos: { n: ["Aburridos", "Bored"], left: (c) =>
      c.path(`M203 234 L229 234 Q229 ${247 + c.gy * 0.5} 216 ${247 + c.gy * 0.5} Q203 ${247 + c.gy * 0.5} 203 234 Z`, c.ink, { noStroke: true }) + c.line("M199 234 L233 234", { sw: 1.3 }) },
  desconfiado: { n: ["Desconfiado", "Suspicious"], left: eyeDot, right: (c) => c.line("M205 238 Q216 233 227 236", { sw: 1.3 }) + c.circle(216 + c.gx * 0.5, 238, 2.6, c.ink, { noStroke: true }) },
  lagrima: { n: ["Lagrimita", "Teary"], left: eyeShiny, right: (c) => eyeShiny(c) + c.path("M224 249 C219 257 219 262 224 262 C229 262 229 257 224 249 Z", PAPER, { sw: 0.7 }) },
  cansados: { n: ["Cansados", "Tired"], left: (c) => {
      const d = "M201 236 Q216 250 231 236 Q216 231 201 236 Z";
      return c.path(d, PAPER, { sw: 0.7 }) + `<g clip-path="${c.clip(d)}">${pupil(c, 5, 0, 3)}</g>`
        + c.line("M199 235 Q216 229 233 235", { sw: 1.6 }) + c.line("M204 253 Q216 259 228 253", { sw: 0.6 }); } },
};

// ---------- eyebrows (left brow; filled with the hair tone) ----------
const browNatural = (c) => c.path("M198 212 C206 202 222 200 234 206 L233 211 C222 206 208 207 199 215 Z", c.brow, { sw: 0.7 });
const BROWS = {
  natural: { n: ["Natural", "Natural"], left: browNatural },
  esceptica: { n: ["Escéptica", "Sceptical"], left: browNatural,
    right: (c) => c.path("M198 204 C204 186 224 184 236 198 L233 202 C222 192 208 194 200 208 Z", c.brow, { sw: 0.7 }) },
  gruesas: { n: ["Gruesas", "Thick"], left: (c) => c.path("M195 213 C203 197 224 195 237 203 L236 213 C222 207 208 208 196 219 Z", c.brow, { sw: 0.7 }) },
  arqueadas: { n: ["Arqueadas", "Arched"], left: (c) => c.path("M198 214 C204 194 224 192 235 205 L232 209 C222 199 208 201 201 216 Z", c.brow, { sw: 0.7 }) },
  rectas: { n: ["Rectas", "Straight"], left: (c) => c.path("M197 208 L235 205 L235 212 L197 215 Z", c.brow, { sw: 0.7 }) },
  enojadas: { n: ["Enojadas", "Angry"], left: (c) => c.path("M197 200 L237 211 L235 218 L196 207 Z", c.brow, { sw: 0.7 }) },
  preocupadas: { n: ["Preocupadas", "Worried"], left: (c) => c.path("M197 213 L235 200 L237 207 L199 219 Z", c.brow, { sw: 0.7 }) },
  uniceja: { n: ["Uniceja", "Unibrow"], left: (c) => c.path("M196 211 C206 199 230 199 257 206 L257 213 C232 207 208 208 197 217 Z", c.brow, { sw: 0.7 }) },
  finas: { n: ["Finas", "Thin"], left: (c) => c.line("M199 211 Q216 199 234 206", { sw: 1.1 }) },
  pobladas: { n: ["Pobladas", "Bushy"], left: (c) => c.path("M194 217 L195 207 L200 209 L202 201 L207 205 L211 198 L216 203 L221 197 L225 203 L230 199 L233 205 L238 205 L237 213 C222 208 208 210 196 220 Z", c.brow, { sw: 0.7 }) },
  cortas: { n: ["Cortas", "Short"], left: (c) => c.path("M205 210 Q215 201 228 205 L227 212 Q216 208 206 216 Z", c.brow, { sw: 0.7 }) },
  ninguna: { n: ["Sin cejas", "None"], left: () => "" },
};

// ---------- nose ----------
const NOSES = {
  recta: { n: ["Recta", "Straight"], draw: (c) => c.line("M258 236 L250 268 Q256 276 266 270") },
  boton: { n: ["Botón", "Button"], draw: (c) => c.line("M247 266 Q256 277 265 266") },
  redonda: { n: ["Redonda", "Round"], draw: (c) => c.line("M244 260 Q242 278 256 278 Q270 278 268 260") + c.line("M250 271 Q252 274 255 272 M257 272 Q260 274 262 271", { sw: 0.7 }) },
  respingada: { n: ["Respingada", "Upturned"], draw: (c) => c.line("M253 244 Q247 266 253 271 Q261 274 267 266") },
  grande: { n: ["Grande", "Big"], draw: (c) => c.path("M254 232 C260 250 278 262 272 277 C266 287 248 285 242 277", PAPER, { open: true }) },
  gancho: { n: ["Aguileña", "Hooked"], draw: (c) => c.line("M250 230 C258 242 272 256 270 270 C269 278 260 279 255 273") + c.line("M246 273 Q250 277 254 275", { sw: 0.7 }) },
  ancha: { n: ["Ancha", "Wide"], draw: (c) => c.line("M244 262 C235 270 240 281 250 278 M268 262 C277 270 272 281 262 278") + c.line("M250 279 Q256 283 262 279", { sw: 0.8 }) },
  puntos: { n: ["Puntitos", "Dots"], draw: (c) => c.circle(250, 268, 2.4, c.ink, { noStroke: true }) + c.circle(262, 268, 2.4, c.ink, { noStroke: true }) },
  chata: { n: ["Chata", "Snub"], draw: (c) => c.line("M243 265 Q246 276 256 274 Q266 276 269 265") + c.line("M250 268 Q251 271 254 270 M258 270 Q261 271 262 268", { sw: 0.7 }) },
  larga: { n: ["Larga", "Long"], draw: (c) => c.line("M257 224 L249 274 Q255 283 267 276") },
  nudosa: { n: ["Con bulto", "Bumpy"], draw: (c) => c.line("M253 228 Q263 240 257 248 Q268 262 267 273 Q263 280 254 276") },
};

// ---------- mouth ----------
const MOUTHS = {
  picara: { n: ["Pícara", "Smirk"], draw: (c) => c.line("M240 303 Q260 309 277 293") + c.line("M276 290 L280 296", { sw: 0.6 }) },
  sonrisa: { n: ["Sonrisa", "Smile"], draw: (c) => c.line("M236 297 Q256 316 276 297") + c.line("M233 294 L237 299 M279 294 L275 299", { sw: 0.7 }) },
  risa: { n: ["Risa", "Laugh"], draw: (c) =>
      c.path("M230 293 Q256 330 282 293 Q256 300 230 293 Z", c.ink)
      + c.path("M236 296 Q256 302 276 296 L273 304 Q256 309 239 304 Z", PAPER, { sw: 0.6 })
      + c.path("M245 316 Q256 307 267 316 Q256 322 245 316 Z", PAPER, { noStroke: true }) },
  ladeada: { n: ["Sonrisa ladeada", "Lopsided grin"], draw: (c) =>
      c.path("M234 298 Q262 324 284 288 Q262 306 234 298 Z", c.ink) + c.path("M240 300 Q262 308 280 293 L278 298 Q262 311 242 304 Z", PAPER, { sw: 0.5 }) },
  neutral: { n: ["Neutral", "Neutral"], draw: (c) => c.line("M240 302 Q256 304 272 302") },
  mueca: { n: ["Mueca", "Grimace"], draw: (c) =>
      c.path("M236 296 Q256 300 276 296 Q279 305 276 313 Q256 317 236 313 Q233 305 236 296 Z", PAPER)
      + c.line("M236 305 Q256 308 276 305 M246 298 L246 315 M256 299 L256 316 M266 298 L266 315", { sw: 0.6 }) },
  silbido: { n: ["Silbando", "Whistling"], draw: (c) => c.circle(262, 304, 5.5, PAPER, { sw: 0.9 }) + c.circle(262, 304, 2.2, c.ink, { noStroke: true }) + c.line("M290 286 Q296 280 302 286 Q308 292 314 286", { sw: 0.6 }) },
  sorpresa: { n: ["Sorpresa", "Surprised"], draw: (c) => c.ellipse(256, 306, 9, 11, c.ink) },
  lengua: { n: ["Lengua", "Tongue"], draw: (c) =>
      c.path("M246 303 Q245 324 256 324 Q267 324 266 303 Z", PAPER) + c.line("M256 307 L256 317", { sw: 0.6 }) + c.line("M233 299 Q256 312 279 299") },
  triste: { n: ["Triste", "Sad"], draw: (c) => c.line("M238 310 Q256 295 274 310") },
  labios: { n: ["Labios", "Lips"], draw: (c) =>
      c.path("M233 300 Q245 289 256 295 Q267 289 279 300 Q256 305 233 300 Z", c.ink, { sw: 0.6 })
      + c.path("M233 300 Q256 305 279 300 Q268 317 256 317 Q244 317 233 300 Z", PAPER, { sw: 0.8 }) + c.line("M248 310 Q256 313 264 310", { sw: 0.5 }) },
  nerviosa: { n: ["Nerviosa", "Nervous"], draw: (c) => c.line("M236 302 Q241 296 246 302 Q251 308 256 302 Q261 296 266 302 Q271 308 276 302") },
  torcida: { n: ["Torcida", "Wry"], draw: (c) => c.line("M240 307 Q256 304 273 295") + c.line("M274 292 Q278 295 276 299", { sw: 0.6 }) },
  colmillo: { n: ["Colmillo", "Fang"], draw: (c) =>
      c.path("M261 303.4 L265 312 L269 302.6 Z", PAPER, { sw: 0.6 }) + c.line("M236 297 Q256 314 276 297") },
  beso: { n: ["Beso", "Kiss"], draw: (c) =>
      c.path("M251 295 Q257 291 263 295 Q267 300 263 305 Q257 310 251 305 Q247 300 251 295 Z", PAPER, { sw: 0.9 }) + c.line("M252 300.5 L262 300.5", { sw: 0.6 }) },
  mordida: { n: ["Mordiéndose el labio", "Lip bite"], draw: (c) =>
      c.line("M242 312 Q256 317 270 312", { sw: 0.8 }) + c.path("M247 300 L247 308 L265 308 L265 300 Z", PAPER, { sw: 0.7 })
      + c.line("M256 301 L256 308", { sw: 0.5 }) + c.line("M234 297 Q256 305 278 297") },
  chimuela: { n: ["Chimuela", "Gap tooth"], draw: (c) =>
      c.path("M232 294 Q256 324 280 294 Q256 302 232 294 Z", c.ink)
      + c.path("M238 297 Q256 303 274 297 L272 305 Q256 309 240 305 Z", PAPER, { sw: 0.6 })
      + c.path("M252 299 L259 299 L259 307 L252 307 Z", c.ink, { noStroke: true }) },
  dientes: { n: ["Dientes", "Teeth"], draw: (c) =>
      c.path("M249 301 L249 310 L263 310 L263 301 Z", PAPER, { sw: 0.7 }) + c.line("M256 302 L256 310", { sw: 0.5 }) + c.line("M235 296 Q256 312 277 296") },
  sonrisota: { n: ["Sonrisota", "Big grin"], draw: (c) =>
      c.path("M226 292 Q256 296 286 292 Q283 328 256 329 Q229 328 226 292 Z", PAPER)
      + c.line("M228 305 Q256 311 284 305 M241 294 L241 307 M256 295 L256 309 M271 294 L271 307", { sw: 0.6 }) },
  timida: { n: ["Tímida", "Shy"], draw: (c) => c.line("M246 303 Q255 309 265 301") + c.line("M226 290 L230 284 M232 292 L236 286 M280 290 L284 284 M286 292 L290 286", { sw: 0.6 }) },
  carcajada: { n: ["Carcajada", "Belly laugh"], draw: (c) =>
      c.path("M229 290 Q256 286 283 290 Q282 330 256 332 Q230 330 229 290 Z", c.ink)
      + c.path("M234 292 Q256 289 278 292 L276 299 Q256 297 236 299 Z", PAPER, { noStroke: true })
      + c.path("M242 324 Q256 310 270 324 Q265 330 256 330 Q247 330 242 324 Z", PAPER, { noStroke: true }) },
  asco: { n: ["¡Guácala!", "Yuck"], draw: (c) =>
      c.path("M257 304 Q256 322 265 322 Q274 321 271 302 Z", PAPER) + c.line("M264 307 L264 315", { sw: 0.5 })
      + c.line("M234 301 Q245 309 256 303 Q267 297 280 305") },
  conejo: { n: ["Dientes de conejo", "Buck teeth"], draw: (c) =>
      c.path("M247 300 L247 316 Q247 319 250 319 L262 319 Q265 319 265 316 L265 300 Z", PAPER, { sw: 0.7 })
      + c.line("M256 301 L256 319", { sw: 0.5 }) + c.line("M231 296 Q256 307 281 296") },
  puchero: { n: ["Puchero", "Pout"], draw: (c) => c.line("M241 307 Q256 297 271 307") + c.line("M248 313 Q256 316 264 313", { sw: 0.7 }) },
};

// ---------- face details ----------
const FRECKLE_PTS = [[208, 258], [216, 264], [224, 257], [200, 266], [212, 272], [228, 268], [244, 256], [268, 256],
  [304, 258], [296, 264], [288, 257], [312, 266], [300, 272], [284, 268], [220, 250], [292, 250], [236, 262], [276, 262],
  [206, 280], [306, 280], [250, 250], [262, 250]];
const FRECKLES = {
  ninguna: { n: ["Sin pecas", "None"], draw: () => "" },
  pocas: { n: ["Pocas", "A few"], draw: (c) => FRECKLE_PTS.slice(0, 10).map(([x, y], i) => c.circle(x, y, 1.5 + (i % 3) * 0.35, c.ink, { noStroke: true })).join("") },
  muchas: { n: ["Muchas", "Lots"], draw: (c) => FRECKLE_PTS.map(([x, y], i) => c.circle(x, y, 1.3 + (i % 3) * 0.4, c.ink, { noStroke: true })).join("") },
  lunar: { n: ["Lunar", "Beauty mark"], draw: (c) => c.circle(292, 290, 3, c.ink, { noStroke: true }) },
};
const BLUSHES = {
  ninguno: { n: ["Sin rubor", "None"], left: () => "" },
  rayitas: { n: ["Rayitas", "Lines"], left: (c) => c.line("M194 280 L200 271 M202 281 L208 272 M210 282 L216 273", { sw: 0.7 }) },
  sombra: { n: ["Sombreado", "Shaded"], left: (c) => c.ellipse(205, 277, 17, 8, c.hatch(0.7), { noStroke: true }) },
  espiral: { n: ["Espiral", "Swirl"], left: (c) => c.line("M206 276 C206 272 212 272 212 277 C212 283 200 283 200 276 C200 268 216 268 216 277", { sw: 0.6 }) },
};
// Wrinkles, marks and the like. `eyes: true` parts follow the eyes (size, spacing, height).
const LINES = {
  ninguna: { n: ["Ninguno", "None"] },
  ojeras: { n: ["Ojeras", "Eye bags"], eyes: true, left: (c) => c.line("M204 251 Q216 257 228 251 M207 256 Q216 260 225 256", { sw: 0.55 }) },
  patas: { n: ["Patas de gallo", "Crow's feet"], eyes: true, left: (c) => c.line("M195 234 L187 230 M195 239 L186 240 M196 244 L189 249", { sw: 0.6 }) },
  expresion: { n: ["De expresión", "Smile lines"], left: (c) => c.line("M238 276 C229 286 228 296 233 305", { sw: 0.65 }) },
  frente: { n: ["Frente", "Forehead"], draw: (c) => c.line("M222 176 Q239 171 256 175 Q273 171 290 176 M230 188 Q256 183 282 188", { sw: 0.6 }) },
  cicatriz: { n: ["Cicatriz", "Scar"], draw: (c) => c.line("M286 194 L302 226", { sw: 0.9 }) + c.line("M287 203 L296 200 M290 210 L299 207 M293 217 L302 214", { sw: 0.6 }) },
  curita: { n: ["Curita", "Band-aid"], draw: (c) =>
      c.path("M188 264 L218 253 Q223 252 224 257 L226 263 Q227 268 222 270 L193 280 Q188 281 187 276 L185 270 Q184 265 188 264 Z", PAPER, { sw: 0.8 })
      + c.path("M199 262 L211 258 L214 267 L202 271 Z", c.hatch(0.6), { sw: 0.6 }) },
  barbilla: { n: ["Barbilla partida", "Cleft chin"], draw: (c) => c.line(`M256 ${c.chin - 14} Q253 ${c.chin - 8} 256 ${c.chin - 3}`, { sw: 0.7 }) },
};

// Dimples: by the mouth corners (follow the mouth) or on the cheeks (follow the cheeks).
const dimpleSmile = (c) => c.line("M227 300 Q224 305 228 309", { sw: 0.7 });
const DIMPLES = {
  ninguno: { n: ["Sin hoyuelos", "None"] },
  sonrisa: { n: ["Junto a la boca", "By the mouth"], left: dimpleSmile },
  cachetes: { n: ["En los cachetes", "On the cheeks"], cheek: true, left: (c) => c.line("M210 283 Q205 289 210 295", { sw: 0.75 }) },
  uno: { n: ["Solo uno", "Just one"], draw: (c) => c.mirror(dimpleSmile(c)) },
};

// ---------- hair ----------
// front: drawn over the face. back: behind the head. Without a back, a "skull" in the hair tone fills
// the gap between a narrow face and the hairline (unless noSkull). Hats hide hair inside their crown.
const capFront = "M152 214 C142 140 190 100 256 100 C322 100 370 140 360 214 C350 180 330 158 300 150 C270 142 242 142 212 150 C182 158 162 180 152 214 Z";
const partFront = "M150 230 C140 140 192 94 256 94 C320 94 372 140 362 230 C354 190 338 160 300 142 C286 132 270 120 258 104 C244 120 226 132 212 140 C176 158 158 190 150 230 Z";
const BUZZ = "M156 206 C150 138 192 100 256 100 C320 100 362 138 356 206 C346 176 330 158 300 150 C272 144 240 144 212 150 C182 158 166 176 156 206 Z";
// Variants: each hairstyle lists its own (`vars`); the drawing reads the chosen one as c.hv.
// A variant may also carry `mirror` (part on the other side), `t` (transform of the front) or
// `tb` (transform of the back), applied by render.js.
const V = (es, en, o = {}) => Object.assign({ n: [es, en] }, o);
const sy = (base, k) => `translate(0 ${(base * (1 - k)).toFixed(1)}) scale(1 ${k})`; // stretch vertically, fixed at y = base
const FRINGE = "M150 236 C140 140 190 94 256 94 C322 94 372 140 362 236 C358 210 354 192 348 182 L164 182 C158 192 154 210 150 236 Z";
const FRINGE_LINES = "M190 182 L194 166 M222 182 L224 168 M256 182 L256 166 M290 182 L288 168 M322 182 L318 166 M200 120 C230 106 282 106 312 120";
const SIDE_PART = "M150 222 C138 140 190 92 256 92 C326 92 374 140 362 222 C356 196 348 176 336 164 C300 150 250 140 214 128 C200 150 172 176 150 222 Z";
const SIDE_PART_LINES = "M214 128 C220 112 230 102 244 96 M236 134 C270 122 310 128 340 150 M250 112 C280 104 320 116 346 140";
const PART_LINES = "M258 106 C236 124 200 150 178 190 M258 106 C282 124 316 150 336 190 M258 106 C246 136 224 150 196 168";
// Curly mass hanging to `bottom` (behind the head), traced clockwise for bumpy().
const curlyBack = (bottom) => {
  const right = bottom > 330 ? [[380, 262], [378, bottom - 34]] : [[380, 262]];
  const left = bottom > 330 ? [[134, bottom - 34], [132, 262]] : [[132, 262]];
  return bumpy(arcPoints(256, 186, 126, 104, 200, -20, 13).concat(right, [[352, bottom], [300, bottom - 8], [212, bottom - 8], [160, bottom]], left), 16, 3);
};
const PONYTAIL = "M318 128 C382 140 402 222 388 302 C380 348 356 384 330 396 C344 348 352 302 342 252 C336 212 322 180 300 150 Z";
const MOHAWK_SPIKES = "M228 168 C222 140 226 108 232 70 L244 96 L250 54 L262 92 L272 58 L276 98 L288 76 C290 110 290 140 284 168 C268 160 244 160 228 168 Z";
const MOHAWK_SMOOTH = "M230 168 C224 120 236 76 262 58 C284 74 292 120 284 168 C268 160 246 160 230 168 Z";

const HAIRS = {
  calvo: { n: ["Calvo", "Bald"], noSkull: true,
    vars: [V("Liso", "Smooth"), V("Con lados", "Side hair"), V("Con mechón", "Comb-over")],
    front: (c) => {
      let m = c.line("M206 136 Q218 128 232 126", { sw: 0.6 });
      if (c.hv === 1) { const side = c.path("M158 238 C150 214 152 190 164 172 C174 180 178 198 176 220 Z", c.hair, { sw: 0.8 }); m += side + c.mirror(side); }
      if (c.hv === 2) m += c.path("M210 140 C226 108 284 100 310 124 C290 116 254 118 222 146 Z", c.hair, { sw: 0.8 });
      return m;
    } },
  rapado: { n: ["Rapado", "Buzz"], noSkull: true,
    vars: [V("Parejo", "Even"), V("Con línea", "Shaved line"), V("Más tupido", "Thicker")],
    front: (c) => c.path(BUZZ, c.dots(c.hv === 2 ? 0.65 : 1), { sw: 0.7 }) + (c.hv === 1 ? c.line("M184 158 L224 134", { sw: 1.4, color: PAPER }) : "") },
  despeinado: { n: ["Despeinado", "Messy"],
    vars: [V("Despeinado", "Messy"), V("Corto", "Short", { t: sy(214, 0.72) }), V("Al otro lado", "Other side", { mirror: true })],
    front: (c) =>
      c.path("M150 214 C140 160 150 120 180 104 L170 84 L200 96 L206 70 L232 90 L250 62 L264 92 L292 70 L296 98 L330 84 L326 112 L360 110 L346 140 C362 166 364 192 360 214 C350 190 336 172 318 162 L300 176 L290 158 L268 172 L258 154 L236 168 L226 150 L206 166 L196 152 C178 170 162 188 150 214 Z", c.hair)
      + c.strands("M200 96 L214 130 M250 62 L250 110 M292 70 L282 116 M330 84 L310 128 M180 104 L196 136") },
  corto: { n: ["Corto", "Short"],
    vars: [V("Corto", "Short"), V("Al otro lado", "Other side", { mirror: true }), V("Casquete", "Bowl cut")],
    front: (c) => c.hv === 2
      ? c.path("M150 214 C138 140 186 92 256 92 C330 92 376 138 362 214 C358 196 352 182 344 174 L168 174 C160 182 154 196 150 214 Z", c.hair)
        + c.strands("M194 174 L198 158 M232 174 L234 160 M270 174 L270 160 M308 174 L306 158")
      : c.path("M150 214 C138 140 186 92 256 92 C330 92 376 138 362 214 C356 190 350 172 340 160 C310 168 262 166 222 146 C210 166 180 182 150 214 Z", c.hair)
        + c.strands("M222 146 C232 128 248 112 270 104 M300 112 C320 122 334 140 340 160 M176 160 C190 130 210 112 236 104") },
  rayaLado: { n: ["Raya de lado", "Side part"],
    vars: [V("Izquierda", "Left"), V("Derecha", "Right", { mirror: true }), V("Con volumen", "Volume", { t: sy(222, 1.18) })],
    front: (c) => c.path(SIDE_PART, c.hair) + c.strands(SIDE_PART_LINES) },
  copete: { n: ["Copete", "Quiff"],
    vars: [V("Copete", "Quiff"), V("Alto", "Tall", { t: sy(212, 1.1) }), V("Al otro lado", "Other side", { mirror: true })],
    front: (c) =>
      c.path("M150 212 C140 154 160 96 226 82 C254 62 318 66 344 96 C368 124 368 176 360 212 C354 186 346 168 334 158 C300 160 256 156 220 148 C196 160 168 180 150 212 Z", c.hair)
      + c.strands("M226 82 C252 96 280 104 330 112 M206 112 C240 118 280 124 322 132 M240 70 C270 76 300 84 330 98") },
  rizado: { n: ["Rizado", "Curly"],
    vars: [V("Corto", "Short"), V("Mediano", "Medium"), V("Largo", "Long")],
    back: (c) => (c.hv ? c.path(curlyBack(c.hv === 1 ? 300 : 392), c.hair) : ""),
    front: (c) => curlyFront(c, 98) },
  // bigBack: the hair puffs out around a hat instead of being hidden under it.
  afro: { n: ["Afro", "Afro"], bigBack: true,
    vars: [V("Grande", "Big"), V("Mediano", "Medium"), V("Con banda", "Headband")],
    back: (c) => {
      const [rx, ry, cy] = c.hv === 1 ? [126, 102, 192] : [146, 118, 188];
      const n = 22, rim = arcPoints(256, cy, rx, ry, 90, 90 - (360 * (n - 1)) / n, n);
      return c.path(bumpy(rim, c.hv === 1 ? 16 : 20, 7), c.hair);
    },
    front: (c) => curlyFront(c, 104) + (c.hv === 2 ? c.tube("M150 198 C154 110 358 110 362 198", 12, PAPER) : "") },
  rastas: { n: ["Rastas", "Locs"],
    vars: [V("Sueltas", "Loose"), V("Recogidas", "Up-do"), V("Cortas", "Short")],
    back: (c) => {
      if (c.hv === 1) return "";
      const end = c.hv === 2 ? 300 : 396;
      let m = "";
      [134, 150, 166, 346, 362, 378, 182, 330].forEach((x, i) => { m += c.tube(`M${x} 160 C${x - 6} ${160 + (end - 160) * 0.4} ${x + 8} ${160 + (end - 160) * 0.7} ${x + (i % 2 ? 6 : -6)} ${end - (i % 3) * 14}`, 15); });
      return m;
    },
    front: (c) => {
      const top = c.hv === 1 ? c.circle(256, 84, 30, c.hair) + c.tube("M234 96 C230 66 282 66 278 96", 10) : "";
      const side = c.hv === 1 ? "" : c.tube("M170 156 C160 200 164 236 158 262", 15) + c.tube("M342 156 C352 200 348 236 354 262", 15);
      return top + c.path(capFront, c.hair) + side + c.tube("M200 132 C186 160 180 186 178 204", 14) + c.strands("M212 150 C230 124 270 110 306 120 M240 112 L236 148 M276 112 L282 150");
    } },
  largo: { n: ["Largo lacio", "Long straight"],
    vars: [V("Raya en medio", "Middle part"), V("Con fleco", "Fringe"), V("Raya de lado", "Side part")],
    back: (c) => c.path("M256 90 C332 90 374 136 370 214 C368 296 382 366 392 420 L120 420 C130 366 144 296 142 214 C138 136 180 90 256 90 Z", c.hair)
      + c.strands("M156 270 C152 320 156 370 162 412 M356 270 C360 320 356 370 350 412 M140 330 C140 360 136 390 132 414"),
    front: (c) => c.hv === 1 ? c.path(FRINGE, c.hair) + c.strands(FRINGE_LINES)
      : c.hv === 2 ? c.path(SIDE_PART, c.hair) + c.strands(SIDE_PART_LINES)
      : c.path(partFront, c.hair) + c.strands(PART_LINES) },
  ondulado: { n: ["Ondulado", "Wavy"],
    vars: [V("Largo", "Long"), V("Mediano", "Medium", { tb: sy(88, 0.68) }), V("Con fleco", "Fringe")],
    back: (c) => c.path("M256 88 C336 88 378 140 372 214 C368 260 390 290 378 330 C368 362 394 392 384 426 L128 426 C118 392 144 362 134 330 C122 290 144 260 140 214 C134 140 176 88 256 88 Z", c.hair)
      + c.strands("M150 260 C140 290 158 320 146 350 C138 380 156 400 148 420 M362 260 C372 290 354 320 366 350 C374 380 356 400 364 420"),
    front: (c) => c.hv === 2 ? c.path(FRINGE, c.hair) + c.strands(FRINGE_LINES)
      : c.path("M148 252 C136 150 186 92 256 92 C328 92 376 146 364 252 C360 212 352 182 332 160 C300 150 268 140 236 122 C220 160 182 192 148 252 Z", c.hair)
        + c.strands("M236 122 C226 150 196 178 170 214 M262 110 C290 126 320 138 340 160 M246 106 C276 120 304 130 330 140") },
  bob: { n: ["Bob", "Bob"],
    vars: [V("Con fleco", "Fringe"), V("Raya en medio", "Middle part"), V("Asimétrico", "Asymmetric")],
    back: (c) => c.path(c.hv === 2
      ? "M256 92 C338 92 374 146 370 236 C370 300 382 352 376 384 C346 388 318 352 300 338 L182 338 C150 344 138 322 142 236 C138 146 174 92 256 92 Z"
      : "M256 92 C338 92 374 146 370 236 C368 290 374 322 362 338 C330 344 182 344 150 338 C138 322 144 290 142 236 C138 146 174 92 256 92 Z", c.hair),
    front: (c) => c.hv === 1 ? c.path(partFront, c.hair) + c.strands(PART_LINES)
      : c.hv === 2 ? c.path(SIDE_PART, c.hair) + c.strands(SIDE_PART_LINES)
      : c.path(FRINGE, c.hair) + c.strands(FRINGE_LINES) },
  chongo: { n: ["Chongo", "Bun"], skullToo: true,
    vars: [V("Alto", "High"), V("Dos chongos", "Space buns"), V("Bajo", "Low")],
    back: (c) => (c.hv === 2 ? c.circle(350, 252, 28, c.hair) : ""),
    front: (c) => (c.hv === 0 ? c.circle(256, 82, 34, c.hair) : c.hv === 1 ? c.circle(178, 108, 27, c.hair) + c.circle(334, 108, 27, c.hair) : "")
      + c.path(c.hv === 1 ? partFront : capFront, c.hair) + c.strands("M212 150 C220 126 236 112 250 106 M300 150 C292 126 276 112 262 106 M180 170 C190 140 212 120 236 110") },
  coleta: { n: ["Cola de caballo", "Ponytail"],
    vars: [V("Derecha", "Right"), V("Izquierda", "Left", { mirror: true }), V("Dos coletas", "Pigtails")],
    back: (c) => {
      const tail = c.path(PONYTAIL, c.hair) + c.strands("M340 170 C368 210 372 270 360 340 M326 190 C350 230 352 290 344 350");
      return c.hv === 2 ? tail + c.mirror(tail) : tail;
    },
    front: (c) => c.path(c.hv === 2 ? partFront : capFront, c.hair) + c.strands(c.hv === 2 ? PART_LINES : "M212 150 C230 124 270 110 320 128 M190 168 C210 136 250 118 300 120") },
  mohicano: { n: ["Mohicano", "Mohawk"], noSkull: true,
    vars: [V("Picos", "Spikes"), V("Liso", "Smooth"), V("Corto", "Short")],
    front: (c) => {
      const fin = c.hv === 1 ? c.path(MOHAWK_SMOOTH, c.hair) + c.strands("M256 160 C252 120 256 90 262 66")
        : c.path(MOHAWK_SPIKES, c.hair) + c.strands("M256 160 L256 90 M242 160 L240 100 M270 160 L274 100");
      return c.path(BUZZ, c.dots(), { noStroke: true }) + (c.hv === 2 ? `<g transform="${sy(168, 0.6)}">${fin}</g>` : fin);
    } },
  picos: { n: ["Picos", "Spiky"],
    vars: [V("Picos", "Spiky"), V("Cortos", "Short", { t: sy(214, 0.75) })],
    front: (c) =>
      c.path("M150 214 C144 170 150 140 160 128 L150 100 L186 110 L190 72 L222 96 L240 56 L264 90 L290 60 L300 98 L336 80 L332 116 L366 116 L352 148 C362 170 364 192 360 214 C350 186 336 166 316 156 C280 166 230 164 196 152 C176 166 160 186 150 214 Z", c.hair)
      + c.strands("M196 152 L204 118 M240 154 L244 102 M280 156 L286 104 M316 156 L322 118") },
  trenzas: { n: ["Trenzas", "Braids"],
    vars: [V("Dos trenzas", "Two braids"), V("Una trenza", "One braid"), V("Cortas", "Short")],
    front: (c) => {
      const m = c.path("M152 222 C142 140 192 96 256 96 C320 96 370 140 360 222 C352 186 336 158 300 142 C286 132 270 120 258 104 C244 120 226 132 212 140 C176 158 160 186 152 222 Z", c.hair)
        + c.strands("M258 106 C236 124 204 148 182 180 M258 106 C282 124 312 148 334 180");
      const end = c.hv === 2 ? 304 : 380;
      const braid = (x) => {
        let b = "";
        for (let y = 226; y <= end; y += 26) b += c.ellipse(x, y, 15, 17, c.hair) + c.strands(`M${x - 8} ${y - 4} Q${x} ${y + 4} ${x + 8} ${y - 4}`);
        const t = end + 16;
        return b + c.path(`M${x - 7} ${t} L${x + 7} ${t} L${x + 6} ${t + 8} L${x - 6} ${t + 8} Z`, PAPER) + c.path(`M${x - 8} ${t + 8} L${x - 12} ${t + 32} L${x + 12} ${t + 32} L${x + 8} ${t + 8} Z`, c.hair);
      };
      return m + (c.hv === 1 ? "" : braid(142)) + braid(370);
    } },
  flequillo: { n: ["Flequillo de lado", "Side fringe"],
    vars: [V("Izquierda", "Left"), V("Derecha", "Right", { mirror: true }), V("Corto", "Short")],
    back: (c) => (c.hv === 2 ? "" : c.path("M256 96 C330 96 372 146 368 240 C366 280 370 302 360 312 L152 312 C142 302 146 280 144 240 C140 146 182 96 256 96 Z", c.hair)),
    front: (c) => c.path("M148 236 C138 136 194 92 262 94 C330 96 372 140 362 230 C356 200 348 180 336 166 C304 198 252 222 184 246 C186 216 194 194 208 176 C182 188 160 210 148 236 Z", c.hair)
      + c.strands("M336 166 C300 190 256 206 214 222 M320 140 C290 170 250 188 206 200 M300 110 C260 130 230 150 208 176") },
  mediano: { n: ["Melena", "Shoulder"],
    vars: [V("Melena", "Shoulder"), V("Con fleco", "Fringe"), V("Raya en medio", "Middle part")],
    back: (c) => c.path("M256 90 C334 90 374 140 370 220 C368 286 378 330 372 372 C340 382 300 372 290 360 L222 360 C212 372 172 382 140 372 C134 330 144 286 142 220 C138 140 178 90 256 90 Z", c.hair)
      + c.strands("M160 280 C158 320 160 350 154 372 M352 280 C354 320 352 350 358 372"),
    front: (c) => c.hv === 1 ? c.path(FRINGE, c.hair) + c.strands(FRINGE_LINES)
      : c.hv === 2 ? c.path(partFront, c.hair) + c.strands(PART_LINES)
      : c.path("M150 244 C140 140 192 94 256 94 C320 94 372 140 362 244 C356 200 344 168 320 150 C300 162 270 160 244 140 C226 160 196 170 176 166 C162 186 154 212 150 244 Z", c.hair)
        + c.strands("M244 140 C236 120 240 104 256 96 M320 150 C310 128 296 112 276 102") },
};

// ---------- facial hair (tone: c.beard) ----------
// Beards are clipped to the face so their outer edge is the jaw line. mouthHole: a paper patch keeps
// the mouth readable over a full beard.
const BEARD_REGION = "M100 236 L160 236 C176 262 196 278 214 286 C226 276 244 272 256 274 C268 272 286 276 298 286 C316 278 336 262 352 236 L412 236 L412 460 L100 460 Z";
const BEARDS = {
  ninguna: { n: ["Sin barba", "None"], draw: () => "" },
  sombra: { n: ["Sombra", "Stubble"], draw: (c) => `<g clip-path="${c.clip(c.faceD)}">${c.path(BEARD_REGION, c.dots(0.8), { noStroke: true })}</g>` },
  corta: { n: ["Corta", "Short"], mouthHole: true, draw: (c) =>
      `<g clip-path="${c.clip(c.faceD)}">${c.path(BEARD_REGION, c.beard)}</g>`
      + c.path(`M214 ${c.chin - 16} C226 ${c.chin + 12} 286 ${c.chin + 12} 298 ${c.chin - 16} Z`, c.beard)
      + c.strands(`M190 300 q6 6 12 0 M310 300 q6 6 12 0 M244 ${c.chin - 6} q6 6 12 0 M262 ${c.chin - 2} q6 6 12 0`, c.beardLine) },
  larga: { n: ["Larga", "Long"], draw: (c) => {
      const x0 = 256 - c.w + 12, x1 = 256 + c.w - 12;
      return c.path(`M${x0} 290 C${x0 + 10} ${c.chin + 40} 236 ${c.chin + 84} 256 ${c.chin + 92} C276 ${c.chin + 84} ${x1 - 10} ${c.chin + 40} ${x1} 290 Z`, c.beard)
        + `<g clip-path="${c.clip(c.faceD)}">${c.path(BEARD_REGION, c.beard)}</g>`
        + c.strands(`M226 ${c.chin + 4} C230 ${c.chin + 34} 244 ${c.chin + 60} 254 ${c.chin + 76} M286 ${c.chin + 4} C282 ${c.chin + 34} 268 ${c.chin + 60} 258 ${c.chin + 76} M256 ${c.chin + 10} L256 ${c.chin + 60}`, c.beardLine);
    } },
  candado: { n: ["Candado", "Goatee"], draw: (c) =>
      c.path(`M228 294 C224 318 234 ${c.chin + 4} 256 ${c.chin + 8} C278 ${c.chin + 4} 288 318 284 294 C278 312 270 318 256 318 C242 318 234 312 228 294 Z`, c.beard) },
  chiva: { n: ["Chiva", "Soul patch"], draw: (c) => c.path(`M246 320 C244 ${c.chin - 2} 268 ${c.chin - 2} 266 320 C260 324 252 324 246 320 Z`, c.beard) },
  patillas: { n: ["Patillas", "Sideburns"], draw: (c) => {
      const side = `<g clip-path="${c.clip(c.faceD)}">${c.path("M120 204 L178 204 L176 282 L120 300 Z", c.beard)}</g>`;
      return side + c.mirror(side); // faces are symmetric, so the same clip works mirrored
    } },
  completa: { n: ["Completa", "Full"], mouthHole: true, draw: (c) => {
      const x0 = 256 - c.w + 12, x1 = 256 + c.w - 12;
      // jaw region clipped to the face, then the part below the chin on top (outlined on its outer edge only)
      const under = `M${x0} 280 C${x0 + 4} ${c.chin + 18} 228 ${c.chin + 32} 256 ${c.chin + 32} C284 ${c.chin + 32} ${x1 - 4} ${c.chin + 18} ${x1} 280`;
      return `<g clip-path="${c.clip(c.faceD)}">${c.path("M100 214 L162 214 C178 250 198 270 216 282 C228 274 244 270 256 272 C268 270 284 274 296 282 C314 270 334 250 350 214 L412 214 L412 460 L100 460 Z", c.beard)}</g>`
        + c.path(`${under} L256 ${c.chin - 24} Z`, c.beard, { noStroke: true }) + c.line(under)
        + c.strands(`M196 292 q6 6 12 0 M304 292 q6 6 12 0 M236 ${c.chin + 8} q6 6 12 0 M264 ${c.chin + 12} q6 6 12 0 M220 ${c.chin - 12} q6 6 12 0`, c.beardLine);
    } },
  lenador: { n: ["Leñador", "Bushy"], mouthHole: true, draw: (c) => {
      const pts = arcPoints(256, 250, c.w + 3, c.chin - 250 + 34, 178, 362, 13).reverse();
      const inner = [[256 + c.w - 4, 236], [300, 284], [256, 274], [212, 284], [256 - c.w + 4, 236]];
      return `<g>${c.path(bumpy(pts.concat(inner.slice(1, 4).reverse()), 9, 5), c.beard)}</g>`
        + c.strands(`M214 ${c.chin - 2} q6 6 12 0 M250 ${c.chin + 14} q6 6 12 0 M286 ${c.chin - 2} q6 6 12 0 M190 300 q6 6 12 0 M310 300 q6 6 12 0`, c.beardLine);
    } },
  chinstrap: { n: ["Contorno", "Chinstrap"], draw: (c) =>
      `<g clip-path="${c.clip("M0 246 L512 246 L512 512 L0 512 Z")}"><g clip-path="${c.clip(c.faceD)}">${c.tube(c.faceD, 18, c.beard)}</g></g>` },
  chivoLargo: { n: ["Chivo largo", "Long goatee"], draw: (c) =>
      c.path(`M240 318 C236 ${c.chin + 12} 246 ${c.chin + 46} 256 ${c.chin + 58} C266 ${c.chin + 46} 276 ${c.chin + 12} 272 318 C264 324 248 324 240 318 Z`, c.beard)
      + c.strands(`M256 ${c.chin} L256 ${c.chin + 40}`, c.beardLine) },
};
const MUSTACHES = {
  ninguno: { n: ["Sin bigote", "None"], draw: () => "" },
  clasico: { n: ["Clásico", "Classic"], draw: (c) => c.path("M256 284 C246 278 228 280 222 294 C234 292 246 294 256 290 C266 294 278 292 290 294 C284 280 266 278 256 284 Z", c.beard) },
  manubrio: { n: ["Manubrio", "Handlebar"], draw: (c) => c.path("M256 284 C244 278 226 282 218 290 C210 294 205 286 210 279 C202 288 209 302 222 298 C236 296 248 292 256 290 C264 292 276 296 290 298 C303 302 310 288 302 279 C307 286 302 294 294 290 C286 282 268 278 256 284 Z", c.beard) },
  herradura: { n: ["Herradura", "Horseshoe"], draw: (c) => c.path("M256 283 C240 279 224 283 221 292 L221 326 L230 326 L232 297 C240 292 250 292 256 291 C262 292 272 292 280 297 L282 326 L291 326 L291 292 C288 283 272 279 256 283 Z", c.beard) },
  lapiz: { n: ["Lápiz", "Pencil"], draw: (c) => c.path("M234 290 Q256 283 278 290 L278 293 Q256 288 234 293 Z", c.beard, { sw: 0.6 }) },
  morsa: { n: ["Morsa", "Walrus"], draw: (c) => c.path("M256 279 C236 275 219 282 217 301 C221 309 229 304 233 309 C237 302 245 307 250 302 C254 307 258 307 262 302 C267 307 275 302 279 309 C283 304 291 309 295 301 C293 282 276 275 256 279 Z", c.beard) },
  cepillo: { n: ["Cepillo", "Toothbrush"], draw: (c) => c.path("M241 280 L271 280 L273 292 L239 292 Z", c.beard) },
  chevron: { n: ["Grueso", "Chevron"], draw: (c) => c.path("M256 280 C240 276 222 280 217 297 L225 300 C234 292 246 291 256 292 C266 291 278 292 287 300 L295 297 C290 280 272 276 256 280 Z", c.beard) },
  puntas: { n: ["Puntas arriba", "Curled up"], draw: (c) => c.path("M256 286 C244 281 232 285 224 290 C214 295 207 289 207 278 C202 292 212 301 226 297 C238 294 248 292 256 292 C264 292 274 294 286 297 C300 301 310 292 305 278 C305 289 298 295 288 290 C280 285 268 281 256 286 Z", c.beard) },
};

// ---------- glasses (ink frames; h = half the bridge gap, used to stretch it with eye spacing) ----------
const GLASSES = {
  ninguno: { n: ["Sin lentes", "None"] },
  redondos: { n: ["Redondos", "Round"], lens: "M216 210 C230 210 240 220 240 234 C240 248 230 258 216 258 C202 258 192 248 192 234 C192 220 202 210 216 210 Z", bridge: "M240 232 Q256 222 272 232", h: 16, arm: 192 },
  cuadrados: { n: ["Cuadrados", "Square"], lens: "M188 222 Q188 216 194 216 L238 216 Q244 216 244 222 L244 250 Q244 256 238 256 L194 256 Q188 256 188 250 Z", bridge: "M244 230 Q256 222 268 230", h: 12, arm: 188 },
  aviador: { n: ["Aviador", "Aviator"], lens: "M190 222 C200 214 236 214 244 222 C248 246 236 262 216 262 C196 262 186 240 190 222 Z", bridge: "M244 224 Q256 218 268 224 M240 217 L272 217", h: 12, arm: 190 },
  gato: { n: ["Ojo de gato", "Cat-eye"], lens: "M182 214 C200 218 226 216 246 224 C246 246 232 258 214 258 C196 258 188 240 182 214 Z", bridge: "M246 228 Q256 222 266 228", h: 10, arm: 184 },
  sol: { n: ["De sol", "Sunglasses"], lens: "M186 220 Q186 214 192 214 L240 214 Q246 214 246 220 L244 246 Q242 258 228 258 L202 258 Q188 258 187 246 Z", bridge: "M246 226 Q256 220 266 226", h: 10, arm: 186, dark: true },
  mediaRaya: { n: ["Medio aro", "Browline"], lens: "M190 226 C192 252 240 256 244 226", top: "M187 224 C200 212 236 212 245 223", bridge: "M245 226 Q256 220 267 226", h: 11, arm: 188 },
  hexagonales: { n: ["Hexagonales", "Hexagon"], lens: "M200 216 L232 216 L244 236 L232 256 L200 256 L188 236 Z", bridge: "M244 234 Q256 226 268 234", h: 12, arm: 188, armY: 234 },
  pequenos: { n: ["Pequeños", "Tiny round"], lens: "M216 224 C224 224 230 230 230 238 C230 246 224 252 216 252 C208 252 202 246 202 238 C202 230 208 224 216 224 Z", bridge: "M230 236 Q256 226 282 236", h: 26, arm: 202, armY: 236 },
  pasta: { n: ["De pasta", "Thick frames"], k: 1.9, lens: "M190 220 Q190 214 196 214 L238 214 Q244 214 244 220 L244 248 Q244 256 236 256 L198 256 Q190 256 190 248 Z", bridge: "M244 228 L268 228", h: 12, arm: 190 },
  lectura: { n: ["Para leer", "Readers"], lens: "M192 241 L240 241 C240 256 230 263 216 263 C202 263 192 256 192 241 Z", bridge: "M240 243 Q256 237 272 243", h: 16, arm: 192, armY: 243 },
  corazon: { n: ["Corazones", "Hearts"], dark: true, lens: "M216 262 C196 248 186 238 188 226 C190 214 206 212 216 224 C226 212 242 214 244 226 C246 238 236 248 216 262 Z", bridge: "M244 228 Q256 222 268 228", h: 12, arm: 188 },
  visera: { n: ["Visera", "Shield"], wide: true, dark: true, lens: "M176 222 Q256 208 336 222 L334 240 Q328 262 300 260 Q272 258 262 246 Q256 240 250 246 Q240 258 212 260 Q184 262 178 240 Z", arm: 177 },
  monoculo: { n: ["Monóculo", "Monocle"], single: true, lens: "M216 212 C229 212 238 222 238 235 C238 248 229 257 216 257 C203 257 194 248 194 235 C194 222 203 212 216 212 Z", arm: 0 },
};

// ---------- hats (tone: c.hat; bands in c.hatBand). mask: [x0, x1, y] hides hair inside the crown ----------
// Hair peeking out under a wide hat at the temples, so short hair doesn't vanish (y = hat bottom).
const hatSideburns = (c, y) => { const m = c.path(`M147 ${y} C145 ${y + 28} 149 224 158 240 C162 226 166 212 175 ${y} Z`, c.hair); return m + c.mirror(m); };
const HATS = {
  ninguno: { n: ["Sin sombrero", "None"] },
  gorra: { n: ["Gorra", "Cap"], mask: [140, 372, 168], draw: (c) =>
      c.path("M152 166 C150 88 198 48 256 48 C314 48 362 88 360 166 Z", c.hat)
      + c.line("M256 50 L256 162 M206 58 C192 96 188 136 190 164 M306 58 C320 96 324 136 322 164", { sw: 0.7, color: c.hatLine })
      + c.circle(256, 49, 7, c.hat)
      + c.path("M150 162 C196 148 316 148 362 162 C374 176 364 198 256 202 C148 198 138 176 150 162 Z", c.hat) },
  gorro: { n: ["Gorro", "Beanie"], mask: [136, 376, 186], draw: (c) =>
      c.circle(256, 50, 22, c.hatBand) + c.curl(256, 50, 8, c.hatLine2) + c.curl(248, 42, 5, c.hatLine2) + c.curl(266, 56, 5, c.hatLine2)
      + c.path("M150 182 C146 98 198 62 256 62 C314 62 366 98 362 182 Z", c.hat)
      + c.path("M144 158 C200 148 312 148 368 158 L370 196 C312 186 200 186 142 196 Z", c.hat)
      + c.line([162, 182, 202, 222, 242, 262, 282, 302, 322, 342].map((x) => `M${x} ${155 + Math.abs(x - 256) * 0.03} L${x} ${186 + Math.abs(x - 256) * 0.03}`).join(" "), { sw: 0.6, color: c.hatLine }) },
  fedora: { n: ["Fedora", "Fedora"], mask: [130, 382, 170], draw: (c) =>
      c.path("M108 160 C140 134 372 134 404 160 C384 182 128 182 108 160 Z", c.hat)
      + c.path("M176 154 C170 104 196 66 236 70 C248 80 264 80 276 70 C316 66 342 104 336 154 Z", c.hat)
      + c.path("M174 132 C230 138 282 138 338 132 L337 154 C282 160 230 160 175 154 Z", c.hatBand) },
  vaquero: { n: ["Vaquero", "Cowboy"], mask: [118, 394, 176], draw: (c) =>
      c.path("M184 156 C176 112 190 70 230 74 L256 88 L282 74 C322 70 336 112 328 156 Z", c.hat)
      + c.path("M182 138 C230 144 282 144 330 138 L329 154 C282 160 230 160 183 154 Z", c.hatBand)
      + c.path("M94 128 C118 158 160 168 256 168 C352 168 394 158 418 128 C424 160 398 188 256 190 C114 188 88 160 94 128 Z", c.hat) },
  boina: { n: ["Boina", "Beret"], mask: [146, 376, 176], draw: (c) =>
      c.path("M240 92 L244 76 L252 78 L250 92 Z", c.hat)
      + c.path("M148 176 C128 140 160 94 236 90 C320 84 382 116 374 158 C366 180 320 176 256 176 C200 176 164 186 148 176 Z", c.hat)
      + c.path("M158 168 C200 180 316 180 354 166 L356 182 C316 196 200 196 156 184 Z", c.hat) },
  copa: { n: ["Copa", "Top hat"], mask: [140, 372, 166], draw: (c) =>
      c.path("M190 154 L196 40 C230 32 282 32 316 40 L322 154 Z", c.hat)
      + c.path("M192 126 L320 126 L321 150 L191 150 Z", c.hatBand)
      + c.path("M148 158 C176 140 336 140 364 158 C350 178 162 178 148 158 Z", c.hat) },
  pescador: { n: ["Pescador", "Bucket"], mask: [150, 362, 150], draw: (c) =>
      c.path("M180 136 C178 88 206 58 256 58 C306 58 334 88 332 136 Z", c.hat)
      + c.line("M184 120 C230 126 282 126 328 120", { sw: 0.7, color: c.hatLine })
      + c.path("M170 128 L342 128 L380 184 C330 200 182 200 132 184 Z", c.hat)
      + c.line("M150 180 C200 190 312 190 362 180", { sw: 0.6, dash: "5 6", color: c.hatLine }) },
  corona: { n: ["Corona", "Crown"], mask: [184, 328, 140], draw: (c) =>
      c.path("M184 150 L176 82 L214 116 L238 66 L256 108 L274 66 L298 116 L336 82 L328 150 Z", PAPER)
      + c.line("M186 134 L326 134", { sw: 0.6 })
      + c.circle(256, 142, 5, c.ink, { noStroke: true }) + c.circle(224, 143, 3.5, c.ink, { noStroke: true }) + c.circle(288, 143, 3.5, c.ink, { noStroke: true })
      + c.circle(176, 80, 5, PAPER) + c.circle(336, 80, 5, PAPER) + c.circle(238, 64, 5, PAPER) + c.circle(274, 64, 5, PAPER) },
  diadema: { n: ["Moño", "Bow"], mask: null, draw: (c) =>
      c.tube("M168 176 C190 128 322 128 344 176", 5, c.hatBand)
      + c.path("M300 140 C316 112 350 118 346 140 C350 162 316 168 300 140 Z", c.hat)
      + c.path("M300 140 C286 112 252 118 256 140 C252 162 286 168 300 140 Z", c.hat)
      + c.line("M312 132 Q326 128 336 134 M312 148 Q326 152 336 146 M288 132 Q274 128 264 134 M288 148 Q274 152 264 146", { sw: 0.55, color: c.hatLine })
      + c.circle(300, 140, 8, c.hatBand) },
  paliacate: { n: ["Paliacate", "Bandana"], mask: [140, 372, 158], draw: (c) =>
      c.path("M352 160 L392 146 L386 172 Z M354 166 L384 190 L366 198 Z", c.hat)
      + c.path("M150 176 C142 100 196 66 256 66 C316 66 370 100 362 176 C320 156 192 156 150 176 Z", c.hat)
      + c.line("M156 160 C200 146 312 146 356 160", { sw: 0.6, color: c.hatLine })
      + [[206, 100], [256, 88], [306, 100], [186, 132], [232, 124], [280, 124], [326, 132]].map(([x, y]) => c.circle(x, y, 4.5, "none", { sw: 0.6, color: c.hatLine })).join("") },
  gorraReves: { n: ["Gorra al revés", "Backwards cap"], mask: [140, 372, 168], draw: (c) =>
      c.path("M196 66 C220 26 292 26 316 66 C296 58 216 58 196 66 Z", c.hat)
      + c.path("M152 168 C150 90 198 54 256 54 C314 54 362 90 360 168 Z", c.hat)
      + c.line("M206 62 C192 98 188 136 190 166 M306 62 C320 98 324 136 322 166", { sw: 0.7, color: c.hatLine })
      + c.path("M226 168 C226 142 286 142 286 168 Z", c.hair, { sw: 0.8 })
      + c.line("M222 150 L290 150", { sw: 1.8, color: c.hatLine }) },
};

// ---------- extras: things that tell something about the person ----------
// body: drawn with the clothes (not tilted with the head) · otherwise drawn over the hat.
const EXTRAS = {
  ninguno: { n: ["Nada", "Nothing"] },
  audifonos: { n: ["Audífonos", "Headphones"], draw: (c) => {
      const cup = c.path("M154 206 Q132 204 130 220 L130 252 Q132 268 154 266 Z", c.ink) + c.line("M140 216 L140 256", { sw: 0.6, color: PAPER });
      return c.tube("M146 210 C140 100 372 100 366 210", 13, PAPER) + cup + c.mirror(cup);
    } },
  lapiz: { n: ["Lápiz en la oreja", "Pencil on ear"], draw: (c) =>
      c.path("M340 214 L386 150 L398 159 L352 222 Z", PAPER) + c.path("M340 214 L334 232 L352 222 Z", PAPER, { sw: 0.8 })
      + c.path("M336 226 L334 232 L340 229 Z", c.ink, { noStroke: true }) + c.line("M376 164 L388 173 M381 157 L393 166", { sw: 0.6 }) },
  flor: { n: ["Flor", "Flower"], draw: (c) => {
      let m = "";
      for (const [x, y] of arcPoints(178, 140, 13, 13, 90, 450, 6).slice(0, 5)) m += c.circle(x, y, 9, PAPER, { sw: 0.8 });
      return m + c.circle(178, 140, 5, c.ink, { noStroke: true }) + c.path("M190 152 Q200 150 204 160 Q194 162 190 152 Z", c.hatch(0.6), { sw: 0.6 });
    } },
  palillo: { n: ["Palillo", "Toothpick"], t: "mouth", draw: (c) => c.line("M268 302 L300 314", { sw: 1.1 }) },
  piercing: { n: ["Arete en la nariz", "Nose ring"], t: "nose", draw: (c) => c.line("M264 272 C272 272 274 284 265 285 C259 286 258 280 261 277", { sw: 0.9 }) },
  cubrebocas: { n: ["Cubrebocas", "Face mask"], draw: (c) => {
      const x = 256 - c.w + 4, loop = c.line(`M196 268 C${x - 6} 262 ${x - 6} 236 ${x} 228 M198 304 C${x} 300 ${x - 10} 272 ${x - 2} 262`, { sw: 0.7 });
      return loop + c.mirror(loop) + c.path("M194 266 C226 254 286 254 318 266 L316 306 C300 336 212 336 196 306 Z", PAPER)
        + c.line("M200 282 Q256 270 312 282 M202 298 Q256 288 310 298", { sw: 0.6 });
    } },
  collar: { n: ["Collar", "Necklace"], body: true, draw: (c) =>
      c.line("M212 378 C228 414 284 414 300 378", { sw: 0.7, color: c.shirtLine }) + c.path("M256 404 L263 414 L256 424 L249 414 Z", PAPER, { sw: 0.7 }) },
  bufanda: { n: ["Bufanda", "Scarf"], body: true, draw: (c) =>
      c.path("M276 392 L290 452 L310 446 L298 390 Z", c.hatch())
      + c.path("M206 348 C230 368 282 368 306 348 L314 386 C286 410 226 410 198 386 Z", c.hatch())
      + c.line("M286 452 L284 460 M294 450 L293 458 M302 448 L302 456 M310 446 L312 454", { sw: 0.6 }) },
  corbatin: { n: ["Corbatín", "Bow tie"], body: true, draw: (c) =>
      c.path("M256 384 L232 372 L232 398 Z", c.ink) + c.path("M256 384 L280 372 L280 398 Z", c.ink) + c.circle(256, 385, 5, c.ink) },
};

// ---------- earrings ----------
const EARRINGS = {
  ninguno: { n: ["Sin aretes", "None"] },
  broquel: { n: ["Broquel", "Stud"], left: (c) => c.circle(c.lx, c.ly, 3.5, c.ink, { noStroke: true }) },
  aro: { n: ["Aro", "Hoop"], left: (c) => { const x = c.lx, y = c.ly;
      return c.line(`M${f1(x)} ${f1(y)} C${f1(x - 15)} ${f1(y + 2)} ${f1(x - 13)} ${f1(y + 26)} ${f1(x + 1)} ${f1(y + 24)} C${f1(x + 13)} ${f1(y + 22)} ${f1(x + 11)} ${f1(y + 2)} ${f1(x)} ${f1(y)}`, { sw: 0.9 }); } },
  gota: { n: ["Gota", "Drop"], left: (c) => { const x = c.lx, y = c.ly;
      return c.line(`M${f1(x)} ${f1(y)} L${f1(x)} ${f1(y + 12)}`, { sw: 0.7 })
        + c.path(`M${f1(x)} ${f1(y + 12)} C${f1(x - 8)} ${f1(y + 22)} ${f1(x - 6)} ${f1(y + 32)} ${f1(x)} ${f1(y + 32)} C${f1(x + 6)} ${f1(y + 32)} ${f1(x + 8)} ${f1(y + 22)} ${f1(x)} ${f1(y + 12)} Z`, PAPER, { sw: 0.7 }); } },
  argollas: { n: ["Argollas", "Big hoops"], left: (c) => c.circle(c.lx - 3, c.ly + 19, 18, "none", { sw: 1 }) },
  doble: { n: ["Doble", "Double"], left: (c) => c.circle(c.lx, c.ly, 3.2, c.ink, { noStroke: true }) + c.circle(c.lx - 4, c.ly - 13, 2.8, c.ink, { noStroke: true }) },
};

// ---------- clothes (tone: c.shirt; inner lines in c.shirtLine) ----------
// Torso: sloping shoulders (neck → trapezius → round shoulder → arm). `mid` is the neckline from
// l to r; l / r are where it meets the shoulders.
const body = (mid = "C220 396 292 396 312 372", l = [200, 372], r = [312, 372]) =>
  `M84 540 L84 512 C86 452 106 418 150 402 C174 393 ${l[0] - 10} ${l[1] + 12} ${l[0]} ${l[1]} ${mid} C${r[0] + 10} ${r[1] + 12} 338 393 362 402 C406 418 426 452 428 512 L428 540 Z`;
const BODY_CREW = body();
const BODY_V = body("L256 422 L312 372");
const SLEEVES = "M152 540 C148 478 150 450 162 428 M360 540 C364 478 362 450 350 428";
const CREW_RIB = "M200 372 C220 396 292 396 312 372 L317 379 C294 409 218 409 195 379 Z";
const SHIRTS = {
  camiseta: { n: ["Camiseta", "T-shirt"], draw: (c) =>
      c.path(BODY_CREW, c.shirt) + c.path(CREW_RIB, c.shirt, { sw: 0.8 }) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine }) },
  rayas: { n: ["Rayas", "Stripes"], draw: (c) => {
      let s = "";
      for (let y = 410; y < 548; y += 22) s += `M80 ${y} C200 ${y + 4} 312 ${y + 4} 432 ${y} `;
      return c.path(BODY_CREW, c.shirt) + `<g clip-path="${c.clip(BODY_CREW)}">${c.line(s, { sw: 2.6, color: c.shirtStripe })}</g>`
        + c.path(BODY_CREW, "none") + c.path(CREW_RIB, c.shirt, { sw: 0.8 });
    } },
  cuelloV: { n: ["Cuello V", "V-neck"], draw: (c) =>
      c.path(body("L256 432 L312 372"), c.shirt)
      + c.path("M200 372 L256 432 L312 372 L318 379 L256 444 L194 379 Z", c.shirt, { sw: 0.8 }) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine }) },
  sudadera: { n: ["Sudadera", "Hoodie"], neck: [[196, 376], [316, 376]],
    back: (c) => c.path("M172 396 C166 364 206 340 256 340 C306 340 346 364 340 396 Z", c.shirt)
      + c.line("M188 386 C190 366 220 354 238 354 M324 386 C322 366 292 354 274 354", { sw: 0.6, color: c.shirtLine }),
    draw: (c) => c.path(body("C214 404 298 404 316 376", [196, 376], [316, 376]), c.shirt)
      + c.path("M196 376 C214 404 298 404 316 376 L322 386 C300 418 212 418 190 386 Z", c.shirt, { sw: 0.8 })
      + c.line("M236 408 L232 458 M276 408 L280 458", { sw: 0.9, color: c.shirtLine })
      + c.circle(232, 461, 3.5, PAPER, { sw: 0.5 }) + c.circle(280, 461, 3.5, PAPER, { sw: 0.5 })
      + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine })
      + c.line("M184 540 C188 488 196 474 214 470 L298 470 C316 474 324 488 328 540", { sw: 0.8, color: c.shirtLine }) },
  camisa: { n: ["Camisa", "Shirt"], draw: (c) =>
      c.path(BODY_V, c.shirt)
      + c.path("M204 362 L256 420 L224 432 L190 382 Z", PAPER, { sw: 0.9 }) + c.path("M308 362 L256 420 L288 432 L322 382 Z", PAPER, { sw: 0.9 })
      + c.line("M256 424 L256 540", { sw: 0.8, color: c.shirtLine })
      + c.circle(264, 450, 3, PAPER, { sw: 0.5 }) + c.circle(264, 480, 3, PAPER, { sw: 0.5 }) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine }) },
  cuadros: { n: ["Cuadros", "Plaid"], draw: (c) => {
      let g = "";
      for (let k = 60; k < 460; k += 26) g += `M${k} 330 L${k} 548 `;
      for (let k = 392; k < 548; k += 26) g += `M60 ${k} L460 ${k} `;
      return c.path(BODY_V, c.shirt) + `<g clip-path="${c.clip(BODY_V)}">${c.line(g, { sw: 1.4, color: c.shirtStripe, opacity: 0.8 })}</g>` + c.path(BODY_V, "none")
        + c.path("M204 362 L256 420 L224 432 L190 382 Z", PAPER, { sw: 0.9 }) + c.path("M308 362 L256 420 L288 432 L322 382 Z", PAPER, { sw: 0.9 });
    } },
  cuelloAlto: { n: ["Cuello alto", "Turtleneck"], neck: [[222, 372], [290, 372]], draw: (c) =>
      c.path(body("C234 392 278 392 300 380", [212, 380], [300, 380]), c.shirt)
      + c.path(`M226 ${334 - BODY_DY} C242 ${340 - BODY_DY} 270 ${340 - BODY_DY} 286 ${334 - BODY_DY} L296 382 C278 394 234 394 216 382 Z`, c.shirt)
      + c.line("M222 356 C242 364 270 364 290 356", { sw: 0.7, color: c.shirtLine })
      + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine }) },
  saco: { n: ["Saco", "Blazer"], draw: (c) =>
      c.path("M198 372 C222 384 290 384 314 372 L256 476 Z", PAPER)
      + c.path("M252 392 L260 392 L264 452 L256 466 L248 452 Z", c.ink, { sw: 0.8 })
      + c.path(body("L256 476 L312 372"), c.shirt)
      + c.path("M200 372 L256 476 L240 482 L212 430 L222 418 Z", c.shirt, { sw: 0.8 })
      + c.path("M312 372 L256 476 L272 482 L300 430 L290 418 Z", c.shirt, { sw: 0.8 })
      + c.circle(256, 496, 4, PAPER, { sw: 0.5 }) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine }) },
  tirantes: { n: ["Overol", "Overalls"], draw: (c) =>
      c.path(BODY_CREW, PAPER) + c.path(CREW_RIB, PAPER, { sw: 0.8 })
      + c.path("M176 540 L180 450 L332 450 L336 540 Z", c.shirt)
      + c.path("M184 388 L204 382 L214 452 L194 452 Z", c.shirt) + c.path("M328 388 L308 382 L298 452 L318 452 Z", c.shirt)
      + c.circle(204, 446, 4, PAPER, { sw: 0.5 }) + c.circle(308, 446, 4, PAPER, { sw: 0.5 })
      + c.path("M226 470 L286 470 L286 500 L226 500 Z", c.shirt, { sw: 0.7 }) },
  polo: { n: ["Polo", "Polo"], draw: (c) =>
      c.path(BODY_CREW, c.shirt) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine })
      + c.line("M256 392 L256 440 M248 392 L248 440 L264 440 L264 392", { sw: 0.7, color: c.shirtLine })
      + c.circle(256, 408, 2.6, PAPER, { sw: 0.5 }) + c.circle(256, 426, 2.6, PAPER, { sw: 0.5 })
      + c.path("M202 366 L256 394 L232 412 L192 380 Z", c.shirt, { sw: 0.9, color: c.shirtLine }) + c.path("M310 366 L256 394 L280 412 L320 380 Z", c.shirt, { sw: 0.9, color: c.shirtLine }) },
  chamarra: { n: ["Chamarra", "Zip jacket"], draw: (c) => {
      const flap = c.path("M200 370 L218 350 L256 408 L252 420 L190 386 Z", c.shirt, { sw: 0.9, color: c.shirtLine });
      return c.path(body("L256 408 L312 372"), c.shirt) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine })
        + flap + c.mirror(flap)
        + c.line("M256 418 L256 540", { sw: 1.1, color: c.shirtLine })
        + c.path("M252 424 L260 424 L260 442 Q256 446 252 442 Z", PAPER, { sw: 0.5 })
        + c.line("M186 486 L218 462 M326 486 L294 462", { sw: 0.8, color: c.shirtLine });
    } },
  blusa: { n: ["Blusa", "Blouse"], draw: (c) => {
      const collar = c.path("M256 398 C244 418 206 418 198 382 C214 384 238 392 256 398 Z", PAPER, { sw: 0.9 });
      return c.path(BODY_CREW, c.shirt) + c.line(SLEEVES, { sw: 0.7, color: c.shirtLine })
        + collar + c.mirror(collar) + c.circle(256, 430, 3, PAPER, { sw: 0.5 }) + c.circle(256, 460, 3, PAPER, { sw: 0.5 });
    } },
  hawaiana: { n: ["Hawaiana", "Hawaiian"], draw: (c) => {
      let fl = "";
      for (const [x, y] of [[140, 452], [196, 412], [210, 486], [300, 420], [330, 480], [372, 440], [258, 500], [120, 500], [396, 506]]) {
        for (const [px, py] of arcPoints(x, y, 7, 7, 90, 450, 6).slice(0, 5)) fl += `<circle cx="${f1(px)}" cy="${f1(py)}" r="5.5" fill="${c.shirtLine}"/>`;
        fl += `<circle cx="${x}" cy="${y}" r="3" fill="${c.shirt}"/>`;
      }
      return c.path(BODY_V, c.shirt) + `<g clip-path="${c.clip(BODY_V)}">${fl}</g>` + c.path(BODY_V, "none")
        + c.path("M204 362 L256 420 L224 432 L190 382 Z", c.shirt, { sw: 0.9 }) + c.path("M308 362 L256 420 L288 432 L322 382 Z", c.shirt, { sw: 0.9 })
        + c.line("M256 424 L256 540", { sw: 0.8 });
    } },
  sinMangas: { n: ["Sin mangas", "Tank top"], draw: (c) =>
      c.path(BODY_CREW, c.skin) + c.line("M150 540 C148 490 150 474 156 462 M362 540 C364 490 362 474 356 462", { sw: 0.6 })
      + c.path("M160 540 C162 456 172 420 196 392 L206 374 C222 412 290 412 306 374 L316 392 C340 420 350 456 352 540 Z", c.shirt) },
  chaleco: { n: ["Chaleco", "Vest"], draw: (c) =>
      c.path(BODY_V, PAPER) + c.line(SLEEVES, { sw: 0.7 })
      + c.path("M204 362 L256 420 L224 432 L190 382 Z", PAPER, { sw: 0.9 }) + c.path("M308 362 L256 420 L288 432 L322 382 Z", PAPER, { sw: 0.9 })
      + c.path("M166 540 C164 462 170 420 198 388 L256 468 L314 388 C342 420 348 462 346 540 Z", c.shirt)
      + c.line("M256 468 L256 540", { sw: 0.8, color: c.shirtLine })
      + c.circle(266, 482, 3, PAPER, { sw: 0.5 }) + c.circle(266, 502, 3, PAPER, { sw: 0.5 })
      + c.line("M196 450 L222 446 M316 450 L290 446", { sw: 0.8, color: c.shirtLine }) },
};

// ---------- background decoration (colour: c.dk(amt) = the background a touch darker) ----------
// c.dk follows the pattern strength (suave / media / fuerte) and turns lighter on dark backgrounds.
// Smooth closed curve through points (Catmull-Rom → cubic Bézier).
function smoothClosed(pts) {
  const n = pts.length, P = (i) => pts[(i + n) % n];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + " Z";
}
// One item per grid cell, nudged at random (stable): even spread without looking like a grid.
function jitter(cell, seed, fn) {
  let m = "", i = 0;
  for (let y = 0; y < 512; y += cell) for (let x = 0; x < 512; x += cell, i++) {
    m += fn(x + cell * (0.15 + 0.7 * hash01(i + seed)), y + cell * (0.15 + 0.7 * hash01(i + seed + 97)), hash01(i + seed + 211), i);
  }
  return m;
}
const fillP = (d, col) => `<path d="${d}" fill="${col}"/>`;
const strokeP = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sparkle = (x, y, s) => `M${f1(x)} ${f1(y - s)} Q${f1(x)} ${f1(y)} ${f1(x + s)} ${f1(y)} Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y + s)} Q${f1(x)} ${f1(y)} ${f1(x - s)} ${f1(y)} Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y - s)} Z`;
const heart = (x, y, s) => `M${f1(x)} ${f1(y + s * 0.9)} C${f1(x - s * 1.5)} ${f1(y - s * 0.1)} ${f1(x - s * 0.8)} ${f1(y - s * 1.1)} ${f1(x)} ${f1(y - s * 0.35)} C${f1(x + s * 0.8)} ${f1(y - s * 1.1)} ${f1(x + s * 1.5)} ${f1(y - s * 0.1)} ${f1(x)} ${f1(y + s * 0.9)} Z`;
const cloud = (x, y, k) => `M${f1(x - 46 * k)} ${f1(y)} C${f1(x - 60 * k)} ${f1(y)} ${f1(x - 60 * k)} ${f1(y - 24 * k)} ${f1(x - 42 * k)} ${f1(y - 24 * k)} C${f1(x - 40 * k)} ${f1(y - 48 * k)} ${f1(x - 6 * k)} ${f1(y - 52 * k)} ${f1(x + 2 * k)} ${f1(y - 34 * k)} C${f1(x + 14 * k)} ${f1(y - 46 * k)} ${f1(x + 40 * k)} ${f1(y - 40 * k)} ${f1(x + 38 * k)} ${f1(y - 22 * k)} C${f1(x + 60 * k)} ${f1(y - 22 * k)} ${f1(x + 60 * k)} ${f1(y)} ${f1(x + 44 * k)} ${f1(y)} Z`;
// g: the heading the option is listed under (DECO_GROUPS).
const DECO_GROUPS = { basico: ["Formas", "Shapes"], patron: ["Patrones", "Patterns"], garabato: ["Garabatos", "Scribbles"], divertido: ["Divertidos", "Fun"], tech: ["Tech", "Tech"] };
const star5 = (x, y, r) => arcPoints(x, y, r, r, 90, 450, 11).slice(0, 10).map(([px, py], i) => { const k = i % 2 ? 0.45 : 1; return `${i ? "L" : "M"}${f1(x + (px - x) * k)} ${f1(y + (py - y) * k)}`; }).join(" ") + " Z";
const spiralD = (x, y, r0, r1, turns, ry = 1) => {
  let d = "";
  for (let i = 0, a = 0, n = turns * 40; i <= n; i++, a = (i / n) * turns * Math.PI * 2) {
    const r = r0 + (r1 - r0) * (i / n);
    d += `${i ? " L" : "M"}${f1(x + r * Math.cos(a))} ${f1(y + r * ry * Math.sin(a))}`;
  }
  return d;
};
const DECOS = {
  // ---- shapes ----
  ninguno: { g: "basico", n: ["Liso", "Plain"], draw: () => "" },
  circulo: { g: "basico", n: ["Círculo", "Circle"], draw: (c) => c.circle(256, 212, 190, c.dk(0.06), { noStroke: true }) },
  mancha: { g: "basico", n: ["Mancha", "Blob"], draw: (c) => {
      const pts = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, r = 196 + 20 * Math.sin(a * 3 + 1) + 12 * Math.cos(a * 5 + 2);
        pts.push([256 + r * Math.cos(a), 236 + r * 0.92 * Math.sin(a)]);
      }
      return fillP(smoothClosed(pts), c.dk(0.07));
    } },
  arco: { g: "basico", n: ["Arco", "Arch"], draw: (c) => fillP("M70 512 L70 240 C70 137 153 54 256 54 C359 54 442 137 442 240 L442 512 Z", c.dk(0.07)) },
  explosion: { g: "basico", n: ["Explosión", "Burst"], draw: (c) => {
      const pts = arcPoints(256, 226, 1, 1, 90, 450, 25).slice(0, 24).map(([x, y], i) => { const r = i % 2 ? 170 + 14 * hash01(i) : 236 + 20 * hash01(i + 9); return `${i ? "L" : "M"}${f1(256 + (x - 256) * r)} ${f1(226 + (y - 226) * r)}`; });
      return fillP(pts.join(" ") + " Z", c.dk(0.07));
    } },
  marco: { g: "basico", n: ["Marco", "Frame"], draw: (c) => strokeP("M70 24 L442 24 Q488 24 488 70 L488 442 Q488 488 442 488 L70 488 Q24 488 24 442 L24 70 Q24 24 70 24 Z", c.dk(0.14), 5)
      + strokeP("M78 40 L434 40 Q472 40 472 78 L472 434 Q472 472 434 472 L78 472 Q40 472 40 434 L40 78 Q40 40 78 40 Z", c.dk(0.14), 2) },
  // ---- patterns ----
  puntos: { g: "patron", n: ["Puntos", "Dots"], draw: (c) => {
      let m = "";
      for (let y = 18; y < 512; y += 34) for (let x = 18 + ((y / 34) % 2) * 17; x < 512; x += 34) m += `<circle cx="${x}" cy="${y}" r="3" fill="${c.dk(0.14)}"/>`;
      return m;
    } },
  lunares: { g: "patron", n: ["Lunares", "Polka dots"], draw: (c) => {
      let m = "";
      for (let y = 32, row = 0; y < 560; y += 64, row++) for (let x = (row % 2) * 32; x < 560; x += 64) m += `<circle cx="${x}" cy="${y}" r="13" fill="${c.dk(0.08)}"/>`;
      return m;
    } },
  medioTono: { g: "patron", n: ["Medio tono", "Halftone"], draw: (c) => {
      let m = "";
      for (let y = 8; y < 512; y += 16) for (let x = 8 + ((y / 16) % 2) * 8; x < 520; x += 16) {
        const r = Math.min(6.5, Math.max(0, ((Math.hypot(x - 256, y - 236) - 170) / 200) * 6.5));
        if (r > 0.6) m += `<circle cx="${x}" cy="${y}" r="${f1(r)}" fill="${c.dk(0.1)}"/>`;
      }
      return m;
    } },
  rayas: { g: "patron", n: ["Rayas", "Stripes"], draw: (c) => {
      let d = "";
      for (let k = -512; k < 512; k += 30) d += `M${k} 512 L${k + 512} 0 `;
      return strokeP(d, c.dk(0.06), 12.6);
    } },
  cruzadas: { g: "patron", n: ["Diagonales cruzadas", "Crosshatch"], draw: (c) => {
      let d = "";
      for (let k = -512; k < 512; k += 26) d += `M${k} 512 L${k + 512} 0 M${k} 0 L${k + 512} 512 `;
      return strokeP(d, c.dk(0.08), 2.5);
    } },
  cuadricula: { g: "patron", n: ["Cuadrícula", "Grid"], draw: (c) => {
      let d = "";
      for (let k = 16; k < 512; k += 32) d += `M${k} 0 L${k} 512 M0 ${k} L512 ${k} `;
      return strokeP(d, c.dk(0.1), 2);
    } },
  libreta: { g: "patron", n: ["Libreta", "Notebook"], draw: (c) => {
      let d = "";
      for (let y = 40; y < 512; y += 28) d += `M0 ${y} L512 ${y} `;
      return strokeP(d, c.dk(0.1), 2) + strokeP("M66 0 L66 512 M72 0 L72 512", c.dk(0.2), 2)
        + [100, 256, 412].map((y) => `<circle cx="28" cy="${y}" r="9" fill="${c.dk(0.12)}"/>`).join("");
    } },
  cuadros: { g: "patron", n: ["Cuadros", "Checks"], draw: (c) => {
      let d = "";
      for (let y = 0, j = 0; y < 512; y += 40, j++) for (let x = (j % 2) * 40; x < 512; x += 80) d += `M${x} ${y} h40 v40 h-40 Z `;
      return fillP(d, c.dk(0.06));
    } },
  ondas: { g: "patron", n: ["Ondas", "Waves"], draw: (c) => {
      let d = "";
      for (let y = 14; y < 540; y += 34) { d += `M-20 ${y}`; for (let x = -20; x < 520; x += 40) d += ` q10 -10 20 0 q10 10 20 0`; d += " "; }
      return strokeP(d, c.dk(0.1), 3);
    } },
  zigzag: { g: "patron", n: ["Zigzag", "Zigzag"], draw: (c) => {
      let d = "";
      for (let y = 20; y < 540; y += 40) { d += `M-10 ${y}`; for (let x = -10; x < 520; x += 24) d += ` l12 -10 l12 10`; d += " "; }
      return strokeP(d, c.dk(0.1), 3);
    } },
  rayos: { g: "patron", n: ["Rayos", "Sunburst"], draw: (c) => {
      let m = "";
      for (let i = 0; i < 18; i += 1) {
        const a0 = i * Math.PI / 9, a1 = a0 + Math.PI / 18;
        m += `<path d="M256 212 L${(256 + 520 * Math.cos(a0)).toFixed(1)} ${(212 + 520 * Math.sin(a0)).toFixed(1)} L${(256 + 520 * Math.cos(a1)).toFixed(1)} ${(212 + 520 * Math.sin(a1)).toFixed(1)} Z" fill="${c.dk(0.06)}"/>`;
      }
      return m;
    } },
  // ---- scribbles (marker / pen marks) ----
  garabato: { g: "garabato", n: ["Garabato", "Scribble"], draw: (c) => {
      // Three loose loops around the head, like a quick pencil circle.
      let d = "";
      for (let i = 0, a = 0; a < Math.PI * 6.2; i++, a += 0.07) {
        const r = 178 + 12 * Math.sin(a * 1.3) + 5 * Math.sin(a * 3.1);
        d += `${i ? " L" : "M"}${(256 + r * Math.cos(a)).toFixed(1)} ${(212 + r * 0.97 * Math.sin(a)).toFixed(1)}`;
      }
      return strokeP(d, c.dk(0.25), 3.4);
    } },
  rayones: { g: "garabato", n: ["Rayones de plumón", "Marker scribble"], draw: (c) => {
      // Back-and-forth marker strokes filling a round patch behind the head.
      let d = "";
      for (let i = 0, t = -0.95; t <= 0.95; i++, t += 0.055) {
        const y = 226 + t * 200, w = Math.sqrt(1 - t * t) * 205 * (0.92 + 0.1 * hash01(i)), side = i % 2 ? 1 : -1;
        d += `${i ? " L" : "M"}${f1(256 + side * w)} ${f1(y + side * 14)}`;
      }
      return strokeP(d, c.dk(0.08), 15);
    } },
  espiral: { g: "garabato", n: ["Espiral", "Spiral"], draw: (c) => strokeP(spiralD(256, 226, 70, 330, 4.2, 0.95), c.dk(0.14), 3) },
  emanata: { g: "garabato", n: ["Líneas de cómic", "Comic marks"], draw: (c) => {
      let d = "";
      for (const [i, [x, y]] of arcPoints(0, 0, 1, 1, -10, 190, 13).entries()) {
        const r0 = 176 + 10 * hash01(i), r1 = r0 + 26 + 14 * hash01(i + 4);
        d += `M${f1(256 + x * r0)} ${f1(226 + y * r0)} L${f1(256 + x * r1)} ${f1(226 + y * r1)} `;
      }
      return strokeP(d, c.dk(0.22), 5);
    } },
  doodles: { g: "garabato", n: ["Dibujitos", "Doodles"], draw: (c) => jitter(96, 41, (x, y, r, i) => {
      const k = Math.floor(hash01(i + 77) * 6), s = 9 + 5 * r;
      const d = k === 0 ? spiralD(x, y, 1, s, 2)
        : k === 1 ? star5(x, y, s)
        : k === 2 ? `M${f1(x - s * 0.7)} ${f1(y - s * 0.7)} L${f1(x + s * 0.7)} ${f1(y + s * 0.7)} M${f1(x + s * 0.7)} ${f1(y - s * 0.7)} L${f1(x - s * 0.7)} ${f1(y + s * 0.7)}`
        : k === 3 ? `M${f1(x - s * 1.4)} ${f1(y)} q${f1(s * 0.35)} ${f1(-s * 0.6)} ${f1(s * 0.7)} 0 q${f1(s * 0.35)} ${f1(s * 0.6)} ${f1(s * 0.7)} 0 q${f1(s * 0.35)} ${f1(-s * 0.6)} ${f1(s * 0.7)} 0 q${f1(s * 0.35)} ${f1(s * 0.6)} ${f1(s * 0.7)} 0`
        : k === 4 ? heart(x, y, s * 0.75)
        : `M${f1(x - s)} ${f1(y + s * 0.6)} L${f1(x + s * 0.8)} ${f1(y - s * 0.6)} M${f1(x + s * 0.8)} ${f1(y - s * 0.6)} l${f1(-s * 0.55)} ${f1(s * 0.05)} M${f1(x + s * 0.8)} ${f1(y - s * 0.6)} l${f1(-s * 0.1)} ${f1(s * 0.5)}`;
      return strokeP(d, c.dk(0.17), 2.6);
    }) },
  remolinos: { g: "garabato", n: ["Remolinos", "Swirls"], draw: (c) => jitter(110, 53, (x, y, r) => strokeP(spiralD(x, y, 2, 14 + 8 * r, 1.6), c.dk(0.13), 3)) },
  // ---- fun ----
  estrellas: { g: "divertido", n: ["Destellos", "Sparkles"], draw: (c) => jitter(74, 3, (x, y, r) => fillP(sparkle(x, y, 9 + 10 * r), c.dk(0.12))) },
  corazones: { g: "divertido", n: ["Corazones", "Hearts"], draw: (c) => jitter(70, 11, (x, y, r) => fillP(heart(x, y, 9 + 6 * r), c.dk(0.1))) },
  confeti: { g: "divertido", n: ["Confeti", "Confetti"], draw: (c) => jitter(52, 29, (x, y, r, i) => {
      const col = c.dk(0.13), a = hash01(i + 5) * Math.PI;
      if (r < 0.34) return `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.5" fill="${col}"/>`;
      if (r < 0.67) return strokeP(`M${f1(x - 8 * Math.cos(a))} ${f1(y - 8 * Math.sin(a))} L${f1(x + 8 * Math.cos(a))} ${f1(y + 8 * Math.sin(a))}`, col, 4.5);
      return strokeP(`M${f1(x)} ${f1(y - 7)} L${f1(x + 7)} ${f1(y + 5)} L${f1(x - 7)} ${f1(y + 5)} Z`, col, 2.5);
    }) },
  nubes: { g: "divertido", n: ["Nubes", "Clouds"], draw: (c) => [[90, 116, 1.4], [424, 80, 1.15], [446, 300, 1.5], [66, 344, 1.05], [250, 36, 0.9]].map(([x, y, k]) => fillP(cloud(x, y, k), c.dk(0.07))).join("") },
  arcoiris: { g: "divertido", n: ["Arcoíris", "Rainbow"], draw: (c) => [[232, 0.15], [204, 0.11], [176, 0.07]].map(([r, a]) =>
      strokeP(`M${256 - r} 520 L${256 - r} 250 A${r} ${r} 0 0 1 ${256 + r} 250 L${256 + r} 520`, c.dk(a), 26)).join("") },
  burbujas: { g: "divertido", n: ["Burbujas", "Bubbles"], draw: (c) => jitter(86, 61, (x, y, r) => {
      const R = 6 + 13 * r;
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="none" stroke="${c.dk(0.14)}" stroke-width="2.6"/>`
        + strokeP(`M${f1(x - R * 0.55)} ${f1(y - R * 0.1)} Q${f1(x - R * 0.5)} ${f1(y - R * 0.5)} ${f1(x - R * 0.1)} ${f1(y - R * 0.55)}`, c.dk(0.14), 2.2);
    }) },
  musica: { g: "divertido", n: ["Música", "Music"], draw: (c) => jitter(100, 71, (x, y, r, i) => {
      const col = c.dk(0.15), two = r > 0.6;
      let m = `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="5" transform="rotate(-20 ${f1(x)} ${f1(y)})" fill="${col}"/>` + strokeP(`M${f1(x + 6)} ${f1(y - 2)} L${f1(x + 6)} ${f1(y - 30)}`, col, 2.6);
      if (two) m += `<ellipse cx="${f1(x + 22)}" cy="${f1(y - 6)}" rx="7" ry="5" transform="rotate(-20 ${f1(x + 22)} ${f1(y - 6)})" fill="${col}"/>` + strokeP(`M${f1(x + 28)} ${f1(y - 8)} L${f1(x + 28)} ${f1(y - 36)} L${f1(x + 6)} ${f1(y - 30)}`, col, 2.6);
      else m += strokeP(`M${f1(x + 6)} ${f1(y - 30)} q8 6 10 16`, col, 2.6);
      return m;
    }) },
  espacio: { g: "divertido", n: ["Espacio", "Space"], draw: (c) =>
      jitter(64, 83, (x, y, r) => r < 0.3 ? fillP(sparkle(x, y, 6 + 6 * r), c.dk(0.14)) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.5 + 2 * r)}" fill="${c.dk(0.14)}"/>`)
      + `<circle cx="420" cy="112" r="34" fill="${c.dk(0.1)}"/>` + strokeP("M366 132 C350 112 470 76 474 92 C478 106 380 150 366 132 Z", c.dk(0.18), 4)
      + fillP("M92 92 C62 100 58 146 88 162 C70 140 72 108 92 92 Z", c.dk(0.14)) },
  rayitos: { g: "divertido", n: ["Rayos eléctricos", "Lightning"], draw: (c) => jitter(98, 97, (x, y, r) => {
      const s = 0.9 + 0.6 * r;
      return fillP(`M${f1(x - 4 * s)} ${f1(y - 16 * s)} L${f1(x + 7 * s)} ${f1(y - 16 * s)} L${f1(x + 1 * s)} ${f1(y - 3 * s)} L${f1(x + 9 * s)} ${f1(y - 3 * s)} L${f1(x - 7 * s)} ${f1(y + 18 * s)} L${f1(x - 1 * s)} ${f1(y + 3 * s)} L${f1(x - 9 * s)} ${f1(y + 3 * s)} Z`, c.dk(0.13));
    }) },
  flores: { g: "divertido", n: ["Flores", "Flowers"], draw: (c) => jitter(92, 109, (x, y, r) => {
      const R = 7 + 4 * r;
      return arcPoints(x, y, R, R, 90, 450, 6).slice(0, 5).map(([px, py]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(R * 0.75)}" fill="${c.dk(0.08)}"/>`).join("")
        + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R * 0.5)}" fill="${c.dk(0.2)}"/>`;
    }) },
  // ---- tech ----
  circuito: { g: "tech", n: ["Circuito", "Circuit"], draw: (c) => {
      const col = c.dk(0.14);
      let d = "", nodes = "";
      for (let i = 0, y = 30; y < 500; i++, y += 52) for (const side of [-1, 1]) {
        const h = hash01(i * 2 + (side > 0 ? 1 : 0)), x0 = side < 0 ? -4 : 516, l1 = 40 + 70 * h, dy = (hash01(i + 31) > 0.5 ? 1 : -1) * 22, l2 = 18 + 40 * hash01(i + 57);
        const x1 = x0 - side * l1, x2 = x1 - side * 22, x3 = x2 - side * l2;
        d += `M${f1(x0)} ${y} L${f1(x1)} ${y} L${f1(x2)} ${y + dy} L${f1(x3)} ${y + dy} `;
        nodes += `<circle cx="${f1(x3 - side * 5)}" cy="${y + dy}" r="5" fill="none" stroke="${col}" stroke-width="3"/>`;
      }
      return strokeP(d, col, 3) + nodes;
    } },
  pixeles: { g: "tech", n: ["Píxeles", "Pixels"], draw: (c) => {
      let d = "", e = "";
      for (let y = 0, i = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 16, i++) {
        const p = Math.min(1, Math.max(0, (Math.hypot(x + 8 - 256, y + 8 - 236) - 180) / 200));
        if (hash01(i + 13) < p) (hash01(i + 7) < 0.5 ? (d += `M${x} ${y} h16 v16 h-16 Z `) : (e += `M${x} ${y} h16 v16 h-16 Z `));
      }
      return fillP(d, c.dk(0.08)) + fillP(e, c.dk(0.14));
    } },
  codigo: { g: "tech", n: ["Código", "Code"], draw: (c) => jitter(104, 127, (x, y, r, i) => {
      const k = Math.floor(hash01(i + 3) * 3);
      const d = k === 0 ? `M${f1(x - 14)} ${f1(y - 9)} L${f1(x - 22)} ${f1(y)} L${f1(x - 14)} ${f1(y + 9)} M${f1(x - 4)} ${f1(y + 11)} L${f1(x + 4)} ${f1(y - 11)} M${f1(x + 14)} ${f1(y - 9)} L${f1(x + 22)} ${f1(y)} L${f1(x + 14)} ${f1(y + 9)}`
        : k === 1 ? `M${f1(x - 6)} ${f1(y - 12)} Q${f1(x - 12)} ${f1(y - 12)} ${f1(x - 12)} ${f1(y - 6)} L${f1(x - 12)} ${f1(y - 3)} Q${f1(x - 12)} ${f1(y)} ${f1(x - 16)} ${f1(y)} Q${f1(x - 12)} ${f1(y)} ${f1(x - 12)} ${f1(y + 3)} L${f1(x - 12)} ${f1(y + 6)} Q${f1(x - 12)} ${f1(y + 12)} ${f1(x - 6)} ${f1(y + 12)} M${f1(x + 6)} ${f1(y - 12)} Q${f1(x + 12)} ${f1(y - 12)} ${f1(x + 12)} ${f1(y - 6)} L${f1(x + 12)} ${f1(y - 3)} Q${f1(x + 12)} ${f1(y)} ${f1(x + 16)} ${f1(y)} Q${f1(x + 12)} ${f1(y)} ${f1(x + 12)} ${f1(y + 3)} L${f1(x + 12)} ${f1(y + 6)} Q${f1(x + 12)} ${f1(y + 12)} ${f1(x + 6)} ${f1(y + 12)}`
        : `M${f1(x - 16)} ${f1(y - 8)} L${f1(x - 8)} ${f1(y)} L${f1(x - 16)} ${f1(y + 8)} M${f1(x - 2)} ${f1(y + 9)} L${f1(x + 16)} ${f1(y + 9)}`;
      return strokeP(d, c.dk(0.15), 3);
    }) },
  binario: { g: "tech", n: ["Binario", "Binary"], draw: (c) => {
      let d = "";
      for (let y = 22, i = 0; y < 512; y += 34) for (let x = 14; x < 512; x += 26, i++) {
        if (hash01(i + 201) < 0.25) continue;
        d += hash01(i + 301) < 0.5 ? `M${x} ${y - 9} A5 9 0 1 0 ${x} ${y + 9} A5 9 0 1 0 ${x} ${y - 9} Z ` : `M${x - 4} ${y - 5} L${x} ${y - 9} L${x} ${y + 9} `;
      }
      return strokeP(d, c.dk(0.11), 2.4);
    } },
  red: { g: "tech", n: ["Red", "Network"], draw: (c) => {
      const pts = [];
      jitter(104, 149, (x, y) => { pts.push([x, y]); return ""; });
      let d = "";
      pts.forEach((p, i) => {
        pts.map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])]).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]).slice(0, 2)
          .forEach(([j]) => { d += `M${f1(p[0])} ${f1(p[1])} L${f1(pts[j][0])} ${f1(pts[j][1])} `; });
      });
      return strokeP(d, c.dk(0.1), 2) + pts.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${c.dk(0.16)}"/>`).join("");
    } },
  ventanas: { g: "tech", n: ["Ventanas", "Windows"], draw: (c) => {
      const col = c.dk(0.16), win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c.dk(0.03)}" stroke="${col}" stroke-width="3"/>`
        + strokeP(`M${x} ${y + 20} L${x + w} ${y + 20} M${x + 16} ${y + 40} L${x + w * 0.7} ${y + 40} M${x + 16} ${y + 56} L${x + w * 0.5} ${y + 56}`, col, 3)
        + [0, 1, 2].map((k) => `<circle cx="${x + 12 + k * 11}" cy="${y + 10}" r="3" fill="${col}"/>`).join("");
      return win(26, 36, 150, 100) + win(356, 60, 134, 92) + win(18, 300, 128, 106) + win(374, 286, 120, 100)
        + fillP("M440 218 L440 254 L449 246 L456 262 L463 259 L456 243 L468 243 Z", col);
    } },
};

// Groups as shown in the UI: state key → catalogue.
const CATALOG = {
  face: FACES, ears: EARS, eyes: EYES, brows: BROWS, nose: NOSES, mouth: MOUTHS, lines: LINES, freckles: FRECKLES, blush: BLUSHES,
  dimples: DIMPLES,
  hair: HAIRS, beard: BEARDS, mustache: MUSTACHES, glasses: GLASSES, hat: HATS, extra: EXTRAS, earrings: EARRINGS,
  shirt: SHIRTS, deco: DECOS, stroke: STROKES, texture: TEXTURES,
};
