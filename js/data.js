"use strict";
// ---------- ink & paper ----------
// The avatar is black-and-white line art: skin and face stay unfilled (paper), and the "detail" parts
// (hair, beard, hats, clothes) take an ink tone instead of a colour.
const PAPER = "#FFFFFF";
const INKS = ["#1A1A1A", "#4A4A52", "#5B3A29", "#22336B"];
const BGS = ["#FFFFFF", "#F4F1EA", "#F6E7CB", "#FFE7A3", "#FFC9B0", "#F9D9D0", "#F7D6E0", "#E5DAF5", "#C9C3F0", "#D6E4F7",
  "#B9D7F5", "#D3EEF0", "#D8F0DC", "#BFE3C6", "#EEF2C9", "#E3DED4", "#2B3A55", "#1A1A1A"];
// How visible the background pattern is (multiplies how far it darkens the background).
// k: how far "auto" darkens the background · mix: how far a chosen pattern colour shows over it.
const DECO_STRENGTH = {
  suave: { n: ["Suave", "Soft"], k: 1, mix: 0.45 },
  media: { n: ["Media", "Medium"], k: 1.8, mix: 0.75 },
  fuerte: { n: ["Fuerte", "Strong"], k: 2.8, mix: 1 },
};
// Pattern / blob colours ("" = automatic: the background a touch darker).
const DECO_COLORS = ["#FFFFFF", "#1A1A1A", "#F6C453", "#F28C6B", "#F2A7C3", "#B8A4F0", "#7FB3F0", "#7DD3C0", "#9BD48A", "#C9BFA8"];
const TONES = {
  negro: { n: ["Negro", "Black"] },
  rayado: { n: ["Rayado", "Hatched"] },
  puntos: { n: ["Punteado", "Dotted"] },
  blanco: { n: ["Blanco", "White"] },
};

// ---------- drawing styles ----------
// sw: line width · rough: wobble (displacement; under 1.2 it isn't drawn) · freq: how tight the wobble is
// · ghost: opacity of a second, differently-wobbled pass under the drawing · grain: [k, b] paper-white
// specks over the ink (speck alpha = k·noise + b), grainFreq their size (two numbers = streaks).
// "limpio" is the house style (bold, even, no filter).
const STROKES = {
  limpio: { n: ["Limpio", "Clean"], sw: 4.2, rough: 0.9 },
  plumilla: { n: ["Plumilla", "Fine pen"], sw: 2.3, rough: 1.4, freq: 0.05 },
  marcador: { n: ["Marcador", "Marker"], sw: 6, rough: 1.6, freq: 0.018 },
  tinta: { n: ["Tinta", "Ink"], sw: 3.4, rough: 1.8 },
  pincel: { n: ["Pincel seco", "Dry brush"], sw: 5, rough: 2.4, freq: 0.022, grain: [1.5, -0.72], grainFreq: "0.25 0.03" },
  lapiz: { n: ["Lápiz", "Pencil"], sw: 2.4, rough: 1.6, grain: [1.6, -0.7], grainFreq: 0.6 },
  crayon: { n: ["Crayón", "Crayon"], sw: 4.6, rough: 2.2, grain: [1.6, -0.55], grainFreq: 0.35 },
  boceto: { n: ["Boceto", "Sketch"], sw: 2.6, rough: 3.2, ghost: 0.3 },
  rapido: { n: ["Trazo rápido", "Quick sketch"], sw: 3, rough: 2.4, ghost: 0.6, freq: 0.045 },
};
// Paper textures over the whole picture (drawn by TEXTURE_FX in render.js; none with a transparent background).
const TEXTURES = {
  ninguno: { n: ["Sin textura", "None"] },
  grano: { n: ["Grano", "Grain"] },
  kraft: { n: ["Kraft", "Kraft"] },
  acuarela: { n: ["Acuarela", "Watercolour"] },
  arrugado: { n: ["Arrugado", "Crumpled"] },
  viejo: { n: ["Papel viejo", "Old paper"] },
  periodico: { n: ["Periódico", "Newsprint"] },
  lienzo: { n: ["Lienzo", "Canvas"] },
};
const SHAPES = {
  cuadrado: { n: ["Cuadrado", "Square"] },
  redondeado: { n: ["Redondeado", "Rounded"] },
  circulo: { n: ["Círculo", "Circle"] },
};
const GAZES = {
  centro: { n: ["Al frente", "Ahead"], x: 0, y: 0 },
  izquierda: { n: ["Izquierda", "Left"], x: -4, y: 0 },
  derecha: { n: ["Derecha", "Right"], x: 4, y: 0 },
  arriba: { n: ["Arriba", "Up"], x: 0, y: -3 },
  abajo: { n: ["Abajo", "Down"], x: 0, y: 3 },
};
// Proportions that make each face its own: [min, max, default, random spread].
const TRAITS = {
  tilt: [-8, 8, 0, 5], eyeGap: [-10, 12, 0, 6], eyeSize: [80, 130, 100, 14],
  featY: [-10, 10, 0, 6], noseSize: [80, 140, 100, 18], mouthW: [80, 130, 100, 14],
  faceW: [90, 110, 100, 5], faceH: [94, 108, 100, 4],
};
// Avatar size in the frame (%): smaller leaves more margin around the bust.
const ZOOM_RANGE = [70, 130];
const EXPORT_SIZES = [512, 1024, 2048];
// Pixel-art sizes (js/pixel.js). k: line width in pixels before thinning · ss: supersampling · solid: ink
// share that makes a pixel solid ink · t: share that makes it a line (thinned to 1 px; t > solid = no
// thinning, so 256 keeps 2-pixel lines) · tl: light share that makes a light line inside ink.
const PIXEL_RES = {
  64: { n: ["Retro 16 bits", "Retro 16-bit"], N: 64, ss: 16, k: 1, solid: 0.8, t: 0.3, tl: 0.3 },
  128: { n: ["128 px", "128 px"], N: 128, ss: 8, k: 1.4, solid: 0.8, t: 0.3, tl: 0.3 },
  256: { n: ["256 px", "256 px"], N: 256, ss: 4, k: 2.2, solid: 0.8, t: 0.99, tl: 0.3 },
};

// ---------- design state ----------
// Everything that defines an avatar (shared by favourites, recents and links).
const DEFAULT_AVATAR = {
  face: "ovalada", ears: "normales", eyes: "puntos", gaze: "derecha", brows: "esceptica", nose: "recta", mouth: "picara",
  lines: "ninguna", freckles: "pocas", blush: "ninguno", dimples: "ninguno",
  noseFlip: false, mouthFlip: false,
  tilt: 3, eyeGap: 2, eyeSize: 100, featY: 0, noseSize: 108, mouthW: 100, faceW: 100, faceH: 100,
  hair: "despeinado", hairVar: 0, hairTone: "negro", beard: "ninguna", mustache: "ninguno", beardTone: "",
  glasses: "redondos", hat: "ninguno", hatTone: "negro", extra: "ninguno", earrings: "ninguno",
  shirt: "rayas", shirtTone: "blanco",
  stroke: "limpio", ink: "#1A1A1A", wobble: 50, weight: 50, shading: false,
  shape: "redondeado", zoom: 110, bg: "#FFFFFF", deco: "ninguno", decoStrength: "suave", decoColor: "", texture: "ninguno", seed: 3,
  pixel: false, pixelRes: 128,
};
const DESIGN_KEYS = Object.keys(DEFAULT_AVATAR);

// Colour fields (background and line only): key → swatches; the native picker allows any other.
const COLOR_FIELDS = { bg: BGS, ink: INKS, decoColor: DECO_COLORS };
// Ink tone fields. beardTone "" = same as the hair.
const TONE_FIELDS = ["hairTone", "beardTone", "hatTone", "shirtTone"];

// Crops (viewBox, drawing coordinates before zoom) for the option thumbnails of each group.
const CROPS = {
  face: "86 70 340 320", hair: "56 46 400 400", hairVar: "56 46 400 400", hat: "56 46 400 290", eyes: "184 196 144 72", brows: "184 182 144 72",
  nose: "216 228 80 64", mouth: "212 272 88 64", lines: "160 160 192 192", freckles: "180 236 152 76", blush: "180 236 152 76",
  beard: "146 226 220 220", mustache: "212 262 88 64", glasses: "150 186 212 106", earrings: "96 196 320 134",
  stroke: "130 96 252 210", extra: "56 46 400 400", ears: "96 172 320 134", dimples: "180 236 152 90", shirt: "56 290 400 222", deco: "0 0 512 512",
};

// Groups that a lock can freeze for Surprise me / Vary, and the state keys each covers.
const LOCKS = {
  face: ["face"], ears: ["ears"], eyes: ["eyes"], gaze: ["gaze"], brows: ["brows"], nose: ["nose", "noseFlip"], mouth: ["mouth", "mouthFlip"], lines: ["lines"],
  freckles: ["freckles"], blush: ["blush"], dimples: ["dimples"], traits: Object.keys(TRAITS),
  hair: ["hair", "hairVar"], hairTone: ["hairTone"], beard: ["beard"], mustache: ["mustache"], beardTone: ["beardTone"],
  glasses: ["glasses"], hat: ["hat"], hatTone: ["hatTone"], extra: ["extra"], earrings: ["earrings"],
  shirt: ["shirt"], shirtTone: ["shirtTone"], bg: ["bg", "deco", "decoStrength", "decoColor"],
};
