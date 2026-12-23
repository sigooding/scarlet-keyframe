---
name: kling-video
description: Scripts the HappyWan workflow runs for Nobody's Witness / Scarlet Keyframe (shot-info.ts, install_run_clip.py, install_motion_clip.py, install_transition_clip.py, lock_camera.py), and how the older Kling, Gemini and LTX clips in the film were made. Not a way to make new video.
---

# Shot and install scripts

New video is HappyWan only (`happywan-video`). This folder stays for its scripts, each with its full usage in its header:

| Script (in `.claude/skills/kling-video/scripts/`) | What it does |
|---|---|
| `npx vite-node …/shot-info.ts <beat>...` | A shot's frames, picture, neighbours and `sameRun`, the first step of any take. Neighbours on one picture are one take. It looks inside one scene only; the take sheet flags runs across scenes. |
| `python3 …/install_run_clip.py <take> <slug> <shots...> --any` | Lays one take over several shots. |
| `python3 …/install_motion_clip.py <beat> <take> <slug>` | Puts one silent take on one shot. |
| `python3 …/install_transition_clip.py <beatA> <beatB> <take> <slug>` | Splits a two-shot take at its cut, over both shots. |
| `python3 …/lock_camera.py <in> <out> [--to first\|last]` | Takes a camera move out of a clip. |

How to use them in order: `whole-shot-lipsync`, "Install".

## Sound

The installers keep a clip's own sound in its file. The film plays clips muted, so nothing changes until a sound is chosen. To use one: `whole-shot-lipsync`, "A take's own sound".

## History

How the Kling, Gemini and LTX clips in the film were made, with their prices and the user's scores: `references/full-notes.md` (8,000 tokens). Grep it for the clip.
