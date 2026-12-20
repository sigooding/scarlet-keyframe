# Next session: start here (handoff, 16 Dec 2026; scene 6 updated 20 Dec 2026)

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
4. **Scene 6** (the user, 16 Dec: "Remake the 10 shots"; the first clip up to 40 s; walls and words, no guide
   video): remake the ten shots that break the line, each from the model's camera named on
   `takes/greybox-guides/s6-audit.jpg` (five shots of Ishida with the window on his right: b120, b129~fc1, b151,
   b151~fc1, b168; five of Vera with it straight behind her: b122, b137, b137~fc1, b137~fc2, b141~fc1). In four
   HappyWan takes that never mix with the old clips of the same exchange: 1 = b118–b128 (38 s), 2 = b129–b141~fc1
   (~39 s), 3 = b151–b151~fc1 (~12 s), 4 = b168 (~20 s).
   - **Done (20 Dec):** the bare side walls `police-interview-night/east.jpg` and `west.jpg` (Route 2 pictures for
     the singles); Vera's "I speak Japanese." re-voiced in English (the user: "do it in english";
     `docs/festival-fixes.md`); **take 1 is in the film** (b118–b128, 38 s, 23,026 credits, generation
     `gu0MmnVfIvPwj2eDe0Dm`): `lipsync-ishida-and-vera-you-must-be-cold-1` to `-7`, the lines fitted to the take, the
     shots retimed to its cuts. It fixes b120, b122 and b128; the clips it replaced are in `takes/scene-6-previous/`.
   - **Takes 2–4 are ready to run, waiting for credits** (take 2's run stopped: the workspace was out of credits;
     nothing was charged). All on ElevenLabs flow `MMuM5HN80aDthhroxRJP`, wired, prompted and priced:
     take 2 node `vkrtGi3J41T2lqUt1Cer` (b129–b141~fc1, 39 s, 23,632 credits), take 3 node `vrELnC1PD3Up0WuOpavj`
     (b151–b151~fc1, 12 s, 7,271), take 4 node `j6b0KxaTORODuHcWY04O` (b168, 20 s, 12,119): 43,022 in all. When the
     user has added credits, run each node once (`creative_run_flow_nodes`, no `estimate_only`), then review, fit
     and install it as take 1 was (`scripts/festival/fit-to-take/`, then `install_run_clip.py --any --lipsync`).
     Sheets, prompts (with each node) and tracks: `takes/plans-and-sketches/s6-take<N>-*`.
   - **Watch for when fitting:** a line that ends a frame or two past the take's cut is refused by `retimeShots`
     until it is in `lCuts` (take 1's Ishida line at b122 was); the installer then lays every later piece late.
     After `merge.py` and before the installer, run
     `npx vitest run src/core/festival-cut.test.ts -t "never makes a shot shorter"`: it names any refused retime.
5. **Empty sets** for the 12 most-talked places (Route 2 needs them; `public/film/img/sets/README.md` lists what
   exists and what is still to make).

## Things to know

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
