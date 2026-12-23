# Festival Cut: problems to fix later

These are notes from the user's reviews. Each problem was let through for now and may be fixed later. Read this before remaking a shot, so the redo deals with it. Delete an item once it is fixed.

**Fix a take's mistake with HappyWan Edit first** (the user, 21 Dec 2026: "and happywan edit when mistakes arise"): `happy-wan-edit-video` re-renders the take, or just the stretch that's wrong, with the change written in words, at the same length, so no timing moves. Remake only if the edit can't fix it. How: `happywan-video`, "To try next".

## To finish later (Dec 2026)

The user's word: "do what you can for now and add note to finish later", with images and voice only until more credits are added. What is left needs video:

| Item | Shot | What to make | About |
| --- | --- | --- | --- |
| 02 | nw_b644, first take | Vera's lines again, facing the camera (below) | a HappyWan take (about 606 credits a second), or HappyWan Edit on the take |
| 04, 09, 10, 11, 13 | see below | only if the user asks: they passed these | HappyWan Edit on the take, or a HappyWan (Route 2) take |
| 01, letter | nw_b636, nw_b479, nw_b509, nw_b526 | optional: the stills below as real motion (HappyWan) | about 606 credits a second |

The ElevenLabs connector would not show the credit balance (Dec 2026: "This connector requires additional permissions"). The user can reconnect it in the connector settings to fix that.

## Kaneko's "Eat." in the storeroom (29:19, nw_b597): waiting for the user's pick (23 Dec 2026)

The user: "keneko tells mara "eat" in store room and hands her rice. but her voice is angry and harsh. tone it down", then "ill chose". Four softer readings in her own voice (`vUzt8mUMt5vwWOoJ6szl`, eleven_v4, 124 credits) are in `takes/audio/kaneko-eat/`: `choice-1` to `-4.mp3` are the ones they were sent, numbered the same (1 is the softest by measurement); each `raw-N.mp3` holds several readings. To put the pick in: copy it to `public/film/voice/s25/`, point `clipPatches.ac_vox_307` at it (`src`, `durationMs`), then build and test.

## The hotel, the inn raid and the family photo: stills in, video to come (23 Dec 2026)

**These stills are stand-ins.** The user: "these will eventually be replaced with video dont forget", "but good to have as references". Don't polish them or spend more credits on them. When a scene is filmed (HappyWan, Route 2), use them as the storyboard for its places, clothes, props and staging. They have no depth maps on purpose ("forget depth maps"). `shotPictures` in `src/data/festival-cut.json` gives one shot its own picture; `pictureReplacements` changes a picture everywhere it shows.

**Vera in the hotel (50:24-50:40 and 54:17-54:41).** Ready for the night: lipstick on, the wine-red dress, the face of the phone call. The user on the scene: "i like pic at 50:29 so keep that as ref for that scene but reproduce with lipstick on", and "i meant scene when the seated couple watch her walk in".
- **The scene's reference:** `public/film/img/festival/s66/492-shaking-the-rain-lipstick.jpg` (she walks in, the seated couple watch). The others are in `festival/s65`, `s66` and `s72`, all ending `-lipstick`.
- The phone clip (`lipsync-vera-the-call-from-ishida-2.mp4`) has the lipstick painted on, frame by frame. Its old version is in git history.
- Not matched yet: the dress straps are wide in the hotel stills and the phone clip, thin in the entrance picture and the later takes.
- **Her dress is soaked the moment she leaves the hotel** (the user). She is dry in `bad-guy-hotel-6.mp4` (55:18) and already soaked in `bad-guy-run-a1-1.mp4` (55:23, `nw_song_b6`, 4.8 s). Fix with a HappyWan Edit of that one shot, about 5,800 credits: dry dress and hair as she steps out, and the rain darkens them while she stands and starts to run.

**The inn raid (39:12-40:44, 36 stills in `public/film/img/festival/inn-raid/`, numbered in film order).**
- **Three black cars, three men, and Jack sees two of them** (at 41:23 he says "Two that I saw. Masks."). The leader and one man go in by the front. The third waits outside, comes round to the back step and fires at Jack crossing the mud. All three stand at the broken gate at the end. The words of `nw_b789` and `nw_cut_inn-raid_b2` say three cars and two men; the scenes' titles in the editor still say four.
- **The way out:** Jack's window, west along the upstairs corridor, the bath, the tin roof, the gutter, the back step, the kitchen (Mrs. Noda into the pantry), the light switch, the lobby (he takes the gunman while the machine talks), the pantry ("I'm sorry."), the back door, across the mud, the truck's passenger side, the farm gate, the track north to the highway. The 3D is `inn-set.js` and `inn-raid.js` in `scripts/festival/greybox/`; its camera views are in `takes/greybox-guides/inn-raid/`.
- **Masks and guns.** All the raiders wear black masks and carry guns; **Jack has no gun**. Say it plainly in a prompt: a scene from a film, actors with prop guns, nobody hurt, no blood. All five picture sheets passed with that wording. Don't disguise words to get past a filter; if a model refuses, tell the user.
- **Look:** natural light and real materials, like the rest of the film (the user found the old pictures had "a comic book look").
- **Faces drift in wide shots.** The sheets gave Jack another man's face in seven small shots. Enlarge every small face before using a picture. One "recast" sheet (all the small faces enlarged on one page, with his own close-ups as the reference) put them right for 611 credits.
- **Masks elsewhere:** scene 2's men wear balaclavas, scene 1's are hooded, the Hive raid's (69:55) only cover the lower face. Decide on one look when those scenes are filmed.

**The family photo is one print.** `public/film/img/festival/props/vera-family-photo-print.jpg`: her father in a grey suit holds both girls' hands under the noodle shop's sign, Mara small in pink on the left, Vera in beige on the right. Give it to every take that shows the photo out of its frame. It now shows in scene 10 (`lipsync-vera-and-jack-thats-us.mp4`, its first 49 frames; the old version is in git history), at 43:56 and at 44:13.
- Once she has taken it out, **the frame at home must be empty or gone**. It still holds a photo at 50:24 and in the later apartment pictures (58:43, 58:59, 60:53, 61:01, 61:08, 61:36, 62:37).

**What the rest costs** (HappyWan, 720p, about 606 credits a second): every still left in the film, without the credits and title cards, is about 47 minutes, so **about 1.7 million credits**, or 1.95 million with 15% for remakes. The shots with speech are 27 of those minutes, about 1 million. The raid's stills are about 57,000, scene 10's about 44,000, scene 27's about 71,000 and the hotel arrival about 13,000.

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

## Route 2 test takes (MiniMax H3, Dec 2026)

Three 15 s takes made from only the room and the characters (the lip-sync skill, "Route 2"). The user: "some came out really good", and "don't install the jack and mara one - install rest".
- **In:** B, scene 9 `nw_b213` (`lipsync-vera-and-okada-the-hair-clip.mp4`), and C, scene 72 `nw_b1178` + `nw_b1183` (`lipsync-vera-the-call-from-ishida-1/2.mp4`).
- **B, a small sync gap.** The take starts Okada's "Behind the counter." 0.63 s early and "After." 0.48 s early. His line plays 0.55 s earlier in the film to meet his lips (`clipPatches` `ac_vox_105`, its subtitle in `textPatches` `nw_b213`), so each word is within about 0.08 s of his lips.
- **Not in: A, scene 69 `nw_b1109` + `nw_b1112`** (Jack and Mara walking through the Hive). Its last shot, from 10.75 s, took the wet street from the character picture `s70-02` instead of the passage, and they stand instead of walking on. The raw take is kept in `takes/minimax-route-2-tests/A-s69-hive-passage.mp4` (also generation `U2P9elYIhXF5VX9zyjEw` on the ElevenLabs flow `GNjWF52EEzMxE3M9ROKD`), if the user wants another look. A redo would need a character picture set in the passage.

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

Two scene 2 clips stage it wrongly and need remaking, from the bar's 3D views (`scripts/festival/greybox/bar.js`) and the empty bar at night (`public/film/img/sets/small-bar-night/`):

| Clip | Shot | What is wrong |
| --- | --- | --- |
| `alive-s2-door-opens-behind-her.mp4` | nw_b57 | Mara hides on the customer side, by the street door |
| `alive-s2-from-the-floor.mp4` | nw_b60 | the man comes from the far end; he comes in by the street door (south) |

The 14 mirrored day pictures (scenes 8, 27a and 81) are listed in `takes/greybox-guides/bar-audit.jpg`.

## Scene 6: which side the window is on (found 16 Dec 2026)

Not a review note: the rebuilt 3D room (`scripts/festival/greybox/s6.js`) checked against the film's 35 scene 6 shots (`takes/greybox-guides/s6-audit.jpg`). The film's wides put the one window centred in the north wall, Vera at the west end of the table (screen left), Ishida at the east end (screen right), every camera south of the line between them. So in a single of Ishida the window can only show at his LEFT, and in a single of Vera only at her RIGHT. Ten shots break that; whether to remake them is the user's call. Remake each from the model's camera named here (the setup letters are on `takes/greybox-guides/s6-plan.jpg`, the views on `s6-coverage.jpg`).

| Shot | Picture or clip | What is wrong | Camera |
| --- | --- | --- | --- |
| nw_b120 | `lipsync-vera-and-ishida-i-speak-japanese-2.mp4` (picture 54) | the window on Ishida's right. **Remade 20 Dec 2026 (take 1).** | C |
| nw_b129~fc1 | `lipsync-ishida-and-vera-you-grew-up-here-4.mp4` | the window on Ishida's right. **Remade 20 Dec 2026 (take 2a).** | C |
| nw_b151 | `57-he-waits.jpg` | the window on Ishida's right. **Remade 20 Dec 2026 (take 3).** | C |
| nw_b151~fc1 | `lipsync-ishida-did-she-mention-kanda-friends-there-work.mp4` | the window on Ishida's right. **Remade 20 Dec 2026 (take 3).** | C |
| nw_b168 | `408-a-matter-between-criminal-groups-r1.jpg` | over Vera: the window on Ishida's right. **Remade 20 Dec 2026 (take 4).** | D |
| nw_b122 | `lipsync-vera-and-ishida-i-speak-japanese-4.mp4` | the window straight behind Vera (picture 55 has it at her right, as it should be). **Remade 20 Dec 2026 (take 1).** | F |
| nw_b137, nw_b137~fc2 | `323-the-pen-stops.jpg` | the window straight behind Vera. **Remade 20 Dec 2026 (take 2b).** | E |
| nw_b137~fc1 | `lipsync-vera-she-was-four-she-doesn-t-remember-him.mp4` | the window straight behind Vera. **Remade 20 Dec 2026 (take 2b).** | E |
| nw_b141~fc1 | `lipsync-vera-she-gave-me-two.mp4` | the window straight behind Vera. **Remade 20 Dec 2026 (take 2b).** | F |
| nw_b128 (small) | `lipsync-ishida-and-vera-you-grew-up-here-2.mp4` | her umbrella hangs on the far wall; it leans on her chair. **Remade 20 Dec 2026 (take 1).** | D |

b120 and b122 are inside one HappyWan take (b119–b122), and b128 and b129~fc1 inside another (b127–b129~fc2): remaking them means remaking that exchange, with the room's sides said in the prompt.

**The remake (the user, 16 Dec 2026: "Remake the 10 shots"), in four HappyWan Route 2 takes** (the empty room, its bare west and east walls `police-interview-night/west.jpg` and `east.jpg`, the two cast heads; walls and words, no guide video). Each take's sheet, prompt and track are in `takes/plans-and-sketches/s6-take<N>-*`.
- **Take 1, nw_b118–nw_b128 (38 s): in the film (20 Dec 2026)** as `lipsync-ishida-and-vera-you-must-be-cold-1` to `-7`, fitted to the take (the lines moved to where its sound has them, the shots retimed to its cuts; Ishida's "…We like to take care with these things." plays on two frames over the form insert, an L-cut). It fixes b120, b122 and b128. The clips it replaced are in `takes/scene-6-previous/`.
- **Takes 3 and 4: in the film (20 Dec 2026).** Take 3 (nw_b151, 12 s) as `lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-1` to `-3`: Ishida mouthed Vera's off-screen "No.", so the film cuts to 20 frames of her from take 1 there (the user: "maybe it can just cut to her listening"; `takes/plans-and-sketches/s6-take3-prompt.md`). Take 4 (nw_b168, 20 s) as `lipsync-ishida-and-vera-two-separate-things-1`.
- **Take 2 (nw_b129–nw_b141~fc1) timed out** at 39 s ("Timed out while processing", node `vkrtGi3J41T2lqUt1Cer`; whether it was charged isn't known). It was split at its middle cut, where Ishida hands over to Vera, into take 2a (shots 1–3, nw_b129–nw_b129~fc2, 23 s, node `S6mx0L94VtosgQ1twXt0`, 13,937 credits) and take 2b (shots 4–6, nw_b137–nw_b141~fc1, 17 s, node `goVdKfweUW0pmP7470GM`, 10,301), both run 20 Dec 2026. Their tracks leave the off-screen speaker out of each single (`s6-take2a-track.mp3`, `s6-take2b-track.mp3`). **Both are in the film (20 Dec 2026)**, fitted to the takes as take 1 was: take 2a whole as `lipsync-ishida-and-vera-voss-you-grew-up-here-1` to `-3`, take 2b as `lipsync-vera-she-was-four-and-the-photograph-1` to `-4` (prompts and notes: `takes/plans-and-sketches/s6-take2a-prompt.md`, `s6-take2b-prompt.md`). The clips they replaced are in `takes/scene-6-previous/`.
- **nw_b141, the passport photograph: take 2b's own insert, with Mara put in.** Take 2b cut to Vera's hands: she opens her wallet, lifts the photograph, looks at it and hands it across. The model had no picture of Mara, so the photograph showed a child. Rather than remake it (the user: "it has to be visually perfect so don't have to cut to the script if other ways make it better"), Mara's photograph from the b145 still was tracked onto the card frame by frame, with Vera's fingers in front: `s6-passport-photo-mara.mp4` (2.2 s, the take's frames 191–243, so no timing moved). It replaces the LTX clip `ltx-passport-photo.mp4`, whose view of the photo didn't match the shots around it. The method is in `takes/plans-and-sketches/s6-b141-passport-composite/`.
- **Take 5, nw_b145–nw_b149 (14 s): in the film (21 Dec 2026)** as `lipsync-ishida-and-vera-when-did-you-last-see-her-1` to `-4` (node `TgRcc6j5D3QvznwVpXWa`, 8,483 credits). It replaces the four stills between take 2b and take 3: the b145 insert, whose table top didn't match the takes around it, becomes Ishida's hands laying Mara's photograph on the form and squaring it, then Vera ("Thursday. At my apartment. We had dinner."), Ishida ("And how did she seem?"), Vera ("Normal."). Mara's photograph went in as its own reference (`public/film/img/props/mara-passport-photo.jpg`, cleaned from the b141 composite) and came out right first time. The lines are fitted to the take (`ac_vox_68` to `ac_vox_71`; "Normal." placed by the lip shapes). nw_b147 and nw_b148 had no subtitles in either cut; the Festival Cut now gives them their lines (`textPatches`). Prompt and notes: `takes/plans-and-sketches/s6-take5-prompt.md`.
- **nw_b176, the rain on the frosted window: a motion clip (21 Dec 2026)** as `s6-rain-on-the-frosted-window.mp4` (LTX 2 Fast, 10 s, node `ORd49e1w68gY3kO6xnzt`, 2,424 credits). Rain runs down the glass behind Vera's still fist, the crushed cup and the spilt tea, with the take's own rain and hum in the file; Ishida's "Go home, Miss Voss…" plays over it off screen as before. LTX pushed the camera in about 5% over its first 1.6 s although the prompt said it doesn't move, so the film starts the take at 1.58 s (204 frames, the shot's own length, nothing retimed). Notes: `takes/plans-and-sketches/s6-b176-prompt.md`; raw take in `takes/motion-clips/`.
- **Still open in this stretch:** in take 2a's two-shots Ishida listens with his lips softly parted.

**Vera's "I speak Japanese." is now spoken in English** (the user, 20 Dec 2026: "do it in english"). The film's voice said it in Japanese (日本語は話せます, "Nihongo wa hanasemasu"). The new line is `/film/voice/s6/55-vera-coolly-i-speak-japanese-english.mp3`, in her saved voice `4Rn2L1CRjYh93G56jNXI` ("Vera", eleven_v4, "[coolly] I speak Japanese.", −19.8 LUFS against the film's −19, so no gain fix). It replaces the Japanese file in `clipPatches.ac_vox_52`. Take 1 (20 Dec 2026) was made with it, so it now sits where the take's own sound has it (0.53 s into nw_b122), with its lip-sync timing. The subtitle was already English and is unchanged. The Japanese files stay in the repository.

## Story

**The Sakai letter now goes from Mara to Jack** (fixed Dec 2026 with option 3, "both"). The user found the hole: Mara never gave Jack the letter, yet he leaves it at Vera's door in scenes 77–79.

How the letter moves now:
- **Scene 18, nw_b479:** the first shot's second half (frames 72–144) is a cutaway: the sketchbook open at its back cover, and Jack drawing out the folded letter, crumpled once and smoothed flat (`/film/img/festival/cutaways/the-letter-in-the-back-cover.jpg`). Then the letter under the lamp, as before.
- **Scene 20, nw_b509:** from frame 320 to the end of the shot, as Mara says "I know. I listen to them." and Jack asks "Why were you in Kanda, Mara?", his hand lays the letter on the flour sack (`jack-lays-the-letter-down.jpg`). She answers with its story ("He wrote to Vera. Mr. Sakai…").
- **Scene 20, nw_b526:** the shot is 3.1 s longer (189 → 264 frames, `retimeShots`). After "Promise me." / "I promise." her hand slides the letter back to him (`mara-gives-the-letter-back.jpg`, frames 132–234), and she says one new line: **"Keep it. Give it to her when it's over."**
  - The voice is `/film/voice/s20/284-mara-quietly-keep-it-give-it-to.mp3`, in her saved voice `2NE3noNVoL0UyxXHLs7w` (eleven_v4). It is in the festival's `voices`, with its subtitle in `textPatches`.
  - The shot's two subtitles used to trail their voices by 0.8 and 1.7 s. They now start on the voices, so they don't overlap the new line.
- **Scene 78:** the letter at Vera's door is now a promise Jack keeps after Mara's death.

Still open:
- In the take, "Keep it." comes out whispered, then "Give it to her — when it's over." is spoken. If the user wants it all spoken, re-record it (about 70 credits, one take, then replace the file).
- The new line is in the Festival Cut only. The screenplay and boards in PlayFrame don't have it yet.

## Scene 1 redo (HappyWan, 13 Dec 2026)

The opening street, remade from a high view of the lane, its two views and the cast heads (the user: "redo the opening street scene must make spatial and logical sense"). Seven takes are in the film: 1 (b6 to b12), 2 (b13 to b18), 3 (b20 to b1723), the grey-box take over b24 and b25 (15 Dec), 5 (b35, b37), T6 (b39 to b42, 15 Dec) and 7 (b46 to b48).
- **Still the old clips and boards:** b26 to b33 (the sedan, "After twenty years", the shot) and b38 (the car leaves).
  - Take 4, the shooting, was blocked by the provider ("may violate our Terms of Service"). A retake should keep the gun and the shot off screen.
  - Take 6 (T6), the kneeling exchange, was made on 15 Dec 2026 with an 18 s grey-box guide (21,814 credits). It is in the film whole, over b39 and b42. At first only its shots 1 to 3 went in, with the old b42 lip sync kept for the two lines (the user: "Install T6 keep old b42"). But that clip's look didn't match: Mara in a black leather jacket instead of the dark wool coat, Sakai on his side with his cap off, a different street. So T6's shots 4 to 6 replaced it (the user: "b39 to b42 cut dosent work. style change in video. maybe run the old one through a lipsync model later"). **Open:** in shots 4 and 5 the sound is right but the lips aren't (the user: "t6 is missing 'have what' from lipsync"). Sakai's mouth moves around "Don't let them have it." but not on the words, and Mara's stays open through "Have what?". The fix is a video lip-sync model run over the raw take's 11.17 to 16.21 s (`takes/happywan-scene-1/`), then re-laid with `install_run_clip.py`. In shot 2 she bends over him rather than kneeling. Why the lips failed, and the rule now in CLAUDE.md ("Lips follow the sound exactly"), are in the HappyWan skill: the guide's grey faces never moved, a line started 0.1 s after a cut, and the prompt didn't say whose lips form which words when.
- **Take 5:** the film stops at its 7.8 s cut, because the old man's body vanishes from the lane after it. The sedan came out white.
- **Take 7:** in the puddle shot (b1724) the blood pours down from above instead of seeping in.
- **Take 3:** the old man doesn't shake his head (he closes his eyes). (Fixed 15 Dec 2026: the grey-box take now plays over b24 and b25, a raised hand and a deliberate shake; the user: "perfect".) Before that, the old head-shake clip was back over b25 at the user's request, but it looks north (the bar behind him) while take 3's close-ups on either side look south (the crossing behind him), and its face is darker. A short retake of the shake, facing south, would fix both.
- **Take 1:** Mara's lips said "Not tonight" 2 s before the take's sound did. The line now follows her lips.
