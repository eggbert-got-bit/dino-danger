# Track ui-setup: Title & Team Setup Screen

## What was built
- Restyled `scripts/ui/setup_screen.gd` (`SetupScreen`) to match Layout A (`docs/notes/title-mockups/title_A.png`, `title_A_2teams.png`, `title_A_6teams.png`):
  - Animated volcano island background (`assets/ui/bg/bg_sheet.png`, 48 frames of 640x360 at 12 fps, nearest-neighbour). Because `bg_sheet.png` is 30720 px wide (exceeding the 16384 px GLES3 max texture width on Intel GPUs), it is loaded into RAM as an `Image` and each active 640x360 frame is blitted into a single `ImageTexture` on tick.
  - Animated pixel-art `DINO DANGER` logo (`assets/ui/title/logo_sheet.png`, 32 frames of 224x84 at 8 fps via `AtlasTexture`, nearest-neighbour).
  - Dark inset subtitle pill (`DINO ISLAND REVIEW GAME`), sand-slab `TEAMS` 2..6 button selector bar (with gold highlight on the active count), and sand-slab team name cards with colour pips and dug-out dark pit `LineEdit` fields (1 row for 2..4 teams, 2 rows of 3 for 5..6 teams).
  - Question bank status pill, `LOAD BANK...` clay slab button wired to native `FileDialog`, and large green `▶ START` button (disabled when the question bank is empty).
  - Preserves `start_pressed(team_names: Array[String])` with trimmed names defaulting to `"Team N"`.
  - Added a 96x96 speaker on/off toggle button in the top-right corner emitting `sound_toggled(on: bool)` (default `true`), drawn with flat shapes (`_SpeakerIcon`) plus an `ON`/`OFF` text label.
- Added headless unit test `tests/ui/setup.gd` verifying team count switching (2..6 and 3-column wrap), name trimming/defaulting, `start_pressed`, empty-bank START disabling, and `sound_toggled` signal + >=96x96 size.

## Assets and `UiTheme` helpers used
- Assets:
  - `res://assets/ui/bg/bg_sheet.png` (48 frames, 640x360, 12 fps)
  - `res://assets/ui/title/logo_sheet.png` (32 frames, 224x84, 8 fps)
  - `res://assets/ui/slab_btn.png` and `res://assets/ui/slab_btn_hot.png` (9-slice clay buttons, 12 px margins)
- `UiTheme` / `UiContext`:
  - `UiTheme.label`, `UiTheme.slab_button`, `UiTheme.row`
  - `UiContext.BG`, `UiContext.ACCENT`, `UiContext.DARK`, `UiContext.PLAQUE_TEXT`, `UiContext.PARCHMENT_TEXT`, `ctx.card_font` (Jersey 10)

## Verification
- `godot --headless --path . --script res://tests/ui/setup.gd` -> `SETUP SCREEN TEST OK` (exit 0)
- `godot --headless --path . --script res://tools/selftest.gd` -> `SELFTEST OK` (exit 0)
- Rendered 1280x720 windowed screenshots for both 4-team and 6-team layouts and verified all controls fit inside the viewport with crisp nearest-neighbour scaling.

## Requests
1. **Wire `sound_toggled` in `scripts/main.gd`** (frozen): Connect `scr.sound_toggled` to `Sfx.muted` (e.g. `func(on: bool) -> void: Sfx.muted = not on`) during integration.
2. **Pixel-art speaker icon asset** (optional): No speaker on/off icon exists in `assets/ui/` yet, so `SetupScreen` draws a flat-shape `_SpeakerIcon` + `ON`/`OFF` label. A dedicated pixel-art speaker on/off asset can replace `_SpeakerIcon` later.
3. **Background sprite sheet layout** (optional): `assets/ui/bg/bg_sheet.png` is a 30720x360 horizontal strip, which exceeds the 16384 px GLES3 max texture width on Intel GPUs. `SetupScreen` works around this by blitting frames from a CPU `Image` into a 640x360 `ImageTexture`, but packing `bg_sheet.png` as an 8x6 grid (5120x2160) would allow direct GPU `AtlasTexture` usage.
