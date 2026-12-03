"use strict";
// ---------- palettes ----------
const SKINS = ["#FCE6D4", "#F6D2B4", "#EDB98F", "#D99F72", "#BF8052", "#9A6140", "#74462C", "#4E2F1E"];
const HAIR_NATURAL = ["#1F1A17", "#3B2A20", "#6B4428", "#8E5A34", "#B5652F", "#D9A35B", "#EBD39A", "#F1EAD8", "#9E9A94", "#E9E6E0"];
const HAIR_FUN = ["#F28DB2", "#7DB4E6", "#A68BE0", "#79C9A4", "#E8524A"];
const HAIR_COLORS = HAIR_NATURAL.concat(HAIR_FUN);
const EYE_COLORS = ["#5A3A22", "#8A6234", "#6E8B3D", "#3E7CB1", "#7A8A99", "#2A2622"];
const CLOTH = ["#E4572E", "#F3A712", "#F2D06B", "#76B041", "#2E8B57", "#17BEBB", "#3A86FF", "#2B4C9B", "#8338EC", "#C05299",
  "#FF8FAB", "#F4F1EA", "#9AA0A6", "#3D3D45", "#1E1E24", "#8B5E3C"];
const FRAMES = ["#1E1E24", "#6B4428", "#B8860B", "#B9BCC4", "#C0392B", "#2B4C9B", "#E8A0BF", "#2E8B57"];
const METALS = ["#E0B44C", "#C9CCD3", "#D99A7A", "#E8A0BF", "#3A86FF", "#1E1E24"];
const BGS = ["#F6E7CB", "#F9D9D0", "#F7D6E0", "#E5DAF5", "#D6E4F7", "#D3EEF0", "#D8F0DC", "#EEF2C9", "#F4F1EA", "#E3DED4", "#FFFFFF", "#2B2D42"];
const INKS = ["#17151C", "#4A4A52", "#5B3A29", "#22336B", "#7A2E3A"];
const PAPER = "#FBF8F2";

// ---------- drawing styles ----------
// sw: line width · rough: displacement of the wobble · ghost: second offset pass (pencil) · ink: default line colour.
const STROKES = {
  lapiz: { n: ["Lápiz", "Pencil"], sw: 2.6, rough: 3.2, ghost: true, ink: "#3A3A42" },
  tinta: { n: ["Tinta", "Ink"], sw: 3.4, rough: 2, ghost: false, ink: "#17151C" },
  marcador: { n: ["Marcador", "Marker"], sw: 5.6, rough: 1.4, ghost: false, ink: "#211F28" },
};
const FILLS = {
  color: { n: ["Color", "Colour"] },
  pastel: { n: ["Pastel", "Pastel"] },
  linea: { n: ["Solo línea", "Line only"] },
};
const SHAPES = {
  cuadrado: { n: ["Cuadrado", "Square"] },
  redondeado: { n: ["Redondeado", "Rounded"] },
  circulo: { n: ["Círculo", "Circle"] },
};
const EXPORT_SIZES = [512, 1024, 2048];

// ---------- design state ----------
// Everything that defines an avatar (shared by favourites, recents and links).
const DEFAULT_AVATAR = {
  face: "ovalada", skin: "#EDB98F", eyes: "abiertos", eyeColor: "#5A3A22", brows: "natural", nose: "boton", mouth: "sonrisa",
  freckles: "ninguna", blush: "ninguno",
  hair: "corto", hairColor: "#3B2A20", beard: "ninguna", mustache: "ninguno", beardColor: "",
  glasses: "ninguno", glassesColor: "#1E1E24", hat: "ninguno", hatColor: "#E4572E", earrings: "ninguno", earringColor: "#E0B44C",
  shirt: "camiseta", shirtColor: "#3A86FF",
  stroke: "lapiz", fill: "color", ink: "", wobble: 50, weight: 50, shading: true,
  shape: "redondeado", bg: "#F6E7CB", deco: "circulo", paper: true, seed: 3,
};
const DESIGN_KEYS = Object.keys(DEFAULT_AVATAR);

// Colour fields: key → swatch list (the native picker allows any other colour).
const COLOR_FIELDS = {
  skin: SKINS, eyeColor: EYE_COLORS, hairColor: HAIR_COLORS, beardColor: HAIR_COLORS, glassesColor: FRAMES,
  hatColor: CLOTH, earringColor: METALS, shirtColor: CLOTH, bg: BGS, ink: INKS,
};

// Crops (viewBox) for the option thumbnails of each group.
const CROPS = {
  face: "86 70 340 320", hair: "56 46 400 400", hat: "56 46 400 290", eyes: "184 196 144 72", brows: "184 182 144 72",
  nose: "216 228 80 64", mouth: "212 272 88 64", freckles: "180 236 152 76", blush: "180 236 152 76",
  beard: "146 226 220 220", mustache: "212 262 88 64", glasses: "150 186 212 106", earrings: "116 196 280 120",
  shirt: "56 290 400 222", deco: "0 0 512 512",
};

// Groups that a lock can freeze for Surprise me / Vary, and the state keys each covers.
const LOCKS = {
  face: ["face"], skin: ["skin"], eyes: ["eyes"], eyeColor: ["eyeColor"], brows: ["brows"], nose: ["nose"], mouth: ["mouth"],
  freckles: ["freckles"], blush: ["blush"], hair: ["hair"], hairColor: ["hairColor"], beard: ["beard"], mustache: ["mustache"],
  beardColor: ["beardColor"], glasses: ["glasses"], glassesColor: ["glassesColor"], hat: ["hat"], hatColor: ["hatColor"],
  earrings: ["earrings"], earringColor: ["earringColor"], shirt: ["shirt"], shirtColor: ["shirtColor"], bg: ["bg", "deco"],
};
