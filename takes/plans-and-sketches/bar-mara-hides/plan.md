# Mara in the bar (scene 2, 2:12 to 2:32)

**Second version, 30 Dec 2026: run (5,756 credits at 480p).** The user: "mara in bar she needs reason to hide? as its confusing", "maybe she sees the car coming back around and tells the reporter there here". So the black car of scene 1 comes back: its headlights slide over the wet windows, she looks out, sees it stop, whispers **"They're here."** and hides *before* the street door opens. `prompt.txt` and `track.mp3` (`track.py`) are this version; `first-version/` holds the one below, never run.

| | Time | What happens |
|---|---|---|
| 1 | 0 to 1.6 | She runs in from the rain, the key in her fist |
| 2 | 1.6 to 3.3 | "Miss Voss?" 2.05 to 2.8 |
| 3 | 3.3 to 6.7 | "Are you okay?" 3.75 to 4.55, "Where's Sakai?" 5.0 to 5.85; headlights on the windows from 5.9, she turns to them |
| 4 | 6.7 to 8.4 | Through the wet window: the black car comes from the right along the kerb and stops at 7.6 |
| 5 | 8.4 to 10.5 | Her face, then "They're here." 9.1 to 9.9; she drops out bottom right at 10.0; the street door is still shut |
| 6 | 10.5 to 12.3 | Behind the counter, into the gap between crates and ice bin; the door opens (heard) at 11.5 |
| 7 | 12.3 to 15.5 | From the floor: his brown shoes, the two men up the aisle, stopping at 14.5 |
| 8 | 15.5 to 19 | Her face in the dark: shots off screen at 16.6 and 17.6, hand over her mouth at 18.0 |

The user watched it on 30 Dec. Shots 1 to 4, 7 and 8 stay; 5 and 6 are made again (below). The shots fall at 15.9 and 17.7 s in the take.

## The redo of shots 5 and 6 (30 Dec 2026, 8 s, 2,424 credits)
The user: "she runs through the bar better make note to fix", "and the whisper "there here" is not the best sounding voice", "try a redo take".

| | Time | What happens |
|---|---|---|
| 5 | 0 to 3.2 | Her face in the car's white light; at 0.5 she turns to him; "They're here." 1.1 to 1.8; at 2.0 a car door slams and she runs past the camera's left side, gone by 2.5; the empty aisle, the second car door at 2.7 |
| 6 | 3.2 to 8 | The passage as in `behind-counter.jpg`: she runs towards us from its far end, down by the crates at 5.4; the street door opens (heard) at 6.0. The journalist sits on the last stool beyond the counter and looks at the street door |

- **Files:** `redo-prompt.txt`, `redo-track.mp3` (`redo-track.py`). The path is checked in 3D: shots 8 and 9 of `bar.js`.
- **Her line** is reading 1 of the six in `voices/`, the user's pick: `public/film/voice/s2/22-mara-low-they-re-here.mp3` (`2NE3noNVoL0UyxXHLs7w`, `eleven_v4`). The words were read after "[out of breath, scared, keeping her voice down] That's their car. They came back." and cut out: a line of two words sounds truer with a run-up. A true whisper sounds poor. In the film it goes in `voices` + a caption (`textPatches`).
- **If the redo fails,** a cut hides the fault for free: leave shot 5 after frame 243 of `bar-480p.mp4` and start shot 6 on frame 264.

"Shitsurei shimasu." plays over the start of shot 7.

**Installing it, once the user has watched it:** shots 1 to 6 over `nw_b53`, `nw_b53~fc1`, `nw_b55` and `nw_b57`; shots 7 and 8 over `nw_b59`, `nw_b60` and `nw_b61`; then `b63-navy-sleeve.mp4` on `nw_b63`, never without the take. Her line's voice and caption go in at the same time. The lines, "Second position done." and "Shitsurei shimasu." stay.

## The first version (29 Dec, not run)

Planned 29 Dec 2026 without credits; the sheet is `sheet.jpg` (`sheet.sh` draws it). **The user picked all of it.** The prompt (`first-version/prompt.txt`, a picture or the track where it has `[[name]]`) and the track (`track.mp3`, made by `track.py`) are wired in the ElevenLabs flow "Bar: Mara hides (scene 2)", node "Bar take 19 s". The run was refused: the account was out of credits, and nothing was charged. After a top-up, run that node **once**.

| Version | Shots | Length | Credits, about |
|---|---|---|---|
| **All of it, in her coat** (my pick) | 1 to 7: `nw_b53`, `nw_b53~fc1`, `nw_b55`, `nw_b57`; then `nw_b60`, `nw_b61` | 19 s | 11,513 |
| Only what is wrong, in the denim jacket | 4 to 6: `nw_b57`; then `nw_b60` | 8 s | 4,848 |

## What is wrong today
- 2:12: she runs in from a neon street that isn't scene 1's, past a door that breaks apart. 2:15: a denim jacket with collar, pockets and buttons in plain view, so it can't be darkened by hand.
- 2:19: she hides by the street door. Okada finds her clip by the crates behind the counter (11:15, 34:31).
- 2:25: the men come from the back; they came in by the street door. 2:28 is a still, with a gun aimed at the journalist.

## The room
Looking in (`in.jpg`): counter, bottles and six red stools left; windows and two tables right; TV high at the back; the curtained doorway and the way behind the counter at the far end. Looking out (`out.jpg`): windows left, counter right, the street door at the far end. Behind the counter (`behind-counter.jpg`), looking in: cupboards left, the counter's back right, crates.
The journalist sits on the last stool, beside the way behind the counter. The 3D cameras are the last seven shots of `scripts/festival/greybox/bar.js` (`node render.cjs shots <folder> 1-7 'bar.html?w=1280&h=720'`).

## The shots (19 s)
| | Time | Camera | What happens |
|---|---|---|---|
| 1 | 0 to 1.7 | aisle, eye level, 28 mm, looking out | The street door flies open. She runs in from the rain towards us, the key in her fist, looking just past the camera's left side |
| 2 | 1.7 to 3.8 | medium close, 50 mm | He turns on the stool, looking just right of the lens. "Miss Voss?" at 2.2 to 3.35 |
| 3 | 3.8 to 7.7 | two-shot looking in, 35 mm | He left, sitting; she right, standing, in profile, the clip on the side we see. "Are you okay? Where's Sakai?" at 4.6 to 7.06. Her lips stay closed |
| 4 | 7.7 to 10.5 | her face large on the left, 50 mm, looking out | 8.2 the door far behind her starts to open: cold light and rain noise. 8.6 she drops out of frame to the right. **Only then,** from 9.1, two dark figures step into the empty aisle: they must not see her |
| 5 | 10.5 to 12.2 | low behind the counter, looking in | She comes round the counter's end and folds down between the crates and the ice bin |
| | | | (`nw_b59`, the two pairs of shoes, is here now. Its men wear no raincoats and its door is at the side, so if shot 6 can carry both beats, let it) |
| 6 | 12.2 to 15.4 | on the floor at the counter's end, looking out, 28 mm | His legs and brown shoes on the stool, right, not moving. The two men come up the aisle: black lace-up shoes, hands low, no gun seen |
| 7 | 15.4 to 19 | close, low, 50 mm | Her face in the dark. Two shots off screen, she flinches twice, a stool falls, her hand goes over her mouth |

## Rules for the prompt and the track
- "Shitsurei shimasu." and the two shots stay out of the track, or HappyWan puts the voice on her face and the upload filter may stop it; the film's own sounds play them. No television voices in it either: rain and room tone (`amb-bar.mp3` has none).
- Say plainly: two shots are fired off screen, no gun is seen, nobody is seen hurt, actors in a fictional film.
- **Mara:** navy wool coat to mid-thigh, brown cardigan, grey T-shirt, blue jeans, white shoes, wet hair, no bag; the red bird clip on her left temple; an old brass key with a round ivory tag, 114. **The journalist:** about 50, grey wool jacket and trousers, open white shirt, round metal glasses, a watch, brown shoes; a glass of beer and a brown strapped notebook on the counter. **The men:** as in `costume-sheet.jpg`, empty-handed. Okada is in the back and isn't seen.
- It must agree with her drawing (30:02: black lace-up shoes, a fallen stool), "Like a customer" (52:56) and Okada's "I heard all of it" (34:31).

## Pictures (no credits)
`in.jpg` exists. `out.jpg` is `in.jpg` turned round, its lettering turned back, with a plain wall and the street door (`view-looking-out.py`). `behind-counter.jpg` is the old still 23 with Mara taken out (`view-behind-counter.py`). The journalist's face is the still his clips were made from, `vid_references/s2-01.jpg`, on grey (`head-on-grey.py`); his full length is in `public/film/img/sheets/journalist.jpg`.

## After the take
`nw_b63` (2:32, her hand on the crate, the clip on the floor) gets `b63-navy-sleeve.mp4` in place of its clip: the denim sleeve turned into the coat by hand (`sleeve-navy.py`), no credits. It waits for the take, because the denim jacket of 2:15 is still in the film until then.
