# The new opening: over the city, then down to Mara (30 Dec 2026)

The user: "could start helicopter view of city and a crane shot to mara? just some ideas to be a bit more creative. but must match the overall look and feel", then "Make the crane opening". It goes in place of `nw_b6` (4 s: the lane from above, still). After it `nw_b8` (the vending machine, up to the lit window) and `nw_b9` (she comes round that corner) play as they are.

**One HappyWan take, 480p, 13 s, 3,939 credits. Two shots, one hard cut at 5.6 s,** both sinking at the same slow speed, so they read as one descent. One unbroken dive was the other choice: a cut keeps each shot on its own reference picture.
1. **0 to 5.6 s, from the air:** forward and down over the wet roofs; the railway with a lit train, Kurose's tower beyond; at the end the lane's mouth and its one white light are in the middle.
2. **5.6 to 13 s, the crane:** from 10 m over the crossing, down and to the right, to Mara's height on the road in front of the vending machine. She comes in at the right edge at 8 s and walks left along the pavement. She must still be about three steps short of the machine at the end: `nw_b8` is the machine alone, and in `nw_b9` she comes round it.

- **Pictures sent:** `sets/backstreet-kanda-night/city.jpg` (new, `city-prompt.txt`, 305 credits), `lane-from-above.jpg` (here: `aerial.jpg` without the brick wall at its right edge, which stood where Mara walks in), `north.jpg`, `cast/nw_mara/coat-head.jpg`, `props/red-bird-clip.jpg`. Not `south.jpg`: there the machine faces into the lane.
- **Prompt:** `prompt.txt`. It never says "helicopter" (the model makes its own sound) and asks for everything important to stay away from the top and bottom, which the film's black bars cover.
- **3D check:** the `crane` job of `scripts/festival/greybox/lane.js`; `view.py` draws `view.jpg`, `sheet.sh` the sheet.
- **ElevenLabs flow:** "Opening: over the city, crane down to the lane (scene 1)".

## Putting it in

- Over `nw_b6`, with its own sound (rain, a far train, the machine's hum, her steps); the old piece `lipsync-mara-opening-not-tonight-1.mp4` goes to `takes/scene-1-previous/`.
- **The song's start** (`clipPatches`, `ac_mus_760`) moves later by exactly as much as the shot grows, so its silence still falls just before Sakai is shot.
- The vending hum of the scene's rain (`ac_amb_776`) must not play over the city.
- Every later scene plays later by as much.
