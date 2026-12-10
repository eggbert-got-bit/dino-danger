# Step 0: split scripts/main.gd (pure refactor)

Do exactly "Step 0" in docs/PLAN_WAVE2.md (read it fully, plus CLAUDE.md and docs/agents/common.md and w2-common.md). You are the integration owner for this job, so you MAY edit scripts/main.gd, tools/selftest.gd and create scripts/ui/*.gd and tests if you want. Do not edit anything under tools/pixel, assets, docs/agents or docs/waves.

Requirements:
- No change to look or behaviour. Same screens, same flow, same colours, same sizes.
- Create scripts/ui/ui_context.gd (UiContext), ui_theme.gd (UiTheme, static helpers slab_panel, slab_button, label, letter_tile starting as today's flat styles), setup_screen.gd, board_screen.gd, question_modal.gd, draw_modal.gd, card_view.gd, results_screen.gd exactly as the table in the plan says (class_name, `setup(ctx: UiContext)`, signals out only, built in code).
- scripts/main.gd shrinks to: root Control, background, fonts, GameState/QuestionBank, switching screens by connecting signals.
- Letter count: make the number of letters ONE setting (a const/var in UiContext, default 26) that the board lays out from instead of the hardcoded 7 columns; layout rule: choose row width 3..8 that needs the fewest rows, tie-break on the fullest last row, last row centred, tiles shrink only if they do not fit; default 26 must look like today's board (rows 7,7,7,5 are acceptable and expected). GameState must also use the same count for "all letters used" if it currently hardcodes 26.
- Extend tools/selftest.gd to instantiate every screen headlessly. Run `godot --headless --path . --script res://tools/selftest.gd` (Godot at C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe), exit 0 required. Also launch the game windowed for 3 seconds if possible to confirm no script errors in the output.
- Restore assets/fonts/Bangers-Regular.ttf.import with git checkout before committing if Godot touched it; delete stray .uid noise only if clearly generated and unneeded (keep .uid files for new scripts, the repo tracks them).
- Commit in small steps (one per screen extracted). Do not push. Write docs/notes/split.md with the new structure and anything the next tracks must know. Finish with a summary.
