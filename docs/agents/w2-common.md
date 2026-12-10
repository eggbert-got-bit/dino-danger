# Wave 2 rules (on top of `docs/agents/common.md`)

Wave 2 replaces the flat placeholder UI with the dino UI. Step 0 already split `scripts/main.gd` into one script per screen; each track owns exactly one screen file (plus its test).

## Screen contract
- A screen is a `Control` subclass with a `class_name`, built in code (no `.tscn` editing), `func setup(ctx: UiContext) -> void` called before it enters the tree, and signals out. It never calls `main.gd`, never reaches into the scene tree for other screens, never changes `GameState` except where its brief says (the draw modal mutates scores through `ctx.game` exactly as today's code does).
- Look and feel comes from `UiTheme` (frozen API: `slab_panel`, `slab_button`, `label`, `letter_tile`, colours, fonts). Do not hardcode colours or fonts that `UiTheme` provides. If you need a missing helper, write it under "Requests"; build it locally inside your own file in the meantime.
- Assets come from `assets/ui/` (wave 1 `ui-assets`, listed in `assets/ui/README.md`) and `assets/pixel/`. Nearest filter, no smoothing. If an asset you need is not on `main` yet, draw a flat placeholder and mention it in your notes.

## Readability (projector, back of a classroom)
- Body text at least 28 px, titles 60 px or more, answer text 54 px or more. Jersey 10 for UI text, display font only where the current code uses it.
- Contrast: cream text with a dark outline on dark panels; dark text on sand. Never colour alone as the signal.
- Click targets at least 120 x 64 px; keep every control inside a 1280x720 viewport and check 1920x1080 scales sensibly.

## Tests
- Each track ships `tests/ui/<screen>.gd` (`extends SceneTree`, run with `godot --headless --path . --script res://tests/ui/<screen>.gd`, exit 0 = pass). It instantiates the screen with a `UiContext` built from a real `GameState` and `QuestionBank`, presses its buttons through signals, and checks the signals fire. It must not need a window.
- `tools/selftest.gd` must keep passing.
- A screenshot is the real check: build a temporary `tools/_shot.gd` (windowed run, 1280x720) to render your screen, look at it, then delete the script before committing.
