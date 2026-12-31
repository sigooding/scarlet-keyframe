# The new opening: over the city, then down to Mara (30 Dec 2026)

The user: "could start helicopter view of city and a crane shot to mara? just some ideas to be a bit more creative. but must match the overall look and feel", then "Make the crane opening". It goes in place of `nw_b6` (4 s: the lane from above, still). After it `nw_b8` (the vending machine, up to the lit window) and `nw_b9` (she comes round that corner) play as they are.

**One HappyWan take, 480p, 13 s, 3,939 credits. Two shots, one hard cut at 5.6 s,** both sinking at the same slow speed, so they read as one descent. One unbroken dive was the other choice: a cut keeps each shot on its own reference picture.
1. **0 to 5.6 s, from the air:** forward and down over the wet roofs; the railway with a lit train, Kurose's tower beyond; at the end the lane's mouth and its one white light are in the middle.
2. **5.6 to 13 s, the crane:** from 10 m over the crossing, down and to the right, to Mara's height on the road in front of the vending machine. She comes in at the right edge at 8 s and walks left along the pavement. She must still be about three steps short of the machine at the end: `nw_b8` is the machine alone, and in `nw_b9` she comes round it.

- **Pictures sent:** `sets/backstreet-kanda-night/city.jpg` (new, `city-prompt.txt`, 305 credits), `lane-from-above.jpg` (here: `aerial.jpg` without the brick wall at its right edge, which stood where Mara walks in), `north.jpg`, `cast/nw_mara/coat-head.jpg`, `props/red-bird-clip.jpg`. Not `south.jpg`: there the machine faces into the lane.
- **Prompt:** `prompt.txt`. It never says "helicopter" (the model makes its own sound) and asks for everything important to stay away from the top and bottom, which the film's black bars cover.
- **3D check:** the `crane` job of `scripts/festival/greybox/lane.js`; `view.py` draws `view.jpg`, `sheet.sh` the sheet.
- **ElevenLabs flow:** "Opening: over the city, crane down to the lane (scene 1)".

## Result (31 Dec 2026): `opening-480p.mp4`, the raw take, right first time

Sent to the user raw; they said yes, and it is **in the film since 31 Dec 2026** (`install.py`).
- **As asked:** the cut at frame 135 (5.63 s); the train left to right; the lane's mouth in the middle; no neon, mist, cars or other people. The crane starts on almost exactly the view that opens the film now. Mara comes in at 7.9 s with an even step (one every 0.55 s); her face, wet hair, clothes and the one red bird on the camera's side are right. Rain, a far train, the machine's hum, nine steps; no music, no voices.
- **Other than asked:** she walks on the road beside the pavement, and ends nearer the camera (cut at the shins), already past the machine's right side. `nw_b8` (the machine alone) comes between, so `nw_b9`, where she comes round it, still follows.
- **The film's black bars** would have hidden the top of her hair from about frame 285, and the tower's red lamps from the first frame. `install.py` moves the picture down there.

## In the film

- **Framing** (`framing.jpg`, on stills): the picture moves down inside the bars, in rows of 720. Shot 1: `45 * (1 - n/134)`. Shot 2: 0 to frame 236, then an even move to 70 at frame 304, and 70 to the end. Both go the way the take's own camera goes, so nothing looks added.
- **Sound:** the take's own, whole (`fc_sfx_74`, `s1-over-the-city.mp3`, -24 LUFS at gain 0.62), its rain at the level of the film's. The scene's own rain with the vending machine's hum (`ac_amb_776`) comes in from 8 s, over 4 s, so no machine hums over the city.
- **The song** (`ac_mus_760`) starts with the first picture (the user, 31 Dec 2026: "start music straight away at the start"), 2.42 s into the file, its first hit a third of a second in. It first went in at 11.71 s, as the crane reaches Mara. Where its silences fall now: `docs/festival-fixes.md`, "The song".
- `nw_b6` runs 313 frames (it was 95), so every later scene plays 9.08 s later. Its old clip, take 1's first shot, is in `takes/scene-1-previous/`.
