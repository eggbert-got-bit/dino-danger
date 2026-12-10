# Track sfx: sound effects

## What was built
- `tools/audio_gen.js`: Dependency-free Node generator that synthesizes 12 short retro 16-bit mono 44.1 kHz PCM WAV sound effects into `assets/audio/` using a deterministic PRNG. Each sound is under 1.5 s and peak-normalized to `-6.00 dB` with short fade-in/fade-out edges (no clipping).
- `tools/audio_check.js`: Verification script that checks all 12 WAV headers (`RIFF`/`WAVE`/`fmt `/`data`), format (16-bit mono PCM), duration (`< 1.5 s`), clipping (`0` clipped samples), and peak level (`-8 dB` to `-4 dB`).
- `assets/audio/*.wav` (+ Godot `.import` files): The 12 generated WAV files.
- `scripts/audio/sfx.gd`: `class_name Sfx` (`extends Node`) that preloads all 12 WAVs, manages a pool of 8 `AudioStreamPlayer` nodes, and exposes `play(sound_name: String)`, `stop_all()`, `has_sound(sound_name: String)`, `sound_names()`, `muted: bool`, and `volume_db: float`.
- `docs/notes/sfx-preview.html`: Standalone HTML preview page with relative links to `../../assets/audio/*.wav`, a button per sound, and a volume slider.

## Sound list

| Sound name | File | Duration | Peak | Size |
| --- | --- | --- | --- | --- |
| `tile_click` | `assets/audio/tile_click.wav` | 0.08 s | -6.00 dB | 7,100 B |
| `pickaxe_hit` | `assets/audio/pickaxe_hit.wav` | 0.20 s | -6.00 dB | 17,684 B |
| `tile_shatter` | `assets/audio/tile_shatter.wav` | 0.38 s | -6.00 dB | 33,560 B |
| `card_flip` | `assets/audio/card_flip.wav` | 0.17 s | -6.00 dB | 15,038 B |
| `points_gained` | `assets/audio/points_gained.wav` | 0.46 s | -6.00 dB | 40,616 B |
| `volcano_rumble` | `assets/audio/volcano_rumble.wav` | 1.15 s | -6.00 dB | 101,472 B |
| `meteor_boom` | `assets/audio/meteor_boom.wav` | 0.95 s | -6.00 dB | 83,834 B |
| `rare_shimmer` | `assets/audio/rare_shimmer.wav` | 0.88 s | -6.00 dB | 77,660 B |
| `swap_whoosh` | `assets/audio/swap_whoosh.wav` | 0.40 s | -6.00 dB | 35,324 B |
| `correct` | `assets/audio/correct.wav` | 0.40 s | -6.00 dB | 35,324 B |
| `wrong` | `assets/audio/wrong.wav` | 0.44 s | -6.00 dB | 38,852 B |
| `win_fanfare` | `assets/audio/win_fanfare.wav` | 1.38 s | -6.00 dB | 121,758 B |

## Regenerate and check
```powershell
node tools/audio_gen.js
node tools/audio_check.js
```
Open `docs/notes/sfx-preview.html` in a browser to listen to each sound.

## Requests
- Wire `scripts/audio/sfx.gd` (`Sfx`) into `project.godot` as an autoload (or instantiate it in `scripts/main.gd` / `UiContext`) and call `sfx.play("<name>")` on game events.
