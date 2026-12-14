# HappyWan, route 2: the roadside inn, take A (nw_b743 to nw_b755)

Jack checks in; Mrs. Noda gives him his key and shows him the stairs, the kitchen and the bath (scenes 32 and 33). One 44 s take, `happy-wan` at 720p, 16:9, `generate_audio` on, 26,661 credits; generation `4Vzzl2SJi6Mfk0JLVPq8`, rendered in about 13 minutes. It is in the film whole, as `lipsync-mrsnoda-and-jack-just-one-night-1.mp4` to `-5`.

- **Pictures:** the four empty rooms (made with Nano Banana 3 from the film's own pictures) and the two cast heads. No board of a shot went in.
- **Track:** `shot-voice-track.ts nw_b743 mrsnoda+jack <out.mp3> --to nw_b755`: both voices at their film times, room tone in the gaps.
- **Result:** each room as its empty set, both faces as the cast pictures, Mr. Noda from behind watching baseball, the key on its wooden tag, the lamp flickering on the landing, steam off the tub, rain on the corridor window.
  - Cuts at 8.92, 20.17 and 36.42 s, for 8.9, 19.1 and 36.4 asked. The stairs ran 1.07 s long while she climbed, so the corridor shot is that much shorter.
  - The stairs lines came exactly on the track. The lobby lines came 0.6 and 1.1 s early, the bath ones 1.1 to 1.3 s late, and the corridor ones re-paced by up to 0.4 s. All were fitted with `scripts/festival/fit-to-take/`: 47 of 49 windows within 40 ms.
  - Lips: the faces are only about 45 px tall in these wide shots, too small for `lips_by_shot.py` until cropped and enlarged. On the crops the corridor is in step, and the stairs read up to 0.25 s early on "I'll show you".

## The prompt

Each `[picture: …]` or `[track: …]` is a reference part in the parts list (`image_reference` or `audio_reference`, with the node id of that file on the flow); the rest is text, as sent.

````text
A quiet, dry, gently funny scene from a feature film noir: one 44-second take with hard cuts between four shots. Late at night, in the rain, Jack, a private detective far from home, checks into an old roadside inn; its owner, Mrs. Noda, gives him his key and shows him the way to the shared bath.

An old two-storey roadside inn of weathered wood with a tin roof, off a coastal highway in the countryside of Japan, late at night. It is raining hard outside: rain drums on the tin roof and runs down the dark windows. Inside everything is old, worn and warm: dark wood, pale plaster, dim warm lamps; the place was modern once, in about 1975.

Mrs. Noda, the owner, is a small Japanese woman in her seventies with grey hair pulled back into a low bun, loose strands at her face, in a dark green work jacket over a grey top and a beige apron: brisk, dry, quietly kind. Jack is a man in his late forties with dark, swept-back hair going grey and stubble, in a long dark charcoal coat over an open-collared white shirt: tired and watchful. Jack carries a small black overnight bag. Mr. Noda, her husband, an old Japanese man in his seventies with short grey hair, in a brown cardigan, is seen only from behind, sitting in an armchair in the lobby watching baseball on the television; he never turns round and never speaks.

References:
[picture: `public/film/img/sets/inn-lobby-night/wide.jpg`] is the inn's lobby, empty, and the framing of Shot 1: the pink payphone on the left wall, the glass case of hanging souvenir keyrings, the two old televisions (the big one on the shelf on the right, the small one at the back), the steep wooden staircase at the back, the wooden reception counter, the beige armchairs, and the warm, dim light. Nobody is in it; Mrs. Noda, Jack and Mr. Noda are added as described.
[picture: `public/film/img/sets/inn-stairs-night/up.jpg`] is the inn's staircase, empty, and the framing of Shot 2: looking up the narrow, steep wooden stairs between pale walls to the small round lamp on the landing.
[picture: `public/film/img/sets/inn-corridor-night/wide.jpg`] is the ground-floor corridor, empty, and the framing of Shot 3: frosted-glass sliding doors on the left, the open kitchen on the right with its hanging pots, steel counters and steel back door with a bolt, and at the far end a window with rain running down the glass.
[picture: `public/film/img/sets/inn-bath-night/wide.jpg`] is the bathroom, empty, and the framing of Shot 4: old cream tiles stained with age, a deep square wooden tub with steam rising from it, a small frosted window high on the tiled wall, and the wooden door open onto the corridor.
[picture: `public/film/img/cast/nw_mrs_noda/apron-head.jpg`] is Mrs. Noda: a locked reference for her face, her grey hair in its low bun, her green work jacket, grey top and beige apron. Use it only for her, never for its plain grey studio background.
[picture: `public/film/img/cast/nw_jack/coat-head.jpg`] is Jack: a locked reference for his face, hair, stubble, charcoal coat and white shirt. Use it only for him, never for its plain grey studio background.
[track: `the track (shot-voice-track.ts, above)`] is the scene's dialogue: Mrs. Noda's and Jack's own voices over the inn's quiet sounds, the rain and the television in the lobby. Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.

The props: a heavy old brass room key on a worn wooden tag. The televisions show a night baseball game; their pictures are small and nobody in them speaks.

Shot 1 [0-8.9s]: the lobby, framed as [picture: `public/film/img/sets/inn-lobby-night/wide.jpg`], the camera still, one continuous shot. Jack stands at the near side of the reception counter, on its left, his bag in his hand. Mr. Noda sits in the armchair in the middle of the room with his back to the camera, watching the baseball on the small television at the back. Mrs. Noda comes in from the right, drying her hands on a small towel, and stops behind the counter, facing Jack. From 3.05 to 4.65 seconds she says: "Just one night?" From 5.15 to 6.2 seconds Jack says: "Just one." She takes a heavy old key on a wooden tag from under the counter and hands it across to him; he takes it.

Shot 2 [8.9-19.1s]: hard cut to the foot of the stairs, framed as [picture: `public/film/img/sets/inn-stairs-night/up.jpg`], the camera still, looking up. Mrs. Noda stands a few steps up, turned back to face down the stairs towards Jack and the camera, one hand on the rail; Jack stands a step below her, half-turned up towards her, his bag in his hand. From 9.1 to 11.05 seconds she says: "Upstairs, at the end." From 11.65 to 13.85 seconds she says: "The bath is shared, I'm sorry." From 14.2 to 14.9 seconds: "I'll show you." From 15.35 to 17.0 seconds, with a glance up at the lamp on the landing: "The light doesn't work properly." The lamp flickers. Then she turns and goes on up, and he follows.

Shot 3 [19.1-36.4s]: hard cut to the ground-floor corridor, framed as [picture: `public/film/img/sets/inn-corridor-night/wide.jpg`], the camera still. Mrs. Noda walks down the corridor towards the camera with Jack a few steps behind her, carrying his bag. Beside the kitchen's open door she stops and turns to him, waving a hand into the kitchen, her face to the camera. From 21.7 to 24.6 seconds she says: "Kitchen. If you want tea, just take it." From 25.05 to 26.45 seconds, nodding at the steel back door: "The back door sticks." From 26.7 to 28.45 seconds: "My husband says he'll fix it." From 28.85 to 30.85 seconds: "He's said so since the Olympics." From 32.1 to 33.35 seconds Jack says: "Which Olympics?" From 33.9 to 35.4 seconds she says dryly: "Exactly." She walks on, and he follows.

Shot 4 [36.4-44s]: hard cut to inside the bathroom, framed as [picture: `public/film/img/sets/inn-bath-night/wide.jpg`], the camera still, looking at the wooden door. Mrs. Noda has just pushed the door open and stands in the doorway, one hand on the handle; Jack stands behind her in the corridor, looking past her into the room. Steam rises off the wooden tub. High on the tiled wall the small frosted window is fogged with steam and swollen shut in its frame. From 36.6 to 38.0 seconds she says: "If it's too steamy," from 38.25 to 39.5 seconds: "the window opens." From 40.1 to 41.75 seconds: "If you hit it hard enough." Then Jack looks up at the window and holds his look on it, silent and still, to the end.

Voices: only the two voices in the dialogue track, at its times. Sound: rain drumming on the tin roof and against the windows, in the lobby the faint crowd murmur of the baseball game on the television with no commentary words, the creak of old wooden floors and stairs. No music.

Keep both faces, hair and clothes exactly as in the references. Nobody else is in the inn. No new text anywhere. The camera stays still in every shot.
````
