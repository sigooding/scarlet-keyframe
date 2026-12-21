# Scene 6, take 3 of 4: the prompt (HappyWan, Route 2, 20 Dec 2026)

The remake of nw_b151 and nw_b151~fc1 (did she ever speak of your family?): one 12 s `happy-wan` take at 720p, 16:9, `generate_audio` on, a single shot of Ishida with no cuts.
The plan and the pictures sent are on `s6-take3-sheet.jpg` beside this file; the voice track is `s6-take3-track.mp3`.

- **Why:** the 3D room (`scripts/festival/greybox/s6.js`) showed the film's singles breaking the line (`docs/festival-fixes.md`,
  "Scene 6: which side the window is on"). The user: "Remake the 10 shots", walls and words (no grey-box guide video).
  Ishida was mirrored in both shots (the window on his right). The old `lipsync-ishida-did-she-mention-kanda-friends-there-work` goes when this take goes in.
- **Pictures:** the empty room from the door, the bare east wall (`east.jpg`) and Ishida's head. Vera stays off screen, so her pictures aren't sent.
- **Track:** nw_b151 to nw_b151~fc1 (11.46 s) plus 0.54 s of room tone (12.04 s). Vera's "Kanda? No. Why —" (nw_b155, her own clip, which stays) is left out of it. Word times from a transcription of the track.
- **On the flow:** ElevenLabs flow `MMuM5HN80aDthhroxRJP`, node `vrELnC1PD3Up0WuOpavj` (`duration_secs` 12), wired and priced at
  7,271 credits (estimate, 20 Dec 2026). Not run yet: take 2's run stopped because the workspace was out of credits (nothing
  was charged). Once there are credits, run the node once (`creative_run_flow_nodes`), then review, fit and install it as
  take 1 was.

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`,
with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, tense scene from a feature film noir: one 12-second take, a single shot with no cuts. Late at night in a Tokyo police station, a gentle, tired detective, Ishida, questions Vera, an American woman whose younger sister has gone missing. We see only him, as he asks and waits.

A small, bare police interview room in Tokyo, at night. It is raining hard outside: rain runs down the frosted window. The room is concrete, about 3 metres wide and 5 metres deep, with pale grey-green walls marked by old water stains, a black skirting and a worn grey floor. Its one window is frosted glass, centred in the far wall, with an untouched box of tissues on its deep sill; a shallow concrete pilaster stands in the far left corner; one fluorescent tube light on the ceiling gives a cold, slightly green light. The door is in the near wall. A plain grey table on thin metal legs stands across the middle of the room, its long sides facing the near and far walls; a chair with a chrome frame and a tan vinyl seat and back stands at each end.

Ishida is a Japanese police detective in his fifties with short grey hair, in a charcoal tweed jacket over a light grey shirt with no tie: gentle, unhurried, tired, in a way that looks like decency. He sits at the RIGHT end of the table (the east end), facing left along the table towards Vera. Vera sits at the LEFT end (the west end), facing him; she stays off screen all through this take, and only her voice is heard. The camera stands on the near side of the table, the door side, close to Vera's end, so Ishida is turned towards the left of frame and looks off its left edge at her.

References:
[picture: `public/film/img/sets/police-interview-night/wide.jpg`] is the interview room, empty, seen from the door: the look of the shot (the stained grey-green concrete, the cold fluorescent light, the colours and the fine film grain). Nobody is in it; Ishida is added as described.
[picture: `public/film/img/sets/police-interview-night/east.jpg`] is the same room, empty, looking at its right (east) end: Ishida's chair at the end of the table against the bare east wall, with the edge of the window at the left. Use it for what is behind Ishida: only the bare concrete east wall, no window.
[picture: `public/film/img/cast/nw_ishida/suit-head.jpg`] is Ishida: a locked reference for his face, his short grey hair, his charcoal tweed jacket and light grey shirt. Use it only for him, never for its plain grey studio background.
[track: `takes/plans-and-sketches/s6-take3-track.mp3`] is the scene's dialogue: Ishida's voice and, once, Vera's voice off screen, both in English, over the quiet of the police station at night. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named. Ishida's lips move in sync with every syllable of his own lines: they start moving when his voice starts and close when it stops. His lips do not move anywhere else; while Vera speaks, off screen, he does not speak: he listens, mouth closed.

Shot 1 [0-12s]: Ishida alone, a medium close-up from the near side of the table, close to Vera's end, at seated eye height, the camera still: he sits at the right end of the table, turned three-quarters towards the left of frame so we see most of his face, looking off the left edge of frame at Vera. His head and shoulders fill the frame; his hands are out of frame and hold nothing. Behind him only the bare concrete east wall, as in [picture: `east.jpg`]; no window behind him. From 1.82 to 3.38 seconds Ishida says gently: "Did she ever speak of your family?" From 4.06 to 5.66 seconds he says: "Anything she had been thinking about?" His lips form every word within those times. From 6.54 to 6.78 seconds Vera's voice, off screen, says: "No." Ishida listens, his mouth closed, and waits, kindly, as if he knows there is more; she doesn't give it. From 7.72 to 8.90 seconds he says: "Did she mention Kanda?" From 9.50 to 10.00 seconds he says: "Friends there?" From 10.58 to 10.84 seconds he says: "Work?" His lips form every word within those times and are closed between them. From 10.84 seconds to the end he holds her look, his mouth closed, and waits.

Voices: only the two voices in the dialogue track, at its times, both speaking English. Sound: the quiet of a police station at night: the low hum of the fluorescent light and heavy rain against the window. No music.

Keep his face, hair and clothes exactly as in the reference. Nobody else is in the room; Vera stays off screen. No text anywhere. The camera stays still all through the shot. All movement is at natural, real-time speed, never sped up.
````

## The take (20 Dec 2026)

- **The generation:** `PN8lC4f4xFcNMuilIbCG` on flow `MMuM5HN80aDthhroxRJP` (node `vrELnC1PD3Up0WuOpavj`). It is 12.04 s,
  1280x720, 24 fps, with sound, and cost 7,271 credits. It ran together with takes 2 and 4 and took about 7.5 minutes.
  The raw take is kept as `takes/happywan-scene-6/s6-take3-b151-12s.mp4`: the film no longer holds it whole.
- **What it shows:** one shot, no cuts. Ishida is against the bare east wall, with no window, turned three-quarters to the
  left and looking off the left edge at Vera. His eyes are down at the start, then come up to her.
- **Sound:** it kept the track's times exactly (every phrase at lag 0).
- **The fault: Ishida says Vera's "No."** The user: "in first clip there he says veras line "no"". His mouth opens at
  6.42–6.75 s, on her off-screen "No." (frame by frame: closed at 6.42, open 0.21 at 6.54, closed again by 6.75). The whole
  take's lip check still read "in step" (r 0.76): `lips_by_shot.py` can't tell whose voice it is, so look with `--show`
  wherever someone speaks off screen. HappyWan puts any voice in the track on the face it shows, whatever the prompt says.
- **The fix: a cut to Vera, not a remake** (the user: "maybe it can just cut to her listening"). A remake with an
  Ishida-only track (`s6-take3b-track.mp3`, node `7qsIs9Nd3Ky1zu9OvTo2`, about 7,300 credits) was set up and never run.
  Instead nw_b151 is now three pieces:
  - nw_b151, frames 0–148: take 3 frames 0–147. Ishida asks both questions; the cut comes 0.5 s after the second.
  - nw_b151~fc1, frames 148–168 (0.83 s): Vera's close-up from take 1 (`s6/t1/take/take1.mp4` frames 253–272, the half
    second before "I speak Japanese"). She listens for half a second, then her mouth opens once and she lowers her eyes.
  - nw_b151~fc2, frames 168–275: take 3 frames 168–274. Ishida waits, then asks about Kanda, friends, work.
  Her "No." (`ac_vox_73`) moved 7 frames later (`offsetMs` 6333 to 6625) so it starts as her mouth opens (frame 161 of the
  shot); its subtitle moved with it (`textPatches` nw_b151). It ends just after the cut back, over Ishida's closed mouth.
  Against the film's own mix: Ishida in step (r 0.70 and 0.84), Vera's mouth open from the frame the "No." starts.
- **Installed** as `lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-1` to `-3` (made by splicing take 1's 20
  frames into take 3, then `install_run_clip.py --any` over the three pieces). The first install's
  `lipsync-ishida-did-she-ever-speak-of-your-family-1` and `-2` were never on main and are gone. The old
  `lipsync-ishida-did-she-mention-kanda-friends-there-work` is in `takes/scene-6-previous/`.
