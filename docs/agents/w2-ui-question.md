# Track ui-question: question modal

Read `docs/agents/common.md` and `docs/agents/w2-common.md` first. Branch `w2/ui-question`.

## You may create or edit ONLY
`scripts/ui/question_modal.gd`, `tests/ui/question.gd`, `docs/notes/ui-question.md`.

## Goal
Restyle the question modal: sand slab panel, team and letter header, category/difficulty tag, large prompt (54 px or more) with the Korean line beneath, answer hidden until "Show answer", then answer and "Also accept" shown with Correct / Wrong buttons (lime and red slab buttons). Long prompts must wrap and never overflow 1280x720. Emit `answered(correct)`.

## Design decisions (owner, 2026-12-11)
- MISCLICK UNDO: pressing Correct or Wrong does not emit `answered` immediately. Show the choice highlighted with a large UNDO button (at least 200x80) and a draining bar for 3 seconds; pressing UNDO returns to the Correct / Wrong choice with nothing recorded; when the bar runs out, emit `answered(correct)` exactly once. A second press on the same chosen button commits immediately (skip the wait). Guard against double emits and against emitting after the modal has been freed. The test must cover: commit after timeout, undo then other choice, immediate commit, single emit.

## Done when
The screen matches the dino look end to end, selftest and your test pass, you checked a 1280x720 screenshot, and `docs/notes/ui-question.md` lists what you built, the assets and `UiTheme` helpers you use, and any Requests.
