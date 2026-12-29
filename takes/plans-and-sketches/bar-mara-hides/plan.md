# Mara in the bar (scene 2, 2:12 to 2:32)

Planned 29 Dec 2026 without credits. **Nothing is made yet:** the user picks one of the two versions first. The sheet is `sheet.jpg` (`sheet.sh` draws it).

| Version | Shots | Length | Credits, about |
|---|---|---|---|
| **All of it, in her coat** (my pick) | 1 to 7: `nw_b53`, `nw_b53~fc1`, `nw_b55`, `nw_b57`; then `nw_b60`, `nw_b61` | 19 s | 11,513 |
| Only what is wrong, in the denim jacket | 4 to 6: `nw_b57`; then `nw_b60` | 8 s | 4,848 |

Still to write after the pick: the prompt (from the `happywan-video` template) and the track.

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
| | | | (`nw_b59`, the two pairs of shoes, stays here) |
| 6 | 12.2 to 15.4 | on the floor at the counter's end, looking out, 28 mm | His legs and brown shoes on the stool, right, not moving. The two men come up the aisle: black lace-up shoes, hands low, no gun seen |
| 7 | 15.4 to 19 | close, low, 50 mm | Her face in the dark. Two shots off screen, she flinches twice, a stool falls, her hand goes over her mouth |

## Rules for the prompt and the track
- "Shitsurei shimasu." and the two shots stay out of the track, or HappyWan puts the voice on her face and the upload filter may stop it; the film's own sounds play them. No television voices in it either: rain and room tone (`amb-bar.mp3` has none).
- Say plainly: two shots are fired off screen, no gun is seen, nobody is seen hurt, actors in a fictional film.
- **Mara:** navy wool coat to mid-thigh, brown cardigan, grey T-shirt, blue jeans, white shoes, wet hair, no bag; the red bird clip on her left temple; an old brass key with a round ivory tag, 114. **The journalist:** about 50, grey wool jacket and trousers, open white shirt, round metal glasses, a watch, brown shoes; a glass of beer and a brown strapped notebook on the counter. **The men:** as in `costume-sheet.jpg`, empty-handed. Okada is in the back and isn't seen.
- It must agree with her drawing (30:02: black lace-up shoes, a fallen stool), "Like a customer" (52:56) and Okada's "I heard all of it" (34:31).

## Pictures (no credits)
`in.jpg` exists. `out.jpg` is `in.jpg` turned round, its lettering turned back, with a plain wall and the street door (`view-looking-out.py`). `behind-counter.jpg` is the old still 23 with Mara taken out (`view-behind-counter.py`). The journalist's face is the still his clips were made from, `vid_references/s2-01.jpg`, on grey (`head-on-grey.py`); his full length is in `public/film/img/sheets/journalist.jpg`.
