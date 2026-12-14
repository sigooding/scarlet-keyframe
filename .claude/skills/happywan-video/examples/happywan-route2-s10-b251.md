# HappyWan, route 2: scene 10, the photographs (nw_b251)

The user's best take yet (Dec 2026: "thats the best video method we have used to date its really good"). One 14 s take, `happy-wan` at 720p, 16:9, `generate_audio` on, 8,483 credits; generation `vfW9dNAZ8vLUX48CpyIK`. It is in the film whole as `lipsync-vera-and-jack-thats-us.mp4`.

- **Pictures:** the empty office and the two cast heads, nothing else. No board of the shot went in.
- **Track:** `npx vite-node .claude/skills/whole-shot-lipsync/scripts/shot-voice-track.ts nw_b251 vera+jack <out.mp3>`: both voices at their film times, room tone in the gaps.
- **Result:** cuts at 2.04, 6.38 and 8.42 s (asked for 2.0, 6.3 and 8.4); faces and room as the references; the lines moved 0.1 to 0.8 s and were fitted afterwards with `scripts/festival/fit-to-take/`.

## The prompt

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`, with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, intimate dialogue scene from a feature film: one 14-second take with hard cuts between four shots. Vera has come to Jack, a private detective, because her younger sister is missing. Taking photographs from an envelope, an old photograph has slid out with them and fallen face up on his desk.

Jack's small office at night, beside the elevated railway in Kanda, central Tokyo, Japan. It is raining outside: rain runs down the window behind the half-open blinds, and the lit windows of a passing commuter train slide by beyond it. A scarred wooden desk with a green glass banker's lamp and a black rotary telephone; a grey filing cabinet with a small old television on top; a worn sofa with a blanket. The only warm light is the green-shaded lamp on the desk; the rest of the room is dark and blue.

Vera is a woman in her thirties with straight, shoulder-length blonde hair and a fringe, in a black wool coat over a cream roll-neck jumper. Jack is a man in his late forties with dark, swept-back hair going grey and stubble, in a dark charcoal coat over an open-collared white shirt. They sit facing each other across the desk: Vera on the client's side, on the left; Jack behind the desk, on the right, with the filing cabinet and the small television behind him.

References:
[picture: `public/film/img/sets/jack-office-night/wide.jpg`] is Jack's office, empty: use it for the room, the desk, the green lamp, the rotary telephone, the window with the rain and the train, the filing cabinet, the television, and the light. Nobody is in it; Vera and Jack are added as described.
[picture: `public/film/img/cast/nw_vera/coat-head.jpg`] is Vera: a locked reference for her face, hair, black coat and cream roll-neck. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_jack/coat-head.jpg`] is Jack: a locked reference for his face, hair, stubble, charcoal coat and white shirt. Use it only for him, never for its plain grey studio background.
[track: `the track (shot-voice-track.ts, above)`] is the scene's dialogue: Vera's and Jack's own voices over the quiet of the office. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

The props: an old colour photograph from twenty years ago, faded, of an American man in a rumpled grey suit standing with two small blonde girls in front of a little Tokyo noodle shop, its red awning and sign behind them; beside it a torn white envelope, a strip of photo-booth pictures of the two little girls, and a small red hair clip shaped like a bird. The photographs are still prints: nobody in them moves or speaks. The television's picture is black and white and silent.

Shot 1 [0-2s]: an overhead close shot looking straight down at the desk under the green lamp: the old photograph lies face up where it fell, beside the envelope, the photo-booth strip and the red bird clip, the rotary telephone at the top edge of the frame. Vera's hand, in her black coat sleeve, rests at the bottom edge, still. The camera is still.

Shot 2 [2-6.3s]: hard cut to a close-up of Vera across the desk, lit from the side by the green lamp, the dark office and its door behind her. She looks down at the photograph, then up at Jack. From 2.55 to 3.35 seconds Vera says quietly: "That's us." From 4.25 to 5.2 seconds she says: "Before we left." The camera is still.

Shot 3 [6.3-8.4s]: hard cut to a close-up of Jack behind the desk, looking down at the photograph lying on the desk, the green lamp at the edge of the frame; behind him, on the small television on the filing cabinet, an old black-and-white samurai film plays without sound, a sword being drawn. He does not move. From 7.1 to 8.0 seconds Jack says softly: "Your father." The camera is still.

Shot 4 [8.4-14s]: hard cut back to Vera's close-up, as in Shot 2. From 8.9 to 9.75 seconds Vera says quietly: "He died." From 10.6 to 11.3 seconds she says: "That year." From 12.0 to 12.6 seconds she says: "Here." Then she looks down at the photograph and holds still to the end. The camera is still.

Voices: only the two voices in the dialogue track, at its times. Sound: the quiet of the office at night, rain against the window, the distant rumble of a passing train. No music.

Keep both faces, hair and clothes exactly as in the references. Nobody else is in the room. No text anywhere. The camera stays still in every shot.
````
