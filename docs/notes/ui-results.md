# Track `ui-results` Notes

## What was built
- `scripts/ui/results_screen.gd` (`ResultsScreen`):
  - **Header plaque**: `GAME OVER` (76 px Bangers display font, gold with dark outline) and winner announcement (`"<Team> WINS!"` or `"TIE! <A> & <B> WIN!"` when top scores tie) inside a 9-slice `slab_header.png` plaque.
  - **Podium**: Uses `ctx.game.ranking()` to place 2nd (left), 1st (center, tallest), and 3rd (right). 1st place uses a gold-tinted `slab_team_hot.png` slab on a tall stone pedestal (`1ST`), with 2nd and 3rd on shorter pedestals (`2ND`, `3RD`). Team names sit in the top sand band (`UiContext.PARCHMENT_TEXT`, Jersey 10) and scores in the lower pit (`UiContext.RARE_BG` / `UiContext.PLAQUE_TEXT` with dark outline).
  - **Remaining teams (4th+)**: Compact horizontal row of pills (`"4. Team — N pts"`) using `UiTheme.slab_panel("panel")` and 28 px Jersey 10 text so 4–6 teams fit cleanly inside 1280x720.
  - **Bone-and-dust celebration**: `_BoneDustCelebration` inner `Control` drawing pixel-aligned tumbling dino bones, gold sparkles, and sand dust puffs with `TEXTURE_FILTER_NEAREST` (`_process` + `_draw`).
  - **Actions**: `Play again` (`play_again` signal) and `Quit` (`quit_pressed` signal) buttons built via `UiTheme.slab_button`.
- `tests/ui/results.gd`: Headless `SceneTree` test instantiating `ResultsScreen` with real `GameState` and `QuestionBank`, verifying 6-team podium + list, `play_again` and `quit_pressed` signal emission, and 2-team tie handling.

## Assets & `UiTheme` helpers used
- **Assets** (all `CanvasItem.TEXTURE_FILTER_NEAREST`):
  - `res://assets/ui/slab_header.png` (24/24/24/24 9-slice)
  - `res://assets/ui/slab_team_hot.png` (24/42/24/24 9-slice, gold-tinted for 1st place)
  - `res://assets/ui/slab_team.png` (24/42/24/24 9-slice, 2nd & 3rd place)
  - `res://assets/ui/slab_btn.png` (12/12/12/12 9-slice, tinted for 1st/2nd/3rd stone pedestals)
- **`UiTheme` helpers**:
  - `UiTheme.label`
  - `UiTheme.slab_panel`
  - `UiTheme.slab_button`
  - `UiTheme.row`
- **`UiContext` constants & fonts**: `RARE_BG`, `PLAQUE_TEXT`, `PARCHMENT_TEXT`, `display_font` (Bangers), `card_font` (Jersey 10).

## How to verify
```powershell
$godot = "C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe"
& $godot --headless --path . --script res://tests/ui/results.gd
& $godot --headless --path . --script res://tools/selftest.gd
```

## Requests
- **`UiTheme` 9-slice & outlined-label helpers**: `ResultsScreen` currently builds local `_nine_slice(...)`, `_ui_label(...)` (Jersey 10), and `_outline(...)` helpers. Once `ui-theme` lands, `UiTheme` could expose `slab_panel("header" | "team" | "team_hot")` and an optional outline / `card_font` flag on `UiTheme.label` so screens don't duplicate 9-slice setup.
- **Win fanfare SFX**: When `audio` is wired in, `main.gd` (or `ResultsScreen`) can trigger `assets/audio/win_fanfare.wav` on entering the results screen.
