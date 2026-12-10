# Track ui-setup: title screen

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-setup`.

## You may create or edit ONLY
`scripts/ui/setup_screen.gd`, `tests/ui/setup.gd`, `docs/notes/ui-setup.md`.

## Goal
Restyle the title and setup screen: DINO DANGER logo treatment (stone-carved lettering feel, spine or footprint decoration), team count stepper and 2-6 name fields as dug-out inset fields with sand slab frames, the question bank status line, a Load question bank button and a large START. Preserve behaviour: file dialog, disabled START when the bank is empty, trimmed names defaulting to "Team N". Emit `start_pressed(team_names)`.

## Design decisions (owner, 2026-12-11)
- Layout A from `docs/notes/title-mockups/title_A.png` (also `_2teams`, `_6teams`): animated bg `assets/ui/bg/bg_sheet.png` (48 frames of 640x360, ~12 fps, drawn 2x with nearest filter), animated logo `assets/ui/title/logo_sheet.png` (frame size and count: see `tools/pixel/ui_logo.js`), subtitle, TEAMS 2..6 button row, name slabs (6 teams wrap to 2 rows of 3), bank status and Load button, big green START.
- SOUND TOGGLE: add a large speaker on/off button (at least 96x96) in a corner of the title screen. It emits a new signal `sound_toggled(on: bool)` (default on); the screen does not play audio itself. `main.gd` wires it to `Sfx.muted` at integration. Draw the icon from flat shapes if no asset exists (list it under Requests).

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-setup.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
