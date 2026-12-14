---
name: whole-shot-lipsync
description: Make dialogue video for a Nobody's Witness / Scarlet Keyframe shot or exchange with HappyWan - the main method (see happywan-video) - or with the fallback talking-head models (HeyGen Avatar 6 / 6 Turbo, MiniMax H3, Aurora / OmniHuman) from one picture and one voice track. Covers building the voice track, the 2-3 shots of a speaker, pauses and timing, sync, installing a take and fitting the timeline to it. Use this whenever the user asks for lip sync, a talking shot, a character speaking on camera, any of those model names, "make them talk", or asks about silence, timing or sync in a shot, even if the user never says "whole shot".
---

# Lip sync for the Festival Cut

**The main method is HappyWan with Route 2 references: read `.claude/skills/happywan-video/SKILL.md` first and use it.** It is the user's method since Dec 2026 ("the whole movie will be done using this video technique… we'll do a scene at a time"): one `happy-wan` take covers the whole exchange (several shots, several people, cuts where the prompt says), from the empty sets and the cast heads plus one voice track.

This skill covers the rest:
- **the voice track** every lip-sync model is driven by (`shot-voice-track.ts`): the actors' own lines at their film times, room tone in the gaps;
- **the fallback talking-head models** (HeyGen Avatar 6 Turbo, MiniMax H3, Aurora, OmniHuman): one picture + one track, no cuts, for a single close face, a head too small for HappyWan or a shot that needs no exchange. Use them only when HappyWan is not possible;
- **checking lips, sound and timing**;
- **installing** any lip-sync take (HappyWan's included) and **fitting the timeline to it**.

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

## Which model: HappyWan first, the rest are fallbacks

| Model | Pictures + track | Cuts | Price (credits a second) | Verdict |
|---|---|---|---|---|
| **`happy-wan` (720p)** | several pictures (`reference_images`, up to 50) + track (`reference_audios`, up to 10) | **yes, timed in the prompt** | **about 606** (14 s = 8,483) | **The main method since Dec 2026: use it first, for every dialogue exchange or scene.** Takes up to 45 s (the model's maximum). See `happywan-video`. |
| `heygen-avatar6-turbo` (1080p) | 1 (`image`) + track | no | about 303 | **Fallback** for one close face, one shot, no cuts: best quality of the single-picture models (the user scored it 10/10) and the cheapest. Refused Ishida's scene 80 face (ToS); refusals aren't charged. Don't resend a picture it refused; use Aurora 2.0. |
| `minimax-h3` (768p) | several (`reference_images`) + track (`reference_audios`), not with start/end frames | yes, on time | about 364 | **Fallback** (was the Dec 2026 default before HappyWan): works for shots without characters too. Tests: scene 4 voicemail scored 10/10 ("10/10 for the price… that's the one from now on" — since superseded by HappyWan). Up to 15 s a take. |
| `minimax-h3-max` | no references (start frame only) | no | about 364 at 768p; 13 s = 4,726 | Fallback: faithful to the still, a bit pixelated. Max lip-sync variant needs ≥5 s audio, one face, no prompt. |
| `creatify-aurora` / `aurora-2.0` (720p) | 1 + track | no | about 848 / about 640 | Aurora's look was rated well, but it moves every face to the one voice: single-face pictures only. Aurora 2.0 took the face HeyGen refused. |
| `bytedance-omnihuman-v1.5` (1080p) | 1 + track | no | about 970 | Strong quality (user 9/10), slow (~6 min), 3.2× Turbo's price. |
| `bytedance-seedance-v2.5` / `-flash` | up to 10 + track | yes (within ~0.5 s) | about 2,800 / about 1,830 | Only if the user asks (see `seedance-video`). Flash made scene 70's exchange. |
| `minimax-h3-max-lipsync`, `veed-fabric-1-fast` (1,212, 720p only) | 1 + track | no | about 970 / 1,212 | Untested. |

Prices are `estimate_only` figures from Nov–Dec 2026. Price every take first with `estimate_only` (it's free). **One take per exchange or shot; never call a generation a second time to retry** (it charges again). When testing models, give each a different shot/scene so every take can go into the film (the user's rule). The old model tables and scores are in `history/nov-2026.md`.

**HeyGen Avatar 6 Turbo, the fallback path** (the user's pick from Nov 2026; still the best single-picture quality):
1. **Track:** the speaker's lines at their film times with room tone in the gaps (the track script's default).
2. **Prompt:** the performance, plus at most one clear gesture timed in clip seconds ("at about 5 seconds she glances down at the table, then back up"). HeyGen sends the prompt as a motion prompt; the track decides the words and timing. One cue per clip for a clear gesture; check it with `.claude/skills/whole-shot-lipsync/scripts/cue_check.py` or by eye.
3. **Speaker not in the picture:** cut to their close-up for the line, and let the shot's own picture or clip play before it.
4. **Breath:** build the track and the cut to hold about half a second after the line (see "A breath after the line").
5. **Check:** `mouth_check.py` ratio ≥5, lips starting and stopping with the voice; `cue_check.py` for the gesture.
6. **Score used to decide:** 10/10 for a single close face; a take is about 303 credits a second.

**Two people talking in one picture (HeyGen, fallback):** one clip works (tested Nov 2026 on s20 b498: "Prove it.", 7.7 s, 2,424 credits). Track: both speakers' lines mixed (above). Prompt: who speaks first, by position and look, and when the other answers ("First the man standing on the right speaks… Then, at about 5 seconds, the young woman sitting on the left answers him. Whoever is not speaking listens with their mouth closed."). Result: each face moved its lips only during its own lines. Caveats: HeyGen re-posed Jack at the start (frame 0 isn't the still); a man and a woman may be matched by voice automatically, so two men or two women are untested. Name the clip `lipsync-<a>-and-<b>-<words>` so the sync guard records both speakers; crop and enlarge each face to measure it. With HappyWan this case is simply one shot of the take's prompt ("both faces in frame, Jack says … then Mara says …").

**Longer than one take (over 45 s):** with HappyWan, split the exchange into takes of up to 45 s at a pause where the speaker changes (or one shot per take); make each take from its own `--from` to `--cut-to` frames (the track script's `--from`/`--to`), and install each with `install_clip.py`. With the fallback models, cut the shot into blocks of ≤15 s and put each block in as a cut over its frames. Make each join change framing: two joins with the same close-up on both sides make the face jump.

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
- **The kiss test (does silence time the lips?):** yes — in eight measured HeyGen clips the lips moved 9–42× more during the lines than in silence; room tone worked as well (40×). Room tone doesn't move the mouth.
- **A line can be late in a MiniMax take** (batch five, Dec 2026): the lips follow the take's own sound, so trim that many whole frames off the take's head before installing, when every line is late by the same amount; else fit the line as an L-cut.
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

When a shot's picture doesn't show the person speaking, the Festival Cut cuts to their close-up for the line. Examples are a point-of-view shot or someone's hands. This was already done for Vera in b137 and b157. Make the close-up with this skill, from the same angle used for them elsewhere in the scene.

**The passport photo** (scene 6, beats 25–27 of the film file, joined in nw_b141) was done this way, at the user's request (Nov 2026, the HeyGen fallback):
1. **Track:** `--from 32` starts 1.3 s before Vera's line, so the model begins at rest. (Room tone is the default; `--silent` leaves the gaps silent.) The scene's room tone (the police-station loop) fills the gaps, and Ishida's off-screen "In case." comes out of it.
2. **Clip:** HeyGen, from Vera facing camera over Ishida's shoulder (`s6_picks/55-i-speak-japanese-v1.jpg`), 2,121 credits.
3. **Install:** `--cut-from 56` drops the lead-in. The cut runs from just before her line; the shot's own video (the LTX passport clip) plays before it, and the shot is fitted to what the take really covers.

So the photo stays on screen while the narration describes it. Then Vera says her line, and looks down as Ishida echoes "In case."

## Does silence time the lips right? (measured)

Yes. The models make the clip exactly as long as the track, and the mouth rests through the silences. `.claude/skills/whole-shot-lipsync/scripts/mouth_check.py` measured eight HeyGen Avatar 6 whole-shot clips (Nov 2026):
- **Speech against silence:** in seven clips the lips moved 9–42 times more during the lines than in the silences. In the eighth it was 3 times: the face turned and was tracked only 84% of the time.
- **Timing:** in six clips the lip movement lined up with the voice within 0–120 ms, the lips slightly ahead as in real speech.

So a line placed at its film time in a silent track plays at that time. The timing needs no prompt.

**Room tone instead of silence works just as well.** The passport cut's track had the scene's own room sound in its gaps instead of silence. The lips moved 40 times more during the line than in the room-tone gaps, the top of the silence range. They lined up with the voice at −120 ms. The model doesn't mouth room tone.

Check each new clip (the setup is in the script's header):
```bash
<venv>/bin/python -I .claude/skills/whole-shot-lipsync/scripts/mouth_check.py <face_landmarker.task> <clip.mp4>
```
A ratio under 5 means the mouth moves in the silences, so look at the clip. A download that came back without sound needs `--track <track.mp3>`.

## Timing in the prompt

HeyGen sends the prompt as a *motion* prompt: tone, energy, head movement, gestures. Its guide documents no timeline control, and the prompt can't change what is said or when. The track decides that.

So put the timing in the track (silence where the actor listens), and keep the prompt about the performance: *"She listens quietly, then answers, eyes lowered; small head movements."*

- **A timed cue landed, once.** The passport cut's prompt said *"at about 5 seconds she glances down at the table, then back up at him"*. She looked down from 4.3 to 5.4 s and back up: the eyes-down score went from 0.05 to 0.75, and the head tipped about 10°. That's within half a second of the cue, so HeyGen can place a simple gesture in time. Its own unprompted glances happen too: there was a blink-glance as she started speaking. So give one cue per clip, for a clear gesture, in clip seconds, and check it with `.claude/skills/whole-shot-lipsync/scripts/cue_check.py` (eyes-down and head tilt every quarter second) or by eye.
- **MiniMax H3 Max takes no prompt at all.**
- **Timed action without speech:** `ltx-audio-to-video` is documented to follow moments in an audio track ("on the first beat drop…"). Also untested.

## Listening: does the face stay alive in the silences?

Yes. In the silent stretches of eight HeyGen clips (1 to 4.3 s each), the listener kept moving:
- the head moved 3–12°/s, against 14–67°/s while speaking;
- the eyes kept shifting, and blinks came now and then;
- the mouth stayed closed.

It reads as calm listening, not a frozen still (measured with `.claude/skills/whole-shot-lipsync/scripts/idle_check.py`, Nov 2026). The liveliest listening was the passport cut, where a timed cue ("glances down at about 5 s") gave her something to do. So when the actor has a long listen, give the prompt one reaction for it.

**A clip that is all listening works** (tested Nov 2026 on Jack's close-up in the Vera montage, nw_song_b25: "Jack doesn't answer. That silence is the answer.", 5 s, 1,515 credits). This is the cheap way to bring a silent face alive.
- **Track:** the scene's room tone only: `shot-voice-track.ts <beat> <speaker> <out> --listen`. Here that was traffic and a vending-machine hum. Leave out the music, because a song with vocals could make the mouth move.
- **Not refused:** HeyGen took a track with no speech.
- **Mouth:** closed the whole time, so nothing was mouthed (lip movement 0.08; lips never apart).
- **Motion:** the head moved a calm 4.8°/s, and the eyes moved.
- **Timed cues: partly followed.** The eyes dropped at 4.0 s (asked for 3.5 s) but hadn't come back up when the clip ended at 4.9 s. The blink asked for at 2 s didn't show as a full blink. Ask for fewer, bigger reactions, and keep them away from the clip's last second.
- **Name:** `lipsync-<speaker>-listening-<words>`. The installer skips the voice-offset check and the sync guard records no lines, since there's nothing to keep in step.
- **Cost:** about 303 credits a second. Bringing a face alive with Kling 4 costs 951 a second, Gemini 439, and LTX 2 Fast 242 (but it drifts on faces).

**A specific gesture only half works** (tested Nov 2026 on Sakai in scene 1, b25: "Then he shakes his head. Barely.", 2 s, 909 credits; HeyGen bills at least 3 s). The prompt asked for one slow, small shake of the head, as if to say "not now", with the mouth closed.
- **Mouth:** closed throughout.
- **Gesture:** the head turned slowly one way, 7° over 2 s, and never came back, so there was no side-to-side shake. It reads as a weary turn, which suits "Barely", but not as a clear "no".
- **Conclusion:** with no speech to drive it, HeyGen follows the mood, not the action. For a gesture that must read (a shake, a nod, a turn to look), use a video model such as Kling 4 or Gemini, which follow actions; see the `kling-video` skill. A longer clip (3 s or more) and a plain description ("shakes his head slowly from side to side, twice") might help HeyGen; that's untested.

## Keeping it in sync

**The film never plays a lip-sync clip's own sound.** HeyGen returns the clip with the exact track it was given. `install_clip.py` strips that sound, and the film's own voice clip plays at its film time over the muted clip. Nothing is re-voiced or overdubbed with a different take. The clip was made from those same voice clips at those same times, so lips and voice match when it goes in. The installer also measures and corrects any offset (0 ms on the passport cut), and `mouth_check.py` measures the lips.

**The risk is a later edit.** If a line or a shot is retimed after its lip sync is made, the lips stay where they were. So:
- each clip's line timing is recorded in `lipSyncTimings` in `src/data/festival-cut.json`;
- the installer does the recording itself, through `.claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts --write <clip>`;
- the festival test "keeps every lip sync in step with its voice" fails if any line moves by more than a frame;
- `lipsync-timings.ts --check` lists any drift.

**Before installing a MiniMax take, check its sound is the track:** `.claude/skills/whole-shot-lipsync/scripts/sync_check.py <take.mp4> <track.mp3>` (0 ms in every voiced window; a window that doesn't match is a word the model lost or changed).

**MiniMax can say a line late, and the lips follow its own copy** (batch five, Dec 2026). Mrs Noda's take (nw_b818) said "My husband" about 0.3 s after the track had it. The mouth matched the take's own sound, so laid over the film's voice, the lips would trail by 0.3 s.
- `sync_check.py` shows it as a voiced window that doesn't match, or matches only at an offset.
- Measure the lag on the take's own sound, then trim that many whole frames off the take's head before installing (7 frames there).
- That only works when every line on the face is late by the same amount: check the other lines still match after the trim. If they don't, install the take in pieces, or make it again.

If the test fails, either put the line back, or remake that lip sync (new track, new clip) and install it again. Never just re-record the timing to make the test pass: the lips would still be off. All 44 clips were recorded in step in Nov 2026.

## Two people talking in one picture

**HeyGen can do it in one clip** (tested Nov 2026 on s20 b498, Jack then Mara: "Prove it.", 7.7 s, 2,424 credits). The two faces were small, about 85 px wide in a wide shot.
- **Track:** both speakers' lines over the room tone. Build one track per speaker, the second with `--silent`, and mix them:
  ```bash
  ffmpeg -i a.mp3 -i b.mp3 -filter_complex "[0][1]amix=inputs=2:normalize=0:duration=first" both.mp3
  ```
  Copy the first track's `.json` as `both.mp3.json` for the installer.
- **Prompt:** who speaks first, by position and look, and when the other answers: *"First the man standing on the right speaks, calm but pressing, his hands open. Then, at about 5 seconds, the young woman sitting on the left answers him. Whoever is not speaking listens with their mouth closed."*
- **Result:** each face moved its lips only during its own lines. Jack's lips moved 20 times more during his line than during Mara's; hers moved 7 times more during her line than during his. The wide framing held. Jack gestured as he spoke, then Mara turned to him and answered.
- **Caveats:**
  - HeyGen re-posed Jack at the start (hands down, where the still has them raised), so frame 0 isn't the still.
  - With a man and a woman, HeyGen may be matching voices to faces by itself, so the prompt may not be what did it. **Two men or two women are untested;** that's where the prompt would have to do the work.
- **Name and check:** call the clip `lipsync-<a>-and-<b>-<words>` (for example `lipsync-jack-and-mara-prove-it`), so the sync guard records both speakers' lines. To measure each face on its own, crop around each face and enlarge it: the face tracker misses faces this small in the full frame.

If a pair ever animates the wrong face, the fallbacks are:
- cut to each speaker's close-up;
- one clip per face, laid back into the frame (untested).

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

The Nov–Dec 2026 logs — the MiniMax batches, the HeyGen scene-by-scene lip syncs, the Seedance exchange, the scores and the route 2 tests — are in `history/nov-2026.md`. They record what was tried and what was paid; they are not instructions. Where an old note disagrees with this skill or with `happywan-video`, the newer date wins, and CLAUDE.md wins over both.
