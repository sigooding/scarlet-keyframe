---
name: happywan-video
description: Plan and make video for Nobody's Witness / Scarlet Keyframe with HappyWan through the ElevenLabs connector, the only video method. Use for any take, talking shot, lip sync, moving or animated shot, remake or fix of a clip, even if the user never names HappyWan.
---

# HappyWan video

The only video method, for dialogue, action and empty shots alike, with no fallbacks. One take covers a whole exchange or a run of shots: it cuts where the prompt says and lip-syncs everyone on camera to one voice track.

This is the working page. The tests, the reasons and the user's words are in `references/full-notes.md` (15,000 tokens): grep it, never read it whole. `CLAUDE.md` wins over both.

## Steps

1. **Read the shots:** `npx vite-node .claude/skills/kling-video/scripts/shot-info.ts <beat>...` gives lengths, pictures, neighbours and `sameRun`. Grep `docs/festival-fixes.md`, `takes/README.md` and `scripts/festival/greybox/scenes.md` for the scene: there may already be a take, a plan, a 3D set or a note.
2. **Send the sheet, then wait** for the user's suggestions:
   ```bash
   npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot>... --title "..." --plan "..." --alt-ref "<picture>::<job>" [--ref "<picture>::<job>"] [--map <picture>] [--not-sent "<shot>::<why>"]
   ```
   `--alt-ref` is Route 2 (green; `make:<picture>` marks one still to be made from it), `--ref` an extra picture for Route 1 (blue), `--map` a plan or 3D view only the user sees (grey). One `--plan` line each for length, track, cuts, cameras, action, weather and price. Where the shots change, add `--shot "<shot>::<3D view>::<heading>::<what happens>"` for each: a storyboard, new view beside the old still (example: `takes/plans-and-sketches/inn-raid/take-6-sheet.sh`).
3. **Track:** `shot-voice-track.ts` (`whole-shot-lipsync`), always with room tone or weather under it. A near-silent track failed twice and was charged twice.
4. **References, prompt, generate:** below. One take, once.
5. **Check it, send the raw take, then wait:** no edit to a downloaded clip (trim, fix, reframe, upscale) before the user has watched it. Then fit and install, at 480p: `whole-shot-lipsync`.

## References (Route 2)

- **The place, empty:** one wide picture for each direction a camera looks; outside, an aerial of the whole place plus the two directions. Index: `public/film/img/sets/README.md`. A missing room is an edit of the scene's best picture: Nano Banana 3, or GPT Image 2.5 Sunburst where the layout must hold.
- **The people:** a cast head each, in the look the scene has (`public/film/img/cast/README.md`).
- **Anything seen close:** a photograph, a document, a screen, a mask. In words alone, Mara's passport photo came out as a child and the raid's masks changed in every shot. Keep them in `public/film/img/props/`.
- **Anything that moves into the open** needs its own clear, whole picture. The raid's pickup was half hidden by a gate in its reference, and drove out a newer model; the porch behind it came out lit. Say what is dark in the shot's own words too.
- **A frame from a take** goes through Nano Banana 3 first (`gemini-nano-banana-3-upscale`, or an edit: "Recreate reference 1 as a sharp, high-resolution photograph…").
- **Never** a board of a shot, nor a still of the grey 3D set. The user's own reference shots are in `public/film/img/vid_references/`.
- **A 3D view as the layout for Nano Banana** gives several empty views on one sheet (the raid's yard: four for 1,031 credits). Render it without its rain, which is copied as hard white dashes, and say which views show no lamp.
- **Route 1** (the shots' own boards) only when the sets don't exist or the user picks it: boards leak wrong sides, extra people and built-in props into the take.

### Character sheets

A look with no cast picture gets a sheet before its take, from the film's best pictures of that look, which the user picks. Nano Banana 3 (`gemini-nano-banana-3`, 16:9, 4K: 687 credits plus about 172 for each picture sent, so join those into one or two collages), plain mid-grey: a face close-up in the left third, then the same person full length from the front, from the side the cameras see and from behind; hands empty, no text, the scene's make-up. Save `<look>-sheet.jpg` and the close-up as `<look>-head.jpg`, and index both.

## Writing the prompt

The method is HappyWan's own guide (the `happywan-pe-en` skill; the user: "only use the skills prompting and use with elevenlabs"). The template below is that guide with our rules in it, so write from the template. Don't load that skill for a take: grep `.agents/skills/happywan-pe-en/SKILL.md` for what the template doesn't cover, and skip its update check, settings and limits.

**The prompt is the storyboard:** every shot, cut, camera, action, prop and time is in words.
- **Room map first:** the fixed points; which door, in every shot, if there are two ("the grey door" got the wrong one knocked on); who is where (left or right of frame, near or far), facing and looking where; where people enter and leave, as the reference picture shows it (its camera is kept), and which furniture is solid; where each camera stands. Keep the 180° line. List everyone who is there for the whole take, and say no one else is. **Whoever is near is in the frame,** at a named place: a man "out of the picture, close by" was drawn in the wrong spot, then faded out.
- **Lines:** speaker, words and times for each, at least 0.4 s after a cut, no more than five words a second. "Her lips form every word from A to B; closed before and after." The speaking face is turned slightly to the camera, never full profile. A listener held for long gets one small timed reaction (a glance down, a nod).
- **A shot of one face:** take the off-screen voice out of the track (fill with room tone) and say it is unheard. HappyWan puts any voice it hears on the face it shows.
- **A phone call cuts to both ends:** both rooms and both heads, each speaker on their own lines.
- **Pace:** "natural, real-time speed", and a pace for each walk. "Walks fast" and "hurries" became a rush and a jog; "barely" became nothing.
- **Gestures** plainly, with their time: "at 9.5 s he turns his head slowly to his left, then to his right, once: no". A refusal too: "his hands stay in his coat pockets".
- **Props:** who holds each, from which shot on. A prop that arrives must arrive on screen. The light in a prop's picture carries into the take, so match it to the room first. A prop that a neighbouring take shows too needs its picture in both: in words, a sheet of six photographs came out as a row of five.
- **Contact** (a foot on a pedal, a hand on a handle): "its sole on the gas pedal" came out beside the pedal, but a foot that comes from elsewhere and stamps on it landed. Write the move onto the thing, or send a picture of the contact.
- **Feet:** one shoe on, one bare? Say which in every shot where feet show, as "the foot nearer the camera", not left or right.
- **No over-the-shoulder shot,** and never one person's back and face in the same frame: it drew two Jacks.
- **Guns:** in plain, honest words (a scene from a film, actors with prop guns, nobody hurt, no blood). A raised or fired gun is often blocked: cut away to a face or the rain on the sound of it. A picture of a man holding one was blocked at upload (26 Dec 2026): send his costume with empty hands and name the prop gun in words. Don't disguise words or files to get past a filter; if it refuses, tell the user.
- **Masks:** a picture, and the mask named for each man in every shot. With both they held through five shots (`takes/happywan-inn/raid-take-2-lobby-12s.mp4`). Say "no hole at the mouth" as well: it cut a tiny one.
- **Exclusions say what stays:** "No music. Keep the rain and her heels." A light that goes out makes no sound ("no lightswitch sound needed"): "no click, no switch sound". Words on screen are named separately.
- **Several pictures of one person** are bound together: "all four show one woman".

**The film's wide frame:** black bars hide the top and bottom 88 of the clip's 720 rows. Ask for every head, hand and action in the middle three quarters of the height (it is in the template); a cut-off head is mended free by moving the picture inside the clip, `scripts/festival/fit-to-take/reframe.py`.

**Cameras are ours to choose,** in film words for every shot: angle and height, lens feel, a move with its start and end, what stays sharp, or "the camera is still". Design each for its beat and vary them: close and physical, then wide and small, then still where the action stops. Give the body its truth: weight, balance, breath, what the shoes and the ground do. A gentle move or low angle suits dialogue too. "35mm" means a natural, slightly wide lens, not a grade. A run of short beats in one place is one long take with a hard cut on each beat.

## Generate

1. Commit the pictures and the track (in `lipsync-audio/`, removed before the PR) and push. `creative_create_flow`; `creative_attach_reference_file` for each, from `https://raw.githubusercontent.com/sigooding/scarlet-keyframe/<sha>/...`.
2. `creative_add_flow_node`: `node_type: "video-generation"`, `model_id: "happy-wan"`, `model_parameters: {"resolution": "480p", "aspect_ratio": "16:9", "duration_secs": N, "generate_audio": true}`.
3. `creative_connect_flow_nodes`: pictures to `target_port: "reference_images"`, the track to `"reference_audios"`. **Not `connect_from`,** which wires them as start and end frames. Read the node back with `creative_get_flow_node`.
4. `creative_update_node`: the prompt as a parts list, `text` parts with an `image_reference` / `audio_reference` part (the node's id) where the template has `[picture: …]` / `[track: …]`.
5. `creative_run_flow_nodes` with `estimate_only`, then once for real. Poll `creative_get_flow_run_status`; the master is `full_res_url` in `creative_get_generations`.

- **Price:** 480p, the default since 30 Dec 2026, about 303 credits a second: 14 s = 4,242, 45 s = 13,634. 720p costs double. A reference video is billed for its own length as well. Upscaling waits for the end of the film or the user's word: `topaz-video-upscale-v2`, Proteus, factor 2.25, about 90 a second (set both with `creative_update_node` after adding the node).
- **Length:** 2 to 45 whole seconds. At 480p, 45 s with 16 lines and 14 shots came back whole in 13 minutes (30 Dec 2026): plan a whole scene as one take. At 720p, six of eight takes of 38 s or more timed out: stay under 35 s there. Split a longer exchange where one speaker hands over to the other; carry a run without dialogue on with Extend. Where two takes meet, change the framing: the same close-up on both sides makes the face jump.
- Cuts land within about 0.1 s of the times asked, unless an action runs long.
- A blocked prompt isn't charged. "Error from model provider" is. Never run it again to retry.

## HappyWan Extend, and HappyWan Edit for mistakes

Both bill the source clip as well as the output, default to 1080p (set the take's own) and need `estimate_only` first.
- **Extend** (`happy-wan-extend-video`), for the second part of a long take: the source goes to `reference_videos`; send only its last 2.5 s or so (2 s is the least), from its last cut. `duration_secs` is the new part. Face, clothes, place and light carry on. It takes no pictures and no track, so it is best without dialogue. It gives 16 frames a second, so motion steps slightly.
- **Edit** (`happy-wan-edit-video`), for a wrong prop, face, colour or mask, before any remake: cut out only the stretch that's wrong (2 s or more, on its cuts) and wire it to `video`; write `@Video1` as plain text (video parts are refused); the right pictures go to `reference_images`. Name the change first, then everything that stays. About 1,212 credits a second (5 s = 6,009). It can come back 2 frames short, so install it on its own frames, and check it like a new take.
- **Edit doesn't dry** wet cloth or hair (6,059 credits lost).
- **Before a remake, try these:** an action that comes too early: re-cut the take's own shots around it. A small mistake in a slow shot: one Nano Banana 3 picture of a crop (305 credits), tracked over the frames (`takes/plans-and-sketches/fix-scripts/`); a person missing from a wide shot, the same way (`hotel-woman.py` there, 407 credits), so count the people in every shot. A flat prop (a photo, a card): `takes/plans-and-sketches/s6-b141-passport-composite/`, no credits.
- Never mix a take with an older clip of the same exchange: clothes, set and light change at the cut.

## 3D guide video

Where positions must be exact, a grey rehearsal (`scripts/festival/greybox/README.md`, "Why and how we use it") goes to `reference_videos`. It worked well for a silent shot. With dialogue the grey faces killed the lip sync, so give the figures mouths that open with their lines, and say the guide shows positions, not faces.

## Prompt template (Route 2)

Worked prompts: `examples/`, and `takes/plans-and-sketches/*-prompt.md` for the newer ones. Open the one nearest your scene.

````text
[Overview]
A cinematic [tone] scene from a feature film: one take with hard cuts between K shots, at <t1>, <t2> … seconds. [One sentence: what happens, and how it ends.]

[Reference assets]
[picture: sets/<place>/wide.jpg] is [the place], empty: use it for [the room and its contents] throughout. Nobody is in it; [the characters] are added as described.
[picture: cast/<id>/<look>-head.jpg] is [Name]: use it only for [her] face, hair and clothes, never for its plain grey studio background. [A sheet: "on the left a close-up of her face, then the same woman full length from the front, from her right side and from behind. All four show one woman."]
[picture: props/<prop>.jpg] is [the prop]: [who holds it, in which shots]. Whenever it is seen, it shows exactly this picture.
[track: the voice track] is the scene's dialogue: [Name]'s and [Name]'s own voices over [the scene's quiet]. Play it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

[Overall direction]
[The place], [city, district], [time of day]. [Outside: "Rain is falling hard; the street is wet and shining, every light reflected in it."] The room map: [fixed points and light]; [who is where, facing and looking where]; [where people enter and leave]. [Each character: age, hair, clothes, bearing.] The props: [each, where it is, who holds it from which shot on]. Nobody else is there. Keep [both] faces, hair and clothes exactly as in the references. Cinematic and photorealistic, in the place's own light: the full 16:9 frame, no letterbox bars; no added colour grade. The picture is composed for a wide cinema screen: every head, hand and important action stays inside the middle three quarters of its height, with only ceiling, sky or floor at the very top and bottom. No subtitles or captions[; the only words on screen are …]. [The camera moves only as each shot says / stays still in every shot.] All movement is at natural, real-time speed, never sped up: people walk at a normal, steady pace unless a shot says they run.
Voices: only the [two] voices in the track, at its times. Sound: [the scene's own: rain on the roof, a train, the room's quiet]. No music.

[Shot plan]
Shot 1 [0-<t>s]: [Size and subject; the camera: angle, height, lens feel; still, or its move from where to where.] [Who is where, facing and looking where, holding what.] [The action: start, trigger, action, result, with times.] From <a> to <b> seconds [Name] says quietly: "<line>" ([her] lips form every word from <a> to <b>; closed before and after).
Shot 2 [<t>-<t2>s]: Hard cut. …
````

Leave film grain out of the prompt altogether, even as "no film grain".
