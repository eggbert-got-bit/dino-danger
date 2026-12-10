# Title screen design (mockups first)

Design the Dino Danger title / setup screen. Today it is plain Godot controls (see show_setup in scripts/main.gd): big text "DINO DANGER", subtitle "Dino Island review game", a Teams spinner (2..6), one name field per team, a question-bank status line with a Load button, and a Start button. Do NOT edit scripts/main.gd or any Godot file: this task is art and mockups only.

This branch already has the approved animated background (assets/ui/bg/bg_sheet.png, 48 frames of 640x360, shown 2x at 1280x720) and slab/tile UI assets in assets/ui/ (fossil slabs, buttons, footprint tiles; see tools/pixel/ui_*.js and docs/notes). Reuse them; match the look of the letter-picking screen.

Deliver:
1. A LOGO: pixel-art "DINO DANGER" title, chunky readable carved-stone / fossil-slab lettering with a dino motif (e.g. a dino head or egg peeking over the letters, claw scratches, lava glow, bones). Generator `tools/pixel/ui_logo.js` writes `assets/ui/title/logo.png` (static) and `logo_sheet.png` (animated loop, 32+ frames: glow pulse, ember sparks, eyes blink, subtle bob) plus `logo_preview.gif`.
2. THREE different full-screen layout mockups (1280x720), named A, B, C, built as HTML rendered to PNG with headless Edge (use C:/ style paths): `docs/notes/title-mockups/title_A.png` etc. Each shows: logo, subtitle, team count control (2..6) with 4 teams showing as name fields in slab style, question-bank status ("Bank: 40 questions") with a Load button, and a big START button. Variants should differ meaningfully (e.g. A: centred stack over the full bg; B: logo top with a wide stone tablet panel holding the form; C: logo left, form right on a tablet, dino mascot).
3. Make it readable from the back of a classroom: titles 80px+, labels 32px+, input text 28px+, high contrast, big touch/click targets (START at least 320x90). Font: Jersey 10 (assets/fonts).

Style: tools/pixel/style.ref, nearest filter, no smoothing. Quality gate: render, LOOK at every mockup, and iterate at least 3 times fixing anything flat, cramped, low-contrast or off-centre before committing. Commit small, do not push. Touch only: tools/pixel/ui_logo.js, assets/ui/title/*, docs/notes/title-mockups/*, docs/notes/title-task.md. Finish with a summary and what you checked.
