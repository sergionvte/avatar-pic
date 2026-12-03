"use strict";
// ---------- pixel art ----------
// When "Pixel art" is on, the avatar is drawn from hand-made 64×64 sprites instead of the vector parts:
// a 1-pixel ink outline, a short palette (ink, paper, three greys mixed from the ink, a blush pink) and
// light from the top left, like 16-bit portraits. Only a curated part of the catalogue has a sprite
// (PX.SETS): the rest is hidden in pixel mode, and a saved choice without one is drawn with a stand-in
// (FALLBACK), so turning pixel art off brings it back untouched.
//
// Colour codes in the sprites: K ink · W paper · g light grey (shade) · m mid grey · G dark grey
// (highlight on ink) · r blush · B background · D pattern colour. In ASCII sprites "." is skipped,
// "_" clears, "#" is the piece's tone fill and "%" its highlight, "P" a pupil (moves with the gaze).

const PX = (() => {
  const N = 64;
  const grid = () => new Array(N * N).fill(null);
  const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const put = (G, x, y, c) => { if (inside(x, y)) G[y * N + x] = c; };
  const get = (G, x, y) => (inside(x, y) ? G[y * N + x] : null);

  // ---- masks (sets of cells) ----
  const add = (m, x, y) => { if (inside(x, y)) m.add(y * N + x); };
  const has = (m, x, y) => inside(x, y) && m.has(y * N + x);
  const spans = (rows, m = new Set()) => {
    for (const [y, segs] of Object.entries(rows)) for (const [a, b] of segs) for (let x = a; x <= b; x++) add(m, x, +y);
    return m;
  };
  // Rows "a-b" → the same spans on every row from a to b.
  const rowsOf = (spec) => {
    const out = {};
    for (const [k, v] of Object.entries(spec)) { const [a, b = a] = k.split("-").map(Number); for (let y = a; y <= b; y++) out[y] = v; }
    return out;
  };
  // Symmetric rows around the centre (x 31.5): {y: half-width}.
  const sym = (hw, m = new Set()) => { for (const [y, w] of Object.entries(hw)) for (let x = 32 - w; x <= 31 + w; x++) add(m, x, +y); return m; };
  const disc = (m, cx, cy, r) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) add(m, x, y);
    return m;
  };
  const ell = (m, cx, cy, rx, ry, ok = () => true) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ok(x, y)) add(m, x, y);
    return m;
  };
  const NB = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // keep(nx, ny): whether an empty neighbour there makes an outline (default: always).
  const edge = (m, x, y, keep) => NB.some(([dx, dy]) => !has(m, x + dx, y + dy) && (!keep || keep(x + dx, y + dy)));
  // Fill a mask (colour code or (x, y) → code); its 4-neighbour edge becomes the outline.
  function fill(G, m, f, line = "K", keep) {
    for (const k of m) {
      const x = k % N, y = (k - x) / N;
      put(G, x, y, line && edge(m, x, y, keep) ? line : typeof f === "function" ? f(x, y) : f);
    }
  }
  const width = (art) => art.trim().split("\n")[0].trim().length;
  function spr(G, art, x0, y0, o = {}) {
    const rows = art.trim().split("\n").map((r) => r.trim()), w = rows[0].length;
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      const c = ch === "_" ? null : ch === "#" ? o.t && o.t.f : ch === "%" ? o.t && o.t.h : ch;
      put(G, o.flip ? x0 + w - 1 - x : x0 + x, y0 + y, c);
    }));
  }
  // The same sprite on the left and, mirrored, on the right.
  const pair = (G, art, x0, y0, o = {}) => {
    spr(G, art, x0, y0, o);
    spr(G, art, 63 - x0 - (width(art) - 1), y0, Object.assign({}, o, { flip: !o.flip }));
  };
  // Centred sprite (optionally mirrored).
  const mid = (G, art, y0, flip, dx = 0) => {
    const w = width(art), x0 = Math.floor(32 - w / 2) + dx;
    spr(G, art, flip ? 63 - x0 - (w - 1) : x0, y0, { flip });
  };
  // Highlight / shade only where the piece's own fill is.
  const hl = (G, T, pts, c = T.h) => { for (const [x, y] of pts) if (get(G, x, y) === T.f) put(G, x, y, c); };
  const line = (G, pts, c = "K") => { for (const [x, y] of pts) put(G, x, y, c); };

  // Ink tones in pixels: fill, highlight (top-left light) and shade.
  const TONE = {
    negro: { f: "K", h: "G", s: "K", dark: true },
    rayado: { f: "G", h: "m", s: "K", dark: true },
    puntos: { f: "m", h: "g", s: "G" },
    blanco: { f: "W", h: "g", s: "g" },
  };
  const contrast = (T) => (T.dark ? "W" : "K");

  // ---------- faces ----------
  const HEADS = {
    ovalada: rowsOf({ 16: 8, 17: 10, 18: 11, 19: 12, "20-21": 13, "22-37": 14, "38-39": 13, 40: 12, 41: 11, 42: 10, 43: 9, 44: 7, 45: 5 }),
    redonda: rowsOf({ 16: 7, 17: 10, 18: 11, 19: 12, 20: 13, "21-22": 14, "23-34": 15, "35-37": 14, 38: 13, 39: 12, 40: 11, 41: 10, 42: 9, 43: 7, 44: 5 }),
    cuadrada: rowsOf({ 16: 9, 17: 11, 18: 12, 19: 13, "20-40": 14, 41: 13, 42: 12, 43: 11, 44: 10, 45: 8 }),
    alargada: rowsOf({ 15: 7, 16: 9, 17: 10, 18: 11, "19-20": 12, "21-39": 13, "40-41": 12, 42: 11, 43: 10, 44: 9, 45: 8, 46: 6, 47: 4 }),
  };
  const EARS = {
    normales: { y: 28, inset: 3, lobe: [2, 7], art: `
      .KKK.
      KWWWK
      KWmWK
      KWmWK
      KWWmK
      KWWWK
      .KWWK
      ..KK.` },
    pequenas: { y: 29, inset: 2, lobe: [1, 5], art: `
      .KK.
      KWWK
      KWmK
      KWmK
      KWWK
      .KK.` },
    grandes: { y: 26, inset: 4, lobe: [2, 9], art: `
      .KKKK.
      KWWWWK
      KWmmWK
      KWmWWK
      KWmWWK
      KWmWWK
      KWWmWK
      KWWWWK
      .KWWWK
      ..KKK.` },
  };
  function earX(c) { const E = EARS[c.st.ears]; return 32 - c.hw[30] - E.inset; }
  function face(G, c) {
    const E = EARS[c.st.ears];
    pair(G, E.art, earX(c), E.y);
    const m = sym(c.hw); fill(G, m, "W");
    // light from the top left: a soft shadow down the right cheek and under the jaw
    for (const [y, w] of Object.entries(c.hw)) {
      const xr = 31 + w;
      if (+y > 24 && +y < c.chin - 1) { put(G, xr - 1, +y, "g"); if (+y > 30 && +y < c.chin - 3) put(G, xr - 2, +y, "g"); }
    }
    for (let x = 26; x <= 37; x++) if (get(G, x, c.chin - 1) === "W") put(G, x, c.chin - 1, "g");
  }
  function neck(G, c) {
    const m = spans(rowsOf({ [`${c.chin - 4}-54`]: [[27, 36]] })); fill(G, m, "W");
    line(G, [28, 29, 30, 31, 32, 33, 34, 35].map((x) => [x, c.chin + 1]), "g");
    line(G, [32, 33, 34, 35].map((x) => [x, c.chin + 2]), "g");
  }

  // ---------- eyes, brows, nose, mouth ----------
  // Left eye (the right one is mirrored); P = pupil, moved by the gaze when it fits inside the eye.
  const EYES = {
    puntos: { x: 25, y: 30, art: `
      PP
      PP
      PP` },
    abiertos: { x: 23, y: 29, art: `
      .KKKK.
      KWPPWK
      KWPPWK
      .KKKK.` },
    grandes: { x: 23, y: 28, glint: true, art: `
      .KKKK.
      KWWWWK
      KWPPWK
      KWPPWK
      .KKKK.` },
    sorprendidos: { x: 23, y: 28, art: `
      .KKKK.
      KWWWWK
      KWWPWK
      KWWWWK
      KWWWWK
      .KKKK.` },
    entrecerrados: { x: 23, y: 30, art: `
      KKKKKK
      KWPPWK
      .KKKK.` },
    felices: { x: 23, y: 31, art: `
      .KKK.
      K...K` },
    dormidos: { x: 23, y: 31, art: `
      K....K
      .KKKK.` },
    guino: { x: 25, y: 30, art: `
      PP
      PP
      PP`, right: { x: 23, y: 31, art: `
      .KKK.
      K...K` } },
  };
  function eye(G, E, x0, y0, flip, gz) {
    const rows = E.art.trim().split("\n").map((r) => r.trim()), w = rows[0].length;
    const X = (x) => (flip ? x0 + w - 1 - x : x0 + x);
    const pupils = [];
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      if (ch === "P") { pupils.push([X(x), y0 + y]); put(G, X(x), y0 + y, "W"); } else put(G, X(x), y0 + y, ch);
    }));
    // the pupil moves only if every pixel still lands on white inside the eye
    const fits = (dx, dy) => pupils.every(([x, y]) => get(G, x + dx, y + dy) === "W");
    let [dx, dy] = gz;
    if (!fits(dx, dy)) { if (fits(dx, 0)) dy = 0; else if (fits(0, dy)) dx = 0; else dx = dy = 0; }
    for (const [x, y] of pupils) put(G, x + dx, y + dy, "K");
    if (E.glint && pupils.length) { const [x, y] = pupils[0]; put(G, x + dx, y + dy, "W"); }
  }
  function eyes(G, c) {
    const E = EYES[c.st.eyes], R = E.right || E;
    const gz = c.noGaze ? [0, 0] : c.gaze;
    eye(G, E, E.x - c.dx, E.y + c.dy, false, gz);
    const w = width(R.art);
    eye(G, R, 63 - (R.x - c.dx) - (w - 1), R.y + c.dy, true, gz);
  }
  const BROWS = {
    natural: { y: 26, art: `
      .KKKK
      KK...` },
    esceptica: { y: 27, art: `
      KKKKK`, right: { y: 24, art: `
      ..KK.
      .K..K
      K....` } },
    gruesas: { y: 26, x: 22, art: `
      .KKKKK
      KKKKKK` },
    enojadas: { y: 25, art: `
      KK...
      .KKK.
      ...KK` },
    preocupadas: { y: 25, art: `
      ...KK
      .KKK.
      KK...` },
    ninguna: null,
  };
  function brows(G, c) {
    const B = BROWS[c.st.brows];
    if (!B) return;
    const R = B.right || B, x = (B.x || 23) - c.dx, xr = (R.x || 23) - c.dx;
    spr(G, B.art, x, B.y + c.dy);
    spr(G, R.art, 63 - xr - (width(R.art) - 1), R.y + c.dy, { flip: true });
  }
  const NOSES = {
    recta: { y: 33, art: `
      .K
      .K
      KK` },
    boton: { y: 34, art: `
      K..K
      .KK.` },
    redonda: { y: 32, art: `
      ..K.
      ..K.
      K..K
      .KK.` },
    grande: { y: 31, art: `
      ..K..
      ..K..
      ..K..
      ..KK.
      K...K
      .KKK.` },
    puntos: { y: 35, art: `
      K..K` },
    chata: { y: 33, art: `
      .K..K.
      K....K
      .KKKK.` },
  };
  const MOUTHS = {
    picara: { y: 38, art: `
      .......K
      K.....K.
      .KKKKK..` },
    sonrisa: { y: 38, art: `
      K.....K
      .K...K.
      ..KKK..` },
    risa: { y: 38, art: `
      KKKKKKK
      KWWWWWK
      .KrrrK.
      ..KKK..` },
    ladeada: { y: 38, art: `
      ......K
      .....K.
      KKKKK..` },
    neutral: { y: 39, art: `
      KKKKK` },
    triste: { y: 39, art: `
      ..KKK..
      .K...K.
      K.....K` },
    sorpresa: { y: 38, art: `
      .KK.
      KGGK
      KGGK
      .KK.` },
    lengua: { y: 38, art: `
      K.....K
      .KKKKK.
      ..KrrK.
      ...KK..` },
    dientes: { y: 38, art: `
      KKKKKKKK
      KWWKWWWK
      .KKKKKK.` },
    sonrisota: { y: 37, art: `
      KKKKKKKKK
      KWWWWWWWK
      .KGGrGGK.
      ..KKKKK..` },
  };
  const FRECKLES = {
    ninguna: [],
    pocas: [[21, 36], [23, 35], [22, 37]],
    muchas: [[20, 36], [22, 35], [21, 37], [24, 36], [23, 38], [26, 35]],
  };
  function cheeks(G, c) {
    const f = c.st.freckles;
    if (f === "lunar") put(G, 38, 37 + c.dy, "K");
    else for (const [x, y] of FRECKLES[f]) { put(G, x - c.dx, y + c.dy, "m"); put(G, 63 - x + c.dx, y + c.dy, "m"); }
    if (c.st.blush === "sombra") pair(G, `
      .rrr.
      rrrrr`, 20 - c.dx, 35 + c.dy);
    if (c.st.blush === "rayitas") pair(G, `
      .G.G.G
      G.G.G.`, 20 - c.dx, 35 + c.dy);
  }

  // ---------- beards & moustaches (beard tone) ----------
  function beard(G, c) {
    const b = c.st.beard, T = c.B, head = sym(c.hw), my = 39 + c.dy;
    const hole = ell(new Set(), 31.5, my, 5.6, 2.4);
    if (b === "sombra") {
      for (const k of head) { const x = k % N, y = (k - x) / N; if (y >= 35 && !edge(head, x, y) && !has(hole, x, y) && (x + y) % 2 === 0 && y % 2 === 1) put(G, x, y, "m"); }
      return;
    }
    if (b === "chiva") {
      fill(G, spans(rowsOf({ "41-43": [[29, 34]], "44-45": [[30, 33]], 46: [[31, 32]] })), T.f);
      return;
    }
    if (b !== "corta" && b !== "completa") return;
    const m = new Set();
    for (const k of head) { const x = k % N, y = (k - x) / N; if (y >= 35 || (y >= 27 && (x <= 33 - c.hw[y] + 1 || x >= 30 + c.hw[y] - 1))) m.add(k); }
    if (b === "completa") spans({ [c.chin + 1]: [[26, 37]], [c.chin + 2]: [[28, 35]], [c.chin + 3]: [[30, 33]] }, m);
    for (const k of hole) m.delete(k);
    fill(G, m, T.f);
    hl(G, T, [[20, 36], [21, 37], [22, 38], [24, 42], [25, 43]]);
  }
  const MUSTACHES = {
    clasico: { y: 36, art: `
      .KKKKKKKK.
      KK######KK` },
    manubrio: { y: 35, art: `
      K............K
      KK.KKKKKKKK.KK
      .KK########KK.` },
    lapiz: { y: 37, art: `
      KKKKKKKK` },
  };
  function mustache(G, c) {
    const M = MUSTACHES[c.st.mustache];
    if (!M) return;
    const w = width(M.art);
    spr(G, M.art, Math.floor(32 - w / 2), M.y + c.dy, { t: c.B });
  }

  // ---------- hair (hair tone) ----------
  // Little "c" curls on a staggered grid (none on the shadow side, bottom right).
  function curls(G, T, y0, y1, xs = 14, xe = 50) {
    for (let y = y0; y < y1; y += 5) for (let x = xs + (Math.round(y / 5) % 2) * 3; x < xe; x += 6) {
      const pts = [[1, 0], [2, 0], [0, 1], [0, 2]];
      if (!pts.every(([dx, dy]) => get(G, x + dx, y + dy) === T.f && get(G, x + dx, y + dy - 1) !== null)) continue;
      if (x > 40 && y > 14) continue;
      for (const [dx, dy] of pts) put(G, x + dx, y + dy, T.h);
    }
  }
  function curlyMask(cx, cy, rx, ry, n, r, ymax) {
    const m = new Set();
    for (let a = 0; a < n; a++) { const t = (a / n) * Math.PI * 2 + 0.2, x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry; if (y < ymax) disc(m, x, y, r); }
    return ell(m, cx, cy, rx, ry, (x, y) => y < ymax);
  }
  function curlyBack(G, T, back, top, bottom) {
    fill(G, back, T.f);
    curls(G, T, top, bottom);
  }
  // The fringe is outlined only against the face and the background, not against the hair behind it.
  function curlyFringe(G, T, c, back, bumps, top, x0, x1, r = 3.2) {
    const m = new Set(), head = sym(c.hw);
    for (const [x, y] of bumps) disc(m, x, y, r);
    spans(rowsOf({ [`${top}-${Math.min(...bumps.map((b) => b[1]))}`]: [[x0, x1]] }), m);
    fill(G, m, T.f, "K", (x, y) => !has(back, x, y) || has(head, x, y));
    curls(G, T, top, 22, x0, x1);
    for (const [x, y] of bumps.slice(0, -2)) hl(G, T, [[Math.round(x) - 1, Math.round(y)], [Math.round(x), Math.round(y) - 1]]);
  }
  // Slicked-back cap (bun, ponytail): forehead free from row 21.
  const slick = (G, T) => {
    fill(G, spans(rowsOf({ 12: [[24, 39]], 13: [[21, 42]], 14: [[19, 44]], 15: [[18, 45]], 16: [[17, 46]], "17-20": [[16, 47]], 21: [[16, 20], [43, 47]], "22-26": [[16, 18], [45, 47]] })), T.f);
    hl(G, T, [[22, 15], [23, 14], [24, 14], [25, 13], [28, 16], [29, 15], [30, 15], [31, 14], [35, 16], [36, 15], [37, 15], [19, 18], [20, 17]]);
  };
  const RIZO = curlyMask(31.5, 21, 15.5, 12.5, 15, 5.2, 33), AFRO = curlyMask(31.5, 20, 19.5, 15.5, 17, 5.4, 38);
  const HAIR = {
    calvo: {},
    rapado: {
      front(G, T) {
        const m = spans(rowsOf({ 13: [[23, 40]], 14: [[20, 43]], 15: [[18, 45]], 16: [[17, 46]], "17-20": [[16, 47]], 21: [[16, 22], [41, 47]], "22-26": [[16, 18], [45, 47]] }));
        const tex = T.dark ? (x, y) => ((x + y) % 2 ? T.f : T.h) : (x, y) => ((x + y) % 2 ? T.f : T.s);
        fill(G, m, tex, null);
        for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (has(m, x, y)) { put(G, x, y, "K"); break; }
        for (let y = 0; y < N; y++) { for (let x = 0; x < 32; x++) if (has(m, x, y)) { put(G, x, y, "K"); break; } for (let x = 63; x >= 32; x--) if (has(m, x, y)) { put(G, x, y, "K"); break; } }
      },
    },
    corto: {
      front(G, T) {
        fill(G, spans(rowsOf({ 12: [[26, 37]], 13: [[22, 41]], 14: [[20, 43]], 15: [[18, 45]], 16: [[17, 46]], "17-21": [[16, 47]],
          22: [[16, 22], [26, 47]], 23: [[16, 20], [31, 47]], 24: [[16, 19], [36, 47]], 25: [[16, 18], [40, 47]], 26: [[16, 18], [43, 47]], 27: [[16, 18], [45, 47]], 28: [[16, 17], [46, 47]] })), T.f);
        spr(G, `
          ...%%%%.....
          .%%....%%...
          %..........%`, 22, 14, { t: T });
      },
    },
    rayaLado: {
      front(G, T) {
        fill(G, spans(rowsOf({ 12: [[25, 38]], 13: [[21, 42]], 14: [[19, 44]], 15: [[18, 45]], 16: [[17, 46]], "17-21": [[16, 47]],
          22: [[16, 19], [23, 47]], 23: [[16, 18], [26, 47]], 24: [[16, 18], [30, 47]], 25: [[16, 18], [35, 47]], 26: [[16, 18], [40, 47]], 27: [[16, 17], [43, 47]], 28: [[16, 17], [45, 47]] })), T.f);
        line(G, [[22, 13], [22, 14], [21, 15], [21, 16], [21, 17]], T.dark ? "m" : "K");
        for (const [x, y, n] of [[24, 15, 4], [28, 14, 5], [33, 15, 5], [38, 16, 4]]) hl(G, T, Array.from({ length: n }, (_, k) => [x + k, y + k]));
      },
    },
    despeinado: {
      front(G, T) {
        fill(G, spans({ 6: [[25, 25], [36, 36]], 7: [[25, 26], [35, 36]], 8: [[19, 19], [25, 27], [34, 36], [43, 43]], 9: [[19, 20], [25, 28], [33, 37], [42, 43]], 10: [[19, 21], [24, 29], [32, 38], [41, 43]],
          11: [[18, 44]], 12: [[17, 45]], 13: [[16, 46]], 14: [[16, 47]], 15: [[15, 47]], 16: [[15, 48]], 17: [[15, 48]], 18: [[15, 48]], 19: [[15, 48]], 20: [[15, 48]], 21: [[15, 48]],
          22: [[15, 20], [22, 26], [29, 35], [38, 48]], 23: [[15, 19], [23, 25], [30, 34], [40, 48]], 24: [[15, 18], [24, 24], [31, 33], [42, 48]], 25: [[15, 18], [32, 32], [44, 48]], 26: [[16, 18], [45, 47]], 27: [[16, 17], [46, 47]], 28: [[16, 17], [46, 47]] }), T.f);
        for (const [x, y] of [[20, 12], [25, 11], [31, 12], [37, 12]]) hl(G, T, [0, 1, 2].map((k) => [x + k, y + k]));
        hl(G, T, [[26, 8], [35, 9]]);
      },
    },
    rizado: {
      back(G, T) { curlyBack(G, T, RIZO, 3, 30); },
      front(G, T, c) { curlyFringe(G, T, c, RIZO, [[18.5, 23.5], [23, 21.5], [28, 20.5], [33, 21], [38, 20.5], [42.5, 22], [46, 24]], 12, 17, 46); },
    },
    afro: {
      back(G, T) { curlyBack(G, T, AFRO, -1, 35); },
      front(G, T, c) { curlyFringe(G, T, c, AFRO, [[17, 24], [21.5, 21.5], [26.5, 20.5], [31.5, 20.5], [36.5, 20.5], [41.5, 21.5], [46, 24]], 13, 15, 48, 3.4); },
    },
    largo: {
      back(G, T) {
        fill(G, spans(rowsOf({ 12: [[22, 41]], 13: [[19, 44]], 14: [[17, 46]], 15: [[16, 47]], "16-20": [[15, 48]], "21-56": [[14, 49]], 57: [[15, 48]] })), T.f);
      },
      front(G, T) {
        fill(G, spans(rowsOf({ 11: [[24, 39]], 12: [[21, 42]], 13: [[19, 44]], 14: [[17, 46]], 15: [[16, 47]], "16-19": [[15, 48]], 20: [[15, 30], [33, 48]], 21: [[15, 28], [35, 48]],
          22: [[15, 25], [38, 48]], 23: [[15, 23], [40, 48]], 24: [[15, 21], [42, 48]], "25-44": [[14, 19], [44, 49]], "45-56": [[14, 20], [43, 49]], 57: [[15, 19], [44, 48]] })), T.f);
        hl(G, T, [[30, 13], [29, 14], [28, 15], [26, 16], [25, 17], [23, 18], [21, 19], [19, 21], [33, 13], [34, 14], [35, 15], [37, 16], [38, 17]]);
        for (let y = 26; y < 54; y += 1) if (y % 6 !== 0) hl(G, T, [[16, y], [45, y + 2]]);
      },
    },
    bob: {
      back(G, T) { fill(G, spans(rowsOf({ "20-45": [[14, 49]], 46: [[15, 48]] })), T.f); },
      front(G, T) {
        fill(G, spans(rowsOf({ 11: [[24, 39]], 12: [[21, 42]], 13: [[19, 44]], 14: [[17, 46]], 15: [[16, 47]], "16-22": [[15, 48]], 23: [[15, 21], [23, 28], [30, 35], [37, 41], [43, 48]],
          "24-44": [[14, 19], [44, 49]], 45: [[14, 20], [43, 49]], 46: [[15, 20], [43, 48]] })), T.f);
        hl(G, T, [[22, 14], [23, 13], [24, 13], [25, 12], [19, 16], [20, 15], [17, 19], [18, 18], [16, 28], [16, 29], [16, 30], [16, 34], [16, 35], [16, 36], [16, 40], [16, 41]]);
      },
    },
    chongo: {
      front(G, T) {
        fill(G, disc(new Set(), 31.5, 8, 5), T.f);
        hl(G, T, [[29, 6], [30, 5], [31, 5]]);
        slick(G, T);
      },
    },
    coleta: {
      back(G, T) {
        fill(G, spans(rowsOf({ 14: [[42, 48]], "15-20": [[43, 50]], "21-34": [[44, 52]], "35-40": [[45, 52]], "41-44": [[46, 51]], 45: [[47, 50]], 46: [[48, 49]] })), T.f);
        hl(G, T, [[48, 22], [48, 23], [49, 26], [49, 27], [49, 31], [49, 32], [49, 36], [49, 37]]);
      },
      front(G, T) { slick(G, T); line(G, [[46, 15], [47, 15], [47, 16]], contrast(T)); },
    },
    mohicano: {
      front(G, T) {
        // shaved sides
        const side = spans(rowsOf({ 14: [[21, 26], [37, 42]], 15: [[18, 26], [37, 45]], "16-20": [[16, 26], [37, 47]], 21: [[16, 21], [42, 47]], "22-25": [[16, 18], [45, 47]] }));
        for (const k of side) { const x = k % N, y = (k - x) / N; if ((x + y) % 2 === 0) put(G, x, y, "m"); }
        fill(G, spans(rowsOf({ 2: [[31, 32]], "3-4": [[30, 33]], "5-6": [[29, 34]], "7-15": [[28, 35]], "16-20": [[27, 36]] })), T.f);
        hl(G, T, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((y) => [30, y]));
      },
    },
  };

  // ---------- glasses ----------
  const RING = `
    ..KKKK..
    .K....K.
    K......K
    K......K
    K......K
    .K....K.
    ..KKKK..`;
  const GLASSES = {
    redondos: { art: RING },
    cuadrados: { art: `
      KKKKKKKK
      K......K
      K......K
      K......K
      K......K
      KKKKKKKK`, y: 28 },
    pasta: { art: `
      KKKKKKKK
      KKKKKKKK
      K......K
      K......K
      K......K
      .KKKKKK.`, y: 28 },
    sol: { art: `
      ..KKKK..
      .KKGKKK.
      KKGKKKKK
      KGKKKKKK
      KKKKKKKK
      .KKKKKK.
      ..KKKK..` },
    aviador: { art: `
      KKKKKKKK
      KmmmmmmK
      KmgmmmmK
      .KmmmmmK
      ..KmmmK.
      ...KKK..`, y: 28 },
  };
  function glasses(G, c) {
    const Gl = GLASSES[c.st.glasses];
    if (!Gl) return;
    const y0 = (Gl.y || 28) + c.dy, x0 = 22 - c.dx, by = y0 + 2;
    pair(G, Gl.art, x0, y0);
    line(G, [[x0 + 8, by], [x0 + 9, by], [63 - x0 - 8, by], [63 - x0 - 9, by]]); // bridge
    for (let x = 33 - c.hw[by]; x < x0; x++) { put(G, x, by, "K"); put(G, 63 - x, by, "K"); } // arms
  }

  // ---------- hats (hat tone) ----------
  // erase: hair above this row is hidden under the hat.
  const HATS = {
    gorra: {
      erase: 18,
      draw(G, T) {
        fill(G, ell(new Set(), 31.5, 19, 16.5, 11, (x, y) => y <= 18), T.f);
        fill(G, spans({ 18: [[14, 49]], 19: [[13, 50]], 20: [[13, 50]], 21: [[16, 47]] }), T.f);
        line(G, [[31, 8], [32, 8]], contrast(T));
        hl(G, T, [[21, 12], [22, 11], [23, 10], [24, 10], [18, 15], [19, 14], [20, 13]]);
        hl(G, T, Array.from({ length: 30 }, (_, k) => [17 + k, 20]), T.s === "K" ? "G" : T.s);
      },
    },
    gorro: {
      erase: 20,
      draw(G, T) {
        fill(G, disc(new Set(), 31.5, 5.5, 3), "W");
        fill(G, ell(new Set(), 31.5, 20, 17, 13, (x, y) => y <= 19), T.f);
        const cuff = spans(rowsOf({ "17-22": [[15, 48]] }));
        fill(G, cuff, (x) => (x % 2 ? T.f : T.dark ? T.h : T.s));
        hl(G, T, [[21, 11], [22, 10], [23, 9], [24, 9], [19, 13], [20, 12]]);
      },
    },
    fedora: {
      erase: 19,
      draw(G, T) {
        fill(G, spans(rowsOf({ 7: [[23, 29], [34, 40]], 8: [[22, 30], [33, 41]], "9-15": [[21, 42]], "16-18": [[20, 43]] })), T.f);
        fill(G, spans(rowsOf({ "15-17": [[20, 43]] })), T.dark ? "W" : "K");
        fill(G, spans({ 18: [[12, 51]], 19: [[9, 54]], 20: [[11, 52]] }), T.f);
        hl(G, T, [[23, 9], [23, 10], [23, 11], [24, 9]]);
      },
    },
    boina: {
      erase: 13,
      draw(G, T) {
        line(G, [[33, 7], [33, 8]]);
        fill(G, ell(new Set(), 30, 15, 18, 6.5), T.f);
        hl(G, T, [[19, 13], [20, 12], [21, 11], [22, 11], [23, 10], [24, 10]]);
        hl(G, T, [[37, 19], [38, 19], [39, 18], [40, 18], [41, 17]], T.s === "K" ? "G" : T.s);
      },
    },
    corona: {
      erase: 0,
      draw(G) {
        const m = spans(rowsOf({ "15-19": [[19, 44]] }));
        const tips = [20, 25.5, 31.5, 37.5, 43];
        for (const cx of tips) for (let y = 9; y < 15; y++) { const w = (y - 9) * 0.75; for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) add(m, x, y); }
        fill(G, m, "W");
        for (const cx of tips) { const x = Math.round(cx - 0.01); put(G, x, 7, "K"); put(G, x, 8, "K"); }
        line(G, [[24, 17], [31, 17], [32, 17], [39, 17]], "r");
        for (let x = 20; x <= 43; x++) put(G, x, 18, "g");
      },
    },
  };

  // ---------- extras & earrings ----------
  function extraFace(G, c) {
    if (c.st.extra === "cubrebocas") {
      const m = new Set();
      for (let y = 35; y <= c.chin - 1; y++) { const w = Math.min(c.hw[y] - 1, y === 35 ? 9 : 13); for (let x = 32 - w; x <= 31 + w; x++) add(m, x, y); }
      fill(G, m, "W");
      line(G, Array.from({ length: 12 }, (_, k) => [26 + k, 38]), "g");
      line(G, Array.from({ length: 10 }, (_, k) => [27 + k, 41]), "g");
      const ex = earX(c) + 3;
      line(G, [[ex, 32], [ex + 1, 33], [ex + 2, 34], [ex + 3, 35], [63 - ex, 32], [62 - ex, 33], [61 - ex, 34], [60 - ex, 35]]);
    }
    if (c.st.extra === "palillo") line(G, [[36, 40 + c.dy], [37, 40 + c.dy], [38, 39 + c.dy], [39, 39 + c.dy], [40, 38 + c.dy], [41, 38 + c.dy]], "G");
  }
  function extraTop(G, c) {
    if (c.st.extra !== "audifonos") return;
    const ring = ell(new Set(), 31.5, 28, 18, 19, (x, y) => y <= 28 && ((x - 31.5) / 16) ** 2 + ((y - 28) / 17) ** 2 > 1);
    fill(G, ring, "G");
    const ex = earX(c) - 2;
    const cup = (x) => spans(rowsOf({ "26-35": [[x, x + 4]] }));
    fill(G, cup(ex), "K"); fill(G, cup(63 - ex - 4), "K");
    line(G, [[ex + 1, 28], [ex + 1, 29], [63 - ex - 3, 28], [63 - ex - 3, 29]], "G");
  }
  function earrings(G, c) {
    const e = c.st.earrings;
    if (e === "ninguno") return;
    const E = EARS[c.st.ears], x = earX(c) + E.lobe[0], y = E.y + E.lobe[1];
    if (e === "broquel") pair(G, `
      KK
      KK`, x - 2, y - 1);
    else pair(G, `
      .KK.
      K..K
      K..K
      .KK.`, x - 3, y);
  }

  // ---------- clothes (shirt tone) ----------
  const TORSO = { 50: [22, 41], 51: [17, 46], 52: [14, 49], 53: [12, 51], 54: [11, 52], 55: [10, 53] };
  function torso(G, T, f = T.f, shape = TORSO) {
    const rows = {}, top = Math.min(...Object.keys(shape).map(Number));
    for (let y = top; y < N; y++) rows[y] = [y in shape ? shape[y] : [9, 54]];
    fill(G, spans(rows), f);
    // light from the left: shade down the right side, sleeve seams
    for (let y = 54; y < N; y++) hl(G, T, [[51, y], [52 - (y > 56 ? 1 : 0), y]], T.s === "K" ? "G" : T.s);
    for (let y = 57; y < N; y++) { put(G, 15, y, T.dark ? "G" : "K"); put(G, 48, y, T.dark ? "G" : "K"); }
    if (T.dark) hl(G, T, [[15, 53], [16, 53], [17, 52], [13, 54], [12, 55], [11, 56]]);
  }
  const crew = (G) => spr(G, `
    KK..........KK
    .KK........KK.
    ..KKK....KKK..
    ....KKKKKK....`, 25, 49);
  const SHIRTS = {
    camiseta(G, T) { torso(G, T); crew(G); },
    rayas(G, T) {
      const st = T.dark ? "W" : "K";
      torso(G, T, (x, y) => (y % 3 === 0 ? st : T.f));
      crew(G);
    },
    cuelloV(G, T) {
      torso(G, T);
      for (let y = 49; y <= 56; y++) { const a = 26 + (y - 49), b = 37 - (y - 49); for (let x = a; x <= b; x++) put(G, x, y, x === a || x === b ? "K" : "W"); }
      put(G, 31, 57, "K"); put(G, 32, 57, "K");
      for (let y = 51; y <= 54; y++) line(G, [[26 + (y - 49), y], [37 - (y - 49), y]].map(([x, yy]) => [x + (x < 32 ? 1 : -1), yy]), "g");
    },
    sudadera(G, T) {
      torso(G, T, T.f, { 47: [21, 42], 48: [19, 44], 49: [18, 45], 50: [16, 47], 51: [14, 49], 52: [12, 51], 53: [11, 52], 54: [10, 53] });
      const rim = contrast(T);
      spr(G, `
        W........................W
        .W......................W.
        ..WW..................WW..
        ....WW..............WW....
        ......WWW........WWW......
        .........WWWWWWWW.........`.replace(/W/g, rim), 19, 48);
      for (let y = 54; y <= 58; y++) { put(G, 29, y, rim); put(G, 34, y, rim); }
      line(G, [[28, 59], [29, 59], [34, 59], [35, 59]], "g");
    },
    camisa(G, T) {
      torso(G, T);
      spr(G, `
        KK........KK
        K#K......K#K
        K##K....K##K
        .K##KKKK##K.
        ..KKK..KKK..`, 26, 48, { t: { f: T.f === "K" ? "G" : T.f } });
      for (let y = 53; y < N; y++) put(G, 32, y, T.dark ? "W" : "K");
      for (const y of [55, 58, 61]) put(G, 31, y, T.dark ? "W" : "K");
    },
    polo(G, T) {
      torso(G, T);
      spr(G, `
        KKKK....KKKK
        .K##K..K##K.
        ..KKKKKKKK..`, 26, 49, { t: T });
      for (let y = 51; y <= 55; y++) put(G, 32, y, T.dark ? "W" : "K");
      line(G, [[31, 52], [31, 54]], T.dark ? "W" : "K");
    },
    saco(G, T) {
      torso(G, T);
      const m = new Set();
      for (let y = 49; y < N; y++) { const w = Math.max(0, 6 - Math.floor((y - 49) / 2)); for (let x = 32 - w; x <= 31 + w; x++) add(m, x, y); }
      fill(G, m, "W");
      line(G, [[31, 51], [32, 51], [31, 52], [32, 52], [30, 53], [31, 53], [32, 53], [33, 53], [31, 54], [32, 54], [31, 55], [32, 55], [31, 56], [32, 56]]);
      const lap = T.dark ? "G" : "K";
      line(G, [[25, 51], [26, 52], [27, 53], [27, 54], [28, 55], [38, 51], [37, 52], [36, 53], [36, 54], [35, 55]], lap);
      for (const y of [59, 62]) put(G, 29, y, T.dark ? "W" : "K");
    },
    cuadros(G, T) {
      const a = T.dark ? "G" : "m", b = T.dark ? "m" : "G";
      torso(G, T, (x, y) => { const p = x % 4 === 1, q = y % 4 === 1; return p && q ? b : p || q ? a : T.f; });
      crew(G);
    },
  };

  // ---------- background patterns ----------
  const STAR = `
    ..D..
    ..D..
    DD.DD
    ..D..
    ..D..`;
  const HEART = `
    .DD.DD.
    DDDDDDD
    DDDDDDD
    .DDDDD.
    ..DDD..
    ...D...`;
  const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2654435761) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const DECOS = {
    circulo: (G) => fill(G, disc(new Set(), 31.5, 33, 27), "D", null),
    puntos: (G) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (y % 8 < 2 && (x + (y % 16 < 8 ? 0 : 4)) % 8 < 2) put(G, x, y, "D"); },
    rayas: (G) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 8 < 2) put(G, x, y, "D"); },
    cuadricula: (G) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x % 8 === 3 || y % 8 === 3) put(G, x, y, "D"); },
    estrellas: (G) => { for (const [x, y] of [[4, 5], [53, 8], [6, 33], [55, 30], [44, 2], [12, 18]]) spr(G, STAR, x, y); },
    corazones: (G) => { for (const [x, y] of [[3, 4], [53, 9], [5, 31], [54, 33], [40, 1]]) spr(G, HEART, x, y); },
    pixeles: (G, st) => { for (let cy = 0; cy < 16; cy++) for (let cx = 0; cx < 16; cx++) if (hash(cx, cy, st.seed) < 0.2) for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) put(G, cx * 4 + x, cy * 4 + y, "D"); },
  };

  // ---------- catalogue ----------
  const SETS = {
    face: Object.keys(HEADS), ears: Object.keys(EARS), eyes: Object.keys(EYES), brows: Object.keys(BROWS), nose: Object.keys(NOSES),
    mouth: Object.keys(MOUTHS), lines: ["ninguna"], freckles: ["ninguna", "pocas", "muchas", "lunar"], blush: ["ninguno", "rayitas", "sombra"],
    dimples: ["ninguno"], hair: Object.keys(HAIR), beard: ["ninguna", "sombra", "corta", "completa", "chiva"],
    mustache: ["ninguno", ...Object.keys(MUSTACHES)], glasses: ["ninguno", ...Object.keys(GLASSES)], hat: ["ninguno", ...Object.keys(HATS)],
    extra: ["ninguno", "audifonos", "palillo", "cubrebocas"], earrings: ["ninguno", "broquel", "aro"], shirt: Object.keys(SHIRTS),
    deco: ["ninguno", ...Object.keys(DECOS)],
  };
  // Stand-ins for saved choices without a sprite (anything else falls back to the first of its set).
  const FALLBACK = {
    face: { corazon: "ovalada", diamante: "ovalada", pera: "cuadrada", rectangular: "alargada" },
    ears: { salidas: "grandes", duende: "grandes" },
    eyes: { relajados: "entrecerrados", pestanas: "abiertos", brillantes: "grandes", rayitas: "dormidos", aburridos: "entrecerrados", desconfiado: "entrecerrados", lagrima: "abiertos", cansados: "entrecerrados" },
    brows: { arqueadas: "natural", rectas: "gruesas", uniceja: "gruesas", finas: "natural", pobladas: "gruesas", cortas: "natural" },
    nose: { respingada: "boton", gancho: "grande", ancha: "chata", larga: "recta", nudosa: "grande" },
    mouth: { mueca: "ladeada", silbido: "sorpresa", labios: "sonrisa", nerviosa: "neutral", torcida: "ladeada", colmillo: "sonrisota", beso: "sorpresa", mordida: "neutral", chimuela: "dientes", timida: "sonrisa", carcajada: "risa", asco: "triste", conejo: "dientes", puchero: "triste" },
    blush: { espiral: "sombra" },
    hair: { copete: "corto", ondulado: "largo", rastas: "afro", trenzas: "largo", picos: "despeinado", flequillo: "rayaLado", mediano: "bob" },
    beard: { larga: "completa", candado: "chiva", patillas: "corta", lenador: "completa", chinstrap: "corta", chivoLargo: "chiva" },
    mustache: { herradura: "manubrio", morsa: "clasico", cepillo: "clasico", chevron: "clasico", puntas: "manubrio" },
    glasses: { gato: "pasta", mediaRaya: "cuadrados", hexagonales: "cuadrados", pequenos: "redondos", lectura: "redondos", corazon: "sol", visera: "sol", monoculo: "redondos" },
    hat: { vaquero: "fedora", copa: "fedora", pescador: "gorro", paliacate: "gorro", gorraReves: "gorra" },
    earrings: { gota: "aro", argollas: "aro", doble: "aro" },
    shirt: { cuelloAlto: "sudadera", chamarra: "sudadera", blusa: "camiseta", hawaiana: "camisa", sinMangas: "camiseta", chaleco: "saco", tirantes: "camiseta" },
    deco: { lunares: "puntos", medioTono: "puntos", cruzadas: "rayas", libreta: "cuadricula", cuadros: "cuadricula", binario: "pixeles", espacio: "estrellas", confeti: "pixeles" },
  };
  const has_ = (key, id) => !(key in SETS) || SETS[key].includes(id);
  function resolve(st) {
    const s = Object.assign({}, st);
    for (const [key, ids] of Object.entries(SETS)) if (!ids.includes(s[key])) s[key] = (FALLBACK[key] || {})[s[key]] || ids[0];
    return s;
  }

  // ---------- composing ----------
  function context(st) {
    const fw = Math.round(((+st.faceW || 100) - 100) / 6);
    const hw = {};
    for (const [y, w] of Object.entries(HEADS[st.face])) hw[y] = +y >= 20 ? Math.max(4, w + fw) : w;
    const z = (GAZES[st.gaze] || GAZES.centro);
    return {
      st, hw, chin: Math.max(...Object.keys(hw).map(Number)),
      dx: Math.round((+st.eyeGap || 0) / 6), dy: Math.round((+st.featY || 0) / 5),
      gaze: [Math.sign(z.x), Math.sign(z.y)],
      T: TONE[st.hairTone] || TONE.negro, B: TONE[st.beardTone || st.hairTone] || TONE.negro,
      H: TONE[st.hatTone] || TONE.negro, S: TONE[st.shirtTone] || TONE.blanco,
    };
  }
  // → an N×N array of colour codes (null = empty).
  function layers(st0, opt = {}) {
    const st = resolve(st0), c = context(st);
    const back = grid(), body = grid(), face_ = grid(), front = grid(), top = grid(), bg = grid();
    if (!opt.transparent) {
      bg.fill("B");
      const d = DECOS[st.deco];
      if (d) d(bg, st);
    }
    const hair = HAIR[st.hair];
    if (hair.back) hair.back(back, c.T, c);
    neck(body, c);
    SHIRTS[st.shirt](body, c.S);
    face(face_, c);
    cheeks(face_, c);
    beard(face_, c);
    eyes(face_, c);
    brows(face_, c);
    const nz = NOSES[st.nose];
    mid(face_, nz.art, nz.y + c.dy, st.noseFlip);
    const mo = MOUTHS[st.mouth];
    mid(face_, mo.art, mo.y + c.dy, st.mouthFlip);
    mustache(face_, c); // over the mouth's top corners
    extraFace(face_, c);
    earrings(face_, c);
    if (hair.front) hair.front(front, c.T, c);
    // the fringe casts a soft shadow on the forehead
    for (let x = 0; x < N; x++) for (let y = 1; y < N; y++) if (front[(y - 1) * N + x] && !front[y * N + x] && face_[y * N + x] === "W") face_[y * N + x] = "g";
    glasses(top, c);
    const hat = HATS[st.hat];
    if (hat) {
      for (const L of [back, front]) for (let i = 0; i < hat.erase * N; i++) L[i] = null;
      hat.draw(top, c.H);
    }
    extraTop(top, c);
    const out = bg;
    for (const L of [back, body, face_, front, top]) for (let i = 0; i < N * N; i++) if (L[i]) out[i] = L[i];
    // frame shape
    if (st.shape !== "cuadrado") {
      const r = st.shape === "circulo" ? 32 : 9;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const qx = Math.max(r - x - 0.5, x + 0.5 - (N - r), 0), qy = Math.max(r - y - 0.5, y + 0.5 - (N - r), 0);
        if (qx * qx + qy * qy > r * r) out[y * N + x] = null;
      }
    }
    return out;
  }
  function palette(st) {
    const ink = isHex(st.ink) ? st.ink : "#1A1A1A";
    const ds = DECO_STRENGTH[st.decoStrength] || DECO_STRENGTH.suave;
    const bg = isHex(st.bg) ? st.bg : "#FFFFFF";
    const amt = Math.min(0.6, 0.1 * ds.k);
    const D = isHex(st.decoColor) ? mix(bg, st.decoColor, ds.mix) : shade(bg, luma(bg) < 0.35 ? amt * 2 : -amt);
    return { K: ink, W: PAPER, g: mix(ink, PAPER, 0.84), m: mix(ink, PAPER, 0.55), G: mix(ink, PAPER, 0.3), r: "#F2B8A8", B: bg, D };
  }
  // → { N, data: RGBA of N×N }
  function art(st, opt = {}) {
    const codes = layers(st, opt), pal = palette(st), rgb = {};
    for (const [k, v] of Object.entries(pal)) rgb[k] = hexRgb(v);
    const data = new Uint8ClampedArray(N * N * 4);
    codes.forEach((c, i) => { if (!c) return; const v = rgb[c] || [255, 0, 255]; data.set([v[0], v[1], v[2], 255], i * 4); });
    return { N, data };
  }
  function canvas(px, size = px.N) {
    const src = document.createElement("canvas");
    src.width = src.height = px.N;
    src.getContext("2d").putImageData(new ImageData(px.data, px.N, px.N), 0, 0);
    if (size === px.N) return src;
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const g = cv.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, size, size);
    return cv;
  }
  // SVG made of square runs, one path per colour (crisp at any size).
  function svg(px, size) {
    const { N: n, data } = px, byColor = new Map();
    for (let y = 0; y < n; y++) {
      let x = 0;
      while (x < n) {
        const i = (y * n + x) * 4;
        if (data[i + 3] < 128) { x++; continue; }
        const col = rgbHex(data[i], data[i + 1], data[i + 2]);
        let e = x + 1;
        while (e < n) { const j = (y * n + e) * 4; if (data[j + 3] < 128 || data[j] !== data[i] || data[j + 1] !== data[i + 1] || data[j + 2] !== data[i + 2]) break; e++; }
        byColor.set(col, (byColor.get(col) || "") + `M${x} ${y}h${e - x}v1h${x - e}z`);
        x = e;
      }
    }
    const paths = [...byColor].map(([col, d]) => `<path fill="${col}" d="${d}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${size}" height="${size}" shape-rendering="crispEdges">${paths}</svg>`;
  }
  // Option thumbnails: the part's region of a pixel avatar, as a PNG data URL ([x, y, w, h] on the grid).
  const CROPS = {
    face: [10, 8, 44, 44], ears: [10, 20, 44, 22], eyes: [19, 24, 26, 13], brows: [19, 21, 26, 13], nose: [24, 28, 16, 12],
    mouth: [24, 33, 16, 12], freckles: [16, 27, 32, 14], blush: [16, 27, 32, 14], hair: [6, 2, 52, 52], hat: [6, 0, 52, 30],
    beard: [14, 26, 36, 26], mustache: [24, 31, 16, 12], glasses: [14, 22, 36, 16], earrings: [10, 22, 44, 22],
    extra: [6, 2, 52, 52], shirt: [6, 40, 52, 24], deco: [0, 0, 64, 64],
  };
  const thumbCanvas = document.createElement("canvas");
  function thumb(st, key) {
    const px = art(Object.assign({}, st, { shape: "cuadrado" })), [x, y, w, h] = CROPS[key] || [0, 0, 64, 64];
    const src = canvas(px);
    thumbCanvas.width = w; thumbCanvas.height = h;
    const g = thumbCanvas.getContext("2d");
    g.clearRect(0, 0, w, h);
    g.drawImage(src, x, y, w, h, 0, 0, w, h);
    return thumbCanvas.toDataURL();
  }
  return { N, SETS, has: has_, resolve, art, canvas, svg, thumb };
})();
