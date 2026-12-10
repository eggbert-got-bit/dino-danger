# Track ui-theme: slab theme

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-theme`.

## You may create or edit ONLY
`scripts/ui/ui_theme.gd`, `assets/ui/theme/*`, `docs/notes/ui-theme.md`.

## Goal
Turn the wave 1 slab assets (`assets/ui/README.md`) into the frozen `UiTheme` API: `slab_panel(kind)` and `slab_button(text, kind, size)` returning 9-slice `StyleBoxTexture` with normal/hover/pressed/disabled looks, `label()` with the Jersey 10 outline style, colours as constants, `letter_tile()` returning a footprint tile button. Keep every existing function signature working; before the assets exist, fall back to the current flat styles. Slab kinds: `sand` (default), `clay`, `hot` (gold edge), `inset` (dark dug-out panel).

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-theme.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
