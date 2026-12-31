# Grey-box sets, the 3D world map, and motion guides

**Search this file, don't read it whole** (20,000 tokens): `scenes.md` says which set a scene is in; grep here for that
set's name. "Start here" is how to use one.

## Start here: the 3D world map, for references (21 Dec 2026)

**Use it when it helps, not before every take** (the user, 22 Dec 2026: "no need for 3d check - just go by what you
think best - 3d was just a mock up", then "3D checks are useful sometimes for some things so don't block there use").
Most takes can be planned from the scene's own pictures. A set earns its time where positions are hard to hold in
words: several people moving, sides and eyelines across takes made apart, a direction of travel, an empty set's
layout, a guide video. The steps below are for those takes.

The user, 21 Dec 2026: "created 3d world map of the movie for references", and "probably will need some refinements
when we use it". Every place in the film is a grey-box set in this folder, and two maps put them together:
`world.js` (Tokyo, 25 sets in one city, true north up) and `boso.js` (the coast, the highway and the roadside inn).
**`scenes.md` says which set each scene is in**, and which five places have no set yet.

**What it is for** (the user, 21 Dec 2026, on Vera's run: "the 3d is just to create a uniform video having full 3d
city helps i think"): one city that every take agrees with, so takes made apart cut together as one film. The same
streets, the same side of the street, the same direction of travel, the same landmarks in the same places, whichever
take a shot comes from. It is a reference for consistency, not a picture: rough blocks in the right places are enough.
Don't polish it past that (the user, the same evening: "the run in 3d doesnt need to be perfect - we already producing
the vodeo for that anyway"): fix what would mislead a prompt (a side, a direction, a prop in the wrong place), and once
a take of a place exists, the take is the better reference.

- **Setup in a new session:** `npm install` here (three 0.187.0). A render is
  `node render.cjs <job> <outDir> <frames> '<set>.html?w=1280&h=720'` (headless Chromium; the whole Tokyo map loads in
  about 7 s, a frame takes about a second). To look around: `node serve.cjs <set>-view.html <port>` (`world-view.html`
  on 4176, `boso-view.html` on 4180).
- **How a take uses it, when it does:**
  1. Find the scene's set in `scenes.md`, and open its plan and views (`takes/greybox-guides/<set>-*.jpg`).
  2. **Refine the set first, against the scene's own pictures** (as `s6-audit.jpg` and `bar-audit.jpg` do): which side
     each door, window, counter and prop is on, who sits where, which way they face, what is seen behind them. Where
     the film's pictures disagree among themselves, ask the user which is right. Fix it in the set's own `<set>.js`
     (the maps load the same file), re-render its sheets, keep them, and add a dated line to its entry below saying
     what changed. A new camera for a take goes in as a shot of its own at the end of the set's list (so the old
     frame numbers still render the same shots), like `run.js`'s `s73-follow`.
  3. Write the prompt's room map from the set: where each person is, which way each faces and looks, where each
     shot's camera stands, and which way people move through the city (north, the routes between places).
  4. Put the set's plan and a render from each shot's camera on the take sheet with `--map` (grey cards: for us and the
     user, never sent to the model).
  5. Make what a take is missing from it: an empty set (the 3D view gives the layout, the film's board the look), a
     start or end frame, or a guide video (`reference_videos`, billed for its own length).
  Don't give the model a still of the grey box (a plan with text, the grey figures) as a picture reference: the model
  copies what it sees. A guide video is the exception, with the prompt saying it shows positions, not looks.
- **First use** (21 Dec 2026): the user's follow shot of Vera for `nw_song_b7`: `run.js` shot `s73-follow` (camera `F1`,
  low behind her on the north sidewalk, looking east), rendered as `takes/greybox-guides/run-follow-b7.jpg`, on the
  sheet `takes/plans-and-sketches/bad-guy-b7-follow-sheet.jpg`.

## Scene 1's lane: the first grey box (15 Dec 2026)

A rough 3D model of a set, rendered from the film's camera, to give HappyWan an exact
blocking and camera reference (`reference_videos`). The idea comes from the "rehearse it
in grey boxes first" method: simple shapes show where people stand, where they look, how
fast they move and where the camera is; the cast heads and set pictures give the look.

## Why and how we use it (the user's notes, 15 Dec 2026)

The user kept these as the reasons for building scenes in grey boxes, and the way to use them:

1. **Continuity across takes.** One model keeps every take of a place consistent: left and right, the 180° line,
   and where props and bodies lie. That's exactly what broke in take 5, where his body vanished.
   *How:* pose the model at the start and end of each take and put those frames and the overhead plan on the take
   sheet. The next take's guide starts from the last one's end state, for example Sakai lying head west at
   (−0.73, −10.1) and the bag behind the crates.
2. **Plans and shot lists.** Labelled top-down plans like the T6 plan can be rendered automatically for every
   scene, for the take sheets and for the user to mark up.
   *How:* a `plan` job per scene (like `plan6`), with each figure, mark and camera labelled. Keep it in
   `takes/greybox-guides/` and pass it to `take-sheet.ts` with `--ref`.
3. **Reusing sets.** A set built once serves every later scene there. A day version or a different weather is a
   small change to the lighting.
   *How:* one file per place, next to `lane.js`. A later scene there reuses it and changes only the light, the
   weather and the props.
4. **Action and stunts.** For fights, chases, a car pulling away or the shooting (T4), the guide fixes the timing
   and paths, which is where video models guess worst.
   *How:* keyframe the action on the film's clock, render a guide no longer than the take, and give it to HappyWan
   as the blocking and camera reference (`reference_videos`). The guide is billed for its own length.
5. **Animatic and pitch reels.** Grey-box passes of whole sequences can be timed against the film's voice tracks as
   a moving animatic, at no credit cost.
   *How:* the `anim` job (scene 1), with `shot-voice-track.ts` for the sound and the shots' subtitles. Each shot
   acts out its beat's narration loosely; what reads on screen comes first (the user: "loosly use the beats
   narrattion", "visual more important"). Props never pop in or out between shots: a phone goes into a pocket
   before the note comes out.
6. **Start and end frames.** A rendered frame can set the composition for a still or a video's first frame, so cuts
   between takes match.
   *How:* render the frame at the cut from the shot's camera, give it to image generation with the set and cast
   pictures as the composition, and use the result as the board or the take's first frame.

## What is here

- `lane.js`: scene 1's Kanda backstreet. The lane runs north to south, x = east,
  z = south, in metres. It has the barbershop and Mara's doorway on the west side, crates
  and a scooter, the vending machine on the east corner, the telegraph pole and lamp, the
  road and crossing to the south, and the bar to the north. It also holds Sakai and Mara
  as jointed figures (body, head and eyes move separately), the blocking (Sakai stops
  3 m from Mara), and his keyframed b24–b25 performance: he walks in looking back,
  sees her, stops, shakes his head, and raises his hand (stay there).
- Job `shoot` (31 Dec 2026): the first 30 s of the shooting as one 45 s take, one camera a shot (`SHOOT_CAMS`), to check who
  is where. It moved two cameras: Mara stood in plain sight behind Sakai, and he lay under the film's lower black bar.
- The T6 scene (b39–b42, 18 s): the sedan leaves, Mara waits, leans out, steps out and
  hurries to the dying Sakai, kneels, the phone, the key, his last line, his death. Six
  cameras (`T6CAMS`), all east of the line between them, no over-the-shoulder shots.
  `GB.pos6(f)` gives head and hand positions, `GB.cams6()` the cameras.
- The scene 1 animatic (`anim`, 2,612 frames = 108.84 s): the whole scene, b6 to b48, shot by shot on the
  film's clock, except T6, which runs its 18 s guide (every shot after it is 1.96 s later than in the film).
  Rough on purpose: blocking, cameras, timing. Figures have no nose, eyes or brows (the user: "we don't need
  noses and such fine details"); a darker patch on the front of the head shows where they look. `ACAMS` holds
  the cameras, one per shot; `GB.animCams()` lists them. Later, a frame per shot can go to image generation as
  the composition for its board.
- Camera setups (`SHOTS`): `anim` (the animatic), `t6` (the T6 guide, 432 frames), `plan6` (its labelled plan), `cu` (close-up b24–b25, the guide), `plan` (top-down,
  labelled), `crane` (173 frames: from 11 m over the crossing down to Mara on the pavement east of the vending machine, for the new
  opening, 30 Dec 2026; the machine faces the road there) and `oblique` (3D view with his eyeline to her). In the plan and oblique
  views, buildings are cut down to 2.3 m so the lane shows.
- `bar.js` + `bar.html`: **Okada's small bar, Kanda** (scenes 2, 8, 27a, 64, 81). One room 3.7 x 8 m with
  the street door south, the counter and bottle wall west, the rain windows east, and at the north end the lifting
  flap with its gate, the gap between the crates and the ice bin, the TV on its high shelf and the noren doorway to
  the back room; near the south end of the counter sits a compact vintage Showa mechanical till/register beside
  the beer tap, and tucked beneath the mid-counter overhang is the weathered wooden compartmentalised cash drawer
  on brass rails (with removable 6-bay coin/note tray, folded yen notes, coins, brushed-steel coin saucer, and the
  hidden `SHIOHAMA` cassette under-bay for `s64`/`s81`). Jobs: `stills` (ten set cameras V1-V10, by night and by day), `plan` (top-down, north to the
  right), `block` (the five scenes' moves), `over` (roof off), and `shots` (a set camera with the cast in place,
  e.g. `s2-waits`: the journalist on the far stool). Pass the page with a size: `node render.cjs plan out 0
  'bar.html?w=1920&h=1080'`. Each frame writes its labels' and cameras' pixel positions beside it as JSON
  (`GB.meta()`), and `bar-sheets.py` draws the labelled plan, the views, the blocking and the audit of the film's
  33 bar pictures from them (`takes/greybox-guides/bar-*.jpg`). The empty night set
  (`public/film/img/sets/small-bar-night/in.jpg`) was made from V1 with GPT Image 2.5 Sunburst, and
  `colour_match.py` matched its colours to the film's scene 2 frames.
- `office.js` + `office.html` + `office-sheets.py`: **Jack's office** (INT. JACK'S OFFICE — scenes 10, 11, 18 and 21). One room
  3.8 x 4.6 m, 2.6 m high, x east / z south in metres, built from the empty set picture
  (`public/film/img/sets/jack-office-night/wide.jpg`) and `s10/164`, `165`, `415`, `417`. North wall: the rain
  window with venetian blinds and the elevated train passing behind it; the grey steel cupboard under it (its west
  door swings out, the box he has kept for years behind the files); the four-drawer filing cabinet in the
  north-east with the muted CRT (the samurai film). Centre: the wooden desk rotated 90° to 0.90 x 1.80 m with its
  long axis **north-south** (narrow panelled end facing south, 3-drawer wooden pedestal on Jack's right/NE); the
  double-sided green banker's lamp sits on **Jack's left** (SW) and the black rotary phone on **Jack's right**
  (the north end, just east of the centre line, as in 164 and 415). **Two chairs along the two long sides of the desk, facing each other**: CHAIR 1, Vera's, on the west side
  facing east; CHAIR 2, Jack's, on the east side facing west; brown leather, the only chairs in the room — the
  sofa with its blanket is separate, along the east wall. West wall: the north-hinged frosted "JACK" door (swings
  inward against the north wall), the light switch and the frosted sidelight. Outside the door is an **indoor stairwell**
  (242, 193): a flight straight down west to a half-landing, a wooden handrail on white balusters, the electric meter
  and a bare bulb on the wall across from it, a rain window a level down, and a second flight back to the street door.
  The railway runs along the building's west side and away past the window, as in 412.
  Jobs: `stills` (V1-V8 by night and by day, 16 frames), `plan` (top-down, north up), `block` (the four
  scenes' moves, paths, notes and figures), `stairs` (0 = 242 by night, 1 = 193 by day), `over` (roof off, night and day), and `shots` with the cast in
  place and each shot's door, prop and figure states: `s10-at-door` (Vera in at the door, Jack at the desk),
  `s10-twoshot` (both seated, door shut — the main arrangement), `s10-door` (the door view, open),
  `s21-main` (day, two coffees). Each frame writes its labels', cameras', figures' and paths' pixel positions
  beside it as JSON (`GB.meta()`); `office-sheets.py` assembles them into `takes/greybox-guides/office-plan.jpg`,
  `office-views.jpg`, `office-blocking.jpg`, `office-shots.jpg` and `office-over-night|day.jpg`.
  **Checked against the film (21 Dec 2026**, the user: "hows jacks office look in 3d? matching the pics"):
  `takes/greybox-guides/office-check.jpg` puts seven of the film's office pictures (the empty set, 164, 417, 415,
  249, 271, 21-00) beside the same view in the set (made with `check-sheet.py`). The layout matches every one. Where the
  pictures disagree or differ: the door is frosted glass with JACK in 417, 435 and 193 but a plain door standing open
  in the empty set, 164 and 189 (the set keeps the JACK door); the pictures' sidelight is frosted, the set's clear with
  rain; 271 (day) has a bigger window with the blinds up, a white and teal train, no lamp and the phone on the
  cupboard. **The sofa stays** (the user: "probably better without sofa - not really room for it is there", then "or
  add it it up to you"): it is in nearly every office picture (164, 249, 271, 21-00, 189, 435) and in both empty-set
  references, it carries "he sleeps here" in s21, and the plan has it clear of Jack's chair by about half a metre.
  Taking it out of the set alone would make the set disagree with the pictures it exists to match. The phone's place
  was written as "NW"; it is the north end, just east of the centre line (fixed in the comments and the plan's label).
  **Outside, checked and rebuilt (22 Dec 2026**, the user: "where is scene 10 taken place? does 3d map match up?", "fix 3d if
  need be"): the room matched, the building and the stairs didn't. The set had an open iron landing in the rain; it now has the
  stairwell. On the map (`world.js`) the office is turned a quarter turn (`rotY`), so its window is the street front, facing
  east over the shop's shutter and blue awning, with the street door at the right and the railway along that side, as in 412;
  `links` 8 is that view, and `office-check.jpg` now shows ten pairs. **Three things to know before a take here:** (1) the
  film's pictures disagree about what is outside his door: 242, 193, 189 and 435 show the indoor stairwell, while 164 and the two
  older empty-set pictures show the door standing open on rain. The user chose "the staircase" (22 Dec 2026), so a take uses
  `sets/jack-office-night/wide-stairs.jpg`, which has it; (2) the stairs' pictures are the mirror image of the room's (rail and sidelight on the left from below
  in 242, on the right in the set): a take on the stairs follows the picture, and no shot shows room and stairs together; (3)
  412 has a dark third floor, while the map has scene 98's roof on the second, so that the trains pass at the roof's eye level.
  **Used to plan scene 10's five takes (26 Dec 2026**, the user: "can you use the 3d for this one as its accurate"): `shots`
  frames 4 to 12 are those takes' cameras (`A1-clip` to `D1-alone`; the sheet is `takes/greybox-guides/office-s10-takes.jpg`),
  each checked clear of the lamp. The cupboard now starts right of the open door and the door leaf lies flat against the north
  wall, as in the film's clips. Frame 12 (`W-empty`) gave the layout for the empty view west
  (`office-west-layout.jpg`).
- `kaneko.js` + `kaneko.html`: **Kaneko's noodle bar and storeroom, The Hive (ground floor)** (scenes 16, 17, 19,
  20, 25, 55, 56, 57, 58, 60, 68, 69, 84 and the raid in s86 / `nw_song_raid_03`–`09`; excludes the s100 new
  brick-arch epilogue). Built on 17 Dec 2026 from `public/film/img/sheets/hive-counter.jpg`, `hive-storeroom.jpg`,
  `hive-section.jpg`, `props/kaneko-sign-board.jpg` and the film's s16–s86 stills. Two adjoining rooms on the north
  side of the 2.25 m front Hive passage (`z = 0`), separated by a single 0.10 m thin partition wall (`x = 2.10..2.20`)
  so Mara hears Vera right through it:
  - *Counter stall (west)*: 4.30 × 3.10 m (`x = -2.20..2.10`, `z = -3.10..0.00`), H 2.45 m. Full-width roll-down
    steel shutter south (open / 36% half-down in s19 / shut in raid). Strictly **straight** 3.42 m counter
    (`x = -2.20..1.22`) with a 0.88 m east pass-through and six round wooden stools (1 west to 6 east; stool 3 is
    Jack's in s17 and Vera's in s56/s58; regulars hunch on 5 & 6). Looking north: stove, steaming stock pot and
    rusty vertical iron alarm pipe (struck 3× in s86) left; canonical vertical `金子` + noodle-bowl wooden sign and
    three ladles centre (procedural vector strokes, no CJK font required); sink, stainless cabinet with three bowl
    stacks and stock rack right.
  - *Two distinct curtained doorways*: **faded split linen curtain** in the shared east wall (`z = -1.52..-0.58`)
    into the storeroom (its parted south gap gives camera V10 a real unobstructed sightline past the regulars to
    the back of Vera's head on stool 3 in s57); **dark indigo split noren** in the NE corner (`x = 1.32..2.04,
    z = -3.10`) into the 1.16 m rear service passage and 9 concrete steps ascending west ("the stairs by the
    dentist").
  - *Storeroom (east)*: 2.65 × 3.60 m (`x = 2.20..4.85`, `z = -3.60..0.00`), H 2.35 m under a riveted steel viaduct
    I-beam, blind south wall to the front passage (in the `storeSouth` wild-wall group so V7/V8 can shoot 18 mm),
    **solid plywood north wall** (no doorway). Looking north (V7): linen curtain left foreground, futon along the
    west wall (flat s17–s68, folded upright s84), green onion crate + stacked yellow crates with fresh negi and
    taped sketches ahead (Vera/counter pair from s60+), and pillowed brown `FLOUR` sack stacks right/NE (plus low
    3-sack seat stack C, 2-sack prop stack for the sketchbook/clip, and SE spare stack balancing the V9 reverse).
    Single bare warm tungsten bulb (swings in s84); optional corded phone & rice-ball parcel props (s68).
  - *Jobs*: `stills` (12 set cameras V1–V12 across day and midnight/raid, 24 frames), `plan` (top-down, north up,
    no text), `block` (6 key sequences: `s17`, `s19-s20`, `s56-s57`, `s68`, `s84`, `s86`), `over` (3 dollhouse
    cutaways: day, midnight, raid) and `shots` (4 staged cast checks: `s56-front`, `s57-peek`, `s84-wide`,
    `s20-wide`; faceless scale mannequins).
  - `kaneko-sheets.py` builds `takes/greybox-guides/kaneko-{plan,views,blocking,shots,over,audit}.jpg` (16 OK,
    3 MINOR, 10 DRIFT, 3 NOTE across 32 audited stills/sheets). Six clean 1920×1080 single-camera guides
    (`kaneko-V{1,4,7,9}-*.jpg`) are saved beside them; `kaneko-plan.jpg` (scaled to 1920×954) is installed as
    `public/film/img/sets/kaneko-counter-day/plan.jpg` and `kaneko-storeroom-night/plan.jpg`.
  - *Interactive 3D viewer*: `kaneko-view.html` (served with `node serve.cjs kaneko-view.html 4173`) wraps
    `kaneko.js` with `OrbitControls`, WASD/arrow walk-through, overview presets (`Dollhouse 3D`, `Rear / Stairs 3D`,
    `Top-Down`), instant cuts to `V1`–`V12`, lighting and cutaway toggles, shutter slider, curtain/futon/sketch
    controls, scene cast blocking (`s17`–`s86`), optional camera arrows and `s57` sightline, and `Save PNG`.
- `hotel.js` + `hotel.html`: **Old hotel by the station — lounge bar, marble lobby, staff pantry & street entrance**
  (scenes `nw_s66`, `nw_s72`, `nw_song_bad-guy_01`–`08`, `nw_song_bad-guy_43`). Built on 17 Dec 2026 from the 3-panel
  triptych `public/film/img/vera_run_new/style-sheets/loc-hotel.jpg` and the film's s66–s75 stills. Reconciles the
  triptych seams into three connected zones on a NE corner plot (interior `y = 0.00`, 1st step tread `-0.14`, wet
  sidewalk `-0.28`, wet asphalt `-0.42`):
  - *Lounge bar (west)*: 10.60 × 7.30 m (`x = -4.20..+6.40`, `z = -3.10..+4.20`), expanded `+3.30 m` east of the bar
    so the new east seating bay (`GRP E`) sits directly to Vera's right on entry (matching `s66/492` & `72-04`).
    Soffit H 3.05 m with a 3.42 m primary coffered tray (2-tier cream-amber drum chandelier) and secondary east-bay
    coffer; taupe patterned carpet, olive-sage matte walls. Main 3-bay rain window on the west wall
    (`z = -2.30..+2.10`, beige drapes + white sheer strip, SW palm) plus a 2-bay curtained north rain window
    `N_WIN` (`x = +3.92..+5.56`) behind `GRP E`; solid olive south wall with brass pilasters & sconces. Glossy black
    upright piano rotated 90° flush against the **west wall** (`x = -3.74, z = -1.90`, keys facing east, pianist
    facing west in left profile — matching `1176-something-slow.jpg`; animated fallboard & sheet music). North wall
    W→E: brass-framed frosted staff door `D_STAFF` (`x = -1.72..-0.66`, opening north into the dim tiled
    back-of-house staff pantry), fluted dark-walnut clock pier with dynamic 0.48 m analog clock (`setClock(h, m)`:
    `10:00` / `11:52` / `1:15`), backlit recessed bottle shrine (mirror back, glassware deck, 2 bottle shelves,
    credenza), and `N_WIN`. Strictly **straight** 4.30 m fluted walnut bar (`x = -1.28..+3.02`, brass foot rail,
    closed fluted-walnut east L-return at `x = +2.86..+3.02` separating the 0.84 m behind-bar aisle from `GRP E`,
    ~1.52 m W pass-through past the piano bench) with 5 oxblood leather stools on black trumpet bases (**stool 3** =
    Vera, nudged askew in `closed`; **stool 4** = pale-blue J-handle umbrella). Seating groups `GRP A`–`D` (8 green
    leather club chairs + 4 square walnut lamp tables), `GRP E` east seating bay (4 green club chairs, round walnut
    lamp table, small foreground round lamp table, slender brass pedestal side lamp against the walnut pier, potted
    palm by the shrine cheek), and `GRP F` SE seating (2 chairs + lamp table behind the stanchions, matching
    `73-01` right edge).
  - *East threshold (`x = +6.40`)*: solid olive wall with brass-framed mirror (`z = -3.10..-0.22`), dark fluted
    walnut pier (`z = -0.22..+0.45`) with white-lily pedestal just inside the lounge, animated brass-glass double
    doors `D_LOUNGE` (`z = +0.45..+2.55`, H 2.72 m, swinging east into the lobby, dark doormat inside), and open
    4-post brass stanchion rail with cone-cap finials (`z = +2.55..+4.20`).
  - *Marble lobby (east)*: pulled east to 5.60 × 7.30 m (`x = +6.40..+12.00`, `z = -3.10..+4.20`), H 3.35 m, veined
    cream-grey marble tiles. Brass elevator double doors (`x = +7.75..+9.25`) & recessed NE side alcove north;
    fluted walnut reception desk (3 brass dome lamps, register ledger) and wooden pigeonhole key rack east; grand
    brass-glass double street doors `D_STREET` (`x = +8.35..+10.05`, H 2.65 m, triple push bars, swinging outward
    south) with sidelights, transom, vestibule lantern, 2 potted palms, sconces & 2 flanking narrow rain windows south.
  - *Exterior (south/west)*: rusticated grey Showa ashlar stone facade, 2 wet stone steps down to the wet sidewalk,
    projecting 3-panel glowing amber marquee canopy, granite kerb, wet asphalt road, neighbouring east stone facade,
    green traffic signal & distant steel elevated railway viaduct (exiting south and turning east keeps the facade
    on Vera's left; `V12` looking ENE from the SW sidewalk keeps facade/canopy/steps left and elevated tracks right).
  - *Jobs*: `stills` (12 set cameras `V1`–`V12` across `service` 10:00 and `closed` 1:15 = 24 frames), `plan`
    (top-down, north up, no baked text), `block` (6 sequences: `s66-arrive`, `s66-wait`, `s72-call`, `s72-leave`,
    `s73-exit`, `s75-empty`), `over` (3 dollhouse cutaways: south service, south closed, reverse north late), and
    `shots` (8 staged cast checks with faceless scale mannequins: `s66-master`, `s66-arrive`, `s66-wait`,
    `s72-piano`, `s72-walk`, `s72-umbrella`, `s73-lobby`, `s73-street` — including `V5` matching `s66/492`, `V8`
    matching `1176`, `V3` verifying `72-04`, and `V11` proving the continuous diagonal sightline from the umbrella
    on stool 4 south of `GRP E` through `D_LOUNGE` to `D_STREET`). Wild-wall toggles hide roof,
    south/north/west/east walls, canopy, exterior context and neighbouring buildings.
  - `hotel-sheets.py` builds `takes/greybox-guides/hotel-{plan,views,blocking,shots,over,audit}.jpg` (7 OK, 9 MINOR,
    7 DRIFT, 1 NOTE across 24 audited stills/sheet) plus 8 clean 1920×1080 single-camera guides
    (`hotel-V{1,2,5,8,9,11,12}-*.jpg`, including `V2-bar-hero-closed` and `V8-piano-to-bar-service`). `hotel-plan.jpg`
    (scaled to 1920×954) is installed at `public/film/img/sets/hotel-lounge-night/plan.jpg`.
  - *Interactive 3D viewer*: `hotel-view.html` (served with `node serve.cjs hotel-view.html 4173`) wraps `hotel.js`
    with `OrbitControls`, WASD/arrow/Q/E walk-through, north compass, overview presets, instant cuts to `V1`–`V12`,
    `service`/`late`/`closed`/`plan` lighting modes, wild-wall cutaway toggles, `D_LOUNGE`/`D_STREET`/`D_STAFF` door
    controls, clock presets + custom time slider, piano/stool 3/umbrella/prop toggles, 6 scene cast blocking states,
    optional camera arrows & `V11` sightline, and `Save PNG`.
- `toto.js` + `toto.html`: **Toto Shimbun Newsroom (`東都新聞 編集局`) — bullpen, Harada's glass office, SE copy
  station, east corridor & south elevator lobby** (scenes `nw_s53a`, `nw_s82`, `nw_s82a`). Built on 17 Dec 2026 from
  the hero master plate `public/film/img/s82/new-empty-newsroom.jpg` and the film's `s53a`, `s82` & `s82a` stills
  and lip-sync clips. Four connected zones on an upper-floor NW corner (5th/6th floor, overcast Tokyo rain;
  H 2.90 m throughout):
  - *Newsroom bullpen (centre)*: 8.80 × 9.60 m (`x = -4.40..+4.40`, `z = -3.80..+5.80`). Exterior rain-streaked
    windows line the west wall (with a multi-pane Tokyo skyline backdrop that darkens and softly lights up at
    night). Three evenly spaced ceiling-mounted CRT/LCD TVs hang at `z = -3.42` facing south: **News** (W),
    **Weather** (C), **Baseball** (E); reverse shots from Harada's office (`V6`) show their dark rear housings.
    Fourteen steel *shima* desks flank a 1.56 m central north–south aisle (`POD NW` 4, `POD NE` 4 including
    Kondo's cleared empty desk with archive box, `POD SW` 4, `POD SE` 2). The east wall (`x = +4.40`) holds the
    analog wall clock, pinned map, `D_EAST` door (`z = -1.75..-0.80`) and glazed corridor partition.
  - *SE copy station (`s82a`)*: `POD SE` holds only 2 aisle-side desks, opening a 1.55 m east walkway in front of
    the floor-standing photocopier (`x = +3.96, z = +3.00`, facing west, animated lid, green glowing scan bar,
    notebook & output tray) and cork noticeboard on the east wall. Camera `V10` sees Vera and Harada beside the
    copier with a direct diagonal sightline NNW through Harada's glass partition to Jack inside (`300` / `512`),
    while `V1` cleanly crops the copier out.
  - *Harada's full-width glass office (north)*: 8.80 × 3.60 m (`x = -4.40..+4.40`, `z = -7.40..-3.80`). 5-bay
    aluminium-and-glass partition (`z = -3.80`) with dynamic venetian blinds (`setBlinds(0..1)`) and centred
    `D_OFFICE` (`x = -0.58..+0.58`), east-hinged swinging inward north (folds back against bay 4 glass when open
    so `V7`/`V8`/`V9` stay completely unobstructed; shut in `s82a`). Four-bay backlit north rain-blinds window
    behind Harada; 2-bay west rain window; bookcase, filing cabinets and archival side table. **Harada's desk**
    sits centred at `(0, -5.60)` oriented N–S: Harada north facing south through `D_OFFICE`, visitor south facing
    north, procedural kanji nameplate `編集局長` facing south, green banker's lamp (lit at night), framed photo of
    Kondo, and togglable cassette player/notebook (`s82`) and Kondo's card (`s53a`). **180° line at `x = 0`**:
    `V7` (two-shot), `V8` (OTS Harada, north blinds behind) and `V9` (OTS visitor, glass wall & bullpen behind)
    all stay east of `x = 0`, keeping the visitor screen LEFT and Harada screen RIGHT.
  - *East corridor & south elevator lobby*: 2.40 m east corridor (`x = +4.40..+6.80`, `z = -7.40..+8.20`) with
    north-end stairwell door to the downstairs safe (`nw_b1407`); 2.40 m deep warm-lit interior south elevator
    lobby (`x = -4.40..+6.80`, `z = +5.80..+8.20`) with elevator double doors and animated `D_ENTRY` glass double
    doors (`x = -1.05..+1.05`). Because `D_ENTRY` opens onto an interior lobby (not the street), its glass has no
    raindrops (correcting `new-jack-walks-in-1`). The west (left) leaf carries procedural vector kanji
    `東都新聞 / 編集局` (no CJK system font required), kept flat while the right leaf swings open in `half` mode.
  - *Jobs*: `stills` (12 set cameras `V1`–`V12` in `overcast` day and after-hours `night` = 24 frames), `plan`
    (top-down, north up, no baked text), `block` (6 sequences: `s53a-arrive`, `s53a-talk`, `s82-walkin`,
    `s82-tape`, `s82a-copy`, `s82a-handoff`), `over` (3 dollhouse cutaways: south overcast day, south night,
    reverse north day) and `shots` (8 staged cast checks with faceless scale mannequins: `s53a-door`,
    `s53a-twoshot`, `s82-entry`, `s82-master`, `s82-reverse`, `s82-ots-jack`, `s82a-edge`, `s82a-handoff`).
  - `toto-sheets.py` builds `takes/greybox-guides/toto-{plan,views,blocking,shots,over,audit}.jpg` (7 OK, 10 MINOR,
    7 DRIFT across 24 audited stills) plus 9 clean 1920×1080 single-camera guides
    (`toto-V{1,2,3,7,8,9,10,12}-*-day.jpg` and `toto-V1-bullpen-master-night.jpg`). `toto-plan.jpg` (1824×1560) is
    installed at `public/film/img/sets/toto-shimbun-day/plan.jpg`.
  - *Interactive 3D viewer*: `toto-view.html` (served with `node serve.cjs toto-view.html 4173`) wraps `toto.js`
    with `OrbitControls`, WASD/arrow/Q/E walk-through, north compass, overview presets, instant cuts to `V1`–`V12`,
    `overcast`/`late`/`night`/`plan` lighting modes, wild-wall cutaway toggles, `D_OFFICE`/`D_ENTRY`/`D_EAST` door
    controls, partition blinds slider, copier lid/scan bar/cassette/card toggles, 6 scene cast blocking states,
    optional camera arrows, 180° line & `V10` sightline overlay, and `Save PNG`.
- `run.js` + `run.html`: **Vera's run route — Station Avenue, signalised crossing, Viaduct Road & The Hive link**
  (`s73`–`s75` / `nw_song_bad-guy_07`–`47`, excl. `43` empty hotel lounge). Built on 17 Dec 2026 to stitch the
  existing `loc-the-route.jpg` 5-panel style sheet, `loc-hotel.jpg`, `hive-exterior-night.jpg`,
  `hive-service-road-plan.jpg`, and `s73`/`s74`/`s75`/`vera_run_new`/`vera_run_takes` stills into one continuous
  ~91 m L-shaped night-rain exterior (x = east, z = south, y = up in metres; `Y_ROAD = 0.00`, `Y_WALK = 0.14`,
  `Y_HOTEL = 0.42`, matching `hotel.js`'s rises translated by `(-5.20, +0.42, -13.00)`):
  - *Station Avenue (E–W, ~54 m)*: road `z = -5.5..+5.5`, walls `z = ±8.8`. Anchors the Old Hotel by the Station
    north (`x = -10..8`, `D_STREET` at `x = 4.0`, 2 stone steps, flanking palms, 3-panel amber canopy) so Vera
    exits south and turns east (`+x`) toward the perpendicular N–S elevated steel viaduct (`x = 62..71`, deck
    `y = 4.65..6.25`, animated 4-car lit commuter train). Warm amber stone facades stay north (breath-catch dark
    shutters at `x = 27.5`, narrow dark alley gap `x = 29..32` with lone glowing vending machine `VM-1` at
    `(30.5, 0.14, -10.6)`, NW-corner appliance shop with single-screen glowing static CRT TV at `x = 46.2` for
    `75-05`); invented cool cyan office blocks flank the south side (bridging `73-05-toward-the-tracks`).
  - *4-way signalised crossing (`x = 50.0..60.5`)*: 4 zebra crossings + mid-avenue zebra (`x = 24.0`), yellow
    tactile paving, corner guardrails, and toggleable RED/GREEN pedestrian signals with soft radial halo glow.
    Vera crosses the north zebra (`z = -7.2`) east on RED (`73-13`), cuts south across the east zebra (`x = 58.6`),
    and drops her RIGHT red heel in the SE kerb puddle at `(59.95, 0.02, 5.95)` (`73-15` / `75-01`).
  - *Viaduct Road confrontation (`z = 10..58`)*: riveted steel viaduct bays (`4.8 m` pitch) run along the east
    side (`x = 62.0`): twin cream vending machines `VM-2/3` (`z = 20.55, 21.80`) + narrow green shutter alcove
    (`z = 19.6..24.4`), **3** pale shutter bays (`z = 24.4..38.8`, matching `s74/73-two-small-figures` and the
    scripted 20 m separation; `s74/74` & `74-06` compress to 2), and 2 dark-striped awning bays (`z = 38.8..48.4`).
    West side (`x = 47.5`) holds the canonical teal-and-white striped awning shop (`z = 18..28.5`, `74-01`/`75-04`)
    and an **invented** recessed paved vacant lot (`x = 34..47.5, z = 28.5..48.0`, kept clear of lampposts) giving
    `V9`/`V10` real camera setback for the 20 m wide. Locked 180° axis at `x = 58.6` (Vera `z = 22.8`, Jack
    `z = 42.8`); cameras `V8`–`V11` stay west so Vera is always screen LEFT (bare right foot, red left heel) and
    Jack always RIGHT.
  - *South link to The Hive (`z = 48..96`)*: invented connecting closed garages (`z = 48..64`) carrying the red
    `8:52` clock sign (`z = 54`) lead straight to The Hive's 7-storey tower (`x = 31..48.5, z = 64..86`, lit back
    door `z = 76`, green dumpster north at `z = 72.2`, south-face Kaneko shuttered noodle shop with procedural
    vector `金子` kanji at `x = 40.5, z = 86`, and `KUROSE DEVELOPMENT` hoarding `x = 22..31, z = 86`) opposite the
    open dark steel viaduct pillars (`z = 58..96.4`), linking directly to `hive-service-road-plan.jpg` and `s70`.
  - *Jobs*: `stills` (12 set cameras `V1`–`V12` in `run`/RED and `coda`/GREEN = 24 frames), `plan` (top-down,
    north up, `x = -18..88, z = -26..96`), `block` (6 zoomed route stages `07-12`..`42-47`), `over` (3 brightened
    aerial district cutaways), and `shots` (8 staged cast verification frames with faceless scale mannequins).
    Shot 8, `s73-follow` (added 21 Dec 2026 for the user's follow shot of `nw_song_b7`): its own camera `F1`
    (`camDef`, 30 mm, 0.46 m up at `(1.2, -6.3)`, looking east down Station Ave), Vera running east at `(5.6, -7.0)`
    just past the hotel door. `node render.cjs shots R 8 'run.html?w=1280&h=720'` renders it
    (`takes/greybox-guides/run-follow-b7.jpg`); the old shots stay 0–7.
    Shots 9–22 (added 21 Dec 2026, the user: "i just meant review the rooms to the images"): the cameras of the run's
    takes, each with its own `camDef`: 9–16 are take A's T1–T8 (`nw_song_b6`–`b13`), 17 is T9 (the car, from the 45 s
    take), 18–22 are take B's B1–B5 (`b14`–`b18`: the car, VM-1, the chime corner, on red, the shoe). Rendered beside
    their boards in `takes/greybox-guides/run-take-a-check.jpg` and `run-take-b-check.jpg`. No geometry changed: the set
    already agreed with the boards; where boards disagree with each other (b6's railway along the street) it follows
    b9 and the take prompts say so.
    Two cameras moved the same day (the user: "you can change it if need be - if flaws?"): T5 (b10) stood too close
    to her head, and B5 (b18) was V6's camera looking north, with her coming toward it barefoot before the shoe; it now
    looks south along the SE kerb from the gutter, the shoe in front and her past it, as 73-15 does. Panels redone on
    both check sheets.
    Shots 23–34 (added 22 Dec 2026, the user: "Make sure the next batch is spatially correct with its prompting"): the
    cameras of the meeting's last two takes, `meet-M2-1`–`6` (`nw_song_b26`–`b27`) and `meet-M3-1`–`6` (`b28`–`b33`).
    The pair stand where take M1 left them (Vera `(58.6, 26.8)` facing south, Jack `0.75` m south of her facing north,
    `1.5` m after she shoves him), and every camera stays west of them. `node render.cjs shots R 23,24,…,34
    'run.html?w=1280&h=720'` renders them (`takes/greybox-guides/run-meet-M2.jpg`, `run-meet-M3.jpg`).
  - `run-sheets.py` builds `takes/greybox-guides/run-{plan,views,blocking,shots,over,audit}.jpg` (14 OK, 6 MINOR,
    3 DRIFT, 1 NOTE across 24 audited stills/sheet) plus 11 clean 1920×1080 single-camera guides
    (`run-V{1,2,3,6,7,8,9,10,12}-*.jpg` and `run-V5-crossing-{red,green}.jpg`). `run-plan.jpg` (1931×1691) is
    installed at `public/film/img/sets/vera-run-night/plan.jpg`.
  - *Interactive 3D viewer*: `run-view.html` (served with `node serve.cjs run-view.html 4174`) wraps `run.js`
    with `OrbitControls`, WASD/arrow/Q/E fly-through, north compass, aerial/top-down presets, instant cuts to
    `V1`–`V12`, **Play Run / 0–91 m route progress scrubber + Follow camera** (automatically dropping Vera's right
    red heel at the SE crossing while Jack walks north from The Hive), train position slider, `run`/`coda`/`plan`
    lighting modes, RED/GREEN signal & passing sedan toggles, block cutaway toggles, 6 blocking beat presets,
    3D route/Jack/180°/shoe-beacon guide overlay, camera arrows, and `Save PNG`.
- `hive.js` + `hive.html`: **The Hive — unified 3D building, Mara's death, carpark & escape**
  (`s15`–`s16`, `s67`–`s71`, and `s85`–`s92` / `nw_song_raid_01`–`35`). Rebuilt on 17 Dec 2026 so
  **Kaneko's noodle bar**, the **radio repairman's shop + main breaker switch**, the **open-lightwell
  passage where Mara dies** (`s71`), and the **under-viaduct east service road / carpark** (`s67`/`s70`)
  all share the **same continuous ground floor (1F)**, reconciling `hive-service-road-plan.jpg`,
  `hive-passages-roof.jpg`, `hive-section.jpg`, `hive-exterior-night.jpg`, `kaneko.js`, `run.js`,
  `thehiveescape/style-sheets/continuity.md`, and shipped `s15`–`s16`, `s67`–`s71`, and `s85`–`s92` stills
  into one continuous ~102 m 3D escape route (`x` = east, `y` = up, `z` = south, `FH = 2.80 m`, building
  depth `z = -18.0..0.0`):
  - *Shared 1F ground floor (`y = 0.0`)*: East Annex (`x = 1.4..8.45`) holds Kaneko's straight 3.42 m counter
    + 6 stools + alarm pipe + `金子` sign + NE indigo noren + storeroom (`x = 5.70..8.45`, matching `kaneko.js`),
    the **1F radio repairman's shop + rusty main breaker switch** (`x = 1.4..6.75, z = -10.4..-5.0`, door
    opening WEST directly onto the 1F central passage under the red `ラジオ` sign — matching `s16/186`,
    `s69/236`, `s71/238`, `s87/124`, and `hive-passages-roof.jpg`), an invented narrow **1F rear bypass
    corridor** (`x = 6.75..8.45`) behind the radio shop so Vera & Jack evade the 4 masked men's beams, the
    bolted back door (`x = 8.45, z = -11.6`), and the **1F back-door T-junction where Mara dies** beneath the
    open rainy lightwell (`x = -1.4..1.4`, with split cloth bag, rice balls & soaking sketchbook pages).
    Opposite west (`x = -12.0..-1.4`): 1F old woman's sumo room, 1F family dining flat / father w/ bat, and
    1F curtained dentist's chair (`s16/249`) right beside the main concrete stairwell (`z = -18.0..-14.0`,
    *"stairs by the dentist"*).
  - *Upper storeys (2F–4F + 7F crown)*: outer north/west perimeter walls and stairwell flights are sliced per
    floor so 1F roof-off views cleanly expose the carpark. Because `s16`/`s69`/`s71` place the neighbours on
    1F while `s90` visits them after `s89`'s stair climb, canonical 1F doorways stay live for `s16`/`s69`/`s71`
    and the `s90` sweep traverses matching upper rooms directly above: 2F West Tower (`N→S`: old woman →
    candlelit kitchen → dentist → invented *west interior wooden stair* `x = -13.6..-12.0`, 2F→3F) + quiet
    tenant flats on 2F East Annex; 3F (`S→N`: violin → wardrobe → barber → wet laundry → shrine hatch → wet
    **plank at `z = -10.8` directly above Mara's 1F death spot** → pipe gallery w/ low lantern → exit room
    w/ shuttered east window at `z = -6.0`); 4F East Annex roof (`y = 8.4 m`, water tanks, laundry poles,
    pigeon cage) and 7-storey West Tower crown (`y = 19.6 m`). Note: `hive-section.jpg` (an AI concept sheet
    that duplicated the radio shop at 1F/5F, added an extra 2F breaker box, and drew 4 East Annex storeys) is
    superseded here by the actual film stills (3 interior East Annex floors + 4F roof deck).
  - *East service road & under-viaduct carpark (`s67`/`s70`)*: road `x = 8.45..14.8`, under-viaduct painted
    carpark bays `x = 14.8..24.8`. Going S→N from `z = 0`: hero iron fire ladder (`x = 8.8, z = -6.0`,
    dropping straight onto the same service road 5.6 m south of Mara's door), bolted back door (`z = -11.6`,
    warm bulb), green dumpster NORTH of door (`z = -15.4..-13.6`, shelter on door/south side), 10 m halfway
    stop (`z = -21.6`), closed garage shutters (`z = -46..-18`), glowing red `8:52` clock sign + south-facing
    blade (`z = -39.5`), grey sedan **20 m north of door** (`x = 13.2, z = -31.6`, nose angled WSW toward
    Hive wall, open **rear-left** door swung outward south, bowing driver, sodium lamp overhead), shooter +
    dual muzzle flashes between viaduct pillars (`x = 17.3, z = -21.0`), and lit security booth far north
    (`z = -48.8`). Viaduct deck `y = 8.6..10.2 m` (raised vs `run.js`'s `4.65..6.25 m` to match
    `hive-section.jpg` & `s67`/`s70` pillar height), with 4-car lit commuter train (hidden/passed in `s92`
    re-lit), 4F west catwalk (`s91/134`), and caged pillar ladder (`s92/135`).
  - *Jobs*: `plan` (`0` = north-up 1F + full carpark master plan; `1`–`4` = zoomed 1F/2F/3F/4F floor slices;
    `5` = north-facing vertical cross-section clipped at `z <= -9.6` exposing Mara's 1F spot directly under
    the 3F plank, back door, `8:52` sign & commuter train end-face; the `z = -6.0` exit ladder is clipped out),
    `stills` (24 empty-set frames: `H1`–`H12` active/blackout & lit/alarm, `H12` re-lit with train passed),
    `block` (6 zoomed top-down north-up stages: `s70` carpark, `s71` Mara dies, `s85`–`s88` 1F bypass, 2F, 3F,
    `s91`–`s92` exit), `over` (3 cutaways: 1F roof-off SW + carpark, SE blackout ladder/train, SE `s92` re-lit
    with south facade on), and `shots` (8 staged verification frames with faceless scale mannequins).
  - `hive-sheets.py` builds `takes/greybox-guides/hive-{plan,floors,views,blocking,shots,over,audit}.jpg`
    (11 OK, 6 MINOR, 5 DRIFT, 2 NOTE across 24 audited stills/sheets covering `s16`, `s67`, `s69`–`s71`,
    `s85`–`s92` & `thehiveescape/`) plus 11 clean 1920×1080 single-camera guides (`hive-H{1,2,3,4,5,6,7,9,10,12}-*.jpg`).
    The unified 2-panel `hive-plan.jpg` (1958×1638: 1F + carpark plan left, clipped cross-section right) is
    installed at `public/film/img/sets/hive-escape-night/plan.jpg`.
  - *Interactive 3D viewer*: `hive-view.html` (served with `node serve.cjs hive-view.html 4175`) wraps `hive.js`
    with `OrbitControls`, WASD/arrow/Q/E fly-through, north compass, **4-scene mode switcher** (`s85–92 Esc`,
    `s70 Carpark`, `s71 Mara`, `s69 Walk`), 1F+carpark / ladder+train / re-lit presets, instant cuts to
    `H1`–`H12`, **Play / 0–100% escape scrubber + Follow camera** (auto shutter drop, 1F blackout, passing
    train & `s92` re-lit aftermath), floor-slice isolation (All/1F/2F/3F/Roof), `alarm`/`blackout`/`relit`/`plan`
    lighting modes, south-facade/crown/viaduct/shutter toggles, 6 key beat presets, 3D red escape / cyan
    Mara / amber pursuit ribbons, camera arrows, and `Save PNG`.
- `s5.js` + `s5.html` + `s5-view.html` + `s5-sheets.py`: **Kanda Police Station — 1F Front Counter Reception**
  (`nw_s5`, exterior `nw_s93`–`s94`, built 18 Dec 2026). `8.80 × 6.40 m`, `H = 2.86 m`, north-up (`-z`).
  Green-teal linoleum lobby west with wooden bench & drip puddle, north double sliding frosted-glass doors
  (recessed canopy, 4 concrete steps & glowing red police globe lamp), 5-bay glazed partition along `x = 0`
  (crime-watch/wanted posters, open hatch under `10:39` clock, switchable `MARA VOSS` intake monitor + beige
  fax), behind-counter officer desk & filing east (blinds toward unbuilt detectives' room), and south doorway
  up to 2F `s6`. Cameras `R1`–`R8`, 5 blocking presets, `s5-{plan,views,over}.jpg` (`s5-plan.jpg` copied to
  `public/film/img/sets/police-reception-night/plan.jpg`). Viewer: `node serve.cjs s5-view.html 4177`.
- `vera.js` + `vera.html` + `vera-view.html` + `vera-sheets.py`: **Vera's Full Apartment (3F, Unit 302) &
  4-Storey Showa Block** (`nw_s3`–`s4`, `nw_s36`, `nw_s52`–`s53`, `nw_s65`, `nw_s65_b`,
  `nw_song_bad-guy_48`–`55`, `nw_s76_maras_message`, `nw_s78`–`s79`, rebuilt to v2 on 18 Dec 2026; `968`
  meshes). Preserves the exact `world.js` 3F footprint (`4.40 × 6.40 m` clear, `28.2 m²`, `H = 2.48 m`,
  north-up `-z`, mounted at `(-10.80, 5.80, -52.80)` with `extGrp` hidden in `world.js`). Six zones: north
  laundry balcony (`0.85 m` deep, wet shirt/towel, AC condenser, `s3/32`), main living/sleeping room (north
  sliding frosted/clear rain glass, NW louvered sideboard + tripod lamp + `MC-60` answering machine + blinking
  red LED + `金子` noodle-shop family photo + pale-blue umbrella stand dry `s4`–`s65` / empty `s76`–`s79`, west
  convertible quilted sofa-bed (single 1K room, no separate bedroom: folds to `0.86 m` in `s4`/day or pulls out
  to `1.24 m` via `bedOut` / `Sofa-Bed Out` in `s36`/`s65`/`s76`, with tucked west zabuton) & tall pale-oak 2-door wardrobe w/ dusty `TOKYO` box & chair `s65/487`, slatted chabudai
  table w/ 2 mugs / `s79` notebook & letter, NE CRT TV `weather`/`news`/`static`/`off` + olive teak armchair +
  freestanding cheval dressing mirror `s65/232`, `s65/489` tabletop window mirror), sunken slate-tile genkan
  entry vestibule (shoes, `s76` single red kitten heel, inward-swinging east steel door `302`, toggleable
  `502` per `s52/541` drift), SE white-tile bathroom (L/R fixed per `s53/219`: looking south, Vera kneels
  left/east, Jack sits on toilet right/west, tub + frosted window/transom south, gooseneck bare bulb sconce
  west, foreground tiled washbasin ledge east holding Vera's wet phone `s53/466`/`539`, pink-water enamel
  basin center, hinged north wood door), SW compact kitchenette (top-load washer, cream 2-door mini-fridge,
  stainless sink/2-burner hob, rice cooker, kettle, microwave, lit amber 3F south window w/ drapes), and east
  open-air 3F walkway (`1.25 m` wide, coir mat + `s78` squared envelope, PS doors, electric meter, high
  frosted window, fluorescent bulkheads, rusty railing & south half-parapet). Standalone `extGrp` builds the
  full 4-storey Showa concrete block (1F/2F/4F + roof tank/antenna), west black steel dog-leg switchback
  stairs, stacked east walkways & corrugated tin rain canopies, offset silver downspout, 3 parked bicycles,
  wet street, utility poles & draped wires, taller flanking 5F beige blocks, low NE houses, elevated E–W Chuo
  viaduct + catenary trusses + lit 4-car train, opposite banded apartment block + green streetlamp, and rain.
  **Her own front door is the END door of the walkway, with the brown mat** (the user, 22 Dec 2026); this model still has it
  on the side wall, so for a shot at her door use `sets/vera-apartment-night/walkway-end-door.jpg` instead.
  Cameras `V1`–`V12`, 11 blocking presets (`Empty` + 10 story beats), `dusk`/`night`/`dawn`/`plan`/`ext`
  lighting, 6 sheets `vera-{plan,views,shots,blocking,over,audit}.jpg` (`vera-plan.jpg` copied to
  `public/film/img/sets/vera-apartment-day/plan.jpg`). Viewer: `node serve.cjs vera-view.html 4178` (linked
  with `world-view.html`, `boso-view.html`, `inn-view.html`, and `kaneko-new-view.html`).
- `kaneko-new.js` + `kaneko-new.html` + `kaneko-new-view.html` + `kaneko-new-sheets.py`: **Kaneko's New Noodle
  Bar (Brick Railway Arch)** (`nw_s100` & alternate `final_scene_new`, built 18 Dec 2026; `566` meshes, `7`
  `PointLight`s). `5.60 × 5.20 m` clear (`29.1 m²`, `H = 3.15 m`), north-up (`-z`), east-facing (`+x`).
  Mounted in Tokyo `world.js` under the N–S Yamanote viaduct (*gado-shita* bay `z = -54`) at `(67.00, 0.14,
  -49.00)` with `extGrp` hidden (`446` kept / `121` pruned). Features the 25-voussoir segmental red-brick arch,
  procedural vector-stroke `金子` + noodle-bowl wooden sign, corrugated-metal kitchen galley w/ rear shutter,
  steaming stockpots & silver Showa boombox, walnut counter w/ stools `S1`–`S5` + spare `S6`, east sliding
  doorway (open north panel w/ 3-panel navy split noren; closed south frosted glass w/ taped menu), high
  doorway shelf w/ CRT TV (Kurose/Ishida news) & exhaust fan, twin outer chochin lanterns, and standalone
  3-bay rainy viaduct arcade (`extGrp`). Supports both shipped `s100` and alternate `final_scene_new` endings;
  documents continuity drifts (`100-01`/`100-05` TV & noren). Cameras `N1`–`N10`, 8 blocking presets,
  6 sheets `kaneko-new-{plan,views,shots,blocking,over,audit}.jpg` (`kaneko-new-plan.jpg` copied to
  `public/film/img/sets/kaneko-new-night/plan.jpg`). Viewer: `node serve.cjs kaneko-new-view.html 4177`.
- `inn.js` + `inn.html` + `inn-view.html` + `inn-sheets.py`: **The Roadside Inn — Standalone Flagship Set**
  (`s30`–`s49` incl. `nw_cut_inn-raid_01`–`37`, built 18 Dec 2026; `686` meshes, `8` `PointLight`s). Dedicated
  high-detail companion to the embedded inn in `boso.js`, locked to `public/film/img/roadside/style-sheets/
  continuity.md` and `loc-*.jpg` (main 2-storey block `10.8 × 9.6 m`, `H1 = 2.75 m`, `H2 = 2.55 m`; rear 1F
  kitchen ext `6.8 × 3.2 m` to `z = +8.0 m` w/ shallow sloping tin roof & gutter; true north `-z`). Includes
  pitched gabled front porch, west lean-to shed, individual-bulb half-dead pole sign (NE/left, left column
  dead, right lit), cold-cyan vending machine + bin (W/right), wet gravel lot w/ 4 black raid sedans + Jack's
  sedan (dim right headlight), 1F lobby (counter, toggleable intact/shattered keyring cabinet, drink cooler,
  pink rotary payphone w/ ring glow, baseball CRT that stays ON in blackout, steep stairs, genkan + slippers),
  1F corridor (pantry door E/left, open stainless kitchen w/ 6 hanging pans & spilled-pan toggle W/right,
  bolted-open back door), 2F Jack's room (corkboard w/ 12 pinned receipts `34-01`, chabudai lamp, futon, north
  window), 2F corridor w/ toggleable intact/bullet-riddled shoji wall (W), 2F bath (hinoki tub, wood stool,
  pale-blue bucket, high swollen frosted window toggle), muddy fenced back yard (cold-blue yard lamp, crooked
  pale pickup w/ open wooden-slat stake sides & cracked windscreen toggle, intact/smashed X-braced farm gate),
  3D escape & raid ribbons, and 8 masked SMG gunmen (Mrs. Noda in teal shirt + beige apron per 23 Oct lock).
  Cameras `I1`–`I12`, 10 blocking presets, 4 lighting modes (`night`/`storm`/`blackout`/`dawn`), 6 sheets
  `inn-{plan,views,shots,blocking,over,audit}.jpg` (`inn-plan.jpg` replaces the canonical
  `public/film/img/sets/inn-lobby-night/plan.jpg`). Viewer: `node serve.cjs inn-view.html 4179`.
- `kurose.js` + `kurose.html` + `kurose-view.html` + `kurose-sheets.py`: **Kurose Development — 40F
  Chairman's Office Penthouse** (`nw_s51` dawn & `nw_s83` day, built 18 Dec 2026). `11.00 × 8.80 m`,
  `H = 3.40 m`, north-up (`-z`). Full-height dark-mullion glass curtain walls on east, south (misty Tokyo
  Tower silhouette due south, `s83/113`) and west; solid dark-walnut north wall with double entry doors at
  `x = +2.20 m` (so Vera passes the scale model exiting) and credenza + ink-wash art west; SW-centre
  dark-walnut executive desk with subtle glass overlay, cast-iron tetsubin teapot, teacup, intercom phone,
  and toggleable cash envelope (Kurose west facing east, Vera east facing west; note `s83/317` has continuity
  drift to a glass desk with reversed sides); SE cantilevered taupe stone plinth + clear glass vitrine
  holding the redevelopment model (3 white towers, blue fountain, lawns, tiny figures, removable miniature
  Hive); `s51` brushed-silver tray side table; and SE white orchid. Cameras `K1`–`K8`, 8 blocking presets,
  `day`/`dawn`/`night`/`plan` lighting, `kurose-{plan,views,over}.jpg` (`kurose-plan.jpg` copied to
  `public/film/img/sets/kurose-office-day/plan.jpg`). Updated 18 Dec 2026 w/ denser misty Tokyo skyline +
  aviation beacons, north-wall cove wash, desk pen tray/wastebasket, brighter bounce, and unified nav links.
  Viewer: `node serve.cjs kurose-view.html 4181`.
- `_gb.js` + `set-view.js` + `suite-sheets.py`: shared per-set Three.js 0.187.0 helper kit (instantiates fresh state per module for `world-three-shim.js` compatibility), unified interactive OrbitControls viewer with a 24-viewer quick-switcher dropdown, and universal production-sheet assembler (6 sheets for flagship sets, 4 sheets for companion sets).
- **9 remaining film sets (added 18 Dec 2026, all mounted live in Tokyo `world.js` v5):**
  - `ishida.{js,html}` + `ishida-view.html`: **Kanda Police 3F Detectives' Room** (`s7`, `s80`, `s96`, `11.40 × 10.60 m`, `346` meshes, `D1`–`D10`, 6 blocks) mounted atop `s6` (2F) at `(-48.00, 5.80, 82.00)`. 6 sheets `ishida-{plan,views,shots,blocking,over,audit}.jpg`.
  - `bridge-car.{js,html}` + `bridge-car-view.html`: **Ishida's Car — Under the Expressway** (`nw_s61` / `jack_ishida_new/`, `228` meshes, `C1`–`C10`, 5 blocks) at `(74.20, 0.14, -68.00)`. RHD bottle-green saloon, red 180° windscreen lock (zero back-seat shots), rainwater roof run-off. 6 sheets `bridge-car-*.jpg`.
  - `yakitori.{js,html}` + `yakitori-view.html`: **Yakitori Stall Under the Tracks** (`nw_s23` meal w/ Jack & Ishida, `283` meshes, `Y1`–`Y8`, 4 blocks) in Yamanote bay `z = -84` at `(67.00, 0.14, -79.00)`. 8 red *chochin* lanterns, red X-leg table, charcoal *shichirin* grill, passing Chuo train. 6 sheets `yakitori-*.jpg`.
  - `mara.{js,html}` + `mara-view.html`: **Mara's Apartment** (`nw_s14`, `86` meshes, `M1`–`M6`, 4 blocks) on 2F podium `(-19.20, 3.00, -37.50)`. 4 sheets `mara-{plan,views,over,audit}.jpg`.
  - `ueno.{js,html}` + `ueno-view.html`: **Kato Rental Lockers #114 & Ueno Arches** (`nw_s63`/`s63a`, `119` meshes, `U1`–`U6`, 4 blocks) in Yamanote bay `z = -104` at `(67.00, 0.14, -99.00)`. 4 sheets `ueno-*.jpg`.
  - `rooftop.{js,html}` + `rooftop-view.html`: **Jack's Building Rooftop** (`nw_s98`, `164` meshes, `RT1`–`RT6`, 4 blocks) directly atop `office.js` at `(18.00, 6.65, -57.50)`. 4 sheets `rooftop-*.jpg`.
  - `service.{js,html}` + `service-view.html`: **Mara's Memorial Service Room & Rain Lane** (`s97a` / `service_new/`, `141` meshes, `SV1`–`SV6`, 5 blocks) at `(29.00, 0.14, 96.00)`. 4 sheets `service-*.jpg`.
  - `noodle-arch.{js,html}` + `noodle-arch-view.html`: **All-Night Noodle Counter** (`nw_s22`, `93` meshes, `A1`–`A6`, 2 blocks) in Yamanote bay `z = -94` at `(67.00, 0.14, -89.00)`. 4 sheets `noodle-arch-*.jpg`.
  - `breakfast.{js,html}` + `breakfast-view.html`: **Tiny Breakfast Counter** (`nw_s25a`, `92` meshes, `BF1`–`BF4`, 2 blocks) at `(47.20, 0.14, -36.00)`. 4 sheets `breakfast-*.jpg`.
- **3 additional continuity & cutscene sets (added 18 Dec 2026, all mounted live in Tokyo `world.js` v5):**
  - `pachinko.{js,html}` + `pachinko-view.html`: **Pachinko Parlour & AC-Unit Back Alley** (`nw_s63a` "Not another day", `611` meshes, `P1`–`P6`, 6 blocks) mounted in Yamanote bay `z = -114` at `(67.00, 0.14, -109.00)` immediately north of `ueno.js`. E–W brick barrel vault (`22` glowing cabinets, toppers, red stools, ball buckets, seated salarymen, west grey fire door + green EXIT sign) → `8.40 m` dripping AC-unit alley (2 shrugging trenchcoat men + stopped black sedan) → exterior wet Ueno arch street (waiting black sedan & glowing vending machine w/ `SHIOHAMA` cassette). 4 sheets `pachinko-{plan,views,over,audit}.jpg` (4-pair audit).
  - `hive-walk.{js,html}` + `hive-walk-view.html`: **Jack's Cutscene Walk to Kaneko's** (`nw_m18` "after the last train", `6.00 × 26.00 m`, `149` meshes, `W1`–`W6`, 6 blocks) at `(15.50, 0.14, 95.00)` linking `office.js` (`m18/01`) into `kaneko.js` (`m18/06`): enclosed concrete stairwell (`m18/02`), Chuo elevated girder overpass w/ orange-striped train & konbini (`m18/03`), white-tiled pedestrian underpass (`m18/04`), shuttered covered arcade w/ corrugated skylight & HVAC duct (`m18/05`), and Kaneko's half-raised shutter w/ faded 4-panel indigo *noren* (`m18/06`). 4 sheets `hive-walk-*.jpg` (5-pair audit).
  - `kurose-street.{js,html}` + `kurose-street-view.html`: **Black Glass Avenue — Jack & Kurose** (`nw_s77a` "The black glass", `9.90 × 23.00 m` core, `332` meshes, `KS1`–`KS6`, 4 blocks) mounted flush on Kanda Ave at `(-29.00, 0.00, -89.00)` west of Kurose 40F HQ. Pre-dawn steel-blue financial avenue w/ vertical LED column poles, shuttered bank facades (standalone), crimson taillight reflections, and Kurose's long black chauffeur sedan (tan-leather cabin matching `s94`, openable rear window w/ hand & gold watch on sill). 4 sheets `kurose-street-*.jpg` (4-pair audit).
- `world.js` + `world-three-shim.js` + `world.html`: **Unified 3D Tokyo World Map — all 25 grey-box sets in
  one scene** (built 17 Dec 2026, v5 updated 18 Dec 2026). Uses an import-map proxy (`world-three-shim.js`)
  to load all 25 standalone set modules directly into **one** Three.js `Scene` and a single
  WebGL context (`169` native `PointLight`s pooled into `36` fixed zero-recompile slots with emissive
  night windows and `+17%` boosted night fill). All 25 sets preserve true compass **north (`-z`, zero rotation)**:
  - *Exact 1:1 stitched seams (solid boxes on plan)*: `lane ↔ bar` (Okada's bar door at `x = -48.9, z = -50.1`
    at the **north** end of scene 1's backstreet; `s1` black sedan at the **south** mouth `[-48, 0, -2]`
    facing north); `hotel ↔ run` (`D_STREET` at exact `(-5.20, +0.42, -13.00)`); `kaneko ⊂ hive` (full
    `kaneko.js` seated inside The Hive's 1F SE corner at exact `(+3.60, 0, 0)` local to `hive.js`, replacing
    `hive.js`'s simplified Kaneko interior & closed shutter); `s5 ↔ s6` (Kanda Police 1F reception directly
    beneath 2F interview room, north foyer doors aligned at `x = -48.0, z = 74.0` under the glowing red globe
    lamp, with Kurose's waiting `s93`/`s94` black sedan at the Precinct Ave kerb); and `run ↔ hive`
    (continuous N–S viaduct west edge flush at `x = 62.0`, with a smooth `36 m` 9-segment cosine-eased grade
    ramp at `z = 42..78` bridging `run.js`'s `y = 4.65..6.25 m` deck up to `hive.js`'s `y = 8.60..10.20 m`
    deck).
  - *Compressed Kanda/Tokyo district anchors (dashed boxes & arcs)*: `vera` (3F, `y = 5.80 m`, narrow 4-storey
    Showa block flanked by infill directly south of the E–W Chuo viaduct); `office` (2F, `y = 3.70 m`, pressed
    against the E–W Chuo viaduct at `z = -71..-62` so its rail sits at `3.70 + 0.95 = 4.65 m`); `kurose`
    (40F penthouse, compressed `y = 26.00 m`, mounted at `(30.00, 26.00, -88.00)` atop the sleek `12 × 10 m`
    glass curtain-wall `KUROSE DEVELOPMENT HQ` highrise north of the Chuo viaduct with toggleable helipad
    crown and aviation beacons, overlooking Kanda & The Hive due south); `s5`/`s6` (Kanda Police Station,
    relocated `dz = +52.0 m` far SW to `x = -56..-40, z = 74..91` facing north onto Precinct Ave — `s5` at
    `(-45.80, 0.14, 77.20)`, `s6` at `(-48.00, 3.20, 82.00)` — while the vacated block across from `s1` lane
    is now filled with ordinary dark/warm Showa commercial buildings blocking sightlines so Mara runs north
    to Okada's Bar instead of seeing a precinct); and `toto` (5F NW corner, `y = 14.00 m`, atop a 4-storey
    `東都新聞` Toto Shimbun podium overlooking Kanda Ave).
  - *Unified infrastructure*: continuous wet asphalt, sidewalks, Kanda Ave + Station Ave + Precinct Ave
    (`z = 58..68`) crossings, Kanda Station elevated platform canopy, E–W Chuo + N–S Yamanote elevated
    viaduct with 3 animated commuter trains, toggleable upper building crowns/shells & low-profile Tokyo
    filler blocks, and 3D story route ribbons (Vera's ~91 m run, The Hive ~102 m escape, Mara's ambush walk,
    Sakai's lane walk).
  - *Jobs & sheets*: `plan` (`0`), `over` (`0–3`), `places` (`0–12`), `links` (`0–8`). `world-sheets.py`
    builds `takes/greybox-guides/world-{plan,over,places,links}.jpg` (v5, 22 sets, 152 native PointLights pooled into 36 live slots, incl. `ishida` 3F above `s6`, `rooftop` above `office`, 4 Yamanote *gado-shita* bays `z = -54/-84/-94/-104`, `bridge-car`, `mara`, `service`, `breakfast`, and `kaneko-new` at
    `(67.00, 0.14, -49.00)` under Yamanote bay `z = -54` w/ amber dashed link from old Kaneko's, plus Vera v2).
  - *Interactive 3D viewer*: `world-view.html` (served with `node serve.cjs world-view.html 4176`) adds a
    progress-bar loader, `OrbitControls` + WASD/arrow/Q/E fly-through, north compass, overview presets, smooth
    fly-to buttons & clickable projected 3D pin labels for all 22 places, dynamic world-transformed inside-set
    cameras, 8 seam & sightline close-ups (including `s1 View S` and `Kurose 40F`), `Night Rain`/`Overcast Day`/
    `Plan Bright` lighting, cutaway/shell/city/route/rain/pin/train toggles, Hive floor-slice (`1F`/`2F`/`3F`/
    `Roof`/`All`) & scene (`s70`/`s71`/`escape`) controls, Police floor toggle (`Split`/`1F s5 Only`/
    `2F s6 Capped`), per-set visibility checkboxes, standalone viewer shortcuts, `Boso Coast ↗` and
    `Roadside Inn ↗` links, and `Save PNG`.
- `boso.js` + `boso.html`: **Unified 3D Boso Coast Map — ALL Boso Peninsula locations in one scene**
  (`nw_s28`–`s35`, `nw_s37`–`s50` incl. `nw_cut_inn-raid_01`–`37`, excl. `nw_s36` Tokyo crosscut, plus `nw_s59`
  empty-house cutaway). Companion map to Tokyo's `world.js` (added 18 Dec 2026; standalone Three.js scene,
  `707` meshes, 1 hemisphere + 1 directional + 9 point lights, no shim). True compass north (`-z`), Pacific
  Ocean east (`+x`), arranged east-to-west along Jack's journey back inland toward Tokyo:
  - *Fishing Town & Sea Wall (`s28`, `x = +38..+72`)*: Pacific Ocean with animated waves, coastal road & parapet,
    L-shaped concrete quay terrace (Jack's silver-grey saloon broadside facing east at crest), 11 wide weathered
    concrete steps descending south to the lower slipway flanked by 4 hauled-up white-and-blue fishing boats with
    tarps and nets, wet coastal rocks, 5 salt-scoured 1-storey timber houses west, and 1 low fisherman shed east
    (matching `s28/203` & `s28/uncut-716`).
  - *Mrs. Sakai's House (`s29`, `s59`, `x = +42.0..+50.0, z = -4.2..+3.4`, H 2.65 m)*: NE genkan, west kitchenette,
    and 6-tatami main room (looking south per `s29/204`: wide lace-curtain window east/left across lane from shed,
    central patchwork kotatsu + teapot/cup, muted grey CRT TV against south wall, black-and-gold lacquer *butsudan*
    altar with gilded inner niche, portrait & Ueno locker No. 114 receipts drawer in SW/right corner; `s59` stage
    swaps in the tipped teacup and ringing beige landline phone with blinking red LED).
  - *Country Highway & Black Fields (`s30`, `s50`, `z = -22..-15`)*: rain-slicked 2-lane road (Japan LHT: westbound
    south lane `z = -16.8`) through bundled dark rice paddies with wooden utility poles, sagging wires, perimeter
    trees, and a dashed grey divider marking the compressed multi-kilometre inland drive; `s30` stage shows Jack's
    saloon with one dim headlight approaching the half-dead pole sign on his left.
  - *Roadside Inn, Lot & Back Yard (`s31`–`s49`, `x = -39.4..-28.6, z = -2.0..+7.6`)*: locked to
    `public/film/img/roadside/style-sheets/continuity.md` and `loc-*.jpg`. Main 2-storey weathered wood block
    (`10.8 × 9.6 m`, `H1 = 2.75 m`, `H2 = 2.55 m`, stairwell cutout `x = -32.8..-31.4, z = 1.6..4.6`) plus rear
    1F kitchen extension (`6.8 × 3.2 m` to `z = +10.8 m`) with shallow sloping corrugated-tin roof & gutter
    (`z = 11.44 m`). Wet gravel front lot (`x = -48..-20`) with single-pole half-dead vertical box sign at the
    NE/east lot edge (`x = -22.2, z = -14.2`, screen-left looking south; procedural strokes, no legible signage),
    unbranded cool white/blue vending machine immediately W/right of the centered sliding-glass entrance, 4 black
    sedans + Jack's silver sedan (west), and 8 faceless masked SMG gunmen. 1F lobby puts reception counter, keyring
    case & drink cooler E/left, pink rotary payphone & baseball CRT W/right (stays lit in `blackout`), steep stairs
    center-back, and west parlour; 1F dark-plank corridor has pantry door E/left (Nodas hide inside), open stainless
    kitchen W/right, and bolted back door onto the wooden porch step (`s37`). 2F has Jack's NW front room (north
    window over lot), spare rooms, corridor with dark doors E/left and shoji wall W/right (toggleable gunshot-riddled
    texture), and cream-tiled 2F bathroom at the south end with deep square wooden tub and high swollen frosted
    window directly above the 1F sloping tin roof (`s42`–`s43`). Fenced muddy back yard holds the cold-blue yard
    lamp, crooked pale mud-spattered pickup with wooden-slat bed, toggleable intact/smashed double slatted farm
    gate (`x = -40.8..-36.2, z = 23.8`), and rutted farm track looping south and west (`x = -59`) back to the
    highway. Story ribbons trace Jack's drive (amber), `s39`–`s49` raid escape (red), raid entry (cyan), and dashed
    pink Tokyo phone links north. Continuity drifts vs older shipped stills (`s33/206` 1F bath, `s32/32-00` flipped
    lobby L/R, `s31/31-00` left vending machine, `s37`/`s49` dark pickup, `nw_s39` 5 vs 8 masked men, tiled vs tin
    2F roof in `loc-back-yard.jpg`) are noted directly on `boso-plan.jpg`.
  - *Jobs & sheets*: `plan` (`0` master, `1` inn 1F, `2` inn 2F, `3` sakai/town), `over` (`0–3`), `places`
    (`0–7`), `links` (`0–7`, film-matched `B1`–`B8`), plus 7 story stages (`s28-29`, `s30`, `s32-37`, `s38-42`,
    `s43-46`, `s47-49`, `s59`) and 4 lighting modes (`night`, `day`, `blackout`, `plan`). `boso-sheets.py` builds
    `takes/greybox-guides/boso-{plan,inn-plan,sakai-plan,over,places,links}.jpg`; `boso-sakai-plan.jpg` is
    copied to `public/film/img/sets/sakai-house-day/plan.jpg` (while `public/film/img/sets/inn-lobby-night/plan.jpg`
    is now supplied by the standalone flagship `inn-plan.jpg`). Updated 18 Dec 2026 w/ open stake-side pickup
    rails + mud sills, brighter night lighting, and `Roadside Inn ↗` / `Kaneko's New ↗` links.
  - *Interactive 3D viewer*: `boso-view.html` (served with `node serve.cjs boso-view.html 4180`) provides
    `OrbitControls` + WASD/arrow/Q/E fly-through, north compass, overview presets, smooth fly-to buttons &
    clickable 3D pin labels for all 8 places, 7 story-stage blocking presets, film-matched cameras `B1`–`B8`,
    inn floor selector (`1F`/`2F`/`Both`, hiding 2F figures in 1F-only cutaway while keeping 1F grounded under 2F),
    `Night`/`Day`/`Blackout`/`Plan` lighting, roof/route/rain/pin toggles, a `Tokyo Map ↗` link to
    `world-view.html`, and `Save PNG`.
- `s6.js` + `s6.html`: **scene 6, the interview room** (b118–b185, 205.21 s). Rebuilt on 16 Dec 2026 from the
  film's own pictures (the user: "improve my version of scene 6 - a 3d map has been made but not very good"):
  - *The room*, measured from the film's wide (b118: its camera 4.8 m from the window wall on the centre line,
    1.12 m up, a 23.6 mm lens): 3.0 m wide (east-west), 5.0 m deep, 2.4 m high; pale grey-green stained walls, a
    black skirting, a dark floor, ceiling tiles with one fluorescent fitting and a vent. ONE window, centred in the
    north wall (1.0 x 1.05 m), frosted, rain running down it, the box of tissues on its sill; a pilaster in the
    north-west corner. The grey table (1.38 x 0.72 m) lies east-west; Vera sits at its west end (screen LEFT in
    the wides, which look north), Ishida at its east end (screen RIGHT); her pale-blue umbrella leans on her chair.
    The door is in the south wall, west of centre, and opens OUT into a lit corridor.
  - *The line*: the two face each other along z = -0.6 and every camera stays south of it. So the window shows,
    if at all, at Vera's RIGHT and at Ishida's LEFT. Ten of the film's 35 shots break that (`s6-audit.jpg`).
  - *Hands on their props*: a two-bone arm solver (`reach()`) puts each hand on what it holds, and every prop
    has a path on the scene's clock (`cupAt`, `formAt`, `photoAt`, `cardAt`, `tissueAt`): he sets the cup down
    from the near side and sits (b119); he slides the form and the pen across, she writes with her right hand
    (b127-b129); the pen stops (b137) and she pushes the form back; her wallet, the photo held up and passed
    across, squared to the form's corner (b141-b145); her right fist crushes the cup and the tea spreads (b167);
    his tissue (b168-b173); his card across the wet table, she takes it, stands, takes the umbrella and goes out by
    the door, which closes behind her (b179); half out of his chair he wipes the tea away, then the photo goes into
    his inside pocket (b184-b185). `GB.probe(f)` gives the hands' and props' places at frame f and how far each
    hand falls short (0 everywhere). Figures have no noses or eyes: the face is the skin side of the head.
  - *Jobs*: `anim` (the animatic, below), `coverage` (frame i = the camera of shot segment i, 36 with b179's two),
    `stills` (V1-V8, the empty room from eight set cameras), `plan` (frame 0 the room, `?w=1400&h=1620`;
    frame 1 the table and the cameras round it, `?w=1400&h=860`), `block` (the six moves, top-down, each with
    its own window), `over` (a doll's house: ceiling, south and west walls and door taken away; frame 1 empty).
    Each frame writes its labels', cameras' and paths' pixel positions beside it as JSON (`GB.meta()`).
  - `s6-sheets.py` draws, from those renders, `takes/greybox-guides/s6-plan.jpg` (the plan: labels, the set
    cameras, the line, the door's swing, sizes, and the table with the film's 18 camera setups and the beats
    each one films), `s6-views.jpg` (V1-V8 and the overview), `s6-coverage.jpg` (every shot's camera),
    `s6-blocking.jpg` (the six moves, and where every prop is, beat by beat, for continuity across takes) and
    `s6-audit.jpg` (each of the film's 35 shots beside the model's camera for it: 24 fit, 1 small slip, and 10
    break the line: five singles of Ishida have the window on his right, five of Vera have it straight behind
    her head; each says which camera to remake it from).
- `s6/nw_s6.json`: the scene's **shot table, lines, captions and sound**, written from the
  Festival Cut by `npx vite-node scripts/festival/animatic-track.ts nw_s6 scripts/festival/greybox/s6 --wav`.
  That script is the single source for the scene-6 animatic's clock: which shot covers which
  frames, where the 41 voice lines and 56 captions fall (the film's own lines, cues and timings),
  and where the sfx and the ambience fall. Re-run it after any retime, re-voice or re-cut of the
  scene; the script's keyframe times in `s6.js` (blocking) are tied to this cut's frames.
- `s6/nw_s6-track.wav` (not kept in Git: `s6/*.wav` is ignored): the scene's sound mixed with
  ffmpeg at the cut's own clip times, gains and fades, from the Festival Cut's `audioClips`
  (voices level-matched, `loop-police-station.mp3` ambience across the whole scene,
  paper-cup-crumple at 132.00 s, doors-close-softly at 195.83 s), peak-trimmed to -0.5 dB.
- The scene 6 animatic (`anim` on `s6.html`, 4,925 frames = 205.21 s at 24 fps): the whole scene,
  shot by shot on the Festival Cut's own clock, 35 fixed cameras (`SCAM_SPECS`, one per shot: the
  wide in b118/b119/b147/b149/b163, the mid two-shots, the over-the-shoulder singles, the table
  inserts and the close-ups), each shot labelled with its beat and action in the same black bar
  as the scene 1 animatic. Muxed with the wav it is `takes/greybox-guides/s6-greybox-animatic.mp4`.
  `GB.animCams()` lists the 35 cameras; `GB.frame(f)` returns the PNG (with the label bar) of any
  frame. The first version of the room (15 Dec 2026, before the rebuild) is kept as
  `takes/greybox-guides/s6-v1-*`: its sizes and cameras are wrong, so start from the new one.
- `render.cjs`: serves this folder, opens it in headless Chromium (SwiftShader WebGL, works
  in a cloud session) and writes PNG frames. 96 frames take about 15 s. `node render.cjs <shot>
  <outDir> <frames> [page]`: the page is `index.html` (scene 1) unless given, e.g. `s6.html`.
  In a cloud session `CHROMIUM_PATH` and `CHROMIUM_ARGS` can name a browser and extra flags
  (e.g. the bundled Linux Chromium from `@sparticuz/chromium` with `LD_LIBRARY_PATH`).

```bash
cd scripts/festival/greybox && npm install
node render.cjs cu frames/cu 0-95
ffmpeg -framerate 24 -i frames/cu/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p guide.mp4
node render.cjs plan frames/plan 95
node render.cjs t6 frames/t6 0-431      # 18 s guide, about 70 s to render
node render.cjs plan6 frames/plan6 150
node render.cjs anim frames/anim 0-2611   # the scene 1 animatic, about 15 min

# scene 6 (s6.html): build the shot table + sound track from the Festival Cut, then the animatic
npx vite-node scripts/festival/animatic-track.ts nw_s6 scripts/festival/greybox/s6 --wav
# 4,925 frames, about 13 min; the PNGs would fill 3.4 GB, so render 1,000 frames at a time
for a in 0 1000 2000 3000 4000; do b=$((a+999)); [ $b -gt 4924 ] && b=4924
  node render.cjs anim frames/anim6 $a-$b 's6.html?w=1280&h=720'
  ffmpeg -v error -y -framerate 24 -start_number $a -i frames/anim6/f%04d.png -frames:v $((b-a+1)) \
    -c:v libx264 -crf 14 -pix_fmt yuv420p frames/part-$a.mp4 && rm -rf frames/anim6
done
printf "file 'part-%s.mp4'\n" 0 1000 2000 3000 4000 > frames/parts.txt
ffmpeg -v error -y -f concat -safe 0 -i frames/parts.txt -c copy frames/video.mp4
# the track ends 0.24 s before the scene: pad it with silence (apad) so -shortest keeps every frame
ffmpeg -v error -y -i frames/video.mp4 -i s6/nw_s6-track.wav -c:v libx264 -crf 18 -preset slow \
  -pix_fmt yuv420p -af apad -c:a aac -b:a 128k -shortest -movflags +faststart s6-greybox-animatic.mp4
# the labelled sheets (R = any folder for the renders)
node render.cjs plan R/plan 0 's6.html?w=1400&h=1620' && node render.cjs plan R/plan2 1 's6.html?w=1400&h=860'
node render.cjs stills R/stills 0-7 's6.html?w=1920&h=1080' && node render.cjs over R/over 0-1 's6.html?w=1920&h=1080'
node render.cjs block R/block 0-5 's6.html?w=1920&h=1080' && node render.cjs coverage R/cov 0-35 's6.html?w=960&h=540'
python3 s6-sheets.py R ../../../takes/greybox-guides --audit R/film-frames

# Jack's office (office.html): plan, the 16 views, the four blocks, the four shots, the two over views
node render.cjs plan R/o-plan 0 'office.html?w=1600&h=1000'
node render.cjs stills R/o-stills 0-15 'office.html?w=1600&h=1000'
node render.cjs shots R/o-shots 0-3 'office.html?w=1600&h=1000'
node render.cjs block R/o-block 0-3 'office.html?w=1600&h=1000'
node render.cjs over R/o-over 0-1 'office.html?w=1600&h=1000'
node render.cjs stairs R/o-stairs 0-1 'office.html?w=1600&h=1000'

# Kaneko's noodle bar & storeroom (kaneko.html): plan, 24 views, 6 blocks, 4 shots, 3 cutaways + sheets
node render.cjs plan R/plan 0 'kaneko.html?w=1920&h=1180'
node render.cjs stills R/stills 0-23 'kaneko.html?w=1280&h=720'
node render.cjs stills R/hd 0,3,6,8,12,18 'kaneko.html?w=1920&h=1080'   # clean 1080p AI layout guides
node render.cjs shots R/shots 0-3 'kaneko.html?w=1280&h=720'
node render.cjs block R/block 0-5 'kaneko.html?w=1920&h=1180'
node render.cjs over R/over 0-2 'kaneko.html?w=1600&h=900'
python3 kaneko-sheets.py R ../../../takes/greybox-guides
# Old hotel by the station (hotel.html): plan, 24 views, 6 blocks, 8 shots, 3 cutaways + sheets
node render.cjs plan R/plan 0 'hotel.html?w=1920&h=1180'
node render.cjs stills R/stills 0-23 'hotel.html?w=1280&h=720'
node render.cjs stills R/hd 0,1,4,7,8,10,11,13 'hotel.html?w=1920&h=1080'   # clean 1080p AI layout guides
node render.cjs shots R/shots 0-7 'hotel.html?w=1280&h=720'
node render.cjs block R/block 0-5 'hotel.html?w=1920&h=1180'
node render.cjs over R/over 0-2 'hotel.html?w=1600&h=900'
python3 hotel-sheets.py R ../../../takes/greybox-guides
# Toto Shimbun newsroom (toto.html): plan, 24 views, 6 blocks, 8 shots, 3 cutaways + sheets
node render.cjs plan R/plan 0 'toto.html?w=1680&h=1480'
node render.cjs stills R/stills 0-23 'toto.html?w=960&h=540'
node render.cjs stills R/hd 0,1,2,6,7,8,9,11,12 'toto.html?w=1920&h=1080'   # clean 1080p AI layout guides
node render.cjs shots R/shots 0-7 'toto.html?w=1280&h=720'
node render.cjs block R/block 0-5 'toto.html?w=1260&h=1110'
node render.cjs over R/over 0-2 'toto.html?w=1600&h=900'
python3 toto-sheets.py R ../../../takes/greybox-guides
# Vera's run route (run.html): plan, 24 views, 6 blocks, 8 shots, 3 aerial cutaways + sheets
node render.cjs plan R/plan 0 'run.html?w=1800&h=1600'
node render.cjs stills R/stills 0-23 'run.html?w=1024&h=576'
node render.cjs stills R/hd 0,1,2,4,5,6,7,8,9,11,16 'run.html?w=1920&h=1080'  # clean 1080p AI layout guides
node render.cjs shots R/shots 0-7 'run.html?w=1280&h=720'
node render.cjs block R/block 0-5 'run.html?w=1000&h=800'
node render.cjs over R/over 0-2 'run.html?w=1280&h=720'
python3 run-sheets.py R ../../../takes/greybox-guides
# The Hive unified set (hive.html): 1F+carpark plan, 4 floor slices, clipped section, 24 views, 6 blocks, 8 shots, 3 cutaways + sheets
node render.cjs plan R/plan 0 'hive.html?w=1400&h=2000'
node render.cjs plan R/plan 1-4 'hive.html?w=1380&h=930'
node render.cjs plan R/plan 5 'hive.html?w=1400&h=880'
node render.cjs stills R/stills 0-23 'hive.html?w=960&h=540'
node render.cjs stills R/hd 0,3,4,5,6,8,9,11,13,14,23 'hive.html?w=1920&h=1080'  # clean 1080p AI layout guides
node render.cjs shots R/shots 0-7 'hive.html?w=1280&h=720'
node render.cjs block R/block 0-5 'hive.html?w=960&h=680'
node render.cjs over R/over 0-2 'hive.html?w=1280&h=720'
python3 hive-sheets.py R ../../../takes/greybox-guides
# Police Station 1F reception (s5.html): plan, 8 views, 2 cutaways + sheets
node render.cjs plan R/plan 0 's5.html?w=1400&h=1060'
node render.cjs views R/views 0-7 's5.html?w=1280&h=720'
node render.cjs over R/over 0-1 's5.html?w=1280&h=720'
python3 s5-sheets.py R ../../../takes/greybox-guides
# Vera's apartment 3F (vera.html): plan, 8 views, 2 cutaways + sheets
node render.cjs plan R/plan 0 'vera.html?w=1400&h=1060'
node render.cjs views R/views 0-7 'vera.html?w=1280&h=720'
node render.cjs over R/over 0-1 'vera.html?w=1280&h=720'
python3 vera-sheets.py R ../../../takes/greybox-guides
# Kurose Development 40F penthouse (kurose.html): plan, 8 views, 2 cutaways + sheets
node render.cjs plan R/plan 0 'kurose.html?w=1400&h=1060'
node render.cjs views R/views 0-7 'kurose.html?w=1280&h=720'
node render.cjs over R/over 0-1 'kurose.html?w=1280&h=720'
python3 kurose-sheets.py R ../../../takes/greybox-guides
# Unified 3D Tokyo world map (world.html — mounts all 12 sets live): master plan, 4 overviews, 12 place checks, 8 seam/sightline checks
node render.cjs plan R/plan 0 'world.html?w=1200&h=1500' | tee R/plan.log && grep '^{"w":' R/plan.log > R/info.json
node render.cjs over R/over 0-3 'world.html?w=1280&h=720'
node render.cjs places R/places 0-24 'world.html?w=540&h=304'
node render.cjs links R/links 0-8 'world.html?w=540&h=304'
python3 world-sheets.py R ../../../takes/greybox-guides
# Unified 3D Boso Coast map (boso.html — s28–s50 + s59): 4 plans, 4 overviews, 8 place checks, 8 film cameras (B1–B8)
node render.cjs plan R/plan 0 'boso.html?w=1560&h=860' | tee R/plan.log && head -n 1 R/plan.log > R/info.json
node render.cjs plan R/plan 1 'boso.html?w=740&h=1160'
node render.cjs plan R/plan 2 'boso.html?w=990&h=1160'
node render.cjs plan R/plan 3 'boso.html?w=880&h=980'
node render.cjs over R/over 0-3 'boso.html?w=960&h=540'
node render.cjs places R/places 0-7 'boso.html?w=720&h=405'
node render.cjs links R/links 0-7 'boso.html?w=720&h=405'
python3 boso-sheets.py R ../../../takes/greybox-guides
```
In a cloud session `render.cjs` uses the pre-installed Chromium at `/opt/pw-browsers/chromium`.

Outputs from Dec 2026: `takes/greybox-guides/` (the b24–b25 guide, `s1-lane-plan.jpg`, the
b39–b42 guide and its plan, the scene 1 and scene 6 animatics, and the sheets of the bar, the
interview room and Jack's office: plan, views, blocking, shots, over views, the bar's audit and
scene 6's coverage). Other plans, stylesheets
and take sheets: `takes/plans-and-sketches/`.
Billing: HappyWan charges a reference video for its own full length at the take's rate
(about 606 credits a second at 720p): (take + guide) × 606. A 4 s take with a 4 s guide costs
about 4,850; an 18 s take with an 18 s guide 21,814. Keep the guide no longer than the take.

**Keep every model, plan and sketch** (the user, Dec 2026: "keep all sketches plans and 3d
layouts to speedup future use"). A new set gets its own file next to `lane.js`, and its
guides and plans go in `takes/greybox-guides/`, so the next scene there starts from them.
In the prompt, call the guide "the blocking and camera reference... treat the grey figure
as a mark for position, size and intent", and add "the grey materials, simple shapes, flat
light, cartoon eyes and stiff motion of the rehearsal stay out of the picture".
