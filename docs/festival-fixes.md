# Festival Cut: problems to fix later

These are notes from the user's reviews. Each problem was let through for now and may be fixed later. Read this before remaking a shot, so the redo deals with it. Search it for the shot or scene. Once an item is fixed, move it to `docs/archive/festival-fixes-done-2026-12-23.md`.

**Fix a take's mistake with HappyWan Edit first** (the user, 21 Dec 2026: "and happywan edit when mistakes arise"): `happy-wan-edit-video` re-renders the take, or just the stretch that's wrong, with the change written in words, at the same length, so no timing moves. Remake only if the edit can't fix it. How: `happywan-video`, "HappyWan Extend, and HappyWan Edit for mistakes".

## To finish later (Dec 2026)

The user's word: "do what you can for now and add note to finish later", with images and voice only until more credits are added. What is left needs video:

| Item | Shot | What to make | About |
| --- | --- | --- | --- |
| 02 | nw_b644, first take | Vera's lines again, facing the camera (below) | a HappyWan take (about 606 credits a second), or HappyWan Edit on the take |
| 04, 09, 10, 11, 13 | see below | only if the user asks: they passed these | HappyWan Edit on the take, or a HappyWan (Route 2) take |
| 01, letter | nw_b636, nw_b479, nw_b509, nw_b526 | optional: the stills below as real motion (HappyWan) | about 606 credits a second |

The ElevenLabs connector would not show the credit balance (Dec 2026: "This connector requires additional permissions"). The user can reconnect it in the connector settings to fix that.

## Small things still open

- **Kaneko's "Eat." (29:19, `nw_b597`):** when this scene is filmed, use the user's pick, `public/film/voice/s25/181-kaneko-softly-eat.mp3`, and play her the same way: gentle, not gruff.
- **Mara's new line in scene 20 (`nw_b526`):** "Keep it." comes out whispered, then "Give it to her when it's over." is spoken. If the user wants it all spoken, re-record it (about 70 credits). The line is in the Festival Cut only, not yet in the screenplay and boards in PlayFrame.
- **Scene 6, take 2a's two-shots:** Ishida listens with his lips softly parted.
- **Scene 69 (`nw_b1109`, `nw_b1112`),** Jack and Mara walking through the Hive: the test take was left out because its last shot moves to a wet street and they stop walking. A redo needs a character picture set in the passage. The raw take is `takes/minimax-route-2-tests/A-s69-hive-passage.mp4`.
- **Mara's hair clip has one look:** the flat red enamel songbird in `public/film/img/props/red-bird-clip.jpg`. In `nw_b213` (scene 9, Vera and Okada, `lipsync-vera-and-okada-the-hair-clip.mp4`) it is a plain orange plastic bird in her moving fingers; send the picture if that clip is ever remade. The photographs on Jack's desk (`nw_b251`) had a wrong one too: corrected on 26 Dec 2026 without a new take (`takes/plans-and-sketches/fix-scripts/office-red-bird.py`).
- **Mara's passport photo stays with Jack** after scene 10 (the user, 26 Dec 2026: "he wouldn't recognise her"): it lies on his desk from the end of `nw_b241`, and Vera leaves it when she gathers the rest. If a later scene in his office is filmed, or he shows someone her picture, use `public/film/img/props/mara-passport-photo.jpg`.
- **Scene 10, `nw_b232`** (an older clip): the lighter Jack has just put down in `nw_b229` isn't on the desk as Vera comes in. Only worth fixing if that clip is ever remade.
- **Lip sync of all 250 talking clips, checked on 31 Dec 2026** (`lips_vs_voice.py`, in the lip-sync skill): one more line was out, Vera's "I believe he was sad." (26:40, `nw_b555`), whose first two sentences came 1.9 s after her lips. Now on them, with a re-paced voice file. Don't check the old clips again, only new ones.
- **Times:** scene 10 grew by 10 seconds on 26 Dec 2026, so a time below that comes after 13:57 now plays 10 seconds later. `docs/festival-video-clips.md` has the exact ones.

How the letter, the room's window and these takes were fixed: `docs/archive/festival-fixes-done-2026-12-23.md`.

## The hotel, the inn raid and the family photo: stills in, video to come (23 Dec 2026)

**These stills are stand-ins.** The user: "these will eventually be replaced with video dont forget", "but good to have as references". Don't polish them or spend more credits on them. When a scene is filmed (HappyWan, Route 2), use them as the storyboard for its places, clothes, props and staging. They have no depth maps on purpose ("forget depth maps"). `shotPictures` in `src/data/festival-cut.json` gives one shot its own picture; `pictureReplacements` changes a picture everywhere it shows.

**Vera in the hotel (50:24-50:51 and 54:13-54:50).** All video since 26 Dec 2026: the arrival (50:29), the wait (54:17) and Ishida's news (54:41). Ready for the night: lipstick on, the wine-red dress, the face of the phone call. The user on the scene: "i like pic at 50:29 so keep that as ref for that scene but reproduce with lipstick on", and "i meant scene when the seated couple watch her walk in".
- **The scene's reference:** `public/film/img/festival/s66/492-shaking-the-rain-lipstick.jpg` (she walks in, the seated couple watch). The others are in `festival/s65`, `s66` and `s72`, all ending `-lipstick`.
- The phone clip (`lipsync-vera-the-call-from-ishida-2.mp4`) has the lipstick painted on, frame by frame. Its old version is in git history.
- Not matched yet: the dress straps are wide in the hotel stills and the phone clip, thin in the arrival, the wait, Ishida's news and the later takes. In the wait (54:23) her handbag hangs on her shoulder; it isn't in the shots after. At her door (50:23) the umbrella has a brown wooden handle; everywhere after it is pale blue.
- The piano in the wait has a made-up maker's name on it. The user: "leave lettering".
- **Her dress was soaked the moment she left the hotel** (55:22, `nw_song_b6`): done on 24 Dec 2026 with no new take. The shine of the water is taken off her dress and hair (`bad-guy-run-a1-1-dry.mp4`); the HappyWan Edit had failed. If the user wants her bone dry, a new 5 s take is about 3,000 credits.

**The inn raid (39:22-41:00, 36 stills in `public/film/img/festival/inn-raid/`, numbered in film order).** The plan for filming it, shot by shot: `takes/plans-and-sketches/inn-raid/plan.md` (26 Dec 2026). All are filmed and in the film since 29 Dec 2026, the fight in the dark lobby (20 to 24) last. At the gate the pickup is a newer model than in the other shots, tinted to the same navy (27 Dec 2026). The truck was remade inside the cab, his foot on the gas and the ignition heard over the song (the user, 26 Dec 2026).
- **Three black cars, three men, and Jack sees two of them** (at 41:23 he says "Two that I saw. Masks."). The leader and one man go in by the front. The third waits outside, comes round to the back step and fires at Jack crossing the mud. All three stand at the broken gate at the end. The words of `nw_b789` and `nw_cut_inn-raid_b2` say three cars and two men, and so do the two scenes' titles in the editor (`sceneTitles`, 28 Dec 2026).
- **The way out:** Jack's window, west along the upstairs corridor, the bath, the tin roof, the gutter, the back step, the kitchen (Mrs. Noda into the pantry), the light switch, the lobby (he takes the gunman while the machine talks), the pantry ("I'm sorry."), the back door, across the mud, the truck's passenger side, the farm gate, the track north to the highway. The 3D is `inn-set.js` and `inn-raid.js` in `scripts/festival/greybox/`; its camera views are in `takes/greybox-guides/inn-raid/`.
- **Masks and guns.** All the raiders wear black masks and carry guns; **Jack has no gun**. Say it plainly in a prompt: a scene from a film, actors with prop guns, nobody hurt, no blood. All five picture sheets passed with that wording. Don't disguise words to get past a filter; if a model refuses, tell the user.
- **Look:** natural light and real materials, like the rest of the film (the user found the old pictures had "a comic book look").
- **Faces drift in wide shots.** The sheets gave Jack another man's face in seven small shots. Enlarge every small face before using a picture. One "recast" sheet (all the small faces enlarged on one page, with his own close-ups as the reference) put them right for 611 credits.
- **Masks elsewhere:** scene 2's men wear balaclavas, scene 1's are hooded, the Hive raid's (69:55) only cover the lower face. Decide on one look when those scenes are filmed.

**The family photo is one print.** `public/film/img/festival/props/vera-family-photo-print.jpg`: her father in a grey suit holds both girls' hands under the noodle shop's sign, Mara small in pink on the left, Vera in beige on the right. Give it to every take that shows the photo out of its frame. It now shows in scene 10 (`lipsync-vera-and-jack-thats-us.mp4`, its first 49 frames, and the shots after it up to `nw_b266`) and in all five shots of scenes 54 to 56 that show it: the arcade (43:34), the kiosk (43:42), the corridor (44:04) and the noodle bar (44:09 and 44:26). The first three still showed other photos until 28 Dec 2026 (`fix-scripts/one-print.py`, by hand). The same day it went into its frame at 4:52 (`nw_b79`, scene 4): that close-up had no shop sign, though the next shot (4:57) goes in on it. Small difference left: her father has a thin moustache in it, and none in the clipping and the photo with Jack (14:09 to 14:12).
- **The shop's sign is the one in that photo:** `public/film/img/props/kaneko-sign-board.jpg`, a cream board with 金 over 子 and a noodle bowl on the right. The story says so ("They match", 44:09), but the wall had a brown board with the name across. Since 28 Dec 2026 the real one hangs in all eleven stills that showed another (21:01, 21:04, 21:12, 21:25, 21:45, 44:09, 44:12, 44:39, 44:45, 45:06, and in Kaneko's arms at 78:21), by hand (`fix-scripts/shop-sign.py`). Give the board to every take in the shop. Left as they are: the new bar (78:38 on, partly video) has the same lettering and bowl on a narrower, upright board; the small drawing at 68:15 (video) has the name across, as has the photo with Jack at 14:12.
- Once she has taken it out, **the frame at home is empty**: a plain grey-brown card behind the glass. Done by hand on 28 Dec 2026 in the ten pictures that showed it (50:28 to 50:37 and 61:08 to 62:52, all ending `-empty-frame`, `fix-scripts/empty-frame.py`). The takes of 58:43 to 59:40 don't show the frame. For a take in her flat after scene 10, send `sets/vera-apartment-day/wide-empty-frame.jpg` or `reverse-empty-frame.jpg` and say the frame on the cabinet is empty; before scene 10 it holds the photo, as in `wide.jpg`.

**The drive away and Jack's wound (41:00 to 42:20).** The drive is one 12 s take, in the film since 29 Dec 2026: `takes/plans-and-sketches/drive-away/plan.md`. Jack's face tells the thought (who knew where he was going?); two short looks back could say it more plainly, without credits, if the user wants them (the plan says which).
- **The wound:** one cut at the hairline above his **left** eyebrow (the right of the picture when he faces us), blood down that side to his collar, as the bathroom clips from 41:36 show it. For every take from the gate on, send `cast/nw_jack/coat-head-cut.jpg`.
- **At Vera's door he knocks on the wrong door** (the user saw it, 30 Dec 2026: "well fix later just leave note", "keep it in for now"). The door (41:28 to 41:35, `nw_b872` and `nw_b875`) is one 7 s HappyWan take since 30 Dec 2026. In its first shot (0 to 1.96 s) he knocks on a door in the side wall, with Vera's own door, the END one, in the picture behind him; the third shot is right: they go in at the end door.
  - **The fix, about 1,300 credits, when the user says:** that one shot again from a start picture, so that the place can't drift: `takes/plans-and-sketches/scene-53-happywan/door-shot-1-fix.md` has both prompts. Then it goes over the clip's first 47 frames, with its own knocks.
  - **Why it happened:** the prompt's map put her door at the far end, but the shot itself said only "the grey steel door", and the walkway picture shows two. Name the door in the shot, and say what is behind the person.
- **The kiss (42:29) has the plaster on** since 30 Dec 2026: the still showed the cut open again, right after she covers it. By hand, from the clip before (`fix-scripts/kiss-plaster.py`); the still's cut-out layers were changed too.
- **Cars keep to the left.** At 41:12 the pickup drove on the right: since 28 Dec 2026 its clip is mirrored (`s50-pickup-keeps-left.mp4`). Two stills to put right when they are filmed: 60:22 (`nw_b1293`), where the sedan faces us while the man walks away from us, so it can't be keeping pace with him, and 60:51 (`nw_b1304`), where it is on the right half of the road.

**Vera at home (58:43 to 59:40) is video since 24 Dec 2026:** `takes/plans-and-sketches/vera-home-prompts.md`. MOM is only on the lit screen of her phone: the back is plain (the user: "one problem with phone it says mom on the back", of still `s76/315`).

**What the rest costs** (HappyWan, 720p, about 606 credits a second): every still left in the film, without the credits and title cards, is about 47 minutes, so **about 1.7 million credits**, or 1.95 million with 15% for remakes. The shots with speech are 27 of those minutes, about 1 million. The raid and the drive away are done; scene 27 needs about 71,000 (29 Dec 2026).

## When the film is finished and there are credits to spare

- **Vera carries her shoe and walks home barefoot** (the user, 22 Dec 2026: "future note for when i can afford it after finishing the movie - she carrys her shoe like most women would - and walks back bearfoot"). She loses the right shoe in `nw_song_b18` (56:23). Now she keeps the left heel on to the end of the sequence; it is more natural that she takes it off and carries it.
  - **The walk home, all three shots:** `nw_song_b40` (58:28, the walkway and the end door), `nw_song_b41` (58:33, coming in) and `nw_song_b42` (58:38, on the floor, the shoe beside her or still in her hand). One 16 s HappyWan take for the three, about 9,700 credits, so the shoe stays in the same hand.
  - **First:** a new version of her soaked character sheet (`cast/nw_vera/dress-wet-sheet`) with both feet bare and the one red heel held by its strap or back in her left hand (Nano Banana 3, about 460 credits). The key is in her right hand at the door.
  - **Leave as they are:** the meeting under the tracks. `nw_song_b24` (56:48) is a close shot of the one heel and the bare foot, and she can take the heel off after it. The last sight of the lost shoe is `nw_song_b34` (57:58).

## Roadside inn takes (HappyWan, Dec 2026)

The user's review, 12 Dec 2026: "keep em just reference mistakes". These stay in the film as they are. The mistakes are noted here so later takes avoid them.
- **B2a, the phone call, `nw_b762`** (`lipsync-vera-and-jack-did-you-find-anything-1.mp4`). The take stays on Vera for all 20 s, while Jack's lines play over her: "It's me." (about 4.0 s) and "The coast. An inn off the highway. The phone is pink." (10.6 to 15.0 s). The user: "keep the phone call but should have switched to Jack too". The fix, if ever wanted, is Jack at the lobby's pink payphone (`sets/inn-lobby-night/wide.jpg` and the Jack head), lip-synced to his two lines, cut into `nw_b762` as inserts. That would be a take of about 12 s, roughly 7,300 credits.
- **B2b, `nw_b770`.** The take's first shot, over Jack's shoulder at the payphone, drew two Jacks. It was left out, and `nw_b770` stays a still.
- **E, the raid's opening (`nw_b789` to `nw_b802`).** Masked men didn't work. Taken out of the film; the raw take is in `takes/happywan-inn/`.
- **C4, `nw_b783`.** Mrs Noda's last line ends about 0.1 s before the cut, tighter than the half-second rule.

### Why they happened

- **The phone call never cut to Jack.** The board holds `nw_b762` as one 20 s picture of Vera on the phone. The planned 38 s take covered both ends, but it timed out. When it was split, B2a got only Vera's flat and her head as references. A model can't cut to a person or a room it hasn't been given, so it stayed on her. The plan followed the boards' shot list instead of asking how a phone call should play.
- **Two Jacks.** The prompt asked for a shot over Jack's shoulder. The only man the model had a picture of was Jack, so it gave the shoulder in front of the camera his face too. Every person in frame takes the face of a reference unless the prompt and the pictures keep them apart.
- **The masks.** The model had no picture of a masked man, only words. It drew the men as dark hooded figures, half-masked and different from shot to shot, so they read as unclear rather than threatening. Faces it has a picture of hold; anything described only in words drifts.
- **C4's tight ending.** HappyWan re-paces speech. It spoke Mrs Noda's lines 1.7 to 3.1 s later than the track, which pushed her last line up against the end of the take. A track padded with silence didn't stop that.
- **In short:** the takes go wrong where the prompt leans on words for something the pictures don't show (a second room, a second man, a mask), and where the take is planned from the boards instead of from how the scene plays.

## Batch four lip syncs (MiniMax H3, Dec 2026)

All fourteen takes went in on the user's word ("the rest are all good"). The numbers are the order of the review copies. The method and the lessons are history now: `.claude/skills/whole-shot-lipsync/history/nov-2026.md`, "The fourth MiniMax batch".

### The user's notes

**01: scene 25a, nw_b636** (`lipsync-vera-and-jack-whats-this.mp4`). Patched with a still, Dec 2026.
- Problem: Vera already had the breakfast in front of her before Jack gave it to her.
- Cause: the take opened on the reference insert "exactly as in that picture", and that still has the plate on the counter already.
- The patch: the take's first shot (frames 0 to 65, 2.75 s, to its own cut) is now a still of the same over-the-shoulder framing with the counter bare and Jack's hand bringing the plate in, on a slow push. "What's this?" plays over it, then the take's wide, where he is still holding it out. The still is in the file itself: a cutaway would have restarted the clip.
- If the take is ever remade: open on the bare counter, with Jack's hand sliding the plate in on "What's this?" (about 1.5 s), then cut to the wide, where he holds it out.

**02: scene 25a, nw_b644, first take** (`lipsync-vera-she-used-to-stand-over-me.mp4`, frames 0–287)
- Problem: Vera talks looking across the counter. She should be facing slightly towards the camera.
- Cause: the prompt had her "look up at the cooking show on the television" while she talked.
- For a redo: keep her look near the lens: "three-quarter view, turned slightly towards the camera, eyes just off the lens, half smiling at a memory".

### Smaller things found in checking

The user passed these.

- **04: scene 29, nw_b718** (`lipsync-mrssakai-and-jack-the-police-already-came.mp4`). Its cuts land about 0.4 s after the asked times. The voices are in step.
- **09: scene 29, nw_b728, second take** (`lipsync-mrssakai-he-left-these-here.mp4`). The model added a cut of its own at 7.0 s of the take. That is 0.4 s before Mrs Sakai finishes "Maybe on purpose", so the end of the line plays over the next framing.
- **10: scene 60, nw_b985** (`lipsync-mara-she-was-right-there.mp4`). Mara's first phrase, "She was right there.", is mumbled.
  - The take's sound doesn't match our track from 3.6 to 5.2 s (`sync_check.py`), so her lips there were made for a mumble, not the words.
  - The film plays its own voice over the take, so only the mouth is off.
- **11: scene 60, nw_b991, first take** (`lipsync-mara-and-jack-she-was-so-happy.mp4`). The cut comes 0.3 s after Mara's last word, short of the half-second breath.
- **13 → 14: scene 60, nw_b996** (`lipsync-jack-moving-you-out-of-here.mp4`, then `lipsync-mara-and-jack-and-then.mp4`).
  - Take 13 added a cut of its own at 7.08 s, onto the framing that take 14 opens on.
  - So the join at frame 259 has nearly the same picture on both sides, and the face jumps a little.

## Okada's bar: where Mara hides (decided 16 Dec 2026)

The user: "mara hides behind bar by the crates. because okada says he found clip there." Scene 27a has Okada in the back moving crates ("That is why I gave you the clip"), and scene 64 says "Behind the counter. Like the girl's clip." So Mara hides **behind the counter, in the gap between the beer crates and the ice bin** at the far (north) end, as the bar plan has it (`takes/greybox-guides/bar-plan.jpg`, camera V5).

**Done, 30 Dec 2026: scene 2 is one new take** (2:06 to 2:41, HappyWan at 480p, `takes/plans-and-sketches/bar-mara-hides/plan.md`). The car comes back, she says "They're here." and hides behind the counter by the crates, the two masked men come in by the street door, and she wears scene 1's coat, cardigan and bird clip all through. The old clips are in `takes/scene-2-previous/`. What went wrong on the way:
- **She came through the counter** (the user: "she runs through the bar better make note to fix"). The prompt had her come "from the right", but HappyWan kept the reference picture's camera, and there the right side is all counter. Say where a person comes in by what the picture shows.
- **The redo put the journalist by the street door** and faded him out, because the prompt called him "out of the picture, close by on the right". HappyWan draws whoever is named: put everyone who is near inside the frame, at a named place.
- **Two shots remade alone never matched the rest** (the user: "best do the whole scene again this time"). The whole scene as one take worked at once.

The 14 mirrored day pictures (scenes 8, 27a and 81) are listed in `takes/greybox-guides/bar-audit.jpg`.

## The new opening of scene 1 (the user's idea; in the film since 31 Dec 2026)

"use crane camera technique somewhere maybe before at beginning of street scene could start helicopter view of city and a crane shot to mara? just some ideas to be a bit more creative. but must match the overall look and feel", then "Make the crane opening".
- **The take:** `takes/plans-and-sketches/opening-crane/opening-480p.mp4` (13 s, 480p, 4,244 credits with its city picture), right first time; the user's "yes" on 31 Dec. It plays over `nw_b6` with its own sound, put in by `install.py` there; `plan.md` has the result and the framing. Every later scene plays 9.08 s later than in notes from before it.
- The new take of the bar has the first two crane moves: down to the journalist at its start, up over the counter at its end.

**The song over scenes 1 and 2** is the full Glimmering Haze since 30 Dec 2026 (3 min 10 s, `public/film/audio/glimmering-haze.mp3`; the 60 s version is deleted). Since 31 Dec 2026 it starts with the first picture of scene 1 (the user: "start music straight away at the start"; `clipPatches`, `ac_mus_760`), from 2.42 s into the file: before that it is a swell nobody can hear. The first hit comes a third of a second in. Its silence (59.5 to 61.6 s) falls as Sakai turns his back (`nw_b1723`) and it comes back on the headlights (`nw_b26`, to the frame). From 72.3 s it holds its breath and the beat returns at 75.6 s, 14.03 s after `nw_b26` starts: the place for the shot. Its quiet part (130 to 141.4 s) covers "They're here", and it ends as the masked men come into the bar, so the murder has no music. If a shot before `nw_b26` changes length, change `inMs` by as much.

## Scene 1 redo (HappyWan, 13 Dec 2026)

The opening street, remade from a high view of the lane, its two views and the cast heads (the user: "redo the opening street scene must make spatial and logical sense"). Seven takes are in the film: 1 (b8 to b12; the new opening replaced its b6), 2 (b13 to b18), 3 (b20 to b1723), the grey-box take over b24 and b25 (15 Dec), 5 (b35, b37), T6 (b39 to b42, 15 Dec) and 7 (b46 to b48).
- **Still the old clips and boards:** b26 to b33 (the sedan, "After twenty years", the shot) and b38 (the car leaves).
  - Take 4, the shooting, was blocked by the provider ("may violate our Terms of Service"). A retake should keep the gun and the shot off screen.
  - Take 6 (T6), the kneeling exchange, was made on 15 Dec 2026 with an 18 s grey-box guide (21,814 credits). It is in the film whole, over b39 and b42. At first only its shots 1 to 3 went in, with the old b42 lip sync kept for the two lines (the user: "Install T6 keep old b42"). But that clip's look didn't match: Mara in a black leather jacket instead of the dark wool coat, Sakai on his side with his cap off, a different street. So T6's shots 4 to 6 replaced it (the user: "b39 to b42 cut dosent work. style change in video. maybe run the old one through a lipsync model later"). **Open:** in shots 4 and 5 the sound is right but the lips aren't (the user: "t6 is missing 'have what' from lipsync"). Sakai's mouth moves around "Don't let them have it." but not on the words, and Mara's stays open through "Have what?". The fix is a video lip-sync model run over the raw take's 11.17 to 16.21 s (`takes/happywan-scene-1/`), then re-laid with `install_run_clip.py`. In shot 2 she bends over him rather than kneeling. Why the lips failed, and the rule now in CLAUDE.md ("Lips follow the sound exactly"), are in the HappyWan skill: the guide's grey faces never moved, a line started 0.1 s after a cut, and the prompt didn't say whose lips form which words when.
- **Take 5:** the film stops at its 7.8 s cut, because the old man's body vanishes from the lane after it. The sedan came out white.
- **Take 7:** in the puddle shot (b1724) the blood pours down from above instead of seeping in.
- **Take 3:** the old man doesn't shake his head (he closes his eyes). (Fixed 15 Dec 2026: the grey-box take now plays over b24 and b25, a raised hand and a deliberate shake; the user: "perfect".) Before that, the old head-shake clip was back over b25 at the user's request, but it looks north (the bar behind him) while take 3's close-ups on either side look south (the crossing behind him), and its face is darker. A short retake of the shake, facing south, would fix both.
- **Take 1:** "Not tonight" played 4.6 s before her lips say it until 31 Dec 2026 (the user: "out by loads"). In December parted lips had been taken for the line, and the sync guard had recorded that wrong place. Now on her lips (preview frames 616 to 635 of `nw_b6` on).
