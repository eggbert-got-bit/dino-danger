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

