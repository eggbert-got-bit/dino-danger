# Background v3 Refinement Passes (Volcano & Bones)

## Pass 1 — Volcano form & broken crater rim
- **Weakness**: Symmetrical cone silhouette and flat elliptical saucer crater rim with no cool moonlight rim-lighting.
- **Fix**: Added asymmetric craggy shoulders to `volcBounds`, replaced the flat ellipse with a jagged broken caldera back wall and lava-breach front lip (`craterRimOffset`), and added cool moonlight rim-lighting (`3`/`24`) along the left silhouette ridge.

## Pass 2 — Volcano rock facets, cracks, strata & scree
- **Weakness**: Smooth vertical facet stripes lacking geological texture, rock fractures, or base debris.
- **Fix**: Rebuilt `volcStatic` with 6 kinked radial ridges, sloped volcanic strata ledges, diagonal crack noise, cool moonlit outer-left facets, and 28 shaded scree boulders piled along the waterline base.

## Pass 3 — Branching lava rivers, cooled crust & ember pools
- **Weakness**: Uniform orange lava ribbons without dark cooled crust edges, fine branching tendrils, or glowing pools.
- **Fix**: Added a 4th tapering tendril branch, dark cooled basalt crust edges (`lavaMask = 2`) framing the molten core, and 4 churning glowing ember pools at the branch junction and waterline deltas.

## Pass 4 — Churning crater lake, heat haze & eruption burst
- **Weakness**: Static crater lake surface with no heat distortion or periodic eruption activity.
- **Fix**: Added animated floating dark crust islands and churning veins in the crater lava lake, subtle horizontal heat-haze shimmer above the caldera, and a periodic 48-frame eruption burst of arcing molten bombs.

## Pass 5 — Sculpted smoke billows & fiery underside glow
- **Weakness**: Smoke plume read as a flat dark band rather than distinct billowing lobes with fiery underlighting.
- **Fix**: Upgraded `drawSmoke` to 3 overlapping cauliflower lobes per puff with moonlit top-left lobe highlights (`12`), dark core shadows (`10`), and bright orange/ember underlighting (`21`/`14`/`13`) reacting to the eruption surge.

## Pass 6 — 4-tone bone shading & anatomical T. rex skull
- **Weakness**: Fossils used flat 3-tone shading and the T. rex skull was a smooth oval with 4 round dots and stick teeth.
- **Fix**: Upgraded `renderFossil` to 4-tone directional shading (`39`/`38`/`37`/`36` + `33` outline) with age-tone palettes, and rebuilt the T. rex skull with a sculpted brow ridge, deep orbit, antorbital/temporal fenestrae, nasal opening, articulated jaw hinge, and conical highlighted teeth.

## Pass 7 — Articulated ribcage & sculpted long bones
- **Weakness**: Ribcage was a uniform bar with identical prongs; long bones lacked knuckle anatomy and shaft taper.
- **Fix**: Rebuilt the ribcage with 8 articulated vertebrae, neural spines, intervertebral grooves, and 7 curved tapering ribs of varying length; rebuilt both long bones with tapered shafts and flared condyle knuckles.

## Pass 8 — Logarithmic ammonite whorl & curved relief ribs
- **Weakness**: Ammonite read as a solid disc with random black ticks instead of a coiled shell.
- **Fix**: Rebuilt the ammonite using a true logarithmic spiral (`r = 1.6 * exp(0.142 * a)`), continuous dark spiral suture between coils, and curved radial ribs with highlight/shadow relief.

## Pass 9 — Additional fossils (raptor claw, footprint, trilobite, vertebrae chain)
- **Weakness**: Sparse fossil variety in the visible left/right ground zones.
- **Fix**: Added a curved raptor sickle claw (far-left), recessed 3-toed dino footprint (left-upper), 3-lobed segmented trilobite (right-upper), and articulated tail vertebrae chain (far-right bottom), all positioned outside the middle scoreboard area.

## Pass 10 — Embedded soil crumbs, hairline cracks & fossil sparkle animation
- **Weakness**: Fossils sat cleanly on top of strata with no overlapping dirt/cracks or subtle animated life.
- **Fix**: Added soil crumbs and hairline geological cracks overlapping fossil edges so they sit embedded in the strata, plus a subtle periodic 48-frame sparkle glint on the T. rex skull brow and ammonite whorl; exported final `bg_sheet.png` and `bg_preview.gif`.

---

# Background v4 Refinement Passes (Volcano & Bones, Passes 11–20)

## Pass 11 — Jagged volcano ridge silhouette, higher rock contrast & ash dusting
- **Weakness**: Volcano left slope still read smooth and rock facets had low value contrast between lit faces and gullies.
- **Fix**: Added craggy stepped outcrops to `volcBounds`, deepened shadow gullies (`15`) against moonlit outer ridges (`3`/`24`) and warm central lava-lit crests (`19`), and added cool grey-violet ash dusting (`12`) on upper-slope strata ledges.

## Pass 12 — Secondary flank vents (fumaroles) & bolder base boulders
- **Weakness**: Volcano flanks lacked secondary geothermal activity and base scree boulders blended into the dark rock.
- **Fix**: Added 2 pulsing glowing flank fumaroles with rising steam wisps on the left shoulder, and upgraded the waterline talus apron with 42 larger shaded basalt boulders and scree pebbles.

## Pass 13 — Bold flowing lava pulses & delta splashes
- **Weakness**: Lava river pulses were too fine and uniform to read clearly as flowing magma.
- **Fix**: Lengthened the river flow wavelength to 24 px with bright white-yellow (`23`) travelling magma slugs and added animated molten splashes popping at the branch junction and waterline deltas.

## Pass 14 — Volcanic lightning & brighter eruption burst with arcing lava bombs
- **Weakness**: Eruption burst was subtle and lacked dramatic atmospheric spectacle in the ash plume.
- **Fix**: Added a flickering jagged volcanic lightning bolt inside the ash column during the eruption peak (frames 16, 17, 19), a bright lava fountain at the crater mouth, and 16 arcing lava bombs with 4-step glowing trails.

## Pass 15 — Pyroclastic smoke underglow & bolder lake lava reflection
- **Weakness**: Smoke underside and lake lava reflection were slightly muted compared to the brighter crater and lava rivers.
- **Fix**: Intensified pyroclastic underlighting (`22`/`21`/`14`) on the lower smoke billows and expanded the lake lava reflection with bright `23` hot-yellow shimmer streaks and secondary delta reflections.

## Pass 16 — Soft soil cast shadows, higher bone contrast & refined T. rex skull
- **Weakness**: Fossils had moderate contrast against the brown strata and lacked cast shadows onto the soil; T. rex lower teeth blended into the jaw.
- **Fix**: Added a +2,+2 soft drop shadow onto the soil in `renderFossil`, lifted `TONE_IVORY` to `[37, 38, 39, 7]`, and added a dark recessed mouth cavity behind the T. rex upper and lower teeth rows.

## Pass 17 — Anatomically convincing curved ribcage & continuous spine
- **Weakness**: Ribcage read like a disconnected rake with nearly identical vertical prongs.
- **Fix**: Rebuilt the ribcage with a continuous arched dorsal spine, rounded vertebral centra, angled neural spines, and 7 graduated barrel-chested C-curved ribs sweeping around the chest cavity.

## Pass 18 — Bigger, bolder raptor claw, footprint, trilobite & vertebrae chain
- **Weakness**: Trilobite, vertebrae chain, claw, and footprint were too small and low-contrast to read at a glance.
- **Fix**: Enlarged and resculpted all four: bold sickle claw with knuckle base, recessed 3-toed dino footprint with lit mud rim, larger 3-lobed trilobite with genal spines and compound eyes, and 5 articulated caudal vertebrae with neural spines and chevrons.

## Pass 19 — Second deeper row of fossils in darker lower strata
- **Weakness**: Bottom dark stratum (`y = 344..360`) was empty, missing layered archaeological depth.
- **Fix**: Added a deeper row of aged-tone fossils at varied sizes on the left and right (small coiled ammonite, curved rib/jaw fragment, buried tibia long bone with condyles, and ribbed bivalve shell), keeping the middle scoreboard zone calm.

## Pass 20 — Scattered bone shards, mock board check & final v4 asset export
- **Weakness**: Visible strata gaps between major fossils lacked small fossilized fragments.
- **Fix**: Added 6 small bone shards and isolated tooth fragments in the left/right strata, verified readability behind the mock board overlay, and exported final `assets/ui/bg/bg_sheet.png` and `assets/ui/bg/bg_preview.gif`.

---

# Background v5 Refinement Passes (Volcano & Bones, Passes 21–30)

## Pass 21 — Terrain surface height & ballistic lava bomb physics
- **Weakness**: Previous eruption lava bombs faded out in mid-air instead of following ballistic arcs to a terrain surface.
- **Fix**: Added `volcSurfaceY(x)` from `volcBounds` and `WATER_Y`, and replaced the mid-air-fading bombs with 14 precomputed ballistic `LAVA_BOMBS` (varied sizes, speeds, angles, and staggered 48-frame phases) that always land on either the volcano slopes/base rocks or the lake surface.

## Pass 22 — Rock impact splashes, sparks & cooling lava drips
- **Weakness**: Lava bombs landing on the volcano rock only showed a brief 3-pixel flash.
- **Fix**: Added rock impact physics in `drawLavaBombs`: bright impact flash with 3–5 arcing sparks, a glowing splat that cools through `23 -> 22 -> 21 -> 20 -> 19 -> 16` dark basalt crust, and a molten lava drip trickling down the slope.

## Pass 23 — Water impact ripples, steam puffs, hiss & lake reflection flicker
- **Weakness**: Lava bombs landing in the lake lacked water interaction.
- **Fix**: Added water impact physics in `drawLavaBombs`: brief bright hiss pixels on entry, expanding elliptical water ring ripples, rising dithered pale steam puffs, and a local shimmering lake reflection flicker under the splash; added `writeBombStrip` to `ui_bg_anim.js` to visually verify both rock and water landings.

## Pass 24 — Clean organic fumarole steam wisps
- **Weakness**: Secondary flank fumaroles drew large checkerboard-dithered circles that read as blocky squares on the left volcano slope.
- **Fix**: Replaced the oversized checkerboard discs with slender, wavy 1–2 px rising steam wisps that fade cleanly against the dark basalt flank.

## Pass 25 — Natural branching lava rivers without figure-8 crossover
- **Weakness**: The left lava river branch started to the right of the main channel and crossed over it in an unnatural figure-8 loop.
- **Fix**: Anchored both secondary branches directly to the main channel at `t = 0.34` and `t = 0.56` (`mainLeft(0.34)` / `mainLeft(0.56)`) so they diverge cleanly downhill into separate deltas.

## Pass 26 — Fix bottom-edge clipping of small ammonite & deepen fossil 3D shading
- **Weakness**: The deep-row small ammonite on the bottom-left was cut off at `y = 360`, and `renderFossil` left wide bone interiors too flat.
- **Fix**: Repositioned the small ammonite to `cy = 347` with slightly tighter whorl (`a <= 13.8`) so it sits 100% inside the frame, and extended `renderFossil` interior shade checks (`nB3 && nR2`) for rounder 3D bone volume.

## Pass 27 — Sculpt T. rex skull internal shading
- **Weakness**: T. rex skull face read as a flat pale ivory cutout despite crisp fenestrae and teeth.
- **Fix**: Added directional internal bone shading on the T. rex skull: brow-ridge highlight and under-brow shadow, upper snout ridge highlight, maxilla curvature shade, jugal cheekbone highlight/hollow, and lower-jaw cylindrical shading.

## Pass 28 — Large ammonite outer-chamber ribs & femur 3D cylindrical shading
- **Weakness**: The large ammonite's outer chamber mouth was a blank ivory blob, and the femur shaft lacked cylindrical shading.
- **Fix**: Extended the ammonite's curved radial ribs through `a <= 18.2` with `37`/`7` trough-and-ridge contrast, and added upper-shaft highlights (`7`), lower-shaft shading (`38`/`37`), and intercondylar grooves to the femur.

## Pass 29 — Dino footprint separation & crisp scallop/bivalve shell
- **Weakness**: The 3-toed dino footprint crowded the top of the ribcage, and the bottom-right scallop shell's converging grooves merged into a dark center blob.
- **Fix**: Shifted the dino footprint cleanly to `(174, 293)` clear of the ribcage spines, and rebuilt the scallop shell with small hinge ears and radial ribs starting at `r = 3.6` outside the umbo.

## Pass 30 — Final verification, bomb impact strips, mock board & v5 asset export
- **Weakness**: Final exported `bg_sheet.png` and `bg_preview.gif` needed regeneration and full verification after passes 21–29.
- **Fix**: Verified ballistic bomb flight and rock/water surface impacts via `bomb_rock_strip.png` and `bomb_water_strip.png`, confirmed tile/scoreboard readability on `mock_board.png`, and exported final 48-frame `assets/ui/bg/bg_sheet.png` and `assets/ui/bg/bg_preview.gif`.



