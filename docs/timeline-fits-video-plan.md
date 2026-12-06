# Timeline fits video: plan (Dec 2026)

The user, 4 Dec 2026: "i think changing timeline to fit video might be better", then "i want smooth cuts not pauses you see". This is the plan for that. Nothing in the film has changed yet. The decisions at the end are the user's.

## In short

- Today every take is bent to fit the shot it was made for. When a take is shorter than its shot, the picture stands still on its last frame until the cut. Those frozen endings are the pauses.
- The audit found **26 places where the picture stands still for a quarter of a second or more before a cut, 18.1 s in all**. The worst are 2 to 3 s long. All but one are lip syncs.
- From now on the shot fits the take. Cut where the take's movement ends and close up the timeline, or hand the time to the next shot. Never hold a frame.
- 23 of the 26 can be fixed without generating anything. The other three need a new take, or the user's call on another edit.

## How it works now

- **Every installer fits the take to the shot's existing length.**
  - `install_motion_clip.py` trims the take at real speed, and holds its last frame if the take is short.
  - `install_run_clip.py` cuts one take into the shots of a run.
  - `install_transition_clip.py` speeds a take up or slows it down to fill its two shots. It warns past 15%.
  - `install_clip.py` (lip syncs) lines the take up with the voice, then trims it or holds its last frame.
- **Each clip gets 12 spare frames** past the shot's end. When a shot outlasts its clip anyway, the exported film holds the clip's last frame (checked on Mrs Noda's shot below). The app's preview wraps the time instead (`currentTime = t % duration` in `CinematicPreview.tsx`), so there the clip may jump back to its first frame.
- **Montage and song shots have no length of their own.** Their length is worked out from their lines, and it changed after their clips went in:

  | Shot | Length when its clip went in | Length now |
  | --- | --- | --- |
  | nw_b818 | 77 frames | 107 frames |
  | nw_b1226 | 84 frames | 114 frames |
  | nw_b1497 | 142 frames | 166 frames |

  Nothing checks that a clip still covers its shot.
- **`retimeShots` was written to lengthen a shot** (a longer take). Music and ambience laid across the shot play on by the same time. It skips shots with no length of their own, and nothing checks what a shorter shot would cut: a line running past the new end, its subtitle, the end of a song.
- **The breath pass made some cutaways longer than their takes.** The first lip syncs (Nov 23) went in as raw 25 fps takes, with no spare frames. The breath pass (`breaths.ts`, Nov 25) then lengthened their cuts by about half a second. For example, nw_b10 went in at 39 frames and is now 52; nw_b298 went in at 54 frames and is now 67.

## What the audit found (4 Dec 2026)

Run it again with `npx vite-node scripts/festival/audit-video-fit.ts` (add `--json <file>` for the full table and `--min <seconds>` to change the threshold). It decodes every clip the Festival Cut shows and compares where the clip stops moving with how long it is on screen.

- There are 225 video pieces on screen: 141 lip syncs and 84 motion clips.
- **26 stand still for 0.25 s or more before their cut, 18.1 s in all.** In 21 of them the shot outlasts its clip. In the others the installer padded a short take with held frames.
- **Motion clips are fine.** Only one ends still: the bulb, nw_b1444, for 0.29 s, which may be the bulb itself settling.
- **The worst is Mrs Noda, nw_b818.** She says "My husband" (1.75 s), then her face is frozen for 2.67 s until the cut. Then comes nw_b819, a still of the same picture, under Jack's "I'll get him".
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

### The 26, by the fix each needs

**A. A cutaway that stands still before its shot comes back (15, 6.8 s). Free.** End the cut where the take stops moving. The shot under it comes back that much sooner, and the film's timing doesn't change. The breath after the line then plays on that shot.

| Piece | At | Clip | Still for | Past the clip's end |
| --- | --- | --- | --- | --- |
| nw_b523~fc2 | 24:47.9 | `lipsync-mara-switching-off-lights` | 0.54 s | 0.38 s |
| nw_b774 | 38:19.8 | `lipsync-vera-come-back-safe-anyway` | 0.53 s | 0.53 s |
| nw_b10~fc1 | 0:31.5 | `lipsync-mara-not-tonight` | 0.53 s | 0.53 s |
| nw_b1465~fc1 | 69:08.2 | `lipsync-jack-i-trusted-him-i-m-so-sorry` | 0.52 s | 0.36 s |
| nw_b298 | 14:35.3 | `lipsync-jack-twenty-years-ishida` | 0.51 s | 0.51 s |
| nw_b346 | 16:17.9 | `lipsync-vera-it-was-about-dad-it-is-always-about-dad` | 0.47 s | 0.43 s |
| nw_b629~fc1 | 30:54.1 | `lipsync-jack-last-night-she-had-noodles` | 0.46 s | 0.38 s |
| nw_b1301~fc1 | 60:36.2 | `lipsync-jack-maybe-that-was-a-mistake` | 0.46 s | 0.46 s |
| nw_b137~fc1 | 7:50.3 | `lipsync-vera-she-was-four-she-doesn-t-remember-him` | 0.46 s | 0.46 s |
| nw_b780 | 38:35.1 | `lipsync-mrs-noda-don-t-tell-my-husband` | 0.45 s | 0.45 s |
| nw_b386~fc1 | 18:06.1 | `lipsync-vera-i-brought-food` | 0.44 s | 0.44 s |
| nw_b1008~fc1 | 47:17.9 | `lipsync-jack-tomorrow-night` | 0.43 s | 0.43 s |
| nw_b1632~fc1 | 77:02.5 | `lipsync-vera-liar-it-was-mine` | 0.36 s | 0.36 s |
| nw_b157~fc1 | 8:39.1 | `lipsync-vera-is-she-hurt` | 0.35 s | 0.35 s |
| nw_b1131~fc1 | 52:37.4 | `lipsync-mara-that-s-him` | 0.29 s | 0.29 s |

**B. A shot that ends still, followed by a still of a different picture (5, 3.3 s). Free.** Move the cut: the shot ends with its take, and the next still starts that much sooner and plays that much longer. Its lines and sounds stay where they are, so the film's length doesn't change, and nor does a song's timing.

| Shot | At | Clip | Still for | Next shot |
| --- | --- | --- | --- | --- |
| nw_b605 | 29:36.5 | `lipsync-mara-he-knew-me` | 1.33 s | nw_b607, the drawing; the last 0.2 s of her line plays over it |
| nw_b1497 | 70:34.8 | `lipsync-kaneko-fifty-years` | 1.12 s | nw_b1498 (song scene: the clock doesn't move) |
| nw_b1444 | 68:09.5 | `alive-s84-the-bulb` | 0.29 s | nw_b1445; check by eye first |
| nw_b622~fc1 | 30:39.0 | `lipsync-jack-because-nobody-knows-where-you-are` | 0.26 s | nw_b625, Mara's hand |
| nw_b200~fc3 | 10:52.0 | `lipsync-okada-i-looked-no` | 0.25 s | a still; check it isn't the take's own picture |

**C. A shot that ends still, followed by another clip (3, 0.9 s). Free.** The next clip can't start sooner without leaving its voice behind, so the shot gets shorter and the film closes up. Music laid across it ends on the same picture.

| Shot | At | Clip | Still for |
| --- | --- | --- | --- |
| nw_b1131~fc3 | 52:40.2 | `lipsync-mara-the-bar-his-voice` | 0.33 s |
| nw_b151~fc1 | 8:25.8 | `lipsync-ishida-did-she-mention-kanda-friends-there-work` | 0.31 s |
| nw_b1099~fc1 | 51:02.8 | `lipsync-mara-thank-you-for` | 0.26 s |

**D. Needs a new take, or the user's call (3, 7.1 s).**

| Shot | At | Clip | Still for | Why the free fixes don't work | New take (MiniMax H3, about 364 credits a second) |
| --- | --- | --- | --- | --- | --- |
| nw_b1226 | 56:52.9 | `lipsync-vera-you-knew` | 2.96 s | It's in the Bad Guy song. Next is Jack's silent take (nw_song_b25), which has no frames to spare. | The whole 4.75 s shot, with Vera holding his eyes after "You knew": about 1,800 credits (made as 5 s, the model's shortest). Free option: move two cuts, so Jack's silence starts as her line ends and the still after it (nw_song_b26, her blow) starts 3 s sooner. That changes where the blow lands against the song. |
| nw_b818 | 39:50.1 | `lipsync-mrs-noda-my-husband` | 2.67 s | The next shot (nw_b819) is a still of the same picture, so moving the cut leaves her just as still. Shortening the shot would put Jack's "I'll get him" over her line. | One take across nw_b818 and nw_b819 (8.6 s, made as 9 s): her line, then she clings to him while he answers. About 3,300 credits. |
| nw_b847 | 40:27.1 | `lipsync-jack-come-on-come-on` | 1.46 s | Stills of the same picture come before and after it (nw_cut_inn-raid_b30 and nw_cut_inn-raid_b31 before, nw_cut_inn-raid_b33 after). | One take across all four (9.8 s, made as 10 s): the engine coughs and dies, a round through the windscreen, "Come on. Come on.", the engine catches and roars. About 3,650 credits. |

The other two same-picture runs don't freeze, but the actor stops or starts at a cut:
- **Vera's "Why didn't you tell me?"** Only nw_b1235 moves. Her next three lines play over stills of the same picture (nw_b1237, nw_b1240, nw_b1241), 16.75 s in all. That's over MiniMax H3's 15 s, so the take would be HeyGen Avatar 6 Turbo, which made the first shot (scored 10/10): about 5,150 credits. Two MiniMax takes, the second from a new angle, would be about 6,200.
- **Vera's "I'll go."** A still (nw_b1409~fc3), then her clip on the same picture (nw_b1412). One take across both (10.5 s, made as 11 s): about 4,000 credits.

## The rule from now on (proposed)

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
6. **Check before installing.** Run `scripts/festival/audit-video-fit.ts`. Nothing on screen may stand still for 0.25 s or more, unless the shot is meant to (a held look, or a still picture).

## Code work

1. **Audit:** `scripts/festival/audit-video-fit.ts`, added with this plan.
2. **Clip facts the tests can read:** `npm run build:festival-cut` writes `src/data/video-clips.json`. For every clip the festival uses, it records the frame count, the frame rate and the last frame that moves. The tests then never need to decode video.
3. **Test: no picture stands still before its cut.**
   - No video piece may run past its clip's end.
   - No piece may run more than 6 frames (0.25 s) past its clip's last moving frame.
   - It starts with the list above as exceptions and fails if one is added. Each fix takes its entry off.
4. **Pin the length of every shot with a clip,** montage and song shots included. A test fails if a clip's shot changes length, the way `lipSyncTimings` guards lip syncs. That stops the drift in the table above.
5. **`retimeShots`, shorter as well as longer,** montage shots included.
   - The build refuses a shot whose line or effect would run past its new end, unless that is listed as an L-cut.
   - Music and ambience laid across the shot are trimmed by the time the shot lost (`acrossLengthened` adds time today; make it subtract too).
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
11. **Make the preview and the export agree.** The preview wraps a clip's time, and the export holds its last frame. Hold the last frame in the preview too. Check first that no clip relies on looping.

## Phases

1. **Tools and tests** (code work 2 to 7 and 11). No credits. One PR, merged after the tests pass.
2. **Fix the free 23** (groups A, B and C).
   - Render before and after previews of each passage for the user before installing.
   - Runtime: 0.9 s shorter. Group B keeps the clock.
3. **Group D and the same-picture pairs,** if the user approves the credits. Raw takes go to the user before installing, as always.
4. **Give trimmed motion back.**
   - Build the ledger (free).
   - List every clip whose take ran longer than its shot, with what was cut.
   - Re-install the ones worth it at the take's length, lengthening their shots. Previews first. The film grows by what goes back in.
5. **New takes follow the rule** (code work 8 and 9). Then update the Kling, lip-sync and Seedance skills and CLAUDE.md.

## Decisions for the user

1. **The breath.** The user's earlier note: "no quick cut as soon as someone finishes talking". Most of group A's frozen endings came from lengthening cuts for that breath, past the end of their takes. The choice:
   - (a) Cut on the take's last real frame, and let the half-second pause play on the next picture, or on the shot under the cutaway. This is the recommendation: the pause stays, and the frozen face goes.
   - (b) Remake those takes with the breath in the track, which costs credits.
2. **Group D:**
   - Vera's "You knew": a new take (about 1,800 credits), or the free two-cut move inside the song?
   - Mrs Noda and Jack's "Come on": new takes across their same-picture shots, about 6,950 credits for both?
   - The user was sent a take sheet for each of these and for the same-picture runs (Dec 6 2026), with questions on the pictures.
3. **A longer film.** Is it fine for the film to grow when trimmed motion goes back in (phase 4)?
4. **Music.** Group C trims the music laid across three shots by up to a third of a second, so it still ends on the same picture. Is that acceptable?
