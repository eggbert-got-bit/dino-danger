# Track ui-theme: Slab Theme Notes

## What was built
Implemented the wave 2 dino slab theme in `scripts/ui/ui_theme.gd`, upgrading the frozen `UiTheme` API from flat `StyleBoxFlat` placeholders to 9-slice `StyleBoxTexture` slabs and footprint letter tiles backed by the wave 1 assets in `assets/ui/`, while keeping every existing function signature and flat fallback intact.

### Palette & Font Constants (`UiTheme`)
- Colours: `COL_BG`, `COL_SAND`, `COL_CLAY`, `COL_HOT`, `COL_INSET`, `COL_CREAM`, `COL_INK`, `COL_OUTLINE`, `COL_ACCENT`, `COL_DANGER`, `COL_CHANGE`, `COL_RARE`, `COL_DISABLED`.
- Fonts: `ui_font(ctx)` (Jersey 10) and `display_font(ctx)` (Bangers), cached in memory.

### Helpers
- `slab_panel(kind: String = "sand") -> StyleBox`:
  - Returns 9-slice `StyleBoxTexture` (`AXIS_STRETCH_MODE_STRETCH`) for `sand` (default), `clay`, `hot` (gold edge), `inset` (dark dug-out panel), plus legacy/extended kinds `panel`, `modal`, `active`, `header`, `team`, `team_hot`, `tile`, `tile_hover`, `tile_used`/`dig`.
  - Falls back to `StyleBoxFlat` via `box()` if wave 1 assets are missing.
- `slab_button(text, kind = "primary", size = 30, min_size = Vector2(220, 64), display = true, ctx = null) -> Button`:
  - Configures `normal`, `hover`, `pressed`, and `disabled` 9-slice `StyleBoxTexture` states with `TEXTURE_FILTER_NEAREST` and dark outline text for `sand`, `clay`, `hot`, `inset`, `primary`, `secondary`, `danger`, `change`, and `rare`.
  - Falls back to flat styles if assets are missing.
- `label(text, size = 28, color = COL_CREAM, display = false, ctx = null) -> Label`:
  - Uses Jersey 10 by default (or Bangers when `display = true`) with automatic dark outline and subtle drop shadow on light text for classroom projector legibility.
- `letter_tile(letter, used = false, tile_size = Vector2(124, 124), font_size = 64, ctx = null, variant = "sand") -> Button`:
  - Returns a nearest-filtered footprint tile button supporting `sand`, `clay`, `slate`, and `moss` variants, `footprint_hot.png` on hover, and `dig.png` when `used = true`.
  - Applies proportional top content padding (`13.5 * tile_size.y / 99.0`) to seat the letter in the footprint heel.
- `row(children, gap = 16) -> HBoxContainer`: unchanged layout helper.

## Assets used
- `assets/ui/slab_header.png` (72x84, margins 24/24/24/24)
- `assets/ui/slab_team.png` & `assets/ui/slab_team_hot.png` (72x96, margins 24/42/24/24)
- `assets/ui/slab_btn.png` & `assets/ui/slab_btn_hot.png` (72x72, margins 12/12/12/12)
- `assets/ui/footprint_sand.png`, `footprint_clay.png`, `footprint_slate.png`, `footprint_moss.png`, `footprint_hot.png`, `dig.png` (99x99)
- `assets/fonts/Jersey10-Regular.ttf`, `assets/fonts/Bangers-Regular.ttf`
- Preview rendered at 1280x720: `assets/ui/theme/preview.png`

## Verification
- Ran `tools/selftest.gd` headless (`SELFTEST OK`, exit 0).
- Ran API assertions + 1280x720 windowed render (`UI_THEME_ASSERTIONS_OK`, `SAVED_PREVIEW_OK`) and visually inspected `assets/ui/theme/preview.png`.

## Requests
None.
