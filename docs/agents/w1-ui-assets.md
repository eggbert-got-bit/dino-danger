# Track ui-assets: export the fossil UI kit as game assets

Read `docs/agents/common.md` first. Branch `w1/ui-assets`.

## Goal
A dino/fossil themed UI was designed as generators in `tools/pixel/`. Turn them into committed game-ready assets in `assets/ui/`, without touching game code:
- `ui_footprint.js`: footprint letter tiles (sand, clay, slate, moss, hot), 33x33 art px at 3x (99x99). The letter is drawn by the game on top; `LETTER_DY`/`LETTER_DX` in that file give its offset.
- `ui_dig.js` + `ui_dig_anim.js`: used-letter dig tile and its 32-frame idle sheet.
- `ui_dig_pick.js`: pickaxe break animation (tile cracks, shatters, falls away to the pit). Frames are padded squares so debris can leave the tile. The owner has not yet chosen the pickaxe design; keep design A (iron) and make the head easy to swap in `drawPick`.
- `ui_slabpanel.js`: sand slab header, team panel (normal and hot) and clay button.
- `ui_kit.js`, `ui_dino.js`, `ui_fossil.js`, `ui_ammonite.js`: older pieces; export only what the board mockup uses.

## You may create or edit ONLY
`tools/pixel/ui_*.js`, `assets/ui/*`, `docs/notes/ui-assets.md`.

## Tasks
1. One command, `node tools/pixel/ui_export.js`, regenerates everything into `assets/ui/` with stable file names.
2. Make the slab panels 9-slice friendly: a version of each panel whose centre can stretch (document the margins in px) so Godot `StyleBoxTexture` can size them freely.
3. `assets/ui/README.md` listing every file, its pixel size, frame count and fps for sheets, and the 9-slice margins.
4. In the notes, say how the board scene should use each asset (Control type, filter off, letter offset).

## Done when
`node tools/pixel/ui_export.js` produces every asset deterministically, the PNGs look like the approved mockups (view them), and the README is complete. Godot should import them without warnings.
