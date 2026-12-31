> **The long version, moved here whole on 23 Dec 2026.** The working page is `../SKILL.md`; this one holds the tests, the reasons and the user's words. Search it, don't read it whole (15,000 tokens). Where the two differ, `SKILL.md` and `/CLAUDE.md` win. Known to be out of date here: HappyWan Extend at 1080p (every take is 720p now). `examples/` is one folder up.

# HappyWan video: the only method (from Dec 2026)

**HappyWan (`happy-wan`) with Route 2 references is how video is made from now on, and the only way.** The user, 12 Dec 2026: "in the future the whole movie will be done using this video technique… we'll do a scene at a time", and on the first Route 2 take (scene 10's photographs): "thats the best video method we have used to date its really good". 21 Dec 2026: "the skill should only list happywan", "MiniMax H3, HeyGen are no longer fallbacks".

One HappyWan take covers one dialogue exchange or a run of consecutive shots, whatever the shots are (one shot, a shot/reverse-shot, several rooms). It cuts where the prompt says, lip-syncs every on-camera speaker to the voice track, and takes its own sound from the track.

**What this skill supersedes.** Before Dec 2026 other skills (`whole-shot-lipsync`, `kling-video`, `seedance-video`) and CLAUDE.md named other video models as the default or a fallback. **None is used any more: there are no fallbacks** (unless the user names a model). Those folders stay only for the scripts this method runs (`shot-info.ts`, `shot-voice-track.ts`, the installers, `lips_by_shot.py`, `fit-to-take/`) and as the history of the clips already in the film. Anything in another skill or in old notes that names another model, or says to make "ONE clip per shot" with one picture, is older than this method. Where documents disagree, the newer date wins, and this skill + CLAUDE.md are newer than the rest.

## The method at a glance

1. **Pick the shots.** `shot-info.ts` around the exchange; `sameRun` shows same-picture runs (merge them). Take a sheet, show the user, wait for their suggestions (CLAUDE.md: show the shots before generating).
2. **Build one track for the whole take:** `shot-voice-track.ts <first beat> <speaker>+<speaker> <out.mp3> --to <last beat>`. Both voices at their film times, room tone in the gaps. (At least a near-silent track fails on HappyWan: always lay room tone or weather under it.)
3. **Pick Route 2 references:** the empty room(s) and the cast heads on plain grey. Show both routes on the sheet if the room is not ready.
   **Character sheet first** (the user, 21 Dec 2026: "actually create a character ref first - isnt that in the wan skill?"): every character on screen needs a cast picture in the look they wear in the scene (`public/film/img/cast/README.md`). If the look is missing, make it before the take (below, "Character sheets").
4. **Write the prompt** with the `happywan-pe-en` skill's method, in its four parts (next section and the template below): each reference's job, the room map and spatial awareness, every shot with `Shot N [a–bs]:`, every line timed, each shot's camera (the choices are ours to make), the sound, and "keep the faces, hair and clothes exactly as in the references".
5. **Generate one take.** `creative_create_flow`, attach the pictures and track by raw GitHub URL at a commit, add a `video-generation` node with `model_id: "happy-wan"`, `model_parameters: {"resolution": "720p", "aspect_ratio": "16:9", "duration_secs": N, "generate_audio": true}`, connect the pictures to `reference_images` and the track to `reference_audios` (**not** `connect_from`, which wires `start_frame`), set the prompt as a parts list (`text`, `image_reference`, `audio_reference` with the node ids), price with `estimate_only`, run once. One take per exchange: never call a generation again to retry.
6. **Look at the take, send it to the user raw, then fit and install.**
   - `review.py <take> <sheet.jpg> <times...>` and `cuts.py <take> <expected s>...` (in `scripts/festival/fit-to-take/`) show the rooms, faces, props and where the model actually cut.
   - Fit the film's lines to the take: `scripts/festival/fit-to-take/` (`dump-runs.ts` → `phrases.py` → `repace.py` → `slide.py` → `merge.py`). HappyWan's sound moves the lines by 0–3 s; the film plays the take muted over its own voice files, so the lines move to where the take says them (never the words, only the gaps).
   - Install: `install_run_clip.py <take> <slug> <shots...> --any --lipsync <work>/plan-out/<name>-voices.wav` (pieces laid over the shots' exact frames; the shots are already fitted by `merge.py`'s `retimeShots`), or `install_clip.py <track.mp3> <take> <slug>` for a single shot.
   - `npm run build:festival-cut`, `audit-video-fit.ts`, `npx vitest run src/core/festival-cut.test.ts`. Keep the raw take in `takes/` unless the film holds it whole.

## Writing the prompt: the `happywan-pe-en` skill (21 Dec 2026)

HappyWan's own prompt guide is installed as the skill `happywan-pe-en` (`.agents/skills/happywan-pe-en/SKILL.md`, linked from `.claude/skills/`, its source pinned in `skills-lock.json`; installed from www.happywan.com on the user's request). **The user, 21 Dec 2026: "only use the skills prompting and use with elevenlabs".** So:
- **Use it to write the prompt, and only for that.** Every take is still made through the ElevenLabs connector as this skill says (flow, `happy-wan` node, references wired to `reference_images` / `reference_audios`, `estimate_only`, one run), never through HappyWan's own site, app or API.
- **Skip its other parts:** its "Check for updates" step (it runs `npx skills update`; update it only when the user asks), and its settings and media limits, which are HappyWan's own app's. The node's own fields and limits apply (`creative_get_model_schema`, or read the node back): `duration_secs` 2–45 whole seconds, `aspect_ratio` `16:9`, `resolution` `720p` (the user, 21 Dec 2026: first "you better do the rest at a higher resolution as upscaling after is expensive", then, once 1080p was priced at exactly twice 720p, "just carry on with 720 then"; ask before using 1080p), `generate_audio`.
- **Its tags are our parts.** Where it writes `@Image1` or `@Audio1`, our prompt has an `image_reference` or `audio_reference` part naming that reference's node (a reference video likewise; check the part's type on the node before the first use), in the order the references are wired.
- **Where it disagrees with CLAUDE.md or this skill, ours wins:** no film look or colour grade unless the user asks (it suggests describing film looks), and nothing about grain either way (the takes have their own grain: the user, 21 Dec 2026); rain in every outside shot; Route 2 when the sets exist; no grey-box stills sent (a guide video only); the lip rules for every line.

What it adds, and we now do in every prompt:
- **Four parts:** `[Overview]` (one sentence: what happens and how it ends), `[Reference assets]` (one line per reference: what it supplies, to whom, in which shots), `[Overall direction]` (the place and its landmarks, i.e. our room map; the people, their clothes and props; the look; the rules for the whole take: sound, camera approach, what stays the same) and `[Shot plan]` (per shot: who is where, facing and looking where, holding what; the action as start, trigger, action, result; the camera; the sound).
- **Several views of one person are bound together** ("these three pictures show the same woman, Vera: … from the front, … from behind, … a close-up of her face"), and a shot from behind or a turn gets a back or side view: a front head alone leaves the back to guesswork.
- **Every exclusion says what stays:** "No music, no voices. Keep the rain, her heels and her breathing."
- **Words on screen are named separately** ("the only words on screen are on her phone in shot 3: ISHIDA"), with a picture of the screen.
- **Dense speech is flagged:** no more than about five English words a second of speaking; a line denser than that needs a longer window.
- **A move is described by what the viewer sees:** where the camera starts and ends, its speed, the shake of a handheld, what blurs and what stays sharp.
- **Settings go outside the prompt**, in the node's fields. Our opening line still names the cuts and their times, which has kept them on time.

First used: Vera's run, b6–b14, one 45 s take (`takes/plans-and-sketches/bad-guy-run45-prompt.md`).

## Length, price and render time

- **Cost:** 720p (the user, 21 Dec 2026: "just carry on with 720 then", after 1080p was priced at exactly twice 720p: 1,212 credits a second, 29 s = 35,144; ask before using 1080p). Price each take with `estimate_only`. At 720p it is about **606 credits a second**: 8,483 for 14 s, 18,178 for 30 s, 19,996 for 33 s. The `estimate_only` figure is the price. Early takes were charged half; count the full rate.
- **Lengths:** `duration_secs` accepts 5, 10, 15, 20, 30 and 45, and other whole seconds too (14, 16, 19, 26, 29, 33 have all worked).
- **Render time:** 15 s took about 15 minutes; 21 s or less has always finished (8–20 min). 30 s about 23 min; 33 s about 28 min; the inn's 44 s take A finished in about 13.
- **Take up to 45 s (the model's maximum).** The user (14 Dec 2026): "45s for happy wan" — use the full length when an exchange needs it rather than splitting it. Some long tries did time out ("Timed out while processing" after 30–35 min: two 45 s tries of scene 98 and the inn's 38 s call), so if one times out, split the exchange where one speaker hands over to the other. Scene 6's 39 s take 2 timed out too (20 Dec 2026), while its 38 s take 1 had finished; split at its middle cut into 23 s and 17 s, both halves finished (`takes/plans-and-sketches/s6-take2a-prompt.md`, `s6-take2b-prompt.md`). The user thinks the model is slow because it is new and busy.
- **Sound** is free on HappyWan (`generate_audio: true`). It follows the track, but it is the model's own copy of it: words land 0 to 3.1 s from the track's times and a line can come out shorter or re-voiced. That's why the lines are fitted to the take afterwards. Its lips can also lead its own sound by about 0.15 s (scene 6 take 2a): place each film line by the lips, and check with `lips_by_shot.py`.
  - **The lag can change within one take.** Scene 6 take 5 (14 s, 21 Dec 2026) said its first lines 0.55–0.7 s behind the track, the middle ones 0.35–0.5 s behind and the last one on time. Fit each line by its own phrases, never with one offset for the whole take.
  - **A line that opens on a hum fools the sound match.** Vera's "Mmm… normal." starts with a closed-lip hum, loudest in the film's file, so the match lined the hum up with the take's vowels and put the line 0.32 s late. When the sound match and the lips disagree, place the line by the lip shapes (a round "o", an open "a") and set its `lag` by hand.
  - **Silent parted lips read as "early".** A hesitation with the lips parted before a line (Vera before "Thursday." and "Normal.") reads "early" or "unclear" in `lips_by_shot.py`, and so does a voices-only wav with digital silence between its lines. Look at the frames with `--show` before trusting either verdict.
- **A take's own effects can go into the film.** The film keeps its own mix (the take plays muted), but a sound the take gets right can be lifted out on its own. The user, 20 Dec 2026, on scene 6 take 1's cup: "we have cup sound on original can we just add a cup sound. and keep the films original mix". To lift one:
  - cut a short piece of the raw take around the sound (3 ms fade in, a short fade out) and save it in `public/film/sfx/festival/`;
  - add it as an `sfx` entry on the shot where it happens, with `offsetMs` = its time in the take minus that shot's start in the take;
  - set `gain` so it sits against the nearest line as it did in the take.

  The cup: `tea-cup-down.mp3`, `fc_sfx_35` on nw_b119 (`takes/plans-and-sketches/s6-take1-prompt.md`). Noise reduction (`afftdn`) didn't help: it hardly lowered the room under the click, and it moved the sound 25 ms late.
- **In a single, keep the off-screen voice out of the track** (20 Dec 2026). HappyWan puts any voice in the track on the face it shows, whatever the prompt says: in scene 6 take 3, Ishida's single, he mouthed Vera's off-screen "No." (the user: "in first clip there he says veras line "no""). The whole-take lip check still read "in step", because `lips_by_shot.py` can't tell whose voice it is: look with `--show` wherever someone speaks off screen.
  - So for any shot that shows one face while the other person speaks, swap the off-screen lines in the track for the room's own tone (crossfade a quiet stretch of the same track over them; times stay put), and say in the prompt that the other person speaks off screen, unheard, while the face on screen keeps its mouth closed. The film's own voices still play those lines. Two-shots keep both voices. Scene 6's takes 2a and 2b were made this way (`takes/plans-and-sketches/s6-take2a-track.mp3`, `s6-take2b-track.mp3`).
  - If a take already has it, cut to the listener rather than remaking it (the user: "maybe it can just cut to her listening"). Scene 6's nw_b151 now cuts to 20 frames of Vera from take 1: she listens, then her mouth opens on the "No." (moved 7 frames to meet it), and the cut back to Ishida comes after his mouth has closed. No credits spent (`takes/plans-and-sketches/s6-take3-prompt.md`).

## Route 2: empty sets + cast heads (the default references)

The user's method, first used for the roadside inn and scene 10. The model is given **no board of any shot**. It gets:
- **the place, empty**: a wide picture of the set from each direction a camera looks (for outside scenes, a map/aerial of the whole place plus the two directions, e.g. `public/film/img/sets/backstreet-kanda-night/{aerial,north,south}.jpg`);
- **the people**: each character's cast head on plain grey (`public/film/img/cast/<id>/...-head.jpg`), cast as "Use it only for her face, hair and clothes, never for its plain grey studio background".

**Map the room before the prompt, with the 3D world map when it helps** (the user, 22 Dec 2026: "no need for 3d check - just go by what you think best - 3d was just a mock up", then "3D checks are useful sometimes for some things so don't block there use"; this replaces the 21 Dec rule to start every take from it):
1. Plan from the scene's own pictures and the takes already in the film: sides, doors, windows, props, who sits where, each shot's camera, and the directions people move (Vera runs EAST from the hotel to the viaduct). Where the pictures disagree, choose what serves the scene and say so on the take sheet.
2. Open the scene's grey-box set where positions are hard to hold in words: several people moving, sides and eyelines across takes made apart, a direction of travel, an empty set's layout, a guide video. Every place in the film is a set in `scripts/festival/greybox/`, put together as one Tokyo (`world.js`, 25 sets) and the Boso coast (`boso.js`); `scenes.md` there says which set holds the scene. Fix only what would mislead the prompt.
3. When a set was used, its plan or a render from a shot's camera can go on the take sheet with `--map` (grey cards, never sent). Don't send the model a still of the grey box; a guide video is the only grey-box reference it gets (below).

Photos are indexed in `public/film/img/sets/README.md` / `cast/README.md` with `index.json` beside them. Making a new empty room is a Nano Banana 3 edit of the scene's best board (or a clean board from the existing art); put it under `sets/<place>/` with an entry in the README + index.

**Character sheets** (the user, 21 Dec 2026: "actually create a character ref first", "use nano banana 3 if so"). A look with no cast picture gets one before its take: a Nano Banana 3 (`gemini-nano-banana-3`, 16:9, 4K, `thinking_level` high, about 1,400 credits) sheet on plain mid-grey, with a head-and-shoulders close-up in the left third and the same person full length from the front, from one side (the side the cameras see: for Vera running east with the camera on the road side, her right) and from behind, at one scale, hands empty, no text or labels. This is what HappyWan's own guide asks for (`happywan-pe-en`: a clear face photo for close-ups; front, profile and back views when a shot turns or follows someone).
- **Source it from the film's best pictures of that look, and let the user pick them.** For Vera's wine-red dress they chose the lipstick at the mirror and the room shots of scene 65 over the run's own boards ("they are better look of her"). Give the shoes and any bag from the scene's own boards.
- **The look's make-up and details as the scene has them** (the user: "make her have lipstick on" "in the character sheet"). Keep the person dry and neat; a take in the rain says how wet they get, in words.
- Cut the close-up panel out as `<look>-head.jpg` (for close-ups) and keep the whole sheet as `<look>-sheet.jpg`; index both in `cast/README.md` + `index.json`, and put the prompt in `takes/plans-and-sketches/`.
- In the prompt, bind the views to one person: "[sheet] is Vera, a character sheet: on the left a close-up of her face, then the same woman full length from the front, from her right side and from behind. All four show one woman. Use it for her face, … never for its plain grey studio background."
- First: `nw_vera/dress-sheet.jpg` and `dress-head.jpg` (`takes/plans-and-sketches/vera-dress-sheet-prompt.md`), made while the run's 45 s take was already rendering on the boards.

**Each picture gets a job in the prompt** (the worked prompts in `examples/` show the style):
`[picture: \`public/film/img/sets/jack-office-night/wide-stairs.jpg\`] is Jack's office, empty: use it for the room, the desk, the green lamp, the telephone… Nobody is in it; Vera and Jack are added as described.`
`[picture: \`public/film/img/cast/nw_vera/coat-head.jpg\`] is Vera: a locked reference for her face, hair, black coat and cream roll-neck. Use it only for her, never for its plain grey studio background.`
`[track: \`the track (shot-voice-track.ts, above)\`] is the scene's dialogue: … Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable…`

**Route 1 (the boards)** is the old way: give the model each shot's own still. It is still offered on the sheet for a scene whose empty sets are not ready, and works for a one-room scene with one or two characters. Prefer Route 2 whenever the sets exist: the user asked for it, and it stops boards with the wrong number of people, wrong sides or built-in props from leaking into the take.

**Route 2 rules learned in the tests (see `examples/` and the history in `whole-shot-lipsync/SKILL.md`):**
- **Write the whole shot in words.** Since no board is sent, every cut, framing, camera move, action, prop and time must be in the prompt. The prompt is the storyboard.
- **The room map in the opening lines** (spatial awareness, the user Dec 2026): name the room's fixed points, who is where (left/right of frame, near/far), which way each faces and looks, where each prop is and who holds it, where each camera stands per shot, and where people enter and leave. Keep the 180° line.
- **Ask for the pace** and force real-time speed: end with "All movement is at natural, real-time speed, never sped up…". "Walks fast" made Mara rush in; "hurries" made the old man jog; "barely" read as nothing.
- **Timed lines in the shot text** (from the track): `From 2.55 to 3.35 seconds Vera says quietly: "That's us."` The model's cuts land within about 0.1 s of the asked times, unless an action runs long.
- **A shooting can be blocked** ("may violate our Terms of Service"): keep the gun and the shot off screen, cut away to a face or the rain on the sound of it. Refusals aren't charged, but don't keep retrying (one take per shot).
- **Masks need a picture, not only words** (the raid take, 12 Dec 2026). Scene 1's men wear black balaclavas (the user, 15 Dec 2026: "make sure prompted as wearing balaclavas"): give the take a head reference of a man in a black balaclava, let the grey-box figures wear them, and say it for each man in every shot.
- **Don't ask for an over-the-shoulder shot** (it drew two Jacks). Ask for the person alone, from the side or the front.
- **A phone call cuts to both ends:** plan both rooms and both heads, cut to each speaker on their lines, or make each end its own take.
- **Say who holds each prop** and what the hands do; props drift otherwise. **"A prop that arrives must arrive on screen"** — if a line brings something in, the room's first picture must not already show it.
- **Give the model a picture of every photograph, document or screen it shows up close** (20 Dec 2026). Scene 6's take 2b had Vera and the room but no picture of Mara, so the passport photo she takes from her wallet showed a child. A wrong flat prop can be fixed after the take instead of remaking it: track the card, learn its plate, put the right picture in with the hands kept in front (the user: "it has to be visually perfect"). The method and scripts: `takes/plans-and-sketches/s6-b141-passport-composite/`. Take 5 (21 Dec 2026) was given the photo as its own reference (`public/film/img/props/mara-passport-photo.jpg`: "It is a prop, not a person in the scene… Whenever the photograph is seen, it shows exactly this picture") and drew Mara's face right first time. Keep such props in `public/film/img/props/`.
- **Keep a speaking face turned slightly towards the camera**: not full profile.
- **A near-silent track fails**: always have room tone or weather under the voice (`shot-voice-track.ts` does this by default); a digital-silence track failed twice and charged twice.
- **Ask for a small gesture plainly, with its time** ("at 9.5 s he turns his head slowly to his left, then to his right, once: no"), and check it frame by frame.
- **Name each shot's camera** (the user, 21 Dec 2026: "just so we can make some of the other shots a tiny bit more cinematic"): its angle and height, the lens feel, and a move where it serves the shot (next section); otherwise "The camera is still." The Festival Cut adds no camera move to a clip (CLAUDE.md), so the take's camera is the shot's camera.
- **Rain outside** in every outside prompt (CLAUDE.md), except scene 98.
- **Join two trims of one track** by passing the file to ffmpeg twice (`-i T -i T`); one input fed to two trims came out 3.7 s long.
- **Cuts land where asked** (b251: asked 2.0/6.3/8.4, came 2.04/6.38/8.42; scene 98 take 3: 2.9/7.1/21.9 → 2.92/7.17/21.92). `cuts.py` measures them.

## Technical: the flow call (checked Dec 2026)

- `happy-wan` is on the full ElevenLabs connector. One take runs 2 to 45 s, from up to 50 reference pictures and 10 audio references. It cuts where the prompt says and lip-syncs everyone on camera.
- On a flow:
  1. `creative_create_flow`.
  2. `creative_attach_reference_file` for each picture and the track, from `raw.githubusercontent.com/.../<sha>/...` URLs (commit the files to a branch/commit first, remove the scratch folder before the PR).
  3. `creative_add_flow_node` with `node_type: "video-generation"`, `model_id: "happy-wan"`, `model_parameters: {"resolution": "720p", "aspect_ratio": "16:9", "duration_secs": N, "generate_audio": true}`.
  4. `creative_connect_flow_nodes`: each picture to `reference_images`, the track to `reference_audios`. **`connect_from` on the node wires `start_frame`/`end_frame` instead** — disconnect and reconnect with `target_port: "reference_images"`, then read the node back with `creative_get_flow_node` before running.
  5. `creative_update_node` with the prompt as a **parts list**: text parts, and `image_reference` / `audio_reference` parts naming each reference's node id. (The worked prompts in `examples/` show the exact text, with each `[picture: …]` / `[track: …]` standing for one of those parts.)
  6. `creative_run_flow_nodes` with `estimate_only`, then for real. Poll `creative_get_flow_run_status`; download the master from `creative_get_generations`' `full_res_url`.
- **Not the default in the connector's price list** — always price with `estimate_only` (free) before running.

## Installing a HappyWan take

Details for installers are in `whole-shot-lipsync/SKILL.md` ("Installing"): all four installers follow the rule **the take decides the shot's length** (`docs/timeline-fits-video-plan.md`): the held tail is dropped, the shot gets `retimeShots` (or its insert cut's `to`), never held frames. The fit helper is `scripts/festival/fit_take.py`.

- **One exchange over several shots:** `install_run_clip.py <take> <slug> <shots...> --any --lipsync <track>` after `merge.py`. Pieces go in as `videoShots` (whole shots) or `inserts` cuts (pieces `~fcN`).
- **One shot:** `install_clip.py <track.mp3> <take> <slug>` (it trims to the take's real movement and fits the shot).
- **A same-picture run:** the shots are merged into one take; `install_run_clip.py` lays the one take across them.
- **A take with no dialogue over several shots** (a run, a montage): `install_run_clip.py <take> <slug> <shots...> --any --frames <n1,n2,...>`, with each piece's frames from `cuts.py` (the first cut's frame, then the gaps between cuts, then the rest). Without `--frames` it lays the pieces on the shots' old lengths, and a long take's real cuts then flash the next shot inside each piece (Vera's run, A1, 21 Dec 2026).
- After installing: `npm run build:festival-cut`, `npx vite-node scripts/festival/audit-video-fit.ts`, `npx vitest run src/core/festival-cut.test.ts`. The installers re-pin the shots they retime.
- **Name a clip for its speakers** (`lipsync-<a>-and-<b>-<words>` or `<a>-and-<b>-…`): the sync guard reads the speakers from the name.
- **Keep the raw take:** if the film doesn't hold it whole (longer than the film's copy, a different trim, not installed), copy it to `takes/happywan-<scene>/` and add it to `takes/README.md` before the PR.

## Every kind of shot is HappyWan

- **A single face talking, close-up, one shot, however short:** a HappyWan take of it, or better, of the exchange around it.
- **A shot with no characters** (a street, a room, a prop, a car, an establishing shot): HappyWan with Route 2 references, the empty place as the reference and every movement written in words. No voice track is needed. Outside, the rain is in the prompt and its sound.
- **A big physical action:** HappyWan, with the action written out step by step, its pace given ("at natural, real-time speed") and, where positions matter, a grey-box guide video (`scripts/festival/greybox/`).

## HappyWan Extend, and HappyWan Edit for mistakes (the user, 21 Dec 2026)

The user: "we'll try using happy wan extend in future may improve outcomes"; "and happywan edit when mistakes arise". **Both were first used on Vera's run (21 Dec 2026), and both worked** (details: `takes/plans-and-sketches/bad-guy-run45-prompt.md`, "What A2 gave"):
- **Extend (take A2):** 35 s new from A1's last 2.54 s, 22,753 credits, rendered in about 16 minutes (a fresh 35 s take, A1, took about 22; 40 s and longer timed out). It opened straight on its first new shot, and every shot came as asked, at the asked times, with her face, dress and street carried on. **It gives 16 frames a second**, shown at 24 (every third frame repeats the one before), where a fresh `happy-wan` take is true 24: the motion steps slightly. The user: "i don't know if extend works well. anyway it looks ok to me". ffmpeg's motion interpolation smeared fast moves close to the lens, so A2 plays on its own frames.
- **Edit (A2's shot 7):** she ran on in both heels after losing one. The 5 s shot went to `video` and a still of her feet (left heel on, right foot bare) to `reference_images`: every frame came back with the right foot bare and nothing else moved. **6,009 credits for 5 s** (it bills the source as well as the output, about 1,212 a second), about 5 minutes. It came back 2 frames short (117 of 119) and **at true 24 fps**, so an edit also smooths a 16 fps stretch. **Its prompt can't hold `video_reference` parts** (the connector refuses them: the source is on the `video` port): write `@Video1` as plain text, and pictures as `image_reference` parts.
- **The takes' own sound under the music** (the user, on the run: "can you keep the sounds in the video as they are realistic and then just have music over top"; on the preview: "perfect"): each take's sound, levelled to -24 LUFS, plays as a festival effect on the take's first shot (`fc_sfx_36`, `fc_sfx_37`), and the film's effects and rain bed under it go in `removeClips`. The song stays as it was. **A take with lines can play its own sound too** (the user, 22 Dec 2026, on the meeting's take M2: "own sound is good"): `scripts/festival/take_sound.py` splits it into a bed without the words (an effect) and each line on its own, which goes in the film's own voice clip for that line (`clipPatches`: `src`, `durationMs`, `offsetMs`, `gain`). The subtitle and the sync test stay, the song still dips under each line, and the lips can't be out, because the voice is the one they were made with.

What the connector says (21 Dec 2026, model guide and schema):
- **`happy-wan-extend-video`** continues one source clip: wire the take (2–45 s) to `reference_videos` (required) and prompt only what happens next. `duration_secs` (2–45) is the length of the new part; the aspect follows the source; `resolution` 480p/720p/1080p (default 1080p: keep it, as for every take since 21 Dec 2026); `generate_audio` on by default.
- **Price:** the source clip is billed too, at the output rate. Extending a 20 s take by 20 s costs about 40 s of HappyWan (~24,000 credits at 720p), so price it with `estimate_only`. Sending only the take's last seconds as the source would cost less, but the model would see less of the room and the faces: test which holds better.
- **No pictures and no voice track:** its only inputs are the prompt and the source clip. The faces, room and light come from the source, but the new part's speech can't follow our track: write each line's words, speaker and time in the prompt, then fit the film's lines to the take (`scripts/festival/fit-to-take/`) and check the lips (`lips_by_shot.py`). Or extend only stretches without dialogue.
- **Where it may help:** an exchange too long for one take (a take that times out could be made shorter and then extended); the next take of a scene that must match the last one (it starts from where the last take ends); and a take that came back too short for its lines.
- **Use it for the second part of a split take** (the user, 21 Dec 2026, on Vera's run: "we probably should have used happywan extend for part b nevermind that now. just add a note for future ref"). The run's 45 s take timed out and was made as two fresh takes side by side, take A (b6–b13, 40 s) and take B (b14–b18, 25 s), each rebuilding her face, the dress, the street and the light from the pictures. Next time: make part A, check it, then make part B by extending part A, so B starts from A's last frame with everything carried on. Expect:
  - **One after the other:** part B waits for part A (and its check), so it takes longer than two takes side by side.
  - **Best for runs without dialogue** (a chase, a montage, an action beat), since the new part takes no voice track.
  - **The price:** the source is billed too. Give only part A's last few seconds (cut on its last cut) as the source to keep it down, and price it with `estimate_only`.
- **HappyWan Edit** (`happy-wan-edit-video`): **try it first when a take has a mistake, before a remake.** It re-renders a source clip with the change written in words: wire the take (2–45 s) to `video` (required; cite it as `@Video1`), and optionally the right pictures to `reference_images` (a cast head, the prop as it should look) and the track to `reference_audios`. The output is as long as the source (or up to 0.2 s shorter: install it on its own frames), so no timing moves; `resolution` 480p/720p/1080p (default 1080p: set 720p, the takes' own resolution, unless the user asks for 1080p), `generate_audio` on by default (off when the film keeps the source's sound). Price it with `estimate_only`.
  - **The kind of mistakes it's for:** a prop that came out wrong (b141's passport photograph showed a child), a second copy of a face (the inn's two Jacks, B2b), a wrong colour (scene 1 take 5's white sedan), masks that drift from shot to shot (the inn raid, E).
  - **Edit only the stretch that's wrong:** cut it out of the take on its cuts (2 s at least), name the change first and then everything that stays the same (the faces, the lips, the camera, the positions, the timing), and lay the fixed piece back over the same frames.
  - **Check it as a new take:** faces against the cast pictures, lips against the track (`lips_by_shot.py`, `sync_check.py`), and that nothing else moved. Send it to the user before installing.
- Show the user a sheet first, as for any take, and record what came back here.

## A tiny bit more cinematic (the user, 21 Dec 2026)

The user's example, for Vera's run: "Low-angle handheld follow shot behind Vera trying to break into a run in stiletto heels down a wet sidewalk, heels slipping slightly on each strike, tring to balance, soft background motion blur, 35mm film look. maybe somethig like this would be better for vera? just a thought", and "just so we can make some of the other shots a tiny bit more cinematic". What that asks of every prompt:
- **The camera, in film words, for each shot:** the angle and height (low, near the ground; eye level; high, looking down), the rig and the move where it helps (a handheld follow behind someone running; a slow push in on a realisation; a slow pan with a passing car; tracking alongside a walk), and where the move starts and ends. A still shot says so.
- **The lens feel:** close or wide, shallow focus with the background soft, motion blur from a move, what stays sharp ("the focus stays on her").
- **The body's physical truth:** weight, balance, breath, what the feet, the shoes and the ground do ("a heel slips slightly on each strike, she throws out her free arm to keep her balance").
- **Dialogue too, gently:** a slow move or a low angle is fine in a talking shot. The lip rules stay (each line timed, a speaking face turned towards the camera, no over-the-shoulder shots), and so does real-time speed.
- **The camera choices are ours to make** (the user, 21 Dec 2026: "use some creativity with it you make the camera choices"). Design each shot's camera for what the beat is about, and vary it across a sequence so it breathes: close and physical, then wide and small (one person in an empty city), then still where the action stops. Keep the 180° line, and name the choices on the take sheet so the user can change them.
- **A run of short beats is one long take** (the user, 21 Dec 2026: "maybe a 45second vid because more consitant"): a montage of 5 s beats in one place goes into a single take of up to 45 s with a hard cut on each beat, so the face, the clothes, the street and the light stay the same across all of them. Use each beat's board where it helps (front, back and face views of the person, a prop's screen), and write the rest in words.
- **Say "cinematic" in every HappyWan prompt** (the user, 21 Dec 2026: "make sure cinematic is in the happywan prompt"): in the `[Overview]` ("A cinematic night-time chase from a feature film…") and in the look line of `[Overall direction]` ("Cinematic and photorealistic, in the street's own light…"). Keep the exclusions next to it so the word means camera, lens and light only: "the full 16:9 frame, no letterbox bars; no added colour grade" (the app adds the letterbox, and the Festival Cut has no grades).
- **"35mm film look":** taken as the lens feel, "a natural, slightly wide lens; shallow focus in the close shots", with "no added colour grade", because grades left the Festival Cut (21 Dec 2026). Ask for a film stock's colour only if the user says so.
- **Never write "no film grain"** (the user, 21 Dec 2026: "in future don't prompt no film grain. i removed from film because the videos have it"). The takes carry their own grain, which is why the cut's added grain went; leave grain out of the prompt either way. Prompts before this date (take 1 of Vera's run, the character sheet) still say it.
- **First planned:** Vera's run, `nw_song_b6`–`nw_song_b14`, one 45 s take with nine cameras (`takes/plans-and-sketches/bad-guy-run45-prompt.md` and `-sheet.jpg`); shot 2 is the user's low follow from behind, rendered first from the 3D run route (`run.js` shot `s73-follow`, `bad-guy-b7-follow-*`). Generated 21 Dec 2026 on the boards (27,267 credits); the character sheet came after it had started, so a take 2 with the sheet and "cinematic" is built and priced on the same flow (node `Da1xNWto6d75Mq2TGbop`), to run only if take 1's Vera doesn't hold.

## Prompt template (Route 2)

In the `happywan-pe-en` skill's four parts (21 Dec 2026). The worked, as-sent examples below are older and put the place first and the references after it; they hold the same content and worked well: `examples/happywan-route2-s10-b251.md` (scene 10 photographs, 14 s, four cuts, 8,483 credits), `examples/happywan-route2-inn-a.md` (inn take A, 44 s), `examples/happywan-route2-inn-c.md`. The first prompt in the four parts: `takes/plans-and-sketches/bad-guy-run45-prompt.md`.

````text
[Overview]
A cinematic [tone] scene from a feature film: one take with hard cuts between K shots, at <t1>, <t2> … seconds. [One sentence: what happens, and how it ends.]

[Reference assets]
[picture: `public/film/img/sets/<place>/wide.jpg`] is [the place], empty: use it for [the room and its contents] throughout. Nobody is in it; [the characters] are added as described.
[picture: `public/film/img/cast/<id>/<head>.jpg`] is [Name]: use it only for [his/her] face, hair and clothes, never for its plain grey studio background. [A character sheet: "[sheet] is [Name], a character sheet: on the left a close-up of [her] face, then the same [woman] full length from the front, from [her] right side and from behind. All four show one [woman]."] [Several views of one person: "These pictures show the same woman, [Name]: … from the front, … from behind."]
[picture: a prop, photograph or screen seen up close] is [the prop]: [who holds it, in which shots; "whenever it is seen, it shows exactly this picture"].
[track: `the track (shot-voice-track.ts, above)`] is the scene's dialogue: [Name]'s and [Name]'s own voices over [the scene's quiet]. Play it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

[Overall direction]
[The place], [city, district], [time of day]. [Outside: "Rain is falling hard; the street is wet and shining, every light reflected in it."] The room map: [the fixed points and light: the desk, the lamp, the window, the door, the counter…]; [who is where: left/right of frame, near/far, facing what, looking at whom]; [where people enter and leave]. [Character] is … (age, hair, clothes, bearing). [Character 2] is … The props: [each prop, where it is, who holds it from which shot on; prints/pictures are still: "nobody in it moves or speaks"]. Nobody else is in the room. Keep [both] faces, hair and clothes exactly as in the references. Cinematic and photorealistic, in the place's own light: the full 16:9 frame, no letterbox bars; no added colour grade. No subtitles or captions[; the only words on screen are …]. [The camera moves only as each shot says / The camera stays still in every shot.] All movement is at natural, real-time speed, never sped up: people walk at a normal, steady walking pace unless a shot says they run.
Voices: only the [two] voices in the dialogue track, at its times. Sound: [the scene's own sounds: rain on the roof, a train, the room's quiet]. No music.

[Shot plan]
Shot 1 [0-<t>s]: [shot size and subject; the camera: angle, height, lens feel; still, or the move and where it starts and ends: "a low-angle handheld follow shot behind her"]. [Who is where, facing and looking where, holding what.] [The action: start, trigger, action, result.] From <a> to <b> seconds [Name] says quietly: "<line>" ([her] lips form every word from <a> to <b>; closed before and after).
Shot 2 [<t>-<t2>s]: Hard cut. [Shot size and camera.] …
…
````

## Grey-box guides as a reference video (trial, Dec 2026)

`scripts/festival/greybox/` renders a rough 3D rehearsal of a shot or a whole take; wire it to `reference_videos`. Every place now has a set to rehearse in (the 3D world map, 21 Dec 2026: `scenes.md` in that folder). Why and how
we use it (the user's six points: continuity, plans, sets, action, animatics, start and end frames) is in its README.
It is billed for its own full length at the take's rate: (take + guide) x ~606 credits a second.
- **b24-b25 (4 s, no dialogue):** followed the guide closely; installed ("perfect").
- **T6, b39-b42 (18 s, four lines, 21,814 credits):** blocking, cuts, cameras and props matched the guide, but the lip sync
  failed. Mara's "Have what? I don't -" barely moves her lips, and Sakai's mouth runs about 1.5 s early (`lips_by_shot.py`).
  The sound was kept: three lines match our track exactly (r 0.99) and Sakai's is there but slightly reshaped (r 0.45);
  only the lips failed (the user: "the sound is there just not the lipsyncing"). Why it went wrong:
  1. The prompt said to match the rehearsal "exactly", and the grey figures never speak: their faces are still. The guide
     told the model nobody talks while the track said they do.
  2. Her line started 0.1 s after the cut, with no lead-in for the face.
  3. Two voices sat in one track with lines close together, so the model had to guess who speaks when.
- **Next time with dialogue:**
  - Make the guide figures talk. A plain dark mouth block on the face patch should open with the speaker's line, driven by
    the line's loudness, with no other detail.
  - Write in the prompt that the rehearsal shows where people are, not their faces, and that the lips follow the track.
    In each shot's text, name the speaker's mouth with the words and times ("From 13.7 to 15.6 s her lips form every
    word of 'Have what? I don't -'; before 13.7 and after 15.6 her mouth is closed"), not only the line.
  - Start each line at least 0.4 s after a cut.
  - Name the words and the speaker for every line (already done).
  - Try one audio reference per speaker if the mixed track fails again.
- **T6 in the film (15 Dec 2026):** first only shots 1 to 3 went in, with the old b42 lip sync kept for the two lines. Its
  look (another jacket, another street) broke the cut (the user: "b39 to b42 cut dosent work. style change in video"),
  so T6 went in whole, its lines where its own sound has them. The fix to try for the lips is a video lip-sync model run
  over the raw take's shots 4 and 5 (the user: "maybe run the old one through a lipsync model later"). Never mix a
  take with an older clip of the same exchange: costume, set and light all change at the cut.

## Detailed notes from the tests (Dec 2026)

These are the original notes, kept as written; paths to the fit scripts are `scripts/festival/fit-to-take/`.


### HappyWan: long takes with cuts (tested Dec 2026)

`happy-wan` is on the full ElevenLabs connector. One take runs 2 to 45 s, from up to 50 reference pictures and 10 audio references. It cuts where the prompt says and lip-syncs everyone on camera to the track.
- **On a flow:**
  1. `creative_create_flow`.
  2. `creative_attach_reference_file` for each picture and the track, from raw.githubusercontent.com URLs at a commit.
  3. `creative_add_flow_node` with `node_type: "video-generation"`, `model_id: "happy-wan"` and `model_parameters: {"resolution": "720p", "aspect_ratio": "16:9", "duration_secs": N, "generate_audio": true}`.
  4. `creative_connect_flow_nodes`: each picture to `reference_images`, the track to `reference_audios`.
  5. `creative_update_node` with the prompt as a parts list: text parts, and `image_reference` / `audio_reference` parts naming each reference's node id.
  6. `creative_run_flow_nodes` with `estimate_only`, then for real. Poll `creative_get_flow_run_status`, and download from `creative_get_generations`' `full_res_url`.
- **Length and render time:** `duration_secs` lists 5, 10, 15, 20, 30 and 45, but other whole seconds work too (14, 16, 19, 26, 29 and 33 have). 15 s took about 15 minutes to render, 30 s about 23 (the inn's take C about 24), 33 s about 28. Both 45 s tries of scene 98 failed with "Timed out while processing" after about 30 minutes, but the inn's 44 s take A finished in about 13. So a long take can work; if one times out, split the exchange where one speaker hands over to the other. The inn's 38 s phone call also timed out (after about 35 minutes, 12 Dec 2026), while every take of 21 s or less has finished, in 8 to 20 minutes. The user thinks the model is slow because it is new and busy. **Use up to 45 s** (the user, 14 Dec 2026: "45s for happy wan").
- **Scene 1 lessons (the opening street, 13 Dec 2026):**
  - **`connect_from` wires frames, not references.** `creative_add_flow_node`'s `connect_from` put the first pictures on `start_frame` / `end_frame`. Disconnect them and reconnect each with `target_port: "reference_images"` (and the track to `reference_audios`), then read the node back with `creative_get_flow_node` before running.
  - **A near-silent track fails.** Take 1's track was digital silence with one 1.7 s line (mean −40 dB), and the run failed twice with "Error from model provider", charged both times. The same track with the scene's rain under the voice (`public/film/sfx/loop-window-rain.mp3` at +5 dB, mean about −26 dB) went through first time. Always lay the scene's room tone or weather under the whole track.
  - **A map of the place as a reference.** For an outside scene, give the model a high view of the whole place (a Nano Banana 3 edit of the boards: `public/film/img/sets/backstreet-kanda-night/aerial.jpg`) and the two directions the cameras look (`north.jpg`, `south.jpg`), and write the layout in words in the prompt's first lines ("looking NORTH, the barbershop is on the LEFT"). Take 1 kept every side of the lane right across four cuts.
  - **Ask for the pace.** "Walks fast" made Mara rush in (the user: "she comes in quite fast"). End every prompt with "All movement is at natural, real-time speed, never sped up: people walk at a normal, steady walking pace unless a shot says they run", and give each walk its own pace ("at an old man's pace, slow and uneven").
  - **The lips can follow the prompt's times, not the track.** Take 1's sound kept "Not tonight" at 13.7 s, but her mouth said it at 16.7 to 17.5 s (the user: "the lipsync is out"). **The first fix was wrong:** it took lips that were only parted (11.7 to 13.7 s) for the line, and the user found it again on 31 Dec. Look at the mouth enlarged, every second frame: a line opens and closes on each syllable. The line was fitted to the lips: set the phrase's `lag` in the align file by hand, then `repace.py`.
  - **Ask for a small gesture plainly, with its time.** Take 3 asked for "he shakes his head, barely", and he closed his eyes instead (the user: "sakai doesn't shake his head?"). "Barely" reads as almost nothing. Write the movement out: "at 9.5 s he turns his head slowly to his left, then to his right, once: no". Check a gesture frame by frame (every 0.4 s) before describing the take to the user.
  - **A shooting can be blocked.** Take 4 (a man raises a suppressed pistol and the old man falls) failed with "This generation may violate our Terms of Service and has been blocked." Keep the gun and the shot off screen: cut away to a face or the rain on the sound of it.
- **Price:** about 606 credits a second at 720p: 8,483 for 14 s, 18,178 for 30 s, 19,996 for 33 s. The estimate is the price. Its first takes were charged half that, until partway through the 12 Dec batch, so count the full rate.
- **480p first?** The user's idea, 30 Dec 2026: "get it looking right at 480p and when were happy with video we use it again as the main reference or few tests". Their order: "just do 480 first only upscale once we confirm its look", "one test at a time".
  - **Test 1, the kitchenette** (6 s from a start frame, 1,818 credits, back in under four minutes): it kept to the prompt as well as a 720p take does. The lamp went out at 2.4 s for 2.5 asked, with its own click on the same frame; hands, cup, plasters and both faces held in the dark. Enlarged to film size it is a little softer than its neighbours. The user's verdict: "480 is good - cos i can redo the videos at cheaper costs".
  - **The door** (7 s, two pictures of the place and people, a track; 2,121 credits): cuts at 1.96 and 4.25 s for 1.9 and 4.2 asked. Short takes don't keep to their track: "Oh my God." came 0.65 s late, in step with its own sound, which is what went in the film. Proteus (606 credits for 7 s, 87 a second) kept faces, hands and rain, and moved the colours by under 1%. **He knocked on the wrong door:** the prompt said "the grey steel door", the reference picture shows two, and the check missed it; the user saw it. Name the door in every shot, and say what must not be in the picture behind him.
  - **From the air and a crane, the opening** (13 s, no track, 31 Dec 2026; 3,939 credits): right first time, its cut at 5.63 s for 5.6 asked. Each shot had a picture of the place at its own height: the city from the air (made first, 305 credits, and its brightness measured against the film's clips), the lane from above, the corner at street level. Say "from the air", never "helicopter": the model makes its sound. The last framing came out one size closer than asked (cut at the shins for a full shot), so ask for the end of a long move one size wider.
  - **Upscaling waits** for the end of the film or the user's word (30 Dec 2026).
  - ElevenLabs' prices for 19 s (`estimate_only`): 480p 5,756 (303 a second), 720p 11,513, 1080p 23,026. 720p with the 480p video in `reference_videos`: 23,056, because the reference's own length is billed too.
  - Topaz (`topaz-video-upscale-v2`, `upscale_factor` 2.25, 480p to 1080p; set its parameters with `creative_update_node`, they are lost when the node is added): Proteus 1,818, Starlight Fast 2 (the default) 6,059. It is the only video upscaler on ElevenLabs.
  - So 480p + Proteus is 7,574, a third less than 720p. 480p + Starlight is 11,815: no saving. Making it again from the draft is 28,812: 2.5 times as much.
  - A run at a higher resolution is a new take: other moves, other faces. Only an upscale keeps the one we liked.
  - **The test:** Topaz on about 5 s of `takes/plans-and-sketches/480p-idea/hotel-arrival-480p-19s.mp4`, a shrunk copy of a finished take, against its 720p original (`480p-against-720p.jpg` is the shrunk copy without an upscaler: close). Then one real 480p take of a short shot the film needs, beside its 720p neighbours: faces in wide shots, lips, masks.
- **45 s at 480p, one take** (scene 53, the bathroom, 30 Dec 2026, 13,634 credits; `takes/plans-and-sketches/scene-53-happywan/bath-480p.mp4`, prompt and track beside it): 14 shots, 16 lines, two people, one room. It finished in 12 min 45 s; the six time-outs of 38 s or more were all at 720p.
  - **Held for the whole 45 s:** both faces, the sides, the room's fixed points, the cut on his cheek until the plaster goes on, five fingers on every hand. Cuts within 0.1 s of the times asked. The right mouth says every line. No music.
  - **Moved:** words by 0 to 1.3 s against the track, and the last two lines 4 s early, before the kiss (the cut's own order anyway). So its own voices are the ones in step with the lips.
  - **Not as asked:** where the prompt wanted one face alone it drew over-the-shoulder shots, and they held (no doubled person). Blood ran down his cheek and stayed after the plaster. In the two-shot with the kiss their heads touch the wide frame's edge: ask for "a hand's width of air above their heads".
- **Prompt:** what happens, the place, the people, each reference's job, then `Shot N [a-bs]:` for every shot, with every phrase timed and the camera written out. Then the sound, and "keep the faces, hair and clothes exactly as in the references". Worked prompts, with their results, are in `examples/` beside this skill.
- **Cuts land within 0.1 s of the times asked**, unless an action in the shot runs long (the inn's stairs climb took 1.07 s more, and that cut came that much later):

  | Take | Asked (s) | Came (s) |
  |---|---|---|
  | b251 | 2.0, 6.3, 8.4 | 2.04, 6.38, 8.42 |
  | scene 98 take 3 | 2.9, 7.1, 21.9 | 2.92, 7.17, 21.92 |
  | scene 98 take 1 | 11.6, 20.45, 25.9 | 11.67, 20.42, 25.92 |
  | inn take A | 8.9, 19.1, 36.4 | 8.92, 20.17, 36.42 |
  | inn take C | 3.8, 7.0, 15.1 | 3.88, 7.04, 15.17 |
  | inn take B1 | 6.0, 10.42 | 6.00, 10.42 |
  | inn take B2b | 6.0, 10.33, 13.75 | 6.00, 10.38, 13.71 |
  | inn take E | 4.0, 7.0, 10.0, 12.3, 14.8 | 4.04, 7.04, 10.00, 12.38, 14.83 |

  `scripts/festival/fit-to-take/cuts.py <take> <expected s>...` measures them, and `review.py <take> <sheet.jpg> <times>...` makes a contact sheet for checking the rooms, faces and props by eye.
- **Its sound moves the lines.** HappyWan follows the track, but its sound is its own:
  - words land 0 to 3.1 s from the track's times, early or late (up to 0.8 s in scene 98; at the inn up to 1.3 s in takes A and C, 1.7 to 3.1 s late in the porch retake C4, 1.7 s early in the raid's take E, and within 10 ms in B2a);
  - a line can come out shorter, or re-voiced (s6a's "I speak Japanese").

  The lips follow its own sound. So the film's lines move to the take, not the other way round.
- **An action timed late in a shot can come early.** In scene 98's 15 s take, Vera's hand came in at about 11 s, not 13.4.
- **Padding the track to the take's length doesn't stop the re-pacing.** Our tracks already run the take's whole length with room tone in the gaps, and the 12 Dec takes with exact-length tracks (s6b, s10) were re-paced as much as the rest, while s6c (a shorter track) came out on time. Pad it anyway (it's free), but plan to fit the lines to the take afterwards.
- **Spatial awareness.** The user asked for it (12 Dec 2026), after a take gave Jack two faces and props landed in the wrong hands. Before writing the prompt, write a short room map and put it in the prompt's opening lines:
  - **The room.** Name its fixed points (door, counter, window, phone) and where each is.
  - **The people.** Who is where, which side of the frame, near or far. Which way each faces, and where each one looks (at whom, or off which side of the frame).
  - **The props.** Where each prop is, and who holds it from which shot on.
  - **The cameras.** For each shot, where the camera stands and what it faces ("from the doorway, facing the counter; Mrs Noda on the right"). Keep the 180° line: the person on the left stays on the left in every shot, and eyelines meet (she looks off right, he looks off left).
  - **Entrances and exits.** Where someone comes in and which way they go out.
  - **One body, one place.** Never put the same person in two places in one frame. Avoid framings that show a person's back and their face together, such as an over-the-shoulder with a mirror or window.
  - Then check every shot's pictures against the map, and drop or rewrite any shot that breaks it.
- **A phone call cuts to both ends.** The inn's B2a stayed on Vera for 20 s while Jack spoke from the payphone (the user: "should have switched to Jack too"). On a call, each speaker gets their own shot on their own lines. Plan both rooms: give the take both sets and both heads, and tell it to cut to Jack at the payphone on his lines and back to Vera on hers. Or make each end its own take and cut them together. A take that shows only one end works only when the other end is meant to be unseen.
- **Masked faces need a picture, not only words.** The raid's take E (five men in black masks) didn't work (the user, 12 Dec 2026: "forget masks because it dont work - seriously need to work on your prompting"). It was taken out of the film. The model had no picture of a masked man, so every shot drew a different half-mask. On 15 Dec 2026 the user asked for scene 1's men to be "prompted as wearing balaclavas", and that newer note wins for scene 1. Give the take a cast head of a man in a black balaclava (eye slit only, on plain grey), let the grey-box figures wear them, and name the balaclava for each man in every shot. The raid still needs its own answer.
- **Don't ask for an over-the-shoulder shot.** The inn's B2b asked for "a close shot over Jack's shoulder at the payphone" and drew two Jacks, one at the phone and one as the shoulder. That shot was left out. Ask for the person alone, from the side or the front.
- **Say who holds each prop, and say a refusal plainly.** In the inn's take C, Mrs. Noda offered Jack her cigarettes and he took them, when in the film he doesn't (the user: "careful with prompting because jack took the cigarettes"). The retake (C4) says his hands stay in his coat pockets the whole shot, gives the offer its seconds, has him shake his head, and has her tuck the pack back in her apron pocket at a set time.
- **Fixing a board first.** A board with someone on the wrong side can be fixed with Nano Banana 3 before the take. Give it the board and the scene's other pictures, and ask for the person moved. Scene 98's b1622 had Jack on the right (the user: "jack on wrong side"); both fixed versions are in `takes/happywan-tests/`. With route 2 (empty sets and cast) this doesn't come up.
- **Joining two trims of one track:** pass the file to ffmpeg twice (`-i T -i T`). One input fed to two trims came out 3.7 s long.

**Fitting the film to the take ("gaps only").** The film plays the take muted over its own voice files, so each line must sit where the take says it. The scripts are in `scripts/festival/fit-to-take/`. `<work>` is a scratch folder.
1. **The take's shots and lines:** `npx vite-node scripts/festival/fit-to-take/dump-runs.ts <work>/runs.json <name>:<first shot>:<seconds>` writes the shots the take covers (frames, subtitles) and the lines anchored to them, on the take's clock.
2. **Find each phrase in the take:** `python3 scripts/festival/fit-to-take/phrases.py <take.mp4> <work>/runs.json <name> <work>/align/<name>.json`. It splits each line into phrases at its pauses and finds each phrase in the take's sound by its envelope (searching ±2.5 s).
   - `melmatch.py <take> <align.json>` gives a second opinion from a log-mel match and flags the phrases where the two differ.
   - Settle those with `refine.py` (a narrow window around a centre) or `subphr.py` (split a phrase at its dips), both with `--write`.
3. **The plan:** `<work>/plan.json` gets an entry `{"<name>": {"shots": [the take's shots in order], "frames": {shot: frames as the take cuts it}, "lines": [clip ids], "write": true}}`. The frames come from the take's cuts.
4. **Re-pace:** `python3 scripts/festival/fit-to-take/repace.py <work> <name>`.
   - Each line moves to where the take says its first phrase.
   - Where its phrases moved by different amounts, the line is cut at its pauses and the pauses are widened or narrowed, never a word. A pool-adjacent-violators fit keeps the phrases in order. The result is written as `<voice>-repaced.mp3` beside the original.
   - Subtitles move with their speaker's words, and the shots get the take's lengths.
   - It writes `<work>/plan-out/<name>.json` and `<work>/plan-out/<name>-voices.wav`.
5. **Check:** `python3 scripts/festival/fit-to-take/slide.py <take.mp4> <work>/plan-out/<name>-voices.wav`. Every window should be within 40 ms.
6. **Merge and install:** `python3 scripts/festival/fit-to-take/merge.py <work> <name>`. Then `install_run_clip.py <take> <slug> <shots...> --any --lipsync <work>/plan-out/<name>-voices.wav` (or `install_clip.py` for one shot), then the build, `pin-clip-shots.ts`, `audit-video-fit.ts` and the tests.
   - Name a two-speaker clip `<a>-and-<b>-<words>`, each speaker as one word, as the voice files spell them (`mrsnoda-and-jack-just-one-night`). The sync guard reads the speakers from the name: `mrs-noda-and-jack-…` recorded only her lines.

The 12 Dec batch (eight takes, route 1, 74,834 credits) and b251 were fitted this way: 13 of 13 windows within 40 ms on b251, and no new frozen endings in the audit.

## History in brief

- **Nov 2026:** the first HappyWan takes were of scene 98 (the rooftop); held in `takes/happywan-tests/`.
- **12 Dec 2026:** eight Route 1 takes (74,834 credits) and the first Route 2 takes: the roadside inn (take A 44 s, B1/B2b, C 30 s, E 21 s; `takes/happywan-inn/`) and scene 10's photographs (s10 b251). Fitted with the fit-to-take scripts.
- **13 Dec 2026:** scene 1 redo (opening street) from a map of the lane, two views and cast heads (`takes/happywan-scene-1/`; takes 1, 2 and 7 in the film whole).
- **20 Dec 2026:** scene 6 remake in Route 2 (the empty interview room, its bare side walls, the two heads): takes 1 (38 s), 2a (23 s), 2b (17 s), 3 (12 s) and 4 (20 s), all in the film; `takes/happywan-scene-6/` holds the two the film doesn't hold whole.
- **21 Dec 2026:** scene 6 take 5 (14 s, 8,483 credits) over nw_b145–nw_b149, the stills between takes 2b and 3: the photo insert, then Vera, Ishida, Vera. Mara's photo went in as its own reference. In the film whole (`takes/plans-and-sketches/s6-take5-prompt.md`).
- **The logs of the models used before HappyWan** are history only, in `whole-shot-lipsync/history/nov-2026.md`.
