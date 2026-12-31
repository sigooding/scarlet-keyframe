---
name: whole-shot-lipsync
description: The tools around every HappyWan take for Nobody's Witness / Scarlet Keyframe - build the voice track, check lips and sync, fit the film's lines to the take, install it. Use for any of those, or for a question about lip sync, pauses, timing or a shot that is out of step.
---

# Around a HappyWan take: track, check, fit, install

The take itself is planned and made with `happywan-video`. This is the working page: the reasons and the odd cases are in `references/full-notes.md` (7,000 tokens), the older models' logs in `history/nov-2026.md`. Grep them, never read them whole.

**The rule:** the track decides the timing, the take decides the length. The film plays the take muted over its own voice files, so its lines move to where the take says them: only the gaps change, never a word.

The commands below use these, so set them at the start of each shell call:
```bash
W=.claude/skills/whole-shot-lipsync/scripts; K=.claude/skills/kling-video/scripts; F=scripts/festival/fit-to-take
```

## The voice track

```bash
npx vite-node $W/shot-voice-track.ts <first beat> <speaker[+speaker]> <out.mp3> [--to <last beat>] [--from <frame>] [--listen | --silent | --with-sfx]
```
- `<speaker>` is the name in the voice files (`vera`, `jack`, `mrsnoda`). `--to` runs over the whole exchange. It prints who speaks when, and writes `<out>.json` for the prompt and the installer.
- The gaps hold the scene's room tone: keep it, HappyWan fails on near-silence. `--listen` is room tone alone.
- End the track about half a second after the last line, so the actor rests.
- In a shot of one face, replace the off-screen person's lines with a quiet stretch of the same track, crossfaded, with the times unmoved.
- Joining two trims of one file: pass it to ffmpeg twice (`-i T -i T`). One input fed to both came out 3.7 s long.
- To send it: copy the mp3 into `lipsync-audio/`, commit, push, attach its raw GitHub URL. Delete the folder before the PR.

## Check a take, in this order

1. **Look:** `python3 $F/review.py <take> <sheet.jpg> <seconds>...`. Rooms against the empty sets, each face enlarged against its cast picture, people, props, sides, rain. `python3 $F/cuts.py <take> <expected s>...` gives each cut's frame. Look at the first two frames too: one take opened on a flash of a reference picture. Look once more as the film shows it, rows 88 to 632 of 720: heads and hands cut off by the bars are moved in with `$F/reframe.py`, shot by shot, before installing.
2. **Lips, shot by shot:** `<venv>/bin/python -I $W/lips_by_shot.py <face_landmarker.task> <take> <cut>...`. The setup is in `$W/mouth_check.py`'s header.
   - "Unclear", or "early" before a line, is often just parted lips: look with `--show A-B`.
   - When it says "late" or "early", find the true offset on the frames where the lips are shut: they match an m, b or p in the voice.
   - It follows the biggest face. In a two-shot, crop and enlarge each face to measure it.
   - It can't tell whose voice it hears. Where someone speaks off screen, check that the face on screen stays shut.
3. **Sound against the track:** `python3 $W/sync_check.py <take> <track.mp3> [--range 1.5]`. 0 ms in every window is in step.
   **Music in it?** `python3 scripts/festival/music_check.py <take>`: some takes come with music though the prompt says "No music" (the user: "one has music on"). Tell the user, and never put that sound in the film.
4. **Gestures** frame by frame, every 0.4 s, before describing the take. Then send the raw take to the user, before installing.

## Fit the film's lines to the take

HappyWan's own sound moves words by 0 to 3 s, by different amounts within one take. `<work>` is a scratch folder.
1. `npx vite-node $F/dump-runs.ts <work>/runs.json <name>:<first shot>:<seconds>`
2. `python3 $F/phrases.py <take> <work>/runs.json <name> <work>/align/<name>.json`, then `melmatch.py <take> <align.json>` as a second opinion. Settle differences with `refine.py` or `subphr.py` (`--write`).
3. `<work>/plan.json`: `{"<name>": {"shots": [ids in order], "frames": {id: frames, from the take's cuts}, "lines": [clip ids], "write": true}}`
4. `python3 $F/repace.py <work> <name>`, then `python3 $F/slide.py <take> <work>/plan-out/<name>-voices.wav`: every window within 40 ms.
5. **Lips, frame by frame:** `<venv>/bin/python -I $F/lip_rows.py <face_landmarker.task> <take> <work> <name> <cut>...` prints lips and voice one character a frame. Shut lips (m, b, p, v) must sit on the dips in the voice: slide a line with `"lags": {clip id: [ms per phrase]}` in `plan.json` and run `repace.py` again.
6. `python3 $F/merge.py <work> <name>`, then `npx vitest run src/core/festival-cut.test.ts -t "never makes a shot shorter"`. It names any shot length that was refused because a line runs past the cut: put that line in `lCuts` before installing, or every later piece lands late.
6. The subtitle moves with its line. Look at it in `scene_preview.py`; the festival test fails if a line plays without one, and `captions` in `textPatches` (frames on the shot's clock) puts it right.

Several takes in a row: join them into one file first (`ffmpeg` concat), so their lines fit on one clock. If every line is late by the same amount, trim that many whole frames off the take's head instead. Trust the lips over the sound match: set a phrase's `lag` in the align file by hand when they disagree. A line that opens on a hum ("Mmm…") fools the match; lips can lead HappyWan's sound by 0.15 s; and lips sometimes follow the prompt's times instead of the track.

## Install

```bash
python3 $K/install_run_clip.py <take> <slug> <shots...> --any --lipsync <work>/plan-out/<name>-voices.wav   # several shots
python3 $W/install_clip.py <track.mp3> <take> <slug> [--in S] [--out S] [--cut-from F] [--cut-to F]          # one shot
python3 scripts/festival/fit_take.py <shot> <take>                                                          # dry run: the length it wants
```
- **A take with no dialogue over several shots:** give each piece's frames from `cuts.py` with `--frames f1,f2,...` and leave out `--lipsync`, or its real cuts flash the next shot. One silent shot: `$K/install_motion_clip.py <beat> <take> <slug>`.
- **Name it for its speakers,** one word each as the voice files spell them: `mrsnoda-and-jack-just-one-night`. The sync guard reads the speakers from the name.
- The installers trim the held tail, set the shot's length (`retimeShots`), carry a clipped line over (`lCuts`), re-pin the shot and record the sync. Never use `--hold`: the festival test refuses held frames.
- **Then:** `npm run build:festival-cut`, and `npx vite-node` on `scripts/festival/pin-clip-shots.ts`, `audit-video-fit.ts` and `video-map.ts`, then the tests. The test's lists of known pauses only ever shrink.
- Keep the raw take in `takes/<folder>/` with a line in `takes/README.md`, unless the film holds it whole.

## Pauses

About half a second after a line, unless the next person speaks sooner. `npx vite-node $W/breaths.ts` reports cutaways that leave too early; `--write` fixes them, never onto a frozen face.

## The sync guard

`lipSyncTimings` in `src/data/festival-cut.json` records where each clip's lines fall, and the festival test fails if one moves by more than a frame. `npx vite-node $W/lipsync-timings.ts --check` lists drift; `--write <clip>` records a clip. Put the line back or remake the take: never re-record the timing just to pass.

**The guard only proves a line hasn't moved, not that it is on the lips.** After fitting a take, run `<venv>/bin/python -I $W/lips_vs_voice.py <face_landmarker.task> --film <clip name>`: it lists a mouth that talks in silence, and a line on shut lips. Then lay the voice over the mouth with the same script (its header says how): the lips must be shut on every b, p and m. Merely parted lips are not a line.

## A take's own sound

The user likes it where it's good ("keep the sounds in the video as they are realistic and then just have music over top"): offer it.
- **The whole take:** its sound at -24 LUFS as an `sfx` on its first shot, with the film's effects and rain under it in `removeClips`. The song stays.
- **A take with lines:** `scripts/festival/take_sound.py` (its header says how) splits it into a bed and its lines. Each line goes into the film's own voice clip (`clipPatches`), so the subtitle and the sync guard stay.
- **One sound** (the tea cup, `fc_sfx_35`): cut a short piece with small fades into `public/film/sfx/festival/`, and add it as an `sfx` with `offsetMs` from the shot's start.
- **A sound the song would cover** (the truck's starter): measure both, then lower the song between two shots with `musicDips` in `festival-cut.json`.

## When something is off

- **The wrong face says a line,** or the speaker isn't in the picture: cut to the listener or the speaker, from another take of the scene. No credits.
- **A shot that already plays in pieces** (`<id>`, `<id>~fc1`…): lay the take over its pieces with `--any`. A whole-shot clip there would hide them.
- **A wrong opening framing:** a corrected still can be put into the file over the frames before the take's first cut (full notes, "Gotchas"). A cutaway can't do it: the clip would start again from its beginning.
- **A mistake in the picture:** HappyWan Edit before a remake (`happywan-video`).
