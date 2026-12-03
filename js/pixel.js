"use strict";
// ---------- pixel art ----------
// Turns the vector avatar into pixel art at PIXEL_RES[res] (64, 128 or 256 px):
// 1. The avatar is drawn with lines about `k` pixels wide, at `ss`× the final size.
// 2. Each pixel takes the colour that covers most of it (flat colours only, so no blended edges).
// 3. Ink that only crosses part of a pixel is a line: those pixels are thinned to a 1-pixel skeleton
//    (Zhang-Suen), never eating into solid ink. Light lines inside ink (strands, strings) the same way.
// 4. Ink patterns (striped/dotted tones, stubble, shading) are found with marker colours and redrawn as
//    pixel patterns: tones in ink, stubble and shading in a mid tone (the pixel-art way to shade).

const PX_MARK = { dots: [255, 0, 161], hatch: [255, 0, 162], puntos: [255, 0, 163], rayado: [255, 0, 164] };
const PX_PATTERN = {
  dots: (x, y) => y % 2 === 0 && (x + (y % 4 === 2 ? 2 : 0)) % 4 === 0,
  puntos: (x, y) => (x + y) % 2 === 0,
  rayado: (x, y) => (x + y) % 3 === 0,
  hatch: (x, y) => (x - y + 3000) % 4 === 0,
};

function pxThin(on, may, N) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N && on[y * N + x] ? 1 : 0);
  const p = new Array(8);
  let changed = true;
  while (changed) {
    changed = false;
    for (const step of [0, 1]) {
      const del = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!on[i] || !may[i]) continue;
        p[0] = at(x, y - 1); p[1] = at(x + 1, y - 1); p[2] = at(x + 1, y); p[3] = at(x + 1, y + 1);
        p[4] = at(x, y + 1); p[5] = at(x - 1, y + 1); p[6] = at(x - 1, y); p[7] = at(x - 1, y - 1);
        const B = p[0] + p[1] + p[2] + p[3] + p[4] + p[5] + p[6] + p[7];
        if (B < 2 || B > 6) continue;
        let A = 0;
        for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) A++;
        if (A !== 1) continue;
        if (step === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue;
        del.push(i);
      }
      for (const i of del) on[i] = 0;
      if (del.length) changed = true;
    }
  }
}

function pxRaster(svg, S) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = S;
      const g = cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, S, S);
      resolve(g.getImageData(0, 0, S, S).data);
    };
    img.onerror = reject;
    img.src = "data:image/svg+xml," + encodeURIComponent(svg.replace(/<svg ([^>]*)>/, `<svg width="${S}" height="${S}" $1>`));
  });
}

const pxHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// → { N, data: RGBA Uint8ClampedArray of N×N }
async function pixelArt(st, opt = {}) {
  const R = PIXEL_RES[st.pixelRes] || PIXEL_RES[128];
  const N = R.N, SS = R.ss, S = N * SS, cell = 512 / N;
  const weight = ((cell * R.k) / STROKES.limpio.sw - 0.5) * 100; // base line ≈ k pixels wide
  const prep = Object.assign({}, st, { texture: "ninguno", wobble: 0, stroke: "limpio", weight });
  const svg = renderAvatar(prep, { uid: "px" + (opt.uid || ""), transparent: opt.transparent });
  const swap = (fill) => svg.replace(/<pattern id="([^"]+)"([^>]*)>([\s\S]*?)<\/pattern>/g, (m, id, a, body) => {
    const kind = /-h\d+$/.test(id) ? "hatch" : /-d\d+$/.test(id) ? "dots" : /-t\d+$/.test(id) ? (body.includes("<path") ? "rayado" : "puntos") : null;
    return kind ? `<pattern id="${id}"${a}><rect x="-99" y="-99" width="999" height="999" fill="${fill(kind)}"/></pattern>` : m;
  });
  const d = await pxRaster(swap(() => PAPER), S);
  const q = await pxRaster(swap((k) => `rgb(${PX_MARK[k]})`), S);

  // Palette: the flat colours that cover a real share of the picture.
  const hist = new Map();
  for (let i = 0; i < d.length; i += 16) { // every 4th sample is plenty for the palette
    if (d[i + 3] < 128) continue;
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    hist.set(key, (hist.get(key) || 0) + 1);
  }
  const pal = [...hist].filter(([, n]) => n > S * S * 0.0005).map(([k]) => [k >> 16, (k >> 8) & 255, k & 255]);
  const ink = pxHex(st.ink || "#1A1A1A");
  if (!pal.some((c) => c.every((v, j) => Math.abs(v - ink[j]) < 6))) pal.push(ink);
  const nearCache = new Map();
  let lastKey = -1, lastV = 0; // neighbouring samples are nearly always the same colour
  const near = (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    if (key === lastKey) return lastV;
    lastKey = key;
    let v = nearCache.get(key);
    if (v !== undefined) return (lastV = v);
    if (v !== undefined) return v;
    let bd = 1e9; v = 0;
    for (let i = 0; i < pal.length; i++) { const c = pal[i], dd = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (dd < bd) { bd = dd; v = i; } }
    nearCache.set(key, v);
    return (lastV = v);
  };
  const inkI = near(ink[0], ink[1], ink[2]);
  const kinds = Object.keys(PX_MARK);
  const markOf = (i) => { for (let j = 0; j < kinds.length; j++) { const M = PX_MARK[kinds[j]]; if (Math.abs(q[i] - M[0]) + Math.abs(q[i + 1] - M[1]) + Math.abs(q[i + 2] - M[2]) < 12) return j; } return -1; };

  const NN = N * N;
  const cov = new Float32Array(NN), base = new Int16Array(NN).fill(-1), mark = new Int8Array(NN).fill(-1);
  const cnt = new Float32Array(pal.length), mk = new Float32Array(kinds.length);
  // Work in short slices so taps and slider drags keep painting while the pixels are worked out.
  let slice = performance.now();
  const pause = () => new Promise((r) => setTimeout(r, 0));
  for (let y = 0; y < N; y++) {
    if (performance.now() - slice > 12) { await pause(); slice = performance.now(); }
    for (let x = 0; x < N; x++) {
    cnt.fill(0); mk.fill(0);
    let tot = 0;
    for (let sy = 0; sy < SS; sy++) {
      let i = ((y * SS + sy) * S + x * SS) * 4;
      for (let sx = 0; sx < SS; sx++, i += 4) {
        if (d[i + 3] < 128) continue;
        tot++; cnt[near(d[i], d[i + 1], d[i + 2])]++;
        if (q[i] !== d[i] || q[i + 1] !== d[i + 1] || q[i + 2] !== d[i + 2]) { const m = markOf(i); if (m >= 0) mk[m]++; }
      }
    }
    const c = y * N + x;
    if (!tot || tot < SS * SS * 0.5) continue; // outside the frame shape (or transparent)
    let best = -1, bn = -1;
    for (let k = 0; k < pal.length; k++) if (k !== inkI && cnt[k] > bn) { bn = cnt[k]; best = k; }
    base[c] = bn > 0 ? best : inkI; cov[c] = cnt[inkI] / tot;
    let mj = 0; for (let j = 1; j < kinds.length; j++) if (mk[j] > mk[mj]) mj = j;
    if (mk[mj] / tot > 0.45) mark[c] = mj;
    }
  }

  const on = new Uint8Array(NN), may = new Uint8Array(NN);
  for (let i = 0; i < NN; i++) { if (base[i] < 0) continue; if (cov[i] >= R.solid) on[i] = 1; else if (cov[i] >= R.t) { on[i] = 1; may[i] = 1; } }
  pxThin(on, may, N);
  const lon = new Uint8Array(NN), lmay = new Uint8Array(NN);
  for (let i = 0; i < NN; i++) if (on[i] && cov[i] >= 0.5 && 1 - cov[i] >= R.tl) { lon[i] = 1; lmay[i] = 1; }
  pxThin(lon, lmay, N);

  const shades = new Map();
  const shade = (b, k) => {
    const key = b * 100 + Math.round(k * 100);
    if (!shades.has(key)) { pal.push(pal[b].map((v, j) => Math.round(v + (ink[j] - v) * k))); shades.set(key, pal.length - 1); }
    return shades.get(key);
  };
  const data = new Uint8ClampedArray(NN * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    if (base[i] < 0) continue;
    const b = base[i], m = mark[i] >= 0 ? kinds[mark[i]] : null;
    let v;
    if (lon[i]) v = b;
    else if (on[i]) v = inkI;
    else if (!m) v = b;
    else if (m === "dots" || m === "hatch") v = shade(b, PX_PATTERN[m](x, y) ? 0.5 : 0.16);
    else v = PX_PATTERN[m](x, y) ? inkI : b;
    const c = pal[v];
    data[i * 4] = c[0]; data[i * 4 + 1] = c[1]; data[i * 4 + 2] = c[2]; data[i * 4 + 3] = 255;
  }
  return { N, data };
}

function pixelCanvas(px, size = px.N) {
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
function pixelSvg(px, size) {
  const { N, data } = px, byColor = new Map();
  for (let y = 0; y < N; y++) {
    let x = 0;
    while (x < N) {
      const i = (y * N + x) * 4;
      if (data[i + 3] < 128) { x++; continue; }
      const col = "#" + [data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("");
      let e = x + 1;
      while (e < N) { const j = (y * N + e) * 4; if (data[j + 3] < 128 || data[j] !== data[i] || data[j + 1] !== data[i + 1] || data[j + 2] !== data[i + 2]) break; e++; }
      byColor.set(col, (byColor.get(col) || "") + `M${x} ${y}h${e - x}v1h${x - e}z`);
      x = e;
    }
  }
  const paths = [...byColor].map(([col, dd]) => `<path fill="${col}" d="${dd}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="${size}" height="${size}" shape-rendering="crispEdges">${paths}</svg>`;
}
