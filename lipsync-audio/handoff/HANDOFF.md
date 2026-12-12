# HappyWan work paused (12 Dec 2026, about 18:15 UTC). Temporary: remove with lipsync-audio/ before merging.

The user paused the session near its limit. The ElevenLabs renders keep running on their own.

## Scene 98 (flow H4VmSQvv1nmLskgpaaYh)
- Take 1 (30 s, b1617-b1622) and take 2 (15 s, b1622~fc1-b1627) are in takes/happywan-tests/. The user said take 1's lip tracking was out.
- Take 1 fix: Sync 2 Pro re-synced its first 12.5 s (generation eHaoFAAsqDWRLxtCZsjr, 3,155 credits), spliced at frame 280:
  - the fixed take: takes/happywan-tests/s98-b1617-b1622-take1-30s-vera-resynced.mp4;
  - the re-sync clip: s98-take1-first-12.5s-sync2pro.mp4.
- Take 3 (33 s, b1637-b1648; generation GWQGXxbayR8itqQtJrAF, 9,998 credits): takes/happywan-tests/s98-b1637-b1648-take3-33s.mp4.
  - Cuts at 2.92, 7.17 and 21.92 (asked for 2.9, 7.1 and 21.9). Its sound is the track.
  - Lips in step where faces show. Vera's head stays bowed through her first line.
- Fixed take 1 and take 3 have been sent to the user, who hasn't given a verdict yet.
- Install plan once the user passes them:
  - take 1 over nw_b1617 + nw_b1622, splitting nw_b1622 at frame 397;
  - take 2 over nw_b1622~fc1 + nw_b1627;
  - take 3 over b1637-b1648, replacing alive-s98-they-watch-it-pass.

## The 60k batch (flow EEx0NvuooI4kEnu1C2ni)
Each take gets the shots' own boards (route 1). The tracks are lipsync-audio/hw-batch-*.mp3.

| take | generation | shots, on the take's clock | length | charged |
|---|---|---|---|---|
| s6a | fwiGMotEvyzPFUUKobWc | b119 0-3.33, b120 -5.5, b121 -8.0, b122 -28.04 (film 410.96) | 29 s | 8,786 |
| s6b | Na3v4eiwXiwfxEbQFz0P | b127 0-3.17, b128 -7.38, b129 -13.92, b129~fc1 -22.13, ~fc2 -30.0 (film 439.0) | 30 s | 9,089 |
| s6c | naZioZWgSDRLToSuPZTM | b163 0-12.0, b167 -15.54 (film 528.67). DONE at 18:07 | 16 s | 4,848 |
| s10 | CRh2PRD6gpHWbK8856xw | b232 0-13.79, b239 -26.0 (film 713.92) | 26 s | 7,877 |
| s20b | 85hMALaFNivC6c3VhAab | b517 0-25.79 (film 1430.04) | 26 s | 7,877 |
| s62a | T1wSHe7U9f0sNxeif2W1 | b1019-b1021 0-15.33, one shot | 16 s | 4,848 |
| s62b | zlJaz5UvJhS3JaiTrs1G | b1025 0-8.6, b1027 -19 | 19 s | 11,513 |
| s83 | WKzvylfqr1NirywLiNhG | b1419 0-16.5, next shot -33 | 33 s | 19,996 |

Notes on the table:
- s62b's cut was asked for at 8.6, 0.18 s after the film's (8.42), for the breath after Jack's line: install it with a moveCuts entry.
- s83: the film's run is 33.125 s, so retime its last shot 0.125 s shorter.
- Session ids for creative_get_flow_run_status, in table order:
  - FZNbRxo2xeIds9wm0z7s, S02hVKhqRmu7g3ky5O2o, 8kGE7qigg3X1stxnMGoQ, j3w5nSZ6fpq1Nr981Nic, h4vCex6dH1xAiZ2gjKqi;
  - QNNpwTpevcBotDzoAVif, g2wdg7Uhl9mjLSTaF13w, WsSiixhPzW9bXXG7Fi2o.

**Price.** HappyWan had charged half its estimate (about 303 credits a second). That stopped partway through wave 2: s62b and s83 were charged the full rate, about 606 a second at 720p. The batch came to about 74,834 credits, against the user's 60,000. The user has been told. From now on, count HappyWan at the full rate.

## Next steps
1. Get each finished take: creative_get_flow_run_status, then creative_get_generations for the full_res_url. Download each into its own new folder.
2. Review each take:
   - review.py (here): its cuts and a contact sheet;
   - sync_check.py against its track;
   - .claude/skills/whole-shot-lipsync/scripts/lips_by_shot.py (it now says "no voice in this shot" for silent shots);
   - mouth crops, looked at by eye.
3. Send each raw take to the user. Install only the ones they pass:
   - install_run_clip.py <clip> <slug> <beats...> --any --lipsync <track>;
   - then npm run build:festival-cut, pin-clip-shots.ts, audit-video-fit.ts and npx vitest run.
4. Keep every take in takes/ (the batch takes in takes/happywan-batch/), with entries in takes/README.md. The three scene 98 files above still need README entries.
5. HappyWan skill notes: skill-notes-draft.md (here). Fill in TAKE1_RESULT and fix the price line.
   - Render times: 15 s took about 15 min, 30 s about 23 min, 33 s about 28 min. 45 s timed out at about 30 min, so keep takes to 33 s or less.
6. Remove lipsync-audio/, then open a PR and merge it (the user has said no need to ask).

## Elsewhere
The user's own agent is making the empty sets and cast references with Nano Banana 3. Its prompt is agent-prompt-empty-sets-and-cast.md (here).

## Review of the 8 batch takes (12 Dec 2026, 18:50 UTC)
All eight rendered at 1280×720 and 24 fps, each 0.04 s longer than asked. None has been installed yet.

**Pictures:** right in every take: the rooms, the props, the rain, who sits where, and the faces.

**Cuts:** all 13 within 0.07 s of the time asked:
- s6a: 3.33, 5.54, 8.0
- s6b: 3.21, 7.42, 13.92, 22.12
- s6c: 12.04
- s10: 13.83 (review.py misses it: the scene is dark)
- s62b: 8.67
- s83: 16.54

**Voices:** the takes play the film's own recordings, but HappyWan moved many lines, unlike take 3. Within each take the lips follow its own sound (lips_by_shot.py: in step wherever a face is tracked). Each line's move against the film, from line_env.py (here); + means later in the take:

| take | moves |
|---|---|
| s6a | Ishida 0; Vera +0.40; Ishida +0.38; Vera -0.23; Ishida -0.29 |
| s6b | Ishida +0.10, +0.23; Vera +0.26; Ishida +0.84; Vera +0.49; Ishida +0.33; Vera +0.32; Ishida +0.05 |
| s6c | all on time (0.02-0.04): usable as it is |
| s10 | Vera 0; Jack 0; Vera -0.20; Jack "Sit down" -1.04; Vera +0.66; Jack +0.37 |
| s20b | Mara +0.40 (a long line, r 0.51: may be re-timed inside); Mara -0.16 |
| s62a | Jack "Tomorrow night" weak match (r 0.46); Vera +0.46; Jack +1.08; Vera -0.03 |
| s62b | Jack "I know" 0; "There's something" weak match (r 0.21); Vera "Okay" 0; Jack "old hotel" +1.24; Vera -0.29 |
| s83 | Kurose 0, 0; Vera "Did you?" +0.45; Kurose's long line +0.35; "What is it you want?" +0.27 |

**Options put to the user:**
- (A) Move the film's lines to the takes: clipPatches offsets, with the subtitles moved in textPatches. Free.
- (B) Re-sync the lips to the film's timing with Sync 2 Pro. Costs credits.
- (C) Leave out the takes that don't fit.
