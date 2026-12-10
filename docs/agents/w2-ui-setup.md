# Track ui-setup: title screen

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-setup`.

## You may create or edit ONLY
`scripts/ui/setup_screen.gd`, `tests/ui/setup.gd`, `docs/notes/ui-setup.md`.

## Goal
Restyle the title and setup screen: DINO DANGER logo treatment (stone-carved lettering feel, spine or footprint decoration), team count stepper and 2-6 name fields as dug-out inset fields with sand slab frames, the question bank status line, a Load question bank button and a large START. Preserve behaviour: file dialog, disabled START when the bank is empty, trimmed names defaulting to "Team N". Emit `start_pressed(team_names)`.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-setup.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
