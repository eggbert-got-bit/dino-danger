# Wave 2: the dino UI, screen by screen

Goal: every screen of the game wears the dino/fossil look from wave 1 (sand-stone slabs, footprint tiles, dig pits, Jersey 10 text, spine and bone details), readable from the back of a classroom. Wave 1 delivers the assets (`assets/ui/`, Rare and Change card art). Wave 2 puts them into the game.

## Why a refactor comes first
All UI lives in one 540-line file, `scripts/main.gd`. Tracks must be file-disjoint, so nothing can run in parallel until each screen has its own file. That split is **step 0** (an integration job, not a track, because every track depends on it).

## Step 0: split `main.gd` (integration, done by the owner or Claude Code in the main checkout)
Pure refactor, no look or behaviour change, `tools/selftest.gd` must still pass.
- `scripts/main.gd` keeps: root `Control`, background, fonts, `GameState`/`QuestionBank`, switching between screens. **Frozen** in wave 2.
- `scripts/ui/ui_context.gd` (`class_name UiContext`, RefCounted): holds `game`, `bank`, `card_font`, `display_font`, `team_names`, `team_count`, shared colour constants. **Frozen.**
- `scripts/ui/ui_theme.gd` (`class_name UiTheme`): static helpers every screen uses: `slab_panel(kind) -> StyleBox`, `slab_button(text, kind, size) -> Button`, `label(text, size, color, display) -> Label`, `letter_tile(...)`. Starts as today's flat styles; wave 1 assets are plugged in by the ui-theme track below. **Frozen API**, track `ui-theme` owns the file.
- One script per screen, each `extends Control` with a `class_name`, built in code, receiving a `UiContext`, and talking to `main.gd` only through signals:

| Script | Signals out | Today's code |
| --- | --- | --- |
| `scripts/ui/setup_screen.gd` | `start_pressed(team_names)` | `show_setup` |
| `scripts/ui/board_screen.gd` | `letter_picked(letter)`, `end_game_pressed` | `show_board`, `_scoreboard` |
| `scripts/ui/question_modal.gd` | `answered(correct: bool)` | `_show_question` |
| `scripts/ui/draw_modal.gd` | `finished` | `_render_draw`, `_do_draw`, `_reveal_rare`, `_end_turn` |
| `scripts/ui/card_view.gd` | none (a `Control` built from a card Dictionary) | `_card_view`, `_card_text`, `_card_info` |
| `scripts/ui/results_screen.gd` | `play_again`, `quit_pressed` | `show_results` |

- `tools/selftest.gd` is extended to instantiate every screen headlessly. Commit step 0 to `main` before running `-Action setup`.

## Tracks (file-disjoint)
| Track | Brief | Owns | Delivers |
| --- | --- | --- | --- |
| ui-theme | `w2-ui-theme.md` | `scripts/ui/ui_theme.gd`, `assets/ui/theme/*` | slab panels and buttons from the wave 1 assets as `StyleBoxTexture` 9-slice, hover/pressed/disabled states, one place for fonts and colours |
| ui-board | `w2-ui-board.md` | `scripts/ui/board_screen.gd`, `tests/ui/board.gd` | footprint letter tiles, dig animation and pickaxe break when a letter is picked, slab header and scoreboard, End game jaw button |
| ui-setup | `w2-ui-setup.md` | `scripts/ui/setup_screen.gd`, `tests/ui/setup.gd` | title screen with a dino-themed logo treatment, team count and name fields in slab style, bank status, START |
| ui-question | `w2-ui-question.md` | `scripts/ui/question_modal.gd`, `tests/ui/question.gd` | large readable prompt panel (English and Korean), reveal-answer interaction, Correct / Wrong buttons |
| ui-cards | `w2-ui-cards.md` | `scripts/ui/draw_modal.gd`, `scripts/ui/card_view.gd`, `scripts/card_art.gd`, `tests/ui/cards.gd` | draw modal in the new look, Rare and Change pixel art wired in (`PIXEL_SHEETS`), card flip/reveal polish |
| ui-results | `w2-ui-results.md` | `scripts/ui/results_screen.gd`, `tests/ui/results.gd` | podium and game-over screen, winner celebration, Play again / Quit |
| sfx | `w2-sfx.md` | `scripts/audio/*`, `assets/audio/*`, `tools/audio_*.js` | generated sound effects (tile click, dig crack, card flip, points, volcano, meteor, win) behind one `Sfx.play(name)` API; no autoload yet |

Dependencies: ui-board, ui-setup, ui-question, ui-cards and ui-results call `UiTheme` through its frozen API only, so they can start before ui-theme finishes (flat fallback styles work). ui-cards needs `assets/pixel/rare_card.png` and `change_card.png` from wave 1; if missing at review time it ships without them and the wire-up is a follow-up.

## After the merge (integration, one at a time)
1. Merge ui-theme first, then the screens, then sfx; re-run `tools/selftest.gd` after each.
2. Wire `Sfx` calls into `main.gd` (new autoload or child node, owner's call) and connect screen signals.
3. Playtest at 1280x720 and 1920x1080 on the projector: legible text, no overlap, click targets big enough, a full game from title to results with 4 teams.
4. Update `README.md` and `CLAUDE.md` (Structure section) for the new layout.

## Wave 2 gate
A full game plays start to finish in the new look with no flat placeholder panels left, selftest passes, and nothing is unreadable from the back of the room.

## Decisions made
- Pickaxe: design 3 (modern steel pick, red-brown handle), already in `tools/pixel/ui_dig_pick.js` and `assets/ui/dig_pick_sheet.png`.
- Title: layout A with an animated logo (dino head and egg).
- Sound toggle on the title screen: yes (signal `sound_toggled`, wired to `Sfx.muted` at integration).
- Misclick undo on Correct / Wrong: yes, 3 s undo window inside the question modal.
- Letter count is one setting; board layout uses the fewest-rows rule with a centred last row.
