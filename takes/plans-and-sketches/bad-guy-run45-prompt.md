# Bad Guy song, b6 to b14: Vera's run as ONE 45 s HappyWan take (timed out; now take A, 40 s, and take B after)

The user, 21 Dec 2026, on Vera's run:
- the idea: "Low-angle handheld follow shot behind Vera trying to break into a run in stiletto heels down a wet sidewalk,
  heels slipping slightly on each strike, tring to balance, soft background motion blur, 35mm film look. maybe
  somethig like this would be better for vera? just a thought", and "just so we can make some of the other shots a
  tiny bit more cinematic";
- how to prompt: "only use the skills prompting and use with elevenlabs";
- the camera: "use some creativity with it you make the camera choices";
- the length: "maybe a 45second vid because more consitant".

So the run's nine five-second beats, b6 to b14, are one take: Vera, the dress, the street and the light stay the same
across all of them. Shot 2 is the user's own follow shot (first planned alone: `bad-guy-b7-follow-prompt.md`).

## Status (21 Dec 2026)

- **Take 1 generated on the boards (Route 1).** The flow is "Nobody's Witness: Vera's run b6-b14 (HappyWan 45 s)" on
  the ElevenLabs connector, flow id `cB26AsKFjJ0Yo9lHXAdc`, video node `bLnNS6L3MMKogPLUk5UX` (`happy-wan`,
  `{"resolution":"720p","aspect_ratio":"16:9","duration_secs":45,"generate_audio":true}`), the six pictures wired to
  `reference_images` and the prompt below set as its parts list (read back: the six pictures on `reference_images`,
  `start_frame` empty).
- **Price:** **27,267 credits** (about $4.96). The first try was refused for lack of credits (nothing charged); the user
  added credits ("ok credits are in") and kept the prompt and the face picture as they were ("just keep the image",
  "keep as is"). It was run once: session `5YpPS18BDufGqLAznRuM`, generation `NqI6DmmVafFk90aHFyC6`.
- **Then, with take 1 already rendering, the user asked for a character sheet first** ("actually create a character
  ref first - isnt that in the wan skill?", "use nano banana 3 if so", "use the getting ready with lipstick on and the
  room pics they are better look of her", "make her have lipstick on" "in the character sheet", "make sure cinematic is
  in the happywan prompt", "no music"). The connector can't stop a run, so take 1 finishes as it is. The sheet:
  `public/film/img/cast/nw_vera/dress-sheet.jpg` + `dress-head.jpg` (`vera-dress-sheet-prompt.md`).
- **Take 2 is built and priced, not run** (27,267 credits): node `Da1xNWto6d75Mq2TGbop` on the same flow, a copy of
  take 1 with the character sheet (`3Pvk1F29r2sQ7ue4i7az`) and its close-up (`BEHiLSpFUx6kzQiYq71B`) added to
  `reference_images` (eight pictures), and the prompt changed as in "Take 2" below. It runs only if take 1's Vera, dress
  or face doesn't hold, or the user asks for it (one take per exchange; CLAUDE.md "Credits").

- **Take 1 timed out** ("Timed out while processing", about 35 minutes in, like the earlier 45 s tries). Whether the
  failed run was charged couldn't be read (the connector's usage tool needs it reconnected).
- **The user, after the timeout: "cut to 40secs and add another after".** So:
  - **Take A, `nw_song_b6`-`nw_song_b13`, 40 s** (eight shots, hard cuts at 5-35 s): node `k6QTyeNxEPZYsmGrm6mp`, a copy
    of take 2 (character sheet and face first, "cinematic", no grain, no music) with the ninth shot (the car) taken
    out and the 3D check's three fixes (below). 24,238 credits; run once: session `kLLKVpQtqQUEtd2i3Y4n`, generation
    `hT8t3SL15i8pLlub57Hi`. Its prompt as sent is under "Take A" at the end.
  - **Take B, `nw_song_b14`-`nw_song_b18`, 25 s** (the car, the vending machine, the crossing chime, on red, the shoe
    left in the puddle): node `Je53k2yM0Zwnet8DYv4S`, 15,148 credits. Sheet `bad-guy-run-take-b-sheet.jpg`, prompt
    `bad-guy-run-take-b-prompt.md`. **Landed** (25.04 s, cuts exactly at 5, 10, 15 and 20 s;
    `takes/happywan-run/run-takeB-b14-b18-25s.mp4`). Good: the car splashing past, the red signal, the crossing on
    red. Wrong: shot 2 (b15) shows two Veras at once (6.5 s) in a long-sleeved wine-red coat, copied from the
    vending-machine board's billowing wrap; in shot 5 (b18) the right shoe comes off, then the left vanishes too, so
    she is barefoot on both feet from 22.1 s.
- **Take A timed out too** (40 s; "Timed out while processing" after about 35 minutes). I proposed two halves of 20 s
  or less; **the user: "no do at least 35 sec each do one first then use extend".** So:
  - **A1, `nw_song_b6`-`nw_song_b12`, 35 s** (seven shots, hard cuts at 5-30 s): node `4un6uT5SHuUgMWwfA4ic`, a copy of
    take A with b13's picture unwired and shot 8 (the shutters) taken out; shot 7 (the lamp post) now holds her face in
    the lamp's light for a moment before she pushes off, so the extension's source has her face in it. 21,208
    credits; run once: session `5CaWYT4LrrzKMjAAlGDl`, generation `1kiUVIdnzh6lVic6IS94`. **Landed** in 22 minutes
    (35.04 s, 1280×720: the first 35 s HappyWan take to finish), cuts at 4.79, 9.83, 14.83, 19.83, 24.75 and 29.71 s
    (each 0.2-0.3 s early). Everything held: her face and lipstick, the dress, the bag at her right hip, the phone in
    her left hand with ISHIDA on the screen (shot 3), the rain, the railway across the far end (shots 2 and 4), and she
    runs left to right in the feet shot. In shot 7 the camera swings in fast as she grabs the lamp post (31.4 s): a
    move, not a cut. Her shoes are red patent mid-heels with pointed toes, not the prompt's "stiletto heels": that is
    what the heels board (b11) and the character sheet show, so the take followed the pictures. **Installed** over
    b6-b12 on the take's own cuts (`--frames 115,121,120,120,118,119,128`; without it the installer kept the 5 s grid,
    since the take is long enough, and every piece would have ended on a few frames of the next shot): pieces
    `bad-guy-run-a1-1` to `-7`, each checked frame by frame against the take.
  - **A2, `nw_song_b13`-`nw_song_b19`, 35 s more, by HappyWan Extend** (`happy-wan-extend-video`): A1's last seconds
    as the source (billed too), then b13 the shutters, b14 the car, b15 the vending machine, b16 the chime, b17 on red,
    b18 the right shoe stays, b19 the empty road beneath the railway. It remakes take B's span in one chain with A1,
    so the whole run (b6-b19, 70 s) comes from one take and its continuation; take B stays as the other version of
    b14-b18. Extend takes no pictures, so every place and prop is in words: "the slip dress, bare shoulders and arms,
    no coat"; "only the right shoe comes off". Source: A1 from 32.5 s to its end (2.54 s: her face at the lamp post,
    pushing off, running past the lens), `takes/happywan-run/run-takeA1-tail-2.5s.mp4`, attached from its raw GitHub
    URL as node `9yQDkbc6Ge1OFVVhnOqS` and wired to `reference_videos`. Node `Hi5lEIYzXG6yUXLJxszB`
    (`{"resolution":"720p","duration_secs":35,"generate_audio":true}`; the node adds `aspect_ratio: auto`), the prompt
    below ("Take A2"). **22,753 credits** ((2.54 + 35) s × about 606); run once: session `swvTUSlVvUnEACqQuh38`,
    generation `0bwHdLr0TAvbD01HJVx2`.
- **The user asked "did you review the 3d world?" ("i just meant review the rooms to the images").** Before take 1 I had
  used the run set's route, sides and directions and its own picture audit (`run-audit.jpg`, 20 Dec), and rendered
  one camera (F1). Now every board of both takes is checked beside the same camera in the set
  (`takes/greybox-guides/run-take-a-check.jpg`, `run-take-b-check.jpg`; `run.js` shots 9-22). The set agrees with the
  boards on the hotel door (north side, on the left looking east), the avenue (awnings left, teal offices right, the
  railway across the far end), the lamp posts at the kerb (on her right), the shutters where she stops (with the
  railway at the right of frame) and the crossing with its red signal. Where the pictures disagree among themselves:
  - b6's board has the railway running ALONG the right side of the street; b9, b13, b14 and the set have it crossing
    the far end. Take A follows the set and says so: it takes only the door and the sidewalk from b6.
  - b13: the railway is at the right of frame only if the camera looks along the sidewalk (east-north-east), not
    straight at the wall; take A's shot 8 now says "looking along the sidewalk toward the railway".
  - b12: the lamp post she grabs is at the kerb edge (the set's lamps stand there, on her right as she runs east).
  - b14's old clip runs away from the railway and is barefoot too early (the set's audit had it as DRIFT); take B runs
    east with both shoes on. b15's board (the railway road, wrong way) and b18's (a black shoe) aren't sent; take B
    sends `73-11-the-vending-machine.jpg` and `73-15-the-shoe-stays-behind.jpg` instead.
  - The sheet's "board" words for these song shots also carry narrator lines with no picture of their own ("Her
    mother", "The dentist, a finger to his lips", "A passage through the inside of someone's wardrobe"): the Director's
    Export folds them into the shot. No take uses them.

## The shots (the sheet: `bad-guy-run45-sheet.jpg`)

| Shot | Take time | Beat | Board's words | Camera (my choices, as the user asked) |
|---|---|---|---|---|
| 1 | 0–5 s | nw_song_b6 | Vera comes out of the hotel into the rain, | Low on the sidewalk beside the hotel, looking east along its front, slow push-in: the brass door swings open, she bursts out, stops at the canopy's edge, stares at the railway, sets off away from us |
| 2 | 5–10 s | nw_song_b7 | and starts to run. | The user's shot: low-angle handheld follow from behind, heels slipping on each strike, right arm out for balance, the shopfronts sliding past in soft motion blur |
| 3 | 10–15 s | nw_song_b8 | The call is still lit in her fist: ISHIDA. | Handheld close at chest height leading her (the camera backing away): the phone in her left fist, ISHIDA lit, rain on the glass, her face just out of frame |
| 4 | 15–20 s | nw_song_b9 | The railway glows at the end of the street. She runs at it. | High and wide from behind over the avenue, slowly sinking as it drifts forward: she is small in the shining road, the lit train crossing the bridge |
| 5 | 20–25 s | nw_song_b10 | Rain plasters her hair to her face. | Handheld close-up leading her, slightly below her eyeline: hair plastered, rain streaming, mouth open, eyes past the lens |
| 6 | 25–30 s | nw_song_b11 | Not elegantly. Badly. In heels, in the red dress. | Ground-level tracking beside her feet from the road side, left to right: stilettos in the puddles, an ankle wobbling, a heel skidding an inch |
| 7 | 30–35 s | nw_song_b12 | She keeps going, slipping, stumbling. | Low from the kerb ahead of her: she runs at the camera, skids on a drain cover, catches a lamp post with her right hand, runs close past and out right |
| 8 | 35–40 s | nw_song_b13 | Stopping for half a second because she can't breathe. | Still, low, from the road side, slow push-in: she stops by the shutters, bent, right hand on her chest, gasping, then runs on out right |
| 9 | 40–45 s | nw_song_b14 | A car passes, its tyres hissing. | Low from the kerb at road level, looking east: a dark saloon car splashes past the lens in the near lane (Japan drives on the left), its tail lights pulling away ahead of her |

- **Why these cameras:** the run keeps changing distance so the montage breathes: close and physical (2, 3, 5, 6), then
  wide and small (4: one woman in an empty city), then still (8: the run stops with her breath), and it ends on the
  car leaving her behind. Seen side-on she always runs left to right; the camera stays on the road side of her.
- **The 3D world map** (`scripts/festival/greybox/run.js`, blocking stages 1 and 2) gave the geography: the hotel door
  on the north side of Station Avenue, the run EAST to the viaduct, out into the road by b9, back to the north
  sidewalk at the shutters (b13), the eastbound sedan in the north lane (b14). Its grey cards are on the sheet; none is
  sent.
- **"35mm film look":** read as the lens feel (a natural, slightly wide lens, shallow focus in the close shots). No film
  grain and no film colour, since grain left the Festival Cut the same day ("Remove grain too").

## References (Route 1: six of the nine boards, in this order)

1. `public/film/img/s73/69-vera-runs.jpg` (b6): Vera from the front at the hotel door; the door and steps.
2. `public/film/img/vera_run_new/73-05-toward-the-tracks.jpg` (b9): Vera from behind (the rear view a follow shot needs,
   as the skill advises); the avenue and the railway.
3. `public/film/img/vera_run_new/73-06-her-face.jpg` (b10): her face, close (a clear face picture for the close-ups).
4. `public/film/img/s73/547-the-call-still-lit.jpg` (b8): the phone in her **left** hand, the ISHIDA call screen.
5. `public/film/img/vera_run_new/73-07-heels-on-wet-pavement.jpg` (b11): the dark red patent stilettos.
6. `public/film/img/vera_run_new/73-09-she-cannot-breathe.jpg` (b13): the shutters, the brick wall, her pose.

Not sent: b7 (the old side-on clip), b12 (a frame from an older take) and b14 (the old car clip): those shots are
written in words. Attached from `raw.githubusercontent.com/sigooding/scarlet-keyframe/df4965b0aa2a6fd422a30125aa37259224f426d6/...`.
There is no Route 2 yet (no empty Station Avenue pictures, no cast picture of Vera in the dress).

## Prompt (as set on the node)

Written with the `happywan-pe-en` skill's four parts. Each `[picture N]` is an `image_reference` part naming that
picture's node.

```text
[Overview]
A night-time chase montage from a feature film: nine shots of five seconds each, with a hard cut at 5, 10, 15, 20, 25,
30, 35 and 40 seconds. Vera bursts out of an old station hotel into heavy rain and runs, desperate and unsteady in
stiletto heels and a wine-red slip dress, down a wide Tokyo avenue toward an elevated railway glowing at the far end. It
ends with her running on alone as a car's red tail lights pull away ahead of her.

[Reference assets]
These three pictures show the same woman, Vera: [picture 1] from the front, as she comes out of the hotel door;
[picture 2] from behind, running down the avenue toward the railway; and [picture 3] a close-up of her face. Use them for
her face, her wet shoulder-length blonde hair, the wine-red slip dress and the small black bag on a thin strap at her
right hip, the same in every shot. The first of them also supplies the hotel's brass-framed glass door, its two stone
steps and the wet sidewalk outside it (shot 1). The second also supplies the avenue: wide and wet, shopfronts with
awnings and warm lamps along the left-hand sidewalk, offices with teal-lit windows across the road on the right, and the
elevated railway across the far end with a lit commuter train on it and a red signal beside it.
[picture 4] is her phone, in her left hand: an incoming call from ISHIDA, the screen lit, exactly as in this picture
(shot 3).
[picture 5] is her dark red patent stiletto heels and the way they splash on the wet stone (shots 2, 6 and 7).
[picture 6] is the stretch of sidewalk where she stops for breath, closed metal shutters and a dark brick wall with the
lit railway station glowing beyond, and her pose there: bent forward, her right hand pressed to her chest (shot 8).

[Overall direction]
Tokyo, night, heavy rain. The hotel is on the north side of the avenue. She comes out of it and runs east the whole
time, toward the elevated railway that crosses the far end of the avenue. Whenever she is seen from the side, the camera
is on the road side of her and she runs from the left of frame to the right. Rain is falling hard in every shot; the
road and the sidewalks are wet and shining, every light reflected in them, with puddles along the kerbs. Vera is alone:
no one else is on the street. The only other things that move are the lit train on the bridge and one car in shot 9.
She does not speak. The phone stays in her left hand in every shot. Keep her face, hair, dress, bag, phone and shoes
exactly as in the references, the same in every shot. Realistic, in the street's own light: warm amber from the lamps
and shopfronts, cool teal from the offices, the red signal by the bridge. A natural, slightly wide lens; shallow focus
in the close shots, the background soft. Clean image: no film grain and no added colour grade. No subtitles or
captions; the only words on screen are on her phone in shot 3. All movement is at natural, real-time speed, never slow
motion and never sped up: she runs as fast as she can in heels, which is not fast.
Sound: the hiss of hard rain on the street throughout, her heels on the wet stone, her ragged breathing, the train on
the bridge far ahead, and in shot 9 the car's tyres hissing through the water. No music, no voices.

[Shot plan]
Shot 1 [0-5 s]: A low shot on the sidewalk beside the hotel, looking east along its front, the camera slowly pushing
in. The brass-framed glass door on the left swings open and Vera bursts out into the rain, the lit phone in her left
hand. She comes down the two wet stone steps and stops for a heartbeat at the edge of the amber canopy, the rain hitting
her bare shoulders, and stares down the avenue at the railway glowing in the distance. Then she sets off toward it, away
from the camera.

Shot 2 [5-10 s]: Hard cut. A low-angle handheld follow shot from behind Vera: the camera is just above the wet pavement,
a few steps behind her on the sidewalk, looking east down the avenue toward the railway, the shopfronts down the left
side of the frame. She tries to break into a run in her stiletto heels: short, quick strides. On each strike a heel
slips slightly on the wet stone; she wobbles, throws her right arm out to keep her balance, catches herself and keeps
going. The handheld camera shakes lightly in time with the operator's running steps. The focus stays on her, and the
lamps and shopfronts slide past on the left in a soft motion blur. Her face is not seen.

Shot 3 [10-15 s]: Hard cut. A handheld close shot at chest height, just ahead of her, the camera moving backward as she
runs toward it. Her left fist, at the right of frame, clutches the phone against her chest, its screen facing us and
still lit with the call from ISHIDA, rain beading on the glass. Her collarbone and the wet strap of her dress are at the
left of frame; her face is just out of frame above. The phone bobs with every stride; the lit street behind her is
blurred into soft circles of light.

Shot 4 [15-20 s]: Hard cut. A high, wide shot from behind, the camera above the middle of the avenue, slowly sinking as
it drifts forward. Vera is small in the middle of the shining road, running away from us toward the elevated railway at
the far end, where the lit commuter train slides across the bridge beside the red signal. Shopfronts with awnings on the
left, teal-lit offices on the right, the wet road reflecting every light.

Shot 5 [20-25 s]: Hard cut. A handheld close-up from the front, the camera running backward just ahead of her and
slightly below her eyeline. Her face fills the frame: wet hair plastered across her forehead and cheek, rain streaming
down her face, her mouth open as she gasps for breath, her eyes fixed just past the lens on the railway ahead. The
street lights behind her smear into soft blurred circles. She does not speak.

Shot 6 [25-30 s]: Hard cut. A ground-level tracking shot from the road side, the lens skimming just above the wet stone,
moving with her feet as she runs from the left of frame to the right. Her dark red stilettos strike the puddles and
water splashes up; an ankle wobbles and a heel skids an inch before she pushes on. The hem of the wine-red dress swings
at the top of the frame.

Shot 7 [30-35 s]: Hard cut. A low shot from the kerb ahead of her, looking back along the sidewalk as she runs toward the
camera. A heel skids on a wet drain cover and she stumbles, her knee nearly giving way. She grabs a lamp post with her
right hand, pushes off it and keeps going, running close past the camera and out of the right of frame.

Shot 8 [35-40 s]: Hard cut. A still medium shot from the road side, low, facing the sidewalk, the camera slowly pushing
in. Vera staggers to a stop by a row of closed metal shutters and a dark brick wall and bends forward, her right hand
pressed to her chest, gasping, the rain pouring over her back and shoulders, the lit railway station glowing in the
distance at the right of frame. After a long second she straightens and runs on, out of the right of frame.

Shot 9 [40-45 s]: Hard cut. A low shot from the kerb at road level, looking east along the avenue toward the railway.
Vera runs away from us along the sidewalk on the left. A dark saloon car comes from behind the camera and splashes past
in the near lane on the right of frame, close to the lens, its tyres hissing through the water and throwing up spray,
its red tail lights glowing as it drives on ahead of her toward the railway. She keeps running, small and alone, as the
tail lights pull away.
```

## Take 2 (node `Da1xNWto6d75Mq2TGbop`, built and priced, not run): what changes from take 1

- **References (eight):** the six boards above, plus `cast/nw_vera/dress-sheet.jpg` (the flow's generated node
  `3Pvk1F29r2sQ7ue4i7az`) and `cast/nw_vera/dress-head.jpg` (`BEHiLSpFUx6kzQiYq71B`, attached from commit `2f03f40`).
- **`[Overview]`** starts "A cinematic night-time chase montage from a feature film" and calls the dress "a wine-red silk
  slip dress".
- **`[Reference assets]`** starts with the sheet: "[sheet] is Vera, a character sheet: on the left a close-up of her
  face, then the same woman full length from the front, from her right side and from behind. All four show one woman.
  [head] is a clear close-up of the same woman's face. Use these two for who she is in every shot: her face, her deep
  wine-red lipstick, her blonde shoulder-length hair with its fringe, the wine-red silk slip dress with its draped cowl
  neckline, and the small dark bag on a thin strap over her right shoulder, resting at her right hip. Never use their
  plain grey studio background." The three Vera boards follow as "the same woman in this scene, in the rain … Use them
  for how the rain soaks her hair, skin and dress, and for the places"; the phone, heels and shutters pictures as before.
- **`[Overall direction]`:** "Keep her face, her lipstick, her hair, the dress, the bag, the phone and the shoes exactly
  as in the references, the same in every shot. Cinematic and photorealistic, in the street's own light … The full 16:9
  frame, no letterbox bars. No added colour grade." The sound line still ends "No music, no voices." (the user: "no
  music"). It says nothing about grain (the user, 21 Dec 2026: "in future don't prompt no film grain. i removed from
  film because the videos have it"); take 1's prompt above still has "Clean image: no film grain".
- **Shot 5** adds "her wine-red lipstick" to the close-up. The other shots are unchanged.

## After the take

1. Look at it: `scripts/festival/fit-to-take/cuts.py <take> 5 10 15 20 25 30 35 40` (where the cuts landed) and a
   contact sheet of each shot (face, dress, the phone's hand and its ISHIDA screen, the heels, no second person, rain in
   every shot). Send the raw take to the user.
2. Install it over the nine beats: `python3 .claude/skills/kling-video/scripts/install_run_clip.py <take>
   vera-run-b6-b14 nw_song_b6 nw_song_b7 nw_song_b8 nw_song_b9 nw_song_b10 nw_song_b11 nw_song_b12 nw_song_b13
   nw_song_b14 --any` (the take's cuts decide the beats' lengths). A shot that comes out wrong (the phone's name
   garbled, a second face) keeps its still instead, or goes to HappyWan Edit first.
3. The old clips it replaces, `festival/she-runs.mp4` (b7) and `festival/car-passes.mp4` (b14), go to `takes/` with a
   line in `takes/README.md`.
4. `npm run build:festival-cut`, `npx vite-node scripts/festival/pin-clip-shots.ts`,
   `npx vite-node scripts/festival/audit-video-fit.ts`, `npx vite-node scripts/festival/video-map.ts`, `npx vitest run`.
5. Next: the rest of the run, b15 to b18 (the vending machine, the crossing chimes, on red, the lost heel; 20 s), could
   be HappyWan Extend from this take, so it starts from where this one ends (the user: "we'll try using happy wan
   extend in future may improve outcomes").

## Take A (node `k6QTyeNxEPZYsmGrm6mp`, 40 s, `nw_song_b6`-`nw_song_b13`): the prompt as sent

Eight references on `reference_images`, in this order: the character sheet, its face close-up, and the boards of b6, b9, b10, b8, b11 and b13. Each `[picture: …]` below is an `image_reference` part.

```text
[Overview]
A cinematic night-time chase montage from a feature film: eight shots of five seconds each, with a hard cut at 5, 10, 15, 20, 25, 30 and 35 seconds. Vera bursts out of an old station hotel into heavy rain and runs, desperate and unsteady in stiletto heels and a wine-red silk slip dress, down a wide Tokyo avenue toward an elevated railway glowing at the far end. It ends as she straightens up from a breathless stop by the shutters and runs on toward the railway.

[Reference assets]
[picture: character sheet `cast/nw_vera/dress-sheet.jpg`] is Vera, a character sheet: on the left a close-up of her face, then the same woman full length from the front, from her right side and from behind. All four show one woman. [picture: face close-up `cast/nw_vera/dress-head.jpg`] is a clear close-up of the same woman's face. Use these two for who she is in every shot: her face, her deep wine-red lipstick, her blonde shoulder-length hair with its fringe, the wine-red silk slip dress with its draped cowl neckline, and the small dark bag on a thin strap over her right shoulder, resting at her right hip. Never use their plain grey studio background.
These three pictures show the same woman in this scene, in the rain: [picture: b6 board `s73/69-vera-runs.jpg`] from the front, as she comes out of the hotel door; [picture: b9 board `vera_run_new/73-05-toward-the-tracks.jpg`] from behind, running down the avenue toward the railway; and [picture: b10 board `vera_run_new/73-06-her-face.jpg`] her face close, soaked by the rain. Use them for how the rain soaks her hair, skin and dress, and for the places. The first also supplies the hotel's brass-framed glass door, its two stone steps and the wet sidewalk outside it (shot 1); take only the door and the sidewalk from it, because the railway is the one in the second picture. The second supplies the avenue: wide and wet, shopfronts with awnings and warm lamps along the left-hand sidewalk, offices with teal-lit windows across the road on the right, and the elevated railway crossing the far end on a steel bridge, with a lit commuter train on it and a red signal beside it.
[picture: b8 board `s73/547-the-call-still-lit.jpg`] is her phone, in her left hand: an incoming call from ISHIDA, the screen lit, exactly as in this picture (shot 3).
[picture: b11 board `vera_run_new/73-07-heels-on-wet-pavement.jpg`] is her dark red patent stiletto heels and the way they splash on the wet stone (shots 2, 6 and 7).
[picture: b13 board `vera_run_new/73-09-she-cannot-breathe.jpg`] is the stretch of sidewalk where she stops for breath, closed metal shutters and a dark brick wall with the lit railway station glowing beyond, and her pose there: bent forward, her right hand pressed to her chest (shot 8).

[Overall direction]
Tokyo, night, heavy rain. The hotel is on the north side of the avenue. She comes out of it and runs east the whole time, toward the elevated railway, which crosses the far end of the avenue on a steel bridge at right angles to the street. Whenever she is seen from the side, the camera is on the road side of her and she runs from the left of frame to the right. Rain is falling hard in every shot; the road and the sidewalks are wet and shining, every light reflected in them, with puddles along the kerbs. Vera is alone: no one else is on the street. The only other thing that moves is the lit train on the bridge. She does not speak. The phone stays in her left hand in every shot. Keep her face, her lipstick, her hair, the dress, the bag, the phone and the shoes exactly as in the references, the same in every shot. Cinematic and photorealistic, in the street's own light: warm amber from the lamps and shopfronts, cool teal from the offices, the red signal by the bridge. A natural, slightly wide lens; shallow focus in the close shots, the background soft. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions; the only words on screen are on her phone in shot 3. All movement is at natural, real-time speed, never slow motion and never sped up: she runs as fast as she can in heels, which is not fast.
Sound: the hiss of hard rain on the street throughout, her heels on the wet stone, her ragged breathing, and the train on the bridge far ahead. No music, no voices.

[Shot plan]
Shot 1 [0-5 s]: A low shot on the sidewalk beside the hotel, looking east along its front, the camera slowly pushing in. The brass-framed glass door on the left swings open and Vera bursts out into the rain, the lit phone in her left hand. She comes down the two wet stone steps and stops for a heartbeat at the edge of the amber canopy, the rain hitting her bare shoulders, and stares down the avenue at the elevated railway crossing its far end, glowing in the distance. Then she sets off toward it, away from the camera.

Shot 2 [5-10 s]: Hard cut. A low-angle handheld follow shot from behind Vera: the camera is just above the wet pavement, a few steps behind her on the sidewalk, looking east down the avenue toward the railway, the shopfronts down the left side of the frame. She tries to break into a run in her stiletto heels: short, quick strides. On each strike a heel slips slightly on the wet stone; she wobbles, throws her right arm out to keep her balance, catches herself and keeps going. The handheld camera shakes lightly in time with the operator's running steps. The focus stays on her, and the lamps and shopfronts slide past on the left in a soft motion blur. Her face is not seen.

Shot 3 [10-15 s]: Hard cut. A handheld close shot at chest height, just ahead of her, the camera moving backward as she runs toward it. Her left fist, at the right of frame, clutches the phone against her chest, its screen facing us and still lit with the call from ISHIDA, rain beading on the glass. Her collarbone and the wet strap of her dress are at the left of frame; her face is just out of frame above. The phone bobs with every stride; the lit street behind her is blurred into soft circles of light.

Shot 4 [15-20 s]: Hard cut. A high, wide shot from behind, the camera above the middle of the avenue, slowly sinking as it drifts forward. Vera is small in the middle of the shining road, running away from us toward the elevated railway at the far end, where the lit commuter train slides across the bridge beside the red signal. Shopfronts with awnings on the left, teal-lit offices on the right, the wet road reflecting every light.

Shot 5 [20-25 s]: Hard cut. A handheld close-up from the front, the camera running backward just ahead of her and slightly below her eyeline. Her face fills the frame: wet hair plastered across her forehead and cheek, rain streaming down her face, her wine-red lipstick, her mouth open as she gasps for breath, her eyes fixed just past the lens on the railway ahead. The street lights behind her smear into soft blurred circles. She does not speak.

Shot 6 [25-30 s]: Hard cut. A ground-level tracking shot from the road side, the lens skimming just above the wet stone, moving with her feet as she runs from the left of frame to the right. Her dark red stilettos strike the puddles and water splashes up; an ankle wobbles and a heel skids an inch before she pushes on. The hem of the wine-red dress swings at the top of the frame.

Shot 7 [30-35 s]: Hard cut. A low shot from the kerb ahead of her, looking back along the sidewalk as she runs toward the camera. A heel skids on a wet drain cover and she stumbles, her knee nearly giving way. She grabs a lamp post at the edge of the kerb with her right hand, pushes off it and keeps going, running close past the camera and out of the right of frame.

Shot 8 [35-40 s]: Hard cut. A still medium shot from the road side, low, looking along the sidewalk toward the railway, the camera slowly pushing in. Vera staggers to a stop by a row of closed metal shutters and a dark brick wall on the left of frame and bends forward, her right hand pressed to her chest, gasping, the rain pouring over her back and shoulders, the lit railway station glowing in the distance at the right of frame. After a long second she straightens and runs on along the sidewalk toward the railway, away from the camera.
```

## Take A1 (node `4un6uT5SHuUgMWwfA4ic`, 35 s, `nw_song_b6`-`nw_song_b12`): the prompt as sent

Seven references on `reference_images`, in this order: the character sheet, its face close-up, and the boards of b6, b9, b10, b8 and b11 (take A's eight without b13's). Each `[picture: …]` below is an `image_reference` part. What changed from take A: the eighth shot (the shutters) is gone, the overview ends at the lamp post, and shot 7 holds her face in the lamp's light for a moment before she pushes off, so the extension (A2) has her face in its source.

```text
[Overview]
A cinematic night-time chase montage from a feature film: seven shots of five seconds each, with a hard cut at 5, 10, 15, 20, 25 and 30 seconds. Vera bursts out of an old station hotel into heavy rain and runs, desperate and unsteady in stiletto heels and a wine-red silk slip dress, down a wide Tokyo avenue toward an elevated railway glowing at the far end. It ends as she stumbles, catches herself on a lamp post and runs on past the camera.

[Reference assets]
[picture: character sheet `cast/nw_vera/dress-sheet.jpg`] is Vera, a character sheet: on the left a close-up of her face, then the same woman full length from the front, from her right side and from behind. All four show one woman. [picture: face close-up `cast/nw_vera/dress-head.jpg`] is a clear close-up of the same woman's face. Use these two for who she is in every shot: her face, her deep wine-red lipstick, her blonde shoulder-length hair with its fringe, the wine-red silk slip dress with its draped cowl neckline, and the small dark bag on a thin strap over her right shoulder, resting at her right hip. Never use their plain grey studio background.
These three pictures show the same woman in this scene, in the rain: [picture: b6 board `s73/69-vera-runs.jpg`] from the front, as she comes out of the hotel door; [picture: b9 board `vera_run_new/73-05-toward-the-tracks.jpg`] from behind, running down the avenue toward the railway; and [picture: b10 board `vera_run_new/73-06-her-face.jpg`] her face close, soaked by the rain. Use them for how the rain soaks her hair, skin and dress, and for the places. The first also supplies the hotel's brass-framed glass door, its two stone steps and the wet sidewalk outside it (shot 1); take only the door and the sidewalk from it, because the railway is the one in the second picture. The second supplies the avenue: wide and wet, shopfronts with awnings and warm lamps along the left-hand sidewalk, offices with teal-lit windows across the road on the right, and the elevated railway crossing the far end on a steel bridge, with a lit commuter train on it and a red signal beside it.
[picture: b8 board `s73/547-the-call-still-lit.jpg`] is her phone, in her left hand: an incoming call from ISHIDA, the screen lit, exactly as in this picture (shot 3).
[picture: b11 board `vera_run_new/73-07-heels-on-wet-pavement.jpg`] is her dark red patent stiletto heels and the way they splash on the wet stone (shots 2, 6 and 7).

[Overall direction]
Tokyo, night, heavy rain. The hotel is on the north side of the avenue. She comes out of it and runs east the whole time, toward the elevated railway, which crosses the far end of the avenue on a steel bridge at right angles to the street. Whenever she is seen from the side, the camera is on the road side of her and she runs from the left of frame to the right. Rain is falling hard in every shot; the road and the sidewalks are wet and shining, every light reflected in them, with puddles along the kerbs. Vera is alone: no one else is on the street. The only other thing that moves is the lit train on the bridge. She does not speak. The phone stays in her left hand in every shot. Keep her face, her lipstick, her hair, the dress, the bag, the phone and the shoes exactly as in the references, the same in every shot. Cinematic and photorealistic, in the street's own light: warm amber from the lamps and shopfronts, cool teal from the offices, the red signal by the bridge. A natural, slightly wide lens; shallow focus in the close shots, the background soft. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles or captions; the only words on screen are on her phone in shot 3. All movement is at natural, real-time speed, never slow motion and never sped up: she runs as fast as she can in heels, which is not fast.
Sound: the hiss of hard rain on the street throughout, her heels on the wet stone, her ragged breathing, and the train on the bridge far ahead. No music, no voices.

[Shot plan]
Shot 1 [0-5 s]: A low shot on the sidewalk beside the hotel, looking east along its front, the camera slowly pushing in. The brass-framed glass door on the left swings open and Vera bursts out into the rain, the lit phone in her left hand. She comes down the two wet stone steps and stops for a heartbeat at the edge of the amber canopy, the rain hitting her bare shoulders, and stares down the avenue at the elevated railway crossing its far end, glowing in the distance. Then she sets off toward it, away from the camera.

Shot 2 [5-10 s]: Hard cut. A low-angle handheld follow shot from behind Vera: the camera is just above the wet pavement, a few steps behind her on the sidewalk, looking east down the avenue toward the railway, the shopfronts down the left side of the frame. She tries to break into a run in her stiletto heels: short, quick strides. On each strike a heel slips slightly on the wet stone; she wobbles, throws her right arm out to keep her balance, catches herself and keeps going. The handheld camera shakes lightly in time with the operator's running steps. The focus stays on her, and the lamps and shopfronts slide past on the left in a soft motion blur. Her face is not seen.

Shot 3 [10-15 s]: Hard cut. A handheld close shot at chest height, just ahead of her, the camera moving backward as she runs toward it. Her left fist, at the right of frame, clutches the phone against her chest, its screen facing us and still lit with the call from ISHIDA, rain beading on the glass. Her collarbone and the wet strap of her dress are at the left of frame; her face is just out of frame above. The phone bobs with every stride; the lit street behind her is blurred into soft circles of light.

Shot 4 [15-20 s]: Hard cut. A high, wide shot from behind, the camera above the middle of the avenue, slowly sinking as it drifts forward. Vera is small in the middle of the shining road, running away from us toward the elevated railway at the far end, where the lit commuter train slides across the bridge beside the red signal. Shopfronts with awnings on the left, teal-lit offices on the right, the wet road reflecting every light.

Shot 5 [20-25 s]: Hard cut. A handheld close-up from the front, the camera running backward just ahead of her and slightly below her eyeline. Her face fills the frame: wet hair plastered across her forehead and cheek, rain streaming down her face, her wine-red lipstick, her mouth open as she gasps for breath, her eyes fixed just past the lens on the railway ahead. The street lights behind her smear into soft blurred circles. She does not speak.

Shot 6 [25-30 s]: Hard cut. A ground-level tracking shot from the road side, the lens skimming just above the wet stone, moving with her feet as she runs from the left of frame to the right. Her dark red stilettos strike the puddles and water splashes up; an ankle wobbles and a heel skids an inch before she pushes on. The hem of the wine-red dress swings at the top of the frame.

Shot 7 [30-35 s]: Hard cut. A low shot from the kerb ahead of her, looking back along the sidewalk as she runs toward the camera. A heel skids on a wet drain cover and she stumbles, her knee nearly giving way. She grabs a lamp post at the edge of the kerb with her right hand and hangs on to it for a moment, close to the camera, her face lit by the lamp above her: rain streaming down it, her mouth open, gasping, her eyes fixed past the camera on the railway ahead. Then she pushes off and keeps going, running close past the camera and out of the right of frame.
```

## Take A2 (node `Hi5lEIYzXG6yUXLJxszB`, HappyWan Extend, 35 s new, `nw_song_b13`-`nw_song_b19`): the prompt as sent

One reference on `reference_videos`: A1's last 2.54 s (`takes/happywan-run/run-takeA1-tail-2.5s.mp4`, node `9yQDkbc6Ge1OFVVhnOqS`). Each `@Video1` below is a `video_reference` part to it. Extend takes no pictures, so the places, the car, the vending machine, the crossing and the shoe are all in words. It opens with the prompt guide's words for a forward extension ("Continue the action after the end of @Video1"), and describes her shoes as A1 shows them (mid-heels, not stilettos).

```text
[Overview]
Continue the action after the end of @Video1: a cinematic night-time chase montage from a feature film, the rest of Vera's run, seven new shots of five seconds each, with a hard cut at the very start and at 5, 10, 15, 20, 25 and 30 seconds. Vera, desperate and unsteady in high heels and her wine-red silk slip dress, stops for breath by closed shutters, runs on along the wide Tokyo avenue past a lone vending machine and across the crossing under the elevated railway against a red light, loses her right shoe there, and runs on alone into the empty road beneath the railway. It ends with her small and alone far down that road.

[Reference assets]
@Video1 is the run so far, which this video continues. Pick up straight after its last frame: she has just pushed off the lamp post and run on toward the railway. Take everything about her from it and keep it exactly the same in every shot: her face, her deep wine-red lipstick, her wet blonde shoulder-length hair with its fringe, the wine-red silk slip dress with thin straps and a draped cowl neckline, her bare shoulders and arms (no coat, no jacket, no sleeves), the small dark bag on a thin strap over her right shoulder at her right hip, the phone in her left hand, and her dark red patent shoes with pointed toes and slim, medium-height heels (out of sight in it, the same as in the run so far) until the right one comes off in shot 6. Take the street from it too: the hard rain, the wet shining avenue, the warm amber street lamps and the old stone buildings with their lit windows. The elevated railway, which is out of sight in it, is described below.

[Overall direction]
Tokyo, night, heavy rain, the same avenue and the same light as in @Video1. She keeps running east along the north sidewalk toward the elevated railway, which crosses the far end of the avenue on a steel bridge at right angles to the street. At the junction under the railway she runs over the crossing against the red light, comes off it at the far corner and runs on into the road that runs beneath the railway. Whenever she is seen from the side on the avenue, the camera is on the road side of her and she runs from the left of frame to the right. Rain falls hard in every shot; the roads and sidewalks are wet and shining, every light reflected in them, with puddles along the kerbs. Vera is the only person in the whole video: one woman, never two, and nobody else on the streets. The only other things that move are one dark car in shot 2 and the lit train on the bridge. She does not speak. Cinematic and photorealistic, in the streets' own light: warm amber from the lamps and shopfronts, cool teal from the offices, the red pedestrian signal at the crossing. A natural, slightly wide lens; shallow focus in the close shots, the background soft. The full 16:9 frame, no letterbox bars. No added colour grade. No subtitles, captions or words on screen. All movement is at natural, real-time speed, never slow motion and never sped up: she runs as fast as she can in heels, which is not fast.
Sound: the hiss of hard rain on the streets throughout, her heels on the wet stone (one heel and one bare foot after shot 6), her ragged breathing, the train on the bridge, in shot 2 the car's tyres hissing through the water, and in shot 4 the crossing signal's electronic chime. No music, no voices.

[Shot plan]
Shot 1 [0-5 s]: Hard cut from the end of @Video1. A still medium shot from the road side, low, looking east along the sidewalk toward the railway, the camera slowly pushing in. On the left of frame, a row of closed metal shutters and a dark brick wall; far off at the right of frame, the elevated railway and its lit station glowing through the rain. Vera staggers to a stop by the shutters and bends forward, her right hand pressed to her chest, the phone in her left hand, gasping, the rain pouring over her back and bare shoulders. After a long second she straightens and runs on along the sidewalk toward the railway, away from the camera.

Shot 2 [5-10 s]: Hard cut. A low shot from the kerb at road level, looking east along the avenue toward the railway. Vera runs away from us along the sidewalk on the left. A dark saloon car comes from behind the camera and splashes past in the near lane on the right of frame, close to the lens, its tyres hissing through the water and throwing up spray, its red tail lights glowing as it drives on ahead of her toward the railway. She keeps running, small and alone, as the tail lights pull away.

Shot 3 [10-15 s]: Hard cut. A still shot from the road on a lone white vending machine glowing on the corner of a dark grey stone building, a dark side street beside it, rain streaming through its light. Vera runs past it once, from the left of frame to the right, close to the lens: the wine-red slip dress, her bare shoulders and arms, her wet hair flying. She is gone out of the right of frame, and nobody else appears. The vending machine glows on, alone.

Shot 4 [15-20 s]: Hard cut. A low shot at the corner of the crossing under the railway, beside the black post of the pedestrian signal: the red standing figure glows at the right of frame and the empty zebra crossing stretches over the wet road ahead, rain bouncing on the stripes. The signal's electronic chime rings out. Vera rushes past close to the camera from the left and runs out onto the crossing without slowing, away from us.

Shot 5 [20-25 s]: Hard cut. A wide shot from the corner across the junction: Vera runs over the zebra crossing against the red light, from the left of frame to the right, her heels splashing through the water on the white stripes, the red standing figure glowing on the signal at the right of frame, the steel railway bridge above with the lit train crossing it. The road is empty.

Shot 6 [25-30 s]: Hard cut. A low shot from the gutter at the far end of the crossing, looking along the kerb: the kerb and the sidewalk on the left, the last white stripes on the right. Vera comes off the stripes close to the camera, running away from us. Her right heel skids on a wet stripe and the right shoe twists off her foot; she stumbles, catches herself and runs on without looking back, the left shoe still on her left foot and her right foot bare. Only the right shoe comes off; the left one stays on. The single dark red patent shoe lies on its side in a puddle in the foreground by the kerb, rain pattering into the water around it, as she runs on into the distance.

Shot 7 [30-35 s]: Hard cut. A high, wide shot looking along the road that runs beneath the railway, the camera slowly rising: the railway's riveted steel girders and the closed shutters in its arches down the left side, two vending machines glowing at the near end, shops with striped awnings and closed shutters down the right, street lamps fading into the rain. The long road is wet, shining and empty but for Vera, small in the middle of it, running away from us, limping on one heel and one bare foot. No one else is here.
```

### What A2 gave (installed over `nw_song_b13`-`nw_song_b19`, 21 Dec 2026)

- **Render:** 35 s new from the 2.54 s tail, 22,753 credits, rendered in about 16 minutes. It opens straight on shot 1 (no part of the source is repeated), and every shot is the one asked for, in order, at the asked times: cuts at frames 122, 242, 362, 482, 602 and 722 (5.08, 10.08, 15.08, 20.08, 25.08, 30.08 s). Rain in every shot, one woman throughout.
- **16 frames a second.** Extend's output is 16 fps shown at 24: every third frame repeats the one before (frames 1, 4, 7 …), so the motion steps slightly. A fresh `happy-wan` take (A1) is true 24 fps. ffmpeg's motion interpolation made it smooth on slow moves but smeared her body where she rushes close past the lens (shot 4) and where the shoe slips off (shot 6), so A2 plays on its own frames. A better interpolator (RIFE) would need packages installed here.
- **The shoe.** Shot 6 loses the right shoe as asked: a slingback on the ground, where her shoes are pumps (the user: "shoe is ok don't worry about it"). But in shot 7 she ran on in both heels (the user: "shot after the shoe comes off she has it on again").
- **The fix, HappyWan Edit** (node `gPU0cgbrxvy3kwC8kgi5`, `happy-wan-edit-video`, 720p, sound off): source `takes/happywan-run/run-takeA2-shot7.mp4` (A2 frames 722-840) on `video`, the feet still `run-takeA2-feet-ref.jpg` (A2 frame 652: left heel on, right foot bare) on `reference_images`. 6,009 credits for 5 s: it bills the source as well as the output, about 1,212 a second. Rendered in about 5 minutes. Her right foot is bare and the left in its heel in every frame, and nothing else moved: same framing, the camera's rise, the street, the rain, nobody new; a touch brighter, which a hard cut hides. It came back 117 frames (2 short of the source, within the model's 0.2 s) and at true 24 fps. The film plays A2's frames 0-721 and then the edit (`bad-guy-run-a2-7`, b19 = 117 frames).
- **The prompt format:** the Edit refuses `video_reference` parts in its prompt (the source is on its `video` port), so the source is named in plain text as `@Video1`; the picture is an `image_reference` part. The prompt, in the guide's four parts:

```text
[Overview]
A cinematic edit of @Video1, a high, wide night shot of Vera running away down an empty, rain-soaked Tokyo road beneath an elevated railway. Change only her feet: she lost her right shoe a moment before, so she runs on with her right foot bare and her left foot still in its dark red heel.

[Reference assets]
@Video1 is the source shot to edit. Keep all of it except her right foot.
@Image1 shows her feet a moment earlier, from close behind: her left foot in its dark red patent heel, her right foot bare. Use it only to show which foot is bare and the shoe that stays on her left foot.

[Overall direction]
The change, for the whole shot: Vera's right foot is bare and her left foot still wears its dark red patent heel. With one heel and one bare foot she runs a little unevenly, a slight limp, her body dipping lower each time her bare right foot lands, while she keeps the same path and pace down the middle of the road as in @Video1. No shoe appears on her right foot at any moment.
Keep everything else exactly as in @Video1: the high camera and its slow rise, the framing and timing, the long wet road shining with reflections, the railway's riveted steel girders and arches on the left, the glowing vending machines, the shops and striped awnings on the right, the street lamps, the heavy rain falling throughout, her wine-red silk slip dress, her wet blonde hair, her bare arms and shoulders and the small dark bag, and where she is in the frame at every moment. She is the only person in the shot. All movement is at natural, real-time speed.

[Shot plan]
0-4.96 s: one continuous shot, as in @Video1 from its first frame to its last. Vera runs away from the camera down the middle of the road, small in the frame, her right foot bare and her left foot in the dark red heel, limping slightly, as the camera slowly rises.
```

### The run's sound: the takes' own, with the song over it

The user, 21 Dec 2026: "can you keep the sounds in the video as they are realistic and then just have music over top"; on the preview: "perfect".
- A1's and A2's own sound (rain, her heels and breathing, the car, the crossing chime, the train, the stumble; no music, no voices) are `public/film/sfx/festival/bad-guy-run-a1.mp3` and `-a2.mp3`, each brought to -24 LUFS with a -1 dBFS peak limit (A1 +2.2 dB, A2 +5.8 dB; A2's bed came out about 4 dB quieter than A1's). A2's is cut to the film's 839 frames.
- In `festival-cut.json`: `fc_sfx_36` (A1, on `nw_song_b6`) and `fc_sfx_37` (A2, on `nw_song_b13`), gain 0.94, so with the mixer's lanes (effects 0.85, music 0.8) they sit as in the preview, about 6 dB under the song (Bad Guy, `ac_mus_771`, unchanged at 0.81). A2's fades out over its last 0.6 s as the rain bed after the run (`ac_amb_843`, patched to start 0.6 s before `nw_song_b20` and fade in over it) comes up, so the rain isn't doubled over b19.
- Out (`removeClips`): the film's run effects `ac_sfx_585`-`589` (heels twice, the car, the crossing, the shoe splash) and the rain bed `ac_amb_842`; the festival's added heels `fc_sfx_14` is gone from `sfx`. The festival test lets an effect go only where a take's own sound (a festival effect from `/film/sfx/festival/`) plays across all of its time.
- Preview sent to the user: the 70 s of picture with this mix (scratch, not kept).
