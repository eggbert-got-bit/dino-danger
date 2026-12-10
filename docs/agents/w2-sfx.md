# Track sfx: sound effects

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/sfx`.

## You may create or edit ONLY
`scripts/audio/*`, `assets/audio/*`, `tools/audio_*.js`, `docs/notes/sfx.md`.

## Goal
Generate short retro sound effects with a Node script (no dependencies; write 16-bit mono WAV files) into `assets/audio/`: tile click, pickaxe hit, tile shatter, card flip, points gained, volcano rumble, meteor boom, rare shimmer, swap whoosh, correct, wrong, win fanfare. Provide `scripts/audio/sfx.gd` (`class_name Sfx`, a `Node` that preloads the files and exposes `play(name: String)` with a small pool of AudioStreamPlayers and a `muted` flag). Do not edit `project.godot`; the owner wires it in. Keep each sound under 1.5 s and the master level moderate.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/sfx.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
