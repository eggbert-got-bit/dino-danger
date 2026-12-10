# Track `w1/ui-assets` Notes

## What Was Built
- Added `tools/pixel/ui_export.js` as the single deterministic exporter for all fossil UI assets into `assets/ui/`.
- Updated `tools/pixel/ui_slabpanel.js` with `panel9(...)` to produce speckle-free 9-slice versions of `slab_header`, `slab_team`, `slab_team_hot`, `slab_btn`, and `slab_btn_hot`.
- Refactored `drawPick` in `tools/pixel/ui_dig_pick.js` to look up the head renderer in `PICK_HEADS` (default `"iron"`, design A) so swapping pickaxe head designs later is a one-function change.
- Exported helper functions from `tools/pixel/ui_dig_anim.js` and `tools/pixel/ui_dig_pick.js` for `ui_export.js`.
- Generated all 13 PNG assets in `assets/ui/` and documented them in `assets/ui/README.md`.

## How to Regenerate
```sh
node tools/pixel/ui_export.js
```
To generate optional preview GIFs for inspection (outside `assets/ui/`):
```sh
node tools/pixel/ui_dig_anim.js /tmp/ui_preview
node tools/pixel/ui_dig_pick.js /tmp/ui_preview
```

## How the Board Scene Should Use Each Asset
Always set `texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST` on every Control/TextureRect/Button using these textures so pixel art stays crisp at any scale.

1. **Letter tiles (`footprint_sand.png`, `footprint_clay.png`, `footprint_slate.png`, `footprint_moss.png`, `footprint_hot.png`)**
   - **Control**: `TextureButton` (with `stretch_mode = STRETCH_KEEP_ASPECT_CENTERED`, `ignore_texture_size = true`) or `Button` with `StyleBoxTexture` (`normal` = stone variant, `hover`/`focus` = `footprint_hot.png`).
   - **Letter overlay**: Place a `Label` (Jersey 10 font, centered) as a child of the tile and offset it by `LETTER_DX = 0.4` art px, `LETTER_DY = 4.5` art px scaled by the tile's rendered pixel scale (`tile_size_px / 33.0`). At native 99x99 (3x), that is `(+1.2, +13.5)` px from centre so the letter sits cleanly inside the footprint palm.

2. **Used-letter dig tile (`dig.png`, `dig_sheet.png`)**
   - **Control**: Custom `Control` (like `CardArt` in `scripts/card_art.gd`) drawing the current 33x33 frame from `dig_sheet.png` via `draw_texture_rect_region` at 8 fps (32 frames, looping). Stagger the starting frame per tile so pits don't animate in lockstep. `dig.png` can be used as a static fallback.

3. **Pickaxe break transition (`dig_pick_sheet.png`)**
   - **Control**: Overlay `Control` (with `clip_contents = false`, `mouse_filter = MOUSE_FILTER_IGNORE`) positioned over the clicked letter tile, sized to `tile_size * (65.0 / 33.0)` and centred on the tile (so the `PAD = 16` art px border extends outside the tile slot for flying debris and the pickaxe swing).
   - Play frames `0..36` once at 12 fps, then swap the underlying slot to the looping `dig_sheet.png` idle animation and free/hide the overlay.

4. **Slab panels (`slab_header.png`, `slab_team.png`, `slab_team_hot.png`, `slab_btn.png`, `slab_btn_hot.png`)**
   - **Control**: `PanelContainer` (for header and team cards) and `Button` (for clay action buttons) using `StyleBoxTexture`.
   - Set `texture_margin_left/top/right/bottom` to the exact values in `assets/ui/README.md`:
     - `slab_header`: `24, 24, 24, 24`
     - `slab_team` / `slab_team_hot`: `24, 42, 24, 24` (top 42 px holds the team name label; dark pit below holds the score)
     - `slab_btn` / `slab_btn_hot`: `12, 12, 12, 12`

## Open Questions
- Pickaxe head design: currently using Design A (`iron`) in `PICK_HEADS.iron`. Add/swap designs there once the owner picks a final head.

## Requests
None (no frozen files needed to be modified).
