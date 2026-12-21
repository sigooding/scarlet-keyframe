# Next session: start here (handoff, 16 Dec 2026; scene 6 and the Festival Cut's look updated 21 Dec 2026)

The long session of 12–16 Dec 2026 ended here; the user starts a new one to save credits. Read `CLAUDE.md` first (it
wins over anything older), then this page. Everything below is merged to `main`.

## What was done in the last session

- **Video by HappyWan + Route 2** (empty sets + cast heads, the prompt as the storyboard) became the main method. The
  roadside inn, scene 10's photographs and the scene 1 redo's T6 (b39–b42) are in the film. Takes not wholly in
  the film are in `takes/` (index: `takes/README.md`).
- **Grey-box 3D models** (`scripts/festival/greybox/`): scene 1's lane, scene 6's interview room (with an animatic),
  and **Okada's small bar**: plan, 20 camera views, the five bar scenes' blocking, and an audit of the film's 33 bar
  pictures (`takes/greybox-guides/bar-*.jpg`). Why and how we use them: `scripts/festival/greybox/README.md`.
- **Scene 6's interview room, rebuilt** (16 Dec, the user: "improve my version of scene 6 - a 3d map has been made
  but not very good"): `scripts/festival/greybox/s6.js` now matches the film's wide (3.0 x 5.0 m, the one window
  centred in the north wall, Vera west/screen left, Ishida east/screen right, the door south, opening out); hands
  land on every prop through the scene; 35 shot cameras that keep the line. Sheets in `takes/greybox-guides/`:
  `s6-plan.jpg`, `s6-views.jpg`, `s6-coverage.jpg`, `s6-blocking.jpg` (with where every prop is, for continuity),
  `s6-audit.jpg` (10 of the film's 35 shots break the line), and a new `s6-greybox-animatic.mp4`.
- **The empty bar at night** (`public/film/img/sets/small-bar-night/in.jpg`, made with GPT Image 2.5 Sunburst from
  the 3D view, colour-matched to the film with `scripts/festival/greybox/colour_match.py`).
- **Mara's hiding place is settled** (the user, 16 Dec): behind the counter, by the crates, where Okada found her clip.
- **Sweet Jesus is gone** from the repository (the user deleted its pictures; its code, data and tests went too).
- **Miami Vice is gone** too (the user, 16 Dec: "Remove Miami Vice"): its screenplay, film data, cast and location
  panels, music notes, build scripts and tests. The film menu now holds Nobody's Witness and Yuna's Revenge.
- **Editor:** a second picture row (**V2 Fill**) that plays in the Video row's gaps; dragging shots between the rows
  (Alt copies); a **Videos** tab in the Media Bin; dropping a video straight onto a shot or the viewer; a video's own
  sound with a volume slider, set across the whole clip's run and mixed into MP4 export. README: "The second row
  (V2 Fill), dragging between rows, and a video's own sound".

## Open work, roughly in order

1. **The user's review of their rendered whole movie.** They said they would watch it and report; put their notes
   in `docs/festival-fixes.md` and work from there. They edit the Festival Cut in the editor themselves: when a data
   change reaches `main`, ask them to export their edits first (Export > Portable Bundle) so they can be folded in.
2. **Okada's bar** (`docs/festival-fixes.md`, "Okada's bar: where Mara hides"):
   - remake scene 2's two clips that hide Mara by the door (nw_b57 `alive-s2-door-opens-behind-her.mp4`, nw_b60
     `alive-s2-from-the-floor.mp4`; the man comes in by the street door, south);
   - make the **empty bar by day** (`small-bar-day`, from the 3D views V1/V2 day) and remake the 14 mirrored day
     pictures of scenes 8, 27a and 81 from their 3D views (listed on `takes/greybox-guides/bar-audit.jpg`);
   - the reporter waiting at the counter (`bar.js` job `s2-waits`) and a bar animatic, if the user wants them.
   Cheapest picture model that kept the layout: Nano Banana 3 (407 credits at 1K) lost the way behind the bar, so
   the user chose Sunburst (675 at 1K high) for sets; use Sunburst when the layout matters.
3. **Scene 1 redo:** the takes after T6 (T1–T5, T7), a lip-sync pass on T6's shots 4–5, and b24's board text.
4. **Scene 6: done (20–21 Dec 2026).** The user (16 Dec): "Remake the 10 shots", walls and words, no guide video. All
   ten shots that broke the line (`takes/greybox-guides/s6-audit.jpg`) are remade in HappyWan Route 2 takes on flow
   `MMuM5HN80aDthhroxRJP`, each fitted to its take (the lines moved to the take's sound, the shots retimed to its cuts):
   take 1 (b118–b128, 38 s), take 2a (b129–b129~fc2, 23 s), take 2b (b137–b141~fc1, 17 s), take 3 (b151, 12 s) and
   take 4 (b168, 20 s). Take 2 (39 s) timed out, so it was split at its middle cut into 2a and 2b. Take 5 (b145–b149,
   14 s, 21 Dec 2026) replaces the four stills between takes 2b and 3. The clips they replaced are in
   `takes/scene-6-previous/`; prompts, tracks and what came back in `takes/plans-and-sketches/s6-take*`; the details
   in `docs/festival-fixes.md`.
   - **b151:** Ishida mouthed Vera's off-screen "No." in take 3, so the film cuts to 20 frames of her listening from
     take 1 there (the user: "maybe it can just cut to her listening").
   - **b141:** take 2b's own insert of the passport photo, with Mara's photograph put in place of the child the model
     drew (the user: "it has to be visually perfect"). The method, to reuse for any flat prop:
     `takes/plans-and-sketches/s6-b141-passport-composite/`.
   - **Also in:** take 1's cup sound in the film's mix (`fc_sfx_35`); Vera's "I speak Japanese." in English.
   - **b145–b149 (take 5, 21 Dec 2026):** Ishida lays Mara's photograph on the form, then Vera, Ishida, Vera
     ("When did you last see her?" to "Normal."). Mara's photo went in as its own reference
     (`public/film/img/props/mara-passport-photo.jpg`) and came out right first time. b147 and b148 had no subtitles
     in either cut; the Festival Cut now has them (`textPatches`).
   - **b176 (21 Dec 2026):** the rain on the frosted window is an LTX 2 Fast clip (10 s, 2,424 credits), Ishida's
     "Go home, Miss Voss…" playing over it off screen. LTX pushed in about 5% over its first 1.6 s, so the film
     starts the take at 1.58 s (`takes/plans-and-sketches/s6-b176-prompt.md`).
   - **Left:** scene 6's remaining stills are nw_b157, ~fc2 and ~fc4 (one picture, `157-the-shootings-in-kanda.jpg`,
     in three pieces around Vera's two lip syncs), nw_b173 (21 s, `61-in-japanese.jpg`), nw_b179 (`62-the-card.jpg`),
     nw_b184 and nw_b185 (`326-no-trace.jpg`, `327-the-inside-pocket.jpg`). On the flow, take 3b's node `7qsIs9Nd3Ky1zu9OvTo2` (never run) and its track
     node `RJnxJpaoAo7SCxHBHxcA` are still there; delete them or leave them.
   - **Watch for when fitting:** a line that ends a frame or two past the take's cut is refused by `retimeShots`
     until it is in `lCuts` (take 1's Ishida line at b122 was); the installer then lays every later piece late.
     After `merge.py` and before the installer, run
     `npx vitest run src/core/festival-cut.test.ts -t "never makes a shot shorter"`: it names any refused retime.
5. **Empty sets** for the 12 most-talked places (Route 2 needs them; `public/film/img/sets/README.md` lists what
   exists and what is still to make).

## Things to know

- **Video is HappyWan only** (the user, 21 Dec 2026: "the skill should only list happywan", "MiniMax H3, HeyGen are
  no longer fallbacks"): every new take, with or without characters, by `.claude/skills/happywan-video/SKILL.md`. The
  `kling-video`, `whole-shot-lipsync` and `seedance-video` folders are kept for their scripts and as history.
- **To try: HappyWan Extend, and HappyWan Edit for mistakes** (the user, 21 Dec 2026: "we'll try using happy wan extend in future may improve outcomes";
  "and happywan edit when mistakes arise"). Extend (`happy-wan-extend-video`) continues a take; Edit (`happy-wan-edit-video`)
  re-renders a take with a change written in words, at the same length: try it on a take's mistake before a remake.
  See "To try next" in `happywan-video`.
- **No light or particle effects, and no grain, in the Festival Cut** (21 Dec 2026): no lamp glows, flares, fog,
  rain on the lens, dark wash, drawn rain, dust or smoke, and no grain (CLAUDE.md, "No grade, noir lighting…").
- **Credits:** the ElevenLabs connector cannot read the balance ("requires additional permissions"); ask the user.
  Prices: HappyWan ~606 credits a second (a 14 s take ≈ 8,500); a grey-box guide video is billed for its own length
  too. Price with `estimate_only` first; never call a generation again to retry.
- **Before any video:** a take sheet (`scripts/festival/take-sheet.ts`), both routes with the pictures each sends,
  the user's go-ahead (CLAUDE.md). In the last session the user allowed generations and merges without asking; that
  was for that session, so ask again unless they say so.
- **GitHub:** GraphQL (`gh pr …`) fails here; use REST: create a PR with
  `gh api repos/sigooding/scarlet-keyframe/pulls -X POST -f title=… -f head=<branch> -f base=main -F body=@file`,
  merge with `gh api repos/sigooding/scarlet-keyframe/pulls/<n>/merge -X PUT -f merge_method=merge`.
- **Before a PR:** `npm run build:festival-cut` and `npx vitest run`. After installing a clip, the fit, pin, audit and
  video-map steps in CLAUDE.md.
- **Editor limits worth knowing:** dragging a shot out of the middle of a video run (one clip laid across several
  shots) leaves the shots after it starting the clip again from its beginning, as Delete does; V2 Fill clips have
  no camera move of their own.
