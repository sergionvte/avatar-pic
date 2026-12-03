"use strict";
// ---------- colour helpers ----------
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHex(r, g, b) { return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join(""); }
function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
// amt < 0 darkens towards black, > 0 lightens towards white.
function shade(hex, amt) { return /^#[0-9a-f]{6}$/i.test(hex) ? mix(hex, amt < 0 ? "#000000" : "#ffffff", Math.abs(amt)) : hex; }
function luma(hex) { const [r, g, b] = hexRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const pick = (cat, id) => cat[id] || cat[Object.keys(cat)[0]];
const clampTrait = (k, v) => { const [lo, hi, def] = TRAITS[k]; v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def; };

// The figure is drawn on a 512 grid and scaled around (256, 512), the bottom edge, so the bust always
// sits on the bottom of the frame. ZOOM is the default (and the thumbnails'); st.zoom changes it.
const ZOOM = 1.1, ZOOM_Y = 512;
// A region in drawing coordinates → the same region in the zoomed frame (for thumbnail crops).
function zoomBox(vb) {
  const [x, y, w, h] = vb.split(" ").map(Number);
  const box = [256 + (x - 256) * ZOOM, ZOOM_Y + (y - ZOOM_Y) * ZOOM, w * ZOOM, h * ZOOM];
  box[0] = Math.max(0, Math.min(512 - box[2], box[0])); // keep the crop inside the canvas
  box[1] = Math.max(0, Math.min(512 - box[3], box[1]));
  return box.map((n) => +n.toFixed(1)).join(" ");
}

// Scale every coordinate pair of a path around (cx, cy) (face width / length traits).
function scalePath(d, fx, fy, cx, cy) {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(cx + (x - cx) * fx).toFixed(1)} ${+(cy + (y - cy) * fy).toFixed(1)}`);
}

// Glasses: ink frames (one thick line), clear or dark lenses. Each lens follows its eye (spacing,
// size, height); the bridge stretches to keep joining them and the arms reach the ears.
function drawGlasses(c, g, T) {
  const lensT = `translate(${-T.gap} ${T.fy}) translate(216 236) scale(${T.gs}) translate(-216 -236)`;
  const lens = () => {
    let m = g.dark ? c.path(g.lens, c.ink, { noStroke: true }) + c.line("M200 226 L210 220 M198 236 L216 222", { sw: 0.7, color: PAPER })
      : c.line("M202 224 L209 219", { sw: 0.5, opacity: 0.6 });
    if (g.top) m += c.line(g.lens, { sw: 0.8 }) + c.frame(g.top, 1.2);
    else m += c.frame(g.lens, g.k || 1);
    return `<g transform="${lensT}">${m}</g>`;
  };
  // One piece across both eyes (shield): follows the eye height only.
  if (g.wide) {
    const arm = c.line(`M${g.arm} 226 L${256 - c.w + 2} 224`, { sw: 1.3 });
    return `<g transform="translate(0 ${T.fy})">${arm}${c.mirror(arm)}${c.path(g.lens, c.ink, { sw: 0.8 })}`
      + `${c.line("M196 228 L212 220 M200 240 L224 222", { sw: 0.7, color: PAPER })}</g>`;
  }
  const armX = 216 - T.gap + (g.arm - 216) * T.gs;
  const arm = g.arm ? c.line(`M${armX.toFixed(1)} ${((g.armY || 228) + T.fy).toFixed(1)} L${256 - c.w + 2} 224`, { sw: 1.3 }) : "";
  if (g.single) return lens() + c.line(`M${(216 - T.gap).toFixed(1)} ${(236 + T.fy + 23 * T.gs).toFixed(1)} C200 300 214 330 232 350`, { sw: 0.5, dash: "2 4" });
  // half-gap between the lenses' inner edges, before (h) and after the eye traits
  const h2 = g.h + T.gap - (T.gs - 1) * (40 - g.h);
  const bridge = `<g transform="translate(0 ${T.fy}) translate(256 0) scale(${(h2 / g.h).toFixed(3)} 1) translate(-256 0)">${c.frame(g.bridge, 0.8)}</g>`;
  return arm + c.mirror(arm) + lens() + c.mirror(lens()) + bridge;
}

// Paper textures: id → (id prefix, seed) → [defs, layer drawn over the picture]. Tints use multiply.
const FULL = 'filterUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"';
const MUL = 'style="mix-blend-mode:multiply"';
const grainFx = (i, s, a = 0.3) => [`<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${s}"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.17  0 0 0 0 0.12  0 0 0 ${a} -0.12"/></filter>`,
  `<rect width="512" height="512" filter="url(#${i})"/>`];
const tint = (col, op) => `<rect width="512" height="512" fill="${col}" opacity="${op}" ${MUL}/>`;
const TEXTURE_FX = {
  grano: grainFx,
  kraft: (i, s) => {
    const [gd, gl] = grainFx(i + "g", s, 0.4);
    return [gd + `<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.012 0.42" numOctaves="2" seed="${s + 3}"/><feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.3  0 0 0 0 0.16  1.6 0 0 0 -0.82"/></filter>`,
      tint("#C49A5A", 0.3) + `<rect width="512" height="512" filter="url(#${i})" opacity="0.7"/>` + gl];
  },
  acuarela: (i, s) => {
    const [gd, gl] = grainFx(i + "g", s, 0.25);
    return [gd + `<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="4" seed="${s + 5}"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.5  1.6 0 0 0 -0.62"/></filter>`,
      `<rect width="512" height="512" filter="url(#${i})" opacity="0.55" ${MUL}/>` + gl];
  },
  arrugado: (i, s) => [`<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="4" seed="${s + 9}"/><feDiffuseLighting surfaceScale="5.5" lighting-color="#fff"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting><feComponentTransfer><feFuncR type="linear" slope="0.75" intercept="0.4"/><feFuncG type="linear" slope="0.75" intercept="0.4"/><feFuncB type="linear" slope="0.75" intercept="0.4"/></feComponentTransfer></filter>`,
    `<rect width="512" height="512" filter="url(#${i})" ${MUL}/>`],
  viejo: (i, s) => {
    const [gd, gl] = grainFx(i + "g", s, 0.35);
    return [gd + `<radialGradient id="${i}v" cx="50%" cy="46%" r="72%"><stop offset="55%" stop-color="#5A3A12" stop-opacity="0"/><stop offset="100%" stop-color="#5A3A12" stop-opacity="0.5"/></radialGradient>`
      + `<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="${s + 11}"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.1  4 0 0 0 -2.3"/></filter>`,
      tint("#E8D2A2", 0.5) + `<rect width="512" height="512" filter="url(#${i})" opacity="0.35" ${MUL}/>` + `<rect width="512" height="512" fill="url(#${i}v)" ${MUL}/>` + gl];
  },
  periodico: (i, s) => {
    const [gd, gl] = grainFx(i + "g", s, 0.3);
    return [gd + `<pattern id="${i}" width="3.5" height="3.5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.75" cy="1.75" r="0.75" fill="#000"/></pattern>`,
      tint("#E9E1CB", 0.55) + `<rect width="512" height="512" fill="url(#${i})" opacity="0.2"/>` + gl];
  },
  lienzo: (i, s) => [`<filter id="${i}" ${FULL}><feTurbulence type="fractalNoise" baseFrequency="0.55 0.02" numOctaves="2" seed="${s + 17}" result="a"/><feTurbulence type="fractalNoise" baseFrequency="0.02 0.55" numOctaves="2" seed="${s + 19}" result="b"/><feComposite in="a" in2="b" operator="arithmetic" k2="0.5" k3="0.5"/><feColorMatrix values="0 0 0 0 0.28  0 0 0 0 0.25  0 0 0 0 0.2  0.9 0 0 0 -0.36"/></filter>`,
    tint("#EFE8DA", 0.5) + `<rect width="512" height="512" filter="url(#${i})"/>`],
};

// ---------- avatar renderer ----------
// renderAvatar(state, { uid, viewBox, size, transparent, thumb }) → SVG markup string.
// The whole drawing passes through a displacement filter (the hand-drawn wobble); with the sketch
// stroke a faint second copy, displaced differently, sits underneath and peeks out at the edges.
function renderAvatar(st, opt = {}) {
  const uid = (opt.uid || "a") + "-";
  const stroke = pick(STROKES, st.stroke);
  const ink = isHex(st.ink) ? st.ink : INKS[0];
  const sw = stroke.sw * (0.5 + (st.weight ?? 50) / 100);
  const face = pick(FACES, st.face);
  const defs = [];
  let nid = 0;
  const id = (p) => `${uid}${p}${nid++}`;
  const fmt = (n) => +(+n).toFixed(2);
  const tr = {};
  for (const k in TRAITS) tr[k] = clampTrait(k, st[k]);
  const gaze = pick(GAZES, st.gaze);
  // Face width / length: the outline is scaled around the eye line; ears, beards and earrings follow.
  const fsx = tr.faceW / 100, fsy = tr.faceH / 100;
  const faceD = fsx === 1 && fsy === 1 ? face.d : scalePath(face.d, fsx, fsy, 256, 236);

  // Ink tones (memoised so every part shares one pattern per tone).
  const tones = {};
  const tone = (name) => {
    if (!(name in TONES)) name = "negro";
    if (tones[name]) return tones[name];
    let v;
    if (name === "negro") v = ink;
    else if (name === "blanco") v = PAPER;
    else {
      const i = id("t");
      v = `url(#${i})`;
      defs.push(name === "rayado"
        ? `<pattern id="${i}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${PAPER}"/><path d="M0 0 L0 6" stroke="${ink}" stroke-width="2"/></pattern>`
        : `<pattern id="${i}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${PAPER}"/><circle cx="1.8" cy="1.8" r="1.25" fill="${ink}"/><circle cx="5.3" cy="5.3" r="1.25" fill="${ink}"/></pattern>`);
    }
    return (tones[name] = v);
  };
  const contrast = (name) => (name === "negro" || !(name in TONES) ? PAPER : ink);
  const hairTone = st.hairTone in TONES ? st.hairTone : "negro";
  const beardTone = st.beardTone in TONES ? st.beardTone : hairTone;
  const hatTone = st.hatTone in TONES ? st.hatTone : "negro";
  const shirtTone = st.shirtTone in TONES ? st.shirtTone : "blanco";
  const bandTone = hatTone === "negro" ? "blanco" : "negro";

  const c = {
    ink, sw, w: face.w * fsx, chin: 236 + (face.chin - 236) * fsy, faceD, shading: !!st.shading, bg: st.bg,
    skin: PAPER, gx: gaze.x, gy: gaze.y,
    hair: tone(hairTone), hairLine: contrast(hairTone), brow: hairTone === "blanco" ? PAPER : ink,
    beard: tone(beardTone), beardLine: contrast(beardTone),
    hat: tone(hatTone), hatLine: contrast(hatTone), hatBand: tone(bandTone), hatLine2: contrast(bandTone),
    shirt: tone(shirtTone), shirtLine: contrast(shirtTone), shirtStripe: contrast(shirtTone),
    // background decorations: a touch darker than the background (lighter on dark backgrounds)
    shade: (hex, amt) => shade(hex, isHex(hex) && luma(hex) < 0.35 ? -amt * 2 : amt),
    // pattern colour: the background darker by amt × the chosen strength
    // or, with a chosen pattern colour, that colour blended over the background by the strength
    dk: (amt) => {
      const ds = DECO_STRENGTH[st.decoStrength] || DECO_STRENGTH.suave;
      return isHex(st.decoColor) && isHex(st.bg) ? mix(st.bg, st.decoColor, ds.mix) : c.shade(st.bg, -Math.min(0.6, amt * ds.k));
    },
    // A shape filled with `fill` (a colour, "none" or a pattern url) and outlined in ink.
    path(d, fill, o = {}) {
      const strokeAttr = o.noStroke ? 'stroke="none"' : `stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"`;
      return `<path d="${d}" fill="${fill}" ${strokeAttr}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    line(d, o = {}) {
      return `<path d="${d}" fill="none" stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    circle(cx, cy, r, fill, o = {}) { return c.ellipse(cx, cy, r, r, fill, o); },
    ellipse(cx, cy, rx, ry, fill, o = {}) {
      const strokeAttr = o.noStroke ? ' stroke="none"' : ` stroke="${o.color || ink}" stroke-width="${fmt(sw * (o.sw || 1))}"`;
      return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${fill}"${strokeAttr}${o.opacity != null ? ` opacity="${o.opacity}"` : ""}/>`;
    },
    // Hair strands and curls: thin lines in the contrasting colour (white over black hair).
    strands(d, color) { return c.line(d, { sw: 0.55, color: color || c.hairLine }); },
    curl(x, y, r, color) { return c.strands(`M${fmt(x - r)} ${fmt(y)} C${fmt(x - r)} ${fmt(y - r)} ${fmt(x + r)} ${fmt(y - r)} ${fmt(x + r * 0.6)} ${fmt(y + r * 0.3)}`, color); },
    // A thick outlined stroke (locs, headphone band): an ink line with a narrower fill line inside.
    tube(d, w, fill) {
      return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${fmt(w + sw * 1.6)}"/><path d="${d}" fill="none" stroke="${fill || c.hair}" stroke-width="${fmt(w)}"/>`;
    },
    // Glasses frame: a single thick ink line.
    frame(d, k = 1) { return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${fmt(sw * k + 1.4)}"/>`; },
    mirror(m) { return m ? `<g transform="matrix(-1 0 0 1 512 0)">${m}</g>` : ""; },
    clip(d) { const i = id("c"); defs.push(`<clipPath id="${i}"><path d="${d}"/></clipPath>`); return `url(#${i})`; },
    // Transparent ink hatching / stippling (shadows, blush, stubble). k scales the spacing.
    hatch(k = 1) {
      const i = id("h"), s = fmt(6 * k);
      defs.push(`<pattern id="${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0 L0 ${s}" stroke="${ink}" stroke-width="${fmt(Math.max(0.9, sw * 0.4))}"/></pattern>`);
      return `url(#${i})`;
    },
    dots(k = 1) {
      const i = id("d"), s = fmt(8 * k);
      defs.push(`<pattern id="${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><circle cx="${fmt(s * 0.22)}" cy="${fmt(s * 0.22)}" r="1.15" fill="${ink}"/><circle cx="${fmt(s * 0.72)}" cy="${fmt(s * 0.72)}" r="1" fill="${ink}"/></pattern>`);
      return `url(#${i})`;
    },
  };

  // ---- feature placement (the traits) ----
  const gap = tr.eyeGap, fy = tr.featY, es = tr.eyeSize / 100, ns = tr.noseSize / 100, mw = tr.mouthW / 100;
  const eyeT = `translate(${-gap} ${fy}) translate(216 236) scale(${es}) translate(-216 -236)`;
  const browT = `translate(${-gap} ${fmt(fy - (es - 1) * 14)})`;
  const MIRROR = "matrix(-1 0 0 1 512 0) "; // reflected across the face's centre line
  const noseT = `${st.noseFlip ? MIRROR : ""}translate(0 ${fmt(fy * 0.7)}) translate(256 262) scale(${ns}) translate(-256 -262)`;
  const mouthT = `translate(0 ${fmt(fy * 0.5)}) translate(256 300) scale(${mw} 1) translate(-256 -300)`;
  const mouthFT = (st.mouthFlip ? MIRROR : "") + mouthT; // the mouth itself (and what it holds), not the moustache
  const cheekT = `translate(0 ${fmt(fy * 0.7)})`;
  const g = (t, m) => (m ? `<g transform="${t}">${m}</g>` : "");
  // Symmetric part: left drawn, right mirrored. Each side gets the same transform; gaze is flipped
  // for the mirrored side so both pupils look the same way.
  const sym = (part, t = "") => {
    if (!part.left) return part.draw ? g(t, part.draw(c)) : "";
    const L = part.left(c);
    c.gx = -gaze.x;
    const R = (part.right || part.left)(c);
    c.gx = gaze.x;
    return (t ? g(t, L) + c.mirror(g(t, R)) : L + c.mirror(R));
  };

  // ---- art, back to front ----
  const hair = pick(HAIRS, st.hair), hat = pick(HATS, st.hat), shirt = pick(SHIRTS, st.shirt);
  const extra = pick(EXTRAS, st.extra), lines = pick(LINES, st.lines);
  let hairMask = "";
  if (hat.mask) {
    const [x0, x1, y] = hat.mask, i = id("m");
    defs.push(`<mask id="${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><path d="M${x0} -20 L${x1} -20 L${x1} ${y} L${x0} ${y} Z" fill="#000"/></mask>`);
    hairMask = ` mask="url(#${i})"`;
  }
  const masked = (m) => m ? (hairMask ? `<g${hairMask}>${m}</g>` : m) : "";

  let headBack = "";
  // Hair variant: c.hv for the drawing, plus an optional mirror / transform per layer.
  const hvs = hair.vars || [];
  c.hv = Math.max(0, Math.min(hvs.length - 1, Math.round(+st.hairVar || 0)));
  const hv = hvs[c.hv] || {};
  const hwrap = (m, t) => { if (!m) return ""; if (hv.mirror) m = c.mirror(m); return t ? g(t, m) : m; };
  const hb = hair.back ? hwrap(hair.back(c), hv.tb) : "";
  if ((!hb || hair.skullToo) && hair.front && !hair.noSkull) headBack += masked(c.ellipse(256, 182, 104, 88, c.hair, { noStroke: true }));
  if (hb) headBack += hair.bigBack ? hb : masked(hb);
  const ears = pick(EARS, st.ears);
  [c.lx, c.ly] = earLobe(c, ears);
  headBack += drawEar(c, ears);

  let head = c.path(faceD, c.skin);
  head += g(cheekT, pick(FRECKLES, st.freckles).draw(c));
  head += sym(pick(BLUSHES, st.blush), cheekT);
  const beard = pick(BEARDS, st.beard);
  head += beard.draw(c);
  if (beard.mouthHole) head += g(mouthT, c.path("M228 298 Q256 286 284 298 Q286 316 256 320 Q226 316 228 298 Z", c.skin, { noStroke: true }));
  head += sym(lines, lines.eyes ? eyeT : lines.left ? mouthT : cheekT);
  const dimples = pick(DIMPLES, st.dimples);
  head += sym(dimples, dimples.cheek ? cheekT : mouthT);
  head += g(mouthFT, pick(MOUTHS, st.mouth).draw(c));
  head += g(mouthT, pick(MUSTACHES, st.mustache).draw(c));
  head += g(noseT, pick(NOSES, st.nose).draw(c));
  head += sym(pick(EYES, st.eyes), eyeT);
  head += sym(pick(BROWS, st.brows), browT);
  head += sym(pick(EARRINGS, st.earrings));
  if (hair.front) head += masked(hwrap(hair.front(c), hv.t));
  const glasses = pick(GLASSES, st.glasses);
  if (glasses.lens) head += drawGlasses(c, glasses, { gap, fy, gs: 1 + (es - 1) * 0.5 });
  if (hat.mask && hat.mask[1] - hat.mask[0] > 180 && !["calvo", "rapado"].includes(st.hair)) head += hatSideburns(c, hat.mask[2] - 4);
  if (hat.draw) head += hat.draw(c);
  if (extra.draw && !extra.body) head += extra.t === "mouth" ? g(mouthFT, extra.draw(c)) : extra.t === "nose" ? g(noseT, extra.draw(c)) : extra.draw(c);

  const tilt = fmt(tr.tilt);
  const turn = (m) => (tilt ? `<g transform="rotate(${tilt} 256 330)">${m}</g>` : m);
  let art = "";
  const low = (m) => `<g transform="translate(0 ${BODY_DY})">${m}</g>`;
  if (shirt.back) art += low(shirt.back(c));
  art += turn(headBack);
  art += NECK(c, shirt);
  art += low(shirt.draw(c));
  if (extra.draw && extra.body) art += low(extra.draw(c));
  art += turn(head);

  // ---- filters ----
  const seed = Math.abs(Math.round(+st.seed || 0)) % 997;
  // Filters are the costliest part to paint (worst on phones): thumbnails skip them, except the stroke
  // and texture pickers (opt.fx). A wobble under ~1.2 units can't be seen, so it isn't drawn.
  const fx = !opt.thumb || !!opt.fx;
  const rough = fx ? stroke.rough * ((st.wobble ?? 50) / 50) : 0;
  const fBox = 'filterUnits="userSpaceOnUse" x="-20" y="-20" width="552" height="552"';
  const fr = id("r"), fg = id("g"), fp = id("p");
  // Stroke filter chain: wobble → grain (paper specks over the ink).
  let chain = "", last = "SourceGraphic";
  if (rough > 1.2) { chain += `<feTurbulence type="fractalNoise" baseFrequency="${stroke.freq || 0.035}" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${fmt(rough)}" xChannelSelector="R" yChannelSelector="G" result="w"/>`; last = "w"; }
  if (fx && stroke.grain) {
    const [k, b] = stroke.grain;
    // paper-white specks laid only over what's drawn (atop): ink breaks up, white fills stay white
    chain += `<feTurbulence type="fractalNoise" baseFrequency="${stroke.grainFreq || 0.8}" numOctaves="2" seed="${seed + 13}" result="gn"/><feColorMatrix in="gn" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${k} 0 0 0 ${b}" result="gm"/><feComposite in="gm" in2="${last}" operator="atop"/>`;
  }
  if (chain) defs.push(`<filter id="${fr}" ${fBox} color-interpolation-filters="sRGB">${chain}</filter>`);
  const ghost = fx && stroke.ghost;
  if (ghost) {
    defs.push(`<filter id="${fg}" ${fBox}><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="${seed + 41}"/><feDisplacementMap in="SourceGraphic" scale="${fmt(rough * 1.6 + 3)}" xChannelSelector="G" yChannelSelector="R"/></filter>`);
  }
  const texFx = fx && !opt.transparent && TEXTURE_FX[st.texture];
  let texture = "";
  if (texFx) { const [d, layer] = texFx(fp, seed + 7); defs.push(d); texture = layer; }

  // ---- frame shape ----
  const shapeD = st.shape === "circulo" ? "M256 0 C397 0 512 115 512 256 C512 397 397 512 256 512 C115 512 0 397 0 256 C0 115 115 0 256 0 Z"
    : st.shape === "redondeado" ? "M72 0 L440 0 Q512 0 512 72 L512 440 Q512 512 440 512 L72 512 Q0 512 0 440 L0 72 Q0 0 72 0 Z" : "";
  let clipAttr = "";
  if (shapeD) { const i = id("s"); defs.push(`<clipPath id="${i}"><path d="${shapeD}"/></clipPath>`); clipAttr = ` clip-path="url(#${i})"`; }

  let bg = "";
  if (!opt.transparent) bg = `<rect width="512" height="512" fill="${st.bg}"/>` + pick(DECOS, st.deco).draw(c);
  const roughAttr = chain ? ` filter="url(#${fr})"` : "";
  const body = `<g stroke-linecap="round" stroke-linejoin="round">`
    + (ghost ? `<g filter="url(#${fg})" opacity="${stroke.ghost}">${art}</g>` : "")
    + `<g${roughAttr}>${art}</g></g>`;
  const Z = Math.max(0.7, Math.min(1.4, (+st.zoom || ZOOM * 100) / 100));
  const zoomed = `<g transform="matrix(${Z} 0 0 ${Z} ${fmt(256 * (1 - Z))} ${fmt(ZOOM_Y * (1 - Z))})">${body}</g>`;

  const vb = opt.viewBox || "0 0 512 512";
  const size = opt.size ? ` width="${opt.size}" height="${opt.size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" class="av" viewBox="${vb}"${size} fill="#000" stroke="none"><defs>${defs.join("")}</defs><g${clipAttr}>${bg}${zoomed}${texture}</g></svg>`;
}
