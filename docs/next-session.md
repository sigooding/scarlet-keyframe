# Next session: start here (27 Dec 2026)

Everything here is merged to `main`. What was done from 12 to 23 Dec 2026, in full: `docs/archive/next-session-2026-12-23.md` (search it, don't read it whole).

## Where the film stands

- 82 minutes. 373 clips play (about 35 minutes); the rest are stills (about 47 minutes). `docs/festival-video-clips.md` lists every clip with its timecode.
- Made in HappyWan so far: the roadside inn's dialogue, scene 6, Vera at the hotel (50:39 to 51:01 and 54:23 to 55:00), the whole Bad Guy song with Mara's message and the call to her mother (58:38 to 59:50), most of scene 10 (Vera and Jack's first meeting, all video since 26 Dec) and most of scene 1. The other clips are from older models.
- **To film every still that's left:** about 1.7 million credits at 720p, or 1.95 million with 15% for remakes. The shots with speech alone: about 1 million. The balance can't be read: ask the user.

## Open work, in order

1. **The user's notes.** They are watching the whole Festival Cut and will send notes with times. Put them in `docs/festival-fixes.md` and start from them.
2. **The next takes, once there are credits.** The new stills are stand-ins: use them as the storyboard. How each scene should play is in `docs/festival-fixes.md`, "The hotel, the inn raid and the family photo".

   | What | Credits, about |
   |---|---|
   | **Next: the inn raid** (39:22 to 40:58). Planned shot by shot: `takes/plans-and-sketches/inn-raid/plan.md`. The lobby (39:36 to 39:48), two room shots, Jack in the truck and the whole yard (40:31 to 40:55) are in the film, and the masks hold. Picture sheet 2 and take 1 (`takes/happywan-inn/raid-take-1-arrive-9s.mp4`) are made; take 1 waits for the user's yes. Takes 3 to 5 and sheet 3 are left, planned in full on 27 Dec ("The last takes" there: sheets, prompts and tracks are ready). Nothing is made: get the user's yes, then start with picture sheet 2 and take 1 | 37,200 |
   | Scene 27, Vera and Okada. Needs the empty bar by day first | 71,000 |
3. **Okada's bar** (same file, "Okada's bar"): remake the two scene 2 clips that hide Mara by the door (`nw_b57`, `nw_b60`). Make the empty bar by day (`small-bar-day`, GPT Image 2.5 Sunburst, from the 3D views V1 and V2), then the 14 mirrored day pictures of scenes 8, 27a and 81 (`takes/greybox-guides/bar-audit.jpg`).
4. **Scene 1** (same file, "Scene 1 redo"): `b26` to `b33` and `b38` are still old clips and boards, and T6's shots 4 and 5 need their lips fixed.
5. **Scene 6's last stills:** `nw_b157` (with `~fc2` and `~fc4`), `nw_b173`, `nw_b179`, `nw_b184`, `nw_b185`.
6. **Empty sets** for the 12 most-talked places: `public/film/img/sets/README.md` lists what exists and what is still to make.
7. **When the film is finished:** Vera carries her shoe and walks home barefoot (same file).

## Things to know

- **Permission.** In the session of 12 to 23 Dec 2026 the user allowed generations and merges without asking. That was for that session: ask again unless they say so.
- **GitHub:** `gh pr` and GraphQL fail here. Use REST: `gh api repos/sigooding/scarlet-keyframe/pulls -X POST -f title=… -f head=<branch> -f base=main -F body=@file`, then `gh api repos/sigooding/scarlet-keyframe/pulls/<n>/merge -X PUT -f merge_method=merge` once its check has passed.
- **Voices** (ElevenLabs, `eleven_v4`): Jack is "Narrator Lead", `MZhx7pKflsc0sAwciDEy`; Vera is `4Rn2L1CRjYh93G56jNXI`; Kaneko is `vUzt8mUMt5vwWOoJ6szl`.
- **New stills don't need a depth map** (the user: "forget depth maps").
- **The inn in 3D** is `inn-set.js` and `inn-raid.js`. `boso.js` and the sheets `takes/greybox-guides/inn-*.jpg` still show its first layout.
- **Editor limits:** dragging a shot out of the middle of a clip that runs over several shots makes the later ones start the clip again. V2 Fill clips have no camera move of their own.
