# After the Last Train: the game

A third-person story game loosely based on "Nobody's Witness". The plan, with the map and all six stages: `docs/game/plan.md` (the page itself: `docs/game/plan-page/`).

**Stage one, "Walk around Kanda", is in `stage-one/`.** You open a web page, choose Jack, Vera or Mara, and walk the film's city at night in the rain: trains, the film's sounds and songs, a map, and seventeen places that each play a moment from the film. It spent no credits. Nothing in the film was changed to make it. The user plays it here (their private page): https://claude.ai/artifact/UNBPt4wqHJ2oJdcRDwF7PP. After a change, send the changed files of `stage-one/` there, all but `package.json`.

To run it from the repository, serve the folder (a page opened straight from the disk can't load its files):

```bash
npx vite game/stage-one
```

## What is in it

| Folder | What |
|---|---|
| `stage-one/index.html`, `walk.css` | the page: first screen, map, film moments, settings |
| `stage-one/js/` | the walk, with no outside code: `main.js` (page and controls), `game.js` (what happens), `walk.js` (walking and the camera), `world.js` (walls and ground), `people.js` (the cast's movement, cloth and hair), `trains.js`, `sound.js`, `render.js` and `shaders.js` (the picture), `places.js` (the seventeen places) |
| `stage-one/data/` | the city, its light and the cast, packed inside PNG pictures. Made by the tools, never by hand |
| `stage-one/audio/`, `img/` | the film's sounds, lines, songs and stills, cut down for the page |
| `tools/` | everything that makes and tests the above |

## Making it again

The city comes from `scripts/festival/greybox/world.js`, which the tools read and never change. `$W` is a scratch folder; Python needs numpy, scipy, pillow, embreex, scikit-image and fast-simplification.

1. `node tools/export-world.cjs <three.js copy of the greybox folder> $W/world`: the map as plain shapes (`NODE_PATH` must reach Playwright).
2. `python tools/bake.py $W/world $W/light.npz`: lamps, shadows, bounced light, where rain falls, where you can walk. About 95 seconds. `extras.py` adds what makes the backstreets real (shop fronts, signs, drinks machines, poles, cables).
3. `python tools/pack.py $W/world $W/light.npz stage-one/data` (`FAST=1` while trying things out).
4. People: `python tools/people.py <MakeHuman data> $W/p jack` (then vera, mara), then `python tools/motion.py <recordings> $W/p stage-one/data`.
5. `python tools/sounds.py ../public/film stage-one/audio` and `python tools/pictures.py $W/world $W/light.npz ../public/film/img stage-one/img`.

## Testing it

- `node tools/bot.mjs run`: a robot walks to all seventeen places with the real controls. `node tools/bot.mjs wander 20 1`: twenty minutes of a careless player.
- `node tools/page.cjs <folder> desk` (or `small`, `phone`, `phonewide`): opens the page, clicks through it and takes pictures. `settings` as a step tries every choice in the Pause menu.
- `node tools/listen.cjs <folder>`, then `python tools/listen.py <folder>`: records what the page plays in ten scenes and measures how loud each is.
- `node tools/play.cjs <out.jpg> <scenes.json>` and `tools/look.cjs`: pictures from any spot. `tools/sheet.py` puts them on one sheet.
- `tools/windows-check/`: builds the drawing code with Chromium's own Windows library under Wine, the way Chrome on Windows does.

## Credits that must stay

- **Walking and standing:** Carnegie Mellon University's recordings, free for use in research and commercial projects worldwide. "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." It is on the page, under Pause.
- **Bodies:** shaped from MakeHuman's base mesh and targets (CC0). The clothes and hair are made here.
- **Lettering:** Zen Kaku Gothic New on the page; Zen Kaku Gothic New, DotGothic16, Dela Gothic One, Yuji Syuku, RocknRoll One, Kaisei Decol and Reggae One on the street signs. All SIL Open Font License.
- **Everything else** (the city, pictures, voices, sounds, songs) is the film's.
