# Track art-change: Change Points pixel art

## What was built
Animated 64-frame pixel-art card illustration for **Change Points** (`assets/pixel/change_card.png`), matching the Volcano, Meteor Storm, Egg, and Chest card style:
- **Concept**: Two contrasting cel-shaded dino eggs (warm gold-orange with cream spots vs. berry-magenta with an ice-mint zigzag band) smoothly trading places along a bold, pulsing `#38bdf8` cyan-blue double-arrow swap loop.
- **Readability**: Even on a single still frame, the opposing curved arrows and two high-contrast eggs read as "swap" immediately from the back of a classroom.
- **Animation**: 64 frames at 16 fps (4-second seamless loop, logical `N = 32` with half-frame steps). First half swaps Gold over the top and Berry underneath; second half swaps them back so frame 0 and frame 64 match exactly. Subtle squash/stretch, sparkle trail, pulsing arrow sheen, drifting clouds, swaying grass tufts, and ground shadows tracking both eggs.
- **Style**: 70x64 art window, nearest-neighbour procedural PNG, dark `K` outline around the foreground subject, `#38bdf8`-harmonised sky backdrop drawn behind via `bpx`.

## Files and sizes
- `tools/pixel/sprites_change.js`: Procedural sprite generator (`70x64`, `N = 32`, `frames = 64`).
- `tools/pixel/change_export.js`: Standalone PNG sheet, contact-sheet, and animated GIF exporter (uses only Node built-ins `fs` and `zlib`).
- `assets/pixel/change_card.png`: `4480x64` PNG sprite sheet (64 frames side by side, `70x64` each).
- `assets/pixel/change_card.png.import`: Godot import metadata generated via `--headless --import`.

## Regeneration and preview recipes
Run from the project root:

```bash
# Regenerate the 64-frame sprite sheet (assets/pixel/change_card.png)
node tools/pixel/change_export.js

# Render an 8-frame contact sheet PNG for quick inspection
node tools/pixel/change_export.js --sheet assets/pixel/change_sheet.png 0 8 16 24 32 40 48 56

# Render a 4x animated preview GIF (16 fps, 64 frames)
node tools/pixel/change_export.js --gif assets/pixel/change_preview.gif
```

(Delete any temporary preview PNG/GIF before committing if you do not want preview artifacts tracked.)

## Requests
1. Wire `change_card.png` into `scripts/card_art.gd` by adding this line to `PIXEL_SHEETS`:
   ```gdscript
   "swap": "res://assets/pixel/change_card.png",
   ```
