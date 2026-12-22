# Cast references (Route 2)

Pictures of each character in each look, on a plain mid-grey studio background. Made by editing the film's own pictures (sources and prompts in `index.json`).

Use with Route 2 in `.claude/skills/whole-shot-lipsync/SKILL.md`: give the video model the empty set plus these cast pictures, each labelled with its job via take-sheet `--alt-ref "<picture>::<job>"`, and describe every shot, cut and camera move in words.

To make the missing ones, `docs/agent-prompt-empty-sets-and-cast.md` is the brief given to the user's own agent (Dec 2026).

- `nw_vera/coat-head.jpg`, `coat-full.jpg` — Vera, dark coat + cream turtleneck (s4, s5, s6, s10, s14, s14a, s22, s25a, s26, s53a, s54, s59, s62, s82a)
- `nw_vera/dress-sheet.jpg`, `dress-head.jpg` — Vera, the wine-red silk slip dress, with lipstick on (s65 after "LATER:", s66, s72, the whole Bad Guy song, s76, s78). A **character sheet** (21 Dec 2026, Nano Banana 3, 4K): a head-and-shoulders close-up plus full length from the front, her right side and the back; deep wine-red lipstick, dark red patent heels, a small dark bag on a thin strap over her right shoulder at her right hip, hands empty. Made from the user's pick of her best look in the dress: the lipstick at the mirror (`s65/489-out-of-practice.jpg`) and the room pictures (`s65/duplicate-1076-dress-ready.png`, `s65/277-borrowing-it.jpg`), with b11's heels (the user: "use the getting ready with lipstick on and the room pics they are better look of her", "make her have lipstick on" "in the character sheet"). `dress-head.jpg` is the sheet's close-up panel, cut out. Prompt: `takes/plans-and-sketches/vera-dress-sheet-prompt.md`.
- `nw_vera/dress-wet-sheet.jpg`, `dress-wet-head.jpg` — Vera in the dress after the run (the Bad Guy song from `nw_song_b7` on: the meeting with Jack, the way home): **soaked through and with one shoe** (the user, 21 Dec 2026: "make sure shes still only got one shoe and her dress is wet"). A character sheet like `dress-sheet.jpg` (Nano Banana 3, 611 credits): wet hair with the fringe plastered down, the dress dark and clinging, faded lipstick, eyes red from crying, the small bag still on her right shoulder; in every full-length panel her **left foot is in the dark red heel and her right foot is bare** (she loses the right shoe at the crossing, b18). `dress-wet-head.jpg` is a frame of take A1 recreated sharp with Nano Banana 3, her cast face and closed lips (the user: "if using video stills for reference better use nano banana to upscale make better", "or just recreate from ref"); the frame itself is `takes/plans-and-sketches/meet-src-vera-wet-head.jpg`. Prompts: `cast/index.json`. **`dress-wet-head-grey.jpg`** (22 Dec 2026) is the same face cut out onto plain grey, no credits spent: send this one, not the picture with the street, because the city lights behind her had leaked into the close shots of the meeting's first take (M1).
- `nw_jack/coat-head.jpg`, `coat-full.jpg` — Jack, dark coat + open white shirt (s10, s11, s14a, s17, s20, s21, s22, s25a, s26, s80, s98)
- `nw_mara/coat-head.jpg` — Mara, dark coat (s1, s68, s69, s70, s71); full-length pending (vote skipped)
- `nw_mara/cardigan-head.jpg` — Mara, brown cardigan + grey t-shirt (s20, s20_b, s20_c, s25, s60); full-length pending (vote skipped)
- `nw_ishida/suit-head.jpg`, `suit-full.jpg` — Ishida, grey suit (s6, s11, s23, s61, s80)
- `nw_okada/apron-head.jpg` — Okada, white shirt + dark apron (s8, s9, s27a, s64, s81); full-length pending (vote skipped)

- `nw_mrs_noda/apron-head.jpg` — Mrs. Noda, the inn's owner: dark green work jacket, grey top, beige apron, grey hair in a low bun (s32, s33, s37, the inn raid); full-length not made

Turned-down pictures are in `rejected/`. Missing looks (Vera home sweater, chairman bun, rooftop fleece; Kaneko, Harada, Kurose; Mr. Noda, seen only from behind or asleep; all other minor cast) are still to make.
