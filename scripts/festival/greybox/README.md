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
- `s6.js` + `s6.html`: **scene 6, the interview room** (b118–b186, 205.21 s). Same units and
  jointed `figure()` as the lane: the room (x -1.8..1.8, z -2.4..2.0, ceiling 2.5), the frosted
  rain window with the tissue box on its sill, the ceiling tube, the grey table, two chairs,
  Vera's pale-blue umbrella on her chair, and the props the scene turns on: paper cup of tea (and
  its crushed self), the MISSING PERSON form with her handwriting, the pen, her wallet, Mara's
  passport photo, the spill of tea, the tissue, his ISHIDA card. Vera sits at the west end
  (screen left), Ishida at the east end (screen right). Their blocking runs continuously from
  frame 0 to 4924: Ishida sets the cup down and sits (b119); the form and pen slide across and
  she writes while he reads it upside down (b127–b129); the pen stops (b137); her wallet and the
  photograph (b141); he squares the photo to the form (b145); she crumples the cup and the tea
  runs across the table (b167); he slides his card over (b179); she stands, takes the umbrella
  and leaves by the south door (b179); he wipes the spill, then puts the photo in his inside
  pocket (b184–b185).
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
  frame. The `plan` shot renders the labelled room plan (`s6-room-plan.jpg`).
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
node render.cjs anim frames/anim6 0-4924 s6.html     # 4,925 frames, about 20 min
node render.cjs plan frames/plan6 0 s6.html            # the labelled room plan
ffmpeg -framerate 24 -i frames/anim6/f%04d.png -i s6/nw_s6-track.wav \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest s6-greybox-animatic.mp4
```
In a cloud session `render.cjs` uses the pre-installed Chromium at `/opt/pw-browsers/chromium`.

Outputs from Dec 2026: `takes/greybox-guides/` (the b24–b25 guide, `s1-lane-plan.jpg`, the
b39–b42 guide and its plan). Other plans, stylesheets and take sheets: `takes/plans-and-sketches/`.
Billing: HappyWan charges a reference video for its own full length at the take's rate
(about 606 credits a second at 720p): (take + guide) × 606. A 4 s take with a 4 s guide costs
about 4,850; an 18 s take with an 18 s guide 21,814. Keep the guide no longer than the take.

**Keep every model, plan and sketch** (the user, Dec 2026: "keep all sketches plans and 3d
layouts to speedup future use"). A new set gets its own file next to `lane.js`, and its
guides and plans go in `takes/greybox-guides/`, so the next scene there starts from them.
In the prompt, call the guide "the blocking and camera reference... treat the grey figure
as a mark for position, size and intent", and add "the grey materials, simple shapes, flat
light, cartoon eyes and stiff motion of the rehearsal stay out of the picture".
