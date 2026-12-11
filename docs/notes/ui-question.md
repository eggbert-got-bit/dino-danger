# Track `ui-question` Notes

## What was built
- Restyled `scripts/ui/question_modal.gd` (`QuestionModal`) with:
  - Sand stone 9-slice slab panel (`assets/ui/slab_header.png`, nearest-neighbour, 24px margins) with dark pit inset and outer viewport margins so long prompts never overflow 1280x720.
  - Header row with team name, sand footprint letter badge (`assets/ui/footprint_sand.png`), and `CATEGORY • DIFFICULTY` tag.
  - Scrollable body (`ScrollContainer`) containing a 56px wrapped prompt (Jersey 10), Korean line (`prompt_ko`, 34px using default system font fallback for Hangul), and revealable 60px answer + 30px "Also accept" line.
  - Lime (`primary`) and red (`danger`) slab buttons for `✓ Correct!` and `✗ Wrong`, hidden until `Show Answer` is pressed.
  - 3-second misclick-undo flow: first press highlights the chosen button, disables the other choice, reveals a 240x84 `↩ UNDO` button and a draining `ProgressBar` over 3.0s; pressing `UNDO` cancels with nothing recorded; pressing the chosen button a second time commits immediately; double-emit and post-free emit guards ensure `answered(correct)` fires at most once.
- Added headless test `tests/ui/question.gd` covering reveal flow, commit after 3s timeout, undo then other choice, immediate commit on second press, single-emit guard, post-free guard, and 1280x720 bounds with a long prompt.

## Assets & `UiTheme` helpers used
- Assets: `res://assets/ui/slab_header.png` (9-slice modal panel), `res://assets/ui/footprint_sand.png` (letter badge).
- `UiTheme` helpers: `UiTheme.box`, `UiTheme.slab_panel` (fallback), `UiTheme.slab_button`, `UiTheme.label`, `UiTheme.row`.
- `UiContext` palette & fonts: `ACCENT`, `TILE`, `PLAQUE_TEXT`, `PARCHMENT_TEXT`, `RARE_BG`, `HAZARD_BG`, `ALL_BG`, `DARK`, `display_font`, `card_font`.

## Verification
- `& $godot --headless --path . --script res://tests/ui/question.gd` -> `QUESTION MODAL TEST OK` (exit 0)
- `& $godot --headless --path . --script res://tools/selftest.gd` -> `SELFTEST OK` (exit 0)
- Rendered and visually inspected a windowed screenshot showing the sand slab panel, team/letter/tag header, prompt + Korean line, revealed answer + variants, highlighted choice, `UNDO` button, and draining bar.

## Requests
- `UiTheme.slab_panel("modal")` could be updated by `ui-theme` to return the `slab_header.png` 9-slice `StyleBoxTexture` directly so `QuestionModal` doesn't need its local `_make_sand_slab_style()` helper.
- `UiTheme.label(...)` could accept an optional `use_card_font: bool` (or default to `ctx.card_font` for non-display English labels) and an optional outline parameter.
