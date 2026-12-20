# Scene 6, take 4 of 4: the prompt (HappyWan, Route 2, 20 Dec 2026)

The remake of nw_b168 (two separate things): one 20 s `happy-wan` take at 720p, 16:9, `generate_audio` on, in three shots (Ishida, Vera, Ishida).
The plan and the pictures sent are on `s6-take4-sheet.jpg` beside this file; the voice track is `s6-take4-track.mp3`.

- **Why:** the 3D room (`scripts/festival/greybox/s6.js`) showed the film's singles breaking the line (`docs/festival-fixes.md`,
  "Scene 6: which side the window is on"). The user: "Remake the 10 shots", walls and words (no grey-box guide video).
  The film's nw_b168 was an over-the-shoulder shot of Ishida with the window on his right (mirrored); over-the-shoulder shots are avoided (two faces on one person), so the take is singles. The tissue Ishida takes from his pocket at the end leads into nw_b173's picture (his hand pushing it across the wet table), as the blocking sheet has it (`takes/greybox-guides/s6-blocking.jpg`).
- **Pictures:** the empty room from the door, the two bare side walls and the two cast heads.
- **Track:** built from `shot-voice-track.ts nw_b167 ishida+vera <out> --to nw_b168`: 0.5 s of room tone, so his line no longer starts on the cut, then the body from 3.04 s for 19.4 s, ending just before Vera's "She is my sister" (nw_b173), with the tail crossfaded into room tone (20.0 s). Word times from a transcription of the track.
- **On the flow:** ElevenLabs flow `MMuM5HN80aDthhroxRJP`, node `j6b0KxaTORODuHcWY04O` (`duration_secs` 20), wired and priced at
  12,119 credits (estimate, 20 Dec 2026). Not run yet: take 2's run stopped because the workspace was out of credits (nothing
  was charged). Once there are credits, run the node once (`creative_run_flow_nodes`), then review, fit and install it as
  take 1 was.

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`,
with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, tense scene from a feature film noir: one 20-second take with hard cuts between three shots. Late at night in a Tokyo police station, a gentle, tired detective, Ishida, tells Vera, an American woman whose younger sister has gone missing, what he knows. She has just crushed her paper cup of tea in her fist.

A small, bare police interview room in Tokyo, at night. It is raining hard outside: rain runs down the frosted window. The room is concrete, about 3 metres wide and 5 metres deep, with pale grey-green walls marked by old water stains, a black skirting and a worn grey floor. Its one window is frosted glass, centred in the far wall, with an untouched box of tissues on its deep sill; a shallow concrete pilaster stands in the far left corner; one fluorescent tube light on the ceiling gives a cold, slightly green light. The door is in the near wall. A plain grey table on thin metal legs stands across the middle of the room, its long sides facing the near and far walls; a chair with a chrome frame and a tan vinyl seat and back stands at each end.

Vera is an American woman in her early thirties with blonde, shoulder-length hair and a fringe, in a cream roll-neck sweater under a dark charcoal wool coat, which she keeps on: her cool composure has cracked, and she holds herself very still. Ishida is a Japanese police detective in his fifties with short grey hair, in a charcoal tweed jacket over a light grey shirt with no tie: gentle, unhurried, tired, in a way that looks like decency. Vera sits at the LEFT end of the table (the west end), facing right along the table. Ishida sits at the RIGHT end (the east end), facing left along the table towards her. They look at each other along the table: she looks to the right, he looks to the left. Every camera stands on the near side of the table, the door side, so Vera is always on the left of frame and Ishida on the right: in her close shot she looks off the right edge of frame, in his he looks off the left edge.

References:
[picture: `public/film/img/sets/police-interview-night/wide.jpg`] is the interview room, empty, seen from the door: the look of every shot (the stained grey-green concrete, the cold fluorescent light, the colours and the fine film grain). Nobody is in it; Vera and Ishida are added as described.
[picture: `public/film/img/sets/police-interview-night/west.jpg`] is the same room, empty, looking at its left (west) end: Vera's chair at the end of the table against the bare west wall, with the pilaster and the edge of the window at the right. Use it for what is behind Vera in her close shot: only the bare concrete west wall, no window.
[picture: `public/film/img/sets/police-interview-night/east.jpg`] is the same room, empty, looking at its right (east) end: Ishida's chair at the end of the table against the bare east wall, with the edge of the window at the left. Use it for what is behind Ishida in his close shots: only the bare concrete east wall, no window.
[picture: `public/film/img/cast/nw_vera/coat-head.jpg`] is Vera: a locked reference for her face, her blonde hair with its fringe, her cream roll-neck and her dark charcoal coat. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_ishida/suit-head.jpg`] is Ishida: a locked reference for his face, his short grey hair, his charcoal tweed jacket and light grey shirt. Use it only for him, never for its plain grey studio background.
[track: `takes/plans-and-sketches/s6-take4-track.mp3`] is the scene's dialogue: Ishida's and Vera's own voices, both in English, over the quiet of the police station at night. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

The props: by Vera's right hand, on her end of the table, her paper cup lies crushed in a pool of spilt tea; on Ishida's end lies a printed white form with a small passport photograph at its corner. Both stay below the frame of the close shots.

Shot 1 [0-14.4s]: Ishida alone, a medium close-up from the near side of the table, close to Vera's end, at seated eye height, the camera still: he sits at the right end of the table, turned three-quarters towards the left of frame so we see most of his face, looking off the left edge of frame at Vera. His head and shoulders fill the frame. Behind him only the bare concrete east wall, as in [picture: `east.jpg`]; no window behind him. He speaks to her quietly and plainly, without hurry. From 0.64 to 3.48 seconds Ishida says: "What I know is that two men were killed in Kanda," from 3.96 to 6.16 seconds: "and that it is a matter between criminal groups," and from 6.76 to 11.06 seconds: "and that your sister is a young woman who has not called her sister for three days." From 11.66 to 13.54 seconds he says: "Those may be two separate things." His lips form every word within those times and close in the pauses between them.
Shot 2 [14.4-16.1s]: hard cut to Vera alone, a close-up from the near side of the table, close to Ishida's end, at seated eye height, the camera still: she sits at the left end of the table, turned three-quarters towards the right of frame, looking off the right edge of frame at Ishida, her eyes hard and bright. Her head and shoulders fill the frame. Behind her only the bare concrete west wall, as in [picture: `west.jpg`]; no window behind her. From 14.96 to 15.34 seconds Vera says flatly: "May be." Her lips form the words within those times and are closed before and after.
Shot 3 [16.1-20s]: hard cut back to Ishida alone, framed as in Shot 1, the camera still. From 16.50 to 16.88 seconds Ishida says quietly: "May be." His lips form the words within those times. Then he holds her look, his mouth closed. From 17.4 seconds, still looking at her, he takes a folded white paper tissue from the inside pocket of his jacket and reaches out with it across the table towards her, his hand going out of frame at the lower left, to the end.

Voices: only the two voices in the dialogue track, at its times, both speaking English. Sound: the quiet of a police station at night: the low hum of the fluorescent light and heavy rain against the window. No music.

Keep both faces, hair and clothes exactly as in the references. Nobody else is in the room. No text anywhere. The camera stays still in every shot. All movement is at natural, real-time speed, never sped up.
````

## The take (20 Dec 2026)

- **The generation:** `K1vLsrL83TvPBjtpJzbJ` on flow `MMuM5HN80aDthhroxRJP` (node `j6b0KxaTORODuHcWY04O`). It is 20.04 s,
  1280x720, 24 fps, with sound, and cost 12,119 credits. It took about 5.5 minutes.
- **Cuts** at 14.42 and 16.12 s (planned 14.4 and 16.1).
- **What it shows:** Ishida against the bare east wall, then Vera against the bare west wall, then Ishida. From about
  17 s he takes a folded white tissue from his inside pocket and reaches across. By the end his hand goes out of frame
  at the lower left, into nw_b173.
- **Lips:** Ishida's are in step (r 0.63 and 0.96). Vera's "May be" in shot 2 comes 0.33 s after the take's own
  sound, so her line was fitted to her lips (lag 833 ms in the plan), not to the sound. `slide.py`: 27 of 28 windows
  are within 40 ms; the one off is that line, on purpose.
- **Sound:** it kept the track exactly, with every phrase at the track's 0.5 s lead-in.
- **Fitted** with `scripts/festival/fit-to-take/`:
  - nw_b168 is retimed from 460 to 481 frames (the whole take), so the cut from the crushed cup now comes 0.5 s before
    Ishida speaks.
  - The lines moved: `ac_vox_85` to 500 ms, Vera's `ac_vox_86` to 15,133 ms, `ac_vox_87` to 16,333 ms.
  - Vera's "She is my sister" (`ac_vox_88`, on nw_b173, starting 0.2 s before its cut) moves with nw_b173.
- **Installed** whole as `lipsync-ishida-and-vera-two-separate-things-1`.
