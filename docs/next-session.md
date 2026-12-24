# Next session: start here (24 Dec 2026)

Everything here is merged to `main`. What was done from 12 to 23 Dec 2026, in full: `docs/archive/next-session-2026-12-23.md` (search it, don't read it whole).

## Where the film stands

- 82 minutes. 342 shots play video (about 33 minutes); the rest are stills (about 49 minutes). `docs/festival-video-clips.md` lists every clip with its timecode.
- Made in HappyWan so far: the roadside inn's dialogue, scene 6, the whole Bad Guy song with Mara's message and the call to her mother (58:28 to 59:40), scene 10's photographs and most of scene 1. The other clips are from older models.
- **To film every still that's left:** about 1.7 million credits at 720p, or 1.95 million with 15% for remakes. The shots with speech alone: about 1 million. The user had about 23,900 credits on 24 Dec 2026, by our count.

## Open work, in order

1. **The user's notes.** They are watching the whole Festival Cut and will send notes with times. Put them in `docs/festival-fixes.md` and start from them.
2. **The next takes, once there are credits.** The new stills are stand-ins: use them as the storyboard. How each scene should play is in `docs/festival-fixes.md`, "The hotel, the inn raid and the family photo".

   | What | Credits, about |
   |---|---|
   | The hotel arrival (50:29 to 50:51, `nw_b1085` to `nw_b1091`), lipstick on. The empty lounge, the entrance and the barman's sheet are ready (24 Dec) | 11,500 |
   | The hotel wait (54:13 to 54:26, `nw_b1174` to `nw_b1177`) | 7,600 |
   | Scene 10, Vera and Jack's first meeting: only its stills (73 s). The 48 s of video already there were checked on 24 Dec and stay. The office, the staircase outside (`sets/jack-office-night/wide-stairs.jpg`) and the cast are ready | 43,900 |
   | The inn raid (39:12 to 40:44) | 57,400 |
   | Scene 27, Vera and Okada. Needs the empty bar by day first | 71,000 |
3. **Okada's bar** (same file, "Okada's bar"): remake the two scene 2 clips that hide Mara by the door (`nw_b57`, `nw_b60`). Make the empty bar by day (`small-bar-day`, GPT Image 2.5 Sunburst, from the 3D views V1 and V2), then the 14 mirrored day pictures of scenes 8, 27a and 81 (`takes/greybox-guides/bar-audit.jpg`).
4. **Scene 1** (same file, "Scene 1 redo"): `b26` to `b33` and `b38` are still old clips and boards, and T6's shots 4 and 5 need their lips fixed.
5. **Scene 6's last stills:** `nw_b157` (with `~fc2` and `~fc4`), `nw_b173`, `nw_b179`, `nw_b184`, `nw_b185`.
6. **Empty sets** for the 12 most-talked places: `public/film/img/sets/README.md` lists what exists and what is still to make.
7. **When the film is finished:** Vera carries her shoe and walks home barefoot (same file).

## Things to know

- **Permission.** In the session of 12 to 23 Dec 2026 the user allowed generations and merges without asking. That was for that session: ask again unless they say so.
- **GitHub:** `gh pr` and GraphQL fail here. Use REST: `gh api repos/sigooding/scarlet-keyframe/pulls -X POST -f title=… -f head=<branch> -f base=main -F body=@file`, then `gh api repos/sigooding/scarlet-keyframe/pulls/<n>/merge -X PUT -f merge_method=merge` once its check has passed.
- **New stills don't need a depth map** (the user: "forget depth maps").
- **The inn in 3D** is `inn-set.js` and `inn-raid.js`. `boso.js` and the sheets `takes/greybox-guides/inn-*.jpg` still show its first layout.
- **Editor limits:** dragging a shot out of the middle of a clip that runs over several shots makes the later ones start the clip again. V2 Fill clips have no camera move of their own.
