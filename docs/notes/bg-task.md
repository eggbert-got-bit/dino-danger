# Animated pick-screen background

`tools/pixel/ui_bg.js` is a draft static background (320x180 art px, shown at 4x = 1280x720): dusk sky, volcano on the right, palms, ground strata with buried fossils, vignette. It writes bg.png in the current folder. Reference look: it sits behind the letter-picking board (tiles + header in the middle, scoreboard along the bottom).

Do this:
1. Smooth the grain: the right side (volcano glow and the edge vignette) uses ordered dither that looks noisy. Replace with smooth hard-banded steps (no per-pixel dither noise). Keep the scene otherwise.
2. Animate it as a seamless loop (e.g. 48 frames): volcano rumbling (lava glow pulses, smoke plume rises and drifts, small lava sparks, tiny screen-shake-free tremor of the cone, falling ash), palm fronds swaying, stars twinkling, a pterodactyl gliding across, a few dust motes drifting. Keep the centre area (x 60..260) calm and dark so tiles stay readable; most motion at the sides and horizon.
3. Output: `node tools/pixel/ui_bg_anim.js [outDir]` (default assets/ui/bg) writes `bg_sheet.png` (frames as a horizontal strip, 320x180 each) and `bg_preview.gif` (4x). Reuse the PNG encoder from ui_fossil.js and the GIF encoder pattern in tools/pixel/ui_dig_pick.js.
4. Keep tools/pixel/ui_bg.js exporting a `frame(f)` function if easier; the static bg.png output may stay.

Style: tools/pixel/style.ref, nearest filter, no smoothing/blur. Do not touch any other existing file. Commit small, do not push. Finish with a summary and how you checked (render a few still frames to PNG and look at them).
