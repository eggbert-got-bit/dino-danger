# Track ui-board: letter board

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-board`.

## You may create or edit ONLY
`scripts/ui/board_screen.gd`, `tests/ui/board.gd`, `docs/notes/ui-board.md`.

## Goal
Build the board from the approved mockup (`docs/notes/` will hold a copy of the board mockup; layout: slab header with "TEAM N: CHOOSE A LETTER!" and a footprint tile on each side, 7-column grid of footprint letter tiles for A-Z, slab scoreboard with the active team in gold, clay End game button). Letters from `GameState.LETTERS`; used letters (`ctx.game.used`) show the dug pit with its idle animation; picking a letter plays the pickaxe break animation (letter label shakes then fades), then emits `letter_picked`. Hover state is the gold-edged tile. Animations are `AtlasTexture`/frame-stepped `TextureRect`, 16 fps, nearest filter, driven by one timer.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-board.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
