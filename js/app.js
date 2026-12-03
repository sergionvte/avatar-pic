"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  // Weighted pick: [[value, weight], ...]
  const wpick = (list) => { let r = Math.random() * list.reduce((s, [, w]) => s + w, 0); for (const [v, w] of list) { if ((r -= w) < 0) return v; } return list[0][0]; };
  const ids = (cat) => Object.keys(cat);

  // Pickers shown in each tab. kind: (none) = part thumbnails, "tone" = ink tone swatches,
  // "gaze" = segmented control, "traits" = proportion sliders. `when` hides a group with no effect now.
  const hasBeard = (s) => s.beard !== "ninguna" || s.mustache !== "ninguno";
  const GROUPS = [
    { tab: "face", key: "face" }, { tab: "face", key: "ears" },
    { tab: "face", key: "eyes" }, { tab: "face", key: "gaze", kind: "gaze", when: (s) => !["felices", "dormidos"].includes(s.eyes) },
    { tab: "face", key: "brows" }, { tab: "face", key: "nose" }, { tab: "face", key: "mouth" },
    { tab: "face", key: "lines" }, { tab: "face", key: "freckles" }, { tab: "face", key: "blush" },
    { tab: "face", key: "dimples" }, { tab: "face", key: "traits", kind: "traits" },
    { tab: "hair", key: "hair" }, { tab: "hair", key: "hairVar", kind: "hairVar", when: (s) => (pick(HAIRS, s.hair).vars || []).length > 1 },
    { tab: "hair", key: "hairTone", kind: "tone", when: (s) => s.hair !== "calvo" },
    { tab: "hair", key: "beard" }, { tab: "hair", key: "mustache" },
    { tab: "hair", key: "beardTone", kind: "tone", when: hasBeard },
    { tab: "extras", key: "glasses" }, { tab: "extras", key: "hat" },
    { tab: "extras", key: "hatTone", kind: "tone", when: (s) => !["ninguno", "corona"].includes(s.hat) },
    { tab: "extras", key: "extra" }, { tab: "extras", key: "earrings" },
    { tab: "clothes", key: "shirt" }, { tab: "clothes", key: "shirtTone", kind: "tone" },
  ];
  // Pixel art: groups with no sprites, and the proportions the sprites follow (the rest are greyed out).
  const PX_HIDE = ["hairVar", "lines", "dimples"];
  const PX_TRAITS = ["eyeGap", "featY", "faceW"];
  // Fields whose first swatch means "automatic" (stored as "").
  const AUTO = { beardTone: "sameAsHair", decoColor: "autoDeco" };

  // ---------- state ----------
  const APP_DEFAULTS = { tab: "face", profile: false, transparent: false, exportSize: 1024, locks: {} };
  let state = Object.assign({}, DEFAULT_AVATAR, APP_DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem("avatar-pic-state") || "null");
    if (saved && typeof saved === "object") state = Object.assign(state, saved);
  } catch (e) { /* storage unavailable */ }
  const fromHash = readHash();
  if (fromHash) Object.assign(state, fromHash);
  sanitize(state);
  let persistTimer = 0;
  const persist = () => {
    clearTimeout(persistTimer);
    persistTimer = setTimeout(() => { try { localStorage.setItem("avatar-pic-state", JSON.stringify(state)); } catch (e) {} }, 300);
  };

  function sanitize(s) {
    if (s.lines === "hoyuelos") { s.lines = "ninguna"; if (!s.dimples || s.dimples === "ninguno") s.dimples = "sonrisa"; } // dimples got their own group
    for (const [key, cat] of Object.entries(CATALOG)) if (!(s[key] in cat)) s[key] = DEFAULT_AVATAR[key];
    for (const key of Object.keys(COLOR_FIELDS)) if (!isHex(s[key]) && !(key in AUTO && s[key] === "")) s[key] = DEFAULT_AVATAR[key];
    for (const key of TONE_FIELDS) if (!(s[key] in TONES) && !(key in AUTO && s[key] === "")) s[key] = DEFAULT_AVATAR[key];
    for (const key of Object.keys(TRAITS)) s[key] = Math.round(clampTrait(key, s[key] ?? TRAITS[key][2]));
    if (!(s.gaze in GAZES)) s.gaze = DEFAULT_AVATAR.gaze;
    const nVars = (pick(HAIRS, s.hair).vars || [0]).length;
    s.hairVar = Math.max(0, Math.min(nVars - 1, Math.round(+s.hairVar || 0)));
    if (!(s.stroke in STROKES)) s.stroke = DEFAULT_AVATAR.stroke;
    if (!(s.shape in SHAPES)) s.shape = DEFAULT_AVATAR.shape;
    if (!(s.decoStrength in DECO_STRENGTH)) s.decoStrength = DEFAULT_AVATAR.decoStrength;
    for (const k of ["wobble", "weight"]) s[k] = Number.isFinite(+s[k]) ? Math.max(0, Math.min(100, Math.round(+s[k]))) : DEFAULT_AVATAR[k];
    s.zoom = Number.isFinite(+s.zoom) && +s.zoom > 0 ? Math.max(ZOOM_RANGE[0], Math.min(ZOOM_RANGE[1], Math.round(+s.zoom))) : DEFAULT_AVATAR.zoom;
    s.seed = Math.abs(Math.round(+s.seed || 0)) % 997;
    if ("paper" in s) { if (s.paper === true) s.texture = "grano"; delete s.paper; } // was a checkbox
    for (const k of ["shading", "pixel", "noseFlip", "mouthFlip"]) s[k] = !!s[k];
    delete s.pixelRes; // pixel art used to be a conversion with a size
    if (!EXPORT_SIZES.includes(+s.exportSize)) s.exportSize = 1024;
    s.exportSize = +s.exportSize;
    if (!s.locks || typeof s.locks !== "object") s.locks = {};
    return s;
  }
  const designState = (st = state) => Object.fromEntries(DESIGN_KEYS.map((k) => [k, st[k]]));
  const sameDesign = (a, b) => DESIGN_KEYS.every((k) => a[k] === b[k]);

  // ---------- preview ----------
  const preview = $("preview"), viewport = $("viewport");
  const PHONE_MQ = matchMedia("(max-width: 899px) and (orientation: portrait), (max-width: 599px)");
  let bigPreview = false;
  function fitPreview() {
    let size;
    if (PHONE_MQ.matches) {
      const h = bigPreview ? Math.max(260, innerHeight * 0.52) : Math.min(340, Math.max(170, innerHeight * 0.32));
      viewport.style.height = Math.round(Math.min(h, viewport.clientWidth)) + "px";
      size = Math.min(viewport.clientWidth, viewport.clientHeight) - 8;
    } else {
      viewport.style.height = "";
      const box = viewport.getBoundingClientRect();
      size = Math.min(box.width, box.height, 820) - 16;
    }
    preview.style.width = preview.style.height = Math.max(120, Math.floor(size)) + "px";
  }
  // Pixel art: hand-made 64×64 sprites (js/pixel.js), drawn on a canvas scaled without smoothing.
  function drawArt() {
    document.body.classList.toggle("is-pixel", !!state.pixel);
    if (state.pixel) { const cv = PX.canvas(PX.art(state)); cv.className = "px"; cv.setAttribute("role", "img"); preview.replaceChildren(cv); }
    else preview.innerHTML = renderAvatar(state, { uid: "main" });
  }
  function draw() {
    drawArt();
    preview.classList.toggle("is-profile", state.profile);
    preview.classList.toggle("is-transparent", state.transparent);
    preview.dataset.shape = state.shape;
    $("meta").textContent = t("meta", state.exportSize, state.transparent);
    syncVisibility();
    scheduleThumbs();
    persist();
  }
  // Light redraw while dragging a slider (thumbnails catch up after a pause).
  function quickDraw() { drawArt(); persist(); scheduleThumbs(200); }

  // ---------- thumbnails (only the open tab's are drawn) ----------
  let thumbsFrame = 0, thumbsTimer = 0;
  function scheduleThumbs(delay = 0) {
    cancelAnimationFrame(thumbsFrame); clearTimeout(thumbsTimer);
    const run = () => { thumbsFrame = requestAnimationFrame(drawThumbs); };
    if (delay) thumbsTimer = setTimeout(run, delay); else run();
  }
  // Tiles are drawn only when on (or near) screen, and in slices of ~10 ms so taps stay responsive.
  const thumbIO = new IntersectionObserver((entries) => {
    let any = false;
    for (const e of entries) { e.target._near = e.isIntersecting; any = any || e.isIntersecting; }
    if (any) scheduleThumbs();
  }, { rootMargin: "600px 0px" });
  const THUMB_IGNORE = ["wobble", "seed", "texture"]; // never visible in a thumbnail (texture tiles carry their own id)
  const FULL_FRAME = ["deco", "texture"];
  const thumbSig = (st) => JSON.stringify(DESIGN_KEYS.filter((k) => !THUMB_IGNORE.includes(k)).map((k) => st[k]));
  function drawThumbs() {
    const t0 = performance.now();
    for (const fs of document.querySelectorAll("fieldset[data-parts]")) {
      if (fs.hidden) continue;
      const key = fs.dataset.parts;
      const vb = FULL_FRAME.includes(key) ? "0 0 512 512" : zoomBox(CROPS[key]);
      const fx = key === "stroke" || key === "texture"; // these pickers show the effect itself
      for (const tile of fs.querySelectorAll(".tile")) {
        if (!tile._observed) { tile._observed = true; thumbIO.observe(tile); }
        if (!tile._near) continue; // drawn when scrolled into view
        const id = tile.dataset.id;
        // Straight head so the fixed crops frame each feature.
        // Stroke and paper tiles (filtered, costly) use a fixed sample face, so "Surprise me" or a new feature
        // doesn't redraw them: the stroke ones follow only your line weight, the paper ones your colours and stroke.
        const base = key === "stroke" ? Object.assign({}, DEFAULT_AVATAR, { weight: state.weight })
          : key === "texture" ? Object.assign({}, DEFAULT_AVATAR, { bg: state.bg, ink: state.ink, weight: state.weight, stroke: state.stroke }) : state;
        const st = Object.assign({}, base, { [key]: key === "hairVar" ? +id : id, tilt: 0, zoom: DEFAULT_AVATAR.zoom });
        if (key === "deco" || key === "stroke") st.texture = "ninguno";
        if (fx) st.wobble = 50;
        if (key === "ears" || key === "earrings") Object.assign(st, { hair: "calvo", hat: "ninguno", extra: "ninguno" }); // long hair would hide them
        const sig = thumbSig(st) + vb;
        if (tile._sig === sig) continue; // unchanged: keep the drawing
        tile._sig = sig;
        if (state.pixel && !fx) { tile.querySelector(".art").innerHTML = `<img class="px" alt="" src="${PX.thumb(st, key)}">`; continue; }
        const svg = renderAvatar(st, { uid: `t-${key}-${id}`, viewBox: vb, thumb: true, fx });
        // Filtered tiles go in as images: rasterised once, instead of re-running the filters on every repaint.
        tile.querySelector(".art").innerHTML = fx ? `<img alt="" decoding="async" src="data:image/svg+xml,${encodeURIComponent(svg)}">` : svg;
        if (performance.now() - t0 > 10) { scheduleThumbs(); return; } // continue next frame
      }
    }
  }

  // ---------- building the panel ----------
  function lockButton(fs, lockKey, label) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "lock"; b.dataset.lock = lockKey;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path class="shackle" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    b.addEventListener("click", () => {
      state.locks[lockKey] = !state.locks[lockKey];
      syncLocks(); persist();
      setStatus(t(state.locks[lockKey] ? "locked" : "unlocked", label));
    });
    fs.querySelector("legend").append(b);
  }

  // Mirror toggle for asymmetric features (nose, mouth): stored as <key>Flip.
  function flipButton(fs, key, label) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "flip"; b.dataset.flip = key + "Flip";
    b.title = t("flip"); b.setAttribute("aria-label", `${t("flip")}: ${label}`);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18" stroke-dasharray="2 2.2"/><path d="M9 7 3 17h6z"/><path class="r" d="M15 7l6 10h-6z"/></svg>';
    b.addEventListener("click", () => { state[key + "Flip"] = !state[key + "Flip"]; syncInputs(); draw(); });
    fs.querySelector("legend").append(b);
  }

  function buildParts(fs, key) {
    const grid = document.createElement("div");
    grid.className = "tiles tiles-" + key;
    let group = null;
    for (const [id, part] of Object.entries(CATALOG[key])) {
      if (part.g && part.g !== group && key === "deco") {
        group = part.g;
        const h = document.createElement("p"); h.className = "tiles-head"; h.textContent = tn(DECO_GROUPS[group]);
        grid.append(h);
      }
      const lab = document.createElement("label");
      lab.className = "tile" + (PX.has(key, id) ? "" : " no-px"); lab.dataset.id = id; // hidden in pixel art
      const inp = document.createElement("input");
      inp.type = "radio"; inp.name = key; inp.value = id;
      inp.addEventListener("change", () => { state[key] = id; if (key === "hair") state.hairVar = 0; draw(); });
      const art = document.createElement("span"); art.className = "art"; art.setAttribute("aria-hidden", "true");
      const name = document.createElement("span"); name.className = "name"; name.textContent = tn(part.n);
      lab.append(inp, art, name);
      grid.append(lab);
    }
    fs.append(grid);
  }

  // Variants of the chosen hairstyle: the tiles are rebuilt whenever the hairstyle changes.
  function syncHairVars() {
    const fs = document.querySelector("fieldset[data-parts='hairVar']");
    if (!fs) return;
    let grid = fs.querySelector(".tiles");
    if (grid && grid._for !== state.hair) { grid.remove(); grid = null; }
    if (!grid) {
      grid = document.createElement("div");
      grid.className = "tiles tiles-hairVar"; grid._for = state.hair;
      (pick(HAIRS, state.hair).vars || []).forEach((v, i) => {
        const lab = document.createElement("label");
        lab.className = "tile"; lab.dataset.id = String(i);
        const inp = document.createElement("input");
        inp.type = "radio"; inp.name = "hairVar"; inp.value = String(i);
        inp.addEventListener("change", () => { state.hairVar = i; draw(); });
        const art = document.createElement("span"); art.className = "art"; art.setAttribute("aria-hidden", "true");
        const name = document.createElement("span"); name.className = "name"; name.textContent = tn(v.n);
        lab.append(inp, art, name);
        grid.append(lab);
      });
      fs.append(grid);
    }
    grid.querySelectorAll("input").forEach((i) => { i.checked = +i.value === state.hairVar; });
  }

  // Swatch row: colours (background, line) or ink tones (shown as black / hatched / dotted / white chips).
  function buildSwatches(fs, key, isTone) {
    const box = document.createElement("div");
    box.className = "swatches"; box.dataset.key = key;
    const add = (value, label, cls) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "swatch" + (cls ? " " + cls : "");
      b.dataset.value = value;
      if (!isTone && value) b.style.background = value;
      b.setAttribute("aria-label", label); b.title = label;
      b.addEventListener("click", () => { state[key] = value; syncInputs(); draw(); });
      box.append(b);
    };
    if (key in AUTO) add("", t(AUTO[key]), "auto");
    if (isTone) { for (const [id, tn_] of Object.entries(TONES)) add(id, tn(tn_.n), "tone tone-" + id); }
    else {
      COLOR_FIELDS[key].forEach((hex) => add(hex, t("colorN", hex.toUpperCase())));
      const custom = document.createElement("input");
      custom.type = "color"; custom.className = "custom";
      custom.setAttribute("aria-label", t("customColor")); custom.title = t("customColor");
      custom.addEventListener("input", (e) => { state[key] = e.target.value; syncSwatches(); quickDraw(); });
      box.append(custom);
    }
    fs.append(box);
  }

  function buildTraits(fs) {
    for (const [k, [lo, hi]] of Object.entries(TRAITS)) {
      const row = document.createElement("div"); row.className = "slider" + (PX_TRAITS.includes(k) ? "" : " px-off");
      const lab = document.createElement("label"); lab.htmlFor = "tr-" + k; lab.textContent = t("tr_" + k);
      const out = document.createElement("output"); out.id = "tr-" + k + "Out";
      const inp = document.createElement("input");
      inp.type = "range"; inp.id = "tr-" + k; inp.min = lo; inp.max = hi; inp.step = 1; inp.dataset.trait = k;
      inp.addEventListener("input", (e) => { state[k] = +e.target.value; out.textContent = traitText(k); paintRange(e.target); quickDraw(); });
      row.append(lab, out, inp);
      fs.append(row);
    }
    const b = document.createElement("div"); b.className = "stack";
    const reset = document.createElement("button"); reset.type = "button"; reset.className = "ghost small"; reset.textContent = t("traitsReset");
    reset.addEventListener("click", () => { checkpoint(); for (const k in TRAITS) state[k] = TRAITS[k][2]; syncInputs(); draw(); setStatus(t("traitsResetDone"), { undo: true }); });
    b.append(reset); fs.append(b);
  }
  // Slider readout: degrees for the tilt, a signed offset or a percentage for the rest.
  const traitText = (k) => { const v = state[k], d = TRAITS[k][2]; return k === "tilt" ? `${v}°` : d === 100 ? `${v}%` : (v > 0 ? "+" : "") + v; };

  function segment(box, name, entries, get, set) {
    for (const [value, label] of entries) {
      const id = `${name}-${value}`;
      const inp = document.createElement("input");
      inp.type = "radio"; inp.name = name; inp.id = id; inp.value = value;
      inp.addEventListener("change", () => { set(value); draw(); });
      const lab = document.createElement("label"); lab.htmlFor = id; lab.textContent = label;
      box.append(inp, lab);
    }
    segs.push(() => { const v = String(get()); box.querySelectorAll("input").forEach((i) => { i.checked = i.value === v; }); });
  }
  const segs = [];

  function buildUI() {
    const host = $("groups");
    for (const g of GROUPS) {
      const fs = document.createElement("fieldset");
      fs.className = "group" + (PX_HIDE.includes(g.key) ? " px-hide" : ""); fs.dataset.tab = g.tab; fs.dataset.key = g.key;
      const lg = document.createElement("legend");
      const title = document.createElement("span"); title.textContent = t("g_" + g.key);
      lg.append(title); fs.append(lg);
      if (g.kind === "tone") buildSwatches(fs, g.key, true);
      else if (g.kind === "traits") buildTraits(fs);
      else if (g.kind === "hairVar") fs.dataset.parts = "hairVar";
      else if (g.kind === "gaze") {
        const box = document.createElement("div"); box.className = "seg full gaze"; box.setAttribute("role", "radiogroup"); fs.append(box);
        segment(box, "gaze", Object.entries(GAZES).map(([k, v]) => [k, tn(v.n)]), () => state.gaze, (v) => { state.gaze = v; });
      } else { fs.dataset.parts = g.key; buildParts(fs, g.key); }
      if (g.key === "nose" || g.key === "mouth") flipButton(fs, g.key, t("g_" + g.key));
      if (g.key in LOCKS) lockButton(fs, g.key, t("g_" + g.key));
      host.append(fs);
    }
    // Static groups in the Style tab.
    for (const fs of document.querySelectorAll("fieldset[data-tab='style'][data-color]")) buildSwatches(fs, fs.dataset.color, false);
    const deco = document.querySelector("fieldset[data-parts='deco']"); buildParts(deco, "deco"); deco.append($("decoStrengthBox")); // strength below the patterns
    const bgFs = document.querySelector("fieldset[data-lock='bg']"); lockButton(bgFs, "bg", t("bgLegend"));
    // Stroke and paper pickers: tiles that show the effect (stroke tiles go first in their fieldset).
    const strokeFs = $("strokeFs"); strokeFs.dataset.parts = "stroke"; buildParts(strokeFs, "stroke");
    const strokeTiles = strokeFs.querySelector(".tiles"); strokeTiles.classList.add("px-off");
    strokeFs.insertBefore(strokeTiles, strokeFs.querySelector("legend").nextSibling);
    buildParts(document.querySelector("fieldset[data-parts='texture']"), "texture");
    segment($("shapeSeg"), "shape", Object.entries(SHAPES).map(([k, v]) => [k, tn(v.n)]), () => state.shape, (v) => { state.shape = v; });
    segment($("decoStrengthSeg"), "decoStrength", Object.entries(DECO_STRENGTH).map(([k, v]) => [k, tn(v.n)]), () => state.decoStrength, (v) => { state.decoStrength = v; });
    segment($("sizeSeg"), "size", EXPORT_SIZES.map((s) => [String(s), `${s} px`]), () => state.exportSize, (v) => { state.exportSize = +v; });
  }

  // ---------- syncing controls ----------
  function syncSwatches() {
    for (const box of document.querySelectorAll(".swatches")) {
      const key = box.dataset.key, v = state[key];
      let hit = false;
      for (const b of box.querySelectorAll(".swatch")) { const on = b.dataset.value.toLowerCase() === String(v).toLowerCase(); b.setAttribute("aria-pressed", on); hit = hit || on; }
      const custom = box.querySelector(".custom");
      if (custom) { custom.value = isHex(v) ? v : "#000000"; custom.classList.toggle("on", !hit); }
    }
  }
  function syncLocks() {
    for (const b of document.querySelectorAll("button.lock")) {
      const on = !!state.locks[b.dataset.lock];
      const label = b.closest("legend").firstChild.textContent;
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", t(on ? "unlock" : "lock", label)); b.title = b.getAttribute("aria-label");
    }
  }
  function syncVisibility() {
    syncHairVars();
    for (const fs of document.querySelectorAll("fieldset.group")) {
      const g = fs.dataset.key && GROUPS.find((x) => x.key === fs.dataset.key);
      fs.hidden = fs.dataset.tab !== state.tab || !!(g && g.when && !g.when(state));
    }
    document.querySelectorAll(".tabs [role=tab]").forEach((b) => { const on = b.dataset.tab === state.tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    $("favEmpty").hidden = loadList("avatar-pic-favs").length > 0;
    $("recentEmpty").hidden = loadList("avatar-pic-recent").length > 0;
  }
  function paintRange(el) { el.style.setProperty("--p", ((el.value - el.min) / (el.max - el.min)) * 100 + "%"); }
  function syncInputs() {
    for (const key of Object.keys(CATALOG)) document.querySelectorAll(`input[name="${key}"]`).forEach((i) => { i.checked = i.value === state[key]; });
    segs.forEach((f) => f());
    syncSwatches(); syncLocks();
    for (const k of ["wobble", "weight"]) { $(k).value = state[k]; $(k + "Out").textContent = state[k]; paintRange($(k)); }
    $("zoom").value = state.zoom; $("zoomOut").textContent = state.zoom + "%"; paintRange($("zoom"));
    for (const k of Object.keys(TRAITS)) { const el = $("tr-" + k); el.value = state[k]; $("tr-" + k + "Out").textContent = traitText(k); paintRange(el); }
    for (const k of ["shading", "transparent", "profile", "pixel"]) $(k).checked = !!state[k];
    document.querySelectorAll("button.flip").forEach((b) => b.setAttribute("aria-pressed", String(!!state[b.dataset.flip])));
  }

  function setTab(tab) { state.tab = tab; $("panel").scrollTop = 0; syncVisibility(); scheduleThumbs(); persist(); }

  // ---------- randomness ----------
  const isLocked = (key) => Object.entries(LOCKS).some(([g, keys]) => state.locks[g] && keys.includes(key));
  // A value around the default; most faces stay near it, a few get pushed to the edges.
  const nearDefault = (k) => {
    const [lo, hi, def, spread] = TRAITS[k];
    const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // roughly −1…1, centred
    return Math.round(Math.max(lo, Math.min(hi, def + g * spread * 1.6)));
  };
  // Tones and proportions: what "Vary" changes (same parts, another character).
  function randomLook(s) {
    const set = (k, v) => { if (!isLocked(k)) s[k] = v; };
    for (const k of Object.keys(TRAITS)) set(k, nearDefault(k));
    set("gaze", wpick([["centro", 3], ["izquierda", 1.5], ["derecha", 1.5], ["arriba", 0.6], ["abajo", 0.8]]));
    set("hairTone", wpick([["negro", 7], ["rayado", 1], ["puntos", 0.8], ["blanco", 1.2]]));
    set("beardTone", Math.random() < 0.8 ? "" : rnd(ids(TONES)));
    set("hatTone", rnd(ids(TONES)));
    set("shirtTone", wpick([["blanco", 4], ["negro", 2], ["rayado", 0.8], ["puntos", 0.6]]));
    set("bg", Math.random() < 0.5 ? "#FFFFFF" : rnd(BGS.slice(0, -1)));
    set("decoColor", Math.random() < 0.75 ? "" : rnd(DECO_COLORS));
  }
  // While in pixel art, random picks only use parts that have a sprite.
  const okP = (key, id) => !state.pixel || PX.has(key, id);
  const rndP = (key, list) => { const l = list.filter((id) => okP(key, id)); return l.length ? rnd(l) : DEFAULT_AVATAR[key]; };
  const wpickP = (key, list) => { const l = list.filter(([id]) => okP(key, id)); return l.length ? wpick(l) : DEFAULT_AVATAR[key]; };
  function randomAvatar() {
    const s = Object.assign({}, state);
    const set = (k, v) => { if (!isLocked(k)) s[k] = v; };
    set("face", rndP("face", ids(FACES)));
    set("ears", wpickP("ears", [["normales", 8], ["pequenas", 1.5], ["grandes", 1.2], ["salidas", 1], ["duende", 0.3]]));
    set("eyes", wpickP("eyes", [["abiertos", 1.5], ["puntos", 6], ["grandes", 1.2], ["entrecerrados", 1.2], ["felices", 1.2], ["relajados", 1.5], ["pestanas", 1.5], ["sorprendidos", 0.6], ["dormidos", 0.5], ["guino", 0.8], ["cansados", 1], ["brillantes", 2], ["rayitas", 1.2], ["aburridos", 1], ["desconfiado", 0.8], ["lagrima", 0.5]]));
    set("brows", wpickP("brows", ids(BROWS).map((id) => [id, id === "ninguna" ? 0.2 : id === "natural" ? 3 : id === "esceptica" ? 1.5 : 1])));
    set("nose", rndP("nose", ids(NOSES)));
    set("noseFlip", Math.random() < 0.25);
    set("mouthFlip", Math.random() < 0.25);
    set("mouth", wpickP("mouth", [["picara", 2], ["sonrisa", 3], ["risa", 1.5], ["ladeada", 1.5], ["neutral", 1.5], ["mueca", 0.6], ["silbido", 0.6], ["sorpresa", 0.5], ["lengua", 0.7], ["triste", 0.4], ["labios", 1], ["dientes", 0.8], ["nerviosa", 0.7], ["torcida", 1.2], ["colmillo", 0.8], ["beso", 0.6], ["mordida", 0.6], ["chimuela", 0.7], ["sonrisota", 1.2], ["timida", 0.8], ["carcajada", 0.6], ["asco", 0.4], ["conejo", 0.6], ["puchero", 0.5]]));
    set("lines", Math.random() < 0.55 ? "ninguna" : rndP("lines", ids(LINES).slice(1)));
    set("freckles", wpickP("freckles", [["ninguna", 5], ["pocas", 1.6], ["muchas", 1.2], ["lunar", 1]]));
    set("blush", wpickP("blush", [["ninguno", 6], ["rayitas", 1.5], ["sombra", 1.2], ["espiral", 0.5]]));
    set("dimples", wpickP("dimples", [["ninguno", 6], ["sonrisa", 1.2], ["cachetes", 0.8], ["uno", 0.6]]));
    set("hair", wpickP("hair", ids(HAIRS).map((id) => [id, id === "calvo" ? 0.5 : 1])));
    set("hairVar", Math.floor(Math.random() * (pick(HAIRS, s.hair).vars || [0]).length));
    set("beard", Math.random() < 0.55 ? "ninguna" : rndP("beard", ids(BEARDS).slice(1)));
    set("mustache", Math.random() < 0.65 ? "ninguno" : rndP("mustache", ids(MUSTACHES).slice(1)));
    set("glasses", Math.random() < 0.5 ? "ninguno" : rndP("glasses", ids(GLASSES).slice(1)));
    set("hat", Math.random() < 0.65 ? "ninguno" : rndP("hat", ids(HATS).slice(1)));
    set("extra", Math.random() < 0.6 ? "ninguno" : rndP("extra", ids(EXTRAS).slice(1)));
    set("earrings", Math.random() < 0.7 ? "ninguno" : rndP("earrings", ids(EARRINGS).slice(1)));
    set("shirt", rndP("shirt", ids(SHIRTS)));
    set("deco", Math.random() < 0.5 ? "ninguno" : rndP("deco", ids(DECOS).slice(1)));
    set("decoStrength", wpickP("decoStrength", [["suave", 3], ["media", 2], ["fuerte", 1]]));
    randomLook(s);
    s.seed = Math.floor(Math.random() * 997);
    return s;
  }
  function randomize() {
    checkpoint();
    Object.assign(state, randomAvatar());
    pushRecent(designState());
    syncInputs(); draw();
    setStatus(t("randomized"), { undo: true });
  }
  function vary() {
    checkpoint();
    randomLook(state);
    syncInputs(); draw();
    setStatus(t("varied"), { undo: true });
  }

  // ---------- toast & undo ----------
  const undoStack = [];
  const checkpoint = () => { undoStack.push(designState()); if (undoStack.length > 40) undoStack.shift(); };
  function undo() {
    const prev = undoStack.pop();
    if (!prev) return;
    Object.assign(state, prev); sanitize(state); syncInputs(); draw();
    setStatus(t("undone"), { undo: undoStack.length > 0 });
  }
  let toastTimer = 0;
  function setStatus(msg, { ms = 3500, undo: canUndo = false } = {}) {
    $("status").textContent = msg;
    $("undo").hidden = !canUndo;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    if (ms) toastTimer = setTimeout(() => $("toast").classList.remove("show"), canUndo ? Math.max(ms, 6000) : ms);
  }

  // ---------- favourites, recents & links ----------
  function loadList(name) { try { const f = JSON.parse(localStorage.getItem(name) || "[]"); return Array.isArray(f) ? f.filter((x) => x && typeof x.s === "object") : []; } catch (e) { return []; } }
  function storeList(name, f) { try { localStorage.setItem(name, JSON.stringify(f)); return true; } catch (e) { return false; } }
  function applyDesign(s, msg) { checkpoint(); Object.assign(state, s); sanitize(state); syncInputs(); draw(); setStatus(msg, { undo: true }); }

  function addFav() {
    const favs = loadList("avatar-pic-favs"), cur = designState();
    if (favs.some((f) => sameDesign(Object.assign({}, DEFAULT_AVATAR, f.s), cur))) { setStatus(t("favDup")); return; }
    favs.unshift({ s: cur, at: Date.now() });
    if (storeList("avatar-pic-favs", favs.slice(0, 120))) { renderLists(); setStatus(t("favSaved")); }
    else setStatus(t("favFail"));
  }
  function pushRecent(s) {
    const list = loadList("avatar-pic-recent").filter((f) => !sameDesign(Object.assign({}, DEFAULT_AVATAR, f.s), s));
    list.unshift({ s, at: Date.now() });
    storeList("avatar-pic-recent", list.slice(0, 24));
    renderLists();
  }
  function renderList(boxId, name, openLabel, canDelete) {
    const list = loadList(name), box = $(boxId);
    box.replaceChildren(...list.map((f, i) => {
      const s = sanitize(Object.assign({}, DEFAULT_AVATAR, APP_DEFAULTS, f.s));
      const wrap = document.createElement("div"); wrap.className = "fav";
      const open = document.createElement("button"); open.type = "button"; open.className = "open"; open.setAttribute("aria-label", t(openLabel, i + 1));
      open.innerHTML = s.pixel ? `<img class="px" alt="" src="${PX.canvas(PX.art(s)).toDataURL()}">` : renderAvatar(s, { uid: `${boxId}${i}`, thumb: true });
      open.addEventListener("click", () => applyDesign(designState(s), t("favApplied")));
      wrap.append(open);
      if (canDelete) {
        const del = document.createElement("button"); del.type = "button"; del.className = "del"; del.textContent = "×"; del.setAttribute("aria-label", t("favDel", i + 1));
        del.addEventListener("click", () => { const all = loadList(name); all.splice(i, 1); storeList(name, all); renderLists(); setStatus(t("favDeleted")); });
        wrap.append(del);
      }
      return wrap;
    }));
  }
  function renderLists() {
    renderList("favs", "avatar-pic-favs", "favOpen", true);
    renderList("recents", "avatar-pic-recent", "recentOpen", false);
    $("favEmpty").hidden = loadList("avatar-pic-favs").length > 0;
    $("recentEmpty").hidden = loadList("avatar-pic-recent").length > 0;
  }
  function exportFavs() {
    const favs = loadList("avatar-pic-favs");
    const blob = new Blob([JSON.stringify({ app: "avatar-pic", version: 1, favs }, null, 1)], { type: "application/json" });
    download(blob, "avatar-pic-favoritos.json");
    setStatus(t("favExported", favs.length));
  }
  async function importFavs(file) {
    try {
      const data = JSON.parse(await file.text());
      const incoming = (Array.isArray(data) ? data : data.favs || []).filter((f) => f && typeof f.s === "object");
      if (!incoming.length) throw new Error("empty");
      const favs = loadList("avatar-pic-favs");
      let added = 0;
      for (const f of incoming) {
        const s = designState(sanitize(Object.assign({}, DEFAULT_AVATAR, APP_DEFAULTS, f.s)));
        if (!favs.some((x) => sameDesign(Object.assign({}, DEFAULT_AVATAR, x.s), s))) { favs.push({ s, at: f.at || Date.now() }); added++; }
      }
      storeList("avatar-pic-favs", favs);
      renderLists(); setStatus(t("favImported", added));
    } catch (e) { setStatus(t("favImportFail"), { ms: 5000 }); }
  }

  function encode(obj) { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function readHash() {
    const m = /^#a=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!m) return null;
    try {
      const raw = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
      return raw && typeof raw === "object" ? Object.fromEntries(DESIGN_KEYS.filter((k) => k in raw).map((k) => [k, raw[k]])) : null;
    } catch (e) { return null; }
  }
  async function share() {
    const url = location.origin + location.pathname + "#a=" + encode(designState());
    history.replaceState(null, "", url);
    try { await navigator.clipboard.writeText(url); setStatus(t("linkCopied")); }
    catch (e) { setStatus(t("linkManual")); }
  }

  // ---------- export ----------
  const isTouch = (navigator.maxTouchPoints || 0) > 0 && matchMedia("(pointer: coarse)").matches;
  const fileTag = () => `avatar-pic-${state.hair}-${state.shirt}`;
  function download(blob, filename) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function rasterize(size) {
    if (state.pixel) {
      const cv = PX.canvas(PX.art(state, { transparent: state.transparent }), size);
      return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/png"));
    }
    const svg = renderAvatar(state, { uid: "x", size, transparent: state.transparent });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const cv = document.createElement("canvas"); cv.width = cv.height = size;
      cv.getContext("2d").drawImage(img, 0, 0, size, size);
      return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/png"));
    } finally { URL.revokeObjectURL(url); }
  }
  async function save() {
    const btn = $("save"), size = state.exportSize;
    btn.disabled = true; btn.setAttribute("aria-busy", "true"); setStatus(t("generating", size), { ms: 0 });
    try {
      const blob = await rasterize(size);
      const filename = `${fileTag()}-${size}.png`;
      if (isTouch && navigator.canShare) {
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file] }); setStatus(t("shared")); return; }
          catch (err) { if (err && err.name === "AbortError") { setStatus(t("cancelled")); return; } }
        }
        openSheet(blob); return;
      }
      download(blob, filename);
      setStatus(t("downloaded", filename));
    } catch (e) {
      setStatus(t("failed"), { ms: 6000 });
    } finally { btn.disabled = false; btn.removeAttribute("aria-busy"); }
  }
  async function saveSvg() {
    const svg = state.pixel ? PX.svg(PX.art(state, { transparent: state.transparent }), 512)
      : renderAvatar(state, { uid: "x", size: 512, transparent: state.transparent });
    const filename = `${fileTag()}.svg`;
    download(new Blob([svg], { type: "image/svg+xml" }), filename);
    setStatus(t("downloaded", filename));
  }
  let sheetUrl = null;
  function openSheet(blob) {
    if (sheetUrl) URL.revokeObjectURL(sheetUrl);
    sheetUrl = URL.createObjectURL(blob);
    $("sheetImg").src = sheetUrl; $("sheet").hidden = false;
    setStatus(t("sheetReady"), { ms: 5000 }); $("sheetClose").focus();
  }
  function closeSheet() { $("sheet").hidden = true; }

  // ---------- wiring ----------
  function wire() {
    const tabs = [...document.querySelectorAll(".tabs [role=tab]")];
    tabs.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
    document.querySelector(".tabs").addEventListener("keydown", (e) => {
      const i = tabs.findIndex((b) => b.dataset.tab === state.tab);
      const j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      const b = tabs[(j + tabs.length) % tabs.length]; setTab(b.dataset.tab); b.focus();
    });
    for (const k of ["wobble", "weight"]) $(k).addEventListener("input", (e) => {
      state[k] = +e.target.value; $(k + "Out").textContent = state[k]; paintRange(e.target);
      quickDraw();
    });
    $("zoom").addEventListener("input", (e) => { state.zoom = +e.target.value; $("zoomOut").textContent = state.zoom + "%"; paintRange(e.target); quickDraw(); });
    for (const k of ["shading", "transparent", "profile", "pixel"]) $(k).addEventListener("change", (e) => { state[k] = e.target.checked; draw(); });
    $("redraw").addEventListener("click", () => { checkpoint(); state.seed = (state.seed + 1 + Math.floor(Math.random() * 300)) % 997; draw(); setStatus(t("redrawn"), { undo: true }); });
    $("random").addEventListener("click", randomize);
    $("vary").addEventListener("click", vary);
    $("save").addEventListener("click", save);
    $("saveSvg").addEventListener("click", saveSvg);
    $("favAdd").addEventListener("click", addFav);
    $("share").addEventListener("click", share);
    $("favExport").addEventListener("click", exportFavs);
    $("favImport").addEventListener("click", () => $("favFile").click());
    $("favFile").addEventListener("change", (e) => { const f = e.target.files[0]; if (f) importFavs(f); e.target.value = ""; });
    $("reset").addEventListener("click", () => applyDesign(Object.assign({}, DEFAULT_AVATAR), t("restored")));
    $("undo").addEventListener("click", undo);
    $("sheetClose").addEventListener("click", closeSheet);
    $("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
    $("expand").addEventListener("click", () => {
      bigPreview = !bigPreview;
      $("expand").setAttribute("aria-pressed", bigPreview);
      $("expand").setAttribute("aria-label", t(bigPreview ? "shrink" : "enlarge"));
      fitPreview();
    });
    $("lang").addEventListener("click", () => { try { localStorage.setItem("avatar-pic-lang", EN ? "es" : "en"); } catch (e) {} location.reload(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("sheet").hidden) closeSheet();
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) && undoStack.length) {
        e.preventDefault(); undo();
      }
    });
    $("panel").addEventListener("submit", (e) => e.preventDefault());
    window.addEventListener("resize", fitPreview);
    PHONE_MQ.addEventListener && PHONE_MQ.addEventListener("change", fitPreview);
    window.addEventListener("hashchange", () => { const h = readHash(); if (h) applyDesign(h, t("fromLink")); });
  }

  translatePage();
  buildUI();
  syncInputs();
  wire();
  fitPreview();
  draw();
  renderLists();
  if (fromHash) setStatus(t("fromLink"));
})();
