# Next session: start here (30 Dec 2026)

Everything here is merged to `main`. What was done from 12 to 23 Dec 2026, in full: `docs/archive/next-session-2026-12-23.md` (search it, don't read it whole).

## Where the film stands

- 82 minutes. 396 clips play (about 36 minutes); the rest are stills (about 46 minutes). `docs/festival-video-clips.md` lists every clip with its timecode.
- Made in HappyWan so far: the roadside inn's dialogue, the whole raid on the inn and the drive away (39:22 to 41:16, finished 29 Dec 2026), scene 6, Vera at the hotel (50:39 to 51:01 and 54:23 to 55:00), the whole Bad Guy song with Mara's message and the call to her mother (58:38 to 59:50), most of scene 10 (Vera and Jack's first meeting, all video since 26 Dec) and most of scene 1. The other clips are from older models.
- **To film every still that's left:** about 1.7 million credits at 720p, or 1.95 million with 15% for remakes. The shots with speech alone: about 1 million. The balance can't be read: ask the user.

## Open work, in order

1. **The user's notes.** They are watching the whole Festival Cut and will send notes with times. Put them in `docs/festival-fixes.md` and start from them.
2. **The next takes, once there are credits.** The new stills are stand-ins: use them as the storyboard. How each scene should play is in `docs/festival-fixes.md`, "The hotel, the inn raid and the family photo".

   | What | Credits, about |
   |---|---|
   | **Next: Mara in the bar** (scene 2, 2:12 to 2:32). The user picked all of it, in her coat (29 Dec 2026). Wired and priced; the run was refused because the account was out of credits, nothing charged. The node is set to 480p and priced again (30 Dec): run it once | 5,756 at 480p |
   | Scene 27, Vera and Okada. Needs the empty bar by day first | 35,500 at 480p |
   | The newsroom, Vera and Harada (42:31 to 43:34, `nw_b906` to `nw_b924`): four stills among three clips, best remade whole as two takes (about 45 s and 17 s). Kondo's framed photo shows another man in `s53a/468` than in `298` and `299`: use the bar journalist's cast head for it. Needs the empty glass office first | 18,800 at 480p |
3. **Okada's bar** (same file, "Okada's bar"): scene 2 first: `takes/plans-and-sketches/bar-mara-hides/plan.md` has the shots, the pictures and the rules, with the prompt and the track beside it. The ElevenLabs flow "Bar: Mara hides (scene 2)" holds the take, ready to run. Then make the empty bar by day (`small-bar-day`, GPT Image 2.5 Sunburst, from the 3D views V1 and V2), then the 14 mirrored day pictures of scenes 8, 27a and 81 (`takes/greybox-guides/bar-audit.jpg`).
4. **Scene 1** (same file, "Scene 1 redo"): `b26` to `b33` and `b38` are still old clips and boards, and T6's shots 4 and 5 need their lips fixed.
5. **Scene 6's last stills:** `nw_b157` (with `~fc2` and `~fc4`), `nw_b173`, `nw_b179`, `nw_b184`, `nw_b185`.
6. **Empty sets** for the 12 most-talked places: `public/film/img/sets/README.md` lists what exists and what is still to make.
7. **When the film is finished:** Vera carries her shoe and walks home barefoot (same file).
8. **480p is how takes are made now** (the user, 30 Dec 2026: "480 is good"). They go in the film at 480p. **No upscaling** until the end of the film or the user's word ("we'll upscale at end of film or when i can afford to but ill view it"): then Topaz Proteus on the raw takes in `takes/`, about 90 credits a second. Prices and results: grep "480p first" in the `happywan-video` skill's `references/full-notes.md`.
   - **Scene 52/53** (41:28 to the newsroom), all in `takes/plans-and-sketches/scene-53-happywan/`:
     - **The door:** in the film, already upscaled. His first shot is at the wrong door; the fix is noted in `docs/festival-fixes.md` ("he knocks on the wrong door"), about 909 credits, when the user says.
     - **The bathroom** (`bath-480p.mp4`, 45 s, one take) and **the light going out, seen from outside** (8 s): the raw clips wait for the user to watch them. Then install both at 480p, together, nothing upscaled:
       - The bathroom over all its shots at once, with its own sound and voices (as the door has): `--any --frames`, `nw_b876` 302, `nw_b883` 40, `nw_b884` 108, `nw_b887` 35, `nw_b888` 30, `nw_b888~fc1` 48, `nw_b891` 49, `nw_b892` + `nw_b893` 46, `nw_b894` 103, `nw_b899` 259, `nw_b899~fc1` 61. Each line goes into its film voice clip (`take_sound.py`). Then drop "In the bathroom clips his shirt is dark" from `docs/festival-fixes.md`.
       - The outside shot after it, before the newsroom (`nw_b906`), as `480p-idea/kitchenette-install.py` does it, without the switch click ("no lightswitch sound needed"): `fix-scripts/unclick.py`, its command is in its header.
   - **Scene 51** (41:17, `nw_b866` and `nw_b871`, two stills): `takes/plans-and-sketches/scene-51-model/model-480p.mp4`, 8 s in one take, sent raw, waits for the user to watch it. The hand lifts the little Hive out of the model and sets it beside the tea; in `s83` (66:57) the same model stands without it. Cuts at frames 68 and 142 of 193. When it goes in:
     - Rings run over the steel tray from 6.8 to 7.5 s, as if it held water (the prompt wanted them in the tea). The camera is still: lay the clean tray of 7.9 s over them, behind the hand and the Hive.
     - Its sound is very quiet (-39.5 LUFS): raise it, and keep the knock at 4.0 and 4.6 s and the tap at 6.8 s.
   - The kitchenette test (`480p-idea/`) stays out of the film: they want the light to go out seen from outside.

## Things to know

- **Permission.** In the session of 12 to 23 Dec 2026 the user allowed generations and merges without asking. That was for that session: ask again unless they say so.
- **GitHub:** `gh pr` and GraphQL fail here. Use REST: `gh api repos/sigooding/scarlet-keyframe/pulls -X POST -f title=… -f head=<branch> -f base=main -F body=@file`, then `gh api repos/sigooding/scarlet-keyframe/pulls/<n>/merge -X PUT -f merge_method=merge` once its check has passed.
- **Voices** (ElevenLabs, `eleven_v4`): Jack is "Narrator Lead", `MZhx7pKflsc0sAwciDEy`; Vera is `4Rn2L1CRjYh93G56jNXI`; Kaneko is `vUzt8mUMt5vwWOoJ6szl`.
- **New stills don't need a depth map** (the user: "forget depth maps").
- **The inn in 3D** is `inn-set.js` and `inn-raid.js`. `boso.js` and the sheets `takes/greybox-guides/inn-*.jpg` still show its first layout.
- **Editor limits:** dragging a shot out of the middle of a clip that runs over several shots makes the later ones start the clip again. V2 Fill clips have no camera move of their own.
