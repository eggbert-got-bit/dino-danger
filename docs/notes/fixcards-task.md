# Fix: tests/ui/cards.gd fails and hangs after the wave 2 merge

After merging all six wave 2 tracks into main, `godot --headless --path . --script res://tests/ui/cards.gd` fails at tests/ui/cards.gd:93 ("Swap button must use CHANGE_BG") and then HANGS (never exits). Cause: the test expects the swap button's "normal" stylebox to be a flat StyleBoxFlat with bg_color == UiContext.CHANGE_BG, but ui-theme's UiTheme.slab_button now builds a textured/9-slice style for kind "change" (see scripts/ui/ui_theme.gd).

Do:
1. Run `godot --headless --path . --import` first, then run the failing test (Godot at C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe), use a 60 s time limit.
2. Fix the TEST so it no longer depends on a flat style: assert the swap button exists, is for the right team, uses the "change" slab look (e.g. its normal stylebox is a StyleBoxTexture, or check metadata you can set), and that pressing it swaps the totals. Prefer fixing the test; only touch scripts/ui/draw_modal.gd if the button truly shows the wrong look (then verify visually: a change/blue-ish slab with readable text).
3. Make all of tests/ui/*.gd fail fast: any failed assertion must quit with a non-zero exit code instead of hanging (e.g. replace `assert` with a helper that prints and calls quit(1), or add a watchdog timer that quits(1) after 20 s). Apply the same pattern to tests/ui/cards.gd only unless the others hang too; check each one with a 60 s limit.
4. Run every tests/ui/*.gd and tools/selftest.gd; all must exit 0.
Touch only: tests/ui/*.gd, scripts/ui/draw_modal.gd (only if needed), docs/notes/fixcards-task.md. Commit small, do not push. Finish with a summary.
