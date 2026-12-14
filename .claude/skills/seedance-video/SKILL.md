---
name: seedance-video
description: Prompt and run Seedance 2.5, 2.5 Flash, 2.5 Edit and 2.5 Extend for Nobody's Witness / Scarlet Keyframe through the ElevenLabs connector. Above all for one generation per dialogue exchange (several reference pictures plus one voice track, the model cutting between shots and lip-syncing each speaker), and for multi-shot clips, timed beats, editing or extending a clip, or toning a performance down. Use this whenever the user mentions Seedance, "upload all and do as one shot", a whole exchange or scene in one clip, multi-reference video, @image or @audio references, timestamps or cut timing in a video prompt, or an actor who came out too aggressive, too flat or over the top, even if they never name Seedance.
---

# Seedance 2.5

Seedance reads a prompt like a shot brief: every clause becomes a directive it tries to hold. It takes several pictures,
a voice track and a prompt in one pass and cuts between shots by itself — as HappyWan (`happy-wan`) and MiniMax H3
(`minimax-h3`) do too. **It is not the default: HappyWan with Route 2 references is the main method since Dec 2026
(`.claude/skills/happywan-video/SKILL.md`). Use Seedance only if the user asks for it** (it is the dearest at about
1,830 credits a second for Flash, 2,800 for 2.5). Building the track and installing the clip are in
`.claude/skills/whole-shot-lipsync/SKILL.md`; this skill is about the generation and the prompt.

It condenses the official Seedance 2.5 prompt guide (Dreamina / BytePlus) and Runware's Seedance 2.5 prompting guide,
both pasted by the user in Nov 2026, the connector's own model guide, and what our generations showed.

## The models in the connector (schemas checked Nov 2026)

| Model id | Resolution | Length | Inputs | Price (`estimate_only`, 720p) |
|---|---|---|---|---|
| `bytedance-seedance-v2.5-flash` | 480p, 720p | 4–30 s | prompt, `start_frame`, `end_frame`, `reference_images`, `reference_videos`, `reference_audios` | about 1,830 a second (8 s = 14,659; 15 s = 27,485) |
| `bytedance-seedance-v2.5` | 480p to 4K (4K is rolling out: if refused, 1080p) | 4–30 s | the same | about 2,800 a second (15 s = 42,010) |
| `bytedance-seedance-v2.5-edit` | 480p to 4K | follows the source clip | prompt, `reference_videos` (required: the clip to edit), `reference_images`, `reference_audios` | not priced yet |
| `bytedance-seedance-v2.5-extend` | 480p to 4K | 4–30 s of new footage | as Edit | not priced yet |

- **Aspect ratio:** 16:9 by default (also 21:9, 4:3, 1:1, 3:4, 9:16, auto). Edit and Extend keep the source's. Flash's
  720p comes back 1280x720; the installers scale it to the film's 1920x1080.
- **`generate_audio`** is on by default. Keep it on whenever a track is wired: with it off the track is thrown away and
  the mouths don't follow it. Wiring a track switches it back on by itself (seen on a test node).
- **How many references:** the connector's guide gives up to 10 image, video and audio references. Dreamina's own site
  allows more (30 images, 10 videos, 10 audio clips, each kind 30 s combined at most), but the official guide recommends
  1–8 distinct subjects, and stability drops as the count grows. Runway's guide puts the sweet spot at 4–5 assets.
- **One take per exchange** (the user's credit rule). The guides suggest iterating at 480p and delivering at 720p; do that
  only if the user asks for tests.
- A `camera_fixed` flag showed on a new node (false) but isn't in the schema. Untested: lock the camera in words.
- **Against MiniMax H3** (`minimax-h3`, scene 4, Nov 2026): it does the same job (pictures plus a track, its own cuts) for about 364 a second at 768p, five times cheaper than Flash. Its cuts landed within 0.08 s of the asked times, and its sound matched our track at 0.93–0.97. Seedance landed half a second early and matched at 0.76. MiniMax takes 5–15 s, Seedance up to 30 s. See the whole-shot-lipsync skill.

## Citing a reference in the prompt (tested Nov 2026)

The guides write `@Image 1`, `@Audio 1`. In this connector, don't type those: put a reference part where the tag belongs
and the backend renders the model's own token there.

1. Wire the inputs with `creative_connect_flow_nodes` and an explicit `target_port`: pictures to `reference_images`, the
   track to `reference_audios`, a clip to `reference_videos`. The node lists them in the order they were wired.
2. `creative_add_flow_node` takes the prompt as plain text only. Set the real prompt afterwards with
   `creative_update_node`, as a JSON parts list:
   ```json
   [{"type": "text", "text": "<Driver> corresponds to "},
    {"type": "image_reference", "reference": {"template_node_id": "<picture node id>"}},
    {"type": "text", "text": ". Use only his face, hair and coat. Do not use the image background. "},
    {"type": "audio_reference", "reference": {"template_node_id": "<track node id>"}},
    {"type": "text", "text": " holds the dialogue."}]
   ```
3. Read it back with `creative_get_flow_node`. It should show `prompt_parts` with every reference in place. Then
   `estimate_only`, then run once.

Both part types were accepted and stored (the test node "SYNTAX TEST ONLY" on the scene 70 flow, never run). A clip is
probably `video_reference`; untested. Scene 70 itself went in as plain text, so the model got six pictures with nothing
saying who was who.

## Writing the prompt

**Order:** the shot first, then the subject, the action, the place, the light and style, the audio, and the negatives
last.

`<shot size, camera> · <subject> · <action or event> · <scene, environment> · <light, colour, texture> · Audio: <…> · No <…>`

- **Name the shot first.** A shot clause up front tells Seedance the camera is directed. Without one it tends to animate
  the subject to feel less static (Runware).
- **Camera and subject in separate clauses.** They are independent axes, and merged the model flattens both. Name the
  subject's beats in order (walk, stop, turn): Seedance paces the runtime to the beats it's given. Keep one main action
  arc per shot.
- **Describe the motion, not the picture.** The references show what people look like; spend the words on what changes
  (connector guide).
- **Keep it tight.** The field takes 10,000 characters, but past a few hundred well-chosen words clauses start to drop.
  Cut before adding.
- **Camera words it reads directly:** push-in or dolly-in, pull-back, pan, tilt, tracking or follow, orbit or arc, crane,
  handheld, static or locked-off, dolly zoom, one-take, FPV, bullet time, speed ramp, whip pan. Pair a rare term with what
  should visibly happen ("rack focus: the leaves blur while his face sharpens"). Our default is a static, locked-off
  camera, with a move only where the shot needs one: the Festival Cut adds no camera move to a clip (the user, Dec 2026:
  "better bypass camera movements on video files"), so the clip's own camera is the shot's camera.
- **Negatives work, and read best at the end.** `No subtitles` matters most: the model sometimes captions dialogue by
  itself, and the film has its own subtitles. Also: no music, no extra voices, no text on screen, no distortion, no
  deformation or drift.
- **Marks for sound and text** (official guide): music in `( )`, sound effects in `< >`, dialogue in `{ }`, on-screen
  subtitles in `【 】`. Never ask for `【 】`.

## References: one role each

- **Bind every person, prop and place to its own picture, and say what to take from it:** "`<Mara>` corresponds to
  [picture]. Use only her face, blonde hair, clothes and the cloth bundle." Never write "pictures 1 to 4 are the four
  characters": that doesn't say which is which. Don't rely on names or labels drawn inside a picture either.
- **Add exclusions** wherever a picture holds things that could leak in: "Do not use the image background", "Do not use
  the people in it" (for a place), "Do not copy its composition".
- **Several pictures of one person:** say so. "Both pictures show the same man, `<Jack>`. Only one Jack appears."
  Separate pictures work better than one collage.
- **Many references:** group them under `[Characters]`, `[Props]`, `[Place]`, `[Dialogue]`, and add "Do not swap the
  characters' faces, clothes, positions or lines." A character in several places can get a short profile: their
  picture, their fixed prop, what they must not have.
- **Pick the references per shot.** In each timed shot, name the people and place it uses. A multi-reference prompt
  isn't meant to show every picture at once.
- **Names in angle brackets** (`<Driver>`, `<Jack>`) keep the binding clear. Use the same name every time.
- **Our pictures:** the user's `public/film/img/vid_references/` shots plus the shots' original stills. A single face
  is the cleanest identity reference. A still with several people works as a place and blocking reference.
- **Anchors:** "[picture] is the first frame…" and "[picture] is the last frame…" can sit in the same prompt as other
  references. Describe each anchor separately, keep their aspect ratios the same, and write the action that gets from one
  to the other. Several keyframes: "Use [p1], [p2], [p3] as keyframes in this order", one state each.
- **Storyboard:** one grid picture (15 panels at most, clean line art) can give the shot order. State its reading order
  and "Do not use its line-art style or labels".

## Timing: stages or seconds

- **Stages by default.** Give each stage one main change and say what is visible at its end: "End state: Mara is back
  at the door, Jack still facing the driver."
- **Seconds for cuts, entrances and handoffs.** Use ranges at about one-second precision, continuous and not
  overlapping: `[0-3s]: … [3-5s]: … [5-8s]: …`. Exact points ("At 5 s, cut to…") and relative timing ("two seconds after
  he speaks…") also work.
- **They are time budgets, not edit points.** Things can land a little before or after a boundary, and frame-accurate
  timing needs post-production (official guide). Ours came out about half a second early: scene 70 cut at 2.3 s and
  5.0 s for an asked 2.8 s and 5.5 s. So don't plan to cut the clip at the film's joins. Lay it as one continuous take
  (`install_run_clip.py --any`): its own cuts are the ones seen.
- **Round the film's shot changes to whole seconds**, and set each boundary so every line sits wholly inside the shot of
  the person who says it.
- **Don't overfill or underfill a range.** Too little and the model improvises. Too much and it cuts hard or drops a
  beat. No micro-timing ("three blinks in a second").
- **Length by beats:** 4–5 s for one beat (under about 5 s it compresses hard), 8 s for a small exchange, 15 s for a
  scene with a couple of connected beats, 30 s at most. Match it to the track.

## Dialogue and lip sync

- **Map the track and its speakers:** "[track] holds the dialogue. Lip-sync each line to its speaker at its time in the
  track. Add no other words."
- **Write each line's words in `{ }`, with the speaker, the language and the delivery**, inside the timed shot where it
  is spoken: `<Driver> says quietly into his sleeve, in English: {Position.}` Runway's guide also puts the transcript in
  the prompt when lip-syncing to audio.
- **Always give the language.** The model's default is Chinese. Add an accent when it matters: "in natural British
  English".
- **Where the lines come from:** the words are the beats' `text` in `src/data/nobodys-witness-film.json` (the voice
  beats whose `audioUrl` is the line's file), unless the Festival Cut rewrote the line: then they're in `textPatches`
  in `src/data/festival-cut.json`. The times come from `shot-voice-track.ts … --to <last beat>`, in its printout and
  `<track>.json`.
- **Outside, mention the rain** (the user's rule, Dec 2026). Say it is falling and the street is wet and shining, as the example below does ("at night in heavy rain… wet reflections"). Scene 98 has no rain (the user, Dec 2026: "no rain on that scene"): none falling and none in the sound, the rooftop as its pictures show it.
- **Listening shots:** "Nobody speaks; only the rain." The track holds room tone there.
- **The clip plays muted** over the film's own voices, so Seedance's sound only drives the mouths. Ask for "Audio: only
  the dialogue from [track], rain and distant traffic. No music."

## Performance: show it, don't name it

Emotion words ("tense", "furious") and force verbs ("shoves", "shouts", "slams") leave the model to pick the intensity,
and it goes big. The official guide says to give two to four cues you can see or hear (eyes, brows, mouth, breathing,
gaze, hands) and say whether the outward behaviour is restrained or explicit.

- **Scale words:** firm, controlled, small, brief, restrained, urgent but contained. "No violent movement."
- **A change of feeling:** trigger, then the first visible reaction, then the cues changing, then the final behaviour.
  "When the driver lowers his wrist, Jack's eyes narrow and his breathing quickens; he puts a hand on Mara's shoulder and
  steers her back, firm but controlled."
- **The track sets the voice's level.** It already carries how loud a line is. Direct the face and body, not "shouting".

## Template: one exchange

This is scene 70 rewritten with the guides, laid out like the official multi-reference prompt. A `[bracketed]` item is
a reference part (see above), not typed text.

```
[Characters]
<Driver> corresponds to [driver picture]. Use only his face, hair and dark coat. Do not use the image background.
<Jack> corresponds to [Jack picture]. Use only his face, hair and dark coat.
<Mara> corresponds to [Mara picture]. Use only her face, blonde hair, clothes and the cloth bundle she carries.
[Place]
<The underpass> references [wide still]. Use only the place: the expressway above, the grey sedan, the Hive door, the
night light. Do not use the people in it.
[Dialogue]
[track] holds the dialogue: <Driver>'s line in the first shot, <Jack>'s in the third. Lip-sync each line to its
speaker at its time in the track. Add no other words.

Three shots with hard cuts, at night in heavy rain.
[0-3s] Static medium shot. <Driver> stands by the grey sedan, lifts his wrist and says quietly into his sleeve, in
English: {Position.} End state: his eyes on <Jack>.
[3-5s] Hard cut. Static wide shot. <Jack> and <Driver> look at each other across the wet road, very still. Nobody
speaks; only the rain.
[5-8s] Hard cut. Static medium shot. <Jack> puts a hand on <Mara>'s shoulder and pushes her back toward the Hive door,
firm and protective, not violent: jaw set, eyes still on <Driver>, one quick breath. He says urgently, in English:
{Run!} End state: <Mara> back at the door, <Jack> between her and <Driver>.

Keep each person's face, hair and clothes, one grey sedan and the Hive door throughout. Only the speaker's mouth moves
on each line.
Photoreal night rain, wet reflections, film grain, real-time motion.
Audio: only the dialogue from [track], rain and distant traffic.
No music, no extra voices, no subtitles, no text on screen, no distortion, no deformation or drift.
```

## Editing or extending a clip (not used yet)

- **Edit** (`bytedance-seedance-v2.5-edit`): the source clip is the only master. State the change, its scope (what may
  change, and when), what any new reference defines, and everything to keep. Length and aspect follow the source, to
  within about 0.3 s. For example: "Edit [clip]. Only from 5 to 8 s, make `<Jack>`'s push gentler: a hand on her
  shoulder guiding her back, not a shove. Keep every face, the dialogue, the lip sync, the cuts, the camera and the
  timing from [clip]." This could tone a performance down without remaking the scene. Do it only if the user asks:
  scene 70 is "leave for now".
- **Extend** (`bytedance-seedance-v2.5-extend`): describe the source's last frame first (pose, props, camera, light,
  direction of movement), then what happens next, and "keep each person the same continuous instance". To extend
  backwards, end on the source's first frame and describe it.

## Check and install

- **Where it cut:**
  ```bash
  ffmpeg -hide_banner -i clip.mp4 -vf "select='gt(scene,0.3)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*'
  ```
  On the installed scene 70 pieces this found 2.29 s, and 2.21 s into the piece that starts at 2.83 s.
- **Mouths:** `mouth_check.py` with `--track`, and `cue_check.py` for a timed look (whole-shot-lipsync scripts).
- **Install** as for any one-generation exchange: `install_run_clip.py <clip> <slug> <beat> … --lipsync <track> --any`.
  When the exchange is one shot split into pieces by `inserts` (shot/reverse-shot), give the piece ids (`nw_b379~fc1` …); each piece's part goes in as the insert cut over its frames.
  Then `lipsync-timings.ts --write`, `breaths.ts --write`, `npm run build:festival-cut` and `npx vitest run`. Name
  the slug after the speakers (`driver-and-jack-…`).

## Before you run

- The user has seen the take sheet and their suggestions are in the prompt (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make suggestions on the take"). `npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot>... --title "..." --plan "..." --ref <picture>` shows every shot of the exchange, each reference, who says what and when, and the plan. A neighbour flagged "Same picture as the take" belongs in it.
- Every picture is bound to one named person or place, with what to use and what not to.
- The track is cited, and each line is in `{ }` with its speaker and language, inside its shot.
- Each shot opens with its shot clause, and the camera and the action are in separate clauses.
- Ranges are in whole seconds and continuous, with every line wholly inside its speaker's shot.
- The acting is two to four visible cues plus a scale word, with no force verbs the scene doesn't need.
- The negatives come last: no subtitles, no music, no extra voices.
- `generate_audio` is on, and `creative_get_flow_node` shows `prompt_parts` with every reference.
- Price with `estimate_only` first, and make one take.

## Results

**Scene 70, b1136 → b1138 → b1139** (Seedance 2.5 Flash, 8 s, 720p, 14,659 credits; six pictures and one track; a
plain-text prompt):
- Three shots, as asked. The cuts landed at 2.3 s and 5.0 s, against an asked 2.8 s and 5.5 s.
- The voices follow our track (correlation 0.76). Installed as one continuous take across the three shots.
- **The user: "good, he's a bit too aggressive".** The prompt said Jack "shoves the young blonde woman … and shouts at
  her", with nothing to hold it back, and the pictures weren't bound to people. The clip stays as it is, at the user's
  word. The template above is the rewrite for next time.

## Sources

- The official Seedance 2.5 prompt guide (Dreamina / BytePlus) and Runware's "Prompting — Seedance 2.5"
  (runware.ai/docs/models/bytedance-seedance-2-5/guides/prompting), both pasted by the user, Nov 2026.
- The connector's model guide for the Seedance family (`creative_get_model_guide`) and the four model schemas.
- Runway's Seedance 2.0 prompt guide (runway.com/resources/seedance-2-0-prompt-guide), for the asset count and the
  transcript in lip-sync prompts. It was read only through search summaries, like Kapwing's, Luma's, fal.ai's and
  Higgsfield's guides: their sites can't be reached from this environment.
