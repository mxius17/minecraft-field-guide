# Minecraft Field Guide

A static website that turns fifteen popular Minecraft reference charts into animated, explorable pages: enchantments, brewing, ore levels, armor trims, roofs, circles, arches, paths, villager trading, template duplication, farm layouts, dye recipes, storage room, inventory management and leather dye mixing. Two interactive tools let you test your own enchantments and armor trims.

Every page keeps the original chart's design and adds animations and a camera "zoom-in" on each item with extra detail, drawn with the game's own textures.

## Live site

https://mxius17.github.io/minecraft-field-guide/

## Run it

No build step. Serve the folder with any static server and open `index.html`:

```
python3 -m http.server 8000
```

## Files

- `index.html` — home page with a tile for every chart
- `*.html` — one page per chart
- `style.css` — all styles
- `app.js` — shared zoom engine plus the enchanting, brewing, ores and armor trim pages
- `builders.js` — roofs, circles, arches and paths
- `more.js` — trading, smithing templates, farms and dyes
- `extra.js` — storage room, inventory and leather dye mixing
- `tools.js` — the enchant tester and trim tester
- `tex.js` — bundled Minecraft textures (data URIs)
- `scripts/` — fetch textures and rebuild `tex.js`

## Credits

Textures are from Minecraft by Mojang Studios. Original charts by their credited creators (shown on each page). Fan-made; not affiliated with Mojang or Microsoft.
