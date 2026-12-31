# Scarlet Keyframe: notes for Claude sessions

The film "Nobody's Witness" and the animatic editor it is made in. It has two cuts:
- **The Director's Export:** pictures only, the original. Never change it.
- **The Festival Cut:** video, lip sync and fixes, set in `src/data/festival-cut.json`. All work goes here.

**Then read `docs/next-session.md`** (the open work, in order). This file wins over skills and older notes; between two notes, the newer date wins.

## Keep sessions cheap

The user, 23 Dec 2026, on the rules and references: "skim them down as they eat up the session credits".
- **Search these, never read them whole:** `takes/README.md` (33,000 tokens), `scripts/festival/greybox/README.md` (20,000), `docs/festival-video-clips.md` (11,000), `README.md` (10,000), `docs/timeline-fits-video-plan.md` (6,000), `docs/festival-fixes.md` (4,500), any `references/full-notes.md`, `docs/archive/`. Grep for the shot, scene or heading, then read those lines.
- **Load a skill only for its job:** `happywan-video` to plan or make a take; `whole-shot-lipsync` to build a voice track, or check, fit or install a take. Don't load `happywan-pe-en` (15,000 tokens): its method is already in `happywan-video`'s template, so grep it.
- **Keep this file under 2,500 tokens and a skill under 4,500.** A new rule is one or two lines; its story goes in the skill's `references/` or in `docs/`.
- The long versions, with the user's words and the reasons: `docs/archive/claude-md-2026-12-23.md` and each skill's `references/full-notes.md`.

## Spending credits

- Generations spend the user's ElevenLabs credits, and the balance can't be read (ask). Price with `estimate_only`, make one take per exchange or shot, and never call a generation again to retry: it charges again.
- **Show the shots first.** Before any video, send a take sheet (`scripts/festival/take-sheet.ts`): the shots, the pictures each route sends, cuts, cameras, length and price. Ask about anything in a picture that needs the user's call, and wait for their suggestions. Raw takes go to them first: **no edit to a downloaded clip** (trim, fix, reframe, upscale, install) until they have watched it.
- **Double-check every shot.** Read each picture and line against the story's order: who is there (people vanish between the stills), one face per person, masks, hands, props, sides. Leave out any shot you aren't sure of.
- The work is video, not stills. Make a still only where it keeps a video coherent: an empty room, a character sheet, a start frame.
- When testing models, give each a different scene, so every clip can go into the film.

## The film

- **You are its creative director** (the user, 30 Dec 2026: "no need to go 100% by my shot list"): the list is a guide, so merge, drop, reorder or add shots where the scene plays better. The story's facts, every line, the music, the credit rules and their look at each raw clip stay.
- **Never remove a line or music unless the user asks.** Then first confirm exactly which one (who, the words, the scene). A removed line takes its subtitle with it (`removeClips` + `removeCaptions`). A rewritten line is `textPatches` + its new voice in `clipPatches`; a new line is `voices` + `textPatches`. Fitting lines to a take moves the gaps, never the words.
- **The take decides the shot's length.** Never pad it with held frames, change its speed, or let a shot outlast its clip. A line or sound that a shorter shot would cut goes in `lCuts` and plays on over the next shot.
- **Pauses.** Hold about half a second after a line unless the next person speaks sooner. If the take is too short, the breath plays on the next picture, never on a frozen face.
- **Same picture, one clip.** Neighbouring shots on one picture are one take (`sameRun` in `shot-info.ts`; the take sheet flags runs that cross scenes).
- **Sync.** Lip-sync clips play muted over the film's own voice clips, with their timing in `lipSyncTimings`. If the sync test fails, put the line back or remake the take; never re-record the timing just to pass.
- **Own colours, own framing.** No grade, noir light, vignette, grain, light shafts, glows, flares, fog, drawn rain or particles on anything, and no added camera move on a clip (`applyFestivalFinish`; the festival test enforces it). The rain is in the pictures, the clips and the sound.
- `shotPictures` gives one shot its own picture; `pictureReplacements` changes a picture everywhere it shows.
- **Voice choices go to the user as plain numbered MP3s,** no video around them.
- **Known problems and the user's review notes** are in `docs/festival-fixes.md`: search it for the shot before remaking anything.
- **The user edits the cut in the editor, and those edits live in their browser.** New `festival-cut.json` data on main rebuilds the cut and keeps their version only as the snapshot "Before the Festival Cut update"; nothing is merged. When you merge a data change, tell them, and ask them to export their edits first (Export > Portable Bundle) so they can be folded in.

## Video: HappyWan only

Load the `happywan-video` skill before any video work. In every take:
- **Model:** `happy-wan` **at 480p** (the user, 30 Dec 2026: "480 is good - cos i can redo the videos at cheaper costs"), about 303 credits a second, through the ElevenLabs connector, for dialogue, action and empty shots alike. No other model unless the user names one. **No upscaling for now:** takes go in the film at 480p, and Topaz Proteus (about 90 a second) waits for the end of the film or the user's word. 720p costs double and 1080p four times as much: only if they ask.
- **One long take, up to 45 s,** for a whole scene in one place, not several short ones: it "keeps more consistent" (45 s at 480p came back whole in 13 minutes).
- **Route 2 is the default:** the only references are the empty sets and the cast heads, never a board of a shot. Every shot, cut, camera move, phrase, prop and gesture is written in words. Show both routes on the sheet and let the user pick. A character with no cast picture in the scene's look gets a character sheet first.
- **Spatial awareness:** map the room in the prompt: who is where (left or right of frame, near or far), which way they face, whom they look at, who holds each prop, where each camera stands, where people come in and leave. Keep the 180° line. Cars keep left (Japan).
- **Lips follow the sound exactly:** give every line its speaker, words and times, at least 0.4 s after a cut, with the lips closed outside it. Check with `lips_by_shot.py` before the user sees the take.
- **Rain** in every outside prompt: falling, the street wet and shining, and in the sound line. Scene 98 has none.
- **Cinematic:** say the word, and give each shot its camera in film words (angle, height, lens, a move where it helps). The camera choices are ours. Leave film grain out of the prompt altogether, and don't ask for a grade.
- **3D sets** (`scripts/festival/greybox/`; `scenes.md` says which): use one when positions are hard to hold in words, not before every take.
- **A mistake in a take:** use a part of a take we have (`docs/spare-takes.md`), then HappyWan Edit, before a remake. **Too long for one take:** split an exchange where the speaker changes; carry a run without dialogue on with HappyWan Extend.

## Keeping things, and finishing

- **Keep every take, sketch, plan, sheet and 3D layout;** the scratchpad goes when the session ends. A raw take the film doesn't hold whole goes in `takes/<folder>/` with a line in `takes/README.md`; 3D models in `scripts/festival/greybox/`, their renders in `takes/greybox-guides/`, set plans in `public/film/img/sets/<place>/`, the rest in `takes/plans-and-sketches/`. Scratch renders aren't kept.
- **Storage:** the repository is over 4 GB (100 MB a file at most), so don't re-commit large media without need. Keep `exports/nobodys-witness.reel.json`: the Director's Export is rebuilt from it, and tests read it.
- **After installing a clip:** `npm run build:festival-cut`, then `npx vite-node` on `scripts/festival/pin-clip-shots.ts`, `audit-video-fit.ts` and `video-map.ts`. To look at the finished scene with its mix and subtitles: `python3 scripts/festival/scene_preview.py <first shot> <last shot> <out.mp4>`.
- **Before a PR:** `npm run build:festival-cut` and `npx vitest run` (quicker as `--shard=1/2` and `--shard=2/2` side by side).
- **The editor** (light copies for smooth playback, the V2 Fill row, a video's own sound) is described in `README.md`: search it by heading.
