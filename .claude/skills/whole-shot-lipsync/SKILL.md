---
name: whole-shot-lipsync
description: The dialogue toolkit behind every HappyWan take for Nobody's Witness / Scarlet Keyframe (HappyWan is the only video model; see happywan-video): building the voice track, the 2-3 shots of a speaker, pauses and timing, checking lips and sync, installing a take and fitting the timeline and the lines to it. Use this whenever a take needs its voice track built, its lips or sound checked, its lines fitted or its install, or the user asks about lip sync, a talking shot, "make them talk", silence, timing or sync in a shot, even if the user never says "whole shot".
---

# Lip sync for the Festival Cut

**HappyWan with Route 2 references is the only video model: read `.claude/skills/happywan-video/SKILL.md` first and use it.** There are no fallbacks (the user, 21 Dec 2026: "the skill should only list happywan", "MiniMax H3, HeyGen are no longer fallbacks"). It is the user's method since Dec 2026 ("the whole movie will be done using this video technique… we'll do a scene at a time"): one `happy-wan` take covers the whole exchange (several shots, several people, cuts where the prompt says), from the empty sets and the cast heads plus one voice track.

This skill covers the tools around a take:
- **the voice track** every take is driven by (`shot-voice-track.ts`): the actors' own lines at their film times, room tone in the gaps;
- **checking lips, sound and timing**;
- **installing** a take and **fitting the timeline to it**.

The talking-head models used before HappyWan are history, not fallbacks: their table, scores and methods are in `history/nov-2026.md`. Findings first measured on them are kept here where they hold for any take.

## The rule: the track decides the timing, the take decides the length

- **The track runs the shot's (or exchange's) exact length and doesn't loop.** It holds only the on-camera speaker's lines, each at the moment it is spoken in the film; every other voice is taken out and its gap keeps the scene's own room tone (silence only where the scene has none). With HappyWan the track covers the whole exchange: every speaker on camera, each line at its film time, cuts timed in the prompt.
- **A take is never padded and never stretched.** The shot is fitted to the take's real moving length (`retimeShots`, or the cut's `to`), on the take's last moving frame: nothing stands still before a cut (`docs/timeline-fits-video-plan.md`).
- **Never cut away the moment someone finishes talking.** Leave about half a second after the line: build the track and the cut to cover the breath so the actor rests, or let the voice play on over the next shot (`lCuts`). See "A breath after the line".
- **Nobody is clipped off mid-line:** if a fitted take ends before a line ends, the line goes into `lCuts` and plays on over the next picture.

## The voice track (`shot-voice-track.ts`)

Every lip-sync take is driven by one voice track: the speaker's own lines at their film times, the scene's room tone in the gaps. One track can hold several speakers (`vera+jack`) and run over several shots (`--to <last beat>`).

```bash
npx vite-node .claude/skills/whole-shot-lipsync/scripts/shot-voice-track.ts <beatId> <speaker[+speaker]> <out.mp3> [--to <last beat>] [--from <frame>] [--listen] [--silent] [--with-sfx]
```

- `<speaker>` is the name in the voice files (`/film/voice/<scene>/<nn>-<speaker>-<words>.mp3`), e.g. `vera`, `jack`, `kaneko`; join two with `+` (e.g. `oldman+mara`) for a two-shot. It prints the shot's length and who speaks when; a line marked "off the track" is where the actor listens. It writes `<out>.json` (the sidecar: shot, frames, lines) for the prompt and for `install_clip.py`.
- **Room tone is the default** (the scene's ambience at its film level and loop point, never another voice): the gaps hold the real scene instead of digital silence. HappyWan needs this — a near-silent track failed twice and charged twice. `--silent` leaves them silent (the old way); `--with-sfx` also lays the scene's sound effects under the track (untested; check with `mouth_check.py`, a loud effect might move the mouth).
- `--to <last beat>` runs the track over a whole exchange (from `<first beat>` to the end of `<last beat>`), for HappyWan's one take per exchange.
- `--from <frame>` starts the track part-way into the shot, for a cut (see "The speaker isn't in the picture").
- `--listen` makes the scene's room tone alone (no lines), for a listening clip (turn the music off in it).
- **Two speakers in one picture, one track each:** build one track per speaker (the second with `--silent`) and mix them:
  ```bash
  ffmpeg -i a.mp3 -i b.mp3 -filter_complex "[0][1]amix=inputs=2:normalize=0:duration=first" both.mp3
  ```
  Copy the first track's `.json` as `both.mp3.json` for the installer.
- **Joining two trims of one track:** pass the file to ffmpeg twice (`-i T -i T`). One input fed to two trims came out 3.7 s long.
- **Give the model the track as an https URL.** The ElevenLabs connector takes files by URL (`creative_attach_reference_file`). Copy just the mp3 (not its `.json`) into `lipsync-audio/`, commit, push, and attach `https://raw.githubusercontent.com/<owner>/<repo>/<commit-sha>/lipsync-audio/<file>.mp3`. Delete the folder again before the PR is merged.

## The model: HappyWan only

`happy-wan` (720p): several pictures (`reference_images`, up to 50) plus the track (`reference_audios`, up to 10); it cuts where the prompt says; about 606 credits a second (14 s = 8,483); up to 45 s a take (the model's maximum). See `happywan-video`.

Price every take first with `estimate_only` (it's free). **One take per exchange or shot; never call a generation a second time to retry** (it charges again).

**Longer than one take (over 45 s):** with HappyWan, split the exchange into takes of up to 45 s at a pause where the speaker changes (or one shot per take); make each take from its own `--from` to `--cut-to` frames (the track script's `--from`/`--to`), and install each with `install_clip.py`. Make each join change framing: two joins with the same close-up on both sides make the face jump.

## Steps (HappyWan, one exchange)

**Before anything is generated, show the user the shots** (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make suggestions on the take"). Make one sheet per planned take, send them, and wait for their suggestions before pricing and generating:
```bash
npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot> [<shot> ...] --title "..." --plan "..." [--plan "..."] [--ref <picture>[::<job>]] [--alt-ref <picture>[::<job>]]
```
- **Shots:** list each shot the take covers. A bare id takes in all its pieces, `<id>~fcN` one piece, and `<id>~fc0` the first piece only.
- **What a card shows:** the picture the model gets, the shot's length and place on the film's clock, what plays there now, every line with its speaker and timing from the take's start, and the board's words.
- **References:** add with `--ref`, including `video:/film/video/festival/<clip>.mp4` for a frame of a clip. Put each picture's job after `::` and the sheet prints it under the picture: `--ref "/film/img/s9/411-it-was-mine.jpg::Vera: face, hair, coat"`.
- **Offer both routes, and show the pictures each one sends** (the user, Dec 2026: "give me option in future to take that route but also give preview of images you will use before hand"):
  - **Route 1, the boards:** the take's own pictures (orange cards) plus any `--ref` pictures (blue).
  - **Route 2, room and characters only (the default):** the scene's place and its people, given with `--alt-ref` (green cards). The model frames every shot itself, from the cuts and camera moves described in words. See `happywan-video`.
  - The sheet's header says which pictures each route sends. The user picks a route with their suggestions. Write both prompts only once they have picked.
- **Same picture:** a dimmed neighbour flagged "Same picture as the take" belongs in the take: its still next to the take would freeze the actor at the cut.
- **Plan lines:** give the take's length (and the length it is made at), the track, each line and cut with its time, the action, the weather, the model and the price.
- **Questions:** ask about anything in a picture that needs the user's call. In Dec 2026 two came up: a bullet hole already in the windscreen the round is meant to make, and a foreground figure who reads as the wrong person.

Then: `happywan-video/SKILL.md` ("The method at a glance") for the track, the prompt, the flow call and the take; come back here to check and install it.

## Checking a take

- **Look at the take first, by eye or on a contact sheet:** `review.py <take.mp4> <sheet.jpg> <time s>...` in `scripts/festival/fit-to-take/` (rooms against their empty sets, faces against the cast pictures, props, rain; it also prints the cuts). Send the raw take to the user before installing anything.
- **Where it cut:** `cuts.py <take.mp4> <expected s>...` finds the frame of each cut.
- **Lips:** `.claude/skills/whole-shot-lipsync/scripts/mouth_check.py` (setup in its header) should give a ratio of 5 or more, lips starting and stopping with the voice. In a room-tone track the lag figure reads wrong (room tone reads as constant voice), so compare `lips_move_s` with the phrase times. `lips_by_shot.py` plots lips per shot on a long take.
- **Sound against the track:** `.claude/skills/whole-shot-lipsync/scripts/sync_check.py <take.mp4> <track.mp3>` slides a 0.8 s window over every voiced stretch; 0 ms on every window of a good take and lists the windows that don't match. A window that only matches at an offset is a line the model said late or early; a room-tone bed makes silencedetect useless, so use this script.
- **A HappyWan take's own sound moves the lines** (0–3.1 s). The film's lines are fitted to the take afterwards (`scripts/festival/fit-to-take/`): the film plays the take muted over its own voice files, so each line must sit where the take says it. Only the gaps are changed, never a word.
- **The kiss test:** the mouth rests in the track's silences and room tone (a `mouth_check.py` ratio of 5 or more). Measured on the Nov 2026 clips: the lips moved 9–42× more during the lines than in silence, 40× against room tone (`history/nov-2026.md`).
- **A line can be late in a take** (first seen in Dec 2026): the lips follow the take's own sound, so fit the line to the lips (`scripts/festival/fit-to-take/`); when every line is late by the same amount, trimming that many whole frames off the take's head also works.
- **Sync guard:** `lipsync-timings.ts --write <clip>` records each clip's line timing in `lipSyncTimings`; the festival test fails if a line moves by more than a frame. `--check` lists drift. Never re-record a timing to make the test pass if the lips are actually off: put the line back, or remake the take.

## Installing a take, and fitting the timeline to it

**The rule from Dec 2026 (`docs/timeline-fits-video-plan.md`): the take decides the shot's length.** All installers follow it:
- the take is trimmed to its real moving part (a held tail at its end is dropped, never shown);
- nothing is padded with held frames and nothing is sped up;
- the shot is set to that length in `retimeShots` (or, for a shot split by `inserts`, the cut's `to` moves and the shot's total follows when it is the last piece);
- the shot is re-pinned (`scripts/festival/pin-clip-shots.ts --repin`) so the festival test passes;
- a line that would be clipped by a shortened shot is added to `lCuts` (it plays on over the next picture) — installers do this; a line longer than that means the take is too short (the installer stops);
- the film's clock after the shot moves by the difference.

**`install_clip.py`** — one clip for one shot (or one piece):
```bash
python3 .claude/skills/whole-shot-lipsync/scripts/install_clip.py <track.mp3> <clip.mp4 or URL> <slug> [--in S] [--out S] [--cut-from F] [--cut-to T] [--hold] [--text "Vera: ..."]
```
- It checks the clip's voice lines up with the track (loudness envelopes; a clip with no sound is taken as in step) and shifts it if it is early or late.
- Trim to keep: by default the whole take from where the voice lines up to its last moving frame. `--in`/`--out` (seconds into the take) pick the part. `--cut-to F` caps the cut at frame F of the shot (for a long shot in takes: fit the piece to the frames it has, then rebuild the next take's track with `--from`).
- A track made with `--from N` (the speaker's close-up over a shot whose picture doesn't show them) goes in as a cut from frame N; `--cut-from` starts the cut later than the track did; `--text` sets the cut's caption.
- Writes `public/film/video/festival/lipsync-<slug>.mp4` (1920×1080, 24 fps, +12 spare frames from the take's own next frames), `videoShots` or the `inserts` cut, `retimeShots`, `lCuts`, the pin and `lipSyncTimings`.
- `--hold` keeps the old way (shot's present length, take padded with its last frame) — the festival test refuses a picture that stands still before its cut, so only for a shot meant to hold still.
- A shot in a same-picture run is refused (`--single` overrides): the run gets one clip through `install_run_clip.py`.

**`install_run_clip.py`** — one take across several shots (the HappyWan installer):
```bash
python3 .claude/skills/kling-video/scripts/install_run_clip.py <take> <slug> <shots...> --any [--lipsync <track.mp3>] [--start S] [--frames f1,f2,...] [--fit-cuts]
```
- Without `--any`: the shots must be the whole same-picture run (`shot-info.ts sameRun`); with `--any` any shots, in film order, whatever their pictures; pieces of a shot split by `inserts` (`<id>`, `<id>~fc1`, …) go in as the insert cut over their frames.
- Each piece starts where its shot starts on the film's clock measured from the first shot, so shots left out keep the take in step.
- If the timeline as it stands fits the take's real movement, nothing is retimed (the normal case after `merge.py` wrote `retimeShots`). If the take ends sooner, the timeline is fitted to it: at the take's own cuts when found (within half a second of the film's cut points; `--fit-cuts` takes them regardless), else the run is cut where the movement ends; shots changed get `retimeShots` and are re-pinned.
- `--lipsync <track.mp3>` names pieces `lipsync-<slug>-<n>.mp4`, strips sound (the film plays its own voices) and records `lipSyncTimings`. Other clips keep their own sound.
- `--hold` / `--no-fit`: the old way (each shot's present length, short pieces padded on the last frame).
- Name a two-speaker clip `<a>-and-<b>-<words>`, each speaker one word as the voice files spell them (`mrsnoda-and-jack-just-one-night`); the sync guard reads the speakers from the name (`mrs-noda-and-…` recorded only her lines).

**`fit_take.py`** — the fit helper under all four installers (`scripts/festival/fit_take.py`):
```bash
python3 scripts/festival/fit_take.py <shot> <take.mp4> [--in S] [--out S]     # dry run: length, last moving frame, what the installer would fit
```

**`scripts/festival/fit-to-take/`** — fitting the film's lines to a HappyWan take ("gaps only"). `<work>` is a scratch folder:
1. **The take's shots and lines:** `npx vite-node scripts/festival/fit-to-take/dump-runs.ts <work>/runs.json <name>:<first shot>:<seconds>` writes the shots the take covers (frames, subtitles) and the lines anchored to them, on the take's clock.
2. **Find each phrase in the take:** `python3 scripts/festival/fit-to-take/phrases.py <take.mp4> <work>/runs.json <name> <work>/align/<name>.json` splits each line into phrases at its pauses and finds each in the take's sound by its envelope (±2.5 s). `melmatch.py` gives a second opinion (log-mel) and flags disagreements; settle them with `refine.py` or `subphr.py` (both `--write`).
3. **The plan:** `<work>/plan.json` gets `{"<name>": {"shots": [ids in order], "frames": {shot: frames as the take cuts it}, "lines": [clip ids], "write": true}}`.
4. **Re-pace:** `python3 scripts/festival/fit-to-take/repace.py <work> <name>` moves each line to where the take says its first phrase, cuts at pauses and widens/narrows the pauses (never a word), moves subtitles, writes the take's lengths as `retimeShots`, and writes `<work>/plan-out/<name>.json` and `<name>-voices.wav`.
5. **Check:** `python3 scripts/festival/fit-to-take/slide.py <take.mp4> <work>/plan-out/<name>-voices.wav` — every window within 40 ms.
6. **Merge and install:** `python3 scripts/festival/fit-to-take/merge.py <work> <name>` then `install_run_clip.py <take> <slug> <shots...> --any --lipsync <work>/plan-out/<name>-voices.wav` (or `install_clip.py` for one shot).
7. **Then:** `npm run build:festival-cut` (measures the new clip into `src/data/video-clips.json`), `npx vite-node scripts/festival/audit-video-fit.ts`, `npx vitest run src/core/festival-cut.test.ts`. Keep every raw take that isn't wholly in the film in `takes/<folder>/` + `takes/README.md`. Remove `lipsync-audio/`, then open a PR and merge it (the user has said there's no need to ask before merging).

**Other installers (motion clips):** `kling-video/scripts/install_motion_clip.py <beatId> <clip> <slug> [--start S] [--out S]` and `install_transition_clip.py <beatA> <beatB> <clip> <slug> [--in S]` follow the same rule; see `kling-video/SKILL.md`.


## A breath after the line

The user's note: no quick cut as soon as someone finishes talking. Leave a reasonable pause.

The earlier lip-sync cutaways each ran exactly the length of their line, so the film cut back the instant the speaker stopped. Of 300 places where a line ends, 31 cut within 0.3 s, and 23 of those were these cutaways. `.claude/skills/whole-shot-lipsync/scripts/breaths.ts --write` moves each lip-sync cut's end to half a second after the line. It never goes past:
- the take's last moving frame, on the film's clock (from `src/data/video-clips.json`). The pause then plays on the shot under the cut, never on a frozen face (decision 1a in `docs/timeline-fits-video-plan.md`, Dec 2026);
- 120 ms before the next line;
- the shot's end.

It runs on to the cut rather than leave a sliver of the other picture. The film's timing doesn't change. That fixed 29 cuts. What's left (19, all quick exchanges) cuts on the other person's immediate reply, which is normal rhythm. Four whole shots end right on a line with a gap after it, the barber among them; fixing those would mean moving the cut point itself, and they're left alone.

For new clips, plan the pause in from the start: end the track and the cut about half a second after the line, so the model makes the actor rest instead of the clip freezing on its held frames.

## Several beats on one picture

The film often holds one picture over several beats, each with its own line. The user's example was scene 6, beats 25–27 of the film file (b142–b144), all on the passport-photo picture. The user's idea: one video for the whole run, with silence before and after the actor's lines so the lip sync lands on time. That's what this skill already does:

- **The Director's Export joins such a run into one shot.** There, b141–b144 are one 7.9 s shot, nw_b141. The track runs the whole shot, so the run gets one clip with no cuts.
- **Only five runs are still separate shots** (Nov 2026):
  - s3 b71+b72
  - s14 b356+b358
  - s63a b1053+b1055
  - s98 b1610+b1611
  - s99a b1661+b1662 (already one LTX clip over both shots)

  None of them has a speaking face on camera.
- **A split run with a speaker on camera** (the user's rule: merge same-picture shots before making video). Make a track for each shot and join them into one:
  ```bash
  ffmpeg -i a.mp3 -i b.mp3 -filter_complex concat=n=2:v=0:a=1 run.mp3
  ```
  Generate one clip from it, then lay it across the shots:
  ```bash
  python3 .claude/skills/kling-video/scripts/install_run_clip.py <clip> <slug> <beatId> <beatId> --lipsync run.mp3
  ```
  It cuts at the exact frames, at real speed, and records the sync. `install_clip.py` refuses a single shot of a run (`--single` overrides).

## The speaker isn't in the picture

When a shot's picture doesn't show the person speaking (a point-of-view shot, someone's hands), the Festival Cut cuts to them for the line, as for Vera in b137 and b157. With HappyWan, write that shot into the take's prompt: the speaker, from the side of the room they're on, for the line, then back. A take that gives the line to the wrong face can be mended by cutting to the speaker from another take of the scene (nw_b151 cuts to Vera from take 1 for her "No.").

## Checking the lips (`mouth_check.py`)

Check each new take (the setup is in the script's header):
```bash
<venv>/bin/python -I .claude/skills/whole-shot-lipsync/scripts/mouth_check.py <face_landmarker.task> <clip.mp4>
```
A ratio under 5 means the mouth moves in the silences, so look at the clip. A download that came back without sound needs `--track <track.mp3>`. On a long take with cuts, use `lips_by_shot.py` (lips per shot). The measurements behind the ratio (Nov 2026) are in `history/nov-2026.md`.

## Timing in the prompt

HappyWan follows the prompt's times: its cuts land within 0.1 s of the times asked, so give every shot and every line its time (`Shot N [a–bs]:`). Write a gesture out plainly with its time ("at 9.5 s he turns his head slowly to his left, then to his right, once: no"), never a hint like "barely" (`happywan-video`). Its own sound can move a line (0–3.1 s), and its lips can follow the prompt's times rather than the track, so check both (`sync_check.py`, `lips_by_shot.py`) and fit the lines to the take.

## Listening

In the prompt, say that whoever isn't speaking listens with their mouth closed, and that each speaker's lips close outside their own lines (CLAUDE.md, "Lips follow the sound exactly"). When a shot holds on a listener for long, give them one timed reaction (a glance down, a small nod), written out plainly and kept away from the shot's last second. `idle_check.py` measures how much a listening face moves (head and eyes); the Nov 2026 measurements are in `history/nov-2026.md`.

## Keeping it in sync

**The film never plays a take's own voices.** The film plays the take muted, and its own voice clips play at their film times over it. Nothing is re-voiced or overdubbed with a different take. The lines are fitted to the take's lips before it goes in (`scripts/festival/fit-to-take/`), the installer measures and corrects any offset, and `mouth_check.py` / `lips_by_shot.py` measure the lips.

**The risk is a later edit.** If a line or a shot is retimed after its lip sync is made, the lips stay where they were. So:
- each clip's line timing is recorded in `lipSyncTimings` in `src/data/festival-cut.json`;
- the installer does the recording itself, through `.claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts --write <clip>`;
- the festival test "keeps every lip sync in step with its voice" fails if any line moves by more than a frame;
- `lipsync-timings.ts --check` lists any drift.

**Before installing a take, check its sound against the track:** `.claude/skills/whole-shot-lipsync/scripts/sync_check.py <take.mp4> <track.mp3>` (0 ms in every voiced window; a window that doesn't match is a word the model lost or changed).

**A take can say a line late, and the lips follow its own copy** (first seen in batch five, Dec 2026). Mrs Noda's take (nw_b818) said "My husband" about 0.3 s after the track had it. The mouth matched the take's own sound, so laid over the film's voice, the lips would trail by 0.3 s.
- `sync_check.py` shows it as a voiced window that doesn't match, or matches only at an offset.
- Measure the lag on the take's own sound, then trim that many whole frames off the take's head before installing (7 frames there).
- That only works when every line on the face is late by the same amount: check the other lines still match after the trim. If they don't, install the take in pieces, or make it again.

If the test fails, either put the line back, or remake that lip sync (new track, new clip) and install it again. Never just re-record the timing to make the test pass: the lips would still be off. All 44 clips were recorded in step in Nov 2026.

## Two people talking in one picture

With HappyWan this is one shot of the take's prompt: both faces in frame, each line with its speaker (by position and look), its words and its times, and "whoever is not speaking listens with their mouth closed". Name the clip `lipsync-<a>-and-<b>-<words>` so the sync guard records both speakers' lines. To measure each face on its own, crop around each face and enlarge it: the face tracker misses small faces in the full frame. If the take animates the wrong face, cut to each speaker for their line.

## Gotchas

- A whole-shot clip goes in `videoShots`, not `inserts`. Inserts skip montage shots (they have no `durationFrames`), and a one-piece insert fails the tests.
- Some shots already play as pieces (`<id>`, `<id>~fc1`, …) because a cutaway or another lip sync covers part of them; Jack's confession (nw_b1465) has two lip syncs back to back. The track script then says so and covers only that piece, and the installer adds the clip as a cut over it, keeping the other pieces. A whole-shot clip over such a shot would hide the other pieces: lay the take over its pieces with `install_run_clip.py --any`.
- Budget: the user tops up credits by hand. Make one take per exchange or shot, and check frames across the take rather than watching the whole clip unless something is clearly wrong.
- Lip-sync clips go in the Festival Cut only. The Director's Export (pictures only) is the original and stays untouched.
- **A take whose opening framing is wrong, with no credits for video** (fix 01, Dec 2026: Vera already had the plate before Jack gave it to her). Patch the file itself:
  - Find the take's own first cut from frame differences.
  - Make a still of that framing as it should be. Here gpt-image-2.5-sunburst edited the reference insert, with the wide shot as the second reference (about 675 credits at 1K).
  - Re-encode the take with the still over the frames before the cut, on a slow 3% push (zoompan on a 2x upscale), then the take's own frames from the cut on. Use libx264 crf 18, yuv420p, no audio, the same name. Check the frames after the cut still match the old file.
  - A cutaway (`inserts`) cannot do this: no piece after a cutaway picks the take up where it was (a `video:` cut plays its clip from the start), so the lips would go out of step.
  - `lipSyncTimings` stay as they are, since no frame moves.
## History

The Nov–Dec 2026 logs of the models used before HappyWan (their batches, scores, prices and tests, and the sections moved out of this skill on 21 Dec 2026) are in `history/nov-2026.md`. They record what was tried and what was paid; they are not instructions. Where an old note disagrees with this skill or with `happywan-video`, the newer date wins, and CLAUDE.md wins over both.
