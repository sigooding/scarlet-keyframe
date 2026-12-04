# Batch three handoff (Dec 2026). Temporary: delete lipsync-audio/ before the PR merges

The user asked to spend their last ~60,000 ElevenLabs credits on "random shots". Plan: finish scenes 22 and 23 in MiniMax H3
(768p, 16:9) plus two shots without characters. 16 takes, 161 s, about 58,540 credits. ONE run only; never re-run to retry.

- Flow: `GNjWF52EEzMxE3M9ROKD` ("Festival Cut MiniMax H3 batch"). Tracks and pictures are attached; node ids are in
  `batch3_prompts.py` (IMG, TRK). The prompts (parts lists) are in `batch3_prompts.json`.
- Status: see "Run" at the end (node and session ids are added once they exist).
- The user reviews the raw takes BEFORE anything is installed. Send them numbered in film order, then install only the passes.

## Takes and how each installs

Build install tracks with `npx vite-node .claude/skills/whole-shot-lipsync/scripts/shot-voice-track.ts <beat> <speakers> <out.mp3> [--from F] [--to beat]`.
`IC` = `python3 .claude/skills/whole-shot-lipsync/scripts/install_clip.py`; `IR` = `python3 .claude/skills/kling-video/scripts/install_run_clip.py`;
`IM` = `python3 .claude/skills/kling-video/scripts/install_motion_clip.py`. A "trimmed" clip: `ffmpeg -ss <s> -i clip.mp4 -an -c:v libx264 -crf 16 out.mp4`.

| Take | Secs | Covers | Install |
|---|---|---|---|
| s22-b548 | 12 | nw_b548 whole | track `nw_b548 vera+jack`; `IC t clip vera-and-jack-somewhere-like-this` |
| s22-b551-A | 8 | nw_b551 0-180 | track `nw_b551 vera`; `IC t clip vera-i-stayed-awake --cut-to 180` |
| s22-b551-B | 9 | nw_b551 180-end | track `nw_b551 vera --from 180`; `IC t clip vera-he-was-happy-here` |
| s22-b553 | 12 | nw_b553 whole | track `nw_b553 vera+jack`; `IC t clip vera-and-jack-do-you-believe-it` |
| s22-b560 | 14 | nw_b560, b562, b563 | track `nw_b560 vera+jack --to nw_b563`; `IR clip vera-and-jack-paid-to-listen nw_b560 nw_b562 nw_b563 --lipsync t --any` |
| s22-b566 | 12 | nw_b566 whole | track `nw_b566 vera+jack`; `IC t clip vera-and-jack-the-first-person` |
| s23-b574 | 8 | nw_b574 whole | track `nw_b574 ishida+jack`; `IC t clip ishida-and-jack-you-never-call` |
| s23-b578-A | 9 | nw_b578 whole + nw_b579 0-151 | (1) track `nw_b578 ishida+jack`; `IC t clip ishida-the-skewer`. (2) clip trimmed from 2.7083 s; track `nw_b579 ishida`; `IC t trimmed ishida-in-the-bubble-years --cut-to 151` |
| s23-b578-B | 9 | nw_b579 151-end | track `nw_b579 ishida --from 151`; `IC t clip ishida-first-flowers` |
| s23-b584-A | 12 | nw_b584 whole + nw_b586 0-194 | (1) track `nw_b584 jack+ishida`; `IC t clip jack-and-ishida-why-tell-me`. (2) clip trimmed from 3.8333 s; track `nw_b586 ishida+jack`; `IC t trimmed ishida-because-you-will-find-out --cut-to 194` |
| s23-b584-B | 12 | nw_b586 194-end | track `nw_b586 ishida+jack --from 194`; `IC t clip ishida-and-jack-i-still-signed-it` |
| s23-b589-A | 13 | nw_b589 0-312 | track `nw_b589 ishida+jack`; `IC t clip ishida-i-have-carried-it --cut-to 312` |
| s23-b589-B | 13 | nw_b589 312-end + nw_b592 whole | (1) track `nw_b589 ishida+jack --from 312`; `IC t clip jack-and-ishida-sakai-had-a-wife`. (2) clip trimmed from 9.5 s; track `nw_b592 ishida`; `IC t trimmed ishida-the-address` |
| s23-b593 | 5 | nw_b593 (no dialogue) | `IM nw_b593 clip s23-the-lanterns-sway` |
| s95-b1567 | 7 | nw_b1567 (no characters) | `IM nw_b1567 clip s95-taillights` |
| s10-b224 | 6 | nw_b224 (no characters) | `IM nw_b224 clip s10-the-railway-building` |

Every join between takes changes framing (the batch-two lesson). Every join sits in a pause between phrases.

## After installing

1. `npx vite-node .claude/skills/whole-shot-lipsync/scripts/breaths.ts --write`
2. `npm run build:festival-cut`, then `npx vite-node .claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts --check`, then `npx vitest run`
3. `git rm -r lipsync-audio`, commit, PR, merge (the user merges without being asked). Add the results to the whole-shot-lipsync skill.

## Run
