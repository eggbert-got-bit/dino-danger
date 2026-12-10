# Track ui-cards: draw modal and cards

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-cards`.

## You may create or edit ONLY
`scripts/ui/draw_modal.gd`, `scripts/ui/card_view.gd`, `scripts/card_art.gd`, `tests/ui/cards.gd`, `docs/notes/ui-cards.md`.

## Goal
Restyle the draw modal around the card (the pixel frames already exist). Keep every mode: ready, points, ended, swap, rare, with the same game logic. Wire the new Rare and Change card art from wave 1 (`assets/pixel/rare_card.png`, `change_card.png`) into `PIXEL_SHEETS` if present. Add a short card flip or slide-in when a card is drawn. Buttons use `UiTheme` slab buttons; swap-target buttons use the blue Change colours.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-cards.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
