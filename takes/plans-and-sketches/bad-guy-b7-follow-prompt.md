# Bad Guy song, nw_song_b7: Vera breaks into a run (planned, not generated)

> **Superseded the same day by one 45 s take of the whole run, b6 to b14** (the user, 21 Dec 2026: "maybe a 45second
> vid because more consitant"): `bad-guy-run45-prompt.md` and `bad-guy-run45-sheet.jpg`. This shot is that take's
> shot 2. This 6 s plan is kept as the first step. Its draft prompt below gave the phone to the wrong hand (her right):
> b6 and b8 show it in her **left** hand.

The user's idea, 21 Dec 2026: "Low-angle handheld follow shot behind Vera trying to break into a run in stiletto heels
down a wet sidewalk, heels slipping slightly on each strike, tring to balance, soft background motion blur, 35mm film
look. maybe somethig like this would be better for vera? just a thought", and "just so we can make some of the other
shots a tiny bit more cinematic".

- **The shot:** `nw_song_b7` ("and starts to run."), scene `nw_song_bad-guy_08`, 5.0 s at 55:27.8 on the Festival Cut's
  clock. It plays `festival/she-runs.mp4` now: a side-on shot of her running across the street, made with an older
  model. Before it, b6 is the still of her bursting out of the hotel (`/film/img/s73/69-vera-runs.jpg`); after it, b8 is
  the phone still lit in her fist (`/film/img/s73/547-the-call-still-lit.jpg`).
- **Sheet:** `bad-guy-b7-follow-sheet.jpg` (sent to the user on 21 Dec 2026, waiting for their word and for credits).
- **Where she runs (the 3D world map):** `scripts/festival/greybox/run.js`, mounted in `world.js`. She comes out of
  the old station hotel's street door (`D_STREET`, north side of Station Avenue), turns EAST and runs along the north
  sidewalk toward the elevated railway at the far end of the street (the viaduct, a lit commuter train crossing).
  The hotel canopy and warm amber stone shopfronts are on her LEFT (north); cool teal office windows are across the road
  on her RIGHT (south). The follow camera is the new shot `s73-follow` (camera `F1`: 0.46 m up, a few metres behind her,
  looking east), rendered as `takes/greybox-guides/run-follow-b7.jpg`.

## The take (when the user says go)

- **Node:** `happy-wan`, `{"resolution":"720p","aspect_ratio":"16:9","duration_secs":6,"generate_audio":true}`.
  No voice track: nobody speaks, and the film plays the song over the shot. 6 s gives half a second spare at each end
  (the take decides the shot's length). About 3,640 credits (606 a second); price it with `estimate_only` first.
- **References (route 1, the run's own boards), wired to `reference_images`:**
  - `@Image1` `/film/img/s73/69-vera-runs.jpg`: Vera as she comes out of the hotel: face, wet hair, wine-red slip
    dress, small black bag, phone in her hand.
  - `@Image2` `/film/img/vera_run_new/73-05-toward-the-tracks.jpg`: the street she runs down, looking east to the
    glowing railway.
  - `@Image3` `/film/img/vera_run_new/73-07-heels-on-wet-pavement.jpg`: her red stiletto heels on the wet pavement.
  - There is no route 2 yet: no empty Station Avenue picture, and no cast picture of Vera in the wine-red dress
    (`public/film/img/cast/nw_vera/` has only her coat).
- **Prompt (draft):**

> @Image1 is Vera: keep her face, her wet blonde hair, the wine-red silk slip dress, the small black shoulder bag and the
> phone in her right hand exactly as in the picture. @Image2 is the street she runs down: a wide avenue at night, looking
> east, with an elevated railway glowing across the far end of the street. @Image3 shows her shoes: red stiletto heels
> on the wet pavement.
>
> The place: night in Tokyo, heavy rain. Vera has just come out of an old station hotel on the north side of the avenue
> and runs EAST along the wet sidewalk toward the elevated railway at the far end of the street, where a lit commuter
> train crosses the bridge. The hotel's amber canopy and warm stone shopfronts are on her LEFT; cool teal office
> windows are across the road on her RIGHT. No one else is on the street.
>
> Shot 1 [0–6 s]: Low-angle handheld follow shot from behind Vera: the camera is close to the wet pavement and moves
> with her, a few steps behind. She tries to break into a run in her stiletto heels: a heel slips slightly on each
> strike, she wobbles and throws out her free arm to keep her balance, then runs on, faster, badly, not elegantly,
> away from the camera toward the glowing railway. Puddles splash under her heels. Soft background motion blur from
> the handheld movement; the focus stays on her. We stay behind her: her face is not seen. All movement is at natural,
> real-time speed.
>
> Rain is falling hard; the street is wet and shining, every light reflected in it.
>
> Sound: heavy rain, her heels clacking and skidding on the wet stone, her quick breathing, a train in the distance.
> No music, no voices.

- **Open question for the user:** their prompt ends with "35mm film look". That would put grain and a film colour into
  this clip, while the Festival Cut no longer adds grain or a grade anywhere (21 Dec 2026). Add it only if they say so.
- **After the take:** look at it (contact sheet), send the raw take, then install it on `nw_song_b7` with
  `install_motion_clip.py` (it trims the take to its moving part and sets the shot's length). Keep the old
  `she-runs.mp4` in `takes/` if it leaves the film.
