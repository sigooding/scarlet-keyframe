# Bad Guy song, the rest: the hotel, the meeting under the tracks, the empty places and the way home (six HappyWan takes, 720p)

The user, 21 Dec 2026:
- "for the final scenes in this act with jack I want 'In the Mood for Love' style camera shots";
- "make sure shes still only got one shoe and her dress is wet. and jack dissapears in one of the distant pics so make
  sure he dosent" (b31's old clip: Vera alone; b32's board: another street, no Jack);
- "if using video stills for reference better use nano banana to upscale make better" / "or just recreate from ref";
- "i have 110000 credits so do what you think best. i also want to replace any stills at the start of the scene in the
  hotel - people disappear in the stills too so be careful with images used. so make sure enough credits to finish
  montage";
- 1080p priced at exactly twice 720p (1,212 credits a second; 29 s = 35,144): "just carry on with 720 then";
- on b41's board (her back to us in the doorway): "in the 3rd picture there shes facing wrong way", "entering flat".

## The takes (720p, about 606 credits a second)

| Take | Shots (film order) | Length | Price | Voice track |
|---|---|---|---|---|
| H | `nw_song_b1`, `nw_b1190`, `nw_song_b2`-`b5` (the hotel lounge) | 34 s | 20,602 | none: Ishida's line on the phone plays from the film, nobody on screen speaks |
| M1 | `nw_song_b20`-`b23`, `nw_b1221`, `nw_song_b24`, `nw_b1226`, `nw_song_b25` | 30 s | 18,178 | `bad-guy-finish-m1-track.mp3` (29.04 s) |
| M2 | `nw_song_b26`, `nw_b1232`, `nw_b1235`, `nw_b1237`, `nw_b1240`, `nw_b1241`, `nw_song_b27` | 27 s | 16,360 | `bad-guy-finish-m2-track.mp3` (26.58 s) |
| M3 | `nw_song_b28`-`b33` | 31 s | 18,784 | none (no words) |
| MA | `nw_song_b36`, `nw_song_b37` (the Hive shut, the machines wait) | 11 s | 6,665 | none |
| MH | `nw_song_b40`-`b42` (the walkway, the door, the floor) | 16 s | 9,695 | none |

149 s, about 90,300 credits; with the pictures (about 4,000) it leaves about 15,000 of the 110,000 for one fix (an Edit is
about 1,200 a second of source). Kept as they are: b34 the red shoe, b35 the empty lounge (it already shows the
lounge closed, the pale blue umbrella still at the bar), b38 the static in a window, b39 the empty crossing.

Cuts moved for the lips (a line starts at least 0.4 s after a cut; the fit tools re-time the shots to the take):
b23/b1221 at 12.0 s (board 12.54), b24/b1226 at 20.1 s (20.54); in M2 b26 and b1232 are one shot (one picture),
b1232/b1235 at 6.0 s (6.46), b1240/b1241 at 17.35 s (17.54); b1235/b1237 (10.45 s) and b1237/b1240 (14.05 s) stay
where the boards have them. Line times are the voice clips' own onsets and ends on the tracks.

"In the Mood for Love", as the camera here: long lenses and shallow focus; slow sideways moves; people off-centre and
partly hidden by the foreground (an awning's dripping edge, a lamp, a chair back, a shoulder, a door frame); lingering
on hands, feet, a clock, an umbrella; setups that come back (the wide under the awning is M1 shot 2 and M3 shot 3; the
over-the-shoulder on Jack is M1 shot 7 and M2 shot 2). Its slow motion is left out: the lips and the song need real
time.

**Hands (checked 21 Dec 2026, before the takes):** b1187 (the still before take H), b1 and b4 hold the phone in her right hand; A1, which follows the hotel, has the bag strap on her right shoulder and the phone in her left hand. So H has the phone at her right ear, passes it to her left hand at the bar while her right hand drops the lighter in the bag (as b3's board), and she leaves with the bag on her right shoulder and the phone in her left hand. The meeting and the flat keep the bag on her right shoulder.

## Runs (flow IwYa4BQBMOcOAyQiNAM4, 720p, 16:9, sound on)

All six priced together with `estimate_only`: 90,285 credits. Wave 1 started 21 Dec 2026, after the user's go-ahead ("all good just do it"); wave 2 (M2, M3) waits for M1's review so any fix carries into them.

| Take | Node | Length | Credits | Session | Wave |
|---|---|---|---|---|---|
| H | `t64IifttzXjLoy3nasRN` | 34 s | 20,602 | `toiLe9ruGAIlvpiwOkTB` | 1: in the film (22 Dec 2026) |
| M1 | `hdzfagcwV0jROf7a8vM6` | 30 s | 18,178 | `ruLJ62fMZZQ7E4UlGhW6` | 1: in the film (22 Dec 2026) |
| MA | `B9RnKmh5LnCbzVM3XqZu` | 11 s | 6,665 | `gow9O5R8UKxjlCjpDquc` | 1: in the film (21 Dec 2026) |
| MH | `gKGOC8Vde7ODAgJ9tCB7` | 16 s | 9,695 | `lvbF5hhCmtoykp6l1kXa` | 1: in the film (21 Dec 2026) |
| M2 | `k48DL64vMxNIUCbwdiDX` | 27 s | 16,360 | | 2: not run yet |
| M3 | `34bicGYIbS5NlQXZBb6G` | 31 s | 18,784 | | 2: not run yet |

**Wave 2 waits for credits.** M1 passed its review, so M2 and M3 were started together on 22 Dec 2026 (35,144 credits), but the workspace had run out of credits: nothing started and nothing was charged. Both nodes are set up on the flow with their pictures and M2's track; once credits are added, price them again with `estimate_only` and run them once, then fit and install them over `nw_song_b26`-`b33` like M1 (`takes/README.md`, `happywan-song`).

**Installed (22 Dec 2026):** H over `nw_song_b1`, `nw_b1190`, `nw_song_b2`-`b5` on its own cuts (`install_run_clip.py --any --frames 62,259,119,120,120,120`, no voice track); M1 over `nw_song_b20`-`b25` after fitting its two lines (`scripts/festival/fit-to-take/`: `phrases.py`, `repace.py`, `merge.py`, then `install_run_clip.py --any --lipsync`). Each keeps its run's total length, so the song stays in step. The model played "You knew." 0.48 s later than the track, and her lips follow its own sound, so the line moved with it; the correlation figure (lips 0.5 s ahead) came from her crying open-mouthed before each line, and the lips' close (0.05 s after the word) settled it.

Sheets: `bad-guy-finish-{H,M1,M2,M3,MA,MH}-sheet.jpg` in this folder.

## Take H: the hotel lounge, `nw_song_b1` to `nw_song_b5` (34 s)

References (Route 2): the empty lounge `sets/hotel-lounge-night/lounge-empty.jpg` (recreated sharp from b35's clip,
21 Dec 2026), Vera's dress sheet `cast/nw_vera/dress-sheet.jpg` and face `cast/nw_vera/dress-head.jpg`. The pianist and
the bartender are written in words: the boards lose them (the pianist plays in b1, b2 and b4 and is gone in b5; the
bartender is only in b3; b4's two seated guests vanish in b5), so the prompt fixes who is in the room for the whole take.

```text
[Overview]
A cinematic, slow, intimate night scene in the lounge bar of an old Tokyo hotel, filmed in the manner of In the Mood for Love: Vera, the last guest at the bar in her wine-red silk dress, hears on the phone that the man she loves hid the woman she was looking for. She puts his old lighter in her bag and walks out, leaving her umbrella behind. Five shots, hard cuts.

[Reference assets]
[picture: lounge-empty] is the hotel lounge, empty: the straight walnut bar with its stools, the wall clock and the lit bottle shelves behind it, the upright piano, the green leather armchairs and warm table lamps, the tall windows running with rain, the brass-framed glass doors, and the pale blue umbrella leaning against the bar. Use it for the room, its light and its colours in every shot.
[picture: dress-sheet] is Vera: a close-up of her face, then full length from the front, from her right side and from behind. All four show one woman: blonde shoulder-length hair with a fringe, deep wine-red lipstick, the wine-red silk slip dress, dark red patent heels, a small dark bag on a thin strap. Never use the sheet's plain grey background.
[picture: dress-head] is a clear close-up of her face.

[Overall direction]
Tokyo, late at night, heavy rain streaming down the lounge windows. The lounge is closing: Vera is the last guest, and a few chairs are already upturned on the far tables. The bar runs along the back wall, with the clock and the bottle shelves behind it; the upright piano stands at the left, by the rain-streaked windows, to the left of the bar; the armchairs and lamp tables fill the room; the brass-framed glass doors to the lobby are on the right. Vera sits on a stool near the right-hand end of the bar, turned a little toward the room. Her pale blue umbrella leans against the bar just beside her stool, where it stands in the lounge picture. Her glass and her small dark bag stand on the bar beside her, and an old steel flip-top lighter lies by the glass.
The people in the room, for the whole take: the pianist, an older man in a cream dinner jacket, sits at the upright piano with his back to the room and plays through every shot; he never stops and never leaves. One bartender in a white jacket and a black bow tie stays behind the far end of the bar, polishing glasses; he never leaves. No one else is in the room.
Vera holds her phone to her ear in shot 1 and listens; the caller is not heard. Nobody speaks in any shot: Vera's lips stay closed throughout.
Camera: long lenses, shallow focus, slow sideways moves, Vera framed off-centre, often through the lamps, chair backs and brass door frames in the foreground.
Cinematic and photorealistic, in the lounge's own light: the warm lamps and the cool blue of the rain-streaked windows. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep the faces, hair and clothes exactly as in the references. All movement is at natural, real-time speed.
Sound: the hush of the lounge, rain against the windows, the clock ticking, glass set down on wood, her heels on the carpet and then on marble. The piano is not heard. No music, no voices.

[Shot plan]
Shot 1 [0-13.3s]: A slow sideways track at seated height across the lounge, past warm lamp shades and the dark backs of armchairs in the foreground, comes to rest on Vera on her stool at the bar, framed off-centre on the right between a lamp and the brass door frame. She holds the phone to her right ear with her right hand and listens, very still; only her eyes move, and once she swallows. The pianist plays at the upright piano at the left of frame, his back to us; the bartender polishes a glass at the far end of the bar. Her lips stay closed.
Shot 2 [13.3-18.3s]: Hard cut. A close-up of Vera, her face on the left third of the frame, the lamp glowing softly behind her and the pianist out of focus beyond. Slowly she lowers the phone from her ear in her right hand and looks down at its lit screen, the call from ISHIDA; its cold light falls on her face. Her lips stay closed. The camera holds still.
Shot 3 [18.3-23.3s]: Hard cut. A close-up of the wall clock above the bar, its second hand ticking, from 18.3 to 19.8 s. Then a hard cut to her hands on the bar, close, beside the glass: the phone now in her left hand, she picks up the old steel flip-top lighter with her right hand, snaps its lid shut with her thumb, drops it into her small dark bag and closes the bag. The bartender, soft, polishes a glass at the far end of the bar.
Shot 4 [23.3-28.3s]: Hard cut. Vera has slipped off the stool, the bag on her right shoulder and the phone in her left hand. She walks carefully across the lounge toward the brass doors on the right, holding herself together, not running yet. A slow sideways track at hip height follows her from behind the armchairs and lamps, which slide past in the foreground. The pianist plays on at the left. Her umbrella stays where it leans at the bar.
Shot 5 [28.3-34s]: Hard cut. A low, still shot at the bar: the pale blue umbrella leaning against the bar beside the stool, sharp in the foreground on the left. Beyond it, soft, Vera walks out through the brass-framed glass doors on the right without looking back and is gone; the doors swing slowly shut behind her. The pianist keeps playing at the far left. Hold on the umbrella.
```

## Take M1: the meeting, `nw_song_b20` to `nw_song_b25` (30 s)

References (Route 2): `sets/vera-run-night/meet-east-empty.jpg`, `road-south-empty.jpg`, the empty board
`vera_run_new/75-04-the-machines-wait.jpg`, Vera soaked `cast/nw_vera/dress-wet-sheet.jpg` + `dress-wet-head.jpg`, Jack
`cast/nw_jack/coat-full.jpg` + `coat-head.jpg`, and b20's board `vera_run_takes/74-03-his-hands--r1.jpg` for his hands only.
Track: `meet-m1-track.mp3` ("Don't." 12.65-13.37 s, "You knew." 20.73-21.92 s).

```text
[Overview]
A cinematic night scene in heavy rain, filmed in the manner of In the Mood for Love: on an empty road beneath an elevated railway in Tokyo, Vera, soaked and missing one shoe after running through the city, finds Jack waiting, his hands dark with dried blood. Twenty metres apart, then close. Eight shots, hard cuts; Vera speaks two short lines.

[Reference assets]
[picture: meet-east-empty] is the meeting place from across the road, looking at the railway: the steel viaduct above, the pale roll-up shutters beneath it, the two lit cream vending machines and a green shutter on the left, dark striped awnings on the right, the wet road shining in front. Use it for the place, its light and its colours.
[picture: road-south-empty] is the same road from high up at its north end, looking south: the viaduct's arches and vending machines on the left, old buildings with striped shop awnings and warm streetlights on the right.
[picture: machines-wait] is the same road at ground level beside the two vending machines.
[picture: dress-wet-sheet] is Vera tonight: a close-up of her face, then full length from the front, from her right side and from behind. One woman, soaked through: wet blonde hair with the fringe plastered to her forehead, the wine-red silk slip dress dark with rain and clinging, faded lipstick, the small dark bag on a thin strap on her right shoulder. She has lost one shoe: her left foot wears the dark red patent heel, her right foot is bare. Never use the sheet's plain grey background.
[picture: dress-wet-head] is a clear close-up of her soaked face.
[picture: coat-full] and [picture: coat-head] are Jack: a lean man of about fifty in a long black wool overcoat over a white open-necked shirt, black trousers and black boots; dark hair streaked with grey, swept back; stubble. Tonight he is soaked, his hair wet. Never use the plain grey background of these two.
[picture: his-hands] is only for Jack's hands: dark with dried blood he has not washed off, in the creases and under the nails.
[track: m1-track] is this take's voice track, the whole take from 0 s: Vera's two lines at the times given in the shot plan, over the sound of the rain. Her lips follow it exactly.

[Overall direction]
Tokyo, night, heavy rain falling the whole time; the road is wet and shining. The road runs north to south beneath the railway viaduct. The viaduct, its shutters and the two vending machines are on the east side of the road; the shops with striped awnings are on the west side. Vera comes running from the north and stops by the vending machines. Jack stands twenty metres south of her in the middle of the road, facing her, his arms hanging at his sides. Every camera stays on the west side of the road, so Vera is always on the left of the frame and Jack always on the right: she looks to the right of frame, he looks to the left. Her hands are empty; her phone is in her bag.
Camera: long lenses and shallow focus, slow sideways moves, the two of them framed off-centre and partly hidden by the foreground (an awning's dripping edge, the side of a vending machine, a shoulder).
Cinematic and photorealistic, in the street's own light: the white glow of the vending machines, the warm streetlights, the cold blue of the night. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep the faces, hair and clothes exactly as in the references: her dress stays soaked, her left foot in the heel and her right foot bare in every shot. All movement is at natural, real-time speed.
Lips: Vera speaks only the two lines below, at the times given; her lips form every word from its start to its end and are closed outside them. Jack never speaks: his lips stay closed in every shot.
Sound: hard rain on the road and on the viaduct above, water running off the awnings, the hum of the vending machines, her bare foot and her one heel on the wet road. The only voice is Vera's. No music.

[Shot plan]
Shot 1 [0-5s]: Close on Jack's left hand hanging at his side, from low behind him and to his left: the fingers dark with dried blood, rain dripping from them, the hem of his black coat stirring. The camera drifts slowly sideways. Far beyond his hand, soft and out of focus at the left of frame, a small figure in red runs down the road toward him and slows.
Shot 2 [5-7.5s]: Hard cut. The wide from across the road, under a shop's striped awning whose dripping edge hangs like a curtain of water across the top of the frame: Vera at the left by the two glowing vending machines, slowing and stopping; Jack at the right in front of the shutters, still; twenty metres of wet, shining road between them. Both stay in the frame. The camera holds still.
Shot 3 [7.5-10s]: Hard cut. A tight, off-centre close-up of Vera, her face at the right edge of the frame, the vending machines' white glow soft behind her on the left. She looks to the right of frame, toward him. Rain runs down her face with her tears; she cries almost silently, her lips pressed together. Long lens, still.
Shot 4 [10-12s]: Hard cut. At ground level on the wet road: Jack's black boots take one step toward her, from the right of frame to the left, into a puddle that breaks the reflection of the vending machines' light. He stops.
Shot 5 [12-15.5s]: Hard cut. Vera in profile, a medium close-up from her right side, facing the right of frame, the vending machines' glow behind her. Her right hand comes up, palm out, toward him. From 12.65 to 13.4 s she says "Don't.", her lips forming the word; then her lips close and she holds her hand up, trembling.
Shot 6 [15.5-20.1s]: Hard cut. A sideways tracking shot at ankle height, moving with her as she walks toward him from the left of frame to the right: her bare right foot nearest the lens on the wet road, her left foot in the red patent heel beyond it; uneven steps, the heel clicking, the bare foot slapping softly, a slight limp, the soaked hem of the dress at her knees.
Shot 7 [20.1-24s]: Hard cut. Over Jack's left shoulder, from behind him and to his left: his dark wet shoulder and the back of his head fill the right side of the frame, soft; Vera's face beyond him at the left of centre, sharp, close to him now, rain on her face. From 20.75 to 21.95 s she says "You knew.", her lips forming both words; then her lips close and she holds his gaze.
Shot 8 [24-30s]: Hard cut. The reverse, over Vera's right shoulder, from behind her and to her right: her wet hair and bare shoulder soft at the left edge of the frame; Jack's face beyond her at the right of centre, sharp, rain running down it. He does not answer: his lips stay closed and his eyes stay on her. A very slow push in.
```

## Take M2: the blow and the accusations, `nw_song_b26` to `nw_song_b27` (27 s)

References: as M1 without `road-south-empty`. Track: `meet-m2-track.mp3`.

```text
[Overview]
A cinematic night scene in heavy rain, filmed in the manner of In the Mood for Love: on the empty road under the railway, Vera, soaked and with one shoe, strikes Jack once and accuses him, then breaks and falls to her knees on the wet road. Six shots, hard cuts; Vera speaks five short lines.

[Reference assets]
[picture: meet-east-empty] is the meeting place from across the road, looking at the railway: the steel viaduct above, the pale roll-up shutters beneath it, the two lit cream vending machines and a green shutter on the left, dark striped awnings on the right, the wet road shining in front. Use it for the place, its light and its colours.
[picture: machines-wait] is the same road at ground level beside the two vending machines.
[picture: dress-wet-sheet] is Vera tonight: a close-up of her face, then full length from the front, from her right side and from behind. One woman, soaked through: wet blonde hair with the fringe plastered to her forehead, the wine-red silk slip dress dark with rain and clinging, faded lipstick, the small dark bag on a thin strap on her right shoulder. She has lost one shoe: her left foot wears the dark red patent heel, her right foot is bare. Never use the sheet's plain grey background.
[picture: dress-wet-head] is a clear close-up of her soaked face.
[picture: coat-full] and [picture: coat-head] are Jack: a lean man of about fifty in a long black wool overcoat over a white open-necked shirt, black trousers and black boots; dark hair streaked with grey, swept back; stubble. Tonight he is soaked, his hair wet. Never use the plain grey background of these two.
[picture: his-hands] is only for Jack's hands: dark with dried blood he has not washed off, in the creases and under the nails.
[track: m2-track] is this take's voice track, the whole take from 0 s: Vera's five lines at the times given in the shot plan, over the sound of the rain. Her lips follow it exactly.

[Overall direction]
Tokyo, night, heavy rain falling the whole time; the road under the railway is wet and shining, the two vending machines glowing on the east side, the shuttered viaduct above. Vera and Jack stand an arm's length apart in the middle of the road, she on the north side, he on the south. Every camera stays on the west side of the road, so Vera is always on the left of the frame and Jack always on the right: she looks to the right of frame, he looks to the left.
Camera: long lenses and shallow focus, slow sideways moves, faces off-centre and partly hidden by a shoulder or a strand of wet hair.
Cinematic and photorealistic, in the street's own light: the white glow of the vending machines, the warm streetlights, the cold blue of the night. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep the faces, hair and clothes exactly as in the references: her dress stays soaked, her left foot in the heel and her right foot bare. All movement is at natural, real-time speed.
Lips: Vera speaks only the five lines below, at the times given; her lips form every word from its start to its end and are closed outside them. Jack never speaks: his lips stay closed in every shot.
Sound: hard rain on the road and the viaduct, the hum of the vending machines, the dull thump of her fist on his coat, her breathing, and her knees hitting the wet road. The only voice is Vera's. No music.

[Shot plan]
Shot 1 [0-6s]: A tight two-shot in profile from the side: Vera at the left facing right, Jack at the right facing left, an arm's length apart. At 0.9 s she strikes his chest once with her right fist, a dull thump; her fist stays pressed against his wet coat. From 2.55 to 4.2 s she says "You knew where she was.", her lips forming every word. A slow push in.
Shot 2 [6-10.45s]: Hard cut. Over Jack's left shoulder, his dark shoulder soft on the right of the frame; the camera drifts slowly sideways to reveal more of her face at the left of centre. From 6.65 to 9.05 s she says "Why didn't you tell me?", her lips forming every word.
Shot 3 [10.45-14.05s]: Hard cut. A tight, off-centre close-up of Vera, her face at the left edge of the frame, looking right toward him, the black of his coat soft at the right. From 11.0 to 12.5 s she says "She was waiting for me.", her lips forming every word.
Shot 4 [14.05-17.35s]: Hard cut. A low-angle close-up of Vera, the dark girders of the viaduct above her, rain falling through the vending machines' glow behind her. From 14.55 to 16.25 s she says "And I was waiting for you.", her lips forming every word; her voice breaks on the last word.
Shot 5 [17.35-21.6s]: Hard cut. The profile two-shot again, closer: Vera at the left, Jack at the right, her face close to his. From 17.85 to 19.35 s she says "And you were with her.", her lips forming every word; then her lips close and her face crumples.
Shot 6 [21.6-27s]: Hard cut. A medium wide from the side at hip height: her knees give way and she drops onto them on the wet road, the water splashing; Jack crouches down in front of her, to her right, his stained hands hovering, not quite touching her. The camera sinks slowly with her. The vending machines glow at the left. Both stay in the frame.
```

## Take M3: on their knees, the train above, `nw_song_b28` to `nw_song_b33` (31 s, no words)

References: as M1. No track.

```text
[Overview]
A cinematic, wordless night scene in heavy rain, filmed in the manner of In the Mood for Love: on the empty road under the railway, Vera, on her knees, clings to Jack's coat, pushes him away and covers her face, while a train passes overhead. Six shots, hard cuts.

[Reference assets]
[picture: meet-east-empty] is the meeting place from across the road, looking at the railway: the steel viaduct above, the pale roll-up shutters beneath it, the two lit cream vending machines and a green shutter on the left, dark striped awnings on the right, the wet road shining in front. Use it for the place, its light and its colours.
[picture: road-south-empty] is the same road from high up at its north end, looking south: the viaduct's arches and vending machines on the left, old buildings with striped shop awnings and warm streetlights on the right.
[picture: machines-wait] is the same road at ground level beside the two vending machines.
[picture: dress-wet-sheet] is Vera tonight: a close-up of her face, then full length from the front, from her right side and from behind. One woman, soaked through: wet blonde hair with the fringe plastered to her forehead, the wine-red silk slip dress dark with rain and clinging, faded lipstick, the small dark bag on a thin strap on her right shoulder. She has lost one shoe: her left foot wears the dark red patent heel, her right foot is bare. Never use the sheet's plain grey background.
[picture: dress-wet-head] is a clear close-up of her soaked face.
[picture: coat-full] and [picture: coat-head] are Jack: a lean man of about fifty in a long black wool overcoat over a white open-necked shirt, black trousers and black boots; dark hair streaked with grey, swept back; stubble. Tonight he is soaked, his hair wet. Never use the plain grey background of these two.
[picture: his-hands] is only for Jack's hands: dark with dried blood he has not washed off, in the creases and under the nails.

[Overall direction]
Tokyo, night, heavy rain falling the whole time; the road under the railway is wet and shining. Vera kneels on the road in the middle of it, both knees down, near the two glowing vending machines on the east side; Jack crouches facing her, a step to her south. Every camera stays on the west side of the road, so Vera is always on the left of the frame and Jack always on the right. Both of them are in every shot that shows the place: no one leaves and no one disappears. Neither speaks: their lips stay closed except for breathing and crying.
Camera: long lenses and shallow focus, slow drifts, the two of them small in the wide shots and partly hidden by the foreground in the close ones.
Cinematic and photorealistic, in the street's own light: the white glow of the vending machines, the warm streetlights, the cold blue of the night. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep the faces, hair and clothes exactly as in the references: her dress stays soaked, her left foot in the heel and her right foot bare. All movement is at natural, real-time speed.
Sound: hard rain on the road and the viaduct, her sobbing breath, the hum of the vending machines, and in shot 6 a train thundering over the viaduct. No music, no voices.

[Shot plan]
Shot 1 [0-5s]: Close, at kneeling height from the side: her hands grab the front of his wet coat, the black wool bunched in her fists, knuckles white; she pulls herself against him and presses her forehead to his chest; his dark, blood-stained hands come to rest on her back. Shallow focus, a slow drift.
Shot 2 [5-10s]: Hard cut. A medium two-shot in profile at kneeling height: Vera at the left, Jack at the right. She lifts her head and looks at the coat in her fists, as if she has only now understood whose it is, then shoves him away with both hands; he rocks back onto one hand on the wet road and stays there, crouched, a metre from her. The camera holds still.
Shot 3 [10-15s]: Hard cut. The extreme wide from across the road under a shop's striped awning, its dripping edge a curtain of water across the top of the frame: two small figures on the huge, empty, shining road, Vera kneeling at the left near the glowing vending machines and Jack crouched a metre to her right, the shutters and the viaduct above them. Both stay in the frame for the whole shot. The camera holds still.
Shot 4 [15-20s]: Hard cut. Low over a black puddle on the road: in the water, upside down, the reflection of both of them, Vera kneeling and Jack crouched beside her, and the vending machines' glow; rain rings break the reflection. For a second the street in the water is different: the rain stops falling into it, the water goes still and the reflection is perfectly clear, both of them in it; then the rain comes back and breaks it again. Their real figures stay soft at the top of the frame.
Shot 5 [20-25s]: Hard cut. An off-centre close-up of Vera covering her face with both hands, her shoulders shaking, rain on her hair and arms; Jack's dark wet shoulder soft in the right foreground, crouched beside her, still. A slow push in.
Shot 6 [25-31s]: Hard cut. A low wide from the west kerb, looking up at the viaduct: the two small figures on the road in the lower part of the frame, Vera kneeling at the left and Jack crouched at the right; a lit train passes along the viaduct overhead from left to right, its windows strobing light over them and over the wet road; then it is gone and there is only the rain. The camera holds still.
```

## Take MA: the empty places, `nw_song_b36` and `nw_song_b37` (11 s)

References: the boards `vera_run_takes/75-03-the-hive-shut--79-the-hive-shut-v1.jpg` and
`vera_run_new/75-04-the-machines-wait.jpg` (both empty: boards, not video stills).

```text
[Overview]
Two cinematic, still night shots of empty places in Tokyo in heavy rain, after everyone has gone: the shut Hive, then the two vending machines under the railway. One hard cut.

[Reference assets]
[picture: hive-shut] is the street of the Hive at night: the noodle shop with its shutter down, closed shopfronts, laundry hanging under an awning, a single lamp over a shutter. Shot 1.
[picture: machines-wait] is the two vending machines under the railway, the empty wet road, the shutters, the striped awning across the road. Shot 2.

[Overall direction]
Tokyo, night, heavy rain falling the whole time. No people anywhere: both places are empty. Cinematic and photorealistic, in each place's own light. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep both places exactly as in the references. All movement is at natural, real-time speed.
Sound: hard rain, water dripping from the awnings, the hum of the vending machines. No music, no voices.

[Shot plan]
Shot 1 [0-5s]: The Hive's street, the noodle shop's shutter down: rain falling hard through the lamp's light, the laundry under the awning stirring and dripping, water running down the shutters. A very slow push in.
Shot 2 [5-11s]: Hard cut. The two vending machines under the railway, glowing on the empty wet road, rain falling through their light, the striped awning across the road dripping. The camera holds still.
```

## Take MH: the way home, `nw_song_b40` to `nw_song_b42` (16 s)

References: `sets/vera-apartment-night/walkway-empty.jpg` and `door-from-genkan-empty.jpg` (b40's and b41's boards with
Vera taken out), `sets/vera-apartment-night/wide.jpg`, Vera soaked (sheet + face). b41: she faces in, entering (the
user: "entering flat"; the board had her back to us).

```text
[Overview]
A cinematic, quiet night sequence in heavy rain, filmed in the manner of In the Mood for Love: Vera, soaked and missing one shoe, comes home along the open walkway of her old apartment block, enters her dark flat and sits down on the floor. Three shots, hard cuts; no words.

[Reference assets]
[picture: walkway-empty] is the open-air walkway on the third floor of her block: doors on the left, a rusted railing on the right, the railway beyond, the wet floor reflecting the lamps. Shot 1.
[picture: door-empty] is inside her dark flat at the front door: the door open onto the lit, rainy walkway, and the white umbrella stand just inside on the left, empty. Shot 2.
[picture: room-night] is her dark room: the sofa-bed on the left, the window streaked with rain, a small table. Shot 3.
[picture: dress-wet-sheet] is Vera tonight: a close-up of her face, then full length from the front, from her right side and from behind. One woman, soaked through, the small dark bag on her right shoulder; her left foot wears the dark red patent heel and her right foot is bare. Never use the sheet's plain grey background.
[picture: dress-wet-head] is a clear close-up of her soaked face.

[Overall direction]
Tokyo, night, heavy rain. Her flat's door is on the left of the walkway. She is alone; no one else appears. She does not speak. Her dress stays soaked, her left foot in the heel and her right foot bare, the bag on her right shoulder.
Camera: still or very slow, framed along the walkway and through the doorway.
Cinematic and photorealistic, in the place's own light: the walkway lamps, then the dark flat lit only by the doorway and the rain-streaked window. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions.
Keep the faces, hair and clothes exactly as in the references. All movement is at natural, real-time speed.
Sound: hard rain on the walkway roof and the railing, a train passing below, her uneven steps (one heel, one bare foot), the door, then the quiet of the room with the rain on the window. No music, no voices.

[Shot plan]
Shot 1 [0-5s]: From low at the near end of the walkway: Vera walks away from us along it in the rain, slowly, limping, toward her door; the lamps above, the railing on the right, a train's lit windows sliding past below. She stops at her door on the left.
Shot 2 [5-10s]: Hard cut. From inside her dark flat, low by the entry: the front door swings open; Vera stands in the doorway facing in, toward us, backlit by the walkway lamp, the rain behind her, and steps inside onto the dark floor. The white umbrella stand, empty, stands sharp in the foreground on the left; she is soft.
Shot 3 [10-16s]: Hard cut. Inside the dark room, a still wide from the entry: Vera sits on the floor with her back against the sofa-bed, her legs out in front of her, her left foot still in the red heel and her right foot bare; the window behind her is streaked with rain, and its cold light and the shadows of the running water fall on her and on the wall. She stares at nothing. A very slow push in.
```
