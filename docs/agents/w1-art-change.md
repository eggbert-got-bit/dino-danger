# Track art-change: Change Points pixel art

Read `docs/agents/common.md` first. Branch `w1/art-change`.

## Goal
The **Change Points** card (swap your total with a team you choose; blue frame #38bdf8) still uses flat line art. Make an animated pixel card illustration that matches the volcano, meteor, egg and chest art (see `assets/pixel/*.png`, `tools/pixel/style.ref`, `assets/pixel/frames/frame_change.png`).

Idea space: two dino eggs or two dino heads trading places in a swirl, a portal pair with points flying between, a swapping arrow loop made of bones. Choose one clear, readable idea that says "swap" in under a second. 64 frames, 16 fps, seamless loop, 70x64 art window.

## You may create or edit ONLY
`tools/pixel/sprites_change.js`, `tools/pixel/change_*.js`, `assets/pixel/change_*` (PNG sheets and their `.import` files), `docs/notes/art-change.md`.

## Deliverable
`assets/pixel/change_card.png`: 64 frames side by side, each 70x64, plus a preview recipe in the notes. Do not edit `scripts/card_art.gd` or `tools/pixel/gif.js`/`export.js`; write your own small exporter in your own file and put the exact `PIXEL_SHEETS` line for the owner in your notes.

## Done when
Seamless loop, readable as "swap" from far away, same style as the other cards, regeneration steps in the notes.
