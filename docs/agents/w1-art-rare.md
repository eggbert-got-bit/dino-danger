# Track art-rare: Rare Card pixel art

Read `docs/agents/common.md` first. Branch `w1/art-rare`.

## Goal
The **Rare Card** (gold, "take 5 points or reveal it: 50% Change Points, 50% lose all") still uses flat line art. Make it a proper animated pixel card illustration that matches the existing volcano, meteor, egg and chest art. Look at `assets/pixel/*.png`, `tools/pixel/sprites_eggs.js`, `tools/pixel/sprites_chests.js` and `tools/pixel/style.ref`, and the frame `assets/pixel/frames/frame_rare.png` (gold #fde047).

`tools/pixel/sprites_rare.js` already holds five concept mockups from an earlier session. Pick the strongest idea (or combine), and rebuild it to full quality: 64 frames, 16 fps, seamless loop, 70x64 art window, sparkle/shimmer motion, a mysterious "what's inside?" feeling.

## You may create or edit ONLY
`tools/pixel/sprites_rare.js`, `tools/pixel/rare_*.js`, `assets/pixel/rare_*` (PNG sheets; Godot writes the `.import` files, commit them), `docs/notes/art-rare.md`.

## Deliverable
`assets/pixel/rare_card.png`: 64 frames side by side, each 70x64. A preview GIF recipe in the notes (`tools/pixel/gif.js` supports a `rare` mode). Do not edit `scripts/card_art.gd`; in your notes give the exact `PIXEL_SHEETS` line the owner should add.

## Done when
It loops seamlessly, reads from far away, matches the style of the other card art, and the notes explain how to regenerate it.
