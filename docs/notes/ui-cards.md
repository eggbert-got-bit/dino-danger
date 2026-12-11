# Track ui-cards: Draw Modal and Cards

## What was built
- **`scripts/card_art.gd`**: Wired wave 1 animated pixel sheets `assets/pixel/change_card.png` (`"swap"`) and `assets/pixel/rare_card.png` (`"gem"`) into `CardArt.PIXEL_SHEETS` (64 frames @ 16 fps, 70x64 per frame, nearest-neighbour), guarded by `ResourceLoader.exists()` so missing sheets still fall back cleanly to line art.
- **`scripts/ui/card_view.gd`**: Added `play_flip()` horizontal flip-in tween (0.26s, `TRANS_BACK`, `EASE_OUT`) triggered via `setup(ctx, card, animate)` whenever a card is drawn or revealed.
- **`scripts/ui/draw_modal.gd`**: Restyled the draw modal around the 400x600 pixel-framed card centerpiece on the left, with the team heading (60 px display font with dark outline), pending-points slab, status note (Jersey 10 with dark outline), and `UiTheme.slab_button` actions on the right. Preserved all 5 modes (`ready`, `points`, `ended`, `swap`, `rare`) and exact game logic. Swap-target buttons use the `"change"` blue Change colours. Fits cleanly inside 1280x720 (even with 6 teams in `swap` mode).
- **`tests/ui/cards.gd`**: Headless `SceneTree` test verifying `CardArt` sheet wiring, `CardView` rendering for all card kinds, and `DrawModal` button signals and state transitions across all 5 modes.

## Assets & `UiTheme` helpers used
- **Pixel art (`assets/pixel/`)**: `change_card.png`, `rare_card.png`, `volcano_a_hd.png`, `meteor_5a.png`, `egg_1.png`..`egg_5.png`, `chest_6.png`..`chest_10.png`, and `frames/frame_{back,egg,volcano,meteor,change,rare}.png`.
- **`UiTheme` helpers**: `UiTheme.slab_panel("modal")`, `UiTheme.slab_panel("panel")`, `UiTheme.label(...)`, `UiTheme.slab_button(...)` with `"primary"`, `"secondary"`, `"change"`, and `"rare"` kinds.
- **Colours & fonts (`UiContext`)**: `ACCENT`, `TEXT`, `CHANGE_BG`, `CHANGE_FG`, `RARE_BG`, `RARE_FG`, `PLAQUE_TEXT`, `PARCHMENT_TEXT`, `display_font` (Bangers), `card_font` (Jersey 10).

## Verification
- `godot --headless --path . --script res://tests/ui/cards.gd` -> `CARDS UI TEST OK` (exit 0)
- `godot --headless --path . --script res://tools/selftest.gd` -> `SELFTEST OK` (exit 0)
- Visually verified 1280x720 windowed screenshots of `DrawModal` in `swap` and `rare` modes (pixel art frames, animated sheets, outlined text, and button colours).

## Requests
- None. All required `UiTheme` helpers and wave 1 pixel assets were present on `main`.
