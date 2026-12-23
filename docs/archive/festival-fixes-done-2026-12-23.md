> Moved here whole from `docs/festival-fixes.md` on 23 Dec 2026: the fixed and settled items, with how each was done. Search it, don't read it whole. What is still open from them stays in that file.

# Festival Cut: fixed and settled

## Kaneko's "Eat." in the storeroom (29:19, nw_b597): done (23 Dec 2026)

The user: "keneko tells mara "eat" in store room and hands her rice. but her voice is angry and harsh. tone it down". Four softer readings were made in her own voice (`vUzt8mUMt5vwWOoJ6szl`, eleven_v4, 124 credits), and the user picked number 3: `public/film/voice/s25/181-kaneko-softly-eat.mp3`, through `clipPatches.ac_vox_307`. The other three are in `takes/audio/kaneko-eat/`. When this scene is filmed, use this line and play her the same way: gentle, not gruff.

## Route 2 test takes (MiniMax H3, Dec 2026)

Three 15 s takes made from only the room and the characters (the lip-sync skill, "Route 2"). The user: "some came out really good", and "don't install the jack and mara one - install rest".
- **In:** B, scene 9 `nw_b213` (`lipsync-vera-and-okada-the-hair-clip.mp4`), and C, scene 72 `nw_b1178` + `nw_b1183` (`lipsync-vera-the-call-from-ishida-1/2.mp4`).
- **B, a small sync gap.** The take starts Okada's "Behind the counter." 0.63 s early and "After." 0.48 s early. His line plays 0.55 s earlier in the film to meet his lips (`clipPatches` `ac_vox_105`, its subtitle in `textPatches` `nw_b213`), so each word is within about 0.08 s of his lips.
- **Not in: A, scene 69 `nw_b1109` + `nw_b1112`** (Jack and Mara walking through the Hive). Its last shot, from 10.75 s, took the wet street from the character picture `s70-02` instead of the passage, and they stand instead of walking on. The raw take is kept in `takes/minimax-route-2-tests/A-s69-hive-passage.mp4` (also generation `U2P9elYIhXF5VX9zyjEw` on the ElevenLabs flow `GNjWF52EEzMxE3M9ROKD`), if the user wants another look. A redo would need a character picture set in the passage.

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
