# Scarlet Keyframe: notes for Claude sessions

This repo is the Scarlet Keyframe animatic editor and the film "Nobody's Witness". It has two cuts:
- **The Director's Export** is pictures only. It's the original; leave it as it is.
- **The Festival Cut** adds video, lip sync and fixes, set in `src/data/festival-cut.json`.

## Video work: read the skill first

Before generating or installing any video, read the skill that fits. Each holds the user's tested method, the scores, the
prices and the install scripts:
- **Lip sync, talking shots, dialogue:** `.claude/skills/whole-shot-lipsync/SKILL.md`. **MiniMax H3 (`minimax-h3`, 768p) is the default (the user's choice, Dec 2026: "10/10 for the price… that's the one from now on").** Give it the scene's pictures as references and one track of the exchange (room tone in the gaps), name each character and give each picture a job, say where it is (Tokyo, the district) and, for an outside shot, that it's raining, name the props that matter, and time every phrase and every cut in the prompt. Send the user the raw takes before installing any. Up to 15 s a take. It keeps the track as its sound and cuts on time. HeyGen Avatar 6 Turbo is the fallback (one picture, no cuts). Then the mouth and sound checks.
- **Motion clips (Kling, LTX, Gemini, MiniMax), a clip's own sound, one clip over several shots:** `.claude/skills/kling-video/SKILL.md`. MiniMax H3 works for shots without characters too (the user, Dec 2026).
- **Dialogue scenes with references in `public/film/img/vid_references`:** one generation per exchange, not one clip per beat. Upload all the scene's reference shots and one track with the whole exchange, and prompt who speaks and where the cuts fall. See "One generation per exchange" in the lip-sync skill.
- **Seedance (several pictures and a track in one generation, timed cuts, editing or extending a clip):** `.claude/skills/seedance-video/SKILL.md`. Bind each picture and the track to a named person in the prompt with reference parts, write each line's words in `{ }`, and direct the acting with visible cues, not force verbs.

**Known problems to fix later:** `docs/festival-fixes.md` holds the user's review notes on installed shots and open story questions. Check it before remaking a shot.

**Timeline fits video (plan, Dec 2026):** the user would rather change the timeline to fit each take than bend takes to fit their shots ("i want smooth cuts not pauses you see"). `docs/timeline-fits-video-plan.md` holds the audit, the proposed rule, the code work and the decisions the user still has to make. The audit found 26 frozen endings before cuts, 18 s in all. Until those decisions are made, don't pad a take with held frames and don't let a shot outlast its clip. After installing any clip, run `npx vite-node scripts/festival/audit-video-fit.ts`.

## Rules that hold across sessions

- **Credits.** Generations spend the user's ElevenLabs credits. Price first with `estimate_only`, make one take per shot, and never call a generation again to retry. When testing models, give each a different scene, so every test clip can go into the film.
- **Never remove a line or music unless the user asks.** No voice or music clip is taken out of the film on Claude's own judgement. When the user asks for one to go, first confirm with them exactly which line (who says it, the words, the scene) before removing it. A removed voice line takes its subtitle with it (`removeClips` plus `removeCaptions`), and the festival test enforces that. A rewritten line goes in `textPatches`, with its new voice file in `clipPatches`. A new line (one the user's story fix adds) goes in `voices`, with its subtitle in `textPatches`.
- **Sync.** Lip-sync clips play muted over the film's own voice clips, and each clip's line timing is recorded in `lipSyncTimings`. If the festival test "keeps every lip sync in step with its voice" fails, an edit has moved a line under a lip sync. Put the line back, or remake that lip sync.
- **Same picture, one clip.** Before making any video, check `sameRun` in `shot-info.ts`. Neighbouring shots on the same picture are merged into ONE clip, laid across them with `install_run_clip.py`, never a clip per shot.
- **Rain outside.** Every video prompt for an outside shot mentions the rain (the user, Dec 2026). Say it is falling and the street is wet and shining, and put rain in the prompt's sound line. Where the story has the rain stopped (scene 98, "the rain has stopped"), say that instead: wet streets, puddles, dripping eaves.
- **No grade, noir lighting, vignette or light shafts.** The Festival Cut plays every picture and clip in its own colours and light (the user, Dec 2026: "remove all the noir lighting effects on festival version", "and any color grading", "remove vignette and light shafts"). `applyFestivalFinish` takes every colour grade, film-stock grade, noir light (eye light, blind slats, key slash, rim light) and vignette off every scene and shot, and switches light shafts off (`volumetricShafts: false`: a shot with lights draws them unless told not to). The festival test enforces it. Don't add them back, and don't ask a video model for a grade. Grain, lamp glows and lens flares stay. The Director's Export keeps its own.
- **Pauses.** Never cut away the moment someone finishes talking. Hold about half a second after a line, unless the next person speaks sooner (see "A breath after the line" in the lip-sync skill).
- **Storage.** The repo is about 2.2 GB on GitHub (Nov 2026; recommended under 1 GB, strongly under 5 GB; 100 MB per file). Every re-encoded clip or picture adds a new copy to history, so don't re-commit large media without need. Keep `exports/nobodys-witness.reel.json` (71 MB): the Director's Export is rebuilt from it (`npm run hardwire:export`) and tests read it. Deleting it wouldn't shrink the history anyway.
- **Before a PR.** Run `npm run build:festival-cut` and `npx vitest run`.
