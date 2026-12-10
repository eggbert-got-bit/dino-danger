# Fossil UI Assets (`assets/ui/`)

Regenerate all files deterministically with:

```sh
node tools/pixel/ui_export.js
```

All art is pixel art: set `texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST` in Godot (no smoothing / antialiasing).

## Static Tiles (33x33 art px @ 3x)

| File | Size (px) | Notes |
| --- | --- | --- |
| `footprint_sand.png` | 99x99 | Sand stone footprint letter tile |
| `footprint_clay.png` | 99x99 | Clay stone footprint letter tile |
| `footprint_slate.png` | 99x99 | Slate stone footprint letter tile |
| `footprint_moss.png` | 99x99 | Moss stone footprint letter tile |
| `footprint_hot.png` | 99x99 | Highlighted/hover footprint tile (sand with `#ffe27a` glow rim) |
| `dig.png` | 99x99 | Static used-letter dig-site pit tile |

Letter overlay offset (from `tools/pixel/ui_footprint.js`): `LETTER_DX = 0.4` art px (`1.2` px @ 3x), `LETTER_DY = 4.5` art px (`13.5` px @ 3x) from tile centre.

## Animated Sprite Sheets (1x art px, horizontal strip)

| File | Sheet Size (px) | Frame Size (px) | Frames | FPS | Loop | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `dig_sheet.png` | 1056x33 | 33x33 | 32 | 8 | Yes | Used-letter pit idle (breathing ghost print, tumbling pebble, dust motes, bone glint) |
| `dig_pick_sheet.png` | 2405x65 | 65x65 | 37 | 12 | No | Pickaxe break transition (iron head design A). Padded by `PAD = 16` art px on each side around the 33x33 tile so debris and pickaxe can leave the tile bounds. |

## 9-Slice Slab Panels (@ 3x, speckle-free stretchable centres)

Use with Godot `StyleBoxTexture` (`texture_margin_*` in px, `axis_stretch_horizontal/vertical = AXIS_STRETCH_MODE_STRETCH`).

| File | Size (px) | Art Size | Margins L / T / R / B (px) | Notes |
| --- | --- | --- | --- | --- |
| `slab_header.png` | 72x84 | 24x28 | 24 / 24 / 24 / 24 | Sand slab with dug-out dark pit inset for header/title |
| `slab_team.png` | 72x96 | 24x32 | 24 / 42 / 24 / 24 | Sand slab with top band (team name) and lower pit (score) |
| `slab_team_hot.png` | 72x96 | 24x32 | 24 / 42 / 24 / 24 | Active-turn team slab (`#ffe27a` glow rim) |
| `slab_btn.png` | 72x72 | 24x24 | 12 / 12 / 12 / 12 | Clay stone slab button |
| `slab_btn_hot.png` | 72x72 | 24x24 | 12 / 12 / 12 / 12 | Clay stone slab button (hover/hot glow rim) |
