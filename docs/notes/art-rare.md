# Track art-rare: Rare Card pixel art

## What was built
Rebuilt the Rare Card illustration (`assets/pixel/rare_card.png`) from the earlier concept mockups in `tools/pixel/sprites_rare.js`, combining the **floating faceted gold gem** (Concept D) with the **deep cosmic core and pulsing `?`** (Concept A) over a **stepped ancient stone & gold altar** on the shared Dino Island backdrop (`backdrop()` from `tools/pixel/sprites_eggs.js`).

- **Format**: 64 frames side by side, 70x64 px per frame (`4480x64` PNG), 16 fps (4.0 s seamless loop), nearest-neighbour procedural pixel art with 38 colours.
- **Readability**: High-contrast royal-twilight sky (`#3b2a7e` -> `#e5a8d8`) makes the gold gem (`#fff7b8`..`#a8600e`) and bold 2x-scale glowing `?` (10x14 px with drop shadow) pop from the back of a classroom, matching the gold Rare Card frame (`frame_rare.png`, `#fde047`).
- **Motion (all periodic over 32 time units / 64 frames)**:
  - Gentle levitation bob of the gem.
  - Continuous diagonal sheen sweep across the gold facets and cosmic window.
  - Pulsing golden aura halo and glowing `?` + altar rune dots.
  - 4 orbiting golden motes passing behind and in front of the gem on a tilted ellipse.
  - 4 seamless 16-period twinkling sparkles (`sparkle16`).
  - Shared Dino Island ambient motion (drifting clouds, smoking distant volcano, swaying palms, grass tufts, drifting pollen).

## Files
- `tools/pixel/sprites_rare.js` — procedural 70x64 sprite generator for the Rare Card.
- `tools/pixel/rare_export.js` — standalone PNG sheet exporter (Node built-ins `fs` and `zlib` only).
- `assets/pixel/rare_card.png` — 4480x64 sprite sheet (64 frames of 70x64).
- `assets/pixel/rare_card.png.import` — Godot import metadata.

## How to regenerate & preview
From the project root:

```bash
# 1. Regenerate assets/pixel/rare_card.png (4480x64, 64 frames)
node tools/pixel/rare_export.js

# 2. Render a 64-frame animated preview GIF (4x scale = 280x256)
node tools/pixel/gif.js rare_preview.gif rare

# Optional: contact sheet of key frames
SHEET=1 SCALE=3 node tools/pixel/gif.js rare_sheet.gif rare 0 16 32 48
```

## Requests
`scripts/card_art.gd` is frozen for this track. To wire `assets/pixel/rare_card.png` into the game (the Rare Card uses `"art": "gem"` in `scripts/main.gd`), add this entry to `PIXEL_SHEETS` in `scripts/card_art.gd`:

```gdscript
    "gem": "res://assets/pixel/rare_card.png",
```
