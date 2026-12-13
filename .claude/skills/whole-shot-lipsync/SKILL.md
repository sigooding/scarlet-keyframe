---
name: whole-shot-lipsync
description: Make lip-sync video for a Nobody's Witness / Scarlet Keyframe shot as ONE clip covering the whole shot, so the shot never cuts. Use this whenever the user asks for lip sync, a talking shot, a character speaking on camera, Aurora / HeyGen / MiniMax / OmniHuman / Seedance lip sync, "make them talk", or dialogue video, and above all when one actor stays on camera while another person also speaks in the shot, or one picture runs over several beats, or the user asks about silence or timing in a lip sync, even if the user never says "whole shot".
---

# Whole-shot lip sync

## The rule

When a shot stays on one actor while someone else also speaks in it, make **one** lip-sync clip for that actor's whole shot:

- the voice track runs the shot's exact length and doesn't loop;
- it holds only the on-camera actor's lines, each at the moment it is spoken in the film;
- every other voice is taken out, and its gap keeps the scene's own room tone (silence only where the scene has none), so the timing is kept;
- where the model takes a prompt, it says the actor stops and listens through those gaps, and can time one clear gesture.
- Check Vid_References folder for suitable additional shots if available,

Why: a clip per line forces cuts or freezes inside the shot. One take with the pauses kept reads as one continuous performance, and it stays in step with the film, whose mix still plays the other actor's voice. So you can use 2-3 shots of the same character. Prompting the man speaks and then the woman speaks. Or the old man speaks the young one listens.

## One generation per exchange (the user's rule, Nov 2026)

**Don't make one clip per beat.** Lip-sync models handle long tracks, so give them the whole exchange in one go and let the cuts come from the model or from the edit.

**Build one track for the exchange:**
`shot-voice-track.ts <first beat> <speaker>[+<speaker>] <out.mp3> --to <last beat>`
It holds every on-camera speaker's lines at their film times, with room tone between them.

**Upload every picture of the scene:** the user's `vid_references` and the shots' original stills too.

**Three ways to make it:**
- **Seedance 2.5 or 2.5 Flash cuts between shots by itself.**
  - It takes up to 10 reference images plus the track (`reference_audios`), for 4–30 s.
  - **Write the prompt with `.claude/skills/seedance-video/SKILL.md`.** Bind each picture and the track to a named person with reference parts, time the shots in whole seconds (`[0-3s] … [3-5s] …`) with each line inside its speaker's shot, and give each line's words in `{ }`.
  - The times are budgets, not edit points: its cuts land within about half a second of the asked ones, so the clip goes in as one continuous take (below).
  - `generate_audio` must be on, or it ignores the track.
  - Wire the images to `reference_images` and the track to `reference_audios`.
- **MiniMax H3 (`minimax-h3`, not Max) also cuts between shots and keeps the track** (tested Nov 2026, scene 4; the user's method). About 364 credits a second at 768p, five times cheaper than Seedance Flash, and its cuts land on time.
  - Wire the pictures to `reference_images` and the track to `reference_audios`, never `start_frame` (references and frames can't be combined). Each reference audio is 2–15 s, the clip 5–15 s.
  - **Name the character and give each reference a job,** with reference parts in the prompt (seedance-video skill, "Citing a reference"): "Vera is the woman in [Image 1]: a locked identity and wardrobe reference… Use [Image 2] only for the room and her phone… [Audio 1] is Vera's own voice. Vera speaks exactly the words in it, at exactly its timing."
  - **Time every phrase and every cut** (the user's tip): "[0 to 3.8 seconds] Close-up of Vera. From 0.2 to 3.6 seconds Vera says: "…" [3.8 to 7.2 seconds] Hard cut to the phone… her voice goes on: from 3.9 to 5.2 seconds "…"". Find a line's phrases with `ffmpeg -af silencedetect=noise=-35dB:d=0.18` on its voice file.
  - With two speakers, name both and say who says what, when ("Mara says… Vera says…"), each line timed.
  - It can cut away to an object mid-line (the phone, with "MARA" legible on its screen): the voice runs on over it.
  - **Say where it is: city, country, district.** "A commuter train on a rainy day" drew British suburbs past the window; the film is in Tokyo. Write "a Tokyo commuter train, the grey Japanese suburbs of west Tokyo sliding past" (the user's note, Dec 2026).
  - **Mention the rain in every outside shot** (the user's rule, Dec 2026). Say it is falling and the street is wet and shining ("rain falls past the arch", "the road shining wet"), and put rain in the Audio line. Scene 98 has no rain (the user, Dec 2026: "no rain on that scene"): none falling and none in the sound, the rooftop as its pictures show it.
  - **A parked car: "stationary" is not enough.** Without it, batch one's b423 drove off down the street. In batch two the prompt said "the car is parked with the engine off and stays completely stationary the whole time: it never moves, nothing outside slides past the windows", and four of the five car takes still moved. The user rejected all four:
    - a view through the windscreen showed the road scrolling past;
    - in a two-shot from the front, the street slid by behind the car as if it were being tracked.

    Only a side two-shot held still (b411: Vera in the foreground, Jack at the wheel, a bar's sign glowing through the rain on the window). So for a car, frame it from the side with a fixed landmark in the window, name the landmark in the prompt, and never ask for a view through the windscreen or from the front. Or use HeyGen (one picture, no cuts), which kept the scene 14a car still.

    Check a car take by comparing the background in its first and last frames, not just the car. I passed b423's redo on its plate number, and the user caught the street sliding.
  - **Cuts are welcome** (the user, Dec 2026: "can add cuts"). Cut-ins, cut-aways to an object, or a cut to the speaker's face in a shot that doesn't show it all worked. Time each one.
  - **Name the props that matter and lock them to the references** (the user's note, Dec 2026). Scene 4's prompt never mentioned the cups, and the two small teacups in the room still (one set out, empty, for Mara) came out as big mugs. So say what each prop is and that it stays as it is in the picture: "the two small ceramic teacups exactly as in [Image 2], hers with cold tea, the other empty and clean". End with "Keep every prop exactly as in the references: do not add, enlarge or change any prop." Watch writing (a plate number, a name) and photographs: a printed face can start talking, so say "it is a still print; nobody in it moves or speaks".
  - `enhance_prompt` is on and can't be changed through the connector. It didn't spoil the timing.
  - 2K and 4K are the same 768p render upscaled, for 2.2× the price (11 s: 8,665 against 3,999).
  - **Not only for dialogue:** it suits shots without characters too (the user, Dec 2026). See the kling-video skill.
- **HeyGen, Aurora and OmniHuman take one picture.** Make ONE long clip per character and setup covering the whole exchange, and let the film's edit cut away to the other shots and back.
  - **Span only that actor's shots:** from the start of their first shot to the end of their last (`shot-voice-track.ts <their first shot> <speaker> <out> --to <their last shot>`). The seconds outside cost money and are never shown. Scene 14a: Vera's clip ran from her first shot to her last, Jack's from his first to his last, 27 s billed instead of 36.
  - **Most of each clip's listening plays under the other person's shot.** Put the one timed gesture in a listen inside the actor's *own* shot, or it lands unseen. In scene 14a, Vera's look-down landed exactly at 7.5 s, but under Jack's shot; only her eyes coming back up shows, at the start of her next shot (which happened to play well).
  - **Ask for a glance, not a turn.** "Glances over his shoulder down the street" became a full turn: Jack's back was to the camera for 2 s, and the frame re-composed around him. It was hidden under Vera's shot, but a face that must come back on camera needs a small move ("his eyes flick to the street and back").

**How many pictures each model takes** (checked in the connector's model schemas, Nov 2026):

| Model | Pictures | Notes |
|---|---|---|
| HeyGen Avatar 6 and 6 Turbo | 1 (`image`) plus the track | Best quality and cheapest (Turbo about 303 a second). Refused Ishida's scene 80 face under its terms of service: all five clips, though the prompts were harmless. Refusals aren't charged. Don't resend a picture it refused; use Aurora 2.0 |
| Creatify Aurora and Aurora 2.0 | 1 (`image`) plus the track | No multi-picture input. Aurora 2.0 took the face HeyGen refused (about 640 a second at 720p). It probably animates every face in the picture, so use it on single-face pictures |
| OmniHuman 1.5 | 1 (`image`) plus the track | About 970 a second |
| Seedance 2.5 and 2.5 Flash | Up to 10 (`reference_images`) plus the track (`reference_audios`), and start/end frames | Takes several pictures and cuts between shots by itself. `generate_audio` must be on |
| MiniMax H3 (`minimax-h3`) | Several (`reference_images`) plus the track (`reference_audios`); not with start/end frames | Cuts between shots on time and plays the track as its own sound. Max (`minimax-h3-max`) takes no references |

**Install it:** `install_run_clip.py <clip> <slug> <beat> <beat>… --lipsync <track> --any`
- List only the shots that should show this clip.
- With `--any`, each piece starts where its shot starts on the film's clock, measured from the first shot, so a cutaway left out (someone else's shot) keeps the clip in step.
- **Shot/reverse-shot made by inserts:** many exchanges are one shot split into pieces (`nw_b379`, `nw_b379~fc1`, `~fc2`, …), the reverse angle laid in as `inserts` cuts. Give the piece ids. Each one's part of the clip goes in as the insert cut over that piece's exact frames: a cut that showed a still gets the video, and a gap piece (the shot's own picture) gets a new cut. The shot's other pieces stay as they are.
- Name the slug after the speakers, e.g. `driver-and-jack-…`, so `lipsync-timings.ts` records them.
- **Check the pieces that are shown, not the whole clip.** Build each piece's own track (`shot-voice-track.ts <piece id> <speaker> <out> --silent`) and run `mouth_check.py` on the installed piece with `--track`. Jack's whole scene 14a clip scored 1.4 (he turned away and mouthed through Vera's long line), but those seconds play under her shot; his two shown pieces scored 2.4 and 28.7. On a piece with under about 1.5 s of silence the ratio is low by nature (a quiet word's tail counts as silence), so compare `lips_move_s` with `voice_s` there.
- HeyGen trims about 0.1 s of trailing silence from a long clip. The timing is intact (the voice matched the track at 0 ms, start and end); the installer holds the last frame over the gap.

**Price.** These are `estimate_only` figures from Nov 2026, 720p.

| Model | 15 s clip | Per second |
|---|---|---|
| Seedance 2.5 Flash | 27,485 | about 1,830 |
| MiniMax H3, 768p | 11 s: 3,999 | about 364 |
| Seedance 2.5 | 42,010 | about 2,800 |
| HeyGen Turbo (one picture) | | about 303 |
| Aurora 2.0 (one picture) | | about 640 |

A long single-picture clip pays for the cutaway seconds too, but it keeps the performance continuous.

**First one-generation exchange: scene 70, b1136 → b1138 → b1139** (the driver speaks into his sleeve, the look, Jack shoves Mara and shouts).
- **Inputs:** Seedance 2.5 Flash, 8 s, 720p, 14,659 credits. Six pictures (three originals, `s70-02` to `s70-04`) and one track from `--to` holding the driver's and Jack's lines.
- **Result:** three shots, as prompted. The voices follow our track. Seedance put its cuts at 2.3 s and 5.0 s, not exactly on the film's shot changes (2.8 s and 5.5 s).
- **Installing it:** the clip went in as one continuous take across the three shots (`install_run_clip.py … --any`). Its own cuts are the ones seen; the film's joins fall mid-take, where they can't be seen, and the voices stay in step.
- **The look shot:** its piece has no line, which `lipsync-timings.ts` now accepts for run pieces.
- **Score:** the user: "good, he's a bit too aggressive". Left as it is. The prompt said "shoves … and shouts" and didn't bind the pictures to people; the seedance-video skill has the rewrite.

**Scene 4, Vera's voicemail (nw_b91 from frame 242), MiniMax H3, 768p, 11 s, 3,999 credits** (the user's idea and method):
- **Inputs:** the close-up still (`38-nothing-yet`) as Vera's identity and the close-up angle, the message still (`39-the-message`) for the room and the phone, and her track from the pause between her lines (`--from 242`, room tone, TV murmur and rain in the gaps). Three timed shots: her face for "You left your umbrella. You'll get soaked.", a cut to the phone on the table for "Just call me. You don't have to say anything.", her face again for "Just call, so I know."
- **Result:**
  - The clip's sound is our track, phrase for phrase (0 ms, correlation 0.93–0.97; Seedance's was 0.76).
  - The cuts landed at 3.75 s and 7.12 s against an asked 3.8 and 7.2.
  - The lips work on each phrase and rest after it ("Just call, so I know": lips 7.29–9.0 s, phrase 7.33–9.0).
  - "MARA" is legible on the phone.
  - Her close-up came out a little looser than the still, nearer the answerphone shot.
- **Installed** with `install_clip.py` as a cut over frames 242–494 (voice offset 0 ms). The message's first half stays on the still for now.
- `mouth_check.py`'s lag figure read −417 ms on every part: the room tone in this track reads as constant voice, so compare `lips_move_s` with the phrase times instead.
- **Score: 10/10 from the user** ("10/10 for the price, and it kept the original voice and sound too, so that's the one from now on"). MiniMax H3 is the default for lip sync from Dec 2026.

**The first MiniMax batch (Dec 2026): ten takes, 138 s, 50,169 credits, all run at once** (scenes 4, 14a, 20b, 26 and 53a; flow "Festival Cut MiniMax H3 batch"):
- **Sound:** every take played our track at 0 ms (correlation 0.9 and up on nearly every line). One came back with inverted polarity (−1.00); that's harmless, since `install_clip.py` matches loudness envelopes.
- **Cuts:** most landed within 0.1 s. Others were 0.3 s early, 0.4 s late, and once 0.9 s late (b423, whose last line then drifted).
- **Detecting cuts:** the ffmpeg scene check misses a cut between two shots of the same person in the same room (scene 4, scene 20b), so look at the frames.
- **The user's review:**
  - Nine installed: scene 4's first half; 14a b390, b407 and b430; 20b b519–b521 and b523; 26 b668; 53a b910 and b916.
  - **b423 rejected: the parked car was moving.** Prompt "stationary".
  - The train take (b668) was kept, but it showed British streets: name the location.
- **How to run a batch:**
  1. `shot-voice-track.ts` builds each block's track (speakers joined with `+`, `--to` for several shots).
  2. `silencedetect` gives the phrase times.
  3. Push all the tracks in one commit and attach them with the pictures to one flow.
  4. Add one node per block, wire them all in one `creative_connect_flow_nodes` call, and set each prompt as a parts list.
  5. Price everything with one `estimate_only`, then run once.
  6. Download and check, send the raw takes to the user, and install only what they pass. The user reviews before anything is edited in.

**The second MiniMax batch (Dec 2026): twelve takes, 48,717 credits** (redos of b423 and b668, plus scenes 14a, 22 and 23; same flow):
- **Sound and cuts:** every take played our track at 0 ms, and every cut landed within 0.04–0.42 s of the asked time.
- **The user's review** ("the rest are perfect"): eight takes installed.
  - Scene 14a: b411's first half.
  - Scene 22: b555, in three takes.
  - Scene 23: b580, in three takes.
  - The train redo (b668). Naming "the JR Yamanote Line" and the Tokyo houses outside the window kept Tokyo there.
  - The four car takes were rejected (see "A parked car" above).
- **A long shot in several takes:** a take runs at most 15 s, so b555 (32 s) and b580 (30.5 s) were each split into three takes at phrase pauses.
  - Each take's track comes from `shot-voice-track.ts … --from <frame>`.
  - Each take goes in with `install_clip.py … --cut-to <frame>`; the last one needs no `--cut-to`.
  - The voices stay in step across the joins.
- **Make each join change framing.** Two joins had the same close-up on both sides, so the face jumps: b555 at frame 576 (Vera to Vera) and b580 at 304 (Ishida to Ishida). Open the next take on the other person listening, or from another angle.
- **From research before the batch:** keep takes to about 12 s, describe the camera in plain words, and give at most five pictures.

**The third MiniMax batch (Dec 2026): sixteen takes, 58,535 credits** (scenes 22 and 23 finished, plus three shots without characters; same flow):
- **The user's review:** "visually all are perfect". All sixteen are installed: 18 lip-sync pieces (127 lip syncs in step) and three motion clips (s10 b224, s23 b593, s95 b1567).
- **Sound:** every phrase of every take matched its track at 0 ms. The take's sound is the track with its polarity flipped, so the correlation reads -1.00; that is still a perfect match.
- **Cuts:** 18 of 19 landed within 0.5 s of the asked time, each in a pause.
  - The odd one was b589-B. The cut was asked at 4.0 s, 0.3 s before Ishida's short "Separated." (4.3–5.1 s). The model cut at 5.08 s, in the next pause, so the word is heard over Jack's close-up. Jack kept his mouth shut, so it plays as a reaction shot.
  - The model cuts in pauses. To have a line seen, put its cut in a pause of half a second or more, at least 0.3 s before the first word.
- **Download the master.** In the run status, `url` is a preview (`preview_content.mp4`, 840x480); `master_url` is the full take (`content.mp4`, 1344x768). Install the master.
- **A take across two shots.** Three takes ran from the end of one shot into the next: b578's insert into b579's close-up, b584 (Jack) into b586 (Ishida), and b589's end into b592's napkin insert. To install one:
  1. Install the first shot whole from the full clip.
  2. Trim the clip to the second shot's first frame with ffmpeg's `trim=start_frame=N`.
  3. Install the trim over the second shot, with that shot's own track (and `--cut-to` if a later take follows).
  - The model's own cut needn't fall on the film's shot boundary. Both pieces are one continuous piece of footage, so the boundary doesn't show.
- **Shots without characters work.** A car driving off down a wet street (it really drove away and turned the corner), a train passing an old building, a train over the yakitori stall. The backgrounds held with a locked camera and named landmarks (the vending machine, the barber's pole).
- **Acting from the prompt.** "Vera, drowsily, her cheek on her arms, eyes half closed … she falls asleep" (b566) came out as written.
- **`breaths.ts` now stops at the clip's last frame.** Run a second time, it had pushed b411's cut past the end of its clip (204 → 216 → 228 on a 216-frame clip).

**The fourth MiniMax batch (Dec 2026): fourteen takes, 55,990 credits.** It covered scene 25a (Vera and Jack at the counter, b636 and b644), scene 29 (Mrs Sakai's house, b718, b726 and b728) and scene 60 (Mara and Jack, b985, b991 and b996). Same flow.
- **The user's review:** "the rest are all good". All fourteen went in, as 14 lip-sync pieces (141 lip syncs in step) plus one motion clip.
- **The user's two notes to fix later** are in `docs/festival-fixes.md`, with the smaller things found in checking:
  - 01: Vera already has the breakfast before Jack brings it.
  - 02: Vera speaks across the counter, not turned slightly towards the camera.
- **A prop that arrives must arrive on screen.** b636 opened on the reference insert of the counter "exactly as in that picture". That still already has the breakfast on it, so the plate is there before Jack brings it ("What's this?" / "Breakfast."). When a line or an action brings a prop in, describe the shot without it, and give its arrival a time even if the reference shows it in place: "the counter in front of Vera is bare; at 1.2 s Jack's hand slides the plate in".
- **Keep a speaking face turned towards the camera.** b644's prompt had Vera "look up at the cooking show on the television" across the counter while she talked, so she spoke in profile. The user wants a speaker facing slightly towards the camera. Put the look near the lens, or say "three-quarter view, turned slightly towards the camera, eyes just off the lens".
- **The model adds cuts of its own.** It added one each in b728's second take and b996's first, at about 7 s, in the middle of a line.
  - An added cut can open on the framing the next take starts on, so the join between them has the same picture on both sides (b996 at frame 259).
  - Before installing a split shot, compare the last frame of each take with the first frame of the next.
- **A soft opening phrase can be lost.** b985's first, quiet phrase ("She was right there.") came out mumbled: the take's sound stops matching the track there, so the lips are made for the mumble, not the words.
- **Check the sound with `scripts/sync_check.py <take> <track>`.** The track's room-tone bed leaves silencedetect no gaps to split on, so a phrase-by-phrase check merges whole lines and reads low.
  - The script slides a 0.8 s window over every voiced stretch instead. It reads 0 ms on every window of a good take, and it lists the windows that don't match (b985: 3.6–5.2 s).
- **A take's tail can cover the next shot.** b728's second take ran past Mrs Sakai's last line into Jack reading the receipt. That tail went over nw_b732, a shot with no voice, with `install_motion_clip.py nw_b732 <take> s29-jack-reads-the-receipt --start 7.75`.

**Scene 14a, Vera and Jack in the car (nw_b379, pieces fc1–fc4), HeyGen Avatar 6 Turbo, 1080p:**
- **Inputs:** two clips, one per setup. Vera at the wheel (`427-she-hadnt-thought-of-that.jpg`), fc1 → fc3, 14.7 s, 4,545 credits. Jack at the window over her shoulder (`426-forty-metres.jpg`), fc2 → fc4, 11.2 s, 3,636 credits. Each track holds only that actor's lines, at their film times.
- **Result:** six lines across four cuts, every shown piece in step (mouth ratios 26.8, 68.4, 2.4 and 28.7; lips within 0.17 s of the voice). Installed with `install_run_clip.py --any` over the pieces, as insert cuts. Vera's look-down cue landed on time but under Jack's shot (see above).
- **Score: 8/10 from the user** ("it's good"). One HeyGen clip per setup across a shot/reverse-shot works.

Scene 80's Ishida clips (b1349, b1351, b1352, b1360) were made one per beat before this rule was clear. The user kept them.

## The method (the user's choice from Dec 2026: MiniMax H3)

**MiniMax H3 (`minimax-h3`, 768p) is the default** after scene 4's voicemail scored 10/10. The details are in "One generation per exchange" (above):
- the user sees the shots first, on a take sheet, and their suggestions go into the take (see "Steps");
- one take of up to 15 s per block of shots;
- the block's pictures as references, each with a job, and the characters named;
- one track of the block's lines (every speaker on camera in it), with the scene's room tone in the gaps;
- every phrase and every cut timed in the prompt;
- installed across the block's shots with `install_run_clip.py --any`.

Check the clip's sound against the track (it should be the track, at 0 ms), where it cut, and the lips on the faces. A shot longer than 15 s takes two blocks, the second as a cut-in from another angle.

HeyGen Avatar 6 Turbo is the fallback: for a face MiniMax won't render, or when only one picture and no cut is wanted. The HeyGen method below still holds for it.

### Route 2: room and characters only (tested Dec 2026)

Route 1, above, gives the model each shot's board. Route 2 gives it only the scene's place and its people:
- one wide picture of the room or street, for the place and the light;
- one picture per character, for face, hair and clothes.

Every shot is then described in words: what it frames, where it cuts, how the camera moves. Offer it next to route 1 on the take sheet (see "Steps"), and let the user pick. Why it exists: some boards disagree with the shots around them (s69's b1112 board shows a Mara who looks like Vera), and the model copies whatever it's given.

**The test: three 15 s MiniMax H3 takes, 16,359 credits.**
- **The takes:**
  - A: s69 b1109 + b1112, Jack and Mara in the Hive passage.
  - B: s9 b213, Vera and Okada at his bar's door in the rain.
  - C: s72 b1178 + b1183, Vera at the hotel bar when Ishida calls.
- **The user's review:** "some came out really good". B and C went in; A was left out (the user's call).
- **Characters held.** Each person was the same in every shot of a take, with their clothes and props: the rice-ball bundle, the red hair clip, the lighter and the gin and tonic.
- **Cuts came early.** Seven of nine cuts came 0.06–0.32 s before the time asked, one 0.52 s early, and one 0.04 s late. All but one fell in a pause; A's third came just as Jack finished his line. Put a cut at least 0.5 s before the next line's first word, and 0.5 s after the last line ends.
- **Camera moves came out as written:**
  - a tracking shot backwards down the passage, ahead of two people walking;
  - a tilt up from her hands to her face;
  - slow push-ins on a face.

  Say "the camera is still" for every other shot.
- **An insert can carry readable text:** "ISHIDA" on the phone screen, in a 0.8 s insert.
- **A character picture's background leaks into the take.** A's last shot used the wet street from s70-02 (the user's picture of Mara and Jack that night) instead of the passage. The prompt had said to use that picture "only for their faces, hair and clothes, not for its street", and the next shot in the film is back in the passage. Give character pictures whose background is the scene's own place, or crop them to the people.
- **A second speaker's lines can move.** In B the model started Okada's two middle lines 0.63 s and 0.48 s early, right after the cut to him, and his lips follow the take's own sound.
  - The film plays the take muted over its own voices, so the line went 0.55 s earlier to meet his lips: a `clipPatches` offset, with its subtitle moved in `textPatches`.
  - `sync_check.py` shows such a line as unmatched windows. Run it again with `--range 1.5` and it prints how far the words moved.
- **The model can add sound where the track has none:** a murmur on the phone while Vera listens. It doesn't matter in a muted clip, but check that the listener's mouth stays shut there (it did).

**The HappyWan test (Dec 2026): the user's best method yet.** One 14 s HappyWan take of s10 b251 (Vera's old photograph falls face up on Jack's desk), 8,483 credits. The model got only three pictures: the empty office (`public/film/img/sets/jack-office-night/wide.jpg`) and the two cast heads (`cast/nw_vera/coat-head.jpg`, `cast/nw_jack/coat-head.jpg`). The four shots were described in words: an overhead insert of the desk, Vera's close-up, Jack's close-up, Vera again. The user: "thats the best video method we have used to date its really good".
- **Cuts:** 2.04, 6.38 and 8.42 s, against 2.0, 6.3 and 8.4 asked.
- **Faces and place:** the faces matched the cast pictures in every shot. The lamp, phone, window and rain matched the empty set. The photograph, envelope, photo-booth strip and red bird clip came out as described.
- **Lips:** in step with the take's own sound (`lips_by_shot.py` r 0.81, 0.94, 0.84).
- **Lines:** HappyWan moved them: Vera's first line 0.83 s late, the others 0.1–0.6 s. The film's lines were moved to the take (see "HappyWan" below).
- **Why it worked:**
  - The empty set was cut from the film's own picture with Nano Banana 3, so no board's mistakes came with it.
  - The cast pictures are on plain grey, each with its job: "a locked reference for her face, hair, black coat and cream roll-neck. Use it only for her, never for its plain grey studio background."
  - Every shot, cut, phrase and prop was written out.
- **The prompt** is the model for the next ones: it's in `examples/happywan-route2-s10-b251.md`, beside this skill, with the references it named. Empty sets and cast pictures are indexed in `public/film/img/sets/` and `public/film/img/cast/`. Make the missing ones with Nano Banana 3 before a scene's take: the edit prompt is "Edit the provided image. Change: … Keep exactly the same: … Add nothing new. Do not change the input aspect ratio. Match the original image seamlessly." The roadside inn's six rooms and Mrs. Noda were made that way, 153 credits a picture (204 with two references).

### HappyWan: long takes with cuts (tested Dec 2026)

`happy-wan` is on the full ElevenLabs connector. One take runs 2 to 45 s, from up to 50 reference pictures and 10 audio references. It cuts where the prompt says and lip-syncs everyone on camera to the track.
- **On a flow:**
  1. `creative_create_flow`.
  2. `creative_attach_reference_file` for each picture and the track, from raw.githubusercontent.com URLs at a commit.
  3. `creative_add_flow_node` with `node_type: "video-generation"`, `model_id: "happy-wan"` and `model_parameters: {"resolution": "720p", "aspect_ratio": "16:9", "duration_secs": N, "generate_audio": true}`.
  4. `creative_connect_flow_nodes`: each picture to `reference_images`, the track to `reference_audios`.
  5. `creative_update_node` with the prompt as a parts list: text parts, and `image_reference` / `audio_reference` parts naming each reference's node id.
  6. `creative_run_flow_nodes` with `estimate_only`, then for real. Poll `creative_get_flow_run_status`, and download from `creative_get_generations`' `full_res_url`.
- **Length and render time:** `duration_secs` lists 5, 10, 15, 20, 30 and 45, but other whole seconds work too (14, 16, 19, 26, 29 and 33 have). 15 s took about 15 minutes to render, 30 s about 23 (the inn's take C about 24), 33 s about 28. Both 45 s tries of scene 98 failed with "Timed out while processing" after about 30 minutes, but the inn's 44 s take A finished in about 13. So a long take can work; if one times out, split the exchange where one speaker hands over to the other. The inn's 38 s phone call also timed out (after about 35 minutes, 12 Dec 2026), while every take of 21 s or less has finished, in 8 to 20 minutes. The user thinks the model is slow because it is new and busy. Keep takes to about 20 s.
- **Scene 1 lessons (the opening street, 13 Dec 2026):**
  - **`connect_from` wires frames, not references.** `creative_add_flow_node`'s `connect_from` put the first pictures on `start_frame` / `end_frame`. Disconnect them and reconnect each with `target_port: "reference_images"` (and the track to `reference_audios`), then read the node back with `creative_get_flow_node` before running.
  - **A near-silent track fails.** Take 1's track was digital silence with one 1.7 s line (mean −40 dB), and the run failed twice with "Error from model provider", charged both times. The same track with the scene's rain under the voice (`public/film/sfx/loop-window-rain.mp3` at +5 dB, mean about −26 dB) went through first time. Always lay the scene's room tone or weather under the whole track.
  - **A map of the place as a reference.** For an outside scene, give the model a high view of the whole place (a Nano Banana 3 edit of the boards: `public/film/img/sets/backstreet-kanda-night/aerial.jpg`) and the two directions the cameras look (`north.jpg`, `south.jpg`), and write the layout in words in the prompt's first lines ("looking NORTH, the barbershop is on the LEFT"). Take 1 kept every side of the lane right across four cuts.
  - **Ask for the pace.** "Walks fast" made Mara rush in (the user: "she comes in quite fast"). End every prompt with "All movement is at natural, real-time speed, never sped up: people walk at a normal, steady walking pace unless a shot says they run", and give each walk its own pace ("at an old man's pace, slow and uneven").
  - **The lips can follow the prompt's times, not the track.** Take 1's sound kept "Not tonight" at 13.7 s, but her mouth said it from 11.7 to 13.7 s (the user: "the lipsync is out"). `lips_by_shot.py --max-lag 3 --show` found it. The line was fitted to the lips: set the phrase's `lag` in the align file by hand, then `repace.py`.
  - **Ask for a small gesture plainly, with its time.** Take 3 asked for "he shakes his head, barely", and he closed his eyes instead (the user: "sakai doesn't shake his head?"). "Barely" reads as almost nothing. Write the movement out: "at 9.5 s he turns his head slowly to his left, then to his right, once: no". Check a gesture frame by frame (every 0.4 s) before describing the take to the user.
  - **A shooting can be blocked.** Take 4 (a man raises a suppressed pistol and the old man falls) failed with "This generation may violate our Terms of Service and has been blocked." Keep the gun and the shot off screen: cut away to a face or the rain on the sound of it.
- **Price:** about 606 credits a second at 720p: 8,483 for 14 s, 18,178 for 30 s, 19,996 for 33 s. The estimate is the price. Its first takes were charged half that, until partway through the 12 Dec batch, so count the full rate.
- **Prompt:** as for MiniMax ("One generation per exchange"): what happens, the place, the people, each reference's job, then `Shot N [a-bs]:` for every shot, with every phrase timed and the camera written out. Then the sound, and "keep the faces, hair and clothes exactly as in the references". Worked prompts, with their results, are in `examples/` beside this skill.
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

  `scripts/fit-to-take/cuts.py <take> <expected s>...` measures them, and `review.py <take> <sheet.jpg> <times>...` makes a contact sheet for checking the rooms, faces and props by eye.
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
- **No masked faces.** The raid's take E (five men in black masks) didn't work (the user, 12 Dec 2026: "forget masks because it dont work - seriously need to work on your prompting"). It was taken out of the film; the raid needs another way to show the men (no masks, or kept in the dark and the rain, unseen).
- **Don't ask for an over-the-shoulder shot.** The inn's B2b asked for "a close shot over Jack's shoulder at the payphone" and drew two Jacks, one at the phone and one as the shoulder. That shot was left out. Ask for the person alone, from the side or the front.
- **Say who holds each prop, and say a refusal plainly.** In the inn's take C, Mrs. Noda offered Jack her cigarettes and he took them, when in the film he doesn't (the user: "careful with prompting because jack took the cigarettes"). The retake (C4) says his hands stay in his coat pockets the whole shot, gives the offer its seconds, has him shake his head, and has her tuck the pack back in her apron pocket at a set time.
- **Fixing a board first.** A board with someone on the wrong side can be fixed with Nano Banana 3 before the take. Give it the board and the scene's other pictures, and ask for the person moved. Scene 98's b1622 had Jack on the right (the user: "jack on wrong side"); both fixed versions are in `takes/happywan-tests/`. With route 2 (empty sets and cast) this doesn't come up.
- **Joining two trims of one track:** pass the file to ffmpeg twice (`-i T -i T`). One input fed to two trims came out 3.7 s long.

**Fitting the film to the take ("gaps only").** The film plays the take muted over its own voice files, so each line must sit where the take says it. The scripts are in `scripts/fit-to-take/`. `<work>` is a scratch folder.
1. **The take's shots and lines:** `npx vite-node .claude/skills/whole-shot-lipsync/scripts/fit-to-take/dump-runs.ts <work>/runs.json <name>:<first shot>:<seconds>` writes the shots the take covers (frames, subtitles) and the lines anchored to them, on the take's clock.
2. **Find each phrase in the take:** `python3 .claude/skills/whole-shot-lipsync/scripts/fit-to-take/phrases.py <take.mp4> <work>/runs.json <name> <work>/align/<name>.json`. It splits each line into phrases at its pauses and finds each phrase in the take's sound by its envelope (searching ±2.5 s).
   - `melmatch.py <take> <align.json>` gives a second opinion from a log-mel match and flags the phrases where the two differ.
   - Settle those with `refine.py` (a narrow window around a centre) or `subphr.py` (split a phrase at its dips), both with `--write`.
3. **The plan:** `<work>/plan.json` gets an entry `{"<name>": {"shots": [the take's shots in order], "frames": {shot: frames as the take cuts it}, "lines": [clip ids], "write": true}}`. The frames come from the take's cuts.
4. **Re-pace:** `python3 .claude/skills/whole-shot-lipsync/scripts/fit-to-take/repace.py <work> <name>`.
   - Each line moves to where the take says its first phrase.
   - Where its phrases moved by different amounts, the line is cut at its pauses and the pauses are widened or narrowed, never a word. A pool-adjacent-violators fit keeps the phrases in order. The result is written as `<voice>-repaced.mp3` beside the original.
   - Subtitles move with their speaker's words, and the shots get the take's lengths.
   - It writes `<work>/plan-out/<name>.json` and `<work>/plan-out/<name>-voices.wav`.
5. **Check:** `python3 .claude/skills/whole-shot-lipsync/scripts/fit-to-take/slide.py <take.mp4> <work>/plan-out/<name>-voices.wav`. Every window should be within 40 ms.
6. **Merge and install:** `python3 .claude/skills/whole-shot-lipsync/scripts/fit-to-take/merge.py <work> <name>`. Then `install_run_clip.py <take> <slug> <shots...> --any --lipsync <work>/plan-out/<name>-voices.wav` (or `install_clip.py` for one shot), then the build, `pin-clip-shots.ts`, `audit-video-fit.ts` and the tests.
   - Name a two-speaker clip `<a>-and-<b>-<words>`, each speaker as one word, as the voice files spell them (`mrsnoda-and-jack-just-one-night`). The sync guard reads the speakers from the name: `mrs-noda-and-jack-…` recorded only her lines.

The 12 Dec batch (eight takes, route 1, 74,834 credits) and b251 were fitted this way: 13 of 13 windows within 40 ms on b251, and no new frozen endings in the audit.

### The HeyGen method (the user's choice from Nov 2026, now the fallback)

The passport-shot test settled it. The user found the result good, and better quality than before.
1. **Track:** the speaker's lines at their film times, with the scene's room tone in the gaps. This is the track script's default. Silence works too: the eight earlier HeyGen clips all had silent gaps, including the 10/10 one. No shot has been made both ways, so neither is proven better. Room tone is the default because it's the scene's real sound and the user liked the result.
2. **Model:** HeyGen Avatar 6 Turbo. It's the best quality of every model tried (the user scored it 10/10), and also the cheapest.
3. **Prompt:** the performance, plus at most one clear gesture timed in clip seconds (*"at about 5 seconds she glances down at the table, then back up"*). Also can cut to another shot after so many secs. In a long clip that the edit cuts away from, time the gesture inside one of the actor's own shots, where it will be seen.
4. **Speaker not in the picture:** cut to their close-up for the line, and let the shot's own picture or clip play before it.
5. **Breath:** never cut away the moment the talking stops; that was the user's note. Hold the speaker about half a second after the line, unless the next person speaks sooner. Build the track and the cut to cover that pause, so the actor rests naturally instead of freezing. After installing a cut, run `scripts/breaths.ts --write`.
6. **Check:** `mouth_check.py` should give a ratio of 5 or more, with the lips starting and stopping with the voice. `cue_check.py` shows whether the gesture landed.

## Steps

**Before anything is generated, show the user the shots** (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make suggestions on the take"). Make one sheet per planned take, send them, and wait for their suggestions before pricing and generating:
```bash
npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot> [<shot> ...] --title "..." --plan "..." [--plan "..."] [--ref <picture>[::<job>]] [--alt-ref <picture>[::<job>]]
```
- **Shots:** list each shot the take covers. A bare id takes in all its pieces, `<id>~fcN` one piece, and `<id>~fc0` the first piece only.
- **What a card shows:** the picture the model gets, the shot's length and place on the film's clock, what plays there now, every line with its speaker and timing from the take's start, and the board's words.
- **References:** add with `--ref`, including `video:/film/video/festival/<clip>.mp4` for a frame of a clip. Put each picture's job after `::` and the sheet prints it under the picture: `--ref "/film/img/s9/411-it-was-mine.jpg::Vera: face, hair, coat"`.
- **Offer both routes, and show the pictures each one sends** (the user, Dec 2026: "give me option in future to take that route but also give preview of images you will use before hand"):
  - **Route 1, the boards:** the take's own pictures (orange cards) plus any `--ref` pictures (blue).
  - **Route 2, room and characters only:** the scene's place and its people, given with `--alt-ref` (green cards). The model frames every shot itself, from cuts and camera moves described in words. See "Route 2" under "The method".
  - The sheet's header says which pictures each route sends. The user picks a route with their suggestions. Write both prompts only once they have picked.
- **Same picture:** a dimmed neighbour flagged "Same picture as the take" belongs in the take: its still next to the take would freeze the actor at the cut.
- **Plan lines:** give the take's length (and the length it's made at), the track, each line and cut with its time, the action, the weather, the model and the price.
- **Questions:** ask about anything in a picture that needs the user's call. In Dec 2026 two came up: a bullet hole already in the windscreen the round is meant to make, and a foreground figure who reads as the wrong person.

1. **Check the face.** Look at the shot's picture before spending anything. The face on camera must belong to the speaker: a phone shot once showed Mara while Vera's voice played. One clear face is best. With two faces some models animate the wrong one, though HeyGen got a man-and-woman pair right (see "Two people talking in one picture"). Some shots have no speaking face at all:
   - a point-of-view shot whose only face is a photograph (scene 6, Vera holding out Mara's passport photo; lip-synced, the photo would talk);
   - an over-the-shoulder shot with the mouth out of view (scene 14, Jack turning the sketchbook page);
   - a wide two-shot with small faces in profile (scene 6, the interview room).

   Those get a motion clip instead (the `kling-video` skill).

2. **Build the track.**
   ```bash
   npx vite-node .claude/skills/whole-shot-lipsync/scripts/shot-voice-track.ts <beatId> <speaker> <scratchpad>/track.mp3 [--bed] [--from <frame>]
   ```
   `<speaker>` is the name in the voice files (`/film/voice/<scene>/<nn>-<speaker>-<words>.mp3`), e.g. `vera`, `jack`, `kaneko`. It prints the shot's length and who speaks when; a line marked "off the track" is where the actor listens. It also writes `<track>.json` for step 5.
   - By default the scene's own room tone runs under the track (its ambience, at its film level and loop point, never another voice). The gaps then hold the real scene instead of digital silence. `--silent` leaves them silent. `--with-sfx` also lays in the scene's sound effects; that's untested, so check the result with `mouth_check.py`, because a loud effect might move the mouth.
   - `--from <frame>` starts the track part-way into the shot, for a cut (see "The speaker isn't in the picture").

3. **Give the model the track.** The ElevenLabs connector takes files by https URL (`creative_attach_reference_file`). Copy just the mp3 (not its `.json`) into `lipsync-audio/`, commit, push, and attach `https://raw.githubusercontent.com/<owner>/<repo>/<commit-sha>/lipsync-audio/<file>.mp3`. Delete the folder again before the PR is merged.

4. **Generate one clip for the whole shot.** Price it first with `estimate_only`, and never call a generation a second time to retry, because it charges again. Pick by what the shot needs:
   - `heygen-avatar6-turbo`: **the default**, about 303 credits a second (1080p). The user scored it 10/10. It kept the picture's framing in the passport test from a medium close-up; give it one clear face, close or medium. Its prompt directs expression, head movement and one timed gesture.
   - The other models and their prices are in "Choosing a model" below.
   - `minimax-h3-max-lipsync`: one face only, 5 to 14.8 s of audio, no prompt.
   - `minimax-h3`: pictures plus the track as references, its own cuts on time, about 364 a second at 768p (see "One generation per exchange").
   - `bytedance-seedance-v2.5` and `-flash`: several pictures plus audio with real action and its own cuts in one pass, but about 2,800 (Flash about 1,830) a second. Prompt it with the seedance-video skill.

   Write the prompt from step 2's timings, e.g. *"She speaks. From 3.2 s to 5.0 s she stops and listens to him off-screen, a small nod, then answers."* Keep the frame full 16:9; the app adds the letterbox. The app adds no camera move to a clip (the user, Dec 2026: "better bypass camera movements on video files"), so the take's own camera is the shot's camera. Say "the camera is still" for most shots, and ask for a move where the shot needs one: a slow push-in on a reaction, tracking a walk, a tilt up from the hands. It adds no grade or noir lighting either (the Festival Cut plays every clip in its own colours, Dec 2026), so don't ask the model for one.

5. **Install it.**
   ```bash
   python3 .claude/skills/whole-shot-lipsync/scripts/install_clip.py <scratchpad>/track.mp3 <clip.mp4 or URL> <slug> [--cut-from <frame>] [--text "Vera: ..."]
   ```
   It checks the clip's voice lines up with the track, conforms it to the shot's length plus 12 spare frames, writes `public/film/video/festival/lipsync-<slug>.mp4`, and makes it the shot's video (`videoShots` in `src/data/festival-cut.json`). A clip shorter than its shot holds its last frame until the cut, a freeze the festival test now refuses (see step 6). A track made with `--from` goes in as a cut instead (an `inserts` entry). `--cut-from` starts that cut later than the track did, and `--text` sets the cut's caption.

6. **Finish.**
   - Run `npm run build:festival-cut`. It measures the new clip's frames and where it stops moving (`src/data/video-clips.json`).
   - Run `npx vite-node scripts/festival/pin-clip-shots.ts` to pin the new shot's length. Add `--repin <shot>` for a shot whose length you changed on purpose.
   - Run `npx vite-node scripts/festival/audit-video-fit.ts`, then `npx vitest run src/core/festival-cut.test.ts`. The test "never stands a picture still before its cut" fails if a clip runs out before its cut, or stops moving more than 6 frames before it. Fit the shot to the take (`retimeShots`, `moveCuts`, or the cut's `to`; see `docs/timeline-fits-video-plan.md`), not the take to the shot.
   - Keep every raw take that isn't wholly in the film (left out, waiting for a verdict, or longer than the film's copy): copy it into `takes/<folder>/` and add it to `takes/README.md`. The scratchpad is lost when the session ends (the user, Dec 2026: "make sure all are saved").
   - Remove `lipsync-audio/`, then open a PR and merge it. The user has said there's no need to ask before merging.

## Choosing a model (priced Nov 2026, credits per second)

| Model | Res | Per second | Notes |
|---|---|---|---|
| `heygen-avatar6-turbo` | 1080p | **303** | The default. 10/10 from the user. Takes a motion prompt. |
| `heygen-avatar6-turbo` | 2K | 530 | Only resolution gained; the user upscales anyway. |
| `heygen-avatar6` (standard) | 1080p | 606 | Vera in the newsroom (b1412). Expressive, framing kept, in sync (lips 125 ms ahead, mouth rest ratio 38). **User: 7/10**, below Turbo at twice the price. |
| `heygen-avatar6` (standard) | 2K | 879 | |
| `heygen-avatar4` | 1080p | 606 | Older generation; untested. |
| `creatify-aurora` | 720p | 848 | Keeps the framing exactly. Nine clips in the film: Jack ("a man, a debt", "come on"), Mara ("that's him", "the bar, his voice"), Mrs Noda ("my husband"), Okada ("I looked, no", "no"), Vera ("you knew"). **The user rates its look the best so far.** But it **moves every face in the picture to the one voice.** In Vera's café two-shot ("reporting on me", b641), Jack's mouth moved 4.8× more while she spoke than in the silences. Its prompt guidance setting can't be changed here. Use Aurora only on pictures with one face; give two-shots to HeyGen, which gives each face its own lines. b641 was redone with HeyGen Turbo for that reason. |
| `bytedance-omnihuman-v1.5` | 1080p | 970 | Vera across the office table (b1434). Framing kept (it returned 1920×1088), calm and natural, the best mouth rest measured (ratio 68), in sync. Slow, about 6 minutes. **User: 9/10.** The strong second choice, at 3.2× Turbo's price. |
| `minimax-h3-max-lipsync` | 1080p | 970 | Needs at least 5 s of audio; no prompt; one face only. Untested. |
| `minimax-h3` | 768p | 364 | Reference pictures plus the track; cuts between shots on time; the track is its sound. Scene 4's voicemail (Nov 2026). |
| `veed-fabric-1-fast` | 720p | 1,212 | Untested; dearest and only 720p. |
| `bytedance-seedance-v2.5` | up to 4K | about 2,800 | Acts the scene from pictures and audio. Untested; Flash (720p, about 1,830) made scene 70's exchange in one take. See the seedance-video skill. |

When comparing models, give each a **different shot** (the user's rule), so every clip goes into the film. Price each with `estimate_only` first.

## A breath after the line

The user's note: no quick cut as soon as someone finishes talking. Leave a reasonable pause.

The earlier lip-sync cutaways each ran exactly the length of their line, so the film cut back the instant the speaker stopped. Of 300 places where a line ends, 31 cut within 0.3 s, and 23 of those were these cutaways. `scripts/breaths.ts --write` now moves each lip-sync cut's end to half a second after the line. It never goes past:
- the take's last moving frame, on the film's clock (from `src/data/video-clips.json`). The pause then plays on the shot under the cut, never on a frozen face (decision 1a in `docs/timeline-fits-video-plan.md`, Dec 2026);
- 120 ms before the next line;
- the shot's end.

It runs on to the cut rather than leave a sliver of the other picture. The film's timing doesn't change. That fixed 29 cuts. What's left (19, all quick exchanges) cuts on the other person's immediate reply, which is normal rhythm. Four whole shots end right on a line with a gap after it, the barber among them; fixing those would mean moving the cut point itself, and they're left alone.

For new clips, plan the pause in from the start: end the track and the cut about half a second after the line, so the model makes the actor rest instead of the clip freezing on its held frames.

## Several beats on one picture

The film often holds one picture over several beats, each with its own line. The user's example was scene 6, beats 25–27 of the film file (b142–b144), all on the passport-photo picture. The user's idea: one video for the whole run, with silence before and after the actor's lines so the lip sync lands on time. That's what this skill already does:

- **The Director's Export joins such a run into one shot.** There, b141–b144 are one 7.9 s shot, nw_b141. The track runs the whole shot, so the run gets one clip with no cuts.
- **Only five runs are still separate shots** (Nov 2026):
  - s3 b71+b72
  - s14 b356+b358
  - s63a b1053+b1055
  - s98 b1610+b1611
  - s99a b1661+b1662 (already one LTX clip over both shots)

  None of them has a speaking face on camera.
- **A split run with a speaker on camera** (the user's rule: merge same-picture shots before making video). Make a track for each shot and join them into one:
  ```bash
  ffmpeg -i a.mp3 -i b.mp3 -filter_complex concat=n=2:v=0:a=1 run.mp3
  ```
  Generate one clip from it, then lay it across the shots:
  ```bash
  python3 .claude/skills/kling-video/scripts/install_run_clip.py <clip> <slug> <beatId> <beatId> --lipsync run.mp3
  ```
  It cuts at the exact frames, at real speed, and records the sync. `install_clip.py` refuses a single shot of a run (`--single` overrides).

## The speaker isn't in the picture

When a shot's picture doesn't show the person speaking, the Festival Cut cuts to their close-up for the line. Examples are a point-of-view shot or someone's hands. This was already done for Vera in b137 and b157. Make the close-up with this skill, from the same angle used for them elsewhere in the scene.

**The passport photo** (scene 6, beats 25–27 of the film file, joined in nw_b141) was done this way, at the user's request:
1. **Track:** `--from 32` starts 1.3 s before Vera's line, so the model begins at rest. (It was `--bed` then; room tone is now the default.) The scene's room tone (the police-station loop) fills the gaps, and Ishida's off-screen "In case." comes out of it.
2. **Clip:** HeyGen, from Vera facing camera over Ishida's shoulder (`s6_picks/55-i-speak-japanese-v1.jpg`), 2,121 credits.
3. **Install:** `--cut-from 56` drops the lead-in. The cut runs from just before her line to the shot's end, and the shot's own video (the LTX passport clip) plays before it.

So the photo stays on screen while the narration describes it. Then Vera says her line, and looks down as Ishida echoes "In case."

## Does silence time the lips right? (measured)

Yes. The models make the clip exactly as long as the track, and the mouth rests through the silences. `scripts/mouth_check.py` measured eight HeyGen Avatar 6 whole-shot clips (Nov 2026):
- **Speech against silence:** in seven clips the lips moved 9–42 times more during the lines than in the silences. In the eighth it was 3 times: the face turned and was tracked only 84% of the time.
- **Timing:** in six clips the lip movement lined up with the voice within 0–120 ms, the lips slightly ahead as in real speech.

So a line placed at its film time in a silent track plays at that time. The timing needs no prompt.

**Room tone instead of silence works just as well.** The passport cut's track had the scene's own room sound in its gaps instead of silence. The lips moved 40 times more during the line than in the room-tone gaps, the top of the silence range. They lined up with the voice at −120 ms. The model doesn't mouth room tone.

Check each new clip (the setup is in the script's header):
```bash
<venv>/bin/python -I .claude/skills/whole-shot-lipsync/scripts/mouth_check.py <face_landmarker.task> <clip.mp4>
```
A ratio under 5 means the mouth moves in the silences, so look at the clip. A download that came back without sound needs `--track <track.mp3>`.

## Timing in the prompt

HeyGen sends the prompt as a *motion* prompt: tone, energy, head movement, gestures. Its guide documents no timeline control, and the prompt can't change what is said or when. The track decides that.

So put the timing in the track (silence where the actor listens), and keep the prompt about the performance: *"She listens quietly, then answers, eyes lowered; small head movements."*

- **A timed cue landed, once.** The passport cut's prompt said *"at about 5 seconds she glances down at the table, then back up at him"*. She looked down from 4.3 to 5.4 s and back up: the eyes-down score went from 0.05 to 0.75, and the head tipped about 10°. That's within half a second of the cue, so HeyGen can place a simple gesture in time. Its own unprompted glances happen too: there was a blink-glance as she started speaking. So give one cue per clip, for a clear gesture, in clip seconds, and check it with `scripts/cue_check.py` (eyes-down and head tilt every quarter second) or by eye.
- **MiniMax H3 Max takes no prompt at all.**
- **Timed action without speech:** `ltx-audio-to-video` is documented to follow moments in an audio track ("on the first beat drop…"). Also untested.

## Listening: does the face stay alive in the silences?

Yes. In the silent stretches of eight HeyGen clips (1 to 4.3 s each), the listener kept moving:
- the head moved 3–12°/s, against 14–67°/s while speaking;
- the eyes kept shifting, and blinks came now and then;
- the mouth stayed closed.

It reads as calm listening, not a frozen still (measured with `scripts/idle_check.py`, Nov 2026). The liveliest listening was the passport cut, where a timed cue ("glances down at about 5 s") gave her something to do. So when the actor has a long listen, give the prompt one reaction for it.

**A clip that is all listening works** (tested Nov 2026 on Jack's close-up in the Vera montage, nw_song_b25: "Jack doesn't answer. That silence is the answer.", 5 s, 1,515 credits). This is the cheap way to bring a silent face alive.
- **Track:** the scene's room tone only: `shot-voice-track.ts <beat> <speaker> <out> --listen`. Here that was traffic and a vending-machine hum. Leave out the music, because a song with vocals could make the mouth move.
- **Not refused:** HeyGen took a track with no speech.
- **Mouth:** closed the whole time, so nothing was mouthed (lip movement 0.08; lips never apart).
- **Motion:** the head moved a calm 4.8°/s, and the eyes moved.
- **Timed cues: partly followed.** The eyes dropped at 4.0 s (asked for 3.5 s) but hadn't come back up when the clip ended at 4.9 s. The blink asked for at 2 s didn't show as a full blink. Ask for fewer, bigger reactions, and keep them away from the clip's last second.
- **Name:** `lipsync-<speaker>-listening-<words>`. The installer skips the voice-offset check and the sync guard records no lines, since there's nothing to keep in step.
- **Cost:** about 303 credits a second. Bringing a face alive with Kling 4 costs 951 a second, Gemini 439, and LTX 2 Fast 242 (but it drifts on faces).

**A specific gesture only half works** (tested Nov 2026 on Sakai in scene 1, b25: "Then he shakes his head. Barely.", 2 s, 909 credits; HeyGen bills at least 3 s). The prompt asked for one slow, small shake of the head, as if to say "not now", with the mouth closed.
- **Mouth:** closed throughout.
- **Gesture:** the head turned slowly one way, 7° over 2 s, and never came back, so there was no side-to-side shake. It reads as a weary turn, which suits "Barely", but not as a clear "no".
- **Conclusion:** with no speech to drive it, HeyGen follows the mood, not the action. For a gesture that must read (a shake, a nod, a turn to look), use a video model such as Kling 4 or Gemini, which follow actions; see the `kling-video` skill. A longer clip (3 s or more) and a plain description ("shakes his head slowly from side to side, twice") might help HeyGen; that's untested.

## Keeping it in sync

**The film never plays a lip-sync clip's own sound.** HeyGen returns the clip with the exact track it was given. `install_clip.py` strips that sound, and the film's own voice clip plays at its film time over the muted clip. Nothing is re-voiced or overdubbed with a different take. The clip was made from those same voice clips at those same times, so lips and voice match when it goes in. The installer also measures and corrects any offset (0 ms on the passport cut), and `mouth_check.py` measures the lips.

**The risk is a later edit.** If a line or a shot is retimed after its lip sync is made, the lips stay where they were. So:
- each clip's line timing is recorded in `lipSyncTimings` in `src/data/festival-cut.json`;
- the installer does the recording itself, through `scripts/lipsync-timings.ts --write <clip>`;
- the festival test "keeps every lip sync in step with its voice" fails if any line moves by more than a frame;
- `lipsync-timings.ts --check` lists any drift.

**Before installing a MiniMax take, check its sound is the track:** `scripts/sync_check.py <take.mp4> <track.mp3>` (0 ms in every voiced window; a window that doesn't match is a word the model lost or changed).

**MiniMax can say a line late, and the lips follow its own copy** (batch five, Dec 2026). Mrs Noda's take (nw_b818) said "My husband" about 0.3 s after the track had it. The mouth matched the take's own sound, so laid over the film's voice, the lips would trail by 0.3 s.
- `sync_check.py` shows it as a voiced window that doesn't match, or matches only at an offset.
- Measure the lag on the take's own sound, then trim that many whole frames off the take's head before installing (7 frames there).
- That only works when every line on the face is late by the same amount: check the other lines still match after the trim. If they don't, install the take in pieces, or make it again.

If the test fails, either put the line back, or remake that lip sync (new track, new clip) and install it again. Never just re-record the timing to make the test pass: the lips would still be off. All 44 clips were recorded in step in Nov 2026.

## Two people talking in one picture

**HeyGen can do it in one clip** (tested Nov 2026 on s20 b498, Jack then Mara: "Prove it.", 7.7 s, 2,424 credits). The two faces were small, about 85 px wide in a wide shot.
- **Track:** both speakers' lines over the room tone. Build one track per speaker, the second with `--silent`, and mix them:
  ```bash
  ffmpeg -i a.mp3 -i b.mp3 -filter_complex "[0][1]amix=inputs=2:normalize=0:duration=first" both.mp3
  ```
  Copy the first track's `.json` as `both.mp3.json` for the installer.
- **Prompt:** who speaks first, by position and look, and when the other answers: *"First the man standing on the right speaks, calm but pressing, his hands open. Then, at about 5 seconds, the young woman sitting on the left answers him. Whoever is not speaking listens with their mouth closed."*
- **Result:** each face moved its lips only during its own lines. Jack's lips moved 20 times more during his line than during Mara's; hers moved 7 times more during her line than during his. The wide framing held. Jack gestured as he spoke, then Mara turned to him and answered.
- **Caveats:**
  - HeyGen re-posed Jack at the start (hands down, where the still has them raised), so frame 0 isn't the still.
  - With a man and a woman, HeyGen may be matching voices to faces by itself, so the prompt may not be what did it. **Two men or two women are untested;** that's where the prompt would have to do the work.
- **Name and check:** call the clip `lipsync-<a>-and-<b>-<words>` (for example `lipsync-jack-and-mara-prove-it`), so the sync guard records both speakers' lines. To measure each face on its own, crop around each face and enlarge it: the face tracker misses faces this small in the full frame.

If a pair ever animates the wrong face, the fallbacks are:
- cut to each speaker's close-up;
- one clip per face, laid back into the frame (untested).

## Gotchas

- A whole-shot clip goes in `videoShots`, not `inserts`. Inserts skip montage shots (they have no `durationFrames`), and a one-piece insert fails the tests.
- Some shots already play as pieces (`<id>`, `<id>~fc1`, …) because a cutaway or another lip sync covers part of them; Jack's confession (nw_b1465) has two lip syncs back to back. The track script then says so and covers only that piece, and the installer adds the clip as a cut over it, keeping the other pieces. Never replace such a shot with one `videoShots` clip: the clip would be shorter than the shot and loop.
- Budget: the user tops up credits by hand. Make one take per shot, and check one frame rather than the whole clip unless something is clearly wrong.
- Lip-sync clips go in the Festival Cut only. The Director's Export (pictures only) is the original and stays untouched.
- **A take whose opening framing is wrong, with no credits for video** (fix 01, Dec 2026: Vera already had the plate before Jack gave it to her). Patch the file itself:
  - Find the take's own first cut from frame differences.
  - Make a still of that framing as it should be. Here gpt-image-2.5-sunburst edited the reference insert, with the wide shot as the second reference (about 675 credits at 1K).
  - Re-encode the take with the still over the frames before the cut, on a slow 3% push (zoompan on a 2x upscale), then the take's own frames from the cut on. Use libx264 crf 18, yuv420p, no audio, the same name. Check the frames after the cut still match the old file.
  - A cutaway (`inserts`) cannot do this: no piece after a cutaway picks the take up where it was (a `video:` cut plays its clip from the start), so the lips would go out of step.
  - `lipSyncTimings` stay as they are, since no frame moves.

## Scene 1 lip syncs with the user's reference close-ups (Nov 2026)

These were made with HeyGen Avatar 6 Turbo on the user's `vid_references` pictures, 5,151 credits in all, and installed. Scores are waiting for the user's.

| Shot | Picture | How it plays | Cost |
|---|---|---|---|
| Beat 28, nw_b31, "After twenty years" | `s1-05` (his close-up; his face is tiny in the wide shot) | The whole shot. His mouth moves on the line, then rests | 909 |
| Beats 36–38, nw_b39, Mara: "Mr Sakai" / "Hold on, I'll call" | `s1-09` (Mara over him) | A cut from frame 36. The wide shot plays first (her run, the bag spilling) | 2,121 |
| Beats 39–42, nw_b42, the old man, then Mara | `s1-09` again, so the two shots read as one take | A cut from frame 30, after the hands close-up. A two-speaker track, `oldman+mara`: his mouth moves first, then hers | 2,121 |

**Two speakers on one track:** `shot-voice-track.ts <beat> oldman+mara <out.mp3>` keeps both people's lines for a two-shot. Name the slug `<man>-and-<woman>-…` so `lipsync-timings.ts` records both.

**A recreated still can take a clip.** Shots whose picture is a recreated asset (`asset:recreated-uncut-…`) used to ignore `videoShots`; the festival now plays their clip like any other. If an install fails with "isn't shown anywhere in the Festival Cut", run `npm run build:festival-cut` first: the new file must be in the media index before the line timings can be recorded.

The mouth check can't find faces this small in a two-shot (one person lying down). Look at frames instead: one speaker's mouth should move during their lines and stay shut during the other's.

## Scene 2 lip syncs (Nov 2026)

These were made with HeyGen Avatar 6 Turbo on the user's references; scores are waiting for the user's.
- **Beat 53, nw_b53:** the door bursts open and the journalist isn't in the picture. A cut from frame 36 to his close-up, `s2-01`, for his line. 606 credits; a 2 s clip was billed for 2 s.
- **Beat 55, nw_b55:** the whole shot on the two-shot `s2-02`. He speaks, Mara listens with her lips shut, and he turns his head on his own. 1,515 credits. This replaces F2 (journalist b55) on the "Same-picture runs" flow: don't run F2.

## The same-picture batch, done (Nov 2026)

Seven lip syncs that had been set up on the "Same-picture runs" flow were run and installed, 10,907 credits in all; HeyGen Avatar 6 Turbo, scores waiting:
- **Speaking:** Mrs Sakai (b736), Vera breaking off (b155), Jack at the car window (b379), the young officer whispering on the phone (b114).
- **Listening:** Vera (b117), Ishida over the photograph (b190), and Jack (the song scene's `nw_song_service_15:nw_song_b15`, a shot whose id joins two beats).

**Install a joined-id shot with `install_clip.py`.** Give it the track's sidecar: `install_run_clip.py` can't find a shot whose id joins two beats. After installing, `lipsync-timings.ts --check` reported all 61 lip syncs in step.

## Scene 53, the bathroom (Nov 2026)

Nine clips cost 17,428 credits: eight HeyGen Avatar 6 Turbo lip syncs on the user's `vid_references` and the shots' own pictures, plus one Kling 3 Pro hands shot. Scores are waiting for the user's.

| Shot | Picture | What it does |
|---|---|---|
| b876, 14.7 s | `s53-01` | Vera and Jack two-shot with four alternating lines. Each face spoke only its own lines: two speakers on one track hold up over a long shot |
| b884 | `s53-03` | The same pair from a second angle (the user's "2–3 shots of the same character") |
| b888 | `s53-02` | A cut from frame 40 to Vera at the bowl for her line |
| b893, "Jack. What!" | `467` | Whole shot. The shot's picture was a gap asset; it now takes a clip |
| b894 | `s53-04` | Jack's close-up, whole shot |
| b899, the kiss | `s53-05` | They speak face to face, then the film cuts to the kiss still (see below) |
| b887, b891 | Their own pictures | Listening clips: his eyes go to the phone; she glances back |
| b883 | Its own picture | Kling 3 Pro: she wrings the cloth over the bowl (2,036) |

**A cut that ends before the shot does** (b899: lines, then the kiss still):
1. Trim the track to the last line plus the breath (7.4 s) and generate from that.
2. Conform the clip to that length plus 12 frames.
3. Add the cut by hand in `inserts` (`from 0`, `to 178`).
4. Run `lipsync-timings.ts --write` on it.

`install_clip.py` always runs a clip to the shot's end.

## Scene 68, Kaneko's storeroom (Nov 2026)

Eight clips cost 11,726 credits: HeyGen Avatar 6 Turbo plus one Gemini shot. Scores are waiting for the user's.
- **Kaneko (b1106):** "Come back with your sister…" on `s68-02`, where she faces us holding out the rice balls.
- **Mara and Jack at the curtain (b1706):** two two-shot cuts on `s68-05`, before and after Jack's existing lip-sync cut, so the whole shot talks.
- **Jack's answers:** three on his own close-up (b1714, b1716, b1718), and his line at the telephone on `s68-06` (a cut on b1719's last piece).
- **Gemini 1.2 Flash, 4 s (1,728):** Kaneko's hand on Mara's head as she bows (b1107).

**A later piece of a split shot:** give the piece id as the beat, e.g. `shot-voice-track.ts nw_b1706~fc2 jack+mara out.mp3`. `--from` only reaches into the first piece. `install_clip.py` then lays the clip over that piece.

## Scene 80, the detectives' room (Nov 2026)

- **Installed:** Jack speaking at Ishida's desk (b1344, its own picture), 3,030 credits.
- **Refused:** HeyGen refused all five Ishida clips, though the prompts were harmless. Four were refused under its terms of service and one failed with an error. Refusals aren't charged. The clips were his answer (b1349), his listening reaction (b1351), "Of all the people…" (b1352), "Sakai's thing" (b1360) and the blood on his hand (b1359). All used his scene 80 pictures, so the face itself is the likely trigger (probably read as a real person's likeness); an earlier Ishida clip from scene 2x passed.
- **Remade with Creatify Aurora 2.0** (`creatify-aurora-2`, 720p), which accepted the same pictures: his answer (b1349), his listening reaction (b1351), "Of all the people…" (b1352, as a 4.7 s cut over the line and a breath, then his still) and "Sakai's thing" (b1360). That was 11,283 credits; the blood-on-hand look was skipped to save credits. Scores are waiting for the user's.
- **When HeyGen refuses a face, use Aurora 2.0.** At about 640 credits a second (720p) it's cheaper than OmniHuman (about 970) and the old Aurora (about 848). Like the old Aurora it probably animates every face in the picture, so use it on single-face pictures.

