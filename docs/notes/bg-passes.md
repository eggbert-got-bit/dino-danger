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



