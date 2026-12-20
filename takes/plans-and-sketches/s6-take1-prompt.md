# Scene 6, take 1 of 4: the prompt (HappyWan, Route 2, 20 Dec 2026)

The remake of nw_b118–nw_b128 (the interview begins): one 38 s `happy-wan` take at 720p, 16:9, `generate_audio` on.
The plan and the pictures sent are on `s6-take1-sheet.jpg` beside this file.

- **Why:** the 3D room (`scripts/festival/greybox/s6.js`) showed the film's singles breaking the line (the window behind
  Vera, or on Ishida's right: `docs/festival-fixes.md`, "Scene 6: which side the window is on"). The user: "Remake the
  10 shots", the first clip up to 40 s, walls and words (no grey-box guide video).
- **Pictures:** the empty room from the door (`public/film/img/sets/police-interview-night/wide.jpg`), the two bare
  side walls made for this (`west.jpg`, `east.jpg`, from the 3D model's `refs` views), and the two cast heads.
- **Track:** `shot-voice-track.ts nw_b118 ishida+vera <out> --to nw_b129`, cut at 38.0 s with a 0.1 s fade. Vera's
  "I speak Japanese." is the new English recording (the user, 20 Dec 2026: "do it in english").
- **Word times** are from a transcription of the track (the English line from its own alignment).

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`,
with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, tense scene from a feature film noir: one 38-second take with hard cuts between ten shots. Late at night in a Tokyo police station, a gentle, tired detective, Ishida, brings Vera, an American woman whose younger sister has gone missing, a paper cup of tea, and begins to interview her.

A small, bare police interview room in Tokyo, at night. It is raining hard outside: rain runs down the frosted window. The room is concrete, about 3 metres wide and 5 metres deep, with pale grey-green walls marked by old water stains, a black skirting and a worn grey floor. Its one window is frosted glass, centred in the far wall, with an untouched box of tissues on its deep sill; a shallow concrete pilaster stands in the far left corner; one fluorescent tube light on the ceiling gives a cold, slightly green light. The door is in the near wall, behind the camera of the wide shot. A plain grey table on thin metal legs stands across the middle of the room, its long sides facing the near and far walls; a chair with a chrome frame and a tan vinyl seat and back stands at each end.

Vera is an American woman in her early thirties with blonde, shoulder-length hair and a fringe, in a cream roll-neck sweater under a dark charcoal wool coat, which she keeps on: composed and cool on the outside, frightened underneath. Ishida is a Japanese police detective in his fifties with short grey hair, in a charcoal tweed jacket over a light grey shirt with no tie: gentle, unhurried, tired, in a way that looks like decency. Vera sits at the LEFT end of the table (the west end), facing right along the table; her furled pale-blue umbrella with a wooden crook handle leans against the near side of her chair. Ishida sits at the RIGHT end (the east end), facing left along the table towards her. They look at each other along the table: she looks to the right, he looks to the left. Every camera stands on the near side of the table, the door side, so Vera is always on the left of frame and Ishida on the right: in her close shots she looks off the right edge of frame, in his he looks off the left edge.

References:
[picture: `public/film/img/sets/police-interview-night/wide.jpg`] is the interview room, empty, seen from the door: the framing of Shot 1, and the look of every shot (the stained grey-green concrete, the frosted window with rain on it and the tissues on its sill, the grey table, the chrome and tan chairs, the cold fluorescent light, the colours and the fine film grain). Nobody is in it; Vera and Ishida are added as described.
[picture: `public/film/img/sets/police-interview-night/west.jpg`] is the same room, empty, looking at its left (west) end: Vera's chair at the end of the table against the bare west wall, with the pilaster and the edge of the window at the right. Use it for what is behind Vera in her close shots: only the bare concrete west wall, no window.
[picture: `public/film/img/sets/police-interview-night/east.jpg`] is the same room, empty, looking at its right (east) end: Ishida's chair at the end of the table against the bare east wall, with the edge of the window at the left. Use it for what is behind Ishida in his close shots: only the bare concrete east wall, no window.
[picture: `public/film/img/cast/nw_vera/coat-head.jpg`] is Vera: a locked reference for her face, her blonde hair with its fringe, her cream roll-neck and her dark charcoal coat. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_ishida/suit-head.jpg`] is Ishida: a locked reference for his face, his short grey hair, his charcoal tweed jacket and light grey shirt. Use it only for him, never for its plain grey studio background.
[track: `takes/plans-and-sketches/s6-take1-track.mp3`] is the scene's dialogue: Ishida's and Vera's own voices, both in English, over the quiet of the police station at night. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

The props: a plain white paper cup of hot tea, which Ishida sets on the table in front of Vera, by her right hand, in Shot 2; from then on it stays there, untouched, a thin curl of steam rising from it. A single printed white form and a blue ballpoint pen, which Ishida carries in with the tea and lays face down on the table in front of himself in Shot 2; in Shot 9 he slides them across to her, and from then on they lie on the table in front of her. The form's printing is small and cannot be read.

Shot 1 [0-2.2s]: the empty room, framed exactly as [picture: `wide.jpg`], the camera still: from the door, looking at the frosted window in the far wall. Nobody is in the room. Rain runs down the window.
Shot 2 [2.2-5.2s]: hard cut to a closer two-shot from the near side of the table, at seated eye height, the camera still, the window in the far wall between them. Vera already sits at the left end. Ishida stands on the near side of the table, just to the right of her, and leans in to set the paper cup of tea down in front of her, by her right hand; in his other hand he holds the form with the pen on it. He straightens, steps to the right end of the table and sits down facing her, laying the form face down in front of him with the pen on it. Vera watches him. Nobody speaks.
Shot 3 [5.2-7.25s]: hard cut to Ishida alone, a medium close-up from the near side of the table, close to Vera's end, the camera still: he sits at the right end of the table, turned three-quarters towards the left of frame so we see most of his face, looking off the left edge of frame at Vera. Behind him only the bare concrete east wall, as in [picture: `east.jpg`]; no window behind him. From 5.62 to 6.70 seconds Ishida says gently: "You must be cold." His lips form every word from 5.62 to 6.70 seconds and are closed before and after.
Shot 4 [7.25-10.45s]: hard cut to a close shot of the table in front of Vera, from the near side, looking down a little, the camera still: the white paper cup of tea stands by her right hand, a thin curl of steam rising from it; her hand rests on the table beside it, still, and does not touch it. Nobody speaks.
Shot 5 [10.45-12.65s]: hard cut to Vera alone, a medium close-up from the near side of the table, close to Ishida's end, the camera still: she sits at the left end of the table, turned three-quarters towards the right of frame so we see most of her face, looking off the right edge of frame at Ishida. Behind her only the bare concrete west wall, as in [picture: `west.jpg`]; no window behind her. From 11.03 to 12.39 seconds Vera says coolly, in English: "I speak Japanese." Her lips form every word from 11.03 to 12.39 seconds and are closed before and after.
Shot 6 [12.65-18.9s]: hard cut back to Ishida alone, framed as in Shot 3, the camera still. From 13.08 to 16.26 seconds Ishida says: "Of course. But this is a difficult thing." From 16.66 to 18.32 seconds he says: "It is easier in your own language." A small, polite nod. His lips move only within those times.
Shot 7 [18.9-24.5s]: hard cut back to Vera alone, framed as in Shot 5, the camera still. From 19.68 to 22.62 seconds Vera says evenly: "The officer made a phone call the moment he had my sister's name." From 23.14 to 23.74 seconds she says: "Then you came." She holds his look. Her lips move only within those times.
Shot 8 [24.5-29.65s]: hard cut back to Ishida alone, framed as in Shot 3, the camera still. From 25.52 to 26.68 seconds Ishida says: "A foreign passport." From 27.44 to 29.12 seconds he says: "We like to take care with these things." A small, tired smile. His lips move only within those times.
Shot 9 [29.65-33.4s]: hard cut back to the two-shot of Shot 2, the camera still: both sit at their ends of the table, facing each other, the paper cup by Vera's right hand. Ishida turns the form face up and slides it across the table to Vera with one hand, then lays the blue pen on it. She looks down at the form. Nobody speaks.
Shot 10 [33.4-38s]: hard cut back to Ishida alone, framed as in Shot 3, the camera still. From 33.90 to 37.10 seconds Ishida says gently: "Name. Height. What she was wearing, if you know." His lips form every word within those times; then he waits, his mouth closed, looking at her, to the end.

Voices: only the two voices in the dialogue track, at its times, both speaking English. Sound: the quiet of a police station at night: the low hum of the fluorescent light, heavy rain against the window, a door far off down a corridor, the paper cup set down on the table, the chair scraping as Ishida sits, the paper sliding across the table. No music.

Keep both faces, hair and clothes exactly as in the references. Nobody else is in the room. No text anywhere: the form's printing is too small to read. The camera stays still in every shot. All movement is at natural, real-time speed, never sped up.
````

## The take (20 Dec 2026)

- Generation `gu0MmnVfIvPwj2eDe0Dm` on flow `MMuM5HN80aDthhroxRJP` (node `s891PCTXgz2bj7uOzwFL`): 38.04 s, 1280x720,
  24 fps, with sound; 23,026 credits. Installed whole over nw_b118–nw_b128, so the raw take isn't kept twice.
- **Cuts** at 2.21, 5.25, 7.25, 10.42, 12.67, 18.92, 24.54, 29.62 and 33.42 s (planned 2.2, 5.2, 7.25, 10.45, 12.65,
  18.9, 24.5, 29.65, 33.4). Bare walls behind both singles, no window; the cup, form, pen and umbrella where the
  prompt put them; the form slid face up with the pen in shot 9. One slip: in the tea insert her fingers touch the cup.
- **Lips**, measured against the take's own sound (`lips_by_shot.py`): in step in every speaking shot (Vera 0.87 and
  0.76, Ishida 0.43, 0.77 and 0.60). The take's sound runs 0.1–0.4 s behind the track it was given (median +0.2 s),
  so the lines were fitted to the take's sound, not the track. Against the film's own mix (after the fit) the same: in
  step in every speaking shot. Shot 3 alone reads "lips early by 1.33 s": Ishida's mouth is open at the cut (5.25 s)
  and closes over 0.4 s before "You must be cold." (about 5.9–6.9 s), which his lips do form, on time.
- **Fitted** with `scripts/festival/fit-to-take/` (`subphr.py --db -16 --min 3` to split Vera's long line; 35 of 36
  windows within 40 ms after the fit). The pieces: nw_b118 0–53 frames, nw_b119 53–126, nw_b120 126–174, nw_b121
  174–250, nw_b122 250–711 (the take's shots 5–8), nw_b127 711–802 (the form), nw_b128 802–913.
- Ishida's "A foreign passport. We like to take care with these things." (`ac_vox_55`) ends 1.2 frames past the cut to the form, so
  it is in `lCuts`; without that, the 461-frame retime of nw_b122 was refused and the installer laid b127 and b128
  0.83 s late.
- **The cup** (the user, 20 Dec 2026: "we have cup sound on original can we just add a cup sound. and keep the films
  original mix"): the take's own sound of the cup being set down is now in the film, and nothing else in the film's mix changed.
  - The click is at 3.174 s, frame 76, when the cup comes to rest on the table.
  - The file is `public/film/sfx/festival/tea-cup-down.mp3`: 0.16 s cut from the take at 3.155–3.315 s, with a 3 ms fade
    in and an 80 ms fade out.
  - It is `fc_sfx_35`, on nw_b119 at 947 ms, gain 1.23. That puts it 1 dB under "You must be cold.", as in the take.
  - The rest of the take's sound is not used.
