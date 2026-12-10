# Title screen design (mockups first)

Design the Dino Danger title / setup screen. Today it is plain Godot controls (see show_setup in scripts/main.gd): big text "DINO DANGER", subtitle "Dino Island review game", a Teams spinner (2..6), one name field per team, a question-bank status line with a Load button, and a Start button. Do NOT edit scripts/main.gd or any Godot file: this task is art and mockups only.

This branch already has the approved animated background (assets/ui/bg/bg_sheet.png, 48 frames of 640x360, shown 2x at 1280x720) and slab/tile UI assets in assets/ui/ (fossil slabs, buttons, footprint tiles; see tools/pixel/ui_*.js and docs/notes). Reuse them; match the look of the letter-picking screen.

Deliver:
1. A LOGO: pixel-art "DINO DANGER" title, chunky readable carved-stone / fossil-slab lettering with a dino motif (e.g. a dino head or egg peeking over the letters, claw scratches, lava glow, bones). Generator `tools/pixel/ui_logo.js` writes `assets/ui/title/logo.png` (static) and `logo_sheet.png` (animated loop, 32+ frames: glow pulse, ember sparks, eyes blink, subtle bob) plus `logo_preview.gif`.
2. THREE different full-screen layout mockups (1280x720), named A, B, C, built as HTML rendered to PNG with headless Edge (use C:/ style paths): `docs/notes/title-mockups/title_A.png` etc. Each shows: logo, subtitle, team count control (2..6) with 4 teams showing as name fields in slab style, question-bank status ("Bank: 40 questions") with a Load button, and a big START button. Variants should differ meaningfully (e.g. A: centred stack over the full bg; B: logo top with a wide stone tablet panel holding the form; C: logo left, form right on a tablet, dino mascot).
3. Make it readable from the back of a classroom: titles 80px+, labels 32px+, input text 28px+, high contrast, big touch/click targets (START at least 320x90). Font: Jersey 10 (assets/fonts).

Style: tools/pixel/style.ref, nearest filter, no smoothing. Quality gate: render, LOOK at every mockup, and iterate at least 3 times fixing anything flat, cramped, low-contrast or off-centre before committing. Commit small, do not push. Touch only: tools/pixel/ui_logo.js, assets/ui/title/*, docs/notes/title-mockups/*, docs/notes/title-task.md. Finish with a summary and what you checked.

---
# v2: layout A chosen. 10 refinement passes, especially the EGG and the DINO HEAD

The user chose layout A (title_A). Drop B and C (delete their png/html and keep render.js working for A only). Now do exactly 10 passes. Each pass: render title_A.png and a 6x zoom crop of the logo's dino head and egg (also zoom of the full logo), LOOK, name the single biggest weakness, fix it, re-render. Commit every 2-3 passes. Keep a log in docs/notes/title-passes.md (Pass 1..10).

Focus (most passes): 
- DINO HEAD (green, peeking over the logo's top-left): make it a charming, well-drawn dinosaur head: proper skull shape with snout, nostril, big expressive eye with highlight and brow, row of small teeth, cheek, crest/spikes, scales or texture, 4-tone shading with a dark outline, clean silhouette. It should look like it is peeking over the plaque (claws/fingers gripping the plaque edge would be great). Animate: blinking, head bobbing, jaw/mouth small movement, occasional look toward the egg.
- EGG (orange, top-right): a speckled dino egg with proper volume (4-tone shading, highlight), cracks, a wobble animation that builds up and then a tiny hatchling or eyes peeking from a crack now and then; a few tiny sparks/falling bits; make the "falling lines" beside it intentional (motion lines or crumbling shell pieces) or remove them.
- Then general logo polish: lettering bevels, lava glow in DANGER, plaque stone texture and cracks, bones, ember sparks. Keep it all crisp and readable from the back of a room.
Keep layout A's form (teams 2..6, names, bank, START) as is, but fix anything cramped; also render A with 2 teams and with 6 teams (name slabs must still fit and stay centred; wrap to 2 rows of 3 for 6) as title_A_2teams.png and title_A_6teams.png.

Regenerate assets/ui/title/logo.png, logo_sheet.png, logo_preview.gif (animated loop, 32+ frames, seamless). Only touch the files you own (tools/pixel/ui_logo.js, assets/ui/title/*, docs/notes/title-mockups/*, docs/notes/title-passes.md, docs/notes/title-task.md). Commit small, do not push. Finish with a summary of the 10 passes.
