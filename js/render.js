"use strict";
// ---------- colour helpers ----------
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHex(r, g, b) { return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join(""); }
function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
// amt < 0 darkens towards black, > 0 lightens towards white.
function shade(hex, amt) { return /^#[0-9a-f]{6}$/i.test(hex) ? mix(hex, amt < 0 ? "#000000" : "#ffffff", Math.abs(amt)) : hex; }
const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const pick = (cat, id) => cat[id] || cat[Object.keys(cat)[0]];

// The figure is drawn on a 512 grid and scaled up around (256, 500) so the head fills the frame.
const ZOOM = 1.1;
// A region in drawing coordinates → the same region in the zoomed frame (for thumbnail crops).
function zoomBox(vb) {
  const [x, y, w, h] = vb.split(" ").map(Number);
  const box = [256 + (x - 256) * ZOOM, 500 + (y - 500) * ZOOM, w * ZOOM, h * ZOOM];
  box[0] = Math.max(0, Math.min(512 - box[2], box[0])); // keep the crop inside the canvas
  box[1] = Math.max(0, Math.min(512 - box[3], box[1]));
  return box.map((n) => +n.toFixed(1)).join(" ");
}

// ---------- avatar renderer ----------
// renderAvatar(state, { uid, viewBox, size, transparent, thumb }) → SVG markup string.
// The whole drawing passes through a displacement filter (the hand-drawn wobble); with the pencil
// stroke a faint second copy, displaced differently, sits underneath and peeks out at the edges.
function renderAvatar(st, opt = {}) {
  const uid = (opt.uid || "a") + "-";
  const stroke = pick(STROKES, st.stroke);
  const ink = isHex(st.ink) ? st.ink : stroke.ink;
  const sw = stroke.sw * (0.5 + (st.weight ?? 50) / 100);
  const fillMode = st.fill in FILLS ? st.fill : "color";
  const face = pick(FACES, st.face);
  const defs = [];
  let nid = 0;
  const id = (p) => `${uid}${p}${nid++}`;

  const fillOf = (hex) => {
    if (!isHex(hex)) return hex;
    if (fillMode === "linea") return PAPER;
    if (fillMode === "pastel") return mix(hex, "#ffffff", 0.45);
    return hex;
  };
  const fmt = (n) => +n.toFixed(2);

  const c = {
    ink, sw, w: face.w, chin: face.chin, faceD: face.d, shading: !!st.shading,
    skin: st.skin, hair: st.hairColor, beard: isHex(st.beardColor) ? st.beardColor : st.hairColor,
    eyeColor: st.eyeColor, frameColor: st.glassesColor, hatColor: st.hatColor, earring: st.earringColor, shirt: st.shirtColor, bg: st.bg,
    accent: st.shirtColor, shade,
    // A shape: filled (through the fill mode unless raw) and outlined in ink.
    path(d, fill, o = {}) {
      const f = o.raw ? fill : fillOf(fill);
      const strokeAttr = o.noStroke ? 'stroke="none"' : `stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"`;
      return `<path d="${d}" fill="${f}" ${strokeAttr}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    line(d, o = {}) {
      return `<path d="${d}" fill="none" stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    circle(cx, cy, r, fill, o = {}) { return c.ellipse(cx, cy, r, r, fill, o); },
    ellipse(cx, cy, rx, ry, fill, o = {}) {
      const f = o.raw ? fill : fillOf(fill);
      const strokeAttr = o.noStroke ? ' stroke="none"' : ` stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"`;
      return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${rx}" ry="${ry}" fill="${f}"${strokeAttr}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    // Hair strands, curls: thin lines a shade darker than the fill (ink when there is no colour).
    strands(d, base) { return c.line(d, { sw: 0.55, color: fillMode === "linea" ? ink : shade(fillOf(base || c.hair), -0.35) }); },
    curl(x, y, r) { return c.strands(`M${fmt(x - r)} ${fmt(y)} C${fmt(x - r)} ${fmt(y - r)} ${fmt(x + r)} ${fmt(y - r)} ${fmt(x + r * 0.6)} ${fmt(y + r * 0.3)}`); },
    // Glasses frames: a wide coloured line inside a slightly wider ink line.
    frame(d, k = 1) {
      return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${fmt(sw * k + 3.2)}"/><path d="${d}" fill="none" stroke="${fillOf(c.frameColor)}" stroke-width="${fmt(sw * k + 0.4)}"/>`;
    },
    mirror(m) { return m ? `<g transform="matrix(-1 0 0 1 512 0)">${m}</g>` : ""; },
    clip(d) { const i = id("c"); defs.push(`<clipPath id="${i}"><path d="${d}"/></clipPath>`); return `url(#${i})`; },
    hatch(color) {
      const i = id("h");
      defs.push(`<pattern id="${i}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0 L0 7" stroke="${color}" stroke-width="${fmt(Math.max(1.2, sw * 0.45))}"/></pattern>`);
      return `url(#${i})`;
    },
    dots(color) {
      const i = id("d");
      defs.push(`<pattern id="${i}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="${color}"/><circle cx="6.5" cy="6.5" r="1.1" fill="${color}"/></pattern>`);
      return `url(#${i})`;
    },
  };
  c.browColor = shade(st.hairColor, -0.25);
  c.browInk = fillMode === "linea" ? ink : shade(st.hairColor, -0.45);
  c.freckleColor = fillMode === "linea" ? ink : shade(st.skin, -0.38);

  const sym = (part) => part.left ? part.left(c) + c.mirror((part.right || part.left)(c)) : "";

  // ---- art, back to front ----
  const hair = pick(HAIRS, st.hair), hat = pick(HATS, st.hat), shirt = pick(SHIRTS, st.shirt);
  let hairMask = "";
  if (hat.mask) {
    const [x0, x1, y] = hat.mask, i = id("m");
    defs.push(`<mask id="${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><path d="M${x0} -20 L${x1} -20 L${x1} ${y} L${x0} ${y} Z" fill="#000"/></mask>`);
    hairMask = ` mask="url(#${i})"`;
  }
  const masked = (m) => m ? (hairMask ? `<g${hairMask}>${m}</g>` : m) : "";

  let art = "";
  if (shirt.back) art += shirt.back(c);
  if (hair.back) art += masked(hair.back(c));
  else if (hair.front && !hair.noSkull) art += masked(c.ellipse(256, 182, 104, 88, c.hair, { noStroke: true }));
  art += EARS(c);
  art += NECK(c);
  art += shirt.draw(c);
  art += c.path(face.d, c.skin);
  art += pick(FRECKLES, st.freckles).draw(c);
  art += sym(pick(BLUSHES, st.blush));
  art += pick(BEARDS, st.beard).draw(c);
  art += pick(MOUTHS, st.mouth).draw(c);
  art += pick(MUSTACHES, st.mustache).draw(c);
  art += pick(NOSES, st.nose).draw(c);
  art += sym(pick(EYES, st.eyes));
  art += sym(pick(BROWS, st.brows));
  art += sym(pick(EARRINGS, st.earrings));
  if (hair.front) art += masked(hair.front(c));
  const glasses = pick(GLASSES, st.glasses);
  if (glasses.lens) art += drawGlasses(c, glasses);
  if (hat.draw) art += hat.draw(c);

  // ---- filters ----
  const seed = Math.abs(Math.round(+st.seed || 0)) % 997;
  const rough = stroke.rough * ((st.wobble ?? 50) / 50);
  const fBox = 'filterUnits="userSpaceOnUse" x="-20" y="-20" width="552" height="552"';
  const fr = id("r"), fg = id("g"), fp = id("p");
  if (rough > 0.05) {
    defs.push(`<filter id="${fr}" ${fBox}><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${fmt(rough)}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  }
  const ghost = stroke.ghost && !opt.thumb;
  if (ghost) {
    defs.push(`<filter id="${fg}" ${fBox}><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="${seed + 41}"/><feDisplacementMap in="SourceGraphic" scale="${fmt(rough * 1.6 + 3)}" xChannelSelector="G" yChannelSelector="R"/></filter>`);
  }
  const paper = st.paper && !opt.thumb;
  if (paper) {
    defs.push(`<filter id="${fp}" filterUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${seed + 7}"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.17  0 0 0 0 0.12  0 0 0 0.34 -0.12"/></filter>`);
  }

  // ---- frame shape ----
  const shapeD = st.shape === "circulo" ? "M256 0 C397 0 512 115 512 256 C512 397 397 512 256 512 C115 512 0 397 0 256 C0 115 115 0 256 0 Z"
    : st.shape === "redondeado" ? "M72 0 L440 0 Q512 0 512 72 L512 440 Q512 512 440 512 L72 512 Q0 512 0 440 L0 72 Q0 0 72 0 Z" : "";
  let clipAttr = "";
  if (shapeD) { const i = id("s"); defs.push(`<clipPath id="${i}"><path d="${shapeD}"/></clipPath>`); clipAttr = ` clip-path="url(#${i})"`; }

  let bg = "";
  if (!opt.transparent) {
    bg = `<rect width="512" height="512" fill="${st.bg}"/>` + pick(DECOS, st.deco).draw(c);
  }
  const roughAttr = rough > 0.05 ? ` filter="url(#${fr})"` : "";
  const body = `<g stroke-linecap="round" stroke-linejoin="round">`
    + (ghost ? `<g filter="url(#${fg})" opacity="0.32">${art}</g>` : "")
    + `<g${roughAttr}>${art}</g></g>`;
  const zoomed = `<g transform="matrix(${ZOOM} 0 0 ${ZOOM} ${fmt(256 * (1 - ZOOM))} ${fmt(500 * (1 - ZOOM))})">${body}</g>`;
  const texture = paper ? `<rect width="512" height="512" filter="url(#${fp})"/>` : "";

  const vb = opt.viewBox || "0 0 512 512";
  const size = opt.size ? ` width="${opt.size}" height="${opt.size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" class="av" viewBox="${vb}"${size} fill="#000" stroke="none"><defs>${defs.join("")}</defs><g${clipAttr}>${bg}${zoomed}${texture}</g></svg>`;
}
