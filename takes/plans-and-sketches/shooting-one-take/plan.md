# Scene 1, the shooting, as one take (31 Dec 2026)

**What it replaces:** `nw_b26` to `nw_b42~fc1` (the headlights to "Have what? I don't —"): old clips, stills, take 5 and T6. The car is black, white and black again there, Sakai's cap comes and goes, the men wear hoods, "After twenty years." is filmed facing the wrong way, and the last two lines are off the lips.

**The take:** HappyWan, Route 2, 480p, 45 s, one track, 13,634 credits. Flow "Scene 1: the shooting, one take". Run once on 31 Dec 2026.

| File | What it is |
|---|---|
| `prompt.txt` | The prompt; `[[name]]` marks where a picture or the track goes |
| `track.py`, `track.mp3` | The sound sent with it, from the film's own files. The gunshot is left out: the upload filter stops it, and the prompt asks for it in plain words |
| `sheet.sh`, `sheet.jpg` | The sheet the user got. `view-01` to `06` and `08` are the 3D rehearsal (`greybox/lane.js`, job `shoot`), the others are frames of the film |

**The song decides the cuts.** Take second 0 is where the song comes back after its silence (`nw_b26`). One hit rings out alone from 10.7 s, over "After twenty years.", and the beat returns at 14.0 s: the shot. The other cuts sit on the beat (every 0.6675 s).

**Stays from T6:** his hand pressing the key into hers (between shots 10 and 11) and his face when he is gone (after shot 12).

**Goes in with it (no credits): the puddle.** `nw_b1724` (`s1-the-key-she-runs-2.mp4`) shows the blood falling into the puddle from above, as a poured stream, in its frames 4 to 19. Start it at frame 20 and end it at 43 (24 frames, 1 s): the blood is already in the water and spreading. `nw_b46` then ends one frame sooner (67), because its last frame is already the clear puddle. Both move the end of the song: set `ac_mus_760`'s length again so it still ends as the masked men come into the bar.

## In the film (31 Dec 2026, `install.py`)

Shots 1 to 7 play over `nw_b26` to `nw_b38`, with the take's own sound and the film's gunshot on the first frame of the light (13.82 s). The user watched the raw take, asked "is the earlier shoot of them on floor better?" and then: "the new take has voice out too", "just fix old take instead". So shots 8 to 12 are out and T6 plays from `nw_b39`: its first shot has the car already driving off, so shot 8 (the same view) would only jump.

**My mistake:** I had passed the take's lips after comparing its sound with the track. The sound was in step and the lips were not: "Mr. Sakai?" opened 10 frames early, "ambulance" was barely mouthed, "I don't" came 7 frames late. Look at every line with `lips_vs_voice.py` before calling a take in sync.

**T6's lips:** the mouths say the lines, but not when the sound does. `WORDS` in `install.py` moves each word onto its mouth shape (consonants that close the lips are the surest marks: the m of "them", the b of "ambulance"). Where a face is small, crop and enlarge it first or the tracker finds nothing.

## Result (`shooting-480p.mp4`, sent raw on 31 Dec 2026)

Whole, 45.04 s, no music, its sound in step with the track. Cuts at frames 145, 241, 305, 401, 466, 577, 641, 737, 817, 952, 1008. Right people in every shot, masks closed, car black, cap on, no gun and no blood. "After twenty years.", "Don't let them have it." and "Have what?" sit on the lips.

Seen in the raw take (shots 8 to 12 are not in the film):
- **The gunshot** isn't in its sound: lay the film's `ac_sfx_8` on the burst of light on Mara (from about 13.95 s; find the frame). The burst wasn't asked for, but it tells the shot well.
- **Shot 8:** as the camera rises Sakai sinks under the lower black bar (from about 28 s). Move the picture up (`reframe.py`, at most 70 rows) and end the shot early.
- **Shot 10:** a third hand comes in from the right edge at frame 940 (39.17 s). End the shot there: the line is over at 39.15 s.
- **Shot 10, "Mr. Sakai?":** her lips move a little before the voice (about frame 832, voice from 843). Check with the overlay before fixing the line's place. Her phone looks like an old handset.
- **Shot 9:** two blue books and a burgundy one fall out of the bag, mostly under the lower bar. The next clip shows burgundy: keep it cropped.
- **Shot 7** is seen from the lane, not from Mara's doorway. It works as it is.
