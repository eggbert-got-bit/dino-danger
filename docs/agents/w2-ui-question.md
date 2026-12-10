# Track ui-question: question modal

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-question`.

## You may create or edit ONLY
`scripts/ui/question_modal.gd`, `tests/ui/question.gd`, `docs/notes/ui-question.md`.

## Goal
Restyle the question modal: sand slab panel, team and letter header, category/difficulty tag, large prompt (54 px or more) with the Korean line beneath, answer hidden until "Show answer", then answer and "Also accept" shown with Correct / Wrong buttons (lime and red slab buttons). Long prompts must wrap and never overflow 1280x720. Emit `answered(correct)`.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-question.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
