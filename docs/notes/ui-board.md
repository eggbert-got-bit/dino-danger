# Track `w2/ui-board` Notes

## What Was Built
- Rebuilt `scripts/ui/board_screen.gd` (`BoardScreen`) with the fossil-slab dino look:
  - **Header bar**: 9-slice `slab_header.png` panel with `"<TEAM>: CHOOSE A LETTER!"` in gold (`#ffe27a`) with dark outline, flanked by `footprint_sand.png` tiles on both sides, plus a clay `END GAME` button (`slab_btn.png` / `slab_btn_hot.png`).
  - **Letter grid**: 7-column grid (`choose_columns(count)`) of `GameState.LETTERS` using the four fossil footprint stone variants (`footprint_sand.png`, `footprint_clay.png`, `footprint_slate.png`, `footprint_moss.png`) with `footprint_hot.png` for the gold-edged hover/pressed state. Each letter label uses Jersey 10 (`ctx.card_font`) with dark outline, offset by `LETTER_DX = 0.4` / `LETTER_DY = 4.5` art px scaled to tile size so it sits inside the footprint palm.
  - **Dug-pit idle animation**: Used letters (`ctx.game.used`) render `dig_sheet.png` (32 frames, 33x33) via `AtlasTexture` + `TextureRect` with staggered start frames, stepped at 8 fps (every 2nd tick of the single 16 fps timer).
  - **Pickaxe break animation**: Picking a letter locks other tiles, spawns a `TextureRect` overlay (`dig_pick_sheet.png`, 37 frames, 65x65, sized `side * (65.0 / 33.0)` centred on the tile), shakes then fades the letter label, and on completion swaps the slot to the looping dug-pit idle animation and emits `letter_picked(letter)`.
  - **Single animation timer**: One 16 fps `Timer` drives all idle dug-pit `AtlasTexture`s and the active pickaxe break `AtlasTexture`, all with `CanvasItem.TEXTURE_FILTER_NEAREST`.
  - **Scoreboard**: 9-slice `slab_team.png` / `slab_team_hot.png` team cards at the bottom with the active team highlighted in gold.
- Added headless UI test `tests/ui/board.gd` verifying grid layout, used-letter dug pits, pickaxe break animation gating `letter_picked`, and `end_game_pressed`.

## Assets Used (`assets/ui/`)
- `footprint_sand.png`, `footprint_clay.png`, `footprint_slate.png`, `footprint_moss.png`, `footprint_hot.png`
- `dig.png`, `dig_sheet.png`, `dig_pick_sheet.png`
- `slab_header.png`, `slab_team.png`, `slab_team_hot.png`, `slab_btn.png`, `slab_btn_hot.png`

## `UiTheme` Helpers Used
- `UiTheme.label(...)`
- `UiTheme.slab_button(...)`
- `UiTheme.slab_panel(...)` (fallback if a texture is missing)

## How to Test
```powershell
$godot = "C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe"
& $godot --headless --path . --script res://tests/ui/board.gd
& $godot --headless --path . --script res://tools/selftest.gd
```

## Requests
- Consider adding a `UiTheme.nine_slice(path, margins, content_margins)` helper in `scripts/ui/ui_theme.gd` so screens do not each define a local `_make_9slice` helper.
- Consider adding a `UiTheme.outlined_label(...)` helper (Jersey 10 + dark outline) for projector readability across all screens.
