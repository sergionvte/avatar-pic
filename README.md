<p align="center"><img src="icon.svg" width="96" alt="Avatar-pic icon"></p>

<h1 align="center">Avatar-pic</h1>

<p align="center">Black-and-white ink avatars with character.</p>

<p align="center"><a href="https://sergionvte.github.io/avatar-pic/"><b>Open Avatar-pic</b></a> · English · <a href="README.es.md">Español</a></p>

<p align="center"><img src="docs/imagenes/avatares.png" width="760" alt="Eight ink avatars with different hair, glasses, hats, beards and clothes"></p>

Avatar-pic is a web app for drawing avatars with thick, even ink lines. You choose each part or leave it to chance, and download the result as an image or a vector drawing. There’s no server and nothing to install. It’s available in English and Spanish, and follows your browser’s language.

## What it does

| Section | Options |
|---|---|
| **Face** | 8 shapes, 16 kinds of eyes, 24 mouths, 11 noses, eyebrows, ears, wrinkles, freckles, blush and dimples, plus proportions and gaze |
| **Hair** | 19 hairstyles with variants, 10 beards and 8 mustaches |
| **Accessories** | 13 pairs of glasses, 11 hats, 5 kinds of earrings and 9 extras, such as headphones, a flower or a scarf |
| **Clothes** | 15 garments |
| **Style** | 9 strokes, 7 paper textures, 38 background decorations, 18 background colors or any other, shape and size |

Hair, beard, hat and clothes can be black, white, hatched or dotted.

- **Pixel art:** a switch changes to parts drawn by hand at 64 × 64. Only the parts that have a pixel version are shown.
- **Surprise me** creates a random avatar. **Vary** keeps the parts and changes tones, gaze and proportions.
- **Locks** keep chance away from what you already like.
- **Favorites and recents**, which you can export and import as a backup, and a link to share each avatar.
- **Download** as PNG, at 512, 1024 or 2048 px and with an optional transparent background, or as SVG.

## Privacy

Avatars are drawn and stored in your browser. The page only downloads its typefaces from Google Fonts.

## Known limitations

- Pixel art has fewer parts than the ink style.
- Favorites don’t sync between devices: use export and import.

## Development

Plain HTML, CSS and JavaScript, with no dependencies or build step. Open `index.html` in the browser.

| File | What it does |
|---|---|
| `js/parts.js` | Catalog of parts and how each is drawn, on a 512 × 512 canvas |
| `js/pixel.js` | Pixel art sprites and their export |
| `js/render.js` | Puts the layers together and applies the stroke and paper |
| `js/data.js` | Palettes, strokes, default avatar and thumbnail crops |
| `js/app.js` | Interface, random, undo, favorites and export |
| `js/i18n.js` | English and Spanish |

[`docs/kb/`](docs/kb/Avatar-pic.md) explains the architecture, the decisions and [how to add a part](docs/kb/C%C3%B3mo%20agregar%20una%20pieza.md) (in Spanish).

When you change a JS or CSS file, raise the `?v=` number in `index.html`. Every push to `main` is published with GitHub Pages.

## License

No license has been chosen yet. As long as there’s no `LICENSE` file, all rights are reserved.

---

One of [my tools](https://github.com/sergionvte/tools). It shares its interface with [Tapiz](https://github.com/sergionvte/tapiz).
