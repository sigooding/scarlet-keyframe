# Empty sets (Route 2)

Empty places: every place as its pictures show it, with nobody in it. Made by editing the film's own widest picture (sources and prompts in `index.json`). Outside places keep their rain (falling, street wet and shining), except scene 98 (no rain). Each picture keeps its own colours and light — no grade, noir light, vignette or light shafts.

Use with Route 2 in `.claude/skills/whole-shot-lipsync/SKILL.md`: give the video model the empty set plus the cast pictures, each labelled with its job via take-sheet `--alt-ref "<picture>::<job>"`, and describe every shot, cut and camera move in words.

To make the missing ones, `docs/agent-prompt-empty-sets-and-cast.md` is the brief given to the user's own agent (Dec 2026): how to find each place and look, the Nano Banana 3 edit prompt, the price, and how to save and index the pictures.

- `vera-apartment-day/wide.jpg`, `reverse.jpg` — INT. VERA'S APARTMENT - CONTINUOUS (s4, s52, s79). Wide flagged: came out the same as reverse.
- `vera-apartment-night/wide.jpg` — INT. VERA'S APARTMENT - NIGHT (s36). The dark flat with the bed and the big rain-streaked window, from nw_b762's board. A little wider than the board.
- `jack-office-night/wide.jpg`, `reverse.jpg` — INT. JACK'S OFFICE - NIGHT (s10, s11, s18). Reverse flagged: same framing as wide.
- `police-interview-night/wide.jpg`, `reverse.jpg`, `east.jpg`, `west.jpg` — INT. POLICE STATION, INTERVIEW ROOM (s6). Reverse flagged: duplicate of wide. `east.jpg` and `west.jpg` (16 Dec 2026) are the empty side walls, the Route 2 pictures for the singles: `east.jpg` looks east, the way Ishida's singles look (his chair against the bare east wall, the window at the LEFT edge); `west.jpg` looks west, the way Vera's singles look (her chair against the bare west wall, the pilaster and the window at the RIGHT edge). Each was made from the 3D model's view (`takes/greybox-guides/s6-layout-*.jpg`) and `wide.jpg` with GPT Image 2.5 Sunburst, then its colours matched to `wide.jpg`. `plan.jpg` is the room's labelled floor plan from the 3D model (`scripts/festival/greybox/s6.js`, rebuilt 16 Dec 2026): the window centred in the north wall, Vera's chair west (screen left), Ishida's east, the door south; its set cameras V2 (south), V3 (west) and V4 (east) are the layouts for the missing views (`takes/greybox-guides/s6-views.jpg`).

- `inn-lobby-night/wide.jpg` — INT. ROADSIDE INN, LOBBY - NIGHT (s32, s35, s36): pink payphone, key board, two old televisions, steep stairs at the back, reception counter, the empty chair.
- `inn-stairs-night/up.jpg` — INT. ROADSIDE INN, STAIRS (s32): looking up the narrow wooden stairs to the lamp on the landing.
- `inn-corridor-night/wide.jpg` — INT. ROADSIDE INN, GROUND-FLOOR CORRIDOR (s33, s37): frosted-glass doors, open kitchen with the steel back door, rain on the end window.
- `inn-bath-night/wide.jpg` — INT. ROADSIDE INN, BATHROOM (s33): stained cream tiles, square wooden tub steaming, the frosted window swollen shut, the corridor and kitchen through the door.
- `inn-room-night/wide.jpg` — INT. ROADSIDE INN, JACK'S ROOM (s34): tatami, low table with the receipts, lamp, folded futon, rain on the window, his coat on the floor.
- `inn-back-porch-night/wide.jpg` — EXT. ROADSIDE INN, BACK PORCH (s37): kitchen doorway, porch step, heavy rain off the roof, muddy yard shining, the pickup parked crooked, fence, street lamp.
- `small-bar-night/in.jpg` — INT. SMALL BAR, KANDA - NIGHT (s2, s64): Okada's bar from just inside the street door, looking in. The counter, the six red stools and the bottle wall are on the left; the rain windows and two tables on the right; the TV high at the far end; and the way behind the counter at its far end, by the noren doorway. Made on 15 Dec 2026 from the 3D plan (`scripts/festival/greybox/bar.js`, camera V1) and the scene 2 master still with GPT Image 2.5 Sunburst, then its colours matched to the film's scene 2 frames. `plan.jpg` is the bar's labelled floor plan, for the day scenes too.

All other places (the inn's outside and its kitchen inside, backstreet, small bar day (and the night set's other views), storeroom, Kaneko counter, newsroom, chairman office, hotel lounge, service road, rooftop, etc.) are still to make. See the inventory in the session notes.
