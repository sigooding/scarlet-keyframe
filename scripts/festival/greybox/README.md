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
- Camera setups (`SHOTS`): `cu` (close-up b24–b25, the guide), `plan` (top-down,
  labelled), and `oblique` (3D view with his eyeline to her). In the plan and oblique
  views, buildings are cut down to 2.3 m so the lane shows.
- `render.cjs`: serves this folder, opens it in headless Chromium (SwiftShader WebGL, works
  in a cloud session) and writes PNG frames. 96 frames take about 15 s.

```bash
cd scripts/festival/greybox && npm install
node render.cjs cu frames/cu 0-95
ffmpeg -framerate 24 -i frames/cu/f%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p guide.mp4
node render.cjs plan frames/plan 95
```

Outputs from Dec 2026: `takes/greybox-guides/` (the b24–b25 guide and `s1-lane-plan.jpg`).
Billing: HappyWan charges a reference video at the take's own rate, so a 4 s take with a
4 s guide costs about 4,850 credits at 720p (twice a take without one).
In the prompt, call the guide "the blocking and camera reference... treat the grey figure
as a mark for position, size and intent", and add "the grey materials, simple shapes, flat
light, cartoon eyes and stiff motion of the rehearsal stay out of the picture".
