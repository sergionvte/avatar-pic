"use strict";
// ---------- language ----------
// Spanish when the visitor's system is in Spanish, English otherwise; the header button overrides it.
const LANG = (() => {
  try { const l = localStorage.getItem("avatar-pic-lang"); if (l === "es" || l === "en") return l; } catch (e) {}
  const pref = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
  return /^es\b/i.test(pref) ? "es" : "en";
})();
document.documentElement.lang = LANG;
const EN = LANG === "en";

// UI strings: [es, en]; functions take arguments.
const STR = {
  tagline: ["Avatares a tinta, en blanco y negro y con carácter: elige cada detalle o deja que el azar te sorprenda.", "Black-and-white ink avatars with character: pick every detail or let chance surprise you."],
  previewLabel: ["Vista previa", "Preview"],
  profile: ["Ver como foto de perfil", "Show as profile picture"],
  tabFace: ["Cara", "Face"], tabHair: ["Pelo", "Hair"], tabExtras: ["Accesorios", "Accessories"], tabClothes: ["Ropa", "Clothes"],
  tabStyle: ["Estilo", "Style"], tabFav: ["Favoritos", "Favourites"],
  // group legends
  g_face: ["Forma de la cara", "Face shape"], g_ears: ["Orejas", "Ears"], g_dimples: ["Hoyuelos", "Dimples"], g_traits: ["Proporciones", "Proportions"], g_eyes: ["Ojos", "Eyes"],
  g_gaze: ["Mirada", "Gaze"], g_brows: ["Cejas", "Eyebrows"], g_nose: ["Nariz", "Nose"], g_mouth: ["Boca", "Mouth"],
  g_lines: ["Arrugas y marcas", "Lines & marks"], g_freckles: ["Pecas y lunares", "Freckles & moles"], g_blush: ["Mejillas", "Cheeks"],
  g_hair: ["Peinado", "Hairstyle"], g_hairVar: ["Variante", "Variant"], g_hairTone: ["Tono del pelo", "Hair tone"], g_beard: ["Barba", "Beard"], g_mustache: ["Bigote", "Moustache"],
  g_beardTone: ["Tono de barba y bigote", "Beard tone"], g_glasses: ["Lentes", "Glasses"], g_hat: ["Sombrero", "Hat"],
  g_hatTone: ["Tono del sombrero", "Hat tone"], g_extra: ["Algo que lo distinga", "Something personal"], g_earrings: ["Aretes", "Earrings"],
  g_shirt: ["Prenda", "Top"], g_shirtTone: ["Tono de la prenda", "Top tone"],
  tr_tilt: ["Inclinación de la cabeza", "Head tilt"], tr_eyeGap: ["Separación de los ojos", "Eye spacing"], tr_eyeSize: ["Tamaño de los ojos", "Eye size"],
  tr_featY: ["Altura de los rasgos", "Feature height"], tr_noseSize: ["Tamaño de la nariz", "Nose size"], tr_mouthW: ["Ancho de la boca", "Mouth width"],
  tr_faceW: ["Ancho de la cara", "Face width"], tr_faceH: ["Largo de la cara", "Face length"],
  traitsReset: ["Proporciones normales", "Default proportions"], traitsResetDone: ["Proporciones restablecidas.", "Proportions reset."],
  strokeLegend: ["Trazo", "Stroke"], wobble: ["Temblor", "Wobble"], weight: ["Grosor", "Weight"], shading: ["Sombra en el cuello", "Neck shadow"],
  redraw: ["Redibujar el trazo", "Redraw the lines"], inkLegend: ["Color de línea", "Line colour"], shapeLegend: ["Forma y tamaño", "Shape & size"], zoom: ["Tamaño del avatar", "Avatar size"],
  bgLegend: ["Fondo", "Background"], decoLegend: ["Decoración", "Decoration"], decoStrength: ["Intensidad del patrón", "Pattern strength"], exportLegend: ["Al descargar", "When downloading"],
  textureLegend: ["Textura del papel", "Paper texture"], pixelLegend: ["Pixel art", "Pixel art"],
  pixel: ["Modo pixel art (16 bits)", "Pixel-art mode (16-bit)"],
  pixelOff: ["En pixel art las piezas están dibujadas a mano, pixel por pixel: solo verás las que tienen versión pixel, y el trazo, la textura y algunas proporciones no aplican.", "In pixel art the parts are drawn by hand, pixel by pixel: you'll only see the ones with a pixel version, and stroke, texture and some proportions don't apply."],
  flip: ["Reflejar", "Mirror"], transparent: ["Fondo transparente", "Transparent background"],
  favAdd: ["Guardar este avatar", "Save this avatar"], share: ["Copiar enlace", "Copy link"], saveSvg: ["Descargar SVG", "Download SVG"],
  favEmpty: ["Guarda avatares para volver a ellos más tarde. Se quedan en este navegador.", "Save avatars to come back to them later. They stay in this browser."],
  recentLegend: ["Recientes", "Recent"], recentEmpty: ["Aquí aparecen los avatares que genera «Sorpréndeme».", "Avatars from “Surprise me” show up here."],
  backupLegend: ["Respaldo", "Backup"], favExport: ["Exportar favoritos", "Export favourites"], favImport: ["Importar favoritos", "Import favourites"],
  reset: ["Volver al avatar inicial", "Back to the starting avatar"],
  backupHint: ["Los favoritos viven en este navegador: si borras sus datos se pierden. Exporta un archivo para guardarlos o pasarlos a otro dispositivo.",
    "Favourites live in this browser: clearing its data deletes them. Export a file to keep them or move them to another device."],
  savePng: ["Guardar PNG", "Save PNG"], vary: ["Variar", "Vary"], varyTitle: ["Mismas piezas, otros tonos y proporciones", "Same parts, new tones and proportions"],
  random: ["Sorpréndeme", "Surprise me"], randomTitle: ["Avatar aleatorio (respeta los candados)", "Random avatar (keeps locked groups)"],
  undo: ["Deshacer", "Undo"], close: ["Cerrar", "Close"],
  sheetHint: ["Mantén pulsada la imagen y elige «Guardar en Fotos» (o clic derecho › Guardar imagen).", "Press and hold the image and choose “Save to Photos” (or right-click › Save image)."],
  enlarge: ["Ampliar vista previa", "Enlarge preview"], shrink: ["Reducir vista previa", "Shrink preview"],
  // dynamic
  lock: [(g) => `Bloquear «${g}» para Sorpréndeme y Variar`, (g) => `Lock “${g}” for Surprise me and Vary`],
  unlock: [(g) => `Desbloquear «${g}»`, (g) => `Unlock “${g}”`],
  locked: [(g) => `«${g}» bloqueado: el azar no lo cambiará.`, (g) => `“${g}” locked: randomness won't change it.`],
  unlocked: [(g) => `«${g}» desbloqueado.`, (g) => `“${g}” unlocked.`],
  sameAsHair: ["Igual que el pelo", "Same as hair"], autoDeco: ["Automático: el fondo un poco más oscuro", "Auto: the background a touch darker"],
  decoColorLegend: ["Color del patrón", "Pattern colour"],
  colorN: [(c) => `Color ${c}`, (c) => `Colour ${c}`], customColor: ["Otro color", "Other colour"],
  randomized: ["Avatar aleatorio.", "Random avatar."], varied: ["Otros tonos y proporciones.", "New tones and proportions."], redrawn: ["Trazo redibujado.", "Lines redrawn."],
  undone: ["Cambio deshecho.", "Change undone."], restored: ["Avatar inicial restaurado.", "Starting avatar restored."],
  favSaved: ["Avatar guardado en Favoritos.", "Avatar saved to Favourites."], favDup: ["Ese avatar ya está en Favoritos.", "That avatar is already in Favourites."],
  favFail: ["No se pudo guardar: el almacenamiento del navegador no está disponible.", "Couldn't save: browser storage isn't available."],
  favOpen: [(i) => `Abrir favorito ${i}`, (i) => `Open favourite ${i}`], favDel: [(i) => `Borrar favorito ${i}`, (i) => `Delete favourite ${i}`],
  recentOpen: [(i) => `Abrir reciente ${i}`, (i) => `Open recent ${i}`],
  favApplied: ["Avatar aplicado.", "Avatar applied."], favDeleted: ["Favorito borrado.", "Favourite deleted."],
  favExported: [(n) => `${n} favoritos exportados.`, (n) => `${n} favourites exported.`],
  favImported: [(n) => `${n} favoritos importados.`, (n) => `${n} favourites imported.`],
  favImportFail: ["Ese archivo no es un respaldo de Avatar-pic.", "That file isn't an Avatar-pic backup."],
  linkCopied: ["Enlace copiado: cualquiera que lo abra verá este avatar.", "Link copied: anyone who opens it will see this avatar."],
  linkManual: ["Copia el enlace desde la barra de direcciones.", "Copy the link from the address bar."],
  fromLink: ["Avatar cargado desde el enlace.", "Avatar loaded from the link."],
  generating: [(s) => `Generando ${s} × ${s} px…`, (s) => `Generating ${s} × ${s} px…`],
  shared: ["Listo. Elige «Guardar imagen» para llevarla a Fotos.", "Done. Choose “Save Image” to add it to Photos."],
  cancelled: ["Cancelado.", "Cancelled."], downloaded: [(f) => `Descargado: ${f}`, (f) => `Downloaded: ${f}`],
  failed: ["No se pudo generar la imagen.", "Couldn't generate the image."],
  sheetReady: ["Imagen lista: guárdala desde la vista ampliada.", "Image ready: save it from the enlarged view."],
  meta: [(s, t) => `${s} × ${s} px · PNG${t ? " transparente" : ""}`, (s, t) => `${s} × ${s} px · PNG${t ? ", transparent" : ""}`],
  langBtn: ["English", "Español"], langLabel: ["Switch to English", "Cambiar a español"],
};
function t(key, ...args) {
  const v = STR[key];
  if (!v) return key;
  const s = v[EN ? 1 : 0];
  return typeof s === "function" ? s(...args) : s;
}
// Catalogue names: [es, en].
const tn = (n) => (Array.isArray(n) ? n[EN ? 1 : 0] : String(n));

function translatePage() {
  for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll("[data-t-aria]")) el.setAttribute("aria-label", t(el.dataset.tAria));
  for (const el of document.querySelectorAll("[data-t-title]")) el.title = t(el.dataset.tTitle);
  const lang = document.getElementById("lang");
  lang.textContent = t("langBtn");
  lang.setAttribute("aria-label", t("langLabel"));
  lang.lang = EN ? "es" : "en";
}
