# Scene 6, nw_b176: rain on the frosted window (21 Dec 2026)

A motion clip for a shot with no one on screen: the interview room's frosted window in the rain, Vera's fist on the table in front of it, while Ishida speaks off screen.

- **Shot:** nw_b176, 204 frames (8.5 s), at 9:48.2 on the Festival Cut's clock. Picture `/film/img/s6/409-rain-on-the-frosted-window.jpg`. Board: "Silence. Rain on the frosted window. He switches back to English, gentle again, as if the last minute didn't happen."
- **What plays over it:** Ishida's Japanese answer ends 1.25 s in; "Go home, Miss Voss. Keep your phone on. If she calls, call me first. Any hour." runs 2.04–8.17 s, off screen. Before it, nw_b173 (Ishida in Japanese, a 21 s still); after it, nw_b179 (the card).
- **Sheet:** `s6-b176-sheet.jpg` (sent to the user before the take).
- **Model:** LTX 2 Fast (`ltx-v2-fast`), 10 s at 1080p, 25 fps, its own sound on (free), start frame only: the shot's picture.
- **Flow:** `MMuM5HN80aDthhroxRJP`, node `ORd49e1w68gY3kO6xnzt` ("b176 rain on the frosted window (LTX 2 Fast 10 s)"), start-frame node `QYOBE9wJSkkO340XEhzs`. Generation `Qqa2h2P3i5xKInHQvPO8`, **2,424 credits**.

## Prompt as sent

> Static locked-off close shot at table height in a bare police interview room at night: rain streams down the frosted window at the back, its drops trickling, joining and sliding down the glass in slow rivulets, while in the foreground a woman's clenched hand in a dark coat sleeve rests still on the grey table beside a crushed paper cup lying on its side in a pool of spilt tea and a folded white tissue. Nothing else moves: the hand, the cup, the tea and the tissue stay exactly as they are, no one new appears, and the camera does not move or zoom. Cold fluorescent light, natural real-time motion, subtle film grain; sound of heavy rain against the window and the low hum of a fluorescent light, no music, no voices.

## What came back

- 10.28 s, 257 frames at 25 fps, 1920×1080, with sound (rain on glass and the light's hum, −40.6 LUFS in the film's copy). The rain runs down the glass the whole way; the fist, the cup, the spilt tea and the tissue hold still; no one appears.
- **The camera pushed in anyway:** about 5% over the first 1.6 s, then held (measured by lining each frame up with the last, the window masked out: the scale went 0.949 → 1.0 by 1.6 s, then stayed within 0.3%). The prompt said the camera does not move or zoom. LTX has done this before (scene 1's empty street crept 3–9%).
- **Installed** with `install_motion_clip.py nw_b176 … --start 1.58 --out 10.08`: from 1.58 s, past the push, to the last moving frame. That is 204 frames, the shot's own length, so nothing was retimed. About 0.5% of creep is left between 1.58 and 2.4 s, which doesn't show.
- **Kept:** the raw take is `takes/motion-clips/s6-raw-rain-on-the-frosted-window.mp4` (the film uses 1.58–10.08 s of it).
- **Continuity:** in nw_b173 the cup is in her hand, here it lies in the spill, and in nw_b179 it stands upright with her hand open. The cuts cover it (noted on the sheet).

The last clip made with another model: from 21 Dec 2026 every new take is HappyWan (the user: "the skill should only list happywan").
