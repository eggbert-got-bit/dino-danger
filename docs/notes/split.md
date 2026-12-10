# Step 0: `scripts/main.gd` split notes

Pure refactor of `scripts/main.gd` into file-disjoint UI screens so Wave 2 tracks can run in parallel. No visual or behavioural changes.

## New structure

| File | `class_name` | Role | Signals out |
| --- | --- | --- | --- |
| `scripts/main.gd` | (scene root) | Root `Control`, background, font loading, `UiContext`/`GameState`/`QuestionBank`, screen/modal switching | — |
| `scripts/ui/ui_context.gd` | `UiContext` | Shared state (`game`, `bank`, `display_font`, `card_font`, `team_count`, `team_names`, `bank_msg`, `letter_count`) and colour constants | — |
| `scripts/ui/ui_theme.gd` | `UiTheme` | Frozen static style/widget helpers: `slab_panel`, `slab_button`, `label`, `letter_tile`, `box`, `row` | — |
| `scripts/ui/setup_screen.gd` | `SetupScreen` | Title, team count/name inputs, question bank loader, START button | `start_pressed(team_names: Array[String])` |
| `scripts/ui/board_screen.gd` | `BoardScreen` | Turn banner, dynamic letter grid, End game button, team scoreboard | `letter_picked(letter: String)`, `end_game_pressed` |
| `scripts/ui/question_modal.gd` | `QuestionModal` | Question prompt (EN/KO), revealable answer, Correct/Wrong buttons | `answered(correct: bool)` |
| `scripts/ui/card_view.gd` | `CardView` | Pixel card frame + `CardArt` + plaque/parchment text | — |
| `scripts/ui/draw_modal.gd` | `DrawModal` | Card draw flow (`ready`, `points`, `ended`, `swap`, `rare`) | `finished` |
| `scripts/ui/results_screen.gd` | `ResultsScreen` | Game over podium, Play again / Quit | `play_again`, `quit_pressed` |

## What Wave 2 tracks need to know

- **Screen contract**: every screen extends `Control`, sets `PRESET_FULL_RECT`, builds its UI in `setup(ctx: UiContext)` (clearing prior children if called again), and communicates outward only via signals.
- **`UiTheme` API**: `slab_panel(kind)`, `slab_button(text, kind, size, min_size, display, ctx)`, `label(text, size, color, display, ctx)`, `letter_tile(letter, used, tile_size, font_size, ctx)`. Button kinds are `"primary"`, `"secondary"`, `"danger"`, `"change"`, `"rare"`. Panel kinds are `"panel"`, `"active"`, `"modal"`, `"tile"`, `"tile_hover"`.
- **Letter count**: `UiContext.letter_count` (default `26`) is the single setting. `GameState.setup(team_names, p_letter_count)` stores `letter_count` and `GameState.letters_left()` uses it. `BoardScreen.choose_columns(count)` picks row width `3..8` with fewest rows, tie-breaking on the fullest last row (26 -> 7 columns: rows 7, 7, 7, 5), centres every row, and only shrinks tiles below `124x124` when they would overflow `1216x540`.
- **Modals**: `QuestionModal` and `DrawModal` own their own dim backdrop and centred `PanelContainer` so they can be instantiated standalone in headless tests.
- **Verification**: `tools/selftest.gd` instantiates all 6 UI classes headlessly in addition to running the full `main.tscn` game flow.
