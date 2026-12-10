# Track ui-results: results screen

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-results`.

## You may create or edit ONLY
`scripts/ui/results_screen.gd`, `tests/ui/results.gd`, `docs/notes/ui-results.md`.

## Goal
Build the game-over screen: GAME OVER title, a podium (1st gold slab on a tall stone pedestal, 2nd and 3rd shorter, others as a list), the winner announced with a little bone-and-dust celebration animation, Play again and Quit buttons. Use `ctx.game.ranking()`. Emit `play_again` and `quit_pressed`.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-results.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
