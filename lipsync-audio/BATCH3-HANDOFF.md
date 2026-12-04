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

## Run (started 2026-12-04, 58,535 credits charged, one take each, do NOT run again)

Flow GNjWF52EEzMxE3M9ROKD. Poll `creative_get_flow_run_status` with these session ids:

| Take | Node | Session | Credits |
|---|---|---|---|
| s22-b548 | DF726uIU6gk4PHYiL9ts | wStunoOq2ZAyKLyI9Pir | 4363 |
| s22-b551-A | rerryXqNhjJ5Yq4ERakQ | dilj52ssHyUQwW7hBhAZ | 2909 |
| s22-b551-B | TzAPr69JHTEeuavds03C | YtPz2lUzwPIUjlR3m5jk | 3272 |
| s22-b553 | cKqxeVnsaaIWlYxTXb3Z | a5Py2tHBViI6HFmFXTL9 | 4363 |
| s22-b560 | bEBg6y6Avyzczo7ngfop | BUnl7xJsZ9anPv1gQQV5 | 5090 |
| s22-b566 | NpBZeWWtyuMozxYL8Inu | vvLqW7I1Cswva989pH6G | 4363 |
| s23-b574 | 2rrQisKe0lZvAMgFCZD9 | 1EDkVy8S8oeqtFSDxrps | 2909 |
| s23-b578-A | OPgep14htFXL5wXOqQxL | RDwcyncATej45NUB2gbc | 3272 |
| s23-b578-B | NlfASDo3lQLI5bCn2N6l | NFmPSUgt6lLVi0pi9WHr | 3272 |
| s23-b584-A | C5ixJNFtWJMsV9odHfdN | sNyw8S2gTdu1g9rfkGgr | 4363 |
| s23-b584-B | 1omVNqM5IdTcSLyttV0y | WvY9hcDTvFoJVmuC95jd | 4363 |
| s23-b589-A | 21Ahzse7BP3Q4JDxlMCh | 3XRLtx9cWJaT26iwvmib | 4726 |
| s23-b589-B | S0rGr1sbXkBMo9hVyRz6 | PT74NuqCW6vCzvFlRVlM | 4726 |
| s23-b593 | fTBoGdXKPTk1qOKwtI4i | LLw1Jakdx0RciPwZXQh1 | 1818 |
| s95-b1567 | S1WjzeJF53ZL6JxiRvfA | 761zWQpToVOOv1ymmWpv | 2545 |
| s10-b224 | aeq9PA9KyhqZlgBO84lS | fki297cdwpeg9Kdxwahe | 2181 |

Next: download each take, check sound and cuts, send the raw takes to the user (film order) before installing.

## Status (2026-12-04)

All 16 finished (1344x768, 24 fps). Download the `master_url` (content.mp4); the `url` field is an 840x480 preview.
Re-fetch with `creative_get_flow_run_status` on the session ids above (signed links expire after a few hours).
Checks: every phrase matches its track at 0 ms (correlation -1.00: same sound, inverted polarity). Cuts detected:
b548 3.88/10.42, b551-B 3.38, b553 3.54/9.71, b560 3.38/7.38/9.54, b566 8.54, b574 2.75/6.21, b578-A 2.5,
b578-B 3.33, b584-A 4.0, b584-B 9.71, b589-A 3.04, b589-B 5.08/9.88 (Jack's close-up holds through Ishida's
off-screen "Separated", mouth closed). b1567's car drives away and turns off; backgrounds hold still.
Raw takes sent to the user for review; install only after their verdict.
