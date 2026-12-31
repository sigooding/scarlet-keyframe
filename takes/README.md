# Raw takes

**Search this file, don't read it whole** (33,000 tokens): grep for the scene, the shot (`nw_b…`) or the folder. "Folders" below says what is where.

Every video take made for the Festival Cut that isn't wholly in the film, with the plans and sketches: 952 files, 2,034.1 MB. They're kept so none is lost (the user, Dec 2026: "don't lose any clips they still maybe useable - make sure all are saved"). The app never loads them: the film plays only what's in `public/`.

- **Kept here:** takes left out, other takes of the same shot, tests, takes still waiting for a verdict, and raw takes longer than the film's copy (the extra frames help when a shot is fitted to its take).
- **Not kept twice:** a take the film holds whole, in `public/film/video/festival/` or `public/yunas-revenge/video/`. They're listed at the bottom.
- **Not kept:** scratch renders made from these takes (review copies with labels, reels, side-by-side comparisons, encode tests, trims, previews) and old versions of installed clips that git history already holds.
- **Second copies:** the generations also stay on the ElevenLabs flows that made them.
- **Audio:** `audio/scratch-audio.zip` holds the scratch folder's 255 sound files: mostly the voice tracks built for the generations from the film's own voice files, plus voice and music tests. `audio/kaneko-eat/` holds four softer readings of Kaneko's "Eat." (scene 25); the user picked number 3, which is in the film. `audio/jack-im-sorry/` holds five readings of Jack's "I'm sorry." (scene 10, 26 Dec 2026); the user picked number 5, and `raw-5.mp3` is the whole read it was cut from.

To use a take, install it as a new take with the lip-sync or Kling skill's install script, giving the file's path here. Show it to the user first, as with any take.

Matching was done by comparing frames with the film's clips, so a take marked "not found in the film" can still be a near twin of one that is. The "Looks like" column names the film clip it matches best, when the match is close.

## Folders

| Folder | Files | Size | Made | What it is |
|---|---:|---:|---|---|
| [`greybox-guides/`](#greybox-guides) | 238 | 105.1 MB | 21 Dec 2026 | Grey-box guides (rough 3D rehearsals given to HappyWan as its blocking and camera reference), the 3D plan of scene 1's lane, two grey-box animatics (scenes 1 and 6), Okada's bar, Jack's office, scene 6's interview room (rebuilt 16 Dec 2026; first version kept as `s6-v1-*`), Kaneko's noodle bar & storeroom (17 Dec 2026: plan, 24 views, 6 blocks, 4 staged shots, 3 cutaways, 32-still audit, and 6 clean 1080p AI layout guides), the old hotel by the station (17 Dec 2026: plan, 24 views, 6 blocks, 8 staged shots, 3 cutaways, 24-still audit, and 8 clean 1080p AI layout guides), the Toto Shimbun newsroom (17 Dec 2026: plan, 24 views, 6 blocks, 8 staged shots, 3 cutaways, 24-still audit, and 9 clean 1080p AI layout guides), Vera's run route (17 Dec 2026: ~91 m hotel-to-Hive plan, 24 views, 6 blocks, 8 staged shots, 3 aerial cutaways, 24-still audit, and 11 clean 1080p AI layout guides), The Hive unified set (17 Dec 2026, v3 photo-match 18 Dec 2026: `s15`–`s16`, `s67`–`s71` Mara/carpark & `s85`–`s92` ~102 m escape — 2-panel 1F+carpark master plan & clipped vertical section, 4 top-down floor plans, 24 views, 6 top-down blocks, 8 staged shots, 3 cutaways, 24-still audit, and 11 clean 1080p AI layout guides), Kanda Police Station 1F reception (`s5`, 18 Dec 2026: plan, 8 views, 2 cutaways), Vera's Apartment 3F (`vera`, v2 18 Dec 2026: plan, 12 empty views, 12 staged shots, 10 blocking diagrams, 4 cutaways incl. 4F block, 8-pair still audit), Kurose Development 40F penthouse (`kurose`, 18 Dec 2026: plan, 8 views, 2 cutaways), the unified 3D Tokyo world map (17–18 Dec 2026, v4: all 13 grey-box sets mounted live in one scene incl. Kaneko's new bar & Vera v2 — master plan, 4 aerial overviews, 13-place check, and 8 seam/sightline checks), the unified 3D Boso Coast map (`boso`, 18 Dec 2026: all `s28`–`s50` + `s59` locations — master plan, 1:1 Roadside Inn 1F/2F blueprint, 1:1 Fishing Town & Mrs. Sakai's house plan, 4 aerial overviews, 8-place check, and 8 film-matched camera checks `B1`–`B8`), Kaneko's new noodle bar (`kaneko-new`, 18 Dec 2026: `nw_s100` & `final_scene_new` — plan, 10 empty views, 10 staged shots, 8 blocking diagrams, 4 cutaways, 8-pair audit), and the standalone flagship Roadside Inn (`inn`, 18 Dec 2026: `s30`–`s49` — 1F/2F plan, 12 empty views, 12 staged shots, 10 blocking diagrams, 4 cutaways, 8-pair audit), plus the 9 remaining missing-location sets added 18 Dec 2026 (3 flagship 6-sheet packages: `ishida` Kanda Police 3F Detectives' Room `s7/s80/s96`, `bridge-car` Ishida's RHD saloon under expressway `s61`/`jack_ishida_new`, `yakitori` stall meal w/ Jack & Ishida `s23`; and 6 companion 4-sheet packages: `mara` Mara's apartment `s14`, `ueno` Kato Rental Lockers #114 & railway arches `s63/s63a`, `rooftop` Jack's building rooftop `s98`, `service` Mara's memorial service room & rain lane `s97a`/`service_new`, `noodle-arch` all-night noodle counter `s22`, `breakfast` tiny breakfast counter `s25a`), plus 3 continuity/cutscene 4-sheet packages added 18 Dec 2026 (`pachinko` Pachinko Parlour, Ueno arches & AC-unit alley `s63a`, `hive-walk` Jack's cutscene walk to Kaneko's `m18`, `kurose-street` Black Glass Avenue w/ Kurose sedan `s77a`), and Tokyo world map v5 (all 25 grey-box sets mounted live in one scene with 169 lights pooled into 36 slots). Made with `scripts/festival/greybox/`. |
| [`bar-sets/`](#bar-sets) | 2 | 0.6 MB | 15 Dec 2026 | The two raw pictures of the empty bar at night made from the 3D plan (GPT Image 2.5 Sunburst, the one chosen, and Nano Banana 3). |
| [`kaneko-sets/`](#kaneko-sets) | 2 | 0.2 MB | 17 Dec 2026 | First built-in AI image-vote pass of Kaneko's empty noodle counter made from the 3D grey-box renders (`V1` front day and `V4` east day); kept here pending a true photorealistic pass (e.g. GPT Image 2.5 Sunburst + `colour_match.py`). |
| [`plans-and-sketches/`](#plans-and-sketches) | 412 | 307.9 MB | 15–29 Dec 2026 | Stylesheets, plans, continuity and take sheets, the prompts and voice tracks of scene 6's remake and of the Bad Guy song's last takes, and the method of the nw_b141 passport-photo fix, kept to speed up later takes. |
| [`happywan-batch/`](#happywan-batch) | 2 | 37.5 MB | 12 Dec 2026 | HappyWan takes from the 12 Dec 2026 batch that the film doesn't hold whole. The other six are in the film whole, so they aren't kept twice. |
| [`happywan-scene-1/`](#happywan-scene-1) | 3 | 38.0 MB | 15 Dec 2026 | The scene 1 redo's HappyWan takes (the opening street, made from a map of the lane, its two views and the cast heads) that the film doesn't hold whole. Takes 2 and 7 are in the film whole, and take 1 but for its first shot (in `scene-1-previous/`). |
| [`scene-1-previous/`](#scene-1-previous) | 18 | 53.3 MB | Nov 2026 | Scene 1's earlier clips, taken out of the film when the redo's takes replaced them (13 and 15 Dec 2026), the redo's own first shot, replaced by the new opening, and the clips the shooting take replaced (31 Dec 2026). |
| [`happywan-run/`](#happywan-run) | 13 | 127.8 MB | 21–26 Dec 2026 | The hotel arrival, Vera at home, and Vera's run in the Bad Guy song (`nw_song_b6`-`nw_song_b19`): take B (an alternate), the source A2 was extended from, and A2's shot 7 with the feet still that a HappyWan Edit fixed it with. Take A1 (b6-b12) is in the film whole; take A2 (b13-b19) is too, but for its shot 7, which plays the edit. |
| [`run-previous/`](#run-previous) | 2 | 8.7 MB | 25 Nov 2026 | Vera's run's earlier clips, taken out of the film when the HappyWan takes replaced them (21 Dec 2026). |
| [`happywan-song/`](#happywan-song) | 7 | 145.2 MB | 21–22 Dec 2026 | HappyWan takes of the Bad Guy song after Vera's run (the hotel, the meeting with Jack, the empty places, coming home) that the film doesn't hold whole. |
| [`song-previous/`](#song-previous) | 5 | 15.8 MB | 25 Nov 2026 | The Bad Guy song's earlier clips of the meeting (Vera's "You knew." and "Why didn't you tell me?", Jack's silence, the reflection in the black water, the train above), taken out of the film when takes M1, M2 and M3 replaced them (22 Dec 2026). |
| [`happywan-scene-6/`](#happywan-scene-6) | 2 | 22.7 MB | 20 Dec 2026 | The scene 6 remake's HappyWan takes (the empty interview room, its two bare side walls and the cast heads) that the film doesn't hold whole: takes 2b and 3. Takes 1, 2a, 4 and 5 are in the film whole. |
| [`scene-6-previous/`](#scene-6-previous) | 13 | 24.9 MB | Nov to 12 Dec 2026 | Scene 6's earlier clips of nw_b119–nw_b151, taken out of the film when the remake's takes 1, 2a, 2b and 3 replaced them (20 Dec 2026). |
| [`happywan-scene-10/`](#happywan-scene-10) | 5 | 64.9 MB | 26 Dec 2026 | Scene 10, Vera and Jack's first meeting: its five HappyWan takes as the model made them. The film plays them with Mara's passport photo and a few small repairs put in. |
| [`scene-10-previous/`](#scene-10-previous) | 1 | 0.5 MB | Nov 2026 | Scene 10's one earlier clip ("So you'll look."), taken out of the film when take B2 replaced it (26 Dec 2026). |
| [`happywan-inn/`](#happywan-inn) | 15 | 165.3 MB | 12–29 Dec 2026 | The roadside inn's HappyWan takes, made from the empty rooms and the cast (Route 2), that the film doesn't hold whole. The inn's other takes are in the film whole, so they aren't kept twice. |
| [`inn-previous/`](#inn-previous) | 2 | 2.7 MB | Nov 2026 | The inn raid's two earlier clips: "Come on. Come on.", taken out when take 7 replaced it (26 Dec 2026), and "My husband", when take 4a did (28 Dec 2026). |
| [`happywan-tests/`](#happywan-tests) | 8 | 86.0 MB | 12 Dec 2026 | HappyWan's first takes, of scene 98 (the rooftop), and two Nano Banana 3 pictures made for them. The three takes are in the film since 31 Dec 2026; the paid re-sync isn't (its lips mumble). |
| [`minimax-batch-5/`](#minimax-batch-5) | 9 | 99.2 MB | 7 Dec 2026 | MiniMax H3 takes sent to the user for review in December 2026, still waiting for a verdict. None is in the film yet. |
| [`minimax-route-2-tests/`](#minimax-route-2-tests) | 2 | 40.3 MB | 7 Dec 2026 | 15 s MiniMax H3 test takes made from only the room and the characters (7 Dec 2026). A was left out of the film; C is in it, but its last 0.4 s isn't. B is in the film whole, so it isn't kept twice. |
| [`minimax-batch-4/`](#minimax-batch-4) | 6 | 56.5 MB | 4 Dec 2026 | MiniMax H3, batch four: takes left out, alternates, and takes longer than the film's copy. |
| [`minimax-batch-3/`](#minimax-batch-3) | 3 | 25.3 MB | 4 Dec 2026 | MiniMax H3, batch three: as above. |
| [`minimax-batch-2/`](#minimax-batch-2) | 8 | 96.3 MB | 3 Dec 2026 | MiniMax H3, batch two: as above. |
| [`minimax-batch-1/`](#minimax-batch-1) | 3 | 50.3 MB | 3 Dec 2026 | MiniMax H3, the first batch: as above. |
| [`model-tests/`](#model-tests) | 16 | 64.8 MB | 23 Nov to 25 Nov 2026 | Model tests from November 2026. In the names: k4 Kling 4, k3pro Kling 3 Pro, k26pro Kling 2.6 Pro, ltx LTX 2 Fast, g and gem Gemini Omni, minimax MiniMax H3 Max; `ab-veo` is a Veo take tried against Kling. |
| [`motion-clips/`](#motion-clips) | 51 | 153.9 MB | 22 Nov to 21 Dec 2026 | Motion clips for shots without dialogue, mostly from November 2026, as the model returned them: alternates, and raw takes longer than the film's copy. |
| [`lip-sync/`](#lip-sync) | 44 | 49.6 MB | 23 Nov to 12 Dec 2026 | Lip-sync takes from November and December 2026 that aren't wholly in the film: other takes of the same line, tests, and short takes that might be the film's own. |
| [`scene-2/`](#scene-2) | 5 | 13.5 MB | 29 Nov 2026 | Takes made for scene 2. |
| [`scene-2-previous/`](#scene-2-previous) | 10 | 19.5 MB | Nov 2026 | The bar's earlier clips, taken out of the film when the one HappyWan take of 30 Dec 2026 replaced them (Mara in a denim jacket, the wrong hiding place, the men from the wrong side). |
| [`scene-4/`](#scene-4) | 1 | 7.1 MB | 3 Dec 2026 | Scene 4: Vera's voicemail, the first MiniMax H3 test. |
| [`scene-14a/`](#scene-14a) | 2 | 33.3 MB | 29 Nov 2026 | Takes made for scene 14a. |
| [`scene-53/`](#scene-53) | 5 | 8.6 MB | 29 Nov 2026 | Takes made for scene 53. |
| [`scene-53-previous/`](#scene-53-previous) | 9 | 30.8 MB | 29 Nov 2026 | The bathroom's earlier clips (Pink water), taken out of the film when one HappyWan take replaced the whole scene (30 Dec 2026). His shirt is dark in them, cream in the rest of the film. |
| [`scene-68/`](#scene-68) | 4 | 14.3 MB | 29 Nov 2026 | Takes made for scene 68. |
| [`scene-80/`](#scene-80) | 4 | 2.8 MB | 29 Nov 2026 | Takes made for scene 80. |
| [`other/`](#other) | 5 | 8.8 MB | 25 Nov to 3 Dec 2026 | Short test renders. |

## bar-sets

The empty bar at night, looking in from the street door, made on 15 Dec 2026 from the 3D plan (`greybox-guides/bar-V1-in-night.jpg`, the layout) and the scene 2 master still (`public/film/img/s2_new2/style-sheets/location-current-bar.jpg`, the look and colours). Both are as the models returned them.

- `bar-night-in-sunburst-raw.jpg`: GPT Image 2.5 Sunburst, 1280x720, 675 credits. Chosen by the user: the counter stops at its far end, so the way behind the bar shows ("1st one has so thats better"). With its colours matched to the film's scene 2 frames (`scripts/festival/greybox/colour_match.py`, global Lab match) and scaled to 1920x1080, it is the set `public/film/img/sets/small-bar-night/in.jpg`.
- `bar-night-in-nanobanana3-raw.jpg`: Nano Banana 3, 1344x756, 407 credits. Left out: flatter and brighter, its menu tags copy the grey box's pattern, and its counter runs into the far wall with no way behind it ("thats got no entry to back of bar").

## kaneko-sets

First AI empty-set vote pass (17 Dec 2026) made with Arena's built-in multi-model image tool (no ElevenLabs connector was connected, so no ElevenLabs credits were spent) from the 3D grey-box guides (`greybox-guides/kaneko-V*.jpg`), `public/film/img/s56/223-the-third-stool.jpg` (or `s20/191-prove-it.jpg` for the storeroom), and `public/film/img/props/kaneko-sign-board.jpg`. Note: the platform only wrote the user's chosen option to disk (no `Unselected files/` folder was created). Both chosen picks are kept here rather than promoted to `public/film/img/sets/` because the image-edit models hugged the textured 3D render pixels too tightly instead of doing a full live-action restyle like GPT Image 2.5 Sunburst did on `small-bar-night/in.jpg`.

- `counter-day-wide-pick.jpg`: 1344×768, user picked option 1 of 2 (`V1` front day). Keeps the straight counter, 6 stools, and both distinct curtains, but retains flat CGI shading/procedural `金子` textures from the 3D guide and adds six extra menu strips along the right wall.
- `counter-day-east-pick.jpg`: 1376×768, user picked option 2 of 2 (`V4` east day). Partially overpaints the linen curtain, duct, puddle, and opposite shutters, but keeps flat CGI counter/stools/bowls and **adds a spurious second dark indigo noren doorway on the east wall** beside the linen curtain (breaking Rule 3 — the indigo noren belongs only in the NE back wall behind the rack).
- Storeroom `V7` north (`storeroom-night-wide`): user skipped both candidates (neither saved).

Clean `1920×1080` single-camera guides for a full photorealistic pass (e.g. GPT Image 2.5 Sunburst, then Lab colour match with `colour_match.py`) are saved in `takes/greybox-guides/kaneko-V{1,4,7,9}-*.jpg`.

## happywan-batch

HappyWan (`happy-wan`, 720p) takes from the 12 Dec 2026 batch, each made from the shots' own boards and one track of the exchange (ElevenLabs flow `EEx0NvuooI4kEnu1C2ni`). The film doesn't hold these two whole. The batch's other six are in the film whole, so they aren't kept twice (see the list at the bottom).

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s6a-b119-b122-tea-29s.mp4`](happywan-batch/s6a-b119-b122-tea-29s.mp4) | 29.0 s | 19.6 MB | 1280×720 | yes | replaced (20 Dec 2026) | `scene-6-previous/lipsync-vera-and-ishida-i-speak-japanese-1` to `-4` |
| ↳ | | | | | Vera and Ishida over the tea (scene 6). The film used its first 28.54 s over nw_b119 to nw_b122 until 20 Dec 2026, when the remake's take 1 replaced it (Vera's singles had the window straight behind her). Generation `fwiGMotEvyzPFUUKobWc`. | |
| [`s62b-b1025-b1027-ten-oclock-19s.mp4`](happywan-batch/s62b-b1025-b1027-ten-oclock-19s.mp4) | 19.0 s | 17.9 MB | 1280×720 | yes | longer than the film's copy (19.0 s; the film uses 10.4 s) | `lipsync-vera-and-jack-the-old-hotel` |
| ↳ | | | | | Jack and Vera at the crossing (scene 62). The film uses only its last 10.38 s, from 8.67 s, over nw_b1027. Its first shot, Jack's "I know. There's something I need to tell you…" over nw_b1025, isn't in the film. Generation `zlJaz5UvJhS3JaiTrs1G`. | |

## happywan-scene-1

HappyWan (`happy-wan`, 720p) takes of the scene 1 redo (13 Dec 2026, the user: "redo the opening street scene must make spatial and logical sense"). Each was made from a high view of the lane (`public/film/img/sets/backstreet-kanda-night/aerial.jpg`), its two views north and south, and the cast heads, with the lane's layout written into every prompt.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s1-take-3-b20-b1723-old-man-refuses-15s.mp4`](happywan-scene-1/s1-take-3-b20-b1723-old-man-refuses-15s.mp4) | 15.0 s | 13.0 MB | 1280×720 | yes | the film leaves out 8.83 to 10.83 s | `s1-the-old-man-refuses-1` to `-6` (no `-4`) |
| ↳ | | | | | The old man comes in from the road, sees Mara, recognises her and turns his back. He was asked to shake his head, "barely", and he doesn't: he closes his eyes. So the old head-shake clip went back over nw_b25 (the user, 13 Dec 2026: "put the old head shake clip back"), and this take's 8.83 to 10.83 s isn't in the film. Generation `jmirL5AQWU69BTUPtV03`. | |
| [`s1-take-5-b35-b37-radio-men-leave-10s.mp4`](happywan-scene-1/s1-take-5-b35-b37-radio-men-leave-10s.mp4) | 10.0 s | 9.5 MB | 1280×720 | yes | longer than the film's copy (10.0 s; the film uses its first 7.8 s) | `lipsync-maskedman-first-position-done-1`, `-2` |
| [`s1-t6-b39-b42-greybox-take.mp4`](happywan-scene-1/s1-t6-b39-b42-greybox-take.mp4) | 18.0 s | 14.5 MB | 1280×720 | yes | the film holds it whole, but muted and in four pieces: this is the raw take with its own sound, the source for a lip-sync pass on shots 4 and 5 | `lipsync-mara-mr-sakai-hold-on-t6-1` to `-3`, `lipsync-oldman-and-mara-dont-let-them-have-t6-1` (b39, b42) |
| ↳ | | | | | T6, Mara and the dying Sakai, made with the 18 s grey-box guide (21,814 credits); it cuts on the guide's times. Installed 15 Dec 2026 in two steps. First only shots 1 to 3 went in, and the old b42 lip sync was kept for "Don't let them have it." / "Have what?" (the user: "Install T6 keep old b42"). That clip's look didn't match (the user: "b39 to b42 cut dosent work. style change in video. maybe run the old one through a lipsync model later"), so shots 4 to 6 went in too. The lips say the lines at other times than the take's own sound does, so since 31 Dec 2026 the words play where the mouths say them (`WORDS` in `takes/plans-and-sketches/shooting-one-take/install.py`). In shot 2 she bends over him rather than kneeling. Generation `FBoSA2A6tPn7NVzRFIyt`. | |
| ↳ | | | | | The man in black speaks into his radio over the old man, then the two men walk back to the car. After the 7.8 s cut the car pulls away, but the old man's body has gone from the lane, so the film stops at the cut. The car came out white. Generation `U3NQ4XKek2BEQJXIx9Gi`. | |

## scene-1-previous

Scene 1's clips from before the redo, as the film played them. The redo's takes 1, 2, 3 and 7 replaced them on 13 Dec 2026.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`alive-s1-backstreet-rain.mp4`](scene-1-previous/alive-s1-backstreet-rain.mp4) | 4.5 s | 1.6 MB | 1920×1080 | no | replaced (nw_b6) | |
| [`alive-s1-vending-machine.mp4`](scene-1-previous/alive-s1-vending-machine.mp4) | 3.2 s | 1.3 MB | 1920×1080 | no | replaced (nw_b8) | |
| [`alive-s | 3.3 MB | 1920×1080 | yes | replaced (nw_b18) | |
| [`alive-s1-puddle-blood.mp4`](scene-1-previous/alive-s1-puddle-blood.mp4) | 2.5 s | 1.8 MB | 1920×1080 | no | replaced (nw_b1724) | |
| [`alive-s1-purse-in-the-rain.mp4`](scene-1-previous/alive-s1-purse-in-the-rain.mp4) | 3.4 s | 1.9 MB | 1920×1080 | no | replaced (nw_b48) | |
| [`lipsync-sakai-listening-shakes-his-head.mp4`](scene-1-previous/lipsync-sakai-listening-shakes-his-head.mp4) | 2.5 s | 2.5 MB | 1920×1080 | no | replaced (nw_b25), 15 Dec 2026, by the grey-box take | Faces north, unlike the close-ups either side. |
| [`lipsync-mara-mr-sakai-hold-on.mp4`](scene-1-previous/lipsync-mara-mr-sakai-hold-on.mp4) | 7.1 s | 8.2 MB | 1920×1080 | no | replaced (nw_b39~fc1), 15 Dec 2026, by T6 | Mara kneeling over him: "Mr. Sakai? Hold on, I'll call an ambulance." |
| [`lipsync-oldman-and-mara-dont-let-them-have.mp4`](scene-1-previous/lipsync-oldman-and-mara-dont-let-them-have.mp4) | 7.2 s | 8.4 MB | 1920×1080 | no | replaced (nw_b42~fc1), 15 Dec 2026, by T6 | "Don't let them have it." / "Have what? I don't —", in sync, but Mara in a black leather jacket and a different street: it didn't cut with T6. |
| [`lipsync-mara-opening-not-tonight-1.mp4`](scene-1-previous/lipsync-mara-opening-not-tonight-1.mp4) | 4.5 s | 1.6 MB | 1920×1080 | no | replaced (nw_b6), 31 Dec 2026, by the new opening | The empty lane from above, the camera still: the first shot of the redo's take 1. |
| [`alive-s1-sedan-headlights.mp4`](scene-1-previous/alive-s1-sedan-headlights.mp4) | 3.2 s | 1.9 MB | 1920×1080 | no | replaced (nw_b26), 31 Dec 2026, by the shooting take |  |
| [`lipsync-oldman-after-twenty-years.mp4`](scene-1-previous/lipsync-oldman-after-twenty-years.mp4) | 3.5 s | 3.0 MB | 1920×1080 | no | replaced (nw_b31), 31 Dec 2026, by the shooting take | He faces the wrong way. |
| [`lipsync-maskedman-first-position-done-1.mp4`](scene-1-previous/lipsync-maskedman-first-position-done-1.mp4) | 5.4 s | 3.0 MB | 1920×1080 | no | replaced (nw_b35), 31 Dec 2026, by the shooting take | Take 5; the raw take is in `happywan-scene-1/`. |
| [`lipsync-maskedman-first-position-done-2.mp4`](scene-1-previous/lipsync-maskedman-first-position-done-2.mp4) | 3.4 s | 1.8 MB | 1920×1080 | no | replaced (nw_b37), 31 Dec 2026, by the shooting take | The car is white. |
| [`s1-the-key-she-runs-2.mp4`](scene-1-previous/s1-the-key-she-runs-2.mp4) | 2.4 s | 2.0 MB | 1920×1080 | yes | replaced (nw_b1724), 31 Dec 2026, by its own later frames | Take 7's puddle, whole: the blood pours from above at first. The film uses its frames 20 to 43 as `s1-the-puddle.mp4`. |

## happywan-run

HappyWan (`happy-wan`, 720p) takes of Vera's run in the Bad Guy song, `nw_song_b6` to `nw_song_b19`, one place and one woman, made as long takes so her face, the dress, the street and the light hold (the user, 21 Dec 2026: "maybe a 45second vid because more consitant"; after two timeouts at 45 and 40 s: "no do at least 35 sec each do one first then use extend"). Plans and prompts: `plans-and-sketches/bad-guy-run45-prompt.md` and `bad-guy-run-take-b-prompt.md`; the 3D checks: `greybox-guides/run-take-a-check.jpg` and `run-take-b-check.jpg`.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`run-takeB-b14-b18-25s.mp4`](happywan-run/run-takeB-b14-b18-25s.mp4) | 25.0 s | 35.3 MB | 1280×720 | yes | an alternate: take A2, the extension of A1, made the same shots better and is in the film | not in the film |
| ↳ | | | | | Take B (15,148 credits): the car, the vending machine, the crossing chime, on red, the shoe left in the puddle; cuts exactly at 5, 10, 15 and 20 s. Good: the car, the red signal, the crossing on red. Wrong: two Veras at once by the vending machine (6.5 s) in a long-sleeved coat, and both shoes gone after the shoe shot (22.1 s). | |
| [`run-takeA1-tail-2.5s.mp4`](happywan-run/run-takeA1-tail-2.5s.mp4) | 2.5 s | 2.4 MB | 1280×720 | yes | the source take A2 was extended from (HappyWan Extend) | the last 2.5 s of take A1, which the film holds whole (`bad-guy-run-a1-7`) |
| ↳ | | | | | Take A1 (21,208 credits, 35 s, `nw_song_b6`-`nw_song_b12`) landed in 22 minutes, the first 35 s take to finish; it is in the film whole as `bad-guy-run-a1-1-dry` and `bad-guy-run-a1-2` to `-7`, on its own cuts (4.79, 9.83, 14.83, 19.83, 24.75 and 29.71 s), so it isn't kept twice. This is its stretch from 32.5 s (frame 780) to the end: her face in the lamp light at the lamp post, pushing off, running past the lens. A2 got only these seconds, because Extend bills the source too. | |
| [`run-takeA2-shot7.mp4`](happywan-run/run-takeA2-shot7.mp4) | 5.0 s | 3.1 MB | 1280×720 | yes | take A2's own shot 7, replaced in the film by its HappyWan Edit; the edit's source | not in the film |
| ↳ | | | | | Take A2 (HappyWan Extend from the tail above, 35 s, 22,753 credits, 16 minutes, `nw_song_b13`-`nw_song_b19`): stopped by the shutters, the car splashing past, the vending machine, the signal chiming, over the crossing on red, the right shoe lost, the high wide road under the railway. Its cuts fall at 5.08, 10.08, 15.08, 20.08, 25.08 and 30.08 s. Extend gives 16 frames a second, each second frame shown twice (fresh takes are true 24). The film holds frames 0-721 whole (`bad-guy-run-a2-1` to `-6`, so the raw isn't kept twice); this is the rest, frames 722-840 (CRF 14): the wide road, where she wore both heels again after losing the right one in shot 6. | |
| [`run-takeA2-feet-ref.jpg`](happywan-run/run-takeA2-feet-ref.jpg) | | 53 KB | 640×380 | | the edit's reference picture | A2 frame 652 cropped: from behind, her left foot in the red heel, the right bare |
| ↳ | | | | | The HappyWan Edit (`happy-wan-edit-video`, 720p, no sound, 6,009 credits: it bills the 5 s source as well as the 5 s it makes) rendered in about 5 minutes: her right foot bare and the left in its heel in every frame, everything else as the source. It came back 117 frames (2 short) and at true 24 frames a second; it plays in the film as `bad-guy-run-a2-7`, so b19 is 117 frames. | |
| [`bad-guy-run-a1-1-wet-dress.mp4`](happywan-run/bad-guy-run-a1-1-wet-dress.mp4) | 5.3 s | 4.1 MB | 1920×1080 | yes | replaced (`nw_song_b6`), 24 Dec 2026, by the dry version | Take A1's first shot as the film had it: she leaves the hotel already soaked. `run-takeA1-shot1.mp4` (5.0 s, 720p) is the same shot cut for the Edit. |
| [`run-takeA1-shot1-edit-dry-dress.mp4`](happywan-run/run-takeA1-shot1-edit-dry-dress.mp4) | 4.9 s | 6.3 MB | 1280×720 | no | a failed HappyWan Edit (6,059 credits, 23 Dec 2026) | Asked for a dry dress and hair; both came back as wet as before. |

**Vera at home** (23 Dec 2026, 720p, Route 2; prompts, order and fixes in `plans-and-sketches/vera-home-prompts.md`):

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`home-takeA-machine-16s.mp4`](happywan-run/home-takeA-machine-16s.mp4) | 16.0 s | 12.4 MB | 1280×720 | yes | raw; in the film recut with take B as `home-message-1` to `-3` | Vera sees the red light, crosses to the machine and presses PLAY. |
| [`home-takeB-message-20s.mp4`](happywan-run/home-takeB-message-20s.mp4) | 20.0 s | 13.7 MB | 1280×720 | yes | raw; as above | She listens to Mara, her hand over her mouth, her head down by the machine. |
| [`home-takeC-call-to-mom-21s.mp4`](happywan-run/home-takeC-call-to-mom-21s.mp4) | 21.0 s | 14.7 MB | 1280×720 | yes | raw, with the shoe on the wrong foot in the last shot; in the film, corrected, as `lipsync-mother-vera-honey-1` to `-5` | MOM on the phone's screen, her mother answers in her kitchen, Vera can't speak, the lighter, the tears. |

**The hotel arrival** (24 Dec 2026, 720p, Route 2, 11,513 credits, about 11 minutes; sheet, prompt, track and the fix in `plans-and-sketches/hotel-arrival-*`):

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`hotel-arrival-19s.mp4`](happywan-run/hotel-arrival-19s.mp4) | 19.0 s | 15.8 MB | 1280×720 | yes | raw, with the woman of the couple missing from its first shot; in the film, corrected, as `lipsync-bartender-and-vera-for-you-1` to `-3` (`nw_b1085`, `nw_b1089`, `nw_b1091`) | The lounge at 9:58; Vera comes in from the rain and the couple turn; she sits at the bar; "I'm waiting for someone. A gin and tonic. Please." Cuts at 4.54, 9.04 and 13.04 s. |

**The hotel wait and Ishida's news** (26 Dec 2026, 720p, Route 2, 5,453 credits each; sheets and prompts in `plans-and-sketches/hotel-wait-*` and `hotel-news-*`):

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`hotel-wait-9s.mp4`](happywan-run/hotel-wait-9s.mp4) | 9.0 s | 6.4 MB | 1280×720 | yes | raw; in the film as `hotel-wait-1` to `-3` (`nw_b1175` to `nw_b1177`), its two fingertip taps as `sfx/festival/vera-taps-the-bar.mp3` | Her untouched gin and tonic and the black phone from above; past the white-haired pianist to Vera alone at the bar; her face, the door, the phone lit and dark. Cuts at 2.67 and 5.67 s. The user keeps the made-up maker's name on the piano ("leave lettering"). |
| [`hotel-news-9s.mp4`](happywan-run/hotel-news-9s.mp4) | 9.0 s | 5.6 MB | 1280×720 | yes | raw; in the film whole as `hotel-news-1` (`nw_b1187`), under Ishida's own voice | From behind the bar, Vera's back, the phone at her right ear, her left hand closing into a fist; then her face, close, pushing in slowly. The cut at 5.17 s falls in Ishida's pause before "She died a short time ago". |

## run-previous

Vera's run's clips from before the HappyWan takes, as the film played them. Take A1 replaced `she-runs.mp4` on 21 Dec 2026 (`nw_song_b7` is now `bad-guy-run-a1-2`, the low follow shot behind her), and take A2 replaced `car-passes.mp4` the same day (`nw_song_b14` is now `bad-guy-run-a2-2`, the low kerb shot as the car splashes past).

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`she-runs.mp4`](run-previous/she-runs.mp4) | 5.0 s | 4.2 MB | 1920×1080 | no | replaced (`nw_song_b7`), 21 Dec 2026, by take A1 | A side-on shot of her running across the street, made with an older model (Nov 2026). |
| [`car-passes.mp4`](run-previous/car-passes.mp4) | 5.0 s | 4.5 MB | 1920×1080 | no | replaced (`nw_song_b14`), 21 Dec 2026, by take A2 | A car passing her on the wet avenue, made with an older model (Nov 2026); the 3D check found it ran the wrong way, and she was barefoot too early. |

## happywan-song

HappyWan (`happy-wan`, 720p, 16:9, sound on) takes of the Bad Guy song after Vera's run, `nw_song_b1` to `nw_song_b42`: the hotel lounge, the meeting with Jack under the railway, the empty places and her coming home, filmed in the manner of In the Mood for Love (the user, 21 Dec 2026: "for the final scenes in this act with jack I want 'In the Mood for Love' style camera shots"). Route 2: the empty places and the cast sheets, every shot written in words. Plans, prompts and take sheets: `plans-and-sketches/bad-guy-finish-prompts.md` and `bad-guy-finish-*-sheet.jpg`. Each take is laid over its shots' own span on the film's clock, so the song stays in step; the film plays the first part of each take.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`song-b1-b5-hotel-lounge-34s.mp4`](happywan-song/song-b1-b5-hotel-lounge-34s.mp4) | 34.0 s | 26.3 MB | 1280×720 | yes | longer than the film's copy (34.0 s; the film uses 33.3 s) | `bad-guy-hotel-1` to `-6` |
| ↳ | | | | | Take H (20,602 credits): the hotel lounge after Ishida's call. A slow sideways track across the lounge comes to rest on Vera at the bar, the phone at her right ear; a close-up as she lowers it and looks at ISHIDA on its screen; the clock above the bar, then her hands as she drops the lighter into her bag, the phone now in her left hand; she crosses the lounge to the brass doors, the bag on her right shoulder; the pale blue umbrella stays leaning at the bar as she goes. The pianist and the bartender stay in every shot. Cuts at 13.38, 18.33, 19.83, 23.33 and 28.33 s, so b1, b1190 and b2-b5 are 62, 259, 119, 120, 120 and 120 frames (800, as before, so the song stays in step); b1 and b1190 share its first shot. Nobody speaks in it: Ishida's line on the phone plays from the film, and the film keeps its own sound here (the take's lounge has a piano, which would play against the song). The caller's name on the phone (15.4-16.4 s) is small and a little garbled. | |
| [`song-b20-b25-meeting-30s.mp4`](happywan-song/song-b20-b25-meeting-30s.mp4) | 30.0 s | 32.6 MB | 1280×720 | yes | longer than the film's copy (30.0 s; the film uses 29.0 s) | `lipsync-vera-dont-you-knew-1` to `-8` |
| ↳ | | | | | Take M1 (18,178 credits): the meeting under the railway. Jack's blood-stained hand in the rain while she runs up the road beyond it; the wide from under the striped awning, twenty metres of wet road between them; her face, crying; his boots take one step; "Don't." in profile, her hand up; her feet coming to him, the left in the red heel and the right bare; "You knew." over his shoulder; his face over hers, silent. Cuts at 5.00, 7.58, 10.00, 12.04, 15.54, 20.17 and 24.00 s, so b20-b23, b1221, b24, b1226 and b25 are 120, 62, 58, 49, 84, 111, 92 and 121 frames (697, as before). The model played "You knew." 0.48 s later than the track and her lips follow its own sound (they close 0.05 s after the word), so the film's line moved with it (it starts 0.86 s into b1226); "Don't." stayed where the track had it. Her open mouth before each line is crying, not a word. Since M2 went in (22 Dec 2026) the take's own rain plays under it too (`fc_sfx_39`), with its two lines taken out: the film keeps its own recordings of them. | |
| [`song-b26-b27-accusations-27s.mp4`](happywan-song/song-b26-b27-accusations-27s.mp4) | 27.0 s | 28.6 MB | 1280×720 | yes | longer than the film's copy (27.0 s; the film uses 26.6 s), and its last shot plays reframed | `lipsync-vera-accuses-jack-1` to `-7` |
| ↳ | | | | | Take M2 (16,360 credits): the blow and the accusations, straight on from M1. In profile before the pale shutter she strikes his chest once and leaves her fist there, "You knew where she was."; over his shoulder, the machines' white glow behind her, "Why didn't you tell me?"; close, "She was waiting for me."; from below, the girders over her, "And I was waiting for you."; the profile again, closer, "And you were with her."; then the wide: her knees give way, he goes down with her, and his stained hands stop just short of her arms. Cuts at 6.04, 10.50, 14.17, 17.42 and 21.67 s, so b26, b1232, b1235, b1237, b1240, b1241 and b27 are 62, 83, 107, 88, 78, 102 and 118 frames (638, as before, so the song stays in step); b26 and b1232 share its first shot. **The user: "own sound is good", "but that ones better"** (than the old clip). So it plays its own sound: rain, blow and knees as `fc_sfx_40`, and her five lines from the take itself in the film's own voice clips (`75-vera-*-take.mp3`, split off by `scripts/festival/take_sound.py`). **One mistake, fixed without credits:** in the last shot she has both shoes on, so the film plays that shot reframed (1024×576 from the top of the picture, 96 px in from the left), which leaves her feet out. | |
| [`song-b28-b33-knees-train-31s.mp4`](happywan-song/song-b28-b33-knees-train-31s.mp4) | 31.0 s | 29.3 MB | 1280×720 | yes | longer than the film's copy (31.0 s; the film uses 30.0 s) | `bad-guy-knees-1` to `-6` |
| ↳ | | | | | Take M3 (18,784 credits, about 12 minutes): on their knees, straight on from M2, with nobody speaking. She pulls herself into his coat and his stained hands come round her; in profile she sees whose coat it is and shoves him off; the wide from under the striped awning, the two of them small on the shining road; the black puddle with their reflection, where for a second the windows are lit; over his shoulder she covers her face; from low across the road the train crosses above them. Vera left and Jack right in all six. Cuts at 5.00, 9.83, 14.75, 19.75 and 24.92 s, so b28-b33 are 120, 116, 118, 120, 124 and 122 frames (720, as before, so the song stays in step). Her one foot in sight, at the puddle, is the right one, bare, as it should be. **The user: "wow looks and sounds perfect".** Its own sound (rain, her sobs, the train) plays as `fc_sfx_41` (gain 1.1) under the song and runs a second into b34, where the film's own train (`ac_sfx_597`, kept) is at its loudest. | |
| [`song-b36-b37-empty-places-11s.mp4`](happywan-song/song-b36-b37-empty-places-11s.mp4) | 11.0 s | 10.0 MB | 1280×720 | yes | longer than the film's copy (11.0 s; the film uses 10.0 s) | `bad-guy-empty-1`, `-2` |
| ↳ | | | | | Take MA (6,665 credits, about 4 minutes): the shut Hive's street in the rain with a slow push in, then a hard cut at exactly 5.00 s to the two vending machines under the railway. No one in either. The film plays its first 10 s over b36 and b37 (120 frames each), with the film's own rain bed and vending hum. | |
| [`song-b40-b42-home-16s.mp4`](happywan-song/song-b40-b42-home-16s.mp4) | 16.0 s | 13.1 MB | 1280×720 | yes | longer than the film's copy (16.0 s; the film uses 10.2 s) | `bad-guy-home-2`, `-3` |
| ↳ | | | | | Take MH (9,695 credits, about 11 minutes): she limps along the walkway to her door; from inside the dark flat she steps in, facing us (the user's note on b41: "entering flat"); she sits on the floor against the bed by the rain-streaked window. **Its first shot is out of the film since 22 Dec 2026:** she turns to a door on the left wall, and her own door is the one at the end (`song-b40-home-end-door-6s.mp4`, below); `bad-guy-home-1` keeps it. Her left foot is in the red heel and the right bare all through. Cuts at 4.83 and 9.83 s, so b40-b42 are 116, 120 and 124 frames (15 s, as before). Its own sound (rain, her uneven steps, the door, the room) played as `fc_sfx_38` under the song (its last 10.2 s still do), as for the run, and the flat's rain bed (`ac_amb_845`) now comes in 0.6 s before scene 76 and still ends where it did. | |
| [`song-b40-home-end-door-6s.mp4`](happywan-song/song-b40-home-end-door-6s.mp4) | 6.0 s | 5.3 MB | 1280×720 | yes | longer than the film's copy (6.0 s; the film uses 1.0 to 5.83 s) | `bad-guy-home-end-door` |
| ↳ | | | | | Take MH2 (3,636 credits, about 4 minutes): b40 again, at the right door. The user, on the clip from MH: "at around 58.30 the door she goes in should be the end one", "its where jack leaves the diary" (scene 78: the envelope on the mat). From behind her at chest height, a very slow push in: she limps along the walkway to the wide grey door at the very end, stands on the brown mat and turns her key in the lock on its right side; a train crosses the viaduct. The left foot is in the red heel, the right bare. Made from a night picture of scene 78's own view (`sets/vera-apartment-night/walkway-end-door.jpg`, Nano Banana 3, 611 credits) and her soaked character sheet. b40 is still 116 frames, so the song stays in step. `fc_sfx_38` is now this take's own sound for b40 (5 dB up, to sit with the rest), crossfaded into MH's for b41 and b42 (`bad-guy-home-end-door.mp3`). | |

## song-previous

The Bad Guy song's clips of the meeting from before the HappyWan takes, as the film played them. Take M1 replaced the first two on 22 Dec 2026: `nw_b1226` is now `lipsync-vera-dont-you-knew-7` ("You knew." over Jack's shoulder) and `nw_song_b25` is `lipsync-vera-dont-you-knew-8` (his face over hers, silent). Take M2 replaced the third the same day: `nw_b1235` is now `lipsync-vera-accuses-jack-3`. Take M3 replaced the last two, also that day: `nw_song_b31` is now `bad-guy-knees-4` and `nw_song_b33` is `bad-guy-knees-6`; b28, b29, b30 and b32 were stills. Those two were motion clips with no words.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`lipsync-vera-you-knew.mp4`](song-previous/lipsync-vera-you-knew.mp4) | 4.0 s | 0.8 MB | 1920×1080 | no | replaced (`nw_b1226`), 22 Dec 2026, by take M1 | Vera's "You knew." as a lip sync of her still (Nov 2026). |
| [`lipsync-jack-listening-his-silence.mp4`](song-previous/lipsync-jack-listening-his-silence.mp4) | 5.5 s | 4.9 MB | 1920×1080 | no | replaced (`nw_song_b25`), 22 Dec 2026, by take M1 | Jack listening without a word, a listening-only clip of his still (25 Nov 2026). |
| [`lipsync-vera-why-didnt-you-tell-me.mp4`](song-previous/lipsync-vera-why-didnt-you-tell-me.mp4) | 4.5 s | 4.5 MB | 1920×1080 | no | replaced (`nw_b1235`), 22 Dec 2026, by take M2 | Vera's "Why didn't you tell me?" as a HeyGen lip sync of her still (Nov 2026); the user gave it 10/10 then, and called M2's version better. It was made for the line at the start of the shot. |
| [`alive-song-black-water-reflection.mp4`](song-previous/alive-song-black-water-reflection.mp4) | 5.5 s | 2.7 MB | 1920×1080 | no | replaced (`nw_song_b31`), 22 Dec 2026, by take M3 | Her reflection in the black water, a motion clip of the still (Nov 2026). |
| [`train-above.mp4`](song-previous/train-above.mp4) | 5.0 s | 2.9 MB | 1920×1080 | no | replaced (`nw_song_b33`), 22 Dec 2026, by take M3 | The elevated train passing above them, a motion clip of the still (Nov 2026). |

## happywan-scene-6

HappyWan (`happy-wan`, 720p) takes of the scene 6 remake (the user, 16 Dec 2026: "Remake the 10 shots"; the reasons are in `docs/festival-fixes.md`, "Scene 6: which side the window is on"). Route 2: the empty interview room from the door, its bare west and east walls and the two cast heads; walls and words, no guide video. Each take's sheet, prompt and track are in `plans-and-sketches/s6-take<N>-*`. Takes 1 (nw_b118–nw_b128), 2a (nw_b129–nw_b129~fc2), 4 (nw_b168) and 5 (nw_b145–nw_b149) are in the film whole.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s6-take2b-b137-b141fc1-17s.mp4`](happywan-scene-6/s6-take2b-b137-b141fc1-17s.mp4) | 17.0 s | 13.3 MB | 1280×720 | yes | the film doesn't hold its insert (frames 191–243) | `lipsync-vera-she-was-four-and-the-photograph-1` to `-4` |
| ↳ | | | | | Take 2b (10,301 credits), the second half of take 2 after it timed out: Vera, her sister and the photograph. Its insert of her wallet showed a child in the photograph (the model had no picture of Mara), so the film plays the same frames with Mara's photograph put in: `s6-passport-photo-mara.mp4` (`plans-and-sketches/s6-b141-passport-composite/`). | |
| [`s6-take3-b151-12s.mp4`](happywan-scene-6/s6-take3-b151-12s.mp4) | 12.0 s | 9.4 MB | 1280×720 | yes | the film leaves out frames 148–167 | `lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-1`, `-3` |
| ↳ | | | | | Take 3 (7,271 credits), Ishida asks about her family. He mouths Vera's off-screen "No.", so the film cuts to 20 frames of her from take 1 there (`-2`; the user: "maybe it can just cut to her listening"). | |

## scene-6-previous

Scene 6's clips of nw_b119–nw_b151 from before the remake, as the film played them (silent lip-sync pieces, and the LTX insert of the passport photo). The remake's takes replaced them on 20 Dec 2026: take 1 (`lipsync-ishida-and-vera-you-must-be-cold-1` to `-7`), take 2a (`lipsync-ishida-and-vera-voss-you-grew-up-here-1` to `-3`), take 2b (`lipsync-vera-she-was-four-and-the-photograph-1` to `-4`, with `s6-passport-photo-mara`) and take 3 (`lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-1` to `-3`). Most of them broke the room's line: Ishida mirrored, or Vera with the window straight behind her (`docs/festival-fixes.md`, "Scene 6: which side the window is on").

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`lipsync-vera-and-ishida-i-speak-japanese-1.mp4`](scene-6-previous/lipsync-vera-and-ishida-i-speak-japanese-1.mp4) | 3.8 s | 1.2 MB | 1920×1080 | no | replaced (nw_b119), 20 Dec 2026, by take 1 | Cut from `happywan-batch/s6a-b119-b122-tea-29s.mp4`, which is kept whole. |
| [`lipsync-vera-and-ishida-i-speak-japanese-2.mp4`](scene-6-previous/lipsync-vera-and-ishida-i-speak-japanese-2.mp4) | 2.7 s | 0.9 MB | 1920×1080 | no | replaced (nw_b120), 20 Dec 2026, by take 1 | As above. |
| [`lipsync-vera-and-ishida-i-speak-japanese-3.mp4`](scene-6-previous/lipsync-vera-and-ishida-i-speak-japanese-3.mp4) | 3.0 s | 0.9 MB | 1920×1080 | no | replaced (nw_b121), 20 Dec 2026, by take 1 | As above. |
| [`lipsync-vera-and-ishida-i-speak-japanese-4.mp4`](scene-6-previous/lipsync-vera-and-ishida-i-speak-japanese-4.mp4) | 20.5 s | 5.4 MB | 1920×1080 | no | replaced (nw_b122), 20 Dec 2026, by take 1 | As above. |
| [`lipsync-ishida-and-vera-you-grew-up-here-1.mp4`](scene-6-previous/lipsync-ishida-and-vera-you-grew-up-here-1.mp4) | 3.7 s | 1.4 MB | 1920×1080 | no | replaced (nw_b127), 20 Dec 2026, by take 1 | The form slid across. The first two pieces of the 12 Dec take `hw/dlb/s6b/take.mp4`, whose raw take isn't kept; its pieces 3–5 are below. |
| [`lipsync-ishida-and-vera-you-grew-up-here-2.mp4`](scene-6-previous/lipsync-ishida-and-vera-you-grew-up-here-2.mp4) | 4.7 s | 1.4 MB | 1920×1080 | no | replaced (nw_b128), 20 Dec 2026, by take 1 | Ishida: "Name. Height. What she was wearing, if you know." |
| [`lipsync-ishida-and-vera-you-grew-up-here-3.mp4`](scene-6-previous/lipsync-ishida-and-vera-you-grew-up-here-3.mp4) | 7.0 s | 1.9 MB | 1920×1080 | no | replaced (nw_b129), 20 Dec 2026, by take 2a | The two-shot: she fills in the form; Ishida reads it upside down. Pieces 3–5 of `hw/dlb/s6b/take.mp4`. |
| [`lipsync-ishida-and-vera-you-grew-up-here-4.mp4`](scene-6-previous/lipsync-ishida-and-vera-you-grew-up-here-4.mp4) | 8.7 s | 2.4 MB | 1920×1080 | no | replaced (nw_b129~fc1), 20 Dec 2026, by take 2a | Ishida mirrored (the window on his right). |
| [`lipsync-ishida-and-vera-you-grew-up-here-5.mp4`](scene-6-previous/lipsync-ishida-and-vera-you-grew-up-here-5.mp4) | 8.4 s | 2.2 MB | 1920×1080 | no | replaced (nw_b129~fc2), 20 Dec 2026, by take 2a | The two-shot again: she writes, Ishida waits. |
| [`lipsync-vera-she-was-four-she-doesn-t-remember-him.mp4`](scene-6-previous/lipsync-vera-she-was-four-she-doesn-t-remember-him.mp4) | 2.9 s | 0.7 MB | 1920×1080 | no | replaced (nw_b137~fc1), 20 Dec 2026, by take 2b | Vera: "She was four. She doesn't remember him." The window straight behind her. |
| [`ltx-passport-photo.mp4`](scene-6-previous/ltx-passport-photo.mp4) | 8.4 s | 2.9 MB | 1920×1080 | yes | replaced (nw_b141), 20 Dec 2026, by take 2b's own insert | The passport photo held up, from Vera's side (LTX 2 Fast). The raw take is `motion-clips/run141-ltx.mp4`. |
| [`lipsync-vera-she-gave-me-two.mp4`](scene-6-previous/lipsync-vera-she-gave-me-two.mp4) | 6.1 s | 2.7 MB | 1920×1080 | no | replaced (nw_b141~fc1), 20 Dec 2026, by take 2b | Vera: "She gave me two when she renewed. In case." The window straight behind her. |
| [`lipsync-ishida-did-she-mention-kanda-friends-there-work.mp4`](scene-6-previous/lipsync-ishida-did-she-mention-kanda-friends-there-work.mp4) | 3.6 s | 0.8 MB | 1920×1080 | no | replaced (nw_b151~fc1), 20 Dec 2026, by take 3 | Ishida: "Did she mention Kanda? Friends there? Work?" Mirrored (the window on his right). |

## happywan-scene-10

HappyWan (`happy-wan`, 720p, Route 2) takes of scene 10, Vera and Jack's first meeting (26 Dec 2026, 51,505 credits): the shots that were still pictures. Planned in the 3D office (`greybox-guides/office-s10-takes.jpg`); sheets, prompts and tracks are `plans-and-sketches/office-*`. These are the raw takes. The film plays them repaired without credits (`plans-and-sketches/fix-scripts/`, `office-*.py`), above all with Mara's passport photo on the desk (the user: "should have passport photo there too - cos he wouldn't recognise her").

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s10-office-A-the-bird-clip-24s.mp4`](happywan-scene-10/s10-office-A-the-bird-clip-24s.mp4) | 24.0 s | 18.7 MB | 1280×720 | yes | raw; the film uses 562 of its 577 frames, with the passport photo added | `lipsync-vera-and-jack-she-was-in-that-bar-1` |
| ↳ | | | | | Take A (14,543 credits), `nw_b241`: the red bird clip put on the desk, "Is it yours too?", the envelope of photographs. | |
| [`s10-office-B1-the-photograph-13s.mp4`](happywan-scene-10/s10-office-B1-the-photograph-13s.mp4) | 13.0 s | 9.6 MB | 1280×720 | yes | raw; in the film with the right photo-booth sheet and the passport photo | `jack-lifts-the-photograph-1`, `-2`, `lipsync-vera-and-jack-ten-thousand-yen-a-day-1` |
| ↳ | | | | | Take B1 (7,877 credits), `nw_b259`, `nw_b260` and the start of `nw_b261`: he lifts the family photograph; "I'm sorry."; "It was a long time ago." The photo-booth sheet, given in words only, came out as one row of five. | |
| [`s10-office-B2-ten-thousand-yen-18s.mp4`](happywan-scene-10/s10-office-B2-ten-thousand-yen-18s.mp4) | 18.0 s | 13.9 MB | 1280×720 | yes | raw; its first two frames flash a reference picture, so the film starts after them | `lipsync-vera-and-jack-ten-thousand-yen-a-day-1`, `-2` |
| ↳ | | | | | Take B2 (10,907 credits), the rest of `nw_b261` and `nw_b266`: his terms, "So you'll look.", "I'll look."; she gathers her photographs and the clip. | |
| [`s10-office-C-at-the-door-25s.mp4`](happywan-scene-10/s10-office-C-at-the-door-25s.mp4) | 25.0 s | 18.7 MB | 1280×720 | yes | raw; in the film with the passport photo left on the desk | `lipsync-vera-and-jack-ten-thousand-yen-a-day-3`, `vera-leaves-jacks-office` |
| ↳ | | | | | Take C (15,148 credits), `nw_b270` and `nw_b277`: she turns back at the door; "Was she alive?"; she goes down the stairs. | |
| [`s10-office-D-the-lighter-5s.mp4`](happywan-scene-10/s10-office-D-the-lighter-5s.mp4) | 5.0 s | 4.1 MB | 1280×720 | yes | raw; in the film without the flame | `jack-and-the-lighter` |
| ↳ | | | | | Take D (3,030 credits), `nw_b229`: Jack alone with the lighter and the rice ball. The prompt said no flame, but the lighter flashed one for single frames. | |

## scene-10-previous

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`lipsync-vera-so-you-ll-look.mp4`](scene-10-previous/lipsync-vera-so-you-ll-look.mp4) | 1.5 s | 0.5 MB | 1920×1080 | no | replaced (nw_b266), 26 Dec 2026, by take B2 | Vera: "So you'll look." It played over the shot's first 41 frames; the rest was a still. |

## happywan-inn

HappyWan (`happy-wan`, 720p) takes of the roadside inn, each made from the empty rooms and the cast heads on plain grey (Route 2), with one track of the exchange. The film doesn't hold these whole. The inn's other takes are in the film whole, so they aren't kept twice (see the list at the bottom).

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`inn-take-C-b778-b783-back-porch-30s.mp4`](happywan-inn/inn-take-C-b778-b783-back-porch-30s.mp4) | 30.0 s | 27.8 MB | 1280×720 | yes | longer than the film's copy (30.0 s; the film uses its first 15.2 s) | `lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-1` to `-4` |
| ↳ | | | | | Jack and Mrs. Noda at the back door and on the porch. The film uses its first 15.17 s, over nw_b778 to nw_b780~fc1. Its porch shot over nw_b783 was replaced by the retake C4 on 12 Dec 2026, because Jack took the cigarettes Mrs. Noda offered (the user: "careful with prompting because jack took the cigarettes"). Generation `D2Bmv1bxFYANWBsIlC7a`. | |
| [`inn-take-B2b-b770-b776-call-end-19s.mp4`](happywan-inn/inn-take-B2b-b770-b776-call-end-19s.mp4) | 19.0 s | 13.5 MB | 1280×720 | yes | longer than the film's copy (19.0 s; the film uses its last 13.0 s) | `lipsync-jack-and-vera-come-back-safe-anyway-1` to `-4` |
| ↳ | | | | | The end of the phone call: Jack's close-up, Vera's close-up, the lobby as the line goes dead. The film uses it from 6.0 s, over nw_b773 to nw_b776. Its first shot, over Jack's shoulder at the payphone (nw_b770), shows two Jacks, so it isn't in the film. Made after the whole 38 s call (B2) timed out. Generation `bRUjoIYo8nk0rSpQvKK4`. | |
| [`inn-take-E-b789-b802-raid-opening-21s.mp4`](happywan-inn/inn-take-E-b789-b802-raid-opening-21s.mp4) | 21.0 s | 19.4 MB | 1280×720 | yes, with music in it | two of its shots are in the film since 26 Dec 2026, muted; the rest is left out (the user: "forget masks because it dont work") | `alive-inn-raid-jack-wakes`, `alive-inn-raid-the-receipts` |
| ↳ | | | | | The raid begins: four black cars box in Jack's saloon, Jack wakes, five masked men through the curtain gap, he takes the receipts, two men walk into the lobby on Mr. Noda. The action was rewritten from the boards, which don't play in order (the user: "the pics dont really make sense in the way they play in scene… can rewrite"). Mr. Noda's "We're closed —" came at 15.6 s. It was installed, then taken out before the merge: the masked men don't work. In the film: Jack wakes (from frame 97, over `nw_cut_inn-raid_b1`) and he takes the receipts (frames 308 to 355, over `_b4`). **Its own sound has music under it, though the prompt said "No music"** (the user: "one has music on"), so the film uses only its paper noise, filtered (`raid-receipts.mp3`, `fc_sfx_57`; `plans-and-sketches/fix-scripts/raid-receipts-sound.py`). Generation `fdRgzeixLce1i5Nvn8ca`. | |
| [`raid-take-2-lobby-12s.mp4`](happywan-inn/raid-take-2-lobby-12s.mp4) | 12.0 s | 10.1 MB | 1280×720 | yes | in the film since 26 Dec 2026, whole but muted, in five pieces and with its masks mended: this is the raw take with its own sound | `lipsync-mrnoda-the-raid-in-the-lobby-1` to `-5` |
| ↳ | | | | | The lobby, five shots over `nw_cut_inn-raid_b5`, `nw_b802`, `_b7`, `_b8`, `_b9`: two masked men come in on Mr. Noda asleep; "We're closed"; the leader fires into the ceiling; the key case's glass falls; he climbs the stairs. **With a picture of the costume the masks held in every shot.** New shots start on frames 78, 141, 198 and 241 (24 a second). Mr. Noda speaks from 4.91 s, half a second after the track, with his lips on his own voice: the film's line sits there. The film plays its own sound under the music (`public/film/sfx/festival/raid-lobby.mp3`, `fc_sfx_56`), without his line and with the boots lifted, in place of the film's burst and glass (`plans-and-sketches/fix-scripts/raid-lobby-sound.py`). The masks had a tiny mouth hole the picture hasn't: painted out in shots 1 and 3 (`raid-lobby-masks.py` there, no credits). Left as they are: the gun is in frame in the ceiling shot, most keys stay on their hooks. Prompt, track and sheet: `plans-and-sketches/inn-raid/take-2-*`. Generation `8Rj6TsmCDfSFU98xRhIK`, 7,271 credits. | |
| [`raid-take-7-truck-12s.mp4`](happywan-inn/raid-take-7-truck-12s.mp4) | 12.0 s | 13.0 MB | 1280×720 | yes | in the film since 26 Dec 2026, muted, without its first pedal shot: this is the raw take with its own sound | `lipsync-jack-in-the-truck-1` to `-4` |
| ↳ | | | | | Jack in the truck, six shots over `nw_cut_inn-raid_b30`, `_b31`, `nw_b847`, `_b33`; new shots start on frames 67, 112, 142, 222 and 252 (24 a second). Made from the empty cab and his cast head, not from the old picture of the hand on the key (the user: "maybe redo in the car not using the original image", "cos his foot is not on the gas"). The film's cut of it is `plans-and-sketches/fix-scripts/truck-recut.py`: shot 2 is left out, because his shoe pumps the floor beside the gas pedal; shot 3 ends 6 frames early, and a small orange flash beyond the gate is painted out of it. **His lips say the line 0.95 s after the track:** they close on the m's at 7.71 and 8.81 s, so the film's line starts at 6.90 s. No music in its sound. The film plays its own starter, engine and glass on the picture's times (`raid-truck.mp3`, `fc_sfx_58`; `plans-and-sketches/inn-raid/take-7-track.py --film`). Generation `w2Zh5j5efUC1Rr7kZiQR`. | |
| [`raid-take-1-arrive-9s.mp4`](happywan-inn/raid-take-1-arrive-9s.mp4) | 9.0 s | 9.1 MB | 1280×720 | yes | in the film since 27 Dec 2026, muted, in three pieces: this is the raw take with its own sound | `the-men-arrive-1` to `-3` |
| ↳ | | | | | They arrive, three shots for `nw_b789`, `nw_cut_inn-raid_b2` and `_b3`; new shots start on frames 93 and 160 (24 a second). Three black cars turn in off the road past Jack's cream car; two masked men walk to the door, seen from his dark room; at the door, a third stops and looks into his car. Made from the car park with the film's own inn and Jack's own car (`sets/inn-car-park-night/`) and the costume. The inn, the cars, the masks (closed wool, only the eyes) and the count are right in every shot, the guns stay low, and it has no music. It made its own rain, engines and car doors instead of playing the track, with hardly any gravel: the film plays them with its own gravel under them (`raid-arrive.mp3`, `fc_sfx_61`; `plans-and-sketches/fix-scripts/raid-arrive-sound.py`). The film leaves out frames 147 to 159, where the two men had got further than they are when shot 3 opens. Prompt, track and sheet: `plans-and-sketches/inn-raid/take-1*`. Generation `mfJtmRL5VR65XXMt4oQq`, 5,453 credits. | |
| [`raid-take-3a-upstairs-8s.mp4`](happywan-inn/raid-take-3a-upstairs-8s.mp4) | 8.0 s | 8.0 MB | 1280×720 | yes | in the film since 28 Dec 2026, whole but muted, in four pieces: this is the raw take with its own sound | `raid-to-the-bath-1` to `-4` |
| ↳ | | | | | Upstairs, four shots over `nw_cut_inn-raid_b10` to `_b13`; new shots start on frames 49, 96 and 130 (24 a second). Jack runs down the dark corridor to the lit bathroom; toward us as the burst comes through the paper screens beside him; bolts the door; stands in the empty tub and forces the stuck window. Right the first time: one Jack, one corridor both ways, no gun in his hands, no music. The film plays its own sound (`raid-to-the-bath.mp3`, `fc_sfx_62`). 4,848 credits. |
| [`raid-take-3b-outside-7s.mp4`](happywan-inn/raid-take-3b-outside-7s.mp4) | 7.0 s | 8.2 MB | 1280×720 | yes | in the film since 28 Dec 2026, mended by hand and muted, in two pieces: this is the raw take with its own sound | `raid-out-of-the-window-1`, `-2` |
| ↳ | | | | | Outside, three shots over `nw_cut_inn-raid_b14` and `_b15`; new shots start on frames 63 and 140. He comes through the glass onto the tin roof; slides, hangs from the gutter and drops beside the back door while a masked man leans out over him; his face against the wall. **The back door has no window in it,** because the picture it was sent (`back-door-and-window.jpg`) has none, and the film's has one: the pane, the handle's side and the hinge were put right by hand (`plans-and-sketches/fix-scripts/raid-door-pane.py`). The masked man's head was under the film's black bar, so the picture was moved down (`scripts/festival/fit-to-take/reframe.py`). Its own sound: `raid-out-of-the-window.mp3`, `fc_sfx_63`. 4,242 credits. |
| [`raid-take-4a-kitchen-12s.mp4`](happywan-inn/raid-take-4a-kitchen-12s.mp4) | 12.0 s | 11.1 MB | 1280×720 | yes | in the film since 28 Dec 2026, mended by hand and muted, in four pieces: this is the raw take with its own sound | `lipsync-jack-and-mrsnoda-ill-get-him-1` to `-4` |
| ↳ | | | | | The kitchen and the pantry, four shots over `nw_cut_inn-raid_b16`, `nw_b817`, `nw_b818`, `nw_b819`; new shots start on frames 81, 160 and 214. Jack slips in at the back door and gives Mrs. Noda his hand; "Stay. Whatever you hear." (3.8 to 5.8 s); "My husband" (7.05 to 7.95 s); "I'll get him." (9.85 to 10.7 s) and the pantry door shuts to black. The lips are on the track to the millisecond. **A second Jack stands on the right of Mrs. Noda's close shot,** though the prompt said nobody else is in the frame: the pantry's own open door was painted over him (`plans-and-sketches/fix-scripts/raid-one-jack.py`). Re-framed for the black bars. The take only played the track back, so the film's bed was built again from the same recordings (`raid-kitchen-sound.py`, `raid-kitchen.mp3`, `fc_sfx_64`). 7,271 credits. |
| [`raid-take-4b-pantry-6s.mp4`](happywan-inn/raid-take-4b-pantry-6s.mp4) | 6.0 s | 4.2 MB | 1280×720 | yes | in the film since 28 Dec 2026, re-framed and muted, in two pieces: this is the raw take with its own sound | `lipsync-jack-im-sorry-in-the-pantry-1`, `-2` |
| ↳ | | | | | "I'm sorry.", two shots over `nw_cut_inn-raid_b26` and `nw_b837`; the second starts on frame 61. The old couple hold each other in the dark pantry and look up; Jack in the pantry's doorway says it (3.7 to 4.5 s) and goes. One Jack, the couple's faces and clothes right, no music. **He speaks about a second after the track:** the film's line was moved to his lips (`clipPatches`, 948 ms). His head was under the film's black bar, so shot 2 was moved down (`scripts/festival/fit-to-take/reframe.py`). The film's sound was built again from its own recordings (`plans-and-sketches/fix-scripts/raid-phone-sound.py`, `raid-phone-and-pantry.mp3`, `fc_sfx_65`). 3,636 credits. |
| [`raid-take-5a-the-fight-11s.mp4`](happywan-inn/raid-take-5a-the-fight-11s.mp4) | 11.0 s | 9.4 MB | 1280×720 | yes | in the film since 29 Dec 2026, mended by hand and muted, in five pieces: this is the raw take with its own sound | `raid-the-fight-1` to `-5` |
| ↳ | | | | | The fight in the dark lobby, five shots over `nw_cut_inn-raid_b20`, `_b21`, `_b22`, `nw_b830` and `_b24`; new shots start on frames 61, 100, 145 and 209 (24 a second). One masked man covers the lobby, Mr. Noda bent behind the counter; Jack puts the lights out (frame 75); four shots go wide over his head (107, 115, 121, 125); the drinks machine lights up behind the man (156) and he turns to it; Jack has him round the neck (218) and takes him down (245 to 251). Right the first time: one Jack with his own face and no gun, closed masks, no blood, the gun never pointed at anyone in frame, no music. Wrong, and mended by hand without credits (`plans-and-sketches/fix-scripts/raid-fight-fixes.py`): the corridor's lamps and the kitchen behind him stayed lit after the switch, and he wore a wristwatch in the struggle. The film plays its own bed (`raid-fight.mp3`, `fc_sfx_67`; `raid-fight-sound.py` there), with the take's own shots and struggle in it: the take fired one shot before its first flash. Generation `OgBhl829mRVPfO71bc51`, 6,665 credits. | |
| [`raid-take-5b-phone-5s.mp4`](happywan-inn/raid-take-5b-phone-5s.mp4) | 5.0 s | 3.4 MB | 1280×720 | yes | in the film since 28 Dec 2026, whole but muted, in two pieces: this is the raw take with its own sound | `raid-the-phone-rings-1`, `-2` |
| ↳ | | | | | The payphone rings in the dark lobby, nobody there: the phone and the key case over `nw_cut_inn-raid_b25`, the whole lobby over `_b37`; the second starts on frame 53. Right the first time, readable though it is dark. **It rang its own bell, unevenly, not the track's:** the film rings its own bell on the frames where the receiver trembles (`raid-phone-sound.py`; `raid-phone-and-pantry.mp3`, `fc_sfx_65`, and `raid-still-ringing.mp3`, `fc_sfx_66`), in place of `phone.mp3` and `phone-distant.mp3`. 3,030 credits. |
| [`raid-take-6a-yard-5s.mp4`](happywan-inn/raid-take-6a-yard-5s.mp4) | 5.0 s | 7.1 MB | 1280×720 | yes | in the film since 27 Dec 2026, whole but muted, in two pieces: this is the raw take with its own sound | `jack-crosses-the-yard-1`, `-2` |
| ↳ | | | | | Jack crosses the yard, two shots over `nw_cut_inn-raid_b28` and `_b29`; the second starts on frame 54 (24 a second). He runs at us from the dark back door, the third masked man comes round the shed and fires, and Jack drops behind the pickup as the holes open over his head. Made from the empty yard, his cast pictures and the costume. It kept the track's sound to the millisecond, with a splash and a grunt of its own as he drops, and no music: the film plays that sound (`raid-yard-1.mp3`, `fc_sfx_59`; `plans-and-sketches/fix-scripts/raid-yard-sound.py`) in place of its burst and hits. Nobody asked for the few sparks at the shed and over the truck. Prompt, track and sheet: `plans-and-sketches/inn-raid/take-6*`. Generation `rAWS9cpPSXNsSlqltIHp`, 3,030 credits. | |
| [`raid-take-6b-gate-9s.mp4`](happywan-inn/raid-take-6b-gate-9s.mp4) | 9.0 s | 9.8 MB | 1280×720 | yes | in the film since 27 Dec 2026, mended by hand and muted, in three pieces: this is the raw take with its own sound | `lipsync-maskedleader-hes-gone-1` to `-3` |
| ↳ | | | | | Jack breaks the gate and gets away, three shots over `nw_cut_inn-raid_b34`, `_b35` and `nw_b854`; new shots start on frames 56 and 121 (24 a second). Good: the crash, the three masked men with their guns low, the leader's eyes, the phone, the inn behind him. Wrong, and mended by hand without credits (`plans-and-sketches/fix-scripts/raid-gate-fix.py`): the inn's porch was lit, the pickup was grey, the wounded man's hand was bare, the blurred man's mask had a mouth hole, a lamp shone behind the leader's hand. **Wrong still: the pickup is a late-1990s one with a longer cab** (the film's is a square 1980s one): its picture showed it half hidden behind the gate, so the model made up the rest. The line is the film's own, its pause 0.33 s longer to fit his jaw. The film plays the take's crash, engine and rain (`raid-yard-2.mp3`, `fc_sfx_60`). Generation `VEXs5rj7UpeuTYYnZna0`, 5,453 credits. | |
| [`raid-take-8-drive-away-12s.mp4`](happywan-inn/raid-take-8-drive-away-12s.mp4) | 12.0 s | 11.3 MB | 1280×720 | yes | in the film since 29 Dec 2026, mended by hand and muted, in two pieces: this is the raw take with its own sound | `raid-the-drive-away-1`, `-2` |
| ↳ | | | | | Jack drives away, six shots over `nw_b856` and `nw_b859`; new shots start on frames 54, 102, 128, 190 and 224 (24 a second). The road through the broken glass, the truck on the left; his face, his eyes go up to the mirror; the mirror, nobody behind him; the receipts come out of his coat (6.5 s) and he breathes out; the receipts, readable: "KATO RENTAL LOCKERS UENO, No. 114"; his face, closer, as the thought comes. Right the first time: one Jack, the hole and its cracks right of the wheel, the cut above his left eyebrow in every shot, the old cab, no music. Wrong, and mended by hand without credits (`plans-and-sketches/fix-scripts/drive-mirror.py`): the mirror showed the road the wrong way round, as if he had been driving on the right. The film plays the track's bed moved to the take's own times (`raid-drive-away.mp3`, `fc_sfx_68`; `plans-and-sketches/drive-away/track.py --film`). Generation `2gIe8vEWbgzKLUmOzov9`, 7,271 credits. | |

## inn-previous

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`jack-come-on-come-on.mp4`](inn-previous/jack-come-on-come-on.mp4) | 4.5 s | 1.8 MB | 1920×1080 | no | replaced (`nw_b847`), 26 Dec 2026, by the raid's take 7 | Jack at the wheel: "Come on. Come on." Two parked cars show behind him, where the yard is empty, and the user missed the ignition and his foot on the gas. |
| [`mrs-noda-my-husband.mp4`](inn-previous/mrs-noda-my-husband.mp4) | 3.7 s | 0.9 MB | 1920×1080 | no | replaced (`nw_b818`), 28 Dec 2026, by the raid's take 4a | Mrs. Noda close: "My husband." Another kitchen, too small and too light, and not the pantry he has just put her in. |

## happywan-tests

HappyWan (`happy-wan`, 720p) takes of scene 98, the rooftop (12 Dec 2026), made from the shots' own boards and one track of the exchange (ElevenLabs flow `H4VmSQvv1nmLskgpaaYh`). **In the film since 31 Dec 2026** (the user: "add rooftop takes"), over nw_b1617 to nw_b1632's first frames and nw_b1637 to nw_b1648, by `plans-and-sketches/rooftop/install.py`: the raw takes stay here because they're longer than the film's copies, and for an upscale. Two 45 s takes of the same scene timed out on ElevenLabs and made nothing.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s98-b1617-b1622-take1-30s.mp4`](happywan-tests/s98-b1617-b1622-take1-30s.mp4) | 30.0 s | 24.6 MB | 1280×720 | yes | raw; in the film |  |
| ↳ | | | | | Take 1, over nw_b1617 and nw_b1622 up to its frame 397 (split the shot there; take 2 covers the rest). Only Vera's first shot was out: its lips say every word, 1 to 1.7 s late, so her words were moved onto them, at no cost. Generation `YEBNIaNQbWvVXJQAnHQZ`. | |
| [`s98-b1617-b1622-take1-30s-vera-resynced.mp4`](happywan-tests/s98-b1617-b1622-take1-30s-vera-resynced.mp4) | 30.0 s | 11.3 MB | 1280×720 | yes | left out: the re-synced lips mumble |  |
| ↳ | | | | | Take 1 with its first 12.5 s replaced by the Sync 2 Pro re-sync below, spliced at frame 280. | |
| [`s98-take1-first-12.5s-sync2pro.mp4`](happywan-tests/s98-take1-first-12.5s-sync2pro.mp4) | 12.5 s | 4.7 MB | 1280×720 | yes | the re-sync used in the fixed take 1 |  |
| ↳ | | | | | Sync 2 Pro's re-sync of take 1's first 12.5 s. Generation `eHaoFAAsqDWRLxtCZsjr` (3,155 credits). | |
| [`s98-b1622-b1627-take2-15s.mp4`](happywan-tests/s98-b1622-b1627-take2-15s.mp4) | 15.0 s | 12.7 MB | 1280×720 | yes | raw; in the film |  |
| ↳ | | | | | Take 2, over the end of nw_b1622 (nw_b1622~fc1) and nw_b1627. Generation `BC8sGP27qHBy4I1NAytr`. | |
| [`s98-b1637-b1648-take3-33s.mp4`](happywan-tests/s98-b1637-b1648-take3-33s.mp4) | 33.0 s | 28.6 MB | 1280×720 | yes | raw; in the film |  |
| ↳ | | | | | Take 3, over nw_b1637 to nw_b1648; it replaced `alive-s98-they-watch-it-pass`, kept here. Cuts at 2.92, 7.17 and 21.92 s (asked for 2.9, 7.1 and 21.9), and its sound is the track. Generation `GWQGXxbayR8itqQtJrAF` (9,998 credits). | |
| [`alive-s98-they-watch-it-pass.mp4`](happywan-tests/alive-s98-they-watch-it-pass.mp4) | 10.8 s | 5 MB | 1920×1080 | no | replaced (`nw_b1648`), 31 Dec 2026, by take 3 | |

Also here: `s98-jack-left-nano-banana-a.jpg` and `s98-jack-left-nano-banana-b.jpg`, two Nano Banana 3 edits of a scene 98 board with Jack moved to the left, made as references for these takes.

## minimax-batch-5

MiniMax H3 takes sent to the user for review in December 2026, still waiting for a verdict. None is in the film yet.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`1-s44-b818-mrs-noda.mp4`](minimax-batch-5/1-s44-b818-mrs-noda.mp4) | 9.4 s | 12.1 MB | 1344×768 | yes | not found in the film |  |
| [`2-raid-b847-jack-truck.mp4`](minimax-batch-5/2-raid-b847-jack-truck.mp4) | 10.1 s | 17.2 MB | 1344×768 | yes | not found in the film |  |
| [`2-raid-b847-jack-truck-no-cars.mp4`](minimax-batch-5/2-raid-b847-jack-truck-no-cars.mp4) | 10.1 s | 14.9 MB | 1344×768 | yes | the same clip with the two cars behind him painted out. **Turned down by the user, 26 Dec 2026:** "maybe redo in the car not using the original image", "cos his foot is not on the gas"; its ignition can't be heard either. Take 7 of the raid's plan takes its place | |
| [`3-song-b1226-you-knew.mp4`](minimax-batch-5/3-song-b1226-you-knew.mp4) | 5.2 s | 7.0 MB | 1344×768 | yes | not found in the film |  |
| [`4-song-b1237-waiting.mp4`](minimax-batch-5/4-song-b1237-waiting.mp4) | 14.4 s | 19.4 MB | 1344×768 | yes | not found in the film |  |
| [`5-s82a-b1412-ill-go.mp4`](minimax-batch-5/5-s82a-b1412-ill-go.mp4) | 11.5 s | 11.0 MB | 1344×768 | yes | not found in the film |  |
| [`6-s25a-b644-sister.mp4`](minimax-batch-5/6-s25a-b644-sister.mp4) | 12.2 s | 13.2 MB | 1344×768 | yes | not found in the film |  |
| [`8-s20-b509-letter-down.mp4`](minimax-batch-5/8-s20-b509-letter-down.mp4) | 5.2 s | 2.4 MB | 1344×768 | yes | not found in the film |  |
| [`9-s20-b526-letter-back.mp4`](minimax-batch-5/9-s20-b526-letter-back.mp4) | 5.2 s | 2.1 MB | 1344×768 | yes | not found in the film |  |

## minimax-route-2-tests

15 s MiniMax H3 test takes made from only the room and the characters (7 Dec 2026). A was left out of the film; C is in it, but its last 0.4 s isn't. B is in the film whole, so it isn't kept twice.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`A-s69-hive-passage.mp4`](minimax-route-2-tests/A-s69-hive-passage.mp4) | 15.1 s | 24.4 MB | 1344×768 | yes | not found in the film |  |
| ↳ | | | | | Jack and Mara in the Hive (scene 69). The user left it out (Dec 2026): its last shot took s70-02's street, and they stand. ElevenLabs generation `U2P9elYIhXF5VX9zyjEw`, flow `GNjWF52EEzMxE3M9ROKD`. | |
| [`C-s72-the-call.mp4`](minimax-route-2-tests/C-s72-the-call.mp4) | 15.1 s | 15.9 MB | 1344×768 | yes | longer than the film's copy (15.1 s; the film uses 14.7 s) | `lipsync-vera-the-call-from-ishida-1`, `lipsync-vera-the-call-from-ishida-2` |
| ↳ | | | | | Vera takes Ishida's call (scene 72). In the film as `lipsync-vera-the-call-from-ishida-1` and `-2`, which use its first 14.67 s. Generation `IhCHo8MjCVjYenwFCZzp`, same flow. | |

## minimax-batch-4

MiniMax H3, batch four: takes left out, alternates, and takes longer than the film's copy.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s25a-b636.mp4`](minimax-batch-4/s25a-b636.mp4) | 11.5 s | 9.5 MB | 1344×768 | yes | not found in the film |  |
| [`s25a-b644-B.mp4`](minimax-batch-4/s25a-b644-B.mp4) | 9.4 s | 7.4 MB | 1344×768 | yes | longer than the film's copy (9.4 s; the film uses 8.9 s) | `lipsync-jack-and-vera-she-sounds-like-she-was-right` |
| [`s29-b728-A.mp4`](minimax-batch-4/s29-b728-A.mp4) | 12.2 s | 9.1 MB | 1344×768 | yes | not found in the film | `lipsync-jack-and-mrssakai-every-january` |
| [`s60-b985.mp4`](minimax-batch-4/s60-b985.mp4) | 11.5 s | 9.6 MB | 1344×768 | yes | longer than the film's copy (11.5 s; the film uses 10.9 s) | `lipsync-mara-she-was-right-there` |
| [`s60-b991-B.mp4`](minimax-batch-4/s60-b991-B.mp4) | 11.5 s | 12.1 MB | 1344×768 | yes | longer than the film's copy (11.5 s; the film uses 10.6 s) | `lipsync-mara-i-want-my-sister` |
| [`s60-b996-B.mp4`](minimax-batch-4/s60-b996-B.mp4) | 7.3 s | 8.7 MB | 1344×768 | yes | longer than the film's copy (7.3 s; the film uses 6.7 s) | `lipsync-mara-and-jack-and-then` |

## minimax-batch-3

MiniMax H3, batch three: as above.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s10-b224.mp4`](minimax-batch-3/s10-b224.mp4) | 6.6 s | 8.1 MB | 1344×768 | yes | not found in the film | `s10-the-railway-building` |
| [`s22-b551-B.mp4`](minimax-batch-3/s22-b551-B.mp4) | 9.4 s | 10.4 MB | 1344×768 | yes | not found in the film | `lipsync-vera-he-was-different-here` |
| [`s23-b593.mp4`](minimax-batch-3/s23-b593.mp4) | 5.2 s | 6.8 MB | 1344×768 | yes | not found in the film |  |

## minimax-batch-2

MiniMax H3, batch two: as above.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s14a-b396-A.mp4`](minimax-batch-2/s14a-b396-A.mp4) | 11.5 s | 9.8 MB | 1344×768 | yes | not found in the film |  |
| [`s14a-b396-B.mp4`](minimax-batch-2/s14a-b396-B.mp4) | 8.0 s | 9.0 MB | 1344×768 | yes | not found in the film |  |
| [`s14a-b411-B.mp4`](minimax-batch-2/s14a-b411-B.mp4) | 11.5 s | 10.3 MB | 1344×768 | yes | not found in the film |  |
| [`s14a-b423.mp4`](minimax-batch-2/s14a-b423.mp4) | 15.1 s | 19.9 MB | 1344×768 | yes | not found in the film |  |
| [`s22-b555-B.mp4`](minimax-batch-2/s22-b555-B.mp4) | 11.5 s | 11.7 MB | 1344×768 | yes | longer than the film's copy (11.5 s; the film uses 11.0 s) | `lipsync-jack-and-vera-i-threw-it-in-the-bin` |
| [`s23-b580-A.mp4`](minimax-batch-2/s23-b580-A.mp4) | 13.7 s | 14.9 MB | 1344×768 | yes | longer than the film's copy (13.7 s; the film uses 13.2 s) | `lipsync-jack-and-ishida-the-shiohama-fire` |
| [`s23-b580-B.mp4`](minimax-batch-2/s23-b580-B.mp4) | 11.5 s | 12.2 MB | 1344×768 | yes | longer than the film's copy (11.5 s; the film uses 10.6 s) | `lipsync-ishida-he-had-cancer` |
| [`s23-b580-C.mp4`](minimax-batch-2/s23-b580-C.mp4) | 8.0 s | 8.4 MB | 1344×768 | yes | not found in the film | `lipsync-jack-and-ishida-confess-what` |

## minimax-batch-1

MiniMax H3, the first batch: as above.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s14a-b423.mp4`](minimax-batch-1/s14a-b423.mp4) | 15.1 s | 19.4 MB | 1344×768 | yes | not found in the film |  |
| [`s26-b668.mp4`](minimax-batch-1/s26-b668.mp4) | 15.1 s | 21.0 MB | 1344×768 | yes | not found in the film |  |
| [`s4-voicemail-1.mp4`](minimax-batch-1/s4-voicemail-1.mp4) | 13.7 s | 9.9 MB | 1344×768 | yes | longer than the film's copy (13.7 s; the film uses 3.2 s) | `lipsync-vera-voicemail-its-me-again-1`, `lipsync-vera-voicemail-its-me-again-2` |

## model-tests

Model tests from November 2026. In the names: k4 Kling 4, k3pro Kling 3 Pro, k26pro Kling 2.6 Pro, ltx LTX 2 Fast, g and gem Gemini Omni, minimax MiniMax H3 Max; `ab-veo` is a Veo take tried against Kling.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`ab-veo.mp4`](model-tests/ab-veo.mp4) | 6.0 s | 1.2 MB | 1280×720 | no | not found in the film | `alive-s4-rain-on-the-glass` |
| [`g1-r13.mp4`](model-tests/g1-r13.mp4) | 3.0 s | 2.1 MB | 1280×720 | yes | not found in the film |  |
| [`g3-r17.mp4`](model-tests/g3-r17.mp4) | 3.0 s | 1.6 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `gemini-raid-unlit-lighter` |
| [`gem-r02.mp4`](model-tests/gem-r02.mp4) | 3.0 s | 1.9 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `gemini-raid-doors-close` |
| [`gem-r21.mp4`](model-tests/gem-r21.mp4) | 3.0 s | 2.0 MB | 1280×720 | yes | not found in the film |  |
| [`l1-final-ltx.mp4`](model-tests/l1-final-ltx.mp4) | 14.1 s | 4.7 MB | 1920×1080 | no | longer than the film's copy (14.1 s; the film uses 13.2 s) | `ltx-final-three-in-the-steam` |
| [`m1-final-minimax.mp4`](model-tests/m1-final-minimax.mp4) | 13.7 s | 11.8 MB | 1344×768 | yes | not found in the film |  |
| [`t2b-r03-k3pro.mp4`](model-tests/t2b-r03-k3pro.mp4) | 3.0 s | 2.5 MB | 1920×1080 | no | not found in the film |  |
| [`t2c-r03-k26pro.mp4`](model-tests/t2c-r03-k26pro.mp4) | 5.0 s | 10.2 MB | 1920×1080 | no | not found in the film |  |
| [`t3-r11-k4.mp4`](model-tests/t3-r11-k4.mp4) | 3.0 s | 1.8 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `kling-raid-main-switch` |
| [`t4-r13-k4.mp4`](model-tests/t4-r13-k4.mp4) | 3.0 s | 2.3 MB | 1280×720 | yes | not found in the film | `kling-raid-flashlights` |
| [`t5-r23-k4.mp4`](model-tests/t5-r23-k4.mp4) | 3.0 s | 2.7 MB | 1292×724 | yes | not found in the film |  |
| [`t6-r25-k4.mp4`](model-tests/t6-r25-k4.mp4) | 3.0 s | 3.3 MB | 1280×720 | yes | not found in the film |  |
| [`t7-r19r20.mp4`](model-tests/t7-r19r20.mp4) | 6.0 s | 6.5 MB | 1920×1080 | no | not found in the film |  |
| [`t8-r23r24.mp4`](model-tests/t8-r23r24.mp4) | 6.0 s | 6.0 MB | 1920×1076 | no | not found in the film |  |
| [`t9-r25-k3pro.mp4`](model-tests/t9-r25-k3pro.mp4) | 3.0 s | 4.1 MB | 1920×1080 | no | not found in the film |  |

## motion-clips

Motion clips for shots without dialogue, mostly from November 2026, as the model returned them: alternates, and raw takes longer than the film's copy.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`a3-raw-s1-puddle-blood.mp4`](motion-clips/a3-raw-s1-puddle-blood.mp4) | 4.0 s | 3.5 MB | 1280×720 | no | not found in the film | `alive-s1-puddle-blood` |
| [`a3-raw-s1-purse-in-the-rain.mp4`](motion-clips/a3-raw-s1-purse-in-the-rain.mp4) | 4.0 s | 2.8 MB | 1280×720 | no | longer than the film's copy (4.0 s; the film uses 3.4 s) | `alive-s1-purse-in-the-rain` |
| [`a3-raw-s1-sedan-headlights.mp4`](motion-clips/a3-raw-s1-sedan-headlights.mp4) | 4.0 s | 3.0 MB | 1280×720 | no | longer than the film's copy (4.0 s; the film uses 3.2 s) | `alive-s1-sedan-headlights` |
| [`a3-raw-s1-vending-machine.mp4`](motion-clips/a3-raw-s1-vending-machine.mp4) | 4.0 s | 2.1 MB | 1280×720 | no | longer than the film's copy (4.0 s; the film uses 3.2 s) | `alive-s1-vending-machine` |
| [`a3-raw-s14a-shuttered-door.mp4`](motion-clips/a3-raw-s14a-shuttered-door.mp4) | 4.0 s | 1.6 MB | 1280×720 | no | not found in the film | `alive-s14a-shuttered-door` |
| [`a3-raw-s15-glass-towers.mp4`](motion-clips/a3-raw-s15-glass-towers.mp4) | 8.0 s | 2.1 MB | 1280×720 | no | longer than the film's copy (8.0 s; the film uses 7.0 s) | `alive-s15-glass-towers` |
| [`a3-raw-s16-narrow-corridor.mp4`](motion-clips/a3-raw-s16-narrow-corridor.mp4) | 6.0 s | 2.8 MB | 1280×720 | no | longer than the film's copy (6.0 s; the film uses 4.9 s) | `alive-s16-narrow-corridor` |
| [`a3-raw-s2-blue-glow.mp4`](motion-clips/a3-raw-s2-blue-glow.mp4) | 4.0 s | 1.6 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s2-blue-glow` |
| [`a3-raw-s25a-rain-on-the-window.mp4`](motion-clips/a3-raw-s25a-rain-on-the-window.mp4) | 6.0 s | 1.1 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s25a-rain-on-the-window` |
| [`a3-raw-s3-lit-window.mp4`](motion-clips/a3-raw-s3-lit-window.mp4) | 4.0 s | 1.3 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s3-lit-window` |
| [`a3-raw-s30-light-ahead.mp4`](motion-clips/a3-raw-s30-light-ahead.mp4) | 6.0 s | 3.4 MB | 1280×720 | no | longer than the film's copy (6.0 s; the film uses 4.8 s) | `alive-s30-light-ahead` |
| [`a3-raw-s31-the-inn.mp4`](motion-clips/a3-raw-s31-the-inn.mp4) | 4.0 s | 1.4 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s31-the-inn` |
| [`a3-raw-s5-flickering-tube.mp4`](motion-clips/a3-raw-s5-flickering-tube.mp4) | 6.0 s | 1.5 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s5-flickering-tube` |
| [`a3-raw-s7-detectives-room.mp4`](motion-clips/a3-raw-s7-detectives-room.mp4) | 6.0 s | 1.2 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s7-detectives-room` |
| [`a3-raw-s78-walkway.mp4`](motion-clips/a3-raw-s78-walkway.mp4) | 6.0 s | 1.4 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s78-walkway` |
| [`a3-raw-s84-the-bulb.mp4`](motion-clips/a3-raw-s84-the-bulb.mp4) | 6.0 s | 1.1 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s84-the-bulb` |
| [`a3-raw-s93-wipers.mp4`](motion-clips/a3-raw-s93-wipers.mp4) | 4.0 s | 1.8 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s93-wipers` |
| [`a3-raw-service-viaduct-dusk.mp4`](motion-clips/a3-raw-service-viaduct-dusk.mp4) | 6.0 s | 2.0 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-service-viaduct-dusk` |
| [`alive-raw-s1-sedan-headlights.mp4`](motion-clips/alive-raw-s1-sedan-headlights.mp4) | 4.0 s | 3.7 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s100-kaneko-steam.mp4`](motion-clips/alive-raw-s100-kaneko-steam.mp4) | 8.0 s | 2.9 MB | 1280×720 | no | not found in the film | `alive-s100-kaneko-steam` |
| [`alive-raw-s14a-headlights-swing.mp4`](motion-clips/alive-raw-s14a-headlights-swing.mp4) | 6.0 s | 4.9 MB | 1280×720 | no | not found in the film | `alive-s14a-headlights-swing` |
| [`alive-raw-s14a-train-behind.mp4`](motion-clips/alive-raw-s14a-train-behind.mp4) | 6.0 s | 4.0 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s14a-wipers.mp4`](motion-clips/alive-raw-s14a-wipers.mp4) | 6.0 s | 2.2 MB | 1280×720 | no | not found in the film | `alive-s14a-wipers` |
| [`alive-raw-s3-elevated-line.mp4`](motion-clips/alive-raw-s3-elevated-line.mp4) | 4.0 s | 1.4 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s3-elevated-line` |
| [`alive-raw-s30-only-thing-moving.mp4`](motion-clips/alive-raw-s30-only-thing-moving.mp4) | 6.0 s | 4.4 MB | 1280×720 | no | not found in the film | `alive-s30-only-thing-moving` |
| [`alive-raw-s5-flickering-tube.mp4`](motion-clips/alive-raw-s5-flickering-tube.mp4) | 6.0 s | 1.0 MB | 1280×720 | no | not found in the film | `alive-s5-flickering-tube` |
| [`alive-raw-s51-fortieth-floor.mp4`](motion-clips/alive-raw-s51-fortieth-floor.mp4) | 8.0 s | 3.9 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s61-under-the-expressway.mp4`](motion-clips/alive-raw-s61-under-the-expressway.mp4) | 4.0 s | 3.0 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s67-steam-street.mp4`](motion-clips/alive-raw-s67-steam-street.mp4) | 8.0 s | 5.8 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s71-bulbs-swing.mp4`](motion-clips/alive-raw-s71-bulbs-swing.mp4) | 4.0 s | 1.6 MB | 1280×720 | no | not found in the film | `alive-s71-bulbs-swing` |
| [`alive-raw-s71-windows-wake.mp4`](motion-clips/alive-raw-s71-windows-wake.mp4) | 8.0 s | 3.9 MB | 1280×720 | no | not found in the film | `alive-s71-windows-wake` |
| [`alive-raw-s95-taillights.mp4`](motion-clips/alive-raw-s95-taillights.mp4) | 8.0 s | 4.7 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-s98-train-passes.mp4`](motion-clips/alive-raw-s98-train-passes.mp4) | 6.0 s | 3.3 MB | 1280×720 | no | not found in the film |  |
| [`alive-raw-service-incense.mp4`](motion-clips/alive-raw-service-incense.mp4) | 6.0 s | 1.5 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-service-incense` |
| [`alive-raw-service-rain-on-window.mp4`](motion-clips/alive-raw-service-rain-on-window.mp4) | 6.0 s | 1.9 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-service-rain-on-window` |
| [`alive-raw-service-umbrellas.mp4`](motion-clips/alive-raw-service-umbrellas.mp4) | 6.0 s | 4.6 MB | 1280×720 | no | longer than the film's copy (6.0 s; the film uses 5.2 s) | `alive-service-umbrellas` |
| [`alive-s50-pickup-drives-on-right-hand.mp4`](motion-clips/alive-s50-pickup-drives-on-right-hand.mp4) | 4.5 s | 2.2 MB | 1920×1080 | no | in the film at 41:12 (`nw_b865`) until 28 Dec 2026. The pickup drives on the right and Japan drives on the left, so the film now plays its mirror image, `s50-pickup-keeps-left.mp4` | `s50-pickup-keeps-left` |
| [`chain-part1.mp4`](motion-clips/chain-part1.mp4) | 8.0 s | 2.5 MB | 1280×720 | no | not found in the film | `alive-s98-they-watch-it-pass` |
| [`chain-part2.mp4`](motion-clips/chain-part2.mp4) | 4.0 s | 1.0 MB | 1280×720 | no | may be the film's own take; small, so kept anyway | `alive-s98-they-watch-it-pass` |
| [`lane.mp4`](motion-clips/lane.mp4) | 6.1 s | 6.5 MB | 1920×1080 | yes | not found in the film |  |
| [`oldman.mp4`](motion-clips/oldman.mp4) | 4.0 s | 2.8 MB | 1280×720 | yes | not found in the film | `alive-s1-mara-walks-up-the-street`, `alive-s1-the-empty-crossing` |
| [`oldman2-stab_raw.mp4`](motion-clips/oldman2-stab_raw.mp4) | 4.0 s | 6.4 MB | 1920×1080 | no | raw download of a take in the film | `alive-s1-old-man-comes-in-from-the-road` |
| [`oldman2.mp4`](motion-clips/oldman2.mp4) | 4.0 s | 6.3 MB | 1920×1080 | no | not found in the film |  |
| [`run141-ltx.mp4`](motion-clips/run141-ltx.mp4) | 8.0 s | 3.2 MB | 1920×1080 | yes | not found in the film | `ltx-passport-photo` |
| [`s6-raw-rain-on-the-frosted-window.mp4`](motion-clips/s6-raw-rain-on-the-frosted-window.mp4) | 10.3 s | 2.5 MB | 1920×1080 | yes | longer than the film's copy (10.3 s; the film uses 1.58–10.08 s, past the camera's push-in; 21 Dec 2026, LTX 2 Fast) | `s6-rain-on-the-frosted-window` |
| [`train-before-after.mp4`](motion-clips/train-before-after.mp4) | 5.1 s | 0.7 MB | 1920×540 | yes | not found in the film |  |
| [`train-gemini-raw.mp4`](motion-clips/train-gemini-raw.mp4) | 10.0 s | 4.4 MB | 1280×720 | yes | not found in the film | `train-loop-alive` |
| [`train-test-move-clean.mp4`](motion-clips/train-test-move-clean.mp4) | 5.1 s | 1.0 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `train-loop-alive` |
| [`train-test-move.mp4`](motion-clips/train-test-move.mp4) | 5.1 s | 5.5 MB | 1920×1080 | yes | not found in the film |  |
| [`venc-raw-train.mp4`](motion-clips/venc-raw-train.mp4) | 5.1 s | 7.8 MB | 1280×720 | yes | raw download of a take in the film | `train-over-hands` |
| [`venc-raw-viaduct.mp4`](motion-clips/venc-raw-viaduct.mp4) | 5.1 s | 6.6 MB | 1280×720 | yes | raw download of a take in the film |  |

## lip-sync

Lip-sync takes from November and December 2026 that aren't wholly in the film: other takes of the same line, tests, and short takes that might be the film's own.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`au-raw-lipsync-jack-come-on-come-on.mp4`](lip-sync/au-raw-lipsync-jack-come-on-come-on.mp4) | 2.9 s | 0.9 MB | 1280×704 | yes | a shorter raw of the clip in `inn-previous/` | `inn-previous/jack-come-on-come-on` |
| [`au-raw-lipsync-mara-that-s-him.mp4`](lip-sync/au-raw-lipsync-mara-that-s-him.mp4) | 1.3 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-that-s-him` |
| [`au-raw-lipsync-mara-the-bar-his-voice.mp4`](lip-sync/au-raw-lipsync-mara-the-bar-his-voice.mp4) | 2.0 s | 0.5 MB | 1280×704 | yes | not found in the film | `lipsync-mara-the-bar-his-voice` |
| [`au-raw-lipsync-mrs-noda-my-husband.mp4`](lip-sync/au-raw-lipsync-mrs-noda-my-husband.mp4) | 1.8 s | 0.4 MB | 1280×704 | yes | a shorter raw of the clip in `inn-previous/` | `inn-previous/mrs-noda-my-husband` |
| [`au-raw-lipsync-okada-i-looked-no.mp4`](lip-sync/au-raw-lipsync-okada-i-looked-no.mp4) | 2.4 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-okada-i-looked-no` |
| [`au-raw-lipsync-okada-no.mp4`](lip-sync/au-raw-lipsync-okada-no.mp4) | 1.2 s | 0.2 MB | 1280×704 | yes | not found in the film | `lipsync-okada-i-looked-no` |
| [`au-raw-lipsync-vera-you-knew.mp4`](lip-sync/au-raw-lipsync-vera-you-knew.mp4) | 1.8 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-vera-you-knew` |
| [`fb-f5.mp4`](lip-sync/fb-f5.mp4) | 3.1 s | 1.8 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-listening-watches-the-officer` |
| [`hum-heygen.mp4`](lip-sync/hum-heygen.mp4) | 6.5 s | 4.8 MB | 1920×1080 | yes | not found in the film | `lipsync-vera-she-gave-me-two` |
| [`ls-raw-0.mp4`](lip-sync/ls-raw-0.mp4) | 4.1 s | 0.9 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-mara-switching-off-lights` |
| [`ls-raw-1.mp4`](lip-sync/ls-raw-1.mp4) | 1.6 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-not-tonight` |
| [`ls-raw-10.mp4`](lip-sync/ls-raw-10.mp4) | 3.6 s | 0.7 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-liar-it-was-mine` |
| [`ls-raw-2.mp4`](lip-sync/ls-raw-2.mp4) | 2.9 s | 0.3 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-she-was-four-she-doesn-t-remember-him` |
| [`ls-raw-3.mp4`](lip-sync/ls-raw-3.mp4) | 3.5 s | 0.4 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-ishida-did-she-mention-kanda-friends-there-work` |
| [`ls-raw-4.mp4`](lip-sync/ls-raw-4.mp4) | 2.3 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-jack-twenty-years-ishida` |
| [`ls-raw-5.mp4`](lip-sync/ls-raw-5.mp4) | 2.3 s | 0.3 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-because-nobody-knows-where-you-are` |
| [`ls-raw-6.mp4`](lip-sync/ls-raw-6.mp4) | 1.3 s | 0.2 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-mara-is-she-eating` |
| [`ls-raw-7.mp4`](lip-sync/ls-raw-7.mp4) | 1.8 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-did-he-kill-himself`, `lipsync-mara-what-happened` |
| [`ls-raw-8.mp4`](lip-sync/ls-raw-8.mp4) | 3.4 s | 0.5 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-i-trusted-him-i-m-so-sorry` |
| [`ls-raw-9.mp4`](lip-sync/ls-raw-9.mp4) | 2.9 s | 0.3 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-i-m-not-going-to-tell-you-it-wasn-t-your` |
| [`ls2-raw-1.mp4`](lip-sync/ls2-raw-1.mp4) | 1.5 s | 0.2 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-is-she-hurt` |
| [`ls2-raw-10.mp4`](lip-sync/ls2-raw-10.mp4) | 1.5 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-who-killed-him` |
| [`ls2-raw-11.mp4`](lip-sync/ls2-raw-11.mp4) | 1.8 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-i-have-to-tell-vera` |
| [`ls2-raw-12.mp4`](lip-sync/ls2-raw-12.mp4) | 2.0 s | 0.5 MB | 1280×704 | yes | not found in the film | `lipsync-jack-maybe-that-was-a-mistake` |
| [`ls2-raw-13.mp4`](lip-sync/ls2-raw-13.mp4) | 2.4 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-jack-in-the-car-we-have-to-move` |
| [`ls2-raw-14.mp4`](lip-sync/ls2-raw-14.mp4) | 2.1 s | 0.3 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-last-night-she-had-noodles` |
| [`ls2-raw-15.mp4`](lip-sync/ls2-raw-15.mp4) | 2.6 s | 0.4 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-that-s-not-the-same-as-saying-she-isn-t` |
| [`ls2-raw-2.mp4`](lip-sync/ls2-raw-2.mp4) | 1.5 s | 0.2 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-so-you-ll-look` |
| [`ls2-raw-3.mp4`](lip-sync/ls2-raw-3.mp4) | 1.6 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-vera-at-the-wheel-2` |
| [`ls2-raw-4.mp4`](lip-sync/ls2-raw-4.mp4) | 1.8 s | 0.2 MB | 1280×704 | yes | not found in the film | `lipsync-vera-come-back-safe-anyway` |
| [`ls2-raw-5.mp4`](lip-sync/ls2-raw-5.mp4) | 1.8 s | 0.4 MB | 1280×704 | yes | not found in the film | `lipsync-mrs-noda-don-t-tell-my-husband` |
| [`ls2-raw-6.mp4`](lip-sync/ls2-raw-6.mp4) | 1.3 s | 0.3 MB | 1280×704 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-tomorrow-night` |
| [`ls2-raw-7.mp4`](lip-sync/ls2-raw-7.mp4) | 2.3 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-mara-thank-you-for` |
| [`ls2-raw-8.mp4`](lip-sync/ls2-raw-8.mp4) | 1.8 s | 0.3 MB | 1280×704 | yes | not found in the film | `lipsync-vera-that-s-me` |
| [`ls2-raw-9.mp4`](lip-sync/ls2-raw-9.mp4) | 1.3 s | 0.2 MB | 1280×704 | yes | not found in the film | `lipsync-mara-what-happened` |
| [`ls3-raw-1.mp4`](lip-sync/ls3-raw-1.mp4) | 11.2 s | 1.5 MB | 1280×704 | yes | not found in the film | `lipsync-vera-it-was-about-dad-it-is-always-about-dad` |
| [`ls5-raw-nw_b493.mp4`](lip-sync/ls5-raw-nw_b493.mp4) | 13.1 s | 13.6 MB | 1920×1080 | yes | not found in the film |  |
| [`ls5-raw-nw_b641.mp4`](lip-sync/ls5-raw-nw_b641.mp4) | 7.0 s | 0.7 MB | 1280×704 | yes | not found in the film | `lipsync-vera-reporting-on-me` |
| [`ls5-raw-nw_b725.mp4`](lip-sync/ls5-raw-nw_b725.mp4) | 7.0 s | 0.8 MB | 1280×704 | yes | not found in the film | `lipsync-mrssakai-a-letter-in-english`, `lipsync-mrssakai-and-jack-the-police-already-came` |
| [`ls5-raw-nw_b736.mp4`](lip-sync/ls5-raw-nw_b736.mp4) | 5.8 s | 4.5 MB | 1920×1080 | yes | not found in the film | `lipsync-mrssakai-quiet-grief`, `lipsync-mrssakai-when-the-doctor-told-him` |
| [`rawcheck-b866-raw.mp4`](lip-sync/rawcheck-b866-raw.mp4) | 8.0 s | 2.2 MB | 1920×1080 | no | raw download of a take in the film |  |
| [`rawcheck-vera-why-raw.mp4`](lip-sync/rawcheck-vera-why-raw.mp4) | 3.9 s | 6.6 MB | 1920×1080 | yes | raw download of a take that was in the film until 22 Dec 2026 (`song-previous/`) | `lipsync-vera-why-didnt-you-tell-me` |
| [`replaced-lipsync-mrs-noda-don-t-tell-my-husband.mp4`](lip-sync/replaced-lipsync-mrs-noda-don-t-tell-my-husband.mp4) | 1.8 s | 0.8 MB | 1920×1080 | no | the film's clip from 25 Nov 2026, replaced on 12 Dec 2026 by the inn's back-porch take (HappyWan, take C) |  |
| [`replaced-lipsync-vera-come-back-safe-anyway.mp4`](lip-sync/replaced-lipsync-vera-come-back-safe-anyway.mp4) | 1.8 s | 0.5 MB | 1920×1080 | no | the film's clip from 25 Nov 2026, replaced on 12 Dec 2026 by the inn's phone-call take (HappyWan, B2b) |  |

## scene-2

Takes made for scene 2.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`b53.mp4`](scene-2/b53.mp4) | 3.0 s | 3.2 MB | 1920×1080 | no | not found in the film |  |
| [`b57.mp4`](scene-2/b57.mp4) | 4.0 s | 3.5 MB | 1280×720 | yes | not found in the film | `alive-s2-door-opens-behind-her` |
| [`b59.mp4`](scene-2/b59.mp4) | 3.0 s | 2.8 MB | 1920×1080 | no | not found in the film |  |
| [`b63.mp4`](scene-2/b63.mp4) | 5.0 s | 2.0 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `alive-s2-clip-under-the-shelf` |
| [`b66.mp4`](scene-2/b66.mp4) | 3.0 s | 1.9 MB | 1280×720 | yes | not found in the film |  |

## scene-2-previous

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`alive-s2-journalist-waits.mp4`](scene-2-previous/alive-s2-journalist-waits.mp4) | 6.0 s | 2.0 MB | 1920×1080 | yes | replaced (`nw_b49`), 30 Dec 2026 | The journalist checks his watch, drinks and sets the beer down; his notebook lies on the counter |
| [`alive-s2-mara-bursts-in.mp4`](scene-2-previous/alive-s2-mara-bursts-in.mp4) | 2.0 s | 1.5 MB | 1920×1080 | no | replaced (`nw_b53`), 30 Dec 2026 | Mara runs in, in a denim jacket, past a door that breaks apart |
| [`lipsync-journalist-at-the-door.mp4`](scene-2-previous/lipsync-journalist-at-the-door.mp4) | 2.5 s | 2.5 MB | 1920×1080 | no | replaced (`nw_b53~fc1`), 30 Dec 2026 | "Miss Voss?" |
| [`lipsync-journalist-knows-her-name.mp4`](scene-2-previous/lipsync-journalist-knows-her-name.mp4) | 4.6 s | 4.8 MB | 1920×1080 | no | replaced (`nw_b55`), 30 Dec 2026 | "Are you okay? Where's Sakai?", Mara in a denim jacket |
| [`alive-s2-door-opens-behind-her.mp4`](scene-2-previous/alive-s2-door-opens-behind-her.mp4) | 4.0 s | 2.1 MB | 1920×1080 | yes | replaced (`nw_b57`), 30 Dec 2026 | She hides on the customers' side, by the street door |
| [`alive-s2-two-pairs-of-shoes.mp4`](scene-2-previous/alive-s2-two-pairs-of-shoes.mp4) | 2.5 s | 1.6 MB | 1920×1080 | no | replaced (`nw_b59`), 30 Dec 2026 | Two pairs of shoes on the wet floor |
| [`alive-s2-from-the-floor.mp4`](scene-2-previous/alive-s2-from-the-floor.mp4) | 3.8 s | 1.3 MB | 1920×1080 | yes | replaced (`nw_b60`), 30 Dec 2026 | The man comes from the back of the bar; the street door is at the front |
| [`alive-s2-clip-under-the-shelf.mp4`](scene-2-previous/alive-s2-clip-under-the-shelf.mp4) | 5.2 s | 1.3 MB | 1920×1080 | yes | replaced (`nw_b63`), 30 Dec 2026 | Her hand on the crate, the clip on the floor, in a denim sleeve |
| [`alive-s2-the-notebook.mp4`](scene-2-previous/alive-s2-the-notebook.mp4) | 3.2 s | 1.3 MB | 1920×1080 | yes | replaced (`nw_b66`), 30 Dec 2026 | From the floor: a gloved hand picks the journalist's notebook up |
| [`alive-s2-blue-glow.mp4`](scene-2-previous/alive-s2-blue-glow.mp4) | 3.6 s | 1.1 MB | 1920×1080 | no | replaced (`nw_b67`), 30 Dec 2026 | The empty bar in the blue light, the journalist lying by the stools |

## scene-4

Scene 4: Vera's voicemail, the first MiniMax H3 test.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`s4-minimax.mp4`](scene-4/s4-minimax.mp4) | 11.5 s | 7.1 MB | 1344×768 | yes | not found in the film | `lipsync-vera-voicemail-umbrella` |

## scene-14a

Takes made for scene 14a.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`jack-14a.mp4`](scene-14a/jack-14a.mp4) | 11.0 s | 15.8 MB | 1920×1080 | yes | not found in the film |  |
| [`vera-14a.mp4`](scene-14a/vera-14a.mp4) | 14.6 s | 17.5 MB | 1920×1080 | yes | longer than the film's copy (14.6 s; the film uses 12.9 s) | `lipsync-vera-at-the-wheel-1`, `lipsync-vera-at-the-wheel-2` |

## scene-53

Takes made for scene 53.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`b883.mp4`](scene-53/b883.mp4) | 3.0 s | 1.9 MB | 1920×1080 | no | may be the film's own take; small, so kept anyway | `alive-s53-she-wrings-the-cloth` |
| [`b887.mp4`](scene-53/b887.mp4) | 2.7 s | 1.1 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-listening-eyes-to-the-phone` |
| [`b888.mp4`](scene-53/b888.mp4) | 2.1 s | 1.9 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-wrings-the-cloth` |
| [`b891.mp4`](scene-53/b891.mp4) | 2.5 s | 1.7 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-listening-glances-back` |
| [`b893.mp4`](scene-53/b893.mp4) | 2.0 s | 2.0 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-jack-what` |

## scene-53-previous

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`lipsync-jack-and-vera-pink-water.mp4`](scene-53-previous/lipsync-jack-and-vera-pink-water.mp4) | 15.2 s | 8.9 MB | 1920×1080 | no | replaced (`nw_b876`), 30 Dec 2026 | "Who did this?" to "They didn't introduce themselves." |
| [`alive-s53-she-wrings-the-cloth.mp4`](scene-53-previous/alive-s53-she-wrings-the-cloth.mp4) | 3.0 s | 1.2 MB | 1920×1080 | no | replaced (`nw_b883`), 30 Dec 2026 | She wrings the cloth out |
| [`lipsync-jack-and-vera-on-the-floor.mp4`](scene-53-previous/lipsync-jack-and-vera-on-the-floor.mp4) | 6.8 s | 4.3 MB | 1920×1080 | no | replaced (`nw_b884`), 30 Dec 2026 | "You told me it was just an inn." "It was just an inn." |
| [`lipsync-jack-listening-eyes-to-the-phone.mp4`](scene-53-previous/lipsync-jack-listening-eyes-to-the-phone.mp4) | 3.3 s | 0.9 MB | 1920×1080 | no | replaced (`nw_b887`), 30 Dec 2026 | His eyes go to the phone |
| [`lipsync-vera-wrings-the-cloth.mp4`](scene-53-previous/lipsync-vera-wrings-the-cloth.mp4) | 2.7 s | 1.3 MB | 1920×1080 | no | replaced (`nw_b888~fc1`), 30 Dec 2026 | "What is it?" |
| [`lipsync-vera-listening-glances-back.mp4`](scene-53-previous/lipsync-vera-listening-glances-back.mp4) | 3.1 s | 1.3 MB | 1920×1080 | no | replaced (`nw_b891`), 30 Dec 2026 | She glances back |
| [`lipsync-vera-jack-what.mp4`](scene-53-previous/lipsync-vera-jack-what.mp4) | 2.6 s | 1.5 MB | 1920×1080 | no | replaced (`nw_b893`), 30 Dec 2026 | "Jack. What!" |
| [`lipsync-jack-careful-steady.mp4`](scene-53-previous/lipsync-jack-careful-steady.mp4) | 10.0 s | 6.5 MB | 1920×1080 | no | replaced (`nw_b894`), 30 Dec 2026 | "Nothing. I'm sorry. Nothing." |
| [`lipsync-jack-and-vera-before-the-kiss.mp4`](scene-53-previous/lipsync-jack-and-vera-before-the-kiss.mp4) | 7.9 s | 4.9 MB | 1920×1080 | no | replaced (`nw_b899`), 30 Dec 2026 | "Don't go anywhere else without telling me." "I won't." |

## scene-68

Takes made for scene 68.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`b1714.mp4`](scene-68/b1714.mp4) | 1.0 s | 1.1 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-no` |
| [`b1716.mp4`](scene-68/b1716.mp4) | 6.0 s | 7.0 MB | 1920×1080 | yes | not found in the film | `lipsync-jack-tells-her` |
| [`b1718.mp4`](scene-68/b1718.mp4) | 0.9 s | 0.9 MB | 1920×1080 | yes | may be the film's own take; small, so kept anyway | `lipsync-jack-answers` |
| [`b1719.mp4`](scene-68/b1719.mp4) | 2.2 s | 5.4 MB | 1920×1072 | yes | not found in the film | `lipsync-jack-at-the-telephone` |

## scene-80

Takes made for scene 80.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`b1349.mp4`](scene-80/b1349.mp4) | 5.1 s | 0.7 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `lipsync-ishida-you-told-me-yourself` |
| [`b1351.mp4`](scene-80/b1351.mp4) | 4.2 s | 0.8 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `lipsync-ishida-listening-was-that-you` |
| [`b1352.mp4`](scene-80/b1352.mp4) | 4.7 s | 0.8 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `lipsync-ishida-of-all-the-people` |
| [`b1360.mp4`](scene-80/b1360.mp4) | 2.8 s | 0.5 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `lipsync-ishida-sakais-thing` |

## other

Short test renders.

| File | Length | Size | Picture | Sound | Why kept | Looks like |
|---|---:|---:|---|---|---|---|
| [`a.mp4`](other/a.mp4) | 1.0 s | 1.9 MB | 1920×1080 | yes | not found in the film |  |
| [`b.mp4`](other/b.mp4) | 1.0 s | 1.1 MB | 1920×1080 | yes | not found in the film |  |
| [`review-aurora-jack-a-man-a-debt.mp4`](other/review-aurora-jack-a-man-a-debt.mp4) | 6.9 s | 1.9 MB | 1920×1080 | yes | review copy, the only copy found | `lipsync-jack-a-man-a-debt` |
| [`scene14a-vera-and-jack-preview.mp4`](other/scene14a-vera-and-jack-preview.mp4) | 17.8 s | 2.6 MB | 1280×720 | yes | longer than the film's copy (17.8 s; the film uses 6.9 s) | `lipsync-jack-at-the-window-1`, `lipsync-jack-at-the-window-2` |
| [`scene4-voicemail-in-film-preview.mp4`](other/scene4-voicemail-in-film-preview.mp4) | 20.6 s | 1.2 MB | 1280×720 | yes | may be the film's own take; small, so kept anyway | `lipsync-vera-voicemail-its-me-again-2`, `lipsync-vera-voicemail-umbrella` |

## Raw takes the film holds whole (not kept twice)

112 raw takes. Each name is the take's scratch name; the film's copy is on the right.

<details><summary>Show the list</summary>

| Raw take | In the film as |
|---|---|
| `a3-raw-s1-rain-thickens.mp4` | `film/video/festival/alive-s1-rain-thickens.mp4` |
| `a3-raw-s12-gutters.mp4` | `film/video/festival/alive-s12-gutters.mp4` |
| `a3-raw-s14a-lane-mouth.mp4` | `film/video/festival/alive-s14a-lane-mouth.mp4` |
| `a3-raw-s14a-red-bird-swings.mp4` | `film/video/festival/alive-s14a-red-bird-swings.mp4` |
| `a3-raw-s61-under-the-expressway.mp4` | `film/video/festival/alive-s61-under-the-expressway.mp4` |
| `a3-raw-s67-steam-street.mp4` | `film/video/festival/alive-s67-steam-street.mp4` |
| `a3-raw-song-empty-lounge.mp4` | `film/video/festival/alive-song-empty-lounge.mp4` |
| `ab-kling.mp4` | `film/video/festival/alive-s4-rain-on-the-glass.mp4` |
| `alive-raw-raid-train-has-passed.mp4` | `film/video/festival/alive-raid-train-has-passed.mp4` |
| `alive-raw-s1-backstreet-rain.mp4` | `film/video/festival/alive-s1-backstreet-rain.mp4` |
| `alive-raw-s15-the-hive.mp4` | `film/video/festival/alive-s15-the-hive.mp4` |
| `alive-raw-s3-laundry-rain.mp4` | `film/video/festival/alive-s3-laundry-rain.mp4` |
| `alive-raw-s38-2am-headlights.mp4` | `film/video/festival/alive-s38-2am-headlights.mp4` |
| `alive-raw-s50-pickup-drives-on.mp4` | `takes/motion-clips/alive-s50-pickup-drives-on-right-hand.mp4` (left the film 28 Dec 2026; its mirror image plays) |
| `alive-raw-song-black-water-reflection.mp4` | `takes/song-previous/alive-song-black-water-reflection.mp4` (left the film 22 Dec 2026) |
| `alive-raw-song-empty-crossing.mp4` | `film/video/festival/alive-song-empty-crossing.mp4` |
| `alive-raw-song-static-in-a-window.mp4` | `film/video/festival/alive-song-static-in-a-window.mp4` |
| `aurora/heygen-fix-b641.mp4` | `film/video/festival/lipsync-vera-reporting-on-me.mp4` |
| `b4/dl/clip.mp4` | `film/video/festival/alive-s1-mara-walks-up-the-street.mp4` |
| `c53/b876.mp4` | `takes/scene-53-previous/lipsync-jack-and-vera-pink-water.mp4` (left the film 30 Dec 2026) |
| `c53/b884.mp4` | `takes/scene-53-previous/lipsync-jack-and-vera-on-the-floor.mp4` (left the film 30 Dec 2026) |
| `c53/b894.mp4` | `takes/scene-53-previous/lipsync-jack-careful-steady.mp4` (left the film 30 Dec 2026) |
| `c53/b899.mp4` | `takes/scene-53-previous/lipsync-jack-and-vera-before-the-kiss.mp4` (left the film 30 Dec 2026) |
| `c68/b1106.mp4` | `film/video/festival/lipsync-kaneko-come-back-with-your-sister.mp4` |
| `c68/b1107.mp4` | `film/video/festival/alive-s68-like-a-grandmother.mp4` |
| `c68/b1706a.mp4` | `film/video/festival/lipsync-jack-and-mara-at-the-curtain.mp4` |
| `c68/b1706b.mp4` | `film/video/festival/lipsync-jack-and-mara-at-the-curtain-two.mp4` |
| `c70/clip.mp4` | `film/video/festival/lipsync-driver-and-jack-run-3.mp4`, `film/video/festival/lipsync-driver-and-jack-run-2.mp4`, `film/video/festival/lipsync-driver-and-jack-run-1.mp4` |
| `c80/b1344.mp4` | `film/video/festival/lipsync-jack-at-ishidas-desk.mp4` |
| `dl-jack/clip.mp4` | `film/video/festival/lipsync-jack-i-told-him.mp4` |
| `fb/f1.mp4` | `film/video/festival/lipsync-mrssakai-quiet-grief.mp4` |
| `fb/f3.mp4` | `film/video/festival/lipsync-vera-breaks-off.mp4` |
| `fb/f4.mp4` | `film/video/festival/lipsync-jack-at-the-car-window.mp4` |
| `fb/f6.mp4` | `film/video/festival/lipsync-ishida-listening-the-photograph.mp4` |
| `fb/f7.mp4` | `film/video/festival/lipsync-jack-listening-grieving.mp4` |
| `fb/f8.mp4` | `film/video/festival/lipsync-youngofficer-whispers-on-the-phone.mp4` |
| `fix/fix01.mp4` | `film/video/festival/lipsync-vera-and-jack-whats-this.mp4` |
| `hive-crf24.mp4` | `film/video/festival/alive-s15-the-hive.mp4` |
| `ish2-raw.mp4` | `film/video/festival/lipsync-ishida-nine-oclock.mp4` |
| `kling/t1-r01-k4/clip.mp4` | `film/video/festival/kling-raid-single-file.mp4` |
| `kling/t2a-r03-k4/clip.mp4` | `film/video/festival/kling-raid-three-strikes.mp4` |
| `last/ltx-b1661/clip.mp4` | `film/video/festival/ltx-hive-cut-open-a.mp4`, `film/video/festival/ltx-hive-cut-open-b.mp4` |
| `ls31/clip.mp4` | `takes/scene-1-previous/lipsync-oldman-after-twenty-years.mp4` |
| `ls39/clip.mp4` | `takes/scene-1-previous/lipsync-mara-mr-sakai-hold-on.mp4` (left the film 15 Dec 2026) |
| `ls4-raw-1.mp4` | `film/video/festival/lipsync-mara-he-knew-me.mp4` |
| `ls42/clip.mp4` | `takes/scene-1-previous/lipsync-oldman-and-mara-dont-let-them-have.mp4` (left the film 15 Dec 2026) |
| `ls5-raw-nw_b1497.mp4` | `film/video/festival/lipsync-kaneko-fifty-years.mp4` |
| `ls5-raw-nw_b1635.mp4` | `film/video/festival/lipsync-jack-i-promised-her.mp4` |
| `ls5-raw-nw_b355.mp4` | `film/video/festival/lipsync-vera-a-story-i-used-to-tell-her.mp4` |
| `ls53/clip.mp4` | `takes/scene-2-previous/lipsync-journalist-at-the-door.mp4` (left the film 30 Dec 2026) |
| `ls55/clip.mp4` | `takes/scene-2-previous/lipsync-journalist-knows-her-name.mp4` (left the film 30 Dec 2026) |
| `mm/dl/s14a-b390.mp4` | `film/video/festival/lipsync-vera-and-jack-a-lifestyle.mp4` |
| `mm/dl/s14a-b407.mp4` | `film/video/festival/lipsync-vera-and-jack-she-always-runs.mp4` |
| `mm/dl/s14a-b430.mp4` | `film/video/festival/lipsync-jack-and-vera-thats-a-lie.mp4` |
| `mm/dl/s20b-b519.mp4` | `film/video/festival/lipsync-jack-and-mara-i-called-her-a-coward-2.mp4`, `film/video/festival/lipsync-jack-and-mara-i-called-her-a-coward-1.mp4`, `film/video/festival/lipsync-jack-and-mara-i-called-her-a-coward-3.mp4` |
| `mm/dl/s20b-b523.mp4` | `film/video/festival/lipsync-mara-they-have-my-passport.mp4` |
| `mm/dl/s53a-b910.mp4` | `film/video/festival/lipsync-harada-and-vera-a-letter-from-lawyers-1.mp4`, `film/video/festival/lipsync-harada-and-vera-a-letter-from-lawyers-2.mp4` |
| `mm/dl/s53a-b916.mp4` | `film/video/festival/lipsync-harada-and-vera-which-detective.mp4` |
| `mm2/dl/s14a-b411-A.mp4` | `film/video/festival/lipsync-jack-runners-dont-pack.mp4` |
| `mm2/dl/s22-b555-A.mp4` | `film/video/festival/lipsync-vera-i-believe-he-was-sad.mp4` |
| `mm2/dl/s22-b555-C.mp4` | `film/video/festival/lipsync-vera-nobody-even-looked.mp4` |
| `mm2/dl/s26-b668.mp4` | `film/video/festival/lipsync-vera-and-jack-the-lighter.mp4` |
| `mm3/takes/s22-b548.mp4` | `film/video/festival/lipsync-vera-and-jack-somewhere-like-this.mp4` |
| `mm3/takes/s22-b551-A.mp4` | `film/video/festival/lipsync-vera-he-was-different-here.mp4`, `film/video/festival/lipsync-vera-i-stayed-awake.mp4` |
| `mm3/takes/s22-b553.mp4` | `film/video/festival/lipsync-vera-and-jack-do-you-believe-it.mp4` |
| `mm3/takes/s22-b560.mp4` | `film/video/festival/lipsync-vera-and-jack-paid-to-listen-1.mp4`, `film/video/festival/lipsync-vera-and-jack-paid-to-listen-2.mp4`, `film/video/festival/lipsync-vera-and-jack-paid-to-listen-3.mp4` |
| `mm3/takes/s22-b566.mp4` | `film/video/festival/lipsync-vera-and-jack-the-first-person.mp4` |
| `mm3/takes/s23-b574.mp4` | `film/video/festival/lipsync-ishida-and-jack-you-never-call.mp4` |
| `mm3/takes/s23-b578-A.mp4` | `film/video/festival/lipsync-ishida-the-skewer.mp4`, `film/video/festival/lipsync-ishida-in-the-bubble-years.mp4` |
| `mm3/takes/s23-b578-B.mp4` | `film/video/festival/lipsync-jack-and-ishida-confess-what.mp4`, `film/video/festival/lipsync-ishida-first-flowers.mp4` |
| `mm3/takes/s23-b584-A.mp4` | `film/video/festival/lipsync-ishida-because-you-will-find-out.mp4`, `film/video/festival/lipsync-jack-and-ishida-why-tell-me.mp4` |
| `mm3/takes/s23-b584-B.mp4` | `film/video/festival/lipsync-ishida-and-jack-i-still-signed-it.mp4` |
| `mm3/takes/s23-b589-A.mp4` | `film/video/festival/lipsync-ishida-i-have-carried-it.mp4` |
| `mm3/takes/s23-b589-B.mp4` | `film/video/festival/lipsync-ishida-the-address.mp4`, `film/video/festival/lipsync-jack-and-ishida-sakai-had-a-wife.mp4` |
| `mm3/takes/s95-b1567.mp4` | `film/video/festival/s95-taillights.mp4` |
| `mm4/takes/s25a-b644-A.mp4` | `film/video/festival/lipsync-vera-she-used-to-stand-over-me.mp4` |
| `mm4/takes/s29-b718.mp4` | `film/video/festival/lipsync-mrssakai-and-jack-the-police-already-came.mp4` |
| `mm4/takes/s29-b726-A.mp4` | `film/video/festival/lipsync-mrssakai-he-started-going-to-temple.mp4` |
| `mm4/takes/s29-b726-B.mp4` | `film/video/festival/lipsync-mrssakai-a-letter-in-english.mp4` |
| `mm4/takes/s29-b726-C.mp4` | `film/video/festival/lipsync-mrssakai-when-the-doctor-told-him.mp4`, `film/video/festival/lipsync-jack-and-mrssakai-every-january.mp4` |
| `mm4/takes/s29-b728-B.mp4` | `film/video/festival/lipsync-mrssakai-he-left-these-here.mp4`, `film/video/festival/s29-jack-reads-the-receipt.mp4` |
| `mm4/takes/s60-b991-A.mp4` | `film/video/festival/lipsync-mara-and-jack-she-was-so-happy.mp4` |
| `mm4/takes/s60-b996-A.mp4` | `film/video/festival/lipsync-jack-moving-you-out-of-here.mp4` |
| `models/heygen-std-b1412.mp4` | `film/video/festival/lipsync-vera-it-isnt-yours-either.mp4` |
| `models/omnihuman-b1434.mp4` | `film/video/festival/lipsync-vera-its-just-a-face.mp4` |
| `s2c/b49/clip.mp4` | `takes/scene-2-previous/alive-s2-journalist-waits.mp4` (left the film 30 Dec 2026) |
| `s2c/b60/clip.mp4` | `takes/scene-2-previous/alive-s2-from-the-floor.mp4` (left the film 30 Dec 2026) |
| `s6-passport-shot-with-vera-cut.mp4` | `film/video/festival/ltx-passport-photo.mp4`, `film/video/festival/lipsync-vera-she-gave-me-two.mp4`; both left the film on 20 Dec 2026 and are in `takes/scene-6-previous/` |
| `sakai/clip.mp4` | `takes/scene-1-previous/lipsync-sakai-listening-shakes-his-head.mp4` (left the film 15 Dec 2026) |
| `skilltest/public/film/video/festival/lipsync-split-test.mp4` | `film/video/festival/lipsync-jack-i-told-him.mp4` |
| `t6/takes/B-s9-okada-rain.mp4` | `film/video/festival/lipsync-vera-and-okada-the-hair-clip.mp4` |
| `test2/listen.mp4` | `takes/song-previous/lipsync-jack-listening-his-silence.mp4` (left the film 22 Dec 2026) |
| `test2/two.mp4` | `film/video/festival/lipsync-jack-and-mara-prove-it.mp4` |
| `hw/dlb/s6b/take.mp4` | `film/video/festival/lipsync-ishida-and-vera-you-grew-up-here-3.mp4`, `film/video/festival/lipsync-ishida-and-vera-you-grew-up-here-4.mp4`, `film/video/festival/lipsync-ishida-and-vera-you-grew-up-here-5.mp4`; all five pieces left the film on 20 Dec 2026 (takes 1 and 2a) and are in `takes/scene-6-previous/` |
| `s6/t1/take/take1.mp4` | `film/video/festival/lipsync-ishida-and-vera-you-must-be-cold-1.mp4` to `-7.mp4` (scene 6 remake, take 1, 20 Dec 2026: the whole 38.04 s over nw_b118 to nw_b128) |
| `s6/t2a/take/take2a.mp4` | `film/video/festival/lipsync-ishida-and-vera-voss-you-grew-up-here-1.mp4` to `-3.mp4` (scene 6 remake, take 2a, 20 Dec 2026: the whole 23.04 s over nw_b129 to nw_b129~fc2) |
| `s6/t4/take/take4.mp4` | `film/video/festival/lipsync-ishida-and-vera-two-separate-things-1.mp4` (scene 6 remake, take 4, 20 Dec 2026: the whole 20.04 s over nw_b168) |
| `s6/t5b/take/take5.mp4` | `film/video/festival/lipsync-ishida-and-vera-when-did-you-last-see-her-1.mp4` to `-4.mp4` (scene 6 remake, take 5, 21 Dec 2026: the whole 14.04 s over nw_b145 to nw_b149) |
| `hw/dlb/s6c/take.mp4` | `film/video/festival/lipsync-vera-and-ishida-stop-saying-that-1.mp4`, `film/video/festival/lipsync-vera-and-ishida-stop-saying-that-2.mp4` |
| `hw/dlb/s10/take.mp4` | `film/video/festival/lipsync-vera-and-jack-depends-whos-calling-1.mp4`, `film/video/festival/lipsync-vera-and-jack-depends-whos-calling-2.mp4` |
| `hw/dlb/s20b/take.mp4` | `film/video/festival/lipsync-mara-he-wrote-to-vera.mp4` |
| `hw/dlb/s62a/take.mp4` | `film/video/festival/lipsync-jack-and-vera-like-a-date-1.mp4`, `film/video/festival/lipsync-jack-and-vera-like-a-date-2.mp4`, `film/video/festival/lipsync-jack-and-vera-like-a-date-3.mp4` |
| `hw/dlb/s83/take.mp4` | `film/video/festival/lipsync-kurose-and-vera-he-sat-where-you-re-sitting-1.mp4`, `film/video/festival/lipsync-kurose-and-vera-he-sat-where-you-re-sitting-2.mp4` |
| `r2/dl/take.mp4` | `film/video/festival/lipsync-vera-and-jack-thats-us.mp4` |
| `inn/dlA/take.mp4` | `film/video/festival/lipsync-mrsnoda-and-jack-just-one-night-1.mp4`, `film/video/festival/lipsync-mrsnoda-and-jack-just-one-night-2.mp4`, `film/video/festival/lipsync-mrsnoda-and-jack-just-one-night-3.mp4`, `film/video/festival/lipsync-mrsnoda-and-jack-just-one-night-4.mp4`, `film/video/festival/lipsync-mrsnoda-and-jack-just-one-night-5.mp4` |
| `inn2/dlC4/take.mp4` | `film/video/festival/lipsync-mrsnoda-sorry-about-the-truck-1.mp4` |
| `inn2/dlB1/take.mp4` | `film/video/festival/alive-inn-receipt-and-payphone-1.mp4`, `film/video/festival/alive-inn-receipt-and-payphone-2.mp4`, `film/video/festival/alive-inn-receipt-and-payphone-3.mp4` |
| `inn2/dlD/take.mp4` | `film/video/festival/alive-inn-jack-arrives-1.mp4` |
| `s1/t1/take.mp4` | `takes/scene-1-previous/lipsync-mara-opening-not-tonight-1.mp4`, `film/video/festival/lipsync-mara-opening-not-tonight-2.mp4` to `-7.mp4` |
| `s1/t2/take.mp4` | `film/video/festival/s1-scrap-watch-doorway-1.mp4` to `-5.mp4` |
| `s1/t7/take.mp4` | `film/video/festival/s1-the-key-she-runs-1.mp4` to `-4.mp4` |
| `inn2/dlB2a/take.mp4` | `film/video/festival/lipsync-vera-and-jack-did-you-find-anything-1.mp4` |

</details>

## Scratch renders not kept

41 files, 113 MB, made from the takes above or from clips in the film.

<details><summary>Show the list</summary>

- `ab-veo-vs-kling.mp4`
- `alive-reel.mp4`
- `dl-mm/seg-a.mp4`
- `dl-mm/seg-b.mp4`
- `fix/lipsync-vera-and-jack-whats-this--before-fix01.mp4`
- `fix/prev/s18-letter-from-the-sketchbook.mp4`
- `fix/prev/s20-end-letter-back-v2.mp4`
- `fix/prev/s20-end-letter-back.mp4`
- `fix/prev/s20-letter-laid-down.mp4`
- `fix/prev/s25a-fix01-plate.mp4`
- `hive-crf22.mp4`
- `lipsync-reel-2.mp4`
- `lipsync-reel.mp4`
- `long-lipsync-compare.mp4`
- `loopcheck/b818.mp4`
- `mm3/trim/b579a.mp4`
- `mm3/trim/b586a.mp4`
- `mm3/trim/b592.mp4`
- `oldman2/stab.mp4`
- `p1/exp/b774.mp4`
- `plain/after.mp4`
- `plain/before.mp4`
- `preview-s1-crossing-then-old-man.mp4`
- `review-aurora-vera-reporting-on-me.mp4`
- `review-b498-jack-then-mara.mp4`
- `review-heygen-fix-vera-reporting-on-me.mp4`
- `review-heygen-standard-vera-newsroom.mp4`
- `review-jack-listening.mp4`
- `review-omnihuman-vera-office.mp4`
- `review-sakai-head-shake.mp4`
- `sound-restore/before/gemini-raid-doors-close.mp4`
- `sound-restore/before/gemini-raid-unlit-lighter.mp4`
- `sound-restore/before/kling-raid-flashlights.mp4`
- `sound-restore/before/kling-raid-main-switch.mp4`
- `sound-restore/before/kling-raid-single-file.mp4`
- `sound-restore/before/kling-raid-three-strikes.mp4`
- `sound-restore/t-a.mp4`
- `sound-restore/t-b.mp4`
- `ungraded/s18-ungraded.mp4`
- `ungraded/s20-ungraded.mp4`
- `ungraded/s25a-ungraded.mp4`

</details>

## greybox-guides

- `s1-b24-b25-greybox-guide.mp4`: 4 s, 1280x720, 24 fps. This is scene 1's close-up of Sakai (b24 and b25 as one shot). He walks in looking back at the road, sees Mara, and stops 3 m from her. Then he shakes his head and raises his left hand, palm towards her (stay there), and his eyes drop. It was the reference video for the first HappyWan grey-box test (15 Dec 2026).
- `s1-b24-b25-greybox-test-4s.mp4`: the first HappyWan take made with a grey-box guide (15 Dec 2026, 720p, 4 s, 4,848 credits: the take and the guide were each billed at ~606 credits a second). Its references were the guide, the lane looking south and Sakai's head. It follows the guide closely: the look back, the walk, the stop, the barbershop on the right, the hand raised towards her, and his eyes dropping at the end. No grey shapes leaked into the picture. The head shake is small. In the film whole since 15 Dec 2026, as `s1-sakai-no-stay-there-1/2.mp4` on b24 and b25 (the user: "perfect"); kept here because it was made with its guide.
- `s1-lane-plan.jpg`: the lane in 3D. The top half is a labelled plan with north up; the bottom half is an oblique view with Sakai's eyeline to Mara (yellow), his walk (blue) and the close-up camera (orange).
- `s1-b39-b42-greybox-guide.mp4`: 18 s, 1280x720, 24 fps, v2 (15 Dec 2026). Scene 1's T6 in six cameras: the sedan leaves, Mara waits in the doorway, leans out, steps out and hurries to Sakai (not a run: the user, "she runs out too fast"), her bag spills, she kneels at his head; "Mr. Sakai?" and the phone; the key pressed into her hand; her POV on him ("Don't let them have it"); his POV on her ("Have what? I don't —"); her POV, he's gone. The reference video for the T6 HappyWan take (18 s + 18 s guide = 21,814 credits).
- `s1-b39-b42-plan.jpg`: the T6 plan from above: the body, her path from the doorway, the bag, the cameras S1 and S2, the sedan's exit.
- `s1-greybox-animatic.mp4`: the whole of scene 1 as a grey-box animatic (15 Dec 2026), 108.8 s, 1280x720, with the film's own voices and sound and each shot labelled with its board and action. It runs on the film's clock from b6, except T6 (b39-b42), which keeps its 18 s guide, so the shots after it are 1.96 s later than in the film. Rough on purpose: blocking, cameras and timing; figures without noses or eyes. Rendered with `node render.cjs anim ... 0-2611`. A frame per shot can later go to image generation as the composition for its board.
- `s1-greybox-animatic-sheet.jpg`: one frame from each of its 30 shots, labelled.
- `s6-plan.jpg`: scene 6's interview room, rebuilt on 16 Dec 2026 to match the film's pictures (the user: "improve my version of scene 6 - a 3d map has been made but not very good"). Left: the room from above, north up, with everything labelled: the frosted window with the tissues on its sill, the pilaster, the fitting and the vent, the table and the two chairs, Vera's umbrella, the door in the south wall (it opens out into the lit corridor) and the light switch. It also has the eight set cameras V1–V8, the line between Vera and Ishida (red), the room's size (3.0 x 5.0 m) and a 2 m scale. Right: the table at a larger scale with the film's own camera setups (A–K for the people, I1–I7 for the inserts, X for her exit), each with its lens and the beats it films. Below: the rules (the line, the room, the table and chairs, the light). The same plan is `public/film/img/sets/police-interview-night/plan.jpg`.
- `s6-views.jpg`: the eight set cameras on the empty room, each with what it sees: V1 north (the film's wide), V2 south (the reverse, never seen in the film), V3 west behind Vera, V4 east behind Ishida, V5 and V6 the two south corners, V7 the table top, V8 the door. Below them, the room from above with the ceiling and two walls taken away, mid-scene and empty. The film has only the north view, so these are the layouts for the missing empty-set pictures (Route 2).
- `s6-coverage.jpg`: the scene's 35 shots in the model, each from its film camera, in film order: 36 pictures, because b179 is two (the card, and her exit). Each has its setup, lens and time.
- `s6-blocking.jpg`: who and what moves where, top-down, at six moments: b119 (the tea), b127–b137 (the form and pen), b137–b145 (the form back, the photo), b163–b176 (the cup crushed, his tissue), b179 (the card, her exit) and b184–b185 (alone). The moves are numbered, and a panel says where each prop is through the scene (the continuity across takes).
- `s6-audit.jpg`: the scene's 35 shots in the Festival Cut, each beside the model's camera (16 Dec 2026). 24 fit and 1 has a small slip (the umbrella hangs on the far wall). Five shots of Ishida have the window on his right, mirrored (b120, b129~fc1, b151, b151~fc1, b168), and five shots of Vera have it straight behind her head (b122, b137, b137~fc1, b137~fc2, b141~fc1). It names the camera to remake each one from; the list is in `docs/festival-fixes.md`.
- `s6-greybox-animatic.mp4`: the whole of scene 6 (the interview room, b118–b185) as a grey-box animatic in the rebuilt room (16 Dec 2026): 205.2 s, 1280x720, 24 fps, on the Festival Cut's own clock (4,925 frames, from film frame 9835). It has the scene's own voices, the police-station ambience and the two sound effects. Its 35 shots use the film's own cameras (the setups on `s6-plan.jpg`), and each shot is labelled with its board, action and (where someone speaks) the words. Hands hold their props: the cup set down, the form and pen slid over, Vera writing with her right hand, the photo held up and passed across, the cup crushed in her fist, the card, his tissue wiping the spill, the photo into his pocket. Rendered in 1,000-frame chunks with `node render.cjs anim <dir> <first>-<last> 's6.html?w=1280&h=720'`; the shot table and sound mix come from `scripts/festival/animatic-track.ts nw_s6 scripts/festival/greybox/s6 --wav`.
- `s6-greybox-animatic-sheet.jpg`: the middle frame of each of its 35 shots, numbered in order.
- `s6-layout-west-behind-vera.jpg`, `s6-layout-east-behind-ishida.jpg`: the rebuilt room's `refs` job (20 Dec 2026, `node render.cjs refs ...` on `scripts/festival/greybox/s6.js`): the empty room looking at its west end (behind Vera) and its east end (behind Ishida), bare walls, no window behind either. The layouts for the empty-set pictures `public/film/img/sets/police-interview-night/west.jpg` and `east.jpg`, the Route 2 references of the scene 6 remake.
- `s6-v1-greybox-animatic.mp4`, `s6-v1-greybox-animatic-sheet.jpg`, `s6-v1-room-plan.jpg`: the first version of the room (15 Dec 2026), kept for reference only: its sizes, cameras and figures were rough. Start from the rebuilt one.

- `bar-plan.jpg`: Okada's small bar (scenes 2, 8, 27a, 64, 81) from above, north to the right: every item labelled, the ten set cameras V1–V10, the room's size, and the rules (the mirror law, the far end with the flap, the gate and the gap, the near end, night and day). The same plan is `public/film/img/sets/small-bar-night/plan.jpg`.
- `bar-views.jpg`: the ten set cameras, by night (scene 2) and by day (scenes 8, 27a, 81), with what each one sees. The references for remaking the bar's pictures.
- `bar-blocking.jpg`: who moves where in each of the five bar scenes, top-down, with numbered moves.
- `bar-audit.jpg`: the bar's 33 pictures in the Festival Cut checked against the plan (15 Dec 2026): 15 fit, 2 fit with a slip (the TV by the door), 14 are mirrored (the day scenes 8, 27a and 81: the counter on the left while looking at the door) and 2 scene 2 clips stage Mara's hiding place by the door (the user, 16 Dec 2026: she hides behind the bar by the crates, where Okada found her clip; so both clips are to be remade). It gives the 3D view to remake each one from.
- `bar-V1-in-night.jpg`: camera V1 (in from the street door) at night, the layout reference for the empty night set.
- `bar-s2-waits-layout.jpg`: the same camera with the journalist on the far stool, his notebook and beer (`node render.cjs shots ... 0 'bar.html?w=1920&h=1080'`), the layout for remaking scene 2's opening.

- `kaneko-plan.jpg`: Kaneko's noodle bar and storeroom, The Hive ground floor (17 Dec 2026, from `scripts/festival/greybox/kaneko.js`), north up: counter stall west (4.30 × 3.10 m) and storeroom east (2.65 × 3.60 m) across a 0.10 m partition wall, every fixture and both curtains labelled (faded linen to storeroom vs dark indigo noren to rear passage & stairs up by the dentist), stools 1–6 (stool 3 highlighted), scene 57 peek sightline (red dashed), cameras V1–V12 (`*` = blind south wall hidden), compass, 3 m scale bar, and the four locked spatial rules. Scaled copies (1920×954) are installed as `public/film/img/sets/kaneko-counter-day/plan.jpg` and `public/film/img/sets/kaneko-storeroom-night/plan.jpg`.
- `kaneko-views.jpg`: all 24 empty-set stills (V1–V12 in day, and V1–V12 in midnight 36% half-shutter / raid folded-futon states).
- `kaneko-blocking.jpg`: top-down blocking for 6 key sequences (`s17`, `s19-s20`, `s56-s57`, `s68`, `s84`, `s86` raid) with movement arrows, labels, and numbered steps.
- `kaneko-shots.jpg`: 4 staged 3D verification frames with faceless scale mannequins (`s56-front`, `s57-peek` proving Mara's real sightline through the parted linen curtain past the regulars to the back of Vera's head on stool 3, `s84-wide`, `s20-wide`).
- `kaneko-over.jpg`: 3D dollhouse cutaways (day, midnight 36% half-shutter, and raid with shutter hidden so the interior reads clearly).
- `kaneko-audit.jpg`: 32 existing film stills and sheets audited against the locked 3D plan (16 OK, 3 MINOR, 10 DRIFT, 3 NOTE), flagging the bent L/U-shape counters (`s17/187`, `188`, `s19/190`, `s58/225-r1`, `476`), older horizontal sign plaques (`s16/248`, `s55/221`) and `s99/157`, and the spurious storeroom north-wall indigo noren door (`s68/235`, `494`, `1706`, `1719`).
- `kaneko-V1-counter-front-day.jpg`, `kaneko-V1-counter-front-midnight.jpg`, `kaneko-V4-counter-east-day.jpg`, `kaneko-V7-store-north-day.jpg`, `kaneko-V7-store-north-raid.jpg`, `kaneko-V9-store-south-day.jpg`: six clean unlabelled 1920×1080 single-camera grey-box renders kept as direct layout guides for AI set generation and future shots.

- `hotel-plan.jpg`: old hotel by the station — lounge bar, marble lobby, staff pantry & street entrance (17 Dec 2026, from `scripts/festival/greybox/hotel.js`), north up: lounge west (10.60 × 7.30 m, expanded `+3.30 m` east of the bar for the `GRP E` seating bay from `s66/492`), marble lobby pulled east (5.60 × 7.30 m), back-of-house staff pantry north-west, and rusticated grey stone street entrance south (2 wet stone steps down to sidewalk `y = -0.28 m`, 3-panel amber canopy above). Labels every fixture, 3-bay west rain window + 2-bay north rain window behind `GRP E`, west-wall upright piano (`1176`), straight 4.30 m bar with closed east return & 5 stools (stool 3 Vera, stool 4 pale-blue umbrella), seating groups `A`–`F`, `D_STAFF` / `D_LOUNGE` / `D_STREET`, brass cone-cap stanchion rail, continuous `V11` umbrella-to-exit sightline (red dashed), cameras `V1`–`V12`, compass, 4 m scale bar, and the four locked spatial rules. A scaled copy (1920×954) is installed at `public/film/img/sets/hotel-lounge-night/plan.jpg`.
- `hotel-views.jpg`: all 24 empty-set stills (`V1`–`V12` in `service` 10:00 and `V1`–`V12` in `closed` 1:15 with chandelier off, cool rain wash, piano fallboard shut, stool 3 nudged askew, and umbrella remaining on stool 4).
- `hotel-blocking.jpg`: top-down blocking for 6 key sequences (`s66-arrive`, `s66-wait`, `s72-call`, `s72-leave`, `s73-exit`, `s75-empty`) with movement arrows, labels, and numbered steps.
- `hotel-shots.jpg`: 8 staged 3D verification frames with faceless scale mannequins (`s66-master`, `s66-arrive` matching `s66/492` with Vera shaking her umbrella and the couple seated to her right in `GRP E`, `s66-wait`, `s72-piano` matching `1176` with the piano flush on the west wall, `s72-walk` verifying `72-04` with the full 5-stool bar + east bay, `s72-umbrella` proving the continuous `V11` sightline from umbrella on stool 4 south of `GRP E` through `D_LOUNGE` to `D_STREET`, `s73-lobby`, `s73-street`).
- `hotel-over.jpg`: 3D dollhouse cutaways (`service` 10:00 south cutaway, `closed` 1:15 south cutaway, and `late` 11:52 reverse north cutaway showing the solid south lounge wall, `GRP F` behind stanchions, `D_STREET`, 2 steps, and 3-panel amber canopy).
- `hotel-audit.jpg`: 24 existing film stills and the `loc-hotel.jpg` 3-panel triptych audited against the locked 3D plan (7 OK, 9 MINOR, 7 DRIFT, 1 NOTE), updated for the `s66/492` east seating bay and `1176` west-wall piano lock (`uncut/1176` now `OK`; `s66/492` now `MINOR` with only the rain glass on `D_LOUNGE` off; `491`, `233`, `s72/69`, `72-01`, and `s75/78` now noted `MINOR` for their north-facing piano vs the updated west-wall lock alongside clock slip). Still flags the triptych-seam bleed (`72-05`, `75-02` duplicate foreground bar + N-wall street door), lobby-skipping exit (`73-02`), truncated bar (`72-04--r1`, though right seating & north window now match), doubled counter (`1177`), back-bar rain window (`72-03`), and backwards phone (`72-02` orig).
- `hotel-V1-lounge-master-service.jpg`, `hotel-V2-bar-hero-service.jpg`, `hotel-V2-bar-hero-closed.jpg`, `hotel-V5-lounge-entry-rev-service.jpg`, `hotel-V8-piano-to-bar-service.jpg`, `hotel-V9-lobby-south-service.jpg`, `hotel-V11-umbrella-to-exit-service.jpg`, `hotel-V12-exterior-street-service.jpg`: eight clean unlabelled 1920×1080 single-camera grey-box renders kept as direct layout guides for AI set generation and future shots.

- `toto-plan.jpg`: Toto Shimbun newsroom (`東都新聞 編集局`, `nw_s53a`, `nw_s82`, `nw_s82a`; 17 Dec 2026, from `scripts/festival/greybox/toto.js`), north up: bullpen centre (8.80 × 9.60 m, 14 desks across 4 *shima* pods incl. Kondo's cleared desk), Harada's full-width glass office north (8.80 × 3.60 m), SE copy station (2-desk `POD SE` + photocopier/corkboard), 2.40 m east corridor (stairwell/safe north), and 2.40 m interior south elevator lobby (`D_ENTRY` with no street rain). Labels west/north rain windows, 3 ceiling TVs (News/Weather/Baseball), `D_OFFICE`/`D_EAST`/`D_ENTRY`, dashed red 180° line (`x = 0`), dashed cyan `V10` sightline from copier to Jack inside Harada's office, cameras `V1`–`V12`, compass, 4 m scale bar, and the four locked spatial rules. Installed at `public/film/img/sets/toto-shimbun-day/plan.jpg`.
- `toto-views.jpg`: all 24 empty-set stills (`V1`–`V12` in `overcast` day rain and `V1`–`V12` in after-hours `night` with half fluorescents off, Harada's desk lamp on, and dark lit-window Tokyo skyline).
- `toto-blocking.jpg`: top-down blocking for 6 key sequences (`s53a-arrive`, `s53a-talk`, `s82-walkin`, `s82-tape`, `s82a-copy`, `s82a-handoff`) in a 3×2 portrait layout with movement arrows, sightlines, labels, and numbered steps.
- `toto-shots.jpg`: 8 staged 3D verification frames with faceless scale mannequins (`s53a-door`, `s53a-twoshot`, `s82-entry` past the procedural `東都新聞 / 編集局` kanji door leaf, `s82-master` matching `new-empty-newsroom`/`104`/`108`, `s82-reverse`, `s82-ots-jack`, `s82a-edge` beside the open glowing copier looking through the glass wall to Jack, `s82a-handoff` matching `302`).
- `toto-over.jpg`: 3D dollhouse cutaways (`overcast` day south cutaway, `night` south cutaway, and reverse north cutaway showing Harada's office, 3 TV backs, `D_ENTRY` and elevator lobby).
- `toto-audit.jpg`: 24 existing film stills (`s53a`, `s82`, `s82a`) audited against the locked 3D plan (7 OK, 10 MINOR, 7 DRIFT), flagging the shrunk NW office & clustered TVs (`s53a/297`, `469`, `s82a/300`, `512`–`514`), 90°-rotated desk (`298`, `105`), double-sided bullpen behind Harada (`469`, `510`, `retake/107-r1`), north-facing TVs in reverses (`468`, `106`, `511`), interior `D_ENTRY` raindrops (`new-jack-walks-in-1`), dropped overcoat & missing west windows (`new-jack-walks-in-2`), lateral E→W walk (`new-jack-walks-in-4`), three Kondo photo variants, night-shifted copier (`301`), and male-reporter OTS / unchanged north background (`514`).
- `toto-V1-bullpen-master-day.jpg`, `toto-V1-bullpen-master-night.jpg`, `toto-V2-entry-doors-day.jpg`, `toto-V3-aisle-reverse-day.jpg`, `toto-V7-office-twoshot-day.jpg`, `toto-V8-office-ots-harada-day.jpg`, `toto-V9-office-ots-visitor-day.jpg`, `toto-V10-copy-edge-north-day.jpg`, `toto-V12-copy-handoff-day.jpg`: nine clean unlabelled 1920×1080 single-camera grey-box renders kept as direct layout guides for AI set generation and future shots.
- `run-plan.jpg`: Vera's run route (`s73`–`s75` / `nw_song_bad-guy_07`–`47`, excl. `43`; 17 Dec 2026, from `scripts/festival/greybox/run.js`), north up: continuous ~91 m L-shaped night-rain exterior linking `hotel.js`'s `D_STREET` east along Station Ave (breath-catch shutters, `VM-1` dark alley gap, NW-corner static CRT TV shop, invented cool-cyan south offices), across the 4-way signalised crossing (north zebra RED, lost RIGHT red heel at `(59.95, 0.02, 5.95)`), south down Viaduct Rd beside the N–S elevated steel viaduct (twin `VM-2/3` + green shutter, 3 pale shutter bays, 2 dark-striped awning bays east; teal-striped awning shop + invented recessed vacant lot setback west), and via invented closed garages + `8:52` clock sign to The Hive's back door, dumpster, south-face Kaneko shuttered shop (`金子`), `KUROSE DEVELOPMENT` hoarding and open viaduct pillars. Labels Vera's red route, Jack's dashed cyan path north from The Hive, dashed gold 180° line (`x = 58.6`), cameras `V1`–`V12`, compass, 20 m scale bar, locked vs. invented connector notes, and the four locked spatial rules. Installed at `public/film/img/sets/vera-run-night/plan.jpg`.
- `run-views.jpg`: all 24 empty-set stills (`V1`–`V12` in `run` night rain with RED signal / lit train and `V1`–`V12` in `coda` 1:30 AM aftermath with GREEN signal / dimmed hotel / single red shoe).
- `run-blocking.jpg`: top-down north-up blocking for 6 zoomed route stages (`07-12`, `13-16`, `17-19`, `20-26`, `27-41`, `42-47`) with movement arrows, passing eastbound sedan (LHT), 180° line, and labels.
- `run-shots.jpg`: 8 staged 3D verification frames with faceless scale mannequins (`s73-exit`, `s73-tracks`, `s73-car`, `s73-red`, `s73-shoe`, `s74-meet`, `s74-train`, `s74-hive`).
- `run-follow-b7.jpg` (1280×720, 21 Dec 2026): the first use of the 3D world map for a take. `run.js` shot 8, `s73-follow`: the user's low-angle follow shot behind Vera as she breaks into a run (`nw_song_b7`), camera `F1` 0.46 m above the north sidewalk just west of the hotel door, looking east down Station Ave to the viaduct and its lit train; hotel on her left, offices across the road on her right. On the sheet `plans-and-sketches/bad-guy-b7-follow-sheet.jpg` as a grey card (not sent to the model).
- `run-take-a-check.jpg`, `run-take-b-check.jpg` (21 Dec 2026, the user: "did you review the 3d world?", "i just meant review the rooms to the images"): every board of the run's two takes beside the same camera in the 3D run set (`run.js` shots 9-16 = take A's cameras T1-T8, 17 = T9, the 45 s take's car shot, 18-22 = take B's B1-B5), with a line under each pair on where the set and the picture agree or not. Found: b6's railway runs along the street (the set and b9/b13/b14 cross the far end); b13 needs the camera looking along the sidewalk for the railway to be at the right; b14's old clip runs the wrong way, barefoot too early.
- `run-meet-M2.jpg`, `run-meet-M3.jpg` (22 Dec 2026, the user: "Make sure the next batch is spatially correct with its prompting"): the twelve cameras of the meeting's last two takes, M2 (the blow and her five lines) and M3 (on their knees, the train above), one a shot, rendered in `run.js` (frames 23-34 of `shots`) with the pair where take M1 left them: in front of the first pale shutter, Vera left, Jack right, every camera on the road side. Both prompts were rewritten from them (`plans-and-sketches/bad-guy-finish-prompts.md`).
- `office-check.jpg` (21 Dec 2026, the user: "hows jacks office look in 3d? matching the pics"): seven of the film's pictures of Jack's office (the empty set, 164, 417, 415, 249, 271, 21-00) beside the same view in `office.js`, a line under each pair. The layout matches every one; the door (frosted JACK or plain), the sidelight and 271's daytime window differ among the pictures; the sofa stays (it is in nearly all of them). Made with `scripts/festival/greybox/check-sheet.py`. `office-plan.jpg` was re-rendered the same day: the phone is at the desk's north end, not "NW".
- `run-over.jpg`: 3 brightened 3D aerial district cutaways (full route SW with south offices hidden, viaduct focus NW with north blocks hidden, reverse SE across the elevated tracks).
- `run-audit.jpg`: 24 existing stills & `loc-the-route.jpg` style sheet audited against the locked 3D route (14 OK, 6 MINOR, 3 DRIFT, 1 NOTE), flagging early barefoot/reversed direction (`73-10-a-car-passes`), pre-crossing viaduct placement (`73-11-the-vending-machine`), Jack's 180° eyeline flip (`74-09-his-silence`), parallel viaduct angle (`s73/69-vera-runs`), plain doorway (`73-03-she-runs`), black shoe under pillars (`s73/72-the-lost-heel`), 3rd vending machine (`74-02-jack-out-of-the-dark`), ~5 m vs 20 m compressed gap (`s74/74-twenty-metres-apart`), and extra cross-viaduct girder (`75-04-the-machines-wait`).
- `run-V1-hotel-exit.jpg`, `run-V2-avenue-east.jpg`, `run-V3-alley-vending.jpg`, `run-V5-crossing-red.jpg`, `run-V5-crossing-green.jpg`, `run-V6-lost-shoe-cu.jpg`, `run-V7-tv-static-window.jpg`, `run-V8-viaduct-south.jpg`, `run-V9-confront-wide.jpg`, `run-V10-confront-low.jpg`, `run-V12-hive-link-north.jpg`: eleven clean unlabelled 1920×1080 single-camera grey-box renders kept as direct layout guides for AI set generation and future shots.
- `hive-plan.jpg` (1958×1638, also copied to `public/film/img/sets/hive-escape-night/plan.jpg`): unified 2-panel blueprint of The Hive (`s15`–`s16`, `s67`–`s71` Mara/carpark, and `s85`–`s92` / `nw_song_raid_01`–`35` ~102 m escape, `scripts/festival/greybox/hive.js`). Left: north-up 1F master plan + full under-viaduct carpark/service road (Kaneko, 1F radio shop + main switch, invented 1F rear bypass, Mara's death T-junction, bolted back door, dumpster north, 10 m halfway stop, 20 m angled grey sedan w/ open rear-left door facing south, shooter between pillars, closed garages, `8:52` sign, lit booth, viaduct pillar footprints, 10 m scale bar, compass, `H1`–`H12`). Right: north-facing vertical cross-section clipped at `z <= -9.6` (showing Mara's 1F spot directly under the 3F plank, back door, `8:52` sign & commuter train end-face), reconciliation notes (1F vs post-stair neighbours, 3 vs 4 East Annex storeys vs `hive-section.jpg`, viaduct height vs `run.js`, `z = -6.0` ladder clipped out), invented connectors, and the four locked spatial rules.
- `hive-floors.jpg`: 4 top-down north-up floor-plan slices (1F ground with cyan Mara path + red escape path via bypass, 2F N→S sweep & quiet east flats, 3F S→N sweep/plank above Mara/pipe gallery, 4F roof & viaduct catwalk) with contiguous per-floor escape arrows and room labels.
- `hive-views.jpg`: 24 empty-set camera views (`H1`–`H12` active/blackout — `H4`–`H5` `s70` carpark, `H6` `s71` Mara passage, others blackout — vs lit/alarm, `H12` `s92` re-lit with train passed).
- `hive-blocking.jpg`: 6 zoomed top-down north-up blocking panels (`s70` carpark ambush, `s71` Mara dies on 1F, `s85`–`s88` 1F raid & blackout bypass, `s90` 2F sweep, `s90` 3F sweep & plank over Mara, `s91`–`s92` ladder exit into carpark) with cyan Mara, red escape, and dashed amber pursuit paths.
- `hive-shots.jpg`: 8 staged 3D verification frames with faceless scale mannequins (`s70-carpark`, `s70-ambush`, `s71-mara`, `s85-alley`, `s86-kaneko`, `s87-switch`, `s90-plank`, `s91-ladder`).
- `hive-over.jpg`: 3 elevated 3D cutaways (1F roof-off SW + full `s70` carpark, SE blackout ladder & train, SE `s92` re-lit exterior with south facade on and empty viaduct).
- `hive-audit.jpg`: 24 existing stills & reference sheets (`s16`, `s67`, `s69`–`s71`, `s85`–`s92`, `thehiveescape/`, and reference sheets) audited against the unified 3D model (11 OK, 6 MINOR, 5 DRIFT, 2 NOTE), locking 1F E/W orientation (`s16/186`, `s69/236`, `s71/238`, `s87/124`) and carpark geometry (`hive-service-road-plan.jpg`, `s67/234`, `s70/389,395`), while flagging Mara's wrong-direction run (`s70/396`), steel-vs-wood back door (`s71/399`), 1F-vs-3F violin girl (`s69/495`), `hive-section.jpg` concept-sheet duplications, 3 half-masked men vs 4 full balaclavas (`s85/120`, `s88/126`), lit electric bulbs/TVs during blackout (`s88/126`, `s90/130`, `s90/378`), L-shaped Kaneko counter (`s86/122`), Vera's white sneakers (`s90/381`), and the `s92/135` caged pillar ladder variant.
- `hive-H1-passage-1f-blackout.jpg`, `hive-H2-kaneko-alarm.jpg`, `hive-H3-radio-shop-1f-alarm.jpg`, `hive-H4-carpark-cam-a.jpg`, `hive-H5-carpark-cam-b.jpg`, `hive-H6-mara-dies-1f.jpg`, `hive-H7-stairwell-blackout.jpg`, `hive-H9-barber-laundry.jpg`, `hive-H10-plank-over-mara.jpg`, `hive-H12-ladder-carpark-blackout.jpg`, `hive-H12-ladder-carpark-relit.jpg`: eleven clean unlabelled 1920×1080 single-camera grey-box renders kept as direct layout guides for AI set generation and future shots.
- `s5-plan.jpg` (1868×1160, also copied to `public/film/img/sets/police-reception-night/plan.jpg`), `s5-views.jpg` (2470×846), `s5-over.jpg` (1802×621): Kanda Police Station 1F front counter reception (`nw_s5`, ext `nw_s93`–`s94`, `scripts/festival/greybox/s5.js`, 18 Dec 2026). North-up floor plan, 8 camera views (`R1`–`R8`), and SW/NW cutaway overviews.
- `kaneko-new-plan.jpg` (1608×1062, copied to `public/film/img/sets/kaneko-new-night/plan.jpg`), `kaneko-new-views.jpg` (2272×656), `kaneko-new-shots.jpg` (2272×656), `kaneko-new-blocking.jpg` (1742×1008), `kaneko-new-over.jpg` (1684×1090), `kaneko-new-audit.jpg` (1732×1182): Kaneko's New Noodle Bar (`nw_s100` & `final_scene_new`, 18 Dec 2026; `scripts/festival/greybox/kaneko-new.js`, `566` meshes, mounted in Tokyo `world.js` v4 under Yamanote bay `z = -54` at `(67.00, 0.14, -49.00)`).
- `inn-plan.jpg` (1968×1381, copied to `public/film/img/sets/inn-lobby-night/plan.jpg`), `inn-views.jpg` (2022×1024), `inn-shots.jpg` (2022×1024), `inn-blocking.jpg` (1872×944), `inn-over.jpg` (1684×1090), `inn-audit.jpg` (1732×1182): Standalone flagship Roadside Inn (`s30`–`s49`, 18 Dec 2026; `scripts/festival/greybox/inn.js`, `686` meshes). Dual-panel 1F & 2F blueprint, 12 empty views & 12 staged shots (`I1`–`I12`), 10 auto-sliced blocking & raid stages, 4 exterior/cutaway overviews, and 8-pair `roadside/` style-sheet continuity audit.
- `vera-plan.jpg` (1638×1122, also copied to `public/film/img/sets/vera-apartment-day/plan.jpg`), `vera-views.jpg` (2140×1090), `vera-shots.jpg` (2140×1090), `vera-blocking.jpg` (1772×974), `vera-over.jpg` (1676×1092), `vera-audit.jpg` (1734×1244): Vera's Full Apartment 3F (unit `302`, v2 18 Dec 2026; `nw_s3`–`s4`, `s36`, `s52`–`s53`, `s65`, `nw_song_bad-guy_48`–`55`, `s76`, `s78`–`s79`, `scripts/festival/greybox/vera.js`, `968` meshes). Locked north-up 6-zone floor plan (N balcony, main room, sunken genkan, SE white-tile bathroom w/ fixed `s53/219` L/R orientation & foreground phone ledge, SW kitchenette w/ washer/fridge/lit 3F window, E walkway), 12 empty camera views (`V1`–`V12`), 12 staged shots, 10 annotated ortho blocking diagrams (`s4` → `s79`), 4 cutaways (SW, SE bath, NW reverse, full 4-storey Showa block w/ west steel switchback stairs, canopies & Chuo viaduct), and 8-pair film-still continuity audit.
- `kurose-plan.jpg` (1868×1160, also copied to `public/film/img/sets/kurose-office-day/plan.jpg`), `kurose-views.jpg` (2470×846), `kurose-over.jpg` (1802×621): Kurose Development 40F Chairman's Office penthouse (`nw_s51` dawn & `nw_s83` day, `scripts/festival/greybox/kurose.js`, 18 Dec 2026). North-up floor plan, 8 camera views (`K1`–`K8`), and SW/NW cutaway overviews.
- `world-plan.jpg` (1774×1610): north-up master plan of the unified 3D Tokyo world map (`scripts/festival/greybox/world.js`, v3 18 Dec 2026), mounting all 12 grey-box sets live into one Three.js scene (`6,354` meshes kept / `870` pruned, `121` native lights + 5 landmark lights pooled into `28` live slots). Shows solid 1:1 stitched footprints (`lane ↔ bar`, `hotel ↔ run`, `kaneko ⊂ hive`, `s5 ↔ s6`, `run ↔ hive`), dashed compressed district anchors (`vera` 3F, `office` 2F, `kurose` 40F HQ atop the newer glass tower north of the Chuo viaduct, relocated `s5`/`s6` Police far SW on Precinct Ave with Showa shops screening `s1` lane's south mouth, `toto` 5F), `s1` sedan south-mouth pin, story route ribbons, Chuo/Yamanote viaducts + smooth `36 m` cosine-eased `4.65 → 8.60 m` ramp (`z = 42..78`), 40 m scale bar, compass, and right-hand 12-set directory/seam notes.
- `world-over.jpg` (1968×1270): 4 aerial 3D diorama overviews (SW hero night cutaway, SE viaduct spine, NE elevated cutaway, and SW overcast day with full city shells).
- `world-places.jpg` (2240×1152): full 4×3 in-world showcase checking all 12 mounted 3D places rendered inside the single unified scene.
- `world-links.jpg` (2240×798): 8 close-up seam & sightline checks (`lane ↔ bar`, `hotel ↔ run`, `run ↔ hive` 36 m ramp, `kaneko.js` inside The Hive's 1F SE corner, relocated Kanda Police 1F `s5` beneath 2F `s6`, `s1` lane blocked south sightline, Vera's 4F block with Chuo viaduct behind, and Kurose HQ 40F glass tower).
- `boso-plan.jpg` (2104×970): north-up master plan of the unified 3D Boso Coast map (`scripts/festival/greybox/boso.js`, 18 Dec 2026, `707` meshes), companion to Tokyo's `world.js` covering all `s28`–`s50` locations (excl. `s36` Tokyo crosscut) plus `s59` Mrs. Sakai's house cutaway. Pacific Ocean east (`+x`), fishing town & Mrs. Sakai's house east, compressed inland drive band across the country highway & black rice paddies, Roadside Inn + gravel lot + fenced back yard + looping farm track west toward Tokyo (~75 km NW), 40 m scale bar, compass, 8-place directory, story route ribbons, and continuity reconciliation notes.
- `boso-inn-plan.jpg` (1784×1463, also copied to `public/film/img/sets/inn-lobby-night/plan.jpg`): 2-panel 1:1 architectural floor plan of the Roadside Inn (`s31`–`s49`, locked to `public/film/img/roadside/style-sheets/continuity.md` and `loc-*.jpg`), pairing 1F + wet gravel front lot + muddy back yard (left, `y = 0.00 m`) with 2F + sloping 1F tin kitchen roof (right, `y = 2.75 m`), red `s39`–`s49` escape ribbon, cyan raid entry path, cameras `B5`/`B6`, scale bars, compass, and 6-step escape legend.
- `boso-sakai-plan.jpg` (1364×1090, also copied to `public/film/img/sets/sakai-house-day/plan.jpg`): north-up 1:1 floor plan of the Boso fishing town sea wall steps, 4 hauled-up fishing boats & slipway (`s28`), and Mrs. Sakai's 6-tatami house (`s29`, `s59` cutaway), with cameras `B1`/`B2`, 10 m scale bar, compass, and set notes.
- `boso-over.jpg` (1968×1270): 4 aerial 3D diorama overviews (south hero night cutaway, SE coastal day, inn raid aerial cutaway with escape path, and overcast day full shells).
- `boso-places.jpg` (2240×798): 4×2 in-world showcase checking all 8 Boso Coast locations rendered in their natural scene lighting inside `boso.js`.
- `boso-links.jpg` (2240×798): 8 film-matched camera & sightline checks (`B1` `s28/203` sea wall steps, `B2` `s29/204` kotatsu & gilded altar, `B3` `s30/205` highway LHT & half-dead sign, `B4` `s38/173` inn front & 4 black sedans, `B5` `s32`/`loc-lobby` counter E + payphone W + stairs, `B6` `s39/175` 2F window POV down to 4 sedans & masked men, `B7` `s43`/`loc-back-yard` 2F bath window -> sloping tin roof -> back door, and `B8` `s49/463` pickup smashing the farm gate onto the track).

## plans-and-sketches

Plans, stylesheets and take sheets kept so later takes start from them (the user, 15 Dec 2026: "keep all sketches plans and 3d layouts to speedup future use"). Take sheets come from `scripts/festival/take-sheet.ts`; the 3D layouts live in `scripts/festival/greybox/`, their renders in `greybox-guides/`; empty-set plans in `public/film/img/sets/<place>/`.

- `inn-raid/`: the raid's 36 stills (23 Dec 2026), which stand in until it is filmed. `prompt-A` to `-D.txt` and `sheet-A-raw` to `-D-raw.jpg`: the four picture sheets, nine shots each, 4K; `places-and-people-A` to `-D.jpg`: the 3D views with who stands where; `jack-fix.jpg`, `jack-face-reference.jpg`, `jack-faces-raw.jpg` and `prompt-jack-faces.txt`: the sheet that put Jack's own face back in the small shots. The finished stills are in `public/film/img/festival/inn-raid/`. **The plan for filming it** (26 Dec 2026): `plan.md`, with `plan-1.jpg` and `plan-2.jpg` (all 39 shots, made by `plan-page.py`). Picture sheet 1: `sheet-1-prompt.txt`, the two collages sent (`sheet-1-ref-people.jpg`, `sheet-1-ref-places.jpg`) and `sheet-1-raw.jpg`; `fix-scripts/raid-sheet-1-*.py` cut and mended it. Take 2, the lobby: `take-2-sheet.jpg`, `take-2-prompt.txt`, `take-2-track.mp3`.
- `drive-away/`: the next take after the raid (41:00 to 41:12, planned 28 Dec 2026, run 29 Dec, in the film): `plan.md`, the shot sheet and the script that draws it, `prompt.txt`, and `track.mp3` with `track.py`, which makes the truck, rain, wipers and paper out of the film's own recordings and can move them to the take's times afterwards.
- `hotel-entrance-prompt.txt`, `hotel-faces.jpg`, `hotel-faces-2.jpg`, `vera-face-reference.jpg`, `hotel-lipstick/faces-raw.jpg`: Vera's lipstick and face in the hotel's stills (23 Dec 2026).
- `s1-backstreet-stylesheet.jpg`: scene 1's stylesheet: the labelled plan of the lane (north up, cameras C1–C4, the rules of left and right), the aerial map, north and south views, Mara and Sakai.
- `s1-boards.jpg`: scene 1's boards in order, before the redo.
- `s1-continuity-sheet.jpg`: frames from scene 1's installed shots and takes, from the shooting to Mara running (checked for the bag, the cap, the key, the sedan).
- `s1-lane-greybox-overhead-test.jpg`: the first overhead test of the lane model.
- `s1-take1-sheet.jpg`, `s1-take2-sheet.jpg`, `s1-take3-sheet.jpg`, `s1-take5-sheet.jpg`, `s1-take7-sheet.jpg`: take sheets of the scene 1 redo; `s1-take6-greybox-sheet.jpg`: T6 with the grey-box guide (its plan lines give the v1 times; the take used v2: shot 1 runs 0–4.6 s).
- `rooftop/install.py` (31 Dec 2026): scene 98's three takes put in the film, with Vera's words moved onto her lips.
- `opening-titles/` (31 Dec 2026, the user: "create a stylish intro-credits video with silohettes … like james bond sort of style but more noire"): the title sequence. `silhouettes-480p.mp4` is the first HappyWan take (18 s, 5,453 credits): good shapes, but Jack's face, his shirt and a shoulder bag show. `1-the-run`, `2-the-hunters` (the gun: "looking cool"), `3-the-sisters-and-the-bird` and `4-jack-and-vera` are the four 20 s takes that followed, all good; `prompts.py` holds their prompts and those of takes 5 to 7 (12 s each, in the new colours), `refs/` the pictures they send. `key.py` turns the takes' red light into the palette in `palette.jpg` (the user: "think we have too much use of red?"): blue city, silver Vera, amber Hive, red only for the name, the bird and a key moment or two. ElevenLabs flow "Opening titles: silhouettes". **Takes 5 to 7** (12 s each at 480p, 3,636 credits each): `5-the-city-at-night` ends on Jack and Vera face to face by the train, from the unused `archive/s91/133-inches-apart--v1.jpg` sent as an ordinary photograph with the silhouette asked for in words (the user's idea: it worked better than a traced silhouette); in its wall shot the man's shadow leads her instead of following. `6-the-gun-and-the-smoke` is **not used, at the user's word** ("the circle one is too much like bond", "skip the whole of that one"); it also gave Vera both shoes. `7-lamplight` is all good. **The edit** is `build.py` (57.33 s, cut to the song's beats): red only for the film's name, the gun, the bird and the bird clip. **In the film since 31 Dec 2026** as `opening-titles-1.mp4` to `-8.mp4` over `nw_dc_title_1` to `_8`, cut where the edit cuts (frames 146, 119, 134, 216, 211, 216, 163, 171), without the app's title cards (`titleCards` with `null`). To change it: edit `EDL` in `build.py`, render without `--wide`, and install again with `install_run_clip.py <film.mp4> opening-titles nw_dc_title_1 … _8 --any --frames 146,…`.
- `s98-happywan-sheet.jpg`, `s98-take1-sheet.jpg`, `s98-take2-sheet.jpg`, `s98-take3-sheet.jpg`: scene 98's HappyWan take sheets.
- `s10-b251-route2-sheet.jpg`: the first Route 2 take (scene 10, the photographs).
- `inn-takeA-sheet.jpg`, `inn-takeB-C4-sheet.jpg`, `inn-takeC-sheet.jpg`, `inn-next-sheet.jpg`: the roadside inn's take sheets.
- `inn-set-lobby-sheet.jpg`, `inn-set-bath-sheet.jpg`, `inn-set-misc-sheet.jpg`: the inn's empty-room sheets.
- `s6-take1-sheet.jpg` to `s6-take4-sheet.jpg`, `s6-take1-prompt.md` to `s6-take4-prompt.md`, `s6-take1-track.mp3` to `s6-take4-track.mp3`: the scene 6 remake (20 Dec 2026, HappyWan, Route 2: the empty room, its bare west and east walls and the two cast heads; walls and words, no guide video). Each take's sheet, its prompt as sent (with the flow's node and the price) and its voice track. Takes 1, 3 and 4 are in the film (flow `MMuM5HN80aDthhroxRJP`): take 1 (nw_b118–nw_b128, 38 s, 23,026 credits), take 3 (nw_b151, 12 s, 7,271) and take 4 (nw_b168, 20 s, 12,119). Take 2 (nw_b129–nw_b141~fc1, 39 s) timed out, so it was made in two halves:
- `bar-mara-clothes.jpg`: Mara in scene 1 (a long wool coat) and in the bar (a denim jacket), side by side (29 Dec 2026).
- `bar-mara-hides/`: Mara in the bar (2:06 to 2:41, 30 Dec 2026), the plan and results in `plan.md`. `whole-scene/whole-480p.mp4` is the whole scene as one raw take (39 s, 854×480, own sound), in the film since 30 Dec 2026 by `install.py`, with its prompt, track (`track.py`), 3D views and shot sheet. Before it: `bar-480p.mp4` (19 s; she comes through the counter at 10.5 s) and `redo-480p.mp4` (8 s, those two shots again; the journalist is in the wrong place in the first), with `prompt.txt`, `redo-prompt.txt`, their tracks and scripts. Six readings of "They're here." (`voices/`, the user picked 1), and the scripts that made the empty bar's two new views and the journalist's face. `b63-navy-sleeve.mp4` (`sleeve-navy.py`) is the clip-on-the-floor shot (2:32) with her sleeve in the coat's navy.
- `opening-crane/`: a new opening for scene 1 (31 Dec 2026), over the city at night and then a crane down to Mara: `opening-480p.mp4` is the raw take (13 s, 854×480, own sound), in the film since 31 Dec 2026 by `install.py`, with its plan and result (`plan.md`), prompts, 3D views and shot sheet.
- `shooting-one-take/`: scene 1's shooting, `nw_b26` to `nw_b42~fc1` (31 Dec 2026): `shooting-480p.mp4` is the raw take (45 s, 854×480, own sound, 13,634 credits); the film holds its shots 1 to 7 (`install.py`), and the floor scene stayed T6's at the user's word; with its plan and result (`plan.md`), prompt, track, 3D views and shot sheet.
- `480p-idea/`: the user's idea of filming at 480p and upscaling (30 Dec 2026). The test, `kitchenette-480p.mp4` (6 s, 1,818 credits), settled it ("480 is good - cos i can redo the videos at cheaper costs"), but it stays out of the film: "i would prefer the light out to be seen outside not indoors". With its opening picture, prompt and installer, the hotel arrival shrunk to 480p and the two side by side at film size. `door-plan.md` is replaced by `scene-53-happywan/`.
- `scene-51-model/`: the fortieth floor at dawn (41:17, 30 Dec 2026) as one HappyWan take instead of two stills. `model-480p.mp4` (8 s, 2,424 credits), raw, with its prompt; the film plays it at 480p with the rings painted off the tray (`fix-scripts/dry-tray.py`); the references are `sets/kurose-office-dawn/wide.jpg` and `props/hive-model.jpg`.
- `scene-53-happywan/`: scenes 52 and 53 again in HappyWan at 480p (41:28 to 42:31, 30 Dec 2026), with the prompts, the voice tracks and the script that builds them. `door-480p.mp4` (7 s, 2,121 credits) and its Proteus upscale `door-1080p.mp4` (606): in the film. `bath-480p.mp4` (45 s in one take, 13,634): the whole bathroom, from the cloth to the phone laid face down. `outside-480p.mp4` (8 s, 2,424): the light goes out as a train passes. Both are in the film at 480p since 30 Dec 2026, laid in by `install.py` (heads moved into the wide frame, the lines and the room's sound apart, no switch click). `door-shot-1-fix.md`: the fix for the wrong door, ready to run when the user says.
- `s6-take2a-prompt.md`, `s6-take2a-track.mp3`, `s6-take2b-prompt.md`, `s6-take2b-track.mp3`: takes 2a (nw_b129–nw_b129~fc2, 23 s, 13,937 credits) and 2b (nw_b137–nw_b141~fc1, 17 s, 10,301), split at take 2's middle cut, with what came back. Both are in the film. Take 2b's track has Vera's voice alone (Ishida speaks off screen there).
- `s6-take3b-track.mp3`: Ishida's lines only, for a remake of take 3 without Vera's "No." (HappyWan put it on his lips). Set up on node `7qsIs9Nd3Ky1zu9OvTo2` and never run: the film cuts to Vera there instead.
- `s6-take5-sheet.jpg`, `s6-take5-prompt.md`, `s6-take5-track.mp3`: take 5 (21 Dec 2026, nw_b145–nw_b149, 14 s, 8,483 credits, node `TgRcc6j5D3QvznwVpXWa`): Ishida lays Mara's photograph on the form, "When did you last see her?" to "Normal.". The first take given a picture of the photograph it shows (`public/film/img/props/mara-passport-photo.jpg`, made from the composite's card by `s6-b141-passport-composite/repair_prop.py`). In the film whole; the prompt file says how its lines were fitted.
- `bad-guy-b7-follow-sheet.jpg`, `bad-guy-b7-follow-prompt.md`: `nw_song_b7`, Vera breaks into a run (21 Dec 2026, planned, not generated): the user's low-angle handheld follow shot behind her ("heels slipping slightly on each strike, tring to balance"). The sheet (the run's boards as references, the 3D run route's follow camera and plan as grey cards), the HappyWan prompt and node, and the open question about "35mm film look". Superseded the same day by the 45 s take below; this plan's draft gave the phone to the wrong hand (it is in her left).
- `bad-guy-run45-sheet.jpg`, `bad-guy-run45-prompt.md`: Vera's whole run, `nw_song_b6` to `nw_song_b14`, as ONE 45 s HappyWan take (the user, 21 Dec 2026: "maybe a 45second vid because more consitant"; "use some creativity with it you make the camera choices"; "only use the skills prompting and use with elevenlabs"). Nine 5 s shots, my camera for each (shot 2 is the user's low follow), six of the run's boards as references, the 3D run route as grey cards, the prompt in the `happywan-pe-en` skill's four parts. Built and priced on the ElevenLabs flow `cB26AsKFjJ0Yo9lHXAdc` (27,267 credits); the run was refused for lack of credits, so it waits for credits and runs as it stands. Take 1 timed out (about 35 minutes). The user: "cut to 40secs and add another after": take A (b6-b13, 40 s, node `k6QTyeNxEPZYsmGrm6mp`, 24,238 credits, running) has its prompt at the end of the file.
- `bad-guy-run-take-b-sheet.jpg`, `bad-guy-run-take-b-prompt.md`: take B of Vera's run, after take A: `nw_song_b14` to `nw_song_b18` (the car, the vending machine, the crossing chime, on red, the shoe left in the puddle), 25 s, node `Je53k2yM0Zwnet8DYv4S`, 15,148 credits, run once (session `ODoHXYr43wRcIx41dSef`). The character sheet and its face first, then the boards that agree with the 3D run set; b14's old clip, b15's and b18's boards aren't sent (wrong way, barefoot too early, a black shoe).
- `bad-guy-finish-prompts.md`: the rest of the Bad Guy song as six HappyWan takes at 720p (21 Dec 2026): H, the hotel lounge (`nw_song_b1`–`b5`, 34 s, no voice track: Ishida's call plays from the film); M1–M3, the meeting with Jack under the viaduct in the manner of "In the Mood for Love" (`nw_song_b20`–`b33`, 30 + 27 + 31 s, the user: "for the final scenes in this act with jack I want 'In the Mood for Love' style camera shots"); MA, the shut Hive and the vending machines (`b36`–`b37`, 11 s); MH, the way home (`b40`–`b42`, 16 s). The prompts, the references each sends, the moved cuts and the budget (about 90,300 credits).
- `bad-guy-finish-H-sheet.jpg`, `bad-guy-finish-M1-sheet.jpg`, `bad-guy-finish-M2-sheet.jpg`, `bad-guy-finish-M3-sheet.jpg`, `bad-guy-finish-MA-sheet.jpg`, `bad-guy-finish-MH-sheet.jpg`: the take sheets for those six takes (21 Dec 2026): each shot's board, what plays there now, the lines, the Route 2 pictures sent (green), and the plans and 3D views (grey, not sent). The questions they raised: keep or replace the HeyGen "Why didn't you tell me?" on b1235 (M2), Jack kept in b31's reflection (M3), b41 turned round so she enters (MH). M2's and M3's were remade on 22 Dec 2026 with the pictures now on their nodes (Vera's face on plain grey, two pictures fewer) and their own 3D cameras.
- `bad-guy-finish-m1-track.mp3`, `bad-guy-finish-m2-track.mp3`: the voice tracks of takes M1 (29.04 s: "Don't." and "You knew." over the city's rain and traffic) and M2 (26.58 s, its five lines), made with `shot-voice-track.ts`. M2's is already on its node in the flow; it is here so the take can be remade.
- `meet-src-vera-wet-head.jpg`, `meet-src-road-south.jpg`, `hotel-src-empty-lounge-b35.jpg`: the frames of takes and clips that Nano Banana 3 recreated sharp into `cast/nw_vera/dress-wet-head.jpg`, `sets/vera-run-night/road-south-empty.jpg` and `sets/hotel-lounge-night/lounge-empty.jpg` (CLAUDE.md: a frame from a take used as a reference goes through Nano Banana 3 first).
- `s6-b176-sheet.jpg`, `s6-b176-prompt.md`: nw_b176, the rain on the frosted window (21 Dec 2026, LTX 2 Fast 10 s, 2,424 credits, node `ORd49e1w68gY3kO6xnzt`). The sheet, the prompt as sent, and how the take was fitted: LTX pushed the camera in about 5% over its first 1.6 s, so the film starts the take at 1.58 s. Raw take in `motion-clips/`.
- `vera-home-prompts.md`, `vera-home-sheet.jpg`, `vera-home-takeC-track.mp3`: Vera at home (24 Dec 2026): the prompts of the three takes and of the failed dry-dress Edit, the take sheet, and the call's voice track.
- `hotel-arrival-sheet.jpg`, `hotel-arrival-prompt.txt`, `hotel-arrival-track.mp3`, `hotel-arrival-shot1-frame54.png`, `hotel-arrival-shot1-woman.jpg`: the hotel arrival (24–26 Dec 2026): the take sheet, the prompt as sent (`[[lounge]]` and so on stand for the pictures), the voice track, and the frame before and after the missing woman was added.
- `fix-scripts/hotel-pianist-hair.py`: the pianist's dark hair turned white in the wide shot of `lipsync-vera-the-call-from-ishida-1.mp4` (frames 121 to 156), so he is the same man as in the takes round it (26 Dec 2026, no credits).
- `hotel-wait-sheet.jpg`, `hotel-wait-prompt.txt`, `hotel-news-sheet.jpg`, `hotel-news-prompt.txt`: Vera's wait at the bar and Ishida's news (26 Dec 2026): the two take sheets and the prompts as sent.
- `office-A-sheet.jpg` to `office-D-sheet.jpg`, `office-A-prompt.txt`, `office-B1-prompt.txt`, `office-B2-prompt.txt`, `office-C-prompt.txt`, `office-D-prompt.txt`, `office-A-track.mp3` to `office-D-track.mp3`: scene 10, Vera and Jack's first meeting, as five takes (26 Dec 2026), planned in the 3D office (`greybox-guides/office-s10-takes.jpg`): the sheets, the voice tracks and the prompts (`[[wide]]` and so on stand for the pictures). `office-pictures-prompt.md`: the empty view west and the red bird clip.
- `fix-scripts/`, `home-takeC-feet-440.jpg`, `home-takeC-feet-440-fixed.jpg`: how four mistakes in takes were fixed without a new take (its `README.md`).
- `s6-b141-passport-composite/`: how Mara's photograph was put into take 2b's own wallet insert (nw_b141), in place of the child the model drew: the steps (its `README.md`), the scripts, the tracking data, the hand and finger edges, Mara's cleaned photo and the plates. Start from it to swap any flat prop in a take.
