# HappyWan, route 2: the roadside inn, take C (nw_b778 to nw_b783)

Long after midnight Jack can't sleep; at the back door he finds Mrs. Noda smoking on the step in the rain, and her husband's pickup parked crooked with the keys in it (scene 37). One 30 s take, `happy-wan` at 720p, 16:9, `generate_audio` on, 18,178 credits; generation `D2Bmv1bxFYANWBsIlC7a`, rendered in about 24 minutes. It is in the film whole, as `lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-1.mp4` to `-5`. It replaced a 1.8 s lip sync of "Don't tell my husband." (kept in `takes/lip-sync/`).

- **Pictures:** the two empty rooms (the corridor and the back porch, made with Nano Banana 3 from the film's own pictures) and the two cast heads. No board of a shot went in. Shot 3, her close shot, had no set of its own: it is described in words only.
- **Track:** `shot-voice-track.ts nw_b778 mrsnoda+jack <out.mp3> --to nw_b783`: both voices at their film times, room tone in the gaps.
- **Result:** both sets as their pictures, both faces as the cast pictures, the rain pouring off the roof edge, the cigarette smoke, her near-smile, the truck by the gate, and the slow push-in asked for in Shot 4.
  - Cuts at 3.88, 7.04 and 15.17 s, for 3.8, 7.0 and 15.1 asked.
  - "Don't tell my husband." came 0.56 s late, "I quit." on time, and the five porch lines 0.57 to 1.29 s late. They were fitted with `scripts/festival/fit-to-take/`: 22 of 29 windows within 40 ms.
  - "Then you'll understand why I don't want him to know." is the one the fit can't follow: HappyWan says "Then you'll" 0.4 s late and the rest 0.13 to 0.2 s early. It is placed for the rest of the line (an override in `plan.json`, `"lags": {"ac_vox_409": [-170, -190, -130, -200, -180]}`), where lips and voice agree best (r 0.51), so "Then you'll" reads a little early.

## The prompt

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`, with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, wry scene from a feature film noir: one 30-second take with hard cuts between four shots. Long after midnight Jack, a private detective, can't sleep; at the inn's back door he finds its owner, Mrs. Noda, smoking on the step in the rain, and her husband's old pickup truck parked crooked in the yard with the keys in it.

An old two-storey roadside inn of weathered wood with a tin roof, off a coastal highway in the countryside of Japan, late at night. It is pouring with rain: rain drums on the tin roof, pours off the edge of the roof in sheets, and the muddy yard behind the inn is full of puddles, wet and shining under a single street lamp. Inside everything is old, worn and warm: dark wood, pale plaster, dim warm lamps; the place was modern once, in about 1975.

Mrs. Noda, the owner, is a small Japanese woman in her seventies with grey hair pulled back into a low bun, loose strands at her face, in a dark green work jacket over a grey top and a beige apron: brisk, dry, quietly kind. Jack is a man in his late forties with dark, swept-back hair going grey and stubble, in a long dark charcoal coat over an open-collared white shirt: tired and watchful. 

References:
[picture: `public/film/img/sets/inn-corridor-night/wide.jpg`] is the inn's ground-floor corridor, empty, and the framing of Shot 1: frosted-glass sliding doors on the left, the kitchen on the right with its hanging pots and steel counters, a window with rain on it at the far end. Nobody is in it; Jack is added as described.
[picture: `public/film/img/sets/inn-back-porch-night/wide.jpg`] is the back porch, empty, and the framing of Shots 2 and 4: the kitchen's open back doorway on the left with warm light, shelves and pots inside; the wooden porch and its step; rain pouring off the roof edge; the muddy yard shining; the old dark pickup truck parked crooked across the path by a wooden farm gate and fence; a street lamp on a pole in the cold blue night. Nobody is in it; Jack and Mrs. Noda are added as described.
[picture: `public/film/img/cast/nw_mrs_noda/apron-head.jpg`] is Mrs. Noda: a locked reference for her face, her grey hair in its low bun, her green work jacket, grey top and beige apron. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_jack/coat-head.jpg`] is Jack: a locked reference for his face, hair, stubble, charcoal coat and white shirt. Use it only for him, never for its plain grey studio background.
[track: `the track (shot-voice-track.ts, above)`] is the scene's dialogue: Mrs. Noda's and Jack's own voices over the sound of the rain. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

The props: Mrs. Noda's cigarette, its smoke curling in the cold air, a soft pack of cigarettes, and a small red tin ashtray on the step beside her.

Shot 1 [0-3.8s]: the corridor at night, framed as [picture: `public/film/img/sets/inn-corridor-night/wide.jpg`], darker now, only the small lamp at the far end lit. Jack, sleepless, walks slowly down the corridor towards the camera, one hand trailing along the wooden wall. Nobody speaks. The camera is still.

Shot 2 [3.8-7.0s]: hard cut to the back porch, framed as [picture: `public/film/img/sets/inn-back-porch-night/wide.jpg`]. The kitchen's back door stands open to the rain. Jack steps into the doorway and stops. Mrs. Noda sits on the wooden step just outside, under the eave, smoking; she doesn't look round. Rain pours off the roof in front of her. Nobody speaks. The camera is still.

Shot 3 [7.0-15.1s]: hard cut to a close shot of Mrs. Noda on the step, from the side and a little in front, her cigarette in her hand; behind her the rain falls through the cold blue light and the pickup truck is a dark shape by the fence. She keeps looking out at the rain. From 7.0 to 8.75 seconds she says, without looking round: "Don't tell my husband." From 9.7 to 10.9 seconds Jack, off-screen, says: "I quit." She almost smiles. From 11.4 to 14.5 seconds she says: "Then you'll understand why I don't want him to know." She draws on the cigarette. The camera is still.

Shot 4 [15.1-30s]: hard cut back to the back porch, framed as [picture: `public/film/img/sets/inn-back-porch-night/wide.jpg`], Jack standing in the doorway, Mrs. Noda on the step below him, with a very slow push in towards the two of them over the whole shot. She holds the cigarette pack up to him without a word; he shakes his head. He looks out at the yard: the mud, the gate onto the farm track, the old pickup parked crooked across the path. From 17.9 to 19.4 seconds she says: "Sorry about the truck." From 19.65 to 21.35 seconds: "He parks it like he's drunk." From 21.9 to 23.1 seconds: "He's never drunk." From 23.4 to 24.95 seconds: "The keys are always in it." From 25.2 to 26.6 seconds: "Who would steal that?" Jack looks at the truck in the rain and says nothing, to the end.

Voices: only the two voices in the dialogue track, at its times. Sound: heavy rain drumming on the tin roof and the truck, water pouring off the roof edge and splashing in the puddles, the quiet kitchen behind. No music.

Keep both faces, hair and clothes exactly as in the references. Nobody else is there. No text anywhere. The camera stays still in Shots 1 to 3.
````
