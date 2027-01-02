# Next session: start here (31 Dec 2026)

Everything here is merged to `main`. **Times in notes from before 31 Dec 2026 are 9 seconds early:** the new opening made the film 9.08 s longer. What was done from 12 to 23 Dec 2026, in full: `docs/archive/next-session-2026-12-23.md` (search it, don't read it whole).

## Where the film stands

- 82 minutes. 426 clips play (about 38 minutes); the rest are stills (about 44 minutes). `docs/festival-video-clips.md` lists every clip with its timecode.
- Made in HappyWan so far: the bar where Mara hides (2:06 to 2:41, one take at 480p, 30 Dec 2026), the roadside inn's dialogue, the whole raid on the inn and the drive away (39:22 to 41:16, finished 29 Dec 2026), scene 6, Vera at the hotel (50:39 to 51:01 and 54:23 to 55:00), the whole Bad Guy song with Mara's message and the call to her mother (58:38 to 59:50), most of scene 10 (Vera and Jack's first meeting, all video since 26 Dec) and most of scene 1. The other clips are from older models.
- **To film every still that's left:** about 1.7 million credits at 720p, or 1.95 million with 15% for remakes. The shots with speech alone: about 1 million. The balance can't be read: ask the user.

## Open work, in order

1. **The user's notes.** They are watching the whole Festival Cut and will send notes with times. Put them in `docs/festival-fixes.md` and start from them.
2. **The next takes, once there are credits.** The new stills are stand-ins: use them as the storyboard. How each scene should play is in `docs/festival-fixes.md`, "The hotel, the inn raid and the family photo".

   | What | Credits, about |
   |---|---|
   | Scene 27, Vera and Okada. Needs the empty bar by day first | 35,500 at 480p |
   | The newsroom, Vera and Harada (42:31 to 43:34, `nw_b906` to `nw_b924`): four stills among three clips, best remade whole as two takes (about 45 s and 17 s). Kondo's framed photo shows another man in `s53a/468` than in `298` and `299`: use the bar journalist's cast head for it. Needs the empty glass office first | 18,800 at 480p |
3. **Okada's bar** (same file, "Okada's bar"): scene 2 is done, one 480p take in the film since 30 Dec 2026 (`takes/plans-and-sketches/bar-mara-hides/plan.md`). Next make the empty bar by day (`small-bar-day`, GPT Image 2.5 Sunburst, from the 3D views V1 and V2), then the 14 mirrored day pictures of scenes 8, 27a and 81 (`takes/greybox-guides/bar-audit.jpg`).
4. **Scene 1** (same file, "Scene 1 redo"). It opens over the city since 31 Dec 2026, then cranes down to Mara (`takes/plans-and-sketches/opening-crane/`). The shooting (`b26` to `b42~fc1`) is done (31 Dec 2026): the new take up to the men in the car, then T6 with its words moved onto the lips (`takes/plans-and-sketches/shooting-one-take/plan.md`).
   - **The opening titles** (2:45 to 3:43) are video since 31 Dec 2026: silhouettes cut to the song (`takes/plans-and-sketches/opening-titles/build.py`). No gun-barrel circles ("too much like bond").
   - **The rooftop** (scene 98) is all video since 31 Dec 2026. In the older "Liar" clip Vera's coat has wide lapels and she smiles; a 4 s remake to match is about 1,200 credits at 480p.
   - **Takes to cut parts from,** before paying for a new one: `docs/spare-takes.md`.
5. **Scene 6's last stills:** `nw_b157` (with `~fc2` and `~fc4`), `nw_b173`, `nw_b179`, `nw_b184`, `nw_b185`.
6. **Empty sets** for the 12 most-talked places: `public/film/img/sets/README.md` lists what exists and what is still to make.
7. **When the film is finished:** Vera carries her shoe and walks home barefoot (same file).
8. **480p is how takes are made now** (the user, 30 Dec 2026: "480 is good"). They go in the film at 480p. **No upscaling** until the end of the film or the user's word ("we'll upscale at end of film or when i can afford to but ill view it"): then Topaz Proteus on the raw takes in `takes/`, about 90 credits a second. Prices and results: grep "480p first" in the `happywan-video` skill's `references/full-notes.md`.
   - **Scene 52/53** (41:28 to the newsroom), all in `takes/plans-and-sketches/scene-53-happywan/`:
     - **The door:** in the film, already upscaled. His first shot is at the wrong door; the fix is noted in `docs/festival-fixes.md` ("he knocks on the wrong door"), about 909 credits, when the user says.
     - **The bathroom** (45 s, one take, with its own sound and voices) and **the light going out, seen from outside** (8 s, no switch click): in the film at 480p since 30 Dec 2026, by `install.py` there.
   - **Scene 51** (41:17, `nw_b866` and `nw_b871`): the model at dawn, in the film at 480p by the same script, with the rings painted off the tray (`fix-scripts/dry-tray.py`).
   - The kitchenette test (`480p-idea/`) stays out of the film: they want the light to go out seen from outside.

## The game (separate from the film, and it changes nothing in it)

Stage one, a walk around Kanda in the browser, is built: `game/README.md`. The plan, its six stages and what the user decided: `docs/game/plan.md`. Next are their notes on the walk, then stage two (about 2,325 credits, only on their word).

## Things to know

- **Permission.** In the session of 12 to 23 Dec 2026 the user allowed generations and merges without asking. That was for that session: ask again unless they say so.
- **GitHub:** `gh pr` and GraphQL fail here. Use REST: `gh api repos/sigooding/scarlet-keyframe/pulls -X POST -f title=… -f head=<branch> -f base=main -F body=@file`, then `gh api repos/sigooding/scarlet-keyframe/pulls/<n>/merge -X PUT -f merge_method=merge` once its check has passed.
- **Voices** (ElevenLabs, `eleven_v4`): Jack is "Narrator Lead", `MZhx7pKflsc0sAwciDEy`; Vera is `4Rn2L1CRjYh93G56jNXI`; Kaneko is `vUzt8mUMt5vwWOoJ6szl`.
- **New stills don't need a depth map** (the user: "forget depth maps").
- **The inn in 3D** is `inn-set.js` and `inn-raid.js`. `boso.js` and the sheets `takes/greybox-guides/inn-*.jpg` still show its first layout.
- **Editor limits:** dragging a shot out of the middle of a clip that runs over several shots makes the later ones start the clip again. V2 Fill clips have no camera move of their own.
