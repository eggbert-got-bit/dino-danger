# Tracks: working on independent pieces in parallel

A **track** is a piece of work that touches its own files only, so several Cursor agents can run at once, one per track, each in its own git worktree and branch. This is the same pipeline used in ARPG.

## The loop
1. Queue work here and write a brief per track in `docs/agents/<wave>-<name>.md`, plus a manifest `docs/waves/wave<N>.json` (name, branch, worktree, owned file globs, tests).
2. `.\tools\tracks.ps1 -Wave 1 -Action setup` creates one worktree per track under `..\dino-danger-worktrees\`.
3. `.\tools\tracks.ps1 -Wave 1 -Action launch` starts one background Cursor agent window per track (`-Track <name>` for just one).
4. Work on something else while they run. `-Action status` shows commits per track.
5. `.\tools\tracks.ps1 -Wave 1 -Action review -Track <name>` checks scope (only owned files), a danger scan, the smoke test; then read the diff and merge one track at a time (`git merge --no-ff w1/<name>`).
6. Wiring finished work into `scripts/main.gd` and friends is an **integration** step done after merging, never inside a track.
7. `-Action clean` removes the worktrees of merged tracks.

## Rules that make it safe
- Tracks must be **file-disjoint** (see `owned` globs). `scripts/main.gd` is one big file, so any change inside it is a single track by itself.
- Agents do not push and do not touch frozen files; see `docs/agents/common.md`.
- Agent output is untrusted until reviewed: the review script scans added lines for dangerous calls.

## Queue
Wave 1 (set up, not launched):
| Track | Brief | Delivers |
| --- | --- | --- |
| art-rare | `docs/agents/w1-art-rare.md` | animated pixel art for the Rare Card |
| art-change | `docs/agents/w1-art-change.md` | animated pixel art for Change Points |
| ui-assets | `docs/agents/w1-ui-assets.md` | fossil UI kit exported to `assets/ui/` |

Next (needs wave 1 first, one track because it all lives in `main.gd`):
- **ui-wire**: replace the board, scoreboard, buttons and modals in `main.gd` with the fossil UI assets (StyleBoxTexture, footprint tiles, dig animation, Jersey 10 font), then add the new card art to `card_art.gd`.

Later ideas: results screen, setup screen restyle, sound effects, projector-readability pass.
