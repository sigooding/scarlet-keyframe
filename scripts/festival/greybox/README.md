# Grey-box layout and motion guides (scene 1 lane)

A rough 3D model of a set, rendered from the film's camera, to give HappyWan an exact
blocking and camera reference (`reference_videos`). The idea comes from the "rehearse it
in grey boxes first" method: simple shapes show where people stand, where they look, how
fast they move and where the camera is; the cast heads and set pictures give the look.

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
- `render.cjs`: serves this folder, opens it in headless Chromium (SwiftShader WebGL, works
  in a cloud session) and writes PNG frames. 96 frames take about 15 s.

```bash
cd scripts/festival/greybox && npm install
node render.cjs cu frames/cu 0-95
ffmpeg -framerate 24 -i frames/cu/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p guide.mp4
node render.cjs plan frames/plan 95
node render.cjs t6 frames/t6 0-431      # 18 s guide, about 70 s to render
node render.cjs plan6 frames/plan6 150
node render.cjs anim frames/anim 0-2611   # the scene 1 animatic, about 15 min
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
