# Grey-box layout and motion guides (scene 1 lane)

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
  labelled), and `oblique` (3D view with his eyeline to her). In the plan and oblique
  views, buildings are cut down to 2.3 m so the lane shows.
- `bar.js` + `bar.html`: **Okada's small bar, Kanda** (scenes 2, 8, 27a, 64, 81). One room 3.7 x 8 m with
  the street door south, the counter and bottle wall west, the rain windows east, and at the north end the lifting
  flap with its gate, the gap between the crates and the ice bin, the TV on its high shelf and the noren doorway to
  the back room. Jobs: `stills` (ten set cameras V1-V10, by night and by day), `plan` (top-down, north to the
  right), `block` (the five scenes' moves), `over` (roof off), and `shots` (a set camera with the cast in place,
  e.g. `s2-waits`: the journalist on the far stool). Pass the page with a size: `node render.cjs plan out 0
  'bar.html?w=1920&h=1080'`. Each frame writes its labels' and cameras' pixel positions beside it as JSON
  (`GB.meta()`), and `bar-sheets.py` draws the labelled plan, the views, the blocking and the audit of the film's
  33 bar pictures from them (`takes/greybox-guides/bar-*.jpg`). The empty night set
  (`public/film/img/sets/small-bar-night/in.jpg`) was made from V1 with GPT Image 2.5 Sunburst, and
  `colour_match.py` matched its colours to the film's scene 2 frames.
- `office.js` + `office.html`: **Jack's office** (INT. JACK'S OFFICE — scenes 10, 11, 18 and 21). One room
  3.8 x 4.6 m, 2.6 m high, x east / z south in metres, built from the empty set picture
  (`public/film/img/sets/jack-office-night/wide.jpg`) and the scene-21 day two-shot the user sent as
  "the main arrangement". North wall: the rain window with venetian blinds and the elevated train passing
  behind it; the grey steel cupboard under it (its west door swings in, the box he has kept for years behind
  the files); the four-drawer filing cabinet in the north-east with the muted CRT (the samurai film). Centre:
  the wooden desk 1.8 x 0.9 m, long axis east-west, with the green banker's lamp and the black rotary phone.
  **Two chairs, one at each end of the desk, facing each other** (the user: "add 2 chairs"): CHAIR 1, Vera's,
  at the west end facing east; CHAIR 2, Jack's, at the east end facing west; brown leather, the only chairs in
  the room — the sofa with its blanket is separate, along the east wall. West wall: the frosted "JACK" door
  (it swings in), the light switch and the lit sidelight, with the wet landing and the stairs outside.
  Jobs: `stills` (V1-V8 by night and by day, 16 frames), `plan` (top-down, north up), `block` (the four
  scenes' moves, paths, notes and figures), `over` (roof off, night and day), and `shots` with the cast in
  place and each shot's door, prop and figure states: `s10-at-door` (Vera in at the door, Jack at the desk),
  `s10-twoshot` (both seated, door shut — the main arrangement), `s10-door` (the door view, open),
  `s21-main` (day, two coffees). Each frame writes its labels', cameras', figures' and paths' pixel positions
  beside it as JSON (`GB.meta()`); ffmpeg tiles them into `takes/greybox-guides/office-plan.jpg`,
  `office-views.jpg`, `office-blocking.jpg`, `office-shots.jpg` and `office-over-night|day.jpg`.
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
