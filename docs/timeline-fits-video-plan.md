# Timeline fits video: plan (Dec 2026)

The user, 4 Dec 2026: "i think changing timeline to fit video might be better", then "i want smooth cuts not pauses you see". This is the plan for that.

**Status (14 Dec 2026):**
- The decisions are made (see "Decisions", at the end).
- Phase 1 (tools and tests) is done; see "Phase 1, as built".
- **Code work 8 (installers fit the timeline) is done, 14 Dec 2026.** All four installers fit the timeline to the take
  by default (trim to last moving frame, `retimeShots` or the cut's `to`, `lCuts` for a line the shorter shot would chop,
  re-pin); `--hold` keeps the old padded way. Helper: `scripts/festival/fit_take.py`. The fit-to-take line scripts moved
  to `scripts/festival/fit-to-take/`.
- **HappyWan (Route 2) is the only video method** (the user, 14 Dec 2026: "i want happywan mainly used"; 21 Dec 2026:
  "the skill should only list happywan", "MiniMax H3, HeyGen are no longer fallbacks"). See
  `.claude/skills/happywan-video/SKILL.md` and `CLAUDE.md`.
- Items 9 (`sameRun` across scene boundaries) and 10 (`videoTakes` ledger) are not built yet.
- The group D takes and the same-picture takes were made with MiniMax H3 and are waiting for the user's review.

**Correction (7 Dec 2026):** the first audit (4 Dec) timed montage and song shots by guessing their voices' lengths from their words, but the app and the export time them on the measured voices. So the "drift" in the montage table below never happened on screen. Every tool and test now uses the app's lengths (`playedFrames` in `src/core/timing.ts`). The figures in this document are the re-run on the app's lengths, except where marked.

## In short

- Today every take is bent to fit the shot it was made for. When a take is shorter than its shot, the picture stands still on its last frame until the cut. Those frozen endings are the pauses.
- The audit found **25 places where the picture stands still for a quarter of a second or more before a cut, 14.3 s in all** (re-run on the app's lengths, 7 Dec; the first run said 26 and 18.1 s). The worst are 1.3 to 1.7 s long. All but one are lip syncs.
- From now on the shot fits the take. Cut where the take's movement ends and close up the timeline, or hand the time to the next shot. Never hold a frame.
- 22 of the 25 can be fixed without generating anything. The other three needed new takes (group D).

## How it works now

- **Every installer fits the take to the shot's existing length.**
  - `install_motion_clip.py` trims the take at real speed, and holds its last frame if the take is short.
  - `install_run_clip.py` cuts one take into the shots of a run.
  - `install_transition_clip.py` speeds a take up or slows it down to fill its two shots. It warns past 15%.
  - `install_clip.py` (lip syncs) lines the take up with the voice, then trims it or holds its last frame.
- **Each clip gets 12 spare frames** past the shot's end. When a shot outlasts its clip anyway, the picture used to jump back to the clip's first frame: the preview wrapped the time (`currentTime = t % duration` in `CinematicPreview.tsx`), and the export renders through the preview. (The first version of this plan said the export held the last frame. The check on Mrs Noda's shot proved nothing, because on screen her shot is shorter than its clip.) Since phase 1, both hold the clip's last frame.
- **Montage and song shots have no length of their own.** The app and the export run each one on its voice's measured length (`buildTimelineClips` with `src/data/audio-durations.json`). The festival code, its tests and the tools guessed that length from the words instead. They disagreed on 26 of the festival's 892 shots, by up to 64 frames (2.7 s):

  | Shot | On screen (and when its clip went in) | The tools' guess |
  | --- | --- | --- |
  | nw_b818 | 77 frames | 107 frames |
  | nw_b1226 | 84 frames | 114 frames |
  | nw_b1497 | 142 frames | 166 frames |

  So these clips never drifted on screen. What drifted was the audit and the tests, and one HeyGen lip sync was 2 frames out (fixed in phase 1, below). Since phase 1, everything uses the app's lengths, and a pin guards each clip's shot.
- **`retimeShots` was written to lengthen a shot** (a longer take). Music and ambience laid across the shot play on by the same time. It skipped shots with no length of their own, and nothing checked what a shorter shot would cut: a line running past the new end, its subtitle, the end of a song. Phase 1 fixed all three.
- **The breath pass made some cutaways longer than their takes.** The first lip syncs (Nov 23) went in as raw 25 fps takes, with no spare frames. The breath pass (`breaths.ts`, Nov 25) then lengthened their cuts by about half a second. For example, nw_b10 went in at 39 frames and is now 52; nw_b298 went in at 54 frames and is now 67.

## What the audit found (4 Dec 2026, re-run 7 Dec on the app's lengths)

Run it again with `npx vite-node scripts/festival/audit-video-fit.ts` (add `--json <file>` for the full table and `--min <seconds>` to change the threshold). It compares where each clip stops moving with how long the clip is on screen. It reads the clip facts in `src/data/video-clips.json`, and measures any clip changed since.

- There are 225 video pieces on screen: 141 lip syncs and 84 motion clips.
- **25 stand still for 0.25 s or more before their cut, 14.3 s in all.** In 18 of them the shot outlasts its clip. In the others the take itself ends on still frames: the lips stop, or an installer padded a short take with held frames.
- **10 more run out a few frames early** (group E): they hold their last frame for under a quarter of a second.
- **Motion clips are fine.** Only one ends still: the bulb, nw_b1444, for 0.29 s, which may be the bulb itself settling.
- **The worst is Vera's "You knew", nw_b1226,** frozen for 1.71 s. Next is Mrs Noda, nw_b818: she says "My husband" (1.75 s), then her face is frozen for 1.42 s until the cut. Then comes nw_b819, a still of the same picture, under Jack's "I'll get him".
- **Four video shots sit next to a still of the same picture**, so the actor stops (or starts) moving at the cut:
  - nw_b818 then nw_b819;
  - nw_b847, with nw_cut_inn-raid_b30 and nw_cut_inn-raid_b31 before it and nw_cut_inn-raid_b33 after it;
  - nw_b1235, then nw_b1237, nw_b1240 and nw_b1241;
  - nw_b1409~fc3 then nw_b1412.

  Each is a run of neighbouring shots on one picture. `sameRun` misses most of them because it only looks inside a scene, and the inn raid's montage and the Bad Guy song put each shot in a scene of its own. The take sheets (Dec 6 2026, `scripts/festival/take-sheet.ts`) found two of the runs longer than first listed: nw_cut_inn-raid_b30 and Vera's last two shots.
- **The original takes are still on ElevenLabs** and download in full, with no credits spent (`creative_get_flow`, `creative_get_flow_node`, `creative_get_generations`). Three checked:

  | Take | Length | Used in the film |
  | --- | --- | --- |
  | LTX, fortieth floor at dawn | 8.04 s | not installed |
  | LTX, the Hive cut open | 6.12 s | 5.92 s, across nw_b1661 and nw_b1662 |
  | HeyGen, Vera's "why didn't you tell me" | 3.88 s | a 4.0 s shot, so its last 3 frames are held |

  No record says which take each clip came from. The take ledger below fixes that.
- **How much motion was trimmed off is not known yet.** A rough guess from shot lengths was up to about 76 s, if every take was 5 s. The one run checked used 5.9 s of its 6.1 s take. The ledger will give the real figure.

### The 25, by the fix each needs

The "At" times are on the app's clock. The first table had times up to 18 s late from 52 minutes on.

**A. A cutaway that stands still before its shot comes back (15, 6.8 s). Free.** End the cut where the take stops moving. The shot under it comes back that much sooner, and the film's timing doesn't change. The breath after the line then plays on that shot.

| Piece | At | Clip | Still for | Past the clip's end |
| --- | --- | --- | --- | --- |
| nw_b523~fc2 | 24:47.9 | `lipsync-mara-switching-off-lights` | 0.54 s | 0.38 s |
| nw_b774 | 38:19.8 | `lipsync-vera-come-back-safe-anyway` | 0.53 s | 0.53 s |
| nw_b10~fc1 | 0:31.5 | `lipsync-mara-not-tonight` | 0.53 s | 0.53 s |
| nw_b1465~fc1 | 68:50.2 | `lipsync-jack-i-trusted-him-i-m-so-sorry` | 0.52 s | 0.36 s |
| nw_b298 | 14:35.3 | `lipsync-jack-twenty-years-ishida` | 0.51 s | 0.51 s |
| nw_b346 | 16:17.9 | `lipsync-vera-it-was-about-dad-it-is-always-about-dad` | 0.47 s | 0.43 s |
| nw_b629~fc1 | 30:54.1 | `lipsync-jack-last-night-she-had-noodles` | 0.46 s | 0.38 s |
| nw_b1301~fc1 | 60:18.3 | `lipsync-jack-maybe-that-was-a-mistake` | 0.46 s | 0.46 s |
| nw_b137~fc1 | 7:50.3 | `lipsync-vera-she-was-four-she-doesn-t-remember-him` | 0.46 s | 0.46 s |
| nw_b780 | 38:35.1 | `lipsync-mrs-noda-don-t-tell-my-husband` | 0.45 s | 0.45 s |
| nw_b386~fc1 | 18:06.1 | `lipsync-vera-i-brought-food` | 0.44 s | 0.44 s |
| nw_b1008~fc1 | 47:10.9 | `lipsync-jack-tomorrow-night` | 0.43 s | 0.43 s |
| nw_b1632~fc1 | 76:35.2 | `lipsync-vera-liar-it-was-mine` | 0.36 s | 0.36 s |
| nw_b157~fc1 | 8:39.1 | `lipsync-vera-is-she-hurt` | 0.35 s | 0.35 s |
| nw_b1131~fc1 | 52:30.4 | `lipsync-mara-that-s-him` | 0.29 s | 0.29 s |

**B. A shot that ends still, followed by a still of a different picture (4, 2.1 s). Free.** Move the cut: the shot ends with its take, and the next still starts that much sooner and plays that much longer. Its lines and sounds stay where they are, so the film's length doesn't change, and nor does a song's timing.

| Shot | At | Clip | Still for | Next shot |
| --- | --- | --- | --- | --- |
| nw_b605 | 29:36.5 | `lipsync-mara-he-knew-me` | 1.33 s | nw_b607, the drawing; the last 0.2 s of her line plays over it |
| nw_b1444 | 67:51.6 | `alive-s84-the-bulb` | 0.29 s | nw_b1445; check by eye first |
| nw_b622~fc1 | 30:39.0 | `lipsync-jack-because-nobody-knows-where-you-are` | 0.26 s | nw_b625, Mara's hand |
| nw_b200~fc3 | 10:52.0 | `lipsync-okada-i-looked-no` | 0.25 s | a still; check it isn't the take's own picture |

Kaneko's "fifty years" (nw_b1497) was in this group on the first run. On screen it plays 142 frames, the length of its take, and stands still for only 0.12 s.

**C. A shot that ends still, followed by another clip (3, 0.9 s). Free.** The next clip can't start sooner without leaving its voice behind, so the shot gets shorter and the film closes up. Music laid across it ends on the same picture.

| Shot | At | Clip | Still for |
| --- | --- | --- | --- |
| nw_b1131~fc3 | 52:33.2 | `lipsync-mara-the-bar-his-voice` | 0.33 s |
| nw_b151~fc1 | 8:25.8 | `lipsync-ishida-did-she-mention-kanda-friends-there-work` | 0.31 s |
| nw_b1099~fc1 | 50:55.8 | `lipsync-mara-thank-you-for` | 0.26 s |

**D. Needs a new take, or the user's call (3, 4.5 s).** New MiniMax H3 takes were chosen (7 Dec 2026, under the user's "you choose use minimax where possible"). They are made and waiting for the user's review.

| Shot | At | Clip | Still for | Why the free fixes don't work | New take (MiniMax H3, about 364 credits a second) |
| --- | --- | --- | --- | --- | --- |
| nw_b1226 | 56:43.3 | `lipsync-vera-you-knew` | 1.71 s | It's in the Bad Guy song. Next is Jack's silent take (nw_song_b25), which has no frames to spare. | The whole 4.75 s shot, with Vera holding his eyes after "You knew": about 1,800 credits (made as 5 s, the model's shortest). Free option: move two cuts, so Jack's silence starts as her line ends and the still after it (nw_song_b26, her blow) starts 3 s sooner. That changes where the blow lands against the song. |
| nw_b818 | 39:48.4 | `lipsync-mrs-noda-my-husband` | 1.42 s | The next shot (nw_b819) is a still of the same picture, so moving the cut leaves her just as still. Shortening the shot would put Jack's "I'll get him" over her line. | One take across nw_b818 and nw_b819 (8.6 s, made as 9 s): her line, then she clings to him while he answers. About 3,300 credits. |
| nw_b847 | 40:20.8 | `lipsync-jack-come-on-come-on` | 1.33 s | Stills of the same picture come before and after it (nw_cut_inn-raid_b30 and nw_cut_inn-raid_b31 before, nw_cut_inn-raid_b33 after). | One take across all four (9.8 s, made as 10 s): the engine coughs and dies, a round through the windscreen, "Come on. Come on.", the engine catches and roars. About 3,650 credits. **Done 26 Dec 2026** with HappyWan instead (the raid's take 7), over all four shots. |

**E. A clip that runs out a few frames before its cut (9 left, under 0.25 s each). Free.** Found by the phase 1 test, which also fails on any piece that runs past its clip's end. End each cut on its clip's last frame (`to` in `inserts`, or `moveCuts`):

| Piece | At | Clip | Past the clip's end |
| --- | --- | --- | --- |
| nw_b1469~fc1 | 69:04.7 | `lipsync-vera-i-m-not-going-to-tell-you-it-wasn-t-your` | 0.25 s |
| nw_b1456~fc1 | 68:17.5 | `lipsync-vera-that-s-me` | 0.24 s |
| nw_b625~fc1 | 30:43.3 | `lipsync-mara-is-she-eating` | 0.22 s |
| nw_b200~fc1 | 10:48.8 | `lipsync-okada-no` | 0.21 s |
| nw_b157~fc3 | 8:44.0 | `lipsync-vera-that-s-not-the-same-as-saying-she-isn-t` | 0.15 s |
| nw_b1719~fc1 | 51:37.8 | `lipsync-mara-i-have-to-tell-vera` | 0.12 s |
| nw_b1713~fc1 | 51:23.1 | `lipsync-mara-did-he-kill-himself` | 0.07 s |
| nw_b1706~fc1 | 51:15.4 | `lipsync-jack-in-the-car-we-have-to-move` | 0.06 s |
| nw_b1715~fc1 | 51:26.3 | `lipsync-mara-what-happened` | 0.06 s |

The other two same-picture runs don't freeze, but the actor stops or starts at a cut. Both were made as MiniMax H3 takes on 7 Dec 2026 (see Decisions):
- **Vera's "Why didn't you tell me?"** Only nw_b1235 moves. Her next three lines play over stills of the same picture (nw_b1237, nw_b1240, nw_b1241), 16.75 s in all. That's over MiniMax H3's 15 s, so the take would be HeyGen Avatar 6 Turbo, which made the first shot (scored 10/10): about 5,150 credits. Two MiniMax takes, the second from a new angle, would be about 6,200.
- **Vera's "I'll go."** A still (nw_b1409~fc3), then her clip on the same picture (nw_b1412). One take across both (10.5 s, made as 11 s): about 4,000 credits.

## The rule from now on

1. **The take decides the shot's length.**
   - Generate the length the action or the lines need, with about half a second spare at each end.
   - Watch the take and choose where it starts and ends. The shot becomes that long.
   - Never pad a take with held frames, never speed it up or slow it down to fit, and never let a shot outlast its clip.
2. **Cut on movement.** End the shot on the take's last real frame, or earlier while something still moves: a turn, a breath, a blink, the rain. Never on a frame the take is holding.
3. **Keep the film's clock where it matters.** The lines in the shot and any song after it set the limits:
   - Take shorter than the shot, next shot a still of another picture: move the cut. The film's length doesn't change.
   - Next shot shows the same picture: a still after the take is a freeze by another name. Make one take across both shots (the `sameRun` rule, across scene boundaries too).
   - Next shot is another clip: shorten the shot and let the film close up. If a song is timed to the cuts, remake the take instead, or move the cuts within the song.
   - Take longer than the shot, and its extra frames worth seeing: lengthen the shot (`retimeShots`). Music and ambience laid across it play on.
4. **Lip syncs carry their own pauses.**
   - The track runs the whole shot: the lines, room tone through every pause, and about half a second after the last line. That way the take has real frames for the breath (see "A breath after the line" in the lip-sync skill).
   - If a take still comes back short, the shot ends with it, and the breath plays on the next picture.
5. **Transitions keep real time.** Lay the take across its two shots at its own speed, and put the cut between them where the take changes picture.
6. **Check before installing.** Run `npm run build:festival-cut` (it measures the new clip), `scripts/festival/audit-video-fit.ts` and the festival test. Nothing on screen may stand still for 0.25 s or more, unless the shot is meant to (a held look, or a still picture). Re-pin a shot whose length you changed on purpose (`scripts/festival/pin-clip-shots.ts --repin <shot>`).

## Code work

1. **Audit:** `scripts/festival/audit-video-fit.ts`, added with this plan.
2. **Clip facts the tests can read:** `npm run build:festival-cut` writes `src/data/video-clips.json`. For every clip the festival uses, it records the frame count, the frame rate and the last frame that moves. The tests then never need to decode video.
3. **Test: no picture stands still before its cut.**
   - No video piece may run past its clip's end.
   - No piece may run more than 6 frames (0.25 s) past its clip's last moving frame.
   - It starts with the list above as exceptions and fails if one is added. Each fix takes its entry off.
4. **Pin the length of every shot with a clip,** montage and song shots included. A test fails if a clip's shot changes length, the way `lipSyncTimings` guards lip syncs. That stops any drift.
5. **`retimeShots`, shorter as well as longer,** montage shots included.
   - The build refuses a shot whose line or effect would run past its new end, unless that is listed as an L-cut.
   - Music and ambience laid across the shot are trimmed by the time the shot lost (`acrossLengthened` added time; make it subtract too).
   - It warns when that trim would cut a song's last note.
6. **`moveCuts`:** `{ "<shot>": frames }` moves the cut at the end of a shot (negative means sooner). The next shot takes up the difference at its start.
   - Its voices, effects, anchored music and subtitles keep their time on the film's clock.
   - Its camera move is laid over its new length.
   - It is refused when the next shot is a clip (the clip would fall out of step with its sound), or shows the same picture as the take.
7. **Cutaways:** moving a cut's end needs only its `to` in `inserts`.
   - `breaths.ts` must stop at the take's last moving frame. It counts `nb_frames`, which includes held and spare frames, and for a 25 fps clip those aren't film frames.
8. **Installers fit the timeline** (`--fit`, then the default).
   - All four installers stop padding and speed-fitting.
   - They write `retimeShots` or `moveCuts` for the shot instead, from the take's start and end points (`--in`, `--out`; by default the whole take, less any frames it holds at its end).
   - They print what moved, so the user can check it.
9. **`sameRun` across scene boundaries** (`.claude/skills/kling-video/scripts/shot-info.ts`), so the inn raid's three shots on one picture show up as one run.
10. **Take ledger:** `videoTakes` in `festival-cut.json`.
    - For each clip: the ElevenLabs flow, node and generation ids, the model, the raw take's length and frame rate, and the start and end points used.
    - Backfill it by reading the flows (free), matching each node's label to its shot. After that, the installers write it.
    - A test checks that every clip's points lie inside its take.
11. **Make the preview and the export agree.** The preview wraps a clip's time (and so does the export, which renders through it; see the correction at the top). Hold the last frame instead. Check first that no clip relies on looping.

## Phase 1, as built (7 Dec 2026)

- **One timeline.** `playedFrames(frame, voiceSeconds)` (`src/core/timing.ts`) gives a shot's length as the app plays it. It is used by the festival code, its tests, the audit, the take sheets, `shot-info.ts` and the lip-sync tools (`shot-voice-track.ts`, `lipsync-timings.ts`, `breaths.ts`). On the app's timeline one lip sync was out: the HeyGen take of "Why didn't you tell me?" was made for nw_b1235 at 96 frames, and the shot plays 94. So `retimeShots` sets nw_b1235 to 96, which puts "She was waiting for me" back where the lips say it.
- **2. Clip facts:** `npm run build:festival-cut` writes `src/data/video-clips.json`. For every clip the cut shows, it records the file's size, the frame rate, the frame count and the last moving frame. It measures each clip once (`scripts/festival/clip-facts.mjs`) and again when the file's size changes. The first run took 72 s; a rebuild takes under a second. Without ffmpeg it keeps the old facts.
- **3. Test "never stands a picture still before its cut".** It has two lists. One holds the 28 pieces that run past their clip's end (groups A, C and E, and nw_b622~fc1). The other holds the 24 whose clip stops moving more than 6 frames before the cut. A new entry fails the test, and so does a fixed piece still on its list. A clip changed since its facts were measured fails too, until the build runs.
- **4. Pins:** `clipShotFrames` in `festival-cut.json` gives the length of each of the 227 shots with a clip. The test fails if one changes. `npx vite-node scripts/festival/pin-clip-shots.ts` pins new shots and drops old pins. `--repin <shot>` records a length changed on purpose.
- **5. `retimeShots`, shorter as well as longer,** montage and song shots included.
  - A shorter shot that would cut a line or effect ending inside it is refused (`report.retimeRefused`), unless the clip is listed in `lCuts`.
  - An L-cut's subtitle carries on over the next shot, keeping its time.
  - Music and ambience across the shot are trimmed by the time it lost. A trim warns (`report.warnings`) when the song played to its last note.
  - The test "applies every retimeShots and moveCuts entry" keeps refused entries out of the data.
- **6. `moveCuts`:** `{ "<shot>": frames }`, negative for sooner.
  - The next shot's sounds keep their time on the film's clock (their `offsetMs` is shifted).
  - Subtitles across the cut keep their time.
  - Both camera moves are laid over their new lengths.
  - It is refused (`report.moveCutsRefused`) when the next shot is a clip, shows the same picture or is cut up by inserts, or when a shot would fall under 6 frames.
- **7. Cutaways:** a cut's end is its `to` in `inserts`, which is already data. `breaths.ts` now stops at the take's last moving frame on the film's clock, so it can't grow a cut onto held frames.
- **11. The preview holds a clip's last frame** instead of wrapping, and so does the export, which renders through it. No clip relied on looping: the longest overrun is 13 frames, on a lip-sync tail, and the trailer's shots all end inside their clips. The export also waits until each clip's frame is decoded before it captures.
- `applyFestivalFinish(…, data)` takes test data, so the unit tests can try a retime or a moved cut on the real film without changing `festival-cut.json`.

## Phases

1. **Tools and tests** (code work 2 to 7 and 11). No credits. One PR, merged after the tests pass. **Done, 7 Dec 2026.**
2. **Fix the free 32** (groups A, B, C and E).
   - Render before and after previews of each passage for the user before installing.
   - Runtime: about 0.9 s shorter. Group B keeps the clock.
3. **Group D and the same-picture pairs,** if the user approves the credits. Raw takes go to the user before installing, as always.
4. **Give trimmed motion back.**
   - Build the ledger (free).
   - List every clip whose take ran longer than its shot, with what was cut.
   - Re-install the ones worth it at the take's length, lengthening their shots. Previews first. The film grows by what goes back in.
5. **New takes follow the rule** (code work 8 and 9). **Done 14 Dec 2026 for code work 8 and the docs** (CLAUDE.md, happywan-video added, whole-shot-lipsync, Kling and Seedance skills updated). Code work 9 (`sameRun` across scenes) is still open.

## Decisions (made 7 Dec 2026)

The user: "you choose use minimax where possible and use up my credits". So:

1. **The breath:** (a). Cut on the take's last real frame, and let the half-second pause play on the next picture, or on the shot under the cutaway. The pause stays and the frozen face goes. `breaths.ts` follows this now.
2. **Group D: new MiniMax H3 takes,** made 7 Dec 2026 with the same-picture runs (batch five, about 25,800 credits). They cover:
   - Mrs Noda across nw_b818 and nw_b819;
   - Jack's "Come on" across the inn raid's four shots;
   - Vera's "You knew";
   - Vera's "She was waiting for me" across nw_b1237 to nw_b1241;
   - Vera's "I'll go" across nw_b1409~fc3 and nw_b1412.

   Raw takes go to the user before anything is installed. The free two-cut move for "You knew" is not needed.
3. **A longer film:** yes. Trimmed motion can go back in (phase 4), and a new take may lengthen its shots. For example, the Mrs Noda take shows Jack leaving, so nw_b819 may grow to show it.
4. **Music:** yes. A shorter shot may trim the music laid across it by a fraction of a second, so it still ends on the same picture. The build warns if a trim would cut a song's last note.

The decisions as first put to the user (4 Dec):
1. The breath: (a) cut on the take's last real frame, or (b) remake those takes with the breath in the track, which costs credits.
2. Group D: a new take for "You knew" (about 1,800 credits) or the free two-cut move inside the song; new takes for Mrs Noda and Jack's "Come on" (about 6,950 credits for both).
3. A longer film when trimmed motion goes back in (phase 4)?
4. Music trimmed by up to a third of a second across group C's three shots?
