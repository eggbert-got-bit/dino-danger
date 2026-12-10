# Title Screen v2 — 10 Refinement Passes (Layout A)

## Pass 1 — Dino Head: Skull & Snout Silhouette
- **Weakness**: The dino head was two lumpy overlapping ovals with no skull structure, brow ridge, cheek, or articulated jaw.
- **Fix**: Sculpted a proper T-Rex skull with cranium, raised brow ridge, tapered muzzle with nostril, cheek, articulated lower jaw, and 4-tone green shading with crisp dark outline.

## Pass 2 — Dino Head: Expressive Eye, Teeth, Crest Spikes & Scales
- **Weakness**: The eye was a tiny 3x3 orange dot with no highlight or brow shadow; spikes were tiny 2px nubs; teeth were sparse blocks; skin was flat.
- **Fix**: Upgraded to a 4x4 expressive amber eye with white specular catchlight and brow shadow, added 4 sculpted orange-gold dorsal crest spikes, a clean row of 4 upper + 2 lower teeth, and subtle cheek/snout scale texture.

## Pass 3 — Dino Head: Peeking Claws Gripping the Plaque Edge
- **Weakness**: The dino's neck hung down in front of the sandstone rim, making it look pasted on top instead of peeking over the plaque.
- **Fix**: Tucked the neck cleanly behind the top-left rim and added two 3-fingered green dino hands with white claws gripping over the sandstone plaque edge.

## Pass 4 — Dino Head: Full Animation (Bob, Blink, Look Right, Jaw Open)
- **Weakness**: The claws bobbed off the stone rim, the jaw was static, and the dino never glanced toward the egg.
- **Fix**: Anchored the gripping claws firmly to the plaque rim while the head bobs independently; added smooth blink (frames 13..15), subtle jaw opening (frames 6..10, 24..27), and a glance right toward the egg (frames 22..29).

## Pass 5 — Egg: Volume, Shading, Speckles & Remove Stray Lines
- **Weakness**: Three diagonal claw-scratch lines under the egg read as awkward falling lines; the egg had flat shading and 2px horizontal-dash speckles.
- **Fix**: Removed the stray diagonal lines; added a 5-tone warm orange-cream volume ramp with crescent specular highlight and varied organic speckles.

## Pass 6 — Egg: Cracks & Wobble Build-Up Animation
- **Weakness**: The egg only bobbed vertically 1px and had no shell crack or wobble life.
- **Fix**: Added a crisp dark zig-zag crack with bright lower shell lip and a periodic wobble build-up (calm -> gentle rock -> strong wobble -> settle) pivoted around the egg's base.

## Pass 7 — Egg: Hatchling Eyes Peeking & Shell Crumbs/Sparks
- **Weakness**: The crack stayed closed at the wobble peak with nothing peeking out and no shell crumbs or pop sparks.
- **Fix**: Split and lifted the top shell cap on frames 22..29 to reveal a dark interior with two glowing hatchling eyes peeking out (with a blink on frame 26), plus intentional falling shell crumbs and golden pop sparks during frames 16..25.

## Pass 8 — Plaque Stone Texture, Forked Lava Fissures & 3D Bones
- **Weakness**: The basalt backing looked flat with sparse dots, the side lava cracks looked like straight bars, and the bones were flat 2-tone rectangles.
- **Fix**: Added subtle chiseled basalt strata and hairline cracks, forked the glowing lava fissures, and added 3D shading (`w0`/`w1`/`w2`/`w3`) to both corner bones.

## Pass 9 — Lettering Bevels & DANGER Magma Glow Wave
- **Weakness**: The 2px top bevel washed out the upper edges of "DINO" and "DANGER", and the magma glow pulsed uniformly instead of flowing.
- **Fix**: Tightened to a crisp 1px specular bevel + 1px inner chamfer for sharper carved sandstone letters, and added a smooth upward-traveling magma glow wave through "DANGER" across the 32-frame loop.

## Pass 10 — Ember Spark Paths, Seamless Loop & Final Layout A Verification
- **Weakness**: Rising ember sparks at `x0=54` and `x0=170` drifted across the dino's eyelid and the egg crack.
- **Fix**: Repositioned ember paths to rise cleanly from the lava fissures and letter gaps away from the dino face and egg. Verified `logo.png`, `logo_sheet.png`, `logo_preview.gif` (32-frame seamless loop), plus `title_A.png` (4 teams), `title_A_2teams.png`, and `title_A_6teams.png` (2x3 grid).
