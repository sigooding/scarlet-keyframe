---
name: kling-video
description: Turn a Nobody's Witness / Scarlet Keyframe still into a real-motion clip with Kling (Kling 4, Kling 3 Pro, Kling 2.6 Pro), Gemini Omni Flash or LTX 2 Fast (long takes) through the ElevenLabs connector, and lay it over its Festival Cut shot - for shots without characters, action beats, or a single still brought alive. For dialogue and talking shots use HappyWan (happywan-video/SKILL.md) - the main method since Dec 2026, which replaces MiniMax H3 as the default for exchanges. Use this whenever the user wants a shot "alive", "in video", moving or animated, image-to-video, the Hive escape or another action sequence as video, or asks about Kling, video tests, video prompting or a clip's own sound, even if they never name Kling.
---

# Kling video for the Festival Cut

**When to use this skill (Dec 2026):** for **shots without characters** (a street, a room, a prop, a car, a light) and **action beats** — motion from a still. **Dialogue and any scene with people talking goes to HappyWan** (`.claude/skills/happywan-video/SKILL.md`, the main method since Dec 2026): HappyWan with Route 2 references makes one take of the whole exchange with lip sync and cuts. MiniMax H3, HeyGen etc. remain fallbacks for lip sync (see `whole-shot-lipsync/SKILL.md`). This skill's model notes, prices and installer are current for motion clips.

## What the tests showed

Eight Hive-escape shots (Nov 2026) were made in one batch, one take each, and none needed a retake.

| Model | Settings | Cost | How it behaves |
|---|---|---|---|
| `kling-4` | 720p; 3–30 s in whole seconds; start frame (+ end frame); no negative prompt | 951 credits a second (3 s = 2,854) | The most natural and restrained. Faces hold up even in close-up motion. It softens forceful action: "strikes the pipe three times" came out as a reach and a tap. **The pick for quiet, face and atmosphere motion shots (with HappyWan the main method for dialogue).** |
| `kling-3-pro` | 1080p; 3–15 s; `generate_audio: false` (sound costs 50% more); negative prompt | about 679 a second (3 s = 2,036) | Real force (full swings), heads turn on cue, and it's 1080p. It's also cheaper than Kling 4 at 720p. Fast moves blur. **The pick for action beats.** |
| `kling-o3-pro`, `kling-omni-video` | 1080p (4K option); 3–15 s; start + end frame, reference images | 3,393 per 5 s (about 679 a second) | Untested. Same price as Kling 3 Pro. |
| `kling-2.6-pro` | 1080p; 5 or 10 s only; negative prompt | 2,121 per 5 s | The most literal and theatrical: big two-handed blows, a burst of steam. Only the cheapest when the shot itself runs about 5 or 10 s. |

**The user's review of that batch:**
- **Good:** the masked men in single file, and Kaneko's strikes. Both the Kling 3 Pro take and the Kling 4 take were liked. The Kling 4 take was preferred because its own generated sound beat the film's strike sound effect.
- **OK:** the main switch and the flashlights.
- **Failed, wardrobe (Kling 4):** Vera stood still and stepped back instead of pushing forward. A start frame alone doesn't tell Kling 4 where someone should end up.
- **Failed, laundry run (Kling 4):** it played in slow motion. Kling 4 drifts into slow motion on fast action.
- **Too hard:** Kling 2.6 Pro's strikes were over the top.

So: use Kling 3 Pro for anyone moving through space or moving fast, and say "real-time speed" (and put `slow motion` in the negative prompt). Use Kling 4 for stillness, faces and small actions. For movement that has to arrive somewhere, give an end frame.

Every clip held the locked camera, added no one new and kept everyone's identity. A light change ("a moment later every light goes out") and sweeping flashlight beams both worked without silly effects. People can run past the lens: in the laundry run, Jack pulled Vera out of frame and the shot ended on the sheets swinging closed, which was right for that shot.

**Gemini Omni Flash 1.2 (`gemini-omni-1.2-flash`)** costs about 439 credits a second at 720p (3 s = 1,304; 1080p 3 s = 1,956). That's under half of Kling 4. It does 3–15 s, start and end frames, and makes its own sound. The user upscales later, so 720p is fine. Tested on two calm shots:
- **Flashlights:** about as good as Kling 4, though the men drifted forward where they were asked to stand still.
- **Unlit lighter close-up:** exactly right, a trembling thumb and no flame.

Three things to know about Gemini:
1. `connect_from` wires a picture to its `images` port, which makes it a loose reference, not the opening frame. Add the node without `connect_from`, then wire the picture with `creative_connect_flow_nodes` and `target_port: "start_frame"` (and `"end_frame"` if needed). Start/end frames and image references can't be combined.
2. Its safety filter blocked Vera feeling her way along a dark corridor with Jack "following close behind her". A thriller beat with a woman, a man and darkness can read as a threat. Phrase such shots neutrally ("Vera and Jack move slowly along the dark corridor together") or use Kling.
3. Prompts should be short and about intent: camera, mood, light, setting, action. It also wants the sound described ("Ambient sound: …").

Use Gemini for calm shots, small gestures and close-ups. Use Kling 4 for faces in motion and anything Gemini's filter might stop.

## Long takes (12–20 s in one clip)

The cheapest model that can make a 12–15 s take is **LTX 2 Fast (`ltx-v2-fast`)**. It runs 6–20 s in even seconds, at 1080p and 25 fps. It takes a start frame only, no end frame. Its sound (`generate_audio: true`) costs nothing extra, so leave it on. Cost is about 242 credits a second (12 s = 2,909; 14 s = 3,393).

It was tried on the film's last shot before the credits (nw_b1687, "The three of them in the steam", 12.7 s) against MiniMax H3 Max (`minimax-h3-max`, 768p, 13 s = 4,726):

| Model | User's score | Pros | Cons |
|---|---|---|---|
| LTX 2 Fast | **7/10** | Better quality; adds small details that make it more real | Drifts: Kaneko wandered half out of frame, Jack moved closer |
| MiniMax H3 Max | 6/10 | Faithful to the still | A bit pixelated (768p) |

The user also noted that **MiniMax H3 Max made good sound of its own**: worth keeping in mind when a shot's sound matters as much as its picture. LTX's sound was switched off in this test, so it's unjudged. Its sound is free, so keep it on next time.

**Use LTX for long takes without dialogue.** MiniMax won't take `aspect_ratio` with a start frame (it follows the picture). Neither MiniMax nor Kling 3 Pro lets `enhance_prompt` be set.
MiniMax H3 without Max (`minimax-h3`) takes reference pictures and a voice track instead of a start frame, and lip-syncs to the track with cuts of its own: a fallback for dialogue (HappyWan in `happywan-video` is the main method).
**MiniMax H3 is for shots without characters too** (the user, Dec 2026: "minimax can be used in scenes without characters too"; HappyWan also does them): a street, a room, a prop, an establishing shot. Give it the shot's picture(s) as `reference_images`, say where it is (Tokyo, the district) and what moves, mention the rain if it's outside (see Prompt template), and lock the props, as in the whole-shot-lipsync skill. A track wired to `reference_audios` (the shot's own ambience or score) becomes its sound. It costs about 364 credits a second at 768p: under Kling and Gemini, above LTX.

Gemini Omni Flash 1.2 (12 s at 720p = 5,109), Wan 2.6 (15 s = 9,089) and Seedance 2.0 Mini (12 s = 10,994) also make long takes, at higher cost.

**Last batch (Nov 2026):**
- LTX made a good 6 s demolition take (the Hive cut open, no people), split over two shots that share one picture.
- LTX ruined "the fortieth floor at dawn": the room faded to black. "A few lights going out" in the prompt probably read as nightfall. Describe the light as growing, and leave out anything that switches off.
- Gemini refused three of seven Hive escape shots with its safety filter: Vera feeling along the dark corridor, the pipe gallery, and the ladder under the viaduct. In each, Vera and Jack move secretly at night. Gemini passed the dentist and the doors closing, where other people do the main action. Use Kling 4 or LTX for Vera and Jack sneaking.

**The user's scores for that batch:**

| Clip | Model | Score | Notes |
|---|---|---|---|
| Vera, "Why didn't you tell me?" | HeyGen Avatar 6 Turbo lip sync | **10/10** | Still the best quality of all the models |
| The Hive cut open | LTX 2 Fast | 6/10 | OK |
| Doors close softly | Gemini | 6/10 | Usable, but the man closes his hand in the door |
| The dentist | Gemini | Bad, taken out | Vera and Jack just walk around and don't head anywhere |

The dentist failed because an escape beat is still an action shot. Gemini doesn't make people move with purpose. For escapes use Kling 3 Pro, ideally with an end frame showing where they get to (as with the wardrobe → barber's).

## One clip for a run of beats on one picture

When the film holds one picture over several beats, make one clip for the whole run.
- **Already one shot.** The Director's Export joins such runs into one shot, so a clip for that shot covers the run.
- **Still split.** Five runs remain separate shots, three of them because the first shot carries a title card ("THREE DAYS LATER") that must keep its own timing. Lay one clip across the run:
  ```bash
  python3 .claude/skills/kling-video/scripts/install_run_clip.py <clip> <slug> <beatId> <beatId> [...]
  ```
  It cuts the clip at the shots' exact frame boundaries at real speed, with no stretching. Each piece's spare frames are the clip's own next frames (up to 12), so the join is seamless: tested, shot 1 ends on source frame 70 and shot 2 starts on frame 71. It keeps the clip's sound, and `--lipsync` names pieces for a lip sync. **The take decides the lengths:** if the clip's real movement is shorter than the shots, the shots are fitted to the take's own cuts (or cut where it stops moving) and written to `retimeShots`; `--hold` keeps the old padded way. The Hive cut open was done before this existed, with `install_transition_clip.py`; that one is for two different pictures (it now plays each half at real time and fits the two shots to the take).
  With `--any` it lays one long clip over any shots on the film's clock (a whole dialogue exchange), including pieces of a shot split by `inserts` (`<id>~fcN`): each piece's part goes in as the insert cut over its exact frames (scene 14a, Nov 2026).

**The passport photo** (scene 6, nw_b141, b141–b144 joined, 7.9 s). The user's example, made with LTX 2 Fast at 8 s for 1,939 credits, with sound on (free).
- **Good:** the camera held, and Mara's printed face never moved; the photo stayed flat paper. The prompt said so in as many words.
- **Drift:** Vera's other hand came in at about 1 s, so she holds the photo out with both hands. It's natural and in costume, but nobody asked for it. If it matters, write "her other hand stays out of frame".
- **Sound:** quiet room tone and rain (−49 LUFS), kept in the file.
- **Score:** waiting for the user's.
- **Now:** the clip plays up to frame 56 (2.3 s, while the narration describes the photo). Then Vera's lip-sync close-up takes over for her line (see `whole-shot-lipsync`, "The speaker isn't in the picture").

The LTX guide asks for three sentences or fewer in a prompt.

## The user's technique for a coherent scene: a start frame plus a reference image (Kling 4)

Kling 4 takes a start frame and reference images together (only an end frame can't be combined with references). With both, **the clip doesn't open on the start frame**. Kling treats both pictures as references and builds a fresh take: the place and framing come from the reference, the people from the start frame.

**The user's technique:** give the shot's own picture as the start frame, and as `@Image1` another beat's picture of the same place with nobody in it. Every shot in that place then shares one look, and people walk in from further off. The user called the first result excellent and asked for it to continue across scene 1, so use it for any place the scene keeps returning to.

Results (scene 1, Nov 2026; Kling 4 at 720p):

| Shot | Start frame | Reference | Length, cost | What came out |
|---|---|---|---|---|
| Beat 4, Mara walks up the street (nw_b9) | Mara mid-street | beat 12's empty street (nw_b17) | 5 s (shot lengthened from 2 s), 4,757 | She starts far down at the crossing, walks the whole street up to the camera and stops waist-up, arms folded, head down. **User: excellent.** |
| Beats 15–17, the old man comes in from the road (nw_b20) | The old man mid-street | Beats 13–14's empty street (nw_b18) | 4 s, 3,805 | It opens on the empty street. He comes round the corner by the vending machine at about 0.4 s, then hurries up the street to the camera with one hand at his side. **User: he hurries too much; it should be a hurried walk.** The word "hurries" made him jog: both feet leave the ground and his arms pump. Remade with Kling 3 Pro (below). |

Both held the camera still. Faces, clothes and hands held up all the way through. Both clips made their own sound (rain and footsteps). Both opened on the reference's empty street, so the empty-street shot before the old man now runs into his entrance almost like one take.

**The old man, take 2** (Kling 3 Pro, 4 s at 1080p, sound off, 2,715 credits: what was left of the user's 3,000). Kling 3 Pro takes no reference images, so the technique was rebuilt from frames:
- **Frames:** the empty street (beats 13–14's picture) as the start frame, and his picture as the end frame.
- **Negative prompt:** `running, jogging, sprinting, slow motion, …`.
- **Pace:** it worked. After one quick step round the corner he walks briskly, hand at his coat, and ends exactly on his picture.
- **Camera:** the two pictures are framed differently, so Kling pushed the camera in 46% over the 4 s to get from one to the other. `.claude/skills/kling-video/scripts/lock_camera.py` took the move out by lining every frame up with the last frame's framing. Some drift is left, about 4% at most, and the early frames are a little softer.
- **Rule:** before using a start and end frame, check that the two pictures share one framing; if they don't, run `lock_camera.py` on the result.

**The empty street itself** (beats 13–14, nw_b18) was made with LTX 2 Fast from its own picture: 6 s, 1,454 credits, with free sound (rain and a crossing chime). It kept the rain, the ripples and the green light, and no one appeared. But it crept the camera in although the prompt said the camera stays completely still: about 3% over the shot's 3.4 s, and 9% by 6 s. Use the start of an LTX clip, not its end.

When a clip must open on the still, use the start frame alone (or a start and end frame).

## Scene 2, the bar (Nov 2026)

There was one take per shot, from each shot's own picture, and all are installed (24,997 credits). Scores are waiting for the user's.

| Shot | Model | Credits | What came out |
|---|---|---|---|
| b49, the journalist waits (5.5 s) | Kling 4, 6 s | 5,708 | He checks his watch, sips the beer and sets it down |
| b53, Mara bursts in | Kling 3 Pro, 3 s | 2,036 | The door swings and she rushes in with the key. The shot was already split for the journalist's lip-sync cut, so this went in as an insert cut over frames 0–36 (`install_motion_clip.py` refuses a split shot) |
| b57, the door opens behind her | Kling 4, 4 s | 3,805 | She hides behind the counter while the back door lets the rain light in |
| b59, two pairs of shoes | Kling 3 Pro, 3 s | 2,036 | The shoes walk in across the wet floor and stop |
| b60, from the floor | Kling 4, 4 s | 3,805 | The masked man walks toward the counter; the journalist stays seated |
| b63, the clip under the shelf | Kling 4, 5 s | 4,757 | Her hand pulls the crate in; the red clip stays on the floor |
| b66, the notebook | Kling 4, 3 s | 2,854 | A gloved hand picks up the notebook and lifts it out of frame |

**Refused: a shooting.** Kling 3 Pro blocked "raises a suppressed pistol and fires twice", and Kling 4 blocked a softened version too ("jolts as if struck, slumps forward"). Both were refused under the terms of service; refusals aren't charged. Leave such a shot as a still, with the film's own gunshot sound. The user's rule is one take per shot: don't keep trying.

## Kling's own guide (Aug 2026): what applies through the connector

The user found Kling's published prompting guide (sources: kling.ai/release-note, kling.ai/dev/pricing). What it means here:
- **Models.** "Kling 3.0" is a family: VIDEO 3.0 (`kling-3-pro` here), VIDEO 3.0 Omni (`kling-omni-video`, `kling-o3-pro`), Motion Control (`kling-3-pro-motion-control`) and Omni video editing (`kling-o3-edit-video`, `kling-omni-edit-video`). Kling 4 is newer than the guide.
- **Only in Kling's own app,** not in the connector (Nov 2026): VIDEO 3.0 Turbo (the family's best lip sync and sound sync, cheaper per second), Avatar 2.0 (one picture plus our audio gives a talking clip up to 5 minutes, any language), and Voice Control (Chinese and English voices only). The Kling AI plugin uses Kling's own credits.
- **Prompt order:** Scene → Characters → actions in sequence ("first she looks up, then turns to the window, finally smiles") → Camera → Sound and style. Prompts in English. 3.0 and Omni take 100–200 words.
- **Rules that match our results:**
  - say what the camera does;
  - give every action an end point ("then settles back");
  - use spatial words (toward camera, left to right);
  - one main action per shot;
  - use a negative prompt where the model takes one.
  - To pin something still: "[the element] stays completely static, no movement on [the element]".
- **Multi-shot storyboard (3.0 and newer).** One generation can hold several shots: "Shot 1 (3s): wide … Camera: static. Shot 2 (4s): medium … Shot 3 (3s): close-up …". It also directs shot-reverse-shot dialogue by itself. This is the way to "cut to another shot after so many seconds" inside one clip (see the lip-sync skill). In our own test, Kling 3 Pro hid an asked-for hard cut behind something passing the lens rather than cutting.
- **Start and end frames:** for a near-seamless loop, make the end frame match the start.
- **Video editing (Omni):** give an existing clip, a reference picture and one instruction; it re-renders the clip with the change and keeps the original motion.
  - The prompt: name the change first, then list what stays unchanged (camera angle, motion path, layout, positions). Point at the inputs as @video and @image.
  - For anything put in, add: "lighting and shadows match the target environment, natural, non-composited look, no sticker-like artifacts".
  - Good for a wrong prop, wardrobe or colour in a clip that's otherwise right. It can't change how someone moves, so it would not have turned the old man's jog into a walk.
  - Price it first: untested here.

## A longer take than the shot

Since Dec 2026 **the take decides the shot's length** and the installer does it: `install_motion_clip.py` (or `install_run_clip.py`, `install_transition_clip.py`) trims the take to its real moving frames and writes `retimeShots` for the shot (beat id → frames), then re-pins it. You can also set it by hand in `src/data/festival-cut.json` (e.g. `"nw_b9": 120` for 5 s) and then install with `--hold`, or with `--out S` to cut a longer take to a wanted length.
- Only that shot changes. Everything after it plays later or sooner.
- Voices and effects belong to their own shots and move with them; a line that would end past a shortened shot goes in `lCuts` (the voice plays on over the next shot).
- Music and ambience that run across the shot play on by the added time (or are trimmed by what it lost), so they still end on the same picture. The festival test checks this to the millisecond.
- It's not for a shot already split into pieces (`inserts`) unless the piece is the shot's last cut; lay a clip over a piece with `install_clip.py` / `install_run_clip.py --any`.
- Never stretch a take to a shorter shot's length (`--hold` with a speed fit is gone): if the shot is too short for the take, the shot grows; if the take is too short for the shot, the shot shrinks or the take is remade longer.

## Testing models

When comparing models, give each one a **different** scene, not the same shot twice. Every clip can then go into the film, and no credits are spent on a version that will be thrown away. That's the user's rule.

Not on offer through the ElevenLabs connector (Nov 2026): Kling 4 Flash, the cheaper Kling 4 the guide describes. Kling 4's cheapest setting here is 720p. `kling-2.5-turbo` is the only "turbo", and it's an older generation. The Kling AI plugin (Kling's own connector, which spends Kling credits) may offer more.

## Steps

1. **Read the shot.**
   ```bash
   npx vite-node .claude/skills/kling-video/scripts/shot-info.ts <beatId> [<beatId> ...]
   ```
   It gives the shot's frames, the whole seconds to generate, its picture (after any festival repair), the pictures either side, and whether it's split into pieces or already a video. Look at the picture itself before writing anything.

   **Merge same-picture shots first (the user's rule).** If `sameRun` lists more than one shot, those neighbours show the same picture: they are one take. Make ONE clip for `runGenerateSeconds` and install it across them with `install_run_clip.py` (see "One clip for a run of beats on one picture"). The single-shot installers refuse a shot in a run (`--single` overrides).
   - `sameRun` looks inside one scene only, and montage and song shots are a scene each, so it misses their runs. The take sheet (step 2) flags those.
   - The Dec 2026 plan missed two such runs: Jack's "Come on" in the inn raid covers four shots, not three, and Vera's "Why didn't you tell me?" in the Bad Guy song covers four, not two.

2. **Show the user the shots** (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make suggestions on the take"). Make one sheet per planned take, send them, and wait for the user's suggestions before pricing and generating:
   ```bash
   npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot> [<shot> ...] --title "..." --plan "..." [--plan "..."] [--ref <picture>]
   ```
   - **What a card shows:** the picture the model gets, the shot's length and place on the film's clock, what plays there now, the lines with their timing, and the board's words.
   - **Same picture:** a neighbour flagged "Same picture as the take" belongs in the take.
   - **Plan lines:** give the length, the action and its timing, the weather (rain outside), the model and the price.
   - **Questions:** ask about anything in a picture that needs the user's call.

3. **Pick the model** from the table: Kling 4 for stillness and faces, Kling 3 Pro for force.

4. **Write the prompt** with the template below.

5. **Generate in one flow.**
   - Call `creative_create_flow`.
   - Attach each picture with `creative_attach_reference_file` using its raw GitHub URL at a commit on main: `https://raw.githubusercontent.com/sigooding/scarlet-keyframe/<sha>/public/film/img/...`.
   - Add one `creative_add_flow_node` per shot: `video-generation` with `model_id`, `model_parameters` and `prompt`, plus `connect_from: [<picture node>]`, which wires the start frame.
   - Price the whole batch with `creative_run_flow_nodes` and `estimate_only`, then run it once.
   - Poll `creative_get_flow_run_status`. A batch of eight took about six minutes.
   - Never call a generation a second time to retry; it charges again.

6. **Judge.** Download each `content_url` (the master) into its own folder and look at five frames across the clip. Check the faces, the hands, any extra people and the camera. Pick the best take of a shot when there are several.

7. **Install.**
   ```bash
   python3 .claude/skills/kling-video/scripts/install_motion_clip.py <beatId> <clip.mp4 or URL> <slug> [--start S] [--out S]
   ```
   It conforms the clip to 1920×1080 at 24 fps, trims it to its real moving part (a held tail is dropped), and **sets the shot to that length** in `retimeShots` (re-pinning the shot). Nothing is padded and nothing is sped up: the take decides the shot's length (`docs/timeline-fits-video-plan.md`). `--start` skips into the take; `--out` ends it early; `--hold` keeps the shot's present length and pads a short take on its last frame (the festival test refuses that). It keeps the clip's own sound in the file (see Sound) and makes the clip the shot's video (`videoShots`). For two shots in one clip use `install_transition_clip.py` (its halves are played at real time and the shots fitted to them).

8. **Finish.** Run `npm run build:festival-cut` and `npx vitest run src/core/festival-cut.test.ts`, then open a PR and merge it. The user has said there's no need to ask before merging.

## Prompt template

> [Who], [one action, with where it ends; hands on the objects they touch]. [What the rest of the frame does, kept small]. Locked-off static camera: the camera does not move or zoom. [Who] keep the same face, hair and clothes as in the first frame, and no one new appears. Photorealistic, natural motion, subtle film grain.

- Lock the camera unless the shot needs a move. The Festival Cut adds no camera move to a clip (the user, Dec 2026: "better bypass camera movements on video files"), so the clip's own camera is the shot's camera; ask in the prompt for a move the shot needs (a slow push-in, tracking a walk), and drop "camera movement" from the negative prompt then. The app adds the letterbox. It adds no grade or noir lighting either (the user, Dec 2026): a clip plays in its own colours, so don't ask for a grade.
- Describe one action and give it an end point ("…then settle", "…let them fall closed behind them"). Open-ended motion is what drifts.
- For Kling 3 Pro and 2.6 Pro, also send `negative_prompt`: `camera movement, zoom, morphing, warping, distorted hands, extra fingers, flicker, new people, text, cartoon`. Kling 4 has no negative prompt, so say what stays the same instead.
- Name the people as they are in the frame ("the old woman at the stove", "Vera and Jack at the counter"), and keep the prompt under about 80 words.
- **Outside, mention the rain** (the user's rule, Dec 2026). Say it is falling and the street is wet and shining, and when the clip makes its own sound, ask for rain in it. Scene 98 has no rain (the user, Dec 2026: "no rain on that scene"): none falling and none in the sound, the rooftop as its pictures show it.

## Sound

**The user's rule: when sound costs nothing extra, have the model make it.** A model makes its sound with the picture, so it's often more in sync, and a better effect, than the sound the film lays on afterwards. The film can then use it for free, as it already does for Kaneko's strikes.

What sound costs (checked with `estimate_only`, Nov 2026):

| Model | How to get sound | Extra cost | So |
|---|---|---|---|
| Kling 4, Gemini Omni Flash, MiniMax H3 Max | Always made; no setting | None | It's always there |
| LTX 2 Fast | `generate_audio: true` | **None** (6 s at 1080p is 1,454 credits either way) | **Always turn it on** |
| Kling 3 Pro | `generate_audio: true` | +50% (5 s: 5,090 instead of 3,393) | Leave it off |
| Kling 2.6 Pro | `generate_audio: true` | Double (5 s: 4,242 instead of 2,121) | Leave it off |
| Veo 3.1 Lite / Fast | `generate_audio: true` | +67% / +50% (Lite, 4 s at 720p: 1,212 instead of 727) | Leave it off |

For a model not in the table, price one node with sound on and one with sound off (`estimate_only` is free). Turn sound on if the two prices match. When sound is on, say what should be heard. Ask for no music and no speech, because the film has its own score and voices: *"Sound: only the scene's own sounds, rain on the roof and a door latch. No music, no voices."* Gemini wants this line anyway.

**Keeping it.** Both video installers keep a clip's own sound in its file, padded with silence to the clip's length. It's trimmed in step with the picture, and for a transition it's also sped up or slowed with it. The film plays clips muted, so nothing changes until a sound is chosen.

These installed clips have their own sound:
- the masked men in single file
- Kaneko's strikes (already in use)
- the main switch
- the flashlights
- the unlit lighter
- the doors closing

The LTX clips (the Hive cut open, and the three in the steam) were made with sound off, before it was known to be free. The Kling 3 Pro clips (the laundry run, and the wardrobe → barber's) have none.

**Using it.** When the user finds a clip's sound better than the film's, take the sound out of the clip. It starts exactly where the shot starts:
```bash
ffmpeg -i public/film/video/festival/<slug>.mp4 -vn -c:a libmp3lame -q:a 2 public/film/sfx/festival/<slug>.mp3
```
Then use it in `src/data/festival-cut.json` in one of two ways:
- **Replace one of the film's sounds** with `clipPatches`, as for Kaneko's strikes. Give `src`, `durationMs`, and a `gain` matched to the old sound's loudness, measured in LUFS with ffmpeg's `ebur128`. Check that the old sound starts with the shot, or trim the mp3 to match.
- **Add it on the shot** as an `sfx` entry with `anchorId` set to the shot's beat id and `offsetMs: 0`. Put the film's sound it replaces in `removeClips`.

Rebuild so the file enters the media index.

## Two-shot transitions (start = shot 1, end = shot 2)

This was the user's idea for smoother cuts. Use shot 1's picture as the start frame and shot 2's picture as the end frame (wire it with `creative_connect_flow_nodes`, `target_port: "end_frame"`). Generate one clip as long as the two shots together. Kling 3 Pro, 6 s, covers two 3.1 s shots.

Ask for the cut where the shots meet, with timing: *"Two shots, with a hard cut at exactly 3 seconds. Shot 1, 0 to 3 seconds: … Shot 2, 3 to 6 seconds: … Each shot has a still camera."* The action then carries across the cut.

Lay it over both shots with:
```bash
python3 .claude/skills/kling-video/scripts/install_transition_clip.py <beatA> <beatB> <clip> <slug>
```
It finds the seam (the strongest picture change in the take), plays each half at real time, and fits the two shots to the halves' lengths (`retimeShots`, re-pinned), setting both `videoShots`. `--hold` restores the old speed-fit-to-shot way.

**Results (door → candlelit kitchen, wardrobe → barber's; Kling 3 Pro, 6 s):**
- Neither clip made a hard cut. Kling hid each change behind something passing the lens: the door edge, Jack's shoulder. That reads better than a cut.
- The installer found no cut, so it split each clip halfway, and the hidden change spans the edit.
- With the barber's picture as the end frame, Vera finally pushed forward through the coats, which a start frame alone hadn't managed.
- Both stretched by under 4%.
- **The user's verdict:** wardrobe → barber's was good. Door → kitchen was rejected. The man at the table holds a bat in the kitchen picture, and in the clip Jack "produced a baseball bat". Objects held by other people in the end frame can jump to the leads. When the second picture has props, say who holds them ("only the man at the table holds the bat; Vera's and Jack's hands are empty"). Look at the end frame's props before running.
- **Preference:** the user finds Kling 4 better looking than Kling 3 Pro. Prefer Kling 4 with an end frame for movement that has to arrive somewhere, and keep Kling 3 Pro for speed (the laundry run at real-time speed was good).

A continuous camera move through to shot 2 ("the camera glides forward behind them through the doorway…", no cut) is untested. Don't assume it fails. The Kling 3 Pro node for door → candlelit kitchen is set up, unrun, on the "Hive escape Kling tests" flow.

## Gotchas

- Kling 3 Pro nodes show `enhance_prompt: true` on the canvas, but the parameter can't be set; it's rejected as unknown.

- **The take decides the shot's length.** Generate the length the action needs (with about half a second spare at each end), then install: `install_motion_clip.py` trims the clip to its real moving part and sets the shot to that length in `retimeShots` (never padded on held frames, never sped up). `--start S` skips into a take; `--out S` ends it; `--hold` keeps the old padded way, which the festival test refuses.
- The aspect follows the picture: one came back 1292×724. The installer crops to 1920×1080.
- Dialogue shots go through HappyWan (`happywan-video`), or the fallbacks in `whole-shot-lipsync`, because Kling invents its own voices.
- Video clips go in the Festival Cut only. The Director's Export stays pictures-only.
- The user is happy for generated images (ElevenLabs image models) to fill gaps, for example an end frame so one shot flows into the next. This hasn't been tried yet.
