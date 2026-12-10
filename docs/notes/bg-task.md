# Animated pick-screen background (v2: much more detail)

The user looked at the v1 result (tools/pixel/ui_bg.js, ui_bg_anim.js, assets/ui/bg) and said: "drawing doesn't look good, poor detail". Redo the ART, keep the animation ideas. Do not just tweak v1.

Why v1 looks poor: flat gradient bands, a plain triangle volcano, stick-thin palms, noise-only ground, tiny low-contrast fossils, concentric-ring glow.

Target: a rich, hand-made-looking dusk prehistoric dig-site scene, like a good 16-bit game background. Canvas 640x360 art px (shown 2x at 1280x720, 3x at 1920x1080), nearest filter only. Use a limited but richer palette (24-40 colours) with real shading (3-5 tones per material, light from the glowing volcano on the right plus cool moonlight from top-left).

Required detail:
- SKY: soft dusk gradient with hand-placed dither only at band edges (small, clean), a big pale moon with craters, wispy layered clouds lit orange from below on the volcano side, ~60 stars of 2 sizes.
- VOLCANO (right, big): faceted rock with ridges and shaded gullies, lava rivers running down in glowing cracks, bright crater with lava lake, ember glow reflected on nearby rock, ash/smoke plume with layered billows (lit orange underneath, grey-black on top).
- MIDGROUND: 2 layers of misty silhouetted hills/jungle for depth (atmospheric haze, lighter and bluer farther away), a lake or river with moon and lava reflections that ripple.
- FOREGROUND FRAMING (left and right edges only; keep the centre x 120..520 calm and dark so letter tiles stay readable): big cycads, tree ferns and palms with proper leaflets (feather fronds, not single arcs), thick textured trunks, hanging vines, large leaves, rocks, grass tufts, a sauropod silhouette (brontosaurus) wading far away.
- GROUND (bottom 25%): layered strata with clear distinct colours and wavy boundaries, embedded pebbles with highlights, roots, cracks, and well-drawn fossils (dinosaur skull, ribcage, ammonite, bones) with proper shading and outline, readable at a glance at the left and right sides. Remember the scoreboard covers the middle-bottom.

Animation (48-frame seamless loop): lava glow pulse and flowing lava, rising layered smoke, flying embers/sparks and falling ash, tremor of small rocks/dust at volcano base, fronds swaying with phase offsets, stars twinkling, clouds drifting, water ripples and reflection shimmer, a pterodactyl gliding across, fireflies/dust motes. Centre area stays calm.

Output: `node tools/pixel/ui_bg_anim.js [outDir]` (default assets/ui/bg) writes bg_sheet.png (horizontal strip, 640x360 frames) and bg_preview.gif (2x). Overwrite v1 outputs. Delete obsolete v1 files you replace.

Quality gate: render stills of frames 0, 12, 24, 36 and a 4x zoom crop of the volcano, the left foreground, and the bottom fossils to PNG, LOOK at them, and iterate at least 3 times fixing anything that looks flat, noisy, blocky or low-detail before committing. Also render the scene with a mock board overlay (a 7-column grid of light 99px squares in the middle plus a slab bar at top and bottom) to confirm readability.

Style: tools/pixel/style.ref. Do not touch other existing files. Commit small, do not push. Finish with a summary and what you checked.

---
# v3: 10 refinement passes on the VOLCANO and the BONES (fossils)

The v2 scene is approved overall. The user wants 10 passes of refinement, focused ONLY on (a) the volcano and (b) the buried bones/fossils. Do not change the rest of the scene beyond what is needed (sky, palms, lake, ground strata stay).

Do exactly 10 passes. Each pass: render a 4x zoom crop of the volcano and a 4x crop of the fossil strip to PNG, LOOK at them, name the single biggest weakness, fix it, re-render. Commit after every 2-3 passes. Keep a short log of what each pass fixed in docs/notes/bg-passes.md.

Volcano goals: believable mountain form (irregular ridgeline, broken crater rim, separate rock facets with consistent light from the lava side, cool rim light from the moon on the other side), rock texture (cracks, strata lines, scree, boulders), lava rivers that branch and thin out with bright cores, dark cooled crust edges, glowing ember pools, crater lake with churning surface, smoke billows with distinct shaded lobes and lit undersides, heat haze above the crater, fiery glow cast on nearby clouds, hills and water. Animation: lava flows down the rivers (moving bright pulses), crater lake churns, embers rise and fade, smoke billows evolve, occasional bigger eruption burst with ash, all as a seamless 48-frame loop.

Bones goals (bottom strip): each fossil gets a clear silhouette and anatomy: T. rex skull with brow ridge, eye socket, nasal opening, individual teeth with highlight, jaw hinge; ribcage with curved ribs of varying size and a spine; long bones with proper knuckle ends; ammonite with accurate whorl and ribs; add a few more (a claw, vertebrae chain, a trilobite or small skull, a footprint). Shade every bone with 4 tones (lit top-left, shadow bottom-right), dark outline, soil crumbs and cracks overlapping the edges so they look embedded, slightly different bone age tones, subtle dust/sparkle on one fossil in the animation. Keep fossils readable: they sit at the left and right of the bottom strip; the middle is covered by the scoreboard.

Quality gate as before: no flat, noisy, blocky areas. Finish with the 10-pass log summary. Same outputs as v2 (overwrite bg_sheet.png and bg_preview.gif).

---
# v4: another 10 passes on the VOLCANO and the BONES

v3 is committed. The user wants 10 MORE passes on the same two things. Append to docs/notes/bg-passes.md (Pass 11..20). Same loop as v3: each pass render a 4x crop of the volcano and of the fossil strip, LOOK, name the biggest weakness, fix, re-render. Commit every 2-3 passes. Outputs overwrite bg_sheet.png and bg_preview.gif.

Known weaknesses to attack (reviewer's notes on v3):
- Fossils: the trilobite, vertebrae chain, claw and footprint are tiny and low-contrast and hard to read; the ribcage looks like a rake. Make every fossil bigger or bolder, higher contrast against the soil (lighter bone against darker soil, a thin dark outline plus a soft shadow cast onto the soil), anatomically more convincing (ribs that curve around a spine with graduated sizes, skull with lower jaw and teeth rows, long bones with distinct condyles). Add a second row of fossils deeper in the darker strata at different sizes for depth, and a few small fragments. Keep the middle (x 200..440 of 640) calm because the scoreboard covers it.
- Volcano: still a bit flat and smooth. Add more rock mass detail (jagged ridge silhouette, secondary vents, boulders and scree at the base, ash dusting), stronger value contrast between lit and shadow faces, volcanic lightning or a brighter eruption burst with falling lava bombs, pyroclastic glow on the smoke underside, lava that visibly flows (animated moving bright pulses and drips), and a bolder reflection on the lake. Keep it from looking noisy.
- Check the whole thing still reads well behind a mock board overlay; keep the centre calm.

Finish with a summary of passes 11-20.

---
# v5: another 10 passes (Pass 21..30) on the VOLCANO and the BONES

Same loop and rules as v3/v4 (append to docs/notes/bg-passes.md as Pass 21..30, 4x crops, look, fix the biggest weakness, commit every 2-3 passes, overwrite bg_sheet.png and bg_preview.gif, keep the centre x 200..440 calm).

MANDATORY physics fix from the user: when lava spurts out of the volcano (lava bombs, sparks, droplets, ember arcs), each blob must follow a ballistic arc and LAND on a surface before it disappears: the volcano's slopes, the rocks at the base, or the lake. Never fade out in mid-air. On impact show a small splash: on rock a few bright sparks and a brief glowing splat that cools to dark crust or runs down the slope as a lava drip; in water a ring ripple, a steam puff and a brief hiss of bright pixels, and the lake reflection flickers. Smaller embers can drift up and burn out, but anything that is launched ballistically must visibly hit something first. Make the landing points consistent with the terrain (compute the surface height under the landing x; the slope line of the cone, then the shoreline/water line). Make bombs vary in size and speed so the loop shows several in flight at different phases, still a seamless 48-frame loop.

Also continue general polish on the volcano and bones: anything that still looks flat, noisy, blocky or cut off (fossils cut at the bottom edge should be fully inside the frame or deliberately cropped at the edge, not half drawn).
Finish with a summary of passes 21-30 and how you verified the lava lands (render frame strips of one bomb's flight and impact).
