# Scene 6, take 5: the prompt (HappyWan, Route 2, 21 Dec 2026)

The four still pictures between take 2b and take 3: nw_b145 (the insert of Mara's photograph, whose board had the wrong
table top), nw_b147, nw_b148 and nw_b149 ("When did you last see her?" to "Normal."). One 14 s `happy-wan` take at 720p,
16:9, `generate_audio` on, in four shots, made with the last of the credits (13,000 left; the take cost 8,483).

- **Track:** `s6-take5-track.mp3`, 14.0 s: both voices at new times with room for the cuts (Ishida 1.70 s, Vera 4.10 s,
  Ishida 8.30 s, Vera "Normal." 11.45 s; the station bed at 0.773 of the line level). Ishida's first line plays over
  the insert, where no face is seen.
- **Pictures:** the empty room from the door, the west wall (behind Vera), the east wall (behind Ishida), the two cast
  heads, and Mara's passport photograph as a prop picture (`public/film/img/props/mara-passport-photo.jpg`, made from the
  b141 composite's card with its border redrawn by `s6-b141-passport-composite/repair_prop.py`). The lesson from take 2b:
  give the model a picture of every photograph it shows up close.
- **Sheet:** `s6-take5-sheet.jpg`.
- **On the flow:** ElevenLabs flow `MMuM5HN80aDthhroxRJP`, node `TgRcc6j5D3QvznwVpXWa` (`duration_secs` 14), 8,483 credits.

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`,
with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, tense scene from a feature film noir: one 14-second take with hard cuts between four shots. Late at night in a Tokyo police station, Ishida, a gentle, tired detective, looks at the passport photograph of Vera's missing younger sister, lays it on the form Vera has filled in, and asks her when she last saw her sister. Vera, an American woman, answers.

A small, bare police interview room in Tokyo, at night. It is raining hard outside: rain runs down the frosted window. The room is concrete, about 3 metres wide and 5 metres deep, with pale grey-green walls marked by old water stains, a black skirting and a worn grey floor. Its one window is frosted glass, centred in the far wall, with an untouched box of tissues on its deep sill; a shallow concrete pilaster stands in the far left corner; one fluorescent tube light on the ceiling gives a cold, slightly green light. The door is in the near wall. A plain grey table on thin metal legs stands across the middle of the room, its long sides facing the near and far walls; its top is smooth, plain and mid-grey. A chair with a chrome frame and a tan vinyl seat and back stands at each end.

Vera is an American woman in her early thirties with blonde, shoulder-length hair and a fringe, in a cream roll-neck sweater under a dark charcoal wool coat, which she keeps on: composed and cool on the outside, frightened underneath. Ishida is a Japanese police detective in his fifties with short grey hair, in a charcoal tweed jacket over a light grey shirt with no tie: gentle, unhurried, tired, in a way that looks like decency. Vera sits at the LEFT end of the table (the west end), facing right along the table; her furled pale-blue umbrella with a wooden crook handle leans against the near side of her chair. Ishida sits at the RIGHT end (the east end), facing left along the table towards her. They look at each other along the table: she looks to the right, he looks to the left. Every camera stands on the near side of the table, the door side, so Vera is always on the left of frame and Ishida on the right: in her shots she looks off the right edge of frame, in his he looks off the left edge.

References:
[picture: `public/film/img/sets/police-interview-night/wide.jpg`] is the interview room, empty, seen from the door: the look of every shot (the stained grey-green concrete, the frosted window with rain on it, the grey table, the chrome and tan chairs, the cold fluorescent light, the colours and the fine film grain). Nobody is in it; Vera and Ishida are added as described. There is no wide shot in this take.
[picture: `public/film/img/sets/police-interview-night/west.jpg`] is the same room, empty, looking at its left (west) end: Vera's chair at the end of the table against the bare west wall, with the pilaster and the edge of the window at the right. Use it for what is behind Vera in her shots: only the bare concrete west wall, no window.
[picture: `public/film/img/sets/police-interview-night/east.jpg`] is the same room, empty, looking at its right (east) end: Ishida's chair at the end of the table against the bare east wall, with the edge of the window at the left. Use it for what is behind Ishida in his shot: only the bare concrete east wall, no window.
[picture: `public/film/img/cast/nw_vera/coat-head.jpg`] is Vera: a locked reference for her face, her blonde hair with its fringe, her cream roll-neck and her dark charcoal coat. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_ishida/suit-head.jpg`] is Ishida: a locked reference for his face, his short grey hair, his charcoal tweed jacket and light grey shirt. Use it only for him, never for its plain grey studio background.
[picture: `public/film/img/props/mara-passport-photo.jpg`] is the passport photograph Vera has just given Ishida: a small upright photo, about 3.5 by 4.5 centimetres, of her sister Mara, a young blonde woman with long straight hair parted in the middle, unsmiling, against a pale grey background, with a thin white border. It is a prop, not a person in the scene: Mara is not in the room. Whenever the photograph is seen, it shows exactly this picture, small, in his fingers or lying on the form.
[track: `takes/plans-and-sketches/s6-take5-track.mp3`] is the dialogue track, in English, over the quiet of the police station at night: Ishida's voice and Vera's voice, each line at exactly its time in it. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each person's lips move in sync with every syllable of their own lines: they start moving when that voice starts and close when it stops. Nobody's lips move anywhere else; in the silences their mouths stay closed. Ishida's first line is heard over Shot 1, where only his hands are seen.

The props: a plain white paper cup of tea stands on the table by Vera's right hand, untouched, all through, with her blue ballpoint pen beside it. The printed white form Vera has filled in now lies in the middle of the table, turned towards Ishida; its printing is small and cannot be read.

Shot 1 [0-3.65s]: a close insert of the table top from the near side, looking down at the middle of the table at a steep angle, the camera still: the smooth grey table top and the white form fill the frame. Ishida's hands come in from the right edge of frame, the charcoal tweed sleeves and light grey shirt cuffs showing, the hands of a man in his fifties. He holds the passport photograph by its edges, face up, tilted towards him, so we see Mara's face in it, as in [picture: `public/film/img/props/mara-passport-photo.jpg`]; for a moment he looks at it, still (0 to 1.4 seconds). From 1.4 to 2.4 seconds he lays it face up on the corner of the form, and from 2.4 to 3.2 seconds he squares it to the corner with two fingertips. Then his hands rest on the table at the right edge of frame. Only his hands and sleeves are seen: no face in this shot. From 1.75 to 3.20 seconds Ishida asks quietly, off screen: "When did you last see her?" His voice is heard over his hands.
Shot 2 [3.65-7.85s]: hard cut to Vera alone, a medium shot from the near side of the table, close to Ishida's end, at seated eye height, the camera still: she sits at the left end of the table, turned three-quarters towards the right of frame, her head and shoulders and, at the bottom of frame, her hands resting on the table. Behind her only the bare concrete west wall, as in [picture: `public/film/img/sets/police-interview-night/west.jpg`]; no window behind her. She looks off the right edge of frame at Ishida. From 4.20 to 4.80 seconds Vera says: "Thursday." From 5.25 to 6.18 seconds she says: "At my apartment." From 6.72 to 7.42 seconds she says: "We had dinner." Her lips form every word within those times and close in the pauses between them. From 7.42 seconds she is silent, her lips closed and still.
Shot 3 [7.85-10.25s]: hard cut to Ishida alone, a medium close-up from the near side of the table, close to Vera's end, at seated eye height, the camera still: he sits at the right end of the table, turned three-quarters towards the left of frame so we see most of his face, looking off the left edge of frame at Vera. His head and shoulders fill the frame; his hands are out of frame. Behind him only the bare concrete east wall, as in [picture: `public/film/img/sets/police-interview-night/east.jpg`]; no window behind him. From 8.30 to 9.75 seconds Ishida asks gently: "And how did she seem?" His lips form every word within those times. From 9.75 seconds he is silent, his mouth closed, and waits.
Shot 4 [10.25-14s]: hard cut back to Vera alone, framed exactly as in Shot 2, the camera still. She hesitates, her lips closed: her eyes drop to the photograph lying on the form in the middle of the table, below the right edge of frame, and at 11.2 seconds they come back up to Ishida. From 11.55 to 12.75 seconds Vera says, hesitantly: "Normal." Her lips form the word within those times. From 12.75 seconds to the end she is silent, her lips closed and still, holding his gaze.

Voices: only the two voices in the dialogue track, at their times, both speaking English; nobody else speaks. Ishida's lips move only in Shot 3, Vera's only in Shots 2 and 4. Sound: the quiet of a police station at night: the low hum of the fluorescent light, heavy rain against the window, the faint tap of the photograph laid on the paper. No music.

Keep the faces, hair and clothes exactly as in the references, and Mara's face in the photograph exactly as in its reference. Nobody else is seen. No text anywhere: the form's printing is too small to read. The camera stays still in every shot. All movement is at natural, real-time speed, never sped up.
````

## The take (21 Dec 2026)

- **The take:** 14.04 s (337 frames), 1280x720, 24 fps, with sound, no held tail. Ishida's hands lay Mara's photograph on
  the form and square it (frames 0–87), Vera (88–188), Ishida (189–244), Vera (245–336). The cuts fell where the prompt
  put them (3.67, 7.88 and 10.21 s).
- **The photograph:** Mara's face from the prop picture, right first time (take 2b, without one, drew a child).
- **The sound:** HappyWan's own sound runs behind the track: Ishida's first line and "Thursday", "At my apartment"
  0.55–0.7 s late, "We had dinner" and "And how did she seem?" about 0.35–0.5 s late, "Normal." on time. The lips follow
  the take's own sound, so the film's lines were fitted phrase by phrase (`scripts/festival/fit-to-take/`; `clipPatches`
  `ac_vox_68` to `ac_vox_71`; Vera's answer rebuilt with the take's pauses as
  `56-vera-three-days-ago-at-my-apartment-repaced.mp3`). Two were set by hand: Ishida's first line stays where the film
  had it (only his hands are seen, and it ends half a second before the cut), and "Normal." goes by the lip shapes. The
  sound match put it 0.32 s late, because both recordings start with a closed-lip hum ("Mmm… normal"), and in the film's
  file the hum is the loudest part. Her round "o" (12.25 s) and open "a" (12.5 s) place it where the track had it.
- **The acting:** Vera looks down with her lips parted before "Thursday." and again before "Normal." (the hesitation the
  board asks for), silently; the lip checker reads those as "early" or "unclear", which they aren't.
- **Subtitles:** nw_b147 and nw_b148 had none in either cut (every line round them has one). The Festival Cut now gives
  them "Thursday. At my apartment. We had dinner." (VERA) and "And how did she seem?" (ISHIDA) (`textPatches`).
- **In the film:** `lipsync-ishida-and-vera-when-did-you-last-see-her-1` to `-4` over nw_b145 (88 frames), nw_b147 (101),
  nw_b148 (56) and nw_b149 (92): 14.04 s, where the stills ran 13.38 s. The film holds the take whole, so it isn't kept
  in `takes/` (scratch name `s6/t5b/take/take5.mp4`).
- **Lesson:** when the sound match and the lips disagree about a line, place it by the lip shapes (a round vowel, an open
  one), and look for a hum or breath at its start.
