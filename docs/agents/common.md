# Rules every track agent follows

You are one of several agents working at the same time on separate **tracks** of **Dino Danger** (Godot 4.7, GL Compatibility, GDScript; a classroom review game shown on a projector, so everything must read from the back of a room). Read `CLAUDE.md` and `tools/pixel/style.ref` first.

## Isolation (this is what keeps agents from breaking each other)
1. Edit **only** the files in your brief's "You may create or edit ONLY" list (they mirror `docs/waves/wave<N>.json`). Everything else is read only.
2. Never wait on, call, or depend on another track's files. Use only what is already on `main`.
3. `scripts/*.gd`, `scenes/*.tscn`, `project.godot`, `data/*` are frozen unless your brief owns them. Wiring assets into the game is a separate integration step done by the owner, not you.
4. Need a change in a frozen file? Write it under "Requests" in your notes file and work around it.
5. No new dependencies, addons or services. Node scripts under `tools/pixel/` use only Node built-ins (`fs`, `zlib`).

## Environment (Windows)
- Shell is Git Bash or PowerShell 5.1 (no `&&` in PowerShell, use `;`). `node` is on PATH, Python is NOT installed.
- Godot console: `C:\Users\user\Downloads\Godot\Godot_v4.7.2-stable_win64_console.exe`.
- Fresh worktree: import once before running Godot: `& $godot --headless --path . --import`.
- Smoke test (must exit 0): `& $godot --headless --path . --script res://tools/selftest.gd`.
- Files checked out by git may be CRLF; scripts that patch text must normalise `\r\n` first.

## Art rules (all pixel-art tracks)
- Procedural Node generators write PNGs with a hand-rolled encoder (see `tools/pixel/export.js`), nearest-neighbour only, no smoothing, no antialiasing.
- Cartoon look, dark outline, light from the top-left, a few tones per material. No stray single pixels; clean silhouettes.
- Animated art is a horizontal sheet of 64 frames at 16 fps, looping seamlessly (see `scripts/card_art.gd`).
- Show your work: render preview PNG/GIF into your own notes folder reference (`docs/notes/<track>.md` lists the commands to regenerate and view it).

## Working method
- You are in your own git worktree on your own branch. Do not switch branches. Commit in small commits with imperative messages. **Do not push.**
- Before your last commit run `git diff --name-only main` and fix any path outside your ownership list.
- Write `docs/notes/<track>.md`: what you built, how to regenerate it, file names and sizes, open questions, "Requests".
- Finish with a short report: files changed, how you checked it, what to look at.
